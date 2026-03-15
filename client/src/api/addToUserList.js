async function addToWatchlist({ type, mediaId }) {
  console.log(`lists/watchlist/items/${type}/${mediaId}`);
  try {
    const response = await fetch(
      `/api/lists/watchlist/items/${type}/${mediaId}`,
      {
        method: "POST",
      },
    );
    console.log(response);
    if (!response.ok) throw new Error("BADKFNEWRJIBN");
    const data = await response.json();
    console.log(data);
    return data;
  } catch (error) {
    console.error(error);
    throw error;
  }
}

export { addToWatchlist };
