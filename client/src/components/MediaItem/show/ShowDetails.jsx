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

export default function ShowDetails({ item }) {
  return (
    <div className="flex flex-col gap-4 max-w-[400px]">
      <h1 className="font-heading text-content border-b-2 border-b-primary font-bold text-xl tracking-wider">
        Details
      </h1>
      <div className="grid grid-cols-2  gap-x-15 gap-y-2">
        <DetailContentTruncate
          title={"Creator"}
          details={item.createdBy.map((creator) => creator.name)}
        ></DetailContentTruncate>
        <DetailContentTruncate
          title={"Network"}
          details={item.networks.map((network) => network.name)}
        ></DetailContentTruncate>
        <DetailsRow title={"Release Date"}>
          <DetailsContentBasic content={convertDate(item.releaseDate)} />
        </DetailsRow>
        <DetailsRow title={"Status"}>
          <DetailsContentBasic content={item.status} />
        </DetailsRow>
        <DetailsRow title={"Seasons"}>
          <DetailsContentBasic content={item.seasonCount} />
        </DetailsRow>
        <DetailsRow title={"Episodes"}>
          <DetailsContentBasic content={item.episodeCount} />
        </DetailsRow>
        <DetailsRow title={"Language"}>
          <DetailsContentBasic content={getLanguageName(item.language)} />
        </DetailsRow>
        <DetailsRow title={"Total Runtime"}>
          <DetailsContentBasic content={getTotalLength(item.seasons)} />
        </DetailsRow>
        <DetailContentTruncate
          title={"Genre"}
          details={item.genres.map((genre) => genre.name)}
        ></DetailContentTruncate>
        <DetailContentTruncate
          title={"Studio"}
          details={mergeAndDedupe(
            item.productionCompanies.map(
              (productionCompany) => productionCompany.name,
            ),
          )}
        ></DetailContentTruncate>
      </div>
    </div>
  );
}
