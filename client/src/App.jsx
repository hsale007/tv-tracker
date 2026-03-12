import { Outlet, ScrollRestoration } from "react-router";
import Navbar from "./components/Navbar.jsx";

function App() {
  return (
    <div className="min-h-screen bg-mist-700">
      <ScrollRestoration />
      <Navbar />
      <Outlet />
    </div>
  );
}

export default App;
