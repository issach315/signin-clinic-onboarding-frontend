// Facility type menu shown on the Clinic details step. Three collapsible
// categories (Hospitals / Clinics / Diagnostics), 25 granular sub-types each.
//
// The backend only persists the 7 broad `FacilityType` enum values (see
// backend/app/core/enums.py) — it has no column for these granular labels.
// Each group therefore carries a `backendType` that every item in it maps
// to, so picking e.g. "Cardiac Hospital" still submits a value the API
// accepts. `facility_type` in the form keeps the granular slug so the UI
// can show exactly what the user picked; `toBackendFacilityType()` below
// converts it right before the create-clinic request goes out.

const slugify = (label) =>
  label
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

const toItems = (labels) =>
  labels.map((label) => ({ value: slugify(label), label }));

export const FACILITY_GROUPS = [
  {
    key: "hospitals",
    label: "Hospitals",
    icon: "ti-building-hospital",
    backendType: "hospital_50_plus_beds",
    items: toItems([
      "General Hospital",
      "Multi-Specialty Hospital",
      "Super-Specialty Hospital",
      "Specialty Hospital",
      "Government Hospital",
      "Private Hospital",
      "Teaching Hospital",
      "Community Hospital",
      "District Hospital",
      "Regional Hospital",
      "Tertiary Care Hospital",
      "Secondary Care Hospital",
      "Primary Care Hospital",
      "Children’s Hospital",
      "Women’s Hospital",
      "Maternity Hospital",
      "Trauma Hospital",
      "Emergency Hospital",
      "Cancer Hospital",
      "Cardiac Hospital",
      "Orthopedic Hospital",
      "Psychiatric Hospital",
      "Rehabilitation Hospital",
      "Infectious Disease Hospital",
      "Rural Hospital",
    ]),
  },
  {
    key: "clinics",
    label: "Clinics",
    icon: "ti-stethoscope",
    backendType: "multispeciality_clinic",
    items: toItems([
      "General Clinic",
      "Multi-Specialty Clinic",
      "Specialty Clinic",
      "Primary Care Clinic",
      "Walk-In Clinic",
      "Family Medicine Clinic",
      "Pediatric Clinic",
      "Women’s Health Clinic",
      "Maternity Clinic",
      "Dental Clinic",
      "Eye Clinic",
      "ENT Clinic",
      "Dermatology Clinic",
      "Cardiology Clinic",
      "Orthopedic Clinic",
      "Neurology Clinic",
      "Psychiatry Clinic",
      "Physiotherapy Clinic",
      "Pain Management Clinic",
      "Diabetes Clinic",
      "Allergy Clinic",
      "Fertility Clinic",
      "Vaccination Clinic",
      "Sexual Health Clinic",
      "Occupational Health Clinic",
    ]),
  },
  {
    key: "diagnostics",
    label: "Diagnostics",
    icon: "ti-microscope",
    backendType: "diagnostic_centre",
    items: toItems([
      "Diagnostic Laboratory",
      "Pathology Laboratory",
      "Clinical Laboratory",
      "Medical Imaging Center",
      "Radiology Center",
      "MRI Center",
      "CT Scan Center",
      "X-Ray Center",
      "Ultrasound Center",
      "Mammography Center",
      "PET Scan Center",
      "Nuclear Medicine Center",
      "Blood Bank",
      "Molecular Diagnostics Lab",
      "Genetic Testing Lab",
      "Microbiology Lab",
      "Hematology Lab",
      "Biochemistry Lab",
      "Histopathology Lab",
      "Cytology Lab",
      "Immunology Lab",
      "Serology Lab",
      "Toxicology Lab",
      "Endoscopy Center",
      "Cardiac Diagnostics Center",
    ]),
  },
];

const ITEM_INDEX = new Map(
  FACILITY_GROUPS.flatMap((group) =>
    group.items.map((item) => [item.value, { ...item, group }]),
  ),
);

export function findFacilityItem(value) {
  return ITEM_INDEX.get(value) ?? null;
}

export function toBackendFacilityType(value) {
  return ITEM_INDEX.get(value)?.group.backendType ?? "multispeciality_clinic";
}
