const getFromApi = async (url) => {
  let response;
  try {
    response = await fetch(url);
  } catch {
    const error = new Error("Unable to reach API");
    error.code = "NETWORK_ERROR";
    throw error;
  }

  const data = await response.json();
  console.log("DATA: ", data);
  if (!response.ok || !data) {
    const error = new Error(
      data?.message || "Something went wrong. Please try again later",
    );
    error.status = response.status;
    throw error;
  }
  return data;
};

export { getFromApi };
