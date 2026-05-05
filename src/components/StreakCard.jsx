import { useStore } from '../store/useStore'

export default function StreakCard() {
  const { streak, bestStreak, studyDays } = useStore()

  const last7 = [...Array(7)].map((_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    return {
      label: d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 1),
      studied: studyDays.includes(d.toDateString()),
      isToday: i === 6
    }
  })

  return (
    <div className="bg-dark-2 rounded-2xl p-4 border border-purple-900/20">
      <div className="flex justify-between items-center mb-4">
        <p className="text-sm font-semibold text-white">Streak Tracker 🔥</p>
        <div className="flex gap-4">
          <div className="text-center">
            <p className="text-lg font-bold text-accent-amber">{streak}</p>
            <p className="text-xs text-gray-500">Current</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-accent-purple">{bestStreak}</p>
            <p className="text-xs text-gray-500">Best</p>
          </div>
        </div>
      </div>

      <div className="flex justify-between gap-1">
        {last7.map((day, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <div className={`w-full aspect-square rounded-lg flex items-center justify-center text-xs transition-all ${
              day.studied
                ? 'bg-accent-purple text-white'
                : day.isToday
                ? 'border border-accent-purple/50 text-gray-500'
                : 'bg-dark-3 text-gray-600'
            }`}>
              {day.studied ? '🔥' : '·'}
            </div>
            <p className="text-xs text-gray-600">{day.label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}