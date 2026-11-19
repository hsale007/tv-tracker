function getAddEpisodeConfirm({ episodeItem, onConfirm }) {
  return {
    title: "Mark episode as watched?",
    message: `Are you sure you want to mark "${episodeItem.title}" as watched?`,
    action: "add",
    onConfirm,
  };
}

function getRewatchEpisodeConfirm({ episodeItem, onConfirm }) {
  return {
    title: "Mark episode as rewatched?",
    message: `Are you sure you want to mark "${episodeItem.title}" as rewatched?`,
    action: "add",
    onConfirm,
  };
}

function getRemoveEpisodeConfirm({ episodeItem, onConfirm }) {
  return {
    title: "Remove episode from history?",
    message: `All watches of "${episodeItem.title}" will be removed. This action can't be undone.`,
    action: "remove",
    onConfirm,
  };
}

function getAddEpisodesThroughConfirm({ episodeItem, onConfirm }) {
  return {
    title: "Mark all episodes until here as watched?",
    message: `Are you sure you want to mark all episodes until ${episodeItem.title} as watched?`,
    action: "add",
    onConfirm,
  };
}

export {
  getAddEpisodeConfirm,
  getRewatchEpisodeConfirm,
  getRemoveEpisodeConfirm,
  getAddEpisodesThroughConfirm,
};
