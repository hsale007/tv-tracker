import { useState } from "react";

export default function Toggle({ label, checked, handleOnChange }) {
  const [isChecked, setIsChecked] = useState(checked);

  return (
    <div className="font-content text-content flex gap-4 w-full text-lg justify-between">
      <div className="overflow-hidden text-ellipsis">
        <span>{label}</span>
      </div>
      <label className="relative flex items-center cursor-pointer">
        <input
          type="checkbox"
          className={`appearance-none w-11 h-6 text-2xl rounded-full transition-all duration-300 bg-size-[auto_500px] ease-in-out cursor-pointer ${isChecked ? "bg-primary" : "bg-white"}`}
          value={isChecked}
          onChange={(e) => {
            setIsChecked(!isChecked);
            handleOnChange(!isChecked);
          }}
        />
        <span
          className={`w-5 h-5 absolute bg-linear-to-r from-[#3b3a4e] to-[#272733] rounded-2xl transition-all duration-300 ease-in-out cursor-pointer ${isChecked ? "translate-x-5.5 scale-105" : "left-0.5"}`}
        ></span>
      </label>
    </div>
  );
}
