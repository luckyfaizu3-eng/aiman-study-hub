export default function ProgressBar({ label, value, max, color = '#7c3aed' }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0

  return (
    <div className="mb-3">
      <div className="flex justify-between items-center mb-1.5">
        <p className="text-xs font-medium text-gray-300">{label}</p>
        <p className="text-xs text-gray-500">{value}/{max} — {pct}%</p>
      </div>
      <div className="h-2.5 bg-dark-1 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  )
}