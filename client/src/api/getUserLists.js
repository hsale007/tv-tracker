export default async function getUserLists() {
  try {
    const response = await fetch("/api/lists");
    const data = response.ok && (await response.json());
    if (!response.ok) {
      const error = new Error(
        data.message || "Something went wrong. Please try again later",
      );
      error.status = response.status;
      throw error;
    }
    return data;
  } catch (error) {
    console.error("In api/getUserLists: ", error);
    throw error;
  }
}
