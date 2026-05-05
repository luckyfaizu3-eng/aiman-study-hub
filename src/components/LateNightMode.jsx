import { useEffect, useState } from 'react'
import { useStore } from '../store/useStore'

export default function LateNightMode() {
  const { tasks } = useStore()
  const [active, setActive] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    const check = () => {
      const hour = new Date().getHours()
      setActive(hour >= 22 || hour < 4)
    }
    check()
    const timer = setInterval(check, 60000)
    return () => clearInterval(timer)
  }, [])

  if (!active || dismissed) return null

  const doneTasks = tasks.filter(t => t.done).length

  return (
    <div className="fixed bottom-6 right-4 left-4 z-50 max-w-sm ml-auto">
      <div
        className="rounded-2xl p-5 border border-purple-900/40 shadow-2xl"
        style={{ background: 'rgba(10,10,15,0.97)', backdropFilter: 'blur(20px)' }}
      >
        {/* Stars */}
        <div className="flex gap-1 mb-3">
          {['✨', '⭐', '🌟', '✨', '⭐'].map((s, i) => (
            <span key={i} className="text-sm animate-pulse" style={{ animationDelay: `${i * 0.3}s` }}>{s}</span>
          ))}
        </div>

        <p className="text-white font-bold text-sm mb-1">Late Night Mode Active 🌙</p>
        <p className="text-gray-400 text-xs mb-3">
          Great work today! You completed {doneTasks} tasks. Remember to sleep by 12 AM for better retention.
        </p>

        <div className="bg-dark-3 rounded-xl p-3 mb-3">
          <p className="text-xs text-accent-cyan font-semibold mb-1">Tomorrow's Reminder</p>
          <p className="text-xs text-gray-400">Wake up early, review today's notes, and start fresh!</p>
        </div>

        <button
          onClick={() => setDismissed(true)}
          className="w-full py-2.5 rounded-xl text-xs font-semibold text-white transition-all hover:opacity-90"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #06b6d4)' }}
        >
          Got it! Good Night 🌙
        </button>
      </div>
    </div>
  )
}