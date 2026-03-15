import MediaCardIcons from "./MediaCardIcons";

export default function MediaCard({ item }) {
  console.log(item);
  return (
    <>
      <div className=" group/card rounded-2xl p-2 cursor-pointer flex-none items-center relative text-white">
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
          <MediaCardIcons id={item.id} type={item.type} />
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
