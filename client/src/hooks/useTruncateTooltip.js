import { useLayoutEffect, useRef, useState } from "react";

export default function useTruncateTooltip({ elemsLength }) {
  const [truncatedMap, setTruncatedMap] = useState({});
  const truncateElems = useRef(new Array(elemsLength));

  useLayoutEffect(() => {
    const elems = truncateElems.current;
    // // console.log(truncatedMap);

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
  }, []);

  const setRef = (index, elem) => {
    if (elem) truncateElems.current[index] = elem;
    else truncateElems.current[index] = null;
  };
  return { truncatedMap, setRef, truncateElems };
}
