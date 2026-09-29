function encodeCursor(cursor) {
  return Buffer.from(JSON.stringify(cursor)).toString("base64url");
}

function decodeCursor(token) {
  return JSON.parse(Buffer.from(token, "base64url").toString("utf-8"));
}

export { encodeCursor, decodeCursor };
