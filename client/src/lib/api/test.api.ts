import apiClient from './axios'

interface TestResponse {
  message: string
  success: boolean
}

export const testBackend = async (): Promise<TestResponse> => {
  const response = await apiClient.get<TestResponse>('/')
  return response.data
}
