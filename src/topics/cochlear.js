/* 课题：人工耳蜗。骨架在前，事实与供应商在后用 F()/S()/ST()/T() 逐条填入，每条引文都由程序回原文核对过。 */
(function(){
  const SRC={};
  const part=(id,name,en,qty,blurb,chain,take,drill)=>({id,name,en,qty,blurb,facts:[],chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup:[],rep:[],take,drill});
  const LEVELS={
   cochlear:{name:"人工耳蜗系统",en:"Cochlear Implant System",scale:"示意模型，通用造型，未按真实尺寸",view:[.55,.3,.8],
    intro:"拆开人工耳蜗，最直观的是它以头皮和颅骨为界，分成体外和体内两大块。体外挂在耳后的处理器负责收音、降噪和供电，再通过头皮上的圆形线圈把电和信号隔皮传进去。皮下的植入体接住信号，化成微弱电脉冲，顺着细软的电极阵列送入螺旋形的耳蜗深处。",
    stats:[],
    parts:[
     part("processor","言语处理器","Speech Processor","1 个","挂在耳后的主控盒，负责把收到的声音拆解并编成电刺激指令。难在体积小巧、整天佩戴不能沉，还要在吵闹环境里把人声挑出来，同时扛住汗水和灰尘。",["微处理芯片、微型麦克风、医用工程塑料", "高密度电路贴装、防潮涂覆与精密组装", "人工耳蜗体外端整机配套"],"处理器像可穿戴端的大脑，迭代节奏远快于体内植入体，也是整套产品最容易拉开日常体验差距的环节。","cochlear_proc"),
     part("mic","麦克风","Microphone","2 个","处理器上沿的两个收音小孔，用来捕捉周围声音并辨别声源方向。难在既要对细微人声足够灵敏，又要挡住汗渍、皮脂和灰尘，长时间使用不能变闷变钝。",["微型声学传感芯片、声学防尘防水网膜", "声学器件配对筛选、微孔密封与声道校准", "言语处理器外壳上沿声学腔"],"双收音口能不能把杂音压下去，很大程度靠两颗麦克风的一致性，上游高一致性微型声学件的筛选成本不低。"),
     part("led","状态指示灯","Status Indicator LED","1 个","外壳上的小圆点提示灯，用不同闪烁方式显示开关机、电量与连接状态。本身不复杂，难在功耗必须压到极低，透光窗口还要做到严密防汗不漏水。",["微型贴片发光二极管、透明导光树脂件", "表面贴装焊接、导光柱注塑与密封点胶", "言语处理器机身外观与状态面板"],"看似不起眼的小灯，却是家人和照护者判断设备有没有连上的直观窗口，体现医用穿戴设备的人因细节。"),
     part("battery","电池仓","Battery Module","1 个","装在处理器下端的可拆供电段，不仅给体外电路供电，还要隔皮给体内供能。难在体积和重量受耳廓限制，既要撑足整天使用，拆装卡扣和触点又得耐用防锈。",["小型锂电芯或锌空电池、镀金弹性触片", "电池包封装、保护电路焊接与防水外壳成型", "言语处理器底部快拆供电接口"],"体外续航和体积是一对硬矛盾，快拆电池段往往做成独立配件，也是体外端持续复购的常备耗材之一。"),
     part("cable","线圈导线","Coil Cable","1 根","连着处理器和头皮线圈的细软线，既传电力又传编码信号。它整天在耳后和头发间弯折拉扯，还常沾汗水，难在既要细软轻便，又要耐拉扯不断芯、不干扰信号。",["超细多股铜合金丝、抗拉纤维芯、医用护套料", "微细绞线、屏蔽护套挤出与两端微型注塑头", "连接言语处理器机身与体外线圈"],"这根细线是体外系统最容易弯折损耗的易损件，看似工艺普通，却直接决定日常使用的返修率和配件粘性。"),
     part("coil","体外线圈","External Coil","1 个","靠磁力贴在头皮外的扁圆盘，把处理器发出的电和编码信号隔着皮肤传进体内。难在传能效率受头皮厚薄和偏位影响很大，盘体既要够薄够轻，吸力还要恰到好处。",["漆包细铜线、可换级永磁体、轻质外壳塑料", "精密绕线、谐振频率调谐与外壳超声封合", "经线圈导线与言语处理器相连"],"隔皮无线传能避免皮肤长期留孔，但也让系统功耗大半耗在跨皮传输上，线圈匹配效率直接关系整机续航。"),
     part("implant","植入体","Implant Receiver Stimulator","1 套","埋在皮下的扁平核心件，接住体外传来的电和指令，转成精准电脉冲发给电极。它要长年泡在人体温湿环境里不坏不漏，难在绝对气密封装、抗撞击和超低发热。",["医用钛材、医用硅胶、专用芯片、陶瓷馈通", "无尘微组装、激光气密焊与整体硅胶包封", "与电极阵列一体构成人工耳蜗体内端"],"植入体是整套系统价值量和准入门槛最高的硬骨头，长年可靠性和失效成本把大多数普通电子厂挡在门外。","cochlear_implant"),
     part("electrode","电极阵列","Electrode Array","1 根","从植入体伸出、盘进耳蜗的细软微线，前端排着一串小金属触点，按不同音高分区刺激听神经。难在细如发丝却藏着一束导线，还要软硬渐变才能顺着弯道贴合。",["铂铱合金微丝与箔片、医用液体硅胶", "显微镜下微焊、微米级模具注塑与固化", "前端连植入体引出口、末端伸入耳蜗"],"电极阵列高度依赖熟练技工在显微镜下手工精制，良率爬坡慢、产能扩张难，是行业公认最难复制的工艺环节。","cochlear_array"),
     part("cochlea","耳蜗轮廓","Cochlea Outline","1 处","内耳里像蜗牛壳一样的螺旋细管，正常听觉靠内部细胞把声波变成神经信号。它腔道极窄、弯道很紧，直接框死了电极阵列能做多粗、多硬，设计上容不得半点生硬。",["人体内耳天然结构，非工业上游物料", "行业以透明仿生耳蜗模型做入路验证", "决定电极阵列尺寸与弯曲力学的目标腔道"],"不同个体的耳蜗长度和弯曲形态差异明显，迫使厂商开发多款长短软硬各异的电极型号，这是产品矩阵的起点。"),
     part("skin","皮肤与颅骨剖面","Skin and Skull Cross Section","1 处","隔开体外穿戴件和体内植入体的天然屏障，外层是头皮组织，内层是颅骨。它不让导线直接穿过，工程上的难点在于既要隔着它稳定传电传数，又不能压伤或烫伤表皮。",["人体头皮与颅骨层，非工业上游物料", "研发测试常用仿生组织体模模拟传能损耗", "体外线圈与皮下植入体之间的物理边界"],"头皮厚薄差异直接左右无线传能损耗和磁吸力度，倒逼厂商准备多档磁力配对，并把体内外发热控制到极低。")
    ]},
   cochlear_implant:{name:"植入体",en:"Implant Receiver Stimulator",scale:"示意模型，植入体拆开",view:[.55,.3,.8],
    intro:"把皮下植入体拆开，可以看到左边是负责隔皮接电接信号的圆形线圈和磁体，右边是藏在钛金属扁壳里的电路板、芯片和电容，两者合在一起被柔软的半透明硅胶包住。壳体边缘靠一排精密馈通把电路引出，再接向电极与参考端。",
    stats:[],
    parts:[
     part("housing","钛外壳","Titanium Housing","1 套","上下两半合起来的椭圆金属扁壳，把核心电子件与体液彻底隔绝。难在壁厚必须极薄以减轻皮下凸起，焊缝还要承受长年体液浸泡和意外磕碰，绝不能出现微孔渗漏。",["医用级高纯钛薄板与钛合金坯料", "精密冲压拉伸、数控精修与激光气密焊", "包覆植入体电路板与核心芯片腔室"],"钛壳气密焊和严密检漏是体内器件可靠性的底线，壳体越做越薄的同时还要抗冲击，非常考验成型与焊接功底。"),
     part("overmold","硅胶包封","Silicone Overmold","1 层","把钛壳、接收线圈和磁体裹成一整块的半透明外衣，让硬质金属边角变得圆润柔和。难在既要和金属表面贴牢不留气泡分层，又要长年在体内保持柔韧不开裂、不析出杂物。",["长期植入级医用液体硅橡胶与底涂剂", "真空脱泡、精密模具注塑与高温硫化", "植入体整体外部包覆与防滑缓冲层"],"长期植入级医用硅胶全球合规原料商极少，安全验证周期很长，这让看似普通的包胶工艺有了很高门槛。"),
     part("magnet","植入磁体","Implant Magnet","1 个","嵌在接收线圈中心的小圆柱磁铁，用来隔皮吸住体外线圈，保证发射端和接收端对准。难在遇到核磁检查的强磁场时容易受力扭转，如今常做成可自旋或可取换结构来卸力。",["高磁能积稀土永磁体与医用钛密封套", "磁体充磁分级、气密包壳与硅胶袋装配", "嵌于植入体接收线圈中心定位腔"],"能不能兼容高场强核磁检查，已经成为植入体代际升级的重要分水岭，小小的磁体结构背后藏着密集的专利布局。"),
     part("receiver_coil","接收线圈","Receiver Coil","1 组","绕成扁圆环的多圈细金属导线，通过电磁感应把体外发来的能量和数字指令接进体内。难在既要绕得平整紧凑减少发热，又要柔软耐弯折，长年承受外力冲击不断线。",["高纯贵金属导电细丝与医用绝缘包层", "精密绕线成型、引脚微焊与硅胶预固定", "埋在植入体硅胶外衣内并连至馈通"],"体内不能放常规电池，全部电力都靠这组线圈隔皮传输，它的耦合效率直接决定了体外电池能撑多久。"),
     part("asic","刺激器芯片","Stimulator Chip","1 颗","电路板上的定制核心芯片，负责把收到的数字指令拆解成各路精准可控的微小电流脉冲，并回传检测状态。难在要在极低供电和极低发热下，精准控制每路电流的先后与强弱。",["高压混合信号晶圆代工与芯片版图设计", "定制芯片制造、晶圆测试与裸片封装", "贴装在植入体内部电路板核心位置"],"这颗专用芯片出货量不大却要求极高可靠性，很难买现成通用件，自研定制与长期质保是头部厂家的重头投入。"),
     part("feedthrough","馈通","Hermetic Feedthrough","1 排","装在钛壳边缘的陶瓷底座和一排细金属针，让内部电路穿过密封金属壳连到外面。难在金属针、陶瓷和钛壳受热胀缩不同，烧结钎焊稍有裂纹就会漏气，直接危及整机寿命。",["高纯氧化铝陶瓷、铂铱金属针与金钎料", "精密打孔、金属化烧结与真空高温钎焊", "焊在钛外壳侧壁，连通内外电路"],"通道数越多，细针排布越密，陶瓷馈通的气密良率就越难稳住，它是植入体封装环节最具含金量的精密部件。"),
     part("capacitor","隔直电容","Blocking Capacitors","若干","排在电路板上的小方块元件，负责稳压蓄能，更重要的是挡住直流电外泄，只放安全的双向平衡脉冲出去。难在空间极小却要容值足、漏电近乎为零，且长期工作不衰减。",["医用级多层陶瓷介质粉体与贵金属电极", "微层叠印、高温烧结与全检老化筛选", "阵列式焊接在植入体内部电路板上"],"植入体内部空间寸土寸金，随着刺激通道增加，高可靠性微型隔直电容的体积与筛选成本正成为小型化瓶颈。"),
     part("ground_electrode","参考电极","Reference Electrode","1 至 2 处","外壳外侧的金属片或短导线末端的小金属球，用来给耳蜗里发出的电流提供回流路径，形成完整回路。难在表面要耐长期电化学腐蚀，位置和面积也要控制得当以免乱串电。",["医用铂铱合金片、球状电极与微细导线", "微激光焊接、表面抛光与硅胶绝缘包覆", "位于钛外壳外侧或独立短引线末端"],"参考电极结构简洁却直接影响电流分布的精准度，多点参考设计也是各家优化听感与抗干扰的常见手段。"),
     part("lead_exit","电极引出口","Lead Exit Strain Relief","1 处","外壳一端过渡到细电极导线的锥形软胶段，像电源线插头根部的护套，专门分散弯折应力。难在硬金属壳接软硅胶线是最容易折断的部位，过渡弧度和胶料硬度必须拿捏准。",["高撕裂强度医用硅胶与增强编织网料", "多阶渐变模具注塑与壳体接口粘接固化", "衔接植入体外壳馈通与电极引线段"],"历史上的植入体失效案例里，根部反复弯折断线占过不小比例，这段小小的缓冲结构往往浓缩了多年的失效复盘。"),
     part("pcb","内部电路板","Internal Circuit Board","1 块","装在钛壳里的椭圆小板，把芯片、电容、线圈和馈通细针连成完整微电路。难在面积极小却走线密集，封壳前必须彻底洁净无残留，避免长年密闭运行中发生腐蚀短路。",["高可靠多层陶瓷基板或聚酰亚胺基材", "微细线路蚀刻、高洁净度贴片与键合", "固定在植入体钛外壳密封内腔中"],"植入体电路板多采用高稳陶瓷或专用基材，追求的不是低成本大批量，而是长年密闭运行下的电气稳定。")
    ]},
   cochlear_array:{parent:"cochlear",name:"电极阵列",en:"Electrode Array",scale:"示意模型，电极阵列放大",view:[.55,.3,.8],
    intro:"把深入耳蜗的电极阵列放大并剖开，会看到最外层是一条由粗变细的软硅胶载体，表面嵌着一排微小金属触点，肚子里藏着一束比头发还细的导线。根部有插入深度标记和较粗引线段，旁边还配着辅助安放用的插入鞘和导芯。",
    stats:[],
    parts:[
     part("contacts","电极触点","Electrode Contacts","十余至二十余个","沿着细长载体排开的一串小金属环或半环，负责把电脉冲直接传到不同音高对应的听神经附近。难在尺寸极微却要表面光洁无毛刺，既能高效导电，又要在体液里长年耐蚀不变质。",["高纯医用铂铱合金薄箔或微细管材", "激光微切割、微成形与表面清洁活化", "等距嵌入电极阵列的硅胶载体表面"],"触点排布间距、朝向和表面工艺决定了电刺激能不能精细分工，直接关系到复杂声音和音乐的分辨表现。"),
     part("wires","导线束","Internal Wire Bundle","1 束","藏在硅胶载体内部的一束极细绝缘金属丝，每一根单独焊到一个触点上。难在把一整束微丝并排塞进比发丝略粗的管腔，既不能互相短路，又得经受弯曲拉扯不断裂。",["超细铂铱合金微丝与绝缘高分子涂覆层", "微细拉丝、波浪状预成型与显微镜微焊", "贯通硅胶载体内部，连接触点与引线段"],"把一束看不清的金属微丝逐根焊牢并理顺排布，自动化很难完全替代人手，这是电极制造人力密度最高的工序。"),
     part("carrier","硅胶载体","Silicone Carrier","1 条","包住导线束并托住触点的细长软条，从根部到末端逐渐变细。难在软硬分布必须设计得恰到好处：根部略挺才推得进去，前端够软才能顺着弯道拐弯，不刮擦脆弱的内壁。",["高生物相容性医用液体硅胶与成型模具", "超精密微腔注塑、真空排泡与梯度硫化", "电极阵列本体骨架，承载触点与导线"],"直电极和预弯电极两派路线，核心差别就体现在载体材料配方与预成型曲率上，是各家差异化最直观的标志。"),
     part("tip","先端","Array Tip","1 个","电极阵列最前端的圆钝小头，沿着螺旋细管前进时由它最先探路。难在必须做得极软、极圆滑，不能有硬金属丝顶出来，让整条阵列顺畅滑过弯道而不卡顿、不顶伤管壁。",["超柔软低硬度医用硅胶与光滑微模具", "顶端一体微注塑、无毛刺修边与显微检验", "位于电极阵列最末端的前导钝头"],"虽然只有针尖大小，先端柔软度却是减少推进阻力、保护细微组织的关键细节，行业在前端减阻上持续打磨。"),
     part("markers","插入深度标记","Insertion Depth Markers","两三道","做在阵列根部的几道凸起小环或小肋，相当于细软电极上的刻度尺，用来提示电极已经推进到什么位置。难在标记要看得清、摸得出，又不能做得太硬太突兀，以免增加推进阻力。",["显色或同质医用硅胶与微细刻度模具", "二次包胶成型、显色硅胶点涂与尺寸核验", "分布在电极阵列根部与引线段交界处"],"几道不起眼的刻度环关系到电极阵列能否精准到位，体现出植入类器械对人机交互与操作一致性的细节打磨。"),
     part("lead","引线段","Electrode Lead","1 段","连接植入体和耳蜗电极阵列之间的较粗导线，负责把一束细导线稳妥过渡过去。难在它要绕过骨骼间隙并留出一定余量，外皮必须耐磨抗压，内部导线常绕成螺旋以防拉断。",["医用硅胶厚壁套管与螺旋绞合金属微丝", "细丝螺旋绕制、穿管灌胶与耐疲劳弯折测试", "桥接植入体引出口与电极阵列根部"],"引线段把最容易受力的过渡区包成缓冲带，它的抗疲劳寿命直接关系到整套体内装置能否安稳服役多年。"),
     part("sheath","插入鞘","Insertion Sheath","1 根","套在电极阵列外侧的半透明薄壁细管，常配合预弯或极软电极使用，在推进阶段先把电极扶直护住，到位后再向后退开。难在管壁极薄却要顺滑不卡滞，尺寸配合必须严丝合缝。",["低摩擦医用氟塑料薄壁微管材料", "精密微管挤出、侧缝加工与滑移阻力检测", "套装于电极阵列外侧的辅助导入套管"],"配合预弯电极使用的辅助鞘管属于一次性精密辅件，壁厚和摩擦系数差一点，就会影响整个推进手感。"),
     part("stylet","导芯","Stylet","1 根","穿在电极内腔或伴随其侧的细金属丝，用来给原本很软的预弯电极临时撑腰，推进到位后再抽出来让电极自然回弹贴合。难在金属丝必须笔直光洁，抽拉时不能带跑电极或刮破内壁。",["医用级高弹性铂合金或不锈钢微细丝材", "精密拉拔矫直、表面润滑处理与尾部手柄焊接", "预装在电极阵列内腔的辅助定型金属丝"],"导芯只在安放那一刻发挥作用随后取出，却是支撑预弯电极路线落地的关键小件，对表面光洁度要求极高。")
    ]},
   cochlear_proc:{parent:"cochlear",name:"言语处理器",en:"Speech Processor",scale:"示意模型，言语处理器拆开",view:[.55,.3,.8],
    intro:"把挂在耳后的言语处理器拆开，弯月形外壳分成左右两半，里面排着双麦克风、数字处理芯片、无线模块和可拆电池，外壳上配有耳钩和按键。右侧通过一根带小插头的细导线连着体外线圈壳体和中心磁体，整套部件紧贴日常佩戴。",
    stats:[],
    parts:[
     part("shell","处理器外壳","Processor Housing","1 套","左右合扣的弯月形外壳，把内部精密电路护在里面并贴合耳后轮廓。难在既要轻薄贴耳、耐摔抗汗，合模缝隙和开孔处还要做到严密防尘防潮，长年接触皮肤也不易泛黄过敏。",["医用级耐汗工程塑料与防水密封硅胶圈", "高精度薄壁注塑、表面防污处理与超声焊接", "包裹言语处理器内部电路与外部按键"],"外壳模具精度和防水等级决定设备能不能扛住运动出汗和雨淋，也是体外端工业设计与舒适度的直接载体。"),
     part("mics","麦克风组件","Microphone Module","2 个","壳内两颗带细网罩的小圆柱收音器件，配对使用可辨别前后声音，把环境杂音压下去。难在两颗器件的灵敏度和响应必须高度一致，外面防汗透气网膜既要拦水又不能捂闷声音。",["微型硅基麦克风芯片与防尘疏水声学网", "声学器件配对分档、贴装焊接与防风网封装", "装在言语处理器壳体上方的收音腔内"],"噪音环境下听不听得清人声，前端收音和防潮网罩是第一道关口，细小网罩脏堵也是体外端最常见的维护项。"),
     part("dsp","处理芯片","Digital Signal Processor","1 颗","小电路板上的核心运算芯片，实时把声音切分成不同频段，滤掉噪音并算成给体内用的刺激指令。难在算力够快且延迟极低，同时功耗必须压得很小，不能很快把电池耗干。",["低功耗数字处理晶圆代工与语音编码算法", "芯片封装测试、高密度贴片与固件烧录", "焊接在言语处理器核心主板上"],"同样的体内植入体往往能沿用多年，换代体外处理器升级这颗芯片和编码算法，就能让既有用户获得听感提升。"),
     part("battery","电池模块","Removable Battery","1 块","可快速拆换的扁长电池块，有可充电锂电和一次性锌空两种常见形式，负责全机和体内无线供电。难在耳后承载重量有限，要在极小空间里塞足电量，金属接口还得经受汗液考验。",["高能量密度小型电芯、保护芯片与镀金触点", "电芯配组封装、防水壳体封合与充放电检验", "卡接在言语处理器下端的主供电槽"],"处理器越来越薄，留给电池的体积却越来越紧，快拆电池组加上充电底座构成体外端最稳定的售后复购来源。"),
     part("radio","无线芯片与天线","Wireless Module and Antenna","1 组","电路板上的无线小方块和弯折铜线天线，负责把手机、电视或外接拾音器的声音直接连进处理器。难在紧贴人头时人体会强烈吸收无线电波，既要信号不断连，又不能大幅增加耗电。",["低功耗无线通信芯片、微型射频元件与铜天线", "微型天线成型调谐、主板贴装与抗干扰测试", "集成在言语处理器主板边缘信号区"],"直连手机打电话和听音频正成为体外处理器标配，低功耗无线连接让医疗听觉器械越来越靠近消费音频体验。"),
     part("headpiece","体外线圈壳体","Headpiece Coil Housing","1 个","贴在头皮上的扁圆盘，壳内绕着发射线圈，把处理器算好的编码信号和电力隔皮送给体内。难在既要轻薄防汗、贴在头发间不易脱落，内部线圈参数还要与体内接收端精准呼应。",["细漆包铜线、轻质防汗工程塑料与密封件", "精密绕线、谐振校准与薄盘外壳密封成型", "经导线连处理器，磁吸在头皮外侧"],"线圈盘每轻一点、薄一点，戴一整天的舒适度就明显不同，如今也有把处理器和线圈合二为一的一体机形态。"),
     part("magnet","线圈磁体","Headpiece Magnet","1 个","装在体外线圈盘中心的小圆柱磁铁，隔着头皮与体内磁体相吸定位。难在每人头皮和头发厚度不同，磁力必须分出多档供选配：太弱一动就掉，太强又会把头皮压得发红不适。",["稀土永磁合金坯料与防锈耐汗包覆层", "磁力精准分档充磁、带螺纹外壳注塑封装", "旋入或卡入体外线圈盘中心定位孔"],"看似简单的旋入式小磁块，背后是覆盖不同年龄与头皮厚度的多档规格管理，直接影响日常佩戴稳固性。"),
     part("coil_cable","线圈导线","Headpiece Cable","1 根","连着机身和头皮线圈的细线，两端各带一只微型插头。它天天随头部转动弯折，还容易被衣物勾拉，难在导体细软却要经得住频繁弯折，两端微小插头也要拔插顺手、防水防氧化。",["多股耐弯铜合金微丝、微型插针与抗拉外皮", "细线绞合屏蔽、微插头精密焊接与二次注塑", "插接在处理器接口与体外线圈壳体之间"],"连接线和微型插头是整个外部组件中更换频率最高的配件，线材耐折寿命直接左右用户对品控的直观感受。"),
     part("buttons","按键","Control Buttons","2 个","排在外壳侧面的小按钮，让佩戴者不用掏手机，抬手凭触感就能开关机、调音量或换聆听模式。难在按键极小却要摸得出、按着有清晰回弹，按键缝隙还得用软胶封严防汗水渗入。",["微型轻触开关、弹性硅胶键帽与密封膜", "微开关贴装、软胶一体包覆与按压寿命测试", "嵌入言语处理器外壳侧边操作区"],"尽管手机应用已能遥控，实体按键依然不可替代，尤其是在脱离手机的场景下，按压手感与防水缺一不可。"),
     part("earhook","耳钩","Earhook","1 个","装在处理器顶端的弯钩，像眼镜腿一样把整机稳稳挂在耳廓上。难在各人耳朵大小和软硬不同，材料既要亲肤防滑、长时间不磨耳，又要做成快拆替换件，且不能挡住旁边麦克风收音。",["亲肤热塑性弹性体或医用软质高分子料", "多尺码精密注塑、卡扣修整与抗弯测试", "卡装在言语处理器顶端作为佩戴挂钩"],"一只小耳钩成本很低，却决定整机挂得稳不稳，按耳型配齐多尺码和防滑件，是做好日常佩戴体验的基本功。")
    ]}
  };
  const ORDER=["cochlear", "cochlear_implant", "cochlear_array", "cochlear_proc"];
  const TIMELINE=[];
  const P=(lv,id)=>{const p=LEVELS[lv].parts.find(x=>x.id===id); if(!p) throw new Error('no part '+lv+'/'+id); return p;};
  const add=(id,t,p,d,u,k,sum)=>{SRC[id]={t,p,d,u,k,sum};};
  const F=(lv,id,text,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.facts.push([text,src]);};
  const S=(lv,id,co,region,role,conf,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.sup.push([co,region,role,conf,a]);};
  const ST=(lv,val,label,src)=>{if(!SRC[src])throw new Error('no src '+src); LEVELS[lv].stats.push([val,label,src]);};
  const T=(date,lv,text,src)=>{if(!SRC[src])throw new Error('no src '+src); TIMELINE.push([date,lv,text,src]);};

  add("c1","科利耳：Nucleus Nexa 智能人工耳蜗系统发布","Cochlear Limited","2025-07-08","https://www.cochlear.com/ca/en/corporate/media-center/media-releases/2025/cochlear-launches-worlds-first-and-only-smart-cochlear-implant-system","官方","植入体固件可升级，业内首个。");
  add("c2","科利耳收购 Oticon Medical 人工耳蜗业务","HearingTracker","2024-05-22","https://www.hearingtracker.com/news/cochlear-ltd-acquires-oticon-medical-s-neuro-cochlear-implant-business","媒体","承接约 2 万名患者；英国 CMA 批准人工耳蜗业务出售。");
  add("c3","索诺瓦 2024/25 年报：财务回顾","Sonova Holding AG","2025-05","https://report.sonova.com/2025/en/financial-review","官方","人工耳蜗板块销售 3.039 亿瑞郎，按当地货币增长 9.5%。");
  add("c4","索诺瓦 2025/26 年报：财务回顾","Sonova Holding AG","2026-05","https://report.sonova.com/2026/en/financial-review","官方","人工耳蜗板块销售 2.521 亿瑞郎，按当地货币下降 11.1%。");
  add("c5","索诺瓦 2024/25 年报：人工耳蜗业务","Sonova Holding AG","2025-05","https://report.sonova.com/2025/en/cochlear-implants-business","官方","领先仿生 2009 年并入，覆盖 50 多国，帮助逾 10 万植入者。");
  add("c6","索诺瓦：Marvel 人工耳蜗处理器获 FDA 批准","Sonova Holding AG","2020-12-10","https://www.sonova.com/sonova-launches-successful-marvel-hearing-technology-cochlear-implant-wearers-fda/","官方","Naída CI Marvel 与儿童专用 Sky CI Marvel。");
  add("c7","科利耳：Profile Plus 植入体获 FDA 批准","Cochlear Limited","2019-06-17","https://hearandnow.cochlear.com/hearing-solutions/cochlear-implants/nucleus-profile-plus-implant/","官方","核磁检查更方便，准备好安卓直连。");
  add("c8","科利耳：Nucleus 8 获 FDA 批准","Cochlear Limited","2022-11-01","https://www.multivu.com/players/English/9002251-cochlear-fda-approval-for-cochlear-nucleus-8-sound-processor/","官方","首个支持蓝牙 LE Audio 的人工耳蜗处理器。");
  add("c9","美迪乐 SONNET 3 发布","ENT & Audiology News","2024-12-17","https://www.entandaudiologynews.com/industry-news/post/sonnet-3-the-next-generation-in-hearing-technology-for-ultimate-user-experiences","媒体","其最小最轻的耳后式处理器。");
  add("c10","美迪乐 RONDO 3 获 FDA 批准","The Hearing Review","2020-08-26","https://hearingreview.com/hearing-products/implants-bone-conduction/cochlear-implants/med-el-2","媒体","用于 SYNCHRONY 系统的一体式处理器。");
  add("c11","美迪乐公司信息：HEARO","MED-EL","2020-05-01","https://www.medel.com/press-room/press-details/7","官方","首个人工耳蜗手术机器人获 CE，与 CAScination 合作。");
  add("c12","中国首个植入式听觉神经接口产品获批","上海市科学技术委员会","2026-10-26","https://stcsm.sh.gov.cn/xwzx/mtjj/20261026/0e7104ca786140ef87f4f6eb9f6d2838.html","官方","九院与诺尔康合作研发的听觉脑干植入体。");
  add("c13","澎湃新闻：国产医疗器械如何向新破局","澎湃新闻","2026-11-24","https://www.thepaper.cn/newsDetail_forward_34519650","媒体","诺尔康产品惠及超 3 万名听障患者。");
  add("c14","力声特：全线产品亮相学术会议","上海力声特医学科技有限公司","2026-10-21","http://www.shlst.com.cn/press/","官方","21A 一体机集成麦克风与处理器。");
  add("c15","澎湃新闻：力声特植入近 1 万例","澎湃新闻","2026-11-24","https://www.thepaper.cn/newsDetail_forward_34519650","媒体","植入体存活率 100%。");
  add("c16","学术论文：人工耳蜗中的生物材料","GMS Current Topics in Otorhinolaryngology, Head and Neck Surgery","2011-03-10","https://pmc.ncbi.nlm.nih.gov/articles/PMC3199815/","媒体","几乎所有厂商改用钛壳。");
  add("c17","科利耳新加坡：Nucleus 植入体","Cochlear Limited","2025-07-15","https://www.cochlear.com/sg/en/home/products-and-accessories/cochlear-nucleus-system/nucleus-implants","官方","抗冲击可达 2.5 焦耳。");
  add("c18","科利耳：Profile Plus 植入体规格","Cochlear Limited","2023-07-07","https://www.cochlear.com/us/en/professionals/products-and-candidacy/nucleus/implant/nucleus-profile-plus","官方","可拆磁体盒，兼容 1.5T/3.0T。");
  add("c19","科利耳：Nexa 植入体内置存储","Cochlear Limited","2025-07-08","https://www.cochlear.com/ca/en/corporate/media-center/media-releases/2025/cochlear-launches-worlds-first-and-only-smart-cochlear-implant-system","官方","植入体存储 MAP，可转到任一 Nexa 处理器。");
  add("c20","美迪乐 Synchrony 美国首例植入","The Hearing Review","2015-03-25","https://hearingreview.com/hearing-products/implants-bone-conduction/cochlear-implants/med-els-synchrony-ci-implanted-first-us-patient","媒体","核磁检查无需手术取出磁体。");
  add("c21","美迪乐：向后兼容承诺","MED-EL","2026-10-13","https://blog.medel.pro/en-us/cochlear-implants/a-lifetime-commitment-to-hearing-med-els-unmatched-backwards-compatibility/","官方","钛植入体累计存活率 99% 以上。");
  add("c22","领先仿生：听力方案与产品","Advanced Bionics","2026-04-23","https://www.advancedbionics.com/us/en/professionals/hearing-solutions-and-products","官方","16 个独立电流源。");
  add("c23","科利耳 Nucleus 可靠性报告","Cochlear Limited","2026-05-14","https://www.cochlear.com/us/en/professionals/products-and-candidacy/nucleus/nucleus-reliability","官方","体内与体外部件的可靠性数据。");
  add("c24","FDA：HiResolution 仿生耳系统二级召回","U.S. Food and Drug Administration","2020-05-15","https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfRes/res.cfm?id=180162","官方","体液进入器械导致听力表现下降。");
  add("c25","Demant 召回未植入的 Neuro Zti","The Hearing Review","2021-10-14","https://hearingreview.com/hearing-products/implants-bone-conduction/cochlear-implants/neuro-2","媒体","制造偏差，最多涉及 3976 个植入体。");
  add("c26","科利耳自愿召回未植入的 CI500 系列","The Hearing Review","2011-09-13","https://hearingreview.com/hearing-products/implants-bone-conduction/cochlear-implants/cochlear-issues-voluntary-recall-of-nucleus-ci500-implant-ab-gets-fda-reapproval-for-hires-90k","媒体","2011 年 9 月。");
  add("c27","听觉脑干植入体技术细节","上海市科学技术委员会","2026-10-26","https://stcsm.sh.gov.cn/xwzx/mtjj/20261026/0e7104ca786140ef87f4f6eb9f6d2838.html","官方","16 导电极阵列与汉语四声编码策略。");
  add("c28","科利耳新加坡：电极触点","Cochlear Limited","2025-07-15","https://www.cochlear.com/sg/en/home/products-and-accessories/cochlear-nucleus-system/nucleus-implants","官方","22 个有效触点。");
  add("c29","科利耳：Profile Plus 电极选项","Cochlear Limited","2023-07-07","https://www.cochlear.com/us/en/professionals/products-and-candidacy/nucleus/implant/nucleus-profile-plus","官方","Slim Modiolar、Slim Straight、Slim 20、Contour Advance。");
  add("c30","美迪乐博客：人工耳蜗里有什么","MED-EL","2016-06-22","https://blog.medel.com/technology/rubies-gold-platinum-whats-inside-your-cochlear-implant/","官方","硅胶电极内最多 24 根铂铱细线。");
  add("c31","学术论文：人工耳蜗颞骨研究","Journal of Personalized Medicine","2023-02-17","https://pmc.ncbi.nlm.nih.gov/articles/PMC9959196/","媒体","多导电极多为铂或铂铱，嵌在硅胶体内。");
  add("c32","领先仿生 HiFocus SlimJ 电极","Sonova Holding AG","2017-09-08","https://www.sonova.com/introducing-new-hifocustm-slimj-electrode-and-announcing-success-first-surgeries/","官方","保护耳蜗精细结构。");
  add("c33","学术论文：保护耳蜗结构的电极设计","The Journal of International Advanced Otology","2018-12","https://pmc.ncbi.nlm.nih.gov/articles/PMC6354533/","媒体","预弯与直型电极由术者选择。");
  add("c34","学术论文：侧壁与围蜗轴电极移位比较","The Laryngoscope","2020-11-07","https://pmc.ncbi.nlm.nih.gov/articles/PMC8246990/","媒体","移位组言语得分 41%，未移位组 55%。");
  add("c35","学术论文：Slim 直型与围蜗轴电极比较","Audiology Research","2026-02-23","https://www.mdpi.com/2039-4349/16/1/28","媒体","直型电极移位、尖端折叠更少。");
  add("c36","学术论文：插入深度与言语识别","Otology & Neurotology","2022-02-01","https://pmc.ncbi.nlm.nih.gov/articles/PMC8752482/","媒体","侧壁电极插入到约 600° 前有获益。");
  add("c37","科利耳新加坡：比较 Nucleus 处理器","Cochlear Limited","2025-10-07","https://www.cochlear.com/sg/en/home/products-and-accessories/cochlear-nucleus-system/nucleus-sound-processors/compare-nucleus-sound-processors","官方","Kanso 2 为一体式离耳处理器。");
  add("c38","科利耳电池指南：Kanso 2","Cochlear Limited","2023-08-28","https://hearandnow.cochlear.com/hearing-solutions/services/cochlear-battery-guide/","官方","内置充电电池最长约 18 小时。");
  add("c39","科利耳电池指南：Nucleus 8","Cochlear Limited","2023-08-28","https://hearandnow.cochlear.com/hearing-solutions/services/cochlear-battery-guide/","官方","锌空电池典型 35 小时。");
  add("c40","科利耳新加坡：Nucleus 8","Cochlear Limited","2025-08-04","https://www.cochlear.com/sg/en/home/products-and-accessories/cochlear-nucleus-system/nucleus-sound-processors/nucleus-8","官方","比 Nucleus 7 小 15%、轻 13%。");
  add("c41","科利耳新加坡：Nucleus 8 与 Auracast","Cochlear Limited","2025-08-04","https://www.cochlear.com/sg/en/home/products-and-accessories/cochlear-nucleus-system/nucleus-sound-processors/nucleus-8","官方","可直连公共场所广播。");
  add("c42","科利耳：Nexa 处理器尺寸","Cochlear Limited","2025-07-08","https://www.cochlear.com/ca/en/corporate/media-center/media-releases/2025/cochlear-launches-worlds-first-and-only-smart-cochlear-implant-system","官方","比带 Power Extend 电池的 N8 小 9%、轻 12%。");
  add("c43","美迪乐博客：SONNET 3","MED-EL","2025-04-21","https://blog.medel.pro/en-us/cochlear-implants/introducing-sonnet3/","官方","无需额外设备直接串流。");
  add("c44","SONNET 3 功能","ENT & Audiology News","2024-12-17","https://www.entandaudiologynews.com/industry-news/post/sonnet-3-the-next-generation-in-hearing-technology-for-ultimate-user-experiences","媒体","FineHearing 与自动声音管理 3.0。");
  add("c45","RONDO 3 功能","The Hearing Review","2020-08-26","https://hearingreview.com/hearing-products/implants-bone-conduction/cochlear-implants/med-el-2","媒体","无线充电，电池最长 24 小时。");
  add("c46","美迪乐：向后兼容","MED-EL","2026-10-13","https://blog.medel.pro/en-us/cochlear-implants/a-lifetime-commitment-to-hearing-med-els-unmatched-backwards-compatibility/","官方","所有设备设计为向后兼容。");
  add("c47","领先仿生：Naída CI Marvel","Advanced Bionics","2026-03-13","https://www.advancedbionics.com/sg/en/home/explore/processors-and-cochlear-implants/naida-ci-m","官方","AI 驱动的 AutoSense OS 3.0。");
  add("c48","学术论文：人工耳蜗系统设计","IEEE Reviews in Biomedical Engineering","2008-01","https://pmc.ncbi.nlm.nih.gov/articles/PMC2782849/","媒体","ACE 策略由 SPEAK 提速而来。");
  add("c49","美迪乐：单侧耳聋适应症获 FDA 批准","MED-EL","2019-07-22","https://www.medel.com/en-us/press-room/press-list/2019/07/22/fda-approves-med-el-usa-s-cochlear-implants-for-single-sided-deafness-and-asymmetric-hearing-loss","官方","美国首次。");
  add("c50","科利耳：儿童植入年龄降至 9 个月","Cochlear Limited","2020-03-18","https://www.cochlear.com/us/en/corporate/media-center/media-releases/2020/fda-ped-9-months","官方","FDA 批准。");
  add("c51","科利耳：单侧听损适应症获 FDA 批准","Cochlear Limited","2022-01-11","https://www.cochlear.com/us/en/corporate/media-center/media-releases/2022/fda-approves-cochlear-nucleus-implants-for-unilateral-hearing-loss-single-sided-deafness","官方","2022 年 1 月。");
  add("c52","FDA PMA：HiRes Ultra 3D","U.S. Food and Drug Administration","2018-08-28","https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfpma/pma.cfm?id=P960058S129","官方","2018 年 8 月 28 日批准。");
  add("c53","FDA PMA：RONDO 3","U.S. Food and Drug Administration","2020-08-25","https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfpma/pma.cfm?id=P000025S116","官方","2020 年 8 月 25 日批准。");
  add("c54","美迪乐公司信息：MDR 认证","MED-EL","2020-03-25","https://www.medel.com/press-room/press-details/7","官方","首家获欧盟 MDR 认证的听力植入体厂商。");
  add("c55","第一财经：第五批高值耗材国采开标","第一财经","2024-12-19","https://www.yicai.com/news/102409521.html","媒体","人工耳蜗单套价降至 5 万元左右。");
  add("c56","第一财经：国采最高有效申报价","第一财经","2024-12-19","https://www.yicai.com/news/102409521.html","媒体","植入体 6 万元，言语处理器 1.5 万元。");
  add("c57","国家医保局：更多听障人群用上人工耳蜗","国家医疗保障局","2025-04-17","https://www.nhsa.gov.cn/art/2025/4/17/art_52_16292.html","官方","0–6 岁听力残疾儿童康复纳入基本公共服务。");
  add("c58","国家医保局：耳鼻喉科价格立项指南","国家医疗保障局","2025-03-03","https://www.nhsa.gov.cn/art/2025/3/3/art_14_15843.html","官方","设人工耳蜗适配、植入、取出项目。");
  add("c59","北京市医保局：集采人工耳蜗医保支付","北京市医疗保障局","2025-03-21","https://ybj.beijing.gov.cn/2020_zwfw/2020_cjwt/202503/t20250321_4040423.html","官方","2025 年 3 月 3 日起纳入。");
  add("c60","苏州市政府：人工耳蜗纳入医保","苏州市人民政府","2025-11-26","https://www.suzhou.gov.cn/szsrmzf/mszx/202511/d18218ca4c9d428cbef8fa5f8e6baaee.shtml","官方","江苏 2025 年 12 月 1 日起。");
  add("c61","新华网：10 多个省份将人工耳蜗纳入医保","新华网","2024-10-14","http://www.news.cn/politics/20241014/5c0a53da675e473690bb12de97ef5cd6/c.html","媒体","最高支付标准 45 万元。");
  add("c62","科利耳：建设中国工厂","Cochlear Limited","2017-07-13","https://www.cochlear.com/me/en/corporate/media/media-releases/2017/2017-07-13-cochlear-to-expand-global-capacity-with-china-manufacturing-facility","官方","约 5000 万澳元。");
  add("c63","科利耳：悉尼总部与工厂","Cochlear Limited","2017-07-13","https://www.cochlear.com/me/en/corporate/media/media-releases/2017/2017-07-13-cochlear-to-expand-global-capacity-with-china-manufacturing-facility","官方","2010 年启用。");
  add("c64","科利耳可靠性报告：累计植入","Cochlear Limited","2026-05-14","https://www.cochlear.com/us/en/professionals/products-and-candidacy/nucleus/nucleus-reliability","官方","超过 65 万个 Nucleus 植入体。");
  add("c65","索诺瓦年报：人工耳蜗市场","Sonova Holding AG","2025-05","https://report.sonova.com/2025/en/cochlear-implants-business","官方","全球市场年增约 8%。");
  add("c66","学术论文：成人人工耳蜗使用趋势","Audiology Research","2026-01-29","https://pmc.ncbi.nlm.nih.gov/articles/PMC12922044/","媒体","全球极重度听损人群使用率约 2.5%。");
  add("c67","国家医保局：听障儿童进入普通学校","国家医疗保障局","2025-04-17","https://www.nhsa.gov.cn/art/2025/4/17/art_52_16292.html","官方","近 90% 听障儿童能听声学语。");
  add("c68","澎湃新闻：集采后植入量","澎湃新闻","2026-11-24","https://www.thepaper.cn/newsDetail_forward_34519650","媒体","年植入量预计从约 1.3 万套增至约 2 万套。");
  add("c69","澎湃新闻：诺尔康国产替代","澎湃新闻","2026-11-24","https://www.thepaper.cn/newsDetail_forward_34519650","媒体","关键部件基本实现国产替代。");
  ST("cochlear","5 万元","国采后人工耳蜗单套价格（媒体）","c55");
  ST("cochlear","2 万套","集采后预计国内年植入量（媒体）","c68");
  ST("cochlear","65 万+","Nucleus 植入体累计提供量（公司公告）","c64");
  ST("cochlear","2.5%","全球极重度听损人群使用率（学术论文）","c66");
  ST("cochlear_implant","2.5 J","Profile 系列植入体抗冲击（公司公告）","c17");
  ST("cochlear_implant","99%+","美迪乐钛植入体累计存活率（公司公告）","c21");
  ST("cochlear_implant","16","领先仿生植入体独立电流源（公司公告）","c22");
  ST("cochlear_implant","3.0T","Profile Plus 磁体核磁兼容上限（公司公告）","c18");
  ST("cochlear_array","22","Nucleus 电极有效触点（公司公告）","c28");
  ST("cochlear_array","24","美迪乐电极内铂铱导线上限（公司公告）","c30");
  ST("cochlear_array","~600°","侧壁电极插入获益上限（学术论文）","c36");
  ST("cochlear_array","41%","阶移位组言语得分，未移位 55%（学术论文）","c34");
  ST("cochlear_proc","18 h","Kanso 2 充电电池续航（公司公告）","c38");
  ST("cochlear_proc","35 h","Nucleus 8 锌空电池续航（公司公告）","c39");
  ST("cochlear_proc","15%","Nucleus 8 较上代缩小（公司公告）","c40");
  ST("cochlear_proc","24 h","RONDO 3 电池续航（媒体）","c45");
  F("cochlear","implant","科利耳 Nucleus Nexa 系统的植入体固件可升级，公司称为业内首个，植入者可通过固件更新获得后续功能。","c1");
  F("cochlear","implant","Nexa 植入体内置存储，保存患者专属的调机参数（MAP），可转到任一 Nexa 言语处理器。","c19");
  F("cochlear","implant","科利耳完成收购 Oticon Medical 人工耳蜗业务，承接约 2 万名患者；英国竞争与市场管理局批准了这部分出售。","c2");
  F("cochlear","implant","科利耳累计提供超过 65 万个 Nucleus 植入体。","c64");
  F("cochlear_implant","housing","科利耳发布 Nucleus 系统体内植入体和体外言语处理器的可靠性数据。","c23");
  F("cochlear","implant","索诺瓦人工耳蜗板块 2024/25 财年销售 3.039 亿瑞郎，按当地货币增长 9.5%。","c3");
  F("cochlear","implant","索诺瓦人工耳蜗板块 2025/26 财年销售 2.521 亿瑞郎，按当地货币下降 11.1%、按瑞郎下降 17.1%。","c4");
  F("cochlear","implant","领先仿生 2009 年并入索诺瓦，业务覆盖 50 多个国家，员工逾 1000 人，帮助过超过 10 万名植入者。","c5");
  F("cochlear","implant","索诺瓦年报称全球人工耳蜗市场每年增长约 8%，仍有显著增长空间。","c65");
  F("cochlear","implant","按 2019 年数据，多数高收入国家极重度至全聋人群的人工耳蜗使用率仍不超过 20%，按全球人口算仅约 2.5%。","c66");
  F("cochlear","implant","中国首个听觉脑干植入体获批，由上海九院团队与浙江诺尔康合作研发，是国内首创的有源三类植入器械。","c12");
  F("cochlear","implant","听觉脑干植入体把电极阵列放在脑干耳蜗核表面，适用于内耳严重畸形或蜗神经缺如、人工耳蜗无能为力的患者。","c12");
  F("cochlear","implant","诺尔康称其产品已累计惠及海内外超过 3 万名听障患者。","c13");
  F("cochlear","implant","诺尔康称公司产品的关键部件已基本实现国产替代。","c69");
  F("cochlear","implant","力声特人工耳蜗上市以来已植入近 1 万例，植入体存活率 100%。","c15");
  F("cochlear","implant","第五批国家高值耗材集采中，人工耳蜗单套（含植入体、言语处理器）价格从平均 20 余万元降到 5 万元左右。","c55");
  F("cochlear","implant","国采人工耳蜗组需求量 1.1 万套，美迪乐、领先仿生、科利耳与力声特、诺尔康共 5 家中选。","c56");
  F("cochlear","implant","国采设定支持 3.0T 核磁的植入体最高有效申报价 6 万元/个，言语处理器 1.5 万元/个。","c56");
  F("cochlear","implant","集采前国内人工耳蜗年植入量约 1.3 万套，力声特负责人预计集采后全行业将升到 2 万套左右。","c68");
  F("cochlear","implant","集采后进口与国产人工耳蜗价格同在 5 万元左右，不少患者仍倾向选择进口品牌。","c15");
  F("cochlear","skin","2018 年国务院建立残疾儿童康复救助制度，首次在国家层面把 0–6 岁听力残疾儿童康复纳入基本公共服务，财政兜底。","c57");
  F("cochlear","skin","国家医保局称人工耳蜗的推广应用已使我国近 90% 的听障儿童能够听声学语、进入普通学校。","c67");
  F("cochlear","skin","国家医保局印发耳鼻喉科价格立项指南，将价格项目整合为 164 项，设人工耳蜗适配、植入、取出等项目。","c58");
  F("cochlear","skin","北京自 2025 年 3 月 3 日起将国采中选人工耳蜗纳入医保支付范围。","c59");
  F("cochlear","skin","江苏自 2025 年 12 月 1 日起将人工耳蜗植入体和声音处理器纳入医保，全省统一支付标准。","c60");
  F("cochlear","skin","上海、江苏、浙江等 10 多个省份已把人工耳蜗纳入医保报销，最高支付标准可达 45 万元。","c61");
  F("cochlear","electrode","美迪乐与瑞士 CAScination 合作的 HEARO 是首个人工耳蜗手术机器人，已获 CE 认证。","c11");
  F("cochlear","implant","美迪乐称是首家获得欧盟新医疗器械法规（MDR）认证的听力植入体厂商。","c54");
  F("cochlear","implant","美迪乐人工耳蜗获 FDA 批准用于单侧耳聋和非对称听损，是美国首次批准此类适应症。","c49");
  F("cochlear","implant","科利耳获 FDA 批准把儿童人工耳蜗植入年龄下限降到 9 个月。","c50");
  F("cochlear","implant","科利耳 Nucleus 植入体获 FDA 批准用于单侧听损/单侧耳聋。","c51");
  F("cochlear","implant","科利耳计划投资约 5000 万澳元在中国建厂，生产植入体与言语处理器，供应中国和新兴市场。","c62");
  F("cochlear","implant","科利耳 2010 年在悉尼麦考瑞大学园区启用全球总部和生产基地。","c63");
  F("cochlear","processor","力声特 21A 一体机把麦克风、声音处理器等核心部件集成在一起，不再分体。","c14");
  F("cochlear","processor","力声特产品线包括 LCI-20PI、LCI-21PI、LCI-21SI 植入体和 LSP-21A 一体式、LSP-20C、LSP-20B 声音处理器。","c14");
  F("cochlear_implant","housing","几乎所有人工耳蜗厂商都用钛而不是陶瓷来封装植入体电子部件。","c16");
  F("cochlear_implant","housing","科利耳 Profile Plus 与 Profile 系列植入体抗冲击可达 2.5 焦耳，符合欧洲冲击测试标准。","c17");
  F("cochlear_implant","magnet","Profile Plus 植入体的磁体盒可用标准手术钳取出，磁体兼容 1.5T 与 3.0T 核磁。","c18");
  F("cochlear_implant","magnet","美迪乐 Synchrony 获 FDA 批准做核磁检查时无需手术取出体内磁体。","c20");
  F("cochlear_implant","housing","美迪乐称其新一代钛植入体总体累计存活率超过 99%。","c21");
  F("cochlear_implant","asic","领先仿生植入体有 16 个独立电流源，用于精细的音调感知和言语理解。","c22");
  F("cochlear_implant","overmold","领先仿生 HiResolution 仿生耳系统因体液进入器械导致听力表现下降，被 FDA 列为二级召回。","c24");
  F("cochlear_implant","feedthrough","Demant 召回未植入的 Neuro Zti，原因是制造偏差，最多涉及 3976 个植入体。","c25");
  F("cochlear_implant","housing","科利耳曾自愿召回未植入的 Nucleus CI500 系列植入体。","c26");
  F("cochlear_implant","pcb","HiRes Ultra 3D 植入体以设计、部件、规格、材料变更的补充申请获 FDA 批准。","c52");
  F("cochlear_implant","receiver_coil","Profile Plus 植入体获 FDA 批准，核磁检查更方便，并支持安卓手机直连。","c7");
  F("cochlear_array","contacts","科利耳 Nucleus 电极有 22 个有效触点，覆盖不同频率。","c28");
  F("cochlear_array","carrier","Profile Plus 可配 Slim Modiolar、Slim Straight、Slim 20 和 Contour Advance 电极。","c29");
  F("cochlear_array","wires","美迪乐电极是细长柔软的硅胶条，内含最多 24 根铂铱极细导线。","c30");
  F("cochlear_array","carrier","现有多导人工耳蜗电极多为铂或铂铱触点，嵌在硅胶体内。","c31");
  F("cochlear_array","tip","领先仿生 HiFocus SlimJ 是 HiRes Ultra 平台的直型纤细电极，设计上保护耳蜗精细结构。","c32");
  F("cochlear_array","carrier","预弯（蜗中）电极还是直型（侧壁）电极，由术者按解剖和手术习惯选择。","c33");
  F("cochlear_array","tip","电极阶移位与较差的言语识别相关，加权均值 41%，未移位为 55%。","c34");
  F("cochlear_array","tip","比较研究中直型电极的阶移位和尖端折叠更少，残余听力保存更好。","c35");
  F("cochlear_array","markers","侧壁电极插入越深，言语识别获益持续到约 600°，之后进入平台期。","c36");
  F("cochlear_array","contacts","听觉脑干植入体采用 16 导电极阵列、高速率刺激芯片和汉语四声编码策略。","c27");
  F("cochlear_proc","shell","Kanso 2 是一体式离耳处理器，处理单元、麦克风、磁体和电池都在一个机身里。","c37");
  F("cochlear_proc","earhook","耳后式处理器（如 Nucleus 8）靠耳钩固定，经导线连到靠磁体吸在头上的圆形线圈。","c37");
  F("cochlear_proc","battery","Kanso 2 内置充电电池，预计续航最长 18 小时。","c38");
  F("cochlear_proc","battery","Nucleus 8 用锌空一次性电池典型续航 35 小时。","c39");
  F("cochlear_proc","shell","Nucleus 8 比 Nucleus 7 小 15%、轻 13%。","c40");
  F("cochlear_proc","radio","Nucleus 8 是首个支持蓝牙 LE Audio 的人工耳蜗处理器。","c8");
  F("cochlear_proc","radio","Nucleus 8 将可直连机场、会议中心、剧院等场所的 Auracast 广播。","c41");
  F("cochlear_proc","shell","Nexa 言语处理器比带 Power Extend 电池的 Nucleus 8 小 9%、轻 12%。","c42");
  F("cochlear_proc","shell","SONNET 3 是美迪乐最小最轻的耳后式处理器。","c9");
  F("cochlear_proc","radio","SONNET 3 无需额外设备即可直接串流。","c43");
  F("cochlear_proc","dsp","SONNET 3 搭载 FineHearing 技术和自动声音管理 3.0，实时调整声音。","c44");
  F("cochlear_proc","battery","RONDO 3 支持无线串流和无线充电，电池最长 24 小时，可与对侧助听器配合。","c45");
  F("cochlear_proc","headpiece","美迪乐 RONDO 3 一体式处理器获 FDA 批准，用于 SYNCHRONY 系统。","c10");
  F("cochlear_proc","dsp","FDA 同时批准 RONDO 3、MAESTRO 9.0 系统软件和 WaterWear 防水配件。","c53");
  F("cochlear_proc","dsp","美迪乐称其设备都设计为向后兼容，技术更新时老用户也能升级。","c46");
  F("cochlear_proc","dsp","领先仿生 Naída CI Marvel 用 AI 驱动的 AutoSense OS 3.0，改善嘈杂场景语音和音乐。","c47");
  F("cochlear_proc","shell","领先仿生推出成人 Naída CI Marvel 和全球首个儿童专用的 Sky CI Marvel。","c6");
  F("cochlear_proc","dsp","科利耳 ACE 策略由 SPEAK 提速而来，每通道刺激速率可从 250 Hz 提到 2500 Hz，保留更多时间细节。","c48");
  S("cochlear","implant","科利耳 Cochlear","澳大利亚","植入体、电极、言语处理器","A","c64");
  S("cochlear","implant","领先仿生 Advanced Bionics（索诺瓦）","瑞士","植入体、电极、言语处理器","A","c5");
  S("cochlear","implant","美迪乐 MED-EL","奥地利","植入体、电极、言语处理器","A","c54");
  S("cochlear","implant","浙江诺尔康","中国","人工耳蜗、听觉脑干植入体","A","c12");
  S("cochlear","processor","上海力声特","中国","植入体、一体式与分体式声音处理器","A","c14");
  S("cochlear","electrode","CAScination","瑞士","人工耳蜗手术机器人（与美迪乐合作）","A","c11");
  S("cochlear","implant","Oticon Medical（Demant）","丹麦","人工耳蜗业务已售予科利耳","B","c2");
  S("cochlear_implant","housing","科利耳 Cochlear","澳大利亚","Profile Plus 钛壳植入体","A","c17");
  S("cochlear_implant","housing","美迪乐 MED-EL","奥地利","Synchrony 钛植入体","A","c21");
  S("cochlear_implant","asic","领先仿生 Advanced Bionics","瑞士","HiRes Ultra 3D 植入体","A","c22");
  S("cochlear_array","carrier","科利耳 Cochlear","澳大利亚","Slim Modiolar、Slim Straight 等电极","A","c29");
  S("cochlear_array","wires","美迪乐 MED-EL","奥地利","铂铱导线硅胶电极","A","c30");
  S("cochlear_array","tip","领先仿生 Advanced Bionics","瑞士","HiFocus SlimJ 电极","A","c32");
  S("cochlear_proc","shell","科利耳 Cochlear","澳大利亚","Nucleus 8、Kanso 2、Nexa 处理器","A","c40");
  S("cochlear_proc","shell","美迪乐 MED-EL","奥地利","SONNET 3、RONDO 3 处理器","B","c9");
  S("cochlear_proc","dsp","领先仿生 Advanced Bionics","瑞士","Naída CI Marvel、Sky CI Marvel","A","c47");
  S("cochlear_proc","shell","上海力声特","中国","LSP-21A 一体机、LSP-20C/20B","A","c14");
  T("2009","ind","领先仿生并入索诺瓦集团。","c5");
  T("2010","ind","科利耳在悉尼麦考瑞大学园区启用总部与工厂。","c63");
  T("2011-09","reg","科利耳自愿召回未植入的 CI500 系列。","c26");
  T("2015-03","product","美迪乐 Synchrony 在美国首例植入，核磁检查无需取磁体。","c20");
  T("2017-07","ind","科利耳宣布约 5000 万澳元建设中国工厂。","c62");
  T("2017-09","product","领先仿生推出 HiFocus SlimJ 电极。","c32");
  T("2018","reg","0–6 岁听力残疾儿童康复纳入基本公共服务。","c57");
  T("2018-08","product","HiRes Ultra 3D 植入体获 FDA 批准。","c52");
  T("2019-06","product","科利耳 Profile Plus 植入体获 FDA 批准。","c7");
  T("2019-07","reg","美迪乐获 FDA 批准单侧耳聋适应症，美国首次。","c49");
  T("2020-02","reg","领先仿生 HiResolution 系统二级召回。","c24");
  T("2020-03","reg","科利耳儿童植入年龄下限降到 9 个月。","c50");
  T("2020-05","tech","HEARO 人工耳蜗手术机器人获 CE。","c11");
  T("2020-08","product","美迪乐 RONDO 3 获 FDA 批准。","c53");
  T("2020-12","product","领先仿生 Marvel 处理器获 FDA 批准。","c6");
  T("2021-10","reg","Demant 召回未植入的 Neuro Zti。","c25");
  T("2022-01","reg","科利耳获 FDA 批准单侧听损适应症。","c51");
  T("2022-11","product","科利耳 Nucleus 8 获 FDA 批准。","c8");
  T("2024-05","ind","科利耳完成收购 Oticon Medical 人工耳蜗业务。","c2");
  T("2024-10","reg","10 多个省份已把人工耳蜗纳入医保。","c61");
  T("2024-12","reg","第五批国采开标，人工耳蜗单套降到 5 万元左右。","c55");
  T("2024-12","product","美迪乐发布 SONNET 3。","c9");
  T("2025-03","reg","国家医保局设人工耳蜗适配、植入、取出价格项目。","c58");
  T("2025-03","reg","北京将国采中选人工耳蜗纳入医保支付。","c59");
  T("2025-07","product","科利耳发布 Nucleus Nexa，植入体固件可升级。","c1");
  T("2025-12","reg","江苏将人工耳蜗纳入医保，全省统一支付标准。","c60");
  T("2026-05","ind","索诺瓦人工耳蜗板块年销售按当地货币下降 11.1%。","c4");
  T("2026-10","product","中国首个听觉脑干植入体获批。","c12");
  TOPICS.cochlear={id:"cochlear",name:"人工耳蜗",en:"Cochlear implant",root:"cochlear",main:{"cochlear": "cochlear_implant"},tl:{"product": "产品与获批", "tech": "技术", "reg": "监管与支付", "ind": "产业"},tlTitle:"从钛壳植入体到可升级固件",tlSpan:"2009 年 – 2026 年 10 月",SRC,LEVELS,ORDER,TIMELINE};
})();
