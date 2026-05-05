import { useEffect, useState } from 'react'
import { useStore } from '../store/useStore'

export default function Countdown({ type }) {
  const { neetDate, boardDate } = useStore()
  const [timeLeft, setTimeLeft] = useState({})

  const targetDate = type === 'neet' ? neetDate : boardDate
  const label = type === 'neet' ? 'NEET 2027' : '12th Boards'
  const icon = type === 'neet' ? '🎯' : '📖'

  useEffect(() => {
    const calc = () => {
      const now = new Date()
      const target = new Date(targetDate)
      const diff = target - now

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 })
        return
      }

      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000),
      })
    }
    calc()
    const timer = setInterval(calc, 1000)
    return () => clearInterval(timer)
  }, [targetDate])

  const days = timeLeft.days || 0
  const urgency = days < 30 ? 'text-accent-red' : days < 90 ? 'text-accent-amber' : 'text-accent-green'
  const borderColor = days < 30 ? 'border-red-500/30' : days < 90 ? 'border-amber-500/30' : 'border-green-500/30'

  return (
    <div className={`bg-dark-2 rounded-2xl p-4 border ${borderColor}`}>
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">{icon}</span>
        <p className="text-xs font-semibold text-gray-300">{label}</p>
      </div>
      <p className={`text-3xl font-bold font-mono ${urgency}`}>{days}</p>
      <p className="text-xs text-gray-500 mt-1">days left</p>
      <p className="text-xs text-gray-600 mt-2 font-mono">
        {String(timeLeft.hours || 0).padStart(2, '0')}:
        {String(timeLeft.minutes || 0).padStart(2, '0')}:
        {String(timeLeft.seconds || 0).padStart(2, '0')}
      </p>
    </div>
  )
}