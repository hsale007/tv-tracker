export function mergeAndDedupe(listA, listB) {
  const map = new Map();
  if (listA)
    listA
      .map((item) => [`${item.tmdbId}-${item?.type}`, item])
      .forEach(([key, value]) => map.set(key, value));

  if (listB)
    listB
      .map((item) => [`${item.tmdbId}-${item?.type}`, item])
      .forEach(([key, value]) => map.set(key, value));

  return [...map.values()];
}

export function mergeAndDedupeCast(listA, listB) {
  const map = new Map();
  if (listA)
    listA
      .map((item) => [`${item.id}`, item])
      .forEach(([key, value]) => map.set(key, value));

  if (listB)
    listB
      .map((item) => [`${item.id}`, item])
      .forEach(([key, value]) => map.set(key, value));

  return [...map.values()];
}

export function mergeAndDedupeStudios(listA, listB) {
  console.log(listA, listB);
  const map = new Map();
  if (listA)
    listA
      .map((item) => [`${item.id}`, item])
      .forEach(([key, value]) => map.set(key, value));

  if (listB)
    listB
      .map((item) => [`${item.id}`, item])
      .forEach(([key, value]) => map.set(key, value));

  return [...map.values()];
}

export function removeDuplicates(listItems) {
  const map = new Map();
  if (listItems)
    listItems
      .map((item) => [`${item.tmdbId}-${item?.type}`, item])
      .forEach(([key, value]) => map.set(key, value));

  return [...map.values()];
}
