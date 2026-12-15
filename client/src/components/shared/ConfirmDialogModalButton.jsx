export default function ConfirmDialogModalButton({
  actionText,
  handleClick,
  variant = "default",
  autoFocus,
}) {
  const classVariants = {
    default:
      "bg-overlay-btn-default/60 hover:bg-overlay-btn-default text-overlay-content",

    danger:
      "bg-overlay-btn-danger border-2 border-overlay-btn-danger-border text-overlay-btn-danger-content hover:bg-overlay-btn-danger-hover hover:text-overlay-btn-danger-content-hover",

    primary:
      "bg-overlay-btn-primary border-2 border-branding text-overlay-btn-primary-content hover:bg-overlay-btn-primary-hover hover:text-overlay-btn-primary-content-hover",
  };

  return (
    <>
      <button
        className={`${classVariants[variant]} ${autoFocus && "data-initial-focus"} py-2 px-3 md:py-3 md:px-5 rounded-full text-xs md:text-sm cursor-pointer`}
        onClick={handleClick}
      >
        {actionText}
      </button>
    </>
  );
}
