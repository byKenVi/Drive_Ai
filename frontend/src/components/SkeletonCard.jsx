import React from 'react';

export default function SkeletonCard() {
  return (
    <div className="bg-surface rounded-card overflow-hidden border border-border">
      {/* Top area */}
      <div className="skeleton h-28" />
      {/* Bottom info */}
      <div className="p-3 space-y-2">
        <div className="skeleton h-3.5 w-3/4 rounded" />
        <div className="skeleton h-3 w-1/2 rounded" />
      </div>
    </div>
  );
}
