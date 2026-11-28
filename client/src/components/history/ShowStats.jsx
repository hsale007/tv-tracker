import StatItem from "./StatItem";
import StatsContainer from "./StatsContainer";
import { getFinalDateForHistory, timeConverter } from "../../utils/converters";
import { getUniqueWatchedEpisodesSet } from "./historyHelpers";

export default function ShowStats({ watchEvents, episodeRuntimeMap }) {
  const totalTimeWatched = watchEvents.reduce((acc, watch) => {
    const runtime = episodeRuntimeMap.get(
      `${watch.seasonNumber}-${watch.episodeNumber}`,
    );
    return acc + runtime;
  }, 0);

  const totalEpisodesCount = episodeRuntimeMap?.size;
  const watchedEpisodesCount = getUniqueWatchedEpisodesSet(watchEvents).size;

  return (
    <StatsContainer>
      <StatItem
        title={"Show Progress"}
        stat={`${watchedEpisodesCount} / ${totalEpisodesCount}`}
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
