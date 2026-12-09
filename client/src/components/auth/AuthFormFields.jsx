import {
  MdLockOutline,
  MdOutlineMailOutline,
  MdOutlinePersonOutline,
} from "react-icons/md";

export default function AuthFormFields({
  name,
  value,
  setFormData,
  ...inputProps
}) {
  const authFields = {
    email: {
      type: "email",
      name: "email",
      id: "email",
      label: "Email Address",
      placeholder: "Enter your email",
      icon: MdOutlineMailOutline,
      onChange: (newValue) =>
        setFormData((prev) => ({
          ...prev,
          email: newValue,
        })),
    },
    password: {
      type: "password",
      name: "password",
      id: "password",
      label: "Password",
      placeholder: "Enter your password",
      icon: MdLockOutline,
      onChange: (newValue) =>
        setFormData((prev) => ({
          ...prev,
          password: newValue,
        })),
    },
    passwordConfirmation: {
      type: "password",
      name: "passwordConfirmation",
      id: "passwordConfirmation",
      label: "Password Confirmation",
      placeholder: "Confirm your password",
      icon: MdLockOutline,
      onChange: (newValue) =>
        setFormData((prev) => ({
          ...prev,
          passwordConfirmation: newValue,
        })),
    },
    username: {
      type: "text",
      name: "username",
      id: "username",
      label: "Username",
      placeholder: "Enter your username",
      icon: MdOutlinePersonOutline,
      onChange: (newValue) =>
        setFormData((prev) => ({
          ...prev,
          username: newValue,
        })),
    },
  };

  const Icon = authFields[name].icon;

  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor={name}
        className="text-sm sm:text-base font-content text-overlay-content"
      >
        {authFields[name].label}
      </label>
      <div className="relative">
        <span>
          <Icon
            className="absolute top-[50%] translate-y-[-50%] left-2 text-muted"
            size={30}
          />
        </span>
        <input
          className="bg-auth-input w-full text-base rounded-lg pb-2 pt-2 pl-11 text-auth-content placeholder:text-auth-muted border-auth-border border-2 
                focus:outline-3 focus:-outline-offset-2 focus:outline-solid focus:outline-primary transition-[outline] duration-200"
          type={authFields[name].type}
          name={name}
          id={name}
          placeholder={authFields[name].placeholder}
          value={value}
          onChange={(e) => authFields[name].onChange(e.target.value)}
          {...inputProps}
        />
      </div>
    </div>
  );
}
