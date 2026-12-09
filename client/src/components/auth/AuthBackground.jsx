import { useDiscoverLists } from "../../hooks/useDiscover";

export default function AuthBackground() {
  const discoverLists = useDiscoverLists();

  const lists = discoverLists.data?.data.lists;
  console.log({ lists });

  return null;
}
