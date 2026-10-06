import { prisma } from "../lib/prisma.js";
import { getMediaItem as getMediaItemFromTMDB } from "../services/tmdbService.js";
import { generateSlug } from "../utils/generateSlug.js";
import { normalizeType } from "../utils/normalizeMedia.js";

export default async function getMediaItem(tmdbId, type) {
  // // console.log(tmdbId, type);
  try {
    const foundMediaItem = await prisma.mediaItems.findUnique({
      where: {
        tmdbId_type: {
          tmdbId: parseInt(tmdbId),
          type: normalizeType(type),
        },
      },
    });
    if (foundMediaItem) return foundMediaItem;

    const mediaData = await getMediaItemFromTMDB(tmdbId, type);
    if (!mediaData) throw new Error("Something wrong with media data");

    const {
      id,
      title,
      type: finalType,
      releaseDate,
      posterPath,
      backdropPath,
    } = mediaData;

    const slug = generateSlug(title, tmdbId);

    const mediaItem = await prisma.mediaItems.create({
      data: {
        tmdbId,
        title,
        type: finalType,
        releaseDate,
        slug,
        posterPath,
        backdropPath,
      },
    });
    return mediaItem;
  } catch (error) {
    throw error;
  }
}
