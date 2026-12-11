import { prisma } from "../../lib/prisma.js";
import { normalizeUserLists } from "../../utils/normalizeMedia.js";
import * as listItemService from "../../services/lists/listItemService.js";

async function addListItem(req, res) {
  const { id } = req.user;
  const { slug, type, tmdbId } = req.params;
  if (!slug || !type || !tmdbId)
    return res.status(400).json({ message: "Incomplete data" });

  const listItem = await listItemService.addListItem({
    userId: id,
    slug,
    type,
    tmdbId,
  });

  return res.status(201).json({
    message: "Successfully added media item to list",
    data: listItem,
  });
}

// TODO: CHECK IF THIS DOESNT DO WEIRD THINGS
async function removeFromList(req, res) {
  const { id } = req.user;
  const { itemId } = req.params;
  if (!itemId) return res.status(400).json({ message: "Incomplete data" });

  try {
    const listItem = await prisma.listItems.delete({
      where: { id: parseInt(itemId) },
      include: {
        media: true,
        list: { select: { slug: true } },
      },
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
            list: { select: { slug: true } },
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
