import { useState } from "react";
import useIsUnblurred from "../../../../hooks/useIsUnblurred";
import {
  getAiredEpisodes,
  getEpisodeRuntimeMap,
  getHistoryState,
  getSeasonWatches,
  getUniqueWatchedEpisodesSet,
} from "../../../history/historyHelpers";
import { useGetHistoryItem } from "../../../../hooks/history/useGetHistory";
import CastList from "../shared/CastList";
import EpisodeListRow from "../shared/EpisodeListRow";
import MediaPoster from "../../shared/MediaPoster";
import LoadingSpinnerPage from "../../../../pages/LoadingSpinnerPage";
import HistorySidebar from "../../../history/HistorySidebar";
import ShowProgressBar from "../../../history/ShowProgressBar";
import SeasonInfo from "./SeasonInfo";
import SeasonDetails from "./SeasonDetails";
import MediaItemLayout from "../MediaItemLayout";

export default function SeasonItem({
  seasonNumber,
  mediaData,
  historyItemId,
  slug,
  userSettings,
}) {
  const [historySidebarTarget, setHistorySidebarTarget] = useState(null);
  const { toggleBlur, isUnblurred } = useIsUnblurred();
  const mediaHistory = useGetHistoryItem(historyItemId);
  const seasonData = mediaData.seasons?.find(
    (season) => season.seasonNumber === parseInt(seasonNumber),
  );

  if (seasonNumber && !seasonData)
    return <Navigate to={`/show/${slug}`} replace />;

  if (mediaHistory.isLoading) return <LoadingSpinnerPage />;
  console.log({ mediaHistory });

  const hideSpoilers = userSettings?.spoilerSettings.hideEpisodeImage;

  const historyItem = mediaHistory.data?.data?.historyItem;
  const watchItems = historyItem?.watchItems;
  const showProgress = historyItem?.showProgress;

  const seasonWatchedItems = getSeasonWatches(watchItems, seasonNumber);
  const uniqueWatchedEpisodesSet =
    getUniqueWatchedEpisodesSet(seasonWatchedItems);
  const uniqueWatchedEpisodesCount = uniqueWatchedEpisodesSet.size;
  const seasonEpisodeList = seasonData.episodes;
  const airedEpisodes = getAiredEpisodes(seasonEpisodeList);
  const seasonEpisodeRuntimeMap = getEpisodeRuntimeMap(airedEpisodes);

  const historyState = getHistoryState({
    isWatched: seasonWatchedItems.length > 0,
    airedEpisodesCount: airedEpisodes.length,
    watchedEpisodesCount: uniqueWatchedEpisodesCount,
    totalEpisodesCount: seasonEpisodeList.length,
    mediaStatus:
      airedEpisodes.length === seasonEpisodeList.length
        ? "completed"
        : "returning",
    releaseDate: seasonData.airDate || mediaData.releaseDate,
  });

  return (
    <MediaItemLayout
      historySidebar={
        <HistorySidebar
          historySidebarTarget={historySidebarTarget}
          setHistorySidebarTarget={setHistorySidebarTarget}
          episodeRuntimeMap={seasonEpisodeRuntimeMap}
          watchEvents={seasonWatchedItems}
          displayTitle={`${mediaData.title} Season ${seasonNumber}`}
        />
      }
      poster={
        <MediaPoster
          posterUrl={seasonData.posterPath ?? mediaData.posterPath}
          title={mediaData.title}
          id={mediaData.id}
          type={"show"}
        >
          {watchItems &&
            uniqueWatchedEpisodesCount > 0 &&
            seasonEpisodeRuntimeMap.size > 0 && (
              <ShowProgressBar
                watchEpisodesCount={uniqueWatchedEpisodesCount}
                airedEpisodesCount={seasonEpisodeRuntimeMap.size}
                isCompleted={historyState.isCompleted}
                isCaughtUp={historyState.isCaughtUp}
              />
            )}
        </MediaPoster>
      }
      info={
        <SeasonInfo
          mediaData={mediaData}
          seasonData={seasonData}
          setHistorySidebarTarget={setHistorySidebarTarget}
          historyItemId={historyItemId}
          showProgress
          historyState={historyState}
          slug={slug}
        />
      }
      details={<SeasonDetails mediaData={mediaData} seasonData={seasonData} />}
      secondaryContent={<CastList cast={mediaData.cast} slug={slug} />}
      episodes={
        <EpisodeListRow
          mediaData={mediaData}
          slug={slug}
          seasonNumber={seasonNumber}
          isUnblurred={(episodeId) => isUnblurred(episodeId)}
          hideSpoilers={hideSpoilers}
          setIsUnblurred={(episodeId) => toggleBlur(episodeId)}
          historyItemId={historyItemId}
          setHistorySidebarTarget={setHistorySidebarTarget}
          watchedEpisodesSet={getUniqueWatchedEpisodesSet(watchItems)}
          showProgress={showProgress}
        />
      }
    />
  );
}
