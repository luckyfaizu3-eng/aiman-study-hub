import { useState, useRef, useEffect } from 'react'
import { useStore } from '../store/useStore'

const WORKER_URL = 'https://white-limit-e2fe.luckyfaizu3.workers.dev/'

const topperData = {
  dailyHours: 10,
  weeklyHours: 70,
  chaptersPerWeek: 8,
  revisionCycles: 3,
  mockTests: 4,
  sleepHours: 7,
  schedule: [
    { time: '5:00 AM', task: 'Wake up + revision', icon: '🌅' },
    { time: '6:00 AM', task: 'Physics — 2 hours', icon: '⚡' },
    { time: '8:00 AM', task: 'Breakfast + short break', icon: '🍳' },
    { time: '9:00 AM', task: 'Chemistry — 2 hours', icon: '🧪' },
    { time: '11:00 AM', task: 'Biology — 2 hours', icon: '🌱' },
    { time: '1:00 PM', task: 'Lunch + rest', icon: '🍱' },
    { time: '2:30 PM', task: 'Mock test / MCQs', icon: '📝' },
    { time: '5:00 PM', task: 'Revision + notes', icon: '📖' },
    { time: '7:00 PM', task: 'Dinner + break', icon: '🌙' },
    { time: '8:00 PM', task: 'Weak topics focus', icon: '🎯' },
    { time: '10:00 PM', task: 'Sleep', icon: '😴' },
  ]
}

// Animated counter hook
function useAnimatedValue(target, duration = 1000) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    let start = 0
    const step = target / (duration / 16)
    const timer = setInterval(() => {
      start += step
      if (start >= target) { setValue(target); clearInterval(timer) }
      else setValue(start)
    }, 16)
    return () => clearInterval(timer)
  }, [target, duration])
  return value
}

export default function MirrorMode() {
  const { todayStudiedMinutes, streak, dailyGoalHours } = useStore()
  const [aiPlan, setAiPlan] = useState('')
  const [streamingPlan, setStreamingPlan] = useState('')
  const [loadingPlan, setLoadingPlan] = useState(false)
  const [activeTab, setActiveTab] = useState('compare')
  const planRef = useRef(null)

  const todayHours = todayStudiedMinutes / 60
  const gap = Math.max(0, topperData.dailyHours - todayHours)
  const gapPercent = Math.min(100, (todayHours / topperData.dailyHours) * 100)
  const animatedPercent = useAnimatedValue(gapPercent, 1200)

  const isAlert = gap > 5
  const isWarning = gap > 2 && gap <= 5
  const isGood = gap <= 2

  const statusColor = isAlert ? '#ef4444' : isWarning ? '#f59e0b' : '#10b981'
  const statusBg = isAlert ? 'rgba(239,68,68,0.08)' : isWarning ? 'rgba(245,158,11,0.08)' : 'rgba(16,185,129,0.08)'
  const statusBorder = isAlert ? 'rgba(239,68,68,0.3)' : isWarning ? 'rgba(245,158,11,0.3)' : 'rgba(16,185,129,0.3)'

  useEffect(() => {
    if (streamingPlan && planRef.current) {
      planRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [streamingPlan])

  const getAICatchUpPlan = async () => {
    setLoadingPlan(true)
    setAiPlan('')
    setStreamingPlan('')

    const messages = [
      {
        role: 'system',
        content: 'You are Faizu, an expert NEET coach. Give powerful, actionable, motivating advice. Use emojis, be direct, keep it energetic. Format with clear sections.'
      },
      {
        role: 'user',
        content: `I am a NEET 2027 aspirant. Today I studied ${todayHours.toFixed(1)} hours but a topper studies ${topperData.dailyHours} hours daily. My current streak is ${streak} days. My daily goal is ${dailyGoalHours} hours.

Give me a realistic and motivating catch-up plan:
1. Exact hours I need to study daily to catch up in 30-45 days
2. A simple daily schedule
3. Top 3 high-yield subjects to focus on
4. One powerful motivational message

Keep it punchy, practical, and energetic!`
      }
    ]

    try {
      const response = await fetch(WORKER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages, max_tokens: 800, temperature: 0.75 })
      })

      if (!response.ok) throw new Error('Failed')

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let fullText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })
        for (const line of chunk.split('\n')) {
          const trimmed = line.trim()
          if (!trimmed.startsWith('data:')) continue
          const jsonStr = trimmed.replace(/^data:\s*/, '')
          if (jsonStr === '[DONE]') continue
          try {
            const data = JSON.parse(jsonStr)
            const token = data?.choices?.[0]?.delta?.content || ''
            if (token) { fullText += token; setStreamingPlan(fullText) }
          } catch { }
        }
      }

      setAiPlan(fullText || 'Could not generate plan. Try again!')
    } catch {
      setAiPlan('Connection error. Please try again! 🔄')
    }

    setStreamingPlan('')
    setLoadingPlan(false)
  }

  const displayPlan = streamingPlan || aiPlan

  // Circular progress arc
  const r = 54, cx = 70, cy = 70
  const circumference = 2 * Math.PI * r
  const dashOffset = circumference * (1 - animatedPercent / 100)

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0f', fontFamily: "'Inter', sans-serif" }}
      className="px-4 py-6 max-w-2xl mx-auto">

      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
          <div style={{
            width: 44, height: 44, borderRadius: 14,
            background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22
          }}>🪞</div>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 800, color: '#fff', margin: 0, letterSpacing: '-0.5px' }}>Mirror Mode</h1>
            <p style={{ fontSize: 11, color: '#6b7280', margin: 0 }}>You vs NEET Topper · Reality Check</p>
          </div>
          {/* Live badge */}
          <div style={{
            marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6,
            background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)',
            borderRadius: 20, padding: '4px 10px'
          }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981', animation: 'pulse 2s infinite' }} />
            <span style={{ fontSize: 10, color: '#10b981', fontWeight: 600 }}>LIVE</span>
          </div>
        </div>
      </div>

      {/* Status Banner */}
      <div style={{
        background: statusBg, border: `1px solid ${statusBorder}`,
        borderRadius: 16, padding: '14px 16px', marginBottom: 20,
        display: 'flex', alignItems: 'center', gap: 12
      }}>
        <span style={{ fontSize: 24 }}>{isAlert ? '🚨' : isWarning ? '⚠️' : '✅'}</span>
        <div>
          <p style={{ fontSize: 13, fontWeight: 700, color: statusColor, margin: 0 }}>
            {isAlert ? `Red Alert — ${gap.toFixed(1)}h behind today!` :
              isWarning ? `Warning — ${gap.toFixed(1)}h behind` :
              todayHours > 0 ? 'Crushing it! Almost topper pace!' : 'Start studying to track your progress'}
          </p>
          <p style={{ fontSize: 11, color: statusColor, opacity: 0.7, margin: '2px 0 0' }}>
            {isAlert ? `A topper studies ${topperData.dailyHours}h daily. Close the gap now!` :
              isWarning ? 'Push harder! You can still close this gap.' :
              todayHours > 0 ? `Only ${gap.toFixed(1)}h gap remaining. Keep it up!` : 'Log your study time to see comparison'}
          </p>
        </div>
      </div>

      {/* Hero comparison: Circular progress */}
      <div style={{
        background: '#111118', border: '1px solid rgba(124,58,237,0.15)',
        borderRadius: 20, padding: 20, marginBottom: 20
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          {/* SVG circular progress */}
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <svg width={140} height={140}>
              {/* Track */}
              <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={10} />
              {/* Progress */}
              <circle cx={cx} cy={cy} r={r} fill="none"
                stroke="url(#progressGrad)" strokeWidth={10}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                transform={`rotate(-90 ${cx} ${cy})`}
                style={{ transition: 'stroke-dashoffset 0.05s' }}
              />
              <defs>
                <linearGradient id="progressGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={isAlert ? '#ef4444' : '#7c3aed'} />
                  <stop offset="100%" stopColor={isAlert ? '#f59e0b' : '#06b6d4'} />
                </linearGradient>
              </defs>
              {/* Center text */}
              <text x={cx} y={cy - 6} textAnchor="middle" fill="#fff" fontSize={20} fontWeight={800}>
                {animatedPercent.toFixed(0)}%
              </text>
              <text x={cx} y={cy + 12} textAnchor="middle" fill="#6b7280" fontSize={10}>
                of topper
              </text>
            </svg>
          </div>

          {/* Stats */}
          <div style={{ flex: 1 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                { label: 'You today', val: `${todayHours.toFixed(1)}h`, color: '#a78bfa' },
                { label: 'Topper daily', val: `${topperData.dailyHours}h`, color: '#fbbf24' },
                { label: 'Your streak', val: `${streak}d`, color: '#34d399' },
                { label: 'Hours gap', val: `${gap.toFixed(1)}h`, color: statusColor },
              ].map(s => (
                <div key={s.label} style={{
                  background: '#0a0a0f', borderRadius: 12, padding: '10px 12px',
                  border: '1px solid rgba(255,255,255,0.05)'
                }}>
                  <p style={{ fontSize: 18, fontWeight: 800, color: s.color, margin: 0 }}>{s.val}</p>
                  <p style={{ fontSize: 10, color: '#6b7280', margin: '2px 0 0' }}>{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex', gap: 4, background: '#111118',
        borderRadius: 14, padding: 4, marginBottom: 20,
        border: '1px solid rgba(255,255,255,0.05)'
      }}>
        {[
          { id: 'compare', label: '📊 Stats' },
          { id: 'schedule', label: '🗓 Schedule' },
          { id: 'plan', label: '🤖 AI Plan' },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            style={{
              flex: 1, padding: '8px 0', borderRadius: 10, fontSize: 12, fontWeight: 600,
              border: 'none', cursor: 'pointer', transition: 'all 0.2s',
              background: activeTab === tab.id ? 'linear-gradient(135deg, #7c3aed, #06b6d4)' : 'transparent',
              color: activeTab === tab.id ? '#fff' : '#6b7280'
            }}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: Compare */}
      {activeTab === 'compare' && (
        <div>
          {/* Side by side */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
            {/* You */}
            <div style={{
              background: '#111118', borderRadius: 18, padding: 16,
              border: '1px solid rgba(124,58,237,0.25)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 14 }}>
                <span style={{ fontSize: 14 }}>👤</span>
                <span style={{ fontSize: 11, fontWeight: 700, color: '#a78bfa' }}>YOU</span>
              </div>
              {[
                { label: 'Today', val: `${todayHours.toFixed(1)}h`, big: true },
                { label: 'Streak', val: `${streak} days` },
                { label: 'Daily goal', val: `${dailyGoalHours}h` },
                { label: 'Weekly est.', val: `${(todayHours * 7).toFixed(0)}h` },
              ].map(s => (
                <div key={s.label} style={{ marginBottom: 10 }}>
                  <p style={{ fontSize: s.big ? 24 : 16, fontWeight: 800, color: '#a78bfa', margin: 0 }}>{s.val}</p>
                  <p style={{ fontSize: 10, color: '#4b5563', margin: 0 }}>{s.label}</p>
                </div>
              ))}
            </div>

            {/* Topper */}
            <div style={{
              background: '#111118', borderRadius: 18, padding: 16,
              border: '1px solid rgba(251,191,36,0.25)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 14 }}>
                <span style={{ fontSize: 14 }}>🏆</span>
                <span style={{ fontSize: 11, fontWeight: 700, color: '#fbbf24' }}>TOPPER</span>
              </div>
              {[
                { label: 'Daily avg', val: `${topperData.dailyHours}h`, big: true },
                { label: 'Streak', val: '365+ days' },
                { label: 'Mock tests', val: `${topperData.mockTests}/week` },
                { label: 'Weekly', val: `${topperData.weeklyHours}h` },
              ].map(s => (
                <div key={s.label} style={{ marginBottom: 10 }}>
                  <p style={{ fontSize: s.big ? 24 : 16, fontWeight: 800, color: '#fbbf24', margin: 0 }}>{s.val}</p>
                  <p style={{ fontSize: 10, color: '#4b5563', margin: 0 }}>{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Gap bar */}
          <div style={{
            background: '#111118', borderRadius: 16, padding: 16,
            border: '1px solid rgba(255,255,255,0.05)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ fontSize: 12, color: '#9ca3af', fontWeight: 600 }}>Today's pace</span>
              <span style={{ fontSize: 12, color: statusColor, fontWeight: 700 }}>{gapPercent.toFixed(0)}%</span>
            </div>
            <div style={{ height: 8, background: 'rgba(255,255,255,0.06)', borderRadius: 99, overflow: 'hidden' }}>
              <div style={{
                height: '100%', borderRadius: 99,
                width: `${animatedPercent}%`,
                background: isAlert
                  ? 'linear-gradient(90deg,#ef4444,#f59e0b)'
                  : isWarning
                  ? 'linear-gradient(90deg,#f59e0b,#10b981)'
                  : 'linear-gradient(90deg,#7c3aed,#10b981)',
                transition: 'width 0.05s'
              }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
              <span style={{ fontSize: 10, color: '#4b5563' }}>0h</span>
              <span style={{ fontSize: 10, color: '#4b5563' }}>{topperData.dailyHours}h target</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Schedule */}
      {activeTab === 'schedule' && (
        <div style={{
          background: '#111118', borderRadius: 20, padding: 16,
          border: '1px solid rgba(251,191,36,0.15)'
        }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: '#fbbf24', marginBottom: 16 }}>
            🏆 Topper's Daily Blueprint
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {topperData.schedule.map((item, i) => {
              const now = new Date()
              const [h, m] = item.time.split(':')
              const isPM = item.time.includes('PM')
              const hour = parseInt(h) + (isPM && parseInt(h) !== 12 ? 12 : 0)
              const isCurrent = now.getHours() === hour
              return (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 12px', borderRadius: 12,
                  background: isCurrent ? 'rgba(124,58,237,0.15)' : 'transparent',
                  border: isCurrent ? '1px solid rgba(124,58,237,0.3)' : '1px solid transparent',
                  transition: 'all 0.2s'
                }}>
                  <span style={{ fontSize: 16 }}>{item.icon}</span>
                  <span style={{
                    fontSize: 11, fontFamily: 'monospace', fontWeight: 700,
                    color: isCurrent ? '#a78bfa' : '#06b6d4', width: 60, flexShrink: 0
                  }}>{item.time}</span>
                  <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.05)' }} />
                  <span style={{ fontSize: 12, color: isCurrent ? '#fff' : '#9ca3af', fontWeight: isCurrent ? 600 : 400 }}>
                    {item.task}
                  </span>
                  {isCurrent && <span style={{ fontSize: 10, color: '#a78bfa', fontWeight: 700 }}>← NOW</span>}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Tab: AI Plan */}
      {activeTab === 'plan' && (
        <div>
          <div style={{
            background: '#111118', borderRadius: 20, padding: 16,
            border: '1px solid rgba(124,58,237,0.2)', marginBottom: 12
          }}>
            <p style={{ fontSize: 13, fontWeight: 700, color: '#fff', margin: '0 0 6px' }}>
              AI Catch-Up Calculator 🤖
            </p>
            <p style={{ fontSize: 12, color: '#6b7280', margin: '0 0 16px', lineHeight: 1.5 }}>
              Faizu AI will analyze your current pace and generate a personalized catch-up plan to match topper level.
            </p>

            {/* Info pills */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
              {[
                { label: `${todayHours.toFixed(1)}h studied`, color: '#a78bfa' },
                { label: `${gap.toFixed(1)}h gap`, color: statusColor },
                { label: `${streak} day streak`, color: '#34d399' },
              ].map(p => (
                <div key={p.label} style={{
                  padding: '4px 10px', borderRadius: 99, fontSize: 11, fontWeight: 600,
                  background: 'rgba(255,255,255,0.05)', color: p.color,
                  border: `1px solid ${p.color}30`
                }}>{p.label}</div>
              ))}
            </div>

            <button onClick={getAICatchUpPlan} disabled={loadingPlan}
              style={{
                width: '100%', padding: '14px', borderRadius: 14, fontSize: 14,
                fontWeight: 700, color: '#fff', border: 'none', cursor: loadingPlan ? 'not-allowed' : 'pointer',
                background: loadingPlan ? 'rgba(124,58,237,0.4)' : 'linear-gradient(135deg,#7c3aed,#06b6d4)',
                opacity: loadingPlan ? 0.7 : 1, transition: 'all 0.2s',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
              }}>
              {loadingPlan ? (
                <>
                  <span style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>⏳</span>
                  Faizu is calculating...
                </>
              ) : '⚡ Generate My Catch-Up Plan'}
            </button>
          </div>

          {/* Streaming / Plan output */}
          {(displayPlan || loadingPlan) && (
            <div ref={planRef} style={{
              background: '#111118', borderRadius: 20, padding: 16,
              border: '1px solid rgba(124,58,237,0.25)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: 8,
                  background: 'linear-gradient(135deg,#7c3aed,#06b6d4)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14
                }}>🤖</div>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#a78bfa' }}>Faizu's Plan for You</span>
                {streamingPlan && (
                  <div style={{ display: 'flex', gap: 3, marginLeft: 4 }}>
                    {[0, 150, 300].map(d => (
                      <div key={d} style={{
                        width: 5, height: 5, borderRadius: '50%', background: '#7c3aed',
                        animation: `bounce 0.9s ${d}ms infinite`
                      }} />
                    ))}
                  </div>
                )}
              </div>
              {displayPlan ? (
                <p style={{ fontSize: 12, color: '#d1d5db', lineHeight: 1.8, margin: 0, whiteSpace: 'pre-wrap' }}>
                  {displayPlan}
                  {streamingPlan && (
                    <span style={{
                      display: 'inline-block', width: 2, height: 14,
                      background: '#a78bfa', marginLeft: 2,
                      animation: 'blink 1s infinite', verticalAlign: 'middle'
                    }} />
                  )}
                </p>
              ) : (
                <div style={{ display: 'flex', gap: 4, alignItems: 'center', padding: '8px 0' }}>
                  {[0, 150, 300].map(d => (
                    <div key={d} style={{
                      width: 7, height: 7, borderRadius: '50%', background: '#7c3aed',
                      animation: `bounce 0.9s ${d}ms infinite`
                    }} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* CSS animations */}
      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        @keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
      `}</style>
    </div>
  )
}