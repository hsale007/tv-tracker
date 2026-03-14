import useAuth from "../hooks/useAuth.js";
import { useLocation, useNavigate } from "react-router";
import LoadingSpinnerPage from "../pages/LoadingSpinnerPage.jsx";

export default function ProtectedRoute({ children }) {
  const { isLoading, isError, data, error } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (isLoading) return <LoadingSpinnerPage />;

  console.log(error);
  if (error || isError) {
    navigate("/login", {
      replace: true,
      state: { from: location },
    });
    return;
  }

  return children;
}
