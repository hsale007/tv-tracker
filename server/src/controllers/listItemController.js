import { prisma } from "../lib/prisma.js";
import { getMediaItem as getMediaItemFromTMDB } from "../services/tmdbService.js";
import { generateSlug } from "../utils/generateSlug.js";

async function getNextRank(watchlistId) {
  try {
    const maxRank = await prisma.listItems.aggregate({
      _max: { rank: true },
      where: {
        listId: watchlistId,
      },
    });
    return maxRank._max.rank + 1;
  } catch (error) {
    throw error;
  }
}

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

    // console.log({
    //   title,
    //   release_date,
    //   air_date,
    //   slug,
    //   poster_path,
    // });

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

async function addListItem(req, res) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const { id } = req.user;
  const { slug, type, tmdbId } = req.params;
  if (!slug || !type || !tmdbId)
    return res.status(400).json({ message: "Incomplete data" });

  try {
    const list = await prisma.lists.findUnique({
      where: {
        slug_userId: {
          slug,
          userId: id,
        },
      },
      select: {
        id: true,
      },
    });
    if (!list)
      return res.status(400).json({ message: "Unable to get requested list" });
    const mediaItem = await getMediaItem(tmdbId, type);
    const rank = await getNextRank(list.id);
    const listItem = await prisma.listItems.create({
      data: {
        listId: list.id,
        mediaId: mediaItem.id,
        rank,
      },
    });
    res.status(201).json({
      message: "Successfully added media item to list",
      data: [{ mediaItem, listItem }],
    });
  } catch (error) {
    console.error(error);
    if (error.code === "P2002")
      return res.status(409).json({ message: `Item already exists in list` });
    res.status(500).json({ message: "Internal Sever Error" });
  }
}

async function removeFromList(req, res) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const { id } = req.user;
  const { itemId } = req.params;
  if (!itemId) return res.status(400).json({ message: "Incomplete data" });

  try {
    const listItem = await prisma.listItems.delete({
      where: { id: parseInt(itemId) },
    });
    res.status(201).json({
      message: "Successfully removed item from list",
      data: [{ listItem }],
    });
  } catch (error) {
    console.error(error);
    if (error.code === "P2025")
      return res.status(404).json({ message: "Item does not exist in list" });
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export { addListItem, removeFromList };
