import { useState } from "react";
import { userRegistrationSchema } from "../../schemas/userSchema.js";
import { useRegister } from "../../hooks/useMutateUser.js";
import AuthFormContainer from "./AuthFormContainer.jsx";
import AuthFormFooter from "./footer/AuthFormFooter.jsx";
import AuthSubmitButton from "./footer/AuthSubmitButton.jsx";
import AuthRedirectLink from "./footer/AuthRedirectLink.jsx";
import AuthFormFields from "./AuthFormFields.jsx";

export default function RegisterForm() {
  const { mutate: registerUser, isPending, error: serverError } = useRegister();
  const [formData, setFormData] = useState({
    email: "",
    username: "",
    password: "",
    passwordConfirmation: "",
  });

  return (
    <AuthFormContainer
      title={"Create your Tracker Account"}
      onSubmitAction={registerUser}
      schemaValidation={userRegistrationSchema}
      formData={formData}
      isPending={isPending}
      serverError={serverError}
      footer={
        <AuthFormFooter>
          <AuthSubmitButton
            buttonSubmittingText={"Creating Account..."}
            buttonText={"Create Account"}
            isPending={isPending}
          />
          <AuthRedirectLink
            text={"Already have an account?"}
            linkText={"Sign in"}
            to={"/login"}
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
        name={"username"}
        value={formData.username}
        setFormData={setFormData}
        required
      />
      <AuthFormFields
        name={"password"}
        value={formData.password}
        setFormData={setFormData}
        required
      />
      <AuthFormFields
        name={"passwordConfirmation"}
        value={formData.passwordConfirmation}
        setFormData={setFormData}
        required
      />
    </AuthFormContainer>
  );
}
