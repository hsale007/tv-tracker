import { FaCheck, FaHistory } from "react-icons/fa";
import { MdDeleteOutline } from "react-icons/md";
import {
  getAddEpisodeConfirm,
  getAddEpisodesThroughConfirm,
  getRemoveEpisodeConfirm,
  getRewatchEpisodeConfirm,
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

// [
//               ...(!isWatched
//                 ? [
//                     {
//                       actionType: "add-episode",
//                       actionText: (
//                         <p className="flex items-center gap-3 hover:text-branding font-content tracking-wide">
//                           <span className="flex w-5 shrink-0 justify-center">
//                             <FaCheck size={16} />
//                           </span>
//                           <span>Add Episode</span>
//                         </p>
//                       ),
//                       confirmation: {
//                         title: "Mark episode as watched?",
//                         message: `Are you sure you want to mark ${mediaData.title} Season ${episodeItem.seasonNumber} Episode ${episodeItem.episodeNumber} as watched?`,
//                         action: "add",
//                         onConfirm: (dateInfo) =>
//                           addEpisode.mutate({
//                             tmdbId: mediaData.tmdbId,
//                             seasonNumber: episodeItem.seasonNumber,
//                             episodeNumber: episodeItem.episodeNumber,
//                             dateInfo,
//                           }),
//                       },
//                     },
//                   ]
//                 : [
//                     {
//                       actionType: "rewatch-episode",
//                       actionText: (
//                         <p className="flex items-center gap-3 hover:text-branding font-content tracking-wide">
//                           <span className="flex w-5 shrink-0 justify-center">
//                             <FaCheck size={16} />
//                           </span>
//                           <span>Rewatch Episode</span>
//                         </p>
//                       ),
//                       confirmation: {
//                         title: "Mark episode as rewatched?",
//                         message: `Are you sure you want to mark ${mediaData.title} Season ${episodeItem.seasonNumber} Episode ${episodeItem.episodeNumber} as rewatched?`,
//                         action: "add",
//                         onConfirm: (dateInfo) =>
//                           addEpisode.mutate({
//                             tmdbId: mediaData.tmdbId,
//                             seasonNumber: episodeItem.seasonNumber,
//                             episodeNumber: episodeItem.episodeNumber,
//                             dateInfo,
//                           }),
//                       },
//                     },
//                     {
//                       actionType: "remove-episode",
//                       actionText: (
//                         <p className="flex items-center gap-3 hover:text-[#ef3340] font-content tracking-wide">
//                           <span className="flex w-5 shrink-0 justify-center">
//                             <MdDeleteOutline size={20} />
//                           </span>
//                           <span> Remove Episode</span>
//                         </p>
//                       ),
//                       confirmation: {
//                         title: "Remove episode from history?",
//                         message: `All watches of "${episodeItem.title}" will be remove. This action can't be undone.`,
//                         action: "remove",
//                         onConfirm: () =>
//                           removeEpisode.mutate({
//                             tmdbId: mediaData.tmdbId,
//                             seasonNumber: episodeItem.seasonNumber,
//                             episodeNumber: episodeItem.episodeNumber,
//                           }),
//                       },
//                     },
//                   ]),
//               {
//                 actionType: "episodes-through",
//                 actionText: (
//                   <p className="flex items-center gap-3 hover:text-branding font-content tracking-wide">
//                     <span className="flex w-5 shrink-0 justify-center">
//                       <FaCheck size={16} />
//                     </span>
//                     <span>Watched until here</span>
//                   </p>
//                 ),
//                 confirmation: {
//                   title: "Mark all episodes until here as watched?",
//                   message: `Are you sure you want to mark all episodes until ${mediaData.title} Season ${episodeItem.seasonNumber} Episode ${episodeItem.episodeNumber} as watched?`,
//                   action: "add",
//                   onConfirm: (dateInfo) =>
//                     addEpisodesThrough.mutate({
//                       tmdbId: mediaData.tmdbId,
//                       seasonNumber: episodeItem.seasonNumber,
//                       episodeNumber: episodeItem.episodeNumber,
//                       dateInfo,
//                     }),
//                 },
//               },
//               {
//                 actionType: "episode-history",
//                 actionText: (
//                   <p className="flex items-center gap-3 hover:text-branding font-content tracking-wide">
//                     <span className="flex w-5 shrink-0 justify-center">
//                       <FaHistory size={16} />
//                     </span>
//                     <span>Watch History</span>
//                   </p>
//                 ),
//                 handleClick: () =>
//                   setHistorySidebarTarget({
//                     historyItemId,
//                     episodeId: episodeItem.tmdbId,
//                     tmdbId: mediaData.tmdbId,
//                     type: "episode",
//                     title: `${mediaData.title} Season ${episodeItem.seasonNumber} Episode ${episodeItem.episodeNumber}`,
//                   }),
//               },
//             ]

export { getEpisodeMoreOptions };
