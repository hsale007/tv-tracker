export default function normalizeHistoryItems(historyItems) {
  return historyItems.map(
    ({
      id,
      media,
      mediaId,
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
        mediaId,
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
