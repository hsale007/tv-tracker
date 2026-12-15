export default function Header({ children }) {
  return (
    <header
      className="flex justify-around p-2 bg-background
          text-content px-10 shadow-2xl"
    >
      {children}
    </header>
  );
}
