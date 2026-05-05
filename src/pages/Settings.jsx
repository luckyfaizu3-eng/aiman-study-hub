import { useState } from 'react'
import { useStore } from '../store/useStore'
import { signOut } from 'firebase/auth'
import { auth } from '../firebase'
import toast from 'react-hot-toast'

export default function Settings() {
  const { userName, neetDate, boardDate, dailyGoalHours, setUserName, setNeetDate, setBoardDate, setDailyGoalHours } = useStore()
  const [name, setName] = useState(userName)
  const [neet, setNeet] = useState(neetDate)
  const [board, setBoard] = useState(boardDate)
  const [goal, setGoal] = useState(dailyGoalHours)

  const save = () => {
    setUserName(name)
    setNeetDate(neet)
    setBoardDate(board)
    setDailyGoalHours(Number(goal))
    toast.success('Settings saved!')
  }

  return (
    <div className="min-h-screen bg-dark-1 px-4 py-6 max-w-2xl mx-auto">
      <h1 className="text-xl font-bold text-white font-sora mb-6">Settings ⚙️</h1>

      <div className="space-y-4">
        <div className="bg-dark-2 rounded-2xl p-5 border border-purple-900/20">
          <p className="text-sm font-semibold text-white mb-4">Profile</p>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Your Name</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)}
                className="w-full bg-dark-1 border border-purple-900/40 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-accent-purple" />
            </div>
          </div>
        </div>

        <div className="bg-dark-2 rounded-2xl p-5 border border-purple-900/20">
          <p className="text-sm font-semibold text-white mb-4">Exam Dates</p>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">NEET 2027 Date</label>
              <input type="date" value={neet} onChange={e => setNeet(e.target.value)}
                className="w-full bg-dark-1 border border-purple-900/40 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-accent-purple" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">12th Board Exam Date</label>
              <input type="date" value={board} onChange={e => setBoard(e.target.value)}
                className="w-full bg-dark-1 border border-purple-900/40 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-accent-purple" />
            </div>
          </div>
        </div>

        <div className="bg-dark-2 rounded-2xl p-5 border border-purple-900/20">
          <p className="text-sm font-semibold text-white mb-4">Study Goal</p>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Daily Study Goal (hours)</label>
            <input type="number" min="1" max="16" value={goal} onChange={e => setGoal(e.target.value)}
              className="w-full bg-dark-1 border border-purple-900/40 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-accent-purple" />
          </div>
        </div>

        <button onClick={save} className="w-full py-4 rounded-2xl font-bold text-white text-sm transition-all hover:opacity-90"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #06b6d4)' }}>
          Save Settings 💾
        </button>

        <button onClick={() => signOut(auth)}
          className="w-full py-4 rounded-2xl font-bold text-red-400 text-sm bg-red-500/10 hover:bg-red-500/20 transition-all border border-red-500/20">
          🚪 Sign Out
        </button>
      </div>
    </div>
  )
}