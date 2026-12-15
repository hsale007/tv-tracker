import { ApiError } from "../utils/ApiError";
import { requestFromApi } from "./apiClient";

async function getUser() {
  // await new Promise((resolve) => setTimeout(resolve, 6000));
  try {
    return await requestFromApi("/api/auth/whoami");
  } catch (error) {
    if (error instanceof ApiError && error.status === 401)
      return { data: { user: null } };
  }
}

async function loginUser(formData) {
  // await new Promise((resolve) => setTimeout(resolve, 3000));
  return requestFromApi("/api/auth/login", {
    method: "POST",
    headers: {
      "Content-type": "application/json",
    },
    body: JSON.stringify(formData),
  });
}

async function registerUser(formData) {
  // await new Promise((resolve) => setTimeout(resolve, 3000));
  return requestFromApi("/api/auth/register", {
    method: "POST",
    headers: {
      "Content-type": "application/json",
    },
    body: JSON.stringify(formData),
  });
}

async function logoutUser() {
  return requestFromApi("/api/auth/logout", { method: "POST" });
}

async function updateSettings(updatedSettings) {
  return requestFromApi("/api/user/settings", {
    method: "PATCH",
    headers: {
      "Content-type": "application/json",
    },
    body: JSON.stringify(updatedSettings),
  });
}

export { getUser, loginUser, registerUser, logoutUser, updateSettings };
