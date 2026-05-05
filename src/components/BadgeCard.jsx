export default function BadgeCard({ icon, title, desc, earned }) {
  return (
    <div className={`rounded-2xl p-4 border transition-all ${
      earned
        ? 'bg-dark-2 border-accent-purple/40'
        : 'bg-dark-2 border-dark-3 opacity-40 grayscale'
    }`}>
      <div className="text-3xl mb-2">{icon}</div>
      <p className={`text-sm font-bold ${earned ? 'text-white' : 'text-gray-500'}`}>
        {title}
      </p>
      <p className="text-xs text-gray-500 mt-1">{desc}</p>
      {earned && (
        <span className="inline-block mt-2 text-xs bg-accent-purple/20 text-accent-purple px-2 py-0.5 rounded-full font-semibold">
          Earned ✓
        </span>
      )}
    </div>
  )
}