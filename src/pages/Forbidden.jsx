import { Link } from "react-router-dom";

export default function Forbidden() {
  return (
    <div className="wrap">
      <div className="card mb-0 text-center py-11">
        <i className="ti ti-lock text-[52px] text-red" />
        <h2 className="text-xl font-bold mt-3.5 mb-2">Not authorized</h2>
        <p className="text-sm text-ink-2 leading-relaxed">
          Your account doesn&apos;t have access to this page. Contact your administrator if you
          think this is a mistake.
        </p>
        <Link to="/onboarding/new" className="btn-primary inline-block mt-5 no-underline">
          Back to onboarding
        </Link>
      </div>
    </div>
  );
}
