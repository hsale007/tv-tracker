import {
  convertDate,
  formatNumber,
  getLanguageName,
  timeConverter,
} from "../../../utils/converters";
import DetailContentTruncate from "../shared/DetailContentTruncate";
import DetailsContentBasic from "../shared/DetailsContentBasic";
import DetailsRow from "../shared/DetailsRow";
import mergeAndDedupe from "../../../utils/mergeAndDedupe";
import { getTotalLength } from "../../../utils/showInfo";

export default function EpisodeDetails({ mediaData, episodeData }) {
  return (
    <div className="flex flex-col gap-4 max-w-[400px]">
      <h1 className="font-heading text-content border-b-2 border-b-primary font-bold text-xl tracking-wider">
        Details
      </h1>
      <div className="grid grid-cols-2  gap-x-15 gap-y-2">
        <DetailContentTruncate
          title={"Director"}
          details={episodeData.crew
            .filter((crew) => crew.job.toLowerCase() === "director")
            .map((director) => director.name)}
        ></DetailContentTruncate>
        <DetailContentTruncate
          title={"Writer"}
          details={episodeData.crew
            .filter((crew) => crew.job.toLowerCase() === "writer")
            .map((writer) => writer.name)}
        ></DetailContentTruncate>
        <DetailsRow title={"Season"}>
          <DetailsContentBasic content={episodeData.seasonNumber} />
        </DetailsRow>
        <DetailsRow title={"Episode"}>
          <DetailsContentBasic content={episodeData.episodeNumber} />
        </DetailsRow>
        <DetailsRow title={"Release Date"}>
          <DetailsContentBasic content={convertDate(episodeData.airDate)} />
        </DetailsRow>
        <DetailContentTruncate
          title={"Network"}
          details={mediaData.networks.map((network) => network.name)}
        ></DetailContentTruncate>
        <DetailsRow title={"Language"}>
          <DetailsContentBasic content={getLanguageName(mediaData.language)} />
        </DetailsRow>
        <DetailsRow title={"Runtime"}>
          <DetailsContentBasic content={timeConverter(episodeData.runtime)} />
        </DetailsRow>
        <DetailContentTruncate
          title={"Genre"}
          details={mediaData.genres.map((genre) => genre.name)}
        ></DetailContentTruncate>
        <DetailContentTruncate
          title={"Studio"}
          details={mergeAndDedupe(
            mediaData.productionCompanies.map(
              (productionCompany) => productionCompany.name,
            ),
          )}
        ></DetailContentTruncate>
      </div>
    </div>
  );
}
