export interface IUser {
  _id: string
  clerkId: string
  name: string
  email: string
  role: 'student' | 'admin' | 'teacher'
  preferredLanguage: 'python' | 'javascript' | 'java' | 'cpp'
  aiTone: 'hinglish' | 'standard' | 'professional'
  skillLevel: 'beginner' | 'intermediate' | 'advanced'
  onboarded: boolean
  createdAt?: string
}
