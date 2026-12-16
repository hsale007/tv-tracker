export default function StatItem({ title, stat }) {
  return (
    <div className="bg-surface-secondary rounded-2xl py-1 text-offset flex flex-col gap-1 items-center">
      <h3 className="border-b-[.3px] border-b-branding text-overlay-content text-xs sm:text-[14px] md:text-base">
        {title}
      </h3>
      <span className="text-muted text-xs sm:text-sm md:text-[15px]">
        {stat}
      </span>
    </div>
  );
}
