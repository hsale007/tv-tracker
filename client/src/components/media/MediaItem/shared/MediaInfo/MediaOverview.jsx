export default function MediaOverview({
  overview,
  hideOverview = false,
  isUnredacted,
  setIsUnredacted,
}) {
  if (!overview) return null;
  console.log(hideOverview, isUnredacted);
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-content border-b-2 border-b-primary font-heading text-xl font-bold max-w-max tracking-wider">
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
          className={`text-content font-content text-md transition-all duration-300 
            ${hideOverview && !isUnredacted && "bg-black py-3 text-transparent px-1 rounded cursor-pointer select-none w-full"}`}
        >
          {overview}
        </p>
        {hideOverview && !isUnredacted && (
          <button
            className="absolute cursor-pointer"
            onClick={() => setIsUnredacted(true)}
          >
            <span className="text-content font-content text-md px-4 hover:text-primary transition-all duration-500">
              Click to reveal episode overview
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
