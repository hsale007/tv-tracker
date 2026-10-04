import MediaPoster from "../../shared/MediaPoster";
import CastList from "../shared/CastList";
import EpisodeInfo from "./EpisodeInfo";
import EpisodeDetails from "./EpisodeDetails";
import EpisodeListRow from "../shared/EpisodeListRow";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { generateSlug } from "../../../../utils/generateSlug";
import { mergeAndDedupeCast } from "../../../../utils/mergeAndDedupe";
import { ScrollRestoration } from "react-router";

export default function EpisodeItem({
  mediaData,
  season,
  episode,
  userSettings,
}) {
  const seasonItems = mediaData.seasons.find(
    (curr) => curr.seasonNumber === parseInt(season),
  );
  const hideSpoilers = userSettings?.spoilerSettings.hideEpisodeImage;
  const hideOverview = userSettings?.spoilerSettings.hideEpisodeOverview;
  const [isBlured, setIsBlured] = useState(
    seasonItems.episodes.reduce(
      (acc, item) => ({
        ...acc,
        [item.tmdbId]: hideSpoilers,
      }),
      {},
    ),
  );
  const slug = generateSlug(mediaData.title, mediaData.tmdbId);
  const episodeData = seasonItems.episodes.find(
    ({ episodeNumber }) => episodeNumber === parseInt(episode),
  );
  const navigate = useNavigate();
  useEffect(() => {
    if (!seasonItems) {
      navigate(`/show/${slug}`);
    }

    if (!episode || !episodeData)
      navigate(`/show/${slug}/season/${season}/episode/1`);
  }, []);
  return (
    <>
      <ScrollRestoration />
      <div className="grid grid-cols-[auto_1fr] 2xl:grid-cols-[auto_1fr_1fr] gap-8 xl:gap-12 items-center">
        <div className={`w-episode my-auto`}>
          <MediaPoster
            key={episodeData.tmdbId}
            posterUrl={episodeData.stillPath}
            id={episodeData.tmdbId}
            hideSpoilers={hideSpoilers}
            isBlured={isBlured[episodeData.tmdbId]}
            setIsBlured={() =>
              setIsBlured((prevBlured) => ({
                ...prevBlured,
                [episodeData.tmdbId]: !prevBlured[episodeData.tmdbId],
              }))
            }
          />
        </div>
        <EpisodeInfo
          episodeData={episodeData}
          showLink={`${mediaData.type}/${slug}`}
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
        isBlured={isBlured}
        hideSpoilers={hideSpoilers}
        setIsBlured={(id) =>
          setIsBlured((prevBlured) => ({
            ...prevBlured,
            [id]: !prevBlured[id],
          }))
        }
      />
    </>
  );
}
