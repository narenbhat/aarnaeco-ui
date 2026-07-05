import React from "react";

interface SkeletonTableProps {
  columns: number;
  rows?: number;
}

export const SkeletonTable: React.FC<SkeletonTableProps> = ({ columns, rows = 5 }) => {
  return (
    <div className="w-full border rounded-xl overflow-hidden bg-card">
      <div className="w-full border-b bg-muted/50 p-4 flex gap-4">
        {Array.from({ length: columns }).map((_, i) => (
          <div key={`header-${i}`} className="h-4 bg-muted animate-pulse rounded flex-1"></div>
        ))}
      </div>
      <div className="flex flex-col">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={`row-${rowIndex}`} className="w-full border-b last:border-0 p-4 flex gap-4 items-center">
            {Array.from({ length: columns }).map((_, colIndex) => (
              <div key={`cell-${rowIndex}-${colIndex}`} className="h-4 bg-muted/50 animate-pulse rounded flex-1"></div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
