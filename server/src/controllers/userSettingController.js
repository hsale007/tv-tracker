import { prisma } from "../lib/prisma.js";
import { userSettingsSchema } from "../schemas/userSettings.js";

async function getSettings(req, res) {
  const { id } = req.user;

  const findUserSettings = await prisma.userSettings.findUnique({
    where: {
      userId: id,
    },
  });
  if (!findUserSettings)
    return res.status(404).json({ message: "No User Settings Found" });
  return res.status(200).json({
    message: "Successfully retrived user settings",
    data: findUserSettings,
  });
}

async function updateSettings(req, res) {
  const { id } = req.user;
  const results = userSettingsSchema.safeParse(req.body);
  if (!results.success)
    throw new AppError("Bad user settings", 400, "INVALID_USER_SETTINGS");

  const findUserSettings = await prisma.userSettings.findUnique({
    where: {
      userId: id,
    },
  });
  if (!findUserSettings)
    return res.status(404).json({ message: "No User Settings Found" });
  const updatedUserSettings = await prisma.userSettings.update({
    where: {
      userId: id,
    },
    data: {
      ...findUserSettings,
      ...req.body,
    },
  });
  return res.status(200).json({
    message: "Successfully updated user settings",
    data: { userSettings: updatedUserSettings },
  });
}

export { getSettings, updateSettings };
