import MediaCardActions from "./MediaCardActions.jsx";
import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "react-router";
import useToggleWatchlist from "../../../hooks/useToggleWatchlist.js";
import MediaCardTooltip from "./MediaCardTooltip";
import { PiFilmReelFill, PiTelevisionBold } from "react-icons/pi";
import { loginToast } from "../../../helpers/toast.jsx";
import { generateSlug } from "../../../utils/generateSlug.js";
import MediaPoster from "../shared/MediaPoster.jsx";

export default function MediaCard({ item, mediaLists }) {
  const [showTooltip, setShowTooltip] = useState(false);
  const card = useRef(null);
  const tmdbId = item.id;
  const { mutate, isPending } = useToggleWatchlist();
  const location = useLocation();
  console.log(item);
  useEffect(() => {
    if (!showTooltip) return;

    const handleScroll = () => setShowTooltip(false);

    window.addEventListener("scroll", handleScroll, true);

    return () => window.removeEventListener("scroll", handleScroll, true);
  }, [showTooltip]);

  function handleToggleList(slug) {
    if (!mediaLists) {
      loginToast(location);
      return;
    }
    mutate({
      type: item.type,
      mediaId: tmdbId,
      inList: mediaLists.some((list) => list.slug === slug),
      slug,
    });
  }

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
        <Link to={`/${item.type}/${generateSlug(item.title, tmdbId)}`}>
          <MediaPoster
            id={tmdbId}
            posterUrl={item.posterPath}
            title={item.title}
            type={item.type}
          />
        </Link>

        <MediaCardActions
          handleToggleList={handleToggleList}
          mediaLists={mediaLists || []}
          mutatePending={isPending}
        />
      </div>
      <div className="text-center mt-1">
        <Link to={`/${item.type}/${generateSlug(item.title, tmdbId)}`}>
          <h3 className="truncate text-content font-heading text-sm">
            {item.title}
          </h3>
          <div className="flex gap-1 items-center justify-center text-muted text-sm">
            {item.type === "movie" && <PiFilmReelFill />}
            {item.type === "show" && <PiTelevisionBold />}
            <p className="font-content">{`${item.releaseDate ? new Date(item.releaseDate).getFullYear() : ""}`}</p>
          </div>
        </Link>
      </div>
      {showTooltip && (
        <MediaCardTooltip card={card}>
          <span className="text-sm text-center dark text-content font-content">{`${item.title} ${item.releaseDate ? `(${new Date(item.releaseDate).getFullYear()})` : ""}`}</span>
        </MediaCardTooltip>
      )}
    </div>
  );
}
