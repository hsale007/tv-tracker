import { toast } from "react-hot-toast";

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

export { successToast, errorToast };
