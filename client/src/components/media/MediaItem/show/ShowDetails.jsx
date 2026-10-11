import { convertDate, getLanguageName } from "../../../../utils/converters";
import DetailContentTruncate from "../shared/MediaDetails.jsx/DetailContentTruncate";
import { getTotalLength } from "../../../../utils/showInfo";
import MediaDetailsWrapper from "../shared/MediaDetails.jsx/MediaDetailsWrapper";

export default function ShowDetails({ mediaData, seasonData }) {
  const createdBy = mediaData.createdBy.map((creator) => creator.name);
  const networks = mediaData.networks.map((network) => network.name);
  return (
    <MediaDetailsWrapper>
      {mediaData.createdBy.length > 0 && (
        <DetailContentTruncate title={"Creator"} details={createdBy} />
      )}
      {mediaData.networks.length > 0 && (
        <DetailContentTruncate title={"Network"} details={networks} />
      )}
      {seasonData ? (
        <>
          {seasonData.airDate && (
            <DetailContentTruncate
              title={"Season Air Date"}
              details={convertDate(seasonData.airDate)}
            />
          )}
          {mediaData.language && (
            <DetailContentTruncate
              title={"Language"}
              details={getLanguageName(mediaData.language)}
            />
          )}
          {seasonData.seasonNumber !== 0 && (
            <DetailContentTruncate
              title={"Season"}
              details={seasonData.seasonNumber}
            />
          )}
          {seasonData.episodeCount !== 0 && (
            <DetailContentTruncate
              title={"Episodes"}
              details={seasonData.episodeCount}
            />
          )}
          {seasonData.episodes && (
            <DetailContentTruncate
              title={"Season Runtime"}
              details={getTotalLength([seasonData])}
            />
          )}
        </>
      ) : (
        <>
          {mediaData.releaseDate && (
            <DetailContentTruncate
              title={"Release Date"}
              details={convertDate(mediaData.releaseDate)}
            />
          )}
          {mediaData.status && (
            <DetailContentTruncate
              title={"Status"}
              details={mediaData.status}
            />
          )}
          {mediaData.seasonCount !== 0 && (
            <DetailContentTruncate
              title={"Seasons"}
              details={mediaData.seasonCount}
            />
          )}
          {mediaData.episodeCount !== 0 && (
            <DetailContentTruncate
              title={"Episodes"}
              details={mediaData.episodeCount}
            />
          )}
          {mediaData.language && (
            <DetailContentTruncate
              title={"Language"}
              details={getLanguageName(mediaData.language)}
            />
          )}
          {mediaData.seasons && (
            <DetailContentTruncate
              title={"Total Runtime"}
              details={getTotalLength(mediaData.seasons)}
            />
          )}
        </>
      )}
      {mediaData.genres.length > 0 && (
        <DetailContentTruncate
          title={"Genre"}
          details={mediaData.genres.map((genre) => genre.name)}
        />
      )}
      {mediaData.productionCompanies.length > 0 && (
        <DetailContentTruncate
          title={"Studio"}
          details={mediaData.productionCompanies.map(
            (productionCompany) => productionCompany.name,
          )}
        />
      )}
    </MediaDetailsWrapper>
  );
}
