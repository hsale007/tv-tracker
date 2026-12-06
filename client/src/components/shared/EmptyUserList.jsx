import { Link } from "react-router";
import { FaSearch } from "react-icons/fa";
import { MdAutoAwesome } from "react-icons/md";
import EmptyListRow from "./EmptyListRow";

export default function EmptyUserList({ type, isCollapsed }) {
  const messages = {
    watchlist: {
      h: "Your watchlist is empty!",
      p: "Start adding shows and movies to keep track of what you want to watch.",
      b: "Discover Media",
      l: "/discover",
      i: <MdAutoAwesome size={22} />,
    },
    favorites: {
      h: "No favorites yet",
      p: "Add shows and movies you love to see them here",
      b: "Search Media",
      l: "/search",
      i: <FaSearch size={18} />,
    },
    recentlyWatched: {
      h: "No watch history yet",
      p: "Start watching shows or movies to see them here",
      b: "Browse Content",
      l: "/discover",
      i: <MdAutoAwesome size={22} />,
    },
    nextUp: {
      h: "You're all caught up",
      p: "Try finding something new to watch",
      b: "Browse Content",
      l: "/discover",
      i: <MdAutoAwesome size={22} />,
    },
  };

  return (
    <EmptyListRow isCollapsed={isCollapsed}>
      <div className="flex flex-col gap-4 ml-20 h-full justify-center tracking-wider ">
        <h3 className="text-content font-heading ">{messages[type].h}</h3>
        <p className="text-content font-heading ">{messages[type].p}</p>
        <Link to={messages[type].l}>
          <button className="bg-primary py-2 px-4 rounded-2xl text-content font-content self-start mt-2.5 cursor-pointer flex gap-3 items-center hover:opacity-60">
            {messages[type].i} {messages[type].b}
          </button>
        </Link>
      </div>
    </EmptyListRow>
  );
}
