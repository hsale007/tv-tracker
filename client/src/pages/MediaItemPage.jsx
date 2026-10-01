import { useNavigate, useParams } from "react-router";
import { useMediaItem } from "../hooks/useDiscover";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import MediaItemComponent from "../components/media/MediaItem/MediaItemComponent";
import { generateSlug } from "../utils/generateSlug";
import { useEffect } from "react";

export default function MediaItemPage() {
  const { type, tmdbIdSlug, season, episode } = useParams();
  const navigate = useNavigate();
  const parts = tmdbIdSlug.split(/-(.+)/).filter(Boolean);
  console.log({ type, tmdbIdSlug, season, episode });
  console.log(parts);
  if (!parts || isNaN(parts[0]))
    throw new Response("Not Found", { status: 404 });
  const tmdbId = parseInt(parts[0]);

  const mediaItem = useMediaItem(type, tmdbId);
  // console.log(mediaItem);
  useEffect(() => {
    if (!mediaItem.data) return;
    const badSlug =
      parts.length !== 2 ||
      tmdbIdSlug !== generateSlug(mediaItem.data?.data.title, tmdbId);
    // generate proper slug if mistyped title but id + type exist
    if (badSlug || (type === "movie" && (season || episode)))
      navigate(`/${type}/${generateSlug(mediaItem.data?.data.title, tmdbId)}`, {
        replace: true,
      });
  }, [
    mediaItem.data,
    episode,
    navigate,
    parts,
    season,
    tmdbId,
    tmdbIdSlug,
    type,
  ]);

  if (mediaItem.isLoading) return <LoadingSpinnerPage />;

  if (!mediaItem.isLoading && mediaItem.error)
    throw new Response("Not Found", { status: 404 });

  return (
    <>
      {!mediaItem.isLoading && mediaItem.data && (
        <MediaItemComponent
          mediaData={mediaItem.data?.data}
          season={season}
          episode={episode}
        />
      )}
    </>
  );
}
