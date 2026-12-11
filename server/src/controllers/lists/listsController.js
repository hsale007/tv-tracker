import { listCursorSchema } from "../../schemas/cursorSchema.js";
import {
  encodeCursor,
  decodeAndValidateCursor,
} from "../../utils/cursorHelper.js";
import * as listsService from "../../services/lists/listsService.js";

async function getLists(req, res) {
  const { id } = req.user;
  const userLists = await listsService.getLists(id);

  if (userLists.length === 0)
    return res.status(404).json({ message: "Lists not found" });

  return res.status(200).json({
    message: "Successfully retrived lists",
    data: { userLists },
  });
}

async function getList(req, res) {
  const { id } = req.user;
  const { slug } = req.params;
  if (!slug)
    return res.status(400).json({ message: "List identifier required" });

  const limit = 24;
  const cursorToken = req.query.cursor;
  const userCursor = cursorToken
    ? decodeAndValidateCursor(cursorToken, listCursorSchema)
    : undefined;

  const { list, totalItems, totalPages, listItems, lastItem, hasMore } =
    await listsService.getList(id, slug, limit, userCursor);

  console.log({ lastItem });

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
}

export { getList, getLists };
