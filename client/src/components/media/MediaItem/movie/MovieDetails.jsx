import {
  convertDate,
  formatNumber,
  getLanguageName,
  timeConverter,
} from "../../../../utils/converters";
import DetailContentTruncate from "../shared/MediaDetails.jsx/DetailContentTruncate";
import DetailsContentBasic from "../shared/MediaDetails.jsx/DetailsContentBasic";
import { mergeAndDedupeStudios } from "../../../../utils/mergeAndDedupe";
import MediaDetailsWrapper from "../shared/MediaDetails.jsx/MediaDetailsWrapper";
import DetailsRow from "../shared/MediaDetails.jsx/DetailsRowHeader";

export default function MovieDetails({ mediaData }) {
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
    <MediaDetailsWrapper>
      {directors.length > 0 && (
        <DetailContentTruncate details={directors} title={"Director"} />
      )}
      {writers.length > 0 && (
        <DetailContentTruncate
          title={"Writer"}
          details={writers}
        ></DetailContentTruncate>
      )}
      {mediaData.status && (
        <DetailContentTruncate details={[mediaData.status]} title={"Status"} />
      )}
      {mediaData.releaseDate && (
        <DetailContentTruncate
          details={[convertDate(mediaData.releaseDate)]}
          title={"Release Date"}
        />
      )}
      {mediaData.language && (
        <DetailContentTruncate
          details={[getLanguageName(mediaData.language)]}
          title={"Language"}
        />
      )}
      {mediaData.runtime !== 0 && (
        <DetailContentTruncate
          details={[timeConverter(mediaData.runtime)]}
          title={"Runtime"}
        />
      )}
      {mediaData.budget !== 0 && (
        <DetailContentTruncate
          details={
            mediaData.budget ? [`$${formatNumber(mediaData.budget)}`] : ["N/A"]
          }
          tooltip={
            mediaData.budget ? "$" + mediaData.budget.toLocaleString() : ""
          }
          title={"Budget"}
        />
      )}
      {mediaData.revenue !== 0 && (
        <DetailContentTruncate
          details={
            mediaData.revenue
              ? [`$${formatNumber(mediaData.revenue)}`]
              : ["N/A"]
          }
          tooltip={
            mediaData.revenue ? "$" + mediaData.revenue.toLocaleString() : ""
          }
          title={"Box Office"}
        />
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
          details={mergeAndDedupeStudios(mediaData.productionCompanies).map(
            (productionCompany) => productionCompany.name,
          )}
        ></DetailContentTruncate>
      )}
    </MediaDetailsWrapper>
  );
}
