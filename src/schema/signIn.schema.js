import {z} from "zod";

const emailSchema = z.email();

const phoneSchema = z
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


export const SignInSchema =z.object({
  identifier: z.string().trim(),  // user can enter email or phone
  password: z.string().min(6, "Password must be at least 6 characters"),
}).refine((data) => {
  const id = data.identifier;

  // valid if email OR phone
  return emailSchema.safeParse(id).success || phoneSchema.safeParse(id).success;
}, {
  message: "Enter a valid email or phone number",
  path: ["identifier"], // show error on the input field
});