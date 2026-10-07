import { PDFParse } from 'pdf-parse'
import { VectorChunk } from '../models/VectorChunk.js'
import { embedText } from './embedding.service.js'

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

// 1. Extract text from the PDF buffer
export const extractTextFromPDF = async (buffer: Buffer): Promise<string> => {
  const parser = new PDFParse({ data: buffer })
  try {
    const result = await parser.getText()

    return result.text || ''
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
  if (!text || !text.trim()) {
    console.warn('⚠️ No text available for chunking')
    return []
  }

  if (chunkSize <= overlap) {
    throw new Error('chunkSize must be greater than overlap')
  }

  const cleanText = text
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

  const chunks: string[] = []

  let start = 0
  while (start < cleanText.length) {
    let end = Math.min(start + chunkSize, cleanText.length)

    // Try to end at a paragraph/ sentence boundary
    if (end < cleanText.length) {
      const boundary = cleanText.lastIndexOf('\n', end)

      if (boundary > start + chunkSize * 0.6) {
        end = boundary
      }
    }

    const chunk = cleanText.slice(start, end).trim()
    if (chunk.length > 0) {
      chunks.push(chunk)
    }

    // Last chunk
    if (end >= cleanText.length) {
      break
    }
    // Move forward while keeping overlap
    start = Math.max(end - overlap, start + 1)
  }

  return chunks
}

// 3. Generate embeddings using Gemini & save it to DB
export const processAndSaveChunks = async (
  chunks: string[],
  courseId: string,
  userId: string
): Promise<void> => {
  await embedText('warmup') // Warm up the embedding model to avoid cold start delays

  const MAX = Number(process.env.MAX_CHUNKS_PER_COURSE || 80)
  const limited = chunks.slice(0, MAX)

  //   Process sequentially to avoid API rate limit on free tier
  for (let i = 0; i < limited.length; i++) {
    const text = limited[i]
    if (!text || text.trim().length < 10) continue

    const embedding = await embedText(text)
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
    // local CPU — small delay avoids blocking event loop hard
    if (i % 5 === 0) await sleep(50)
  }
}
