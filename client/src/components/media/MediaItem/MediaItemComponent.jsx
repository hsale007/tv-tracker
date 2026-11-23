import LoadingSpinnerPage from "../../../pages/LoadingSpinnerPage";
import MovieItem from "./movie/MovieItem";
import EpisodeItem from "./episode/EpisodeItem";
import ShowItem from "./show/ShowItem";
import { generateSlug } from "../../../utils/generateSlug";
import { useContext } from "react";
import { UserSettingsContext } from "../../../contexts/UserSettings";
import useUserLibrary from "../../../hooks/useUserLibrary";
import { mediaLibraryKey } from "../../../utils/mediaLibraryKey";
import SeasonItem from "./season/SeasonItem";

export default function MediaItemComponent({
  mediaData,
  seasonNumber,
  episodeNumber,
}) {
  const userLibrary = useUserLibrary();
  const { userSettings } = useContext(UserSettingsContext);
  if (userLibrary.isLoading) return <LoadingSpinnerPage />;
  const slug = generateSlug(mediaData.title, mediaData.tmdbId);
  const type = mediaData.type;
  // TODO: PROBABLY NOT NEEDED, REMOVE LATER
  if (type !== "movie" && type !== "show" && type !== "episode")
    throw new Response("Not Found", { status: 404 });
  const mediaLists = userLibrary.userLibraryMap.get(
    mediaLibraryKey(mediaData.tmdbId, mediaData.type),
  );
  const historyItemId = mediaLists?.["history"]?.id;

  console.log(userLibrary);
  return (
    <div className="px-10 mt-10 flex flex-col gap-10 pb-20 max-w-list-page w-full">
      {type === "movie" && (
        <MovieItem mediaData={mediaData} mediaLists={mediaLists} />
      )}
      {type === "show" && seasonNumber && (
        <SeasonItem
          seasonNumber={parseInt(seasonNumber)}
          mediaData={mediaData}
          slug={slug}
          userSettings={userSettings}
          historyItemId={historyItemId}
        />
      )}
      {type === "show" && seasonNumber && episodeNumber && (
        <EpisodeItem
          mediaData={mediaData}
          seasonNumber={seasonNumber}
          episodeNumber={episodeNumber}
          userSettings={userSettings}
          historyItemId={historyItemId}
        />
      )}
      {type === "show" && !episodeNumber && !seasonNumber && (
        <ShowItem
          mediaData={mediaData}
          slug={slug}
          userSettings={userSettings}
          mediaLists={mediaLists}
        />
      )}
    </div>
  );
}

//
