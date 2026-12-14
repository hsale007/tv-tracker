import { listCursorSchema } from "../../schemas/cursorSchema.js";
import {
  encodeCursor,
  decodeAndValidateCursor,
} from "../../utils/cursorHelper.js";
import * as listsService from "../../services/lists/listsService.js";
import { validateRequest } from "../../utils/validateSchema.js";
import { listSchema } from "../../schemas/lists/listSchema.js";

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
  const { listSlug } = validateRequest(listSchema, req.params, {
    message: "Invalid list slug",
    code: "INVALID_LIST_SLUG",
  });

  console.log({ id, listSlug });

  const limit = 24;
  const cursorToken = req.query.cursor;
  const userCursor = cursorToken
    ? decodeAndValidateCursor(cursorToken, listCursorSchema)
    : undefined;

  const { list, totalItems, totalPages, listItems, lastItem, hasMore } =
    await listsService.getList(id, listSlug, limit, userCursor);

  console.log({ list, totalItems, totalPages, listItems, lastItem, hasMore });

  return res.status(200).json({
    message: "Successfully retrived list",
    data: {
      list: {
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
    },
  });
}

export { getList, getLists };
