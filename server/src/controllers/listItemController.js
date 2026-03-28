import { prisma } from "../lib/prisma.js";
import { getMediaItem as getMediaItemFromTMDB } from "../services/tmdbService.js";
import { generateSlug } from "../utils/generateSlug.js";
import { normalizeType, normalizeUserLists } from "../utils/normalizeMedia.js";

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
      where: {
        tmdbId_type: {
          tmdbId: parseInt(tmdbId),
          type: normalizeType(type),
        },
      },
    });
    if (foundMediaItem) return foundMediaItem;

    const mediaData = await getMediaItemFromTMDB(tmdbId, type);
    if (!mediaData || mediaData.listItems?.length !== 1)
      throw new Error("Something wrong with media data");

    const {
      id,
      title,
      type: finalType,
      releaseDate,
      posterPath,
      backdropPath,
    } = mediaData.listItems[0];

    const slug = generateSlug(title, tmdbId);

    const mediaItem = await prisma.mediaItems.create({
      data: {
        tmdbId: id,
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
      include: {
        media: true,
      },
    });
    res.status(201).json({
      message: "Successfully added media item to list",
      data: normalizeUserLists([listItem]),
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
      data: normalizeUserLists([listItem]),
    });
  } catch (error) {
    console.error(error);
    if (error.code === "P2025")
      return res.status(404).json({ message: "Item does not exist in list" });
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function removeFromListMediaId(req, res) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const { id } = req.user;
  const { slug, type, tmdbId } = req.params;
  if (!slug || !type || !tmdbId)
    return res.status(400).json({ message: "Incomplete data" });

  try {
    const foundList = await prisma.lists.findUnique({
      where: {
        slug_userId: {
          slug: slug,
          userId: id,
        },
      },
      include: {
        listItems: {
          include: {
            media: true,
          },
        },
      },
    });

    if (!foundList)
      return res.status(400).json({ message: "Unable to get requested list" });

    const listItem = foundList["listItems"].find(
      (item) =>
        item["media"].tmdbId === parseInt(tmdbId) &&
        item["media"].type === type,
    );
    if (!listItem)
      return res.status(404).json({ message: "Item does not exist in list" });
    await prisma.listItems.delete({ where: { id: listItem.id } });
    return res.status(200).json({
      message: "Item removed from list",
      data: normalizeUserLists([listItem]),
    });
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export { addListItem, removeFromList, removeFromListMediaId };
