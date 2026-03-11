import { useEffect, useState } from "react";

export default function useDebounce(query, delay = 300) {
  const [debouncedQuery, setDebouncedQuery] = useState("");

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedQuery(query);
    }, delay);

    return () => {
      // console.log("Clearing timeout: ", timeout);
      clearTimeout(timeout);
    };
  }, [query, delay]);

  return debouncedQuery;
}
