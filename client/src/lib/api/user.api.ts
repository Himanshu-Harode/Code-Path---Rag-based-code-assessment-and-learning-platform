import type { IUser } from '../../types/user'
import apiClient from './axios'

export const createUser = async (userData: Omit<IUser, '_id'>) => {
  const res = await apiClient.post<{ success: boolean; data: IUser }>(
    `/api/users`,
    userData
  )
  return res.data
}

export const updatePreferences = async (
  id: string,
  prefs: Pick<IUser, 'preferredLanguage' | 'aiTone' | 'skillLevel'>
) => {
    const res =  await apiClient.put<{success:true, data: IUser}>(
        `/api/users/${id}/preferences`,
        prefs
    )
    return res.data
}
