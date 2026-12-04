// 录制入口。普通游戏无需加载任何逐年演示存档。
const Director = (() => {
  const active = false; // 演示录制仅用于本地制作。
  let hooks, years, frame, following = null, spotlightFrame, spotlight, curtain;
  let speed = 0;
  if (active) document.documentElement.classList.add('demo');

  function configure(next) { if (active) hooks = next; }
  function stop() {
    cancelAnimationFrame(frame);
    if (curtain) curtain(false);
    curtain = null;
    following = null;
  }
  function camera(lon, lat, zoom = 1, ms = 0) {
    if (!active) return Promise.resolve(false);
    const from = hooks.view(), to = hooks.position(lon, lat, zoom);
    stop();
    return animate(ms,t => hooks.move(from.map((value,i)=>value + (to[i]-value)*t)));
  }
  function follow(trainId) {
    if (!active) return;
    stop();
    following = trainId;
  }
  function centerTrain() {
    if (following === null) return;
    hooks.centerTrain(following);
  }
  function animate(ms, draw) {
    if (curtain) { cancelAnimationFrame(frame); curtain(false); }
    return new Promise(resolve => {
      const time = performance.now();
      curtain = resolve;
      const step = now => {
        const t = ms > 0 ? Math.min(1,(now-time)/ms) : 1;
        draw(t*t*(3-2*t));
        if (t < 1) frame = requestAnimationFrame(step);
        else { curtain = null; resolve(true); }
      };
      step(time);
    });
  }
  function clearFocus() {
    cancelAnimationFrame(spotlightFrame);
    spotlight?.remove();
    spotlight = null;
  }
  function focus(selector,label = '') {
    if (!active) return false;
    clearFocus();
    if (!selector || !document.querySelector(selector)) return false;
    spotlight = document.createElement('div');
    spotlight.className = 'director-spotlight';
    const tag = document.createElement('b');
    tag.textContent = label;
    spotlight.append(tag);
    document.documentElement.append(spotlight);
    const update = () => {
      const rect = document.querySelector(selector)?.getBoundingClientRect();
      const hasBounds = rect && rect.width && rect.height;
      spotlight.hidden = !hasBounds;
      if (hasBounds) {
        spotlight.style.left = rect.x + 'px';
        spotlight.style.top = rect.y + 'px';
        spotlight.style.width = rect.width + 'px';
        spotlight.style.height = rect.height + 'px';
        tag.hidden = !label;
        tag.classList.toggle('below',rect.top < 50);
      }
      spotlightFrame = requestAnimationFrame(update);
    };
    update();
    return true;
  }
  function loadYears() {
    if (window.DEMO_YEARS) return Promise.resolve(window.DEMO_YEARS);
    years ||= new Promise((resolve,reject) => {
      const script = document.createElement('script');
      script.src = 'js/demo-years.js?v=1129';
      script.onload = () => resolve(window.DEMO_YEARS);
      script.onerror = () => { years = null; reject(Error('演示存档加载失败')); };
      document.head.append(script);
    });
    return years;
  }
  async function load(id) {
    if (!active) return false;
    stop();
    clearFocus();
    setSpeed(0);
    hooks.reveal(null);
    hooks.trace(null);
    const save = /^\d{4}$/.test(String(id)) ? (await loadYears())[id] : null;
    const ok = save ? Game.importSave(JSON.stringify(save)).ok : Game.startQuick(id,'巴渝铁道实业');
    if (!ok) throw Error('无法读取演示进度 ' + id);
    hooks.loaded();
    return Game.districtStats();
  }
  function hexReveal(ms = 2000) {
    if (!active) return Promise.resolve(false);
    stop();
    return animate(ms,t => hooks.reveal(t === 1 ? null : t));
  }
  function trace(ms = 2000) {
    if (!active) return Promise.resolve(false);
    return animate(ms,t => hooks.trace(t === 1 ? null : t));
  }
  function stamp(text, holdMs = 1800) {
    if (!active) return;
    document.querySelector('.director-stamp')?.remove();
    const mark = document.createElement('div');
    mark.className = 'director-stamp';
    mark.textContent = text;
    document.documentElement.append(mark);
    Sfx.play('stamp');
    setTimeout(() => mark.remove(),holdMs);
  }
  function setSpeed(daysPerSecond = 0) {
    if (!active) return;
    speed = Math.min(31,Math.max(0,Number(daysPerSecond)||0));
    hooks.pause();
  }
  function menu() { if (active) { setSpeed(0); hooks.menu(); } }
  function event(id) { if (active) return hooks.event(id); }
  return { active, dpr:2, configure, camera, follow, centerTrain, load, focus, hexReveal, trace, stamp,
    setSpeed, get speed(){ return speed; }, menu, event };
})();
