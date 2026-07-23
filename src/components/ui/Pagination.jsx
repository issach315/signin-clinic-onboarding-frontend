export function Pagination({ meta, onPageChange }) {
  if (!meta || meta.total_pages <= 1) return null;
  const { page, total_pages } = meta;

  return (
    <div className="flex items-center justify-between gap-2 mt-4 text-sm text-ink-2">
      <span>
        Page {page} of {total_pages} · {meta.total} total
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          className="btn-ghost !h-9 !px-3 !text-xs"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <i className="ti ti-chevron-left" /> Prev
        </button>
        <button
          type="button"
          className="btn-ghost !h-9 !px-3 !text-xs"
          disabled={page >= total_pages}
          onClick={() => onPageChange(page + 1)}
        >
          Next <i className="ti ti-chevron-right" />
        </button>
      </div>
    </div>
  );
}
