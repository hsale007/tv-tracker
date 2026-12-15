export default function LoadingSpinner({
  size = "size-12",
  color = "text-white",
}) {
  return (
    <div
      style={{
        borderTopColor: "transparent",
      }}
      className={`border-3 rounded-full animate-spin ${color} ${size}`}
    ></div>
  );
}
