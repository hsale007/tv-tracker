import { useParams } from "react-router";
import { useMediaItem } from "../hooks/useDiscover";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import MediaItemComponent from "../components/MediaItem/MediaItemComponent";

export default function MediaItemPage() {
  const { type, idSlug } = useParams();
  if (!idSlug || isNaN(idSlug.split("-")[0]))
    throw new Response("Not Found", { status: 404 });
  const id = parseInt(idSlug.split("-")[0]);

  const mediaItem = useMediaItem(type, id);

  if (mediaItem.isLoading) return <LoadingSpinnerPage />;

  if (!mediaItem.isLoading && mediaItem.error)
    throw new Response("Not Found", { status: 404 });

  return (
    <>
      {!mediaItem.isLoading && mediaItem.data && (
        <MediaItemComponent mediaData={mediaItem.data?.data} />
      )}
    </>
  );
}
