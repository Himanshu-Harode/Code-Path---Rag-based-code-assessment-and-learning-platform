import apiClient from './axios'

export type TestCase = {
  input: string
  expectedOutput: string
  isHidden: boolean
}

export type Question = {
  _id: string
  courseId: string
  topic: string
  title: string
  description: string
  difficulty: 'easy' | 'medium' | 'hard'
  examples: { input: string; output: string; explanation?: string }[]
  testCases: TestCase[]
  hints: string[]
  referenceSolution: string
}

export type ExecutionResult = {
  testCaseIndex: number
  input: string
  expectedOutput: string
  actualOutput: string
  error: string | null
  isPassed: boolean
  isHidden: boolean
}

export type ExecutionResponse = {
  success: boolean
  data: {
    results: ExecutionResult[]
    passedCount: number
    totalCount: number
    allPassed: boolean
  }
}

export const getQuestionsByTopic = async (courseId: string, topic: string) => {
  const res = await apiClient.get(`/api/tests/questions/${courseId}/${topic}`)
  return res.data as { success: boolean; data: Question[] }
}

export const executeCode = async (
  code: string,
  language: string,
  testCases: TestCase[]
) => {
  const res = await apiClient.post('/api/tests/execute', {
    code,
    language,
    testCases,
  })
  return res.data as ExecutionResponse
}
