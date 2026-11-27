import { useState } from "react";
import Sidebar from "../shared/Sidebar";
import {
  useGetEpisodeWatches,
  useGetHistoryItem,
  useGetWatchedEpisodes,
  useGetWatchedEpisodesForSeason,
} from "../../hooks/useUserHistory";
import { MdOutlineDelete } from "react-icons/md";
import { getFinalDateForHistorySidebar } from "../../utils/converters";
import ConfirmDialogModal from "../shared/ConfirmDialogModal";
import ShowStats from "./ShowStats";
import MovieStats from "./MovieStats";
import EpisodeStats from "./EpisodeStats";
import SeasonStats from "./SeasonStats";

export default function HistorySidebar({
  historySidebarTarget,
  setHistorySidebarTarget,
  episodeRuntimeMap,
  movieRuntime,
  displayTitle,
}) {
  const type = historySidebarTarget?.type;

  const [pendingConfirmation, setPendingConfirmation] = useState(null);
  const isShow = type === "show";
  const isMovie = type === "movie";
  const isSeason = type === "season";
  const isEpisode = type === "episode";
  const mediaHistory = useGetHistoryItem(
    isShow || isMovie ? historySidebarTarget?.historyItemId : undefined,
  );
  const episodeHistory = useGetEpisodeWatches(
    isEpisode ? historySidebarTarget?.episodeId : undefined,
  );
  const seasonHistory = useGetWatchedEpisodesForSeason(
    isSeason ? historySidebarTarget?.historyItemId : undefined,
    historySidebarTarget?.seasonNumber,
  );

  let watchEvents;

  if (isEpisode) watchEvents = episodeHistory.data?.data?.watchItems;
  else if (isShow || isMovie)
    watchEvents = mediaHistory?.data?.data?.historyItem?.watchItems;
  else if (isSeason) watchEvents = seasonHistory?.data?.data?.watchItems;

  console.log({ mediaHistory, watchEvents });
  return (
    <>
      <Sidebar
        isOpen={historySidebarTarget !== null}
        onClose={() => setHistorySidebarTarget(null)}
        side="right"
        displayTitle={`${displayTitle} History Sidebar`}
        stickyContent={
          historySidebarTarget !== null &&
          watchEvents &&
          ((isShow && (
            <ShowStats
              watchEvents={watchEvents}
              episodeRuntimeMap={episodeRuntimeMap}
            />
          )) ||
            (isMovie && (
              <MovieStats
                movieRuntime={movieRuntime}
                watchEvents={watchEvents}
              />
            )) ||
            (isEpisode && (
              <EpisodeStats
                episodeRuntime={episodeRuntimeMap.get(
                  `${historySidebarTarget.seasonNumber}-${historySidebarTarget.episodeNumber}`,
                )}
                watchEvents={watchEvents}
              />
            )) ||
            (isSeason && (
              <SeasonStats
                watchEvents={watchEvents}
                episodeRuntimeMap={episodeRuntimeMap}
              />
            )))
        }
      >
        <>
          {watchEvents ? (
            watchEvents.map((watch) => (
              <div
                key={watch.id}
                className="flex items-center justify-between border-b-[0.5px] border-muted/80"
              >
                <>
                  <div className="flex flex-col py-4">
                    {historySidebarTarget.type !== "movie" && (
                      <p className="text-offset">
                        {`S${watch.seasonNumber}`} &middot;{" "}
                        {`E${watch.episodeNumber}`} - {`${watch.title}`}
                      </p>
                    )}
                    <p
                      className={`${historySidebarTarget.type === "movie" ? "text-offset" : "text-muted"}`}
                    >
                      {getFinalDateForHistorySidebar(watch.watchedAt)}
                    </p>
                  </div>
                  <button
                    className="cursor-pointer hover:opacity-80"
                    onClick={() => {
                      if (historySidebarTarget?.requiresConfirmation) {
                        setPendingConfirmation({
                          ...historySidebarTarget.confirmation,
                          watchItemId: watch.id,
                        });
                      } else historySidebarTarget?.handleClick();
                    }}
                  >
                    <MdOutlineDelete
                      size={28}
                      className="fill-[#ef3340]/80 "
                    ></MdOutlineDelete>
                  </button>
                </>
              </div>
            ))
          ) : (
            <div className="flex justify-center">
              <p className="text-offset italic">
                You have not watched "{displayTitle}" yet
              </p>
            </div>
          )}
        </>
      </Sidebar>
      {pendingConfirmation && (
        <ConfirmDialogModal
          closeModal={() => setPendingConfirmation(null)}
          title={pendingConfirmation.title}
          message={pendingConfirmation.message}
          action={pendingConfirmation.action}
          onConfirm={() => {
            pendingConfirmation.onConfirm({
              watchItemId: pendingConfirmation.watchItemId,
            });
            setPendingConfirmation(null);
          }}
        />
      )}
    </>
  );
}
