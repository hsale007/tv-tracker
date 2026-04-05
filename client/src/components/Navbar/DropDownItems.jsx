import { CgProfile } from "react-icons/cg";
import { Link } from "react-router";
import Toggle from "./Toggle";
import Logout from "./Logout";
import resolveTheme from "../../utils/resolveTheme";
import { useUpdateUserSettings } from "../../hooks/useMutateUser";
import { UserSettingsContext } from "../../contexts/UserSettings";
import { useContext } from "react";
import { useQueryClient } from "@tanstack/react-query";

export default function DropDownItems({ user, logout, profileDropdown }) {
  const { isProfileOpen, setIsProfileOpen } = profileDropdown;
  const { userSettings, setUserSettings } = useContext(UserSettingsContext);
  const { mutate: updateUserSettings } = useUpdateUserSettings();
  const queryClient = useQueryClient();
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
        let theme = resolveTheme(userSettings.theme || "system");
        return theme === "dark";
      case "spoilerSettings":
        let spoilers = userSettings.spoilerSettings.spoilerLevel;
        if (spoilers === "full" || spoilers === "custom") return true;
        return false;
    }
  };

  const handleValueUpdate = (key, value) => {
    switch (key) {
      case "theme":
        let theme = value === true ? "dark" : "light";
        localStorage.setItem(`theme`, theme);
        setUserSettings((prev) => ({
          ...prev,
          theme,
        }));
        updateUserSettings({ theme });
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
      className="relative group/profile"
      onMouseEnter={() => setIsProfileOpen(true)}
      onMouseLeave={() => setIsProfileOpen(false)}
    >
      <div className="flex flex-col gap-2 justify-center items-center h-full group-hover/profile:text-primary">
        <CgProfile size={20} />
        <span>Profile</span>
      </div>
      {isProfileOpen && (
        <div className="absolute w-58 bg-background-dropdown text-primary right-[50%] translate-x-[50%] flex items-center justify-center flex-col gap-3 border rounded-lg p-3">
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
              children = <Logout username={user.username} logout={logout} />;
            }

            return (
              <div key={item.key} className="w-full py-1">
                {children}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
