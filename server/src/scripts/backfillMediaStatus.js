import { prisma } from "../lib/prisma.js";
import { getMediaItem as getMediaItemFromTmdb } from "../services/tmdbService.js";
import { normalizeShowStatus } from "../utils/normalizeMedia.js";

async function main() {
  console.log(
    "=============================Updating Status of TV Shows================================",
  );
  const mediaItems = await prisma.mediaItems.findMany({
    where: { type: "show", status: null },
  });
  console.log(mediaItems);

  const updatedMediaItems = await Promise.all(
    mediaItems.map(async (item) => {
      const tmdbMediaItem = await getMediaItemFromTmdb(item.tmdbId, item.type);
      return await prisma.mediaItems.update({
        where: {
          id: item.id,
        },
        data: {
          status: normalizeShowStatus(tmdbMediaItem?.status),
          tmdbLastCheckedAt: new Date(),
        },
      });
    }),
  );
  console.log(updatedMediaItems);
  console.log(`Updated Status Of ${mediaItems.length} shows`);
  console.log("=========================DONE==================");
}

main()
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
