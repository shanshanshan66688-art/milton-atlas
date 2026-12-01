/* 课题：胰岛素贴片泵。骨架在前，事实与供应商在后用 F()/S()/ST()/T() 逐条填入，每条引文都由程序回原文核对过。 */
(function(){
  const SRC={};
  const part=(id,name,en,qty,blurb,chain,take,drill)=>({id,name,en,qty,blurb,facts:[],chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup:[],rep:[],take,drill});
  const LEVELS={
   ipump:{name:"胰岛素贴片泵",en:"Insulin Patch Pump",scale:"示意模型，通用造型，未按真实尺寸",view:[.55,.3,.8],
    intro:"胰岛素贴片泵直接贴在皮肤上，省去了传统输液泵拖在身后的长软管。拆开轻巧的外壳，里面布局紧凑，一侧躺着装药的储药器，后方连着推送药液的泵送机构，旁边排着控制板、电池和自动进针的植入机构。机身外还配有独立的手持控制器，负责无线收发指令。",
    stats:[],
    parts:[
     part("top_shell","上壳","Top Shell","1 个","扣在泵体最上面的保护盖，把电机、药仓和电路板全包在里面，洗澡出汗也不能进水。难在既要薄而轻，又要和底壳严丝合缝地焊死，还得耐摔耐压不变形。",["医用级工程塑料颗粒、色母与脱模助剂", "高精度多腔注塑成型、表面处理与检验", "贴片泵总装并与底壳超声波密封焊接"],"外壳看起来最简单，其实决定整机防水良率。一次性耗材出货量极大，多腔模具寿命和自动化焊接节拍直接拉开成本差距。"),
     part("base","底壳","Base Housing","1 个","整台泵的承重底盘，一面紧贴胶贴朝向皮肤，另一面长满定位卡槽，托住药仓、机构和电路板。难在底面布满细孔与筋位，稍有翘曲就会让零件错位或漏水。",["医用低翘曲工程塑料颗粒、润滑添加剂", "精密注塑、尺寸全检与密封槽位修整", "贴片泵总装底座，向上承载全部模组"],"底盘是整机的装配基准，所有内部零件都靠它找准位置。它的平面度和孔位精度稳不住，后面全自动产线就很难跑通。"),
     part("adhesive","医用胶贴","Medical Adhesive Patch","1 片","贴在底壳下方、比机身大出一圈的柔性贴片，负责把整台泵牢牢粘在皮肤上。难在夏天出汗洗澡不能掉，撕下来又不能扯痛皮肤或引起红痒过敏。",["透气无纺布基材、医用低致敏压敏胶", "精密涂布、复合压合、洁净模切成型", "贴合在泵体底壳外表面组成穿戴贴面"],"看似不起眼的胶布，其实是穿戴类器械最容易出客诉的环节。透气、防水和低致敏互相牵制，成熟配方握在少数材料大厂手里。"),
     part("liner","离型纸","Release Liner","1 片","盖在医用胶贴背面的保护膜，使用前顺着折痕轻轻揭掉，就能露出胶面贴上皮肤。难在涂硅剥离力要拿捏准，太紧扯坏胶贴，太松则在储运途中提前翘边。",["格拉辛纸或聚酯薄膜基材、医用硅油", "均匀离型涂布、烘干固化、模切压痕", "复合覆在医用胶贴粘胶面上起保护作用"],"它虽是用完即扔的衬纸，却直接影响高速模切的废品率。单手就能顺滑揭开且不留残胶，靠的是涂布均匀度与切口设计。"),
     part("reservoir","储药器","Drug Reservoir","1 套","贴片泵的药液仓库，由透明药筒、活塞和微细流路组成，装好药后等待推杆缓缓挤出。难在所有接触药液的材料都必须极其稳定，不能析出杂质，也不能吸附药效。",["医用透明塑料、弹性胶塞、微细软管", "洁净室注塑成型、流路装配、无菌灭菌", "装入贴片泵底壳一侧并与泵送机构对接"],"储药器直接接触生物药液，是药械相容性验证的重头戏。做完长周期稳定性和无菌验证后，整条供应链轻易不敢更换上游料厂。","ipump_res"),
     part("drive","泵送机构","Drive Mechanism","1 套","把电能变成极细直线推力的动力模块，内部靠微型电机、减速齿轮和丝杠推动药仓活塞。难在体积缩到指节大小，推药节奏却必须极稳极准，还不能太费电。",["微型电机、精密齿轮、丝杠与传感器", "微精密机械加工、自动组装与推力校准", "安装在贴片泵底壳内并顶住储药器活塞"],"泵送机构是全机成本最高、路线分歧最大的关键模块。有人坚持低成本微型丝杠，也有人改用压电或记忆合金方案来缩减体积。","ipump_drive"),
     part("pcb","控制板","Control Board","1 块","贴片泵的神经中枢，把主控芯片、无线通信、电源管理和报警电路全浓缩在小板上。难在空间极其逼仄，既要防汗湿漏电，又要压低待机耗电和单片制造成本。",["多层电路板、微控制器、射频与电源芯片", "高密度表面贴片焊接、刷写固件、电测", "卡入贴片泵底壳并与电池及电机相连"],"一次性泵体用完即弃，每多焊一颗芯片都会推高耗材成本。能否把多种功能集成进更少芯片，决定贴片泵能不能大规模普及。","ipump_pcb"),
     part("battery","电池","Battery","1 至 2 节","为整台泵供电的能量来源，常用扁圆纽扣电池或小圆柱电池，撑起全程的无线通信和电机运转。难在体积小却要扛住瞬间脉冲电流，电压还不能掉得太快。",["氧化银或碱锰电芯材料、金属外壳与隔膜", "极片制浆、精密封口、分容老化筛选", "装入贴片泵底壳电池仓并压接金属触片"],"别小看小小的纽扣电池，医疗泵看重自放电率极低和批次电压一致。哪怕极个别电芯漏液或虚电，都会带来严重质量风险。"),
     part("cannula","软针管","Soft Cannula","1 根","植入皮下、真正把药液送进体内的极细软管，材质柔软顺滑，日常活动也不硌人。难在管壁极薄却不能弯折压扁，否则通道受阻，药液就无法顺利送出。",["医用含氟弹性高分子粒料、精密挤出模具", "微孔精密挤出、尖端热塑倒角、无菌灭菌", "固定在储药器针座下端并随植入机构伸出"],"软针管细如发丝却关乎舒适度和通畅率。管口倒角做不圆滑，进针时就容易卷边打折，这很考验医用微细挤出工艺。"),
     part("inserter","植入机构","Auto-Inserter","1 套","藏在泵壳里的自动弹射小机关，内有精密弹簧和导向套筒，触发后瞬间把软针送入皮下并回抽钢针。难在动作必须快而稳，且绝不能中途卡壳或回针不到位。",["医用不锈钢丝、低摩擦自润滑工程塑料", "精密绕簧热处理、注塑套筒、联动装配", "竖直装在贴片泵壳内并对准底部软针孔"],"全自动置针是贴片泵降低上手门槛的重要卖点。它只在启动时触发弹射，却容不得卡滞，存放后的弹力衰减和塑料蠕变都得算清。"),
     part("fill_port","注药口","Fill Port","1 个","开在底壳侧面的加注小孔，供注射器把药液灌入内部药仓。难在开口紧邻外表面，既要引导针头准确对位，又要配合内侧隔膜迅速回弹封口，防止渗漏和污染。",["医用级工程塑料、硅胶自封密封塞", "精密注塑成型、密封塞压装与气密测试", "设在贴片泵底壳侧面并直通储药器腔体"],"注药口是整机少数直通无菌药路的外部入口，也是防错设计的关键点。导向孔做得顺手，能明显减少扎偏和漏液报废。"),
     part("led","状态指示灯","Status LED","1 颗","嵌在泵体上壳的小小发光点，通过亮灭或闪烁提示运行、配对与异常状态。难在光线要透过外壳清晰可见，又不能破坏整体防水密封，还得尽量省电。",["微型贴片发光二极管芯片、透明导光树脂", "芯片封装、贴片焊接与外壳导光柱配合", "焊在控制板上并透过上壳窗口向外发光"],"贴片泵机身没有屏幕，指示灯和蜂鸣器是最直接的离线提醒窗口。它虽是极便宜的标准件，却要在省电和醒目之间拿捏平衡。"),
     part("controller","手持控制器","Handheld Controller","1 台","随身携带的无线遥控终端，负责显示泵体状态、发送操作指令和接收报警。难在无线通信必须防干扰防误触，且整套交互软件都要过严苛的医疗认证。",["触控显示屏、处理器芯片、无线模组、锂电池", "消费电子级整机组装、医疗级软件验证测试", "与一次性贴片泵无线配对组成完整系统"],"控制器可长期复用，行业正逐步从专用终端转向手机软件控制。但专用机在系统封闭、通信可控和审批节奏上依然更有把握。")
    ]},
   ipump_drive:{name:"泵送机构",en:"Drive Mechanism",scale:"示意模型，沿轴线拆开",view:[.55,.3,.8],
    intro:"泵送机构是贴片泵的动力心脏，把微弱电能变成缓慢平稳的直线推力。沿轴线拆开，后端是带编码器的微型电机，往前经多级减速齿轮放大力矩，再由丝杠和螺母把旋转转为前进，带动推杆顶住药仓活塞。沿途还配有轴承、防倒转件和堵塞传感器，全固定在支架上。",
    stats:[],
    parts:[
     part("motor","微型电机","Micro Motor","1 个","驱动整套机构运转的小动力源，通电后按指令间歇转动，带动后级齿轮和丝杠。难在机身只有豆粒粗细，启动劲道要足、启停要干脆，在低电压下还得尽量省电。",["极细漆包铜线、微型永磁体、转轴与外壳", "精密绕线、充磁平衡、微电机自动装配", "固定在机构支架后端并接驳减速齿轮组"],"微型电机在贴片泵里很挑供应商。要在极小尺寸里兼顾低成本、低功耗和批次一致性，普通消费级小马达往往难以胜任。"),
     part("gearbox","减速齿轮组","Reduction Gearbox","1 组","多级微型齿轮串联在一起，把电机快而轻的旋转降速增力，变成慢而稳的输出。难在齿牙极细却要咬合精准，齿隙太大推药会偏，太紧又会卡滞费电。",["低摩擦工程塑料颗粒、不锈钢粉末与转轴", "微精密注塑或粉末冶金成形、多级啮合装配", "装在支架中部衔接微型电机与丝杠输入端"],"塑料齿轮便宜静音，金属齿轮耐受大力矩，两者混搭是常见折中方案。微细齿轮的模具精度和齿隙控制，直接左右整机一致性。"),
     part("leadscrew","丝杠","Leadscrew","1 根","刻满细密螺纹的细长螺杆，由齿轮带动缓缓旋转，把转动转化为精确的直线推进。难在螺距必须极细且全程均匀，表面还要光滑耐磨，否则推进精度就会漂移。",["医用级不锈钢棒材或特种耐磨工程塑料", "精密搓丝或微车削加工、抛光与螺距检测", "横架在机构支架轴承间并驱动丝杠螺母"],"丝杠是把机械转动翻译成微量药液的标尺。金属加工偏贵，注塑成型又怕形变，如何把它既做准又做便宜，非常考验制造功底。"),
     part("nut","丝杠螺母","Leadscrew Nut","1 个","套在丝杠上的导向小滑块，受支架限位不会自转，丝杠转动时它就顺着螺纹平推向前。难在内螺纹既要紧贴不松旷，又要顺滑低阻，避免卡滞或磨出碎屑。",["自润滑耐磨工程塑料粒料、铜基减摩材料", "精密内螺纹成型、防回程结构加工、去毛刺", "旋装在丝杠上并向前连接推杆部件"],"螺母和丝杠的配对精度，决定推进机构有没有空程误差。自润滑工程塑料的普及，让小螺母免去了涂抹润滑脂的污染风险。"),
     part("pushrod","推杆","Pushrod","1 根","从螺母前端伸出的细直顶杆，末端带一个小压盘，直接顶着药仓活塞把药液挤出。难在杆身细长却不能受压发弯，压盘还要居中贴合，避免把活塞顶歪漏药。",["高刚性工程塑料、不锈钢细杆与端面压盘", "精密注塑或车削成型、同轴度校正检验", "前端伸入储药器尾端直接抵住橡胶活塞"],"推杆既要顶得稳又要省空间，有的紧凑机型甚至会做成伸缩结构。结构越巧，对零件刚性和装配同轴度的要求就越高。"),
     part("encoder","编码器","Encoder","1 个","装在电机尾部的计数小盘，靠缺口光栅或磁环数清电机转了多少，实时回传给控制板。难在体积小且必须读数可靠，只要电机打滑或停转，系统就得立刻察觉。",["蚀刻金属光栅片、微型磁环与光电或霍尔芯片", "精密冲压蚀刻或充磁、微距对位贴装校准", "套在微型电机尾轴上并向控制板输出信号"],"没有编码器，泵就只能盲目推进；加上闭环计数，安全性和精度才算有底。这正是普通微型泵与医疗级输注泵的分水岭。"),
     part("bearing","轴承","Miniature Bearing","1 至 2 个","套在丝杠端部的微型支承环，用来托住旋转的螺杆，既降低摩擦，又扛住推药时反顶回来的轴向力。难在尺寸微小却不能松旷卡涩，避免把电量白白耗在摩擦上。",["高碳轴承钢、精密钢珠或含油耐磨铜合金", "微型滚道精磨或粉末烧结、超精清洗装配", "压装在机构支架端孔内支撑丝杠旋转轴"],"小泵体对耗电抠得很紧，丝杠端面多出摩擦就会拖累续航。一次性机型常在微型滚珠轴承与廉价轴套间权衡。"),
     part("clutch","离合防倒转件","Clutch and Anti-Reverse","1 个","带单向棘齿的微型棘轮盘，只准机构往前推药，防止受压时丝杠偷偷倒转，必要时也能起过载保护作用。难在细小棘齿咬合干脆却不卡死，受力还不能崩牙。",["高韧性工程塑料、特种弹簧钢薄片", "精密注塑或微冲压成形、弹性棘爪配装", "装在齿轮组与丝杠之间构成单向止回环节"],"输注泵最怕药液回流或误推进，纯机械防倒转就是软件之外的物理兜底。成熟医疗器械格外看重这类不靠通电的硬保险。"),
     part("force_sensor","堵塞检测传感器","Occlusion Force Sensor","1 片","垫在推力路径上的测力薄片，专门感知推杆压药时的阻力变化。一旦管路弯折或堵住，阻力升高就会立刻触发报警信号。难在既要足够灵敏，又要避开日常晃动误报。",["压敏电阻膜、硅压阻芯片、柔性铜引线", "薄膜印刷或微机电封装、受力点标定测试", "贴装在推杆受力端并将引线连向控制板"],"堵塞报警是输注泵的安全底线。单靠测电机电流有时反应偏慢，加装独立力传感器虽增成本，却能更早识别管路受阻。"),
     part("frame","机构支架","Mechanism Frame","1 个","托起电机、齿轮和丝杠的承力骨架，把整套传动件固定成独立模块。难在推药时要扛住持续反作用力，骨架绝不能弯翘变形，否则齿轮中心距一偏就会卡顿。",["玻纤增强工程塑料颗粒、精密金属嵌件", "高刚性精密注塑成型、轴孔同心度检测", "作为泵送机构总成骨架装入贴片泵底壳"],"支架是把驱动做成独立标准模组的前提。先在线外装好测准，再整块放入泵壳，能明显拉高总装良率和产线节拍。")
    ]},
   ipump_res:{parent:"ipump",name:"储药器",en:"Drug Reservoir",scale:"示意模型，沿轴线拆开",view:[.55,.3,.8],
    intro:"储药器是药液从灌注到输送进皮下的全套无菌通道。沿轴线拆开，主干是盛装药液的透明药仓筒，后端塞着带密封圈的橡胶活塞，侧壁配有自封注药隔膜。出口接着细弯流路管与过滤器，再拐向底部的针座，通往由导入针送入皮下的细软针。",
    stats:[],
    parts:[
     part("barrel","药仓筒","Reservoir Barrel","1 个","盛放药液的透明圆柱筒，像一截极迷你的注射器筒身。难在内壁必须极度圆整光滑，口径稍有偏差活塞就会卡顿漏液，材料还不能吸附药液或透进空气。",["高纯度医用透明高分子粒料、精密模芯", "洁净室高光注塑、内径全检与无菌处理", "作为储药器主体装入贴片泵壳体内部"],"生物药液容易沾壁失活，药仓筒用料非常挑剔。高纯净低吸附的医用透明树脂，长期集中在少数化工大厂手里。"),
     part("plunger","活塞","Plunger","1 个","塞在药仓筒里的弹性推栓，后背接住推杆，正面推着药液匀速前进。难在起步阻力不能太大，全程滑动要丝滑平稳，绝不能一卡一顿地跳动推药。",["医用丁基橡胶或硅胶、表面润滑涂层料", "精密模压硫化、表面覆膜硅化、洁净清洗", "塞入药仓筒内腔并与泵送推杆紧密相抵"],"微型泵里常见的起步发涩现象，根源多半在活塞表面摩擦。不靠额外涂油就能顺滑推进，考验的是医用橡胶的覆膜改性工艺。"),
     part("oring","密封圈","O-Ring Seal","1 至 2 个","卡在活塞凹槽里的弹性胶环，紧贴药仓内壁挡住药液倒漏。难在既要压紧防渗，又不能箍得太死拖累电机，泡在药液里还不能溶胀变形或析出杂质。",["医用级硅橡胶或氟橡胶混炼胶料", "精密模压成型、无毛边修整、视觉全检", "套装在储药器活塞外侧环形密封槽内"],"别看胶圈极便宜，它直接管着密封和滑动阻力。分模线上哪怕多出一点极细毛边，都可能让药液顺着缝隙悄悄渗漏。"),
     part("septum","注药隔膜","Fill Septum","1 片","封在药仓注药口内侧的橡胶圆片，供注药针头刺穿灌液，拔针后靠自身回弹迅速闭合。难在扎针时不能掉出橡胶碎屑污染药液，闭合后还得扛住泵送内压。",["高回弹医用硅橡胶或卤化丁基胶料", "洁净模压硫化、微粒清洗与穿刺密闭检验", "压装在药仓注药口内壁实现自密封闭"],"穿刺掉屑是药用包材最敏感的红线。小小隔膜既要胶料洁净高回弹，又要装配压紧力拿捏准，靠的是成熟药包材工艺积累。"),
     part("insulin","药液","Liquid Drug","1 仓","使用前灌入药仓的生物制剂液柱，对温度、晃动和接触材料都很挑剔。难在贴身佩戴时长期贴近人体体温，药液不能轻易变浑结絮，也不能积聚过多气泡。",["生物发酵提取原料、缓冲辅料与抑菌剂", "无菌制剂配液、除菌过滤、冷链灌装储运", "由配套注药器械现场注入贴片泵药仓中"],"贴片泵和药液天生配套，但多数机型仍需现场灌装。未来能否做成出厂预灌好的药仓，取决于药械联合审批和冷链成本。"),
     part("fluid_path","流路管","Fluid Path Tubing","1 段","连接药仓出口与底部针座的细弯导管，把药液从横向药仓引向竖直针路。难在拐弯处绝不能折扁，内腔死体积还要压到极小，少占药液且方便排气。",["医用低吸附高分子管材、精密微流道注塑件", "微细导管挤出成型、激光或胶接密封连接", "接在药仓出口与软针针座之间构成微通道"],"流路短是贴片泵相对传统泵的明显长处。通道越短越细，挂泡和残留浪费就越少，但接缝处的微渗漏检验也会更苛刻。"),
     part("filter","过滤器","Inline Filter","1 片","串在细流路上的微型过滤圆盘，内置微孔滤膜，专门拦截微小颗粒与游离气泡。难在滤孔极细却不能增大流动阻力，还不能把药液有效成分挂在膜上。",["医用亲疏水微孔滤膜、透明塑料外壳", "滤膜精密模切、超声波热封焊接、通量测试", "串联封装在储药器出口流路管中间位置"],"微孔滤膜看似薄纸，孔径均不均匀直接决定通畅度和拦截率。高端医用滤膜技术门槛高，长期由少数专业膜材厂商主导。"),
     part("cannula_hub","针座","Cannula Hub","1 个","固定在软针根部的微小接头，上接流路管、下连细软针，中间还得给回抽钢针留出密封通道。难在极小零件上挤满多处接缝，稍有不严就会在底部渗药。",["医用级工程塑料、微型弹性密封胶垫", "精密嵌件注塑、与软针热铆粘接、气密检", "承接流路管末端并固定于植入机构下方"],"针座是药路从刚性腔体转入软针的枢纽。软硬不同材质粘得牢不牢、气密稳不稳，全靠表面处理和自动化组装的火候。"),
     part("needle","导入针与软针","Introducer Needle and Cannula","1 套","里外嵌套的细针组合，内部硬钢针瞬间破皮，把外层软管带入皮下后立刻回抽，只留软管通药。难在针尖要极锋利减轻痛感，内外配合还不能刮卷软管边缘。",["医用极细不锈钢毛细管、低摩擦软管材", "精密磨尖电解抛光、涂硅润滑、同心套装", "穿过针座并与植入机构弹射滑块相连"],"进针痛不痛，多半看针尖磨削工艺和表面润滑涂覆。极细不锈钢管拉拔与精密磨尖门槛不低，优质针管仍集中在少数专业厂手里。")
    ]},
   ipump_pcb:{parent:"ipump",name:"控制板",en:"Control Board",scale:"示意模型，分层拆开",view:[.55,.3,.8],
    intro:"控制板是贴片泵的大脑与神经网，把控制、通信、驱动和报警全浓缩在薄薄的多层主板上。分层抬起看，板面集中了主控芯片、蓝牙射频芯片以及板边弯折天线与晶振。旁边紧凑排着电源管理、电机驱动和压力检测前端，角落还配着蜂鸣器和电池触片。",
    stats:[],
    parts:[
     part("board","主板","Main Circuit Board","1 块","托载全部芯片并用铜箔互联的多层电路板，巴掌一角大的板面走线极其密集。难在既要压薄降本、防汗防潮不漏电，又要把电机强电流与敏感信号隔离开。",["覆铜板基材、铜箔、阻焊油墨与镀金耗材", "图形蚀刻、多层压合钻孔、沉金与电测", "作为控制板基板承载全部贴片电子元件"],"多层电路板制造本身早已成熟，并不构成稀缺环节。真正拉出差距的是大批量拼板利用率，以及防潮涂覆的自动化节拍。"),
     part("mcu","主控芯片","Main Microcontroller","1 颗","指挥整台泵运转的大脑，负责定时唤醒电机、核对推进步数并监控异常报警。难在平时必须深度休眠极致省电，醒来干活又绝不能死机或算错节奏。",["硅晶圆、光刻胶、引线框架与塑封料", "晶圆代工制造、芯片封测与医疗级筛选", "焊接在控制板中央统筹整机控制逻辑"],"穿戴医疗格外看重超低待机功耗与防错机制。行业正普遍转向主控加蓝牙的集成芯片，既省下宝贵板面又压低物料成本。"),
     part("radio","蓝牙射频芯片","Bluetooth RF Chip","1 颗","负责无线收发信号的射频芯片，常加扣金属屏蔽罩防电磁干扰，负责与手持控制器互联。难在紧贴人体容易信号衰减，通信还得严密加密防止误连。",["射频晶圆、陶瓷滤波阻容、冲压金属屏蔽罩", "射频芯片封测、高频匹配调校、屏蔽罩焊接", "焊在控制板一侧并连接板边无线天线"],"低功耗蓝牙芯片在消费电子界早已普及，单颗采购价很亲民。医疗泵真正花钱花时间的，是加密通信协议和各国无线合规认证。"),
     part("antenna","天线","Printed Antenna","1 段","蚀刻在主板边缘的弯折铜条，把电信号变成无线电波收发出去。难在紧贴含水的人体皮肤，旁边又有电池和药液干扰，弯折形状必须反复调试匹配。",["高频低损耗板材、精密蚀刻铜箔走线", "随主板同步蚀刻成形、暗室辐射性能调测", "集成于控制板净空区边缘对接射频电路"],"把铜条直接画在主板上当板载天线，几乎不增加额外采购成本。这对一次性耗材很友好，但极考验紧贴人体场景的调测经验。"),
     part("pmic","电源管理芯片","Power Management IC","1 颗","控制板的电力调度管家，把电池电压稳妥分配给芯片和电机。难在电池越用电压越低，它既要高效率稳压供电，又要防电机瞬间拉低电压让主控重启。",["模拟集成电路晶圆、微型电感与滤波电容", "模拟芯片制造封装、低静态功耗分档测试", "焊在控制板电源入口处为各路电路供电"],"贴片泵平时多在休眠待机，电源芯片静态漏电越低，越能省下电池体积和成本。这是模拟芯片里极重口碑的细分赛道。"),
     part("motor_driver","电机驱动芯片","Motor Driver IC","1 颗","主控芯片和微型电机之间的功率开关。主控力气太小带不动电机，全靠它精准通断电流，控制电机起步和刹停。难在自身耗损要小，还要防止堵转过流伤及整机。",["功率半导体晶圆、低导通电阻开关管材料", "功率芯片晶圆代工、微型封装与过流测试", "焊在控制板上并直接向微型电机输出电流"],"低压微电机驱动是成熟模拟品类，国内芯片厂追赶很快。在一次性耗材降本潮里，这类外围驱动往往最先完成供应链切换。"),
     part("pressure_ic","压力检测前端","Occlusion Sensing Front-End","1 颗","帮堵塞传感器辨别微弱信号的模拟前端芯片，把极小的电阻或电压变化放大并数字化，送给主控判断。难在要躲开电机噪声干扰，且不能随体温飘移失准。",["高精度模拟晶圆、低噪声精密电阻与电容", "精密模拟电路制造、温漂修调与微封装", "焊在控制板上衔接堵塞传感器与主控芯片"],"微弱信号放大与转换极看重温漂和噪声控制。这颗小芯片在板子上很不起眼，却往往是精密模拟芯片里毛利偏高的料件。"),
     part("buzzer","蜂鸣器","Buzzer","1 个","贴片泵的发声提醒器，遇到药液耗尽、电量见底或管路堵塞时立刻鸣响。难在防水全封闭外壳非常隔音，它必须极小极省电，还能穿透外壳叫得清脆。",["压电陶瓷片、微型电磁线圈、金属振动膜", "陶瓷烧结镀银、微型装配与声压频响测试", "焊在控制板角落并紧贴上壳声学共振区"],"就算连着控制器，机身自带蜂鸣器仍是独立的硬报警通道。压电式发声件又薄又省电，在微型穿戴医疗里应用越来越广。"),
     part("contacts","电池触片","Battery Contacts","2 片","焊在板边的弹性金属片，紧顶在电池正负极上把电流引进主板。难在日常走动或轻磕机身时绝不能闪断，弹力要持久稳定，表面还得耐氧化防接触不良。",["磷青铜或不锈钢弹性带材、镀金镀镍原料", "高速级进模精密冲压、表面电镀防氧化", "贴片焊接在控制板电池位并压接电池极面"],"简单的冲压弹片常是设备偶发重启的元凶。医疗级触片宁可多花成本在接点镀金，也要换来长期库存后一装即通的可靠度。"),
     part("crystal","晶振","Crystal Oscillator","1 颗","整机的精密节拍器，靠微小石英片规律振动，给定时推药和无线通信提供统一基准。难在环境温差和晃动都不能让它跑偏，否则节拍失准、无线也容易断连。",["人造高纯石英晶片、陶瓷基座、金属盖板", "石英精密切割研磨、真空微调频封装", "紧挨主控与射频芯片焊接在控制板上"],"微型晶振单价很低，但极考验晶片切割精度与真空封装功力。老牌大厂在超小尺寸和温漂上积淀深厚，后来者仍在加速追赶。")
    ]}
  };
  const ORDER=["ipump", "ipump_drive", "ipump_res", "ipump_pcb"];
  const TIMELINE=[];
  const P=(lv,id)=>{const p=LEVELS[lv].parts.find(x=>x.id===id); if(!p) throw new Error('no part '+lv+'/'+id); return p;};
  const add=(id,t,p,d,u,k,sum)=>{SRC[id]={t,p,d,u,k,sum};};
  const F=(lv,id,text,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.facts.push([text,src]);};
  const S=(lv,id,co,region,role,conf,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.sup.push([co,region,role,conf,a]);};
  const ST=(lv,val,label,src)=>{if(!SRC[src])throw new Error('no src '+src); LEVELS[lv].stats.push([val,label,src]);};
  const T=(date,lv,text,src)=>{if(!SRC[src])throw new Error('no src '+src); TIMELINE.push([date,lv,text,src]);};

  add("i1","美敦力：MiniMed 780G 获 FDA 批准","Medtronic","2023-04-21","https://news.medtronic.com/2023-04-21-FDA-Approves-Medtronic-MiniMed-TM-780G-System-Worlds-First-Insulin-Pump-with-Meal-Detection-Technology-Featuring-5-Minute-Auto-Corrections","官方","血糖目标值最低可设为 100 mg/dL。");
  add("i2","美敦力：780G 接入 Instinct 传感器并用于 2 型糖尿病","Medtronic","2025-09-02","https://news.medtronic.com/2025-09-02-FDA-Clears-MiniMed-TM-780G-System-to-Enable-Integration-with-the-Instinct-Sensor,-Made-by-Abbott,-and-Approves-Use-in-Type-2-Diabetes","官方","FDA 许可与雅培制造的 Instinct 传感器集成。");
  add("i3","PR Newswire：MiniMed Fit 获 FDA 许可","MiniMed (PR Newswire)","2026-11-16","https://www.prnewswire.com/news-releases/fda-clears-minimed-fit--worlds-first-and-only-tubeless-insulin-pump-with-up-to-seven-day-wear-and-zero-interruptions-302940510.html","官方","公司首款无导管泵，最长 7 天免充电，300 单位储药。");
  add("i4","罗氏：Accu-Chek Solo 微泵获 CE 标志","Roche","2018-07-23","https://www.roche.com/media/releases/med-cor-2018-07-23","官方","将在奥地利、波兰、瑞士、英国试点商业化。");
  add("i5","MedTech Dive：Tandem Mobi 无导管 AID 获 FDA 许可","MedTech Dive","2026-11-16","https://www.medtechdive.com/news/tandem-wins-fda-clearance-for-tubeless-automated-insulin-delivery-system/874718/","媒体","为 2027 年上市做准备，与 Insulet、MiniMed 竞争。");
  add("i6","MedTech Dive：Twiist 扩展到 2 型糖尿病","MedTech Dive","2026-10-19","https://www.medtechdive.com/news/fda-clears-sequels-insulin-delivery-system-in-type-2-diabetes/833317/","媒体","FDA 把 510(k) 许可授予 DEKA，Sequel 负责销售。");
  add("i7","移宇科技：300U 贴片泵推进德国上市","Medtrum","2026-07-24","https://www.medtrum.com/news/medtrum-300u-tubeless-patch-pump-ddg-2026","官方","300 单位无导管贴片泵。");
  add("i8","GGBA：Ypsomed 出售糖尿病业务","Greater Geneva Bern area (GGBa)","2025-04-23","https://ggba.swiss/en/bern-based-ypsomed-pivots-with-chf-420-million-diabetes-unit-sale-to-tecmed/","媒体","YpsoPump 与 mylife Loop 业务转入 TecMed，与其贴片泵研发合并。");
  add("i9","JDST：胰岛素泵结构综述","Journal of Diabetes Science and Technology (PMC)","2018-08-02","https://pmc.ncbi.nlm.nih.gov/articles/PMC6313281/","媒体","Omnipod 用镍钛诺形状记忆合金丝驱动。");
  add("i10","JDST：Debiotech JewelPUMP","Journal of Diabetes Science and Technology (PMC)","2014-11","https://pmc.ncbi.nlm.nih.gov/articles/PMC4455475/","媒体","基于 MEMS 的贴片泵。");
  add("i11","JDST：JewelPUMP 每次脉冲剂量","Journal of Diabetes Science and Technology (PMC)","2014-11","https://pmc.ncbi.nlm.nih.gov/articles/PMC4455475/","媒体","每次 200 nl（0.02 单位），0–3 Hz。");
  add("i12","JDST：MEMS 泵流量误差","Journal of Diabetes Science and Technology (PMC)","2014-11","https://pmc.ncbi.nlm.nih.gov/articles/PMC4455475/","媒体","单次冲程也低于 5%。");
  add("i13","twiist：iiSure 声学测量","Sequel Med Tech (twiist)","2026-10-05","https://www.twiist.com/iisure-technology","官方","测量微剂量并快速发现堵塞。");
  add("i14","Health Tech Digital：医疗泵与微电机","Health Tech Digital","2025-05-16","https://healthtechdigital.com/powering-life-changing-medical-pumps-with-micromotors/","媒体","小型电机驱动机构把胰岛素从储药器推入体内。");
  add("i15","移宇科技：300U 储药器","Medtrum","2026-07-24","https://www.medtrum.com/news/medtrum-300u-tubeless-patch-pump-ddg-2026","官方","比常见 200U 贴片泵多 50% 容量。");
  add("i16","Pharmacy Times：Embecta 贴片泵获 FDA 许可","Pharmacy Times","2024-09-04","https://www.pharmacytimes.com/view/embecta-announces-fda-clearance-of-its-disposable-patch-pump-for-insulin-delivery-informed-by-the-unique-needs-of-people-with-type-2-diabetes","媒体","300 单位储药器，面向胰岛素用量高的 2 型糖尿病患者。");
  add("i17","Breakthrough T1D UK：YpsoPump 储药器","Breakthrough T1D UK","2025-06-27","https://breakthrought1d.org.uk/news/update-on-novorapid-pumpcart-supply-for-ypsopump-users/","媒体","玻璃储药器可提前灌装多个。");
  add("i18","JDST：输注针与软针","Journal of Diabetes Science and Technology (PMC)","2014-03","https://pmc.ncbi.nlm.nih.gov/articles/PMC4455397/","媒体","不锈钢针或植入后留置 Teflon 软针。");
  add("i19","JDST：堵塞检测","Journal of Diabetes Science and Technology (PMC)","2017-03-30","https://pmc.ncbi.nlm.nih.gov/articles/PMC5505439/","媒体","用算法分析压力上升并报警。");
  add("i20","JDST：MEMS 泵堵塞检测","Journal of Diabetes Science and Technology (PMC)","2014-11","https://pmc.ncbi.nlm.nih.gov/articles/PMC4455475/","媒体","高灵敏度应变片与压力微传感器。");
  add("i21","FDA：Tandem t:connect App 召回","U.S. Food and Drug Administration","2024-05-06","https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfres/res.cfm?id=206914","官方","App 反复崩溃导致过度蓝牙通信、泵电池耗电。");
  add("i22","JDST：Tandem Mobi 系统说明","Journal of Diabetes Science and Technology (PMC)","2024-11-25","https://pmc.ncbi.nlm.nih.gov/articles/PMC11590071/","媒体","Control-IQ 算法写在泵硬件里，CGM 直接通过蓝牙配对。");
  add("i23","FDA：Omnipod DASH 手持控制器召回","U.S. Food and Drug Administration","2022-11-15","https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfres/res.cfm?id=196402","官方","电池鼓包、漏液和过热，可能有火灾风险。");
  add("i24","FDA：MiniMed 630G/700 系列召回","U.S. Food and Drug Administration","2024-10-03","https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfres/res.cfm?id=209491","官方","跌落或碰撞可能损坏内部电子元件，缩短电池续航。");
  add("i25","美敦力：糖尿病业务警告信解除","Medtronic","2023-04-25","https://news.medtronic.com/2023-04-25-Medtronic-Diabetes-resolves-warning-letter,-clearing-path-for-future-innovations","官方","随整改推进，FDA 警告信解除。");
  add("i26","FLCube：微泰 Equil 贴片泵儿童适应症获批","FLCube","2025-09-25","https://flcube.com/microtech-medical-secures-nmpa-approval-for-equil-patch-insulin-pump-in-children-and-adolescents/","媒体","NMPA 批准用于 3–17 岁。");
  add("i27","MedTech Dive：CMS 拟将泵和 CGM 纳入竞争性招标","MedTech Dive","2025-08-08","https://www.medtechdive.com/news/cms-diabetes-bidding-tandem-insulet-dexcom/757182/","媒体","2025 年 6 月发布拟议规则。");
  add("i28","美敦力：2027 财年二季度业绩","Medtronic","2026-11-24","https://news.medtronic.com/2026-11-24-Medtronic-reports-second-quarter-fiscal-2027-results-performance-reflects-consistent-execution-across-the-portfolio","官方","2026 年 10 月 15 日完成糖尿病业务 MiniMed 分拆。");
  add("i29","新浪财经：微泰医疗 2025 年业绩","新浪财经","2026-07-30","https://cj.sina.com.cn/articles/view/7651844612/1c815e20402001xla4","媒体","营收 6.61 亿元，同比增长 91.2%，首次全年盈利。");
  ST("ipump","300 单位","MiniMed Fit 储药量（公司公告）","i3");
  ST("ipump","7 天","MiniMed Fit 免充电佩戴时长（公司公告）","i3");
  ST("ipump","6.61 亿元","微泰医疗 2025 年营收（媒体）","i29");
  ST("ipump","3–17 岁","微泰 Equil 新增适应症年龄（媒体）","i26");
  ST("ipump_drive","200 nl","JewelPUMP 单次脉冲剂量（学术综述）","i11");
  ST("ipump_drive","<5%","MEMS 泵流量误差（学术综述）","i12");
  ST("ipump_drive","0–3 Hz","JewelPUMP 脉冲频率（学术综述）","i11");
  ST("ipump_res","+50%","300U 对比 200U 贴片泵储药量（公司自述）","i15");
  ST("ipump_res","300 单位","Embecta 贴片泵储药器（媒体）","i16");
  F("ipump","top_shell","MiniMed Fit 是该公司首款无导管胰岛素泵，最长 7 天不用充电也不用换药仓，储药 300 单位。","i3");
  F("ipump","top_shell","Tandem Mobi 无导管自动胰岛素输注系统获 FDA 许可，公司为 2027 年上市做准备。","i5");
  F("ipump","top_shell","罗氏 Accu-Chek Solo 微泵系统获 CE 标志，在奥地利、波兰、瑞士和英国试点商业化。","i4");
  F("ipump","controller","FDA 对 Omnipod DASH 手持控制器发布召回：电池可能鼓包、漏液和极度过热，有火灾风险。","i23");
  F("ipump","battery","FDA 召回通告称，MiniMed 630G、700 系列泵跌落或碰撞后，内部电子元件可能受损，缩短电池续航。","i24");
  F("ipump","controller","Tandem 的 iOS App 反复崩溃重启，引发过度蓝牙通信，可能耗尽泵电池并让泵提前关机。","i21");
  F("ipump","cannula","胰岛素经皮输注靠不锈钢针，或在植入时拔出钢针后留置的 Teflon 软针。","i18");
  F("ipump","drive","Omnipod 用镍钛诺形状记忆合金丝驱动泵送。","i9");
  F("ipump","reservoir","Embecta 获 FDA 许可的一次性贴片泵带 300 单位储药器，面向胰岛素用量较高的 2 型糖尿病患者。","i16");
  F("ipump","pcb","Tandem Mobi 的 Control-IQ 算法写在泵硬件里，CGM 直接与泵通过蓝牙配对通信。","i22");
  F("ipump_drive","motor","传统和便携胰岛素泵多用小型电机驱动机构，把胰岛素从储药器经导管推入皮下。","i14");
  F("ipump_drive","motor","另一条路线是 Omnipod 的镍钛诺形状记忆合金丝：电流加热金属丝，使其在两种形态间切换来驱动泵。","i9");
  F("ipump_drive","frame","Debiotech 的 JewelPUMP 是基于 MEMS 微泵的贴片泵。","i10");
  F("ipump_drive","pushrod","JewelPUMP 每次脉冲输注 200 nl（0.02 单位）胰岛素，频率 0 到 3 Hz。","i11");
  F("ipump_drive","encoder","综述称 MEMS 泵即使单次冲程、小剂量、短时间，流量误差也低于 5%。","i12");
  F("ipump_drive","force_sensor","Twiist 用 iiSure 声学技术测量到微剂量级的输注量，并快速发现堵塞。","i13");
  F("ipump_drive","force_sensor","MEMS 泵内的高灵敏应变片和压力微传感器能快速发现导管堵塞。","i20");
  F("ipump_res","barrel","移宇 300U 贴片泵的储药器比常见 200U 贴片泵大 50%，外形仍是贴身无导管。","i15");
  F("ipump_res","barrel","YpsoPump 的储药器是玻璃材质，可以提前灌装好几个。","i17");
  F("ipump_res","barrel","Embecta 称现有贴片泵的储药量可能不够部分 2 型糖尿病患者用满三天。","i16");
  F("ipump_res","needle","软针输注时，植入用的钢针在植入后拔出，留下 Teflon 软针。","i18");
  F("ipump_res","fluid_path","无论渐进还是急性堵塞，都可以用算法分析压力上升并发出堵塞报警。","i19");
  F("ipump_pcb","radio","Tandem App 崩溃循环引发过度蓝牙通信，会让泵耗电加快甚至提前关机。","i21");
  F("ipump_pcb","mcu","Tandem Mobi 把 Control-IQ 算法写在泵硬件里。","i22");
  F("ipump_pcb","pmic","跌落或碰撞可能损坏 MiniMed 630G、700 系列泵的内部电子元件，导致电池续航缩短。","i24");
  F("ipump_pcb","pressure_ic","胰岛素泵通过压力上升判断堵塞，再由算法触发报警。","i19");
  S("ipump","top_shell","Insulet","美国","Omnipod 贴片泵","B","i9");
  S("ipump","top_shell","Tandem Diabetes Care","美国","Mobi、t:slim X2","B","i5");
  S("ipump","top_shell","MiniMed（原美敦力糖尿病业务）","美国","MiniMed 780G、Fit","A","i3");
  S("ipump","top_shell","罗氏","瑞士","Accu-Chek Solo 微泵","A","i4");
  S("ipump","top_shell","Ypsomed / TecMed","瑞士","YpsoPump（已转入 TecMed）","B","i8");
  S("ipump","top_shell","Embecta","美国","一次性贴片泵","B","i16");
  S("ipump","top_shell","Sequel Med Tech / DEKA","美国","Twiist AID 系统","B","i6");
  S("ipump","top_shell","移宇科技（Medtrum）","中国","无导管贴片泵","A","i7");
  S("ipump","top_shell","微泰医疗","中国","Equil 贴敷式胰岛素泵","B","i26");
  S("ipump_drive","frame","Debiotech","瑞士","MEMS 微泵","B","i10");
  S("ipump_drive","force_sensor","DEKA","美国","iiSure 声学测量（Twiist）","B","i6");
  T("2014-11","tech","Debiotech MEMS 贴片泵 JewelPUMP 见于综述。","i10");
  T("2018-07","product","罗氏 Accu-Chek Solo 微泵获 CE 标志。","i4");
  T("2022-11","reg","FDA 对 Omnipod DASH 手持控制器发布召回。","i23");
  T("2023-04","product","MiniMed 780G 获 FDA 批准。","i1");
  T("2023-04","reg","美敦力糖尿病业务的 FDA 警告信解除。","i25");
  T("2024-05","reg","FDA 发布 Tandem t:connect App 召回。","i21");
  T("2024-09","product","Embecta 300 单位一次性贴片泵获 FDA 许可。","i16");
  T("2024-10","reg","FDA 对 MiniMed 630G/700 系列发布召回。","i24");
  T("2025-04","ind","Ypsomed 把糖尿病业务出售给 TecMed。","i8");
  T("2025-06","reg","CMS 拟将胰岛素泵和 CGM 纳入竞争性招标。","i27");
  T("2025-09","product","MiniMed 780G 获准接入 Instinct 传感器并用于 2 型糖尿病。","i2");
  T("2025-09","product","微泰 Equil 贴片泵获批用于 3–17 岁。","i26");
  T("2026-07","product","移宇 300U 无导管贴片泵推进德国上市。","i7");
  T("2026-07","ind","微泰医疗 2025 年营收 6.61 亿元，首次全年盈利。","i29");
  T("2026-10","ind","美敦力完成糖尿病业务 MiniMed 分拆。","i28");
  T("2026-10","product","Twiist 获 FDA 许可用于 2 型糖尿病成人。","i6");
  T("2026-11","product","MiniMed Fit 无导管泵获 FDA 许可。","i3");
  T("2026-11","product","Tandem Mobi 无导管 AID 获 FDA 许可。","i5");
  TOPICS.ipump={id:"ipump",name:"胰岛素贴片泵",en:"Insulin patch pump",root:"ipump",main:{"ipump": "ipump_drive"},tl:{"product": "产品与获批", "tech": "技术", "reg": "监管与支付", "ind": "产业"},tlTitle:"从丝杠泵到无导管贴片泵",tlSpan:"2014 年 – 2026 年 11 月",SRC,LEVELS,ORDER,TIMELINE};
})();
