import { flattenError } from "zod";
import { AppError } from "./AppError.js";

function encodeCursor(cursor) {
  return Buffer.from(JSON.stringify(cursor)).toString("base64url");
}

function decodeCursor(token) {
  try {
    return JSON.parse(Buffer.from(token, "base64url").toString("utf-8"));
  } catch (error) {
    console.error(error);
    throw new AppError("Was unable to decode cursor", 400, "INVALID_CURSOR");
  }
}

function validateCursor(cursor, schema) {
  const decodedCursor = decodeCursor(cursor);
  const isValidCursor = schema.safeParse(decodedCursor);
  if (!isValidCursor.success) {
    return {
      message: "Invalid Cursor",
      error: flattenError(isValidCursor.error),
    };
  }
  return isValidCursor.data;
}

export { encodeCursor, decodeCursor, validateCursor };
