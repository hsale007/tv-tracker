import { Outlet } from "react-router";
import Logo from "./components/header/Logo";
import AuthBackground from "./components/auth/AuthBackground";

export default function AuthLayout() {
  return (
    <div className="min-h-screen relative flex flex-col bg-auth-gradient dark justify-center items-center py-20 px-5 isolate">
      <AuthBackground />
      <header className="p-6 justify-self-start absolute left-0 top-0">
        <Logo />
      </header>
      <main className="w-full max-w-xl px-4">
        <Outlet />
      </main>
    </div>
  );
}
