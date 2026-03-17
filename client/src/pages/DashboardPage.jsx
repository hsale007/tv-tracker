import { useNavigate } from "react-router";
import DiscoverListRow from "../components/DiscoverListRow";
import useGetUserLists from "../hooks/useGetUserLists";
import { useEffect } from "react";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import { toast } from "react-hot-toast";
import { useLocation } from "react-router";

export default function DashboardPage() {
  const { userLists, isLoading } = useGetUserLists();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isLoading && !userLists) {
      setTimeout(() => {
        navigate("/login", { state: location });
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
  }, [isLoading, userLists]);

  return (
    <>
      {isLoading || !userLists ? (
        <LoadingSpinnerPage />
      ) : (
        <div className=" flex flex-col max-w-[2000px] px-10 mx-auto mt-8 ">
          {userLists?.map((list) => (
            <DiscoverListRow
              key={list.title}
              list={list}
              userLists={userLists}
              getLink={(list) => `/me/${list.slug}`}
            />
          ))}
        </div>
      )}
    </>
  );
}
