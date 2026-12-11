import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../utils/AppError.js";
import { mediaItemSelect } from "../mediaItemSelectors.js";
import { getOrCreateMediaItem } from "../mediaItemService.js";
import { listItemSelector } from "./listsSelectors.js";

const getNextRank = async (listId) => {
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
};

export async function addListItem({ userId, listSlug, mediaType, tmdbId }) {
  const list = await prisma.lists.findUnique({
    where: { slug_userId: { slug: listSlug, userId } },
  });

  if (!list)
    throw new AppError("Unable to get requested list", 400, "LIST_NOT_FOUND");

  const mediaItem = await getOrCreateMediaItem(parseInt(tmdbId), mediaType);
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

export async function removeListItem({ userId, listItemId }) {
  const deletedItems = await prisma.listItems.deleteMany({
    where: { id: listItemId, list: { userId } },
  });

  console.log({ deletedItems });

  if (deletedItems.count === 0)
    throw new AppError("List item not found", 404, "LIST_ITEM_NOT_FOUND");
}

export async function removeListItemByMedia({
  userId,
  listSlug,
  mediaType,
  tmdbId,
}) {
  const deletedItems = await prisma.listItems.deleteMany({
    where: {
      media: {
        type: mediaType,
        tmdbId,
      },
      list: {
        slug: listSlug,
        userId: userId,
      },
    },
  });

  if (deletedItems.count === 0)
    throw new AppError("List item not found", 404, "LIST_ITEM_NOT_FOUND");
}
