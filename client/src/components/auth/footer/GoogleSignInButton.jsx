export default function GoogleSignInButton() {
  return (
    <button
      type="button"
      onClick={() =>
        (window.location.href = `${import.meta.env.VITE_API_URL}/auth/google`)
      }
      className="flex justify-center items-center gap-3 w-full p-4 text-auth-content tracking-wide rounded-lg text-base sm:text-lg font-bold border border-auth-border hover:border-primary hover:shadow-md hover:shadow-primary/40 cursor-pointer"
    >
      <span>
        <svg className="w-5 h-5" viewBox="0 0 48 48">
          <path
            fill="#FFC107"
            d="M43.611 20.083H42V20H24v8h11.303C33.659 32.657 29.176 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.965 3.035l5.657-5.657C33.64 6.053 29.07 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
          />
          <path
            fill="#FF3D00"
            d="M6.306 14.691l6.571 4.819C14.655 16.108 18.961 13 24 13c3.059 0 5.842 1.154 7.965 3.035l5.657-5.657C33.64 6.053 29.07 4 24 4c-7.732 0-14.41 4.385-17.694 10.691z"
          />
          <path
            fill="#4CAF50"
            d="M24 44c5.117 0 9.77-1.955 13.298-5.142l-6.141-5.199C29.055 35.091 26.638 36 24 36c-5.155 0-9.623-3.318-11.183-7.946l-6.522 5.025C9.543 39.556 16.227 44 24 44z"
          />
          <path
            fill="#1976D2"
            d="M43.611 20.083H42V20H24v8h11.303c-1.011 2.906-3.02 5.334-5.845 6.659l.003-.002 6.141 5.199C33.64 41.947 44 35 44 24c0-1.341-.138-2.65-.389-3.917z"
          />
        </svg>
      </span>
      <span>Continue with google</span>
    </button>
  );
}
