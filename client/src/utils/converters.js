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
  console.log(dateToCheck);
  if (isNaN(dateToCheck.getTime())) return "N/A";

  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const check = dateToCheck.toDateString();
  console.log(check);
  if (check === today.toDateString()) return "Today";
  else if (check === yesterday.toDateString()) return "Yesterday";

  return dateToCheck.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export {
  convertDate,
  timeConverter,
  formatNumber,
  getLanguageName,
  getFinalDateForHistory,
};
