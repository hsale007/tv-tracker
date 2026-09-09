import * as z from "zod";

const userRegistrationSchema = z
  .object({
    email: z
      .email("Please enter a valid email address")
      .toLowerCase()
      .min(4, { message: "" })
      .max(254, "Email cannot exceed 254 characters"),
    username: z
      .string("Please enter a valid username")
      .trim()
      .min(3, "Username must be at least 3 characters")
      .max(35, "Username cannot exceed 35 characters")
      .regex(
        /^[a-zA-Z0-9_-]+$/,
        "Username can only contain letters, numbers, underscores or hyphens",
      ),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128, "Password cannot exceed 128 characters")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*\W).*$/,
        "Password too weak (must contain 1 lowercase letter, 1 uppercase letter, 1 number, 1 special character",
      ),
    passwordConfirmation: z.string(),
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    message: "Password and Password Confirmation must match",
    path: ["passwordConfirmation"],
  });

const userLoginSchema = z.object({
  email: z
    .email("Please enter a valid email address")
    .toLowerCase()
    .min(4, "Please enter a valid email address")
    .max(254, "Email cannot exceed 254 characters"),
  password: z
    .string()
    .min(1, "Password is required")
    .max(128, "Password cannot exceed 128 characters"),
  remember: z.boolean().optional(),
});
export { userLoginSchema, userRegistrationSchema };
