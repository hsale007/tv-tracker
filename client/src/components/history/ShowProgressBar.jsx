export default function ShowProgressBar({
  watchEpisodesCount,
  totalEpisodesCount,
}) {
  return (
    // <div className="absolute inset-x-0 bottom-0 bg-black/70 px-2 py-1.5">
    //   <p className="mb-1 text-content text-center text-xs">
    //     {watchEpisodesCount} / {totalEpisodesCount}
    //   </p>

    //   <div className="h-1 overflow-hidden rounded-full bg-white/20">
    //     <div
    //       className="h-full bg-primary"
    //       style={{
    //         width: `${(watchEpisodesCount / totalEpisodesCount) * 100}%`,
    //       }}
    //     />
    //   </div>
    // </div>
    <div className="absolute inset-x-1 bottom-2">
      <div
        className="bg-[#261a1e]/90 backdrop-blur-sm border border-white/10
      relative flex justify-center items-center rounded-full p-0.5"
      >
        <p className="z-10 my-auto gap-1 font-heading text-sm font-semibold text-[#f8f4f5]">
          {watchEpisodesCount === totalEpisodesCount ? (
            <span>Completed</span>
          ) : (
            <>
              <span>{watchEpisodesCount}</span>{" "}
              <span className="text-[10px] font-normal opacity-70">/</span>{" "}
              <span>{totalEpisodesCount}</span>
            </>
          )}
        </p>
        <div
          className="absolute inset-y-0 left-0 bg-primary rounded-full overflow-hidden"
          style={{
            width: `${(watchEpisodesCount / totalEpisodesCount) * 100}%`,
          }}
        ></div>
      </div>
    </div>
  );
}
