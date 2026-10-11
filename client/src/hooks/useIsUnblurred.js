import { useState } from "react";

export default function useIsUnblurred() {
  const [isUnblurredSet, setIsUnblurredSet] = useState(new Set());
  console.log(isUnblurredSet);
  const toggleBlur = (episodeId) => {
    setIsUnblurredSet((prevSet) => {
      const updatedSet = new Set(prevSet);
      if (updatedSet.has(episodeId)) updatedSet.delete(episodeId);
      else updatedSet.add(episodeId);
      return updatedSet;
    });
  };

  const isUnblurred = (episodeId) => isUnblurredSet.has(episodeId);

  return { toggleBlur, isUnblurred };
}
