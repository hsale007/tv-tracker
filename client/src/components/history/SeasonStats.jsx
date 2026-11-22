import StatItem from "./StatItem";
import StatsContainer from "./StatsContainer";
import { getFinalDateForHistory, timeConverter } from "../../utils/converters";

export default function SeasonStats({ watchEvents, episodeRuntimeMap }) {
  const totalTimeWatched = watchEvents.reduce((acc, watch) => {
    const runtime = episodeRuntimeMap.get(
      `${watch.seasonNumber}-${watch.episodeNumber}`,
    );
    return acc + runtime;
  }, 0);

  const episodesCount = episodeRuntimeMap?.size;
  const watchedEpisodesCount = new Set(
    watchEvents.map((watch) => watch.episodeId),
  ).size;

  return (
    <StatsContainer>
      <StatItem
        title={"Season Progress"}
        stat={`${episodesCount} / ${watchedEpisodesCount}`}
      />
      <StatItem title="Time Watched" stat={timeConverter(totalTimeWatched)} />
      <StatItem title={"Total Plays"} stat={watchEvents.length} />
      <StatItem
        title={"First Watched"}
        stat={getFinalDateForHistory(watchEvents.at(-1).watchedAt)}
      />
    </StatsContainer>
  );
}
