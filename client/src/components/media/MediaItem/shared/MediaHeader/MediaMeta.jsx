import { convertDate } from "../../../../../utils/converters";
import Tooltip from "../../../../shared/Tooltip";

export default function MediaMeta({ ageRating, releaseDate, runtime, genres }) {
  return (
    <p className="text-muted font-content text-[.95rem] -mb-5 mt-0.5 flex gap-1 items-center flex-wrap">
      {ageRating && (
        <>
          <span className="font-bold">{ageRating}</span>
          <span className="font-bold text-lg">·</span>
        </>
      )}
      {releaseDate && (
        <>
          <span>{convertDate(releaseDate)}</span>
          <span className="font-bold text-lg">·</span>
        </>
      )}
      {runtime && (
        <>
          <span className="relative group/tooltip">
            <span>{runtime?.runtime}</span>
            {runtime?.label && <Tooltip label={runtime?.label} />}
          </span>

          <span className="font-bold text-lg">·</span>
        </>
      )}
      {genres?.length > 0 && <>{genres[0].name}</>}
    </p>
  );
}
