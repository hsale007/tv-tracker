import MediaPoster from "../../shared/MediaPoster";
import CastList from "../shared/CastList";
import EpisodeInfo from "./EpisodeInfo";
import EpisodeDetails from "./EpisodeDetails";
import EpisodeListRow from "../shared/EpisodeListRow";
import { Navigate } from "react-router";
import { generateSlug } from "../../../../utils/generateSlug";
import { mergeAndDedupeCast } from "../../../../utils/mergeAndDedupe";
import useIsUnblurred from "../../../../hooks/useIsUnblurred";
import MediaContainer from "../shared/MediaContainer";
import MediaItemContainer from "../shared/MediaItemContainer";
import { useGetWatchedEpisodes } from "../../../../hooks/useUserHistory";
import { useState } from "react";

export default function EpisodeItem({
  mediaData,
  season,
  episode,
  userSettings,
  historyItemId,
}) {
  const watchedEpisodes = useGetWatchedEpisodes(
    mediaData.type,
    mediaData.tmdbId,
    historyItemId,
  );
  const { isUnblurred, toggleBlur } = useIsUnblurred();
  const { historySidebarTarget, setHistorySidebarTarget } = useState(null);

  const seasonItems = mediaData.seasons.find(
    (curr) => curr.seasonNumber === parseInt(season),
  );
  const episodeData = seasonItems.episodes.find(
    ({ episodeNumber }) => episodeNumber === parseInt(episode),
  );

  const hideSpoilers = userSettings?.spoilerSettings.hideEpisodeImage;
  const hideOverview = userSettings?.spoilerSettings.hideEpisodeOverview;

  const slug = generateSlug(mediaData.title, mediaData.tmdbId);

  if (!seasonItems) return <Navigate to={`/show/${slug}`} replace />;
  if (!episode || !episodeData)
    return <Navigate to={`/show/${slug}/season/${season}`} replace />;
  const isWatched = watchedEpisodes.data?.data?.watchedEpisodes?.find(
    (episodeId) => episodeId === episodeData.tmdbId,
  );

  return (
    <MediaItemContainer>
      <MediaContainer>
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
          setHistorySidebarTarget={setHistorySidebarTarget}
        />
        <EpisodeDetails mediaData={mediaData} episodeData={episodeData} />
      </MediaContainer>

      <CastList
        cast={[...mediaData.cast, ...episodeData.guestStars]}
        slug={`${mediaData.tmdbId}-${episodeData.tmdbId}`}
      />
      <EpisodeListRow
        mediaData={mediaData}
        season={parseInt(season)}
        slug={slug}
        hideSpoilers={hideSpoilers}
        isUnblurred={(episodeId) => isUnblurred(episodeId)}
        setIsUnblurred={(episodeId) => toggleBlur(episodeId)}
        episodeItem={episodeData}
      />
    </MediaItemContainer>
  );
}
