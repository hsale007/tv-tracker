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
    console.log({ results });
    if (results.success) onSubmitAction(results.data);
    else setFormError(results.error);
  }

  console.log({ params, error: params.get("error") });

  return (
    <div className="flex flex-col justify-center items-center gap-5 flex-1 mb-10">
      <AuthBackground />
      <h2 className="text-4xl text-primary font-heading font-bold px-10">
        {title}
      </h2>
      <div className="bg-overlay rounded-2xl p-10 w-full max-w-[600px]">
        <form className="flex flex-col gap-4" onSubmit={handleFormSubmit}>
          {(formError || serverError) && (
            <FormErrors error={formError || serverError} />
          )}
          {children}
          {footer}
        </form>
      </div>
    </div>
  );
}
