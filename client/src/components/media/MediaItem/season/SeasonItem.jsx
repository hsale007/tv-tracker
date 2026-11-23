import { useState } from "react";
import useIsUnblurred from "../../../../hooks/useIsUnblurred";
import {
  getEpisodeRuntimeMap,
  getSeasonWatches,
  getUniqueWatchedEpisodesCount,
} from "../../../history/historyHelpers";
import { useGetHistoryItem } from "../../../../hooks/useUserHistory";
import CastList from "../shared/CastList";
import ShowInfo from "../show/ShowInfo";
import ShowDetails from "../show/ShowDetails";
import EpisodeListRow from "../shared/EpisodeListRow";
import MediaPoster from "../../shared/MediaPoster";
import MediaContainer from "../shared/MediaContainer";
import MediaItemContainer from "../shared/MediaItemContainer";
import LoadingSpinnerPage from "../../../../pages/LoadingSpinnerPage";
import HistorySidebar from "../../../history/HistorySidebar";
import ShowProgressBar from "../../../history/ShowProgressBar";
import SeasonInfo from "./SeasonInfo";
import SeasonDetails from "./SeasonDetails";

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

  const posterUrl =
    seasonData && seasonData.posterPath
      ? seasonData.posterPath
      : mediaData.posterPath;

  const seasonEpisodeList = seasonData.episodes;
  const seasonEpisodeRuntimeMap = getEpisodeRuntimeMap(seasonEpisodeList);
  const hideSpoilers = userSettings?.spoilerSettings.hideEpisodeImage;

  const watchItems = mediaHistory?.data?.data?.historyItem?.watchItems;
  const seasonWatchedItems = getSeasonWatches(watchItems, seasonNumber);
  const uniqueWatchedEpisodesCount =
    getUniqueWatchedEpisodesCount(seasonWatchedItems);

  return (
    <MediaItemContainer>
      <HistorySidebar
        historySidebarTarget={historySidebarTarget}
        setHistorySidebarTarget={setHistorySidebarTarget}
        episodeRuntimeMap={seasonEpisodeRuntimeMap}
      />
      <MediaContainer>
        <MediaPoster
          posterUrl={posterUrl}
          title={mediaData.title}
          id={mediaData.id}
          type={"show"}
        >
          {watchItems &&
            uniqueWatchedEpisodesCount > 0 &&
            seasonEpisodeRuntimeMap.size > 0 && (
              <ShowProgressBar
                watchEpisodesCount={uniqueWatchedEpisodesCount}
                totalEpisodesCount={seasonEpisodeRuntimeMap.size}
              />
            )}
        </MediaPoster>
        <SeasonInfo
          mediaData={mediaData}
          seasonData={seasonData}
          slug={slug}
          setHistorySidebarTarget={setHistorySidebarTarget}
          historyItemId={historyItemId}
        />
        <SeasonDetails mediaData={mediaData} seasonData={seasonData} />
      </MediaContainer>
      <CastList cast={mediaData.cast} slug={slug} />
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
    </MediaItemContainer>
  );
}
