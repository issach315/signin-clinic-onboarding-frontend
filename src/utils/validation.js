import { z } from "zod";

const phoneSchema = z
  .string()
  .transform((v) => v.replace(/\D/g, ""))
  .refine((v) => /^[6-9]\d{9}$/.test(v), "Enter a valid 10-digit mobile number");

export const clinicDetailsSchema = z
  .object({
    name: z.string().trim().min(2, "Enter the clinic name as it appears on the board"),
    short_code: z
      .string()
      .trim()
      .regex(/^[A-Z0-9]{2,10}$/i, "Enter 2–10 letters or numbers")
      .transform((v) => v.toUpperCase()),
    facility_type: z.string(),
    location: z.object({
      place_name: z.string().min(1, "Select a location from the dropdown"),
      address: z.string().min(1),
      latitude: z.number(),
      longitude: z.number(),
      geofence_radius_m: z.coerce.number().int().min(10).max(2000),
    }),
    staff_total: z.coerce.number().int().min(1, "Enter at least 1 staff member").max(2000),
    shifts_per_day: z.coerce.number(),
    roles: z.object({
      doctors: z.coerce.number().int().min(0),
      nurses: z.coerce.number().int().min(0),
      admin: z.coerce.number().int().min(0),
      support: z.coerce.number().int().min(0),
      drivers: z.coerce.number().int().min(0),
    }),
    contact: z.object({
      name: z.string().trim().min(2, "Required"),
      role: z.string(),
      phone: phoneSchema,
      email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
    }),
  })
  .superRefine((data, ctx) => {
    const roleSum =
      data.roles.doctors + data.roles.nurses + data.roles.admin + data.roles.support + data.roles.drivers;
    if (roleSum !== data.staff_total) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["roles"],
        message:
          roleSum > data.staff_total
            ? `Role split exceeds total staff by ${roleSum - data.staff_total}`
            : `Role split must add up to ${data.staff_total} (currently ${roleSum})`,
      });
    }
  });

export const staffRowSchema = z.object({
  name: z.string().optional().default(""),
  phone: z.string().optional().default(""),
  designation: z.string().optional().default("Consultant"),
  dept: z.string().optional().default("General"),
});
