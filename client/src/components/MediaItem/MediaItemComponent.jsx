import useUserLists from "../../hooks/useUserLists";
import LoadingSpinnerPage from "../../pages/LoadingSpinnerPage";
import MovieItem from "./movie/MovieItem";
import ShowItem from "./show/ShowItem";

export default function MediaItemComponent({ mediaData }) {
  const userLists = useUserLists();

  if (userLists.isLoading) return <LoadingSpinnerPage />;
  console.log(userLists);

  return (
    <div className="mx-10 px-10 mt-10 flex flex-col gap-10 pb-20">
      {mediaData.listItems[0]?.type === "movie" && (
        <MovieItem mediaData={mediaData} userLists={userLists.data?.data} />
      )}
      {mediaData.listItems[0]?.type === "show" && (
        <ShowItem mediaData={mediaData} userLists={userLists.data?.data} />
      )}
    </div>
  );
}

//
