export default function MediaItemLayout({
  historySidebar,
  poster,
  info,
  details,
  secondaryContent,
  episodes,
  aspectRatio = "portrait",
}) {
  const POSTER_WIDTHS = {
    portrait: "clamp(220px,24vw,320px)",
    landscape: "clamp(360px,32vw,460px)",
  };

  return (
    <div className="flex flex-col gap-6 md:gap-8 lg:gap-10">
      {historySidebar}

      <div
        style={{
          "--poster-width": POSTER_WIDTHS[aspectRatio],
        }}
        className={`grid grid-cols-1 items-start
       md:grid-cols-[var(--poster-width)_minmax(0,1fr)] 
       xl:grid-cols-[var(--poster-width)_minmax(0,1fr)_minmax(0,1fr)] 
       gap-8 xl:gap-13`}
      >
        <div
          className={`${aspectRatio === "landscape" ? "mr-auto" : "mx-auto w-[clamp(200px,75vw,360px)] "} md:w-full relative`}
        >
          {poster}
        </div>
        <div className="h-full">{info}</div>

        <div className="md:col-span-2 xl:col-span-1">{details}</div>
      </div>
      {secondaryContent}
      {episodes}
    </div>
  );
}
