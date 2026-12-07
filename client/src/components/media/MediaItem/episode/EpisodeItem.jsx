import MediaPoster from "../../shared/MediaPoster";
import CastList from "../shared/CastList";
import EpisodeInfo from "./EpisodeInfo";
import EpisodeDetails from "./EpisodeDetails";
import EpisodeListRow from "../shared/EpisodeListRow";
import { Navigate } from "react-router";
import { generateSlug } from "../../../../utils/generateSlug";
import useIsUnblurred from "../../../../hooks/useIsUnblurred";
import { useGetHistoryItem } from "../../../../hooks/history/useGetHistory";
import MediaItemLayout from "../MediaItemLayout";
import LoadingSpinnerPage from "../../../../pages/LoadingSpinnerPage";
import { useState } from "react";
import HistorySidebar from "../../../history/HistorySidebar";
import { format } from "date-fns";
import { getUniqueWatchedEpisodesSet } from "../../../history/historyHelpers";
import { isMediaReleased } from "../../../../utils/mediaUtils";

export default function EpisodeItem({
  mediaData,
  seasonNumber,
  episodeNumber,
  userSettings,
  historyItemId,
}) {
  const { isUnblurred, toggleBlur } = useIsUnblurred();
  const [historySidebarTarget, setHistorySidebarTarget] = useState(null);
  const mediaHistory = useGetHistoryItem(historyItemId);

  if (mediaHistory.isLoading) return <LoadingSpinnerPage />;

  const slug = generateSlug(mediaData.title, mediaData.tmdbId);
  const currSeasonItems = mediaData.seasons.find(
    (season) => season.seasonNumber === parseInt(seasonNumber),
  );
  if (!currSeasonItems) return <Navigate to={`/show/${slug}`} replace />;
  const episodeData = currSeasonItems.episodes.find(
    (episode) => episode.episodeNumber === parseInt(episodeNumber),
  );

  if (!episodeNumber || !episodeData)
    return <Navigate to={`/show/${slug}/season/${season}`} replace />;

  if (mediaHistory.isLoading) return <LoadingSpinnerPage />;

  const historyItem = mediaHistory.data?.data?.historyItem;
  const showProgress = historyItem?.showProgress;
  const { nextEpisodeNumber, nextEpisodeSeasonNumber, caughtUp } =
    showProgress || {};
  const watchItems = historyItem?.watchItems ?? [];
  const episodeWatches = watchItems.filter(
    (watchItem) =>
      watchItem.seasonNumber === seasonNumber &&
      watchItem.episodeNumber === episodeNumber,
  );
  const historyState = {
    isWatched: episodeWatches.length > 0,
    isReleased: isMediaReleased(episodeData.airDate),
    isWatchedUntilHere:
      caughtUp === true ||
      nextEpisodeSeasonNumber > seasonNumber ||
      (nextEpisodeSeasonNumber === seasonNumber &&
        nextEpisodeNumber > episodeNumber),
  };

  const uniqueWatchedEpisodesSet = getUniqueWatchedEpisodesSet(watchItems);
  const hideSpoilers = userSettings?.spoilerSettings.hideEpisodeImage;
  const hideOverview = userSettings?.spoilerSettings.hideEpisodeOverview;

  const isWatched = episodeWatches.length > 0;

  return (
    <MediaItemLayout
      historySidebar={
        <HistorySidebar
          historySidebarTarget={historySidebarTarget}
          setHistorySidebarTarget={setHistorySidebarTarget}
          watchItems={episodeWatches}
          episodeRuntime={episodeData.runtime}
        />
      }
      poster={
        <div className="my-auto">
          <MediaPoster
            posterUrl={episodeData.stillPath}
            id={episodeData.tmdbId}
            type={"episode"}
            isUnblurred={isUnblurred(episodeData.tmdbId)}
            hideSpoilers={hideSpoilers && !isWatched}
            setIsUnblurred={(episodeId) => toggleBlur(episodeId)}
          />
        </div>
      }
      info={
        <EpisodeInfo
          episodeData={episodeData}
          slug={slug}
          mediaData={mediaData}
          hideOverview={hideOverview && !isWatched}
          historyItemId={historyItemId}
          setHistorySidebarTarget={setHistorySidebarTarget}
          historyState={historyState}
        />
      }
      details={
        <EpisodeDetails mediaData={mediaData} episodeData={episodeData} />
      }
      secondaryContent={
        <CastList
          cast={[...mediaData.cast, ...episodeData.guestStars]}
          slug={`${mediaData.tmdbId}-${episodeData.tmdbId}`}
        />
      }
      episodes={
        <EpisodeListRow
          mediaData={mediaData}
          seasonNumber={seasonNumber}
          episodeNumber={episodeNumber}
          slug={slug}
          hideSpoilers={hideSpoilers}
          isUnblurred={(episodeId) => isUnblurred(episodeId)}
          setIsUnblurred={(episodeId) => toggleBlur(episodeId)}
          watchedEpisodesSet={uniqueWatchedEpisodesSet}
          setHistorySidebarTarget={setHistorySidebarTarget}
          showProgress={showProgress}
        />
      }
    />
  );
}
