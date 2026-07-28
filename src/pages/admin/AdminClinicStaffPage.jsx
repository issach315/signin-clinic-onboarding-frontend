import { Link, useParams } from "react-router-dom";

import { AppNav } from "../../components/layout/AppNav";
import { ErrorBanner } from "../../components/common/ErrorBanner";
import { SkeletonRows } from "../../components/ui/Skeleton";
import { useGetClinicQuery } from "../../store/apis/clinicsApi";
import { rosterCsvUrl, useListRosterQuery } from "../../store/apis/staffApi";

export default function AdminClinicStaffPage() {
  const { clinicId } = useParams();

  const { data: clinic, isLoading: clinicLoading, isError: clinicError, error: clinicErrorObj, refetch: refetchClinic } =
    useGetClinicQuery(clinicId);
  const { data: roster = [], isLoading: rosterLoading, isError: rosterError, error: rosterErrorObj, refetch: refetchRoster } =
    useListRosterQuery(clinicId);

  const isLoading = clinicLoading || rosterLoading;
  const enrolled = roster.filter((r) => r.login_enrolled).length;

  return (
    <div>
      <AppNav />

      <Link to="/dashboard" className="text-blue text-xs font-semibold hover:underline inline-flex items-center gap-1 mb-3.5">
        <i className="ti ti-arrow-left" /> Back to clinics
      </Link>

      {clinicError && <ErrorBanner message={clinicErrorObj.message} onRetry={refetchClinic} />}
      {rosterError && <ErrorBanner message={rosterErrorObj.message} onRetry={refetchRoster} />}

      {isLoading ? (
        <div className="card">
          <SkeletonRows rows={8} />
        </div>
      ) : (
        clinic && (
          <div className="card">
            <div className="ctitle justify-between">
              <span>
                <i className="ti ti-users" /> {clinic.name} · Staff roster
              </span>
              <span className="normal-case tracking-normal font-semibold">
                {roster.length} of {clinic.staff_total} added · {enrolled} enrolled
              </span>
            </div>

            <div className="tblwrap">
              <table className="tbl">
                <thead>
                  <tr>
                    <th style={{ width: 104 }}>Readiness ID</th>
                    <th>Name</th>
                    <th style={{ width: 112 }}>Phone</th>
                    <th style={{ width: 120 }}>Designation</th>
                    <th style={{ width: 112 }}>Dept</th>
                    <th style={{ width: 110 }}>Login enrolled</th>
                  </tr>
                </thead>
                <tbody>
                  {roster.length === 0 && (
                    <tr>
                      <td colSpan={6} className="empty-row">
                        No staff added yet.
                      </td>
                    </tr>
                  )}
                  {roster.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <div className="rid">{s.readiness_id}</div>
                      </td>
                      <td className="text-sm">{s.name || "—"}</td>
                      <td className="text-xs">{s.phone || "—"}</td>
                      <td className="text-xs">{s.designation}</td>
                      <td className="text-xs">{s.dept}</td>
                      <td>
                        <span className={`ckqty ${s.login_enrolled ? "" : "!bg-red/10 !text-red"}`}>
                          {s.login_enrolled ? "Enrolled" : "Pending"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="tblfoot">
              <a
                href={rosterCsvUrl(clinicId)}
                className="btn-ghost !h-10 !text-[13px] no-underline flex items-center justify-center"
              >
                <i className="ti ti-download" /> Export CSV
              </a>
            </div>
          </div>
        )
      )}
    </div>
  );
}
