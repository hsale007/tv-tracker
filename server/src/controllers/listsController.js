import { normalizeUserLists } from "../utils/normalizeMedia.js";
import { prisma } from "../lib/prisma.js";
import { cursorSchema } from "../schemas/cursorSchema.js";
import * as z from "zod";
import { encodeCursor, decodeCursor } from "../utils/cursorHelper.js";

async function getLists(req, res) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const { id } = req.user;
  // // // console.log("User ID: ", id);
  try {
    const lists = await prisma.lists.findMany({
      where: { userId: id },
      include: {
        listItems: {
          include: {
            media: true,
          },
        },
      },
    });
    // // // console.log(lists);
    if (!lists) return res.status(404).json({ message: "Lists not found" });
    return res.status(200).json({
      message: "Successfully retrived lists",
      data: lists.map((list) => ({
        ...list,
        listItems: normalizeUserLists(list["listItems"]),
      })),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

async function getList(req, res) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const { id } = req.user;
  const { slug } = req.params;
  if (!slug)
    return res.status(400).json({ message: "List identifier required" });
  const limit = 24;
  const cursorToken = req.query.cursor;
  const userCursor = cursorToken ? decodeCursor(cursorToken) : null;
  // // // console.log(cursorToken, userCursor);
  const results = cursorSchema.safeParse(userCursor);
  // // // console.log(results);

  if (!results.success && userCursor) {
    return res.status(400).json({
      message: "Invalid Cursor",
      error: z.flattenError(results.error),
    });
  }
  const cursor =
    results.success && results.data.id && results.data.createdAt
      ? results.data
      : null;
  // // // console.log(cursor);

  try {
    const list = await prisma.lists.findUnique({
      where: {
        slug_userId: {
          userId: id,
          slug: slug,
        },
      },
      include: {
        listItems: {
          where: {
            ...(cursor && {
              OR: [
                {
                  createdAt: { gt: new Date(cursor.createdAt) },
                },
                {
                  createdAt: new Date(cursor.createdAt),
                  id: { gt: cursor.id },
                },
              ],
            }),
          },
          orderBy: [{ createdAt: "asc" }, { id: "asc" }],
          take: limit + 1,
          include: {
            media: true,
          },
        },
        _count: {
          select: { listItems: true },
        },
      },
    });
    const totalItems = list._count.listItems;
    const totalPages = Math.ceil(totalItems / limit);
    if (!list) return res.status(404).json({ message: "List not found" });
    const listItems = normalizeUserLists(list["listItems"].slice(0, limit));
    const lastItem = listItems.at(-1);
    const hasMore = list["listItems"].length > limit;
    // // // console.log(lastItem);
    delete list._count;
    return res.status(200).json({
      message: "Successfully retrived list",
      data: {
        ...list,
        listItems,
        totalItems,
        totalPages,
        itemCount: listItems.length,
        pageSize: limit,
        hasMore,
        nextCursor: hasMore
          ? encodeCursor({
              createdAt: lastItem.createdAt,
              id: lastItem.id,
            })
          : null,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export { getList, getLists };
