import MediaPoster from "../../shared/MediaPoster";
import CastList from "../shared/CastList";
import EpisodeInfo from "./EpisodeInfo";
import EpisodeDetails from "./EpisodeDetails";
import EpisodeListRow from "../shared/EpisodeListRow";
import { Navigate } from "react-router";
import { generateSlug } from "../../../../utils/generateSlug";
import { mergeAndDedupeCast } from "../../../../utils/mergeAndDedupe";
import useIsUnblurred from "../../../../hooks/useIsUnblurred";

export default function EpisodeItem({
  mediaData,
  season,
  episode,
  userSettings,
}) {
  const { isUnblurred, toggleBlur } = useIsUnblurred();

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

  return (
    <>
      <div className="grid grid-cols-[auto_1fr] 2xl:grid-cols-[auto_1fr_1fr] gap-8 xl:gap-12 items-start">
        <div className="mt-10">
          <MediaPoster
            key={episodeData.tmdbId}
            posterUrl={episodeData.stillPath}
            id={episodeData.tmdbId}
            type={"episode"}
            isUnblurred={isUnblurred(episodeData.tmdbId)}
            hideSpoilers={hideSpoilers}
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
          hideOverview={hideOverview}
        />
        <EpisodeDetails mediaData={mediaData} episodeData={episodeData} />
      </div>

      <CastList
        cast={mergeAndDedupeCast([
          ...mediaData.cast,
          ...episodeData.guestStars,
        ])}
        slug={`${mediaData.tmdbId}-${episodeData.tmdbId}`}
      />
      <EpisodeListRow
        mediaData={mediaData}
        season={parseInt(season)}
        slug={slug}
        isUnblurred={(episodeId) => isUnblurred(episodeId)}
        hideSpoilers={hideSpoilers}
        setIsUnblurred={(episodeId) => toggleBlur(episodeId)}
      />
    </>
  );
}
