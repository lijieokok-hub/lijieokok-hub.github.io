(() => {
  "use strict";
  const key = "jie-li-academic.reader.v1";
  const themes = ["light", "dark", "system"];
  const scales = ["1", "1.12", "1.25", "1.5", "2"];
  const device = window.matchMedia("(prefers-color-scheme: dark)");
  const defaults = { tone: "light", scale: "1" };
  let prefs = {...defaults};
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    if (saved && themes.includes(saved.tone)) prefs.tone = saved.tone;
    if (saved && scales.includes(saved.scale)) prefs.scale = saved.scale;
  } catch {}
  const apply = () => {
    document.documentElement.dataset.readerColour =
      prefs.tone === "dark" || (prefs.tone === "system" && device.matches) ? "dark" : "light";
    document.documentElement.style.setProperty("--text-scale", prefs.scale);
  };
  const save = () => { apply(); try { localStorage.setItem(key, JSON.stringify(prefs)); } catch {} };
  apply();
  device.addEventListener?.("change", apply);
  document.addEventListener("DOMContentLoaded", () => {
    const root = document.querySelector(".reader-settings");
    if (!root) return;
    const tone = root.querySelector("[data-reader-tone]");
    const scale = root.querySelector("[data-reader-scale]");
    const sync = () => { tone.value = prefs.tone; scale.value = prefs.scale; };
    sync();
    tone.addEventListener("change", () => { if (themes.includes(tone.value)) { prefs.tone = tone.value; save(); } });
    scale.addEventListener("change", () => { if (scales.includes(scale.value)) { prefs.scale = scale.value; save(); } });
    root.querySelector("[data-reader-reset]").addEventListener("click", () => { prefs = {...defaults}; sync(); save(); });
    root.addEventListener("keydown", event => { if (event.key === "Escape" && root.open) { root.open = false; root.querySelector("summary").focus(); } });
  });
})();

document.addEventListener("DOMContentLoaded", () => {
  const link = document.querySelector("[data-language-switch]");
  if (!link) return;
  const base = new URL(link.getAttribute("href"), location.href);
  const shared = new Set(["#main", "#papers", "#publications", "#preprints", "#recent", "#education", "#contact"]);
  function keepSection() {
    const target = new URL(base.href);
    if (shared.has(location.hash) || /^#(?:preprint-)?year-\d{4}$/.test(location.hash)) target.hash = location.hash;
    link.href = target.href;
  }
  keepSection();
  window.addEventListener("hashchange", keepSection);
});
