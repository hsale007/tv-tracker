import { useState } from "react";
import Sidebar from "../shared/Sidebar";
import {
  useGetEpisodeWatches,
  useGetHistoryItem,
  useGetWatchedEpisodes,
} from "../../hooks/useUserHistory";
import { MdOutlineDelete } from "react-icons/md";
import { getFinalDateForHistorySidebar } from "../../utils/converters";
import { useRemoveEpisodeWatchEvent } from "../../hooks/useToggleHistory";
import ConfirmDialogModal from "../shared/ConfirmDialogModal";
import ShowStats from "./ShowStats";
import MovieStats from "./MovieStats";
import EpisodeStats from "./EpisodeStats";

export default function HistorySidebar({
  historySidebarTarget,
  setHistorySidebarTarget,
  episodeRuntimeMap,
  movieRuntime,
}) {
  const type = historySidebarTarget?.type;

  console.log(historySidebarTarget);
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
  const watchedEpisodes = useGetWatchedEpisodes(
    isShow ? historySidebarTarget?.historyItemId : undefined,
  );

  const removeEpisodeWatch = useRemoveEpisodeWatchEvent();

  const watchEvents = isEpisode
    ? episodeHistory.data?.data?.watchItems
    : mediaHistory?.data?.data?.historyItem?.watchItems;

  return (
    <>
      <Sidebar
        isOpen={historySidebarTarget !== null}
        onClose={() => setHistorySidebarTarget(null)}
        side="right"
        title={historySidebarTarget?.title}
        stickyContent={
          historySidebarTarget !== null &&
          watchEvents &&
          ((isShow && (
            <ShowStats
              watchEvents={watchEvents}
              episodeRuntimeMap={episodeRuntimeMap}
              watchedEpisodes={watchedEpisodes.data?.data?.watchedEpisodes}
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
            )))
        }
      >
        <>
          {watchEvents &&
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
                      } else historySidebarTarget.handleClick();
                    }}
                  >
                    <MdOutlineDelete
                      size={28}
                      className="fill-[#ef3340]/80 "
                    ></MdOutlineDelete>
                  </button>
                </>
              </div>
            ))}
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
