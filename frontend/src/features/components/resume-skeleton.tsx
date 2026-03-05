export const ResumeCardSkeleton = () => {
  return (
    <div className="flex items-center gap-3 rounded-xl border-2 border-border p-4">
      <div className="h-8 w-8 rounded bg-muted animate-pulse shrink-0" />

      <div className="flex-1 space-y-2">
        <div className="h-4 w-3/4 rounded bg-muted animate-pulse" />
        <div className="h-3 w-1/4 rounded bg-muted animate-pulse" />
      </div>
    </div>
  );
};
