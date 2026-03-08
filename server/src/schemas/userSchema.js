import * as z from "zod";

const userRegistrationSchema = z
  .object({
    email: z
      .email("Please enter a valid email")
      .toLowerCase()
      .min(4, "Please enter a valid email")
      .max(254, "Email must not be between 4 and 254 characters"),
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
      .regex(/[a-z]/, "Password must contain lowercase letter")
      .regex(/[A-Z]/, "Password must contain uppercase letter")
      .regex(/[0-9]/, "Password must contain a number")
      .regex(/[\W_]/, "Password must contain a special character"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Password and Password Confirmation must match",
    path: ["confirmPassword"],
  });

const userLoginSchema = z.object({
  email: z
    .email("Please enter a valid email")
    .toLowerCase()
    .min(4, "Please enter a valid email")
    .max(254, "Email must not be between 4 and 254 characters"),
  password: z.string().nonempty(),
});
export { userLoginSchema, userRegistrationSchema };
