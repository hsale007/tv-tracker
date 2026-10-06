import { toast } from "react-hot-toast";
import { Link, useLocation } from "react-router";

function successToast(message, icon = "✔") {
  toast(message, {
    icon,
    style: {
      borderRadius: "10px",
      background: "var(--color-background)",
      color: "var(--color-content)",
      fontFamily: "var(--font-content)",
      fontSize: "1.1rem",
      padding: "10px 20px",
    },
  });
}

function errorToast(message, icon = "🚫") {
  toast(message, {
    icon,
    style: {
      borderRadius: "10px",
      background: "var(--color-background)",
      color: "var(--color-error)",
      fontFamily: "var(--font-content)",
      fontSize: "1.1rem",
      padding: "10px 20px",
    },
  });
}

function loginToast(location) {
  // // // console.log(location);
  toast.dismiss();
  toast.custom((t) => (
    <div
      className={`${
        t.visible ? "animate-custom-enter" : "animate-custom-leave"
      } max-w-max bg-[#333] shadow-lg rounded-lg`}
    >
      <div className="w-full flex p-3 gap-3 items-center">
        <span>🚫</span>
        <p className="text-md font-bold text-red-600">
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
