import { errorToast } from "../helpers/toast";

export function handleMutationError(error) {
  if (error?.code && error?.message) {
    return errorToast({ message: error.message });
  } else
    errorToast({
      message: "Something went wrong. Please try again later.",
    });
}
