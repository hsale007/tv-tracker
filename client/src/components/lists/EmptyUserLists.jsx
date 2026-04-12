import { Link } from "react-router";
import { FaSearch } from "react-icons/fa";
import { MdAutoAwesome } from "react-icons/md";

export default function EmptyUserLists({ type, isCollapsed }) {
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
    history: {
      h: "No watch history yet",
      p: "Start watching shows or movies to see them here",
      b: "Browse Content",
      l: "/discover",
      i: <MdAutoAwesome size={22} />,
    },
  };

  return (
    <div
      className={`max-w-[1700px] ml-5 flex w-full gap-2 ease-in-out transition-all duration-300 mt-2 
          ${isCollapsed ? "opacity-0 max-h-0 overflow-hidden" : "max-h-1000px opacity-100"}`}
    >
      <div className="bg-gray-950/30 h-[250px] mt-1 rounded-xl w-full">
        <div className="flex flex-col gap-4 ml-20 h-full justify-center tracking-wider ">
          <h3 className="text-content font-heading ">{messages[type].h}</h3>
          <p className="text-content font-heading ">{messages[type].p}</p>
          <Link to={messages[type].l}>
            <button className="bg-primary py-2 px-4 rounded-2xl text-content font-content self-start mt-2.5 cursor-pointer flex gap-3 items-center hover:opacity-60">
              {messages[type].i} {messages[type].b}
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
