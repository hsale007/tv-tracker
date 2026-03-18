import { useState, useRef, useEffect } from "react";
import { MdOutlineMailOutline, MdOutlinePersonOutline } from "react-icons/md";
import { CiLock } from "react-icons/ci";
import { userRegistrationSchema } from "../schemas/userSchema.js";
import validateFormData from "../utils/validateRequests";
import LoadingSpinner from "./LoadingSpinner.jsx";
import FormErrors from "./FormErrors.jsx";

export default function RegisterForm({ registerUser, serverError, isPending }) {
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    email: "",
    username: "",
    password: "",
    passwordConfirmation: "",
  });

  useEffect(() => {
    if (serverError) setError(serverError);
  }, [serverError]);

  function handleFormSubmit(e) {
    e.preventDefault();
    setError(null);
    const results = validateFormData(userRegistrationSchema, formData);
    if (results.success) registerUser(results.data);
    else setError(results.error);
  }

  return (
    <div className="min-h-screen flex flex-col justify-center items-center gap-10">
      <h2 className="text-3xl text-white font-bold">
        Create your Tracker Account
      </h2>
      <div className="flex flex-col rounded-2xl p-10 bg-white w-full max-w-[600px] mb-50">
        <form className="flex flex-col gap-4" onSubmit={handleFormSubmit}>
          {error && <FormErrors error={error} />}
          <div className="flex flex-col gap-2">
            <label className="text-lg" htmlFor="email">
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
            <label className="text-xl" htmlFor="username">
              Username
            </label>
            <div className="relative">
              <MdOutlinePersonOutline
                className="absolute top-[50%] translate-y-[-50%] left-2"
                size={30}
              />
              <input
                className="w-full rounded-xl pb-2 pt-2 pl-11 border-black border-2 focus:outline-2 focus:-outline-offset-2 focus:outline-solid focus:outline-red-500 "
                type="text"
                id="username"
                name="username"
                placeholder="What should we call you?"
                value={formData.username}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...formData,
                    username: e.target.value,
                  }))
                }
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
          <div className="flex flex-col gap-2">
            <label htmlFor="passwordConfirmation" className=" text-xl">
              Password Confirmation
            </label>
            <div className="relative">
              <CiLock
                className="absolute top-[50%] translate-y-[-50%] left-2"
                size={30}
              />
              <input
                className="w-full rounded-lg pb-2 pt-2 pl-11 border-black border-2 focus:outline-2 focus:-outline-offset-2 focus:outline-solid focus:outline-red-500"
                type="password"
                name="passwordConfirmation"
                id="passwordConfirmation"
                placeholder="Confirm your password"
                value={formData.passwordConfirmation}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    passwordConfirmation: e.target.value,
                  }))
                }
                required
              />
            </div>
          </div>

          <button
            disabled={isPending}
            className={`flex overflow-hidden justify-center gap-5 mt-4 w-full bg-rose-400 text-white rounded-lg text-xl font-bold p-4 hover:opacity-70 cursor-${isPending ? "not-allowed" : "pointer"}`}
            type="submit"
          >
            <span>Create account</span>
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
