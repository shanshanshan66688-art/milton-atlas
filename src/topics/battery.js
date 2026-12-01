/* 课题：动力电池包。骨架在前，事实、供应商、来源在回查原文后由文件后半部分的 F()/S()/R() 填入。 */
(function(){
  const SRC={};
  const part=(id,name,en,qty,blurb,chain,take,drill)=>({id,name,en,qty,blurb,facts:[],chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup:[],rep:[],take,drill});
  const LEVELS={
   batt_pack:{name:'电池包',en:'Traction battery pack',scale:'示意模型，通用的方形电芯无模组结构，未按真实尺寸',view:[.55,.4,.75],
    intro:'一辆电动车最贵的一个零件。掀开上盖，里面是一排排电芯，上面压着采样和汇流的母排，下面垫着水冷板，角落里是管通断的配电盒和管测量的主控板。这几年的变化主要是一件事：把模组这层壳去掉，让电芯直接进箱体。',
    stats:[],
    parts:[
     part('cells','电芯阵列','Cell array','几十到两百多颗','整包的主体，重量和成本的大头都在这里。无模组结构下，电芯直接粘在箱体或冷板上，自己也承担一部分结构强度。',['正极、负极、隔膜、电解液、壳体与顶盖','电芯制造','电池包与整车'],'包的参数表其实是电芯的参数表。包厂能做的是少浪费一点体积，把电芯的本事尽量原样送到车上。','batt_cell'),
     part('tray','下箱体','Lower tray','1 个','铝型材拼焊或一体压铸的托盘，四周是边框，中间有横梁，底下是防石击的护板。它既装电芯，也是车身地板的一部分。',['铝锭、铝型材、钢板','挤压、搅拌摩擦焊、压铸、涂装','电池包厂或整车厂'],'箱体是汽车零部件厂切进电池的入口，工艺是老本行：挤型材、焊接、做气密。车身和电池包合成一体之后，这块的归属在车厂和电池厂之间来回摆。'),
     part('cover','上盖','Top cover','1 个','盖住电芯的一层薄壳，钢板冲压、铝板或者复合材料模压。要密封，着火时要扛得住一阵。',['钢板、铝板、玻纤与树脂','冲压、模压','电池包厂'],'材料选择跟着热失控法规走：烧得穿烧不穿，比轻几公斤更要紧。'),
     part('ccs','集成母排','Cells contact system','每排电芯 1 条','压在电芯顶上的一条板子：铝巴片把电芯一颗颗串起来，上面的柔性线路把每颗的电压和温度送回主控。',['铝排、柔性线路板或扁平线缆、塑料支架','热压或吸塑集成、激光焊','电池包厂'],'把过去的线束和巴片合成一个件，省工时。看点是采样线路用哪种工艺做，柔性线路板、扁平线缆和模切方案各有人用。'),
     part('coldplate','液冷板','Liquid cold plate','1 至数块','冲压钎焊的铝板，里面走冷却液。放在电芯底下、顶上或者夹在两排电芯的大面之间。',['铝板带、钎料','冲压、钎焊、检漏','电池包厂'],'快充功率越高，冷板越要贴到电芯的大面上去。位置从底部挪到侧面，是这几年最实在的变化。'),
     part('aerogel','电芯间隔热垫','Thermal barrier pads','每两颗电芯之间 1 片','夹在电芯之间的薄垫，平时吸收电芯的膨胀，出事时挡住热量往隔壁传。常见的是气凝胶毡，也有云母和陶瓷化硅胶。',['气凝胶、云母、硅橡胶','复合、模切、封装','电池包厂'],'一片不起眼的垫子，对着的是“不起火不爆炸”这条硬指标。'),
     part('glue','结构胶与导热胶','Adhesives','全包','把电芯粘在箱体和冷板上的胶。结构胶管强度，导热胶管把热送到冷板。',['聚氨酯、环氧、丙烯酸树脂，导热填料','配胶','电池包厂涂胶工位'],'去掉模组以后，胶从辅料变成了结构件。副作用是电芯粘死了，拆修更难。'),
     part('bdu','高压配电盒','Battery disconnect unit','1 个','包里的总闸。主正主负两只继电器、预充回路、熔断器和电流传感器都在这个盒子里。',['继电器、熔断器、分流器或霍尔传感器、铜排','装配','电池包厂'],'电压从 400 伏升到 800 伏乃至更高，这个盒子里的每个件都要换代。出事时负责快速断开的那几样最受关注。'),
     part('bms','电池管理主控','BMS controller','1 块主板加若干采样单元','看着每一颗电芯的电压和温度，算还剩多少电，决定能充多快，出问题时下令断开。',['模拟前端芯片、主控芯片、隔离与通信器件','电路板贴装、软件','电池包厂或整车厂'],'硬件不贵，值钱的是算法和数据。车厂大多把这块握在自己手里。'),
     part('hvconn','高压接口与维修开关','HV connectors & service disconnect','数个','电池包对外的几个口：给电驱的、给快充的、低压通信的，外加一个检修时手动断开的开关。',['铜合金端子、工程塑料、屏蔽件','连接器制造','电池包厂'],'快充电流往上走，连接器的发热成了限制项。'),
     part('valve','防爆平衡阀','Vent valves','数个','平时让包里包外的气压平衡，不让水汽进来；电芯喷气时一下子打开泄压。',['防水透气膜、弹簧、塑料或金属壳体','装配、气密检测','电池包厂'],'小件，但热失控时气往哪走、走多快，靠它定。')]},

   batt_cell:{name:'方形电芯',en:'Prismatic cell',scale:'示意模型，方形铝壳电芯，未按真实尺寸',view:[.6,.3,.7],
    intro:'把一颗方形电芯拆开：外面是铝壳和顶盖，里面是卷好或叠好的极片组，靠极耳和转接片连到顶盖的极柱上，最后灌进电解液封死。结构件看着简单，安全上的几道保险都做在顶盖上。',
    stats:[],
    parts:[
     part('jellyroll','卷芯或叠片芯','Electrode assembly','1 至 4 个','正极片、隔膜、负极片一层层叠起来或卷起来的那一坨，电就存在这里。',['正负极材料、隔膜、铜箔铝箔','涂布、辊压、分切、卷绕或叠片','电芯厂装配段'],'电芯的容量、寿命、快充能力，基本在这里定了。往下拆就是材料。','batt_elec'),
     part('can','铝壳','Aluminum can','1 个','一个拉伸出来的薄壁铝盒，壁厚不到一毫米。',['铝板带','冲压拉伸、清洗','电芯厂'],'精密冲压的规模生意。电芯越做越长、越薄，壳体的拉伸难度跟着涨。'),
     part('lid','顶盖板','Cap plate','1 个','封住壳口的盖板，极柱、防爆阀、注液孔都装在上面。和壳体用激光焊一圈封死。',['铝板、塑料件、密封圈','冲压、注塑、铆接、激光焊','电芯厂'],'一块盖板上集成了二三十个零件，是结构件里价值最高的一样。'),
     part('terminal','极柱','Terminals','正负各 1 个','电流进出电芯的两个口。',['铝、铜铝复合材料、密封圈','铆接或摩擦焊','顶盖厂'],'负极这边要把铜和铝接到一起，是个老难题。'),
     part('ventdisc','防爆阀片','Vent disc','1 个','顶盖上一片刻了痕的薄铝片。内压高到一定程度就从刻痕处撕开放气。',['铝箔','刻痕、激光焊','顶盖厂'],'开启压力要准，早了漏液，晚了炸壳。'),
     part('sealpin','注液孔密封钉','Fill-port seal','1 个','电解液从注液孔灌进去，化成之后用一颗小钉焊死。',['铝','冲压、激光焊','电芯厂'],'最后一道密封。焊不好，前面全白做。'),
     part('collector','转接片','Current collector tab','正负各 1 片','极柱下面的一片金属，把卷芯的极耳接到极柱上。',['铝带、铜带','冲压、超声焊、激光焊','电芯厂'],'电流都要从这一片过，快充时它是个发热点。'),
     part('tab','极耳','Electrode tabs','每个卷芯两组','极片边上留白的箔，几十层叠在一起焊到转接片上。',['铜箔、铝箔（来自极片本身）','模切或激光切、超声预焊','电芯厂'],'极耳怎么切、从哪边出，决定了内阻。多极耳和全极耳都是在这上面做文章。'),
     part('insul','内绝缘膜与底托板','Inner insulation wrap','1 套','包在卷芯外面的一层塑料膜，底下垫一块托板，不让极片碰到铝壳。',['聚丙烯、聚酯薄膜','模切、热熔包覆','电芯厂'],'便宜，但少了它就短路。'),
     part('lyte','电解液','Electrolyte','每颗几百克到一公斤多','锂离子在正负极之间来回跑的那条路。溶剂里溶着锂盐，再加几样添加剂。',['六氟磷酸锂、碳酸酯溶剂、添加剂','配制、注液','电芯厂'],'配方里量最小的添加剂，往往最值钱。'),
     part('film','外包绝缘膜','Outer insulation film','1 层','贴在铝壳外面的一层绝缘膜，行业里习惯叫蓝膜。新的做法是改成喷涂或紫外固化涂层。',['聚酯薄膜、压敏胶、绝缘涂料','包膜或喷涂','电芯厂'],'电压越高，这层绝缘越要紧。从贴膜改喷涂，是 800 伏带出来的工艺变化。')]},

   batt_elec:{name:'极片与隔膜',en:'Electrodes & separator',scale:'微观示意，厚度方向大幅夸张',view:[.5,.35,.8],
    intro:'把卷芯里的一个重复单元放大几千倍：铝箔上涂着正极颗粒，铜箔上涂着石墨，中间隔一层带孔的塑料膜，孔隙里泡满电解液。电池材料行业的四大主材，说的就是这几层。',
    stats:[],
    parts:[
     part('cathode','正极涂层','Cathode coating','铝箔两面','一层压实的颗粒。磷酸铁锂是纳米颗粒团成的小球，三元是十来微米的球形颗粒。锂平时住在这里。',['锂盐、磷酸铁或镍钴锰前驱体','烧结、粉碎、包覆','电芯厂涂布工序'],'电芯成本里占比最大的一项。铁锂和三元的此消彼长，是过去五年这个行业的主线。'),
     part('alfoil','铝箔','Aluminum foil','每片正极 1 层','正极的集流体，十来微米厚，负责把电子收集起来送出去。',['铝锭、铝板带','箔轧、分切','电芯厂'],'成熟的大宗加工品，比的是厚度一致性和表面干净程度。'),
     part('anode','负极涂层','Anode coating','铜箔两面','片状或球状的石墨颗粒，充电时锂离子钻进石墨层间。为了多装一点，有的掺进少量硅。',['石油焦、针状焦、天然鳞片石墨、硅烷气','石墨化、包覆造粒、气相沉积','电芯厂涂布工序'],'石墨化是耗电大户，产地跟着便宜的电走。硅碳是这里唯一还在快速变的地方。'),
     part('cufoil','铜箔','Copper foil','每片负极 1 层','负极的集流体，现在主流是 6 微米上下，还在往薄做。',['阴极铜、硫酸','电解生箔、表面处理、分切','电芯厂'],'薄一微米就省一截重量，但更容易断带。复合集流体想用塑料膜镀铜来替它，量产一直不顺。'),
     part('sep','隔膜基膜','Separator base film','每层电极之间 1 层','一张十微米左右的聚乙烯或聚丙烯薄膜，上面全是亚微米的孔。离子能过，电子不能过。',['聚乙烯、聚丙烯树脂、白油','湿法或干法拉伸成孔','电芯厂'],'四大主材里设备投入最重、扩产最慢的一样，良率拉开了厂家之间的差距。'),
     part('ceramic','陶瓷涂覆层','Ceramic coating','隔膜单面或双面','在基膜上再涂一层氧化铝或勃姆石细粉，有的还加一层胶。电芯过热时基膜会缩，这层能撑住。',['勃姆石、氧化铝、聚偏氟乙烯、芳纶','涂覆','电芯厂'],'基膜越薄，越离不开涂覆。涂什么、谁来涂，是隔膜厂和电芯厂之间的一道分界。'),
     part('binder','粘结剂','Binder','占涂层百分之一到三','把颗粒粘在一起、粘在箔上的高分子。正极多用聚偏氟乙烯，负极多用丁苯橡胶和羧甲基纤维素。',['含氟单体、丁二烯、苯乙烯、纤维素','聚合','电芯厂搅拌工序'],'用量很小，但正极这一种和含氟化工、溶剂回收绑在一起，是干法电极想绕开的东西。'),
     part('cnt','导电剂','Conductive additive','占涂层百分之一上下','掺在颗粒之间的炭黑和碳纳米管，给电子搭桥。',['乙炔、丙烯、催化剂','裂解、气相生长、分散成浆','电芯厂搅拌工序'],'磷酸铁锂自己导电差，对导电剂更依赖。碳纳米管替炭黑是一条稳定的小趋势。'),
     part('sei','界面膜','SEI layer','负极颗粒表面','电芯第一次充电时，电解液在石墨表面分解，长出的一层几纳米到几十纳米的膜。它不是买来的材料，是化成工序做出来的。',['电解液添加剂','化成、老化','电芯厂后段'],'这层膜长得好不好，决定了电芯能用多少年。它把添加剂配方和化成设备连在了一起。'),
     part('lyte','电解液','Electrolyte','充满所有孔隙','泡在极片和隔膜孔隙里的液体。',['锂盐、溶剂、添加剂','配制','电芯厂注液工序'],'固态电池要换掉的就是它和隔膜。在那之前，新型锂盐是添加比例慢慢往上走的一样。')]},

   batt_coat:{name:'涂布机',en:'Electrode coating line',scale:'示意模型，一条单层挤压涂布线，长度大幅压缩',view:[.45,.35,.82],
    intro:'电芯工厂前段最大的一台设备，也是定产能的那一台。浆料从模头的一条窄缝里挤出来，均匀地铺在飞跑的箔材上，再进几十米长的烘箱烤干。涂得匀不匀，后面的工序都补不回来。',
    stats:[],
    parts:[
     part('die','狭缝挤压模头','Slot die','每面 1 个','两块精磨的钢板夹着一片垫片，中间留一条几百微米的缝。浆料从这条缝里挤出来。',['模具钢、硬质合金','精密磨削、研磨','涂布机厂'],'整条线上精度要求最高的一个件。长期由日本和美国的几家做，国内涂布机厂这几年在自己做。'),
     part('tank','浆料供给系统','Slurry feed','1 套','缓存罐、螺杆泵、过滤器和除铁器。把搅拌好的浆料稳稳地送到模头。',['泵、阀、过滤器、不锈钢罐','系统集成','电芯厂'],'泵的脉动会直接印到涂层上。'),
     part('backroll','背辊','Backing roll','每个模头 1 根','箔材绕着它走，模头对着它涂。它的圆跳动只有一两微米。',['合金钢','精密磨削、镀铬','涂布机厂'],'辊子的精度就是涂层厚度的精度。'),
     part('web','箔材走带','Foil web','连续','铜箔或铝箔从放卷到收卷的整条路，张力要一直稳住。',['铜箔、铝箔','纠偏、张力控制','电芯厂'],'速度从每分钟几十米提到上百米，断带和起皱就成了主要矛盾。'),
     part('unwind','放卷机','Unwinder','1 台','把成卷的箔材放出来，换卷时自动接带不停机。',['伺服电机、气胀轴','装配','电芯厂'],'通用机构，各家差别不大。'),
     part('oven','悬浮烘箱','Flotation oven','多节，合计几十米','上下两排风嘴吹出热风，把极片托在半空中烤，溶剂从里往外蒸发。',['风机、换热器、保温板','钣金、总装','电芯厂'],'整条线最占地、最耗能的一段。电极厂房有多长，是它定的。干法电极想整个取消它。'),
     part('nmp','溶剂回收','NMP recovery','1 套','正极用的溶剂有毒又贵，烘箱排风要送去冷凝、吸收，回收再用。',['换热器、转轮、精馏塔','系统集成','电芯厂'],'一套跟着正极涂布机走的附属化工装置。'),
     part('gauge','面密度测量仪','Areal density gauge','涂布前后各 1 台','一个探头在极片上方来回扫，用射线量出每平方米涂了多少克，实时反馈给模头。',['射线源、探测器','整机集成','涂布机厂或电芯厂'],'涂布的眼睛。闭环控制靠它。'),
     part('ccd','瑕疵检测相机','Defect inspection camera','数台','线扫相机盯着极片表面，找划痕、漏涂、颗粒。',['线扫相机、光源、图像算法','系统集成','电芯厂'],'机器视觉在电池厂里用得最多的一个工位。'),
     part('rewind','收卷机','Rewinder','1 台','把烤干的极片卷起来，送去辊压。',['伺服电机、气胀轴','装配','电芯厂'],'通用机构。'),
     part('frame','机架与电控','Frame & controls','1 套','机架、电柜和整线的控制系统。',['型钢、伺服驱动、可编程控制器','总装调试','电芯厂'],'电控件大多外购，设备厂的本事在调试。')]},

   batt_cyl:{parent:'batt_pack',name:'大圆柱电芯',en:'Large cylindrical cell',scale:'示意模型，46 毫米直径一类的全极耳圆柱电芯',view:[.6,.3,.7],
    intro:'另一条路线：把电芯做成直径 46 毫米的大圆柱。钢壳结实，卷绕快，难处在怎么把电流引出来。办法是不留单独的极耳，把极片边缘整圈揉平当极耳用。这条路喊了五年，量产比预想的慢。',
    stats:[],
    parts:[
     part('jellyroll','卷芯','Jelly roll','1 个','正负极片和隔膜卷成的一根圆柱，极片有好几米长。',['正负极材料、隔膜、箔材','涂布、辊压、分切、卷绕','电芯厂'],'圆柱只能卷不能叠，卷绕速度是它的优势。'),
     part('tabless','全极耳端面','Tabless ends','上下各 1 个','极片边缘留白的箔材先切成一片片小瓣，卷好后朝中心压倒，叠成一个平面。',['铜箔、铝箔（来自极片本身）','激光切极耳、揉平或折叠','电芯厂'],'整条技术路线的核心。电流走的路从几米缩到了几厘米，但揉平时掉下的金属屑是个麻烦。'),
     part('ccplate','集流盘','Current collector plates','正负各 1 片','一片带花纹的金属盘，激光焊在揉平的端面上，把电流汇到一起。',['铜带、铝带','冲压、激光焊','电芯厂'],'这道激光焊要穿过好多层箔又不能烧到隔膜，是良率的关口。'),
     part('can','钢壳','Steel can','1 个','预镀镍的钢带拉伸成的圆筒。',['预镀镍钢带','冲压拉伸','电芯厂'],'钢壳比铝壳硬，能憋住更高的内压，电芯之间也更不容易连着烧。'),
     part('terminal','铆接极柱','Riveted terminal','1 个','正极从壳底中心铆出来，这样正负极都在同一头，方便成组。',['铝、铜','铆接','电芯厂'],'正负同侧，让包里的汇流排只用走一面。'),
     part('gasket','绝缘密封垫','Insulating gasket','1 个','垫在极柱和钢壳之间，隔开正负，同时密封。',['氟塑料、聚丙烯','注塑','电芯厂'],'小件，要耐电解液泡十几年。'),
     part('cap','封口盖板','Cap with vent score','1 个','封住开口那一头的盖板，上面刻了一圈防爆刻痕。',['钢带或铝带','冲压、刻痕、滚槽封口或激光焊','电芯厂'],'泄压方向朝下，是大圆柱电池包热安全设计的出发点。'),
     part('pin','中心孔','Center pin','1 个','卷针抽走后留下的中心孔，注液和排气都走这里。',['不锈钢管（如有）','卷绕','电芯厂'],'看着是个空洞，其实是工艺通道。'),
     part('insul','上下绝缘片','Insulator discs','2 片','卷芯两头各垫一片，防止端面碰到壳体。',['聚酯、聚酰亚胺','模切','电芯厂'],'便宜的保险。'),
     part('lyte','电解液','Electrolyte','每颗几十克','和方形电芯里的是同一类东西。',['锂盐、溶剂、添加剂','配制、注液','电芯厂'],'大圆柱浸润慢，注液是产线节拍的短板之一。')]}
  };
  LEVELS.batt_pack.parts.push(Object.assign(part('cylroute','另一条路线：大圆柱','Alternative: large cylindrical','路线 · 无实体','同一个包，也可以不装方形电芯，改装几百上千颗直径 46 毫米的圆柱电芯。结构和工艺是另一套。',['预镀镍钢带、正负极材料','卷绕、全极耳成形、激光焊','圆柱电池包与整车'],'方形和圆柱不是谁取代谁。圆柱这条线的看点只有一个：全极耳能不能做到又快又不掉屑。','batt_cyl'),{virtual:true}));
  LEVELS.batt_elec.parts.push(Object.assign(part('coating','涂布工序','Coating step','工序 · 无实体','上面这几层不是一层层贴上去的，是把浆料涂在箔材上烤干得来的。干这件事的是涂布机。',['浆料、箔材','涂布、烘干','辊压、分切'],'材料好不好是一回事，涂得匀不匀是另一回事。往下看设备。','batt_coat'),{virtual:true}));
  const ORDER=['batt_pack','batt_cell','batt_elec','batt_coat','batt_cyl'];
  const TIMELINE=[];
  TOPICS.battery={id:'battery',name:'动力电池包',en:'Traction battery pack',root:'batt_pack',
    main:{batt_pack:'batt_cell',batt_cell:'batt_elec',batt_elec:'batt_coat'},
    tl:{pack:'整包',cell:'电芯',mat:'材料',equip:'设备',market:'装机'},tlTitle:'从去掉模组到兆瓦快充',tlSpan:'',SRC,LEVELS,ORDER,TIMELINE};

  /* ===== 以下为核对后的数据 ===== */
  const T=TOPICS.battery;
  const P=(lv,id)=>LEVELS[lv].parts.find(p=>p.id===id);
  T._api={
    src:(id,o)=>{SRC[id]=o;},
    fact:(lv,id,text,s)=>{const p=P(lv,id);p.facts.push([text,s]);[].concat(s).forEach(x=>{if(!p.rep.includes(x))p.rep.push(x);});},
    sup:(lv,id,co,region,role,conf,s)=>{const p=P(lv,id);p.sup.push([co,region,role,conf,s]);s.forEach(x=>{if(!p.rep.includes(x))p.rep.push(x);});},
    stat:(lv,v,label,s)=>LEVELS[lv].stats.push([v,label,s]),
    tl:(d,k,text,s)=>TIMELINE.push([d,k,text,s])
  };
    (function(a){const S=a.src,F=a.fact,U=a.sup,ST=a.stat,TL=a.tl;
  S('b1',{t:'Global EV battery market share in January-September 2026: CATL 39.1%, BYD 15.2%',p:'CnEVPost（转引 SNE Research）',d:'2026-11-02',u:'https://cnevpost.com/2026/11/02/global-ev-battery-market-share-in-jan-sept-2026/',k:'媒体',sum:'SNE Research 口径：2026 年前 9 个月全球电动车电池装机 994.5 GWh，同比增 19.7%。宁德时代 389.2 GWh 占 39.1%，比亚迪 150.9 GWh 占 15.2%，LG 新能源 81.9 GWh 占 8.2%。前十里 7 家中国公司合计 73.0%，3 家韩国公司合计 12.6%。'});
  S('b2',{t:'CATL, BYD gain EV battery share outside China as Korean rivals lose ground',p:'CnEVPost（转引 SNE Research）',d:'2026-11-05',u:'https://cnevpost.com/2026/11/05/catl-byd-gain-ev-battery-share-outside-china/',k:'媒体',sum:'中国以外市场，2026 年前 9 个月装机 426.7 GWh，同比增 24.7%。宁德时代 143.7 GWh 占 33.7%，LG 新能源 69.8 GWh 占 16.4%，比亚迪 45.9 GWh 占 10.8%。韩国三家合计份额从 38.2% 降到 26.5%。'});
  S('b3',{t:'2026年9月国内动力电池装车量87.2GWh 环比增长10.4%',p:'凤凰网汽车（转载易车，数据来自中国汽车动力电池产业创新联盟）',d:'2026-10-15',u:'https://auto.ifeng.com/c/8xFmxAUBEP6',k:'媒体',sum:'电池联盟月度数据：2026 年 9 月国内动力电池装车 87.2 GWh，其中磷酸铁锂 74.5 GWh 占 85.5%，三元 12.3 GWh 占 14.1%。前 9 个月累计 576.3 GWh，磷酸铁锂占 82.8%。'});
  S('b4',{t:'CATL launches CTP 3.0 battery "Qilin," achieves the highest integration level in the world',p:'宁德时代新闻稿（PR Newswire / 共同社 PR Wire）',d:'2022-06-23',u:'https://kyodonewsprwire.jp/release/202206242941',k:'官方',sum:'麒麟电池自述：体积利用率 72%，三元系统能量密度 255 Wh/kg、磷酸铁锂系统 160 Wh/kg；把液冷件放到相邻电芯之间，换热面积增至四倍；预计 2023 年量产。'});
  S('b5',{t:'BYD Unveils Super e-Platform with Megawatt Flash Charging for Electric Vehicles, Matching Refueling Speeds',p:'比亚迪官网',d:'2025-03-17',u:'https://www.byd.com/us/news-list/BYD-Unveils-Super-e-Platform-Megawatt-Flash-Charging-Electric-Vehicles-Matching-Refueling-Speeds',k:'官方',sum:'超级 e 平台自述：全域 1000 伏，闪充电池充电电流 1000 安、倍率 10C、功率 1 兆瓦；汉 L 充 5 分钟补 400 公里；量产 3 万转电机；自研碳化硅功率芯片耐压 1500 伏；计划在中国建 4000 多座兆瓦闪充站。'});
  S('b6',{t:'CATL presents three new battery breakthroughs at ‘Super Tech Day’',p:'electrive',d:'2025-04-22',u:'https://www.electrive.com/2025/04/22/catl-presents-three-new-battery-breakthroughs-at-super-tech-day/',k:'媒体',sum:'宁德时代科技日：第二代神行峰值倍率 12C、峰值功率最高 1.3 兆瓦，按中国工况 5 分钟补 520 公里；钠离子电池 Naxtra 能量密度 175 Wh/kg；骁遥双核电池。'});
  S('b7',{t:'CATL unveils Shenxing Pro LFP battery for Europe',p:'electrive',d:'2025-09-08',u:'https://www.electrive.com/2025/09/08/catl-unveils-shenxing-pro-lfp-battery-for-europe',k:'媒体',sum:'面向欧洲的神行 Pro 两个版本：长寿命长续航版 WLTP 758 公里、寿命 12 年或 100 万公里；超充版 WLTP 683 公里、峰值 12C。两者都带系统级的 NP 3.0 热失控不蔓延设计。'});
  S('b8',{t:'Tesla produces 100 millionth battery cell, here’s what it means',p:'Electrek',d:'2024-09-16',u:'https://electrek.co/2024/09/16/tesla-produced-100-millionth-battery-cell-heres-what-it-means/',k:'媒体',sum:'特斯拉宣布第 1 亿颗 4680 电芯下线。此前的节点是 2022 年 2 月第 100 万颗、2023 年 6 月第 1000 万颗。文章称一个月前特斯拉说做出了首批干法正极的 4680 样品。'});

  ST('batt_pack','994.5 GWh','2026 年前 9 个月全球装机（SNE Research）','b1');
  ST('batt_pack','39.1%','宁德时代的全球份额','b1');
  ST('batt_pack','85.5%','2026 年 9 月国内装车中磷酸铁锂的占比','b3');
  ST('batt_pack','72%','麒麟电池自述的体积利用率','b4');

  F('batt_pack','cells','SNE Research 的统计：2026 年前 9 个月全球电动车电池装机 994.5 GWh，同比增长 19.7%；9 月单月 145.1 GWh。','b1');
  F('batt_pack','cells','同一份统计里，前十名有 7 家中国公司，合计份额 73.0%；3 家韩国公司合计 12.6%，比上年同期少 4.1 个百分点。','b1');
  F('batt_pack','cells','只看中国以外的市场，前 9 个月装机 426.7 GWh，宁德时代 33.7% 排第一，LG 新能源 16.4% 第二，比亚迪 10.8% 第三。','b2');
  F('batt_pack','cells','中国汽车动力电池产业创新联盟的数据：2026 年 9 月国内装车 87.2 GWh，磷酸铁锂 74.5 GWh，占 85.5%；三元 12.3 GWh，占 14.1%。','b3');
  F('batt_pack','cells','宁德时代自述：麒麟电池（第三代无模组技术）体积利用率 72%，三元系统能量密度 255 Wh/kg，磷酸铁锂系统 160 Wh/kg。','b4');
  U('batt_pack','cells','宁德时代 CATL','中国','电芯与电池包，2026 年前 9 个月全球装机 389.2 GWh','B',['b1']);
  U('batt_pack','cells','比亚迪（弗迪电池）','中国','电芯与电池包，自供为主，全球装机 150.9 GWh','B',['b1']);
  U('batt_pack','cells','LG 新能源','韩国','电芯与电池包，全球装机 81.9 GWh','B',['b1']);
  U('batt_pack','cells','国轩高科','中国','全球装机 50.3 GWh','B',['b1']);
  U('batt_pack','cells','中创新航 CALB','中国','全球装机 50.1 GWh','B',['b1']);
  U('batt_pack','cells','亿纬锂能','中国','全球装机 36.0 GWh','B',['b1']);
  U('batt_pack','cells','松下 Panasonic','日本','全球装机 35.6 GWh','B',['b1']);
  U('batt_pack','cells','SK On','韩国','全球装机 28.3 GWh','B',['b1']);
  U('batt_pack','cells','蜂巢能源','中国','全球装机 25.7 GWh','B',['b1']);
  U('batt_pack','cells','瑞浦兰钧','中国','全球装机 24.2 GWh','B',['b1']);
  U('batt_pack','cells','三星 SDI','韩国','中国以外市场装机 15.0 GWh，排第七','B',['b2']);
  F('batt_pack','coldplate','宁德时代自述：麒麟电池把液冷件放在相邻电芯之间，对电芯的大面冷却，换热面积增至四倍，可 5 分钟热启动、10 分钟快充。','b4');
  F('batt_pack','hvconn','比亚迪自述：超级 e 平台把电池、电机、电源、空调等都提到 1000 伏，闪充电池的充电电流 1000 安、倍率 10C、功率 1 兆瓦。','b5');
  F('batt_pack','bdu','比亚迪自述：为兆瓦闪充配套的自研碳化硅功率芯片耐压最高 1500 伏。原文没有提配电盒里的继电器和熔断器用谁的。','b5');
  F('batt_pack','aerogel','据 electrive 报道，宁德时代面向欧洲的神行 Pro 两个版本都带系统级的 NP 3.0（热失控不蔓延）设计，出现热失控后高压供电仍可维持一小时以上。原文没有写用的是什么隔热材料。','b7');
  F('batt_cyl','jellyroll','特斯拉 2024 年 9 月宣布第 1 亿颗 4680 电芯下线；此前是 2022 年 2 月第 100 万颗、2023 年 6 月第 1000 万颗。','b8');
  F('batt_cyl','jellyroll','宁德时代在麒麟电池的新闻稿里拿它和 4680 比：同样的化学体系和包尺寸下，麒麟的电量多 13%。这是方形一方的说法。','b4');
  U('batt_cyl','jellyroll','特斯拉 Tesla','美国','4680 电芯自产，用于 Cybertruck，早期部分用于 Model Y','B',['b8']);

  TL('2022-06-23','pack','宁德时代发布麒麟电池，自述体积利用率 72%，水冷板挪到电芯之间。','b4');
  TL('2024-09-14','cell','特斯拉宣布第 1 亿颗 4680 电芯下线（Electrek 9 月 16 日报道称是“上周末”宣布）。','b8');
  TL('2025-03-17','pack','比亚迪发布超级 e 平台和闪充电池：1000 伏、1000 安、1 兆瓦。','b5');
  TL('2025-04-21','pack','宁德时代科技日发布第二代神行（峰值 12C）和钠离子电池 Naxtra。','b6');
  TL('2025-09-08','pack','宁德时代在欧洲发布神行 Pro 磷酸铁锂电池包。','b7');
  TL('2026-10-15','market','电池联盟：9 月国内装车 87.2 GWh，磷酸铁锂占 85.5%。','b3');
  TL('2026-11-02','market','SNE Research：前 9 个月全球装机 994.5 GWh，宁德时代 39.1%，比亚迪 15.2%。','b1');
  S('b9',{t:'CATL Unveils Shenxing PLUS, Enabling 1,000-km Range and 4C Superfast Charging',p:'宁德时代官网',d:'2024-04-25',u:'https://www.catl.com/en/news/6239.html',k:'官方',sum:'神行 PLUS 磷酸铁锂电池：系统能量密度 205 Wh/kg，续航 1000 公里以上，4C 超充，自述充 10 分钟可跑 600 公里。'});
  S('b10',{t:'CATL Unveils Freevoy Super Hybrid Battery, Heralding a New Era of Sustainable Travel',p:'宁德时代官网',d:'2024-10-24',u:'https://www.catl.com/en/news/6301.html',k:'官方',sum:'骁遥超级增混电池：给增程和插混车用，纯电续航 400 公里以上，支持 4C 超充。'});
  S('b11',{t:'BYD Unveils 2nd Generation Blade Battery and FLASH Charging Technology',p:'比亚迪官网',d:'2026-03-06',u:'https://www.byd.com/za/news-list/byd-unveils-2nd-generation-blade-battery-and-flash-charging-technologyw',k:'官方',sum:'第二代刀片电池与闪充：自述电量从 10% 到 70% 只要 5 分钟。'});
  S('b12',{t:'Tesla, Inc. Third Quarter Update (Q3 2024, Exhibit 99.1)',p:'特斯拉 2024 年三季度股东信',d:'2024-10-23',u:'https://ir.tesla.com/_flysystem/s3/sec/000162828024043432/tsla-20241023-gen.pdf',k:'官方',sum:'已生产第 1 亿颗 4680 电芯，干法正极产线继续推进。'});
  S('b13',{t:'LG Energy Solution to Supply LFP EV Batteries to Renault Group\'s Ampere',p:'LG 新能源新闻稿',d:'2024-07-02',u:'https://news.lgensol.com/company-news/press-releases/2964/',k:'官方',sum:'与雷诺旗下 Ampere 签五年合同，2025 年底到 2030 年供约 39 GWh 磷酸铁锂电池，在波兰工厂生产，约够 59 万辆纯电车。'});
  S('b14',{t:'Panasonic Energy Begins Mass Production at New Automotive Lithium-ion Battery Factory in Kansas, Aiming for Annual Capacity of 32 GWh',p:'松下北美新闻稿',d:'2025-07-14',u:'https://na.panasonic.com/news/panasonic-energy-begins-mass-production-at-new-automotive-lithium-ion-battery-factory-in-kansas-aiming-for-annual-capacity-of-32-gwh-to-accelerate-us-local-production',k:'官方',sum:'堪萨斯新工厂开始量产 2170 电芯；32 GWh 年产能是今后的规划目标。'});
  S('b15',{t:'SK On to unveil upgraded fast-charging solutions at InterBattery 2024',p:'SK On 新闻稿',d:'2024-03-03',u:'http://eng.sk-on.com/company/press_view.asp?idx=138&page=1&schtxt=&CompanyCode=011',k:'官方',sum:'InterBattery 2024 展前预告：Advanced SF 电池能量密度提高 9%，10% 到 80% 的快充时间仍是 18 分钟。'});
  S('b16',{t:'SAMSUNG SDI Begins Production of 46-Series Cylindrical Batteries and Initial Supply for U.S. Customer',p:'三星 SDI 新闻稿',d:'2025-03-31',u:'https://samsungsdi.com/sdi-now/sdi-news/4322.html',k:'官方',sum:'开始量产 46 系大圆柱，首批 4695 模组从越南子公司发给一家美国客户，先用在微出行上；自述是第一家向海外客户供 46 系的韩国电池厂。'});
  S('b17',{t:'From Jan to Dec 2024, Global EV Battery Usage Posted 894.4GWh, a 27.2% YoY Growth',p:'SNE Research',d:'2025-02-11',u:'https://www.sneresearch.com/en/insight/release_view/371/',k:'机构',sum:'2024 年全球电动车电池装机约 894.4 GWh，同比增长 27.2%。'});
  S('b18',{t:'From Jan to Dec 2025, Global EV Battery Usage Posted 1,187GWh, a 31.7% YoY Growth',p:'SNE Research',d:'2026-02-04',u:'https://www.sneresearch.com/en/insight/release_view/586/page/0',k:'机构',sum:'2025 年全球电动车电池装机约 1187 GWh。'});
  S('b19',{t:'2024全年动力电池装车量数据出炉！',p:'OFweek（数据来自中国汽车动力电池产业创新联盟）',d:'2025-01-14',u:'https://libattery.ofweek.com/2025-01/ART-36001-8120-30655448.html',k:'媒体',sum:'2024 年国内动力电池装车 548.4 GWh，同比增长 41.5%；磷酸铁锂 409.0 GWh，占 74.6%。'});
  S('b20',{t:'2025 年国内动力电池装车量 769.7GWh，同比增长 40.4%',p:'IT之家（数据来自中国汽车动力电池产业创新联盟）',d:'2026-01-16',u:'https://www.ithome.com/0/913/849.htm',k:'媒体',sum:'2025 年国内磷酸铁锂电池累计装车 625.3 GWh，占总装车量 81.2%，同比增长 52.9%。'});
  S('b21',{t:'深圳壹连科技股份有限公司2025年年度报告',p:'壹连科技公告（巨潮资讯网）',d:'2026-04',u:'https://static.cninfo.com.cn/finalpage/2026-04-29/1225282903.pdf',k:'官方',sum:'电芯连接组件厂商自述研发方向：800V 以上高压连接、铝代铜、集成化 CCS、FPC 高密度布线；研发投入 1.72 亿元。'});
  S('b22',{t:'锁定磷酸铁锂供应量并支持产能扩建，宁德时代向富临精工预付15亿元',p:'凤凰网财经（转述富临精工公告）',d:'2025-09-19',u:'https://finance.ifeng.com/c/8mmefkKdhvH',k:'媒体',sum:'宁德时代向富临精工子公司江西升华预付 15 亿元，锁定磷酸铁锂正极供应并支持扩产。'});
  S('b23',{t:'Slowdown in EV growth significantly impacts 2024 outlook for Umicore\'s Battery Materials activities',p:'优美科 Umicore 新闻稿',d:'2024-06-12',u:'https://www.umicore.com/en/media/newsroom/slowdown-in-ev-growth-significantly-impacts-2024-outlook-for-umicores-battery-materials-activities/',k:'官方',sum:'电动车增速放缓，优美科预计 2024 年电池材料出货量与上年持平或略低，并下调该业务盈利预期。'});
  S('b25',{t:'Group14 Closes US$463M Series D Funding Round and Acquires 100% Ownership of BAM Factory in South Korea from SK, Inc.',p:'Group14 新闻稿',d:'2025-08-20',u:'https://group14.technology/resources/press-releases/group14-closes-us463m-series-d-funding-round-and-acquires-100-ownership-of-bam-factory-in-south-korea-from-sk-inc/',k:'官方',sum:'Group14 完成 4.63 亿美元 D 轮融资（SK 领投），并全资拿下韩国尚州的硅碳负极工厂；该厂 2024 年 9 月起向 100 多家电池客户交付 SCC55。'});
  S('b26',{t:'星源材质：2025年年度报告',p:'新浪财经（星源材质 2025 年年报）',d:'2026-03-31',u:'http://money.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=300568&id=12045288',k:'官方',sum:'年报写 2025 年中国锂电隔膜出货 338.5 亿平方米，同比增长 55.7%。'});
  S('b27',{t:'Asahi Kasei Battery Separator Corporation Breaks Ground on Lithium-ion Battery Separator Plant in the Niagara Region',p:'旭化成新闻稿',d:'2024-11-18',u:'https://www.asahi-kasei.com/news/2024/e241118',k:'官方',sum:'旭化成在加拿大安大略省的隔膜工厂动工，计划与本田合资运营，预计 2027 年开始商业化生产，一期约 7 亿平方米涂覆隔膜。'});
  S('b28',{t:'天赐材料：2025年年度报告',p:'新浪财经（天赐材料 2025 年年报）',d:'2026-03-10',u:'https://money.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=002709&id=11987698',k:'官方',sum:'2025 年电解液销售超过 72 万吨，同比增长约 44%；同时直接外售六氟磷酸锂、LiFSI 和添加剂。'});
  S('b29',{t:'多氟多：2025年年度报告',p:'新浪财经（多氟多 2025 年年报）',d:'2026-04-16',u:'https://vip.stock.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=002407&id=12095675',k:'官方',sum:'年报引 ICC 鑫椤锂电数据：2025 年全球六氟磷酸锂出货 27.9 万吨，同比增长 35%；国内产能全球占比 75% 以上。'});
  S('b30',{t:'Accelerating North American Expansion: Volta Energy Solutions Canada Secures \'Supply Chain Resilience Fund\' for Battery Copper Foil Plant',p:'CNW（Volta Energy Solutions Canada 新闻稿）',d:'2025-12-15',u:'https://www.newswire.ca/news-releases/accelerating-north-american-expansion-volta-energy-solutions-canada-secures-supply-chain-resilience-fund-for-battery-copper-foil-plant-867671323.html',k:'官方',sum:'Solus 旗下 Volta 加拿大公司预计获得约 1.4 亿美元供应链韧性基金，用于魁北克电池铜箔工厂；初期年产 2.5 万吨，可扩到 6.3 万吨。'});
  S('b31',{t:'泛亚微透：2025年半年度报告',p:'泛亚微透 2025 年半年度报告（港交所披露易转载）',d:'2025-08-27',u:'http://money.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=688386&id=11365964',k:'官方',sum:'自述已建成气凝胶量产线，与 ePTFE 膜复合，解决传统气凝胶易碎、掉粉的问题。'});
  S('b32',{t:'敏实集团2025年中期业绩公告（披露易PDF）',p:'敏实集团 2025 年中期业绩公告（港交所披露易）',d:'2025-08-27',u:'https://www.hkexnews.hk/listedco/listconews/sehk/2025/0827/2025082702000_c.pdf',k:'官方',sum:'电池盒分部 2025 年上半年收入约 35.8 亿元人民币，上年同期约 23.9 亿元。'});
  S('b33',{t:'NXP Introduces Battery Cell Controller IC Designed for Lifetime Performance and Battery Pack Safety in EVs and Energy Storage Systems',p:'恩智浦 NXP 新闻稿',d:'2023-11-14',u:'https://www.nxp.com/company/about-nxp/newsroom/NW-NXP-INTRODUCES-BATTERY-CELL-CONTROLLER',k:'官方',sum:'MC33774：18 通道电池采样前端芯片，支持 ASIL D，电芯电压测量精度最低 0.8 mV。'});
  S('b34',{t:'无锡先导智能装备股份有限公司2024年年度报告',p:'先导智能 2024 年年报（巨潮资讯网）',d:'2025-04',u:'https://static.cninfo.com.cn/finalpage/2025-04-29/1223386534.PDF',k:'官方',sum:'自述 2024 年推出全固态电池整线方案，打通全固态电池制造工艺环节。'});
  S('b35',{t:'广东利元亨智能装备股份有限公司2024年年度报告',p:'利元亨公告（巨潮资讯网）',d:'2025-04',u:'http://dataclouds.cninfo.com.cn/shgonggao/2025/2025-04-30/62fa61c924fd11f0ba16fa163e957f7a.pdf',k:'官方',sum:'自述中标头部企业首条硫化物固态电池整线，并拿到头部车企的批量涂布机订单。'});
  S('b36',{t:'Gen6 BMW Technology Details',p:'宝马集团官网',d:'2025-02-21',u:'https://www.bmwgroup.com/en/company/neue-klasse/details-antrieb-der-6--generation.html',k:'官方',sum:'新世代车型第六代电驱：大圆柱电芯比此前的方形电芯能量密度高 20%，高压电池壳体是车身结构的一部分。'});
  S('b37',{t:'LG Energy Solution to Supply Next-Generation 4695 Cylindrical Batteries to Rivian',p:'LG 新能源新闻稿',d:'2024-11-08',u:'https://news.lgensol.com/company-news/press-releases/3351/',k:'官方',sum:'向 Rivian 供 4695 大圆柱电池，五年以上，共 67 GWh；该电芯容量是 2170 的六倍以上。'});
  S('b38',{t:'亿纬锂能：已实现大圆柱电池量产装车超六万台',p:'第一财经',d:'2025-12-15',u:'https://www.yicai.com/news/102958630.html',k:'媒体',sum:'亿纬锂能：截至 2025 年 6 月底大圆柱电池装车超过 6 万台，单车最长跑了 23 万公里以上。'});
  S('b39',{t:'Basic Design of Large Pilot Facility Begins for Commercialization of solid electrolytes for All-Solid-State Batteries in 2027-2028',p:'出光兴产新闻稿',d:'2024-10-28',u:'https://www.idemitsu.com/jp/news/2024/241028_en.pdf',k:'官方',sum:'出光与丰田的硫化物固态电解质大型中试装置：预计 2025 年底前做最终投资决定，2027 年建成（规划）。'});
  S('b40',{t:'QuantumScape and PowerCo Expand Collaboration to Accelerate Solid-State Battery Technology Commercialization',p:'QuantumScape 新闻稿',d:'2025-07-23',u:'https://ir.quantumscape.com/news-releases/news-release-details/quantumscape-and-powerco-expand-collaboration-accelerate-solid',k:'官方',sum:'与大众旗下 PowerCo 扩大合作，加快圣何塞 QSE-5 中试线；PowerCo 两年内最多追加 1.31 亿美元付款（规划）。'});
  S('b41',{t:'上汽清陶首条全固态电池产线已经立项：2025 年底完工，2026 年正式量产 - IT之家',p:'IT之家',d:'2024-05-24',u:'https://m.ithome.com/html/770518.htm',k:'媒体',sum:'上汽清陶首条全固态电池产线立项，计划 2025 年底完工，一期 0.5 GWh，一阶段能量密度 400 Wh/kg 以上（规划）。'});

  ST('batt_pack','1187 GWh','2025 全年全球装机（SNE Research）','b18');
  ST('batt_pack','81.2%','2025 年国内装车中磷酸铁锂的占比','b20');
  F('batt_pack','cells','SNE Research 的全年数：2024 年全球电动车电池装机约 894.4 GWh，同比增长 27.2%；2025 年约 1187 GWh，第一次超过 1000 GWh。',['b17','b18']);
  F('batt_pack','cells','国内口径（电池联盟）：2024 年装车 548.4 GWh，磷酸铁锂占 74.6%；2025 年磷酸铁锂累计 625.3 GWh，占比升到 81.2%。',['b19','b20']);
  F('batt_pack','cells','宁德时代自述：神行 PLUS 磷酸铁锂电池系统能量密度 205 Wh/kg，续航 1000 公里以上，支持 4C 超充，充 10 分钟能跑 600 公里。','b9');
  F('batt_pack','cells','宁德时代 2024 年 10 月发布给增程和插混车用的骁遥电池，自述纯电续航 400 公里以上，也能 4C 超充。','b10');
  F('batt_pack','cells','比亚迪 2026 年 3 月发布第二代刀片电池和闪充，自述电量从 10% 充到 70% 只要 5 分钟。','b11');
  F('batt_pack','cells','LG 新能源和雷诺旗下 Ampere 签了五年合同：2025 年底到 2030 年供约 39 GWh 磷酸铁锂电池，在波兰工厂生产。韩国厂也开始做磷酸铁锂。','b13');
  F('batt_pack','cells','SK On 自述：Advanced SF 电池把能量密度提高 9%，10% 到 80% 的快充时间仍保持 18 分钟。','b15');
  F('batt_pack','cells','松下能源在美国堪萨斯的第二座北美工厂 2025 年 7 月开始量产 2170 电芯，32 GWh 年产能是今后的规划目标。','b14');
  F('batt_pack','ccs','做电芯连接组件的壹连科技在公告里列的研发方向：800V 以上的高压连接、铝代铜减重、集成化 CCS、柔性电路板高密度布线。','b21');
  U('batt_pack','ccs','壹连科技','中国','电芯连接组件（CCS），公司公告自述','B',['b21']);
  F('batt_pack','tray','敏实集团中期业绩公告：电池盒分部 2025 年上半年收入约 35.8 亿元，上年同期约 23.9 亿元，公告称该业务“持续快速增长”。','b32');
  U('batt_pack','tray','敏实集团','中国','铝电池盒（下箱体），业绩公告单列分部','A',['b32']);
  F('batt_pack','aerogel','泛亚微透半年报自述：已建成气凝胶量产线，把二氧化硅气凝胶和 ePTFE 膜复合，解决传统气凝胶易碎、掉粉的问题。','b31');
  U('batt_pack','aerogel','泛亚微透','中国','气凝胶隔热材料，半年报自述','B',['b31']);
  F('batt_pack','bms','恩智浦的 MC33774 是一颗 18 通道的电池采样前端芯片，支持最高的车规功能安全等级 ASIL D，电芯电压测量精度最低 0.8 毫伏。','b33');
  U('batt_pack','bms','恩智浦 NXP','荷兰','电池采样前端芯片（AFE）MC33774','A',['b33']);
  F('batt_pack','cylroute','宝马新世代车型改用大圆柱电芯，官网称比此前的方形电芯能量密度高 20%，电池壳体直接是车身结构的一部分。','b36');

  F('batt_cyl','jellyroll','特斯拉 2024 年三季度股东信：已生产第 1 亿颗 4680 电芯，干法正极产线继续推进。','b12');
  F('batt_cyl','jellyroll','LG 新能源 2024 年 11 月宣布向 Rivian 供 4695 大圆柱电池，五年以上、共 67 GWh；自述这颗电芯的容量是 2170 的六倍以上。','b37');
  F('batt_cyl','jellyroll','三星 SDI 2025 年 3 月开始量产 46 系大圆柱，首批 4695 模组从越南子公司发给一家美国客户，先用在微出行上。','b16');
  F('batt_cyl','jellyroll','据第一财经报道，亿纬锂能截至 2025 年 6 月底大圆柱电池装车超过 6 万台，单车最长跑了 23 万公里以上。','b38');
  F('batt_cyl','can','宝马官网：新世代车型的大圆柱电芯比此前的方形电芯能量密度高 20%。','b36');
  U('batt_cyl','jellyroll','LG 新能源','韩国','4695 大圆柱，供 Rivian，五年以上共 67 GWh','A',['b37']);
  U('batt_cyl','jellyroll','三星 SDI','韩国','46 系大圆柱，2025 年 3 月首批出货','A',['b16']);
  U('batt_cyl','jellyroll','亿纬锂能','中国','46 系大圆柱，已装车超过 6 万台（媒体转述公司披露）','B',['b38']);

  F('batt_elec','cathode','磷酸铁锂在国内装车里的占比两年里从 74.6%（2024）升到 81.2%（2025）。',['b19','b20']);
  F('batt_elec','cathode','2025 年 9 月，宁德时代向富临精工子公司江西升华预付 15 亿元，用来锁定磷酸铁锂正极的供应并支持它扩产。电池厂开始用预付款绑材料厂。','b22');
  F('batt_elec','cathode','欧洲这边是另一番景象：优美科 2024 年 6 月公告说，电动车增速放缓，当年电池材料出货量预计与上年持平或略低。','b23');
  U('batt_elec','cathode','富临精工（江西升华）','中国','磷酸铁锂正极，宁德时代预付 15 亿元锁量','B',['b22']);
  U('batt_elec','cathode','优美科 Umicore','比利时','三元正极与前驱体','A',['b23']);
  F('batt_elec','anode','硅碳负极：Group14 在 2025 年 8 月全资拿下原先与 SK 合资的韩国尚州工厂，自述该厂 2024 年 9 月起向 100 多家电池客户交付硅碳材料 SCC55。','b25');
  U('batt_elec','anode','Group14 Technologies','美国','硅碳负极材料 SCC55，韩国尚州工厂','A',['b25']);
  F('batt_elec','sep','星源材质年报里的行业数：2025 年中国锂电隔膜出货 338.5 亿平方米，同比增长 55.7%。','b26');
  F('batt_elec','sep','旭化成在加拿大安大略省建隔膜工厂，2024 年 11 月动工，计划与本田合资运营，预计 2027 年商业化生产，一期约 7 亿平方米涂覆隔膜（规划）。','b27');
  U('batt_elec','sep','星源材质','中国','锂电隔膜','B',['b26']);
  U('batt_elec','sep','旭化成 Asahi Kasei','日本','湿法隔膜与涂覆隔膜，加拿大工厂在建','A',['b27']);
  F('batt_elec','lyte','天赐材料年报：2025 年电解液销售超过 72 万吨，同比增长约 44%；它还把六氟磷酸锂、LiFSI 和添加剂直接卖给同行。','b28');
  F('batt_elec','lyte','多氟多年报引用的行业数据：2025 年全球六氟磷酸锂出货 27.9 万吨，同比增长 35%，国内产能占全球 75% 以上。','b29');
  F('batt_elec','lyte','固态这条路线还在中试：出光与丰田的硫化物固态电解质装置计划 2027 年建成；QuantumScape 与大众旗下 PowerCo 在加快圣何塞的中试线；上汽清陶的首条全固态产线一期规划 0.5 GWh。这些都是公司公布的计划。',['b39','b40','b41']);
  U('batt_elec','lyte','天赐材料','中国','电解液、六氟磷酸锂、LiFSI、添加剂','A',['b28']);
  U('batt_elec','lyte','多氟多','中国','六氟磷酸锂','B',['b29']);
  U('batt_elec','lyte','出光兴产 Idemitsu','日本','硫化物固态电解质（中试，规划）','B',['b39']);
  F('batt_elec','cufoil','Solus 旗下的 Volta 在加拿大魁北克建电池铜箔工厂，预计拿到约 1.4 亿美元政府基金；初期年产 2.5 万吨，可扩到 6.3 万吨（规划）。','b30');
  U('batt_elec','cufoil','Volta Energy Solutions（Solus 先进材料）','韩国','电池铜箔，魁北克工厂在建','A',['b30']);
  F('batt_elec','coating','先导智能年报自述：2024 年推出全固态电池整线方案。设备厂已经在为下一代工艺备货架。','b34');
  U('batt_elec','coating','先导智能','中国','锂电整线设备（含涂布），年报自述','B',['b34']);
  F('batt_cell','lyte','天赐材料 2025 年电解液销售超过 72 万吨，同比增长约 44%。','b28');
  U('batt_cell','lyte','天赐材料','中国','电解液','A',['b28']);

  F('batt_coat','die','利元亨公告自述：拿到头部车企的批量涂布机订单，并中标头部企业首条硫化物固态电池整线。公告没有点名客户。','b35');
  U('batt_coat','die','利元亨','中国','涂布机与整线设备，公告自述','B',['b35']);
  U('batt_coat','frame','先导智能','中国','锂电整线设备，年报自述','B',['b34']);

  TL('2024-04-25','pack','宁德时代发布神行 PLUS，磷酸铁锂系统能量密度自述 205 Wh/kg。','b9');
  TL('2024-07-02','pack','LG 新能源与雷诺 Ampere 签约供约 39 GWh 磷酸铁锂电池。','b13');
  TL('2024-10-24','pack','宁德时代发布骁遥超级增混电池。','b10');
  TL('2024-11-08','cell','LG 新能源宣布向 Rivian 供 67 GWh 的 4695 大圆柱电池。','b37');
  TL('2024-11-18','mat','旭化成加拿大隔膜工厂动工，预计 2027 年投产（规划）。','b27');
  TL('2025-02-11','market','SNE Research：2024 年全球装机约 894.4 GWh。','b17');
  TL('2025-03-31','cell','三星 SDI 开始量产 46 系大圆柱并首批出货。','b16');
  TL('2025-07-14','cell','松下堪萨斯工厂开始量产 2170 电芯。','b14');
  TL('2025-08-20','mat','Group14 全资拿下韩国尚州硅碳负极工厂。','b25');
  TL('2025-09-19','mat','宁德时代向富临精工子公司预付 15 亿元锁定磷酸铁锂正极。','b22');
  TL('2026-02-04','market','SNE Research：2025 年全球装机约 1187 GWh，首次超过 1000 GWh。','b18');
  TL('2026-03-06','pack','比亚迪发布第二代刀片电池与闪充，自述 10% 到 70% 充 5 分钟。','b11');
  S('b42',{t:'Kautex Secures New Business Award for Pentatonic Battery Enclosure Solution',p:'德事隆新闻稿',d:'2026-06-09',u:'https://investor.textron.com/news-releases/news-details/2026/Kautex-Secures-New-Business-Award-for-Pentatonic-Battery-Enclosure-Solution/default.aspx',k:'官方',sum:'德事隆旗下考泰斯拿到一家车企的电池箱体项目，含上盖、下托盘和热管理方案。'});
  S('b43',{t:'Henkel launches thermal gap filler and thermally conductive adhesive to improve EV battery thermal management',p:'汉高官网',d:'2026-05-12',u:'https://www.henkel.com/press-and-media/press-releases-and-kits/2026-05-12-henkel-launches-thermal-gap-filler-and-thermally-conductive-adhesive-to-improve-ev-battery-thermal-management-2154282',k:'官方',sum:'汉高推出双组分聚氨酯导热粘合剂 Loctite TLB 9270APS，面向电芯直接成包的电池设计。'});
  S('b44',{t:'W. L. Gore & Associates Launches GORE Battery Vents – MultiVent Series at the Battery Show',p:'戈尔官网',d:'2026-10-12',u:'https://www.gore.com/news-events/gore-battery-vents-multivent-series-launch-battery-show',k:'官方',sum:'戈尔推出 MultiVent 系列电池包透气阀，自述把压力平衡、防潮和可复位的热失控泄压做进一个零件。'});
  S('b45',{t:'蜂巢能源亮相CIBF2025：叠片技术引发全球动储市场质变飞跃',p:'蜂巢能源官网',d:'2025-05-19',u:'https://www.svolt.cn/news/189',k:'官方',sum:'蜂巢能源自述：热复合飞叠技术单机效率 0.125 秒每片，空间占用减少 45%、成本降低 53%。'});
  S('b46',{t:'苏州斯莱克精密设备股份有限公司 2025 年年度报告摘要',p:'斯莱克 2025 年年报摘要',d:'2026-04-29',u:'https://static.cninfo.com.cn/finalpage/2026-04-29/1225242545.PDF',k:'官方',sum:'斯莱克自述：用自研高速自动化产线生产新能源电池壳。'});
  S('b47',{t:'联赢激光将自主研发的多波长激光同轴复合焊接技术应用于动力电池极柱、顶盖、密封钉及',p:'联赢激光 2024 年年报',d:'2025-04-15',u:'https://static.cninfo.com.cn/finalpage/2025-04-30/1223418045.PDF',k:'官方',sum:'联赢激光自述：多波长激光同轴复合焊接技术用于动力电池顶盖、密封钉、极柱、软连接等环节。'});
  S('b48',{t:'海目星激光科技集团股份有限公司2024年年度报告',p:'海目星 2024 年年报',d:'2025-04-30',u:'http://dataclouds.cninfo.com.cn/shgonggao/2025/2025-04-30/d16bf63124ee11f094b9fa163e957f7a.pdf',k:'官方',sum:'海目星自述：开发锂电池密封钉焊接注液口深度清洗技术。'});
  S('b49',{t:'宁波震裕科技股份有限公司2022年年度报告全文',p:'震裕科技 2022 年年报',d:'2023-04',u:'http://static.cninfo.com.cn/finalpage/2023-04-01/1216300331.PDF',k:'官方',sum:'震裕科技自述：研究用激光穿透焊接把转接片和铜铝翼连接起来的顶盖新工艺。'});
  S('b50',{t:'江苏裕兴薄膜科技股份有限公司2025年半年度报告全文',p:'裕兴股份 2025 年半年报',d:'2025-08',u:'http://static.cninfo.com.cn/finalpage/2025-08-28/1224594585.PDF',k:'官方',sum:'裕兴股份自述：动力电池用聚酯薄膜用于电池单体、电池组、电池包的绝缘保护。'});
  S('b51',{t:'苏州赛伍应用技术股份有限公司2025年年度报告摘要',p:'赛伍技术 2025 年年报摘要',d:'2026-04-30',u:'https://static.cninfo.com.cn/finalpage/2026-04-30/1225258911.PDF',k:'官方',sum:'赛伍技术自述：电芯结构件业务的主要产品是电芯蓝膜、高剪切蓝膜、终止胶带和防爆阀胶带。'});
  S('b52',{t:'恩捷股份高浸润陶瓷涂覆隔膜，实测究竟如何？',p:'恩捷股份官网',d:'2024-11-21',u:'https://www.semcorp.com/news/company-news/414',k:'官方',sum:'恩捷股份介绍其高浸润陶瓷涂覆隔膜，页面给出的电解液接触角约 7 度，常规陶瓷涂覆约 40 度。'});
  S('b53',{t:'Arkema has decided to increase its PVDF capacity by 15% in North America',p:'阿科玛新闻稿',d:'2025-02-26',u:'https://www.arkema.com/global/en/media/newslist/news/global/investorrelations/2025/20250226-pvdf-capacity-expansion-calvert-city/',k:'官方',sum:'阿科玛决定把北美 PVDF 产能扩大 15%，计划 2026 年年中投产。'});
  S('b54',{t:'江苏天奈科技股份有限公司2024年年度报告',p:'天奈科技 2024 年年报',d:'2025-04-30',u:'https://static.cninfo.com.cn/finalpage/2025-04-30/1223411029.PDF',k:'官方',sum:'天奈科技年报引述：2024 年其碳纳米管导电浆料在中国市场份额为 53.2%。'});
  S('b55',{t:'山东海科新源材料科技股份有限公司 2025 年年度报告全文',p:'海科新源 2025 年年报',d:'2026-04',u:'https://static.cninfo.com.cn/finalpage/2026-04-23/1225154927.PDF',k:'官方',sum:'海科新源自述：添加剂碳酸亚乙烯酯（VC）2025 年批量导入客户并稳定供应。'});
  S('b56',{t:'赢合科技首批高精度双层挤压涂布机，顺利出货德国',p:'赢合科技官网',d:'2024-10-31',u:'https://www.yhwins.com/newsinfo226.html',k:'官方',sum:'赢合科技首批高精度双层挤压涂布机出货德国，自述主辊全跳动不超过 1.5 微米，速度精度 ±0.2%，张力控制精度 ±2.5%。'});
  S('b57',{t:'上海璞泰来新能源科技股份有限公司2024年年度报告',p:'璞泰来 2024 年年报',d:'2025-04-25',u:'https://static.cninfo.com.cn/finalpage/2025-04-26/1223327273.PDF',k:'官方',sum:'璞泰来自述：高速宽幅双面涂布机实现 1,600 毫米幅宽设备稳定生产和批量交付，配卷筒自适应转塔机构。'});
  S('b58',{t:'晶瑞电子材料股份有限公司 2024 年年度报告摘要',p:'晶瑞电材 2024 年年报摘要',d:'2025-04-22',u:'https://static.cninfo.com.cn/finalpage/2025-04-24/1223245738.PDF',k:'官方',sum:'晶瑞电材自述：全资孙公司渭南美特瑞在新建 6 万吨 NMP（含回收）产线。'});
  S('b59',{t:'Thermo Fisher Scientific Announces a New In-line Metrology Solution to Improve Battery Safety and Performance',p:'赛默飞世尔新闻稿（Business Wire）',d:'2024-03-27',u:'https://www.businesswire.com/news/home/20240327155401/en/Thermo-Fisher-Scientific-Announces-a-New-In-line-Metrology-Solution-to-Improve-Battery-Safety-and-Performance',k:'官方',sum:'赛默飞世尔推出 LInspector Edge 在线测量仪，做电池极片全幅宽的涂布量测量。'});
  S('b60',{t:'浙江双元科技股份有限公司2025年年度报告',p:'双元科技 2025 年年报',d:'2026-04-28',u:'https://static.cninfo.com.cn/finalpage/2026-04-28/1225221364.PDF',k:'官方',sum:'双元科技自述：面密度在线测控系统和机器视觉检测系统一起用，同时完成涂布面密度检测控制和涂布对齐度视觉检测。'});
  S('b61',{t:'深圳市曼恩斯特科技股份有限公司 2025 年年度报告摘要',p:'曼恩斯特 2025 年年报摘要',d:'2026-04',u:'https://static.cninfo.com.cn/finalpage/2026-04-29/1225248445.PDF',k:'官方',sum:'曼恩斯特自述：涂布模头实现进口替代后已迭代多款新产品，主要用于锂电池正负极片涂布。'});
  S('b62',{t:'大圆柱电池即将上车宝马，携手共赴电驱“新世代”',p:'亿纬锂能官网',d:'2025-02-21',u:'https://www.evebattery.com/news-933',k:'官方',sum:'亿纬锂能自述：截至 2025 年 2 月中旬大圆柱电池量产装车 31,300 台以上，单车最长行驶里程超过 18.5 万公里。'});
  S('b63',{t:'武汉逸飞激光股份有限公司 2024年半年度报告',p:'逸飞激光 2024 年半年报',d:'2024-08',u:'http://big5.sse.com.cn/site/cht/www.sse.com.cn/disclosure/listedinfo/announcement/c/new/2026-04-18/688646_20260418_D8VD.pdf',k:'官方',sum:'逸飞激光自述：在焊点 2 毫米热影响区温升不超过 80 摄氏度的要求下，实现铜、铝集流盘的激光精确焊接。'});
  S('b64',{t:'常州武进中瑞电子科技股份有限公司 2025 年半年度报告全文',p:'中瑞股份 2025 年半年报',d:'2025-08',u:'http://static.cninfo.com.cn/finalpage/2025-08-20/1224517716.PDF',k:'官方',sum:'中瑞股份自述：大圆柱结构件覆盖 4680、4695、46110、46120 等型号，部分产品已批量供应。'});
  S('b65',{t:'无锡金杨精密制造股份有限公司向不特定对象发行可转换公司债券上市公告书',p:'金杨股份可转债上市公告书',d:'2026-05',u:'http://static.cninfo.com.cn/finalpage/2026-05-08/1225282843.PDF',k:'官方',sum:'金杨股份披露：圆柱电池的圆形盖帽由密封圈、防爆铝片、钢帽、隔离圈和连接铝片等组成。'});
  S('b66',{t:'深圳市科达利实业股份有限公司投资者关系活动记录表',p:'科达利投资者关系活动记录表',d:'2024-09-24',u:'https://static.cninfo.com.cn/finalpage/2024-09-24/1221282256.PDF',k:'官方',sum:'科达利披露：已具备 4680 大圆柱结构件的批量生产和销售能力。'});

  F('batt_pack','cover','上盖和下托盘可以整套外包。德事隆旗下考泰斯 2026 年拿到一家车企的电池箱体项目，含上盖、下托盘和热管理方案。','b42');
  F('batt_pack','glue','电芯直接成包后，胶既要粘住电芯又要导热。汉高 2026 年推出面向这类设计的双组分聚氨酯导热粘合剂。','b43');
  F('batt_pack','valve','戈尔的 MultiVent 透气阀自述把压力平衡、防潮和可复位的热失控泄压做进一个零件。','b44');
  F('batt_cell','jellyroll','叠片在拼速度。蜂巢能源自述其热复合飞叠技术单机效率 0.125 秒每片，空间占用减少 45%。','b45');
  F('batt_cell','can','铝壳是冲压拉伸件。做易拉罐设备出身的斯莱克自述用自研高速自动化产线生产电池壳。','b46');
  F('batt_cell','terminal','极柱、顶盖、密封钉都靠激光焊。联赢激光自述把多波长同轴复合焊接用在这几处。','b47');
  F('batt_cell','sealpin','注液后要把注液孔焊死。海目星自述开发了密封钉焊接前的注液口深度清洗技术。','b48');
  F('batt_cell','collector','转接片把卷芯极耳接到顶盖。震裕科技自述研究用激光穿透焊把转接片和铜铝翼连起来。','b49');
  F('batt_cell','insul','裕兴股份自述其聚酯薄膜用于电池单体、电池组和电池包的绝缘保护。','b50');
  F('batt_cell','film','电芯外面那层蓝膜是绝缘件。赛伍技术自述主要产品有电芯蓝膜、高剪切蓝膜、终止胶带和防爆阀胶带。','b51');
  F('batt_elec','ceramic','陶瓷涂覆还在细分。恩捷股份介绍的高浸润版本，页面给出的电解液接触角约 7 度，常规涂覆约 40 度。','b52');
  F('batt_elec','binder','正极粘结剂主要是 PVDF。阿科玛 2025 年决定把北美 PVDF 产能扩大 15%，计划 2026 年年中投产。','b53');
  F('batt_elec','cnt','天奈科技年报引述：2024 年其碳纳米管导电浆料在中国市场份额为 53.2%。','b54');
  F('batt_elec','sei','界面膜靠电解液添加剂生成，碳酸亚乙烯酯是常用的一种。海科新源自述其 VC 2025 年批量导入客户。','b55');
  F('batt_coat','backroll','背辊精度的量级：赢合科技出口德国的双层挤压涂布机，自述主辊全跳动不超过 1.5 微米。','b56');
  F('batt_coat','unwind','璞泰来自述：1,600 毫米幅宽的双面涂布机已批量交付，配卷筒自适应转塔机构。','b57');
  F('batt_coat','nmp','正极溶剂 NMP 要回收再用。晶瑞电材自述孙公司在新建 6 万吨 NMP（含回收）产线。','b58');
  F('batt_coat','gauge','赛默飞世尔 2024 年推出在线测量仪 LInspector Edge，做极片全幅宽的涂布量测量。','b59');
  F('batt_coat','ccd','双元科技自述：面密度测控和机器视觉一起用，同时管涂布面密度和涂布对齐度。','b60');
  F('batt_coat','frame','整机之外，核心部件涂布模头也已国产。曼恩斯特自述实现进口替代后迭代了多款产品。','b61');
  F('batt_cyl','tabless','亿纬锂能自述：截至 2025 年 2 月中旬大圆柱电池量产装车 31,300 台以上。','b62');
  F('batt_cyl','ccplate','集流盘焊接怕热。逸飞激光自述在焊点 2 毫米热影响区温升不超过 80 摄氏度的要求下焊铜、铝集流盘。','b63');
  F('batt_cyl','terminal','中瑞股份自述：大圆柱结构件含极柱、集流盘、钢壳等，覆盖 4680 到 46120 型号，部分已批量供应。','b64');
  F('batt_cyl','gasket','金杨股份披露：圆柱电池盖帽由密封圈、防爆铝片、钢帽、隔离圈和连接铝片等组成。','b65');
  F('batt_cyl','cap','科达利 2024 年披露已具备 4680 大圆柱结构件的批量生产和销售能力。','b66');
  U('batt_pack','cover','考泰斯（德事隆）','美国','电池箱体上盖与托盘','B',['b42']);
  U('batt_pack','glue','汉高','德国','导热结构胶','B',['b43']);
  U('batt_pack','valve','戈尔','美国','电池包透气阀','B',['b44']);
  U('batt_cell','can','斯莱克','中国','电池壳','B',['b46']);
  U('batt_cell','terminal','联赢激光','中国','激光焊接设备','B',['b47']);
  U('batt_cell','sealpin','海目星','中国','激光设备','B',['b48']);
  U('batt_cell','collector','震裕科技','中国','顶盖结构件','B',['b49']);
  U('batt_cell','insul','裕兴股份','中国','绝缘聚酯薄膜','B',['b50']);
  U('batt_cell','film','赛伍技术','中国','电芯蓝膜','B',['b51']);
  U('batt_elec','ceramic','恩捷股份','中国','涂覆隔膜','B',['b52']);
  U('batt_elec','binder','阿科玛','法国','PVDF','B',['b53']);
  U('batt_elec','cnt','天奈科技','中国','碳纳米管导电浆料','B',['b54']);
  U('batt_elec','sei','海科新源','中国','VC 添加剂','B',['b55']);
  U('batt_coat','backroll','赢合科技','中国','涂布机','B',['b56']);
  U('batt_coat','unwind','璞泰来','中国','涂布机','B',['b57']);
  U('batt_coat','nmp','晶瑞电材','中国','NMP','B',['b58']);
  U('batt_coat','gauge','赛默飞世尔','美国','在线测量仪','B',['b59']);
  U('batt_coat','ccd','双元科技','中国','面密度与视觉检测','B',['b60']);
  U('batt_coat','frame','曼恩斯特','中国','涂布模头','B',['b61']);
  U('batt_cyl','ccplate','逸飞激光','中国','集流盘焊接设备','B',['b63']);
  U('batt_cyl','terminal','中瑞股份','中国','大圆柱结构件','B',['b64']);
  U('batt_cyl','gasket','金杨股份','中国','圆柱盖帽','B',['b65']);
  U('batt_cyl','cap','科达利','中国','大圆柱结构件','B',['b66']);
  TL('2024-10-31','equip','赢合科技首批高精度双层挤压涂布机出货德国。','b56');
  TL('2025-02-26','mat','阿科玛宣布北美 PVDF 扩产 15%。','b53');
  TL('2026-06-09','pack','考泰斯拿到一家车企的电池箱体项目。','b42');
  TL('2026-10-12','pack','戈尔在电池展上发布 MultiVent 透气阀。','b44');
  })(T._api);

  TIMELINE.sort((a,b)=>a[0]<b[0]?-1:1);
  delete T._api;
})();
