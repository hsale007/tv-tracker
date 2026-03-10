import { useState } from "react";
import { Outlet } from "react-router";
import Navbar from "./components/Navbar.jsx";

function App() {
  return (
    <div className="min-h-screen bg-mist-100">
      <Navbar />
      <Outlet />
    </div>
  );
}

export default App;
