import { FaCheck, FaHistory } from "react-icons/fa";
import { MdDeleteOutline } from "react-icons/md";
import { FiSkipForward } from "react-icons/fi";

import {
  getAddEpisodeConfirm,
  getAddEpisodesThroughConfirm,
  getAddMovieConfirm,
  getAddSeasonConfirm,
  getAddShowConfirm,
  getRemoveEpisodeConfirm,
  getRemoveMovieConfirm,
  getRemoveMovieWatchConfirm,
  getRemoveSeasonConfirm,
  getRemoveShowConfirm,
  getRewatchEpisodeConfirm,
  getRewatchMovieConfirm,
  getRewatchSeasonConfirm,
  getRewatchShowConfirm,
} from "./getConfirmDialogConfig";

function getShowMoreOptions({
  isWatched,
  isCompleted,
  onAdd,
  onRemove,
  onGetHistory,
  title,
  goToNextUp,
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
    ...(isWatched && !isCompleted
      ? [
          {
            actionText: "go-to-next-up",
            icon: { type: FiSkipForward, size: 20 },
            actionText: "Go to next episode",
            variant: "default",
            handleClick: goToNextUp,
            tooltip: "View next unwatched episode",
          },
        ]
      : []),
  ];
}

function getSeasonMoreOptions({
  isWatched,
  isCompleted,
  onAdd,
  onRemove,
  onGetHistory,
  title,
  seasonNumber,
}) {
  return [
    ...(!isCompleted
      ? [
          {
            actionType: "add-season",
            icon: { type: FaCheck, size: 16 },
            actionText: "Add Season",
            handleClick: onAdd,
            variant: "default",
            requiresConfirmation: true,
            getConfirmConfig: ({ onConfirm }) =>
              getAddSeasonConfirm({ onConfirm, title }),
          },
        ]
      : [
          {
            actionType: "rewatch-season",
            icon: { type: FaCheck, size: 16 },
            actionText: "Rewatch Season",
            handleClick: onAdd,
            variant: "default",
            requiresConfirmation: true,
            getConfirmConfig: ({ onConfirm }) =>
              getRewatchSeasonConfirm({ onConfirm, title }),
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
              getRemoveSeasonConfirm({ onConfirm, title }),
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

function getEpisodeMoreOptions({
  isWatched,
  onAdd,
  onRemove,
  onAddThrough,
  onGetHistory,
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

function getMovieMoreOptions({
  isWatched,
  onAdd,
  onRemove,
  onGetHistory,
  title,
}) {
  return [
    ...(!isWatched
      ? [
          {
            actionType: "add-movie",
            icon: { type: FaCheck, size: 16 },
            actionText: "Add Movie",
            handleClick: onAdd,
            variant: "default",
            requiresConfirmation: true,
            getConfirmConfig: ({ onConfirm }) =>
              getAddMovieConfirm({ onConfirm, title }),
          },
        ]
      : [
          {
            actionType: "rewatch-movie",
            icon: { type: FaCheck, size: 16 },
            actionText: "Rewatch Movie",
            handleClick: onAdd,
            variant: "default",
            requiresConfirmation: true,
            getConfirmConfig: ({ onConfirm }) =>
              getRemoveMovieConfirm({ onConfirm, title }),
          },
        ]),
    ...(isWatched
      ? [
          {
            actionType: "remove-movie",
            icon: { type: MdDeleteOutline, size: 20 },
            actionText: "Remove Movie",
            handleClick: onRemove,
            variant: "danger",
            requiresConfirmation: true,
            getConfirmConfig: ({ onConfirm }) =>
              getRemoveMovieConfirm({ onConfirm, title }),
          },
          {
            actionType: "movie-history",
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

export {
  getShowMoreOptions,
  getEpisodeMoreOptions,
  getSeasonMoreOptions,
  getMovieMoreOptions,
};
