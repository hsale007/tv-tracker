async function toggleUserList({ type, tmdbId, inList, slug }) {
  let method;
  if (inList) method = "DELETE";
  else method = "POST";

  let response;

  try {
    response = await fetch(`/api/lists/${slug}/items/${type}/${tmdbId}`, {
      method: method,
    });
  } catch {
    const error = new Error("Unable to reach API");
    error.code = "NETWORK_ERROR";
    throw error;
  }
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  // // // console.log(data, method);
  return { data, method };
}

export { toggleUserList };
