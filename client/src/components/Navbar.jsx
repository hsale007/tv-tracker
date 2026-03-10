export default function Navbar() {
  return (
    <header className="sticky py-4 z-50 top-0 bg-gray-950 text-white">
      <div className="flex justify-between items-center max-w-[1400px] mx-auto">
        <div className="logo-section">
          <h1 className="text-4xl font-bold">Tracker</h1>
        </div>
        <div className="search-section">{/* <SearchPage />  */}</div>
        <div className="flex gap-3 text-xl">
          <p>Dashboard</p>
          <p>Lists</p>
          <p>Profile</p>
        </div>
      </div>
    </header>
  );
}
