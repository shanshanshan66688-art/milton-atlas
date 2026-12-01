/* 课题：海上风电机组。骨架在前，核对后的数据由 OFFWIND_DATA 段填入。 */
(function(){
  const SRC={};
  const part=(id,name,en,qty,blurb,chain,take,drill)=>({id,name,en,qty,blurb,facts:[],chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup:[],rep:[],take,drill});
  const LEVELS={
   ow_unit:{name:'整机',en:'Offshore wind turbine',scale:'示意模型，单桩式海上风电机组，海面以半透明薄板表示，通用造型',view:[.7,.35,.7],
    intro:'海上风机把一台巨型风机立在海里：三支上百米长的叶片带动轮毂，机舱里把转动变成电，塔筒和单桩把它固定在海床上，海缆把电送到海上升压站，再送上岸。机组越做越大，单机容量和叶片长度不断刷新纪录，同时也面对成本上涨、安装船紧缺和政策变化。',
    stats:[],
    parts:[
     part('blade','叶片','Blades','3 支','玻璃纤维或碳纤维复合材料做的细长叶片，决定扫风面积。',['玻纤、碳纤维、树脂、芯材','模具铺层、真空灌注','整机装配'],'叶片越长扫风面积越大，但重量、运输和疲劳也越难。往下看叶片。','ow_blade'),
     part('hub','轮毂与导流罩','Hub & spinner','1 套','连接三支叶片的铸铁轮毂，里面装着变桨系统，外面罩着导流罩。',['球墨铸铁','大型铸件、机加工','整机装配'],'大型铸件是风机供应链里的重要一环。'),
     part('nacelle','机舱','Nacelle','1 个','塔顶的大舱室，装着主轴、齿轮箱、发电机、变流器等。',['铸件、轴承、齿轮箱、电机','总装','吊装'],'技术路线主要分直驱、中速和高速齿轮箱三类。往下看机舱。','ow_nacelle'),
     part('tower','塔筒','Tower','若干段','几段钢制圆筒用法兰连接起来，把机舱举到上百米高。',['中厚钢板','卷板、焊接、防腐','运输吊装'],'塔筒和基础是海上风电里用钢最多的部分。'),
     part('tp','过渡段','Transition piece','1 段','塔筒和单桩之间的连接段，带工作平台和爬梯，有些设计把它和单桩合为一体。',['钢板','焊接、涂装','海上安装'],'取消过渡段的一体化单桩是一个降本方向。'),
     part('monopile','单桩基础','Monopile','1 根','直径很大的钢管桩，打入海床几十米深，是最常见的海上风电基础形式。',['超厚钢板','卷制、焊接','打桩船安装'],'水深变大后还会用导管架或漂浮式基础。'),
     part('scour','冲刷防护','Scour protection','1 圈','桩周围抛下的石块层，防止海流把桩基周围的泥沙掏空。',['石料','抛石船','海上施工'],'常规但不可省的工序。'),
     part('cable','阵列海缆','Array cable','若干','把一台台风机串起来的中压海缆，从 J 型管进到风机里。',['铜或铝、绝缘料、钢丝铠装','绞制、挤包、铠装','敷缆船铺设'],'阵列海缆电压等级在升高，送出海缆走向高压直流。'),
     part('osp','海上升压站','Offshore substation','1 座','把各台风机的电汇集起来升压，再通过送出海缆送上岸。',['变压器、开关设备、钢结构','集成建造','海上安装'],'离岸越远，越倾向用柔性直流送出。')]},

   ow_nacelle:{name:'机舱',en:'Nacelle',scale:'示意模型，中速齿轮箱路线的机舱内部，机舱罩向上拆开，通用造型',view:[.65,.35,.75],
    intro:'机舱是风机的动力舱。叶片的转速很慢，齿轮箱把它提上去，发电机再把机械能变成电，变流器把电整理成电网要的样子，变压器再升压送下塔。海上机组为了少维护、少故障，越来越多用中速齿轮箱或直驱路线。',
    stats:[],
    parts:[
     part('bedplate','铸造底座','Bedplate','1 个','承托整套传动链的大型铸件，下面接偏航轴承。',['球墨铸铁','大型铸件、机加工','机舱总装'],'底座和轮毂是风机里最大的两类铸件。'),
     part('mainshaft','主轴与轴承座','Main shaft','1 套','连接轮毂和齿轮箱的粗轴，由主轴承支撑。',['合金钢锻件','锻造、热处理、机加工','机舱总装'],'主轴承承受整个风轮的重量和弯矩。往下看主轴承与齿轮箱。','ow_drive'),
     part('gearbox','齿轮箱','Gearbox','1 台','把叶片的慢转速提高到发电机需要的转速。',['齿轮钢、轴承、箱体铸件','渗碳淬火、磨齿','机舱总装'],'齿轮箱故障是陆上风机历史上的痛点，海上更强调可靠性。'),
     part('generator','发电机','Generator','1 台','永磁同步发电机，把转动变成电能。',['硅钢、钕铁硼磁钢、铜线','叠片、嵌线','机舱总装'],'永磁路线离不开稀土磁材。'),
     part('converter','变流器','Converter','1 套','把发电机发出的电整流再逆变，变成和电网同频同相的交流电。',['IGBT 功率模块、电容、控制板','柜体集成','机舱总装'],'也承担低电压穿越、构网等电网支撑功能。'),
     part('transformer','机舱变压器','Nacelle transformer','1 台','把低压电升到阵列海缆的中压等级。',['硅钢、铜、绝缘材料','绕制、装配','机舱总装'],'海上用的多是干式或环保液体绝缘变压器。'),
     part('yaw','偏航系统','Yaw system','1 套','大齿圈轴承和一圈偏航电机，让机舱对准风向。',['大型轴承、减速电机','机加工、装配','机舱总装'],'偏航和变桨轴承是风电轴承里用量最大的品类。'),
     part('cooling','冷却系统','Cooling system','1 套','给齿轮箱、发电机和变流器散热的水冷和风冷设备。',['换热器、泵、风扇','集成','机舱总装'],'海上高盐雾环境对散热和密封要求更高。'),
     part('crane','机舱吊机','Service crane','1 台','运维时吊装零件用的小吊机。',['钢结构、电机','装配','运维'],'海上运维成本高，舱内能自己吊装很重要。'),
     part('cover','机舱罩','Nacelle cover','1 个','玻璃钢外壳，挡风挡雨防盐雾，顶上装风速风向仪。',['玻璃钢','模压成型','机舱总装'],'外观件，也承担防护功能。')]},

   ow_drive:{name:'主轴承与齿轮箱',en:'Main bearing & gearbox',scale:'示意模型，主轴承与行星齿轮箱剖开，各零件分开，通用造型',view:[.6,.3,.8],
    intro:'风机最难做的零件之一是主轴承和齿轮箱。主轴承要在海上连续转二十多年，承受巨大的风载；齿轮箱用一级或几级行星齿轮把转速提上去，齿面和轴承稍有损伤就要出海大修。大兆瓦主轴承过去依赖欧洲厂商，近年中国厂商在国产替代。',
    stats:[],
    parts:[
     part('mainbearing','主轴承','Main bearing','1–2 套','直径数米的双列圆锥滚子轴承，支撑整个风轮。',['轴承钢锻件','锻造、热处理、磨削','传动链装配'],'大兆瓦主轴承是风电供应链国产替代的焦点。'),
     part('housing','齿轮箱箱体','Gearbox housing','1 个','包住齿轮的铸铁箱体，也是受力结构。',['球墨铸铁','铸造、机加工','齿轮箱装配'],'常规件。'),
     part('ring','内齿圈','Ring gear','1–2 个','行星级的外圈，内侧有齿。',['齿轮钢锻件','滚齿、热处理、磨齿','齿轮箱装配'],'大尺寸内齿圈的热处理变形控制是难点。'),
     part('planet','行星轮','Planet gears','多只','围着太阳轮转的几只齿轮，分担载荷。',['齿轮钢','渗碳淬火、磨齿','齿轮箱装配'],'行星轮数量越多，单个齿轮受力越小。'),
     part('sun','太阳轮','Sun gear','1 只','行星级中心的小齿轮，转速最高。',['齿轮钢','渗碳淬火、磨齿','齿轮箱装配'],'受力循环次数最多的齿轮之一。'),
     part('carrier','行星架','Planet carrier','1 个','托住行星轮的框架，把风轮的扭矩传进齿轮箱。',['球墨铸铁或锻钢','铸造、机加工','齿轮箱装配'],'常规件。'),
     part('journal','滑动轴承','Journal bearing','多只','用油膜代替滚动体支撑行星轮，承载能力更大、体积更小。',['轴承合金、钢背','精密加工','齿轮箱装配'],'行星轮滑动轴承是近年大兆瓦齿轮箱提升扭矩密度的关键。'),
     part('coupling','联轴器与输出轴','Coupling','1 套','把齿轮箱输出连到发电机。',['钢、复合材料','机加工','传动链装配'],'中速路线常把齿轮箱和发电机直接集成在一起。'),
     part('lube','润滑系统','Lubrication','1 套','油泵、过滤器和油冷器，保证齿面和轴承始终有干净的油。',['泵、滤器、换热器','集成','齿轮箱装配'],'油液监测是预测性维护的重要数据来源。')]},

   ow_blade:{name:'叶片',en:'Blade',scale:'示意模型，叶片截面与叶根放大，各层分开，通用造型',view:[.6,.35,.75],
    intro:'一支海上风机叶片有一百多米长，却是一个空心的复合材料壳：上下两片气动外壳，中间靠主梁帽和剪切腹板撑起来，叶根用一圈预埋螺栓接到变桨轴承上。叶片越长，主梁帽越要用碳纤维拉挤板来减重增刚。',
    stats:[],
    parts:[
     part('shell','气动外壳','Aerodynamic shell','上下 2 片','玻纤夹芯结构的外壳，决定叶片翼型。',['玻璃纤维织物、树脂','模具铺层、真空灌注','合模粘接'],'叶片模具巨大，产能和模具数量直接相关。'),
     part('sparcap','主梁帽','Spar cap','上下 2 条','沿叶片长度方向的主承力条，用玻纤或碳纤维拉挤板叠成。',['碳纤维、玻璃纤维、树脂','拉挤成型','叶片铺层'],'大型叶片用碳纤维拉挤主梁是主流方向。'),
     part('web','剪切腹板','Shear web','1–3 片','连接上下主梁帽的竖板，像工字梁的腹板。',['玻纤、芯材','灌注成型','合模粘接'],'常规件。'),
     part('core','夹芯材料','Core material','若干','夹在玻纤层之间的轻质芯材，提高刚度、减轻重量。',['巴沙木、PET 泡沫、PVC 泡沫','切割、开槽','叶片铺层'],'巴沙木供应曾经紧张，PET 泡沫在替代。'),
     part('root','叶根与预埋螺栓','Blade root','1 圈','叶根加厚的圆环，一圈预埋螺栓套连接变桨轴承。',['玻纤、钢制螺栓套','预埋灌注','叶片装配'],'叶根是载荷最集中的地方之一。'),
     part('pitchbrg','变桨轴承','Pitch bearing','每支 1 套','让叶片绕自身轴线转动、调整迎风角度的大轴承。',['轴承钢锻件','锻造、热处理、磨削','轮毂装配'],'变桨轴承尺寸随叶片变长不断变大。'),
     part('lep','前缘保护','Leading edge protection','1 条','叶片前缘的耐磨涂层或护套，挡住雨滴和盐粒的高速冲蚀。',['聚氨酯涂料、护套','喷涂、粘贴','运维'],'叶尖线速度很高，前缘侵蚀是海上运维的常见问题。'),
     part('lightning','防雷系统','Lightning protection','1 套','叶尖和叶身的接闪器，加上贯穿叶片的引下线，把雷电导入大地。',['铜、铝导体','装配','叶片装配'],'碳纤维导电，碳主梁叶片的防雷设计更复杂。')]}

  };
  const ORDER=['ow_unit','ow_nacelle','ow_drive','ow_blade'];
  const TIMELINE=[];
  TOPICS.offwind={id:'offwind',name:'海上风电机组',en:'Offshore wind turbine',root:'ow_unit',
    main:{ow_unit:'ow_nacelle',ow_nacelle:'ow_drive'},
    tl:{maker:'整机厂',order:'订单与项目',supply:'供应链',policy:'政策与市场',tech:'技术'},tlTitle:'海上风电的大型化',tlSpan:'2023–2026',SRC,LEVELS,ORDER,TIMELINE};

  const T=TOPICS.offwind;
  const P=(lv,id)=>LEVELS[lv].parts.find(p=>p.id===id);
  T._api={
    src:(id,o)=>{SRC[id]=o;},
    fact:(lv,id,text,s)=>{const p=P(lv,id);p.facts.push([text,s]);[].concat(s).forEach(x=>{if(!p.rep.includes(x))p.rep.push(x);});},
    sup:(lv,id,co,region,role,conf,s)=>{const p=P(lv,id);p.sup.push([co,region,role,conf,s]);s.forEach(x=>{if(!p.rep.includes(x))p.rep.push(x);});},
    stat:(lv,v,label,s)=>LEVELS[lv].stats.push([v,label,s]),
    tl:(d,k,text,s)=>TIMELINE.push([d,k,text,s])
  };
    (function(a){const S=a.src,F=a.fact,U=a.sup,ST=a.stat,TL=a.tl;
  S('w1',{t:'GWEC’s Global Offshore Wind Report',p:'GWEC',d:'',u:'https://www.gwec.net/reports/globaloffshorewindreport',k:'机构',sum:'2025 年底全球海上风电累计装机（GWEC）'});
  S('w2',{t:'GWEC Report: Fast-Track Offshore Wind To Help Prevent Future Energy Crises',p:'GWEC',d:'2026-06-09',u:'https://www.gwec.net/news/gwec-report-fast-track-offshore-wind-to-help-prevent-future-energy-crises',k:'机构',sum:'GWEC 预测的海上风电新增容量（2026-06 报告，预测）'});
  S('w3',{t:'2025年可再生能源并网运行情况',p:'国家能源局',d:'2026-02-12',u:'https://www.nea.gov.cn/20260212/742b8c6a078347b0b39de676c05c5d58/c.html',k:'机构',sum:'2025 年中国海上风电新增并网（国家能源局）'});
  S('w4',{t:'国家能源局新闻发布会文字实录',p:'国家能源局',d:'2026-10-30',u:'https://www.nea.gov.cn/20261030/dd2b15f04b92441aa59f839a1a3413ba/c.html',k:'机构',sum:'截至 2026 年 9 月底中国海上风电累计并网（国家能源局）'});
  S('w5',{t:'Latest wind energy data for Europe: Autumn 2026 – WindEurope',p:'WindEurope',d:'2026-09-01',u:'https://windeurope.org/data/products/latest-wind-energy-data-for-europe-autumn-2026/',k:'机构',sum:'欧洲海上风电累计装机（WindEurope，2026-09）'});
  S('w6',{t:'Renewable electricity',p:'IEA',d:'',u:'https://www.iea.org/reports/renewables-2025/renewable-electricity',k:'机构',sum:'IEA 预测期内全球海上风电新增装机（预测）'});
  S('w7',{t:'200th Vestas V236-15.0 MW Wind Turbine Installed Offshore',p:'offshoreWIND.biz',d:'2026-09-18',u:'https://www.offshorewind.biz/2026/09/18/200th-vestas-v236-150-mw-wind-turbine-installed-offshore',k:'媒体',sum:'维斯塔斯海上已安装的 V236-15.0 MW 机组达到 200 台'});
  S('w8',{t:'GE to Test 15.5 MW Offshore Wind Turbine Prototype in Norway',p:'offshoreWIND.biz',d:'2024-07-05',u:'https://www.offshorewind.biz/2024/07/05/ge-to-test-15-5-mw-offshore-wind-turbine-prototype-in-norway',k:'媒体',sum:'GE Vernova 计划在挪威 Gulen 安装下一代 15.5 MW Haliade-X 样机，转子直径 250 米'});
  S('w9',{t:'World’s First 26 MW Offshore Wind Turbine Rolls Off Production Line',p:'offshoreWIND.biz',d:'2024-10-14',u:'https://www.offshorewind.biz/2024/10/14/worlds-first-26-mw-offshore-wind-turbine-rolls-off-production-line',k:'媒体',sum:'东方电气在福州下线 26 MW 海上风电机组'});
  S('w10',{t:'Mingyang’s 20 MW Offshore Wind Turbine Stands Complete',p:'offshoreWIND.biz',d:'2024-08-29',u:'https://www.offshorewind.biz/2024/08/29/mingyangs-20-mw-offshore-wind-turbine-stands-complete',k:'媒体',sum:'明阳智能吊装 MySE18.X-20 MW 样机，称是全球单机容量最大的海上风机（自述）'});
  S('w11',{t:'Envision Energy Presents 16.7 MW Offshore Wind Turbine in Germany',p:'offshoreWIND.biz',d:'2026-09-25',u:'https://www.offshorewind.biz/2026/09/25/envision-energy-presents-167-mw-offshore-wind-turbine-in-germany',k:'媒体',sum:'远景能源在汉堡风能展发布 EN-252/16.7 海上机组'});
  S('w12',{t:'上海电气集团股份有限公司2025年年度报告',p:'上海电气',d:'',u:'http://static.cninfo.com.cn/finalpage/2026-03-31/1225052328.PDF',k:'官方',sum:'上海电气称 16MW 海上低频机组已下线，20–25MW 级机组预研有序推进；海神平台 14MW 产品实现批量交付（自述'});
  S('w13',{t:'Goldwind Starts Producing Components for 22 MW, 300-Metre Rotor Offshore Wind Turbine',p:'offshoreWIND.biz',d:'2024-12-31',u:'https://www.offshorewind.biz/2024/12/31/goldwind-starts-producing-components-for-22-mw-offshore-wind-turbine-300-metre-rotor',k:'媒体',sum:'金风科技与三峡集团吊装 16 MW 机组，叶轮直径 252 米'});
  S('w14',{t:'Sif Officially Opens Monopile Mega-Factory, New Facility Already Rolled Out 30 Empire Wind',p:'offshoreWIND.biz',d:'2025-05-15',u:'https://www.offshorewind.biz/2025/05/15/sif-officially-opens-monopile-mega-factory-new-facility-already-rolled-out-30-empire-wind-1-foundations',k:'媒体',sum:'Sif 鹿特丹 Maasvlakte 2 扩建后的单桩工厂开业'});
  S('w15',{t:'Prysmian Lands EUR 5 Billion Cable Job for Projects Offshore Germany',p:'offshoreWIND.biz',d:'2024-02-15',u:'https://www.offshorewind.biz/2024/02/15/prysmian-lands-eur-5-billion-cable-job-for-projects-offshore-germany',k:'媒体',sum:'普睿司曼与 Amprion 敲定三份海缆合同，合计约 50 亿欧元，含约 4,400 公里 ±525 kV 高压直流电缆'});
  S('w16',{t:'RWE Secures Almost 7 GW as UK Awards 8.4 GW in ’Europe’s Biggest Ever Offshore Wind Auctio',p:'offshoreWIND.biz',d:'2026-01-14',u:'https://www.offshorewind.biz/2026/01/14/rwe-secures-almost-7-gw-as-uk-awards-8-4-gw-in-europes-biggest-ever-offshore-wind-auction',k:'媒体',sum:'英国第七轮差价合约（AR7）拍卖创纪录授予 8.4 GW 海上风电'});
  S('w17',{t:'Siemens Gamesa Ships First 115-Metre Blades Produced in Le Havre to Thor Offshore Wind Far',p:'offshoreWIND.biz',d:'2026-05-19',u:'https://www.offshorewind.biz/2026/05/19/siemens-gamesa-ships-first-115-metre-blades-produced-in-le-havre-to-thor-offshore-wind-farm',k:'媒体',sum:'西门子歌美飒从扩建后的勒阿弗尔工厂发出首批 B115 叶片（115 米），供 RWE 的 Thor 海上风电场；Thor'});
  S('w18',{t:'Vestas Unveils Plans for V236-15.0 MW Nacelle Factory in Scotland',p:'offshoreWIND.biz',d:'2026-03-25',u:'https://www.offshorewind.biz/2026/03/25/vestas-unveils-plans-for-v236-15-0-mw-nacelle-factory-in-scotland',k:'媒体',sum:'维斯塔斯计划在苏格兰新建机舱与轮毂组装工厂，配套海上风电项目（预测）。'});
  S('w19',{t:'日月重工股份有限公司2025年年度报告',p:'日月股份',d:'',u:'http://static.cninfo.com.cn/finalpage/2026-04-28/1225217977.PDF',k:'官方',sum:'日月股份 2025 年风电大件（轮毂、底座、主轴、轴承座）生产 25,984 件，同比增长 79.04%，销售 23,5'});
  S('w20',{t:'Siemens Gamesa to Soon Install 21 MW Offshore Wind Turbine Prototype at Danish Test Site —',p:'offshoreWIND.biz',d:'2024-12-10',u:'https://www.offshorewind.biz/2024/12/10/siemens-gamesa-to-soon-install-21-mw-offshore-wind-turbine-prototype-at-danish-test-site-reports',k:'媒体',sum:'2024 年 12 月，西门子歌美飒把一台机舱从丹麦布兰德运往 Østerild 测试中心；媒体称新海上机型输出 21 '});
  S('w21',{t:'Haizea Completes Production of Towers for Dieppe-Le Tréport Offshore Wind Turbines',p:'offshoreWIND.biz',d:'2026-05-06',u:'https://www.offshorewind.biz/2026/05/06/haizea-completes-production-of-towers-for-dieppe-le-treport-offshore-wind-turbines',k:'媒体',sum:'Haizea Wind Group 在毕尔巴鄂工厂完成 62 台西门子歌美飒风机共 186 段塔筒的制造与组装。'});
  S('w22',{t:'天顺风能（苏州）股份有限公司2025年度向特定对象发行A股股票募集说明书（注册稿）',p:'巨潮资讯网',d:'2026-09',u:'http://static.cninfo.com.cn/finalpage/2026-09-15/1225564148.PDF',k:'官方',sum:'天顺风能募集说明书介绍，海力风电产品线涵盖塔筒、单桩、导管架、升压站、漂浮式风机基础、过渡段及套笼；欧洲风电海工需求约 '});
  S('w23',{t:'Sif, Smulders to Deliver Monopiles and TPs for ScottishPower’s East Anglia Two Offshore Wi',p:'offshoreWIND.biz',d:'2024-10-31',u:'https://www.offshorewind.biz/2024/10/31/sif-smulders-to-deliver-monopiles-and-tps-for-scottishpowers-east-anglia-two-offshore-wind-farm',k:'媒体',sum:'ScottishPower Renewables 授予 Sif 与 Smulders 960 MW East Angli'});
  S('w24',{t:'CS Wind Offshore brings automated milling to transition piece production in Aalborg',p:'BalticWind.EU',d:'2026-08-24',u:'https://balticwind.eu/cs-wind-offshore-brings-automated-milling-to-transition-piece-production-in-aalborg/',k:'媒体',sum:'媒体报道，一类大型过渡段单件重 370 吨、直径 7.8 米，每件要开 6 个电缆孔和 12 个泄压孔。'});
  S('w25',{t:'WATCH: First Production Line at ’World’s Largest Monopile Factory’ to Go Live in July',p:'offshoreWIND.biz',d:'2024-03-15',u:'https://www.offshorewind.biz/2024/03/15/watch-first-production-line-at-worlds-largest-monopile-factory-to-go-live-in-july',k:'媒体',sum:'Sif 称升级后工厂每年可造相当于 200 根 XXXL 级参考单桩（直径 11 米、单重 2,500 吨）（自述）。'});
  S('w26',{t:'Vattenfall, BASF Gather Tier 1 Contractors for German Offshore Wind Project',p:'offshoreWIND.biz',d:'2025-01-31',u:'https://www.offshorewind.biz/2025/01/31/vattenfall-basf-gather-tier-1-contractors-for-german-offshore-wind-project',k:'媒体',sum:'EEW SPC 在罗斯托克加工约 14.1 万吨钢材，制造 112 根直径 10 米的单桩，承载 V236-15.0 M'});
  S('w27',{t:'Van Oord Completes Installation of Nature-Inclusive Scour Protection at New Dutch Offshore',p:'offshoreWIND.biz',d:'2026-07-23',u:'https://www.offshorewind.biz/2026/07/23/van-oord-completes-installation-of-nature-inclusive-scour-protection-at-new-dutch-offshore-wind-farm',k:'媒体',sum:'Van Oord 用 Bravenes 与 Nordnes 号抛石船铺设约 30 万吨石料，为风机基础和关键海缆做防冲刷'});
  S('w28',{t:'Nexans, TenneT Get Things Rolling on BalWin3 and LanWin4 Offshore Grid Connections',p:'offshoreWIND.biz',d:'2024-03-19',u:'https://www.offshorewind.biz/2024/03/19/nexans-tennet-get-things-rolling-on-balwin3-and-lanwin4-offshore-grid-connections',k:'媒体',sum:'耐克森在 TenneT 三个并网项目中首次部署 525 kV 海缆技术，海缆在挪威 Halden 工厂制造；三个项目初始'});
  S('w29',{t:'关于近期中标相关项目的提示性公告',p:'东方电缆',d:'2025-12-20',u:'https://static.cninfo.com.cn/finalpage/2025-12-20/1224887376.PDF',k:'官方',sum:'东方电缆中标亚洲区域海洋能源互联超高压海缆及施工敷设 EPCI 总包项目，约 19 亿元（自述）。'});
  S('w30',{t:'Seatrium to Build Third Offshore Wind Project in Netherlands for TenneT',p:'offshoreWIND.biz',d:'2024-02-19',u:'https://www.offshorewind.biz/2024/02/19/seatrium-to-build-third-offshore-wind-project-in-netherlands-for-tennet',k:'媒体',sum:'Seatrium 承接 TenneT 2 GW 高压直流海上换流站平台的设计、采购、建造、运输、安装与调试。'});
  S('w31',{t:'French TSO Awards Multi-Billion-Euro Contract for Three Offshore Grid Connections',p:'offshoreWIND.biz',d:'2024-08-22',u:'https://www.offshorewind.biz/2024/08/22/french-tso-awards-multi-billion-euro-contract-for-three-offshore-grid-connections',k:'媒体',sum:'法国 RTE 把换流站合同授予日立能源与大西洋造船厂联合体，金额 45 亿欧元，采用 ±320 kV 对称单极。'});
  S('w32',{t:'日月重工股份有限公司投资者关系活动记录表',p:'日月股份',d:'2025-02-28',u:'http://dataclouds.cninfo.com.cn/shgonggao/2025/2025-02-28/18031a12f5b311efb418fa163e39923a.pdf',k:'官方',sum:'日月股份截至 2024 年三季度具备年产 70 万吨铸造和 32 万吨精加工能力，主要涵盖轮毂底座、非轮毂底座组件（自述'});
  S('w33',{t:'Customized Gearboxes - ZF',p:'ZF Wind Power',d:'',u:'https://www.zf.com/products/en/wind/products_64427.html',k:'官方',sum:'采埃孚风电称，持续改进让齿轮箱突破 200 Nm/kg 扭矩密度（自述）。'});
  S('w34',{t:'德力佳传动科技（江苏）股份有限公司2026年半年度报告',p:'德力佳',d:'2026-08',u:'http://dataclouds.cninfo.com.cn/shgonggao/hsomarket/2026/20260820/0179cf48d1a1405690e13217695e4255.PDF',k:'官方',sum:'德力佳自研 16MW、18MW 海上齿轮箱已规模化批量供货，客户包括金风科技、明阳智能、东方电气、上海电气等整机厂（自述'});
  S('w35',{t:'18 MW Offshore Wind Turbine Installed at Test Site in China',p:'offshoreWIND.biz',d:'2024-06-10',u:'https://www.offshorewind.biz/2024/06/10/18-mw-offshore-wind-turbine-installed-at-test-site-in-china',k:'媒体',sum:'东方电气 18.X MW 机组的核心部件是自研的 18.X MW 永磁半直驱发电机；叶轮直径 260 米，扫风面积 5.'});
  S('w36',{t:'阳光电源股份有限公司 2024 年半年度报告摘要',p:'阳光电源',d:'',u:'https://static.cninfo.com.cn/finalpage/2024-08-24/1220962523.PDF',k:'官方',sum:'阳光电源 2024 年上半年海上 26MW 全功率风电变流器样机下线，海上 18MW 全功率变流器批量发货（自述）。'});
  S('w37',{t:'海南金盘智能科技股份有限公司 2024 年年度报告',p:'金盘科技',d:'',u:'http://dataclouds.cninfo.com.cn/shgonggao/2025/2025-04-03/932b3a050fae11f0bfe7fa163e957f7a.pdf',k:'官方',sum:'金盘科技称其 66kV 干式变压器解决了外绝缘难题，已用于 66kV 风电项目（自述）。'});
  S('w38',{t:'Hitachi Energy delivers the first 66 kV WindSTAR transformer with natural ester for offsho',p:'Hitachi Energy',d:'2024-09-02',u:'https://www.hitachienergy.com/news-and-events/features/2024/09/hitachi-energy-delivers-the-first-66-kv-windstar-transformer-with-natural-ester-for-offshore-wind-applications',k:'官方',sum:'日立能源风电变压器用植物基天然酯绝缘液，生物降解率近 100%，电压能力已翻倍到 66 kV（自述）。'});
  S('w39',{t:'KK Wind Solutions to acquire Nissens Cooling Solutions',p:'KK Wind Solutions',d:'2023-11-21',u:'https://www.kkwindsolutions.com/media/news/kk-wind-solutions-to-acquire-nissens-cooling-solutions',k:'官方',sum:'KK Wind Solutions 2023 年 11 月签协议收购风电冷却系统供应商 Nissens Cooling '});
  S('w40',{t:'Development, components & service for wind turbines | HYDAC',p:'HYDAC',d:'',u:'https://www.hydac.com/en-us/industry-solutions/renewable-energy/wind-power/',k:'官方',sum:'HYDAC 称空-空冷却是海上机组最可靠、最可持续的冷却方式，可把含盐空气与发电机冷却风路隔开（自述）。'});
  S('w41',{t:'OFFSHORE WIND FARMING GAINS MOMENTUM IN TAIWAN',p:'PALFINGER',d:'2026-03-05',u:'https://www.palfinger.com/worldwide/en/insights-news-and-events/news/2026/offshore-wind-farming-gains-momentum-in-taiwan.html',k:'官方',sum:'PALFINGER 将为 Synera Renewables Taiwan 的 495 MW 项目供应 35 台 PF°'});
  S('w42',{t:'Jupiter Bach | Advanced composite solutions for the wind industry',p:'Jupiter Bach',d:'',u:'https://jupiterbach.com/',k:'官方',sum:'Jupiter Bach 为整机厂设计并交付复合材料机舱罩和导流罩（自述）。'});
  S('w43',{t:'新华视点｜科技赋能 创新引领——产业升级一线观察',p:'新华网',d:'2026-01-14',u:'https://www.news.cn/20260114/dffcbb50b4504f8b8c1b8eba803f8224/c.html',k:'媒体',sum:'据新华网报道，洛轴的风电主轴承国内市场占有率超过 40%。'});
  S('w44',{t:'Advanced testing accelerates development of offshore bearings - Evolution',p:'SKF',d:'2020-02-27',u:'https://evolution.skf.com/advanced-testing-accelerates-development-of-offshore-bearings/',k:'官方',sum:'SKF Nautilus 是背靠背布置的双列圆锥滚子轴承，用作 8 MW 海上机组主轴承，外径可达 4 米、重达 14 '});
  S('w45',{t:'江苏吉鑫风能科技股份有限公司2024年年度报告',p:'吉鑫科技',d:'',u:'http://static.cninfo.com.cn/finalpage/2025-04-18/1223130681.PDF',k:'官方',sum:'吉鑫科技生产 750kW–15MW 机组用轮毂、底座、轴、轴承座；具备年产 200 套海上铸件的产能，按 15MW 机组'});
  S('w46',{t:'张家港广大特材股份有限公司2025 年半年度报告',p:'广大特材',d:'',u:'https://static.cninfo.com.cn/finalpage/2025-08-30/1224621094.PDF',k:'官方',sum:'广大特材在提高销轴、行星齿轮、太阳轮、内齿圈等风电齿轮箱零件的产能（自述）。'});
  S('w47',{t:'张家港广大特材股份有限公司2026年半年度报告',p:'广大特材',d:'',u:'https://static.cninfo.com.cn/finalpage/2026-08-25/1225494960.PDF',k:'官方',sum:'广大特材把齿轮箱箱体、行星架、行星销轴、扭力臂归为支撑部件；其行星架已用于 16.7MW、18MW 机型批量生产（自述）'});
  S('w48',{t:'风电齿轮箱 - 南高齿集团',p:'南高齿',d:'',u:'https://www.ngctransmission.com/zh/m-wind-energy.html',k:'官方',sum:'南高齿的风电齿轮箱行星轮分别应用了滚动轴承和滑动轴承；已累计提供 13.5 万余台风电主齿轮箱（自述）。'});
  S('w49',{t:'Miba: Hydrodynamic bearing technology',p:'Miba',d:'',u:'https://www.miba.com/en/product-areas/hydrodynamic-bearing-technology',k:'官方',sum:'Miba 称把流体动压滑动轴承用作行星轴承，可缩小安装空间（自述）。'});
  S('w50',{t:'NEW: RADEX®-N Multi Disc for wind turbines',p:'KTR',d:'2024-08-23',u:'https://www.ktr.com/uk/en/news/news/new-radex-n-multi-disc-for-wind-turbines',k:'官方',sum:'KTR 2024 年 8 月推出 RADEX-N Multi Disc 风电钢片联轴器（自述）。'});
  S('w51',{t:'ARPEX Wind Couplings | Couplings | Products | Flender',p:'Flender',d:'',u:'https://www.flender.com/ja/p/ATN09001',k:'官方',sum:'Flender ARPEX ARV 风电联轴器装在齿轮箱和发电机之间传递扭矩，可补偿轴向、角向和径向不对中（自述）。'});
  S('w52',{t:'Mobil SHC™ Gear 320 WT',p:'ExxonMobil',d:'',u:'https://www.mobil.eu/-/media/project/wep/mobil/mobil-eu/wind-brochure/windenergy-brochure-mobil-shc-gear-320-wt.pdf',k:'官方',sum:'埃克森美孚称 Mobil SHC Gear 320 WT 是其新一代风电齿轮箱润滑油（自述）。'});
  S('w53',{t:'Wind Turbine | Pall',p:'Pall Corporation',d:'',u:'https://www.pall.com/jp/ja/power-generation/renewables/wind-turbine.html',k:'官方',sum:'颇尔 Athalon 润滑油滤芯用惰性无机纤维，采用无芯叠褶（LOP）结构（自述）。'});
  S('w54',{t:'Swancor to Supply Recyclable Resins for Siemens Gamesa’s RecyclableBlades',p:'offshoreWIND.biz',d:'2024-03-20',u:'https://www.offshorewind.biz/2024/03/20/swancor-to-supply-recyclable-resins-for-siemens-gamesas-recyclableblades',k:'媒体',sum:'西门子歌美飒 2021 年推出 RecyclableBlade，设计上最多 95% 的叶片原材料可以分离再用。'});
  S('w55',{t:'威海光威复合材料股份有限公司 2025 年半年度报告全文',p:'光威复材',d:'2025-08-19',u:'https://static.cninfo.com.cn/finalpage/2025-08-19/1224502484.pdf',k:'官方',sum:'光威复材 2025 年上半年风电碳梁销售收入 3.69 亿元，同比增长 47.95%（自述）。'});
  S('w56',{t:'ZOLTEK™ PX35 Pultruded Profiles (Technical Datasheet)',p:'Zoltek',d:'',u:'https://zoltek.com/wp-content/uploads/TDS_PX35_Pultruded_Profiles.pdf',k:'官方',sum:'卓尔泰克称其拉挤碳纤维型材可在层压叶片主梁帽等厚件时快速铺层（自述）。'});
  S('w57',{t:'株洲时代新材料科技股份有限公司审核问询函的回复',p:'时代新材',d:'',u:'https://static.cninfo.com.cn/finalpage/2024-10-01/1221330282.PDF',k:'官方',sum:'时代新材叶片采用双梁双腹板拓扑结构，显著提升叶片刚度；在产海上叶型已达 130 米级以上（自述）。'});
  S('w58',{t:'Diab’s core materials for blades in wind industry',p:'Diab',d:'',u:'https://www.diabgroup.com/markets/wind-energy/blades/',k:'官方',sum:'Diab 称其 PET 和 PVC 泡沫芯材是陆上和海上复合材料叶片的关键部件（自述）。'});
  S('w59',{t:'Innovation is the root of the future | LM Wind Power',p:'LM Wind Power',d:'',u:'https://www.lmwindpower.com/en/products/we-know-blades/innovation-is-the-root-of-the-future',k:'官方',sum:'LM Wind Power 把钢制螺套浇注进叶根，成为叶片的一体部分；SuperRoot 在同样叶根直径下可多装 35–'});
  S('w60',{t:'株洲时代新材料科技股份有限公司2025 年年度报告',p:'时代新材',d:'',u:'https://static.cninfo.com.cn/finalpage/2026-03-28/1225046354.PDF',k:'官方',sum:'时代新材推进 20MW 漂浮式 126 米海上叶片挂机考核，并开发首款 5.0 米节圆、131 米海上叶片（自述）。'});
  S('w61',{t:'洛阳新强联回转支承股份有限公司 2024 年年度报告全文',p:'新强联',d:'2025-04',u:'https://static.cninfo.com.cn/finalpage/2025-04-24/1223246973.PDF',k:'官方',sum:'新强联产品包括三排滚子独立变桨轴承，以及双列、单列圆锥滚子主轴轴承（自述）。'});
  S('w62',{t:'麦加芯彩新材料科技（上海）股份有限公司 2024 年年度报告摘要',p:'麦加芯彩',d:'',u:'http://static.cninfo.com.cn/finalpage/2025-03-25/1222882252.PDF',k:'官方',sum:'麦加芯彩称其叶片前缘保护产品可防护砂蚀、雨蚀、冰雹侵蚀等常见侵蚀（自述）。'});
  S('w63',{t:'Hempablade: Improve wind turbine performance with Power of Less',p:'Hempel',d:'',u:'https://www.hempel.com/-/media/Hempel/Files/Brochures-and-Leaflets/Products/Hempablade/Hempablade-Brochure-EN.pdf',k:'官方',sum:'海虹老人称 Hempablade Edge 171 前缘涂层专为抗雨蚀设计（自述）。'});
  S('w64',{t:'Lightning Protection Systems for Wind Turbine Blades | Polytech',p:'Polytech',d:'',u:'https://www.polytech.com/solutions/lightning-protection/',k:'官方',sum:'Polytech 提供整套叶片防雷系统，包括引下线、导电网和接闪器（自述）。'});
  S('w65',{t:'通裕重工股份有限公司2025年年度报告摘要',p:'通裕重工（巨潮资讯）',d:'',u:'https://static.cninfo.com.cn/finalpage/2026-04-22/1225138690.PDF',k:'官方',sum:'通裕重工称 2025 年大型海上风电结构件批量生产交付，铸造主轴交付量同比大幅增长（自述）。'});
  S('w66',{t:'Hollow-forged AHD steel rotor shafts for wind turbines – a case study on power density, co',p:'Wind Energy Science',d:'2026-01-14',u:'https://wes.copernicus.org/articles/11/89/2026/',k:'论文',sum:'《Wind Energy Science》2026 年 1 月论文：所设计的空心转子主轴比铸造主轴轻 37%，主轴承单元'});
  S('w67',{t:'Bonfiglioli @ WindEnergy 2026',p:'Bonfiglioli',d:'',u:'https://www.bonfiglioli.com/international/en/press/windenergy2026',k:'官方',sum:'Bonfiglioli 首款偏航驱动方案组合了带传感器的 716T4W 行星齿轮单元和 BE 三相异步电机（自述）。'});
  S('w68',{t:'Reliable and Application specific Slewing Drives for Wind Turbines',p:'Liebherr',d:'',u:'https://www.liebherr.com/shared/media/components/documents/getriebe/liebherr-slewing-drives-for-wind-turbines-product-brochure-en-web.pdf',k:'官方',sum:'利勃海尔称，为传递风机的高扭矩，单台机组最多装 12 台偏航齿轮箱（自述）。'});
  S('w69',{t:'JHS-YBA-BACW200 | Products | DELLNER BUBENZER',p:'Dellner Bubenzer',d:'',u:'https://www.dellnerbubenzer.com/products/jhs-yba-bacw200',k:'官方',sum:'Dellner Bubenzer 的 JHS-YBA-BACW200 液压主动偏航制动器取得 GL 型式认证，制动力 6'});
  S('w70',{t:'南高齿首台25MW级海上风电齿轮箱成功下线',p:'南高齿（NGC）',d:'2026-10-12',u:'https://www.ngctransmission.com/zh/m-news-detail/2026101201.html',k:'官方',sum:'南高齿 25MW 级海上齿轮箱首台于 2026 年 10 月下线，采用超紧凑多级行星传动和多行星轮设计，轴向尺寸比传统方'});
  S('w71',{t:'Planetary Stage Layout',p:'Winergy（Flender）',d:'',u:'https://www.winergy-group.com/en/planetary-stage',k:'官方',sum:'Winergy 称 2017 年只能容纳 4.5 MW 功率等级的设计空间，到 2024 年已能承载两倍功率（自述）。'});
  S('w72',{t:'Comparison of planetary bearing load-sharing characteristics in wind turbine gearboxes',p:'Wind Energy Science',d:'2018-12-21',u:'https://wes.copernicus.org/articles/3/947/2018/',k:'论文',sum:'《Wind Energy Science》论文中的风电齿轮箱行星级采用浮动太阳轮，用来均衡 3 个等距行星轮之间的载荷分'});
  S('w73',{t:'New bearing design for wind turbine gearboxes',p:'SKF',d:'2022-03-30',u:'https://evolution.skf.com/en/new-bearing-design-for-wind-turbine-gearboxes/',k:'官方',sum:'斯凯孚称在齿轮箱高速轴上用 SKF DuraPro 轴承做小型化设计（自述）。'});
  S('w74',{t:'Full Power Converter Medium Voltage (FC MV) | Ingeteam',p:'Ingeteam',d:'',u:'https://www.ingeteam.com/en/full-power-converter-medium-voltage-fc-mv',k:'官方',sum:'Ingeteam 称其全功率变流器系列适用于最高 18 MW 的风机，陆上和海上都可用（自述）。'});
  S('w75',{t:'UK Company to Deliver Davit Cranes for Inch Cape Offshore Wind Farm',p:'offshoreWIND.biz',d:'2025-02-11',u:'https://www.offshorewind.biz/2025/02/11/uk-company-to-deliver-davit-cranes-for-inch-cape-offshore-wind-farm',k:'媒体',sum:'Inch Cape 海上风电场开发商向英国 Granada Cranes 授予 72 台吊臂起重机（davit cran'});
  S('w76',{t:'双一科技成为风电机舱罩、叶片模具双项产品山东省制造业单项冠军企业',p:'第一财经',d:'2024-11-28',u:'https://www.yicai.com/news/102377337.html',k:'媒体',sum:'据第一财经报道，双一科技继风电机舱罩之后，又以大型风电叶片模具获评山东省制造业单项冠军企业。'});
  S('w77',{t:'投资者关系活动记录表（锡华科技2026年半年度业绩说明会）',p:'锡华科技（巨潮资讯）',d:'2026-09-30',u:'http://dataclouds.cninfo.com.cn/shgonggao/investor/2026/20260930/0d403fadeba43efeb17f72063943b12a.pdf',k:'官方',sum:'锡华科技主营风电齿轮箱核心部件，包括齿轮箱体、行星架、扭力臂、法兰等，产品覆盖 1MW 至 22MW 机组，客户包括弗兰'});
  S('w78',{t:'Wind Turbine Gearbox Operation Monitoring Using High-Resolution Distributed Fiber Optic Se',p:'Wind Energy Science',d:'2025-02-21',u:'https://wes.copernicus.org/preprints/wes-2025-1/wes-2025-1.pdf',k:'论文',sum:'《Wind Energy Science》预印本论文中的齿轮箱，行星架容纳 4 个行星轮，同时充当输入轴（低速轴）。'});
  S('w79',{t:'关于“提质增效重回报”行动方案的进展公告',p:'国际复材（巨潮资讯）',d:'2026-04-22',u:'http://static.cninfo.com.cn/finalpage/2026-04-23/1225152825.PDF',k:'官方',sum:'国际复材称研发出 100GPa 超高模风电玻纤，助力叶片长度突破 110 米（自述）。'});
  S('w80',{t:'A multi-parametric composite approach for the optimization of wind turbine blades using Do',p:'Wind Energy Science',d:'2026-08-12',u:'https://wes.copernicus.org/articles/11/2939/2026/',k:'论文',sum:'《Wind Energy Science》2026 年 8 月论文中的叶片按传统布局用两根主梁和主梁帽，剪切腹板从叶展 '});
  S('w81',{t:'洛阳轴承集团股份有限公司首次公开发行股票并在创业板上市申请文件的审核问询函的回复（问题1）',p:'洛轴股份',d:'2026-04',u:'http://reportdocs.static.szse.cn/UpFiles/rasinfodisc1/202604/RAS_202604_1715009E9A0FAFF320471284C2FD5A91DD24E3.pdf',k:'官方',sum:'洛轴称风电轴承覆盖 600KW 至 25MW 陆上、海上机型；海上 18MW 偏航、变桨轴承已批量应用（自述）。'});
  S('w82',{t:'Lightning activity in northern Europe during a stormy winter: disruptions of weather patte',p:'Atmospheric Chemistry and Physics',d:'2022-03-14',u:'https://acp.copernicus.org/articles/22/3379/2022/',k:'论文',sum:'《Atmospheric Chemistry and Physics》论文提到，风机叶片防雷推荐的最高防雷等级为 200'});
  ST('ow_unit','92.5 GW','2025 年底全球海上风电累计装机（GWEC）','w1');
  ST('ow_unit','10.3 MW','2025 年全球海上新装机平均单机容量（GWEC）','w1');
  ST('ow_unit','超过 327 GW','未来十年（至 2035 年）全球海上风电新增容量（GWEC 2026-06，预测）','w2');
  ST('ow_unit','659 万千瓦','2025 年中国海上风电新增并网（国家能源局）','w3');
  ST('ow_unit','4,984 万千瓦','截至 2026 年 9 月底中国海上风电累计并网（国家能源局）','w4');
  ST('ow_unit','40.9 GW','欧洲海上风电累计装机（WindEurope，2026-09）','w5');
  ST('ow_unit','2.8 GW','2026 年上半年欧洲海上风机订单（WindEurope）','w5');
  ST('ow_unit','140 GW','IEA 预测期内全球海上风电新增装机（预测）','w6');
  TL('2026-09','maker','维斯塔斯海上已安装的 V236-15.0 MW 机组达到 200 台','w7');
  U('ow_unit','nacelle','维斯塔斯','丹麦','整机','A',['w7']);
  TL('2024-07','tech','GE Vernova 计划在挪威 Gulen 安装下一代 15.5 MW Haliade-X 样机，转子直径 250 米','w8');
  U('ow_unit','nacelle','GE Vernova','美国','整机','A',['w8']);
  TL('2024-10','tech','东方电气在福州下线 26 MW 海上风电机组','w9');
  U('ow_unit','nacelle','东方电气','中国','整机','A',['w9']);
  TL('2024-08','tech','明阳智能吊装 MySE18.X-20 MW 样机，称是全球单机容量最大的海上风机（自述）','w10');
  U('ow_unit','nacelle','明阳智能','中国','整机','A',['w10']);
  TL('2026-09','maker','远景能源在汉堡风能展发布 EN-252/16.7 海上机组','w11');
  U('ow_unit','nacelle','远景能源','中国','整机','A',['w11']);
  F('ow_unit','nacelle','上海电气称 16MW 海上低频机组已下线，20–25MW 级机组预研有序推进；海神平台 14MW 产品实现批量交付（自述）。','w12');
  U('ow_unit','nacelle','上海电气','中国','整机','A',['w12']);
  TL('2023','tech','金风科技与三峡集团吊装 16 MW 机组，叶轮直径 252 米','w13');
  F('ow_unit','blade','金风科技新 22 MW 机组转子直径 300 米，叶片长近 150 米。','w13');
  U('ow_unit','nacelle','金风科技','中国','整机','A',['w13']);
  TL('2025-05','supply','Sif 鹿特丹 Maasvlakte 2 扩建后的单桩工厂开业','w14');
  U('ow_unit','monopile','Sif','荷兰','单桩','A',['w14']);
  TL('2024-02','order','普睿司曼与 Amprion 敲定三份海缆合同，合计约 50 亿欧元，含约 4,400 公里 ±525 kV 高压直流电缆','w15');
  U('ow_unit','cable','普睿司曼','意大利','高压海缆','A',['w15']);
  TL('2026-01','policy','英国第七轮差价合约（AR7）拍卖创纪录授予 8.4 GW 海上风电','w16');
  F('ow_unit','blade','西门子歌美飒从扩建后的勒阿弗尔工厂发出首批 B115 叶片（115 米），供 RWE 的 Thor 海上风电场；Thor 采用 72 台 SG 14-236 DD。','w17');
  U('ow_unit','blade','西门子歌美飒','西班牙','整机与叶片','A',['w17']);
  F('ow_unit','hub','维斯塔斯计划在苏格兰新建机舱与轮毂组装工厂，配套海上风电项目（预测）。','w18');
  F('ow_unit','hub','日月股份 2025 年风电大件（轮毂、底座、主轴、轴承座）生产 25,984 件，同比增长 79.04%，销售 23,581 件（自述）。','w19');
  U('ow_unit','hub','日月股份','中国','轮毂铸件','A',['w19']);
  F('ow_unit','nacelle','2024 年 12 月，西门子歌美飒把一台机舱从丹麦布兰德运往 Østerild 测试中心；媒体称新海上机型输出 21 MW。','w20');
  F('ow_unit','tower','Haizea Wind Group 在毕尔巴鄂工厂完成 62 台西门子歌美飒风机共 186 段塔筒的制造与组装。','w21');
  U('ow_unit','tower','Haizea Wind Group','西班牙','塔筒','A',['w21']);
  F('ow_unit','tower','天顺风能募集说明书介绍，海力风电产品线涵盖塔筒、单桩、导管架、升压站、漂浮式风机基础、过渡段及套笼；欧洲风电海工需求约 70% 为单桩、30% 为导管架。','w22');
  U('ow_unit','tower','海力风电','中国','塔筒与海工基础','A',['w22']);
  F('ow_unit','tp','ScottishPower Renewables 授予 Sif 与 Smulders 960 MW East Anglia Two 的 64 套单桩和过渡段合同；单桩在 Maasvlakte 2 制造，过渡段在 Roermond 制造。','w23');
  U('ow_unit','tp','Smulders','比利时','过渡段','A',['w23']);
  F('ow_unit','tp','媒体报道，一类大型过渡段单件重 370 吨、直径 7.8 米，每件要开 6 个电缆孔和 12 个泄压孔。','w24');
  F('ow_unit','monopile','Sif 称升级后工厂每年可造相当于 200 根 XXXL 级参考单桩（直径 11 米、单重 2,500 吨）（自述）。','w25');
  F('ow_unit','monopile','EEW SPC 在罗斯托克加工约 14.1 万吨钢材，制造 112 根直径 10 米的单桩，承载 V236-15.0 MW 机组。','w26');
  U('ow_unit','monopile','EEW','德国','单桩','A',['w26']);
  F('ow_unit','scour','Van Oord 用 Bravenes 与 Nordnes 号抛石船铺设约 30 万吨石料，为风机基础和关键海缆做防冲刷保护，石块最重 450 公斤。','w27');
  U('ow_unit','scour','Van Oord','荷兰','抛石防冲刷施工','A',['w27']);
  F('ow_unit','cable','耐克森在 TenneT 三个并网项目中首次部署 525 kV 海缆技术，海缆在挪威 Halden 工厂制造；三个项目初始合同额 17 亿欧元（自述）。','w28');
  U('ow_unit','cable','耐克森','法国','高压海缆','A',['w28']);
  F('ow_unit','cable','东方电缆中标亚洲区域海洋能源互联超高压海缆及施工敷设 EPCI 总包项目，约 19 亿元（自述）。','w29');
  U('ow_unit','cable','东方电缆','中国','海缆','A',['w29']);
  F('ow_unit','osp','Seatrium 承接 TenneT 2 GW 高压直流海上换流站平台的设计、采购、建造、运输、安装与调试。','w30');
  U('ow_unit','osp','Seatrium','新加坡','海上换流站平台','A',['w30']);
  F('ow_unit','osp','法国 RTE 把换流站合同授予日立能源与大西洋造船厂联合体，金额 45 亿欧元，采用 ±320 kV 对称单极。','w31');
  U('ow_unit','osp','日立能源','瑞士','换流站','A',['w31']);
  U('ow_unit','osp','大西洋造船厂','法国','海上平台','A',['w31']);
  F('ow_nacelle','bedplate','日月股份截至 2024 年三季度具备年产 70 万吨铸造和 32 万吨精加工能力，主要涵盖轮毂底座、非轮毂底座组件（自述）。','w32');
  U('ow_nacelle','bedplate','日月股份','中国','底座铸件','A',['w32']);
  F('ow_nacelle','gearbox','采埃孚风电称，持续改进让齿轮箱突破 200 Nm/kg 扭矩密度（自述）。','w33');
  U('ow_nacelle','gearbox','采埃孚','德国','齿轮箱','A',['w33']);
  F('ow_nacelle','gearbox','德力佳自研 16MW、18MW 海上齿轮箱已规模化批量供货，客户包括金风科技、明阳智能、东方电气、上海电气等整机厂（自述）。','w34');
  U('ow_nacelle','gearbox','德力佳','中国','齿轮箱','A',['w34']);
  F('ow_nacelle','generator','东方电气 18.X MW 机组的核心部件是自研的 18.X MW 永磁半直驱发电机；叶轮直径 260 米，扫风面积 5.3 万平方米。','w35');
  U('ow_nacelle','generator','东方电气','中国','永磁半直驱发电机','A',['w35']);
  F('ow_nacelle','converter','阳光电源 2024 年上半年海上 26MW 全功率风电变流器样机下线，海上 18MW 全功率变流器批量发货（自述）。','w36');
  U('ow_nacelle','converter','阳光电源','中国','风电变流器','A',['w36']);
  F('ow_nacelle','transformer','金盘科技称其 66kV 干式变压器解决了外绝缘难题，已用于 66kV 风电项目（自述）。','w37');
  U('ow_nacelle','transformer','金盘科技','中国','风电干式变压器','A',['w37']);
  F('ow_nacelle','transformer','日立能源风电变压器用植物基天然酯绝缘液，生物降解率近 100%，电压能力已翻倍到 66 kV（自述）。','w38');
  U('ow_nacelle','transformer','日立能源','瑞士','风电变压器','A',['w38']);
  F('ow_nacelle','cooling','KK Wind Solutions 2023 年 11 月签协议收购风电冷却系统供应商 Nissens Cooling Solutions（自述）。','w39');
  U('ow_nacelle','cooling','Nissens Cooling Solutions','丹麦','冷却系统','A',['w39']);
  F('ow_nacelle','cooling','HYDAC 称空-空冷却是海上机组最可靠、最可持续的冷却方式，可把含盐空气与发电机冷却风路隔开（自述）。','w40');
  U('ow_nacelle','cooling','HYDAC','德国','冷却系统','A',['w40']);
  F('ow_nacelle','crane','PALFINGER 将为 Synera Renewables Taiwan 的 495 MW 项目供应 35 台 PF°200 全电动海上起重机，伸距 7 米（自述）。','w41');
  U('ow_nacelle','crane','PALFINGER','奥地利','海上起重机','A',['w41']);
  F('ow_nacelle','cover','Jupiter Bach 为整机厂设计并交付复合材料机舱罩和导流罩（自述）。','w42');
  U('ow_nacelle','cover','Jupiter Bach','丹麦','复合材料机舱罩','A',['w42']);
  F('ow_drive','mainbearing','据新华网报道，洛轴的风电主轴承国内市场占有率超过 40%。','w43');
  U('ow_drive','mainbearing','洛轴','中国','风电主轴承','A',['w43']);
  F('ow_drive','mainbearing','SKF Nautilus 是背靠背布置的双列圆锥滚子轴承，用作 8 MW 海上机组主轴承，外径可达 4 米、重达 14 吨（自述）。','w44');
  U('ow_drive','mainbearing','斯凯孚','瑞典','主轴承','A',['w44']);
  F('ow_drive','housing','吉鑫科技生产 750kW–15MW 机组用轮毂、底座、轴、轴承座；具备年产 200 套海上铸件的产能，按 15MW 机组计约 3GW（自述）。','w45');
  U('ow_drive','housing','吉鑫科技','中国','轴承座铸件','A',['w45']);
  F('ow_drive','ring','广大特材在提高销轴、行星齿轮、太阳轮、内齿圈等风电齿轮箱零件的产能（自述）。','w46');
  U('ow_drive','ring','广大特材','中国','内齿圈等齿轮箱零件','A',['w46']);
  F('ow_drive','carrier','广大特材把齿轮箱箱体、行星架、行星销轴、扭力臂归为支撑部件；其行星架已用于 16.7MW、18MW 机型批量生产（自述）。','w47');
  U('ow_drive','carrier','广大特材','中国','行星架','A',['w47']);
  F('ow_drive','journal','南高齿的风电齿轮箱行星轮分别应用了滚动轴承和滑动轴承；已累计提供 13.5 万余台风电主齿轮箱（自述）。','w48');
  U('ow_drive','journal','南高齿','中国','风电齿轮箱','A',['w48']);
  F('ow_drive','journal','Miba 称把流体动压滑动轴承用作行星轴承，可缩小安装空间（自述）。','w49');
  U('ow_drive','journal','Miba','奥地利','滑动轴承','A',['w49']);
  F('ow_drive','coupling','KTR 2024 年 8 月推出 RADEX-N Multi Disc 风电钢片联轴器（自述）。','w50');
  U('ow_drive','coupling','KTR','德国','联轴器','A',['w50']);
  F('ow_drive','coupling','Flender ARPEX ARV 风电联轴器装在齿轮箱和发电机之间传递扭矩，可补偿轴向、角向和径向不对中（自述）。','w51');
  U('ow_drive','coupling','Flender','德国','联轴器','A',['w51']);
  F('ow_drive','lube','埃克森美孚称 Mobil SHC Gear 320 WT 是其新一代风电齿轮箱润滑油（自述）。','w52');
  U('ow_drive','lube','埃克森美孚','美国','齿轮油','A',['w52']);
  F('ow_drive','lube','颇尔 Athalon 润滑油滤芯用惰性无机纤维，采用无芯叠褶（LOP）结构（自述）。','w53');
  U('ow_drive','lube','颇尔','美国','润滑油过滤','A',['w53']);
  F('ow_blade','shell','西门子歌美飒 2021 年推出 RecyclableBlade，设计上最多 95% 的叶片原材料可以分离再用。','w54');
  F('ow_blade','sparcap','光威复材 2025 年上半年风电碳梁销售收入 3.69 亿元，同比增长 47.95%（自述）。','w55');
  U('ow_blade','sparcap','光威复材','中国','风电碳梁','A',['w55']);
  F('ow_blade','sparcap','卓尔泰克称其拉挤碳纤维型材可在层压叶片主梁帽等厚件时快速铺层（自述）。','w56');
  U('ow_blade','sparcap','卓尔泰克','美国','拉挤碳纤维型材','A',['w56']);
  F('ow_blade','web','时代新材叶片采用双梁双腹板拓扑结构，显著提升叶片刚度；在产海上叶型已达 130 米级以上（自述）。','w57');
  U('ow_blade','web','时代新材','中国','风电叶片','A',['w57']);
  F('ow_blade','core','Diab 称其 PET 和 PVC 泡沫芯材是陆上和海上复合材料叶片的关键部件（自述）。','w58');
  U('ow_blade','core','Diab','瑞典','结构芯材','A',['w58']);
  F('ow_blade','root','LM Wind Power 把钢制螺套浇注进叶根，成为叶片的一体部分；SuperRoot 在同样叶根直径下可多装 35–40% 螺栓（自述）。','w59');
  U('ow_blade','root','LM Wind Power','丹麦','风电叶片','A',['w59']);
  F('ow_blade','root','时代新材推进 20MW 漂浮式 126 米海上叶片挂机考核，并开发首款 5.0 米节圆、131 米海上叶片（自述）。','w60');
  F('ow_blade','pitchbrg','新强联产品包括三排滚子独立变桨轴承，以及双列、单列圆锥滚子主轴轴承（自述）。','w61');
  U('ow_blade','pitchbrg','新强联','中国','变桨与主轴轴承','A',['w61']);
  F('ow_blade','lep','麦加芯彩称其叶片前缘保护产品可防护砂蚀、雨蚀、冰雹侵蚀等常见侵蚀（自述）。','w62');
  U('ow_blade','lep','麦加芯彩','中国','前缘保护涂料','A',['w62']);
  F('ow_blade','lep','海虹老人称 Hempablade Edge 171 前缘涂层专为抗雨蚀设计（自述）。','w63');
  U('ow_blade','lep','海虹老人','丹麦','叶片涂料','A',['w63']);
  F('ow_blade','lightning','Polytech 提供整套叶片防雷系统，包括引下线、导电网和接闪器（自述）。','w64');
  U('ow_blade','lightning','Polytech','丹麦','叶片防雷系统','A',['w64']);
  F('ow_nacelle','mainshaft','通裕重工称 2025 年大型海上风电结构件批量生产交付，铸造主轴交付量同比大幅增长（自述）。','w65');
  U('ow_nacelle','mainshaft','通裕重工','中国','风电主轴','A',['w65']);
  F('ow_nacelle','mainshaft','《Wind Energy Science》2026 年 1 月论文：所设计的空心转子主轴比铸造主轴轻 37%，主轴承单元（MBU）质量相应降低 16.5%。','w66');
  F('ow_nacelle','yaw','Bonfiglioli 首款偏航驱动方案组合了带传感器的 716T4W 行星齿轮单元和 BE 三相异步电机（自述）。','w67');
  U('ow_nacelle','yaw','Bonfiglioli','意大利','偏航驱动','A',['w67']);
  F('ow_nacelle','yaw','利勃海尔称，为传递风机的高扭矩，单台机组最多装 12 台偏航齿轮箱（自述）。','w68');
  U('ow_nacelle','yaw','利勃海尔','德国','偏航齿轮箱','A',['w68']);
  F('ow_nacelle','yaw','Dellner Bubenzer 的 JHS-YBA-BACW200 液压主动偏航制动器取得 GL 型式认证，制动力 620 kN（自述）。','w69');
  U('ow_nacelle','yaw','Dellner Bubenzer','瑞典','偏航制动器','A',['w69']);
  F('ow_drive','planet','南高齿 25MW 级海上齿轮箱首台于 2026 年 10 月下线，采用超紧凑多级行星传动和多行星轮设计，轴向尺寸比传统方案缩短 30% 以上、最大外径缩小 20% 以上（自述）。','w70');
  TL('2026-10','tech','南高齿首台 25MW 级海上风电齿轮箱下线（自述）','w70');
  F('ow_drive','planet','Winergy 称 2017 年只能容纳 4.5 MW 功率等级的设计空间，到 2024 年已能承载两倍功率（自述）。','w71');
  U('ow_drive','planet','Winergy','德国','风电齿轮箱','A',['w71']);
  F('ow_drive','sun','《Wind Energy Science》论文中的风电齿轮箱行星级采用浮动太阳轮，用来均衡 3 个等距行星轮之间的载荷分配。','w72');
  F('ow_drive','sun','斯凯孚称在齿轮箱高速轴上用 SKF DuraPro 轴承做小型化设计（自述）。','w73');
  F('ow_nacelle','converter','Ingeteam 称其全功率变流器系列适用于最高 18 MW 的风机，陆上和海上都可用（自述）。','w74');
  U('ow_nacelle','converter','Ingeteam','西班牙','风电变流器','A',['w74']);
  F('ow_nacelle','crane','Inch Cape 海上风电场开发商向英国 Granada Cranes 授予 72 台吊臂起重机（davit crane）合同；项目采用 72 台 V236-15.0 MW 机组。','w75');
  U('ow_nacelle','crane','Granada Cranes','英国','吊臂起重机','A',['w75']);
  F('ow_nacelle','cover','据第一财经报道，双一科技继风电机舱罩之后，又以大型风电叶片模具获评山东省制造业单项冠军企业。','w76');
  U('ow_nacelle','cover','双一科技','中国','风电机舱罩','A',['w76']);
  F('ow_drive','housing','锡华科技主营风电齿轮箱核心部件，包括齿轮箱体、行星架、扭力臂、法兰等，产品覆盖 1MW 至 22MW 机组，客户包括弗兰德、采埃孚（自述）。','w77');
  U('ow_drive','housing','锡华科技','中国','齿轮箱体','A',['w77']);
  F('ow_unit','hub','广大特材称海上 17MW 轮毂验证成功，已批量生产（自述）。','w46');
  U('ow_unit','hub','广大特材','中国','轮毂铸件','A',['w46']);
  F('ow_drive','carrier','《Wind Energy Science》预印本论文中的齿轮箱，行星架容纳 4 个行星轮，同时充当输入轴（低速轴）。','w78');
  F('ow_blade','shell','国际复材称研发出 100GPa 超高模风电玻纤，助力叶片长度突破 110 米（自述）。','w79');
  U('ow_blade','shell','国际复材','中国','风电玻纤','A',['w79']);
  F('ow_blade','web','《Wind Energy Science》2026 年 8 月论文中的叶片按传统布局用两根主梁和主梁帽，剪切腹板从叶展 10% 延伸到 95%；叶片放大到长 117 米、质量 65 吨。','w80');
  F('ow_blade','pitchbrg','洛轴称风电轴承覆盖 600KW 至 25MW 陆上、海上机型；海上 18MW 偏航、变桨轴承已批量应用（自述）。','w81');
  U('ow_blade','pitchbrg','洛轴','中国','变桨轴承','A',['w81']);
  U('ow_nacelle','yaw','洛轴','中国','偏航轴承','A',['w81']);
  F('ow_blade','lightning','《Atmospheric Chemistry and Physics》论文提到，风机叶片防雷推荐的最高防雷等级为 200 kA。','w82');
  })(T._api);

  TIMELINE.sort((a,b)=>a[0]<b[0]?-1:1);
  delete T._api;
})();
