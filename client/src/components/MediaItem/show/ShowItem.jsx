import MediaPoster from "../shared/MediaPoster";
import CastList from "../shared/CastList";
import ShowInfo from "./ShowInfo";
import ShowDetails from "./ShowDetails";
import EpisodeList from "./EpisodeList";

export default function ShowItem({ mediaData, userLists }) {
  const item = mediaData.listItems[0];
  console.log(item);
  return (
    <>
      <div className="grid grid-cols-[auto_1fr_auto] gap-10 max-w-[1550px]">
        <MediaPoster item={item} />
        <ShowInfo mediaData={mediaData} userLists={userLists} />
        <ShowDetails item={item} />
      </div>

      <CastList cast={mediaData.cast} />
      <EpisodeList item={item} />
    </>
  );
}
