import { useNavigate } from 'react-router'
import { useUserStore } from '../store/user.store'
import { useState } from 'react'
import apiClient from '../lib/api/axios'
import type { IUser } from '../types/user'
import { UserButton } from '@clerk/react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'

export default function OnBoardingPage() {
  const navigate = useNavigate()
  const { mongoUser, setMongoUser } = useUserStore()

  const [prefs, setPrefs] = useState({
    preferredLanguage: 'python',
    aiTone: 'hinglish',
    skillLevel: 'beginner',
  })

  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: any) => {
    e.preventDefault()
    setSaving(true)

    try {
      const res = await apiClient.put<{ success: boolean; data: IUser }>(
        '/api/users/me/preferences',
        prefs
      )
      setMongoUser(res.data.data)
      toast.success('Preferences Saved!')
      navigate('/dashboard')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-6">
      <div className="absolute top-4 right-4">
        <UserButton />
      </div>
      <div className="bg-slate-800 p-8 rounded-xl shadow-2xl max-w-lg w-full border border-slate-700">
        <h1 className="text-2xl font-bold mb-1 text-indigo-400">
          Welcome, {mongoUser?.name}
        </h1>
        <p className="text-slate-400 mb-6 text-sm">
          Set your preferences to personalize your learning.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor=""
              className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1"
            >
              Preferred Coding Language
            </label>
            <select
              value={prefs.preferredLanguage}
              onChange={(e) =>
                setPrefs({ ...prefs, preferredLanguage: e.target.value })
              }
              className="w-full bg-slate-900 border border-slate-700 rounded p-2.5 text-sm focus:outline-none focus:border-indigo-500"
            >
              <option value="python">Python</option>
              <option value="javascript">Javascript</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
            </select>
          </div>
          <div>
            <label
              htmlFor=""
              className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1"
            >
              AI Explanation Tone
            </label>
            <select
              value={prefs.aiTone}
              onChange={(e) => setPrefs({ ...prefs, aiTone: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded p-2.5 text-sm focus:outline-none focus:border-indigo-500"
            >
              <option value="hinglish">Hinglish</option>
              <option value="standard">Standard</option>
              <option value="professional">Professional</option>
            </select>
          </div>
          <div>
            <label
              htmlFor=""
              className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1"
            >
              Experience Level
            </label>
            <select
              value={prefs.skillLevel}
              onChange={(e) =>
                setPrefs({ ...prefs, skillLevel: e.target.value })
              }
              className="w-full bg-slate-900 border border-slate-700 rounded p-2.5 text-sm focus:outline-none focus:border-indigo-500"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
          <Button
            type="submit"
            disabled={saving}
            className="w-full bg-indigo-600 hover:bg-indigo-700"
          >
            {saving ? 'Saving…' : 'Start Learning →'}
          </Button>{' '}
        </form>
      </div>
    </div>
  )
}
