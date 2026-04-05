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
      if (data) return { data: { user: null } };
    }
    return data;
  } catch (error) {
    throw error;
  }
}

async function loginUser(formData) {
  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-type": "application/json",
      },
      body: JSON.stringify(formData),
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

async function registerUser(formData) {
  try {
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: {
        "Content-type": "application/json",
      },
      body: JSON.stringify(formData),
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

async function logoutUser() {
  try {
    const response = await fetch("/api/auth/logout", { method: "POST" });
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
