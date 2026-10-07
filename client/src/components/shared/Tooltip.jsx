// TODO: CLEANUP

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export default function Tooltip({ label, elem }) {
  // const [isTruncated, setIsTruncated] = useState(false);
  // const [isHovered, setIsHovered] = useState(false);
  // // console.log(isHovered);
  // useEffect(() => {
  //   if (!elem) return;

  //   const handleMouseEnter = () => setIsHovered(true);
  //   const handleMouseLeave = () => setIsHovered(false);

  //   elem.addEventListener("mouseenter", handleMouseEnter);
  //   elem.addEventListener("mouseleave", handleMouseLeave);

  //   return () => {
  //     elem.removeEventListener("mouseenter", handleMouseEnter);
  //     elem.removeEventListener("mouseleave", handleMouseLeave);
  //   };
  // }, [elem]);

  // useEffect(() => {
  //   // console.log("in here");
  //   if (isHovered) {
  //     // console.log(elem.scrollWidth, elem.offsetWidth);
  //     setIsTruncated(elem.scrollWidth > elem.offsetWidth);
  //   }
  // }, [isHovered]);

  // if (!elem || !isTruncated || !isHovered) return null;
  console.log(label, elem);
  if (!elem) return null;
  const rect = elem.getBoundingClientRect();
  console.log(rect);

  return createPortal(
    <span
      style={{
        top: rect.bottom - 2,
        left: rect.left - 3,
      }}
      className={`z-100 fixed block whitespace-nowrap text-offset px-1.5 py-0.5 font-content text-sm 
     bg-black/75 rounded-lg transition-all duration-75`}
    >
      {label}
    </span>,
    document.body,
  );
}
