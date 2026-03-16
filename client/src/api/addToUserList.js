async function addToWatchlist({ type, mediaId, isWatched }) {
  let method;
  if (isWatched) method = "DELETE";
  else method = "POST";
  console.log(`lists/watchlist/items/${type}/${mediaId} ${method}`);
  try {
    const response = await fetch(
      `/api/lists/watchlist/items/${type}/${mediaId}`,
      {
        method: method,
      },
    );
    console.log(response);
    const data = await response.json();
    if (!response.ok) throw new Error(data.message);

    console.log(data);
    return data;
  } catch (error) {
    console.error(error);
    throw error;
  }
}

export { addToWatchlist };
