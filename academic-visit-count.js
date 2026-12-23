// Increment-only, anonymous count for the academic homepage; separate from Mathematics · Understanding.
(() => {
  'use strict';
  if (location.origin !== 'https://lijieokok-hub.github.io' ||
      !/^\/(?:en\/)?(?:index\.html)?$/.test(location.pathname) ||
      window.top !== window.self || window.__academicViewCount) return;
  window.__academicViewCount = true;
  const target = document.querySelector('[data-academic-views]');
  if (!target) return;
  const en = document.documentElement.lang === 'en';
  const endpoint = 'https://understanding-math.lijieokok.chatgpt.site/api/academic-visits';
  let eventId = null, attempts = 0, running = false, finished = false, initialized = false;
  let timer = null;
  const text = (zh, english) => en ? english : zh;
  const unavailable = () => { target.textContent = text('暂不可用', 'Unavailable'); };
  async function request(post=false) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const r = await fetch(endpoint, {
        method: post ? 'POST' : 'GET',
        credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', redirect: 'error',
        signal: controller.signal,
        ...(post ? {headers:{'Content-Type':'application/json'},body:JSON.stringify({eventId})} : {})
      });
      if (!r.ok) { if (r.status === 400 || r.status === 429 || r.status === 403) finished = true; throw Error('Counter unavailable'); }
      const d = await r.json();
      if (d.schema !== 1 || d.metric !== 'academic_homepage_views' || !Number.isSafeInteger(d.total) || d.total < 0 ||
          !Number.isFinite(Date.parse(d.serverTime)) || (post && (d.recorded !== true || typeof d.duplicate !== 'boolean'))) throw Error('Invalid counter response');
      return d;
    } finally { clearTimeout(timeout); }
  }
  function show(d, confirmed) {
    target.textContent = d.total.toLocaleString(en ? 'en-US' : 'zh-CN') +
      (confirmed ? '' : text('（本次未确认）', ' (this view unconfirmed)'));
  }
  function queue() { if (!finished && attempts < 3 && !document.hidden) timer=setTimeout(run,5000); }
  async function run() {
    if (running || finished || document.hidden || attempts >= 3) return;
    clearTimeout(timer);
    running = true; attempts++;
    try {
      if (!initialized) {
        const d=await request();
        initialized=true;
        if (!crypto.randomUUID) { finished=true; show(d,false); return; }
        eventId=Date.parse(d.serverTime)+'.'+crypto.randomUUID();
      }
      const d=await request(true);
      finished=true; show(d,true);
    } catch {
      if (finished || attempts >= 3) { finished=true;
        try { show(await request(),false); } catch { unavailable(); }
      }
      else queue();
    } finally { running=false; }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) void run(); else clearTimeout(timer); });
  if (!document.hidden) void run();
})();
