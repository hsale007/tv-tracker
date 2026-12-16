import { LuLogOut } from "react-icons/lu";

export default function LogoutButton({ username, logout }) {
  return (
    <div className="text-overlay-content flex gap-4 w-full text-lg justify-between">
      <div className="overflow-hidden text-ellipsis">
        <span className="text-xs md:text-[15px]">{username}</span>
      </div>
      <button
        className="hover:text-overlay-danger cursor-pointer"
        onClick={logout}
      >
        <LuLogOut className="size-4 md:size-6" />
      </button>
    </div>
  );
}
