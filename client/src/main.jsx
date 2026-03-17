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

import { UserProvider } from "./contexts/UserContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import { UserListsProvider } from "./contexts/UserListsContext.jsx";
import UserList from "./pages/UserList.jsx";

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        path: "/login",
        element: <LoginPage />,
      },
      {
        path: "/register",
        element: <RegisterPage />,
      },
      {
        path: "/discover",
        element: (
          <UserListsProvider>
            <DiscoverPage />
          </UserListsProvider>
        ),
      },
      {
        path: "/",
        element: (
          <UserListsProvider>
            <DiscoverPage />
          </UserListsProvider>
        ),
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
        path: "/dashboard",
        element: (
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/me/:listName",
        element: (
          <ProtectedRoute>
            <UserList />
          </ProtectedRoute>
        ),
      },
    ],
  },
]);

const queryClient = new QueryClient();

createRoot(document.getElementById("root")).render(
  // <StrictMode> TODO: UNCOMMENT
  <QueryClientProvider client={queryClient}>
    <UserProvider>
      <RouterProvider router={router}>
        <App />
      </RouterProvider>
    </UserProvider>
  </QueryClientProvider>,
  // </StrictMode>,
);
