/* 课题：血液透析机。骨架在前，事实与供应商在后用 F()/S()/ST()/T() 逐条填入，每条引文都由程序回原文核对过。 */
(function(){
  const SRC={};
  const part=(id,name,en,qty,blurb,chain,take,drill)=>({id,name,en,qty,blurb,facts:[],chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup:[],rep:[],take,drill});
  const LEVELS={
   dialysis:{name:"血液透析机",en:"Hemodialysis Machine",scale:"示意模型，通用造型，未按真实尺寸",view:[.55,.3,.8],
    intro:"血液透析机是帮肾脏干活的床旁设备。拆开看，一边把血液从病人手臂引出来，靠血泵推送流过透析器再送回体内；另一边把高纯水和浓缩液配成透析液，反向冲刷带走代谢废物和多余水分。整机把泵阀、传感器、管路和安全保护攒在一起，像一条精密运转的小型液路产线。",
    stats:[],
    parts:[
     part("cabinet","机身","Machine Cabinet","1 台","立式机柜是整台机器的骨架，底部带脚轮方便在病床间移动。内部塞着加热、配液、除气、精准脱水和自清洁等多套液路与电路。难点在于水电分离防漏液，还要扛住反复高温和化学消毒不老化。",["耐腐蚀工程塑料、钣金结构件、精密电磁阀与泵", "注塑与钣金成型、液路电路模块集成与气密检测", "血液透析机整机总装与出厂老化测试"],"机柜外表平淡，真正拉开差距的是里面的液路阀岛和精准脱水控制，决定了机器连续多年运转的稳定度。"),
     part("screen","触摸屏","Touchscreen Display","1 块","装在机器顶部的操作界面，用来设定流速、温度和脱水总量，同时实时盯紧压力变化和报警信息。难在医护常戴手套操作且会用消毒液频繁擦拭，屏幕既要灵敏不误触，又要全密封防液体渗入。",["工控级液晶面板、防化玻璃盖板、嵌入式主控板", "触控模组全贴合、防水防尘封装与医疗界面开发", "装入透析机顶部面板并连接主控系统"],"屏幕硬件本身不难买到，真正值钱的是防误操作逻辑和多年积累的故障报警经验，它直接关系临床操作效率。"),
     part("blood_pump","血泵","Blood Pump","1 个","机器正面的圆形滚压泵，负责把血液从体内稳稳抽出来，推过透析器再送回去。它不直接接触血液，只隔着软管挤压推进。难在转速和压力必须极其平稳，挤轻了流速不准，挤重了会把红细胞压破。",["步进或无刷直流电机、霍尔传感器、精密轴承件", "泵头机加工、滚轮间隙精密调校与闭环转速测试", "安装于透析机正面并驱动体外血液管路"],"整机每天连轴转，血泵是磨损最重的运动部件，既要有应急手摇备份，又要和不同批次的软管配合严丝合缝。","dialysis_circuit"),
     part("heparin_pump","肝素泵","Heparin Pump","1 套","装在血泵旁的精密推注装置，用来夹住注射器并极其缓慢均匀地往血路里推入抗凝剂，防止血液在体外管路里结块。难点在于推注速度极慢却不能卡顿打滑，还要能识别注射器规格、空管和堵塞。",["微型步进电机、精密丝杠滑块、位移与压力传感", "微型丝杠传动装配、推进力标定与阻滞报警校准", "集成在透析机前部面板并与主控联动"],"微量推注机构在医用注射泵行业已经很成熟，放到透析机上主要考验长期低速运行的精度保持和防误推保护。"),
     part("dialyzer","透析器","Dialyzer","1 支","挂在机身侧面的半透明圆筒，俗称人工肾，是真正净化血液的地方。里面塞着成千上万根比头发还细的中空纤维，血走管内、透析液走管外，隔着薄壁完成过滤。难在留住有用蛋白的同时把废物滤干净。",["医用聚砜类树脂、聚氨酯封胶、医用级透明塑料", "中空纤维纺丝成膜、离心灌封切割与无菌灭菌", "作为一次性耗材挂载于血液透析机使用"],"透析机像打印机，透析器就是天天要换的墨盒，它是整个行业用量最大、复购最稳、技术门槛最高的主力耗材。","dialysis_filter"),
     part("bloodlines","血液管路","Blood Tubing Set","1 套","连起病人手臂、血泵和透析器的一整套半透明软管，负责把血液安全引出并送回。它是一次性无菌耗材，用完即弃。难在管材不能析出有害物，内壁要足够光滑防凝血，管壁弹性还要扛得住滚轮反复挤压。",["医用级软质塑料颗粒、不含邻苯增塑剂、接头件", "精密挤出拉管、多组件溶剂粘接组装与无菌灭菌", "配套透析器装机组成一次性体外循环"],"血路单价低但每次必换，属于典型的规模制造生意，拼的是自动化组装良率、无塑化剂配方和稳定交付能力。"),
     part("venous_chamber","静脉壶","Venous Drip Chamber","1 个","回血管路上的半透明小滴壶，是血液回体前的缓冲区。它靠液面把微小气泡排出去，壶底装滤网拦小血块，还连着测压口监控回血压力。难在流体设计要既顺畅除气，又避免涡流死角诱发凝血。",["透明医用塑料粒子、高分子过滤网片、弹性胶塞", "精密注塑或吹塑成型、内置滤网热合与气密检验", "装配到血液管路静脉端并卡入机身支架"],"结构看似只是个塑料小壶，却集中了除气、滤栓、测压三大功能，模具光洁度和流道造型直接影响抗凝表现。"),
     part("air_detector","空气探测器","Air Bubble Detector","1 个","卡在静脉壶下方的小夹块，专门盯着回血管路里有没有气泡或泡沫。一旦测到空气，立刻停泵并夹死管路，防止空气进入血管。难在既要抓出极细微的气泡，又要适应管壁厚薄波动，不能频频误报警。",["压电陶瓷超声晶片、光学元件、低噪声信号芯片", "声学耦合槽成型、传感电路灌封与动态灵敏度标定", "装配于透析机前端并联动静脉管路夹"],"空气探测属于零容错安全件，主机厂常做成独立冗余回路，即便主控死机也能单独触发停泵夹管，认证周期长。"),
     part("conc_jugs","浓缩液桶","Concentrate Jugs","2 个","机器底部前方的两个塑料桶，装着酸碱两路电解质浓缩液，进机后兑高纯水配成透析液。分两桶装是为了避免钙镁和碳酸氢根提前混出沉淀。难在原料纯度极高，配方误差极小，且封存期间绝不能长菌。",["医药级氯化钠与无机盐原料、高密度聚乙烯塑料", "洁净车间精准配料灌装、塑料桶吹塑与内毒素检验", "配送至各地透析中心并接入单台透析机"],"透析液桶体积大、重量沉，运输半径天然受限，因此行业呈现区域化建厂格局，干粉袋装和集中供液正在普及。"),
     part("water_inlet","进水管","Purified Water Inlet","1 根","从机身背后接出的纯水入口，负责把水处理系统制好的反渗透水引入机器，用来稀释浓缩液。它看似只是根普通软管，难在材质不能掉渣溶出杂质，接头还要无缝隙死腔，避免细菌在管壁悄悄长成生物膜。",["卫生级交联聚乙烯软管、不锈钢快插接头、止回阀", "低溶出管材挤出、卫生级无死角接头加工与消毒", "连接透析中心供水环路与透析机背后水口"],"这根进水管是单台机器和整座透析中心水处理房的分界线，水路末端一旦污染，前面的高纯水系统就前功尽弃。","dialysis_water"),
     part("patient_arm","病人手臂","Patient Forearm","1 只","模型中伸在透析椅扶手上的前臂示意，标出血液离开身体又回到身体的起点与终点。透析往往持续数小时，手臂需要长时间平放不动。对设备设计而言，难在既让病人躺得舒服，又防止翻身拉扯导致针头移位。",["人体外周血管解剖结构、扶手软垫与固定辅料", "人体前臂位置示意，本身不属于工业制造部件", "作为体外血液循环引血与回血的人机连接端"],"整套透析设备的安全与舒适设计都围着手臂展开，防脱针漏血监测和人体工学扶手正在成为新机型的加分项。"),
     part("fistula","动静脉内瘘","Arteriovenous Fistula","1 处","手臂皮下一小段明显鼓起的血管，把动脉和静脉连在一起，让静脉管壁变厚、血流量变大，才能接得住反复穿刺和高速抽血。普通静脉既细又软，撑不住血液泵抽吸，因此这段通路被称为透析的生命线。",["显微外科缝合线、血管吻合器械或人造血管材料", "由外科在皮下建立的血管通路，非工厂装配零件", "承接穿刺针接入并连接整套体外血液循环"],"血管通路长期稳定是体外循环顺畅运行的前提，围绕通路超声监测、球囊扩张和人造血管已长出专门的细分市场。")
    ]},
   dialysis_filter:{name:"血液透析器",en:"Dialyzer",scale:"示意模型，透析器剖开放大",view:[.55,.3,.8],
    intro:"把透析器从中间剖开，里面像一把塞进透明圆筒的超细吸管束。外壳里密密麻麻排着成千上万根中空纤维，两端用胶水封成实心圆盘，只露出细管口。血液从细管心里流过，透析液在管子外头逆向冲刷，两路液体绝不直接相混，全靠薄薄的膜壁隔空交换废物和水分。",
    stats:[],
    parts:[
     part("housing","外壳","Dialyzer Housing","1 个","半透明的长圆筒，把整束纤维和透析液紧紧包在里面，同时方便医护肉眼观察里面有没有气泡或凝血。难在圆筒尺寸精度要求极高，壁厚必须均匀，还要扛得住高温蒸汽或射线灭菌不变形、不开裂、不发黄。",["医用级透明聚碳酸酯或聚丙烯颗粒、色母辅料", "多腔高精密注塑成型、尺寸光学检测与洁净封装", "送入透析器总装线装填中空纤维束"],"外壳单看只是注塑件，但要配合高速自动化产线大批量组装，圆度、内壁导流筋和耐灭菌料号都讲究长期磨合。"),
     part("fibers","中空纤维束","Hollow Fiber Bundle","成千上万根","塞满外壳的米黄色细丝束，每根都是中空细管，合起来撑出巨大的过滤面积。血液在管心里并行流过，透析液从丝缝穿过。难在所有细丝粗细均匀、微带波纹，既不能互相贴死，又绝不能有一根漏丝。",["医用级聚砜或聚醚砜树脂、亲水改性添加剂、溶剂", "精密喷丝板湿法纺丝、波纹定型、清洗干燥与收束", "穿入透析器外壳并进行两端离心封胶"],"纺丝车间是透析器厂的命脉，喷丝头精度、配方和拉丝环境决定良率，整条产线动辄多年才能调出稳定手感。"),
     part("fiber_wall","纤维膜壁","Fiber Membrane Wall","每根 1 层","把单根纤维切开放大，就是这层极薄的环形半透膜，布满肉眼看不见的微孔。废物和水分顺着微孔滤出，蛋白和血细胞被留住。难在孔径尺寸要高度整齐，膜表面还要足够亲水，减少血液凝结和过敏。",["高纯度医用膜用树脂、成孔剂、亲水高分子材料", "湿法相转化成膜、微孔孔径控制与亲水表面改性", "构成中空纤维本体并决定透析器过滤性能"],"膜壁微观结构决定毒素清除效率与血液相容性，能自己掌握膜材料配方和造孔工艺的厂商，才有资格做高端产品。"),
     part("potting","封胶层","Polyurethane Potting","两端各 1 层","纤维束两端浇注出的实心胶盘，堵死外壳和纤维间的所有缝隙，再切平端面露出管口，把血和透析液彻底隔开。难在灌胶时既要填满每条细缝，又不能倒灌堵住管心，更不能留下气泡和尖锐毛刺。",["医用级双组分聚氨酯灌封胶、固化剂与脱泡助剂", "高速离心灌封固化、超锋利热刀精准端面平切", "将中空纤维束牢牢固定在透析器外壳两端"],"灌封和平切是透析器产线上最容易出废品的工序，端面切得不够光洁会藏血凝块，漏封一根丝整支产品就得报废。"),
     part("header_in","血液入口端盖","Blood Inlet Header","1 个","扣在透析器一端的圆帽，接口连动脉血路，负责把一股血流均匀分摊到成千上万根纤维管口里。难在内壁弧度必须算准，让中心和边缘的纤维分到差不多流量，不留流速停滞的凝血死角。",["医用级耐灭菌硬质塑料颗粒、高光精密注塑模具", "高光镜面注塑、螺纹或超声波焊接及气密检测", "装配并密封在透析器外壳血液进入一端"],"端盖虽是小注塑件，但决定着血液进膜瞬间的流场均匀度，现在主流产线多采用一次焊死设计杜绝重复拆装污染。"),
     part("header_out","血液出口端盖","Blood Outlet Header","1 个","装在透析器另一端的圆帽，把滤过的血液从无数细管口重新汇成一股，送进静脉管路。难在汇流腔容积要尽量紧凑，减少留在体外的血量，内壁还要极其光滑，方便结束时把残留血液冲回体内。",["医用级透明硬质塑料、标准鲁尔锁扣接口模具", "高洁净注塑成型、与外壳超声波熔接及压力检漏", "装配在透析器静脉端并对接回血软管"],"出入口端盖看着对称，但出口端更看重低残留和抗血小板黏附，往往和入口端一起纳入整套高精密模具批量生产。"),
     part("dialysate_in","透析液入口","Dialysate Inlet Port","1 个","外壳侧面的短接口，接机器送来的新鲜透析液，从血流反向一端灌入纤维缝隙，靠逆流维持高交换效率。难在入口内侧要设计导流结构，把液体匀开挤进纤维束深处，避免只顺着外壳内壁走近路。",["医用级塑料粒子、国际标准快插接口专用模具", "随外壳一体侧抽芯注塑成型并做接口尺寸全检", "一体成型于外壳侧面并对接透析机供液管"],"透析液接口早已全球统一快插标准，不同厂家的透析器和透析机都能互相插接，这才撑起了开放的耗材大市场。"),
     part("dialysate_out","透析液出口","Dialysate Outlet Port","1 个","外壳另一侧的短接口，把带走废物和多余水分的废透析液抽回机器，经漏血检测后排走。难在抽液过程带有负压，快插卡扣既要单手插拔顺手，又得在负压下严丝合缝，绝不能漏液或吸进空气。",["耐化学腐蚀医用塑料、高精度侧向抽芯注塑模", "外壳侧口一体注塑成型、接口密封面尺寸全检", "位于外壳侧面并对接透析机废液回流管路"],"废液口紧挨机器里的漏血光学传感器，一旦纤维破丝、微小红细胞混进废液，整机就会第一时间报警停机。"),
     part("o_rings","O形密封圈","O-Ring Seals","2 个","压在端盖和封胶端面之间的一圈细胶环，像高压锅盖里的垫圈，牢牢守住端盖缝隙，不让血液渗出壳外，也不让透析液窜进血室。难在弹性体不能溶出有害杂质，受压后长期不塌陷，还要扛住高温灭菌不脆化。",["医用级硅橡胶或三元乙丙胶、洁净硫化助剂", "无尘精密模压硫化、去飞边清洗与影像尺寸全检", "嵌装于透析器两端端盖与封胶槽之间"],"密封圈单价微不足道，却关系整支透析器的生物安全与耐压良率，新工艺正逐步用无圈一体焊封来省掉它。"),
     part("caps","保护帽","Protective Caps","4 个","出厂时旋在各个血口和液口上的小盖子，在灭菌、运输和仓储期间守住内部无菌屏障。它看似不起眼，难在旋紧后要严密防漏防松脱、扛住灭菌不变形，上机时戴手套又能轻松拧下来。",["医用级聚乙烯或聚丙烯树脂、防滑纹精密模具", "高速多腔注塑成型、自动旋盖扭矩控制与洁净包装", "旋装在透析器血液与透析液各接口上"],"小盖子常配有防拆环或透气滤膜，既能证明未开封，又能让灭菌气体自由进出，是高速自动化装线的必过一关。")
    ]},
   dialysis_circuit:{parent:"dialysis",name:"体外循环与血泵",en:"Extracorporeal Blood Circuit",scale:"示意模型，体外循环拆开平铺",view:[.55,.3,.8],
    intro:"顺着血泵往下拆，能看到血液离开身体后的整趟旅程。血液从穿刺针引出，走过动脉管路和压力监测盒，被滚压泵隔着弹性泵管推向透析器，途中还接了肝素注射器防凝血。滤完后的血进入静脉壶除气滤渣，再经过超声空气传感器和管路夹把关，最后经另一支针稳稳送回体内。",
    stats:[],
    parts:[
     part("arterial_line","动脉管路","Arterial Bloodline","1 段","把血液从病人血管引向血泵的前半段软管，上面常分出给药、采样和补液支路。因为位于血泵上游，管内长期承受抽吸负压。难在管壁既要柔软好布管，又得扛住负压不吸瘪，内壁还要极光滑减少血细胞磨损。",["医用无毒软质塑料粒料、环保增塑剂、三通接头", "高精度管径挤出、支路无尘粘接与环氧乙烷灭菌", "装配成套血液管路并连接穿刺针与泵管"],"动脉段直接面对血泵抽吸，管壁塌陷或接头漏气都会立刻打断治疗，环保无增塑剂管材是行业升级的大方向。"),
     part("pressure_pod","压力监测盒","Pressure Monitoring Pod","1 至 2 个","管路上的扁圆小盒，内绷一层弹性隔膜。血液从一侧流过，另一侧贴紧机器传感器，不碰血就能测出管内压力波动。难在隔膜既要极薄够灵敏，又要抗撕裂耐高压，避免血气直接接触或渗漏。",["医用硬壳塑料、薄型弹性体薄膜、疏水透气滤膜", "壳体注塑、弹性隔膜精密超声波焊接与负压测试", "整合进一次性血路并扣合于透析机测压口"],"隔膜式监测盒把血液和空气完全隔开，能减少传统敞口测压管路带来的污染和凝血，已成为中高配血路的标配。"),
     part("roller_pump","滚压泵","Peristaltic Roller Pump","1 套","掀开血泵外壳，里面是带对称滚轮的转子。转子绕圆槽转动，滚轮交替压扁软管向前推挤，像挤牙膏一样把血推出去。难在滚轮和槽壁间隙要精准可控，松了会倒流，紧了会压碎红细胞。",["金属泵壳铸件、耐磨滚轮轴承、精密减速电机轴", "圆弧泵腔精密铣削、弹性预压机构组装与寿命测试", "作为循环动力模块装入透析机前部"],"滚压结构实现液路与机械零接触，彻底免去泵体消毒，但每套滚轮的弹簧预压调校很吃主机厂的机械装配功底。"),
     part("pump_segment","泵管段","Pump Tubing Segment","1 段","绕进滚压泵槽里的那段加厚软管，专门承受滚轮反复碾压，压扁后靠迅速回弹把后面的血吸进来。难在连续运转数小时内径不能塌缩走样，否则流速越走越慢，内壁更不能磨出微塑料碎屑。",["高回弹医用级弹性体、硅胶或特种软质塑料颗粒", "严控壁厚与内径的精密挤出、定长裁切与耐压测试", "粘接进血路动脉段并卡入滚压泵转子槽"],"血泵显示流速其实靠转速乘以泵管容积算出来，泵管内径哪怕偏差极小或中途疲劳，都会直接拉偏实际血流量。"),
     part("heparin_syringe","肝素注射器","Heparin Syringe","1 支","装进机器推注槽里的一次性针筒，里面装着抗凝药液，通过细支管连在血泵附近，随推杆缓慢往前挤入血路。难在活塞和筒壁的阻力必须始终均匀顺滑，不能一顿一顿地卡涩，否则推注量会忽大忽小。",["医用级高透明聚丙烯筒料、医用弹性橡胶活塞", "精密筒身注塑、内壁硅油均匀喷涂与无菌灭菌包装", "装入透析机肝素泵槽并接通血路给药支管"],"虽然是通用医用注射器，但挂在精密推注泵上很挑筒径公差和活塞滑动力，主机常需预先校准匹配品牌型号。"),
     part("venous_drip","静脉壶","Venous Drip Chamber","1 个","管路后段竖挂的半透明小圆壶，血液从上部流入液面，让微气泡自然上浮，底部送回血管，上方气柱则连着测压口。难在入液角度要让血流贴壁缓流，既顺利除气又不激起新泡沫。",["医用级透明硬软塑料颗粒、透气防渗漏保护帽", "多腔注塑或挤出吹塑、管口溶剂粘接与气密全检", "装配到血路静脉回流段并卡入机身夹槽"],"血气接触面是体外循环里最容易挂血块的地方，不少新血路把滴壶改成扁平旋流或无气室设计，专攻减少凝血。"),
     part("clot_filter","血凝块过滤网","Blood Clot Filter","1 个","藏在静脉壶底部的锥形小网筒，像一道细密的筛子，赶在血液流回血管前拦住可能形成的微小血块和纤维碎屑。难在网孔大小拿捏极细，孔大了拦不住隐患，孔小了又容易很快堵死整条回血管路。",["医用级尼龙或聚酯单丝编织网布、注塑支撑骨架", "单丝精密织网、滤网与底座热熔包边成型及清洗", "热合封入静脉滴壶底部的出液通道内"],"别小看这只指甲盖大小的滤网，网丝表面不够光滑反而会诱发挂栓，医用单丝精密滤布的编织门槛一点不低。"),
     part("air_sensor","超声空气传感器","Ultrasonic Air Sensor","1 套","紧夹在静脉管路外壁上的探测头，一侧发射超声波，另一侧接收信号。超声波在液体里传得顺畅，一遇空气就会剧烈衰减，传感器借此瞬间抓出气泡。难在管壁贴合必须稳定，避免晃动和温度漂移引起误判。",["医用压电陶瓷换能片、屏蔽信号导线、放大芯片", "声学匹配层粘接、探头环氧灌封与气液阈值标定", "装入透析机空气监测模块并连接安全板"],"非接触超声测泡方案几乎是行业通解，既不污染血液又反应极快，高端探头还兼带测液位和识别气泡泡沫的算法。"),
     part("line_clamp","静脉管路夹","Venous Line Clamp","1 个","装在空气传感器下方的电磁夹钳，通电时松开让血通行，一旦停电、测到气泡或压力异常，内部弹簧立刻弹出把软管压死。难在断电也能自动锁紧，瞬间动作不迟疑，长年反复夹合依然咬得严、不卡滞。",["强力电磁铁线圈、高疲劳寿命弹簧、耐磨压块", "压块精密加工、夹紧力与响应时间逐台满载测试", "装配于透析机前端与空气探测器联动"],"断电自动夹闭是典型的故障导向安全设计，机器哪怕彻底黑屏也能守住最后一道门，属于安规检测的必考硬项。"),
     part("needles","穿刺针","Fistula Needles","2 支","扎进手臂血管的一对带翼粗针，一支往外抽血，一支往里回血。针管比普通输液针粗不少，管壁却做得很薄，方便大流量通过，还常在针尖侧面多开一个小孔防贴壁。难在刃口极锋利、进针痛感轻，且不划伤血管。",["医用超薄壁不锈钢毛细管、彩色软翼料、细软管", "多斜面微刃精密磨削、内壁硅化减阻与自动装针", "独立无菌包装供应透析中心连接血路"],"穿刺针看着简单，但超薄管拉拔和多斜面磨尖工艺极挑设备，防刺伤安全护套和柔韧留置针正在慢慢抬高附加值。")
    ]},
   dialysis_water:{parent:"dialysis",name:"水处理与透析中心",en:"Water System and Dialysis Center",scale:"示意模型，透析中心剖面",view:[.55,.3,.8],
    intro:"顺着透析机背后的进水管往外追，才能看见整座透析中心的真正底盘。自来水远不能直接进机器，要先在左侧水处理间闯过过滤、软化、除氯和反渗透多道关卡，变成极高纯度的透析用水，再经无死角供水环路源源不断送进大厅，连同集中供液和排水沟一起支撑整排机位同时运转。",
    stats:[],
    parts:[
     part("pretreat","预处理过滤罐","Pretreatment Filter Tank","1 至 2 个","水处理间的第一道关口，罐里铺着分级石英砂等滤料，拦下自来水里的泥沙、铁锈和悬浮杂质，替后面的精细膜挡脏。难在必须按水流规律自动反冲洗，防止滤层板结堵塞或悄悄滋生细菌。",["玻璃钢压力罐体、多级石英砂滤料、自动多路阀", "压力罐缠绕成型、滤料级配装填与自动控制阀装配", "安装于透析水处理间原水入口前端"],"预处理罐技术和民用净水相通，但各地自来水水质千差万别，前段配不好就会把昂贵的反渗透膜很快提前磨废。"),
     part("softener","软化罐","Water Softener Tank","1 至 2 个","装满树脂小珠子的立式罐，把硬水里的钙镁离子置换掉，免得它们在反渗透膜上结出顽固水垢。树脂用饱和后，靠盐箱自动吸盐冲洗再生。难在再生时机要算准，保证出水持续软化不漏硬水。",["阳离子交换树脂颗粒、耐压罐体、再生盐箱阀头", "布水器组装、树脂装填与双罐交替再生程序调试", "串联在预处理罐后为反渗透主机供软水"],"高硬度地区常配双罐一用一备，免得再生期间断水；日常耗盐和树脂更换虽然琐碎，却是水处理运维的刚性开支。"),
     part("carbon_filter","活性炭罐","Activated Carbon Tank","2 个","装满多孔活性炭的立式罐，头号任务是吸干自来水里残留的氯和氯胺。它们既会氧化烧坏反渗透膜，混进透析液更会伤及红细胞。难在炭床要留足水流接触时间吸干净，同时严格防细菌滋生。",["高碘值椰壳活性炭、无毒罐体、余氯快速检测试剂", "炭料酸洗除灰、双罐串联组装与流速接触时间标定", "串联于软化罐之后与反渗透主机之间"],"透析水房普遍采用两只炭罐前后串联，前罐干活、后罐兜底，只要两罐中间测出余氯超标就必须立刻停机换炭。"),
     part("ro_unit","反渗透主机","Reverse Osmosis Unit","1 套","水处理间的主力机架，靠高压泵把水强行压过一根根膜壳，滤出几乎不含离子、细菌和内毒素的透析用水，浓废水另路排走。难在产水量要随开机台数变频跟随，还要能自动完成整机热消毒。",["不锈钢高压变频泵、卫生级膜壳、在线电导仪表", "卫生级管路自动焊接、电控柜集成与整机热消验证", "部署在透析中心水处理间并对接供水环路"],"医疗级反渗透机与工业水机的分水岭在无死角卫生设计和热消毒能力，双级反渗透加节水回用是新建中心的主流。"),
     part("ro_membrane","反渗透膜","Reverse Osmosis Membrane","数支至十余支","剖开膜壳可见的卷式膜元件，膜片和导流网像蛋糕卷一样绕在中心管上。高压下只有水分子钻进中心管，重金属、细菌和内毒素全被拦住。难在过滤精度极高，还要扛住反复高温消毒不脱层衰减。",["无纺布支撑层、聚砜超滤基膜、聚酰胺脱盐层原料", "界面聚合涂覆成膜、全自动精密卷膜与水通量分选", "装入反渗透主机不锈钢压力膜壳内"],"能耐高温消毒的医用卷式膜长期由少数化工巨头主导，虽然几年才换一次，却是整套水处理系统里最挑品质的耗材。"),
     part("loop_pipe","供水环路","Water Distribution Loop","1 套环网","从水处理间绕过整个透析大厅的闭合管网，把纯水送到每台机位，余水持续循环回流，绝不让水静止不动。难在内壁要光滑且全程无盲端死角，否则微小缝隙里很容易长出冲不掉的生物膜。",["卫生级不锈钢管、交联聚乙烯纯水管、零死角三通", "洁净无缝热熔或氩弧自动焊、管道钝化与内窥检测", "沿透析中心墙体敷设并接通每台透析机"],"管道造价远不如主机起眼，却最考验现场施工功底，哪怕一个焊口没焊平，以后整座大厅的内毒素都很难降下来。"),
     part("conc_central","集中供液系统","Central Concentrate System","1 套","由大溶粉桶、储液罐和输送泵组成的统一配液站，把透析粉兑纯水拌匀后直接管送每台机位，省去人工搬桶。难在整罐浓度必须高度一致，管网还要防结晶堵管和微生物污染。",["医用级储液塑料桶、耐腐蚀磁力泵、在线电导传感", "配液搅拌罐集成、双回路防结晶管网铺设与程序联调", "安装于大型透析中心配液间并连通各机位"],"集中供液前期投入更高，但床位规模做大后能大幅省下人力、包装桶和库房面积，是连锁透析中心降本的标配。"),
     part("chairs","透析椅","Dialysis Chairs","一排若干张","大厅里排开的电动躺椅，配多段电机，能平稳切换坐姿、平躺和急救倾角，两侧宽大扶手方便稳放手臂。难在表面蒙皮要扛住含氯消毒液天天擦拭不开裂，结构还要兼顾轻巧移动和稳固承重。",["医用抗菌耐擦皮革、静音线性推杆电机、钢架结构", "钢架焊接喷涂、高回弹海绵包覆与多电机联动装配", "成排配置于血液透析大厅的各个治疗机位"],"透析椅技术门槛不高，但直接决定病人长时间坐躺的体感，带称重功能的电动椅正随着连锁中心升级加速普及。"),
     part("machines_row","透析机组","Row of Dialysis Machines","一排若干台","紧挨每张躺椅排开的透析机群，统一连着纯水环路、供电和信息网，每天分班高强度连轴转。难在整批机器必须皮实耐用、维修响应快，并能把报警与参数自动传到护士站，减轻照护负担。",["血液透析机整机、联网数据采集盒、集中电源桥架", "整厅机位管线规划、统一装机联调与信息化联网", "构成透析中心大厅日常接诊的实体产能"],"透析中心是一门典型的重资产高周转生意，机位开机率和翻台效率决定盈亏，因此采购方极看重整机售后响应速度。"),
     part("drain","排水沟","Floor Drainage Trench","1 条","机位后方地下的排水长槽，集中收走整排机器排出的废透析液和清洗废水。难在每个排水口都得留出防倒灌的空气隔断，避免下水道细菌逆向污染机器，沟体还要扛住热消毒和化学清洗腐蚀。",["耐高温耐酸碱塑料管道、不锈钢地漏、防返臭水封", "防积水坡度预埋、空气隔断接口施工与环保接入", "埋设于透析大厅机位后侧并接入污水站"],"透析大厅用水排水量都大得惊人，水电与防倒灌排水改造常占新建中心不小一笔基建费，后期改动几乎寸步难行。")
    ]}
  };
  const ORDER=["dialysis", "dialysis_filter", "dialysis_circuit", "dialysis_water"];
  const TIMELINE=[];
  const P=(lv,id)=>{const p=LEVELS[lv].parts.find(x=>x.id===id); if(!p) throw new Error('no part '+lv+'/'+id); return p;};
  const add=(id,t,p,d,u,k,sum)=>{SRC[id]={t,p,d,u,k,sum};};
  const F=(lv,id,text,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.facts.push([text,src]);};
  const S=(lv,id,co,region,role,conf,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.sup.push([co,region,role,conf,a]);};
  const ST=(lv,val,label,src)=>{if(!SRC[src])throw new Error('no src '+src); LEVELS[lv].stats.push([val,label,src]);};
  const T=(date,lv,text,src)=>{if(!SRC[src])throw new Error('no src '+src); TIMELINE.push([date,lv,text,src]);};

  add("d1","费森尤斯医疗：美国推广高容量血液透析滤过","Fresenius Medical Care","2025-06-04","https://freseniusmedicalcare.com/en/media/newsroom/fresenius-medical-care-begins-broader-us-commercialization-of-5008x-caresystem-achieves-key-milestones-in-efforts-to-introduce-high-volume-hemodiafiltration-dialysis-therapy-to-individuals-with-kidney-disease-in-the-us/","官方","5008X 更新版获 FDA 510(k)。");
  add("d2","费森尤斯医疗 2025 年业绩","Fresenius Medical Care","2026-02-24","https://freseniusmedicalcare.com/en/media/newsroom/fresenius-medical-care-delivers-27percent-earnings-growth-in-2025-and-reaches-upper-end-of-its-financial-outlook-margin-within-2025-mid-term-target-band/","官方","集团营收 196.28 亿欧元。");
  add("d3","Vantive 独立运营","Vantive","2025-02-03","https://www.vantive.com/news/press-releases/baxter-kidney-care-now-vantive-new-standalone-vital-organ-therapy-company","官方","原百特肾科业务分拆。");
  add("d4","Vantive 出售血透业务","Vantive","2026-11-03","https://www.vantive.com/news/press-releases/vantive-announces-agreement-divest-majority-hemodialysis-assets-and-associated","官方","多数血透资产转给 Rockwell Medical。");
  add("d5","日机装：DBB-06 PRO 进入美国","Nikkiso Co., Ltd.","2025-12-17","https://www.nikkiso.com/news/2025/launching-the-dbb-06-pro-the-first-us-hemodialysis-machine-with-full-assist-functionality---accelera.html","官方","2026 年 1 月起销售。");
  add("d6","旭化成：转让旭化成医疗多数股权","Asahi Kasei Corp.","2025-04-01","https://www.asahi-kasei.com/news/2025/e250401","官方","血液净化业务。");
  add("d7","Quanta：居家血透获 FDA 许可","Quanta Dialysis Technologies","2024-11-04","https://quantadt.com/us/quanta-dialysis-system-receives-fda-clearance-for-home-hemodialysis/","官方","Quanta 透析系统用于家庭。");
  add("d8","MedTech Dive：Outset 预过滤推车","MedTech Dive","2024-05-07","https://www.medtechdive.com/news/outset-resumes-distribution-dialysis-tablocart-prefiltration/715428/","媒体","TabloCart 获 510(k)。");
  add("d9","威高血净 2025 年年报","山东威高血液净化制品股份有限公司（2025年年度报告）","2026-03-28","http://vip.stock.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=603014&id=12028811","官方","营收 37.69 亿元。");
  add("d10","威高血净 2025 年年报：海外","山东威高血液净化制品股份有限公司（2025年年度报告）","2026-03-28","http://vip.stock.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=603014&id=12028811","官方","海外收入 3.29 亿元。");
  add("d11","威高血净 2025 年年报：透析机","山东威高血液净化制品股份有限公司（2025年年度报告）","2026-03-28","http://vip.stock.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=603014&id=12028811","官方","DBB-EXA 系列由日机装生产。");
  add("d12","山外山 2025 年年报","重庆山外山血液净化技术股份有限公司（2025年年度报告）","2026-04-30","http://money.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=688410&id=12283400","官方","营收 8.07 亿元。");
  add("d13","三鑫医疗 2025 年年报","江西三鑫医疗科技股份有限公司（2025年年度报告）","2026-04-27","https://money.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=300453&id=12203998","官方","血液净化收入 13.61 亿元。");
  add("d14","宝莱特 2024 年审计报告","广东宝莱特医用科技股份有限公司（2024年年度财务报告）","2025-04-25","https://vip.stock.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=300246&id=10970668","官方","主营业务收入 10.60 亿元。");
  add("d15","百特：Theranova 获 FDA De Novo","Baxter International Inc.","2020-08-31","https://investor.baxter.com/investors/events-and-news/news/press-release-details/2020/Baxter-Announces-U.S.-FDA-De-Novo-Authorization-for-Theranova-Dialyzers-Enabling-HDx-Therapy/default.aspx","官方","中截留量透析膜。");
  add("d16","Healio：CONVINCE 试验","Healio Nephrology","2023-06-30","https://www.healio.com/news/nephrology/20230630/lower-mortality-rates-found-for-patients-using-hemodiafiltration-vs-highflux-dialysis","媒体","血液透析滤过降低死亡率。");
  add("d17","学术论文：FX CorAL 透析器参数","Membranes (MDPI)","2025-04-30","https://www.mdpi.com/2077-0375/15/5/132","学术论文","超滤系数与纤维规格。");
  add("d18","学术论文：中空纤维膜材料","Membranes (MDPI)","2025-04-30","https://www.mdpi.com/2077-0375/15/5/132","学术论文","纤维素与合成高分子。");
  add("d19","学术论文：新透析器开发路径","Membranes (via PMC)","2025-05","https://pmc.ncbi.nlm.nih.gov/articles/PMC12113146/","学术论文","亲水膜减少蛋白吸附。");
  add("d20","学术论文：三款透析器随机对照","Clinical Kidney Journal (via PMC)","2024-06","https://pmc.ncbi.nlm.nih.gov/articles/PMC11234537/","学术论文","在线血液透析滤过比较。");
  add("d21","学术论文：中截留量透析器复用","Kidney International Reports (via PMC)","2025-09","https://pmc.ncbi.nlm.nih.gov/articles/PMC12472171/","学术论文","泰国随机对照试验。");
  add("d22","学术论文：血液透析滤过膜材进展","Journal of Clinical Medicine (via PMC)","2026-03","https://pmc.ncbi.nlm.nih.gov/articles/PMC12986064/","学术论文","聚砜与聚醚砜。");
  add("d23","财联社：威高血净上市","财联社","2025-05-19","https://www.cls.cn/detail/2034419","媒体","掌握透析膜制膜技术。");
  add("d24","威高血净 2025 年年报：原材料","山东威高血液净化制品股份有限公司（2025年年度报告）","2026-03-28","http://vip.stock.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=603014&id=12028811","官方","聚砜等主要境外采购。");
  add("d25","山外山 2025 年年报：纺丝技术","重庆山外山血液净化技术股份有限公司（2025年年度报告）","2026-04-30","http://money.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=688410&id=12283400","官方","亲水抗凝改性剂。");
  add("d26","三鑫医疗投资者关系记录","江西三鑫医疗科技股份有限公司（投资者关系活动记录表）","2026-05-15","http://vip.stock.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=300453&id=12325534","官方","湿膜透析器国产首证。");
  add("d27","FDA：NxStage 电解质液袋召回","U.S. Food and Drug Administration (FDA)","2025-04-28","https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfres/res.cfm?id=213481","官方","封边可能失效。");
  add("d28","MedTech Dive：血路管供应中断","MedTech Dive","2025-03-17","https://www.medtechdive.com/news/fda-hemodialysis-devices-shortage-list-b-braun/742636/","媒体","FDA 提醒医疗机构。");
  add("d29","学术论文：透析空气栓塞","Kidney Medicine (via PMC)","2024-11","https://pmc.ncbi.nlm.nih.gov/articles/PMC11550154/","学术论文","空气报警让栓塞罕见。");
  add("d30","学术论文：体外循环微气泡","The International Journal of Artificial Organs (via PMC)","2025-05","https://pmc.ncbi.nlm.nih.gov/articles/PMC12152285/","学术论文","微气泡可进入血路。");
  add("d31","三鑫医疗 2025 年年报：原材料","江西三鑫医疗科技股份有限公司（2025年年度报告）","2026-04-27","https://money.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=300453&id=12203998","官方","PVC、PC、PES 等。");
  add("d32","IHME：全球肾衰竭替代治疗负担","Institute for Health Metrics and Evaluation (IHME) / The Lancet Global Health","2025-07-22","https://www.healthdata.org/research-analysis/library/global-regional-and-national-prevalence-kidney-failure-replacement","学术论文","2023 年 459 万例。");
  add("d33","Quanta：美国居家血透比例","Quanta Dialysis Technologies","2024-11-04","https://quantadt.com/us/quanta-dialysis-system-receives-fda-clearance-for-home-hemodialysis/","官方","2.4%。");
  add("d34","NIDDK：USRDS 2024 年报","National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK / NIH)","2025-01-15","https://www.niddk.nih.gov/about-niddk/strategic-plans-reports/usrds/news/2025/now-available-full-2024-usrds-annual-data-report","官方","全文发布。");
  add("d35","学术论文：血管通路十年变化","Renal Failure (via PMC)","2026-10","https://pmc.ncbi.nlm.nih.gov/articles/PMC13700462/","学术论文","内瘘/移植物比例上升。");
  add("d36","学术论文：中国终末期肾病照护","The Lancet Regional Health – Western Pacific (via PMC)","2025-01","https://pmc.ncbi.nlm.nih.gov/articles/PMC11731773/","学术论文","供需差距缩小。");
  add("d37","网易号转载 CNRDS 2024 数据","网易号（转自中国非公医协肾脏病透析专委会）","2025-07-04","https://www.163.com/dy/article/K3KCFRHJ05149802.html","自媒体","在透 118.3 万例。");
  add("d38","CMS：2026 年 ESRD 支付终版规则","Centers for Medicare & Medicaid Services (CMS)","2025-11-20","https://www.cms.gov/newsroom/fact-sheets/calendar-year-cy-2026-end-stage-renal-disease-esrd-prospective-payment-system-final-rule","官方","基础费率 281.71 美元。");
  add("d39","CMS：2024 年 ESRD 支付规则","Centers for Medicare & Medicaid Services (CMS)","2023-10-27","https://www.cms.gov/newsroom/fact-sheets/calendar-year-2024-end-stage-renal-disease-esrd-prospective-payment-system-pps-final-rule-cms-1782-f","官方","基础费率 271.02 美元。");
  add("d40","DaVita：价值医疗进展","DaVita Inc.","2026-03-18","https://investors.davita.com/2026-03-18-davita-highlights-continued-progress-in-value-based-kidney-care-as-ckcc-results-show-year-over-year-improvement/","官方","共享节余超 2 亿美元。");
  add("d41","国家医保局：联盟集采中选清单","国家医疗保障局","2024-04-17","https://www.nhsa.gov.cn/art/2024/4/17/art_185_12306.html","官方","血液透析类耗材。");
  add("d42","中国医药报：血透耗材集采舆情","中国医药报","2024-07-06","https://bk.cnpharm.com/zgyyb/2024/07/06/app_317627.html","媒体","157 个产品中选。");
  add("d43","新华网：血透耗材集采落地广东","新华网","2024-06-17","http://gd.news.cn/20240617/b0ee1d98a6054cb7a359425af34607f4/c.html","媒体","平均降价 48.51%。");
  add("d44","湖南医保局：血透门诊慢特病待遇","湖南省医疗保障局","2024-01-19","https://ybj.hunan.gov.cn/ybj/first113541/firstF/f2113606/202401/t20240119_32629462.html","官方","统一规范待遇。");
  add("d45","中国食品药品网：浓缩物审查指导原则","中国食品药品网","2023-04-28","https://m.cnpharm.com/c/2023-04-28/1017634.shtml","媒体","2023 年修订版。");
  add("d46","山外山：获欧盟 MDR 认证","SWS Medical (重庆山外山)","2026-02-28","https://www.swsdialysis.com/news/sws-medical-eu-mdr-certification/index.html","官方","SWS-4000/6000 等。");
  add("d47","乐普医疗：透析器获 MDR CE","LEPU Medical (乐普医疗)","2026-07-15","https://en.lepumedical.com/lepu-hemodialyzer-has-officially-received-ce-certification.html","官方","由 MDD 过渡。");
  add("d48","费森尤斯医疗：投资者概览","Fresenius Medical Care","2025-12","https://freseniusmedicalcare.com/en/investors/equity-story/equity-story/","官方","29.2 万患者、约 3600 家中心。");
  add("d49","费森尤斯医疗：资产剥离","Fresenius Medical Care","2026-02-24","https://freseniusmedicalcare.com/en/media/newsroom/fresenius-medical-care-delivers-27percent-earnings-growth-in-2025-and-reaches-upper-end-of-its-financial-outlook-margin-within-2025-mid-term-target-band/","官方","剥离 391 家机构。");
  add("d50","DaVita 2025 年第四季度业绩","DaVita Inc.","2026-02-02","https://newsroom.davita.com/2026-02-02-davita-inc-4th-quarter-2025-results/","官方","3242 家门诊中心。");
  add("d51","费森尤斯医疗：圣文德尔工厂 50 年","Fresenius Medical Care","2024-07-11","https://freseniusmedicalcare.com/en/media/newsroom/fresenius-medical-care-celebrates-50th-anniversary-of-st--wendel-site/","官方","全球最大透析器生产出口基地之一。");
  add("d52","三鑫医疗投资者关系记录：扩产","江西三鑫医疗科技股份有限公司（投资者关系活动记录表）","2026-05-15","http://vip.stock.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=300453&id=12325534","官方","透析膜、透析器、管路。");
  add("d53","财联社：威高血净透析器份额","财联社","2025-05-19","https://www.cls.cn/detail/2034419","媒体","2023 年 32.5%。");
  add("d54","山外山 2025 年年报：市场份额","重庆山外山血液净化技术股份有限公司（2025年年度报告）","2026-04-30","http://money.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=688410&id=12283400","官方","血透机份额 21.44%。");
  add("d55","网易号转载 CNRDS：透析单位","网易号（转自中国非公医协肾脏病透析专委会）","2025-07-04","https://www.163.com/dy/article/K3KCFRHJ05149802.html","自媒体","2024 年 8456 家。");
  ST("dialysis","118.3 万例","2024 年底中国大陆在透患者（自媒体转载登记数据）","d37");
  ST("dialysis","459 万例","2023 年全球肾衰竭替代治疗病例（学术论文）","d32");
  ST("dialysis","21.44%","山外山 2025 年中国血透机份额（公司年报）","d54");
  ST("dialysis","281.71 美元","美国 2026 年 ESRD 基础费率（官方）","d38");
  ST("dialysis_filter","32.5%","威高血净 2023 年国内透析器份额（媒体）","d53");
  ST("dialysis_filter","40 µm","FX CorAL 纤维壁厚（学术论文）","d17");
  ST("dialysis_circuit","48.51%","联盟集采中选产品平均降价（媒体）","d43");
  ST("dialysis_circuit","3000 万套","三鑫医疗拟建管路年产能（公司公告）","d52");
  ST("dialysis_water","8456 家","2024 年中国血液透析单位（自媒体转载登记数据）","d55");
  ST("dialysis_water","3242 家","DaVita 门诊透析中心（公司公告）","d50");
  F("dialysis","cabinet","费森尤斯医疗 2025 年集团营收 196.28 亿欧元，增长 2%（固定汇率 +5%，内生 +8%）；中国带量采购等监管政策带来负面影响。","d2");
  F("dialysis","cabinet","2025 年费森尤斯医疗可支持血液透析滤过的 5008X CAREsystem 更新版获 FDA 510(k)，公司在美国推广高容量血液透析滤过（HVHDF）。","d1");
  F("dialysis","cabinet","百特肾科业务 2025 年 2 月以 Vantive 名义独立运营。","d3");
  F("dialysis","cabinet","Vantive 2026 年 11 月与 Rockwell Medical 签署协议，出售血液透析业务的大部分资产和相关运营，聚焦居家透析和重症。","d4");
  F("dialysis","cabinet","日机装宣布自 2026 年 1 月起在美国销售 DBB-06 PRO 血液透析机及配套血路管。","d5");
  F("dialysis","cabinet","旭化成 2025 年已转让旭化成医疗的多数股权，该公司经营血液透析和治疗性血浆分离等血液净化业务。","d6");
  F("dialysis","cabinet","Quanta 透析系统 2024 年 11 月获 FDA 510(k)，可在家庭场景使用。","d7");
  F("dialysis","cabinet","威高血净 2025 年营收 37.69 亿元，同比增长 4.57%；归母净利润 4.82 亿元，增长 7.33%。","d9");
  F("dialysis","cabinet","威高血净 2025 年海外收入 3.29 亿元，同比增长 62.23%。","d10");
  F("dialysis","cabinet","威高血净销售的 DBB-EXA 系列由日机装生产，可做血液透析滤过、血液滤过和血液透析；DBB-EXAESS 系列由威高日机装生产，2021 年上市。","d11");
  F("dialysis","cabinet","山外山 2025 年营收 8.07 亿元，同比增长 42.24%。","d12");
  F("dialysis","cabinet","山外山年报称其 2025 年中国血液透析机市场占有率 21.44%，排名第三，为国产品牌第一。","d54");
  F("dialysis","cabinet","山外山 SWS-4000、SWS-6000 系列血液透析机和 SWS-5000 系列 CRRT 设备 2026 年 2 月通过欧盟 MDR 认证。","d46");
  F("dialysis","cabinet","三鑫医疗血液净化系列收入由 2021 年 7.36 亿元增至 2025 年 13.61 亿元；公司总营收 2025 年为 16.40 亿元。","d13");
  F("dialysis","cabinet","宝莱特 2024 年主营业务收入 10.60 亿元。","d14");
  F("dialysis","dialyzer","财联社报道，2023 年威高血净在国内血液透析器市场份额为 32.5%。","d53");
  F("dialysis","dialyzer","外资厂商费森尤斯医疗、百特、贝朗、尼普洛等曾占据国内血液透析器械市场主要份额。","d23");
  F("dialysis","dialyzer","乐普医疗血液透析器 2026 年 7 月取得欧盟 MDR 2017/745 下的 CE 认证，由旧 MDD 框架过渡。","d47");
  F("dialysis","dialyzer","CONVINCE 试验显示，高剂量血液透析滤过与高通量血液透析相比，全因死亡率降低 23%。","d16");
  F("dialysis","bloodlines","FDA 2025 年 3 月提醒医疗机构，血液透析血路管供应出现中断。","d28");
  F("dialysis","air_detector","由于透析回路普遍使用空气检测报警系统，现代透析中的空气栓塞已极为罕见。","d29");
  F("dialysis","conc_jugs","国家药监局器审中心 2023 年发布《血液透析浓缩物注册审查指导原则（2023 年修订版）》等 6 项指导原则。","d45");
  F("dialysis","conc_jugs","FDA 召回记录：NxStage 一款双腔电解质液袋的小腔封边可能失效，导致液体溅到使用者面部。","d27");
  F("dialysis","patient_arm","2023 年全球肾衰竭需替代治疗（KFRT）病例约 459 万例。","d32");
  F("dialysis","patient_arm","据 CNRDS 数据，截至 2024 年底中国大陆在透患者 118.3 万例，其中血液透析 102.7 万例、腹膜透析 15.6 万例。","d37");
  F("dialysis","patient_arm","2024 年中国新增透析患者 220270 人，是 2011 年的 3 倍多。","d55");
  F("dialysis","patient_arm","过去十年中国终末期肾病照护可及性明显改善，需要与实际获得肾脏替代治疗的人数差距缩小。","d36");
  F("dialysis","patient_arm","据 USRDS 2022 年数据，美国约 55 万名透析患者中只有 2.4% 接受居家血液透析。","d33");
  F("dialysis","patient_arm","USRDS 2024 年度数据报告全文 2025 年 1 月发布。","d34");
  F("dialysis","fistula","一项 16717 名血透患者的研究中，内瘘/移植物使用比例由 2015 年 26.24% 升至 2024 年 35.77%，仅用中心静脉导管比例由 16.16% 降至 8.27%。","d35");
  F("dialysis","fistula","同一研究中，开始血透时 29.17% 的患者使用内瘘或移植物，70.83% 使用中心静脉导管。","d35");
  F("dialysis","cabinet","美国 CMS 把 2026 年 ESRD 预付制基础费率提高到 281.71 美元。","d38");
  F("dialysis","cabinet","CMS 2024 年 ESRD 预付制基础费率为 271.02 美元，透析机构总支付约增 2.1%。","d39");
  F("dialysis","cabinet","DaVita 称其相关实体在价值医疗项目中累计实现共享节余超过 2 亿美元。","d40");
  F("dialysis","patient_arm","湖南 2024 年统一规范“慢性肾功能衰竭”血液透析治疗的慢特病门诊待遇。","d44");
  F("dialysis_filter","fibers","透析器中空纤维膜可用纤维素，或聚砜、聚（芳）醚砜、聚苯撑、丙烯腈、聚酯聚合物合金、聚甲基丙烯酸甲酯等合成高分子。","d18");
  F("dialysis_filter","fibers","合成高分子膜，尤其聚砜和聚醚砜膜，以及中空纤维制造工艺的进步，使孔径分布、水力通透性和筛分特性更可控。","d22");
  F("dialysis_filter","fiber_wall","FX CorAL 600、800、1000（1.6、2.0、2.3 m²）纤维规格 210 µm、壁厚 40 µm，针对血液透析滤过优化。","d17");
  F("dialysis_filter","fiber_wall","FX CorAL 各型号超滤系数：40 型 28、120 型 94、600 型 60、1000 型 82 mL/h/mmHg。","d17");
  F("dialysis_filter","fiber_wall","FX CorAL 采用新的亲水膜，蛋白吸附更少、性能更持久、血液相容性更好。","d19");
  F("dialysis_filter","fiber_wall","Theranova 中截留量膜 2020 年获 FDA De Novo，目标是清除常规（500 Da–25 kDa）和较大中分子（25–45 kDa）。","d15");
  F("dialysis_filter","fiber_wall","山外山中空纤维膜纺丝技术在芯液中加入亲水抗凝改性剂，使其牢固结合在聚醚砜膜内表面。","d25");
  F("dialysis_filter","fibers","威高血净是国内较早在血液透析用中空纤维膜技术上取得突破的厂商之一。","d23");
  F("dialysis_filter","housing","威高血净原材料主要有聚砜、聚碳酸酯、聚氯乙烯、聚氨酯胶等，其中聚砜、聚碳酸酯和聚氨酯胶主要向境外采购。","d24");
  F("dialysis_filter","potting","聚氨酯胶是威高血净透析器的主要原材料之一，主要向境外采购。","d24");
  F("dialysis_filter","fibers","一项随机对照试验让在线后稀释血液透析滤过患者依次使用 FX CorAL 600、FX CorDiax 600 和贝朗 xevonta Hi 15，各 4 周。","d20");
  F("dialysis_filter","fibers","泰国一项随机对照试验评估两款中截留量透析器（Theranova 500、Elisio 21HX）复用的效果和安全性。","d21");
  F("dialysis_filter","housing","三鑫医疗的血液透析器（湿膜）是国家药监局批准的同品种第一张国产品牌注册证。","d26");
  F("dialysis_filter","housing","费森尤斯医疗圣文德尔工厂 1974 年建成，已成为全球最大的透析器生产和出口基地之一。","d51");
  F("dialysis_filter","fibers","三鑫医疗拟发可转债建设年产 1000 万束血液透析膜及 1000 万支血液透析器改扩建项目，尚需证监会注册。","d52");
  F("dialysis_circuit","arterial_line","FDA 2025 年 3 月提醒医疗机构血液透析血路管供应中断。","d28");
  F("dialysis_circuit","arterial_line","2024 年血液透析类耗材联盟集采范围包括透析（滤过）器、体外循环管路、动静脉瘘穿刺针等。","d42");
  F("dialysis_circuit","arterial_line","河南牵头的血液透析类耗材省际联盟集采涉及 56 家企业，中选产品平均降价 48.51%，广东 2024 年 7 月 1 日起执行。","d43");
  F("dialysis_circuit","arterial_line","中国医药报报道的一轮血透耗材集采共 176 个产品申报、157 个中选，中选率 89%，最高降幅 74%。","d42");
  F("dialysis_circuit","arterial_line","国家医保局 2024 年 4 月公布血液透析类医用耗材省际联盟采购中选产品清单。","d41");
  F("dialysis_circuit","pump_segment","三鑫医疗原材料主要有聚氯乙烯（PVC）、聚碳酸酯（PC）、聚醚砜（PES）、碳酸氢钠等。","d31");
  F("dialysis_circuit","arterial_line","三鑫医疗拟建年产 3000 万套血液透析管路生产线。","d52");
  F("dialysis_circuit","needles","三鑫医疗一次性使用透析用留置针是国家药监局批准的同品种第一张国产品牌注册证。","d26");
  F("dialysis_circuit","air_sensor","血液透析体外循环中会产生微气泡，并可能进入患者血路。","d30");
  F("dialysis_circuit","air_sensor","透析回路的空气检测报警系统让空气栓塞变得极为罕见。","d29");
  F("dialysis_circuit","pump_segment","山外山拥有透析管路抗凝涂层技术，用端基活化的肝素分子形成亲水抗凝涂层。","d25");
  F("dialysis_water","pretreat","Outset Medical 的 TabloCart 预过滤附件获 FDA 510(k)，可在水进入透析机前滤除沉积物和矿物质。","d8");
  F("dialysis_water","machines_row","截至 2024 年中国血液透析单位 8456 家，其中三级医院 2669 家、二级医院 4351 家、其他机构 1436 家。","d55");
  F("dialysis_water","machines_row","费森尤斯医疗截至 2025 年底在全球约 3600 家透析中心为 29.2 万多名患者服务。","d48");
  F("dialysis_water","machines_row","费森尤斯医疗 2023 年以来剥离 391 家机构，涉及约 1.26 万名员工、5.36 万名透析患者。","d49");
  F("dialysis_water","machines_row","DaVita 截至 2025 年底在 3242 家门诊透析中心（美国 2657 家）为约 29.5 万名患者提供服务。","d50");
  F("dialysis_water","chairs","美国约 55 万名透析患者中仅 2.4% 接受居家血液透析（USRDS 2022 年数据）。","d33");
  F("dialysis_water","conc_central","三鑫医疗计划扩大血液透析浓缩液、透析粉等产品产能。","d52");
  F("dialysis_water","conc_central","碳酸氢钠是三鑫医疗的主要原材料之一。","d31");
  S("dialysis","cabinet","费森尤斯医疗","德国巴特洪堡","透析机、透析器与透析服务","A","d2");
  S("dialysis","cabinet","Vantive（原百特肾科）","美国伊利诺伊","居家透析与重症","A","d3");
  S("dialysis","cabinet","日机装","日本","血液透析机","A","d5");
  S("dialysis","cabinet","山外山","中国重庆","血液透析机与 CRRT","A","d54");
  S("dialysis","cabinet","威高血净","中国山东","透析器、管路、透析机","A","d9");
  S("dialysis","cabinet","Quanta Dialysis Technologies","美国","居家血透系统","A","d7");
  S("dialysis","dialyzer","乐普医疗","中国北京","血液透析器","A","d47");
  S("dialysis","conc_jugs","NxStage（费森尤斯医疗旗下）","美国马萨诸塞","居家透析耗材","A","d27");
  S("dialysis_filter","fiber_wall","百特（现 Vantive）","美国","Theranova 中截留量膜","A","d15");
  S("dialysis_filter","fibers","三鑫医疗","中国江西","透析膜与透析器","A","d52");
  S("dialysis_filter","housing","费森尤斯医疗圣文德尔工厂","德国","透析器生产与出口","A","d51");
  S("dialysis_filter","fibers","旭化成医疗","日本","血液净化","A","d6");
  S("dialysis_circuit","arterial_line","威高血净","中国山东","血液透析管路","B","d23");
  S("dialysis_circuit","needles","三鑫医疗","中国江西","透析用留置针与管路","A","d26");
  S("dialysis_water","pretreat","Outset Medical","美国","Tablo 透析系统与预过滤","B","d8");
  S("dialysis_water","machines_row","DaVita","美国","透析服务","A","d50");
  T("2020-08","product","百特 Theranova 中截留量透析膜获 FDA De Novo。","d15");
  T("2023-04","reg","器审中心发布血液透析浓缩物注册审查指导原则（2023 年修订版）。","d45");
  T("2023-06","tech","CONVINCE 试验：高剂量血液透析滤过全因死亡率降低 23%。","d16");
  T("2023-10","reg","CMS 定 2024 年 ESRD 基础费率 271.02 美元。","d39");
  T("2024-01","reg","湖南统一血液透析慢特病门诊待遇。","d44");
  T("2024-04","reg","国家医保局公布血透耗材省际联盟集采中选清单。","d41");
  T("2024-05","product","Outset TabloCart 预过滤附件获 FDA 510(k)。","d8");
  T("2024-07","reg","血透耗材联盟集采在广东落地，平均降价 48.51%。","d43");
  T("2024-07","ind","费森尤斯医疗圣文德尔透析器工厂建厂 50 年。","d51");
  T("2024-11","product","Quanta 透析系统获 FDA 居家血透许可。","d7");
  T("2025-01","tech","USRDS 2024 年度数据报告全文发布。","d34");
  T("2025-02","ind","百特肾科业务以 Vantive 名义独立运营。","d3");
  T("2025-03","reg","FDA 提醒血液透析血路管供应中断。","d28");
  T("2025-04","ind","旭化成转让旭化成医疗多数股权。","d6");
  T("2025-05","ind","威高血净在上交所主板上市。","d53");
  T("2025-06","product","5008X 更新版获 FDA 510(k)，美国推广高容量血液透析滤过。","d1");
  T("2025-07","tech","CNRDS：2024 年底中国大陆在透患者 118.3 万例。","d37");
  T("2025-11","reg","CMS 定 2026 年 ESRD 基础费率 281.71 美元。","d38");
  T("2026-01","product","日机装 DBB-06 PRO 开始在美国销售。","d5");
  T("2026-02","reg","山外山血透机与 CRRT 设备获欧盟 MDR 认证。","d46");
  T("2026-07","reg","乐普医疗透析器取得 MDR CE 认证。","d47");
  T("2026-11","ind","Vantive 宣布向 Rockwell Medical 出售多数血透资产。","d4");
  TOPICS.dialysis={id:"dialysis",name:"血液透析机",en:"Hemodialysis machine",root:"dialysis",main:{"dialysis": "dialysis_filter"},tl:{"product": "产品与获批", "tech": "技术", "reg": "监管与支付", "ind": "产业"},tlTitle:"从集采到居家透析",tlSpan:"2020 年 – 2026 年 11 月",SRC,LEVELS,ORDER,TIMELINE};
})();
