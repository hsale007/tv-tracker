function getAddShowConfirm({ title, onConfirm }) {
  return {
    title: "Mark show as watched?",
    message: `Are you sure you want to mark all unwatched episodes of "${title}" as watched?`,
    action: "add",
    onConfirm,
  };
}

function getRewatchShowConfirm({ title, onConfirm }) {
  return {
    title: "Mark show as rewatched?",
    message: `Are you sure you want to mark all episodes of "${title}" as watched again?`,
    action: "add",
    onConfirm,
  };
}

function getRemoveShowConfirm({ title, onConfirm }) {
  return {
    title: "Remove show from history?",
    message: `All episode watche of "${title}" will be removed. This action can't be undone.`,
    action: "remove",
    onConfirm,
  };
}

function getAddSeasonConfirm({ title, seasonNumber, onConfirm }) {
  return {
    title: "Mark season as watched?",
    message: `Are you sure you want to mark all unwatched episodes of "${title}" Season ${seasonNumber} as watched?`,
    action: "add",
    onConfirm,
  };
}

function getRemoveSeasonConfirm({ title, seasonNumber, onConfirm }) {
  return {
    title: "Remove season from history?",
    message: `All episodes watches of "${title}" Season ${seasonNumber} will be removed. This action can't be undone.`,
    action: "remove",
    onConfirm,
  };
}

function getRewatchSeasonConfirm({ title, seasonNumber, onConfirm }) {
  return {
    title: "Mark season as rewatched?",
    message: `Are you sure you want to mark all episodes of "${title}" Season ${seasonNumber} as watched again?`,
    action: "add",
    onConfirm,
  };
}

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

function getRemoveEpisodeWatchConfirm({ title, onConfirm }) {
  return {
    title: "Remove episode watch event?",
    message:
      "Are you sure you want to remove this watch event? This action can't be undone.",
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

function getAddMovieConfirm({ title, onConfirm }) {
  return {
    title: "Mark movie as watched?",
    message: `Are you sure you want to mark "${title}" as watched?`,
    action: "add",
    onConfirm,
  };
}

function getRewatchMovieConfirm({ title, onConfirm }) {
  return {
    title: "Mark movie as rewatched?",
    message: `Are you sure you want to mark "${title}" as watched again?`,
    action: "add",
    onConfirm,
  };
}

function getRemoveMovieConfirm({ title, onConfirm }) {
  return {
    title: "Remove movie from history?",
    message: `All watches of "${title}" will be remove. This action can't be undone.`,
    action: "remove",
    onConfirm,
  };
}

function getRemoveMovieWatchConfirm({ title, onConfirm }) {
  return {
    title: "Remove movie watch event?",
    message:
      "Are you sure you want to remove this watch event? This action can't be undone.",
    action: "remove",
    onConfirm,
  };
}

export {
  getAddShowConfirm,
  getRemoveShowConfirm,
  getRewatchShowConfirm,
  getAddSeasonConfirm,
  getRemoveSeasonConfirm,
  getRewatchSeasonConfirm,
  getAddEpisodeConfirm,
  getRewatchEpisodeConfirm,
  getRemoveEpisodeConfirm,
  getAddEpisodesThroughConfirm,
  getRemoveEpisodeWatchConfirm,
  getAddMovieConfirm,
  getRemoveMovieConfirm,
  getRewatchMovieConfirm,
  getRemoveMovieWatchConfirm,
};
