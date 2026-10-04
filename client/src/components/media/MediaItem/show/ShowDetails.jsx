import { convertDate, getLanguageName } from "../../../../utils/converters";
import DetailContentTruncate from "../shared/MediaDetails.jsx/DetailContentTruncate";
import DetailsContentBasic from "../shared/MediaDetails.jsx/DetailsContentBasic";
import DetailsRow from "../shared/MediaDetails.jsx/DetailsRowHeader";
import { mergeAndDedupe } from "../../../../utils/mergeAndDedupe";
import { getTotalLength } from "../../../../utils/showInfo";

export default function ShowDetails({ mediaData, seasonData }) {
  return (
    <div className="flex flex-col gap-4 w-full col-span-2 xl:col-span-1">
      <h1 className="font-heading text-content border-b-2 border-b-primary font-bold text-xl tracking-wider">
        Details
      </h1>
      <div className="grid grid-cols-2  gap-x-15 gap-y-2">
        {mediaData.createdBy.length > 0 && (
          <DetailContentTruncate
            title={"Creator"}
            details={mediaData.createdBy.map((creator) => creator.name)}
          ></DetailContentTruncate>
        )}
        {mediaData.networks.length > 0 && (
          <DetailContentTruncate
            title={"Network"}
            details={mediaData.networks.map((network) => network.name)}
          ></DetailContentTruncate>
        )}

        {seasonData ? (
          <>
            {seasonData.airDate && (
              <DetailsRow title={"Season Air Date"}>
                <DetailsContentBasic
                  content={convertDate(seasonData.airDate)}
                />
              </DetailsRow>
            )}
            {mediaData.language && (
              <DetailsRow title={"Language"}>
                <DetailsContentBasic
                  content={getLanguageName(mediaData.language)}
                />
              </DetailsRow>
            )}
            {seasonData.seasonNumber !== 0 && (
              <DetailsRow title={"Season"}>
                <DetailsContentBasic content={seasonData.seasonNumber} />
              </DetailsRow>
            )}
            {seasonData.episodeCount !== 0 && (
              <DetailsRow title={"Episodes"}>
                <DetailsContentBasic content={seasonData.episodeCount} />
              </DetailsRow>
            )}
            {seasonData.episodes && (
              <DetailsRow title={"Season Runtime"}>
                <DetailsContentBasic content={getTotalLength([seasonData])} />
              </DetailsRow>
            )}
          </>
        ) : (
          <>
            {mediaData.releaseDate && (
              <DetailsRow title={"Release Date"}>
                <DetailsContentBasic
                  content={convertDate(mediaData.releaseDate)}
                />
              </DetailsRow>
            )}
            {mediaData.status && (
              <DetailsRow title={"Status"}>
                <DetailsContentBasic content={mediaData.status} />
              </DetailsRow>
            )}
            {mediaData.seasonCount !== 0 && (
              <DetailsRow title={"Seasons"}>
                <DetailsContentBasic content={mediaData.seasonCount} />
              </DetailsRow>
            )}
            {mediaData.episodeCount !== 0 && (
              <DetailsRow title={"Episodes"}>
                <DetailsContentBasic content={mediaData.episodeCount} />
              </DetailsRow>
            )}
            {mediaData.language && (
              <DetailsRow title={"Language"}>
                <DetailsContentBasic
                  content={getLanguageName(mediaData.language)}
                />
              </DetailsRow>
            )}
            {mediaData.seasons && (
              <DetailsRow title={"Total Runtime"}>
                <DetailsContentBasic
                  content={getTotalLength(mediaData.seasons)}
                />
              </DetailsRow>
            )}
          </>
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
