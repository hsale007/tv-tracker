import CastList from "../shared/CastList";
import ShowInfo from "./ShowInfo";
import ShowDetails from "./ShowDetails";
import EpisodeListRow from "../shared/EpisodeListRow";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import LoadingSpinnerPage from "../../../../pages/LoadingSpinnerPage";
import MediaPoster from "../../shared/MediaPoster";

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
  console.log(userSettings.spoilerSettings.hideEpisodeImage);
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
      <div className="grid grid-cols-[auto_1fr] xl:grid-cols-[auto_1fr_auto] gap-8 xl:gap-12">
        <div className={`w-show`}>
          <MediaPoster
            posterUrl={posterData.posterPath}
            title={posterData.title}
            id={posterData.id}
            type={"show"}
          />
        </div>

        <ShowInfo
          mediaData={mediaData}
          mediaLists={mediaLists}
          seasonData={seasonData}
          slug={slug}
        />
        <ShowDetails mediaData={mediaData} seasonData={seasonData} />
      </div>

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
