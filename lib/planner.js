// Pure planner logic. No DOM, no network. Works in browsers (window.Planner) and Node.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Planner = factory();
})(typeof self !== "undefined" ? self : this, function () {
  const MAX_TODAY = 3;
  const empty = () => ({ version: 1, nextId: 1, tasks: [] });

  function add(state, text) {
    const clean = String(text).trim().slice(0, 200);
    if (!clean) return state;
    return {
      ...state,
      nextId: state.nextId + 1,
      tasks: [...state.tasks, { id: state.nextId, text: clean, list: "later", done: false }],
    };
  }
  const today = (state) => state.tasks.filter((t) => t.list === "today");
  const later = (state) => state.tasks.filter((t) => t.list === "later");
  const openToday = (state) => today(state).filter((t) => !t.done);
  // The one task to look at right now: the first unfinished task of the day.
  const current = (state) => openToday(state)[0] || null;
  const canPick = (state) => openToday(state).length < MAX_TODAY;

  const update = (state, id, patch) => ({
    ...state,
    tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
  });
  const pick = (state, id) => (canPick(state) ? update(state, id, { list: "today" }) : state);
  const putBack = (state, id) => update(state, id, { list: "later", done: false });
  const finish = (state, id) => update(state, id, { done: true });
  const remove = (state, id) => ({ ...state, tasks: state.tasks.filter((t) => t.id !== id) });
  // "Not now": move the current task behind the other tasks of the day.
  function skip(state, id) {
    const task = state.tasks.find((t) => t.id === id);
    return task ? { ...state, tasks: [...state.tasks.filter((t) => t.id !== id), task] } : state;
  }
  // New day: finished tasks leave, unfinished ones go back to "later".
  const newDay = (state) => ({
    ...state,
    tasks: state.tasks.filter((t) => !t.done).map((t) => ({ ...t, list: "later" })),
  });
  // Accepts only well-formed data, so a damaged backup cannot break the app.
  function parse(json) {
    const d = JSON.parse(json);
    if (!d || d.version !== 1 || !Array.isArray(d.tasks)) throw new Error("Not a planner backup");
    const tasks = d.tasks.map((t, i) => {
      if (!t || typeof t.text !== "string") throw new Error("Not a planner backup");
      return { id: i + 1, text: t.text.slice(0, 200), list: t.list === "today" ? "today" : "later", done: t.done === true };
    });
    return { version: 1, nextId: tasks.length + 1, tasks };
  }
  return { MAX_TODAY, empty, add, today, later, openToday, current, canPick, pick, putBack, finish, remove, skip, newDay, parse };
});
