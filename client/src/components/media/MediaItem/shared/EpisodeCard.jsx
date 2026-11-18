import { Link } from "react-router";
import MediaPoster from "../../shared/MediaPoster";
import { convertDate, timeConverter } from "../../../../utils/converters";
import ConfirmDialogModal from "../../../shared/ConfirmDialogModal";
import MediaActionButton from "../../shared/MediaActionButton";
import { FaCheck } from "react-icons/fa";
import { MdDeleteOutline } from "react-icons/md";
import {
  useAddEpisodeThroughToHistory,
  useAddEpisodeToHistory,
  useIsEpisodePending,
  useRemoveEpisodeFromHistory,
} from "../../../../hooks/useToggleHistory";
import { useState } from "react";
import { generateSlug } from "../../../../utils/generateSlug";
import MoreOptionsDropdown from "../../../shared/MoreOptionsDropdown";
import { FaHistory } from "react-icons/fa";

export default function EpisodeCard({
  mediaData,
  episodeItem,
  isUnblurred,
  setIsUnblurred,
  hideSpoilers,
  isWatched,
  setHistorySidebarTarget,
  historyItemId,
}) {
  const addEpisode = useAddEpisodeToHistory();
  const addEpisodesThrough = useAddEpisodeThroughToHistory();
  const removeEpisode = useRemoveEpisodeFromHistory();

  const [waitingForConfirmation, setWaitingForConfirmation] = useState(false);

  const isPending = useIsEpisodePending(
    mediaData.tmdbId,
    episodeItem.episodeNumber,
    episodeItem.seasonNumber,
  );

  const confirmDialogOptions = {
    episode: !isWatched
      ? {
          title: "Mark episode as watched?",
          message: `Are you sure you want to mark ${mediaData.title} Season ${episodeItem.seasonNumber} Episode ${episodeItem.episodeNumber} as watched?`,
          action: "add",
        }
      : {
          title: "Remove episode from history?",
          message: `All watches of "${episodeItem.title}" will be remove. This action can't be undone.`,
          action: "remove",
        },
    episodeThrough: {
      title: "Mark all episodes until here as watched?",
      message: `Are you sure you want to mark all episodes of ${mediaData.title} up to Season ${episodeItem.seasonNumber} Episode ${episodeItem.episodeNumber} as watched?`,
      action: "add",
    },
  };

  const dialogOption = confirmDialogOptions["episode"];

  return (
    <div className="flex flex-col gap-2 min-w-0 snap-start">
      <div className="relative overflow-hidden">
        <Link
          state={{ scrollToTop: true }}
          to={`/${mediaData.type}/${generateSlug(mediaData.title, mediaData.tmdbId)}/season/${episodeItem.seasonNumber}/episode/${episodeItem.episodeNumber}`}
        >
          <MediaPoster
            posterUrl={episodeItem.stillPath}
            id={episodeItem.tmdbId}
            type="episodeCard"
            isUnblurred={isUnblurred(episodeItem.tmdbId)}
            setIsUnblurred={setIsUnblurred}
            hideSpoilers={hideSpoilers && !isWatched}
          />
          <p className="absolute bottom-0 ml-1 mb-1 bg-background rounded-xl px-2 py-1 font-content text-content truncate text-[0.7rem] -mt-1">
            {timeConverter(episodeItem.runtime)}
          </p>
        </Link>
        <div className="absolute top-1 right-2">
          <MoreOptionsDropdown
            options={[
              ...(!isWatched
                ? [
                    {
                      actionType: "add-episode",
                      actionText: (
                        <p className="flex items-center gap-3 hover:text-branding font-content tracking-wide">
                          <span className="flex w-5 shrink-0 justify-center">
                            <FaCheck size={16} />
                          </span>
                          <span>Add Episode</span>
                        </p>
                      ),
                      confirmation: {
                        title: "Mark episode as watched?",
                        message: `Are you sure you want to mark ${mediaData.title} Season ${episodeItem.seasonNumber} Episode ${episodeItem.episodeNumber} as watched?`,
                        action: "add",
                        onConfirm: (dateInfo) =>
                          addEpisode.mutate({
                            tmdbId: mediaData.tmdbId,
                            seasonNumber: episodeItem.seasonNumber,
                            episodeNumber: episodeItem.episodeNumber,
                            dateInfo,
                          }),
                      },
                    },
                  ]
                : [
                    {
                      actionType: "rewatch-episode",
                      actionText: (
                        <p className="flex items-center gap-3 hover:text-branding font-content tracking-wide">
                          <span className="flex w-5 shrink-0 justify-center">
                            <FaCheck size={16} />
                          </span>
                          <span>Rewatch Episode</span>
                        </p>
                      ),
                      confirmation: {
                        title: "Mark episode as rewatched?",
                        message: `Are you sure you want to mark ${mediaData.title} Season ${episodeItem.seasonNumber} Episode ${episodeItem.episodeNumber} as rewatched?`,
                        action: "add",
                        onConfirm: (dateInfo) =>
                          addEpisode.mutate({
                            tmdbId: mediaData.tmdbId,
                            seasonNumber: episodeItem.seasonNumber,
                            episodeNumber: episodeItem.episodeNumber,
                            dateInfo,
                          }),
                      },
                    },
                    {
                      actionType: "remove-episode",
                      actionText: (
                        <p className="flex items-center gap-3 hover:text-[#ef3340] font-content tracking-wide">
                          <span className="flex w-5 shrink-0 justify-center">
                            <MdDeleteOutline size={20} />
                          </span>
                          <span> Remove Episode</span>
                        </p>
                      ),
                      confirmation: {
                        title: "Remove episode from history?",
                        message: `All watches of "${episodeItem.title}" will be remove. This action can't be undone.`,
                        action: "remove",
                        onConfirm: () =>
                          removeEpisode.mutate({
                            tmdbId: mediaData.tmdbId,
                            seasonNumber: episodeItem.seasonNumber,
                            episodeNumber: episodeItem.episodeNumber,
                          }),
                      },
                    },
                  ]),
              {
                actionType: "episodes-through",
                actionText: (
                  <p className="flex items-center gap-3 hover:text-branding font-content tracking-wide">
                    <span className="flex w-5 shrink-0 justify-center">
                      <FaCheck size={16} />
                    </span>
                    <span>Watched until here</span>
                  </p>
                ),
                confirmation: {
                  title: "Mark all episodes until here as watched?",
                  message: `Are you sure you want to mark all episodes until ${mediaData.title} Season ${episodeItem.seasonNumber} Episode ${episodeItem.episodeNumber} as watched?`,
                  action: "add",
                  onConfirm: (dateInfo) =>
                    addEpisodesThrough.mutate({
                      tmdbId: mediaData.tmdbId,
                      seasonNumber: episodeItem.seasonNumber,
                      episodeNumber: episodeItem.episodeNumber,
                      dateInfo,
                    }),
                },
              },
              {
                actionType: "episode-history",
                actionText: (
                  <p className="flex items-center gap-3 hover:text-branding font-content tracking-wide">
                    <span className="flex w-5 shrink-0 justify-center">
                      <FaHistory size={16} />
                    </span>
                    <span>Watch History</span>
                  </p>
                ),
                handleClick: () =>
                  setHistorySidebarTarget({
                    historyItemId,
                    episodeId: episodeItem.tmdbId,
                    tmdbId: mediaData.tmdbId,
                    type: "episode",
                    title: `${mediaData.title} Season ${episodeItem.seasonNumber} Episode ${episodeItem.episodeNumber}`,
                  }),
              },
            ]}
          />
        </div>
      </div>
      <div className="flex justify-between items-center min-w-0">
        <Link
          state={{ scrollToTop: true }}
          to={`/${mediaData.type}/${generateSlug(mediaData.title, mediaData.tmdbId)}/season/${episodeItem.seasonNumber}/episode/${episodeItem.episodeNumber}`}
        >
          <div className="flex justify-between items-center">
            <div className="flex flex-col text-[.93rem]">
              <p className="text-content font-heading font-bold font-offset truncate text-lg">
                {episodeItem.episodeNumber}. {episodeItem.title}
              </p>
              <p className="text-muted font-content font-offset truncate text-md -mt-1">
                {convertDate(episodeItem.airDate)}
              </p>
            </div>
          </div>
        </Link>
        <div className=" w-full max-w-[40px]">
          {waitingForConfirmation && (
            <ConfirmDialogModal
              title={dialogOption.title}
              message={dialogOption.message}
              action={dialogOption.action}
              closeModal={() => setWaitingForConfirmation(false)}
              onConfirm={(dateInfo) =>
                addEpisode.mutate({
                  tmdbId: mediaData.tmdbId,
                  seasonNumber: episodeItem.seasonNumber,
                  episodeNumber: episodeItem.episodeNumber,
                  dateInfo,
                })
              }
            />
          )}
          <MediaActionButton
            disabled={isPending}
            mutatePending={addEpisode.isPending}
            onClickFunc={() => setWaitingForConfirmation(true)}
          >
            <FaCheck
              size={22}
              className={`${isWatched ? "fill-branding" : "fill-white"}`}
            />
          </MediaActionButton>
        </div>
      </div>
    </div>
  );
}
