import { useStore } from '../store/useStore'

export default function Streak() {
  const { streak, bestStreak, studyDays, markStudyToday } = useStore()

  const getLast30 = () => {
    return [...Array(30)].map((_, i) => {
      const d = new Date()
      d.setDate(d.getDate() - (29 - i))
      return {
        date: d.toDateString(),
        day: d.getDate(),
        studied: studyDays.includes(d.toDateString()),
        isToday: i === 29
      }
    })
  }

  const days = getLast30()
  const thisMonth = days.filter(d => d.studied).length

  return (
    <div className="min-h-screen bg-dark-1 px-4 py-6 max-w-2xl mx-auto">
      <h1 className="text-xl font-bold text-white font-sora mb-6">Streak System 🔥</h1>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-dark-2 rounded-2xl p-4 border border-amber-500/30 text-center">
          <p className="text-4xl mb-1">🔥</p>
          <p className="text-2xl font-bold text-accent-amber">{streak}</p>
          <p className="text-xs text-gray-400 mt-1">Current Streak</p>
        </div>
        <div className="bg-dark-2 rounded-2xl p-4 border border-purple-500/30 text-center">
          <p className="text-4xl mb-1">🏆</p>
          <p className="text-2xl font-bold text-accent-purple">{bestStreak}</p>
          <p className="text-xs text-gray-400 mt-1">Best Streak</p>
        </div>
        <div className="bg-dark-2 rounded-2xl p-4 border border-cyan-500/30 text-center">
          <p className="text-4xl mb-1">📅</p>
          <p className="text-2xl font-bold text-accent-cyan">{thisMonth}</p>
          <p className="text-xs text-gray-400 mt-1">This Month</p>
        </div>
      </div>

      {/* Streak Message */}
      <div className="bg-dark-2 rounded-2xl p-4 mb-6 border border-purple-900/20">
        {streak === 0 && (
          <p className="text-sm text-gray-300">Start your streak today! Every journey begins with a single step. 💪</p>
        )}
        {streak > 0 && streak < 7 && (
          <p className="text-sm text-gray-300">🔥 {streak} day streak! Keep going — 7 days badge is close!</p>
        )}
        {streak >= 7 && streak < 30 && (
          <p className="text-sm text-gray-300">🔥 Amazing {streak} day streak! You're unstoppable! 30 days badge incoming!</p>
        )}
        {streak >= 30 && (
          <p className="text-sm text-gray-300">🏆 LEGENDARY {streak} day streak! You are a true NEET warrior!</p>
        )}
      </div>

      {/* 30-Day Calendar */}
      <div className="bg-dark-2 rounded-2xl p-4 mb-6 border border-purple-900/20">
        <p className="text-sm font-semibold text-white mb-4">Last 30 Days</p>
        <div className="grid grid-cols-10 gap-1.5">
          {days.map((day, i) => (
            <div
              key={i}
              title={day.date}
              className={`aspect-square rounded-md flex items-center justify-center text-xs font-mono transition-all ${
                day.studied
                  ? 'bg-accent-purple text-white'
                  : day.isToday
                  ? 'border border-accent-purple/60 text-gray-400'
                  : 'bg-dark-3 text-gray-600'
              }`}
            >
              {day.studied ? '🔥' : day.day}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-4 mt-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-accent-purple" />
            <span className="text-xs text-gray-400">Studied</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-dark-3" />
            <span className="text-xs text-gray-400">Missed</span>
          </div>
        </div>
      </div>

      {/* Mark Today */}
      <button
        onClick={markStudyToday}
        className="w-full py-4 rounded-2xl font-bold text-white text-sm transition-all hover:opacity-90 active:scale-95"
        style={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)' }}
      >
        🔥 Mark Today as Studied!
      </button>
    </div>
  )
}