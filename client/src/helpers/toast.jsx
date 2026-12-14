import { toast } from "react-hot-toast";
import { FaCheckCircle } from "react-icons/fa";
import { Link } from "react-router";

function successToast(message, Icon = FaCheckCircle) {
  toast(message, {
    icon: (
      <span className="text-success mb-0.5">
        <Icon />
      </span>
    ),
    style: {
      borderRadius: "10px",
      background: "var(--color-toast)",
      color: "var(--color-content)",
      fontFamily: "var(--font-content)",
      fontSize: "1.1rem",
      padding: "10px 20px",
      display: "flex",
      gap: "1px",
      alignItems: "center",
      justifyContent: "center",
    },
  });
}

function errorToast({ message, icon = "🚫", id }) {
  toast(message, {
    id,
    icon,
    style: {
      borderRadius: "10px",
      background: "var(--color-toast)",
      color: "var(--color-error)",
      fontFamily: "var(--font-content)",
      fontSize: "1.1rem",
      padding: "10px 20px",
    },
  });
}

function loginToast(location) {
  toast.dismiss();
  toast.custom((t) => (
    <div
      className={`${
        t.visible ? "animate-custom-enter" : "animate-custom-leave"
      } max-w-max bg-background shadow-lg rounded-lg`}
    >
      <div className="w-full flex p-3 gap-3 items-center">
        <span className="text-error">🚫</span>
        <p className="text-md font-bold text-error">
          Please{" "}
          <Link
            onClick={() => toast.dismiss(t.id)}
            className="underline italic"
            to={"/login"}
            state={{ from: location }}
            replace
          >
            login
          </Link>{" "}
          to perform this operation
        </p>
      </div>
    </div>
  ));
}

export { successToast, errorToast, loginToast };
