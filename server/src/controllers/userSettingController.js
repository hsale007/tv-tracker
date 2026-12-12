import { prisma } from "../lib/prisma.js";

async function getSettings(req, res) {
  const { id } = req.user;

  try {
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
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function updateSettings(req, res) {
  const { id } = req.user;
  if (!req.body)
    return res.status(400).json({
      message: "Please enter valid information",
    });
  try {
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
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export { getSettings, updateSettings };
