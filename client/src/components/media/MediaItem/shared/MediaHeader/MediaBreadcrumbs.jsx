import { IoArrowBack } from "react-icons/io5";
import { Link } from "react-router";

export default function MediaBreadcrumbs({
  slug,
  title,
  seasonNumber,
  episodeNumber,
}) {
  return (
    <div className="flex gap-3 items-center text-[0.9rem] -mt-5 mb-5 flex-wrap">
      <div>
        <Link to={`/show/${slug}`}>
          <div className="flex text-md gap-2 items-center font-heading text-content hover:text-primary">
            <IoArrowBack className="" />
            <p className="">{title}</p>
          </div>
        </Link>
      </div>
      <span className="text-content font-heading">/</span>
      <div className="flex gap-2 text-md text-content items-center font-heading">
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
