import {
  convertDate,
  getLanguageName,
  timeConverter,
} from "../../../../utils/converters";
import DetailContentTruncate from "../shared/MediaDetails.jsx/DetailContentTruncate";
import DetailsContentBasic from "../shared/MediaDetails.jsx/DetailsContentBasic";
import DetailsRow from "../shared/MediaDetails.jsx/DetailsRowHeader";
import { mergeAndDedupe } from "../../../../utils/mergeAndDedupe";

export default function EpisodeDetails({ mediaData, episodeData }) {
  const director = episodeData.crew
    .filter((crew) => crew.job.toLowerCase() === "director" && crew.name)
    .map((director) => director.name);
  const writer = episodeData.crew
    .filter((crew) => crew.job.toLowerCase() === "writer" && crew.name)
    .map((writer) => writer.name);
  return (
    <div className="flex flex-col gap-4 w-full col-span-2 2xl:col-span-1">
      <h1 className="font-heading text-content border-b-2 border-b-primary font-bold text-xl tracking-wider">
        Details
      </h1>
      <div className="grid grid-cols-2  gap-x-15 gap-y-2">
        {director.length > 0 && (
          <DetailContentTruncate
            title={"Director"}
            details={director}
          ></DetailContentTruncate>
        )}
        {writer.length > 0 && (
          <DetailContentTruncate
            title={"Writer"}
            details={writer}
          ></DetailContentTruncate>
        )}
        {episodeData.seasonNumber && (
          <DetailsRow title={"Season"}>
            <DetailsContentBasic content={episodeData.seasonNumber} />
          </DetailsRow>
        )}
        {episodeData.episodeNumber && (
          <DetailsRow title={"Episode"}>
            <DetailsContentBasic content={episodeData.episodeNumber} />
          </DetailsRow>
        )}
        {episodeData.airDate && (
          <DetailsRow title={"Release Date"}>
            <DetailsContentBasic content={convertDate(episodeData.airDate)} />
          </DetailsRow>
        )}
        {mediaData.networks.length > 0 && (
          <DetailContentTruncate
            title={"Network"}
            details={mediaData.networks.map((network) => network.name)}
          ></DetailContentTruncate>
        )}
        {mediaData.language && (
          <DetailsRow title={"Language"}>
            <DetailsContentBasic
              content={getLanguageName(mediaData.language)}
            />
          </DetailsRow>
        )}
        {episodeData.runtime && (
          <DetailsRow title={"Runtime"}>
            <DetailsContentBasic content={timeConverter(episodeData.runtime)} />
          </DetailsRow>
        )}
        {mediaData.genres.length > 0 && (
          <DetailContentTruncate
            title={"Genre"}
            details={mediaData.genres.map((genre) => genre.name)}
          ></DetailContentTruncate>
        )}
        {mediaData.productionCompanies.length > 0 && (
          <DetailContentTruncate
            title={"Studio"}
            details={mergeAndDedupe(
              mediaData.productionCompanies.map(
                (productionCompany) => productionCompany.name,
              ),
            )}
          ></DetailContentTruncate>
        )}
      </div>
    </div>
  );
}
