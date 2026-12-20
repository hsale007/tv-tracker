import { IoArrowBack } from "react-icons/io5";
import { Link } from "react-router";

export default function MediaBreadcrumbs({
  slug,
  title,
  seasonNumber,
  episodeNumber,
}) {
  return (
    <div className="flex gap-3 items-center -mt-5 mb-2 flex-wrap">
      <div>
        <Link to={`/show/${slug}`}>
          <div className="flex text-xs md:text-sm gap-2 items-center font-heading text-content hover:text-primary">
            <IoArrowBack className="" />
            <p>{title}</p>
          </div>
        </Link>
      </div>
      <span className="text-content text-xs md:text-sm font-heading">/</span>
      <div className="flex gap-2 text-xs md:text-sm text-content items-center font-heading">
        {seasonNumber && (
          <Link to={`/show/${slug}/season/${seasonNumber}`}>
            <p className="hover:text-primary">Season {seasonNumber}</p>
          </Link>
        )}
        {episodeNumber && (
          <>
            <span className="font-bold text-lg">·</span>
            <p>Episode {episodeNumber}</p>
          </>
        )}
      </div>
    </div>
  );
}
