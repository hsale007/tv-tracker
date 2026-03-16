import MediaCardIcons from "./MediaCardIcons";
import isInList from "../utils/isInList";
import { useContext, useState } from "react";
import { UserListsContext } from "../contexts/UserListsContext";
import useAuth from "../hooks/useAuth";
import { useNavigate } from "react-router";
import useToggleWatchlist from "../hooks/useToggleWatchlist";
import useGetUserLists from "../hooks/useGetUserLists";
import { toast } from "react-hot-toast";

export default function MediaCard({ item }) {
  const [isWatched, setIsWatched] = useState(null);
  useGetUserLists();
  const { userLists } = useContext(UserListsContext);

  const { data: user, error } = useAuth();
  const navigate = useNavigate();
  const { mutate } = useToggleWatchlist();

  function handleToggleWatchlist() {
    if (error || !user) {
      navigate("/login");
      return;
    }
    if (isWatched === null) setIsWatched(isInWatchList());
    console.log("Watched status: ", isWatched);
    mutate({ type: item.type, mediaId: item.id, isWatched });
    if (!isWatched)
      toast("Added to Watchlist", {
        icon: "✔",
        style: {
          borderRadius: "10px",
          background: "#333",
          color: "#fff",
        },
      });
    else
      toast("Removed from Watchlist", {
        icon: "🗑",
        style: {
          borderRadius: "10px",
          background: "#333",
          color: "red",
        },
      });
    setIsWatched(!isWatched);
  }

  const isInWatchList = () =>
    isInList(userLists, "watchlist", item.id, item.type);
  return (
    <>
      <div
        tabIndex={0}
        onMouseEnter={() => {
          if (isWatched === null) {
            console.log("Setting watched state for the first time");
            setIsWatched(isInWatchList());
          }
        }}
        className="group/card rounded-2xl p-2 cursor-pointer flex-none items-center relative text-white"
      >
        <div className="relative">
          {item.posterPath ? (
            <figure className="aspect-2/3  bg-gray-950 rounded-2xl ">
              <img
                src={`https://image.tmdb.org/t/p/w300/${item.posterPath}`}
                alt={`Poster for ${item.title}`}
                className="w-full h-full rounded-2xl block"
              />
            </figure>
          ) : (
            <div className="bg-gray-950 aspect-2/3 rounded-2xl flex justify-center items-center">
              <div className="text-white">
                <h2>TRACKER</h2>
              </div>
            </div>
          )}
          <MediaCardIcons
            handleToggleWatchlist={handleToggleWatchlist}
            isWatched={isWatched}
          />
        </div>

        <div className="text-center">
          <h3 className="truncate group-hover:text-amber-900">{item.title}</h3>
          <p>{`${item.releaseDate ? new Date(item.releaseDate).getFullYear() : ""}`}</p>
        </div>

        <div className="absolute bg-black/75 bottom-79 mt-1 px-2 rounded-2xl opacity-0 group-hover/card:opacity-100 left-[50%] translate-x-[-50%] w-max max-w-full">
          <span className="text-white text-sm">{`${item.title} ${item.releaseDate ? `(${new Date(item.releaseDate).getFullYear()})` : ""}`}</span>
        </div>
      </div>
    </>
  );
}
