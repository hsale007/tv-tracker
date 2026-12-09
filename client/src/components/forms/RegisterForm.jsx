import { useState } from "react";
import {
  MdOutlineMailOutline,
  MdOutlinePersonOutline,
  MdLockOutline,
} from "react-icons/md";
import { userRegistrationSchema } from "../../schemas/userSchema.js";
import validateFormData from "../../utils/validateRequests.js";
import LoadingSpinner from "../LoadingSpinner.jsx";
import FormErrors from "./shared/FormErrors.jsx";
import { Link } from "react-router";

export default function RegisterForm({ registerUser, serverError, isPending }) {
  const [formError, setFormError] = useState(null);
  const [formData, setFormData] = useState({
    email: "",
    username: "",
    password: "",
    passwordConfirmation: "",
  });

  function handleFormSubmit(e) {
    e.preventDefault();
    setFormError(null);
    const results = validateFormData(userRegistrationSchema, formData);
    if (results.success) registerUser(results.data);
    else setFormError(results.error);
  }

  return (
    <div className="flex flex-col items-center justify-center gap-5 flex-1 mb-10">
      <h2 className="text-4xl text-primary font-heading font-bold px-10">
        Create your Tracker Account
      </h2>
      <div className="bg-overlay rounded-2xl p-10 w-full max-w-[600px]">
        <form className="flex flex-col gap-4" onSubmit={handleFormSubmit}>
          {(formError || serverError) && (
            <FormErrors error={formError || serverError} />
          )}
          <div className="flex flex-col gap-1">
            <label className="text-lg font-content text-offset" htmlFor="email">
              Email Address
            </label>
            <div className="relative">
              <span>
                <MdOutlineMailOutline
                  className="absolute top-[50%] translate-y-[-50%] left-2 text-offset"
                  size={30}
                />
              </span>
              <input
                className="w-full bg-surface rounded-lg pb-2 pt-2 pl-11 font-content text-offset placeholder:text-offset border-border border-2 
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
              className="text-lg font-content text-offset"
              htmlFor="username"
            >
              Username
            </label>
            <div className="relative">
              <span>
                <MdOutlinePersonOutline
                  className="absolute top-[50%] translate-y-[-50%] left-2 text-offset"
                  size={30}
                />
              </span>
              <input
                className="w-full bg-surface rounded-lg pb-2 pt-2 pl-11 font-content text-offset placeholder:text-offset border-border border-2 
                focus:outline-3 focus:-outline-offset-2 focus:outline-solid focus:outline-primary transition-[outline] duration-200"
                type="text"
                id="username"
                name="username"
                placeholder="What should we call you?"
                value={formData.username}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    username: e.target.value,
                  }))
                }
                required
              />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="password"
              className="text-lg font-content text-offset"
            >
              Password
            </label>
            <div className="relative">
              <span>
                <MdLockOutline
                  className="absolute top-[50%] translate-y-[-50%] left-2 text-offset"
                  size={30}
                />
              </span>
              <input
                className="w-full bg-surface  rounded-lg pb-2 pt-2 pl-11 font-content text-offset placeholder:text-offset border-border border-2 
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
          <div className="flex flex-col gap-1">
            <label
              htmlFor="passwordConfirmation"
              className="text-lg font-content text-offset"
            >
              Password Confirmation
            </label>
            <div className="relative">
              <span>
                <MdLockOutline
                  className="absolute top-[50%] translate-y-[-50%] left-2 text-offset"
                  size={30}
                />
              </span>
              <input
                className="w-full bg-surface rounded-lg pb-2 pt-2 pl-11 font-content text-offset placeholder:text-offset border-border border-2 
                focus:outline-3 focus:-outline-offset-2 focus:outline-solid focus:outline-primary transition-[outline] duration-200"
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
            className={`flex justify-center items-center gap-5 mt-4 bg-primary font-heading tracking-wider
              text-content rounded-2xl text-2xl font-bold p-4 hover:opacity-70 cursor-${isPending ? "not-allowed" : "pointer"} ${isPending && "opacity-70"}`}
            type="submit"
          >
            <span>Create account</span>
            {isPending && (
              <span>
                <LoadingSpinner size={24} />
              </span>
            )}
          </button>
          <div className="flex justify-center mt-2">
            <p className="font-content text-offset flex gap-2 tracking-wider">
              Already have an account?
              <span className="text-primary font-content cursor-pointer">
                <Link to={"/login"}>Log in</Link>
              </span>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
