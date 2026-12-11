import { useMovieHistoryActions } from "../../../hooks/history/useHistoryActions";
import { useGetMediaLists } from "../../../hooks/useUserLibrary";
import { isMediaReleased } from "../../../utils/mediaUtils";
import getHistoryActionConfig from "../../history/historyActionConfig";
import MoreOptionsDropdown from "../../shared/MoreOptionsDropdown";

export default function MediaCardMovieActions({ title, tmdbId, releaseDate }) {
  const mediaLists = useGetMediaLists({ tmdbId, mediaType: "movie" });

  const historyItemId = mediaLists?.history.id;

  const historyActions = useMovieHistoryActions({
    tmdbId,
    title,
    historyItemId,
  });

  const { options } = getHistoryActionConfig({
    actionType: "movie",
    displayTitle: title,
    historyActions,
    historyState: {
      isWatched: mediaLists?.history.isInHistory,
      isReleased: isMediaReleased(releaseDate),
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
