function sortByPopularity(listItems) {
  return listItems.toSorted(
    (itemA, itemB) => itemB.popularity - itemA.popularity,
  );
}

export { sortByPopularity };
