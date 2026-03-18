import { useState, useEffect } from "react";
import { userLoginSchema } from "../schemas/userSchema";
import validateFormData from "../utils/validateRequests";
import { MdOutlineMailOutline, MdLockOutline } from "react-icons/md";
import LoadingSpinner from "./LoadingSpinner";
import FormErrors from "./FormErrors";

export default function LoginForm({ loginUser, isPending, serverError }) {
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  useEffect(() => {
    if (serverError) setError(serverError);
  }, [serverError]);

  function handleFormSubmit(e) {
    e.preventDefault();
    setError(null);
    const results = validateFormData(userLoginSchema, formData);
    if (results.success) loginUser(results.data);
    else setError(results.error);
  }

  return (
    <div className="min-h-screen flex flex-col justify-center items-center gap-10">
      <h2 className="text-4xl text-primary font-heading font-bold">
        Sign in to your Tracker account
      </h2>
      <div className="bg-background-secondary rounded-2xl p-10 w-full max-w-[600px] mb-50">
        <form className="flex flex-col gap-4" onSubmit={handleFormSubmit}>
          {error && <FormErrors error={error} />}
          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="text-xl font-content text-offset">
              Email Address
            </label>
            <div className="relative">
              <MdOutlineMailOutline
                className="absolute top-[50%] translate-y-[-50%] left-2 text-offset"
                size={30}
              />
              <input
                className="w-full rounded-lg pb-2 pt-2 pl-11 font-content text-offset placeholder:text-offset border-border border-2 focus:outline-2 focus:-outline-offset-2 focus:outline-solid focus:outline-red-500"
                type="text"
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
          <div className="flex flex-col gap-2">
            <label
              htmlFor="password"
              className="text-xl font-content text-offset"
            >
              Password
            </label>
            <div className="relative">
              <MdLockOutline
                className="absolute top-[50%] translate-y-[-50%] left-2 text-offset"
                size={30}
              />
              <input
                className="w-full rounded-lg pb-2 pt-2 pl-11 font-content text-offset placeholder:text-offset border-border border-2 focus:outline-2 focus:-outline-offset-2 focus:outline-solid focus:outline-red-500"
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
          {/* <div className="relative mb-6m">
            <input type="checkbox" id="remember" />
            <label htmlFor="remember" className="block">
              Remember me for 30 days
            </label>
          </div> */}
          <button
            disabled={isPending}
            className={`flex overflow-hidden justify-center items-center gap-5 mt-4 w-full bg-primary font-heading tracking-wide text-content rounded-lg text-2xl font-bold p-4 hover:opacity-70 cursor-${isPending ? "not-allowed" : "pointer"} ${isPending && "opacity-70"}`}
            type="submit"
          >
            <span>Sign In</span>
            {isPending && (
              <span>
                <LoadingSpinner size={28} />
              </span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
