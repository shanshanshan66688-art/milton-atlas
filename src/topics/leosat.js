/* 课题：低轨通信卫星。骨架在前，事实与供应商在后用 F()/S()/ST()/T() 逐条填入，每条引文都由程序回原文核对过。 */
(function(){
  const SRC={};
  const part=(id,name,en,qty,blurb,chain,take,drill)=>({id,name,en,qty,blurb,facts:[],chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup:[],rep:[],take,drill});
  const LEVELS={
   leosat:{name:"低轨宽带通信卫星",en:"LEO Broadband Satellite",scale:"示意模型，通用造型，未按真实尺寸",view:[.55,.3,.8],
    intro:"拆开一颗平板式低轨宽带通信卫星，它被压成一块扁平薄板，方便火箭里层层叠放发射。朝向地面的是大片通信天线，侧面装着电推力器、激光终端和散热板，一侧伸出长长的太阳翼。扁平机舱里则紧凑排着蓄电池、计算机、反作用轮和星敏感器，处处兼顾减重和批量装配。",
    stats:[],
    parts:[
     part("bus","平板星体结构","Flat-Panel Satellite Bus","1 套","整颗卫星的骨架和外壳，用轻质铝蜂窝夹层板围成扁平箱体，托住所有仪器和天线。难在发射时要扛住剧烈振动和冲击，上天后还要经受极端冷热交替却不能变形，以免带歪天线和光学头。",["铝合金面板与蜂窝芯、结构胶膜、钛铝埋件", "蜂窝夹层热压胶接、数控铣削、埋件预埋装配", "低轨通信卫星整星平台总装"],"平板化设计省去传统承力筒，让多颗卫星能叠放塞进火箭摊薄发射费，产线比拼的是夹层板快造和标准化总装。"),
     part("paa","相控阵天线面板","Phased Array Antenna Panel","多块","卫星给地面用户发信号和收信号的主力天线，贴在朝地的一面。它不用机械转动，全靠电路调节波束方向，同时盯住不同地区的用户。难在通道密、发热大，既要做薄又要低成本量产。",["高频电路板材、射频芯片、均热散热件", "多层板压合、芯片贴装、暗室波束校准", "卫星对地面通信载荷分系统"],"这是低轨通信卫星成本占比最高的载荷之一。谁能把射频芯片集成度做高、把整板测试时间压短，谁就更具批产成本优势。","satpaa"),
     part("gateway","馈电抛物面天线","Gateway Parabolic Antenna","2 只","卫星和地面信关站之间的高速主干通道，长得像两口小锅，底下带着双轴转台。卫星高速掠过头顶时，它要一路追着地面站转，把海量数据接进互联网。难在跟踪要准，耐磨寿命还要长。",["碳纤维复合材料、高频馈源、步进电机与轴承", "反射面精密成型、双轴转台装配与指向标定", "卫星对地面馈电链路分系统"],"两只小锅轮班交接，才能在切换地面站时不断网。太空里转台轴承和旋转关节无法维修，耐用度很关键。"),
     part("laser","星间激光通信终端","Inter-Satellite Laser Terminal","多个","装在星体周围的小光学转台，用激光束在卫星之间直接传数据，让远海上空也能连成太空光纤网。难在两颗卫星都在高速飞，极细的激光必须稳稳对准远处镜头。",["光学反射镜、激光器、光电探测器、快反镜", "光学镜筒装调、粗精两级跟踪机构集成测试", "低轨星座星间路由与组网载荷"],"激光链路把光纤搬到天上，减少对地面站的依赖。光学装调和快速对准极难，是单星里增量明显的高价值部件。"),
     part("ep","电推力器","Electric Thruster","1 至 2 台","卫星的太空发动机，靠电把惰性气体电离后高速喷出，负责爬轨、躲避碎片和到寿离轨。它推力极轻却极省工质，难在要连续喷射极长时间而不把陶瓷腔体冲蚀坏。",["氮化硼陶瓷、耐高温合金、空心阴极与气瓶", "磁场构型设计、推力器装调、真空羽流试车", "卫星轨道维持与变轨推进系统"],"电推进帮卫星大幅省下燃料重量，而工质从昂贵的氙气转向便宜得多的氪气与氩气，已成为星座降本的常见路线。","satep"),
     part("wing","太阳翼","Solar Array Wing","1 组","卫星在太空里的发电厂，由多块薄板折叠装进火箭，入轨后展成长条把阳光变成电。难在既要发电多又要够轻，而且展开机构一次都不能卡住，否则整星就会断电。",["太阳电池片、抗辐照玻璃、碳纤维蜂窝板", "电池片焊接贴片、板间铰链装配、地面展收试验", "低轨卫星主电源发电分系统"],"通信和电推进都是用电大户，逼着太阳翼越做越大。怎么在高效昂贵电池与廉价量产硅片间取舍，很见成本算盘。","satwing"),
     part("battery","蓄电池组","Battery Pack","1 至 2 组","卫星的充电宝，装在扁平机舱里面。低轨卫星每绕地球一圈都会钻进阴影晒不到太阳，全靠它撑住供电。难在每天要反复充放电很多次，真空里既怕过热鼓包又怕低温掉电。",["高可靠锂离子电芯、保护电路芯片、导热结构件", "电芯筛选配组、模组焊接封装、充放电老化测试", "卫星电源调节与储能分系统"],"过去航天电池贵且供货慢，现在低轨星普遍筛选成熟工业锂电芯，靠严苛配组和冗余设计兼顾成本与安全。"),
     part("obc","星载计算机与载荷处理机","Onboard Computer and Payload Processor","2 至 3 台","卫星的大脑和路由器，装在带散热筋的金属盒里。一边管飞行和供电，一边高速调度海量通信数据。难在太空辐射随时可能打错芯片数据，算力强还不能死机。",["处理器芯片、高速存储器、高可靠电路板与接插件", "抗辐照电路设计、表面贴装、加固机箱组装测试", "卫星综合电子与星上交换分系统"],"宇航级芯片既贵算力又低，低轨星越来越多用商用芯片配多机冗余和纠错软件，靠系统设计替代昂贵特种硬件。"),
     part("wheel","反作用轮","Reaction Wheel","4 个","给卫星转身和稳住姿态的电动飞轮，四个一组斜装在机舱里。不用喷气，只靠转子加减速的反作用力就能拧动星体。难在高速旋转时必须极稳，稍微抖动就会带偏激光和天线。",["精密低噪轴承、无刷电机、永磁体与轻质合金", "飞轮精密机加工、超精细动平衡、真空密封装配", "卫星姿态确定与控制分系统"],"反作用轮是星上少数常年连续高速转动的机械件。轴承磨损和微振动最易影响寿命与指向，很吃精密加工功底。"),
     part("startracker","星敏感器","Star Tracker","2 个","卫星辨认方向的眼睛，长得像带长遮光罩的小相机。它拍下恒星和星图比对，就能精准算出卫星朝向。难在挡住太阳和地球强反光，在极暗星空里认出微弱星点。",["光学镜头玻璃、图像传感器芯片、消光黑涂层", "镜头光学装调、遮光罩消光处理、星图算法标定", "卫星高精度姿态测量分系统"],"一颗星常装两个互相备份，防太阳晃眼致盲。它已高度标准化，产业竞争焦点在于缩小体积和压低批量交付单价。"),
     part("radiator","热控散热面与热管","Thermal Radiator and Heat Pipes","多块","卫星的空调散热片，外面涂特制白漆，背面贴蛇形热管。太空没有空气吹风扇，热量全靠热管导到板上再辐射排走。难在既要拼命散热，又不能把阳光热量吸进来。",["铝合金槽道管、工质氨液、热控白漆与光学膜", "热管折弯灌注封装、表面涂层喷涂、热平衡试验", "卫星整星热控分系统总装"],"扁平卫星机身薄、通信芯片又特别烫，散热越来越紧张。把热管直接预埋进结构板，成了省空间又降重的主流做法。"),
     part("sep","压紧与分离机构","Hold-Down and Separation Mechanism","4 套","发射时把叠摞的卫星牢牢锁在火箭里的卡扣和螺栓，装在星体四角。入轨后瞬间解锁，让卫星互不磕碰地散开。难在发射锁得死，分离时冲击又要极轻，不能震坏仪器。",["高强合金螺栓、记忆合金或非火工解锁件、弹簧", "精密机加工、预紧力标定、低冲击分离解锁试验", "一箭多星堆叠发射星箭接口"],"一箭多星叠放发射时，传统火工爆炸解锁冲击大且易留碎片，可重复测试的低冲击非火工机构正在普及。")
    ]},
   satpaa:{parent:"leosat",name:"有源相控阵天线面板",en:"Active Phased Array Antenna",scale:"示意模型，分层拆开",view:[.55,.3,.8],
    intro:"把卫星朝地面的相控阵天线面板像千层饼一样逐层拆开，最上面是薄薄的天线罩和排成方阵的辐射贴片，紧贴着多层高频电路板。板子背面整齐贴满波束赋形芯片、射频前端芯片、数字控制板和电源模块。最底下是均热背板、铝合金框架和边缘接口，既负责散热又托住整块板子。",
    stats:[],
    parts:[
     part("radome","天线罩","Radome","1 块","盖在天线最外层的薄保护板，替里面娇贵贴片挡住太空辐射、微小尘埃和冷热冲击。难在它必须让高频电波几乎无损穿过，又能导走静电且耐日晒不变脆。",["低损耗介质树脂、石英或芳纶纤维、防静电膜", "多层热压成型、厚度精磨、透波与热控测试", "卫星相控阵天线面板最外层"],"天线罩看着像普通塑料板，但高频电波损耗多一点就白费整星功率，低损透波材料配方和厚度控制很见功力。"),
     part("patch","辐射贴片阵列","Radiating Patch Array","数百个","排成整齐方阵的数百片微小金属贴片，负责把电信号变成无线电波发给地面，再把微弱回波接回来。难在频率越高贴片越小越密，刻蚀尺寸稍有偏差就会让信号失真。",["低粗糙度铜箔、高频介质基材、表面镀金层", "精密光刻蚀刻、多层对位压合、阻抗一致性检测", "相控阵天线面板正面辐射层"],"把传统立体天线拍扁印在电路板上，是相控阵从天价走向量产的关键一步，让天线能按电子产品节奏批量印制。"),
     part("board","多层天线电路板","Multilayer Antenna PCB","1 块","层数极多的特种电路板，正面连贴片，背面贴芯片，内部藏着高频走线、供电层和微细过孔。难在多种材料混压绝不能错位翘曲，线路损耗和串扰还要压到极低。",["高频覆铜板、半固化片、特种树脂与铜箔", "混压层压成型、激光微盲孔钻孔、电镀与飞针测试", "有源相控阵面板集成母板"],"大尺寸高频多层板既吃特种基材又吃混压良率，常是天线里仅次于芯片的成本大头，高端板厂都在盯着这块订单。"),
     part("bfic","波束赋形芯片","Beamforming IC","数十颗以上","按格子排在板子背面的指挥芯片，每颗同时管好几个辐射贴片。它微调各路信号的节拍和强弱，把电波拧成一股波束指向用户。难在多通道步调要极准，发热还要低。",["硅基或硅锗晶圆、射频设计工具、先进封装载板", "多通道模拟芯片流片、倒装封装、高频自动分选", "卫星相控阵天线背面贴装阵列"],"单颗卫星就要贴上大量波束赋形芯片，用量极大。行业正用硅基工艺把更多通道塞进一颗芯片，持续把单通道成本往下压。"),
     part("fem","射频前端芯片","RF Front-End Module","数十颗以上","紧挨在波束赋形芯片旁边的更小芯片，发射时把信号放大推出去，接收时把地面微弱信号拎清楚。难在既要放大效率高，又要自身噪声极低，否则耗电发烫还听不清。",["化合物半导体晶圆、高纯衬底、微组装封装材", "化合物晶圆制造、晶圆级高频测选、微小贴片封装", "相控阵天线每个辐射单元通道"],"它直接决定天线打得远不远、省不省电。硅基方案便宜好集成，化合物半导体效率更高，两条路线正在拉锯融合。"),
     part("ctrl","波束控制与数字处理板","Beam Control and Digital Board","1 块","天线面板的小脑，主角是一颗大方形可编程芯片，配着存储和时钟器件。它在眨眼间给全板芯片发指令，让波束跟着卫星实时换位。难在刷新极快，时钟还不能漂移。",["可编程逻辑芯片、高稳晶振时钟、抗辐照存储器", "高密度电路板贴装、波束算法烧录、联调校准", "相控阵天线面板数字控制层"],"早期天线多用昂贵宇航可编程芯片，如今批量星座常以商用芯片配冗余和纠错算法，硬件省了钱但更考验软件功底。"),
     part("power","电源模块","Power Supply Module","1 至数块","天线自带的直流变压板，装着电感和电容，把星上母线电压转成各类芯片要的低压大电流。难在射频芯片极怕电源杂波，它既要效率高少发热，又要输出极干净。",["功率开关器件、耐辐照电源芯片、磁芯电感电容", "高频直流变换电路装配、灌封加固、电磁兼容测试", "相控阵面板内各芯片供电网络"],"相控阵用电极大，电源转换效率差一点就会在板底多出大堆废热，高效率、低噪声的小型变换模块越来越受重视。"),
     part("spreader","均热板与散热背板","Heat Spreader and Cold Plate","1 块","贴在芯片背面的金属导热板，里面嵌着热管。成片射频芯片像一排小暖炉，它把局部热点迅速摊匀并导走。难在与芯片贴合要严密，还要轻量且热胀冷缩匹配。",["高导热铝合金、相变均热热管、柔性导热垫片", "金属板数控铣槽、热管钎焊嵌入、平面度精磨", "相控阵天线面板背面热控层"],"射频芯片温度一高，性能和寿命都会掉。天线越做越薄后，高导热轻质背板往往直接决定能发多大功率。"),
     part("frame","结构框架","Structural Frame","1 套","包住天线面板的铝合金边框和加强筋格栅，把多层板件拧成整体再装到星体上。难在面板又大又薄，太空冷热交替时哪怕微微弯拱，波束指向就会走偏。",["航空铝合金厚板或铸坯、紧固螺钉、定位销", "整板数控掏空铣削、表面氧化防蚀、形位检测", "相控阵天线面板结构支撑与安装"],"传统框体靠整块铝坯慢慢铣空，费料又费工时。星座批产后，精密压铸加局部精铣正在替代纯铣削降本。"),
     part("conn","射频与电源接口","RF and Power Connectors","若干","排在面板边缘的同轴接头和矩形电插座，连接星载处理机和主电源，传输高频信号、时钟和电力。难在高频信号经过插口极易衰减，还要扛住发射剧振不松动。",["铜合金接触件、耐高温绝缘体、特种镀金材料", "精密车削插针、注塑绝缘组装、高频损耗测试", "天线面板与卫星母舱互连端口"],"接口虽小，却最容易出接触故障和信号损耗。能快速盲插对准的高频连接器能大幅省下装配工时，在批产线上很受欢迎。")
    ]},
   satep:{parent:"leosat",name:"霍尔电推进系统",en:"Hall-Effect Electric Propulsion",scale:"示意模型，沿轴线拆开",view:[.55,.3,.8],
    intro:"拆开一套霍尔电推进系统，主角是圆环形推力器本体：内藏白色陶瓷放电槽、底部阳极、铜质励磁线圈和磁极磁轭，侧边配着空心阴极。它靠电磁场把惰性气体电离并高速喷出，推力轻柔却极省工质。旁边还连着储气瓶、流量控制模块、电源盒、支架和管线，合成完整电引擎。",
    stats:[],
    parts:[
     part("channel","陶瓷放电通道","Ceramic Discharge Channel","1 个","推力器中间的白色环形槽，气体在槽里电离并加速喷出，相当于电引擎的燃烧室。难在高速离子长年像喷砂一样冲刷槽壁，陶瓷要绝缘耐高温又不能开裂。",["高纯氮化硼陶瓷粉体、烧结助剂、耐温垫片", "高温热压烧结、金刚石精密磨削、薄壁探伤", "霍尔电推力器核心本体装配"],"霍尔推力器能用多久，常常先看陶瓷槽壁被磨穿多快。高致密氮化硼陶瓷配磁屏蔽设计，是拉长寿命的看点。"),
     part("anode","阳极与气体分配器","Anode and Gas Distributor","1 个","装在陶瓷槽底的环形金属件，一边通高压正电建起电场，一边靠一圈细孔把气体均匀送进通道。难在紧挨高温等离子体，既不能受热堵孔变形，出气还要整圈均匀。",["无磁耐高温不锈钢或难熔金属、陶瓷绝缘套", "精密微孔加工、真空电子束焊接、气流均匀检测", "霍尔推力器放电通道底部总装"],"出气稍有偏心就会推力抖动、单边磨损。现在不少厂商改用金属打印一体成型内部均流腔，省掉复杂焊接。"),
     part("coil","励磁线圈","Electromagnetic Coils","5 个","缠在推力器中心和外圈的铜线电磁铁，通电后在槽口布出磁场网，拦住电子去电离气体。难在紧贴高温放电区，线圈绝缘层在真空高温下绝不能老化短路。",["耐高温无机绝缘漆包铜线、陶瓷骨架、高温胶", "精密排线绕制、高温无机固化、匝间耐压测试", "霍尔电推力器磁路系统装配"],"励磁线圈既要省电又要扛高温，绕线紧密度和无机绝缘工艺决定磁场精度，也影响整机体积与重量。"),
     part("pole","磁极与磁轭","Magnetic Poles and Yoke","1 套","围在陶瓷槽内外和底部的软磁金属件，像河道一样把线圈磁力线精准引到喷口。难在高温下仍要保持强导磁性，端面还要抗住逃逸离子溅射剥蚀。",["电工纯铁或铁钴软磁合金、石墨抗溅射盖片", "精密车铣加工、真空退火处理、防腐蚀表面处理", "霍尔电推力器主体磁路结构"],"磁路形状差一点，推力效率和磨损速度就会差很多。给磁极端面加装耐冲刷护罩，已成长寿命推力器的常规做法。"),
     part("cathode","空心阴极","Hollow Cathode","1 至 2 个","装在推力器侧边的小圆筒，不停往外吐电子：一部分进槽电离气体，另一部分中和喷出的离子防止卫星带电。难在内芯长期极高温工作，极怕杂质中毒和点火失效。",["六硼化镧或钡钨发射体、难熔金属管、加热丝", "发射体烧结活化、微型加热器绕装、真空点火测试", "霍尔电推力器侧置电子发射源"],"空心阴极个头最小，却是电推力器最娇气的部件之一。能否扛住反复冷热点火不罢工，直接关乎在轨可靠性。"),
     part("tank","推进剂气瓶","Propellant Tank","1 至 2 个","电推进系统的高压气罐，用碳纤维层层缠在轻质内胆外，把惰性气体高压存起来供卫星用上多年。难在内压极高，既要尽量减轻壁厚，又要多年零微漏且绝不爆裂。",["高强碳纤维丝束、环氧树脂、钛铝或高分子内胆", "内胆旋压焊接、多轴数控纤维缠绕、水压爆破检验", "卫星电推进工质贮存分系统"],"换用便宜的氪气和氩气后，同样重量占的体积变大，逼着气瓶往更高耐压和更轻复合缠绕方向升级。"),
     part("flow","流量控制模块","Flow Control Module","1 套","装在气瓶和推力器间的精密气门板，集成了减压阀、电磁阀和节流器，把高压气降压后按微量精准送给阳极和阴极。难在流量极微小，阀门绝不能卡滞或微漏。",["微型电磁阀芯、压电或热节流元件、压力传感器", "超洁净微管路焊接、微流量标定、高精度气密检漏", "霍尔电推进工质供给子系统"],"星上推进剂本就金贵，只要一颗阀门稍有内漏，气体就会在太空慢慢漏光。高密封微流控阀件历来单价不菲。"),
     part("ppu","电源处理单元","Power Processing Unit","1 台","电推进的专属高压电站，把卫星低压母线电升成高压供阳极放电，并同步管着阴极加热和线圈供电。难在要扛住放电打火时的电流冲击，高功率下还要把损耗和发热压低。",["高压功率半导体器件、高频变压器、抗辐照控制芯片", "高压绝缘灌封、大功率电路装配、电磁与热真空测试", "卫星电推进供电与驱动控制单元"],"很多时候，电源处理单元比推力器本体还重还贵。用高效功率器件提高转换效率、把电源盒做小做便宜，是电推降本大头。"),
     part("bracket","安装支架与指向机构","Mounting Bracket and Gimbal","1 套","把电推力器架在星体侧面的隔热托架，带双轴小角度偏转机构，让推力线始终对准卫星重心不跑偏。难在既要隔断推力器高温倒灌，又要在发射剧振下稳如磐石。",["钛合金结构件、陶瓷隔热垫片、微型推杆电机", "精密机加工、偏转机构装调、热隔离与振动试验", "电推力器与星体侧面结构接口"],"为了减重省钱，有的低轨星保留双轴偏转机构，有的干脆改用固定支架靠飞轮纠偏，很体现整星成本取舍。"),
     part("harness","高压电缆与供气细管","HV Harness and Propellant Lines","1 套","把电源盒和流量模块连到推力器的血管与神经，既输高压电又送气体。难在供气细管要绝对气密并做电绝缘防打火，高压电缆还要耐高温屏蔽干扰。",["特种耐温高压导线、不锈钢细管、陶瓷电隔离器", "屏蔽线束编织压接、细管折弯焊接、高压绝缘检漏", "电推进各部件之间的气电互联"],"气管和高压线看着不起眼，却很考验总装手艺。偏转弯折出微裂纹或高压打火，都会让整套推进系统停摆。")
    ]},
   satwing:{parent:"leosat",name:"刚性太阳翼",en:"Rigid Solar Array Wing",scale:"示意模型，局部放大示意",view:[.55,.3,.8],
    intro:"拆开卫星的刚性太阳翼，可以看到发电板层和展开机构两套结构。把电池板逐层掀开，从上到下是玻璃盖片、太阳电池片、互连片与二极管、碳纤维蜂窝基板和背面电缆。往翼根部看，还有发射压紧释放装置、板间铰链、连接架和带着整翼追光转动的驱动机构。",
    stats:[],
    parts:[
     part("glass","玻璃盖片","Coverglass","数百片","贴在每片太阳电池上的超薄特种玻璃，表面镀着增透膜，让阳光充分照进电池，并挡住太空高能粒子轰击。难在做得像纸一样薄却不易碎，长年辐照还不能发黄变暗。",["掺铈特种玻璃原片、光学增透镀膜料、透明硅胶", "超薄下拉拉制、精密激光切割、真空镀膜贴片", "太空太阳电池片正面抗辐照封装"],"普通玻璃上天很快会被辐射照黑，超薄掺铈抗辐照玻璃能稳产的厂不多，星座放量时容易成为供给紧缺件。"),
     part("cell","太阳电池片","Solar Cells","数百片","把阳光直接变成电流的发电薄片，切角矩形密排成串，表面印着收集电流的细栅线。难在既要把光电转换效率做高，又要扛住高能粒子轰击不快速衰减。",["锗或硅单晶衬底、化合物外延材料、金属电极浆料", "多结外延生长、微细栅线光刻蒸镀、电性能分档", "卫星太阳电池板发电电路阵"],"高效砷化镓电池性能强但造价高，低轨星寿命较短，产业正围绕砷化镓降本与超薄硅片替代展开路线竞争。"),
     part("inter","互连片与旁路二极管","Interconnects and Bypass Diodes","数百套","连接电池片的微小金属桥和切角处的保护二极管。某片电池被遮挡或损坏时，二极管让电流绕道防止烧毁。难在每天反复冷热拉扯，焊点绝不能疲劳断裂。",["纯银或镀银钼合金箔、空间级二极管芯片", "应力弯折冲压、精密微点焊、冷热循环筛选", "太阳电池串并联发电回路"],"一副太阳翼有成千上万个微焊点，过去很吃熟手人工，如今全自动焊接贴片产线是电池板扩产提速的关键。"),
     part("substrate","太阳翼基板","Solar Panel Substrate","多块","托住电池片的夹心底板，上下两层极薄碳纤维皮，中间夹铝蜂窝芯，表面贴黄色绝缘膜防漏电。难在既轻又挺括，冷热剧变下不能翘曲崩裂电池和玻璃。",["高模量碳纤维预浸料、超薄铝蜂窝芯、聚酰亚胺膜", "铺层共固化热压、埋件预埋加固、超声无损探伤", "太阳翼刚性电池板承载结构"],"刚性基板平整成熟，但折叠仍占厚度。为一箭多装卫星，行业一边把蜂窝板做薄，一边探索可折卷柔性基板。"),
     part("hinge","板间展开铰链","Deployment Hinges","多个","串起多块电池板的弹簧合页，内藏扭簧和锁定销。入轨松绑后，靠弹力把折叠板弹直并咔嗒锁死。难在力道难拿捏，太弱卡在半路，太猛又会把脆弱电池板甩伤。",["航空铝合金或钛合金、特种弹簧钢、固体润滑件", "精密机加工、扭簧力矩标定、地面零重力展开试验", "太阳翼多块电池板折叠关节"],"太阳翼卡死展不开是航天最致命的故障之一。每套铰链都要做低温和失重模拟展开试验，高可靠标准件很受青睐。"),
     part("yoke","根部连接架","Root Yoke","1 个","接在头块电池板和驱动机构间的三角碳纤维管架，把太阳翼往外撑开避免星体挡光，并承受整翼转动力矩。难在要够轻又够硬，卫星变轨时不能晃得像钓鱼竿。",["高刚度碳纤维圆管、钛铝接头、耐温结构胶", "碳管缠绕拉挤、金属接头胶接定位、刚度振动测试", "太阳翼根部与驱动轴连接处"],"太阳翼越做越长，根部连接架要兜住整根大杠杆。刚度不够会干扰卫星控姿，高模量碳纤维管件用量随之走高。"),
     part("sada","太阳翼驱动机构","Solar Array Drive Assembly","1 套","装在翼根的圆筒关节，内藏步进电机、减速器和导电滑环，一边带着整翼追着太阳转，一边不拧麻花地把大电流送进机舱。难在真空里电刷常年摩擦不能磨损打火。",["真空步进电机、贵金属滑环电刷、精密谐波减速器", "滑环环道精密装配、固体润滑处理、真空寿命试验", "卫星太阳翼对日定向与输电接口"],"驱动机构一旦卡死或滑环烧毁，整星就会断电报废。它是单价较高的精密机电部件，很考验贵金属滑环和真空润滑。"),
     part("hdrm","压紧释放装置","Hold-Down and Release Mechanism","多个","发射前把折叠太阳翼死死按在星体上的压紧座和释放螺母，扛住火箭剧烈振动，入轨后通电瞬间松绑放行。难在多个锁点要几乎同步解开，且冲击极轻不伤电池片。",["高强拉杆螺栓、形状记忆合金或熔断丝、压紧座", "精密机加工、拉紧力标定、低温真空同步释放测试", "折叠太阳翼发射锁紧与在轨解锁"],"商业低轨星越来越偏爱热刀或记忆合金等非火工释放件，无火药好运输且能反复复位测试，很适合流水线批产。"),
     part("harness","翼上电缆","Solar Wing Harness","1 套","贴在电池板背面的扁平输电线束和接插件，把各块板发出的电流和温度信号汇向根部。难在跨铰链段在极寒真空里不能变硬绊住展开，还要耐辐照少损耗。",["镀银耐温铜导线、聚酰亚胺柔性带、抗辐照插头", "扁平线束压合、跨铰链弯折定型、耐压导通测试", "太阳翼背面汇流与跨板输电通道"],"寒冷太空里跨铰链电缆稍硬就可能拖住铰链展开。用轻薄柔性扁平电路替代传统圆线束，好弯折又好贴装，正成新趋势。")
    ]}
  };
  const ORDER=["leosat", "satpaa", "satep", "satwing"];
  const TIMELINE=[];
  const P=(lv,id)=>{const p=LEVELS[lv].parts.find(x=>x.id===id); if(!p) throw new Error('no part '+lv+'/'+id); return p;};
  const add=(id,t,p,d,u,k,sum)=>{SRC[id]={t,p,d,u,k,sum};};
  const F=(lv,id,text,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.facts.push([text,src]);};
  const S=(lv,id,co,region,role,conf,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.sup.push([co,region,role,conf,a]);};
  const ST=(lv,val,label,src)=>{if(!SRC[src])throw new Error('no src '+src); LEVELS[lv].stats.push([val,label,src]);};
  const T=(date,lv,text,src)=>{if(!SRC[src])throw new Error('no src '+src); TIMELINE.push([date,lv,text,src]);};

  add("l1","PCMag 探访 Starlink 卫星工厂","PCMag","2025-08-26","https://au.pcmag.com/networking/112769/spacex-offers-rare-peek-inside-a-starlink-satellite-factory-tips-mini-lasers","媒体","SpaceX 星链生产负责人称，团队已学会按每周 70 颗的速率造卫星。");
  add("l2","The Orbital Index 第 208 期","The Orbital Index","2023-03-01","https://orbitalindex.com/archive/2023-03-01-Issue-208/","自媒体","Starlink V2 Mini 用更强的相控阵天线和 E 频段回传，单星容量约为早期型号的 4 倍。");
  add("l3","Amazon Leo 官方页面","Amazon","2026-10-08","https://www.aboutamazon.com/what-we-do/devices-services/amazon-leo","官方","Amazon 已为其星座造出 1,000 多颗卫星。");
  add("l4","Amazon Leo 官方页面：LV-01 任务","Amazon","2026-11-09","https://www.aboutamazon.com/what-we-do/devices-services/amazon-leo","官方","LV-01 将送入迄今最大一批 Leo 卫星，并开启与 ULA 的 38 次发射合作。");
  add("l5","Eutelsat 增购 340 颗 OneWeb 卫星","Eutelsat","2026-01-12","https://www.eutelsat.com/media-press/media-centre/news/eutelsat-procures-a-further-340-oneweb-low-earth-orbit-satellites","官方","Eutelsat 与空客防务与航天签约，再造 340 颗 OneWeb 低轨卫星。");
  add("l6","SatNews：AST SpaceMobile 完成新一批 BlueBird 总装","SatNews","2026-07-01","https://satnews.com/2026/07/01/ast-spacemobile-finalizes-assembly-of-next-generation-bluebirds-for-august-spacex-launch/","媒体","BlueBird 11 至 13 号采用 Block 2 架构，靠可堆叠的碳复合材料结构框架承力。");
  add("l7","新华网：“上海星”串起“中国链”","新华网","2025-01-13","http://www.news.cn/tech/20250113/c5b402ad1ab74f4496fba470e2b6186a/c.html","媒体","星座二期再发射 648 颗，整体达到 1,296 颗；三期由超过 1.5 万颗卫星提供融合服务。");
  add("l8","盟升电子 2025 年半年度报告（记卫星互联网低轨 02 组发射）","盟升电子","2025-08-27","https://money.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=688311&id=11369525","官方","长征八号甲在海南文昌以一箭 9 星方式发射卫星互联网低轨 02 组卫星。");
  add("l9","盟升电子 2025 年半年度报告（记卫星互联网低轨 03 组发射）","盟升电子","2025-08-27","https://money.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=688311&id=11369525","官方","长征五号乙在海南文昌以一箭 10 星方式发射卫星互联网低轨 03 组卫星。");
  add("l10","新华网：我国成功发射卫星互联网低轨 30 组卫星","新华网","2026-11-20","https://www.news.cn/tech/20261120/c110f118f12744e0acacf4a506a7584e/c.html","媒体","长征八号甲在海南商业航天发射场发射卫星互联网低轨 30 组卫星。");
  add("l11","新华网：我国首款使用柔性太阳翼的平板式通信卫星升空","新华网","2023-07-23","http://www.news.cn/politics/2023-07/23/c_1129763879.htm","媒体","银河航天灵犀 03 星是我国首款使用柔性太阳翼的平板式通信卫星，并首次在轨验证多星堆叠发射。");
  add("l12","意法半导体与 SpaceX 合作十年新闻稿","STMicroelectronics","2025-12-15","https://newsroom.st.com/media-center/press-item.html/t4741.html","官方","ST 的 BiCMOS 芯片技术用于 Starlink 的相控阵天线。");
  add("l13","Qorvo 发布新一代 Ku 频段波束赋形芯片","Qorvo (Anokiwave)","2025-03-04","https://www.anokiwave.com/media/press_releases/releases/qorvo_ku-band_beamformers.html","官方","新一代芯片面向卫通用户终端，发射阵列直流功耗降 25%，接收阵列降 14%。");
  add("l14","Renesas 发布 F61xx 双波束接收芯片","Renesas Electronics","2021-11-16","https://www.renesas.com/en/about/newsroom/renesas-expands-satellite-communications-portfolio-industry-s-first-commercial-dual-beam-active","官方","F61xx 接收芯片支持 Ku、Ka 全频段的双波束工作，可同时连多颗卫星或先接后断地切换。");
  add("l15","Renesas 扩充卫通波束赋形芯片系列","Renesas Electronics","2020-03-11","https://www.renesas.com/en/about/press-room/renesas-expands-rf-beamforming-portfolio-satellite-communications-radar-and-phased-array","官方","新器件针对从机械扫描天线转向有源相控阵天线时遇到的散热与集成难题。");
  add("l16","MDA Space：为 IRIS² 星座向 Thales Alenia Space 供货","MDA Space","2026-10-30","https://mda.space/article/iris2-constellation-mda-space-to-provide-thales-alenia-space-with-digital-antenna-subsystems-for-66-early-delivery-satellites","官方","MDA Space 与 Thales Alenia Space 签约，开始研制 MDA AURORA 宽带数字相控阵天线。");
  add("l17","TTM Technologies：商业航天电路板能力","TTM Technologies","2025-12-22","https://www.ttm.com/zh/blog/Pioneering-Innovation-in-the-Commercial-Space-Revolution","官方","TTM 可做 72 层以上的电路板，并使用航天通信所需的极低损耗材料。");
  add("l18","国博电子 2025 年度“提质增效重回报”行动方案","国博电子","2025-04-11","http://money.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=688375&id=10864203","官方","国博电子的高频高密度 T/R 组件业务，在低轨卫星和商业航天领域开展了技术与产品开发。");
  add("l19","求是网：从“造星工厂”到太空织网的“银河速度”","求是网（新华社）","2025-06-20","https://www.qstheory.cn/20250620/ca39b6063b5448a2ac96e5d6b75f88c0/c.html","媒体","银河航天完成国内首批星载毫米波 AiP 瓦式多波束相控阵天线的批量研制。");
  add("l20","Aerospace America：电推进年度回顾（Starlink 氩推力器）","AIAA Aerospace America","2023-12-01","https://aerospaceamerica.aiaa.org/year-in-review/a-year-of-firsts-for-electric-propulsion/","媒体","新一代 Starlink 卫星的霍尔推力器改用氩气，入轨后启动了 4.2 千瓦的推力器。");
  add("l21","The Orbital Index 第 208 期（氩霍尔推力器）","The Orbital Index","2023-03-01","https://orbitalindex.com/archive/2023-03-01-Issue-208/","自媒体","SpaceX 自研氩霍尔推力器的推力是第一代的 2.4 倍，比冲是 1.5 倍。");
  add("l22","Exotrail：与赛峰合作电推进","Exotrail","2026-09-14","https://www.exotrail.com/blog/safran-and-exotrail-partner-to-build-a-reference-offering-in-electric-propulsion","官方","赛峰的霍尔电推进产品覆盖 1 千瓦到 5 千瓦级。");
  add("l23","Exotrail：小功率霍尔电推进产品线","Exotrail","2026-09-14","https://www.exotrail.com/blog/safran-and-exotrail-partner-to-build-a-reference-offering-in-electric-propulsion","官方","Exotrail 的产品线从 50 瓦的 spaceware-nano 和 150 瓦的 spaceware-micro 起步，已经过在轨验证。");
  add("l24","Aerospace America：电推进年度回顾（Busek BHT-350）","AIAA Aerospace America","2023-12-01","https://aerospaceamerica.aiaa.org/year-in-review/a-year-of-firsts-for-electric-propulsion/","媒体","Busek 的第 100 台 BHT-350 霍尔推力器随 16 颗 OneWeb 卫星入轨，在轨已超过 100 台。");
  add("l25","Busek 霍尔推力器产品页","Busek","2021-04-06","https://www.busek.com/hall-thrusters","官方","一款 600 瓦霍尔推力器：推力 39 毫牛，比冲 1,300 至 1,500 秒，已验证总冲 1.0 兆牛·秒。");
  add("l26","Busek：BHT-600 电推进系统发货新闻稿","PR Newswire (Busek)","2021-02-23","https://www.prnewswire.com/news-releases/busek-ships-first-leo-to-geo-capable-electric-propulsion-system-301233334.html","官方","BHT-600 此前完成 7,000 小时地面试验，由 NASA 相关部门支持。");
  add("l27","Astra 与 LeoStella 电推进合同公告","Astra","2022-04-12","https://astra.com/news/electric-propulsion-system-contract-with-leostella","官方","Astra 与 LeoStella 签约，为后者的卫星提供多台 Astra Spacecraft Engine。");
  add("l28","新京报：易动宇航相关报道","新京报","2025-10-31","https://m.bjnews.com.cn/detail/1761905863168102.html","媒体","易动宇航称累计交付电推进系统超 200 套，其中 170 余套已在轨运行。");
  add("l29","SatNews：空客选 Rocket Lab 为新一代 OneWeb 卫星供电","SatNews","2025-03-13","https://satnews.com/2025/03/13/airbus-awards-rocket-lab-contract-to-power-next-generation-oneweb-constellation-for-eutelsat/","媒体","Rocket Lab 获空客星座卫星公司选中，为 Eutelsat 的 100 颗 OneWeb 低轨卫星提供空间级太阳电池板。");
  add("l30","SatNews：Rocket Lab 完成收购 SolAero","SatNews","2022-01-18","https://satnews.com/2022/01/18/rocket-lab-completes-their-acquisition-of-solaero-holdings/","媒体","SolAero 的技术曾为 OneWeb 宽带星座供电。");
  add("l31","ESA：AZUR SPACE 三结电池鉴定项目","ESA","2011-04-12","https://resilience.esa.int/archives/projects/azur-space-triple-solar-cell-3g273g28-qualification","官方","3G27-ID2 电池效率 27%，为低轨应用设计，已完成裸片和组件级鉴定。");
  add("l32","国际科创中心平台：打卡银河航天“柔性翅膀”","国际科技创新中心网络服务平台","2024-03-28","https://www.ncsti.gov.cn/kjdt/xwjj/202403/t20240328_152188.html","媒体","柔性太阳翼长 9 米、宽超过 2.5 米，总面积约 20 平方米，可提供超过 4,500 瓦功率。");
  add("l33","新浪科技：乾照光电商业航天布局","新浪科技","2026-11-26","https://finance.sina.com.cn/tech/roll/2026-11-26/doc-inkaaaxi3723443.shtml","媒体","乾照光电的砷化镓太阳电池外延片已通过客户验证，批量用于 G60 千帆星座等项目。");
  add("l34","新浪科技：乾照光电 2026 年半年报相关内容","新浪科技","2026-11-26","https://finance.sina.com.cn/tech/roll/2026-11-26/doc-inkaaaxi3723443.shtml","媒体","乾照光电已开发面向商业航天的低成本刚性砷化镓 4/6 寸太阳电池。");
  add("l35","经济观察网：乾照光电互动平台回复","经济观察网","2025-11-07","http://www.eeo.com.cn/2025/1107/765024.shtml","媒体","乾照光电称其砷化镓太阳电池产品已批量用于在轨的大型商业星座卫星。");
  add("l36","PCMag 探访 Starlink 卫星工厂（迷你激光链路）","PCMag","2025-08-26","https://au.pcmag.com/networking/112769/spacex-offers-rare-peek-inside-a-starlink-satellite-factory-tips-mini-lasers","媒体","SpaceX 的迷你激光链路可让第三方卫星和空间站接入星链网络。");
  add("l37","国家航天局：星间激光通信速率可达 100Gbps","国家航天局","2024-01-12","https://www.cnsa.gov.cn/n6758823/n6758838/c10462705/content.html","官方","长光卫星先后完成 10Gbps 和 100Gbps 星间激光通信测试，稳定建链期间误码率为 0。");
  add("l38","氦星光联新闻中心：首批终端交付","氦星光联","2025-03-07","https://www.histarlink.cn/news.html","官方","2025 年 3 月 2 日交付最后一批 6 套，首批 24 套激光通信终端全部交付。");
  add("l39","北京市科委：在轨星间 400Gbps 激光通信试验","北京市科学技术委员会","2025-03-21","https://kw.beijing.gov.cn/xwdt/kcyx/xwdtkjqy/202503/t20250321_4040676.html","官方","极光星通用“光传 01/02 试验星”完成国内首次在轨星间 400Gbps 激光通信传输试验。");
  add("l40","科技日报：星间激光通信关键指标突破","科技日报","2025-07-24","https://www.stdaily.com/web/gdxw/2025-07/24/content_375272.html","媒体","单次最长稳定建链 16 分 15 秒，单次最多传输 31.509TB，通信距离 640 公里。");
  add("l41","Sodern：Auriga 星敏感器的设计取舍","Sodern","2024-10-25","https://sodern.com/en/news/how-auriga-design-choices-ensures-its-reliability-and-radiation-resistance","官方","Sodern 在 2019 年推出紧凑、标准化的货架星敏感器，最初为 OneWeb 星座而做。");
  add("l42","Jena-Optronik：星敏感器入选新闻稿","Jena-Optronik","2023-02-09","https://www.jena-optronik.de/en/news/reader/mission-enabler-jena-optronik-star-tracker-selected-by-airbus-oneweb-satellites.html","官方","Jena-Optronik 被 Airbus OneWeb Satellites 选中，为 ARROW 系列小卫星提供 ASTRO CL 星敏感器。");
  add("l43","证券市场周刊：天银机电互动平台回复","证券市场周刊","2025-03-11","https://static.weeklyonstock.com/25/0311/zbf161245.html","媒体","2024 年千帆星座三批发射的卫星都用了天银星际的恒星敏感器。");
  add("l44","MDA：获选 Telesat Lightspeed 主承包商","MDA Space","2023-08-11","https://mda.space/article/mda-selected-as-prime-satellite-contractor-for-telesat","官方","这是 MDA 史上最大的合同，包含 198 颗卫星的设计、制造、总装和测试。");
  add("l45","MDA Space：与 Globalstar 签约","MDA Space","2025-02-10","https://mda.space/article/mda-space-signs-1.1b-contract-with-globalstar-to-build-next-generation-leo-constellation","官方","MDA Space 将为 Globalstar 制造 50 多颗 MDA AURORA 软件定义数字卫星。");
  add("l46","Eutelsat 增购公告（产线与交付）","Eutelsat","2026-01-12","https://www.eutelsat.com/media-press/media-centre/news/eutelsat-procures-a-further-340-oneweb-low-earth-orbit-satellites","官方","增购的卫星将在空客图卢兹工厂新建的产线上制造，2026 年底起交付。");
  add("l47","SatNews：空客考虑出售美国卫星工厂","SatNews","2026-08-29","https://satnews.com/2026/08/29/airbus-considers-sale-of-u-s-satellite-manufacturing-facility-in-strategic-shift-toward-european-production/","媒体","这座 10.5 万平方英尺的工厂用自动化高节拍产线造卫星，高峰时每天最多 2 颗。");
  add("l48","SatNews：卫星主承包商在巴黎报出的工厂节拍","SatNews","2026-09-27","https://satnews.com/2026/09/27/satellite-primes-quoted-factory-rates-of-up-to-two-a-day-in-paris-the-component-tier-below-them-described-18-month-waits/","媒体","Thales Alenia Space 方面称，其智能工厂每年集成 100 颗卫星，从 300 公斤到 6、7 吨级。");
  add("l49","Terran Orbital：尔湾工厂扩建","Terran Orbital","2023-09-11","https://terranorbital.com/terran-orbital-opens-60000-sf-factory-addition-in-irvine-ca/","官方","新增厂房把卫星月产量从约 10 颗提高到 20 颗以上。");
  add("l50","新华网：“上海星”串起“中国链”（G60 数字工厂）","新华网","2025-01-13","http://www.news.cn/tech/20250113/c5b402ad1ab74f4496fba470e2b6186a/c.html","媒体","G60 卫星数字工厂年产可达 300 颗，最快 1 天一颗，预计 2026 年可达每年 500 至 600 颗。");
  add("l51","求是网：“银河速度”（年产 150 颗）","求是网（新华社）","2025-06-20","https://www.qstheory.cn/20250620/ca39b6063b5448a2ac96e5d6b75f88c0/c.html","媒体","银河航天把卫星制造推向数字化生产线，实现年产 150 颗的突破。");
  ST("leosat","70 颗/周","SpaceX 星链卫星制造节拍","l1");
  ST("leosat","1,000+ 颗","Amazon Leo 已造卫星","l3");
  ST("leosat","340 颗","Eutelsat 2026 年初增购的 OneWeb 卫星","l5");
  ST("leosat","1,296 颗","千帆星座二期完成后的整体规模","l7");
  ST("satpaa","72 层以上","TTM 航天电路板可做层数","l17");
  ST("satpaa","25%","Qorvo 新芯片让发射阵列功耗下降的幅度","l13");
  ST("satep","4.2 千瓦","Starlink 氩霍尔推力器功率","l20");
  ST("satep","2.4 倍","氩推力器推力相对第一代","l21");
  ST("satep","7,000 小时","Busek BHT-600 地面试验时长","l26");
  ST("satep","100+ 台","Busek BHT-350 在轨数量","l24");
  ST("satwing","27%","AZUR SPACE 低轨用三结电池效率","l31");
  ST("satwing","4,500+ 瓦","银河航天柔性太阳翼功率","l32");
  ST("satwing","约 20 ㎡","上述柔性太阳翼总面积","l32");
  ST("satwing","100 颗","Rocket Lab 供电池板的 OneWeb 卫星数","l29");
  F("leosat","bus","SpaceX 星链生产负责人说，团队已学会按每周 70 颗的速率造卫星。","l1");
  F("leosat","bus","Amazon 表示已为 Leo 星座造出 1,000 多颗卫星。","l3");
  F("leosat","bus","上海 G60 卫星数字工厂年产可达 300 颗，最快 1 天一颗，预计 2026 年达到每年 500 至 600 颗。","l50");
  F("leosat","bus","银河航天的数字化生产线实现了年产 150 颗卫星。","l51");
  F("leosat","bus","空客在佛罗里达的卫星工厂面积 10.5 万平方英尺，高峰时每天最多下线 2 颗。","l47");
  F("leosat","bus","Eutelsat 增购的 340 颗 OneWeb 卫星将在空客图卢兹工厂的新产线上制造，2026 年底起交付。","l46");
  F("leosat","bus","AST SpaceMobile 的 BlueBird 11 至 13 号用可堆叠的碳复合材料结构框架承力。","l6");
  F("leosat","bus","Terran Orbital 扩建尔湾工厂后，月产量从约 10 颗提高到 20 颗以上。","l49");
  F("leosat","paa","Starlink V2 Mini 换上更强的相控阵天线并用 E 频段回传，单星容量约为早期型号的 4 倍。","l2");
  F("leosat","paa","银河航天完成了国内首批星载毫米波 AiP 瓦式多波束相控阵天线的批量研制。","l19");
  F("leosat","paa","MDA Space 与 Thales Alenia Space 签约，开始为 IRIS² 星座研制 AURORA 宽带数字相控阵天线。","l16");
  F("leosat","gateway","Starlink V2 Mini 用 E 频段做回传链路，这是它单星容量提升的两个原因之一。","l2");
  F("leosat","laser","长光卫星先后完成 10Gbps 和 100Gbps 的星间激光通信测试，稳定建链期间误码率为 0。","l37");
  F("leosat","laser","极光星通用两颗试验星完成国内首次在轨星间 400Gbps 激光通信传输试验。","l39");
  F("leosat","laser","上述试验的通信距离为 640 公里，单次最长稳定建链 16 分 15 秒，单次最多传输 31.509TB。","l40");
  F("leosat","laser","SpaceX 推出迷你激光链路，让第三方卫星和空间站也能接入星链网络。","l36");
  F("leosat","laser","氦星光联在 2025 年 3 月交齐首批 24 套星载激光通信终端。","l38");
  F("leosat","ep","新一代 Starlink 卫星的霍尔推力器把工质从氪换成氩，单台功率 4.2 千瓦。","l20");
  F("leosat","ep","Busek 的 BHT-350 霍尔推力器随 OneWeb 卫星入轨，在轨数量已超过 100 台。","l24");
  F("leosat","ep","易动宇航称累计交付电推进系统超 200 套，其中 170 余套已在轨运行。","l28");
  F("leosat","wing","银河航天灵犀 03 星是我国首款使用柔性太阳翼的平板式通信卫星。","l11");
  F("leosat","wing","这类柔性太阳翼展开后长 9 米、宽超过 2.5 米，总面积约 20 平方米，可提供超过 4,500 瓦功率。","l32");
  F("leosat","wing","空客星座卫星公司选中 Rocket Lab，为 Eutelsat 的 100 颗 OneWeb 卫星提供空间级太阳电池板。","l29");
  F("leosat","startracker","Sodern 在 2019 年推出紧凑、标准化的货架星敏感器，最初就是为 OneWeb 星座做的。","l41");
  F("leosat","startracker","Jena-Optronik 被 Airbus OneWeb Satellites 选中，为 ARROW 系列小卫星提供 ASTRO CL 星敏感器。","l42");
  F("leosat","startracker","2024 年千帆星座三批发射的卫星，都用了天银星际的恒星敏感器。","l43");
  F("leosat","sep","灵犀 03 星发射时，我国首次在轨验证了多星堆叠发射技术。","l11");
  F("leosat","sep","Amazon Leo 的 LV-01 任务将一次送入其迄今最大的一批卫星。","l4");
  F("satpaa","patch","银河航天批量研制的星载相控阵采用 AiP 瓦式结构，天线与芯片封装在一起。","l19");
  F("satpaa","board","TTM Technologies 称可为商业航天做 72 层以上的电路板，并使用极低损耗材料。","l17");
  F("satpaa","bfic","意法半导体的 BiCMOS 芯片技术用于 Starlink 的相控阵天线。","l12");
  F("satpaa","bfic","Qorvo 面向卫通用户终端的新一代 Ku 频段波束赋形芯片，让发射阵列直流功耗降 25%，接收阵列降 14%。","l13");
  F("satpaa","bfic","Renesas 的 F61xx 接收芯片支持 Ku、Ka 全频段双波束，可同时连多颗卫星或先接后断地切换。","l14");
  F("satpaa","fem","国博电子称其高频高密度 T/R 组件业务已在低轨卫星和商业航天领域开展技术与产品开发。","l18");
  F("satpaa","ctrl","MDA Space 的 AURORA 天线是数字相控阵，波束在数字域形成。","l16");
  F("satpaa","spreader","Renesas 指出，从机械扫描天线转向有源相控阵，设计者首先碰到的是散热和集成难题。","l15");
  F("satep","channel","Busek 的 BHT-600 霍尔推力器完成过 7,000 小时地面试验。","l26");
  F("satep","channel","Busek 一款 600 瓦霍尔推力器的推力为 39 毫牛，比冲 1,300 至 1,500 秒，已验证总冲 1.0 兆牛·秒。","l25");
  F("satep","tank","新一代 Starlink 卫星把霍尔推力器的工质从氪换成了氩。","l20");
  F("satep","anode","SpaceX 自研的氩霍尔推力器，推力是第一代氪推力器的 2.4 倍，比冲是 1.5 倍。","l21");
  F("satep","ppu","Exotrail 的小功率霍尔电推进从 50 瓦和 150 瓦两个型号起步，已经过在轨验证。","l23");
  F("satep","ppu","赛峰的霍尔电推进产品覆盖 1 千瓦到 5 千瓦级。","l22");
  F("satwing","cell","AZUR SPACE 的 3G27-ID2 三结电池效率 27%，专为低轨应用设计，已完成裸片和组件级鉴定。","l31");
  F("satwing","cell","乾照光电的砷化镓太阳电池外延片已通过客户验证，批量用于 G60 千帆星座等国内商业卫星项目。","l33");
  F("satwing","cell","乾照光电已开发出面向商业航天的低成本刚性砷化镓 4/6 寸太阳电池。","l34");
  F("satwing","cell","SolAero 的电池技术曾为 OneWeb 宽带星座供电，这家公司后来被 Rocket Lab 收购。","l30");
  F("satwing","substrate","刚性基板之外还有柔性路线：银河航天的柔性太阳翼展开后长 9 米、宽超过 2.5 米，总面积约 20 平方米。","l32");
  S("leosat","bus","SpaceX","美国","自造星链卫星，每周约 70 颗","B","l1");
  S("leosat","bus","Amazon","美国","自造 Leo 星座卫星，已超过 1,000 颗","A","l3");
  S("leosat","bus","空客防务与航天","法国","在图卢兹为 Eutelsat 造 OneWeb 卫星","A","l5");
  S("leosat","bus","MDA Space","加拿大","Telesat Lightspeed 198 颗卫星的主承包商","A","l44");
  S("leosat","bus","MDA Space","加拿大","为 Globalstar 造 50 多颗 AURORA 数字卫星","A","l45");
  S("leosat","bus","Thales Alenia Space","法国/意大利","智能工厂每年集成 100 颗卫星","B","l48");
  S("leosat","bus","上海 G60 卫星数字工厂","中国","年产可达 300 颗卫星","B","l50");
  S("leosat","bus","银河航天","中国","数字化生产线年产 150 颗","B","l51");
  S("leosat","bus","Terran Orbital","美国","尔湾工厂月产 20 颗以上","A","l49");
  S("leosat","bus","AST SpaceMobile","美国","自研 Block 2 可堆叠卫星结构","B","l6");
  S("leosat","paa","银河航天","中国","批量研制星载毫米波瓦式相控阵天线","B","l19");
  S("leosat","paa","MDA Space","加拿大","AURORA 宽带数字相控阵天线","A","l16");
  S("leosat","paa","意法半导体","瑞士","BiCMOS 芯片用于 Starlink 相控阵天线","A","l12");
  S("leosat","laser","SpaceX","美国","自研星间激光链路，另推迷你版对外供货","B","l36");
  S("leosat","laser","长光卫星","中国","完成 100Gbps 星间激光通信测试","A","l37");
  S("leosat","laser","极光星通","中国","完成在轨 400Gbps 星间激光试验","A","l39");
  S("leosat","laser","氦星光联","中国","批量交付星载激光通信终端","A","l38");
  S("leosat","ep","SpaceX","美国","自研氩工质霍尔推力器","C","l21");
  S("leosat","ep","Busek","美国","为 OneWeb 卫星供 BHT-350 霍尔推力器","B","l24");
  S("leosat","ep","赛峰","法国","1 至 5 千瓦级霍尔电推进","A","l22");
  S("leosat","ep","Exotrail","法国","50 瓦、150 瓦小功率霍尔电推进","A","l23");
  S("leosat","ep","Astra","美国","为 LeoStella 卫星供电推进发动机","A","l27");
  S("leosat","ep","易动宇航","中国","累计交付电推进系统超 200 套","B","l28");
  S("leosat","wing","Rocket Lab","美国","为 100 颗 OneWeb 卫星供太阳电池板","B","l29");
  S("leosat","wing","银河航天","中国","自研柔性太阳翼","B","l32");
  S("leosat","wing","乾照光电","中国","砷化镓太阳电池外延片，用于千帆星座等","B","l33");
  S("leosat","startracker","Sodern","法国","Auriga 星敏感器，最初为 OneWeb 而做","A","l41");
  S("leosat","startracker","Jena-Optronik","德国","ASTRO CL 星敏感器","A","l42");
  S("leosat","startracker","天银星际","中国","千帆星座卫星的恒星敏感器","B","l43");
  S("satpaa","board","TTM Technologies","美国","72 层以上、极低损耗材料的航天电路板","A","l17");
  S("satpaa","bfic","意法半导体","瑞士","BiCMOS 芯片，用于 Starlink 相控阵天线","A","l12");
  S("satpaa","bfic","Qorvo","美国","Ku 频段波束赋形芯片（用户终端）","A","l13");
  S("satpaa","bfic","Renesas","日本","Ku/Ka 频段波束赋形芯片（地面终端）","A","l14");
  S("satpaa","fem","国博电子","中国","高频高密度 T/R 组件","A","l18");
  S("satep","channel","Busek","美国","BHT-350、BHT-600 霍尔推力器","A","l25");
  S("satep","anode","SpaceX","美国","自研氩霍尔推力器","C","l21");
  S("satep","ppu","赛峰","法国","1 至 5 千瓦级霍尔电推进","A","l22");
  S("satep","ppu","Exotrail","法国","50 瓦、150 瓦霍尔电推进系统","A","l23");
  S("satwing","cell","AZUR SPACE","德国","三结砷化镓太阳电池","A","l31");
  S("satwing","cell","Rocket Lab（SolAero）","美国","空间级太阳电池与电池板","B","l30");
  S("satwing","cell","乾照光电","中国","砷化镓太阳电池外延片与电池","B","l35");
  S("satwing","substrate","银河航天","中国","柔性太阳翼","B","l32");
  T("2019","tech","Sodern 推出为 OneWeb 星座而做的标准化货架星敏感器。","l41");
  T("2021-11","tech","Renesas 发布 Ku/Ka 全频段双波束接收芯片 F61xx。","l14");
  T("2022-01","mfg","Rocket Lab 完成收购空间太阳电池厂商 SolAero。","l30");
  T("2023-03","tech","Starlink V2 Mini 亮相：氩霍尔推力器，更强的相控阵天线，E 频段回传。","l21");
  T("2023-07","tech","银河航天灵犀 03 星升空，我国首次在轨验证柔性太阳翼平板卫星和多星堆叠发射。","l11");
  T("2023-08","mfg","MDA 获选 Telesat Lightspeed 主承包商，合同含 198 颗卫星。","l44");
  T("2024-01","tech","长光卫星完成 100Gbps 星间激光通信测试。","l37");
  T("2025-02","deploy","长征八号甲以一箭 9 星发射卫星互联网低轨 02 组卫星。","l8");
  T("2025-02","mfg","MDA Space 与 Globalstar 签约，制造 50 多颗数字卫星。","l45");
  T("2025-03","mfg","空客选 Rocket Lab 为 100 颗新一代 OneWeb 卫星供太阳电池板。","l29");
  T("2025-03","tech","极光星通完成国内首次在轨星间 400Gbps 激光通信试验。","l39");
  T("2025-04","deploy","长征五号乙以一箭 10 星发射卫星互联网低轨 03 组卫星。","l9");
  T("2025-08","mfg","SpaceX 披露星链卫星制造节拍达到每周 70 颗。","l1");
  T("2026-01","mfg","Eutelsat 向空客增购 340 颗 OneWeb 卫星，2026 年底起交付。","l5");
  T("2026-11","deploy","长征八号甲发射卫星互联网低轨 30 组卫星。","l10");
  TOPICS.leosat={id:"leosat",name:"低轨通信卫星",en:"LEO broadband satellite",root:"leosat",main:{},tl:{"deploy": "星座与发射", "mfg": "量产与订单", "tech": "载荷与部件"},tlTitle:"从手工造星到流水线",tlSpan:"2019 年 – 2026 年 11 月",SRC,LEVELS,ORDER,TIMELINE};
})();
