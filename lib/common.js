// Shared browser helpers: local storage, backups, element creation.
const App = {
  load(key, parse, fallback) {
    try { const raw = localStorage.getItem(key); return raw ? parse(raw) : fallback; }
    catch { return fallback; }
  },
  save(key, state) {
    try { localStorage.setItem(key, JSON.stringify(state)); return true; }
    catch { return false; }
  },
  // Text is always set with textContent, never as HTML.
  el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === "onclick" || k === "onchange") node[k] = v;
      else if (k === "checked") node.checked = v;
      else node.setAttribute(k, v);
    }
    node.append(...children);
    return node;
  },
  todayIso() {
    const d = new Date(), p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  },
  download(name, state) {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }));
    App.el("a", { href: url, download: name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
  // Wires the backup buttons. onRestore receives the validated state.
  backup(name, getState, parse, onRestore) {
    const file = document.getElementById("file"), msg = document.getElementById("message");
    document.getElementById("export").onclick = () => App.download(name, getState());
    document.getElementById("import").onclick = () => file.click();
    file.onchange = async () => {
      if (!file.files[0]) return;
      try { onRestore(parse(await file.files[0].text())); msg.textContent = "Backup restored."; }
      catch { msg.textContent = "This file is not a valid backup. Nothing was changed."; }
      file.value = "";
    };
  },
};
