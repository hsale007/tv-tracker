import { useState } from "react";
import { userLoginSchema } from "../../../server/src/schemas/userSchema";
import validateFormData from "../utils/validateRequests";
import { MdOutlineMailOutline } from "react-icons/md";
import { CiLock } from "react-icons/ci";
import LoadingSpinner from "./LoadingSpinner";

export default function LoginForm({
  submitForm,
  isPending,
  serverError,
  setServerError,
}) {
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  function handleFormSubmit(e) {
    e.preventDefault();
    setServerError(null);
    setError(null);
    const results = validateFormData(userLoginSchema, formData);
    if (results.success) submitForm(formData);
    else {
      console.error(results.error);
      setError(results.error);
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-center items-center gap-10">
      <h2 className="text-3xl text-white font-bold">
        Sign in to your Tracker account
      </h2>
      <div className="bg-white rounded-2xl p-10 w-full max-w-[600px] mb-50">
        <form className="flex flex-col gap-4" onSubmit={handleFormSubmit}>
          {serverError && (
            <div className="bg-red-800/25 text-red-900 p-5 rounded-2xl ">
              <p>{serverError.message}</p>
            </div>
          )}
          {error && (
            <div className="bg-red-800/25 text-red-900 py-5 px-8 rounded-2xl ">
              {error?.issues.length === 1 ? (
                <p> {error.issues[0].message}</p>
              ) : (
                <ul className="list-disc">
                  {error?.issues.map((err, index) => (
                    <li key={index}>{err.message}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="text-lg">
              Email Address
            </label>
            <div className="relative">
              <MdOutlineMailOutline
                className="absolute top-[50%] translate-y-[-50%] left-2"
                size={30}
              />
              <input
                className="w-full rounded-lg pb-2 pt-2 pl-11 border-black border-2 focus:outline-2 focus:-outline-offset-2 focus:outline-solid focus:outline-red-500"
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
            <label htmlFor="password" className=" text-xl">
              Password
            </label>
            <div className="relative">
              <CiLock
                className="absolute top-[50%] translate-y-[-50%] left-2"
                size={30}
              />
              <input
                className="w-full rounded-lg pb-2 pt-2 pl-11 border-black border-2 focus:outline-2 focus:-outline-offset-2 focus:outline-solid focus:outline-red-500"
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
            className={`flex overflow-hidden justify-center gap-5 mt-4 w-full bg-rose-400 text-white rounded-lg text-xl font-bold p-4 hover:opacity-70 cursor-${isPending ? "not-allowed" : "pointer"} ${isPending && "opacity-70"}`}
            type="submit"
          >
            <span>Sign In</span>
            {isPending && (
              <span>
                <LoadingSpinner size={32} />
              </span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
