import { timeConverter } from "../../utils/converters";
import StatItem from "./StatItem";
import StatsContainer from "./StatsContainer";

export default function EpisodeStats({ episodeRuntime, watchItems }) {
  return (
    <StatsContainer>
      <StatItem title={"Total Plays"} stat={watchItems.length} />
      <StatItem
        title={"Time Watched"}
        stat={timeConverter(episodeRuntime * watchItems.length)}
      />
    </StatsContainer>
  );
}
