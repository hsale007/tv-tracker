import { useShowHistoryActions } from "../../../hooks/history/useHistoryActions";
import { useGetMediaLists } from "../../../hooks/useUserLibrary";
import { isMediaReleased } from "../../../utils/mediaUtils";
import getHistoryActionConfig from "../../history/historyActionConfig";
import MoreOptionsDropdown from "../../shared/MoreOptionsDropdown";

export default function MediaCardShowActions({ title, tmdbId, releaseDate }) {
  const mediaLists = useGetMediaLists(tmdbId, "show");

  const historyItemId = mediaLists?.history.id;

  console.log({ mediaLists });

  const historyActions = useShowHistoryActions({
    tmdbId,
    title,
    historyItemId,
  });

  const { options } = getHistoryActionConfig({
    actionType: "show",
    displayTitle: title,
    historyActions,
    historyState: {
      isWatched: mediaLists?.history.isInHistory,
      isReleased: isMediaReleased(releaseDate),
      isCaughtUp: mediaLists?.history.status === "completed",
    },
  });

  return (
    <div className="absolute top-1 right-2">
      <MoreOptionsDropdown
        options={options}
        requireAuth={historyActions.requireAuth}
      />
    </div>
  );
}
