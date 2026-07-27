import { useState } from "react";
import { Link } from "react-router-dom";

import { ErrorBanner } from "../components/common/ErrorBanner";
import { AppNav } from "../components/layout/AppNav";
import { Pagination } from "../components/ui/Pagination";
import { SearchInput } from "../components/ui/SearchInput";
import { SkeletonRows } from "../components/ui/Skeleton";
import { useAuth } from "../hooks/useAuth";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { useListClinicsQuery } from "../store/apis/clinicsApi";
import { useGetDashboardSummaryQuery } from "../store/apis/dashboardApi";

const STAGE_LABEL = {
  draft: "Draft",
  roster_pending: "Roster pending",
  live: "Live",
  installed: "Installed",
};

const STAGE_NEXT_STEP = {
  draft: (id) => `/onboarding/${id}/staff`,
  roster_pending: (id) => `/onboarding/${id}/staff`,
  live: (id) => `/onboarding/${id}/installation`,
  installed: (id) => `/onboarding/${id}/installation`,
};

export default function DashboardPage() {
  const { hasRole } = useAuth();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const debouncedQ = useDebouncedValue(q, 600);

  const { data: summary } = useGetDashboardSummaryQuery();

  const {
    data: clinicsData,
    isLoading,
    isError,
    error,
    refetch,
  } = useListClinicsQuery({ page, page_size: 10, q: debouncedQ || undefined });

  const isAdmin = hasRole("super_admin", "admin");
  const isSales = hasRole("sales_intern", "sales_representative");
  const canCreate = isAdmin || isSales;

  return (
    <div>
      <AppNav />

      {isError && <ErrorBanner message={error.message} onRetry={refetch} />}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mb-3.5">
        <StatTile label="Total clinics" value={summary?.total_clinics ?? "—"} />
        <StatTile label="Live clinics" value={summary?.live_clinics ?? "—"} />
        <StatTile label="Installed" value={summary?.installed_clinics ?? "—"} />
        <StatTile label="Staff enrolled" value={`${summary?.enrolment_percent ?? 0}%`} />
      </div>

      <div className="card">
        <div className="ctitle justify-between">
          <span>
            <i className="ti ti-building-hospital" /> {isSales ? "Clinics you onboarded" : "Clinics"}
          </span>
          {canCreate && (
            <Link
              to="/onboarding/new"
              className="btn-primary !flex-none !h-9 !text-xs !px-3.5 normal-case tracking-normal no-underline inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <i className="ti ti-plus" /> New clinic
            </Link>
          )}
        </div>

        <SearchInput value={q} onChange={setQ} placeholder="Search by name, short code, or clinic ID…" className="mb-4" />

        {isLoading ? (
          <SkeletonRows rows={5} />
        ) : (
          <div className="tblwrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Clinic</th>
                  <th style={{ width: 110 }}>Short code</th>
                  <th style={{ width: 110 }}>Stage</th>
                  <th style={{ width: 90 }}>Staff</th>
                  <th style={{ width: 150 }} />
                </tr>
              </thead>
              <tbody>
                {(clinicsData?.data ?? []).length === 0 && (
                  <tr>
                    <td colSpan={5} className="empty-row">
                      No clinics yet.
                    </td>
                  </tr>
                )}
                {(clinicsData?.data ?? []).map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div className="font-semibold text-sm">{c.name}</div>
                      <div className="text-xs text-ink-3">{c.clinic_code}</div>
                    </td>
                    <td className="font-mono text-xs">{c.short_code}</td>
                    <td>
                      <span className="ckqty">{STAGE_LABEL[c.stage] || c.stage}</span>
                    </td>
                    <td>{c.staff_total}</td>
                    <td>
                      <div className="flex items-center gap-3">
                        <Link
                          to={STAGE_NEXT_STEP[c.stage]?.(c.id) || `/onboarding/${c.id}/staff`}
                          className="text-blue text-xs font-semibold hover:underline"
                        >
                          Open →
                        </Link>
                        {isAdmin && (
                          <Link
                            to={`/admin/clinics/${c.id}/staff`}
                            className="text-ink-3 text-xs font-semibold hover:underline"
                          >
                            View staff
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination meta={clinicsData?.meta} onPageChange={setPage} />
      </div>
    </div>
  );
}

function StatTile({ label, value }) {
  return (
    <div className="card !mb-0 !p-4">
      <div className="text-[11px] font-bold text-ink-3 uppercase tracking-wide mb-1">{label}</div>
      <div className="text-2xl font-bold text-navy">{value}</div>
    </div>
  );
}
