const fetchFromApiHelper = async (url) => {
  let response;
  try {
    response = await fetch(url);
  } catch {
    const error = new Error("Unable to reach API");
    error.code = "NETWORK_ERROR";
    throw error;
  }

  let data = await response.json();

  if (!response.ok || !data) {
    const error = new Error(
      data?.message || "Something went wrong. Please try again later",
    );
    error.status = response.status;
    throw error;
  }
  return data;
};

async function discoverLists() {
  const url = "/api/discovery";
  return fetchFromApiHelper(url);
}

async function discoverList(type, listName, page = 1) {
  const url = `/api/discovery/${type}/${listName}?page=${page}`;
  return fetchFromApiHelper(url);
}

async function search(type, query, page = 1) {
  const url = `/api/search?type=${type}&query=${query}&page=${page}`;
  await new Promise((resolve) => setTimeout(resolve, 2000));
  return fetchFromApiHelper(url);
}

async function mediaItem(type, id) {
  const url = `/api/discovery/tmdb/${type}/${id}`;
  return fetchFromApiHelper(url);
}

async function collectionList(id) {
  const url = `/api/discovery/tmdb/collection/${id}`;
  return fetchFromApiHelper(url);
}

export { discoverLists, discoverList, search, mediaItem, collectionList };
