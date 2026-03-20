import MediaListRow from "../components/MediaListRow";
import useUserLists from "../hooks/useUserLists";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import { FaChevronCircleRight } from "react-icons/fa";
import { Link } from "react-router";

export default function DashboardPage() {
  const { data: userLists, isLoading } = useUserLists();

  return (
    <>
      {isLoading || !userLists ? (
        <LoadingSpinnerPage />
      ) : (
        <div className=" flex flex-col max-w-list-rows px-10 mx-auto mt-8 ">
          {userLists?.map((list) => (
            <>
              {list["listItems"].length !== 0 ? (
                <MediaListRow
                  key={list.title}
                  list={list}
                  userLists={userLists}
                  getLink={(list) => `/lists/me/${list.slug}`}
                />
              ) : (
                <div className="flex flex-col max-w-full gap-2 group/row">
                  <Link to={`/lists/me/${list.slug}`}>
                    <div className="flex gap-3 items-center hover:opacity-75">
                      <h2 className="text-2xl text-primary font-heading font-bold ml-23">
                        {list.title}
                      </h2>
                      <FaChevronCircleRight color="white" size={20} />
                    </div>
                    <div className="bg-black/90 aspect-2/3"></div>
                  </Link>
                </div>
              )}
            </>
          ))}
        </div>
      )}
    </>
  );
}
