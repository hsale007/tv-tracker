import { NavLink } from "react-router";

export default function NavOption({ to, children }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex flex-col flex-1 gap-2 justify-center items-center hover:text-primary ${isActive ? "text-branding" : "text-content"}`
      }
    >
      {children}
    </NavLink>
  );
}
