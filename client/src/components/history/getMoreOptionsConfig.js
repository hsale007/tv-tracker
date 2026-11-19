import { FaCheck, FaHistory } from "react-icons/fa";
import { MdDeleteOutline } from "react-icons/md";
import {
  getAddEpisodeConfirm,
  getAddEpisodesThroughConfirm,
  getAddShowConfirm,
  getRemoveEpisodeConfirm,
  getRemoveShowConfirm,
  getRewatchEpisodeConfirm,
  getRewatchShowConfirm,
} from "./getConfirmDialogConfig";

function getEpisodeMoreOptions({
  isWatched,
  onAdd,
  onRemove,
  onAddThrough,
  onGetHistory,
  mediaData,
  episodeItem,
}) {
  return [
    ...(!isWatched
      ? [
          {
            actionType: "add-episode",
            icon: { type: FaCheck, size: 16 },
            actionText: "Add Episode",
            handleClick: onAdd,
            variant: "default",
            requiresConfirmation: true,
            getConfirmConfig: ({ onConfirm }) =>
              getAddEpisodeConfirm({ onConfirm, episodeItem }),
          },
        ]
      : [
          {
            actionType: "rewatch-episode",
            icon: { type: FaCheck, size: 16 },
            actionText: "Rewatch Episode",
            handleClick: onAdd,
            variant: "default",
            requiresConfirmation: true,
            getConfirmConfig: ({ onConfirm }) =>
              getRewatchEpisodeConfirm({ onConfirm, episodeItem }),
          },
          {
            actionType: "remove-episode",
            icon: { type: MdDeleteOutline, size: 20 },
            actionText: "Remove Episode",
            handleClick: onRemove,
            variant: "danger",
            requiresConfirmation: true,
            getConfirmConfig: ({ onConfirm }) =>
              getRemoveEpisodeConfirm({ onConfirm, episodeItem }),
          },
        ]),
    {
      actionType: "episodes-through",
      icon: { type: FaCheck, size: 16 },
      actionText: "Watched until here",
      handleClick: onAddThrough,
      variant: "default",
      requiresConfirmation: true,
      getConfirmConfig: ({ onConfirm }) =>
        getAddEpisodesThroughConfirm({ onConfirm, episodeItem }),
    },
    {
      actionType: "episode-history",
      icon: { type: FaHistory, size: 16 },
      handleClick: onGetHistory,
      variant: "default",
      requiresConfirmation: false,
      actionText: "Watch History",
    },
  ];
}

function getShowMoreOptions({
  isWatched,
  isCompleted,
  onAdd,
  onRemove,
  onGetHistory,
  title,
}) {
  return [
    ...(!isCompleted
      ? [
          {
            actionType: "add-show",
            icon: { type: FaCheck, size: 16 },
            actionText: "Add Show",
            handleClick: onAdd,
            variant: "default",
            requiresConfirmation: true,
            getConfirmConfig: ({ onConfirm }) =>
              getAddShowConfirm({ onConfirm, title }),
          },
        ]
      : [
          {
            actionType: "rewatch-show",
            icon: { type: FaCheck, size: 16 },
            actionText: "Rewatch Show",
            handleClick: onAdd,
            variant: "default",
            requiresConfirmation: true,
            getConfirmConfig: ({ onConfirm }) =>
              getRewatchShowConfirm({ onConfirm, title }),
          },
        ]),
    ...(isWatched
      ? [
          {
            actionType: "remove-show",
            icon: { type: MdDeleteOutline, size: 20 },
            actionText: "Remove Show",
            handleClick: onRemove,
            variant: "danger",
            requiresConfirmation: true,
            getConfirmConfig: ({ onConfirm }) =>
              getRemoveShowConfirm({ onConfirm, title }),
          },
          {
            actionType: "show-history",
            icon: { type: FaHistory, size: 16 },
            handleClick: onGetHistory,
            variant: "default",
            requiresConfirmation: false,
            actionText: "Watch History",
          },
        ]
      : []),
  ];
}

export { getEpisodeMoreOptions, getShowMoreOptions };
