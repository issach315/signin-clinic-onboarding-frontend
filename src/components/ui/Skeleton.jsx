export function Skeleton({ className = "" }) {
  return <div className={`animate-pulse rounded-md bg-surface-1 ${className}`} />;
}

export function SkeletonRows({ rows = 3, className = "h-10" }) {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className={className} />
      ))}
    </div>
  );
}
