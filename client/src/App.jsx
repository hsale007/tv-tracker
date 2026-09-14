import { Outlet, ScrollRestoration } from "react-router";
import { Toaster } from "react-hot-toast";
import Navbar from "./components/navbar/Navbar.jsx";

function App() {
  return (
    <div className="min-h-screen bg-background app">
      <Toaster position="bottom-right" reverseOrder={false} />
      <ScrollRestoration />
      <Navbar />
      <main className="px-5 pb-10">
        <Outlet />
      </main>
    </div>
  );
}

export default App;
