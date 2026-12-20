import { Link } from "react-router";

export default function AuthRedirectLink({ text, to, linkText }) {
  return (
    <div className="flex justify-center text-sm sm:text-base flex-col items-center gap-2 sm:flex-row">
      <p className="text-auth-muted flex gap-2 tracking-wider">{text}</p>
      <span className="text-primary font-content cursor-pointer hover:opacity-70 transition-opacity duration-150">
        <Link to={to}>{linkText}</Link>
      </span>
    </div>
  );
}
