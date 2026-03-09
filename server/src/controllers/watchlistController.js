import { prisma } from "../lib/prisma.js";
import { getMediaItem as getMediaItemFromTMDB } from "../services/tmdbService.js";
import { generateSlug } from "../utils/generateSlug.js";

async function getMediaItem(tmdbId, type) {
  try {
    const foundMediaItem = await prisma.mediaItems.findUnique({
      where: { tmdbId: parseInt(tmdbId) },
    });
    if (foundMediaItem) return foundMediaItem;

    const mediaData = await getMediaItemFromTMDB(
      tmdbId,
      type === "movie" ? "movie" : "tv",
    );
    // console.log(mediaData);
    const { title, release_date, air_date, poster_path } = mediaData;
    const slug = generateSlug(title, tmdbId);

    console.log({
      title,
      release_date,
      air_date,
      slug,
      poster_path,
    });
    const data = {
      tmdbId: parseInt(tmdbId),
      title,
      type,
      releaseDate: release_date || air_date,
      slug,
      posterPath: poster_path,
    };

    const mediaItem = await prisma.mediaItems.create({
      data: data,
    });
    return mediaItem;
  } catch (error) {
    throw error;
  }
}

// createMedia(263115, "movie");

async function getWatchlist(req, res) {
  if (!req.user) res.status(401).json({ message: "Unauthorized" });
  const { id } = req.user;

  try {
    const watchlist = await prisma.watchlist.findUnique({
      where: {
        userId: id,
      },
      include: {
        watchlistItems: true,
      },
    });
    if (!watchlist)
      return res.status(404).json({ message: "Watchlist not found" });
    res.status(200).json({
      message: "Successfully retrived user watchlist",
      data: watchlist.watchlistItems,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Sever Error" });
  }
}

async function addToWatchlist(req, res) {
  if (!req.user) res.status(401).json({ message: "Unauthorized" });
  const { id } = req.user;
  const { id: tmdbId, type } = req.params;

  try {
    const watchList = await prisma.watchlist.findUnique({
      where: { userId: id },
    });
    const mediaItem = await getMediaItem(tmdbId, type);
    const watchListItem = await prisma.watchlistItems.create({
      data: {
        watchlistId: watchList.id,
        mediaId: mediaItem.id,
      },
    });
    res.status(201).json({
      message: "Successfully added media item to watchlist",
      data: [{ mediaItem, watchListItem, watchList }],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function removeFromWatchlist(req, res) {
  if (!req.user) res.status(401).json({ message: "Unauthorized" });
  const { id } = req.user;
  const { id: listItemId } = req.params;

  try {
    const watchList = await prisma.watchlist.findUnique({
      where: { userId: id },
    });
    const watchListItem = await prisma.watchlistItems.findUnique({
      where: { id: parseInt(listItemId) },
    });
    res.status(201).json({
      message: "Successfully removed watchlist item from id",
      data: [{ watchListItem, watchList }],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export { getWatchlist, addToWatchlist, removeFromWatchlist };
