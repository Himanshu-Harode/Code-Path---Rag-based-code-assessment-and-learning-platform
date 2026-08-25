import { useAuth, useUser } from '@clerk/react'
import { useUserStore } from '../../store/user.store'
import { useEffect, useRef } from 'react'
import apiClient from '../api/axios'
import type { IUser } from '../../types/user'

export const useSyncUser = () => {
  const { isSignedIn, getToken } = useAuth()
  const { user: clerkUser } = useUser()
  const { setMongoUser, setLoading } = useUserStore()
  const synced = useRef(false)

  useEffect(() => {
    const sync = async () => {
      if (!isSignedIn || !clerkUser || synced.current) return

      synced.current = true

      setLoading(true)
      try {
        const token = await getToken()

        if (!token) {
          throw new Error('Unable to get clerk token')
        }
        // 1. Sync: create mongo user if not exists
        await apiClient.post('/api/users/sync', {
          name: clerkUser.fullName || clerkUser.username || 'User',
          email: clerkUser.primaryEmailAddress?.emailAddress,
        })

        // 2. Fetch full profile (includes role, onboarded)
        const res = await apiClient.get<{ success: boolean; data: IUser }>(
          '/api/users/me'
        )

        setMongoUser(res.data.data)
      } catch (error) {
        console.error('Sync Failed: ', error)
        synced.current = false
      } finally {
        setLoading(false)
      }
    }
    sync()
  }, [isSignedIn, clerkUser, getToken, setMongoUser, setLoading])
}
