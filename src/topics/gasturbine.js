/* 课题：重型燃气轮机。骨架在前，核对后的数据由 GASTURBINE_DATA 段填入。 */
(function(){
  const SRC={};
  const part=(id,name,en,qty,blurb,chain,take,drill)=>({id,name,en,qty,blurb,facts:[],chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup:[],rep:[],take,drill});
  const LEVELS={
   gt_unit:{name:'整机',en:'Heavy-duty gas turbine',scale:'示意模型，单轴重型燃机，上半气缸揭开，通用造型，未按真实尺寸',view:[.6,.3,.78],
    intro:'一台几百吨重、十几米长的发电用发动机。前面吸气压缩，中间喷天然气燃烧，后面让高温燃气推着叶片转，一根轴带着发电机发电。原理和飞机发动机是一家，只是它不用飞，所以往大里做、往耐用里做。',
    stats:[],
    parts:[
     part('inlet','进气缸','Inlet casing','1 段','空气进机器的喇叭口，里面一圈可以转角度的导叶，用来调进气量。',['铸铁或焊接钢结构','铸造、机加工','整机总装'],'常规结构件，个头大。'),
     part('comp','压气机','Compressor','十几级','十几排叶片一级接一级，把空气压到大气压的二十倍上下。透平发出的功有一半以上要拿回来带它。',['不锈钢与钛合金锻件、叶片型材','叶片锻造、数控铣削、涂层','整机总装'],'压气机多压一点、少漏一点，整机效率就高一点。它决定了机器能吞多少空气，也就决定了能发多少电。','gt_comp'),
     part('comb','燃烧室','Combustion system','十几个火焰筒','围着机器一圈的十几个燃烧筒。压缩空气在这里和天然气混合烧掉，出口温度比叶片金属的熔点还高。',['镍基高温合金板材、燃料喷嘴精密件','钣金成形、焊接、打孔、热障涂层','整机总装与检修'],'排放、能不能烧氢、能不能快速升降负荷，都在这里见分晓。','gt_comb'),
     part('turb','透平','Turbine','4 级','四排静叶加四排动叶。高温燃气从这里膨胀冲出去，把热变成转动。全机最热、最贵的部分。',['镍基高温合金母合金、陶瓷型芯、涂层粉末','精密铸造、打孔、涂层','整机总装与检修'],'重型燃机的代际，基本就是按透平进口温度划的。','gt_turb'),
     part('rotor','转子','Rotor','1 根','压气机轮盘和透平轮盘一片片叠起来，用长拉杆穿在一起的一根几十吨重的轴，每分钟三千或三千六百转。',['大型合金钢与镍基合金锻件','大型锻造、热处理、精加工、动平衡','整机总装'],'能锻出这么大又没有内部缺陷的轮盘的工厂，全世界数得过来。'),
     part('casing','气缸','Casings','几段','包住整台机器的承压外壳，水平对开，检修时把上半揭开。',['铸钢、球墨铸铁、耐热钢','大型铸造、机加工','整机总装'],'大型铸件的交期往往是整机交期里最长的一段。'),
     part('bearing','轴承','Journal & thrust bearings','2 至 3 处','托着几十吨转子的滑动轴承，靠一层油膜把轴浮起来。',['巴氏合金、轴承钢','浇铸、精加工','整机总装'],'专业件，供应商不多。'),
     part('exhaust','排气扩压段','Exhaust diffuser','1 段','燃气做完功以后从这里出去，温度还有六百度上下，后面接余热锅炉。',['耐热不锈钢','钣金焊接','整机总装'],'排气这点余热是联合循环的另一半来源。'),
     part('gen','发电机','Generator','1 台','和燃机同轴连着，把转动变成电。',['硅钢片、铜导条、绝缘材料','冲片叠压、绕组嵌线','电厂'],'成熟产品。大机组用氢气或水冷却。'),
     part('aux','辅机与控制','Auxiliaries & controls','若干撬块','润滑油站、燃料阀组、启动装置、控制系统。',['阀门、泵、传感器、控制器','成撬、调试','电厂'],'整机厂的控制逻辑是不外传的东西。')]},

   gt_comp:{parent:'gt_unit',name:'压气机',en:'Axial compressor',scale:'示意模型，轴流压气机，只画了几级，沿轴线拆开',view:[.55,.32,.8],
    intro:'一排转的叶片把空气往后推，一排不转的叶片把它理顺、减速增压，如此重复十几次。前面几级叶片有半人多高，后面几级只有巴掌大。',
    stats:[],
    parts:[
     part('igv','进口可调导叶','Inlet guide vanes','1 圈','最前面一圈能转角度的叶片，相当于油门里的节气门。',['不锈钢锻件或型材','锻造、铣削','压气机装配'],'启动和低负荷时靠它防喘振。'),
     part('vsv','可调静叶','Variable stator vanes','前几级','前面几级静叶也能转，让压气机在不同转速和负荷下都不失速。',['不锈钢锻件、联动环与摇臂','锻造、铣削、装配','压气机装配'],'可调的级数越多，机器升降负荷越灵活，结构也越复杂。'),
     part('frontblade','前级动叶','Front-stage blades','每级几十片','最长的几排叶片，叶尖速度超过音速。',['钛合金或高强不锈钢锻坯','精密锻造、数控铣削、喷丸','压气机装配'],'前级叶片的三维造型直接决定流量，是气动设计的看家部分。'),
     part('rearblade','后级动叶','Rear-stage blades','每级上百片','越往后空气越密越热，叶片越短，末几级已经有四五百度。',['耐热不锈钢或镍基合金','精锻或铣削','压气机装配'],'数量大，是叶片加工厂的基本盘。'),
     part('stator','静叶与持环','Stator vanes & carriers','每级一圈','固定在气缸内壁上的叶片圈，把上一排动叶甩出来的气流扶正。',['不锈钢型材、铸钢持环','铣削、焊接或装配','压气机装配'],'常规件。'),
     part('disk','压气机轮盘','Compressor disks','十几片','每一级动叶插在一片轮盘的榫槽里，轮盘叠起来成为转子前半段。',['合金钢大型锻件','锻造、热处理、拉削榫槽','转子装配'],'轮盘锻件和透平盘出自同一类锻造厂。'),
     part('tiebolt','拉杆','Tie bolts','1 根或 1 圈','把十几片轮盘串在一起拉紧的长螺栓。有的机型用中心一根，有的用周向一圈。',['高强合金钢棒材','锻造、精加工','转子装配'],'各家转子结构的流派差别，从拉杆怎么布置就能看出来。'),
     part('bleed','抽气口','Bleed ports','几处','从中间级抽出一部分空气，送去冷却透平叶片和密封。',['管道、阀门','焊接、装配','整机总装'],'抽走的气不做功，所以冷却用气越省，效率越高。'),
     part('ccase','压气机气缸','Compressor casing','1 段','包住压气机的外壳，内壁开槽装静叶。',['铸钢或球墨铸铁','铸造、机加工','整机总装'],'大型铸件。')]},

   gt_comb:{parent:'gt_unit',name:'燃烧室',en:'Combustor can',scale:'示意模型，单个筒形燃烧器，沿轴线拆开',view:[.55,.3,.8],
    intro:'单个燃烧筒有一人多长。天然气先和空气充分混匀再烧，火焰温度压得低一些、匀一些，氮氧化物才少。难处在于火焰既不能灭，也不能震。',
    stats:[],
    parts:[
     part('nozzle','燃料喷嘴','Fuel nozzles','每筒几个','把天然气喷进空气里并让两者在点燃前混匀的精密件，里面是细密的流道和旋流片。',['镍基合金粉末或铸锻件','精密铸造、钎焊或金属增材制造','燃烧器装配'],'喷嘴是燃机里最早大规模用上金属打印的零件之一。'),
     part('pilot','值班喷嘴','Pilot nozzle','每筒 1 个','中心一小股稳定的火，保证主火焰不熄。',['镍基合金','精密加工','燃烧器装配'],'值班火用得越少，排放越低，稳定性越难保证。'),
     part('endcover','端盖与燃料分配','End cover & manifold','每筒 1 个','燃烧筒的头部，几路燃料从这里分给各个喷嘴。',['不锈钢锻件','钻孔、焊接','燃烧器装配'],'分几路、怎么切换，是各家燃烧技术的核心。'),
     part('liner','火焰筒','Combustion liner','每筒 1 个','火焰就在这个薄壁筒里烧。内壁喷了陶瓷隔热层，外壁靠压缩空气冲刷冷却。',['镍基高温合金板材、热障涂层粉末','卷板、焊接、打孔、喷涂','整机总装与检修'],'消耗件。运行两三万小时要拆下来修或换。'),
     part('flowsleeve','导流衬套','Flow sleeve','每筒 1 个','套在火焰筒外面的一层壳，逼着压缩空气贴着火焰筒外壁流过去再进喷嘴。',['耐热不锈钢板','卷板、焊接、打孔','燃烧器装配'],'现在的燃烧器几乎不再往筒里掺冷气，空气都留给预混。'),
     part('transition','过渡段','Transition piece','每筒 1 个','把圆筒出口的燃气收成扇形，送进第一级静叶。全机热负荷最重的钣金件。',['镍基高温合金板材、热障涂层','成形、焊接、打孔、喷涂','整机总装与检修'],'消耗件，也是检修市场上的常客。'),
     part('igniter','点火器与火焰探测','Igniter & flame detector','几个','启动时打火，运行时盯着火焰在不在。',['电极、光学传感器','装配','燃烧器装配'],'常规件。'),
     part('crossfire','联焰管','Cross-fire tubes','每两筒之间 1 根','相邻燃烧筒之间的小管，点火时让火从一个筒传到下一个筒。',['耐热合金管','成形、焊接','燃烧器装配'],'小件。'),
     part('dynamics','燃烧脉动监测','Dynamics monitoring','每筒 1 个','测筒内压力脉动的传感器。预混火焰容易和筒体共振，震大了会把零件震裂。',['压电传感器、信号调理','装配、标定','控制系统'],'烧氢以后火焰更快更容易回火，这套监测更离不开。')]},

   gt_turb:{name:'透平',en:'Turbine section',scale:'示意模型，四级透平，沿轴线拆开',view:[.55,.32,.8],
    intro:'燃气从燃烧室出来先撞上第一级静叶，被加速、拐弯，再去推第一级动叶，这样重复四次。第一级泡在比自身熔点还高的燃气里，全靠内部通冷气、表面贴气膜、外面喷陶瓷撑着；越往后温度越低，叶片越长。',
    stats:[],
    parts:[
     part('vane1','第一级静叶','Stage-1 vanes','几十片','燃气碰到的第一排零件，温度最高。不转，所以不受离心力，但热应力最大。',['镍基或钴基高温合金、陶瓷型芯','精密铸造、打孔、涂层','整机总装与检修'],'消耗件。和第一级动叶一起，是热通道检修里最贵的两样。'),
     part('blade1','第一级动叶','Stage-1 blades','近百片','又热又转。每片叶片根部承受的离心力相当于吊着几十吨的重物。',['单晶或定向凝固镍基高温合金','单晶精密铸造、打孔、涂层','整机总装与检修'],'全机技术含量最高的单个零件。往下看一片叶片。','gt_blade'),
     part('blade2','第二、三级动叶','Stage-2/3 blades','每级近百片','温度降下来一些，仍然要内部冷却。',['定向凝固或等轴晶高温合金','精密铸造、涂层','整机总装与检修'],'材料等级随温度逐级往下降。'),
     part('blade4','末级动叶','Last-stage blades','几十片','全机最长的透平叶片，将近一米。不怎么热，但离心力和振动最大。',['镍基高温合金或钛铝','精密铸造或锻造','整机总装'],'末级叶片能做多长，限制了机器能通过多少燃气。'),
     part('vane24','后几级静叶','Stage-2 to 4 vanes','每级几十片','成组铸造的静叶段，把燃气导向下一排动叶。',['镍基高温合金','精密铸造、涂层','整机总装与检修'],'铸件个头大，考验铸造厂的炉子尺寸。'),
     part('shroud','护环','Ring segments','每级一圈','围在动叶叶尖外面的一圈隔热块，叶尖和它之间的缝越小，漏气越少。',['高温合金铸件、可磨耗陶瓷涂层','铸造、喷涂','整机总装与检修'],'有的新机型在这里开始试陶瓷基复合材料。'),
     part('tdisk','透平轮盘','Turbine disks','4 片','动叶插在轮盘的枞树形榫槽里。盘本身靠冷却空气保持在几百度。',['镍基合金或耐热钢大型锻件','真空冶炼、大型锻造、拉削榫槽','转子装配'],'直径两米上下的镍基合金锻件，全球能做的万吨级压机没有几台。'),
     part('tcase','透平气缸与持环','Turbine casing & vane carriers','1 段','承压外缸加内层持环。有的机型能主动调节持环温度，让叶尖间隙随工况收放。',['耐热铸钢','大型铸造、机加工','整机总装'],'大型铸件。'),
     part('cooling','冷却空气系统','Cooling air system','几路','从压气机抽来的空气，有的先在机外冷却器里降温，再送进轮盘和叶片内部。',['管道、换热器、阀门','成撬、装配','整机总装'],'有的机型用蒸汽代替空气冷却部分热部件。')]},

   gt_blade:{name:'透平叶片',en:'Turbine blade',scale:'示意模型，第一级动叶，剖开并放大内部通道',view:[.5,.3,.82],
    intro:'一片叶片有小臂那么长，十几公斤重，比飞机发动机里的同类零件大出好几倍。个头一大，单晶就难长，这是重型燃机叶片比航空叶片更晚用上单晶的原因。单晶叶片本身的铸造工艺，在涡扇发动机课题里拆过，这里只看重型燃机不一样的地方。',
    stats:[],
    parts:[
     part('airfoil','叶身','Airfoil','1 片','受燃气冲刷的翼型部分。整片是一个晶粒，或者是一束顺着长度方向排列的柱状晶。',['镍基高温合金母合金，含铼、钽、钨等','真空熔炼、定向凝固或单晶铸造','叶片机加工与涂层'],'叶片越大，铸造合格率越低，这是成本的大头。'),
     part('serpentine','内部冷却通道','Internal cooling passages','几路','叶身里来回拐弯的空腔，冷却空气从叶根进来，在里面绕几趟带走热量。',['陶瓷型芯','型芯压制与烧结、铸造后脱芯','精密铸造'],'通道的形状是靠一根陶瓷芯在铸造时占出来的。型芯做不出来，叶片就设计不出来。'),
     part('filmholes','气膜孔','Film-cooling holes','几百个','叶身表面几百个斜着打的小孔，冷气从孔里出来贴着表面铺成一层膜。',['电极、激光器','电火花或激光打孔','叶片机加工'],'孔打在涂层前还是涂层后、用什么方式打，各家做法不同。'),
     part('tbc','热障涂层','Thermal barrier coating','1 层','叶身最外面零点几毫米厚的一层陶瓷，能让下面的金属凉一百多度。',['氧化钇稳定氧化锆粉末或靶材','等离子喷涂或电子束气相沉积','叶片涂层'],'涂层掉了，叶片很快就烧坏。它的寿命往往决定检修间隔。'),
     part('bondcoat','粘结层','Bond coat','1 层','陶瓷和金属之间的一层金属涂层，既让陶瓷粘得住，也挡住氧往里渗。',['镍钴铬铝钇合金粉末','低压等离子或超音速喷涂','叶片涂层'],'和上面的陶瓷层是一套体系，通常由同一家涂层厂完成。'),
     part('tip','叶尖','Blade tip','1 处','叶片顶端。有的带凹槽，有的带一段围带和相邻叶片搭在一起。',['同叶身','铸造、堆焊修复','叶片修理'],'叶尖磨损是叶片返修最常见的原因。'),
     part('platform','缘板','Platform','1 处','叶身和叶根之间的平台，挡住燃气不往轮盘里灌。',['同叶身','铸造、机加工','叶片机加工'],'缘板也要冷却，裂纹常从这里起。'),
     part('root','枞树形榫头','Fir-tree root','1 处','叶片根部的锯齿形榫头，插进轮盘上对应的槽里。全部离心力都由这几道齿扛着。',['同叶身','成形磨削','叶片机加工'],'磨削精度以微米计。'),
     part('core','陶瓷型芯','Ceramic core','每片 1 根（铸造后溶掉）','铸造时放在模壳里的一根陶瓷件，金属凝固以后用碱液溶掉，留下的空腔就是冷却通道。',['石英或氧化铝陶瓷粉','注射成形、烧结','精密铸造厂'],'重型燃机叶片的型芯又长又薄，烧结时不能变形，本身就是一门生意。')]},

   gt_plant:{parent:'gt_unit',name:'联合循环电站',en:'Combined-cycle power plant',scale:'示意模型，一拖一联合循环机组，通用布置，未按真实尺寸',view:[.6,.4,.75],
    intro:'燃机单独发电，效率四成出头。把它六百度的排气接进一台余热锅炉烧蒸汽，再带一台汽轮机，同样的天然气能多发一半的电，整体效率到六成以上。数据中心和电网要买的，其实是这一整套。',
    stats:[],
    parts:[
     part('gt','燃气轮机','Gas turbine','1 台','整套机组的核心，也是交期最长的一件。',['见整机一层','整机厂总装','电厂'],'订单和排产看的就是这台机器。'),
     part('ggen','燃机发电机','Generator','1 台','和燃机同轴。',['硅钢、铜、绝缘材料','电机制造','电厂'],'成熟产品。'),
     part('hrsg','余热锅炉','Heat-recovery steam generator','1 台','一座几层楼高的换热器，里面是密密的翅片管，用燃机排气把水烧成蒸汽。',['锅炉钢管、翅片管、汽包钢板','管屏焊接、模块组装','电厂'],'技术门槛低于燃机，更多看制造和交付能力。'),
     part('st','汽轮机','Steam turbine','1 台','余热锅炉出来的蒸汽在这里再做一次功。',['转子锻件、叶片','汽轮机制造','电厂'],'成熟产品，燃机厂通常自己也做。'),
     part('condenser','凝汽器与冷却','Condenser & cooling','1 套','把做完功的蒸汽冷凝回水。缺水的地方用空冷岛。',['钛管或不锈钢管、风机','换热器制造','电厂'],'在缺水地区，冷却方式常常决定电站能不能建。'),
     part('stack','烟囱与脱硝','Stack & SCR','1 套','余热锅炉里夹着一层催化剂去掉氮氧化物，然后烟气从烟囱排走。',['催化剂、氨水系统','模块制造','电厂'],'环保许可的硬件部分。'),
     part('gsu','主变压器','Step-up transformer','1 至 2 台','把发电机出来的电升到电网电压。',['取向硅钢、铜线、绝缘油','变压器制造','电网'],'它的交期现在不比燃机短。变压器另有一个课题。'),
     part('fuel','燃气调压站','Fuel gas station','1 套','把管道天然气过滤、加热、调到燃机要的压力；压力不够还要配增压机。',['阀门、过滤器、压缩机','成撬','电厂'],'燃机能不能建，先看气管道通不通得到。'),
     part('inlethouse','进气过滤室','Inlet filter house','1 座','燃机头顶上那个大箱子，里面几百个滤筒，把灰尘和盐雾挡在外面。',['滤材、钢结构','滤筒制造、钢结构装配','电厂'],'消耗件生意，滤筒定期更换。')]}
  };
  LEVELS.gt_unit.parts.push(Object.assign(part('plant','往外看：联合循环电站','Zoom out: combined-cycle plant','系统 · 无实体','燃机很少单干。它后面通常接着余热锅炉和汽轮机，组成一套联合循环机组。',['燃机、余热锅炉、汽轮机、发电机','工程总包与安装调试','电网与数据中心'],'买方排队等的是整套电站，卡脖子的却常常是其中一两件。','gt_plant'),{virtual:true}));
  const ORDER=['gt_unit','gt_turb','gt_blade','gt_comp','gt_comb','gt_plant'];
  const TIMELINE=[];
  TOPICS.gasturbine={id:'gasturbine',name:'重型燃气轮机',en:'Heavy-duty gas turbine',root:'gt_unit',
    main:{gt_unit:'gt_turb',gt_turb:'gt_blade'},
    tl:{oem:'整机厂',order:'订单与产能',supply:'供应链',tech:'技术',policy:'政策与事件'},tlTitle:'排队买燃机的这几年',tlSpan:'',SRC,LEVELS,ORDER,TIMELINE};

  const T=TOPICS.gasturbine;
  const P=(lv,id)=>LEVELS[lv].parts.find(p=>p.id===id);
  T._api={
    src:(id,o)=>{SRC[id]=o;},
    fact:(lv,id,text,s)=>{const p=P(lv,id);p.facts.push([text,s]);[].concat(s).forEach(x=>{if(!p.rep.includes(x))p.rep.push(x);});},
    sup:(lv,id,co,region,role,conf,s)=>{const p=P(lv,id);p.sup.push([co,region,role,conf,s]);s.forEach(x=>{if(!p.rep.includes(x))p.rep.push(x);});},
    stat:(lv,v,label,s)=>LEVELS[lv].stats.push([v,label,s]),
    tl:(d,k,text,s)=>TIMELINE.push([d,k,text,s])
  };
    (function(a){const S=a.src,F=a.fact,U=a.sup,ST=a.stat,TL=a.tl;
  S('g1',{t:'The Next Evolution of the HA Gas Turbine (7HA.03 fact sheet)',p:'GE Vernova',d:'2025-11',u:'https://www.gevernova.com/content/dam/gepower-new/global/en_US/downloads/gas-new-site/products/gas-turbines/7ha.03-takeaway.pdf',k:'官方',sum:'7HA.03 产品资料：60 Hz 单循环净出力 430 MW。'});
  S('g2',{t:'7HA Heavy Duty Gas Turbine fact sheet',p:'GE Vernova',d:'2025-05',u:'https://www.gevernova.com/content/dam/gepower-new/global/en_US/downloads/gas-new-site/products/gas-turbines/7ha-fact-sheet-product-specifications.pdf',k:'官方',sum:'7HA 产品资料：1x1 联合循环净效率 63.9%（LHV）。'});
  S('g3',{t:'9HA Heavy Duty Gas Turbine fact sheet',p:'GE Vernova',d:'2025-11',u:'https://www.gevernova.com/content/dam/gepower-new/global/en_US/downloads/gas-new-site/products/gas-turbines/9ha-fact-sheet-product-specifications.pdf',k:'官方',sum:'9HA 产品资料：2x1 联合循环净出力最高 1,680 MW，净效率最高 64.3%。'});
  S('g4',{t:'Siemens gas turbine portfolio',p:'西门子能源',d:'2025-01',u:'https://assets.new.siemens.com/siemens/assets/api/uuid:ab8578bf-d86f-45d9-a26b-7ac7a274fadd/siemens-gas-turbine-portfolio.pdf',k:'官方',sum:'燃机产品谱：SCC5-9000HL 1x1 净出力 870 MW，单循环 593 MW，联合循环净效率 >63%。'});
  S('g5',{t:'Gas turbines at combined-cycle power plants (Siemens Energy)',p:'西门子能源',d:'2025-01',u:'https://assets.siemens-energy.com/dam/8224a82f-9ed8-475e-b946-b26c0169f8fd/brochure-combined-cycle-technical-Data-250121b-pdf_Original%20file.pdf',k:'官方',sum:'联合循环电站燃机手册：SGT6-9000HL 1x1 毛出力 655 MW、毛效率 >64%。'});
  S('g6',{t:'SGT5-8000H modernization portfolio',p:'西门子能源',d:'2025-01',u:'https://assets.siemens-energy.com/dam/ac07e7a8-6b81-4fe7-810e-b3b500825a6d/CB3-25-0007-GT-EN-01_8000H_PS-pdf_Original%20file.pdf',k:'官方',sum:'SGT5-8000H 资料：单循环 450 MW，1x1 联合循环毛出力 675 MW、效率 62.4%。'});
  S('g7',{t:'Operation Status of 1650°C Class M501JAC Gas Turbine at T-point 2',p:'三菱重工技报',d:'2021',u:'https://www.mhi.com/technology/review/abstract-58-3-20',k:'官方',sum:'1650°C 级 M501JAC 燃机运行情况的技术论文摘要。'});
  S('g8',{t:'M501J/JAC Series | Mitsubishi Power',p:'三菱电力',d:'2025-01',u:'https://power.mhi.com/products/gasturbines/lineup/m501j',k:'官方',sum:'M501J/JAC 系列页面：1 拖 1 664 MW，2 拖 1 1,332 MW，效率 >64.2%。'});
  S('g9',{t:'M701J/JAC Series | Mitsubishi Power',p:'三菱电力',d:'2025-01',u:'https://power.mhi.com/products/gasturbines/lineup/m701j',k:'官方',sum:'M701J/JAC 系列页面：联合循环效率 64% 以上。'});
  S('g10',{t:'GT36 (Ansaldo Energia brochure)',p:'安萨尔多能源',d:'2025-01',u:'https://www.ansaldoenergia.com/fileadmin/Brochure/AnsaldoEnergia-GasTurbine-GT36-20220930.pdf',k:'官方',sum:'GT36 手册：1+1 联合循环 760 MW、净效率 62.6%；2+1 1,525 MW、62.8%。'});
  S('g11',{t:'Gas Turbine Product Line-up | Doosan Enerbility',p:'斗山能源',d:'2025-01',u:'https://www.doosanenerbility.com/en/business/gas_turbine_product',k:'官方',sum:'燃机产品线：DGT6-300H S1 270 MW，S2 380 MW。'});
  S('g12',{t:'GE Vernova Releases Second Quarter 2026 Financial Results',p:'GE Vernova',d:'2026-07-22',u:'https://www.gevernova.com/news/articles/ge-vernova-releases-second-quarter-2026-financial-results',k:'官方',sum:'2026 年二季度财报：燃机在手订单加产能预订由 100 GW 增至 116 GW。'});
  S('g13',{t:'GE Vernova Releases Third Quarter 2026 Financial Results & Announces Agreement to Acquire Trench Group',p:'GE Vernova',d:'2026-10-28',u:'https://www.gevernova.com/news/articles/ge-vernova-releases-third-quarter-2026-financial-results-announces-agreement-acquire',k:'官方',sum:'2026 年三季度财报：燃机在手订单加产能预订由 116 GW 增至 122 GW，全年签约预期至少 130 GW。'});
  S('g14',{t:'GE Vernova reports second quarter 2025 financial results',p:'GE Vernova（SEC）',d:'2025-07-23',u:'https://www.sec.gov/Archives/edgar/data/1996810/000199681025000132/gevpressrelease2q25.htm',k:'官方',sum:'2025 年二季度财报：燃机在手订单加产能预订由 50 GW 增至 55 GW。'});
  S('g15',{t:'GE Vernova announces more than $160 million investment in Greenville facility',p:'GE Vernova',d:'2025-01-29',u:'https://www.gevernova.com/news/press-releases/ge-vernova-announces-more-160-million-investment-greenville-facility',k:'官方',sum:'向格林维尔重型燃机工厂投资逾 1.6 亿美元，新增 650 多个岗位。'});
  S('g16',{t:'Siemens Energy Closes Record Fiscal 2026 With €164 Billion Backlog as Gas Services Orders Climb 46%',p:'Turbomachinery International',d:'2026-11-13',u:'https://www.turbomachinerymag.com/view/siemens-energy-fy2026-record-backlog-164-billion-gas-services-orders',k:'媒体',sum:'西门子能源 2026 财年：燃气服务在手订单 740 亿欧元，燃机总承诺 104 GW。'});
  S('g17',{t:'Analyst Call Q4 FY26 (Siemens Energy)',p:'西门子能源',d:'2026-11-11',u:'https://assets.siemens-energy.com/dam/991522b0-f8bd-4c08-bc2a-b4ff00538589/2026-11-11_Q4_Analyst_presentation_final_-pdf_Original%20file.pdf',k:'官方',sum:'2026 财年四季度分析师材料：FY25–30 工厂网络投资约 40 亿欧元。'});
  S('g18',{t:'Siemens Energy lifts global gas turbine outlook on data center demand',p:'S&P Global',d:'2026-06-30',u:'https://www.spglobal.com/energy/en/news-research/latest-news/electric-power/063026-siemens-energy-lifts-global-gas-turbine-outlook-on-data-center-demand',k:'媒体',sum:'西门子能源燃机产能订到 2028 财年，2029、2030 年档期快速填满。'});
  S('g19',{t:'Mitsubishi Power Announces $490 Million Investment in Savannah Facility',p:'三菱电力',d:'2026-10-23',u:'https://power.mhi.com/regions/amer/news/261022',k:'官方',sum:'投资 4.9 亿美元扩建萨凡纳机械工厂，新增 45 万平方英尺、220 多个岗位。'});
  S('g20',{t:'Electric generators plan more natural gas-fired capacity after few additions in 2024',p:'美国能源信息署 EIA',d:'2025-06-11',u:'https://www.eia.gov/todayinenergy/detail.php?id=65464',k:'机构',sum:'2026 年计划投运的 3.3 GW 天然气联合循环中，过半已在建。'});
  S('g21',{t:'Engine No. 1, Chevron and GE Vernova to power U.S. data centers',p:'雪佛龙',d:'2025-01-28',u:'https://www.chevron.com/newsroom/2025/q1/power-solutions-for-us-data-centers',k:'官方',sum:'Engine No. 1、雪佛龙与 GE Vernova 合作，为数据中心建燃气电站，锁定 7 台 7HA，最高 4 GW。'});
  S('g22',{t:'First turbine delivery completed at largest natural gas plant under construction in the U.S.',p:'Power Engineering',d:'2026-11-18',u:'https://www.power-eng.com/gas/turbines/first-turbine-delivery-completed-at-largest-natural-gas-plant-under-construction-in-the-u-s/',k:'媒体',sum:'Homer City 园区 7 台 7HA.02，最高 4.4 GW，首批机组已交付。'});
  S('g23',{t:'LM2500XPRESS Powering Crusoe AI Data Centers | GE Vernova',p:'GE Vernova',d:'2025-10',u:'https://www.gevernova.com/gas-power/resources/case-studies/crusoe-ai-data-centers-lm2500xpress',k:'官方',sum:'Crusoe 订购 29 台 LM2500XPRESS，合计近 1 GW。'});
  S('g24',{t:'Doosan Enerbility Secures First Overseas Export of Gas Turbine to U.S. Market',p:'斗山能源',d:'2025-10-13',u:'https://www.doosanenerbility.com/en/about/news_board_view?id=21000756&page=2&pageSize=9',k:'官方',sum:'首次海外出口：与美国大型科技公司签 2 台 380 MW 燃机合同。'});
  S('g25',{t:'Doosan Enerbility Signs Supplier Contract with U.S. Company for Seven Gas Turbines',p:'斗山集团',d:'2026-03-06',u:'https://www.doosan.com/en/media-center/press-release_view?id=20172774',k:'官方',sum:'再签 7 台燃机及发电机，对美累计 12 台，2029 年 5 月起交付。'});
  S('g26',{t:'Doosan Enerbility’s Newly Developed Gas Turbine Shipped Out to SpaceXAI',p:'斗山能源',d:'2026-10-06',u:'https://www.doosanenerbility.com/en/about/news_board_view?id=21000829&page=0&pageSize=9',k:'官方',sum:'为美国 SpaceXAI 制造的 380 MW 燃机（DGT6-300H S2）在昌原发运。'});
  S('g27',{t:'Data centers’ AI boom spurs new natural gas power plans in the US Southeast',p:'S&P Global',d:'2026-08-07',u:'https://www.spglobal.com/energy/en/news-research/latest-news/electric-power/080726-data-centers-ai-boom-spurs-new-natural-gas-power-plans-in-the-us-southeast',k:'媒体',sum:'为 Meta 数据中心，Entergy 拟建 7 座燃气电厂，合计 5.2 GW。'});
  S('g28',{t:'Energy supply for AI',p:'国际能源署 IEA',d:'2025-04',u:'https://www.iea.org/reports/energy-and-ai/energy-supply-for-ai',k:'机构',sum:'天然气供应美国数据中心 40% 以上电力；到 2030 年新增逾 130 TWh。'});
  S('g29',{t:'Howmet Aerospace Technology & Markets Day 2026',p:'Howmet Aerospace',d:'2026-03-10',u:'https://www.howmet.com/wp-content/uploads/sites/3/2026/03/Howmet-Aerospace-Technology-and-Markets-Day-2026.pdf',k:'官方',sum:'2026 投资者日材料：自称全球最大燃机叶片制造商，燃机营收约 10 亿美元，3–5 年内到 20 亿美元以上。'});
  S('g30',{t:'2026 Howmet Aerospace Shareholder Letter (2025 Annual Report)',p:'Howmet Aerospace',d:'2026-04-06',u:'https://www.howmet.com/wp-content/uploads/sites/3/2026/04/2025-HWM-Annual-Report_FINAL.pdf',k:'官方',sum:'2025 年报致股东信：资本支出创纪录 4.53 亿美元，约七成投向发动机产品板块；燃机营收全年增 25%。'});
  S('g31',{t:'Howmet Aerospace Inc. Form 10-K FY2024',p:'Howmet Aerospace（SEC 10-K）',d:'2025-02',u:'https://www.sec.gov/Archives/edgar/data/4281/000000428125000011/hwm-20241231.htm',k:'官方',sum:'2024 年报：为飞机发动机和工业燃机生产叶片与无缝环件；工业燃机约占工业及其他市场的 45%。'});
  S('g32',{t:'Precision Castparts Corp. | About',p:'Precision Castparts',d:'2025-01',u:'https://www.precast.com/about/',k:'官方',sum:'公司介绍：工业燃机叶片铸件的领先生产商。'});
  S('g33',{t:'Advanced Core & Wax Technologies for Castings | CPP',p:'Consolidated Precision Products',d:'2024-06',u:'https://www.cppcorp.com/core-wax-technologies',k:'官方',sum:'型芯与蜡模技术页：2019 年收购 Poly6，2024 年收购 AirPower Dynamics。'});
  S('g34',{t:'Precision Castings for Industrial Gas Turbines | CPP',p:'Consolidated Precision Products',d:'2025-01',u:'https://www.cppcorp.com/industries/industrial-gas-turbines',k:'官方',sum:'工业燃机铸件页：部分叶片长度超过四英尺，可做业内最大一批定向凝固叶片和导叶。'});
  S('g35',{t:'Precision casting firm signs contract worth over $1 billion for industrial gas turbine parts',p:'ASM International',d:'2023-09-08',u:'https://www.asminternational.org/precision-casting-firm-signs-contract-worth-over-1billion-for-industrial-gas-turbine-parts/',k:'媒体',sum:'Doncasters 与西门子能源签署预计价值逾 10 亿美元的精密铸件合同。'});
  S('g36',{t:'Doncasters Group - Investor Relations',p:'Doncasters',d:'2026-06',u:'https://ir.doncasters.com/overview/default.aspx',k:'官方',sum:'投资者关系页：投入逾 1.7 亿美元资本开支扩产。'});
  S('g37',{t:'Saarschmiede GmbH Freiformschmiede named Partner of the Year by Mitsubishi Heavy Industries, LTD.',p:'Saarstahl',d:'2024-03-25',u:'https://en.saarstahl.com/news/press-releases/saarschmiede-gmbh-freiformschmiede-named-partner-of-the-year-by-mitsubishi-heavy-industries-ltd/?id=14656',k:'官方',sum:'Saarschmiede 获三菱重工年度合作伙伴，2022 年签燃机锻件框架协议。'});
  S('g38',{t:'万泽实业股份有限公司2024年年度报告摘要',p:'万泽股份（巨潮资讯）',d:'2025-03-05',u:'http://static.cninfo.com.cn/finalpage/2025-03-07/1222733481.PDF',k:'官方',sum:'2024 年年报摘要：自研镍基母合金试制出等轴、定向和单晶涡轮叶片，部分产品批产。'});
  S('g39',{t:'YSZ Thermal Barrier Coating Solutions Using Cascaded Arc Gun Technology - A Study',p:'欧瑞康美科',d:'2024-09',u:'https://www.oerlikon.com/metco/en/products-services/materials/thermal-barrier-coatings-tbcs/ysz-thermal-barrier-coating-solutions-using-cascaded-arc-gun-technology/',k:'官方',sum:'技术文章：Amdry 995C 粘结层配 YSZ 面层，比较悬浮液等离子喷涂与 PS-PVD 的柱状结构。'});
  S('g40',{t:'Siemens and E.ON reach milestone with 3D-printed burner for SGT-700 gas turbine',p:'西门子',d:'2018-09-19',u:'https://press.siemens.com/global/en/pressrelease/siemens-and-eon-reach-milestone-3d-printed-burner-sgt-700-gas-turbine',k:'官方',sum:'与 E.ON 的里程碑：SGT-700 燃烧器头部一体打印，原来要 13 个零件、18 道焊缝。'});
  S('g41',{t:'GE Vernova Advances Hydrogen Capabilities for Aeroderivative Gas Turbines with New Milestones',p:'GE Vernova',d:'2026-11-10',u:'https://www.gevernova.com/news/press-releases/ge-vernova-advances-hydrogen-capabilities-aeroderivative-gas-turbines-new-milestones',k:'官方',sum:'7HA、9HA 用标准 DLN2.6e 燃烧系统可烧最高 50%（体积）氢气。'});
  S('g42',{t:'In a world’s first, SGT-400 powered CHP plant demonstrates viability of on-site integrated power-to-H2-to-power concept',p:'Gas Turbine World（西门子能源转载）',d:'2024-03',u:'https://assets.siemens-energy.com/dam/6852a745-ba3a-4d52-933d-b19400657d20/HYFLEXPOWER-Article-from-GTW-pdf_Original%20file.pdf',k:'媒体',sum:'HYFLEXPOWER：SGT-400 以 100% 氢运行，NOx 始终低于 25 ppm。'});
  S('g43',{t:'Ground broken on test site for cutting edge 100% hydrogen fired turbines',p:'SSE',d:'2025-10-03',u:'https://www.sse.com/news-and-views/2025/10/ground-broken-on-test-site-for-cutting-edge-100-hydrogen-fired-turbines/',k:'官方',sum:'Mission H2 Power 试验台开工，为 SGT5-9000HL 开发可烧 100% 氢的燃烧系统。'});
  S('g44',{t:'Mitsubishi Power Successfully Operates an Advanced Class Gas Turbine with 30% Hydrogen Fuel Co-Firing at Grid-Connected T-Point 2',p:'三菱重工',d:'2023-11-30',u:'https://www.mhi.com/news/23113001.html',k:'官方',sum:'高砂 T-Point 2 用 M501JAC 完成 30% 掺氢运行。'});
  S('g45',{t:'Mitsubishi Power delivers Hydrogen-Ready Gas Turbines to "IPP Renewed" Project in Utah',p:'三菱电力',d:'2023-07-28',u:'https://power.mhi.com/regions/amer/news/20230727.html',k:'官方',sum:'IPP 项目两台 M501JAC，净出力 840 MW，2025 年投运时掺氢 30%，2045 年目标 100%。'});
  S('g46',{t:'GT36 gas turbine brochure (Operation excellence based on well proven technology)',p:'安萨尔多能源',d:'2024-05',u:'https://www.ansaldoenergia.com/fileadmin/Brochure/01/GT36.pdf',k:'官方',sum:'GT36 手册：70% 氢气混合已获准运行，不降出力。'});
  S('g47',{t:'GT36 sequential combustion technology achieves 100% hydrogen',p:'安萨尔多能源',d:'2024-02-13',u:'https://www.ansaldoenergia.com/about-us/media-center/power-generation-news-insights/detail-news/gt36-sequential-combustion-technology-achieves-100-hydrogen',k:'官方',sum:'FLEX4H2 项目：GT36 顺序燃烧在高压试验中实现 0 到 100% 氢灵活运行。'});
  S('g48',{t:'中国自研F级重型燃气轮机首次成套出口',p:'新华社',d:'2026-08-28',u:'https://www.xinhuanet.com/20260828/30db448efc0d4e4880317485e39e75bc/c.html',k:'媒体',sum:'东方电气 G50 从德阳发运哈萨克斯坦，中国自研 F 级重燃首次成套出口。'});
  S('g49',{t:'我国自主重型燃机按下应用“启动键”',p:'中国能源报（人民网）',d:'2026-08-24',u:'http://paper.people.com.cn/zgnyb/pc/content/202608/24/content_30177378.html',k:'媒体',sum:'中国重燃 300 MW 级 F 级重燃：样机下线、试验、广东核准首台套示范电站。'});
  S('g50',{t:'我国自主研制的300兆瓦级F级重型燃气轮机在上海点火成功',p:'新华网',d:'2024-10-07',u:'http://www.news.cn/info/20241007/1be9f6a835bf4815b20db4ffc98a5c6e/c.html',k:'媒体',sum:'300 MW 级 F 级重燃在上海临港首次点火成功。'});
  S('g51',{t:'哈电股份与中国重燃签署合资合作框架协议',p:'哈电集团',d:'2026-11-24',u:'https://www.harbin-electric.com/info/1381/249561.htm',k:'官方',sum:'哈电股份与中国重燃签署合资合作框架协议。'});
  S('g52',{t:'John Cockerill has been awarded 2 contracts for 2 new Heat Recovery Steam Generators in Poland',p:'John Cockerill',d:'2026-02-25',u:'https://johncockerill.com/en/press-and-news/news/hrsgs-poland-siemens-grudziadz-gdansk-energa-orlen/',k:'官方',sum:'获西门子能源两份合同，为波兰两座联合循环电站供应 SGT5-4000F 配套余热锅炉。'});
  S('g53',{t:'New HRSG Contract for a New Combined Cycle Power Plant in Greece',p:'John Cockerill',d:'2026-06-25',u:'https://johncockerill.com/en/press-and-news/news/new-hrsg-contract-for-a-new-combined-cycle-power-plant-in-greece/',k:'官方',sum:'为安萨尔多能源的希腊 Ptolemais 项目供余热锅炉，是给安萨尔多的第五台。'});
  S('g54',{t:'John Cockerill Achieves Certification for H2-Ready Heat Recovery Steam Generators',p:'John Cockerill',d:'2025-01-10',u:'https://johncockerill.com/wp-content/uploads/2025/01/202501-john-cockerill-awarded-certification-for-its-h2-ready-hrsgs.pdf',k:'官方',sum:'余热锅炉获 TÜV SÜD 氢能就绪概念认证，可用于最高 100% 氢。'});
  S('g55',{t:'STF-A650, STF-D600 & STF-D650 Steam Turbines | GE Vernova',p:'GE Vernova',d:'2025-01',u:'https://www.gevernova.com/gas-power/products/steam-turbines/600-series',k:'官方',sum:'STF-A650 85–300 MW、STF-D650 150–700 MW 再热汽轮机。'});
  S('g56',{t:'Power Plant Generators | GE Vernova',p:'GE Vernova',d:'2025-01',u:'https://www.gevernova.com/gas-power/products/generators',k:'官方',sum:'电站发电机规格：H65 450/558 MVA，H84 625/712 MVA。'});
  S('g57',{t:'Utility Steam Turbines from 90 to 1,900 MW',p:'西门子能源',d:'2021',u:'https://assets.siemens-energy.com/dam/20f41cb5-7b3f-406a-80f5-b036011ba111/SE-Brochure-Utility-Steam-Turbines-220112-pdf_Original%20file.pdf',k:'官方',sum:'汽轮机手册：SST-5000 联合循环净效率可超过 64%。'});
  S('g58',{t:'Hitachi Energy breaks ground on the nation’s largest facility for the production of large power transformers in South Boston, Virginia',p:'Hitachi Energy',d:'2026-06-29',u:'https://www.hitachienergy.com/news-and-events/press-releases/2026/06/hitachi-energy-breaks-ground-on-the-nation-s-largest-facility-for-the-production-of-large-power-transformers-in-south-boston-virginia',k:'官方',sum:'在弗吉尼亚州 South Boston 动工 4.57 亿美元大型电力变压器厂，825 个岗位。'});
  S('g59',{t:'Turbomachinery filters | Camfil',p:'Camfil',d:'2025-01',u:'https://www.camfil.com/en/products/turbomachinery-filters',k:'官方',sum:'燃机进气过滤器：E10 至 H13 级 V 形滤芯。'});
  ST('gt_unit','64.3%','9HA.02 二拖一联合循环净效率上限（GE Vernova 自述）','g3');
  ST('gt_unit','1650°C 级','三菱 JAC 系列燃机的温度等级（三菱技报自述）','g7');
  ST('gt_unit','122 GW','GE Vernova 燃机在手订单加产能预订，2026 年三季度末','g13');
  ST('gt_unit','104 GW','西门子能源燃机总承诺，2026 财年末','g16');
  F('gt_unit','turb','GE Vernova 自述：7HA.03（60 Hz）单循环净出力 430 MW。','g1');
  F('gt_unit','turb','三菱重工把 M501JAC 称为 1650°C 级燃机，即以透平进口温度划代。','g7');
  F('gt_unit','turb','斗山能源产品线（自述）：DGT6-300H S1 单循环 270 MW，S2 型 380 MW。','g11');
  F('gt_unit','rotor','德国锻造厂 Saarschmiede 2022 年与三菱重工签了燃机锻件框架协议，为其供应燃机转子部件，2024 年 3 月获评三菱重工年度合作伙伴。','g37');
  U('gt_unit','rotor','Saarschmiede','德国','燃机转子锻件，三菱重工框架协议供应商','A',['g37']);
  F('gt_plant','gt','GE Vernova 自述：7HA 一拖一联合循环净效率 63.9%（LHV）；9HA 二拖一联合循环净出力最高 1,680 MW，净效率最高 64.3%。',['g2','g3']);
  F('gt_plant','gt','西门子能源自述：SCC5-9000HL 一拖一净出力 870 MW、净效率 63% 以上，单循环 593 MW；60 Hz 的 SGT6-9000HL 一拖一毛出力 655 MW、毛效率 64% 以上。',['g4','g5']);
  F('gt_plant','gt','三菱电力自述：M501JAC 一拖一 664 MW、二拖一 1,332 MW，效率 64.2% 以上；50 Hz 的 M701JAC 联合循环效率 64% 以上。',['g8','g9']);
  F('gt_plant','gt','安萨尔多能源自述：GT36 一拖一联合循环净出力 760 MW、净效率 62.6%，二拖一 1,525 MW、62.8%。','g10');
  F('gt_plant','gt','2025 年 1 月，Engine No. 1、雪佛龙和 GE Vernova 宣布合作为美国数据中心建燃气电站，通过产能预订锁定 7 台美国造 7HA，最高约 4 GW。','g21');
  F('gt_plant','gt','宾夕法尼亚州 Homer City 园区由退役煤电改为燃气电站，用 7 台 GE Vernova 7HA.02，最高 4.4 GW；2026 年 11 月报道首批机组已运抵。','g22');
  F('gt_plant','gt','斗山能源 2025 年 10 月与一家美国大型科技公司签下 2 台 380 MW 燃机，是它的首次海外出口；2026 年 3 月再签 7 台，对美累计 12 台，2029 年 5 月起每月交一台。',['g24','g25']);
  F('gt_plant','gt','2026 年 10 月，斗山能源为美国 SpaceXAI 造的一台 380 MW 燃机（DGT6-300H S2）在昌原发运。','g26');
  F('gt_plant','gt','为 Meta 在路易斯安那州的数据中心，Entergy 计划新建 7 座燃气电厂，合计 5.2 GW，尚待州监管批准。','g27');
  F('gt_plant','gt','美国能源信息署：开发商预计 2026 年投运的 3.3 GW 天然气联合循环中，一半以上已在建。','g20');
  F('gt_plant','gt','航改型小燃机也在进数据中心：Crusoe 订了 29 台 GE Vernova LM2500XPRESS，合计近 1 GW。','g23');
  F('gt_plant','fuel','国际能源署：天然气目前供应美国数据中心 40% 以上的电，到 2030 年新增逾 130 TWh 年发电量（预测）。','g28');
  F('gt_plant','fuel','三菱电力为犹他州 IPP 项目供两台 M501JAC，净出力 840 MW，投运时掺氢 30%，目标 2045 年 100% 氢。','g45');
  F('gt_plant','hrsg','2026 年 2 月，西门子能源把波兰两座联合循环电站的余热锅炉交给比利时 John Cockerill，配 SGT5-4000F，三压再热直流（Benson）型。','g52');
  F('gt_plant','hrsg','2026 年 6 月，John Cockerill 为安萨尔多能源的希腊 Ptolemais 煤改气项目供余热锅炉，是它给安萨尔多的第五台。','g53');
  F('gt_plant','hrsg','John Cockerill 的汽包式和直流式余热锅炉 2025 年 1 月获 TÜV SÜD 氢能就绪概念认证，按最高 100% 氢设计（自述）。','g54');
  F('gt_plant','st','GE Vernova 自述：STF-A650 再热汽轮机 85–300 MW，STF-D650 150–700 MW，用于 50/60 Hz 联合循环。','g55');
  F('gt_plant','st','西门子能源自述：SST-5000 汽轮机用于联合循环，电站净效率可超过 64%。','g57');
  F('gt_plant','ggen','GE Vernova 电站发电机规格：H65 为 450/558 MVA，H84 为 625/712 MVA（50/60 Hz）。','g56');
  F('gt_plant','gsu','2026 年 6 月，Hitachi Energy 在弗吉尼亚州 South Boston 动工建大型电力变压器厂，投资 4.57 亿美元、约 825 个岗位。','g58');
  F('gt_plant','inlethouse','Camfil 的燃机进气过滤器有 E10 到 H13 级（EPA/HEPA）V 形滤芯（自述）。','g59');
  U('gt_plant','gt','GE Vernova','美国','重型燃机整机（7HA、9HA）','A',['g2','g3','g12']);
  U('gt_plant','gt','西门子能源','德国','重型燃机整机（9000HL、8000H）','A',['g4','g16']);
  U('gt_plant','gt','三菱重工 / 三菱电力','日本','重型燃机整机（JAC 系列）','A',['g8','g19']);
  U('gt_plant','gt','安萨尔多能源','意大利','重型燃机整机（GT36）','A',['g10']);
  U('gt_plant','gt','斗山能源','韩国','重型燃机整机（DGT6-300H）','A',['g11','g25']);
  U('gt_plant','gt','东方电气','中国','F 级 50 MW 重燃 G50','B',['g48']);
  U('gt_plant','gt','中国重燃（国家电投）/ 上海电气','中国','300 MW 级 F 级重燃研制与总装','B',['g49']);
  U('gt_plant','hrsg','John Cockerill','比利时','余热锅炉','A',['g52','g53']);
  U('gt_plant','st','GE Vernova','美国','联合循环汽轮机','A',['g55']);
  U('gt_plant','st','西门子能源','德国','联合循环汽轮机','A',['g57']);
  U('gt_plant','ggen','GE Vernova','美国','电站发电机','A',['g56']);
  U('gt_plant','gsu','Hitachi Energy','瑞士 / 美国','大型电力变压器','A',['g58']);
  U('gt_plant','inlethouse','Camfil','瑞典','燃机进气过滤器','A',['g59']);
  F('gt_turb','blade1','Howmet 2025 年资本支出创纪录的 4.53 亿美元，约七成投向发动机产品板块；当年燃机营收增长 25%。','g30');
  F('gt_turb','blade1','Precision Castparts 自称工业燃机叶片铸件的领先生产商。','g32');
  F('gt_turb','blade1','Doncasters 称正投入逾 1.7 亿美元资本开支扩大产能。','g36');
  F('gt_turb','vane1','2023 年 9 月，英国 Doncasters 与西门子能源签署多年期精密铸件合同，预计价值逾 10 亿美元，由其英国和德国工厂供货。','g35');
  U('gt_turb','blade1','Howmet Aerospace','美国','燃机叶片精密铸造','A',['g29','g30']);
  U('gt_turb','blade1','Precision Castparts','美国','工业燃机叶片铸件','A',['g32']);
  U('gt_turb','blade1','Doncasters','英国','工业燃机精密铸件','A',['g36']);
  U('gt_turb','vane1','Doncasters','英国','向西门子能源供精密铸件','B',['g35']);
  F('gt_blade','airfoil','Howmet 自称全球最大的燃机叶片制造商：燃机营收 2025 年约 10 亿美元，预计 3 到 5 年内超过 20 亿美元（公司预测）。','g29');
  F('gt_blade','airfoil','Howmet 2024 年报：工业燃机约占其工业及其他市场营收的 45%。','g31');
  F('gt_blade','airfoil','CPP 自述：部分工业燃机叶片长度超过四英尺，能铸业内最大一批定向凝固叶片和导叶。','g34');
  F('gt_blade','airfoil','万泽股份 2024 年报：用自研镍基母合金试制出等轴、定向和单晶涡轮叶片，部分产品已批量生产，用于航空发动机和燃气轮机等。','g38');
  F('gt_blade','core','CPP 2019 年收购陶瓷型芯打印公司 Poly6，2024 年收购蜡模厂 AirPower Dynamics。','g33');
  F('gt_blade','tbc','欧瑞康美科的技术文章用 Amdry 995C 粘结层配不同的氧化钇稳定氧化锆面层，比较悬浮液等离子喷涂和 PS-PVD 做出的柱状涂层。','g39');
  U('gt_blade','airfoil','Howmet Aerospace','美国','燃机叶片','A',['g29']);
  U('gt_blade','airfoil','Consolidated Precision Products','美国','大型定向凝固叶片与导叶铸造','A',['g34']);
  U('gt_blade','airfoil','万泽股份','中国','高温合金母合金与涡轮叶片','A',['g38']);
  U('gt_blade','core','Consolidated Precision Products','美国','陶瓷型芯（收购 Poly6）与蜡模','A',['g33']);
  U('gt_blade','tbc','欧瑞康美科','瑞士','热喷涂粉末与涂层工艺','A',['g39']);
  F('gt_comb','nozzle','西门子 2018 年与 E.ON 在 SGT-700 上用了一体打印的燃烧器头部；原来要 13 个零件、18 道焊缝。','g40');
  F('gt_comb','nozzle','GE Vernova：7HA、9HA 用标准 DLN2.6e 燃烧系统，可烧最高 50%（体积）氢气，下一步要验证 100% 氢。','g41');
  F('gt_comb','nozzle','2023 年 11 月，三菱重工在高砂 T-Point 2 用 1650°C 级 M501JAC 完成 30% 掺氢运行。','g44');
  F('gt_comb','nozzle','法国 HYFLEXPOWER 示范：一台 10 MW 的 SGT-400 以 100% 氢运行，各试验工况下 NOx 都低于 25 ppm。','g42');
  F('gt_comb','nozzle','2025 年 10 月，SSE、Equinor 与西门子能源的 Mission H2 Power 试验台开工，要为 SGT5-9000HL 开发可烧 100% 氢的燃烧系统。','g43');
  F('gt_comb','liner','安萨尔多能源称 GT36 的顺序燃烧已获准在天然气中掺 70% 氢运行，不降出力；2024 年 2 月在科隆的高压试验里做到 0 到 100% 氢灵活运行。',['g46','g47']);
  TL('2023-09-08','supply','Doncasters 与西门子能源签下预计逾 10 亿美元的燃机精密铸件合同。','g35');
  TL('2023-11-30','tech','三菱重工在高砂用 M501JAC 完成 30% 掺氢运行。','g44');
  TL('2024-02-13','tech','安萨尔多 GT36 燃烧系统在高压试验中实现 0 到 100% 氢运行。','g47');
  TL('2024-02-28','oem','中国首台自主 300 MW 级 F 级重燃样机在上海临港总装下线。','g49');
  TL('2024-10-07','oem','300 MW 级 F 级重燃首次点火成功。','g50');
  TL('2025-01-28','order','雪佛龙、Engine No. 1 与 GE Vernova 为数据中心锁定 7 台 7HA。','g21');
  TL('2025-01-29','order','GE Vernova 宣布向格林维尔燃机工厂投资逾 1.6 亿美元。','g15');
  TL('2025-07-23','order','GE Vernova 燃机在手订单加产能预订升至 55 GW。','g14');
  TL('2025-10-13','order','斗山能源与美国大型科技公司签 2 台 380 MW 燃机，首次海外出口。','g24');
  TL('2026-03-06','order','斗山能源对美燃机累计订单增至 12 台，2029 年 5 月起交付。','g25');
  TL('2026-06-29','supply','Hitachi Energy 在弗吉尼亚州动工建 4.57 亿美元大型变压器厂。','g58');
  TL('2026-06-30','order','西门子能源燃机产能已订到 2028 财年。','g18');
  TL('2026-07-22','order','GE Vernova 燃机在手订单加产能预订由 100 GW 增至 116 GW。','g12');
  TL('2026-08-24','policy','广东核准国产 300 MW 级 F 级重燃首台套示范电站；样机已通过 168 小时满负荷试运行。','g49');
  TL('2026-08-28','oem','东方电气 G50 发运哈萨克斯坦，国产 F 级重燃首次成套出口。','g48');
  TL('2026-10-06','order','斗山能源为 SpaceXAI 造的 380 MW 燃机发运。','g26');
  TL('2026-10-23','supply','三菱电力投资 4.9 亿美元扩建美国萨凡纳燃机工厂。','g19');
  TL('2026-10-28','order','GE Vernova 燃机在手订单加产能预订达 122 GW。','g13');
  TL('2026-11-11','supply','西门子能源披露 FY25–30 工厂网络投资约 40 亿欧元，燃机、变压器和 GIS 产能合计提升五成以上。','g17');
  TL('2026-11-13','order','西门子能源 2026 财年燃机总承诺 104 GW。','g16');
  TL('2026-11-24','oem','中国重燃与哈电股份签署合资合作框架协议。','g51');
  S('g60',{t:'7HA.03 takeaway (GE Vernova)',p:'GE Vernova',d:'2024-01',u:'https://www.gevernova.com/content/dam/gepower-new/global/en_US/downloads/gas-new-site/products/gas-turbines/7ha.03-takeaway.pdf',k:'官方',sum:'7HA.03 资料：14 级压气机，增大进气流量以提高额定与高温天出力。'});
  S('g61',{t:'Development of 1600°C-Class High-efficiency Gas Turbine for Power Generation Applying J-Type Technology (MHI Technical Review Vol.50 No.3)',p:'三菱重工技报',d:'2013-09',u:'https://www.mhi.com/technology/review/sites/g/files/jwhtju2326/files/tr/pdf/e503/e503001.pdf',k:'官方',sum:'M501J：15 级轴流压气机、压比 23，进口导叶和前 3 级静叶可调以抑制旋转失速。'});
  S('g62',{t:'New technology favors fewer but larger and more efficient compression stations (Gas Turbine World)',p:'西门子能源',d:'2020 Summer',u:'https://assets.siemens-energy.com/dam/743d7f78-b1d3-4cdd-ac99-b06d01790fba/GTW-Summer2020-NewTechnology-Siemens-article-pdf_Original%20file.pdf',k:'官方',sum:'SGT-750：13 级压气机，压比 24:1。'});
  S('g63',{t:'State-of-the-art screw set for Wuxi Turbine Blade',p:'SMS group',d:'2024-05',u:'https://www.sms-group.com/insights/all-insights/state-of-the-art-screw-set-for-wuxi-turbine-blade',k:'官方',sum:'2024 年 5 月为无锡透平叶片 35,500 吨 SPKA22400 螺旋压力机交付 82 吨六头螺杆。'});
  S('g64',{t:'无锡航亚科技股份有限公司2026年半年度报告',p:'航亚科技（巨潮资讯）',d:'2026',u:'http://static.cninfo.com.cn/finalpage/2026-08-18/1225477144.PDF',k:'官方',sum:'2026 年半年报：已成为 GE、中国航发燃机、龙江广瀚、管网集团等燃机公司的供应商。'});
  S('g65',{t:'Driving precision: SMS group’s screw technology for Wuxi Turbine Blade',p:'SMS group',d:'2024-11',u:'https://www.sms-group.com/insights/all-insights/driving-precision-sms-groups-screw-technology-for-wuxi-turbine-blade',k:'官方',sum:'2024 年 11 月为无锡透平叶片 SPKA11200 压力机交付 26.5 吨螺杆与 12.5 吨螺母（2023 年 3 月下单）。'});
  S('g66',{t:'无锡航亚科技股份有限公司2025年年度报告摘要',p:'航亚科技（巨潮资讯）',d:'2026',u:'http://static.cninfo.com.cn/finalpage/2026-04-17/1225111167.PDF',k:'官方',sum:'2025 年年报摘要：静叶起导流、分气、使空气达到燃烧所需压缩比的作用。'});
  S('g67',{t:'GAS TURBINES IN SIMPLE CYCLE & COMBINED CYCLE APPLICATIONS',p:'美国能源部 DOE',d:'2022-01',u:'https://netl.doe.gov/sites/default/files/gas-turbine-handbook/1-1.pdf',k:'机构',sum:'燃机原理资料：透平热端的冷却空气从压气机各级抽出。'});
  S('g68',{t:'SERVICE: Solutions for Future-Proofing of Assets (Ansaldo Energia Customer Day)',p:'安萨尔多能源',d:'2023-10-04',u:'https://www.ansaldoenergia.com/fileadmin/2023/Ansaldo_Energia_Service_Tech.pdf',k:'官方',sum:'AE94.3A CMF++ 升级：新压气机轮盘 CD1–CD5 与新机匣 CVC1。'});
  S('g69',{t:'Fuel Nozzle End Cover Insert Life Extension | MD&A Turbines',p:'MD&A',d:'2023-02-27',u:'https://www.mdaturbines.com/resources/fuel-nozzle-end-cover-insert-life-extension/',k:'官方',sum:'端盖燃料嵌件延寿修复：寿命由 OEM 标称 48,000 小时提到 125,000 小时以上（自述）。'});
  S('g70',{t:'Liner, flow sleeve and gas turbine combustor each having cooling sleeve (EP 2 896 885 B1)',p:'欧洲专利局 EPO',d:'2019-03-20',u:'https://data.epo.org/publication-server/rest/v1.0/publication-dates/20190320/patents/EP2896885NWB1/document.pdf',k:'机构',sum:'燃烧室专利：导流衬套上开冷却孔，射流垂直冲击火焰筒。'});
  S('g71',{t:'Presentations by Shuman, Tucker get meeting moving on a fast track (CCJ, Frame 6 Users Group 2012)',p:'Combined Cycle Journal',d:'2023-01',u:'https://www.ccj-online.com/3q-2012/frame-6-users-group/',k:'媒体',sum:'用户会议案例：端盖螺栓失效飞出，压差使火焰筒与导流衬套塌陷。'});
  S('g72',{t:'Full-load, full-scale testing is key to reliability (Modern Power Systems)',p:'Modern Power Systems',d:'2001-04-20',u:'https://www.modernpowersystems.com/analysis/full-load-full-scale-testing-is-key-to-reliability/',k:'媒体',sum:'三菱 F/G/H 级：MGA1400 用于 1–3 级动叶，MGA2400 用于 1–4 级静叶。'});
  S('g73',{t:'Tutorial on Modern Gas Turbines: Air-compressor, Combustion, Turbine, Control, Monitoring and Performance Curves',p:'Turbomachinery International',d:'2011-11-08',u:'https://www.turbomachinerymag.com/view/tutorial-on-modern-gas-turbines-air-compressor-combustion-turbine-control-monitoring-and-performance-curves',k:'媒体',sum:'燃机教程：重型燃机叶片展弦比低、多不带冠，冶金进步省去了叶身中部凸台和拉筋。'});
  S('g74',{t:'V Series Parts - Gas Turbine Components & Repairs | MD&A',p:'MD&A',d:'2024-12-18',u:'https://www.mdaturbines.com/parts/gas-turbine/v-class-parts-solutions/',k:'官方',sum:'V 系列部件：1 级护环段 IN-738，2–4 级静叶与 3–4 级动叶 René 80，1 级静叶 Mar-M-509 钴基。'});
  S('g75',{t:'Melt Infiltrated Ceramic Matrix Composites for Shrouds and Combustor Liners of Advanced Industrial Gas Turbines',p:'美国能源部 OSTI',d:'2022-01',u:'https://www.osti.gov/biblio/1004879',k:'机构',sum:'GE 熔渗 CMC（HiPerComp）7FA 1 级护环，现场试车累计近 7,000 小时。'});
  S('g76',{t:'Project Selections for FOA 2613: Advanced Energy Materials for Hydrogen Turbines for Stationary Power Generation',p:'美国能源部 DOE',d:'2022-09-12',u:'https://www.energy.gov/hgeo/project-selections-foa-2613-advanced-energy-materials-hydrogen-turbines-stationary-power',k:'机构',sum:'FOA 2613 入选项目：2,700°F 级 SiC/SiC CMC 与环境障涂层。'});
  S('g77',{t:'Ceramic Matrix Composite Advanced Transition for 65% Combined Cycle Efficiency',p:'美国能源部 DOE（UTSR 会议）',d:'2015-11-03',u:'https://www.netl.doe.gov/sites/default/files/event-proceedings/2015/utsr/Tuesday/Morrison.pdf',k:'机构',sum:'西门子能源 2015 年报告：CMC 过渡段与 CMC 环段，目标联合循环效率 65%。'});
  S('g78',{t:'Clearances in gas turbines: the remarkable difference 1mm can make',p:'西门子',d:'2024-07-24',u:'https://blogs.sw.siemens.com/simcenter/clearances-in-gas-turbines/',k:'官方',sum:'仿真博客：燃机动静间隙差 1 mm 的影响，含转子弯曲、机匣变形等非轴对称因素。'});
  S('g79',{t:'M501J/JAC Series | Mitsubishi Power',p:'三菱电力',d:'2023-01',u:'https://power.mhi.com/products/gasturbines/lineup/m501j',k:'官方',sum:'M501J/JAC 页面：JAC 用空冷燃烧器，不再从底循环抽汽冷却。'});
  S('g80',{t:'HL-class gas turbines (Siemens Energy)',p:'西门子能源',d:'2021',u:'https://assets.siemens-energy.com/dam/6a81abd9-6c46-42c9-9034-b036013f322b/210923-HL-ClassFactSheet-05-pdf_Original%20file.pdf',k:'官方',sum:'HL 级燃机：空冷、叶片与静叶内冷、多层涂层，联合循环效率超过 64%。'});
  S('g81',{t:'Understanding Thermal Barrier Coatings (TBCs)',p:'Oerlikon Metco',d:'2026-03-26',u:'https://www.oerlikon.com/metco/en/products-services/materials/understanding-tbcs-thermal-barrier-coatings/',k:'官方',sum:'热障涂层说明：Amdry 386 粘结层（NiCoCrAlSiHfY），HVOF、VPS/LPPS、APS 喷涂。'});
  S('g82',{t:'Siemens’ Additive Manufacturing enables advanced turbine blade repair and upgrade',p:'Metal AM',d:'2021-02-01',u:'https://www.metal-am.com/siemens-additive-manufacturing-enables-advanced-turbine-blade-repair-and-upgrade/',k:'媒体',sum:'西门子以混合 PBF-LB 增材数字修复链修复和升级燃机叶片叶尖。'});
  S('g83',{t:'Gas Turbine Blade Repair: Extend Component Life with FSR | Liburdi',p:'Liburdi',d:'2024-01',u:'https://www.liburditurbineservices.com/news/gas-turbine-blade-repair-fsr',k:'官方',sum:'叶片修复：FSR 全固溶恢复热处理，HIP 闭合蠕变孔洞。'});
  S('g84',{t:'Gas turbine component repair (Sulzer brochure E10399)',p:'苏尔寿',d:'2021-06',u:'https://www.sulzer.com/en/-/media/files/services/rotating-equipment-services/gas-turbine-services/brochures/gasturbinecomponentrepair_en_e10399_9_2016_web.pdf',k:'官方',sum:'燃机部件修复手册：X 射线、荧光渗透、涡流检测，惰性气氛舱内微等离子叶尖焊。'});
  S('g85',{t:'Component repair | Sulzer',p:'苏尔寿',d:'2024-01',u:'https://www.sulzer.com/en/shared/services/component-repair',k:'官方',sum:'部件修复：对叶根等易疲劳表面喷丸，形成压应力。'});
  S('g86',{t:'EthosEnergy Obtains Intellectual Property to Support 9FA.03 Gas Turbine Servicing',p:'Turbomachinery International',d:'2026-02-10',u:'https://www.turbomachinerymag.com/view/ethosenergy-obtains-intellectual-property-to-support-9fa-03-gas-turbine-servicing',k:'媒体',sum:'EthosEnergy 获得 9FA.03 燃机知识产权，用于热通道与燃烧部件服务。'});
  S('g87',{t:'Inlet Air Chilling System | GE Vernova',p:'GE Vernova',d:'2024-01',u:'https://www.gevernova.com/gas-power/services/gas-turbines/upgrades/inlet-air-chilling-system',k:'官方',sum:'进气冷却系统：水-乙二醇盘管冷却进气，出力最多提高 11 MW。'});
  S('g88',{t:'Gas Turbine Air Inlet Silencers | Donaldson',p:'Donaldson',d:'2024-01',u:'https://www.donaldson.com/en/products/gas-turbine-engineered-solutions/silencing/',k:'官方',sum:'进气消声器：Donasonic III 片式消声器，压损小。'});
  S('g89',{t:'Holding steady under pressure: how 7Extend helps address casing and compressor degradation in 7E units',p:'GE Vernova',d:'2025-09-26',u:'https://www.gevernova.com/gas-power/resources/articles/2025/holding-steady-under-pressure',k:'官方',sum:'7Extend：应对 7E 机匣与压气机退化，不锈钢静叶持环、翻新透平机匣，已用于 130 多台。'});
  S('g90',{t:'Miba Buys RENK Group’s Bearing Business with Five Production Sites Worldwide and 500 Employees',p:'Miba',d:'2026-10-19',u:'https://www.miba.com/en/news/article/miba-buys-renk-groups-bearing-business',k:'官方',sum:'签约收购 RENK 集团轴承业务：五座工厂、约 500 人，尚待反垄断批准。'});
  S('g91',{t:'SPX Cooling Technologies Installations Featured in Power Engineering International Magazine Article',p:'SPX Technologies',d:'2025-07-28',u:'https://spx.com/spx-cooling-technologies-installations-featured-in-power-engineering-international-magazine-article/',k:'官方',sum:'空冷电厂比湿冷少用 90% 水，但投资和运行成本更高；南非 Kusile 4.8 GW 空冷凝汽器。'});
  S('g92',{t:'Holtec’s Air-Cooled Condenser Technology (HI-KOOL and HI-MAX) is Poised to Solve the Growing Water Scarcity Challenge',p:'Holtec International',d:'2026-08-12',u:'https://holtecinternational.com/hh-41-15/',k:'官方',sum:'空冷凝汽器 HI-MAX 管束；印度 Dahej 工厂一年内产能翻倍。'});
  S('g93',{t:'Hydrogen firing in gas turbines and its impact on HRSGs',p:'Modern Power Systems',d:'2023-11-15',u:'https://www.modernpowersystems.com/analysis/hydrogen-firing-in-gas-turbines-and-its-impact-on-hrsgs-11305390/',k:'媒体',sum:'燃机掺氢对余热锅炉的影响：火焰温度升高、NOx 增加、SCR 选型受影响。'});
  S('g94',{t:'Power Generation | Atlas Copco Gas and Process',p:'阿特拉斯·科普柯',d:'2024-01',u:'https://www.atlascopco.com/gas-and-process/en/industries-served/power-generation',k:'官方',sum:'发电用燃料气压缩机：无油压缩，压缩后无需过滤。'});
  F('gt_unit','comp','GE Vernova 自述：7HA.03 用 14 级压气机，加大进气流量来提高额定和高温天出力。','g60');
  F('gt_unit','comp','三菱 M501J 是 15 级轴流压气机，压比 23。','g61');
  F('gt_unit','comb','三菱 JAC 系列改用空冷燃烧器，不再需要从底循环抽蒸汽来冷却燃烧器（自述）。','g79');
  F('gt_unit','inlet','高温天进气冷却：GE Vernova 的系统用水-乙二醇盘管给进气降温，出力最多提高约 11 MW（自述）。','g87');
  F('gt_unit','inlet','进气道里还装消声器，Donaldson 的 Donasonic III 是片式结构，强调压损小（自述）。','g88');
  F('gt_unit','casing','老机组的机匣会疲劳、压气机会退化。GE Vernova 的 7Extend 方案给 7E 换不锈钢静叶持环、翻新透平机匣，称已用于 130 多台（自述）。','g89');
  F('gt_unit','bearing','滑动轴承供应在整合：Miba 2026 年 10 月签约收购 RENK 集团轴承业务，五座工厂约 500 人，交易尚待反垄断批准。公告没有专门提到燃机。','g90');
  F('gt_unit','gen','GE Vernova 电站发电机规格：H65 为 450/558 MVA，H84 为 625/712 MVA（自述）。','g56');
  F('gt_comp','igv','三菱 M501J 的进口导叶和前 3 级静叶做成可调，用来抑制起动和低负荷时的旋转失速。','g61');
  F('gt_comp','vsv','可调静叶多放在前几级：M501J 是进口导叶加前 3 级。','g61');
  F('gt_comp','vsv','对照工业型燃机：西门子能源 SGT-750 用 13 级压气机，压比 24:1（自述）。','g62');
  F('gt_comp','frontblade','叶片锻造靠大吨位螺旋压力机。SMS group 2024 年 5 月为无锡透平叶片的 35,500 吨 SPKA22400 交付了 82 吨重的六头螺杆，用于燃机叶片锻造。','g63');
  F('gt_comp','rearblade','同一家厂的 SPKA11200 压力机：2023 年 3 月向 SMS 订新螺杆组，2024 年 11 月交付 26.5 吨螺杆和 12.5 吨螺母。','g65');
  F('gt_comp','stator','航亚科技在年报里把静叶的作用写为导流、分气，让空气达到燃烧所需的压缩比。','g66');
  F('gt_comp','stator','航亚科技 2026 年半年报称，已是 GE、中国航发燃机、龙江广瀚、管网集团等燃机公司的供应商（自述）。','g64');
  F('gt_comp','disk','升级改造也会整套换盘：安萨尔多 AE94.3A 的 CMF++ 升级包含新压气机轮盘 CD1–CD5（自述）。','g68');
  F('gt_comp','ccase','同一升级包还换新压气机机匣 CVC1（自述）。','g68');
  F('gt_comp','bleed','透平热端的冷却空气，是从压气机不同级抽出来的。','g67');
  F('gt_comb','endcover','端盖里的燃料嵌件是寿命件。MD&A 称修复后寿命可从 OEM 标称的 48,000 小时延长到 125,000 小时以上（自述）。','g69');
  F('gt_comb','endcover','端盖螺栓失效的后果很重：有电厂端盖飞出，压差把火焰筒和导流衬套都压塌了。','g71');
  F('gt_comb','flowsleeve','一种专利设计：导流衬套上开冷却孔，射流垂直冲在火焰筒外壁上降温。','g70');
  F('gt_comb','transition','西门子能源 2015 年在美国能源部 UTSR 会议上介绍过 CMC 过渡段，目标是 65% 的联合循环效率。','g77');
  F('gt_turb','blade2','三菱 F/G/H 级透平用自研合金：MGA1400 用于 1–3 级动叶，MGA2400 用于 1–4 级静叶，几代机型材料相同，现场修复经验可以沿用。','g72');
  F('gt_turb','blade4','重型燃机透平叶片展弦比低，通常不带冠；冶金和制造进步后，叶身中部凸台和拉筋已经省掉。','g73');
  F('gt_turb','vane24','西门子 V 系列后几级多用等轴晶镍基合金：2–4 级静叶和 3–4 级动叶用 René 80，1 级静叶则是 Mar-M-509 钴基合金。','g74');
  F('gt_turb','shroud','V 系列 1 级护环段用 IN-738 合金。','g74');
  F('gt_turb','shroud','陶瓷基复合材料先上护环：GE 熔渗 CMC 做的 7FA 1 级护环，现场试车累计近 7,000 小时。','g75');
  F('gt_turb','shroud','美国能源部 2022 年资助 2,700°F 级 SiC/SiC CMC 和环境障涂层项目，面向掺氢燃机。','g76');
  F('gt_turb','tcase','动静间隙差 1 mm 就影响效率。西门子用整机模型分析间隙，把转子弯曲、机匣变形等非轴对称因素都算进去。','g78');
  F('gt_turb','cooling','三菱 JAC 的透平冷却技术来自日本 1700°C 级国家项目，燃烧器改为空冷（自述）。','g79');
  F('gt_turb','cooling','西门子能源 HL 级靠空冷、叶片和静叶内冷结构、多层涂层减少冷气用量，联合循环效率超过 64%（自述）。','g80');
  F('gt_blade','serpentine','叶片内冷通道的具体形状厂家一般不公开；西门子能源只说 HL 级叶片和静叶用了更省冷气的内冷结构（自述）。','g80');
  F('gt_blade','bondcoat','粘结层夹在高温合金和陶瓷面层之间。Oerlikon Metco 的 Amdry 386 是 NiCoCrAlSiHfY 合金，可用 HVOF、真空/低压等离子或大气等离子喷涂。','g81');
  F('gt_blade','tip','叶尖磨损可以打印修复：西门子用混合激光粉末床熔融的数字修复链重建叶尖，连带内部冷却通道，先 3D 扫描再按算法适配。','g82');
  F('gt_blade','tip','苏尔寿在惰性气氛舱里用微等离子焊修叶尖，修前用 X 射线、荧光渗透和涡流探伤（自述）。','g84');
  F('gt_blade','airfoil','用过的叶片可以做恢复热处理：Liburdi 的 FSR 用热等静压闭合蠕变孔洞并重新固溶强化相；常规做法下叶片两个检修周期后常被换掉（自述）。','g83');
  F('gt_blade','root','叶根是疲劳敏感区，修复时会喷丸，在表面形成压应力（苏尔寿）。','g85');
  F('gt_plant','condenser','缺水地区用空冷凝汽器：SPX 称空冷电厂少用 90% 的水，但投资和运行成本更高，热效率常常更低；南非 Kusile 电厂用了 4.8 GW 空冷凝汽器。','g91');
  F('gt_plant','condenser','Holtec 做 HI-MAX 空冷凝汽器管束，称印度 Dahej 工厂一年内产能翻倍（自述）。','g92');
  F('gt_plant','stack','燃机掺氢后火焰温度更高，NOx 增加，余热锅炉里的 SCR 脱硝要重新选型；蒸汽产量只降约 1–2%。','g93');
  F('gt_plant','fuel','燃料气进燃机前要增压。阿特拉斯·科普柯的发电用燃料气压缩机是无油的，压缩后无需过滤（自述）。','g94');
  U('gt_comp','frontblade','无锡透平叶片','中国','锻造燃机叶片，装备万吨级螺旋压力机','A',['g63','g65']);
  U('gt_comp','frontblade','SMS group','德国','叶片锻造用螺旋压力机及螺杆组','A',['g63','g65']);
  U('gt_comp','stator','航亚科技','中国','燃机叶片类零件，客户含 GE、中国航发燃机','A',['g64','g66']);
  U('gt_comb','endcover','MD&A','美国','端盖与燃料嵌件第三方修复','A',['g69']);
  U('gt_turb','vane24','MD&A','美国','V 系列热通道替换件','A',['g74']);
  U('gt_blade','bondcoat','Oerlikon Metco','瑞士','粘结层粉末与热喷涂设备','A',['g81']);
  U('gt_blade','airfoil','Liburdi','加拿大','叶片修复与恢复热处理','A',['g83']);
  U('gt_blade','tip','苏尔寿','瑞士','叶尖焊修与无损检测','A',['g84','g85']);
  U('gt_unit','inlet','Donaldson','美国','进气消声器与进气罩','A',['g88']);
  U('gt_unit','bearing','Miba','奥地利','滑动轴承（收购 RENK 轴承业务待批）','A',['g90']);
  U('gt_plant','condenser','SPX Technologies','美国','空冷凝汽器','A',['g91']);
  U('gt_plant','condenser','Holtec International','美国','空冷凝汽器管束','A',['g92']);
  U('gt_plant','fuel','阿特拉斯·科普柯','瑞典','燃料气增压压缩机','A',['g94']);
  TL('2026-02-10','supply','EthosEnergy 取得 9FA.03 燃机知识产权，扩展热通道与燃烧部件服务。','g86');
  TL('2026-10-19','supply','Miba 签约收购 RENK 集团轴承业务，待反垄断批准。','g90');
  })(T._api);

  TIMELINE.sort((a,b)=>a[0]<b[0]?-1:1);
  delete T._api;
})();
