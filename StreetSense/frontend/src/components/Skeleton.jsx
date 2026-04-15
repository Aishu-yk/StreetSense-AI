export function SkeletonCard() {
  return (
    <div className="card p-4 animate-pulse">
      <div className="h-4 bg-brown-200 dark:bg-brown-700 rounded w-3/4 mb-3" />
      <div className="h-3 bg-brown-100 dark:bg-brown-600 rounded w-1/2 mb-2" />
      <div className="h-3 bg-brown-100 dark:bg-brown-600 rounded w-2/3" />
    </div>
  )
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-4 p-4 animate-pulse">
      <div className="w-12 h-12 rounded-xl bg-brown-200 dark:bg-brown-700 flex-shrink-0" />
      <div className="flex-1">
        <div className="h-4 bg-brown-200 dark:bg-brown-700 rounded w-1/2 mb-2" />
        <div className="h-3 bg-brown-100 dark:bg-brown-600 rounded w-1/3" />
      </div>
    </div>
  )
}

export function SkeletonList({ count = 4 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => <SkeletonRow key={i} />)}
    </div>
  )
}
