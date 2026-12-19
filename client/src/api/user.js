import { ApiError } from "../utils/ApiError";
import { requestFromApi } from "./apiClient";

async function getUser() {
  try {
    return await requestFromApi("/auth/whoami");
  } catch (error) {
    if (error instanceof ApiError && error.status === 401)
      return { data: { user: null } };
  }
}

async function loginUser(formData) {
  return requestFromApi("/auth/login", {
    method: "POST",
    headers: {
      "Content-type": "application/json",
    },
    body: JSON.stringify(formData),
  });
}

async function registerUser(formData) {
  return requestFromApi("/auth/register", {
    method: "POST",
    headers: {
      "Content-type": "application/json",
    },
    body: JSON.stringify(formData),
  });
}

async function logoutUser() {
  return requestFromApi("/auth/logout", { method: "POST" });
}

async function updateSettings(updatedSettings) {
  return requestFromApi("/user/settings", {
    method: "PATCH",
    headers: {
      "Content-type": "application/json",
    },
    body: JSON.stringify(updatedSettings),
  });
}

export { getUser, loginUser, registerUser, logoutUser, updateSettings };
