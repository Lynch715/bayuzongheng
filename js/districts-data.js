// peak 中保留有出处的月份。空数组使用下方按景区类型设置的游戏旺季。
// source 为非遗代表性项目出处，sources 按字段列出核实链接，运行时仅读取本地数据。
const DISTRICT_DATA = {
  渝中: {"cls":"general","harvest":[],"peak":[],"heritage":"川剧变脸","verify":false,"source":"https://www.cqnews.net/web/content_1570401798215454720.html","sources":{"heritage":"https://www.cqnews.net/web/content_1570401798215454720.html"}},
  九龙坡: {"cls":"general","harvest":[],"peak":[],"heritage":"走马镇民间故事","verify":false,"source":"https://www.ihchina.cn/art/detail/id/11546.html","sources":{"heritage":"https://www.ihchina.cn/art/detail/id/11546.html"}},
  大渡口: {"cls":"bulk","harvest":[],"peak":[],"heritage":"重庆油辣子制作技艺","verify":false,"source":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html","sources":{"heritage":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html"}},
  江津: {"cls":"general","harvest":[5,6],"peak":[7,8],"heritage":"江津玉雕","verify":false,"source":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html","sources":{"harvest":"https://nyncw.cq.gov.cn/zwxx_161/mtbb/202606/t20260623_15769916.html","peak":"https://admin.cq.gov.cn/zwgk/zfxxgkml/zdlyxxgk/ggwh/ly/zxdt/202507/t20250701_14766985.html","heritage":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html"}},
  永川: {"cls":"general","harvest":[3],"peak":[],"heritage":"永川核雕","verify":false,"source":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html","sources":{"harvest":"https://nyncw.cq.gov.cn/zwxx_161/qxlb/202303/t20230324_11807169.html","heritage":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html"}},
  大足: {"cls":"general","harvest":[],"peak":[7,8],"heritage":"石雕（大足石雕）","verify":false,"source":"https://whlyw.cq.gov.cn/zwxx_221/wlyw/202503/t20250320_14423991.html","sources":{"peak":"https://www.dazu.gov.cn/zwxx_175/qxdt/202408/t20240827_13561963_zbb.html","heritage":"https://whlyw.cq.gov.cn/zwxx_221/wlyw/202503/t20250320_14423991.html"}},
  荣昌: {"cls":"general","harvest":[],"peak":[],"heritage":"陶器烧制技艺（荣昌陶器制作技艺）","verify":false,"source":"https://whlyw.cq.gov.cn/zwxx_221/wlyw/202503/t20250320_14423991.html","sources":{"heritage":"https://whlyw.cq.gov.cn/zwxx_221/wlyw/202503/t20250320_14423991.html"}},
  沙坪坝: {"cls":"general","harvest":[],"peak":[],"heritage":"土主场二月二传统习俗","verify":false,"source":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html","sources":{"heritage":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html"}},
  两江新区: {"cls":"general","harvest":[],"peak":[],"heritage":"雕版拓印","verify":false,"source":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html","sources":{"heritage":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html"}},
  北碚: {"cls":"general","harvest":[],"peak":[7,8],"heritage":"缙云甜茶制作技艺","verify":false,"source":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html","sources":{"peak":"https://nyncw.cq.gov.cn/zwxx_161/qxlb/202608/t20260804_15890202.html","heritage":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html"}},
  合川: {"cls":"general","harvest":[],"peak":[],"heritage":"巴渝木雕","verify":false,"source":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html","sources":{"heritage":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html"}},
  潼南: {"cls":"fresh","harvest":[],"peak":[],"heritage":"重庆剪纸（潼南剪纸）","verify":false,"source":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html","sources":{"harvest":"https://nyncw.cq.gov.cn/wsdw/aqs/tzgg/202608/t20260803_15887750_wap.html","heritage":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html"}},
  铜梁: {"cls":"general","harvest":[],"peak":[],"heritage":"龙舞（铜梁龙舞）","verify":false,"source":"https://whlyw.cq.gov.cn/zwxx_221/wlyw/202503/t20250320_14423991.html","sources":{"heritage":"https://whlyw.cq.gov.cn/zwxx_221/wlyw/202503/t20250320_14423991.html"}},
  璧山: {"cls":"general","harvest":[],"peak":[],"heritage":"旗袍制作技艺","verify":false,"source":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html","sources":{"heritage":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html"}},
  南岸: {"cls":"general","harvest":[],"peak":[2,3,4,5],"heritage":"重庆火锅传统制作技艺及相关习俗","verify":false,"source":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html","sources":{"peak":"https://ws.cq.gov.cn/zwgk_165/gsgg/201912/t20191226_3296056.html","heritage":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html"}},
  巴南: {"cls":"general","harvest":[3],"peak":[],"heritage":"木洞山歌","verify":false,"source":"https://whlyw.cq.gov.cn/zwxx_221/wlyw/202507/t20250709_14799440.html","sources":{"harvest":"https://nyncw.cq.gov.cn/zwxx_161/mtbb/202103/t20210318_9008869.html","heritage":"https://whlyw.cq.gov.cn/zwxx_221/wlyw/202507/t20250709_14799440.html"}},
  綦江: {"cls":"general","harvest":[],"peak":[],"heritage":"綦江农民版画","verify":false,"source":"https://nyncw.cq.gov.cn/ztzl_161/rdzt/xczx/mtxx/202502/t20250208_14278080.html","sources":{"heritage":"https://nyncw.cq.gov.cn/ztzl_161/rdzt/xczx/mtxx/202502/t20250208_14278080.html"}},
  南川: {"cls":"fresh","harvest":[8,9,10],"peak":[7,8],"heritage":"重庆老盐菜制作技艺","verify":false,"source":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html","sources":{"harvest":"https://nyncw.cq.gov.cn/wsdw/aqs/tzgg/202608/t20260803_15887750_wap.html","peak":"https://cq.gov.cn/zwgk/zfxxgkml/zdlyxxgk/ggwh/ly/zxdt/202607/t20260713_15819285.html","heritage":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html"}},
  长寿: {"cls":"fresh","harvest":[11],"peak":[],"heritage":"抛沙画","verify":false,"source":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html","sources":{"harvest":"https://www.cqcs.gov.cn/app/tszl/cstc/202209/t20220902_11066194.html","heritage":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html"}},
  涪陵: {"cls":"general","harvest":[],"peak":[],"heritage":"榨菜传统制作技艺（涪陵榨菜制作技艺）","verify":false,"source":"https://whlyw.cq.gov.cn/zjwl/yzq/cqwlzy/zqsfwzwhyc/201303/t20130323_3718857.html","sources":{"heritage":"https://whlyw.cq.gov.cn/zjwl/yzq/cqwlzy/zqsfwzwhyc/201303/t20130323_3718857.html"}},
  垫江: {"cls":"fresh","harvest":[],"peak":[3,4],"heritage":"垫江角雕","verify":false,"source":"https://www.cq.gov.cn/ywdt/zwhd/bmdt/201911/t20191113_8626459.html","sources":{"peak":"https://dfz.cq.gov.cn/zqlswh/rwby_417819/202604/t20260421_15626331.html","heritage":"https://www.cq.gov.cn/ywdt/zwhd/bmdt/201911/t20191113_8626459.html"}},
  万州: {"cls":"general","harvest":[],"peak":[],"heritage":"黄豆酱制作技艺","verify":false,"source":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html","sources":{"heritage":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html"}},
  梁平: {"cls":"fresh","harvest":[11],"peak":[],"heritage":"梁平木版年画","verify":false,"source":"https://whlyw.cq.gov.cn/zwxx_221/wlyw/202412/t20241209_13872279.html","sources":{"harvest":"https://nyncw.cq.gov.cn/zwxx_161/qxlb/202411/t20241115_13798950.html","heritage":"https://whlyw.cq.gov.cn/zwxx_221/wlyw/202412/t20241209_13872279.html"}},
  开州: {"cls":"fresh","harvest":[1,2,3,4,5,6],"peak":[],"heritage":"开州民歌","verify":false,"source":"https://whlyw.cq.gov.cn/zwxx_221/wlyw/202507/t20250709_14799440.html","sources":{"harvest":"https://app.xinhuanet.com/news/article.html?articleId=157d19f4536540b7af20072f06e313c0","heritage":"https://whlyw.cq.gov.cn/zwxx_221/wlyw/202507/t20250709_14799440.html"}},
  城口: {"cls":"general","harvest":[],"peak":[7,8],"heritage":"狮舞（城口狮舞）","verify":false,"source":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html","sources":{"harvest":"https://nyncw.cq.gov.cn/wsdw/aqs/tzgg/202608/t20260803_15887750_wap.html","peak":"https://nyncw.cq.gov.cn/zwxx_161/mtbb/202607/t20260717_15831262.html","heritage":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html"}},
  丰都: {"cls":"general","harvest":[],"peak":[],"heritage":"丰都庙会","verify":false,"source":"https://www.cq.gov.cn/ywdt/zwhd/qxdt/202006/t20200630_8627667.html","sources":{"heritage":"https://www.cq.gov.cn/ywdt/zwhd/qxdt/202006/t20200630_8627667.html"}},
  忠县: {"cls":"fresh","harvest":[1,2,3,4,5,6,10,11,12],"peak":[],"heritage":"重庆剪纸（忠州剪纸）","verify":false,"source":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html","sources":{"harvest":"https://nyncw.cq.gov.cn/zwxx_161/mtbb/202310/t20231027_12481456.html","heritage":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html"}},
  云阳: {"cls":"general","harvest":[],"peak":[],"heritage":"川东竹琴","verify":false,"source":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html","sources":{"heritage":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html"}},
  奉节: {"cls":"fresh","harvest":[1,2,3,4,5,6,11,12],"peak":[7,8],"heritage":"奉节木雕","verify":false,"source":"https://whlyw.cq.gov.cn/zwgk_221/zfxxgkml/jyta/zxta/202406/t20240628_13333867.html","sources":{"harvest":"https://nyncw.cq.gov.cn/zwxx_161/mtbb/202603/t20260309_15512189_wap.html","peak":"https://cq.gov.cn/zwgk/zfxxgkml/zdlyxxgk/ggwh/ly/zxdt/202608/t20260819_15954149.html","heritage":"https://whlyw.cq.gov.cn/zwgk_221/zfxxgkml/jyta/zxta/202406/t20240628_13333867.html"}},
  巫山: {"cls":"fresh","harvest":[6,7,8],"peak":[11,12],"heritage":"绿茶制作技艺","verify":false,"source":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html","sources":{"harvest":"https://dfz.cq.gov.cn/zqlswh/ntcp/202311/t20231102_12510547.html","peak":"https://cq.gov.cn/zwgk/zfxxgkml/zdlyxxgk/ggwh/ly/zxdt/202408/t20240826_13556392.html","heritage":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html"}},
  巫溪: {"cls":"general","harvest":[7,8,9],"peak":[7,8],"heritage":"宁厂走菜席","verify":false,"source":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html","sources":{"harvest":"https://nyncw.cq.gov.cn/wsdw/aqs/tzgg/202608/t20260803_15887750.html","peak":"https://www.cq.gov.cn/ywdt/jrcq/202608/t20260808_15907849.html","heritage":"https://whlyw.cq.gov.cn/zwgk_221/zfgkzcwj/qtwj/202607/t20260709_15810099.html"}},
  武隆: {"cls":"fresh","harvest":[3,4,5,6,7,8,9,10,11,12],"peak":[7,8],"heritage":"羊角豆腐干传统制作技艺","verify":false,"source":"https://cqwl.gov.cn/bmjz_sites/bm/wlw/ztzl/ydnwhstbhsyq/wlfy/202407/t20240701_13338072.html","sources":{"harvest":"https://nyncw.cq.gov.cn/zwxx_161/qxlb/202203/t20220330_10567635.html","peak":"https://nyncw.cq.gov.cn/ztzl_161/rdzt/xczx/gzdt_249775/whzx/202308/t20230807_12218345.html","heritage":"https://cqwl.gov.cn/bmjz_sites/bm/wlw/ztzl/ydnwhstbhsyq/wlfy/202407/t20240701_13338072.html"}},
  石柱: {"cls":"general","harvest":[10,11,12],"peak":[7,8],"heritage":"石柱土家啰儿调","verify":false,"source":"https://whlyw.cq.gov.cn/zwxx_221/wlyw/202507/t20250709_14799440.html","sources":{"harvest":"https://www.cq.gov.cn/ywdt/jrcq/202510/t20251015_15081186.html","peak":"https://www.cq.gov.cn/ywdt/jrcq/202608/t20260808_15907849.html","heritage":"https://whlyw.cq.gov.cn/zwxx_221/wlyw/202507/t20250709_14799440.html"}},
  彭水: {"cls":"general","harvest":[],"peak":[],"heritage":"鞍子苗歌","verify":false,"source":"https://whlyw.cq.gov.cn/zwgk_221/fdzdgknr/ghxx/202111/W020250430367526682821.pdf","sources":{"heritage":"https://whlyw.cq.gov.cn/zwgk_221/fdzdgknr/ghxx/202111/W020250430367526682821.pdf"}},
  黔江: {"cls":"general","harvest":[],"peak":[],"heritage":"南溪号子","verify":false,"source":"https://whlyw.cq.gov.cn/zjwl/yzq/cqwlzy/zqsfwzwhyc/201303/t20130323_3718870.html","sources":{"heritage":"https://whlyw.cq.gov.cn/zjwl/yzq/cqwlzy/zqsfwzwhyc/201303/t20130323_3718870.html"}},
  酉阳: {"cls":"general","harvest":[],"peak":[3,4],"heritage":"酉阳民歌","verify":false,"source":"https://whlyw.cq.gov.cn/zwxx_221/wlyw/202507/t20250709_14799440.html","sources":{"peak":"https://youyang.gov.cn/sy_236/yyyw/202604/t20260414_15609980.html","heritage":"https://whlyw.cq.gov.cn/zwxx_221/wlyw/202507/t20250709_14799440.html"}},
  秀山: {"cls":"general","harvest":[3],"peak":[],"heritage":"秀山花灯","verify":false,"source":"https://www.cq.gov.cn/zwgk/zfxxgkzt/jytabl2/szxwytadf/202409/t20240906_13606003.html","sources":{"harvest":"https://nyncw.cq.gov.cn/wsdw/nyjstg/gzdt/202411/t20241129_13845328.html","heritage":"https://www.cq.gov.cn/zwgk/zfxxgkzt/jytabl2/szxwytadf/202409/t20240906_13606003.html"}},
};
function harvestFactor(name, month) {
  const months = DISTRICT_DATA[name]?.harvest || [];
  return months.length ? months.includes(month) ? 1.6 : 0.45 : 1;
}
// 这些分类与月份用于经营模拟，不作为历史或旅游资料。
const DEFAULT_SCENIC_SEASONS = {
  山地:['綦江','万州','彭水'],
  花季:['璧山','长寿','开州'],
  人文:['渝中','九龙坡','大渡口','永川','荣昌','沙坪坝','两江新区','合川','潼南','铜梁','巴南','涪陵','梁平','丰都','忠县','云阳','黔江','秀山'],
};
const festivalMonths = new Map();
function springFestivalMonth(year) {
  if (festivalMonths.has(year)) return festivalMonths.get(year);
  let month = 2;
  try {
    const lunar = new Intl.DateTimeFormat('en-u-ca-chinese', { month:'numeric', day:'numeric', timeZone:'UTC' });
    for (let d = 21; d <= 52; d++) {
      const parts = lunar.formatToParts(new Date(Date.UTC(year, 0, d)));
      if (parts.find(p => p.type === 'month')?.value === '1' && parts.find(p => p.type === 'day')?.value === '1') {
        month = d <= 31 ? 1 : 2;
        break;
      }
    }
  } catch(e) {}
  festivalMonths.set(year, month);
  return month;
}
function districtPeakMonths(name, year) {
  const verified = DISTRICT_DATA[name]?.peak;
  if (verified?.length) return verified;
  if (DEFAULT_SCENIC_SEASONS.山地.includes(name)) return [7,8];
  if (DEFAULT_SCENIC_SEASONS.花季.includes(name)) return [3,4];
  if (DEFAULT_SCENIC_SEASONS.人文.includes(name)) return [springFestivalMonth(year),10];
  return [11];
}
function peakFactor(name, year, month) {
  return districtPeakMonths(name, year).includes(month) ? 1 : 0.72;
}
