// 行政代码与区县口径采用重庆市民政局 2025 年 12 月区划表。两江新区代码 500157。
// https://mzj.cq.gov.cn/zwgk_218/zfxxgkml/tzgg/202512/t20251205_15215632.html
// 坐标用于示意路网，人口、运力和发展门槛为游戏设定。
const Chongqing = (() => {
  const groups = ['中心城区', '渝西及近郊', '渝东北', '渝东南'];
  const rows = [
    // 行政代码尾三位、区县、代表站、经纬度、开局人口、产业、特产、文旅、默认货种
    [103,'渝中','重庆站',106.554,29.549,120,'商业','重庆小面','长江索道','general'],
    [107,'九龙坡','重庆南站',106.518,29.501,88,'工业','重庆机车装备','重庆动物园','general'],
    [104,'大渡口','茄子溪站',106.494,29.433,45,'钢铁','工业钢材','重庆工业博物馆','steel'],
    [116,'江津','江津站',106.242,29.314,66,'农业','江津花椒','四面山','general'],
    [118,'永川','永川站',105.917,29.355,62,'农业','永川秀芽','茶山竹海','general'],
    [111,'大足','大足站',105.793,29.460,34,'工业','大足五金','大足石刻','general'],
    [153,'荣昌','广顺场站',105.539,29.389,30,'农业','荣昌陶','安陶小镇','general'],
    [106,'沙坪坝','沙坪坝站',106.463,29.556,85,'工业','歌乐山辣子鸡','磁器口古镇','general'],
    [157,'两江新区','重庆北站',106.550,29.612,94,'工业','重庆汽车','重庆欢乐谷','general'],
    [109,'北碚','北碚站',106.400,29.803,38,'农业','北碚花木','缙云山','general'],
    [117,'合川','合川站',106.262,29.967,45,'农业','合川桃片','钓鱼城','general'],
    [152,'潼南','潼南站',105.863,30.199,32,'农业','潼南柠檬','大佛寺','general'],
    [151,'铜梁','铜梁站（推演）',106.056,29.844,32,'农业','铜梁葛粉','安居古城','general'],
    [120,'璧山','璧山站',106.228,29.484,37,'工业','璧山皮鞋','观音塘湿地公园','general'],
    [108,'南岸','重庆东站',106.624,29.483,75,'商业','重庆火锅底料','南山植物园','general'],
    [113,'巴南','小南海站',106.432,29.375,44,'农业','巴南银针','丰盛古镇','general'],
    [110,'綦江','綦江站',106.650,29.028,40,'煤炭','綦江萝卜干','綦江古剑山','general'],
    [119,'南川','南川站',107.098,29.157,31,'农业','南川方竹笋','金佛山','general'],
    [115,'长寿','长寿站',107.029,29.820,44,'化工','长寿沙田柚','长寿湖','general'],
    [102,'涪陵','涪陵站',107.322,29.752,64,'工业','涪陵榨菜','白鹤梁','general'],
    [231,'垫江','垫江站',107.357,30.335,28,'农业','垫江晚柚','恺之峰旅游区','general'],
    [101,'万州','万州站',108.372,30.749,83,'港口','万州烤鱼','万州大瀑布','general'],
    [155,'梁平','梁平站',107.779,30.671,29,'农业','梁平柚','双桂堂','general'],
    [154,'开州','开州站（推演）',108.411,31.160,35,'农业','开州春橙','汉丰湖','general'],
    [229,'城口','城口站（推演）',108.667,31.947,13,'农业','城口老腊肉','亢谷','general'],
    [230,'丰都','丰都站',107.729,29.868,26,'农业','丰都肉牛','丰都名山','general'],
    [233,'忠县','忠县站（推演）',108.032,30.291,27,'农业','忠县柑橘','石宝寨','general'],
    [235,'云阳','云阳站',108.701,30.958,30,'农业','云阳面条','云阳张飞庙','general'],
    [236,'奉节','奉节站',109.422,31.026,30,'农业','奉节脐橙','白帝城·瞿塘峡','general'],
    [237,'巫山','巫山站',109.855,31.070,25,'农业','巫山脆李','巫山小三峡','general'],
    [238,'巫溪','巫溪站（推演）',109.557,31.397,14,'农业','巫溪洋芋','红池坝','general'],
    [156,'武隆','武隆站',107.768,29.326,27,'农业','武隆高山蔬菜','仙女山','general'],
    [240,'石柱','石柱县站',108.088,29.991,22,'农业','石柱黄连','黄水森林公园','general'],
    [243,'彭水','彭水站',108.206,29.341,24,'农业','彭水红薯','阿依河','general'],
    [114,'黔江','黔江站',108.799,29.470,42,'工业','黔江鸡杂','濯水古镇','general'],
    [242,'酉阳','酉阳站',108.838,28.743,20,'农业','酉阳油茶','酉阳桃花源','general'],
    [241,'秀山','秀山站',108.989,28.449,21,'农业','秀山茶叶','洪安边城','general'],
  ];
  const centers = new Set(['渝中','两江新区','九龙坡','大渡口','巴南','沙坪坝','北碚','南岸']);
  const northeast = new Set(['万州','开州','梁平','城口','丰都','忠县','云阳','奉节','巫山','巫溪']);
  const southeast = new Set(['武隆','石柱','彭水','黔江','酉阳','秀山']);
  const openStations = new Set(['渝中','九龙坡','大渡口','巴南','江津','永川','大足','荣昌','沙坪坝','北碚','綦江','万州','涪陵','黔江','两江新区','南岸']);
  const district = rows.map(([id,name,station,lon,lat,pop,tag,product,scenic,cargo]) => ({
    id: 500000 + id, name, station, lon, lat, pop, tag, product, scenic,
    cargo: DISTRICT_DATA[name]?.cls === 'fresh' ? 'fresh' : DISTRICT_DATA[name]?.cls === 'bulk' ? (cargo === 'coal' ? 'coal' : 'steel') : 'general',
    group:groups[centers.has(name) ? 0 : northeast.has(name) ? 2 : southeast.has(name) ? 3 : 1],
    open:openStations.has(name), perishable:(typeof DISTRICT_DATA !== 'undefined' && DISTRICT_DATA[name]) ? DISTRICT_DATA[name].cls === 'fresh' : perishable.has(name),
    heritage:(typeof DISTRICT_DATA !== 'undefined' && DISTRICT_DATA[name]?.heritage) || '',
    minimumPax: Math.round((130 + pop * 5) * (northeast.has(name) ? 1.8 : southeast.has(name) ? 1.55 : 1)),
    minimumTons: Math.round((90 + pop * 3) * (northeast.has(name) ? 1.6 : southeast.has(name) ? 1.4 : 1)),
    freightGoal: Math.round(1400 + pop * 56),
    visitsGoal: Math.round(1800 + pop * 62),
  }));
  const byName = Object.fromEntries(district.map(d => [d.name, d]));
  const gateways = [
    ['成渝门户',105.34,29.36,68,0.022,6,'市外门户','陆港'],
    ['黔北门户',106.77,28.75,48,0.022,5,'市外门户','工业'],
    ['武陵门户',109.24,28.47,50,0.022,5,'市外门户','陆港'],
    ['三峡门户',110.15,31.07,48,0.022,5,'市外门户','港口'],
  ];
  const initial = [
    ['渝中','九龙坡',1.12,'成渝铁路',80,0],
    ['九龙坡','大渡口',1.10,'成渝铁路',80,0],
    ['大渡口','巴南',1.28,'成渝铁路',80,0],
    ['巴南','江津',1.40,'成渝铁路',80,0],
    ['江津','永川',1.52,'成渝铁路',80,0],
    ['永川','大足',1.31,'成渝铁路',80,0],
    ['大足','荣昌',1.22,'成渝铁路',80,0],
    ['荣昌','成渝门户',1.16,'成渝铁路',80,0],
    ['九龙坡','沙坪坝',1.30,'重庆枢纽联络线',70,0],
    ['沙坪坝','北碚',1.42,'襄渝铁路',80,0],
    ['巴南','綦江',1.62,'川黔铁路',80,0],
    ['綦江','黔北门户',1.75,'川黔铁路',80,0],
  ];
  // 历史线路名称和年代用于事件，站对是重庆版示意走廊。
  const events = [
    { y:2004, m:11, name:'达万铁路', source:'https://www.hnsyrd.gov.cn/content/2017/08/13/11798946.html', v:100, elec:0, terrain:1.8, edges:[['梁平','万州']] },
    { y:2006, m:5, name:'遂渝铁路', source:'https://zhuanti.cbg.cn/show/8176-482450.html', v:160, elec:1, terrain:1.5, edges:[['沙坪坝','合川'],['合川','潼南']] },
    { y:2007, m:4, name:'渝怀铁路', source:'https://www.nra.gov.cn/ztzl/hy/gcjs2023/xmjj/tljj/201405/t20140530_344146.shtml', v:120, elec:1, terrain:2.0, edges:[['两江新区','长寿'],['长寿','涪陵'],['涪陵','武隆'],['武隆','彭水'],['彭水','黔江'],['黔江','酉阳'],['酉阳','秀山'],['秀山','武陵门户']] },
    { y:2013, m:12, name:'渝利铁路', source:'https://www.crrcgc.cc/Portals/71/Uploads/Files/2016/6-30/636028937989325023.pdf', v:200, elec:1, terrain:2.05, edges:[['涪陵','丰都'],['丰都','石柱']] },
    { y:2015, m:12, name:'成渝高铁', source:'https://www.nra.gov.cn/ztzl/hy/gsgt/zgtl/gtxx/201602/t20160216_146062.shtml', v:300, elec:1, terrain:1.4, edges:[['沙坪坝','璧山'],['璧山','永川'],['永川','大足'],['大足','荣昌'],['荣昌','成渝门户']] },
    { y:2016, m:11, name:'渝万城际', source:'https://slj.cq.gov.cn/ztzl_250/hzzjsst/tzgg_24017/201811/P020200325539846603158.pdf', v:250, elec:1, terrain:1.7, edges:[['两江新区','长寿'],['长寿','垫江'],['垫江','梁平'],['梁平','万州']] },
    { y:2022, m:6, name:'郑渝高铁', source:'https://jtj.cq.gov.cn/sy_240/bmdt/202206/t20220621_10834492.html', v:350, elec:1, terrain:2.1, edges:[['万州','云阳'],['云阳','奉节'],['奉节','巫山'],['巫山','三峡门户']] },
    { y:2025, m:6, name:'渝厦高铁重庆东至黔江段', source:'https://admin.cq.gov.cn/ywdt/jrcq/202506/t20250627_14751726.html', v:350, elec:1, terrain:2.1, edges:[['南岸','巴南'],['巴南','南川'],['南川','武隆'],['武隆','彭水'],['彭水','黔江']] },
    { y:2019, m:12, name:'黔张常铁路', v:200, elec:1, terrain:2.1, source:'https://www.hunan.gov.cn/hnyw/sy/hnyw1/201912/t20191227_11018106.html', extra:true, edges:[['黔江','武陵门户']] },
  ];
  const candidate = [
    ['渝中','南岸',1.95], ['沙坪坝','两江新区',1.8], ['北碚','两江新区',1.6],
    ['璧山','铜梁',1.4], ['铜梁','合川',1.55], ['铜梁','大足',1.45], ['铜梁','潼南',1.45],
    ['綦江','南川',1.75], ['长寿','万州',1.9], ['丰都','忠县',1.65], ['忠县','万州',1.8],
    ['垫江','忠县',1.6], ['万州','开州',1.8], ['开州','城口',2.6], ['开州','巫溪',2.4],
    ['奉节','巫溪',2.1], ['巫溪','城口',2.8], ['石柱','忠县',1.9], ['石柱','彭水',2.4],
    ['石柱','黔江',2.4], ['武隆','丰都',2.4], ['南岸','巴南',1.5],
  ];

  const rail = new Map();
  const add = e => {
    const key = e.slice(0,2).sort().join('|');
    if (!rail.has(key)) rail.set(key, e);
  };
  initial.forEach(add);
  events.filter(event=>!event.extra).forEach(event => {
    const links = event.name === '渝厦高铁重庆东至黔江段' ? [['南岸','南川'], ...event.edges.slice(2)] : event.edges;
    links.forEach(([a,b]) => add([a,b,event.terrain,'',0,0]));
  });
  // 新增走廊在现有序号后追加，已保存的轨道引用保持可用。
  const additionalCorridors = [['黔江','武陵门户',2.1,'',0,0],['巴南','南川',1.8,'',0,0]];
  candidate.forEach(([a,b,terrain]) => add([a,b,terrain,'',0,0]));
  const cityRow = d => [d.name,d.lon,d.lat,d.pop,0.022,d.tag === '钢铁' || d.tag === '煤炭' ? 7 : 3,d.group,d.tag];
  CITY_RAW.splice(0, CITY_RAW.length, ...district.filter(d => d.open).map(cityRow), ...gateways);
  TOWN_RAW.splice(0, TOWN_RAW.length, ...district.filter(d => !d.open).map(cityRow));
  VIA.length = 0;
  TOWN_EDGES.length = 0;
  EDGE_RAW.splice(0, EDGE_RAW.length, ...rail.values());
  STATE_EVENTS.splice(0, STATE_EVENTS.length, ...events.map(e => ({ ...e, kind:'build' })));
  const rivals = [
    ['巴渝联合铁路','巴渝','九龙坡'], ['渝西铁路发展','渝西','永川'], ['三峡铁路实业','三峡','万州'],
  ];
  RIVALS.forEach((r, i) => { [r.name,r.short,r.home] = rivals[i]; });
  return { district, groups, additionalCorridors, mapVersion:'cq-37-v2-hex', saveGame:'ironledger-chongqing' };
})();
