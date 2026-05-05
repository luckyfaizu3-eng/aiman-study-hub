import { useState } from 'react'
import { useStore } from '../store/useStore'
import toast from 'react-hot-toast'

const subjects = ['Physics', 'Chemistry', 'Biology', 'General']

export default function Notes() {
  const { notes, addNote, deleteNote } = useStore()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [subject, setSubject] = useState('Physics')
  const [search, setSearch] = useState('')
  const [filterSubject, setFilterSubject] = useState('All')
  const [adding, setAdding] = useState(false)

  const handleAdd = () => {
    if (!title.trim() || !content.trim()) {
      toast.error('Please fill title and content!')
      return
    }
    addNote({ title, content, subject })
    setTitle('')
    setContent('')
    setAdding(false)
    toast.success('Note saved! 📝')
  }

  const filtered = notes.filter(n => {
    const matchSearch = n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.content.toLowerCase().includes(search.toLowerCase())
    const matchSubject = filterSubject === 'All' || n.subject === filterSubject
    return matchSearch && matchSubject
  })

  return (
    <div className="min-h-screen bg-dark-1 px-4 py-6 max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold text-white font-sora">My Notes 📝</h1>
        <button
          onClick={() => setAdding(!adding)}
          className="px-4 py-2 rounded-xl text-xs font-semibold text-white transition-all"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #06b6d4)' }}
        >
          {adding ? '✕ Cancel' : '+ Add Note'}
        </button>
      </div>

      {/* Add Note Form */}
      {adding && (
        <div className="bg-dark-2 rounded-2xl p-4 mb-6 border border-purple-900/30">
          <input
            type="text"
            placeholder="Note title..."
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="w-full bg-dark-1 border border-purple-900/40 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-accent-purple mb-3"
          />
          <select
            value={subject}
            onChange={e => setSubject(e.target.value)}
            className="w-full bg-dark-1 border border-purple-900/40 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-accent-purple mb-3"
          >
            {subjects.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <textarea
            placeholder="Write your note here..."
            value={content}
            onChange={e => setContent(e.target.value)}
            rows={4}
            className="w-full bg-dark-1 border border-purple-900/40 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-accent-purple mb-3 resize-none"
          />
          <button
            onClick={handleAdd}
            className="w-full py-3 rounded-xl font-semibold text-white text-sm"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #06b6d4)' }}
          >
            Save Note 💾
          </button>
        </div>
      )}

      {/* Search */}
      <input
        type="text"
        placeholder="Search notes..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="w-full bg-dark-2 border border-purple-900/30 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-accent-purple mb-3"
      />

      {/* Filter */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {['All', ...subjects].map(s => (
          <button
            key={s}
            onClick={() => setFilterSubject(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filterSubject === s ? 'bg-accent-purple text-white' : 'bg-dark-2 text-gray-400 hover:text-white'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Notes List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p className="text-4xl mb-3">📝</p>
            <p className="text-sm">No notes yet. Start adding!</p>
          </div>
        ) : (
          filtered.map(note => (
            <div key={note.id} className="bg-dark-2 rounded-2xl p-4 border border-purple-900/20">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="text-sm font-bold text-white">{note.title}</p>
                  <span className="text-xs text-accent-purple">{note.subject}</span>
                </div>
                <button
                  onClick={() => { deleteNote(note.id); toast.success('Note deleted!') }}
                  className="text-red-400 hover:text-red-300 text-xs ml-2"
                >
                  🗑️
                </button>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed whitespace-pre-wrap">{note.content}</p>
              <p className="text-xs text-gray-600 mt-2">
                {new Date(note.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  )
}