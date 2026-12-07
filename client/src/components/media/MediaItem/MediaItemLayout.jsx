export default function MediaItemLayout({
  historySidebar,
  poster,
  info,
  details,
  secondaryContent,
  episodes,
}) {
  return (
    <div className="flex flex-col gap-10">
      {historySidebar}

      <div className="grid grid-rows-[auto_auto] md:grid-cols-[auto_1fr] xl:grid-cols-[auto_1fr_1fr] gap-8 xl:gap-13">
        {poster}
        {info}
        {details}
      </div>
      {secondaryContent}
      {episodes}
    </div>
  );
}
