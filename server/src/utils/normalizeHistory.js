export default function normalizeRecentlyWatchedItems(watchedItems) {
  if (!watchedItems) return [];
  return watchedItems.map((item) => {
    const media = item?.historyItem?.media ?? null;
    delete item.historyItem;
    return { ...item, media };
  });
}

export { normalizeRecentlyWatchedItems };
