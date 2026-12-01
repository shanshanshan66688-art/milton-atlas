/* 课题：车载激光雷达。骨架在前，核对后的数据由 LIDAR_DATA 段填入。 */
(function(){
  const SRC={};
  const part=(id,name,en,qty,blurb,chain,take,drill)=>({id,name,en,qty,blurb,facts:[],chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup:[],rep:[],take,drill});
  const LEVELS={
   lidar_unit:{name:'整机',en:'Automotive lidar unit',scale:'示意模型，转镜加摆镜的前向雷达，通用造型，未按真实尺寸',view:[.55,.35,.75],
    intro:'装在车顶或风挡后面的一个扁盒子。它每秒打出几十万到上百万个激光脉冲，量每一束光打到东西再弹回来花了多久，拼出一张带距离的点云图。拆开看就三件事：发光、收光，和把光束扫向不同方向。',
    stats:[],
    parts:[
     part('tx','发射模组','Transmitter module','1 个','一排激光器加它的驱动电路和准直镜头，负责把纳秒级的光脉冲打出去。',['激光器芯片、驱动器件、光学镜片','贴片、光学对准','雷达整机厂'],'收发模组占了整机成本的大头，各家的差异也主要在这里。','lidar_trx'),
     part('rx','接收模组','Receiver module','1 个','镜头把回来的微弱光聚到探测器上，探测器数出光子，读出芯片记下到达时间。',['探测器芯片、读出芯片、镜头、滤光片','贴片、光学对准','雷达整机厂'],'探测器从雪崩管换成单光子阵列，接收端的通道数才堆得上去。','lidar_trx'),
     part('polygon','多面转镜','Polygon mirror','1 个','一个高速旋转的多面反光棱柱，每转过一个面，光束就横着扫过一行。',['光学玻璃或金属镜体、反射膜','成形、镀膜','雷达整机厂'],'转镜是目前车上装得最多的扫描方式：成熟、便宜、过得了车规。','lidar_scan'),
     part('galvo','摆镜','Galvo mirror','1 个','一片来回摆动的镜子，负责上下方向的扫描。',['镜片、线圈、磁铁','装配','雷达整机厂'],'和转镜一横一竖配合，扫出一个面。'),
     part('motor','转镜电机','Polygon motor','1 个','带着转镜每分钟转几千转的小无刷电机，要连续转上万小时。',['磁钢、轴承、驱动芯片','装配、动平衡','雷达整机厂'],'整机里唯一一直在动的东西，寿命和噪声都看它。'),
     part('mainboard','主板','Main board','1 块','控制发射时序、处理回波、把点云打包发给智驾域控。',['可编程逻辑器件或专用芯片、以太网芯片','电路板贴装','雷达整机厂'],'把一板子分立芯片收成一两颗自研专用芯片，是头部几家降成本的主要手段。'),
     part('psu','电源板','Power board','1 块','把车上的 12 伏变成各路需要的电压，包括激光器要的高压。',['电源芯片、电感、电容','电路板贴装','雷达整机厂'],'常规件。'),
     part('window','视窗','Optical window','1 片','雷达的“脸”。一片镀了膜的玻璃或塑料，只让工作波长的光通过，看上去是黑的。',['光学玻璃或聚碳酸酯、镀膜材料','成形、镀膜','雷达整机厂'],'装在风挡后面的方案里，这片“视窗”变成了风挡玻璃本身，于是玻璃厂也成了相关方。'),
     part('heater','加热与清洗','Heater & washer','1 套','视窗上的加热膜除雾除冰，外加一个喷嘴冲泥水。',['透明导电膜、喷嘴、水泵','贴合、装配','整车厂'],'雷达脏了就瞎，这套东西是装车必须配的。'),
     part('housing','壳体','Housing','1 个','铝压铸壳体，带散热鳍片，要防尘防水。',['铝合金锭','压铸、机加工','雷达整机厂'],'功耗降下来以后，壳体越做越薄。'),
     part('conn','连接器','Automotive connector','1 个','一个口同时走电源和车载以太网。',['端子、屏蔽壳','连接器制造','雷达整机厂'],'常规件。'),
     part('gasket','密封与透气','Seals & vent','1 套','密封圈加一片防水透气膜。',['硅橡胶、透气膜','模压','雷达整机厂'],'小件。')]},

   lidar_trx:{name:'收发模组',en:'Transceiver module',scale:'示意模型，发射与接收并排，未按真实尺寸',view:[.5,.4,.77],
    intro:'把发射和接收两块板并排放在一起看。左边一排激光器，后面紧贴着驱动；右边一片探测器阵列，下面是读出芯片。两边各有一组镜头，中间一道挡板不让发出去的光直接漏进接收端。',
    stats:[],
    parts:[
     part('laser','激光器','Laser array','几颗到上百个通道','发光的芯片。主流是 905 纳米附近的半导体激光器，过去多用边发射，现在面发射阵列越来越多。另一条路线用 1550 纳米的光纤激光器。',['砷化镓衬底、外延片','外延、芯片工艺、切割、测试','模组厂'],'波长之争基本有了结果：905 纳米便宜、能用硅探测器，装车量占了绝大多数。','lidar_chip'),
     part('driver','激光驱动','Laser driver','每通道 1 路','在几纳秒里给激光器灌进几十安的电流。开关管多用氮化镓，旁边紧贴着储能电容。',['氮化镓器件、陶瓷电容','贴装','模组厂'],'脉冲越窄、越强，测得越远越准。氮化镓在这里是刚需，不是锦上添花。'),
     part('det','探测器','Detector array','1 片','接收回波的芯片。单光子雪崩二极管阵列，一个光子就能触发一次计数。',['硅晶圆','背照式工艺、三维堆叠','模组厂'],'用的是做手机摄像头芯片的那套产线和工艺，所以图像传感器大厂是这里的主角。','lidar_chip'),
     part('readout','读出芯片','Readout IC','1 片','给每个像素计时、做直方图统计，从噪声里把真正的回波挑出来。',['硅晶圆','逻辑工艺、与探测器堆叠','模组厂'],'探测器和读出越来越多地做成上下两层堆叠的一颗芯片。'),
     part('txlens','发射镜组','Transmit optics','1 组','把激光器发散的光整成一束束很细的平行光。',['光学玻璃、塑料镜片','模压、镀膜、装调','模组厂'],'镜头厂的传统生意，车规的温度范围是难点。'),
     part('rxlens','接收镜组','Receive optics','1 组','口径尽量大，多收一点光。',['光学玻璃、塑料镜片','模压、镀膜、装调','模组厂'],'同上。'),
     part('filter','窄带滤光片','Bandpass filter','1 片','只放工作波长的光进来，把太阳光挡在外面。',['光学玻璃、镀膜材料','几十上百层光学镀膜','模组厂'],'带宽越窄，白天的信噪比越好，但激光器的波长就不能随温度漂太多。'),
     part('txpcb','发射板','Transmit board','1 块','承载激光器和驱动的电路板或陶瓷基板。',['陶瓷基板、电路板','贴装','模组厂'],'回路电感要压到极低，布局上寸土必争。'),
     part('rxpcb','接收板','Receive board','1 块','承载探测器和读出芯片。',['电路板','贴装','模组厂'],'常规件。'),
     part('bracket','光学支架','Optical bench','1 个','把镜头和芯片的相对位置固定住的金属件，温度变化时不能跑偏。',['铝合金、殷钢','精密机加工','模组厂'],'对准和固化是自动化产线上最花时间的一步。'),
     part('baffle','遮光隔板','Light baffle','1 片','挡住发射端漏过来的杂散光。',['黑色塑料或阳极氧化铝','注塑、机加工','模组厂'],'便宜，但少了它近处就是一片盲区。')]},

   lidar_scan:{parent:'lidar_unit',name:'扫描部件',en:'Scanning mechanism',scale:'示意模型，转镜与摆镜并排，一侧放微机电振镜作对比',view:[.55,.35,.75],
    intro:'光束怎么扫，是激光雷达分门别类的依据。这里摆了三种：最常见的转镜，和它搭配的摆镜，以及一度被寄予厚望的微机电振镜。再往后是干脆不要运动部件的纯固态方案，靠芯片上的发光点和像素一一对应来“扫”。',
    stats:[],
    parts:[
     part('polygon','多面转镜','Polygon mirror','1 个','几个反光面围成一圈，匀速旋转。',['玻璃或铝合金镜体、反射膜','切削或注塑、镀膜','雷达整机厂'],'结构简单，是它能过车规的原因。'),
     part('pmotor','转镜电机','Polygon motor','1 个','无刷电机直接带着转镜转。',['磁钢、线圈、驱动芯片','装配','雷达整机厂'],'从激光打印机和硬盘里来的技术。'),
     part('pbearing','轴承','Bearing','1 套','滚珠轴承，也有用流体动压轴承的。',['轴承钢、润滑脂或润滑油','精密磨削、装配','电机厂'],'寿命和噪声的关键。'),
     part('encoder','角度编码器','Encoder','1 套','告诉主板镜面此刻转到了哪里，才知道这一束光打向了哪个方向。',['码盘、光电或磁敏芯片','装配','雷达整机厂'],'角度测不准，点云就是歪的。'),
     part('galvo','摆镜','Galvo mirror','1 片','一片镜子绕一根轴来回摆。',['镜片、镜架','镀膜、粘接','雷达整机厂'],'摆的幅度和速度决定垂直方向的视场和分辨率。'),
     part('coil','摆镜驱动','Galvo actuator','1 套','线圈和磁铁，通电就产生力矩推着镜子摆。',['漆包线、钕铁硼磁钢','绕线、装配','雷达整机厂'],'和相机防抖马达是近亲。'),
     part('flexure','扭转弹簧','Torsion flexure','1 个','镜子的“轴”。一片薄弹簧钢，靠自身的扭转让镜子摆动，没有摩擦，也就没有磨损。',['弹簧钢、铍铜','蚀刻、冲压','雷达整机厂'],'要扭几十亿次不断，疲劳寿命是设计的出发点。'),
     part('angle','摆镜角度传感器','Galvo angle sensor','1 个','量镜子实际摆到了多少度。',['磁敏或光电器件','贴装','雷达整机厂'],'闭环控制用。'),
     part('base','安装底座','Mounting base','1 个','把几样东西固定在一起的结构件。',['铝合金','机加工','雷达整机厂'],'常规件。'),
     part('mems','微机电振镜','MEMS mirror','1 颗（对比项）','在硅片上刻出来的一面几毫米大的小镜子，靠静电或电磁力驱动。',['硅晶圆','微机电工艺、封装','雷达整机厂'],'体积小、可以按晶圆批量做。难处是镜面小了收光少，镜面大了又扛不住车上的振动。')]},

   lidar_chip:{parent:'lidar_trx',name:'发光与探测芯片',en:'VCSEL & SPAD chips',scale:'微观示意，两颗芯片并排，厚度方向夸张',view:[.5,.45,.75],
    intro:'收发模组里最核心的两颗芯片放大看。左边是面发射激光器：砷化镓衬底上长出上百层薄膜，刻成一个个小圆台，每个圆台是一个发光点。右边是单光子探测器：上面一层是感光像素，下面一层是计时电路，两层晶圆面对面键合在一起。',
    stats:[],
    parts:[
     part('vmesa','发光台面阵列','VCSEL mesa array','几十到几千个发光点','每个小圆台直径十几微米，是一个独立的激光器。分成若干区，可以一区一区点亮。',['砷化镓外延片','光刻、刻蚀、氧化限制','激光器芯片厂'],'分区点亮让芯片自己就能完成一个方向的“扫描”，这是纯固态雷达的基础。'),
     part('vdbr','反射镜与有源区','DBR mirrors & active region','上百层外延','上下各几十对交替的薄膜组成两面镜子，中间夹着发光的量子阱。为了提高功率，现在多做成几层有源区叠在一起的多结结构。',['砷化镓衬底、金属有机源','金属有机化学气相沉积','激光器芯片厂'],'多结是面发射激光器能替掉边发射的关键。外延是这颗芯片的核心工序。'),
     part('vsub','衬底','GaAs substrate','1 片','长外延的底板。',['砷化镓晶体','单晶生长、切磨抛','外延厂'],'6 英寸砷化镓是成熟品，和手机射频芯片共用供应链。'),
     part('vlens','微透镜阵列','Micro-lens array','1 片','盖在发光点上方的一片小透镜，把每个点的光束整形。有的直接刻在衬底背面。',['光学玻璃、聚合物','晶圆级光学、压印','激光器芯片厂或模组厂'],'晶圆级光学件，省掉了一颗颗对准的工夫。'),
     part('vpad','电极与焊盘','Anode metal & pads','每区 1 组','给各个分区供电的金属线和焊盘。',['金、键合线','蒸镀、电镀、键合','封装厂'],'几十安的脉冲电流要从这里进，电感越小越好，所以也有改用倒装焊的。'),
     part('spad','单光子像素层','SPAD pixel layer','几万到上百万像素','每个像素是一只工作在击穿电压之上的二极管，一个光子进来就引发一次雪崩。',['硅外延片','背照式图像传感器工艺','图像传感器厂'],'近红外光在硅里吸收弱，怎么让 905 纳米的光多被吸收一点，是各家工艺上较劲的地方。'),
     part('mlens','像素微透镜','On-chip micro-lenses','每像素 1 个','把落在像素边缘的光拢到感光区里。',['光刻胶类聚合物','回流成形','图像传感器厂'],'手机摄像头芯片上的成熟工艺。'),
     part('bond','混合键合点','Hybrid bonding pads','每像素 1 个','上下两片晶圆靠铜对铜直接键合，每个像素有自己的一个连接点。',['铜、介质层','晶圆级混合键合','图像传感器厂'],'和堆叠式摄像头芯片、高带宽内存用的是同一类技术。'),
     part('logic','读出逻辑层','Logic wafer','1 层','每个像素下面对应着淬灭、计时和计数电路。',['硅晶圆','逻辑工艺','晶圆代工厂'],'电路挪到下层以后，上层像素才能做小做密。'),
     part('pkg','封装','Package','1 个','陶瓷基座加玻璃盖，车规要求气密、耐温。',['陶瓷基板、光学玻璃','贴片、键合、封盖','封测厂'],'常规的光学器件封装。')]}
  };
  const ORDER=['lidar_unit','lidar_trx','lidar_chip','lidar_scan'];
  const TIMELINE=[];
  TOPICS.lidar={id:'lidar',name:'车载激光雷达',en:'Automotive lidar',root:'lidar_unit',
    main:{lidar_unit:'lidar_trx'},
    tl:{maker:'整机厂',car:'上车',chip:'芯片与器件',policy:'政策与事件'},tlTitle:'上车这几年',tlSpan:'',SRC,LEVELS,ORDER,TIMELINE};

  const T=TOPICS.lidar;
  const P=(lv,id)=>LEVELS[lv].parts.find(p=>p.id===id);
  T._api={
    src:(id,o)=>{SRC[id]=o;},
    fact:(lv,id,text,s)=>{const p=P(lv,id);p.facts.push([text,s]);[].concat(s).forEach(x=>{if(!p.rep.includes(x))p.rep.push(x);});},
    sup:(lv,id,co,region,role,conf,s)=>{const p=P(lv,id);p.sup.push([co,region,role,conf,s]);s.forEach(x=>{if(!p.rep.includes(x))p.rep.push(x);});},
    stat:(lv,v,label,s)=>LEVELS[lv].stats.push([v,label,s]),
    tl:(d,k,text,s)=>TIMELINE.push([d,k,text,s])
  };
    (function(a){const S=a.src,F=a.fact,U=a.sup,ST=a.stat,TL=a.tl;
  S('l1',{t:'Hesai Group Reports Third Quarter 2026 Unaudited Financial Results',p:'禾赛科技（SEC 6-K 附件 99.1）',d:'2026-11-10',u:'https://www.sec.gov/Archives/edgar/data/0001861737/000110465926125142/tm2629463d1_ex99-1.htm',k:'官方',sum:'2026 年三季度激光雷达总出货 729,673 台，同比增 65.3%；其中辅助驾驶 638,055 台，机器人 91,618 台。净收入 10.683 亿元人民币，毛利率 41.0%。'});
  S('l2',{t:'RoboSense’ Quarterly LiDAR Sales Hit New High in Q3 2026',p:'盖世汽车 Gasgoo（据速腾聚创 10 月 9 日公告）',d:'2026-10-09',u:'https://autonews.gasgoo.com/articles/news/robosense-quarterly-lidar-sales-hit-new-high-in-q3-2026-2108495209121140737',k:'媒体',sum:'速腾聚创 2026 年三季度激光雷达销量 595,600 台，同比增 220.9%；辅助驾驶 450,400 台，机器人 145,200 台。前三季度合计 1,314,800 台。'});
  S('l3',{t:'Chinese firms maintain automotive lidar market domination',p:'optics.org（转引 Yole）',d:'2025-04-15',u:'https://optics.org/news/chinese-firms-maintain-automotive-lidar-market-domination',k:'媒体',sum:'Yole 的 2024 年数据：车载激光雷达市场 8.59 亿美元、160 万台，同比增 60%。按销售额，禾赛 33%、速腾聚创 24%、华为 19%。'});
  S('l4',{t:'Hesai Leads Global ADAS LiDAR Shipments as China Suppliers Take 95% Share',p:'ChinaEVHome（转引 Yole《Automotive ADAS 2026》）',d:'2026-05-06',u:'https://chinaevhome.com/2026/05/06/hesai-leads-global-adas-lidar-shipments-as-china-suppliers-take-95-share/',k:'媒体',sum:'转引 Yole：2025 年全球车载激光雷达市场首次超过 10 亿美元，乘用车交付 370 万台，其中主雷达约 310 万台；禾赛在主雷达市场占 43%，中国公司合计约 95%。Yole 原页未能打开核对。'});
  ST('lidar_unit','729,673 台','禾赛 2026 年三季度总出货','l1');
  ST('lidar_unit','595,600 台','速腾聚创 2026 年三季度销量','l2');
  ST('lidar_unit','8.59 亿美元','2024 年车载激光雷达市场（Yole）','l3');
  F('lidar_unit','tx','禾赛财报：2026 年三季度激光雷达总出货 729,673 台，同比增长 65.3%；其中辅助驾驶 638,055 台，机器人 91,618 台。','l1');
  F('lidar_unit','tx','禾赛同季净收入 10.683 亿元人民币，同比增长 34.3%，增速明显低于出货量；毛利率 41.0%，上年同期 42.1%。','l1');
  F('lidar_unit','tx','据盖世汽车转述速腾聚创公告：2026 年三季度销量 595,600 台，其中辅助驾驶 450,400 台，机器人 145,200 台；前三季度合计 1,314,800 台。','l2');
  F('lidar_unit','tx','Yole 的统计（optics.org 转引）：2024 年车载激光雷达市场 8.59 亿美元、160 万台。按销售额，禾赛 33%，速腾聚创 24%，华为从 6% 升到 19%。','l3');
  F('lidar_unit','tx','ChinaEVHome 转引 Yole 的《Automotive ADAS 2026》：2025 年市场首次超过 10 亿美元，禾赛在主雷达市场占 43%，中国公司合计约 95%。Yole 自己的页面本站没能打开，这一条只有转述。','l4');
  U('lidar_unit','tx','禾赛科技 Hesai','中国','整机，2026 年三季度出货 729,673 台','A',['l1']);
  U('lidar_unit','tx','速腾聚创 RoboSense','中国','整机，2026 年三季度销量 595,600 台','B',['l2']);
  U('lidar_unit','tx','华为','中国','整机，2024 年按销售额占 19%（Yole）','B',['l3']);
  TL('2025-04-15','maker','Yole：2024 年车载激光雷达市场 8.59 亿美元，禾赛、速腾聚创、华为按销售额排前三。','l3');
  TL('2026-10-09','maker','速腾聚创公告三季度销量 595,600 台，同比增 220.9%。','l2');
  TL('2026-11-10','maker','禾赛公布三季度出货 729,673 台，并称拿到五家全球车企的 ET 系列主雷达定点。','l1');
  S('l5',{t:'Hesai Group Reports Fourth Quarter and Full Year 2025 Unaudited Financial Results',p:'禾赛投资者关系新闻稿',d:'2026-03-24',u:'https://investor.hesaitech.com/news-releases/news-release-details/hesai-group-reports-fourth-quarter-and-full-year-2025-unaudited',k:'官方',sum:'禾赛 2025 年全年激光雷达出货 1,620,406 台，同比增 222.9%；自述拿到 40 个汽车品牌 160 多款车型的辅助驾驶定点，并被选为英伟达 DRIVE Hyperion 10 平台的主要激光雷达伙伴。'});
  S('l6',{t:'Two New Products at CES: Hesai Showcases 1440-Channel Automotive Lidar and Next Gen Solid-State Lidar',p:'禾赛官网新闻稿',d:'2025-01-08',u:'https://www.hesaitech.com/two-new-products-at-ces-hesai-showcases-1440-channel-automotive-lidar-and-next-gen-solid-state-lidar/',k:'官方',sum:'禾赛在 CES 2025 展出 1440 线车规激光雷达 AT1440，基于第四代平台，角分辨率 0.02°，自称全球首款 1440 线车规产品。'});
  S('l7',{t:'RoboSense Beat Expectations, Achieved First-Ever Quarterly Profit on Strong Robotics Growth',p:'速腾聚创官网新闻稿',d:'2026-03-25',u:'https://www.robosense.ai/en/news-show-1976',k:'官方',sum:'速腾聚创 2025 年激光雷达总销量约 91.2 万台，同比增 67.6%；自述定点覆盖 35 家车企 167 款以上车型，其中 69 款已量产。'});
  S('l8',{t:'全球量产最高规格 896 线！华为乾崑发布新一代双光路图像级激光雷达',p:'华为乾崑官网',d:'2026-03-04',u:'https://auto.huawei.com/cn/news/2026/2026-3-4-lidar',k:'官方',sum:'华为乾崑 2026 年 3 月 4 日发布新一代双光路图像级激光雷达，896 线，自称全球量产最高规格。'});
  S('l9',{t:'Seyond Officially Lists on the Main Board of the Hong Kong Stock Exchange',p:'图达通 Seyond 官网',d:'2025-12-10',u:'https://seyond.com/seyond-officially-lists-on-the-main-board-of-the-hong-kong-stock-exchange/',k:'官方',sum:'图达通在港交所主板上市；自述在苏州、德清、平湖、无锡有车规激光雷达工厂。'});
  S('l10',{t:'VOLUNTARY ANNOUNCEMENT: UNAUDITED LIDAR SHIPMENT VOLUME FOR THE FIRST QUARTER OF 2026',p:'图达通港交所公告',d:'2026-04-08',u:'https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0408/2026040802346.pdf',k:'官方',sum:'图达通 2026 年一季度激光雷达出货约 181,400 台（未经审计），同比增约 340%；猎鹰系列约 65,500 台，灵雀系列约 115,600 台。'});
  S('l11',{t:'Luminar Technologies, Inc. Initiates Voluntary Chapter 11 Proceedings to Facilitate Value-Maximizing Sale Process',p:'Luminar 新闻稿（Business Wire）',d:'2025-12-15',u:'https://www.businesswire.com/news/home/20251215124811/en/Luminar-Technologies-Inc.-Initiates-Voluntary-Chapter-11-Proceedings-to-Facilitate-Value-Maximizing-Sale-Process',k:'官方',sum:'Luminar 自愿申请第十一章破产保护，以推进出售；半导体子公司拟以 1.1 亿美元现金出售，激光雷达业务另行出售。'});
  S('l12',{t:'Valeo SCALA 3 LiDAR receives prestigious CES 2024 Innovation Award',p:'法雷奥官网',d:'2023-11-16',u:'https://www.valeo.com/en/valeo-scala-3-lidar-light-detection-ranging-receives-prestigious-ces-2024-innovation-award/',k:'官方',sum:'法雷奥自述：SCALA 3 在过去 18 个月拿到超过 10 亿欧元订单（2023 年 3 月公布）；低反射率目标探测 200 米，高反射率 300 米。'});
  S('l13',{t:'Innoviz Reports Fourth Quarter and Full Year 2025 Results',p:'Innoviz 投资者关系新闻稿',d:'2026-02-25',u:'https://ir.innoviz.tech/news-events/press-releases/detail/175/innoviz-reports-fourth-quarter-and-full-year-2025-results',k:'官方',sum:'Innoviz 2025 年营收 5,510 万美元，2024 年为 2,430 万美元；2026 年营收指引 6,700 万到 7,300 万美元。'});
  S('l14',{t:'Aeva Delivers Atlas C-Samples to Daimler Truck for Autonomous Truck Production Program',p:'Aeva 新闻稿（Nasdaq 转载）',d:'2026-05-06',u:'https://www.nasdaq.com/press-release/aeva-delivers-atlas-c-samples-daimler-truck-autonomous-truck-production-program-2026',k:'官方',sum:'Aeva 向戴姆勒卡车交付用于自动驾驶卡车量产项目的 Atlas C 样件。'});
  S('l15',{t:'Ouster Announces Results for Fourth Quarter and Full Year 2025',p:'Ouster 业绩公告',d:'2026-03-02',u:'https://investors.ouster.com/node/11361/pdf',k:'官方',sum:'Ouster 2025 年总营收 1.69 亿美元，同比增 52%，其中特许权使用费约 2,300 万美元；全年出货超过 25,000 台。'});
  S('l16',{t:'Cepton Announces Completion of Acquisition by Koito, Ushering in New Era of Long-Term Lidar Deployment',p:'Cepton 公告',d:'2025-01-07',u:'https://www.cepton.com/announcements/cepton-announces-completion-of-acquisition-by-koito-ushering-in-new-era-of-long-term-lidar-deployment',k:'官方',sum:'小糸制作所完成对 Cepton 的收购，每股 3.17 美元现金，Cepton 从纳斯达克退市。'});
  S('l17',{t:'2025年1-11月ADAS供应商装机量排行榜：高德领跑高精地图市场，自主厂商份额持续上升',p:'盖世汽车',d:'2026-01-13',u:'https://m.gasgoo.com/Apps/ShareArticleContent/1/70442466.html',k:'机构',sum:'盖世汽车研究院 2025 年 1 到 11 月国内激光雷达装机量：华为 1,156,799 颗（41.6%）、禾赛 943,979 颗（34.0%）、速腾聚创 489,447 颗（17.6%）、图达通 188,737 颗（6.8%）。'});
  S('l18',{t:'双榜第一！禾赛2025 ADAS主激光雷达市占率超40%',p:'网易号（转述禾赛发布）',d:'2026-02-12',u:'https://www.163.com/dy/article/KLIED24L05317SYF.html',k:'媒体',sum:'禾赛自述引用高工智能汽车数据：2025 年中国乘用车前装主激光雷达装机约 275.6 万台，禾赛约 114.3 万台，份额超过 40%。'});
  S('l19',{t:'Hesai Secures Exclusive Lidar Design Wins for Li Auto\'s New-Generation Assisted Driving Platform',p:'禾赛官网新闻稿',d:'2025-11-11',u:'https://www.hesaitech.com/hesai-secures-exclusive-lidar-design-wins-for-li-autos-new-generation-assisted-driving-platform/',k:'官方',sum:'理想汽车下一代辅助驾驶平台的全部车型选用禾赛激光雷达，禾赛为独家供应商。'});
  S('l20',{t:'Hesai Announced as Strategic Lidar Partner and Confirmed Supplier for Mercedes-Benz L3-Enabled Models',p:'禾赛官网新闻稿',d:'2026-05-19',u:'https://www.hesaitech.com/hesai-announced-as-strategic-lidar-partner-and-confirmed-supplier-for-mercedes-benz-l3-enabled-models/',k:'官方',sum:'禾赛成为梅赛德斯-奔驰 L3 车型的战略激光雷达伙伴和确认供应商，由禾赛在泰国的新工厂供货。'});
  S('l21',{t:'Hesai Secures New Lidar Design Win from Toyota',p:'禾赛官网新闻稿',d:'2025-08-15',u:'https://www.hesaitech.com/hesai-secures-new-lidar-design-win-from-toyota/',k:'官方',sum:'禾赛拿到丰田在华合资品牌一款新能源车的定点，搭载长距激光雷达 ATX，计划 2026 年量产。'});
  S('l22',{t:'Seyond gains GAC LiDAR order, advancing efforts to reduce reliance on Nio',p:'CnEVPost',d:'2025-12-16',u:'https://cnevpost.com/2025/12/16/seyond-gains-gac-lidar-order/',k:'媒体',sum:'图达通拿到广汽的激光雷达订单；其 1550 纳米的 Falcon 目前装在蔚来品牌全部车型上，2025 年前五个月收入有 86.2% 来自蔚来。'});
  S('l23',{t:'Innoviz Technologies Gears Up for CES 2025: Showcasing the Future of Automotive LiDAR with Global OEM Leaders',p:'Innoviz 投资者关系新闻稿',d:'2024-12-17',u:'https://ir.innoviz.tech/news-events/press-releases/detail/136/innoviz-technologies-gears-up-for-ces-2025-showcasing-the',k:'官方',sum:'Innoviz 自述：宝马 i7 的 L3 自动驾驶功能由 InnovizOne 激光雷达支持，该车 2024 年 3 月起上路。'});
  S('l24',{t:'New LiDAR laser for the next generation of vehicles',p:'艾迈斯欧司朗新闻稿',d:'2025-11-06',u:'https://ams-osram.com/news/press-releases/new-lidar-laser-for-the-next-generation-of-vehicles',k:'官方',sum:'艾迈斯欧司朗推出单片五结边发射激光器，五层发光层垂直堆叠；自述峰值光功率更高、所需电流和欧姆损耗更低，2026 年初起供货。'});
  S('l25',{t:'400 W 905 nm Multi-Junction VCSEL Array | Lumentum',p:'Lumentum 产品页',d:'页面未标日期',u:'https://www.lumentum.com/en/products/400-w-905-nm-multi-junction-vcsel-array',k:'官方',sum:'Lumentum 的 400 瓦 905 纳米多结 VCSEL 阵列，面向短距到长距的 Flash 飞行时间激光雷达，自述已通过车规认证。'});
  S('l26',{t:'905 TO-Packaged LiDAR Laser Diodes | Coherent',p:'Coherent 产品页',d:'页面未标日期',u:'https://www.coherent.com/components-accessories/sensing-lasers/905-pulsed-laser-diode',k:'官方',sum:'Coherent 供应 905 纳米脉冲激光二极管，TO-56 金属封装，面向车载激光雷达。'});
  S('l27',{t:'国产“芯”实力 | 长光华芯车载激光雷达芯片通过车规级AEC-Q102认证',p:'长光华芯官网',d:'2023-03-31',u:'https://www.everbrightphotonics.com/news/45.html',k:'官方',sum:'长光华芯自述：车载激光雷达 VCSEL 阵列芯片通过 AEC-Q102 车规认证；公司有 6 英寸外延和晶圆制造能力，边发射激光器在布局开发。'});
  S('l28',{t:'Sony Semiconductor Solutions to Release Stacked SPAD Depth Sensor for Automotive LiDAR Applications',p:'索尼半导体新闻稿',d:'2025-06-10',u:'https://www.sony-semicon.com/en/news/2025/2025061001.html',k:'官方',sum:'索尼发布车载激光雷达用堆叠式 SPAD 深度传感器 IMX479：520 个 dToF 像素，最高 20 帧每秒，最远 300 米，300 米处测距精度约 5 厘米；样品计划 2025 年秋出货。'});
  S('l29',{t:'LiDAR Sensing',p:'安森美官网',d:'页面未标日期',u:'https://www.onsemi.com/PowerSolutions/content.do?id=19460',k:'官方',sum:'安森美 RB 系列近红外增强型硅光电倍增管（SiPM）面向 905 和 940 纳米的激光雷达，905 纳米处光子探测效率最高 10%。'});
  S('l30',{t:'LiDAR | Hamamatsu Photonics',p:'滨松光子官网',d:'页面未标日期',u:'https://www.hamamatsu.com/eu/en/applications/automotive/lidar.html',k:'官方',sum:'滨松为激光雷达供应硅 APD（对应 905 纳米）、铟镓砷 APD（对应 1550 纳米）和 MPPC（即 SiPM）。'});
  S('l31',{t:'【原创】阜时科技：以面阵SPAD-SoC与全固态光控技术重塑激光雷达芯片芯格局',p:'电子创新网',d:'2025-10-22',u:'https://www.eetrend.com/content/2025/100595736.html',k:'媒体',sum:'报道称阜时科技是国内首个量产全固态激光雷达 SPAD-SoC 并拿到 AEC-Q100 车规认证的厂商。'});
  S('l32',{t:'RoboSense Unveiled EOCENE SPAD-SoC Architecture and Chipsets Phoenix and Peacock...',p:'速腾聚创官网新闻稿',d:'2026-04-21',u:'https://www.robosense.ai/en/news-show-1978',k:'官方',sum:'速腾聚创发布自研 EOCENE SPAD-SoC 架构和 Phoenix 芯片：28 纳米，2,160 线图像级输出，分辨率 2,160×1,900，自述探测 600 米、通过 AEC-Q100，2026 年量产。'});
  S('l33',{t:'多面体反射镜/微型扫描电机│尼得科科智博电子(上海)有限公司',p:'尼得科科智博产品页',d:'页面未标日期',u:'https://www.nidec-components.com/cn/products/motors/polygon/',k:'官方',sum:'尼得科供应多面体反射镜扫描电机，超高速型采用空气动力学轴承，自述可降低磨损、噪音、振动和发热。'});
  S('l34',{t:'赛微电子：代工MEMS微镜，开辟汽车传感新领域',p:'赛微电子官网',d:'2022-04-30',u:'https://www.smeiic.com/News_2/46.html',k:'官方',sum:'赛微电子旗下赛莱克斯北京代工 MEMS 微镜，与一家未具名的激光雷达厂商签协议建 8 英寸 MEMS 微镜量产线。'});
  S('l35',{t:'浙江水晶光电科技股份有限公司2025年年度报告摘要',p:'水晶光电 2025 年年报摘要',d:'2026-04-18',u:'http://static.cninfo.com.cn/finalpage/2026-04-18/1225122417.PDF',k:'官方',sum:'水晶光电自述是国内领先的玻璃基激光雷达视窗片量产厂商，已与海内外主流激光雷达厂商建立业务合作；引用高工数据称 2025 年乘用车前装激光雷达渗透率 11.15%。'});
  S('l36',{t:'宁波永新光学股份有限公司2025年半年度报告',p:'永新光学 2025 年半年报',d:'2025-08-30',u:'http://static.cninfo.com.cn/finalpage/2025-08-30/1224625832.PDF',k:'官方',sum:'永新光学自述已成为禾赛、图达通、法雷奥等的重要合作伙伴，上半年激光雷达光学元组件出货近 100 万套。'});
  S('l37',{t:'EPC launches three laser driver boards showcasing AEC-Q101 qualified GaN FETs\' rapid transition for superior LiDAR system performance',p:'Power Electronics Europe',d:'2024-01-28',u:'https://power-mag.com/epc-launches-three-laser-driver-boards-showcasing-aec-q101-qualified-gan-fets-rapid-transition-for-superior-lidar-system-performance/',k:'媒体',sum:'EPC 推出三款激光雷达驱动评估板，脉冲电流 75、125、231 安，用 AEC-Q101 认证的氮化镓晶体管，自述比前代小 30%。'});
  S('l38',{t:'LiDAR-Innoscience',p:'英诺赛科官网',d:'页面未标日期',u:'https://www.innoscience.com/applications/robotics/lidar',k:'官方',sum:'英诺赛科的单通道激光雷达驱动评估板采用 100 伏氮化镓器件 INN100W135A-Q。'});
  S('l39',{t:'Tesla, Inc. Proxy Statement for 2025 Annual Meeting of Shareholders',p:'特斯拉 2025 年股东大会委托书（SEC）',d:'2025',u:'https://www.sec.gov/Archives/edgar/data/1318605/000110465925087598/tm252289-4_pre14a.htm',k:'官方',sum:'特斯拉在委托书中写明：放弃业内使用的激光雷达，改用纯摄像头的 Tesla Vision。'});
  S('l40',{t:'车载激光雷达性能要求及试验方法',p:'全国标准信息公共服务平台',d:'2025-04-25',u:'https://std.samr.gov.cn/gb/search/gbDetailed?mode=p&id=zG20ouI1fkk%3D',k:'官方',sum:'国家标准《车载激光雷达性能要求及试验方法》2025 年 4 月 25 日发布并实施，起草单位 44 家，禾赛列首位，华为、速腾聚创在列。'});
  S('l41',{t:'Creating the most advanced film heaters for LiDAR sensor covers; latest tech developments',p:'Canatu 官网',d:'2023-04-19',u:'https://canatu.com/company/canatu-news/how-canatus-latest-tech-developments-enable-lidar-sensor-reliability-and-autonomous-driving-in-any-weather/',k:'官方',sum:'Canatu 的碳纳米管薄膜加热器用膜内注塑做进激光雷达罩，视场内没有金属线，用于除冰和防雾。'});
  S('l42',{t:'AMD Adaptive Computing Technology Powers Sony Semiconductor Solutions LiDAR Automotive Reference Design',p:'AMD 新闻稿',d:'2024-03-19',u:'https://www.amd.com/en/newsroom/press-releases/2024-3-19-amd-adaptive-computing-technology-powers-sony-semi.html',k:'官方',sum:'索尼半导体的车载激光雷达参考设计采用 AMD 的 Zynq UltraScale+ MPSoC 和 Artix-7 FPGA，传感器为 IMX459。'});
  S('l43',{t:'炬光科技介绍',p:'炬光科技公司介绍',d:'2026-05-25',u:'https://focuslight-www.oss-ap-southeast-1.aliyuncs.com/wp-content/uploads/2022/12/%E7%82%AC%E5%85%89%E7%A7%91%E6%8A%80%E4%BB%8B%E7%BB%8D-2026-05-25.pdf',k:'官方',sum:'炬光科技供应快轴准直镜、光束扩散器、光场匀化器和激光雷达发射端模组，声明自己不做激光雷达整机；产品含 700 瓦 905 纳米边发射线光源发射模组。'});
  S('l44',{t:'激光雷达视窗片（水晶光电-产品与技术）',p:'水晶光电产品页',d:'页面未标日期',u:'https://www.crystal-optech.com/product_det_1934.html',k:'官方',sum:'水晶光电的激光雷达视窗片镀复合膜层实现特定波段滤光，可加热除雾、防水防污，规格对应 910 和 1550 纳米。'});
  S('l45',{t:'舜宇车载光学 激光雷达',p:'舜宇车载光学官网',d:'页面未标日期',u:'https://cn.sunny-automotive.com/products/lidar/',k:'官方',sum:'舜宇车载光学供应塑料和玻璃两种材质的多面转镜（Polygon），并为机械式、MEMS、Flash、OPA 激光雷达提供扫描模块方案。'});
  S('l46',{t:'MEMS Mirrors – Mirrorcle Technologies Inc.',p:'Mirrorcle 产品页',d:'页面未标日期',u:'https://www.mirrorcletech.com/wp/products/mems-mirrors/',k:'官方',sum:'Mirrorcle 的 MEMS 微镜整体用单晶硅制成，为无万向节的双轴结构，可用于激光雷达。'});
  S('l47',{t:'Sony to Release a Stacked SPAD Depth Sensor for Automotive LiDAR Applications, an Industry First',p:'索尼新闻稿',d:'2021-09-06',u:'https://www.sony-semicon.com/en/news/2021/2021090601.html',k:'官方',sum:'索尼的车载堆叠式 SPAD 深度传感器：背照式 SPAD 像素芯片在上、逻辑芯片在下，每个像素用铜对铜连接导通，像素 10 微米见方。'});

  F('lidar_unit','housing','禾赛 2025 年全年出货 1,620,406 台，同比增 222.9%；速腾聚创约 91.2 万台，同比增 67.6%。',['l5','l7']);
  F('lidar_unit','housing','盖世汽车研究院统计的 2025 年 1 到 11 月国内装机量：华为 41.6%、禾赛 34.0%、速腾聚创 17.6%、图达通 6.8%。','l17');
  F('lidar_unit','housing','只看前装主雷达，禾赛自述引用高工智能汽车数据：2025 年约 275.6 万台里它占约 114.3 万台，份额超过 40%。口径不同，和上一条不能直接比。','l18');
  F('lidar_unit','housing','海外厂商在分化：Luminar 2025 年 12 月申请破产保护，Cepton 被小糸制作所收购退市；Innoviz 2025 年营收 5,510 万美元，Ouster 1.69 亿美元。',['l11','l16','l13','l15']);
  F('lidar_unit','housing','不是所有车企都用。特斯拉在 2025 年股东大会委托书里写明放弃激光雷达，改用纯摄像头方案。','l39');
  F('lidar_unit','housing','中国已有国家标准：《车载激光雷达性能要求及试验方法》2025 年 4 月 25 日发布并实施。','l40');
  F('lidar_unit','tx','线数在快速抬高：禾赛 2025 年初展出 1440 线的 AT1440，角分辨率 0.02°；华为乾崑 2026 年 3 月发布 896 线双光路产品。',['l6','l8']);
  F('lidar_unit','tx','波长有两条路。图达通的 Falcon 用 1550 纳米，目前装在蔚来品牌全部车型上。','l22');
  F('lidar_unit','window','水晶光电自述是国内领先的玻璃基视窗片量产厂商；其视窗片镀复合膜层滤光，并可加热除雾、防水防污。',['l35','l44']);
  F('lidar_unit','heater','视窗除冰防雾的一种做法：Canatu 把碳纳米管薄膜加热器用膜内注塑做进罩子，视场内没有金属线。','l41');
  F('lidar_unit','mainboard','主板上的处理器件可以是 FPGA 或自适应 SoC：索尼的车载激光雷达参考设计用 AMD 的 Zynq UltraScale+ MPSoC 和 Artix-7。','l42');
  F('lidar_unit','polygon','舜宇车载光学供应塑料和玻璃两种材质的多面转镜。','l45');
  F('lidar_trx','laser','边发射激光器在往多结走：艾迈斯欧司朗 2025 年 11 月推出单片五结产品，自述峰值光功率更高、电流和欧姆损耗更低。','l24');
  F('lidar_trx','laser','Coherent 供应 TO-56 封装的 905 纳米脉冲激光二极管；长光华芯自述 VCSEL 阵列芯片已过 AEC-Q102。',['l26','l27']);
  F('lidar_trx','driver','激光驱动常用氮化镓晶体管。EPC 的三款评估板脉冲电流为 75、125、231 安，器件过 AEC-Q101。','l37');
  F('lidar_trx','driver','英诺赛科的单通道驱动评估板用 100 伏氮化镓器件。','l38');
  F('lidar_trx','det','探测器按波长选：滨松的硅 APD 对应 905 纳米，铟镓砷 APD 对应 1550 纳米，另有 MPPC（即 SiPM）。','l30');
  F('lidar_trx','det','安森美 RB 系列 SiPM 面向 905 和 940 纳米，905 纳米处光子探测效率最高 10%。','l29');
  F('lidar_trx','txlens','炬光科技供应快轴准直镜、光束扩散器和发射端模组，声明自己不做整机。','l43');
  F('lidar_trx','rxlens','永新光学自述 2025 年上半年激光雷达光学元组件出货近 100 万套，客户有禾赛、图达通、法雷奥等。','l36');
  F('lidar_trx','filter','滤光也可以做在视窗上：水晶光电的视窗片靠镀复合膜层实现特定波段滤光，规格对应 910 和 1550 纳米。','l44');
  F('lidar_scan','polygon','舜宇车载光学的多面转镜有塑料和玻璃两种材质，并提供扫描模块方案。','l45');
  F('lidar_scan','pmotor','尼得科的多面镜扫描电机，超高速型用空气动力学轴承，自述可降低磨损、噪音、振动和发热。','l33');
  F('lidar_scan','pbearing','高速转镜电机可以不用滚珠轴承：尼得科的超高速型用的是空气动力学轴承。','l33');
  F('lidar_scan','mems','MEMS 微镜可以交给晶圆代工厂做：赛微电子旗下赛莱克斯北京 2022 年与一家未具名的激光雷达厂商签协议，建 8 英寸微镜量产线。','l34');
  F('lidar_scan','mems','Mirrorcle 的微镜整体用单晶硅制成，是无万向节的双轴结构。','l46');
  F('lidar_chip','vmesa','Lumentum 的 905 纳米多结 VCSEL 阵列做到 400 瓦，面向短距到长距的 Flash 激光雷达。','l25');
  F('lidar_chip','spad','索尼 2025 年 6 月发布的 IMX479：520 个 dToF 像素，最高 20 帧每秒，最远 300 米，300 米处测距精度约 5 厘米。','l28');
  F('lidar_chip','spad','国内也有量产：报道称阜时科技的全固态激光雷达 SPAD-SoC 已量产并拿到 AEC-Q100 认证。','l31');
  F('lidar_chip','bond','索尼的堆叠式 SPAD 传感器把背照式像素芯片叠在逻辑芯片上，每个像素用铜对铜连接导通，像素 10 微米见方。','l47');
  F('lidar_chip','logic','整机厂在自研读出芯片：速腾聚创 2026 年 4 月发布 28 纳米的 EOCENE SPAD-SoC 架构和 2,160 线的 Phoenix 芯片，自述 2026 年量产。','l32');
  F('lidar_chip','pkg','分立的 905 纳米脉冲激光二极管常见 TO-56 金属封装（Coherent）。','l26');
  U('lidar_unit','housing','禾赛','中国','整机，2025 年出货 1,620,406 台','A',['l5']);
  U('lidar_unit','housing','速腾聚创','中国','整机，2025 年销量约 91.2 万台','A',['l7']);
  U('lidar_unit','housing','华为','中国','整机，2025 年 1 到 11 月国内装机量第一（盖世汽车研究院）','B',['l17']);
  U('lidar_unit','housing','图达通 Seyond','中国','整机，2026 年一季度出货约 181,400 台','A',['l10']);
  U('lidar_unit','housing','法雷奥','法国','整机，SCALA 3，自述订单超过 10 亿欧元','B',['l12']);
  U('lidar_unit','housing','Innoviz','以色列','整机，InnovizOne 用于宝马 i7','B',['l23','l13']);
  U('lidar_unit','housing','Aeva','美国','调频连续波整机，向戴姆勒卡车交付 C 样','B',['l14']);
  U('lidar_unit','housing','Ouster','美国','整机，2025 年出货超过 25,000 台','A',['l15']);
  U('lidar_unit','window','水晶光电','中国','玻璃基视窗片，年报自述','B',['l35']);
  U('lidar_unit','heater','Canatu','芬兰','碳纳米管薄膜加热器','B',['l41']);
  U('lidar_unit','mainboard','AMD','美国','自适应 SoC 与 FPGA，用于索尼参考设计','B',['l42']);
  U('lidar_unit','polygon','舜宇车载光学','中国','多面转镜','B',['l45']);
  U('lidar_trx','laser','艾迈斯欧司朗','奥地利','多结边发射激光器','B',['l24']);
  U('lidar_trx','laser','Coherent','美国','905 纳米脉冲激光二极管','B',['l26']);
  U('lidar_trx','laser','长光华芯','中国','VCSEL 阵列芯片，自述过 AEC-Q102','B',['l27']);
  U('lidar_trx','driver','EPC','美国','氮化镓晶体管与驱动评估板','B',['l37']);
  U('lidar_trx','driver','英诺赛科','中国','100 伏氮化镓器件','B',['l38']);
  U('lidar_trx','det','滨松光子','日本','APD 与 MPPC','B',['l30']);
  U('lidar_trx','det','安森美','美国','SiPM','B',['l29']);
  U('lidar_trx','txlens','炬光科技','中国','准直镜、扩散器、发射端模组','B',['l43']);
  U('lidar_trx','rxlens','永新光学','中国','光学元组件，半年报自述客户含禾赛、图达通、法雷奥','B',['l36']);
  U('lidar_scan','polygon','舜宇车载光学','中国','多面转镜','B',['l45']);
  U('lidar_scan','pmotor','尼得科','日本','多面镜扫描电机','B',['l33']);
  U('lidar_scan','mems','赛微电子（赛莱克斯北京）','中国','MEMS 微镜代工','B',['l34']);
  U('lidar_scan','mems','Mirrorcle','美国','MEMS 微镜','C',['l46']);
  U('lidar_chip','vmesa','Lumentum','美国','多结 VCSEL 阵列','B',['l25']);
  U('lidar_chip','spad','索尼半导体','日本','堆叠式 SPAD 深度传感器','A',['l28']);
  U('lidar_chip','spad','阜时科技','中国','SPAD-SoC，媒体报道已量产','C',['l31']);
  U('lidar_chip','logic','速腾聚创','中国','自研 SPAD-SoC','B',['l32']);
  ST('lidar_unit','1,620,406 台','禾赛 2025 年出货','l5');
  ST('lidar_unit','41.6%','华为 2025 年 1 到 11 月国内装机份额（盖世）','l17');
  ST('lidar_trx','231 安','EPC 驱动评估板的最大脉冲电流','l37');
  ST('lidar_chip','300 米','索尼 IMX479 最远探测距离','l28');
  ST('lidar_chip','2,160 线','速腾聚创 Phoenix 芯片输出','l32');
  TL('2021-09-06','chip','索尼发布车载激光雷达用堆叠式 SPAD 深度传感器。','l47');
  TL('2024-03','car','宝马 i7 带着 InnovizOne 上路（Innoviz 自述）。','l23');
  TL('2025-01-07','maker','小糸制作所完成收购 Cepton。','l16');
  TL('2025-01-08','maker','禾赛在 CES 展出 1440 线的 AT1440。','l6');
  TL('2025-04-25','policy','国家标准《车载激光雷达性能要求及试验方法》发布并实施。','l40');
  TL('2025-06-10','chip','索尼发布 SPAD 深度传感器 IMX479。','l28');
  TL('2025-08-15','car','禾赛拿到丰田在华合资品牌定点，计划 2026 年量产。','l21');
  TL('2025-11-06','chip','艾迈斯欧司朗推出单片五结边发射激光器。','l24');
  TL('2025-11-11','car','理想下一代辅助驾驶平台全部车型选用禾赛，独家供应。','l19');
  TL('2025-12-10','maker','图达通在港交所主板上市。','l9');
  TL('2025-12-15','maker','Luminar 申请第十一章破产保护。','l11');
  TL('2025-12-16','car','图达通拿到广汽订单。','l22');
  TL('2026-03-04','maker','华为乾崑发布 896 线双光路激光雷达。','l8');
  TL('2026-03-24','maker','禾赛公布 2025 年全年出货 1,620,406 台。','l5');
  TL('2026-04-21','chip','速腾聚创发布自研 SPAD-SoC 架构和 Phoenix 芯片。','l32');
  TL('2026-05-06','car','Aeva 向戴姆勒卡车交付 Atlas C 样件。','l14');
  TL('2026-05-19','car','禾赛成为奔驰 L3 车型的确认供应商。','l20');
  ST('lidar_unit','约 91.2 万台','速腾聚创 2025 年销量','l7');
  S('l48',{t:'SPAD dToF Depth Sensor for Automotive LiDAR Applications',p:'索尼半导体官网',d:'2025-06-10',u:'https://www.sony-semicon.com/en/products/is/automotive/tof.html',k:'官方',sum:'索尼车载 SPAD 深度传感器产品页：940 纳米波段光子探测效率 37%。'});
  S('l49',{t:'Hesai Introduces PandarGT – Third-Gen Solid-State Lidar',p:'禾赛科技官网',d:'2019-01-04',u:'https://www.hesaitech.com/hesai-introduces-pandargt-third-gen-solid-state-lidar/',k:'官方',sum:'禾赛 2019 年 PandarGT 发布稿：扫描镜结构设计迭代数十次，自述可在零下 40 到 120 摄氏度稳定工作并抗冲击。'});
  S('l50',{t:'Polygon Mirrors and Scanner Motors',p:'尼得科 Components 官网',d:'页面未标日期',u:'https://www.nidec-components.com/sg/products/motors/polygon/',k:'官方',sum:'尼得科 Components 的多面镜扫描电机：把多面镜和直流无刷电机做成一体，尺寸和面数可定制。'});
  S('l51',{t:'FDB Motor - MinebeaMitsumi',p:'美蓓亚三美官网',d:'页面未标日期',u:'https://www.minebeamitsumi.com/english/product/rotary/1197094_6224.html',k:'官方',sum:'美蓓亚三美面向激光雷达和 3D 激光扫描的流体动压轴承电机，自述非重复跳动低于 40 纳米。'});
  S('l52',{t:'MPQ3910A Reference Design - High Voltage Boost for APD in LiDAR applications',p:'芯源系统 MPS 官网',d:'页面未标日期',u:'https://www.monolithicpower.com/en/mpq3910a-reference-design-high-voltage-boost-for-apd-in-lidar-applications',k:'官方',sum:'MPS 的车规升压控制器 MPQ3910A：输入 5 到 35 伏，配电荷泵可输出 350 伏以上。'});
  S('l53',{t:'Radar, LiDAR and Camera Connectivity Solutions for Automotive Sensor Applications',p:'罗森伯格官网',d:'页面未标日期',u:'https://rna.rosenberger.com/product/radar-solutions-for-automotive-applications/',k:'官方',sum:'罗森伯格的车载高速连接方案页：列有 HFM 同轴和 H-MTD 差分连接器，应用含雷达、激光雷达和摄像头。'});
  S('l54',{t:'Gore Launches New Automotive Vents for High-Severity Applications',p:'戈尔官网',d:'2025-09-15',u:'https://www.gore.com/news-events/gore-launches-new-automotive-vents-high-severity-applications',k:'官方',sum:'戈尔 2025 年 9 月发布面向 ADAS 的雷达和光学传感器用透气产品，自述符合 ISO 26262、IATF 16949，防护到 IP68 和 IPX9K。'});
  S('l55',{t:'SiLC Technologies Unveils the Eyeonic Vision System Mini: A Leap in Precision LiDAR Technology',p:'SiLC 新闻稿（Business Wire）',d:'2024-01-09',u:'https://www.businesswire.com/news/home/20240109148639/en/SiLC-Technologies-Unveils-the-Eyeonic-Vision-System-Mini-A-Leap-in-Precision-LiDAR-Technology',k:'官方',sum:'SiLC 的 Eyeonic Vision System Mini 集成了 indie Semiconductor 的激光雷达处理芯片 iND83301（Surya）。'});
  S('l56',{t:'LMH34400 240-MHz, Single-Ended, Transimpedance Amplifier With Integrated Clamp',p:'德州仪器官网',d:'2023-10',u:'https://www.ti.com/lit/gpn/LMH34400',k:'官方',sum:'德州仪器的跨阻放大器 LMH34400：240 兆赫带宽，集成 100 毫安保护钳位，面向激光雷达接收。'});
  S('l57',{t:'GaN FETs Enable 75 - 231 Ampere Laser Diode Control in Nanoseconds for Advanced Automotive Autonomy',p:'宜普 EPC 官网',d:'2023-12',u:'https://epc-co.com/epc/about-epc/events-and-news/news/artmid/1627/articleid/3156/gan-fets-enable-75-231-ampere-laser-diode-control-in-nanoseconds-for-advanced-automotive-autonomy',k:'官方',sum:'EPC 发布三块激光雷达驱动评估板 EPC9179、EPC9181、EPC9180，用车规认证的氮化镓器件，脉冲电流档位为 75、125、231 安。'});
  S('l58',{t:'LMH13000 Integrated High-Speed, Voltage-Controlled, Current-Output Driver (Transconductance Amplifier)',p:'德州仪器官网',d:'2025-02',u:'https://www.ti.com/lit/ds/symlink/lmh13000.pdf',k:'官方',sum:'德州仪器的激光雷达激光驱动芯片 LMH13000：上升时间约 800 皮秒，脉冲电流最高 5 安，封装 3.5×3 毫米。'});
  S('l59',{t:'深圳市景旺电子股份有限公司2024年年度报告',p:'景旺电子 2024 年年报',d:'2025',u:'http://static.cninfo.com.cn/finalpage/2025-04-29/1223377812.PDF',k:'官方',sum:'景旺电子自述：激光雷达板、五代和六代毫米波雷达板、各种域控制器电路板稳定量产。'});
  S('l60',{t:'广东世运电路科技股份有限公司2025年半年度报告',p:'世运电路 2025 年半年报',d:'2025',u:'https://static.cninfo.com.cn/finalpage/2025-08-27/1224581976.PDF',k:'官方',sum:'世运电路自述：感知激光雷达与毫米波雷达电路板继续增量。'});
  S('l61',{t:'四会富仕电子科技股份有限公司2025年年度报告摘要',p:'四会富仕年报',d:'2026-03-30',u:'http://static.cninfo.com.cn/finalpage/2026-03-31/1225060158.PDF',k:'官方',sum:'四会富仕自述：用于毫米波雷达、激光雷达等领域的产品相继量产。'});
  S('l62',{t:'Automotive & Mobility - Acktar black coatings',p:'Acktar 官网',d:'2026-07-22',u:'https://acktar.com/industries/automotive-mobility/',k:'官方',sum:'Acktar 的超黑吸光涂层应用页列有密封光学模块、激光雷达和 ADAS 系统。'});
  S('l63',{t:'光扫描装置和激光雷达（WO2020200206A1）',p:'Google Patents（速腾聚创专利）',d:'页面未标日期',u:'https://patents.google.com/patent/WO2020200206A1/zh',k:'机构',sum:'速腾聚创的一项光扫描装置专利：在反射镜基底和连接框的正面设消光层。'});
  S('l64',{t:'杂散光消除装置（CN109459739A）',p:'Google Patents（速腾聚创专利）',d:'2019-03-12',u:'https://patents.google.com/patent/CN109459739A/zh',k:'机构',sum:'速腾聚创的激光雷达杂散光消除装置专利：消光光阑放在接收透镜的焦点区域，中间留通光孔。'});
  S('l65',{t:'Application note: Optical encoders and LiDAR scanning',p:'雷尼绍官网',d:'2021-07',u:'https://www.renishaw.com/resourcecentre/download/application-note-optical-encoders-and-lidar-scanning--121839?userLanguage=en&',k:'官方',sum:'雷尼绍的应用案例：车载激光扫描系统用了它的光学编码器，文中提到 ATOM、ATOM DX 等型号。'});
  S('l66',{t:'宁波永新光学股份有限公司2024年半年度报告',p:'永新光学 2024 年半年报',d:'2024',u:'http://dataclouds.cninfo.com.cn/shgonggao/2024/2024-08-31/27268cbf66b411ef9a95fa163e26e5de.pdf',k:'官方',sum:'永新光学自述：在 ITO 窗口、转镜、收发镜头等激光雷达光学器件的制备技术上处于领先地位，禾赛、图达通、法雷奥是重要合作伙伴。'});
  S('l67',{t:'江苏雷利：2025年年度报告',p:'新浪财经（转引江苏雷利 2025 年年报）',d:'2026-04-29',u:'https://money.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=300660&id=12251852',k:'媒体',sum:'江苏雷利年报：已开发初代快速反射镜系列，有单轴、双轴、快慢双轴等型号。'});
  S('l68',{t:'MEMS Scanners and Scan Engines - Fraunhofer IPMS',p:'弗劳恩霍夫 IPMS 官网',d:'2026-11-04',u:'https://www.ipms.fraunhofer.de/en/Components-and-Systems/Components-and-Systems-Actuators/Optical-Actuators/mems-scanners.html',k:'研究',sum:'弗劳恩霍夫 IPMS 的 MEMS 扫描镜页面：应用列有车载激光雷达，镜上集成压阻式位置传感器。'});
  S('l69',{t:'IQE extends multi-year strategic supply agreement with Lumentum',p:'IQE 官网',d:'2025-12-08',u:'https://www.iqep.com/media/press-releases/2025/iqe-extends-multi-year-strategic-supply-agreement-with-lumentum/',k:'官方',sum:'IQE 与 Lumentum 延长多年期供应协议，应用领域含消费电子、车载激光雷达和座舱传感。'});
  S('l70',{t:'Coherent Introduces VCSEL-Based Illumination Module Platform for Short- and Mid-Range Automotive and Industrial LiDAR',p:'Coherent 官网',d:'2024-01-17',u:'https://www.coherent.com/news/press-releases/vcsel-based-illumination-module-platform',k:'官方',sum:'Coherent 发布面向中短距激光雷达的 VCSEL 照明模组平台，自述总电光转换效率超过 30%。'});
  S('l71',{t:'Antireflective vertical-cavity surface-emitting laser for LiDAR - Vertilite',p:'纵慧芯光官网',d:'页面未标日期',u:'https://www.vertilite.com/technology/179.html',k:'官方',sum:'纵慧芯光的 AR-VCSEL 页面：自述在功率密度和亮度之间取得平衡，面向激光雷达。'});
  S('l72',{t:'浙江蓝特光学股份有限公司2024年年度报告摘要',p:'蓝特光学年报',d:'2025',u:'http://static.cninfo.com.cn/finalpage/2025-04-25/1223281673.PDF',k:'官方',sum:'蓝特光学自述：激光准直类玻璃非球面透镜主要用于车载激光雷达、测距仪、光通讯等领域。'});
  S('l73',{t:'Ceramic Substrates and Packages for Vertical-Cavity Surface-Emitting Lasers (VCSELs)',p:'京瓷官网',d:'页面未标日期',u:'https://global.kyocera.com/prdct/semicon/search_application/detail/s_emitting_laser.html',k:'官方',sum:'京瓷的 VCSEL 用陶瓷基板与封装页：抛光平面上做镀层以减小光轴偏差，可选金锡沉积。'});
  S('l74',{t:'STMicroelectronics Ouster OS1 LiDAR SPAD Array Sensor – L3 Chip Process Flow Analysis',p:'TechInsights',d:'页面未标日期',u:'https://www.techinsights.com/blog/stmicroelectronics-ouster-os1-lidar-spad-array-sensor-l3-chip-process-flow-analysis',k:'机构',sum:'TechInsights 拆解：Ouster L3 芯片由意法半导体制造，像素间距 10 微米，是其第三代激光雷达芯片。'});
  S('l75',{t:'灵明光子完成新一轮融资，引入上汽创投作为新股东',p:'钛媒体',d:'2023-09-18',u:'https://www.tmtpost.com/6704877.html',k:'媒体',sum:'灵明光子的新一代硅光电倍增管用了光子捕捉、微透镜和背照技术，905 纳米波段光子探测效率 25%。'});

  F('lidar_unit','rx','接收端的关键数是光子探测效率。索尼的车载 SPAD 传感器在 940 纳米波段做到 37%。','l48');
  F('lidar_unit','rx','接收芯片在往单片集成走。速腾聚创 2026 年发布的 SPAD-SoC 芯片 Phoenix，自述支持最高 2160 线输出。','l32');
  F('lidar_unit','galvo','扫描镜要过车规温度。禾赛 2019 年的发布稿自述扫描镜结构迭代了数十次，可在零下 40 到 120 摄氏度稳定工作。','l49');
  F('lidar_unit','motor','转镜方案的电机和多面镜常做成一体。尼得科 Components 供应这类扫描电机，尺寸和面数可定制。','l50');
  F('lidar_unit','motor','电机要转得稳。美蓓亚三美的流体动压轴承电机自述非重复跳动低于 40 纳米。','l51');
  F('lidar_unit','psu','雪崩光电二极管要上百伏偏压。MPS 的车规升压控制器配电荷泵可输出 350 伏以上。','l52');
  F('lidar_unit','conn','点云数据走车载高速连接器。罗森伯格的 HFM 同轴和 H-MTD 差分连接器把激光雷达列为应用之一。','l53');
  F('lidar_unit','gasket','密封壳体要透气不进水。戈尔 2025 年发布面向 ADAS 雷达和光学传感器的透气产品，自述防护到 IP68 和 IPX9K。','l54');
  F('lidar_trx','readout','读出链路的第一级是跨阻放大器。德州仪器的 LMH34400 带宽 240 兆赫，面向激光雷达接收。','l56');
  F('lidar_trx','readout','后端处理也有专用芯片。SiLC 的整机方案集成了 indie Semiconductor 的激光雷达处理芯片 iND83301。','l55');
  F('lidar_trx','txpcb','发射驱动要在纳秒里打出大电流，多用氮化镓。EPC 的三块驱动评估板脉冲电流档位为 75、125、231 安。','l57');
  F('lidar_trx','txpcb','驱动也在集成化。德州仪器的 LMH13000 上升时间约 800 皮秒，脉冲电流最高 5 安，封装 3.5×3 毫米。','l58');
  F('lidar_trx','rxpcb','激光雷达板是车用电路板里的一个细分品类。景旺电子自述激光雷达板稳定量产。','l59');
  F('lidar_trx','rxpcb','世运电路自述感知激光雷达与毫米波雷达电路板继续增量；四会富仕自述相关产品相继量产。',['l60','l61']);
  F('lidar_trx','baffle','挡杂散光靠光阑和消光面。速腾聚创的一项专利把消光光阑放在接收透镜的焦点区域，中间留通光孔。','l64');
  F('lidar_trx','baffle','消光面可以用超黑涂层。Acktar 的涂层应用页列有激光雷达和 ADAS 系统。','l62');
  F('lidar_scan','encoder','雷尼绍的应用案例里，车载激光扫描系统用了它的光学编码器。','l65');
  F('lidar_scan','galvo','永新光学自述在转镜、ITO 窗口、收发镜头等激光雷达光学器件上有制备技术，禾赛、图达通、法雷奥是重要合作伙伴。','l66');
  F('lidar_scan','galvo','镜面周边也要消光。速腾聚创的一项专利在反射镜基底和连接框正面设消光层。','l63');
  F('lidar_scan','coil','江苏雷利年报披露已开发初代快速反射镜系列，有单轴、双轴等型号。','l67');
  F('lidar_scan','angle','MEMS 扫描镜可以把位置传感器做在镜上。弗劳恩霍夫 IPMS 的方案集成压阻式位置传感器，应用列有车载激光雷达。','l68');
  F('lidar_chip','vdbr','外延片是 VCSEL 的上游。IQE 2025 年 12 月与 Lumentum 延长多年期供应协议，应用含车载激光雷达。','l69');
  F('lidar_chip','vdbr','Coherent 2024 年发布面向中短距激光雷达的 VCSEL 照明模组平台，自述总电光转换效率超过 30%。','l70');
  F('lidar_chip','vdbr','纵慧芯光有面向激光雷达的 AR-VCSEL，自述在功率密度和亮度之间取得平衡。','l71');
  F('lidar_chip','vlens','蓝特光学自述：激光准直类玻璃非球面透镜主要用于车载激光雷达、测距仪、光通讯。','l72');
  F('lidar_chip','vpad','VCSEL 芯片贴在陶瓷基板上。京瓷的基板在抛光平面上做镀层以减小光轴偏差，可选金锡沉积。','l73');
  F('lidar_chip','mlens','索尼的 SPAD 像素在入射面和底部做凹凸纹理，配合片上透镜让光衍射，940 纳米光子探测效率 37%。','l28');
  F('lidar_chip','mlens','TechInsights 拆解的 Ouster L3 芯片由意法半导体制造，像素间距 10 微米。','l74');
  F('lidar_chip','mlens','灵明光子的硅光电倍增管用了微透镜和背照技术，905 纳米光子探测效率 25%。','l75');
  U('lidar_unit','motor','尼得科 Components','日本','多面镜扫描电机','B',['l50']);
  U('lidar_unit','motor','美蓓亚三美','日本','流体动压轴承电机','B',['l51']);
  U('lidar_unit','psu','芯源系统 MPS','美国','升压控制器','B',['l52']);
  U('lidar_unit','conn','罗森伯格','德国','高速连接器','B',['l53']);
  U('lidar_unit','gasket','戈尔','美国','透气产品','B',['l54']);
  U('lidar_trx','readout','德州仪器','美国','跨阻放大器','B',['l56']);
  U('lidar_trx','readout','indie Semiconductor','美国','激光雷达处理芯片','B',['l55']);
  U('lidar_trx','txpcb','宜普 EPC','美国','氮化镓驱动器件','B',['l57']);
  U('lidar_trx','txpcb','德州仪器','美国','激光驱动芯片','B',['l58']);
  U('lidar_trx','rxpcb','景旺电子','中国','激光雷达电路板','B',['l59']);
  U('lidar_trx','rxpcb','世运电路','中国','激光雷达电路板','B',['l60']);
  U('lidar_trx','rxpcb','四会富仕','中国','激光雷达电路板','B',['l61']);
  U('lidar_trx','baffle','Acktar','以色列','超黑吸光涂层','C',['l62']);
  U('lidar_scan','encoder','雷尼绍','英国','光学编码器','B',['l65']);
  U('lidar_scan','galvo','永新光学','中国','转镜、窗口、镜头','B',['l66']);
  U('lidar_scan','coil','江苏雷利','中国','快速反射镜','C',['l67']);
  U('lidar_chip','vdbr','IQE','英国','外延片','B',['l69']);
  U('lidar_chip','vdbr','Coherent','美国','VCSEL 模组','B',['l70']);
  U('lidar_chip','vdbr','纵慧芯光','中国','VCSEL','B',['l71']);
  U('lidar_chip','vlens','蓝特光学','中国','玻璃非球面透镜','B',['l72']);
  U('lidar_chip','vpad','京瓷','日本','陶瓷基板与封装','B',['l73']);
  U('lidar_chip','mlens','灵明光子','中国','硅光电倍增管','B',['l75']);
  TL('2023-12-01','chip','EPC 发布三块车规氮化镓激光雷达驱动评估板。','l57');
  TL('2024-01-17','chip','Coherent 发布面向中短距激光雷达的 VCSEL 照明模组平台。','l70');
  TL('2025-12-08','chip','IQE 与 Lumentum 延长多年期外延片供应协议。','l69');
  })(T._api);

  TIMELINE.sort((a,b)=>a[0]<b[0]?-1:1);
  delete T._api;
})();
