/* 课题：心脏起搏器。骨架在前，事实与供应商在后用 F()/S()/ST()/T() 逐条填入，每条引文都由程序回原文核对过。 */
(function(){
  const SRC={};
  const part=(id,name,en,qty,blurb,chain,take,drill)=>({id,name,en,qty,blurb,facts:[],chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup:[],rep:[],take,drill});
  const LEVELS={
   pacer:{name:"心脏起搏器系统",en:"Cardiac Pacemaker System",scale:"示意模型，通用造型，未按真实尺寸",view:[.55,.3,.8],
    intro:"拆开一套心脏起搏系统，可以看到传统有导线和无导线两种路线。传统方案把脉冲发生器埋在皮下，经头座接出两根细长导线伸进心房和心室，把微弱电脉冲送到心肌。无导线方案把整机缩成一枚小胶囊直接留在心腔里，体外再配程控头无线读写参数。",
    stats:[],
    parts:[
     part("can","脉冲发生器机壳","Pulse Generator Can","1 个","起搏器的主舱，全密封钛壳里装着电池和控制电路，负责按节奏发出微弱电脉冲。难点在于把外壳做薄做轻，同时多年泡在体液里完全不渗漏、不引起排异。",["医用纯钛薄板、特种锂电池、超低功耗芯片", "外壳深冲压成型、内部电路装联、激光气密焊", "传统起搏器整机总装与检测"],"这是整机价值最高的部分，电池续航基本决定更换周期。外壳密封工艺与微功耗设计，是拉开产品代差的关键。","pacer_gen"),
     part("header","头座","Header","1 个","装在金属机壳顶部的半透明接口块，像插座一样把两根导线牢牢连到内部电路。难点在于接口极小，既要反复插拔接触稳固，又要彻底隔绝体液防漏电。",["医用环氧树脂或聚氨酯、金属弹簧触点、硅胶塞", "金属触点预埋、真空灌封浇注、微孔精密修整", "脉冲发生器顶部粘接封装"],"看似只是个透明塑料接头，却直接关系长期导电和通信稳定。接口高度标准化，但各家防气泡与防渗水工艺差别很大。"),
     part("lead_ra","心房导线","Atrial Lead","1 根","从发生器伸进右心房的细软导线，末端自带弯曲定型，方便顺势贴合心房内壁。难点在于既要极细极柔顺，又要常年随心跳反复弯折而不断裂、不脱位。",["医用合金微细丝、硅胶与聚氨酯管、贵金属电极", "多股细丝绕线、同轴穿管挤出、弯头定型与焊接", "双腔起搏器整机系统配套"],"导线常被当作配角，却是整套系统最容易出故障的一环。长期抗疲劳寿命和便于后期移除的设计，是行业持续打磨的重点。"),
     part("lead_rv","心室导线","Ventricular Lead","1 根","穿过心房探到右心室底部的核心通道，一边把刺激脉冲送过去，一边传回心脏自身电信号。它跨过瓣膜受力最大，抗弯曲疲劳和绝缘耐磨的考验最严苛。",["高韧性医用合金丝、高分子绝缘管、贵金属电极", "螺旋导体绕制、多层绝缘包覆、电极微焊与检漏", "起搏器整机系统配套总装"],"行业里大部分长期可靠性风险都集中在心室导线上。细径化、耐折断以及适应强磁场检查的能力，是分辨工艺水准的分水岭。","pacer_lead"),
     part("tip_electrode","心室导线先端电极","Ventricular Tip Electrode","1 个","导线最末端直接贴着心肌的小金属头，电脉冲就从这里传进心脏。表面通常做成细密多孔结构，既放大有效接触面积，又减少局部长疤，省电是最大难题。",["高纯铂铱合金微件、氮化钛或氧化铱镀层材料", "超精密微车削、多孔表面烧结镀膜、激光微焊", "心室电极导线远端总成"],"电极头虽小，却直接决定每次放电要耗掉多少电量。表面多孔涂层工艺越成熟，整台起搏器的续航就能被拉得越长。"),
     part("suture_sleeve","缝合套","Suture Sleeve","1 至 2 个","套在导线靠近机壳处的一小截弹性软管，用来把导线稳妥固定在皮下，防止拉扯移位。难点在于软硬必须恰到好处，绑紧时不滑脱，又绝不能勒伤里面的导线。",["医用级高纯硅橡胶原料、显影填料、脱模助剂", "精密模压或注塑成型、防滑沟槽修整、弹性检测", "电极导线体外总成装配"],"单件成本很低，可一旦偏硬勒破绝缘层就会导致整条导线失效。大厂往往在开槽纹理和弹性配方上攒下了大量细节经验。"),
     part("leadless","无导线起搏器","Leadless Pacemaker","1 枚","把电池、芯片和电极全部塞进胶囊大小的一体机里，省掉皮下机壳和长导线，直接锚定在右心室。最大难点是极致微缩，要在极小空间兼顾多年续航与牢靠固定。",["微型高密电池、定制低功耗芯片、钛微管、镍钛丝", "高密度立体微装配、微激光气密焊、全检老化", "经导管专用输送系统配套"],"这是起搏器领域迭代最快的方向，直接绕开了导线折断和机壳囊袋问题。微缩制造与长期可靠性的工程门槛极高。","pacer_leadless"),
     part("programmer","程控头","Telemetry Wand","1 个","放在胸口皮肤外的圆盘探头，负责隔着皮肤与体内起搏器无线对话，读取运行记录并调整工作参数。难点在于信号穿过人体衰减快，必须抗干扰且通信可靠。",["磁感应绕线线圈、射频收发芯片、医用塑料壳体", "线圈精密绕制、电路板贴片装联、壳体封合校准", "配套体外程控仪主机系统"],"程控头连着各家独有的软件和通信协议，不同品牌互不兼容。谁的程控工具顺手稳定，下游机构切换供应商的成本就越高。"),
     part("heart","心脏轮廓","Heart","1 颗","图中用半透明轮廓标出心脏位置，用来看清两根导线和无导线胶囊分别落在心房和心室哪里。心脏日夜跳动、体液湿咸且空间局促，给所有植入件定下严苛条件。",["人体天然器官，不涉及工业上游原料", "非工业制造，形成持续跳动与湿润传导环境", "起搏系统最终植入工作的宿主环境"],"起搏器上几乎所有昂贵材料和苛刻工艺，都是为了适应这颗不停跳动的心脏。读懂它的力学与电学环境，才算读懂整机设计。")
    ]},
   pacer_gen:{name:"脉冲发生器",en:"Pulse Generator",scale:"示意模型，脉冲发生器拆开",view:[.55,.3,.8],
    intro:"把扁圆角的脉冲发生器沿前后外壳剖开，能看见紧凑的分层布局。半圆形电池占去大半空间，紧挨着装满微功耗芯片的混合电路板和几颗储能电容。机壳顶部一排馈通针穿过陶瓷座连入头座，旁边还嵌着射频天线、磁感应元件和加速度传感器。",
    stats:[],
    parts:[
     part("can_shell","钛机壳","Titanium Can","2 片","两片冲压成型的纯钛浅盘，对扣后沿边缘激光焊死，把脆弱电子件与潮湿人体彻底隔开。难点是壳壁极薄却要抗压不变形，焊缝还得做到极细气体分子都渗不进去。",["高纯度医用纯钛薄板、精密冲压模具材料", "多道次深冲压成型、切边抛光、洁净室激光气密焊", "脉冲发生器整机密封封装"],"壳体本身还常兼作回路电极。超薄深冲压不断裂、焊缝无微孔且边角圆润顺滑，非常考验精密金属成形与激光焊功底。"),
     part("battery","电池","Battery","1 块","占去机壳大半容积的定制医用锂电池，经两条金属极耳供电。它不能充电，必须极平稳地缓释放电多年，快耗尽时电压还要平缓下滑以便提前预警，极难兼顾。",["高纯锂负极、专用正极材料、特种电解质、钛壳", "超干房配料封装、异形激光焊封、长期老化筛选", "脉冲发生器机芯动力总装"],"整机服役年限几乎全压在这块电池上。它不像消费电池拼快充功率，拼的是极低自放电率和多年不漏液不鼓包的绝对稳健。"),
     part("hybrid","混合电路板","Hybrid Circuit","1 块","起搏器的大脑，在多层微型基板上集成了定制低功耗芯片和精密走线，负责识别微弱心电并决定何时放电。难点在于把待机功耗压到极低，同时扛住强电磁干扰。",["多层陶瓷或高密基板、定制超低功耗芯片、微阻容", "裸芯片贴装、极细金丝键合、整板老化测试", "脉冲发生器核心机芯总装"],"这是整机技术含金量最集中的环节。普通消费芯片达不到极低待机功耗与超高可靠要求，主流厂商大多自己主导芯片架构设计。"),
     part("capacitor","电容","Capacitor","2 至 3 个","电路板上的储能和滤波小件，先把电池细水长流的电能攒住，再按设定节奏瞬间放出干净脉冲并滤掉杂波。难点在于体积极小却要漏电微乎其微，绝不能暗中偷电。",["医用级高纯陶瓷粉或钽粉、贵金属电极浆料", "多层叠片烧结成型、端电极处理、极低漏电筛选", "混合电路板表面精密贴装"],"普通工业电容哪怕多漏一点点电，都会把整机寿命拖垮一大截。植入级超低漏电电容的全球合格供应商屈指可数，议价力很强。"),
     part("feedthrough","馈通","Feedthrough","1 排","钛壳顶部一排细金属针，穿过陶瓷座把内部电路连到外部头座。它既是导电桥梁，又是挡住体液和外来高频干扰的关口，金属与陶瓷高温烧结封严且不裂极难做到。",["氧化铝或蓝宝石陶瓷、铂铱或铌引线针、钛法兰", "陶瓷表面金属化、高温真空钎焊、滤波集成与检漏", "钛机壳顶部激光焊接密封"],"馈通是植入器械最精密的咽喉部件之一。随着防强磁场干扰成为主流标配，带滤波功能的复合馈通单价高、稳定量产的厂家很少。"),
     part("header_block","头座主体","Header Block","1 个","半透明高分子模压块，内部留出精密长孔道并埋入环形金属触点，专门承接导线插头。难点是内部孔道与触点位置必须严丝合缝，灌封成型时绝不能留气泡或微裂纹。",["医用级环氧树脂或聚氨酯、贵金属弹性触点环", "触点定位装夹、真空脱泡灌封注塑、孔道精密修整", "与钛机壳和馈通针粘接封装"],"透明设计不只是为了好看，而是方便装接时肉眼确认导线插头有没有顶到底。长期浸泡不变黄变脆，是上游医用树脂的看点。"),
     part("setscrew","紧定螺钉","Setscrew","2 颗","藏在头座侧孔里的微小金属螺钉，用来把插进孔道的导线插针紧紧压牢，既锁死位置又保证稳固导电。难点在于螺纹极细，拧紧时手感扭矩要准，不能滑丝或咬死。",["医用级钛合金或钴铬合金精密细棒材", "精密纵切车削、微细螺纹滚压、表面钝化防松处理", "头座内部金属锁紧块装配"],"别看只是两颗米粒大小的螺丝，一旦松动就会造成起搏信号断续。微小医用紧固件对加工一致性和无毛刺清洁度要求极严。"),
     part("seal_plug","螺钉密封塞","Seal Plug","2 个","盖在紧定螺钉孔外的微小弹性圆塞，中间藏着一道自闭微切口。专用工具插进去拧完螺丝拔出后，切口要自己严密合拢，把体液彻底挡在外面，防止头座内部短路。",["高回弹医用级液态硅橡胶原料与表面处理剂", "微型精密注塑成型、受控预切口加工、粘接面活化", "头座螺钉孔外口密封粘接"],"这个小胶塞把防水密封和可拧动操作统一起来。它考验的是硅胶常年不老化塌陷的配方功底，属于典型的隐形精密辅件。"),
     part("antenna","射频天线","RF Antenna","1 段","嵌在透明头座里的弯折金属细线，专门绕开屏蔽信号的钛机壳，用来和体外程控仪或居家监测盒无线传数据。难点是在狭小头座里兼顾稳定收发效率与极低通信耗电。",["医用贵金属或铜合金微细线材、薄绝缘包覆层", "精密弯折定型、天线阻抗调谐、头座预埋与焊接", "头座灌封集成与整机射频校准"],"随着远程居家随访普及，起搏器早就不只靠贴身磁感应传数据。高效微型射频天线配合低功耗通信协议，已成为新一代机型标配。"),
     part("reed","磁感应元件","Magnetic Sensor","1 个","装在电路板上的细长磁敏感开关，平时几乎不耗电，一旦体外放上磁铁便立刻触发预设检测或安全模式。难点是触发区间卡得准，既防日常磁铁误动，又保关键时灵敏。",["磁性合金微簧片或固态磁传感芯片、微封装管壳", "微型封装焊接、磁触发阈值逐颗校准、抗冲击筛选", "混合电路板表面精密贴装"],"过去多用机械舌簧开关，如今为了适应强磁场检查环境，越来越多机型转向固态磁传感芯片。小小开关折射出整机防磁升级趋势。"),
     part("accel","加速度传感器","Accelerometer","1 颗","贴在电路板上的微型运动感应芯片，能判断人是在静坐、走路还是爬楼梯，让起搏器自动快慢调节频率。难点在于耗电极微，还得精准分清真实活动和乘车路面颠簸。",["硅基微机电传感晶圆、压电敏感元件、微型基板", "晶圆微细刻蚀、微型封装、低功耗信号标定", "混合电路板核心传感模块贴装"],"这颗传感器让起搏器从固定节拍器变成随机应变的节律器。硬件本身已高度成熟，真正分出高下的是背后的滤噪与识别算法。")
    ]},
   pacer_lead:{parent:"pacer",name:"电极导线",en:"Pacing Lead",scale:"示意模型，导线剖开放大",view:[.55,.3,.8],
    intro:"把细长的心室电极导线剖开，才能看清它并非普通电线，而是层层嵌套的同轴精密缆线。左端插头带插针与密封环插入头座，中段外绝缘层下套着外导体细缆、内绝缘管与内导体螺旋线圈，右端集中了环电极、先端电极、固定结构及激素释放环。",
    stats:[],
    parts:[
     part("connector_pin","插头针","Connector Pin","1 根","导线最左端的金属插针，直接插进脉冲发生器头座孔道里，负责传导起搏电流。难点在于尺寸公差必须严格符合国际通用接口标准，既不能过紧难插，又不能松动虚接。",["医用不锈钢或镍钴铬钼合金精密细棒材", "高精度自动车削、中空通孔加工、抛光与激光焊", "电极导线近端插头总成装配"],"导线插头高度遵循统一国际接口标准，使不同厂家的导线与主机可以互配。对制造厂来说，这考验的是大批量下的极高尺寸一致性。"),
     part("sealing_rings","密封环","Sealing Rings","几道","套在近端插头外圈的几道细小弹性凸环，插入头座后靠它们把触点之间和外界体液严密隔开。难点是摩擦阻力要适中，既能顺滑插到底，又能常年保持紧密贴合不渗水。",["医用级高纯硅橡胶原料、表面润滑改性助剂", "多腔精密模压成型、低温去毛边修整、光学全检", "电极导线近端插头套合装配"],"别看只是插头上的几道小胶圈，一旦密封失效渗入体液就会引发触点短路。它的价值全落在长期回弹保持与极低不良率上。"),
     part("outer_insulation","外绝缘层","Outer Insulation","1 层","包在整根导线最外面的柔韧软管，用来隔绝血液防漏电并扛住血管与组织摩擦。难点在于管径极细还要顺滑耐磨，常年泡在温热体液里绝不能变硬、龟裂或被磨穿。",["医用硅橡胶、特种聚氨酯或硅聚氨酯共聚粒子", "精密微管挤出、壁厚在线激光测控、表面润滑处理", "电极导线整线同轴外层包覆"],"行业历史上多次大规模导线隐患，根源都出在外绝缘层老化磨破。特种共聚高分子配方掌握在少数上游化工巨头手里，话语权很强。"),
     part("coil","内导体线圈","Inner Conductor Coil","1 根","用极细合金丝像弹簧一样螺旋绕成的导电芯，连通先端电极，中空通道还能穿过引导钢丝。螺旋结构让它经得住心跳反复弯折，难点是绕线均匀且兼顾低电阻与耐疲劳。",["高韧性镍钴铬钼合金细丝、镀银复合金属芯线", "多股精密卷簧、热定型去应力、疲劳测试", "电极导线内腔同轴穿装总成"],"把导电好和极耐弯折合进头发丝般细的复合丝里，是冶金与拉丝的硬功夫。医用特种微细合金丝长期由少数老牌金属厂主导。"),
     part("cable","外导体","Outer Conductor Cable","1 束","由多股极细合金丝绞合而成的导电细缆，铺在内绝缘层外侧，把环电极的回路信号传回主机。它既要极细以压缩导线外径，又要耐得住长期扭转拉伸而不断股。",["超细医用镍钴铬钼合金丝、银芯复合导电微丝", "多股微丝精密绞合、恒定张力控制、断丝在线检测", "电极导线外层回路导体装配"],"导线越做越细是大方向，多股细缆比粗线圈更省空间也更耐拉。谁能把极细绞线的良率和抗疲劳做稳，谁就能把外径压得更小。"),
     part("inner_insulation","内绝缘层","Inner Insulation","1 层","隔在内导体线圈和外导体之间的超薄绝缘管，防止两路金属导体在持续弯折挤压中互相碰触短路。难点是管壁极薄，却要扛住内侧螺旋线圈常年摩擦而不出现微针孔。",["医用级氟塑料树脂、特种耐磨聚氨酯微管料", "超薄壁精密微挤出、高频火花检漏、同轴套合", "电极导线内部双层绝缘隔离"],"外绝缘层破损漏向人体，内绝缘层磨穿则是内部两极直接短路。氟塑料薄管耐磨又顺滑，能稳定控住极薄壁厚的微管挤出厂不多。"),
     part("ring_electrode","环电极","Ring Electrode","1 个","套在导线远端前侧的一圈金属环，与最末端的先端电极配成一对形成局部回路。这样既能更清晰地捕捉心脏微弱自身电信号，又能有效减少肌肉杂波和外来电磁干扰。",["高纯铂铱合金无缝微管、低极化导电涂层材料", "精密微管切割、表面微蚀镀膜、激光焊接", "电极导线远端电极段组装"],"双极起搏已是行业主流，环电极虽不如先端电极显眼，却直接关系感知准确度。贵金属微管加工与微焊接对良率控制很敏感。"),
     part("tip_electrode","先端电极","Tip Electrode","1 个","导线最末端的小圆头电极，直接贴在心室内壁放电并监听心跳。难点在于把微小金属头做成细密多孔表面，既要省电不拖累电池续航，又要常年浸泡体液不被腐蚀。",["医用铂铱合金棒材、氮化钛或氧化铱涂层靶材", "超精密微车削、细密多孔镀膜烧结、内腔激光焊", "电极导线最远端封装总成"],"电极与心肌交界这小小一点，决定了整套系统的能耗效率。各家在表面多孔微结构和低极化涂层上各有秘方，属于深厚工艺积累。"),
     part("helix","主动固定螺旋","Active Fixation Helix","1 枚","可从导线先端旋出的极细金属小螺旋针，像微缩开瓶器一样把电极稳妥锚在选定的心室内壁位置。难点是伸缩顺滑不卡滞，既要勾得牢，又不能因过硬损伤薄壁组织。",["高弹性铂铱合金或不锈钢微丝、微型驱动轴件", "微细螺旋精绕、尖端磨削、伸缩扭矩测试", "主动固定型电极导线远端装配"],"主动固定让导线不再局限于心室底部，可以选在更贴合天然传导通路的位置。随着生理性起搏兴起，精密螺旋导线占比持续抬升。"),
     part("tines","被动固定翼","Passive Fixation Tines","几片","长在先端电极后方的几片柔软小翼，张开时像小锚一样挂住心室底部的天然肌小梁网，稳住电极位置。难点在于软硬和角度拿捏精准，送入时贴身收拢，到位后牢靠张开。",["医用级高韧性硅橡胶或聚氨酯弹性体材料", "微小异形精密模压、一体化包覆成型、拉拔检测", "被动固定型电极导线远端封装"],"被动固定结构简洁、验证历史久，至今仍有稳定份额。尽管新趋势偏爱主动螺旋，经典翼片在成本和成熟度上依然有稳固位置。"),
     part("steroid","激素释放环","Steroid Eluting Ring","1 个","紧挨着先端电极的小药环，用混入微量抗炎成分的硅胶制成，植入后会极缓慢地向外渗出。它专门抑制电极周围长出厚疤痕组织，避免疤痕挡住电流导致能耗飙升。",["医用硅橡胶载药基体、微量抗炎类固醇原料药", "药械精准共混、微模压成型、体外缓释曲线检测", "电极导线先端电极旁精密嵌装"],"这是药械结合的经典巧思，如今几乎成了起搏导线标配。它把起搏能耗稳在了低位，同时也让导线跨入了药品稳定性监管的高门槛。")
    ]},
   pacer_leadless:{parent:"pacer",name:"无导线起搏器",en:"Leadless Pacemaker",scale:"示意模型，沿轴线拆开",view:[.55,.3,.8],
    intro:"把胶囊大小的无导线起搏器沿轴线拆开，能看见高度浓缩的机电布局。最外层是一体钛外壳，上面自带环状阳极；右端集中了阴极圆头、激素释放件和一圈弯曲固定爪；腔内后半段塞着圆柱微型电池，前半段叠放着专用芯片板、加速度传感器和电容，尾端留有回收对接钮。",
    stats:[],
    parts:[
     part("shell","钛外壳","Titanium Shell","1 个","胶囊形无缝钛合金薄壁管，把电池和微芯片全密封在内，直接泡在流动心腔血液中工作。难点是管壁做到极薄省空间，同时扛住血流冲刷、气密焊牢并贴好绝缘膜。",["医用高纯钛薄壁微管、生物相容绝缘涂层材料", "微管精密拉拔切削、绝缘层镀膜、微激光气密焊", "无导线起搏器整机总装封装"],"传统机壳靠两片冲压对扣，胶囊外壳则靠超薄微管精密封头。体积压到极致后，壳壁每省下一点厚度，都能直接换算成宝贵电池容量。"),
     part("cathode","阴极","Cathode","1 个","胶囊最前端的小圆头电极，直接贴在心室内壁释放电脉冲，相当于把原来长导线末端的电极直接做在机身头上。难点是面积极小却要低耗省电，且微馈通封口绝不渗液。",["高纯铂铱合金微件、氮化钛镀层、微型陶瓷绝缘座", "超精密微加工、多孔镀膜处理、微馈通钎焊检漏", "无导线胶囊先端封装总成"],"省掉长导线后，整机唯一直接向心肌放电的点就在这枚小圆头。它的多孔涂层与微密封工艺，直接决定胶囊能否实现足够长的寿命。"),
     part("anode","阳极环","Anode Ring","1 圈","钛外壳中段特意裸露的一圈金属带，壳体其余部分覆有绝缘层，它和前端阴极共同组成回路。难点在于裸露金属与绝缘膜交界边缘必须服帖致密，长期泡在血液里不起皮。",["医用钛外壳基体、高分子气相沉积绝缘涂层", "壳体局部精密遮蔽、绝缘膜沉积、激光选区剥离", "无导线钛外壳表面功能化处理"],"把阳极直接做在胶囊外壳上，省去了整套独立连线件。看似只是留出一圈没涂覆的金属，实则考验超薄绝缘膜在血液里的长年附着力。"),
     part("tines","固定爪","Fixation Tines","几根","装在胶囊前端的几根弯曲细金属爪，通常用超弹性镍钛记忆合金做成。收在导管里时能被拉直，推出后瞬间弹回弯钩勾住心肌，难点是弹力精准、耐疲劳且不损伤组织。",["高纯医用镍钛记忆合金微管或薄片材料", "飞秒激光精密刻切、高温模具热定型、电解抛光", "无导线胶囊先端锚定总成装配"],"这几根细爪决定胶囊能否在剧烈收缩的心室里常年稳住不掉。镍钛合金热定型工艺与长期疲劳寿命验证，是无导线锚定路线的看点。"),
     part("battery","微型电池","Miniature Battery","1 节","塞进胶囊后半段的细长圆柱特种锂电池，占掉约一半机身长度。在比传统电池小得多的容积里，既要塞入尽量高的电量，又要常年极低自放电，并经得住高密封口不胀气。",["高密医用锂正负极材料、超薄隔膜、微钛壳", "微型卷绕装芯、超干房精密注液、微激光气密焊", "无导线起搏器动力舱总装"],"无导线方案最大的工程制约就是电池容积骤减。如何在微小圆筒里榨出更长续航，是各大厂商比拼电化学体系与微封工艺的主战场。"),
     part("asic","专用芯片与电路","ASIC & Hybrid Circuit","1 块","浓缩到微小圆片或窄条上的高度集成电路，把感知、逻辑、通信和脉冲输出全部合进极少几颗定制芯片。难点是把体积和功耗压到极限，功耗每降一点就能多换不少续航。",["超低功耗定制混合信号芯片、微型高密多层基板", "晶圆级微小倒装封装、立体高密叠装、老化全检", "无导线胶囊前端电子舱装联"],"传统机型的电路板根本塞不进胶囊，必须靠高度集成的专用芯片做极致减法。芯片功耗哪怕只压下一点，就能直接弥补小电池短板。"),
     part("accel","微型加速度传感器","Micro Accelerometer","1 颗","贴在微型电路板上的超小运动感应芯片，装在跳动的心室里既感人体活动，还能滤出心房收缩传来的微弱机械震动，帮单枚胶囊跟上心房节奏。难点是抗杂音与极低功耗。",["超微型硅基微机电传感晶圆、低功耗调理芯片", "晶圆微加工、微型倒装封装、多向灵敏度标定", "无导线专用电路板传感模块贴装"],"没有心房导线时，靠这颗小传感器去听心房机械跳动，是无导线实现房室同步的巧思。硬件之外，信号提取算法才是拉开差距的地方。"),
     part("dock","回收对接钮","Retrieval Feature","1 个","做在胶囊最尾端的小圆钮，像一个预留的迷你扣头，需要调位或后期取出时，专用套索能准确套住并拉回。难点是造型光滑圆润不刮伤血管，又要足够结实扛住拉扯。",["高强度医用钛合金精密细棒材", "微小异形精密车铣、表面镜面抛光、尾端激光焊", "无导线胶囊尾端结构总成"],"早期无导线胶囊常被担忧到期难取出，尾端对接钮正是为了补上后期回收这一环。它与专用回收导管的配合，很考验系统工程功底。"),
     part("steroid","激素释放件","Steroid Eluting Element","1 个","紧贴前端阴极嵌装的微型缓释药环，植入后持续放出极微量抗炎成分，减少接触点周围长出厚疤痕。对电量本就金贵的无导线胶囊来说，压低疤痕阻力等于直接延长寿命。",["医用硅橡胶载药基体、微量抗炎类固醇原料药", "微量精准共混、超微型模压、缓释与无菌检验", "无导线胶囊阴极外周精密嵌装"],"相比传统导线，无导线胶囊对低能耗更加敏感，这枚微小药环几乎不可或缺。把微量载药做到每批次高度一致，工艺控制相当严苛。"),
     part("capacitor","微型电容","Miniature Capacitor","1 个","紧挨芯片塞进胶囊的小圆柱电容，负责在每次发脉冲前蓄电并利落输出，同时保护脆弱芯片免受电压波动冲击。难点在于把超低漏电和高容值压缩进极窄的圆筒截面里。",["医用级高比容钽粉或特种陶瓷介质、微金属壳", "微圆柱芯体烧结、精密密封封装、极低漏电筛检", "无导线前端电子舱紧凑装配"],"为了给电池腾出空间，胶囊电容不仅极省电，外形还得贴合圆筒腔体。特种微型植入电容供应链高度集中，全球能稳供的厂家很少。")
    ]}
  };
  const ORDER=["pacer", "pacer_gen", "pacer_lead", "pacer_leadless"];
  const TIMELINE=[];
  const P=(lv,id)=>{const p=LEVELS[lv].parts.find(x=>x.id===id); if(!p) throw new Error('no part '+lv+'/'+id); return p;};
  const add=(id,t,p,d,u,k,sum)=>{SRC[id]={t,p,d,u,k,sum};};
  const F=(lv,id,text,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.facts.push([text,src]);};
  const S=(lv,id,co,region,role,conf,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.sup.push([co,region,role,conf,a]);};
  const ST=(lv,val,label,src)=>{if(!SRC[src])throw new Error('no src '+src); LEVELS[lv].stats.push([val,label,src]);};
  const T=(date,lv,text,src)=>{if(!SRC[src])throw new Error('no src '+src); TIMELINE.push([date,lv,text,src]);};

  add("p1","美敦力：Micra 获 FDA 批准","Medtronic","2016-04-06","https://news.medtronic.com/2016-04-06-FDA-Approves-Worlds-Smallest-Pacemaker-for-U-S-Patients","官方","首个获 FDA 批准的微型化起搏产品。");
  add("p2","美敦力：Micra AV2/VR2 获 FDA 批准","Medtronic","2023-05-01","https://news.medtronic.com/2023-05-01-Medtronic-receives-FDA-approval-for-its-next-generation-Micra-leadless-pacing-systems","官方","电池寿命约提升 40%，中位预计近 16 年和 17 年。");
  add("p3","美敦力 2025 财年业绩","Medtronic","2025-05-21","https://news.medtronic.com/2025-05-21-Medtronic-reports-strong-finish-to-its-fiscal-year-with-its-fourth-quarter-financial-results-announces-dividend-increase","官方","心血管组合（含 CRHF）营收 124.81 亿美元。");
  add("p4","雅培：Aveir VR 获 FDA 批准","Abbott","2022-04-04","https://abbott.mediaroom.com/2022-04-04-Abbott-Receives-FDA-Approval-for-Aveir-TM-VR-Leadless-Pacemaker-System-to-Treat-Patients-with-Slow-Heart-Rhythms","官方","经微创手术植入右心室的无导线起搏器。");
  add("p5","雅培：AVEIR DR 获 FDA 批准","Abbott","2023-07-05","https://abbott.mediaroom.com/2023-07-05-Abbott-Receives-FDA-Approval-for-Worlds-First-Dual-Chamber-Leadless-Pacemaker","官方","全球首个双腔无导线起搏系统。");
  add("p6","波士顿科学 2025 年业绩","Boston Scientific (via PR Newswire)","2026-02-04","https://www.prnewswire.com/news-releases/boston-scientific-announces-results-for-fourth-quarter-and-full-year-2025-302678393.html","官方","心血管板块报告口径增长 18.2%。");
  add("p7","百多力：Amvia 获 CE","BIOTRONIK","2023-05-08","https://www.biotronik.com/en-int/news/press-release/biotronik-receives-ce-approval-for-the-worlds-first-pacemaker-and-crt-p-family-approved-for-left-bundle-branch-pacing","官方","首个获批用于左束支起搏的起搏器与 CRT-P 家族。");
  add("p8","百多力：Amvia Edge 获 FDA 批准","BIOTRONIK","2023-07-06","https://www.biotronik.com/en-us/news/press-release/biotronik-receives-fda-approval-for-next-generation-family-of-pacemakers","官方","全天自动识别核磁环境。");
  add("p9","微创：心律管理业务 C 轮融资","微创医疗","2021-07-26","https://www.microport.com.cn/news/1696.html","官方","超过 200 万患者植入其起搏器和除颤器。");
  add("p10","微创心律管理：Alizea、Celea 获 FDA 批准","MicroPort CRM","2023-05-18","https://microport.com/news/fda-approves-next-generation-microport-crm-alizea-and-celea-pacemaker-systems","官方","AutoMRI 模式与蓝牙连接。");
  add("p11","微创：TEN 系列获批","微创医疗","2025-02-16","https://www.microport.com.cn/news/2189.html","官方","国产首个 3.0T MRI 兼容起搏器。");
  add("p12","先健科技：芯彤起搏器获批","先健科技","2017-12-18","https://www.lifetechmed.com/news/company/n2017/20171218/4560.aspx","官方","单、双腔两类共 5 个型号。");
  add("p13","先健心康：8301 临时起搏器获批","先健心康","2021-04-30","https://www.ltcardio.com/blog-detail/id-64.html","官方","分析与起搏二合一设计。");
  add("p14","乐普医疗 2025 半年报","乐普医疗（公司公告）","2025-08-23","http://vip.stock.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?stockid=300003&id=11339620","官方","双腔心脏起搏器等“国产第一”。");
  add("p15","IPEJ：起搏器电池趋势","Indian Pacing and Electrophysiology Journal (PMC)","2004-10-01","https://pmc.ncbi.nlm.nih.gov/articles/PMC1502062/","媒体","锂碘电池 1972 年由 Greatbatch 团队发明并用于起搏器。");
  add("p16","IPEJ：锂-氟化碳电池","Indian Pacing and Electrophysiology Journal (PMC)","2004-10-01","https://pmc.ncbi.nlm.nih.gov/articles/PMC1502062/","媒体","能量密度更高，脉冲电流可超过 20 mA。");
  add("p17","INJ：植入式器件电池","International Neurourology Journal (PMC)","2013-09-30","https://pmc.ncbi.nlm.nih.gov/articles/PMC3797898/","媒体","锂碘聚乙烯吡啶、锂-氟化碳等延长更换周期。");
  add("p18","IPEJ：钛机壳","Indian Pacing and Electrophysiology Journal (PMC)","2004-10-01","https://pmc.ncbi.nlm.nih.gov/articles/PMC1502062/","媒体","钛取代陶瓷和环氧树脂加硅胶封装。");
  add("p19","IPEJ：脉冲发生器组装","Indian Pacing and Electrophysiology Journal (PMC)","2004-10-01","https://pmc.ncbi.nlm.nih.gov/articles/PMC1502062/","媒体","混合电路与电池装入机壳后激光焊封。");
  add("p20","INJ：电气馈通","International Neurourology Journal (PMC)","2013-09-30","https://pmc.ncbi.nlm.nih.gov/articles/PMC3797898/","媒体","聚合物或陶瓷馈通隔开电子系统与人体。");
  add("p21","美敦力：Azure 起搏器","Medtronic","2017-11-20","https://news.medtronic.com/2017-11-20-Medtronic-Announces-FDA-Approval-and-U-S-Launch-of-Next-Generation-Pacemakers","官方","双腔预估寿命 13.7 年，可做 1.5T、3T 核磁。");
  add("p22","雅培：Assurity MRI 获批","Abbott (via PR Newswire)","2017-02-01","https://www.prnewswire.com/news-releases/abbott-announces-us-approval-for-its-assurity-mri-pacemaker-the-worlds-smallest-longest-lasting-wireless-mri-compatible-pacemaker-300400307.html","官方","全身核磁兼容的无线起搏器。");
  add("p23","百多力：MRI Guard 24/7","BIOTRONIK","2023-07-06","https://www.biotronik.com/en-us/news/press-release/biotronik-receives-fda-approval-for-next-generation-family-of-pacemakers","官方","扫描后自动恢复原程控。");
  add("p24","微创心律管理：AutoMRI","MicroPort CRM","2023-05-18","https://microport.com/news/fda-approves-next-generation-microport-crm-alizea-and-celea-pacemaker-systems","官方","核磁前十天内到院激活一次即可。");
  add("p25","IPEJ：导线结构","Indian Pacing and Electrophysiology Journal (PMC)","2004-10-01","https://pmc.ncbi.nlm.nih.gov/articles/PMC1502062/","媒体","单极一根线圈，双极两根线圈加内绝缘层。");
  add("p26","JCM：导线设计","Journal of Clinical Medicine (PMC)","2025-01-14","https://pmc.ncbi.nlm.nih.gov/articles/PMC11767621/","媒体","同轴与并绕两种线圈排布。");
  add("p27","JCM：导线绝缘材料","Journal of Clinical Medicine (PMC)","2025-01-14","https://pmc.ncbi.nlm.nih.gov/articles/PMC11767621/","媒体","聚氨酯、硅橡胶、含氟聚合物。");
  add("p28","JCM：激素释放电极","Journal of Clinical Medicine (PMC)","2025-01-14","https://pmc.ncbi.nlm.nih.gov/articles/PMC11767621/","媒体","先端电极含单剂量地塞米松磷酸钠。");
  add("p29","Heart Rhythm O2：导线穿孔综述","Heart Rhythm O2 (PMC)","2025-08-11","https://pmc.ncbi.nlm.nih.gov/articles/PMC12902149/","媒体","主动固定和心尖植入增加穿孔风险。");
  add("p30","美敦力：传导系统起搏适应症扩大","Medtronic","2022-10-17","https://news.medtronic.com/2022-10-17-Medtronic-First-to-Receive-FDA-Approval-for-Pacing-the-Hearts-Natural-Conduction-System","官方","加入左束支区域起搏。");
  add("p31","JICE：SelectSecure 3830","Journal of Interventional Cardiac Electrophysiology (PMC)","2023-06-27","https://pmc.ncbi.nlm.nih.gov/articles/PMC10769925/","媒体","常用于传导系统起搏的无内腔导线。");
  add("p32","FDA：Sprint Fidelis 一级召回","U.S. Food and Drug Administration (FDA)","2007-10-25","https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfres/res.cfm?id=65383","官方","带翼片、激素释放的三极心室导线。");
  add("p33","FDA：Riata ST 一级召回","U.S. Food and Drug Administration (FDA)","2012-01-11","https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfres/res.cfm?id=105847","官方","硅胶绝缘除颤导线的绝缘失效。");
  add("p34","美敦力：Micra 结构","Medtronic","2016-04-06","https://news.medtronic.com/2016-04-06-FDA-Approves-Worlds-Smallest-Pacemaker-for-U-S-Patients","官方","用小翼爪固定在心脏上，经电极起搏。");
  add("p35","美敦力：Micra AV2 算法","Medtronic","2023-05-01","https://news.medtronic.com/2023-05-01-Medtronic-receives-FDA-approval-for-its-next-generation-Micra-leadless-pacing-systems","官方","自动程控房室同步。");
  add("p36","雅培：Aveir VR 标测","Abbott","2022-04-04","https://abbott.mediaroom.com/2022-04-04-Abbott-Receives-FDA-Approval-for-Aveir-TM-VR-Leadless-Pacemaker-System-to-Treat-Patients-with-Slow-Heart-Rhythms","官方","植入前评估位置。");
  add("p37","雅培：Aveir VR 可回收","Abbott","2022-04-04","https://abbott.mediaroom.com/2022-04-04-Abbott-Receives-FDA-Approval-for-Aveir-TM-VR-Leadless-Pacemaker-System-to-Treat-Patients-with-Slow-Heart-Rhythms","官方","治疗需求变化或需更换时取出。");
  add("p38","雅培：AVEIR DR 通信","Abbott","2023-07-05","https://abbott.mediaroom.com/2023-07-05-Abbott-Receives-FDA-Approval-for-Worlds-First-Dual-Chamber-Leadless-Pacemaker","官方","两枚起搏器逐搏无线同步，比 AAA 电池还小。");
  add("p39","Europace：双腔无导线 24 小时监测","Europace (PMC)","2026-01-19","https://pmc.ncbi.nlm.nih.gov/articles/PMC12870209/","媒体","房室同步率超过 96%。");
  add("p40","Europace：AVEIR DR i2i 12 个月","Europace (PMC)","2025-06-06","https://pmc.ncbi.nlm.nih.gov/articles/PMC12141743/","媒体","心房、心室模块中位总寿命 5.3 年和 9.9 年。");
  add("p41","ACC：Micra 5 年注册研究","American College of Cardiology","2024-03-11","https://www.acc.org/latest-in-cardiology/journal-scans/2024/03/11/15/57/leadless-pacemakers-at","媒体","CRT 升级率 2%，无感染取出。");
  add("p42","Europace：无导线起搏综述","Europace (PMC)","2025-03-19","https://pmc.ncbi.nlm.nih.gov/articles/PMC12127730/","媒体","器械相关并发症低于经静脉起搏器。");
  add("p43","J Arrhythmia：Micra AV 取出病例","Journal of Arrhythmia (PMC)","2025-05-09","https://pmc.ncbi.nlm.nih.gov/articles/PMC12084785/","媒体","因需升级 CRT 计划取出。");
  add("p44","MedTech Dive：Accolade 召回","MedTech Dive","2025-02-25","https://www.medtechdive.com/news/boston-scientific-accolade-pacemaker-recall-safety-mode/735760/","媒体","关联 832 例伤害和 2 例死亡。");
  add("p45","微创心律管理：混合起搏系统获 CE","MicroPort CRM","2025-04-18","https://microport.com/news/microport-crm-announces-ce-mark-approval-of-the-worlds-first-mr-conditional-mixed-pacing-system-with-alizea-pacemaker-range1","官方","支持左束支区域起搏且可做核磁。");
  add("p46","微创：Rega 系列获 NMPA 批准","MicroPort","2022-04-28","https://microport.com/news/first-homegrown-mri-conditional-pacemaker-of-microport-msc-receives-nmpa-approval-for-marketing","官方","国产首个 MRI 条件安全起搏器。");
  add("p47","湖南省医保局：省际联盟起搏器集采","湖南省医疗保障局","2022-06-08","http://ybj.hunan.gov.cn/ybj/first113541/f4113601/202206/t20220608_25387501.html","官方","39 个产品中选，平均降幅 57.77%。");
  add("p48","湖南省医保局：起搏器接续集采","湖南省医疗保障局","2025-02-18","https://ybj.hunan.gov.cn/ybj/first113541/firstF/f3113607/202502/t20250218_33590061.html","官方","周期 3 年，2025 年 3 月 10 日起执行。");
  add("p49","人民网：广东联盟起搏器集采","人民网","2023-04-25","http://sz.people.com.cn/n2/2023/0425/c202846-40391416.html","媒体","7 家进口、3 家国产企业 150 个产品中选。");
  add("p50","人民网：起搏器中选价格","人民网","2023-04-25","http://sz.people.com.cn/n2/2023/0425/c202846-40391416.html","媒体","每台 7125 元至 172970 元。");
  add("p51","辽宁省医保局：辽阳落地情况","辽宁省医疗保障局","2022-04-14","https://ybj.ln.gov.cn/ybj/zxzx/gddt/E1DA61B5E85D4F6E9AD7889426BCA59F/index.shtml","官方","均价从 4.8 万元降至 2.4 万元。");
  add("p52","黄石市医保局：集采前价格","黄石市医疗保障局","2023-04-14","https://ybj.huangshi.gov.cn/xwzx_70/gzdt/202304/t20230414_1006307.html","官方","单腔 2–3 万元、双腔约 5 万元、三腔约 10 万元。");
  add("p53","锡林浩特市政府：医保报销","锡林浩特市人民政府","2023-11-29","https://www.nmxhq.gov.cn/eportal/ui?pageId=f3cf7f56a6104f96864978e3b400a64c&msgDataId=9afe5e0fc73e43eab500e9901bb2fb7e","官方","报销比例与是否参与集采无关。");
  add("p54","Fort Wayne Metals：植入用导电丝材","Fort Wayne Metals","2024-05","https://fwmetals.com/who-we-are/news-and-events/previous-news-and-events/innovative-bioconductive-wires-for-implants","官方","复合丝材与生物导电合金。");
  add("p55","微创：心律管理生产与研发布局","微创医疗","2021-07-26","https://www.microport.com.cn/news/1696.html","官方","中国、法国、意大利、多米尼加有生产基地。");
  add("p56","先健科技与美敦力补充协议","先健科技","2021-12-16","https://www.lifetechmed.com/news/company/n2021/20220106/4772.aspx","官方","启动国产 MRI 兼容起搏合作，合作期延至 2028 年。");
  add("p57","新浪财经：起搏器市场格局","新浪财经","2025-06-16","https://cj.sina.com.cn/articles/view/6066470577/16996feb1027016okk","自媒体","2018 年外资份额 95%，国产 5%。");
  ST("pacer","57.77%","省际联盟起搏器集采平均降幅（政府文件）","p47");
  ST("pacer","7125 元","联盟集采最低中选价（媒体）","p50");
  ST("pacer","5%","2018 年国产起搏器份额（媒体）","p57");
  ST("pacer","200 万+","微创心律管理产品累计植入患者（公司公告）","p9");
  ST("pacer_gen","13.7 年","Azure 双腔预估寿命（公司公告）","p21");
  ST("pacer_gen","1972 年","锂碘电池用于起搏器（学术论文）","p15");
  ST("pacer_gen",">20 mA","锂-氟化碳电池脉冲电流（学术论文）","p16");
  ST("pacer_gen","3.0T","微创 TEN 系列核磁兼容（公司公告）","p11");
  ST("pacer_lead","2 种","导体线圈排布：同轴与并绕（学术论文）","p26");
  ST("pacer_lead","3 类","主要绝缘材料：聚氨酯、硅橡胶、含氟聚合物（学术论文）","p27");
  ST("pacer_leadless","近 16 年","Micra AV2 中位预计电池寿命（公司公告）","p2");
  ST("pacer_leadless","80%+","预计终生只需一台 Micra（公司公告）","p2");
  ST("pacer_leadless",">96%","双腔无导线 24 小时房室同步率（学术论文）","p39");
  ST("pacer_leadless","9.9 年","AVEIR DR 心室模块中位总寿命（学术论文）","p40");
  F("pacer","can","美敦力 2025 财年心血管组合（含心律与心衰 CRHF）营收 124.81 亿美元，报告口径增长 5.5%。","p3");
  F("pacer","can","波士顿科学 2025 年心血管板块销售额报告口径增长 18.2%、有机增长 16.1%。","p6");
  F("pacer","can","百多力 Amvia 起搏器与 CRT-P 家族获 CE，是首个获批用于左束支起搏的同类产品。","p7");
  F("pacer","can","微创心律管理 2021 年完成 1.5 亿美元 C 轮融资时，全球已有超过 200 万患者植入其起搏器和除颤器。","p9");
  F("pacer","can","微创心律管理在中国、法国、意大利、多米尼加共和国有生产基地，在克拉马尔和上海设研发中心。","p55");
  F("pacer","can","先健科技芯彤 HeartTone 起搏器获批上市，单、双腔两类共 5 个型号，美敦力提供技术、生产、质量等支持。","p12");
  F("pacer","can","先健科技与美敦力签补充协议，启动国产 MRI 兼容起搏系统合作，芯彤项目合作期延至 2028 年。","p56");
  F("pacer","can","乐普医疗称其商业化的“国产第一”包括双腔心脏起搏器。","p14");
  F("pacer","programmer","先健心康 8301 临时起搏器获 NMPA 批准，采用分析与起搏二合一设计，用两节 5 号电池供电。","p13");
  F("pacer","can","2018 年中国起搏器市场外资份额 95%，国产 5%。","p57");
  F("pacer","can","省际联盟起搏器集采 39 个产品中选，平均降幅 57.77%，最高降幅 78.26%。","p47");
  F("pacer","can","广东牵头的联盟集采有 7 家进口、3 家国产企业的 150 个产品中选，平均降幅 43.09%。","p49");
  F("pacer","can","联盟集采中选价每台 7125 元到 172970 元不等。","p50");
  F("pacer","can","辽宁辽阳落地集采后，起搏器均价从 4.8 万元降到 2.4 万元。","p51");
  F("pacer","can","湖北黄石集采前单腔起搏器 2–3 万元，双腔约 5 万元，三腔约 10 万元。","p52");
  F("pacer","can","湖南起搏器接续集采周期 3 年，2025 年 3 月 10 日起执行，要求中选企业建立应急储备、库存和产能报告制度。","p48");
  F("pacer","can","内蒙古锡林浩特规定，目录内医用耗材的报销比例与是否参与集采无关。","p53");
  F("pacer","leadless","美敦力 Micra 是首个获 FDA 批准的微型化起搏产品。","p1");
  F("pacer","leadless","雅培 AVEIR DR 获 FDA 批准，是全球首个双腔无导线起搏系统。","p5");
  F("pacer_gen","battery","锂碘电池 1972 年由 Wilson Greatbatch 团队发明并用于起搏器，真正改变了植入式起搏器。","p15");
  F("pacer_gen","battery","锂-氟化碳电池能量密度更高，脉冲放电电流可超过 20 mA。","p16");
  F("pacer_gen","battery","锂碘聚乙烯吡啶、锂-氟化碳等高功率密度电池能拉长更换周期。","p17");
  F("pacer_gen","can_shell","钛取代了过去部分起搏器用的陶瓷和环氧树脂加硅胶封装。","p18");
  F("pacer_gen","hybrid","混合电路和电池装进机壳后，用高功率激光束把机壳焊封。","p19");
  F("pacer_gen","feedthrough","聚合物或陶瓷馈通把内部电子系统和人体环境完全隔开。","p20");
  F("pacer_gen","antenna","美敦力 Azure 起搏器带 BlueSync 无线技术，双腔型号预估寿命 13.7 年，比上一代长 27%。","p21");
  F("pacer_gen","reed","Azure 起搏器可以在 1.5T 或 3T 核磁设备中扫描。","p21");
  F("pacer_gen","header_block","雅培 Assurity MRI 起搏器与 Tendril MRI 导线获 FDA 全身核磁兼容批准。","p22");
  F("pacer_gen","reed","百多力 Amvia Edge 全天自动识别核磁环境，扫描结束后恢复原程控，免去扫描前后程控。","p23");
  F("pacer_gen","antenna","微创心律管理 Alizea、Celea 起搏器带 AutoMRI 模式和蓝牙连接，患者在核磁前十天内到院激活一次即可。","p24");
  F("pacer_gen","hybrid","微创 TEN 系列获批上市，是国产首个 3.0T MRI 兼容起搏器。","p11");
  F("pacer_gen","hybrid","微创 Rega 系列获 NMPA 批准，是国产首个 MRI 条件安全植入式起搏器。","p46");
  F("pacer_gen","hybrid","波士顿科学 Accolade 起搏器召回截至 2025 年 2 月已关联 832 例伤害和 2 例死亡。","p44");
  F("pacer_gen","header_block","微创心律管理的混合起搏系统获欧盟 MDR 下 CE，支持左束支区域起搏且可做核磁。","p45");
  F("pacer_lead","coil","单极导线只有一根绝缘线圈，双极导线有两根线圈，中间隔着内绝缘层。","p25");
  F("pacer_lead","cable","导线按导体线圈排布分为同轴（线圈套线圈）和并绕（线圈并排）两种。","p26");
  F("pacer_lead","outer_insulation","导线绝缘主要用聚氨酯、硅橡胶和含氟聚合物，这些材料最初都不是专为心脏导线设计的。","p27");
  F("pacer_lead","steroid","先端电极含单剂量地塞米松磷酸钠，用来减轻炎症。","p28");
  F("pacer_lead","helix","主动固定导线和心尖植入会增加穿孔风险，间隔植入和被动固定导线对高危患者更安全。","p29");
  F("pacer_lead","tip_electrode","美敦力首家获 FDA 批准把传导系统起搏适应症扩大到左束支区域起搏。","p30");
  F("pacer_lead","cable","美敦力 SelectSecure 3830 无内腔导线常用于传导系统起搏。","p31");
  F("pacer_lead","tines","FDA 将美敦力 Sprint Fidelis 导线列为一级召回，这是一种带翼片、激素释放的三极心室导线。","p32");
  F("pacer_lead","inner_insulation","FDA 将 St. Jude Riata、Riata ST 硅胶绝缘除颤导线列为一级召回，原因是绝缘失效。","p33");
  F("pacer_leadless","tines","Micra 大小接近一粒大号维生素，用小翼爪固定在心脏上，经电极起搏。","p34");
  F("pacer_leadless","battery","Micra AV2 和 VR2 电池寿命比上一代长约 40%，中位预计近 16 年和 17 年，超过 80% 的患者预计终生只需一台。","p2");
  F("pacer_leadless","asic","Micra AV2 用新算法自动程控房室同步。","p35");
  F("pacer_leadless","cathode","雅培 Aveir VR 可在最终固定前标测，评估位置是否合适。","p36");
  F("pacer_leadless","dock","Aveir VR 专门设计为可回收，治疗需求变化或需要更换时取出。","p37");
  F("pacer_leadless","asic","AVEIR DR 两枚起搏器比 AAA 电池还小，实现逐搏无线通信与同步。","p38");
  F("pacer_leadless","accel","双腔无导线起搏系统在 24 小时日常生活中房室同步率超过 96%。","p39");
  F("pacer_leadless","battery","AVEIR DR 心房、心室模块的中位总电池寿命为 5.3 年和 9.9 年。","p40");
  F("pacer_leadless","shell","Micra 上市后注册研究 5 年随访，CRT 升级率 2%，没有因感染取出的病例。","p41");
  F("pacer_leadless","shell","与经静脉起搏器相比，无导线起搏器的器械相关并发症更少。","p42");
  F("pacer_leadless","dock","一例植入 2 年的 Micra AV 因需升级 CRT 被计划取出。","p43");
  F("pacer_leadless","shell","雅培 Aveir VR 经微创手术植入右心室，治疗心率过慢。","p4");
  S("pacer","can","美敦力","爱尔兰","起搏器、无导线起搏器、导线","A","p21");
  S("pacer","leadless","雅培","美国","无导线起搏器、起搏器","A","p5");
  S("pacer","can","波士顿科学","美国","起搏器","B","p44");
  S("pacer","can","百多力","德国","起搏器与 CRT-P","A","p7");
  S("pacer","can","微创心律管理","中国","起搏器、除颤器","A","p9");
  S("pacer","can","先健科技","中国","国产起搏器（与美敦力合作）","A","p12");
  S("pacer","can","乐普医疗","中国","双腔起搏器","A","p14");
  S("pacer_lead","coil","Fort Wayne Metals","美国","植入用复合导电丝材","A","p54");
  S("pacer_lead","cable","美敦力","爱尔兰","SelectSecure 3830 导线","B","p31");
  T("1972","tech","锂碘电池用于植入式起搏器。","p15");
  T("2007-10","reg","FDA 将 Sprint Fidelis 导线列为一级召回。","p32");
  T("2012-01","reg","FDA 将 Riata、Riata ST 导线列为一级召回。","p33");
  T("2016-04","product","Micra 无导线起搏器获 FDA 批准。","p1");
  T("2017-02","product","Assurity MRI 起搏器获 FDA 全身核磁兼容批准。","p22");
  T("2017-11","product","美敦力 Azure 起搏器上市。","p21");
  T("2017-12","product","先健科技芯彤起搏器获批。","p12");
  T("2021-04","product","先健心康 8301 临时起搏器获批。","p13");
  T("2021-07","ind","微创心律管理完成 1.5 亿美元 C 轮融资。","p9");
  T("2021-12","ind","先健科技与美敦力启动国产 MRI 兼容起搏合作。","p56");
  T("2022-04","product","微创 Rega 系列获 NMPA 批准。","p46");
  T("2022-04","product","雅培 Aveir VR 获 FDA 批准。","p4");
  T("2022-06","reg","省际联盟起搏器集采结果执行，平均降幅 57.77%。","p47");
  T("2022-10","product","美敦力传导系统起搏适应症扩大到左束支区域。","p30");
  T("2023-04","reg","广东联盟起搏器集采 150 个产品中选。","p49");
  T("2023-05","product","Micra AV2、VR2 获 FDA 批准。","p2");
  T("2023-05","product","百多力 Amvia 获 CE。","p7");
  T("2023-05","product","微创 Alizea、Celea 起搏器获 FDA 批准。","p10");
  T("2023-07","product","雅培 AVEIR DR 双腔无导线起搏器获 FDA 批准。","p5");
  T("2023-07","product","百多力 Amvia Edge 获 FDA 批准。","p8");
  T("2025-02","reg","Accolade 起搏器召回关联 832 例伤害。","p44");
  T("2025-02","product","微创 TEN 系列 3.0T 兼容起搏器获批。","p11");
  T("2025-03","reg","起搏器接续集采在湖南执行，周期 3 年。","p48");
  T("2025-04","product","微创混合起搏系统获欧盟 MDR 下 CE。","p45");
  T("2025-05","ind","美敦力 2025 财年心血管组合营收 124.81 亿美元。","p3");
  T("2026-02","ind","波士顿科学 2025 年心血管板块增长 18.2%。","p6");
  TOPICS.pacer={id:"pacer",name:"心脏起搏器",en:"Cardiac pacemaker",root:"pacer",main:{"pacer": "pacer_gen"},tl:{"product": "产品与获批", "tech": "技术", "reg": "监管与集采", "ind": "产业"},tlTitle:"从锂碘电池到双腔无导线",tlSpan:"1972 年 – 2026 年 2 月",SRC,LEVELS,ORDER,TIMELINE};
})();
