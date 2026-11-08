import { DateTime } from "luxon";

const getReleasedWatchedAt = (releaseDate, timeZone) => {
  return DateTime.fromISO(`${releaseDate}T22:00`, { zone: timeZone })
    .toUTC()
    .toJSDate();
};

export { getReleasedWatchedAt };
