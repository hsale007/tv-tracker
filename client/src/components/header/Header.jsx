import { useTheme } from "../../contexts/ThemeContext";
import Logo from "./Logo";
import { MdOutlineLightMode } from "react-icons/md";
import { MdDarkMode } from "react-icons/md";
import Navbar from "./navbar/Navbar";

export default function Header() {
  const { theme, handleThemeToggle } = useTheme();
  return (
    <header
      className="sticky flex justify-around p-2 z-50 top-0 bg-background 
      text-content px-10 shadow-2xl shadow-b/50"
    >
      <Logo />
      <Navbar />
      <button
        className={`z-22 fixed bottom-5 left-5 cursor-pointer p-1.5 
            ${theme === "dark" ? "bg-black/60" : "bg-white/60"} rounded-full`}
        onClick={handleThemeToggle}
      >
        {theme === "dark" ? (
          <MdOutlineLightMode size={22} color="white" />
        ) : (
          <MdDarkMode size={22} color="black" />
        )}
      </button>
    </header>
  );
}
