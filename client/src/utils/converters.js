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
  console.log(date);
  if (!date) return "N/A";
  const [year, month, day] = date.split("-");
  if (isNaN(month) || parseInt(month) < 1 || parseInt(month) > 12) return "N/A";
  return months[parseInt(month) - 1] + " " + day + ", " + year;
}

function timeConverter(time) {
  console.log(time);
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

export { convertDate, timeConverter, formatNumber, getLanguageName };
