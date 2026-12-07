import { useQueryClient } from "@tanstack/react-query";

export function getAllCahches() {
  const queryClient = useQueryClient();
  const allQueries = queryClient.getQueryCache().getAll();
  allQueries.forEach((query) => {
    console.log({
      queryKey: query.queryKey,
      data: query.state.data,
      status: query.state.status,
      dataUpdatedAt: query.state.dataUpdatedAt,
      disabled: query.isDisabled(),
    });
  });
}
