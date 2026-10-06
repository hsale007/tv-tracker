import { useLayoutEffect } from "react";
import { useState, useRef } from "react";
import DetailsRowHeader from "./DetailsRowHeader";
import Tooltip from "../../../../shared/Tooltip";

export default function DetailContentTruncate({ title, details, tooltip }) {
  const [viewMore, setViewMore] = useState(false);
  const [truncatedMap, setTruncatedMap] = useState({});
  const finalDetails = !Array.isArray(details) ? [details] : details;
  const removeDups = (list) => [...new Set(list)];
  const truncateElements = useRef(new Array(removeDups(finalDetails)?.length));
  const MAX_ITEMS = 3;

  useLayoutEffect(() => {
    const elems = truncateElements.current;
    if (!elems) return;

    const observer = new ResizeObserver((entries) => {
      entries.forEach((entry) => {
        setTruncatedMap((prev) => {
          const newMap = { ...prev };
          let hasChanged = false;
          const elem = entry.target;
          const index = elems.indexOf(elem);
          if (index !== -1) {
            const isTruncated = elem.offsetWidth < elem.scrollWidth;
            if (isTruncated !== newMap[index]) {
              newMap[index] = isTruncated;
              hasChanged = true;
            }
          }
          return hasChanged ? newMap : prev;
        });
      });
    });

    elems.forEach((elem) => {
      if (elem) observer.observe(elem);
    });

    return () => observer.disconnect();
  }, [finalDetails]);

  if (!finalDetails || finalDetails.length === 0) return null;

  return (
    <div className="flex flex-col">
      <DetailsRowHeader
        title={title}
        isExpand={finalDetails.length > MAX_ITEMS}
        viewMore={viewMore}
        setViewMore={setViewMore}
      />
      <div className="text-muted flex flex-col font-content text-lg font-semibold">
        {removeDups(finalDetails)?.map((detail, index) => {
          return (
            <div key={detail} className="flex relative group/tooltip">
              <p
                className={`truncate ${index < MAX_ITEMS || viewMore ? "visible" : "invisible"}`}
                ref={(elem) => {
                  if (elem) truncateElements.current[index] = elem;
                }}
              >
                {detail}
              </p>
              {(tooltip ||
                (truncatedMap[index] && (index < MAX_ITEMS || viewMore))) && (
                <Tooltip label={tooltip || detail} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
