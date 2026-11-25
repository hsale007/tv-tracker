import CastList from "../shared/CastList";
import ShowInfo from "./ShowInfo";
import ShowDetails from "./ShowDetails";
import EpisodeListRow from "../shared/EpisodeListRow";
import MediaPoster from "../../shared/MediaPoster";
import useIsUnblurred from "../../../../hooks/useIsUnblurred";
import LoadingSpinnerPage from "../../../../pages/LoadingSpinnerPage";
import { useState } from "react";
import HistorySidebar from "../../../history/HistorySidebar";
import ShowProgressBar from "../../../history/ShowProgressBar";
import { useGetHistoryItem } from "../../../../hooks/useUserHistory";
import {
  getAiredEpisodes,
  getEpisodeRuntimeMap,
  getUniqueWatchedEpisodesCount,
  getWatchStatus,
} from "../../../history/historyHelpers";
import MediaItemLayout from "../MediaItemLayout";

export default function ShowItem({
  mediaData,
  mediaLists,
  slug,
  userSettings,
}) {
  const [historySidebarTarget, setHistorySidebarTarget] = useState(null);
  const { toggleBlur, isUnblurred } = useIsUnblurred();
  const historyItemId = mediaLists?.["history"]?.id;

  const hideSpoilers = userSettings?.spoilerSettings.hideEpisodeImage;

  const mediaHistory = useGetHistoryItem(historyItemId);

  if (mediaHistory.isLoading) return <LoadingSpinnerPage />;

  const posterUrl = mediaData.posterPath;

  const watchItems = mediaHistory?.data?.data?.historyItem?.watchItems;
  const episodeList = mediaData.seasons?.flatMap((season) => season.episodes);

  const airedEpisodes = getAiredEpisodes(episodeList);
  const episodeRuntimeMap = getEpisodeRuntimeMap(airedEpisodes);
  const uniqueWatchedEpisodesCount = getUniqueWatchedEpisodesCount(watchItems);
  const nextEpisodeNumber =
    mediaHistory?.data?.data?.historyItem?.showProgress?.nextEpisodeNumber;
  const nextEpisodeSeasonNumber =
    mediaHistory?.data?.data?.historyItem?.showProgress
      ?.nextEpisodeSeasonNumber;
  const showStatus = mediaHistory.data?.data?.historyItem?.media?.status;

  const { isCaughtUp, isCompleted } = getWatchStatus({
    airedEpisodesCount: airedEpisodes.length,
    watchedEpisodesCount: uniqueWatchedEpisodesCount,
    totalEpisodesCount: episodeList.length,
    status: showStatus,
  });

  return (
    <MediaItemLayout
      historySidebar={
        <HistorySidebar
          historySidebarTarget={historySidebarTarget}
          setHistorySidebarTarget={setHistorySidebarTarget}
          episodeRuntimeMap={episodeRuntimeMap}
        />
      }
      poster={
        <MediaPoster
          posterUrl={posterUrl}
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
                isCompleted={isCompleted}
                isCaughtUp={isCaughtUp}
              />
            )}
        </MediaPoster>
      }
      info={
        <ShowInfo
          mediaData={mediaData}
          mediaLists={mediaLists}
          setHistorySidebarTarget={setHistorySidebarTarget}
          historyItemId={historyItemId}
          nextEpisodeNumber={nextEpisodeNumber}
          nextEpisodeSeasonNumber={nextEpisodeSeasonNumber}
        />
      }
      details={<ShowDetails mediaData={mediaData} />}
      secondaryContent={<CastList cast={mediaData.cast} slug={slug} />}
      episodes={
        <EpisodeListRow
          mediaData={mediaData}
          slug={slug}
          isUnblurred={(episodeId) => isUnblurred(episodeId)}
          hideSpoilers={hideSpoilers}
          setIsUnblurred={(episodeId) => toggleBlur(episodeId)}
          historyItemId={historyItemId}
          setHistorySidebarTarget={setHistorySidebarTarget}
        />
      }
    ></MediaItemLayout>
  );
}
