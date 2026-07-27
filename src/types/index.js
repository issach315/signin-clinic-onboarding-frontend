/**
 * JSDoc typedefs mirroring the backend's Pydantic response schemas — for
 * editor intellisense in this plain-JS project (no build-time type
 * checking; keep in sync with backend/app/schemas/*.py by hand).
 *
 * @typedef {Object} Clinic
 * @property {string} id
 * @property {string} clinic_code
 * @property {string} name
 * @property {string} short_code
 * @property {string} facility_type
 * @property {string} place_name
 * @property {string} address
 * @property {number} latitude
 * @property {number} longitude
 * @property {number} geofence_radius_m
 * @property {number} staff_total
 * @property {number} shifts_per_day
 * @property {"draft"|"roster_pending"|"live"|"installed"} stage
 * @property {string} contact_name
 * @property {string} contact_phone
 *
 * @typedef {Object} StaffMember
 * @property {string} id
 * @property {string} clinic_id
 * @property {string} readiness_id
 * @property {string} name
 * @property {string} phone
 * @property {string} designation
 * @property {string} dept
 * @property {boolean} login_enrolled
 *
 * @typedef {Object} Installation
 * @property {string} id
 * @property {string} clinic_id
 * @property {boolean} qr_done
 * @property {boolean} standee_done
 * @property {boolean} monitor_done
 * @property {boolean} enrol_done
 * @property {boolean} handover_done
 * @property {number} done_count
 * @property {boolean} is_checklist_complete
 * @property {Array<{shot_key: string, file_path: string, uploaded_at: string}>} photos
 *
 * @typedef {Object} Invoice
 * @property {string} id
 * @property {string} invoice_number
 * @property {number} install_fee
 * @property {number} gst_amount
 * @property {number} total_amount
 * @property {number} pilot_days
 *
 * @typedef {Object} User
 * @property {string} id
 * @property {string} email
 * @property {string} full_name
 * @property {"super_admin"|"admin"|"clinic_admin"|"staff"|"sales_intern"|"sales_representative"} role
 * @property {boolean} is_active
 * @property {string|null} clinic_id
 */

export {};
