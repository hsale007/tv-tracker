import CastList from "../shared/CastList";
import ShowInfo from "./ShowInfo";
import ShowDetails from "./ShowDetails";
import EpisodeListRow from "../shared/EpisodeListRow";
import MediaPoster from "../../shared/MediaPoster";
import useIsUnblurred from "../../../../hooks/useIsUnblurred";
import { useState } from "react";
import HistorySidebar from "../../../history/HistorySidebar";
import ShowProgressBar from "../../../history/ShowProgressBar";
import { useGetHistoryItem } from "../../../../hooks/history/useGetHistory";
import {
  getAiredEpisodes,
  getEpisodeRuntimeMap,
  getHistoryState,
  getUniqueWatchedEpisodesSet,
} from "../../../history/historyHelpers";
import MediaItemLayout from "../MediaItemLayout";
import LoadingSpinnerPage from "../../../../pages/LoadingSpinnerPage";

export default function ShowItem({
  mediaData,
  mediaLists,
  slug,
  userSettings,
}) {
  const [historySidebarTarget, setHistorySidebarTarget] = useState(null);
  const { toggleBlur, isUnblurred } = useIsUnblurred();
  const historyItemId = mediaLists["history"].id;

  const hideSpoilers = userSettings?.spoilerSettings.hideEpisodeImage;

  const mediaHistory = useGetHistoryItem(historyItemId);

  if (mediaHistory.isLoading) return <LoadingSpinnerPage />;
  console.log({ mediaHistory });

  const historyItem = mediaHistory.data?.data?.historyItem;
  const watchItems = historyItem?.watchItems;
  const showProgress = historyItem?.showProgress;
  const showStatus = historyItem?.media?.status;
  const episodeList = mediaData.seasons?.flatMap((season) => season.episodes);

  const airedEpisodes = getAiredEpisodes(episodeList);
  const episodeRuntimeMap = getEpisodeRuntimeMap(airedEpisodes);
  const uniqueWatchedEpisodesSet = getUniqueWatchedEpisodesSet(watchItems);
  const uniqueWatchedEpisodesCount = uniqueWatchedEpisodesSet.size;

  const historyState = getHistoryState({
    isWatched: mediaLists["history"].isInHistory,
    airedEpisodesCount: airedEpisodes.length,
    watchedEpisodesCount: uniqueWatchedEpisodesCount,
    totalEpisodesCount: episodeList.length,
    mediaStatus: showStatus,
    releaseDate: mediaData.releaseDate,
  });

  const sidebarWatchItems =
    historySidebarTarget?.type === "episode"
      ? watchItems.filter(
          (watchItem) => watchItem.episodeId === historySidebarTarget.episodeId,
        )
      : watchItems;

  return (
    <MediaItemLayout
      historySidebar={
        <HistorySidebar
          historySidebarTarget={historySidebarTarget}
          setHistorySidebarTarget={setHistorySidebarTarget}
          episodeRuntimeMap={episodeRuntimeMap}
          watchItems={sidebarWatchItems}
        />
      }
      poster={
        <MediaPoster
          posterUrl={mediaData.posterPath}
          title={mediaData.title}
          id={mediaData.id}
          type={"show"}
        >
          {watchItems &&
            uniqueWatchedEpisodesCount > 0 &&
            episodeRuntimeMap.size > 0 && (
              <ShowProgressBar
                watchEpisodesCount={uniqueWatchedEpisodesCount}
                airedEpisodesCount={episodeRuntimeMap.size}
                isCompleted={historyState.isCompleted}
                isCaughtUp={historyState.isCaughtUp}
              />
            )}
        </MediaPoster>
      }
      info={
        <ShowInfo
          mediaData={mediaData}
          mediaLists={mediaLists}
          setHistorySidebarTarget={setHistorySidebarTarget}
          historyItemId={historyItemId}
          historyState={historyState}
          showProgress={showProgress}
        />
      }
      details={<ShowDetails mediaData={mediaData} />}
      secondaryContent={<CastList cast={mediaData.cast} slug={slug} />}
      episodes={
        <EpisodeListRow
          mediaData={mediaData}
          slug={slug}
          isUnblurred={(episodeId) => isUnblurred(episodeId)}
          hideSpoilers={hideSpoilers}
          setIsUnblurred={(episodeId) => toggleBlur(episodeId)}
          historyItemId={historyItemId}
          setHistorySidebarTarget={setHistorySidebarTarget}
          showProgress={showProgress}
          watchedEpisodesSet={uniqueWatchedEpisodesSet}
        />
      }
    ></MediaItemLayout>
  );
}
