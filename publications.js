
(() => {
  const input = document.getElementById("paper-search");
  if (!input) return;
  const en = document.documentElement.lang === "en";
  const clear = document.getElementById("paper-clear");
  const status = document.getElementById("paper-status");
  const groups = [...document.querySelectorAll("[data-pub-year]")].map(section => ({
    section, year: section.id.replace("year-", ""),
    papers: [...section.querySelectorAll("[data-paper]")]
  }));
  const normalize = value => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[‐‑‒–—−]/g, "-");
  const names = new Map([["李杰","Jie Li"], ["李健","Jian Li"], ["蔡方舟","Fangzhou Cai"], ["叶向东","Xiangdong Ye"], ["于涛","Tao Yu"]]);
  const groupLinks = new Map([...document.querySelectorAll("#year-nav a")].map(a => [a.hash.slice(1),a]));
  for (const group of groups) for (const node of group.papers) {
    const namesHere = [...names].filter(([,enName])=>node.textContent.includes(enName)).map(([zhName])=>zhName).join(" ");
    node.dataset.search = normalize(group.year + " " + node.textContent + " " + namesHere
      + " " + node.querySelector(".paper-title").getAttribute("href").replace("https://doi.org/",""));
  }
  function update() {
    const terms = normalize(input.value.trim()).split(/\s+/).filter(Boolean);
    let count = 0;
    for (const group of groups) {
      for (const node of group.papers) {
        node.hidden = !terms.every(term => node.dataset.search.includes(term));
        if (!node.hidden) count++;
      }
      group.section.hidden = group.papers.every(node => node.hidden);
      groupLinks.get(group.section.id).hidden = group.section.hidden;
    }
    clear.hidden = !input.value;
    status.textContent = !terms.length ? "" : count ? (en ? count + (count === 1 ? " result" : " results") : "找到 " + count + " 条") : (en ? "No matching publications." : "没有找到符合条件的论文。");
  }
  document.querySelector("[data-search-tools]").hidden = false;
  input.addEventListener("input", update);
  clear.addEventListener("click", () => { input.value = ""; update(); input.focus(); });
  update();
})();
