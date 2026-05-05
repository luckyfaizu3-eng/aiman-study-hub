import { useEffect, useState } from 'react'
import { useStore } from '../store/useStore'
import Countdown from '../components/Countdown'
import StreakCard from '../components/StreakCard'

const quotes = [
  "Every expert was once a beginner. Keep going!",
  "Success is the sum of small efforts repeated daily.",
  "Dream big. Study hard. Stay focused.",
  "Your only competition is who you were yesterday.",
  "NEET 2027 is yours — one chapter at a time.",
  "Consistency beats intensity every single time.",
  "The doctor you want to become is worth every sacrifice.",
  "Hard work beats talent when talent doesn't work hard.",
]

export default function Dashboard({ user }) {
  const { streak, todayStudiedMinutes, dailyGoalHours, tasks, markStudyToday, userName } = useStore()
  const [quote, setQuote] = useState('')
  const [greeting, setGreeting] = useState('')
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const hour = new Date().getHours()
    if (hour < 12) setGreeting('Good Morning')
    else if (hour < 17) setGreeting('Good Afternoon')
    else if (hour < 21) setGreeting('Good Evening')
    else setGreeting('Good Night')

    const idx = new Date().getDate() % quotes.length
    setQuote(quotes[idx])

    const timer = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const todayTasks = tasks.filter(t => !t.done).slice(0, 4)
  const goalMinutes = dailyGoalHours * 60
  const progressPct = Math.min(100, Math.round((todayStudiedMinutes / goalMinutes) * 100))

  const displayName = user?.displayName || userName || 'Aiman'

  // Generate stars once
  const stars = [...Array(30)].map((_, i) => ({
    id: i,
    width: Math.random() * 3 + 1,
    height: Math.random() * 3 + 1,
    top: Math.random() * 100,
    left: Math.random() * 100,
    opacity: Math.random() * 0.5 + 0.1,
    animationDelay: Math.random() * 3,
    animationDuration: Math.random() * 3 + 2,
  }))

  return (
    <div
      className="min-h-screen relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #0a0a0f 0%, #0f0a1a 50%, #0a0f1a 100%)' }}
    >
      {/* Animated background orbs — same as Login */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute top-[-10%] left-[-10%] w-96 h-96 rounded-full opacity-20 animate-pulse"
          style={{ background: 'radial-gradient(circle, #7c3aed, transparent)' }}
        />
        <div
          className="absolute bottom-[-10%] right-[-10%] w-96 h-96 rounded-full opacity-20 animate-pulse"
          style={{ background: 'radial-gradient(circle, #06b6d4, transparent)', animationDelay: '1s' }}
        />
        <div
          className="absolute top-[40%] right-[20%] w-64 h-64 rounded-full opacity-10 animate-pulse"
          style={{ background: 'radial-gradient(circle, #10b981, transparent)', animationDelay: '2s' }}
        />
        {stars.map((s) => (
          <div
            key={s.id}
            className="absolute rounded-full bg-white animate-pulse"
            style={{
              width: s.width + 'px',
              height: s.height + 'px',
              top: s.top + '%',
              left: s.left + '%',
              opacity: s.opacity,
              animationDelay: s.animationDelay + 's',
              animationDuration: s.animationDuration + 's',
            }}
          />
        ))}
      </div>

      {/* Main Content */}
      <div className="relative z-10 px-4 py-6 max-w-2xl mx-auto">

        {/* Greeting */}
        <div className="mb-6">
          <p className="text-gray-400 text-sm">
            {time.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          <h1 className="text-2xl font-bold text-white font-sora mt-1">
            {greeting}, <span className="text-accent-purple">{displayName}!</span> 👋
          </h1>
          <div className="mt-3 p-4 bg-dark-3 rounded-2xl border border-purple-900/20">
            <p className="text-sm text-gray-300 italic">"{quote}"</p>
          </div>
        </div>

        {/* Countdowns */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <Countdown type="neet" />
          <Countdown type="board" />
        </div>

        {/* Today Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-dark-2 rounded-2xl p-4 border border-purple-900/20 text-center">
            <p className="text-2xl font-bold text-accent-purple">{streak}</p>
            <p className="text-xs text-gray-400 mt-1">Day Streak 🔥</p>
          </div>
          <div className="bg-dark-2 rounded-2xl p-4 border border-purple-900/20 text-center">
            <p className="text-2xl font-bold text-accent-cyan">
              {Math.floor(todayStudiedMinutes / 60)}h {todayStudiedMinutes % 60}m
            </p>
            <p className="text-xs text-gray-400 mt-1">Studied Today</p>
          </div>
          <div className="bg-dark-2 rounded-2xl p-4 border border-purple-900/20 text-center">
            <p className="text-2xl font-bold text-accent-green">{progressPct}%</p>
            <p className="text-xs text-gray-400 mt-1">Daily Goal</p>
          </div>
        </div>

        {/* Daily Goal Progress */}
        <div className="bg-dark-2 rounded-2xl p-4 mb-6 border border-purple-900/20">
          <div className="flex justify-between items-center mb-3">
            <p className="text-sm font-semibold text-white">Daily Study Goal</p>
            <p className="text-xs text-gray-400">
              {Math.floor(todayStudiedMinutes / 60)}h / {dailyGoalHours}h
            </p>
          </div>
          <div className="h-3 bg-dark-1 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${progressPct}%`,
                background:
                  progressPct >= 100 ? '#10b981' : 'linear-gradient(90deg, #7c3aed, #06b6d4)',
              }}
            />
          </div>
          {progressPct >= 100 && (
            <p className="text-xs text-accent-green mt-2 font-semibold">🎉 Daily goal completed!</p>
          )}
        </div>

        {/* Streak Card */}
        <StreakCard />

        {/* Today's Tasks Preview */}
        <div className="bg-dark-2 rounded-2xl p-4 mt-6 border border-purple-900/20">
          <div className="flex justify-between items-center mb-3">
            <p className="text-sm font-semibold text-white">Today's Pending Tasks</p>
            <a href="/timetable" className="text-xs text-accent-purple">View All →</a>
          </div>
          {todayTasks.length === 0 ? (
            <p className="text-xs text-gray-500 text-center py-3">All tasks completed! Great work! 🎉</p>
          ) : (
            <div className="space-y-2">
              {todayTasks.map(task => (
                <div key={task.id} className="flex items-center gap-3 p-3 bg-dark-3 rounded-xl">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    task.priority === 'High' ? 'bg-accent-red' :
                    task.priority === 'Medium' ? 'bg-accent-amber' : 'bg-accent-green'
                  }`} />
                  <p className="text-sm text-gray-300 flex-1">{task.title}</p>
                  <span className="text-xs text-gray-500">{task.priority}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Mark Study Today Button */}
        <button
          onClick={markStudyToday}
          className="w-full mt-6 py-4 rounded-2xl font-bold text-white text-sm transition-all hover:opacity-90 active:scale-95"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #06b6d4)' }}
        >
          ✅ Mark Today as Studied — Keep the Streak!
        </button>

      </div>
    </div>
  )
}