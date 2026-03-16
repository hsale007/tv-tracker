import { normalizeType, normalizeUserLists } from "../utils/normalizeMedia.js";
import { prisma } from "../lib/prisma.js";

async function getLists(req, res) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  const { id } = req.user;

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

  try {
    const list = await prisma.lists.findUnique({
      where: {
        slug_userId: {
          userId: id,
          slug: slug,
        },
      },
      include: {
        listItems: true,
      },
    });
    if (!list) return res.status(404).json({ message: "List not found" });
    return res.status(200).json({
      message: "Successfully retrived list",
      data: {
        ...list,
        listItems: normalizeUserLists(list["listItems"]),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export { getList, getLists };
