import { prisma } from "../lib/prisma.js";
import { defaultUserSettings } from "../constants/defaultSettings.js";

console.log(defaultUserSettings);

async function main() {
  const usersWithoutSettings = await prisma.user.findMany({
    where: {
      userSettings: null,
    },
  });

  console.log(`Found ${usersWithoutSettings.length} users without settings`);

  for (const user of usersWithoutSettings) {
    await prisma.userSettings.create({
      data: {
        userId: user.id,
        ...defaultUserSettings,
      },
    });
  }
  console.log("Backfill Complete");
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
