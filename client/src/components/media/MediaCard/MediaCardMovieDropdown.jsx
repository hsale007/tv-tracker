import { useMovieHistoryActions } from "../../../hooks/history/useHistoryActions";
import { useGetMediaLibrary } from "../../../hooks/useUserLibrary";
import { isMediaReleased } from "../../../utils/mediaUtils";
import getHistoryActionConfig from "../../history/historyActionConfig";
import MoreOptionsDropdown from "../../shared/MoreOptionsDropdown";

export default function MediaCardMovieActions({ title, tmdbId, releaseDate }) {
  const mediaLibrary = useGetMediaLibrary({ tmdbId, mediaType: "movie" });

  const historyItemId = mediaLibrary?.history?.id;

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
      isWatched: mediaLibrary?.history?.isInHistory ?? false,
      isReleased: isMediaReleased(releaseDate),
    },
  });

  return (
    <div className="absolute top-1 right-2 [&>button]:8 md:[&>button]:size-10">
      <MoreOptionsDropdown
        options={options}
        requireAuth={historyActions.requireAuth}
      />
    </div>
  );
}
