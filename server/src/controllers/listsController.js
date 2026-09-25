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
  const limit = req.query.limit
    ? parseInt(req.query.limit) > 50
      ? 50
      : parseInt(req.query.limit)
    : 20;
  const userCursor = req.query.cursor || "";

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
          orderBy: { createdAt: "asc" },
          take: limit,
          skip: userCursor ? 1 : 0,
          cursor: userCursor ? { id: parseInt(userCursor) } : undefined,
        },
      },
    });
    if (!list) return res.status(404).json({ message: "List not found" });
    const listItems = normalizeUserLists(list["listItems"]);
    return res.status(200).json({
      message: "Successfully retrived list",
      data: {
        ...list,
        listItems,
        cursor: listItems[listItems.length - 1].id,
        hasMore: listItems.length === limit,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export { getList, getLists };
