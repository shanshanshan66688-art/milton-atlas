/* 课题：连续血糖监测仪。骨架在前，事实与供应商在后用 F()/S()/ST()/T() 逐条填入，每条引文都由程序回原文核对过。 */
(function(){
  const SRC={};
  const part=(id,name,en,qty,blurb,chain,take,drill)=>({id,name,en,qty,blurb,facts:[],chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup:[],rep:[],take,drill});
  const LEVELS={
   cgm:{name:"连续血糖监测仪",en:"Continuous Glucose Monitor",scale:"示意模型，通用造型，未按真实尺寸",view:[.55,.3,.8],
    intro:"贴在皮肤上的监测仪拆开后，最外层是覆盖贴和胶层，中间是底座、发射器与电路组件，底下伸出一根细软的传感器丝进入皮下。旁边配有帮着打针贴片的施针器，以及负责显示曲线的读取端。整套装置把皮下微弱的化学信号变成连续读数，省去了频繁扎手指采血的麻烦。",
    stats:[],
    parts:[
     part("overpatch","外层覆盖贴","Overpatch","1 片","贴在监测仪最外面的大号透气贴片，用来把整个传感器牢牢压在皮肤上。难在既要扛住日常洗澡、出汗和衣物摩擦，又不能闷得皮肤发红发痒，撕下时还不能太疼。",["医用无纺布、透气聚氨酯薄膜、低敏压敏胶", "医用涂胶、透气微孔加工与精密模切包装", "随传感器套装出厂或作为佩戴加固耗材"],"单价虽低却直接影响实际佩戴时长。贴片提前翘边脱落是常见失效原因，做好透气和黏性平衡很见功底。"),
     part("adhesive","医用胶层","Medical Adhesive","1 片","底座下方直接接触皮肤的环形胶层，负责把监测仪稳稳固定在手臂或腹部。难在长期沾水出汗后仍不松动移位，同时要尽量降低过敏风险，避免皮下细丝跟着晃动。",["医用级丙烯酸酯压敏胶、透气基材与背衬", "精密涂布、烘干固化、复合与环形模切", "贴合在传感器底座背面并装入施针器内"],"医用皮肤胶的配方认证周期长、替换门槛高。佩戴后是否容易起红疹，往往直接决定用户愿不愿意持续复购。"),
     part("base","底座","Sensor Base","1 个","粘在皮肤上的硬质塑料圆盘，中心留孔让传感器丝穿过，上面带卡槽用来扣住发射器。难在薄壁结构要做得又轻又牢，卡扣尺寸必须精准，装上发射器才不松动进水。",["医用级聚碳酸酯、工程塑料粒子与色母", "多腔精密注塑成型、尺寸检测与洁净装配", "与胶层及传感器丝组装成一次性贴片"],"虽然只是塑料结构件，但卡扣公差和表面平整度关系到防水与佩戴舒适度，大批量生产极度依赖模具精度。"),
     part("filament","传感器丝","Sensor Filament","1 根","从底座中心扎入皮下组织液的细软探针，把葡萄糖浓度转化成极微弱的电信号。难在既要细软到皮下几乎无感且不易折断，又要在丝面均匀涂覆多层化学敏感材料。",["贵金属细丝或柔性基材、生物酶与高分子膜", "微电极制备、精密涂覆、固化与严密筛选", "穿入传感器底座中心并装入导入针槽内"],"整台仪器最值钱也最容易拉低良率的部分就在这根细丝。批次一致性高低，直接决定产品要不要靠扎血校准。","cgm_elec"),
     part("transmitter","发射器","Transmitter","1 个","扣在底座上的扁圆电子模块，负责读取传感器丝送来的微弱电流，算出血糖数值并无线发出去。难在硬币大小的密封壳里同时兼顾极低功耗、强抗干扰和可靠防水。",["低功耗芯片、微型电路板、电池与塑料壳", "精密贴片焊接、灌封防水、焊接封装与测试", "扣合在传感器底座上或集成进一体式贴片"],"发射器做成可重复使用还是随贴片一起丢弃，是行业路线分水岭。芯片集成度提升正推动一体式方案加速降本。","cgm_tx"),
     part("battery","纽扣电池","Button Cell Battery","1 枚","装在贴片内部供电的扁圆形小电池，支撑传感器连续采集信号和定时发送无线数据。难在体积要极薄极轻，货架久放后电量不能跑光，发送数据瞬间还要顶得住电流脉冲。",["氧化银或锂锰正负极材料、隔膜与金属壳", "粉体压片、注液封口、点焊引脚与老化筛选", "焊接或压装在监测仪发射器的电路板上"],"电池自放电速度与酶层寿命一起决定产品保质期。医用纽扣电池比拼的不是标称容量，而是低漏电与高一致性。"),
     part("pcb","电路板","Circuit Board","1 块","承载各类微型芯片和供电线路的圆形薄板，把微弱电流采集、数据处理和无线发送串成一体。难在方寸圆板上既要做好弱电屏蔽防干扰，又要保证板面绝对洁净不漏电。",["超薄覆铜板、阻焊油墨与沉金电镀化学品", "精细线路蚀刻、微孔钻镀、表面沉金与电测", "贴装微型芯片后装入监测仪发射器壳体中"],"微型电路板供应链本身很成熟，但血糖仪对板面绝缘洁净度要求苛刻，残留微量杂质就可能拖偏弱电测量。"),
     part("antenna","天线","Antenna","1 副","沿着电路板边缘绕出的细铜线或铜片，负责把整理好的血糖数据通过无线电波传给手机。难在紧贴着充满水分的人体皮肤，信号极易被身体吸收跑偏，必须专门调校。",["高纯度铜箔、柔性线路基材与高频匹配元件", "蚀刻或精密冲压成形、贴体阻抗调校测试", "集成在发射器电路板边缘连接蓝牙芯片"],"天线本身物料成本极低，但贴身佩戴容易断连一直是体验短板，谁能把人体吸收影响调顺，信号稳定性就高一截。"),
     part("seal","密封圈","Sealing Ring","1 圈","垫在发射器与底座接口之间的弹性薄环，用来挡住洗澡水、汗液和灰尘渗进金属触点。难在扣合力度很小时也要压得严丝合缝，反复拆装后还不能变形老化。",["医用级液态硅橡胶、氟橡胶与硫化助剂", "精密液态硅胶注塑、修边去毛刺与气密检验", "嵌装在监测仪底座与发射器的扣合槽内"],"分体式监测仪最怕汗水渗入触点引发信号乱跳。密封圈虽然不起眼，却是守住日常洗澡游泳防水底线的关键小件。"),
     part("liner","离型纸","Release Liner","1 片","贴上皮肤前揭掉的那层圆形薄纸，用来在储存和运输途中护住医用胶层不粘灰、不干裂。难在剥离手感要拿捏极准，单手轻扯能利落揭开，放盒里又绝不提前翘起。",["格拉辛原纸或聚酯薄膜、有机硅离型涂剂", "有机硅离型涂布、固化烘干与带拉耳模切", "覆贴在传感器医用胶层外侧作保护面"],"离型纸看似普通包装纸，但硅油配方一旦和医用胶层不兼容，存放久了就会转移残留，反而把皮肤胶的黏性毁掉。"),
     part("applicator","施针器","Applicator","1 个","套在监测仪外面的圆筒形一次性工具，一按就能把软细丝快速送进皮下并瞬间收回钢针。难在整套击发和回针动作要在眨眼间完成，既尽量减少痛感，又把废针锁在里面防扎手。",["医用注塑塑料、不锈钢弹簧与中空导入针", "精密注塑、弹簧预压装入、整机装配与灭菌", "预装传感器贴片后作为整盒产品出厂"],"每换一枚贴片就得消耗一个施针器，它的零件数量与自动化组装节拍直接左右单盒成本，也是减塑降本的重点。","cgm_app"),
     part("reader","读取端","Reader","1 台","接收发射器数据的专用接收机或智能手机软件，把离散数字连成直观的血糖波动曲线，并在数值越界时发出提醒。难在适配五花八门的手机系统，保持后台长期稳连不漏报。",["通用移动终端硬件、蓝牙模块与配套软件", "移动应用开发、数据加密、系统兼容与认证", "作为监测系统终端向使用者呈现数据"],"专用手持接收器正逐步被手机软件替代，硬件成本大幅缩减，竞争重心也转向蓝牙稳连体验与软件合规迭代能力。")
    ]},
   cgm_elec:{name:"传感器酶电极",en:"Sensor Enzyme Electrode",scale:"示意模型，局部放大，未按真实尺寸",view:[.55,.3,.8],
    intro:"把伸进皮下的传感器丝尖端切开放大，能看到像洋葱一样的同心结构。中心是芯材与绝缘层，外面依次排布工作、参比和对电极，再层层包上介体、生物酶、限扩散膜和生物相容涂层，尾端则留出触点接通发射器。这套微观化学工厂，决定着整机测得准不准。",
    stats:[],
    parts:[
     part("core","芯材","Electrode Core","1 根","传感器丝最里面的金属细丝或柔性聚合物骨架，既撑起整根细丝的韧性，又负责把电信号导出来。难在跟着肌肉活动反复弯折不能脆断，表面还得极度光滑洁净以便上层附着。",["高纯贵金属细丝、医用聚酰亚胺柔性薄膜", "精密拉丝或激光微切割、表面等离子清洗", "作为底层骨架承托绝缘层与各组电极"],"金属细丝路线和柔性薄膜印刷路线代表两种截然不同的工艺架构。薄膜路线更利于卷对卷大规模降本，工艺切换门槛极高。"),
     part("insulation","绝缘层","Insulation Layer","1 层","紧包在芯材外面的极薄绝缘保护衣，把不同电极的导电通道彻底隔开，只露出指定反应窗口。难在泡在潮湿组织液里多日不能出现微小针孔，否则漏电流会直接淹没血糖信号。",["医用聚酰亚胺、派瑞林或含氟绝缘高分子", "气相沉积、精密浸涂固化与激光开窗刻蚀", "包覆在电极芯材表面隔离相邻导电区"],"绝缘层的极细针孔肉眼根本看不见，却会让整批传感器信号漂移。激光开窗的面积精度，直接影响每根丝的灵敏度。"),
     part("working","工作电极","Working Electrode","1 段","丝尖端裸露的一段导电金属环带，专门承接化学反应放出的电子，把葡萄糖浓度变成电流。难在金属表面微观粗糙度和有效面积必须批批一致，稍有杂质就会导致灵敏度跑偏。",["铂、金靶材、高纯贵金属浆料或碳基浆料", "磁控溅射、精密电镀或丝网印刷与表面活化", "位于丝尖反应区下方直接承托酶与介体"],"单根传感器用掉的贵金属微乎其微，真正贵在极高一致性的表面电化学处理，它是传感器不用频繁校准的底层基础。"),
     part("reference","参比电极","Reference Electrode","1 段","位于工作电极上方的氯化银金属环带，给测量电路提供一根纹丝不动的电压标尺。难在长期浸泡在含氯离子和蛋白质的组织液里，电位不能慢慢漂移，否则整条曲线都会跟着偏移。",["高纯银丝、银氯化银浆料与专用氯化试剂", "银层电镀或印刷、精准氯化反应与保护涂覆", "排布在传感器丝中段与工作电极配对使用"],"佩戴后半程读数逐渐变飘，很多时候问题出在参比电极电位衰减。如何稳住银层消耗速率，是拉长佩戴周期的隐蔽考题。"),
     part("counter","对电极","Counter Electrode","1 段","参比电极上方再留出的一段金属环带，和工作电极一起构成完整电流回路，替参比电极分担电流负荷。难在极小空间里凑出足够导电面积，同时不能在体内引发多余的副反应。",["铂金电极材料、惰性导电碳浆与金属靶材", "薄膜沉积、局部电镀或精密丝网印刷成形", "置于传感器丝电极区构成稳定电流回路"],"把回流任务从参比电极拆出来单独承担，能明显改善长期信号线性度。各电极间距怎么压缩，直接决定丝能做多细。"),
     part("enzyme","葡萄糖氧化酶层","Glucose Oxidase Layer","1 层","涂在工作电极上的生物反应层，专门认出组织液里的葡萄糖并催化它释放电子。难在酶蛋白娇贵怕热怕潮，既要牢牢固定住不流失，又要扛过出厂灭菌并在皮下持续保持活性。",["高纯葡萄糖氧化酶原料、交联剂与稳定剂", "酶液配制、微点涂或浸涂、交联固定与低温烘干", "精准覆盖在传感器丝的工作电极表面"],"酶层配方与固定工艺既是产品保质期上限，也是佩戴天数上限。谁能兼顾高活性和低灭菌损耗，谁就握有深厚工艺积累。"),
     part("mediator","电子介体层","Electron Mediator Layer","1 层","垫在酶层下方的极薄导电高分子层，像接力棒一样把酶反应产生的电子直接递给工作电极。难在用更低电压工作以避开体内其他物质干扰，同时必须锁死在膜内绝不渗进人体。",["氧化还原金属配合物、导电聚合物与交联单体", "高分子化学合成、电化学聚合或精密薄涂", "夹在工作电极与酶层之间充当电子通道"],"引入电子介体能大幅降低工作电压并减少氧气波动影响，是提升抗干扰和准度的关键技术路线，相关专利布局极密。"),
     part("membrane","外层限扩散膜","Diffusion-Limiting Membrane","1 层","包在酶层最外面的半透明多孔薄膜，刻意放慢葡萄糖钻进去的速度，让高血糖时反应也不会过载饱和。难在膜厚和孔隙要控得极稳，涂厚了读数滞后，涂薄了高值就测不准。",["医用聚氨酯、聚碳酸酯与有机硅改性树脂", "精密浸涂或雾化喷涂、控温溶剂挥发成膜", "整层包裹在酶电极外围调控分子通量"],"限扩散膜直接管着测量上限和响应快慢。它对产线温湿度和浸涂提拉速度极度敏感，膜厚稍有波动就会拖垮工厂良率。"),
     part("biocoat","生物相容涂层","Biocompatible Coating","1 层","覆在限扩散膜最表层的超薄亲水层，直接和皮下组织打交道，用来安抚免疫系统、减少蛋白附着和发炎。难在既要长久防住组织包裹排异，又不能堵住葡萄糖正常通过的通道。",["两性离子聚合物、医用亲水凝胶与硅氧烷", "表面接枝改性、超薄浸涂与低温固化处理", "覆于传感器丝最外表面直接接触皮下组织"],"异物排斥和蛋白黏附会逐渐把传感器闷住，是限制单次佩戴时长的物理瓶颈。表层亲水改性做好了，耐用天数才能往上走。"),
     part("contact","接触端","Tail Contact Pads","1 组","传感器丝尾端留在皮肤外面的扁平金属触点，用来顶住发射器底部的导电脚，把极弱电流传进电路板。难在汗气侵蚀和身体微动下始终保持低阻导通，绝不能出现接触不良。",["镀金层材料、高导银浆与柔性接触基材", "选择性镀金、导电胶粘接与精密模切成形", "固装在传感器底座内对接发射器顶针"],"柔软细丝与硬质电路板的交界处最容易出故障。触点电阻稍微跳动就会干扰微弱电流，可靠互连工艺能大幅压低客诉。")
    ]},
   cgm_tx:{parent:"cgm",name:"发射器",en:"Transmitter",scale:"示意模型，分层拆开",view:[.55,.3,.8],
    intro:"把扁圆发射器从上到下揭开，外壳和灌封胶护着一块硬币大小的主板。板上挤着模拟前端芯片、微控制器、蓝牙射频芯片和晶振，边缘绕着板载天线，旁边压着纽扣电池，底面伸出几根弹簧顶针连接皮下电极。整套电子系统核心就两件事：抓准极弱电流，同时把功耗压到极致。",
    stats:[],
    parts:[
     part("shell","外壳","Transmitter Shell","1 套","发射器的上下两片塑料罩壳，把内部电路与电池严严实实包起来，日常防磕碰、防进水并扣紧底座。难在壳壁要尽量做薄做圆润以防衣物刮蹭，合壳焊接时又不能震坏内部芯片。",["医用级聚碳酸酯、工程塑料粒子与脱模剂", "超薄精密注塑、表面磨砂与超声波激光焊接", "封装全部发射器电子件并扣接底座"],"外壳厚度直接决定贴在身上的异物感和撞掉几率。超声或激光焊接的气密良率，是压低整机进水返修的关键一环。"),
     part("pcb","主板","Transmitter Mainboard","1 块","发射器内部圆形多层电路板，把模拟采集区、数字运算区和无线射频区紧凑排布在同一块薄板上。难在微小面积里做好弱电保护环和接地隔离，既防串扰又扛住长期贴身湿热。",["超薄高密度基材、铜箔与环保无铅阻焊剂", "多层压合、微盲孔电镀、精细蚀刻与飞针测试", "装配全部贴片元器件构成发射器核心板"],"把多颗芯片集成到单颗专用芯片后，主板布线面积和层数都在往下缩，顺带减少了焊点数量并提升了制造直通率。"),
     part("afe","模拟前端芯片","Analog Front-End","1 颗","专门伺候皮下电极的精密芯片，负责给电极加稳定偏置电压，再把极微弱的化学电流放大转成数字信号。难在底噪和自身漏电必须压到近乎为零，体温变化时也不能测漂。",["高精度模拟硅晶圆、低噪声放大器电路设计", "特色模拟晶圆代工、超小封装与出厂精度校准", "贴装在主板模拟区紧挨传感器触点引脚"],"模拟前端是发射器里技术门槛最高的芯片。把它与微控制器整合进定制单芯片，正成为行业大幅降本缩体积的主流方向。"),
     part("mcu","微控制器","Microcontroller","1 颗","发射器里的微型大脑，按节拍唤醒采集电路，滤掉身体晃动带来的毛刺，把电流算成血糖值并暂存起来。难在绝大多数时间必须深度休眠省电，醒来瞬间又能稳健算准数据。",["低功耗逻辑晶圆、嵌入式闪存与处理器内核", "标准晶圆制造、超微型封装与底层算法烧录", "贴装于主板中心统筹采样运算与数据存储"],"把滤噪和校准算法放进发射器本地运算，手机离身时也能持续存数不丢档。极低休眠电流是这类医疗选型的硬指标。"),
     part("radio","蓝牙射频芯片","Bluetooth RF Chip","1 颗","带小屏蔽罩的低功耗无线收发芯片，负责把打包好的血糖数据定时发送给手机或接收器。难在贴近人体高损耗环境仍保持稳定穿墙通信，发包瞬间的电流峰值还不能拖垮小电池。",["射频模拟晶圆、微型金属屏蔽罩与匹配器件", "射频芯片制造、微型系统封装与无线认证测试", "焊于主板射频区直接驱动板载天线发射"],"低功耗蓝牙芯片供应高度成熟，如今常见与微控制器合二为一的单芯片方案，既省出宝贵板面空间，又压低物料成本。"),
     part("battery","纽扣电池","Coin Cell Battery","1 枚","焊在发射器主板上的微型动力源，全天候供给电极偏置、芯片运算和无线广播所需的电能。难在全密封灌封壳里绝不能鼓包漏液，长期库存后遇到蓝牙发包峰值电压仍要稳住。",["医用级电芯正负极粉体、电解液与不锈钢壳", "微型电芯卷压、激光点焊引片与全检老化", "点焊固定在发射器主板上提供全程供电"],"随着一次性一体式监测仪普及，电池用完随壳丢弃，单枚采购价、环保合规要求与超低自放电能力成为选型焦点。"),
     part("antenna","板载天线","On-Board Antenna","1 副","沿着圆形主板边缘弯折排布的细铜条，把蓝牙芯片输出的电信号变成无线电波辐射出去。难在紧挨金属电池和人体皮肤，谐振频率极易跑偏，必须靠反复仿真和实测精准调谐。",["电路板高纯铜箔、铜合金弹片与高频电容电感", "板面铜箔蚀刻或冲压成形、暗室辐射场调试", "排布于发射器主板外缘与射频芯片相连"],"直接利用主板铜箔或冲压铜条做天线，比外购陶瓷天线省料又减薄，贴体射频布局功夫成了不增加成本的竞争力。"),
     part("crystal","晶振","Crystal Oscillator","1 颗","米粒大小的石英定时元件，给微控制器和蓝牙芯片敲出精准节拍，确保定时采样和无线握手严丝合缝。难在封装缩到极小以后，还要在环境冷热变化下把走时误差锁死在极窄范围。",["人造石英晶体晶片、微型陶瓷基座与镀金电极", "精密晶片切割、真空微封装与温漂频率分选", "贴装在发射器主板紧邻主控与蓝牙芯片"],"超小型低功耗晶振属于高度标准化的精密器件，单个成本占比很低，但频率一飘就会让蓝牙同步失败、白白耗电。"),
     part("pogo","弹簧顶针触点","Pogo Pin Contacts","数根","从发射器底面探出的几根镀金铜质弹性细针，扣上底座后稳稳顶住传感器丝触点导出微弱电流。难在皮肤拉扯晃动时保持恒定接触压力，既不能戳破软触点，又怕汗汽氧化生锈。",["精密黄铜或铍铜棒材、微细弹簧与厚金镀层", "精密走心机车削、厚金电镀与微型弹簧铆装", "穿透发射器底壳焊在主板对接电极尾端"],"分体式发射器靠弹簧顶针支撑多次拆装互连；转向一次性一体机后，行业常改用导电胶条或直接焊连来砍掉这笔成本。"),
     part("potting","灌封胶","Potting Compound","1 层","填满主板与外壳缝隙的树脂保护层，固化后把芯片和电池整块封死，隔绝水汽并吸收跌落冲击。难在灌注时要钻透微小元件底部不留气泡，且必须低温固化以免热伤电池。",["低应力医用环氧树脂、有机硅灌封胶与固化剂", "真空脱泡配胶、自动精密点胶灌注与低温固化", "灌注于发射器壳内包覆主板与各类元器件"],"灌封把娇贵的微型电路变成实心防水块，大幅拉高了洗澡出汗时的可靠性，代价则是电池耗尽后整块模组难以拆修回收。")
    ]},
   cgm_app:{parent:"cgm",name:"一次性施针器",en:"Disposable Applicator",scale:"示意模型，沿轴线拆开",view:[.55,.3,.8],
    intro:"把圆筒形施针器沿中轴剖开，就像拆开一支精密圆珠笔。外筒里藏着按压释放钮、大小配合的植入弹簧与回缩弹簧，中间套着装贴片的承载座、细长中空的导入针和针头护套，拧开的底部防护盖里还嵌着干燥剂。按下瞬间，它负责把软丝稳准快地送进皮下并收走钢针。",
    stats:[],
    parts:[
     part("body","外筒","Applicator Body","1 个","供单手握持的圆柱形注塑外壳，内壁刻满滑轨、限位筋和卡爪，主导整个出针与回针节奏。难在复杂内腔结构一次成型不能翘曲，滑道阻力必须极低且稳定，否则极易卡针失手。",["医用级聚丙烯、丙烯腈工程塑料与滑爽助剂", "多滑块精密注塑、尺寸全检与无尘包装", "作为施针器主骨架容纳全部击发回缩机构"],"虽然用完一次就扔，外筒却集成了大量精密卡扣和滑道。把零件数往更少里整合，是压缩耗材成本和装配工时的硬功夫。"),
     part("cap","防护盖","Protective Cap","1 个","拧在施针器底部的密封盖，拆封前把无菌导入针、医用胶层和怕潮的酶电极同外界隔绝开。难在既要严丝合缝挡住湿气和细菌，长久存放不失效，又得让老人和手劲小的人能轻松拧开。",["高阻湿医用聚乙烯、聚丙烯树脂与防伪撕环", "螺纹精密注塑、防潮密封测试与洁净装配", "旋紧在施针器底端构成无菌防潮密封腔"],"高阻湿防护盖能帮怕潮的酶层守住保质期。把无菌屏障、防拆封条和旋开拧力做到一颗盖子里，省掉了额外铝箔外袋。"),
     part("button","按压释放部件","Release Button","1 个","施针器顶部的触发机关，手指向下轻按就松开内部卡锁，启动全自动植针贴片流程。难在触发力度要恰到好处，运输磕碰时绝不能误触走火，真按下去又不能太沉导致手抖歪针。",["低摩擦聚甲醛、医用工程塑料与着色母粒", "精密注塑成型、表面防滑纹加工与按力检测", "装于施针器顶端联动内部解锁卡扣机构"],"第一次自己扎针怕不怕，很大程度看释放结构顺不顺手。如今越来越多产品改成贴皮下压自动触发，进一步降低了心理门槛。"),
     part("insert_spring","植入弹簧","Insertion Spring","1 根","施针器内部较粗的蓄力压缩弹簧，平时被压紧锁住，一触发便推着导入针与贴片笔直冲向皮肤。难在长期压着存放后弹力不能衰减，瞬间弹出还要平直有力，避免扎得过浅脱落。",["医用级不锈钢弹簧丝、高碳精密弹簧钢丝", "数控精密卷簧、去应力热处理与弹力分选", "预压装配在施针器上腔驱动承载座下行"],"弹簧久压松弛会直接酿成扎针不到位、贴片白费的尴尬。线材稳定性和自动弹力筛选，是把植入失误率压到极低的幕后功夫。"),
     part("retract_spring","回缩弹簧","Retraction Spring","1 根","专门负责收针的较细弹簧，导入针一触到底便立刻触发，把钢针瞬间抽回筒内，只把软细丝留在皮下。难在回抽时机和力度要卡得极准，收慢了疼，收歪了会把软丝一起带出来。",["微细医用不锈钢弹簧丝与表面减摩涂层", "精密微型卷绕、热定型处理与弹力一致性检验", "套在施针器针座上负责击发后瞬间收针"],"自动瞬间回针不仅让用户几乎看不见针头、减轻紧张感，还把用过的锐针锁死在筒内，直接满足医疗防针刺安全规范。"),
     part("needle","导入针","Introducer Needle","1 根","细长且带开口槽的中空钢针，裹着软趴趴的传感器丝刺破皮肤送进皮下，到位后立刻抽身退出。难在针尖必须极锐利无毛刺以减轻疼痛出血，针槽还不能刮伤娇贵的酶涂层。",["医用级不锈钢毛细管或超薄精密不锈钢带", "激光开槽或卷管、多面刃磨、电解抛光与涂硅", "固接于回缩针座中裹挟传感器丝完成植入"],"扎下去疼不疼、流不流血干扰初期读数，大半看这根针做得够不够细和顺。精密开槽医用针属于小众但工艺很深的细分环节。"),
     part("carrier","传感器承载座","Sensor Carrier","1 个","在施针器内部上下滑动的托架，平时稳稳夹住监测仪贴片，击发时把贴片平整压牢在皮肤上。难在运输颠簸时不能让贴片松脱，压到皮肤后又得干脆松手，抬走施针器时不带起贴片。",["自润滑聚甲醛树脂、医用聚碳酸酯工程塑料", "高精度薄壁注塑、夹持释放力全检与清洗", "滑配于施针器内筒中承托并释放贴片"],"高速产线如何把娇贵的传感器贴片自动装进承载座而不碰伤细丝，是量产自动化一大考验，也直接影响放片成功率。"),
     part("guard","针头护套","Needle Guard","1 个","套在导入针外围的小型保护套管，在拆封前罩住尖锐针头，防止运输震动碰弯针尖或误伤人手。难在套管和针体同心度要求极高，退套或出针时绝不能刮碰针刃和里面的细丝。",["医用级聚乙烯、聚丙烯或医用热塑性弹性体", "微孔精密注塑、同心度光学检测与自动套装", "套接在导入针外围并联动防护盖拆封"],"护套造价低到几乎可以忽略，但装偏一点点就会蹭钝针尖或擦伤酶层。高同心度自动插装，体现的是医械产线基本功。"),
     part("desiccant","干燥剂","Desiccant","1 片","嵌在防护盖内部的一块吸湿小圆片，在货架存放期间持续吃掉渗入筒内的微量水汽，替娇贵的酶层保干。难在吸湿后不能掉粉碎裂，也不能释放挥发物污染电极或医用胶层。",["分子筛吸湿剂、硅胶粉末与医用高分子基材", "吸湿高分子共混注塑、模压成片与干燥封装", "压装嵌固在施针器底部防护盖内腔中"],"把传统松散干燥剂包换成注塑吸湿片后，不仅杜绝了漏粉污染风险，还让自动化产线能高速压装，兼顾洁净与效率。")
    ]}
  };
  const ORDER=["cgm", "cgm_elec", "cgm_tx", "cgm_app"];
  const TIMELINE=[];
  const P=(lv,id)=>{const p=LEVELS[lv].parts.find(x=>x.id===id); if(!p) throw new Error('no part '+lv+'/'+id); return p;};
  const add=(id,t,p,d,u,k,sum)=>{SRC[id]={t,p,d,u,k,sum};};
  const F=(lv,id,text,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.facts.push([text,src]);};
  const S=(lv,id,co,region,role,conf,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.sup.push([co,region,role,conf,a]);};
  const ST=(lv,val,label,src)=>{if(!SRC[src])throw new Error('no src '+src); LEVELS[lv].stats.push([val,label,src]);};
  const T=(date,lv,text,src)=>{if(!SRC[src])throw new Error('no src '+src); TIMELINE.push([date,lv,text,src]);};

  add("c1","雅培：FreeStyle Libre 3 获 FDA 许可","Abbott","2022-05-31","https://abbott.mediaroom.com/2022-05-31-Abbotts-FreeStyle-Libre-R-3-Receives-U-S-FDA-Clearance-Features-Worlds-Smallest,-Thinnest-and-Most-Accurate-14-Day-Glucose-Sensor","官方","雅培称其为世界上最小、最薄、最准确的 14 天血糖传感器。");
  add("c2","德康：Dexcom G7 15 Day 获 FDA 许可","Dexcom (via Nasdaq)","2025-04-10","https://www.nasdaq.com/press-release/dexcom-g7-15-day-receives-fda-clearance-longest-lasting-wearable-and-most-accurate","官方","适用于 18 岁及以上糖尿病患者，总体 MARD 为 8.0%。");
  add("c3","美敦力：Simplera CGM 获 CE 标志","Medtronic","2023-09-21","https://news.medtronic.com/2023-09-21-Medtronic-Diabetes-announces-CE-Mark-for-new-Simplera-TM-CGM-with-disposable-all-in-one-design","官方","新一代 CGM 采用一次性一体化设计。");
  add("c4","美敦力：Simplera 获 FDA 批准并与雅培合作","Medtronic","2024-08-07","https://news.medtronic.com/2024-08-07-Medtronic-announces-FDA-approval-of-Simplera-TM-CGM-and-global-partnership-with-Abbott","官方","Simplera 获 FDA 批准，同时宣布与雅培建立全球合作。");
  add("c5","美敦力：Simplera Sync 获 FDA 批准","Medtronic","2025-04-18","https://news.medtronic.com/2025-04-18-New-Simplera-Sync-TM-sensor-for-the-MiniMed-TM-780G-System-now-FDA-approved","官方","配套 MiniMed 780G 系统的新传感器获 FDA 批准。");
  add("c6","罗氏：Accu-Chek SmartGuide 获 CE 标志","Roche","2024-07-09","https://www.roche.com/media/releases/med-cor-2024-07-09","官方","带 AI 预测算法的 CGM 方案获 CE 标志。");
  add("c7","Senseonics：Eversense 365 获 FDA 许可","Senseonics","2024-09-17","https://www.senseonics.com/investor-relations/news-releases/2024/09-17-2024-120118174","官方","公司称其为全球首款一年期 CGM。");
  add("c8","Korea Biomedical Review：CareSens Air 获 CE-MDR","Korea Biomedical Review","2024-03-04","https://www.koreabiomed.com/news/articleView.html?idxno=23483","媒体","首款获欧盟 MDR 认证的韩国本土 CGM。");
  add("c9","硅基仿生：硅基动感获三类注册证","硅基仿生 (SIBIONICS)","2021-11-05","https://en.sibionics.com/News/112778.html","官方","国内首款自主知识产权的 14 天免校准实时 CGM 获批。");
  add("c10","证券时报 e 公司：硅基动感 GS3 国内获批","新浪财经","2026-03-06","http://finance.sina.com.cn/roll/2026-03-06/doc-inhpzrep9266048.shtml","媒体","GS3 获 NMPA 注册批准，此前已于 2025 年 3 月通过 CE-MDR。");
  add("c11","三诺生物：二代 CGM 获 CE-MDR","三诺生物","2025-07-09","https://www.sinocare.com/zh/newsinfo_1213.html","官方","适用人群覆盖 2 岁及以上。");
  add("c12","鱼跃医疗公告：CGM 获 MDR IIb 类 CE 证书","鱼跃医疗 (公告)","2026-01-29","http://money.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=002223&id=11939633","官方","鱼跃凯立特 Anytime 4、Anytime 5 系列获证。");
  add("c13","钛媒体（动脉网）：国产 CGM 商业化","钛媒体","2025-06-06","https://www.tmtpost.com/7588781.html","媒体","微泰医疗 2024 年动态血糖仪收入 1.8 亿元，同比增长 138%。");
  add("c14","EIN Presswire：移宇科技 TouchCare Nano","Medtrum (via EIN Presswire)","2025-12-18","https://www.einpresswire.com/article/876434807/medtrum-advances-global-adoption-of-touchcare-nano-hybrid-closed-loop-aid-system-to-redefine-modern-diabetes-care","官方","移宇推进混合闭环 AID 系统在全球应用。");
  add("c15","三诺生物：持续葡萄糖监测系统获注册证","三诺生物","2024-12-19","https://www.sinocare.com/zh/newsinfo_1110.html","官方","采用第三代葡萄糖传感制备技术，最长使用 15 天（家用）。");
  add("c16","MDPI Biosensors：新一代血糖监测综述","MDPI Biosensors","2026-09-20","https://www.mdpi.com/2079-6374/16/9/525","媒体","固定化葡萄糖氧化酶使酶传感器在临床和商用中占主导。");
  add("c17","MDPI Biosensors：wired enzyme","MDPI Biosensors","2026-09","https://www.mdpi.com/2079-6374/16/9/462","媒体","1987 年 Heller 团队把介体共价连接到酶上。");
  add("c18","MDPI Sensors：干扰物与选择透过膜","MDPI Sensors","2021-05","https://www.mdpi.com/1424-8220/21/9/3038","媒体","选择透过膜按电荷、尺寸或疏水性阻挡干扰物。");
  add("c19","MDPI Sensors：碳纳米材料血糖传感器综述","MDPI Sensors","2012-05-10","https://www.mdpi.com/1424-8220/12/5/5996","媒体","YSI 首创把葡萄糖氧化酶夹在两层膜之间的结构。");
  add("c20","MDPI Biosensors：MARD 的含义","MDPI Biosensors","2018-05-18","https://www.mdpi.com/2079-6374/8/2/50","媒体","MARD 通过 CGM 读数与参考血糖配对比较得出。");
  add("c21","MDPI Sensors：组织间液与血糖","MDPI Sensors","2010-12-03","https://www.mdpi.com/1424-8220/10/12/10936","媒体","CGM 通常测量组织间液而非血液中的葡萄糖。");
  add("c22","MDPI Biosensors：硼酸类非酶传感","MDPI Biosensors","2023-06-04","https://www.mdpi.com/2079-6374/13/6/618","媒体","硼酸衍生物以可逆共价结合识别葡萄糖。");
  add("c23","MDPI Biosensors：CGM 技术路线","MDPI Biosensors","2023-08-04","https://www.mdpi.com/2079-6374/13/8/788","媒体","雅培、德康、美敦力用留置式电化学传感器，Senseonics 用全植入光学传感器。");
  add("c24","i-SENS：新版 CareSens Air","i-SENS","2025-05-31","https://i-sens.com/still-calibrating-meet-the-new-cgm-caresens-air/","官方","预热时间从 2 小时缩短到 30 分钟。");
  add("c25","BISinfotech：Nordic nRF54LV10A","BISinfotech","2025-12-03","https://www.bisinfotech.com/nordic-semiconductor-launches-low-voltage-bluetooth-soc-for-healthcare-and-wearable-devices/","媒体","1.2–1.7 V 供电的低功耗蓝牙芯片，面向 CGM 等穿戴设备。");
  add("c26","安森美：CEM102 模拟前端","onsemi","2026-12-01","https://www.onsemi.com/products/sensors/electrochemical-sensor-afe/cem102","官方","专为 CGM 等微电流安培测量开发的 AFE，与 RSL15 配套。");
  add("c27","村田：微型一次电池业务转让","Murata Manufacturing","2026-03-01","https://www.murata.com/en-sg/products/batteries/micro","官方","2026 年 3 月 1 日起转让给麦克赛尔。");
  add("c28","雅培：Libre 2/3 可接入 AID 系统","Abbott","2023-03-06","https://abbott.mediaroom.com/2023-03-06-U-S-FDA-Clears-Abbotts-FreeStyle-Libre-R-2-and-FreeStyle-Libre-R-3-Sensors-for-Integration-with-Automated-Insulin-Delivery-Systems","官方","FDA 许可 Libre 2、Libre 3 传感器与自动胰岛素输注系统集成。");
  add("c29","NOVO Engineering：一次性 CGM 施针器开发","NOVO Engineering","2026-05-26","https://novoengineering.com/portfolio/single-use-cgm-auto-applicator-development/","官方","为德康施针器做概念、可行性原型和早期开发。");
  add("c30","PR Newswire：Phillips-Medisize 与 GlucoModicum","Phillips-Medisize (via PR Newswire)","2023-10-03","https://www.prnewswire.com/news-releases/phillips-medisize-teams-with-glucomodicum-to-develop-an-innovative-needle-free-continuous-glucose-monitor-301945385.html","官方","合作开发无针 CGM。");
  add("c31","雅培：FreeStyle Libre 3 获 CE 标志","Abbott","2020-09-28","https://abbott.mediaroom.com/2020-09-28-Abbotts-FreeStyle-R-Libre-3-System-Receives-CE-Mark-Features-Worlds-Smallest-Thinnest-Sensor-with-Best-in-Class-Performance-at-the-Same-Low-Cost-for-People-with-Diabetes","官方","传感器体积缩小 70% 以上，塑料用量减少 41%。");
  add("c32","美敦力：Simplera Sync 的结构","Medtronic","2025-04-18","https://news.medtronic.com/2025-04-18-New-Simplera-Sync-TM-sensor-for-the-MiniMed-TM-780G-System-now-FDA-approved","官方","一次性一体化，不需要外贴胶布，两步完成植入。");
  add("c33","FDA：首个完全可互操作的 CGM","U.S. Food and Drug Administration (via PR Newswire)","2018-03-27","https://www.prnewswire.com/news-releases/fda-authorizes-first-fully-interoperable-continuous-glucose-monitoring-system-streamlines-review-pathway-for-similar-devices-300620505.html","官方","FDA 授权首个可互操作 CGM，并为同类器械简化审评路径。");
  add("c34","雅培：Lingo 与 Libre Rio 获 FDA 许可","Abbott (via PR Newswire)","2024-06-10","https://www.prnewswire.com/news-releases/abbott-receives-us-fda-clearance-for-two-new-over-the-counter-continuous-glucose-monitoring-systems-302167780.html","官方","两款非处方 CGM 获 FDA 许可。");
  add("c35","RAPS：德康收到 FDA 警告信","Regulatory Affairs Professionals Society (RAPS)","2025-03-25","https://www.raps.org/resource/dexcom-cited-for-cgmp-violations.html","媒体","FDA 指出圣地亚哥和梅萨工厂存在质量体系违规。");
  add("c36","雅培：Libre 3 传感器医疗器械纠正","Abbott","2025-11-24","https://abbott.mediaroom.com/press-releases?item=124718","官方","涉及美国约 300 万支 Libre 3 / 3 Plus 传感器。");
  add("c37","中国食品药品网：CGM 注册审查指导原则","中国食品药品网","2023-07-18","http://m.cnpharm.com/c/2023-07-18/1023343.shtml","媒体","器审中心发布 2023 年修订版。");
  add("c38","雅培：爱尔兰基尔肯尼工厂启用","Abbott","2024-11-18","https://abbott.mediaroom.com/press-releases?item=124677","官方","800 多人，全球最大 Libre 传感器产量。");
  add("c39","MIDA：德康槟城新厂启用","Malaysian Investment Development Authority (MIDA)","2024-11-12","https://www.mida.gov.my/media-release/dexcom-celebrates-the-inauguration-of-its-new-facility-in-penang-boosting-malaysias-medical-technology-ecosystem/","官方","德康在马来西亚槟城的新工厂落成。");
  add("c40","Silicon Republic：德康阿森赖工厂","Silicon Republic","2026-11-19","https://www.siliconrepublic.com/business/dexcom-officially-opens-manufacturing-facility-athenry-galway","媒体","德康首座欧洲工厂，计划招聘 1000 人。");
  add("c41","Korea Biomedical Review：i-SENS 扩产","Korea Biomedical Review","2025-04-29","https://www.koreabiomed.com/news/articleView.html?idxno=27428","媒体","松岛二厂年产 150 万套，总产能达 200 万套。");
  add("c42","硅基仿生：GS1 量产线启动","硅基仿生 (SIBIONICS)","2021-11-19","https://en.sibionics.com/News/112779.html","官方","深圳量产线年产能百万以上。");
  ST("cgm","约 300 万支","雅培 Libre 3 纠正涉及的美国传感器数（公司公告）","c36");
  ST("cgm","4.4 亿欧元","雅培在爱尔兰两地的投资（公司自述）","c38");
  ST("cgm","200 万套/年","艾森斯两厂合计 CGM 产能目标（媒体）","c41");
  ST("cgm","1.8 亿元","微泰医疗 2024 年动态血糖仪收入（媒体）","c13");
  ST("cgm_elec","8.0%","Dexcom G7 15 Day 总体 MARD（公司自述）","c2");
  ST("cgm_elec","8.7%","升级版 CareSens Air 的 MARD（媒体）","c41");
  ST("cgm_elec","30 分钟","CareSens Air 新版预热时间（公司自述）","c24");
  ST("cgm_elec","1987 年","wired enzyme 提出（学术综述）","c17");
  ST("cgm_tx","1.2–1.7 V","nRF54LV10A 供电电压（媒体）","c25");
  ST("cgm_tx","<50 nA","nRF54LV10A 休眠电流（媒体）","c25");
  ST("cgm_app","41%","Libre 3 塑料用量减少（公司自述）","c31");
  ST("cgm_app","43%","Libre 3 纸盒用量减少（公司自述）","c31");
  ST("cgm_app","70%+","Libre 3 传感器总体积缩小（公司自述）","c31");
  ST("cgm_app","两步","Simplera Sync 植入步骤（公司自述）","c32");
  F("cgm","filament","硅基动感通过皮下植入的微细柔性传感器，连续 14 天监测组织间液中的葡萄糖水平。","c9");
  F("cgm","filament","综述指出，CGM 测量的通常是组织间液中的葡萄糖，而不是血液。","c21");
  F("cgm","filament","雅培、德康和美敦力都采用留置皮下的电化学传感器，Senseonics 则走全植入式光学传感路线。","c23");
  F("cgm","filament","雅培称，一条生产 Libre 3 传感器的产线出了问题，涉及美国约 300 万支传感器，其中约一半估计已过期或用完。","c36");
  F("cgm","base","雅培称 FreeStyle Libre 3 是世界上最小、最薄的 14 天血糖传感器（公司自述）。","c1");
  F("cgm","transmitter","美敦力 Simplera 采用一次性一体化设计。","c3");
  F("cgm","overpatch","美敦力 Simplera Sync 是一次性一体化传感器，配合 SmartGuard 使用时不需要指尖采血，也不需要外贴胶布。","c32");
  F("cgm","adhesive","艾森斯 CareSens Air 是首款获欧盟 MDR 认证的韩国本土研发 CGM。","c8");
  F("cgm","battery","村田已于 2026 年 3 月 1 日把微型一次电池业务转让给麦克赛尔。","c27");
  F("cgm","reader","FDA 许可雅培 Libre 2 和 Libre 3 传感器与自动胰岛素输注系统集成。","c28");
  F("cgm","reader","移宇科技在全球推广 TouchCare Nano 混合闭环自动胰岛素输注系统。","c14");
  F("cgm","reader","2018 年 FDA 授权首个完全可互操作的 CGM，并为同类器械简化审评路径。","c33");
  F("cgm","applicator","雅培称 Libre 3 新设计让传感器总体积缩小 70% 以上。","c31");
  F("cgm_elec","enzyme","综述指出，固定化葡萄糖氧化酶特异性强、灵敏度高，酶传感器目前在临床和商用中占主导。","c16");
  F("cgm_elec","enzyme","另一条路线是非酶传感：硼酸衍生物以可逆共价结合识别葡萄糖。","c22");
  F("cgm_elec","mediator","1987 年 Adam Heller 团队把介体共价连接到酶上，形成“wired enzyme”。","c17");
  F("cgm_elec","mediator","三诺称其 CGM 采用第三代葡萄糖传感制备技术，低电位、不依赖氧气、干扰物少。","c15");
  F("cgm_elec","membrane","选择透过膜可按电荷、尺寸或疏水性阻挡干扰物到达电极。","c18");
  F("cgm_elec","membrane","把葡萄糖氧化酶夹在内层醋酸纤维素抗干扰膜与外层限扩散膜之间的结构由 YSI 首创。","c19");
  F("cgm_elec","working","MARD 是把 CGM 读数与参考血糖方法配对比较得出的误差指标。","c20");
  F("cgm_elec","working","德康称 G7 15 Day 总体 MARD 为 8.0%。","c2");
  F("cgm_elec","reference","艾森斯把新版 CareSens Air 的传感器初始预热时间从 2 小时缩短到 30 分钟。","c24");
  F("cgm_elec","biocoat","硅基仿生称已突破传感电极技术、信号处理算法等核心技术瓶颈。","c10");
  F("cgm_tx","afe","安森美 CEM102 是专为 CGM 等微电流安培测量开发的模拟前端，与蓝牙 MCU RSL15 配套使用。","c26");
  F("cgm_tx","afe","安森美称 CEM102 体积小、功耗低，有助于设备小型化和延长电池寿命。","c26");
  F("cgm_tx","radio","Nordic nRF54LV10A 支持 1.2–1.7 V 供电，休眠电流低于 50 nA，面向 CGM 等电池供电的穿戴设备。","c25");
  F("cgm_tx","mcu","nRF54LV10A 采用 Arm Cortex-M33 加 RISC-V 协处理器，带 1 MB 非易失存储和 192 KB RAM。","c25");
  F("cgm_tx","battery","媒体称 nRF54LV10A 功耗低到单颗纽扣电池可供设备运行数月。","c25");
  F("cgm_tx","battery","村田微型一次电池业务自 2026 年 3 月 1 日起由麦克赛尔提供产品支持。","c27");
  F("cgm_tx","radio","FDA 许可雅培 Libre 2、Libre 3 传感器与自动胰岛素输注系统集成。","c28");
  F("cgm_tx","shell","美敦力 Simplera 采用一次性一体化设计。","c3");
  F("cgm_tx","pcb","FDA 警告信指出，德康对已验证工艺的参数缺乏监控程序，涉及 G6、G7 的功能验收测试。","c35");
  F("cgm_app","body","雅培称 Libre 3 新设计塑料用量减少 41%，纸盒用量减少 43%。","c31");
  F("cgm_app","body","工程公司 NOVO 为德康的自动施针器做了概念开发、可行性原型和早期开发。","c29");
  F("cgm_app","button","美敦力 Simplera Sync 两步即可完成植入。","c32");
  F("cgm_app","needle","Phillips-Medisize 与 GlucoModicum 合作开发无针 CGM。","c30");
  S("cgm","filament","雅培","美国","FreeStyle Libre 系列","A","c1");
  S("cgm","filament","德康","美国","Dexcom G7 系列","A","c2");
  S("cgm","filament","美敦力","爱尔兰","Simplera 系列","A","c3");
  S("cgm","filament","罗氏","瑞士","Accu-Chek SmartGuide","A","c6");
  S("cgm","filament","Senseonics","美国","植入式 Eversense 365","A","c7");
  S("cgm","filament","艾森斯（i-SENS）","韩国","CareSens Air","B","c8");
  S("cgm","filament","硅基仿生","中国","硅基动感系列","A","c9");
  S("cgm","filament","三诺生物","中国","三诺 iCan CGM","A","c11");
  S("cgm","filament","鱼跃医疗（鱼跃凯立特）","中国","Anytime 系列","A","c12");
  S("cgm","filament","微泰医疗","中国","动态血糖仪","B","c13");
  S("cgm","reader","移宇科技","中国","TouchCare Nano 闭环系统","A","c14");
  S("cgm","battery","麦克赛尔","日本","微型一次电池（承接村田业务）","A","c27");
  S("cgm_tx","afe","安森美","美国","CEM102 模拟前端","A","c26");
  S("cgm_tx","mcu","安森美","美国","RSL15 蓝牙 MCU","A","c26");
  S("cgm_tx","radio","Nordic Semiconductor","挪威","nRF54LV10A 蓝牙芯片","B","c25");
  S("cgm_tx","battery","麦克赛尔","日本","微型一次电池","A","c27");
  S("cgm_app","body","NOVO Engineering","美国","一次性施针器开发","A","c29");
  S("cgm_app","needle","Phillips-Medisize","美国","无针 CGM 合作开发","A","c30");
  T("1987","tech","Heller 团队提出 wired enzyme，把介体连到酶上。","c17");
  T("2018-03","policy","FDA 授权首个完全可互操作的 CGM，简化同类审评路径。","c33");
  T("2020-09","product","雅培 FreeStyle Libre 3 获 CE 标志。","c31");
  T("2021-11","product","硅基动感获国家三类医疗器械注册证。","c9");
  T("2021-11","cap","硅基仿生深圳 GS1 量产线启动，年产能百万以上。","c42");
  T("2022-05","product","FreeStyle Libre 3 获 FDA 许可。","c1");
  T("2023-03","tech","Libre 2、Libre 3 获准接入自动胰岛素输注系统。","c28");
  T("2023-07","policy","器审中心发布 CGM 注册审查指导原则 2023 修订版。","c37");
  T("2023-09","product","美敦力 Simplera 获 CE 标志。","c3");
  T("2024-03","product","艾森斯 CareSens Air 获欧盟 MDR 认证。","c8");
  T("2024-06","policy","雅培两款非处方 CGM Lingo、Libre Rio 获 FDA 许可。","c34");
  T("2024-07","product","罗氏 Accu-Chek SmartGuide 获 CE 标志。","c6");
  T("2024-08","product","美敦力 Simplera 获 FDA 批准，并与雅培建立全球合作。","c4");
  T("2024-09","product","Eversense 365 获 FDA 许可，一年期植入式 CGM。","c7");
  T("2024-11","cap","雅培爱尔兰基尔肯尼工厂启用。","c38");
  T("2024-11","cap","德康马来西亚槟城新工厂启用。","c39");
  T("2025-03","policy","FDA 向德康发出警告信，指出两地工厂质量体系违规。","c35");
  T("2025-04","product","Dexcom G7 15 Day 获 FDA 许可。","c2");
  T("2025-04","product","Simplera Sync 获 FDA 批准，配套 MiniMed 780G。","c5");
  T("2025-04","cap","艾森斯建设松岛二厂 CGM 自动化产线。","c41");
  T("2025-07","product","三诺二代 CGM 获欧盟 MDR 认证，覆盖 2 岁及以上。","c11");
  T("2025-11","policy","雅培对美国约 300 万支 Libre 3 传感器发起纠正。","c36");
  T("2026-01","product","鱼跃凯立特 Anytime 4/5 获欧盟 MDR IIb 类证书。","c12");
  T("2026-03","product","硅基动感 GS3 获 NMPA 注册批准。","c10");
  T("2026-03","tech","村田微型一次电池业务转给麦克赛尔。","c27");
  T("2026-11","cap","德康爱尔兰阿森赖工厂启用，计划招聘 1000 人。","c40");
  TOPICS.cgm={id:"cgm",name:"连续血糖监测仪",en:"Continuous glucose monitor",root:"cgm",main:{"cgm": "cgm_elec"},tl:{"product": "整机获批", "tech": "技术与部件", "policy": "监管与报销", "cap": "产能"},tlTitle:"从酶电极到一年期植入",tlSpan:"1987 年 – 2026 年 11 月",SRC,LEVELS,ORDER,TIMELINE};
})();
