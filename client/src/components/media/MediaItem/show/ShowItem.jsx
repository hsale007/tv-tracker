import CastList from "../shared/CastList";
import ShowInfo from "./ShowInfo";
import ShowDetails from "./ShowDetails";
import EpisodeListRow from "../shared/EpisodeListRow";
import MediaPoster from "../../shared/MediaPoster";
import useIsUnblurred from "../../../../hooks/useIsUnblurred";
import ShowProgressBar from "../../../history/ShowProgressBar";
import { useGetHistoryItem } from "../../../../hooks/history/useGetHistory";
import {
  getAiredEpisodes,
  getEpisodeRuntimeMap,
  getFinalShowProgress,
  getUniqueWatchedEpisodesSet,
} from "../../../history/historyHelpers";
import MediaItemLayout from "../MediaItemLayout";
import { isMediaReleased } from "../../../../utils/mediaUtils";

export default function ShowItem({
  mediaData,
  mediaLibrary,
  slug,
  userSettings,
}) {
  const { toggleBlur, isUnblurred } = useIsUnblurred();
  const historyItemId = mediaLibrary?.history?.id;
  const hideSpoilers = userSettings?.spoilerSettings?.hideEpisodeImage;
  const mediaHistory = useGetHistoryItem(historyItemId);

  const historyItem = mediaHistory.data?.data?.historyItem;
  const watchItems = historyItem?.watchItems;
  const showProgress = historyItem?.showProgress;
  const showStatus = historyItem?.media?.status;
  const episodeList = mediaData.seasons?.flatMap((season) => season.episodes);

  const airedEpisodes = getAiredEpisodes(episodeList);
  const episodeRuntimeMap = getEpisodeRuntimeMap(airedEpisodes);
  const uniqueWatchedEpisodesSet = getUniqueWatchedEpisodesSet(watchItems);
  const uniqueWatchedEpisodesCount = uniqueWatchedEpisodesSet.size;

  const historyState = {
    ...getFinalShowProgress({
      airedEpisodesCount: airedEpisodes.length,
      watchedEpisodesCount: uniqueWatchedEpisodesCount,
      totalEpisodesCount: episodeList.length,
      showStatus,
    }),
    isWatched: mediaLibrary?.history?.isInHistory ?? false,
    isReleased: isMediaReleased(mediaData.releaseDate),
    areHistoryActionsDisabled: mediaLibrary !== null && !mediaLibrary.history,
  };

  console.log({ mediaHistory });

  return (
    <MediaItemLayout
      poster={
        <MediaPoster
          posterUrl={mediaData.posterPath}
          title={mediaData.title}
          id={mediaData.id}
          type={"show"}
        >
          {watchItems &&
            uniqueWatchedEpisodesCount > 0 &&
            episodeRuntimeMap.size > 0 && (
              <ShowProgressBar
                watchEpisodesCount={uniqueWatchedEpisodesCount}
                airedEpisodesCount={episodeRuntimeMap.size}
                isCompleted={historyState.isCompleted}
                isCaughtUp={historyState.isCaughtUp}
              />
            )}
        </MediaPoster>
      }
      info={
        <ShowInfo
          mediaData={mediaData}
          mediaLibrary={mediaLibrary}
          historyItemId={historyItemId}
          historyState={historyState}
          showProgress={showProgress}
        />
      }
      details={<ShowDetails mediaData={mediaData} />}
      secondaryContent={<CastList cast={mediaData.cast} slug={slug} />}
      episodes={
        <>
          {(!mediaHistory.isFetching || mediaHistory.data) && (
            <EpisodeListRow
              mediaData={mediaData}
              slug={slug}
              spoilerControls={{
                isUnblurred: (episodeId) => isUnblurred(episodeId),
                hideSpoilers: hideSpoilers,
                setIsUnblurred: (episodeId) => toggleBlur(episodeId),
              }}
              historyItemId={historyItemId}
              showProgress={showProgress}
              watchedEpisodesSet={uniqueWatchedEpisodesSet}
            />
          )}
        </>
      }
    ></MediaItemLayout>
  );
}
