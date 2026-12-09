import { useState, useEffect } from "react";
import { userLoginSchema } from "../../schemas/userSchema";
import validateFormData from "../../utils/validateRequests";
import { MdOutlineMailOutline, MdLockOutline } from "react-icons/md";
import LoadingSpinner from "../LoadingSpinner";
import FormErrors from "./shared/FormErrors";
import { FaCheck } from "react-icons/fa";
import { useSearchParams } from "react-router";
import { Link } from "react-router";

export default function LoginForm({ loginUser, isPending, serverError }) {
  const [formError, setFormError] = useState(null);
  const [params, _] = useSearchParams({});
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    remember: false,
  });

  const errorMessages = {
    sever_error: "Something went wrong. Please try again later",
    google_denied: "Google sign-in was cancelled.",
  };

  useEffect(() => {
    if (params.get("error"))
      setFormError(
        new Error(
          errorMessages[params.get("error")] ||
            "Something went wrong. Please try again later",
        ),
      );
    else setFormError(null);
  }, [params]);

  function handleFormSubmit(e) {
    e.preventDefault();
    setFormError(null);
    const results = validateFormData(userLoginSchema, formData);
    if (results.success) loginUser(results.data);
    else setFormError(results.error);
  }

  return (
    <div className="flex flex-col justify-center items-center gap-5 flex-1 mb-10">
      <h2 className="text-4xl text-primary font-heading font-bold px-10">
        Sign in to your Tracker account
      </h2>
      <div className="bg-overlay rounded-2xl p-10 w-full max-w-[600px]">
        <form className="flex flex-col gap-4" onSubmit={handleFormSubmit}>
          {(formError || serverError) && (
            <FormErrors error={formError || serverError} />
          )}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="email"
              className="text-lg font-content text-overlay-content"
            >
              Email Address
            </label>
            <div className="relative">
              <span>
                <MdOutlineMailOutline
                  className="absolute top-[50%] translate-y-[-50%] left-2 text-muted"
                  size={30}
                />
              </span>
              <input
                className="bg-surface w-full rounded-lg pb-2 pt-2 pl-11 text-offset placeholder:text-muted border-border border-2 
                focus:outline-3 focus:-outline-offset-2 focus:outline-solid focus:outline-primary transition-[outline] duration-200"
                type="email"
                name="email"
                id="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    email: e.target.value,
                  }))
                }
                autoFocus
                required
              />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="password"
              className="text-lg font-content text-overlay-content"
            >
              Password
            </label>
            <div className="relative">
              <span>
                <MdLockOutline
                  className="absolute top-[50%] translate-y-[-50%] left-2 text-muted"
                  size={30}
                />
              </span>
              <input
                className="w-full rounded-lg pb-2 pt-2 pl-11 font-content text-offset placeholder:text-muted border-border border-2 
                focus:outline-3 focus:-outline-offset-2 focus:outline-solid focus:outline-primary transition-[outline] duration-200"
                type="password"
                name="password"
                id="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    password: e.target.value,
                  }))
                }
                required
              />
            </div>
          </div>
          <div className="relative flex items-center flex-row-reverse justify-end gap-2 font-content text-offset mt-2 ml-0.5">
            <label htmlFor="remember" className="cursor-pointer">
              Remember me
            </label>
            <div className="relative max-w-fit max-h-fit">
              <input
                type="checkbox"
                id="remember"
                name="remember"
                className="w-5 h-5 block rounded-sm cursor-pointer appearance-none bg-background-secondary border peer/remember"
                checked={formData.remember}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    remember: e.target.checked,
                  }))
                }
              />
              <FaCheck
                className="left-[50%] translate-x-[-50%] top-[50%] translate-y-[-50%] peer-checked/remember:visible invisible text-primary absolute pointer-events-none"
                size={16}
              />
            </div>
          </div>
          <button
            disabled={isPending}
            className={`flex justify-center items-center gap-5 mt-2 mb-3 w-full bg-primary font-heading tracking-wide text-content rounded-lg text-2xl font-bold p-4 hover:opacity-70 cursor-${isPending ? "not-allowed" : "pointer"} ${isPending && "opacity-70"}`}
            type="submit"
          >
            <span>{isPending ? "Signing In..." : "Sign In"}</span>
            {isPending && (
              <span>
                <LoadingSpinner size={24} />
              </span>
            )}
          </button>
          <div className="flex justify-center items-center">
            <span className="grow border-t-2 border-offset/30 "></span>
            <span className="text-offset font-heading px-7">Or</span>
            <span className="grow border-t-2 border-offset/30 "></span>
          </div>
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => (window.location.href = "/api/auth/google")}
              className=" bg-background-secondary flex justify-center items-center gap-3 w-full p-4 text-offset tracking-wide rounded-lg text-xl font-bold border hover:border-primary hover:shadow-md hover:shadow-primary cursor-pointer"
            >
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
              Continue with google
            </button>
            {/*
            TODO: APPLE ACCOUNT NOT WORKING FINISH LATER
            <button
              type="button"
              className=" bg-background-secondary flex justify-center items-center gap-3 w-full p-4 text-offset tracking-wide rounded-lg text-xl font-bold border hover:border-primary hover:shadow-md hover:shadow-primary cursor-pointer"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M16.365 1.43c0 1.14-.47 2.23-1.23 3.02-.8.83-2.12 1.47-3.32 1.38-.15-1.11.42-2.29 1.2-3.08.8-.83 2.2-1.43 3.35-1.32zM21.73 17.21c-.57 1.31-.85 1.9-1.59 3.07-1.04 1.66-2.51 3.73-4.34 3.75-1.63.02-2.05-1.05-4.27-1.04-2.22.01-2.69 1.06-4.32 1.04-1.83-.02-3.22-1.87-4.26-3.53-2.9-4.64-3.2-10.08-1.41-12.84 1.28-1.98 3.3-3.14 5.2-3.14 1.95 0 3.17 1.07 4.78 1.07 1.56 0 2.52-1.08 4.76-1.08 1.7 0 3.5.93 4.77 2.54-4.19 2.3-3.51 8.35.68 10.16z" />
              </svg>
              Continue with Apple
            </button> */}
          </div>
          <div className="flex justify-center">
            <p className="font-content text-offset flex gap-2 tracking-wider">
              Don't have an account?
              <span className="text-primary font-content cursor-pointer">
                <Link to={"/register"}>Sign up now</Link>
              </span>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
