import MediaCardActions from "./MediaCardActions.jsx";
import { useState, useRef, useEffect } from "react";
import { Link } from "react-router";
import MediaCardTooltip from "./MediaCardTooltip";
import { PiFilmReelFill, PiTelevisionBold } from "react-icons/pi";
import { generateSlug } from "../../../utils/generateSlug.js";
import MediaPoster from "../shared/MediaPoster.jsx";
import useListItemToggleHandler from "../../../hooks/userLists/useToggleUserListItem.js";
import { useGetMediaLibrary } from "../../../hooks/useUserLibrary.js";

export default function MediaCard({
  listItem,
  to,
  type = "card",
  posterOverlay,
  info,
}) {
  const [showTooltip, setShowTooltip] = useState(false);
  const card = useRef(null);
  const mediaItem = listItem.media;
  const tmdbId = mediaItem.tmdbId;
  const mediaLibrary = useGetMediaLibrary({
    mediaType: mediaItem.type,
    tmdbId,
  });
  const { handleListItemToggle, isPending } = useListItemToggleHandler({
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
      className="group/card relative rounded-2xl cursor-pointer items-center snap-start "
    >
      <div className="relative">
        <Link
          to={
            to ?? `/${mediaItem.type}/${generateSlug(mediaItem.title, tmdbId)}`
          }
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
                inList: mediaLibrary?.[listSlug]?.isInList,
                slug: listSlug,
              })
            }
            mediaLibrary={mediaLibrary}
            mutatePending={isPending}
          />
        )}
        {posterOverlay}
      </div>
      {info}

      {showTooltip && (
        <MediaCardTooltip card={card}>
          <p className="text-sm text-center dark text-content font-content">{`${mediaItem.title} ${mediaItem.releaseDate ? `(${new Date(mediaItem.releaseDate).getFullYear()})` : ""}`}</p>
        </MediaCardTooltip>
      )}
    </div>
  );
}
