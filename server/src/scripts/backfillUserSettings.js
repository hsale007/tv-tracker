import { prisma } from "../lib/prisma.js";
import { defaultUserSettings } from "../constants/defaultSettings.js";

async function main() {
  const usersWithoutSettings = await prisma.user.findMany({
    where: {
      userSettings: null,
    },
  });

  // // //

  for (const user of usersWithoutSettings) {
    await prisma.userSettings.create({
      data: {
        userId: user.id,
        ...defaultUserSettings,
      },
    });
  }
  // // //
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
