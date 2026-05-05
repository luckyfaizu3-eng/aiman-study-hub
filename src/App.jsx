import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './firebase'
import { Toaster } from 'react-hot-toast'

import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Timetable from './pages/Timetable'
import Progress from './pages/Progress'
import AITutor from './pages/AITutor'
import Streak from './pages/Streak'
import Notes from './pages/Notes'
import MirrorMode from './pages/MirrorMode'
import Report from './pages/Report'
import Achievements from './pages/Achievements'
import Settings from './pages/Settings'
import ChapterTracker from './pages/ChapterTracker'
import Navbar from './components/Navbar'
import LateNightMode from './components/LateNightMode'

function ProtectedRoute({ user, children }) {
  if (!user) return <Navigate to="/login" replace />
  return children
}

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u)
      setLoading(false)
    })
    return () => unsub()
  }, [])

  if (loading) return (
    <div className="min-h-screen bg-dark-1 flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4">📚</div>
        <p className="text-accent-purple text-xl font-sora font-semibold">
          AimanStudies
        </p>
        <p className="text-gray-500 text-sm mt-2">Loading...</p>
      </div>
    </div>
  )

  return (
    <Router>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1e1e2e',
            color: '#e2e8f0',
            border: '1px solid #7c3aed',
          },
        }}
      />
      {user && <Navbar user={user} />}
      {user && <LateNightMode />}
      <Routes>
        <Route path="/login" element={!user ? <Login /> : <Navigate to="/" replace />} />
        <Route path="/" element={
          <ProtectedRoute user={user}>
            <Dashboard user={user} />
          </ProtectedRoute>
        } />
        <Route path="/timetable" element={
          <ProtectedRoute user={user}>
            <Timetable />
          </ProtectedRoute>
        } />
        <Route path="/progress" element={
          <ProtectedRoute user={user}>
            <Progress />
          </ProtectedRoute>
        } />
        <Route path="/ai-tutor" element={
          <ProtectedRoute user={user}>
            <AITutor />
          </ProtectedRoute>
        } />
        <Route path="/streak" element={
          <ProtectedRoute user={user}>
            <Streak />
          </ProtectedRoute>
        } />
        <Route path="/notes" element={
          <ProtectedRoute user={user}>
            <Notes />
          </ProtectedRoute>
        } />
        <Route path="/mirror" element={
          <ProtectedRoute user={user}>
            <MirrorMode />
          </ProtectedRoute>
        } />
        <Route path="/report" element={
          <ProtectedRoute user={user}>
            <Report />
          </ProtectedRoute>
        } />
        <Route path="/achievements" element={
          <ProtectedRoute user={user}>
            <Achievements />
          </ProtectedRoute>
        } />
        <Route path="/settings" element={
          <ProtectedRoute user={user}>
            <Settings />
          </ProtectedRoute>
        } />
        <Route path="/chapters" element={
          <ProtectedRoute user={user}>
            <ChapterTracker />
          </ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  )
}

export default App