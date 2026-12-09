import { Link } from "react-router";

export default function AuthRedirectLink({ text, to, linkText }) {
  return (
    <div className="flex justify-center">
      <p className="font-content text-offset flex gap-2 tracking-wider">
        {text}
        <span className="text-primary font-content cursor-pointer">
          <Link to={to}>{linkText}</Link>
        </span>
      </p>
    </div>
  );
}
