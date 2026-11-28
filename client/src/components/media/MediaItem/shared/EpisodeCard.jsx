import { Link } from "react-router";
import MediaPoster from "../../shared/MediaPoster";
import { convertDate, timeConverter } from "../../../../utils/converters";
import ConfirmDialogModal from "../../../shared/ConfirmDialogModal";
import MediaActionButton from "../../shared/MediaActionButton";
import { FaCheck } from "react-icons/fa";
import {
  useAddEpisodeThroughToHistory,
  useAddEpisodeToHistory,
  useIsEpisodePending,
  useRemoveEpisodeFromHistory,
} from "../../../../hooks/useToggleHistory";
import { useState, useRef, useLayoutEffect } from "react";
import { generateSlug } from "../../../../utils/generateSlug";
import MoreOptionsDropdown from "../../../shared/MoreOptionsDropdown";
import { getEpisodeMoreOptions } from "../../../history/getMoreOptionsConfig";
import { useEpisodeHistoryActions } from "../../../../hooks/useHistoryActions";
import Tooltip from "../../../shared/Tooltip";

export default function EpisodeCard({
  mediaData,
  episodeItem,
  isUnblurred,
  setIsUnblurred,
  hideSpoilers,
  isWatched,
  setHistorySidebarTarget,
  historyItemId,
  nextEpisodeId,
}) {
  const [isTruncatedAndHovered, setIsTruncatedAndHovered] = useState(false);
  const cardTitleRef = useRef(null);

  const {
    handleAddEpisode,
    isAdding,
    handleRemoveEpisode,
    isRemoving,
    handleGetHistory,
  } = useEpisodeHistoryActions({
    tmdbId: mediaData.tmdbId,
    seasonNumber: episodeItem.seasonNumber,
    episodeNumber: episodeItem.episodeNumber,
    episodeId: episodeItem.tmdbId,
    setHistorySidebarTarget,
    historyItemId,
  });
  const addEpisodesThrough = useAddEpisodeThroughToHistory();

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
          onConfirm: handleAddEpisode,
        }
      : {
          title: "Remove episode from history?",
          message: `All watches of "${episodeItem.title}" will be remove. This action can't be undone.`,
          action: "remove",
          onConfirm: handleRemoveEpisode,
        },
    episodeThrough: {
      title: "Mark all episodes until here as watched?",
      message: `Are you sure you want to mark all episodes of ${mediaData.title} up to Season ${episodeItem.seasonNumber} Episode ${episodeItem.episodeNumber} as watched?`,
      action: "add",
    },
  };

  const dialogOption = confirmDialogOptions["episode"];

  function handleAddEpisodesThrough({ dateInfo }) {
    addEpisodesThrough.mutate({
      tmdbId: mediaData.tmdbId,
      seasonNumber: episodeItem.seasonNumber,
      episodeNumber: episodeItem.episodeNumber,
      dateInfo,
    });
  }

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
          <p className="absolute bottom-1 left-1 bg-background rounded-xl px-2 py-1 font-content text-content truncate text-[0.7rem]">
            {timeConverter(episodeItem.runtime)}
          </p>
          {episodeItem.tmdbId === nextEpisodeId && (
            <p className="absolute top-1 left-1 bg-background rounded-xl px-2 py-1 text-xs text-content font-medium tracking-wider truncate">
              Next Up
            </p>
          )}
        </Link>
        <div className="absolute top-1 right-2">
          <MoreOptionsDropdown
            options={getEpisodeMoreOptions({
              isWatched,
              onAdd: handleAddEpisode,
              onRemove: handleRemoveEpisode,
              onAddThrough: handleAddEpisodesThrough,
              onGetHistory: handleGetHistory,
              mediaData,
              episodeItem,
            })}
          />
        </div>
      </div>
      <div className="flex justify-between items-center">
        <div className="flex justify-between items-center min-w-0 flex-1">
          <Link
            className="flex flex-col text-[.93rem] min-w-0"
            state={{ scrollToTop: true }}
            to={`/${mediaData.type}/${generateSlug(mediaData.title, mediaData.tmdbId)}/season/${episodeItem.seasonNumber}/episode/${episodeItem.episodeNumber}`}
          >
            <p
              ref={cardTitleRef}
              onMouseEnter={(e) => {
                if (e.target.clientWidth < e.target.scrollWidth)
                  setIsTruncatedAndHovered(true);
              }}
              onMouseLeave={() => setIsTruncatedAndHovered(false)}
              className="text-content font-heading font-bold font-offset truncate text-lg"
            >
              {episodeItem.episodeNumber}. {episodeItem.title}
            </p>
            {isTruncatedAndHovered && (
              <Tooltip elem={cardTitleRef.current} label={episodeItem.title} />
            )}
            <p className="text-muted font-content font-offset truncate text-md -mt-1">
              {convertDate(episodeItem.airDate)}
            </p>
          </Link>
        </div>
        <div className="max-w-max shrink-0">
          <MediaActionButton
            mutatePending={isAdding || isRemoving}
            onClickFunc={() => setWaitingForConfirmation(true)}
          >
            <FaCheck
              size={20}
              className={`${isWatched ? "fill-branding" : "fill-white"}`}
            />
          </MediaActionButton>
        </div>
        {waitingForConfirmation && (
          <ConfirmDialogModal
            title={dialogOption.title}
            message={dialogOption.message}
            action={dialogOption.action}
            closeModal={() => setWaitingForConfirmation(false)}
            onConfirm={dialogOption.onConfirm}
          />
        )}
      </div>
    </div>
  );
}
