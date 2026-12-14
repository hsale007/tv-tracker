export default function MediaOverview({
  overview,
  hideOverview = false,
  isUnredacted,
  setIsUnredacted,
}) {
  if (!overview) return null;

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-content border-b-2 border-b-primary text-md lg:text-xl font-bold max-w-max tracking-wider">
        Overview
      </h3>
      <div className="flex items-center relative">
        {hideOverview && isUnredacted && (
          <button
            className="absolute cursor-pointer -bottom-6 left-0 opacity-70 text-[0.82rem] hover:opacity-100"
            onClick={() => setIsUnredacted(false)}
          >
            <span className="text-content font-content text-md hover:text-primary transition-all ">
              Hide Overview
            </span>
          </button>
        )}
        <p
          className={`text-secondary text-sm lg:text-base transition-all duration-300
            ${hideOverview && !isUnredacted && "bg-black py-3 text-transparent rounded-2xl cursor-pointer h-12 overflow-hidden select-none"}`}
        >
          {overview}
        </p>
        {hideOverview && !isUnredacted && (
          <button
            className="absolute cursor-pointer"
            onClick={() => setIsUnredacted(true)}
          >
            <span className="text-white/90 font-content text-md px-4 hover:text-primary transition-all duration-500">
              Click to reveal episode overview
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
