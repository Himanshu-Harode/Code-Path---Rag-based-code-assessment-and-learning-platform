import { VectorChunk } from '../models/VectorChunk.js'
import mongoose from 'mongoose'
import { embedText } from './embedding.service.js'
import { generateText } from './llm.service.js'

interface SimilarChunk {
  text: string
  chunkIndex: number
  score: number
}

export type AITone = 'hinglish' | 'standard' | 'professional'

const toneInstruction = (tone: AITone) => {
  switch (tone) {
    case 'hinglish':
      return 'Explain in Hinglish (Hindi + English mix), simple and friendly.'
    case 'professional':
      return 'Explain in formal technical English. Be precise and structured'
    default:
      return 'Explain in clear, simple English suitable for students.'
  }
}

// Embed user question - same model as PDF chunks
export const embedQuery = async (text: string) => embedText(text)

// Atlas Vector Search
export const searchSimilarChunks = async (params: {
  queryEmbedding: number[]
  courseId: string
  userId: string
  limit?: number
}): Promise<SimilarChunk[]> => {
  const { queryEmbedding, courseId, userId, limit = 8 } = params
  if (!mongoose.isValidObjectId(courseId)) {
    throw new Error('Invalid courseId')
  }

  if (!mongoose.isValidObjectId(userId)) {
    throw new Error('Invalid userId')
  }
  const courseObjectId = new mongoose.Types.ObjectId(courseId)
  const userObjectId = new mongoose.Types.ObjectId(userId)
  const result = await VectorChunk.aggregate([
    {
      $vectorSearch: {
        index: 'vector_index',
        path: 'embedding',
        queryVector: queryEmbedding,
        numCandidates: Math.max(limit * 30, 120),
        limit,
        filter: {
          $and: [
            { courseId: { $eq: courseObjectId } },
            { userId: { $eq: userObjectId } },
          ],
        },
      },
    },
    {
      $project: {
        _id: 0,
        text: 1,
        chunkIndex: 1,
        score: { $meta: 'vectorSearchScore' },
      },
    },
  ])
  return result as SimilarChunk[]
}

export const generateRagAnswer = async (params: {
  question: string
  contextChunks: string[]
  tone: AITone
  preferredLanguage?: string
}) => {
  const { question, contextChunks, tone, preferredLanguage = 'python' } = params

  const context =
    contextChunks.length > 0
      ? contextChunks.map((c, index) => `[${index + 1}] ${c}`).join('\n\n')
      : 'No relevant context found in the uploaded document.'

  const prompt = `You are a coding tutor for a learning platform.
    STRICT RAG RULES:

        1. Answer the student's question ONLY using the CONTEXT from the uploaded PDF.
        2. Do NOT use your general knowledge.
        3. Do NOT add facts, examples, algorithms, complexity values, or code that are not supported by the CONTEXT.
        4. If the CONTEXT does not contain enough information to answer the question, clearly say:
          "I could not find enough information about this topic in your uploaded document."
        5. Do not pretend that information came from the PDF if it did not.
        6. Do not invent page numbers.
        7. ${toneInstruction(tone)}
        8. Prefer code examples in: ${preferredLanguage}
        9. Keep answer focused. Use markdown. Include a small code example when useful
       

    CONTEXT FROM STUDENT DOCUMENT:
    ${context}

    STUDENT QUESTION:
    ${question}
    `

  return generateText(prompt, { temperature: 0.4 })
}

export const askCourseQuestion = async (params: {
  question: string
  courseId: string
  userId: string
  tone: AITone
  preferredLanguage: string
}) => {
  const queryEmbedding = await embedQuery(params.question)

  const hits = await searchSimilarChunks({
    queryEmbedding,
    courseId: params.courseId,
    userId: params.userId,
    limit: 8,
  })

  console.log(
    'hits',
    hits.map((h) => ({ i: h.chunkIndex, s: h.score?.toFixed(3) }))
  )

  if (!hits.length) {
    return {
      answer: 'No matching sections found in your uploaded document.',
      sources: [],
    }
  }

  const firstHit = hits[0]
  if (!firstHit) {
    return {
      answer: 'No matching sections found in your uploaded document.',
      sources: [],
    }
  }

  const best = firstHit.score
  const ABS_MIN = 0.35 // MiniLM scores often lower than Gemini — don't use 0.85!
  const relevant = hits.filter(
    (h) => h.score >= ABS_MIN && h.score >= best - 0.15
  )
  const use = (relevant.length ? relevant : hits.slice(0, 3)).slice(0, 5)

  if (best < ABS_MIN) {
    return {
      answer:
        'The uploaded document does not contain enough relevant information for this question. Try rephrasing.',
      sources: use.map((h) => ({
        chunkIndex: h.chunkIndex,
        score: h.score,
        preview: h.text.slice(0, 160),
      })),
    }
  }

  const answer = await generateRagAnswer({
    question: params.question,
    contextChunks: use.map((h) => h.text),
    tone: params.tone,
    preferredLanguage: params.preferredLanguage,
  })

  return {
    answer,
    sources: use.map((h) => ({
      chunkIndex: h.chunkIndex,
      score: h.score,
      preview: h.text.slice(0, 160),
    })),
  }
}
