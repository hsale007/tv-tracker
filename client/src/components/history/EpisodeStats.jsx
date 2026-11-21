import { timeConverter } from "../../utils/converters";
import StatItem from "./StatItem";
import StatsContainer from "./StatsContainer";

export default function EpisodeStats({ episodeRuntime, watchEvents }) {
  console.log("in episode stats");
  return (
    <StatsContainer>
      <StatItem title={"Total Plays"} stat={watchEvents.length} />
      <StatItem
        title={"Time Watched"}
        stat={timeConverter(episodeRuntime * watchEvents.length)}
      />
    </StatsContainer>
  );
}
