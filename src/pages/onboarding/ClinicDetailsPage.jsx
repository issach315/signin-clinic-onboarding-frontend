import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import { PageHeader } from "../../components/layout/PageHeader";
import { StepIndicator } from "../../components/layout/StepIndicator";
import LocationMap from "../../components/map/LocationMap";
import { GhostButton, PrimaryButton } from "../../components/ui/Button";
import { useAuth } from "../../hooks/useAuth";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { useToast } from "../../hooks/useToast";
import { reverseGeocode } from "../../services/geocodingService";
import { getCurrentLocation } from "../../services/geolocationService";
import {
  useCreateClinicMutation,
  useSuggestShortCodeQuery,
} from "../../store/apis/clinicsApi";
import { useSearchLocationsQuery } from "../../store/apis/locationsApi";
import { clearDraft, loadDraft, saveDraft } from "../../store/onboardingDraft";
import { clinicDetailsSchema } from "../../utils/validation";

const FACILITY_TYPES = [
  { value: "single_doctor_clinic", label: "Single-doctor clinic" },
  { value: "multispeciality_clinic", label: "Multispeciality clinic" },
  { value: "dental_clinic", label: "Dental clinic" },
  { value: "diagnostic_centre", label: "Diagnostic centre" },
  { value: "daycare_nursing_home", label: "Day-care / nursing home" },
  { value: "hospital_lt_50_beds", label: "Hospital (<50 beds)" },
  { value: "hospital_50_plus_beds", label: "Hospital (50+ beds)" },
];

const RADIUS_OPTIONS = [
  { value: 50, label: "50 m — single floor / small clinic" },
  { value: 100, label: "100 m — standard clinic building" },
  { value: 200, label: "200 m — campus with parking" },
  { value: 500, label: "500 m — multi-block hospital" },
];

const SHIFT_OPTIONS = [
  { value: 1, label: "1 shift" },
  { value: 2, label: "2 shifts" },
  { value: 3, label: "3 shifts" },
  { value: 24, label: "24×7 rotation" },
];

const ROLE_ROWS = [
  { key: "doctors", label: "Doctors" },
  { key: "nurses", label: "Nurses / technicians" },
  { key: "admin", label: "Reception / admin" },
  { key: "support", label: "Housekeeping / security" },
];

const DEFAULT_VALUES = {
  name: "",
  short_code: "",
  facility_type: "multispeciality_clinic",
  location: {
    place_name: "",
    address: "",
    latitude: 0,
    longitude: 0,
    geofence_radius_m: 100,
  },
  staff_total: 0,
  shifts_per_day: 1,
  roles: { doctors: 0, nurses: 0, admin: 0, support: 0 },
  contact: { name: "", role: "Owner / MD", phone: "", email: "" },
};

export default function ClinicDetailsPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { user, hasRole, logout } = useAuth();
  const isSales = hasRole("sales_intern", "sales_representative");
  const [codeTouched, setCodeTouched] = useState(false);
  const [locationQuery, setLocationQuery] = useState("");
  const [showAc, setShowAc] = useState(false);
  const [draftBanner, setDraftBanner] = useState(() => loadDraft());
  const [geoNote, setGeoNote] = useState(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const searchBoxRef = useRef(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(clinicDetailsSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const name = watch("name");
  const shortCode = watch("short_code");
  const staffTotal = watch("staff_total") || 0;
  const roles = watch("roles");
  const placeName = watch("location.place_name");
  const phoneValue = watch("contact.phone") || "";
  const emailValue = watch("contact.email") || "";
  const debouncedName = useDebouncedValue(name, 350);
  const debouncedQuery = useDebouncedValue(locationQuery, 300);

  // Live, as-you-type validation for phone/email — only surfaces once
  // there's actually something to flag (no premature error while still
  // typing, no "looks good" success noise either), rendered with the same
  // plain error style as the rest of the form.
  const phoneDigits = phoneValue.replace(/\D/g, "");
  const phoneLiveBad = phoneDigits.length >= 10 && !/^[6-9]\d{9}$/.test(phoneDigits);
  const phoneError = errors.contact?.phone?.message ?? (phoneLiveBad ? "Enter a valid 10-digit mobile number starting 6-9" : null);

  const emailTrimmed = emailValue.trim();
  const emailLiveBad = emailTrimmed.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed);
  const emailError = errors.contact?.email?.message ?? (emailLiveBad ? "Enter a valid email address" : null);

  const { data: shortCodeSuggestion } = useSuggestShortCodeQuery(
    debouncedName,
    {
      skip: !(
        Boolean(debouncedName) &&
        debouncedName.trim().length > 1 &&
        !codeTouched
      ),
    },
  );

  // Side effects (setValue) belong in an effect, not in `select` — `select`
  // can re-run on renders unrelated to the query itself, and calling
  // setValue there caused a render loop that never let the DOM settle
  // (form fields appeared to hang / never become "stable" to automated
  // interaction, even though the app never visibly crashed).
  useEffect(() => {
    if (shortCodeSuggestion?.suggested_code) {
      setValue("short_code", shortCodeSuggestion.suggested_code, {
        shouldValidate: true,
      });
    }
  }, [shortCodeSuggestion, setValue]);

  const { data: locationHits = [] } = useSearchLocationsQuery(debouncedQuery, {
    skip: !(debouncedQuery.trim().length >= 2 && showAc),
  });

  const [createClinic, { isLoading: isCreating }] = useCreateClinicMutation();

  const roleSum = ROLE_ROWS.reduce(
    (s, r) => s + (Number(roles?.[r.key]) || 0),
    0,
  );
  // Role split is mandatory once a staff count is set — "neutral" only
  // applies before the user has entered a staff total at all.
  const roleTallyState =
    staffTotal === 0 ? "neutral" : roleSum === staffTotal ? "ok" : "bad";
  const canContinue = roleTallyState === "ok";

  const onSubmit = async (values) => {
    try {
      const clinic = await createClinic(values).unwrap();
      clearDraft();
      toast.success(`${clinic.name} created — staff roster seeded.`);
      navigate(`/onboarding/${clinic.id}/staff`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const applyDraft = () => {
    if (draftBanner?.values) {
      Object.entries(draftBanner.values).forEach(([key, val]) =>
        setValue(key, val),
      );
      if (draftBanner.values.location?.place_name)
        setLocationQuery(draftBanner.values.location.place_name);
      if (draftBanner.values.short_code) setCodeTouched(true);
    }
    setDraftBanner(null);
  };
  const dismissDraft = () => {
    clearDraft();
    setDraftBanner(null);
  };

  // Shared by the search-result pick, the GPS button, and clicking/dragging
  // the pin on the map below — whichever sets lat/lng, this fills in a real
  // address via free OSM reverse geocoding instead of a placeholder string.
  const applyPickedPoint = async (lat, lng, { isGps = false } = {}) => {
    setValue("location.latitude", lat, { shouldValidate: true });
    setValue("location.longitude", lng, { shouldValidate: true });

    const currentName = watch("location.place_name");
    if (!currentName) {
      const fallback = isGps
        ? name?.trim() || "Current location"
        : "Pinned location";
      setValue("location.place_name", fallback, { shouldValidate: true });
      setLocationQuery(fallback);
    }
    setValue("location.address", "Locating address…");
    try {
      const geocoded = await reverseGeocode(lat, lng);
      setValue("location.address", geocoded.address);
    } catch {
      setValue(
        "location.address",
        "Couldn't fetch an address for this point — edit manually if needed.",
      );
    }
  };

  const useCurrentLocation = async () => {
    setGeoLoading(true);
    setGeoNote({
      text: "Waiting for GPS — allow the prompt. Indoors this can take a few seconds.",
      bad: false,
    });
    try {
      const result = await getCurrentLocation();
      await applyPickedPoint(result.latitude, result.longitude, {
        isGps: true,
      });
      setGeoNote({
        text: result.weak
          ? `Pinned, but accuracy is only ±${result.accuracy} m — weak GPS indoors. Drag the pin on the map to fine-tune, or search above for an exact fix.`
          : `Pinned to ±${result.accuracy} m. Drag the pin on the map below if it's not quite right.`,
        bad: result.weak,
      });
    } catch (err) {
      setGeoNote({ text: err.message, bad: true });
    } finally {
      setGeoLoading(false);
    }
  };

  const pickLocation = (hit) => {
    setValue("location.place_name", hit.place_name, { shouldValidate: true });
    setValue("location.address", hit.address);
    setValue("location.latitude", hit.latitude);
    setValue("location.longitude", hit.longitude);
    setLocationQuery(hit.place_name);
    setShowAc(false);
  };

  return (
    <div>
      {isSales && (
        <div className="flex items-center justify-end gap-3 mb-3.5">
          <span className="text-xs text-ink-3">{user?.full_name}</span>
          <button type="button" className="btn-ghost !h-9 !text-xs" onClick={logout}>
            Sign out
          </button>
        </div>
      )}
      <PageHeader
        title="Clinic onboarding"
        subtitle="Four steps: clinic details, staff logins, go live, installation. Takes about two minutes to here."
      />
      <StepIndicator current={1} />

      {draftBanner && (
        <div className="card !py-3.5 !px-4 !mb-3.5 flex items-center justify-between gap-3 bg-surface-1 border-blue/30">
          <p className="text-xs text-ink-2">
            Unfinished setup found from{" "}
            {new Date(draftBanner.savedAt).toLocaleString("en-IN")}. Resume it?
          </p>
          <div className="flex gap-2 flex-shrink-0">
            <button
              type="button"
              className="btn-ghost !h-8 !text-xs"
              onClick={dismissDraft}
            >
              Discard
            </button>
            <button
              type="button"
              className="btn-primary !flex-none !h-8 !text-xs !px-3.5"
              onClick={applyDraft}
            >
              Resume
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="card">
          <div className="ctitle">
            <i className="ti ti-building-hospital" /> Clinic details
          </div>

          <div className="field">
            <label className="label" htmlFor="cname">
              Clinic name <span className="req">*</span>
            </label>
            <input
              id="cname"
              type="text"
              className={`input ${errors.name ? "bad" : ""}`}
              placeholder="Sunrise Multispeciality Clinic"
              {...register("name")}
            />
            {errors.name && (
              <div className="err show">{errors.name.message}</div>
            )}
          </div>

          <div className="field">
            <label className="label" htmlFor="shortcode">
              Short code <span className="req">*</span>
            </label>
            <input
              id="shortcode"
              type="text"
              maxLength={10}
              className={`input uppercase font-bold tracking-wide ${errors.short_code ? "bad" : ""}`}
              placeholder="SUNRISE"
              {...register("short_code", {
                onChange: () => setCodeTouched(true),
              })}
            />
            <div className="hint">
              Auto-suggested from the clinic name — edit if you want something
              else. This prefixes every staff readiness ID, e.g.{" "}
              <b>{(shortCode || "SUNRISE") + "-01"}</b>. Letters and numbers
              only, max 10.
            </div>
            {errors.short_code && (
              <div className="err show">{errors.short_code.message}</div>
            )}
          </div>

          <div className="field">
            <label className="label" htmlFor="ctype">
              Clinic / Hospital
            </label>
            <select
              id="ctype"
              className="select"
              {...register("facility_type")}
            >
              {FACILITY_TYPES.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="card">
          <div className="ctitle">
            <i className="ti ti-map-pin" /> Location
          </div>

          <div className="field" ref={searchBoxRef}>
            <label className="label" htmlFor="place">
              Search for the clinic&apos;s location{" "}
              <span className="req">*</span>
            </label>
            <div className="search">
              <i className="ti ti-search search-icon" />
              <input
                id="place"
                type="text"
                className={`input ${errors.location?.place_name ? "bad" : ""}`}
                placeholder="Start typing your clinic name or area…"
                autoComplete="off"
                value={locationQuery}
                onChange={(e) => {
                  setLocationQuery(e.target.value);
                  setShowAc(true);
                  setValue("location.place_name", "");
                }}
                onFocus={() => setShowAc(true)}
                onBlur={() => setTimeout(() => setShowAc(false), 150)}
              />
              <div
                className={`ac ${showAc && locationHits.length ? "show" : ""}`}
              >
                {locationHits.map((hit, i) => (
                  <div
                    key={i}
                    className="ac-item"
                    onMouseDown={() => pickLocation(hit)}
                  >
                    <div className="ac-name">{hit.place_name}</div>
                    <div className="ac-addr">{hit.address}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="hint">
              Pick your clinic from the list. This sets the geofence used for
              the Presence signal — staff scans outside this radius are flagged.
            </div>
            {errors.location?.place_name && (
              <div className="err show">
                {errors.location.place_name.message}
              </div>
            )}

            {placeName && (
              <div className="picked show">
                <i className="ti ti-map-pin" />
                <div>
                  <b>{placeName}</b>
                  <p className="text-xs text-ink-2 mt-0.5 leading-relaxed">
                    {watch("location.address")}
                  </p>
                  <div className="coords">
                    {watch("location.latitude")?.toFixed?.(5)},{" "}
                    {watch("location.longitude")?.toFixed?.(5)}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-2.5">
              <GhostButton
                type="button"
                className="!h-10 !text-[13px]"
                onClick={useCurrentLocation}
                disabled={geoLoading}
              >
                <i
                  className={`ti ti-${geoLoading ? "loader-2 animate-spin" : "current-location"}`}
                />{" "}
                {geoLoading ? "Locating…" : "Use current location"}
              </GhostButton>
            </div>
            {geoNote && (
              <div className={`hint mt-2 ${geoNote.bad ? "!text-red" : ""}`}>
                {geoNote.text}
              </div>
            )}

            <div className="mt-3">
              <LocationMap
                latitude={watch("location.latitude")}
                longitude={watch("location.longitude")}
                radiusM={watch("location.geofence_radius_m")}
                onPick={(lat, lng) => applyPickedPoint(lat, lng)}
              />
              <div className="hint">
                Click anywhere on the map to drop the pin, or drag it once
                placed — free OpenStreetMap tiles, no account needed. The shaded
                circle is the geofence radius set below.
              </div>
            </div>
          </div>

          <div className="field">
            <label className="label" htmlFor="radius">
              Geofence radius
            </label>
            <Controller
              control={control}
              name="location.geofence_radius_m"
              render={({ field }) => (
                <select id="radius" className="select" {...field}>
                  {RADIUS_OPTIONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              )}
            />
          </div>
        </div>

        <div className="card">
          <div className="ctitle">
            <i className="ti ti-users" /> Staff
          </div>

          <div className="field">
            <label className="label" htmlFor="staff">
              Total staff on roster <span className="req">*</span>
            </label>
            <div className="stepper">
              <button
                type="button"
                className="stepper-btn"
                onClick={() =>
                  setValue("staff_total", Math.max(1, staffTotal - 1))
                }
                aria-label="Decrease"
              >
                &minus;
              </button>
              <input
                id="staff"
                type="number"
                className={`input ${errors.staff_total ? "bad" : ""}`}
                min={1}
                max={2000}
                {...register("staff_total")}
              />
              <button
                type="button"
                className="stepper-btn"
                onClick={() =>
                  setValue("staff_total", Math.min(2000, staffTotal + 1))
                }
                aria-label="Increase"
              >
                +
              </button>
            </div>
            <div className="hint">
              Everyone who scans in — doctors, nurses, reception, housekeeping,
              security.
            </div>
            {errors.staff_total && (
              <div className="err show">{errors.staff_total.message}</div>
            )}

            <div className="split">
              <div className="text-[13px] font-semibold mb-2.5">
                Split by role <span className="req">*</span>
              </div>
              {ROLE_ROWS.map((r) => (
                <div className="srow" key={r.key}>
                  <span>{r.label}</span>
                  <input
                    type="number"
                    min={0}
                    className="input srow-input"
                    {...register(`roles.${r.key}`)}
                  />
                </div>
              ))}
              <div
                className={`tally ${roleTallyState === "ok" ? "ok" : roleTallyState === "bad" ? "bad" : ""}`}
              >
                <span>
                  {roleTallyState === "bad"
                    ? roleSum > staffTotal
                      ? `Exceeds roster by ${roleSum - staffTotal}`
                      : `Unassigned: ${staffTotal - roleSum}`
                    : "Roles add up to"}
                </span>
                <b>
                  {roleSum} of {staffTotal}
                </b>
              </div>
              <div className="hint">
                Must add up to the total staff count above before you can continue.
              </div>
            </div>
          </div>

          <div className="field">
            <label className="label">Shifts run per day</label>
            <Controller
              control={control}
              name="shifts_per_day"
              render={({ field }) => (
                <div className="chips">
                  {SHIFT_OPTIONS.map((s) => (
                    <div
                      key={s.value}
                      className={`chip ${field.value === s.value ? "on" : ""}`}
                      onClick={() => field.onChange(s.value)}
                    >
                      {s.label}
                    </div>
                  ))}
                </div>
              )}
            />
          </div>
        </div>

        <div className="card">
          <div className="ctitle">
            <i className="ti ti-user-circle" /> Primary contact
          </div>
          <div className="row">
            <div className="field">
              <label className="label" htmlFor="pname">
                Name <span className="req">*</span>
              </label>
              <input
                id="pname"
                type="text"
                className={`input ${errors.contact?.name ? "bad" : ""}`}
                placeholder="Dr. Lakshmi"
                {...register("contact.name")}
              />
              {errors.contact?.name && (
                <div className="err show">{errors.contact.name.message}</div>
              )}
            </div>
            <div className="field">
              <label className="label" htmlFor="prole">
                Role
              </label>
              <select
                id="prole"
                className="select"
                {...register("contact.role")}
              >
                <option>Owner / MD</option>
                <option>Administrator</option>
                <option>HR / operations</option>
                <option>Duty manager</option>
              </select>
            </div>
          </div>
          <div className="row">
            <div className="field">
              <label className="label" htmlFor="pphone">
                Mobile <span className="req">*</span>
              </label>
              <input
                id="pphone"
                type="tel"
                inputMode="numeric"
                className={`input ${phoneError ? "bad" : ""}`}
                placeholder="98765 43210"
                {...register("contact.phone")}
              />
              {phoneError && <div className="err show">{phoneError}</div>}
            </div>
            <div className="field">
              <label className="label" htmlFor="pmail">
                Email <span className="req">*</span>
              </label>
              <input
                id="pmail"
                type="email"
                className={`input ${emailError ? "bad" : ""}`}
                placeholder="name@clinic.com"
                {...register("contact.email")}
              />
              {emailError && <div className="err show">{emailError}</div>}
            </div>
          </div>
        </div>

        <div className="actions">
          <GhostButton
            type="button"
            onClick={() => {
              saveDraft(watch());
              toast.success("Draft saved on this device.");
            }}
          >
            Save draft
          </GhostButton>
          <PrimaryButton
            type="submit"
            disabled={isSubmitting || isCreating || !canContinue}
          >
            {isCreating ? "Creating…" : "Continue to staff logins"}
          </PrimaryButton>
        </div>

        <p className="foot">
          Data stored per DPDP Act 2023. No app install needed — staff scan via
          browser.
          <br />
          SIGNN Intelligent Systems Pvt Ltd · Miyapur, Hyderabad
        </p>
      </form>
    </div>
  );
}
