/* 课题：民用涡扇发动机。骨架在前，事实与供应商在后面用 F()/S()/ST()/T() 逐条填入，每条都回原文核对过。 */
(function(){
  const SRC={};
  const part=(id,name,en,qty,blurb,chain,take,drill)=>({id,name,en,qty,blurb,facts:[],chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup:[],rep:[],take,drill});
  const LEVELS={
   tfan:{name:'发动机整机',en:'High-bypass turbofan',scale:'示意模型，通用造型，未按真实尺寸',view:[.6,.25,.75],
    intro:'客机翼下那台发动机，从前往后是风扇、压气机、燃烧室、涡轮。前面的大风扇出了大部分推力，后面的“核心机”负责烧油、带动风扇。一台发动机上万个零件，由整机厂牵头，几十家风险分担伙伴各认领一段。',
    stats:[],
    parts:[
     part('fan','风扇','Fan','1 级，十几到二十几片','最前面那一圈大叶片。吸进来的空气八九成从外涵道直接往后吹，这就是推力的主要来源。',['钛合金锻件、碳纤维预浸料或三维织物','叶片成形、包边、轮盘加工','发动机总装'],'风扇叶片是金属和复材两条路线并存的地方，叶片越大，复材越占便宜。'),
     part('fancase','风扇机匣','Fan case','1 个','包着风扇的短筒。万一叶片断了，它得把碎片兜住，不能让它打穿机身。',['碳纤维织物与树脂、铝合金、芳纶','缠绕或编织、固化、机加工','发动机总装'],'包容机匣是发动机上最大的单个零件之一，改用复材能省下几百公斤。'),
     part('ogv','出口导向叶片与中介机匣','OGVs & intermediate case','1 套','风扇后面一圈不转的叶片把气流捋直，中间的承力机匣把整台发动机挂到飞机上。',['钛合金铸锻件、铝合金、复材','铸造、焊接、机加工','发动机总装'],'结构机匣是风险分担伙伴常拿的份额，技术上不抢眼，但单件价值高。'),
     part('booster','增压级','Booster / LPC','3 至 4 级','跟着风扇一起转的几级小压气机，先给进核心机的空气加一点压。齿轮传动的发动机里它转得更快。',['钛合金锻件','整体叶盘加工','发动机总装'],'普通的一段，值得看的是整体叶盘把叶片和盘做成一件之后，谁来修。'),
     part('hpc','高压压气机','High-pressure compressor','8 至 10 级','一级一级把空气压到几十个大气压。前几级的静子叶片角度可调，后几级温度已经高到要用镍基合金。',['钛合金与镍基高温合金锻件','整体叶盘五轴加工、线性摩擦焊、涂层','发动机总装'],'压比越高越省油，后几级的温度已经逼近材料上限，这是下一代核心机要过的关。'),
     part('combustor','燃烧室','Combustor','1 个','环形的火焰筒，燃油在里面烧到两千度上下。筒壁靠一层冷空气和成千上万个小孔保护。',['镍基与钴基高温合金板材、燃油喷嘴','钣金成形、激光打孔、3D 打印、涂层','发动机总装'],'燃油喷嘴是航空发动机里最早批量用金属 3D 打印的零件。'),
     part('hpt','高压涡轮','High-pressure turbine','1 至 2 级','燃气出了燃烧室先冲到这里，推动涡轮带着高压压气机转。这是全机温度最高、转速最高、应力最大的地方。',['单晶高温合金、粉末高温合金、陶瓷基复材','精密铸造、等温锻造、涂层','发动机总装'],'一台发动机的技术水平和维修成本，一多半落在这一两级涡轮上。','tfhpt'),
     part('lpt','低压涡轮','Low-pressure turbine','3 至 7 级','后面几级大直径涡轮，把燃气剩下的能量取出来带动前面的风扇。',['镍基高温合金铸件、钛铝合金','精密铸造、机加工','发动机总装'],'级数多、叶片多，是减重的重点，钛铝叶片就是在这里先用上的。'),
     part('shaft','主轴与轴承','Shafts & main bearings','2 至 3 根轴','高压、低压两根轴一根套一根，各转各的。几个主轴承托着它们。',['高强度钢与镍基合金锻件、轴承钢、陶瓷球','深孔加工、磨削','发动机总装'],'主轴承是全机寿命件里最讲究的一样，能供货的厂家全球就那么几家。'),
     part('agb','附件齿轮箱','Accessory gearbox','1 个','从主轴上取一点功率，带动发电机、液压泵、燃油泵和滑油泵。',['铝镁合金铸件、齿轮钢','壳体铸造、齿轮磨削','发动机总装'],'不起眼的一箱齿轮，但飞机上的电和液压都从这里来。'),
     part('fadec','发动机控制器','FADEC','1 台，双通道','发动机的电脑。飞行员推油门只是提要求，供多少油、叶片转几度都由它算。',['处理器、传感器、燃油计量装置','电子装配与试验','发动机总装'],'控制器通常由整机厂和航电大厂的合资公司来做，是软件和数据的入口。'),
     part('nozzle','排气喷口与尾锥','Exhaust nozzle & plug','1 套','燃气最后从这里排出去。',['钛合金、高温合金板材、陶瓷基复材','钣金焊接','短舱或发动机总装'],'技术含量不高，但陶瓷基复材最早的民用尝试之一就在这里。')]},
   tfhpt:{name:'高压涡轮',en:'High-pressure turbine',scale:'示意模型，沿轴线拆开',view:[.5,.4,.78],
    intro:'把高压涡轮的一级拆开：前面是一圈不动的导向叶片，后面是装在涡轮盘上的工作叶片，叶尖外侧是一圈外环。燃气温度比叶片材料的熔点还高几百度，全靠内部通冷气和表面涂层撑着。',
    stats:[],
    parts:[
     part('vane','导向叶片','Nozzle guide vanes','几十片','固定不动的一圈叶片，把燃烧室出来的燃气加速并拧到合适的角度。它最先迎上最热的燃气。',['单晶或定向凝固高温合金','精密铸造、打孔、涂层','发动机总装'],'导叶不转动，是陶瓷基复材从外环往里推进时最可能先替换的下一个零件。'),
     part('disk','涡轮盘','Turbine disk','1 个','中间那个厚盘，边缘开一圈槽卡住叶片。每分钟一万多转，每片叶片对它的拉力有十几吨。',['镍基粉末高温合金','制粉、热等静压、等温锻造、机加工','发动机总装'],'盘一旦破裂，碎片是包不住的，所以它是全机管得最严的零件，粉末里一粒杂质都可能引发全机队召回。'),
     part('blade','工作叶片','Turbine blades','60 至 80 片','插在盘上的那一圈叶片。每片只有巴掌大，里面是迷宫一样的冷却通道。',['单晶镍基高温合金母合金、铼等稀有金属','单晶精密铸造、打孔、涂层','发动机总装'],'叶片是高价值的消耗件，大修时成套更换，谁能铸、谁能修，都是长期生意。','tfblade'),
     part('retainer','叶片锁片','Blade retainers','1 圈','把叶片在轴向上锁住的小零件。',['镍基高温合金','冲压、机加工','发动机总装'],'普通零件。'),
     part('cover','前挡板','Cover plate','1 个','贴在盘前面的薄盘，把冷却空气引到叶片根部。',['镍基粉末高温合金','锻造、机加工','发动机总装'],'冷却空气怎么走，和叶片内腔设计是一套东西。'),
     part('seal','封严件','Seals','若干','篦齿、刷式或蜂窝封严，不让高压气从缝里漏走。',['镍基高温合金、蜂窝材料','机加工、钎焊','发动机总装'],'每少漏一点气就多一点效率，封严是不显眼的省油来源。'),
     part('shroud','涡轮外环','Turbine shroud','一圈几十块','叶尖外面的一圈扇形块。它和叶尖之间的缝越小，漏掉的燃气越少。',['镍基高温合金，或碳化硅陶瓷基复材','铸造加涂层，或复材制备','发动机总装'],'这是陶瓷基复材在民用发动机热端第一个批量用上的零件：不转动、受力小，适合先试。','tfcmc'),
     part('case','机匣与间隙控制','Case & active clearance control','1 套','外面的机匣。巡航时往它身上吹冷气，让它收缩一点，把叶尖间隙收小。',['镍基高温合金环锻件','环轧、机加工','发动机总装'],'机匣环件是锻造厂的传统业务，长协一签就是很多年。'),
     part('shaftcone','后轴颈','Rear shaft','1 个','把涡轮盘的扭矩传给高压轴。',['镍基高温合金锻件','锻造、机加工','发动机总装'],'也是限寿件，和盘一起管。')]},
   tfblade:{name:'单晶涡轮叶片',en:'Single-crystal turbine blade',scale:'示意模型，剖开示意',view:[.5,.3,.82],
    intro:'一片高压涡轮叶片，整片金属是一颗完整的晶体，没有晶界。里面是空的，冷气从叶根进来，在迷宫里绕几圈，再从表面几百个小孔冒出来，贴着叶片形成一层气膜。外面还有一层陶瓷隔热。',
    stats:[],
    parts:[
     part('airfoil','叶身','Airfoil wall','1 片','叶片受热受力的主体，壁厚不到一毫米。',['含铼、钽等元素的单晶母合金锭','真空感应熔炼、定向凝固铸造','叶片厂'],'合金一代一代往里加铼、钌，耐温上去了，成本和密度也上去了，现在的方向是少用铼。'),
     part('core','内部冷却通道','Internal cooling passages','1 套','叶片里面的空腔。铸造时靠一根陶瓷型芯占住位置，浇完再用碱把型芯溶掉。',['硅基或铝基陶瓷型芯','型芯注射成形、烧结、脱芯','叶片厂'],'型芯是叶片成品率的头号杀手：又细又脆，浇注时一偏，壁厚就不合格。'),
     part('holes','气膜孔','Film cooling holes','几百个','叶片表面的小斜孔，直径零点几毫米。冷气从这里出来，在叶片外面铺一层保护膜。',['电极、激光器','电火花打孔、激光打孔','叶片厂'],'孔要穿过陶瓷涂层再穿过金属，角度和形状都有讲究，打孔设备是专门的行当。'),
     part('bond','粘结层','Bond coat','1 层','金属和陶瓷之间的过渡层，含铝和铂，既防氧化，又让陶瓷粘得住。',['铂、镍钴铬铝钇合金粉末','电镀加渗铝、低压等离子喷涂','涂层厂'],'涂层往往不是叶片厂自己做，而是另一批专门的涂层公司。'),
     part('tbc','热障涂层','Thermal barrier coating','1 层','最外面零点一到零点三毫米的氧化锆陶瓷，能让金属表面降一百多度。',['氧化钇稳定氧化锆粉末或靶材','电子束物理气相沉积、等离子喷涂','涂层厂'],'陶瓷层一旦剥落，下面的金属很快就烧坏。沙尘多的航线上叶片寿命短，就是因为这一层。'),
     part('tip','叶尖','Blade tip','1 处','叶片最外端，离外环只有零点几毫米，是最容易烧蚀和磨损的地方。',['与叶身同材','铸造、磨削、叶尖修复','叶片厂与维修厂'],'叶尖修复是发动机维修里量最大的一类活。'),
     part('platform','缘板','Platform','1 个','叶身根部的小平台，一圈叶片的缘板拼起来就是燃气通道的内壁。',['与叶身同材','一体铸造','叶片厂'],'单晶铸造时，这个突然变宽的台阶最容易长出杂晶。'),
     part('root','榫头','Fir-tree root','1 个','枞树形的根，插进涡轮盘的槽里。全部离心力靠这几对齿扛。',['与叶身同材','缓进给磨削','叶片厂'],'榫齿的磨削精度以微米计，是叶片机加工里最关键的一刀。'),
     part('selector','选晶器','Grain selector','铸造用','铸型底部的一段螺旋细管。金属从下往上凝固，很多晶粒挤进螺旋，最后只有一颗能长出来，整片叶片就是它。',['蜡模','蜡模组合','叶片厂'],'单晶不是“炼”出来的，是在凝固时“选”出来的，靠的是炉子里的温度梯度和抽拉速度。'),
     part('shell','陶瓷型壳','Ceramic shell mould','铸造用','蜡模外面一层层沾浆、撒砂做成的壳，脱蜡以后往里浇金属。',['氧化铝、氧化锆、硅溶胶','沾浆、撒砂、脱蜡、焙烧','叶片厂'],'熔模铸造是几千年的老工艺，难处在于一千五百度的金属在壳里要慢慢待上个把小时。')]},
   tfcmc:{parent:'tfhpt',name:'陶瓷基复材外环',en:'CMC turbine shroud',scale:'示意模型，材料层次放大示意',view:[.5,.35,.8],
    intro:'陶瓷基复合材料是在碳化硅陶瓷里埋进碳化硅纤维。陶瓷耐热但脆，有了纤维就不会一裂到底。它的密度只有高温合金的三分之一，能多扛一两百度，而且可以少用甚至不用冷却空气。',
    stats:[],
    parts:[
     part('fiber','碳化硅纤维','SiC fiber','每束几百根','比头发丝还细的陶瓷纤维，是整个材料的骨架。',['聚碳硅烷先驱体','纺丝、不熔化处理、高温烧成','复材制造厂'],'全球能批量供应第三代碳化硅纤维的厂家屈指可数，这是整条链上最窄的一环。'),
     part('interphase','界面层','Interphase coating','每根纤维 1 层','包在每根纤维外面的一层氮化硼，不到一微米厚。裂纹走到这里会拐弯，材料才不会脆断。',['含硼、氮的气体','化学气相沉积','复材制造厂'],'这层看不见的涂层决定了材料是“陶瓷”还是“复合材料”。'),
     part('preform','预制体','Preform','1 个','把纤维束织成布、叠成或编成零件的形状。',['涂好界面层的纤维束','编织、铺层','复材制造厂'],'铺层方式各家不一样，有用单向带的，也有用三维编织的。'),
     part('matrix','碳化硅基体','SiC matrix','填满空隙','把纤维之间的空隙填满的陶瓷。可以渗熔融的硅进去反应生成，也可以用气体慢慢沉积。',['硅、碳、含硅气体或先驱体','熔渗、化学气相渗透、先驱体浸渍裂解','复材制造厂'],'熔渗快而致密，气相渗透慢而纯净，两条工艺路线分别对应不同的厂家。'),
     part('ebc','环境障涂层','Environmental barrier coating','1 至 3 层','碳化硅怕高温水蒸气，燃气里恰好全是水蒸气。所以表面要再涂一层稀土硅酸盐挡住。',['硅、稀土硅酸盐粉末','等离子喷涂','复材制造厂或涂层厂'],'没有这层涂层，陶瓷基复材在发动机里撑不了多久。涂层寿命是它往更热的部位推进的门槛。'),
     part('segment','外环扇段成品','Finished shroud segment','一圈几十块','加工好的一块弧形件。几十块拼成一圈，围在涡轮叶尖外面。',['致密化后的坯件','金刚石磨削、无损检测','发动机总装'],'陶瓷件硬，加工只能磨，检测只能靠 CT，这两步的成本不比做材料低。'),
     part('hanger','金属挂架','Hanger','与扇段配套','把陶瓷扇段挂到金属机匣上的支架。',['镍基高温合金','铸造、机加工','发动机总装'],'陶瓷和金属受热膨胀差一大截，怎么挂是设计上最费心思的地方。'),
     part('seal','片间封严条','Inter-segment seals','与扇段配套','插在相邻两块之间的薄片，堵住缝。',['钴基或镍基合金薄带','冲压','发动机总装'],'普通零件。')]}
  };
  const ORDER=['tfan','tfhpt','tfblade','tfcmc'];
  const TIMELINE=[];
  const P=(lv,id)=>{const p=LEVELS[lv].parts.find(x=>x.id===id); if(!p) throw new Error('no part '+lv+'/'+id); return p;};
  const add=(id,t,p,d,u,k,sum)=>{SRC[id]={t,p,d,u,k,sum};};
  const F=(lv,id,text,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.facts.push([text,src]);};
  const S=(lv,id,co,region,role,conf,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.sup.push([co,region,role,conf,a]);};
  const ST=(lv,val,label,src)=>{if(!SRC[src])throw new Error('no src '+src); LEVELS[lv].stats.push([val,label,src]);};
  const T=(date,lv,text,src)=>{if(!SRC[src])throw new Error('no src '+src); TIMELINE.push([date,lv,text,src]);};

  add("t1","GE 交付第 10 万块陶瓷基复材外环","GE Aerospace","2021-08-11","https://www.geaerospace.com/news/press-releases/other-news-information/ge-aviation-reaches-new-milestones-advanced-manufacturing","官方","阿什维尔和奥本两座工厂的产量里程碑，LEAP 每台 18 块外环。");
  add("t2","GE 在亨茨维尔建两座材料工厂","GE Aerospace","2016-06-16","https://www.geaerospace.com/news/press-releases/other-news-information/ge-aviation-build-unique-materials-factories","官方","碳化硅纤维和预浸带两座工厂，投资 2 亿多美元。");
  add("t3","日本碳素、GE、赛峰合资做碳化硅纤维","GE Aerospace","2012-02-27","https://www.geaerospace.com/news/press-releases/joint-ventures/nippon-carbon-company-ge-and-safran-establish-silicon-carbide","官方","NGS Advanced Fibers 的股权和厂址。");
  add("t4","陶瓷基复材随 LEAP 上天","Oak Ridge National Laboratory","2017-01-03","https://www.ornl.gov/news/ceramic-matrix-composites-take-flight-leap-jet-engine","机构","橡树岭实验室讲这种材料的来历、工艺和产能目标。");
  add("t5","CFM：LEAP 成熟度新里程碑","CFM International","2025-11-17","https://www.cfmaeroengines.com/press-articles/cfm-international-reaches-new-milestones---for-leap-engine-maturity","官方","高压涡轮耐久性升级包和反向引气系统的装机进度。");
  add("t6","普惠召回 1,200 台 PW1100G 检查","FlightGlobal","2023-07-25","https://flightglobal.com/engines/pandw-to-recall-1200-pw1000gs-for-inspections-in-latest-blow-to-airline-operations/154269.article","媒体","粉末金属污染的起因、生产时间和厂址。");
  add("t7","问题涡轮盘让普惠三季度亏损 25 亿美元","FlightGlobal","2023-10-25","https://flightglobal.com/engines/defective-disks-push-pandw-to-25bn-third-quarter-loss-as-executives-stress-recovery-plan/155525.article","媒体","计提金额、拆发数量和寿命限制。");
  add("t8","罗罗 1.1 亿英镑叶片铸造厂开业","Manufacturing Management","页面未标日期","https://manufacturingmanagement.co.uk/content/news/business-minister-opens-110m-rolls-royce-advanced-turbine-blade-casting-facility","媒体","罗瑟勒姆单晶叶片工厂的产能和自动化。");
  add("t9","Howmet 2025 财年年报","Howmet Aerospace（10-K，2025 财年）","2026-02","https://www.sec.gov/Archives/edgar/data/4281/000000428126000012/hwm-20251231.htm","官方","发动机产品业务、客户集中度、对手和工厂。");
  add("t10","GE 与赛峰庆祝 CFM 成立五十年","GE Aerospace","2024-09-23","https://www.geaerospace.com/news/articles/extraordinary-together-ge-aerospace-and-safran-aircraft-engines-celebrate-50th-anniversary","官方","两家的分工、累计交付量和合约期限。");
  add("t11","CFM：建立在承诺上的成功","CFM International","1996-12-07","https://www.cfmaeroengines.com/press-articles/cfm-international-success-built-on-commitment/","官方","早期分工和总装地点。");
  add("t12","赛峰罗切斯特复材工厂十周年","Safran","2024-10-15（网址所示）","https://www.safran-group.com/news/safran-aerospace-composites-celebrates-10-years-manufacturing-rochester-new-hampshire-2024-10-15","官方","与 Albany 合办工厂做 LEAP 风扇叶片和机匣。");
  add("t13","Albany：CFM LEAP 项目页","Albany International","页面未标日期（2026 年在线）","https://www.albint.com/engineered-composites/industries/commercial-aerospace/cfm-leap-engine/","官方","每台 18 片复材风扇叶片，三处合办工厂。");
  add("t14","GE 2025 年四季度业绩","GE Aerospace","2026-01-22","https://www.geaerospace.com/news/press-releases/ge-aerospace-announces-fourth-quarter-2025-results","官方","LEAP 交付量增长 28%，供应商来料增长四成。");
  add("t15","GE 2025 年商用发动机交付增长 25%","FlightGlobal","2026-01（正文称 22 January 披露）","https://www.flightglobal.com/engines/ge-commercial-engine-deliveries-jumped-25-in-2025-amid-supply-chain-recovery/166035.article","媒体","LEAP 交付 1,802 台，商用发动机共 2,386 台。");
  add("t16","MTU 拿下 PW1100G-JM 18% 份额","MTU Aero Engines","2011-09-28","https://mtu.de/newsroom/press/press-archive/press-archive-detail/mtu-takes-18-percent-share-in-the-purepowerr-pw1100g-jm-engine-program","官方","MTU 负责低压涡轮和高压压气机前四级。");
  add("t17","MTU 交付第 5,000 个低压涡轮","MTU Aero Engines","2025-09-25","https://www.mtu.de/newsroom/press/press-archive/press-archive-detail/mtu-aero-engines-celebrates-5000th-low-pressure-turbine-for-the-pratt-whitney-gtftm-pw1100g-jm-engine/","官方","波兰工厂是该型低压涡轮的独家供应方。");
  add("t18","FADEC Alliance 为 GE 新一代发动机供货","BAE Systems","2018-05-24","https://www.baesystems.com/en-us/article/fadec-alliance-to-support-next-generation-ge-aviation-engines","官方","合资结构和覆盖的发动机型号。");
  add("t19","FADEC International 与 GE 成立合资公司","GE Aerospace","2012-11-29","https://www.geaerospace.com/news/press-releases/joint-ventures/fadec-international-signs-joint-venture-ge-provide-digital-controls","官方","LEAP 控制器的独家供应安排。");
  add("t20","航宇科技 2024 年年度报告","航宇科技（2024 年年度报告）","2025-04-08","https://static.cninfo.com.cn/finalpage/2025-04-08/1223020969.PDF","官方","LEAP 机匣锻件和海外客户。");
  add("t21","航宇科技签署长期供货协议公告","航宇科技（公告 2025-060）","2025-07-05","https://static.cninfo.com.cn/finalpage/2025-07-05/1224084945.PDF","官方","2025 至 2029 年约 4,460 万美元。");
  add("t22","航亚科技董事长访谈","中国证券报·中证网","2025-11-19","https://www.cs.com.cn/ssgs/gsxw/202511/t20251119_6524002.html","媒体","产品和海外客户。");
  add("t23","GE 复材风扇叶片三十年","GE Aerospace","2026-03-17","https://www.geaerospace.com/news/articles/thirty-years-and-300-million-flight-hours-later-ge-aerospaces-carbon-fiber-composites-are","官方","从 GE90 的 22 片到 GE9X 的 16 片。");
  add("t24","GE9X 获 FAA 认证","GE Aerospace","2020-09-28","https://www.geaerospace.com/news/articles/product/ge9x-engine-achieves-faa-certification","官方","取证时间和试验规模。");
  add("t25","赛峰与 RTI 签钛铝合金供货协议","Business Wire（RTI 新闻稿）","2014-09-16","https://businesswire.com/news/home/20140916005620/en/Snecma-Safran-and-RTI-International-Metals-Sign-Titanium-Aluminide-Supply-Agreement-for-LEAP-Engine-Program","官方","LEAP 低压涡轮叶片材料。");
  add("t26","Avio 加入 PW1100G-JM 项目","Airframer（Avio 新闻稿）","2012-04-04","https://www.airframer.com/news/release/avio-joins-the-pw1100g-jm-engine-program","官方","风扇驱动齿轮系统和附件齿轮箱。");
  add("t27","MTU：齿轮传动涡扇家族","MTU Aero Engines","页面未标日期（2026 年在线）","https://www.mtu.de/engines/commercial-aircraft-engines/narrowbody-and-regional-jets/gtf-engine-family","官方","各型号份额和 MTU 负责的部件。");
  add("t28","Albany 罗切斯特工厂探访","CompositesWorld","页面未标日期","https://compositesworld.com/articles/plant-tour-albany-engineered-composites-rochester-nh-us","媒体","三维编织加 RTM 的工艺和年产量。");
  ST("tfan","1,802 台","2025 年 CFM 交付的 LEAP 发动机，比上年多 28%","t15");
  ST("tfan","50 对 50","CFM 由 GE 与赛峰各占一半，合约延到 2040 年","t10");
  ST("tfan","42,500 台以上","CFM 成立五十年累计交付的发动机（2024 年）","t10");
  ST("tfan","18%","MTU 在普惠 PW1100G-JM 项目里的份额","t27");
  ST("tfhpt","1,200 多套","2025 年前 CFM 做出的高压涡轮耐久性升级包","t5");
  ST("tfhpt","29 亿美元","RTX 2023 年三季度为粉末金属问题计提的费用","t7");
  ST("tfhpt","600 至 700 台","到 2026 年要提前拆下检修的 PW1100G","t7");
  ST("tfblade","10 万片以上","罗罗罗瑟勒姆铸造厂的单晶叶片设计年产能","t8");
  ST("tfblade","减半","该厂称自动化把单片叶片的制造时间缩短 50%","t8");
  ST("tfcmc","10 万块","GE 到 2021 年交付的陶瓷基复材涡轮外环","t1");
  ST("tfcmc","2,400 华氏度","陶瓷基复材能承受的温度（约 1,316 摄氏度）","t4");
  ST("tfcmc","15 亿美元","GE 为把这项技术商业化投入的资金","t4");
  ST("tfcmc","3.6 万块/年","橡树岭实验室 2017 年所说的 2020 年产能目标","t4");
  F("tfan","fan","LEAP 每台有 18 片碳纤维复材风扇叶片，一套还配 1 个风扇机匣和 18 个叶间垫块。","t13");
  F("tfan","fan","这种叶片先把碳纤维织成三维预制体，再用树脂传递模塑（RTM）成形。","t28");
  F("tfan","fan","GE90 在 1995 年首次把复材风扇叶片用上商用发动机，一台 22 片；到 GE9X 只需 16 片。","t23");
  F("tfan","fan","美国罗切斯特工厂的合同年产量是风扇叶片约 1 万片、机匣约 1,500 个、垫块约 3 万个。","t28");
  F("tfan","fancase","赛峰与 Albany 在美国罗切斯特合办的工厂，用 RTM 工艺做 LEAP 的风扇叶片和风扇机匣。","t12");
  F("tfan","fancase","Albany 之后又与赛峰在法国 Commercy 和墨西哥克雷塔罗合办了同类工厂。","t13");
  F("tfan","fancase","航宇科技 2024 年年报称，公司是取得授权制造 LEAP 发动机风扇机匣锻件的企业之一。","t20");
  F("tfan","booster","CFM 的老分工：赛峰做低压系统，包括风扇、增压级、低压涡轮和附件齿轮箱。","t11");
  F("tfan","hpc","CFM 发动机的核心机归 GE：高压压气机、燃烧室和高压涡轮。","t10");
  F("tfan","hpc","普惠 PW1100G-JM 的高压压气机前四级由 MTU 负责，MTU 还做其中的镍基整体叶盘和刷式封严。","t27");
  F("tfan","hpc","航亚科技的产品主要是压气机叶片、整体叶盘、机匣和涡轮盘，客户包括赛峰、中国航发、GE 和罗罗。","t22");
  F("tfan","combustor","GE 奥本工厂 2015 年起生产 3D 打印燃油喷嘴头，2021 年交付第 10 万个；LEAP 每台 18 或 19 个喷嘴。","t1");
  F("tfan","combustor","GE9X 的燃烧室内外衬套用了陶瓷基复材，全机共 5 种陶瓷基复材零件。","t4");
  F("tfan","hpt","CFM 在 2024 年 12 月取证的高压涡轮耐久性升级包，不到一年做了 1,200 多套，恶劣环境下在翼时间可翻一倍以上。","t5");
  F("tfan","hpt","2023 年普惠披露，部分 PW1100G 的高压涡轮盘用了受污染的粉末金属，约 1,200 台发动机要提前返厂检查。","t6");
  F("tfan","lpt","MTU 的波兰工厂是 PW1100G-JM 低压涡轮的独家供应方，2025 年 9 月交付第 5,000 个低压涡轮模块。","t17");
  F("tfan","lpt","2014 年 RTI 与赛峰签长期协议，供应钛铝合金，用来做 LEAP 的低压涡轮叶片。","t25");
  F("tfan","shaft","Howmet 称自己能生产 90% 以上的航空发动机结构件和转动件；发动机用的无缝轧环多是镍基高温合金。","t9");
  F("tfan","agb","2012 年 Avio 加入 PW1100G-JM 项目，与普惠分担风扇驱动齿轮系统的生产，并设计附件齿轮箱和滑油箱。","t26");
  F("tfan","fadec","LEAP 的电子控制器由 FADEC Alliance 独家供应，它是 GE 与 FADEC International 的合资公司。","t19");
  F("tfan","fadec","FADEC International 本身是 BAE Systems 与赛峰的合资公司；同一套体系还给 GE9X 和 Passport 供货。","t18");
  F("tfhpt","disk","有问题的涡轮盘是普惠在 2015 年底到 2021 年初生产的；粉末在纽约州自产，盘件在佐治亚州哥伦布加工。","t6");
  F("tfhpt","disk","普惠后来把问题盘的寿命限制在 5,000 到 7,000 个循环，并要求每 2,800 到 3,800 个循环检查一次。","t7");
  F("tfhpt","disk","波及的不只是高压涡轮盘：普惠称 1,000 多台 PW1100G 的高压压气机盘和涡轮盘都可能有问题。","t7");
  F("tfhpt","blade","Howmet 说，它最大的几家客户自己也有高温合金熔炼炉，自产一部分叶片精铸件。","t9");
  F("tfhpt","blade","罗罗在英国罗瑟勒姆的叶片铸造厂投资 1.1 亿英镑，设计年产能超过 10 万片单晶涡轮叶片。","t8");
  F("tfhpt","shroud","LEAP 的高压涡轮外环用陶瓷基复材做，每台 18 块；GE 阿什维尔工厂 2021 年交付了第 10 万块。","t1");
  F("tfhpt","shroud","陶瓷基复材的重量约为传统金属合金的三分之一，耐温能力约为两倍。","t1");
  F("tfhpt","case","航宇科技 2024 年年报称，公司是为 LEAP 生产高压涡轮机匣锻件的企业之一。","t20");
  F("tfhpt","case","2025 年 7 月，航宇科技公告与一家国际大型商用航空发动机制造商签长期协议，2025 至 2029 年采购额约 4,460 万美元。","t21");
  F("tfhpt","seal","MTU 为普惠齿轮传动涡扇生产刷式封严。","t27");
  F("tfblade","airfoil","罗罗罗瑟勒姆工厂做的单晶叶片用在遄达 XWB 等发动机上，工厂计划 2017 年全面投产。","t8");
  F("tfblade","core","Howmet 在田纳西州莫里斯敦有一座专做航空与燃机陶瓷制品的工厂。","t9");
  F("tfblade","tbc","Howmet 密歇根州怀特霍尔基地把航空和燃机铸件与涂层放在一起做。","t9");
  F("tfblade","shell","罗罗称，罗瑟勒姆工厂靠一体化的蜡模生产线等自动化手段，把一片叶片的制造时间缩短了一半。","t8");
  F("tfcmc","fiber","2012 年日本碳素、GE 和赛峰合资成立 NGS Advanced Fibers，在日本富山生产碳化硅连续纤维，三方持股 50%、25%、25%。","t3");
  F("tfcmc","fiber","2016 年 GE 宣布在美国亨茨维尔投资 2 亿多美元建两座工厂，其中一座生产碳化硅纤维，技术从 NGS 授权。","t2");
  F("tfcmc","fiber","亨茨维尔的纤维厂拿到美国空军研究实验室 2,190 万美元资助，产品也卖给美国国防部、赛峰等外部客户。","t2");
  F("tfcmc","interphase","GE 的做法是给纤维涂一层含氮化硼的专有涂层。","t4");
  F("tfcmc","preform","亨茨维尔的第二座工厂由 GE 独资，给纤维上涂层并做成预浸带，再送到阿什维尔做成零件。","t2");
  F("tfcmc","matrix","GE 用熔渗工艺量产陶瓷基复材，做出来的基体是含 10% 到 15% 硅的碳化硅。","t4");
  F("tfcmc","segment","LEAP 上只有一种陶瓷基复材零件，就是这圈涡轮外环，每台 18 块。","t4");
  F("tfcmc","segment","阿什维尔工厂 2014 年开始生产陶瓷基复材，到 2021 年累计交付 10 万块外环。","t1");
  F("tfcmc","segment","陶瓷基复材比镍基高温合金需要的冷却气少。","t4");
  S("tfan","fan","Safran Aircraft Engines","法国","CFM 分工里负责风扇和低压涡轮","A","t10");
  S("tfan","fan","Albany Engineered Composites","美国","与赛峰合营工厂，做 LEAP 的三维编织复材风扇叶片","A","t13");
  S("tfan","fancase","Albany Engineered Composites","美国","LEAP 复材风扇机匣","A","t13");
  S("tfan","fancase","航宇科技","中国","获授权制造 LEAP 风扇机匣锻件的企业之一","A","t20");
  S("tfan","booster","Safran Aircraft Engines","法国","CFM 分工里的低压系统：风扇、增压级、低压涡轮","A","t11");
  S("tfan","hpc","GE Aerospace","美国","CFM 分工里负责核心机","A","t10");
  S("tfan","hpc","MTU Aero Engines","德国","PW1100G-JM 高压压气机前四级","A","t27");
  S("tfan","hpc","航亚科技","中国","压气机叶片、整体叶盘、机匣，客户含赛峰、GE、罗罗","B","t22");
  S("tfan","combustor","GE Aerospace","美国","LEAP 燃油喷嘴头的增材制造（奥本工厂）","A","t1");
  S("tfan","hpt","GE Aerospace","美国","CFM 发动机的高压涡轮","A","t10");
  S("tfan","lpt","MTU Aero Engines","德国","PW1100G-JM 高速低压涡轮","A","t17");
  S("tfan","lpt","Safran Aircraft Engines","法国","CFM 发动机的低压涡轮","A","t10");
  S("tfan","lpt","RTI International Metals","美国","LEAP 低压涡轮叶片用的钛铝合金材料","A","t25");
  S("tfan","shaft","Howmet Aerospace","美国","发动机叶片与无缝轧环","A","t9");
  S("tfan","agb","Avio Aero","意大利","PW1100G-JM 的附件齿轮箱设计与风扇驱动齿轮系统生产","A","t26");
  S("tfan","agb","Safran Aircraft Engines","法国","CFM56 的附件齿轮箱","A","t11");
  S("tfan","fadec","FADEC Alliance","美国","LEAP、GE9X、Passport 的发动机电子控制器","A","t18");
  S("tfan","fadec","BAE Systems","英国","FADEC International 的股东之一","A","t18");
  S("tfhpt","disk","Pratt & Whitney","美国","自产粉末金属并加工涡轮盘","B","t6");
  S("tfhpt","blade","Howmet Aerospace","美国","带复杂冷却和涂层的涡轮叶片精铸件","A","t9");
  S("tfhpt","blade","Precision Castparts","美国","Howmet 年报点名的铸件、环件与锻件对手","A","t9");
  S("tfhpt","blade","Rolls-Royce","英国","自建单晶叶片铸造厂（罗瑟勒姆）","B","t8");
  S("tfhpt","shroud","GE Aerospace","美国","LEAP 陶瓷基复材涡轮外环（阿什维尔工厂）","A","t2");
  S("tfhpt","case","航宇科技","中国","LEAP 高压涡轮机匣锻件","A","t20");
  S("tfhpt","seal","MTU Aero Engines","德国","刷式封严","A","t27");
  S("tfblade","core","Howmet Aerospace","美国","陶瓷制品（莫里斯敦工厂）","A","t9");
  S("tfblade","tbc","Howmet Aerospace","美国","铸件与涂层（怀特霍尔工厂）","A","t9");
  S("tfblade","airfoil","Rolls-Royce","英国","单晶涡轮叶片铸造","B","t8");
  S("tfblade","airfoil","Howmet Aerospace","美国","涡轮叶片精铸件","A","t9");
  S("tfcmc","fiber","NGS Advanced Fibers","日本","碳化硅连续纤维（日本碳素、GE、赛峰合资）","A","t3");
  S("tfcmc","fiber","日本碳素","日本","NGS 的控股方，持股 50%","A","t3");
  S("tfcmc","fiber","GE Aerospace","美国","亨茨维尔碳化硅纤维厂","A","t2");
  S("tfcmc","preform","GE Aerospace","美国","陶瓷基复材预浸带（亨茨维尔）","A","t2");
  S("tfcmc","segment","GE Aerospace","美国","陶瓷基复材外环成品（阿什维尔）","A","t1");
  T("1974","prog","GE 与赛峰签约成立各占一半的 CFM International。","t10");
  T("2011-09-28","prog","MTU 拿下普惠 PW1100G-JM 项目 18% 的份额。","t16");
  T("2012-02-27","supply","日本碳素、GE、赛峰宣布合资成立 NGS，生产碳化硅纤维。","t3");
  T("2012-04-04","supply","Avio 加入 PW1100G-JM 项目，分担风扇驱动齿轮系统的生产。","t26");
  T("2012-11-29","supply","GE 与 FADEC International 合资成立 FADEC Alliance，独家供应 LEAP 的控制器。","t19");
  T("2014-09-16","supply","RTI 与赛峰签长期协议，为 LEAP 低压涡轮叶片供应钛铝合金。","t25");
  T("2016","prog","LEAP 发动机投入商业运营。","t1");
  T("2016-06-16","supply","GE 宣布在亨茨维尔投资 2 亿多美元，建碳化硅纤维和预浸带两座工厂。","t2");
  T("2020-09-28","prog","GE9X 获美国联邦航空局适航认证。","t24");
  T("2021-08-11","supply","GE 宣布交付第 10 万块陶瓷基复材外环和第 10 万个 3D 打印燃油喷嘴头。","t1");
  T("2023-07-25","issue","普惠披露粉末金属污染，约 1,200 台 PW1100G 要提前返厂检查。","t6");
  T("2023-10-25","issue","RTX 为此在三季度计提 29 亿美元，预计到 2026 年提前拆下 600 至 700 台。","t7");
  T("2024-09-23","prog","CFM 成立五十年，累计交付 42,500 多台，合约延长到 2040 年。","t10");
  T("2024-12","issue","LEAP-1A 的高压涡轮耐久性升级包取证。","t5");
  T("2025-07-05","supply","航宇科技公告与国际商用发动机制造商签长期供货协议，约 4,460 万美元。","t21");
  T("2025-09-25","supply","MTU 波兰工厂交付第 5,000 个 PW1100G-JM 低压涡轮模块。","t17");
  T("2025-11-17","issue","CFM 称升级包已做出 1,200 多套，近一半在役 LEAP-1A 装上了反向引气系统。","t5");
  T("2026-01-22","prog","GE 公布 2025 年 LEAP 交付量创纪录，比上年多 28%。","t14");
  TOPICS.turbofan={id:"turbofan",name:"民用涡扇发动机",en:"Civil turbofan engine",root:"tfan",main:{"tfan": "tfhpt", "tfhpt": "tfblade"},tl:{"prog": "型号与交付", "supply": "供应链与产能", "issue": "耐久性与召回"},tlTitle:"一台发动机，几十家分工",tlSpan:"1974 年 – 2026 年 1 月",SRC,LEVELS,ORDER,TIMELINE};
})();
