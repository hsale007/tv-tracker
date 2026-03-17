import useAuth from "../hooks/useAuth.js";
import { useLocation, useNavigate } from "react-router";
import LoadingSpinnerPage from "../pages/LoadingSpinnerPage.jsx";
import { useEffect } from "react";
import { toast } from "react-hot-toast";

export default function ProtectedRoute({ children }) {
  const { isLoading, isError, data: user, error } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isLoading && !user) {
      setTimeout(() => {
        navigate("/login", { state: { from: location } });
        toast(`You must be logged in to view this page`, {
          icon: "🚫",
          style: {
            borderRadius: "10px",
            background: "#333",
            color: "red",
          },
        });
      }, 300);
    }
  }, [isLoading, user]);

  return <> {isLoading ? <LoadingSpinnerPage /> : children} </>;
}
