import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./index.css";
import App from "./App.jsx";
import SearchPage from "./pages/SearchPage.jsx";
import DiscoverPage from "./pages/DiscoverPage.jsx";
import DiscoverListPage from "./pages/DiscoverListPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import MediaItemPage from "./pages/MediaItemPage.jsx";
import { UserProvider } from "./contexts/UserContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import UserListsPage from "./pages/UserListsPage.jsx";
import UserList from "./pages/UserList.jsx";
import ErrorPage from "./pages/ErrorPage.jsx";
import LoginSuccess from "./components/forms/LoginSuccess.jsx";
import { UserSettingsProvider } from "./contexts/UserSettings.jsx";
import { ThemeProvider } from "./contexts/ThemeContext.jsx";

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <ThemeProvider>
        <App />
      </ThemeProvider>
    ),
    errorElement: <ErrorPage />,
    children: [
      {
        path: "/login",
        element: <LoginPage />,
      },
      {
        path: "/login/success",
        element: <LoginSuccess />,
      },
      {
        path: "/register",
        element: <RegisterPage />,
      },
      {
        path: "/discover",
        element: <DiscoverPage />,
      },
      {
        path: "/",
        element: <DiscoverPage />,
      },
      {
        path: "/search",
        element: <SearchPage />,
      },
      {
        path: "/discover/:type/:listName",
        element: <DiscoverListPage />,
      },
      {
        path: "/lists/:username/lists",
        element: (
          <ProtectedRoute>
            <UserListsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/lists/me/:listName",
        element: (
          <ProtectedRoute>
            <UserList />
          </ProtectedRoute>
        ),
      },
      {
        path: "/:type/:idSlug",
        element: <MediaItemPage />,
      },
      {
        path: "/:type/:idSlug/season/:season",
        element: <MediaItemPage />,
      },
      {
        path: "/:type/:idSlug/season/:season/episode/:episode",
        element: <MediaItemPage />,
      },
    ],
  },
  {
    path: "*",
    element: <ErrorPage />,
  },
]);

const queryClient = new QueryClient();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <UserProvider>
        <UserSettingsProvider>
          <RouterProvider router={router}>
            <App />
          </RouterProvider>
        </UserSettingsProvider>
      </UserProvider>
    </QueryClientProvider>
  </StrictMode>,
);
