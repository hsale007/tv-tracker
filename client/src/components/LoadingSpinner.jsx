export default function LoadingSpinner({ size = 48, color = "white" }) {
  return (
    <div
      className={`w-[${size}px] h-[${size}px] border-4 border-${color} border-t-transparent rounded-full animate-spin`}
    ></div>
  );
}
