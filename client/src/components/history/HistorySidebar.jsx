import { useState } from "react";
import Sidebar from "../shared/Sidebar";
import {
  useGetEpisodeWatches,
  useGetHistoryItem,
} from "../../hooks/useUserHistory";
import { MdOutlineDelete } from "react-icons/md";
import { getFinalDateForHistorySidebar } from "../../utils/converters";
import { useRemoveEpisodeWatchEvent } from "../../hooks/useToggleHistory";
import ConfirmDialogModal from "../shared/ConfirmDialogModal";

export default function HistorySidebar({
  historySidebarTarget,
  setHistorySidebarTarget,
}) {
  const [pendingConfirmation, setPendingConfirmation] = useState(null);
  console.log(historySidebarTarget);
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

  const removeEpisodeWatch = useRemoveEpisodeWatchEvent();

  const watchEvents = isEpisode
    ? episodeHistory.data?.data?.watchItems
    : mediaHistory?.data?.data?.historyItem?.watchItems;
  console.log(mediaHistory);
  console.log(watchEvents);

  return (
    <>
      <Sidebar
        isOpen={historySidebarTarget !== null}
        onClose={() => setHistorySidebarTarget(null)}
        side="right"
        title={historySidebarTarget?.title}
      >
        {watchEvents &&
          watchEvents.map((watch) => (
            <div
              key={watch.id}
              className="flex items-center justify-between border-b border-muted"
            >
              {(isEpisode || historySidebarTarget?.type === "show") && (
                <>
                  <div className="flex flex-col py-2">
                    <p className="text-offset">
                      {`S${watch.seasonNumber}`} &middot;{" "}
                      {`E${watch.episodeNumber}`} - {`${watch.title}`}
                    </p>
                    <p className="text-muted">
                      {getFinalDateForHistorySidebar(watch.watchedAt)}
                    </p>
                  </div>
                  <button
                    className="cursor-pointer hover:opacity-80"
                    onClick={() =>
                      setPendingConfirmation({
                        title: "Remove episode watch event?",
                        message:
                          "Are you sure you want to remove this watch event? This action can't be undone.",
                        action: "remove",
                        onConfirm: () => {
                          console.log(watch.id);
                          console.log(watchEvents);
                          removeEpisodeWatch.mutate({
                            watchItemId: watch.id,
                          });
                        },
                      })
                    }
                  >
                    <MdOutlineDelete
                      size={28}
                      className="fill-[#ef3340]/80 "
                    ></MdOutlineDelete>
                  </button>
                </>
              )}
            </div>
          ))}
      </Sidebar>
      {pendingConfirmation && (
        <ConfirmDialogModal
          closeModal={() => setPendingConfirmation(null)}
          title={pendingConfirmation.title}
          message={pendingConfirmation.message}
          action={pendingConfirmation.action}
          onConfirm={() => {
            pendingConfirmation.onConfirm();
            setPendingConfirmation(null);
          }}
        />
      )}
    </>
  );
}
