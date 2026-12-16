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
  const { isReleased, isWatched, areHistoryActionsDisabled } = historyState;
  const {
    isInFavorites,
    isInWatchlist,
    areListActionsDisabled,
    watchlistId,
    favoritesId,
  } = listState || {};
  const { confirmation, options, isAdding, isRemoving, historyTooltip } =
    getHistoryActionConfig({
      actionType,
      displayTitle,
      historyActions,
      historyState,
    });
  console.log({ areListActionsDisabled });

  return (
    <div
      className="bg-black/50 w-full max-w-sm py-1.5 rounded-full grid grid-flow-col auto-cols-fr items-center mt-auto
  [&>button]:w-full [&>button]:max-w-12 [&>button]:aspect-square [&>button]:justify-self-center [&>button]:rounded-full 
  [&>button]:transition [&>button]:flex [&>button]:items-center [&>button]:justify-center"
    >
      {waitingForConfirmaiton && !areHistoryActionsDisabled && (
        <HistoryConfirmDialog
          closeModal={() => setWaitingForConfirmation(false)}
          title={confirmation.title}
          message={confirmation.message}
          action={confirmation.action}
          onConfirm={confirmation.onConfirm}
          isOpen={waitingForConfirmaiton}
        />
      )}

      <MediaActionButton
        disabled={!isReleased || areHistoryActionsDisabled}
        mutatePending={isAdding || isRemoving}
        toolTip={historyTooltip}
        onClickFunc={() => {
          if (historyActions.requireAuth()) return;
          setWaitingForConfirmation(true);
        }}
      >
        <FaCheck
          className={`${isWatched ? "fill-branding" : "fill-white"} shrink-0 size-8`}
        />
      </MediaActionButton>

      {isMedia && (
        <MediaActionButton
          disabled={areListActionsDisabled}
          mutatePending={listActions.listItemToggleIsPending}
          toolTip={`${isInWatchlist ? `Remove ${displayTitle} from watchlist` : `Add ${displayTitle} to watchlist`}`}
          onClickFunc={() =>
            listActions.handleListItemToggle({
              isInList: isInWatchlist,
              listSlug: "watchlist",
              listItemId: watchlistId,
            })
          }
        >
          <FaBookmark
            className={`${isInWatchlist ? "fill-branding" : "fill-white"} shrink-0 size-6`}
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
              isInList: isInFavorites,
              listSlug: "favorites",
              listItemId: favoritesId,
            })
          }
        >
          <FaHeart
            className={`${isInFavorites ? "fill-branding" : "fill-white"} shrink-0 size-6`}
          />
        </MediaActionButton>
      )}

      {trailer && <TrailerButton trailer={trailer} />}

      <MoreOptionsDropdown
        iconSize={36}
        options={options}
        requireAuth={historyActions.requireAuth}
        areHistoryActionsDisabled={areHistoryActionsDisabled}
      />
    </div>
  );
}
