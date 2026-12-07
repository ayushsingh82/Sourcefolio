import type { ReactNode } from "react";

type StateProps = { title: string; children?: ReactNode; action?: ReactNode };

export function EmptyState({ title, children, action }: StateProps) {
  return (
    <section className="space-y-2 rounded-[28px] bg-white p-6 text-center ring-1 ring-[#e3e7f5]">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children && <div className="text-sm text-[#6b6b73]">{children}</div>}
      {action && <div className="pt-2">{action}</div>}
    </section>
  );
}

export function ErrorState({ title, children, action }: StateProps) {
  return (
    <section role="alert" className="space-y-2 rounded-[28px] bg-rose-50 p-6 text-rose-800 ring-1 ring-rose-100">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children && <div className="text-sm">{children}</div>}
      {action && <div className="pt-2">{action}</div>}
    </section>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`animate-pulse rounded-xl bg-[#f6efd2] ${className}`} />;
}

export function ListSkeleton({ rows = 3, label }: { rows?: number; label: string }) {
  return (
    <div role="status" aria-label={label} className="space-y-3 rounded-2xl bg-white p-4 ring-1 ring-[#e3e7f5]">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="space-y-2">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-3 w-1/3" />
          <Skeleton className="h-6 w-2/3" />
        </div>
      ))}
      <span className="sr-only">{label}</span>
    </div>
  );
}
