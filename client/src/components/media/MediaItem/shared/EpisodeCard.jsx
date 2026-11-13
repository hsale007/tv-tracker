import { Link } from "react-router";
import MediaPoster from "../../shared/MediaPoster";
import { convertDate, timeConverter } from "../../../../utils/converters";
import ConfirmDialogModal from "../../../shared/ConfirmDialogModal";
import MediaActionButton from "../../shared/MediaActionButton";
import { FaCheck } from "react-icons/fa";
import {
  useAddEpisodeToHistory,
  useIsEpisodePending,
} from "../../../../hooks/useToggleHistory";
import { useState } from "react";
import { generateSlug } from "../../../../utils/generateSlug";
import { useGetWatchedEpisodes } from "../../../../hooks/useUserHistory";

export default function EpisodeCard({
  mediaData,
  episodeItem,
  historyItemId,
  isUnblurred,
  setIsUnblurred,
  hideSpoilers,
}) {
  const addEpisode = useAddEpisodeToHistory();
  const [waitingForConfirmation, setWaitingForConfirmation] = useState(false);
  const watchedEpisodes = useGetWatchedEpisodes(
    mediaData.type,
    mediaData.tmdbId,
    historyItemId,
  );

  let watchedEpisodesSet;

  if (!watchedEpisodes.isLoading && watchedEpisodes.data)
    watchedEpisodesSet = new Set(watchedEpisodes.data.data.watchedEpisodes);

  const isPending = useIsEpisodePending(
    mediaData.tmdbId,
    episodeItem.episodeNumber,
    episodeItem.seasonNumber,
  );

  return (
    <div className="flex flex-col gap-2 min-w-0 snap-start">
      <Link
        state={{ scrollToTop: true }}
        to={`/${mediaData.type}/${generateSlug(mediaData.title, mediaData.tmdbId)}/season/${episodeItem.seasonNumber}/episode/${episodeItem.episodeNumber}`}
      >
        <div className="relative overflow-hidden">
          <MediaPoster
            posterUrl={episodeItem.stillPath}
            id={episodeItem.tmdbId}
            type="episodeCard"
            isUnblurred={isUnblurred(episodeItem.tmdbId)}
            setIsUnblurred={setIsUnblurred}
            hideSpoilers={
              hideSpoilers && !watchedEpisodesSet?.has(episodeItem.tmdbId)
            }
          />
          <p className="absolute bottom-0 ml-1 mb-1 bg-background rounded-xl px-2 py-1 font-content text-content truncate text-[0.7rem] -mt-1">
            {timeConverter(episodeItem.runtime)}
          </p>
        </div>
      </Link>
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
              title={"Mark episode as watched?"}
              message={`Are you sure you want to mark ${mediaData.title} Season ${episodeItem.seasonNumber} Episode ${episodeItem.episodeNumber} as watched?`}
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
              className={`${watchedEpisodesSet?.has(episodeItem.tmdbId) ? "fill-branding" : "fill-white"}`}
            />
          </MediaActionButton>
        </div>
      </div>
    </div>
  );
}
