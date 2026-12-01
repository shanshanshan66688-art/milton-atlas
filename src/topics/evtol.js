/* 课题：电动垂直起降飞行器。骨架在前，事实与供应商在后用 F()/S()/ST()/T() 逐条填入，每条引文都由程序回原文核对过。 */
(function(){
  const SRC={};
  const part=(id,name,en,qty,blurb,chain,take,drill)=>({id,name,en,qty,blurb,facts:[],chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup:[],rep:[],take,drill});
  const LEVELS={
   evtol:{name:"电动垂直起降飞行器",en:"Electric Vertical Takeoff and Landing Aircraft",scale:"示意模型，通用造型，未按真实尺寸",view:[.55,.3,.8],
    intro:"拆开这架电动垂直起降飞行器，能看到它把直升机和固定翼飞机的结构合在了一起。外部是全复合材料机身、上单翼、V形尾翼，以及分布在机翼和尾翼上的多套可倾转电推进短舱与螺旋桨。藏在机翼和机腹里的则是多组动力电池包、高压配电线束、多余度飞控系统和热管理回路。",
    stats:[],
    parts:[
     part("fuselage","复合材料机身","Composite Fuselage","1 个","承托乘客和全部机载设备的主体外壳，带大面积全景风挡和流线形外形。电池本身很重，机身必须靠碳纤维夹层结构把重量压到极低，同时在坠撞、鸟击和机翼大载荷下保持不变形。",["碳纤维预浸料、蜂窝芯材、航空透明件与紧固件", "模具铺层、热压罐固化成型与精密装配检测", "整机总装并与机翼、尾翼及起落架对接"],"复材工艺在民航界已经很成熟，真正考验厂商的是如何用接近汽车的节拍和成本，做出航空级一致性。"),
     part("wing","机翼","Wing","1 副","巡航时提供升力的主力部件，后缘带控制滚转和增升的襟副翼，机翼内部常兼作电池或线缆舱。它既要扛住多台推进单元的推力和剧烈振动，又要做到足够轻薄来降低巡航风阻。",["碳纤维织物、结构胶、金属接头与雷电防护铜网", "主梁与蒙皮共固化成型、无损探伤与舵面铰接", "整机总装并承载推进短舱、电池与倾转机构"],"机翼是全机受力最复杂的结构件，既要抗多旋翼高频振动又要防雷击，适航静力和疲劳试验最耗时间。"),
     part("tail","尾翼","V-Tail","1 副","机尾斜向展开的两片翼面，把传统水平尾翼和垂直尾翼合二为一，兼顾俯仰、偏航稳定和尾端推进安装。两片舵面必须混合联动，还要长期承受前方旋翼吹来的复杂紊流。",["碳纤维复合材料、轻质芯材、金属铰链与紧固件", "整体复材铺贴固化、舵面装配与气动外形检验", "整机后机身对接并安装尾端推进短舱"],"V形尾翼能减重减阻，也能避开前方螺旋桨尾流干扰，但气动耦合更复杂，很吃飞控调校和试飞数据积累。"),
     part("epu","电推进单元","Electric Propulsion Unit","4 至 8 台","把电池直流电变成螺旋桨推力的动力总成，把直驱电机和逆变器做在同一个短粗短舱里。它既要极致轻小、随时扛住高功率垂直起降，又得在单路电路故障时不停转。",["稀土磁钢、低损耗硅钢、漆包线与碳化硅芯片", "航空电机绕制装配、逆变器集成与台架耐久测试", "安装于整机机翼和尾翼的倾转短舱节点"],"电推进单元是整机里价值占比很高的一块，和新能源汽车电驱看着像，但减重与航空冗余要求高出一个量级。","evepu"),
     part("prop","螺旋桨","Propeller","4 至 8 副","直接把电机扭矩变成升力和推力的旋转叶片，由多片扭转桨叶、桨毂和整流罩组成。悬停时要大拉力，巡航时要高效率，更难的是把城市低空的气动噪声压到不刺耳。",["碳纤维预浸料、抗冲蚀金属包边与钛合金桨毂件", "复杂扭转曲面模压成型、动平衡配平与疲劳试验", "安装在各电推进单元前端的输出轴法兰上"],"城市空中出行能不能被居民接受，噪声是第一道门槛，桨叶翼型、低转速和降噪设计是各家差异化重点。"),
     part("tilt","倾转机构","Tilt Mechanism","4 至 8 套","装在推进短舱根部的转轴与作动机构，起飞时把螺旋桨掰朝上垂直升空，升空后再放平转入水平巡航。大推力和持续振动下，它必须保证每次转动都顺滑精准，绝不能卡死错位。",["高强合金钢与钛合金锻件、精密轴承与伺服电机", "重载转轴与齿轮箱精加工、防卡滞装配与寿命试验", "连接整机机翼尾翼主梁与各电推进单元短舱"],"倾转构型航程和速度占优，但多出的这套活动机械是全机最敏感的可靠性关口，适航审定盯得很紧。"),
     part("battery","动力电池包","Battery Pack","2 至 4 组","整机的能量仓库，拆成多组独立扁平箱体藏在机翼或机腹，坏掉一组其余仍能支撑安全迫降。起降瞬间要超高倍率放电，巡航要高能量密度，还得把热失控风险彻底锁在箱内。",["高比能正负极材料、隔膜电解液、隔热片与结构件", "航空级电芯筛选、成组封装、热失控防护与测试", "分散装入整机机翼内腔或机腹电池舱位"],"电池决定了航程、载重和运营成本，眼下全行业最缺的是既轻又能快充、还能经得起高频循环的航空电芯。","evbatt"),
     part("hv","高压配电与线束","High-Voltage Distribution & Harness","1 套","负责把多组电池的高压直流电分送到各个推进单元，包含配电盒、保护器件和遍布机身的橙色屏蔽线缆。既要扛住大电流不发热、高空不拉弧，又要靠轻量化导体省出载重。",["轻质铜铝导线、氟塑料绝缘层、屏蔽网与高压插头", "配电盒集成、航空线束裁切压接与耐压绝缘检测", "沿整机机身和机翼敷设并连接电池与推进单元"],"飞行器拉高电压能显著给线束减重，但高空低气压更容易拉弧打火，绝缘和防电弧设计比电动车严得多。"),
     part("fcc","电传飞控系统","Fly-by-Wire Flight Control System","1 套","整机的大脑和神经，多台互为备份的计算机同步协调各螺旋桨转速、倾转角度和气动舵面。垂直起降切到水平巡航时气动变化极快，人手根本管不过来，全靠飞控稳住姿态。",["航空级处理器、惯性传感器、高可靠接插件与舵机", "多余度硬件制造、安全关键软件编写与半物理仿真", "装入机身航电舱并连接全机推进器与气动舵面"],"电传飞控的硬件只是一部分，按民航最高安全等级写完并验透控制律软件，往往是整机取证最烧钱的环节。","evfcc"),
     part("gear","起落架","Landing Gear","1 套","支撑整机停放、地面滑行和吸收接地冲击的底盘，多用轻便的前三点固定轮式布置。既要像直升机那样能扛住垂直重落地缓冲，又要尽量省去收放机构，减少自重和故障点。",["高强铝合金或钛合金锻件、复材支腿与航空轮胎", "减震支柱精密加工、刹车组件装配与落震冲击试验", "固定安装于整机机腹主承力框和前机身下方"],"用固定式还是可收放式起落架，本质是巡航风阻和自重维护的取舍，短途城市通勤机普遍更看重皮实省重。"),
     part("avionics","航电系统","Avionics","1 套","飞行员的眼睛、耳朵和嘴巴，包括座舱大屏、外部通信导航天线和机头大气探头。难处在于把繁杂的电推进和电量状态简化成一眼能看懂的画面，同时保证低空通信抗干扰不断链。",["加固液晶屏、射频芯片、天线阵元与大气传感元件", "综合显示与通信主机装配、电磁兼容测试与适航认证", "集成于座舱仪表台、机头外表面与机背天线位"],"成熟通用航空航电可以直接借用，能帮新造机厂商省下大量取证周期，差异化集中在简洁化人机交互上。"),
     part("thermal","热管理系统","Thermal Management System","1 套","整机的空调和散热血管，靠机腹进气口、散热器、水泵和管路把电池与电驱的废热及时排走。悬停时发热量最大偏偏没有迎面高速气流帮忙散热，散热器还不能做得又大又重。",["铝合金微通道换热芯体、无刷电泵、轻质软管与阀门", "真空钎焊散热器成型、回路密封装配与热平衡试验", "布置于机身腹部与机翼通道并对接电池和电驱"],"落地后要快速充电接着飞，热管理能力直接决定单机每天能飞几个班次，关系到商业运营能不能算平账。")
    ]},
   evepu:{parent:"evtol",name:"电推进单元",en:"Electric Propulsion Unit",scale:"示意模型，沿轴线拆开",view:[.55,.3,.8],
    intro:"顺着中心轴把电推进单元拆开，前端是连接螺旋桨的变距桨毂，中间是一台省掉减速箱的大直径直驱电机，后方紧挨着互为备份的双逆变器。绕组、传感器、逆变器和高压接口处处成双备份，加上包在壳体里的液冷水道，为的是在极轻体积里兼顾高功率和高可靠。",
    stats:[],
    parts:[
     part("hub","桨毂与变距机构","Propeller Hub & Pitch Actuator","1 套","把电机输出传给桨叶的接口盘，中心还藏着调节桨叶迎角的变距作动器，让螺旋桨在悬停和巡航都保持高效。高速旋转时离心力巨大，桨叶夹套和作动机构必须零松动且定位极准。",["高强钛合金或合金钢锻件、推力轴承与微型伺服电机", "多轴精密数控铣削、变距连杆装配与离心载荷校验", "装于电推进单元最前端并夹持固定各片螺旋桨叶"],"变距机构让倾转飞行器既能垂直拉起又能高速巡航，但要在旋转轴里塞进高可靠作动器，机械设计门槛不低。"),
     part("rotor","转子与磁钢","Rotor & Permanent Magnets","1 套","跟着螺旋桨一起旋转的大直径薄壁金属环，环面上密密麻麻贴着极性交替的分段永磁体。磁钢切细分段能减少涡流发热，同时得靠高强护套拉住磁钢，防止高温高转速下松脱退磁。",["高性能稀土永磁块、高强合金薄壁环与碳纤绑扎带", "磁钢切片绝缘粘接、碳纤缠绕护套与高速动平衡校正", "套装于电推进单元主轴并与定子保持精密气隙"],"为了省掉笨重的减速箱，航空直驱电机普遍做成大直径薄环换大扭矩，对耐高温稀土磁钢的依赖很深。"),
     part("stator","双绕组定子","Dual-Winding Stator","1 套","固定不动、通电后产生旋转磁场的铁芯和铜线圈，特意分成两套互相隔离的独立绕组。铜线塞得越满功率越高，但散热和绝缘就越难做，还得保证一套绕组短路时不连累另一套。",["超薄低损耗硅钢片、耐高温漆包铜线与航空级绝缘纸", "铁芯精密冲压叠装、双通道绕线嵌线与真空浸漆固化", "压装入电推进单元铝合金壳体内部并与逆变器相连"],"双绕组隔离设计是航空电机和车用电机最直观的分水岭，坏掉一半还能保持一半推力，这是适航的硬前提。"),
     part("bearing","主轴承","Main Bearings","2 套","撑起转子和螺旋桨旋转的核心支点，用成对角接触球轴承同时扛住径向载荷和螺旋桨的巨大拉力。它不仅要减摩降噪、顶住倾转陀螺力矩，还要防电机轴电流把滚道电蚀穿。",["高纯净轴承钢、氮化硅陶瓷滚动体与精密保持架", "超精密滚道磨削、微米级游隙配对与长效油脂密封", "装在电推进单元壳体轴承座内并支承电机主轴"],"陶瓷球混合轴承在航空电驱里越来越常见，既轻又天然绝缘防电蚀，但高端航空轴承产能一直比较集中。"),
     part("resolver","旋转变压器","Resolver","2 个","套在电机轴端的小环形传感器，实时向逆变器汇报转子转到了哪个角度，成对安装互为备份。强电磁干扰、剧烈振动和大温差下一点信号都不能丢，否则电机推力会立刻紊乱。",["软磁合金冲片、细径耐高温漆包线与精密接插件", "微细绕组精密绕制、灌封防振处理与角度精度标定", "同轴安装在电推进单元主轴尾端并接入双逆变器"],"它单价不高却掌管电机换相命脉，相比光学编码器，旋转变压器扛油污和高温振动更稳，是航空电驱标配。"),
     part("housing","液冷壳体","Cooled Housing","1 个","包在电机最外层的铝合金结构壳，外壁里直接藏着螺旋形冷却水道，既固定定子和轴承，又贴身带走绕组废热。壳壁要削得极薄来减重，还得保证内部水道不漏液、受热不变形。",["高导热航空铝合金铸锭或锻坯、密封圈与紧固件", "薄壁精密铸造或多轴切削、搅拌摩擦焊封盖与试压", "作为电推进单元主骨架对外连接倾转机构与短舱"],"薄壁一体液冷壳体最考验精密铸造和机加良率，把结构和散热合二为一，是航空电驱抠克重的常见做法。"),
     part("inverter","双余度逆变器","Dual Redundant Inverters","2 台","把电池直流电高速切分成三相交流电来调速的功率电子盒，两台并列各管一套定子绕组。大功率高频开关发热猛、电磁噪声大，还要塞进极小的短舱空间里互不干扰。",["碳化硅功率模块、薄膜母线电容、驱动芯片与冷板", "功率器件低电感封装、三防涂覆组装与高低温老化", "紧贴电机后端安装并分别连接高压母线与双绕组"],"碳化硅芯片让航空逆变器体积和散热负担大幅缩水，而如何把车规器件升格过航空环境验证，是产业链关键课题。"),
     part("cooling","推进冷却回路","Propulsion Cooling Loop","1 套","专门伺候电机和逆变器散热的独立液冷小循环，由微型电泵、紧凑散热器和耐压软管组成。垂直悬停时电驱瞬时发热剧增却没迎面风，管路既要快速带热，又要耐受短舱反复倾转弯折。",["微型无刷水泵、铝制散热芯体、柔性软管与冷却液", "紧凑换热器钎焊、管路耐弯折装配与防泄漏加压检测", "集成在推进短舱内并与壳体水道及逆变器冷板连通"],"高功率密度电驱能持续输出多久，瓶颈往往不在电磁设计而在散热，轻巧可靠的微泵和防漏管路很关键。"),
     part("conn","高压与信号连接器","HV & Signal Connectors","1 套","装在推进单元尾部的成对橙色高压插头和圆形航空信号插头，分别接入双路动力电和飞控指令。高空低气压下要防拉弧爬电，剧烈振动中不能松脱，维护插拔还得防误插并带互锁。",["镀银高导铜合金插针、耐高温绝缘体与金属屏蔽壳", "精密端子冲压电镀、防误插结构注塑与气密环境测试", "装在电推进单元尾部接口板并对接整机线束总线"],"航空高压接插件单件不起眼，但全机用量大且直接连着安全底线，耐电弧与防松脱工艺一直被少数老牌大厂占先。")
    ]},
   evbatt:{parent:"evtol",name:"航空动力电池包",en:"Aviation Battery Pack",scale:"示意模型，分层拆开",view:[.55,.3,.8],
    intro:"像切蛋糕一样上下分层拆开航空电池包，最外面是轻质抗撞箱体，核心层是由模组框架夹紧的数百只高比能电芯，电芯之间夹着隔热片，顶部由汇流排串并连起来。底部贴着蛇形流道冷板，一侧集中着电池管理单元、熔断保护件、防爆排烟通道和快换接口。",
    stats:[],
    parts:[
     part("enclosure","电池箱体","Battery Enclosure","1 套","兜住全部电芯和高压件的上下保护壳，带加强筋和机身吊耳，既防水防尘又承受飞行过载。既要极致减重，又要在电芯热失控时顶住内部高温高压，把火苗和烟气牢牢关在箱内。",["阻燃碳纤复合材料、轻质铝合金型材、耐火涂层与密封件", "薄壁箱体模压或焊接成型、防火隔热涂覆与气密测试", "作为电池包总成外壳并固定安装至整机机翼或机腹"],"航空电池箱体既要当结构件减重又要当防火墙保命，复合材料防火箱体比传统金属箱更有看点，但成本也高得多。"),
     part("cell","航空电芯","Battery Cells","数百只","真正存电和放电的最小单元，成百上千只排成阵列装在箱体里。电动车电芯偏重续航或快充就能交差，航空电芯却必须同时做到高能量密度、起降大倍率放电和长寿命，还要极度一致。",["高镍正极材料、硅碳负极材料、涂覆隔膜与高倍率电解液", "极片精密涂布卷绕或叠片、注液化成与严苛分容筛选", "成组装配进电池模组框架构成动力电池包核心"],"电芯是整个电动航空最硬的天花板，比能量每往上迈一小步，整机有效航程和商业载客能力就会放大一大截。"),
     part("barrier","电芯间隔热片","Thermal Barrier Sheets","数百片","夹在相邻电芯之间的薄隔热垫，平时给电芯充放电膨胀留缓冲，出事时当防火墙。厚度要压到极薄来省空间和重量，却必须在某只电芯起火时彻底挡住热量外传，杜绝连环热蔓延。",["气凝胶毡、陶瓷纤维纸、云母板与有机硅弹性缓冲层", "超薄复合压延裁切、防掉粉包覆封装与耐高温隔热测试", "逐片插装于电池模组内部相邻电芯之间"],"航空适航要求单颗电芯失控后不能烧成一片，气凝胶和特种隔热片用量不大，却是电池包能否过审的关键防线。"),
     part("module","模组框架","Module Frame","若干组","由端板、侧板和压条组成的骨架，把零散电芯分组捆紧固定，方便分组管理和坏掉后单独更换。它得给电芯恰到好处的预紧力防止长期鼓包，又不能堆太多金属件拖累整体减重。",["高强铝合金挤压件、阻燃工程塑料、拉带与结构胶", "精密冲压机加成型、电芯堆叠压紧装配与振动耐久检验", "装入电池箱体并与底部冷板及顶部汇流排结合"],"成组效率决定了电芯装进箱子后能量密度折损多少，航空电池在减重和可维修性之间的取舍比汽车更精细。"),
     part("busbar","汇流排","Busbar","若干根","把数百只电芯串联升压、并联扩容的铜铝导电排，中间留有柔性弯折段吸收振动和热胀冷缩。起降瞬间电流极大，焊点电阻稍高就会发烫，往往还要做出精细熔断区保护单颗电芯。",["高纯紫铜与铝带材、铜铝复合片材、绝缘膜与集成支架", "精密冲压折弯成型、热压绝缘覆膜与激光精密焊接", "焊接在各模组电芯极耳上方并引出至高压盒"],"激光焊接一致性和轻量化铝排替代铜排是工艺重点，一根汇流排虚焊就可能让整组电池在高功率起飞时出险。"),
     part("coolplate","液冷板","Cold Plate","1 至数块","贴在电池模组底部或侧面的薄金属板，内部藏着蛇形冷却液流道，像暖气片反过来给电芯降温。它必须足够轻薄、绝不漏液引发短路，还要把进出口两头的电芯温差压到很小。",["高导热铝合金复合薄板、导热结构胶与耐蚀冷却液", "流道冲压成型、真空钎焊封装、平面度校正与氦检漏", "贴装于电池箱体底部并与各电芯模组紧密导热接触"],"电池寿命和快充速度很大程度取决于均温能力，成熟的车用钎焊冷板工艺正在向更薄、更耐振的航空标准升级。"),
     part("bms","电池管理单元","Battery Management System","1 套","电池包的大管家，由主控板和各模组采集小板组成，时刻盯着每串电芯的电压、温度和余电。电量估算绝不能在空中虚标，发现异常时也只能先告警降功率，不能随便在天上直接断电。",["航规采样芯片、微控制器、温度传感器与柔性线路板", "高精度电路贴片三防封装、状态估计算法开发与验证", "装于电池包内部并对接各模组采样点与整机飞控总线"],"电动车遇险可以直接断电趴窝，飞行器在天上却必须保命优先，这种截然不同的失效逻辑决定了航空管理软件必须重写。"),
     part("fuse","熔断器与接触器","Fuse & Contactors","1 套","装在电池高压盒里的总电闸和保险丝，配合电流传感器控制通断，严重短路时瞬间物理断电。高电压大电流断开瞬间会拉出高温电弧，必须在低气压环境下可靠灭弧且抗振动不误跳。",["陶瓷密封灭弧腔、特种银合金触点、熔体与霍尔芯片", "充气陶瓷真空封接、精密磁吹灭弧装配与分断验证", "集成于电池包高压配电盒内并串联在主正负输出回路"],"高压直流灭弧器件技术门槛一直较高，从地面电动车迁到高空飞行器，轻量化、抗振动和低气压灭弧是主要升级方向。"),
     part("vent","泄压阀与排烟通道","Pressure Relief Valve & Vent Duct","1 至数套","平时平衡飞行高度变化带来的气压差，电芯热失控产气时自动爆开，把高温有毒烟气顺着管道定向排出机外。开启压力必须精准，还要给火花降温阻焰，绝不能窜进座舱或引燃机翼。",["耐高温不锈钢薄片、透气防水膜、阻火网与耐火排烟管", "精密爆破片刻痕成型、阻火结构组装与定向排烟试验", "安装在电池箱体侧面并接通整机机外安全排气口"],"热失控后的烟气疏导路径是适航审定的必考题，设计得好不好，往往要靠真实触发电芯起火做整包破坏试验来证明。"),
     part("conn","高压与液冷接口","HV & Coolant Connectors","1 套","电池包对外输出大电流的橙色高压插座，配着进出冷却液的成对快换水接头。最怕插拔时冷却液滴漏沾到高压触点引发短路，同时要经得起频繁检修或换电插拔而不松动渗漏。",["高导镀银端子、不锈钢无滴漏阀芯、密封圈与屏蔽壳", "精密端子与自密封阀体加工、盲插导向装配与寿命测试", "固定于电池箱体端面并对接整机高压线束和冷却管路"],"快换无滴漏液冷接头和防误插高压座，直接决定地面检修和换包效率，对高频起降的商业机队非常实用。")
    ]},
   evfcc:{parent:"evtol",name:"电传飞控系统",en:"Fly-by-Wire Flight Control System",scale:"示意模型，按信号走向排开",view:[.55,.3,.8],
    intro:"顺着控制信号流向把整套电传飞控摊开，最左边是座舱里的侧杆操纵器，旁边配套着惯性、大气和卫星导航等各类传感器。中间是多台并排、内部采用不同芯片架构互为备份的飞控计算机和多通道数据总线，最右边连到远端电子盒、机电作动器和独立应急电源。",
    stats:[],
    parts:[
     part("inceptor","侧杆操纵器","Side-Stick Inceptor","1 至 2 套","飞行员手握的驾驶操纵杆，没有机械钢索连向舵面，而是靠基座里的多路位置传感器把动作变成电信号。手感和阻尼要调得清晰自然，任何一路传感器失效都不能误发乱指令。",["非接触位置传感器、力反馈电机、精密弹簧与握把开关", "多余度传感通道装配、手感力矩标定与高频耐久试验", "安装在座舱座椅两侧并接入飞控输入信号通道"],"这类飞行器普遍简化驾驶逻辑，用一根杆同时管起降和前飞，把飞行员培训难度降下来是商业化扩张的重要一步。"),
     part("fcc","飞控计算机","Flight Control Computer","2 至 3 台","全机飞控的决策核心，多台并排同步计算再互相投票表决，内部甚至故意混用不同架构的处理器芯片。这样能防单一芯片或软件缺陷把电脑全放倒，但硬件开发和适航验证工作量成倍上升。",["异构航空级处理器、可编程逻辑芯片、加固板与散热箱", "非相似硬件装联、高安全等级控制软件编写与故障注入", "安装于机身航电设备舱并连接全机总线与作动系统"],"非相似多余度原本是大客机才用得起的高配方案，如今下放给小型电动飞行器，谁能把成本和重量压住谁就占先机。"),
     part("imu","惯性测量单元","Inertial Measurement Unit","2 至 3 个","相当于飞行器的内耳平衡器官，盒子里正交装着陀螺仪和加速度计，时刻感知机身偏转与加速度，多只并装互相校核。旋翼振动极强，必须滤掉杂波又不拖慢响应，防止姿态漂移。",["微机电或光纤陀螺芯片、加速度计、减振垫与温补元件", "正交精密装调、全温区标定补偿与振动环境筛选试验", "刚性固定在机身重心附近并向飞控计算机实时送数"],"高精度微机电惯导这几年进步很快，体积和价格比传统光纤方案小得多，正好契合轻小型电动飞行器的装机预算。"),
     part("adc","大气数据系统","Air Data System","1 套","靠伸出机头的空速管、迎角风标和计算盒，把外界气压与气流换算成空速、高度和迎角送给飞控。悬停和低速时气流又弱又乱，探头不仅容易测不准，高空低温下还要电加热防结冰堵塞。",["精密微压差传感器、电加热空速管、风标转轴与芯片", "气动探头精密加工、风洞气动校准与防结冰环境试验", "探头装在机头外侧并接入机内大气数据盒与飞控"],"低速悬停段空速极低，传统客机空速管并不好用，如何把大气数据和惯性数据融合算准，是倾转飞行器飞控的细活。"),
     part("gnss","卫星导航组件","GNSS Receiver & Antennas","1 至 2 套","机背扁圆天线和机内接收机的组合，借助多颗导航卫星实时给出位置、高度和精准时钟，帮惯导不断纠偏。城市高楼间信号易遮挡反射，还要扛住机载强电驱的电磁干扰和外部欺骗。",["抗干扰陶瓷天线阵元、射频前端芯片与多频导航基带", "射频电路屏蔽装联、多系统信号解算开发与电磁测试", "天线布置于机背视野开阔处并连接航电舱接收机"],"低空飞行大多穿梭在高楼之间，单靠卫星导航容易丢星漂移，往往得和惯导、视觉定位组合起来兜底。"),
     part("bus","冗余数据总线","Redundant Data Bus","1 套","把传感器、飞控电脑和各地作动器串成一张网的多通道专用线缆与耦合器，各通道分开走线。指令必须极快准点送达不能丢包堵车，还要扛住旁边高压动力电缆的电磁串扰和雷击浪涌。",["屏蔽双绞航空导线、总线耦合器、防雷元件与航空插头", "多通道物理隔离布线加工、屏蔽接地装配与时延验证", "贯穿全机机身机翼并互联各飞控计算机与远端节点"],"航空总线最讲究时间确定性，什么时候发、什么时候到必须严格算死，哪怕一根线断了，其余通道也得无缝顶上。"),
     part("reu","远端电子单元","Remote Electronics Unit","若干个","分散装在机翼和尾翼舵面附近的小控制盒，把总线数字指令变成电流去推作动器，再把舵面位置传回主电脑。它帮整机省掉大把粗重铜线，却得贴近机外长期扛住大温差和强振动。",["抗振微控制器、功率驱动芯片、总线收发器与密封铝壳", "高密度耐温电路装配、三防灌封工艺与伺服闭环联调", "就近安装在机翼尾翼舵面舱内并直连机电作动器"],"分布式远端控制是大飞机减重布线的新趋势，装在电动飞行器上能大幅削减线束重量，但对电子盒环境耐受力要求更高。"),
     part("ema","机电作动器","Electromechanical Actuator","若干台","替飞行员掰动襟副翼和尾翼舵面的电动肌肉，靠无刷电机、减速齿轮和滚珠丝杠把旋转变成直线推拉。省掉笨重液压管路后，机械丝杠最怕异物或磨损导致抱死卡滞，必须做防卡或双通道设计。",["高响应无刷电机、精密滚珠丝杠、减速齿轮与关节轴承", "丝杠螺母精密磨削、低间隙传动装配与防卡滞疲劳试验", "装于机翼和尾翼舵面铰链处直接驱动各气动舵面"],"机电作动器去掉液压油后维护简单得多，但机械卡滞风险一直是民航审定关注焦点，高可靠丝杠和双余度电机供应依然偏紧。"),
     part("backup","飞控应急电源","Backup Power Supply","1 套","专供飞控计算机、传感器和关键舵面的独立小电池与配电盒，平时浮充待命，主低压供电一断立刻无缝顶上。切换过程必须零掉电不重启，还要在高低温机舱长期存放且随时拉起满负载。",["宽温高可靠电芯、隔离电源变换模块、切换器件与保护盒", "独立配电板装配、无缝切换电路测试与长储老化筛选", "装在机身航电舱内并独立直连各台飞控计算机与总线"],"整机就算主配电出突发故障，只要飞控不断电，飞机就还能受控滑翔或安全迫降，这是最后一道供电底线。")
    ]}
  };
  const ORDER=["evtol", "evepu", "evbatt", "evfcc"];
  const TIMELINE=[];
  const P=(lv,id)=>{const p=LEVELS[lv].parts.find(x=>x.id===id); if(!p) throw new Error('no part '+lv+'/'+id); return p;};
  const add=(id,t,p,d,u,k,sum)=>{SRC[id]={t,p,d,u,k,sum};};
  const F=(lv,id,text,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.facts.push([text,src]);};
  const S=(lv,id,co,region,role,conf,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.sup.push([co,region,role,conf,a]);};
  const ST=(lv,val,label,src)=>{if(!SRC[src])throw new Error('no src '+src); LEVELS[lv].stats.push([val,label,src]);};
  const T=(date,lv,text,src)=>{if(!SRC[src])throw new Error('no src '+src); TIMELINE.push([date,lv,text,src]);};

  add("e1","Joby 2024 年四季度进展","Joby Aviation","2025-02-26","https://ir.jobyaviation.com/news-events/press-releases/detail/124/joby-reports-record-certification-progress-and-delivery-of","官方","Joby 在美国商业载客适航取证五个阶段中的第四阶段取得创纪录进展。");
  add("e2","BETA：A250 获 FAA 特殊适航证","BETA Technologies","2026-10-21","https://investors.beta.team/news-events/press-releases/detail/121/beta-becomes-first-company-to-secure-landmark-faa-authorization-to-conduct-flight-operations-with-prospective-customers-in-electric-vtol-aircraft","官方","BETA 的 A250 获准凭市场调研类特殊适航证，与运营方和相关方一起开展飞行。");
  add("e3","Wisk 发布第六代自主飞行四座 eVTOL","Wisk Aero","2022-10-03","https://wisk.aero/newsroom/generation6","官方","第六代机是 Wisk 准备投放市场的机型，也是首个向 FAA 申请型号合格证的自主飞行 eVTOL。");
  add("e4","Wisk 第六代机完成首飞","Wisk Aero","2025-12-16","https://wisk.aero/newsroom/wisk-completes-first-flight-of-generation-6-autonomous-evtol","官方","飞机在加州 Hollister 的试飞场完成首次垂直起飞、悬停和稳定飞行动作。");
  add("e5","亿航 EH216-S 获中国民航局型号合格证","Unmanned Airspace","2023-10-13","https://www.unmannedairspace.info/urban-air-mobility/ehang-announces-caac-type-certification-for-its-eh216-s-autonomous-air-vehicle/","媒体","EH216-S 取得中国民航局正式颁发的型号合格证。");
  add("e6","亿航：获中国民航局生产许可证","亿航智能","2024-04-07","https://www.ehang.com/cn/news/1059.html","官方","亿航获得生产许可证，EH216-S 迈入规模化生产。");
  add("e7","亿航：运营航司获运营合格证","亿航智能","2025-03-30","https://www.ehang.com/cn/news/1195.html","官方","EH216-S 的相关运营航司正式获得运营合格证（OC）。");
  add("e8","峰飞：V2000CG 适航进展","峰飞航空科技","2026-06","https://www.autoflight.com/zh/news/sanji/","官方","V2000CG 完成符合性验证试验和试飞，2024 年 3 月获中国民航局型号合格证。");
  add("e9","御风未来公司简介","御风未来","2023-03","https://www.vertaxi.com/News/index_1009.html","官方","一款纯电复合翼机型：起飞重量 2 吨，设计航程 250 公里，最大速度 200 公里/时，5 座，共 20 个旋翼。");
  add("e10","EASA 为赛峰 EngineUs 100 电机发证","Aviation International News","2025-02-04","https://www.ainonline.com/aviation-news/air-transport/2025-02-04/easa-certifies-safrans-125-kilowatt-engineus-100-electric","媒体","EngineUs 电机最大功率 125 千瓦，功率重量比 5 千瓦/公斤。");
  add("e11","Eve 公布三家 eVTOL 供应商（电推进）","Embraer","2023-06-18","https://www.embraer.com/media-center/en?mediatype=NEWS&detail=14137","官方","Nidec 与 Embraer 的合资公司 Nidec Aerospace 将提供电推进系统。");
  add("e12","Rolls-Royce 关停电推进业务","Aviation Week","2024-09-27","https://aviationweek.com/aerospace/emerging-technologies/rolls-royce-shuts-down-electrical-propulsion-business","媒体","Rolls-Royce 没能给 Rolls-Royce Electrical 找到买家，决定关停这块电推进业务。");
  add("e13","卧龙电驱与沃飞长空签署合资协议","卧龙控股集团","2025-06-18","https://www.wolong.com/index.php/news/info/207.html","官方","合资公司为最大起飞重量 750 至 5,700 公斤的适航航空器提供电推进动力系统。");
  add("e14","沃飞长空：与卧龙电驱成立合资公司","沃飞长空","2025-06-11","https://m.aerofugia.com/news/228","官方","合资公司的技术成果将直接用于沃飞长空 AE200 量产机型，帮助其完成适航取证。");
  add("e15","Joby 与丰田签长期供货协议","Joby Aviation","2023-04-27","https://www.jobyaviation.com/news/joby-and-toyota-expand-partnership-with-long-term-supply-agreement-for-key-powertrain-and-actuation-components","官方","Joby 与丰田签订关键动力总成和作动部件的长期供货协议。");
  add("e16","Vertical Aerospace 选定 Molicel","Molicel","2022-07-06","https://www.molicel.com/newsroom/vertical-aerospace-and-molicel-partner-to-power-the-vx4/","官方","Vertical 选择 Molicel 为 VX4 提供高性能电芯。");
  add("e17","Eve 公布三家 eVTOL 供应商（储能与桨）","Embraer","2023-06-18","https://www.embraer.com/media-center/en?mediatype=NEWS&detail=14137","官方","BAE Systems 提供储能系统，DUC Hélice Propellers 提供旋翼和螺旋桨。");
  add("e18","Amprius 发布超高功率高能量电芯","Amprius Technologies","2023-08-03","https://ir.amprius.com/news-events/press-releases/detail/60/amprius-unveils-industry-leading-ultra-high-power-high-energy-lithium-ion-battery-advancing-aviation-and-electric-vehicle-performance","官方","电芯放电倍率 10C，同时能量密度 400 Wh/kg。");
  add("e19","孚能科技：eVTOL 动力方案进展（客户）","孚能科技","2025-03-26","https://farasis.com/content/details_32_941.html","官方","孚能科技称其方案已用于全球领先的 eVTOL 企业、时的科技等多家低空飞行企业。");
  add("e20","孚能科技：eVTOL 动力方案进展（下一代电芯）","孚能科技","2025-03-26","https://farasis.com/content/details_32_941.html","官方","第二代 Plus 版 eVTOL 电芯预计 2026 年量产，能量密度大于 350Wh/kg。");
  add("e21","常熟市政府：正力新能航空能源系统首批量产交付","常熟市人民政府","2025-08","https://www.changshu.gov.cn/zgcs/c100293/202508/5b3d9ade3269450b9ad1daa7b9cc7a50.shtml","官方","产品能量密度超 320Wh/kg，15 分钟可快充至 80%，电量剩 20% 时仍可 12C 以上放电。");
  add("e22","艾邦锂电网：国轩与亿航定制 46 系电池","艾邦锂电网","2025-06-19","https://www.aibanglib.com/a/27675","自媒体","定制的 46 系圆柱电芯能量密度 310Wh/kg，常温下 18 分钟可快充至 80%。");
  add("e23","亿纬锂能：eVTOL 电池布局","财联社","2024-05-29","https://m.cls.cn/detail/1689619","媒体","亿纬锂能称已配合一家国外企业做了三年研究，交付了 A 样产品。");
  add("e24","亿航：高能量固态电池飞行测试","亿航智能","2024-11-13","https://www.ehang.com/cn/news/1136.html","官方","EH216-S 搭载该电池完成 48 分 10 秒的单次不间断飞行测试。");
  add("e25","Garmin：G3000 入选 Joby","Garmin","2021-02-10","https://www.garmin.com/en-US/newsroom/press-release/aviation/garmin-g3000-integrated-flight-deck-selected-by-joby-aviation-for-revolutionary-evtol-aircraft/","官方","Joby 为其 eVTOL 选用 Garmin G3000 综合航电。");
  add("e26","Vertical 与 Lilium 选用 Honeywell Anthem","Vertical Mag","2021-10-05","https://verticalmag.com/news/vertical-aerospace-lilium-select-honeywell-anthem-flight-deck/","媒体","Vertical Aerospace 和 Lilium 将在各自的 eVTOL 上采用 Honeywell Anthem 驾驶舱。");
  add("e27","Vertical 与 Honeywell 扩大合作","Honeywell Aerospace","2025-05-08","https://www.honeywellaerospace.com/us/en/company/newsroom/2025/05/vertical-aerospace-honeywell-expand-partnership-to-bring-vx4-evtol-to-market","官方","Honeywell 继续推进其飞控和飞机管理系统的取证与生产工作。");
  add("e28","Eve 公布航电、飞控与热管理供应商（航电与作动）","Embraer","2023-11-06","https://www.embraer.com/media-center/en/?mediatype=NEWS&detail=13941","官方","Garmin 提供航电，Liebherr-Aerospace 提供飞控作动器。");
  add("e29","Eve 公布传感器、导航供应商","Embraer","2024-01-29","https://www.embraer.com/media-center/en?mediatype=NEWS&detail=19039","官方","Thales 提供大气数据方案（传感器和计算机），Honeywell 提供制导、导航和外部照明。");
  add("e30","Supernal 与 UMBRAGROUP 合作","PR Newswire","2023-06-21","https://www.prnewswire.com/news-releases/supernal-partners-with-umbragroup-on-new-light-weight-actuation-technology-for-evtol-vehicles-301856812.html","官方","UMBRAGROUP 将提供作动器和电机控制电子设备。");
  add("e31","昂际航电与边界智控签署合作备忘录","昂际航电","2023-03-27","https://www.aviagesystems.com/news/angjihangdianyu-3","官方","双方 2023 年 3 月 23 日签署 AAM 航电套件和飞控系统方案联合开发备忘录。");
  add("e32","Crane 与 BAE Systems 合作电源管理","Crane Aerospace & Electronics","2021-05-11","https://www.craneae.com/news/news-crane-aerospace-electronics-collaborate-bae-systems-power-electronics-jaunt-air-mobility","官方","BAE Systems 与 Crane A&E 一起为 Jaunt 的 AAM 平台开发电源管理系统。");
  add("e33","Toray 与 Joby 签长期供货协议","Toray Advanced Composites","2020-12-08","https://www.toraytac.com/newsroom/news-item/2020/12/8/Toray-Advanced-Composites-and-Joby-Aviation-Finalize-a-Long_Term-Supply-Agreement","官方","Toray Advanced Composites 与 Joby 签订飞机用复合材料的长期供货协议。");
  add("e34","Leonardo 与 Vertical 合作 VX4 机身","Leonardo","2022-02-08","https://www.leonardo.com/en/press-release-detail/-/detail/08-02-2022-leonardo-and-vertical-aerospace-announce-collaboration-on-fuselage-development-program","官方","Vertical 与 Leonardo 合作开发 VX4 的机身。");
  add("e35","Eve 公布机翼供应商","Embraer","2024-02-19","https://www.embraer.com/media-center/en?mediatype=NEWS&detail=13860","官方","Aciturri 负责机翼蒙皮、翼梁和前后缘的开发与制造。");
  add("e36","Eve 公布座椅与尾翼供应商","Embraer","2024-01-29","https://www.embraer.com/media-center/en?mediatype=NEWS&detail=19039","官方","RECARO 提供座椅，FACC 提供水平和垂直尾翼，包括方向舵和升降舵。");
  add("e37","航空工业复材与沃兰特签合作意向书","第一财经","2024-08-05","https://www.yicai.com/news/102218678.html","媒体","航空工业复材与上海沃兰特航空签订 eVTOL 复合材料合作意向书。");
  add("e38","荣格工业资源网：碳纤维复合材料与飞行汽车","国际塑料商情","2025-04-01","https://www.industrysourcing.cn/article/466304","自媒体","小鹏“陆地航母”飞行器用 T700 级碳纤维做主体结构，比铝合金减重 40%。");
  add("e39","Hartzell 首款电动飞机螺旋桨获 FAA 认证","Aviation International News","2025-07-21","https://www.ainonline.com/aviation-news/futureflight/2025-07-21/faa-certifies-hartzells-first-electric-engine-propeller","媒体","Hartzell 成为首家让专为先进空中交通设计的螺旋桨通过 FAA 认证的公司。");
  add("e40","Supernal、Hyundai WIA 与 Mecaer 合作起落架","PR Newswire","2023-10-19","https://www.prnewswire.com/apac/news-releases/supernal-hyundai-wia-and-mecaer-aviation-group-partner-to-accelerate-evtol-landing-gear-development-301961415.html","官方","三方合作加快 eVTOL 起落架开发。");
  add("e41","Eve 公布热管理供应商","Embraer","2023-11-06","https://www.embraer.com/media-center/en/?mediatype=NEWS&detail=13941","官方","Intergalactic 提供热管理系统。");
  add("e42","Joby 扩大加州产能","Joby Aviation","2025-07-15","https://ir.jobyaviation.com/news-events/press-releases/detail/133/joby-expands-manufacturing-capacity-in-california-and-ohio","官方","Joby 将把加州 Marina 工厂的产能翻倍，总面积 43.55 万平方英尺。");
  add("e43","Joby 选址俄亥俄州代顿建厂","Joby Aviation","2023-09-18","https://ir.jobyaviation.com/news-events/press-releases/detail/72/joby-selects-dayton-ohio-birthplace-of-aviation-for","官方","Joby 计划建一座每年可交付 500 架飞机的工厂。");
  add("e44","Joby 与丰田成立合资公司","Toyota Motor Corporation","2026-06-30","https://global.toyota/en/newsroom/corporate/44579871.html","官方","Joby 与丰田成立合资公司，启动制造联盟的第一阶段。");
  ST("evtol","500 架/年","Joby 代顿工厂规划产能","e43");
  ST("evtol","第 4/5 阶段","Joby 在美取证进度（2025 年初）","e1");
  ST("evtol","2023 年 10 月","EH216-S 获中国民航局型号合格证","e5");
  ST("evtol","2 吨 / 5 座","御风未来一款复合翼机型的起飞重量与座位数","e9");
  ST("evepu","125 千瓦","赛峰 EngineUs 100 最大功率","e10");
  ST("evepu","5 千瓦/公斤","EngineUs 100 功率重量比","e10");
  ST("evbatt","400 Wh/kg","Amprius 高功率电芯能量密度","e18");
  ST("evbatt","10C","同一款电芯的放电倍率","e18");
  ST("evbatt","320+ Wh/kg","正力新能量产交付产品能量密度","e21");
  ST("evbatt","15 分钟","同一产品快充至 80% 的时间","e21");
  F("evtol","fuselage","Toray Advanced Composites 与 Joby 签了飞机用复合材料的长期供货协议。","e33");
  F("evtol","fuselage","Vertical Aerospace 与 Leonardo 合作开发 VX4 的机身。","e34");
  F("evtol","fuselage","小鹏“陆地航母”飞行器用 T700 级碳纤维做主体结构，比铝合金减重 40%。","e38");
  F("evtol","fuselage","航空工业复材与上海沃兰特航空签了 eVTOL 复合材料合作意向书。","e37");
  F("evtol","fuselage","Joby 计划在俄亥俄州代顿建一座每年可交付 500 架飞机的工厂，并把加州 Marina 工厂产能翻倍。","e43");
  F("evtol","wing","Eve 的机翼交给 Aciturri：蒙皮、翼梁和前后缘都由它开发制造。","e35");
  F("evtol","wing","御风未来的一款复合翼机型起飞重量 2 吨，设计航程 250 公里，共 20 个旋翼。","e9");
  F("evtol","tail","Eve 的水平和垂直尾翼（含方向舵、升降舵）由 FACC 提供。","e36");
  F("evtol","epu","赛峰 EngineUs 100 电机取得 EASA 认证，最大功率 125 千瓦，功率重量比 5 千瓦/公斤。","e10");
  F("evtol","epu","Eve 的电推进系统由 Nidec 与 Embraer 的合资公司 Nidec Aerospace 提供。","e11");
  F("evtol","epu","Rolls-Royce 没能给旗下电推进业务找到买家，在 2024 年决定关停。","e12");
  F("evtol","epu","卧龙电驱与沃飞长空成立合资公司，为最大起飞重量 750 至 5,700 公斤的适航航空器做电推进系统。","e13");
  F("evtol","epu","Joby 与丰田签了关键动力总成和作动部件的长期供货协议。","e15");
  F("evtol","prop","Hartzell 的螺旋桨是首款专为先进空中交通设计并通过 FAA 认证的产品。","e39");
  F("evtol","prop","Eve 的旋翼和螺旋桨由 DUC Hélice Propellers 提供。","e17");
  F("evtol","tilt","Supernal 找 UMBRAGROUP 供作动器和电机控制电子设备。","e30");
  F("evtol","battery","Vertical Aerospace 选 Molicel 为 VX4 提供高性能电芯。","e16");
  F("evtol","battery","Eve 的储能系统由 BAE Systems 提供。","e17");
  F("evtol","battery","EH216-S 搭载一款高能量固态电池，完成了 48 分 10 秒的单次不间断飞行测试。","e24");
  F("evtol","battery","正力新能的航空能源系统已首批量产交付，能量密度超 320Wh/kg。","e21");
  F("evtol","hv","BAE Systems 与 Crane A&E 一起为 Jaunt 的机型开发电源管理系统。","e32");
  F("evtol","fcc","Honeywell 在为 Vertical 推进飞控和飞机管理系统的取证与生产。","e27");
  F("evtol","fcc","Wisk 的第六代机是首个向 FAA 申请型号合格证的自主飞行 eVTOL。","e3");
  F("evtol","fcc","昂际航电与边界智控在 2023 年 3 月签约，联合开发航电套件和飞控系统方案。","e31");
  F("evtol","gear","Supernal、Hyundai WIA 和 Mecaer Aviation Group 三方合作开发 eVTOL 起落架。","e40");
  F("evtol","avionics","Joby 选用 Garmin G3000 综合航电。","e25");
  F("evtol","avionics","Vertical Aerospace 和 Lilium 都选了 Honeywell Anthem 驾驶舱。","e26");
  F("evtol","avionics","Eve 的航电由 Garmin 提供，制导和导航由 Honeywell 提供。","e28");
  F("evtol","thermal","Eve 的热管理系统由 Intergalactic 提供。","e41");
  F("evepu","stator","赛峰 EngineUs 100 是已获 EASA 认证的航空电机，最大功率 125 千瓦。","e10");
  F("evepu","rotor","EngineUs 100 的功率重量比为 5 千瓦/公斤。","e10");
  F("evepu","hub","专为这类飞机设计的螺旋桨已有通过 FAA 认证的先例，来自 Hartzell。","e39");
  F("evepu","inverter","UMBRAGROUP 为 Supernal 提供的不只是作动器，还有电机控制电子设备。","e30");
  F("evepu","housing","沃飞长空与卧龙电驱合资公司的成果将直接用于 AE200 量产机型。","e14");
  F("evepu","cooling","Eve 把热管理单独交给一家供应商 Intergalactic。","e41");
  F("evbatt","cell","Amprius 的一款电芯在 400 Wh/kg 能量密度下做到 10C 放电。","e18");
  F("evbatt","cell","正力新能量产交付的产品能量密度超 320Wh/kg，15 分钟可充到 80%，电量剩 20% 时仍能 12C 以上放电。","e21");
  F("evbatt","cell","孚能科技的第二代 Plus 版 eVTOL 电芯预计 2026 年量产，能量密度大于 350Wh/kg。","e20");
  F("evbatt","cell","国轩为亿航定制的 46 系圆柱电芯能量密度 310Wh/kg，常温 18 分钟可充到 80%。","e22");
  F("evbatt","cell","亿纬锂能称已配合一家国外企业做了三年研究，并交付 A 样产品。","e23");
  F("evbatt","cell","Vertical Aerospace 的 VX4 用 Molicel 的电芯。","e16");
  F("evbatt","enclosure","Eve 把整套储能系统交给 BAE Systems。","e17");
  F("evbatt","bms","BAE Systems 与 Crane A&E 合作为 Jaunt 的机型开发电源管理系统。","e32");
  F("evfcc","fcc","Honeywell 在为 Vertical 推进飞控和飞机管理系统的取证与生产。","e27");
  F("evfcc","fcc","昂际航电与边界智控联合开发面向 AAM 的航电套件和飞控系统方案。","e31");
  F("evfcc","adc","Eve 的大气数据方案来自 Thales，包含传感器和一台计算机。","e29");
  F("evfcc","gnss","Eve 的制导和导航设备由 Honeywell 提供。","e29");
  F("evfcc","ema","Eve 的飞控作动器由 Liebherr-Aerospace 提供。","e28");
  F("evfcc","ema","Joby 的作动部件来自与丰田的长期供货协议。","e15");
  F("evfcc","inceptor","Vertical Aerospace 和 Lilium 的驾驶舱都选了 Honeywell Anthem。","e26");
  S("evtol","fuselage","Toray Advanced Composites","美国/日本","为 Joby 长期供复合材料","A","e33");
  S("evtol","fuselage","Leonardo","意大利","与 Vertical 合作开发 VX4 机身","A","e34");
  S("evtol","fuselage","航空工业复材","中国","与沃兰特合作 eVTOL 复合材料","B","e37");
  S("evtol","wing","Aciturri","西班牙","Eve 机翼蒙皮、翼梁与前后缘","A","e35");
  S("evtol","tail","FACC","奥地利","Eve 的水平与垂直尾翼","A","e36");
  S("evtol","epu","赛峰","法国","EngineUs 100 电机，已获 EASA 认证","B","e10");
  S("evtol","epu","Nidec Aerospace","美国/日本","Eve 的电推进系统","A","e11");
  S("evtol","epu","卧龙电驱","中国","与沃飞长空合资做电推进系统","A","e13");
  S("evtol","epu","丰田","日本","为 Joby 供动力总成与作动部件","A","e15");
  S("evtol","prop","Hartzell Propeller","美国","首款获 FAA 认证的 AAM 螺旋桨","B","e39");
  S("evtol","prop","DUC Hélice Propellers","法国","Eve 的旋翼与螺旋桨","A","e17");
  S("evtol","tilt","UMBRAGROUP","意大利","作动器与电机控制电子","A","e30");
  S("evtol","battery","Molicel","中国台湾","Vertical VX4 的电芯","A","e16");
  S("evtol","battery","BAE Systems","英国","Eve 的储能系统","A","e17");
  S("evtol","battery","正力新能","中国","航空能源系统，已首批量产交付","A","e21");
  S("evtol","battery","孚能科技","中国","eVTOL 电芯，客户含时的科技","A","e19");
  S("evtol","hv","Crane Aerospace & Electronics","美国","与 BAE 合作电源管理系统","A","e32");
  S("evtol","fcc","Honeywell","美国","Vertical 的飞控与飞机管理系统","A","e27");
  S("evtol","fcc","Liebherr-Aerospace","德国","Eve 的飞控作动器","A","e28");
  S("evtol","fcc","边界智控","中国","与昂际航电联合开发飞控方案","A","e31");
  S("evtol","gear","Mecaer Aviation Group","意大利","与 Supernal 合作开发起落架","A","e40");
  S("evtol","gear","Hyundai WIA","韩国","与 Supernal 合作开发起落架","A","e40");
  S("evtol","avionics","Garmin","美国","Joby 与 Eve 的航电","A","e25");
  S("evtol","avionics","Honeywell","美国","Anthem 驾驶舱，用于 Vertical","B","e26");
  S("evtol","avionics","昂际航电","中国","与边界智控联合开发 AAM 航电套件","A","e31");
  S("evtol","thermal","Intergalactic","美国","Eve 的热管理系统","A","e41");
  S("evepu","stator","赛峰","法国","EngineUs 100 电机","B","e10");
  S("evepu","hub","Hartzell Propeller","美国","获 FAA 认证的电动飞机螺旋桨","B","e39");
  S("evepu","inverter","UMBRAGROUP","意大利","电机控制电子设备","A","e30");
  S("evepu","housing","卧龙电驱","中国","与沃飞长空合资做电推进系统","A","e14");
  S("evbatt","cell","Amprius","美国","400 Wh/kg、10C 高功率电芯","A","e18");
  S("evbatt","cell","Molicel","中国台湾","Vertical VX4 的电芯","A","e16");
  S("evbatt","cell","孚能科技","中国","eVTOL 电芯","A","e20");
  S("evbatt","cell","正力新能","中国","航空电芯与能源系统","A","e21");
  S("evbatt","cell","国轩高科","中国","为亿航定制 46 系圆柱电芯","C","e22");
  S("evbatt","cell","亿纬锂能","中国","已交付 eVTOL 电池 A 样","B","e23");
  S("evbatt","enclosure","BAE Systems","英国","Eve 的储能系统","A","e17");
  S("evfcc","fcc","Honeywell","美国","飞控与飞机管理系统","A","e27");
  S("evfcc","fcc","边界智控","中国","与昂际航电联合开发飞控方案","A","e31");
  S("evfcc","adc","Thales","法国","Eve 的大气数据传感器与计算机","A","e29");
  S("evfcc","gnss","Honeywell","美国","Eve 的制导与导航设备","A","e29");
  S("evfcc","ema","Liebherr-Aerospace","德国","Eve 的飞控作动器","A","e28");
  S("evfcc","ema","UMBRAGROUP","意大利","为 Supernal 供作动器","A","e30");
  S("evfcc","ema","丰田","日本","为 Joby 供作动部件","A","e15");
  T("2020-12","supply","Toray 与 Joby 签订复合材料长期供货协议。","e33");
  T("2021-02","supply","Joby 选用 Garmin G3000 航电。","e25");
  T("2022-07","supply","Vertical Aerospace 选定 Molicel 供电芯。","e16");
  T("2022-10","tech","Wisk 发布第六代自主飞行四座机型，向 FAA 申请型号合格证。","e3");
  T("2023-04","supply","Joby 与丰田签订动力总成和作动部件长期供货协议。","e15");
  T("2023-06","supply","Eve 公布电推进、储能和螺旋桨供应商。","e11");
  T("2023-09","supply","Joby 选址俄亥俄州代顿，规划年产 500 架的工厂。","e43");
  T("2023-10","cert","亿航 EH216-S 取得中国民航局型号合格证。","e5");
  T("2024-03","cert","峰飞 V2000CG 取得中国民航局型号合格证。","e8");
  T("2024-04","cert","亿航取得生产许可证，EH216-S 进入规模化生产。","e6");
  T("2024-09","supply","Rolls-Royce 决定关停电推进业务。","e12");
  T("2025-02","cert","赛峰 EngineUs 100 电机取得 EASA 认证。","e10");
  T("2025-03","cert","EH216-S 的运营航司取得运营合格证。","e7");
  T("2025-07","cert","Hartzell 的电动飞机螺旋桨通过 FAA 认证。","e39");
  T("2025-07","supply","Joby 宣布把加州 Marina 工厂产能翻倍。","e42");
  T("2025-12","tech","Wisk 第六代机完成首飞。","e4");
  T("2026-06","supply","Joby 与丰田成立合资公司，启动制造联盟。","e44");
  T("2026-10","cert","BETA 的 A250 取得 FAA 市场调研类特殊适航证。","e2");
  TOPICS.evtol={id:"evtol",name:"电动垂直起降飞行器",en:"eVTOL aircraft",root:"evtol",main:{},tl:{"cert": "适航取证", "supply": "供应链与产能", "tech": "产品与技术"},tlTitle:"先拿证，再谈量产",tlSpan:"2020 年 12 月 – 2026 年 10 月",SRC,LEVELS,ORDER,TIMELINE};
})();
