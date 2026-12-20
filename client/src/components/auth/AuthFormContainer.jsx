import { useState } from "react";
import validateFormData from "../../utils/validateRequests";
import FormErrors from "./FormErrors";
import { useSearchParams } from "react-router";
import AuthBackground from "./AuthBackground";

export default function AuthFormContainer({
  title,
  onSubmitAction,
  footer,
  serverError,
  schemaValidation,
  formData,
  children,
}) {
  const errorMessages = {
    server_error: "Something went wrong. Please try again later",
    google_denied: "Google sign-in was cancelled.",
    email_already_exists:
      "An account with this email already exists. Please login to your registered account",
    testing: "This is a trest",
  };
  const [params] = useSearchParams({});
  const [formError, setFormError] = useState(
    params.get("error")
      ? new Error(
          errorMessages[params.get("error")] ??
            "Something went wrong. Please try again later",
        )
      : null,
  );

  function handleFormSubmit(e) {
    e.preventDefault();
    setFormError(null);
    const results = validateFormData(schemaValidation, formData);
    if (results.success) onSubmitAction(results.data);
    else setFormError(results.error);
  }

  return (
    <>
      <div className="rounded-2xl px-5 py-8 sm:p-10 w-full bg-auth-surface/75 backdrop-blur-sm shadow-2xl shadow-black/40 flex flex-col gap-4">
        <h2 className="text-2xl sm:text-3xl text-auth-content font-heading font-bold ">
          {title}
        </h2>
        <form className="flex flex-col gap-4 " onSubmit={handleFormSubmit}>
          {(formError || serverError) && (
            <FormErrors error={formError || serverError} />
          )}
          {children}
          {footer}
        </form>
      </div>
    </>
  );
}
