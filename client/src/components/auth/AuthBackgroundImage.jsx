import { Link } from "react-router";
import { generateSlug } from "../../utils/generateSlug";
import { useState } from "react";

export default function AuthBackgroundImage({ mediaItem }) {
  const [imageStatus, setImageStatus] = useState(null);

  if (!mediaItem) return null;

  const backdropUrl = `https://image.tmdb.org/t/p/original${mediaItem.backdropPath}`;

  return (
    <>
      <div className="absolute inset-0 -z-10">
        {imageStatus !== "error" && (
          <img
            className="absolute inset-0 size-full object-cover"
            src={backdropUrl}
            onLoad={() => setImageStatus("loaded")}
            onError={() => setImageStatus("error")}
          />
        )}
        {imageStatus === "loaded" && (
          <div className="absolute inset-0 bg-linear-to-b from-black/70 via-black/30 to-black/90" />
        )}
      </div>
      {imageStatus === "loaded" && (
        <Link
          to={`/${mediaItem.type}/${generateSlug(mediaItem.title, mediaItem.tmdbId)}`}
          className="absolute right-10 z-0 bottom-10 text-muted text-sm sm:text-base cursor-pointer hover:opacity-70"
        >
          {mediaItem.title}
        </Link>
      )}
    </>
  );
}
