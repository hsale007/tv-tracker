import { Outlet, ScrollRestoration } from "react-router";
import { Toaster } from "react-hot-toast";
import Navbar from "./components/Navbar/Navbar.jsx";

function App() {
  return (
    <div className="min-h-screen bg-background app pb-10">
      <Toaster position="bottom-right" reverseOrder={false} />
      <ScrollRestoration />
      <Navbar />
      <Outlet />
    </div>
  );
}

export default App;
