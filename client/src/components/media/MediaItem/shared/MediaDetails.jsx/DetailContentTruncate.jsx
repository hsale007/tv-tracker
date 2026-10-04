import { createRef, useEffect } from "react";
import { useState, useRef } from "react";
import DetailsRowHeader from "./DetailsRowHeader";

export default function DetailContentTruncate({ title, details, tooltip }) {
  const [viewMore, setViewMore] = useState(false);
  const [truncatedMap, setTruncatedMap] = useState({});
  const truncate = useRef([]);

  useEffect(() => {
    truncate.current = new Array(details.length).fill(false);
  }, [details]);
  console.log(truncatedMap, truncate);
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
            <div key={detail} className="relative group/content">
              <p
                className={`truncate ${index < MAX_ITEMS || viewMore ? "visible" : "invisible"}`}
                ref={(el) => {
                  if (el) {
                    if (!truncate.current[index]) {
                      setTruncatedMap((prev) => ({
                        ...prev,
                        [index]: el.scrollWidth > el.offsetWidth,
                      }));
                    }
                    truncate.current[index] = el;
                  }
                }}
              >
                {detail}
              </p>
              {(tooltip || truncatedMap[index]) && (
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
