import { useAuth } from '@clerk/react'
import { useUserStore } from './store/user.store'
import { useEffect } from 'react'
import { setTokenGetter } from './lib/api/axios'
import { useSyncUser } from './lib/hooks/useSyncUser'
import { Navigate, Route, Routes } from 'react-router'
import SignInPage from './pages/SignInPage'
import SignUpPage from './pages/SignUpPage'
import OnBoardingPage from './pages/OnBoardingPage'
import DashboardPage from './pages/DashboardPage'
import AdminPage from './pages/AdminPage'
import AppLayout from './components/layouts/AppLayout'
import CoursesPage from './pages/CoursesPage'
import UploadCoursePage from './pages/UploadCoursePage'
import CourseChatPage from './pages/CourseChatPage'
import PlaygroundPage from './pages/PlayGroundPage'

const App = () => {
  const { getToken, isSignedIn, isLoaded } = useAuth()
  const { mongoUser, isLoading } = useUserStore()

  // Register token getter once
  useEffect(() => {
    setTokenGetter(() => getToken())
  }, [getToken])

  // Sync user after login
  useSyncUser()

  // Wait for clerk + sync
  if (!isLoaded || (isSignedIn && isLoading)) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white/95">
        <div className="text-center">
          <div className="animate-spin h-10 w-10 border-4 border-indigo-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="animate-pulse">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <Routes>
      {/* Public */}
      <Route path="/sign-in/*" element={<SignInPage />} />
      <Route path="/sign-up/*" element={<SignUpPage />} />

      {/* Route redirect */}
      <Route
        path="/"
        element={
          isSignedIn ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Navigate to="/sign-in" replace />
          )
        }
      />

      {/* Protected : signed in + not onboarded --> onboarding */}
      <Route
        path="/onboarding"
        element={
          !isSignedIn ? (
            <Navigate to="/sign-in" replace />
          ) : mongoUser?.onboarded ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <OnBoardingPage />
          )
        }
      />

      {/* Protected : signed in + onboarded --> dashboard */}

      <Route element={<AppLayout />}>
        <Route
          path="/dashboard"
          element={
            !isSignedIn ? (
              <Navigate to="/sign-in" replace />
            ) : !mongoUser?.onboarded ? (
              <Navigate to="/onboarding" replace />
            ) : (
              <DashboardPage />
            )
          }
        />

        <Route
          path="/courses"
          element={
            !isSignedIn ? (
              <Navigate to="/sign-in" replace />
            ) : !mongoUser?.onboarded ? (
              <Navigate to="/onboarding" replace />
            ) : (
              <CoursesPage />
            )
          }
        />
        <Route
          path="/courses/upload"
          element={
            !isSignedIn ? (
              <Navigate to="/sign-in" replace />
            ) : !mongoUser?.onboarded ? (
              <Navigate to="/onboarding" replace />
            ) : (
              <UploadCoursePage />
            )
          }
        />
        <Route
          path="/courses/:id/chat"
          element={
            !isSignedIn ? (
              <Navigate to="/sign-in" replace />
            ) : !mongoUser?.onboarded ? (
              <Navigate to="/onboarding" replace />
            ) : (
              <CourseChatPage />
            )
          }
        />
        <Route
          path="/courses/:courseId/playground/:topic"
          element={
            !isSignedIn ? (
              <Navigate to="/sign-in" replace />
            ) : !mongoUser?.onboarded ? (
              <Navigate to="/onboarding" replace />
            ) : (
              <PlaygroundPage />
            )
          }
        />
        {/* Admin Only */}
        <Route
          path="/admin"
          element={
            !isSignedIn ? (
              <Navigate to="/sign-in" replace />
            ) : mongoUser?.role !== 'admin' ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <AdminPage />
            )
          }
        />
      </Route>

      {/* 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
export default App
