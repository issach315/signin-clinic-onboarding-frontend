export function EmptyState({ icon = "ti-inbox", title, message }) {
  return (
    <div className="text-center py-10 px-4 text-ink-3">
      <i className={`ti ${icon} text-3xl`} />
      {title && <div className="text-sm font-semibold text-ink-2 mt-2">{title}</div>}
      {message && <div className="text-xs mt-1">{message}</div>}
    </div>
  );
}
