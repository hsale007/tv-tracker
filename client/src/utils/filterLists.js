function sortByPopularity(listItems) {
  if (!listItems) return;
  return listItems.toSorted(
    (itemA, itemB) => itemB.popularity - itemA.popularity,
  );
}

export { sortByPopularity };
