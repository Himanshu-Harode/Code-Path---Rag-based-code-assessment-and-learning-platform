import { UserButton } from '@clerk/react'
import { useUserStore } from '../store/user.store'
import { Link } from 'react-router'

export default function DashboardPage() {
  const { mongoUser } = useUserStore()
  return (
    <div className="min-h-screen bg-slate-900 text-white p-8">
      <div className="flex items-center justify-center mb-8">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <UserButton />
      </div>
      
      <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 max-w-2xl">
        <h2 className="text-lg font-semibold text-indigo-400 mb-4">
          Your Profile
        </h2>
        <div className="space-y-2 text-sm text-slate-300">
          <p>
            <strong>Name:</strong> {mongoUser?.name}
          </p>
          <p>
            <strong>Email:</strong> {mongoUser?.email}
          </p>
          <p>
            <strong>Role:</strong>{' '}
            <span className="capitalize bg-indigo-500.20 text-indigo-300 px-2 py-0.5 rounded">
              {mongoUser?.role}
            </span>
          </p>
          <p>
            <strong>Language:</strong>{' '}
            <span className="capitalize">{mongoUser?.preferredLanguage}</span>
          </p>
          <p>
            <strong>AI Tone:</strong>{' '}
            <span className="capitalize">{mongoUser?.aiTone}</span>
          </p>
          <p>
            <strong>Skill Level:</strong>{' '}
            <span className="capitalize">{mongoUser?.skillLevel}</span>
          </p>
        </div>
        {mongoUser?.role == 'admin' && (
          <Link
            to="/admin"
            className="inline-block mt-4 bg-purple-600 hover:bg-purple-500 px-4 py-2 rounded text-sm font-semibold"
          >
            🛡️ Admin Panel
          </Link>
        )}
      </div>
    </div>
  )
}
