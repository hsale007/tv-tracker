import { FaBookmark, FaHeart } from "react-icons/fa";
import TrailerButton from "./TrailerButton";
import { FaCheck } from "react-icons/fa6";
import MediaActionButton from "../../../shared/MediaActionButton";
import { useState } from "react";
import MoreOptionsDropdown from "../../../../shared/MoreOptionsDropdown";
import getHistoryActionConfig from "../../../../history/historyActionConfig";
import HistoryConfirmDialog from "../../../../history/HistoryConfirmDialog";

export default function MediaItemActions({
  displayTitle,
  actionType,
  trailer,
  historyActions,
  historyState,
  listActions,
  listState,
}) {
  const isMedia = actionType === "show" || actionType === "movie";

  const [waitingForConfirmaiton, setWaitingForConfirmation] = useState(false);
  const { isReleased, isWatched, isCompleted } = historyState;
  const { isInFavorites, isInWatchlist, areListActionsDisabled } =
    listState || {};
  const { confirmation, options, isAdding, isRemoving, historyTooltip } =
    getHistoryActionConfig({
      actionType,
      displayTitle,
      historyActions,
      historyState,
    });

  return (
    <div className="bg-black/50 max-w-max flex py-4 gap-6 px-6 rounded-3xl mt-auto">
      {waitingForConfirmaiton && (
        <HistoryConfirmDialog
          closeModal={() => setWaitingForConfirmation(false)}
          title={confirmation.title}
          message={confirmation.message}
          action={confirmation.action}
          onConfirm={confirmation.onConfirm}
        />
      )}

      <MediaActionButton
        disabled={!isReleased}
        mutatePending={isAdding || isRemoving}
        toolTip={historyTooltip}
        onClickFunc={() => {
          if (historyActions.requireAuth()) return;
          setWaitingForConfirmation(true);
        }}
      >
        <FaCheck
          size={36}
          className={`${isWatched ? "fill-branding" : "fill-white"}`}
        />
      </MediaActionButton>

      {isMedia && (
        <MediaActionButton
          disabled={areListActionsDisabled}
          mutatePending={listActions.listItemToggleIsPending}
          toolTip={`${isInWatchlist ? `Remove ${displayTitle} from watchlist` : `Add ${displayTitle} to watchlist`}`}
          onClickFunc={() =>
            listActions.handleListItemToggle({
              inList: isInWatchlist,
              slug: "watchlist",
            })
          }
        >
          <FaBookmark
            size={28}
            className={`${isInWatchlist ? "fill-branding" : "fill-white"}`}
          />
        </MediaActionButton>
      )}
      {isMedia && (
        <MediaActionButton
          disabled={areListActionsDisabled}
          mutatePending={listActions.listItemToggleIsPending}
          toolTip={`${isInFavorites ? `Remove ${displayTitle} from favorites` : `Add ${displayTitle} to favorites`}`}
          onClickFunc={() =>
            listActions.handleListItemToggle({
              inList: isInFavorites,
              slug: "favorites",
            })
          }
        >
          <FaHeart
            size={30}
            className={`${isInFavorites ? "fill-branding" : "fill-white"}`}
          />
        </MediaActionButton>
      )}

      {trailer && <TrailerButton trailer={trailer} />}

      <MoreOptionsDropdown
        iconSize={40}
        options={options}
        requireAuth={historyActions.requireAuth}
      />
    </div>
  );
}
