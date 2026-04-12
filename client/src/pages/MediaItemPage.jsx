import { useNavigate, useParams } from "react-router";
import { useMediaItem } from "../hooks/useDiscover";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import MediaItemComponent from "../components/media/MediaItem/MediaItemComponent";
import { generateSlug } from "../utils/generateSlug";
import { useEffect } from "react";

export default function MediaItemPage() {
  const { type, idSlug, season, episode } = useParams();
  const navigate = useNavigate();
  const parts = idSlug.split(/-(.+)/).filter(Boolean);
  if (!parts || isNaN(parts[0]))
    throw new Response("Not Found", { status: 404 });
  const id = parts[0];

  const mediaItem = useMediaItem(type, id);
  useEffect(() => {
    if (!mediaItem.data) return;
    const badSlug =
      parts.length !== 2 ||
      idSlug !== generateSlug(mediaItem.data?.data.title, id);
    if (badSlug || (type === "movie" && (season || episode)))
      navigate(`/${type}/${generateSlug(mediaItem.data?.data.title, id)}`, {
        replace: true,
      });
  }, [mediaItem.data]);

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
