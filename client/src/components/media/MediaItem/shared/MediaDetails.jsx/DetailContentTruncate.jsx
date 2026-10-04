import { createRef, useEffect, useLayoutEffect } from "react";
import { useState, useRef } from "react";
import DetailsRowHeader from "./DetailsRowHeader";

export default function DetailContentTruncate({ title, details, tooltip }) {
  const [viewMore, setViewMore] = useState(false);
  const [truncatedMap, setTruncatedMap] = useState({});
  const truncateElements = useRef(new Array(details.length));

  useEffect(() => {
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
  }, [details]);

  const MAX_ITEMS = 2;
  return (
    <div className="flex flex-col">
      <DetailsRowHeader
        title={title}
        isExpand={details.length > MAX_ITEMS}
        viewMore={viewMore}
        setViewMore={setViewMore}
      />
      <div className="text-muted flex flex-col font-content text-lg font-semibold">
        {details.map((detail, index) => {
          return (
            <div key={detail} className="flex relative group/content">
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
                <div className="z-100 invisible absolute whitespace-nowrap text-content px-3 py-1 font-content text-sm group-hover/content:visible top-full bg-black/75 rounded-lg transition-all duration-75">
                  {tooltip || detail}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
