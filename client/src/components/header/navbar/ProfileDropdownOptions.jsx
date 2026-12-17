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
        const spoilers = userSettings.spoilerSettings.spoilerLevel;
        console.log({ spoilers });
        if (spoilers === "full" || spoilers === "custom") return true;
        return false;
      }
    }
  };

  const handleValueUpdate = (key) => {
    switch (key) {
      case "theme":
        handleThemeToggle();
        break;
      case "spoilerSettings":
        {
          const oldSpoilerLevel = userSettings.spoilerSettings.spoilerLevel;
          const newSpoilerLevel = oldSpoilerLevel === "full" ? "none" : "full";
          updateUserSettings({
            spoilerSettings: {
              hideEpisodeImage: newSpoilerLevel === "full" ? true : false,
              hideEpisodeOverview: newSpoilerLevel === "full" ? true : false,
              spoilerLevel: newSpoilerLevel,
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
      <div className="pr-4 flex flex-col gap-5">
        {dropDownItems.map((item) => (
          <div key={item.key}>
            {item.type === "toggle" ? (
              <Toggle
                label={item.label}
                checked={getSettingValue(item.key)}
                handleOnChange={(value) => handleValueUpdate(item.key, value)}
              />
            ) : (
              <LogoutButton username={user.username} logout={logout} />
            )}
          </div>
        ))}
      </div>
    </Dropdown>
  );
}
