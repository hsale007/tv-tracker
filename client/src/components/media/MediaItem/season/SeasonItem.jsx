import { useState } from "react";
import useIsUnblurred from "../../../../hooks/useIsUnblurred";
import {
  getAiredEpisodes,
  getEpisodeRuntimeMap,
  getSeasonWatches,
  getUniqueWatchedEpisodesCount,
  getWatchStatus,
} from "../../../history/historyHelpers";
import { useGetHistoryItem } from "../../../../hooks/useUserHistory";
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

  const seasonEpisodeList = seasonData.episodes;
  const airedEpisodes = getAiredEpisodes(seasonEpisodeList);
  const seasonEpisodeRuntimeMap = getEpisodeRuntimeMap(airedEpisodes);
  console.log(airedEpisodes);
  const hideSpoilers = userSettings?.spoilerSettings.hideEpisodeImage;

  const watchItems = mediaHistory?.data?.data?.historyItem?.watchItems;
  const seasonWatchedItems = getSeasonWatches(watchItems, seasonNumber);
  const uniqueWatchedEpisodesCount =
    getUniqueWatchedEpisodesCount(seasonWatchedItems);
  console.log(seasonData);
  const { isCompleted, isCaughtUp } = getWatchStatus({
    airedEpisodesCount: airedEpisodes.length,
    watchedEpisodesCount: uniqueWatchedEpisodesCount,
    totalEpisodesCount: seasonEpisodeList.length,
    status:
      airedEpisodes.length === seasonEpisodeList.length
        ? "completed"
        : "returning",
  });

  return (
    <MediaItemLayout
      historySidebar={
        <HistorySidebar
          historySidebarTarget={historySidebarTarget}
          setHistorySidebarTarget={setHistorySidebarTarget}
          episodeRuntimeMap={seasonEpisodeRuntimeMap}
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
                isCompleted={isCompleted}
                isCaughtUp={isCaughtUp}
              />
            )}
        </MediaPoster>
      }
      info={
        <SeasonInfo
          mediaData={mediaData}
          seasonData={seasonData}
          slug={slug}
          setHistorySidebarTarget={setHistorySidebarTarget}
          historyItemId={historyItemId}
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
        />
      }
    />
  );
}
