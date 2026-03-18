import { Outlet, ScrollRestoration } from "react-router";
import Navbar from "./components/Navbar.jsx";
import { Toaster } from "react-hot-toast";

function App() {
  return (
    <div className="min-h-screen bg-background dark">
      <Toaster position="bottom-right" reverseOrder={false} />
      <ScrollRestoration />
      <Navbar />
      <Outlet />
    </div>
  );
}

export default App;
