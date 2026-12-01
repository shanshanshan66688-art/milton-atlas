/* 课题：柔性直流换流站。骨架在前，核对后的数据由 HVDC_DATA 段填入。 */
(function(){
  const SRC={};
  const part=(id,name,en,qty,blurb,chain,take,drill)=>({id,name,en,qty,blurb,facts:[],chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup:[],rep:[],take,drill});
  const LEVELS={
   hv_station:{name:'换流站',en:'VSC-HVDC converter station',scale:'示意模型，单极换流站主要设备，阀厅墙体半透明，通用造型',view:[.7,.4,.7],
    intro:'柔性直流换流站把交流电变成直流电（或反过来），让电能用直流线路或海缆送到很远的地方。它和传统直流的区别在于换流阀用的是可以主动关断的 IGBT，不依赖强交流电网，所以适合海上风电送出、城市电网互联和弱电网。站里最核心的是阀厅里成排的换流阀，周围配联接变压器、桥臂电抗器、直流场和阀冷系统；海上风电用的换流站则整个装在一座海上平台上。',
    stats:[],
    parts:[
     part('valvehall','阀厅','Valve hall','1 座','屏蔽良好的大厂房，里面悬挂或支撑着换流阀塔。',['钢结构、屏蔽材料','设计施工','换流站建设'],'阀厅尺寸由电压等级和阀塔数量决定。'),
     part('valve','换流阀','Converter valve','6 个桥臂','由成百上千个子模块串起来的阀塔，完成交直流转换。',['IGBT 器件、电容、结构件','阀塔集成、试验','换流站安装'],'换流阀是换流站的核心设备。往下看换流阀。','hv_valve'),
     part('xfmr','联接变压器','Converter transformer','1–3 台','把交流电网电压变换到换流阀需要的电压等级。',['取向硅钢、铜、绝缘纸、变压器油','绕制、装配、试验','换流站安装'],'大型变压器本身交期很长，可参看变压器课题。'),
     part('reactor','桥臂电抗器','Arm reactor','6 台','串在每个桥臂里的空心电抗器，限制环流和故障电流。',['铝导线、环氧、玻纤','绕制、固化','换流站安装'],'常见为干式空心结构。'),
     part('bushing','直流穿墙套管','DC wall bushing','若干','让高压直流导线穿过阀厅墙体的绝缘套管。',['环氧、硅橡胶、导杆','浇注、装配、试验','换流站安装'],'高压直流套管是换流站里绝缘要求很高的部件之一。'),
     part('dcyard','直流场','DC yard','1 套','直流侧的开关、测量和滤波设备，以及直流电缆或线路出线。',['开关、测量装置、绝缘子','集成','换流站安装'],'多端和电网化的直流系统需要直流断路器。'),
     part('acyard','交流场','AC yard','1 套','接入交流电网的开关设备，常用气体绝缘组合电器（GIS）。',['断路器、互感器、母线','集成','换流站安装'],'与常规变电站相近。'),
     part('vcool','阀冷系统','Valve cooling','1 套','用去离子水把换流阀的热量带走，再通过室外冷却塔或换热器散出去。',['泵、去离子装置、换热器','集成','换流站安装'],'阀冷可靠性直接关系到整站可用率。'),
     part('cp','控制保护','Control & protection','1 套','整站的控制、保护和监测系统，负责调节功率和处理故障。',['工控机、板卡、软件','研发、集成、联调','换流站调试'],'控制保护决定系统性能，多由换流阀厂商一并提供。')]},

   hv_valve:{name:'换流阀',en:'Converter valve',scale:'示意模型，一座阀塔的若干层，层间分开，通用造型',view:[.65,.35,.75],
    intro:'柔性直流换流阀是一座多层的阀塔，每层并排放着许多子模块。子模块串联起来，每个桥臂的电压就像台阶一样一级级叠加，拼出接近正弦的交流波形，这就是“模块化多电平”（MMC）。阀塔要同时解决高电压绝缘、大电流散热和成百上千个子模块的同步控制。',
    stats:[],
    parts:[
     part('tower','阀塔框架','Valve tower','1 座','多层的绝缘框架，把子模块一层层架起来，悬吊或支撑在阀厅里。',['铝合金、绝缘材料','结构设计、装配','阀塔集成'],'海上平台用的阀塔还要考虑抗振和重量。'),
     part('sm','子模块','Submodule','数百至上千个','阀塔的基本单元，每个子模块就是一个小功率单元。',['IGBT 器件、电容、驱动','组装、测试','阀塔集成'],'子模块数量决定输出电压的台阶数。往下看子模块。','hv_sm'),
     part('vbc','阀基控制与光纤','Valve base control','1 套','地电位的阀基控制设备，通过光纤给每个子模块下达开关命令、收回状态。',['控制板卡、光纤、光模块','研发、集成','阀塔集成'],'光纤把高压侧和地电位隔开。'),
     part('pipe','阀冷水管','Cooling pipes','1 套','把去离子冷却水送到每个子模块散热器的管路。',['PVDF 等耐压管材、接头','加工、装配','阀塔集成'],'漏水和电腐蚀是需要防范的问题。'),
     part('shield','均压屏蔽罩','Corona shields','若干','阀塔边角的圆滑金属罩，降低电场集中，避免电晕放电。',['铝合金','旋压、抛光','阀塔集成'],'外形圆润的屏蔽罩是阀塔最显眼的外观特征。'),
     part('insulator','绝缘子与悬吊','Insulators','若干','把阀塔与地面或屋顶绝缘隔开的支柱或悬吊绝缘子。',['复合绝缘材料、瓷','制造、试验','阀塔集成'],'悬吊式能更好地抗地震。'),
     part('arrester','阀避雷器','Valve arrester','若干','限制阀两端的过电压，保护子模块。',['氧化锌阀片、外套','装配、试验','阀塔集成'],'常规保护设备。')]},

   hv_sm:{name:'子模块',en:'MMC submodule',scale:'示意模型，半桥子模块，外壳拆开，通用造型',view:[.6,.35,.75],
    intro:'一个半桥子模块由两只 IGBT 器件、一组大容量直流电容和保护电路组成。两只 IGBT 轮流导通，就能让这个子模块要么把电容电压“投入”桥臂，要么把它“切除”。子模块一旦故障，旁路开关会把它短接，阀塔里留有冗余子模块，系统可以继续运行。',
    stats:[],
    parts:[
     part('igbt','IGBT 器件','IGBT devices','2 只','子模块里的开关器件，柔性直流常用压接式封装。',['硅芯片、钼片、管壳','芯片制造、封装、测试','子模块组装'],'高压大电流 IGBT 器件是换流阀的核心器件。往下看压接式 IGBT。','hv_igbt'),
     part('cap','直流电容','DC capacitor','1 组','储存能量、支撑子模块电压的大容量薄膜电容。',['聚丙烯薄膜、金属化镀层','卷绕、装配','子模块组装'],'电容是子模块里体积和重量最大的部件之一。'),
     part('bypass','旁路开关','Bypass switch','1 只','子模块故障时快速闭合，把它从桥臂里短接出去。',['真空灭弧室、操动机构','装配、试验','子模块组装'],'动作可靠性关系到整阀能否继续运行。'),
     part('thyristor','保护晶闸管','Protective thyristor','1 只','直流侧故障时导通分流，保护 IGBT 的续流二极管。',['晶闸管器件','封装、测试','子模块组装'],'不同厂商的子模块保护方案不尽相同。'),
     part('driver','驱动板','Gate driver','2 块','接收光纤命令，给 IGBT 门极送出开关信号，并做过流保护。',['电子元件、光收发器','电路设计、组装','子模块组装'],'驱动和保护逻辑决定器件能否安全关断。'),
     part('psu','取能电源','Power supply','1 块','从子模块电容上取电，给驱动和控制电路供电。',['电源模块','电路设计、组装','子模块组装'],'高压侧没有外部电源，只能自取能。'),
     part('heatsink','水冷散热器','Water-cooled heatsink','若干','与 IGBT 压在一起的水冷板，把器件的热量带进冷却水。',['铝、铜','机加工、钎焊','子模块组装'],'压接式器件和散热器一起叠成“压装串”。'),
     part('busbar','叠层母排','Laminated busbar','1 套','连接电容和 IGBT 的低电感母排。',['铜排、绝缘膜','层压','子模块组装'],'降低杂散电感能减小开关过电压。')]},

   hv_igbt:{name:'压接式 IGBT',en:'Press-pack IGBT',scale:'示意模型，圆盘形压接式 IGBT 剖开，各层分开，通用造型',view:[.6,.4,.75],
    intro:'压接式 IGBT 不用焊料和键合线，而是把许多颗 IGBT 芯片和二极管芯片夹在上下两块铜电极之间，靠外部压力导电导热。它坏了以后往往表现为短路，而不是开路，这正适合串联成阀的场合：一只失效，整串还能继续通流。器件外形像一块扁圆的“饼”。',
    stats:[],
    parts:[
     part('chip','IGBT 芯片','IGBT chips','数十颗','器件里的开关芯片，多颗并联承担大电流。',['硅片','芯片制造','器件封装'],'高压 IGBT 芯片是功率半导体的高端品类。'),
     part('diode','续流二极管芯片','Diode chips','若干颗','与 IGBT 反并联的快恢复二极管芯片。',['硅片','芯片制造','器件封装'],'与 IGBT 芯片按比例搭配。'),
     part('moly','钼片','Molybdenum plates','若干','垫在芯片上下的钼片，热膨胀系数接近硅，缓冲压力和热应力。',['钼','轧制、加工、镀层','器件封装'],'材料和平整度影响芯片受力均匀。'),
     part('subunit','芯片子单元','Chip subunits','若干','把单颗芯片和钼片、定位框装成的小单元，再排列成阵列。',['塑料定位框、钼片、芯片','装配','器件封装'],'子单元结构是各家压接方案的差异所在。'),
     part('spring','压接弹簧组件','Spring stacks','若干','部分设计里每个子单元配一组碟簧，让每颗芯片受压均匀。',['弹簧钢','加工、装配','器件封装'],'弹性压接与刚性压接是两种主要路线。'),
     part('electrode','铜电极','Copper poles','上下 2 块','器件上下两面的铜极板，既导电又导热。',['无氧铜','机加工、镀层','器件封装'],'与散热器直接压在一起。'),
     part('housing','陶瓷管壳','Ceramic housing','1 个','包住内部芯片的陶瓷外壳，提供绝缘和气密。',['氧化铝陶瓷、可伐合金','烧结、封接','器件封装'],'外壳爬电距离要满足高压要求。'),
     part('gate','门极组件','Gate assembly','1 套','把门极信号分配到每颗 IGBT 芯片的内部引线和电路板。',['电路板、弹簧针','装配','器件封装'],'多芯片同时开关的一致性靠门极设计。')]}

  };
  const ORDER=['hv_station','hv_valve','hv_sm','hv_igbt'];
  const TIMELINE=[];
  TOPICS.hvdc={id:'hvdc',name:'柔性直流换流站',en:'VSC-HVDC converter station',root:'hv_station',
    main:{hv_station:'hv_valve',hv_valve:'hv_sm',hv_sm:'hv_igbt'},
    tl:{project:'工程项目',order:'订单',supply:'供应链与产能',tech:'技术',policy:'政策与规划'},tlTitle:'柔性直流走向海上和电网骨干',tlSpan:'2020–2026',SRC,LEVELS,ORDER,TIMELINE};

  const T=TOPICS.hvdc;
  const P=(lv,id)=>LEVELS[lv].parts.find(p=>p.id===id);
  T._api={
    src:(id,o)=>{SRC[id]=o;},
    fact:(lv,id,text,s)=>{const p=P(lv,id);p.facts.push([text,s]);[].concat(s).forEach(x=>{if(!p.rep.includes(x))p.rep.push(x);});},
    sup:(lv,id,co,region,role,conf,s)=>{const p=P(lv,id);p.sup.push([co,region,role,conf,s]);s.forEach(x=>{if(!p.rep.includes(x))p.rep.push(x);});},
    stat:(lv,v,label,s)=>LEVELS[lv].stats.push([v,label,s]),
    tl:(d,k,text,s)=>TIMELINE.push([d,k,text,s])
  };
    (function(a){const S=a.src,F=a.fact,U=a.sup,ST=a.stat,TL=a.tl;
  S('h1',{t:'Sembcorp Marine and GE Jointly Secure Landmark Offshore Renewables Project (TenneT HVDC)',p:'Seatrium',d:'2023-03-30',u:'https://investors.seatrium.com/newsroom/20230330_143231_S51_HJJKOC2I2EWSPNP4.1.pdf',k:'官方',sum:'Seatrium 称其建造的单座 2 GW 海上直流换流平台含 25,500 吨上部模块和 9,500 吨导管架，自 2'});
  S('h2',{t:'许继电气股份有限公司2025年半年度报告全文',p:'许继电气（巨潮资讯）',d:'2025-08',u:'http://static.cninfo.com.cn/finalpage/2025-08-21/1224525622.PDF',k:'官方',sum:'许继电气称已形成 ±1100 千伏及以下特高压直流、±800 千伏及以下柔性直流输电设备成套能力，6.5 千伏/3 千安'});
  S('h3',{t:'荣信汇科招股说明书（申报稿）',p:'荣信汇科（上交所）',d:'2026-03-27',u:'https://static.sse.com.cn/stock/disclosure/announcement/c/202603/002077_20260327_RFMX.pdf',k:'官方',sum:'荣信汇科称自主研发的柔性直流换流阀已用于国内外多个特高压输电工程、海上风电送出工程及区域电网互联工程（自述）。'});
  S('h4',{t:'保定天威保变电气股份有限公司2024年年度报告',p:'保变电气（巨潮资讯）',d:'2025-04-11',u:'http://static.cninfo.com.cn/finalpage/2025-04-11/1223056375.PDF',k:'官方',sum:'保变电气 2024 年投入 8071 万元，开展 ±800kV 特高压直流工程柔直变压器、大容量轻量化海上有载柔直变压器'});
  S('h5',{t:'20-800kV柔直工程用桥臂电抗器-特变电工官网',p:'特变电工',d:'',u:'https://www.tbea.com/product_detail/312.html',k:'官方',sum:'特变电工旗下合容电气自主研发 ±800kV 桥臂电抗器，额定电感 40 mH，最高运行电压 ±816 kV（自述）。'});
  S('h6',{t:'国家电网公司三十七项装备入选第六批能源领域首台（套）重大技术装备',p:'中国电力网',d:'2026-11-04',u:'https://chinapower.org.cn/detail/463745.html',k:'媒体',sum:'国家电网申报的 ±800 千伏/5000 安特高压柔性直流工程全系列穿墙套管，入选国家能源局第六批首台（套）重大技术装备'});
  S('h7',{t:'Sumitomo Electric Completes Type Approval Test for 525kV DC Gas Insulated Switchgear Inter',p:'Sumitomo Electric',d:'2020-08-06',u:'https://global-sei.com/company/press/2020/08/prs081.html',k:'官方',sum:'住友电工与西门子能源、Südkabel 合作，完成全球首个 525 kV 直流电缆系统型式试验，系统带直流 GIS 接口'});
  S('h8',{t:'Introduction to HVDC (CIGRE SC B4 Tutorial)',p:'CIGRE Russia',d:'2016-08-22',u:'http://cigre.ru/research_commitets/ik_rus/b4_rus/events/Tutorial%203%20-%20B4%20-%20HVDC%20transmission.pdf',k:'论文',sum:'CIGRE 教程介绍，MMC 柔直换流站用预投（充电）电阻限制启动阶段的充电电流。'});
  S('h9',{t:'高澜股份：签订3.61亿元沙特柔直项目水冷系统及配水管路采购合同',p:'中国证券报',d:'2025-04-21',u:'https://www.cs.com.cn/ssgs/gsxw/202504/t20250421_6486863.html',k:'媒体',sum:'高澜股份与中电普瑞电力工程有限公司就沙特柔直项目签订水冷系统和配水管路采购合同，合计 3.61 亿元（含税）（自述）。'});
  S('h10',{t:'Rethinking grid stability: The case for modern power electronics',p:'Hitachi Energy',d:'2026-05-15',u:'https://www.hitachienergy.com/news-and-events/blogs/2026/05/rethinking-grid-stability-the-case-for-modern-power-electronics',k:'官方',sum:'日立能源称 MACH™ 控制与保护系统是其电力电子方案背后的运行中枢（自述）。'});
  S('h11',{t:'HVDC PLUS – the decisive step ahead',p:'Siemens Energy',d:'2022',u:'https://assets.siemens-energy.com/dam/06d5dc32-1572-4874-bdc0-b0810130c24c/2022-03-11-HVDC-PLUS-pdf_Original%20file.pdf',k:'官方',sum:'西门子能源 HVDC PLUS 资料：半桥型 MMC 子模块只能以一种极性把功率电容接到端子上；半桥模块直流电流能力超过'});
  S('h12',{t:'Real-Time Substep EMT Modeling and Evaluation of Multi-Terminal HVDC Systems (CSE N°42)',p:'CIGRE',d:'2026-10',u:'https://cse.cigre.org/cse-n042/real-time-substep-emt-modeling-and-evaluation-of-multi-terminal-hvdc-systems.html',k:'论文',sum:'CIGRE 论文：每个换流阀由多个半桥子模块组成，子模块可在三种状态下运行。'});
  S('h13',{t:'许继电气“质量回报双提升”行动方案2026年半年度实施进展的评估报告',p:'许继电气（巨潮资讯）',d:'2026-08-18',u:'http://static.cninfo.com.cn/finalpage/2026-08-20/1225483628.PDF',k:'官方',sum:'许继电气称基于全国产芯片的柔直阀控设备已在舟山柔直工程投运（自述）。'});
  S('h14',{t:'许继研制的世界最大容量中压柔直换流阀成功投运',p:'中国电力网',d:'2024-01-21',u:'https://www.chinapower.org.cn/detail/418939.html',k:'媒体',sum:'许继集团称其高可靠集成化阀控硬件平台具备毫秒级暂时闭锁和微秒级永久性过流快速保护功能，用于珠海唐家湾 ±10 千伏/20'});
  S('h15',{t:'广州高澜节能技术股份有限公司2025年年度报告摘要',p:'高澜股份（巨潮资讯）',d:'',u:'http://static.cninfo.com.cn/finalpage/2026-04-24/1225160678.PDF',k:'官方',sum:'高澜股份的直流阀冷产品包括空气冷却器、冷却塔、冷水机组、屏蔽泵、配水管路、Manifold 及快速接头，用于常规直流和柔'});
  S('h16',{t:'江苏神马电力股份有限公司关于“藏粤工程”特高压项目中标的提示性公告',p:'神马电力（巨潮资讯）',d:'2026-06-13',u:'http://dataclouds.cninfo.com.cn/shgonggao/hsomarket/2026/20260612/17c7dca55c4a418a9b22ed9d5e15e198.PDF',k:'官方',sum:'神马电力中标藏东南至粤港澳大湾区 ±800 千伏特高压直流输电工程包 6，对应 62.82% 的直流绝缘子招标需求，金额'});
  S('h17',{t:'产品中标的自愿性披露公告',p:'金冠电气（巨潮资讯）',d:'2025-12-16',u:'https://static.cninfo.com.cn/finalpage/2025-12-16/1224876799.PDF',k:'官方',sum:'金冠电气中标柔性直流换流站用避雷器 8,486.09 万元，约占其 2024 年营收的 11.42%（自述）。'});
  S('h18',{t:'ST3000GXH35A | Toshiba Electronic Devices & Storage Corporation',p:'Toshiba',d:'',u:'https://toshiba.semicon-storage.com/ap-en/semiconductor/product/igbts-iegts/iegt-ppi/detail.ST3000GXH35A.html',k:'官方',sum:'东芝 ST3000GXH35A 是 4500 V/3000 A 压接式 IEGT（自述）。'});
  S('h19',{t:'Press-pack IGBT and diode modules | Hitachi Energy',p:'Hitachi Energy',d:'',u:'https://www.hitachienergy.com/products-and-solutions/semiconductors/stakpak',k:'官方',sum:'日立能源 StakPak 压接 IGBT 采用模块化外壳，多器件串联压装时保证芯片受压均匀；5SNA 3000K4523'});
  S('h20',{t:'厦门法拉电子股份有限公司2025年年度报告',p:'法拉电子（巨潮资讯）',d:'2026-03',u:'https://static.cninfo.com.cn/finalpage/2026-03-28/1225040778.PDF',k:'官方',sum:'法拉电子 2025 年获得柔直工程干式电容器国产化首个批量应用项目订单（自述）。'});
  S('h21',{t:'Robust power capacitors for the DC link',p:'TDK',d:'2019-11-07',u:'https://www.tdk-electronics.tdk.com/en/374108/tech-library/articles/products-technologies/products-technologies/robust-power-capacitors-for-the-dc-link/2608260',k:'官方',sum:'TDK 的 EPCOS 直流支撑薄膜电容覆盖 900–3000 V DC、50–4000 µF（自述）。'});
  S('h22',{t:'成都旭光电子股份有限公司2025年年度报告',p:'旭光电子（巨潮资讯）',d:'',u:'http://static.cninfo.com.cn/finalpage/2026-03-20/1225019284.PDF',k:'官方',sum:'旭光电子为欧洲 BorWin6 海上风电柔直工程、沙特柔直工程配套的旁路开关已批量交付（自述）。'});
  S('h23',{t:'Development and Validation of Offline and Real-time User-defined Models of Alternative MMC',p:'The National HVDC Centre',d:'2018-04-15',u:'https://www.hvdccentre.com/wp-content/uploads/2019/12/The-National-HVDC-Center-Project-Report-I-MMC-Modelling.pdf',k:'机构',sum:'英国国家 HVDC 中心报告：子模块内部故障时，可用机械旁路开关把故障子模块旁路。'});
  S('h24',{t:'西安派瑞功率半导体变流技术股份有限公司2024年年度报告',p:'派瑞股份（巨潮资讯）',d:'2025-12',u:'http://static.cninfo.com.cn/finalpage/2025-12-26/1224901094.PDF',k:'官方',sum:'派瑞股份称其独立研发的精准击穿型功率半导体器件已用于多个特高压柔性直流输电项目（自述）。'});
  S('h25',{t:'Methodology to define the arm inductance range in a MMC station for HVDC applications (CSE',p:'CIGRE',d:'2024-06',u:'https://cse.cigre.org/cse-n033/methodology-to-define-the-arm-inductance-range-in-a-modular-multilevel-converter-station-for-hvdc-applications-based-on-steady-state-and-dc-pole-to-pole-fault.html',k:'论文',sum:'CIGRE 报告：桥臂电感的最小值取决于保护子模块里 IGBT、二极管和旁路晶闸管的需要。'});
  S('h26',{t:'1SP0351 | Power Integrations',p:'Power Integrations',d:'',u:'https://www.power.com/products/scale-2-plug-and-play-drivers/1sp0351',k:'官方',sum:'Power Integrations 的 1SP0351 单通道即插即用门极驱动基于 SCALE-2 芯片组，适配 45'});
  S('h27',{t:'DC/DC Converter, PV50-29D1505-20',p:'金升阳（Mornsun）',d:'2025-09-08',u:'https://www.mornsun-power.com/public/uploads/pdf/PV50-29D1505-20.pdf',k:'官方',sum:'金升阳的高压开关电源产品手册称，这类电源广泛用于 SVG、光伏发电等新能源行业（自述）。'});
  S('h28',{t:'Mersen | HVDC | FACTS | fuse | cooling | busbar | VSC | LCC',p:'Mersen',d:'',u:'https://www.mersen.com/en/all-markets/hvdc-and-facts',k:'官方',sum:'Mersen 称其叠层母排是 VSC MMC 换流器中连接 IGBT 功率模块的关键技术（自述）。'});
  S('h29',{t:'赛晶携自主研发直流支撑电容器、层叠母排 亮相21届中国电气自动化年会',p:'赛晶科技',d:'2025-05-26',u:'https://www.sunking-tech.com/Company-News/357.html',k:'官方',sum:'赛晶科技展出自研直流支撑电容器和层叠母排，称其直流支撑电容器用于柔直换流阀，已实现进口替代（自述）。'});
  S('h30',{t:'IGBT press packs | Infineon Technologies',p:'Infineon',d:'',u:'https://www.infineon.com/products/power/igbt/igbt-press-packs',k:'官方',sum:'英飞凌的应用优化型压接 IGBT 有两种规格：集成续流二极管的 2000 A，不集成的 3000 A（自述）。'});
  S('h31',{t:'Press-Pack package | Toshiba Electronic Devices & Storage Corporation | Asia-English',p:'Toshiba',d:'',u:'https://toshiba.semicon-storage.com/ap-en/semiconductor/product/igbts-iegts/iegt-ppi/articles/press-pack-package.html',k:'官方',sum:'东芝压接 IEGT 用钼片从两面均匀压住每一颗芯片（自述）。'});
  S('h32',{t:'江阴市赛英电子股份有限公司投资者关系活动记录表（公告编号2026-057）',p:'赛英电子（巨潮资讯）',d:'2026-05-12',u:'https://static.cninfo.com.cn/finalpage/2026-05-12/1225300566.PDF',k:'官方',sum:'赛英电子 2026 年 5 月投资者关系活动记录：营业收入由陶瓷管壳及配件、封装散热基板和其他业务构成（自述）。'});
  S('h33',{t:'甘肃至浙江±800千伏特高压直流输电工程开工建设',p:'央视网',d:'2024-07-29',u:'https://news.cctv.com/2024/07/29/ARTI25fGvX0oYa2otrJtNo6b240729.shtml',k:'媒体',sum:'甘肃—浙江 ±800 千伏特高压柔直工程开工，线路全长 2370 公里，总投资约 353 亿元'});
  S('h34',{t:'产品中标公告',p:'中国西电（巨潮资讯）',d:'2024-07-31',u:'https://static.cninfo.com.cn/finalpage/2024-07-31/1220753753.PDF',k:'官方',sum:'中国西电 6 家子公司中标换流变压器、直流穿墙套管、电容器、电阻器等，合计 18.34 亿元（自述）'});
  S('h35',{t:'Hitachi Energy further expands its Ludvika factory to support continuous growth',p:'Hitachi Energy',d:'2025-03-12',u:'https://www.hitachienergy.com/news-and-events/press-releases/2025/03/hitachi-energy-bygger-ut-sin-ludvikafabrik-ytterligare-f-r-att-st-dja-fortsatt-tillv-xt',k:'官方',sum:'日立能源投资 7 亿瑞典克朗扩建瑞典卢德维卡业务，HVDC 试验能力将提高到五倍（自述）'});
  S('h36',{t:'TenneT’s DolWin Epsilon Converter Platform Installed',p:'offshoreWIND.biz',d:'2025-06-10',u:'https://www.offshorewind.biz/2025/06/10/tennets-dolwin-epsilon-converter-platform-installed',k:'媒体',sum:'DolWin5 工程的 DolWin epsilon 海上换流平台完成安装，上部模块 11,450 吨'});
  S('h37',{t:'首次横跨三大地理阶梯 藏粤直流工程启动建设',p:'新华社',d:'2025-09-16',u:'https://www.news.cn/gangao/20250916/19dff7ca91f24ee59dd159aecc8581a1/c.html',k:'媒体',sum:'总投资约 532 亿元的藏粤直流工程开工，计划 2029 年全面投运，每年向大湾区送电超 430 亿千瓦时（预测）'});
  S('h38',{t:'GE Vernova-Seatrium Consortium to Build BalWin 5 Offshore Converter Platform',p:'offshoreWIND.biz',d:'2025-12-11',u:'https://www.offshorewind.biz/2025/12/11/ge-vernova-seatrium-consortium-to-build-balwin-5-offshore-converter-platform',k:'媒体',sum:'GE Vernova 与 Seatrium 联合体拿下 TenneT 2.2 GW BalWin5 海上换流平台合同，计'});
  S('h39',{t:'McDermott Starts Work on Second 2 GW Offshore Platform for TenneT',p:'offshoreWIND.biz',d:'2026-02-18',u:'https://www.offshorewind.biz/2026/02/18/mcdermott-starts-work-on-second-2-gw-offshore-platform-for-tennet',k:'媒体',sum:'McDermott 为 TenneT LanWin1 海上换流平台切割首块钢板'});
  S('h40',{t:'Hitachi Energy expands power semiconductor production at Swiss site',p:'Hitachi Energy',d:'2026-06-24',u:'https://www.hitachienergy.com/news-and-events/press-releases/2026/06/hitachi-energy-expands-power-semiconductor-production-at-swiss-site',k:'官方',sum:'日立能源在瑞士伦茨堡半导体基地开建新办公与物流楼，属于其 90 亿美元全球投资计划（自述）'});
  S('h41',{t:'甘浙特高压端对端联调 甘肃电能抵浙',p:'新华社',d:'2026-11-28',u:'https://www.news.cn/local/20261128/b075253c3a384ea0b586783ed3e93e09/c.html',k:'媒体',sum:'甘肃—浙江 ±800 千伏特高压柔直工程完成端对端联调，第一度甘肃电能跨越 2370 公里送达浙江'});
  S('h42',{t:'新华鲜报丨我国特高压外送迎来首个“万亿级”省区',p:'新华社',d:'2026-11-16',u:'https://www.news.cn/20261116/f812ebc2f9c94cd9a0800cf40d297888/c.html',k:'媒体',sum:'国家电网累计建成投运 44 项交直流特高压工程，跨区跨省输电能力超 3.8 亿千瓦。'});
  S('h43',{t:'Offshore Network Development Plans',p:'ENTSO-E',d:'',u:'https://www.entsoe.eu/outlooks/offshore-hub/tyndp-ondp/',k:'机构',sum:'2050 年欧洲海域发电装机（ENTSO-E，预测）'});
  S('h44',{t:'Hitachi Energy to deliver pioneering HVDC solutions for China’s cross-regional clean power',p:'Hitachi Energy',d:'2025-06-27',u:'https://www.hitachienergy.com/news-and-events/features/2025/06/hitachi-energy-to-deliver-pioneering-hvdc-solutions-for-chinas-cross-regional-clean-power-highway',k:'官方',sum:'日立能源称 70 多年前开创了商用 HVDC 技术（自述）。'});
  S('h45',{t:'换流站阀厅无人机首次实飞巡检',p:'新华社',d:'2023-07-31',u:'http://www.news.cn/tech/20230731/ebd619a528ab4562aecce1ccaacae7c3/c.html',k:'媒体',sum:'张北柔直电网中都换流站的阀厅装有 24 个阀塔，每个阀塔由 16 根绝缘子支撑。'});
  S('h46',{t:'电力系统的这颗国产“芯”脏，突破了四大技术瓶颈',p:'新华社',d:'2021-07-14',u:'http://www.news.cn/energy/20210714/d071f03b698b4abf9f65636b738a2b21/c.html',k:'媒体',sum:'新华社 2021 年报道，国内项目研制出满足柔直装备需求的 4500V/3000A 低通态压降和 3300V/3000A'});
  S('h47',{t:'Consideration of the Insulation Design Method on a ±200 kV Converter Valve Unit in an HVDC',p:'MDPI Energies',d:'2021-04-19',u:'https://www.mdpi.com/1996-1073/14/8/2296',k:'官方',sum:'MDPI《Energies》2021 年论文：设计合理的电晕屏蔽罩能改善换流阀单元的电场分布；文中 ±200 kV 阀单'});
  S('h48',{t:'Press Pack Cooling Cooling | Mersen',p:'Mersen',d:'',u:'https://www.mersen.com/en/products/cooling-solutions-services/press-pack-cooling',k:'官方',sum:'Mersen 称已掌握用于压接器件双面液冷方案的真空钎焊技术，产品用于高压直流换流器（自述）。'});
  S('h49',{t:'Liquid cooled cold plates in HVDC applications | Miba-DAU - DAU',p:'DAU',d:'',u:'https://www.dau-heatsinks.com/en/liquid-cooled-cold-plates-in-hvdc-applications-miba-dau',k:'官方',sum:'DAU 称液冷冷板是冷却系统的一部分，能有效冷却电力电子元件，应用于北海海上风电向德国南部送电的工程（自述）。'});
  S('h50',{t:'Mitsubishi Electric to Ship Samples of XB Series HVIGBT Module | MITSUBISHI ELECTRIC Europ',p:'Mitsubishi Electric',d:'2025-04-11',u:'https://europe.mitsubishielectric.com/en/pr/global/2025/0408/',k:'官方',sum:'三菱电机 3.3kV/1500A XB 系列 HVIGBT 模块采用自研 IGBT 芯片，开关损耗约降 15%（自述）。'});
  S('h51',{t:'斯达半导体股份有限公司2025年年度报告',p:'斯达半导',d:'',u:'http://static.cninfo.com.cn/finalpage/2026-04-30/1225264305.PDF',k:'官方',sum:'斯达半导称在加大自主 3300V–6500V 高压 IGBT 在轨道交通、高压直流柔性输变电等行业的推广（自述）。'});
  S('h52',{t:'Press-Pack IGBT Application Manual (AN6283-01)',p:'Dynex Semiconductor',d:'2019-02',u:'https://www.dynexsemi.com/Portals/0/assets/downloads/Press-pack_IGBT_application_manual_20190220.pdf',k:'官方',sum:'丹尼克斯的压接 IGBT 设有专用辅助发射极连接，保证各芯片的门极驱动信号同步（自述）。'});
  S('h53',{t:'Industrial IGBT Modules: Explanation of Technical Information (Application Note AN 2011-05',p:'Infineon',d:'2011-09-30',u:'https://www.infineon.com/assets/row/public/documents/24/42/infineon-an2011-05-igbt-modules-explanation-applicationnotes-en.pdf',k:'官方',sum:'英飞凌应用说明：数据手册给出的内部门极电阻值，应理解为一个等效的单一电阻（自述）。'});
  S('h54',{t:'柔性直流输电阀控及子模块控制全接入试验系统的设计 - 电气技术杂志社',p:'电工技术学报',d:'2022-06-15',u:'https://www.ces-transaction.com/html1/report/2206/1164-1.htm',k:'官方',sum:'《电工技术学报》论文：模拟子模块高位取能电源上电时，子模块电容电压超过设定值后，子模块控制 FPGA 才能正常运行。'});
  S('h55',{t:'First sod turned on critical HVDC transmission project – a leap for Australia’s energy tra',p:'Hitachi Energy',d:'2026-10-02',u:'https://www.hitachienergy.com/news-and-events/blogs/2026/10/first-sod-turned-on-critical-hvdc-transmission-project-a-leap-for-australia-s-energy-transition',k:'官方',sum:'日立能源称澳大利亚 Marinus Link 柔直工程配 48 座 11 米高的阀结构和 8 台大型 HVDC 变压器（'});
  S('h56',{t:'许继电气股份有限公司关于产品中标的自愿性信息披露公告',p:'许继电气',d:'2026-05-08',u:'https://static.cninfo.com.cn/finalpage/2026-05-08/1225281351.PDF',k:'官方',sum:'许继电气中标国家电网 2026 年特高压新增第一次设备招标：换流阀 11.71 亿元、直流控制保护系统 1.04 亿元（'});
  S('h57',{t:'盈利警告（賽晶科技集團有限公司）',p:'赛晶科技',d:'2026-07-13',u:'https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0713/2026071301096_c.pdf',k:'官方',sum:'赛晶科技预计报告期收入约 12.68 亿元，主要因集中交付甘肃—浙江柔直工程的直流支撑电容器及其在线监测系统（自述）。'});
  S('h58',{t:'Heerema to Deliver Float-Over Barge for TenneT’s 2 GW Offshore Topsides',p:'OffshoreWIND.biz',d:'2025-01-06',u:'https://www.offshorewind.biz/2025/01/06/heerema-to-deliver-float-over-barge-for-tennets-2-gw-offshore-topsides',k:'媒体',sum:'TenneT 计划在北海安装超过 14 座 2 GW 海上直流换流平台（预测）。'});
  S('h59',{t:'斯达半导体股份有限公司2025年半年度报告',p:'斯达半导',d:'2025-08-28',u:'http://static.cninfo.com.cn/finalpage/2025-08-28/1224594544.PDF',k:'官方',sum:'斯达半导募投项目形成年产 30 万片 6 英寸 3300V 以上高压特色功率芯片的能力（自述）。'});
  S('h60',{t:'賽晶科技集團有限公司二零二五年中期報告',p:'赛晶科技',d:'2025-09-12',u:'https://www.hkexnews.hk/listedco/listconews/sehk/2025/0912/2025091201471_c.pdf',k:'官方',sum:'赛晶科技 2025 年上半年自研功率半导体收入约 5310 万元，同比增约 231%；柔性输电收入约 2.96 亿元（自'});
  S('h61',{t:'RTE and the Chantiers de l’Atlantique – Hitachi Energy consortium sign a €4.5 billion cont',p:'Hitachi Energy',d:'2024-05-02',u:'https://www.hitachienergy.com/news-and-events/press-releases/2024/05/rte-and-the-chantiers-de-l-atlantique-hitachi-energy-consortium-sign-a-4-5-billion-euro-contract',k:'官方',sum:'日立能源联合体与 RTE 签下 45 亿欧元合同，建三座海上直流换流平台和三座陆上换流站（自述）'});
  S('h62',{t:'Mitsubishi Electric’s Power Device Works to Construct New Plant',p:'Mitsubishi Electric',d:'2024-11-20',u:'https://www.mitsubishielectric.com/en/pr/2024/1120/',k:'官方',sum:'三菱电机投资约 100 亿日元新建功率半导体模块组装检测工厂，计划 2026 年 10 月投产（自述）'});
  S('h63',{t:'Final Dogger Bank Wind Farm Offshore Substation Installed',p:'OffshoreWIND.biz',d:'2025-05-22',u:'https://www.offshorewind.biz/2025/05/22/final-dogger-bank-wind-farm-offshore-substation-installed',k:'媒体',sum:'Dogger Bank 最后一座海上换流平台完成安装，三座平台各可接收 1.2 GW 风电'});
  S('h64',{t:'广东电网：建设六个“电力湾区” 服务粤港澳大湾区发展-新华网',p:'新华网',d:'2026-03-04',u:'https://www.news.cn/fortune/20260304/7afd25012b8941509e0d0a886accc7f2/c.html',k:'媒体',sum:'阳江三山岛海上风电柔直工程海上换流站上部组块封顶，计划 10 月投产（预测）'});
  S('h65',{t:'Hitachi Energy upgrades HVDC business in China',p:'Hitachi Energy',d:'2026-07-20',u:'https://www.hitachienergy.com/news-and-events/press-releases/2026/07/hitachi-energy-upgrades-hvdc-business-in-china',k:'官方',sum:'日立能源北京 HVDC 工厂升级柔直换流阀生产线（自述）'});
  S('h66',{t:'GE Vernova strengthens its HVDC Solutions Portfolio with the new 3 GW ±525 kV VSC valve',p:'GE Vernova',d:'2026-08-21',u:'https://www.gevernova.com/electrification/stories/ge-vernova-strengthens-its-hvdc-solutions-portfolio-new-3-gw-525-kv-vsc-valve',k:'官方',sum:'GE Vernova 推出大电流柔直换流阀，把 VSC-HVDC 平台扩展到 ±525 kV、3 GW 以上（自述）'});
  F('hv_station','valvehall','Seatrium 称其建造的单座 2 GW 海上直流换流平台含 25,500 吨上部模块和 9,500 吨导管架，自 2024 年三季度起陆续开工（自述）。','h1');
  U('hv_station','valvehall','Seatrium','新加坡','海上换流平台建造','A',['h1']);
  F('hv_station','valve','许继电气称已形成 ±1100 千伏及以下特高压直流、±800 千伏及以下柔性直流输电设备成套能力，6.5 千伏/3 千安 IGBT 柔直换流阀实现挂网（自述）。','h2');
  U('hv_station','valve','许继电气','中国','换流阀与成套设备','A',['h2']);
  F('hv_station','valve','荣信汇科称自主研发的柔性直流换流阀已用于国内外多个特高压输电工程、海上风电送出工程及区域电网互联工程（自述）。','h3');
  U('hv_station','valve','荣信汇科','中国','柔直换流阀','A',['h3']);
  F('hv_station','xfmr','保变电气 2024 年投入 8071 万元，开展 ±800kV 特高压直流工程柔直变压器、大容量轻量化海上有载柔直变压器的开发设计（自述）。','h4');
  U('hv_station','xfmr','保变电气','中国','柔直变压器','A',['h4']);
  F('hv_station','reactor','特变电工旗下合容电气自主研发 ±800kV 桥臂电抗器，额定电感 40 mH，最高运行电压 ±816 kV（自述）。','h5');
  U('hv_station','reactor','特变电工（合容电气）','中国','桥臂电抗器','A',['h5']);
  F('hv_station','bushing','国家电网申报的 ±800 千伏/5000 安特高压柔性直流工程全系列穿墙套管，入选国家能源局第六批首台（套）重大技术装备；同批还有 750 兆伏安特高压柔直大容量换流变压器。','h6');
  TL('2026-11','tech','±800 千伏/5000 安柔直全系列穿墙套管、750 兆伏安柔直换流变压器入选第六批首台（套）重大技术装备','h6');
  F('hv_station','dcyard','住友电工与西门子能源、Südkabel 合作，完成全球首个 525 kV 直流电缆系统型式试验，系统带直流 GIS 接口（自述）。','h7');
  U('hv_station','dcyard','住友电工','日本','直流电缆','A',['h7']);
  TL('2020-08','tech','住友电工完成全球首个带直流 GIS 接口的 525 kV 直流电缆系统型式试验（自述）','h7');
  F('hv_station','acyard','CIGRE 教程介绍，MMC 柔直换流站用预投（充电）电阻限制启动阶段的充电电流。','h8');
  F('hv_station','vcool','高澜股份与中电普瑞电力工程有限公司就沙特柔直项目签订水冷系统和配水管路采购合同，合计 3.61 亿元（含税）（自述）。','h9');
  U('hv_station','vcool','高澜股份','中国','阀冷系统','A',['h9']);
  TL('2025-04','order','高澜股份签下沙特柔直项目水冷系统与配水管路合同，合计 3.61 亿元（自述）','h9');
  F('hv_station','cp','日立能源称 MACH™ 控制与保护系统是其电力电子方案背后的运行中枢（自述）。','h10');
  U('hv_station','cp','日立能源','瑞士','控制保护','A',['h10']);
  F('hv_valve','tower','荣信汇科招股书对阀塔的定义：带绝缘支撑结构、由多个阀段组成的高压电能变换设备。','h3');
  F('hv_valve','sm','西门子能源 HVDC PLUS 资料：半桥型 MMC 子模块只能以一种极性把功率电容接到端子上；半桥模块直流电流能力超过 2 kA，电压等级 6.5 kV（自述）。','h11');
  U('hv_valve','sm','西门子能源','德国','柔直换流阀','A',['h11']);
  ST('hv_sm','超过 2 kA','西门子能源半桥子模块的直流电流能力（自述）','h11');
  F('hv_valve','sm','CIGRE 论文：每个换流阀由多个半桥子模块组成，子模块可在三种状态下运行。','h12');
  F('hv_valve','vbc','许继电气称基于全国产芯片的柔直阀控设备已在舟山柔直工程投运（自述）。','h13');
  U('hv_valve','vbc','许继电气','中国','阀控设备','A',['h13']);
  F('hv_valve','vbc','许继集团称其高可靠集成化阀控硬件平台具备毫秒级暂时闭锁和微秒级永久性过流快速保护功能，用于珠海唐家湾 ±10 千伏/20 兆瓦中压配网柔直换流阀（自述）。','h14');
  F('hv_valve','pipe','高澜股份的直流阀冷产品包括空气冷却器、冷却塔、冷水机组、屏蔽泵、配水管路、Manifold 及快速接头，用于常规直流和柔性直流输电工程（自述）。','h15');
  U('hv_valve','pipe','高澜股份','中国','配水管路与快速接头','A',['h15']);
  F('hv_valve','insulator','神马电力中标藏东南至粤港澳大湾区 ±800 千伏特高压直流输电工程包 6，对应 62.82% 的直流绝缘子招标需求，金额约 3,750 万元（自述）。','h16');
  U('hv_valve','insulator','神马电力','中国','复合绝缘子','A',['h16']);
  TL('2026-06','order','神马电力中标藏粤 ±800 千伏直流工程 62.82% 的直流绝缘子需求（自述）','h16');
  ST('hv_valve','62.82%','神马电力在藏粤直流工程中标的直流绝缘子需求占比（自述）','h16');
  F('hv_valve','arrester','金冠电气中标柔性直流换流站用避雷器 8,486.09 万元，约占其 2024 年营收的 11.42%（自述）。','h17');
  U('hv_valve','arrester','金冠电气','中国','避雷器','A',['h17']);
  TL('2025-12','order','金冠电气中标柔性直流换流站用避雷器 8,486.09 万元（自述）','h17');
  F('hv_sm','igbt','东芝 ST3000GXH35A 是 4500 V/3000 A 压接式 IEGT（自述）。','h18');
  U('hv_sm','igbt','东芝','日本','压接式 IEGT','A',['h18']);
  ST('hv_sm','4500 V / 3000 A','东芝压接式 IEGT 的额定电压电流（自述）','h18');
  F('hv_sm','igbt','日立能源 StakPak 压接 IGBT 采用模块化外壳，多器件串联压装时保证芯片受压均匀；5SNA 3000K452300 为 4500 V/3000 A（自述）。','h19');
  U('hv_sm','igbt','日立能源','瑞士','压接式 IGBT','A',['h19']);
  F('hv_sm','cap','法拉电子 2025 年获得柔直工程干式电容器国产化首个批量应用项目订单（自述）。','h20');
  U('hv_sm','cap','法拉电子','中国','薄膜电容','A',['h20']);
  F('hv_sm','cap','TDK 的 EPCOS 直流支撑薄膜电容覆盖 900–3000 V DC、50–4000 µF（自述）。','h21');
  U('hv_sm','cap','TDK','日本','薄膜电容','A',['h21']);
  ST('hv_sm','900–3000 V DC','TDK 直流支撑薄膜电容的电压范围（自述）','h21');
  F('hv_sm','bypass','旭光电子为欧洲 BorWin6 海上风电柔直工程、沙特柔直工程配套的旁路开关已批量交付（自述）。','h22');
  U('hv_sm','bypass','旭光电子','中国','旁路开关','A',['h22']);
  F('hv_sm','bypass','英国国家 HVDC 中心报告：子模块内部故障时，可用机械旁路开关把故障子模块旁路。','h23');
  F('hv_sm','thyristor','派瑞股份称其独立研发的精准击穿型功率半导体器件已用于多个特高压柔性直流输电项目（自述）。','h24');
  U('hv_sm','thyristor','派瑞股份','中国','保护晶闸管','A',['h24']);
  F('hv_sm','thyristor','CIGRE 报告：桥臂电感的最小值取决于保护子模块里 IGBT、二极管和旁路晶闸管的需要。','h25');
  F('hv_sm','driver','Power Integrations 的 1SP0351 单通道即插即用门极驱动基于 SCALE-2 芯片组，适配 4500 V 等级 IGBT（自述）。','h26');
  U('hv_sm','driver','Power Integrations','美国','门极驱动','A',['h26']);
  F('hv_sm','psu','金升阳的高压开关电源产品手册称，这类电源广泛用于 SVG、光伏发电等新能源行业（自述）。','h27');
  U('hv_sm','psu','金升阳','中国','高压开关电源','A',['h27']);
  F('hv_sm','busbar','Mersen 称其叠层母排是 VSC MMC 换流器中连接 IGBT 功率模块的关键技术（自述）。','h28');
  U('hv_sm','busbar','Mersen','法国','叠层母排','A',['h28']);
  F('hv_sm','busbar','赛晶科技展出自研直流支撑电容器和层叠母排，称其直流支撑电容器用于柔直换流阀，已实现进口替代（自述）。','h29');
  U('hv_sm','busbar','赛晶科技','中国','层叠母排、直流支撑电容','A',['h29']);
  F('hv_igbt','diode','英飞凌的应用优化型压接 IGBT 有两种规格：集成续流二极管的 2000 A，不集成的 3000 A（自述）。','h30');
  U('hv_igbt','diode','英飞凌','德国','压接式 IGBT','A',['h30']);
  ST('hv_igbt','2000 A / 3000 A','英飞凌压接 IGBT 带、不带内置续流二极管的电流规格（自述）','h30');
  F('hv_igbt','moly','东芝压接 IEGT 用钼片从两面均匀压住每一颗芯片（自述）。','h31');
  U('hv_igbt','moly','东芝','日本','压接式 IEGT','A',['h31']);
  F('hv_igbt','subunit','日立能源 StakPak 为串联应用优化，把多个子单元装进玻纤增强框架，组成模块化封装（自述）。','h19');
  U('hv_igbt','subunit','日立能源','瑞士','压接式 IGBT','A',['h19']);
  F('hv_igbt','spring','东芝压接 IEGT 内的弹簧用来缓解热收缩，让压力保持恒定（自述）。','h31');
  F('hv_igbt','electrode','东芝压接 IEGT 靠机械压装，让每颗芯片的集电极和发射极与管壳上对应的铜电极接触（自述）。','h31');
  F('hv_igbt','housing','赛英电子 2026 年 5 月投资者关系活动记录：营业收入由陶瓷管壳及配件、封装散热基板和其他业务构成（自述）。','h32');
  U('hv_igbt','housing','赛英电子','中国','陶瓷管壳','A',['h32']);
  TL('2024-07','project','甘肃—浙江 ±800 千伏特高压柔直工程开工，线路全长 2370 公里，总投资约 353 亿元','h33');
  TL('2024-07','order','中国西电 6 家子公司中标换流变压器、直流穿墙套管、电容器、电阻器等，合计 18.34 亿元（自述）','h34');
  U('hv_station','bushing','中国西电','中国','换流变压器、直流穿墙套管','A',['h34']);
  TL('2025-03','supply','日立能源投资 7 亿瑞典克朗扩建瑞典卢德维卡业务，HVDC 试验能力将提高到五倍（自述）','h35');
  TL('2025-06','project','DolWin5 工程的 DolWin epsilon 海上换流平台完成安装，上部模块 11,450 吨','h36');
  TL('2025-09','project','总投资约 532 亿元的藏粤直流工程开工，计划 2029 年全面投运，每年向大湾区送电超 430 亿千瓦时（预测）','h37');
  ST('hv_station','约 532 亿元','藏粤 ±800 千伏直流工程总投资（新华社）','h37');
  TL('2025-12','order','GE Vernova 与 Seatrium 联合体拿下 TenneT 2.2 GW BalWin5 海上换流平台合同，计划 2032 年投运','h38');
  TL('2026-02','project','McDermott 为 TenneT LanWin1 海上换流平台切割首块钢板','h39');
  TL('2026-06','supply','日立能源在瑞士伦茨堡半导体基地开建新办公与物流楼，属于其 90 亿美元全球投资计划（自述）','h40');
  TL('2026-11','project','甘肃—浙江 ±800 千伏特高压柔直工程完成端对端联调，第一度甘肃电能跨越 2370 公里送达浙江','h41');
  ST('hv_station','44 项','国家电网累计建成投运的交直流特高压工程（新华社，2026-11）','h42');
  ST('hv_station','超 3.8 亿千瓦','国家电网跨区跨省输电能力（新华社）','h42');
  ST('hv_station','496 GW','2050 年欧洲海域发电装机（ENTSO-E，预测）','h43');
  F('hv_station','valve','日立能源称 70 多年前开创了商用 HVDC 技术（自述）。','h44');
  ST('hv_valve','30% 以上','荣信汇科称其换流阀占 2020 年以来国内已投运柔直工程容量的比例（自述）','h3');
  F('hv_valve','insulator','张北柔直电网中都换流站的阀厅装有 24 个阀塔，每个阀塔由 16 根绝缘子支撑。','h45');
  ST('hv_valve','132 个','张北中都换流站每座阀塔上的子模块数（新华社）','h45');
  ST('hv_valve','24 座','中都换流站阀厅内的阀塔数（新华社）','h45');
  F('hv_igbt','chip','新华社 2021 年报道，国内项目研制出满足柔直装备需求的 4500V/3000A 低通态压降和 3300V/3000A 高关断能力 IGBT 器件。','h46');
  ST('hv_igbt','4500 V / 3000 A','国内项目研制的柔直用压接型 IGBT（新华社，2021）','h46');
  F('hv_valve','shield','MDPI《Energies》2021 年论文：设计合理的电晕屏蔽罩能改善换流阀单元的电场分布；文中 ±200 kV 阀单元的起晕场强取 3.3 kV/mm。','h47');
  F('hv_sm','heatsink','Mersen 称已掌握用于压接器件双面液冷方案的真空钎焊技术，产品用于高压直流换流器（自述）。','h48');
  U('hv_sm','heatsink','Mersen','法国','液冷散热器','A',['h48']);
  F('hv_sm','heatsink','DAU 称液冷冷板是冷却系统的一部分，能有效冷却电力电子元件，应用于北海海上风电向德国南部送电的工程（自述）。','h49');
  U('hv_sm','heatsink','DAU','奥地利','液冷冷板','A',['h49']);
  F('hv_igbt','chip','三菱电机 3.3kV/1500A XB 系列 HVIGBT 模块采用自研 IGBT 芯片，开关损耗约降 15%（自述）。','h50');
  U('hv_igbt','chip','三菱电机','日本','高压 IGBT','A',['h50']);
  F('hv_igbt','chip','斯达半导称在加大自主 3300V–6500V 高压 IGBT 在轨道交通、高压直流柔性输变电等行业的推广（自述）。','h51');
  U('hv_igbt','chip','斯达半导','中国','高压 IGBT 芯片','A',['h51']);
  F('hv_igbt','gate','丹尼克斯的压接 IGBT 设有专用辅助发射极连接，保证各芯片的门极驱动信号同步（自述）。','h52');
  U('hv_igbt','gate','丹尼克斯','英国','压接式 IGBT','A',['h52']);
  F('hv_igbt','gate','英飞凌应用说明：数据手册给出的内部门极电阻值，应理解为一个等效的单一电阻（自述）。','h53');
  F('hv_igbt','housing','丹尼克斯压接 IGBT 是气密陶瓷管壳，芯片组件阵列夹在两块刚性铜电极之间（自述）。','h52');
  F('hv_sm','psu','《电工技术学报》论文：模拟子模块高位取能电源上电时，子模块电容电压超过设定值后，子模块控制 FPGA 才能正常运行。','h54');
  F('hv_valve','tower','日立能源称澳大利亚 Marinus Link 柔直工程配 48 座 11 米高的阀结构和 8 台大型 HVDC 变压器（自述）。','h55');
  F('hv_station','valve','许继电气中标国家电网 2026 年特高压新增第一次设备招标：换流阀 11.71 亿元、直流控制保护系统 1.04 亿元（自述）。','h56');
  TL('2026-05','order','许继电气中标国网 2026 年特高压第一次招标换流阀 11.71 亿元（自述）','h56');
  F('hv_sm','cap','赛晶科技预计报告期收入约 12.68 亿元，主要因集中交付甘肃—浙江柔直工程的直流支撑电容器及其在线监测系统（自述）。','h57');
  F('hv_station','valve','TenneT 计划在北海安装超过 14 座 2 GW 海上直流换流平台（预测）。','h58');
  F('hv_igbt','chip','斯达半导募投项目形成年产 30 万片 6 英寸 3300V 以上高压特色功率芯片的能力（自述）。','h59');
  ST('hv_igbt','30 万片/年','斯达半导 6 英寸 3300V 以上高压功率芯片产能（自述）','h59');
  F('hv_igbt','chip','赛晶科技 2025 年上半年自研功率半导体收入约 5310 万元，同比增约 231%；柔性输电收入约 2.96 亿元（自述）。','h60');
  U('hv_igbt','chip','赛晶科技','中国','IGBT','A',['h60']);
  TL('2024-05','order','日立能源联合体与 RTE 签下 45 亿欧元合同，建三座海上直流换流平台和三座陆上换流站（自述）','h61');
  TL('2024-11','supply','三菱电机投资约 100 亿日元新建功率半导体模块组装检测工厂，计划 2026 年 10 月投产（自述）','h62');
  TL('2025-05','project','Dogger Bank 最后一座海上换流平台完成安装，三座平台各可接收 1.2 GW 风电','h63');
  TL('2026-03','project','阳江三山岛海上风电柔直工程海上换流站上部组块封顶，计划 10 月投产（预测）','h64');
  TL('2026-07','supply','日立能源北京 HVDC 工厂升级柔直换流阀生产线（自述）','h65');
  TL('2026-08','tech','GE Vernova 推出大电流柔直换流阀，把 VSC-HVDC 平台扩展到 ±525 kV、3 GW 以上（自述）','h66');
  U('hv_station','valve','GE Vernova','美国','柔直换流阀','A',['h66']);
  })(T._api);

  TIMELINE.sort((a,b)=>a[0]<b[0]?-1:1);
  delete T._api;
})();
