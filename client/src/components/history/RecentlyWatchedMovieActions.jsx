import { useState } from "react";
import { useMovieHistoryActions } from "../../hooks/history/useHistoryActions";
import MoreOptionsDropdown from "../shared/MoreOptionsDropdown";
import getHistoryActionConfig from "./historyActionConfig";
import HistoryConfirmDialog from "./HistoryConfirmDialog";
import { FaCheck } from "react-icons/fa";
import MediaActionButton from "../media/shared/MediaActionButton";

export default function RecentlyWatchedMovieActions({ item, historyItemId }) {
  const [waitingForConfirmation, setWaitingForConfirmation] = useState(false);

  const historyActions = useMovieHistoryActions({
    tmdbId: item.media.tmdbId,
    title: item.media.title,
    historyItemId,
  });

  const { confirmation, options } = getHistoryActionConfig({
    actionType: "movie",
    displayTitle: item.media.title,
    historyActions,
    historyState: {
      isWatched: true,
      isReleased: true,
      isSingleWatch: true,
    },
  });

  return (
    <>
      <div className="absolute top-1 right-2">
        <MoreOptionsDropdown
          options={options}
          requireAuth={historyActions.requireAuth}
        />
      </div>
      <div className="size-6 lg:size-8">
        <MediaActionButton
          mutatePending={historyActions.isRemoving}
          onClickFunc={() => setWaitingForConfirmation(true)}
        >
          <FaCheck className={"fill-branding shrink-0 size-4 lg:size-5"} />
        </MediaActionButton>
      </div>

      {waitingForConfirmation && (
        <HistoryConfirmDialog
          title={confirmation.title}
          message={confirmation.message}
          action={confirmation.action}
          closeModal={() => setWaitingForConfirmation(false)}
          onConfirm={() => confirmation.onConfirm({ watchItemId: item.id })}
        />
      )}
    </>
  );
}
