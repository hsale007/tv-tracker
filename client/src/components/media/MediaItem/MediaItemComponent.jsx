import { useUserLists } from "../../../hooks/useUserLists";
import LoadingSpinnerPage from "../../../pages/LoadingSpinnerPage";
import MovieItem from "./movie/MovieItem";
import EpisodeItem from "./episode/EpisodeItem";
import ShowItem from "./show/ShowItem";
import { generateSlug } from "../../../utils/generateSlug";
import { useContext } from "react";
import { UserSettingsContext } from "../../../contexts/UserSettings";
import { mediaLists } from "../../../utils/isInList";

export default function MediaItemComponent({ mediaData, season, episode }) {
  console.log(mediaData);

  const userLists = useUserLists();
  const { userSettings } = useContext(UserSettingsContext);
  if (userLists.isLoading) return <LoadingSpinnerPage />;

  const slug = generateSlug(mediaData.title, mediaData.tmdbId);
  const type = mediaData.type;
  const inLists = mediaLists(userLists, mediaData.tmdbId, type);
  console.log(inLists);

  // TODO: PROBABLY NOT NEEDED REMOVE LATER
  if (type !== "movie" && type !== "show" && type !== "episode")
    throw new Response("Not Found", { status: 404 });

  return (
    <div className="px-10 mt-10 flex flex-col gap-10 pb-20 max-w-list-page w-full">
      {type === "movie" && (
        <MovieItem
          mediaData={mediaData}
          userLists={userLists.data?.data}
          slug={slug}
          mediaLists={inLists}
        />
      )}
      {type === "show" && season && episode && (
        <EpisodeItem
          mediaData={mediaData}
          season={season}
          episode={episode}
          userSettings={userSettings}
        />
      )}
      {type === "show" && !episode && (
        <ShowItem
          mediaData={mediaData}
          slug={slug}
          userSettings={userSettings}
          season={season}
          mediaLists={inLists}
        />
      )}
    </div>
  );
}

//
