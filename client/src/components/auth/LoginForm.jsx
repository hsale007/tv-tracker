import { useState } from "react";
import { userLoginSchema } from "../../schemas/userSchema";
import { FaCheck } from "react-icons/fa";
import { useLogin } from "../../hooks/useMutateUser";
import AuthFormContainer from "./AuthFormContainer";
import AuthFormFields from "./AuthFormFields";
import AuthFormFooter from "./footer/AuthFormFooter";
import AuthSubmitButton from "./footer/AuthSubmitButton";
import GoogleSignInButton from "./footer/GoogleSignInButton";
import AuthRedirectLink from "./footer/AuthRedirectLink";

export default function LoginForm() {
  const { mutate: loginUser, error: serverError, isPending } = useLogin();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    remember: false,
  });

  return (
    <AuthFormContainer
      title={"Sign in to Tracker"}
      onSubmitAction={loginUser}
      schemaValidation={userLoginSchema}
      formData={formData}
      isPending={isPending}
      serverError={serverError}
      footer={
        <AuthFormFooter>
          <AuthSubmitButton
            buttonSubmittingText={"Signing In..."}
            buttonText={"Sign In"}
            isPending={isPending}
          />
          <div className="flex justify-center items-center">
            <span className="grow border-t-1 border-muted"></span>
            <span className="text-content font-heading px-7">Or</span>
            <span className="grow border-t-1 border-muted"></span>
          </div>
          <GoogleSignInButton />
          <AuthRedirectLink
            text={"Don't have an account?"}
            linkText={"Register Now"}
            to={"/register"}
          />
        </AuthFormFooter>
      }
    >
      <AuthFormFields
        name={"email"}
        value={formData.email}
        setFormData={setFormData}
        required
        autoFocus
      />
      <AuthFormFields
        name={"password"}
        value={formData.password}
        setFormData={setFormData}
        required
      />

      <div className="relative flex items-center flex-row-reverse justify-end gap-2 font-content text-offset mt-2 ml-0.5">
        <label htmlFor="remember" className="cursor-pointer text-auth-muted">
          Remember me
        </label>
        <div className="relative max-w-fit max-h-fit text-auth-content">
          <input
            type="checkbox"
            id="remember"
            name="remember"
            className="w-5 h-5 block rounded-sm cursor-pointer appearance-none border-2 border-auth-border peer/remember"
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
    </AuthFormContainer>
  );
}
