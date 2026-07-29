import { useCallback, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import SetupProgress from "../../components/common/SetupProgress";
import { PageHeader } from "../../components/layout/PageHeader";
import { StepIndicator } from "../../components/layout/StepIndicator";
import { GhostButton, PrimaryButton } from "../../components/ui/Button";
import { FullPageLoader } from "../../components/ui/Spinner";
import { useToast } from "../../hooks/useToast";
import {
  useGetClinicQuery,
  useGoLiveClinicMutation,
} from "../../store/apis/clinicsApi";
import {
  rosterCsvUrl,
  useAddStaffRowMutation,
  useDeleteStaffRowMutation,
  useFillRemainingRowsMutation,
  useListRosterQuery,
  useUpdateStaffRowMutation,
} from "../../store/apis/staffApi";

const DESIGNATIONS = [
  "Consultant",
  "Duty doctor",
  "Staff nurse",
  "Technician",
  "Pharmacist",
  "Receptionist",
  "Admin executive",
  "Housekeeping",
  "Security",
  "Lab assistant",
];
const DEPTS = [
  "General",
  "OPD",
  "Emergency",
  "Pharmacy",
  "Lab",
  "Radiology",
  "Reception",
  "Housekeeping",
  "Security",
];

export default function StaffLoginsPage() {
  const { clinicId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const [goLivePromise, setGoLivePromise] = useState(null);
  // Name is saved on blur (see patchField), which is async — clicking "Go
  // live" right after typing a name fires before the RTK Query cache has
  // the new value, so the roster snapshot below can still look empty even
  // though the name was just typed. Track the in-flight save here so
  // handleGoLive can await it and check its actual result instead of the
  // stale cache.
  const pendingNameSaveRef = useRef(null);

  const { data: clinic, isLoading: clinicLoading } =
    useGetClinicQuery(clinicId);
  const { data: roster = [], isLoading: rosterLoading } =
    useListRosterQuery(clinicId);

  const [addStaffRow] = useAddStaffRowMutation();
  const [fillRemainingRows] = useFillRemainingRowsMutation();
  const [updateStaffRow] = useUpdateStaffRowMutation();
  const [deleteStaffRow] = useDeleteStaffRowMutation();
  const [goLiveClinic] = useGoLiveClinicMutation();

  const handleGoLiveComplete = useCallback(() => {
    navigate(`/onboarding/${clinicId}/go-live`);
  }, [navigate, clinicId]);

  const handleGoLiveError = useCallback(
    (err) => {
      setGoLivePromise(null);
      toast.error(err.message);
    },
    [toast],
  );

  if (clinicLoading || rosterLoading || !clinic)
    return <FullPageLoader label="Loading roster…" />;

  if (goLivePromise) {
    return (
      <SetupProgress
        subtitle={`${clinic.short_code} · ${clinic.staff_total} staff · about ten seconds`}
        promise={goLivePromise}
        onComplete={handleGoLiveComplete}
        onError={handleGoLiveError}
      />
    );
  }

  const enrolled = roster.filter((r) => r.login_enrolled).length;
  const pct = clinic.staff_total
    ? Math.round((roster.length / clinic.staff_total) * 100)
    : 0;
  const liveUrl = `signn.live/c/${clinic.short_code}`;

  const copyUrl = () => {
    navigator.clipboard.writeText(`https://${liveUrl}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const patchField = (staffId, field, value) => {
    const promise = updateStaffRow({ clinicId, staffId, payload: { [field]: value } }).unwrap();
    if (field === "name") {
      pendingNameSaveRef.current = promise;
    }
    promise.catch(() => {});
  };

  const handleGoLive = async () => {
    let effectiveRoster = roster;
    if (pendingNameSaveRef.current) {
      try {
        const updatedRow = await pendingNameSaveRef.current;
        effectiveRoster = roster.map((s) => (s.id === updatedRow.id ? updatedRow : s));
      } catch {
        // Save failed — fall through to the roster we already have; a
        // genuinely empty roster is still caught below (or by the backend).
      }
    }
    const hasNamedStaff = effectiveRoster.some((s) => s.name && s.name.trim());
    if (!hasNamedStaff) {
      toast.error("Please add at least one staff member.");
      return;
    }
    setGoLivePromise(goLiveClinic(clinicId).unwrap());
  };

  return (
    <div>
      <PageHeader
        title="Staff logins"
        subtitle={`${clinic.name} · ${clinic.staff_total} staff on roster`}
      />
      <StepIndicator current={2} />

      <div className="urlcard">
        <div className="ctitle !text-[#93b4dd] !mb-3">
          <i className="ti ti-link" /> Live clinic URL
        </div>
        <div className="urlbox">
          <span className="urlbox-text">{liveUrl}</span>
          <button
            type="button"
            className="urlbox-btn"
            onClick={copyUrl}
            aria-label="Copy URL"
          >
            <i className={`ti ti-${copied ? "check" : "copy"}`} />
          </button>
        </div>
        <p className="urlhint">
          Staff scan the QR poster or open this link. No app install. Dashboard
          for this clinic lives at the same URL with the MD login.
        </p>
        <div className="urlrow">
          <div>
            <div className="ul-label">Clinic ID</div>
            <div className="uv">{clinic.clinic_code}</div>
          </div>
          <div>
            <div className="ul-label">Short code</div>
            <div className="uv">{clinic.short_code}</div>
          </div>
          <div>
            <div className="ul-label">Geofence</div>
            <div className="uv">{clinic.geofence_radius_m} m</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="ctitle justify-between">
          <span>
            <i className="ti ti-users" /> Staff readiness roster
          </span>
          <span className="normal-case tracking-normal font-semibold">
            {roster.length} of {clinic.staff_total} added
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
                <th style={{ width: 92 }}>Login enrolled</th>
                <th style={{ width: 34 }} />
              </tr>
            </thead>
            <tbody>
              {roster.length === 0 && (
                <tr>
                  <td colSpan={7} className="empty-row">
                    No staff added yet — add rows below.
                  </td>
                </tr>
              )}
              {roster.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div className="rid">{s.readiness_id}</div>
                  </td>
                  <td>
                    <input
                      type="text"
                      className="input"
                      defaultValue={s.name}
                      placeholder="Full name"
                      onBlur={(e) =>
                        e.target.value !== s.name &&
                        patchField(s.id, "name", e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      type="tel"
                      className="input"
                      defaultValue={s.phone}
                      placeholder="98765 43210"
                      maxLength={11}
                      onBlur={(e) =>
                        e.target.value !== s.phone &&
                        patchField(s.id, "phone", e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <select
                      className="select"
                      defaultValue={s.designation}
                      onChange={(e) =>
                        patchField(s.id, "designation", e.target.value)
                      }
                    >
                      {DESIGNATIONS.map((d) => (
                        <option key={d}>{d}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <select
                      className="select"
                      defaultValue={s.dept}
                      onChange={(e) => patchField(s.id, "dept", e.target.value)}
                    >
                      {DEPTS.map((d) => (
                        <option key={d}>{d}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`tog ${s.login_enrolled ? "on" : ""}`}
                      onClick={() =>
                        patchField(s.id, "login_enrolled", !s.login_enrolled)
                      }
                    >
                      <i
                        className={`ti ti-${s.login_enrolled ? "circle-check" : "circle-dashed"}`}
                      />
                      {s.login_enrolled ? "Yes" : "Pending"}
                    </button>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="del-btn"
                      aria-label="Remove"
                      onClick={() =>
                        deleteStaffRow({ clinicId, staffId: s.id })
                      }
                    >
                      <i className="ti ti-x" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="tblfoot">
          <GhostButton
            type="button"
            className="!h-10 !text-[13px]"
            onClick={() => addStaffRow(clinicId)}
          >
            <i className="ti ti-plus" /> Add staff
          </GhostButton>
          <GhostButton
            type="button"
            className="!h-10 !text-[13px]"
            onClick={() => fillRemainingRows(clinicId)}
          >
            Add all {clinic.staff_total} rows
          </GhostButton>
          <a
            href={rosterCsvUrl(clinicId)}
            className="btn-ghost !h-10 !text-[13px] no-underline flex items-center justify-center"
          >
            <i className="ti ti-download" /> Export CSV
          </a>
        </div>
        <div className="hint mt-3">
          Readiness IDs are generated from the short code and never reused.{" "}
          <b>Login enrolled</b> turns green once the staff member completes face
          enrolment on first scan — leave it unticked now; the roster updates
          itself as people enrol.
        </div>
      </div>

      <div className="est">
        <h3>Enrolment status</h3>
        <div className="eline">
          <span>Staff added to roster</span>
          <span>{roster.length}</span>
        </div>
        <div className="eline">
          <span>Face enrolled</span>
          <span>{enrolled}</span>
        </div>
        <div className="eline">
          <span>Pending first scan</span>
          <span>{roster.length - enrolled}</span>
        </div>
        <div className="eline etot">
          <span>Roster complete</span>
          <span>{pct}%</span>
        </div>
      </div>

      <div className="actions">
        <GhostButton type="button" onClick={() => navigate("/onboarding/new")}>
          Back
        </GhostButton>
        <PrimaryButton type="button" onClick={handleGoLive}>
          Create logins and go live
        </PrimaryButton>
      </div>
      <p className="foot">
        Staff phone numbers are used only for the enrolment invite SMS. Data
        stored per DPDP Act 2023.
      </p>
    </div>
  );
}
