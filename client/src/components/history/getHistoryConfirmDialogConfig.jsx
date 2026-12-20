function getAddShowConfirm({ displayTitle, onConfirm }) {
  return {
    title: "Mark show as watched?",
    message: (
      <>
        Select a watch date to mark all{" "}
        <span className="italic font-medium">unwatched</span> episodes of{" "}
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
        Record another watch of all aired episodes of{" "}
        <span className="italic font-medium">{displayTitle}</span>. Your
        existing watch history will remain unchanged.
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
        All recorded watches of{" "}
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
        Select a watch date to mark all unwatched episodes of{" "}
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
        All recorded watches of{" "}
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
        Record another watch of all aired episodes of{" "}
        <span className="italic font-medium">{displayTitle}</span>. Your
        existing watch history will remain unchanged.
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
        Select the date you watched{" "}
        <span className="italic font-medium">{displayTitle}</span> to add it to
        your watch history.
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
        Select a watch date to record another watch of{" "}
        <span className="italic font-medium">{displayTitle}</span>. Your
        existing watch history will be preserved.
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
        All recorded watches of{" "}
        <span className="italic font-medium">{displayTitle}</span> will be
        permanently removed. This action can't be undone.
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
        This watch of <span className="italic font-medium">{displayTitle}</span>{" "}
        will be permanently removed from your watch history. This action can't
        be undone.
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
        Select a watch date to mark all{" "}
        <span className="font-bold">unwatched</span> episodes until{" "}
        <span className="italic font-medium">{displayTitle}</span>.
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
        Select a watch date to record another watch of all episodes until{" "}
        <span className="italic font-medium">{displayTitle}</span>.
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
        Select the date you watched{" "}
        <span className="italic font-medium">{displayTitle}</span> to add it to
        your watch history.
      </>
    ),
    action: "add",
    onConfirm,
  };
}

function getRewatchMovieConfirm({ displayTitle, onConfirm }) {
  return {
    title: "Rewatch movie?",
    message: (
      <>
        Select a watch date to record another watch of{" "}
        <span className="italic font-medium">{displayTitle}</span>. Your
        existing watch history will be preserved.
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
        All watches of{" "}
        <span className="italic font-medium">{displayTitle}</span> will be
        permanently removed. This action can't be undone.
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
        This watch of <span className="italic font-medium">{displayTitle}</span>{" "}
        will be permanently removed from your watch history. This action can't
        be undone.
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
