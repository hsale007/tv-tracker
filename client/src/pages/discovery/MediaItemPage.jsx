import { Navigate, useParams } from "react-router";
import { useMediaItem } from "../../hooks/useDiscover.js";
import LoadingSpinnerPage from "../LoadingSpinnerPage";
import MediaItemComponent from "../../components/media/MediaItem/MediaItemComponent";
import { generateSlug } from "../../utils/generateSlug.js";
import ErrorPage from "../ErrorPage.jsx";
import OfflinePage from "../OfflinePage.jsx";
import { mediaItemSchema } from "../../schemas/mediaItemSchema.js";
import PageTitle from "../../components/shared/PageTitle.jsx";

export default function MediaItemPage() {
  const { tmdbIdSlug: userSlug, type: userType } = useParams();
  const results = mediaItemSchema.safeParse(useParams());
  const {
    type,
    tmdbIdSlug: tmdbId,
    seasonNumber,
    episodeNumber,
  } = results?.data || {};
  const mediaItem = useMediaItem(type, tmdbId);

  if (!results.success)
    return <ErrorPage message="This media item does not seem to exist" />;

  const mediaData = mediaItem.data?.data?.item;
  if (mediaItem.isPaused && !mediaData) return <OfflinePage />;
  if (mediaItem.isPending && !mediaItem.isFetched)
    return <LoadingSpinnerPage />;
  if (!mediaItem.isPending && (mediaItem.isError || !mediaData))
    return (
      <ErrorPage
        message={
          (mediaItem.error.code && mediaItem.error.message) ??
          "Unable to load media item"
        }
        onRetry={mediaItem.refetch}
        isRetrying={mediaItem.isFetching}
      />
    );

  // generate proper slug if mistyped title but id + type exist
  const slug = generateSlug(mediaData.title, tmdbId);
  if (
    slug !== userSlug ||
    (type === "movie" && (seasonNumber || episodeNumber)) ||
    type !== userType
  )
    return <Navigate to={`/${type}/${slug}`} replace />;

  return (
    <>
      <PageTitle title={mediaData.title} />
      <MediaItemComponent
        mediaData={mediaData}
        seasonNumber={seasonNumber}
        episodeNumber={episodeNumber}
      />
    </>
  );
}
