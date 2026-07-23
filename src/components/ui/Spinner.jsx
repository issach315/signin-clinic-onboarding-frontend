export function Spinner({ className = "" }) {
  return (
    <i className={`ti ti-loader-2 animate-spin ${className}`} aria-hidden="true" />
  );
}

export function FullPageLoader({ label = "Loading…" }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24 text-ink-3">
      <Spinner className="text-2xl" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
