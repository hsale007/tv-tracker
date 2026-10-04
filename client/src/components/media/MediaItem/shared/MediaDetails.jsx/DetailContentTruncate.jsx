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
    const newTruncatedMap = {};
    elems.forEach((elem, index) => {
      if (elem) newTruncatedMap[index] = elem.offsetWidth < elem.scrollWidth;
    });
    setTruncatedMap(newTruncatedMap);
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
