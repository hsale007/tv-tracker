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
  console.log(historySidebarTarget);
  // const mediaHistory = useGetHistoryItem(historySidebarTarget?.historyItemId);
  const episodeHistory = useGetEpisodeWatches(historySidebarTarget?.episodeId);
  if (episodeHistory.isLoading) return null;
  console.log(episodeHistory);
  console.log(episodeHistory.data);
  const watchEvents = episodeHistory.data?.data.watchItems;
  return (
    <Sidebar
      isOpen={historySidebarTarget !== null}
      onClose={() => setHistorySidebarTarget(null)}
      side="right"
      title={historySidebarTarget?.title}
    >
      {watchEvents.map((watch) => (
        <div key={watch.id}>
          <span>{watch.watchedAt}</span>
        </div>
      ))}
    </Sidebar>
  );
}
