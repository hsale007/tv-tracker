import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../utils/AppError.js";
import { mediaItemSelect } from "../mediaItemSelectors.js";
import { getOrCreateMediaItem } from "../mediaItemService.js";
import { listItemSelector } from "./listsSelectors.js";

async function getNextRank(listId) {
  try {
    const maxRank = await prisma.listItems.aggregate({
      _max: { rank: true },
      where: {
        listId,
      },
    });
    return maxRank._max.rank + 1;
  } catch (error) {
    throw error;
  }
}

export async function addListItem({ userId, slug, type, tmdbId }) {
  const list = await prisma.lists.findUnique({
    where: { slug_userId: { slug, userId } },
  });

  if (!list)
    throw new AppError("Unable to get requested list", 400, "LIST_NOT_FOUND");

  const mediaItem = await getOrCreateMediaItem(parseInt(tmdbId), type);
  const rank = await getNextRank(list.id);
  console.log({ list });
  try {
    const listItem = await prisma.listItems.create({
      data: {
        listId: list.id,
        mediaId: mediaItem.id,
        rank,
      },
      select: {
        ...listItemSelector,
        media: { select: mediaItemSelect },
      },
    });
    return listItem;
  } catch (error) {
    if (error.code === "P2002")
      throw new AppError(
        "Item already exists in list",
        409,
        "CONFLICTING_ITEM",
      );
    throw error;
  }
}
