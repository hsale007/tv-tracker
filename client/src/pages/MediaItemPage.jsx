import { useParams } from "react-router";
import { useMediaItem } from "../hooks/useDiscover";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import HorizontalScrollableContainer from "../components/HorizontalScrollableContainer";
import { useRef, useEffect } from "react";
import useScrollContainer from "../hooks/useScrollContainer";
import useCollapsibleState from "../hooks/useCollapsibleState";
import { PiFilmReelFill, PiTelevisionBold } from "react-icons/pi";
import MediaItemComponenet from "../components/MediaItemComponent";

export default function MediaItemPage() {
  const { type, idSlug } = useParams();
  if (isNaN(idSlug.split("-")[0]))
    throw new Response("Not Found", { status: 404 });
  const id = parseInt(idSlug.split("-")[0]);

  const mediaItem = useMediaItem(type, id);

  const item = mediaItem.data?.data.listItems[0];
  const cast = mediaItem.data?.data.cast;

  if (mediaItem.isLoading) return <LoadingSpinnerPage />;

  if (!mediaItem.isLoading && mediaItem.error)
    throw new Response("Not Found", { status: 404 });

  return (
    <>
      {!mediaItem.isLoading && mediaItem.data && (
        <MediaItemComponenet mediaData={mediaItem.data?.data} />
      )}
    </>
  );
}
