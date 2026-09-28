import { normalizeType, normalizeUserLists } from "../utils/normalizeMedia.js";
import { prisma } from "../lib/prisma.js";

async function getLists(req, res) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const { id } = req.user;
  console.log("User ID: ", id);
  try {
    const lists = await prisma.lists.findMany({
      where: { userId: id },
      include: {
        listItems: {
          take: 24,
          include: {
            media: true,
          },
        },
      },
    });
    console.log(lists);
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
  console.log(req.query);
  const limit = 24;
  const page = Math.max(parseInt(req.query?.page) || 1, 1);
  console.log(limit, page);
  const cursor = req.query.createdAt && req.query.id && req.query;
  console.log(cursor);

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
          orderBy: [{ createdAt: "asc" }, { id: "asc" }],
          take: limit,
          skip: (page - 1) * limit,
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
    const listItems = normalizeUserLists(list["listItems"]);
    const lastItem = listItems.at(-1);
    console.log(lastItem);
    delete list._count;
    return res.status(200).json({
      message: "Successfully retrived list",
      data: {
        ...list,
        listItems,
        totalItems,
        totalPages,
        page,
        itemCount: listItems.length,
        pageSize: limit,
        hasMore: page < totalPages,
        nextCursor: {
          createdAt: lastItem.createdAt,
          id: lastItem.id,
        },
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export { getList, getLists };
