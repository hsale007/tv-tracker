import { prisma } from "../lib/prisma.js";
import { getMediaItem as getMediaItemFromTMDB } from "../services/tmdbService.js";
import { generateSlug } from "./generateSlug.js";
import { normalizeShowStatus, normalizeType } from "./normalizeMedia.js";
import { AppError } from "./AppError.js";

export default async function getOrCreateMediaItem(tmdbId, type) {
  console.log(tmdbId);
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
  if (!mediaData) {
    throw new AppError("Media item not found", 404, "MEDIA_NOT_FOUND");
  }

  const {
    title,
    type: finalType,
    releaseDate,
    posterPath,
    backdropPath,
    status,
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
      status: finalType === "show" ? normalizeShowStatus(status) : null,
      tmdbLastCheckedAt: new Date(),
    },
  });
  return mediaItem;
}
