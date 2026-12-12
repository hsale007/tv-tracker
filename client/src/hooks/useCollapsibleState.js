import { useEffect } from "react";
import { useState } from "react";
import { errorToast } from "../helpers/toast";

export default function useCollapsibleState(localStorageKey, id) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!localStorageKey) return;
    console.log(localStorageKey);
    try {
      const storage = JSON.parse(localStorage.getItem(localStorageKey)) || {};
      const collapsedState = storage[id]?.isCollapsed;
      if (collapsedState != undefined) return setIsCollapsed(collapsedState);
      const updatedStorage = { ...storage, [id]: { isCollapsed: false } };
      localStorage.setItem(localStorageKey, JSON.stringify(updatedStorage));
      setIsCollapsed(false);
    } catch (error) {
      console.error("Failed to save items to local storage: ", error);
      errorToast("Failed to get collapsed state");
      setIsCollapsed(false);
    }
  }, [localStorageKey, id]);
  /* eslint-disable react-hooks/set-state-in-effect */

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
