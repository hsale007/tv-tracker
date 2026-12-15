import { FaCheck } from "react-icons/fa";
import { useEpisodeHistoryActions } from "../../hooks/history/useHistoryActions";
import MediaActionButton from "../media/shared/MediaActionButton";
import MoreOptionsDropdown from "../shared/MoreOptionsDropdown";
import HistoryConfirmDialog from "./HistoryConfirmDialog";
import { useState } from "react";
import { useIsEpisodePending } from "../../hooks/history/useAddToHistory";
import getHistoryActionConfig from "./historyActionConfig";

export default function EpisodeHistoryAction({
  tmdbId,
  episodeItem,
  setHistorySidebarTarget,
  historyItemId,
  historyState,
  includeWatchedUntilHere = true,
}) {
  const {
    tmdbId: episodeId,
    seasonNumber,
    episodeNumber,
    title: episodeTitle,
    watchId,
  } = episodeItem;

  const episodeActions = useEpisodeHistoryActions({
    tmdbId,
    seasonNumber,
    episodeNumber,
    episodeId,
    setHistorySidebarTarget,
    historyItemId,
    episodeTitle,
  });

  const [waitingForConfirmation, setWaitingForConfirmation] = useState(false);

  const isPending = useIsEpisodePending(tmdbId, episodeNumber, seasonNumber);

  const { confirmation, options } = getHistoryActionConfig({
    actionType: "episode",
    historyState,
    displayTitle: episodeTitle,
    historyActions: episodeActions,
    includeWatchedUntilHere,
  });

  return (
    <>
      <div className="absolute top-1 right-2">
        <MoreOptionsDropdown
          options={options}
          requireAuth={episodeActions.requireAuth}
        />
      </div>
      <div className="size-8 lg:size-10">
        <MediaActionButton
          disabled={!historyState.isReleased}
          mutatePending={isPending}
          onClickFunc={() => setWaitingForConfirmation(true)}
        >
          <FaCheck
            className={`${historyState.isWatched ? "fill-branding" : "fill-white"} shrink-0 size-4 lg:size-5`}
          />
        </MediaActionButton>
      </div>

      {waitingForConfirmation && (
        <HistoryConfirmDialog
          title={confirmation.title}
          message={confirmation.message}
          action={confirmation.action}
          closeModal={() => setWaitingForConfirmation(false)}
          onConfirm={
            historyState.isSingleWatch
              ? () => confirmation.onConfirm({ watchItemId: watchId })
              : confirmation.onConfirm
          }
          isOpen={waitingForConfirmation}
        />
      )}
    </>
  );
}
