// =============================================================
//  巴渝纵横 · 六边形山水地图
//  全图由对边约 5 km 的六边形格子组成。格子高程由近似山脉、河谷和噪声合成，
//  河道、区县范围、山名均为游戏示意，不作为行政区划或测绘依据。
//  对外提供：绘制 draw、格子查询 cellAt/districtAt、走廊寻路 corridor。
// =============================================================
const HexMap = (() => {
  // ---------- 坐标 ----------
  // 世界坐标与 ui.js 相同：x = (lon-104)·cos30°，y = -(lat-35)；1 单位约 111 km。
  const COS = Math.cos(30 * Math.PI / 180), KM = 111.2;
  const wx = lon => (lon - 104) * COS, wy = lat => -(lat - 35);
  const lonOf = x => x / COS + 104, latOf = y => 35 - y;
  const FLAT_KM = 5;                                // 格子对边距离
  const R = FLAT_KM / Math.sqrt(3) / KM;            // 中心到角（世界单位），尖顶六边形
  const SQ3 = Math.sqrt(3);
  const centerOf = (q, r) => [R * SQ3 * (q + r / 2), R * 1.5 * r];
  function axialOf(x, y){
    const fq = (SQ3 / 3 * x - y / 3) / R, fr = (2 / 3 * y) / R, fs = -fq - fr;
    let q = Math.round(fq), r = Math.round(fr); const s = Math.round(fs);
    const dq = Math.abs(q - fq), dr = Math.abs(r - fr), ds = Math.abs(s - fs);
    if (dq > dr && dq > ds) q = -r - s; else if (dr > ds) r = -q - s;
    return [q, r];
  }
  const DIRS = [[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]];
  // 与 DIRS[k] 相邻的那条边的两个角序号（角 i 位于 -30°+60°·i，y 轴向下）
  const EDGE_CORNERS = [[0,1],[5,0],[4,5],[3,4],[2,3],[1,2]];
  const corner = (cx, cy, i, k = 1) => { const a = Math.PI / 180 * (60 * i - 30); return [cx + R * k * Math.cos(a), cy + R * k * Math.sin(a)]; };

  // ---------- 市域范围与区县归属：按 cq-geo.js 的区县轮廓判定格心落在哪个区县 ----------
  const GEO = typeof CQ_GEO !== 'undefined' ? Object.entries(CQ_GEO).map(([name, rings]) => {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999; rings.forEach(r => r.forEach(([lo, la]) => { x0 = Math.min(x0, lo); x1 = Math.max(x1, lo); y0 = Math.min(y0, la); y1 = Math.max(y1, la); }));
    return { name, rings, box:[x0, y0, x1, y1] }; }) : [];
  function inRing(ring, lon, lat){ let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++){ const [xi,yi] = ring[i], [xj,yj] = ring[j];
    if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) c = !c; } return c; }
  function geoAt(lon, lat){ for (const g of GEO){ const b = g.box; if (lon < b[0] || lon > b[2] || lat < b[1] || lat > b[3]) continue; if (g.rings.some(r => inRing(r, lon, lat))) return g.name; } return null; }

  // ---------- 山脉与河流（近似走向） ----------
  // [名称, 走向点, 相对抬升 m, 半宽 km, 标注位置]
  const RANGES = [
    ['大巴山', [[107.9,31.72],[108.4,32.0],[108.9,31.98],[109.4,31.8],[109.95,31.6]], 1500, 26, [108.75,31.86]],
    ['巫山', [[109.55,31.5],[109.95,31.2],[110.12,30.9]], 1100, 16, [110.0,31.32]],
    ['七曜山', [[107.65,29.45],[108.2,29.9],[108.7,30.38],[109.25,30.78]], 950, 16, [108.55,30.14]],
    ['方斗山', [[107.55,29.92],[107.95,30.27],[108.35,30.62],[108.62,30.86]], 550, 8, null],
    ['武陵山', [[108.35,28.4],[108.7,28.9],[109.0,29.3],[109.25,29.72]], 900, 26, [108.92,29.05]],
    ['大娄山', [[106.3,28.4],[106.8,28.62],[107.2,28.86],[107.45,29.12]], 1000, 20, [106.78,28.72]],
    ['华蓥山', [[106.95,30.6],[106.75,30.15],[106.62,29.95]], 650, 5, [106.8,30.1]],
    ['明月山', [[107.25,30.6],[107.0,30.05],[106.82,29.6]], 480, 4.5, null],
    ['铜锣山', [[106.78,30.1],[106.64,29.62],[106.56,29.2]], 420, 4, null],
    ['中梁山', [[106.55,29.98],[106.44,29.6],[106.34,29.3]], 380, 4, null],
    ['缙云山', [[106.42,30.12],[106.36,29.85],[106.24,29.55],[106.1,29.25]], 420, 4, [106.33,29.88]],
  ];
  // [名称, 纬经度, 抬升, 半宽 km]
  const PEAKS = [['金佛山',107.19,29.03,1050,9],['仙女山',107.73,29.45,700,13],['黄水',108.4,30.2,450,16],['红池坝',109.05,31.55,650,14],['四面山',106.42,28.62,550,10],['阴条岭',109.43,31.43,700,9]];
  // [名称, 走向点, 级别 2=干流（水格）1=支流, 水面高程 m, 河谷半宽 km, 标注]
  const RIVERS = [
    ['长江', [[105.08,28.92],[105.55,29.01],[105.91,29.09],[106.23,29.28],[106.4,29.32],[106.53,29.48],[106.59,29.57],[106.85,29.61],[107.03,29.77],[107.38,29.72],[107.71,29.86],[107.99,30.17],[108.12,30.3],[108.37,30.7],[108.71,30.95],[109.12,30.96],[109.49,31.02],[109.89,31.04],[110.35,30.99]], 2, 175, 9, [108.43,30.49]],
    ['嘉陵江', [[105.86,30.72],[106.04,30.46],[106.16,30.19],[106.27,29.99],[106.39,29.84],[106.46,29.68],[106.55,29.57],[106.59,29.57]], 2, 195, 6, [106.4,30.12]],
    ['乌江', [[108.33,28.34],[108.3,28.56],[108.45,28.83],[108.26,29.04],[108.19,29.28],[107.82,29.34],[107.59,29.48],[107.38,29.72]], 2, 210, 5, [108.02,29.01]],
    ['涪江', [[105.55,30.5],[105.85,30.2],[106.05,30.1],[106.27,29.99]], 1, 220, 5, [105.86,30.3]],
    ['渠江', [[106.8,30.62],[106.55,30.25],[106.3,30.01]], 1, 215, 4, null],
    ['綦江', [[106.68,28.5],[106.66,28.95],[106.55,29.15],[106.3,29.25]], 1, 230, 3, [106.7,28.8]],
    ['大宁河', [[109.48,31.62],[109.6,31.35],[109.86,31.07]], 1, 260, 3, [109.66,31.3]],
    ['小江', [[108.45,31.35],[108.42,31.16],[108.6,30.97],[108.72,30.95]], 1, 230, 3, null],
    ['郁江', [[108.72,29.62],[108.45,29.45],[108.2,29.3]], 1, 280, 3, null],
    ['阿蓬江', [[108.95,29.78],[108.75,29.38],[108.45,29.08]], 1, 300, 3, null],
    ['酉水', [[108.62,28.86],[108.9,28.6],[109.3,28.6]], 1, 320, 3, null],
  ];

  // ---------- 合成高程 ----------
  const smooth = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  function hash(i, j){ let h = (i * 374761393 + j * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
  function vnoise(x, y){ const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return (hash(i,j) * (1-u) + hash(i+1,j) * u) * (1-v) + (hash(i,j+1) * (1-u) + hash(i+1,j+1) * u) * v; }
  function segKm(x, y, pts){ let best = 1e9;
    for (let k = 0; k < pts.length - 1; k++){ const [x1,y1] = pts[k], [x2,y2] = pts[k+1], dx = x2-x1, dy = y2-y1;
      const t = Math.max(0, Math.min(1, ((x-x1)*dx + (y-y1)*dy) / (dx*dx + dy*dy || 1))); best = Math.min(best, Math.hypot(x - x1 - t*dx, y - y1 - t*dy)); }
    return best * KM; }
  const W_RANGES = RANGES.map(r => r[1].map(([lo,la]) => [wx(lo), wy(la)]));
  const W_RIVERS = RIVERS.map(r => r[1].map(([lo,la]) => [wx(lo), wy(la)]));
  function elevation(lon, lat){
    const x = wx(lon), y = wy(lat);
    let e = 290 + 380 * smooth((lon - 106.9) / 1.3) + 450 * smooth((lat - 31.1) / 0.7) + 280 * smooth((28.95 - lat) / 0.5);
    RANGES.forEach((r, k) => { const d = segKm(x, y, W_RANGES[k]); e += r[2] * Math.exp(-((d / r[3]) ** 2)); });
    PEAKS.forEach(([, lo, la, hgt, wd]) => { const d = Math.hypot(x - wx(lo), y - wy(la)) * KM; e += hgt * Math.exp(-((d / wd) ** 2)); });
    e += ((vnoise(lon * 7, lat * 7) - 0.5) * 220 + (vnoise(lon * 19 + 7, lat * 19 + 3) - 0.5) * 90) * (0.45 + e / 1600);
    RIVERS.forEach((r, k) => { const d = segKm(x, y, W_RIVERS[k]); const t = smooth(d / (r[4] * 2.2)); e = Math.min(e, r[3] + (e - r[3]) * t); });
    return Math.max(120, e);
  }

  // ---------- 格子 ----------
  const CLASSES = [
    { id:'water', name:'江河', cost:1.0, fill:'#a9c8c3' },
    { id:'plain', name:'平坝', cost:1.0, fill:'#ecdfb8' },
    { id:'hill',  name:'丘陵', cost:1.24, fill:'#dcd9aa' },
    { id:'low',   name:'低山', cost:1.72, fill:'#c2cf9c' },
    { id:'mid',   name:'中山', cost:2.45, fill:'#97b98f' },
    { id:'high',  name:'高山', cost:3.15, fill:'#6f9c88' },
  ];
  const CLS = Object.fromEntries(CLASSES.map((c, i) => [c.id, i]));
  const cells = [], byKey = new Map();
  const key = (q, r) => q + ',' + r;
  {
    const [x0, y0] = [wx(105.2), wy(32.3)], [x1, y1] = [wx(110.3), wy(28.05)];
    const r0 = Math.floor(y0 / (1.5 * R)) - 1, r1 = Math.ceil(y1 / (1.5 * R)) + 1;
    for (let r = r0; r <= r1; r++){
      const q0 = Math.floor(x0 / (R * SQ3) - r / 2) - 1, q1 = Math.ceil(x1 / (R * SQ3) - r / 2) + 1;
      for (let q = q0; q <= q1; q++){
        const [x, y] = centerOf(q, r), lon = lonOf(x), lat = latOf(y);
        const geo = geoAt(lon, lat); if (!geo) continue;
        const c = { i:cells.length, q, r, x, y, lon, lat, geo, elev:elevation(lon, lat), river:0, cls:0, d:-1, nb:[] };
        cells.push(c); byKey.set(key(q, r), c);
      }
    }
  }
  const cellAtAxial = (q, r) => byKey.get(key(q, r));
  function cellAt(lon, lat){ const [q, r] = axialOf(wx(lon), wy(lat)); return cellAtAxial(q, r) || null; }
  function nearestCell(lon, lat){ const c = cellAt(lon, lat); if (c) return c;
    const x = wx(lon), y = wy(lat); let best = null, bd = Infinity; cells.forEach(k => { const d = (k.x - x) ** 2 + (k.y - y) ** 2; if (d < bd){ bd = d; best = k; } }); return best; }
  cells.forEach(c => { c.nb = DIRS.map(([dq, dr]) => cellAtAxial(c.q + dq, c.r + dr) || null); });
  // 河道落格：沿折线取样
  RIVERS.forEach((rv, k) => { const pts = W_RIVERS[k];
    for (let s = 0; s < pts.length - 1; s++){ const [ax, ay] = pts[s], [bx, by] = pts[s+1], n = Math.ceil(Math.hypot(bx-ax, by-ay) / (R * 0.4));
      for (let t = 0; t <= n; t++){ const [q, r] = axialOf(ax + (bx-ax) * t / n, ay + (by-ay) * t / n); const c = cellAtAxial(q, r); if (c) c.river = Math.max(c.river, rv[2]); } } });
  cells.forEach(c => {
    const relief = Math.max(0, ...c.nb.filter(Boolean).map(n => Math.abs(n.elev - c.elev)));
    c.relief = relief;
    c.cls = c.river === 2 ? CLS.water : c.elev < 430 && relief < 110 ? CLS.plain : c.elev < 700 ? CLS.hill : c.elev < 1000 ? CLS.low : c.elev < 1500 ? CLS.mid : CLS.high;
  });
  // 周边两圈的平均高程，衡量峡谷、山间河谷的施工难度
  cells.forEach(c => { const seen = new Set([c.i]); let sum = c.elev, n = 1, wall = c.elev;
    c.nb.forEach(a => a && a.nb.forEach(b => [a, b].forEach(x => { if (x && !seen.has(x.i)){ seen.add(x.i); sum += x.elev; wall = Math.max(wall, x.elev); n++; } })));
    c.around = sum / n;
    // 单格建设难度：地形类别 + 起伏 + 周边山势
    const reliefCost = Math.min(1.35, c.relief / 400);
    const ridgeCost = Math.max(0, c.around - 420) / 900;
    const gorgeCost = Math.min(0.75, Math.max(0, wall - c.elev - 200) / 670);
    c.hard = CLASSES[c.cls].cost + reliefCost + ridgeCost + gorgeCost; });

  // ---------- 区县归属（按面积加权的最近区县驻地） ----------
  // 面积为近似值（km²），只用于分配格子数量。
  const AREA = { 渝中:23, 大渡口:103, 九龙坡:432, 南岸:263, 沙坪坝:383, 两江新区:1360, 北碚:1100, 巴南:1825,
    江津:3200, 合川:2343, 永川:1576, 大足:1390, 璧山:912, 铜梁:1340, 潼南:1585, 荣昌:1077, 长寿:1424, 涪陵:2942, 南川:2602, 綦江:2747, 垫江:1518,
    万州:3457, 开州:3959, 梁平:1892, 城口:3289, 丰都:2901, 忠县:2184, 云阳:3649, 奉节:4087, 巫山:2958, 巫溪:4030,
    武隆:2901, 石柱:3013, 彭水:3903, 黔江:2402, 酉阳:5173, 秀山:2450 };
  const D = (typeof Chongqing !== 'undefined' ? Chongqing.district : []).map((d, k) => ({ k, id:d.id, name:d.name, group:d.group, x:wx(d.lon), y:wy(d.lat), w:Math.sqrt(AREA[d.name] || 1500) }));
  const DK = Object.fromEntries(D.map(d => [d.name, d.k]));
  cells.forEach(c => { if (DK[c.geo] !== undefined){ c.d = DK[c.geo]; return; }
    let best = -1, bs = Infinity; D.forEach(d => { const s = Math.hypot(c.x - d.x, c.y - d.y) / d.w; if (s < bs){ bs = s; best = d.k; } }); c.d = best; });
  D.forEach(d => { const c = nearestCell(lonOf(d.x), latOf(d.y)); if (c && (c.geo === d.name || !cells.some(k => k.d === d.k))) c.d = d.k; d.seat = c && c.i; });
  D.forEach(d => { const own = cells.filter(c => c.d === d.k); d.cells = own.length;
    d.cx = own.reduce((s, c) => s + c.x, 0) / (own.length || 1); d.cy = own.reduce((s, c) => s + c.y, 0) / (own.length || 1); });
  // 区县界线段（世界坐标）：相邻格分属不同区县画内界，外缘画市界
  const borders = { inner:[], outer:[] };
  cells.forEach(c => c.nb.forEach((n, k) => {
    const [i, j] = EDGE_CORNERS[k]; const seg = [corner(c.x, c.y, i), corner(c.x, c.y, j)];
    if (!n) borders.outer.push(seg); else if (n.d !== c.d && c.i < n.i) borders.inner.push(seg);
  }));

  // ---------- 走廊寻路 ----------
  // 代价 = 步长 × 地形系数，跨江加桥梁代价；既有线路更偏好沿河谷。
  const stepKm = FLAT_KM;
  function stepCost(c, n, opt){
    let k = n.hard; if (opt.valley) k = k ** 1.35;
    if (n.cls === CLS.water && c.cls !== CLS.water) k += 2.2;      // 进入干流：桥梁
    if (n.river === 1 && n.cls !== CLS.water) k += 0.35;           // 跨支流
    return stepKm * k;
  }
  function corridor(a, b, opt = {}){
    const s = nearestCell(a.lon, a.lat), g = nearestCell(b.lon, b.lat);
    if (!s || !g) return null;
    const dist = new Map([[s.i, 0]]), prev = new Map(), open = [[0, s.i]], done = new Set();
    const h = c => Math.hypot(c.x - g.x, c.y - g.y) * KM;
    while (open.length){
      let bi = 0; for (let k = 1; k < open.length; k++) if (open[k][0] < open[bi][0]) bi = k;
      const [, ci] = open.splice(bi, 1)[0]; if (done.has(ci)) continue; done.add(ci);
      if (ci === g.i) break; const c = cells[ci];
      for (const n of c.nb){ if (!n || done.has(n.i)) continue; const nd = dist.get(ci) + stepCost(c, n, opt);
        if (nd < (dist.get(n.i) ?? Infinity)){ dist.set(n.i, nd); prev.set(n.i, ci); open.push([nd + h(n), n.i]); } }
    }
    const path = [g.i]; while (path[path.length - 1] !== s.i){ const p = prev.get(path[path.length - 1]); if (p === undefined) break; path.push(p); }
    path.reverse();
    const pc = path.map(i => cells[i]);
    let bridges = 0, hard = 0, sum = 0;
    pc.forEach((c, k) => { sum += c.hard; if (c.cls >= CLS.mid) hard++; if (k && c.cls === CLS.water && pc[k-1].cls !== CLS.water) bridges++; });
    // 折线：端点精确落在车站，中间用格心并做两次 Chaikin 平滑
    let pts = [[wx(a.lon), wy(a.lat)], ...pc.slice(1, -1).map(c => [c.x, c.y]), [wx(b.lon), wy(b.lat)]];
    for (let it = 0; it < 2 && pts.length > 2; it++){ const o = [pts[0]];
      for (let k = 0; k < pts.length - 1; k++){ const [x1,y1] = pts[k], [x2,y2] = pts[k+1]; o.push([x1*0.75 + x2*0.25, y1*0.75 + y2*0.25], [x1*0.25 + x2*0.75, y1*0.25 + y2*0.75]); }
      o.push(pts[pts.length - 1]); pts = o; }
    const km = pts.slice(1).reduce((s0, p, k) => s0 + Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1]) * KM, 0);
    const factor = +(sum / pc.length + bridges * 0.12).toFixed(2);
    return { cells:path, km:Math.round(km), factor, bridges, tunnelShare:+(hard / pc.length).toFixed(2), points:pts.map(([x, y]) => [lonOf(x), latOf(y)]) };
  }

  // ---------- 绘制 ----------
  // 先按市域格子裁剪河道，避免每帧重新计算。
  const riverSegments = W_RIVERS.map(points => {
    const segments = [];
    for (let i = 1; i < points.length; i++) {
      const [ax, ay] = points[i-1], [bx, by] = points[i];
      const count = Math.max(1, Math.ceil(Math.hypot(bx-ax, by-ay)/(R*0.15)));
      let current = [];
      for (let n = 0; n <= count; n++) {
        const x = ax + (bx-ax)*n/count, y = ay + (by-ay)*n/count;
        if (cellAt(lonOf(x),latOf(y))) current.push([x,y]);
        else if (current.length) { if (current.length > 1) segments.push(current); current = []; }
      }
      if (current.length > 1) segments.push(current);
    }
    return segments;
  });

  const GROUP_TINT = { 中心城区:'rgba(178,74,48,.10)', 渝西及近郊:'rgba(190,150,60,.07)', 渝东北:'rgba(60,110,130,.07)', 渝东南:'rgba(110,80,140,.07)' };
  const hexPath = (g, px, py, rad) => { g.beginPath(); for (let i = 0; i < 6; i++){ const a = Math.PI / 180 * (60 * i - 30); const x = px + rad * Math.cos(a), y = py + rad * Math.sin(a); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); };
  function shade(hex, k){ const n = parseInt(hex.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(v * k)));
    return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }
  // 在任意画布上按「世界→像素」映射绘制：X(x)=x*s+ox，Y(y)=y*s+oy
  function paint(g, s, ox, oy, view){
    const rad = R * s, X = x => x * s + ox, Y = y => y * s + oy;
    const vis = c => !view || (X(c.x) > view[0] - rad && X(c.x) < view[2] + rad && Y(c.y) > view[1] - rad && Y(c.y) < view[3] + rad);
    const list = cells.filter(vis);
    // 地形底色 + 西北光照晕渲
    list.forEach(c => { const nw = c.nb[2] || c.nb[3]; const k = c.cls === CLS.water ? 1 : 1 + Math.max(-0.12, Math.min(0.12, ((nw ? nw.elev : c.elev) - c.elev) / -900));
      hexPath(g, X(c.x), Y(c.y), rad + 0.4); g.fillStyle = shade(CLASSES[c.cls].fill, k); g.fill(); });
    // 区县分组淡色
    list.forEach(c => { const d = D[c.d]; if (!d) return; hexPath(g, X(c.x), Y(c.y), rad + 0.4); g.fillStyle = GROUP_TINT[d.group] || 'transparent'; g.fill(); });
    // 网格线
    if (rad >= 5){ g.strokeStyle = 'rgba(96,84,52,.13)'; g.lineWidth = 0.6; list.forEach(c => { hexPath(g, X(c.x), Y(c.y), rad); g.stroke(); }); }
    // 墨色山形
    if (rad >= 3.2) list.forEach(c => { if (c.cls < CLS.low) return; const n = c.cls - CLS.low + 1, px = X(c.x), py = Y(c.y), wv = rad * (0.42 + 0.12 * n), hv = rad * (0.3 + 0.18 * n), jit = (hash(c.q, c.r) - 0.5) * rad * 0.4;
      g.beginPath(); g.moveTo(px - wv + jit, py + hv * 0.45); g.quadraticCurveTo(px - wv * 0.3 + jit, py - hv * 0.2, px + jit * 0.3, py - hv); g.quadraticCurveTo(px + wv * 0.35 + jit, py - hv * 0.1, px + wv + jit, py + hv * 0.45);
      g.fillStyle = c.cls === CLS.high ? 'rgba(58,98,92,.55)' : 'rgba(78,118,96,.38)'; g.fill();
      g.strokeStyle = 'rgba(40,52,44,.55)'; g.lineWidth = Math.max(0.6, rad * 0.07); g.stroke();
      if (c.cls === CLS.high){ g.beginPath(); g.moveTo(px - wv * 0.22 + jit * 0.3, py - hv * 0.62); g.lineTo(px + jit * 0.3, py - hv); g.lineTo(px + wv * 0.22 + jit * 0.3, py - hv * 0.62); g.fillStyle = 'rgba(250,246,232,.85)'; g.fill(); } });
    // 河流：干流宽、支流细，沿原折线绘制
    RIVERS.forEach((rv, k) => { g.beginPath(); riverSegments[k].forEach(points => points.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))));
      g.lineCap = g.lineJoin = 'round';
      g.strokeStyle = rv[2] === 2 ? '#7fa9ad' : '#93b7b4'; g.lineWidth = rv[2] === 2 ? Math.max(1.6, rad * 0.55) : Math.max(0.8, rad * 0.22); g.stroke();
      if (rv[2] === 2 && rad >= 6){ g.strokeStyle = 'rgba(240,248,244,.55)'; g.lineWidth = Math.max(0.5, rad * 0.08); g.setLineDash([rad * 0.6, rad * 0.9]); g.stroke(); g.setLineDash([]); } });
    // 区县界、市界
    const segs = (arr, style, lw, dash) => { g.beginPath(); arr.forEach(([[x1,y1],[x2,y2]]) => { g.moveTo(X(x1), Y(y1)); g.lineTo(X(x2), Y(y2)); }); g.strokeStyle = style; g.lineWidth = lw; g.setLineDash(dash || []); g.stroke(); g.setLineDash([]); };
    segs(borders.inner, 'rgba(122,60,38,.38)', Math.max(0.7, rad * 0.09), rad >= 5 ? [rad * 0.5, rad * 0.3] : null);
    segs(borders.outer, 'rgba(110,40,20,.65)', Math.max(1.4, rad * 0.16));
  }
  function paintLabels(g, s, ox, oy){
    const X = x => x * s + ox, Y = y => y * s + oy, rad = R * s;
    const label = (name, [lon,lat]) => {
      const cell = nearestCell(lon,lat);
      if (cell && Math.hypot(wx(lon)-cell.x, wy(lat)-cell.y)*KM <= 18) g.fillText(name,X(cell.x),Y(cell.y));
    };
    g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `600 ${Math.round(Math.max(12, Math.min(18, rad * 1.6)))}px "Songti SC","Noto Serif CJK SC",serif`; g.fillStyle = 'rgba(52,76,64,.72)';
    RANGES.concat(PEAKS.map(p => [p[0], null, 0, 0, [p[1], p[2]]])).forEach(r => { if (!r[4]) return; if (!r[1] && rad < 6) return; label(r[0], r[4]); });
    g.font = `${Math.round(Math.max(11, Math.min(16, rad * 1.3)))}px "Songti SC","Noto Serif CJK SC",serif`; g.fillStyle = '#3f6a78';
    RIVERS.forEach(r => { if (!r[5] || (r[2] === 1 && rad < 5)) return; label(r[0], r[5]); });
    g.restore();
  }
  // 全图位图缓存：格子较小时直接贴图，放大后矢量绘制可见格子
  const BMP_RAD = 7; let bmp = null;
  const BB = { x0:wx(105.2), y0:wy(32.3), x1:wx(110.3), y1:wy(28.05) };
  function bitmap(){ if (bmp) return bmp; const s = BMP_RAD / R, c = document.createElement('canvas');
    c.width = Math.ceil((BB.x1 - BB.x0) * s); c.height = Math.ceil((BB.y1 - BB.y0) * s);
    paint(c.getContext('2d'), s, -BB.x0 * s, -BB.y0 * s, null); return bmp = { c, s }; }
  const TILE_SIZE = 0.6, TILE_PAD = 4, TILE_LIMIT = 48;
  const terrainTiles = new Map();
  function paintTiles(ctx,w,h,scale,ox,oy) {
    // 固定分辨率切图，平移时复用；留边消除交界处的抗锯齿缝隙。
    const density = scale > 900 ? 1400 : 680;
    const pixels = Math.ceil(density*TILE_SIZE), densityExact = pixels/TILE_SIZE;
    const dx = Math.max(Math.floor(-ox/scale/TILE_SIZE),Math.floor(BB.x0/TILE_SIZE));
    const dy = Math.max(Math.floor(-oy/scale/TILE_SIZE),Math.floor(BB.y0/TILE_SIZE));
    const ex = Math.min(Math.ceil((w-ox)/scale/TILE_SIZE),Math.ceil(BB.x1/TILE_SIZE));
    const ey = Math.min(Math.ceil((h-oy)/scale/TILE_SIZE),Math.ceil(BB.y1/TILE_SIZE));
    const side = TILE_SIZE*scale;
    for (let y = dy; y < ey; y++) for (let x = dx; x < ex; x++) {
      const key = density + ':' + x + ':' + y;
      let tile = terrainTiles.get(key);
      if (tile) terrainTiles.delete(key);
      else {
        tile = document.createElement('canvas');
        tile.width = tile.height = pixels+2*TILE_PAD;
        paint(tile.getContext('2d'),densityExact,TILE_PAD-x*pixels,TILE_PAD-y*pixels,[0,0,tile.width,tile.height]);
      }
      terrainTiles.set(key,tile);
      if (terrainTiles.size > TILE_LIMIT) terrainTiles.delete(terrainTiles.keys().next().value);
      ctx.drawImage(tile,TILE_PAD,TILE_PAD,pixels,pixels,ox+x*side,oy+y*side,side+0.1,side+0.1);
    }
  }
  // ui.js 调用：sx/sy 为经纬度→屏幕；scale 为世界单位→像素
  function draw(ctx, w, h, sx, sy, scale, opt = {}){
    ctx.save();
    ctx.fillStyle = '#e7dcc2'; ctx.fillRect(0, 0, w, h);
    const ox = sx(104), oy = sy(35);                 // 世界原点的屏幕位置
    const rad = R * scale;
    if (rad <= BMP_RAD * 1.6){ const b = bitmap(), k = scale / b.s; ctx.imageSmoothingEnabled = true;
      ctx.drawImage(b.c, BB.x0 * scale + ox, BB.y0 * scale + oy, b.c.width * k, b.c.height * k); }
    else paintTiles(ctx,w,h,scale,ox,oy);
    if (opt.highlight !== undefined && opt.highlight !== null){ const d = D.find(x => x.id === opt.highlight);
      if (d){ ctx.fillStyle = 'rgba(255,214,120,.28)'; cells.forEach(c => { if (c.d !== d.k) return; hexPath(ctx, c.x * scale + ox, c.y * scale + oy, rad + 0.4); ctx.fill(); }); } }
    paintLabels(ctx, scale, ox, oy);
    ctx.restore();
  }
  let revealOrder;
  function reveal(ctx,w,h,sx,sy,scale,progress) {
    const origin = [wx(106.57),wy(29.56)];
    revealOrder ||= cells.slice().sort((a,b) =>
      Math.hypot(a.x-origin[0],a.y-origin[1]) - Math.hypot(b.x-origin[0],b.y-origin[1]));
    ctx.fillStyle = '#e7dcc2';
    ctx.fillRect(0,0,w,h);
    const ox = sx(104), oy = sy(35), rad = R * scale;
    for (let i=0;i<Math.floor(revealOrder.length*Math.min(1,progress/0.84));i++) {
      const c = revealOrder[i];
      hexPath(ctx,c.x*scale+ox,c.y*scale+oy,rad+0.15);
      ctx.fillStyle = CLASSES[c.cls].fill;
      ctx.fill();
      ctx.strokeStyle = 'rgba(38,64,47,.11)';
      ctx.lineWidth = 0.6;
      ctx.stroke();
    }
    if (progress > 0.84) {
      ctx.globalAlpha = (progress - 0.84) / 0.16;
      draw(ctx,w,h,sx,sy,scale);
      ctx.globalAlpha = 1;
    }
  }
  function districtAt(lon, lat){ const c = cellAt(lon, lat); return c && D[c.d] ? Chongqing.district[c.d] : null; }
  function stats(){ const n = CLASSES.map(() => 0); cells.forEach(c => n[c.cls]++);
    return { cells:cells.length, classes:Object.fromEntries(CLASSES.map((c, i) => [c.name, n[i]])), districts:D.map(d => [d.name, d.cells]) }; }
  return { COS, KM, R, CLASSES, cells, cellAt, nearestCell, districtAt, corridor, draw, reveal, elevation, stats, wx, wy };
})();
