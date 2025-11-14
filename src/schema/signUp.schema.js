import {z} from "zod";

export const dobSchema = z
  .string()
  .refine((value) => {
    const date = new Date(value);
    return !isNaN(date.getTime()); // valid date
  }, "Invalid date format")
  .refine((value) => {
    const dob = new Date(value);
    const now = new Date();
    return dob <= now;
  }, "Birthdate cannot be in the future")
  .refine((value) => {
    const dob = new Date(value);
    const age = getAge(dob);
    return age >= 13;  // customize this (13,18 etc.)
  }, "You must be at least 13 years old");
  
function getAge(dob) {
  const diff = Date.now() - dob.getTime();
  const age = new Date(diff).getUTCFullYear() - 1970;
  return age;
}

export const SignUpSchema = z.object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(50, "Name must be at most 50 characters"),
    age: z.number().trim().min(0, "Age must be at least 0").max(120, "Age must be at most 120"),
    gender: z.enum(["male", "female", "other"], {required_error: "Gender is required",invalid_type_error: "Invalid gender"}),
    phoneNumber: z.string().min(10, "Phone number must be at least 10 digits").trim().regex(/^(\+91[\-\s]?)?0?([6-9]\d{9})$/,"Invalid Indian phone number"),
    email: z.email(),
    password: z.string().min(6, "Password must be at least 6 characters").max(10, "Password must be at most 10 characters"),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
});