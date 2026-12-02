/* 课题：TAVR 经导管主动脉瓣。骨架在前，事实与供应商在后用 F()/S()/ST()/T() 逐条填入，每条引文都由程序回原文核对过。 */
(function(){
  const SRC={};
  const part=(id,name,en,qty,blurb,chain,take,drill)=>({id,name,en,qty,blurb,facts:[],chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup:[],rep:[],take,drill});
  const LEVELS={
   tavr:{name:"经导管主动脉瓣置换",en:"Transcatheter Aortic Valve Replacement",scale:"示意模型，通用造型，未按真实尺寸",view:[.55,.3,.8],
    intro:"这一层把心脏左侧腔室、主动脉弓和下肢血管一并剖开，展示不开胸换瓣的完整路径。从下方股动脉入口往上走，输送导管沿着导丝绕过主动脉弓，把折叠好的新瓣膜送到瓣环处撑开。旁边的猪尾导管与临时起搏电极负责配合定位与节律控制。",
    stats:[],
    parts:[
     part("aorta","主动脉","Aorta","1 段","人体最大的主干动脉，从心脏出发向上弯成一道大弓，再通向全身。它相当于导管通往心脏的高速公路，难在每个人血管弯曲角度和粗细差别很大，管壁老化后还容易发硬变脆。",["人体原生大血管组织，非工业制成品", "工程端靠影像重建与硅胶仿体复现", "导管过弓通道与器械弯曲测试场景"],"主动脉弓的弯曲半径，直接定了输送导管柔顺性的门槛。能不能顺畅过弓又不刮伤管壁，是各家输送系统比拼的重点。"),
     part("ventricle","左心室","Left Ventricle","1 个","心脏把血液泵向全身的主力腔室，出口正对着主动脉瓣。每一次搏动都会产生很强的血流冲击，器械探进这里既要保持稳定，又不能顶伤持续跳动的厚实心室壁。",["人体原生心肌腔室，非工业制成品", "实验室靠脉动流台与硅胶心腔模拟", "导丝末端支撑空间与血流压差验证"],"左心室的高压脉冲环境，决定了人工瓣膜必须扛住长年累月的反复冲刷，体外脉动流测试台就是专门复现这里的工况。"),
     part("annulus","主动脉瓣环","Aortic Annulus","1 圈","左心室与主动脉交界处的一圈致密纤维环，相当于安放新瓣膜的门框。难点在于它不是规整的正圆，往往偏椭圆，还会随着心跳微微伸缩，尺寸量不准就容易漏血或卡不牢。",["人体纤维环带结构，非工业制成品", "术前借三维影像重建测算周长面积", "人工瓣膜锚定基座与规格选型依据"],"瓣环尺寸因人而异，迫使厂家必须铺开全系列型号规格，也直接催生了术前影像自动测算和瓣膜贴合仿真软件市场。"),
     part("native_leaflets","原生瓣叶","Native Leaflets","3 片","人体自带的三片单向阀门，负责让血液只出不回流。经导管换瓣不会把它们切掉，而是直接用新瓣膜把它们挤向四周贴壁。难在增厚变硬后形态各异，贴壁时还要避开冠脉开口。",["人体原生瓣膜组织，非工业制成品", "研发端用硅胶瓣叶仿体模拟挤压态", "新瓣膜外侧挤压贴壁与通道边界"],"保留原生瓣叶是免开胸的前提，但也给新瓣膜留出了位置与冠脉遮挡的难题，推动新一代支架持续优化网孔与高度设计。"),
     part("calcium","钙化结节","Calcification Nodules","若干","长在原生瓣叶和瓣环上的硬质沉积块，像水管里越积越厚的水垢，把瓣口卡得越来越窄。难在它们既硬又不规则，新支架撑开时容易被顶歪，还可能在缝隙处留下渗漏通道。",["人体瓣叶沉积矿化，非工业制成品", "工程端以硬质树脂块在仿体中复刻", "支架径向支撑与外裙边封堵测试项"],"硬钙化块既是支架卡紧的天然支点，也是瓣周渗漏的主要诱因，围绕复杂钙化优化支架支撑力与裙边密封，已是研发焦点。"),
     part("valve","经导管瓣膜","Transcatheter Heart Valve","1 套","整套器械里最终留在体内的核心植入物，把金属网格支架和三片生物瓣叶缝在一起。它平时折叠得很细以便穿进血管，到位后再撑开替原瓣膜干活，难在既要极耐压折又要经久耐用。",["镍钛或钴铬管材、动物心包、高分子织物", "激光切割支架、生物组织处理、手工缝制", "压握装入输送系统后植于主动脉瓣环"],"这是整套耗材里价值量最高的部分，集齐了医用金属加工、生物材料改性和精密手工缝合三道高门槛，下一层拆开细看。","tavr_valve"),
     part("delivery","输送导管","Delivery Catheter","1 套","把压缩成细条的新瓣膜从腿部血管一路送到心脏、再精准放开的专用运载工具。难在管身又细又长，既要顺着曲折血管转弯不打折，又要把尾端手柄的微小动作准确传到头端。",["医用高分子管材、编织金属丝、手柄塑料件", "多段变刚度挤出编织、热熔焊接、总装调试", "经股动脉鞘进入血管完成瓣膜递送"],"瓣膜好不好放、能不能中途回收重调，很大程度取决于输送导管。它是整套器械里最考验精密挤出与机械传动的一环。","tavr_delivery"),
     part("guidewire","导丝","Guidewire","1 根","先探进心脏铺好路的细金属丝，末端在左心室里盘成一圈防顶穿，后面的导管和瓣膜都顺着它滑上去。难在主干必须足够硬挺能撑起轨道，而最前端又要柔软圆滑不伤心室。",["超弹性不锈钢或镍钛芯丝、亲水润滑涂层", "多段渐细研磨、头端预塑形缠绕、表面涂覆", "经血管穿入左心室作为导管输送轨道"],"导丝看着不起眼，却直接决定整条轨道稳不稳。渐变刚度研磨和预塑形头端工艺成熟度高，是介入耗材里的经典隐形细分。"),
     part("pigtail","猪尾导管","Pigtail Catheter","1 根","另一根伸到主动脉根部的细软管，头端卷成小猪尾巴状并带一圈侧孔，用来往根部喷造影剂显影和标出瓣环基准面。难在高压喷射时管头要稳住不乱甩，也不能刺伤血管壁。",["医用聚氨酯或尼龙管材、显影金属粉、接头", "挤出成型、编织加固、热定型卷曲与打侧孔", "经辅助动脉通路送至主动脉根部作定位参考"],"属于成熟通用的介入常规耗材，单价不高但几乎每台手术都离不开，靠规模化生产、耐压一致性和显影清晰度取胜。"),
     part("sheath","股动脉鞘","Femoral Introducer Sheath","1 根","先插在腿部血管入口处的短粗保护套管，相当于给后面的导管搭一座进出门洞，尾端装有止血阀防止血液外涌。难在管壁要做得很薄以缩小外径，同时又不能被粗导管撑裂。",["高分子薄壁管、硅胶止血阀、亲水润滑涂层", "超薄挤出或可扩张褶皱成型、止血阀精密装配", "置入股动脉入口作为主器械进出保护通道"],"把鞘管外径越做越细、甚至做成遇导管才临时撑开的可扩张结构，是降低血管入口损伤、扩大适用人群的重要工程方向。"),
     part("femoral","股动脉段","Femoral Artery Segment","1 段","大腿根部表浅而粗直的主干动脉，是经导管换瓣最常用的器械入口。难点在于不同人的股动脉内径、弯曲和硬化程度差异很大，管径一偏细，整套输送器械就很难顺畅通过。",["人体下肢主干血管，非工业制成品", "工程端按不同内径做硅胶管通过测试", "股动脉鞘置入入口与主输送通道起点"],"股动脉的自然口径，像一把标尺倒逼着整个瓣膜和输送系统不断瘦身，更细的外径几乎是每一代新品升级的硬指标。"),
     part("pacing_wire","临时起搏电极","Temporary Pacing Lead","1 根","从静脉送进右心室的细绝缘导线，体外连着起搏器。放瓣膜瞬间发出高频电脉冲让心脏短暂快跳，把血流冲击降下来，防新瓣膜被血冲跑。难在电极接触要稳、绝不能顶破心肌。",["贵金属电极环、多股合金导线、医用绝缘外皮", "细丝绞合、电极微点焊、高分子绝缘挤出包覆", "一端置入右心室，另一端接入床旁临时起搏器"],"这根细导线把体内耗材与体外整间杂交手术室连到了一起，点开它可以继续拆看床旁影像、超声和起搏等全套术中设备。","tavr_lab")
    ]},
   tavr_valve:{name:"经导管主动脉瓣膜",en:"Transcatheter Aortic Valve",scale:"示意模型，瓣膜放大拆开",view:[.55,.3,.8],
    intro:"这一层把植入体内的经导管瓣膜彻底拆开。最外圈是带菱形网孔的金属支架，上下分出流入端、流出端和三根瓣叶交界柱，内侧用细线密密缝着三片心包瓣叶。支架底部还裹着内外两层防漏裙边，外加几颗显影标记，方便术中看清位置。",
    stats:[],
    parts:[
     part("frame","金属支架","Metallic Stent Frame","1 个","撑起整枚人工瓣膜的金属骨架，主要有镍钛合金自膨胀和钴铬合金球囊扩张两类。它既要被压得极细塞进导管，到位后又要稳稳撑开抗住血流，难在疲劳寿命和径向支撑力极难兼顾。",["医用级镍钛或钴铬合金薄壁无缝管", "精密激光切割、热定型处理、电解抛光", "人工瓣膜总装骨架，缝接瓣叶与裙边"],"高纯净医用合金管材供应高度集中，再加上微米级激光切割和热处理定型，决定了支架良品率和长期抗断裂表现。"),
     part("frame_cells","支架网孔","Frame Cells","数十个","支架圆筒上一个个菱形镂空单元，压缩时网孔拉长变窄，撑开时恢复成规整格子。难在网孔大小要两头权衡：太密会挡住以后通往冠脉的导管，太稀又容易撑不住硬钙化块。",["与支架同源的医用合金无缝管材", "飞秒激光精密镂切、去毛刺与表面抛光", "构成支架本体网格并预留冠脉通路窗口"],"网孔的几何构型是各大瓣膜厂的专利重镇，既要绕开既有构型保护，又要兼顾压缩外径、力学均匀性和冠脉再进入空间。"),
     part("inflow","流入端","Inflow End","1 圈","支架最下面朝向左心室的一圈底边，负责卡在主动脉瓣环里固定整枚瓣膜。难在撑开力度要拿捏极准：太松会移位或漏血，太猛又可能压迫旁边的传导束导致心跳变慢。",["支架一体成型的医用合金管段", "变宽度杆径切割、定型热处理与倒角抛光", "位于瓣膜底部，负责与瓣环锚定及缝接裙边"],"流入端杆径和弧度的细微调整，直接牵动锚定牢度与心脏传导阻滞风险之间的平衡，是有限元力学仿真的高频验证区。"),
     part("outflow","流出端","Outflow End","1 圈","支架最上方朝向主动脉的一圈顶边，用来维持上部圆筒稳定，同时常带有与输送系统挂钩的连接耳。难在释放瞬间挂钩必须干脆脱开，顶部边缘还得圆滑，不能磨伤主动脉壁。",["支架一体成型的合金管材与挂耳结构", "精密激光切出连接耳、边缘倒圆与抛光", "瓣膜顶端，对接输送系统固定座实现释放"],"流出端挂耳与输送系统的解脱配合，直接关系到瓣膜能否中途收回重放，是自膨胀路线产品迭代最快的机械接口之一。"),
     part("commissure_posts","瓣叶交界柱","Commissure Posts","3 根","支架上均匀分布的三根竖向加强立柱，三片瓣叶两两交汇的角就牢牢固定在这里，相当于雨伞的三根主撑骨。难在每次瓣叶关闭时冲击力都往这三点集中，最容易磨断缝线或撕裂瓣叶。",["支架一体合金柱体、医用高分子缓冲垫片", "激光切出缝合槽孔、倒圆抛光与包布减磨", "支架中上部，承接三片心包瓣叶交界缝合"],"交界柱是整枚瓣膜应力最集中的地方，能不能通过超长周期加速疲劳测试，往往先看这三根柱子的防磨损细节。"),
     part("leaflets","心包瓣叶","Pericardial Leaflets","3 片","装在支架里面的三片弧形软薄片，用经过化学处理的牛心包或猪心包裁出来，负责跟着心跳开合挡住血液倒流。难在既要薄软顺畅、又要扛住长年累月反复弯折并且尽量少钙化。",["可溯源封闭牧场牛心包或猪心包、交联药剂", "去细胞清洗、抗钙化化学改性、测厚激光裁切", "精密手工缝合于金属支架内侧及交界柱"],"心包抗钙化处理与干瓣保存工艺，是决定人工瓣膜能用多久的胜负手，也是行业往高分子合成瓣叶探索的根本动因。"),
     part("skirt_inner","内裙边","Inner Sealing Skirt","1 圈","缝在支架下半段内侧的一圈薄织物，像给金属网格里层贴了一道挡水帘，防止高压血液从瓣叶根部与支架网孔之间的空隙窜漏。难在布料必须极薄且致密，否则会让压缩外径变粗。",["医用植入级聚酯纤维纱线、膨体聚四氟乙烯膜", "超细旦精密针织或机织、热定型与激光裁边", "缝合于金属支架流入端内壁并与瓣叶底边衔接"],"植入级超薄医用纺织布料虽然克重极轻，但对生物相容性、孔隙率和抗撕裂要求极高，高端织物多由少数特种纺企供应。"),
     part("skirt_outer","外裙边","Outer Sealing Skirt","1 圈","包在支架底部外侧一圈带褶皱的蓬松织物，像贴在门缝边的密封胶条，撑开后主动填满支架与不规则钙化块之间的缝隙，减少瓣周漏。难在既要能填缝，装进导管时又要压得够扁。",["植入级聚酯纤维、医用高分子泡棉或薄心包", "立体褶皱织造、热塑成型与抗脱散激光封边", "缝合包裹于支架流入端外壁紧贴原生瓣环"],"加装外裙边曾是经导管瓣膜从早期走向成熟的关键一步，如今如何在零增粗的前提下把密封裙边做厚做柔，仍是升级重点。"),
     part("sutures","缝线","Sutures","数百针","把柔软的心包瓣叶和内外裙边一针针固定到金属支架上的医用细线，靠成百上千个微小线结把软硬两种材料连成一体。难在每针松紧必须高度均匀，线头还得藏好不能划伤瓣叶。",["植入级超高分子量聚乙烯或聚酯微细长丝", "多股微细编织、硅油减摩涂层、显微微距手缝", "贯通金属支架、心包瓣叶与内外密封裙边"],"目前人工瓣膜依然高度依赖熟练技工在显微镜下纯手工缝制，这让产能扩张和人工成本成了全行业共同面临的制造瓶颈。"),
     part("markers","不透射线标记","Radiopaque Markers","数颗","嵌在支架特定点位上的微小贵金属点，在X光透视屏幕里格外亮，用来帮术者判断瓣膜放得深不深、三片瓣叶有没有和冠脉对齐。难在体积极小却必须镶嵌牢固，绝不能脱落进血流。",["高密度钽、金或铂铱合金微粒与线材", "精密微冲压成型、铆接嵌装或激光微焊", "镶嵌于瓣膜支架关键定位孔与交界位"],"几颗小米粒大小的显影点不占什么物料成本，却关系到瓣膜能否精准对准冠脉开口，是临床好用与否的细节加分项。")
    ]},
   tavr_delivery:{parent:"tavr",name:"输送系统",en:"Delivery System",scale:"示意模型，输送系统拆开",view:[.55,.3,.8],
    intro:"这一层把运送瓣膜的整套输送系统拆开平放。右端是带旋钮与冲洗口的手柄，中间由外鞘管、内管和导丝腔层层相套，左端则按自膨或球扩路线配着装载胶囊、头锥或扩张球囊。下方的压握器与装载工具负责把瓣膜提前压细装管。",
    stats:[],
    parts:[
     part("handle","操作手柄","Delivery Handle","1 个","握在术者手里的控制中枢，拧动旋钮或推动滑块，就能牵引拉丝调弯、缓慢后撤胶囊或收回重放。难在内部齿轮丝杠空间紧凑，必须手感顺滑、不打滑，还要能单手稳住发力。",["医用工程塑料壳体、精密金属丝杠与弹簧", "精密注塑成型、微型齿轮传动组装与拉力校准", "位于输送系统尾端，驱动各层管体精准动作"],"手柄是整套器械人机交互最直观的部分，有没有电动助力、能不能平滑调弯和回收，直接影响术者的上手门槛。"),
     part("flush_port","冲洗口","Flush Port","1 至 3 个","接在手柄侧边带三通阀的短管接口，进血管前用生理盐水从这里反复冲洗各层管腔，把藏在缝隙里的空气排干净。难在密封圈既要防高压漏水、漏气，又不能增加内管滑动阻力。",["医用聚碳酸酯鲁尔接头、硅胶密封圈、软管", "精密注塑、紫外胶粘接装配与气密耐压测试", "装于手柄及多层管腔交汇处负责排气注液"],"冲洗口是典型的标准小件，成本极低但绝不能出纰漏，气泡排不净或接头渗漏都会在注册检验里直接一票否决。"),
     part("shaft","外鞘管","Outer Shaft","1 根","输送导管最外层的长管身，通常由顺滑内衬、金属编织网和外层高分子复合而成，靠它把推送力和扭力传到心脏。难在整根管子要前软后硬平滑过渡，过急弯时既不打折也不变扁。",["聚四氟乙烯内衬、不锈钢扁丝、尼龙弹性体", "多层精密挤出、高速编织绕簧、分段热熔回流", "连接手柄与头端胶囊构成输送导管主干"],"多层复合导管是高值介入器械的通用底座，壁厚越薄、调弯段衔接越顺滑，越考验上游精密管材挤出与编织代工能力。"),
     part("inner_shaft","内管","Inner Shaft","1 根","套在外鞘管里面的细管，前端装着固定瓣膜挂耳的支座并连着最前面的头锥。释放瓣膜时外鞘往回抽，全靠它顶住瓣膜不跟着乱跑。难在受压时不能像面条一样弯曲，还要低摩擦滑动。",["激光切槽不锈钢海波管、医用高模量高分子", "海波管螺旋切槽加工、表面覆膜与固定座焊接", "穿置于外鞘管内侧，轴向支撑瓣膜与头锥"],"激光螺旋切槽海波管把金属的抗压缩和软管的弯曲能力合二为一，是高端介入内管提升抗打折性能的常用工程方案。"),
     part("capsule","装载胶囊","Valve Capsule","1 个","输送导管最前端一段略粗的保护套筒，专门把压细的自膨胀瓣膜紧紧罩住，不让它在路上提前弹开。难在管壁必须薄如蝉翼以减小外径，同时又要扛住金属支架向外猛撑的巨大张力。",["高强度聚酰亚胺薄管、金属编织网、润滑内衬", "超薄复合编织加固、端口平滑倒圆、显影环装配", "接于外鞘管最前端，收容并保护压握态瓣膜"],"胶囊一旦在收瓣时被支架边缘刮花或撑出喇叭口，就无法安全回收，薄壁抗扩张复合材料是输送系统里很见功力的部件。"),
     part("nose_cone","头锥","Nose Cone","1 个","装在输送系统最前端的圆滑尖头，像子弹头一样在前面开路，带着粗导管穿过狭窄钙化的原生瓣口，同时把胶囊前端严密盖住。难在硬度要恰到好处，太硬会戳伤组织，太软又顶不开窄口。",["医用软质聚氨酯弹性体、硫酸钡显影填料", "精密微注塑成型、与内管热熔过渡焊接", "装于输送系统最远端，引路跨瓣并封合胶囊口"],"头锥与胶囊口交界处绝不能留台阶，否则跨瓣时容易勾挂钙化块，看似不起眼的注塑件其实很吃模具与热熔工艺精度。"),
     part("balloon","扩张球囊","Expansion Balloon","1 个","球囊扩张式瓣膜所用的纺锤形耐压气囊，未充液时折得很扁并套着压缩瓣膜，到位后打入高压液体迅速鼓起，把金属支架一次撑到位。难在极薄囊壁要扛住高压，还得防钙化尖刺扎破。",["高强度医用尼龙或聚酯管坯、显影环", "双向拉伸吹塑成型、激光焊接、多瓣折叠定型", "焊装于球扩输送导管前端，承载并撑开瓣膜"],"大口径高压半顺应性球囊的吹塑壁厚均匀度和抗穿刺强度，直接决定了球扩路线的安全底线，工艺门槛不亚于冠脉球囊。"),
     part("wire_lumen","导丝腔","Guidewire Lumen","1 条","贯穿输送系统正中心的一条极细通道，让整套导管能够像串珠一样套在导丝上顺畅滑进心脏。难在内壁必须极其光滑耐磨，在长距离反复弯曲状态下也不能把导丝卡死。",["低摩擦高密度聚乙烯或聚四氟乙烯细管", "超薄精密挤出、芯轴支撑定径与防瘪复合成型", "居于输送导管最中心，供超硬导丝全程穿行"],"导丝腔直径虽小，却占着整套导管最核心的同轴位置，微米级内径公差和低摩擦内衬直接左右术中的推送手感。"),
     part("loading_tool","装载工具","Valve Loading Tool","1 套","一套带锥形漏斗的手术台辅助小器具，用来把冰水里变软的自膨胀瓣膜一边收细一边滑进输送胶囊，并把挂耳精准卡进支座。难在内壁弧度必须极顺滑，装入过程不能蹭伤娇嫩瓣叶。",["医用级聚甲醛或聚碳酸酯工程塑料粒料", "高光洁度精密注塑、分体卡扣配模与灭菌包装", "术中台旁使用，将瓣膜装入输送系统胶囊"],"把台旁装瓣的繁琐步骤做傻瓜化、甚至过渡到出厂预装，是眼下瓣膜厂缩短备台时间、减少人为失误的新竞争点。"),
     part("crimper","压握器","Valve Crimper","1 台","像相机光圈一样由一圈楔形压块拼成的台面装置，搬动手柄时所有压块同步向心收拢，把球囊扩张式瓣膜均匀压紧在球囊上。难在四周受力必须绝对一致，绝不能把支架压偏或夹坏瓣叶。",["高刚性医用工程塑料、耐磨滑块与金属轴销", "多片楔块高精度注塑配磨、光圈联动机构装配", "术中台旁使用，将瓣膜同心压握至扩张球囊"],"压握器的同心精度决定了瓣膜压缩后会不会留下暗伤，作为随瓣膜配套的一次性专用附件，已和主产品深度绑定。")
    ]},
   tavr_lab:{parent:"tavr",name:"杂交手术室术中设备",en:"Hybrid Operating Room Equipment",scale:"示意模型，杂交手术室设备",view:[.55,.3,.8],
    intro:"这一层把支撑不开胸换瓣的整间杂交手术室搬到台前。中央是可全向移动的手术床，周围环绕着由射线管和平板探测器组成的C形臂，空中吊着多屏影像墙。床旁摆着经食道超声、高压注射器、临时起搏器和防护铅帘，后方还有负责三维重建的CT机架。",
    stats:[],
    parts:[
     part("c_arm","C形臂主机","C-Arm Angiography Gantry","1 套","把射线管和探测器连在一起的大弧形机械臂，能围着手术床多角度旋转，实时给胸腔内的血管和器械拍动态透视。难在悬臂既重又要转得快、停得稳，还要与手术床防碰撞联动。",["高强度铸铝弧臂、伺服电机、精密减速器", "多轴机架精加工、防碰撞控制与等中心标定", "落地或吊顶安装于杂交手术室核心床位"],"高端血管造影C形臂单台投入高昂，过去长期由少数跨国影像大厂主导，近几年国产整机正加速切入杂交手术室。"),
     part("xray_tube","X射线管","X-Ray Tube","1 只","装在C形臂下端产生X射线的核心光源，靠高压电把电子打向高速旋转的金属靶盘发出射线。难在长时间连续透视发热极大，靶盘既要高速静音旋转，又必须把热量迅速散出去。",["钨铼合金靶盘、液态金属轴承、陶瓷绝缘壳", "超高真空封接、高速动平衡、油冷散热总成", "装配于C形臂下端并配接高压发生器"],"医用大热容量球管属于高耗损的关键部件，液态金属轴承与真空封接工艺极难攻克，也是影像设备售后维护的大头。"),
     part("detector","平板探测器","Flat-Panel Detector","1 块","位于C形臂上端承接X射线的方形感应板，相当于大型医用数码相机的底片，先把射线转成光信号，再转成高清实时画面。难在既要把射线剂量压得很低，又要让细微导丝清晰不拖影。",["碘化铯闪烁晶体、非晶硅阵列、读出芯片", "柱状晶体真空蒸镀、半导体面板封装与校正", "装配于C形臂上端并回传实时透视影像"],"动态平板探测器是把辐射降下来、把画质提上去的关键件，背后拼的是闪烁体蒸镀工艺和低噪声实时读出芯片。"),
     part("table","介入手术床","Angiography Table","1 张","专门配给C形臂使用的悬臂式碳纤维长床，床板既能上下左右微调倾斜，又能让X射线几乎无遮挡穿透。难在长悬臂挑出去载重后不能明显下垂晃动，还要丝滑配合机械臂走位。",["航空级碳纤维板材、液压驱动缸、定位传感器", "碳纤维夹芯热压罐成型、多向锁止底座总装", "固定于杂交手术室中央并与C形臂联动"],"介入床看似大铁块配块板子，实则碳纤维透射线均匀度和多自由度联动控制都很讲究，往往随大型造影系统成套采购。"),
     part("monitors","吊塔显示屏组","Boom Display Monitors","1 组","挂在手术床一侧多关节悬臂上的医用大屏组合，把实时透视、超声画面、心电血压和三维导航图同屏铺开。难在强无影灯照射下不能反光发灰，画面灰阶层次和刷新延迟必须控制极严。",["高亮度医用液晶面板、防眩玻璃、多路视频板", "灰阶亮度逐台校准、无风扇密闭封装、吊臂集成", "悬吊于手术床旁，集中呈现多源影像与监护"],"多模态大屏正从单纯拼接小屏幕走向超大一体屏加智能融合显示，把术前影像与术中透视叠在一起看已成主流趋势。"),
     part("echo","经食道超声主机","Transesophageal Echo System","1 台","推在手术床旁的彩超主机，探头顺着食道贴近心脏背面扫查，能实时看清软组织瓣叶的开合形态和有没有渗漏血流，正好补足X光看不清软组织的短板。难在微型探头要做到实时三维成像。",["压电单晶超声阵元、微型波束芯片、柔性探管", "高密度面阵探头封装、实时三维声学算法调试", "部署于手术床旁，提供瓣叶形态与血流评估"],"实时三维经食道心脏彩超是高端超声里的皇冠细分，尤其是把成千上万个微阵元塞进纤细探头的工艺，行业集中度极高。"),
     part("injector","高压注射器","Power Contrast Injector","1 台","立在手术床旁的自动推液装置，通过猪尾导管在瞬间把造影剂稳稳打进主动脉根部，让血管轮廓在X光下立刻显形。难在必须精准控压防超压爆管，还要带灵敏的气泡侦测与加温功能。",["步进伺服电机、压力与气泡传感器、耐压针筒", "精密推注机构装配、超压限流标定、电控调试", "设于手术床旁并经高压管路连接猪尾导管"],"高压注射器是典型的设备带耗材生意，主机装机后会长期带动专用高压针筒与连接管复购，属于现金流稳定的成熟赛道。"),
     part("pacemaker","临时起搏器","Temporary Pacemaker","1 台","放在手术台边的巴掌大控制盒，顺着电极导线往心脏发送精准节律电脉冲，放瓣膜瞬间借高频起搏稳住血流，必要时也负责兜底维持心跳。难在电路必须绝对抗干扰、断电不丢脉冲。",["低功耗微控制器、恒流脉冲电路、医用连接座", "高可靠电路贴装、电磁兼容屏蔽、防误触装配", "置放于手术床旁并连接体内临时起搏电极"],"体外临时起搏器技术本身已经高度成熟，但因为直接牵涉心脏节律安全，市场更认长期零故障口碑与可靠的售后响应。"),
     part("ct_gantry","CT机架","CT Scanner Gantry","1 台","位于手术室后方或术前评估区的环形大圆筒，内部射线管和探测器绕着身体高速旋转扫描，拼出心脏瓣环、钙化和血管的三维全图。难在高速旋转下要抓拍跳动心脏的清晰无糊图像。",["高速磁悬浮滑环、高热容球管、宽体探测器", "大孔径机架精密装配、高速动平衡、三维重建", "设于杂交室滑轨或影像科，输出术前规划图"],"没有高时间分辨率CT做三维量化测算，现代经导管换瓣就很难精准选瓣，这台大机架实际上决定了整套流程的精度上限。"),
     part("apron","防护铅帘","Radiation Shielding Curtain","1 排","垂挂在手术床侧边的一排柔性防辐射挡板，里面包着含铅或无铅重金属橡胶层，专门挡住从床底散射出来的杂散X射线。难在既要屏蔽够强，又要柔软耐折、不怕消毒液天天擦洗。",["铅粉或钨铋稀土微粉、合成橡胶、抗菌面料", "高填充压延成片、高频热合包边与快拆挂件装配", "挂装于介入手术床侧轨，阻隔散射辐射"],"传统铅橡胶笨重且有环保顾虑，用钨、铋等无铅复合材料把防护帘和铅衣做得更轻薄耐用，是辐射防护细分的新方向。")
    ]}
  };
  const ORDER=["tavr", "tavr_valve", "tavr_delivery", "tavr_lab"];
  const TIMELINE=[];
  const P=(lv,id)=>{const p=LEVELS[lv].parts.find(x=>x.id===id); if(!p) throw new Error('no part '+lv+'/'+id); return p;};
  const add=(id,t,p,d,u,k,sum)=>{SRC[id]={t,p,d,u,k,sum};};
  const F=(lv,id,text,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.facts.push([text,src]);};
  const S=(lv,id,co,region,role,conf,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.sup.push([co,region,role,conf,a]);};
  const ST=(lv,val,label,src)=>{if(!SRC[src])throw new Error('no src '+src); LEVELS[lv].stats.push([val,label,src]);};
  const T=(date,lv,text,src)=>{if(!SRC[src])throw new Error('no src '+src); TIMELINE.push([date,lv,text,src]);};

  add("t1","美敦力：Evolut FX+ 获 FDA 批准","Medtronic","2024-03-27","https://news.medtronic.com/2024-03-27-Medtronic-announces-FDA-approval-of-newest-generation-Evolut-TAVR-system-for-treatment-of-symptomatic-severe-aortic-stenosis","官方","冠脉通路窗口更大。");
  add("t2","雅培：Navitor 获 FDA 批准","Abbott","2023-01-17","https://abbott.mediaroom.com/2023-01-17-Abbott-Receives-FDA-Approval-for-Navitor-TM-,-a-Next-Generation-TAVI-System-Designed-to-Treat-Aortic-Stenosis","官方","新一代 TAVI 系统。");
  add("t3","JenaValve：Trilogy 获 CE","JenaValve Technology","2021-05-25","https://jenavalve.com/jenavalve-receives-ce-mark/","官方","可治疗主动脉瓣反流和狭窄。");
  add("t4","苏州工业园区：TaurusTrio 获批","苏州工业园区科技创新委员会","2025-12-16","https://www.sipac.gov.cn/kjhxxhj/gzdt/202512/ad27215449f54688bb508ef602979118.shtml","官方","国内首款反流专用经股 TAVR。");
  add("t5","爱德华 2024 年第四季度业绩","Edwards Lifesciences","2025-02-11","https://www.edwards.com/cr/newsroom/news/2025-02-11-edwards-lifesciences-reports-fourth-quarter-result-b2e53d5","官方","TAVR 全年销售额 41 亿美元。");
  add("t6","波士顿科学：ACURATE Prime 获 CE","Boston Scientific","2024-08-27","https://news.bostonscientific.com/2024-08-27-Boston-Scientific-Obtains-CE-Mark-for-ACURATE-Prime-TM-Aortic-Valve-System","官方","自膨、瓣上设计。");
  add("t7","启明医疗：VenusA-Valve 八年随访","启明医疗","2023-07-03","https://www.venusmedtech.com/index.php/content-824","官方","累计植入超 15000 例。");
  add("t8","沛嘉医疗 2026 年中期业绩","沛嘉医疗","2026-08-24","https://www.peijiamedical.com/list_9/1191.html","官方","首次实现税前盈利。");
  add("t9","苏州工业园区：沛嘉医疗 2025 年半年报","苏州工业园区高端制造与国际贸易区","2025-08-26","https://www.sipac.gov.cn/szgyyqgdzzygjmyq/mtjj/202508/2ef0d07f05db4229980da4271f7b77bb.shtml","官方","TAVR 收入 1.62 亿元。");
  add("t10","搜狐：VitaFlow Liberty 获批","搜狐网","2021-09-02","https://www.sohu.com/a/487345288_121124569","媒体","中国首个电动可回收 TAVI。");
  add("t11","微创：VitaFlow Liberty Flex 获 NMPA 批准","MicroPort","2025-01-07","https://microport.com/news/vitaflow-liberty-flex-transcatheter-aortic-valve-implantation-system-receives-market-approval-from-nmpa","官方","第三代 TAVI 产品。");
  add("t12","新华网：启明医疗经营与研发","新华网","2025-03-13","http://www.news.cn/digital/20250313/56f78bc3c550441089422d0d121fa7f3/c.html","媒体","Venus-PowerX 完成首例入组。");
  add("t13","爱德华：SAPIEN 3 Ultra RESILIA 欧洲上市","Edwards Lifesciences","2024-05-08","https://www.edwards.com/gb/newsroom/news/2024-05-08-edwards-launches-the-sapien-3-ultra-resilia-valve-","官方","抗钙化牛心包组织。");
  add("t14","美敦力：FX+ 冠脉通路窗口","Medtronic","2024-03-27","https://news.medtronic.com/2024-03-27-Medtronic-announces-FDA-approval-of-newest-generation-Evolut-TAVR-system-for-treatment-of-symptomatic-severe-aortic-stenosis","官方","菱形支架窗口大 4 倍。");
  add("t15","波士顿科学：ACURATE Prime 设计","Boston Scientific","2024-08-27","https://news.bostonscientific.com/2024-08-27-Boston-Scientific-Obtains-CE-Mark-for-ACURATE-Prime-TM-Aortic-Valve-System","官方","支架受力更均衡。");
  add("t16","学术论文：TAVR 耐久性与新平台","Journal of Clinical Medicine (PMC)","2024-01-10","https://pmc.ncbi.nlm.nih.gov/articles/PMC10817053/","媒体","RESILIA 抗钙化、可干燥储存。");
  add("t17","学术论文：结构性瓣膜退化","Journal of Clinical Medicine (PMC)","2024-01-10","https://pmc.ncbi.nlm.nih.gov/articles/PMC10817053/","媒体","钙沉积影响生物瓣耐久性。");
  add("t18","爱德华：COMMENCE 七年结果","Edwards Lifesciences","2023-05-07","https://www.edwards.com/about-us/resilia-newsroom/commence","官方","免于 SVD 99.3%。");
  add("t19","启明医疗：Venus Vitae 首例人体植入","启明医疗","2022-11-24","https://www.venusmedtech.com/index.php/content-674","官方","球扩干瓣。");
  add("t20","搜狐：VitaFlow Liberty 结构","搜狐网","2021-09-02","https://www.sohu.com/a/487345288_121124569","媒体","内外双层裙边、混合密度支架。");
  add("t21","学术论文：新一代经导管瓣膜","Journal of Clinical Medicine (PMC)","2024-01-10","https://pmc.ncbi.nlm.nih.gov/articles/PMC10817053/","媒体","DurAVR 仿生瓣、MyVal 九个尺寸。");
  add("t22","微创：Flex 输送系统","MicroPort","2025-01-07","https://microport.com/news/vitaflow-liberty-flex-transcatheter-aortic-valve-implantation-system-receives-market-approval-from-nmpa","官方","同轴调弯、电动可回收。");
  add("t23","苏州工业园区：TaurusTrio 设计","苏州工业园区科技创新委员会","2025-12-16","https://www.sipac.gov.cn/kjhxxhj/gzdt/202512/ad27215449f54688bb508ef602979118.shtml","官方","270° 调弯、三个定位键。");
  add("t24","学术论文：TAVR 入路与鞘管","Journal of Clinical Medicine (PMC)","2025-02-28","https://pmc.ncbi.nlm.nih.gov/articles/PMC11900295/","媒体","14F 等效鞘外径 6.0 mm。");
  add("t25","学术论文：Navitor 与 Portico 对比","Heart International (PMC)","2024-04-09","https://pmc.ncbi.nlm.nih.gov/articles/PMC11239129/","媒体","外层密封裙边、更柔顺输送系统。");
  add("t26","学术论文：钙化髂股动脉入路","JSCAI (PMC)","2022-01-30","https://pmc.ncbi.nlm.nih.gov/articles/PMC11308079/","媒体","eSheath 需在钙化血管内扩张。");
  add("t27","ACC：PARTNER 3 七年结果","American College of Cardiology","2025-10-24","https://www.acc.org/latest-in-cardiology/articles/2025/10/24/16/56/mon-222pm-partner3-tct-2025","媒体","低风险患者 TAVR 与外科相近。");
  add("t28","ACC：PARTNER 3 瓣膜失效率","American College of Cardiology","2025-10-24","https://www.acc.org/latest-in-cardiology/articles/2025/10/24/16/56/mon-222pm-partner3-tct-2025","媒体","6.9% 对 7.3%。");
  add("t29","美敦力：Evolut 低风险试验五年数据","Medtronic","2025-03-30","https://news.medtronic.com/2025-03-30-Medtronic-Evolut-TM-TAVR-system-shows-durable-clinical-outcomes-and-outstanding-valve-performance-at-five-years-in-low-risk-aortic-stenosis-patients","官方","死亡或致残性卒中数值更低。");
  add("t30","美敦力：SMART 试验两年数据","Medtronic","2025-03-09","https://news.medtronic.com/2025-03-09-SMART-Trial-two-year-data-continues-to-demonstrate-superior-valve-performance-for-Evolut-TAVR-TM-system-in-small-annulus-patients","官方","生物瓣功能障碍更少。");
  add("t31","ACC：真实世界低风险 TAVR 结果","American College of Cardiology","2025-04-15","https://www.acc.org/latest-in-cardiology/journal-scans/2025/04/15/13/34/real-world-tavr-outcomes-in-low-risk-patients-from-the-sts-acc-tvt-registry","媒体","30 天新起搏器 8.4%。");
  add("t32","学术论文：CT 测量瓣环与选型","The International Journal of Cardiovascular Imaging (PMC)","2018-06-16","https://pmc.ncbi.nlm.nih.gov/articles/PMC6208923/","媒体","瓣环短径、周长、面积。");
  add("t33","学术论文：TAVI 后起搏器植入","Journal of the American Heart Association (PMC)","2025-05-15","https://pmc.ncbi.nlm.nih.gov/articles/PMC12184600/","媒体","高度房室传导阻滞常见。");
  add("t34","ACC：TVT 注册 30 天死亡率","American College of Cardiology","2024-10-29","https://www.acc.org/latest-in-cardiology/articles/2024/10/29/20/46/sts-acc-tvt-registry-insights-reveal-modest-increase-in-risk-adjusted-mortality-post-tavr","媒体","2.4% 到 2.2%。");
  add("t35","苏州工业园区：TaurusTrio 临床结果","苏州工业园区科技创新委员会","2025-12-16","https://www.sipac.gov.cn/kjhxxhj/gzdt/202512/ad27215449f54688bb508ef602979118.shtml","官方","技术成功率 99.1%。");
  add("t36","启明医疗：VenusA-Valve 长期疗效","启明医疗","2023-07-03","https://www.venusmedtech.com/index.php/content-824","官方","约 80% 无或微量反流。");
  add("t37","美敦力：Evolut 获 Redo-TAVR 适应症","Medtronic","2025-08-28","https://news.medtronic.com/2025-08-28-Medtronic-Evolut-TAVR-systems-receive-FDA-approval-for-expanded-Redo-TAVR-indication","官方","FDA 扩展适应症。");
  add("t38","ACC：FDA 批准低风险适应症","American College of Cardiology","2019-08-19","https://www.acc.org/Membership/Sections-and-Councils/Interventional-Section/Section-Updates/2019/08/19/08/16/FDA-Expands-TAVR-Indication-to-Low-Risk-Patients","媒体","全球首个监管机构。");
  add("t39","爱德华：SAPIEN 3 Ultra RESILIA 获 CE","Edwards Lifesciences","2024-05-08","https://www.edwards.com/gb/newsroom/news/2024-05-08-edwards-launches-the-sapien-3-ultra-resilia-valve-","官方","原生钙化性主动脉瓣狭窄。");
  add("t40","ACC：CMS 更新 TAVR 覆盖决定","American College of Cardiology","2026-09-15","https://www.acc.org/latest-in-cardiology/articles/2026/09/15/18/42/cms-finalizes-updated-tavr-national-coverage-determination","媒体","取消附证据覆盖要求。");
  add("t41","ACC：CMS 取消双术者要求","American College of Cardiology","2026-09-15","https://www.acc.org/latest-in-cardiology/articles/2026/09/15/18/42/cms-finalizes-updated-tavr-national-coverage-determination","媒体","心脏团队要求更灵活。");
  add("t42","摩熵医药：甘肃牵头心脏瓣膜集采","摩熵医药","2025-11-03","https://www.pharnexcloud.com/zixun/sx_108587","媒体","省际联盟。");
  add("t43","摩熵医药：广州 TAVR 试点集采","摩熵医药","2025-11-03","https://www.pharnexcloud.com/zixun/sx_108587","媒体","6 家企业中选。");
  add("t44","新浪财经：TAVR 集采与价格","新浪财经","2026-11-19","https://finance.sina.com.cn/roll/2026-11-19/doc-inizhmki0936762.shtml","媒体","均价 15.27 万元。");
  add("t45","新浪财经：中国 TAVR 手术量","新浪财经","2026-11-19","https://finance.sina.com.cn/roll/2026-11-19/doc-inizhmki0936762.shtml","媒体","2025 年 18636 例。");
  add("t46","新浪财经：中国 TAVR 份额","新浪财经","2026-11-19","https://finance.sina.com.cn/roll/2026-11-19/doc-inizhmki0936762.shtml","媒体","心通、沛嘉、启明三强。");
  add("t47","克利夫兰诊所：TAVR 手术量与结果","Cleveland Clinic","2025-01-22","https://consultqd.clevelandclinic.org/how-and-why-volumes-matter-in-aortic-valve-replacement","媒体","美国 838 个中心。");
  add("t48","爱尔兰政府：爱德华利默里克工厂","Government of Ireland","2018-10-04","https://www.gov.ie/en/department-of-enterprise-tourism-and-employment/press-releases/edwards-life-sciences-announces-national-technology-park-castletroy-limerick-as-the-permanent-site-of-its-news-operations-facility-to-support-its-global-supply-network/","官方","生产输送系统部件。");
  add("t49","CINDE：爱德华哥斯达黎加扩产","CINDE","2017-11-02","https://www.cinde.org/en/essential-news/edwards-lifesciences-announces-expansion-plans-in-costa-rica","官方","全流程制造心脏瓣膜。");
  add("t50","苏州工业园区：沛嘉 TAVR 覆盖","苏州工业园区高端制造与国际贸易区","2025-08-26","https://www.sipac.gov.cn/szgyyqgdzzygjmyq/mtjj/202508/2ef0d07f05db4229980da4271f7b77bb.shtml","官方","超 720 家医疗机构。");
  ST("tavr","18636 例","2025 年中国 TAVR 手术量（媒体）","t45");
  ST("tavr","41 亿美元","爱德华 2024 年 TAVR 全球销售额（公司公告）","t5");
  ST("tavr","约 22%","心通 2025 年中国植入量份额（媒体）","t46");
  ST("tavr","15.27 万元","甘肃联盟集采 TAVR 均价（媒体）","t44");
  ST("tavr_valve","99.3%","RESILIA 七年免于结构性退化（公司公告）","t18");
  ST("tavr_valve","4 倍","Evolut FX+ 冠脉通路窗口较前代（公司公告）","t14");
  ST("tavr_delivery","270°","TaurusTrio 输送系统调弯角度（政府网站）","t23");
  ST("tavr_delivery","6.0 mm","“14F 等效”鞘外径（学术论文）","t24");
  ST("tavr_lab","8.4%","低风险患者 30 天新起搏器（学术论文）","t31");
  ST("tavr_lab","2.2%","TVT 注册 TAVR 30 天死亡率（学术论文）","t34");
  F("tavr","valve","美国 FDA 2024 年 3 月批准美敦力 Evolut FX+ TAVR 系统，用于症状性重度主动脉瓣狭窄。","t1");
  F("tavr","valve","雅培新一代 TAVI 系统 Navitor 2023 年 1 月获 FDA 批准，用于重度主动脉瓣狭窄。","t2");
  F("tavr","valve","波士顿科学 2024 年 8 月宣布 ACURATE Prime 主动脉瓣系统获 CE 认证。","t6");
  F("tavr","valve","爱德华 2024 年第四季度 TAVR 销售额 10.4 亿美元，同比增长 6%；全年 TAVR 全球销售额 41 亿美元，增长 6%。","t5");
  F("tavr","valve","2019 年 8 月 FDA 把 Sapien 3、Sapien 3 Ultra、CoreValve Evolut R 和 Evolut PRO 的适应症扩展到低手术风险的重度主动脉瓣狭窄患者，是全球首个这样做的监管机构。","t38");
  F("tavr","valve","PARTNER 3 七年结果：低风险重度症状性主动脉瓣狭窄患者中，TAVR 与外科手术的死亡、卒中或再住院发生率相近。","t27");
  F("tavr","valve","PARTNER 3 七年时生物瓣失效比例 TAVR 组 6.9%、外科组 7.3%。","t28");
  F("tavr","valve","美敦力 Evolut 低风险试验五年数据：与外科相比，全因死亡或致残性卒中发生率数值上更低。","t29");
  F("tavr","valve","2025 年 8 月美敦力 Evolut TAVR 系统获 FDA 批准扩展 Redo-TAVR 适应症。","t37");
  F("tavr","valve","2026 年 9 月 CMS 更新 TAVR 全国覆盖决定，症状性重度主动脉瓣狭窄的 TAVR 不再要求“附证据覆盖”（CED）。","t40");
  F("tavr","valve","据行业媒体统计，2025 年中国完成 TAVR 18636 例、累计 73389 例，渗透率约 1%–2%，欧美已超 65%。","t45");
  F("tavr","valve","按 2025 年植入量，心通约 22%、沛嘉 21%、启明 19%（媒体口径）。","t46");
  F("tavr","valve","2024 年 6 月广州 7 家三甲医院对经导管人工主动脉瓣膜置换系统开展小规模试点集采，爱德华、美敦力与沛嘉、心通、启明、杰成中选；此前 TAVR 瓣膜均价在 20 万元以上。","t43");
  F("tavr","valve","2025 年 10 月 31 日甘肃医保局发布通知，计划牵头开展心脏瓣膜省际联盟集采。","t42");
  F("tavr","valve","甘肃联盟 2026 年 1 月挂网：11 家企业 18 张注册证，均价约 15.27 万元（含输送系统），降幅 50%–60%，随后至少 8 省跟进；集采后患者自付约 2 万元。","t44");
  F("tavr","valve","截至 2023 年 7 月，启明医疗称 VenusA-Valve 累计植入超 15000 例，覆盖全国 400 多家医院和诊疗中心。","t7");
  F("tavr","valve","2025 年上半年沛嘉医疗 TAVR 相关产品收入 1.62 亿元，同比增长 24%，经导管瓣膜业务首次实现商业化盈利 2909 万元。","t9");
  F("tavr","valve","沛嘉医疗的 TAVR 产品累计覆盖超 720 家医疗机构，2025 年上半年终端植入量同比增长 18.8%。","t50");
  F("tavr","valve","沛嘉医疗 2026 年上半年总收入 4.25 亿元，同比增长 20.1%，集团首次实现税前盈利，TAVR 植入量同比增长 36.5%。","t8");
  F("tavr","calcium","爱德华 SAPIEN 3 Ultra RESILIA 获 CE 认证，用于各手术风险等级的原生钙化性主动脉瓣狭窄患者。","t39");
  F("tavr","annulus","厂商建议用 CT 测得的瓣环短径、周长和面积来选择人工瓣尺寸，不同测量值可能得出不同尺寸。","t32");
  F("tavr","native_leaflets","JenaValve 的 Trilogy 系统 2021 年 5 月获 CE 认证，可同时治疗主动脉瓣反流和狭窄。","t3");
  F("tavr","native_leaflets","沛嘉 TaurusTrio 2025 年 12 月获国家药监局批准，是国内首款经股入路主动脉瓣反流专用介入器械。","t4");
  F("tavr","native_leaflets","TaurusTrio 的三个一体式定位键可捕获并夹持原生瓣叶，解决单纯反流患者的器械锚定难题。","t23");
  F("tavr","ventricle","TaurusTrio 国内注册临床一年结果：技术成功率 99.1%，30 天全因死亡率为 0，1 年全因死亡率 2.6%。","t35");
  F("tavr","ventricle","VenusA-Valve 八年随访：约 80% 受试者主动脉瓣无反流或仅微量反流；研究于 2012 年 9 月至 2015 年 2 月纳入 101 例重度狭窄患者。","t36");
  F("tavr","sheath","爱德华 Sapien 的四个尺寸中，较小的三个需要“14F 等效”（外径 6.0 mm）鞘，最大号需要“16F 等效”鞘。","t24");
  F("tavr","femoral","经股 TAVR 中，可扩张 eSheath 仍需在钙化、狭窄的髂股动脉内扩张，才能让压握后的球扩瓣通过。","t26");
  F("tavr","pacing_wire","高度房室传导阻滞需植入永久起搏器，是 TAVI 后的常见并发症。","t33");
  F("tavr","delivery","2021 年 8 月心通医疗 VitaFlow Liberty 获国家药监局批准，是中国首个获批的电动可回收经导管主动脉瓣系统。","t10");
  F("tavr_valve","frame","波士顿科学 ACURATE Prime 为自膨式、瓣上设计，强化支架使受力均衡，与病变原生瓣贴合更稳；新增一个尺寸覆盖更大解剖。","t15");
  F("tavr_valve","frame","心通 VitaFlow Liberty 采用内外双层裙边和混合密度支架，瓣叶继续用牛心包。","t20");
  F("tavr_valve","frame","Meril 的 MyVal 与 MyVal Octacor 有 9 个尺寸，间隔 1.5 mm，覆盖 20–32 mm。","t21");
  F("tavr_valve","frame","爱德华在哥斯达黎加新建工厂，预计可从头到尾完成心脏瓣膜器械制造。","t49");
  F("tavr_valve","frame_cells","Evolut FX+ 改用菱形支架，冠脉通路窗口比前代大 4 倍，便于术后冠脉介入。","t14");
  F("tavr_valve","leaflets","RESILIA 是经抗钙化处理的牛心包组织，SAPIEN 3 Ultra RESILIA 是唯一采用该组织的经导管主动脉瓣。","t13");
  F("tavr_valve","leaflets","RESILIA 组织通过稳定封闭游离醛基来防止钙结合，同时允许干燥储存。","t16");
  F("tavr_valve","leaflets","钙沉积可导致生物瓣结构性瓣膜退化（SVD），影响长期耐久性。","t17");
  F("tavr_valve","leaflets","RESILIA 组织在 COMMENCE 主动脉瓣试验中七年免于 SVD 99.3%、免于再手术 97.2%。","t18");
  F("tavr_valve","leaflets","Anteris 的 DurAVR 是首款仿生经导管瓣膜，处于早期可行性研究。","t21");
  F("tavr_valve","leaflets","启明医疗新一代球扩干瓣 Venus Vitae 2022 年在阿根廷完成三例肺动脉瓣位首例人体植入。","t19");
  F("tavr_valve","leaflets","SMART 试验两年数据显示 Evolut 的生物瓣功能障碍（BVD）显著更少。","t30");
  F("tavr_valve","skirt_inner","VitaFlow Liberty 采用内外双层裙边。","t20");
  F("tavr_valve","skirt_outer","雅培 Navitor 相比第一代 Portico 增加外层防护密封裙边，主要针对瓣周漏。","t25");
  F("tavr_valve","inflow","TaurusTrio 瓣膜流入端有微外展密封环，贴合主动脉瓣根部，降低对 oversize 的依赖。","t23");
  F("tavr_valve","commissure_posts","TaurusTrio 的一体式定位键更易实现与原生瓣膜的交界对齐。","t23");
  F("tavr_delivery","handle","心通 VitaFlow Liberty Flex 称是全球唯一同轴调弯的自膨式 TAVI 输送系统，也是首个可回收电动 TAVI 输送系统。","t22");
  F("tavr_delivery","handle","VitaFlow Liberty Flex 2025 年获国家药监局批准（注册证号 20243032595），是心通第三代 TAVI 产品。","t11");
  F("tavr_delivery","shaft","TaurusTrio 输送系统可 270° 调弯，带来同轴性提升和 360° 全向可控。","t23");
  F("tavr_delivery","shaft","雅培 Navitor 相比 Portico 的另一改进是更柔顺的输送系统。","t25");
  F("tavr_delivery","shaft","爱德华 2018 年选定爱尔兰利默里克建新厂，生产经导管心脏瓣膜的输送系统部件，面积约 15700 平方米，计划 2021 年建成。","t48");
  F("tavr_delivery","capsule","启明全释放全回收干瓣系统 Venus-PowerX 2024 年 12 月在华西医院完成注册临床全球首例入组。","t12");
  F("tavr_delivery","balloon","爱德华 Commander 输送系统用于输送 Sapien 球扩瓣。","t24");
  F("tavr_delivery","loading_tool","RESILIA 组织允许干燥储存。","t16");
  F("tavr_lab","ct_gantry","一项研究对 50 例 TAVI 候选者做心电门控 CT 血管造影，在 R–R 间期 20% 时相测量主动脉根部。","t32");
  F("tavr_lab","pacemaker","真实世界中被医疗团队判为低风险的患者，30 天死亡 0.8%、卒中 1.5%、新植入起搏器 8.4%。","t31");
  F("tavr_lab","pacemaker","高度房室传导阻滞需永久起搏器是 TAVI 后常见并发症。","t33");
  F("tavr_lab","table","STS/ACC TVT 注册：2019 年 1 月至 2022 年 3 月 210495 例 TAVR，30 天死亡率 2.4% 与 2.2%，无显著变化。","t34");
  F("tavr_lab","table","TVT 注册数据显示美国 838 个中心完成商业 TAVR 100501 例。","t47");
  F("tavr_lab","monitors","CMS 取消长期存在的双术者要求，由心脏团队决定一名还是两名术者；评估可异步进行，但需介入心内科和心外科医生共同参与。","t41");
  F("tavr_lab","echo","VenusA-Valve 长期随访中，超声显示的瓣膜峰值流速、平均跨瓣压差和左室射血分数术后显著改善并保持稳定。","t36");
  S("tavr","valve","爱德华生命科学","美国","SAPIEN 球扩瓣","A","t5");
  S("tavr","valve","美敦力","爱尔兰","Evolut 自膨瓣","A","t1");
  S("tavr","valve","雅培","美国","Navitor 瓣","A","t2");
  S("tavr","valve","波士顿科学","美国","ACURATE 瓣","A","t6");
  S("tavr","native_leaflets","JenaValve","美国","Trilogy，反流和狭窄","A","t3");
  S("tavr","native_leaflets","沛嘉医疗","中国苏州","TaurusTrio 等","A","t4");
  S("tavr","valve","启明医疗","中国杭州","VenusA-Valve 等","A","t7");
  S("tavr","delivery","心通医疗（微创）","中国上海","VitaFlow 系列","A","t11");
  S("tavr","valve","杰成医疗","中国苏州","广州试点集采中选","B","t43");
  S("tavr_valve","leaflets","Anteris","澳大利亚","DurAVR 仿生瓣","B","t21");
  S("tavr_valve","frame","Meril","印度","MyVal 球扩瓣","B","t21");
  S("tavr_valve","leaflets","爱德华生命科学","美国","RESILIA 组织","A","t13");
  S("tavr_valve","frame","爱德华生命科学","哥斯达黎加","瓣膜制造工厂","A","t49");
  S("tavr_valve","skirt_outer","雅培","美国","Navitor 外层裙边","B","t25");
  S("tavr_delivery","shaft","爱德华生命科学","爱尔兰利默里克","输送系统部件工厂","A","t48");
  S("tavr_delivery","handle","心通医疗（微创）","中国上海","电动可回收输送系统","A","t22");
  T("2017-11","ind","爱德华宣布在哥斯达黎加建心脏瓣膜新工厂。","t49");
  T("2018-10","ind","爱德华选定爱尔兰利默里克建输送系统部件工厂。","t48");
  T("2019-08","reg","FDA 把 TAVR 适应症扩展到低手术风险患者。","t38");
  T("2021-05","product","JenaValve Trilogy 获 CE，可治疗主动脉瓣反流。","t3");
  T("2021-08","product","心通 VitaFlow Liberty 获批，中国首个电动可回收 TAVI。","t10");
  T("2022-11","tech","启明 Venus Vitae 球扩干瓣完成首例人体植入。","t19");
  T("2023-01","product","雅培 Navitor 获 FDA 批准。","t2");
  T("2023-05","tech","RESILIA 组织公布 COMMENCE 七年结果。","t18");
  T("2023-07","tech","VenusA-Valve 公布八年随访结果。","t36");
  T("2024-03","product","美敦力 Evolut FX+ 获 FDA 批准。","t1");
  T("2024-05","product","SAPIEN 3 Ultra RESILIA 在欧洲上市。","t13");
  T("2024-06","reg","广州开展 TAVR 首次带量试点集采。","t44");
  T("2024-08","product","波士顿科学 ACURATE Prime 获 CE。","t6");
  T("2024-12","tech","启明 Venus-PowerX 完成注册临床首例入组。","t12");
  T("2025-01","product","心通 VitaFlow Liberty Flex 获国家药监局批准。","t11");
  T("2025-02","ind","爱德华公布 2024 年 TAVR 销售额 41 亿美元。","t5");
  T("2025-03","tech","Evolut 低风险试验公布五年数据。","t29");
  T("2025-08","reg","Evolut 获 FDA 扩展 Redo-TAVR 适应症。","t37");
  T("2025-10","tech","PARTNER 3 公布七年结果。","t27");
  T("2025-10","reg","甘肃医保局牵头心脏瓣膜省际联盟集采。","t42");
  T("2025-12","product","沛嘉 TaurusTrio 获批，国内首款反流专用经股 TAVR。","t4");
  T("2026-01","reg","甘肃联盟集采挂网，均价约 15.27 万元。","t44");
  T("2026-08","ind","沛嘉医疗首次实现税前盈利。","t8");
  T("2026-09","reg","CMS 更新 TAVR 覆盖决定，取消附证据覆盖要求。","t40");
  TOPICS.tavr={id:"tavr",name:"TAVR 经导管主动脉瓣",en:"Transcatheter aortic valve",root:"tavr",main:{"tavr": "tavr_valve"},tl:{"product": "产品与获批", "tech": "技术", "reg": "监管与支付", "ind": "产业"},tlTitle:"从高风险专属到低风险与集采",tlSpan:"2017 年 – 2026 年 9 月",SRC,LEVELS,ORDER,TIMELINE};
})();
