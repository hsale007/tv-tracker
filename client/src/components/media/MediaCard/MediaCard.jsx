import MediaCardActions from "./MediaCardActions.jsx";
import { useState, useRef, useEffect } from "react";
import { Link } from "react-router";
import MediaCardTooltip from "./MediaCardTooltip";
import { PiFilmReelFill, PiTelevisionBold } from "react-icons/pi";
import { generateSlug } from "../../../utils/generateSlug.js";
import MediaPoster from "../shared/MediaPoster.jsx";
import useListItemToggleHandler from "../../../hooks/useToggleUserListItem.js";
import { useGetMediaLists } from "../../../hooks/useUserLibrary.js";

export default function MediaCard({
  listItem,
  type = "card",
  posterOverlay,
  children,
}) {
  console.log({ listItem });

  const [showTooltip, setShowTooltip] = useState(false);
  const card = useRef(null);
  const mediaItem = listItem.media;
  const tmdbId = mediaItem.tmdbId;
  const mediaLists = useGetMediaLists(mediaItem.tmdbId, mediaItem.type);
  const { handleListItemToggle, isPending } = useListItemToggleHandler({
    mediaLists,
    type: mediaItem.type,
    tmdbId,
  });

  useEffect(() => {
    if (!showTooltip) return;

    const handleScroll = () => setShowTooltip(false);

    window.addEventListener("scroll", handleScroll, true);

    return () => window.removeEventListener("scroll", handleScroll, true);
  }, [showTooltip]);

  return (
    <div
      ref={card}
      onMouseLeave={() => setShowTooltip(false)}
      onMouseEnter={() => setShowTooltip(true)}
      onFocus={() => setShowTooltip(true)}
      onBlur={() => setShowTooltip(false)}
      className="group/card rounded-2xl cursor-pointer items-center snap-start"
    >
      <div className="relative">
        <Link
          to={`/${mediaItem.type}/${generateSlug(mediaItem.title, tmdbId)}`}
        >
          <MediaPoster
            id={tmdbId}
            posterUrl={mediaItem.posterPath}
            title={mediaItem.title}
            type={type}
          />
        </Link>
        {(type === "card" || mediaItem.type === "movie") && (
          <MediaCardActions
            handleToggle={(listSlug) =>
              handleListItemToggle({
                inList: mediaLists?.[listSlug],
                slug: listSlug,
              })
            }
            mediaLists={mediaLists}
            mutatePending={isPending}
          />
        )}
        {posterOverlay}
      </div>
      <div className="text-center mt-1">
        <Link
          to={`/${mediaItem.type}/${generateSlug(mediaItem.title, tmdbId)}`}
        >
          <h3 className="truncate text-content font-heading text-sm -mb-0.5">
            {mediaItem.title}
          </h3>
          <div className="flex gap-1 items-center justify-center text-muted text-sm">
            {mediaItem.type === "movie" && <PiFilmReelFill />}
            {mediaItem.type === "show" && <PiTelevisionBold />}
            <p className="font-content">{`${mediaItem.releaseDate ? new Date(mediaItem.releaseDate).getFullYear() : ""}`}</p>
            {children}
          </div>
        </Link>
      </div>
      {showTooltip && (
        <MediaCardTooltip card={card}>
          <span className="text-sm text-center dark text-content font-content">{`${mediaItem.title} ${mediaItem.releaseDate ? `(${new Date(mediaItem.releaseDate).getFullYear()})` : ""}`}</span>
        </MediaCardTooltip>
      )}
    </div>
  );
}
