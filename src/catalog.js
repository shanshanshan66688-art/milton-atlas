/* 多课题登记表：每个课题自带来源、层级、时间线。层级 key 全站唯一。 */
const TOPICS={};
TOPICS.blackwell={id:'blackwell',name:'英伟达 Blackwell 整柜',en:'NVIDIA GB200 / GB300 NVL72',root:'rack',
  main:{rack:'tray',tray:'pkg',pkg:'hbm'},
  tl:{platform:'平台',rack:'整柜',tray:'托盘与互联',pkg:'封装',hbm:'内存'},
  tlTitle:'从发布到下一代接棒',tlSpan:'2024 年 2 月 – 2026 年 11 月',
  SRC,LEVELS,ORDER,TIMELINE};

/* 分类。status：live 已上线 / building 建设中 / planned 排期。path 是这门课题打算怎么一层层拆。 */
const CATS=[
 {id:'compute',name:'算力与半导体',en:'COMPUTE & SEMICONDUCTORS',note:'从整柜一路拆到晶圆上的凸点。供给最紧、公开资料最密的一类。',topics:[
   {id:'blackwell',name:'英伟达 Blackwell 整柜',en:'AI server rack',status:'live',path:['整柜','计算托盘','GPU 封装','HBM 内存']},
   {id:'optics',name:'高速光模块与共封装光学',en:'Optical transceivers & CPO',status:'live',path:['可插拔模块','硅光引擎','激光器芯片']},
   {id:'euv',name:'极紫外光刻机',en:'EUV lithography scanner',status:'live',path:['整机','光源','投影物镜','工件台']},
   {id:'etch',name:'刻蚀与薄膜设备',en:'Etch & deposition tools',status:'live',path:['整机','反应腔','射频电源','静电吸盘']},
   {name:'高带宽内存 HBM',en:'High-bandwidth memory',id:'hbm',status:'live',path:['HBM 堆栈','DRAM 芯粒','硅通孔与微凸点','封装基板']},
   {id:'cowos',name:'CoWoS 先进封装',en:'CoWoS advanced packaging',status:'live',path:['封装整体','硅中介层','封装基板','底填与散热盖']},
   {id:'liquid',name:'服务器液冷系统',en:'Data-center liquid cooling',status:'live',path:['液冷机柜','冷量分配单元','冷板','快速接头']}]},
 {id:'robot',name:'机器人',en:'ROBOTICS',note:'关节是成本的大头，也是分歧最大的地方。',topics:[
   {id:'humanoid',name:'人形机器人',en:'Humanoid robot',status:'live',path:['整机','旋转关节','谐波减速器','直线关节','灵巧手']},
   {id:'sixaxis',name:'工业六轴机器人',en:'Six-axis industrial robot',status:'live',path:['整机','RV 减速器','伺服电机','控制柜']},
   {id:'surgbot',name:'腔镜手术机器人',en:'Surgical robot',status:'live',path:['患者端机械臂','器械腕','内窥镜']}]},
 {id:'ev',name:'电动车与电池',en:'EV & BATTERY',note:'制造工艺变化最快的大宗品。',topics:[
   {id:'battery',name:'动力电池包',en:'Traction battery pack',status:'live',path:['电池包','电芯','正负极与隔膜','设备']},
   {id:'edrive',name:'800V 电驱总成',en:'800V e-drive unit',status:'live',path:['三合一总成','碳化硅逆变器','扁线电机','减速器']},
   {id:'gigacast',name:'一体化压铸车身',en:'Gigacasting',status:'live',path:['后地板铸件','压铸机','免热处理合金','模具']},
   {id:'lidar',name:'车载激光雷达',en:'Automotive lidar',status:'live',path:['整机','收发模组','扫描件']}]},
 {id:'aero',name:'航空航天',en:'AEROSPACE',note:'批量小、认证长，供应商名单多年不变。',topics:[
   {id:'rocket',name:'可复用液体火箭发动机',en:'Reusable rocket engine',status:'live',path:['发动机','涡轮泵','推力室','阀门']},
   {id:'leosat',name:'低轨通信卫星',en:'LEO broadband satellite',status:'live',path:['整星','相控阵天线','电推进','太阳翼']},
   {id:'turbofan',name:'民用涡扇发动机',en:'Turbofan engine',status:'live',path:['整机','高压涡轮','单晶叶片','陶瓷基复材']},
   {id:'evtol',name:'电动垂直起降飞行器',en:'eVTOL',status:'live',path:['整机','电推进单元','电池','飞控']}]},
 {id:'energy',name:'能源装备',en:'ENERGY EQUIPMENT',note:'算力要电，电要设备。交期以年计。',topics:[
   {id:'gasturbine',name:'重型燃气轮机',en:'Heavy-duty gas turbine',status:'live',path:['整机','压气机','燃烧室','透平叶片']},
   {id:'transformer',name:'大型电力变压器',en:'Power transformer',status:'live',path:['整机','铁芯与取向硅钢','绕组','套管与分接开关']},
   {name:'储能集装箱',en:'Grid battery container',id:'bess',status:'live',path:['集装箱','电池簇','变流器','液冷机组']},
   {name:'光伏组件',en:'Solar module',id:'solar',status:'live',path:['组件','电池片','硅片','银浆与玻璃']},
   {name:'海上风电机组',en:'Offshore wind turbine',id:'offwind',status:'live',path:['整机','机舱','主轴承与齿轮箱','叶片']},
   {id:'hvdc',name:'柔性直流换流站',en:'VSC-HVDC converter station',status:'live',path:['换流站','换流阀','子模块','压接式 IGBT']},
   {id:'smr',name:'小型模块化反应堆',en:'Small modular reactor',status:'live',path:['小堆电站','一体化反应堆模块','堆芯','燃料组件']}]},
 {id:'consumer',name:'消费电子',en:'CONSUMER ELECTRONICS',note:'拆机资料最多，最适合练手。',topics:[
   {id:'foldable',name:'折叠屏手机',en:'Foldable phone',status:'live',path:['整机','铰链','柔性屏','超薄玻璃']},
   {id:'glasses',name:'智能眼镜',en:'AI / AR glasses',status:'live',path:['整机','光波导','微显示屏','镜腿电池']},
   {id:'camera',name:'手机影像模组',en:'Smartphone camera module',status:'live',path:['后置影像模组','潜望式长焦','CMOS 图像传感器','镜头组']}]},
 {id:'med',name:'医疗器械',en:'MEDICAL DEVICES',note:'结构件不起眼，产能却卡得很死。',topics:[
   {name:'预充式注射笔',en:'Autoinjector pen',id:'pen',status:'live',path:['注射笔','卡式瓶','胶塞','弹簧与注塑件']},
   {name:'CT 机',en:'CT scanner',id:'ct',status:'live',path:['整机','球管','探测器','滑环']},
   {id:'cgm',name:'连续血糖监测仪',en:'Continuous glucose monitor',status:'live',path:['传感器贴片','酶电极','发射器','施针器']},
   {id:'usprobe',name:'超声探头',en:'Ultrasound probe',status:'live',path:['探头','压电阵列','匹配层与声透镜','线缆与连接器']},
   {id:'ipump',name:'胰岛素贴片泵',en:'Insulin patch pump',status:'live',path:['贴片泵','泵送机构','储药器','控制板']},
   {id:'endo',name:'电子内窥镜',en:'Video endoscope',status:'live',path:['内窥镜','插入管与弯曲段','先端部','操作部']},
   {id:'pacer',name:'心脏起搏器',en:'Cardiac pacemaker',status:'live',path:['起搏器','脉冲发生器','电极导线','无导线起搏器']},
   {id:'cochlear',name:'人工耳蜗',en:'Cochlear implant',status:'live',path:['人工耳蜗系统','言语处理器','植入体','电极阵列']},
   {id:'mri',name:'磁共振',en:'MRI scanner',status:'live',path:['磁共振整机','超导磁体','梯度线圈','射频线圈']},
   {id:'ecmo',name:'ECMO 体外膜肺氧合',en:'ECMO system',status:'live',path:['ECMO 整机与管路','膜式氧合器','离心泵与驱动','管路与插管']},
   {id:'tavr',name:'TAVR 经导管主动脉瓣',en:'Transcatheter aortic valve',status:'live',path:['经导管主动脉瓣置换','经导管主动脉瓣膜','输送系统','杂交手术室术中设备']},
   {id:'linac',name:'医用直线加速器',en:'Medical linear accelerator',status:'live',path:['医用直线加速器','治疗头','加速与射频系统','放疗机房与配套']},
   {id:'dialysis',name:'血液透析机',en:'Hemodialysis machine',status:'live',path:['血液透析机','血液透析器','体外循环与血泵','水处理与透析中心']}]}
];

/* 范式：每个课题都照同一张表做。 */
const PARADIGM={
 layers:[['整机','拿到手是什么样，由哪几大块拼成'],['模块','能单独采购、单独更换的一块'],['核心器件','决定性能和交期的那几样'],['材料与工艺','再往下就是配方、设备和良率']],
 fields:[['是什么','一两句话说清它干什么、为什么在这里'],['已核对的事实','每条带编号，点开就是原文'],['产业链位置','上游、中游、下游各是谁的活'],['供应商','公司、地区、角色，逐家标可信度'],['本站判断','只写观察，不写买卖'],['来源','这一项用到的全部公开资料']],
 tables:[['大事记','按时间排的公告与报道'],['公司索引','一家公司出现在哪些部件上'],['来源总表','全部资料，标明类型']],
 rules:['只收打得开、能回查的公开网页。','每条事实收录前回到原文核对一遍，措辞收紧到原文的说法。','厂商自己说的，标明是自述；原文没有点名客户的，照实写没点名。','机构的预测照原样标成预测。查不到的写查不到，不补。','不谈股价、估值和买卖。']
};
