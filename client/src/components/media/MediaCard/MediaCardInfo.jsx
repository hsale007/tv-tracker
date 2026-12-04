import { Link } from "react-router";

export default function MediaCardInfo({ to, title, actions, children }) {
  console.log("in here");
  return (
    <div className="text-center mt-1">
      <Link to={to}>
        <h3 className="truncate text-content font-heading text-sm -mb-0.5">
          {title}
        </h3>
        {children}
      </Link>
      {actions}
    </div>
  );
}
