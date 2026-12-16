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
import { useMediaItem } from "../../hooks/useDiscover";
import { getAiredEpisodes, getEpisodeRuntimeMap } from "./historyHelpers";
import { useHistorySidebar } from "../../contexts/HistorySidebarContext";

export default function HistorySidebar() {
  const { historySidebarTarget, setHistorySidebarTarget } = useHistorySidebar();
  const type = historySidebarTarget?.type;
  const [pendingConfirmation, setPendingConfirmation] = useState(null);
  const isShow = type === "show";
  const isMovie = type === "movie";
  const isSeason = type === "season";
  const isEpisode = type === "episode";

  const mediaHistory = useGetHistoryItem(historySidebarTarget?.historyItemId);

  const { data: mediaData } = useMediaItem(
    isMovie ? "movie" : "show",
    historySidebarTarget?.tmdbId,
  );

  const historyItem = mediaHistory.data?.data?.historyItem;
  const watchItems = historyItem?.watchItems;
  const episodeList = isShow
    ? mediaData?.data.seasons?.flatMap((season) => season.episodes)
    : isSeason
      ? mediaData?.data.seasons.find(
          (season) =>
            season.seasonNumber === historySidebarTarget?.seasonNumber,
        )?.episodes
      : isEpisode
        ? mediaData?.data.seasons
            .find(
              (season) =>
                season.seasonNumber === historySidebarTarget?.seasonNumber,
            )
            ?.episodes.filter(
              (episode) =>
                episode.episodeNumber === historySidebarTarget?.episodeNumber,
            )
        : [];

  const airedEpisodes = getAiredEpisodes(episodeList ?? []);
  const episodeRuntimeMap = getEpisodeRuntimeMap(airedEpisodes ?? []);
  const sidebarWatchItems =
    historySidebarTarget?.type === "episode"
      ? watchItems?.filter(
          (watchItem) => watchItem.episodeId === historySidebarTarget.episodeId,
        )
      : historySidebarTarget?.type === "season"
        ? watchItems?.filter(
            (watchItem) =>
              watchItem.seasonNumber === historySidebarTarget.seasonNumber,
          )
        : watchItems;

  console.log({ historyItem, mediaData });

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
          sidebarWatchItems &&
          sidebarWatchItems.length !== 0 &&
          ((isShow && (
            <ShowStats
              watchItems={sidebarWatchItems}
              episodeRuntimeMap={episodeRuntimeMap}
            />
          )) ||
            (isMovie && (
              <MovieStats
                movieRuntime={mediaData?.data?.item?.runtime}
                watchItems={sidebarWatchItems}
              />
            )) ||
            (isEpisode && (
              <EpisodeStats
                episodeRuntime={episodeRuntimeMap.get(
                  `${historySidebarTarget.seasonNumber}-${historySidebarTarget.episodeNumber}`,
                )}
                watchItems={sidebarWatchItems}
              />
            )) ||
            (isSeason && (
              <SeasonStats
                watchItems={sidebarWatchItems}
                episodeRuntimeMap={episodeRuntimeMap}
              />
            )))
        }
      >
        <>
          {sidebarWatchItems && sidebarWatchItems.length !== 0 ? (
            sidebarWatchItems.map((watch) => (
              <div
                key={watch.id}
                className="flex items-center justify-between border-b-[0.5px] border-muted/80"
              >
                <>
                  <div className="flex flex-col py-4 ">
                    {!isMovie && (
                      <p className="text-content text-sm lg:text-base">
                        {`S${watch.seasonNumber}`} &middot;{" "}
                        {`E${watch.episodeNumber}`} - {`${watch.title}`}
                      </p>
                    )}
                    <p
                      className={`text-xs lg:text-[14px] ${isMovie ? "text-content" : "text-muted"}`}
                    >
                      {getFinalDateForHistorySidebar(watch.watchedAt)}
                    </p>
                  </div>
                  <button
                    className="cursor-pointer hover:opacity-80"
                    onClick={() => {
                      console.log("in here", historySidebarTarget);
                      if (historySidebarTarget?.requiresConfirmation) {
                        setPendingConfirmation({
                          ...historySidebarTarget.confirmation,
                          watchItemId: watch.id,
                        });
                      } else historySidebarTarget?.handleClick();
                    }}
                  >
                    <MdOutlineDelete className=" text-btn-danger size-4 lg:size-6 hover:opacity-70 transition"></MdOutlineDelete>
                  </button>
                </>
              </div>
            ))
          ) : (
            <div className="flex justify-center">
              <p className="text-overlay-content">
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
          isOpen={pendingConfirmation !== null}
        />
      )}
    </>
  );
}
