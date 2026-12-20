import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import * as listsController from "../controllers/lists/listsController.js";
import * as listItemController from "../controllers/lists/listItemController.js";
const router = express.Router();

// get lists
router.get("/", authMiddleware, listsController.getLists);
router.get("/:listSlug/items", authMiddleware, listsController.getList);

// update lists
router.post(
  "/:listSlug/items/:mediaType/:tmdbId",
  authMiddleware,
  listItemController.addListItem,
);

router.delete(
  "/items/:listItemId",
  authMiddleware,
  listItemController.removeListItem,
);

router.delete(
  "/:listSlug/items/:mediaType/:tmdbId",
  authMiddleware,
  listItemController.removeListItemByMedia,
);

export default router;
