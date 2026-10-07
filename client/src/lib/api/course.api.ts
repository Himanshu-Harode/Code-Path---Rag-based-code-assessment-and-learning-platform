import apiClient from './axios'

export type Course = {
  _id: string
  title: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  isProcessed: boolean
  processingStatus: 'pending' | 'processing' | 'completed' | 'failed'
  topics?: string[]
  createdAt?: string
}

export const uploadCourse = async (
  file: File,
  title: string,
  difficulty: string
) => {
  const form = new FormData()
  form.append('file', file)
  form.append('title', title)
  form.append('difficulty', difficulty)

  const res = await apiClient.post('/api/courses/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

  return res.data as { success: boolean; message: string; data: Course }
}

export const getMyCourses = async () => {
  const res = await apiClient.get('/api/courses')
  return res.data as { success: boolean; message: string; data: Course[] }
}

export const getCourseById = async (id: string) => {
  const res = await apiClient.get(`/api/courses/${id}`)
  return res.data as { success: boolean; message: string; data: Course }
}
