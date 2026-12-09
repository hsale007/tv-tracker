import { useTheme } from "../../contexts/ThemeContext";
import Logo from "./Logo";
import { MdOutlineLightMode } from "react-icons/md";
import { MdDarkMode } from "react-icons/md";
import Navbar from "./navbar/Navbar";

export default function Header() {
  const { theme, handleThemeToggle } = useTheme();
  return (
    <header
      className="sticky flex justify-around p-2 z-50 top-0 bg-background border-b
     border-border shadow-[0_4px_20px_rgba(0,0,0,0.4)] text-content shadow-sm/15 px-10"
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
