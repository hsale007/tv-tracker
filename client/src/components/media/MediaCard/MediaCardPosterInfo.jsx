import { PiFilmReel, PiTelevisionBold } from "react-icons/pi";
import { generateSlug } from "../../../utils/generateSlug.js";
import MediaCardInfo from "./MediaCardInfo.jsx";
import MediaCardPosterDropdown from "./MediaCardPosterDropdown.jsx";

export default function MediaCardPosterInfo({
  title,
  tmdbId,
  type,
  releaseDate,
}) {
  return (
    <MediaCardInfo
      title={title}
      actions={
        <MediaCardPosterDropdown
          tmdbId={tmdbId}
          title={title}
          type={type}
          releaseDate={releaseDate}
        />
      }
      to={`/${type}/${generateSlug(title, tmdbId)}`}
    >
      <div className="flex gap-1 items-center justify-center text-muted text-xs sm:text-sm">
        {type === "movie" && <PiFilmReel />}
        {type === "show" && <PiTelevisionBold />}
        <p className="font-content">{`${releaseDate ? new Date(releaseDate).getFullYear() : ""}`}</p>
      </div>
    </MediaCardInfo>
  );
}
