import { useUserLists } from "../../../hooks/useUserLists";
import LoadingSpinnerPage from "../../../pages/LoadingSpinnerPage";
import MovieItem from "./movie/MovieItem";
import EpisodeItem from "./episode/EpisodeItem";
import ShowItem from "./show/ShowItem";
import { generateSlug } from "../../../utils/generateSlug";
import { useContext } from "react";
import { UserSettingsContext } from "../../../contexts/UserSettings";
import { mediaLists } from "../../../utils/isInList";
import { useGetHistory } from "../../../hooks/useUserHistory";
import useUserLibrary from "../../../hooks/useUserLibrary";
import { mediaLibraryKey } from "../../../utils/mediaLibraryKey";

export default function MediaItemComponent({ mediaData, season, episode }) {
  const userLists = useUserLists();
  const userHistory = useGetHistory();
  const userLibrary = useUserLibrary();
  const { userSettings } = useContext(UserSettingsContext);
  if (userLists.isLoading || userHistory.isLoading || userLibrary.isLoading)
    return <LoadingSpinnerPage />;
  const slug = generateSlug(mediaData.title, mediaData.tmdbId);
  const type = mediaData.type;
  const inLists = mediaLists(userLists, mediaData.tmdbId, type);

  console.log(userHistory);
  console.log(userLists);
  console.log(userLibrary);
  console.log(mediaData);

  // TODO: PROBABLY NOT NEEDED, REMOVE LATER
  if (type !== "movie" && type !== "show" && type !== "episode")
    throw new Response("Not Found", { status: 404 });

  return (
    <div className="px-10 mt-10 flex flex-col gap-10 pb-20 max-w-list-page w-full">
      {type === "movie" && (
        <MovieItem
          mediaData={mediaData}
          mediaLists={userLibrary.userLibraryMap.get(
            mediaLibraryKey(mediaData.tmdbId, mediaData.type),
          )}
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
          mediaLists={userLibrary.userLibraryMap.get(
            mediaLibraryKey(mediaData.tmdbId, mediaData.type),
          )}
        />
      )}
    </div>
  );
}

//
