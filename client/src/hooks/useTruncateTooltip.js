import { useLayoutEffect, useRef, useState } from "react";

export default function TruncateTooltip({ truncateElements, elemsLength }) {
  const [truncatedMap, setTruncatedMap] = useState({});
  const truncateElems = useRef(new Array(elemsLength));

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
  }, [details]);

  const setRef = (index = (elem) => {
    if (elem) truncateElements[index] = elem;
    else truncateElements[index] = null;
  });

  return { truncatedMap, setRef };
}
