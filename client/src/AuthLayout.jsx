import { Outlet } from "react-router";
import Logo from "./components/header/Logo";

export default function AuthLayout() {
  return (
    <div className="min-h-screen  bg-background dark">
      <header className="p-6">
        <Logo />
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
