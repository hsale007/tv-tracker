import { Link } from "react-router";

export default function MediaCardInfo({ to, title, actions, children }) {
  return (
    <div
      className={`text-center mt-1 ${actions ? "grid grid-cols-[1fr_auto_1fr]" : ""}`}
    >
      {actions && <div className="w-4" />}
      <Link className="min-w-0" to={to}>
        <h3 className="truncate text-content font-heading text-[12px] sm:text-[14px] -mb-1">
          {title}
        </h3>
        <div className="text-muted text-[10.5px] sm:text-[12.5px]">
          {children}
        </div>
      </Link>
      <div className="justify-self-end">{actions}</div>
    </div>
  );
}
