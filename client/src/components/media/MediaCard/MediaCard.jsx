import MediaCardActions from "./MediaCardActions.jsx";
import { useState, useRef, useEffect } from "react";
import { Link } from "react-router";
import useToggleWatchlist from "../../../hooks/useToggleWatchlist.js";
import MediaCardTooltip from "./MediaCardTooltip";
import { PiFilmReelFill, PiTelevisionBold } from "react-icons/pi";
import { loginToast } from "../../../helpers/toast.jsx";
import { generateSlug } from "../../../utils/generateSlug.js";
import { useListStatus } from "../../../hooks/useListStatus.js";
import MediaPoster from "../shared/MediaPoster.jsx";

export default function MediaCard({ item, userLists }) {
  const [showTooltip, setShowTooltip] = useState(false);
  const card = useRef(null);
  const tmdbId = item.id;
  const { listStatus, toggleList } = useListStatus(userLists, {
    id: tmdbId,
    type: item.type,
  });
  const { mutate } = useToggleWatchlist();

  useEffect(() => {
    if (!showTooltip) return;

    const handleScroll = () => setShowTooltip(false);

    window.addEventListener("scroll", handleScroll, true);

    return () => window.removeEventListener("scroll", handleScroll, true);
  }, [showTooltip]);

  function handleToggleList(slug) {
    if (!userLists) {
      loginToast(location);
      return;
    }
    toggleList(slug);
    mutate({
      type: item.type,
      mediaId: tmdbId,
      inList: listStatus[slug],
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
          listStatus={listStatus}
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
