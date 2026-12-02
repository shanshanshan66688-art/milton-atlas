/* 课题：磁共振 MRI。骨架在前，事实与供应商在后用 F()/S()/ST()/T() 逐条填入，每条引文都由程序回原文核对过。 */
(function(){
  const SRC={};
  const part=(id,name,en,qty,blurb,chain,take,drill)=>({id,name,en,qty,blurb,facts:[],chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup:[],rep:[],take,drill});
  const LEVELS={
   mri:{name:"磁共振成像系统",en:"Magnetic Resonance Imaging System",scale:"示意模型，通用造型，未按真实尺寸",view:[.55,.3,.8],
    intro:"磁共振主机像一台巨大的同心套筒。剖开圆润外罩，从外到里依次套着超导磁体、梯度线圈和体线圈三层圆筒。主磁体提供恒定强磁场，梯度线圈给空间编坐标，射频线圈负责收发信号。病床把人送入孔内，后方机柜与屏蔽房共同保障系统稳定运行。",
    stats:[],
    parts:[
     part("cover","外罩","Outer Cover","1 套","包在主机最外层的圆润壳体，把笨重的磁体、线束和冷却管全藏在里面，也帮着隔绝运行噪音。难在整套外罩不能含铁磁性金属，大曲面拼接要严密，日常拆装检修也得顺手。",["阻燃工程塑料、玻璃纤维、无磁紧固件", "大型吸塑或模压成型、表面喷涂与降噪装配", "磁共振主机整机总装与外观集成"],"外罩看着像普通塑料壳，实际直接关系到现场检修效率和隔音体验，也是整机工业设计最直观的门面。"),
     part("bore","扫描孔内衬","Bore Liner","1 个","贴在扫描孔最内壁的光滑薄筒，把受检者与后方的高压大电流线圈彻底隔开，还藏着照明和通风风道。难在既要极薄以留出更宽孔径，又要阻燃隔音、耐擦洗且绝不干扰射频信号。",["玻璃纤维增强树脂、医用抗菌表面涂层", "薄壁圆筒缠绕成型、风道灯槽加工与涂装", "磁共振主机孔腔内壁装配集成"],"孔径每宽一点都得从内衬和线圈厚度里挤出来，既要极薄又要隔热降噪，很考验整机的空间压缩功底。"),
     part("magnet","超导磁体","Superconducting Magnet","1 台","整机最重也最贵的大圆筒，靠浸在极低温液氦里的超导线圈产生长年不关的强大均匀磁场。难在磁场既要极强又要高度均匀，还要把接近绝对零度的内部牢牢锁温，防止超导突然失效。",["铌钛超导线材、无氧铜、低温不锈钢、液氦", "高精度超导绕线、真空固化、低温容器焊接与励磁", "磁共振主机核心总装与现场匀场调试"],"超导磁体是整机成本最高、制造周期最长的核心大件，能否稳定自产直接决定整机厂的毛利与供货节奏。","mri_magnet"),
     part("gradient","梯度线圈","Gradient Coil","1 套","套在主磁体内侧的铜绕组圆筒，在强磁场里高速通断大电流，用来给身体不同位置编上空间坐标。难在强电流撞上强磁场会带来剧烈抖动、巨大噪音和严重发热，结构极易疲劳。",["高纯无氧铜板、环氧树脂、玻璃纤维、冷却水管", "精密图案切割、多层立体贴合、真空环氧灌封", "磁共振主机磁体孔腔核心装配"],"扫描速度快不快、图像边缘会不会变形，很大程度看梯度性能，整机厂通常会把它和主磁体一起握在手里。","mri_gradient"),
     part("body_coil","体线圈","Body Coil","1 套","嵌在扫描孔内衬外侧的鸟笼状铜导体圆筒，负责发射射频脉冲唤醒人体内的氢原子核，也能接收回波信号。难在大空间内射频场必须发得均匀，还不能和旁边的梯度线圈互相串扰。",["高纯铜带与铜管、无磁高压射频电容、低损耗基板", "鸟笼导体精密加工、低损耗焊接与频点调谐", "磁共振扫描孔内衬组件与主机总装"],"体线圈是内置在孔壁里的发射天线，一旦装好就极难返修，对长期大功率耐受度和批量一致性要求极严。","mri_rf"),
     part("table","病床","Patient Table","1 套","用来托举并把受检者平稳送进扫描孔的电动检查床，床板既能上下升降，又能沿轴向精准步进定位。难在靠近强磁场的零件全不能带铁磁性，还要承重稳、运行安静、重复定位极准。",["复合材料床板、无磁驱动电机、精密无磁导轨", "复合床板铺层固化、无磁传动装配与定位校准", "磁共振整机机房安装与系统联动调试"],"病床看似普通机械件，但无磁驱动、可移动对接床和快速定位体验，直接影响医院每天能安排多少台次。"),
     part("head_coil","头线圈","Head Coil","1 个","扣在受检者头部外侧的半开笼形接收线圈，贴近成像部位才能把微弱的人体回波信号拾取清楚。难在狭小笼体里要密布多路接收单元，既要避免彼此串扰，又要兼顾视野通透和轻便。",["柔性高频电路板、无磁射频电容、低噪放大芯片", "多通道阵列布线、防串扰调谐与注塑壳体封装", "磁共振主机床面接口直连与临床选配"],"头线圈和各类部位线圈属于高附加值选配件，通道越多、贴合越轻便，越能拉高单机成交价和复购黏性。"),
     part("coldhead","冷头","Coldhead","1 台","插在主机顶部的低温制冷机，经由两根高压氦气管连到机房压缩机，把蒸发的氦气重新液化回流。难在接近绝对零度下常年昼夜运转，内部活塞与密封件必须极度耐磨且震动极微。",["稀土蓄冷材料、高精度耐磨密封件、无磁不锈钢件", "精密活塞配磨、低温阀体装配、检漏与制冷测试", "超导磁体顶部集成与机房制冷循环接入"],"冷头让现代磁共振基本告别频繁加注液氦，同时也是整机最典型的定期维保耗材，撑起售后维保稳定收入。"),
     part("cabinet","电子机柜","Electronics Cabinet","2 台","放在屏蔽房外设备间的立式机柜，装着梯度功放、射频功放、谱仪和电源，相当于整机的大脑和肌肉。难在超大功率输出与极微弱信号采集挤在一处，散热、抗干扰和同步要求都极高。",["大功率半导体开关、射频功放模块、高速采集板卡", "模块化机箱组装、液冷风冷管路集成与整柜联调", "磁共振设备间安装并与扫描间穿墙互联"],"电子机柜集中了整机最密集的功率电子和数字链路，把机柜做紧凑、做省电并省下机房面积，是迭代重点。"),
     part("rf_room","屏蔽房墙板","RF Shielded Room","1 套","把整个扫描室六面严密包起来的金属屏蔽舱，靠铜板或铜网墙体挡住外界手机与广播杂波，不让它们淹没微弱人体信号。难在门缝、观察窗、风口和穿墙线缆都不能留一丝电磁漏缝。",["高导电紫铜箔与铜网、镀锌钢板、波导窗、滤波器", "屏蔽墙板拼装、连续焊缝密封与穿墙接口施工", "医院磁共振机房土建改造与整机交付场地"],"屏蔽房属于机房基建配套，技术门槛不算最高但现场施工极易踩坑，一处接触不良就能拖慢整机验收进度。"),
     part("estop","磁体急停按钮","Emergency Quench Button","1 至 2 个","装在墙面醒目位置的红色紧急按键，用来在铁磁性物体吸附夹人等危急时刻，瞬间加热超导线圈让磁场迅速归零。难在既要保证一按必响绝不失灵，又要靠防误触结构杜绝随手误按。",["高可靠安全开关、防误触保护罩、抗干扰阻燃线缆", "冗余触发回路接线、安全模块封装与可靠性验证", "磁共振扫描间与操作间墙面安全系统集成"],"按钮本身不值钱，但按下一次就要排空大量液氦并停机多日重新励磁，是整机代价最高的一道物理保险。")
    ]},
   mri_magnet:{name:"超导磁体",en:"Superconducting Magnet",scale:"示意模型，超导磁体剖开",view:[.55,.3,.8],
    intro:"把超导磁体纵向剖开，就像剥开一只多层巨型保温瓶。最外层是高真空外壳，里面套着防辐射冷屏和装满液氦的内胆。主线圈、屏蔽线圈和匀场线圈浸在极低温液氦里维持零电阻，顶部连着冷头、服务塔与失超排气管，保证磁场长年稳定。",
    stats:[],
    parts:[
     part("cryostat","真空外壳","Vacuum Cryostat","1 个","包住整个超导磁体最外层的厚重金属筒，内部抽成高真空，像巨型保温瓶外壳一样阻断外界空气导热。难在焊缝极长却必须常年滴气不漏，同时扛住外界大气压力且整体不能带铁磁性。",["无磁低温不锈钢板、真空密封法兰、绝热拉杆", "大直径筒体卷圆焊接、精密机加工与氦质谱检漏", "超导磁体总装与低温系统抽真空封装"],"真空外壳决定了磁体的绝热寿命，一旦微漏导致真空变差，制冷机压不住热负荷，整台磁体就会频繁报警。"),
     part("thermal_shield","防辐射冷屏","Thermal Radiation Shield","1 套","悬空套在真空外壳和液氦容器之间的薄金属筒，连着冷头上一级，专门挡住常温外壳往里发出的热辐射。难在要靠高导热材料把整圈温度拉匀，还要在真空里稳妥吊挂且尽量减少导热点。",["高纯铝板或无氧铜板、多层镀铝绝热膜、低导热吊杆", "薄壁圆筒成型焊接、多层绝热包覆与导冷结构装配", "超导磁体低温恒温器中间层总装"],"冷屏看着像一层薄铝皮，实际拦下了绝大部分外界热辐射，是磁体实现低液氦消耗的关键隔热防线。"),
     part("helium_vessel","液氦容器","Helium Vessel","1 个","最内层的承压金属密闭容器，里面盛着极低温液氦，直接泡着所有超导线圈。难在接近绝对零度的剧烈冷缩下焊缝绝不能开裂，万一发生失超导致液氦瞬间气化膨胀，壳体也必须扛住高压。",["耐低温无磁不锈钢、低温特种焊丝、容器封头件", "低温压力容器成型、精密焊接与冷热冲击压力检验", "超导磁体线圈封装与恒温器内胆总装"],"液氦容器既是低温内胆又是高压安全壳，对特种焊接和材料低温韧性要求极高，直接关系整机运行安全。"),
     part("main_coils","主超导线圈","Main Superconducting Coils","数个","沿扫描孔轴向排开的一组超导大环，降温后进入零电阻状态，通一次电就能靠闭合电流长年维持强大主磁场。难在超导线材拉拔极难、绕线精度极高，通电后线圈排斥力极大必须牢牢锁死。",["铌钛多芯超导线、无氧铜稳定体、环氧树脂与骨架", "超导线精密绕制、超导接头低阻焊接与真空固化", "液氦容器内部定位安装与整机超导励磁"],"主线圈吃掉了超导磁体大半材料成本，上游超导线材供给高度集中，谁掌握稳定线材和绕线工艺谁就有主动权。"),
     part("shield_coils","屏蔽线圈","Active Shielding Coils","2 个","套在主线圈外围两端的反向超导大环，专门抵消往机房外面扩散的杂散磁场，把强磁场乖乖收在扫描室里。难在外径更大、受力更复杂，既要压住外部漏磁，又不能拉坏孔内磁场均匀度。",["大截面铌钛超导线材、高强无磁支撑环、低温绝缘料", "大直径超导线圈绕制、高精度同轴定位与真空固化", "超导磁体液氦容器外圈总装集成"],"主动屏蔽让磁共振不用在机房四周堆砌厚重铁墙，大幅压低医院装机承重和改造成本，如今已是行业标配。"),
     part("shim_coils","超导匀场线圈","Superconducting Shim Coils","1 组","贴在主线圈内侧的几组细超导绕组，像给磁场做精细调焦，专门修正主磁体制造和装配带来的细小磁场不均。难在要按复杂空间分布精准绕制并独立励磁，稍微走位就可能引发局部失超。",["细径超导线材、无磁精密骨架、超导开关与低温线", "复杂空间绕组绕制、极低阻超导点焊与独立励磁校准", "超导磁体液氦容器内侧精密装配"],"主磁体造得再准也难免有细微偏差，超导匀场把磁场均匀度再推高一大截，是高端成像清晰度的隐形功臣。"),
     part("shim_iron","无源匀场条","Passive Shim Trays","几十条","插在扫描孔内壁槽道里的一排细长托盘，里面按计算结果放入不同数量的小硅钢片，负责装机现场的最后一道精细补磁。难在机房钢筋会扭曲磁场，必须反复测绘并用算法算出每格配重。",["高磁导率硅钢片、无磁玻纤环氧托盘、耐温胶粘剂", "托盘精密开槽加工、磁场实测建模与硅钢片排布封装", "医院现场磁体装机调试与磁场验收"],"硅钢片材料很便宜，真正值钱的是背后的磁场测绘算法和装机经验，能替厂商省下大量现场反复拆装工时。"),
     part("helium","液氦","Liquid Helium","若干","灌在最内层容器里的极低温液体，负责把超导线圈温度牢牢压在临界点以下，让电流永远零损耗循环。难在氦气属于稀缺不可再生资源，沸点又极低，哪怕极微小漏热都会让它迅速蒸发。",["天然气提氦原料气、高纯氦气精制与低温液化气体", "深冷液化储运、低温杜瓦灌装与磁体现场预冷充注", "超导磁体励磁投运与医院后期补充维护"],"液氦价格波动大且高度依赖少数产地气源，尽量少用甚至走向无液氦磁体，已成为整个磁共振行业最明确的趋势。"),
     part("coldhead","冷头","Cryocooler Coldhead","1 台","从磁体顶部插进恒温器的两级低温制冷头，上一级拉低冷屏温度，更冷的下一级直接把蒸发的氦气冷凝成液体滴回去。难在要能不停磁场直接拆换检修，同时把机械震动隔绝在磁体之外。",["稀土磁性蓄冷颗粒、特种低温密封圈、无磁不锈钢缸", "两级气缸精密加工、蓄冷器装填与低温减振制冷测试", "超导磁体顶部冷头套筒安装与定期维保更换"],"磁体能不能多年不加液氦，全看冷头制冷余量和稳定性，长期以来高端冷头供给高度集中，是公认的稀缺部件。"),
     part("turret","服务塔","Service Turret","1 座","立在磁体顶部的方形接口座，充当极低温内部与常温外界之间的总通道，装有液氦加注口、液位监测和可插拔励磁引线。难在既要穿过冷层送入大电流，又要尽量减少顺着金属管往里传热。",["薄壁低导热不锈钢管、低温电流引线、液位传感器", "多通道真空套管焊接、低温气密封装与电气传感测试", "超导磁体顶部结构总装与现场励磁接口"],"服务塔把维护磁体的所有生命线聚在一处，设计不好就会变成最大的漏热短板，直接拖累整机长期保冷能力。"),
     part("quench_pipe","失超排气管","Quench Pipe","1 套","从服务塔向上弯出并直通室外的粗大排气管，万一磁体失超导致液氦瞬间爆沸成海量氦气，全靠它迅速排向室外。难在管路既要扛住极低温骤冷冲击和瞬间高压，又要避免弯头过多憋住气流。",["低温不锈钢波纹管、大口径金属管、防结露保温棉", "大口径管件弯制焊接、保温包覆与安全泄压片装配", "超导磁体顶部连接并贯穿医院机房直通室外"],"平时最好一辈子用不上，但机房改造里常因楼层走管困难卡住装机进度，这也是无液氦磁体受欢迎的现实推手。")
    ]},
   mri_gradient:{parent:"mri",name:"梯度线圈",en:"Gradient Coil",scale:"示意模型，梯度线圈拆开",view:[.55,.3,.8],
    intro:"把梯度圆筒逐层剥开，左右、上下和前后三个方向的铜绕组层层叠在环氧骨架上。最外侧裹着一层主动屏蔽绕组，层间埋着密密麻麻的冷却水管。大电流从一端的粗铜端子涌入，由机房里的梯度放大器高速驱动，一边精准定位一边扛住剧烈震动与发热。",
    stats:[],
    parts:[
     part("x_coil","X轴绕组","X-Axis Gradient Coil","1 组","贴在圆筒面上的马鞍形指纹状铜绕组，通电后在孔内拉出左右方向平滑变化的磁场坡度，专门给图像横向编坐标。难在大电流遇上强磁场会产生极强推拉力，铜片极易抖动发烫甚至疲劳开裂。",["高纯无氧铜板、高绝缘薄膜片、耐高温粘接胶料", "指纹图案精密切割、曲面压弯成型与精准定位贴合", "梯度线圈环氧骨架多层层压灌封总装"],"梯度绕组的走线图案直接决定磁场坡度直不直、切换快不快，背后的电磁逆向设计算法是各家不外传的看家手艺。"),
     part("y_coil","Y轴绕组","Y-Axis Gradient Coil","1 组","形状和横向绕组相近但旋转贴合在圆筒另一侧的指纹状铜绕组，用来建立上下方向的磁场坡度，负责图像纵向定位。难在两轴所处半径不同，必须精细配平电感和发热，否则图像容易歪斜。",["高纯无氧铜板、高绝缘云母与薄膜、特种环氧胶料", "指纹铜片精密切割、曲面成型加工与双轴同轴叠装", "梯度线圈环氧骨架整体真空浇注总装"],"看似只是把横向绕组转个角度，实际因层位不同带来散热和受力差异，两轴一致性好坏直接影响快速扫描画质。"),
     part("z_coil","Z轴绕组","Z-Axis Gradient Coil","1 组","沿圆筒轴向绕成两段电流相反的螺线管式铜绕组，用来在进出扫描孔方向拉出线性磁场变化，决定每一张切片落在哪儿。难在匝间距必须极其精准，且在频繁强脉冲冲击下绝不能轴向错位。",["空心或扁平无氧铜导体、耐高温绝缘漆、绑扎带", "数控精密绕线、反向双段串联焊接与层间绝缘固化", "梯度线圈多层复合圆筒核心结构装配"],"切片能切多薄、切得准不准，很大程度看轴向梯度线性度，用空心铜管直接通水散热是高功率梯度的常用做法。"),
     part("former","环氧骨架","Epoxy Former","1 个","用来撑起并整体包封所有梯度绕组与冷却管的硬质绝缘大圆筒，把多层铜片胶结成一块密不透风的实心整体。难在绝不能藏有一丁点气泡或裂纹，否则剧烈电磁力冲击下很快就会松脱打火。",["低收缩特种环氧树脂、高强玻璃纤维布、石英微粉", "玻纤缠绕成型、多层套叠合模与真空压力浸渍固化", "梯度线圈总成精加工并装入超导磁体孔腔"],"梯度线圈大半工艺功夫都在真空灌封里，材料配比和固化曲线稍有不稳，成品要么噪音超标，要么不久就内部开裂。"),
     part("shield_layer","主动屏蔽层","Active Shield Layer","1 套","裹在三轴主绕组最外圈的一组反向稀疏铜绕组，专门把往外泄露的梯度脉冲磁场抵消掉，不让它在冷屏金属筒上激出涡流。难在屏蔽电流会吃掉部分主梯度效率，必须在少耗电和消涡流间找平衡。",["高纯无氧铜板或铜条、绝缘玻纤布、环氧灌封料", "屏蔽绕组切割成型、高精度同轴套叠与一体灌封固化", "梯度线圈复合圆筒外层集成与磁体匹配装配"],"少了主动屏蔽，梯度一切换就会在磁体冷屏里激出大量涡流，不仅把图像拖出伪影，还会加热冷屏导致液氦猛蒸。"),
     part("cooling","冷却水路","Cooling Channels","多路","嵌在梯度各层绕组之间的细密冷却水管，靠持续循环的去离子水把大电流产生的海量热量迅速带走。难在管路既要紧贴发热铜片又绝不能渗漏导电，还要在极薄夹层里压低水阻防止局部过热。",["耐压绝缘高分子管或铜管、无磁快插接头、去离子水", "多层蛇形水路盘绕、灌封前保压检漏与流量均衡测试", "梯度线圈内部一体浇注并与机房水冷机对接"],"高端机型拼命把梯度功率往上拉，最终往往受限于散热，水路封死在环氧里无法返修，出厂前每条支路都得严查。"),
     part("terminal","接线端子","Power Terminals","1 排","伸出梯度圆筒一端的一排粗壮紫铜接头，负责把梯度放大器送来的超大脉冲电流和测温信号稳稳接进各层绕组。难在瞬时电流极大、变化极快，接头必须接触电阻极小、防松且做好高压绝缘。",["高导电无氧紫铜排、无磁高强螺栓、耐高压绝缘架", "大电流铜排折弯镀层、钎焊连接与高压温升检验", "梯度线圈尾部集成并对接扫描间穿墙大电流线缆"],"端子看着不起眼，却扛着整套梯度链路的全部脉冲电流，现场装机拧紧力矩不够或表面氧化，很容易引发过热停机。"),
     part("amplifier","梯度放大器","Gradient Power Amplifier","1 台","放在设备间的立式大功率电源柜，相当于驱动三轴梯度线圈的强力肌肉，能在极短时间内把大电流瞬间拉高又瞬间归零。难在大功率输出下还要把波形控得笔直，并高效回收电能、排走海量废热。",["大功率半导体开关器件、精密电流传感器、液冷散热板", "大功率逆变模块装配、高速闭环控制调校与满载老化", "磁共振设备间电子机柜集成并与梯度线圈互联"],"梯度系统能不能高速切换还不漂移，既看线圈更看放大器，大功率低噪声开关功放也是高端整机厂重点自研的环节。")
    ]},
   mri_rf:{parent:"mri",name:"射频系统",en:"RF System",scale:"示意模型，射频系统拆开",view:[.55,.3,.8],
    intro:"拆开射频系统，可以看到一条完整的发射加接收无线电链路。居中的鸟笼状体线圈负责向人体发射脉冲，外包屏蔽筒、内撑薄骨架；左侧柔性表面阵列贴近身体捕捉微弱回波，经前放与陷波器送出；右侧射频功放与谱仪分别主管大功率发射和数字解码。",
    stats:[],
    parts:[
     part("rungs","鸟笼导条","Birdcage Rungs","十余根","沿扫描孔轴向均匀排成一圈的铜质细杆，像鸟笼竖条一样围住成像区，让射频电流形成均匀的旋转电磁场。难在每根导条的尺寸、间距和损耗必须高度一致，稍有偏差画面就会出现明暗不均。",["高纯无氧铜带、镀银铜箔、低损耗柔性绝缘基板", "铜导体精密蚀刻冲压、防氧化镀层与等距定位装配", "磁共振体线圈鸟笼结构焊接与整筒总装"],"鸟笼结构是磁共振教科书级的经典天线，看似几根铜条，把大孔径下的射频场做得均匀又不烫人，全靠布局和精细调谐。"),
     part("end_rings","端环","End Rings","2 个","装在鸟笼前后两端的闭合铜环，把一圈竖直导条的首尾连成完整谐振回路，决定整个体线圈的工作频段。难在大功率发射时端环电流极高，既要压低自身发热损耗，又要避免被梯度激出涡流。",["高纯度无氧铜环坯料、无磁钎焊料、高频绝缘片", "端环精密成型、与导条低损焊接及防涡流切槽加工", "磁共振体线圈鸟笼主体结构精密装配"],"端环和导条共同构成大口径谐振腔，既要让射频电流畅通无阻，又要对低频梯度尽量隐身，制造时极考验切槽与焊接。"),
     part("capacitors","调谐电容","Tuning Capacitors","几十个","密密麻麻焊在端环和导条间隙上的陶瓷小方块，用来把线圈精准调到氢原子核的共振频率，并让能量顺畅送进人体。难在必须完全不含磁性金属、能扛住极高瞬时高压，发热后容值绝不漂移。",["高纯高频陶瓷介质、无磁纯铜与银钯电极材料", "多层陶瓷共烧、无磁端电极电镀与高压低损筛选", "磁共振体线圈与各类表面接收线圈电路板贴装"],"无磁高压高频电容单颗不起眼，却是射频线圈里的典型专用元件，长期由少数特种元件厂主导，直接影响损耗与寿命。"),
     part("rf_shield","射频屏蔽筒","RF Shield","1 个","包在鸟笼体线圈外侧的细密铜网薄筒，把射频能量牢牢关在扫描孔内，防止它往外跑并和梯度线圈互相打架。难在既要严密挡住高频射频波，又要放行低频梯度磁场，不能生出多余大涡流。",["极薄无氧铜箔、精密蚀刻铜网、特种低损耗绝缘膜", "精密错位开缝蚀刻、双面层压复合与圆筒贴合封装", "磁共振体线圈外层屏蔽集成与主机总装"],"给不同频率的电磁场做单向筛子，全靠双面错位开缝蚀刻工艺，屏蔽筒做得够薄够稳，才能同时保住信号与孔径空间。"),
     part("former","线圈骨架","Coil Former","1 个","托住鸟笼导条、端环和屏蔽筒的薄壁绝缘圆筒，保证所有铜导体在强震动和温升下丝毫不变形、不走位。难在材料必须完全无磁且几乎不吸收射频能量，还要足够薄和结实以留出宽敞孔径。",["低介电损耗玻纤布、特种环氧或低损耗工程塑料", "高精度芯模缠绕、恒温固化脱模与薄壁精密车削", "磁共振体线圈总成装配与扫描孔内壁集成"],"骨架如果射频损耗稍高，发射功率还没进人体就先变成了骨架热量，因此高端体线圈对低损耗复合管材极其挑剔。"),
     part("array_coil","表面线圈阵列","Surface Array Coil","1 套","像柔软毯子一样盖在人体局部的接收垫，里面排着许多微微交叠的小铜环，专门贴近皮肤捕捉极微弱的人体回波信号。难在众多小环紧挨着极易互相串扰，同时又要做得轻薄耐弯折且好擦洗。",["柔性高频电路板、高导电铜箔、医用防护泡棉与外壳", "多环交叠布局、防串扰精密调校与柔性防水耐久封装", "磁共振主机床面多通道接口直连与临床选配"],"毛毯式柔性阵列成了近年整机厂力推的新卖点，通道越多成像越快越清晰，也让专业第三方线圈厂拥有独立生存空间。"),
     part("preamps","低噪声前放","Low-Noise Preamplifiers","若干","紧挨着表面线圈边缘排成一排的小型放大电路，趁微弱回波信号还没在线缆里被淹没之前，第一时间把它放大提纯。难在自身电噪声必须压到极低，能在强磁场里工作，发射一来还要瞬间自保。",["低噪声射频晶体管芯片、无磁贴片元件、高频基板", "低损耗微带电路贴装、阻抗防串扰匹配与噪声逐路测试", "表面阵列线圈前端集成并与主机接收线缆互联"],"前放噪声底决定了最终图像够不够干净，好的低噪前放还能帮相邻线圈隔离串扰，是高通道阵列能否做稳的核心模块。"),
     part("cable_trap","电缆陷波器","Cable Trap","若干","套在接收线缆外皮上的小圆柱状滤阻器，专门拦住大功率发射时在电缆屏蔽层上感应出来的危险高频杂散电流。难在既要死死挡住跑偏的表面电流防止线缆发烫，又不能伤及缆芯里微弱的正常信号。",["无磁高频电容、高纯漆包铜线、低损耗骨架与护套", "同轴绕线或浮地谐振装配、频点调谐与绝缘注塑封装", "磁共振表面线圈引出电缆沿线串接装配"],"这颗小圆柱看着像普通磁环，却是射频安全的关键防线，一旦频点调偏或漏装，线缆在强射频场里发烫会引发严重隐患。"),
     part("tx_amp","射频功放","RF Power Amplifier","1 台","放在设备间的立式大功率射频机柜，把谱仪生成的微弱高频脉冲放大成强劲信号，送给体线圈激发人体氢原子核。难在极短时间内吐出极大瞬时功率，波形丝毫不失真，还能扛住线圈反射冲击。",["大功率射频场效应管、合路器、环形隔离器、液冷板", "多路固态功放合成、线性相位校准与高反射耐受测试", "磁共振设备间电子机柜集成并向扫描间体线圈馈电"],"磁场更强的机型需要更大发射功率甚至多通道独立发射，固态射频功放把功率拉高、把失真压低，是高端机型的分水岭。"),
     part("spectrometer","谱仪与接收通道","Spectrometer & Receiver","1 台","整套磁共振的指挥中枢和信号译码器，一边按极其精准的节拍发令控制梯度与射频，一边把多路回波数字采集后送去重建图像。难在时序抖动必须极小，多路通道相位高度一致且不怕强电干扰。",["高速模数与数模转换芯片、可编程逻辑芯片、高稳晶振", "高速多层精密板卡贴装、光纤互联整合与整机时序联调", "磁共振设备间核心机柜集成并对接图像重建主机"],"谱仪把控制与数字接收高度集成，甚至将数字化前移到床边用光纤回传，已成为整机厂拉开画质与升级速度的核心平台。")
    ]}
  };
  const ORDER=["mri", "mri_magnet", "mri_gradient", "mri_rf"];
  const TIMELINE=[];
  const P=(lv,id)=>{const p=LEVELS[lv].parts.find(x=>x.id===id); if(!p) throw new Error('no part '+lv+'/'+id); return p;};
  const add=(id,t,p,d,u,k,sum)=>{SRC[id]={t,p,d,u,k,sum};};
  const F=(lv,id,text,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.facts.push([text,src]);};
  const S=(lv,id,co,region,role,conf,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.sup.push([co,region,role,conf,a]);};
  const ST=(lv,val,label,src)=>{if(!SRC[src])throw new Error('no src '+src); LEVELS[lv].stats.push([val,label,src]);};
  const T=(date,lv,text,src)=>{if(!SRC[src])throw new Error('no src '+src); TIMELINE.push([date,lv,text,src]);};

  add("m1","西门子医疗：MAGNETOM Terra.X 获 FDA 批准","Siemens Healthineers","2024-03-27","https://www.siemens-healthineers.com/en-us/press-room/press-releases/magnetom-terra-x-fda-clearance","官方","前代 Terra 是 2017 年全球首台临床 7T。");
  add("m2","西门子医疗：MAGNETOM Cima.X 获 FDA 批准","Siemens Healthineers","2024-01-04","https://www.siemens-healthineers.com/en-us/press-room/press-releases/magnetom-cima-x-fda-clearance","官方","梯度 200 mT/m、切换率 200 T/m/s。");
  add("m3","飞利浦：BlueSeal 少氦磁体","Royal Philips","2024-02-28","https://www.philips.com/a-w/about/news/archive/standard/news/press/2024/philips-extends-leadership-in-virtually-helium-free-mri-with-more-than-1000-systems-installed-expanding-patient-access-worldwide.html","官方","首个 1.5T 全密封磁体，液氦为传统的 0.5%。");
  add("m4","飞利浦：BlueSeal XE Ultra 发布","Royal Philips","2026-11-30","https://www.philips.com/a-w/about/news/archive/standard/news/press/2026/philips-introduces-blueseal-xe-ultra-the-industry-s-highest-gradient-performance-helium-free-1-5t-mri.html","官方","梯度 46 mT/m、切换率 240 T/m/s。");
  add("m5","佳能医疗：AiCE 用于 3T 获 FDA 批准","Canon Medical Systems USA","2020-03-18","https://us.medical.canon/news/press-releases/2020/03/18/3323/","官方","深度学习重建用于 Vantage Galan 3T。");
  add("m6","佳能医疗：Vantage Fortian 发布","Canon Medical Systems","2021-11-29","https://us.medical.canon/news/press-releases/2021/11/29/3598/","官方","开放孔径 1.5T。");
  add("m7","联影：uMR Jupiter 5T 获 FDA 批准","United Imaging","2024-05-01","https://usa.united-imaging.com/news/press/united-imaging-receives-fda-clearance-for-breakthrough-5t-mri-system","官方","首个获批全身应用的超高场系统。");
  add("m8","联影：uMR OMEGA 获 FDA 批准","United Imaging","2020-05-26","https://usa.united-imaging.com/news/press/united-imaging-umr-omega-cleared-by-fda-available-in-u-s-market","官方","75 厘米超宽孔径。");
  add("m9","中国日报网：东软首款双能 3.0T 发布","中国日报网","2023-12-20","https://ex.chinadaily.com.cn/exchange/partners/82/rss/channel/cn/columns/j3u3t6/stories/WS6582cef1a310c2083e413dae.html","媒体","NeuMR Universal。");
  add("m10","健康报：加力支持医疗等设备更新","福建省卫生健康委员会","2024-07-26","https://wjw.fujian.gov.cn/xxgk/gzdt/mtbd/202407/t20240726_6489904.htm","媒体","约 3000 亿元超长期特别国债。");
  add("m11","西门子医疗：牛津 2.5 亿英镑磁体工厂","Siemens Healthineers","2024-05-09","https://www.siemens-healthineers.com/en-ie/press-room/press-features/oxford-facility-announcement","官方","少用液氦的磁体技术。");
  add("m12","西门子医疗：MAGNETOM Free.Max 获 FDA 批准","Siemens Healthineers","2021-07-06","https://www.siemens-healthineers.com/en-us/press-room/press-releases/fdaclearsmagnetomfreemax.html","官方","80 厘米宽孔径，液氦不足 1 升。");
  add("m13","西门子医疗：Free.XL 介入磁共振获 FDA 批准","Siemens Healthineers","2026-11-29","https://www.siemens-healthineers.com/en-us/press-room/press-releases/magnetom-free-xl-fda-clearance","官方","DryCool 设计无需失超管。");
  add("m14","GE 医疗：SIGNA MAGNUS 获 FDA 批准","GE HealthCare","2024-11-13","https://www.gehealthcare.com/en-us/about/newsroom/press-releases/ge-healthcare-receives-fda-clearance-for-head-only-signa-magnus-3-0t-mri-system","官方","头部专用非对称梯度线圈。");
  add("m15","GE 医疗：超高场与 AI 重建","GE HealthCare","2021-05-13","https://www.gehealthcare.com/en-us/about/newsroom/press-releases/air-recon-dl-receives-fda-510k-clearance-on-signa-7t","官方","检查时间缩短 30–50%。");
  add("m16","Hyperfine：Optive AI 获 FDA 批准","Hyperfine, Inc.","2026-08-20","https://www.hyperfinemri.com/about/news/press-release-hyperfine-announces-fda-clearance-of-the-next-optive-ai-software-further-enhancing-image-quality-clinical-utility-and-ease-of-use-of-the-swoop-system-across-care-settings","官方","便携式脑部磁共振的第二套获批软件。");
  add("m17","24x7 Magazine：飞利浦申报无液氦 3.0T","24x7 Magazine","2026-11-18","https://24x7mag.com/medical-equipment/imaging-equipment/mri/philips-files-fda-clearance-helium-free-3-0t-mri-system/","媒体","BlueSeal 1.5T 装机超 2500 台。");
  add("m18","飞利浦 2025 年全年业绩","Royal Philips","2026-02-10","https://www.philips.com/a-w/about/news/archive/corpcomms/news/press/2026/philips-fourth-quarter-results-2025.html","官方","集团销售 178 亿欧元。");
  add("m19","联影：ISMRM 2025 展示","United Imaging","2025-05-19","https://usa.united-imaging.com/news/press/united-imaging-emphasizes-differentiated-technology-at-ismrm-2025","官方","全身 8 通道并行发射线圈。");
  add("m20","Luvata：超导线材","Luvata","2025-10-24","https://luvata.com/products/superconducting-wire-cable/","官方","铌钛与铌三锡线材。");
  add("m21","中证网：西部超导 2025 年报","中国证券报·中证网","2026-04-23","https://www.cs.com.cn/ssgs/01/2026/04/23/detail_2026042310006519.html","媒体","NbTi 铸锭到超导磁体全流程。");
  add("m22","财联社：联影医疗 2025 年业绩","财联社","2026-04-30","https://www.cls.cn/detail/2360390","媒体","交付超 500 台核磁系统。");
  add("m23","每日经济新闻：高端磁共振","每日经济新闻","2021-04-13","https://www.nbd.com.cn/articles/2021-04-13/1695424.html","媒体","西门子深圳贡献全球三分之一装机。");
  add("m24","Radiology Today：更安静的 MRI","Radiology Today","2013-12-01","http://www.radiologytoday.net/turn-down-the-volume-vendors-pursue-quieter-mri-systems/","媒体","传统扫描仪噪声可超 110 分贝。");
  add("m25","联影医疗 2025 年年度报告","上海联影医疗科技股份有限公司（2025年年度报告）","2026-04-29","https://money.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=688271&id=12249293","官方","MR 收入 45.48 亿元。");
  add("m26","GE 医疗 2025 年全年业绩","GE HealthCare","2026-02-04","https://www.gehealthcare.com/en-us/about/newsroom/press-releases/ge-healthcare-reports-fourth-quarter-and-full-year-2025-financial-results","官方","营收 206 亿美元。");
  add("m27","GE 医疗：三款 MR 新品获 FDA 批准","GE HealthCare","2026-02-19","https://www.gehealthcare.com/en-us/about/newsroom/press-releases/ge-healthcare-achieves-mri-portfolio-milestone-with-fda-clearances-for-next-generation-signa-mri-technology-designed-to-enhance-precision-imaging-and-clinical-efficiency","官方","SIGNA Sprint、SIGNA Bolt。");
  add("m28","GE 医疗：SIGNA 7.0T 获 FDA 批准","GE Healthcare","2020-11-10","https://www.gehealthcare.com/en/about/newsroom/press-releases/bringing-ultra-high-field-mr-imaging-from-research-to-clinical-signa70t-fda-cleared","官方","当时功率最高的获批 MRI。");
  add("m29","健信超导：问询回复（市占率）","宁波健信超导科技股份有限公司（科创板二轮审核问询函回复）","2025-09-18","http://vip.stock.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=688805&id=11467918","官方","超导磁体全球第五、国内第二。");
  add("m30","健信超导：问询回复（无液氦）","宁波健信超导科技股份有限公司（科创板二轮审核问询函回复）","2025-09-18","http://vip.stock.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=688805&id=11467918","官方","无需液氦，失超后可自动恢复。");
  add("m31","健信超导：问询回复（客户）","宁波健信超导科技股份有限公司（科创板二轮审核问询函回复）","2025-09-18","http://vip.stock.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=688805&id=11467918","官方","1.5T 无液氦整机厂商向其采购磁体。");
  add("m32","GE 医疗：HyperG 梯度","GE HealthCare","2024-11-13","https://www.gehealthcare.com/en-us/about/newsroom/press-releases/ge-healthcare-receives-fda-clearance-for-head-only-signa-magnus-3-0t-mri-system","官方","300 mT/m、750 T/m/s。");
  add("m33","联影医疗年报：梯度技术","上海联影医疗科技股份有限公司（2025年年度报告）","2026-04-29","https://money.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=688271&id=12249293","官方","梯度线圈与梯度功放自研。");
  add("m34","学术论文：单轴梯度插件","Magnetic Resonance in Medicine (PubMed Central / NIH)","2021-06","https://pmc.ncbi.nlm.nih.gov/articles/PMC8244051/","媒体","临床梯度 40–80 mT/m。");
  add("m35","辽宁卫健委：配置许可目录 2023 年版解读","辽宁省卫生健康委员会","2023-03-21","https://wsjk.ln.gov.cn/wsjk/index/syxwxx/zcjd/2023032114051244325/index.shtml","官方","1.5T 及以上 MRI 调出管理品目。");
  add("m36","老河口市：设备采购中标公告","老河口市人民政府门户网站","2024-05-30","http://lhk.gov.cn/zwgk/zdgk/cgzb/zfcg1/202405/t20240530_3618131.shtml","官方","3.0T MAGNETOM Lumina 单价 1794.8 万元。");
  add("m37","西门子医疗中国：深圳基地追加投资","西门子医疗中国","2023-05-22","https://www.siemens-healthineers.cn/press-room/press-releases/siemens-healthineers-announces-over-1-billion-rmb-additional-investment-to-establish-new-state-of-art-research-and-manufacturing-site-in-shenzhen","官方","零部件本土化率 80%。");
  add("m38","天津港保税区：GE 医疗天津基地","天津港保税区管理委员会","2026-04-21","https://www.tjftz.gov.cn/contents/6302/379575.html","官方","全球每两台有一台产自天津。");
  add("m39","经济参考报：万东医疗","经济参考报（新华网）","2026-04-14","http://jjckb.xinhuanet.com/20260414/d05d993afe76468a88bb50b897744ab2/c.html","媒体","2022 年推出无液氦磁共振。");
  add("m40","经济参考报：液氦依赖","经济参考报（新华网）","2026-04-14","http://jjckb.xinhuanet.com/20260414/d05d993afe76468a88bb50b897744ab2/c.html","媒体","进口依赖度 80%–90%。");
  add("m41","行业资料：失超管与应急通风","Quality Shielding","2026-05-27","https://www.qualityshielding.com/knowledge-base/mri-quench-pipe-emergency-ventilation","自媒体","失超时磁能迅速转为热。");
  add("m42","西门子医疗：Deep Resolve","Siemens Healthineers","2022-07-13","https://www.siemens-healthineers.com/press/releases/deepresolve","官方","深度学习重建，缩短扫描。");
  add("m43","联影：uMR Ultra","United Imaging","2025-05-19","https://usa.united-imaging.com/news/press/united-imaging-emphasizes-differentiated-technology-at-ismrm-2025","官方","192 个接收通道。");
  add("m44","联影医疗年报：射频线圈","上海联影医疗科技股份有限公司（2025年年度报告）","2026-04-29","https://money.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=688271&id=12249293","官方","高通道接收线圈。");
  add("m45","中国日报网：东软射频方案","中国日报网","2023-12-20","https://ex.chinadaily.com.cn/exchange/partners/82/rss/channel/cn/columns/j3u3t6/stories/WS6582cef1a310c2083e413dae.html","媒体","隔断回传到射频放大器的电流。");
  add("m46","西门子医疗：Terra.X 并行发射","Siemens Healthineers","2024-03-27","https://www.siemens-healthineers.com/en-us/press-room/press-releases/magnetom-terra-x-fda-clearance","官方","首台临床 8 通道并行发射。");
  add("m47","佳能医疗：Pianissimo 降噪","Canon Medical Systems USA","2023-10-03","https://us.medical.canon/products/magnetic-resonance/technology/pianissimo/","官方","真空腔包住超薄梯度线圈。");
  add("m48","西门子医疗：Quiet Suite","Siemens Healthineers","2025-08-25","https://www.siemens-healthineers.com/en-us/magnetic-resonance-imaging/mr-quiet","官方","从梯度切换源头降噪。");
  add("m49","西门子医疗：Free.Max 磁体","Siemens Healthineers","2021-07-06","https://www.siemens-healthineers.com/en-us/press-room/press-releases/fdaclearsmagnetomfreemax.html","官方","液氦不足 1 升。");
  add("m50","湖南招标网：湘潭市中心医院中标公告","湖南招标网（湖南省招标有限责任公司）","2025-11-04","http://www.hnbidding.com/jyxx/003004/20251104/003e5240-c2d2-429d-b86a-a91c7f231b41.html","媒体","3.0T 1829.9 万元，1.5T 1078.8 万元。");
  add("m51","国家医保局：放射检查价格立项指南","国家医疗保障局","2024-11-25","https://www.nhsa.gov.cn/art/2024/11/25/art_201_14760.html","官方","整合为 26 项。");
  add("m52","Collective Minds：全球 MRI 使用","Collective Minds Radiology","2026-10-15","https://collectiveminds.health/articles/number-of-mri-scans-per-year-worldwide-overview-of-global-mri-utilization","自媒体","日本每百万人 57.39 台。");
  add("m53","中新网：西门子深圳新基地","中国新闻网","2025-01-16","https://www.chinanews.com.cn/cj/2025/01-16/10354548.shtml","媒体","含 DryCool 磁体，投资逾 10 亿元。");
  add("m54","新华网：GE 医疗天津创新中心","新华网","2025-12-17","http://tj.news.cn/20251217/8eafc1bbfb334b339bb905abbf2555e3/c.html","媒体","美国以外唯一系统级磁共振研发基地。");
  add("m55","科创板日报：健信超导 IPO 受理","财联社（科创板日报）","2025-05-09","https://www.cls.cn/detail/2027210","媒体","超导磁体、永磁体、梯度线圈。");
  add("m56","GE 医疗：SIGNA Champion","GE HealthCare","2023-11-26","https://www.gehealthcare.com/en/about/newsroom/press-releases/ge-healthcare-unveils-signa-champion-wide-bore-mri-system","官方","1.5T 宽孔径。");
  ST("mri","45.48 亿元","联影 2025 年 MR 业务收入（公司公告）","m25");
  ST("mri","1794.8 万元","3.0T 磁共振公开中标单价（政府文件）","m36");
  ST("mri","57.39","日本每百万人 MRI 台数（媒体）","m52");
  ST("mri","80%","西门子深圳基地零部件本土化率（公司公告）","m37");
  ST("mri_magnet","0.5%","BlueSeal 液氦用量占传统系统（公司公告）","m3");
  ST("mri_magnet","<1 升","Free.Max 磁体液氦用量（公司公告）","m49");
  ST("mri_magnet","700 万升+","BlueSeal 1.5T 累计节约液氦（媒体）","m17");
  ST("mri_magnet","80%–90%","我国液氦进口依赖度（媒体）","m40");
  ST("mri_gradient","200 mT/m","Cima.X 梯度幅值（公司公告）","m2");
  ST("mri_gradient","300 mT/m","头部专用 HyperG 梯度幅值（公司公告）","m32");
  ST("mri_gradient","40–80 mT/m","临床常见梯度幅值（学术论文）","m34");
  ST("mri_gradient","110 dB+","传统磁共振噪声（媒体）","m24");
  ST("mri_rf","192","uMR Ultra 接收通道（公司公告）","m43");
  ST("mri_rf","8","Terra.X 并行发射通道（公司公告）","m46");
  ST("mri_rf","30–50%","AI 重建缩短检查时间（公司公告）","m15");
  ST("mri_rf","5T","首个配全身 8 通道多发射的场强（公司公告）","m7");
  F("mri","cover","西门子医疗与飞利浦分别是全球第一大和第三大 MRI 设备厂商（健信超导问询回复引述）。","m30");
  F("mri","cover","联影医疗 2025 年 MR 业务收入 45.48 亿元，同比增长 42.46%。","m25");
  F("mri","cover","联影医疗 2025 年完成 50 多项核心部件国产替代与量产切换，冷磁发运覆盖近 70 个国家和地区，交付超 500 台核磁系统。","m22");
  F("mri","cover","GE 医疗 2025 年营收 206 亿美元，增长 4.8%，影像等业务带动增长。","m26");
  F("mri","cover","飞利浦 2025 年集团销售 178 亿欧元，可比增长 2%。","m18");
  F("mri","magnet","联影 uMR Jupiter 5T 获 FDA 批准，是首个获批全身应用的超高场系统。","m7");
  F("mri","magnet","西门子医疗 Terra.X 是 2017 年推出的全球首台临床 7T 磁共振 Terra 的后继机型。","m1");
  F("mri","magnet","GE 医疗 SIGNA 7.0T 获 FDA 510(k) 批准，当时是功率最高的获批 MRI。","m28");
  F("mri","bore","联影 uMR OMEGA 采用 75 厘米超宽孔径，公司称为全球首个。","m8");
  F("mri","bore","西门子医疗 MAGNETOM Free.Max 是 80 厘米宽孔径系统，便于肥胖和幽闭恐惧患者检查。","m12");
  F("mri","bore","西门子医疗介入磁共振 Free.XL 有 100 厘米喇叭形孔口，便于医生做穿刺介入。","m13");
  F("mri","bore","佳能医疗在 RSNA 2021 发布开放孔径 1.5T 系统 Vantage Fortian。","m6");
  F("mri","bore","GE 医疗 SIGNA Champion 是 1.5T 宽孔径系统，定位扩大患者可及性。","m56");
  F("mri","cover","GE 医疗 1.5T SIGNA Sprint（Freelium 密封磁体）和 3T SIGNA Bolt 获 FDA 批准。","m27");
  F("mri","cover","东软医疗发布首款双能 3.0T 磁共振 NeuMR Universal，称实现 1.5T 到 3.0T 全部核心技术自主可控。","m9");
  F("mri","head_coil","Hyperfine 便携式脑部磁共振 Swoop 的 Optive AI 软件获 FDA 批准，是新一代 Swoop 推出后第二套获批软件。","m16");
  F("mri","cabinet","2023 年版大型医用设备配置许可目录把 1.5T 及以上磁共振调出管理品目。","m35");
  F("mri","cabinet","国家发改委、财政部统筹约 3000 亿元超长期特别国债，支持包括医疗在内的大规模设备更新。","m10");
  F("mri","cabinet","国家医保局放射检查价格立项指南把现行项目整合为 26 项，由各省制定统一价格基准。","m51");
  F("mri","cabinet","湖北老河口 2024 年中标公告：西门子深圳产 3.0T MAGNETOM Lumina 单价 1794.8 万元，1.5T MAGNETOM Mica 843.4 万元。","m36");
  F("mri","cabinet","湘潭市中心医院 2025 年设备更新中标：3.0T（MAGNETOM Vida 等）1829.9 万元，1.5T（uMR 680 等）1078.8 万元。","m50");
  F("mri","table","按 Statista 数据，日本每百万人有 57.39 台 MRI，美国 37.99 台，韩国 35.48 台。","m52");
  F("mri","cover","西门子深圳磁共振基地生产的零部件本土化率达 80%，整机累计发货 8000 台。","m37");
  F("mri","cover","西门子医疗全球每三台磁共振装机中有一台来自深圳 SSMR，其 80% 原材料来自中国本地供应商。","m23");
  F("mri","cover","天津保税区称，GE 医疗全球销售的磁共振设备每两台就有一台产自天津。","m38");
  F("mri","cover","GE 医疗天津磁共振东半球总部创新中心投运，是其美国以外唯一的系统级磁共振研发基地，聚焦磁体、梯度、线圈与 AI。","m54");
  F("mri","cover","西门子深圳新研发制造基地投资逾 10 亿元，最迟 2027 年底投产，承担磁共振核心部件包括 DryCool 超导磁体的研发生产。","m53");
  F("mri_magnet","helium_vessel","飞利浦 BlueSeal 是业内首个 1.5T 全密封磁体，液氦用量只有传统飞利浦系统的 0.5%。","m3");
  F("mri_magnet","helium","飞利浦称 BlueSeal 1.5T 全球装机超过 2500 台，累计节约液氦超过 700 万升；其无液氦 3.0T 已向 FDA 申报。","m17");
  F("mri_magnet","helium","西门子医疗 MAGNETOM Free.Max 的新磁体用液氦不到 1 升。","m49");
  F("mri_magnet","quench_pipe","西门子医疗 Free.XL 的 DryCool 零加注液氦设计不需要失超管，选址更灵活。","m13");
  F("mri_magnet","quench_pipe","失超是超导线圈一段失去超导态、变成电阻，储存的磁能迅速转为热。","m41");
  F("mri_magnet","helium","全球 90% 以上液氦储量集中在美国、卡塔尔等少数国家，我国液氦进口依赖度达 80%–90%；传统磁体一次失超可损耗数百至上千升液氦。","m40");
  F("mri_magnet","cryostat","万东医疗称 2022 年推出全球首台 100% 无液氦磁共振，现已迭代到第三代。","m39");
  F("mri_magnet","cryostat","无液氦超导磁体无需液氦、失超后可自动恢复、可远程控制维护，更适合液氦稀缺、维护能力不足的新兴市场。","m30");
  F("mri_magnet","cryostat","西门子医疗 1.5T 无液氦 MRI 自 2025 年起陆续取得 NMPA 和 FDA 注册。","m30");
  F("mri_magnet","main_coils","健信超导 2024 年 MRI 超导磁体全球装机市占率第五、国内企业第二，是全球最大的超导磁体独立供应商。","m29");
  F("mri_magnet","main_coils","已推出 1.5T 无液氦磁共振的整机厂商客户主要向健信超导采购超导磁体。","m31");
  F("mri_magnet","main_coils","健信超导产品包括超导磁体、永磁体和梯度线圈，约占 MRI 核心部件成本的一半。","m55");
  F("mri_magnet","main_coils","西部超导是目前国际上唯一覆盖 NbTi 铸锭、棒材、超导线材到超导磁体全流程的企业，2025 年营收 52.26 亿元。","m21");
  F("mri_magnet","main_coils","Luvata 生产铌钛（NbTi）低温超导线和铌三锡（Nb3Sn）复合线。","m20");
  F("mri_magnet","cryostat","西门子医疗投资 2.5 亿英镑在英国北牛津郡建超导磁体工厂，主打少用液氦、更轻更易安装的技术。","m11");
  F("mri_gradient","x_coil","西门子医疗 Cima.X 的 Gemini 梯度幅值 200 mT/m、切换率 200 T/m/s。","m2");
  F("mri_gradient","former","GE 医疗 SIGNA MAGNUS 用头部专用的非对称梯度线圈，内径缩小换来更高梯度性能。","m14");
  F("mri_gradient","z_coil","SIGNA MAGNUS 的 HyperG 梯度达到 300 mT/m、750 T/m/s。","m32");
  F("mri_gradient","x_coil","临床磁共振梯度一般为 40–80 mT/m、切换率 200 T/m/s。","m34");
  F("mri_gradient","amplifier","飞利浦 BlueSeal XE Ultra 梯度幅值 46 mT/m、切换率 240 T/m/s。","m4");
  F("mri_gradient","shield_layer","传统磁共振噪声可超过 110 分贝，接近风镐。","m24");
  F("mri_gradient","former","佳能医疗 Pianissimo 用真空腔包住超薄梯度线圈来抑制噪声。","m47");
  F("mri_gradient","amplifier","西门子医疗 Quiet Suite 从源头处理急剧的梯度切换来降噪。","m48");
  F("mri_gradient","amplifier","联影具备多尺寸梯度线圈和高精度高功率梯度功率放大器的研制能力。","m33");
  F("mri_gradient","amplifier","联影 uMR Ultra 梯度 100 mT/m、切换率 200 T/m/s。","m43");
  F("mri_gradient","amplifier","东软 Unicorn 双能梯度打破传统梯度放大器设计，采用 N+1 储能模块和聚能模块架构。","m45");
  F("mri_rf","rungs","西门子医疗 Terra.X 是全球首台临床 8 通道并行发射磁共振。","m46");
  F("mri_rf","rungs","联影在 ISMRM 2025 展示业内首个全身 8 通道并行发射线圈。","m19");
  F("mri_rf","tx_amp","uMR Jupiter 是市面上首个配备全身 8 通道多发射的系统。","m7");
  F("mri_rf","spectrometer","联影 uMR Ultra 配 192 个接收通道。","m43");
  F("mri_rf","array_coil","联影具备适用于人体各部位的高通道射频接收线圈设计和制造技术。","m44");
  F("mri_rf","tx_amp","东软 NeuMR Universal 智能监测射频线圈电流，并隔断回传到射频放大器的电流，保证输出稳定。","m45");
  F("mri_rf","spectrometer","西门子医疗 Deep Resolve 用深度学习重建，可在显著缩短扫描时间的同时降噪。","m42");
  F("mri_rf","spectrometer","GE 医疗 AIR Recon DL 用全部原始数据做深度学习重建，临床反馈检查时间缩短 30–50%。","m15");
  F("mri_rf","spectrometer","佳能医疗 AiCE 深度学习重建获 FDA 批准用于 Vantage Galan 3T。","m5");
  S("mri","cover","西门子医疗","德国","整机，深圳与英国有磁体制造","A","m30");
  S("mri","cover","GE 医疗","美国","整机，天津为磁共振东半球总部","A","m38");
  S("mri","cover","飞利浦","荷兰","整机，BlueSeal 少氦磁体","A","m3");
  S("mri","cover","佳能医疗","日本","整机，Vantage 系列","A","m6");
  S("mri","cover","联影医疗","中国","整机，1.5T 到 5T","A","m25");
  S("mri","cover","东软医疗","中国","整机，NeuMR 系列","B","m9");
  S("mri","cover","万东医疗","中国","整机，无液氦磁共振","B","m39");
  S("mri","head_coil","Hyperfine","美国","便携式脑部磁共振","A","m16");
  S("mri_magnet","main_coils","西部超导","中国","NbTi 铸锭、超导线材与超导磁体","B","m21");
  S("mri_magnet","main_coils","Luvata","—","NbTi 与 Nb3Sn 超导线材","A","m20");
  S("mri_magnet","main_coils","健信超导","中国","超导磁体、永磁体（独立供应商）","A","m29");
  S("mri_magnet","cryostat","西门子医疗（牛津）","英国","少氦超导磁体工厂","A","m11");
  S("mri_gradient","former","健信超导","中国","梯度线圈","B","m55");
  S("mri_gradient","amplifier","联影医疗","中国","梯度线圈与梯度功放","A","m33");
  S("mri_gradient","amplifier","东软医疗","中国","双能梯度系统","B","m45");
  S("mri_rf","array_coil","联影医疗","中国","高通道接收线圈、并行发射线圈","A","m44");
  S("mri_rf","tx_amp","东软医疗","中国","多源发射方案","B","m45");
  S("mri_rf","rungs","西门子医疗","德国","临床 8 通道并行发射","A","m46");
  T("2017","product","西门子医疗 Terra 成为全球首台临床 7T。","m1");
  T("2020-03","tech","佳能医疗 AiCE 深度学习重建获 FDA 批准用于 3T。","m5");
  T("2020-05","product","联影 75 厘米孔径 uMR OMEGA 获 FDA 批准。","m8");
  T("2020-11","product","GE 医疗 SIGNA 7.0T 获 FDA 批准。","m28");
  T("2021-07","product","西门子医疗 80 厘米孔径 Free.Max 获 FDA 批准，液氦不足 1 升。","m12");
  T("2021-11","product","佳能医疗发布开放孔径 1.5T Vantage Fortian。","m6");
  T("2022","product","万东医疗推出无液氦磁共振。","m39");
  T("2022-07","tech","西门子医疗推出 Deep Resolve 深度学习重建。","m42");
  T("2023-03","reg","1.5T 及以上磁共振调出配置许可管理品目。","m35");
  T("2023-05","ind","西门子深圳基地整机累计发货 8000 台，本土化率 80%。","m37");
  T("2023-11","product","GE 医疗发布 1.5T 宽孔径 SIGNA Champion。","m56");
  T("2023-12","product","东软医疗发布双能 3.0T NeuMR Universal。","m9");
  T("2024-01","product","西门子医疗 Cima.X 获 FDA 批准，梯度 200 mT/m。","m2");
  T("2024-02","product","飞利浦 BlueSeal 液氦用量降到传统的 0.5%。","m3");
  T("2024-03","product","西门子医疗 7T Terra.X 获 FDA 批准。","m1");
  T("2024-05","product","联影 5T uMR Jupiter 获 FDA 批准。","m7");
  T("2024-05","ind","西门子医疗宣布 2.5 亿英镑牛津磁体工厂。","m11");
  T("2024-07","reg","约 3000 亿元特别国债支持设备更新。","m10");
  T("2024-11","product","GE 医疗头部专用 SIGNA MAGNUS 获 FDA 批准。","m14");
  T("2024-11","reg","国家医保局发布放射检查价格立项指南。","m51");
  T("2025-01","ind","西门子深圳新基地奠基，含 DryCool 磁体。","m53");
  T("2025-05","ind","健信超导科创板申请获受理。","m55");
  T("2025-12","ind","GE 医疗天津磁共振创新中心投运。","m54");
  T("2026-02","product","GE 医疗 SIGNA Sprint、SIGNA Bolt 获 FDA 批准。","m27");
  T("2026-04","ind","联影 2025 年 MR 收入增长 42.46%。","m25");
  T("2026-08","product","Hyperfine Optive AI 软件获 FDA 批准。","m16");
  T("2026-11","product","西门子医疗 Free.XL 介入磁共振获 FDA 批准。","m13");
  T("2026-11","product","飞利浦发布 BlueSeal XE Ultra，并申报无液氦 3.0T。","m17");
  TOPICS.mri={id:"mri",name:"磁共振 MRI",en:"MRI scanner",root:"mri",main:{"mri": "mri_magnet"},tl:{"product": "产品与获批", "tech": "技术", "reg": "监管与支付", "ind": "产业"},tlTitle:"从首台临床 7T 到无液氦磁体",tlSpan:"2017 年 – 2026 年 11 月",SRC,LEVELS,ORDER,TIMELINE};
})();
