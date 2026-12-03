export function SkeletonBlock({ className = '' }) {
  return <div className={`animate-pulse rounded-md bg-zinc-800/80 ${className}`} />;
}

export function PageSkeleton() {
  return (
    <div className="space-y-4">
      <SkeletonBlock className="h-28 w-full rounded-lg" />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <SkeletonBlock className="h-64 lg:col-span-5 rounded-lg" />
        <SkeletonBlock className="h-64 lg:col-span-7 rounded-lg" />
      </div>
    </div>
  );
}
