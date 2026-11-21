import CastList from "../shared/CastList";
import ShowInfo from "./ShowInfo";
import ShowDetails from "./ShowDetails";
import EpisodeListRow from "../shared/EpisodeListRow";
import { Navigate } from "react-router";
import MediaPoster from "../../shared/MediaPoster";
import MediaContainer from "../shared/MediaContainer";
import useIsUnblurred from "../../../../hooks/useIsUnblurred";
import MediaItemContainer from "../shared/MediaItemContainer";
import { useGetHistoryItem } from "../../../../hooks/useUserHistory";
import LoadingSpinnerPage from "../../../../pages/LoadingSpinnerPage";
import { useState } from "react";
import HistorySidebar from "../../../history/HistorySidebar";

export default function ShowItem({
  mediaData,
  mediaLists,
  slug,
  userSettings,
  season,
}) {
  const [historySidebarTarget, setHistorySidebarTarget] = useState(null);
  const { toggleBlur, isUnblurred } = useIsUnblurred();
  const historyItem = useGetHistoryItem(mediaLists?.["history"]?.id);

  const seasonData = mediaData.seasons?.find(
    ({ seasonNumber }) => seasonNumber === parseInt(season),
  );
  const hideSpoilers = userSettings?.spoilerSettings.hideEpisodeImage;

  if (season && !seasonData) return <Navigate to={`/show/${slug}`} replace />;

  const posterUrl =
    seasonData && seasonData.posterPath
      ? seasonData.posterPath
      : mediaData.posterPath;
  if (historyItem.isLoading) return <LoadingSpinnerPage />;
  console.log(historyItem);
  const nextEpisodeInfo = historyItem.data?.data?.historyItem.showProgress;
  console.log(nextEpisodeInfo);

  const episodeRuntimeMap = new Map();

  mediaData.seasons
    .flatMap((season) => season.episodes)
    .forEach((episode) =>
      episodeRuntimeMap.set(
        `${episode.seasonNumber}-${episode.episodeNumber}`,
        episode.runtime,
      ),
    );

  console.log(episodeRuntimeMap);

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
        />
        <ShowInfo
          mediaData={mediaData}
          mediaLists={mediaLists}
          seasonData={seasonData}
          slug={slug}
          setHistorySidebarTarget={setHistorySidebarTarget}
          historyItemId={mediaLists?.["history"]?.id}
          nextEpisodeSeasonNumber={nextEpisodeInfo?.nextEpisodeSeasonNumber}
          nextEpisodeNumber={nextEpisodeInfo?.nextEpisodeNumber}
        />
        <ShowDetails mediaData={mediaData} seasonData={seasonData} />
      </MediaContainer>
      <CastList cast={mediaData.cast} slug={slug} />
      <EpisodeListRow
        mediaData={mediaData}
        slug={slug}
        season={seasonData?.seasonNumber}
        isUnblurred={(episodeId) => isUnblurred(episodeId)}
        hideSpoilers={hideSpoilers}
        setIsUnblurred={(episodeId) => toggleBlur(episodeId)}
        historyItemId={mediaLists?.["history"]?.id}
        nextEpisodeSeasonNumber={nextEpisodeInfo?.nextEpisodeSeasonNumber}
        nextEpisodeNumber={nextEpisodeInfo?.nextEpisodeNumber}
        setHistorySidebarTarget={setHistorySidebarTarget}
      />
    </MediaItemContainer>
  );
}
