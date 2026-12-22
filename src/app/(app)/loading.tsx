export default function AppLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-8 w-56 rounded-xl bg-neutral-200/80 dark:bg-neutral-800" />
        <div className="h-4 w-80 max-w-full rounded-lg bg-neutral-200/60 dark:bg-neutral-800/70" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="h-36 rounded-2xl bg-white/80 p-6 ring-1 ring-neutral-200/60 dark:bg-neutral-900/80 dark:ring-neutral-800" />
        <div className="h-36 rounded-2xl bg-white/80 p-6 ring-1 ring-neutral-200/60 dark:bg-neutral-900/80 dark:ring-neutral-800" />
      </div>

      <div className="space-y-4">
        <div className="h-44 rounded-2xl bg-white/80 p-6 ring-1 ring-neutral-200/60 dark:bg-neutral-900/80 dark:ring-neutral-800" />
        <div className="h-44 rounded-2xl bg-white/80 p-6 ring-1 ring-neutral-200/60 dark:bg-neutral-900/80 dark:ring-neutral-800" />
      </div>
    </div>
  );
}
