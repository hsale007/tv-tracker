import { DateTime } from "luxon";

const getReleasedWatchedAt = (releaseDate, timeZone) => {
  return DateTime.fromISO(`${releaseDate}T22:00`, { zone: timeZone })
    .toUTC()
    .toJSDate();
};

const getDateInTimeZone = (timeZone) => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((part) => part.type === "year").value;
  const month = parts.find((part) => part.type === "month").value;
  const day = parts.find((part) => part.type === "day").value;

  return `${year}-${month}-${day}`;
};

const convertAirDateByTimeZone = (airDate, timeZone) => {
  return DateTime.fromISO(airDate, { zone: timeZone }).toUTC().toJSDate();
};

export { getReleasedWatchedAt, getDateInTimeZone, convertAirDateByTimeZone };
