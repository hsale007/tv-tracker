async function getUser() {
  let response;
  try {
    response = await fetch("/api/auth/whoami");
  } catch {
    const error = new Error("Unable to reach API");
    error.code = "NETWORK_ERROR";
    throw error;
  }
  let data = await response.json();
  if (!response.ok || !data) {
    if (response.status === 401) return null;
    const error = new Error(
      data?.message || "Something went wrong. Please try again later",
    );
    error.status = response.status;
    error.issues = data?.errors;
    throw error;
  }
  return data;
}

async function loginUser(formData) {
  await new Promise((resolve) => setTimeout(resolve, 3000));
  let response;
  try {
    response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-type": "application/json",
      },
      body: JSON.stringify(formData),
    });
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
    error.issues = data?.errors;
    throw error;
  }
  return data;
}

async function registerUser(formData) {
  let response;
  try {
    response = await fetch("/api/auth/register", {
      method: "POST",
      headers: {
        "Content-type": "application/json",
      },
      body: JSON.stringify(formData),
    });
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
    error.issues = data?.errors;
    throw error;
  }
  return data;
}

async function logoutUser() {
  let response;
  try {
    response = await fetch("/api/auth/logout", { method: "POST" });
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
    error.issues = data?.errors;
    throw error;
  }
  return data;
}

async function updateSettings(updatedSettings) {
  try {
    const response = await fetch("/api/user/settings", {
      method: "PATCH",
      headers: {
        "Content-type": "application/json",
      },
      body: JSON.stringify(updatedSettings),
    });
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
      error.issues = data?.errors;
      throw error;
    }
    return data;
  } catch (error) {
    throw error;
  }
}

export { getUser, loginUser, registerUser, logoutUser, updateSettings };
