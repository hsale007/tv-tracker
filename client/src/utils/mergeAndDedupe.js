export default function mergeAndDedupe(listA, listB) {
  const map = new Map();
  if (listA)
    listA
      .map((item) => [`${item.id}-${item?.type}`, item])
      .forEach(([key, value]) => map.set(key, value));

  if (listB)
    listB
      .map((item) => [`${item.id}-${item?.type}`, item])
      .forEach(([key, value]) => map.set(key, value));

  return [...map.values()];
}
