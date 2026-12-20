import LoadingSpinner from "../../LoadingSpinner";

export default function AuthSubmitButton({
  buttonText,
  buttonSubmittingText,
  isPending,
}) {
  return (
    <button
      disabled={isPending}
      className={`flex justify-center items-center gap-5 mt-2 mb-3 w-full bg-primary font-heading 
        tracking-wide text-auth-content rounded-lg text-base sm:text-lg font-bold p-4 hover:opacity-70 cursor-${isPending ? "not-allowed" : "pointer"} ${isPending && "opacity-70"}`}
      type="submit"
    >
      <span>{isPending ? buttonSubmittingText : buttonText}</span>
      {isPending && (
        <span>
          <LoadingSpinner size={`size-6`} />
        </span>
      )}
    </button>
  );
}
