import { calculateNextEpisode } from "../controllers/historyProgress.js";
import { prisma } from "../lib/prisma.js";
import { getMediaItem as getMediaItemFromTMDB } from "../services/tmdbService.js";

async function main() {
  console.log(
    "=============================CREATE SHOWPROGRESS RECORD FOR HISTORY ITEMS================================",
  );
  const historyItems = await prisma.historyItem.findMany({
    where: {
      media: {
        type: "show",
      },
      //   showProgress: { is: null },
    },
    include: {
      media: true,
    },
  });

  const uniqueShows = new Set(historyItems.map((item) => item.media.tmdbId));
  const showData = new Map();
  await Promise.all(
    [...uniqueShows].map(async (id) => {
      showData.set(id, await getMediaItemFromTMDB(id, "show"));
    }),
  );

  const updatedHistoryItems = await Promise.all(
    historyItems.map(async (item) => {
      const {
        media: { tmdbId, type },
        id: historyItemId,
      } = item;

      const watchedEpisodes = await prisma.episodeWatch.findMany({
        where: {
          historyItemId,
        },
      });
      const nextEpisode =
        calculateNextEpisode(
          showData.get(tmdbId).seasons.flatMap((season) => season.episodes),
          watchedEpisodes,
        ) || {};
      const {
        tmdbId: nextEpisodeId = null,
        seasonNumber: nextEpisodeSeasonNumber = null,
        episodeNumber: nextEpisodeNumber = null,
        title: nextEpisodeTitle = null,
        stillPath: nextEpisodeStillPath = null,
      } = nextEpisode;

      const updatedHistoryItem = await prisma.showProgress.upsert({
        where: {
          historyItemId,
        },
        update: {
          nextEpisodeId,
          nextEpisodeSeasonNumber,
          nextEpisodeNumber,
          nextEpisodeTitle,
          nextEpisodeStillPath,
          caughtUp: nextEpisodeId === null,
        },
        create: {
          historyItemId,
          nextEpisodeId,
          nextEpisodeSeasonNumber,
          nextEpisodeNumber,
          nextEpisodeTitle,
          nextEpisodeStillPath,
          caughtUp: nextEpisodeId === null,
        },

        include: {
          historyItem: true,
        },
      });
      console.log(updatedHistoryItem);
    }),
  );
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
