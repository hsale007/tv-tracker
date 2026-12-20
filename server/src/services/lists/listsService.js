import { prisma } from "../../lib/prisma.js";
import { mediaItemSelect } from "../mediaItemSelectors.js";
import { listItemSelector, listsSelector } from "./listsSelectors.js";
import { AppError } from "../../utils/AppError.js";

export async function getLists(userId) {
  return prisma.lists.findMany({
    where: { userId },
    select: {
      ...listsSelector,
      listItems: {
        select: { ...listItemSelector, media: { select: mediaItemSelect } },
      },
    },
  });
}

export async function getList(userId, slug, limit, userCursor) {
  const list = await prisma.lists.findUnique({
    where: {
      slug_userId: {
        userId,
        slug: slug,
      },
    },
    select: {
      ...listsSelector,
      listItems: {
        where: {
          ...(userCursor && {
            OR: [
              {
                createdAt: { lt: new Date(userCursor.createdAt) },
              },
              {
                createdAt: new Date(userCursor.createdAt),
                id: { lt: userCursor.id },
              },
            ],
          }),
        },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: limit + 1,
        select: { ...listItemSelector, media: { select: mediaItemSelect } },
      },
      _count: {
        select: { listItems: true },
      },
    },
  });

  if (!list) throw new AppError("List not found", 404, "LIST_NOT_FOUND");

  const totalItems = list._count.listItems;
  const totalPages = Math.ceil(totalItems / limit);
  const listItems = list.listItems.slice(0, limit);
  const lastItem = listItems.at(-1);
  const hasMore = list.listItems.length > limit;
  delete list["_count"];

  return { list, totalItems, totalPages, listItems, lastItem, hasMore };
}
