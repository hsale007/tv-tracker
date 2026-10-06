import { useUserList, useUserLists } from "../hooks/useUserLists";
import { useParams } from "react-router";
import LoadingSpinnerPage from "./LoadingSpinnerPage";
import MultiPageListItems from "../components/lists/MultiPageListItems";

export default function UserList() {
  const { listName } = useParams();
  const userList = useUserList(listName);
  // // // console.log(listName);
  if (userList.isLoading) return <LoadingSpinnerPage />;
  // // // console.log(userList);
  if (userList.data) {
    return (
      <div className="flex flex-col max-w-list-page w-full gap-4 mt-7 ">
        <h2 className="text-3xl text-primary font-heading font-bold ml-14">
          {userList.data?.pages[0].data?.title}
        </h2>
        <MultiPageListItems
          listData={{
            listItems:
              userList.data?.pages.flatMap((page) => page.data.listItems) ?? [],
            isLoading: userList.isLoading,
            fetchNextPage: userList.fetchNextPage,
            hasNextPage: userList.hasNextPage,
            isFetchingNextPage: userList.isFetchingNextPage,
          }}
        />
      </div>
    );
  }
}
