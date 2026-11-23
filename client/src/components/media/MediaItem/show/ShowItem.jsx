import CastList from "../shared/CastList";
import ShowInfo from "./ShowInfo";
import ShowDetails from "./ShowDetails";
import EpisodeListRow from "../shared/EpisodeListRow";
import { Navigate } from "react-router";
import MediaPoster from "../../shared/MediaPoster";
import MediaContainer from "../shared/MediaContainer";
import useIsUnblurred from "../../../../hooks/useIsUnblurred";
import MediaItemContainer from "../shared/MediaItemContainer";
import LoadingSpinnerPage from "../../../../pages/LoadingSpinnerPage";
import { useState } from "react";
import HistorySidebar from "../../../history/HistorySidebar";
import ShowProgressBar from "../../../history/ShowProgressBar";
import { useGetHistoryItem } from "../../../../hooks/useUserHistory";
import { getUniqueWatchedEpisodesCount } from "../../../history/historyHelpers";

export default function ShowItem({
  mediaData,
  mediaLists,
  slug,
  userSettings,
  season,
}) {
  const [historySidebarTarget, setHistorySidebarTarget] = useState(null);
  const { toggleBlur, isUnblurred } = useIsUnblurred();
  const historyItemId = mediaLists?.["history"]?.id;

  const seasonData = mediaData.seasons?.find(
    ({ seasonNumber }) => seasonNumber === parseInt(season),
  );
  const hideSpoilers = userSettings?.spoilerSettings.hideEpisodeImage;

  if (season && !seasonData) return <Navigate to={`/show/${slug}`} replace />;

  const mediaHistory = useGetHistoryItem(historyItemId);

  if (mediaHistory.isLoading) return <LoadingSpinnerPage />;

  const posterUrl =
    seasonData && seasonData.posterPath
      ? seasonData.posterPath
      : mediaData.posterPath;

  const episodeRuntimeMap = new Map();

  (isNaN(season)
    ? mediaData.seasons
    : mediaData.seasons.filter(
        ({ seasonNumber }) => seasonNumber === parseInt(season),
      )
  )
    .flatMap((season) => season.episodes)
    .forEach((episode) =>
      episodeRuntimeMap.set(
        `${episode.seasonNumber}-${episode.episodeNumber}`,
        episode.runtime,
      ),
    );
  const watchItems = mediaHistory?.data?.data?.historyItem?.watchItems;
  const unqiueWatchedEpisodesCount = getUniqueWatchedEpisodesCount(watchItems);

  return (
    <MediaItemContainer>
      <HistorySidebar
        historySidebarTarget={historySidebarTarget}
        setHistorySidebarTarget={setHistorySidebarTarget}
        episodeRuntimeMap={episodeRuntimeMap}
      />
      <MediaContainer>
        <MediaPoster
          posterUrl={posterUrl}
          title={mediaData.title}
          id={mediaData.id}
          type={"show"}
        >
          {watchItems &&
            unqiueWatchedEpisodesCount > 0 &&
            episodeRuntimeMap.size > 0 && (
              <ShowProgressBar
                watchEpisodesCount={unqiueWatchedEpisodesCount}
                totalEpisodesCount={episodeRuntimeMap.size}
              />
            )}
        </MediaPoster>
        <ShowInfo
          mediaData={mediaData}
          mediaLists={mediaLists}
          seasonData={seasonData}
          slug={slug}
          setHistorySidebarTarget={setHistorySidebarTarget}
          historyItemId={historyItemId}
        />
        <ShowDetails mediaData={mediaData} seasonData={seasonData} />
      </MediaContainer>
      <CastList cast={mediaData.cast} slug={slug} />
      <EpisodeListRow
        mediaData={mediaData}
        slug={slug}
        season={seasonData?.seasonNumber}
        isUnblurred={(episodeId) => isUnblurred(episodeId)}
        hideSpoilers={hideSpoilers}
        setIsUnblurred={(episodeId) => toggleBlur(episodeId)}
        historyItemId={historyItemId}
        setHistorySidebarTarget={setHistorySidebarTarget}
      />
    </MediaItemContainer>
  );
}
