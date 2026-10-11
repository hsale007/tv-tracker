import { useRef, useState } from "react";
import { convertDate } from "../../../../../utils/converters";
import Tooltip from "../../../../shared/Tooltip";

export default function MediaMeta({ ageRating, releaseDate, runtime, genres }) {
  const [isHoveredElem, setIsHoveredElem] = useState({
    ageRating: false,
    runTime: false,
  });
  const elemRef = useRef(null);
  const ageRatingRef = useRef(null);
  return (
    <p className="text-muted font-content text-[.95rem] -mb-5 mt-0.5 flex gap-1 items-center flex-wrap">
      {ageRating && (
        <>
          <span
            className="relative"
            ref={ageRatingRef}
            onMouseEnter={() =>
              setIsHoveredElem((prev) => ({ ...prev, ageRating: true }))
            }
            onMouseLeave={() =>
              setIsHoveredElem((prev) => ({ ...prev, ageRating: false }))
            }
          >
            <span className="font-bold">{ageRating}</span>
            {isHoveredElem.ageRating && (
              <Tooltip label={"Age Rating"} elem={ageRatingRef?.current} />
            )}
          </span>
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
          <span
            className="relative"
            ref={elemRef}
            onMouseEnter={() =>
              setIsHoveredElem((prev) => ({ ...prev, runtime: true }))
            }
            onMouseLeave={() =>
              setIsHoveredElem((prev) => ({ ...prev, runtime: false }))
            }
          >
            <span>{runtime?.runtime}</span>
            {runtime?.label && isHoveredElem.runtime && (
              <Tooltip label={runtime?.label} elem={elemRef?.current} />
            )}
          </span>

          <span className="font-bold text-lg">·</span>
        </>
      )}
      {genres?.length > 0 && <span>{genres[0].name}</span>}
    </p>
  );
}
