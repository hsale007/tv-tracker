import { useDiscoverLists } from "../../hooks/useDiscover";
import useUserAuth from "../../hooks/useUserAuth";

export default function AuthBackground() {
  const discoverLists = useDiscoverLists();
  const userAuth = useUserAuth();
  console.log(userAuth);
  const lists = discoverLists.data?.data.lists;
  console.log({ lists });

  if (!lists) return null;

  const randomList = Math.floor(Math.random() * lists.length);

  console.log(randomList);

  const listItems = lists[randomList].listItems.filter(
    (item) => item.media.backdropPath && item.media.backdropPath !== "",
  );

  const randomBackdrop = Math.floor(Math.random() * listItems.length);

  console.log(listItems[randomBackdrop].media.backdropPath);

  return null;
}
