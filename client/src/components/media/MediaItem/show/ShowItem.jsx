import CastList from "../shared/CastList";
import ShowInfo from "./ShowInfo";
import ShowDetails from "./ShowDetails";
import EpisodeListRow from "../shared/EpisodeListRow";
import { useEffect } from "react";
import { useNavigate } from "react-router";
import LoadingSpinnerPage from "../../../../pages/LoadingSpinnerPage";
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
  const seasonData = mediaData.seasons?.find(
    ({ seasonNumber }) => seasonNumber === parseInt(season),
  );
  useEffect(() => {
    if (!seasonData) navigate(`/show/${slug}`, { replace: true });
  }, [season, mediaData, slug, navigate, seasonData]);

  if (season && !seasonData) return <LoadingSpinnerPage />;
  const posterUrl =
    seasonData && seasonData.posterPath
      ? seasonData.posterPath
      : mediaData.posterPath;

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
        hideSpoilers={userSettings?.spoilerSettings.hideEpisodeImage}
        isBlured={userSettings?.spoilerSettings.hideEpisodeImage}
        season={seasonData ? seasonData.seasonNumber : 1}
      />
    </>
  );
}
