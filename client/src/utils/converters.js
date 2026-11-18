import {
  differenceInCalendarDays,
  differenceInCalendarWeeks,
  format,
  parseISO,
  isToday,
  isValid,
  isYesterday,
} from "date-fns";

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function convertDate(date) {
  if (!date) return "N/A";
  const [year, month, day] = date.split("-");
  if (isNaN(month) || parseInt(month) < 1 || parseInt(month) > 12) return "N/A";
  return months[parseInt(month) - 1] + " " + day + ", " + year;
}

function timeConverter(time) {
  if (!time) return "N/A";
  const hours = Math.floor(time / 60);
  const mins = time % 60;
  return `${hours !== 0 ? `${hours}h ` : ""}${mins !== 0 ? `${mins}m` : ""} `;
}

function formatNumber(num) {
  if (isNaN(num)) return;
  const finalNum = parseInt(num);
  if (finalNum >= 1_000_000_000)
    return (finalNum / 1_000_000_000).toFixed(1).replace(/\.0$/, "") + "B";
  if (finalNum >= 1_000_000)
    return (finalNum / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";

  return finalNum.toLocaleString();
}

function getLanguageName(code) {
  const display = new Intl.DisplayNames(["en"], { type: "language" });
  return display.of(code);
}

function getFinalDateForHistory(dateString) {
  const dateToCheck = new Date(dateString);
  if (isNaN(dateToCheck.getTime())) return "N/A";

  const today = new Date();
  const daysAgo = differenceInCalendarDays(today, dateToCheck);

  if (daysAgo === 0) {
    return "Today";
  } else if (daysAgo === 1) {
    return "Yesterday";
  } else if (daysAgo < 7) {
    return format(dateToCheck, "EEEE");
  }

  const weeksAgo = differenceInCalendarWeeks(today, dateToCheck);

  if (weeksAgo === 1) {
    return "1 week ago";
  } else if (weeksAgo < 4) return `${weeksAgo} weeks ago`;

  return format(dateToCheck, "MMM d y");
}

function getFinalDateForHistorySidebar(dateString) {
  const date = parseISO(dateString);
  if (!isValid(date)) return "N/A";

  if (isToday(date)) return `Today at ${format(date, "h:mm a")}`;
  if (isYesterday(date)) return `Yesterday at ${format(date, "h:mm a")}`;

  const daysAgo = differenceInCalendarDays(new Date(), date);

  if (daysAgo < 7) return `${format(date, "EEEE 'at' h:mm a")}`;

  return format(date, "MMM d, yyyy 'at' h:mm a");
}

export {
  convertDate,
  timeConverter,
  formatNumber,
  getLanguageName,
  getFinalDateForHistory,
  getFinalDateForHistorySidebar,
};
