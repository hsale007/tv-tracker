export default function LoadingSpinner({ size = 48, color = "white" }) {
  return (
    <div
      style={{
        height: `${size}px`,
        width: `${size}px`,
        borderColor: `${color}`,
        borderTopColor: "transparent",
      }}
      className={`border-4 rounded-full animate-spin`}
    ></div>
  );
}
