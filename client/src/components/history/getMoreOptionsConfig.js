import { FaCheck, FaHistory } from "react-icons/fa";
import { MdDeleteOutline } from "react-icons/md";
import { FiSkipForward } from "react-icons/fi";

import {
  getAddEpisodeConfirm,
  getAddEpisodesThroughConfirm,
  getAddEpisodesThroughRewatchConfirm,
  getAddMovieConfirm,
  getAddSeasonConfirm,
  getAddShowConfirm,
  getRemoveEpisodeConfirm,
  getRemoveMovieConfirm,
  getRemoveSeasonConfirm,
  getRemoveShowConfirm,
  getRewatchEpisodeConfirm,
  getRewatchMovieConfirm,
  getRewatchSeasonConfirm,
  getRewatchShowConfirm,
} from "./getHistoryConfirmDialogConfig.jsx";

function getShowMoreOptions({
  isWatched,
  isCompleted,
  isCaughtUp,
  isReleased,
  onAdd,
  onRemove,
  onGetHistory,
  displayTitle,
  goToNextUp,
}) {
  return [
    ...(!isCompleted && !isCaughtUp
      ? [
          {
            actionType: "add-show",
            icon: { type: FaCheck, size: 16 },
            actionText: "Mark Show as watched",
            ...(!isReleased && {
              tooltip: `${displayTitle} has not released yet`,
              isDisabled: true,
            }),
            handleClick: onAdd,
            variant: "default",
            requiresConfirmation: true,
            getConfirmConfig: ({ onConfirm }) =>
              getAddShowConfirm({ onConfirm, displayTitle }),
          },
        ]
      : [
          {
            actionType: "rewatch-show",
            icon: { type: FaCheck, size: 16 },
            actionText: "Mark Show as rewatched",
            handleClick: onAdd,
            variant: "default",
            requiresConfirmation: true,
            getConfirmConfig: ({ onConfirm }) =>
              getRewatchShowConfirm({ onConfirm, displayTitle }),
          },
        ]),
    ...(isWatched
      ? [
          {
            actionType: "remove-show",
            icon: { type: MdDeleteOutline, size: 20 },
            actionText: "Remove Show from history",
            handleClick: onRemove,
            variant: "danger",
            requiresConfirmation: true,
            getConfirmConfig: ({ onConfirm }) =>
              getRemoveShowConfirm({ onConfirm, displayTitle }),
          },
        ]
      : []),
    ...(goToNextUp
      ? [
          {
            actionType: "go-to-next-up",
            icon: { type: FiSkipForward, size: 20 },
            actionText: "Go to next episode",
            variant: "default",
            handleClick: goToNextUp,
            tooltip: "View next unwatched episode",
          },
        ]
      : []),
    {
      actionType: "show-history",
      icon: { type: FaHistory, size: 16 },
      handleClick: onGetHistory,
      variant: "default",
      requiresConfirmation: false,
      actionText: "Watch History",
    },
  ];
}

function getSeasonMoreOptions({
  isWatched,
  isCompleted,
  isReleased,
  onAdd,
  onRemove,
  onGetHistory,
  displayTitle,
}) {
  return [
    ...(!isCompleted
      ? [
          {
            actionType: "add-season",
            icon: { type: FaCheck, size: 16 },
            actionText: `Mark ${displayTitle} as watched`,
            ...(!isReleased && {
              tooltip: `${displayTitle} has not released yet`,
              isDisabled: true,
            }),
            handleClick: onAdd,
            variant: "default",
            requiresConfirmation: true,
            getConfirmConfig: ({ onConfirm }) =>
              getAddSeasonConfirm({ onConfirm, displayTitle }),
          },
        ]
      : [
          {
            actionType: "rewatch-season",
            icon: { type: FaCheck, size: 16 },
            actionText: `Mark ${displayTitle} as rewatched`,
            handleClick: onAdd,
            variant: "default",
            requiresConfirmation: true,
            getConfirmConfig: ({ onConfirm }) =>
              getRewatchSeasonConfirm({ onConfirm, displayTitle }),
          },
        ]),
    ...(isWatched
      ? [
          {
            actionType: "remove-show",
            icon: { type: MdDeleteOutline, size: 20 },
            actionText: `Remove ${displayTitle} from history`,
            handleClick: onRemove,
            variant: "danger",
            requiresConfirmation: true,
            getConfirmConfig: ({ onConfirm }) =>
              getRemoveSeasonConfirm({ onConfirm, displayTitle }),
          },
        ]
      : []),
    {
      actionType: "season-history",
      icon: { type: FaHistory, size: 16 },
      handleClick: onGetHistory,
      variant: "default",
      requiresConfirmation: false,
      actionText: "Watch History",
    },
    ,
  ];
}

function getEpisodeMoreOptions({
  isWatched,
  isReleased,
  isWatchedUntilHere,
  includeWatchedUntilHere,
  onAdd,
  onRemove,
  onAddThrough,
  onGetHistory,
  displayTitle,
}) {
  return [
    ...(!isWatched
      ? [
          {
            actionType: "add-episode",
            icon: { type: FaCheck, size: 16 },
            ...(!isReleased && {
              tooltip: `${displayTitle} has not released yet`,
              isDisabled: true,
            }),
            actionText: "Add Episode",
            handleClick: onAdd,
            variant: "default",
            requiresConfirmation: true,
            getConfirmConfig: ({ onConfirm }) =>
              getAddEpisodeConfirm({ onConfirm, displayTitle }),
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
              getRewatchEpisodeConfirm({ onConfirm, displayTitle }),
          },
          {
            actionType: "remove-episode",
            icon: { type: MdDeleteOutline, size: 20 },
            actionText: "Remove Episode",
            handleClick: onRemove,
            variant: "danger",
            requiresConfirmation: true,
            getConfirmConfig: ({ onConfirm }) =>
              getRemoveEpisodeConfirm({ onConfirm, displayTitle }),
          },
        ]),
    ...(!includeWatchedUntilHere
      ? []
      : !isWatchedUntilHere
        ? [
            {
              actionType: "episodes-through",
              icon: { type: FaCheck, size: 16 },
              actionText: "Watched until here",
              handleClick: onAddThrough,
              variant: "default",
              requiresConfirmation: true,
              getConfirmConfig: ({ onConfirm }) =>
                getAddEpisodesThroughConfirm({ onConfirm, displayTitle }),
            },
          ]
        : [
            {
              actionType: "rewatch-episodes-through",
              icon: { type: FaCheck, size: 16 },
              actionText: "Rewatch until here",
              handleClick: onAddThrough,
              variant: "default",
              requiresConfirmation: true,
              getConfirmConfig: ({ onConfirm }) =>
                getAddEpisodesThroughRewatchConfirm({
                  onConfirm,
                  displayTitle,
                }),
            },
          ]),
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
  isReleased,
  onAdd,
  onRemove,
  onGetHistory,
  displayTitle,
}) {
  return [
    ...(!isWatched
      ? [
          {
            actionType: "add-movie",
            icon: { type: FaCheck, size: 16 },
            actionText: "Add Movie",
            handleClick: onAdd,
            ...(!isReleased && {
              tooltip: `${displayTitle} has not released yet`,
              isDisabled: true,
            }),
            variant: "default",
            requiresConfirmation: true,
            getConfirmConfig: ({ onConfirm }) =>
              getAddMovieConfirm({ onConfirm, displayTitle }),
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
              getRewatchMovieConfirm({ onConfirm, displayTitle }),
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
              getRemoveMovieConfirm({ onConfirm, displayTitle }),
          },
        ]
      : []),
    {
      actionType: "movie-history",
      icon: { type: FaHistory, size: 16 },
      handleClick: onGetHistory,
      variant: "default",
      requiresConfirmation: false,
      actionText: "Watch History",
    },
  ];
}

export {
  getShowMoreOptions,
  getEpisodeMoreOptions,
  getSeasonMoreOptions,
  getMovieMoreOptions,
};
