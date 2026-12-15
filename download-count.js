
(() => {
  "use strict";
  if (location.origin !== "https://lijieokok-hub.github.io" ||
      !/^\/(?:en\/)?(?:index\.html)?$/.test(location.pathname)) return;
  const owner = "lijieokok-hub";
  const repo = "lijieokok-hub.github.io";
  const en = document.documentElement.lang.toLowerCase().startsWith("en");
  const formatter = new Intl.NumberFormat(en ? "en" : "zh-CN");
  const groups = new Map();

  // Only opt-in download links on publication entries count. Do not
  // count DOI links, ordinary outbound links, or page views.
  for (const link of document.querySelectorAll("[data-paper] a[data-download-count][href]")) {
    let url, parts;
    try {
      url = new URL(link.href);
      parts = url.pathname.split("/").slice(1).map(decodeURIComponent);
    } catch { continue; }
    if (url.origin !== "https://github.com" || url.search || url.hash ||
        parts.length !== 6 || parts[0] !== owner || parts[1] !== repo ||
        parts[2] !== "releases" || parts[3] !== "download") continue;
    const tag = parts[4], name = parts[5];
    if (!tag || !name || tag.includes("/") || name.includes("/") ||
        !/\.pdf$/i.test(name)) continue;
    if (!groups.has(tag)) groups.set(tag, []);
    const placeholder = document.createElement("small");
    placeholder.className = "asset-download-count";
    placeholder.hidden = true;
    placeholder.title = en ? "Cumulative downloads of this GitHub release asset, not unique readers." :
      "GitHub 对这一发布附件统计的累计下载次数，不是下载人数。";
    link.after(placeholder);
    groups.get(tag).push({link, name, placeholder});
  }

  async function refresh() {
    for (const [tag, rows] of groups) {
      try {
        const url = "https://api.github.com/repos/" + owner + "/" + repo +
          "/releases/tags/" + encodeURIComponent(tag);
        const response = await fetch(url, {credentials:"omit", referrerPolicy:"no-referrer",
          redirect:"error", headers:{Accept:"application/vnd.github+json"}});
        if (!response.ok) throw new Error("Release metadata unavailable");
        const release = await response.json();
        if (!Array.isArray(release.assets)) throw new Error("No release assets");
        for (const {link, name, placeholder} of rows) {
          const asset = release.assets.find(a => a.name === name &&
            a.browser_download_url === link.href && a.state === "uploaded");
          const count = asset?.download_count;
          placeholder.hidden = !Number.isSafeInteger(count) || count < 0;
          if (!placeholder.hidden) {
            placeholder.textContent = (en ? "Downloads: " : "下载次数：") + formatter.format(count);
          }
        }
      } catch {
        for (const {placeholder} of rows) placeholder.hidden = true;
      }
    }
  }
  if (groups.size) {
    refresh();
    window.addEventListener("pageshow", event => { if (event.persisted) refresh(); });
  }
})();
