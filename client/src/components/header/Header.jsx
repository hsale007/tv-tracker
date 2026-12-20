export default function Header({ children }) {
  return (
    <header className="flex  justify-around gap-10 p-2 bg-backgroundtext-content px-10 shadow-2xl">
      {children}
    </header>
  );
}
