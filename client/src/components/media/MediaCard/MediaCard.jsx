import MediaCardActions from "./MediaCardActions.jsx";
import { useState, useRef, useEffect } from "react";
import { Link } from "react-router";
import MediaCardTooltip from "./MediaCardTooltip";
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
  const cardRef = useRef(null);
  const mediaItem = listItem.media;
  const { tmdbId, type: mediaType, title, releaseDate, posterPath } = mediaItem;

  const mediaLibrary = useGetMediaLibrary({
    mediaType,
    tmdbId,
  });
  const { handleListItemToggle, isPending } = useListItemToggleHandler({
    mediaType,
    tmdbId,
  });

  useEffect(() => {
    if (!showTooltip) return;
    const hideTooltipOnScroll = () => setShowTooltip(false);

    window.addEventListener("scroll", hideTooltipOnScroll, true);

    return () =>
      window.removeEventListener("scroll", hideTooltipOnScroll, true);
  }, [showTooltip]);

  return (
    <div
      ref={cardRef}
      onMouseLeave={() => setShowTooltip(false)}
      onMouseEnter={() => setShowTooltip(true)}
      onFocus={() => setShowTooltip(true)}
      onBlur={() => setShowTooltip(false)}
      className="group/card relative rounded-2xl cursor-pointer items-center snap-start "
    >
      <div className="relative">
        <Link to={to ?? `/${mediaType}/${generateSlug(title, tmdbId)}`}>
          <MediaPoster
            posterUrl={posterPath}
            title={title}
            type={type ?? mediaType}
          />
        </Link>

        {(type === "card" || mediaType === "movie") && (
          <MediaCardActions
            handleToggle={(listSlug) =>
              handleListItemToggle({
                isInList: mediaLibrary?.[listSlug]?.isInList,
                listItemId: mediaLibrary?.[listSlug]?.id,
                listSlug,
              })
            }
            mediaLibrary={mediaLibrary}
            mutatePending={isPending}
          />
        )}
        {posterOverlay && (
          <div className="absolute bottom-1 left-1 bg-background rounded-xl px-2 py-1 font-content text-content truncate text-[9.5px] sm:text-[11.5px] tracking-wide">
            {posterOverlay}
          </div>
        )}
      </div>
      {info}

      {showTooltip && (
        <MediaCardTooltip cardElem={cardRef}>
          <p className="text-sm text-center text-overlay-content font-content">{`${title} ${releaseDate ? `(${new Date(releaseDate).getFullYear()})` : ""}`}</p>
        </MediaCardTooltip>
      )}
    </div>
  );
}
