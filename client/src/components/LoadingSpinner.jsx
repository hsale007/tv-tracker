export default function LoadingSpinner({
  size = "size-12",
  color = "text-content",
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
