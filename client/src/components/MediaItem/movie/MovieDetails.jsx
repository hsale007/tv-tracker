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

export default function MovieDetails({ mediaData }) {
  const item = mediaData.listItems[0];
  const cast = mediaData.cast;
  const directors = cast
    .filter((item) => item.job && item.job.toLowerCase() === "director")
    .map((d) => d.name);

  const writers = cast
    .filter(
      (item) =>
        item.job?.toLowerCase() === "writer" ||
        item.job?.toLowerCase() === "screenplay",
    )
    .map((w) => w.name);

  return (
    <div className="flex flex-col gap-4 max-w-[400px]">
      <h1 className="font-heading text-content border-b-2 border-b-primary font-bold text-xl tracking-wider">
        Details
      </h1>
      <div className="grid grid-cols-2  gap-x-15 gap-y-2">
        <DetailContentTruncate
          title={"Director"}
          details={directors}
        ></DetailContentTruncate>
        <DetailContentTruncate
          title={"Writer"}
          details={writers}
        ></DetailContentTruncate>
        <DetailsRow title={"Status"}>
          <DetailsContentBasic content={item.status} />
        </DetailsRow>
        <DetailsRow title={"Release Date"}>
          <DetailsContentBasic content={convertDate(item.releaseDate)} />
        </DetailsRow>
        <DetailsRow title={"Language"}>
          <DetailsContentBasic content={getLanguageName(item.language)} />
        </DetailsRow>
        <DetailsRow title={"Runtime"}>
          <DetailsContentBasic content={timeConverter(item.runtime)} />
        </DetailsRow>
        <DetailsRow title={"Budget"}>
          <DetailsContentBasic
            content={`${item.budget ? `$${formatNumber(item.budget)}` : "N/A"}`}
            tooltip={item.budget ? "$" + item.budget.toLocaleString() : ""}
          />
        </DetailsRow>
        <DetailsRow title={"Box Office"}>
          <DetailsContentBasic
            content={`${item.revenue ? `$${formatNumber(item.revenue)}` : "N/A"}`}
            tooltip={item.revenue ? "$" + item.revenue.toLocaleString() : ""}
          />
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
