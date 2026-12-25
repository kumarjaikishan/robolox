export function SkeletonBlock({ className = '' }) {
  return <div className={`neu-skeleton animate-pulse rounded-lg ${className}`} />;
}

export function PageSkeleton() {
  return (
    <div className="space-y-5">
      <SkeletonBlock className="h-28 w-full rounded-xl" />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <SkeletonBlock className="h-64 lg:col-span-5 rounded-xl" />
        <SkeletonBlock className="h-64 lg:col-span-7 rounded-xl" />
      </div>
    </div>
  );
}
