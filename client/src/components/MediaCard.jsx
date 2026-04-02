import MediaCardIcons from "./MediaCardIcons";
import { useState, useRef } from "react";
import { Link, useLocation } from "react-router";
import useToggleWatchlist from "../hooks/useToggleWatchlist";
import MediaCardTooltip from "./MediaCardTooltip";
import { PiFilmReelFill, PiTelevisionBold } from "react-icons/pi";
import { loginToast } from "../helpers/toast.jsx";
import { generateSlug } from "../utils/generateSlug";
import { useListStatus } from "../hooks/useListStatus.js";

export default function MediaCard({ item, userLists }) {
  const [showTooltip, setShowTooltip] = useState(false);
  const card = useRef(null);
  const tmdbId = item.tmdbId || item.id;
  const { listStatus, toggleList } = useListStatus(userLists, {
    id: tmdbId,
    type: item.type,
  });
  const { mutate } = useToggleWatchlist();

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
      tabIndex={0}
      onMouseLeave={() => setShowTooltip(false)}
      onMouseEnter={() => setShowTooltip(true)}
      className="group/card rounded-2xl cursor-pointer items-center"
    >
      <div className="relative">
        <Link to={`/${item.type}/${generateSlug(item.title, item.id)}`}>
          {item.posterPath ? (
            <figure className="aspect-2/3 bg-black/20 rounded-2xl snap-start">
              <img
                src={`https://image.tmdb.org/t/p/w300/${item.posterPath}`}
                alt={`Poster for ${item.title}`}
                className="w-full h-auto rounded-2xl block"
              />
            </figure>
          ) : (
            <div className="bg-gray-950 aspect-2/3 rounded-2xl flex justify-center items-center">
              <div className="flex items-center justify-between gap-1 max-w-full overflow-hidden">
                <PiTelevisionBold size={26} className="text-content" />
                <h1 className="text-xl font-bold text-branding font-branding">
                  Tracker
                </h1>
                <PiFilmReelFill size={26} className="text-content" />
              </div>
            </div>
          )}
        </Link>

        <MediaCardIcons
          handleToggleList={handleToggleList}
          listStatus={listStatus}
        />
      </div>
      <div className="text-center mt-1">
        <Link to={`/${item.type}/${generateSlug(item.title, item.id)}`}>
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
        <MediaCardTooltip target={card}>
          <span className="text-sm text-center dark text-content font-content">{`${item.title} ${item.releaseDate ? `(${new Date(item.releaseDate).getFullYear()})` : ""}`}</span>
        </MediaCardTooltip>
      )}
    </div>
  );
}
