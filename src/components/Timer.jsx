import { useState, useEffect, useRef } from 'react'
import { useStore } from '../store/useStore'
import toast from 'react-hot-toast'

export default function Timer() {
  const { addStudyMinutes, markStudyToday } = useStore()
  const [mode, setMode] = useState('pomodoro')
  const [seconds, setSeconds] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const [session, setSession] = useState('study')
  const [customMin, setCustomMin] = useState(25)
  const intervalRef = useRef(null)

  const durations = { study: 25 * 60, break: 5 * 60 }

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSeconds(s => {
          if (s <= 1) {
            clearInterval(intervalRef.current)
            setRunning(false)
            if (session === 'study') {
              addStudyMinutes(25)
              markStudyToday()
              toast.success('25 min study session done! Take a break! 🎉')
              setSession('break')
              setSeconds(durations.break)
            } else {
              toast.success('Break done! Back to studying! 💪')
              setSession('study')
              setSeconds(durations.study)
            }
            return 0
          }
          return s - 1
        })
      }, 1000)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [running, session])

  const reset = () => {
    setRunning(false)
    setSeconds(mode === 'pomodoro' ? durations.study : customMin * 60)
    setSession('study')
  }

  const startCustom = () => {
    setSeconds(customMin * 60)
    setRunning(true)
  }

  const mins = String(Math.floor(seconds / 60)).padStart(2, '0')
  const secs = String(seconds % 60).padStart(2, '0')
  const totalSec = mode === 'pomodoro' ? durations[session] : customMin * 60
  const pct = ((totalSec - seconds) / totalSec) * 100

  return (
    <div className="bg-dark-2 rounded-2xl p-6 border border-purple-900/20">
      <p className="text-sm font-semibold text-white mb-4">Study Timer ⏱️</p>

      {/* Mode Toggle */}
      <div className="flex bg-dark-1 rounded-xl p-1 mb-6">
        {['pomodoro', 'custom'].map(m => (
          <button
            key={m}
            onClick={() => { setMode(m); reset() }}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all capitalize ${
              mode === m ? 'bg-accent-purple text-white' : 'text-gray-400'
            }`}
          >
            {m === 'pomodoro' ? '🍅 Pomodoro' : '⚙️ Custom'}
          </button>
        ))}
      </div>

      {/* Timer Circle */}
      <div className="flex justify-center mb-6">
        <div className="relative w-44 h-44">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" fill="none" stroke="#1a1a26" strokeWidth="8" />
            <circle
              cx="50" cy="50" r="45" fill="none"
              stroke={session === 'study' ? '#7c3aed' : '#06b6d4'}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 45}`}
              strokeDashoffset={`${2 * Math.PI * 45 * (1 - pct / 100)}`}
              className="transition-all duration-1000"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-3xl font-bold font-mono text-white">{mins}:{secs}</p>
            <p className="text-xs text-gray-400 mt-1 capitalize">
              {mode === 'pomodoro' ? session : 'custom'}
            </p>
          </div>
        </div>
      </div>

      {/* Custom Input */}
      {mode === 'custom' && (
        <div className="flex items-center gap-3 mb-4">
          <input
            type="number"
            value={customMin}
            onChange={e => setCustomMin(Number(e.target.value))}
            min="1" max="180"
            className="flex-1 bg-dark-1 border border-purple-900/40 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-accent-purple"
          />
          <span className="text-sm text-gray-400">minutes</span>
        </div>
      )}

      {/* Controls */}
      <div className="flex gap-3">
        <button
          onClick={() => mode === 'custom' && !running ? startCustom() : setRunning(!running)}
          className="flex-1 py-3 rounded-xl font-semibold text-white text-sm transition-all hover:opacity-90"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #06b6d4)' }}
        >
          {running ? '⏸ Pause' : '▶ Start'}
        </button>
        <button
          onClick={reset}
          className="px-5 py-3 rounded-xl bg-dark-3 text-gray-400 hover:text-white text-sm transition-all"
        >
          ↺
        </button>
      </div>
    </div>
  )
}