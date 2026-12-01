/* 课题：储能集装箱。骨架在前，核对后的数据由 BESS_DATA 段填入。 */
(function(){
  const SRC={};
  const part=(id,name,en,qty,blurb,chain,take,drill)=>({id,name,en,qty,blurb,facts:[],chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup:[],rep:[],take,drill});
  const LEVELS={
   bess_box:{name:'整箱',en:'Battery energy storage container',scale:'示意模型，二十尺储能集装箱，侧板揭开，通用造型，未按真实尺寸',view:[.6,.35,.75],
    intro:'电网和数据中心旁边一排排白色的铁皮箱子。箱子里是几千颗电芯排成的电池簇，加上管它们的电池管理系统、给它们降温的液冷机组和一套消防系统。旁边再配一台变流器，把直流电变成交流电并网。电价低时充、高时放，或者在新能源发电忽高忽低时帮电网稳住频率。',
    stats:[],
    parts:[
     part('container','箱体','Container enclosure','1 个','按集装箱规格做的钢箱，要防水、防尘、防腐，还要能吊装和海运。',['钢板、保温材料、密封件','焊接、喷涂、气密测试','系统集成'],'箱体本身不难，难的是在有限空间里把散热、消防和检修通道都排下。'),
     part('rack','电池簇','Battery racks','若干簇','一排排竖起来的架子，每层放一个电池模组，串起来到上千伏。',['电芯、模组结构件','模组装配、成簇','系统集成'],'电池簇占整箱成本的大头。往下看它怎么拆。','bess_rack'),
     part('bms','电池管理系统','Battery management system','1 套','三层结构：模组里的采样板、每簇的簇控、整箱的总控，盯着每颗电芯的电压和温度。',['采样芯片、MCU、隔离器件','板卡制造、软件','系统集成'],'电芯一致性越差，BMS 越要会均衡和预警。'),
     part('cool','液冷机组','Liquid cooling unit','1 台','挂在箱体一端的制冷机，把冷却液送进每个模组底下的液冷板。',['压缩机、换热器、水泵','整机装配','系统集成'],'液冷已经替代风冷成为大储主流。往下看液冷系统。','bess_cool'),
     part('fire','消防系统','Fire suppression','1 套','烟感、温感、可燃气体探测，加上气体灭火或喷淋。热失控一旦发生，首先要阻止它在电芯之间蔓延。',['探测器、灭火剂、管路','成套','系统集成'],'储能电站的事故大多跟消防和热失控蔓延有关，各国标准越来越严。'),
     part('combiner','高压箱与汇流柜','HV box & DC combiner','1 套','把各簇的直流电汇到一起，带断路器、熔断器和绝缘监测。',['直流断路器、熔断器、铜排','成套装配','系统集成'],'直流侧电压越来越高，开断能力要求跟着提高。'),
     part('pcs','储能变流器','Power conversion system','1 台','把电池的直流电变成电网的交流电，或者反过来充电。有的放在箱外，有的直接集成在箱内。',['功率半导体、电容、电感','整机装配、测试','并网'],'变流器决定了储能能不能参与调频这类“快活”。往下看它的内部。','bess_pcs'),
     part('ems','能量管理与控制柜','EMS & control','1 套','决定什么时候充、什么时候放、充放多少，并和电网调度通信。',['工控机、通信模块','软件','电站运营'],'同样的硬件，调度策略不同，收益可以差很多。'),
     part('aux','辅助配电','Auxiliary power','1 套','给液冷、照明、消防和控制系统供电的小配电箱。',['低压电器','成套','系统集成'],'常规件。')]},

   bess_rack:{name:'电池簇',en:'Battery rack',scale:'示意模型，单簇电池架，模组抽出，局部放大电芯',view:[.55,.3,.8],
    intro:'一簇电池是十几个模组摞在一个架子上，每个模组里是几十颗方形磷酸铁锂电芯。电芯越做越大，从两百多安时到三百多安时，再到五百安时以上，为的是用更少的零件装下更多的电。',
    stats:[],
    parts:[
     part('cell','电芯','Prismatic LFP cell','每簇几百颗','铝壳方形磷酸铁锂电芯，储能用的寿命要求比车用长得多。',['正负极材料、电解液、隔膜','涂布、卷绕或叠片、化成','模组装配'],'储能电芯的竞争主要在循环寿命和单颗容量。'),
     part('module','电池模组','Battery module','每簇十几个','几十颗电芯串在一起，两端夹板、侧面钢带捆紧。',['结构件、绝缘片','自动化装配、焊接','成簇'],'大电芯让模组的零件越来越少。'),
     part('busbar','汇流排','Busbars','每模组几十片','把相邻电芯的极柱连起来的铝排或铜排，激光焊上去。',['铝、铜','冲压、激光焊','模组装配'],'焊接质量直接影响内阻和发热。'),
     part('csc','采样板','Cell supervision circuit','每模组 1 块','贴在模组上的小电路板，测每颗电芯的电压和几个温度点。',['采样芯片、FPC','SMT','BMS'],'采样精度是 BMS 判断的基础。'),
     part('coldplate','液冷板','Cold plate','每模组 1 块','垫在模组底下的铝板，里面有流道，冷却液从这里把热带走。',['铝型材或冲压板','钎焊、搅拌摩擦焊','液冷系统'],'温度均匀比温度低更重要，温差大了电芯寿命不一。'),
     part('frame','簇架','Rack frame','1 个','承重的钢架子，也要考虑地震和运输时的冲击。',['型钢、钣金','焊接、喷涂','系统集成'],'常规件。'),
     part('hvbox','簇级高压箱','Rack HV box','1 个','每簇顶上或底下的小控制盒，里面有继电器、熔断器、电流传感器和簇控板。',['继电器、熔断器、传感器','装配','系统集成'],'一簇出了问题，靠它把这簇切出去。'),
     part('fuse','熔断器与继电器','Fuses & contactors','每簇若干','直流侧的保护和开关元件。',['银铜合金、陶瓷管壳','精密装配','高压箱'],'直流电弧难灭，元件要专门为直流设计。'),
     part('harness','线束','Wiring harness','每簇 1 套','采样线、通信线、高压线。',['铜线、连接器','裁线、压接','成簇'],'连接器松动是现场常见隐患。')]},

   bess_pcs:{parent:'bess_box',name:'储能变流器',en:'Power conversion system',scale:'示意模型，单台储能变流器柜，柜门打开',view:[.55,.3,.8],
    intro:'变流器是储能系统的“嘴”：电池只认直流，电网只认交流，中间靠一组功率半导体以每秒上万次的速度开关，把电流切成想要的波形。它既能把电送出去，也能把电收回来。',
    stats:[],
    parts:[
     part('igbt','功率模块','Power modules','若干组','IGBT 或碳化硅模块，真正干活的开关。',['硅片或碳化硅衬底、DBC 基板','芯片制造、封装','变流器装配'],'功率模块是变流器里最贵、也最考验供应链的件。'),
     part('cap','直流支撑电容','DC-link capacitors','一排','薄膜电容，把直流母线电压撑稳。',['聚丙烯薄膜、金属化','卷绕、喷金','变流器装配'],'寿命和耐温决定了整机寿命。'),
     part('filter','滤波电感','Filter inductors','几组','把开关产生的毛刺滤掉，让输出接近正弦波。',['铁芯、铜线','绕制','变流器装配'],'体积大、重量大，是柜子尺寸的主要来源。'),
     part('controller','控制板','Control board','1 套','数字信号处理器跑控制算法，决定每个开关什么时候动作。',['DSP/MCU、驱动芯片','SMT、软件','变流器装配'],'构网型控制让储能能像发电机一样“撑住”电网，是近年的技术热点。'),
     part('heatsink','散热器与风扇','Heatsink & fans','1 套','功率模块底下的铝散热器，加风扇或液冷。',['铝型材、风扇','加工、装配','变流器装配'],'散热决定了同样的模块能扛多大电流。'),
     part('breaker','交流断路器与接触器','AC breaker & contactor','1 套','并网侧的开关和保护。',['触头、灭弧室','装配','变流器装配'],'常规件。'),
     part('cabinet','柜体','Cabinet','1 个','户外柜或集装箱式，要防水、防尘、防盐雾。',['钢板','钣金、喷涂','系统集成'],'常规件。')]},

   bess_cool:{parent:'bess_box',name:'液冷系统',en:'Liquid cooling system',scale:'示意模型，液冷机组外壳揭开，管路展开',view:[.55,.35,.78],
    intro:'电芯怕热也怕冷，最舒服的温度区间不宽。液冷系统就是一台小冷水机：压缩机制冷，把冷却液降温后送进每个模组底下的液冷板，再把热带回来，从冷凝器排到箱外。',
    stats:[],
    parts:[
     part('chiller','压缩机','Compressor','1 台','制冷循环的心脏，多用涡旋压缩机，部分用变频。',['电机、涡旋盘','精密加工、装配','液冷机组'],'变频能省电，也能把温度控得更稳。'),
     part('condenser','冷凝器与风机','Condenser & fan','1 组','把热量排到箱外空气里的换热器和风扇。',['铝翅片、铜管或微通道','钎焊、装配','液冷机组'],'风机是储能箱噪声的主要来源。'),
     part('pump','水泵','Coolant pump','1 至 2 台','推动冷却液在管路里循环。',['电机、叶轮','装配','液冷机组'],'泵坏了整箱就要降功率，常做冗余。'),
     part('pipe','管路与快插接头','Piping & quick connectors','几十米','把冷却液分配到每个模组的主管、支管和快插接头。',['橡胶管、尼龙管、铝管','挤出、装配','系统集成'],'漏液是液冷最担心的事，接头质量很关键。'),
     part('coolant','冷却液箱','Coolant & reservoir','1 个','乙二醇水溶液和膨胀水箱。',['乙二醇、缓蚀剂','调配','运维'],'常规件，但要防冻、防腐。'),
     part('valve','膨胀阀与阀门','Expansion valve & valves','若干','电子膨胀阀控制制冷剂流量，另有截止阀、排气阀。',['阀体、步进电机','精密装配','液冷机组'],'电子膨胀阀的精度影响控温。'),
     part('sensor','温度压力传感器','Sensors','若干','监测进出水温度、压力和流量。',['传感元件','标定','液冷机组'],'常规件。')]}

  };
  const ORDER=['bess_box','bess_rack','bess_pcs','bess_cool'];
  const TIMELINE=[];
  TOPICS.bess={id:'bess',name:'储能集装箱',en:'Battery energy storage',root:'bess_box',
    main:{bess_box:'bess_rack'},
    tl:{maker:'电池与集成商',order:'订单与项目',policy:'政策与市场',safety:'安全与标准',tech:'技术'},tlTitle:'储能装进集装箱以后',tlSpan:'',SRC,LEVELS,ORDER,TIMELINE};

  const T=TOPICS.bess;
  const P=(lv,id)=>LEVELS[lv].parts.find(p=>p.id===id);
  T._api={
    src:(id,o)=>{SRC[id]=o;},
    fact:(lv,id,text,s)=>{const p=P(lv,id);p.facts.push([text,s]);[].concat(s).forEach(x=>{if(!p.rep.includes(x))p.rep.push(x);});},
    sup:(lv,id,co,region,role,conf,s)=>{const p=P(lv,id);p.sup.push([co,region,role,conf,s]);s.forEach(x=>{if(!p.rep.includes(x))p.rep.push(x);});},
    stat:(lv,v,label,s)=>LEVELS[lv].stats.push([v,label,s]),
    tl:(d,k,text,s)=>TIMELINE.push([d,k,text,s])
  };
    (function(a){const S=a.src,F=a.fact,U=a.sup,ST=a.stat,TL=a.tl;
  S('b1',{t:'Energy Storage Enters the 100-Gigawatt Era: Three Things to Know',p:'BloombergNEF',d:'2026-05-07',u:'https://about.bnef.com/insights/clean-energy/energy-storage-enters-the-100-gigawatt-era-three-things-to-know/',k:'机构',sum:'2025 年全球新增储能装机（不含抽水蓄能），同比增长 48%（BNEF）'});
  S('b2',{t:'Global energy storage market surpasses 100 GW annual installation milestone in 2025',p:'Wood Mackenzie',d:'2026-01-13',u:'https://www.woodmac.com/news/opinion/global-energy-storage-market-surpasses-100-gw-annual-installation-milestone-in-2025/',k:'机构',sum:'2025 年中国占全球储能新增装机的比例（Wood Mackenzie）'});
  S('b3',{t:'Energy Storage Systems Cost Survey 2025',p:'BloombergNEF',d:'2025-12-10',u:'https://www.bnef.com/insights/38229',k:'机构',sum:'2025 年全球储能交钥匙系统均价，比 2024 年降 31%（BNEF 调查）'});
  S('b4',{t:'At nearly 200GWh, China’s new energy storage deployment rate hit record high in 2025',p:'Energy-Storage.News',d:'2026-01-30',u:'https://www.energy-storage.news/at-nearly-200gwh-chinas-new-energy-storage-deployment-rate-hit-record-high-in-2025/',k:'媒体',sum:'2025 年中国新型储能新增装机（CNESA）'});
  S('b5',{t:'New U.S. electric generating capacity expected to reach a record high in 2026',p:'U.S. EIA',d:'2026-02-20',u:'https://www.eia.gov/todayinenergy/detail.php?id=67205',k:'机构',sum:'2025 年美国新增公用事业级电池储能，创纪录（EIA）'});
  S('b6',{t:'Batteries and Secure Energy Transitions - Outlook for battery demand and supply',p:'IEA',d:'',u:'https://www.iea.org/reports/batteries-and-secure-energy-transitions/outlook-for-battery-demand-and-supply',k:'机构',sum:'IEA 净零情景下 2030 年全球电池储能需达到的规模，约为当时的 14 倍（预测）'});
  S('b7',{t:'CATL Unveils TENER, the World’s First Five-Year Zero Degradation Energy Storage System wit',p:'CATL',d:'2024-04-09',u:'https://www.catl.com/en/news/6232.html',k:'官方',sum:'宁德时代发布天恒储能系统，标准 20 尺集装箱装下 6.25 MWh（自述）'});
  S('b8',{t:'Sungrow and Algihaz’ 7.8GWh Saudi Arabia BESS connected to grid',p:'Energy-Storage.News',d:'2025-12-18',u:'https://www.energy-storage.news/sungrow-and-algihaz-7-8gwh-saudi-arabia-bess-connected-to-grid/',k:'媒体',sum:'阳光电源与沙特 Algihaz 签下三个项目共 7.8 GWh 储能订单，超过 1,500 台 PowerTitan 2'});
  S('b9',{t:'Fluence to use Mosaic technology for 3.6GWh of Akaysha BESS in Australia',p:'Energy-Storage.News',d:'2024-11-25',u:'https://www.energy-storage.news/fluence-to-use-mosaic-technology-for-3-6gwh-of-akaysha-bess-in-australia/',k:'媒体',sum:'Fluence 为澳大利亚 Akaysha Energy 的 3.64 GWh 储能资产提供 Mosaic AI 竞价软'});
  S('b10',{t:'Wärtsilä introduces Quantum3: A complete, high-density AC block energy storage system with',p:'Wärtsilä',d:'2024-09-04',u:'https://www.wartsila.com/media/news/04-09-2024-wartsila-introduces-quantum3-a-complete-high-density-ac-block-energy-storage-system-with-industry-leading-features-and-controls-3489850',k:'官方',sum:'瓦锡兰发布 Quantum3 交流块储能系统（自述）'});
  S('b11',{t:'Tesla battery Megafactory in Shanghai launches production',p:'中国政府网',d:'2025-02-11',u:'https://english.www.gov.cn/news/202502/11/content_WS67ab0e6cc6d0868f4e8ef917.html',k:'机构',sum:'特斯拉上海储能超级工厂投产，初期年产能 1 万台 Megapack，约 40 GWh'});
  S('b12',{t:'Fluence Unveils Smartstack, a High-Density AC-based Energy Storage Platform with a Breakth',p:'Fluence Energy',d:'2025-02-13',u:'https://ir.fluenceenergy.com/news-releases/news-release-details/fluence-unveils-smartstack-high-density-ac-based-energy-storage',k:'官方',sum:'Fluence 发布 Smartstack 储能平台，单套最高 7.5 MWh，预计 2025 年四季度开始交付（自述）'});
  S('b13',{t:'Hithium deploys 1175Ah ’long-duration’ cells at 4GWh BESS projects in Saudi Arabia',p:'Energy-Storage.News',d:'2025-08-27',u:'https://www.energy-storage.news/hithium-deploys-1175ah-long-duration-cells-at-4gwh-bess-projects-in-saudi-arabia/',k:'媒体',sum:'海辰储能拿下沙特电力公司与 Alfanar 合作的 4 GWh 储能合同，系统设计可在 -30°C 至 60°C 运行（'});
  S('b14',{t:'BYD launches 14.5MWh BESS as energy density race continues',p:'Energy-Storage.News',d:'2025-09-23',u:'https://www.energy-storage.news/byd-launches-14-5mwh-bess-as-energy-density-race-continues/',k:'媒体',sum:'比亚迪在深圳发布“浩瀚”储能系统，单台 14.5 MWh（自述）'});
  S('b15',{t:'EVE Energy’s World’s First 628Ah Ultra-Large Battery Energy Storage Station Connected to G',p:'EVE Energy',d:'2026-02-10',u:'https://www.evebattery.com/en/news-1894',k:'官方',sum:'亿纬锂能称一座配 80 套 Mr. Giant 5 MWh 系统的 400 MWh 储能电站，是全球首个规模化使用 62'});
  S('b16',{t:'Sineng Electric and Trinasolar partner for Egyptian energy storage project',p:'Energy Monitor',d:'2025-01-22',u:'https://www.energymonitor.ai/news/sineng-electric-trinasolar/',k:'媒体',sum:'上能电气与天合光能合作，为埃及 300 MWh Abydos 储能项目供应 5 MW 集中式 PCS 中压一体机（自述）'});
  S('b17',{t:'深圳市英维克科技股份有限公司2025年年度报告摘要',p:'巨潮资讯网',d:'',u:'http://static.cninfo.com.cn/finalpage/2026-04-21/1225131812.PDF',k:'官方',sum:'英维克 2025 年储能应用营业收入，同比增长约 14%（年报）'});
  S('b18',{t:'CATL unveils ’five-year zero degradation’ BESS with 6.25MWh per container',p:'Energy-Storage.News',d:'',u:'https://www.energy-storage.news/catl-unveils-five-year-zero-degradation-bess-with-6-25mwh-per-container/',k:'媒体',sum:'宁德时代天恒用 430 Wh/L 的磷酸铁锂电芯，20 尺集装箱装 6.25 MWh；占地面积单元层面减少 30%、整个'});
  S('b19',{t:'Sungrow launches PowerTitan 3.0 with modular design',p:'Energy-Storage.News',d:'',u:'https://www.energy-storage.news/sungrow-launches-powertitan-3-0-with-modular-design/',k:'媒体',sum:'阳光电源 PowerTitan 3.0 有 10 尺、20 尺、30 尺三种规格，容量分别为 3.45、6.9 和 12'});
  S('b20',{t:'Stackable Battery Management Unit Reference Design for Energy Storage Systems (TIDUF46)',p:'Texas Instruments',d:'2023-10',u:'https://www.ti.com/lit/pdf/tiduf46',k:'官方',sum:'TI 的电池管理参考设计里，一个 1500 V 电池簇由 470 颗电芯串联组成。'});
  S('b21',{t:'Fluence Launches 7.5 MWh Modular AC-Based BESS Platform',p:'CNESA',d:'2025-02-20',u:'https://en.cnesa.org/latest-news/2025/2/20/fluence-launches-75-mwh-modular-ac-based-bess-platform',k:'机构',sum:'Fluence Smartstack 用 314 Ah 电芯，单套最高 7.5 MWh；它把系统拆成更容易运输的单元，这'});
  S('b22',{t:'Sensata Technologies Lithium Balance n3-BMS (press release)',p:'Sensata Technologies',d:'2022-09-13',u:'https://www.sensata.com/contact/newsroom/sensata-technologies-lithium-balance-debuts-asil-c-certified-battery-management',k:'官方',sum:'Sensata 旗下 Lithium Balance 的 n3-BMS 获得 ASIL C 功能安全认证，是现成可用的电'});
  S('b23',{t:'200 MW/400 MWh Energy Storage Project Accelerates Delivery with Sungrow’s Full-Chain Intel',p:'Sungrow',d:'2026-08-25',u:'https://www.sungrowpower.com/en/200-mw-400-mwh-energy-storage-project-accelerates-delivery-with-sungrows-full-chain-intelligent-delivery',k:'官方',sum:'阳光电源称 PowerTitan 3.0 的温控能做到 1°C 级的精准热平衡（自述）。'});
  S('b24',{t:'UL9540A: New edition of key BESS fire safety standard ’establishes new precedent’',p:'Energy-Storage.News',d:'2026-03-17',u:'https://www.energy-storage.news/ul9540a-new-edition-of-key-bess-fire-safety-standard-establishes-new-precedent/',k:'媒体',sum:'新版 NFPA 855（2026 版）把大规模火烧测试（LSFT）列为强制要求。'});
  S('b25',{t:'Energy Storage Safety and Risk Mitigation (PNNL slides)',p:'PNNL',d:'',u:'https://www.pnnl.gov/sites/default/files/media/file/Energy%20Storage%20Safety%20and%20Risk%20Mitigation.pdf',k:'机构',sum:'PNNL 资料提到，储能消防可用产气（off-gas）探测、气溶胶灭火，并用符合 NFPA 69 的通风来降低爆炸风险。'});
  S('b26',{t:'Switching & Protection solutions for DC Combiners in Battery Systems (ABB Application Note',p:'ABB',d:'2022-09',u:'https://campaign-el.abb.com/Switching_and_Protection_DC_BESS_US-UL',k:'官方',sum:'ABB 应用说明称，直流储能保护包括馈线过流保护、直流隔离开关、电涌保护器，以及电压、电流、温度监测（自述）。'});
  S('b27',{t:'Sungrow Liquid-Cooled ESS PowerTitan 2.0 is Set to Unleash the AC Block Era',p:'Sungrow',d:'2024-09-23',u:'https://www.sungrowpower.com/en/newsdetail/sungrow-liquid-cooled-ess-powertitan-2-0-is-set-to-unleash-the-ac-block-era',k:'官方',sum:'阳光电源 PowerTitan 2.0 把 5 MWh 电池和 2.5 MW 变流器装进一个标准 20 尺集装箱（自述）'});
  S('b28',{t:'Wärtsilä GEMS Digital Energy Platform: Total optimisation',p:'Wärtsilä',d:'',u:'https://www.wartsila.com/energy/engine-power-plant-solutions/lifecycle-services/lifecycle-solutions/decarbonisation-services/reference-case-gems-digital-energy-platform',k:'官方',sum:'瓦锡兰称其 GEMS 平台每秒采集 10 万个数据点（自述）。'});
  S('b29',{t:'Mosaic Intelligent Bidding Software for Renewables and Energy Storage',p:'Fluence Energy',d:'2025-12-04',u:'https://fluenceenergy.com/mosaic-intelligent-bidding-software/',k:'官方',sum:'Fluence 称 Mosaic 可接任意供应商的储能和新能源资产，用机器学习自动参与批发电力市场，并按每个资产的质保约'});
  S('b30',{t:'Utility-Scale BESS: Containerized Architecture, Inverter Topologies, and Megawatt Dispatch',p:'BatteryBase',d:'2026-10-06',u:'https://batterybase.online/utility-scale-bess-containerized-architecture-inverter-topologies-and-megawatt-dispatch/',k:'媒体',sum:'行业资料称，液冷冷板方案可把整个集装箱内电芯间温差控制在 ±2.5°C 以内。'});
  S('b31',{t:'Energy Storage Battery Cells-Hithium',p:'HiTHIUM',d:'',u:'https://www.hithium.com/products/cell.html',k:'官方',sum:'海辰储能 ∞Cell 587Ah 磷酸铁锂电芯标称循环 ≥11,000 次，体积能量密度约 413 Wh/L（自述）。'});
  S('b32',{t:'Bigger batteries, better service: EVE Energy begins mass production of 600Ah+ energy stora',p:'Energy-Storage.News',d:'',u:'https://www.energy-storage.news/bigger-batteries-better-service-eve-energy-begins-mass-production-of-600ah-energy-storage-cells-this-year/',k:'媒体',sum:'亿纬锂能 Mr Big 电芯容量 628 Ah，是行业主流 314 Ah 的两倍多，采用第四代高速叠片工艺（自述）。'});
  S('b33',{t:'587Ah / 1175Ah: Are Ultra-Large Cells Ready for Grid-Scale Projects?',p:'HiTHIUM',d:'2026-10-10',u:'https://www.hithium.com/blog/industry/details/486',k:'官方',sum:'海辰储能称 1175 Ah 电芯更适合四小时储能项目，2025 年 6 月开始量产；电芯总数少了，母排、端子和 BMS '});
  S('b34',{t:'High-Performance 1P104S Battery Pack Solutions for Utility-Scale Energy Storage',p:'Dagong ESS',d:'',u:'https://www.dagongess.com/news/High-Performance-1P104S-Battery-Pack-Solutions-for-Utility-Scale-Energy-Storage.html',k:'官方',sum:'储能电池包常用“104S”这类写法，表示 104 颗电芯串联。'});
  S('b35',{t:'Busbar Technology (Rogers Corporation)',p:'Rogers Corporation',d:'',u:'https://www.rogerscorp.com/advanced-electronics-solutions/technical-expertise/busbar-technology',k:'官方',sum:'罗杰斯称叠层母排电感低、特征阻抗低，能做出更紧凑的设计，节省空间和重量（自述）。'});
  S('b36',{t:'UW Laser and Yilian Technology Reached Cooperation on CCS Automation Production',p:'UW Laser',d:'2024-05-22',u:'https://en.uwlaser.com/news/detail207.html',k:'官方',sum:'联赢激光与易联科技合作的 CCS 自动化产线，用激光焊接把铜铝复合母排与多颗电芯串并联起来（自述）。'});
  S('b37',{t:'BQ79616 16-Series Battery Monitor, Balancer, and Integrated Hardware Protector',p:'Texas Instruments',d:'2026-06',u:'https://www.ti.com/lit/ds/symlink/bq79616.pdf',k:'官方',sum:'TI 的 BQ79616 电池监测芯片可在 200 微秒内完成 16 串电芯的高精度电压测量，ADC 精度 ±1.5 m'});
  S('b38',{t:'Battery Stack Monitor Maximizes Performance of Li-Ion Batteries in Hybrid and Electric Veh',p:'Analog Devices',d:'2019-09-01',u:'https://www.analog.com/en/resources/technical-articles/battery-stack-monitor-maximizes-performance-of-li-ion-batteries.html',k:'官方',sum:'ADI 的 isoSPI 接口只要一个简单变压器和一对双绞线，可菊花链连接，用来替代 CAN 总线；ADI 称 CAN '});
  S('b39',{t:'BESS Battery Cold Plates for 1P52S and 1P104S Packs | ToneCooling',p:'Tone Cooling',d:'2024-10-25',u:'https://tonecooling.com/cold-plate-for-energy-storage-system/',k:'官方',sum:'一家冷板厂商的冲压钎焊冷板材料为 AL3003 铝合金或 Q235 钢（自述）。'});
  S('b40',{t:'PACK-1P52S - Wattecho',p:'Wattecho',d:'',u:'https://www.wattecho.com/product/pack-1p52s/',k:'官方',sum:'一款 1P52S 储能电池包在电芯底部与冷板之间涂 2.0 W/(m·K) 的导热胶，冷板底部喷保温层防结露（自述）。'});
  S('b41',{t:'What Is Inside a BESS Container? Components, Layout and Safety Systems',p:'Sunpal Group',d:'2026-08-07',u:'https://www.sunpalgroup.com/what-is-inside-a-bess-container-components-layout-and-safety-systems',k:'官方',sum:'储能集装箱厂商称其结构按 25 年设计寿命，用耐候钢并做防腐涂层（自述）。'});
  S('b42',{t:'Internal Firewall: Silica & Ceramic Aerogel Thermal Runaway Mitigation',p:'CN-Aerogel',d:'',u:'https://www.cn-aerogel.com/new-energy/new-energy.html',k:'官方',sum:'气凝胶厂商称其二氧化硅/陶瓷气凝胶能承受 1200°C 火焰直烧 30 分钟以上不被烧穿，并符合 UL 9540A（自述'});
  S('b43',{t:'Industrial DC Contactors',p:'TE Connectivity',d:'2025-12-15',u:'https://www.te.com/en/products/relays-and-contactors/contactors/dc-contactors/intersection/industrial-dc-contactors.html',k:'官方',sum:'TE 的 ECP 600B 系列直流接触器触点电流 800 A、最高 1500 VDC；ECPN/S 系列专为储能设计，'});
  S('b44',{t:'High Voltage DC Relay | HVDC Relay | DC Contactor | Relays | HONGFA',p:'Hongfa',d:'',u:'https://www.hongfa.com/Product/List/dc-relay',k:'官方',sum:'宏发的高压直流继电器采用陶瓷钎焊密封、氢基保护气体和磁吹灭弧（自述）。'});
  S('b45',{t:'Mersen AC & DC high speed fuses solutions (brochure)',p:'Mersen',d:'',u:'https://www.mersen.com/sites/default/files/medias/files/2025-04/BR-MERSEN-AC-DC-FUSE-SOLUTIONS-EN.pdf',k:'官方',sum:'美尔森称其 aBat 熔断器额定 1500 VDC、分断能力 250 kA，保护范围从模块、电池簇一直到整个集装箱（自述'});
  S('b46',{t:'TE Connectivity: Every Connection Counts | TE Connectivity',p:'TE Connectivity',d:'2024-08-19',u:'https://www.te.com/en/product-CAT-352-H350.html',k:'官方',sum:'TE 的储能堆叠连接器触点额定电流最高 350 A，可选配温度传感器（自述）。'});
  S('b47',{t:'onsemi and Sungrow Advance Utility-Scale Energy Storage Performance with SiC Hybrid Techno',p:'onsemi',d:'2026-10-14',u:'https://www.onsemi.com/company/newsroom/news-and-insights/onsemi-and-sungrow-advance-utility-scale-energy-storage-performance-with-sic-hybrid-technology',k:'官方',sum:'安森美称阳光电源 PowerTitan 3.0 采用其碳化硅混合功率集成模块，峰值效率超过 99.3%（自述）。'});
  S('b48',{t:'TDK presents DC-link capacitors with ultra-low inductance for SiC-based power electronics',p:'TDK',d:'2026-06-03',u:'https://www.tdk-electronics.tdk.com/en/374108/tech-library/articles/products-technologies/products-technologies/tdk-presents-dc-link-capacitors-with-ultra-low-inductance-for-sic-based-power-electronics-/3673076',k:'官方',sum:'TDK 的 B25696H 系列 MKP 薄膜直流支撑电容，额定直流电压 900 至 2000 V，自感低至 30 nH'});
  S('b49',{t:'DC-Link | Film | Capacitors | Vishay',p:'Vishay',d:'',u:'https://www.vishay.com/en/capacitors/film/dc-link/',k:'官方',sum:'威世 MKP1848H 薄膜直流支撑电容通过 85°C / 85% RH、1000 小时的湿热偏压测试（自述）。'});
  S('b50',{t:'SACE Emax 2 MS/DC-E | ABB',p:'ABB',d:'',u:'https://www.abb.com/global/en/areas/electrification/low-voltage/circuit-breakers/air-circuit-breakers/emax2/ms-dc-e',k:'官方',sum:'ABB SACE Emax 2 直流隔离开关的 IEC 系列适用于最高 1500 V DC、4000 A 的装置，短时耐'});
  S('b51',{t:'BESS Enclosure Specs: IP66/IP55 and C5 Corrosion Protection',p:'Solis',d:'2026-11-16',u:'https://blog.solisinverters.com/blog/BESS-Enclosure-Specs-IP66-IP55-and-C5-Corrosion-Protection.html',k:'官方',sum:'锦浪（Solis）称其户外储能逆变器防护等级 IP66，即完全防尘、防强力喷水；C5 防腐等级覆盖沿海盐雾等环境（自述）'});
  S('b52',{t:'Heat exchangers – brazed and gasketed | Danfoss',p:'Danfoss',d:'',u:'https://www.danfoss.com/en/products/dcs/heat-exchangers/',k:'官方',sum:'丹佛斯提供微通道换热器和 microplate 板式冷凝器（自述）。'});
  S('b53',{t:'SANHUA launches Brazed Plate Heat Exchangers – BPHE',p:'Sanhua',d:'2023-10-02',u:'https://www.sanhuaeurope.com/en/news/sanhua-launches-brazed-plate-heat-exchangers-bphe',k:'官方',sum:'三花称其钎焊板式换热器用非对称板型减小一次侧容积，压降比同类非对称产品低 25%（自述）。'});
  S('b54',{t:'Shinhoo Coolant Pumps: Powering Precision Thermal Management Across Industries',p:'Shinhoo',d:'2025-07-18',u:'https://en.shinhoone.com/news_xq/33.html',k:'官方',sum:'新沪的屏蔽电机循环泵用 IE5 能效电机，零泄漏，可在 -40°C 至 110°C 工作，用于电池热管理（自述）。'});
  S('b55',{t:'Battery Energy Storage Liquid Cooling System Design',p:'IcicleFlow',d:'2026-09-10',u:'https://www.icicleflow.com/news/battery-energy-storage-liquid-cooling-system-design.html',k:'官方',sum:'厂商资料称储能液冷标准做法是 50/50 的防冻液（glycol）与水混合，并每年检测 pH、电导率和微生物（自述）。'});
  S('b56',{t:'Immersion Liquid Cooled Battery Storage | High-Safety & Efficient BESS',p:'SCU Power',d:'',u:'https://www.scupower.com/energy-storage/immersion-liquid-cooled-battery-storage/',k:'官方',sum:'浸没式液冷储能用的绝缘冷却液击穿电压 ≥50 kV/mm，电芯温差可控制在 1°C 以内；阻燃液体可让热蔓延推迟至少 3'});
  S('b57',{t:'ETS electric expansion valves (Danfoss)',p:'Danfoss',d:'',u:'https://www.danfoss.com/en/products/dcs/valves/electric-expansion-valves/ets-electric-expansion-valves/',k:'官方',sum:'丹佛斯 ETS 系列电子膨胀阀用于向蒸发器精确喷液，用在空调和制冷系统里（自述）。'});
  S('b58',{t:'LCL Filters | TDK',p:'TDK Electronics',d:'',u:'https://product.tdk.com/en/products/emc/emc/lcl/index.html',k:'官方',sum:'TDK 的 B84143G*405 系列三相 LCL 滤波器额定电压 520V，电流覆盖 16A 至 400A，THDi'});
  S('b59',{t:'Schaffner Introduces new LCL filter for Energy Regeneration',p:'Passive Components Blog',d:'2019-01-14',u:'https://passive-components.eu/schaffner-introduces-new-lcl-filter-for-energy-regeneration/',k:'官方',sum:'Schaffner 2019 年推出 FN 6840 三相 LCL 滤波器，面向有源前端和能量回馈变流器，5 档电流 2'});
  S('b60',{t:'MTE Solutions Catalog (DC Link Chokes)',p:'MTE Corporation',d:'',u:'https://www.mtecorp.com/wp-content/uploads/Solutions-Catalog.pdf',k:'官方',sum:'MTE 的直流母线电抗器（DC Link Choke）最高电压 1000V DC，用来降低直流母线上的交流纹波（自述）。'});
  S('b61',{t:'UM2979 How to use the STDES-PFCBIDIR reference design',p:'STMicroelectronics',d:'October 2025',u:'https://www.st.com/resource/en/user_manual/um2979-how-to-use-the-stdespfcbidir-reference-design-stmicroelectronics.pdf',k:'官方',sum:'意法半导体 15kW 三电平 T 型三相有源前端参考设计 STDES-PFCBIDIR 用 STM32G474RET3 '});
  S('b62',{t:'Grid-Forming Technologies Bolster Kehua’s Ongoing Presence in Europe',p:'Kehua Digital Energy',d:'2026-03-06',u:'https://digitalenergy.kehua.com/newsroom/2029734538345529344.html',k:'官方',sum:'科华数能称其构网型储能 PCS 通过中国电科院 15 项构网指标验证，最低短路容量比可低至 1.015，故障恢复时间小于'});
  S('b63',{t:'Sineng Electric Showcases Grid-Forming Technology and Solar-Storage-Hydrogen Solutions at ',p:'Sineng Electric',d:'2026-10-23',u:'https://en.si-neng.com/about/news/157',k:'官方',sum:'上能电气称其 1.25MW/1.725MW 集中式 PCS 支持 SCR≥1.1 的弱电网构网；430kW 液冷组串式 '});
  S('b64',{t:'IsoMAXX | Mersen',p:'Mersen',d:'2021-07-09',u:'https://www.mersen.com/en/group/actualites/isomaxx',k:'官方',sum:'Mersen 的 IsoMAXX 真空钎焊液冷板热阻低至 6°C/kW，压降约 600 mbar（自述）。'});
  S('b65',{t:'HI-CONTACT 6-PASS COLD PLATE (Technical Datasheet)',p:'Boyd Corporation',d:'BC 06.2022',u:'https://info.boydcorp.com/hubfs/Thermal/Liquid-Cooling/Boyd-Hi-Contact-6-Pass-Datasheet.pdf',k:'官方',sum:'Boyd 的 Hi-Contact 液冷板在挤压铝板里嵌 9.5mm 外径、1.24mm 壁厚的铜管，用导热环氧填平间隙'});
  S('b66',{t:'Variable Speed Compressors | Copeland Scroll™ | Copeland US',p:'Copeland',d:'',u:'https://www.copeland.com/en-us/products/heating-and-air-conditioning/variable-speed',k:'官方',sum:'谷轮 ZPV 变频涡旋压缩机用无刷永磁电机，可按冷负荷在 15% 至 120% 压缩机容量之间调节（自述）。'});
  S('b67',{t:'海立电器两项自主研发的关键技术再获评“国际领先”',p:'海立（HIGHLY）',d:'2024-01-25',u:'https://www.highly.cc/cmscontent/1549.html',k:'官方',sum:'海立“用于储能与动力电池热管理的转子式压缩机”采用柔性轴承和流场控制结构，新电机结构绝缘电阻达 1GΩ 以上（自述）。'});
  S('b68',{t:'Everis® LQ4 Series Connector (CAT2042-LQ4 Rev. 03/26)',p:'CPC (Colder Products Company)',d:'2026-03',u:'https://www.cpcworldwide.com/Portals/0/Downloadable-Content/TRM/Literature/Spec-Sheets/CPC-Everis-LQ4-Spec-Sheet.pdf',k:'官方',sum:'CPC 的 Everis LQ4 液冷快插接头流量系数 Cv 约 1.4，耐压真空至 120 psi（8.3 bar），'});
  S('b69',{t:'CPC Everis Liquid Cooling Catalog (LQ6)',p:'CPC (Colder Products Company)',d:'',u:'https://www.cpcworldwide.com/Portals/0/Downloadable-Content/TRM/Literature/Catalogs/CPC-Liquid-Cooling-Catalog.pdf',k:'官方',sum:'CPC 的 Everis LQ6 无滴漏快插接头 Cv 约 2.2，选 FVMQ 密封圈可把工作温度下限扩到 -40°C'});
  S('b70',{t:'Fluid conveyance solutions for liquid cooling of data centers',p:'Danfoss',d:'',u:'https://www.danfoss.com/en/industries/buildings-commercial/dps/data-center-liquid-cooling/',k:'官方',sum:'丹佛斯 Aeroquip EHW194 液冷软管用 EPDM-P 内外胶和纺织编织增强，工作温度 -40°C 至 +15'});
  S('b71',{t:'Gates Data Master hose line',p:'Gates',d:'',u:'https://www.gates.com/gb/en/innovations-and-solutions/innovations/data-master-hose-line.html',k:'官方',sum:'盖茨 Data Master 液冷软管内径 7/32 至 1 英寸，MegaFlex 最大 4 英寸，内胶为无锌、过氧化'});
  S('b72',{t:'Data sheet, Pressure transmitter, DST P110 / DST P140 for Data Center Liquid Cooling',p:'Danfoss',d:'2026-08',u:'https://assets.danfoss.com/documents/latest/601238/AI570944104418en-000102.pdf',k:'官方',sum:'丹佛斯 DST P110/P140 压力变送器可用于水乙二醇和制冷剂，20–60°C 总误差带 ±0.5% FS，爆破压'});
  S('b73',{t:'Honeywell MIP Series Datasheet (Heavy Duty, Media-Isolated Pressure Transducers)',p:'Honeywell',d:'2025-11',u:'https://prod-edam.honeywell.com/content/dam/honeywell-edam/sps/siot/ja/products/sensors/pressure-sensors/industrial-pressure-sensors/mip-series/documents/hon-ia-hss-mip-series-high-pressure-datasheet-en.pdf',k:'官方',sum:'霍尼韦尔 MIP 介质隔离压力传感器量程 1–70 bar，适用介质含水和乙二醇水溶液；比率输出型总误差带 ±0.75%'});
  ST('bess_box','112 GW','2025 年全球新增储能装机（不含抽水蓄能），同比增长 48%（BNEF）','b1');
  ST('bess_box','307 GWh','2025 年全球新增电池储能容量（BNEF）','b1');
  ST('bess_box','54%','2025 年中国占全球储能新增装机的比例（Wood Mackenzie）','b2');
  ST('bess_box','117 美元/kWh','2025 年全球储能交钥匙系统均价，比 2024 年降 31%（BNEF 调查）','b3');
  ST('bess_box','66.43 GW / 189.48 GWh','2025 年中国新型储能新增装机（CNESA）','b4');
  ST('bess_box','15 GW','2025 年美国新增公用事业级电池储能，创纪录（EIA）','b5');
  ST('bess_box','24 GW','开发商计划 2026 年在美国新增的公用事业级电池储能（EIA，计划）','b5');
  ST('bess_box','1,200 GW','IEA 净零情景下 2030 年全球电池储能需达到的规模，约为当时的 14 倍（预测）','b6');
  TL('2024-04','maker','宁德时代发布天恒储能系统，标准 20 尺集装箱装下 6.25 MWh（自述）','b7');
  U('bess_box','container','宁德时代','中国','储能电芯与天恒集装箱系统','A',['b7']);
  TL('2024-07','order','阳光电源与沙特 Algihaz 签下三个项目共 7.8 GWh 储能订单，超过 1,500 台 PowerTitan 2.0，58 天内造完（自述）','b8');
  TL('2024-11','order','Fluence 为澳大利亚 Akaysha Energy 的 3.64 GWh 储能资产提供 Mosaic AI 竞价软件（自述）','b9');
  TL('2024-09','maker','瓦锡兰发布 Quantum3 交流块储能系统（自述）','b10');
  U('bess_box','container','Wärtsilä','芬兰','Quantum3 储能系统集成','A',['b10']);
  TL('2025-02-11','maker','特斯拉上海储能超级工厂投产，初期年产能 1 万台 Megapack，约 40 GWh','b11');
  U('bess_box','container','Tesla','美国','Megapack 储能系统','A',['b11']);
  TL('2025-02','maker','Fluence 发布 Smartstack 储能平台，单套最高 7.5 MWh，预计 2025 年四季度开始交付（自述）','b12');
  TL('2025-08','order','海辰储能拿下沙特电力公司与 Alfanar 合作的 4 GWh 储能合同，系统设计可在 -30°C 至 60°C 运行（自述）','b13');
  U('bess_box','container','海辰储能','中国','储能电芯与 ∞Power 系统','A',['b13']);
  TL('2025-09','maker','比亚迪在深圳发布“浩瀚”储能系统，单台 14.5 MWh（自述）','b14');
  U('bess_box','container','比亚迪','中国','浩瀚储能系统','A',['b14']);
  TL('2026-02','maker','亿纬锂能称一座配 80 套 Mr. Giant 5 MWh 系统的 400 MWh 储能电站，是全球首个规模化使用 628 Ah 大电芯的电站（自述）','b15');
  U('bess_rack','cell','亿纬锂能','中国','628 Ah 储能电芯','A',['b15']);
  TL('2025-01','order','上能电气与天合光能合作，为埃及 300 MWh Abydos 储能项目供应 5 MW 集中式 PCS 中压一体机（自述）','b16');
  U('bess_box','pcs','上能电气','中国','集中式 PCS 中压一体机','A',['b16']);
  ST('bess_cool','约 17 亿元','英维克 2025 年储能应用营业收入，同比增长约 14%（年报）','b17');
  U('bess_cool','chiller','英维克','中国','储能液冷机组','A',['b17']);
  F('bess_box','container','宁德时代天恒用 430 Wh/L 的磷酸铁锂电芯，20 尺集装箱装 6.25 MWh；占地面积单元层面减少 30%、整个项目减少 20%（自述）。','b18');
  F('bess_box','container','阳光电源 PowerTitan 3.0 有 10 尺、20 尺、30 尺三种规格，容量分别为 3.45、6.9 和 12.5 MWh（自述）。','b19');
  U('bess_box','container','阳光电源','中国','PowerTitan 储能系统','A',['b19']);
  F('bess_box','rack','TI 的电池管理参考设计里，一个 1500 V 电池簇由 470 颗电芯串联组成。','b20');
  F('bess_box','rack','Fluence Smartstack 用 314 Ah 电芯，单套最高 7.5 MWh；它把系统拆成更容易运输的单元，这一架构正在申请专利（自述）。','b21');
  U('bess_box','container','Fluence','美国','Smartstack 储能系统与 Mosaic 软件','A',['b21']);
  F('bess_box','bms','Sensata 旗下 Lithium Balance 的 n3-BMS 获得 ASIL C 功能安全认证，是现成可用的电池管理系统（自述）。','b22');
  U('bess_box','bms','Sensata（Lithium Balance）','美国','电池管理系统','A',['b22']);
  F('bess_box','cool','阳光电源称 PowerTitan 3.0 的温控能做到 1°C 级的精准热平衡（自述）。','b23');
  F('bess_box','fire','新版 NFPA 855（2026 版）把大规模火烧测试（LSFT）列为强制要求。','b24');
  TL('2026-03','safety','NFPA 855 2026 版把储能大规模火烧测试列为强制要求','b24');
  F('bess_box','fire','PNNL 资料提到，储能消防可用产气（off-gas）探测、气溶胶灭火，并用符合 NFPA 69 的通风来降低爆炸风险。','b25');
  F('bess_box','combiner','ABB 应用说明称，直流储能保护包括馈线过流保护、直流隔离开关、电涌保护器，以及电压、电流、温度监测（自述）。','b26');
  U('bess_box','combiner','ABB','瑞士','直流保护与开关电器','A',['b26']);
  F('bess_box','pcs','阳光电源 PowerTitan 2.0 把 5 MWh 电池和 2.5 MW 变流器装进一个标准 20 尺集装箱（自述）。','b27');
  F('bess_box','ems','瓦锡兰称其 GEMS 平台每秒采集 10 万个数据点（自述）。','b28');
  U('bess_box','ems','Wärtsilä','芬兰','GEMS 能量管理平台','A',['b28']);
  F('bess_box','ems','Fluence 称 Mosaic 可接任意供应商的储能和新能源资产，用机器学习自动参与批发电力市场，并按每个资产的质保约束来配置（自述）。','b29');
  U('bess_box','ems','Fluence','美国','Mosaic 竞价软件','A',['b29']);
  F('bess_box','aux','行业资料称，液冷冷板方案可把整个集装箱内电芯间温差控制在 ±2.5°C 以内。','b30');
  F('bess_rack','cell','海辰储能 ∞Cell 587Ah 磷酸铁锂电芯标称循环 ≥11,000 次，体积能量密度约 413 Wh/L（自述）。','b31');
  U('bess_rack','cell','海辰储能','中国','587Ah / 1175Ah 储能电芯','A',['b31']);
  F('bess_rack','cell','亿纬锂能 Mr Big 电芯容量 628 Ah，是行业主流 314 Ah 的两倍多，采用第四代高速叠片工艺（自述）。','b32');
  F('bess_rack','cell','海辰储能称 1175 Ah 电芯更适合四小时储能项目，2025 年 6 月开始量产；电芯总数少了，母排、端子和 BMS 采样点也能相应减少（自述）。','b33');
  F('bess_rack','module','储能电池包常用“104S”这类写法，表示 104 颗电芯串联。','b34');
  F('bess_rack','busbar','罗杰斯称叠层母排电感低、特征阻抗低，能做出更紧凑的设计，节省空间和重量（自述）。','b35');
  U('bess_rack','busbar','Rogers','美国','叠层母排','A',['b35']);
  F('bess_rack','busbar','联赢激光与易联科技合作的 CCS 自动化产线，用激光焊接把铜铝复合母排与多颗电芯串并联起来（自述）。','b36');
  U('bess_rack','busbar','联赢激光','中国','CCS 激光焊接设备','A',['b36']);
  F('bess_rack','csc','TI 的 BQ79616 电池监测芯片可在 200 微秒内完成 16 串电芯的高精度电压测量，ADC 精度 ±1.5 mV，并支持内部均衡（自述）。','b37');
  U('bess_rack','csc','Texas Instruments','美国','电池监测芯片（AFE）','A',['b37']);
  F('bess_rack','csc','ADI 的 isoSPI 接口只要一个简单变压器和一对双绞线，可菊花链连接，用来替代 CAN 总线；ADI 称 CAN 会增加成本和板面积（自述，原文针对电动车）。','b38');
  U('bess_rack','csc','Analog Devices','美国','电池监测芯片与 isoSPI 通信','A',['b38']);
  F('bess_rack','coldplate','一家冷板厂商的冲压钎焊冷板材料为 AL3003 铝合金或 Q235 钢（自述）。','b39');
  F('bess_rack','coldplate','一款 1P52S 储能电池包在电芯底部与冷板之间涂 2.0 W/(m·K) 的导热胶，冷板底部喷保温层防结露（自述）。','b40');
  F('bess_rack','frame','储能集装箱厂商称其结构按 25 年设计寿命，用耐候钢并做防腐涂层（自述）。','b41');
  F('bess_rack','frame','气凝胶厂商称其二氧化硅/陶瓷气凝胶能承受 1200°C 火焰直烧 30 分钟以上不被烧穿，并符合 UL 9540A（自述）。','b42');
  F('bess_rack','hvbox','TE 的 ECP 600B 系列直流接触器触点电流 800 A、最高 1500 VDC；ECPN/S 系列专为储能设计，允许双向负载（自述）。','b43');
  U('bess_rack','hvbox','TE Connectivity','瑞士','高压直流接触器与连接器','A',['b43']);
  F('bess_rack','hvbox','宏发的高压直流继电器采用陶瓷钎焊密封、氢基保护气体和磁吹灭弧（自述）。','b44');
  U('bess_rack','hvbox','宏发股份','中国','高压直流继电器','A',['b44']);
  F('bess_rack','fuse','美尔森称其 aBat 熔断器额定 1500 VDC、分断能力 250 kA，保护范围从模块、电池簇一直到整个集装箱（自述）。','b45');
  U('bess_rack','fuse','Mersen','法国','储能直流熔断器','A',['b45']);
  F('bess_rack','harness','TE 的储能堆叠连接器触点额定电流最高 350 A，可选配温度传感器（自述）。','b46');
  F('bess_pcs','igbt','安森美称阳光电源 PowerTitan 3.0 采用其碳化硅混合功率集成模块，峰值效率超过 99.3%（自述）。','b47');
  U('bess_pcs','igbt','onsemi','美国','碳化硅功率模块','A',['b47']);
  F('bess_pcs','cap','TDK 的 B25696H 系列 MKP 薄膜直流支撑电容，额定直流电压 900 至 2000 V，自感低至 30 nH，纹波电流最高 91 A（自述）。','b48');
  U('bess_pcs','cap','TDK','日本','薄膜直流支撑电容','A',['b48']);
  F('bess_pcs','cap','威世 MKP1848H 薄膜直流支撑电容通过 85°C / 85% RH、1000 小时的湿热偏压测试（自述）。','b49');
  U('bess_pcs','cap','Vishay','美国','薄膜直流支撑电容','A',['b49']);
  F('bess_pcs','breaker','ABB SACE Emax 2 直流隔离开关的 IEC 系列适用于最高 1500 V DC、4000 A 的装置，短时耐受电流最高 100 kA（自述）。','b50');
  U('bess_pcs','breaker','ABB','瑞士','直流空气隔离开关','A',['b50']);
  F('bess_pcs','cabinet','锦浪（Solis）称其户外储能逆变器防护等级 IP66，即完全防尘、防强力喷水；C5 防腐等级覆盖沿海盐雾等环境（自述）。','b51');
  F('bess_cool','condenser','丹佛斯提供微通道换热器和 microplate 板式冷凝器（自述）。','b52');
  U('bess_cool','condenser','Danfoss','丹麦','微通道冷凝器','A',['b52']);
  F('bess_cool','condenser','三花称其钎焊板式换热器用非对称板型减小一次侧容积，压降比同类非对称产品低 25%（自述）。','b53');
  U('bess_cool','condenser','三花智控','中国','钎焊板式换热器','A',['b53']);
  F('bess_cool','pump','新沪的屏蔽电机循环泵用 IE5 能效电机，零泄漏，可在 -40°C 至 110°C 工作，用于电池热管理（自述）。','b54');
  U('bess_cool','pump','新沪','中国','屏蔽式电子循环泵','A',['b54']);
  F('bess_cool','coolant','厂商资料称储能液冷标准做法是 50/50 的防冻液（glycol）与水混合，并每年检测 pH、电导率和微生物（自述）。','b55');
  F('bess_cool','coolant','浸没式液冷储能用的绝缘冷却液击穿电压 ≥50 kV/mm，电芯温差可控制在 1°C 以内；阻燃液体可让热蔓延推迟至少 30 分钟（自述）。','b56');
  F('bess_cool','valve','丹佛斯 ETS 系列电子膨胀阀用于向蒸发器精确喷液，用在空调和制冷系统里（自述）。','b57');
  U('bess_cool','valve','Danfoss','丹麦','电子膨胀阀','A',['b57']);
  F('bess_pcs','filter','TDK 的 B84143G*405 系列三相 LCL 滤波器额定电压 520V，电流覆盖 16A 至 400A，THDi 低于 5%（自述）。','b58');
  U('bess_pcs','filter','TDK','日本','LCL 滤波器','A',['b58']);
  F('bess_pcs','filter','Schaffner 2019 年推出 FN 6840 三相 LCL 滤波器，面向有源前端和能量回馈变流器，5 档电流 25A 至 380A、480VAC（自述）。','b59');
  U('bess_pcs','filter','Schaffner','瑞士','LCL 滤波器','A',['b59']);
  F('bess_pcs','filter','MTE 的直流母线电抗器（DC Link Choke）最高电压 1000V DC，用来降低直流母线上的交流纹波（自述）。','b60');
  U('bess_pcs','filter','MTE','美国','滤波电抗器','A',['b60']);
  F('bess_pcs','controller','意法半导体 15kW 三电平 T 型三相有源前端参考设计 STDES-PFCBIDIR 用 STM32G474RET3 跑电压定向控制，SiC MOSFET 开关频率 70kHz（自述）。','b61');
  U('bess_pcs','controller','意法半导体','瑞士','MCU 与功率器件','A',['b61']);
  F('bess_pcs','controller','科华数能称其构网型储能 PCS 通过中国电科院 15 项构网指标验证，最低短路容量比可低至 1.015，故障恢复时间小于 100 毫秒（自述）。','b62');
  TL('2026-03','tech','科华数能构网型储能 PCS 通过中国电科院 15 项构网指标验证（自述）','b62');
  U('bess_pcs','controller','科华数能','中国','构网型储能 PCS','A',['b62']);
  F('bess_pcs','controller','上能电气称其 1.25MW/1.725MW 集中式 PCS 支持 SCR≥1.1 的弱电网构网；430kW 液冷组串式 PCS 辅助功耗降低 30%，满载 IGBT 温升降低 5K（自述）。','b63');
  U('bess_pcs','controller','上能电气','中国','储能 PCS','A',['b63']);
  F('bess_pcs','heatsink','Mersen 的 IsoMAXX 真空钎焊液冷板热阻低至 6°C/kW，压降约 600 mbar（自述）。','b64');
  U('bess_pcs','heatsink','Mersen','法国','功率器件液冷板','A',['b64']);
  F('bess_pcs','heatsink','Boyd 的 Hi-Contact 液冷板在挤压铝板里嵌 9.5mm 外径、1.24mm 壁厚的铜管，用导热环氧填平间隙（自述）。','b65');
  U('bess_pcs','heatsink','Boyd','美国','液冷板','A',['b65']);
  F('bess_cool','chiller','谷轮 ZPV 变频涡旋压缩机用无刷永磁电机，可按冷负荷在 15% 至 120% 压缩机容量之间调节（自述）。','b66');
  U('bess_cool','chiller','谷轮（Copeland）','美国','变频涡旋压缩机','A',['b66']);
  F('bess_cool','chiller','海立“用于储能与动力电池热管理的转子式压缩机”采用柔性轴承和流场控制结构，新电机结构绝缘电阻达 1GΩ 以上（自述）。','b67');
  TL('2024-01','tech','海立储能与动力电池热管理用转子式压缩机技术获评“国际领先”（自述）','b67');
  U('bess_cool','chiller','海立股份','中国','转子式压缩机','A',['b67']);
  F('bess_cool','pipe','CPC 的 Everis LQ4 液冷快插接头流量系数 Cv 约 1.4，耐压真空至 120 psi（8.3 bar），工作温度 -17°C 至 115°C（自述）。','b68');
  U('bess_cool','pipe','CPC','美国','液冷快插接头','A',['b68']);
  F('bess_cool','pipe','CPC 的 Everis LQ6 无滴漏快插接头 Cv 约 2.2，选 FVMQ 密封圈可把工作温度下限扩到 -40°C（自述）。','b69');
  F('bess_cool','pipe','丹佛斯 Aeroquip EHW194 液冷软管用 EPDM-P 内外胶和纺织编织增强，工作温度 -40°C 至 +150°C，阻燃 UL94 V0（自述）。','b70');
  U('bess_cool','pipe','丹佛斯','丹麦','液冷软管与传感器','A',['b70']);
  F('bess_cool','pipe','盖茨 Data Master 液冷软管内径 7/32 至 1 英寸，MegaFlex 最大 4 英寸，内胶为无锌、过氧化物硫化的 EPDM（自述）。','b71');
  U('bess_cool','pipe','盖茨','美国','液冷软管','A',['b71']);
  F('bess_cool','sensor','丹佛斯 DST P110/P140 压力变送器可用于水乙二醇和制冷剂，20–60°C 总误差带 ±0.5% FS，爆破压力 300 bar（自述）。','b72');
  U('bess_cool','sensor','丹佛斯','丹麦','压力传感器','A',['b72']);
  F('bess_cool','sensor','霍尼韦尔 MIP 介质隔离压力传感器量程 1–70 bar，适用介质含水和乙二醇水溶液；比率输出型总误差带 ±0.75% 至 ±1.0% FSS（自述）。','b73');
  U('bess_cool','sensor','霍尼韦尔','美国','压力传感器','A',['b73']);
  })(T._api);

  TIMELINE.sort((a,b)=>a[0]<b[0]?-1:1);
  delete T._api;
})();
