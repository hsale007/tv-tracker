import MediaPoster from "../../shared/MediaPoster";
import CastList from "../shared/CastList";
import ShowInfo from "./ShowInfo";
import ShowDetails from "./ShowDetails";
import EpisodeList from "../shared/EpisodeList";
import { useEffect, useState } from "react";
import { replace, useNavigate } from "react-router";
import LoadingSpinnerPage from "../../../../pages/LoadingSpinnerPage";

export default function ShowItem({
  mediaData,
  userLists,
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
  const posterData = {
    id: mediaData.id,
    title: mediaData.title,
    posterPath:
      seasonData && seasonData.posterPath
        ? seasonData.posterPath
        : mediaData.posterPath,
  };

  return (
    <>
      <div className="grid grid-cols-[auto_1fr_auto] gap-10 max-w-[1550px]">
        <MediaPoster mediaData={posterData} type={mediaData.type} />
        <ShowInfo
          mediaData={mediaData}
          userLists={userLists}
          seasonData={seasonData}
          slug={slug}
        />
        <ShowDetails mediaData={mediaData} seasonData={seasonData} />
      </div>

      <CastList cast={mediaData.cast} slug={slug} />
      <EpisodeList
        mediaData={mediaData}
        slug={slug}
        isBlured={userSettings?.spoilerSettings.hideEpisodeImage}
        season={seasonData ? seasonData.seasonNumber : 1}
      />
    </>
  );
}
