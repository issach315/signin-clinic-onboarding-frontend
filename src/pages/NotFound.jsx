import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="wrap">
      <div className="card mb-0 text-center py-11">
        <i className="ti ti-map-pin-off text-[52px] text-ink-3" />
        <h2 className="text-xl font-bold mt-3.5 mb-2">Page not found</h2>
        <p className="text-sm text-ink-2 leading-relaxed">
          That page doesn&apos;t exist, or you don&apos;t have a link for it yet.
        </p>
        <Link to="/" className="btn-primary inline-block mt-5 no-underline">
          Go home
        </Link>
      </div>
    </div>
  );
}
