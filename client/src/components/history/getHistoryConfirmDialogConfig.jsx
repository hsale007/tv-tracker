function getAddShowConfirm({ displayTitle, onConfirm }) {
  return {
    title: "Mark show as watched?",
    message: (
      <>
        Are you sure you want to mark all unwatched episodes of{" "}
        <span className="italic font-medium">{displayTitle}</span> as watched?
      </>
    ),
    action: "add",
    onConfirm,
  };
}

function getRewatchShowConfirm({ displayTitle, onConfirm }) {
  return {
    title: "Mark show as rewatched?",
    message: (
      <>
        Are you sure you want to mark all episodes of{" "}
        <span className="italic font-medium">{displayTitle}</span> as watched
        again?
      </>
    ),
    action: "add",
    onConfirm,
  };
}

function getRemoveShowConfirm({ displayTitle, onConfirm }) {
  return {
    title: "Remove show from history?",
    message: (
      <>
        All episode watche of{" "}
        <span className="italic font-medium">{displayTitle}</span> will be
        removed. This action can't be undone.
      </>
    ),
    action: "remove",
    onConfirm,
  };
}

function getAddSeasonConfirm({ displayTitle, onConfirm }) {
  return {
    title: "Mark season as watched?",
    message: (
      <>
        Are you sure you want to mark all unwatched episodes of{" "}
        <span className="italic font-medium">{displayTitle}</span> as watched?
      </>
    ),
    action: "add",
    onConfirm,
  };
}

function getRemoveSeasonConfirm({ displayTitle, onConfirm }) {
  return {
    title: "Remove season from history?",
    message: (
      <>
        All episodes watches of{" "}
        <span className="italic font-medium">{displayTitle}</span> will be
        removed. This action can't be undone.
      </>
    ),
    action: "remove",
    onConfirm,
  };
}

function getRewatchSeasonConfirm({ displayTitle, onConfirm }) {
  return {
    title: "Mark season as rewatched?",
    message: (
      <>
        Are you sure you want to mark all episodes of{" "}
        <span className="italic font-medium">{displayTitle}</span> as watched
        again?
      </>
    ),
    action: "add",
    onConfirm,
  };
}

function getAddEpisodeConfirm({ displayTitle, onConfirm }) {
  return {
    title: "Mark episode as watched?",
    message: (
      <>
        Are you sure you want to mark{" "}
        <span className="italic font-medium">{displayTitle}</span> as watched?
      </>
    ),
    action: "add",
    onConfirm,
  };
}

function getRewatchEpisodeConfirm({ displayTitle, onConfirm }) {
  return {
    title: "Mark episode as rewatched?",
    message: (
      <>
        Are you sure you want to mark{" "}
        <span className="italic font-medium">{displayTitle}</span> as rewatched?
      </>
    ),
    action: "add",
    onConfirm,
  };
}

function getRemoveEpisodeConfirm({ displayTitle, onConfirm }) {
  return {
    title: "Remove episode from history?",
    message: (
      <>
        All watches of{" "}
        <span className="italic font-medium">{displayTitle}</span> will be
        removed. This action can't be undone.
      </>
    ),
    action: "remove",
    onConfirm,
  };
}

function getRemoveEpisodeWatchConfirm({ displayTitle, onConfirm }) {
  return {
    title: "Remove this watch?",
    message: (
      <>
        Are you sure you want to remove this watch event for {displayTitle}?
        This action can't be undone.
      </>
    ),
    action: "remove",
    onConfirm,
  };
}

function getAddEpisodesThroughConfirm({ displayTitle, onConfirm }) {
  return {
    title: "Mark all episodes until here as watched?",
    message: (
      <>
        Are you sure you want to mark all{" "}
        <span className="font-bold">unwatched</span> episodes until{" "}
        <span className="italic font-medium">{displayTitle}</span> as watched?
      </>
    ),
    action: "add",
    onConfirm,
  };
}

function getAddEpisodesThroughRewatchConfirm({ displayTitle, onConfirm }) {
  return {
    title: "Mark all episodes until here as rewatched?",
    message: (
      <>
        Are you sure you want to mark all episodes until{" "}
        <span className="italic font-medium">{displayTitle}</span> as watched
        again?
      </>
    ),
    action: "add",
    onConfirm,
  };
}

function getAddMovieConfirm({ displayTitle, onConfirm }) {
  return {
    title: "Mark movie as watched?",
    message: (
      <>
        Are you sure you want to mark{" "}
        <span className="italic font-medium">{displayTitle}</span> as watched?
      </>
    ),
    action: "add",
    onConfirm,
  };
}

function getRewatchMovieConfirm({ displayTitle, onConfirm }) {
  return {
    title: "Mark movie as rewatched?",
    message: (
      <>
        Are you sure you want to mark{" "}
        <span className="italic font-medium">{displayTitle}</span> as watched
        again?
      </>
    ),
    action: "add",
    onConfirm,
  };
}

function getRemoveMovieConfirm({ displayTitle, onConfirm }) {
  return {
    title: "Remove movie from history?",
    message: (
      <>
        {" "}
        All watches of{" "}
        <span className="italic font-medium">{displayTitle}</span> will be
        remove. This action can't be undone.
      </>
    ),
    action: "remove",
    onConfirm,
  };
}

function getRemoveMovieWatchConfirm({ displayTitle, onConfirm }) {
  return {
    title: "Remove this watch?",
    message: (
      <>
        Are you sure you want to remove this watch of{" "}
        <span className="italic font-medium">{displayTitle}</span>? This action
        can't be undone.
      </>
    ),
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
  getAddEpisodesThroughRewatchConfirm,
};
