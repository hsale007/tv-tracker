import { createRef } from "react";
import { useState, useEffect, useRef } from "react";

export default function DetailContentTruncate({ title, details }) {
  const [viewMore, setViewMore] = useState(false);
  const [isTruncated, setIsTruncated] = useState([]);
  const truncate = useRef([]);

  if (truncate.current.length !== details.length) {
    truncate.current = new Array(details.length).fill().map(() => createRef());
  }
  useEffect(() => {
    setIsTruncated(
      truncate.current.map(
        (ref) =>
          ref.current && ref.current.scrollWidth > ref.current.offsetWidth,
      ),
    );
  }, [truncate, details]);

  const MAX_ITEMS = 2;

  return (
    <div className="flex flex-col">
      <div className="flex gap-4 items-center">
        <h3 className="text-content font-heading text-lg font-bold">{title}</h3>
        {details.length > MAX_ITEMS && (
          <button
            className="text-xs font-bold whitespace-nowrap bg-primary rounded-2xl px-1.5 py-0.5 text-content cursor-pointer hover:opacity-70"
            onClick={() => setViewMore((prevViewMore) => !prevViewMore)}
          >
            {viewMore ? "Show Less" : "Show More"}
          </button>
        )}
      </div>
      <div className="text-muted flex flex-col font-content text-lg font-semibold">
        {details.map((name, index) => {
          return (
            <div key={name} className="relative group/content">
              <p
                title={name}
                className={`truncate ${index < MAX_ITEMS || viewMore ? "visible" : "invisible"}`}
                ref={truncate.current[index]}
              >
                {name}
              </p>
              {isTruncated[index] && (
                <div className="z-100 invisible absolute whitespace-nowrap text-content px-3 py-1 font-content text-sm group-hover/content:visible top-full bg-black/75 rounded-lg transition-all duration-75">
                  {name}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
