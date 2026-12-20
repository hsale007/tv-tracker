import { prisma } from "../lib/prisma.js";
import { getMediaItem as getMediaItemFromTMDB } from "./tmdbService.js";
import { generateSlug } from "../utils/generateSlug.js";
import {
  normalizeFromTMDBType,
  normalizeShowStatus,
  normalizeToTMDBType,
} from "../utils/normalizeMedia.js";
import { AppError } from "../utils/AppError.js";
import { mediaItemSelect } from "./mediaItemSelectors.js";

async function getOrCreateMediaItem(tmdbId, type) {
  const foundMediaItem = await prisma.mediaItems.findUnique({
    where: {
      tmdbId_type: {
        tmdbId: parseInt(tmdbId),
        type: normalizeFromTMDBType(type),
      },
    },
    select: mediaItemSelect,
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
    select: mediaItemSelect,
  });
  return mediaItem;
}

async function getMediaItem(tmdbId, type) {
  const mediaItem = await prisma.mediaItems.findUnique({
    where: {
      tmdbId_type: {
        tmdbId,
        type,
      },
    },
    select: { ...mediaItemSelect, id: true },
  });
  return mediaItem;
}

export { getOrCreateMediaItem, getMediaItem };
