/* 课题：光伏组件。骨架在前，核对后的数据由 SOLAR_DATA 段填入。 */
(function(){
  const SRC={};
  const part=(id,name,en,qty,blurb,chain,take,drill)=>({id,name,en,qty,blurb,facts:[],chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup:[],rep:[],take,drill});
  const LEVELS={
   pv_module:{name:'组件',en:'Solar PV module',scale:'示意模型，双玻光伏组件，各层分开，通用造型',view:[.6,.35,.75],
    intro:'屋顶和荒漠里那一块块深蓝色的板子。拆开看是一层玻璃、一层胶膜、一排电池片、再一层胶膜和一层背板或玻璃，四周一圈铝边框，背后一个接线盒。中国企业生产了全世界绝大多数的光伏组件，这几年行业在产能过剩和价格战里打转。',
    stats:[],
    parts:[
     part('glass','前板玻璃','Front glass','1 块','几毫米厚的超白压延玻璃，表面镀减反膜，透光率要尽量高。',['石英砂、纯碱','压延、钢化、镀膜','组件封装'],'玻璃是组件里最重的一层，薄型化和双玻化是趋势。'),
     part('frame','铝边框','Aluminium frame','1 套','一圈铝型材，提供强度和安装点。',['铝锭','挤压、阳极氧化','组件封装'],'铝价波动直接影响组件成本，也有厂商尝试钢边框。'),
     part('eva','封装胶膜','Encapsulant','2 层','把电池片和玻璃粘在一起的透明胶膜，EVA 或 POE。',['EVA/POE 树脂、助剂','挤出流延','组件层压'],'N 型电池对水汽更敏感，POE 类胶膜用量在上升。'),
     part('cell','电池片','Solar cells','几十到上百片','真正把光变成电的部分，切成半片或更小再串起来。',['硅片、银浆','扩散、镀膜、印刷、烧结','串焊'],'电池技术路线决定组件效率。往下看电池片。','pv_cell'),
     part('backsheet','背板或背玻','Backsheet / rear glass','1 块','单玻组件用含氟背板，双玻组件背面也是玻璃。',['氟膜、PET 或玻璃','复合或压延','组件封装'],'双面发电组件背面要透光，所以多用背玻。'),
     part('jbox','接线盒','Junction box','1 个','背面的小盒子，引出正负极，内含旁路二极管。',['塑料壳体、二极管、线缆','注塑、装配','组件封装'],'旁路二极管防止局部遮挡时电池片发热。'),
     part('ribbon','焊带','Ribbon','若干','镀锡铜带，把一片片电池串联起来。',['铜、锡合金','压延、镀锡','串焊'],'栅线越多越细，焊带也越细，甚至出现无主栅方案。'),
     part('sealant','密封胶','Sealant','1 圈','边框和层压件之间的硅胶，防水防潮。',['有机硅','调配','组件封装'],'常规件。')]},

   pv_cell:{name:'电池片',en:'Solar cell',scale:'示意模型，TOPCon 电池截面放大，各层分开',view:[.55,.3,.8],
    intro:'一片电池是在硅片上做出一个 PN 结，再镀上钝化层和减反射膜，最后印上银栅线。光子打进来，把电子激发出来，栅线把电流收走。过去几年行业从 PERC 换代到 TOPCon，又有 HJT、BC 等路线在争下一代。',
    stats:[],
    parts:[
     part('wafer','硅片基底','Silicon wafer','1 片','一百多微米厚的单晶硅片，表面腐蚀出金字塔绒面减少反射。',['单晶硅棒','切片、制绒','电池制造'],'硅片质量决定了电池效率的上限。往下看硅片。','pv_wafer'),
     part('emitter','发射极','Emitter','1 层','正面扩散进硼（N 型电池）形成的薄层，和硅片一起构成 PN 结。',['硼源','高温扩散','电池制造'],'扩散均匀性影响效率一致性。'),
     part('tunnel','隧穿氧化层与掺杂多晶硅','Tunnel oxide & poly-Si','2 层','TOPCon 的关键：背面一层极薄的氧化硅加一层掺杂多晶硅，让电子通过、让复合减少。',['硅烷、磷源','LPCVD 或 PECVD 沉积','电池制造'],'这两层就是 TOPCon 名字的来历。'),
     part('arc','减反射与钝化膜','Anti-reflection & passivation','2 至 3 层','氮化硅、氧化铝等薄膜，让光进得来，也把表面缺陷“钝化”掉。',['硅烷、氨气、三甲基铝','PECVD、ALD','电池制造'],'电池片呈深蓝色就是这层膜的颜色。'),
     part('finger','细栅','Fingers','上百条','细细的银线，收集电流。越细遮光越少，但电阻越大。',['银浆','丝网印刷、烧结','电池制造'],'银浆是电池非硅成本里最大的一项。往下看银浆。','pv_paste'),
     part('busbar','主栅','Busbars','若干条或无','横跨细栅的粗线，把电流汇给焊带。新方案越来越多地取消主栅。',['银浆','丝网印刷','串焊'],'无主栅能省银，但对焊接工艺要求更高。'),
     part('rear','背面电极','Rear contacts','1 套','背面的栅线或金属层。',['银浆或铝浆','印刷、烧结','电池制造'],'双面电池的背面也要透光，所以也是栅线。')]},

   pv_wafer:{name:'硅片',en:'Silicon wafer',scale:'示意模型，单晶炉与切片工序，局部放大',view:[.5,.35,.8],
    intro:'从多晶硅料到硅片要过两道大关：先在单晶炉里把硅料熔化，用一颗籽晶慢慢拉出一根几米长的单晶硅棒；再用金刚线把硅棒切成一百多微米厚的薄片。切得越薄、越大，单瓦成本越低。',
    stats:[],
    parts:[
     part('polysilicon','多晶硅料','Polysilicon','若干吨','纯度要到小数点后九个 9 以上的硅，多用改良西门子法或颗粒硅法生产。',['工业硅、氯化氢、氢气','还原炉或流化床','拉晶'],'多晶硅是光伏链条里价格波动最剧烈的一环。'),
     part('ingot','单晶硅棒','Monocrystalline ingot','1 根','在单晶炉里一边旋转一边往上提拉长出来的圆柱。',['多晶硅料、掺杂剂','直拉法拉晶','切方、切片'],'连续加料、一炉拉多根是降本的关键。'),
     part('crucible','石英坩埚','Quartz crucible','1 个','盛熔融硅的坩埚，内层要用高纯石英砂。',['高纯石英砂','电弧熔融','拉晶'],'高纯石英砂一度是卡脖子的耗材。'),
     part('hotzone','热场','Hot zone','1 套','坩埚周围的加热器、保温筒和导流筒，多用碳碳复合材料和石墨。',['碳纤维、石墨','编织、致密化、加工','单晶炉'],'热场设计决定了拉速和能耗。'),
     part('wire','金刚线','Diamond wire','几十公里','表面镀了金刚石微粉的细钢丝或钨丝，越来越细。',['高碳钢丝或钨丝、金刚石微粉','电镀','切片'],'线径越细，切口损失越少，同一根棒能多出片。'),
     part('slicer','多线切割','Multi-wire slicing','1 台','几千根金刚线排成线网，硅棒压下去一次切出几千片。',['切片机','切片、清洗、分选','电池制造'],'切片机和金刚线的进步是光伏降本的一大功臣。'),
     part('wafer','硅片','Wafer','几千片','切出来的薄片，常见规格 182 和 210 毫米边长，还有矩形片。',['硅棒','切片、分选','电池制造'],'尺寸之争已基本结束，矩形片成为主流。')]},

   pv_paste:{parent:'pv_cell',name:'银浆与金属化',en:'Silver paste & metallization',scale:'示意模型，银浆成分与印刷烧结工序，局部放大',view:[.55,.35,.78],
    intro:'电池片上那些细细的栅线是用银浆印上去的。银浆是银粉、玻璃粉和有机载体调成的膏，印好后进烧结炉，玻璃粉烧穿表面的膜让银和硅接触。银价一涨，电池厂就更急着少用银：栅线更细、去掉主栅、或者换成银包铜和铜。',
    stats:[],
    parts:[
     part('silver','银粉','Silver powder','浆料的大部分','微米级的球形或片状银粉，决定导电性。',['白银','化学还原、分级','浆料调配'],'银价是浆料成本的主导因素。'),
     part('frit','玻璃粉','Glass frit','少量','烧结时熔化，腐蚀穿过减反射膜，让银和硅接触。',['铅、碲、铋等氧化物','熔制、粉碎','浆料调配'],'玻璃粉配方是浆料厂最核心的诀窍。'),
     part('vehicle','有机载体','Organic vehicle','少量','树脂和溶剂，让浆料能印、印完不塌，烧结时挥发掉。',['树脂、溶剂、助剂','调配','浆料调配'],'决定了能印多细、多高的栅线。'),
     part('copper','银包铜粉','Silver-coated copper','部分替代','铜粉表面包一层银，用来降低用银量，主要用在低温工艺的电池上。',['铜粉、白银','化学镀','浆料调配'],'铜替代银是行业降本的大方向。'),
     part('screen','网版','Screen','每台若干','印刷用的钢丝网或无网结网版，开口宽度决定栅线有多细。',['钢丝网、感光胶','绷网、曝光','印刷'],'网版是印刷细栅的耗材。'),
     part('printer','丝网印刷','Screen printing','1 条线','刮刀把浆料从网版开口挤到硅片上。',['印刷机、视觉对位','印刷、烘干','烧结'],'印刷精度和速度一起决定产能和效率。'),
     part('firing','烧结炉','Firing furnace','1 台','几秒钟升到七八百度再迅速冷却，让栅线和硅形成接触。',['红外加热炉、激光','烧结','测试分选'],'激光辅助烧结能进一步提高 TOPCon 效率。')]}

  };
  const ORDER=['pv_module','pv_cell','pv_wafer','pv_paste'];
  const TIMELINE=[];
  TOPICS.solar={id:'solar',name:'光伏组件',en:'Solar PV module',root:'pv_module',
    main:{pv_module:'pv_cell',pv_cell:'pv_wafer'},
    tl:{maker:'厂商',price:'价格',tech:'技术',order:'订单与项目',policy:'政策与贸易'},tlTitle:'光伏从扩产到出清',tlSpan:'',SRC,LEVELS,ORDER,TIMELINE};

  const T=TOPICS.solar;
  const P=(lv,id)=>LEVELS[lv].parts.find(p=>p.id===id);
  T._api={
    src:(id,o)=>{SRC[id]=o;},
    fact:(lv,id,text,s)=>{const p=P(lv,id);p.facts.push([text,s]);[].concat(s).forEach(x=>{if(!p.rep.includes(x))p.rep.push(x);});},
    sup:(lv,id,co,region,role,conf,s)=>{const p=P(lv,id);p.sup.push([co,region,role,conf,s]);s.forEach(x=>{if(!p.rep.includes(x))p.rep.push(x);});},
    stat:(lv,v,label,s)=>LEVELS[lv].stats.push([v,label,s]),
    tl:(d,k,text,s)=>TIMELINE.push([d,k,text,s])
  };
    (function(a){const S=a.src,F=a.fact,U=a.sup,ST=a.stat,TL=a.tl;
  S('s1',{t:'Xinyi Solar Holdings Limited Interim Report 2025',p:'Xinyi Solar',d:'',u:'https://www.xinyisolar.com/uploadfiles/2025/09/20250922093422719.pdf',k:'官方',sum:'信义光能称 2.0 毫米光伏玻璃在市场份额上已超过 3.2 毫米，成为主流产品（自述）。'});
  S('s2',{t:'Xinyi Solar’s H1 2025 Revenues Hit By ASP Decline',p:'TaiyangNews',d:'2025-08-05',u:'https://taiyangnews.info/business/xinyi-solar-h1-2025-financial-results',k:'媒体',sum:'信义光能截至 2025 年 6 月 30 日光伏玻璃日熔量 23,200 吨/日，与 2024 年底持平；2025 年 '});
  S('s3',{t:'鑫铂股份拟斥资3.2亿元建设新一代光伏铝边框项目',p:'中国证券报',d:'2024-06-18',u:'https://www.cs.com.cn/cj2020/202406/t20240618_6417809.html',k:'媒体',sum:'鑫铂股份 2024 年 6 月公告拟签协议，投资 3.2 亿元在天长建设年产约 15 万吨光伏铝边框项目（自述）。'});
  S('s4',{t:'发展历程-永臻科技股份有限公司',p:'永臻股份',d:'',u:'https://www.yonz.com/History.html',k:'官方',sum:'永臻股份越南北江基地边框产能 18 万吨；滁州规划 18 万吨、芜湖规划 36 万吨（自述）。'});
  S('s5',{t:'Jinko Solar-JinkoSolar Secures 500MW Tiger Neo 3.0 Order in South Korea',p:'JinkoSolar',d:'2026-05-22',u:'https://www.jinkosolar.com/en/site/newsdetail/2915',k:'官方',sum:'晶科能源 Tiger Neo 3.0 组件正面效率 24.8%，最大功率 670W（自述）。'});
  S('s6',{t:'光伏标准升级驱动行业革命：从单面到双面发电的不可逆浪潮',p:'阿特斯阳光电力',d:'',u:'https://cn.csisolar.com/press/%E5%85%89%E4%BC%8F%E6%A0%87%E5%87%86%E5%8D%87%E7%BA%A7%E9%A9%B1%E5%8A%A8%E8%A1%8C%E4%B8%9A%E9%9D%A9%E5%91%BD%EF%BC%9A%E4%BB%8E%E5%8D%95%E9%9D%A2%E5%88%B0%E5%8F%8C%E9%9D%A2%E5%8F%91%E7%94%B5%E7%9A%84/',k:'官方',sum:'CPIA 路线图称，2024 年双面组件市场占比已提升至 77.6%。'});
  S('s7',{t:'苏州快可光伏电子股份有限公司2022年年度报告摘要',p:'巨潮资讯网',d:'',u:'http://static.cninfo.com.cn/finalpage/2023-04-24/1216515679.PDF',k:'官方',sum:'快可电子接线盒额定电流可达 30A 及以上，适配 182/210 毫米组件；铜片做了不等分设计，让三只二极管壳温均衡（自'});
  S('s8',{t:'回天新材：光伏有机硅密封胶生产线建成投产|界面新闻 · 快讯',p:'界面新闻',d:'',u:'https://www.jiemian.com/article/12055112.html',k:'媒体',sum:'回天新材 2024 年 11 月底新增 4.4 万吨/年产线，光伏单组分有机硅密封胶产能达约 18 万吨/年（自述）。'});
  S('s9',{t:'硅宝科技：高端胶粘剂国产先锋，创新撬动新赛道-新华网',p:'新华网',d:'2025-04-03',u:'http://www.xinhuanet.com/info/20250403/d8b9ef2de1be4b199b04e572ad0ae7e1/c.html',k:'媒体',sum:'硅宝科技有 9 个生产基地，胶粘剂产能 37 万吨/年（自述）。'});
  S('s10',{t:'ASE China 2025：瓦克展示新一代 α3硅烷改性技术',p:'Wacker Chemie',d:'2025-09-17',u:'https://www.wacker.com/cms/media/zh/documents/pressrelease-pdf/pm2025/wc_pm_25/ase_china.pdf',k:'官方',sum:'瓦克化工 2024 财年销售额约 57 亿欧元；其多晶硅业务部门为半导体及光伏产业提供超纯多晶硅（自述）。'});
  S('s11',{t:'光伏2024 大浪淘沙！',p:'阿特斯阳光电力',d:'2024-01-08',u:'https://cn.csisolar.com/early/%E5%85%89%E4%BC%8F2024-%E5%A4%A7%E6%B5%AA%E6%B7%98%E6%B2%99%EF%BC%81/',k:'官方',sum:'主流硅片厚度以 150μm 和 130μm 为主，也有企业推出异质结专用 110μm 超薄硅片。'});
  S('s12',{t:'帝尔激光：帝尔TOPCon SE一次激光掺杂设备再次中标头部客户大单',p:'财联社',d:'2023-01-02',u:'https://m.cls.cn/detail/1228151',k:'媒体',sum:'帝尔激光称中标头部客户 SE 一次掺杂激光设备，对应约 20GW TOPCon 产能（自述）。'});
  S('s13',{t:'江苏微导纳米科技股份有限公司',p:'微导纳米',d:'',u:'https://www.leadmicro.com/product_details/7?sid=5&pid=19',k:'官方',sum:'微导纳米“夸父”批量式 ALD 可实现 1–10 纳米原子层级膜厚控制，用于 PERC、TOPCon、XBC、HJT 钝'});
  S('s14',{t:'江苏微导纳米科技股份有限公司',p:'微导纳米',d:'',u:'https://www.leadmicro.com/product_details/21?sid=1&pid=14',k:'官方',sum:'微导纳米“后羿”板式 ALD 可沉积致密的 SnOx、AlOx 薄膜，面向钙钛矿与叠层电池（自述）。'});
  S('s15',{t:'LECO process can increase resistance of TOPCon cells by ’orders of magnitude’',p:'PV Tech',d:'2025-06-02',u:'https://www.pv-tech.org/leco-process-increase-resistance-topcon-cells-orders-of-magnitude/',k:'媒体',sum:'研究称约四分之一的 TOPCon 电池采用 LECO（激光增强接触）工艺；这类电池在 400°C 高温叠加反向偏压后，接'});
  S('s16',{t:'MBB vs. 0BB Solar Cell Technologies | Shading Tolerance, Silver Paste Consumption, Microcr',p:'通威股份',d:'2026-07-06',u:'https://en.tongwei.cn/blog/857.html',k:'官方',sum:'0BB（无主栅）技术去掉电池表面的印刷主栅，改用密集焊丝、导电胶或 SmartWire 类互联来收集电流。'});
  S('s17',{t:'Back Contact (Bc) Solar Technology Development White Paper',p:'LONGi',d:'',u:'https://static.longi.com/Back_Contact_BC_Solar_Technology_Development_White_Paper_ff1a12170f.pdf',k:'官方',sum:'隆基白皮书称 0BB 互联缩短横向电流路径、降低串联电阻，电池银耗降低 30%（自述）。'});
  S('s18',{t:'常见问题-协鑫科技',p:'协鑫科技',d:'',u:'http://www.gcltech.com/interfaq.html',k:'官方',sum:'协鑫科技称其颗粒硅总产能 48 万吨/年，2025 年全年平均现金制造成本 25.12 元/千克（含研发），电耗比西门子'});
  S('s19',{t:'隆基硅片再现创新性技术突破 开启光伏产业降本增效新路线',p:'新华社',d:'2024-04-07',u:'http://www.news.cn/energy/20240407/a6ec6001893943aa9519fe1584e2e3cb/c.html',k:'媒体',sum:'隆基 2024 年发布泰睿硅片，新拉晶工艺把晶棒头尾电阻率比值从 3 倍缩小到 1.5 倍以内（自述）。'});
  S('s20',{t:'浙江晶盛机电股份有限公司 2025 年年度报告摘要',p:'巨潮资讯网',d:'2026-04-09',u:'http://static.cninfo.com.cn/finalpage/2026-04-11/1225095475.PDF',k:'官方',sum:'晶盛机电的光伏装备包括单晶硅生长炉，以及环线截断机、环形金刚线开方机、金刚线切片机等晶体加工设备（自述）。'});
  S('s21',{t:'光伏石英坩埚业务“降温” 欧晶科技2024年业绩现周期性波动',p:'新京报',d:'2025-01-21',u:'https://m.bjnews.com.cn/detail/1737457408129436.html',k:'媒体',sum:'直拉单晶用的石英坩埚由外、中、内三层壁组成，内层对高纯石英砂的要求最严。'});
  S('s22',{t:'湖南金博碳素股份有限公司 2024 年年度报告摘要',p:'巨潮资讯网',d:'',u:'https://static.cninfo.com.cn/finalpage/2025-04-29/1223392067.PDF',k:'官方',sum:'金博股份称 2024 年已完成碳/碳复合材料热场部件的产能扩建（自述）。'});
  S('s23',{t:'青岛高测科技股份有限公司关于2025年度“提质增效重回报”行动方案的半年度评估报告',p:'巨潮资讯网',d:'2025-08-29',u:'https://static.cninfo.com.cn/finalpage/2025-08-29/1224605532.PDF',k:'官方',sum:'高测股份称 2025 年上半年冷拉钨丝母线产能扩到 400 万千米/月，已批量供应 24、22、21 微米钨丝金刚线，并'});
  S('s24',{t:'隆基泰睿硅片 - 隆基绿能',p:'隆基绿能',d:'',u:'https://www.longi.com/cn/products/silicon/tairay/',k:'官方',sum:'隆基泰睿硅片有 182.2×183.75 毫米和 182.2×191.6 毫米两种矩形规格，可用于 HBC、TBC、HJ'});
  S('s25',{t:'TCL Displays PV Wafers & Modules At REI 2026',p:'TaiyangNews',d:'2026-11-13',u:'https://taiyangnews.info/technology/tcl-zhonghuan-pv-wafer-modules-rei-2026',k:'媒体',sum:'TCL 中环称其 X1 系列硅片适用于 TOPCon、HJT 和 xBC 电池（自述）。'});
  S('s26',{t:'[导电材料] 纳米银粉 | 同和电子科技有限公司',p:'DOWA Electronics',d:'',u:'https://www.dowa-electronics.co.jp/cn/electron/ag-nano-powder.html',k:'官方',sum:'同和（DOWA）称其纳米银粉有干式和湿式（浆料）两种形态，业绩位居行业首位（自述）。'});
  S('s27',{t:'光伏银浆去年全球销量增长或超六成：聚和股份、帝科股份、晶银新材的“内卷”与“竞合”',p:'21世纪经济报道',d:'2022-03-25',u:'https://m.21jingji.com/article/20220325/herald/a8eff38d7f8013af7169bc9c94e30330_zaker.html',k:'媒体',sum:'行业文章称银粉是光伏银浆成本的决定因素，约占原材料成本的 98%。'});
  S('s28',{t:'无锡帝科电子材料股份有限公司 2024 年年度报告全文',p:'深圳证券交易所',d:'2025-02',u:'https://disc.static.szse.cn/disc/disk03/finalpage/2025-02-27/279aebc2-83cf-4a8e-93c9-16e4f4ba4964.PDF',k:'官方',sum:'帝科股份称 N 型 TOPCon 全套导电银浆占其光伏导电银浆销量的 89.10%，并在加速超细线印刷工艺的规模量产（自'});
  S('s29',{t:'光伏电池银浆_光伏导电银浆',p:'聚和材料',d:'',u:'https://www.fusion-materials.com/ProductsSt_jh.html',k:'官方',sum:'聚和材料称其浆料针对高方阻硼扩、选择性发射极做了优化，超细线印刷可减少遮光损失和银浆用量（自述）。'});
  S('s30',{t:'常州聚和新材料股份有限公司2025年半年度报告',p:'巨潮资讯网',d:'',u:'http://static.cninfo.com.cn/finalpage/2025-08-27/1224582703.PDF',k:'官方',sum:'聚和材料半年报称已推出银含量不高于 30% 的银包铜浆料和纯铜浆，并在“种子层+铜浆”技术上取得突破，攻克铜的高温氧化难'});
  S('s31',{t:'苏州迈为科技股份有限公司2025年年度报告全文',p:'深圳证券交易所',d:'2026-04',u:'https://disc.static.szse.cn/disc/disk03/finalpage/2026-04-28/52da9817-c743-4a53-b653-ab57af2f031e.PDF',k:'官方',sum:'迈为股份年报称丝网印刷是电池片生产的核心工序，直接决定电池片的产量、碎片率和光电转换效率（自述）。'});
  S('s32',{t:'苏州迈为科技股份有限公司2025年半年度报告全文',p:'巨潮资讯网',d:'2025-08',u:'https://static.cninfo.com.cn/finalpage/2025-08-22/1224533117.PDF',k:'官方',sum:'迈为股份称自己是全球太阳能电池丝网印刷设备和 HJT 整线设备的领军企业，国内增量市场份额连续多年居首（自述）。'});
  S('s33',{t:'苏州迈为科技股份有限公司2024年度业绩说明会投资者活动记录表',p:'巨潮资讯网',d:'2025-04-29',u:'http://static.cninfo.com.cn/finalpage/2025-04-29/1223421661.PDF',k:'官方',sum:'迈为股份称其激光、PECVD、PVD、印刷、分选测试等设备可用于 BC 电池，并计划推出 HJT 钙钛矿叠层电池中试整线'});
  S('s34',{t:'武汉帝尔激光科技股份有限公司2024年年度报告摘要',p:'巨潮资讯网',d:'',u:'https://static.cninfo.com.cn/finalpage/2025-04-26/1223307273.PDF',k:'官方',sum:'帝尔激光年报介绍其 TOPCon 电池激光选择性减薄（TCP）设备，采用自研光学匀化技术和定制高功率激光器；报告期营收增'});
  S('s35',{t:'Chinese polysilicon producers to shut down one-third of production capacity, reports say',p:'PV Tech',d:'2025-08-05',u:'https://www.pv-tech.org/chinese-polysilicon-producers-to-shut-down-one-third-of-production-capacity-reports-say/',k:'媒体',sum:'中国多晶硅价格从 2023 年 2 月的 235 元/千克跌到 2024 年 5 月的 32 元/千克'});
  S('s36',{t:'光伏制造行业规范条件（2024年本）',p:'大丰区人民政府网',d:'',u:'http://www.dafeng.gov.cn/module/download/downfile.jsp?classid=0&filename=fce5dd60247548fab7b0a7f4ad183439.pdf',k:'机构',sum:'《光伏制造行业规范条件（2024 年本）》开始实施：新建和改扩建光伏制造项目最低资本金比例 30%，申报企业上一年产量不'});
  S('s37',{t:'China’s Solar PV Manufacturing Faces Demand, Pricing Reset In 2025',p:'TaiyangNews',d:'2025-12-18',u:'https://taiyangnews.info/markets/china-solar-pv-manufacturing-faces-demand-pricing-reset-in-2025',k:'媒体',sum:'2025 年前 10 个月中国多晶硅产量'});
  S('s38',{t:'无锡帝科电子材料股份有限公司2025年半年度报告全文',p:'深圳证券交易所',d:'2025-08',u:'https://disc.static.szse.cn/disc/disk03/finalpage/2025-08-28/4d75aa26-e846-46b4-9a49-b170380e46a3.PDF',k:'官方',sum:'帝科股份称其用于 HJT 电池的低温银包铜浆料持续大规模出货，并与头部客户在 TOPCon 上率先量产高铜浆料（自述）。'});
  S('s39',{t:'JinkoSolar Breaks World Record Again with 27.79% TOPCon Cell Efficiency',p:'JinkoSolar',d:'2025-11-21',u:'https://www.jinkosolar.com/en/site/newsdetail/2787',k:'官方',sum:'晶科能源 N 型 TOPCon 电池效率达 27.79%，称创世界纪录（自述）'});
  S('s40',{t:'Manufacturing | First Solar',p:'First Solar',d:'',u:'https://www.firstsolar.com/en-AU/Technology/Manufacturing',k:'官方',sum:'First Solar 称其美国五座工厂全部投产后合计年产能约 14 GW；路易斯安那新厂预计 2025 年四季度投产（'});
  S('s41',{t:'LONGi’s efficiency world records since 2021',p:'LONGi',d:'',u:'https://eu-files.longi.com/api/public/dl/2SbXr9Hn?inline=true',k:'官方',sum:'隆基 HIBC 电池效率达到 28.13%，称创世界纪录（自述）'});
  S('s42',{t:'Trends in PV Applications 2025',p:'IEA-PVPS',d:'2025-10-14',u:'https://iea-pvps.org/trends_reports/trends-2025/',k:'机构',sum:'2024 年全球新增光伏装机（IEA-PVPS）'});
  S('s43',{t:'2025年可再生能源并网运行情况',p:'国家能源局',d:'2026-02-12',u:'https://www.nea.gov.cn/20260212/742b8c6a078347b0b39de676c05c5d58/c.html',k:'机构',sum:'2025 年中国新增光伏装机，同比增长 14%（国家能源局）'});
  S('s44',{t:'2025年我国光伏产业对外贸易形势分析',p:'中国机电产品进出口商会',d:'2026-05-06',u:'https://www.cccme.org.cn/model5-1/news/details.aspx?id=B31FE14D32F9104E20D30B61AB70D332&classid=3AFFFDC5D50285DC&xgid=F868932F64EB7AAF',k:'机构',sum:'2025 年中国光伏产品出口总额，同比下降 8%'});
  S('s45',{t:'Encapsulation: The Seal Of Module’s Longevity',p:'TaiyangNews',d:'2024-12-13',u:'https://taiyangnews.info/technology/hangzhou-first-topcon-hjt-encapsulant-poe-reliability',k:'媒体',sum:'福斯特在中国、泰国、越南有 6 个生产基地，封装胶膜年产能超过 380GW，背板年产能 50GW。'});
  S('s46',{t:'关于2025年度“提质增效重回报”行动方案的评估报告暨2026年度行动方案的公告',p:'巨潮资讯网（福斯特公告）',d:'2026-04-28',u:'https://static.cninfo.com.cn/finalpage/2026-04-28/1225198857.PDF',k:'官方',sum:'福斯特 2025 年光伏胶膜出货约 28.10 亿平方米，与上年基本持平；海外总产能 6 亿平方米，海外销售占比升至 2'});
  S('s47',{t:'2025 上海海优威新材料股份有限公司（进军西部，海优威西南落子四川）',p:'海优新材官网',d:'2024-12-03',u:'https://www.hiuv.com/CompanyNews/info.aspx?itemid=695',k:'官方',sum:'海优新材拟投资约 2.5 亿元建西南生产基地，建成后形成约 8,000 万平方米胶膜年产能（自述）。'});
  S('s48',{t:'光伏封装材料-产品中心-江苏斯威克新材料股份有限公司',p:'斯威克官网',d:'',u:'https://www.sveck.com.cn/products_list/5.html',k:'官方',sum:'斯威克的 PO II 共挤胶膜由 PO 和 EVA 树脂共挤而成，是 EVA/PO/EVA 三层结构，面向双面电池（自述'});
  S('s49',{t:'Day 2: TaiyangNews High Efficiency Solar Technologies 2024 Conference',p:'TaiyangNews',d:'2024-12-10',u:'https://taiyangnews.info/technology/taiyangnews-high-efficiency-solar-technologies-day-2-summary',k:'媒体',sum:'宇邦新材（YourBuddy）海外市场经理在行业会议上建议，用直径 0.18mm 和 0.20mm 的低温合金超细焊带（'});
  S('s50',{t:'同享科技拟定增募资不超3亿元 加码布局光伏焊带主业',p:'经济观察报',d:'2024-03-12',u:'http://www.eeo.com.cn/2024/0312/643607.shtml',k:'媒体',sum:'同享科技年产 3 万吨光伏焊带项目建设期 48 个月，2024 年 1 月开工，预计 2027 年底建成；2023 年其'});
  S('s51',{t:'LAPLACE’s LPCVD Tool For TOPCon Solar Cells',p:'TaiyangNews',d:'2025-10-27',u:'https://taiyangnews.info/technology/laplaces-lpcvd-tool-for-topcon-solar-cells',k:'媒体',sum:'拉普拉斯 TOPCon 用 LPCVD 设备的隧穿氧化层典型厚度 1.6–2nm，多晶硅层 110–150nm；M10 '});
  S('s52',{t:'Low Pressure Chemical Vapor Deposition – LAPLACE Renewable Energy Technology Co., Ltd.',p:'拉普拉斯官网',d:'',u:'https://www.laplace-tech.com/product/product-lpcvd/',k:'官方',sum:'拉普拉斯 LPCVD 片内与片间膜厚均匀性 ≤3%，批次间 ≤3%（自述）。'});
  S('s53',{t:'Leadmicro’s 5th-Generation PECVD Platform For High-Throughput',p:'TaiyangNews',d:'2025-10-31',u:'https://taiyangnews.info/technology/leadmicros-5th-generation-pecvd-platform-for-high-throughput',k:'媒体',sum:'微导纳米第五代 PECVD 平台在 M10 硅片上产能 6,500–7,100 片/小时，视配置而定（自述）。'});
  S('s54',{t:'深圳市捷佳伟创新能源装备股份有限公司 2026 年半年度报告全文',p:'巨潮资讯网（捷佳伟创定期报告）',d:'2026-08',u:'http://static.cninfo.com.cn/finalpage/2026-08-28/1225519072.PDF',k:'官方',sum:'捷佳伟创的真空设备包括管式扩散炉、氧化退火炉、PECVD、LPCVD、板式 PECVD 等（自述）。'});
  S('s55',{t:'Poly Thickness & Edge Passivation For TOPCon Cells',p:'TaiyangNews',d:'2025-10-17',u:'https://taiyangnews.info/technology/poly-thickness-edge-passivation-for-topcon-cells',k:'媒体',sum:'研究称 TOPCon 背面用局部 poly finger，有潜力把电池效率绝对值提高 0.1–0.2 个百分点，双面率可'});
  S('s56',{t:'ITRPV 2026: Solar industry maintains historic learning curve despite market turbulence',p:'PV-Tech',d:'2026-06-25',u:'https://www.pv-tech.org/itrpv-2026-solar-industry-maintains-historic-learning-curve-despite-market-turbulence/',k:'媒体',sum:'据 ITRPV 2026，2025 年 TOPCon 双面电池片级银耗约 10mg/W（M10 与 G12 平均）。'});
  S('s57',{t:'Precision Meets Speed: Linton’s QP950 Series Wafer Slicer',p:'TaiyangNews',d:'2025-04-22',u:'https://taiyangnews.info/technology/linton-wafer-slicer-ultra-thin-wire',k:'媒体',sum:'连城数控 QP950 系列切片机可切 M10、G12 及半片，硅棒长度最长 950mm，配 16–18μm 超细金刚线（'});
  S('s58',{t:'青岛高测科技股份有限公司 金刚线晶硅切片机（GC-800XC）',p:'高测股份官网',d:'',u:'https://www.gaoce.cc/products_details/jin-gang-xian-jing-gui-qie-pian-ji.html',k:'官方',sum:'高测股份 GC-800XC 金刚线切片机可稳定切割 18 微米及以下线径（自述）。'});
  F('pv_module','glass','信义光能称 2.0 毫米光伏玻璃在市场份额上已超过 3.2 毫米，成为主流产品（自述）。','s1');
  U('pv_module','glass','信义光能','中国','光伏玻璃','A',['s1']);
  F('pv_module','glass','信义光能截至 2025 年 6 月 30 日光伏玻璃日熔量 23,200 吨/日，与 2024 年底持平；2025 年 7 月选择性暂停了 1,800 吨/日的产线（自述）。','s2');
  ST('pv_module','23,200 吨/日','信义光能光伏玻璃日熔量（2025-06-30，自述）','s2');
  F('pv_module','frame','鑫铂股份 2024 年 6 月公告拟签协议，投资 3.2 亿元在天长建设年产约 15 万吨光伏铝边框项目（自述）。','s3');
  U('pv_module','frame','鑫铂股份','中国','光伏铝边框','A',['s3']);
  F('pv_module','frame','永臻股份越南北江基地边框产能 18 万吨；滁州规划 18 万吨、芜湖规划 36 万吨（自述）。','s4');
  U('pv_module','frame','永臻股份','中国','光伏铝边框','A',['s4']);
  F('pv_module','cell','晶科能源 Tiger Neo 3.0 组件正面效率 24.8%，最大功率 670W（自述）。','s5');
  TL('2026-05','order','晶科能源 Tiger Neo 3.0 获韩国 500MW 订单（自述）','s5');
  F('pv_module','backsheet','CPIA 路线图称，2024 年双面组件市场占比已提升至 77.6%。','s6');
  ST('pv_module','77.6%','2024 年双面组件市场占比（CPIA）','s6');
  F('pv_module','jbox','快可电子接线盒额定电流可达 30A 及以上，适配 182/210 毫米组件；铜片做了不等分设计，让三只二极管壳温均衡（自述）。','s7');
  U('pv_module','jbox','快可电子','中国','光伏接线盒','A',['s7']);
  F('pv_module','sealant','回天新材 2024 年 11 月底新增 4.4 万吨/年产线，光伏单组分有机硅密封胶产能达约 18 万吨/年（自述）。','s8');
  U('pv_module','sealant','回天新材','中国','光伏有机硅密封胶','A',['s8']);
  F('pv_module','sealant','硅宝科技有 9 个生产基地，胶粘剂产能 37 万吨/年（自述）。','s9');
  U('pv_module','sealant','硅宝科技','中国','有机硅密封胶','A',['s9']);
  F('pv_wafer','polysilicon','瓦克化工 2024 财年销售额约 57 亿欧元；其多晶硅业务部门为半导体及光伏产业提供超纯多晶硅（自述）。','s10');
  U('pv_wafer','polysilicon','瓦克化工','德国','超纯多晶硅','A',['s10']);
  F('pv_cell','wafer','主流硅片厚度以 150μm 和 130μm 为主，也有企业推出异质结专用 110μm 超薄硅片。','s11');
  F('pv_cell','emitter','帝尔激光称中标头部客户 SE 一次掺杂激光设备，对应约 20GW TOPCon 产能（自述）。','s12');
  TL('2023-01','order','帝尔激光中标约 20GW TOPCon 产能的 SE 激光掺杂设备（自述）','s12');
  U('pv_cell','emitter','帝尔激光','中国','SE 激光掺杂设备','A',['s12']);
  F('pv_cell','arc','微导纳米“夸父”批量式 ALD 可实现 1–10 纳米原子层级膜厚控制，用于 PERC、TOPCon、XBC、HJT 钝化（自述）。','s13');
  U('pv_cell','arc','微导纳米','中国','ALD 镀膜设备','A',['s13']);
  F('pv_cell','arc','微导纳米“后羿”板式 ALD 可沉积致密的 SnOx、AlOx 薄膜，面向钙钛矿与叠层电池（自述）。','s14');
  F('pv_cell','finger','研究称约四分之一的 TOPCon 电池采用 LECO（激光增强接触）工艺；这类电池在 400°C 高温叠加反向偏压后，接触电阻从 4.8 Ω 升到 320 Ω。','s15');
  F('pv_cell','busbar','0BB（无主栅）技术去掉电池表面的印刷主栅，改用密集焊丝、导电胶或 SmartWire 类互联来收集电流。','s16');
  F('pv_cell','busbar','隆基白皮书称 0BB 互联缩短横向电流路径、降低串联电阻，电池银耗降低 30%（自述）。','s17');
  F('pv_wafer','polysilicon','协鑫科技称其颗粒硅总产能 48 万吨/年，2025 年全年平均现金制造成本 25.12 元/千克（含研发），电耗比西门子法低 75% 以上（自述）。','s18');
  U('pv_wafer','polysilicon','协鑫科技','中国','FBR 颗粒硅','A',['s18']);
  F('pv_wafer','ingot','隆基 2024 年发布泰睿硅片，新拉晶工艺把晶棒头尾电阻率比值从 3 倍缩小到 1.5 倍以内（自述）。','s19');
  TL('2024-03','tech','隆基发布泰睿硅片，晶棒头尾电阻率比值缩小到 1.5 倍以内（自述）','s19');
  U('pv_wafer','wafer','隆基绿能','中国','单晶硅片与组件','A',['s19']);
  F('pv_wafer','ingot','晶盛机电的光伏装备包括单晶硅生长炉，以及环线截断机、环形金刚线开方机、金刚线切片机等晶体加工设备（自述）。','s20');
  U('pv_wafer','ingot','晶盛机电','中国','单晶炉与晶体加工设备','A',['s20']);
  F('pv_wafer','crucible','直拉单晶用的石英坩埚由外、中、内三层壁组成，内层对高纯石英砂的要求最严。','s21');
  F('pv_wafer','hotzone','金博股份称 2024 年已完成碳/碳复合材料热场部件的产能扩建（自述）。','s22');
  U('pv_wafer','hotzone','金博股份','中国','碳/碳复合材料热场部件','A',['s22']);
  F('pv_wafer','wire','高测股份称 2025 年上半年冷拉钨丝母线产能扩到 400 万千米/月，已批量供应 24、22、21 微米钨丝金刚线，并推出 18 微米线型（自述）。','s23');
  U('pv_wafer','wire','高测股份','中国','钨丝金刚线与切片设备','A',['s23']);
  F('pv_wafer','wafer','隆基泰睿硅片有 182.2×183.75 毫米和 182.2×191.6 毫米两种矩形规格，可用于 HBC、TBC、HJT、TOPCon 等电池（自述）。','s24');
  F('pv_wafer','wafer','TCL 中环称其 X1 系列硅片适用于 TOPCon、HJT 和 xBC 电池（自述）。','s25');
  U('pv_wafer','wafer','TCL 中环','中国','单晶硅片','A',['s25']);
  F('pv_paste','silver','同和（DOWA）称其纳米银粉有干式和湿式（浆料）两种形态，业绩位居行业首位（自述）。','s26');
  U('pv_paste','silver','DOWA','日本','银粉','A',['s26']);
  F('pv_paste','silver','行业文章称银粉是光伏银浆成本的决定因素，约占原材料成本的 98%。','s27');
  F('pv_paste','frit','帝科股份称 N 型 TOPCon 全套导电银浆占其光伏导电银浆销量的 89.10%，并在加速超细线印刷工艺的规模量产（自述）。','s28');
  U('pv_paste','frit','帝科股份','中国','光伏导电银浆','A',['s28']);
  F('pv_paste','vehicle','聚和材料称其浆料针对高方阻硼扩、选择性发射极做了优化，超细线印刷可减少遮光损失和银浆用量（自述）。','s29');
  U('pv_paste','vehicle','聚和材料','中国','光伏导电银浆','A',['s29']);
  F('pv_paste','copper','聚和材料半年报称已推出银含量不高于 30% 的银包铜浆料和纯铜浆，并在“种子层+铜浆”技术上取得突破，攻克铜的高温氧化难题（自述）。','s30');
  F('pv_paste','screen','迈为股份年报称丝网印刷是电池片生产的核心工序，直接决定电池片的产量、碎片率和光电转换效率（自述）。','s31');
  F('pv_paste','printer','迈为股份称自己是全球太阳能电池丝网印刷设备和 HJT 整线设备的领军企业，国内增量市场份额连续多年居首（自述）。','s32');
  U('pv_paste','printer','迈为股份','中国','丝网印刷设备与 HJT 整线','A',['s32']);
  F('pv_paste','printer','迈为股份称其激光、PECVD、PVD、印刷、分选测试等设备可用于 BC 电池，并计划推出 HJT 钙钛矿叠层电池中试整线（自述）。','s33');
  F('pv_paste','firing','帝尔激光年报介绍其 TOPCon 电池激光选择性减薄（TCP）设备，采用自研光学匀化技术和定制高功率激光器；报告期营收增长 25.20%（自述）。','s34');
  U('pv_paste','firing','帝尔激光','中国','电池激光设备','A',['s34']);
  TL('2024-05','price','中国多晶硅价格从 2023 年 2 月的 235 元/千克跌到 2024 年 5 月的 32 元/千克','s35');
  TL('2024-10','maker','大全能源宣布削减多晶硅产能计划','s35');
  TL('2024-11-15','policy','《光伏制造行业规范条件（2024 年本）》开始实施：新建和改扩建光伏制造项目最低资本金比例 30%，申报企业上一年产量不低于产能的 50%','s36');
  ST('pv_wafer','48 万吨/年','协鑫科技颗粒硅总产能；颗粒硅全球市占率 90% 以上（自述）','s18');
  ST('pv_wafer','约 111.3 万吨','2025 年前 10 个月中国多晶硅产量','s37');
  F('pv_paste','copper','帝科股份称其用于 HJT 电池的低温银包铜浆料持续大规模出货，并与头部客户在 TOPCon 上率先量产高铜浆料（自述）。','s38');
  TL('2025-11','tech','晶科能源 N 型 TOPCon 电池效率达 27.79%，称创世界纪录（自述）','s39');
  U('pv_module','cell','晶科能源','中国','TOPCon 电池与组件','A',['s39']);
  F('pv_module','frame','First Solar 称其美国五座工厂全部投产后合计年产能约 14 GW；路易斯安那新厂预计 2025 年四季度投产（自述）。','s40');
  U('pv_module','glass','First Solar','美国','碲化镉薄膜组件','A',['s40']);
  TL('2026-04','tech','隆基 HIBC 电池效率达到 28.13%，称创世界纪录（自述）','s41');
  ST('pv_module','553–601 GW','2024 年全球新增光伏装机（IEA-PVPS）','s42');
  ST('pv_module','66 GW','2024 年欧盟新增光伏装机（IEA-PVPS）','s42');
  ST('pv_module','3.17 亿千瓦','2025 年中国新增光伏装机，同比增长 14%（国家能源局）','s43');
  ST('pv_module','294.5 亿美元','2025 年中国光伏产品出口总额，同比下降 8%','s44');
  ST('pv_wafer','134 万吨','2025 年中国多晶硅产量','s44');
  F('pv_module','eva','福斯特在中国、泰国、越南有 6 个生产基地，封装胶膜年产能超过 380GW，背板年产能 50GW。','s45');
  U('pv_module','eva','福斯特','中国','光伏封装胶膜与背板','A',['s45']);
  F('pv_module','eva','福斯特 2025 年光伏胶膜出货约 28.10 亿平方米，与上年基本持平；海外总产能 6 亿平方米，海外销售占比升至 26.90%（自述）。','s46');
  ST('pv_module','约 50%','福斯特全球光伏胶膜市占率（自述）','s46');
  F('pv_module','eva','海优新材拟投资约 2.5 亿元建西南生产基地，建成后形成约 8,000 万平方米胶膜年产能（自述）。','s47');
  TL('2024-12','maker','海优新材公布西南胶膜基地计划，规划年产能约 8,000 万平方米（自述）','s47');
  U('pv_module','eva','海优新材','中国','光伏封装胶膜','A',['s47']);
  F('pv_module','eva','斯威克的 PO II 共挤胶膜由 PO 和 EVA 树脂共挤而成，是 EVA/PO/EVA 三层结构，面向双面电池（自述）。','s48');
  U('pv_module','eva','斯威克','中国','光伏封装胶膜','A',['s48']);
  F('pv_module','ribbon','宇邦新材（YourBuddy）海外市场经理在行业会议上建议，用直径 0.18mm 和 0.20mm 的低温合金超细焊带（自述）。','s49');
  U('pv_module','ribbon','宇邦新材','中国','光伏焊带','A',['s49']);
  F('pv_module','ribbon','同享科技年产 3 万吨光伏焊带项目建设期 48 个月，2024 年 1 月开工，预计 2027 年底建成；2023 年其光伏焊带均价约 8.22 万元/吨。','s50');
  U('pv_module','ribbon','同享科技','中国','光伏焊带','A',['s50']);
  F('pv_cell','tunnel','拉普拉斯 TOPCon 用 LPCVD 设备的隧穿氧化层典型厚度 1.6–2nm，多晶硅层 110–150nm；M10 硅片产能最高 8,600 片/小时（自述）。','s51');
  U('pv_cell','tunnel','拉普拉斯','中国','LPCVD 设备','A',['s51']);
  F('pv_cell','tunnel','拉普拉斯 LPCVD 片内与片间膜厚均匀性 ≤3%，批次间 ≤3%（自述）。','s52');
  F('pv_cell','tunnel','微导纳米第五代 PECVD 平台在 M10 硅片上产能 6,500–7,100 片/小时，视配置而定（自述）。','s53');
  ST('pv_cell','55%','TOPCon 产能中用 PECVD 做钝化的占比（TaiyangNews）','s53');
  U('pv_cell','tunnel','微导纳米','中国','PECVD 设备','A',['s53']);
  F('pv_cell','tunnel','捷佳伟创的真空设备包括管式扩散炉、氧化退火炉、PECVD、LPCVD、板式 PECVD 等（自述）。','s54');
  U('pv_cell','tunnel','捷佳伟创','中国','PECVD/LPCVD 设备','A',['s54']);
  F('pv_cell','rear','研究称 TOPCon 背面用局部 poly finger，有潜力把电池效率绝对值提高 0.1–0.2 个百分点，双面率可从 80% 升到 85%。','s55');
  F('pv_cell','rear','据 ITRPV 2026，2025 年 TOPCon 双面电池片级银耗约 10mg/W（M10 与 G12 平均）。','s56');
  ST('pv_cell','约 10 mg/W','2025 年 TOPCon 双面电池银耗（ITRPV）','s56');
  ST('pv_module','约 1,460 GWp','2025 年底组件制造产能（ITRPV）','s56');
  F('pv_cell','rear','帝科股份 2024 年报研发项目列有“开发 TOPCon 背面超低固含量银浆”，进展为中试（自述）。','s28');
  U('pv_cell','rear','帝科股份','中国','光伏银浆','A',['s28']);
  F('pv_cell','rear','聚和材料的浆料包括 TOPCon 电池 LECO 烧结银浆、密栅窄线宽背面细栅银浆和 P+ 型 Poly 接触银浆（自述）。','s30');
  U('pv_cell','rear','聚和材料','中国','光伏银浆','A',['s30']);
  F('pv_wafer','slicer','连城数控 QP950 系列切片机可切 M10、G12 及半片，硅棒长度最长 950mm，配 16–18μm 超细金刚线（自述）。','s57');
  U('pv_wafer','slicer','连城数控','中国','多线切片机','A',['s57']);
  F('pv_wafer','slicer','高测股份 GC-800XC 金刚线切片机可稳定切割 18 微米及以下线径（自述）。','s58');
  U('pv_wafer','slicer','高测股份','中国','金刚线切片机','A',['s58']);
  F('pv_wafer','slicer','高测股份称持续升级 GC-800X 系列金刚线切片机，已实现海外设备整线交付（自述）。','s23');
  })(T._api);

  TIMELINE.sort((a,b)=>a[0]<b[0]?-1:1);
  delete T._api;
})();
