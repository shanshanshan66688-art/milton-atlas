/* 课题：一体化压铸车身。骨架在前，核对后的数据由 GIGACAST_DATA 段填入。 */
(function(){
  const SRC={};
  const part=(id,name,en,qty,blurb,chain,take,drill)=>({id,name,en,qty,blurb,facts:[],chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup:[],rep:[],take,drill});
  const LEVELS={
   cast_part:{name:'后地板铸件',en:'Rear underbody casting',scale:'示意模型，通用的后地板一体铸件，按功能区拆开，未按真实尺寸',view:[.55,.45,.7],
    intro:'过去，车身后半截的地板是七八十个冲压钢件一个个焊起来的。一体化压铸是把它们换成一整块铝铸件：几十公斤铝水，一两分钟打出来。下面按功能把这块铸件分成几个区来看，实物是连在一起的一整件。',
    stats:[],
    parts:[
     part('floor','地板区','Floor section','1 区','铸件中间的大平面，正面是后排座椅和行李舱的地板，背面是密密的加强筋。壁厚只有两三毫米。',['铝合金液','高压压铸','车身车间'],'又大又薄，是整件里最难充满的地方。铝水要在几十毫秒里跑完一米多的路。'),
     part('wheelhouse','轮罩区','Wheelhouse','左右各 1','罩住后轮的两个拱形。',['铝合金液','高压压铸','车身车间'],'曲面深、脱模难，模具上要靠大滑块。'),
     part('rail','纵梁区','Longitudinal rails','左右各 1','两条从前往后贯通的梁，追尾时主要靠它吸能。',['铝合金液','高压压铸','车身车间'],'碰撞性能看这里。铸件不像钢板那样能慢慢压溃，所以对合金的延伸率要求高，免热处理合金就是为它配的。'),
     part('tower','减震塔座','Shock towers','左右各 1','后悬架减震器和弹簧顶着的地方，受力最集中。',['铝合金液','高压压铸、局部挤压','车身车间'],'厚壁区容易缩松，常要在模具上加局部增压。'),
     part('cross','后横梁区','Rear crossmember','1 区','连着左右纵梁尾端的横梁，后保险杠防撞梁装在它上面。',['铝合金液','高压压铸','车身车间'],'小碰撞最先伤到的地方。铸件修不了只能换，是保险和维修争议的源头，所以有的设计把这一段做成可拆的。'),
     part('gating','浇排系统','Gating & overflows','每件 1 套，切除回炉','铸件刚出模时带着的“多余部分”：料饼、流道、渣包和排气片。切下来回炉重熔。',['回炉料','切边、回熔','压铸车间'],'这些切掉的料能占到浇注重量的三四成。浇道怎么布，是每家压铸厂的工艺机密。'),
     part('insert','预埋嵌件','Inserts','数个到几十个','受力大的安装点上预埋的钢套或者后装的螺套。',['钢件','冷镦、机加工','压铸或机加工车间'],'铝的螺纹不耐反复拧，关键点还得靠钢。'),
     part('datum','机加工面','Machined datums','几十处','铸件出来后只在安装孔和基准面上铣几刀。',['刀具','五轴加工中心','机加工车间'],'这么大的件要上大型龙门加工中心，机床跟着压铸机一起卖。'),
     part('rivet','铆钉与流钻螺钉','SPR & flow-drill screws','几百颗','铝铸件和旁边的钢板、铝板没法点焊，改用自冲铆钉和流钻螺钉，一颗颗打进去。',['硼钢线材','冷镦、热处理、涂层','车身车间'],'钢铝混合车身离不开的连接件，设备和铆钉长期是欧美几家的生意。'),
     part('adhesive','结构胶','Structural adhesive','几十米胶线','搭接边上先涂一条胶再铆，既增强又隔开钢和铝防电化学腐蚀。',['环氧树脂','配胶','车身涂胶工位'],'铆接加胶接是标准搭配。')]},

   cast_machine:{name:'压铸岛',en:'Giga press cell',scale:'示意模型，冷室压铸机及周边设备，未按真实尺寸',view:[.5,.35,.8],
    intro:'一台锁模力六千吨到一万多吨的冷室压铸机，加上围着它转的一圈设备，行业里叫一个压铸岛。机器本身的原理一百年没变：两块大板把模具夹紧，一根冲头把铝水高速推进去。变的只是尺寸。',
    stats:[],
    parts:[
     part('fixed','定模板','Fixed platen','1 块','固定不动的那块大钢板，模具的一半装在它上面，压射单元从它背后穿过来。',['大型铸钢件','铸造、重型机加工','压铸机厂'],'几十吨重的单件铸钢，能铸能加工的厂家有限。'),
     part('moving','动模板','Moving platen','1 块','带着另一半模具开合的那块板。',['大型铸钢件','铸造、重型机加工','压铸机厂'],'同上。'),
     part('tail','尾板','Rear platen','1 块','合模机构的后支点。',['大型铸钢件','铸造、重型机加工','压铸机厂'],'三板式结构的第三块板。两板式机器把它省掉了。'),
     part('tiebar','拉杆','Tie bars','4 根','四根粗钢柱把几块板串在一起。合模时它们被拉长零点几毫米，锁模力就是这么来的。',['合金锻钢','锻造、深孔加工、滚压螺纹','压铸机厂'],'一万吨的机器，每根拉杆要扛两千五百吨。换模时上面两根还要能抽出来。'),
     part('toggle','合模机构','Toggle clamp','1 套','一组曲肘连杆加一只油缸，把油缸的力放大几十倍，把模具顶死。',['铸钢、销轴、铜套','机加工、装配','压铸机厂'],'曲肘式速度快，两板直压式占地小，两种都有人做到万吨级。'),
     part('shot','压射单元','Shot end','1 套','压铸机的“枪”。蓄能器里的高压氮气瞬间释放，推着压射杆以每秒十米的速度把铝水打进模具。',['液压阀、蓄能器、油缸','装配、调试','压铸机厂'],'机器好不好，主要看这里。速度和压力的实时闭环控制是各家的核心技术。'),
     part('sleeve','压室与冲头','Shot sleeve & plunger','1 套，易损','铝水先倒进这根钢筒，冲头从后面把它推进模具。',['热作模具钢、铍铜','机加工、热处理','压铸厂'],'一次要装下一百多公斤铝水，筒壁热变形是大压铸特有的麻烦。'),
     part('die','模具','Die','1 副','夹在两块板中间，决定铸件的形状。一副上百吨。',['热作模具钢','见模具一层','压铸厂'],'机器可以买，模具要一副副调。','cast_die'),
     part('furnace','保温炉与给汤','Holding furnace & dosing','1 套','机边的保温炉，按量把铝水送进压室。',['耐火材料、加热元件','装配','压铸厂'],'铝水从哪来、是什么成分，见下一层。','cast_alloy'),
     part('vacuum','真空系统','Vacuum system','1 套','压射前把型腔里的空气抽掉，铸件里的气孔才少，才能做结构件。',['真空泵、真空罐、真空阀','系统集成','压铸厂'],'结构件压铸的必备品。真空阀要在几毫秒内关闭，这个小件长期被瑞士和德国公司占着。'),
     part('sprayer','喷涂机器人','Die spray robot','1 至 2 台','每次开模后往模具表面喷脱模剂，顺便给模具降温。',['机器人、喷头、脱模剂','系统集成','压铸厂'],'喷多了有气孔，喷少了粘模。微量喷涂是这几年的方向。'),
     part('extractor','取件机器人','Extraction robot','1 台','把一百多公斤、六七百度的铸件从模具里取出来。',['重载机器人、夹具','系统集成','压铸厂'],'重载机器人的一个新去处。'),
     part('trim','切边机','Trim press','1 台','把浇道和渣包切掉。',['切边模','冲切','压铸厂'],'也有改用激光或锯切的。'),
     part('base','机座','Machine base','1 套','承托所有东西的底座，里面是油箱和液压站。',['焊接钢结构','焊接、机加工','压铸机厂'],'万吨机器加模具上千吨，对厂房地基也有要求。')]},

   cast_die:{name:'压铸模具',en:'Die-casting die',scale:'示意模型，定模与动模拉开，未按真实尺寸',view:[.55,.35,.75],
    intro:'一副大压铸模具有一间小屋那么大，重一百吨上下。它不只是个“形状”：里面有上百条冷却水道、几十根顶针、几只侧向滑块，还有抽真空的通道。铸件的质量，一多半是模具决定的。',
    stats:[],
    parts:[
     part('cavity','定模镶块','Cavity inserts','一组拼块','直接接触铝水、刻着铸件形状的那几块钢，在定模一侧。太大了没法用一整块钢，是拼起来的。',['热作模具钢锻块','粗加工、真空淬火、精加工、表面处理','模具厂'],'模具钢要扛住几万次六七百度的冷热循环。大规格的模具钢锻块，能稳定供货的钢厂数得过来。'),
     part('core','动模镶块','Core inserts','一组拼块','动模一侧的成形镶块，铸件开模后留在这一边。',['热作模具钢锻块','同上','模具厂'],'铸件背面的加强筋都在这一侧，深而窄的筋槽最容易开裂。'),
     part('frame','模架','Die frame','2 块','托着镶块的两块大钢板。',['预硬钢板','重型机加工','模具厂'],'尺寸超过了多数模具厂机床的行程，能做的厂家先得有大机床。'),
     part('slide','滑块与抽芯','Slides & core pulls','数个','铸件侧面的凹进去的形状没法直接开模，要靠滑块先往旁边抽开。',['热作模具钢、油缸','机加工、装配','模具厂'],'滑块越大，合模时越难封住，飞边多半从这里出来。'),
     part('ejector','顶出系统','Ejector system','上百根顶针','开模后一块板推着成排的顶针，把铸件从动模上顶下来。',['顶针、顶板','标准件采购、装配','模具厂'],'大件薄壁，顶得不匀就变形。'),
     part('cooling','冷却水道','Cooling circuits','上百路','钻在镶块里的水道和伸进筋位的点冷喷管。每一路的流量都单独控制。',['水管接头、点冷管','深孔钻、装配','模具厂'],'模具温度场是大压铸的核心工艺。水道越来越密，有的局部镶件改用金属打印来做随形水道。'),
     part('runner','流道与分流锥','Runner & sprue spreader','1 套','铝水进入型腔前走的路。分流锥把冲头推来的铝水劈开，流道再把它分到各个内浇口。',['热作模具钢、铍铜','机加工','模具厂'],'流道设计靠模流仿真，仿真软件和经验数据库是模具厂的软实力。'),
     part('sleeve','压室入口','Shot sleeve bore','1 个','定模上和机器压室对接的孔。',['热作模具钢','机加工','模具厂'],'接口件。'),
     part('vacblock','排气块与真空阀','Chill vents & vacuum valves','数个','型腔末端的排气通道。波纹状的排气块让气走、铝凝固堵住；真空阀接真空罐。',['铍铜、模具钢、阀芯','机加工、装配','模具厂'],'抽得干不干净，决定铸件能不能焊、能不能热处理。'),
     part('guide','导柱导套','Guide pillars','4 套','保证两半模具每次都对得准。',['轴承钢、铜合金','标准件','模具厂'],'常规件，尺寸大而已。'),
     part('manifold','模温接口','Thermal manifold','1 套','模温机的热油和冷却水从这里分到各路。',['集分水块、快速接头','装配','模具厂'],'换一次模要接上百根管，快换接口省的是停机时间。')]},

   cast_alloy:{name:'熔炼与合金',en:'Melting & alloy',scale:'示意模型，熔炼到给汤的流程，未按真实比例',view:[.5,.4,.77],
    intro:'一体化压铸能成立，一半靠机器，一半靠合金。普通压铸铝合金打出来偏脆，要热处理才有韧性，可两米长的薄壁件一进热处理炉就翘。于是有了免热处理合金：配方里把铁压到很低，靠锰、镁和少量的锶来调，打出来不用处理就够韧。',
    stats:[],
    parts:[
     part('ingot','铝锭','Alloy ingots','按吨','合金厂按配方配好的铝锭，或者直接用槽罐车送来的铝水。',['电解铝、再生铝、工业硅','熔配、精炼、铸锭','压铸厂'],'免热处理合金对杂质铁很敏感，这限制了再生铝的用量，也让配方和专利成了一门生意。'),
     part('master','中间合金与添加剂','Master alloys','按公斤','往铝水里加的“佐料”：锶让硅的形状变圆，钛硼细化晶粒，镁、锰调强度和脱模性。',['锶、钛、硼、稀土','熔配、挤压成杆','熔炼工位'],'用量以万分之几计，却是合金性能的开关。'),
     part('melter','集中熔化炉','Melting furnace','1 至数台','烧天然气的大炉子，把铝锭和回炉料熔成七百多度的铝水。',['耐火材料、燃烧器','筑炉','压铸厂'],'压铸厂的耗能大户。回炉料比例高，成分每一炉都要重新调。'),
     part('degas','除气机','Rotary degasser','1 台','一根旋转的石墨杆伸进铝水，吹出细密的氩气或氮气泡，把溶在里面的氢带出来。',['石墨转子、惰性气体','装配','压铸厂'],'氢不除干净，铸件里就有针孔。'),
     part('filter','过滤片','Ceramic foam filter','耗材','一片多孔陶瓷，滤掉氧化皮和渣子。',['氧化铝、碳化硅浆料','浸渍、烧成','压铸厂'],'便宜的耗材，对延伸率的影响不小。'),
     part('sample','炉前检验','Melt sampling','每炉','取一小块试样打光谱看成分，再测一下含氢量和密度。',['光谱仪、试样模','检测','压铸厂'],'成分窗口窄，炉前这一道不能省。'),
     part('ladle','转运包','Transfer ladle','数个','把铝水从熔化炉运到各台压铸机旁边。',['耐火内衬、钢壳','制造','压铸厂'],'也有用流槽直接连起来的，少一次倒运就少一次氧化。'),
     part('holding','机边保温炉','Holding furnace','每机 1 台','守在压铸机旁边，把铝水保持在设定温度。',['加热元件、耐火材料','筑炉','压铸厂'],'一模就要用掉一百多公斤，炉子的容量和补液节奏要跟得上。'),
     part('doser','定量给汤','Dosing unit','每机 1 套','按设定的重量把铝水送进压室，多用气压或电磁泵定量。',['陶瓷升液管、控制阀','装配','压铸厂'],'给多给少差几公斤，料饼厚度就变，增压效果跟着变。'),
     part('dross','扒渣','Dross skimming','每班','铝水表面那层氧化渣要定时扒掉。',['扒渣工具、渣斗','人工或机器人','压铸厂'],'渣里还裹着不少铝，回收是另一门小生意。')]}
  };
  const ORDER=['cast_part','cast_machine','cast_die','cast_alloy'];
  const TIMELINE=[];
  TOPICS.gigacast={id:'gigacast',name:'一体化压铸车身',en:'Gigacasting',root:'cast_part',
    main:{cast_part:'cast_machine',cast_machine:'cast_die'},
    tl:{oem:'车厂',machine:'压铸机',caster:'压铸厂',alloy:'合金与模具'},tlTitle:'从六千吨到两万吨',tlSpan:'',SRC,LEVELS,ORDER,TIMELINE};
  LEVELS.cast_alloy.parent='cast_machine';
  LEVELS.cast_part.parts.push(Object.assign(part('process','压铸工序','Casting step','工序 · 无实体','这块铸件是在一台压铸机上一次打出来的。合模、抽真空、压射、保压、开模、取件、喷涂，一个循环一两分钟。',['铝合金液、模具','高压压铸','切边、机加工、车身车间'],'铸件本身没什么好拆的，门道都在把它打出来的那台机器和那副模具上。','cast_machine'),{virtual:true}));

  const T=TOPICS.gigacast;
  const P=(lv,id)=>LEVELS[lv].parts.find(p=>p.id===id);
  T._api={
    src:(id,o)=>{SRC[id]=o;},
    fact:(lv,id,text,s)=>{const p=P(lv,id);p.facts.push([text,s]);[].concat(s).forEach(x=>{if(!p.rep.includes(x))p.rep.push(x);});},
    sup:(lv,id,co,region,role,conf,s)=>{const p=P(lv,id);p.sup.push([co,region,role,conf,s]);s.forEach(x=>{if(!p.rep.includes(x))p.rep.push(x);});},
    stat:(lv,v,label,s)=>LEVELS[lv].stats.push([v,label,s]),
    tl:(d,k,text,s)=>TIMELINE.push([d,k,text,s])
  };
    (function(a){const S=a.src,F=a.fact,U=a.sup,ST=a.stat,TL=a.tl;
  S('g1',{t:'Mega casting: Driving innovation forward with fewer parts',p:'沃尔沃汽车官网',d:'页面未标日期',u:'https://www.volvocars.com/intl/news/mega-casting-works-in-volvo/',k:'官方',sum:'沃尔沃自述：EX60 是首款用 SPA3 架构的纯电车，后地板在瑞典 Torslanda 工厂自制，一个大铸件替掉约 100 个钣金件，用 50% 的再生铝。'});
  S('g2',{t:'How Volvo casts an EX60 floor in two minutes',p:'Automotive Manufacturing Solutions',d:'2026-05-19',u:'https://www.automotivemanufacturingsolutions.com/electrification/how-volvo-casts-an-ex60-floor-in-two-minutes/2664678',k:'媒体',sum:'Torslanda 装了 2 个压铸单元，用布勒 Carat 840，锁模力 8,400 吨。铸件 43 公斤，每模浇注 93 公斤，节拍 120 秒。模具每副约 130 吨，做成可互换镶块的模块化结构，换模两小时。'});
  S('g3',{t:'LK Dreampress 16000T Die Casting Machine Unveiled: A Momentous Occasion',p:'Foundry-Planet',d:'2023-11-02',u:'https://foundry-planet.com/d/lk-dreampress-16000t-die-casting-machine-unveiled-a-momentous-occasion',k:'媒体',sum:'力劲在 2023 年 10 月 26 日发布锁模力 16,000 吨的压铸机。原文没有点名客户。'});
  S('g4',{t:'Chencheng Tech Buys L.K. Group’s Large Die-Casting Units, Aims June 2026 Production Start',p:'上海有色网 SMM',d:'2026-02-28',u:'https://news.metal.com/en/newscontent/103782532-Chencheng-Tech-Buys-LK-Groups-Large-Die-Casting-Units-Aims-June-2026-Production-Start',k:'媒体',sum:'浙江辰成科技及其安徽子公司向力劲一次采购十多台 1,600 吨到 3,500 吨的大型压铸单元，2026 年 4 月起分批交付。'});
  ST('cast_part','约 100 个','沃尔沃 EX60 后地板替掉的钣金件','g1');
  ST('cast_part','43 公斤','EX60 后地板铸件重量','g2');
  ST('cast_machine','8,400 吨','沃尔沃所用布勒 Carat 840 的锁模力','g2');
  ST('cast_machine','120 秒','EX60 后地板的压铸节拍','g2');
  F('cast_part','floor','沃尔沃自述：EX60 的后地板用一个大铸件替掉约 100 个钣金件，在瑞典 Torslanda 工厂自制。','g1');
  F('cast_part','floor','据 AMS 报道，EX60 的后地板铸件重 43 公斤，省掉了约一小时的机器人焊接。','g2');
  F('cast_part','gating','沃尔沃 EX60 后地板每模浇注 93 公斤铝水，铸件只有 43 公斤，剩下的一半多是要切掉回炉的流道和渣包。','g2');
  F('cast_part','datum','EX60 的铸件切边、激光打标后，由自主移动机器人送去机加工线。','g2');
  F('cast_machine','die','沃尔沃 Torslanda 的模具每副约 130 吨，和布勒一起做成可互换镶块的模块化结构，换一次模两小时。','g2');
  F('cast_machine','toggle','沃尔沃 Torslanda 装了 2 个压铸单元，用的是布勒 Carat 840，锁模力 8,400 吨，节拍 120 秒。','g2');
  F('cast_machine','toggle','力劲在 2023 年 10 月 26 日发布了锁模力 16,000 吨的压铸机。这篇报道没有点名客户。','g3');
  U('cast_machine','toggle','布勒 Bühler','瑞士','压铸机整机，Carat 840 供沃尔沃 Torslanda','B',['g2']);
  U('cast_machine','toggle','力劲科技 L.K.','中国香港','压铸机整机，2023 年发布 16,000 吨机型','B',['g3']);
  F('cast_alloy','ingot','沃尔沃自述：EX60 用 50% 的再生铝制造。AMS 的报道写的是量产铸件里已有 50% 是再生料。两处都没有写合金牌号。',['g1','g2']);
  U('cast_part','floor','沃尔沃汽车（Torslanda 工厂）','瑞典','车厂自制后地板铸件','A',['g1']);
  TL('2023-10-26','machine','力劲发布 16,000 吨压铸机。','g3');
  TL('2026-02-28','caster','辰成科技向力劲采购十多台 1,600 至 3,500 吨压铸单元。','g4');
  TL('2026-05-19','oem','AMS 报道沃尔沃 Torslanda 用 8,400 吨压铸机两分钟打一件 EX60 后地板。','g2');
  S('g5',{t:'Tesla\'s New Cybertruck Giga Press is on its Way',p:'北美压铸协会 NADCA',d:'页面未标日期',u:'https://www.diecasting.org/Web/News___Announcements/Tesla_s_New_Cybertruck_Giga_Press_is_on_its_Way_.aspx',k:'机构',sum:'意德拉的 9,000 吨 Giga Press 将用于特斯拉得州工厂的 Cybertruck 车身，马斯克已确认。'});
  S('g6',{t:'Volvo Cars starts production of game-changing EX60 electric SUV',p:'沃尔沃汽车新闻稿',d:'2026-04-22',u:'https://www.volvocars.com/us/media/press-releases/71F8623828CAEC51/',k:'官方',sum:'EX60 于 2026 年 4 月 22 日在 Torslanda 开始量产；大压铸能力是该厂约 100 亿瑞典克朗投资的一部分。'});
  S('g7',{t:'Hyundai to invest $730 million to build Tesla-like \'hypercasting\' factory in Ulsan',p:'Korea JoongAng Daily',d:'2024-04-24',u:'https://www.koreajoongangdaily.com/business/hyundai-to-invest-730-million-to-build-tesla-like-hypercasting-factory-in-ulsan/12295644',k:'媒体',sum:'现代汽车投 1 万亿韩元（约 7.3 亿美元）在蔚山建 Hypercasting 工厂，压铸机锁模力 6,000 到 9,000 吨，计划 2026 年量产。'});
  S('g8',{t:'Ford\'s $5B Bet on America: Innovation Meets Efficiency in New EV Platform, Assembly Process and Midsize Truck',p:'福特官网 From the Road',d:'2025-08-11',u:'https://www.fromtheroad.ford.com/us/en/articles/2025/ford-affordable-electric-vehicle-platform-midsize-electric-truck',k:'官方',sum:'福特自述：Universal EV Platform 用大型单件铝铸件替代几十个小零件，整车零件少 20%、紧固件少 25%；近 20 亿美元投向路易斯维尔装配厂造中型电动皮卡。'});
  S('g9',{t:'Honda Introduces Next-generation Technologies for Honda 0 Series Models at Honda 0 Tech Meeting 2024',p:'本田新闻稿',d:'2024-10-09',u:'https://sustainability.honda.asia/honda-introduces-next-generation-technologies-for-honda-0-series-models-at-honda-0-tech-meeting-2024/',k:'官方',sum:'本田 0 系列将采用 6,000 吨级大压铸机做电池壳体，零件数从 60 多个减到 5 个。'});
  S('g10',{t:'Nissan gigacasting (Japan Times)',p:'The Japan Times',d:'2024-04-16（网址日期）',u:'https://www.japantimes.co.jp/business/2024/04/16/companies/nissan-gigacasting-cheap-ev/',k:'媒体',sum:'日产将用约 6,000 吨的压铸机做电动车后地板，相关车型 2027 财年起销售，预计制造成本降 10%。'});
  S('g11',{t:'P7+如何做到纯电能耗管理之王丨16000T一体压铸篇',p:'小鹏汽车社区（官方帖）',d:'2024-10-29',u:'https://bbs.xiaopeng.com/thread/2997217',k:'官方',sum:'小鹏自述：P7+ 前后均采用一体式铝压铸车身，用 16,000 吨压铸，集成 167 个零件，减重 30 公斤，产线和模具投入超过 3 亿元。'});
  S('g12',{t:'Proud to announce the installation of the first Giga Press 9000 at Hyundai!',p:'意德拉 Idra 新闻稿',d:'2024-11-06',u:'https://idragroup.com/en/news/proud-announce-installation-first-giga-press-9000-hyundai',k:'官方',sum:'意德拉为韩国现代装的第一台 9,000 吨 Giga Press 完成安装并开始生产，从交付到投产不到 10 个月。'});
  S('g13',{t:'力劲16000吨超级智能压铸单元重磅来袭',p:'力劲集团官网',d:'2023-10-27',u:'https://www.lk.world/zh/news/1021',k:'官方',sum:'10 月 26 日力劲在深汕基地发布 16,000 吨超级智能压铸单元；同文提到广东鸿图与力劲旗下领威科技签有战略合作协议。'});
  S('g14',{t:'力行智远，劲启未来 | 力劲集团2026新春年会圆满举行',p:'力劲集团官网',d:'2026-02-08',u:'https://www.lk.world/zh/news/3014',k:'官方',sum:'力劲自述：杭州湾基地具备生产 20,000 吨以上超大型压铸机的能力，基地另有 13,000 吨等试模设备。'});
  S('g15',{t:'铸造铝镁新纪元｜海天智胜金属创新技术研讨会2025年度首站圆满召开',p:'海天智胜金属官网',d:'2025-04-29',u:'https://haitian-dc.com/newsroom/news/',k:'官方',sum:'海天金属自述：一体压铸领域已交付二十余套超大型压铸岛；2021 年推出 HDC8800T。'});
  S('g16',{t:'喜讯丨LEAP 7000T交付长安汽车，伊之密超大型压铸机再现突破',p:'伊之密官网',d:'2023-08-31',u:'https://www.yizumi.com/news/product/t94/LEAP-7000T-Delivered-to-Changan-Auto',k:'官方',sum:'两台伊之密 LEAP 7000T 交付长安汽车，用于新一代新能源车的前舱和后底板。'});
  S('g17',{t:'Bühler celebrates 50 megacasting-solution orders for large structural applications',p:'布勒集团官网',d:'页面未标日期',u:'https://www.buhlergroup.com/global/ja/stories/buhler-celebrates-50-megacasting-solutions.html',k:'官方',sum:'布勒自述：Carat 大压铸方案拿到第 50 套订单，点名客户有沃尔沃、本田、多利科技（Duoli）；全球前十车厂有六家用上大压铸，其中四家向布勒下单。'});
  S('g18',{t:'Carat Die Casting Machine | Die Casting | Bühler Group',p:'布勒集团产品页',d:'页面未标日期',u:'https://www.buhlergroup.com/global/en/products/carat_die-castingmachine.html',k:'官方',sum:'布勒 Carat 压铸机：压射单元实时闭环控制，自动修正偏差；锁模力 10,500 到 92,000 千牛。'});
  S('g19',{t:'UBE MACHINERY Delivers Die Casting Machine for Giga Casting to Toyota Motor Corporation',p:'宇部机械 UBE Machinery 新闻稿',d:'2026-10-22',u:'https://www.ubemachinery.co.jp/english/news/2026/2026_1022.html',k:'官方',sum:'宇部 2025 年 3 月交付一台用于一体化压铸的压铸机，自述是日本已交付压铸机里锁模力最大的。'});
  S('g20',{t:'SHIBAURA MACHINE CO., LTD. received an order for ultra-large die casting machine',p:'芝浦机械新闻稿',d:'2025-04-22',u:'https://www.shibaura-machine.co.jp/en/NEWS/product/20250422.html',k:'官方',sum:'芝浦机械拿到 2 台 DC12000GS 超大型压铸机订单。'});
  S('g21',{t:'广东鸿图汽车零部件有限公司正式投产',p:'广东鸿图官网',d:'2023-07-04',u:'https://www.ght-china.com/about/news_100000203968441.html',k:'官方',sum:'广州鸿图 6 月 30 日投产，12,000 吨压铸单元可做投影面积 30,000 平方厘米、浇注重量超 100 公斤的产品；优先服务小鹏汽车。'});
  S('g22',{t:'Bühler to deliver four Carat 920 megacasting cells to Duoli in China',p:'布勒集团官网',d:'2024-01-19',u:'https://www.buhlergroup.com/global/en/stories/buehler-to-deliver-four-carat-920-megacasting-cells-to-duoli-in-china.html',k:'官方',sum:'多利科技盐城工厂的 Carat 920 于 2023 年 12 月 18 日投产，随后再订四套 Carat 920；布勒称大压铸可用一个铸件替代 70 到 100 个零件。'});
  S('g23',{t:'Business Overview | Die Castings | Products | Ryobi Limited',p:'利优比 Ryobi 官网',d:'页面未标日期',u:'https://www.ryobi-group.co.jp/en/diecasting/profile/',k:'官方',sum:'利优比 2025 年 3 月在菊川工厂安装一台锁模力 6,500 吨的压铸机。'});
  S('g24',{t:'Handtmann starts megacasting at the Biberach site',p:'汉特曼 Handtmann 官网',d:'2024-10-25',u:'https://www.leichtmetallguss.handtmann.com/en/about-us/news/handtmann-starts-megacasting-at-the-biberach-site',k:'官方',sum:'汉特曼在比伯拉赫用布勒 Carat 610（锁模力 61,000 千牛）开始大压铸，单次浇注铝液最多 128 公斤。'});
  S('g25',{t:'Nemak runs die-cast trials at new US facility',p:'Argus Media',d:'2026-07-23',u:'https://www.argusmedia.com/en/news-and-insights/latest-market-news/2856241-nemak-runs-die-cast-trials-at-new-us-facility',k:'媒体',sum:'Nemak 以 3.36 亿美元收购乔治费歇尔的铸造业务（2 月完成），在美国佐治亚州奥古斯塔 1.84 亿美元的新厂做压铸试生产。'});
  S('g26',{t:'Earnings Nearly Double at Linamar in First Quarter 2023 on Recovering Markets, Supply Chains and Launching Business, New Giga Structural Facility Announced',p:'利纳马 Linamar 新闻稿',d:'2023-05-10',u:'https://www.linamar.com/news/earnings-nearly-double-at-linamar-in-first-quarter-2023-on-recovering-markets-supply-chains-and-launching-business-new-giga-structural-facility-announced/',k:'官方',sum:'利纳马在安大略省韦兰建一体化压铸工厂，配 6,100 吨高压压铸机，计划 2025 年 2 月投产。'});
  S('g27',{t:'Alcoa\'s EZCast Alloy Wins Fifth Consecutive NADCA Award for Megacasting Innovation',p:'美铝 Alcoa 新闻稿',d:'2026-10-26',u:'https://www.alcoa.com/global/en/stories/releases?id=2026/08/alcoas-ezcast-alloy-wins-fifth-consecutive-nadca-award-for-megacasting-innovation&year=y2026',k:'官方',sum:'美铝 EZCast 合金连续第五年获 NADCA 奖：在 16,000 吨压铸机上一体打出电池壳，替掉 195 个铝挤压件和冲压件，与 CSMET 合作，用于东风 M8。'});
  S('g28',{t:'上海交大材料学院丁文江院士、彭立明教授团队免热铝材料工程应用取得重大突破',p:'上海交通大学新闻网',d:'2023-07-20',u:'https://news.sjtu.edu.cn/jdyw/20230720/186315.html',k:'官方',sum:'上海交大轻合金团队的免热处理铝材料用于高合 HiPhi Y 的超大铸件，结构件约 1700×1500 毫米，减重 15% 到 20%；双方 2021 年 12 月签战略协议。'});
  S('g29',{t:'Primary Aluminium Alloys for Pressure Die Casting (Rheinfelden Alloys)',p:'莱茵菲尔德合金手册（PDF）',d:'页面未标日期',u:'https://rheinfelden-alloys.eu/wp-content/uploads/2016/01/05-HB-DG_Ci_Sf_Cm_Td_Ma_RHEINFELDEN-ALLOYS_2015_EN.pdf',k:'官方',sum:'Castasil-37 为需要高延伸率的压铸结构件开发，铸态不用热处理；壁厚 2 到 3 毫米时屈服强度约 120 到 150 兆帕、延伸率约 10% 到 14%。'});
  S('g30',{t:'Metal Treatment Solutions for Aluminium Alloys | Foseco',p:'福士科 Foseco 产品页',d:'页面未标日期',u:'https://www.foseco.com/en/products/metal-treatment/equipment-and-consumables-for-non-ferrous-metal-treatment',k:'官方',sum:'FDU 是自动化的铝液除气处理设备，XSR 转子把惰性气体气泡打得更细。'});
  S('g31',{t:'Premium filters for aluminium and copper castings (Foseco)',p:'福士科 Foseco 产品页',d:'页面未标日期',u:'https://www.foseco.com/en/products/filters-and-gating-systems/filters-for-non-ferrous-castings',k:'官方',sum:'SIVEX FC 泡沫过滤片用无磷酸盐粘结剂，主要作用是降低紊流、让充型平稳，同时截住夹杂和氧化膜。'});
  S('g32',{t:'A super-size success. Innovative Westomat',p:'史杰克西 StrikoWestofen 官网',d:'2025-02-09',u:'https://www.strikowestofen.com/ja/news/handtmann-group/',k:'官方',sum:'与汉特曼合作的 Westomat GC 定量保温炉，保温量 3,400 公斤，给 61,000 千牛的大压铸机配套。'});
  S('g33',{t:'Westomat® DUO Compact Aluminum Dosing Furnace StrikoWestofen',p:'史杰克西 StrikoWestofen 产品页',d:'页面未标日期',u:'https://www.strikowestofen.com/westomat-duo/',k:'官方',sum:'Westomat 4300 DUO 定量炉自述：容量大、定量快、给汤准，占地最多可减 45%，面向结构件和一体化压铸。'});
  S('g34',{t:'赛维达:赛维达及国信证券关于第一轮问询的回复',p:'赛维达问询回复（东方财富网转载公告）',d:'2026-11-20',u:'https://xinsanban.eastmoney.com/Article/NoticeContent?id=AN202611201831894944&pageIndex=3',k:'官方',sum:'赛维达自述：2025 年为小鹏汽车开发 16,000 吨压铸工艺的一体化模具并已量产，具备 16,000 吨级模具交付能力。'});
  S('g35',{t:'NEW VACUUM HARDENING SYSTEM (Kind & Co. 宣传册)',p:'GMH 集团 Kind & Co. 宣传册（PDF）',d:'页面未标日期',u:'https://www.gmh-gruppe.de/wp-content/uploads/2025/05/GMH_Gruppe_KindCo_A4_Druckguss_EN.pdf',k:'官方',sum:'新真空淬火炉 2026 年初起可用，单炉最重 8 吨，适合最长 2,500 毫米的镶块，面向一体化压铸。'});
  S('g36',{t:'The Impact of Giga-Castings on Car Manufacturing and Aluminum Content',p:'Light Metal Age',d:'2023-07-10',u:'https://www.lightmetalage.com/news/industry-news/automotive/the-impact-of-giga-castings-on-car-manufacturing-and-aluminum-content/',k:'媒体',sum:'用结构合金时，压铸模典型寿命约 10 万模次。'});
  S('g37',{t:'NEW: Expansion of the REGLOPLAS jetPulse series with jetPulse 100L and flowControl',p:'Regloplas 新闻稿（PDF）',d:'2022-05',u:'https://www.regloplas.com/fileadmin/user_upload/Products/jetPulse/press-release-regloplas-kernkuehlung-jetPuls-2022-en.pdf',k:'官方',sum:'jetPulse 100L 脉冲冷却设备面向大型结构件模具，流量最高每分钟 100 升，flowControl 逐路监控流量，能及早发现单条水路的问题。'});
  S('g38',{t:'THE DIE CASTING VACUUM SOLUTIONS (Fondarex brochure)',p:'方达瑞 Fondarex 产品手册（PDF）',d:'页面未标日期',u:'https://www.fondarex.com/media/fdx_brochure_2020.pdf',k:'官方',sum:'方达瑞真空系统可独立布置最多 8 路真空通道，推荐用于一体化压铸机。'});
  S('g39',{t:'FX TECHNOLOGY in high-pressure die casting',p:'方达瑞 Fondarex FX 技术目录（PDF）',d:'页面未标日期',u:'https://www.fondarex.com/media/fx-technologies-catalog_en_2026-web.pdf',k:'官方',sum:'方达瑞 2024 年推出 FX 技术系列；FX VAC 最多 12 路可独立移动的真空通道，面向电动车和一体化压铸。'});
  S('g40',{t:'KR FORTEC ultra – heavy-duty robot with 800 kg payload | KUKA Singapore',p:'库卡 KUKA 产品页',d:'页面未标日期',u:'https://www.kuka.com/en-sg/products/robotics-systems/industrial-robots/kr-fortec-ultra-heavy-duty-robot',k:'官方',sum:'KR FORTEC ultra 重载机器人负载最高 800 公斤，官方列出的用途从电池搬运到一体化压铸。'});
  S('g41',{t:'ZEISS presents OMNIA GC 220-180: Large-scale automated X-ray inspection',p:'蔡司 ZEISS 新闻稿',d:'2025-07-03',u:'https://www.zeiss.com/metrology/en/about-us/newsroom/2025/zeiss-omnia-gc-220-180.html',k:'官方',sum:'蔡司发布 OMNIA GC 220-180 大型自动化二维 X 光检测系统，面向汽车业大批量生产。'});
  S('g42',{t:'Self-pierce riveting | High-Strength Joining for Automotive Manufacturing - Atlas Copco Singapore',p:'阿特拉斯·科普柯产品页',d:'页面未标日期',u:'https://www.atlascopco.com/en-sg/itba/product/self-pierce-riveting',k:'官方',sum:'阿特拉斯·科普柯称，轻量化、一体化压铸和多材料车身的趋势带动自冲铆接的需求。'});
  S('g43',{t:'Weekly Gigacasting News 30',p:'Industry Arsenal（行业通讯）',d:'2025-05-25',u:'https://www.industryarsenal.com/p/weekly-gigacasting-news-30-ebae7ecd058afc5e',k:'媒体',sum:'一体化铸件的局部修复：沿预留切割线切掉坏的部分换新，用耐碰撞的环氧结构胶粘接，铆钉辅助固定。'});
  S('g44',{t:'Thatcham Research demonstrates mega casting technology used by Tesla can be cheaper to repair than traditional structures',p:'Thatcham Research 新闻稿',d:'2025-09-25',u:'https://news.thatcham.org/thatcham-research-demonstrates-mega-casting-technology-used-by-tesla-can-be-cheaper-to-repair-than-traditional-structures/',k:'机构',sum:'Thatcham 的研究：车厂设计得当时，Model Y 的一体化铸件修起来可以比钢结构便宜；局部更换比 Model 3 的多件钢制后部总成少花 2,167 英镑。'});

  F('cast_part','floor','小鹏自述：P7+ 前后都用一体式铝压铸车身，16,000 吨压铸，集成 167 个零件，减重 30 公斤。','g11');
  F('cast_part','floor','福特自述：新电动车平台用大型单件铝铸件替代几十个小零件，整车零件少 20%、紧固件少 25%。','g8');
  F('cast_part','floor','日产计划用约 6,000 吨的压铸机做电动车后地板，预计制造成本降 10%。','g10');
  F('cast_part','floor','同样的做法也用到电池壳：本田 0 系列用 6,000 吨级压铸机，把 60 多个零件减到 5 个；美铝的合金在 16,000 吨机上一体打出电池壳，替掉 195 个零件。',['g9','g27']);
  F('cast_part','floor','沃尔沃 EX60 于 2026 年 4 月 22 日在 Torslanda 开始量产。','g6');
  F('cast_part','rail','Thatcham 的两年研究：车厂设计得当时，Model Y 的一体化铸件修起来可以比钢结构便宜，局部更换比 Model 3 的多件钢制后部总成少花 2,167 英镑。','g44');
  F('cast_part','datum','大铸件内部缺陷靠 X 光查。蔡司 2025 年 7 月发布面向汽车大批量生产的大型自动化二维 X 光检测系统 OMNIA GC 220-180。','g41');
  F('cast_part','rivet','阿特拉斯·科普柯称，轻量化、一体化压铸和多材料车身的趋势带动自冲铆接的需求。','g42');
  F('cast_part','adhesive','铸件撞坏后的局部修复：沿预留切割线切掉坏的部分换新，用耐碰撞的环氧结构胶粘接，铆钉辅助固定。','g43');
  F('cast_machine','fixed','布勒 Carat 系列锁模力从 10,500 到 92,000 千牛。布勒自述已拿到第 50 套大压铸订单。',['g18','g17']);
  F('cast_machine','toggle','锁模力一路加码：力劲 2023 年 10 月发布 16,000 吨单元，并自述杭州湾基地能造 20,000 吨以上的机器。',['g13','g14']);
  F('cast_machine','toggle','意德拉 9,000 吨 Giga Press：一台去了特斯拉得州工厂做 Cybertruck 车身，一台 2024 年 11 月在韩国现代投产。',['g5','g12']);
  F('cast_machine','toggle','日本厂商也在跟进：宇部 2025 年 3 月交付一台，自述是日本已交付里锁模力最大的；芝浦拿到 2 台 DC12000GS 订单；利优比在菊川工厂装了 6,500 吨的机器。',['g19','g20','g23']);
  F('cast_machine','toggle','伊之密两台 LEAP 7000T 交付长安，做前舱和后底板。海天金属自述已交付二十余套超大型压铸岛。',['g16','g15']);
  F('cast_machine','shot','布勒自述：Carat 的压射单元实时闭环控制，发现偏差自动修正。','g18');
  F('cast_machine','furnace','史杰克西与汉特曼合作的 Westomat GC 定量保温炉，保温量 3,400 公斤，给 61,000 千牛的大压铸机配套。','g32');
  F('cast_machine','vacuum','方达瑞的真空系统可独立布置最多 8 路真空通道；2024 年推出的 FX VAC 做到最多 12 路。',['g38','g39']);
  F('cast_machine','extractor','库卡 KR FORTEC ultra 重载机器人负载最高 800 公斤，官方列出的用途包括一体化压铸。','g40');
  F('cast_machine','base','压铸岛要专门建厂：现代投 1 万亿韩元在蔚山建 Hypercasting 工厂；利纳马在加拿大韦兰建厂，配 6,100 吨压铸机。',['g7','g26']);
  F('cast_machine','base','广东鸿图在广州的 12,000 吨单元 2023 年 6 月 30 日投产，可做投影面积 30,000 平方厘米、浇注重量超 100 公斤的件，优先服务小鹏。','g21');
  F('cast_die','cavity','用结构合金时，压铸模典型寿命约 10 万模次。','g36');
  F('cast_die','cavity','镶块越做越长，热处理设备要跟上：Kind & Co. 的新真空淬火炉单炉最重 8 吨，适合最长 2,500 毫米的镶块，2026 年初起可用。','g35');
  F('cast_die','frame','赛维达自述：2025 年为小鹏开发 16,000 吨压铸工艺的一体化模具并已量产。','g34');
  F('cast_die','cooling','Regloplas 的 jetPulse 100L 脉冲冷却设备流量最高每分钟 100 升，逐路监控流量，能及早发现单条水路的问题。','g37');
  F('cast_die','vacblock','方达瑞的真空通道可独立布置最多 8 路，通道盒尽量靠近模具。','g38');
  F('cast_alloy','ingot','莱茵菲尔德的 Castasil-37 铸态不用热处理：壁厚 2 到 3 毫米时屈服强度约 120 到 150 兆帕，延伸率约 10% 到 14%。','g29');
  F('cast_alloy','ingot','上海交大轻合金团队的免热处理铝材料用在高合 HiPhi Y 的超大铸件上，结构件约 1700×1500 毫米，减重 15% 到 20%。','g28');
  F('cast_alloy','ingot','美铝 EZCast 合金连续第五年获北美压铸协会奖，获奖件是在 16,000 吨机上打的一体式电池壳。','g27');
  F('cast_alloy','degas','福士科的 FDU 是自动化除气设备，XSR 转子把惰性气体气泡打得更细。','g30');
  F('cast_alloy','filter','福士科 SIVEX FC 泡沫过滤片用无磷酸盐粘结剂，主要作用是降低紊流、让充型平稳，同时截住夹杂和氧化膜。','g31');
  F('cast_alloy','doser','史杰克西 Westomat 4300 DUO 定量炉自述容量大、定量快、给汤准，占地最多可减 45%。','g33');
  U('cast_part','floor','小鹏汽车','中国','P7+ 前后一体式铝压铸车身（自述）','A',['g11']);
  U('cast_part','floor','广东鸿图','中国','广州工厂 12,000 吨单元，优先服务小鹏','A',['g21']);
  U('cast_part','floor','多利科技','中国','盐城工厂用布勒 Carat 920，再订四套','A',['g22']);
  U('cast_part','floor','汉特曼 Handtmann','德国','比伯拉赫工厂用布勒 Carat 610 做大压铸','A',['g24']);
  U('cast_part','floor','利纳马 Linamar','加拿大','韦兰新厂配 6,100 吨压铸机','A',['g26']);
  U('cast_part','floor','Nemak','墨西哥','收购乔治费歇尔铸造业务，美国奥古斯塔新厂试生产','B',['g25']);
  U('cast_part','datum','蔡司 ZEISS','德国','大型自动化 X 光检测系统','B',['g41']);
  U('cast_part','rivet','阿特拉斯·科普柯','瑞典','自冲铆接系统','B',['g42']);
  U('cast_machine','fixed','布勒 Bühler','瑞士','Carat 系列两板式压铸机','A',['g18','g17']);
  U('cast_machine','toggle','力劲集团','中国','16,000 吨压铸单元','A',['g13']);
  U('cast_machine','toggle','意德拉 Idra','意大利','9,000 吨 Giga Press，供特斯拉和现代','A',['g5','g12']);
  U('cast_machine','toggle','伊之密','中国','LEAP 7000T，供长安','A',['g16']);
  U('cast_machine','toggle','海天金属','中国','HDC8800T 等超大型压铸岛（自述）','B',['g15']);
  U('cast_machine','toggle','宇部机械 UBE Machinery','日本','一体化压铸用压铸机','A',['g19']);
  U('cast_machine','toggle','芝浦机械','日本','DC12000GS','A',['g20']);
  U('cast_machine','furnace','史杰克西 StrikoWestofen','德国','Westomat GC 定量保温炉','A',['g32']);
  U('cast_machine','vacuum','方达瑞 Fondarex','瑞士','多通道真空系统','A',['g38','g39']);
  U('cast_machine','extractor','库卡 KUKA','德国','KR FORTEC ultra 重载机器人','B',['g40']);
  U('cast_die','frame','赛维达','中国','16,000 吨级一体化压铸模具（自述）','B',['g34']);
  U('cast_die','cavity','Kind & Co.（GMH 集团）','德国','模具钢与大镶块真空淬火','B',['g35']);
  U('cast_die','cooling','Regloplas','瑞士','模温机与脉冲点冷设备','A',['g37']);
  U('cast_die','vacblock','方达瑞 Fondarex','瑞士','真空通道与真空阀','A',['g38']);
  U('cast_alloy','ingot','美铝 Alcoa','美国','EZCast 免热处理合金','A',['g27']);
  U('cast_alloy','ingot','莱茵菲尔德 Rheinfelden Alloys','德国','Castasil-37','A',['g29']);
  U('cast_alloy','ingot','上海交通大学轻合金团队','中国','免热处理铝材料，用于高合 HiPhi Y','A',['g28']);
  U('cast_alloy','degas','福士科 Foseco','英国','FDU 除气机与 XSR 转子','A',['g30']);
  U('cast_alloy','filter','福士科 Foseco','英国','SIVEX FC 泡沫过滤片','A',['g31']);
  U('cast_alloy','doser','史杰克西 StrikoWestofen','德国','Westomat 定量炉','A',['g33']);
  ST('cast_die','约 10 万模次','结构合金压铸模的典型寿命','g36');
  ST('cast_die','2,500 毫米','Kind & Co. 新淬火炉能处理的最长镶块','g35');
  ST('cast_alloy','195 个','美铝合金一体电池壳替掉的零件数','g27');
  ST('cast_alloy','3,400 公斤','史杰克西 Westomat GC 的保温量','g32');
  TL('2022-05','alloy','Regloplas 推出面向大型结构件模具的 jetPulse 100L 脉冲冷却设备。','g37');
  TL('2023-05-10','caster','利纳马宣布在加拿大韦兰建一体化压铸工厂，配 6,100 吨压铸机。','g26');
  TL('2023-06-30','caster','广东鸿图广州工厂 12,000 吨压铸单元投产。','g21');
  TL('2023-07-20','alloy','上海交大免热处理铝材料用于高合 HiPhi Y 超大铸件。','g28');
  TL('2023-08-31','machine','伊之密两台 LEAP 7000T 交付长安汽车。','g16');
  TL('2023-12-18','caster','多利科技盐城工厂的布勒 Carat 920 投产。','g22');
  TL('2024-04-24','oem','现代汽车宣布投 1 万亿韩元在蔚山建 Hypercasting 工厂。','g7');
  TL('2024-10-09','oem','本田宣布 0 系列用 6,000 吨级大压铸做电池壳体。','g9');
  TL('2024-10-25','caster','汉特曼在比伯拉赫用布勒 Carat 610 开始大压铸。','g24');
  TL('2024-10-29','oem','小鹏介绍 P7+ 的 16,000 吨前后一体压铸车身。','g11');
  TL('2024-11-06','machine','意德拉为现代装的第一台 9,000 吨 Giga Press 投产。','g12');
  TL('2025-03','machine','宇部机械交付一体化压铸用压铸机，自述为日本已交付里锁模力最大。','g19');
  TL('2025-04-22','machine','芝浦机械拿到 2 台 DC12000GS 订单。','g20');
  TL('2025-08-11','oem','福特发布 Universal EV Platform，用大型单件铝铸件。','g8');
  TL('2025-09-25','oem','Thatcham 发布研究：设计得当的一体化铸件修起来可以比钢结构便宜。','g44');
  TL('2026-04-22','oem','沃尔沃 EX60 在 Torslanda 开始量产。','g6');
  TL('2026-07-23','caster','Argus：Nemak 在美国奥古斯塔新厂做压铸试生产。','g25');
  TL('2026-10-26','alloy','美铝 EZCast 合金连续第五年获北美压铸协会奖。','g27');
  S('g45',{t:'江苏博俊工业科技股份有限公司投资者关系活动记录表（2026-002）',p:'博俊科技投资者关系活动记录表',d:'2026-04-08',u:'http://static.cninfo.com.cn/finalpage/2026-04-08/1225084831.PDF',k:'官方',sum:'博俊科技披露：2025 年第三季度起一体化压铸部分项目逐步量产，量产项目有后地板、减震塔、侧围后部内板、前轮罩总成等。'});
  S('g46',{t:'江苏博俊工业科技股份有限公司投资者关系活动记录表（2025-006）',p:'博俊科技投资者关系活动记录表',d:'2025-08-29',u:'http://static.cninfo.com.cn/finalpage/2025-08-29/1224628104.PDF',k:'官方',sum:'博俊科技披露：已拿到北汽一体化压铸相关项目定点，将在减震塔、后地板等产品上合作。'});
  S('g47',{t:'广东鸿图科技股份有限公司2024年年度报告摘要',p:'广东鸿图 2024 年年报摘要',d:'2025-04-29',u:'https://static.cninfo.com.cn/finalpage/2025-04-29/1223380995.PDF',k:'官方',sum:'广东鸿图自述：新能源车身及底盘压铸件含减震塔、副车架、左右 D 柱、左右轮罩等。'});
  S('g48',{t:'Gigacasting technologies (ITONICS)',p:'ITONICS',d:'2026-10-08',u:'https://www.itonics-innovation.com/blog/gigacasting-technologies',k:'机构',sum:'ITONICS 专利梳理：东风汽车 2025 年提交三项专利申请，在压铸前舱、侧围和后地板里预埋钢嵌件。'});
  S('g49',{t:'Mega casting: Driving innovation forward with fewer parts',p:'沃尔沃汽车官网',d:'2026-09-21',u:'https://www.volvocars.com/sg/news/mega-casting-works-in-volvo/',k:'官方',sum:'沃尔沃汽车自述：一体化压铸用一个大型铸造地板件替代约 100 个钣金零件。'});
  S('g50',{t:'文灿集团股份有限公司2024年年度报告摘要',p:'文灿股份 2024 年年报摘要',d:'2025-04-25',u:'http://static.cninfo.com.cn/finalpage/2025-04-26/1223319477.PDF',k:'官方',sum:'文灿股份自述：一体化产品良率超过 95%。'});
  S('g51',{t:'伊之密迈入万吨级压铸机队列：LEAP10000超大型压铸机成功交付秦皇岛信越',p:'伊之密官网',d:'2025-11-27',u:'https://www.yizumi.com/news/product/t94/Delivery-of-Leap10000-to-QinhuangdaoXinyue-20251127',k:'官方',sum:'伊之密交付 LEAP10000 超大型压铸机，自述锁模系统用拓扑优化设计，模板应力刚度经有限元计算。'});
  S('g52',{t:'阜新力劲北方取得大型压铸机尾板专利，适用于大型压铸机',p:'金融界（网易转载）',d:'2025-02-26',u:'https://www.163.com/dy/article/JPAJILIR0519QIKK.html',k:'媒体',sum:'阜新力劲北方机械取得“大型压铸机尾板”专利，授权公告号 CN 222519942 U，申请日期为 2024 年 1 月。'});
  S('g53',{t:'日钢机械-超大型哥林柱智能装备制造基地正式动工',p:'铸造头条',d:'2024-06-18',u:'http://zhuzaotoutiao.com/xw/html/15785.shtml',k:'媒体',sum:'日钢机械的超大型哥林柱制造基地动工，目标是做 20000 吨以上压铸机的哥林柱配套，客户含震雄、力劲、伊之密。'});
  S('g54',{t:'再出机！伊之密LEAP9000超大型压铸机成功交付',p:'伊之密官网',d:'2025-11-21',u:'https://www.yizumi.com/news/product/t94/Deliver-the-LEAP9000-again-20251121',k:'官方',sum:'伊之密交付 LEAP9000 压铸机，自述压射速度 12 米每秒、动态压射力 2100 千牛、响应时间 0.5 毫秒。'});
  S('g55',{t:'Giga Solutions: GIGA Press',p:'Kurtz Ersa 官网',d:'页面未标日期',u:'https://kurtzersa.com/moulding-machines-3/giga-solutions-giga-press',k:'官方',sum:'Kurtz 为超大型压铸件做的切边机：装夹面 4,000×3,000 毫米，可装 25 吨切边模具。'});
  S('g56',{t:'Reis Robotics presents new generation of deburring presses at Euroguss 2026',p:'纽伦堡展览（EUROGUSS 参展商新闻）',d:'2025-12-08',u:'https://images.nuernbergmesse.de/files/55b309ac-4e33-6539-aff4-80c819db8c11.pdf',k:'官方',sum:'Reis Robotics 发布新一代去毛刺压机，净宽 2,600 到 3,600 毫米，安装高度最高 4 米，压力最高 600 吨。'});
  S('g57',{t:'镭镆分享 | 案例分享 — 压铸模具用分流锥',p:'上海镭镆科技官网',d:'2024-10-11',u:'https://www.lamotech.cn/news/14.html',k:'官方',sum:'镭镆科技的 3D 打印分流锥带螺旋随形水路，自述据客户反馈整体压铸节拍提升 21%。'});
  S('g58',{t:'铝合金壳体模具设计',p:'压铸周刊',d:'2024-03-14',u:'https://www.yzweekly.com/jsyy/8916.htm',k:'媒体',sum:'一篇铝合金壳体模具设计文章：动、定模合模用 4 根导柱和导套配合，保证合模稳定、精确。'});
  S('g59',{t:'立中四通轻合金集团股份有限公司2025年半年度报告全文',p:'立中集团 2025 年半年报',d:'2025-08-27',u:'http://static.cninfo.com.cn/finalpage/2025-08-27/1224575354.PDF',k:'官方',sum:'立中集团自述：系列免热处理合金已在新能源汽车一体压铸领域规模化量产应用。'});
  S('g60',{t:'A Very Busy Start To 2025 For Altek',p:'ALTEK 官网',d:'2025-02-24',u:'https://www.altek-al.com/a-very-busy-start-to-2025-for-altek',k:'官方',sum:'ALTEK 2025 年初发运多套 TARDIS 第三代铝灰压榨机，自述车间满负荷。'});

  F('cast_part','wheelhouse','轮罩也在并进铸件。博俊科技披露 2025 年三季度起量产的一体化压铸项目里有前轮罩总成。','g45');
  F('cast_part','tower','减震塔是最早改成压铸的车身件之一。博俊科技拿到北汽定点，将在减震塔、后地板上合作。','g46');
  F('cast_part','cross','广东鸿图自述的车身及底盘压铸件含减震塔、副车架、左右 D 柱、左右轮罩等。','g47');
  F('cast_part','insert','在铸件里预埋钢嵌件是一个专利方向。ITONICS 的梳理显示东风 2025 年提交了三项，分别针对前舱、侧围和后地板。','g48');
  F('cast_part','process','沃尔沃汽车自述：一个大型铸造地板件替代约 100 个钣金零件。','g49');
  F('cast_part','process','良率是这道工序的关键数。文灿股份自述一体化产品良率超过 95%。','g50');
  F('cast_machine','moving','吨位上到一万吨后模板靠计算设计。伊之密自述 LEAP10000 的锁模系统做了拓扑优化，模板应力刚度经有限元计算。','g51');
  F('cast_machine','tail','尾板也有专门的专利。阜新力劲北方机械取得“大型压铸机尾板”专利，2024 年 1 月申请。','g52');
  F('cast_machine','tiebar','拉杆行业里叫哥林柱，是单独的锻件生意。日钢机械 2024 年动工的基地目标是配套 20000 吨以上压铸机。','g53');
  F('cast_machine','sleeve','压射端的量级：伊之密自述 LEAP9000 压射速度 12 米每秒、动态压射力 2100 千牛。','g54');
  F('cast_machine','trim','切边机跟着铸件变大。Kurtz 的机型装夹面 4,000×3,000 毫米，可装 25 吨切边模具。','g55');
  F('cast_machine','trim','Reis Robotics 2025 年底发布的去毛刺压机净宽到 3,600 毫米，压力最高 600 吨。','g56');
  F('cast_die','sleeve','分流锥可以 3D 打印出随形水路。镭镆科技自述据客户反馈整体压铸节拍提升 21%。','g57');
  F('cast_die','guide','常见做法是动、定模之间用 4 根导柱和导套配合，保证合模稳定、精确。','g58');
  F('cast_alloy','master','立中集团自述：系列免热处理合金已在一体压铸领域规模化量产应用。','g59');
  F('cast_alloy','dross','扒出的铝灰还要压榨回收铝。ALTEK 2025 年初自述铝灰压榨机发运满负荷。','g60');
  U('cast_part','wheelhouse','博俊科技','中国','一体化压铸件','B',['g45','g46']);
  U('cast_part','cross','广东鸿图','中国','车身及底盘压铸件','B',['g47']);
  U('cast_machine','moving','伊之密','中国','超大型压铸机','B',['g51']);
  U('cast_machine','tail','力劲（阜新力劲北方机械）','中国','压铸机','B',['g52']);
  U('cast_machine','tiebar','日钢机械','中国','哥林柱','B',['g53']);
  U('cast_machine','trim','Kurtz','德国','切边机','B',['g55']);
  U('cast_machine','trim','Reis Robotics','德国','去毛刺压机','B',['g56']);
  U('cast_die','sleeve','镭镆科技','中国','3D 打印模具镶件','B',['g57']);
  U('cast_alloy','master','立中集团','中国','免热处理合金','B',['g59']);
  U('cast_alloy','dross','ALTEK','英国','铝灰压榨机','B',['g60']);
  TL('2024-06-18','machine','日钢机械超大型哥林柱制造基地动工。','g53');
  TL('2025-08-29','caster','博俊科技披露拿到北汽一体化压铸项目定点。','g46');
  TL('2025-11-27','machine','伊之密交付 LEAP10000 超大型压铸机。','g51');
  })(T._api);

  TIMELINE.sort((a,b)=>a[0]<b[0]?-1:1);
  delete T._api;
})();
