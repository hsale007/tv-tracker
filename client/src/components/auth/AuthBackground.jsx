import { useDiscoverLists } from "../../hooks/useDiscover";
import AuthBackgroundImage from "./AuthBackgroundImage";

export default function AuthBackground() {
  const discoverLists = useDiscoverLists();
  const lists = discoverLists.data?.data.lists;

  if (!lists) return null;

  const randomList = Math.floor(Math.random() * lists.length);
  const listItems = lists[randomList].listItems.filter(
    (item) => item.media.backdropPath && item.media.backdropPath !== "",
  );
  const randomBackdrop = Math.floor(Math.random() * listItems.length);
  const randomItem = listItems[randomBackdrop].media;

  return <AuthBackgroundImage mediaItem={randomItem} />;
}
