export default function normalizeHistoryItemCards(watchedItems) {
  if (!watchedItems) return [];
  console.log(watchedItems);
  return watchedItems.map((item) => {
    const media = item?.historyItem?.media ?? null;
    delete item.historyItem;
    return { ...item, media };
  });
}

export { normalizeHistoryItemCards };
