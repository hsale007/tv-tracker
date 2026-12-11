import * as listItemService from "../../services/lists/listItemService.js";
import { validateRequest } from "../../utils/validateSchema.js";
import {
  addOrRemoveListItemByMediaSchema,
  removeListItemSchema,
} from "../../schemas/lists/listsItemSchema.js";

async function addListItem(req, res) {
  const { id } = req.user;
  const { listSlug, mediaType, tmdbId } = validateRequest(
    addOrRemoveListItemByMediaSchema,
    req.params,
    {
      message: "Invalid list item data",
      code: "INVALID_LIST_ITEM_DATA",
    },
  );

  const listItem = await listItemService.addListItem({
    userId: id,
    listSlug,
    mediaType,
    tmdbId,
  });

  return res.status(201).json({
    message: "Successfully added media item to list",
    data: listItem,
  });
}

// TODO: CHECK IF THIS DOESNT DO WEIRD THINGS
async function removeListItem(req, res) {
  const { id } = req.user;
  const { listItemId } = validateRequest(removeListItemSchema, req.params, {
    message: "Invalid list item ID",
    code: "INVALID_LIST_ITEM_ID",
  });

  await listItemService.removeListItem({ userId: id, listItemId });
  return res.status(200).json({
    message: "Successfully removed item from list",
  });
}

async function removeListItemByMedia(req, res) {
  const { id } = req.user;
  const { listSlug, mediaType, tmdbId } = validateRequest(
    addOrRemoveListItemByMediaSchema,
    req.params,
    {
      message: "Invalid list item ID",
      code: "INVALID_LIST_ITEM_ID",
    },
  );

  await listItemService.removeListItemByMedia({
    userId: id,
    listSlug,
    mediaType,
    tmdbId,
  });
  return res.status(200).json({
    message: "Successfully removed item from list",
  });
}

export { addListItem, removeListItem, removeListItemByMedia };
