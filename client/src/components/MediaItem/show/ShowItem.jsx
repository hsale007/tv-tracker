import MediaPoster from "../shared/MediaPoster";
import CastList from "../shared/CastList";
import ShowInfo from "./ShowInfo";
import ShowDetails from "./ShowDetails";
import EpisodeList from "../shared/EpisodeList";

export default function ShowItem({ mediaData, userLists, slug, userSettings }) {
  return (
    <>
      <div className="grid grid-cols-[auto_1fr_auto] gap-10 max-w-[1550px]">
        <MediaPoster mediaData={mediaData} type={mediaData.type} />
        <ShowInfo mediaData={mediaData} userLists={userLists} />
        <ShowDetails mediaData={mediaData} />
      </div>

      <CastList cast={mediaData.cast} slug={slug} />
      <EpisodeList
        mediaData={mediaData}
        slug={slug}
        isBlured={userSettings.spoilerSettings.hideEpisodeImage}
      />
    </>
  );
}
