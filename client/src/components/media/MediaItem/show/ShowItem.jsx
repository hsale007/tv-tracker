import CastList from "../shared/CastList";
import ShowInfo from "./ShowInfo";
import ShowDetails from "./ShowDetails";
import EpisodeListRow from "../shared/EpisodeListRow";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import MediaPoster from "../../shared/MediaPoster";
import MediaContainer from "../shared/MediaContainer";

export default function ShowItem({
  mediaData,
  mediaLists,
  slug,
  userSettings,
  season,
}) {
  const navigate = useNavigate();
  console.log(mediaData);
  const seasonData = mediaData.seasons?.find(
    ({ seasonNumber }) => seasonNumber === parseInt(season),
  );
  const hideSpoilers = userSettings?.spoilerSettings.hideEpisodeImage;
  const [isBlurred, setIsBlurred] = useState(
    seasonData?.episodes.reduce(
      (acc, item) => ({
        ...acc,
        [item.tmdbId]: hideSpoilers,
      }),
      {},
    ),
  );
  useEffect(() => {
    setIsBlurred(
      seasonData?.episodes.reduce(
        (acc, item) => ({
          ...acc,
          [item.tmdbId]: hideSpoilers,
        }),
        {},
      ),
    );
  }, [seasonData]);
  useEffect(() => {
    if (!seasonData) navigate(`/show/${slug}`, { replace: true });
  }, [season, mediaData, slug, navigate, seasonData]);

  useEffect(() => {
    setIsBlurred(
      seasonData?.episodes.reduce(
        (acc, item) => ({
          ...acc,
          [item.tmdbId]: hideSpoilers,
        }),
        {},
      ),
    );
  }, [seasonData]);
  const posterUrl =
    seasonData && seasonData.posterPath
      ? seasonData.posterPath
      : mediaData.posterPath;
  console.log(seasonData, isBlurred);
  return (
    <>
      <MediaContainer>
        <MediaPoster
          posterUrl={posterUrl}
          title={mediaData.title}
          id={mediaData.id}
          type={"show"}
        />
        <ShowInfo
          mediaData={mediaData}
          mediaLists={mediaLists}
          seasonData={seasonData}
          slug={slug}
        />
        <ShowDetails mediaData={mediaData} seasonData={seasonData} />
      </MediaContainer>

      <CastList cast={mediaData.cast} slug={slug} />
      <EpisodeListRow
        mediaData={mediaData}
        slug={slug}
        season={seasonData?.seasonNumber}
        isBlurred={isBlurred}
        hideSpoilers={hideSpoilers}
        setIsBlurred={(id) =>
          setIsBlurred((prevBlurred) => ({
            ...prevBlurred,
            [id]: !prevBlurred[id],
          }))
        }
      />
    </>
  );
}
