import apiClient from './axios'

export type RagSource = {
  chunkIndex: number
  score: number
  preview: string
}

export type RagResponse = {
  success: boolean
  data: {
    answer: string
    sources: RagSource[]
    courseId: string
    tone: string
  }
}

export const askRag = async (courseId: string, question: string) => {
  const res = await apiClient.post('/api/rag/query', { courseId, question })
  return res.data as RagResponse
}
