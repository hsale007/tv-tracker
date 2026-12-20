import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {
  createBrowserRouter,
  Outlet,
  redirect,
  RouterProvider,
} from "react-router";
import {
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import "./index.css";
import AppLayout from "./AppLayout.jsx";
import SearchPage from "./pages/discovery/SearchPage.jsx";
import DiscoverPage from "./pages/discovery/DiscoverPage.jsx";
import DiscoverListPage from "./pages/discovery/DiscoverListPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import MediaItemPage from "./pages/discovery/MediaItemPage.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import UserListsPage from "./pages/userLists/UserListsPage.jsx";
import UserList from "./pages/userLists/UserList.jsx";
import LoginSuccess from "./pages/LoginSuccess.jsx";
import { ThemeProvider } from "./contexts/theme/ThemeProvider.jsx";
import AuthLayout from "./AuthLayout.jsx";
import { Toaster } from "react-hot-toast";
import { errorToast } from "./helpers/toast.jsx";
import { handleMutationError } from "./utils/errorHandlers.js";
import RootErrorPage from "./pages/RootErrorPage.jsx";
import AboutPage from "./pages/AboutPage.jsx";

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <ThemeProvider>
        <Outlet />
        <Toaster
          position="bottom-right"
          reverseOrder={false}
          toastOptions={{
            duration: 2500,
            className: "font-content text-sm md:text-base",
          }}
        />
      </ThemeProvider>
    ),
    errorElement: <RootErrorPage />,
    children: [
      {
        element: <AppLayout />,
        children: [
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
            loader: ({ request }) => {
              const url = new URL(request.url);
              const type = url.searchParams.get("type");
              const ALLOWED_TYPES = ["media", "movie", "show"];

              if (!type || !ALLOWED_TYPES.includes(type)) {
                url.searchParams.set("type", "media");
                return redirect(`${url.pathname}${url.search}`);
              }

              return null;
            },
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
            path: "/:type/:tmdbIdSlug",
            element: <MediaItemPage />,
          },
          {
            path: "/:type/:tmdbIdSlug/season/:seasonNumber",
            element: <MediaItemPage />,
          },
          {
            path: "/:type/:tmdbIdSlug/season/:seasonNumber/episode/:episodeNumber",
            element: <MediaItemPage />,
          },
          {
            path: "/about",
            element: <AboutPage />,
          },
        ],
      },
      {
        element: <AuthLayout />,
        children: [
          {
            path: "/register",
            element: <RegisterPage />,
          },
          {
            path: "/login",
            element: <LoginPage />,
          },
          {
            path: "/login/success",
            element: <LoginSuccess />,
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <RootErrorPage />,
  },
]);

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      if (import.meta.env.DEV) console.error(error);

      if (query.meta?.errorMessage) {
        errorToast({ message: query.meta.errorMessage, id: query.queryHash });
      }
    },
  }),
  defaultOptions: {
    mutations: { onError: handleMutationError },
  },
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
