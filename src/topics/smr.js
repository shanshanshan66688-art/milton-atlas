/* 课题：小型模块化反应堆。骨架在前，核对后的数据由 SMR_DATA 段填入。 */
(function(){
  const SRC={};
  const part=(id,name,en,qty,blurb,chain,take,drill)=>({id,name,en,qty,blurb,facts:[],chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup:[],rep:[],take,drill});
  const LEVELS={
   smr_plant:{name:'小堆电站',en:'SMR power plant',scale:'示意模型，单模块一体化压水堆电站，厂房墙体半透明，通用造型',view:[.7,.4,.7],
    intro:'小型模块化反应堆（SMR）一般指单堆电功率在 300 兆瓦以下、主要设备在工厂里做成模块再运到现场装配的核反应堆。这里拆的是最常见的一类：一体化压水堆，把蒸汽发生器、稳压器都装进同一个压力容器，省掉大管道。电站本身和大核电相似，核岛产生蒸汽，常规岛用汽轮发电机发电，但体积小得多，安全上更多依靠自然循环、重力和大水池这类不用电的“非能动”手段。小堆的卖点是建得快、选址灵活，可以替代退役煤电，或给工业园区、数据中心供电供热。',
    stats:[],
    parts:[
     part('containment','钢制安全壳','Containment vessel','1 个','包住反应堆模块的立式钢壳，事故时把放射性物质关在里面。',['特厚钢板、锻件','卷制、焊接、检验','现场安装'],'不少小堆把安全壳做小做紧凑，和反应堆模块一起放进水池。'),
     part('building','反应堆厂房','Reactor building','1 座','容纳安全壳、水池和吊装设备的钢筋混凝土厂房，兼顾屏蔽与抗震抗冲击。',['钢筋、混凝土','土建施工','核岛建设'],'土建工期是小堆能否比大堆建得快的关键之一。'),
     part('module','反应堆模块','Reactor module','1 个','把堆芯、蒸汽发生器、稳压器装在一个压力容器里的一体化模块。',['大型锻件、堆内构件、燃料','制造、组装、试验','核岛安装'],'这是小堆的核心设备。往下看反应堆模块。','smr_rpv'),
     part('pool','反应堆水池','Reactor & fuel pool','1–2 个','大体积水池，既是乏燃料暂存处，也给事故后的余热提供长期冷却水源。',['不锈钢覆面、混凝土','施工、焊接','核岛建设'],'水池容量决定了无人干预情况下能撑多久。'),
     part('passive','非能动余热排出','Passive heat removal','1 套','停堆后靠自然循环和高位水箱把余热带走的系统，不依赖泵和外部电源。',['换热器、阀门、管道','制造、安装','核岛系统'],'非能动设计是小堆安全论证的核心卖点。'),
     part('crane','厂房行车','Polar / bridge crane','1 台','在厂房里吊运模块部件和燃料的起重设备。',['钢结构、起升机构','制造、安装','核岛建设'],'核级起重设备要满足抗震和防坠落要求。'),
     part('turbine','汽轮机','Steam turbine','1 台','把蒸汽的热能变成转动的机械能。',['叶片、转子锻件','制造、装配','常规岛安装'],'小堆汽轮机功率小，可选用的成熟机型多。'),
     part('generator','发电机','Generator','1 台','和汽轮机同轴相连，把机械能变成电能送入电网。',['硅钢、铜、绝缘材料','制造、试验','常规岛安装'],'与常规电站设备通用。'),
     part('condenser','凝汽器','Condenser','1 台','把做完功的蒸汽冷凝成水，再送回蒸汽发生器。',['钛管或不锈钢管、管板','制造、安装','常规岛安装'],'冷却水来源影响厂址选择，也可以改用空冷。'),
     part('cr','主控室','Main control room','1 间','操纵员监视和控制反应堆与电站的地方，多个模块可共用一个主控室。',['仪控系统、软件','设计、集成','电站调试'],'一个控制室管多个模块，是小堆降低人员成本的思路之一。')]},

   smr_rpv:{name:'一体化反应堆模块',en:'Integral reactor module',scale:'示意模型，一体化压水堆模块纵向剖开，上下分段，通用造型',view:[.6,.3,.8],
    intro:'一体化反应堆模块是一个又高又细的压力容器，最下面是堆芯，中间一根上升段把堆芯加热后的水引到顶部，水再顺着外圈往下流，途中经过环绕在外的蒸汽发生器把热量交给二回路。稳压器坐在容器顶部，控制棒驱动机构插在顶盖上。因为主回路都在容器里，大管道破裂这类事故从设计上就少了一大类。有的设计靠自然循环不装主泵，有的装几台小型主泵。',
    stats:[],
    parts:[
     part('vessel','压力容器筒体','Reactor pressure vessel','1 个','装着堆芯和一回路冷却水、承受高温高压的厚壁钢容器。',['低合金钢大锻件','锻造、机加工、堆焊、焊接','模块组装'],'大型锻件产能是核电设备供应链上的老瓶颈。'),
     part('head','顶盖与法兰','Closure head & flange','1 套','容器上方可拆开的封头和连接螺栓，换料时打开。',['锻件、螺栓','锻造、机加工','模块组装'],'顶盖上开有控制棒驱动和仪表的贯穿孔。'),
     part('sg','蒸汽发生器','Steam generator','1 套','绕在上升段外面的螺旋管或直流管束，把一回路的热量传给二回路产生蒸汽。',['镍基合金或不锈钢传热管','绕管、胀接、焊接','模块组装'],'把蒸汽发生器放进压力容器是一体化堆最主要的特征。'),
     part('pzr','稳压器','Pressurizer','1 个','容器顶部的空间，用电加热和喷淋维持一回路压力。',['电加热器、喷淋阀','制造','模块组装'],'一体化设计把稳压器并入容器顶部。'),
     part('crdm','控制棒驱动机构','Control rod drive mechanisms','一组','装在顶盖上，按指令提升或插入控制棒来调节功率和停堆。',['耐压壳、线圈、钩爪','精密制造、试验','模块组装'],'失电时控制棒靠重力落下停堆。'),
     part('pump','主泵','Reactor coolant pumps','0–数台','推动一回路冷却水循环的泵；部分小堆完全靠自然循环，不装主泵。',['屏蔽电机、叶轮','制造、试验','模块组装'],'是否装主泵是不同小堆设计的分水岭之一。'),
     part('riser','上升段与堆内构件','Riser & internals','1 套','把堆芯出口热水引向顶部的中央筒体，以及支撑和定位堆芯的内部结构。',['不锈钢板材、锻件','焊接、机加工','模块组装'],'上升段高度影响自然循环的驱动力。'),
     part('core','堆芯','Reactor core','1 个','容器底部装燃料组件的区域，核裂变在这里发生。',['燃料组件、控制棒','制造、装料','反应堆运行'],'往下看堆芯。','smr_core')]},

   smr_core:{name:'堆芯',en:'Reactor core',scale:'示意模型，小堆堆芯与堆内构件，可分层拆开，通用造型',view:[.6,.55,.6],
    intro:'堆芯由几十个方形截面的燃料组件拼成，外面围着围板和吊篮筒体，上下各有一块堆芯板把组件定位。控制棒组件像一把带爪的细棒束，从上方插进燃料组件里的导向管，插得越深吸收的中子越多、功率越低。小堆的堆芯比大堆小得多，燃料组件往往直接沿用大压水堆的成熟型号，只是把长度截短。',
    stats:[],
    parts:[
     part('fa','燃料组件','Fuel assemblies','几十个','堆芯的基本单元，一束燃料棒用格架捆成方阵。',['铀浓缩、锆材','芯块制造、组装','装入堆芯'],'往下看燃料组件。','smr_fa'),
     part('rcca','控制棒组件','Rod cluster control assemblies','若干','星形爪下面挂一束吸收中子的细棒，插入燃料组件调节功率。',['银铟镉或碳化硼、不锈钢包壳','制造、检验','堆芯装配'],'控制棒数量和布置决定停堆裕量。'),
     part('barrel','吊篮筒体','Core barrel','1 个','挂在容器里、包住堆芯的大筒体，把向下和向上的水流分开。',['不锈钢板材、锻件','卷制、焊接','堆内构件'],'和反应堆容器一起做设计验证。'),
     part('baffle','堆芯围板','Core baffle','1 套','贴着最外圈燃料组件的板件，把冷却水引导穿过堆芯。',['不锈钢板','加工、螺栓连接','堆内构件'],'围板螺栓的老化是老压水堆的检修重点。'),
     part('lowerplate','下堆芯板','Lower core plate','1 块','托住燃料组件下端、开有流水孔的厚板。',['不锈钢锻件','机加工','堆内构件'],'流水孔分布影响各组件的冷却流量。'),
     part('upperplate','上堆芯板','Upper core plate','1 块','压住燃料组件上端，并给控制棒留出通道。',['不锈钢锻件','机加工','堆内构件'],'与控制棒导向结构一起设计。'),
     part('instr','堆芯测量仪表','In-core instrumentation','若干','插在燃料组件中心的中子探测器和温度测点，监测堆芯功率分布。',['自给能探测器、热电偶','制造、标定','堆芯装配'],'小堆通常把仪表从顶部引出，避免底部开孔。'),
     part('burnable','可燃毒物','Burnable absorbers','若干','掺在燃料里或做成单独棒的吸收体，压住新燃料初期过多的反应性。',['钆、硼','制造','燃料组件'],'可燃毒物让长换料周期成为可能。')]},

   smr_fa:{name:'燃料组件',en:'Fuel assembly',scale:'示意模型，一个方阵燃料组件，剖开一根燃料棒，通用造型',view:[.5,.35,.8],
    intro:'燃料组件是一束细长的燃料棒，用几层定位格架捆成方阵，上下各有一个管座。每根燃料棒是一根锆合金细管，里面叠着一串指甲盖大小的二氧化铀陶瓷芯块，顶端留一段空间和一根压紧弹簧，用来容纳裂变产生的气体。燃料链条从铀矿、转化、浓缩到芯块和组件制造，环节多、门槛高；部分先进小堆还要用丰度更高的 HALEU 燃料，供应正在从头建立。',
    stats:[],
    parts:[
     part('rod','燃料棒','Fuel rods','数百根','装着芯块、两端密封的细长管，是组件的主体。',['芯块、包壳管、端塞','装管、充氦、焊接','组件组装'],'焊缝和充气质量决定燃料棒的密封可靠性。'),
     part('pellet','二氧化铀芯块','UO₂ pellets','每根数百粒','把浓缩铀做成陶瓷小圆柱，核裂变就发生在芯块里。',['铀矿、转化、浓缩','压制、烧结、磨削','装入燃料棒'],'浓缩能力集中在少数国家和企业。'),
     part('clad','锆合金包壳','Zirconium alloy cladding','每棒 1 根','包住芯块的锆合金薄壁管，是放射性物质的第一道屏障。',['海绵锆、合金元素','熔炼、轧管','燃料棒制造'],'核级锆材的产能与认证周期都长。'),
     part('grid','定位格架','Spacer grids','数层','把燃料棒按间距夹住的格子板，带搅混翼促进冷却。',['锆合金或镍基合金带材','冲压、焊接','组件组装'],'格架设计影响热工裕量和耐磨损。'),
     part('topnozzle','上管座','Top nozzle','1 个','组件顶端的结构件，带压紧弹簧，供抓取和定位。',['不锈钢、弹簧','机加工、装配','组件组装'],'与上堆芯板配合定位。'),
     part('bottomnozzle','下管座','Bottom nozzle','1 个','组件底端的结构件，常带防异物滤板，挡住冷却水里的碎屑。',['不锈钢','机加工','组件组装'],'防异物设计是降低燃料破损的常用手段。'),
     part('guide','导向管','Guide thimbles','若干根','占据方阵中部分位置的空管，供控制棒或仪表插入，并把格架和管座连成骨架。',['锆合金管','轧管、加工','组件组装'],'导向管同时承担组件的结构骨架作用。'),
     part('spring','压紧弹簧','Plenum spring','每棒 1 根','燃料棒顶部空腔里的弹簧，把芯块柱压紧，防止运输和运行中窜动。',['不锈钢或镍基合金丝','绕制','燃料棒制造'],'空腔同时容纳裂变气体。')]}
  };
  const ORDER=['smr_plant','smr_rpv','smr_core','smr_fa'];
  const TIMELINE=[];
  TOPICS.smr={id:'smr',name:'小型模块化反应堆',en:'Small modular reactor',root:'smr_plant',
    main:{smr_plant:'smr_rpv',smr_rpv:'smr_core',smr_core:'smr_fa'},
    tl:{project:'项目进展',license:'监管许可',deal:'合作与购电',fuel:'燃料供应',policy:'政策与规划'},tlTitle:'小堆从图纸走向工地',tlSpan:'2023–2026',SRC,LEVELS,ORDER,TIMELINE};

  const T=TOPICS.smr;
  const P=(lv,id)=>LEVELS[lv].parts.find(p=>p.id===id);
  T._api={
    src:(id,o)=>{SRC[id]=o;},
    fact:(lv,id,text,s)=>{const p=P(lv,id);p.facts.push([text,s]);[].concat(s).forEach(x=>{if(!p.rep.includes(x))p.rep.push(x);});},
    sup:(lv,id,co,region,role,conf,s)=>{const p=P(lv,id);p.sup.push([co,region,role,conf,s]);s.forEach(x=>{if(!p.rep.includes(x))p.rep.push(x);});},
    stat:(lv,v,label,s)=>LEVELS[lv].stats.push([v,label,s]),
    tl:(d,k,text,s)=>TIMELINE.push([d,k,text,s])
  };
    (function(a){const S=a.src,F=a.fact,U=a.sup,ST=a.stat,TL=a.tl;
  S('n1',{t:'Small Modular Reactor Technology Catalogue, 2024 Edition',p:'IAEA',d:'',u:'https://aris.iaea.org/publications/SMR_catalogue_2024.pdf',k:'机构',sum:'IAEA 小堆目录：玲龙一号（ACP100）堆芯由 57 组 17×17 方形燃料组件组成，堆芯总长 2.15 米。'});
  S('n2',{t:'Advances in Small Modular Reactor Technology Developments (2016 Edition)',p:'IAEA',d:'',u:'https://aris.iaea.org/publications/smr-book_2016.pdf',k:'机构',sum:'IAEA 资料：阿根廷 CAREM 一体化压水堆中，堆芯加热冷却剂，冷却剂随之沿上升段向上流动。'});
  S('n3',{t:'Advances in SMR Technology Developments (2018 Edition), CAREM',p:'IAEA',d:'',u:'https://aris.iaea.org/publications/smr-book_2018.pdf',k:'机构',sum:'IAEA 资料：CAREM 压力容器内的大体积蒸汽空间充当一体化稳压器，也有助于阻尼压力扰动。'});
  S('n4',{t:'Google signs advanced nuclear clean energy agreement with Kairos Power',p:'Google',d:'2024-10-14',u:'https://blog.google/company-news/outreach-and-initiatives/sustainability/google-kairos-power-nuclear-energy-agreement/',k:'官方',sum:'Google 与 Kairos Power 签署从多座小堆购电的企业协议，称是全球首份；规模最多 500 兆瓦，首座目标'});
  S('n5',{t:'Small Modular Reactor Designs (IAEA slides, ACP100 slide)',p:'IAEA',d:'',u:'https://conferences.iaea.org/event/448/attachments/21635/37232/4.%20Small%20Modular%20Reactor%20Designs.pdf',k:'机构',sum:'IAEA 小堆资料（2018 版）：玲龙一号（ACP100）采用内置套管式直流蒸汽发生器的一体化反应堆，核岛建在地下。'});
  S('n6',{t:'Holtec receives USDOE Tier 1 First Mover Award for SMR-300 at Palisades',p:'Holtec International',d:'2025-12-02',u:'https://holtecinternational.com/hh-40-24/',k:'官方',sum:'Holtec 获美国能源部 4 亿美元资助，用于 Palisades 厂址双机组 SMR-300 首堆部署（自述）。'});
  S('n7',{t:'Centrus Energy Secures Contract Extension from Department of Energy to Continue HALEU Prod',p:'Centrus Energy',d:'2025-06-20',u:'https://investors.centrusenergy.com/news-releases/news-release-details/centrus-energy-secures-contract-extension-department-energy',k:'官方',sum:'Centrus 的美国能源部 HALEU 合同延期；合同第二阶段要求到 2025 年 6 月 30 日再生产 900 千'});
  S('n8',{t:'“玲龙一号”全球首堆核心模块——“玲龙之心”就位',p:'生态环境部',d:'2023-08-11',u:'https://nnsa.mee.gov.cn/ywdt/hyzx/202308/t20230811_1038401.html',k:'机构',sum:'国家核安全局：玲龙一号把直流蒸汽发生器、主管道冷段、热段、过渡段和主泵泵壳都整合进了压力容器。'});
  S('n9',{t:'玲龙一号全球首堆“大脑”正式启动',p:'国家核安全局',d:'2024-05-23',u:'https://nnsa.mee.gov.cn/ywdt/hyzx/202405/t20240523_1073935.html',k:'机构',sum:'玲龙一号全球首堆的核电厂主控室于 2024 年 5 月 21 日启动投用。'});
  S('n10',{t:'Small Modular Reactors: Update on International Technology Development Activities (slide 1',p:'IAEA',d:'',u:'https://nucleus.iaea.org/sites/INPRO/df13/Presentations/007_Advances%20in%20Small%20Modular%20Reactor%20Technology%20developments.pdf',k:'机构',sum:'IAEA 资料把 IRIS、mPower、西屋 SMR、CAREM 列为采用内置式控制棒驱动机构的设计。'});
  S('n11',{t:'Release of the NEA Small Modular Reactor Digital Dashboard: Fourth Edition',p:'OECD NEA',d:'2026-09-28',u:'https://oecd-nea.org/jcms/pl_122015/release-of-the-nea-small-modular-reactor-digital-dashboard-fourth-edition',k:'机构',sum:'OECD NEA 小堆仪表盘追踪的全球小堆与微堆项目（2026 年第 4 版，其中 95 个纳入评估）'});
  S('n12',{t:'筑牢核电“粮食安全”，锻造核燃料自主可控产业链',p:'光明网',d:'2026-04-22',u:'https://tech.gmw.cn/2026-04/22/content_38724664.htm',k:'媒体',sum:'西部新锆生产的 N36 锆合金管材送往中核建中，组装为 CF 系列燃料组件，用于“华龙一号”“玲龙一号”。'});
  S('n13',{t:'“玲龙一号”装料在即 海南核电详解全球首堆安全逻辑',p:'中国新闻网',d:'2026-10-01',u:'https://www.chinanews.com.cn/cj/2026/10-01/10706655.shtml',k:'媒体',sum:'玲龙一号采用数道非能动安全系统，可实现事故后 72 小时内无人工干预。'});
  S('n14',{t:'Doosan Enerbility Signs Reservation Agreement with X-energy for Core Materials of 16 SMR U',p:'Doosan Enerbility',d:'2025-12-12',u:'https://www.doosan.com/en/media-center/press-release_view?id=20172760',k:'官方',sum:'斗山能源与 X-energy 签订锻件预订协议，提前锁定用于 16 台 Xe-100 主设备的锻件（自述）。'});
  S('n15',{t:'U.S. Department of Energy Awards $2.7 Billion to Restore American Uranium Enrichment',p:'U.S. DOE',d:'2026-01-05',u:'https://www.energy.gov/articles/us-department-energy-awards-27-billion-restore-american-uranium-enrichment',k:'机构',sum:'美国能源部未来十年加强本土铀浓缩服务的投入（2026 年 1 月宣布）'});
  S('n16',{t:'“玲龙一号”全球首堆，非核冲转一次成功！',p:'哈电集团',d:'2025-12-25',u:'https://www.harbin-electric.com/info/1381/240191.htm',k:'官方',sum:'玲龙一号汽轮机为哈电汽轮机公司自主研制的 125 兆瓦等级凝汽式、单轴、单背压、过热蒸汽机组（自述）。'});
  S('n17',{t:'“玲龙一号”全球首堆4台核主泵全部实现验收交付！',p:'哈电集团',d:'2025-05-14',u:'https://www.harbin-electric.com/info/2721/232711.htm',k:'官方',sum:'哈电研制的玲龙一号主泵为核安全 1 级单速立式全密封泵，全球首堆 4 台主泵已验收交付（自述）。'});
  S('n18',{t:'The Path to a New Era for Nuclear Energy',p:'IEA',d:'2025',u:'https://www.iea.org/reports/the-path-to-a-new-era-for-nuclear-energy/outlook-for-nuclear-investment',k:'机构',sum:'IEA 既定政策情景下 2050 年全球小堆装机（预测）'});
  S('n19',{t:'NRC Approves Standard Design for NuScale US460 Small Modular Reactor',p:'U.S. NRC',d:'2025-05-29',u:'https://www.nrc.gov/cdn/doc-collection-news/2025/25-033.pdf',k:'机构',sum:'NRC：NuScale US460 为每模块 77 兆瓦的小堆，部分基于 US600 设计；6 个模块合计约 460 兆'});
  S('n20',{t:'NuScale Plant Design Overview (CP-0603-8892-F01-R0)',p:'U.S. NRC',d:'2014-11-07',u:'https://www.nrc.gov/docs/ML1432/ML14329B308.pdf',k:'机构',sum:'NRC 2014 年文件：NuScale 多模块电站各模块按 24 个月错峰换料，每个模块 37 组燃料组件。'});
  S('n21',{t:'NuScale Standard Plant Design Certification Application, Chapter Four: Reactor, Part 2 - T',p:'U.S. NRC',d:'2016-12',u:'https://www.nrc.gov/docs/ML1701/ML17013A274.pdf',k:'机构',sum:'NuScale 燃料组件为 17×17 型，长度约为典型压水堆组件的一半。'});
  S('n22',{t:'NuScale response to NRC RAI eRAI No. 9310 (RAIO-0718-61094), FSAR Tier 2 Sec. 3.9.5.1',p:'U.S. NRC',d:'2018-07-26',u:'https://www.nrc.gov/docs/ML1820/ML18207A526.pdf',k:'机构',sum:'NuScale 下堆芯板焊接在堆芯吊篮底部。'});
  S('n23',{t:'ACRS Presentation: NuScale Chapter 4, Reactor Overview (PM-0419-65096 Rev. 0)',p:'U.S. NRC',d:'2019-04-17',u:'https://www.nrc.gov/docs/ML1910/ML19105A131.pdf',k:'机构',sum:'NuScale 控制棒驱动机构的部件和材料与现有压水堆磁力提升式驱动机构一致。'});
  S('n24',{t:'NRC SER, NuScale DCA Chapter 5, Reactor Coolant System and Connecting Systems',p:'U.S. NRC',d:'',u:'https://www.nrc.gov/docs/ML1910/ML19106A053.pdf',k:'机构',sum:'NRC：NuScale 设计依靠自然循环，不设反应堆冷却剂泵，也没有外部主管道。'});
  S('n25',{t:'NuScale DCA Chapter 12, Radiation Protection, Part 2 Tier 2, Rev. 3',p:'U.S. NRC',d:'2019-08',u:'https://www.nrc.gov/docs/ML1924/ML19241A420.pdf',k:'机构',sum:'NuScale 反应堆压力容器选用锻造低合金钢 ASME SA-508。'});
  S('n26',{t:'NRC SER, NuScale DCA Chapter 4, Reactor',p:'U.S. NRC',d:'',u:'https://www.nrc.gov/docs/ML1933/ML19336B593.pdf',k:'机构',sum:'NuScale 堆芯仪表系统由 48 个自给能中子探测器组成，分为 12 串。'});
  S('n27',{t:'NuFuel-HTP2 Fuel and Control Rod Assembly Designs (TR-0816-51127-NP, Rev. 3)',p:'U.S. NRC',d:'2019-12',u:'https://www.nrc.gov/docs/ML1935/ML19353A719.pdf',k:'机构',sum:'NuFuel-HTP2 的 HMP 定位格架用低钴沉淀硬化 Alloy 718 带材制造。'});
  S('n28',{t:'NuScale DCA Chapter Four: Reactor, Part 2 Tier 2, Rev. 5',p:'U.S. NRC',d:'2020-07',u:'https://www.nrc.gov/docs/ML2022/ML20224A492.pdf',k:'机构',sum:'NuScale 在部分 UO2 芯块中均匀掺入氧化钆（Gd2O3）作为可燃毒物。'});
  S('n29',{t:'NuScale US460 Plant SDA Application, Chapter Six, Engineered Safety Features, Rev. 0',p:'U.S. NRC',d:'2022-12-31',u:'https://www.nrc.gov/docs/ML2236/ML22365A021.pdf',k:'机构',sum:'NuScale 安全壳容器由马氏体不锈钢和奥氏体不锈钢组合制造。'});
  S('n30',{t:'NuFuel-HTP2 Fuel and Control Rod Assembly Designs, TR-117605-NP Rev 0',p:'U.S. NRC',d:'2022-12',u:'https://www.nrc.gov/docs/ML2330/ML23304A336.pdf',k:'机构',sum:'NuScale 每组控制棒组件含 24 根控制棒，固定在不锈钢星形架上；控制棒包壳为不锈钢，内装银铟镉和碳化硼吸收体。'});
  S('n31',{t:'ACRS Subcommittee Meeting US460 SDA Application Chapters 7, 9, 12, and 18 (PM-172558)',p:'U.S. NRC',d:'2024-08-22',u:'https://www.nrc.gov/docs/ML2423/ML24232A228.pdf',k:'机构',sum:'NuScale US460 反应堆厂房行车起吊能力由 850 吨提高到 950 吨。'});
  S('n32',{t:'NuFuel-HTP2 Fuel and Control Rod Assembly Designs, TR-117605-NP Rev 1',p:'U.S. NRC',d:'2025-03',u:'https://www.nrc.gov/docs/ML2507/ML25073A126.pdf',k:'机构',sum:'NuFuel-HTP2 组件由 5 层定位格架、24 根导向管和上下管座支撑。'});
  S('n33',{t:'NuScale Plant Design Overview (NP-ER-0000-1198, Rev. 0)',p:'U.S. NRC',d:'2012-08',u:'https://www.nrc.gov/docs/ml1221/ml12216a392.pdf',k:'机构',sum:'NRC 2012 年文件：NuScale 设计在一个主控室里设有管理全部 12 台机组的控制台。'});
  S('n34',{t:'NRC Issues First Commercial Reactor Construction Approval in 10 Years For TerraPower in Wy',p:'U.S. NRC',d:'2026-03-04',u:'https://www.nrc.gov/sites/default/files/cdn/doc-collection-news/2026/26-028.pdf',k:'机构',sum:'NRC 授权工作人员向 TerraPower 子公司颁发 Kemmerer 1 号机组建造许可证。'});
  S('n35',{t:'NuScale Small Modular Reactor Integration for Hydrogen and Ammonia Production (WP-178373 R',p:'NuScale Power',d:'2025-02-25',u:'https://www.nuscalepower.com/hubfs/Website/Files/Technical%20Publications/nuscale-small-modular-reactor-integration-for-hydrogen-and-ammonia-production.pdf',k:'官方',sum:'NuScale 称其空冷凝汽器（另有湿冷方案）可承受 100% 汽轮机蒸汽旁路（自述）。'});
  S('n36',{t:'Framatome and NuScale Power Contract to Support Global Supply Chain and Accelerate Fuel De',p:'NuScale Power',d:'2026-03-10',u:'https://www.nuscalepower.com/press-releases/2026/framatome-and-nuscale-power-contract-to-support-global-supply-chain-and-accelerate-fuel-delivery',k:'官方',sum:'NuFuel-HTP2 采用法马通的 HTP 燃料和定位格架技术；法马通将为 NuScale 首个美国客户生产至少 44'});
  S('n37',{t:'The NuScale Power Module | NuScale Power',p:'NuScale Power',d:'',u:'https://www.nuscalepower.com/products/nuscale-power-module',k:'官方',sum:'NuScale 称其模块为 76 英尺×15 英尺的圆柱形安全壳，内装反应堆和蒸汽发生器，总重约 700 吨，分三段出厂'});
  S('n38',{t:'Rolls-Royce SMR and Siemens Energy partner in Small Modular Reactor deployment',p:'Rolls-Royce SMR',d:'',u:'https://www.rolls-royce-smr.com/press/rolls-royce-smr-and-siemens-energy-partner-in-small-modular-reactor-deployment',k:'官方',sum:'Rolls-Royce SMR 选定西门子能源为其全球汽轮机系统合作伙伴（自述）。'});
  S('n39',{t:'Rolls-Royce SMR secures contractual certainty to build Europe’s first SMR fleet',p:'Rolls-Royce SMR',d:'',u:'https://www.rolls-royce-smr.com/press/rolls-royce-smr-secures-contractual-certainty-to-build-europes-first-smr-fleet',k:'官方',sum:'Rolls-Royce SMR 称合同解锁其在 Wylfa 的首批 3 台机组交付，国家财富基金提供最高 5.99 亿英'});
  S('n40',{t:'Cold testing of Chinese SMR completed',p:'World Nuclear News',d:'2025-10-16',u:'https://www.world-nuclear-news.org/articles/cold-testing-of-chinese-smr-completed',k:'媒体',sum:'玲龙一号完成一回路冷态功能试验，验证一回路压力边界的完整性和密封性。'});
  S('n41',{t:'Major contracts awarded for OPG SMR and life extension projects',p:'World Nuclear News',d:'2025-01-28',u:'https://www.world-nuclear-news.org/articles/major-contracts-awarded-for-opg-smr-and-life-extension-projects',k:'媒体',sum:'BWXT 获得首台 BWRX-300 反应堆压力容器制造合同。'});
  S('n42',{t:'Outer dome installed on Chinese small modular nuclear reactor',p:'World Nuclear News',d:'2024-02-07',u:'https://www.world-nuclear-news.org/articles/outer-dome-installed-on-chinese-small-modular-nucl',k:'媒体',sum:'玲龙一号反应堆厂房外穹顶吊装就位，厂房主体结构完工；外壳约 550 吨。'});
  S('n43',{t:'Skanska to produce prototype aseismic bearing for Rolls-Royce SMR',p:'World Nuclear News',d:'2026-01-15',u:'https://www.world-nuclear-news.org/articles/skanska-to-produce-prototype-aseismic-bearing-for-rolls-royce-smr',k:'媒体',sum:'Rolls-Royce SMR 与 Skanska 合作制造隔震支座原型，用来验证其隔震支座技术和模块化建造（自述）。'});
  S('n44',{t:'Urenco USA marks first commercial LEU+ production',p:'World Nuclear News',d:'2026-11-03',u:'https://www.world-nuclear-news.org/articles/urenco-usa-marks-first-commercial-leu-production',k:'媒体',sum:'Urenco USA 获 NRC 授权，可在新墨西哥州设施把铀浓缩到最高 10% U-235，并在安装 70 万 SWU'});
  S('n45',{t:'Urenco USA produces first LEU+ fuel',p:'World Nuclear News',d:'2025-12-18',u:'https://www.world-nuclear-news.org/articles/urenco-usa-produces-first-leu-fuel',k:'媒体',sum:'Urenco USA 首次生产出 U-235 富集度 8.5% 的铀（自述）。'});
  S('n46',{t:'Amazon Invests in X-energy to Support Advanced Small Modular Nuclear Reactors and Expand C',p:'X-energy',d:'2024-10-16',u:'https://x-energy.com/news/amazon-invests-in-x-energy-to-support-advanced-small-modular-nuclear-reactors-and-expand-carbon-free-power/',k:'官方',sum:'Amazon 支持 Energy Northwest 在华盛顿州中部的首期 320 兆瓦项目（4 台 Xe-100，可扩'});
  S('n47',{t:'Google and Elementl Power are collaborating to advance nuclear energy site development',p:'Google',d:'2025-05-07',u:'https://blog.google/feed/google-and-elementl-nuclear-energy-site-development/',k:'官方',sum:'Google 宣布为 Elementl 提供早期资金，在美国筹备 3 处先进核能项目潜在厂址，每处目标装机至少 600 '});
  S('n48',{t:'PSR Part B Chapter 1: Reactor Coolant System and Engineered Safety Features (HI-2240337 R0',p:'Holtec Britain',d:'2024-09-30',u:'https://gda.holtecbritain.com/wp-content/uploads/2024/10/PSR-Part-B-Chapter-1-Reactor-Coolant-System-and-Engineered-Safety-Features.pdf',k:'官方',sum:'Holtec SMR-300 压力容器顶盖用预紧的高强度合金钢紧固件与筒体连接，实现双垫片密封（自述）。'});
  S('n49',{t:'PSR Part B Chapter 2: Reactor (HI-2240776 R0)',p:'Holtec Britain',d:'2024-09-30',u:'https://gda.holtecbritain.com/wp-content/uploads/2024/10/PSR-Part-B-Chapter-2-Reactor.pdf',k:'官方',sum:'Holtec SMR-300 下部堆内构件包括堆芯吊篮法兰、吊篮筒体、辐照监督管篮和下支承板等（自述）。'});
  S('n50',{t:'PSR Part B Chapter 1: Reactor Coolant System and Engineered Safety Features (HI-2240337 R1',p:'Holtec Britain',d:'2025-09-23',u:'https://gda.holtecbritain.com/wp-content/uploads/2025/09/Holtec-SMR-GDA-PSR-Part-B-Chapter-1-Reactor-Coolant-System-Engineered-Safety-Features.pdf',k:'官方',sum:'Holtec SMR-300 堆芯加热后的冷却剂穿过上堆芯板，进入上堆芯板与堆芯吊篮等围成的上腔室（自述）。'});
  S('n51',{t:'Environment, Safety, Security and Safeguards Case Version 3, Tier 1, Chapter 1: Introducti',p:'Rolls-Royce SMR',d:'2025-08',u:'https://gda.rolls-royce-smr.com/assets/documents/documents/chapter-1-v3---introduction-public-issue.pdf',k:'官方',sum:'Rolls-Royce SMR 上部堆内构件设有上堆芯板，通过支承柱与上腔室隔板相连（自述）。'});
  S('n52',{t:'E3S Case Chapter 4: Reactor (Fuel & Core), Issue 1',p:'Rolls-Royce SMR',d:'',u:'https://gda.rolls-royce-smr.com/assets/documents/documents/rr-smr-e3s-case-chapter-4---reactor-(fuel-&-core)-issue-1-gda-publication.pdf',k:'官方',sum:'Rolls-Royce SMR 的堆芯吊篮在压力容器内把冷却剂从入口向下导向流量分配装置（自述）。'});
  S('n53',{t:'Environment, Safety, Security and Safeguards Case Version 2, Tier 1, Chapter 4: Reactor (F',p:'Rolls-Royce SMR',d:'2024-05',u:'https://gda.rolls-royce-smr.com/assets/documents/documents/rr-smr-e3s-case-chapter-4---reactor-fuel-and-core-v2-public-issue-clean.pdf',k:'官方',sum:'Rolls-Royce SMR 标准燃料组件为 17×17 阵列，含 264 根燃料棒、24 根导向管和 1 根仪表管（'});
  S('n54',{t:'Small Modular Reactor - Holtec International',p:'Holtec International',d:'2026-11-05',u:'https://holtecinternational.com/products-and-services/smr/',k:'官方',sum:'Holtec SMR-300 把乏燃料水池布置在安全壳结构内，并配套 Holtec 的干式乏燃料贮存技术（自述）。'});
  S('n55',{t:'开展全球首堆“玲龙一号”钢制安全壳打压试验监督',p:'国家核安全局',d:'2025-09-25',u:'https://nnsa.mee.gov.cn/ywdt/gzdt/202509/t20250925_1128267.html',k:'机构',sum:'海南昌江玲龙一号示范工程完成安全壳泄漏率试验。'});
  S('n56',{t:'核电装备制造产业的现状和成绩_国家核安全局',p:'国家核安全局',d:'2025-08-18',u:'https://nnsa.mee.gov.cn/ztzl/haqshmhsh/haqrdmyyt/202508_36642/202508/t20250818_1125631.html',k:'机构',sum:'中国一重完成海南昌江玲龙一号首堆反应堆压力容器的制造。'});
  S('n57',{t:'New NEA Small Modular Reactor Dashboard edition reveals global expansion of SMR deployment',p:'OECD NEA',d:'2025-07-22',u:'https://oecd-nea.org/jcms/pl_108268/new-nea-small-modular-reactor-dashboard-edition-reveals-global-expansion-of-smr-deployment',k:'机构',sum:'OECD NEA 报告：全球已有 7 种小堆设计处于运行或在建状态，另有 51 种在 15 个国家处于预许可或许可程序中'});
  S('n58',{t:'Final Investment Decision taken for Romanian SMR project',p:'World Nuclear News',d:'2026-02-13',u:'https://world-nuclear-news.org/articles/final-investment-decision-taken-for-romanias-smrs',k:'媒体',sum:'罗马尼亚 Nuclearelectrica 股东批准 Doicești 小堆项目最终投资决定；项目为 6 个 NuSca'});
  S('n59',{t:'Oklo signs power agreement with data centre developer',p:'World Nuclear News',d:'2024-12-18',u:'https://world-nuclear-news.org/articles/oklo-signs-power-agreement-with-data-centre-developer',k:'媒体',sum:'Oklo 与数据中心运营商 Switch 签署非约束性主购电协议，计划到 2044 年部署 12 吉瓦 Aurora 电'});
  S('n60',{t:'Rolls-Royce SMR named as UK’s selected technology',p:'World Nuclear News',d:'2025-06-10',u:'https://world-nuclear-news.org/articles/rolls-royce-smr-named-as-uks-selected-technology',k:'媒体',sum:'经两年遴选，Rolls-Royce SMR 被选为英国首批小堆建设的首选竞标方；单机 470 兆瓦。'});
  S('n61',{t:'How Amazon is helping to build one of the first modular nuclear reactor facilities in the ',p:'Amazon',d:'2025-10-16',u:'https://www.aboutamazon.com/news/sustainability/amazon-smr-nuclear-energy',k:'官方',sum:'Amazon 披露与 Energy Northwest 合作的 Cascade 项目：一期 4 台 Xe-100、320'});
  S('n62',{t:'Centrus signs contract with Department of Energy for $900 million award; intends to transi',p:'Centrus Energy',d:'2026-07-01',u:'https://www.centrusenergy.com/news/centrus-signs-contract-with-department-of-energy-for-900-million-award-intends-to-transition-haleu-production-cascade-to-commercial-operation/',k:'官方',sum:'Centrus 称已于 6 月中旬提前两周完成美国能源部合同最后一批 900 千克 HALEU（六氟化铀形态）生产（自述'});
  S('n63',{t:'Darlington New Nuclear Project',p:'CNSC',d:'',u:'https://www.cnsc-ccsn.gc.ca/eng/reactors/new-reactor-power-plant-projects/new-reactor-power-plant-facilities/darlington-new-nuclear-project/',k:'机构',sum:'加拿大核安全委员会授权 OPG 在达灵顿新核电厂址建造 1 台 BWRX-300 反应堆（建造许可证）。'});
  S('n64',{t:'《习近平经济思想研究》刊发张彦军署名文章-东方电气股份有限公司',p:'东方电气集团',d:'2025-04-08',u:'https://www.dec-ltd.cn/info/1515/12500.htm',k:'官方',sum:'东方电气承制的玲龙一号全球首堆稳压器于 2023 年 6 月 30 日发运（自述）。'});
  S('n65',{t:'U.S. Department of Energy to Distribute First Amounts of HALEU to U.S. Advanced Reactor De',p:'U.S. DOE',d:'2025-04-09',u:'https://www.energy.gov/articles/us-department-energy-distribute-first-amounts-haleu-us-advanced-reactor-developers',k:'机构',sum:'美国能源部向 TRISO-X、Kairos Power、Radiant、西屋、TerraPower 5 家开发商作出有条'});
  S('n66',{t:'BWRX-300 UK GDA Chapter 4 - Reactor (NEDO-34166 Rev C)',p:'GE Vernova',d:'2025-07',u:'https://www.gevernova.com/content/dam/gevernova-nuclear/global/en_us/documents/uk-smr/en/14.pdf',k:'官方',sum:'GE Vernova BWRX-300 燃料棒在制造时内部充氦加压，以减轻包壳蠕变塌陷、促进传热（自述）。'});
  S('n67',{t:'BWRX-300 UK GDA Chapter 5 - Reactor Coolant System and Associated Systems (NEDO-34167 Rev ',p:'GE Vernova',d:'2025-07',u:'https://www.gevernova.com/content/dam/gevernova-nuclear/global/en_us/documents/uk-smr/en/15.pdf',k:'官方',sum:'GE Vernova BWRX-300 压力容器由锻造筒环焊接而成，可拆卸顶盖经顶盖法兰、密封件和螺栓连接（自述）。'});
  S('n68',{t:'BWRX-300 UK GDA Chapter 18 - Human Factors Engineering (NEDO-34190 Rev B)',p:'GE Vernova',d:'2025-07',u:'https://www.gevernova.com/content/dam/gevernova-nuclear/global/en_us/documents/uk-smr/en/38.pdf',k:'官方',sum:'GE Vernova BWRX-300 的隔离冷凝器系统水池和乏燃料水池水量足以提供 7 天的衰变热排出和燃料冷却（自述'});
  S('n69',{t:'Google, Kairos Power, TVA Collaborate to Meet America’s Growing Energy Needs',p:'Kairos Power',d:'2025-08-18',u:'https://www.kairospower.com/updates/google-kairos-power-tva-collaborate-to-meet-americas-growing-energy-needs',k:'官方',sum:'Kairos Power 称橡树岭 Hermes 2 电厂将向 TVA 电网输送最多 50 兆瓦电力，该电网为 Goog'});
  S('n70',{t:'“玲龙一号”全球首堆核心模块安装成功',p:'新华网',d:'2023-08-10',u:'http://www.news.cn/2023-08/10/c_1129796931.htm',k:'媒体',sum:'玲龙一号全球首堆压力容器、蒸发器等关键设备经近 6 小时安装一步到位，安装进入高峰期。'});
  S('n71',{t:'筑牢核电“心脏” 锻造自主链条——我国核燃料组件全产业链自主化探访纪实',p:'新华网',d:'2026-04-24',u:'https://www.news.cn/energy/20260424/ffcaba331f5f45d981001b34ec30dcfa/c.html',k:'媒体',sum:'中核建中宜宾核燃料元件基地承担燃料组件制造，组装车间用机械臂集成组装燃料组件；燃料组件总产量已突破 3 万组。'});
  S('n72',{t:'“玲龙一号”全球首堆核心模块在大连完工',p:'新华网',d:'2023-07-13',u:'https://www.news.cn/politics/2023-07/13/c_1129748104.htm',k:'媒体',sum:'玲龙一号一体化核心模块制造突破了主泵接管狭小空间内隔板焊接和蒸汽发生器高精度安装等关键技术。'});
  S('n73',{t:'四中全会精神在基层丨“玲龙一号”为科技自立自强注入“核”动力',p:'新华网',d:'2026-01-16',u:'https://www.news.cn/politics/20260116/a254e38518a54d68ab6d82e632f150d8/c.html',k:'媒体',sum:'2021 年 7 月开工的玲龙一号安装进度完成 90%，进入核心设备调试阶段，预计 2026 年并网（预测）。'});
  S('n74',{t:'NRC To Issue Construction Permits for Kairos Hermes 2 Test Facility in Tennessee',p:'U.S. NRC',d:'2024-11-20',u:'https://www.nrc.gov/about-nrc/news-releases/2024/nrc-issue-construction-permits-kairos-hermes-2-test-facility-tennessee',k:'机构',sum:'NRC 宣布将为 Kairos Power 在橡树岭的 Hermes 2 设施颁发建造许可证（拟颁发）。'});
  S('n75',{t:'NRC Issues First Construction Permit in Nearly 60 Years for High-Temperature Gas-Cooled Re',p:'U.S. NRC',d:'2026-11-09',u:'https://www.nrc.gov/about-nrc/news-releases/2026/26-083',k:'机构',sum:'NRC 向得克萨斯州卡尔霍恩县的 Long Mott 核电站颁发建造许可证（规划 4 台 Xe-100；该许可不授权运行'});
  S('n76',{t:'ČEZ and Rolls-Royce SMR sign Temelín early works agreement',p:'World Nuclear News',d:'2025-07-18',u:'https://www.world-nuclear-news.org/articles/cez-and-rolls-royce-smr-sign-temelin-early-works-agreement',k:'媒体',sum:'捷克 ČEZ 持有 Rolls-Royce SMR 20% 股份，并与之签署泰梅林早期工程协议；计划在捷克安装最多 3 '});
  S('n77',{t:'Clinch River application accepted for review',p:'World Nuclear News',d:'2025-07-11',u:'https://www.world-nuclear-news.org/articles/clinch-river-application-accepted-for-review',k:'媒体',sum:'NRC 受理 TVA 在 Clinch River 厂址建造 BWRX-300 的建造许可证申请并开始审查，审查周期 1'});
  S('n78',{t:'Meta announces ’landmark’ agreements for new nuclear',p:'World Nuclear News',d:'2026-01-09',u:'https://www.world-nuclear-news.org/articles/meta-announces-landmark-agreements-for-new-nuclear',k:'媒体',sum:'Meta 宣布与 Vistra、TerraPower、Oklo 签署新协议，预计到 2035 年支持最多 6.6 吉瓦新'});
  S('n79',{t:'Second part of construction permit application submitted for SMRs at Palisades',p:'World Nuclear News',d:'2026-10-02',u:'https://www.world-nuclear-news.org/articles/second-part-of-construction-permit-application-submitted-for-pioneer-smrs',k:'媒体',sum:'Holtec 向 NRC 提交 Palisades 两台 SMR-300 建造许可证申请的第二部分（初步安全分析报告）。'});
  S('n80',{t:'TRISO approval, HALEU pact advance US nuclear fuel',p:'World Nuclear News',d:'2026-07-27',u:'https://www.world-nuclear-news.org/articles/triso-approval-haleu-pact-advance-us-nuclear-fuel',k:'媒体',sum:'法马通 2024 年 9 月向 NRC 申请修订许可证，把工厂可处理的铀富集度上限从 6.5% 提高到 10%。'});
  S('n81',{t:'UK aims for Urenco-built HALEU facility by 2031',p:'World Nuclear News',d:'2024-05-08',u:'https://www.world-nuclear-news.org/articles/uk-aims-for-urenco-built-haleu-facility-by-2031',k:'媒体',sum:'英国政府资助 Urenco 1.96 亿英镑建设 HALEU 设施，目标 2031 年前产能最多每年 10 吨（预测）。'});
  S('n82',{t:'US regulator issues licence for TRISO-X fuel facility',p:'World Nuclear News',d:'2026-02-16',u:'https://www.world-nuclear-news.org/articles/us-regulator-issues-licence-for-triso-x-fuel-facility',k:'媒体',sum:'TRISO-X 首座燃料制造设施 TX-1 于 2025 年 11 月在橡树岭开工；NRC 已授予其特殊核材料许可证，初'});
  F('smr_rpv','core','IAEA 小堆目录：玲龙一号（ACP100）堆芯由 57 组 17×17 方形燃料组件组成，堆芯总长 2.15 米。','n1');
  ST('smr_core','57 组','玲龙一号（ACP100）堆芯的燃料组件数量（机构）','n1');
  U('smr_plant','module','中核集团','中国','玲龙一号（ACP100）研发与示范工程','A',['n1']);
  F('smr_rpv','riser','IAEA 资料：阿根廷 CAREM 一体化压水堆中，堆芯加热冷却剂，冷却剂随之沿上升段向上流动。','n2');
  F('smr_rpv','pzr','IAEA 资料：CAREM 压力容器内的大体积蒸汽空间充当一体化稳压器，也有助于阻尼压力扰动。','n3');
  TL('2024-10-14','deal','Google 与 Kairos Power 签署从多座小堆购电的企业协议，称是全球首份；规模最多 500 兆瓦，首座目标 2030 年上线（自述）。','n4');
  F('smr_rpv','sg','IAEA 小堆资料（2018 版）：玲龙一号（ACP100）采用内置套管式直流蒸汽发生器的一体化反应堆，核岛建在地下。','n5');
  TL('2025-12-02','project','Holtec 获美国能源部 4 亿美元资助，用于 Palisades 厂址双机组 SMR-300 首堆部署（自述）。','n6');
  TL('2025-06-20','fuel','Centrus 的美国能源部 HALEU 合同延期；合同第二阶段要求到 2025 年 6 月 30 日再生产 900 千克 HALEU（自述）。','n7');
  F('smr_rpv','vessel','国家核安全局：玲龙一号把直流蒸汽发生器、主管道冷段、热段、过渡段和主泵泵壳都整合进了压力容器。','n8');
  F('smr_plant','cr','玲龙一号全球首堆的核电厂主控室于 2024 年 5 月 21 日启动投用。','n9');
  TL('2024-05-21','project','玲龙一号全球首堆主控室启动投用。','n9');
  F('smr_rpv','crdm','IAEA 资料把 IRIS、mPower、西屋 SMR、CAREM 列为采用内置式控制棒驱动机构的设计。','n10');
  ST('smr_plant','156 个','OECD NEA 小堆仪表盘追踪的全球小堆与微堆项目（2026 年第 4 版，其中 95 个纳入评估）（机构）','n11');
  TL('2026-09-28','policy','OECD NEA 发布第 4 版小堆仪表盘，追踪全球 156 个小堆与微堆项目。','n11');
  F('smr_fa','clad','西部新锆生产的 N36 锆合金管材送往中核建中，组装为 CF 系列燃料组件，用于“华龙一号”“玲龙一号”。','n12');
  U('smr_fa','clad','西部新锆','中国','N36 锆合金包壳管','A',['n12']);
  U('smr_fa','rod','中核建中','中国','CF 系列燃料组件制造','A',['n12']);
  F('smr_plant','passive','玲龙一号采用数道非能动安全系统，可实现事故后 72 小时内无人工干预。','n13');
  F('smr_rpv','vessel','斗山能源与 X-energy 签订锻件预订协议，提前锁定用于 16 台 Xe-100 主设备的锻件（自述）。','n14');
  U('smr_rpv','vessel','斗山能源','韩国','反应堆主设备锻件','A',['n14']);
  ST('smr_fa','27 亿美元','美国能源部未来十年加强本土铀浓缩服务的投入（2026 年 1 月宣布）（机构）','n15');
  TL('2026-01-05','fuel','美国能源部宣布投入 27 亿美元，在未来十年加强本土铀浓缩服务，含 HALEU。','n15');
  F('smr_plant','turbine','玲龙一号汽轮机为哈电汽轮机公司自主研制的 125 兆瓦等级凝汽式、单轴、单背压、过热蒸汽机组（自述）。','n16');
  U('smr_plant','turbine','哈电集团','中国','玲龙一号汽轮机','A',['n16']);
  F('smr_plant','generator','玲龙一号汽轮发电机为哈电电机公司自主研制的空冷汽轮发电机（自述）。','n16');
  U('smr_plant','generator','哈电集团','中国','玲龙一号空冷汽轮发电机','A',['n16']);
  F('smr_plant','condenser','哈电称为玲龙一号配套的凝汽器采用模块化设计（自述）。','n16');
  U('smr_plant','condenser','哈电集团','中国','玲龙一号凝汽器','A',['n16']);
  F('smr_rpv','pump','哈电研制的玲龙一号主泵为核安全 1 级单速立式全密封泵，全球首堆 4 台主泵已验收交付（自述）。','n17');
  U('smr_rpv','pump','哈电集团','中国','玲龙一号主泵','A',['n17']);
  ST('smr_plant','40 GW','IEA 既定政策情景下 2050 年全球小堆装机（机构，预测）','n18');
  F('smr_plant','module','NRC：NuScale US460 为每模块 77 兆瓦的小堆，部分基于 US600 设计；6 个模块合计约 460 兆瓦。','n19');
  ST('smr_plant','77 兆瓦','NuScale US460 单模块电功率（机构）','n19');
  U('smr_plant','module','NuScale Power','美国','US460 小堆设计','A',['n19']);
  F('smr_plant','passive','NRC：US460 继续利用对流、重力等自然“非能动”过程。','n19');
  TL('2025-05-29','license','NRC 批准 NuScale US460 小堆的标准设计（standard design approval）；建厂仍需用户另行申请许可。','n19');
  F('smr_core','fa','NRC 2014 年文件：NuScale 多模块电站各模块按 24 个月错峰换料，每个模块 37 组燃料组件。','n20');
  F('smr_core','fa','NuScale 燃料组件为 17×17 型，长度约为典型压水堆组件的一半。','n21');
  F('smr_core','baffle','NuScale 堆芯外围是不锈钢重型中子反射层，可提高燃料利用率。','n21');
  F('smr_fa','guide','NuFuel-HTP2 组件的 MONOBLOC 导向管用 Zircaloy-4 制造。','n21');
  F('smr_core','lowerplate','NuScale 下堆芯板焊接在堆芯吊篮底部。','n22');
  F('smr_rpv','crdm','NuScale 控制棒驱动机构的部件和材料与现有压水堆磁力提升式驱动机构一致。','n23');
  F('smr_rpv','pump','NRC：NuScale 设计依靠自然循环，不设反应堆冷却剂泵，也没有外部主管道。','n24');
  F('smr_rpv','vessel','NuScale 反应堆压力容器选用锻造低合金钢 ASME SA-508。','n25');
  F('smr_rpv','sg','NuScale 蒸汽发生器传热管选用 Alloy 690，看重其抗一回路水应力腐蚀开裂和传热性能。','n25');
  F('smr_core','instr','NuScale 堆芯仪表系统由 48 个自给能中子探测器组成，分为 12 串。','n26');
  ST('smr_core','48 个','NuScale 堆芯仪表系统的自给能中子探测器数量（机构）','n26');
  F('smr_fa','grid','NuFuel-HTP2 的 HMP 定位格架用低钴沉淀硬化 Alloy 718 带材制造。','n27');
  F('smr_fa','topnozzle','NuFuel-HTP2 上管座为 304L 不锈钢框架，与反应堆上部堆内构件配合；压紧片簧组用 Alloy 718 夹紧螺钉固定在上管座上。','n27');
  F('smr_fa','guide','位于 17×17 阵列中心的仪表管用 Zircaloy-4 制造，内外径恒定。','n27');
  F('smr_core','burnable','NuScale 在部分 UO2 芯块中均匀掺入氧化钆（Gd2O3）作为可燃毒物。','n28');
  F('smr_plant','containment','NuScale 安全壳容器由马氏体不锈钢和奥氏体不锈钢组合制造。','n29');
  F('smr_core','rcca','NuScale 每组控制棒组件含 24 根控制棒，固定在不锈钢星形架上；控制棒包壳为不锈钢，内装银铟镉和碳化硼吸收体。','n30');
  ST('smr_core','24 根','NuScale 每组控制棒组件的控制棒数量（机构）','n30');
  F('smr_fa','pellet','NuScale 燃料为 UO2，U-235 富集度最高 4.95%（重量），部分芯块均匀掺入氧化钆。','n30');
  ST('smr_fa','4.95%','NuScale 燃料 U-235 最高富集度（重量百分比）（机构）','n30');
  F('smr_fa','clad','NuFuel-HTP2 燃料棒包壳为 M5 先进锆合金。','n30');
  F('smr_plant','crane','NuScale US460 反应堆厂房行车起吊能力由 850 吨提高到 950 吨。','n31');
  F('smr_fa','grid','NuFuel-HTP2 组件由 5 层定位格架、24 根导向管和上下管座支撑。','n32');
  F('smr_fa','bottomnozzle','NuFuel-HTP2 下管座内含网状防异物过滤器。','n32');
  F('smr_plant','cr','NRC 2012 年文件：NuScale 设计在一个主控室里设有管理全部 12 台机组的控制台。','n33');
  F('smr_rpv','vessel','NRC 2012 年文件：NuScale 反应堆压力容器为钢制圆筒，内径约 9 英尺，总高约 45 英尺。','n33');
  ST('smr_rpv','约 9 英尺','NuScale 反应堆压力容器内径（总高约 45 英尺）（机构）','n33');
  TL('2026-03-04','license','NRC 授权工作人员向 TerraPower 子公司颁发 Kemmerer 1 号机组建造许可证。','n34');
  F('smr_plant','condenser','NuScale 称其空冷凝汽器（另有湿冷方案）可承受 100% 汽轮机蒸汽旁路（自述）。','n35');
  F('smr_fa','grid','NuFuel-HTP2 采用法马通的 HTP 燃料和定位格架技术；法马通将为 NuScale 首个美国客户生产至少 444 组燃料组件（自述）。','n36');
  U('smr_fa','grid','法马通','法国','HTP 燃料与定位格架技术','A',['n36']);
  ST('smr_fa','至少 444 组','法马通为 NuScale 首个美国客户生产的燃料组件（官方，自述）','n36');
  TL('2026-03-10','fuel','法马通与 NuScale 签约，为 NuScale 首个美国客户生产燃料组件（自述）。','n36');
  F('smr_plant','module','NuScale 称其模块为 76 英尺×15 英尺的圆柱形安全壳，内装反应堆和蒸汽发生器，总重约 700 吨，分三段出厂运输（自述）。','n37');
  ST('smr_rpv','约 700 吨','NuScale 单个模块总重（官方，自述）','n37');
  F('smr_plant','turbine','Rolls-Royce SMR 选定西门子能源为其全球汽轮机系统合作伙伴（自述）。','n38');
  U('smr_plant','turbine','西门子能源','德国','Rolls-Royce SMR 汽轮机系统','A',['n38']);
  F('smr_plant','module','Rolls-Royce SMR 称合同解锁其在 Wylfa 的首批 3 台机组交付，国家财富基金提供最高 5.99 亿英镑贷款（自述）。','n39');
  U('smr_plant','module','Rolls-Royce SMR','英国','470 兆瓦级小堆','A',['n39']);
  TL('2025-10-16','project','玲龙一号完成一回路冷态功能试验，验证一回路压力边界的完整性和密封性。','n40');
  TL('2025-01-28','project','BWXT 获得首台 BWRX-300 反应堆压力容器制造合同。','n41');
  U('smr_rpv','vessel','BWXT','美国','BWRX-300 反应堆压力容器','A',['n41']);
  F('smr_plant','building','玲龙一号反应堆厂房外穹顶吊装就位，厂房主体结构完工；外壳约 550 吨。','n42');
  TL('2024-02-07','project','玲龙一号反应堆厂房外穹顶吊装就位。','n42');
  F('smr_plant','building','Rolls-Royce SMR 与 Skanska 合作制造隔震支座原型，用来验证其隔震支座技术和模块化建造（自述）。','n43');
  U('smr_plant','building','Skanska','瑞典','隔震支座原型','A',['n43']);
  F('smr_fa','pellet','Urenco USA 获 NRC 授权，可在新墨西哥州设施把铀浓缩到最高 10% U-235，并在安装 70 万 SWU 新离心机产能。','n44');
  U('smr_fa','pellet','Urenco','英国','铀浓缩','A',['n44']);
  TL('2025-12-18','fuel','Urenco USA 首次生产出 U-235 富集度 8.5% 的铀（自述）。','n45');
  TL('2024-10-16','deal','Amazon 支持 Energy Northwest 在华盛顿州中部的首期 320 兆瓦项目（4 台 Xe-100，可扩至 960 兆瓦）（自述）。','n46');
  TL('2025-05-07','deal','Google 宣布为 Elementl 提供早期资金，在美国筹备 3 处先进核能项目潜在厂址，每处目标装机至少 600 兆瓦（自述）。','n47');
  F('smr_rpv','head','Holtec SMR-300 压力容器顶盖用预紧的高强度合金钢紧固件与筒体连接，实现双垫片密封（自述）。','n48');
  U('smr_plant','module','Holtec','美国','SMR-300 小堆设计','A',['n48']);
  F('smr_core','barrel','Holtec SMR-300 下部堆内构件包括堆芯吊篮法兰、吊篮筒体、辐照监督管篮和下支承板等（自述）。','n49');
  F('smr_core','upperplate','Holtec SMR-300 堆芯加热后的冷却剂穿过上堆芯板，进入上堆芯板与堆芯吊篮等围成的上腔室（自述）。','n50');
  F('smr_core','upperplate','Rolls-Royce SMR 上部堆内构件设有上堆芯板，通过支承柱与上腔室隔板相连（自述）。','n51');
  F('smr_core','barrel','Rolls-Royce SMR 的堆芯吊篮在压力容器内把冷却剂从入口向下导向流量分配装置（自述）。','n52');
  F('smr_fa','rod','Rolls-Royce SMR 标准燃料组件为 17×17 阵列，含 264 根燃料棒、24 根导向管和 1 根仪表管（自述）。','n53');
  ST('smr_fa','264 根','Rolls-Royce SMR 每组标准燃料组件的燃料棒数（官方，自述）','n53');
  F('smr_fa','spring','Rolls-Royce SMR 燃料棒的上部气腔由芯块压紧弹簧维持（自述）。','n53');
  F('smr_plant','pool','Holtec SMR-300 把乏燃料水池布置在安全壳结构内，并配套 Holtec 的干式乏燃料贮存技术（自述）。','n54');
  TL('2025-09-25','project','海南昌江玲龙一号示范工程完成安全壳泄漏率试验。','n55');
  F('smr_rpv','vessel','中国一重完成海南昌江玲龙一号首堆反应堆压力容器的制造。','n56');
  U('smr_rpv','vessel','中国一重','中国','玲龙一号首堆压力容器','A',['n56']);
  TL('2025-07-22','policy','OECD NEA 报告：全球已有 7 种小堆设计处于运行或在建状态，另有 51 种在 15 个国家处于预许可或许可程序中。','n57');
  TL('2026-02-13','project','罗马尼亚 Nuclearelectrica 股东批准 Doicești 小堆项目最终投资决定；项目为 6 个 NuScale 模块、462 兆瓦。','n58');
  TL('2024-12-18','deal','Oklo 与数据中心运营商 Switch 签署非约束性主购电协议，计划到 2044 年部署 12 吉瓦 Aurora 电站（预测）。','n59');
  TL('2025-06-10','policy','经两年遴选，Rolls-Royce SMR 被选为英国首批小堆建设的首选竞标方；单机 470 兆瓦。','n60');
  TL('2025-10-16','project','Amazon 披露与 Energy Northwest 合作的 Cascade 项目：一期 4 台 Xe-100、320 兆瓦，可扩至 12 台、960 兆瓦（自述）。','n61');
  TL('2026-07-01','fuel','Centrus 称已于 6 月中旬提前两周完成美国能源部合同最后一批 900 千克 HALEU（六氟化铀形态）生产（自述）。','n62');
  TL('2026-10-01','project','玲龙一号全球首堆处于热态性能试验阶段，向年内装料、并网发电目标推进。','n13');
  TL('2025-04-04','license','加拿大核安全委员会授权 OPG 在达灵顿新核电厂址建造 1 台 BWRX-300 反应堆（建造许可证）。','n63');
  U('smr_plant','module','GE Vernova','美国','BWRX-300 小堆设计','A',['n63']);
  F('smr_rpv','pzr','东方电气承制的玲龙一号全球首堆稳压器于 2023 年 6 月 30 日发运（自述）。','n64');
  U('smr_rpv','pzr','东方电气','中国','玲龙一号首堆稳压器','A',['n64']);
  TL('2023-06-30','project','东方电气承制的玲龙一号首堆稳压器发运（自述）。','n64');
  TL('2025-04-09','fuel','美国能源部向 TRISO-X、Kairos Power、Radiant、西屋、TerraPower 5 家开发商作出有条件的 HALEU 供应承诺。','n65');
  F('smr_fa','rod','GE Vernova BWRX-300 燃料棒在制造时内部充氦加压，以减轻包壳蠕变塌陷、促进传热（自述）。','n66');
  ST('smr_core','240 组','BWRX-300 堆芯燃料组件数（官方，自述）','n66');
  F('smr_rpv','head','GE Vernova BWRX-300 压力容器由锻造筒环焊接而成，可拆卸顶盖经顶盖法兰、密封件和螺栓连接（自述）。','n67');
  F('smr_plant','pool','GE Vernova BWRX-300 的隔离冷凝器系统水池和乏燃料水池水量足以提供 7 天的衰变热排出和燃料冷却（自述）。','n68');
  TL('2025-05-14','project','哈电集团为玲龙一号全球首堆研制的 4 台核主泵全部验收交付（自述）。','n17');
  ST('smr_plant','120 GW','IEA 已宣布承诺情景下 2050 年全球小堆装机，超过 1000 座（机构，预测）','n18');
  F('smr_plant','module','IEA 预计全球小堆年投资将从目前的 50 亿美元增至 2030 年的 250 亿美元以上（预测）。','n18');
  TL('2025-08-18','deal','Kairos Power 称橡树岭 Hermes 2 电厂将向 TVA 电网输送最多 50 兆瓦电力，该电网为 Google 在田纳西和亚拉巴马的数据中心供电（自述）。','n69');
  TL('2023-08-10','project','玲龙一号全球首堆压力容器、蒸发器等关键设备经近 6 小时安装一步到位，安装进入高峰期。','n70');
  F('smr_core','fa','中核建中宜宾核燃料元件基地承担燃料组件制造，组装车间用机械臂集成组装燃料组件；燃料组件总产量已突破 3 万组。','n71');
  F('smr_fa','clad','N36 锆合金国内市场占有率 100%，是华龙一号和玲龙一号燃料组件的唯一合格材料。','n71');
  F('smr_rpv','sg','玲龙一号一体化核心模块制造突破了主泵接管狭小空间内隔板焊接和蒸汽发生器高精度安装等关键技术。','n72');
  TL('2026-01-16','project','2021 年 7 月开工的玲龙一号安装进度完成 90%，进入核心设备调试阶段，预计 2026 年并网（预测）。','n73');
  TL('2024-11-20','license','NRC 宣布将为 Kairos Power 在橡树岭的 Hermes 2 设施颁发建造许可证（拟颁发）。','n74');
  TL('2026-11-09','license','NRC 向得克萨斯州卡尔霍恩县的 Long Mott 核电站颁发建造许可证（规划 4 台 Xe-100；该许可不授权运行）。','n75');
  U('smr_plant','module','X-energy','美国','Xe-100 高温气冷小堆设计','A',['n75']);
  TL('2025-07-18','deal','捷克 ČEZ 持有 Rolls-Royce SMR 20% 股份，并与之签署泰梅林早期工程协议；计划在捷克安装最多 3 吉瓦小堆（预测）。','n76');
  TL('2025-07-11','license','NRC 受理 TVA 在 Clinch River 厂址建造 BWRX-300 的建造许可证申请并开始审查，审查周期 17 个月。','n77');
  TL('2026-01-09','deal','Meta 宣布与 Vistra、TerraPower、Oklo 签署新协议，预计到 2035 年支持最多 6.6 吉瓦新建和现有核电装机（预测）。','n78');
  TL('2026-10-02','license','Holtec 向 NRC 提交 Palisades 两台 SMR-300 建造许可证申请的第二部分（初步安全分析报告）。','n79');
  F('smr_fa','pellet','法马通 2024 年 9 月向 NRC 申请修订许可证，把工厂可处理的铀富集度上限从 6.5% 提高到 10%。','n80');
  TL('2024-05-08','fuel','英国政府资助 Urenco 1.96 亿英镑建设 HALEU 设施，目标 2031 年前产能最多每年 10 吨（预测）。','n81');
  F('smr_fa','pellet','TRISO-X 首座燃料制造设施 TX-1 于 2025 年 11 月在橡树岭开工；NRC 已授予其特殊核材料许可证，初始期 40 年。','n82');
  U('smr_fa','pellet','TRISO-X','美国','TRISO 燃料制造','A',['n82']);
  })(T._api);

  TIMELINE.sort((a,b)=>a[0]<b[0]?-1:1);
  delete T._api;
})();
