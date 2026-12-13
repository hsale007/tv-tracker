import PageTitle from "../shared/PageTitle";

export default function MultiPageListItemsContainer({ title, children }) {
  return (
    <>
      {title && <PageTitle title={title} />}
      <section className="flex flex-col w-full max-w-list-page gap-4 mt-3 px-3 sm:px-5 lg:px-10">
        {children}
      </section>
    </>
  );
}
