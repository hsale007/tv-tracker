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
  const userLists = useUserLists();
  const { userSettings } = useContext(UserSettingsContext);

  if (userLists.isLoading) return <LoadingSpinnerPage />;
  const slug = generateSlug(mediaData.title, mediaData.id);

  return (
    <div className="px-10 mt-10 flex flex-col gap-10 pb-20 max-w-list-page w-full">
      {mediaData.type === "movie" && (
        <MovieItem
          mediaData={mediaData}
          userLists={userLists.data?.data}
          slug={slug}
          mediaLists={mediaLists(userLists, mediaData.tmdbId, mediaData.type)}
        />
      )}
      {mediaData.type === "show" && season && episode && (
        <EpisodeItem
          mediaData={mediaData}
          season={season}
          episode={episode}
          slug={slug}
          userSettings={userSettings}
          mediaLists={mediaLists(userLists, mediaData.tmdbId, mediaData.type)}
        />
      )}
      {mediaData.type === "show" && !episode && (
        <ShowItem
          mediaData={mediaData}
          slug={slug}
          userSettings={userSettings}
          season={season}
          mediaLists={mediaLists(userLists, mediaData.tmdbId, mediaData.type)}
        />
      )}
    </div>
  );
}

//
