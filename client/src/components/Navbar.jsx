import { Link } from "react-router";

export default function Navbar() {
  return (
    <header className="sticky py-4 z-50 top-0 bg-gray-950 text-white">
      <div className="flex justify-between items-center max-w-[1400px] mx-auto">
        <Link to={"/"}>
          <div className="logo-section">
            <h1 className="text-4xl font-bold">Tracker</h1>
          </div>
        </Link>
        <div className="flex gap-3 text-xl">
          <Link to={"/search?type=multi"}>Search</Link>
          <Link to={"/dashboard"}>
            <p>Dashboard</p>
          </Link>
          <p>Lists</p>
          <p>Profile</p>
        </div>
      </div>
    </header>
  );
}
