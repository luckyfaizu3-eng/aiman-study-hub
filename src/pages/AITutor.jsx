import { useState, useRef, useEffect } from 'react'

const WORKER_URL = 'https://white-limit-e2fe.luckyfaizu3.workers.dev/'

const SYSTEM_PROMPT = `You are Faizu, an expert AI tutor specialized in NEET 2027 preparation. You help students with Physics, Chemistry, and Biology. You explain concepts step by step, generate MCQ quizzes, and give clear, concise answers. Always be encouraging and motivating. When generating MCQs, format them clearly with options A, B, C, D and provide the correct answer with explanation after the student answers.`

export default function AITutor() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hey! I'm Faizu, your personal NEET AI tutor! 🤖✨\n\nAsk me anything from Physics, Chemistry, or Biology. I can also generate MCQ quizzes for any chapter!\n\nTry asking:\n• \"Explain Newton's Laws step by step\"\n• \"Give me 5 MCQs on Photosynthesis\"\n• \"What is the difference between mitosis and meiosis?\""
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [streamingText, setStreamingText] = useState('')
  const [subject, setSubject] = useState('All')
  const bottomRef = useRef(null)
  const readerRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, streamingText])

  const send = async () => {
    if (!input.trim() || loading) return

    const userMsg = { role: 'user', content: input.trim() }
    const newMessages = [...messages, userMsg]
    setMessages(newMessages)
    setInput('')
    setLoading(true)
    setStreamingText('')

    // Build messages array for worker (OpenAI format)
    const workerMessages = [
      {
        role: 'system',
        content: SYSTEM_PROMPT + (subject !== 'All' ? ` Focus on ${subject} for this conversation.` : '')
      },
      ...newMessages.map(m => ({ role: m.role, content: m.content }))
    ]

    try {
      const response = await fetch(WORKER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: workerMessages,
          max_tokens: 1000,
          temperature: 0.7
        })
      })

      if (!response.ok) throw new Error(`HTTP ${response.status}`)

      const reader = response.body.getReader()
      readerRef.current = reader
      const decoder = new TextDecoder()
      let fullText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        const lines = chunk.split('\n')

        for (const line of lines) {
          const trimmed = line.trim()
          if (!trimmed.startsWith('data:')) continue
          const jsonStr = trimmed.replace(/^data:\s*/, '')
          if (jsonStr === '[DONE]') continue

          try {
            const data = JSON.parse(jsonStr)
            const token = data?.choices?.[0]?.delta?.content || ''
            if (token) {
              fullText += token
              setStreamingText(fullText)
            }
          } catch {
            // skip malformed chunks
          }
        }
      }

      // Finalize: move streamed text to messages
      if (fullText) {
        setMessages(prev => [...prev, { role: 'assistant', content: fullText }])
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I could not get a response. Try again! 🔄' }])
      }

    } catch (err) {
      if (err.name !== 'AbortError') {
        setMessages(prev => [...prev, { role: 'assistant', content: 'Connection error. Please try again! 🔄' }])
      }
    }

    setStreamingText('')
    setLoading(false)
  }

  const quickPrompts = [
    '⚡ Explain electrostatics basics',
    '🧪 MCQs on Chemical Bonding',
    '🌱 How does photosynthesis work?',
    '🔬 Difference between DNA and RNA',
    '🧲 Magnetic field equations',
    '⚗️ Organic chemistry reactions'
  ]

  // All messages to render = history + currently streaming assistant msg
  const allMessages = streamingText
    ? [...messages, { role: 'assistant', content: streamingText, streaming: true }]
    : messages

  return (
    <div className="min-h-screen bg-dark-1 flex flex-col max-w-2xl mx-auto">
      {/* Header */}
      <div className="px-4 py-5 border-b border-purple-900/30">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-2xl"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #06b6d4)' }}>
            🤖
          </div>
          <div>
            <h1 className="text-lg font-bold text-white font-sora">Faizu AI Tutor</h1>
            <p className="text-xs text-accent-cyan">Your personal NEET guide</p>
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs text-green-400">Online</span>
          </div>
        </div>

        {/* Subject Filter */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {['All', 'Physics', 'Chemistry', 'Biology'].map(s => (
            <button key={s} onClick={() => setSubject(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${subject === s ? 'bg-accent-purple text-white' : 'bg-dark-2 text-gray-400'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {allMessages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 rounded-xl flex items-center justify-center text-sm mr-2 flex-shrink-0 mt-1"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #06b6d4)' }}>
                🤖
              </div>
            )}
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
              msg.role === 'user'
                ? 'text-white rounded-tr-sm'
                : 'bg-dark-2 text-gray-200 border border-purple-900/20 rounded-tl-sm'
            }`}
              style={msg.role === 'user' ? { background: 'linear-gradient(135deg, #7c3aed, #06b6d4)' } : {}}>
              {msg.content}
              {/* Blinking cursor while streaming */}
              {msg.streaming && (
                <span className="inline-block w-0.5 h-4 bg-accent-purple ml-0.5 animate-pulse align-middle" />
              )}
            </div>
          </div>
        ))}

        {/* Thinking dots — only shown before first token arrives */}
        {loading && !streamingText && (
          <div className="flex justify-start">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center text-sm mr-2 flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #06b6d4)' }}>
              🤖
            </div>
            <div className="bg-dark-2 border border-purple-900/20 rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex gap-1.5 items-center">
                <div className="w-2 h-2 rounded-full bg-accent-purple animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 rounded-full bg-accent-purple animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 rounded-full bg-accent-purple animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick Prompts */}
      {messages.length <= 1 && (
        <div className="px-4 pb-2">
          <p className="text-xs text-gray-500 mb-2">Quick questions:</p>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {quickPrompts.map((p, i) => (
              <button key={i} onClick={() => setInput(p.split(' ').slice(1).join(' '))}
                className="whitespace-nowrap px-3 py-2 bg-dark-2 border border-purple-900/30 rounded-xl text-xs text-gray-300 hover:border-accent-purple hover:text-white transition-all">
                {p}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="px-4 py-4 border-t border-purple-900/30">
        <div className="flex gap-3 items-end">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
            placeholder="Ask Faizu anything about NEET..."
            rows={1}
            className="flex-1 bg-dark-2 border border-purple-900/40 rounded-2xl px-4 py-3 text-white text-sm focus:outline-none focus:border-accent-purple resize-none placeholder-gray-600"
            style={{ maxHeight: '120px' }}
          />
          <button onClick={send} disabled={loading || !input.trim()}
            className="w-12 h-12 rounded-2xl flex items-center justify-center text-white transition-all hover:opacity-90 active:scale-95 disabled:opacity-40 flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #06b6d4)' }}>
            {loading ? '⏳' : '➤'}
          </button>
        </div>
        <p className="text-xs text-gray-600 mt-2 text-center">Powered by Llama & Gemini · Faizu is here 24/7 📚</p>
      </div>
    </div>
  )
}