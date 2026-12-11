import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import * as listsController from "../controllers/lists/listsController.js";
import * as listItemController from "../controllers/lists/listItemController.js";
const router = express.Router();

// get lists
router.get("/", authMiddleware, listsController.getLists);
router.get("/:slug/items", authMiddleware, listsController.getList);

// update lists
router.post(
  "/:slug/items/:type/:tmdbId",
  authMiddleware,
  listItemController.addListItem,
);

router.delete(
  "/:slug/items/:type/:tmdbId",
  authMiddleware,
  listItemController.removeFromListMediaId,
);

router.delete(
  "/:slug/items/:itemId",
  authMiddleware,
  listItemController.removeFromList,
);

export default router;
