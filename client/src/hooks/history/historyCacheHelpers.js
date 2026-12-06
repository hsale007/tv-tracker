const updateNextUpCache = ({
  queryClient,
  showProgress,
  mediaItem,
  historyItemId,
}) => {
  queryClient.setQueryData(["next-up"], (oldData) => {
    console.log({ showProgress, historyItemId });
    if (!oldData?.pages?.length) return oldData;
    const pages = oldData.pages.map((page) => ({
      ...page,
      data: {
        ...page.data,
        nextUpItems: page.data?.nextUpItems.filter(
          (item) => item.historyItemId !== historyItemId,
        ),
      },
    }));

    if (showProgress?.nextEpisodeId) {
      if (!mediaItem) {
        console.log("we cannot update next up need to fetch again...");
        queryClient.invalidateQueries({ queryKey: ["next-up"], exact: true });
      }
      pages[0].data.nextUpItems.unshift({ ...showProgress, media: mediaItem });
    }

    return {
      ...oldData,
      pages,
    };
  });
};

export { updateNextUpCache };
