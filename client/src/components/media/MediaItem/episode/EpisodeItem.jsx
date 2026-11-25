import MediaPoster from "../../shared/MediaPoster";
import CastList from "../shared/CastList";
import EpisodeInfo from "./EpisodeInfo";
import EpisodeDetails from "./EpisodeDetails";
import EpisodeListRow from "../shared/EpisodeListRow";
import { Navigate } from "react-router";
import { generateSlug } from "../../../../utils/generateSlug";
import useIsUnblurred from "../../../../hooks/useIsUnblurred";
import { useGetHistoryItem } from "../../../../hooks/useUserHistory";
import MediaItemLayout from "../MediaItemLayout";
import LoadingSpinnerPage from "../../../../pages/LoadingSpinnerPage";
import { getEpisodeWatches } from "../../../history/historyHelpers";
import { useState } from "react";
import HistorySidebar from "../../../history/HistorySidebar";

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

  const slug = generateSlug(mediaData.title, mediaData.tmdbId);
  const currSeasonItems = mediaData.seasons.find(
    (season) => season.seasonNumber === parseInt(seasonNumber),
  );
  if (!currSeasonItems) return <Navigate to={`/show/${slug}`} replace />;
  const episodeData = currSeasonItems.episodes.find(
    (episode) => episode.episodeNumber === parseInt(episodeNumber),
  );
  console.log(episodeNumber, episodeData);
  if (!episodeNumber || !episodeData)
    return <Navigate to={`/show/${slug}/season/${season}`} replace />;

  if (mediaHistory.isLoading) return <LoadingSpinnerPage />;

  const hideSpoilers = userSettings?.spoilerSettings.hideEpisodeImage;
  const hideOverview = userSettings?.spoilerSettings.hideEpisodeOverview;

  console.log(episodeData);
  const watchItems = mediaHistory?.data?.data?.historyItem?.watchItems;
  const episodeWatches = getEpisodeWatches(watchItems, episodeData.tmdbId);
  const episodeList = mediaData.seasons?.flatMap((season) => season.episodes);

  const isWatched = episodeWatches.length > 0;
  console.log(watchItems);

  return (
    <MediaItemLayout
      historySidebar={
        <HistorySidebar
          historySidebarTarget={historySidebarTarget}
          setHistorySidebarTarget={setHistorySidebarTarget}
          title={mediaData.title}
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
          mediaData={{
            title: mediaData.title,
            genres: mediaData.genres,
            ageRating: mediaData.ageRating,
            seasons: mediaData.seasons,
          }}
          hideOverview={hideOverview && !isWatched}
          historyItemId={historyItemId}
          setHistorySidebarTarget={setHistorySidebarTarget}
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
          slug={slug}
          hideSpoilers={hideSpoilers}
          isUnblurred={(episodeId) => isUnblurred(episodeId)}
          setIsUnblurred={(episodeId) => toggleBlur(episodeId)}
          episodeItem={episodeData}
        />
      }
    />
  );
}
