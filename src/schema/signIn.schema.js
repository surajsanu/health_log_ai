import {z} from "zod";

const emailSchema = z.email();

const phoneSchema = z
  .string()
  .trim()
  .regex(/^(\+91[\-\s]?)?0?([6-9]\d{9})$/, "Invalid Indian phone number");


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