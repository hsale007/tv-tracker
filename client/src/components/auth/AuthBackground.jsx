import { useDiscoverLists } from "../../hooks/useDiscover";
import { getRandomMediaItem } from "../../utils/mediaUtils";
import AuthBackgroundImage from "./AuthBackgroundImage";

export default function AuthBackground() {
  const discoverLists = useDiscoverLists();
  const lists = discoverLists.data?.data.lists;

  if (!lists) return null;
  const randomItem = getRandomMediaItem(lists);

  return <AuthBackgroundImage mediaItem={randomItem} />;
}
