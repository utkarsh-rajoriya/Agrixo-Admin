export default function Spinner({ className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center py-20 gap-3 ${className}`}>
      <div className="w-9 h-9 border-[3px] border-gray-100 border-t-green-500 rounded-full animate-spin" />
      <p className="text-sm text-gray-400">Loading…</p>
    </div>
  );
}

export function TableSkeleton({ rows = 6, cols = 5 }) {
  return (
    <div className="animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-5 py-3.5 border-b border-gray-50">
          {Array.from({ length: cols }).map((_, j) => (
            <div key={j} className="flex-1 h-4 bg-gray-100 rounded-full" style={{ maxWidth: j === 0 ? 160 : 100 }} />
          ))}
        </div>
      ))}
    </div>
  );
}
