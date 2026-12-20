import { AppError } from "./AppError.js";

export function validateRequest(
  schema,
  input,
  { message = "Invalid request data", code = "Validation Error" } = {},
) {
  const results = schema.safeParse(input);
  if (!results.success) throw new AppError(message, 400, code);
  return results.data;
}
