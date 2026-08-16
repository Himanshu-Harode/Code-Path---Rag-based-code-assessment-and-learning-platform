import { useEffect, useState } from 'react'
import { testBackend } from './lib/api/test.api'

const App = () => {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>(
    'loading'
  )
  const [message, setMessage] = useState<string>('')

  useEffect(() => {
    const backendCheck = async () => {
      try {
        const data = await testBackend()
        setMessage(data.message)
        setStatus('success')
      } catch (error) {
        setStatus('error')
        if (error instanceof Error) {
          setMessage(error.message)
        }
      }
    }
    backendCheck()
  }, [])

  return (
    <div className="flex items-center flex-col ">
      <h1 className="text-3xl font-bold text-gray-800 mb-4">
        🎓 Coding Assessment Platform
      </h1>
      <div className="space-y-3">
        <p className="flex items-center gap-2">
          <span>✅</span>
          <span>Frontend running (Vite + React)</span>
        </p>
        {status === 'loading' && (
          <p className="flex items-center gap-2 text-yellow-600">
            <span>⏳</span>
            <span>Connecting to backend...</span>
          </p>
        )}
        {status === 'success' && (
          <div className="bg-green-50 border border-green-200 rounded p-4">
            <p className="text-green-700 font-semibold flex items-center gap-2">
              <span>✅</span>
              <span>Backend connected!</span>
            </p>
            <p className="text-sm text-gray-600 mt-2">Message: {message}</p>
          </div>
        )}

        {status === 'error' && (
          <div className="bg-red-50 border border-red-200 rounded p-4">
            <p className="text-red-700 font-semibold flex items-center gap-2">
              <span>❌</span>
              <span>Backend connection failed</span>
            </p>
            <p className="text-sm text-gray-600 mt-2">Error: {message}</p>
            <p className="text-xs text-gray-500 mt-2">
              Make sure backend is running on port 5000
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
export default App
