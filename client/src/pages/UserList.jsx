import SingleListResults from "../components/SingleListResults";
import useUserLists from "../hooks/useUserLists";
import { useParams } from "react-router";
import LoadingSpinnerPage from "./LoadingSpinnerPage";

export default function UserList() {
  const { listName } = useParams();
  const { data: userLists } = useUserLists();
  if (userLists) {
    const list = userLists.find((list) => list.slug === listName);
    return (
      <div className="min-h-screen flex flex-col max-w-[1600px] mx-auto gap-4 mt-7 ">
        <h2 className="text-2xl text-white font-bold ml-14">{list.title}</h2>
        <SingleListResults list={list["listItems"]} userLists={userLists} />
      </div>
    );
  }
  return <LoadingSpinnerPage />;
}
