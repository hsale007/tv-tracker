import { useState, useRef, useEffect } from "react";
import DetailsRowHeader from "./DetailsRowHeader";

export default function DetailsContentBasic({ content, tooltip, title }) {
  const [isTruncated, setIsTruncated] = useState(false);
  const truncate = useRef(null);

  useEffect(() => {
    if (!truncate.current) return;
    setIsTruncated(truncate.current.scrollWidth > truncate.current.offsetWidth);
  }, [truncate]);

  return (
    <div className="flex flex-col">
      <DetailsRowHeader title={title} />
      <div className="relative group/content text-muted flex flex-col font-content text-lg font-semibold">
        <p className="truncate" ref={truncate}>
          {content || "N/A"}
        </p>
        {(tooltip || isTruncated) && (
          <div className="z-100 invisible absolute whitespace-nowrap text-content px-3 py-1 font-content text-sm group-hover/content:visible top-full bg-black/75 rounded-lg transition-all duration-75">
            {tooltip || content}
          </div>
        )}
      </div>
    </div>
  );
}
