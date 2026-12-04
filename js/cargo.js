// =============================================================
//  铁道春秋 · 货物、产业、时令与历史大事件
//  数值为游戏化近似，仅借鉴时代背景。
// =============================================================
const CARGO = {
  coal:    { name:'煤炭',   rate:0.90, color:'#3b3a36', k:1.40 },
  ore:     { name:'矿石',   rate:0.85, color:'#8a5a3c', k:0.90 },
  steel:   { name:'钢材',   rate:1.15, color:'#5f7287', k:1.00 },
  grain:   { name:'粮食',   rate:1.00, color:'#c49a2c', k:1.00 },
  oil:     { name:'油品',   rate:1.30, color:'#6b4f8a', k:1.00 },
  cont:    { name:'集装箱', rate:1.50, color:'#b3261e', k:1.10 },
  fresh:   { name:'生鲜',   rate:1.62, color:'#2b7778', k:1.06 },
  general: { name:'件杂货', rate:1.25, color:'#2f6b3f', k:1.20 },
};
const CARGO_IDS = Object.keys(CARGO);

// 货车厢可装货种
const CAR_CARGO = {
  B22:['fresh'],
  P62:['general','grain','fresh'], C62A:['coal','ore'], C64:['coal','ore'], G60:['oil'], N17:['steel'],
  C70:['coal','ore','steel'], C80:['coal'], X1K:['cont'], US_HOPPER:['coal','grain'], US_STACK:['cont'],
  P64:['general','grain','fresh'], P70:['general','grain','fresh'], G70:['oil'], KM70:['coal','grain'], X2K:['cont'], NX70:['steel','cont'],
  C82:['coal','ore','steel'], KM82:['coal','grain'], P82:['general','grain','fresh'], G82:['oil'], X4K:['cont'], NX82:['steel','cont'],
};

// 时令客流系数（月份 1–12）
function seasonPax(y, m){
  let k = [0, 1.35, 1.45, 1.0, 0.92, 0.98, 0.95, 1.18, 1.2, 0.95, 1.0, 0.9, 0.95][m];
  if (y >= 1999 && m === 10) k = 1.22;            // 国庆黄金周
  if (y >= 2000 && y <= 2007 && m === 5) k = 1.12; // 五一黄金周
  return k;
}
function seasonFreight(y, m){ return [0, 1.08, 0.95, 1.0, 1.0, 1.0, 0.98, 0.98, 1.0, 1.02, 1.03, 1.06, 1.1][m]; }

// 年月取史料，影响范围与系数为经营模拟。没有结束年月的事件持续生效。
const HIST_EVENTS = [
  { id:'municipality', from:[1997,6], title:'重庆直辖', text:'重庆直辖市正式挂牌。全市客运需求提高 8%，货运提高 6%，开放地方合资建线。', pax:1.08, freight:1.06, jv:true },
  { id:'river-closure', from:[1998,7], to:[1998,8], title:'汛期局部停运', text:'沿江局部区段因汛期暂停通行，请调整班次或临时绕行。', block:{ lon:[107.58,108.16], lat:[29.76,30.12] } },
  { id:'western', from:[2000,1], title:'西部大开发', text:'西部大开发启动。重庆山区走廊建设补贴增加 5 个百分点。', mountainSubsidy:0.05 },
  { id:'sars', from:[2003,4], to:[2003,6], title:'非典疫情', text:'非典疫情期间旅客出行大幅减少。', pax:0.55 },
  { id:'reservoir135', from:[2003,6], to:[2003,8], title:'三峡水库初期蓄水', text:'水库开始蓄水至 135 米。沿江走廊限速 80 km/h，受影响区县铁路货运需求减少 12%。', riverSpeed:80, riverFreight:0.88 },
  { id:'reservoir156', from:[2006,9], to:[2006,11], title:'三峡水库 156 米蓄水', text:'水库开始新一轮蓄水。沿江走廊限速 85 km/h，受影响区县铁路货运需求减少 10%。', riverSpeed:85, riverFreight:0.90 },
  { id:'crisis', from:[2008,11], to:[2009,6], title:'国际金融危机', text:'外需下滑，港口集装箱与工业品货运量减少。', freight:0.85 },
  { id:'reservoirTrial', from:[2009,9], to:[2009,11], title:'三峡水库试验性蓄水', text:'库区再次开展试验性蓄水。沿江走廊限速 90 km/h，受影响区县铁路货运需求减少 8%。', riverSpeed:90, riverFreight:0.92 },
  { id:'liangjiang', from:[2010,6], title:'两江新区设立', text:'国家级开发开放新区挂牌。两江新区客运需求提高 8%，工业品货运需求提高 14%。', city:{ 两江新区:1.08 }, industrial:{ 两江新区:1.14 } },
  { id:'yuxinou', from:[2011,3], title:'渝新欧班列首发', text:'从团结村开出渝新欧。沙坪坝集装箱货运需求提高 20%。', containers:{ 沙坪坝:1.20 } },
  { id:'landsea', from:[2017,9], title:'西部陆海新通道', text:'团结村开行首趟常态化南向班列。沙坪坝、黔北门户集装箱货运需求提高 15%。', containers:{ 沙坪坝:1.15, 黔北门户:1.15 } },
  { id:'twinCities', from:[2020,1], title:'成渝地区双城经济圈', text:'成渝地区双城经济圈建设启动。成渝走廊客运需求提高 18%。', chengyu:1.18 },
];

// 城市规模等级（按城区人口，万人）
const CITY_LEVELS = [[0,'县城'],[20,'中型城区'],[50,'大型城区'],[100,'特大型城区'],[500,'超大型城区']];
function cityLevel(p){ let n = 0; CITY_LEVELS.forEach(([t],i) => { if (p >= t) n = i; }); return n; }

// A 股市场情绪（近似，用于估值波动）
const MARKET_SENT = { 1990:0.8, 1991:1.0, 1992:1.3, 1993:1.1, 1994:0.8, 1995:0.8, 1996:1.2, 1997:1.3, 1998:1.1, 1999:1.3, 2000:1.4, 2001:1.1, 2002:0.9, 2003:0.85, 2004:0.8, 2005:0.75,
  2006:1.3, 2007:2.1, 2008:0.85, 2009:1.35, 2010:1.2, 2011:0.9, 2012:0.85, 2013:0.85, 2014:1.1, 2015:1.55, 2016:1.0, 2017:1.05, 2018:0.85, 2019:1.0, 2020:1.15 };
