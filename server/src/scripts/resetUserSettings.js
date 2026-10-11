import { prisma } from "../lib/prisma.js";
import { defaultUserSettings } from "../constants/defaultSettings.js";

async function main() {
  const users = await prisma.user.findMany();
  // // //

  for (const user of users)
    await prisma.userSettings.upsert({
      where: {
        userId: user.id,
      },
      update: {
        ...defaultUserSettings,
      },
      create: {
        userId: user.id,
        ...defaultUserSettings,
      },
    });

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
