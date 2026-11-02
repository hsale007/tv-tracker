import MediaCard from "../media/MediaCard/MediaCard";

export default function HistoryCard({ item }) {
  //   console.log(item);
  const finalItem = {
    media: {
      type: item.media.type,
      posterPath: item.stillPath || item.media.backdropPath,
      tmdbId: item.media.tmdbId,
      title: item.media.title,
    },
  };
  console.log(finalItem);
  return <MediaCard item={finalItem} type={"history"}></MediaCard>;
}
