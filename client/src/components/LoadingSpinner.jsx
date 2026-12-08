export default function LoadingSpinner({ size = 48, color = "text-white" }) {
  return (
    <div
      style={{
        height: `${size}px`,
        width: `${size}px`,
        // borderColor: `${color}`,
        borderTopColor: "transparent",
      }}
      className={`border-4 rounded-full animate-spin ${color}`}
    ></div>
  );
}
