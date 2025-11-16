import {z} from "zod";


export const phoneSchema = z
  .string()
  .trim()
  .transform((val) => {
      // Remove spaces, hyphens, parentheses, +91 prefix, and leading zero
      let normalized = val.replace(/[\s\-()]/g, "");

      // Remove +91 if present
      if (normalized.startsWith("+91")) {
        normalized = normalized.slice(3);
      }

      // Remove leading zero
      if (normalized.startsWith("0")) {
        normalized = normalized.slice(1);
      }

      return normalized;
    })
    .refine(
      (num) => /^[6-9]\d{9}$/.test(num),
      "Invalid Indian phone number"
    );

export const birthDateSchema = z
  .date()
  .max(new Date(), "Birthdate cannot be in the future")
  .refine((value) => {
    const dob = new Date(value);
    const age = getAge(dob);
    return age >= 13;  // customize this (13,18 etc.)
  }, "You must be at least 13 years old");
  
export function getAge(dob) {
  const diff = Date.now() - dob.getTime();
  const age = new Date(diff).getUTCFullYear() - 1970;
  return age;
}

export const SignUpSchema = z.object({
    email: z.email(),
    name: z.string().min(2, "Name must be at least 2 characters"),
    phoneNumber: phoneSchema,
    birthDate: birthDateSchema,
    gender: z.enum(["male", "female", "other"], {invalid_type_error: "Invalid gender"}),
    password: z.string().min(6, "Password must be at least 6 characters").max(10, "Password must be at most 10 characters"),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
});