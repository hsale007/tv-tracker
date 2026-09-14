import { Outlet, ScrollRestoration } from "react-router";
import { Toaster } from "react-hot-toast";
import Navbar from "./components/navbar/Navbar.jsx";

function App() {
  return (
    <div className="min-h-screen bg-background app pb-10 px-10">
      <Toaster position="bottom-right" reverseOrder={false} />
      <ScrollRestoration />
      <Navbar />
      <Outlet />
    </div>
  );
}

export default App;
