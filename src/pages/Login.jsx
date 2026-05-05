import { useState } from 'react'
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, updateProfile } from 'firebase/auth'
import { auth, googleProvider } from '../firebase'
import toast from 'react-hot-toast'

export default function Login() {
  const [isSignup, setIsSignup] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('Aiman Bashir')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (isSignup) {
        const res = await createUserWithEmailAndPassword(auth, email, password)
        await updateProfile(res.user, { displayName: name })
        toast.success('Account created! Welcome Aiman!')
      } else {
        await signInWithEmailAndPassword(auth, email, password)
        toast.success('Welcome back! Keep studying!')
      }
    } catch (err) {
      toast.error(err.message)
    }
    setLoading(false)
  }

  const handleGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider)
      toast.success('Logged in with Google!')
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #0a0a0f 0%, #0f0a1a 50%, #0a0f1a 100%)' }}>

      {/* Animated background orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 rounded-full opacity-20 animate-pulse"
          style={{ background: 'radial-gradient(circle, #7c3aed, transparent)' }} />
        <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 rounded-full opacity-20 animate-pulse"
          style={{ background: 'radial-gradient(circle, #06b6d4, transparent)', animationDelay: '1s' }} />
        <div className="absolute top-[40%] right-[20%] w-64 h-64 rounded-full opacity-10 animate-pulse"
          style={{ background: 'radial-gradient(circle, #10b981, transparent)', animationDelay: '2s' }} />
        {[...Array(30)].map((_, i) => (
          <div key={i}
            className="absolute rounded-full bg-white animate-pulse"
            style={{
              width: Math.random() * 3 + 1 + 'px',
              height: Math.random() * 3 + 1 + 'px',
              top: Math.random() * 100 + '%',
              left: Math.random() * 100 + '%',
              opacity: Math.random() * 0.5 + 0.1,
              animationDelay: Math.random() * 3 + 's',
              animationDuration: Math.random() * 3 + 2 + 's',
            }}
          />
        ))}
      </div>

      {/* Main Card */}
      <div className="relative z-10 w-full max-w-md mx-4">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl mb-4"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #06b6d4)' }}>
            <span className="text-4xl">📚</span>
          </div>
          <h1 className="text-3xl font-bold text-white font-sora">AimanStudies</h1>
          <p className="text-gray-400 mt-1 text-sm">Your Personal NEET 2027 Command Center</p>
        </div>

        {/* Card */}
        <div className="rounded-3xl p-8 border border-purple-900/40"
          style={{ background: 'rgba(30, 30, 46, 0.8)', backdropFilter: 'blur(20px)' }}>

          {/* Toggle */}
          <div className="flex bg-dark-1 rounded-2xl p-1 mb-8">
            <button
              onClick={() => setIsSignup(false)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                !isSignup
                  ? 'bg-accent-purple text-white shadow-lg'
                  : 'text-gray-400 hover:text-white'
              }`}>
              Sign In
            </button>
            <button
              onClick={() => setIsSignup(true)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                isSignup
                  ? 'bg-accent-purple text-white shadow-lg'
                  : 'text-gray-400 hover:text-white'
              }`}>
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup && (
              <div>
                <label className="text-xs text-gray-400 font-medium mb-1.5 block">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aiman Bashir"
                  className="w-full bg-dark-1 border border-purple-900/40 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-accent-purple transition-all placeholder-gray-600"
                  required
                />
              </div>
            )}

            <div>
              <label className="text-xs text-gray-400 font-medium mb-1.5 block">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aiman@example.com"
                className="w-full bg-dark-1 border border-purple-900/40 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-accent-purple transition-all placeholder-gray-600"
                required
              />
            </div>

            <div>
              <label className="text-xs text-gray-400 font-medium mb-1.5 block">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-dark-1 border border-purple-900/40 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-accent-purple transition-all placeholder-gray-600"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-semibold text-white text-sm transition-all hover:opacity-90 active:scale-95 disabled:opacity-50 mt-2"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #06b6d4)' }}>
              {loading ? 'Please wait...' : isSignup ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-purple-900/30" />
            <span className="text-xs text-gray-500">or continue with</span>
            <div className="flex-1 h-px bg-purple-900/30" />
          </div>

          {/* Google */}
          <button
            onClick={handleGoogle}
            className="w-full py-3.5 rounded-xl font-semibold text-white text-sm border border-purple-900/40 hover:bg-dark-3 transition-all flex items-center justify-center gap-3"
            style={{ background: 'rgba(255,255,255,0.03)' }}>
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          {/* Footer note */}
          <p className="text-center text-xs text-gray-600 mt-6">
            Built exclusively for Aiman Bashir 💜
          </p>
        </div>

        {/* Bottom tagline */}
        <p className="text-center text-xs text-gray-600 mt-6">
          NEET 2027 — Every second counts ⏳
        </p>
      </div>
    </div>
  )
}