export default function MediaDetailsWrapper({ children }) {
  return (
    <section className="flex flex-col gap-4 w-full col-span-2 row-span-2 xl:col-span-1">
      <h2 className="font-heading text-content border-b-2 border-b-primary font-bold text-xl md:text-2xl tracking-wider">
        Details
      </h2>
      <div className="grid grid-cols-2 gap-x-8 gap-y-3">{children}</div>
    </section>
  );
}
