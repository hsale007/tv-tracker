import { flattenError } from "zod";
import { AppError } from "./AppError.js";
import { validCursorSchema } from "../schemas/cursorSchema.js";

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

function decodeAndValidateCursor(cursor, schema) {
  const isValidCursor = validCursorSchema.safeParse(cursor);

  if (!isValidCursor.success)
    throw new AppError("Invalid pagination cursor", 400, "INVALID_CURSOR");

  const decodedCursor = decodeCursor(cursor);
  const isValidDecodedCursor = schema.safeParse(decodedCursor);
  if (!isValidDecodedCursor.success)
    throw new AppError(
      "Invalid pagination cursor",
      400,
      "INVALID_CURSOR_SHAPE",
    );

  return isValidDecodedCursor.data;
}

export { encodeCursor, decodeCursor, decodeAndValidateCursor };
