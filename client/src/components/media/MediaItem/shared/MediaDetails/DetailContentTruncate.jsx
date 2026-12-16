import { useState, useRef } from "react";
import DetailsRowHeader from "./DetailsRowHeader";
import Tooltip from "../../../../shared/Tooltip";

export default function DetailContentTruncate({ title, details, tooltip }) {
  const [viewMore, setViewMore] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [isTruncated, setIsTruncated] = useState(false);
  const hoveredRef = useRef(null);

  const MAX_ITEMS = 3;
  const removeDups = (list) => [...new Set(list)];
  const finalDetails = removeDups(
    !Array.isArray(details) ? [details] : details,
  );

  const handleMouseEnter = (elem, index) => {
    const target = elem?.target;
    hoveredRef.current = target;
    setHoveredIndex(index);
    if (target && target.scrollWidth > target.offsetWidth) setIsTruncated(true);
  };

  const handleMouseLeave = () => {
    setIsTruncated(false);
    setHoveredIndex(null);
    hoveredRef.current = null;
  };

  if (!finalDetails || finalDetails.length === 0) return null;

  return (
    <div className="flex flex-col">
      <DetailsRowHeader
        title={title}
        isExpand={finalDetails.length > MAX_ITEMS}
        viewMore={viewMore}
        setViewMore={setViewMore}
      />
      <div className="text-muted flex flex-col font-content text-sm md:text-base font-medium">
        {removeDups(finalDetails)
          .slice(0, viewMore ? finalDetails.length : MAX_ITEMS)
          .map((detail, index) => {
            return (
              <div key={detail} className="flex relative group/tooltip">
                <p
                  className={`truncate`}
                  onMouseEnter={(e) => handleMouseEnter(e, index)}
                  onMouseLeave={handleMouseLeave}
                >
                  {detail}
                </p>
                {hoveredIndex === index && (tooltip || isTruncated) && (
                  <Tooltip
                    label={tooltip || detail}
                    elem={hoveredRef.current}
                  />
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
}
