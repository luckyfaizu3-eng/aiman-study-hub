import { useState } from 'react'
import { useStore } from '../store/useStore'
import toast from 'react-hot-toast'

const subjects = ['Physics', 'Chemistry', 'Biology', 'Math', 'English', 'Other']
const blocks = ['Morning', 'Afternoon', 'Evening', 'Night']
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export default function Timetable() {
  const { timetable, addTimetableSlot, deleteTimetableSlot } = useStore()
  const [adding, setAdding] = useState(false)
  const [viewDay, setViewDay] = useState('Monday')
  const [form, setForm] = useState({
    subject: 'Physics',
    topic: '',
    startTime: '06:00',
    endTime: '07:00',
    block: 'Morning',
    day: 'Monday',
    repeat: false
  })

  const handleAdd = () => {
    if (!form.topic.trim()) { toast.error('Please enter a topic!'); return }
    addTimetableSlot(form)
    setAdding(false)
    toast.success('Slot added!')
  }

  const daySlots = timetable.filter(s => s.day === viewDay || s.repeat)

  return (
    <div className="min-h-screen bg-dark-1 px-4 py-6 max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold text-white font-sora">Timetable 📅</h1>
        <button
          onClick={() => setAdding(!adding)}
          className="px-4 py-2 rounded-xl text-xs font-semibold text-white"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #06b6d4)' }}
        >
          {adding ? '✕ Cancel' : '+ Add Slot'}
        </button>
      </div>

      {adding && (
        <div className="bg-dark-2 rounded-2xl p-4 mb-6 border border-purple-900/30 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Subject</label>
              <select value={form.subject} onChange={e => setForm({...form, subject: e.target.value})}
                className="w-full bg-dark-1 border border-purple-900/40 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none">
                {subjects.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Day</label>
              <select value={form.day} onChange={e => setForm({...form, day: e.target.value})}
                className="w-full bg-dark-1 border border-purple-900/40 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none">
                {days.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Topic</label>
            <input type="text" placeholder="e.g. Newton's Laws" value={form.topic}
              onChange={e => setForm({...form, topic: e.target.value})}
              className="w-full bg-dark-1 border border-purple-900/40 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-accent-purple" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Start Time</label>
              <input type="time" value={form.startTime} onChange={e => setForm({...form, startTime: e.target.value})}
                className="w-full bg-dark-1 border border-purple-900/40 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">End Time</label>
              <input type="time" value={form.endTime} onChange={e => setForm({...form, endTime: e.target.value})}
                className="w-full bg-dark-1 border border-purple-900/40 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Block</label>
            <div className="flex gap-2">
              {blocks.map(b => (
                <button key={b} onClick={() => setForm({...form, block: b})}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all ${form.block === b ? 'bg-accent-purple text-white' : 'bg-dark-1 text-gray-400'}`}>
                  {b}
                </button>
              ))}
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.repeat} onChange={e => setForm({...form, repeat: e.target.checked})}
              className="accent-purple-600 w-4 h-4" />
            <span className="text-xs text-gray-300">Repeat daily</span>
          </label>
          <button onClick={handleAdd} className="w-full py-3 rounded-xl font-semibold text-white text-sm"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #06b6d4)' }}>
            Add Slot ✅
          </button>
        </div>
      )}

      {/* Day Tabs */}
      <div className="flex gap-1.5 mb-6 overflow-x-auto pb-1">
        {days.map(d => (
          <button key={d} onClick={() => setViewDay(d)}
            className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${viewDay === d ? 'bg-accent-purple text-white' : 'bg-dark-2 text-gray-400'}`}>
            {d.slice(0,3)}
          </button>
        ))}
      </div>

      {/* Slots */}
      <div className="space-y-3">
        {daySlots.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p className="text-4xl mb-3">📅</p>
            <p className="text-sm">No slots for {viewDay}. Add one!</p>
          </div>
        ) : (
          daySlots.map(slot => (
            <div key={slot.id} className="bg-dark-2 rounded-2xl p-4 border border-purple-900/20 flex justify-between items-start">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                    slot.subject === 'Physics' ? 'bg-blue-500/20 text-blue-400' :
                    slot.subject === 'Chemistry' ? 'bg-green-500/20 text-green-400' :
                    'bg-purple-500/20 text-purple-400'
                  }`}>{slot.subject}</span>
                  {slot.repeat && <span className="text-xs text-gray-500">🔁 Daily</span>}
                </div>
                <p className="text-sm font-bold text-white">{slot.topic}</p>
                <p className="text-xs text-gray-400 mt-1">⏰ {slot.startTime} – {slot.endTime} · {slot.block}</p>
              </div>
              <button onClick={() => { deleteTimetableSlot(slot.id); toast.success('Slot removed!') }}
                className="text-red-400 hover:text-red-300 text-sm ml-3">🗑️</button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}