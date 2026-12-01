/* 课题：预充式注射笔。骨架在前，事实与供应商在后用 F()/S()/ST()/T() 逐条填入，每条引文都由程序回原文核对过。 */
(function(){
  const SRC={};
  const part=(id,name,en,qty,blurb,chain,take,drill)=>({id,name,en,qty,blurb,facts:[],chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup:[],rep:[],take,drill});
  const LEVELS={
   pen:{name:"预充式自动注射笔",en:"Prefilled Autoinjector Pen",scale:"示意模型，通用造型，未按真实尺寸",view:[.55,.3,.8],
    intro:"把这支笔顺着中轴拆开，前半段是护住针头的笔帽和滑套，中间装着密封药液的卡式瓶，后半段藏着弹簧、推杆与锁止机构。平时弹簧憋着劲，触发后才把药液稳稳推出。别看它像一支粗圆珠笔，里面全是精密配合，既要拿起来顺手，又要保证长期存放不失效、用完能自动收针。",
    stats:[],
    parts:[
     part("cap","笔帽","Protective Cap","1 个","套在笔头防撞防灰，内壁还藏着小卡爪。拔帽时能顺手带掉里面的针头护盖，不用手指去碰针尖。难在拔帽力度要拿捏准，太松容易运输脱落，太紧力气小的人拔不动。",["医用级塑料粒子、防滑色母与内置金属卡簧", "精密多腔注塑成型、内置抓爪压装与拔力检测", "自动注射笔前端组件与整笔最终合盖装配"],"笔帽看似不起眼，却是用户第一下接触的部件。能否单手顺畅拔开又不误伤针尖，直接决定整支笔的上手体验。"),
     part("needle","注射针","Injection Needle","1 支","药液离开笔身的最后通道，前端是斜切极细不锈钢针管，后面连着塑料针座。既要管壁够薄让高黏度药液好通过，又要针尖够锋利少拉扯皮肤，磨削和涂硅都很考验手艺。",["医用不锈钢微细管材、塑料针座与医用硅油", "多面磨削开刃、电抛光去毛刺、涂硅与胶接", "卡式瓶前端接口或预装式笔头针组件装配"],"细针是典型的小件大工艺。针尖磨得更利、管壁做得更薄，就能让高黏度药液更好推出，工艺差距全藏在极细管壁和刃口里。"),
     part("shield","针头护套","Needle Shield","1 个","包在针头外面的半透明滑套，平时遮住针尖，压紧时缩回露针，抬起后再弹出来锁死防扎手。难在滑动要一路顺滑不卡顿，弹回后必须稳稳卡牢，绝不能再缩回去。",["半透明医用工程塑料、低摩擦助剂与小弹簧", "薄壁精密注塑、导轨面抛光与防倒退卡扣检验", "自动注射笔前壳体滑槽与针端保护模块装配"],"用完自动锁针已成行业标配。护套把针尖藏在视线之外，既降低误刺风险，也大幅减少了普通人自行操作时的紧张感。"),
     part("body","笔身外壳","Pen Housing","1 套","把所有零件兜在一起的上下两段塑料壳，外面带防滑握持纹，里面布满定位筋和卡槽。难在薄壁件不能翘曲变形，跌落时要护住里面的玻璃瓶，卡扣拼合还要严丝合缝。",["医用级工程塑料粒子、色母粒与表面纹理钢模", "高精密多腔注塑成型、冷却定型与视觉尺寸全检", "自动注射笔整机总装线的前后壳体合拢工位"],"外壳看着像普通塑料件，其实充当整支笔的骨架。内部零件全靠壳体上的筋位找准基准，模具精度直接关系整笔良率。"),
     part("window","观察窗","Viewing Window","1 个","嵌在笔身侧面的透明长条视窗，用来看清里面药液的状态，以及推完后活塞有没有走到头。难在透光要高不能发雾，边缘与外壳贴合要牢，不能进灰或松动。",["高透光医用透明树脂粒子与镜面抛光注塑模具", "洁净室高光注塑成型、超声焊接或卡扣嵌入", "注射笔外壳视窗位组装与药液外观检查工位"],"对没有专业背景的使用者来说，观察窗是建立信任的关键设计。药推完没有、液体有没有异常，一眼看清比说明书更有用。"),
     part("cartridge","卡式瓶","Drug Cartridge","1 支","笔里真正装药的玻璃小筒，一头封着橡胶垫片和铝盖，另一头塞着能滑动的橡胶活塞。它直接和药液长期贴身共处，既不能和药起反应，又要在高压推药时扛住不爆裂。",["中性硼硅玻璃管、覆膜胶塞、铝盖与药液原液", "洁净室洗烘灭菌、无菌灌装、压塞与轧盖灯检", "注射笔中间瓶仓装配与最终成品包装产线"],"卡式瓶连着药厂和器械厂两端。换一种瓶子或胶塞往往要重新做整套相容性验证，供应链一旦定型，客户黏性极高。","pencart"),
     part("plunger_rod","推杆","Plunger Rod","1 根","顶在卡式瓶胶塞后面的细长塑料杆，外面带着限位凸台或齿纹。触发后由它把弹簧推力笔直传给胶塞。难在细长杆受压不能弯曲打滑，走完行程还要精准停在设定位置。",["高刚性低摩擦医用工程塑料与耐磨改性助剂", "精密直身注塑、齿形与凸台尺寸测量、直线度检测", "驱动弹簧内孔套装与自动注射笔后端动力装配"],"随着高浓度生物药越来越黏稠，推药所需力量明显变大。推杆的刚性和表面顺滑度正成为决定注射稳不稳的关键细节。"),
     part("drive_spring","驱动弹簧","Drive Spring","1 根","套在推杆外面的压缩金属弹簧，整支笔的动力全靠它提前压紧存起来。难在被压住存放很久以后弹性不能明显衰减，释放时推力还要均匀，太猛容易震裂玻璃瓶，太弱推不完药。",["高强度不锈钢弹簧钢丝或琴钢丝与防锈清洗剂", "数控精密卷簧、去应力热处理、端面磨平与弹力分选", "注射笔动力组件预压装配与后壳体锁止工位"],"弹簧单价低，但出事就是整批失效。大剂量和高黏度药液兴起后，如何在细笔身里塞进更稳的弹簧，是动力端的主要看点。","penspring"),
     part("dose","剂量机构","Dose Mechanism","1 套","由带刻线的旋钮和螺纹套筒组成。转旋钮就能带动推杆前进对应距离，精确控制每次推出多少药液。难在齿轮和螺纹间隙要极小，反复旋动后刻度和推量依然准。",["低收缩医用工程塑料、激光打标料与精密齿轮模具", "多螺纹精密注塑、刻度模内成型或激光刻线与扭矩测试", "注射笔尾部旋钮仓组装与整笔剂量精度校准"],"这组零件浓缩了注射笔最精密的机械设计。既要防错位又要保证每格刻度手感清晰，是区分普通笔和高端笔的分水岭。"),
     part("trigger","触发按钮","Trigger Button","1 个","装在笔尾的按压按钮，连着内部的释放卡爪。平时稳稳锁住蓄力的弹簧，按下到指定行程才脱扣放行。难在按压力度要恰到好处，既防止放包里误触，又不能让手劲小的人按不动。",["医用工程塑料、防滑表面纹理钢模与弹性卡扣料", "精密注塑成型、卡爪脱扣面修整与触发力曲线测试", "注射笔尾端释放模块与后壳体总成装配"],"按一下就启动的背后是严格的人因工程。让手部力量偏弱的人群也能一次稳稳按下去，往往比把结构做复杂更见功力。"),
     part("lock_sleeve","锁止套筒","Locking Sleeve","1 个","套在内部机构外圈的环形滑套，筒壁上开着导向卡槽。只有前段护套压到位后，它才转开或让位，允许触发机构动作。难在卡槽边角要顺滑耐磨，确保任何跌落震动都不会自己解锁。",["高耐磨自润滑医用塑料粒子与多滑块抽芯模具", "复杂侧抽芯精密注塑、飞边清理与配合间隙检验", "自动注射笔内部联动机构与防误触安全组件装配"],"自动笔最怕的故障就是还没贴近皮肤就自己弹出药液。锁止套筒把几道安全条件串成机械互锁，靠纯结构守住防误触底线。"),
     part("clicker","到位提示件","End-of-Dose Clicker","1 个","装在行程末端的弹片环。推杆快走到头时拨动弹片，弹回敲击外壳发出清脆的咔嗒声，提示推药完成。难在声音要响亮清脆，而且必须精准踩在药液推完的那一刻。",["高回弹金属弹片料或韧性工程塑料与冲压模具", "精密冲压成型或注塑成型、弹力标定与声学抽检", "注射笔尾端提示工位与推杆行程终点联动装配"],"纯机械发声比加电子蜂鸣器便宜又可靠，不怕电池没电。听声辨进度已成为自动注射笔通用的交互语言，细节极其讲究。")
    ]},
   pencart:{name:"笔用卡式瓶",en:"Pen Cartridge",scale:"示意模型，沿轴线拆开",view:[.55,.3,.8],
    intro:"把注射笔里的卡式瓶取出来拆开，主体是一截透明玻璃管，内壁抹着极薄的硅油，里面装着药液。瓶尾塞着带环棱的胶塞当活塞，瓶口则用双层垫片和铝盖压紧，外面再接针座和标签。它既是装药的容器，也是推药的微型气缸，干净与密封缺一不可。",
    stats:[],
    parts:[
     part("barrel","玻璃管身","Glass Barrel","1 根","装药的透明玻璃圆管，肩部收口，通常用性质稳定的中性硼硅玻璃烧制。难在管内径要全程均匀，内壁不能析出杂质或掉玻璃屑，还要扛住弹簧推药时的压力不爆裂。",["药用中性硼硅玻璃拉管与洁净包装托盘", "火焰热成型收口、退火去应力、在线视觉检疵与清洗", "药厂无菌灌装线与卡式瓶压塞轧盖工序"],"高端药用玻璃管长期供应集中，拉管炉窑和在线缺陷检测门槛都很高。内径差之毫厘，后面的胶塞要么推不动要么会漏液。"),
     part("stopper","胶塞","Plunger Stopper","1 个","塞在玻璃管尾部的橡胶活塞，外圈有凸起的密封环棱。存放时死死封住药液不透气不漏液，注射时又要在推杆顶推下平稳前滑。难在密封和顺滑天生打架，还要长期泡在药液里不析出杂质。",["医用卤化丁基橡胶、阻隔薄膜与专用硫化助剂", "洁净室模压硫化、覆膜复合、冲切清洗与硅化处理", "卡式瓶无菌灌装后的真空或机械压塞工位"],"小小的胶塞是卡式瓶里最容易出兼容问题的部件。生物药分子娇贵，胶塞要不要覆膜、怎么减阻，往往决定整条药线的稳定期。","penstop"),
     part("seal","垫片","Rubber Septum","1 片","压在瓶口最前端的双层圆形橡胶片，隔绝外界空气和细菌。使用时针尾从中间扎穿，药液才能流出。难在被针扎穿时不能掉橡胶碎屑进药里，针插着时还要紧紧抱住针壁不渗漏。",["双层医用合成橡胶片材与表面阻隔膜层", "多层压延贴合、洁净室精密冲切、清洗与免洗灭菌", "卡式瓶铝盖内预装或瓶口密封轧盖工位"],"垫片靠双层配方分工干活，朝外一层求硬挺耐扎，朝药一层求纯净密封。穿刺落屑率是药厂验货时盯得最紧的硬指标之一。"),
     part("crimp","铝盖","Aluminum Crimp Cap","1 个","套在瓶口把垫片死死压紧在玻璃口沿的薄铝帽，中间留孔方便扎针，边缘向内卷紧。难在卷边压力要拿捏精准，压松了密封不严会进菌，压猛了又会把玻璃瓶口挤出暗裂纹。",["药用级铝合金带材、表面防刮漆与冲压模具", "高速级进冲压成型、切孔卷边、脱脂清洗与外观检", "卡式瓶无菌灌装线末端的自动旋压轧盖机"],"铝盖本身单价极低，但轧盖这道工序却是无菌密封的最后一道门。轧盖力曲线稳不稳，直接决定整批药液货架期内的无菌保障。"),
     part("needle_hub","针座接口","Needle Hub Interface","1 个","套在瓶口外面的螺纹或卡口接头，用来把注射针头端正、牢固地装到卡式瓶上。难在同轴度要高，装针时不能让针尾偏斜划伤垫片，连接处还要能顶住推药时的液体反压不松脱。",["医用级硬质工程塑料粒子与精密螺纹模具", "高同轴度注塑成型、螺纹止通规检验与洁净包装", "卡式瓶前端套合工位与注射笔针头安装接口"],"接口看着只是个转接头，却管着通用兼容的规矩。尺寸公差必须严格对齐主流标准，才能让不同批次的针头和笔芯严丝合缝。"),
     part("lube","硅油层","Silicone Oil Layer","1 层","涂在玻璃内壁的极薄医用硅油膜，让干燥的橡胶活塞一推就能起步、一路滑得均匀。难在涂得太薄会涩住卡壳，涂得太厚多余油滴会飘进药液里，诱发蛋白类药物聚团变质。",["医用级二甲基硅油或可交联有机硅润滑乳液", "玻璃内壁微雾喷涂与高温烤硅固化工艺", "卡式瓶玻璃管身前道表面处理与免洗瓶制备"],"硅油层是包装工艺里的隐形战场。为了兼顾顺滑和少游离油滴，行业正从普通喷涂转向高温烤硅甚至无硅润滑方案。"),
     part("drug","药液","Liquid Drug Formulation","1 份","预充在玻璃瓶里的无菌液体药物，上方常留一小颗气泡缓冲热胀冷缩。笔式注射常装蛋白等大分子生物药，液体偏黏稠且怕晃动、怕杂质，对瓶壁、胶塞和推力稳定性要求极高。",["生物原料药、注射用水、缓冲盐与稳定辅料", "无菌配液、除菌过滤、精准灌装与灯检异物排查", "卡式瓶密闭灌装成品与冷链仓储物流环节"],"整支注射笔的所有机械与包材升级，归根结底都在围着药液转。药液越黏、剂量越大，对玻璃、胶塞和弹簧的考验就越苛刻。"),
     part("label","标签","Cartridge Label","1 张","贴在玻璃管外壁的套标，用来承载身份追溯信息，同时留出透视区方便透过笔身观察窗看药液。难在低温冷藏环境下不能起翘脱落，胶水成分还不能透过包装影响药液安全。",["医用级薄膜面材、耐低温低迁移压敏胶与底纸", "洁净环境模切涂布、在线赋码印检与高速自动贴标", "卡式瓶灯检合格后的后道贴标与装笔前工序"],"药瓶贴标不只是印字粘上那么简单。面对冷藏冷凝水和高速产线，不翘边、不残胶、低析出的医用特种标签同样讲究配方积累。")
    ]},
   penstop:{name:"卡式瓶胶塞",en:"Cartridge Stopper",scale:"示意模型，剖开放大",view:[.55,.3,.8],
    intro:"把指尖大小的胶塞剖开放大，里面并不只是实心橡胶。面向药液的锥面盖着一层含氟薄膜，外圈有一圈圈凸起的密封环棱，表面覆着极薄润滑层，背面留着对接推杆的接口和冲切台阶。出厂时它们成批装进透气灭菌袋里，开袋就能直接上药厂灌装线。",
    stats:[],
    parts:[
     part("rubber","橡胶本体","Elastomer Core","1 个","胶塞实心的核心骨架，由卤化丁基橡胶硫化而成，负责提供持久弹性和隔绝水汽空气。难在配方要尽量纯净少析出，不能污染药液，长期受压后还得保持回弹不发硬。",["药用级卤化丁基生胶、高纯填料与洁净硫化体系", "密炼配料、压延出片、高温模压硫化与二次硫化", "卡式瓶胶塞主体成型与覆膜复合基础工序"],"药用丁基橡胶的配方和工艺积淀周期很长。生胶纯度与硫化体系的细微差别，往往要在漫长的药物稳定性测试后才会暴露出来。"),
     part("film","覆膜","Barrier Film","1 层","贴在胶塞接触药液那一面的极薄含氟聚合物膜，像给橡胶穿了件防渗透雨衣，把橡胶里的微量杂质拦在后面，顺便降低摩擦。难在模压时薄膜要紧紧粘牢橡胶，不能起皱、漏点或分层。",["医用级含氟聚合物薄膜与表面活化处理材料", "模具内贴合热压复合、真空贴附与针孔视觉检", "高端生物药卡式瓶覆膜胶塞的前端阻隔面"],"覆膜把普通橡胶塞变成了高附加值包材。只要装的是对杂质敏感的生物制剂，药厂普遍愿意为这层极薄的隔离膜支付显著溢价。"),
     part("ribs","密封环棱","Sealing Ribs","3 道","胶塞外圆上一圈圈凸起的细环，靠这几条窄线紧贴玻璃内壁，代替整个圆柱面硬蹭，从而同时做到不漏液又好推动。难在环棱高度和圆度极难拿捏，粗一点会卡死，细一点就挡不住菌。",["高精度多腔金属硫化模具与低收缩弹性体胶料", "模压一次成型、三维轮廓测量与密封完整性抽检", "卡式瓶胶塞外壁密封区与玻璃管内壁配合面"],"环棱的截面曲线是各家胶塞厂秘而不宣的设计细节。几道窄棱要在不同温度下稳住密封和推力平衡，非常依赖长期试错数据。"),
     part("thread","推杆接口","Plunger Rod Interface","1 个","胶塞背面凹进去的内螺纹孔或卡口，用来接住或对正注射笔的推杆，把推力顺着中心轴传过去。难在软橡胶上做出精准稳定的螺纹或卡位，装笔时既能快速对准，推药时又不会歪斜扭动。",["精密螺纹型芯钢件与高抗撕裂药用橡胶胶料", "带螺纹芯模压硫化、柔和脱模防拉伤与通规检验", "卡式瓶胶塞尾端与注射笔推杆前端对接处"],"软橡胶脱模时稍不注意就会拉毛螺纹边角。这个背面小孔虽然不碰药液，却决定了自动装笔线上卡式瓶与动力机构的对接顺畅度。"),
     part("trim_edge","冲切边","Trimmed Edge","1 圈","胶塞底部外缘的一圈小台阶，是把整片硫化橡胶逐个冲切成单颗胶塞时留下的裁口。难在刀口必须极度锋利干净，不能留毛边或碎胶屑，否则掉进药瓶里就会变成不合格的可见异物。",["耐磨精密冲切刀模与去飞边低温修边设备", "自动化定位冲切、低温去毛刺、水洗除微粒与视觉全检", "单颗卡式瓶胶塞精修工序与出厂异物筛查工位"],"冲切听起来粗放，实则是微粒控制的生死关。自动化高速视觉分选挑掉带毛边的次品，已成为高端胶塞厂的标准配置。"),
     part("coating","硅化涂层","Silicone Coating","1 层","附在胶塞外表面的超薄润滑层，平时防止成堆胶塞在送料盘里互相粘成一团，进瓶后帮它轻松起步顺滑前进。难在涂层要薄而均匀且附着牢固，不能在使用中脱落成肉眼可见的悬浮油滴。",["高纯医用硅油乳液或可固化有机硅表面润滑剂", "滚筒雾化均匀涂布、烘干交联固化与表面摩擦检测", "卡式瓶胶塞成品表面与高速震动盘自动上料线"],"既要滑得动，又要掉不下，是表面润滑工艺的经典两难。能把游离硅油压到极低水平的固化涂层工艺，正越来越受生物药厂青睐。"),
     part("tip","前端锥面","Front Conical Tip","1 个","胶塞朝向药液那一头的微凸锥面，斜度专门去贴合玻璃瓶肩部的收口。推到尽头时能把角落里的药液挤干净，减少浪费，也方便排气。难在锥角要与瓶肩吻合，且表面覆膜不能在尖角拉裂。",["仿形曲面硫化模具、覆膜片材与高纯丁基胶料", "曲面精密模压、贴膜延展控制与全尺寸轮廓检测", "卡式瓶胶塞前端药液接触面与瓶肩贴合区域"],"高端生物药单支药液身价不菲，瓶底少留一点残液就是实打实的成本节约。前端锥面和瓶肩的配套匹配，体现的是系统级协同。"),
     part("pack","免洗包装袋","Ready-to-Use Sterile Bag","1 袋","装着成批胶塞的透气灭菌袋，透气却能挡住细菌。胶塞在袋里洗净灭菌并密封交付，药厂拆袋就能直接灌装。难在袋材不能掉毛屑，要耐得住高温灭菌，封口还必须绝对严密。",["医用透气无纺布透析膜、多层阻隔透明复合膜", "高洁净室自动清洗灭菌、无菌装袋、热合封口与检漏", "药厂无菌灌装隔离器免洗免灭菌直接上料口"],"把清洗和灭菌从药厂前移到包材厂，省去了药厂巨额设备投入和验证时间。免洗即用模式正在重塑高端药包材的交付形态。")
    ]},
   penspring:{parent:"pen",name:"弹簧与注塑动力组件",en:"Spring and Molded Drive Assembly",scale:"示意模型，动力组件拆开",view:[.55,.3,.8],
    intro:"把笔后半段的动力核心拆开，可以看到粗细两根弹簧和一串相互咬合的塑料件。前壳和后壳搭出骨架，尾盖封底，粗弹簧蓄力推着推杆走，细弹簧管着护套回弹；卡环、凸轮套和卡爪像连环机关，把按压动作一步步转成解锁与释放。",
    stats:[],
    parts:[
     part("power_spring","驱动弹簧","Power Spring","1 根","整组动力件里线径最粗的压缩螺旋弹簧，出厂前就被压得很短锁在笔里，一触发就放出推力推动推杆。难在长期被压扁存放后不能明显疲软，每批弹簧的力值波动也要压得很窄，确保推药稳当。",["高强度医用级不锈钢弹簧钢丝与高洁净润滑剂", "高精度数控绕制、去应力定型回火、磨端面与测力", "自动注射笔动力核心预压工位与推杆驱动腔"],"自动笔多为一次性预压存放，弹簧必须在漫长货架期里稳住力道。线材纯净度和热处理一致性，是弹簧厂拉开档次的关键。"),
     part("return_spring","护套复位弹簧","Shield Return Spring","1 根","套在前端的细丝大圈弹簧，负责把缩回的针头护套稳稳顶回原位锁死。难在压下时手感要轻，抬起时又要有劲克服摩擦弹到位，细弹簧在高速上料时还特别容易互相缠结。",["细规格不锈钢弹簧钢丝与防缠绕专用供料料盘", "细丝精密卷簧、低温去应力处理、防纠缠包装与测力", "注射笔前壳体针头护套滑道与复位机构工位"],"细弹簧本身不贵，却最容易卡住全自动装配线。能做到高速上料不打结、力值轻重均匀，靠的是绕簧精度与供料包装的配合。"),
     part("housing_front","前壳体","Front Housing","1 个","动力组件前半段的塑料骨架，壁上开着卡扣窗，内侧布满导轨和加强筋，用来固定卡式瓶并引导护套滑行。难在壁薄筋多容易翘曲，导轨哪怕偏一点，滑套就会发涩卡住。",["高尺寸稳定性医用工程塑料与精密多滑块模具", "洁净室多腔注塑、模温精准控制与关键孔位光学检", "动力组件前半段总成与整笔卡式瓶仓合装工位"],"前壳体要同时对接玻璃瓶、护套和后壳，相当于笔身里的中转底座。大规模量产时每个模腔尺寸高度一致，比做出单件样品难得多。"),
     part("housing_rear","后壳体","Rear Housing","1 个","动力组件后半段的主壳体，边缘带卡扣舌，尾端兜住弹簧和触发件，表面常有微小浇口痕。难在长期顶着弹簧不能变形开裂，浇口还得避开滑行面，免得刮卡内部零件。",["抗蠕变高韧性医用工程塑料与热流道精密模具", "热流道精密注塑、浇口无痕处理、耐压老化抽检", "自动注射笔后段动力核心装配与前后壳扣合工位"],"塑料件长期扛着弹簧推力会发生缓慢变形，行业里叫蠕变。怎么靠材料选型和加强筋把蠕变稳住，是决定笔能放多久的关键功课。"),
     part("rod","推杆","Drive Plunger Rod","1 根","带齿纹或螺纹的细长塑料杆，前端顶住胶塞，侧面和卡环、卡爪咬合锁止。难在又细又长却必须笔直，齿形要利落不能缩水，受大推力时既不能弯折，也不能刮伤滑道。",["低摩擦高刚性医用工程塑料与精细齿形钢模", "高保压精密注塑、齿形轮廓检验与直线度自动筛查", "驱动弹簧中心穿装与释放卡环咬合装配工位"],"推杆把弹簧力和塑料齿形连在一起，既是受力柱又是限位尺。大推力趋势下，不加粗笔身又要防弯折，全靠结构与材料功底。"),
     part("collar","释放卡环","Release Collar","1 个","带开口的弹性小环，平时紧抱推杆尾部，兜住预压弹簧的全部推力，触发瞬间撑开放行。难在开口松紧边界极窄，平时受撞必须纹丝不动，该放行时又要干脆松手不卡顿。",["高弹性抗疲劳医用工程塑料与精密环形模具", "精密注塑成型、开口尺寸全检与静态保压测试", "推杆尾部锁止位与旋转凸轮套内部配合工位"],"卡环就像蓄水大坝的闸门，体积小却承受整支笔最大的静态剪切力。它能否在跌落冲击下不走位，直接关乎整笔的储运安全。"),
     part("cam","旋转凸轮套","Rotating Cam Sleeve","1 个","筒壁刻着斜槽的塑料套筒，把直上直下的按压转成旋转动作，串起解锁、触发和防复用锁死。难在斜槽坡面要光滑耐磨、角度精准，稍有毛刺或间隙不对就会卡在半路。",["自润滑耐磨医用工程塑料与多向抽芯复杂模具", "斜槽高精度侧抽芯注塑、无毛刺修整与顺滑度检验", "注射笔内部轴向转旋转联动解锁核心工位"],"斜槽凸轮把好几步操作逻辑浓缩进一个小小塑料套筒里，减少了零件数量，但也把制造难度集中到了复杂模具的加工精度上。"),
     part("latch","卡爪","Spring Latches","2 片","成对的弹性塑料卡爪，一头固定一头悬空，推药前扣住机构，推完后卡死防二次触发。难在根部既要经得住弯折不开裂，又要长久保持弹性，角度偏一点就挂不住或脱不开。",["高韧性耐弯折工程塑料粒子与精密薄壁钢模", "薄壁悬臂精密注塑、根部圆角质检与脱扣力抽测", "后壳体释放锁止区与护套防回缩定位工位"],"一对小小卡爪最能体现注塑件的极限工艺。要在极小空间里做出既不断裂又不松弛的塑料弹片，全靠模具流道和根部过渡设计。"),
     part("endcap","尾盖","Rear End Cap","1 个","扣在动力组件末尾的端盖，靠卡扣和后壳咬紧，既能防尘封口，又直接顶住驱动弹簧向后的反推力。难在产线要能高速一压即合，扣牢后又必须扛住推力和跌落冲击绝不蹦开。",["高强度医用工程塑料、防冲击改性料与卡扣模具", "多腔高速注塑成型、卡扣倒钩精度检验与压装测试", "动力组件最终合盖压装与整笔总装线尾段工位"],"尾盖是高速全自动装笔线的最后一颗扣子。设计上既要让机器一压即合提升节拍，又要让成品在跌落测试里稳如磐石。")
    ]}
  };
  const ORDER=["pen", "pencart", "penstop", "penspring"];
  const TIMELINE=[];
  const P=(lv,id)=>{const p=LEVELS[lv].parts.find(x=>x.id===id); if(!p) throw new Error('no part '+lv+'/'+id); return p;};
  const add=(id,t,p,d,u,k,sum)=>{SRC[id]={t,p,d,u,k,sum};};
  const F=(lv,id,text,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.facts.push([text,src]);};
  const S=(lv,id,co,region,role,conf,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.sup.push([co,region,role,conf,a]);};
  const ST=(lv,val,label,src)=>{if(!SRC[src])throw new Error('no src '+src); LEVELS[lv].stats.push([val,label,src]);};
  const T=(date,lv,text,src)=>{if(!SRC[src])throw new Error('no src '+src); TIMELINE.push([date,lv,text,src]);};

  add("p1","SHL Medical：自动注射器累计出货 15 亿支","SHL Medical","2025-11-05","https://www.shl-medical.com/news-insights/news/shl-medical-hits-milestone-1-5-billion-autoinjectors-shipped","官方","SHL Medical 在全球累计出货 15 亿支自动注射器。");
  add("p2","SHL Medical 北查尔斯顿新厂启用","SHL Medical (via Presseportal)","2025-04-01","https://www.presseportal.de/en/pm/164340/6003170","官方","SHL Medical 在美国南卡罗来纳州北查尔斯顿启用新的先进制造工厂。");
  add("p3","SHL Medical：两处新厂建设里程碑","SHL Medical","2026-02-10","https://www.shl-medical.com/news-insights/news/progress-shl-medical-new-manufacturing-facilities","官方","SHL Medical 宣布两处工厂建设取得重要里程碑，推进全球扩张。");
  add("p4","Ypsomed 与诺和诺德签长期供货协议","Pharma Manufacturing IQ","2023-09-20","https://www.pharmamanufacturingiq.com/ypsomed-and-novo-nordisk-conclude-long-term-agreement/","媒体","Ypsomed 与诺和诺德签订长期协议，大批量供应自动注射器。");
  add("p5","诺和诺德收购三座灌装工厂","Novo Nordisk","2024-02-05","https://www.novonordisk.com/content/nncorp/global/en/news-and-media/news-and-ir-materials/news-details.html?id=167017&stream=top","官方","诺和诺德以 110 亿美元预付款收购三座生产基地。");
  add("p6","Ozempic 剂量说明","Novo Nordisk","2026-11-30","https://www.ozempic.com/ozempic-pen/dosing.html","官方","Ozempic 可给出 1 mg 或 2 mg 剂量。");
  add("p7","Nemera：将推出可重复使用自动注射器平台","Nemera","2024-10-21","https://www.nemera.net/knowledge-hub/nemera-launches-a-reusable-auto-injector-at-cphi-milan/","官方","Nemera 将在米兰 CPHI 展会首次展示可重复使用的自动注射器平台。");
  add("p8","BD 与 Ypsomed 扩大大容量自注射合作","BD (Becton, Dickinson and Company)","2026-01-21","https://investors.bd.com/news-events/press-releases/detail/930/bd-and-ypsomed-expand-partnership-to-address-rapidly-growing-biologics-market","官方","双方扩大合作，面向需要大容量自注射系统的药企和患者。");
  add("p9","Phillips-Medisize 推出一次性注射笔平台","Phillips-Medisize (via PR Newswire)","2023-02-01","https://www.prnewswire.com/news-releases/phillips-medisize-expands-product-portfolio-with-launch-of-a-pen-injector-platform-designed-to-lower-pharma-costs-risks-and-market-barriers-301735492.html","官方","Phillips-Medisize 每年为客户生产近 4 亿件医疗器械。");
  add("p10","Stevanato 扩建德国 Bad Oeynhausen 基地","Stevanato Group","2025-10-21","https://ir.stevanatogroup.com/news-events/press-releases/detail/168/stevanato-group-expands-drug-delivery-systems-capacity-to-strengthen-global-integrated-offerings","官方","新投资包括一处 ISO 8 洁净室，配齐注塑和自动组装设备。");
  add("p11","embecta 完成收购 Owen Mumford","Owen Mumford / Embecta","2026-05-15","https://www.owenmumford.com/embecta-completes-owen-mumford-acquisition-advancing-global-growth-strategy","官方","embecta 宣布完成对 Owen Mumford Holdings Limited 的收购。");
  add("p12","礼来扩建注射剂生产基地","BioProcess International","2024-12-05","https://www.bioprocessintl.com/facilities-capacity/lilly-announces-3bn-expansion-to-injectable-drug-manufacturing-facility","媒体","礼来宣布对注射剂产品生产基地追加 30 亿美元扩建投资。");
  add("p13","甘李药业：甘精胰岛素预填充笔在萨尔瓦多获批","甘李药业","2026-10-13","https://www.ganlee.com.cn/news/details145_1682.html","官方","甘李药业的甘精胰岛素预填充笔在萨尔瓦多获批。");
  add("p14","翰宇药业与三生蔓迪扩大司美格鲁肽合作","中国食品药品网","2026-08-14","https://m.cnpharm.com/c/2026-08-14/1104497.shtml","媒体","三生蔓迪委托翰宇药业独家生产和供应，翰宇授予三生蔓迪独家营销权。");
  add("p15","SCHOTT Pharma 匈牙利新建卡式瓶工厂","SCHOTT Pharma","2025-06-04","https://www.schott-pharma.com/en/news-and-media/media-releases/2025/schott-pharma-invests-in-sterile-cartridge-production-in-hungary","官方","投资超过 1 亿欧元，满足市场对高价值方案不断增长的需求。");
  add("p16","SCHOTT Pharma 匈牙利 Lukácsháza 新厂启用","SCHOTT Pharma","2024-06-11","https://www.schott-pharma.com/en/news-and-media/media-releases/2024/schott-pharma-opens-state-of-the-art-production-facility-in-hungary","官方","投资 7,600 万欧元、建设 1.5 年后，新生产设施在 Lukácsháza 启用。");
  add("p17","SCHOTT 在印度本地生产注射器与卡式瓶玻管","SCHOTT","2025-08-08","https://www.schott.com/en-sg/news-and-media/media-releases/2025/schott-sets-new-highs-in-primary-pharmaceutical-packaging","官方","SCHOTT 在古吉拉特邦 Jambusar 工厂本地生产注射器和卡式瓶用高精度玻管。");
  add("p18","Gerresheimer 北马其顿新厂房","Gerresheimer","2024-12-02","https://www.gerresheimer.com/en/customer/company/news/detail/gerresheimer-builds-new-production-capacities-for-glass-syringes-at-skopje-site","官方","新厂房专门用于生产注射器等管制玻璃初级包装。");
  add("p19","Stevanato 意大利 Cisterna 新厂","Stevanato Group","2024-05-30","https://ir.stevanatogroup.com/news-events/press-releases/detail/148/stevanato-group-unveils-new-plant-in-cisterna-di-latina-for-the-production-of-pre-sterilized-ez-fill-syringes-and-cartridges","官方","Cisterna 工厂满足欧洲对 GLP-1 等生物药方案不断增长的需求。");
  add("p20","三家玻璃包装商成立 Alliance for RTU","Stevanato Group","2024-09-26","https://ir.stevanatogroup.com/news-events/press-releases/detail/152/stevanato-group-gerresheimer-and-schott-pharma-announce-strategic-industry-alliance-for-rtu","官方","Stevanato、Gerresheimer 与 SCHOTT Pharma 联合成立“Alliance for RTU”。");
  add("p21","正川股份：中硼硅玻管产能规划","中国新闻网","2025-06-16","https://www.cq.chinanews.com.cn/fgs/2025/0616/16-9890.html","媒体","公司规划建成 8 座中硼硅窑炉，年产能达 5 万吨中硼硅玻管。");
  add("p22","West 都柏林 Damastown 基地扩建","Silicon Republic","2026-03-31","https://www.siliconrepublic.com/business/west-pharmaceutical-services-jobs-building-expansion-healthcare","媒体","扩建后能力从组件注塑、器械组装与包装延伸到先进自动化和更大的药液处理。");
  add("p23","Datwyler：GLP-1 用弹性体组件量产","Datwyler","2025-04-02","https://datwyler.com/media/news/start-of-serial-component-supply-for-glp-1-therapy/","官方","这一里程碑显示 Datwyler 是先进注射剂的关键供应方之一。");
  add("p24","Datwyler 推出 20 mL 卡式瓶用覆膜柱塞","Datwyler","2026-01-21","https://datwyler.com/media/news/launch-of-20ml-universal-plunger/","官方","NeoFlex 全覆膜柱塞系列新增 20 mL 大容量卡式瓶方案。");
  add("p25","中证网：华兰股份推进智能制造","中国证券报·中证网","2025-02-21","https://www.cs.com.cn/ssgs/gssd/202502/t20250221_6475757.html","媒体","公司推进智能精品车间建设，加大研发投入，加码智能制造升级。");
  add("p26","SCHERDEL Medtec：注射笔","SCHERDEL Medtec","2026-07-10","https://medtec.scherdel.com/applications/peninjectors/","官方","注射笔是通过集成针头或喷嘴精确、方便地自我给药的手持医疗器械。");
  add("p27","SMC Ltd. 推出 Bios 自动注射器平台","SMC Ltd.","2024-06-25","https://www.smcltd.com/drug-delivery/device-manufacturing/bios/","官方","Bios 平台面向大容量和/或超高黏度制剂的新需求。");
  add("p28","Flex：GLP-1 给药器械的制造挑战","Flex","2026-07-13","https://flex.com/resources/solving-for-scale-in-a-booming-market-for-home-based-injectable-therapies","官方","GLP-1 疗法对给药器械提出了前所未有的需求。");
  add("p29","EMA 与 HMA：应对 GLP-1 短缺","European Medicines Agency (EMA)","2024-06-26","https://www.ema.europa.eu/en/news/eu-actions-tackle-shortages-glp-1-receptor-agonists","官方","自 2022 年以来需求激增，加上产能受限等问题，导致欧盟多地短缺。");
  add("p30","FDA：替尔泊肽短缺已解决","Pharmacy Times","2024-12-20","https://www.pharmacytimes.com/view/fda-affirms-tirzepatide-shortage-resolved-sets-transition-period-for-compounding","媒体","FDA 发布声明性裁定，确认替尔泊肽注射产品短缺已解决。");
  add("p31","FDA 司美格鲁肽裁定与配制过渡期","McDermott Will & Emery","2025-03-06","https://www.mcdermottlaw.com/insights/semaglutide-shortage-resolved/","媒体","503A 配制药房宽限至 2025 年 4 月 22 日，503B 外包机构至 5 月 22 日。");
  add("p32","FDA 拟把三种 GLP-1 排除出 503B 原料清单","Pharmacy Times","2026-05-01","https://www.pharmacytimes.com/view/fda-moves-to-permanently-close-the-door-on-compounded-glp-1s","媒体","FDA 拟将司美格鲁肽、替尔泊肽和利拉鲁肽排除出 503B 原料清单。");
  add("p33","中新经纬：司美格鲁肽部分剂量短缺","中国新闻网（中新经纬）","2022-07-21","https://www.chinanews.com.cn/cj/2022/07-21/9808642.shtml","媒体","据诺和诺德官网，司美格鲁肽注射液部分剂量出现供货短缺。");
  add("p34","embecta 笔用针改换品牌","The Diabetes Times","2025-11-03","https://diabetestimes.co.uk/bd-pen-needles-and-insulin-syringes-transitioning-to-new-embecta-packaging/","媒体","embecta 的注射器械将逐步去掉 BD 名称。");
  add("p35","NovoFine 笔用针","Novo Nordisk (NovoCare)","2022-06","https://www.novocare.com/diabetes/products/novofine-needle-options.html","官方","在不加粗针头的前提下拓宽内部通道，提高流速、降低推注力。");
  add("p36","Terumo：Nanopass 34G 笔用针","Terumo Pharmaceutical Solutions","2026-10-05","https://www.terumopharmaceuticalsolutions.com/en/platforms/injection-devices/injection-needles/nanopass-34-g-needle","官方","Nanopass 34G 针头面向全球药品生产企业供应。");
  add("p37","Terumo：无痛针的研发历程","Terumo Corporation","2023-02","https://tmcs.terumo.com/en/technology/penneedle/ourcare/","官方","Nanopass 33 于 2005 年推出。");
  add("p38","普昂医疗招股资料","普昂医疗（东方财富公告原文）","2026-03-02","https://xinsanban.eastmoney.com/Article/NoticeContent?id=AN202603021820191316&pageIndex=103","官方","胰岛素笔针结构更复杂、技术门槛更高，毛利率也更高。");
  add("p39","界面新闻：贝普医疗","界面新闻","2022-06-15","https://www.jiemian.com/article/7596213.html","媒体","贝普医疗是国内针头市场头部企业之一。");
  ST("pen","15 亿支","SHL Medical 自动注射器全球出货达到的里程碑（2025-11，自述）","p1");
  ST("pen","近 4 亿件","Phillips-Medisize 每年代工的医疗器械（自述）","p9");
  ST("pen","110 亿美元","诺和诺德收购三座灌装工厂的预付款（2024 年公告）","p5");
  ST("pen","30 亿美元","礼来追加的注射剂基地扩建投资（2024 年）","p12");
  ST("pencart","7,600 万欧元","SCHOTT Pharma 匈牙利 Lukácsháza 新厂投资（2024 年启用）","p16");
  ST("pencart","1 亿欧元以上","SCHOTT Pharma 匈牙利无菌卡式瓶产线投资（2025 年宣布）","p15");
  ST("pencart","5 万吨/年","正川股份规划的中硼硅玻管产能（规划）","p21");
  ST("penstop","20 mL","Datwyler 覆膜柱塞适配的最大卡式瓶容量（自述）","p24");
  F("pen","body","SHL Medical 在全球累计出货了 15 亿支自动注射器。","p1");
  F("pen","body","SHL Medical 在美国南卡罗来纳州北查尔斯顿启用新的先进制造工厂。","p2");
  F("pen","body","Ypsomed 与诺和诺德签订长期供货协议，大批量供应自动注射器。","p4");
  F("pen","body","Phillips-Medisize 每年为客户代工生产近 4 亿件医疗器械。","p9");
  F("pen","body","embecta 宣布完成对英国注射器械厂商 Owen Mumford 的收购。","p11");
  F("pen","body","Flex 认为，GLP-1 疗法给注射器械带来前所未有的需求，难点在于安全、可靠地放量。","p28");
  F("pen","body","甘李药业的甘精胰岛素预填充笔在萨尔瓦多获批。","p13");
  F("pen","trigger","Nemera 计划在米兰 CPHI 展会首次展示可重复使用的自动注射器平台。","p7");
  F("pen","drive_spring","SMC Ltd. 的 Bios 平台面向大容量和/或超高黏度制剂的需求。","p27");
  F("pen","dose","诺和诺德的 Ozempic 注射笔可给出 1 mg 或 2 mg 剂量。","p6");
  F("pen","cartridge","诺和诺德以 110 亿美元预付款收购三座生产基地，扩充灌装产能。","p5");
  F("pen","cartridge","礼来对注射剂产品生产基地追加 30 亿美元扩建投资。","p12");
  F("pen","cartridge","EMA 与各国药监机构指出，自 2022 年以来需求激增叠加产能受限，导致欧盟多地 GLP-1 药物短缺。","p29");
  F("pen","cartridge","BD 与 Ypsomed 扩大合作，面向需要大容量自注射系统的药企和患者。","p8");
  F("pen","needle","NovoFine 笔用针在不加粗针头的前提下拓宽内部通道，以提高流速、降低推注力。","p35");
  F("pen","needle","Terumo 的 Nanopass 34G 笔用针面向全球药品生产企业供应。","p36");
  F("pen","needle","Terumo 的 Nanopass 33 笔用针于 2005 年推出。","p37");
  F("pen","needle","embecta 从 BD 分拆后，笔用针等产品正逐步去掉 BD 名称。","p34");
  F("pen","needle","普昂医疗称，胰岛素笔针结构更复杂、技术门槛更高，毛利率也更高。","p38");
  F("pencart","barrel","SCHOTT Pharma 在匈牙利 Lukácsháza 投资 7,600 万欧元、建设 1.5 年的新厂启用。","p16");
  F("pencart","barrel","SCHOTT Pharma 在匈牙利新建卡式瓶工厂，投资超过 1 亿欧元。","p15");
  F("pencart","barrel","SCHOTT 在印度古吉拉特邦 Jambusar 工厂本地生产注射器和卡式瓶用高精度玻管，在印度属首家。","p17");
  F("pencart","barrel","Gerresheimer 在北马其顿斯科普里的新厂房专门生产注射器等管制玻璃初级包装。","p18");
  F("pencart","barrel","Stevanato 意大利 Cisterna 工厂面向欧洲 GLP-1 等生物药不断增长的需求。","p19");
  F("pencart","barrel","Stevanato、Gerresheimer 与 SCHOTT Pharma 联合成立“Alliance for RTU”，推进免洗免灭包装。","p20");
  F("pencart","barrel","正川股份规划建成 8 座中硼硅窑炉，年产 5 万吨中硼硅玻管。","p21");
  F("pencart","stopper","West 扩建都柏林 Damastown 基地，把能力从组件注塑、器械组装延伸到先进自动化和更大的药液处理。","p22");
  F("pencart","drug","三生蔓迪委托翰宇药业独家生产和供应司美格鲁肽注射液，三生蔓迪负责商业化。","p14");
  F("pencart","drug","FDA 发布声明性裁定，确认替尔泊肽注射产品短缺已解决。","p30");
  F("pencart","drug","FDA 对司美格鲁肽的裁定给配制机构留出宽限期：503A 至 2025 年 4 月 22 日，503B 至 5 月 22 日。","p31");
  F("pencart","drug","FDA 拟把司美格鲁肽、替尔泊肽和利拉鲁肽排除出 503B 原料清单。","p32");
  F("pencart","drug","据诺和诺德官网，司美格鲁肽注射液曾有部分剂量供货短缺。","p33");
  F("penstop","rubber","Datwyler 按 FirstLine 标准量产供应 GLP-1 预灌封注射器用弹性体组件。","p23");
  F("penstop","film","Datwyler 的 NeoFlex 全覆膜柱塞新增适配 20 mL 大容量卡式瓶的方案。","p24");
  F("penstop","rubber","华兰股份推进智能精品车间建设，加码智能制造升级。","p25");
  F("penspring","housing_front","Stevanato 扩建德国 Bad Oeynhausen 基地，新增配齐注塑和自动组装设备的 ISO 8 洁净室。","p10");
  F("penspring","power_spring","SCHERDEL Medtec 把注射笔定义为通过集成针头或喷嘴精确、方便自我给药的手持器械，并为其供应弹簧件。","p26");
  S("pen","body","SHL Medical","瑞士","自动注射器设计与制造","A","p1");
  S("pen","body","Ypsomed","瑞士","自动注射器平台，与诺和诺德签长期供货协议","B","p4");
  S("pen","body","Phillips-Medisize","美国","注射笔平台与医疗器械代工","A","p9");
  S("pen","body","Owen Mumford（embecta 旗下）","英国","注射笔与自注射器械","A","p11");
  S("pen","body","Flex","美国","给药器械规模化制造","A","p28");
  S("pen","trigger","Nemera","法国","注射给药器械，推出可重复使用自动注射器平台","A","p7");
  S("pen","drive_spring","SMC Ltd.","美国","Bios 自动注射器平台与代工","A","p27");
  S("pen","cartridge","BD","美国","预灌封玻璃注射器，与 Ypsomed 合作大容量方案","A","p8");
  S("pen","needle","embecta","美国","胰岛素笔用针","B","p34");
  S("pen","needle","Terumo","日本","Nanopass 笔用针","A","p36");
  S("pen","needle","普昂医疗","中国","胰岛素笔针与安全笔针","A","p38");
  S("pen","needle","贝普医疗","中国","注射针头","B","p39");
  S("pencart","barrel","SCHOTT Pharma","德国","卡式瓶、预灌封注射器与药用玻管","A","p16");
  S("pencart","barrel","Gerresheimer","德国","管制玻璃注射器与初级包装","A","p18");
  S("pencart","barrel","Stevanato Group","意大利","EZ-fill 注射器与卡式瓶","A","p19");
  S("pencart","barrel","正川股份","中国","中硼硅玻管与药用玻璃","B","p21");
  S("pencart","stopper","West Pharmaceutical Services","美国","胶塞等组件注塑与器械组装","B","p22");
  S("pencart","drug","翰宇药业","中国","司美格鲁肽注射液受托生产","B","p14");
  S("penstop","rubber","Datwyler","瑞士","注射剂用弹性体组件","A","p23");
  S("penstop","film","Datwyler","瑞士","NeoFlex 全覆膜柱塞","A","p24");
  S("penstop","rubber","华兰股份","中国","药用胶塞与药包材","B","p25");
  S("penspring","housing_front","Stevanato Group","意大利","给药器械注塑与自动组装","A","p10");
  S("penspring","power_spring","SCHERDEL Medtec","德国","医用精密弹簧与线材组件","A","p26");
  T("2005","tech","Terumo 推出 Nanopass 33 笔用针。","p37");
  T("2022-07","reg","诺和诺德称司美格鲁肽注射液部分剂量供货短缺。","p33");
  T("2023-02","supply","Phillips-Medisize 推出一次性注射笔平台。","p9");
  T("2023-09","supply","Ypsomed 与诺和诺德签订自动注射器长期供货协议。","p4");
  T("2024-02","supply","诺和诺德以 110 亿美元收购三座灌装工厂。","p5");
  T("2024-05","supply","Stevanato 意大利 Cisterna 新厂启用。","p19");
  T("2024-06","supply","SCHOTT Pharma 匈牙利 Lukácsháza 新厂启用。","p16");
  T("2024-06","reg","EMA 与各国药监机构发布应对 GLP-1 短缺的建议。","p29");
  T("2024-09","supply","三家药用玻璃厂商成立 Alliance for RTU。","p20");
  T("2024-10","tech","Nemera 发布可重复使用自动注射器平台。","p7");
  T("2024-12","supply","礼来追加 30 亿美元扩建注射剂基地。","p12");
  T("2024-12","reg","FDA 确认替尔泊肽短缺已解决。","p30");
  T("2025-02","reg","FDA 将司美格鲁肽移出短缺清单并设配制宽限期。","p31");
  T("2025-04","supply","SHL Medical 北查尔斯顿工厂启用。","p2");
  T("2025-04","supply","Datwyler 开始量产 GLP-1 注射器用弹性体组件。","p23");
  T("2025-06","supply","SCHOTT Pharma 动工新建卡式瓶工厂。","p15");
  T("2025-08","supply","SCHOTT 在印度本地生产注射器与卡式瓶玻管。","p17");
  T("2025-11","supply","SHL Medical 自动注射器累计出货 15 亿支。","p1");
  T("2026-01","tech","Datwyler 推出 20 mL 卡式瓶用覆膜柱塞。","p24");
  T("2026-01","supply","BD 与 Ypsomed 扩大大容量自注射合作。","p8");
  T("2026-02","supply","SHL Medical 两处新厂建设取得里程碑。","p3");
  T("2026-03","supply","West 都柏林 Damastown 扩建基地启用。","p22");
  T("2026-05","supply","embecta 完成收购 Owen Mumford。","p11");
  T("2026-05","reg","FDA 拟将三种 GLP-1 排除出 503B 原料清单。","p32");
  T("2026-10","supply","甘李药业甘精胰岛素预填充笔在萨尔瓦多获批。","p13");
  TOPICS.pen={id:"pen",name:"预充式注射笔",en:"Autoinjector pen",root:"pen",main:{"pen": "pencart", "pencart": "penstop"},tl:{"supply": "产能与供应", "reg": "监管与短缺", "tech": "产品与技术"},tlTitle:"GLP-1 把注射笔推上产能前线",tlSpan:"2005 年 – 2026 年 10 月",SRC,LEVELS,ORDER,TIMELINE};
})();
