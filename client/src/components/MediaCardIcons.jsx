import { FaBookmark, FaHeart } from "react-icons/fa";
import useAuth from "../hooks/useAuth";
import { useNavigate } from "react-router";
import useToggleWatchlist from "../hooks/useToggleWatchlist";

export default function MediaCardIcons({ id: mediaId, type }) {
  const { data: user, error } = useAuth();
  const navigate = useNavigate();
  const { mutate } = useToggleWatchlist();

  function handleAddWatchlistClick() {
    console.log(user);
    console.log(mediaId, type);
    if (error || !user) navigate("/login");
    mutate({ type, mediaId });
  }

  return (
    <div className="absolute bottom-0 w-full py-2 bg-black/50 hidden justify-around  group-hover/card:flex">
      <span>
        <FaBookmark
          size={16}
          className="hover:fill-red-900"
          onClick={handleAddWatchlistClick}
        />
      </span>
      <span>
        <FaHeart size={16} className="hover:fill-red-900" />
      </span>
    </div>
  );
}
