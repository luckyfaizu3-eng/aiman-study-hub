import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { signOut } from 'firebase/auth'
import { auth } from '../firebase'
import toast from 'react-hot-toast'

const navItems = [
  { path: '/', icon: '🏠', label: 'Home' },
  { path: '/timetable', icon: '📅', label: 'Timetable' },
  { path: '/progress', icon: '📊', label: 'Progress' },
  { path: '/ai-tutor', icon: '🤖', label: 'AI Tutor' },
  { path: '/streak', icon: '🔥', label: 'Streak' },
  { path: '/chapters', icon: '📖', label: 'Chapters' },
  { path: '/notes', icon: '📝', label: 'Notes' },
  { path: '/mirror', icon: '🪞', label: 'Mirror' },
  { path: '/report', icon: '📈', label: 'Report' },
  { path: '/achievements', icon: '🏆', label: 'Badges' },
  { path: '/settings', icon: '⚙️', label: 'Settings' },
]

export default function Navbar({ user }) {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  const handleLogout = async () => {
    await signOut(auth)
    toast.success('Logged out!')
  }

  return (
    <>
      {/* Top Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-dark-2 border-b border-purple-900/30 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setOpen(!open)}
            className="text-2xl p-1 rounded-lg hover:bg-dark-3 transition-all"
          >
            {open ? '✕' : '☰'}
          </button>
          <span className="text-accent-purple font-sora font-bold text-lg">
            📚 AimanStudies
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-white">
              {user?.displayName || 'Aiman Bashir'}
            </p>
            <p className="text-xs text-gray-500">{user?.email}</p>
          </div>
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt="profile"
              className="w-9 h-9 rounded-full border-2 border-accent-purple"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-accent-purple flex items-center justify-center text-white font-bold text-sm">
              A
            </div>
          )}
        </div>
      </div>

      {/* Sidebar */}
      <div className={`fixed top-0 left-0 h-full w-64 bg-dark-2 border-r border-purple-900/30 z-40 transform transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="pt-20 pb-6 px-4 flex flex-col h-full">
          {/* Profile */}
          <div className="mb-6 p-4 bg-dark-3 rounded-2xl text-center">
            {user?.photoURL ? (
              <img src={user.photoURL} alt="profile" className="w-16 h-16 rounded-full mx-auto border-2 border-accent-purple mb-2" />
            ) : (
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-accent-purple to-accent-cyan mx-auto flex items-center justify-center text-white font-bold text-2xl mb-2">
                A
              </div>
            )}
            <p className="font-bold text-white text-sm">
              {user?.displayName || 'Aiman Bashir'}
            </p>
            <p className="text-xs text-accent-cyan mt-1">NEET 2027 Aspirant 🎯</p>
          </div>

          {/* Nav Links */}
          <nav className="flex-1 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-medium ${
                  location.pathname === item.path
                    ? 'bg-accent-purple text-white'
                    : 'text-gray-400 hover:bg-dark-3 hover:text-white'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="mt-4 w-full py-3 px-4 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all text-sm font-medium flex items-center gap-3"
          >
            <span>🚪</span> Logout
          </button>
        </div>
      </div>

      {/* Overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-30"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Top padding spacer */}
      <div className="h-16" />
    </>
  )
}