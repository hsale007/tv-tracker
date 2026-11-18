import { useState } from "react";
import Sidebar from "../shared/Sidebar";
import {
  useGetEpisodeWatches,
  useGetHistoryItem,
} from "../../hooks/useUserHistory";

export default function HistorySidebar({
  historySidebarTarget,
  setHistorySidebarTarget,
}) {
  const isMedia =
    historySidebarTarget?.type === "show" ||
    historySidebarTarget?.type === "movie";
  const isEpisode = historySidebarTarget?.type === "episode";
  const mediaHistory = useGetHistoryItem(
    isMedia ? historySidebarTarget?.historyItemId : undefined,
  );
  const episodeHistory = useGetEpisodeWatches(
    isEpisode ? historySidebarTarget?.episodeId : undefined,
  );
  if (mediaHistory.isLoading || episodeHistory.isLoading) return null;
  const watchEvents = isEpisode
    ? episodeHistory.data?.data?.watchItems
    : mediaHistory?.data?.data?.watchItems;

  return (
    <Sidebar
      isOpen={historySidebarTarget !== null}
      onClose={() => setHistorySidebarTarget(null)}
      side="right"
      title={historySidebarTarget?.title}
    >
      <div className="p-4 flex flex-col gap-2">
        {watchEvents &&
          watchEvents.map((watch) => (
            <div key={watch.id} className="flex flex-col">
              {(isEpisode || historySidebarTarget?.type === "show") && (
                <p className="text-offset">
                  {`S${watch.seasonNumber}`} &middot;{" "}
                  {`E${watch.episodeNumber}`} - {`${watch.title}`}
                </p>
              )}
              <span className="text-muted">{watch.watchedAt}</span>
            </div>
          ))}
      </div>
    </Sidebar>
  );
}
