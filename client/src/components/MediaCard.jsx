import MediaCardIcons from "./MediaCardIcons";
import isInList from "../utils/isInList";
import { useEffect, useState, useRef } from "react";
import { Link } from "react-router";
import useToggleWatchlist from "../hooks/useToggleWatchlist";
import { toast } from "react-hot-toast";
import MediaCardTooltip from "./MediaCardTooltip";

export default function MediaCard({ item, userLists }) {
  const [listStatus, setListStatus] = useState({});
  const [showTooltip, setShowTooltip] = useState(false);
  const card = useRef(null);
  const tmdbId = item.tmdbId || item.id;
  useEffect(() => {
    if (userLists) {
      userLists.map(({ slug }) =>
        setListStatus((prev) => ({
          ...prev,
          [slug]: isInList(userLists, slug, tmdbId, item.type),
        })),
      );
    }
  }, [userLists]);

  const { mutate } = useToggleWatchlist();

  function handleToggleList(slug) {
    if (!userLists) {
      toast.custom((t) => (
        <div
          className={`${
            t.visible ? "animate-custom-enter" : "animate-custom-leave"
          } max-w-max bg-[#333] shadow-lg rounded-lg`}
        >
          <div className="w-full flex p-3 gap-3 items-center">
            <span>🚫</span>
            <p className="text-md font-bold text-red-600">
              Please{" "}
              <Link className="underline italic font-extrabold" to={"/login"}>
                login
              </Link>{" "}
              to perform this operation
            </p>
          </div>
        </div>
      ));
      return;
    }
    if (listStatus[slug] === null)
      setListStatus((prev) => ({
        ...prev,
        [slug]: isInList(userLists, slug, tmdbId, item.type),
      }));
    mutate({
      type: item.type,
      mediaId: tmdbId,
      inList: listStatus[slug],
      slug,
    });
    const { title } = userLists.find((list) => list.slug === slug);
    if (!listStatus[slug])
      toast(`Added to ${title}`, {
        icon: "✔",
        style: {
          borderRadius: "10px",
          background: "#333",
          color: "#fff",
        },
      });
    else
      toast(`Removed from ${title}`, {
        icon: "🗑",
        style: {
          borderRadius: "10px",
          background: "#333",
          color: "red",
        },
      });
    setListStatus((prev) => ({ ...prev, [slug]: !prev[slug] }));
  }

  return (
    <>
      <div
        ref={card}
        tabIndex={0}
        onMouseEnter={() => {
          setShowTooltip(true);
          // if (Object.keys(listStatus).length === 0) {
          //   console.log("updating for the very first time");
          //   if (userLists) {
          //     userLists.map(({ slug }) =>
          //       setListStatus((prev) => ({
          //         ...prev,
          //         [slug]: isInList(userLists, slug, item.id, item.type),
          //       })),
          //     );
          //   }
          // }
        }}
        onMouseLeave={() => setShowTooltip(false)}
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
            handleToggleList={handleToggleList}
            listStatus={listStatus}
          />
        </div>

        <div className="text-center">
          <h3 className="truncate group-hover:text-amber-900">{item.title}</h3>
          <p>{`${item.releaseDate ? new Date(item.releaseDate).getFullYear() : ""}`}</p>
        </div>

        {showTooltip && (
          <MediaCardTooltip target={card}>
            <span className="text-white text-sm text-center">{`${item.title} ${item.releaseDate ? `(${new Date(item.releaseDate).getFullYear()})` : ""}`}</span>
          </MediaCardTooltip>
        )}
      </div>
    </>
  );
}
