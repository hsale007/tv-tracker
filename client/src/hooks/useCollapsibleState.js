import { useEffect } from "react";
import { useState } from "react";
import { errorToast } from "../helpers/toast";

export default function useCollapsibleState(localStorageKey, id) {
  const [isCollapsed, setIsCollapsed] = useState(undefined);

  useEffect(() => {
    if (!localStorageKey || !id) return;
    try {
      const storage = JSON.parse(localStorage.getItem(localStorageKey)) || {};
      const collapsedState = storage[id]?.isCollapsed;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (collapsedState != undefined) return setIsCollapsed(collapsedState);
      const updatedStorage = { ...storage, [id]: { isCollapsed: false } };
      localStorage.setItem(localStorageKey, JSON.stringify(updatedStorage));
      setIsCollapsed(false);
    } catch (error) {
      errorToast("Failed to get collapsed state");
    }
  }, [localStorageKey, id]);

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
  const expand = () => setIsCollapsed(false);
  const collapse = () => setIsCollapsed(true);

  return { isCollapsed, toggleCollapsed, expand, collapse };
}
