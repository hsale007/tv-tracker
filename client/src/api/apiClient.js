import { ApiError } from "../utils/ApiError";

export async function requestFromApi(path, options = {}) {
  let response;
  try {
    response = await fetch(`${import.meta.env.VITE_API_URL}${path}`, {
      ...options,
      credentials: "include",
    });
  } catch {
    throw new ApiError("Unable to reach API", undefined, "NETWORK_ERROR");
  }

  const data = await response.json();

  if (!response.ok || !data) {
    console.log(response.status, data.code);
    throw new ApiError(
      (data?.code && data?.message) ||
        "Something went wrong. Please try again later",
      response.status,
      data?.code,
      data?.errors ?? [],
    );
  }

  return data;
}
