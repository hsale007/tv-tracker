import { useState } from "react";

export default function Toggle({ label, checked, handleOnChange }) {
  const [isChecked, setIsChecked] = useState(checked);

  return (
    <div className="text-overlay-content flex gap-4 w-full text-lg justify-between">
      <div className="whitespace-nowrap">
        <span className="text-sm md:text-base">{label}</span>
      </div>
      <label className="relative flex items-center cursor-pointer">
        <input
          type="checkbox"
          className={`appearance-none w-7 h-4.5 md:w-11 md:h-6 text-2xl rounded-full transition-all duration-300 bg-size-[auto_500px] ease-in-out cursor-pointer ${isChecked ? "bg-branding" : "bg-white"}`}
          value={isChecked}
          onChange={() => {
            setIsChecked(!isChecked);
            handleOnChange(!isChecked);
          }}
        />
        <span
          className={`w-3 h-3 md:w-5 md:h-5 absolute bg-linear-to-r from-[#3b3a4e] to-[#272733] rounded-2xl transition-all duration-300 ease-in-out cursor-pointer left-0.5 ${isChecked && "translate-x-full scale-105 left-0.5"}`}
        ></span>
      </label>
    </div>
  );
}
