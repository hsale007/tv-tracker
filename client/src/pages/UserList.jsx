import SingleListResults from "../components/lists/SingleListResults";
import useUserLists from "../hooks/useUserLists";
import { useParams } from "react-router";
import LoadingSpinnerPage from "./LoadingSpinnerPage";

export default function UserList() {
  const { listName } = useParams();
  const userLists = useUserLists();

  if (userLists.isLoading) return <LoadingSpinnerPage />;

  if (userLists.data) {
    const list = userLists.data?.data.find((list) => list.slug === listName);
    return (
      <div className="min-h-screen flex flex-col max-w-list-page mx-auto gap-4 mt-7 ">
        <h2 className="text-2xl text-primary font-heading font-bold ml-14">
          {list.title}
        </h2>
        <SingleListResults
          list={list["listItems"]}
          userLists={userLists.data?.data}
        />
      </div>
    );
  }
}
