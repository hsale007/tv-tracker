async function discoverLists() {
  // console.log("Query FN: Starting request");
  try {
    const response = await fetch("/api/discovery");
    let data;
    // console.log("Query FN: HTTP STATUS: ", response.status);

    try {
      data = await response.json();
    } catch {
      data = null;
    }
    // console.log("Query FN: Received Data: ", data);

    if (!response.ok || !data) {
      const error = new Error(
        data?.message || "Something went wrong. Please try again later",
      );
      error.status = response.status;
      throw error;
    }
    return data;
  } catch (error) {
    throw error;
  }
}

async function discoverList(type, listName, page = 1) {
  try {
    const response = await fetch(
      `/api/discovery/${type}/${listName}?page=${page}`,
    );
    let data;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok || !data) {
      const error = new Error(
        data?.message || "Something went wrong. Please try again later",
      );
      error.status = response.status;
      throw error;
    }
    return data;
  } catch (error) {
    throw error;
  }
}

async function search(type, query, page) {
  try {
    const response = await fetch(
      `/api/search?type=${type}&query=${query}&page=${page}`,
    );
    let data;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok || !data) {
      const error = new Error(
        data?.message || "Something went wrong. Please try again later",
      );
      error.status = response.status;
      throw error;
    }
    return data;
  } catch (error) {
    throw error;
  }
}

async function mediaItem(type, id) {
  try {
    const response = await fetch(`/api/discovery/tmdb/${type}/${id}`);
    let data;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok || !data) {
      const error = new Error(
        data?.message || "Something went wrong. Please try again later",
      );
      error.status = response.status;
      throw error;
    }
    return data;
  } catch (error) {
    throw error;
  }
}

async function collectionList(id) {
  try {
    const response = await fetch(`/api/discovery/tmdb/collection/${id}`);
    let data;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok || !data) {
      const error = new Error(
        data?.message || "Something went wrong. Please try again later",
      );
      error.status = response.status;
      throw error;
    }
    return data;
  } catch (error) {
    throw error;
  }
}

export { discoverLists, discoverList, search, mediaItem, collectionList };
