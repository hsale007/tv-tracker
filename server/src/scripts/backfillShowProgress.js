import { calculateNextEpisode } from "../controllers/historyProgress.js";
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
        id: userHistoryId,
      } = item;

      const watchedEpisodes = await prisma.episodeWatch.findMany({
        where: {
          userHistoryId,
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

      const updatedUserHistory = await prisma.showProgress.upsert({
        where: {
          userHistoryId: item.id,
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
          userHistoryId: item.id,
          nextEpisodeId,
          nextEpisodeSeasonNumber,
          nextEpisodeNumber,
          nextEpisodeTitle,
          nextEpisodeStillPath,
          caughtUp: nextEpisodeId === null,
        },

        include: {
          userHistory: true,
        },
      });
      console.log(updatedUserHistory);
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
