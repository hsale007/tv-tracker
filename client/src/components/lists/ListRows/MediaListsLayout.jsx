export default function MediaListsLayout({ children }) {
  return (
    <div className="flex flex-col py-2 gap-4 max-w-list-rows w-full px-3 sm:px-5 lg:px-8">
      {children}
    </div>
  );
}
