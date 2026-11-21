import { timeConverter } from "../../utils/converters";
import StatItem from "./StatItem";
import StatsContainer from "./StatsContainer";

export default function MovieStats({ movieRuntime, watchEvents }) {
  console.log("in movie stats");
  return (
    <StatsContainer>
      <StatItem title={"Total Plays"} stat={watchEvents.length} />
      <StatItem
        title={"Time Watched"}
        stat={timeConverter(movieRuntime * watchEvents.length)}
      />
    </StatsContainer>
  );
}
