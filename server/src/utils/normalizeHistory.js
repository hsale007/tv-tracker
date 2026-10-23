export default function normalizeHistoryItems(historyItems) {
  return historyItems.map(
    ({
      id,
      media,
      nextEpisodeId,
      nextEpisodeNumber,
      nextEpisodeSeasonNumber,
      nextEpisodeTitle,
      watchItems,
      episodeHistory,
    }) => {
      if (!media) throw new Error("Something went wrong with history");
      return {
        id,
        ...media,
        ...(media.type === "movie"
          ? { watchItems }
          : {
              episodeHistory,
              nextEpisodeId,
              nextEpisodeNumber,
              nextEpisodeSeasonNumber,
              nextEpisodeTitle,
            }),
      };
    },
  );
}
