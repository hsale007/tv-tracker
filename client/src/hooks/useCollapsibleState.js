import { useState } from "react";

export default function useCollapsibleState(localStorageKey, id) {
  const [isCollapsed, setIsCollapsed] = useState(() => {
    if (!id) return false;
    const storage = JSON.parse(localStorage.getItem(localStorageKey)) || {};
    if (storage[id]?.isCollapsed !== undefined) return storage[id].isCollapsed;
    const updatedStorage = { ...storage, [id]: { isCollapsed: false } };
    localStorage.setItem(localStorageKey, JSON.stringify(updatedStorage));
    return false;
  });

  const toggleCollapsed = () => {
    setIsCollapsed((prevState) => !prevState);
    if (localStorageKey && id) {
      localStorage.setItem(
        localStorageKey,
        JSON.stringify({
          ...(JSON.parse(localStorage.getItem(localStorageKey)) || {}),
          [id]: { isCollapsed: !isCollapsed },
        }),
      );
    }
  };
  const expand = () => setIsCollapsed(true);
  const collapse = () => setIsCollapsed(false);

  return { isCollapsed, toggleCollapsed, expand, collapse };
}
