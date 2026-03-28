"use client";

import { clsx } from "clsx";

/** Animated shimmer skeleton for loading states. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={clsx(
        "animate-pulse bg-gray-200 rounded-lg",
        className
      )}
    />
  );
}

/** Full review-page skeleton */
export function ReviewSkeleton() {
  return (
    <div className="flex h-screen overflow-hidden">
      {/* Left pane */}
      <div className="w-[42%] border-r border-gray-200 p-5 space-y-3">
        <Skeleton className="h-4 w-24" />
        {Array.from({ length: 18 }).map((_, i) => (
          <Skeleton key={i} className={`h-3 ${i % 4 === 3 ? "w-3/4" : "w-full"}`} />
        ))}
      </div>
      {/* Right pane */}
      <div className="flex-1 p-6 space-y-4">
        <div className="flex gap-4 mb-6">
          {[80, 64, 72, 56].map((w, i) => (
            <Skeleton key={i} className={`h-8 w-${w}`} />
          ))}
        </div>
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="border border-gray-200 rounded-xl p-5 space-y-3">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-5/6" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Card skeleton */
export function CardSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="border border-gray-200 rounded-xl p-5 space-y-3 bg-white">
      <Skeleton className="h-4 w-40" />
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className={`h-3 ${i === rows - 1 ? "w-3/4" : "w-full"}`} />
      ))}
    </div>
  );
}
