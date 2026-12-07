export default function StatItem({ title, stat }) {
  return (
    <div className="bg-[#241c1f] rounded-2xl py-1 text-offset flex flex-col gap-1 items-center">
      <h3 className="border-b-[.3px] border-b-branding">{title}</h3>
      <span className="text-muted">{stat}</span>
    </div>
  );
}
