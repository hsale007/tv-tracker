import MovieItem from "./movie/MovieItem";
import EpisodeItem from "./episode/EpisodeItem";
import ShowItem from "./show/ShowItem";
import { generateSlug } from "../../../utils/generateSlug";
import { useGetMediaLibrary } from "../../../hooks/useUserLibrary";
import SeasonItem from "./season/SeasonItem";
import LoadingSpinnerPage from "../../../pages/LoadingSpinnerPage";
import useUserAuth from "../../../hooks/useUserAuth";

export default function MediaItemComponent({
  mediaData,
  seasonNumber,
  episodeNumber,
}) {
  const userAuth = useUserAuth();
  const slug = generateSlug(mediaData.title, mediaData.tmdbId);
  const type = mediaData.type;
  // TODO: PROBABLY NOT NEEDED, REMOVE LATER
  if (type !== "movie" && type !== "show" && type !== "episode")
    throw new Response("Not Found", { status: 404 });
  const mediaLibrary = useGetMediaLibrary({
    tmdbId: mediaData.tmdbId,
    mediaType: mediaData.type,
  });

  const historyItemId = mediaLibrary?.history?.id;
  const userSettings = userAuth.data?.data?.user?.userSettings ?? {};

  return (
    <div className="px-10 mt-10 flex flex-col gap-10 pb-20 max-w-list-page w-full">
      {type === "movie" && (
        <MovieItem mediaData={mediaData} mediaLibrary={mediaLibrary} />
      )}
      {type === "show" && seasonNumber && !episodeNumber && (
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
          mediaLibrary={mediaLibrary}
        />
      )}
    </div>
  );
}

//
