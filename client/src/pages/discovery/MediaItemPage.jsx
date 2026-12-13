import { Navigate, useParams } from "react-router";
import { useMediaItem } from "../../hooks/useDiscover.js";
import LoadingSpinnerPage from "../LoadingSpinnerPage";
import MediaItemComponent from "../../components/media/MediaItem/MediaItemComponent";
import { generateSlug } from "../../utils/generateSlug.js";
import useUserAuth from "../../hooks/useUserAuth.js";

export default function MediaItemPage() {
  const { type, tmdbIdSlug, seasonNumber, episodeNumber } = useParams();
  const userAuth = useUserAuth();
  const parts = tmdbIdSlug.split(/-(.+)/).filter(Boolean);

  if (!parts || parts.length === 0 || isNaN(parts[0]))
    throw new Response("Not Found", { status: 404 });
  const tmdbId = parseInt(parts[0]);
  const mediaItem = useMediaItem(type, tmdbId);

  if (mediaItem.isPending || userAuth.isPending) return <LoadingSpinnerPage />;

  if (!mediaItem.isLoading && (mediaItem.isError || !mediaItem.data?.data))
    throw new Response("Not Found", { status: 404 });
  // generate proper slug if mistyped title but id + type exist
  const slug = generateSlug(mediaItem.data?.data.item.title, tmdbId);
  if (!slug) throw new Response("Not Found", { status: 404 });
  const isBadSlug = parts.length !== 2 || tmdbIdSlug !== slug;
  if (isBadSlug || (type === "movie" && (seasonNumber || episodeNumber)))
    return <Navigate to={`/${type}/${slug}`} replace />;

  return (
    <MediaItemComponent
      mediaData={mediaItem.data.data.item}
      seasonNumber={!isNaN(seasonNumber) ? parseInt(seasonNumber) : undefined}
      episodeNumber={
        !isNaN(episodeNumber) ? parseInt(episodeNumber) : undefined
      }
    />
  );
}
