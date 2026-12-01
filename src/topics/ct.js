/* 课题：CT 机。骨架在前，事实与供应商在后用 F()/S()/ST()/T() 逐条填入，每条引文都由程序回原文核对过。 */
(function(){
  const SRC={};
  const part=(id,name,en,qty,blurb,chain,take,drill)=>({id,name,en,qty,blurb,facts:[],chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup:[],rep:[],take,drill});
  const LEVELS={
   ct:{name:"医用 CT 机",en:"Medical CT Scanner",scale:"示意模型，通用造型，未按真实尺寸",view:[.55,.3,.8],
    intro:"掀开白色外罩，医用 CT 机露出一套高速旋转的精密大环。固定架托起大主轴承，旋转架带着球管、高压发生器、准直器、探测器和散热器绕着检查床飞转，靠背面滑环不停供电和传数据，由操作台汇总成像。把沉重部件高速甩着转还要严丝合缝，最考验整机设计功底。",
    stats:[],
    parts:[
     part("cover","外罩","Gantry Cover","1 套","罩在机架外面的白色前后壳，中间留出供床板进出的圆孔。它负责隔离内部高速转件并降噪，还要方便检修开合。难点在于大曲面成型防变形，并兼顾阻燃、隔音与耐反复擦拭。",["工程塑料板材、玻纤复合材料、隔音棉", "大件吸塑或模压成型、打磨喷涂、快拆装配", "医用 CT 机架整机总装与外观集成"],"外罩技术门槛在整机里偏低，本土模具和复材配套很成熟，但整机厂仍看重外观一致性与防漏噪工艺。"),
     part("rotor","旋转架","Rotating Gantry Frame","1 个","承载整机关键大件的铝合金大转盘，球管、探测器和高压箱都装在上面绕孔飞转。难点是高速旋转离心力巨大，转盘既要减重，又要刚度极高，防止形变让射线和探测器错位。",["高强铝合金铸坯、配重铅块、高强紧固件", "大型铸造、多轴精密铣削、整环动平衡", "医用 CT 机架旋转部总装集成"],"旋转架多由机加工厂按整机图纸定制，关键不在材料稀缺，而在大环精加工精度和整机高速动平衡调校。"),
     part("stator","固定架","Stationary Frame","1 套","撑起整台机架的金属底座与立框，用来托住主轴承和全部旋转件，有些机型还能带动机架小幅前后倾斜。难点是长期扛住高速旋转的振动与偏载，既要足够刚硬又要把共振压下来。",["结构钢板、高强铸铝或铸铁毛坯、减振垫", "焊接或铸造、去应力退火、基准面精加工", "医用 CT 机架底座与整机总装"],"固定架属于成熟重型结构件，加工能力供给充足，整机厂主要通过结构仿真和公差管控来压缩振动噪音。"),
     part("tube","X 射线球管","X-Ray Tube","1 只","装在转盘上方的射线源，通高压电后发出 X 射线。绝大部分电能都会变成废热，它也是整机最易损耗的大件。难点在于同时扛住极高电压、剧烈发热和高速旋转带来的巨大离心力。",["钨铼合金、钼与石墨、金属陶瓷、液态金属", "高温钎焊、高真空排气封接、高压老炼", "医用 CT 整机装配与售后维保替换"],"球管是整机单价最高且定期更换的消耗品，高端液态金属轴承球管长期由少数大厂主导，是售后利润重头。","cttube"),
     part("generator","高压发生器","High-Voltage Generator","1 套","装在转盘上的供电箱，把常规电变成平稳高压直流电喂给球管。难点是在狭小空间内输出大功率，电压波动要极小，还得在高速旋转和剧烈发热下保证高压不击穿。",["功率半导体模块、高频变压器、高压硅堆、绝缘油", "逆变电路设计、真空灌封绝缘、高压老化测试", "医用 CT 机架旋转部集成与球管配套"],"高压发生器决定球管能不能稳稳出力，能快速切换高低压的产品门槛高，整机厂常与专业电源厂深度配套。"),
     part("collimator","准直器","Collimator","1 套","装在球管出口的遮挡盒，靠内部可调的钨或铅叶片把射线束修剪成薄扇形，挡掉无用杂散射线。难点是在高离心力下，叶片仍要快速精准开合，不能卡顿也不能漏射线。",["高密度钨合金板、微型伺服电机、精密导轨", "叶片精密磨削、微距传动装配、射线束校准", "医用 CT 机架球管出口端总装"],"准直器直接关系成像清晰度与射线利用率，属于机电精密件，通常由整机厂自研设计再交专业机加厂配套。"),
     part("detector","探测器","Detector Array","1 组","与球管相对的弧形阵列，接住穿过人体的 X 射线并转成数字信号，相当于整机的眼睛。难点在于微弱信号转换要极灵敏，反应快还不拖影，而且整排模块的读数必须高度一致。",["稀土闪烁陶瓷、光电二极管芯片、钨片、读出芯片", "陶瓷精密切割、像素对准封装、模块标定拼装", "医用 CT 机架旋转部成像总装"],"探测器与球管并列整机价值最高的两大部件，上游闪烁材料与芯片门槛高，能全链自研的整机厂寥寥无几。","ctdet"),
     part("slipring","滑环","Slip Ring","1 套","装在转盘背面的大圆环，靠导电环与碳刷送电，靠无线链路传数据，让机架能无限连转而不缠线。难点是高速滑动时送电不能打火掉粉，同时还要稳定传出探测器的海量实时数据。",["铜合金环坯、银石墨碳刷、高频电路板、绝缘基板", "大环精密嵌装、表面电镀、高频天线调试", "医用 CT 机架旋转与固定部衔接处"],"滑环让螺旋连续扫描成为可能，大功率导电与高速非接触传输兼得不易，高端大直径滑环供应商十分集中。","ctslip"),
     part("bearing","主轴承","Main Gantry Bearing","1 套","夹在旋转架和固定架之间的大直径薄壁轴承圈，托着沉重的旋转盘平稳飞转。难点在于圆环又大又薄，加工和热处理极易变形，却要同时做到高转速、低噪音、长寿命和极小晃动。",["高纯净轴承钢锻环、精密滚子或钢球、保持架", "薄壁环感应淬火、精密磨削、游隙配对装配", "医用 CT 机架旋转与固定部支撑位"],"超大直径薄壁静音轴承门槛很高，近年本土轴承厂已在加速突破，但最高速机型仍非常看重长期稳定性。"),
     part("drive","驱动电机与皮带","Gantry Drive System","1 套","带动旋转架启动、稳速和刹停的动力系统，常见是伺服电机配同步皮带，高速机型则改用直驱电机环。难点在于转速必须极其均匀，启停迅猛且低噪，避免机械抖动拖累成像精度。",["稀土永磁体、硅钢片、高强同步带、驱动器", "电机绕线装配、直驱定转子集成、闭环调速标定", "医用 CT 机架旋转传动系统装配"],"皮带传动方案供应链成熟且成本低，而更高转速机型转向大直径直驱电机，对磁钢排布和控制算法要求更高。"),
     part("cooling","散热器","Gantry Cooling Unit","1 套","装在转盘上的油冷换热器和风扇，把球管流出的滚烫冷却油吹凉再循环回去，顺带给机架内部降温。难点是在狭小旋转空间里高效排走巨量废热，还要扛住离心力防漏油并压低风噪。",["铝合金翅片换热芯、油泵、耐高温油管、静音风扇", "真空钎焊换热器、油路密封装配、耐压泄漏测试", "医用 CT 旋转架球管冷却回路总装"],"散热效率直接限制机器连续扫描的节拍，工业热管理供应链成熟，但旋转工况下的长效防漏与降噪很见细节。"),
     part("table","检查床","Patient Table","1 台","由碳纤维床板和升降底座组成，平稳托住人并精准送进机架圆孔。难点是悬空伸出的床板既要结实少下弯，又要几乎不挡 X 射线，而且进床速度与定位精度必须和机架旋转严密同步。",["碳纤维预浸料、发泡芯材、滚珠丝杠、伺服电机", "复材热压成型、升降剪叉装配、运动同步标定", "医用 CT 整机扫描室配套安装"],"高端碳纤维床板要求低射线衰减与高刚度兼得，属于高附加值复材件，目前本土复材和传动配套已相当完备。"),
     part("console","操作台","Operator Console","1 套","控制室里的显示器、控制盒与重建主机，负责指挥整机扫描，并把海量原始数据快速算成清晰断层图像。难点是在极短时间内完成高强度并行计算，压低噪声并消除各类图像伪影。",["高灰阶医用显示器、算力加速卡、工控主机、控制盒", "硬件系统集成、重建算法开发、整机联调验证", "医用 CT 整机出厂配套与装机交付"],"操作台硬件多来自通用计算与显示产业，真正的差距藏在图像重建和去伪影软件里，是整机厂必争的软实力。")
    ]},
   cttube:{parent:"ct",name:"X 射线球管",en:"CT X-Ray Tube",scale:"示意模型，沿轴线拆开",view:[.55,.3,.8],
    intro:"拆开铅衬管套，里面是泡在冷却油里的金属陶瓷真空管壳。高压插座送进高电压，阴极发射电子撞向高速旋转的阳极靶盘钨铼靶面，激发出向下穿出射线窗的 X 射线。管壳外定子线圈隔空带动铜转子与轴承飞转，好把剧烈热量迅速摊开并带走。",
    stats:[],
    parts:[
     part("envelope","管壳","Vacuum Envelope","1 个","封装阴极和阳极的金属陶瓷圆筒，中段鼓起容纳靶盘，内部抽成极高真空让电子自由飞行。难点是金属和陶瓷热胀冷缩不同，封接处在反复冷热冲击和高压下绝不能漏气或打火。",["特种耐热合金、高纯氧化铝陶瓷、钎焊焊料", "陶瓷金属化、高温真空钎焊、超高真空排气", "CT 球管管芯装配与真空封接"],"中高端球管已普遍从玻璃壳升级为金属陶瓷壳，散热和抗热震强得多，但异种材料真空封接良率极难做高。"),
     part("cathode","阴极组件","Cathode Assembly","1 套","正对靶盘边缘的电子发射器，由炽热钨灯丝和聚焦杯组成，把电子拢成极细的束流打向靶面。难点是灯丝长期高温极易挥发烧断，而且聚焦杯的精细曲面直接决定焦点的大小和清晰度。",["耐高温掺杂钨丝、纯镍或特种合金、绝缘陶瓷柱", "灯丝精密绕制、聚焦杯微精加工、真空高温退火", "CT 球管真空管芯内部精密装配"],"灯丝烧断或焦点偏移是球管常见的报废原因，现在高端产品也在转向平片发射体，以换取更长寿命和更稳焦点。"),
     part("anode","阳极靶盘","Rotating Anode Disk","1 片","真空壳内高速旋转的大圆盘，常用钼合金做主体，背面钎焊厚石墨块来蓄热。难点在于它一边被电子束烤得通红，一边高速飞转，极易产生热裂纹或变形，动平衡还必须纹丝不乱。",["高温钼合金粉体、高纯等静压石墨、高温钎料", "粉末冶金烧结、钼与石墨真空钎焊、高温动平衡", "CT 球管旋转阳极转子组件总装"],"靶盘热容量直接决定一台机器能连扫多久不歇气，大直径复合靶盘的粉末冶金与石墨钎焊工艺一直是行业难点。"),
     part("track","钨铼靶面","Tungsten-Rhenium Focal Track","1 圈","覆在靶盘斜面的一圈亮色环带，电子束专门轰击这里产生 X 射线。难点在于瞬间局部热冲击极其猛烈，表面容易起皱龟裂让射线衰减，必须用钨铼合金并精细控晶粒来扛住热疲劳。",["高纯钨粉、稀贵金属铼粉、钼基体坯料", "粉末共压烧结、真空热压扩散结合、斜面精磨", "CT 球管阳极靶盘复合制造流程"],"靶面一受损，射线输出就会掉档，而金属铼全球产量稀少且价格昂贵，这圈薄环带把材料和工艺成本都推得很高。"),
     part("rotor_cu","转子","Copper Rotor Sleeve","1 个","连在靶盘后面的铜包金属套筒，被壳外磁场隔空带着转，从而驱动靶盘飞旋。难点是一边要高效吃进电磁推力，一边要把靶盘倒灌的高温挡住并辐射散掉，避免烫坏内部轴承。",["无氧高导铜、高导磁钢套、黑化辐射涂层材料", "双金属复合钎焊、精密车削、表面黑化涂层处理", "CT 球管旋转阳极轴系装配"],"铜转子看似简单，实则兼顾电磁驱动、动平衡和热辐射三重任务，表面黑化涂层工艺好坏直接影响散热效率。"),
     part("bearing","轴承","Anode Bearing","1 套","支起高速靶盘的真空轴承芯轴，中低端用固体润滑滚珠，高端改用刻满螺旋槽的液态金属轴承。难点是真空里不能加普通机油，必须在灼热高温下长期高速、静音、少磨损地运转。",["特种耐热合金钢、液态金属润滑剂、固体润滑镀层", "精密螺旋槽加工、表面防腐蚀处理、超洁净装配", "CT 球管旋转阳极传动轴系装配"],"液态金属轴承既静音又能靠液态金属直接导走热量，是区分高端与中低端球管的分水岭，加工与防腐蚀极难。"),
     part("stator","定子线圈","Stator Coil","1 套","套在管壳颈部外面的电磁线圈，通电后产生旋转磁场，隔着管壁把壳内铜转子带转起来。难点是隔着较大气隙发力，既要瞬间把沉重靶盘推到极高转速，又不能在油里过热烧绝缘。",["耐油漆包铜线、低损耗硅钢片、耐高温绝缘材料", "铁芯叠压、线圈精密绕制、真空浸漆耐油固化", "CT 球管管套内定子套组总装"],"定子线圈原理接近特种感应电机，制造门槛远低于管芯，但高耐压耐油绝缘和快速启停发热控制仍需定制匹配。"),
     part("housing","管套","Tube Housing","1 个","最外层的铅衬铝壳，靠安装耳把球管锁在转盘上。它既要兜住绝缘油，又要挡住四周杂散射线。难点是在严控重量下做到全封闭，长期冷热交替绝不能漏油，也绝不能有射线缝隙。",["压铸铝合金坯、高纯防护铅板、耐油密封圈", "铝壳精加工、铅衬贴合粘接、气密防漏检测", "CT 球管整管灌油与密封总装"],"管套制造门槛不高但安全要求极严，业内不少第三方维保机构会复用旧管套、只换内部管芯来摊低更换成本。"),
     part("oil","冷却油路","Oil Cooling Circuit","1 套","管套上的进出油口和波纹补偿器，引导绝缘油冲刷管壳，兼顾高压绝缘与散热。难点是油温剧烈变化会膨胀，全靠波纹囊吸压，而且油路里一旦进微小气泡就会引发高压击穿。",["特种变压器绝缘油、耐油弹性膜囊、快插金属接头", "高洁净真空脱气灌油、油路保压检漏装配", "CT 球管油冷循环系统及机架换热端"],"绝缘油和管路本身不算稀罕，但真空除气灌装工艺直接决定耐压余量，一个小气泡就可能毁掉整只昂贵球管。"),
     part("window","射线窗","X-Ray Window","1 片","嵌在管套下方的薄窗片，常用轻金属铍或薄铝制成，是 X 射线离开球管的唯一出口。难点在于既要尽量少吸收射线，又要足够结实且密封严密，不能在油压和高温下渗漏变形。",["高纯轻金属铍箔、特种铝合金薄片、耐油密封件", "薄片精密冲压加工、高可靠密封粘接或焊接", "CT 球管管套底部射线出射口装配"],"窗片虽小却关乎射线效率和防护安全，铍材料稀缺且加工粉尘有毒，环保与工艺管控让供应商圈子很小。"),
     part("hv_socket","高压插座","High-Voltage Receptacle","2 个","管套两端的锥形插座，用来接高压电缆，把极高直流电压送进管内。难点是锥面贴合不能留丝毫气隙，否则高压会沿界面爬电拉弧，轻则干扰成像，重则直接击穿烧毁整套接口。",["高绝缘环氧树脂、特种硅脂、精密铜合金插针", "真空浇注成型、锥面精密磨削、高压耐压检验", "CT 球管管套两端高压输入口总装"],"高压插座遵循国际通用的锥形接口标准，看似标准配件，实则对环氧无气泡浇注和耐电弧配方要求极高。")
    ]},
   ctdet:{parent:"ct",name:"探测器模块",en:"CT Detector Module",scale:"示意模型，分层拆开",view:[.55,.3,.8],
    intro:"弧形安装轨上密排着一串探测器模块，单个拆开像一座精密三明治。上方防散射栅先滤掉散射线，闪烁体与白色反射层把射线变微光，底下的光电二极管把光变电流，经陶瓷基板交给读出芯片和采集板数字化，并由支架与温控件稳住。",
    stats:[],
    parts:[
     part("grid","防散射栅","Anti-Scatter Grid","1 组","盖在模块最顶层的钨片格栅，只放行从球管直飞过来的射线，把撞偏乱飞的散射线全挡住。难点是钨极硬又发脆，做成薄片和二维格栅极难，每片角度还得精准瞄准球管焦点。",["高纯钨合金薄片、精密间隔片、金属增材钨粉", "超薄钨片切割或三维打印、高精度对准装配", "CT 探测器模块顶层射线入口装配"],"二维防散射栅能显著提升图像清晰度，但超薄钨片精密拼装良率低，近年业界开始用金属三维打印来破局。"),
     part("scint","闪烁体阵列","Scintillator Array","1 组","把 X 射线转成微弱可见光的特种稀土陶瓷，被切成密密麻麻的小方格对应每个像素。难点是材料必须极其纯净，发光效率高且射线一停立刻熄灭不拖影，同时切割崩边极难控制。",["高纯稀土氧化物粉体、微量发光掺杂剂", "高温高压烧结透明陶瓷、超精密划片切割", "CT 探测器模块光电转换层封装"],"稀土闪烁陶瓷是探测器里技术门槛最高的材料环节，配方与烧结工艺高度保密，长期由极少数巨头牢牢掌控。"),
     part("reflector","反射层","Reflector Matrix","1 组","填在闪烁体小格缝隙里的白色隔层，防止像素间串光变糊，并把漏光折返到底部。难点是隔层越薄越不浪费射线，但做得像纸一样薄还要致密不透光、灌填无气泡，工艺十分磨人。",["高白度钛白粉颜料、特种环氧树脂、光学填料", "微细沟槽真空灌注、固化研磨、光学反射检测", "CT 探测器闪烁体阵列像素隔离封装"],"反射层单看成本不高，却直接影响空间分辨率和射线利用率，把白色填料均匀灌进极细缝隙非常考验制程功底。"),
     part("photodiode","光电二极管阵列","Photodiode Array","1 片","紧贴闪烁体底部的深色硅片，表面排满感光像素格，负责把微弱可见光变成极小电流。难点在于暗电流和本底噪声必须压到极低，且每个像素都要和上方闪烁体格严丝合缝对齐。",["高阻高纯单晶硅片、光学透明胶、光刻耗材", "晶圆光刻扩散、背面通孔互连、精对准贴合", "CT 探测器模块光传感组件总装"],"医用光电二极管追求超大面积低暗电流，属于特色工艺晶圆，能稳定量产且一致性达标的代工与设计厂商不多。"),
     part("substrate","陶瓷基板","Ceramic Substrate","1 块","垫在硅片底下的高平整陶瓷板，布满精细焊盘，既要托稳脆薄硅片，又要将密密麻麻的微弱电流引到背面。难点在于极高平整度与防漏电，热膨胀还得贴近硅片，以免温变扯裂器件。",["氧化铝或氮化铝陶瓷粉、贵金属浆料、电镀耗材", "多层陶瓷共烧、精密激光钻孔、表面金属化研磨", "CT 探测器传感阵列与芯片互连封装"],"高密度共烧陶瓷基板是半导体封装的通用硬功夫，医用探测器对它的绝缘可靠性和微距布线要求尤其苛刻。"),
     part("asic","读出芯片","Readout ASIC","几颗","贴在基板背面的专用芯片，第一时间把光电二极管送来的微弱电流放大、积分并数字化。难点在于单颗要管海量通道，既要把功耗和发热压到极低，又不能让电路噪声淹没微弱信号。",["特种混合信号晶圆、封装载板、键合金丝或焊球", "低噪声模拟芯片设计、晶圆代工、高密度封装测试", "CT 探测器模块陶瓷基板背面贴装"],"把读出芯片贴近甚至与光电二极管合一，是压低噪声的主流演进方向，属于高门槛的专用低噪声模拟芯片领域。"),
     part("adc_board","数据采集板","Data Acquisition Board","1 块","带高速连接器的底层电路板，负责给前面芯片洁净供电，并把各通道数字信号打包发往滑环。难点是在机架强电磁干扰里高速传输零丢包，还得在狭小模块空间内控住发热量。",["多层高频电路板、可编程逻辑芯片、高速连接器", "高速布线设计、精密表面贴装、抗干扰测试标定", "CT 探测器模块电子学后端装配"],"采集板依托成熟的电子制造产业链即可生产，但抗电磁干扰设计与高速时钟同步直接决定整机出图稳不稳定。"),
     part("module_frame","模块支架","Module Frame","1 个","托住整套模块件的金属框，底部带精密定位销，插上弧轨就能精准落位。难点是高速旋转下离心力极大，支架必须刚硬不变形，同时还要支持单个模块坏了能独立快拆更换。",["航空级铝合金或钛合金坯料、高硬度定位销", "多轴精密数控加工、阳极氧化防腐蚀、精密检测", "CT 探测器模块化单元结构总装"],"模块化支架让昂贵的探测器坏一片就能换一片，不用整条报废，但对加工公差和互换一致性提出了严苛要求。"),
     part("cooling","温控件","Thermal Control Unit","1 套","由散热鳍片和加热片组成的恒温组件，把探测器温度死死稳在设定点。难点在于闪烁体与芯片极怕冷热变化，开机要快热、扫描要快散，温度稍有漂移就会让图像出现圈状瑕疵。",["铝合金散热鳍片、薄膜电加热片、温度传感器", "导热界面贴合、温控回路集成、恒温闭环标定", "CT 探测器模块热管理单元装配"],"温控件单件成本不高，却是保证画质不随扫描时长漂移的幕后功臣，也是衡量探测器工艺成熟度的重要细节。"),
     part("arc","弧形安装轨","Detector Arc Rail","1 条","装在转盘上的弧形金属轨道，密排着整排探测器模块，弧心精准对准球管焦点。难点是大跨度弧面的曲率与销孔定位极难做准，而且高速甩转和温度变化下绝不能弯曲错位。",["高刚度铝合金或特种铸件、低热膨胀金属材料", "大跨度弧面精密铣削、定位孔精镗、尺寸校准", "CT 探测器整条弧形阵列总装集成"],"弧形轨道决定整排模块能不能无缝拼成一张完整画布，大尺寸高精度加工与热变形控制直接体现整机厂底蕴。")
    ]},
   ctslip:{parent:"ct",name:"盘式滑环",en:"CT Disc Slip Ring",scale:"示意模型，沿轴线拆开",view:[.55,.3,.8],
    intro:"拆开夹在机架动静两部分之间的盘式滑环，宛如一张能过电又能传数据的巨型唱片。绝缘转子盘上嵌着电力环道、信号环道、发射天线带和角度编码器；对面定子支架托着刷架与碳刷滑动送电，再由非接触数据链路隔空接走海量影像数据。",
    stats:[],
    parts:[
     part("ring_power","电力环道","Power Conductive Rings","几圈","嵌在转子盘上的几圈较宽铜色导电环，负责把整机大功率电能持续送进旋转部分。难点是载流大还不能过热，环面必须平整光滑且高度耐磨，长期高速摩擦绝不能起槽打火。",["高导电无氧铜或铜合金环坯、耐磨镀层材料", "大环精密轧制或车削、绝缘嵌装、环面精磨抛光", "CT 盘式滑环转子导电盘总装"],"电力环道直接决定滑环的检修周期，大直径铜环做到端面极平且耐磨不氧化，靠的是长期积累的冶金与加工工艺。"),
     part("ring_signal","信号环道","Signal Conductive Rings","几圈","电力环旁几圈细窄的镀金同心环，用来传递控制指令和状态监测信号。难点在于信号微弱极怕接触不良，镀金层既要耐磨防氧化，又要与大电流电力环做好隔离，防止电磁串扰。",["铜合金细环基材、高纯电镀金盐、镍底层材料", "精密镶嵌加工、表面硬金电镀、接触电阻检测", "CT 盘式滑环转子信号通道总装"],"信号环虽不像电力环那样扛大功率，但一旦磨损氧化造成控制丢讯就会触发停机，硬金镀层工艺是耐用的关键。"),
     part("brush","碳刷","Carbon Brushes","几十块","靠压簧顶在环面上滑动的导电小块，常用银石墨制成，像受电弓一样在飞转环道上持续取电。难点是要压得稳不打火，还得极度耐磨少掉导电粉尘，避免积灰造成环间短路。",["高纯银粉、鳞片石墨、精密弹性压簧、编织铜辫", "粉末压制烧结、引线压接、滑动摩耗寿命测试", "CT 滑环刷架装夹与定期售后替换"],"碳刷是滑环里最主要的定期损耗件，银石墨配比决定导电、磨损和产尘的平衡，高端专用配方被少数材料厂握紧。"),
     part("brush_block","刷架","Brush Block","若干组","装在定子上的刷握座，带接线端子和滑槽，把成组碳刷精准压在各条环道上。难点是碳刷不断磨短时仍要维持稳定压力不卡死，还得扛住振动绝缘可靠，并方便维保快速更换。",["阻燃高绝缘工程塑料、黄铜接线端子、恒力弹簧", "精密注塑成型、金属端子铆装、压紧力校准", "CT 滑环定子固定侧总装集成"],"刷架属于精密机电结构件，制造难度适中，但与碳刷的摩擦匹配和防积尘设计直接关系设备日常维保的工作量。"),
     part("contactless","非接触数据链路","Contactless Data Link","1 套","隔着极窄空气隙接收探测器海量数据的非接触模块，彻底告别碳刷磨损与接触杂音。难点是图像数据洪流极大，在机架强电磁干扰和转盘轻微晃动下，收发仍必须极快且几乎零误码。",["高速射频或光通信芯片、高频低损板材、屏蔽罩", "高频收发电路贴装、近场耦合调试、高速误码测试", "CT 滑环高速影像数据回传通道"],"排数越高的机型数据量越大，非接触电容耦合或光传输已成为中高端滑环标配，也是拉开滑环代差的分水岭。"),
     part("antenna","发射天线带","Transmitting Antenna Strip","1 圈","沿转子盘绕满一周的窄条高频电路带，作为旋转侧发射天线，把影像数据均匀耦合给固定接收头。难点是长环带各处电气特性必须高度一致，接头稍有不平就会引发信号反射出错。",["聚四氟乙烯等高频基材、超薄压延铜箔、特种粘胶", "长尺寸高频电路蚀刻、阻抗精密控制、整圈贴合", "CT 滑环非接触数据发射端总装"],"把高频传输线做成大直径整圈带并在旋转中稳住阻抗，需要深厚的微波工程积累，普通电路板厂很难做稳。"),
     part("stator_frame","定子支架","Slip Ring Stator Frame","1 个","固定在静止侧的环形金属架，用来托稳刷架、接收头和编码器读数头，与转子盘保持精确间距。难点是大环架既要抗振不变形以稳住微小气隙，又要方便布线和工程师拆检碳刷。",["高刚度铝合金型材或铸件、防振紧固件、线束夹", "大环数控精加工、安装基准面磨削、防腐蚀处理", "CT 滑环固定侧机械结构总装"],"定子支架的加工门槛相对透明，真正见功底的是整体公差链控制，确保气隙和刷压在整机装配后依然丝毫不差。"),
     part("rotor_frame","转子盘","Slip Ring Rotor Disc","1 个","高强绝缘材料制成的大圆盘，正面嵌满电力环、信号环、天线带和码道，随旋转架一起飞转。难点是超大尺寸盘面必须极平且耐高压不击穿，在长期发热和离心力下也不能翘曲。",["环氧玻璃布层压板、特种绝缘树脂、预埋金属件", "大盘模压成型、同心环槽精铣、端面跳动研磨", "CT 盘式滑环旋转侧载体总装"],"转子盘把电绝缘与大环机械精度拧在一起，端面稍有波浪起伏就会让碳刷跳动和气隙变化，拉垮整套滑环寿命。"),
     part("encoder","角度编码器","Rotary Angle Encoder","1 套","由转盘上一圈精密码道和固定读数头组成，实时告诉电脑机架此刻转到了什么角度。难点是高速旋转下必须瞬间分辨极微小的转角变化，一旦读数滞后或出错，断层图像就会发虚错位。",["高精度光栅尺带或磁栅带、光电读数芯片、信号板", "大直径码带精密刻画贴合、读数头对准与误差标定", "CT 滑环转角同步测控单元总装"],"大直径高分辨环形编码器多由精密光栅与传感厂商提供，它像整机的节拍器，直接决定高速扫描的图像对准精度。")
    ]}
  };
  const ORDER=["ct", "cttube", "ctdet", "ctslip"];
  const TIMELINE=[];
  const P=(lv,id)=>{const p=LEVELS[lv].parts.find(x=>x.id===id); if(!p) throw new Error('no part '+lv+'/'+id); return p;};
  const add=(id,t,p,d,u,k,sum)=>{SRC[id]={t,p,d,u,k,sum};};
  const F=(lv,id,text,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.facts.push([text,src]);};
  const S=(lv,id,co,region,role,conf,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.sup.push([co,region,role,conf,a]);};
  const ST=(lv,val,label,src)=>{if(!SRC[src])throw new Error('no src '+src); LEVELS[lv].stats.push([val,label,src]);};
  const T=(date,lv,text,src)=>{if(!SRC[src])throw new Error('no src '+src); TIMELINE.push([date,lv,text,src]);};

  add("c1","西门子医疗：NAEOTOM Alpha 获 FDA 批准","Siemens Healthineers","2021-10-01","https://www.siemens-healthineers.com/en-us/press-room/press-releases/fdaclearacenaeotomalpa","官方","全球首台光子计数 CT 获 FDA 批准。");
  add("c2","西门子医疗：NAEOTOM Alpha 家族扩展","Siemens Healthineers","2025-03-10","https://www.siemens-healthineers.com/en-us/press-room/press-releases/naeotom-family-fda-clearance","官方","自 2021 年以来全球已有超过 100 万名患者在该系统上接受扫描。");
  add("c3","西门子医疗：Alpha.Pro 与 Alpha.Prime","Siemens Healthineers","2025-03-10","https://www.siemens-healthineers.com/en-us/press-room/press-releases/naeotom-family-fda-clearance","官方","新增第二款双源机型和全球首款单源光子计数 CT。");
  add("c4","西门子医疗：FAST 3D Camera","Siemens Healthineers","2017-11-27","https://www.siemens-healthineers.com/nl-be/press-room/press-releases/pr2017110086hcen.html","官方","高端机型配备 FAST 3D Camera，自动保证患者摆位精确一致。");
  add("c5","ICE：GE HealthCare Photonova Spectra","ICE Magazine","2026-07-01","https://theicecommunity.com/ge-healthcare-photonova-spectra/","媒体","新一代光子计数 CT 系统，近期获 FDA 510(k) 许可，提供多种配置。");
  add("c6","Applied Radiology：GE Revolution Apex 平台","Applied Radiology","2021-11-29","https://www.appliedradiology.com/news/ge-healthcare-unveils-future-facing-imaging-solutions","媒体","探测器覆盖可现场从 40 mm 升级到 80 mm 或 160 mm，无需更换机架。");
  add("c7","Applied Radiology：Revolution Apex 转速","Applied Radiology","2021-11-29","https://www.appliedradiology.com/news/ge-healthcare-unveils-future-facing-imaging-solutions","媒体","高转速配合 19.5 毫秒有效时间分辨率，可冻结心脏运动。");
  add("c8","飞利浦 Spectral CT 7500","Philips","2021-05-19","https://www.philips.com/a-w/about/news/archive/standard/news/press/2021/20210519-philips-introduces-the-new-spectral-computed-tomography-7500-system-providing-spectral-information-for-every-patient-and-every-scan.html","官方","单次扫描得到能谱结果，不需要专门协议。");
  add("c9","飞利浦 Spectral CT 7500 RT 获 FDA 许可","Philips","2024-11-12","https://www.philips.com/a-w/about/news/archive/standard/news/press/2024/philips-spectral-ct-7500-rt-worlds-first-spectral-4dct-respiratory-gated-imaging-receives-fda-510k-clearance.html","官方","全球首款呼吸门控 4DCT 能谱成像系统获 FDA 510(k) 许可。");
  add("c10","飞利浦 CT 5300","Philips","2024-02-29","https://www.philips.com/a-w/about/news/archive/standard/news/press/2024/bringing-confident-diagnosis-to-more-patients-at-low-cost-philips-launches-new-ai-enabled-ct-5300-at-ecr2024.html","官方","新系统面向日益增多的复杂心脏病例，提供更准确可靠的影像。");
  add("c11","佳能医疗 Aquilion ONE / INSIGHT Edition 160","Canon Medical Systems","2025-09-09","https://eu.medical.canon/news/pressrelease/2025/2025-09-09/","官方","新机型在斯德哥尔摩 Röntgenveckan 2025 首次亮相。");
  add("c12","佳能医疗：日本首台国产光子计数 CT 装机","Canon Medical Systems","2022-11-07","https://in.medical.canon/news/pressrelease/2022/2022-11-07/","官方","日本首台国产光子计数探测器 CT 装机于国立癌症研究中心。");
  add("c13","联影医疗 2025 年年度报告（CT 产品线）","联影医疗（2025年年度报告）","2026-04-29","https://money.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=688271&id=12249293","官方","公司先后推出 16 排至 320 排 CT，包括国产首款光子计数能谱 CT。");
  add("c14","上海国资委：联影光子计数能谱 CT","上海市国有资产监督管理委员会","2025-08-29","https://www.gzw.sh.gov.cn/shgzw_zxzx_gqdt/20250829/30b6c69434f144f6a3887987cb17380b.html","官方","超高分辨率成像时探测器像素面积减小到原来的 1/9。");
  add("c15","中国科技网：东软 NeuViz P10 获批","中国科技网","2025-08-26","https://www.stdaily.com/web/gdxw/2025-08/26/content_390726.html","媒体","NeuViz P10 碲锌镉光子计数 CT 获 NMPA 批准上市。");
  add("c16","新华网：东软发布 NeuViz P10","新华网","2025-04-14","http://www.news.cn/digital/20250414/91b89deb90ce41d288f994889fdb135d/c.html","媒体","空间分辨率提升至 46.5 lp/cm，辐射剂量降低 50% 以上。");
  add("c17","赛诺威盛：核心部件","赛诺威盛","2017-05","https://www.sinovision-tech.com/newsdetail.htm?id=1901250001","官方","已有 CT 探测器自主知识产权，球管和高压发生器为自主设计。");
  add("c18","Varex 与东芝医疗续签供货协议","Varex Imaging","2017-03-22","https://www.vareximaging.com/news/customer-partnerships-toshiba-medical-systems/","官方","续签三年期协议，供应医学影像部件。");
  add("c19","Varex：AEG 球管技术","Varex Imaging","2026-11-16","https://www.vareximaging.com/aeg-computed-tomography-tubes/","官方","AEG 技术推动 CT 走向宽体探测器和高速机架。");
  add("c20","Dunlee：CoolGlide 液态金属轴承球管","Dunlee","2020-03-19","https://www.dunlee.com/en/about-us/news/news25","官方","CT4000/6000/8000 球管采用液态金属轴承，提高可靠性和寿命。");
  add("c21","Dunlee：DA200P40+LMB 替换球管获 FDA 许可","PR Newswire (Dunlee)","2020-10-26","https://www.prnewswire.com/news-releases/dunlees-liquid-metal-bearing-ct-replacement-tube-for-revolution-evo-and-optima-660-scanners-receives-fda-clearance-301159026.html","官方","替换球管获 FDA 许可，2020 年底前开始交付。");
  add("c22","Diagnostic Imaging：SOMATOM Force","Diagnostic Imaging","2014-04-23","https://www.diagnosticimaging.com/view/fda-approves-somatom-force-ct-system-siemens","媒体","系统含两套球管和探测器，Vectron 球管功率储备支持低剂量快速扫描。");
  add("c23","佳能电子管：LM-CT 球管","Canon Electron Tubes & Devices","2025-02-19","https://etd.canon/en/product/category/xray/ct.html","官方","紧凑型超高散热球管，采用流体动压轴承和全金属钨钼高热容阳极。");
  add("c24","IAE：RTM90 旋转阳极 X 射线管","IAE","2016-06","https://www.iae.it/product-details/rtm90/","官方","阳极与转子上的高发射率氧化涂层提高阳极散热速率。");
  add("c25","昆山医源：高热容量 CT 球管","上海创瑞投资管理有限公司","2024-09-02","http://scivc.com/3g/show.asp?m=1&d=3105","媒体","获批“高热容量 CT 球管重点实验室”与产业化创新联合体。");
  add("c26","中国食品药品网：国产 CT 球管","中国食品药品网","2021-06-23","https://m.cnpharm.com/c/2021-06-23/794258.shtml","媒体","联影 UHCT0550 球管获批，成为国内第二家具备该研发销售能力的企业。");
  add("c27","中国食品药品网：瑞能医疗 RH406","中国食品药品网","2021-06-23","https://m.cnpharm.com/c/2021-06-23/794258.shtml","媒体","RH406 可替换飞利浦、东软医疗等主要厂商的 CT 球管。");
  add("c28","雷达财经：智束科技融资","搜狐网（雷达财经）","2026-10-21","https://www.sohu.com/a/1090546217_477212","媒体","资金用于扩建液态金属轴承 CT 球管自动化产线等。");
  add("c29","奕瑞科技 2025 年年度报告（CT 球管）","奕瑞科技（2025年年度报告）","2026-03-31","https://money.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=688301&id=12048133","官方","液态金属轴承，阳极热容量 4.0 MHU，最高管电压 140 kV，可耐受 24g 离心加速度。");
  add("c30","财联社：奕瑞科技 2026 年半年报","财联社","2026-08-14","https://www.cls.cn/detail/2453887","媒体","启动光子计数 CT 球管前期开发。");
  add("c31","RAD Magazine：Gemstone 探测器","RAD Magazine","2009-04-29","https://www.radmagazine.com/ct-has-garnet-gemstone-detector/","媒体","石榴石宝石探测器是 20 年来首个新的 CT 探测器技术。");
  add("c32","ICE：Photonova Spectra 探测器","ICE Magazine","2026-07-01","https://theicecommunity.com/ge-healthcare-photonova-spectra/","媒体","8 能区能量分辨，支持区分碘、钙、脂肪等物质。");
  add("c33","西门子医疗：光子计数探测器","Siemens Healthineers","2021-10-01","https://www.siemens-healthineers.com/en-us/press-room/press-releases/fdaclearacenaeotomalpa","官方","有效探测层为碲化镉（CdTe）晶体。");
  add("c34","佳能收购 Redlen","Canon Inc.","2021-09-09","https://global.canon/en/news/2021/20210909.html","官方","Redlen 掌握用于诊断影像的碲锌镉（CZT）半导体探测器模组技术。");
  add("c35","Kromek 与 Analogic 合作","Kromek Group","2023-04-19","https://www.kromek.com/news/kromek-and-analogic-announce-collaboration-agreement-to-develop-next-generation-computed-tomography-ct-detector-technology/","官方","共同开发用于光子计数 CT 的下一代 CZT 探测器方案。");
  add("c36","西门子医疗与 Kromek 签技术许可","Siemens Healthineers","2025-01-30","https://www.siemens-healthineers.com/en-us/press-room/press-releases/czt-technology-licensing-agreement","官方","协议便于评估自产 CZT 探测器。");
  add("c37","DECTRIS EIGER2","DECTRIS","2019-07-09","https://www.dectris.com/en/blog/latest-news-3/first-results-with-eiger2-x-cdte-1618","官方","EIGER2 系列兼容 CdTe 传感器，可高效吸收 20 keV 以上 X 射线。");
  add("c38","Detection Technology：光电二极管阵列","Detection Technology","2022-01-26","https://www.deetee.com/medical-x-ray-imaging/computed-tomography/","官方","采用自有 FSI、BSI 和 TSV 光电二极管工艺。");
  add("c39","OuluHealth：Detection Technology 一体化探测器系统","OuluHealth","2024-12-12","https://ouluhealth.fi/detection-technology-introduces-revolutionary-all-in-one-ct-detector-system/","媒体","数据速率达每秒数十 Gb，覆盖更宽、单视图时间更短。");
  add("c40","奕瑞科技 2025 年年度报告（GOS）","奕瑞科技（2025年年度报告）","2026-03-31","https://money.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=688301&id=12048133","官方","GOS 陶瓷是积分式 CT 探测器的核心光电转换材料。");
  add("c41","奕瑞科技 2025 年年度报告（产品）","奕瑞科技（2025年年度报告）","2026-03-31","https://money.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=688301&id=12048133","官方","量产的探测器包括平板、线阵和 CT 探测器。");
  add("c42","财联社：奕瑞科技市场占有率","财联社","2026-08-14","https://www.cls.cn/detail/2453887","媒体","数字化 X 线探测器全球占有率由 16.46% 升至 19.83%。");
  add("c43","联影医疗 2025 年年度报告（探测器）","联影医疗（2025年年度报告）","2026-04-29","https://money.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=688271&id=12249293","官方","自研时空探测器已用于 CT 系列，最薄层厚 0.5 mm。");
  add("c44","Moog：CT 滑环","Moog","2019-06-07","https://www.moog.com/news/blog/Industrial/key-slip-ring-technology-behind-medical-ct-systems.html","官方","CT 的球管与探测器绕患者以每分钟 120 至 280 转旋转。");
  add("c45","Moog：滑环数据传输","Moog","2019-06-07","https://www.moog.com/markets/medical-oem/ct-scan-slip-rings.html","官方","多排机型数据速率不断提高，需要新的旋转接口数据传输方式。");
  add("c46","GAT：ROTOCT 滑环","Moog GAT","2022-12-05","https://www.gat-mbh.de/en/products/slip-rings/rotoct/","官方","ROTOCT 滑环专为 CT 开发，满足高精度和无故障运行要求。");
  add("c47","杭州全盛机电：国产 CT 滑环项目","杭州全盛机电科技有限公司","2024-05-28","https://www.hzqs.com/companynews/888.html","官方","项目研制 CT 滑环样机 3 套，申请发明专利 5 项。");
  add("c48","中航光电 2026 年半年度报告","中航光电（2026年半年度报告）","2026-08-27","https://money.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=002179&id=12553581","官方","为医疗设备信号传输、图像采集和供电提供光电一体化互连方案。");
  add("c49","OuluHealth：减少滑环接触环","OuluHealth","2024-12-12","https://ouluhealth.fi/detection-technology-introduces-revolutionary-all-in-one-ct-detector-system/","媒体","一体化探测器系统减少滑环接口所需的接触环，降低成本、提高可靠性。");
  add("c50","联影医疗 2025 年年度报告（核心部件）","联影医疗（2025年年度报告）","2026-04-29","https://money.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=688271&id=12249293","官方","掌握 CT 探测器、球管、高压发生器和高速旋转机架的研发和生产能力。");
  add("c51","财联社：奕瑞科技高压发生器","财联社","2026-08-14","https://www.cls.cn/detail/2453887","媒体","64 排及以下 CT 高压发生器已量产交付，能谱 CT 高压发生器试产交付。");
  add("c52","R.A. Rodriguez：Kaydon 机架轴承","R.A. Rodriguez (UK)","2025-02-24","https://www.rarodriguez.co.uk/blog/kaydon-bearing-solutions-for-demanding-medical-industry-applications/","媒体","针对医疗机架转速提高，Kaydon 提供低摩擦、低噪音的高速轴承。");
  add("c53","FDA 510(k) 数据库：NAEOTOM Alpha","U.S. Food and Drug Administration (FDA)","2021-09-30","https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfpmn/pmn.cfm?ID=K211591","官方","NAEOTOM Alpha 的 510(k) 记录。");
  add("c54","FDA 510(k) 数据库：Photonova Spectra","U.S. Food and Drug Administration (FDA)","2026-03-20","https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfpmn/pmn.cfm?ID=K253520","官方","Photonova Spectra 与 Photonova Spectra Select 的 510(k) 记录。");
  add("c55","辽宁省卫健委：大型医用设备配置目录调整","辽宁省卫生健康委员会","2023-03-21","https://wsjk.ln.gov.cn/wsjk/index/syxwxx/zcjd/2023032114051244325/index.shtml","官方","64 排及以上 CT 调出配置许可管理品目。");
  add("c56","淄博市卫健委：“十四五”大型医用设备配置规划","淄博市卫生健康委员会","2023-07-10","https://ws.zibo.gov.cn/art/2023/7/10/art_812_2720087.html","官方","全国规划配置大型医用设备 3,645 台，其中甲类 117 台、乙类 3,528 台。");
  add("c57","健康界：福建省 CT、MR 集采","健康界","2025-03-25","https://www.cn-healthcare.com/articlewm/20250325/wap-content-1647383.html","媒体","共采购 25 台 CT、67 台 MR，总预算 8.97 亿元。");
  ST("ct","100 万+","西门子医疗 NAEOTOM Alpha 自 2021 年起扫描的患者（自述）","c2");
  ST("ct","120–280 转/分","CT 机架的典型旋转速度（Moog）","c44");
  ST("ct","3,645 台","“十四五”全国规划配置的大型医用设备，甲类加乙类合计，不只是 CT","c56");
  ST("ct","8.97 亿元","福建省 2024 年 CT、MR 集采招标总预算（25 台 CT、67 台 MR）","c57");
  ST("cttube","4.0 MHU","奕瑞液态金属轴承球管阳极热容量（年报自述）","c29");
  ST("cttube","140 kV","奕瑞 CT 球管最高管电压（年报自述）","c29");
  ST("cttube","24g","奕瑞 CT 球管可耐受的离心加速度（年报自述）","c29");
  ST("ctdet","19.83%","奕瑞数字化 X 线平板探测器 2024 年全球占有率（财联社）","c42");
  ST("ctdet","8 能区","GE 医疗 Photonova Spectra 探测器的能量分辨（媒体）","c32");
  ST("ctdet","0.5 mm","联影自研时空探测器最薄层厚（年报自述）","c43");
  ST("ctdet","1/9","联影光子计数 CT 超高分辨率模式下的像素面积，相对常规模式","c14");
  F("ct","detector","西门子医疗的 NAEOTOM Alpha 是全球首台获 FDA 批准的光子计数 CT。","c1");
  F("ct","detector","自 2021 年以来，NAEOTOM Alpha 一直是唯一可用于临床的商用光子计数 CT，全球扫描患者超过 100 万。","c2");
  F("ct","detector","西门子医疗新增 Alpha.Pro 双源机型和全球首款单源光子计数 CT Alpha.Prime。","c3");
  F("ct","detector","GE HealthCare 的光子计数 CT Photonova Spectra 获 FDA 510(k) 许可，提供多种配置。","c5");
  F("ct","detector","GE 的 Revolution Apex 平台可现场把探测器覆盖从 40 mm 升级到 80 mm 或 160 mm，不用更换机架。","c6");
  F("ct","detector","飞利浦 Spectral CT 7500 一次常规扫描即可得到能谱结果，不需要专门协议。","c8");
  F("ct","detector","佳能医疗在日本国立癌症研究中心装机日本首台国产光子计数探测器 CT。","c12");
  F("ct","detector","联影医疗已推出 16 排至 320 排 CT，包括国产首款光子计数能谱 CT uCT Ultima。","c13");
  F("ct","detector","东软医疗的 NeuViz P10 碲锌镉光子计数 CT 获 NMPA 批准上市。","c15");
  F("ct","detector","东软称 NeuViz P10 空间分辨率提升至 46.5 lp/cm，辐射剂量降低 50% 以上。","c16");
  F("ct","rotor","Revolution Apex 的高转速配合 19.5 毫秒有效时间分辨率，可以冻结心脏运动。","c7");
  F("ct","rotor","CT 扫描时球管和探测器阵列绕患者旋转，转速为每分钟 120 至 280 转。","c44");
  F("ct","rotor","联影医疗称已掌握 CT 探测器、球管、高压发生器和高速旋转机架的研发与生产能力。","c50");
  F("ct","bearing","针对医疗机架转速提高，SKF 旗下 Kaydon 提供低摩擦、低噪音的高速薄壁轴承。","c52");
  F("ct","generator","奕瑞科技适用于 64 排及以下 CT 的高压发生器已量产交付，能谱 CT 高压发生器进入试产交付。","c51");
  F("ct","generator","赛诺威盛已有 CT 探测器自主知识产权，球管和高压发生器为自主设计。","c17");
  F("ct","table","西门子医疗高端 CT 配备 FAST 3D Camera，自动保证患者摆位精确一致。","c4");
  F("ct","console","飞利浦 CT 5300 面向日益增多的复杂心脏病例，提供更准确可靠的影像。","c10");
  F("ct","cover","佳能医疗的 Aquilion ONE / INSIGHT Edition 160 在斯德哥尔摩 Röntgenveckan 2025 首次亮相。","c11");
  F("ct","console","飞利浦 Spectral CT 7500 RT 是全球首款呼吸门控 4DCT 能谱成像系统，获 FDA 510(k) 许可。","c9");
  F("ct","cover","中国 2023 年版大型医用设备配置目录把 64 排及以上 CT 调出配置许可管理品目。","c55");
  F("ct","cover","“十四五”期间全国规划配置大型医用设备 3,645 台，其中甲类 117 台、乙类 3,528 台。","c56");
  F("ct","cover","福建省 2024 年 CT、MR 集采共采购 25 台 CT、67 台 MR，总预算 8.97 亿元。","c57");
  F("cttube","bearing","Dunlee 的 CT4000、CT6000、CT8000 球管采用 CoolGlide 液态金属轴承，提高可靠性和寿命。","c20");
  F("cttube","bearing","Dunlee 的 DA200P40+LMB 替换球管获 FDA 许可，2020 年底前开始交付。","c21");
  F("cttube","bearing","佳能电子管的 LM-CT 球管用流体动压轴承，阳极为全金属钨钼高热容结构。","c23");
  F("cttube","bearing","智束科技新融资将用于扩建液态金属轴承 CT 球管自动化产线。","c28");
  F("cttube","anode","奕瑞科技的 CT 球管采用液态金属轴承，阳极热容量 4.0 MHU，最高管电压 140 kV，可耐受 24g 离心加速度。","c29");
  F("cttube","anode","IAE 的 RTM90 在阳极和转子上加高发射率氧化涂层，提高阳极散热速率。","c24");
  F("cttube","anode","昆山医源获批“高热容量 CT 球管重点实验室”和国产高热容量 CT 球管产业化创新联合体。","c25");
  F("cttube","housing","Varex 的 AEG 技术推动 CT 走向宽体探测器阵列和高速机架。","c19");
  F("cttube","housing","Varex 与东芝医疗续签三年期协议，供应医学影像部件。","c18");
  F("cttube","housing","西门子医疗 SOMATOM Force 有两套球管和探测器，Vectron 球管的功率储备支持低剂量快速扫描。","c22");
  F("cttube","housing","联影医疗的 UHCT0550 球管获批，成为国内第二家具备 CT 球管研发销售能力的企业。","c26");
  F("cttube","housing","瑞能医疗 2019 年 12 月推出 RH406，可替换飞利浦、东软医疗等厂商的 CT 球管。","c27");
  F("cttube","cathode","奕瑞科技已启动光子计数 CT 球管前期开发。","c30");
  F("ctdet","scint","GE 的 Gemstone 探测器用石榴石宝石材料，被称为 20 年来首个新的 CT 探测器技术。","c31");
  F("ctdet","scint","奕瑞科技称 GOS 陶瓷是积分式 CT 探测器的核心光电转换材料。","c40");
  F("ctdet","scint","西门子医疗光子计数探测器的有效探测层是碲化镉（CdTe）晶体。","c33");
  F("ctdet","scint","佳能收购的 Redlen 掌握用于诊断影像的碲锌镉（CZT）半导体探测器模组技术。","c34");
  F("ctdet","scint","Kromek 与 Analogic 合作开发光子计数 CT 用下一代 CZT 探测器。","c35");
  F("ctdet","scint","西门子医疗与 Kromek 签技术许可，评估自产 CZT 探测器。","c36");
  F("ctdet","scint","DECTRIS 的 EIGER2 兼容 CdTe 传感器，可高效吸收 20 keV 以上的 X 射线。","c37");
  F("ctdet","photodiode","Detection Technology 的光电二极管阵列采用自有 FSI、BSI 和 TSV 工艺。","c38");
  F("ctdet","asic","Photonova Spectra 的探测器有 8 个能区，可区分碘、钙、脂肪等物质。","c32");
  F("ctdet","asic","联影光子计数 CT 在超高分辨率模式下，探测器像素面积减小到原来的 1/9。","c14");
  F("ctdet","adc_board","Detection Technology 一体化 CT 探测器系统的数据速率达每秒数十 Gb。","c39");
  F("ctdet","module_frame","奕瑞科技量产的探测器包括平板、线阵和 CT 探测器。","c41");
  F("ctdet","module_frame","奕瑞科技数字化 X 线探测器全球占有率从 2021 年的 16.46% 升至 2024 年的 19.83%。","c42");
  F("ctdet","arc","联影自研时空探测器已用于其 CT 系列，最薄层厚 0.5 mm。","c43");
  F("ctslip","contactless","Moog 指出，多排 CT 数据速率不断提高，旋转接口需要新的数据传输方式。","c45");
  F("ctslip","ring_power","GAT 的 ROTOCT 滑环专为 CT 开发，满足高精度和无故障运行要求。","c46");
  F("ctslip","ring_signal","Detection Technology 的一体化探测器系统减少滑环接口所需的接触环，降低成本、提高可靠性。","c49");
  F("ctslip","rotor_frame","杭州全盛机电等单位研制国产 CT 滑环样机 3 套，申请发明专利 5 项。","c47");
  F("ctslip","antenna","中航光电为医疗设备的信号传输、图像采集和供电提供光电一体化互连方案。","c48");
  S("ct","detector","西门子医疗","德国","光子计数 CT 整机","A","c1");
  S("ct","detector","GE HealthCare","美国","光子计数与宽体 CT 整机","B","c5");
  S("ct","detector","飞利浦","荷兰","探测器能谱 CT 整机","A","c8");
  S("ct","detector","佳能医疗","日本","CT 整机，含光子计数 CT","A","c12");
  S("ct","detector","联影医疗","中国","16 至 320 排 CT 整机与核心部件","A","c13");
  S("ct","detector","东软医疗","中国","光子计数 CT 整机","B","c15");
  S("ct","generator","奕瑞科技","中国","CT 高压发生器","B","c51");
  S("ct","generator","赛诺威盛","中国","CT 整机，探测器自研","A","c17");
  S("ct","bearing","Kaydon（SKF 旗下）","美国","医疗机架高速薄壁轴承","B","c52");
  S("cttube","bearing","Dunlee（飞利浦旗下）","美国","CT 球管与替换球管","A","c20");
  S("cttube","bearing","佳能电子管","日本","液态金属轴承 CT 球管","A","c23");
  S("cttube","bearing","智束科技","中国","液态金属轴承 CT 球管","B","c28");
  S("cttube","anode","奕瑞科技","中国","液态金属轴承 CT 球管","A","c29");
  S("cttube","anode","IAE","意大利","旋转阳极 X 射线管","A","c24");
  S("cttube","anode","昆山医源","中国","高热容量 CT 球管","B","c25");
  S("cttube","housing","Varex Imaging","美国","CT 球管等影像部件","A","c19");
  S("cttube","housing","联影医疗","中国","自研 CT 球管","B","c26");
  S("cttube","housing","瑞能医疗","中国","CT 替换球管","B","c27");
  S("ctdet","scint","Redlen（佳能旗下）","加拿大","CZT 半导体探测器模组","A","c34");
  S("ctdet","scint","Kromek","英国","CZT 探测器材料与方案","A","c35");
  S("ctdet","scint","DECTRIS","瑞士","混合光子计数探测器","A","c37");
  S("ctdet","scint","奕瑞科技","中国","GOS 陶瓷与 CT 探测器","A","c40");
  S("ctdet","photodiode","Detection Technology","芬兰","CT 光电二极管阵列与探测器系统","A","c38");
  S("ctdet","arc","联影医疗","中国","自研 CT 探测器","A","c43");
  S("ctslip","ring_power","Moog","美国","CT 滑环","A","c44");
  S("ctslip","ring_power","GAT（Moog 旗下）","德国","ROTOCT CT 滑环","A","c46");
  S("ctslip","rotor_frame","杭州全盛机电","中国","国产 CT 滑环","A","c47");
  S("ctslip","antenna","中航光电","中国","医疗设备光电互连","A","c48");
  T("2009-04","parts","GE 推出采用宝石材料的 Gemstone CT 探测器。","c31");
  T("2014-04","product","西门子医疗双源 CT SOMATOM Force 获 FDA 许可。","c22");
  T("2017-03","parts","Varex 与东芝医疗续签影像部件供货协议。","c18");
  T("2019-12","parts","瑞能医疗推出 RH406 替换球管。","c27");
  T("2020-10","parts","Dunlee 液态金属轴承替换球管获 FDA 许可。","c21");
  T("2021-05","product","飞利浦推出 Spectral CT 7500。","c8");
  T("2021-09","parts","佳能宣布收购 CZT 探测器厂商 Redlen。","c34");
  T("2021-09","product","NAEOTOM Alpha 获 FDA 510(k) 许可，成为首台光子计数 CT。","c53");
  T("2021-11","product","GE 推出可现场升级探测器的 Revolution Apex 平台。","c6");
  T("2022-11","product","日本首台国产光子计数 CT 在国立癌症研究中心装机。","c12");
  T("2023-03","policy","64 排及以上 CT 调出大型医用设备配置许可管理。","c55");
  T("2023-04","parts","Kromek 与 Analogic 合作开发光子计数 CT 探测器。","c35");
  T("2024-11","product","飞利浦 Spectral CT 7500 RT 获 FDA 510(k) 许可。","c9");
  T("2025-01","parts","西门子医疗与 Kromek 签 CZT 技术许可。","c36");
  T("2025-03","product","西门子医疗推出 Alpha.Pro 与单源光子计数 CT Alpha.Prime。","c3");
  T("2025-03","policy","福建省启动 CT、MR 集采，总预算 8.97 亿元。","c57");
  T("2025-08","product","东软 NeuViz P10 光子计数 CT 获 NMPA 批准。","c15");
  T("2026-03","product","GE Photonova Spectra 获 FDA 510(k) 许可。","c54");
  T("2026-10","parts","智束科技融资扩建液态金属轴承球管产线。","c28");
  TOPICS.ct={id:"ct",name:"CT 机",en:"CT scanner",root:"ct",main:{},tl:{"product": "整机与新品", "parts": "核心部件", "policy": "监管与配置"},tlTitle:"从宝石探测器到光子计数",tlSpan:"2009 年 – 2026 年 10 月",SRC,LEVELS,ORDER,TIMELINE};
})();
