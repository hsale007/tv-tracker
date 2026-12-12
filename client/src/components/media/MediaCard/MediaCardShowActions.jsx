import { useGetHistoryItem } from "../../../hooks/history/useGetHistory";
import { useShowHistoryActions } from "../../../hooks/history/useHistoryActions";
import { useGetMediaLibrary } from "../../../hooks/useUserLibrary";
import { isMediaReleased } from "../../../utils/mediaUtils";
import getHistoryActionConfig from "../../history/historyActionConfig";
import MoreOptionsDropdown from "../../shared/MoreOptionsDropdown";

export default function MediaCardShowActions({ title, tmdbId, releaseDate }) {
  const mediaLibrary = useGetMediaLibrary({ tmdbId, mediaType: "show" });
  const historyItemId = mediaLibrary?.history?.id;
  const mediaHistory = useGetHistoryItem(historyItemId);
  const showProgress = mediaHistory.data?.data.historyItem?.showProgress;
  const { nextEpisodeNumber, nextEpisodeSeasonNumber } = showProgress || {};

  const historyActions = useShowHistoryActions({
    tmdbId,
    title,
    historyItemId,
    nextEpisodeNumber,
    nextEpisodeSeasonNumber,
  });

  const { options } = getHistoryActionConfig({
    actionType: "show",
    displayTitle: title,
    historyActions,
    historyState: {
      isWatched: mediaLibrary?.history?.isInHistory ?? false,
      isReleased: isMediaReleased(releaseDate),
      isCaughtUp: mediaLibrary?.history?.status === "completed",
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
