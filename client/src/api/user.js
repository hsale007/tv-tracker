async function getUser() {
  try {
    const response = await fetch("/api/auth/whoami");
    if (response.status >= 500) {
      const error = new Error("Something went wrong. Please try again later");
      error.status = response.status;
      throw error;
    }
    const data = await response.json();
    if (!response.ok) {
      if (data) return null;
    }
    return data;
  } catch (error) {
    throw error;
  }
}

export { getUser };
