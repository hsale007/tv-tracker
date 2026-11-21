import { timeConverter } from "../../utils/converters";
import StatItem from "./StatItem";
import StatsContainer from "./StatsContainer";

export default function EpisodeStats({ episodeRuntime, watchEvents }) {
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
