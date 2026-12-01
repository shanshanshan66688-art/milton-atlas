/* 课题：800V 电驱总成。骨架在前，核对后的数据由 EDRIVE_DATA 段填入。 */
(function(){
  const SRC={};
  const part=(id,name,en,qty,blurb,chain,take,drill)=>({id,name,en,qty,blurb,facts:[],chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup:[],rep:[],take,drill});
  const LEVELS={
   edrv_unit:{name:'三合一电驱总成',en:'3-in-1 e-drive unit',scale:'示意模型，电机、逆变器、减速器一体，未按真实尺寸',view:[.6,.3,.7],
    intro:'电动车的“发动机加变速箱”。一个铝壳里装着三样东西：把电池的直流电变成交流电的逆变器，把电变成转动的电机，把转速降下来、扭矩放大的减速器。电压从 400 伏升到 800 伏，三样里变化最大的是逆变器。',
    stats:[],
    parts:[
     part('inverter','逆变器','Inverter','1 个','总成顶上那个扁盒子。电池给的是直流电，电机要的是三相交流电，它每秒开关上万次把电“切”出来。',['功率模块、薄膜电容、驱动与控制芯片','电控总成装配、软件标定','电驱总成厂或整车厂'],'800 伏带来的变化几乎都落在这个盒子里：硅换成碳化硅，电容、母排、绝缘全部跟着改。','edrv_inv'),
     part('stator','定子','Stator','1 个','电机里不动的那一圈。铁芯的槽里插满铜线，通上电就产生旋转的磁场。',['硅钢片、漆包扁线、绝缘纸','冲片叠压、插线、扭头、焊接、浸漆','电驱总成厂'],'扁线已经是主流。定子线的自动化程度高、投资重，是电机厂之间拉开差距的地方。','edrv_motor'),
     part('rotor','转子','Rotor','1 个','跟着磁场转的那一根。铁芯里埋着永磁体，中间是轴。',['钕铁硼磁钢、硅钢片、轴用钢','叠压、插磁钢、注塑固定、动平衡','电驱总成厂'],'转速从一万六往两万、三万转走，转子的强度成了瓶颈，碳纤维包裹这类办法就是这么来的。'),
     part('gearbox','减速器齿轮组','Reduction gears','1 套，两级','电机转得太快，直接带车轮不行。两级斜齿轮把转速降到十分之一左右。',['齿轮钢','锻造、滚齿、热处理、磨齿','电驱总成厂'],'电动车没有发动机的噪声盖着，齿轮稍有啸叫就听得见，磨齿精度比燃油车变速箱更高。','edrv_gear'),
     part('diff','差速器','Differential','1 个','让左右车轮在转弯时能转得不一样快。',['齿轮钢、球铁壳体','锻造、机加工','电驱总成厂'],'成熟的老部件，从燃油车原样搬过来。'),
     part('housing','壳体','Housing','1 套，分段','把三样东西装在一起的铝压铸件，里面铸着冷却水道和油道。',['铝合金锭','高压压铸、机加工、清洗','电驱总成厂'],'三合一之所以省钱，省的就是壳体、线束和接插件。往后还在把更多东西往这个壳里塞。'),
     part('oilpump','油泵与油冷器','Oil pump & cooler','1 套','电子油泵把油打到电机绕组和转子上带走热量，再经油冷器把热交给冷却液。',['无刷电机、泵体、板式换热器','装配','电驱总成厂'],'油冷替水冷，是电机功率密度这几年上得去的直接原因。'),
     part('hvbus','三相铜排与高压接口','HV busbars','1 套','逆变器出来的三根铜排接到电机，另一头的直流接口接电池。',['铜排、绝缘材料、连接器','冲压、注塑','电驱总成厂'],'电压升高，爬电距离和局部放电成了设计上绕不开的事。'),
     part('resolver','旋变传感器','Resolver','1 个','告诉逆变器转子此刻转到了哪个角度。',['硅钢片、漆包线','绕线、装配','电驱总成厂'],'结实耐用的老方案，也有改用电涡流或磁编码芯片的。'),
     part('bearing','轴承','Bearings','数套','支撑电机轴和各根齿轮轴。',['轴承钢、陶瓷球','磨削、装配','电驱总成厂'],'碳化硅开关快，轴上会感应出电压把轴承打出麻点。绝缘轴承、陶瓷球和导电环都是冲着这个去的。'),
     part('output','半轴输出','Output flanges','2 个','差速器两侧伸出来接半轴的口，带油封。',['钢、橡胶','机加工','整车厂'],'常规件。'),
     part('park','驻车机构','Park lock','1 套','挂 P 挡时一只棘爪卡进棘轮，把车锁住。有的车型取消了它，靠电子手刹。',['钢、小电机','冲压、装配','电驱总成厂'],'能省则省的一个件。')]},

   edrv_inv:{name:'碳化硅逆变器',en:'SiC inverter',scale:'示意模型，未按真实尺寸',view:[.5,.45,.75],
    intro:'打开逆变器的盖子：最底下是水冷板，上面趴着三个功率模块，旁边一个大方块是电容，功率模块上面压着驱动板，再上面是控制板。真正干活的是功率模块里那几十颗指甲盖大小的芯片。',
    stats:[],
    parts:[
     part('pmod','功率模块','Power modules','3 个半桥','每个模块管一相。里面的芯片像开关一样高速通断，把直流电切成交流电。',['碳化硅芯片、陶瓷覆铜基板、铜底板、塑封料','芯片贴装、烧结、键合、塑封、测试','电控厂'],'整个逆变器里最贵的一样，也是 800 伏这门生意的核心。','edrv_mod'),
     part('dclink','母线电容','DC-link capacitor','1 个','一大块薄膜电容，稳住直流母线上的电压，吸收开关带来的纹波。',['聚丙烯薄膜、金属化镀层、铜端子','卷绕、喷金、灌封','电控厂'],'个头仅次于功率模块。电压升高要求薄膜更耐压，基膜长期靠进口。'),
     part('busbar','叠层母排','Laminated busbar','1 套','正负两层铜排中间夹一层绝缘膜压在一起，把电容和功率模块连起来。贴得越近，寄生电感越小。',['铜板、绝缘膜','冲压、热压','电控厂'],'碳化硅开关越快，对母排电感越敏感。'),
     part('cooler','水冷底座','Coolant jacket','1 个','功率模块底下的针翅泡在冷却液里，热量直接被水带走。',['铝压铸件、密封圈','压铸、机加工','电控厂'],'模块直接水冷已是标准做法，下一步是两面都冷。'),
     part('gate','驱动板','Gate driver board','1 块','接收控制板的指令，给每颗功率芯片的栅极送出通断信号，并做隔离和短路保护。',['隔离驱动芯片、隔离电源','电路板贴装','电控厂'],'碳化硅短路耐受时间短，保护要在一两微秒内动作，驱动芯片是一门单独的生意。'),
     part('ctrl','控制板','Control board','1 块','逆变器的大脑。根据油门和转子位置算出该怎么开关，同时负责功能安全。',['车规微控制器、电源管理芯片','电路板贴装、软件','电控厂'],'主控芯片集中在两三家手里，软件是各家自己的。'),
     part('cursense','电流传感器','Current sensors','3 个','量每一相流过多少电流，控制算法要靠它闭环。',['霍尔或磁阻芯片、磁芯','装配','电控厂'],'趋势是去掉磁芯，把芯片直接贴在铜排上。'),
     part('emi','输入滤波','EMI filter','1 套','共模磁环和几只小电容，挡住开关噪声不让它窜回高压线上去。',['纳米晶或铁氧体磁芯、安规电容','绕制、装配','电控厂'],'开关越快，噪声越难治。'),
     part('hvconn','高压接口','HV connectors','直流 1 组、交流 1 组','直流进、三相出。',['铜合金端子、屏蔽件','连接器制造','电控厂'],'集成进总成以后，三相这一侧常常直接用铜排对接，省掉了接插件。'),
     part('lvconn','低压连接器','Signal connector','1 个','通信、供电和传感器信号。',['端子、塑料壳体','连接器制造','电控厂'],'常规件。'),
     part('case','壳体与上盖','Case','1 套','铝压铸壳体，兼做电磁屏蔽。',['铝合金锭','压铸、机加工','电控厂'],'集成度越高，这个壳越是和电机壳体合成一个件。')]},

   edrv_mod:{name:'碳化硅功率模块',en:'SiC power module',scale:'示意模型，单个半桥模块，厚度方向夸张',view:[.5,.5,.7],
    intro:'把一个功率模块的塑封揭开，看到的是一摞“三明治”：铜底板、陶瓷基板、芯片，层与层之间靠焊料或者烧结银粘在一起，芯片顶上再用铜片或者铝线引出电流。碳化硅芯片小、发热集中，这一摞里的每一层都在为散热和寿命服务。',
    stats:[],
    parts:[
     part('die','碳化硅芯片','SiC MOSFET dies','每个开关位置数颗并联','真正的开关。一颗只有二三十平方毫米，要通过上百安的电流。',['碳化硅衬底、外延片','晶圆制造、减薄、背面金属化、测试','模块封装厂'],'成本的大头在衬底。衬底从 6 英寸往 8 英寸走、价格往下走，是这条产业链的主线。'),
     part('sinter','银烧结层','Silver sinter layer','每颗芯片下 1 层','用纳米银膏在加压加热下把芯片“焊”在基板上。比锡焊耐高温，导热好几倍。',['银粉、有机载体','印刷、贴片、加压烧结','模块封装厂'],'碳化硅结温高，传统焊料撑不住。银烧结从选配变成了标配，也有用铜烧结降本的。'),
     part('amb','覆铜陶瓷基板','AMB ceramic substrate','1 至数片','中间一片陶瓷，两面钎焊着铜。上面的铜刻成线路，既导电又把热传下去，陶瓷负责绝缘。',['氮化硅陶瓷片、无氧铜带、活性钎料','钎焊、蚀刻、镀层','模块封装厂'],'氮化硅基板强度高、耐冷热冲击，是碳化硅模块的首选，粉体和瓷片长期由日本厂商主导。'),
     part('clip','铜夹片或键合线','Copper clip / bond wires','每颗芯片 1 组','把芯片上表面的电流引出去。老办法是打十几根铝线，新办法是盖一片铜。',['铜带、铝线','冲压、烧结或超声键合','模块封装厂'],'铝线是模块寿命的短板。换成铜片，电感更低，也更耐热循环。'),
     part('solder','基板焊层','Substrate attach','1 层','把陶瓷基板连到铜底板上的一层焊料或烧结层。',['焊片、焊膏','真空回流焊','模块封装厂'],'面积大，空洞率是工艺控制的重点。'),
     part('baseplate','针翅铜底板','Pin-fin baseplate','1 块','底面长满小圆柱的铜板，直接泡在冷却液里。',['铜材','冷锻、镀镍','模块封装厂'],'冷锻针翅是一门专门的手艺，模具和设备决定了针能做多密。'),
     part('terminal','功率端子','Power terminals','直流正负、交流各 1 组','模块对外的大电流接口。',['铜带','冲压、超声焊或激光焊','模块封装厂'],'端子怎么排，决定了能和母排贴多近。'),
     part('pins','信号针','Signal pins','十几根','栅极、源极采样和温度信号的引脚，压接进驱动板。',['铜合金','冲压、镀层','模块封装厂'],'免焊压接省了一道工序。'),
     part('ntc','温度传感器','NTC thermistor','1 至 2 个','贴在基板上，量模块温度。',['热敏陶瓷','贴装','模块封装厂'],'小件。有的方案改用芯片自带的测温结构。'),
     part('mold','塑封体','Mold compound','1 个','把芯片和键合包起来的环氧树脂。老式模块是灌硅凝胶再扣塑料壳，新的多用整体塑封。',['环氧模塑料、硅微粉','传递模塑','模块封装厂'],'塑封更耐振动、寿命更好，是车用模块的方向。')]},

   edrv_motor:{parent:'edrv_unit',name:'扁线永磁电机',en:'Hairpin PM motor',scale:'示意模型，沿轴线拆开',view:[.5,.35,.8],
    intro:'沿着轴把电机拉开。外面一圈是定子：硅钢片叠成的铁芯，槽里插着截面是长方形的铜线，形状像发卡。里面是转子：铁芯里按 V 字埋着磁钢。扁线比圆线能在槽里多塞两成铜，这是它取代圆线的全部理由。',
    stats:[],
    parts:[
     part('hairpin','发卡扁线绕组','Hairpin windings','几百根','矩形截面的漆包铜线先弯成 U 形，从铁芯一端插进槽里，每槽 6 到 10 层。',['无氧铜杆、绝缘漆或聚醚醚酮','拉拔、涂漆或挤出、成形、插线','电机厂'],'800 伏对漆膜的耐电晕要求更高，线材厂的门槛跟着上来了。'),
     part('weld','焊接端','Welded end','几百个焊点','发卡的两条腿从另一端伸出来，扭一个角度，相邻的两两激光焊在一起，再涂一层绝缘。',['铜线端头、绝缘粉末或胶','扭头、切平、激光焊、涂敷','电机厂'],'一台电机几百个焊点，漏一个就报废。这是扁线产线上最吃良率的工位。'),
     part('core','定子铁芯','Stator core','1 个','几百片零点二几毫米厚的硅钢片叠在一起，内圈冲出几十个槽。',['高牌号无取向硅钢','冲压、叠铆或自粘接','电机厂'],'片越薄铁损越低。高转速电机用的薄规格高牌号硅钢，能做的钢厂不多。'),
     part('paper','槽绝缘纸','Slot liner','每槽 1 片','垫在铜线和铁芯之间的一层绝缘纸。',['芳纶纸、聚酰亚胺薄膜','分切、成形、插纸','电机厂'],'很薄的一层，占的却是槽里宝贵的空间。'),
     part('busring','汇流排','Busbar ring','1 套','把几百根线按三相接起来、引到逆变器去的铜排组件。',['铜排、工程塑料','冲压、注塑包覆','电机厂'],'把手工接线变成了一个标准件。'),
     part('jacket','冷却结构','Cooling jacket / oil spray ring','1 套','壳体里的水套，或者对着绕组端部喷油的油环。',['铝合金、塑料油管','压铸、机加工','电驱总成厂'],'油直接淋在铜线上，比隔着壳体用水冷有效得多。'),
     part('rotorcore','转子铁芯','Rotor core','1 个，分段','也是硅钢片叠的，冲出放磁钢的 V 形槽。几段之间错开一个小角度，让转动更平顺。',['高强度无取向硅钢','冲压、叠压','电机厂'],'转速越高，磁钢槽外侧那条细细的“磁桥”越容易被离心力拉断。'),
     part('magnet','磁钢','Permanent magnets','几十到上百片','钕铁硼永磁体，一片片插进转子的槽里。为了耐高温，里面加了镝和铽。',['镨钕、镝、铽等稀土金属','熔炼、制粉、压型、烧结、晶界扩散、切片','电机厂'],'整台电机里最和地缘政治挂钩的一样。少用重稀土、乃至不用稀土的电机，都是冲着这个去的。'),
     part('shaft','转子轴','Rotor shaft','1 根','空心的钢轴，中间走油，从小孔甩出去冷却转子和绕组端部。',['合金钢','旋锻或焊接、磨削','电机厂'],'空心轴既减重又当油路。'),
     part('endplate','平衡端板','Balance end plates','2 片','压在转子两头，动平衡时在上面去重。',['铝合金或不锈钢','机加工','电机厂'],'常规件。'),
     part('bearing','轴承','Bearings','2 套','支撑转子。',['轴承钢、陶瓷球','磨削、装配','电机厂'],'高转速加上轴电流，是电驱轴承的两道新题。'),
     part('resolver','旋变','Resolver','1 个','测转子角度。',['硅钢片、漆包线','绕线','电机厂'],'常规件。')]},

   edrv_gear:{parent:'edrv_unit',name:'减速器与差速器',en:'Reduction gear & differential',scale:'示意模型，单速两级平行轴结构',view:[.55,.35,.75],
    intro:'电动车的“变速箱”只有一个挡。三根平行的轴、两对斜齿轮，把电机一万多转的转速降到车轮需要的一千多转，最后经差速器分给左右半轴。结构简单，难在安静。',
    stats:[],
    parts:[
     part('input','输入轴','Input shaft','1 根','接在电机轴上的第一根轴，上面是最小、转得最快的那只齿轮。',['齿轮钢','锻造、滚齿、渗碳淬火、磨齿','电驱总成厂'],'转速最高的一根轴，齿形精度和修形都最讲究。'),
     part('inter','中间轴','Intermediate shaft','1 根','一大一小两只齿轮，承上启下。',['齿轮钢','锻造、滚齿、热处理、磨齿','电驱总成厂'],'两级减速的中间环节。'),
     part('ring','主减速齿圈','Final drive ring gear','1 只','直径最大的一只齿轮，用螺栓或焊接固定在差速器壳上。',['齿轮钢','锻造、滚齿、热处理、磨齿','电驱总成厂'],'直径大、热处理变形难控，是齿轮厂的看家件。'),
     part('diff','差速器','Differential','1 个','壳体里几只小锥齿轮，让两侧半轴能差速。',['球墨铸铁、齿轮钢','铸造、精锻锥齿轮','电驱总成厂'],'锥齿轮多用精锻，不用切削。'),
     part('bearing','轴承','Bearings','6 套左右','每根轴两头各一套。',['轴承钢','磨削、装配','电驱总成厂'],'用球轴承替圆锥滚子轴承能少一点摩擦，续航就多一点。'),
     part('case','壳体','Case','2 半','铝压铸件。和电机壳体常常做成一体。',['铝合金锭','压铸、机加工','电驱总成厂'],'壳体刚度不够，齿轮再准也会响。'),
     part('park','驻车棘轮棘爪','Park pawl','1 套','P 挡锁止。',['钢','精冲、热处理','电驱总成厂'],'常规件。'),
     part('seal','油封','Oil seals','数个','挡油不外漏。',['氟橡胶、弹簧','模压','电驱总成厂'],'电机和减速器共用一种油以后，密封材料要兼容铜和绝缘漆。'),
     part('oilguide','导油板与油道','Oil guides','1 套','把齿轮甩起来的油引到轴承和电机上去。',['工程塑料、钢板','注塑、冲压','电驱总成厂'],'搅油损失直接吃续航，油怎么走是设计细节里见功夫的地方。'),
     part('breather','通气阀','Breather','1 个','平衡壳体内外的气压。',['塑料、透气膜','注塑','电驱总成厂'],'小件。')]}
  };
  const ORDER=['edrv_unit','edrv_inv','edrv_mod','edrv_motor','edrv_gear'];
  const TIMELINE=[];
  TOPICS.edrive={id:'edrive',name:'800V 电驱总成',en:'800V e-drive unit',root:'edrv_unit',
    main:{edrv_unit:'edrv_inv',edrv_inv:'edrv_mod'},
    tl:{unit:'总成',sic:'碳化硅',motor:'电机',market:'份额'},tlTitle:'从 400 伏到 1000 伏',tlSpan:'',SRC,LEVELS,ORDER,TIMELINE};

  const T=TOPICS.edrive;
  const P=(lv,id)=>LEVELS[lv].parts.find(p=>p.id===id);
  T._api={
    src:(id,o)=>{SRC[id]=o;},
    fact:(lv,id,text,s)=>{const p=P(lv,id);p.facts.push([text,s]);[].concat(s).forEach(x=>{if(!p.rep.includes(x))p.rep.push(x);});},
    sup:(lv,id,co,region,role,conf,s)=>{const p=P(lv,id);p.sup.push([co,region,role,conf,s]);s.forEach(x=>{if(!p.rep.includes(x))p.rep.push(x);});},
    stat:(lv,v,label,s)=>LEVELS[lv].stats.push([v,label,s]),
    tl:(d,k,text,s)=>TIMELINE.push([d,k,text,s])
  };
    (function(a){const S=a.src,F=a.fact,U=a.sup,ST=a.stat,TL=a.tl;
  S('e1',{t:'BYD Unveils Super e-Platform with Megawatt Flash Charging for Electric Vehicles, Matching Refueling Speeds',p:'比亚迪官网',d:'2025-03-17',u:'https://www.byd.com/us/news-list/BYD-Unveils-Super-e-Platform-Megawatt-Flash-Charging-Electric-Vehicles-Matching-Refueling-Speeds',k:'官方',sum:'超级 e 平台自述：全域 1000 伏高压架构，量产 3 万转电机，自研碳化硅功率芯片耐压最高 1500 伏，首搭汉 L 和唐 L。'});
  S('e2',{t:'Wolfspeed emerges from Chapter 11',p:'Compound Semiconductor',d:'2025-09-30',u:'https://compoundsemiconductor.net/article/122600/Wolfspeed_emerges_from_Chapter_11',k:'媒体',sum:'Wolfspeed 完成破产重组：总债务减少约 70%，到期日延至 2030 年，年现金利息支出降约 60%；公司称之后靠已建成的 200 毫米碳化硅产能自我造血。'});
  F('edrv_unit','rotor','比亚迪自述：超级 e 平台的电机是全球首款量产的 3 万转电机。','e1');
  F('edrv_unit','inverter','比亚迪自述：超级 e 平台把电池、电机、电源、空调等部件都提到 1000 伏。','e1');
  F('edrv_mod','die','比亚迪自述：为超级 e 平台自研的碳化硅功率芯片耐压最高 1500 伏。','e1');
  F('edrv_mod','die','Wolfspeed 在 2025 年 9 月底走出破产保护，总债务减少约 70%。公司说今后的增长靠已经建好的 200 毫米碳化硅产线。','e2');
  U('edrv_mod','die','比亚迪','中国','自研自用碳化硅功率芯片（自述）','A',['e1']);
  U('edrv_mod','die','Wolfspeed','美国','碳化硅衬底、外延与器件，200 毫米','B',['e2']);
  TL('2025-03-17','unit','比亚迪发布 1000 伏的超级 e 平台和 3 万转电机。','e1');
  TL('2025-09-30','sic','Wolfspeed 完成破产重组，债务减少约七成。','e2');
  S('e3',{t:'Magna Unveils Next Generation eDrive at CES 2024',p:'麦格纳新闻稿',d:'2024-01-09',u:'https://www.magna.com/stories/news-press-release/2024/magna-unveils-next-generation-edrive-at-ces-2024',k:'官方',sum:'麦格纳在 CES 2024 发布下一代 800V 电驱，自述实际行驶效率最高 93%。'});
  S('e4',{t:'2025年1-12月电气化供应商装机量排行榜：动力电池TOP5供应商份额合计超80%',p:'盖世汽车研究院',d:'2026-02-10',u:'https://m.gasgoo.com/news/70446508.html',k:'机构',sum:'2025 年全年：弗迪动力驱动电机装机 381.1 万套，份额 25.6%；电机控制器榜同样 25.6% 排第一。'});
  S('e5',{t:'【行业动态】NE时代发布2024全年乘用车电驱动、OBC装机量',p:'NE时代',d:'2025-02-12',u:'https://caeds.ne-time.cn/news/25',k:'机构',sum:'2024 年全年中国新能源乘用车电驱动系统装机 775.8 万套，同比增长 41.72%。'});
  S('e6',{t:'2024年1-12月电气化供应商装机量排行榜：行业规模持续扩大，弗迪多领域称霸',p:'盖世汽车研究院',d:'2025-02-08',u:'https://m.gasgoo.com/news/70417863.html',k:'机构',sum:'2024 年电控装机：弗迪动力 31.3%、汇川联合动力 9.2%、联合电子 7.1%，三家合计接近一半。'});
  S('e7',{t:'Sanan-STMicroelectronics SiC Device Fab Goes Online',p:'TrendForce',d:'2025-03-07',u:'https://www.trendforce.com/news/2025/03/07/news-sanan-stmicroelectronics-sic-device-fab-goes-online/',k:'机构',sum:'三安光电与意法半导体在重庆的 8 英寸碳化硅合资厂 2025 年 2 月 27 日投产。'});
  S('e8',{t:'onsemi Selected to Power Volkswagen Group’s Next-Generation Electric Vehicles',p:'安森美 onsemi 新闻稿',d:'2024-07-22',u:'https://investor.onsemi.com/news-releases/news-release-details/onsemi-selected-power-volkswagen-groups-next-generation-electric',k:'官方',sum:'安森美与大众集团签多年协议，成为其下一代牵引逆变器整套功率盒方案的主要供应商。'});
  S('e9',{t:'ROHM and UAES Sign a Long-Term Supply Agreement for SiC Power Devices',p:'罗姆 ROHM 新闻稿',d:'2024-09-05',u:'https://www.rohm.com/news-detail?news-title=2024-09-05_news&defaultGroupId=false',k:'官方',sum:'罗姆与联合汽车电子签碳化硅功率器件长期供货协议。'});
  S('e10',{t:'Bosch announces $225 million direct funding agreement with the U.S. Department of Commerce as part of a $2 billion investment',p:'博世新闻稿',d:'2026-07-13',u:'https://us.bosch-press.com/pressportal/us/en/press-release-31424.html',k:'官方',sum:'博世获美国商务部最多 2.25 亿美元 CHIPS 直接资助；加州罗斯维尔工厂已开始 200 毫米碳化硅样品生产。'});
  S('e11',{t:'芯联集成电路制造股份有限公司2025年年度报告',p:'芯联集成 2025 年年报（巨潮资讯网）',d:'2026',u:'http://static.cninfo.com.cn/finalpage/2026-04-21/1225128269.PDF',k:'官方',sum:'年报自述：2025 年公司 8 英寸碳化硅已经量产出货。'});
  S('e12',{t:'士兰微电子8英寸碳化硅功率器件芯片制造生产线（一期）全面封顶',p:'士兰微官网',d:'2025-03-03',u:'https://www.silan.com.cn/index.php/news/details/234.html',k:'官方',sum:'厦门士兰集宏一期 8 英寸碳化硅功率器件芯片产线 2025 年 2 月 28 日封顶，一期总投资 70 亿元。'});
  S('e13',{t:'山東天岳先進科技股份有限公司2026年中期報告',p:'天岳先进 2026 年中期报告',d:'2026',u:'https://www.sicc.cc/upload/annex/HVCIOzgnRqDTvJqfBnwctTOZ1975BByWkVA2pOYB.pdf',k:'官方',sum:'中报自述：8 英寸导电型衬底已量产，12 英寸导电型衬底正快速起量。'});
  S('e14',{t:'Coherent\'s Silicon Carbide Semiconductor Business to Receive $1 Billion in Investments From Denso and Mitsubishi Electric',p:'Coherent 新闻稿',d:'2023-10-10',u:'https://ir.coherent.com/node/6376/pdf',k:'官方',sum:'电装与三菱电机各出 5 亿美元，各拿 Coherent 碳化硅业务 12.5% 的非控股权益，合计 10 亿美元，用于 150 和 200 毫米衬底与外延。'});
  S('e15',{t:'[News] Oversupply of 6-Inch SiC Substrate Leading to Price Decline',p:'TrendForce',d:'2024-10-23',u:'https://www.trendforce.com/news/2024/10/23/news-oversupply-of-6-inch-sic-substrate-leading-to-price-decline/',k:'机构',sum:'8 英寸碳化硅衬底报价跌到约 1500 美元一片，预计 2025 年一季度降到 1000 美元（预测）。'});
  S('e16',{t:'Power SiC faces overcapacity downturn, says Yole',p:'Power Electronics Magazine（转引 Yole Group）',d:'2025-12-18',u:'https://powerelectronicsmagazine.net/article/123168/Power_SiC_faces_overcapacity_downturn_says_Yole',k:'媒体',sum:'Yole：2025 年碳化硅上游环节产能利用率降到约 50%，器件产线约 70%。'});
  S('e17',{t:'博敏电子股份有限公司2025年年度报告',p:'博敏电子年报（巨潮资讯网）',d:'2025',u:'https://static.cninfo.com.cn/finalpage/2026-04-28/1225210653.PDF',k:'官方',sum:'年报自述：已向汽车电子与激光雷达客户批量供应陶瓷衬板，配套多款量产车型。'});
  S('e18',{t:'Heraeus Electronics to Debut New Silver Sinter Paste for Module Attach Applications at PCIM Europe',p:'贺利氏电子新闻稿',d:'2024-05-20',u:'https://www.heraeus-electronics.com/en/news-and-insights/insights/heraeus-electronics-to-debut-new-silver-sinter-paste-for-module-attach-applications-at-pcim--europe/',k:'官方',sum:'贺利氏推出无铅无卤的银烧结浆料 mAgic PE360，用于功率模块的大面积烧结。'});
  S('e19',{t:'法拉电子2025年年度报告',p:'法拉电子 2025 年年报（巨潮资讯网）',d:'2026',u:'https://static.cninfo.com.cn/finalpage/2026-03-28/1225040778.PDF',k:'官方',sum:'年报自述：在新能源汽车、光伏、储能等领域销售收入和市场份额持续提升。'});
  S('e20',{t:'TDK presents DC-link capacitors rated for up to +135 °C in automotive and industrial applications',p:'TDK 新闻稿',d:'2026-09-30',u:'https://www.tdk-electronics.tdk.com/download/3693958/734bea31be1cdf5c390be8a24176e56a/pdf-en.pdf',k:'官方',sum:'TDK 的 B3272 系列母线薄膜电容：800 到 1200 伏直流，壳温最高 135℃ 连续工作，应用列了牵引逆变器。'});
  S('e21',{t:'盖世：电驱动下半场——部件红利见顶，系统价值重估',p:'盖世汽车研究院',d:'2026-11-24',u:'https://m.gasgoo.com/news/70478914.html',k:'机构',sum:'2026 年 1 到 9 月主驱电机扁线渗透率突破 95%，油冷渗透率接近 60%。'});
  S('e22',{t:'金杯电工股份有限公司2025年度报告摘要',p:'金杯电工 2025 年年报摘要（深交所）',d:'2026-03-30',u:'https://disc.static.szse.cn/disc/disk03/finalpage/2026-03-31/bf3b1d26-b3d0-46ff-b9c8-5fd335437124.PDF',k:'官方',sum:'年报自述：扁电磁线年产销规模和综合实力位于细分行业头部，应用含新能源汽车和高压快充。'});
  S('e23',{t:'Franklin Plant Expansion Advances EV Readiness and Quality Excellence',p:'Essex Solutions 新闻稿',d:'2026-01-28',u:'https://www.essexsolutions.com/news/franklin-plant-expansion-advances-ev-readiness-and-quality-excellence',k:'官方',sum:'Essex 的印第安纳州富兰克林工厂扩建 6.2 万平方英尺；自述该厂是北美最大混动车型项目唯一的电磁线供应商。'});
  S('e24',{t:'江西金力永磁科技股份有限公司年度报告2024',p:'金力永磁 2024 年年报（港交所披露易）',d:'2025-03-28',u:'https://www.hkexnews.hk/listedco/listconews/sehk/2025/0411/2025041101702_c.pdf',k:'官方',sum:'年报自述：产品被全球前十大新能源汽车生产商用于生产驱动电机。'});
  S('e25',{t:'Proterial and FEV Jointly Validate xEV Traction Motor Concept Using Amorphous Alloy',p:'Proterial 新闻稿',d:'2026-10-05',u:'https://www.proterial.com/e/press/2026/n1005.html',k:'官方',sum:'Proterial 与 FEV 联合验证一种电驱电机方案，用无重稀土磁体配非晶合金铁芯；给出的是仿真结果。'});
  S('e26',{t:'Factbox-Auto companies face shortages due to China\'s rare earth restrictions',p:'路透社（Investing.com 转载）',d:'2025-06-05',u:'https://www.investing.com/news/stock-market-news/factboxauto-companies-face-shortages-due-to-chinas-rare-earth-restrictions-4083471',k:'媒体',sum:'铃木自 2025 年 5 月 26 日因零部件短缺暂停 Swift 生产；两位知情人士称与中国稀土出口限制有关，铃木未置评。'});
  S('e27',{t:'Implications: Tesla Announces Next Generation Rare-Earth-Free PMSM',p:'Adamas Intelligence',d:'2023-03-03',u:'https://www.adamasintel.com/tesla-rare-earth-free-motor/',k:'机构',sum:'特斯拉在 2023 年投资者日称下一代永磁同步电机不使用稀土永磁体。'});
  S('e28',{t:'Posco to expand steel used to make EV motors',p:'Korea JoongAng Daily',d:'2021-11-15',u:'https://www.koreajoongangdaily.com/business/posco-to-expand-steel-used-to-make-ev-motors/11404778',k:'媒体',sum:'浦项制铁投 1 万亿韩元，计划到 2025 年把电工钢年产能从 10 万吨扩到 40 万吨（2021 年的规划）。'});
  S('e29',{t:'蓝黛科技集团股份有限公司2024年年度报告摘要',p:'蓝黛科技 2024 年年报摘要（巨潮资讯网）',d:'2025',u:'http://static.cninfo.com.cn/finalpage/2025-03-28/1222923659.PDF',k:'官方',sum:'年报自述：持续加大以新能源汽车电驱系统高精密齿轮和轴为核心的产业投入。'});
  S('e30',{t:'NSK Expands Lineup of Electrical Erosion Resistant Bearings for eAxles',p:'NSK 新闻稿',d:'2023-03-28',u:'https://www.nsk.com/company/news/2023/nsk-expands-lineup-of-electrical-erosion-resistant-bearings-for-eaxles/',k:'官方',sum:'NSK 为电驱桥推出喷涂树脂绝缘层的轴承，自述比陶瓷球轴承便宜；另有能在冷却油里导电的导电刷。'});
  S('e31',{t:'Allegro MicroSystems Introduces High-Bandwidth Current Sensor Technologies Enabling High-Performance Power Conversion',p:'Allegro MicroSystems 新闻稿',d:'2024-02-06',u:'https://investors.allegromicro.com/node/9151/pdf',k:'官方',sum:'Allegro 的 ACS37030/32 电流传感器，面向电动车等场合的氮化镓和碳化硅功率转换。'});

  ST('edrv_unit','775.8 万套','2024 年中国新能源乘用车电驱装机（NE时代）','e5');
  ST('edrv_unit','25.6%','弗迪动力 2025 年驱动电机装机份额（盖世）','e4');
  ST('edrv_motor','95%','2026 年前 9 个月主驱电机里扁线的占比（盖世）','e21');
  ST('edrv_mod','约 50%','2025 年碳化硅上游产能利用率（Yole）','e16');
  F('edrv_unit','housing','NE时代统计：2024 年全年中国新能源乘用车电驱动系统装机 775.8 万套，同比增长 41.72%。','e5');
  F('edrv_unit','stator','盖世汽车研究院：2025 年弗迪动力驱动电机装机 381.1 万套，份额 25.6%，排第一。比亚迪自己造车也自己造电驱。','e4');
  F('edrv_unit','inverter','盖世汽车研究院：2024 年电控装机里，弗迪动力 31.3%、汇川联合动力 9.2%、联合电子 7.1%，三家合计接近一半。','e6');
  F('edrv_unit','housing','麦格纳在 CES 2024 发布下一代 800V 电驱，自述实际行驶效率最高 93%。','e3');
  U('edrv_unit','stator','弗迪动力（比亚迪）','中国','驱动电机，2025 年装机 381.1 万套，自供为主','B',['e4']);
  U('edrv_unit','inverter','弗迪动力（比亚迪）','中国','电机控制器，2024 年份额 31.3%','B',['e6']);
  U('edrv_unit','inverter','汇川联合动力','中国','电机控制器，2024 年份额 9.2%，第三方供应商','B',['e6']);
  U('edrv_unit','inverter','联合电子 UAES','中国','电机控制器，2024 年份额 7.1%','B',['e6']);
  U('edrv_unit','housing','麦格纳 Magna','加拿大','800V 电驱总成，第三方供应商','A',['e3']);

  F('edrv_inv','pmod','安森美 2024 年 7 月与大众集团签多年协议，成为其下一代牵引逆变器整套功率盒方案的主要供应商。','e8');
  F('edrv_inv','pmod','罗姆 2024 年 9 月与联合汽车电子签了碳化硅功率器件的长期供货协议。','e9');
  U('edrv_inv','pmod','安森美 onsemi','美国','碳化硅功率盒，大众集团下一代牵引逆变器主要供应商','A',['e8']);
  U('edrv_inv','pmod','罗姆 ROHM','日本','碳化硅功率器件，与联合汽车电子长期供货','A',['e9']);
  F('edrv_inv','dclink','TDK 2026 年 9 月推出的 B3272 系列母线薄膜电容：800 到 1200 伏直流，壳温最高 135℃ 下可连续工作，应用里列了牵引逆变器。','e20');
  F('edrv_inv','dclink','法拉电子年报自述：在新能源汽车、光伏、储能等领域销售收入和市场份额持续提升。','e19');
  U('edrv_inv','dclink','TDK','日本','车规母线薄膜电容 B3272 系列','A',['e20']);
  U('edrv_inv','dclink','法拉电子','中国','薄膜电容，年报自述','B',['e19']);
  F('edrv_inv','cursense','Allegro 的 ACS37030/32 电流传感器面向电动车里的氮化镓和碳化硅功率转换。开关越快，电流采样也得跟得上。','e31');
  U('edrv_inv','cursense','Allegro MicroSystems','美国','电流传感器 ACS37030/32','A',['e31']);

  F('edrv_mod','die','Yole 的判断：2025 年碳化硅上游环节的产能利用率降到约 50%，器件产线约 70%。这个行业眼下是建多了。','e16');
  F('edrv_mod','die','TrendForce 2024 年 10 月的报道：8 英寸碳化硅衬底报价跌到约 1500 美元一片，预计 2025 年一季度降到 1000 美元（预测）。','e15');
  F('edrv_mod','die','三安光电与意法半导体在重庆的 8 英寸碳化硅合资厂 2025 年 2 月 27 日投产。','e7');
  F('edrv_mod','die','博世拿到美国商务部最多 2.25 亿美元 CHIPS 直接资助，加州罗斯维尔工厂已开始 200 毫米碳化硅样品生产。','e10');
  F('edrv_mod','die','国内 8 英寸也在上量：芯联集成年报称 2025 年 8 英寸碳化硅已量产出货；士兰微厦门 8 英寸产线 2025 年 2 月封顶，一期投资 70 亿元。',['e11','e12']);
  F('edrv_mod','die','衬底这头：天岳先进中报自述 8 英寸导电型衬底已量产、12 英寸正快速起量；电装和三菱电机 2023 年各出 5 亿美元入股 Coherent 的碳化硅业务。',['e13','e14']);
  U('edrv_mod','die','意法半导体 / 三安光电','瑞士 / 中国','重庆 8 英寸碳化硅合资厂，2025 年 2 月投产','B',['e7']);
  U('edrv_mod','die','博世 Bosch','德国','200 毫米碳化硅，美国罗斯维尔工厂','A',['e10']);
  U('edrv_mod','die','芯联集成','中国','8 英寸碳化硅器件代工，年报自述已量产','B',['e11']);
  U('edrv_mod','die','士兰微','中国','8 英寸碳化硅功率器件芯片，厦门产线在建','A',['e12']);
  U('edrv_mod','die','天岳先进','中国','碳化硅衬底，8 英寸量产','B',['e13']);
  U('edrv_mod','die','Coherent','美国','碳化硅衬底与外延，电装、三菱电机入股','A',['e14']);
  F('edrv_mod','sinter','贺利氏电子 2024 年推出无铅无卤的银烧结浆料 mAgic PE360，用于功率模块的大面积烧结。','e18');
  U('edrv_mod','sinter','贺利氏电子 Heraeus','德国','银烧结浆料 mAgic PE360','A',['e18']);
  F('edrv_mod','amb','博敏电子年报自述：已向汽车电子与激光雷达客户批量供应陶瓷衬板，配套多款量产车型。原文没有说明是哪种陶瓷。','e17');
  U('edrv_mod','amb','博敏电子','中国','陶瓷衬板，年报自述','B',['e17']);

  F('edrv_motor','hairpin','盖世汽车研究院：2026 年 1 到 9 月主驱电机里扁线的占比突破 95%。扁线替代圆线这件事，基本做完了。','e21');
  F('edrv_motor','jacket','同一份统计里，油冷的渗透率接近 60%。','e21');
  F('edrv_motor','hairpin','Essex 扩建了印第安纳州富兰克林工厂 6.2 万平方英尺，自述该厂是北美最大混动车型项目唯一的电磁线供应商。','e23');
  U('edrv_motor','hairpin','金杯电工','中国','扁电磁线，年报自述位于细分行业头部','B',['e22']);
  U('edrv_motor','hairpin','Essex Solutions','美国','车用电磁线，富兰克林工厂','A',['e23']);
  F('edrv_motor','magnet','金力永磁年报自述：产品被全球前十大新能源汽车生产商用于生产驱动电机。','e24');
  F('edrv_motor','magnet','磁钢离不开稀土，这是软肋。路透报道铃木自 2025 年 5 月 26 日因零部件短缺暂停 Swift 生产，两位知情人士说与中国稀土出口限制有关，铃木未置评。','e26');
  F('edrv_motor','magnet','另一头是想办法少用：特斯拉在 2023 年投资者日说下一代永磁电机不用稀土永磁体；Proterial 与 FEV 在 2026 年验证了无重稀土磁体配非晶铁芯的方案，公布的是仿真结果。',['e27','e25']);
  U('edrv_motor','magnet','金力永磁','中国','高性能钕铁硼磁钢','A',['e24']);
  U('edrv_motor','magnet','Proterial（原日立金属）','日本','无重稀土烧结钕铁硼磁体','A',['e25']);
  F('edrv_motor','core','浦项制铁 2021 年宣布投 1 万亿韩元，计划到 2025 年把电工钢年产能从 10 万吨扩到 40 万吨。这是当年的规划，是否如期完成本条来源没有覆盖。','e28');
  U('edrv_motor','core','浦项制铁 POSCO','韩国','电工钢（硅钢）','B',['e28']);
  F('edrv_motor','bearing','逆变器的高频开关会在轴承上打出电蚀。NSK 的办法是给轴承喷一层树脂绝缘，自述比陶瓷球轴承便宜。','e30');
  U('edrv_motor','bearing','NSK','日本','绝缘涂层轴承与导电刷','A',['e30']);

  F('edrv_gear','bearing','NSK 为电驱桥推出喷涂树脂绝缘层的轴承，还有能在冷却油里保持导电的导电刷。','e30');
  U('edrv_gear','bearing','NSK','日本','电驱桥轴承','A',['e30']);
  F('edrv_gear','inter','蓝黛科技年报自述：持续加大以新能源汽车电驱系统高精密齿轮和轴为核心的产业投入。','e29');
  U('edrv_gear','inter','蓝黛科技','中国','电驱齿轮与轴，年报自述','B',['e29']);

  TL('2023-03-01','motor','特斯拉投资者日：下一代永磁电机不用稀土永磁体。','e27');
  TL('2023-10-10','sic','电装、三菱电机各出 5 亿美元入股 Coherent 的碳化硅业务。','e14');
  TL('2024-01-09','unit','麦格纳发布下一代 800V 电驱。','e3');
  TL('2024-07-22','sic','安森美成为大众集团下一代牵引逆变器功率盒的主要供应商。','e8');
  TL('2024-09-05','sic','罗姆与联合汽车电子签碳化硅长期供货协议。','e9');
  TL('2025-02-12','market','NE时代：2024 年中国新能源乘用车电驱装机 775.8 万套。','e5');
  TL('2025-02-27','sic','三安与意法半导体的重庆 8 英寸碳化硅厂投产。','e7');
  TL('2025-05-26','motor','铃木暂停 Swift 生产，路透称与稀土出口限制有关。','e26');
  TL('2025-12-18','sic','Yole：碳化硅上游产能利用率降到约 50%。','e16');
  TL('2026-02-10','market','盖世：2025 年弗迪动力驱动电机份额 25.6%。','e4');
  TL('2026-07-13','sic','博世获最多 2.25 亿美元 CHIPS 资助，200 毫米碳化硅开始样品生产。','e10');
  TL('2026-11-24','motor','盖世：主驱电机扁线占比突破 95%，油冷接近 60%。','e21');
  S('e32',{t:'eDrive Platform SELECT for highly efficient electric drives - ZF',p:'采埃孚官网',d:'2026-11-24',u:'https://www.zf.com/products/en/cars/edrive/select.html',k:'官方',sum:'采埃孚自述：为 SELECT 电驱平台自研了电机、功率电子、减速齿轮和软件等模块。'});
  S('e33',{t:'BorgWarner Secures BEV electric Cross Differential Contracts with Three Global OEMs',p:'博格华纳新闻稿',d:'2024-07-31',u:'https://www.borgwarner.com/newsroom/press-releases/2024/07/31/borgwarner-secures-bev-electric-cross-differential-contracts-with-three-global-oems',k:'官方',sum:'博格华纳拿到三家主要车企的电控横向差速器（eXD）合同，其中广汽已开始量产，另两家 2026 年起量产。'});
  S('e34',{t:'Nidec Power Train Systems Develops New EOP to Cool EV Traction Motor System E-Axle',p:'尼得科新闻稿',d:'2023-10-04',u:'https://www.nidec.com/v=1777635197/files/topics/34061_ext_3_en_0.pdf',k:'官方',sum:'尼得科子公司开发出用于冷却电驱桥的新型电子油泵，自述质量比原有产品减半。'});
  S('e35',{t:'Aptiv Unifies Interconnect Portfolio Under a Single Global Brand',p:'安波福官网',d:'2026-09-01',u:'https://www.aptiv.com/en/newsroom/article/aptiv-unifies-interconnect-portfolio-under-a-single-global-brand',k:'官方',sum:'安波福把原 Intercable Automotive Solutions 更名为 Aptiv High-Voltage Technologies，自述是高压母排的主要供应商。'});
  S('e36',{t:'Magnetic sensors: TDK presents new redundant analog TMR angle sensor for safety-relevant applications',p:'TDK 新闻稿',d:'2024-06-20',u:'https://www.tdk.com/en/news_center/press/20240620_01.html',k:'官方',sum:'TDK 推出冗余模拟 TMR 角度传感器 TAS8240，所列应用之一是在电驱桥和牵引电机上替代旋变。'});
  S('e37',{t:'NSK Expands Lineup of Electrical Erosion Resistant Bearings for eAxles',p:'日本精工 NSK 新闻稿',d:'2023-03-28',u:'https://www.nsk.com/company/news/2023/nsk-expands-lineup-of-electrical-erosion-resistant-bearings-for-eaxles/',k:'官方',sum:'NSK 扩充面向电驱桥的抗电蚀轴承产品，并给出到 2030 年 75 亿日元的销售目标。'});
  S('e38',{t:'Nexteer Debuts Driveline Innovations, Expands Portfolio',p:'耐世特新闻稿',d:'2025-04-21',u:'https://www.nexteer.com/release/nexteer-debuts-driveline-innovations-expands-portfolio/',k:'官方',sum:'耐世特发布端面花键车轴，与端面花键轮毂匹配，自述可消除起步咔嗒声，部分情形下有助减重。'});
  S('e39',{t:'Schaeffler to showcase expanded portfolio of electrification, chassis, and software solutions at IAA MOBILITY',p:'舍弗勒官网',d:'2025-08-19',u:'https://www.schaeffler.com/en/media/press-releases/press-releases-detail.jsp?id=88120833',k:'官方',sum:'舍弗勒 EMR4 电驱桥：壳体和变速箱（含驻车锁止单元）由舍弗勒供应，电机、逆变器和软件来自原纬湃科技。'});
  S('e40',{t:'Rogers Corporation Announces New Factory in Monterrey, Mexico',p:'罗杰斯新闻稿',d:'2024-02-22',u:'https://www.rogerscorp.com/news/2024/rogers-corporation-announces-new-factory-in-monterrey-mexico',k:'官方',sum:'罗杰斯在墨西哥蒙特雷租下工厂做母排制造和工程服务，一期计划 2024 年底完工；ROLINX 母排面向电动和混动汽车等市场。'});
  S('e41',{t:'Modine Selected as Thermal Solutions Supplier for GILLIG Hybrid-Electric Bus Platform',p:'摩丁投资者关系新闻稿',d:'2024-10-22',u:'https://investors.modine.com/news/news-details/2024/Modine-Selected-as-Thermal-Solutions-Supplier-for-GILLIG-Hybrid-Electric-Bus-Platform/default.aspx',k:'官方',sum:'摩丁向客车厂 GILLIG 的混动客车供应电池热管理系统和逆变器冷却模块，2023 年以来已交付超过 100 辆。'});
  S('e42',{t:'NXP and ZF Collaborate on SiC-Based Traction Inverters to Boost Electric Vehicle Powertrains',p:'恩智浦新闻稿',d:'2024-06-04',u:'https://www.nxp.com/company/about-nxp/newsroom/NW-NXP-AND-ZF-COLLABORATE-ON-SIC-BASED',k:'官方',sum:'恩智浦与采埃孚合作开发碳化硅牵引逆变器方案，采用 GD316x 高压隔离栅极驱动芯片，自述短路保护时间低于 1 微秒。'});
  S('e43',{t:'HVR®280: High-voltage connectors for electric vehicle applications',p:'罗森伯格官网',d:'2026-05-21',u:'https://raj.rosenberger.com/fileadmin/content/headquarter/News/2026/2605_Rosenberger_HVR280_EN.pdf',k:'官方',sum:'罗森伯格 HVR280 高压连接器：最高 1200 伏直流，85 摄氏度下最高 310 安，用于电池包、逆变器、配电单元和驱动单元。'});
  S('e44',{t:'TE Connectivity launches new product portfolio for automotive ECUs to accelerate SDV and E/E architectural transformation',p:'泰科电子新闻稿',d:'2025-10-02',u:'https://www.te.com/en/about-te/news-center/indeco-press-release.html',k:'官方',sum:'泰科电子发布车用设备内部连接器组合，含板对板、线对板、柔性板对板和线对线，所列应用包括车载充电机、逆变器和直流变换器。'});
  S('e45',{t:'南京泉峰汽车精密技术股份有限公司2024年年度报告',p:'泉峰汽车定期报告',d:'页面未标日期',u:'http://static.cninfo.com.cn/finalpage/2025-04-25/1223284404.PDF',k:'官方',sum:'泉峰汽车自述：新能源汽车零部件含电机壳体组件、电控壳体组件、电池构件、智能驾驶壳体等，新能源业务收入 13.92 亿元。'});
  S('e46',{t:'ROHM\'s New Compact, Highly Reliable Package Added to Automotive 40V/60V MOSFET Lineup',p:'罗姆新闻稿',d:'2026-02-18',u:'https://www.rohm.com/news-detail?news-title=2026-02-18_news_mosfet&defaultGroupId=false',k:'官方',sum:'罗姆在车规 40 伏和 60 伏 MOSFET 的 HPLF5060 封装里用铜夹互连替代引线键合。'});
  S('e47',{t:'Heraeus Electronics to Debut New Silver Sinter Paste for Module Attach Applications at PCIM Europe',p:'贺利氏电子官网',d:'2024-05-20',u:'https://www.heraeus-electronics.com/en/news-and-insights/insights/heraeus-electronics-to-debut-new-silver-sinter-paste-for-module-attach-applications-at-pcim--europe/',k:'官方',sum:'贺利氏电子推出用于大面积烧结的银烧结浆料 mAgic PE360，自述散热优于传统焊接，典型热导率不低于 200 瓦每米开。'});
  S('e48',{t:'CPS Technologies Announces $12 Million Contract with Semiconductor OEM',p:'CPS Technologies 新闻稿',d:'2024-10-30',u:'https://cpstechnologysolutions.com/cps-12-million-contract/',k:'官方',sum:'CPS Technologies 从一家长期客户拿到约 1,200 万美元订单，供应铝碳化硅功率模块组件，用于高铁、风电和电动及混动汽车。'});
  S('e49',{t:'Partnership for Quality and Innovation: Diehl Metal Applications and Eberhard AG Combine Their Expertise',p:'代傲官网',d:'2025-11-18',u:'https://new.diehl.com/group/en/press-media/news/Partnership-for-Quality-and-Innovation-Diehl-Metal-Applications-and-Eberhard-AG-Combine-Their-Expertise',k:'官方',sum:'代傲金属应用自述：提供含 DMA EE 系列和 EloPin 在内的压接区产品组合，做无焊连接。'});
  S('e50',{t:'Temperature Sensors: TDK launches high-reliability automotive NTC thermistors rated for +175 °C',p:'TDK 新闻稿',d:'2026-02-17',u:'https://www.tdk.com/en/news_center/press/20260217_01.html',k:'官方',sum:'TDK 扩充车规 NTCSP 系列 NTC 热敏电阻，用导电胶贴装，最高工作温度 175 摄氏度，2026 年 2 月开始量产。'});
  S('e51',{t:'Development of High-Tg Epoxy Molding Compounds for Next-Generation SiC Power Modules',p:'住友电木新闻稿',d:'2026-06-01',u:'https://www.sumibe.co.jp/english/topics/2026/it-materials/0428_01/index.html',k:'官方',sum:'住友电木开发出面向下一代碳化硅功率模块的环氧塑封料 SUMIKON EME-G785 系列，自述玻璃化转变温度 230 摄氏度，已开始量产。'});
  S('e52',{t:'COHERENT TO SHOWCASE PORTFOLIO OF PATENTED SOLUTIONS FOR HIGH-PERFORMANCE JOINING APPLICATIONS AT UPCOMING TRADE SHOWS',p:'相干公司新闻稿',d:'2023-06-23',u:'https://www.coherent.com/news/press-releases/coherent-to-showcase-portfolio-of-patented-solutions-for-high-performance-joining-applications-at-upcoming-trade-shows',k:'官方',sum:'相干推出 HighLight FL-ARM 光纤激光器和 HIGHmotion 远程焊接头，自述可对电工级铜做深熔、几乎无飞溅、超低气孔率的焊接，应用含电机。'});
  S('e53',{t:'烟台民士达特种纸业股份有限公司投资者关系活动记录表',p:'民士达投资者关系活动记录表',d:'2026-10-21',u:'http://dataclouds.cninfo.com.cn/sjother2/bse_onmarket/2026/2026-10-21/71e6287037eb60e9624560415244d746.pdf',k:'官方',sum:'民士达披露：前三季度其产品在新能源汽车领域继续保持 20% 以上增长。'});
  S('e54',{t:'Interplex Showcases Latest Motor Stator Busbar for EV Motors',p:'Interplex 新闻稿（PR Newswire）',d:'2023-08-29',u:'https://www.prnewswire.com/news-releases/interplex-showcases-latest-motor-stator-busbar-for-ev-motors-301904657.html',k:'官方',sum:'Interplex 在 2023 年北美电池展上推出电动汽车电机定子汇流排，有三相和六相方案。'});
  S('e55',{t:'Commercial electric vehicles are in demand in China – Feintool participates with important e-motor core order',p:'法因图尔新闻稿',d:'2025-04-03',u:'https://ml-eu.globenewswire.com/Resource/Download/b50b03f0-d246-4d88-a449-2bbb6ddce9c3',k:'官方',sum:'法因图尔在中国拿到电机定转子订单，全生命周期金额预计 3,000 万瑞士法郎，用于皮卡、厢式车和轻卡，计划 2025 年下半年量产。'});
  S('e56',{t:'Rotor Shafts in Modular Design for Electric Trucks',p:'Hirschvogel 官网',d:'2023',u:'https://www.hirschvogel.com/fileadmin/editor/05_News_Media/Downloads/Media/2305_ATZextraHeavyDuty_Hirschvogel_en.pdf',k:'官方',sum:'Hirschvogel 为 140 到 360 千瓦功率段开发了模块化多段式空心转子轴，自述最多可减重 9 公斤。'});
  S('e57',{t:'广东鸿图科技股份有限公司2024年年度报告摘要',p:'广东鸿图 2024 年年报',d:'2025-04-29',u:'https://static.cninfo.com.cn/finalpage/2025-04-29/1223380995.PDF',k:'官方',sum:'广东鸿图自述：新能源三电压铸件含多合一电机壳、变速器壳体、离合器壳体、侧盖、电控箱体、逆变器支架。'});
  S('e58',{t:'Melexis Expands Pico-Resolver Family with 5V Variant for Compact Motor Applications',p:'迈来芯官网',d:'2026-09-01',u:'https://www.melexis.com/en/news/2026/1sep2026-melexis-expands-pico-resolver-family-with-5v-variant-for-compact-motor-applications',k:'官方',sum:'迈来芯推出 5 伏微型旋变传感器 MLX90381，面向汽车、替代出行和机器人电机，自述转速可超过 50,000 转每分。'});
  S('e59',{t:'浙江双环传动机械股份有限公司2025年年度报告摘要',p:'双环传动 2025 年年报',d:'2026-04-24',u:'https://static.cninfo.com.cn/finalpage/2026-04-24/1225170752.PDF',k:'官方',sum:'双环传动自述：减速器齿轮与电机轴或供给“三合一”电驱动厂商，或供给车企的电驱动工厂。'});
  S('e60',{t:'关于全资子公司投资建设汽车差速器总成生产基地建设项目二期工程的公告',p:'豪能股份公告',d:'2026-03-18',u:'http://static.cninfo.com.cn/finalpage/2026-03-18/1225013447.PDF',k:'官方',sum:'豪能股份公告：计划投资 4 亿元建汽车差速器总成生产基地二期。'});
  S('e61',{t:'宁波旭升集团股份有限公司2025年年度报告',p:'旭升集团 2025 年年报',d:'2026-04-23',u:'http://static.cninfo.com.cn/finalpage/2026-04-23/1225146565.PDF',k:'官方',sum:'旭升集团自述：推进镁合金半固态注射成型，围绕电驱系统壳体、机器人结构件等产品做研发和客户验证。'});
  S('e62',{t:'BorgWarner Wins Major Program with Next Generation Integrated Drive Module Technology',p:'博格华纳新闻稿',d:'2026-08-04',u:'https://www.borgwarner.com/newsroom/press-releases/2026/08/04/borgwarner-wins-major-program-with-next-generation-integrated-drive-module-technology',k:'官方',sum:'博格华纳拿到一家全球车企的下一代集成电驱模块项目，含集成驻车系统，预计 2027 年投产。'});
  S('e63',{t:'Stefa HiSpin EV40: A Pioneering Precision-Engineered Seal for High-Speed Electric Motors',p:'特瑞堡密封系统新闻稿',d:'2025-04-15',u:'https://www.trelleborg.com/en/seals/news-and-events/news/stefa-hispin-ev40',k:'官方',sum:'特瑞堡发布径向轴封 Stefa HiSpin EV40，面向高线速度；自述在 20,130 转每分（约 40 米每秒）下做了 240 小时耐久测试。'});
  S('e64',{t:'重庆溯联塑胶股份有限公司2024年半年度报告',p:'溯联股份 2024 年半年报',d:'2024-08-21',u:'http://static.cninfo.com.cn/finalpage/2024-08-23/1220948464.PDF',k:'官方',sum:'溯联股份自述：在开发一系列用于电机油冷和低空飞行器的新产品。'});
  S('e65',{t:'戈尔发布适用于电驱系统的新一代GORE汽车防水透气产品系列',p:'戈尔中国官网',d:'2026-09-04',u:'https://www.gore.com.cn/news-events',k:'官方',sum:'戈尔推出面向汽车电驱系统的新一代防水透气产品，自述透气量更大、耐油气寿命更长，并有国产化供应链。'});

  F('edrv_unit','gearbox','采埃孚自述：SELECT 电驱平台的电机、功率电子、减速齿轮和软件等模块都是自研。','e32');
  F('edrv_unit','diff','差速器也在电控化。博格华纳的电控横向差速器拿到三家主要车企的合同，广汽已开始量产。','e33');
  F('edrv_unit','oilpump','油冷电驱要配电子油泵。尼得科 2023 年开发出给电驱桥冷却用的新款，自述质量比原有产品减半。','e34');
  F('edrv_unit','hvbus','安波福把收购来的 Intercable 汽车业务更名为 Aptiv High-Voltage Technologies，自述是高压母排的主要供应商。','e35');
  F('edrv_unit','resolver','旋变有了替代者：TDK 的冗余 TMR 角度传感器把“在电驱桥和牵引电机上替代旋变”列为应用之一。','e36');
  F('edrv_unit','bearing','逆变器高频开关会让轴承电蚀。NSK 2023 年扩充了面向电驱桥的抗电蚀轴承。','e37');
  F('edrv_unit','output','耐世特 2025 年发布端面花键车轴，自述可消除起步咔嗒声。','e38');
  F('edrv_unit','park','驻车锁止通常做在减速器里。舍弗勒 EMR4 的壳体和变速箱（含驻车锁止单元）自供，电机和逆变器来自原纬湃科技。','e39');
  F('edrv_inv','busbar','罗杰斯在墨西哥蒙特雷设厂做叠层母排，一期计划 2024 年底完工。','e40');
  F('edrv_inv','cooler','逆变器冷却可以单独成模块外购：摩丁给 GILLIG 的混动客车供逆变器冷却模块。','e41');
  F('edrv_inv','gate','恩智浦与采埃孚合作的碳化硅逆变器方案用 GD316x 隔离栅极驱动芯片，自述短路保护时间低于 1 微秒。','e42');
  F('edrv_inv','hvconn','高压连接器的量级：罗森伯格 HVR280 最高 1200 伏直流，85 摄氏度下最高 310 安。','e43');
  F('edrv_inv','lvconn','泰科电子的设备内部连接器组合含板对板、线对板、柔性板对板和线对线，逆变器在所列应用里。','e44');
  F('edrv_inv','case','电控壳体是铝压铸件。泉峰汽车自述新能源零部件含电机壳体组件和电控壳体组件。','e45');
  F('edrv_mod','clip','铜夹互连在替代引线键合。罗姆把它用在车规 40 伏和 60 伏 MOSFET 的 HPLF5060 封装里。','e46');
  F('edrv_mod','solder','芯片贴装从焊料转向银烧结。贺利氏的大面积烧结浆料自述热导率不低于 200 瓦每米开。','e47');
  F('edrv_mod','baseplate','铝碳化硅是基板材料之一。CPS Technologies 2024 年拿到约 1,200 万美元订单，用途含电动及混动汽车。','e48');
  F('edrv_mod','pins','信号端子常用压接针，不用焊。代傲金属应用供应 DMA EE 系列和 EloPin。','e49');
  F('edrv_mod','ntc','模块里的测温元件：TDK 的车规 NTC 热敏电阻用导电胶贴装，最高工作温度 175 摄氏度。','e50');
  F('edrv_mod','mold','碳化硅模块工作温度更高，对塑封料要求也高。住友电木的 EME-G785 系列自述玻璃化转变温度 230 摄氏度。','e51');
  F('edrv_motor','weld','扁线端部靠激光焊。相干的光纤激光器加远程焊接头，自述可对电工级铜做深熔、几乎无飞溅的焊接。','e52');
  F('edrv_motor','paper','槽绝缘用芳纶纸。民士达披露 2026 年前三季度新能源汽车领域继续保持 20% 以上增长。','e53');
  F('edrv_motor','busring','Interplex 供应电机定子汇流排，有三相和六相方案。','e54');
  F('edrv_motor','rotorcore','法因图尔 2025 年在中国拿到定转子订单，全生命周期约 3,000 万瑞士法郎。','e55');
  F('edrv_motor','shaft','转子轴在做空心化。Hirschvogel 的多段式空心轴自述最多减重 9 公斤。','e56');
  F('edrv_motor','endplate','广东鸿图自述三电压铸件含多合一电机壳、侧盖、电控箱体等。','e57');
  F('edrv_motor','resolver','迈来芯 2026 年推出 5 伏微型旋变传感器，自述转速可超过 50,000 转每分。','e58');
  F('edrv_gear','input','双环传动自述：减速器齿轮和电机轴供给“三合一”电驱动厂商或车企自己的电驱动工厂。','e59');
  F('edrv_gear','diff','豪能股份 2026 年 3 月公告投 4 亿元建差速器总成基地二期。','e60');
  F('edrv_gear','case','壳体材料在试镁合金：旭升集团自述围绕电驱系统壳体做镁合金半固态成型的研发和客户验证。','e61');
  F('edrv_gear','park','博格华纳 2026 年拿到的集成电驱模块项目带集成驻车系统，预计 2027 年投产。','e62');
  F('edrv_gear','seal','电机转速上去后油封线速度很高。特瑞堡的 EV40 轴封自述在约 40 米每秒下做了 240 小时耐久测试。','e63');
  F('edrv_gear','oilguide','溯联股份自述在开发用于电机油冷的流体管路新产品。','e64');
  F('edrv_gear','breather','戈尔 2026 年推出面向电驱系统的新一代防水透气产品。','e65');
  U('edrv_unit','diff','博格华纳','美国','电控横向差速器','B',['e33']);
  U('edrv_unit','oilpump','尼得科','日本','电子油泵','B',['e34']);
  U('edrv_unit','hvbus','安波福','爱尔兰','高压母排','B',['e35']);
  U('edrv_unit','resolver','TDK','日本','TMR 角度传感器','B',['e36']);
  U('edrv_unit','bearing','日本精工 NSK','日本','抗电蚀轴承','B',['e37']);
  U('edrv_unit','output','耐世特','美国','端面花键车轴','B',['e38']);
  U('edrv_unit','park','舍弗勒','德国','壳体、变速箱与驻车锁止单元','B',['e39']);
  U('edrv_inv','busbar','罗杰斯','美国','ROLINX 叠层母排','B',['e40']);
  U('edrv_inv','cooler','摩丁','美国','逆变器冷却模块','B',['e41']);
  U('edrv_inv','gate','恩智浦','荷兰','隔离栅极驱动芯片','B',['e42']);
  U('edrv_inv','hvconn','罗森伯格','德国','高压连接器','B',['e43']);
  U('edrv_inv','lvconn','泰科电子','瑞士','设备内部连接器','B',['e44']);
  U('edrv_inv','case','泉峰汽车','中国','电控壳体组件','B',['e45']);
  U('edrv_mod','clip','罗姆','日本','铜夹互连封装','B',['e46']);
  U('edrv_mod','solder','贺利氏电子','德国','银烧结浆料','B',['e47']);
  U('edrv_mod','baseplate','CPS Technologies','美国','铝碳化硅基板','B',['e48']);
  U('edrv_mod','pins','代傲金属应用','德国','压接针','B',['e49']);
  U('edrv_mod','ntc','TDK','日本','NTC 热敏电阻','B',['e50']);
  U('edrv_mod','mold','住友电木','日本','环氧塑封料','B',['e51']);
  U('edrv_motor','weld','相干','美国','激光焊接设备','B',['e52']);
  U('edrv_motor','paper','民士达','中国','芳纶纸','B',['e53']);
  U('edrv_motor','busring','Interplex','新加坡','定子汇流排','B',['e54']);
  U('edrv_motor','rotorcore','法因图尔','瑞士','定转子铁芯','B',['e55']);
  U('edrv_motor','shaft','Hirschvogel','德国','空心转子轴','B',['e56']);
  U('edrv_motor','endplate','广东鸿图','中国','电机壳、侧盖压铸件','B',['e57']);
  U('edrv_motor','resolver','迈来芯','比利时','旋变传感器芯片','B',['e58']);
  U('edrv_gear','input','双环传动','中国','减速器齿轮与电机轴','B',['e59']);
  U('edrv_gear','diff','豪能股份','中国','差速器总成','B',['e60']);
  U('edrv_gear','case','旭升集团','中国','电驱壳体（镁合金在验证）','C',['e61']);
  U('edrv_gear','park','博格华纳','美国','集成驻车系统','B',['e62']);
  U('edrv_gear','seal','特瑞堡密封系统','瑞典','高速轴封','B',['e63']);
  U('edrv_gear','oilguide','溯联股份','中国','油冷管路（在研）','C',['e64']);
  U('edrv_gear','breather','戈尔','美国','防水透气产品','B',['e65']);
  TL('2024-06-04','sic','恩智浦与采埃孚宣布合作开发碳化硅牵引逆变器方案。','e42');
  TL('2024-07-31','unit','博格华纳拿到三家车企的电控横向差速器合同。','e33');
  TL('2025-04-03','motor','法因图尔在中国拿到约 3,000 万瑞士法郎的定转子订单。','e55');
  TL('2026-06-01','sic','住友电木发布面向碳化硅模块的高耐热塑封料。','e51');
  TL('2026-08-04','unit','博格华纳拿到下一代集成电驱模块项目，预计 2027 年投产。','e62');
  })(T._api);

  TIMELINE.sort((a,b)=>a[0]<b[0]?-1:1);
  delete T._api;
})();
