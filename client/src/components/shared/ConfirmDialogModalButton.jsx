export default function ConfirmDialogModalButton({
  actionText,
  handleClick,
  variant = "default",
}) {
  const classVariants = {
    default: "bg-[#242024]/60 hover:bg-[#242024] text-offset",
    danger:
      "bg-[#2a0d10] border-2 border-[#ef3340] text-[#ff6b75] hover:bg-[#3a1015] hover:text-[#ff9aa1]",
    primary:
      "bg-[#30171f] border-2 border-branding text-[#ff8da5] hover:bg-[#421c26] hover:text-[#ffd5df]",
  };

  return (
    <>
      <button
        className={`${classVariants[variant]} py-3 px-5 rounded-full text-sm cursor-pointer`}
        onClick={handleClick}
      >
        {actionText}
      </button>
    </>
  );
}
