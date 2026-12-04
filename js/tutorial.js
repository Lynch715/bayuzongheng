// 自由经营与快速体验的操作提示
const Tutorial = (() => {
  const $ = s => document.querySelector(s);
  const KEY = 'cq37_tut_done';
  const mobile = () => window.innerWidth <= 760;
  const FREE = [
    { title:'拿到第一条运营线路', text:'在「线路」页新建线路，点地图上的起讫车站。也可以在总览点击「筹备成渝首班车」。', hl:'[data-act=firstService],[data-act=newRoute]', done:S=>S.routes.length > 0 },
    { title:'购车并分配线路', text:'在「购车」页挑选机车并分配线路。国产车辆通常 30 天后交付，分好线路的车会自动开行。', hl:'[data-tab=market]', done:S=>S.trains.some(t=>t.route) },
    { title:'让列车开行', text:'用顶栏的播放按钮推进日期。每月查看客货运输收入、运行成本和区县进度。', hl:'#speed button[data-s="1"]', done:S=>S.history.length > 0 },
  ];
  const QUICK = [
    { title:'规划线路', text:'在总览选择始发站和终到站。运营线路会沿既有轨道安排停站。', hl:'[data-act=quickPlan]', done:S=>S.routes.some(r=>r.id===S.quick?.route) },
    { title:'安排列车', text:'查看编组或加班方案，确认后投入运营。旅游剧本还可以查看并开通站景接驳。', hl:'[data-act=quickDispatch]', done:S=>S.quick?.id === 'summer' ? S.quick.extraReady : S.quick?.fleetReady },
    { title:'结算与调整', text:'点击「结算本月」查看实际结果。按本月运量和目标调整，直到达成剧本目标。', hl:'[data-act=quickSettle]', done:S=>!!S.quick?.done },
  ];
  let steps = FREE, review = false, step = -1, timer = null, min = false;
  function el(){ let e = $('#coach'); if (!e) { e = document.createElement('div'); e.id = 'coach'; document.body.appendChild(e);
      e.addEventListener('click', ev => { const b = ev.target.closest('[data-tut]'); if (!b) return; const k = b.dataset.tut;
        if (k === 'next') go(step + 1); if (k === 'skip') stop(true); if (k === 'min') { min = !min; render(); } }); } return e; }
  function clearHL(){ document.querySelectorAll('.tut-hl').forEach(x => x.classList.remove('tut-hl')); }
  function render(){ const s = steps[step]; if (!s) return; const e = el(); e.className = min ? 'min' : '';
    place(); e.innerHTML = min ? `<button class="btn sm" data-tut="min">新手引导 ${step+1}/${steps.length} ${Art.icon('up')}</button>`
      : `<div class="ct-head"><span class="stamp">新手引导 · ${step+1}/${steps.length}</span><button class="ct-x" data-tut="min" title="收起" aria-label="收起引导">${Art.icon('minus')}</button></div><h3>${s.title}</h3><p>${s.text}</p>
        <div class="ct-foot"><button class="btn sm" data-tut="skip">${review ? '关闭引导' : '跳过引导'}</button>
        ${review ? `<button class="btn sm primary" data-tut="next">${step+1===steps.length ? '完成' : '下一步'}</button>` : '<span class="dim">操作完成后自动继续</span>'}</div>`; }
  function go(i){ if (i >= steps.length) return stop(true); step = i; min = false; clearHL(); render(); if (window.Sfx) Sfx.play('tick'); }
  function place(){ const e = $('#coach'); if (!e) return; if (!mobile()) { e.style.top = e.style.bottom = ''; return; }
    const bottom = $('#routebar')?.classList.contains('show');
    if (bottom) { e.style.top = 'auto'; e.style.bottom = ''; }
    else { const h = $('#top'); e.style.top = ((h ? h.getBoundingClientRect().bottom : 90) + 6) + 'px'; e.style.bottom = 'auto'; } }
  function check(){ place(); const s = steps[step]; if (!s || !Game.S) return;
    if (!review && s.done(Game.S)) { go(step + 1); return; }
    clearHL();
    if (!min) document.querySelectorAll(s.hl).forEach(x => x.classList.add('tut-hl')); }
  function start(manual = false){ stop(false); steps = Game.S.quick ? QUICK : FREE; review = manual; go(0); timer = setInterval(check, 400); }
  function stop(done){ if (timer) clearInterval(timer); timer = null; step = -1; clearHL(); const e = $('#coach'); if (e) e.remove(); if (done) try { localStorage.setItem(KEY, '1'); } catch(err) {} }
  function seen(){ try { return !!localStorage.getItem(KEY); } catch(e) { return true; } }
  return { start, stop, seen, active:() => step >= 0 };
})();
window.Tutorial = Tutorial;
