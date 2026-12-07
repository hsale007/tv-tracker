import { timeConverter } from "../../utils/converters";
import StatItem from "./StatItem";
import StatsContainer from "./StatsContainer";

export default function MovieStats({ movieRuntime, watchItems }) {
  return (
    <StatsContainer>
      <StatItem title={"Total Plays"} stat={watchItems.length} />
      <StatItem
        title={"Time Watched"}
        stat={timeConverter(movieRuntime * watchItems.length)}
      />
    </StatsContainer>
  );
}
