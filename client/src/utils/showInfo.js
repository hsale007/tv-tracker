import { timeConverter } from "./converters";

const totalRuntime = (seasons) => {
  return seasons
    .map((season) =>
      season.episodes.reduce((total, { runtime }) => runtime + total, 0),
    )
    .reduce((total, seasonRuntime) => total + seasonRuntime);
};

function getTotalLength(seasons) {
  if (!seasons) return "N/A";
  console.log("Seasons : ", seasons);

  const runtime = totalRuntime(seasons);

  return isNaN(runtime) ? "N/A" : timeConverter(runtime);
}

export { getTotalLength };
