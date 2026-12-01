/* 课题：超声探头。骨架在前，事实与供应商在后用 F()/S()/ST()/T() 逐条填入，每条引文都由程序回原文核对过。 */
(function(){
  const SRC={};
  const part=(id,name,en,qty,blurb,chain,take,drill)=>({id,name,en,qty,blurb,facts:[],chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup:[],rep:[],take,drill});
  const LEVELS={
   usprobe:{name:"手持线阵超声探头",en:"Handheld Linear Ultrasound Probe",scale:"示意模型，通用造型，未按真实尺寸",view:[.55,.3,.8],
    intro:"把手持线阵超声探头沿中轴拆开，前端贴着皮肤的是声透镜面与鼻罩，后面紧跟着发声收波的压电阵列和背衬块。手柄内部用柔性电路把阵元信号引上接口板，外圈包着铜箔屏蔽罩与两半密封外壳。尾部通过防折护套，引出通往主机的粗线缆。",
    stats:[],
    parts:[
     part("shell","外壳","Outer Housing","左右 2 片","医生手握的密封外壳，由左右两半拼合而成，侧面带凸起方向标记方便盲摸定位。难点在于要天天扛住消毒液擦洗、防摔防渗液，拼合缝不能留一点空隙。",["医用耐化工程塑料粒料、密封结构胶", "精密注塑成型、表面磨砂处理、密封粘接", "手持超声探头整机总装密封"],"外壳看着像普通塑料件，却是防水防消毒的第一道防线。胶缝一旦老化渗液，里面的精密声学件很快就会报废。"),
     part("nose","前端鼻罩","Acoustic Nosepiece","1 个","包在探头最前端声窗四周的薄壁框，用来稳稳托住声透镜边缘，并与主壳衔接封口。难点是前端最常磕碰浸泡，壁厚很薄却要兼顾抗摔、耐化与严密胶封。",["高韧性医用塑料颗粒、医用防水粘接胶", "薄壁精密注塑、尺寸校验、接口点胶粘合", "探头声窗前端与主外壳衔接处"],"探头返修里前端开胶和进液最常见。鼻罩的公差配合与胶接手艺，直接决定探头经不经得起常年高频擦洗消毒。"),
     part("lens","声透镜面","Acoustic Lens","1 条","贴在皮肤上的最外层弧形硅橡胶条，能像凸透镜一样把超声波聚成薄束，顺便护住内部压电阵列。难在既要声波损耗低、聚焦准，又要亲肤耐磨且耐消毒液擦拭。",["医用硅橡胶生胶、声学改性填料、交联剂", "混炼除泡、精密模压硫化、与阵列无泡粘合", "贴合在探头前端声窗最外侧"],"声透镜是探头里最常磨损的外衣，磨破一点就会进液甚至引发漏电风险。它既是声学聚焦件，也是临床高频消耗品。"),
     part("array","压电阵列","Piezoelectric Array","1 组","探头真正发声收波的发动机，由一排极细的压电材料条组成，通电振动发波、受波发电。难在要把脆硬材料切出极细阵元且性能一致，断掉一条画面就出黑道。",["压电陶瓷或压电单晶块体、镀膜金属、填缝胶", "表面金属化、精密微切割、灌胶除泡与堆叠", "装入探头前端声透镜正后方"],"一支探头大半成本和清晰度都压在压电阵列上。材料选陶瓷还是单晶、微切良率高不高，直接拉开各家档次。","usprobe_pzt"),
     part("backing","背衬块","Backing Block","1 块","垫在压电阵列正后方的厚重阻尼块，负责把往后跑的多余声波彻底吞掉，帮阵列迅速停振。难在要同时兼顾高效吸音、稳固支撑和辅助散热，配方极难平衡。",["环氧或聚氨酯树脂、高密度金属微粉、微球", "均匀混料、真空脱泡固化、高精度平面磨削", "紧贴粘合在压电阵列正背面"],"背衬吸音够狠，声波脉冲才能收得利落，画面纵向分辨才清楚。看似一块不起眼的灰黑块，实则是各家保密配方。"),
     part("flex","柔性电路","Flexible Circuit","1 对","从压电阵列两侧引出并向上弯折的薄带排线，把每个阵元的微弱信号送往后方电路板。难在线路密如发丝，既要弯折不断，又要与阵元精准对位粘牢不串线。",["聚酰亚胺基材薄膜、超薄压延铜箔、覆盖膜", "精细光刻蚀刻、阻焊覆膜、与阵元低温键合", "连接探头内部压电阵列与接口板"],"阵元越排越密，排线引出的难度也水涨船高。细间距柔性板加工与低温对位压接良率，是量产高密探头的硬功夫。"),
     part("pcb","接口板","Interface Circuit Board","1 块","竖装在手柄内部的小块电路板，一头接柔性排线、一头接主线缆，用来调理微弱电信号并存探头识别信息。难在窄小空间里排下密线，还要控温防串扰。",["多层覆铜板、微型阻容元件、识别存储芯片", "高密电路板制作、微型贴片焊接、功能测试", "固定在探头手柄内部中心支架上"],"越来越多探头把前端调理电路直接塞进手柄，减少长线传输损耗。小空间里的散热与抗串扰设计，正变得越来越重要。"),
     part("shield","屏蔽罩","Electromagnetic Shield","1 个","裹在内部阵列和电路外围的薄铜箔筒，像一间金属小屋挡住外部电器的电磁杂波，也防内部信号乱串。难在要贴合曲面严密包裹，接地必须连续，不能磨破内线。",["高纯度压延铜箔、导电胶带、绝缘隔离薄膜", "冲裁模切成型、治具贴合包覆、导通焊接", "包裹在手柄内部电路与阵列外围"],"超声回波微弱得很，漏进一点电磁噪声就会让画面泛雪花。屏蔽铜箔本身不贵，贴得规不规整却很见装配厂功底。"),
     part("strain","尾部护套","Strain Relief Boot","1 个","套在手柄上端与线缆交界处的锥形带纹软套，用来分散弯折时的受力，避免线缆在出口根部折成死角。难在软硬拿捏要准，既护线又防水，长期拉扯不能开裂。",["医用热塑性弹性体或硅胶料、防水粘接剂", "注塑成型或包胶成型、与外壳线缆装配密封", "装在探头手柄尾端与线缆衔接处"],"探头用久了最易坏的地方，除了声窗就是尾根。这节护套的环纹弧度与耐疲劳胶料，直接左右探头的临床服役寿命。"),
     part("cable","线缆","Probe Cable","1 条","从手柄尾部伸出连向主机的粗线，里面塞着一大束独立微同轴细线，双向传送驱动脉冲与微弱回波。难在既要高屏蔽低损耗，又要柔软轻巧，还得耐反复弯折。",["超细铜合金导体、发泡氟塑料、医用护套料", "微同轴挤出屏蔽、成束绞合编织、外皮挤出", "一端接探头手柄，另一端接主机连接器"],"医用探头线缆把低损耗、强屏蔽和柔软耐折拧在了一起，单条价值不菲。高阶线束长期由少数专业线缆厂稳定供应。","usprobe_cable")
    ]},
   usprobe_pzt:{name:"压电阵列模块",en:"Piezoelectric Array Module",scale:"示意模型，分层拆开，未按真实尺寸",view:[.55,.3,.8],
    intro:"把压电阵列模块拆开按层排开，中间最醒目的一排细长方条就是压电阵元，条缝之间填着减振防串音的切缝胶。阵元两面镀着上电极和独立分开的下电极，两侧伸出柔性引线板。往下接着匹配层与接地箔，往上垫着去匹配层和厚背衬，外圈由阵列框架整体兜住。",
    stats:[],
    parts:[
     part("elements","压电阵元","Piezoelectric Elements","数十至上百条","并排立着的一排细长压电陶瓷或单晶条，是把电信号变成超声波、再把回波变回电信号的主角。难在脆硬材料微切极易崩边，而且整排每条性能必须高度一致。",["压电陶瓷烧结坯体或压电单晶长晶坯料", "精密研磨抛光、极化定型、金刚石刀微切割", "排布在压电阵列模块正中央"],"压电单晶灵敏度高、频带更宽，正成为高端探头的标配方向。单晶生长慢且切条良率难控，直接推高了声学模块成本。"),
     part("kerf","切缝填充","Kerf Filler","数十至上百道","灌在相邻压电阵元极窄缝隙里的弹性树脂，一边把细条重新粘牢，一边隔开左右邻居的横向振动。难在细缝里彻底除泡极难，填料软硬稍偏就会引发串音或开裂。",["低粘度环氧或硅酮树脂、柔韧改性剂、固化剂", "配胶脱气、真空灌注填缝、控温固化修平", "填充在相邻压电阵元之间的细缝中"],"切缝填得匀不匀，决定了相邻阵元之间串不串音。这道工序看重胶水配方和真空灌注稳定性，出气泡就容易整片报废。"),
     part("electrode_top","上电极","Top Ground Electrode","1 层","镀在阵元面向声窗一侧的整片薄金属层，充当公共接地端，和背面电极一起给压电条施加均匀电场。难在镀层要极薄不挡声，附着力又要强，长期振动不能起皮。",["高纯金、银、铜或铬镍等金属镀膜靶材", "表面清洗活化、真空溅射或蒸镀成膜", "覆在压电阵元朝向声窗的正面"],"镀膜看似常规工艺，但在压电单晶上要做到低温成膜且附着牢固并不轻松。电极一旦脱落，阵元就会直接哑火失效。"),
     part("electrode_bottom","下电极","Bottom Signal Electrodes","数十至上百片","排在压电阵元背面的独立小金属电极，每个阵元各有一片，分别接收各通道的独立驱动脉冲。难在电极极细、间距极窄，既要绝缘防短路，又要稳定连接外部排线。",["金属镀膜靶材、掩膜图形材料、导电粘接料", "真空镀膜、随阵元分切隔离、表面洁净处理", "位于各压电阵元背面并与排线相连"],"随着探头阵元越做越密，背面下电极留给接线的宽度越来越窄。微细电极分切与稳定导通，是高密度阵列量产的难关。"),
     part("matching","匹配层","Acoustic Matching Layers","两三层","叠贴在阵元正面的几层特种薄片，像阶梯一样缓和硬质压电片与柔软人体之间的声学阻力落差，把声波顺畅送出。难在每层配方和厚度都得精准匹配，差一点就损画质。",["特种环氧树脂、高密度金属或无机微粉填料", "填料分散浇注、精密平面减薄研磨、逐层粘合", "贴合在压电阵元与声透镜之间"],"匹配层是探头声学调校的重头功课。靠多层渐变把声能尽量送出并拉宽频带，往往比单纯换贵材料更考验声学设计功底。","usprobe_ml"),
     part("dematching","去匹配层","Dematching Layer","1 层","夹在阵元背面和背衬之间的高密度硬质薄片，作用与匹配层相反，像镜子一样把往后漏的声波反射回前方。难在材料既硬又重却要磨得极薄平整，还得兼顾导电衔接。",["碳化钨硬质合金、高密度金属或复合硬材", "烧结或复合成型、超精密双面研磨、表面镀层", "夹装在压电阵元背面与背衬块之间"],"高端宽带探头越来越多用上去匹配层，好在不拔高发射电压的情况下多抢回一份声能。这层薄片体现出声学堆叠的精细化趋势。"),
     part("backing","背衬","Acoustic Backing","1 块","压在阵列模块最背面的厚实吸收块，吞掉穿透背面的多余声波并迅速刹住阵元余振，让脉冲干净利落。难在重粉与微球混料极易沉降起泡，吸音和支撑很难两全。",["阻尼树脂基体、钨粉等重微粉、空心微球", "精准配比搅拌、离心或真空除泡、固化精加工", "粘接固定在阵列模块的最背面"],"背衬的吸音强弱直接在图像分辨率与信号亮度之间取舍。各家会针对不同部位探头调出专用配方，靠的是长期实验积累。"),
     part("flex","柔性引线板","Flexible Interconnect","1 对","从阵列模块左右两侧引出的薄带排线，把极密的下电极奇偶错开分别接走，腾出走线空间。难在热压对位不能偏丝毫，温度高了还会把娇气的压电材料烫坏失灵。",["聚酰亚胺柔性基材、细线距压延铜箔、导电胶", "微细线路光刻蚀刻、低温导电胶压接键合", "从压电阵元背面两侧引出接往接口板"],"压电单晶比传统陶瓷更怕热，这让低温精密压接成为柔性引线板装配的分水岭。一次接牢上百条细线且不伤单晶，良率最值钱。"),
     part("ground_foil","接地箔","Ground Foil","1 片","贴在匹配层外侧的极薄金属铜箔，用来把所有阵元的上电极汇到同一条地线上，并替阵列正面挡住静电和电磁杂波。难在必须薄到不妨碍声波，贴平还不能起皱扯破。",["超薄电解或压延铜箔、低温导电粘接胶", "精密裁切成型、表面抗氧化处理、无泡贴覆", "覆贴在压电阵列模块匹配层外侧"],"这片薄铜箔看着不起眼，却是整排阵列的公共电气回路。只要贴合时折出一道细纹，就会在局部形成声学暗区，几乎没法补救。"),
     part("frame","阵列框架","Array Frame","1 个","围住整个压电阵列模块的长方形刚性框，把脆薄阵元、多层薄片和背衬牢牢兜成一个整体，方便装配定位。难在尺寸要稳、绝缘防潮，受热受冷都不能挤压变形。",["高刚性工程塑料、特种陶瓷或轻量合金坯料", "精密注塑或数控切削加工、去毛刺与表面处理", "包覆固定整个压电阵列模块并装入手柄"],"阵列框架把脆弱的微细声学堆叠打包成可独立检测的模组。框架对中精度稳不稳，直接关系到整支探头量产时的一致性。")
    ]},
   usprobe_ml:{name:"匹配层与声透镜",en:"Matching Layers & Acoustic Lens",scale:"示意模型，局部剖开放大",view:[.55,.3,.8],
    intro:"把匹配层连同声窗外层一起切开剖面，可以看到声波离开压电片后要连闯好几关。由里到外依次是三层由硬渐软的匹配层，每层之间夹着薄到难见的环氧粘接层，再往外覆着接地箔、带弧度的硅橡胶声透镜和最外面的透明保护层。正是这套层层过渡的堆叠，决定声波能不能顺畅进出人体。",
    stats:[],
    parts:[
     part("ml1","第一匹配层","First Matching Layer","1 层","紧贴压电阵元的第一道声学过渡层，是几层里最硬最厚的一层，负责稳稳接住从坚硬压电片里传出的强声波。难在高比例重粉容易结团沉降，磨薄后厚度必须处处均匀。",["高强度环氧树脂、氧化铝或重金属微粉填料", "高填料分散混合、脱泡固化、超精密平面研磨", "直接粘接在压电阵元的声窗正面"],"这一层要造出介于金属和塑料之间的声学特性，市面上极少有现成板材。自配复合材料并磨到厚度高度一致，是硬功夫。"),
     part("ml2","第二匹配层","Second Matching Layer","1 层","夹在中间的第二道声学过渡层，质地比第一层轻柔一截，承上启下把声学阻力继续往下拉，帮探头拓宽工作频带。难在密度与声速要严密衔接前后两层，声波损耗必须极低。",["医用改性环氧或特种聚合物、轻质无机微粉", "均质浇注成型、精准控厚研磨、声速抽检标定", "夹粘在第一匹配层与第三匹配层之间"],"加出第二层匹配后，探头频带能明显拉宽，浅深层次的回波更均衡。它也要求每批片材的声速公差锁得很死，不能靠碰运气。"),
     part("ml3","第三匹配层","Third Matching Layer","1 层","最靠外的一道轻薄过渡层，声学阻力接近硅橡胶透镜与人体软组织，让声波最后一步尽量不发生反射。难在这层又软又薄，加工极易拉扯变形，内部还绝不能混进微气泡。",["低密度特种高分子薄膜、微孔或轻质填料", "流延或精密压延成膜、无尘裁切、平面度检验", "贴合在第二匹配层与外侧透镜结构之间"],"三层匹配常见于追求高灵敏度和超宽频的高阶探头。多加一层能再多抢出一点声能，但对超薄软膜的平整无泡贴合提出更高考验。"),
     part("bond","环氧粘接层","Epoxy Bond Line","数层","涂在各层薄片之间的极薄透明胶层，把匹配层、接地箔和相邻组件严丝合缝粘成一体，不让声波遇空气被弹回。难在必须压得极薄等厚且彻底无泡，太厚反而会阻挡声波。",["低粘度双组分医用环氧树脂、高纯固化剂", "真空脱气、精密定量点涂、均压夹具控温固化", "分布在匹配层堆叠各相邻薄片缝隙间"],"业内常说胶层做得越像不存在越好。涂胶均匀度、真空除泡和压合治具的精度，往往决定整组堆叠最终会不会分层或发暗。"),
     part("ground_foil","接地箔","Ground Foil","1 层","夹在匹配层与声透镜之间的极薄铜箔，既为前端电路提供公共接地路径，又帮声窗拦住贴近皮肤一侧的静电与电磁干扰。难在要薄到几乎不反射声波，贴合还不能起皱留泡。",["超薄高纯铜箔、微量导电胶与表面防氧化剂", "超薄轧制或电解制箔、精密裁片、无泡层压", "夹覆在最外匹配层与声透镜底部之间"],"剖面里薄如纸片的接地箔，必须同时过声学穿透和电气屏蔽两道关。贴合有一丁点鼓包，整片声窗的透声均匀度就会被毁掉。"),
     part("lens","声透镜","Acoustic Lens","1 层","覆在最外面的弧形硅橡胶块，顺着阵列窄边做出精准曲率，靠声速差把垂直方向发散的声波收束成薄切面。难在既要声波损耗低、声速合适，又要弧面严密成型且耐受日常磨洗。",["医用级室温或高温硫化硅胶、低声速微粉填料", "精密混炼除泡、弧面模具压铸硫化、修边检验", "粘合在匹配层堆叠最外侧构成声窗"],"左右聚焦靠电子控制，垂直切片厚薄全靠这片硅胶透镜定型。特种低衰硅胶配方与精密弧面模具，是探头厂长期积累的看家料。"),
     part("coating","表面保护层","Protective Surface Coating","1 层","覆在声透镜最表面的极薄透明护膜，直接接触皮肤、耦合剂和消毒液，替偏软的硅橡胶挡住磨损与化学侵蚀。难在硅胶天生滑溜难附着，护膜既要贴得牢又绝不能阻挡声波。",["医用防潮聚合物、含氟或特种聚氨酯涂覆料", "硅胶表面活化处理、薄膜沉积或精密喷涂", "覆盖在声透镜面向皮肤的最外表面"],"医院擦拭消毒越来越勤，声窗耐化防起皮成了探头耐用度的新焦点。能在硅胶上做到高附着、亲肤又不挡声的涂层并不常见。")
    ]},
   usprobe_cable:{parent:"usprobe",name:"线缆与连接器",en:"Cable & Connector Assembly",scale:"示意模型，局部剖开",view:[.55,.3,.8],
    intro:"把探头线缆剖开并将末端连接器拆开，先看线缆内部层层套叠的结构。外护套里面衬着总屏蔽编织层，塞满几十上百根微同轴线束与填充绳。线束穿过护套进入连接器外壳，焊上带多路开关芯片的连接器板，最后由插针阵列和锁紧旋钮接进主机。",
    stats:[],
    parts:[
     part("jacket","外护套","Outer Cable Jacket","1 层","包在整条探头线缆最外侧的柔韧塑料外皮，用来防水、防刮伤并挡住医用消毒液侵蚀。难在既要顺滑柔软不坠手，又得扛得住常年弯折、拖拽和脚轮碾压而不开裂发黏。",["医用改性聚氨酯、热塑性弹性体或硅胶粒料", "精密包覆挤出成型、表面防粘处理与耐化测试", "包裹在整条超声探头线缆最外层"],"外护套既管医生握持拖拉的轻便手感，又管日常擦洗后的寿命。表皮一旦磨破起皮，哪怕内部芯线完好也常要整线返修。"),
     part("braid","总屏蔽编织层","Overall Shield Braid","1 层","罩在整束信号线外围的铜丝编织网管，专门拦住医院周边电子设备发出的电磁杂波，保住微弱回波不失真。难在编织要密实以保屏蔽，又不能太硬，且经得住长期弯折不断丝。",["超细镀锡铜丝、镀银铜合金丝、铝塑复合带", "高速多股精密编织、缠绕收紧与端头压接接地", "套包在微同轴线束与外护套之间"],"总屏蔽网是整条长线的抗干扰防线。为了兼顾高覆盖率和柔软手感，线缆厂常在超细金属丝材质与编织角度上反复调校。"),
     part("coax","微同轴线束","Micro Coaxial Wire Bundle","数十至上百根","藏在线缆里真正传信号的细线束，几十上百根比头发丝还细的独立同轴线绞在一起，各管一路阵元通道。难在极细尺寸下还要低电容低损耗、耐高压脉冲且根根电性能一致。",["超细高强铜合金导体、发泡氟塑料、极细屏蔽丝", "微细拉丝、发泡绝缘挤出、同轴缠绕屏蔽成束", "贯穿整条线缆连接手柄与连接器板"],"微同轴线束是超声线缆里价值最高、制造最难的部分。能把极细耐折导体与薄而低损耗的微发泡绝缘稳定做匀的厂家屈指可数。"),
     part("filler","填充绳","Filler Cords","若干","垫在微同轴线束空隙里的柔软纤维绳，把整束细线撑得圆润紧实，并替脆弱的细铜线分担一部分拉扯力。难在要滑爽耐磨且不吸潮，线缆反复弯曲时既缓冲摩擦又不掉屑。",["高强合成纤维、涤纶丝或滑爽氟塑细绳", "与微同轴线按节距同步成缆绞合、张力控制", "填充在探头线缆内部微同轴线束缝隙间"],"填充绳单价很低，却是决定整条线缆扛不扛折的幕后配角。绞合节距和垫绳位置配不好，线缆用不了多久就会内部暗断。"),
     part("strain","连接器端护套","Connector Strain Relief","1 个","套在线缆进出连接器接口处的锥形软护套，用来缓冲粗重线束下垂和拉拽带来的弯折力，免得根部折成急角。难在要咬紧外皮不打滑，软硬过渡平顺，还能挡住泼溅与消毒液。",["医用热塑性弹性体、耐化硅胶、紧固衬套", "模具包胶注塑成型、与连接器壳体卡接固定", "装在线缆与连接器外壳的进线端"],"主机接口位置通常偏低，线缆整天自然下垂，连接器根部是最容易断线的故障多发区。护套软硬梯度做得好能少修很多次。"),
     part("connector_shell","连接器外壳","Connector Housing","1 套","线缆末端用来插进超声主机的方形硬壳，严密罩住里面的电路板、密集插针和焊点，并方便医生抓握插拔。难在要耐摔耐磨、定位精准不卡槽，内壁还需兼顾电磁屏蔽接地。",["高强耐化医用工程塑料、内壁导电涂层或金属壳", "精密注塑或压铸成型、表面金属化屏蔽与装配", "包裹探头线缆末端的整个连接器模组"],"不同品牌主机的探头接口造型往往各成一家，连接器外壳多需专门开模定制。接口不通用，也让整套探头耗材粘性很强。"),
     part("pcb","连接器板","Connector Circuit Board","1 块","藏在连接器盒里的多层电路板，一头密密麻麻接住所有微同轴细线，一头通向对外插针，并搭载开关和识别芯片。难在板面紧凑却要做好信号匹配与屏蔽，防止微弱回波串音。",["高频多层覆铜板、微细焊盘镀金料、贴片元件", "多层板制造、表面贴片、激光剥线与微细焊接", "装在连接器外壳内部连接线缆与插针"],"把上百根比发丝还细的同轴线剥好皮、逐根精准焊上连接器板，极吃人工熟练度与微焊设备，是线缆组装里最花工夫的一步。"),
     part("pins","插针阵列","Contact Pin Array","上百根","排在连接器端面的一整排细密金属插针，把每一路收发信号、供电和识别信息稳稳送进超声主机。难在插针极密且要扛住长期反复插拔，镀层必须耐磨低阻，歪一根就会出噪点。",["高弹性铜合金线材、厚金电镀液、绝缘塑座", "精密冲压或车削成形、局部厚镀金、植针组装", "固定在连接器板端面并与主机插座对接"],"高密耐插拔插针属于精密机电基础件，长期由专业连接器大厂主导供应。镀金厚度和针脚平整度，直接决定接口用久了稳不稳。"),
     part("latch","锁紧旋钮","Locking Latch Knob","1 个","装在连接器侧面的醒目旋钮，插进主机后拧动它，就能借内部凸轮机构把整排插针省力压紧锁牢。难在要单手拧动顺滑、锁死不松旷，长期频繁旋转还不能磨损卡死或断轴。",["高耐磨工程塑料、不锈钢转轴与偏心凸轮件", "精密注塑与机加工、阻尼润滑装配、寿命测试", "装在连接器外壳侧面联动内部锁紧机构"],"上百根细针硬插极易压歪，靠旋钮先放稳再锁紧，换探头省力又安全。这颗小旋钮的手感和耐久度，很见整机细节水准。"),
     part("mux","多路开关芯片","Multiplexer Chips","几颗","焊在连接器板上的高压切换芯片，像高速道岔一样把多出来的阵元轮流接通主机通道，省下整机硬件开销。难在发射时要扛住高压脉冲，接收时又要极低噪声，还得控制发热量。",["高压模拟集成电路晶圆、微间距芯片封装料", "高压工艺晶圆流片、微封装测试、贴片回流焊", "贴焊在连接器电路板的信号切换通道上"],"多路开关芯片是连接器盒里含金量最高的半导体器件，要同时过高压耐受与超低噪声两道关，全球能稳定量产的芯片厂并不多。")
    ]}
  };
  const ORDER=["usprobe", "usprobe_pzt", "usprobe_ml", "usprobe_cable"];
  const TIMELINE=[];
  const P=(lv,id)=>{const p=LEVELS[lv].parts.find(x=>x.id===id); if(!p) throw new Error('no part '+lv+'/'+id); return p;};
  const add=(id,t,p,d,u,k,sum)=>{SRC[id]={t,p,d,u,k,sum};};
  const F=(lv,id,text,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.facts.push([text,src]);};
  const S=(lv,id,co,region,role,conf,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.sup.push([co,region,role,conf,a]);};
  const ST=(lv,val,label,src)=>{if(!SRC[src])throw new Error('no src '+src); LEVELS[lv].stats.push([val,label,src]);};
  const T=(date,lv,text,src)=>{if(!SRC[src])throw new Error('no src '+src); TIMELINE.push([date,lv,text,src]);};

  add("u1","GE 医疗：Vivid 心血管超声新品","GE HealthCare","2026-08-28","https://www.gehealthcare.com/en-us/about/newsroom/press-releases/ge-healthcare-unveils-the-next-generation-of-the-vivid-cardiovascular-ultrasound-portfolio-enabling-advanced-cardiac-imaging-across-care-settings","官方","Vivid Explorer、Advanced、Focus 三款系统带 cSound 成像。");
  add("u2","GE 医疗：LOGIQ e 便携超声家族","GE HealthCare","2026-08-04","https://www.gehealthcare.com/en/about/newsroom/press-releases/ge-healthcare-expands-the-logiq-e-ultrasound-platform-with-new-logiq-e-family","官方","覆盖多用途影像、肌骨、急诊、重症、麻醉等应用。");
  add("u3","GE 医疗：Voluson Performance 系列","GE HealthCare","2025-09-15","https://www.gehealthcare.com/en-us/about/newsroom/press-releases/ge-healthcare-furthers-its-commitment-to-womens-health-ultrasound-with-the-next-evolution-of-its-ai-enabled-voluson-performance-series","官方","女性健康超声产品线新增系列。");
  add("u4","Axis Imaging News：飞利浦 eV14-2v","Axis Imaging News","2026-09-15","https://axisimagingnews.com/radiology-products/imaging-equipment/ultrasound/philips-receives-fda-clearance-single-transvaginal-ultrasound-transducer-designed-to-reduce-probe-changes","媒体","经阴道换能器获 FDA 510(k) 和 CE。");
  add("u5","三星新闻中心：HERA Z10","Samsung Newsroom","2026-09-07","https://news.samsung.com/global/samsung-medison-expands-womens-health-diagnostic-portfolio-with-launch-of-premium-ultrasound-hera-z10","官方","三星麦迪逊推出高端妇产超声系统。");
  add("u6","三星医疗：R20 超声系统","Samsung Healthcare","2025-11-24","https://usa.samsunghealthcare.com/news-center/press-release/r20-introduction","官方","新一代 R20 带 AI 自动化功能。");
  add("u7","迈瑞医疗：启元妇产超声大模型落地","迈瑞医疗","2026-10-28","https://www.mindray.com/cn/media-center/news/mindray-qi-yuan-obstetrics-and-gynecology-ultrasound-large-model-selected-for-2026-ai-pioneer-practice","官方","围产期超声 AI 质控与智能报告平台获奖。");
  add("u8","飞依诺：ULTIMUS 9E Super","飞依诺","2026-03-19","https://www.vinno.com/news/2034464827575713792.html","官方","URM 超分辨显微成像达 10 微米级精度。");
  add("u9","中国证券报：祥生医疗三季报","中国证券报","2026-10-28","https://www.cs.com.cn/ssgs/01/2026/10/28/detail_2026102810048004.html","媒体","前三季度收入 3.51 亿元，乳腺 AI 超声机器人获检测报告。");
  add("u10","Exo：Exo Iris 上线 AI 应用","Exo","2024-04-23","https://www.exo.inc/article/exo-launches-fda-cleared-ai-on-exo-iris-to-address-heart-failure","官方","五项应用获 FDA 510(k)。");
  add("u11","MDPI Sensors：8×8 二维 PMUT 阵列","Sensors (MDPI)","2023-05-17","https://www.mdpi.com/1424-8220/23/10/4826","媒体","全寻址的二维刚性 PMUT 阵列。");
  add("u12","MDPI Sensors：柔性 PZT 微机械换能器","Sensors (MDPI)","2015-01-23","https://www.mdpi.com/1424-8220/15/2/2538","媒体","基于 PZT 和聚酰亚胺基底。");
  add("u13","MDPI Micromachines：PMUT 综述","Micromachines (MDPI)","2022-08-14","https://www.mdpi.com/2072-666x/13/8/1317","媒体","PMUT 是能收发超声波的 MEMS 器件。");
  add("u14","TransducerWorks 官网","TransducerWorks","2025-08-28","https://transducerworks.com/","官方","定制从可穿戴贴片到 1D 和矩阵阵列的换能器。");
  add("u15","Medical Physics：3D XACT 成像系统","Medical Physics (PMC)","2026-04","https://pmc.ncbi.nlm.nih.gov/articles/PMC13152250/","媒体","配 256 阵元二维矩阵阵列，用 TI AFE5832。");
  add("u16","PMC：活检针集成高频换能器","PubMed Central (PMC)","2024-02","https://pmc.ncbi.nlm.nih.gov/articles/PMC10887013/","媒体","轴向分辨率 30 μm。");
  add("u17","PMC：柔性可穿戴超声阵列","PubMed Central (PMC)","2025-10-29","https://pmc.ncbi.nlm.nih.gov/articles/PMC12756301/","媒体","5×4 柔性阵列用于无创心血管监测。");
  add("u18","PMC：cMUT 综述","PubMed Central (PMC)","2023-06-12","https://pmc.ncbi.nlm.nih.gov/articles/PMC10517396/","媒体","cMUT 是硅基静电驱动的 MEMS 器件。");
  add("u19","Healthcare in Europe：日立 4G CMUT 探头","Healthcare in Europe","2017-08-24","https://healthcare-in-europe.com/en/news/the-multi-tasking-4g-cmut-linear-matrix-probe.html","媒体","一支探头覆盖日常几乎所有应用。");
  add("u20","MDPI Sensors：镍泡沫复合背衬","Sensors (MDPI)","2026-04-24","https://www.mdpi.com/1424-8220/26/9/2630","媒体","5 MHz 衰减 62.6 dB/cm，约为传统三倍。");
  add("u21","MDPI Sensors：柔性电路板匹配层","Sensors (MDPI)","2022-07-25","https://www.mdpi.com/1424-8220/22/15/5557","媒体","多层聚酰亚胺与铜复合结构做匹配层。");
  add("u22","PMC：PDMS 声透镜","PubMed Central (PMC)","2017-05-01","https://pmc.ncbi.nlm.nih.gov/articles/PMC5480511/","媒体","PDMS 基料与固化剂按 10:1 混合。");
  add("u23","MDPI Sensors：质量-弹簧匹配层","Sensors (MDPI)","2026-07-08","https://www.mdpi.com/1424-8220/26/14/4334","媒体","0.25 μm 金 + 2.5 μm Parylene-C。");
  add("u24","Proterial：超声探头线缆组件","Proterial Cable America","2024-08-22","https://usa.proterial.com/new-components-ultrasound/","官方","高分辨率探头需要多达 256 根同轴线。");
  add("u25","PMC：TX7332 发射板","PubMed Central (PMC)","2023-10-06","https://pmc.ncbi.nlm.nih.gov/articles/PMC10664043/","媒体","32 通道三电平脉冲器、收发开关和发射波束合成器。");
  add("u26","Medical Physics：128 通道采集系统","Medical Physics (PMC)","2026-04","https://pmc.ncbi.nlm.nih.gov/articles/PMC13152250/","媒体","内置 TI AFE5832 前置放大。");
  add("u27","MDPI Micromachines：便携 CMUT 采集系统","Micromachines (MDPI)","2026-07-24","https://www.mdpi.com/2072-666x/17/8/882","媒体","用 MAX14808 和 AFE5818。");
  add("u28","Connector Supplier：超声探头线缆与连接器","Connector Supplier","2021-04-13","https://connectorsupplier.com/cable-connectors-for-ultrasound-probe-assemblies/","媒体","要扛住粗暴使用、严苛消毒和反复插拔。");
  add("u29","国家药监局：迈瑞超声光声双模态产品获批","国家药品监督管理局","2024-11-27","https://www.nmpa.gov.cn/directory/web/nmpa/zhuanti/cxylqx/cxylqxlm/20241127152727186.html","官方","国内首个融合超声和光声成像的双模态产品。");
  add("u30","开立医疗：超声支气管镜获证","开立医疗","2026-06-02","https://www.sonoscape.com.cn/media-center/sonoscape-news/193","官方","模块化主机兼容 EUS、EBUS 镜体和体表探头。");
  add("u31","飞利浦：Mini TEE 探头获 FDA 许可","Royal Philips","2024-01-31","https://www.usa.philips.com/about/news-and-insights/press-release/new-philips-mini-tee-ultrasound-transducer-helps-improve-cardiac-care-for-more-patients","官方","新一代经食道超声换能器获 510(k)。");
  add("u32","Exo：胸腔积液与肺实变 AI","Exo","2025-06","https://www.exo.inc/article/exo-launches-the-first-fda-cleared-ultrasound-ai-for-detection-of-pleural","官方","首个获 FDA 510(k) 的同类超声 AI。");
  add("u33","ITN：Clarius OB AI 获 FDA 许可","Imaging Technology News","2024-06-27","https://www.itnonline.com/content/fda-clears-clarius-ob-ai-handheld-ultrasound-prenatal-monitoring","媒体","自动标出胎儿解剖并放置测量卡尺。");
  add("u34","国家发改委：大规模设备更新行动方案","国家发展和改革委员会","2024-04-17","https://www.ndrc.gov.cn/xwdt/ztzl/tddgmsbgxhxfpyjhx/gzdt/202404/t20240417_1365727.html","官方","鼓励医疗机构加快医学影像等装备更新。");
  add("u35","福建卫健委转载：设备更新加力措施","福建省卫生健康委员会","2024-07-26","https://wjw.fujian.gov.cn/xxgk/gzdt/mtbd/202407/t20240726_6489904.htm","官方","统筹 3000 亿元左右超长期特别国债资金。");
  add("u36","国家发改委：2025 年加力扩围设备更新","国家发展和改革委员会","2025-01-08","https://www.ndrc.gov.cn/xwdt/tzgg/202501/t20250108_1395565.html","官方","继续支持医疗等领域设备更新。");
  add("u37","医疗器械创新网：无锡超声集采","医疗器械创新网 (InnoMD)","2025-01-24","https://innomd.com/article/6793603a33e2cb4092cddcdc","媒体","37 台超声预算 5053 万元，整体降幅 45.9%。");
  add("u38","新京报贝壳财经：开立医疗调研","新京报贝壳财经（新浪财经）","2026-11-27","https://finance.sina.com.cn/roll/2026-11-27/doc-inkaenef3239081.shtml","媒体","1-11 月超声、内镜招标金额同比回正。");
  add("u39","GE 医疗：2025 年四季度及全年业绩","GE HealthCare","2026-02-04","https://www.gehealthcare.com/en-us/about/newsroom/press-releases/ge-healthcare-reports-fourth-quarter-and-full-year-2025-financial-results","官方","全年营收 206 亿美元，增长 4.8%。");
  add("u40","飞利浦：美国制造与研发投资","Royal Philips","2025-08-14","https://www.usa.philips.com/a-w/about/news/archive/standard/news/press/2025/philips-announces-plan-for-more-than-usd-150-million-of-new-investment-in-manufacturing-and-r-and-d-in-the-us.html","官方","里兹维尔工厂生产换能器并将扩展业务。");
  add("u41","Vermon：成立 Vermon Group","Vermon Group","2026-07-08","https://www.multivu.com/vermon-group/9408751-en-vermon-launches-vermon-group-accelerating-its-growth-and-expanding-its-offerings","官方","收购 Moduleus，TransducerWorks 美国新厂启用。");
  add("u42","财联社：开立医疗 2025 年报","财联社","2026-04-16","https://www.cls.cn/detail/2346747","媒体","彩超类产品营收 12.37 亿元，同比增长 4.52%。");
  add("u43","HlongMed：迈瑞 2025 年报解读","HlongMed","2026-06-25","https://www.hlongmed.com/en/article-59662-62467.html","媒体","海外收入 176.5 亿元，占 53.03%。");
  add("u44","Acertara：探头维修服务","Acertara Acoustic Laboratories","2025-12-30","https://acertaralabs.com/services/probe-repair/","官方","自称全球最大探头维修机构。");
  ST("usprobe","45.9%","无锡市属医院超声集采整体降幅（媒体）","u37");
  ST("usprobe","12.37 亿元","开立医疗 2025 年彩超类营收（媒体转述年报）","u42");
  ST("usprobe","176.5 亿元","迈瑞 2025 年海外业务收入（媒体转述年报）","u43");
  ST("usprobe","3000 亿元","设备更新超长期特别国债资金（政府文件）","u35");
  ST("usprobe_pzt","30 μm","活检针换能器轴向分辨率（学术论文）","u16");
  ST("usprobe_pzt","256 阵元","3D 系统二维矩阵阵列（学术论文）","u15");
  ST("usprobe_pzt","62.6 dB/cm","镍泡沫复合背衬 5 MHz 衰减（学术论文）","u20");
  ST("usprobe_pzt","8×8","全寻址二维 PMUT 阵列（学术论文）","u11");
  ST("usprobe_ml","10:1","PDMS 基料与固化剂配比（学术论文）","u22");
  ST("usprobe_ml","0.25+2.5 μm","金/Parylene-C 质量-弹簧匹配层（学术论文）","u23");
  ST("usprobe_cable","256 根","高分辨率探头同轴线上限（厂商自述）","u24");
  ST("usprobe_cable","32 通道","TX7332 三电平脉冲器（学术论文）","u25");
  F("usprobe","array","飞利浦 eV14-2v 经阴道换能器获 FDA 510(k) 和 CE；临床上医生常要换探头兼顾穿透深度和空间分辨率。","u4");
  F("usprobe","array","日立称 4G CMUT 线阵矩阵探头一支就能覆盖日常几乎所有应用。","u19");
  F("usprobe","array","迈瑞的超声光声双模态产品在线阵探头基础上同步输出近红外激光，是国内首个此类双模态产品。","u29");
  F("usprobe","array","飞利浦新一代小型化经食道超声（TEE）换能器获 FDA 510(k)。","u31");
  F("usprobe","array","Acertara 用自有 ATLAS 测试设备把探头故障诊断到阵元或部件级，并为多家整机厂做返厂级维修。","u44");
  F("usprobe","pcb","飞依诺 ULTIMUS 9E Super 采用软波束合成平台，前端扫查帧率超过 50000 帧/秒，瞬时数据吞吐 256 Gbps。","u8");
  F("usprobe","cable","开立的模块化超声主机可同时兼容超声内镜、超声支气管镜镜体和体表超声探头。","u30");
  F("usprobe","shell","Exo 称其掌上超声已有心脏、肺、膀胱、髋、甲状腺五项应用获 FDA 510(k)。","u10");
  F("usprobe_pzt","elements","研究中集成在活检针里的高频换能器，测量结节边缘的轴向分辨率达 30 μm。","u16");
  F("usprobe_pzt","elements","PMUT 是能发射和接收超声波的 MEMS 器件。","u13");
  F("usprobe_pzt","elements","有研究做出了全寻址的 8×8 二维刚性 PMUT 阵列。","u11");
  F("usprobe_pzt","elements","CMUT 是基于 MEMS 的超声换能器，属硅基静电驱动器件。","u18");
  F("usprobe_pzt","elements","有研究提出基于 PZT 和聚酰亚胺基底的柔性微机械超声换能器。","u12");
  F("usprobe_pzt","elements","有研究做出柔性 5×4 超声阵列，用于无创心血管监测。","u17");
  F("usprobe_pzt","frame","有研究的 3D 成像系统配备 256 阵元二维矩阵阵列，用来显示穿刺针进针。","u15");
  F("usprobe_pzt","backing","把三维开孔镍泡沫骨架与钨粉/环氧基体复合做背衬，5 MHz 下衰减 62.6 dB/cm，约为传统背衬的三倍。","u20");
  F("usprobe_pzt","elements","TransducerWorks 定制从可穿戴贴片到 1D 和矩阵阵列的换能器，工作频率在 500 kHz 以上。","u14");
  F("usprobe_ml","ml1","声学匹配层是换能器实现最大传输效率的必要部件；有研究用多层聚酰亚胺与铜复合的柔性电路板当匹配层。","u21");
  F("usprobe_ml","ml2","有研究用 0.25 μm 金层加 2.5 μm Parylene-C 层组成质量-弹簧匹配叠层，常规四分之一波长 Parylene-C 层则需 6.0 μm。","u23");
  F("usprobe_ml","lens","有研究的 PDMS 声透镜由硅橡胶基料和固化剂按 10:1 重量比混合。","u22");
  F("usprobe_cable","coax","Proterial 称高分辨率超声探头需要微细线缆和多达 256 根同轴线。","u24");
  F("usprobe_cable","pcb","Proterial 的探头线缆组件分为不带滤波电路的低层组件（LLA）和带滤波电路与外壳的高层组件（HLA）。","u24");
  F("usprobe_cable","connector_shell","超声设备的线缆连接器要在粗暴使用、严苛消毒和反复插拔下保持可靠连接。","u28");
  F("usprobe_cable","mux","TI TX7332 集成 32 通道三电平脉冲器、有源收发开关和发射波束合成器。","u25");
  F("usprobe_cable","mux","有研究的 128 通道采集系统内置 TI AFE5832 前置放大，可做脉冲回波和纯接收。","u26");
  F("usprobe_cable","mux","有研究的便携 CMUT 采集系统采用 MAX14808 和 AFE5818 芯片。","u27");
  S("usprobe","array","GE 医疗","美国","LOGIQ、Vivid、Voluson 系列","A","u2");
  S("usprobe","array","飞利浦","荷兰","换能器与超声系统","B","u4");
  S("usprobe","array","三星麦迪逊","韩国","HERA、R20 系列","A","u5");
  S("usprobe","array","迈瑞医疗","中国","超声与光声双模态","A","u29");
  S("usprobe","array","开立医疗","中国","彩超与超声内镜","B","u42");
  S("usprobe","array","祥生医疗","中国","超声与扫查机器人","B","u9");
  S("usprobe","array","飞依诺","中国","ULTIMUS 系列","A","u8");
  S("usprobe","array","日立","日本","CMUT 探头","B","u19");
  S("usprobe","shell","Exo","美国","掌上超声","A","u10");
  S("usprobe","shell","Clarius","加拿大","无线掌上超声","B","u33");
  S("usprobe","array","Acertara","美国","探头维修与检测","A","u44");
  S("usprobe_pzt","elements","TransducerWorks（Vermon 集团）","美国","定制换能器","A","u14");
  S("usprobe_pzt","elements","Vermon","法国","超声探头与换能器","A","u41");
  S("usprobe_cable","coax","Proterial","日本","超声探头微同轴线缆组件","A","u24");
  S("usprobe_cable","mux","德州仪器","美国","超声发射与模拟前端芯片","B","u25");
  S("usprobe_cable","mux","ADI（Maxim）","美国","高压发射芯片","B","u27");
  T("2017-08","tech","日立 4G CMUT 线阵矩阵探头亮相。","u19");
  T("2024-01","product","飞利浦小型化 TEE 探头获 FDA 510(k)。","u31");
  T("2024-04","policy","国务院印发大规模设备更新行动方案，鼓励医学影像装备更新。","u34");
  T("2024-04","product","Exo 掌上超声上线获 FDA 许可的心脏与肺 AI。","u10");
  T("2024-06","product","Clarius OB AI 胎儿测量获 FDA 许可。","u33");
  T("2024-07","policy","统筹约 3000 亿元超长期特别国债支持设备更新。","u35");
  T("2024-11","product","迈瑞超声光声双模态产品获 NMPA 创新产品注册。","u29");
  T("2025-01","policy","设备更新加力扩围，继续支持医疗领域。","u36");
  T("2025-01","policy","无锡市属医院超声集采中标，整体降幅 45.9%。","u37");
  T("2025-06","product","Exo 上线胸腔积液与肺实变 AI。","u32");
  T("2025-08","ind","飞利浦宣布扩展里兹维尔换能器工厂。","u40");
  T("2025-09","product","GE 医疗推出 Voluson Performance 系列。","u3");
  T("2025-11","product","三星麦迪逊在 RSNA 推出 R20。","u6");
  T("2026-02","ind","GE 医疗 2025 年营收 206 亿美元。","u39");
  T("2026-03","product","飞依诺 ULTIMUS 9E Super 的 URM 成像达 10 微米级。","u8");
  T("2026-04","ind","开立医疗 2025 年彩超营收 12.37 亿元。","u42");
  T("2026-06","product","开立超声支气管镜获 NMPA 注册证。","u30");
  T("2026-07","ind","Vermon 成立 Vermon Group，收购 Moduleus。","u41");
  T("2026-08","product","GE 医疗推出 LOGIQ e 便携家族。","u2");
  T("2026-08","product","GE 医疗推出三款 Vivid 心血管超声。","u1");
  T("2026-09","product","三星麦迪逊推出 HERA Z10。","u5");
  T("2026-09","product","飞利浦 eV14-2v 经阴道换能器获 FDA 510(k) 和 CE。","u4");
  T("2026-10","product","迈瑞启元妇产超声大模型平台获评先锋实践。","u7");
  T("2026-10","product","祥生乳腺 AI 超声机器人获医疗器械检测报告。","u9");
  T("2026-11","ind","开立称 1-11 月超声招标金额同比回正。","u38");
  TOPICS.usprobe={id:"usprobe",name:"超声探头",en:"Ultrasound probe",root:"usprobe",main:{"usprobe": "usprobe_pzt", "usprobe_pzt": "usprobe_ml"},tl:{"product": "整机与探头", "tech": "技术", "policy": "政策与采购", "ind": "产业"},tlTitle:"从压电陶瓷到芯片探头",tlSpan:"2017 年 – 2026 年 11 月",SRC,LEVELS,ORDER,TIMELINE};
})();
