/* 课题：大型电力变压器。骨架在前，核对后的数据由 TRANSFORMER_DATA 段填入。 */
(function(){
  const SRC={};
  const part=(id,name,en,qty,blurb,chain,take,drill)=>({id,name,en,qty,blurb,facts:[],chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup:[],rep:[],take,drill});
  const LEVELS={
   xfmr_unit:{name:'整机',en:'Large power transformer',scale:'示意模型，三相油浸式升压变压器，油箱揭开，通用造型，未按真实尺寸',view:[.6,.35,.75],
    intro:'变电站里那个几百吨重、插着几根高高瓷瓶的铁箱子。它没有一个零件在转，靠的是一块铁芯和缠在上面的几组铜线圈，把电压升上去或者降下来。电网每多接一座电厂、一座数据中心，就要多几台这样的箱子，而它的交期已经排到好几年以后。',
    stats:[],
    parts:[
     part('core','铁芯','Core','1 个','几百吨取向硅钢片一片片叠起来的框架，磁通在里面绕圈。',['取向硅钢卷','纵剪、横剪、叠片','变压器总装'],'铁芯决定了空载损耗，也就是这台变压器一辈子每天都在白白烧掉的那部分电。','xfmr_core'),
     part('winding','绕组','Windings','每相 2 至 3 组','套在铁芯柱上的几层铜线圈：低压在里，高压在外，中间隔着绝缘纸板。',['电解铜、换位导线、绝缘纸','绕线、干燥、压装','变压器总装'],'绕组决定了负载损耗和抗短路能力，是最考验手艺的工序。','xfmr_wind'),
     part('tank','油箱','Tank','1 个','装下铁芯、绕组和几十吨绝缘油的钢箱子，要密封、要扛住运输和短路时的冲击。',['中厚钢板','焊接、喷砂、涂装、试漏','变压器总装'],'大型油箱的尺寸常常被公路和铁路的运输限界卡住。'),
     part('oil','绝缘油','Insulating oil','几十吨','灌满油箱的矿物油或天然酯，既绝缘又把热量带出来。',['环烷基基础油或植物油','精炼、调和','变压器厂与运维'],'天然酯油燃点高、可降解，在数据中心和城市变电站用得越来越多。'),
     part('bushing','套管','Bushings','每相 1 至 2 根','从油箱顶上伸出来的那几根高高的“瓷瓶”，让高压导线穿过接地的箱壁而不放电。',['电容芯子（油浸纸或胶浸纸）、瓷套或复合外套','卷制、浸渍、装配、试验','变压器总装'],'高压套管是少数几家把持的专业件，常常成为整机交期里的短板。','xfmr_bush'),
     part('oltc','有载分接开关','On-load tap changer','1 台','挂在油箱侧面或里面的一个切换装置，带着电改变线圈匝数，让电压保持稳定。',['触头材料、真空灭弧室、驱动机构','精密装配、型式试验','变压器总装'],'全世界大型有载分接开关的供应高度集中，是业内常说的卡点。','xfmr_bush'),
     part('cooler','冷却器','Coolers / radiators','若干组','挂在油箱外的一排片式散热器或风冷、水冷却器，油在里面循环散热。',['薄钢板、风机、油泵','冲压、焊接、装配','变压器总装'],'冷却方式决定了同样一台变压器能扛多大负荷。'),
     part('conservator','储油柜','Conservator','1 个','油箱顶上的小油罐，给热胀冷缩的油留出空间，里面有胶囊隔开空气。',['钢板、橡胶胶囊、吸湿器','焊接、装配','变压器总装'],'常规件。'),
     part('protection','保护与监测','Protection & monitoring','1 套','瓦斯继电器、压力释放阀、油中气体在线监测、温度计。出了毛病先在油里冒气。',['传感器、继电器','装配、标定','电网运维'],'油中溶解气体分析是变压器体检最主要的手段。'),
     part('control','控制柜','Control cabinet','1 台','管冷却器风机油泵和分接开关动作的端子箱。',['低压电器、控制器','成套','变压器总装'],'数字化监测越来越多地集成到这里。')]},

   xfmr_core:{name:'铁芯',en:'Transformer core',scale:'示意模型，三相五柱式叠片铁芯，局部放大叠片',view:[.55,.3,.8],
    intro:'铁芯不是一整块铁，而是几万片零点二几毫米厚的取向硅钢片叠起来的。片与片之间有一层绝缘涂层，接缝处错开搭接，为的是让磁通走得顺、涡流小、噪声低。',
    stats:[],
    parts:[
     part('limb','芯柱','Core limbs','3 至 5 根','绕组套在上面的那几根竖柱，截面做成阶梯状接近圆形。',['取向硅钢片','横剪、叠片','铁芯装配'],'截面越圆，同样的铜线能包住越多的铁。'),
     part('yoke','铁轭','Yokes','上下各 1','把芯柱上下连起来的横梁，磁通从这里绕回来。',['取向硅钢片','横剪、叠片','铁芯装配'],'大变压器常做成五柱式，压低铁轭高度，方便运输。'),
     part('lamination','硅钢叠片','Laminations','几万片','每片零点二几毫米厚，表面有绝缘涂层。',['取向硅钢卷','纵剪、横剪、去毛刺','铁芯装配'],'片越薄、晶粒取向越准，损耗越低。往下看材料本身。','xfmr_gos'),
     part('steplap','阶梯接缝','Step-lap joints','每个拐角','芯柱和铁轭相接的地方，片与片错开几层搭接，磁通不必硬拐直角。',['同叠片','自动横剪线、叠片机器人','铁芯装配'],'接缝做得好，空载损耗和噪声都能降一截。'),
     part('clamp','夹件与拉板','Clamps & tie plates','1 套','把整摞叠片夹紧的钢结构，也是起吊和固定绕组的骨架。',['钢板、无磁钢','焊接、机加工','铁芯装配'],'夹不紧会嗡嗡响，夹太紧又会增加损耗。'),
     part('ground','接地片','Core grounding','1 处','铁芯只能在一点接地，多点接地会形成环流发热。',['铜片','装配','铁芯装配'],'小件，出了问题却会在油里产气。'),
     part('cooling_duct','油道','Cooling ducts','若干','叠片之间留出的缝，让油流进去把铁芯的热带走。',['绝缘撑条','装配','铁芯装配'],'大铁芯自己也会发热，必须留出散热通道。'),
     part('shield','磁屏蔽','Magnetic shields','若干','贴在油箱内壁的硅钢片条，把漏磁引走，免得油箱钢板发热。',['取向硅钢边角料','叠装','变压器总装'],'容量越大，漏磁越强，屏蔽越不可省。')]},

   xfmr_gos:{name:'取向硅钢',en:'Grain-oriented electrical steel',scale:'示意模型，钢卷与晶粒结构放大',view:[.5,.35,.8],
    intro:'一种含硅约百分之三的特殊钢。经过冷轧、脱碳、高温退火，钢里的晶粒长到厘米级而且朝向一致，磁通顺着轧制方向走几乎不费力。全世界能稳定量产高牌号取向硅钢的钢厂屈指可数，它是变压器扩产绕不开的上游。',
    stats:[],
    parts:[
     part('coil','钢卷','Steel coil','每卷几吨','出厂时的形态：宽约一米的薄钢带卷。',['铁水、硅铁','炼钢、热轧','冷轧与退火'],'钢卷是变压器厂采购的直接对象。'),
     part('grain','高斯织构晶粒','Goss-textured grains','每片若干','高温退火时晶粒异常长大，几乎都朝同一个方向，这叫高斯织构。',['抑制剂成分设计','二次再结晶退火','高牌号产品'],'晶粒取向越准，牌号越高，价格差得很远。'),
     part('coating','绝缘涂层','Insulating coating','2 层','底层是退火时生成的硅酸镁玻璃膜，外面再涂一层磷酸盐张力涂层。',['氧化镁、磷酸盐','涂覆、烧结','叠片'],'涂层给钢片施加张力，本身就能降低损耗。'),
     part('domain','激光刻痕','Laser domain refinement','每片几百道','用激光在表面划出细痕，把磁畴切小，进一步降低损耗。',['激光器','激光刻痕线','高牌号产品'],'最高牌号的产品几乎都要做这一道。'),
     part('cold','冷轧','Cold rolling','1 至 2 道','把热轧卷轧到零点二几毫米，中间穿插退火。',['热轧卷','多辊冷轧机','脱碳退火'],'轧得越薄损耗越低，但成材率和板形越难控制。'),
     part('anneal','高温退火','High-temperature annealing','1 次','钢卷在罩式炉里在一千多度保持几天，晶粒在这时长大定向。',['保护气氛','罩式退火炉','平整与涂层'],'工期最长、最吃设备的一道工序，也是扩产慢的原因。'),
     part('slit','纵剪','Slitting','—','把宽钢卷剪成铁芯需要的各种宽度。',['钢卷','纵剪线','叠片厂或变压器厂'],'很多变压器厂自己剪，也有专门的加工中心。'),
     part('amorphous','非晶合金（另一条路线）','Amorphous alloy','—','另一种铁芯材料：熔体急冷成薄带，没有晶粒，空载损耗更低，但饱和磁密低、怕震，主要用在配电变压器。',['铁、硼、硅','急冷甩带','配电变压器'],'大型电力变压器仍以取向硅钢为主。')]},

   xfmr_wind:{parent:'xfmr_unit',name:'绕组',en:'Windings',scale:'示意模型，单相绕组同心套装，剖开',view:[.55,.3,.8],
    intro:'每相是几组同心套装的线圈。导线不是一根实心铜条，而是几十股互相绝缘、按规律换位的扁铜线拧成一束，为的是让电流在每股里分得匀。线圈之间用纸板筒和撑条隔开，留出油道。',
    stats:[],
    parts:[
     part('lv','低压绕组','LV winding','每相 1 组','最靠近铁芯的一组，电流最大，导线最粗。',['电解铜、换位导线','绕线','绕组装配'],'电流大，短路时受的电动力也最大。'),
     part('hv','高压绕组','HV winding','每相 1 组','套在外面的一组，匝数多、电压高，常做成纠结式或内屏式提高耐冲击能力。',['铜导线、绝缘纸','绕线','绕组装配'],'雷电冲击下电压沿线圈分布要匀，绕法是各家的手艺。'),
     part('reg','调压绕组','Regulating winding','每相 1 组','接到有载分接开关上的那几段线圈。',['铜导线','绕线','绕组装配'],'和分接开关一起决定调压范围。'),
     part('ctc','换位导线','Continuously transposed cable','几十吨','几十股漆包扁铜线按规律换位后包纸成束。',['电解铜杆、漆、绝缘纸','拉拔、漆包、换位成缆','绕线'],'换位导线本身就是一门专业生意。'),
     part('paper','绝缘纸与纸板','Paper & pressboard','若干吨','包在导线外的电缆纸，和线圈之间的纸板筒、撑条、垫块。',['未漂硫酸盐木浆','造纸、成形、干燥','绕组装配'],'纸是变压器寿命的短板：纸老化了，变压器也就到头了。'),
     part('spacer','撑条与垫块','Spacers & sticks','几千块','线圈径向和轴向的支撑，同时留出油道。',['层压纸板','冲压、加工','绕组装配'],'数量巨大，决定油流和散热。'),
     part('clamping','压板','Clamping rings','上下各 1','把绕组轴向压紧，扛住短路时的轴向力。',['层压木或纸板','加工','绕组装配'],'压不紧，短路时线圈会变形。'),
     part('lead','引线','Leads','若干','把线圈端头接到套管和分接开关的导线。',['铜排、软线、绝缘管','焊接、包扎','变压器总装'],'引线绝缘是高压试验中容易出问题的地方。'),
     part('dry','干燥','Vapour-phase drying','1 次','绕组和器身装进炉子里用煤油蒸汽加热抽真空，把纸里的水分抽到千分之几以下。',['煤油、真空炉','气相干燥','注油'],'干燥炉的容量和周期也是产能瓶颈之一。')]},

   xfmr_bush:{parent:'xfmr_unit',name:'套管与分接开关',en:'Bushings & tap changer',scale:'示意模型，电容式套管剖开与分接开关',view:[.55,.35,.78],
    intro:'套管和有载分接开关是变压器上两件外购的关键件。套管里是一卷铝箔和绝缘纸交替卷成的电容芯子，把电场均匀地分开；分接开关在带电的情况下切换线圈抽头，几十年里要动几十万次。',
    stats:[],
    parts:[
     part('condenser','电容芯子','Condenser core','每根 1 个','绝缘纸里夹着一层层铝箔，像洋葱一样把高压一级级分压到地。',['绝缘纸或皱纹纸、铝箔、环氧树脂','卷制、真空浸渍或浇注固化','套管装配'],'胶浸纸芯子不含油，不怕漏，越来越多地替代油浸纸。'),
     part('insulator','外绝缘套','Housing','每根 1 个','套在芯子外面的瓷套或硅橡胶复合套，伞裙拉长爬电距离。',['高铝瓷或玻纤管加硅橡胶','烧结或注射成形','套管装配'],'复合外套更轻、不怕摔碎。'),
     part('flange','法兰','Mounting flange','每根 1 个','套管中间固定在油箱上的金属件，接地。',['铝合金铸件','铸造、机加工','套管装配'],'常规件。'),
     part('conductor','导电杆','Conductor','每根 1 根','从中心穿过的铜管或铝管。',['铜、铝','拉管、加工','套管装配'],'常规件。'),
     part('selector','分接选择器','Tap selector','1 组','在不带负载的状态下预先选好下一个抽头。',['铜触头、绝缘件','装配','分接开关装配'],'动作次数多，磨损件。'),
     part('diverter','切换开关','Diverter switch','1 组','真正在带电状态下把电流从一个抽头切到另一个的部分。新型号用真空灭弧室，不再在油里拉弧。',['真空灭弧室、过渡电阻','装配、型式试验','分接开关装配'],'真空式减少了油的污染和维护。'),
     part('drive','电动机构','Motor drive','1 台','装在油箱外面的驱动箱，接控制信号带动开关转。',['电机、齿轮、控制器','装配','变压器总装'],'常规件。'),
     part('ct','套管电流互感器','Bushing CTs','每根若干','套在套管根部的环形互感器，给保护和计量取电流信号。',['硅钢或微晶铁芯、铜线','绕制','变压器总装'],'小件。')]}
  };
  const ORDER=['xfmr_unit','xfmr_core','xfmr_gos','xfmr_wind','xfmr_bush'];
  const TIMELINE=[];
  TOPICS.transformer={id:'transformer',name:'大型电力变压器',en:'Power transformer',root:'xfmr_unit',
    main:{xfmr_unit:'xfmr_core',xfmr_core:'xfmr_gos'},
    tl:{maker:'变压器厂',steel:'硅钢',grid:'电网与需求',policy:'政策与事件'},tlTitle:'排队等变压器的这几年',tlSpan:'',SRC,LEVELS,ORDER,TIMELINE};

  const T=TOPICS.transformer;
  const P=(lv,id)=>LEVELS[lv].parts.find(p=>p.id===id);
  T._api={
    src:(id,o)=>{SRC[id]=o;},
    fact:(lv,id,text,s)=>{const p=P(lv,id);p.facts.push([text,s]);[].concat(s).forEach(x=>{if(!p.rep.includes(x))p.rep.push(x);});},
    sup:(lv,id,co,region,role,conf,s)=>{const p=P(lv,id);p.sup.push([co,region,role,conf,s]);s.forEach(x=>{if(!p.rep.includes(x))p.rep.push(x);});},
    stat:(lv,v,label,s)=>LEVELS[lv].stats.push([v,label,s]),
    tl:(d,k,text,s)=>TIMELINE.push([d,k,text,s])
  };
    (function(a){const S=a.src,F=a.fact,U=a.sup,ST=a.stat,TL=a.tl;
  S('x1',{t:'Shell type transformers | Hitachi Energy',p:'Hitachi Energy',d:'2025',u:'https://www.hitachienergy.com/products-and-solutions/transformers/power-transformers/generator-step-up-transformers-gsu/shell-type-transformers',k:'官方',sum:'壳式大型电力变压器的铁芯通常使用更多电工钢。'});
  S('x2',{t:'Large Power Transformer Resilience: Report to Congress',p:'美国能源部',d:'2024-07',u:'https://www.energy.gov/sites/default/files/2024-10/EXEC-2022-001242%20-%20Large%20Power%20Transformer%20Resilience%20Report%207-10-24.pdf',k:'机构',sum:'DOE 报告称，取向电工钢（GOES）和卷绕铁芯用冷轧硅钢（CTC）各约占大型电力变压器最终生产成本的25%。'});
  S('x3',{t:'Hitachi Energy invests $106 million USD to expand transformer component manufacturing capacity at facility in Alamo, Tennessee',p:'Hitachi Energy',d:'2025-08-20',u:'https://www.hitachienergy.com/jp/ja/news-and-events/press-releases/2025/08/hitachi-energy-invests-106-million-usd-to-expand-transformer-component-manufacturing-capacity-at-facility-in-alamo-tennessee',k:'官方',sum:'日立能源于2025年8月宣布投资1.06亿美元扩建田纳西州Alamo的变压器部件工厂，显著提升套管（含干式套管）产能（自'});
  S('x4',{t:'More power for the grids! (ONLOAD)',p:'Maschinenfabrik Reinhausen',d:'2025-12',u:'https://onload.reinhausen.com/en/12-2025/more-power-for-the-grids-and-transformers-with-oltc-vacutap-vi/',k:'官方',sum:'莱茵豪森（MR）称VACUTAP VI有载分接开关为最高100 MVA的电力变压器开发，与变压器共用油（自述）。'});
  S('x5',{t:'Pressure relief device for power transformers (Hitachi Energy)',p:'Hitachi Energy',d:'2025',u:'https://www.hitachienergy.com/products-and-solutions/transformer-insulation-and-components/measurement-and-safety-devices/pressure-and-flow-devices/pressure-relief-device/pressure-relief-device-for-power-transformers',k:'官方',sum:'日立能源称其压力释放装置与阀门限制油箱超压、降低油箱破裂和油品无控泄漏的风险（自述）。'});
  S('x6',{t:'TXpand™ | Hitachi Energy',p:'Hitachi Energy',d:'2025',u:'https://www.hitachienergy.com/uk-ie/en/products-and-solutions/transformers/power-transformers/txpand',k:'官方',sum:'日立能源称其 TXpand 技术能让变压器在内部故障时“膨胀”吸收能量，并在模拟 20 兆焦故障中验证过（自述）。'});
  S('x7',{t:'4 Power Transformer Protection Devices – explained in details',p:'Electrical Engineering Portal',d:'2020',u:'https://electrical-engineering-portal.com/4-power-transformer-protection-devices-explained-in-details',k:'媒体',sum:'压力释放装置在严重内部故障时，油的涌动冲破膜片使油快速排出。'});
  S('x8',{t:'FR3 Fluid Technical Details | Cargill Bioindustrial',p:'Cargill',d:'2023',u:'https://www.cargill.com/bioindustrial/fr3-fluid/fr3-fluid-technical-details',k:'官方',sum:'Cargill称其FR3天然酯绝缘液闪点330°C、燃点360°C，为矿物油的两倍以上（自述）。'});
  S('x9',{t:'Safe supply of transformer fluids at a time of insecurity',p:'Nynas',d:'2026-05-22',u:'https://nynas.com/en/news/newslist/safe-supply-of-transformer-fluids-at-a-time-of-insecurity/',k:'官方',sum:'Nynas称其为欧洲领先的变压器油生产商，并指出高度集中的供应链在近期中断中暴露脆弱性（自述）。'});
  S('x10',{t:'Transformer Cooling Explained (Electricity Forum)',p:'Electricity Forum',d:'2024',u:'https://electricityforum.com/td/utility-transformers/transformer-cooling',k:'媒体',sum:'冷却方式ONAN、ONAF、OFAF描述油与空气的流动方式；风扇和油泵用于加速传热。'});
  S('x11',{t:'More cost-effective cooling of transformer oil: with the new Kelvion TOAC (Transformer Oil Air Cooler) Smart',p:'Kelvion/POWER',d:'2017-06-20',u:'https://www.powermag.com/press-releases/more-cost-effective-cooling-of-transformer-oil-with-the-new-kelvion-toac-transformer-oil-air-cooler-smart/',k:'官方',sum:'Kelvion称其TOAC Smart变压器油空冷器采购成本比定制高端机型低30%至35%，冷却功率100 kW至600'});
  S('x12',{t:'Modular transformer monitoring systems (Hitachi Energy)',p:'Hitachi Energy',d:'2025',u:'https://www.hitachienergy.com/products-and-solutions/transformer/measurement-and-safety-devices/monitoring-systems',k:'官方',sum:'日立能源称其监测系统可以控制冷却风扇，让油温保持在设定限值以内（自述）。'});
  S('x13',{t:'What is the function of BUCHHOLZ relay in oil-filled transformers?',p:'Schneider Electric',d:'2017-12-24',u:'https://www.se.com/sa/en/faqs/FA335909/',k:'官方',sum:'气体继电器（Buchholz）装在通往储油柜的管路上，通常配置于所有带储油柜的变压器。'});
  S('x14',{t:'On-Line DGA Monitoring Important to Transformer Reliability',p:'T&D World',d:'2006-03-31',u:'https://www.tdworld.com/test-and-measurement/article/20956369/online-dga-monitoring-important-to-transformer-reliability',k:'媒体',sum:'在线DGA可帮助电力公司避免非计划故障，转向成本更低的状态检修；多气体监测仪可分析IEEE和IEC标准所述的八种故障气体'});
  S('x15',{t:'Vaisala lowers transformer risks with enhanced monitoring technology',p:'Vaisala',d:'2025-04-07',u:'https://www.vaisala.com/en/press-releases/2025-04/vaisala-lowers-transformer-risks-enhanced-monitoring-technology',k:'官方',sum:'Vaisala称通过溶解气体分析（DGA）实时监测故障气体是成熟方法，其Optimus OPT100为DGA监测仪（自述'});
  S('x16',{t:'TXpert™ Hub | Hitachi Energy',p:'Hitachi Energy',d:'2025',u:'https://hitachienergy.com/products-and-solutions/transformers/the-txpert-ecosystem/txpert-hub',k:'官方',sum:'日立能源称TXpert Hub汇集传感器数据并追踪其趋势，同时充当变压器通信的安全防火墙（自述）。'});
  S('x17',{t:'Supply shortages and an inflexible market give rise to high power transformer lead times',p:'Supply shortages and',d:'2024-04-02',u:'https://www.woodmac.com/zh/news/opinion/supply-shortages-and-an-inflexible-market-give-rise-to-high-power-transformer-lead-times/',k:'官方',sum:'+60%~80% Wood Mackenzie称2020年1月以来变压器价格平均涨幅'});
  S('x18',{t:'变压器告急 中国工厂给全球电网“打补丁”',p:'变压器告急 中国工厂给全球电网“打补丁”',d:'2025-12-19',u:'https://finance.eastmoney.com/a/202512193596680193.html',k:'官方',sum:'+38.9% 中国海关数据：2025年1-10月变压器出口额522.2亿元同比增速'});
  S('x19',{t:'Siemens Energy addresses the shortage of U.S. power transformers and invests in new factory',p:'Siemens Energy addre',d:'2024-02-14',u:'https://siemens-energy.com/global/en/home/press-releases/siemens_energy_addresses_shortage_US_powertransformers_invests_new_factory.html',k:'媒体',sum:'西门子能源宣布投资1.5亿美元在美国北卡罗来纳州夏洛特新建大型电力变压器工厂，计划2026年初开始制造（自述）。'});
  S('x20',{t:'Hitachi Energy to invest additional $1.5 billion to ramp up global transformer production by 2027',p:'Hitachi Energy to in',d:'2024-04-23',u:'https://www.hitachienergy.com/content/news/en/press-releases/2024/04/hitachi-energy-to-invest-additional-1-5-billion-to-ramp-up-global-transformer-production-by-2027',k:'媒体',sum:'日立能源宣布再投资超15亿美元，在2027年前逐步扩大全球变压器产能（自述）。'});
  S('x21',{t:'DOE final distribution transformer rule adds 2 years for compliance',p:'DOE final distributi',d:'2024-04-04',u:'https://www.utilitydive.com/news/doe-finalizes-distribution-transformer-rule/712229',k:'媒体',sum:'美国能源部敲定配电变压器能效标准，合规期由三年延长至五年，预计2029年生效。'});
  S('x22',{t:'Hitachi Energy invests additional $250 million USD to address global transformer shortage',p:'Hitachi Energy inves',d:'2025-03-10',u:'https://www.hitachienergy.com/news-and-events/press-releases/2025/03/hitachi-energy-invests-additional-250-million-usd-to-address-global-transformer-shortage',k:'媒体',sum:'日立能源宣布到 2027 年再投资超过 2.5 亿美元扩大全球产能，其中四成以上投向美国（自述）。'});
  S('x23',{t:'Hitachi announces historic $1 billion USD manufacturing investment to power America’s energy future',p:'Hitachi announces hi',d:'2025-09-04',u:'https://www.hitachi.com/en-us/press/hitachi-announces-historic-1-billion-usd-manufacturing-investment-to-power-americas-energy-future/',k:'媒体',sum:'日立能源宣布在美国投资超10亿美元，其中约4.57亿美元用于弗吉尼亚州South Boston新建大型电力变压器工厂（自'});
  S('x24',{t:'Hitachi Energy invests an additional $270 million CAD ($195 million USD) to expand large power transformer manufacturing capacity in Varennes, Quebec',p:'Hitachi Energy inves',d:'2025-09-29',u:'https://www.hitachienergy.com/content/news/en/press-releases/2025/09/hitachi-energy-invests-an-additional-270-million-cad-195-million-usd-to-expand-large-power-transformer-manufacturing-capacity-in-varennes-quebec',k:'媒体',sum:'日立能源宣布追加2.7亿加元扩建魁北克Varennes大型电力变压器工厂，称将使年产能近三倍（自述）。'});
  S('x25',{t:'LS ELECTRIC secures $312 M US transformer deal',p:'LS ELECTRIC secures ',d:'2025-11-28',u:'https://transformer-magazine.com/news/ls-electric-secures-312-m-us-transformer-deal/',k:'媒体',sum:'LS Electric获约3.12亿美元美国525 kV超高压变压器订单，用于向数据中心供电的可再生电厂（媒体报道）。'});
  S('x26',{t:'Hyosung announces major expansion of Memphis power transformer plant',p:'Hyosung announces ma',d:'2025-12-12',u:'https://www.bicmagazine.com/departments/operations/hyosung-announces-major-expansion-of-memphis-power-transformer-plant/',k:'媒体',sum:'晓星重工（Hyosung）宣布投资1.57亿美元扩建孟菲斯电力变压器工厂，计划2028年前产能增加50%以上（自述）。'});
  S('x27',{t:'GE Vernova completes Prolec GE acquisition, accelerating Electrification segment growth trajectory',p:'GE Vernova completes',d:'2026-02-02',u:'https://www.gevernova.com/news/press-releases/ge-vernova-completes-prolec-ge-acquisition?linkId=916190382',k:'媒体',sum:'GE Vernova完成收购Prolec GE剩余股权，作价52.75亿美元；Prolec GE在美洲有七个制造基地（自'});
  S('x28',{t:'Siemens Energy will invest over $400m in North Carolina',p:'Siemens Energy will ',d:'2026-02-03',u:'https://www.wfae.org/text/charlotte-area/2026-02-03/siemens-energy-will-invest-over-400m-in-north-carolina',k:'媒体',sum:'西门子能源宣布投资 4.21 亿美元扩建北卡罗来纳州业务；前一年已投 1.5 亿美元建大型电力变压器工厂（自述）。'});
  S('x29',{t:'HD Hyundai Electric Expands U.S. Manufacturing with New Alabama Facility',p:'HD Hyundai Electric ',d:'2026-03-10',u:'https://www.tdworld.com/substations/news/55362928/hd-hyundai-electric-expands-us-manufacturing-with-new-alabama-facility',k:'媒体',sum:'HD 现代电气在美国阿拉巴马州蒙哥马利动工扩建，投资约 2 亿美元，超高压变压器产能提升 50%，目标 2027 年 4'});
  S('x30',{t:'DoPT e-lesson 5 - Core (Transformers Magazine)',p:'Transformers Magazine（DoPT e-lesson 5）',d:'2024',u:'https://transformers-magazine.com/files/DoPT-e-lesson-5-CORE-FOR-THE-ATTENDEES.pdf',k:'机构',sum:'教材列出三相三芯柱（3/0）与五芯柱（3/2）两种铁芯型式'});
  S('x31',{t:'Core and frame insulation of power transformers, Part I: History, past and present issues',p:'Transformers Magazine',d:'2026',u:'https://hrcak.srce.hr/file/495630',k:'机构',sum:'Transformers Magazine文章称叠片之间由很薄的氧化层相互绝缘'});
  S('x32',{t:'GEORG – Transformer Production Lines',p:'T&D World',d:'2005-08-31',u:'https://www.tdworld.com/ieee-pes-update/georg-transformer-production-lines',k:'媒体',sum:'Georg称可提供对接、斜接及斜接阶梯搭接叠积铁芯的生产线（自述）'});
  S('x33',{t:'Why is the Core of a Power Transformer Grounded?',p:'Electrical Volt',d:'2021-01-15',u:'https://www.electricalvolt.com/why-is-the-core-of-a-power-transformer-grounded',k:'媒体',sum:'铁芯接地是为防止绕组与铁芯耦合产生感应电压累积'});
  S('x34',{t:'Butler Works :: Cleveland-Cliffs Inc. (CLF)',p:'Cleveland-Cliffs',d:'',u:'https://clevelandcliffs.com/operations/steelmaking/butler-works',k:'官方',sum:'Cleveland-Cliffs称是美国唯一生产常规取向（RGO）产品者（自述）'});
  S('x35',{t:'宝钢股份：打造全球顶尖取向硅钢制造基地 引领行业绿色低碳发展',p:'中国证券报',d:'2024-06-13',u:'https://cs.com.cn/ssgs/gsxw/202406/t20240613_6416997.html',k:'媒体',sum:'宝钢取向硅钢总产能由100万吨提升至116万吨，称居世界第一（自述）'});
  S('x36',{t:'Cleveland-Cliffs is investing $200 million in the expansion of the Butler Works plant in the US',p:'GMK Center',d:'2026-10-07',u:'https://gmk.center/en/news/cleveland-cliffs-is-investing-200-million-in-the-expansion-of-the-butler-works-plant-in-the-us/',k:'媒体',sum:'Cleveland-Cliffs巴特勒工厂GOES扩产项目获美国能源部支持（自述）'});
  S('x37',{t:'Following Outreach from Governor Shapiro and Pennsylvania Workers, U.S. Department of Energy Releases Rule That Saves 1,100 Western Pennsylvania Union Jobs',p:'宾夕法尼亚州政府',d:'2024-04-04',u:'https://www.pa.gov/governor/newsroom/2024-press-releases/following-outreach-from-governor-shapiro-and-pennsylvania-worker',k:'官方',sum:'宾州政府新闻稿称巴特勒工厂是美国唯一国内取向电工钢制造商'});
  S('x38',{t:'Grain-Oriented Electrical Steel Sheets | Nippon Steel Corporation',p:'日本制铁',d:'',u:'https://www.nipponsteel.com/en/product/electrolytic-tinplate/02.html',k:'官方',sum:'日本制铁称其取向电工钢表面涂层绝缘、附着、耐热、耐蚀性好（自述）'});
  S('x39',{t:'NLMK boosts premium electrical steels production capacity',p:'NLMK',d:'2021-09-14',u:'https://nlmk.com/en/media-center/news-groups/nlmk-boosts-premium-electrical-steels-production-capacity/?from=ru',k:'官方',sum:'NLMK称新增激光处理使比磁损耗降低8-10%（自述）'});
  S('x40',{t:'Evolution of Microstructure and Texture in Grain-Oriented 6.5% Si Steel Processed by Rolling with Intrinsic Inhibitors and Additional Inhibitors',p:'Materials（PMC）',d:'2023-10-17',u:'https://pmc.ncbi.nlm.nih.gov/articles/PMC10608260',k:'机构',sum:'论文指出高斯取向 {110}<001> 的晶体取向方向平行于轧制方向'});
  S('x41',{t:'MET-Efficiency-Brochure (Metglas)',p:'Metglas',d:'2022',u:'https://metglas.com/wp-content/uploads/2023/08/MET-Efficiency-Brochure.pdf',k:'官方',sum:'Metglas称其非晶合金使空载损耗较传统硅钢至少降低60%，引自BPA 2022报告（自述）'});
  S('x42',{t:'Proterial to Establish a Production Site for Amorphous Metal Material Metglas in India',p:'pv magazine India（Proterial新闻稿）',d:'2026-02-27',u:'https://www.pv-magazine-india.com/press-releases/proterial-to-establish-a-production-site-for-amorphous-metal-material-metglas-in-india',k:'官方',sum:'Proterial称Metglas用作变压器铁芯可使待机功耗降低约三分之一（自述）'});
  S('x43',{t:'变压器规模与结构同步升级 非晶合金行业处历史性机遇窗口 青岛云路市占率全球领先',p:'观研报告网',d:'2026-04-19',u:'https://www.chinabaogao.com/market/202604/790343.html',k:'媒体',sum:'青岛云路称已建成全球唯一超10万吨非晶带材生产基地'});
  S('x44',{t:'Thyssenkrupp to cut GOES production in Germany and France amid import surge in EU',p:'thyssenkrupp Electrical Steel',d:'2025-12-12',u:'https://www.steelorbis.com/steel-news/latest-news/thyssenkrupp-to-cut-goes-production-in-germany-and-france-amid-import-surge-in-eu-1424310.htm',k:'官方',sum:'thyssenkrupp Electrical Steel：取向钢，吉尔森基兴等厂'});
  S('x45',{t:'JFE Steel resumes electrical steel sheet production at Kurashiki',p:'JFE Steel',d:'2024-09-30',u:'https://steelorbis.com/steel-news/latest-news/jfe-steel-resumes-electrical-steel-sheet-production-at-kurashiki-1359454.htm',k:'官方',sum:'JFE Steel：提升取向钢供应能力'});
  S('x46',{t:'Cleveland-Cliffs hosts US energy officials at Butler Works to showcase GOES expansion',p:'Cleveland-Cliffs hos',d:'2026-10-07',u:'https://www.steelorbis.com/steel-news/latest-news/cleveland-cliffs-hosts-us-energy-officials-at-butler-works-to-showcase-goes-expansion-1482174.htm',k:'官方',sum:'+25% Cleveland-Cliffs巴特勒工厂GOES产量扩增幅度上限（自述）'});
  S('x47',{t:'Trump Administration Increases Tariffs on Certain Transformers',p:'Trump Administration',d:'2025-08-22',u:'https://tedmag.com/trump-administration-increases-tariffs-on-certain-transformers/',k:'官方',sum:'20% 美国变压器需求中由本土供应的比例（文章作者估算）'});
  S('x48',{t:'Electrical Steel Sheets—Investments for Capacity and Quality Improvement',p:'Electrical Steel She',d:'2020-11-06',u:'https://www.nipponsteel.com/en/news/20201106_100.html',k:'媒体',sum:'日本制铁宣布扩建广畑电工钢产线，取向钢产能预计增约40%（自述）'});
  S('x49',{t:'Cleveland-Cliffs moves ahead with $150M electric transformer plant',p:'Cleveland-Cliffs mov',d:'2024-08-06',u:'https://www.utilitydive.com/news/cleveland-cliffs-confirms-150-million-electric-transformer-weirton-plant/723363/',k:'媒体',sum:'Cleveland-Cliffs拟将韦尔顿厂改造为1.5亿美元配电变压器厂，并预期推高巴特勒GOES需求（自述）'});
  S('x50',{t:'Weidmann to invests over $220 M in new transformerboard facility in China',p:'Transformers Magazine',d:'2025-03-24',u:'https://transformer-magazine.com/news/weidmann-to-invests-over-220-m-in-new-transformerboard-facility-in-china/',k:'媒体',sum:'Weidmann 宣布在中国新建一座 38,000 平方米的绝缘纸板（Transformerboard）生产设施，预计 '});
  S('x51',{t:'Weidmann Electrical Technology Announces Global Capacity Upgrades to Support the Energy Transition',p:'Weidmann Electrical Technology',d:'2024-07-26',u:'https://weidmann-electrical.com/?p=10135',k:'官方',sum:'Weidmann 称将投入超过 5000 万瑞士法郎升级现有设施，以应对电力行业更高的需求（自述）。'});
  S('x52',{t:'ASTA Strengthens India Presence with Vadodara Plant Expansion',p:'Transformer Technology',d:'2026-04-08',u:'https://transformer-technology.com/asta-strengthens-india-presence-with-vadodara-plant-expansion/',k:'媒体',sum:'Asta 在印度 Vadodara 工厂新增一条换位导线（CTC）产线，预计 2027 年上半年完成（自述）'});
  S('x53',{t:'APAR Industries to expand production capacity of its Continuous Transposed Conductor business',p:'Power Line',d:'2024-12-05',u:'https://powerline.net.in/2024/12/05/apar-industries-to-expand-production-capacity-of-its-continuous-transposed-conductor-business/',k:'媒体',sum:'APAR Industries 公布扩大其换位导线（CTC）业务产能，称产能将逐步提升至当前的三倍，时间为 2025-2'});
  S('x54',{t:'New VPD Oven in Pocatello',p:'Virginia Transformer',d:'2024-07-20',u:'https://www.vatransformer.com/new-vpd-oven-in-pocatello/',k:'官方',sum:'Virginia Transformer 在 Pocatello 工厂新装一台气相干燥（VPD）炉，称可去除铁芯与线圈水'});
  S('x55',{t:'HSP opens first US bushing plant',p:'Transformers Magazine',d:'2026-08-03',u:'https://transformer-magazine.com/news/hsp-opens-first-us-bushing-plant/',k:'媒体',sum:'Trench/HSP 在美国北卡罗来纳州夏洛特的新厂将生产树脂浸渍纸（RIP）和树脂浸渍合成材料（RIS）套管（自述）'});
  S('x56',{t:'Hitachi Energy invests $106 million USD to expand transformer component manufacturing capacity at facility in Alamo, Tennessee',p:'Hitachi Energy',d:'2025-08-20',u:'https://www.hitachienergy.com/news-and-events/press-releases/2025/08/hitachi-energy-invests-106-million-usd-to-expand-transformer-component-manufacturing-capacity-at-facility-in-alamo-tennessee',k:'官方',sum:'Hitachi Energy 宣布投资 1.06 亿美元扩建美国田纳西州 Alamo 变压器部件工厂，扩产变压器套管含高'});
  S('x57',{t:'Investment offensive for the energy transition',p:'Maschinenfabrik Reinhausen',d:'2024-05-13',u:'https://www.reinhausen.com/newsroom/news/investment-offensive-for-the-energy-transition',k:'官方',sum:'Reinhausen（MR）称在德国雷根斯堡、中国苏州、美国 Humboldt 等地扩产，雷根斯堡产能计划到 2025 '});
  S('x58',{t:'MR expands global production capacities',p:'Transformers Magazine',d:'2024-05-14',u:'https://transformer-magazine.com/news/mr-expands-global-production-capacities/',k:'媒体',sum:'MR 称苏州扩产将自 2024 年 7 月起增加 VACUTAP 分接开关型号的产能，缩短中国客户交期（自述）'});
  S('x59',{t:'Reinhausen Manufacturing Inc. celebrates plant expansion in Humboldt',p:'Maschinenfabrik Reinhausen',d:'2024-09-09',u:'https://www.reinhausen.com/newsroom/news/reinhausen-manufacturing-inc-celebrates-plant-expansion-in-humboldt',k:'官方',sum:'MR 美国 Humboldt 新厂的 ETOS MD-IV 电动机构（配 RMV-II 外挂式分接开关）计划最早 202'});
  S('x60',{t:'Ready when you are: Only 16 weeks delivery time for OLTCs made by Reinhausen',p:'Maschinenfabrik Reinhausen',d:'2026-04-07',u:'https://www.reinhausen.com/newsroom/news/ready-when-you-are-only-16-weeks-delivery-time-for-oltcs-made-by-reinhausen',k:'官方',sum:'MR 称有载分接开关（OLTC）交货期已稳定在 16 周（自述）'});
  S('x61',{t:'华明装备: 2025年年度报告摘要_股票频道_证券之星',p:'华明装备 2025年年度报告摘要',d:'2026-02-26',u:'https://stock.stockstar.com/notice/SN2026022600035890.shtml',k:'官方',sum:'华明装备年报称公司核心业务为变压器分接开关的研发、生产、销售和运维，产品列表含埋入式与外挂式真空有载分接开关（自述）'});
  S('x62',{t:'Stray Load Loss Valuation in Electrical Transformers: A Review',p:'MDPI Energies',d:'2022-03-23',u:'https://www.mdpi.com/1996-1073/15/7/2333',k:'论文',sum:'大电流绕组采用连续换位导线（CTC）来降低绕组涡流损耗；螺旋式绕组由多根并联导线组成，用垫块隔开。'});
  S('x63',{t:'Continuously Transposed Cable (CTC) | Essex Solutions',p:'Essex Solutions',d:'',u:'https://www.essexsolutions.com/products/continuously-transposed-cable-ctc',k:'官方',sum:'Essex 称其连续换位导线（CTC）的股数通常为 5 到 79 之间的奇数（自述）。'});
  S('x64',{t:'Continuously Transposed Cable (De Angeli Prodotti product brochure)',p:'De Angeli Prodotti',d:'',u:'https://www.deangeliprodotti.com/wp-content/uploads/2021/01/Depilant_CTC_2017.pdf',k:'官方',sum:'De Angeli Prodotti 可为低压绕组供应不包纸的换位导线，外面用耐油聚酯线或 PE 网包覆；另有铝合金换位'});
  S('x65',{t:'Investigation on the Resonant Oscillations in an 11 kV Distribution Transformer under Standard and Chopped Lightning Impulse Overvoltages with Different Shield Placement Configurations',p:'MDPI',d:'2019-04-17',u:'https://www.mdpi.com/1996-1073/12/8/1466',k:'论文',sum:'绕组冲击下的初始电压分布由 α=√(Cg/Cs) 决定；α 为 0 时分布呈线性，即应力均匀（论文以 11 kV 配电变'});
  S('x66',{t:'Technical Data TD 61, General Section',p:'Maschinenfabrik Reinhausen',d:'2021',u:'https://www.reinhausen.com/fileadmin/downloadcenter/products/overview/technical_data/1800061_en.pdf',k:'官方',sum:'MR 技术资料称，有载分接开关切换时分接绕组会短暂与电路断开，此时出现的电压称为恢复电压 UW（自述）。'});
  S('x67',{t:'Challenges of Transformers OLTC Operation in the Power System That Includes Solar PV Systems and FACTS Devices',p:'MDPI Energies',d:'2026',u:'https://www.mdpi.com/2673-4826/7/3/65',k:'论文',sum:'有载调压绕组的布置主要有线性、正反调（极性反转）和粗细调三种，各有适用场景。'});
  S('x68',{t:'Spacing Elements - Weidmann Electrical Technology',p:'Weidmann Electrical Technology',d:'',u:'https://www.weidmann-electrical.com/products/insulation-components/spacing-elements/',k:'官方',sum:'Weidmann 的径向垫块由 T4 或层压 T4 绝缘纸板铣制，可铣出矩形、梯形或 T 形槽（自述）。'});
  S('x69',{t:'Nomex® Spacing Elements - Weidmann Electrical Technology',p:'Weidmann Electrical Technology',d:'',u:'https://www.weidmann-electrical.com/products/insulation-components/nomex-spacing-elements/',k:'官方',sum:'Weidmann 也用 Nomex 994 制作撑条和垫块，用于高温场合（自述）。'});
  S('x70',{t:'Clamping Rings - Weidmann Electrical Technology',p:'Weidmann Electrical Technology',d:'',u:'https://www.weidmann-electrical.com/products/insulation-components/clamping-rings/',k:'官方',sum:'Weidmann 的压环由聚酯树脂粘结的层压纸板制成，直径最大 3,000 毫米，用来给绕组施加轴向压力、在短路时保持结'});
  S('x71',{t:'Experimental Study of Clamping Pressure during Step Loading of Power Transformer with and without Prior Energisation',p:'MDPI Energies',d:'2024-06-13',u:'https://www.mdpi.com/1996-1073/17/12/2898',k:'论文',sum:'Madshaven 等人 2024 年在 MDPI《Energies》发表实验研究，讨论绕组压紧力和固体绝缘受力的变化，'});
  S('x72',{t:'PUCARO lead exits | Hitachi Energy',p:'Hitachi Energy',d:'',u:'https://www.hitachienergy.com/products-and-solutions/insulation-and-components/transformer-insulation-components/insulation-components-and-materials/power-transformer-components/pucaro-lead-exits',k:'官方',sum:'日立能源旗下 PUCARO 的 HaPusystem 高压出线装置覆盖 400 kV 到 1,200 kV 的交流和直流'});
  S('x73',{t:'Lead Exit Systems - Weidmann Electrical Technology',p:'Weidmann Electrical Technology',d:'',u:'https://www.weidmann-electrical.com/products/insulation-components/lead-exit-systems/',k:'官方',sum:'Weidmann 的模块化高压引线出线装置覆盖交流 220 到 1,200 kV，直流到 800 kV（自述）。'});
  S('x74',{t:'Hitachi Energy passa a produzir no Brasil buchas de alta tensão com tecnologia livre de óleo para aplicação em transformadores sustentáveis',p:'Hitachi Energy',d:'2022-09-22',u:'https://www.hitachienergy.com/br/pt/news-and-events/press-releases/2022/09/hitachi-energy-passa-a-produzir-no-brasil-buchas-de-alta-tensao-com-tecnologia-livre-de-oleo-para-aplicacao-em-transformadores-sustentaveis',k:'官方',sum:'日立能源 2022 年 9 月宣布在巴西瓜鲁柳斯本地生产 AirRIP flex 套管，采用 RIP 技术、最高 550'});
  S('x75',{t:'Trench Group Expands in North America with New Bushing Facility in Charlotte, NC',p:'Trench Group',d:'2025-05-09',u:'https://trench-group.com/factory-news/north-america-bushing-facility-charlotte/',k:'官方',sum:'Trench Group 2025 年 5 月宣布旗下 HSP US 投资超过 6,000 万美元，在北卡罗来纳州夏洛特'});
  S('x76',{t:'Installation, operating and maintenance instructions, Transformer bushing, Range SETFt',p:'HSP',d:'2021-07',u:'https://www.hsp-grid.com/media/pages/downloads/09e33d5d62-1792495354/hsp_bal_setft_08e.pdf',k:'官方',sum:'HSP 干式套管的硅橡胶伞裙经硫化与缠绕管连成一体，表面憎水（自述）。'});
  S('x77',{t:'Insulated bushings for alternating voltages above 1 000 V',p:'IEC / iTeh Standards',d:'2017-06-21',u:'https://standards.iteh.ai/catalog/standards/iec/86286712-aee7-407e-bd17-3ee11d87477a/iec-60137-2017',k:'标准',sum:'IEC 60137:2017（2017 年 6 月发布）把法兰或其他固定装置处的密封试验列为套管例行试验。'});
  S('x78',{t:'AC bushings type A | Hitachi Energy',p:'Hitachi Energy',d:'',u:'https://www.hitachienergy.com/products-and-solutions/insulation-and-components/transformer-insulation-components/transformer-bushings/bushings-product-selection/ac-bushings-type-a',k:'官方',sum:'日立能源称额定 600 安及以下的套管采用穿缆式导体，可以在不扰动设备内部连接的情况下拆下（自述）。'});
  S('x79',{t:'GOE OIP Transformer Bushings | Hitachi Energy',p:'Hitachi Energy',d:'2022-11',u:'https://www.hitachienergy.com/products-and-solutions/insulation-and-components/transformer-insulation-components/transformer-bushings/bushings-product-selection/ac-bushing-type-goe',k:'官方',sum:'日立能源称其经典 GOE 套管系列覆盖 52 到 1,200 kV 全电压范围（自述）。'});
  S('x80',{t:'Bushing - 600 V - Current Transformer | Arteche',p:'Arteche',d:'',u:'https://www.arteche.com/en/bushing-600-v-current-transformer',k:'官方',sum:'Arteche 的套管电流互感器铁芯用高磁导率取向硅钢片叠成以降低损耗，变比 200:5 到 5000:5（自述）。'});
  S('x81',{t:'Bushing type and GIS type Current Transformers',p:'Enpay',d:'',u:'https://www.enpay.com/en/products/bushing-type-and-gis-type-current-transformers',k:'官方',sum:'Enpay 的套管型电流互感器提供 0.2S、0.5、5P、10P、PX、TPY 等多种精度等级（自述）。'});
  S('x82',{t:'IEEE C57.13-2016, IEEE Standard Requirements for Instrument Transformers',p:'IEEE',d:'2016-06-29',u:'https://standards.ieee.org/ieee/C57.13/4867/',k:'标准',sum:'IEEE C57.13-2016 于 2016 年 6 月 29 日发布，是电流互感器和感应式电压互感器的通用要求标准。'});
  S('x83',{t:'Determining the Positions and Dimensions of Horizontal Magnetic Shunts in Transformer Tank Walls Using Parametric Analyses Based on the Finite Element Method',p:'MDPI Applied Sciences',d:'2024-08-08',u:'https://www.mdpi.com/2076-3417/14/16/6930',k:'论文',sum:'Çeçen 等人 2024 年 8 月在 MDPI《Applied Sciences》发表研究：对一台 50 MVA 变'});
  S('x84',{t:'Sendzimir’s 20-High Mills',p:'T. Sendzimir',d:'',u:'https://sendzimir.com/wp-content/uploads/2024/03/20-High-Description.pdf',k:'官方',sum:'Sendzimir 称其二十辊冷轧机工作辊直径小，可对很硬的材料实现更大压下量，用于包括取向硅钢在内的硅钢（自述）。'});
  S('x85',{t:'DMS 20Hi Cold Rolling Mill',p:'Fives',d:'',u:'https://www.fivesgroup.com/steel/cold-rolling/20hi-cold-rolling-mills',k:'官方',sum:'Fives 称其 20Hi EcoMill 冷轧机可轧取向电工钢，最小厚度 0.1 毫米，最大带宽 1,380 毫米（自'});
  S('x86',{t:'Slitting line for Electrical Steel - Fagor Arrasate',p:'Fagor Arrasate',d:'',u:'https://fagorarrasate.com/solution/slitting-line-for-electrical-steel/',k:'官方',sum:'Fagor Arrasate 称其电工钢纵剪线速度最高 400 米/分，适用 0.15 到 1 毫米厚、带宽 1,650'});
  F('xfmr_unit','core','壳式大型电力变压器的铁芯通常使用更多电工钢。','x1');
  F('xfmr_unit','core','DOE 报告称，取向电工钢（GOES）和卷绕铁芯用冷轧硅钢（CTC）各约占大型电力变压器最终生产成本的25%。','x2');
  F('xfmr_unit','winding','壳式变压器的一次、二次绕组位于同一铁芯柱上，被铁芯包围。','x1');
  F('xfmr_unit','bushing','日立能源于2025年8月宣布投资1.06亿美元扩建田纳西州Alamo的变压器部件工厂，显著提升套管（含干式套管）产能（自述）。','x3');
  F('xfmr_unit','oltc','莱茵豪森（MR）称VACUTAP VI有载分接开关为最高100 MVA的电力变压器开发，与变压器共用油（自述）。','x4');
  F('xfmr_unit','tank','日立能源称其压力释放装置与阀门限制油箱超压、降低油箱破裂和油品无控泄漏的风险（自述）。','x5');
  F('xfmr_unit','tank','日立能源称其 TXpand 技术能让变压器在内部故障时“膨胀”吸收能量，并在模拟 20 兆焦故障中验证过（自述）。','x6');
  F('xfmr_unit','tank','压力释放装置在严重内部故障时，油的涌动冲破膜片使油快速排出。','x7');
  F('xfmr_unit','oil','Cargill称其FR3天然酯绝缘液闪点330°C、燃点360°C，为矿物油的两倍以上（自述）。','x8');
  F('xfmr_unit','oil','Cargill 称 FR3 流体以可再生植物油为基础，配方中植物油占 98% 以上（自述）。','x8');
  F('xfmr_unit','oil','Nynas称其为欧洲领先的变压器油生产商，并指出高度集中的供应链在近期中断中暴露脆弱性（自述）。','x9');
  F('xfmr_unit','cooler','冷却方式ONAN、ONAF、OFAF描述油与空气的流动方式；风扇和油泵用于加速传热。','x10');
  F('xfmr_unit','cooler','Kelvion称其TOAC Smart变压器油空冷器采购成本比定制高端机型低30%至35%，冷却功率100 kW至600 kW（自述）。','x11');
  F('xfmr_unit','cooler','日立能源称其监测系统可以控制冷却风扇，让油温保持在设定限值以内（自述）。','x12');
  F('xfmr_unit','conservator','气体继电器（Buchholz）装在通往储油柜的管路上，通常配置于所有带储油柜的变压器。','x13');
  F('xfmr_unit','conservator','气体继电器安装在油箱与储油柜之间的管路中，是油浸变压器电气故障的机械式检测装置。','x7');
  F('xfmr_unit','protection','绕组温度计同时感受顶层油温和负载电流的发热效应。','x7');
  F('xfmr_unit','protection','在线DGA可帮助电力公司避免非计划故障，转向成本更低的状态检修；多气体监测仪可分析IEEE和IEC标准所述的八种故障气体。','x14');
  F('xfmr_unit','protection','Vaisala称通过溶解气体分析（DGA）实时监测故障气体是成熟方法，其Optimus OPT100为DGA监测仪（自述）。','x15');
  F('xfmr_unit','control','日立能源称TXpert Hub汇集传感器数据并追踪其趋势，同时充当变压器通信的安全防火墙（自述）。','x16');
  F('xfmr_unit','control','日立能源称TXpert Hub的Dry Basic配置可监测最多三个绕组的温度并实现冷却控制（自述）。','x16');
  U('xfmr_unit','oil','Cargill','美国','FR3天然酯绝缘液','A',['x8']);
  U('xfmr_unit','oil','Nynas','瑞典','环烷基变压器油与生物基绝缘液','A',['x9']);
  U('xfmr_unit','protection','Vaisala','芬兰','Optimus OPT100在线DGA监测仪','A',['x15']);
  U('xfmr_unit','protection','Hitachi Energy','瑞士','压力释放装置与监测系统','A',['x5']);
  U('xfmr_unit','cooler','Kelvion','德国','变压器油空冷器','A',['x11']);
  U('xfmr_unit','control','Hitachi Energy','瑞士','TXpert Hub变压器控制与通信','A',['x16']);
  ST('xfmr_unit','36个月','美国能源部报告称大型电力变压器常被报价的交期','x2');
  ST('xfmr_unit','+60%~80%','Wood Mackenzie称2020年1月以来变压器价格平均涨幅','x17');
  ST('xfmr_unit','约20%','Wood Mackenzie称美国变压器需求中可由国内供应满足的比例（2024年）','x17');
  ST('xfmr_unit','82%','美国能源部报告引用2019年商务部估计：国内使用的大型变压器中进口占比','x2');
  ST('xfmr_unit','约750台→约900台','美国能源部报告：>60MVA新变压器年需求，2019年约750台，预计2027年增至约900台（预测）','x2');
  ST('xfmr_unit','+38.9%','中国海关数据：2025年1-10月变压器出口额522.2亿元同比增速','x18');
  TL('2024-02-14','maker','西门子能源宣布投资1.5亿美元在美国北卡罗来纳州夏洛特新建大型电力变压器工厂，计划2026年初开始制造（自述）。','x19');
  TL('2024-04-23','maker','日立能源宣布再投资超15亿美元，在2027年前逐步扩大全球变压器产能（自述）。','x20');
  TL('2024-07-10','policy','美国能源部发布大型电力变压器韧性报告，指出36个月交期被普遍报价。','x2');
  TL('2024-04-04','policy','美国能源部敲定配电变压器能效标准，合规期由三年延长至五年，预计2029年生效。','x21');
  TL('2025-03-10','maker','日立能源宣布到 2027 年再投资超过 2.5 亿美元扩大全球产能，其中四成以上投向美国（自述）。','x22');
  TL('2025-08-20','maker','日立能源宣布投资1.06亿美元扩建田纳西州套管等变压器部件工厂（自述）。','x3');
  TL('2025-09-04','maker','日立能源宣布在美国投资超10亿美元，其中约4.57亿美元用于弗吉尼亚州South Boston新建大型电力变压器工厂（自述）。','x23');
  TL('2025-09-29','maker','日立能源宣布追加2.7亿加元扩建魁北克Varennes大型电力变压器工厂，称将使年产能近三倍（自述）。','x24');
  TL('2025-11-28','grid','LS Electric获约3.12亿美元美国525 kV超高压变压器订单，用于向数据中心供电的可再生电厂（媒体报道）。','x25');
  TL('2025-12-12','maker','晓星重工（Hyosung）宣布投资1.57亿美元扩建孟菲斯电力变压器工厂，计划2028年前产能增加50%以上（自述）。','x26');
  TL('2026-02-02','maker','GE Vernova完成收购Prolec GE剩余股权，作价52.75亿美元；Prolec GE在美洲有七个制造基地（自述）。','x27');
  TL('2026-02-03','maker','西门子能源宣布投资 4.21 亿美元扩建北卡罗来纳州业务；前一年已投 1.5 亿美元建大型电力变压器工厂（自述）。','x28');
  TL('2026-03-06','maker','HD 现代电气在美国阿拉巴马州蒙哥马利动工扩建，投资约 2 亿美元，超高压变压器产能提升 50%，目标 2027 年 4 月完工（自述）。','x29');
  TL('2025-12-19','grid','中国海关数据：2025年1-10月中国变压器出口额522.2亿元，同比增长38.9%。','x18');
  F('xfmr_core','limb','教材列出三相三芯柱（3/0）与五芯柱（3/2）两种铁芯型式','x30');
  F('xfmr_core','limb','同一教材将心式结构描述为绕组绕在芯柱上','x30');
  F('xfmr_core','yoke','教材在铁轭设计中以最宽叠片宽度作为铁轭尺寸参数之一','x30');
  F('xfmr_core','yoke','教材给出五柱铁芯旁轭截面的经验取值','x30');
  F('xfmr_core','lamination','Transformers Magazine文章称叠片之间由很薄的氧化层相互绝缘','x31');
  F('xfmr_core','lamination','同文指出机械应力会使叠片松动，导致噪声增大和铁芯损伤','x31');
  F('xfmr_core','lamination','Georg称可提供对接、斜接及斜接阶梯搭接叠积铁芯的生产线（自述）','x32');
  F('xfmr_core','steplap','教材将阶梯搭接的级数标为标准5-7级','x30');
  F('xfmr_core','steplap','Georg称推出针对阶梯搭接铁芯的新叠积方案（自述）','x32');
  F('xfmr_core','clamp','教材要求夹紧系统对叠片提供合适压力','x30');
  F('xfmr_core','clamp','文章称铁芯接地故障还可能带来振动与异常噪声','x31');
  F('xfmr_core','ground','铁芯接地是为防止绕组与铁芯耦合产生感应电压累积','x33');
  F('xfmr_core','ground','铁芯应单点接地以避免环流','x33');
  F('xfmr_core','cooling_duct','教材把冷却油道数量列为影响铁芯填充系数的因素','x30');
  F('xfmr_core','lamination','Georg称铁芯剪切线新增电动执行工具、取消液压（自述）','x32');
  F('xfmr_gos','coil','Cleveland-Cliffs称是美国唯一生产常规取向（RGO）产品者（自述）','x34');
  F('xfmr_gos','coil','RGO产品用于电力和配电变压器（自述）','x34');
  F('xfmr_gos','coil','宝钢取向硅钢总产能由100万吨提升至116万吨，称居世界第一（自述）','x35');
  F('xfmr_gos','coil','Cleveland-Cliffs巴特勒工厂GOES扩产项目获美国能源部支持（自述）','x36');
  F('xfmr_gos','coil','宾州政府新闻稿称巴特勒工厂是美国唯一国内取向电工钢制造商','x37');
  F('xfmr_gos','coating','日本制铁称其取向电工钢表面涂层绝缘、附着、耐热、耐蚀性好（自述）','x38');
  F('xfmr_gos','domain','日本制铁称ORIENTCORE HI-B通过表面处理细化磁畴以降低铁损（自述）','x38');
  F('xfmr_gos','domain','NLMK称新增激光处理使比磁损耗降低8-10%（自述）','x39');
  F('xfmr_gos','grain','论文指出高斯取向 {110}<001> 的晶体取向方向平行于轧制方向','x40');
  F('xfmr_gos','anneal','论文所述样品在纯氢气氛中保温5小时得到成品板','x40');
  F('xfmr_gos','anneal','论文所述试样涂MgO后进行高温退火','x40');
  F('xfmr_gos','amorphous','Metglas称其非晶合金使空载损耗较传统硅钢至少降低60%，引自BPA 2022报告（自述）','x41');
  F('xfmr_gos','amorphous','Proterial称Metglas用作变压器铁芯可使待机功耗降低约三分之一（自述）','x42');
  F('xfmr_gos','amorphous','青岛云路称已建成全球唯一超10万吨非晶带材生产基地','x43');
  U('xfmr_gos','coil','Cleveland-Cliffs','美国','美国唯一取向硅钢厂（巴特勒）','A',['x34']);
  U('xfmr_gos','coil','宝钢股份','中国','取向硅钢，产能116万吨','A',['x35']);
  U('xfmr_gos','coil','日本制铁','日本','取向电工钢ORIENTCORE','A',['x38']);
  U('xfmr_gos','domain','NLMK','俄罗斯','取向钢激光处理单元','A',['x39']);
  U('xfmr_gos','coil','thyssenkrupp Electrical Steel','德国','取向钢，吉尔森基兴等厂','A',['x44']);
  U('xfmr_gos','coil','JFE Steel','日本','提升取向钢供应能力','A',['x45']);
  U('xfmr_gos','amorphous','Proterial（Metglas）','日本','非晶带材，印度新厂','A',['x42']);
  U('xfmr_gos','amorphous','青岛云路股份','中国','非晶带材','A',['x43']);
  U('xfmr_core','lamination','Georg','德国','铁芯剪切与叠积生产线','A',['x32']);
  ST('xfmr_gos','116 万吨','宝钢取向硅钢总产能（2024年二步项目投产后，自述）','x35');
  ST('xfmr_gos','+25%','Cleveland-Cliffs巴特勒工厂GOES产量扩增幅度上限（自述）','x46');
  ST('xfmr_core','5-7 级','阶梯搭接标准级数（教材）','x30');
  TL('2020-11-06','steel','日本制铁宣布扩建广畑电工钢产线，取向钢产能预计增约40%（自述）','x48');
  TL('2021-09-14','steel','NLMK投运年产5.4万吨取向钢激光处理单元','x39');
  TL('2024-04-04','policy','宾州政府称巴特勒工厂是美国唯一取向电工钢制造商，并就能效新规对其就业的影响发声','x37');
  TL('2024-06-13','steel','宝钢取向硅钢产品结构优化（二步）项目全线投产','x35');
  TL('2024-08-06','steel','Cleveland-Cliffs拟将韦尔顿厂改造为1.5亿美元配电变压器厂，并预期推高巴特勒GOES需求（自述）','x49');
  TL('2024-09-30','steel','JFE倉敷电工钢产线恢复生产，并称正提升取向钢供应能力','x45');
  TL('2025-08-18','policy','美国对含非美国钢铝部件的变压器征收50%关税生效（按部件价值）','x47');
  TL('2025-12-12','steel','thyssenkrupp Electrical Steel两家取向钢厂自12月中旬起全面停产至年底','x44');
  TL('2026-02-27','steel','Proterial宣布在印度Sri City建Metglas非晶带材厂，计划2026年10月投产（自述）','x42');
  TL('2026-10-07','steel','Cleveland-Cliffs展示巴特勒GOES扩产项目，2亿美元，获DOE 7500万美元支持（自述）','x46');
  F('xfmr_wind','paper','Weidmann 宣布在中国新建一座 38,000 平方米的绝缘纸板（Transformerboard）生产设施，预计 2026 年下半年完工（自述）','x50');
  F('xfmr_wind','paper','Weidmann 称新建中国纸板工厂将扩大产能，建设即将开始，预计 2026 年下半年完工（自述）','x50');
  F('xfmr_wind','paper','Weidmann 称将投入超过 5000 万瑞士法郎升级现有设施，以应对电力行业更高的需求（自述）。','x51');
  F('xfmr_wind','ctc','Asta 在印度 Vadodara 工厂新增一条换位导线（CTC）产线，预计 2027 年上半年完成（自述）','x52');
  F('xfmr_wind','ctc','APAR Industries 公布扩大其换位导线（CTC）业务产能，称产能将逐步提升至当前的三倍，时间为 2025-26 财年第三季度（自述）','x53');
  F('xfmr_wind','dry','Virginia Transformer 在 Pocatello 工厂新装一台气相干燥（VPD）炉，称可去除铁芯与线圈水分、使干燥产能翻倍（自述）','x54');
  F('xfmr_wind','dry','Virginia Transformer 称气相干燥炉用于去除铁芯与线圈中的水分，并可提升产品效率与寿命（自述）','x54');
  F('xfmr_bush','condenser','Trench/HSP 在美国北卡罗来纳州夏洛特的新厂将生产树脂浸渍纸（RIP）和树脂浸渍合成材料（RIS）套管（自述）','x55');
  F('xfmr_bush','condenser','该夏洛特工厂初始年产能 3,500 支套管，后续可增至 10,000 支（自述）','x55');
  F('xfmr_bush','condenser','Hitachi Energy 宣布投资 1.06 亿美元扩建美国田纳西州 Alamo 变压器部件工厂，扩产变压器套管含高压直流干式套管（自述）','x56');
  F('xfmr_bush','condenser','Hitachi Energy 称 Alamo 工厂建成后将成为北美最大的套管制造基地，预计 2027 年中投产（自述）','x56');
  F('xfmr_bush','selector','Reinhausen（MR）称在德国雷根斯堡、中国苏州、美国 Humboldt 等地扩产，雷根斯堡产能计划到 2025 年提升 25%（自述）','x57');
  F('xfmr_bush','diverter','MR 称苏州扩产将自 2024 年 7 月起增加 VACUTAP 分接开关型号的产能，缩短中国客户交期（自述）','x58');
  F('xfmr_bush','drive','MR 美国 Humboldt 新厂的 ETOS MD-IV 电动机构（配 RMV-II 外挂式分接开关）计划最早 2025 年 1 月起批量生产（自述）','x59');
  F('xfmr_bush','selector','MR 称有载分接开关（OLTC）交货期已稳定在 16 周（自述）','x60');
  F('xfmr_bush','diverter','华明装备年报称公司核心业务为变压器分接开关的研发、生产、销售和运维，产品列表含埋入式与外挂式真空有载分接开关（自述）','x61');
  F('xfmr_bush','selector','华明装备称 500kV 及以上的有载分接开关仍以进口为主，公司占有率在提升（自述）。','x61');
  U('xfmr_wind','paper','Weidmann','瑞士','变压器绝缘纸板与绝缘材料','A',['x51']);
  U('xfmr_wind','ctc','Asta','印度','换位导线（CTC）制造','A',['x52']);
  U('xfmr_wind','ctc','APAR Industries','印度','换位导线（CTC）制造','A',['x53']);
  U('xfmr_bush','condenser','Trench Group / HSP','德国','RIP/RIS 高压套管','A',['x55']);
  U('xfmr_bush','condenser','Hitachi Energy','瑞士','变压器套管含直流干式套管','A',['x56']);
  U('xfmr_bush','selector','Maschinenfabrik Reinhausen','德国','有载分接开关（VACUTAP 扩产）','A',['x58']);
  U('xfmr_bush','drive','Maschinenfabrik Reinhausen','德国','ETOS 电动机构','A',['x59']);
  U('xfmr_bush','diverter','华明装备','中国','真空有载分接开关','A',['x61']);
  ST('xfmr_wind','2.2 亿美元','Weidmann 过去 12 个月启动的产能投资合计超 2.2 亿美元（CHF 2 亿）（自述）','x50');
  ST('xfmr_wind','3.8 万 ㎡','Weidmann 中国新建绝缘纸板工厂面积（自述）','x50');
  ST('xfmr_bush','16 周','MR 有载分接开关交货期（自述）','x60');
  ST('xfmr_bush','1.06 亿美元','Hitachi Energy 扩建美国套管工厂投资额（自述）','x56');
  ST('xfmr_bush','3,500 支/年','Trench/HSP 美国夏洛特套管厂初始年产能（自述）','x55');
  TL('2024-05-13','maker','MR 宣布扩产：雷根斯堡、苏州、Humboldt 等多地提升分接开关及附件产能（自述）','x57');
  TL('2025-03-24','maker','Weidmann 宣布在中国新建绝缘纸板工厂，预计 2026 年下半年完工（自述）','x50');
  TL('2025-08-20','maker','Hitachi Energy 宣布投资 1.06 亿美元扩建 Alamo 套管工厂，预计 2027 年中投产（自述）','x56');
  TL('2026-04-08','maker','Asta 宣布印度 Vadodara 新增换位导线产线，预计 2027 年上半年完成（自述）','x52');
  TL('2026-08-03','maker','Trench/HSP 在美国夏洛特的 RIP/RIS 套管新厂对外发布，初始年产能 3,500 支（自述）','x55');
  F('xfmr_wind','lv','大电流绕组采用连续换位导线（CTC）来降低绕组涡流损耗；螺旋式绕组由多根并联导线组成，用垫块隔开。','x62');
  F('xfmr_wind','lv','Essex 称其连续换位导线（CTC）的股数通常为 5 到 79 之间的奇数（自述）。','x63');
  U('xfmr_wind','lv','Essex Furukawa','美国','连续换位导线（CTC）','A',['x63']);
  F('xfmr_wind','lv','De Angeli Prodotti 可为低压绕组供应不包纸的换位导线，外面用耐油聚酯线或 PE 网包覆；另有铝合金换位导线（自述）。','x64');
  U('xfmr_wind','lv','De Angeli Prodotti','意大利','无纸及铝合金换位导线','A',['x64']);
  F('xfmr_wind','hv','绕组冲击下的初始电压分布由 α=√(Cg/Cs) 决定；α 为 0 时分布呈线性，即应力均匀（论文以 11 kV 配电变压器为对象）。','x65');
  F('xfmr_wind','hv','用静电屏蔽来增大绕组串联电容，从而改善冲击下的初始电压分布（论文以 11 kV 配电变压器为对象）。','x65');
  F('xfmr_wind','reg','MR 技术资料称，有载分接开关切换时分接绕组会短暂与电路断开，此时出现的电压称为恢复电压 UW（自述）。','x66');
  F('xfmr_wind','reg','有载调压绕组的布置主要有线性、正反调（极性反转）和粗细调三种，各有适用场景。','x67');
  F('xfmr_wind','spacer','Weidmann 的径向垫块由 T4 或层压 T4 绝缘纸板铣制，可铣出矩形、梯形或 T 形槽（自述）。','x68');
  U('xfmr_wind','spacer','Weidmann','瑞士','绕组垫块、撑条、压环','A',['x68']);
  F('xfmr_wind','spacer','Weidmann 的轴向撑条用 T4/TX2 纸板制成，有矩形、燕尾形和 T 形截面，用来保持稳定的油道（自述）。','x68');
  F('xfmr_wind','spacer','Weidmann 也用 Nomex 994 制作撑条和垫块，用于高温场合（自述）。','x69');
  F('xfmr_wind','clamping','Weidmann 的压环由聚酯树脂粘结的层压纸板制成，直径最大 3,000 毫米，用来给绕组施加轴向压力、在短路时保持结构强度（自述）。','x70');
  F('xfmr_wind','clamping','Madshaven 等人 2024 年在 MDPI《Energies》发表实验研究，讨论绕组压紧力和固体绝缘受力的变化，以及压紧不足会削弱变压器承受短路的能力。','x71');
  F('xfmr_wind','lead','日立能源旗下 PUCARO 的 HaPusystem 高压出线装置覆盖 400 kV 到 1,200 kV 的交流和直流变压器（自述）。','x72');
  U('xfmr_wind','lead','Hitachi Energy（PUCARO）','瑞士','高压引线出线装置','A',['x72']);
  F('xfmr_wind','lead','Weidmann 的模块化高压引线出线装置覆盖交流 220 到 1,200 kV，直流到 800 kV（自述）。','x73');
  F('xfmr_bush','insulator','日立能源 2022 年 9 月宣布在巴西瓜鲁柳斯本地生产 AirRIP flex 套管，采用 RIP 技术、最高 550 kV，用硅橡胶聚合物绝缘子代替瓷套（自述）。','x74');
  U('xfmr_bush','insulator','Hitachi Energy','瑞士','AirRIP flex 干式套管','A',['x74']);
  F('xfmr_bush','insulator','Trench Group 2025 年 5 月宣布旗下 HSP US 投资超过 6,000 万美元，在北卡罗来纳州夏洛特新建套管工厂（自述）。','x75');
  F('xfmr_bush','insulator','HSP 干式套管的硅橡胶伞裙经硫化与缠绕管连成一体，表面憎水（自述）。','x76');
  F('xfmr_bush','flange','IEC 60137:2017（2017 年 6 月发布）把法兰或其他固定装置处的密封试验列为套管例行试验。','x77');
  F('xfmr_bush','conductor','日立能源称额定 600 安及以下的套管采用穿缆式导体，可以在不扰动设备内部连接的情况下拆下（自述）。','x78');
  F('xfmr_bush','conductor','日立能源称其经典 GOE 套管系列覆盖 52 到 1,200 kV 全电压范围（自述）。','x79');
  F('xfmr_bush','ct','Arteche 的套管电流互感器铁芯用高磁导率取向硅钢片叠成以降低损耗，变比 200:5 到 5000:5（自述）。','x80');
  U('xfmr_bush','ct','Arteche','西班牙','套管电流互感器','A',['x80']);
  F('xfmr_bush','ct','Enpay 的套管型电流互感器提供 0.2S、0.5、5P、10P、PX、TPY 等多种精度等级（自述）。','x81');
  U('xfmr_bush','ct','Enpay','土耳其','套管型电流互感器','A',['x81']);
  F('xfmr_bush','ct','IEEE C57.13-2016 于 2016 年 6 月 29 日发布，是电流互感器和感应式电压互感器的通用要求标准。','x82');
  F('xfmr_core','shield','Çeçen 等人 2024 年 8 月在 MDPI《Applied Sciences》发表研究：对一台 50 MVA 变压器优化后，水平磁分路体积节省 25.83%。','x83');
  F('xfmr_core','shield','综述称磁屏蔽（磁分路）是叠片钢部件，用来引导母排等处冒出的漏磁场，减少油箱壁的杂散损耗。','x62');
  F('xfmr_gos','cold','Sendzimir 称其二十辊冷轧机工作辊直径小，可对很硬的材料实现更大压下量，用于包括取向硅钢在内的硅钢（自述）。','x84');
  U('xfmr_gos','cold','Sendzimir','美国','二十辊冷轧机','A',['x84']);
  F('xfmr_gos','cold','Fives 称其 20Hi EcoMill 冷轧机可轧取向电工钢，最小厚度 0.1 毫米，最大带宽 1,380 毫米（自述）。','x85');
  U('xfmr_gos','cold','Fives','法国','20Hi 冷轧机','A',['x85']);
  F('xfmr_gos','slit','Fagor Arrasate 称其电工钢纵剪线速度最高 400 米/分，适用 0.15 到 1 毫米厚、带宽 1,650 毫米的钢卷（自述）。','x86');
  U('xfmr_gos','slit','Fagor Arrasate','西班牙','电工钢纵剪线','A',['x86']);
  })(T._api);

  TIMELINE.sort((a,b)=>a[0]<b[0]?-1:1);
  delete T._api;
})();
