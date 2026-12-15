import Toggle from "./Toggle";
import { useLogout, useUpdateUserSettings } from "../../../hooks/useMutateUser";
import { useTheme } from "../../../contexts/ThemeContext";
import Dropdown from "../../shared/Dropdown";
import LogoutButton from "./LogoutButton";

export default function ProfileDropdownOptions({
  user,
  isProfileOpen,
  setIsProfileOpen,
  headerRef,
  dropdownDirection,
}) {
  console.log("direction: ", { dropdownDirection });
  const userSettings = user.userSettings;
  const { mutate: updateUserSettings } = useUpdateUserSettings();
  const { mutate: logout } = useLogout();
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
      case "theme": {
        return userSettings.theme === "dark";
      }
      case "spoilerSettings": {
        let spoilers = userSettings.spoilerSettings.spoilerLevel;
        if (spoilers === "full" || spoilers === "custom") return true;
        return false;
      }
    }
  };

  const handleValueUpdate = (key, value) => {
    switch (key) {
      case "theme":
        handleThemeToggle();
        break;
      case "spoilerSettings":
        {
          let spoilerLevel = value === true ? "full" : "none";
          const newSpoilerSettings = Object.keys(
            userSettings.spoilerSettings,
          ).map((setting) => ({
            [setting]: value,
          }));
          updateUserSettings({
            spoilerSettings: {
              ...Object.assign({}, ...newSpoilerSettings),
              spoilerLevel,
            },
          });
        }
        break;
    }
  };

  return (
    <Dropdown
      dropdownId={"profile-dropdown"}
      headerRef={headerRef}
      isOpen={isProfileOpen}
      onClose={() => setIsProfileOpen(false)}
      closeOnMouseLeave={true}
      direction={dropdownDirection}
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
  );
}
