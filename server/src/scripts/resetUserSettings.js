import { prisma } from "../lib/prisma.js";
import { defaultUserSettings } from "../constants/defaultSettings.js";

async function main() {
  const users = await prisma.user.findMany();
  // // // console.log(`Resetting settings for ${users.length} users`);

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

  // // // console.log("Reset Complete");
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
