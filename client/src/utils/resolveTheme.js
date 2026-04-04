export default function resolveTheme(theme) {
  if (theme === "system")
    return (theme = window.matchMedia("(prefers-color-scheme:dark)").matches
      ? "dark"
      : "light");
  return theme;
}
