function sortByPopularity(listItems) {
  if (!listItems) return;
  return listItems.toSorted(
    (itemA, itemB) => itemB.popularity - itemA.popularity,
  );
}

function filterByType(type, listItems) {
  if (type === "media") return listItems;
  else return listItems.filter((item) => item.type === type);
}

export { sortByPopularity, filterByType };
