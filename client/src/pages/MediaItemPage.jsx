import { useNavigate, useParams } from "react-router";
import { useMediaItem } from "../hooks/useDiscover";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import MediaItemComponent from "../components/media/MediaItem/MediaItemComponent";
import { generateSlug } from "../utils/generateSlug";
import { useEffect } from "react";
import useAuth from "../hooks/useAuth";

export default function MediaItemPage() {
  const { type, tmdbIdSlug, season, episode } = useParams();
  const navigate = useNavigate();
  const parts = tmdbIdSlug.split(/-(.+)/).filter(Boolean);
  const userAuth = useAuth();
  console.log({ type, tmdbIdSlug, season, episode });
  if (!parts || isNaN(parts[0]))
    throw new Response("Not Found", { status: 404 });
  const tmdbId = parseInt(parts[0]);

  const mediaItem = useMediaItem(type, tmdbId);

  // generate proper slug if mistyped title but id + type exist
  useEffect(() => {
    if (mediaItem.isError || !mediaItem.data) return;
    const isBadSlug =
      parts.length !== 2 ||
      tmdbIdSlug !== generateSlug(mediaItem.data?.data.title, tmdbId);
    if (isBadSlug || (type === "movie" && (season || episode)))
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

  if (mediaItem.isLoading || userAuth.isLoading) return <LoadingSpinnerPage />;

  if (!mediaItem.isLoading && (mediaItem.isError || !mediaItem.data?.data))
    throw new Response("Not Found", { status: 404 });

  return (
    <>
      <MediaItemComponent
        mediaData={mediaItem.data?.data}
        season={season}
        episode={episode}
      />
    </>
  );
}
