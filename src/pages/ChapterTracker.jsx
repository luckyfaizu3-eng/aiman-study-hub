import { useState, useEffect } from 'react'
import { db, auth } from '../firebase'
import { doc, setDoc, getDoc } from 'firebase/firestore'
import { onAuthStateChanged } from 'firebase/auth'
import toast from 'react-hot-toast'

const data = {
  11: {
    Physics: ['Physical World','Units & Measurements','Motion in a Straight Line','Motion in a Plane','Laws of Motion','Work, Energy & Power','System of Particles & Rotational Motion','Gravitation','Mechanical Properties of Solids','Mechanical Properties of Fluids','Thermal Properties of Matter','Thermodynamics','Kinetic Theory','Oscillations','Waves'],
    Chemistry: ['Some Basic Concepts of Chemistry','Structure of Atom','Classification of Elements & Periodicity','Chemical Bonding & Molecular Structure','States of Matter','Thermodynamics','Equilibrium','Redox Reactions','Hydrogen','s-Block Elements','p-Block Elements (Group 13 & 14)','Organic Chemistry – Basic Principles','Hydrocarbons','Environmental Chemistry'],
    Botany: ['The Living World','Biological Classification','Plant Kingdom','Morphology of Flowering Plants','Anatomy of Flowering Plants','Cell: The Unit of Life','Biomolecules','Cell Cycle & Cell Division','Transport in Plants','Mineral Nutrition','Photosynthesis in Higher Plants','Respiration in Plants','Plant Growth & Development'],
    Zoology: ['Animal Kingdom','Structural Organisation in Animals','Digestion & Absorption','Breathing & Exchange of Gases','Body Fluids & Circulation','Excretory Products & their Elimination','Locomotion & Movement','Neural Control & Coordination','Chemical Coordination & Integration'],
  },
  12: {
    Physics: ['Electric Charges & Fields','Electrostatic Potential & Capacitance','Current Electricity','Moving Charges & Magnetism','Magnetism & Matter','Electromagnetic Induction','Alternating Current','Electromagnetic Waves','Ray Optics & Optical Instruments','Wave Optics','Dual Nature of Radiation & Matter','Atoms','Nuclei','Semiconductor Electronics'],
    Chemistry: ['Solid State','Solutions','Electrochemistry','Chemical Kinetics','Surface Chemistry','d & f Block Elements','Coordination Compounds','Haloalkanes & Haloarenes','Alcohols, Phenols & Ethers','Aldehydes, Ketones & Carboxylic Acids','Amines','Biomolecules','Polymers','Chemistry in Everyday Life'],
    Botany: ['Sexual Reproduction in Flowering Plants','Principles of Inheritance & Variation','Molecular Basis of Inheritance','Strategies for Enhancement in Food Production','Microbes in Human Welfare','Biotechnology: Principles & Processes','Biotechnology & its Applications','Organisms & Populations','Ecosystem','Biodiversity & Conservation','Environmental Issues'],
    Zoology: ['Human Reproduction','Reproductive Health','Evolution','Human Health & Disease','Human Genome Project','Animal Husbandry'],
  }
}

const SUBJECT_COLORS = {
  Physics:   { active: '#3b82f6', light: 'rgba(59,130,246,0.15)', border: 'rgba(59,130,246,0.4)', text: '#93c5fd' },
  Chemistry: { active: '#10b981', light: 'rgba(16,185,129,0.15)', border: 'rgba(16,185,129,0.4)', text: '#6ee7b7' },
  Botany:    { active: '#7c3aed', light: 'rgba(124,58,237,0.15)', border: 'rgba(124,58,237,0.4)', text: '#c4b5fd' },
  Zoology:   { active: '#f59e0b', light: 'rgba(245,158,11,0.15)', border: 'rgba(245,158,11,0.4)', text: '#fcd34d' },
}

function formatDate(ts) {
  if (!ts) return ''
  const d = new Date(ts)
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) +
    ' at ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}

export default function ChapterTracker() {
  const [cls, setCls]               = useState(11)
  const [subject, setSubject]       = useState('Physics')
  const [done, setDone]             = useState({})
  const [tab, setTab]               = useState('pending')
  const [userId, setUserId]         = useState(null)
  const [loading, setLoading]       = useState(true)
  const [deleteTarget, setDeleteTarget] = useState(null)

  // ✅ FIX 1: Auth listener — setLoading(false) jab user nahi hoga
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, u => {
      if (u) {
        setUserId(u.uid)
      } else {
        setUserId(null)
        setLoading(false) // logged out ya login nahi — loading band karo
      }
    })
    return unsub
  }, [])

  // ✅ FIX 2: Firestore se load — sirf jab userId available ho
  useEffect(() => {
    if (!userId) return
    setLoading(true)
    getDoc(doc(db, 'chapterTracker', userId))
      .then(snap => {
        if (snap.exists()) setDone(snap.data().done || {})
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [userId])

  // Save to Firestore
  const saveDone = async (newDone) => {
    if (!userId) return
    try {
      await setDoc(doc(db, 'chapterTracker', userId), { done: newDone })
    } catch (e) {
      toast.error('Failed to save!')
    }
  }

  const key = (cl, sub, ch) => `${cl}__${sub}__${ch}`

  const toggle = (ch) => {
    const k = key(cls, subject, ch)
    setDone(prev => {
      const n = { ...prev }
      if (n[k]) {
        delete n[k]
        toast('Chapter unmarked', { icon: '↩️' })
      } else {
        n[k] = { completedAt: Date.now() }
        toast.success(`✅ "${ch}" completed!`, {
          style: { background: '#1e1e2e', color: '#fff', border: '1px solid rgba(124,58,237,0.4)' }
        })
      }
      saveDone(n)
      return n
    })
  }

  // ✅ FIX 3: Delete — sirf us chapter ko remove karo, baaki sab rahein
  const deleteCompleted = (ch) => {
    const k = key(cls, subject, ch)
    setDone(prev => {
      const n = { ...prev }
      delete n[k]
      saveDone(n)
      return n
    })
    setDeleteTarget(null)
    toast('Chapter removed', { icon: '🗑️' })
  }

  const resetSubject = () => {
    setDone(prev => {
      const n = { ...prev }
      chapters.forEach(ch => delete n[key(cls, subject, ch)])
      saveDone(n)
      toast.success(`Reset ${subject} progress!`)
      return n
    })
    setTab('pending')
  }

  const chapters    = data[cls][subject] || []
  const doneChs     = chapters.filter(ch => done[key(cls, subject, ch)])
  const pendChs     = chapters.filter(ch => !done[key(cls, subject, ch)])
  const pct         = chapters.length ? Math.round((doneChs.length / chapters.length) * 100) : 0

  const totalAll    = Object.values(data[cls]).flat().length
  const doneAll     = Object.entries(data[cls]).reduce((a, [sub, chs]) =>
    a + chs.filter(ch => done[key(cls, sub, ch)]).length, 0)
  const overallPct  = totalAll ? Math.round((doneAll / totalAll) * 100) : 0

  const color       = SUBJECT_COLORS[subject]
  const displayChs  = tab === 'pending' ? pendChs : doneChs

  const BG = {
    background: 'linear-gradient(135deg, #0a0a0f 0%, #0f0a1a 50%, #0a0f1a 100%)',
    minHeight: '100vh',
  }

  if (loading) return (
    <div style={{ ...BG, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: 48, height: 48, border: '3px solid rgba(124,58,237,0.3)', borderTop: '3px solid #7c3aed', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }} />
        <p style={{ color: '#6b7280', fontSize: 14 }}>Loading your progress...</p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )

  return (
    <div style={{ ...BG, position: 'relative', overflow: 'hidden' }}>
      {/* Background orbs */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,58,237,0.2), transparent)', animation: 'pulse 4s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(6,182,212,0.2), transparent)', animation: 'pulse 4s ease-in-out infinite 1s' }} />
        <div style={{ position: 'absolute', top: '40%', right: '20%', width: 256, height: 256, borderRadius: '50%', background: 'radial-gradient(circle, rgba(16,185,129,0.1), transparent)', animation: 'pulse 4s ease-in-out infinite 2s' }} />
        {[...Array(20)].map((_, i) => (
          <div key={i} style={{
            position: 'absolute', borderRadius: '50%', background: '#fff',
            width: Math.random() * 2 + 1, height: Math.random() * 2 + 1,
            top: Math.random() * 100 + '%', left: Math.random() * 100 + '%',
            opacity: Math.random() * 0.4 + 0.1,
            animation: `pulse ${Math.random() * 3 + 2}s ease-in-out infinite ${Math.random() * 3}s`
          }} />
        ))}
      </div>

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
        @keyframes spin { to{transform:rotate(360deg)} }
        @keyframes slideIn { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        .chap-card:hover { transform: translateY(-2px) !important; }
        .tab-btn:hover { opacity: 0.85; }
        .sub-pill:hover { transform: scale(1.05); }
      `}</style>

      <div style={{ position: 'relative', zIndex: 1, padding: '24px 16px', maxWidth: 680, margin: '0 auto' }}>

        {/* Header */}
        <div style={{ marginBottom: 24, animation: 'slideIn 0.4s ease' }}>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#fff', marginBottom: 4, fontFamily: 'Sora, sans-serif' }}>
            📚 Chapter Tracker
          </h1>
          <p style={{ fontSize: 13, color: '#6b7280' }}>Tap any chapter to mark it complete — synced to cloud</p>
        </div>

        {/* Class Toggle */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 20, background: 'rgba(255,255,255,0.05)', borderRadius: 14, padding: 4 }}>
          {[11, 12].map(c => (
            <button key={c} onClick={() => { setCls(c); setSubject('Physics'); setTab('pending') }} style={{
              flex: 1, padding: '10px 0', borderRadius: 10, border: 'none', cursor: 'pointer', transition: 'all 0.2s',
              background: cls === c ? 'rgba(124,58,237,0.8)' : 'transparent',
              color: cls === c ? '#fff' : '#6b7280',
              fontSize: 14, fontWeight: cls === c ? 700 : 400,
            }}>
              Class {c}
            </button>
          ))}
        </div>

        {/* Overall Progress */}
        <div style={{ background: 'rgba(30,30,46,0.7)', backdropFilter: 'blur(10px)', borderRadius: 20, padding: '18px 20px', marginBottom: 20, border: '1px solid rgba(124,58,237,0.2)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontSize: 12, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Class {cls} Overall</span>
            <span style={{ fontSize: 13, color: '#fff', fontWeight: 700 }}>{doneAll} / {totalAll} — {overallPct}%</span>
          </div>
          <div style={{ height: 8, background: 'rgba(255,255,255,0.07)', borderRadius: 6, overflow: 'hidden', marginBottom: 16 }}>
            <div style={{ height: '100%', borderRadius: 6, transition: 'width 0.5s ease', width: `${overallPct}%`, background: 'linear-gradient(90deg, #7c3aed, #06b6d4)' }} />
          </div>
          {/* Subject mini stats */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {Object.keys(data[cls]).map(sub => {
              const chs = data[cls][sub]
              const dc  = chs.filter(ch => done[key(cls, sub, ch)]).length
              const c   = SUBJECT_COLORS[sub]
              return (
                <div key={sub} className="sub-pill" onClick={() => { setSubject(sub); setTab('pending') }} style={{
                  background: c.light, border: `1px solid ${c.border}`, borderRadius: 10,
                  padding: '6px 12px', cursor: 'pointer', transition: 'transform 0.15s',
                }}>
                  <div style={{ fontSize: 10, color: c.text, fontWeight: 600 }}>{sub}</div>
                  <div style={{ fontSize: 12, color: c.active, fontWeight: 700 }}>{dc}/{chs.length}</div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Subject Tabs */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 14, flexWrap: 'wrap' }}>
          {Object.keys(data[cls]).map(sub => {
            const c = SUBJECT_COLORS[sub]
            const isActive = subject === sub
            return (
              <button key={sub} onClick={() => { setSubject(sub); setTab('pending') }} style={{
                padding: '8px 18px', borderRadius: 20, cursor: 'pointer', transition: 'all 0.2s',
                border: isActive ? `1.5px solid ${c.active}` : '1.5px solid rgba(255,255,255,0.1)',
                background: isActive ? c.active : 'rgba(255,255,255,0.04)',
                color: isActive ? '#fff' : '#9ca3af',
                fontSize: 13, fontWeight: 500,
              }}>
                {sub}
              </button>
            )
          })}
        </div>

        {/* Subject Progress */}
        <div style={{ background: 'rgba(30,30,46,0.7)', backdropFilter: 'blur(10px)', borderRadius: 16, padding: '14px 18px', marginBottom: 14, border: `1px solid ${color.border}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 12, color: '#9ca3af', fontWeight: 500 }}>{subject} — Class {cls}</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: color.active }}>{doneChs.length} / {chapters.length} — {pct}%</span>
          </div>
          <div style={{ height: 6, background: 'rgba(255,255,255,0.07)', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{ height: '100%', borderRadius: 4, transition: 'width 0.5s ease', width: `${pct}%`, background: color.active }} />
          </div>
        </div>

        {/* Pending / Completed Toggle */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 16, background: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 4 }}>
          <button className="tab-btn" onClick={() => setTab('pending')} style={{
            flex: 1, padding: '9px 0', borderRadius: 9, border: 'none', cursor: 'pointer', transition: 'all 0.2s',
            background: tab === 'pending' ? 'rgba(255,255,255,0.08)' : 'transparent',
            color: tab === 'pending' ? '#fff' : '#6b7280',
            fontSize: 13, fontWeight: tab === 'pending' ? 600 : 400,
          }}>
            Pending ({pendChs.length})
          </button>
          <button className="tab-btn" onClick={() => setTab('done')} style={{
            flex: 1, padding: '9px 0', borderRadius: 9, border: 'none', cursor: 'pointer', transition: 'all 0.2s',
            background: tab === 'done' ? color.active : 'transparent',
            color: tab === 'done' ? '#fff' : '#6b7280',
            fontSize: 13, fontWeight: tab === 'done' ? 600 : 400,
          }}>
            ✓ Completed ({doneChs.length})
          </button>
        </div>

        {/* Empty States */}
        {tab === 'done' && doneChs.length === 0 && (
          <div style={{ background: 'rgba(30,30,46,0.7)', borderRadius: 16, padding: '40px 20px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>📖</div>
            <p style={{ color: '#6b7280', fontSize: 14 }}>No chapters completed yet in {subject}</p>
            <p style={{ color: '#4b5563', fontSize: 12, marginTop: 4 }}>Tap any chapter to mark it done!</p>
          </div>
        )}
        {tab === 'pending' && pendChs.length === 0 && (
          <div style={{ background: color.light, borderRadius: 16, padding: '40px 20px', textAlign: 'center', border: `1px solid ${color.border}` }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>🎉</div>
            <p style={{ color: color.text, fontSize: 14, fontWeight: 600 }}>All chapters done in {subject}!</p>
          </div>
        )}

        {/* Chapter Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(155px, 1fr))', gap: 10 }}>
          {displayChs.map(ch => {
            const k      = key(cls, subject, ch)
            const isDone = !!done[k]
            const meta   = done[k] || {}
            const origIdx = chapters.indexOf(ch)
            const dateStr = meta.completedAt ? formatDate(meta.completedAt) : null

            return (
              <div key={ch} className="chap-card" style={{
                background: isDone ? color.light : 'rgba(30,30,46,0.7)',
                border: isDone ? `1.5px solid ${color.active}` : '1px solid rgba(255,255,255,0.08)',
                borderRadius: 16, padding: '14px', cursor: 'pointer',
                transition: 'all 0.2s', backdropFilter: 'blur(10px)',
                animation: 'slideIn 0.3s ease',
              }}>
                {/* Chapter number */}
                <div style={{ fontSize: 10, color: isDone ? color.text : '#4b5563', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>
                  Ch {origIdx + 1}
                </div>

                {/* Title + check */}
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: isDone ? 10 : 0 }}
                  onClick={() => tab === 'pending' && toggle(ch)}>
                  <p style={{ fontSize: 12, lineHeight: 1.5, color: isDone ? color.text : '#e5e7eb', fontWeight: isDone ? 600 : 400, margin: 0, flex: 1 }}>
                    {ch}
                  </p>
                  <div style={{
                    width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
                    background: isDone ? color.active : 'rgba(255,255,255,0.07)',
                    border: isDone ? 'none' : '1.5px solid rgba(255,255,255,0.15)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 1
                  }}>
                    {isDone && <svg width="11" height="11" viewBox="0 0 10 10"><path d="M2 5L4 7L8 3" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                  </div>
                </div>

                {/* Meta info for completed */}
                {isDone && (
                  <div style={{ borderTop: `1px solid ${color.border}`, paddingTop: 8 }}>
                    {dateStr && (
                      <p style={{ fontSize: 10, color: color.text, margin: '0 0 8px', opacity: 0.8 }}>
                        📅 {dateStr}
                      </p>
                    )}

                    {/* ✅ Delete button — confirm pehle, phir delete */}
                    {tab === 'done' && (
                      deleteTarget === ch ? (
                        <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                          <button
                            onClick={(e) => { e.stopPropagation(); deleteCompleted(ch) }}
                            style={{ flex: 1, padding: '5px 0', borderRadius: 8, border: 'none', cursor: 'pointer', background: '#ef4444', color: '#fff', fontSize: 11, fontWeight: 600 }}
                          >Haan, hata do</button>
                          <button
                            onClick={(e) => { e.stopPropagation(); setDeleteTarget(null) }}
                            style={{ flex: 1, padding: '5px 0', borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', background: 'transparent', color: '#9ca3af', fontSize: 11 }}
                          >Cancel</button>
                        </div>
                      ) : (
                        <button
                          onClick={(e) => { e.stopPropagation(); setDeleteTarget(ch) }}
                          style={{ width: '100%', padding: '5px 0', borderRadius: 8, marginBottom: 4, border: '1px solid rgba(239,68,68,0.3)', cursor: 'pointer', background: 'rgba(239,68,68,0.1)', color: '#f87171', fontSize: 11, fontWeight: 500 }}
                        >🗑 Remove</button>
                      )
                    )}

                    {/* Re-read button */}
                    {tab === 'done' && (
                      <button
                        onClick={(e) => { e.stopPropagation(); toggle(ch) }}
                        style={{ width: '100%', padding: '5px 0', borderRadius: 8, border: `1px solid ${color.border}`, cursor: 'pointer', background: 'transparent', color: color.text, fontSize: 11, fontWeight: 500 }}
                      >📖 Mark for Re-read</button>
                    )}
                  </div>
                )}

                {/* Pending card click area */}
                {!isDone && (
                  <div
                    onClick={() => toggle(ch)}
                    style={{ marginTop: 8, width: '100%', padding: '5px 0', borderRadius: 8, border: `1px solid rgba(255,255,255,0.08)`, background: 'rgba(255,255,255,0.03)', color: '#6b7280', fontSize: 11, textAlign: 'center', cursor: 'pointer' }}
                  >
                    Tap to complete
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Reset Button */}
        <div style={{ marginTop: 28, textAlign: 'center' }}>
          <button
            onClick={() => { if (window.confirm(`Reset all ${subject} progress?`)) resetSubject() }}
            style={{ padding: '10px 24px', borderRadius: 12, border: '1px solid rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.08)', color: '#f87171', fontSize: 12, cursor: 'pointer', transition: 'all 0.2s' }}
          >
            🔄 Reset {subject} Progress
          </button>
        </div>

      </div>
    </div>
  )
}