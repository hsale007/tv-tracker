export const userSelect = { id: true, email: true, username: true };

export const userSettingsSelect = { theme: true, spoilerSettings: true };

export const authCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
};
