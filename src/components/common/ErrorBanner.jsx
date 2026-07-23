export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="card !py-3.5 !px-4 !mb-3.5 bg-red/[.06] border-red/30 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2 text-red text-sm">
        <i className="ti ti-alert-triangle" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button type="button" className="btn-ghost !h-8 !text-xs flex-shrink-0" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
}
