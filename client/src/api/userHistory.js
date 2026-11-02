export default async function getUserHistory() {
  try {
    const response = await fetch("/api/history/recently-watched");
    let data;
    try {
      data = await response.json();
    } catch {
      data = null;
    }
    console.log("DATA: ", data);
    if (!response.ok || !data) {
      const error = new Error(
        data?.message || "Something went wrong. Please try again later",
      );
      error.status = response.status;
      error.issues = data?.errors;
      throw error;
    }
    return data;
  } catch (error) {
    throw error;
  }
}
