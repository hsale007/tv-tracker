import MediaCardActions from "./MediaCardActions.jsx";
import { useState, useRef, useEffect } from "react";
import { Link } from "react-router";
import MediaCardTooltip from "./MediaCardTooltip";
import { PiFilmReelFill, PiTelevisionBold } from "react-icons/pi";
import { generateSlug } from "../../../utils/generateSlug.js";
import MediaPoster from "../shared/MediaPoster.jsx";
import useListItemToggleHandler from "../../../hooks/useToggleWatchlist.js";

export default function MediaCard({ item, mediaLists, type = "card" }) {
  const [showTooltip, setShowTooltip] = useState(false);
  const card = useRef(null);
  const mediaItem = item.media;
  const tmdbId = mediaItem.tmdbId;

  console.log(item);
  const { handleToggle, isPending } = useListItemToggleHandler(
    mediaLists !== null,
  );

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
            posterUrl={
              type === "card" ? mediaItem.posterPath : mediaItem.backdropPath
            }
            title={mediaItem.title}
            type={type}
          />
        </Link>

        <MediaCardActions
          handleToggle={(listSlug) =>
            handleToggle(
              mediaItem.type,
              mediaItem.tmdbId,
              mediaLists?.has(listSlug),
              listSlug,
            )
          }
          mediaLists={mediaLists}
          mutatePending={isPending}
        />
      </div>
      <div className="text-center mt-1">
        <Link
          to={`/${mediaItem.type}/${generateSlug(mediaItem.title, tmdbId)}`}
        >
          <h3 className="truncate text-content font-heading text-sm">
            {mediaItem.title}
          </h3>
          <div className="flex gap-1 items-center justify-center text-muted text-sm">
            {mediaItem.type === "movie" && <PiFilmReelFill />}
            {mediaItem.type === "show" && <PiTelevisionBold />}
            <p className="font-content">{`${mediaItem.releaseDate ? new Date(mediaItem.releaseDate).getFullYear() : ""}`}</p>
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
