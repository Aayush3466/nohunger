import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Signup from './pages/Signup'
import DonorDashboard from './pages/DonorDashboard'
import ReceiverDashboard from './pages/ReceiverDashboard'

function ProtectedRoute({ children, allowedRole }) {
  const { user, profile, loading } = useAuth()

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-logo">
          <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
            <circle cx="28" cy="28" r="28" fill="#2d5a1b"/>
            <text x="28" y="36" textAnchor="middle" fontSize="22" fill="white">🌱</text>
          </svg>
          <div className="spinner" style={{ borderColor: 'rgba(45,90,27,0.2)', borderTopColor: '#2d5a1b' }} />
        </div>
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />
  if (allowedRole && profile?.role !== allowedRole) {
    return <Navigate to={profile?.role === 'donor' ? '/donor' : '/receiver'} replace />
  }
  return children
}

export default function App() {
  const { user, profile, loading } = useAuth()

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-logo">
          <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
            <circle cx="28" cy="28" r="28" fill="#2d5a1b"/>
            <text x="28" y="36" textAnchor="middle" fontSize="22" fill="white">🌱</text>
          </svg>
          <div className="spinner" style={{ borderColor: 'rgba(45,90,27,0.2)', borderTopColor: '#2d5a1b' }} />
        </div>
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route
        path="/login"
        element={
          user && profile
            ? <Navigate to={profile.role === 'donor' ? '/donor' : '/receiver'} replace />
            : <Login />
        }
      />
      <Route
        path="/signup"
        element={
          user && profile
            ? <Navigate to={profile.role === 'donor' ? '/donor' : '/receiver'} replace />
            : <Signup />
        }
      />
      <Route
        path="/donor"
        element={
          <ProtectedRoute allowedRole="donor">
            <DonorDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/receiver"
        element={
          <ProtectedRoute allowedRole="receiver">
            <ReceiverDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
