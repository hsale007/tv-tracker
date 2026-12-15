export default function MediaItemLayout({
  historySidebar,
  poster,
  info,
  details,
  secondaryContent,
  episodes,
}) {
  return (
    <div className="flex flex-col gap-6 md:gap-8 lg:gap-10">
      {historySidebar}

      <div
        className="grid grid-cols-1 items-start
       md:grid-cols-[clamp(280px,35vw,350px)_minmax(0,1fr)] 
       xl:grid-cols-[clamp(250px,28vw,330px)_minmax(0,1fr)_minmax(0,1fr)] 
       gap-8 xl:gap-13"
      >
        <div className="w-[clamp(200px,75vw,350px)] mx-auto md:w-full relative">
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
