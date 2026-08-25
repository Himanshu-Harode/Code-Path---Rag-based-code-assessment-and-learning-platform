import { useEffect, useState } from 'react'
import type { IUser } from '../types/user'
import apiClient from '../lib/api/axios'
import { Link } from 'react-router'
import { UserButton } from '@clerk/react'

export default function AdminPage() {
  const [users, setUsers] = useState<IUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await apiClient.get<{ success: boolean; data: IUser[] }>(
          '/api/users'
        )
        setUsers(res.data.data)
      } catch (error: any) {
        setError(error.response?.data?.message || 'Failed to load users')
      } finally {
        setLoading(false)
      }
    }
    fetchUsers()
  }, [])
  return (
    <div className="min-h-screen bg-slate-900 text-white p-8">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <Link
            to="/dashboard"
            className="text-slate-400 hover:text-white text-sm"
          >
            ← Dashboard
          </Link>
          <h1 className="text-2xl font-bold">🛡️ Admin Panel</h1>
        </div>
        <UserButton />
      </div>

      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden max-w-5xl">
        <div className="p-4 border-b border-slate-700">
          <h2 className="font-semibold">All Users ({users.length})</h2>
        </div>

        {loading ? (
          <p className="p-6 text-slate-400">Loading users...</p>
        ) : error ? (
          <p className="p-6 text-red-400">{error}</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-900 text-slate-400 text-left">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Role</th>
                <th className="p-3">Language</th>
                <th className="p-3">Level</th>
                <th className="p-3">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-t border-slate-700">
                  <td className="p-3">{u.name}</td>
                  <td className="p-3 text-slate-400">{u.email}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded text-xs capitalize ${
                        u.role === 'admin'
                          ? 'bg-purple-500/20 text-purple-300'
                          : 'bg-slate-700 text-slate-300'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="p-3 capitalize">{u.preferredLanguage}</td>
                  <td className="p-3 capitalize">{u.skillLevel}</td>
                  <td className="p-3 text-slate-400">
                    {u.createdAt
                      ? new Date(u.createdAt).toLocaleDateString()
                      : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
