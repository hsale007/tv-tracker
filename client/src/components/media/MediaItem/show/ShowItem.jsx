import CastList from "../shared/CastList";
import ShowInfo from "./ShowInfo";
import ShowDetails from "./ShowDetails";
import EpisodeListRow from "../shared/EpisodeListRow";
import MediaPoster from "../../shared/MediaPoster";
import MediaContainer from "../shared/MediaContainer";
import useIsUnblurred from "../../../../hooks/useIsUnblurred";
import MediaItemContainer from "../shared/MediaItemContainer";
import LoadingSpinnerPage from "../../../../pages/LoadingSpinnerPage";
import { useState } from "react";
import HistorySidebar from "../../../history/HistorySidebar";
import ShowProgressBar from "../../../history/ShowProgressBar";
import { useGetHistoryItem } from "../../../../hooks/useUserHistory";
import {
  getEpisodeRuntimeMap,
  getUniqueWatchedEpisodesCount,
} from "../../../history/historyHelpers";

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
  const episodeRuntimeMap = getEpisodeRuntimeMap(episodeList);
  const uniqueWatchedEpisodesCount = getUniqueWatchedEpisodesCount(watchItems);

  const nextEpisodeNumber =
    mediaHistory?.data?.data?.historyItem?.showProgress?.nextEpisodeNumber;
  const nextEpisodeSeasonNumber =
    mediaHistory?.data?.data?.historyItem?.showProgress
      ?.nextEpisodeSeasonNumber;

  return (
    <MediaItemContainer>
      <HistorySidebar
        historySidebarTarget={historySidebarTarget}
        setHistorySidebarTarget={setHistorySidebarTarget}
        episodeRuntimeMap={episodeRuntimeMap}
      />
      <MediaContainer>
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
                totalEpisodesCount={episodeRuntimeMap.size}
              />
            )}
        </MediaPoster>
        <ShowInfo
          mediaData={mediaData}
          mediaLists={mediaLists}
          setHistorySidebarTarget={setHistorySidebarTarget}
          historyItemId={historyItemId}
          nextEpisodeNumber={nextEpisodeNumber}
          nextEpisodeSeasonNumber={nextEpisodeSeasonNumber}
        />
        <ShowDetails mediaData={mediaData} />
      </MediaContainer>
      <CastList cast={mediaData.cast} slug={slug} />
      <EpisodeListRow
        mediaData={mediaData}
        slug={slug}
        isUnblurred={(episodeId) => isUnblurred(episodeId)}
        hideSpoilers={hideSpoilers}
        setIsUnblurred={(episodeId) => toggleBlur(episodeId)}
        historyItemId={historyItemId}
        setHistorySidebarTarget={setHistorySidebarTarget}
      />
    </MediaItemContainer>
  );
}
