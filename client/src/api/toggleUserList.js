async function toggleUserList({ type, mediaId, inList, slug }) {
  console.log(type, mediaId, inList, slug);
  let method;
  if (inList) method = "DELETE";
  else method = "POST";
  try {
    const response = await fetch(
      `/api/lists/${slug}/items/${type}/${mediaId}`,
      {
        method: method,
      },
    );
    const data = await response.json();
    if (!response.ok) throw new Error(data.message);
    return { data, method };
  } catch (error) {
    console.error(error);
    throw error;
  }
}

export { toggleUserList };
