import { useState, useEffect } from "react";

export default function useCollapsibleState(localStorageKey, id) {
  const [isCollapsed, setIsCollapsed] = useState(null);

  useEffect(() => {
    function handleCollapsed() {
      const storage = JSON.parse(localStorage.getItem(localStorageKey)) || {};
      if (storage?.[id]?.isCollapsed !== undefined) {
        setIsCollapsed(storage?.[id]?.isCollapsed);
        return;
      }
      setIsCollapsed(false);
      if (id)
        localStorage.setItem(
          localStorageKey,
          JSON.stringify({
            ...storage,
            [id]: { isCollapsed: false },
          }),
        );
    }
    handleCollapsed();
  }, [id, localStorageKey]);

  const toggleCollapsed = () => {
    setIsCollapsed((prevState) => !prevState);
    if (localStorageKey) {
      localStorage.setItem(
        localStorageKey,
        JSON.stringify({
          ...JSON.parse(localStorage.getItem(localStorageKey)),
          [id]: { isCollapsed: !isCollapsed },
        }),
      );
    }
  };
  const expand = () => setIsCollapsed(true);
  const collapse = () => setIsCollapsed(false);

  return { isCollapsed, toggleCollapsed, expand, collapse };
}
