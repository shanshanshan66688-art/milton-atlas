/* 课题：医用直线加速器。骨架在前，事实与供应商在后用 F()/S()/ST()/T() 逐条填入，每条引文都由程序回原文核对过。 */
(function(){
  const SRC={};
  const part=(id,name,en,qty,blurb,chain,take,drill)=>({id,name,en,qty,blurb,facts:[],chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup:[],rep:[],take,drill});
  const LEVELS={
   linac:{name:"医用直线加速器",en:"Medical Linear Accelerator",scale:"示意模型，通用造型，未按真实尺寸",view:[.55,.3,.8],
    intro:"医用直线加速器是现代放射治疗的主力整机，拆开看就像一台围绕病床转动的精密机械臂。左侧是固定立柱和能整圈旋转的机架，末端伸出治疗头往下发射看不见的射线。中间是可多向微调的治疗床和固定面罩，机架两侧和床下还挂着多组拍片成像装置，墙上激光则负责把人摆正。",
    stats:[],
    parts:[
     part("stand","立柱底座","Drive Stand","1 台","整台机器牢牢锚在地基上的大机柜，扛起整个旋转机架的全部重量，里面还塞着驱动电机、高压电路和水冷管路。难在既要稳如泰山，又要承托大臂平滑转动不晃动。",["重型钢板铸件、大轴承、伺服电机", "大型机架焊接、精密镗孔与总装", "固定在机房地坑并承接旋转机架"],"立柱看着像个笨重铁箱，其实是整机机械精度的地基。大型回转支承和结构刚性没做好，上面转一圈，射线焦点就容易漂移。"),
     part("gantry","旋转机架","Rotating Gantry","1 座","像一只巨大的机械弯臂，内部藏着电子加速管和微波系统，能带着沉重的治疗头绕病床整圈旋转。难在悬臂伸出很长、前端又重，转到任何角度都不能下垂变形。",["高强度结构钢、配重块、精密齿轮", "大件焊接退火、精加工与动平衡", "装在立柱转轴上并搭载治疗头"],"机架把重型机械和极高定位要求拧在了一起。既要承载沉重屏蔽件，又要保证旋转中心几乎不偏，很考验整机厂的结构功底。","linac_rf"),
     part("treatment_head","治疗头","Treatment Head","1 个","挂在机架末端的厚重圆筒，是把高速电子变成高能射线、再把射线捏成目标形状的最后一道关口。难在内部挤满金属靶、探测器和活动叶片，空间紧且辐射极强。",["钨铅屏蔽件、电离室、多叶光栅", "多组件精密对准与防辐射封装", "安装在旋转机架的末端悬臂上"],"治疗头是整机最精密也最值钱的子系统之一。射线能不能贴合复杂轮廓、输出稳不稳，大部分功夫都花在这个圆筒里。","linac_head"),
     part("beam","高能射束","Radiation Beam","1 束","治疗头往下射出的一束看不见的高能射线，负责把能量集中送到预定靶区，同时尽量避开周边正常组织。难在既要能量稳、边缘利落，还要随机器旋转实时改变形状。",["加速管电子束与金属靶射线转化", "多级准直器塑形与电离室监控", "穿过治疗床精准投向体内靶区"],"射束看不见摸不着，却是整机最终交付的东西。整台设备花大价钱堆出来的机械和电子精度，最后都体现在这束射线的稳定上。"),
     part("couch","治疗床","Treatment Couch","1 张","托着病人移进射束中心的自动升降床，能上下左右前后移动，还能做小角度倾斜微调。难在悬空床板承重后不能下弯，而且材料必须让射线顺利穿过、尽量少衰减。",["碳纤维复材、精密丝杠、伺服电机", "碳纤维一体成型、多轴传动装配", "安装在机房地基并与整机联动"],"看似普通一张床，其实是台承重且低阻挡的精密位移台。高端机型配多维纠偏床，能直接拉高整机的摆位效率和售价。"),
     part("patient","病人","Patient","1 位","躺在床上的活体对象，也是整套设备瞄准最难对付的变数。人会呼吸、心跳和轻微挪动，机器不能要求人完全静止，只能靠固定辅具和实时影像把位置锁住。",["定位影像数据与体表参考标记", "专用辅具摆位与运动状态监测", "平躺于治疗床并接入影像引导"],"工业设备加工的是静止工件，放疗设备面对的是会呼吸的人。把动态目标锁稳的技术能力，正是高端机型拉开差距的关键。"),
     part("tumor","靶区肿瘤","Target Tumor","1 处","射线真正要命中的目标区域，在体内往往形状不规则，旁边还紧贴着敏感器官。难在它藏在深处肉眼看不见，还会跟着呼吸和脏器蠕动不断轻微移位。",["前期定位影像与边界勾画数据", "计划系统三维坐标重建与核对", "转化为光栅轮廓与机架运动轨迹"],"靶区形状越复杂、离敏感组织越近，对设备的塑形和追踪要求越严。这种场景需求，直接推动了多叶光栅和影像引导的持续迭代。"),
     part("mask","热塑固定面罩","Thermoplastic Mask","1 副","罩在头颈部位的网状塑料壳，放进温水变软后贴着脸型压模，冷却变硬就能把体位卡牢。难在既要服帖不松动、每次拆装都能严丝合缝，又要透气不挡射线。",["医用低温热塑高分子网片与卡扣", "片材挤出冲孔、床边加热贴合", "卡扣锁在治疗床头架固定体位"],"这是整机里少见的单人专用消耗品。单价不高但跟着病人数量走量，属于放疗科室里稳定复购的耗材生意。"),
     part("kv_tube","千伏级射线源","kV X-ray Tube","1 套","从机架侧面伸出的一支小机械臂，装有一只低能量球管，用来在开机前给病人拍清楚的定位片。难在机械臂反复展开收拢不能松垮，且球管要耐住高频次发热。",["耐热阳极靶、高真空玻璃陶瓷壳", "真空封接装配与机械臂精度调校", "挂载于机架侧面配对平板成像"],"它相当于给治疗机装上了眼睛。影像引导成了主流标配后，配套球管和伸缩臂也成了整机稳定运行的常换易损件。"),
     part("kv_panel","千伏级平板探测器","kV Flat-Panel Detector","1 块","装在千伏级射线源正对面的方形接收板，把穿透人体的低能射线变成清晰画面，帮设备比对靶区位置。难在成像要快、噪点要低，还得长期扛住机房里的杂散辐射。",["闪烁体薄膜、非晶硅光电阵列", "薄膜晶体管工艺与抗辐射封装", "装在机架对侧折叠臂上实时成像"],"平板探测器是影像链里的贵重部件，技术与拍片设备相通，但机房高辐射环境大幅缩短了它的寿命，售后更换需求稳定。"),
     part("epid","兆伏级射野影像板","Electronic Portal Imaging Device","1 块","挂在治疗头正对面、病床下方的接收板，直接接住穿透人体的高能治疗射束来拍片，验证射野形状和位置对不对。难在高能射线极易伤电子元件，必须特别耐辐照。",["金属转换板、闪烁体与光电阵列", "耐辐射电路设计与高精度折叠臂", "挂载于机架底部正对治疗头出口"],"它既能核对摆位，也能在出束时反推实际输出准不准。耐高能辐射的面板和配套校准软件，是整机厂提升质控能力的重要卖点。"),
     part("lasers","定位激光","Positioning Lasers","1 组","装在机房墙壁和天花板上的几只小发射盒，投出细直的十字光束，在治疗床上方交汇于机器的旋转中心。难在光束要极细极直，长年累月不因温度变化和震动跑偏。",["半导体激光器、光学透镜、步进电机", "精密光路准直与恒温抗漂移装配", "固定在机房墙体与顶棚辅助摆位"],"定位激光单价在整机中占比很小，却决定每天开机后第一道摆位基准。它是独立于整机的细分配件，有专门的光学小厂供货。","linac_room")
    ]},
   linac_head:{name:"治疗头",en:"Treatment Head",scale:"示意模型，治疗头拆开",view:[.55,.3,.8],
    intro:"把机架末端的治疗头竖直拆开，能看到一束电子变成精准射线的完整流水线。顶部偏转磁铁先把高速电子拐弯砸向金属靶，产生高能射线。随后射线依次穿过初级准直器、均整器、电离室和光野反射镜，再经上下光阑和成排多叶光栅修剪成目标轮廓，外面裹着厚重的屏蔽外壳。",
    stats:[],
    parts:[
     part("bending_magnet","偏转磁铁","Bending Magnet","1 套","装在治疗头最顶端的强力电磁铁，用磁场把水平飞来的高速电子束拉个大弯，转成竖直朝下，顺便筛掉能量不齐的电子。难在磁场分布必须极均匀，否则束斑会散开。",["高导磁电工纯铁、无氧铜电磁线圈", "极靴精密磨削、线圈绕制与磁测", "连接加速管出口与下方金属靶组件"],"多档能量的机型大多离不开这组磁铁。它既负责让机器尺寸不至于过高，又充当电子束的能量筛子，直接影响射束品质。"),
     part("target","X 射线靶","X-ray Target","1 片","一块嵌在水冷块里的小金属片，高速电子撞上去急刹车，一部分动能变成高能射线往下放，其余全成了剧烈废热。难在热量集中在极小一点上，极易烧熔开裂，散热要求极高。",["高纯钨合金片、无氧铜散热基座", "异种金属真空钎焊与微流道加工", "密封在偏转磁铁出口的真空端面"],"靶片虽然只有硬币大小，却承受着整机最剧烈的瞬时热冲击。焊接是否致密无气泡，决定了它在长期高负荷下会不会早衰击穿。"),
     part("primary_collimator","初级准直器","Primary Collimator","1 块","紧挨着靶下方的一块带锥形孔的厚重金属块，射线从靶出来原本四处乱飞，靠这个喇叭口先把多余方向的射线挡掉，只留下一束粗略的圆锥射束。难在金属极重且极难切削。",["高比重钨合金烧结毛坯或铅合金", "粉末冶金烧结与精密锥孔车削", "紧贴金属靶下方装入治疗头腔体"],"初级准直器没有运动部件，但用料极讲究。高纯度钨合金既重又硬，加工废品率控制和致密度一致性是上游材料厂的真本事。"),
     part("flattening_filter","均整器","Flattening Filter","1 个","像一顶中间厚、边缘薄的小金属锥帽，挡在射线正中。刚生成的射线中间太强、四周偏弱，穿过它就能把强度拉平。难在曲面轮廓稍有误差，整片射野就会一边亮一边暗。",["高纯铜块、不锈钢或特种钨合金", "多轴数控精密车削与射线场校准", "装在治疗头旋转转盘上供按需切换"],"均整器过去是标配，如今不少新机型会把它移出光路来换取更快出束速度。装与不装背后，体现的是设备朝高效率演进的趋势。"),
     part("ion_chamber","电离室","Ionization Chamber","1 个","横在射束必经之路上的扁圆密封盒，射线穿过去会让里面的气体带电，靠测微弱电流就能实时盯住射线强弱和偏没偏。难在必须极其灵敏稳定，还要做到双重备份防失灵。",["超薄金属镀膜电极、绝缘陶瓷环", "超洁净封装、微弱信号精密标定", "安装在均整器下方接入主控联锁"],"电离室是整台加速器的安全闸门，一旦读数异常整机立刻停束。因为关乎运行安全，它的长期稳定性和资质认证门槛都很高。"),
     part("light_mirror","光野反射镜","Field Light Mirror","1 片","斜架在射束通道里的一片极薄反光镜，把旁边灯泡的光折下去，在病人身上照出一个亮框，模拟看不见的射线范围方便对准。难在镜片既要尽量不削弱射线，又要经得起长期辐照不变色、不变形。",["超薄光学基底、高反射金属镀膜", "真空镀膜工艺与精密倾斜架装调", "斜装于电离室下方配对光野灯泡"],"这面镜子成本不高，却是操作人员日常用肉眼核对机器准不准的窗口。镜面角度哪怕微偏，光框和真实射线就会错位。"),
     part("jaws","上下光阑","Collimator Jaws","2 对","两对上下交错的厚重金属块，像相机快门一样开合移动，先把射线框成一个规整的矩形窗口，再交给下面的精细叶片加工。难在笨重块体要精准走位，闭合处还得防漏射线。",["高密度钨块、精密导轨、驱动电机", "重型滑块精密加工与位置反馈装调", "装在治疗头中下部支撑多叶光栅"],"上下光阑靠实打实的厚重金属来截断高能射线，对传动刚性和定位重复性要求很严。它与多叶光栅配合，大幅降低了外围漏射线。"),
     part("mlc","多叶光栅组件","Multileaf Collimator","1 套","装在治疗头最下方的精密框架，里面塞着几十台微型电机、编码器和控制板，驱动两排薄叶片同步进退，把矩形射束雕成任意形状。难在空间狭小、驱动密集，还要长期耐辐射。",["微型电机、位置传感器、控制电路", "高密度机电集成与实时同步调试", "装在治疗头出口端与机架联动控制"],"多叶光栅是决定一台加速器能不能做复杂精准塑形的分水岭。从机械结构到实时伺服控制，一直是各家整机厂较劲的焦点。"),
     part("mlc_leaves","光栅叶片","MLC Leaves","几十片","排成两列、薄如刀片的细长钨金属条，每片都能独立伸缩，拼出贴合靶区边界的锯齿轮廓。难在叶片越薄贴合越精细，但又不能变弯卡壳，片与片之间还得靠凹凸槽防漏射线。",["高比重钨合金烧结板材与特种涂层", "精密线切割、磨削与防漏槽加工", "成排装入多叶光栅框架的导槽内"],"叶片越窄、走得越快、漏射线越少，设备档次就越高。几十上百片长年高频摩擦还不卡顿，全看钨材加工精度和表面耐磨工艺。"),
     part("head_shield","屏蔽外壳","Head Shielding","1 套","包在治疗头最外层的厚实金属罩，把靶和内部零件向四周散射出来的杂散射线死死闷在里面，只留正下方一个出口。难在整壳极重，既要严密无漏缝，又要兼顾散热和检修拆装。",["高纯铅锭、钨合金块与结构钢壳", "大型铅浇铸、模块拼接与无损探伤", "整体包覆治疗头内部所有射线部件"],"屏蔽外壳决定了治疗头的自重上限，进而直接限制机架的承重设计和旋转速度。在减重和防泄漏之间找平衡，是整机工程的老难题。")
    ]},
   linac_rf:{parent:"linac",name:"加速与射频系统",en:"Accelerating and RF System",scale:"示意模型，加速与射频系统拆开",view:[.55,.3,.8],
    intro:"点进机架内部，看到的是整台机器的动力心脏。左端电子枪放出电子，中间串着铜腔的加速管用强微波把电子一路推到极高速度。上方射频源、环流器和铜波导负责送进微波，下方调制器、真空泵、绝缘气罐和水冷单元则分别负责供电、抽真空、防打火和控温。",
    stats:[],
    parts:[
     part("electron_gun","电子枪","Electron Gun","1 支","装在加速管最左端的小圆柱，像一盏特制小灯泡，把灯丝烧热后释放出一团团电子，再靠高压电场朝管内精准发射。难在发射节奏必须和微波严密卡点，灯丝还得经得起长期高温。",["钨丝阴极、耐高压陶瓷绝缘子", "高真空焊接、电极精密对中装调", "密封焊接在加速管起始端面"],"电子枪属于有寿命上限的真空器件，灯丝老化后发射效率会下降。能否做到稳定发射和长寿命，直接影响医院的停机维护频次。"),
     part("waveguide","加速管","Accelerating Waveguide","1 根","一长段串联着许多铜质空腔的管子，电子钻进去就像坐上微波推着走的冲浪板，穿过一个个腔体不断提速。难在每个铜腔尺寸差之毫厘就会失谐，而且内部必须维持超高真空。",["高纯无氧铜坯料、真空焊接焊料", "超精密车削、高温真空钎焊与调谐", "固定在机架内部对接电子枪与磁铁"],"加速管是整台机器工艺门槛最高的单件。全球能稳定量产并保证长寿命的工厂不多，整机厂往往将其视为最关键的自研工序。"),
     part("focusing_coils","聚焦线圈","Focusing Coils","1 组","紧紧套在加速管外面的几圈铜线绕组，通电后产生纵向磁场，把管子里容易互相排斥散开的电子牢牢捆成一条细线往前送。难在磁场分布要和加速节奏严密匹配，还不能过热漂移。",["漆包无氧铜线、绝缘骨架、温控元件", "精密排线绕制、灌封与磁场标定", "成组套装在加速管外部支撑架上"],"聚焦线圈技术不算神秘，但它决定了多少电子能顺利跑到终点打靶。线圈一致性和散热没做好，整机束流效率就会打折扣。"),
     part("rf_source","射频源","RF Source","1 台","整套系统的微波发动机，通常是磁控管或速调管，把调制器送来的高压脉冲电转换成强劲微波，灌进加速管去推电子。难在瞬时功率极高、频点不能飘，而且是高价值长周期耗材。",["无氧铜谐振腔、阴极材料、永磁体", "精密电真空加工、封接与老炼测试", "装在机架或立柱内通过波导送微波"],"磁控管与速调管代表两种整机路线，前者紧凑便宜，后者功率大、寿命长。高功率电真空管行业高度集中，是售后维保里的利润大头。"),
     part("circulator","环流器","RF Circulator","1 个","装在微波通路上的单向阀门，允许射频源发出的微波顺畅流向加速管，却把加速管反射回来的能量导进水冷负载吃掉。难在高功率下损耗要极低、隔离要彻底，保护上游器件不烧毁。",["微波铁氧体材料、永磁体、铜腔体", "腔体精加工、磁路匹配与高功率测试", "串联在射频源和加速管波导之间"],"环流器块头不大，却像射频系统的保险丝。没有它挡住反射波，昂贵的射频源很快就会损坏，它对专用铁氧体材料的性能要求很高。"),
     part("rf_waveguide","射频波导","RF Waveguide","1 套","连接射频源和加速管的空心矩形铜弯管，专门用来输送高功率微波，像输水管道一样把能量低损耗地送过去。难在内壁必须极光滑，转弯和旋转接头处要严密防泄漏、防打火。",["无氧铜矩形管材、陶瓷窗、法兰盘", "精密弯管成型、内壁抛光与气密焊", "架设于立柱与机架间串联射频链路"],"普通金属管谁都能弯，但要在机架整圈旋转时仍保持气密且不漏微波，很考验旋转关节的密封工艺和长期耐磨性。"),
     part("modulator","调制器","Pulse Modulator","1 台","藏在机柜里的强电大块头，把机房普通市电变成一串串极短、极强的高压脉冲电，按固定节拍喂给射频源和电子枪。难在电压极高、通断速度极快，脉冲波形必须干净整齐。",["高压开关器件、储能电容、脉冲变压器", "高压电气集成、油浸或固态模块化装配", "装入立柱机柜直接驱动射频源"],"调制器正从传统真空开关向固态半导体电源换代。固态方案体积更小、寿命更长、维修省心，是新一代整机比拼可靠性的重要环节。"),
     part("vacuum_pump","真空离子泵","Ion Vacuum Pump","1 至 2 台","挂在加速管旁边的紧凑方盒，用高压电场把管内残存的极微量气体分子电离并吸附掉，让加速管长年保持超高真空。难在不能有机械转动震动，还得在停机待命时持续抽气。",["钛金属阴极板、永磁体、不锈钢壳", "超高真空焊接、电极装配与检漏", "直接法兰连接在加速管与电子枪旁"],"加速管里哪怕漏进一丁点空气，电子就会撞散甚至引发打火。离子泵没有活动件、可靠性高，属于整机常年通电运转的幕后守门员。"),
     part("sf6_tank","六氟化硫气罐","SF6 Gas Tank","1 个","装满绝缘气体的高压小钢瓶，给射频波导管路持续充气保压。波导里微波电场极强，普通空气容易被击穿打火，充入高密度绝缘气体就能稳稳按住火花。难在管路接口不能慢漏气。",["高压无缝钢瓶、六氟化硫气体、减压阀", "气瓶充装、气压监测阀组与检漏", "接在射频波导管路上维持内部正压"],"六氟化硫绝缘效果极佳，但属于强温室气体，环保回收和防泄漏要求越来越严。气路密封做不好，机器频繁报警补气会让运维很头疼。"),
     part("water_cooler","水冷单元","Internal Water Cooling Unit","1 套","装在机柜内的恒温水循环箱，把去离子纯水泵到加速管、金属靶和射频源四周带走高热。难在水温必须稳在极窄范围内，水温稍变，铜制加速管热胀冷缩就会跑频失谐。",["不锈钢水泵、板式换热器、去离子滤芯", "恒温水路集成、精密控温阀与调试", "装入立柱底座连接机内发热部件"],"加速器的水冷不只是降温，更是精准控温。机内水温控得稳不稳，直接决定机器连续运转一整天会不会因为热漂移被迫停机。")
    ]},
   linac_room:{parent:"linac",name:"放疗机房与配套",en:"Radiotherapy Bunker and Ancillary Systems",scale:"示意模型，放疗机房剖面",view:[.55,.3,.8],
    intro:"把视野从设备拉远到整个机房，才看得出装一台加速器有多大工程。四周是极厚的混凝土屏蔽墙、折线迷路和沉重防护门，把射线严密锁在室内。门外是控制室与监控屏幕，旁边还配套着前期定位拍片的模拟机、做方案的计划工作站、验准度的质控模体，以及支撑运行的冷水机和通风系统。",
    stats:[],
    parts:[
     part("bunker_wall","屏蔽墙","Shielding Bunker Wall","1 圈","围出整间治疗室的极厚钢筋混凝土墙，专门挡住高能射线，确保墙外候诊区和楼上楼下安全无虞。难在浇筑极厚墙体不能留裂缝和孔洞，穿墙管线还得走折线防漏射线。",["高标号水泥、重晶石重骨料、钢筋", "大体积混凝土一次浇筑与辐射验收", "构筑医院地下或一层独立放疗机房"],"买加速器不能拎包入住，建这座混凝土堡垒往往工期长、造价高且拆改极难。机房土建条件，常常反过来决定了医院能装哪一档机型。"),
     part("maze","迷路","Entrance Maze","1 段","治疗室入口处特意修成折线拐弯的厚墙走廊，不让大门直对加速器。射线只会走直线，撞墙多次反弹后能量大幅衰减，门口就能减负。难在既要挡住散射，又要方便推床进出。",["混凝土屏蔽墙体、防散射内衬材料", "防辐射建筑布局设计与土建施工", "连接治疗室内部与机房防护大门"],"修迷路是用占地面积换防护门减重和降成本。城市老医院地下空间局促，往往只能在缩减迷路和换装超重防护门之间二选一。"),
     part("door","防护门","Radiation Shielding Door","1 扇","守在迷路入口处的电动厚重滑门，夹层里灌满铅板和防中子材料，用来堵住门缝里最后一点杂散辐射。难在门体极沉却要频繁开关，还要配门机联锁，门没关严机器绝不能出束。",["厚铅板、含硼聚乙烯、重型电动导轨", "夹层复合封装、承重门框与联锁安装", "安装在迷路出口隔断治疗室与外区"],"这扇门看着像普通电动门，实际是独立的专业辐射防护工程品。高能机房的门重得惊人，电机、导轨和防夹感应的耐用性非常关键。"),
     part("control_room","控制室","Control Room","1 间","紧挨着防护门外的操作间，操作台摆着多块屏幕和急停按键。机器出束时室内不能留人，技师全在这里远程控制旋转、拍片和开关射线。难在联锁信号与影像画面必须实时同步不卡顿。",["工业控制主机、专用控制台、显示器", "整机操控软件集成与安全联锁布线", "设于防护门外统管整间机房运行"],"控制室界面好不好用，直接决定技师一天能顺畅跑多少台次。人机交互和自动化核对越成熟，大医院的设备周转效率就越高。"),
     part("cctv","监控摄像头","In-Room CCTV","数个","装在机房墙角的高清摄像头，配套对讲系统，让门外随时盯紧病床动静，防止病人挪动或突发状况，顺便看清机架转动有没有刮碰风险。难在必须长期扛住机房散射辐射不花屏。",["防辐射光学镜头、耐辐照图像传感器", "抗干扰监控组装与多角度机房布设", "固定在治疗室高处连入控制室大屏"],"普通民用摄像头放进放疗机房很快就会噪点满屏甚至报废。专用耐辐射监控虽然单价不贵，却是保障日常安全运行不可或缺的刚需配件。"),
     part("ct_sim","CT 模拟定位机","CT Simulator","1 台","外形像医院常见拍片机，但孔径更大、床面做成和治疗床一模一样的平板，专门用来在开机前扫描身体，画出靶区和周边器官的精确三维地图。难在成像几何尺寸绝不能有畸变。",["大孔径机架、球管探测器、平板床", "大孔径成像标定与定位激光协同装调", "设于独立扫描室为计划系统传图"],"它不直接发治疗射线，却是整个流程的起点。大孔径设计让装了固定架的病人也能顺利通过，属于放疗科建科绕不开的重资产配套。"),
     part("tps","治疗计划工作站","Treatment Planning System","若干","运行专业计算软件的高性能电脑，把模拟机拍出的三维影像读进去，反复推演机架角度、叶片走位和能量分布，算出执行指令。难在三维物理模拟计算量极大、容不得算法差错。",["图形工作站硬件、辐射输运物理算法", "算法开发、软件验证与设备模型建库", "部署于计划室向加速器下发执行参数"],"计划系统是放疗科室的大脑，也是行业里毛利最高的纯软件环节。它能兼容哪几家硬件、算得快不快，深刻影响医院的采购习惯。"),
     part("qa_phantom","质控模体","QA Phantom","1 套","装满纯净水的透明方箱和探头组合，因为水吸收射线的特性和人体接近，用来充当假人替身，定期帮物理师查验机器射束准不准、能量稳不稳。难在探头走位和读数精度必须高于加速器。",["高精度亚克力水箱、三维导轨、电离室", "精密步进扫描装配与计量基准溯源", "摆上治疗床用于日常验收与定期体检"],"放疗设备精度不能靠自己说准，必须由第三方独立标尺来验。质控模体属于典型的小众高门槛仪器，头部厂商在医院口碑极稳。"),
     part("chiller","冷水机组","External Chiller","1 台","摆在机房外或设备间的工业制冷主机，通过管路给加速器机内水冷单元持续提供低温冷源，把整台机器散发出的大量废热排到室外。难在要常年不间断稳定运转，且常配双机互备。",["工业压缩机、冷凝器、循环水泵与阀门", "制冷系统集成、管路保温与双机切换", "装于室外或设备间对接机内水冷单元"],"虽然是成熟的暖通工业设备，但放疗机停冷几分钟就得停机。很多医院宁可多花钱上冗余双机组，买的是整套昂贵设备的出勤率。"),
     part("hvac","通风管道","HVAC Ducting","1 套","架在机房顶部的送排风系统，一边维持室内恒温恒湿保护精密电路，一边把高能射线电离空气产生的臭氧等气体迅速抽走换新。难在风管穿厚屏蔽墙时必须拐弯，防止射线顺洞漏出。",["镀锌风管、新风净化机组、辐射迷道盒", "暖通工程安装与屏蔽墙防漏风口施工", "铺设于机房吊顶维持室内温湿度与换气"],"通风系统常被外行忽略，却是机房环评和职业安全验收的硬指标。风管穿墙节点一旦设计失误，后期返工砸墙的代价非常高。")
    ]}
  };
  const ORDER=["linac", "linac_head", "linac_rf", "linac_room"];
  const TIMELINE=[];
  const P=(lv,id)=>{const p=LEVELS[lv].parts.find(x=>x.id===id); if(!p) throw new Error('no part '+lv+'/'+id); return p;};
  const add=(id,t,p,d,u,k,sum)=>{SRC[id]={t,p,d,u,k,sum};};
  const F=(lv,id,text,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.facts.push([text,src]);};
  const S=(lv,id,co,region,role,conf,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.sup.push([co,region,role,conf,a]);};
  const ST=(lv,val,label,src)=>{if(!SRC[src])throw new Error('no src '+src); LEVELS[lv].stats.push([val,label,src]);};
  const T=(date,lv,text,src)=>{if(!SRC[src])throw new Error('no src '+src); TIMELINE.push([date,lv,text,src]);};

  add("l1","医科达：Elekta Evo 获 FDA 510(k)","Elekta","2026-01-16","https://ir.elekta.com/investors/press-releases/2026/elekta-receives-fda-510k-clearance-for-elekta-evo-linear-accelerator/","官方","CT 加速器进入美国。");
  add("l2","医科达 2023/24 财年报告","Elekta","2024-06-05","https://ir.elekta.com/investors/reports-presentations/year-end-report-mayapril-202324/","官方","推出 CT 自适应加速器 Evo。");
  add("l3","医科达：Versa HD 高清动态放射外科","Elekta / PR Newswire","2017-07-28","https://www.prnewswire.com/news-releases/elekta-to-highlight-high-definition-dynamic-radiosurgery-with-versa-hd-and-monaco-at-aapm-annual-meeting-300495995.html","官方","单一平台兼顾放射外科。");
  add("l4","医科达：Unity 获 FDA 510(k)","Elekta","2018-12-05","https://ir.elekta.com/investors/press-releases/2018/elekta-unity-worlds-first-high-field-mr-linac-receives-fda-510k-clearance/","官方","首台高场磁共振加速器。");
  add("l5","ITEA：Unity 获 NMPA 批准","ITEA 4 / Applied Radiation Oncology","2020-08-24","https://itea4.org/media/elekta-unity-mr-linac-cleared-by-chinas-nmpa.html","媒体","1.5T 磁共振放疗系统进入中国。");
  add("l6","人民日报：医科达在华发展","人民网－人民日报","2026-11-09","http://finance.people.com.cn/n1/2026/1109/c1004-40830106.html","媒体","Unity 在华 17 家用户。");
  add("l7","CERN Courier：加速器缩小放疗缺口","CERN Courier","2021-12-21","https://cerncourier.com/a/linacs-to-narrow-radiotherapy-gap/","媒体","瓦里安装机 8496 台。");
  add("l8","瓦里安：Ethos 全球扩展","Varian / PR Newswire","2020-03-10","https://www.prnewswire.com/news-releases/ethos-therapy-continues-global-expansion-301020404.html","官方","首例 Ethos 治疗 2019 年 9 月。");
  add("l9","ViewRay 申请破产保护","ViewRay / PR Newswire","2023-07-17","https://www.prnewswire.com/news-releases/viewray-files-voluntary-chapter-11-petitions-301878197.html","官方","维护在装 MRIdian 系统。");
  add("l10","Accuray：推出 CyberKnife S7","Accuray / PR Newswire","2020-06-17","https://www.prnewswire.com/news-releases/accuray-launches-new-cyberknife-s7-system-301078359.html","官方","最快 15 分钟完成治疗。");
  add("l11","Accuray：两款系统获 NMPA 批准","Accuray / PR Newswire","2025-01-13","https://www.prnewswire.com/news-releases/accuray-announces-china-national-medical-products-administration-approval-of-the-radixact-sync-and-cyberknife-s7-systems-expands-on-the-china-product-portfolio-that-includes-the-recently-approved-tomo-c-system-302349676.html","官方","ClearRT 与 Synchrony 在华首批。");
  add("l12","联影：ESTRO 2026 放疗产品线","United Imaging / PR Newswire","2026-05-15","https://www.prnewswire.com/news-releases/united-imaging-unveils-its-full-radiotherapy-portfolio-at-estro-2026-highlighting-the-ce-marked-urt-linac-506c-302773402.html","官方","uRT-linac 506c 获 CE。");
  add("l13","联影：506c 欧洲首装","United Imaging Healthcare","2026-05","https://www.united-imaging.com/en/news-center/uih-news-list/2026-05-18-1-en","官方","诊断级 CT 与加速器一体。");
  add("l14","中国医药报：新华医疗高能加速器","中国医药报 / 中国食品药品网","2019-07-24","https://m.cnpharm.com/c/2019-07-24/511235.shtml","媒体","国内首台获批上市。");
  add("l15","美通社：东软 NeuRT Aurora 获批","东软智睿 / 美通社","2023-09-27","https://www.prnasia.com/story/420372-1.shtml","官方","1600 MU/min 剂量率。");
  add("l16","学术论文：Agility 多叶光栅","Medical Sciences (MDPI)","2026-03-19","https://www.mdpi.com/2076-3271/14/1/150","媒体","160 片钨合金叶片。");
  add("l17","学术论文：HD120 多叶光栅","Cancers (MDPI)","2021-12-17","https://www.mdpi.com/2072-6694/13/24/6356","媒体","中央叶片 2.5 mm。");
  add("l18","学术论文：Halcyon 双层光栅","Frontiers in Oncology","2019-04-26","https://www.frontiersin.org/journals/oncology/articles/10.3389/fonc.2019.00319/full","媒体","漏射、速度改善。");
  add("l19","学术论文：无均整器射束","Cancers (MDPI)","2021-12-17","https://www.mdpi.com/2072-6694/13/24/6356","媒体","6 MV FFF，1400 MU/min。");
  add("l20","学术论文：射波刀系统","Frontiers in Oncology","2026-06-29","https://www.frontiersin.org/journals/oncology/articles/10.3389/fonc.2026.1871489/full","媒体","X 波段加速器装在机械臂上。");
  add("l21","学术论文：射波刀子系统","Frontiers in Oncology","2026-06-29","https://www.frontiersin.org/journals/oncology/articles/10.3389/fonc.2026.1871489/full","媒体","12 个固定锥形准直器等。");
  add("l22","OncologyMedicalPhysics：加速器子系统","OncologyMedicalPhysics","2021-03-02","https://oncologymedicalphysics.com/linac-subsystem-design/","自媒体","最常见 2.856 GHz。");
  add("l23","学术论文：S 波段射频反馈","Photonics (MDPI)","2024-04-29","https://www.mdpi.com/2304-6732/11/5/413","媒体","PFN 调制器驱动速调管。");
  add("l24","Medical Physics Help Desk：磁控管","Medical Physics Help Desk","2026-05-18","https://www.medicalphysicshelpdesk.com/learning-center/linear-accelerator-linac-physics","自媒体","自激振荡器。");
  add("l25","Medical Physics Help Desk：速调管","Medical Physics Help Desk","2026-05-18","https://www.medicalphysicshelpdesk.com/learning-center/linear-accelerator-linac-physics","自媒体","射频放大器。");
  add("l26","新华网：东软攻关核心部件","新华网","2023-09-27","http://ln.news.cn/20230927/ed6d6e5616854477b2d69d023b7c5ce1/c.html","媒体","高剂量率加速管、高速多叶准直器。");
  add("l27","瓦里安：HyperSight 获 FDA 与 CE","Varian / Siemens Healthineers","2023-02-02","https://cancercare.siemens-healthineers.com/newsroom/press-release/varian-receives-fda-510%28k%29-clearance-for-halcyon-and-ethos-radiotherapy","官方","Halcyon 与 Ethos 新影像。");
  add("l28","瓦里安：Ethos 获 FDA 510(k)","Varian / PR Newswire","2020-02-11","https://www.prnewswire.com/news-releases/varian-receives-fda-510k-clearance-for-ethos-therapy-301002481.html","官方","15 分钟完成自适应治疗。");
  add("l29","医科达：Unity 构成","Elekta","2019-07-19","https://ir.elekta.com/investors/press-releases/2019/elekta-unity-mr-linac-receives-clearance-from-the-canadian-nuclear-safety-commission/","官方","1.5T 磁共振 + 7 MV 加速器。");
  add("l30","医科达：Unity 运动管理获 FDA","Elekta","2023-02-28","https://ir.elekta.com/investors/press-releases/2023/elekta-receives-fda-510k-clearance-for-advanced-radiotherapy-motion-management-using-elekta-unity-mr-linac/","官方","实时追踪与自动门控。");
  add("l31","学术论文：前列腺磁共振加速器计划","Cancers (MDPI)","2026-02-09","https://www.mdpi.com/2072-6694/18/4/568","媒体","尿道剂量降约 3.3 Gy。");
  add("l32","Accuray：S7 运动追踪","Accuray / PR Newswire","2020-06-17","https://www.prnewswire.com/news-releases/accuray-launches-new-cyberknife-s7-system-301078359.html","官方","AI 驱动实时追踪。");
  add("l33","Vision RT：AlignRT Core","Vision RT","2026-02-25","https://visionrt.com/news/vision-rt-introduces-alignrt-core-a-flexible-approach-to-sgrt-adoption/","官方","表面引导放疗。");
  add("l34","医科达与 MIM 合作","Elekta","2024-04-22","https://ir.elekta.com/investors/press-releases/2024/elekta-and-ge-healthcares-mim-software-enter-significant-collaboration-to-deliver-leading-cancer-treatment-planning-solutions/","官方","自动勾画与计划。");
  add("l35","RaySearch：RayStation v2026","RaySearch Laboratories","2026-07-01","https://www.raysearchlabs.com/media/press-releases/2026/raysearch-releases-raystation-v2026/","官方","再程放疗与患者 QA。");
  add("l36","学术期刊：全球加速器可及性","UniCamillus Global Health Journal","2023-12-05","https://ughj.unicamillus.org/en/volume-5-issue-1/availability-of-linear-accelerators-for-radiation-therapy-treatments-in-africa/","媒体","DIRAC 登记 15130 台。");
  add("l37","伦敦国王学院：全球加速器短缺","King's College London","2025-02-11","https://www.kcl.ac.uk/news/urgent-need-for-new-equipment-and-investment-to-meet-global-radiotherapy-shortage","媒体","2045 年前需新增 1.6 万台。");
  add("l38","伦敦国王学院：短缺 30%","King's College London","2025-02-11","https://www.kcl.ac.uk/news/urgent-need-for-new-equipment-and-investment-to-meet-global-radiotherapy-shortage","媒体","放疗用于半数以上患者。");
  add("l39","Mirage News：放疗需求","Mirage News","2024-09-30","https://www.miragenews.com/optimized-radiotherapy-could-aid-2-2m-more-1327566/","媒体","50%–70% 癌症患者需要放疗。");
  add("l40","Mirage News：IAEA 柳叶刀委员会","Mirage News","2024-09-30","https://www.miragenews.com/optimized-radiotherapy-could-aid-2-2m-more-1327566/","媒体","大分割可多治 220 万人。");
  add("l41","中国肿瘤：第九次全国放疗调查","中国肿瘤","2020-05","http://www.chinaoncology.cn/zgzl8/ch/reader/view_abstract.aspx?file_no=A202005001","官方","直线加速器 2021 台。");
  add("l42","中国肿瘤：放疗人员","中国肿瘤","2020-05","http://www.chinaoncology.cn/zgzl8/ch/reader/view_abstract.aspx?file_no=A202005001","官方","29096 人。");
  add("l43","中国肿瘤：放疗设备密度","中国肿瘤","2020-05","http://www.chinaoncology.cn/zgzl8/ch/reader/view_abstract.aspx?file_no=A202005001","官方","每百万人 1.5 台。");
  add("l44","美通社：中国加速器保有量","东软智睿 / 美通社","2023-09-27","https://www.prnasia.com/story/420372-1.shtml","媒体","3064 台。");
  add("l45","医科达：Unity 获 CE","Elekta","2018-12-05","https://ir.elekta.com/investors/press-releases/2018/elekta-unity-worlds-first-high-field-mr-linac-receives-fda-510k-clearance/","官方","2018 年 6 月。");
  add("l46","瓦里安：Ethos 获 FDA 批准","Varian / PR Newswire","2020-02-11","https://www.prnewswire.com/news-releases/varian-receives-fda-510k-clearance-for-ethos-therapy-301002481.html","官方","AI 自适应方案。");
  add("l47","新华网：极光平台获批","新华网","2023-09-27","http://ln.news.cn/20230927/ed6d6e5616854477b2d69d023b7c5ce1/c.html","媒体","2023 年 9 月 25 日。");
  add("l48","辽宁卫健委：配置许可目录调整","辽宁省卫生健康委员会","2023-03-21","https://wsjk.ln.gov.cn/wsjk/index/syxwxx/zcjd/2023032114051244325/index.shtml","官方","品目由 10 个减为 6 个。");
  add("l49","辽宁卫健委：磁共振引导放疗入甲类","辽宁省卫生健康委员会","2023-03-21","https://wsjk.ln.gov.cn/wsjk/index/syxwxx/zcjd/2023032114051244325/index.shtml","官方","甲类高端放疗设备。");
  add("l50","辽宁卫健委：甲类价格限额","辽宁省卫生健康委员会","2023-03-21","https://wsjk.ln.gov.cn/wsjk/index/syxwxx/zcjd/2023032114051244325/index.shtml","官方","3000 万元调至 5000 万元。");
  add("l51","湖南医保局：放疗价格项目","湖南省医疗保障局","2025-07-07","https://ybj.hunan.gov.cn/ybj/first113541/firstF/f3113607/202507/t20250707_33732028.html","官方","新增 15 项。");
  add("l52","山东医保局：整合放疗价格项目","山东省医疗保障局","2025-12-26","http://ybj.shandong.gov.cn/art/2025/12/26/art_160747_10319763.html?xxgkhide=1","官方","规范 15 类项目。");
  add("l53","FDA：瓦里安立柱螺栓召回","U.S. FDA","2011-07-11","https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfRES/res.cfm?ID=100743","官方","螺栓可能不合规格。");
  add("l54","FDA：医科达机架配重螺栓召回","U.S. FDA","2015-02-10","https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfRES/res.cfm?id=132771","官方","固定螺栓可能失效。");
  add("l55","瓦里安：与西门子医疗合并","Varian / PR Newswire","2020-08-02","https://www.prnewswire.com/news-releases/varian-to-combine-with-siemens-healthineers-in-16-4-billion-all-cash-transaction-301104342.html","官方","164 亿美元全现金。");
  add("l56","西门子医疗：完成收购瓦里安","Siemens Healthineers","2021-04-15","https://www.siemens-healthineers.com/press/releases/varian-closing","官方","协同效应每年至少 3 亿欧元。");
  add("l57","医科达 2024/25 财年报告","Elekta","2025-05-28","https://ir.elekta.com/investors/press-releases/2025/year-end-report-mayapril-202425/","官方","销售额 180.16 亿瑞典克朗。");
  add("l58","医科达 2023/24 财年销售","Elekta","2024-06-05","https://ir.elekta.com/investors/reports-presentations/year-end-report-mayapril-202324/","官方","181.19 亿瑞典克朗。");
  add("l59","Accuray 2025 财年业绩","Accuray / PR Newswire","2025-08-13","https://www.prnewswire.com/news-releases/accuray-reports-fourth-quarter-and-fiscal-2025-financial-results-302529237.html","官方","营收 4.585 亿美元。");
  add("l60","Accuray 2024 财年业绩","Accuray / PR Newswire","2024-08-14","https://www.prnewswire.com/news-releases/accuray-reports-fourth-quarter-and-fiscal-2024-financial-results-302222702.html","官方","订单储备 4.873 亿美元。");
  add("l61","新浪财经：2025 年中国加速器招标","新浪财经（药智医械数据）","2026-02-25","https://finance.sina.com.cn/stock/relnews/cn/2026-02-25/doc-inhnzfcq5185378.shtml","媒体","医科达、联影、瓦里安前三。");
  add("l62","医科达与飞利浦深化合作","Elekta","2021-06-07","https://ir.elekta.com/investors/press-releases/2021/elekta-and-philips-deepen-strategic-partnership-in-precise-and-individualized-oncology-care/","官方","磁共振引导自适应放疗。");
  add("l63","Teledyne：拟收购 Varex","Teledyne Technologies","2026-08-10","https://www.teledyne.com/en-us/news/Pages/teledyne-to-acquire-varex-imaging-corporation.aspx","官方","e2v 长期供应磁控管。");
  add("l64","Teledyne：Varex 业务","Teledyne Technologies","2026-08-10","https://www.teledyne.com/en-us/news/Pages/teledyne-to-acquire-varex-imaging-corporation.aspx","官方","X 射线源与探测器。");
  add("l65","国际科创中心：瓦里安北京工厂","国际科技创新中心网络服务平台","2024-05-10","https://www.ncsti.gov.cn/kjdt/scyq/bjjjjskfq/jkdt/202405/t20240510_155848.html","媒体","82% 产品出口。");
  add("l66","人民日报：医科达全线在华生产","人民网－人民日报","2026-11-09","http://finance.people.com.cn/n1/2026/1109/c1004-40830106.html","媒体","出口 130 多个国家和地区。");
  ST("linac","3064 台","中国直线加速器保有量（行业协会，公司公告引用）","l44");
  ST("linac","36.09%","医科达 2025 年中国中标金额份额（媒体）","l61");
  ST("linac","164 亿美元","西门子医疗收购瓦里安（公司公告）","l55");
  ST("linac","1.6 万台","2045 年前全球需新增加速器（学术论文）","l37");
  ST("linac_head","160 片","Agility 多叶光栅叶片数（学术论文）","l16");
  ST("linac_head","2.5 mm","HD120 中央叶片宽度（学术论文）","l17");
  ST("linac_rf","2.856 GHz","最常见的 S 波段射频（专业网站）","l22");
  ST("linac_rf","2–3 MW","磁控管典型输出功率（专业网站）","l24");
  ST("linac_room","355 台","2018 年中国 CT 模拟机（学术论文）","l43");
  ST("linac_room","29096 人","2018 年中国放疗从业人员（学术论文）","l42");
  F("linac","treatment_head","医科达 2024 年在 ESTRO 推出 CT 自适应加速器 Elekta Evo。","l2");
  F("linac","treatment_head","Elekta Evo CT-Linac 2026 年 1 月获美国 FDA 510(k) 许可，可在美国用于放疗临床。","l1");
  F("linac","treatment_head","医科达 Versa HD 在同一平台上兼顾高清动态放射外科（HDRS）和精准放疗。","l3");
  F("linac","treatment_head","联影医疗 uRT-linac 506c 已获 CE 认证，在同一平台上集成诊断级 CT 与直线加速器；2026 年在意大利完成欧洲首装。","l13");
  F("linac","treatment_head","新华医疗研制的国内首台高能医用电子直线加速器 2019 年 3 月获国家药监局三类注册证。","l14");
  F("linac","treatment_head","东软智睿 NeuRT Aurora 极光平台 2023 年 9 月 25 日获国家药监局批准，采用螺旋容积调强（SVMAT），兼具螺旋断层和容积旋转调强的特点。","l47");
  F("linac","treatment_head","极光平台标称 0.5 mm 等中心精度、1600 MU/min 剂量率，并带 iCBCT 图像引导。","l15");
  F("linac","treatment_head","Accuray 2020 年推出 CyberKnife S7，是用机械臂实现的无创放疗设备，立体定向治疗最快约 15 分钟。","l10");
  F("linac","treatment_head","射波刀把 6 MV 的 X 波段直线加速器装在六自由度机械臂上。","l20");
  F("linac","treatment_head","2021 年时，瓦里安全球直线加速器装机量为 8496 台。","l7");
  F("linac","treatment_head","瓦里安 2020 年 8 月宣布以 164 亿美元全现金交易与西门子医疗合并。","l55");
  F("linac","treatment_head","2021 年 4 月交易完成，瓦里安成为西门子医疗的新业务板块，预计 2025 财年协同效应每年至少 3 亿欧元。","l56");
  F("linac","treatment_head","医科达 2023/24 财年净销售额 181.19 亿瑞典克朗，增长 7%。","l58");
  F("linac","treatment_head","医科达 2024/25 财年报告销售额 180.16 亿瑞典克朗，下降 1%。","l57");
  F("linac","treatment_head","Accuray 2025 财年净营收 4.585 亿美元，增长 3%。","l59");
  F("linac","treatment_head","Accuray 2024 年 6 月底订单储备 4.873 亿美元。","l60");
  F("linac","treatment_head","2025 年中国直线加速器公开中标 202 次、金额 16.89 亿元、141 台/套/批；按中标金额，医科达 36.09%、联影 31.77%、瓦里安 27.05%（媒体统计）。","l61");
  F("linac","treatment_head","瓦里安 1983 年进入中国，2007 年在北京亦庄建厂；中国工厂已成为其产品线最全的研发生产基地，82% 产品出口近 90 个国家或地区。","l65");
  F("linac","treatment_head","医科达 2006 年建立北京基地，2025 年实现全线产品在华生产，在华制造的放疗设备出口 130 多个国家和地区。","l66");
  F("linac","treatment_head","ViewRay 2023 年 7 月申请 Chapter 11 破产保护，期间继续维护全球在装的 MRIdian 磁共振引导放疗系统。","l9");
  F("linac","treatment_head","Accuray 的 Radixact SynC 和 CyberKnife S7 2025 年获国家药监局批准，ClearRT kVCT 影像和 Synchrony 实时自适应技术首次在中国获批。","l11");
  F("linac","treatment_head","医科达 Unity 是首台高场磁共振加速器，2018 年 6 月获 CE，同年 12 月获 FDA 510(k)。","l45");
  F("linac","treatment_head","Unity 把 1.5T 磁共振和 7 MV 直线加速器结合，配实时自适应放疗软件。","l29");
  F("linac","treatment_head","1.5T 磁共振放疗系统 Unity 2020 年 8 月获国家药监局批准，可在中国临床使用。","l5");
  F("linac","treatment_head","截至 2026 年 11 月，Unity 在中国有 17 家用户，治疗方案覆盖 40 多种肿瘤，约 1.5 万名患者受益。","l6");
  F("linac","treatment_head","瓦里安 Ethos 自适应方案 2020 年 2 月获 FDA 510(k)，设计目标是在约 15 分钟时段内完成从摆位到出束的整次自适应治疗。","l28");
  F("linac","treatment_head","全球首例 Ethos 治疗于 2019 年 9 月在丹麦 Herlev and Gentofte 医院完成。","l8");
  F("linac","treatment_head","2023 年版大型医用设备配置许可目录把品目由 10 个减为 6 个，Edge、Versa HD 等原甲类加速器与乙类直线加速器合并为常规放射治疗类设备。","l49");
  F("linac","tumor","2023 年版目录把磁共振引导放射治疗系统纳入甲类高端放射治疗类设备。","l49");
  F("linac","tumor","一项 30 例前列腺癌计划比较中，磁共振加速器计划的尿道最大和平均剂量比 VMAT 和螺旋断层低约 3.3 Gy。","l31");
  F("linac","tumor","医科达 Unity 的综合运动管理（实时追踪与自动门控）2023 年获 FDA 510(k)。","l30");
  F("linac","tumor","CyberKnife S7 采用 AI 驱动的实时运动追踪与同步出束。","l32");
  F("linac","patient","研究估计到 2045 年全球需新增 1.6 万多台直线加速器，目前全球缺口约 30%，中低收入国家最紧缺。","l37");
  F("linac","patient","放疗是全球一半以上癌症患者的必需治疗。","l38");
  F("linac","patient","约 50%–70% 的癌症患者需要放疗，其中一半以上在中低收入国家。","l39");
  F("linac","beam","IAEA 牵头的柳叶刀委员会估计，前列腺癌和乳腺癌改用大分割放疗，全球可多为 220 万患者提供放疗。","l40");
  F("linac","beam","一项研究使用 6 MV 无均整器（FFF）射束，剂量率 1400 MU/min。","l19");
  F("linac","stand","FDA 2011 年记录瓦里安一次召回：部分立柱（drive stand）螺栓可能不符合机械规格。","l53");
  F("linac","gantry","FDA 2015 年记录医科达一次召回：固定机架配重块的一批螺栓可能失效。","l54");
  F("linac","couch","射波刀系统包含治疗机械臂、RoboCouch 治疗床等九个子系统。","l21");
  F("linac","kv_tube","Varex 开发 X 射线源和数字 X 射线探测器，供应全球 OEM；Teledyne 2026 年 8 月宣布收购 Varex，交易总价值约 11 亿美元。","l64");
  F("linac","kv_panel","瓦里安 Halcyon 和 Ethos 的 HyperSight 影像方案 2023 年 2 月获 FDA 510(k) 和 CE 认证。","l27");
  F("linac","lasers","Vision RT 推出 AlignRT Core，推广表面引导放疗（SGRT）；其系统全球有 2600 多套在临床使用。","l33");
  F("linac","patient","全国每百万人口放疗设备（加速器加钴 60）仅 1.5 台（2018 年），低于 WHO 要求。","l43");
  F("linac","patient","据中国医学装备协会数据，我国直线加速器共 3064 台，约每百万人口 2.17 台，美国约 12.4 台。","l44");
  F("linac","patient","DIRAC 数据库登记了 214 个国家的 15130 台加速器。","l36");
  F("linac","patient","第九次全国放疗调查：2018 年中国大陆放疗单位 1463 家，直线加速器 2021 台，钴 60 治疗机 66 台。","l41");
  F("linac","treatment_head","2023 年版配置目录把甲类大型医用设备兜底价格限额由 3000 万元调到 5000 万元。","l50");
  F("linac","treatment_head","湖南 2025 年新增 15 项放疗类价格项目，并制定一、二、三类价格的全省最高指导价。","l51");
  F("linac","treatment_head","山东医保局 2025 年 12 月发文规范整合放射治疗等 15 类医疗服务价格项目。","l52");
  F("linac_head","mlc","医科达 Agility 多叶光栅机头有 160 片钨合金叶片，等中心处投影宽度 5 mm。","l16");
  F("linac_head","mlc_leaves","瓦里安 HD120 多叶光栅中央 64 片叶宽 2.5 mm，外侧 56 片叶宽 5 mm。","l17");
  F("linac_head","mlc","Halcyon 的双层错位 1 cm 多叶光栅，比 TrueBeam 上的 Millennium（0.5 cm）和 HD（0.25 cm）光栅漏射更低、速度更快。","l18");
  F("linac_head","mlc","东软智睿自研高剂量率加速管和高速多叶准直器等核心部件。","l26");
  F("linac_head","flattening_filter","去掉均整器（FFF）可提高剂量率，一项研究所用 6 MV FFF 射束为 1400 MU/min。","l19");
  F("linac_head","jaws","射波刀的二级准直包括 12 个固定锥形准直器、Iris 可变孔径准直器和 InCise 多叶光栅。","l21");
  F("linac_rf","waveguide","加速管由环形隔板分成多个腔体，电子在射频振荡电场中穿过隔板中孔加速。","l22");
  F("linac_rf","waveguide","医用加速器射频频率在 L 波段（1 GHz）到 X 波段（10 GHz）之间，最常见的是 S 波段 2.856 GHz。","l22");
  F("linac_rf","waveguide","射波刀用的是 6 MV X 波段加速器。","l20");
  F("linac_rf","rf_source","磁控管是自激振荡器，典型输出 2–3 MW，常用于 6 MV 等较低能量机型，体积和成本占优。","l24");
  F("linac_rf","rf_source","速调管是射频放大器，不是振荡器，需要外部低功率射频驱动。","l25");
  F("linac_rf","rf_source","Teledyne 2017 年收购的 Teledyne e2v 长期为放疗设备厂商供应磁控管。","l63");
  F("linac_rf","modulator","射频功率由磁控管或速调管配合调制器产生。","l22");
  F("linac_rf","modulator","加速器装置中常用脉冲形成网络（PFN）调制器为 S 波段速调管供电。","l23");
  F("linac_rf","electron_gun","电子枪有二极型（灯丝和阳极）和三极型（加控制栅），三极型可逐脉冲门控、调节剂量率。","l24");
  F("linac_room","tps","医科达与 GE 医疗旗下 MIM Software 2024 年合作，开发与厂商无关的自动勾画与治疗计划应用。","l34");
  F("linac_room","tps","RayStation v2026 加强了再程放疗支持，集成患者个体化 QA，并扩展自动化。","l35");
  F("linac_room","qa_phantom","RayStation v2026 集成了患者个体化质量保证功能。","l35");
  F("linac_room","qa_phantom","极光平台标称 5 分钟完成晨检、3 分钟完成图像引导。","l44");
  F("linac_room","bunker_wall","极光平台采用模块化和自屏蔽设计，以适应不同机房条件。","l44");
  F("linac_room","ct_sim","2018 年中国大陆有 CT 模拟机 355 台、常规模拟机 1453 台。","l43");
  F("linac_room","control_room","2018 年中国放疗从业人员 29096 人，其中医师 14575 人、物理师 4172 人、技师 8940 人、维修师 1409 人。","l42");
  F("linac_room","control_room","2018 年全国放疗年治疗人数 1259602 人。","l43");
  S("linac","treatment_head","医科达","瑞典斯德哥尔摩","Versa HD、Unity、Evo","A","l4");
  S("linac","treatment_head","瓦里安（西门子医疗）","美国加州","TrueBeam、Halcyon、Ethos","A","l46");
  S("linac","treatment_head","Accuray","美国加州","射波刀、Radixact","A","l32");
  S("linac","treatment_head","联影医疗","中国","uRT-linac 系列","A","l13");
  S("linac","treatment_head","新华医疗","中国山东","国产高能加速器","B","l14");
  S("linac","treatment_head","东软智睿","中国辽宁","NeuRT Aurora","B","l47");
  S("linac","treatment_head","瓦里安中国工厂","中国北京亦庄","研发与生产基地","B","l65");
  S("linac","treatment_head","医科达北京基地","中国北京","全线产品在华生产","B","l66");
  S("linac","tumor","飞利浦","荷兰","磁共振引导放疗合作方","A","l62");
  S("linac","kv_tube","Varex Imaging","美国","X 射线源与探测器","A","l64");
  S("linac","lasers","Vision RT","英国","表面引导放疗系统","A","l33");
  S("linac_rf","rf_source","Teledyne e2v","英国","放疗用磁控管","A","l63");
  S("linac_room","tps","RaySearch Laboratories","瑞典","RayStation 计划系统","A","l35");
  S("linac_room","tps","MIM Software（GE 医疗）","美国","自动勾画与计划软件","A","l34");
  T("2018-06","product","医科达 Unity 磁共振加速器获 CE。","l45");
  T("2018-12","product","Unity 获 FDA 510(k)，首台高场磁共振加速器。","l4");
  T("2019-03","product","新华医疗国内首台高能医用直线加速器获批。","l14");
  T("2019-09","tech","全球首例 Ethos 自适应治疗在丹麦完成。","l8");
  T("2020-02","product","瓦里安 Ethos 获 FDA 510(k)。","l46");
  T("2020-06","product","Accuray 推出 CyberKnife S7。","l10");
  T("2020-08","ind","瓦里安宣布以 164 亿美元并入西门子医疗。","l55");
  T("2020-08","product","Unity 获国家药监局批准。","l5");
  T("2021-04","ind","西门子医疗完成收购瓦里安。","l56");
  T("2021-06","ind","医科达与飞利浦深化磁共振放疗合作。","l62");
  T("2023-02","product","HyperSight 影像方案获 FDA 与 CE。","l27");
  T("2023-02","tech","Unity 综合运动管理获 FDA 510(k)。","l30");
  T("2023-03","reg","大型医用设备配置许可目录（2023 年）发布，磁共振引导放疗入甲类。","l48");
  T("2023-07","ind","ViewRay 申请 Chapter 11 破产保护。","l9");
  T("2023-09","product","东软智睿极光平台获国家药监局批准。","l47");
  T("2024-04","tech","医科达与 MIM Software 合作开发自动勾画与计划。","l34");
  T("2024-06","product","医科达推出 CT 自适应加速器 Evo。","l2");
  T("2025-01","product","Accuray 两款系统获国家药监局批准。","l11");
  T("2025-02","tech","柳叶刀肿瘤学研究：2045 年前全球需新增 1.6 万台加速器。","l37");
  T("2025-07","reg","湖南新增 15 项放疗类价格项目。","l51");
  T("2025-12","reg","山东规范整合放射治疗等 15 类价格项目。","l52");
  T("2026-01","product","Elekta Evo 获 FDA 510(k)。","l1");
  T("2026-05","product","联影 uRT-linac 506c 在意大利完成欧洲首装。","l12");
  T("2026-08","ind","Teledyne 宣布收购 Varex。","l63");
  TOPICS.linac={id:"linac",name:"医用直线加速器",en:"Medical linear accelerator",root:"linac",main:{"linac": "linac_head"},tl:{"product": "产品与获批", "tech": "技术", "reg": "监管与支付", "ind": "产业"},tlTitle:"从影像引导到自适应放疗",tlSpan:"2018 年 – 2026 年 8 月",SRC,LEVELS,ORDER,TIMELINE};
})();
