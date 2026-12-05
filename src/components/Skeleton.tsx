interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-xl bg-surface-muted ${className}`}
    />
  );
}

export function LaptopCardSkeleton() {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 space-y-4">
      <Skeleton className="w-full aspect-[4/3] rounded-xl" />
      <div className="space-y-2.5">
        <Skeleton className="h-3.5 w-28" />
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-4 w-full" />
      </div>
      <div className="flex gap-2 pt-2">
        <Skeleton className="h-10 flex-1 rounded-xl" />
        <Skeleton className="h-10 w-11 rounded-xl" />
      </div>
    </div>
  );
}
