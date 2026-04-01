import useUserLists from "../../hooks/useUserLists";
import LoadingSpinnerPage from "../../pages/LoadingSpinnerPage";
import MovieItem from "./movie/MovieItem";
import EpisodeItem from "./episode/EpisodeItem";
import ShowItem from "./show/ShowItem";
import { generateSlug } from "../../utils/generateSlug";

export default function MediaItemComponent({ mediaData, season, episode }) {
  const userLists = useUserLists();
  if (userLists.isLoading) return <LoadingSpinnerPage />;
  const slug = generateSlug(mediaData.title, mediaData.id);

  return (
    <div className="mx-10 px-10 mt-10 flex flex-col gap-10 pb-20">
      {mediaData.type === "movie" && (
        <MovieItem
          mediaData={mediaData}
          userLists={userLists.data?.data}
          slug={slug}
        />
      )}
      {mediaData.type === "show" && season && (
        <EpisodeItem
          mediaData={mediaData}
          season={season}
          episode={episode}
          userLists={userLists.data?.data}
          slug={slug}
        />
      )}
      {mediaData.type === "show" && !season && (
        <ShowItem
          mediaData={mediaData}
          userLists={userLists.data?.data}
          slug={slug}
        />
      )}
    </div>
  );
}

//
