export default function MediaActionButton({
  mutatePending,
  onClickFunc,
  children,
}) {
  return (
    <button
      disabled={mutatePending}
      className={`hover:bg-white/20 py-1 rounded-2xl ${mutatePending ? "cursor-not-allowed" : "cursor-pointer"} flex-1 flex justify-center items-center`}
      onClick={onClickFunc}
    >
      {children}
    </button>
  );
}
