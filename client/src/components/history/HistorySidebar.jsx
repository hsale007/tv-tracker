import { useState } from "react";
import Sidebar from "../shared/Sidebar";
import { MdOutlineDelete } from "react-icons/md";
import { getFinalDateForHistorySidebar } from "../../utils/converters";
import ShowStats from "./ShowStats";
import MovieStats from "./MovieStats";
import EpisodeStats from "./EpisodeStats";
import SeasonStats from "./SeasonStats";
import HistoryConfirmDialog from "./HistoryConfirmDialog";
import { useGetHistoryItem } from "../../hooks/history/useGetHistory";

export default function HistorySidebar({
  historySidebarTarget,
  setHistorySidebarTarget,
  watchItems,
  episodeRuntimeMap,
  episodeRuntime,
  movieRuntime,
}) {
  console.log({ historySidebarTarget });
  const type = historySidebarTarget?.type;
  const [pendingConfirmation, setPendingConfirmation] = useState(null);
  const isShow = type === "show";
  const isMovie = type === "movie";
  const isSeason = type === "season";
  const isEpisode = type === "episode";

  const mediaHistory = useGetHistoryItem(historySidebarTarget?.historyItemId);

  return (
    <>
      <Sidebar
        isOpen={historySidebarTarget != null}
        onClose={() => setHistorySidebarTarget(null)}
        side="right"
        displayTitle={`${type != null ? `${type.charAt(0).toUpperCase() + type.slice(1)} History` : "Watch History"}`}
        ariaLabel={`${historySidebarTarget?.displayTitle ? `${historySidebarTarget?.displayTitle} Watch History` : `Watch History`}`}
        stickyContent={
          historySidebarTarget !== null &&
          watchItems &&
          watchItems.length !== 0 &&
          ((isShow && (
            <ShowStats
              watchItems={watchItems}
              episodeRuntimeMap={episodeRuntimeMap}
            />
          )) ||
            (isMovie && (
              <MovieStats movieRuntime={movieRuntime} watchItems={watchItems} />
            )) ||
            (isEpisode && (
              <EpisodeStats
                episodeRuntime={
                  episodeRuntime ??
                  episodeRuntimeMap.get(
                    `${historySidebarTarget.seasonNumber}-${historySidebarTarget.episodeNumber}`,
                  )
                }
                watchItems={watchItems}
              />
            )) ||
            (isSeason && (
              <SeasonStats
                watchItems={watchItems}
                episodeRuntimeMap={episodeRuntimeMap}
              />
            )))
        }
      >
        <>
          {watchItems && watchItems.length !== 0 ? (
            watchItems.map((watch) => (
              <div
                key={watch.id}
                className="flex items-center justify-between border-b-[0.5px] border-muted/80"
              >
                <>
                  <div className="flex flex-col py-4">
                    {!isMovie && (
                      <p className="text-offset">
                        {`S${watch.seasonNumber}`} &middot;{" "}
                        {`E${watch.episodeNumber}`} - {`${watch.title}`}
                      </p>
                    )}
                    <p className={`${isMovie ? "text-offset" : "text-muted"}`}>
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
              <p className="text-offset">
                You have not watched{" "}
                <span className="italic font-medium">
                  {historySidebarTarget?.displayTitle}
                </span>{" "}
                yet
              </p>
            </div>
          )}
        </>
      </Sidebar>
      {pendingConfirmation && (
        <HistoryConfirmDialog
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
