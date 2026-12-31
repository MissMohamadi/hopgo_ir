export function PageLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60dvh] flex-col items-center justify-center gap-4 px-5 py-16"
    >
      <div className="h-10 w-10 rounded-full border-4 border-plum-800/15 border-t-coral animate-spin dark:border-cream/15 dark:border-t-mint" />
      <p className="text-sm font-medium text-plum-800/70 dark:text-cream/70">در حال بارگذاری...</p>
    </div>
  );
}
