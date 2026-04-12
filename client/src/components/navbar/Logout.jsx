import { LuLogOut } from "react-icons/lu";

export default function Logout({ username, logout }) {
  return (
    <div className="font-content text-content flex gap-4 w-full text-lg justify-between">
      <div className="overflow-hidden text-ellipsis">
        <span>{username}</span>
      </div>
      <button className="hover:text-primary cursor-pointer" onClick={logout}>
        <LuLogOut />
      </button>
    </div>
  );
}
