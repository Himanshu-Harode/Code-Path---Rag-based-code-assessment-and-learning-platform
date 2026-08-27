import { PDFParse } from 'pdf-parse'
import { VectorChunk } from '../models/VectorChunk.js'
import { GoogleGenAI } from '@google/genai'

const getGenAIClient = () => {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not defined in enviroment variable')
  }
  return new GoogleGenAI({ apiKey: apiKey.trim() })
}

// Helper to avoid rate-limiting on free tier
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// 1. Extract text from the PDF buffer
export const extractTextFromPDF = async (buffer: Buffer): Promise<string> => {
  const parser = new PDFParse({ data: buffer })
  try {
    const result = await parser.getText()

    return result.text
  } finally {
    await parser.destroy()
  }
}

// 2. Chunk the text (approx 1000 characters with 200 overlap)
export const chunkText = (
  text: string,
  chunkSize = 1000,
  overlap = 200
): string[] => {
  if (chunkSize <= overlap) {
    throw new Error('chunkSize must be greater than overlap')
  }
  const chunks: string[] = []
  let start = 0
  while (start < text.length) {
    const chunk = text.slice(start, start + chunkSize).trim()

    if (chunk.length > 0) {
      chunks.push(chunk)
    }

    start += chunkSize - overlap
  }
  return chunks
}

// 3. Generate embeddings using Gemini & save it to DB
export const processAndSaveChunks = async (
  chunks: string[],
  courseId: string,
  userId: string
): Promise<void> => {
  const genAI = getGenAIClient()

  //   Process sequentially to avoid API rate limit on free tier
  for (let i = 0; i < chunks.length; i++) {
    const text = chunks[i]
    if (!text || text.trim().length < 10) continue

    const result = await genAI.models.embedContent({
      model: 'gemini-embedding-001',
      contents: text,
    })
    const embedding = result.embeddings?.[0]?.values
    if (!embedding) {
      throw new Error(`Failed to generate embedding for chunk ${i}`)
    }

    await VectorChunk.create({
      courseId,
      userId,
      text,
      embedding,
      chunkIndex: i,
    })
    // Small delay (150ms) to respect rate limits
    await sleep(150)
  }
}
