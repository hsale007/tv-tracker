export default function MediaListRowLayout({ header, children }) {
  return (
    <section className="flex flex-col gap-2 group/row">
      <div className="flex gap-3 items-center justify-between">{header}</div>
      {children}
    </section>
  );
}
