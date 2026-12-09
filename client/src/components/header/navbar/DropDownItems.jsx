import { CgProfile } from "react-icons/cg";
import Toggle from "./Toggle";
import { useRef } from "react";
import { useUpdateUserSettings } from "../../../hooks/useMutateUser";
import { useTheme } from "../../../contexts/ThemeContext";
import Dropdown from "../../shared/Dropdown";
import LogoutButton from "./LogoutButton";

export default function DropDownItems({ user, logout, profileDropdown }) {
  const { isProfileOpen, setIsProfileOpen } = profileDropdown;
  const userSettings = user.userSettings;
  const { mutate: updateUserSettings } = useUpdateUserSettings();
  const headerRef = useRef(null);
  const { handleThemeToggle } = useTheme();
  const dropDownItems = [
    {
      type: "toggle",
      key: "theme",
      label: "Dark Mode",
    },
    {
      type: "toggle",
      key: "spoilerSettings",
      label: "Hide Spoilers",
    },
    {
      type: "logout",
      key: "logout",
    },
  ];

  const getSettingValue = (key) => {
    switch (key) {
      case "theme":
        return userSettings.theme === "dark";
      case "spoilerSettings":
        let spoilers = userSettings.spoilerSettings.spoilerLevel;
        if (spoilers === "full" || spoilers === "custom") return true;
        return false;
    }
  };

  const handleValueUpdate = (key, value) => {
    switch (key) {
      case "theme":
        handleThemeToggle();
        break;
      case "spoilerSettings":
        let spoilerLevel = value === true ? "full" : "none";
        const newSpoilerSettings = Object.keys(
          userSettings.spoilerSettings,
        ).map((setting) => ({
          [setting]: value,
        }));
        setUserSettings((prev) => ({
          ...prev,
          spoilerSettings: {
            ...Object.assign({}, ...newSpoilerSettings),
            spoilerLevel,
          },
        }));
        updateUserSettings({
          spoilerSettings: {
            ...Object.assign({}, ...newSpoilerSettings),
            spoilerLevel,
          },
        });
        break;
    }
  };

  return (
    <div
      ref={headerRef}
      className="relative group/profile"
      onMouseEnter={() => setIsProfileOpen(true)}
    >
      <div className="flex flex-col gap-2 justify-center items-center h-full group-hover/profile:text-primary">
        <CgProfile size={20} />
        <span>Profile</span>
      </div>
      <Dropdown
        dropdownId={"profile-dropdown"}
        headerRef={headerRef}
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        closeOnMouseLeave={true}
      >
        <div className="pr-4">
          {dropDownItems.map((item) => {
            let children;
            if (item.type === "toggle") {
              children = (
                <Toggle
                  label={item.label}
                  checked={getSettingValue(item.key)}
                  handleOnChange={(value) => handleValueUpdate(item.key, value)}
                />
              );
            } else if (item.type === "logout") {
              children = (
                <LogoutButton username={user.username} logout={logout} />
              );
            }

            return (
              <div key={item.key} className="w-full py-3">
                {children}
              </div>
            );
          })}
        </div>
      </Dropdown>
    </div>
  );
}
