import Logo from "./Logo";
import { MdOutlineLightMode } from "react-icons/md";
import { MdDarkMode } from "react-icons/md";
import DesktopNav from "./navbar/DesktopNav";
import Header from "./Header";
import { useTheme } from "../../contexts/theme/useTheme.js";

export default function DesktopHeader() {
  const { theme, handleThemeToggle } = useTheme();
  return (
    <Header>
      <Logo />
      <DesktopNav />
      <button
        className={`z-22 fixed bottom-5 left-5 cursor-pointer p-1.5 
            ${theme === "dark" ? "bg-black/60" : "bg-white/60"} rounded-full`}
        onClick={handleThemeToggle}
        aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      >
        {theme === "dark" ? (
          <MdOutlineLightMode size={22} color="white" />
        ) : (
          <MdDarkMode size={22} color="black" />
        )}
      </button>
    </Header>
  );
}
