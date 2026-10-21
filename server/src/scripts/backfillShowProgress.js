import { prisma } from "../lib/prisma.js";
import { getMediaItem as getMediaItemFromTMDB } from "../services/tmdbService.js";

async function main() {
  console.log(
    "=============================CREATE SHOWPROGRESS RECORD FOR HISTORY ITEMS================================",
  );
  const historyItems = await prisma.userHistory.findMany({
    where: {
      media: {
        type: "show",
      },
      showProgress: { is: null },
    },
    include: {
      media: true,
    },
  });

  const shows = new Map();

  const updatedHistoryItems = historyItems.map(async (item) => {
    const {
      media: { tmdbId, type },
      id: userHistoryId,
    } = item;
    console.log(tmdbId);
    const showData = await getMediaItemFromTMDB(tmdbId, type);
    // console.log(showData);
    shows.set(tmdbId, "test");

    const watchedEpisodes = await prisma.episodeWatch.findMany({
      where: {
        userHistoryId,
      },
    });
    // console.log(shows);
    // console.log(watchedEpisodes);
  });
  shows.set("test", "test");
  console.log(shows);
}

main()
  .catch(async (err) => {
    console.error(err);
    await prisma.$disconnect();
    process.exit(1);
  })
  .finally(async () => {
    console.log("COMPLETED");
    await prisma.$disconnect();
  });
