import useAuth from "../hooks/useAuth.js";
import { useLocation, useNavigate } from "react-router";
import LoadingSpinnerPage from "../pages/LoadingSpinnerPage.jsx";

export default function ProtectedRoute({ children }) {
  const { isLoading, isError, data: user, error } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (isLoading) return <LoadingSpinnerPage />;

  if (error || isError) {
    console.error(error);
    navigate("/login", {
      replace: true,
      state: { from: location },
    });
    return;
  }

  return children;
}
