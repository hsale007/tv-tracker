import CastList from "../shared/CastList";
import ShowInfo from "./ShowInfo";
import ShowDetails from "./ShowDetails";
import EpisodeListRow from "../shared/EpisodeListRow";
import { useEffect, useState } from "react";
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
  const [seasonData, setSeasonData] = useState(null);
  const navigate = useNavigate();
  useEffect(() => {
    let findSeason;
    if (season) {
      findSeason = mediaData.seasons.find(
        ({ seasonNumber }) => seasonNumber === parseInt(season),
      );
    }
    if (findSeason) setSeasonData(findSeason);
    else {
      setSeasonData(null);
      navigate(`/show/${slug}`, { replace: true });
    }
  }, [season]);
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
