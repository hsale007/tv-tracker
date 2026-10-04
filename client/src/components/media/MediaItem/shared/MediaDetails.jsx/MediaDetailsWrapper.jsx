export default function MediaDetailsWrapper({ children }) {
  return (
    <section className="flex flex-col gap-4 w-full col-span-2 xl:col-span-1">
      <h1 className="font-heading text-content border-b-2 border-b-primary font-bold text-xl tracking-wider">
        Details
      </h1>
      <div className="grid grid-cols-2 gap-x-15 gap-y-2">{children}</div>
    </section>
  );
}
