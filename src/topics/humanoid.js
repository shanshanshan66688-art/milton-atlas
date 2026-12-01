(function(){
 const SRC={
  h1:{t:'特斯拉 AI Day 2022 展示 Optimus 人形机器人原型',p:'Electrek',d:'2022-09-30',u:'https://electrek.co/2022/09/30/tesla-optimus-humanoid-robot/',k:'媒体',sum:'报道特斯拉公布 Optimus 原型机内置 2.3 kWh 电池包，并称量产导向版采用自研执行器、电池包与电力电子系统。'},
  h2:{t:'特斯拉发布 Optimus Gen 2 人形机器人',p:'New Atlas',d:'2023-12-13',u:'https://newatlas.com/robotics/tesla-optimus-gen-2-robot/',k:'媒体',sum:'报道 Optimus Gen 2 较前代减重 10 公斤、步行速度提升 30%，配备 11 自由度且全手指带触觉传感器的灵巧手。'},
  h3:{t:'Figure 发布第二代人形机器人 Figure 02',p:'Figure AI (PR Newswire)',d:'2024-08-06',u:'https://www.prnewswire.com/news-releases/figure-unveils-figure-02-its-second-generation-humanoid-setting-new-standards-in-ai-and-robotics-302214889.html',k:'官方',sum:'Figure 官方发布 Figure 02，躯干内置 2.25 kWh 定制电池包，搭载 16 自由度人手尺寸第四代灵巧手。'},
  h4:{t:'Figure 公布高产量人形机器人制造工厂 BotQ',p:'Figure AI',d:'2025-03-15',u:'https://www.figure.ai/news/botq',k:'官方',sum:'Figure 官方介绍自建制造工厂 BotQ，第一代产线设计年产能最高可达 12,000 台人形机器人。'},
  h5:{t:'Figure 03 自研 F.03 电池包研发进展',p:'Figure AI',d:'2025-07-17',u:'https://www.figure.ai/news/f-03-battery-development',k:'官方',sum:'Figure 官方披露 F.03 电池包容量为 2.3 kWh，支持峰值性能 5 小时续航、2 kW 主动冷却快充，成本较 F.02 降低 78%。'},
  h6:{t:'Figure 发布第三代人形机器人 Figure 03',p:'Figure AI',d:'2025-10-09',u:'https://www.figure.ai/news/introducing-figure-03',k:'官方',sum:'Figure 官方介绍 Figure 03 全新视觉系统，单摄像头帧率翻倍、延迟降至四分之一、视场角扩大 60%，并在双掌集成低延迟广角摄像头。'},
  h7:{t:'Figure 02 在宝马斯帕坦堡工厂完成 11 个月产线部署',p:'Figure AI',d:'2025-11-19',u:'https://www.figure.ai/news/production-at-bmw',k:'官方',sum:'Figure 官方总结 Figure 02 在宝马工厂累计运行超 1,250 小时、装载超 90,000 个钣金件并参与生产超 30,000 辆 X3 汽车。'},
  h8:{t:'宇树科技 Unitree H1 核心关节与电池参数介绍',p:'IT之家',d:'2025-01-28',u:'https://www.ithome.com/0/827/773.htm',k:'媒体',sum:'介绍宇树科技全尺寸人形机器人 Unitree H1 关节单元极限扭矩参数及内置 15Ah、67.2V 电池配置。'},
  h9:{t:'宇树科技 Unitree G1 与 H1 京东线上首发开售',p:'第一财经',d:'2025-02-12',u:'https://www.yicai.com/news/102470211.html',k:'媒体',sum:'报道宇树科技 Unitree G1 与 H1 在京东首发开售，官方定价分别为 99,000 元和 650,000 元。'},
  h10:{t:'宇树科技 Unitree R1 规格及价格下调至 2.99 万元起',p:'IT之家',d:'2026-06-24',u:'https://www.ithome.com/0/968/145.htm',k:'媒体',sum:'报道宇树科技消费级入门人形机器人 Unitree R1 整机重约 25 千克（同一报道另一处写约 27 千克）、具备 26 个关节自由度，起售价由 3.99 万元下调至 2.99 万元并现货发售。'},
  h11:{t:'优必选工业人形机器人 Walker S2 官方产品页',p:'优必选',d:'2025-10',u:'https://www.ubtrobot.com/cn/humanoid/products/walker-s2',k:'官方',sum:'优必选官方披露 Walker S2 配备 3 分钟热插拔自主换电系统、高扭矩腰关节及头部纯 RGB 双目视觉方案。'},
  h12:{t:'优必选工业人形机器人进入比亚迪与极氪工厂实训',p:'新华网',d:'2024-10-23',u:'http://www.news.cn/tech/20241023/98b31e6a89204177b4b668acb0f89a4d/c.html',k:'媒体',sum:'报道优必选 Walker S1 进入比亚迪工厂实训，此前其人形机器人已在吉利极氪 5G 智慧工厂连续工作 21 天。'},
  h13:{t:'优必选宣布获得 2.5 亿元具身智能人形机器人采购合同',p:'IT之家',d:'2025-09-03',u:'https://www.ithome.com/0/880/207.htm',k:'媒体',sum:'报道优必选斩获 2.5 亿元采购合同，以 Walker S2 为主并在当年启动交付，原文未点名采购方。'},
  h14:{t:'智元机器人发布远征 A2-Max 与灵犀 X1 等新品',p:'智元机器人',d:'2024-08-18',u:'https://jp.agibot.com/article/188/detail/27.html',k:'官方',sum:'智元官方介绍重载机型远征 A2-Max 配备腿部直线驱动关节与 19 自由度视触觉灵巧手，灵犀 X1 采用串并联混合臂与差分双肩关节。'},
  h15:{t:'智元第 1,000 台通用具身机器人量产下线',p:'新浪科技',d:'2025-01-07',u:'https://finance.sina.com.cn/tech/digi/2025-01-07/doc-ineczaiz3225623.shtml',k:'媒体',sum:'报道 2025 年 1 月 6 日智元第 1,000 台通用具身机器人下线，含 731 台双足人形机器人和 269 台轮式机器人。'},
  h16:{t:'智元援引 IDC 数据披露 2026 年上半年出货量超 8,600 台',p:'智元机器人',d:'2026-09-30',u:'https://www.agibot.com/news/newsroom/post-125',k:'官方',sum:'智元官网援引 IDC 统计称，2026 年上半年智元出货超 8,600 台人形机器人，占全球出货份额约 35%。'},
  h17:{t:'智元发布灵犀 X2 焕新版人形机器人',p:'IT之家',d:'2026-11-06',u:'https://www.ithome.com/1/023/497.htm',k:'媒体',sum:'报道灵犀 X2 焕新版拥有 31 个本体自由度与 2 个头部自由度，膝关节峰值扭矩 120 Nm，电池容量约 500 Wh。'},
  h18:{t:'波士顿动力在 CES 2026 发布量产版全电动 Atlas',p:'Boston Dynamics',d:'2026-01-05',u:'https://bostondynamics.com/blog/boston-dynamics-unveils-new-atlas-robot-to-revolutionize-industry/',k:'官方',sum:'波士顿动力发布 56 自由度、全旋转关节、最大举升 50 kg 的量产版电动 Atlas，2026 年产能已全部分配给现代汽车 RMAC 与 Google DeepMind。'},
  h19:{t:'波士顿动力详解量产版电动 Atlas 工业参数与现代工厂规划',p:'Boston Dynamics',d:'2026-01-05',u:'https://bostondynamics.com/blog/enterprise-robotics-redefined/',k:'官方',sum:'披露电动 Atlas 身高 1.9 米、工作温域 -20°C 至 40°C、典型续航 4 小时且 3 分钟内自主换电、具备 IP67 防护，现代规划新建年产能数千台工厂。'},
  h20:{t:'Agility Robotics 启用 RoboFab 人形机器人制造工厂',p:'Agility Robotics',d:'2023-09-18',u:'https://www.agilityrobotics.com/content/opening-robofab-worlds-first-factory-for-humanoid-robots',k:'官方',sum:'Agility Robotics 在俄勒冈州塞勒姆建设 70,000 平方英尺 RoboFab 工厂，首年规划百台级产能并可扩展至年产超 10,000 台 Digit。'},
  h21:{t:'亚马逊宣布引入 Agility Robotics Digit 用于履约中心测试',p:'Amazon',d:'2023-10-18',u:'https://www.aboutamazon.com/news/operations/amazon-introduces-new-robotics-solutions',k:'官方',sum:'亚马逊官方宣布深化与 Agility Robotics 合作，开始在运营履约中心测试双足机器人 Digit。'},
  h22:{t:'GXO 与 Agility Robotics 扩大美国仓库 Digit 部署合作',p:'GXO Logistics',d:'2026-10-26',u:'https://gxo.com/news_article/gxo-and-agility-robotics-expand-partnership-to-accelerate-deployment-of-humanoids-in-u-s-operations/',k:'官方',sum:'GXO 披露自 2024 年达成多年期 RaaS 协议以来，Digit 已在佐治亚州 Flowery Branch 仓库累计搬运超 100,000 个料箱。'},
  h23:{t:'Agility Robotics 公布 Digit 商业进展与新增企业客户',p:'Agility Robotics',d:'2026-10-26',u:'https://www.agilityrobotics.com/content/agility-robotics-highlights-commercial-momentum-and-growing-enterprise-demand-for-digit-humanoid-robot',k:'官方',sum:'披露 GXO 将于 2027 年把 Digit 扩展至北卡与田纳西两座新仓库，并新增三家未点名制造业客户及 30 余家潜在客户。'},
  h24:{t:'1X Technologies 发布家用双足人形机器人原型 NEO Beta',p:'1X Technologies',d:'2024-08-30',u:'https://www.1x.tech/discover/announcement-1x-unveils-neo-beta-a-humanoid-robot-for-the-home',k:'官方',sum:'1X 官方发布面向家庭场景的双足人形机器人原型 NEO Beta，主打仿生安全架构。'},
  h25:{t:'1X 发布家用人形机器人 NEO 并开放 Early Access 预订',p:'1X Technologies',d:'2025-10-28',u:'https://www.1x.tech/discover/neo-home-robot',k:'官方',sum:'1X 官方披露 NEO 整机重 29.94 kg、举升超 68 kg、噪声 22 dB，采用专利腱绳驱动与 25 自由度腱绳灵巧手，Early Access 售价 20,000 美元。'},
  h26:{t:'Apptronik 发布面向仓储与制造的 Apollo 人形机器人',p:'Apptronik',d:'2023-08-23',u:'https://apptronik.com/news-collection/apptronik-unveils-apollo',k:'官方',sum:'Apptronik 官方宣布基于包括 NASA Valkyrie 在内的 10 余款机器人研发经验推出 Apollo。'},
  h27:{t:'Humanoid.guide 整理的 Apptronik Apollo 参数资料',p:'Humanoid.guide',d:'2026-07-01',u:'https://humanoid.guide/product/apollo/',k:'媒体',sum:'行业资料库整理 Apollo 身高约 173 cm、重 160 磅、最大举升负载 25 kg，配 4 小时可热插拔电池。'},
  h28:{t:'Apptronik 与梅赛德斯-奔驰达成工厂试点部署协议',p:'Austin Technology Incubator (UT Austin)',d:'2024-03-15',u:'https://ati.utexas.edu/apptronik-and-mercedes-benz-enter-commercial-agreement-to-pilot-apollo-humanoid-robot-in-manufacturing-facilities/',k:'机构',sum:'德克萨斯大学奥斯汀分校孵化器通报 Apptronik 与梅赛德斯-奔驰达成协议，在奔驰制造工厂试点 Apollo。'},
  h29:{t:'GXO 与 Apptronik 签署合作意向书扩大 Apollo 商业部署',p:'Apptronik',d:'2026-11-12',u:'https://apptronik.com/news-collection/gxo-and-apptronik-expand-partnership-to-scale-humanoid-deployment',k:'官方',sum:'Apptronik 官方披露与 GXO 签署意向书，扩大 Apollo 运营试点并推进基于 RaaS 模式的商业化部署。'},
  h30:{t:'Harmonic Drive Systems 日本有明工厂扩产公告',p:'Harmonic Drive LLC',d:'2021-10-13',u:'https://www.harmonicdrive.net/about-us/capacity-update',k:'官方',sum:'披露投资约 65 亿日元扩建日本长野县有明工厂并提升产线自动化水平，使谐波减速器月产能由 15 万台增至 22 万台。'},
  h31:{t:'绿的谐波 2020 年科创板首次公开发行招股说明书',p:'绿的谐波（巨潮资讯）',d:'2020-08-25',u:'https://static.cninfo.com.cn/finalpage/2020-08-25/1208236965.PDF',k:'官方',sum:'绿的谐波招股书披露核心产品为面向工业机器人的精密谐波减速器，规划年产 50 万台募投项目。'},
  h32:{t:'绿的谐波 2025 年年度报告',p:'绿的谐波（巨潮资讯）',d:'2026-04-23',u:'https://static.cninfo.com.cn/finalpage/2026-04-23/1225149955.PDF',k:'官方',sum:'绿的谐波年报披露产品覆盖谐波减速器、行星滚柱丝杠与机电一体化，Y 系列采用三次谐波技术与新齿形设计。'},
  h33:{t:'来福谐波完成第 100 万台谐波减速器交付',p:'人民网',d:'2026-04-28',u:'http://finance.people.com.cn/n1/2026/0428/c1004-40710325.html',k:'媒体',sum:'报道浙江来福谐波宣布完成第 100 万台谐波减速器交付，建成 47,000 平方米自动化产线工厂。'},
  h34:{t:'来福谐波港股招股书申请版本',p:'来福谐波（港交所披露易）',d:'2026-06-13',u:'https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0622/2026062200048_c.pdf',k:'官方',sum:'来福谐波港股招股书引述灼识咨询称 2025 年中国份额 21.4% 排第二，并自述谐波减速器定位精度达 ±15 角秒、寿命超 10,000 小时且已量产交付人形机器人领域。'},
  h35:{t:'Nabtesco 精密减速器 RV-E 系列官方产品页',p:'Nabtesco',d:'2026-11',u:'https://precision.nabtesco.com/en/products/detail/RV-E',k:'官方',sum:'Nabtesco 官网披露其精密减速器 RV-E 系列居全球精密减速器市占率第一，累计产量达 700 万台。'},
  h36:{t:'中国证券报报道斯菱智驱与五洲新春机器人零部件进展',p:'中国证券报',d:'2026-11-04',u:'https://www.cs.com.cn/ssgs/cj2020/2026/11/04/detail_2026110410049627.html',k:'媒体',sum:'报道斯菱智驱谐波减速器开始小批量生产，五洲新春机器人零部件业务获超千万元营收，并引述单台人形机器人需配套 150 多个轴承。'},
  h37:{t:'瑞士 Rollvis RV/HRV 高精度行星滚柱丝杠产品介绍',p:'Rollvis SA',d:'2025-09-04',u:'https://rollvis.com/rv-planetary-roller-screws/',k:'官方',sum:'Rollvis 官网介绍高精度行星滚柱丝杠可将电机旋转输入转化为高承载、高耐久直线运动，替代滚珠丝杠与液压驱动。'},
  h38:{t:'Ewellix EMA-100 重载机电直线执行器技术报道',p:'Linear Motion Tips',d:'2026-05-22',u:'https://www.linearmotiontips.com/bonus-heavy-duty-electric-actuation-in-off-highway-applications/',k:'媒体',sum:'报道舍弗勒旗下 Ewellix EMA-100 机电直线执行器滚珠丝杠版最大推力 60 kN，滚柱丝杠版最大推力达 82 kN。'},
  h39:{t:'恒立液压 2025 年年度报告',p:'恒立液压（巨潮资讯）',d:'2026-04-21',u:'https://static.cninfo.com.cn/finalpage/2026-04-21/1225127026.PDF',k:'官方',sum:'恒立液压年报披露行星滚柱丝杠已完成送样和初步量产，线性驱动项目具备年产直线导轨 36 万米、磨削滚珠丝杠 7 万套能力。'},
  h40:{t:'贝斯特 2025 年年度报告摘要',p:'贝斯特（巨潮资讯）',d:'2026-03-31',u:'https://static.cninfo.com.cn/finalpage/2026-03-31/1225057935.PDF',k:'官方',sum:'贝斯特年报摘要披露面向工业母机与人形机器人布局高精度滚珠/滚柱丝杠副、微型丝杠、直线导轨副与直线执行器。'},
  h41:{t:'五洲新春 2025 年年度报告',p:'五洲新春（巨潮资讯）',d:'2026-04-28',u:'https://static.cninfo.com.cn/finalpage/2026-04-28/1225214708.PDF',k:'官方',sum:'五洲新春年报披露已研发机器人行星滚柱丝杠、滚珠丝杠及微型丝杠，正与多家未点名行业知名客户推进送样测试与小批量供货。'},
  h42:{t:'北特科技 2026 年半年度报告',p:'北特科技（巨潮资讯）',d:'2026-08-26',u:'https://static.cninfo.com.cn/finalpage/2026-08-26/1225501025.PDF',k:'官方',sum:'北特科技半年报披露持续配合客户开发含微型在内的多种丝杠，已具备规模化量产基本条件，并推进江苏昆山及泰国基地建设。'},
  h43:{t:'Kollmorgen 推出新一代机器人用 TBM2G 无框伺服电机',p:'Motion Control Tips',d:'2022-04-19',u:'https://www.motioncontroltips.com/kollmorgen-debuts-new-generation-of-robot-ready-frameless-servo-motors/',k:'媒体',sum:'报道 Kollmorgen TBM2G 系列无框伺服电机采用紧凑电磁设计，在宽转速范围内兼顾高扭矩与高效率。'},
  h44:{t:'Maxon 推出 43 mm 外径 EC 45 Flat 无框无刷电机套件',p:'Motion Control Tips',d:'2022-10-17',u:'https://www.motioncontroltips.com/new-43mm-od-frameless-brushless-servo-motor-kits-maxon/',k:'媒体',sum:'报道 Maxon EC 45 Flat 无框伺服电机套件外径 43 mm、功率 30 W 至 70 W，仅由转子与定子构成。'},
  h45:{t:'Maxon 推出 60 mm 外径 EC 60 Flat 无框无刷电机套件',p:'Motion Control Tips',d:'2022-10-17',u:'https://www.motioncontroltips.com/new-60-mm-od-frameless-brushless-servo-motor-kits-maxon/',k:'媒体',sum:'报道 Maxon EC 60 Flat 无框伺服电机套件外径 60 mm、功率 70 W 至 100 W，具备低压绕组与高极对数特征。'},
  h46:{t:'FAULHABER 有刷直流空心杯微电机产品页',p:'FAULHABER',d:'2026-11',u:'https://www.faulhaber.com/en/products/dc-motors/',k:'官方',sum:'FAULHABER 官网介绍其有刷直流微电机采用紧凑无铁芯（空心杯）结构，具备低转子惯量与无齿槽转矩运行特性。'},
  h47:{t:'步科股份推出第四代 FMK 大中空无框力矩电机',p:'新浪财经',d:'2026-06-24',u:'https://finance.sina.com.cn/wm/2026-06-24/doc-iniepeiw3006975.shtml',k:'媒体',sum:'报道步科股份人形机器人关节方案核心采用第四代 FMK 大中空无框力矩电机，适配全尺寸关节。'},
  h48:{t:'步科股份 2026 年前三季度无框力矩电机出货量研报摘要',p:'新浪财经（券商研报摘要）',d:'2026-11-09',u:'https://stock.finance.sina.com.cn/stock/go.php/vReport_Show/kind/search/rptid/847558318763/index.phtml',k:'券商',sum:'券商研报摘要披露步科股份 2026 年 1 至 9 月无框力矩电机累计出货约 21 万台，第三季度单季超 10 万台、单月峰值近 5 万台。'},
  h49:{t:'鸣志电器 2025 年半年度业绩说明会公告',p:'鸣志电器（巨潮资讯）',d:'2025-09-06',u:'https://static.cninfo.com.cn/finalpage/2025-09-06/1224640298.PDF',k:'官方',sum:'鸣志电器公告披露已形成无框电机、空心杯/微型伺服、编码器、微型减速机/丝杠及一体化关节模组平台，具备批量供货能力。'},
  h50:{t:'鸣志电器人形机器人领域合作进展报道',p:'新浪财经',d:'2025-01-22',u:'https://finance.sina.com.cn/stock/relnews/cn/2025-01-22/doc-inefvuvv7549485.shtml',k:'媒体',sum:'报道鸣志电器 2019 年收购 T Motion 掌握空心杯驱动控制技术，截至 2024 年 11 月与中美超 20 家未点名人形机器人企业建立合作。'},
  h51:{t:'伟创电气回应人形机器人核心模组与配件布局',p:'新浪财经',d:'2025-03-04',u:'https://finance.sina.com.cn/stock/relnews/cn/2025-03-04/doc-inenmakc9278387.shtml',k:'媒体',sum:'报道伟创电气称其旋转关节模组、空心杯电机动力系统及对应驱动器、无框电机等配件可直接用于人形机器人。'},
  h52:{t:'禾川科技成立人形机器人事业部及产品布局报道',p:'中国证券报',d:'2024-04-08',u:'https://www.cs.com.cn/cj2020/202404/t20240408_6399993.html',k:'媒体',sum:'报道禾川科技 2023 年成立人形机器人事业部，产品覆盖驱动器、无框力矩电机、空心杯电机、编码器及传感器等。'},
  h53:{t:'ATI Industrial Automation 面向人形机器人发布 Mini85 传感器',p:'ATI Industrial Automation',d:'2007-08-15',u:'https://www.ati-ia.com/company/NewsArticle.aspx?id=617918852',k:'官方',sum:'ATI 官方发布面向人形机器人应用场景开发的 Mini85 六轴力/力矩传感器。'},
  h54:{t:'坤维科技 KWR36 系列微型六轴力传感器展商资料',p:'ITES 深圳工业展（展商资料）',d:'2025-09-30',u:'https://www.iteschina.com/zh-cn/products/details/13814',k:'机构',sum:'展商资料介绍坤维科技 KWR36 微型六轴力传感器采用应变电测与六轴联合标定，实时测量正交三方向力与力矩。'},
  h55:{t:'宇立仪器 C025XX-C060XX 人形机器人腕部六轴力矩传感器',p:'世界机器人大会官网（展商产品）',d:'2026-08',u:'https://www.worldrobotconference.com/expo/product/1089.html',k:'机构',sum:'世界机器人大会展商产品页披露宇立仪器开发 C025XX-C060XX 系列六轴力矩传感器，适配人形机器人腕部安装要求。'},
  h56:{t:'柯力传感董秘问答披露六维力传感器应用场景',p:'柯力传感（新浪财经董秘问答）',d:'2024-10-16',u:'https://finance.sina.com.cn/stock/relnews/dongmiqa/2024-10-16/doc-incstxuw0495698.shtml',k:'媒体',sum:'转述柯力传感董秘问答，称公司六维力传感器可用于机器手臂运动与工作载荷监测及曲面研磨抛光等精密测控。'},
  h57:{t:'柯力传感 2025 年业绩说明会披露机器人多模态传感体系',p:'新浪财经',d:'2025-11-14',u:'https://finance.sina.com.cn/jjxw/2025-11-14/doc-infxhutq5026052.shtml',k:'媒体',sum:'报道柯力传感已初步构建以六维力传感器为核心、融合触觉与 IMU 的机器人传感方案，并投资他山科技与北微传感。'},
  h58:{t:'汉威科技 2026 年 4 月业绩说明会及投资者关系记录公告',p:'汉威科技（巨潮资讯）',d:'2026-04-24',u:'https://static.cninfo.com.cn/finalpage/2026-04-24/1225185939.PDF',k:'官方',sum:'汉威科技公告披露 IMU 与多维力传感器已在部分机器人企业试用、自产硅基 MEMS 力敏应变片批量上市，旗下苏州能斯达柔性触觉传感器规模放大。'},
  h59:{t:'他山科技在 2026 WAIC 首发动态触觉感知芯片“绿宝石 E10A”',p:'新华网',d:'2026-07-17',u:'http://www3.xinhuanet.com/tech/20260717/d66a7bb7dcf8414baeab73d6499b785e/c.html',k:'媒体',sum:'报道他山科技携动态触觉感知芯片“绿宝石 E10A”等新品亮相 2026 WAIC，构建覆盖芯片、数据与产业的触觉感知方案。'},
  h60:{t:'长春禹衡光学官方网站企业简介',p:'禹衡光学',d:'2026-08',u:'https://www.yu-heng.cn/',k:'官方',sum:'禹衡光学官网介绍其为专业研发制造编码器、光栅尺及旋转变压器的高新技术企业。'},
  h61:{t:'步科股份 2024 年 ESG 报告披露 iSMK 驱动电机一体机',p:'步科股份（巨潮资讯）',d:'2025-04-25',u:'https://static.cninfo.com.cn/finalpage/2025-04-25/1223281749.PDF',k:'官方',sum:'步科股份 ESG 报告披露 iSMK 驱动电机一体机将电机、驱动器、编码器与抱闸进行了高度集成设计。'},
  h62:{t:'THK 新增高刚性系列交叉滚柱轴环 RB-H/RE-H/RU-H 型',p:'THK',d:'2022-06-28',u:'https://www.thk.com/?q=cn/node/23005',k:'官方',sum:'THK 官方发布 91 种型号的高刚性交叉滚柱轴环，垂直排列圆柱滚柱使单轴承同时承受径向、轴向与力矩载荷。'},
  h63:{t:'洛阳鸿元轴承 HRU 系列交叉圆柱滚子轴承产品页',p:'洛阳鸿元轴承',d:'2026-07',u:'https://www.honb.com/products_show/7.html',k:'官方',sum:'洛阳鸿元官网介绍 HRU 系列交叉圆柱滚子轴承内外圈带安装孔，安装时无需固定法兰和支撑座。'},
  h64:{t:'机器人减速器配套轴承结构行业专题分析',p:'新浪财经',d:'2023-08-01',u:'https://finance.sina.com.cn/stock/stockzmt/2023-08-01/doc-imzesvcy0118599.shtml',k:'媒体',sum:'行业专题分析指出每个谐波减速器通常配套 1 个交叉滚子轴承和 1 个柔性轴承。'},
  h65:{t:'长盛轴承投资者关系活动记录表披露宇树合作与自润滑轴承',p:'中国证券报（引述投资者关系记录）',d:'2025-02-18',u:'https://jnzstatic.cs.com.cn/zzb/htmlInfo/1da310df1312b142391b96e1ba1925f8.html',k:'媒体',sum:'引述长盛轴承公告称已与宇树科技签订合作协议并取得订单，机器人关节自润滑轴承实现小批量销售但营收占比不足 1%。'},
  h66:{t:'Shadow Robot 经典腱绳驱动灵巧手官方产品页',p:'Shadow Robot Company',d:'2023-09-19',u:'https://shadowrobot.com/dexterous-hand-series/',k:'官方',sum:'Shadow Robot 官网介绍经典灵巧手内置 20 个电机并采用腱绳驱动，具备 20 个主动自由度与 4 个欠驱动关节共 24 自由度。'},
  h67:{t:'特斯拉 Optimus 下一代 22 自由度灵巧手方案转述报道',p:'新浪财经',d:'2025-05-01',u:'http://finance.sina.com.cn/stock/stockzmt/2025-05-01/doc-ineuzuvx3236160.shtml',k:'媒体',sum:'行业转述称 Optimus 下一代灵巧手具备 22 个自由度，因手部空间受限将驱动装置全部移至前臂并采用腱绳传动。'},
  h68:{t:'因时科技仿人五指灵巧手与微型伺服电缸产品页',p:'因时科技',d:'2022-04-27',u:'https://www.inspire-robots.com/dexterous%20hands/',k:'官方',sum:'因时科技官网介绍其仿人五指灵巧手与微型伺服电缸产品，电缸采用电机与丝杠中心轴线平行布置结构。'},
  h69:{t:'灵心巧手（LinkerBot）世界机器人大会展商介绍',p:'世界机器人大会官网（展商信息）',d:'2026-08',u:'https://www.worldrobotconference.com/expo/company/514.html',k:'机构',sum:'展商资料披露灵心巧手覆盖腱绳、连杆、直驱三大技术路线，Linker Hand O30 采用高自由度直驱设计。'},
  h70:{t:'傲意科技发布第二代机器人灵巧手 ROH-AP001',p:'科技日报',d:'2025-05-30',u:'https://www.stdaily.com/web/gdxw/2025-05/30/content_348226.html',k:'媒体',sum:'报道傲意科技推出第二代灵巧手 ROH-AP001，重 640 克、高 184 毫米，搭载高密度点阵触觉传感器。'},
  h71:{t:'兆威机电在深圳发布新一代仿生灵巧手 ZWHAND',p:'新浪财经',d:'2025-07-06',u:'https://finance.sina.com.cn/stock/relnews/cn/2025-07-06/doc-infepnsi0749533.shtml',k:'媒体',sum:'报道兆威机电于 2025 年 7 月在深圳正式发布新一代仿生灵巧手 ZWHAND。'},
  h72:{t:'NVIDIA 发布面向人形机器人的 Jetson Thor 与 Isaac GR00T 平台',p:'NVIDIA',d:'2024-03',u:'https://nvidianews.nvidia.com/news/foundation-model-isaac-robotics-platform',k:'官方',sum:'NVIDIA 首发 Blackwell 架构 Jetson Thor 平台，公布 800 FP8 TFLOPS AI 算力，并点名 1X、Agility、Apptronik、波士顿动力、Figure、傅利叶、Sanctuary、宇树与小鹏等合作对象。'},
  h73:{t:'NVIDIA Jetson Thor 系列模组官方规格页',p:'NVIDIA',d:'2026-10',u:'https://www.nvidia.com/en-us/autonomous-machines/embedded-systems/jetson-thor/',k:'官方',sum:'NVIDIA 官网披露 Jetson Thor 模组最高提供 2,070 FP4 TFLOPS AI 算力与 128 GB 内存，性能较前代提升 7.5 倍、能效提升 3.5 倍。'},
  h74:{t:'波士顿动力深化与 NVIDIA 合作，电动 Atlas 导入 Jetson Thor',p:'Boston Dynamics',d:'2025-03-18',u:'https://bostondynamics.com/news/boston-dynamics-expands-collaboration-with-nvidia/',k:'官方',sum:'波士顿动力官方宣布电动 Atlas 率先设计导入 NVIDIA Jetson Thor 计算平台并在 Isaac Lab 中训练技能。'},
  h75:{t:'Agility Robotics 宣布 Digit 采用 NVIDIA Jetson Thor',p:'Agility Robotics',d:'2025-08-25',u:'https://www.agilityrobotics.com/content/agility-robotics-powering-the-future-of-robotics-with-nvidia-jetson-thor',k:'官方',sum:'Agility Robotics 官方宣布采用 NVIDIA Jetson Thor 满足 Digit 在复杂环境中的端侧实时 AI 算力需求。'},
  h76:{t:'NVIDIA Isaac GR00T 端到端真机部署官方文档',p:'NVIDIA',d:'2026-11',u:'https://docs.nvidia.com/learning/physical-ai/gr00t-e2e-workflow/latest/real-robot-workflow/real-overview.html',k:'官方',sum:'NVIDIA 官方文档展示基于宇树 G1（配 Dex3-1 手、头部 Intel RealSense 相机）与 Jetson AGX Thor 的 GR00T 真机工作流。'},
  h77:{t:'亿纬锂能发布机器人快充与高能量密度电池方案',p:'亿纬锂能',d:'2025-08',u:'https://www.evebattery.com/news-962',k:'官方',sum:'亿纬锂能官方披露 G26P 功率电芯支持 9 分钟快充、G26Q 能量电芯能量密度达 310 Wh/kg，并推出热插拔双电技术。'},
  h78:{t:'欣旺达港股上市申请披露人形机器人电池研发目标',p:'中国能源报（人民网）',d:'2025-08-25',u:'https://paper.people.com.cn/zgnyb/pc/content/202508/25/content_30099935.html',k:'媒体',sum:'报道欣旺达在港股上市申请中披露布局人形机器人电池，目标将电芯能量密度提升至 350 Wh/kg。'},
  h79:{t:'蓝思科技公告与智元机器人合作并批量交付灵犀 X1 相关产品',p:'中国基金报',d:'2025-01-23',u:'https://www.chnfund.com/article/AR5728b0a0-0a36-ece9-28ad-3a17a5a1331e',k:'媒体',sum:'报道蓝思科技公告已与智元机器人合作，批量交付灵犀 X1 相关产品并参与核心部件组装与测试。'},
  h80:{t:'领益智造官网披露与智元机器人签署战略合作及 ODM 框架协议',p:'领益智造',d:'2025-06-04',u:'https://www.lingyiitech.com/pressrelease/info_itemid_48.html',k:'官方',sum:'领益智造官网披露与智元先后签署战略合作及 ODM 框架协议，并拟组建合资公司聚焦工业具身机器人研发与生产组装。'},
  h81:{t:'均普智能与智元机器人合资成立普智机器人公司',p:'科技日报',d:'2025-04-08',u:'https://www.stdaily.com/web/gdxw/2025-04/08/content_321514.html',k:'媒体',sum:'报道均普智能旗下均普机器人研究院与智元共同成立普智机器人公司，开展通用人形机器人本体共研、生产与销售。'},
  h82:{t:'宁波华翔互动平台确认代工制造智元机器人远征系列',p:'中国证券报',d:'2026-11-06',u:'https://jnzstatic.cs.com.cn/zzb/htmlInfo/137487.html',k:'媒体',sum:'报道宁波华翔在互动平台明确回复，确认智元机器人的远征系列由公司代工生产制造。'},
  h83:{t:'宁波华翔互动平台回应整机代工与关节模组订单情况',p:'中国证券报',d:'2026-09-08',u:'https://jnzstatic.cs.com.cn/zzb/htmlInfo/132761.html',k:'媒体',sum:'报道宁波华翔回应整机代工和关节模组业务订单充足，2026 年下半年将逐步放量，当次回应未点名客户。'},
  h84:{t:'富临精工公告拟与智元合作并披露电关节样机小批量生产',p:'中国证券报',d:'2024-10-11',u:'https://www.cs.com.cn/ssgs/gsxw/202410/t20241011_6445149.html',k:'媒体',sum:'报道富临精工拟与智元机器人等签署框架协议组建项目公司，其谐波与行星两平台电关节样机已完成并小批量生产。'},
  h85:{t:'智元与富临精工达成数千万元项目合作部署近百台远征 A2-W',p:'新浪科技',d:'2025-08-11',u:'https://finance.sina.com.cn/tech/2025-08-11/doc-infkqmzi9904971.shtml',k:'媒体',sum:'报道智元宣布与富临精工达成数千万元项目合作，近百台远征 A2-W 机器人将部署至富临精工工厂。'},
  h86:{t:'智元工业级机器人精灵 G2 获龙旗科技数亿元采购订单',p:'中国证券报',d:'2025-10-16',u:'https://jnzstatic.cs.com.cn/zzb/htmlInfo/106300.html',k:'媒体',sum:'报道智元发布精灵 G2 并宣布获龙旗科技数亿元订单，切入消费电子精密制造核心场景。'},
  h87:{t:'Jabil 与 Apptronik 达成 Apollo 人形机器人代工与产线部署合作',p:'Jabil',d:'2025-02-25',u:'https://investors.jabil.com/news/news-details/2025/Apptronik-and-Jabil-Collaborate-to-Scale-Production-of-Apollo-Humanoid-Robots-and-Deploy-in-Manufacturing-Operations/default.aspx',k:'官方',sum:'Jabil 官方公告与 Apptronik 达成战略合作，代工制造 Apollo 并将其部署于 Jabil 自有工厂产线。'},
  h88:{t:'TrendForce 预测 2026 年全球人形机器人出货量超 5 万台',p:'TrendForce',d:'2025-12-09',u:'https://www.trendforce.com/presscenter/news/20251209-12825.html',k:'机构',sum:'TrendForce 预测 2026 年全球人形机器人出货量将超 50,000 台，同比增幅超过 700%。'},
  h89:{t:'TrendForce 预测 2035 年人形机器人固态电池需求超 74 GWh',p:'TrendForce',d:'2026-01-28',u:'https://www.trendforce.com/presscenter/news/20260128-12902.html',k:'机构',sum:'TrendForce 预测到 2035 年人形机器人对固态电池需求预计超 74 GWh，较 2026 年增长逾 1,000 倍。'},
  h90:{t:'TrendForce 预测 2026 年中国人形机器人产量大增 94%',p:'TrendForce',d:'2026-04-09',u:'https://www.trendforce.com/presscenter/news/20260409-13007.html',k:'机构',sum:'TrendForce 预测 2026 年中国人形机器人产量同比增长 94%，宇树与智元预计合计占中国近 80% 份额。'},
  h91:{t:'IDC 统计 2026 年上半年全球出货近 2.5 万台并预测 2030 年超 75 万台',p:'Gasgoo（引述 IDC）',d:'2026-10-09',u:'https://autonews.gasgoo.com/articles/news/idc-agibot-leads-global-humanoid-robot-shipments-with-over-8600-units-in-h1-2108532019490680833',k:'媒体',sum:'盖世汽车引述 IDC 数据显示 2026 年上半年全球出货接近 25,000 台（中国占约 77.9%），预测 2030 年全球年出货量超 750,000 台。'},
  h92:{t:'高盛预测 2035 年人形机器人市场规模 380 亿美元并测算成本降幅',p:'Goldman Sachs',d:'2024-02-27',u:'https://www.goldmansachs.com/insights/articles/the-global-market-for-robots-could-reach-38-billion-by-2035',k:'券商',sum:'高盛预测 2030 年全球基准出货量超 25 万台、2035 年达 140 万台（380 亿美元），并测算单台制造成本一年内下降 40% 至 3 万—15 万美元。'},
  h93:{t:'摩根士丹利上调 2026 年及 2030 年中国人型机器人出货预测',p:'South China Morning Post（引述 Morgan Stanley）',d:'2026-06-24',u:'https://www.scmp.com/tech/article/3358210/morgan-stanley-raises-china-humanoid-robot-shipment-forecast-50000-units',k:'媒体',sum:'南华早报引述摩根士丹利报告，将中国 2026 年出货预测上调至 50,000 台，2030 年预测由 262,000 台上调至 446,000 台。'},
  h94:{t:'摩根士丹利预测 2050 年全球在用人形机器人接近 10 亿台',p:'TechDogs（引述 Morgan Stanley）',d:'2026-08-27',u:'https://www.techdogs.com/td-articles/trending-stories/inside-the-race-to-one-billion-humanoid-robots-by-2050',k:'媒体',sum:'转述摩根士丹利长期预测：到 2050 年全球在用人形机器人接近 10 亿台、市场规模 5 万亿美元，高收入国家单机价格由 20 万美元降至 5 万美元。'}
 };

 const LEVELS={
  bot:{
   name:'人形机器人整机',
   en:'Humanoid robot',
   scale:'示意模型，未按真实尺寸',
   intro:'人形机器人将视觉感知、端侧算力、动力电池、多自由度机电执行器与末端灵巧手集成于双足拟人构型之中。各家整机路线差异显著，覆盖全旋转关节、旋转与直线混合关节以及腱绳驱动等不同方案，当前落地节奏集中在工业制造、仓储物流与早期家用预订。',
   stats:[
    ['近2.5万台','IDC 统计 2026 年 H1 全球出货量','h91'],
    ['超5万台','TrendForce 预测 2026 年全球出货量','h88'],
    ['超75万台','IDC 预测 2030 年全球年出货量','h91'],
    ['3万—15万美元','高盛测算单台制造成本区间','h92']
   ],
   parts:[
    {
     id:'head',name:'头部感知与视觉',en:'Head & vision',qty:'1套',
     blurb:'承担环境建图、目标识别与姿态估计，常见配置为双目 RGB 或深度摄像头配合惯性测量单元，部分机型配备头部俯仰/偏航自由度以扩展视野。',
     facts:[
      ['Figure 自述第三代机型 Figure 03 采用全新视觉架构，单摄像头帧率翻倍、延迟降至四分之一、视场角扩大 60%，结构更紧凑。','h6'],
      ['优必选自述工业人形机器人 Walker S2 头部采用纯 RGB 双目视觉方案（其自述为国内首个）。','h11'],
      ['据 IT 之家报道，智元 2026 年 11 月发布的灵犀 X2 焕新版配置 2 个头部自由度。','h17'],
      ['NVIDIA 官方端到端部署文档显示，其 Isaac GR00T 真机工作流在宇树 G1 头部装配 Intel RealSense 摄像头。','h76'],
      ['柯力传感在 2025 年业绩说明会上自述，已初步构建融合六维力、触觉与 IMU 的机器人多模态传感方案（原文没有点名整机客户）。','h57'],
      ['汉威科技 2026 年 4 月公告自述，公司 IMU 与多维力传感器已在部分机器人企业试用（原文没有点名具体客户）。','h58']
     ],
     chain:[
      ['上游','CMOS 图像传感器、光学镜头、MEMS 惯性器件与视觉处理芯片'],
      ['中游','双目/深度相机模组、IMU 模组与头部云台总成'],
      ['下游','各人形机器人整机厂的感知与具身智能导航栈']
     ],
     sup:[
      ['Intel','美国','RealSense 深度相机（见于 NVIDIA 宇树 G1 真机工作流）','A',['h76']],
      ['汉威科技','中国','IMU 与多维力传感器试用（没有点名客户）','A',['h58']],
      ['柯力传感','中国','融合 IMU/力觉/触觉多模态传感体系（没有点名客户）','B',['h57']]
     ],
     rep:['h6','h11','h17','h76','h58'],
     take:'头部感知正围绕低延迟与紧凑封装演进，纯视觉双目与深度相机路线并存，公开披露的头部传感器直接定点客户仍然较少。'
    },
    {
     id:'torso',name:'躯干与整机本体',en:'Torso & main body',qty:'1套',
     blurb:'躯干构成整机主承载结构，容纳主控算力、动力电池与腰髋核心接口，同时也是各整机厂与代工企业总装交付的核心载体。各家官方参数与商业部署差异明显。',
     facts:[
      ['据 New Atlas 报道，特斯拉 2023 年 12 月发布的 Optimus Gen 2 较前代减重 10 公斤、步行速度提升 30%。','h2'],
      ['Figure 自述在自建工厂 BotQ 建设第一代产线，设计年产能最高可达 12,000 台人形机器人。','h4'],
      ['Figure 自述 Figure 02 在宝马斯帕坦堡工厂完成 11 个月产线部署，累计运行超 1,250 小时、装载超 90,000 个钣金件，参与生产超 30,000 辆 X3 汽车。','h7'],
      ['据第一财经报道，宇树科技 Unitree G1 与 H1 于 2025 年 2 月在京东线上首发，售价分别为 99,000 元和 650,000 元。','h9'],
      ['据 IT 之家报道，宇树科技消费级入门机型 Unitree R1 整机重约 25 千克（同一报道另一处写约 27 千克）、具备 26 个关节自由度，2025 年 7 月以 3.99 万元起售发布，2026 年 6 月下调至 2.99 万元起现货发售。','h10'],
      ['优必选自述 Walker S2 采用高扭矩腰关节设计，支持 ±162° 自由转向与 125° 俯仰，可在 0 至 1.8 米空间内搬运 15 公斤重物。','h11'],
      ['据新华网报道，优必选 Walker S1 进入比亚迪工厂实训，此前其人形机器人曾在吉利极氪 5G 智慧工厂连续工作 21 天。','h12'],
      ['据 IT 之家报道，优必选于 2025 年 9 月获得 2.5 亿元采购合同，以 Walker S2 为主并在当年启动交付（原文没有点名采购客户）。','h13'],
      ['智元自述重载机型远征 A2-Max 可搬起 40 公斤航空箱；开源机型灵犀 X1 采用串并联混合手臂与差分双肩关节，整臂重 2.5 公斤、全身 30 多个自由度。','h14'],
      ['据新浪科技报道，2025 年 1 月智元第 1,000 台通用具身机器人下线，含 731 台双足人形机器人（远征 A2/灵犀 X1）和 269 台轮式机器人。','h15'],
      ['智元援引 IDC 数据自述，2026 年上半年智元人形机器人出货超 8,600 台，占全球份额约 35%。','h16'],
      ['据 IT 之家报道，智元 2026 年 11 月发布的灵犀 X2 焕新版拥有 31 个本体自由度。','h17'],
      ['波士顿动力自述 CES 2026 发布的量产版全电动 Atlas 具备 56 个自由度、2.3 米臂展及最高 50 公斤举升能力，2026 年全部产能已分配给现代汽车 RMAC 与 Google DeepMind。','h18'],
      ['波士顿动力自述量产版电动 Atlas 身高 1.9 米、可重复搬运 30 公斤；现代汽车集团规划新建年产能数千台的机器人工厂。','h19'],
      ['Agility Robotics 自述在美国俄勒冈州建设 70,000 平方英尺 RoboFab 工厂，首年规划百台级产能并可扩展至年产超 10,000 台 Digit。','h20'],
      ['亚马逊官方宣布引入 Agility Robotics 的 Digit 双足机器人用于履约中心测试作业。','h21'],
      ['GXO Logistics 披露自 2024 年达成多年期 RaaS 协议以来，Digit 已在佐治亚州 Flowery Branch 仓库累计搬运超 100,000 个料箱。','h22'],
      ['Agility Robotics 自述 GXO 将于 2027 年把 Digit 扩展至北卡和田纳西两座新仓库，同时新增三家制造业客户（原文没有点名具体客户）。','h23'],
      ['1X Technologies 于 2024 年 8 月发布家用双足原型 NEO Beta；2025 年 10 月自述量产版 NEO 重 29.94 公斤、举升超 68 公斤、搬运 24.95 公斤、噪声 22 dB，Early Access 售价 20,000 美元。','h25'],
      ['Apptronik 自述基于包括 NASA Valkyrie 在内的 10 余款机器人研发经验推出 Apollo；据行业资料库 Humanoid.guide 整理，Apollo 身高约 173 厘米、重 160 磅、最大举升负载 25 公斤。','h27'],
      ['据德克萨斯大学奥斯汀分校孵化器通报，Apptronik 与梅赛德斯-奔驰达成协议，在奔驰工厂试点 Apollo；2026 年 11 月 Apptronik 与 GXO 签署意向书推进 RaaS 商业部署。','h29'],
      ['整机代工方面：蓝思科技公告批量交付智元灵犀 X1 相关产品并参与核心部件组装测试（中国基金报）；领益智造自述与智元签署战略合作及 ODM 框架协议；均普智能与智元合资成立普智机器人；宁波华翔确认代工智元远征系列；Jabil 公告代工 Apptronik Apollo。','h82'],
      ['据新浪科技与中国证券报报道，智元与富临精工达成数千万元项目合作部署近百台远征 A2-W，并宣布工业级精灵 G2 获龙旗科技数亿元采购订单。','h86'],
      ['出货量预测方面：TrendForce 预测 2026 年全球出货超 50,000 台（同比增超 700%）、中国产量增 94% 且宇树与智元合计占中国近 80% 份额；IDC 统计 2026 年上半年全球出货近 25,000 台（中国占约 77.9%）并预测 2030 年超 750,000 台。','h91'],
      ['券商与投行预测方面：高盛预测 2030 年全球基准出货超 25 万台、2035 年达 140 万台（380 亿美元）并测算单台成本一年降 40% 至 3 万—15 万美元；摩根士丹利将中国 2026 年及 2030 年出货预测上调至 50,000 台与 446,000 台，并预测 2050 年全球在用近 10 亿台、市场规模 5 万亿美元。','h92']
     ],
     chain:[
      ['上游','轻量化结构件材料、精密关节模组、电池包与主控计算模组'],
      ['中游','整机厂自建产线（如 BotQ、RoboFab）与电子/汽车零部件企业整机代工'],
      ['下游','汽车制造、消费电子精密装配、第三方仓储物流与家庭消费场景']
     ],
     sup:[
      ['Figure AI','美国','Figure 02/03 整机及 BotQ 产线','A',['h3','h4','h7']],
      ['Boston Dynamics','美国','全电动量产版 Atlas 整机','A',['h18','h19']],
      ['Agility Robotics','美国','Digit 整机及 RoboFab 工厂','A',['h20','h21','h22','h23']],
      ['1X Technologies','挪威/美国','家用 NEO 系列整机','A',['h24','h25']],
      ['Apptronik','美国','Apollo 整机','A',['h26','h28','h29']],
      ['优必选','中国','Walker S1/S2 工业人形整机','A',['h11','h12','h13']],
      ['智元机器人','中国','远征/灵犀/精灵系列整机','A',['h14','h15','h16','h17','h85','h86']],
      ['宇树科技','中国','Unitree H1/G1/R1 整机','B',['h8','h9','h10']],
      ['Tesla','美国','Optimus 系列整机','B',['h1','h2']],
      ['Jabil','美国','Apptronik Apollo 整机代工与产线部署','A',['h87']],
      ['领益智造','中国','与智元签署战略合作及 ODM 协议','A',['h80']],
      ['蓝思科技','中国','批量交付智元灵犀 X1 相关产品与核心部件组装测试','B',['h79']],
      ['均普智能','中国','与智元合资成立普智机器人共研与生产本体','B',['h81']],
      ['宁波华翔','中国','智元远征系列整机代工及关节模组','B',['h82','h83']]
     ],
     rep:['h4','h7','h10','h15','h18','h22','h25','h80','h82','h87','h88','h90','h91','h92','h93','h94'],
     take:'2025 至 2026 年行业从原型展示转向千台至万台级产能建设与工厂/仓库实单验证，但各机构对中长期出货量与降本斜率的预测口径差异较大，仍需跟踪实际交付复购率。'
    },
    {
     id:'compute',name:'主控计算平台',en:'Onboard compute',qty:'1套',
     blurb:'负责视觉语言动作大模型推理、全身运动规划与高频底层伺服通信，需在有限躯干空间和功耗预算内兼顾高吞吐 AI 算力与低延迟实时控制。',
     facts:[
      ['NVIDIA 于 2024 年 3 月发布基于 Blackwell 架构的 Jetson Thor 人形机器人计算平台，集成 Transformer 引擎，首发公布 FP8 AI 算力达 800 TFLOPS。','h72'],
      ['NVIDIA 官方点名正为 1X、Agility Robotics、Apptronik、Boston Dynamics、Figure AI、傅利叶智能、Sanctuary AI、宇树及小鹏等构建综合 AI 平台。','h72'],
      ['NVIDIA 官网最新规格披露，Jetson Thor 系列模组最高可提供 2,070 FP4 TFLOPS AI 算力与 128 GB 内存，自述性能较前代提升 7.5 倍、能效提升 3.5 倍。','h73'],
      ['波士顿动力宣布深化与 NVIDIA 合作，电动 Atlas 率先设计导入 Jetson Thor 计算平台并在 Isaac Lab 中训练技能。','h74'],
      ['Agility Robotics 官方宣布采用 NVIDIA Jetson Thor 满足 Digit 在复杂环境中不断增长的端侧实时 AI 算力需求。','h75'],
      ['NVIDIA 官方端到端部署文档显示，宇树 G1 可通过外接或 Unitree Thor 背包接入 Jetson AGX Thor 运行 Isaac GR00T 工作流。','h76'],
      ['据 IT 之家报道，宇树科技入门机型 Unitree R1 集成语音和图像多模态大模型。','h10']
     ],
     chain:[
      ['上游','先进制程 AI SoC、高带宽内存、实时 MCU 与嵌入式散热模组'],
      ['中游','机器人计算模组、域控制器与端侧具身智能软件栈'],
      ['下游','双足人形机器人的具身大模型推理与全身运动控制']
     ],
     sup:[
      ['NVIDIA','美国','Jetson Thor 计算平台及 Isaac/GR00T 软件栈','A',['h72','h73','h74','h75','h76']]
     ],
     rep:['h72','h73','h74','h75','h76'],
     take:'NVIDIA Jetson Thor 已成为公开案例中采用度最高的商用端侧算力底座，多家欧美及中国整机厂在真机或参考工作流中明确对接该生态。'
    },
    {
     id:'battery',name:'动力电池包',en:'Battery pack',qty:'1组',
     blurb:'人形机器人机身空间紧凑且关节瞬时峰值功率高，电池系统需在能量密度、倍率放电、散热安全与快速补能（快充或自主换电）之间取得平衡。',
     facts:[
      ['据 Electrek 报道，特斯拉在 AI Day 2022 公布 Optimus 原型机内置 2.3 kWh 电池组（官方自述可支撑约一整天工作），量产导向版采用自研电池包与电力电子系统。','h1'],
      ['Figure 自述 Figure 02 躯干内置 2.25 kWh 定制电池包，能量容量较初代提升 50% 以上。','h3'],
      ['Figure 自述 Figure 03 的 F.03 电池包容量为 2.3 kWh，支持峰值性能下 5 小时续航与 2 kW 主动冷却快充，成本较 F.02 降低 78%。','h5'],
      ['据 IT 之家报道，宇树 Unitree H1 内置 15Ah、67.2V 电池；智元灵犀 X2 焕新版电池容量约 500 Wh。','h8'],
      ['优必选自述 Walker S2 搭载热插拔自主换电系统，支持双电池无缝切换，3 分钟可完成换电。','h11'],
      ['波士顿动力自述量产版电动 Atlas 典型工况续航 4 小时，可在 3 分钟内自主完成换电以支持 24/7 连续运行。','h19'],
      ['据 Humanoid.guide 整理，Apptronik Apollo 配备可热插拔更换的 4 小时续航电池。','h27'],
      ['亿纬锂能官方披露推出机器人电池方案：G26P 功率电芯支持 9 分钟快充，G26Q 能量电芯能量密度达 310 Wh/kg，并推出热插拔双电技术（原文没有点名整机客户）。','h77'],
      ['据中国能源报报道，欣旺达在港股上市申请中披露布局人形机器人电池，目标将电芯能量密度提升至 350 Wh/kg（原文没有点名客户）。','h78'],
      ['TrendForce 预测受人形机器人商业化拉动，到 2035 年人形机器人对固态电池需求预计超过 74 GWh，较 2026 年增长逾 1,000 倍。','h89']
     ],
     chain:[
      ['上游','高镍正极、硅基负极、固态/半固态电解质与高倍率圆柱/软包电芯'],
      ['中游','定制化电池包集成、BMS 电池管理系统与主动冷却/热插拔接口'],
      ['下游','工业连续班次作业与家用场景的人形机器人能源补给']
     ],
     sup:[
      ['亿纬锂能','中国','G26P/G26Q 机器人电芯及热插拔双电方案（没有点名客户）','A',['h77']],
      ['欣旺达','中国','高能量密度人形机器人电池方案研发（没有点名客户）','B',['h78']],
      ['Figure AI','美国','自研 F.02/F.03 定制电池包','A',['h3','h5']],
      ['Tesla','美国','Optimus 自研电池包与电力电子系统','B',['h1']]
     ],
     rep:['h1','h3','h5','h11','h19','h77','h78','h89'],
     take:'当前主流全尺寸整机电池容量集中在 2 kWh 上下，单次续航普遍在 4 至 5 小时量级；面向工业 24 小时产线场景，3 分钟自主热插拔换电正成为多家整机厂的共同方案。'
    },
    {
     id:'rotact',name:'旋转关节总成',en:'Rotary actuator',qty:'按构型配置',drill:'rotact',
     blurb:'用于肩、肘、腰、髋及部分机型的膝踝旋转自由度，通常将无框力矩电机、精密减速器、编码器、轴承与驱动器集成为一体化机电模组。',
     facts:[
      ['据 Electrek 报道，特斯拉在 AI Day 2022 展示的量产导向版 Optimus 配备自研执行器。','h1'],
      ['据 IT 之家报道，宇树 Unitree H1 关节单元极限扭矩分别为膝关节约 360 N·m、髋关节约 220 N·m、手臂关节约 75 N·m、踝关节约 45 N·m。','h8'],
      ['优必选自述 Walker S2 采用高功率高扭矩腰关节设计，可抬起 15 公斤重物并实现 ±162° 自由转向。','h11'],
      ['智元自述灵犀 X1 采用串并联混合构型手臂和差分驱动双肩关节；据 IT 之家报道，灵犀 X2 焕新版膝关节峰值扭矩为 120 Nm。','h17'],
      ['波士顿动力自述量产版全电动 Atlas 具备 56 个自由度并采用全旋转关节。','h18'],
      ['鸣志电器 2025 年半年度业绩说明会公告自述，已形成含一体化关节模组在内的产品平台，实现上肢关节等批量供货（原文没有点名客户）。','h49'],
      ['伟创电气自述其旋转关节模组可直接应用于人形机器人（原文没有点名客户）；富临精工公告自研谐波和行星两平台电关节样机已完成并小批量生产；宁波华翔称关节模组订单充足。','h84']
     ],
     chain:[
      ['上游','无框力矩电机、谐波/行星/RV 减速器、交叉滚子轴承、编码器与力矩传感器'],
      ['中游','一体化旋转电关节模组组装、标定与热管理封装'],
      ['下游','人形机器人上肢、腰部与全旋转构型下肢运动单元']
     ],
     sup:[
      ['鸣志电器','中国','一体化关节模组及上肢关节批量供货（没有点名客户）','A',['h49']],
      ['伟创电气','中国','旋转关节模组（没有点名客户）','B',['h51']],
      ['富临精工','中国','谐波与行星两平台自研电关节小批量生产','B',['h84']],
      ['宁波华翔','中国','人形机器人关节模组与整机代工','B',['h83']]
     ],
     rep:['h8','h11','h17','h18','h49','h51','h83','h84'],
     take:'旋转关节是全尺寸人形机器人数量最多、单机价值占比最高的执行单元之一；不同整机厂在全旋转方案与旋转/直线混合方案之间存在明显路线分化。'
    },
    {
     id:'linact',name:'直线关节总成',en:'Linear actuator',qty:'按构型配置',drill:'linact',
     blurb:'常用于部分人形机器人下肢（髋、膝、踝）或重载承载部位，将电机旋转运动通过精密丝杠转化为高推力直线往复运动，便于沿肢体轴向布置并降低惯量。',
     facts:[
      ['智元自述重载特种人形机器人远征 A2-Max 配备腿部直线驱动关节与高扭矩关节模组，可搬起 40 公斤航空箱。','h14'],
      ['据 Linear Motion Tips 报道，舍弗勒旗下 Ewellix EMA-100 机电直线执行器提供滚珠丝杠（最大推力 60 kN）与滚柱丝杠（最大推力 82 kN）两种版本。','h38'],
      ['贝斯特 2025 年年报摘要自述，公司面向工业母机与人形机器人全面布局直线执行器及高精度滚珠/滚柱丝杠副（原文没有点名客户）。','h40']
     ],
     chain:[
      ['上游','精密电机、行星滚柱/滚珠丝杠副、推杆、支撑轴承与拉压力传感'],
      ['中游','紧凑型机电直线执行器总成集成与寿命测试'],
      ['下游','采用腿部直线驱动构型的人形机器人及重载工业移动平台']
     ],
     sup:[
      ['Ewellix（舍弗勒）','欧洲','机电直线执行器（含滚珠与滚柱丝杠版本）','B',['h38']],
      ['贝斯特','中国','面向人形机器人布局直线执行器与丝杠副（没有点名客户）','A',['h40']]
     ],
     rep:['h14','h38','h40'],
     take:'直线关节在大推力、抗冲击与肢体细长封装上具备优势，但并非所有整机厂的必选项，波士顿动力电动 Atlas 等机型仍采用全旋转路线。'
    },
    {
     id:'hand',name:'灵巧手总成',en:'Dexterous hand',qty:'2只',drill:'hand',
     blurb:'承担精细抓取与工具操作，是多自由度微型传动、触觉感知与近距视觉高度集中的末端执行器，主流技术路径包括连杆/微电缸、腱绳传动与微型直驱。',
     facts:[
      ['据 New Atlas 报道，特斯拉 Optimus Gen 2 配备 11 自由度且全手指带触觉传感器的灵巧手；另有行业转述称其下一代灵巧手提升至 22 自由度并将驱动移至前臂。','h2'],
      ['Figure 自述 Figure 02 搭载 16 自由度第四代人手尺寸灵巧手；Figure 03 双手手掌集成低延迟广角嵌入式摄像头以提供抓取近距视觉反馈。','h3'],
      ['1X 自述为 NEO 平台推出 25 自由度腱绳驱动灵巧手；Shadow Robot 自述经典腱绳灵巧手内置 20 个电机实现 24 自由度。','h25'],
      ['智元自述远征 A2-Max 配备 19 自由度工业级视触觉灵巧手；NVIDIA 官方文档提及宇树 G1 可搭载 Dex3-1 灵巧手。','h14'],
      ['专业灵巧手厂商中：因时科技主攻微型伺服电缸仿人五指手；灵心巧手自述覆盖腱绳、连杆、直驱三大路线；傲意科技发布重 640 克的 ROH-AP001；兆威机电发布新一代仿生灵巧手 ZWHAND。','h70']
     ],
     chain:[
      ['上游','空心杯/微型伺服电机、微型丝杠与齿轮箱、腱绳、触觉传感芯片与柔性阵列'],
      ['中游','多自由度仿人灵巧手整手设计与手腕集成'],
      ['下游','人形机器人柔性抓取、消费电子装配与家庭日常操作']
     ],
     sup:[
      ['Shadow Robot Company','英国','24 自由度经典腱绳驱动灵巧手','A',['h66']],
      ['因时科技','中国','微型伺服电缸与仿人五指灵巧手','A',['h68']],
      ['灵心巧手（LinkerBot）','中国','腱绳/连杆/直驱多路线灵巧手','A',['h69']],
      ['傲意科技','中国','ROH-AP001 轻量化触觉灵巧手','B',['h70']],
      ['兆威机电','中国','新一代仿生灵巧手 ZWHAND','B',['h71']],
      ['Figure AI','美国','自研 16 自由度及掌内视觉灵巧手','A',['h3','h6']],
      ['1X Technologies','挪威/美国','NEO 25 自由度腱绳灵巧手','A',['h25']]
     ],
     rep:['h2','h3','h6','h25','h66','h67','h68','h69','h70','h71'],
     take:'灵巧手自由度正从早期十余个向二十个以上演进，但自由度越高对驱动布置、布线寿命与成本的约束越紧，不同场景下欠驱动与高自由度方案将长期并存。'
    },
    {
     id:'foot',name:'足部与踝关节',en:'Foot & ankle',qty:'2只',
     blurb:'直接与地面接触并传递整机重量及落地冲击，负责双足站立平衡、步态推进与不平地面适应，对轻量化、抗冲击和踝关节扭矩响应要求较高。',
     facts:[
      ['据 IT 之家报道，宇树科技全尺寸人形机器人 Unitree H1 踝关节单元极限扭矩约 45 N·m。','h8']
     ],
     chain:[
      ['上游','高强轻质金属结构件、减震橡胶鞋底、踝部执行器与足底力觉器件'],
      ['中游','串并联踝关节机构与足部总成装配'],
      ['下游','双足人形机器人的行走控制与复杂地形适应']
     ],
     sup:[],
     rep:['h8'],
     take:'现有公开资料较少披露足部与踝部的专项供应商和细部参数，多数整机厂以自研结构件与既有执行器搭配为主。'
    },
    {
     id:'harness',name:'整机线束与配电',en:'Wiring harness & power distribution',qty:'1套',
     blurb:'承担动力母线供电与高速实时总线通信，需在多自由度旋转关节中经受高频往复弯折与扭转，对柔性线材耐疲劳寿命、电磁屏蔽与抗干扰能力有严苛要求。',
     facts:[],
     chain:[
      ['上游','高柔性耐弯折导体、屏蔽护套材料与紧凑型工业连接器'],
      ['中游','机器人专用拖链级线束加工、中空过线组件与配电板集成'],
      ['下游','人形机器人全身动力分配与实时控制总线连接']
     ],
     sup:[],
     rep:[],
     take:'当前公开披露的资料尚未对人形机器人专用线束规格与定点供应商给出充分数据，行业一般沿用工业机器人耐弯折柔性线束工艺并进一步小型化。'
    },
    {
     id:'shell',name:'外壳与结构防护',en:'Shell & enclosure',qty:'1套',
     blurb:'为内部电子、算力与传动部件提供防尘防水、碰撞缓冲与热管理风道保护，工业场景偏重环境耐受与高防护等级，家用场景侧重柔性亲和与碰撞安全。',
     facts:[
      ['波士顿动力自述量产版全电动 Atlas 具备 IP67 防护等级，工作温域覆盖 -20°C 至 40°C。','h19']
     ],
     chain:[
      ['上游','工程塑料、轻量化复合材料、织物/软包覆材料与防尘防水密封件'],
      ['中游','注塑、压铸或复材成型外壳件及表面防护涂装'],
      ['下游','工业严苛工况防护与家庭安全交互外观封装']
     ],
     sup:[],
     rep:['h19'],
     take:'公开数据主要体现整机级的环境防护等级与工作温域指标，针对外壳材料体系与专项供应商的一手披露仍较少。'
    }
   ]
  },

  rotact:{
   name:'旋转关节',
   en:'Rotary actuator',
   scale:'示意剖面，未按真实尺寸',
   intro:'旋转关节是人形机器人最主要的动力输出单元，通常将无框力矩电机定转子、精密减速器、位置编码器、交叉滚子轴承与伺服驱动器紧凑封装在同一轴线内。其设计难点在于同时压缩轴向厚度、提升扭矩密度并兼顾散热与过线空间。',
   stats:[
    ['约360 N·m','宇树 Unitree H1 膝关节极限扭矩','h8'],
    ['56个','波士顿动力电动 Atlas 全旋转自由度','h18'],
    ['约21万台','步科股份 2026 年 1—9 月无框电机出货','h48'],
    ['150余个','中证报引述单台人形机器人配套轴承量','h36']
   ],
   parts:[
    {
     id:'housing',name:'关节壳体',en:'Actuator housing',qty:'每关节1套',
     blurb:'作为无框电机定子、减速器刚轮与支撑轴承的共用结构基准，需在轻量化前提下保证极高的同轴度与刚性，并兼作电机绕组散热通道。',
     facts:[],
     chain:[
      ['上游','高强铝合金等轻金属坯料与精密压铸/锻造毛坯'],
      ['中游','多轴精密数控加工、阳极氧化与形位公差检测'],
      ['下游','一体化旋转电关节模组的结构封装与散热支撑']
     ],
     sup:[],
     rep:[],
     take:'壳体加工精度直接决定减速器啮合间隙与轴承预紧寿命，但目前公开资料中缺少独立的旋转关节壳体参数与定点披露。'
    },
    {
     id:'stator',name:'无框电机定子',en:'Frameless motor stator',qty:'每关节1件',
     blurb:'无框力矩电机的静止绕组部分，直接压装或粘接于关节壳体内壁，通过高槽满率绕组与紧凑电磁设计在低转速下输出高连续扭矩，中空结构便于线束穿行。',
     facts:[
      ['据 Motion Control Tips 报道，Kollmorgen TBM2G 系列机器人用无框伺服电机采用紧凑电磁设计，在宽转速范围内兼顾高扭矩输出与高效率。','h43'],
      ['据 Motion Control Tips 报道，Maxon EC 45 Flat 无框无刷伺服电机套件外径 43 mm，功率覆盖 30 W 至 70 W；EC 60 Flat 外径 60 mm，功率覆盖 70 W 至 100 W，具备低压绕组与高极对数特征。','h45'],
      ['据新浪财经报道，步科股份人形机器人关节方案核心采用第四代 FMK 大中空无框力矩电机，全尺寸适配颈、肩、肘、腰、髋、膝、踝及手部关节。','h47'],
      ['据新浪财经券商研报摘要，步科股份 2026 年 1 至 9 月无框力矩电机累计出货约 21 万台，第三季度单季超 10 万台、单月峰值近 5 万台（原文没有点名具体客户）。','h48'],
      ['鸣志电器 2025 年半年度业绩说明会公告自述已形成无框电机及关节模组平台（原文没有点名客户）；伟创电气自述无框电机可直接用于人形机器人；据中证报报道，禾川科技人形机器人事业部产品覆盖无框力矩电机。','h49']
     ],
     chain:[
      ['上游','低损耗硅钢片、漆包铜线、绝缘灌封材料与精密冲压绕线装备'],
      ['中游','无框力矩电机定转子套件电磁设计、绕线与灌封固化'],
      ['下游','人形机器人与协作机器人一体化旋转关节模组']
     ],
     sup:[
      ['Kollmorgen','美国','TBM2G 系列机器人无框伺服电机','B',['h43']],
      ['Maxon','瑞士','EC 45/60 Flat 无框无刷伺服电机套件','B',['h44','h45']],
      ['步科股份','中国','第四代 FMK 大中空无框力矩电机（没有点名客户）','B',['h47','h48']],
      ['鸣志电器','中国','无框电机及关节模组平台（没有点名客户）','A',['h49']],
      ['伟创电气','中国','人形机器人用无框电机（没有点名客户）','B',['h51']],
      ['禾川科技','中国','人形机器人事业部无框力矩电机（没有点名客户）','B',['h52']]
     ],
     rep:['h43','h44','h45','h47','h48','h49','h51','h52'],
     take:'无框力矩电机已呈现较明显的国产放量迹象，步科股份等厂商已披露十万台级阶段性出货，但公开资料普遍未点名终端整机客户。'
    },
    {
     id:'rotor',name:'无框电机转子',en:'Frameless motor rotor',qty:'每关节1件',
     blurb:'由永磁体与转子磁轭构成，省去传统电机自带的轴承与端盖，直接套接在关节空心轴上与减速器输入端直连，从而显著缩减关节轴向长度和重量。',
     facts:[
      ['据 Motion Control Tips 报道，Maxon EC 45 Flat 无框无刷伺服电机套件仅由转子与定子构成，不含轴承和电机轴，由关节结构直接集成。','h44'],
      ['据 Motion Control Tips 报道，Maxon EC 60 Flat 无框有槽电机套件具备高极对数与低压绕组特征，功率覆盖 70 W 至 100 W。','h45'],
      ['据新浪财经报道，步科股份第四代 FMK 无框力矩电机采用大中空设计，覆盖人形机器人全身多尺寸关节。','h47']
     ],
     chain:[
      ['上游','烧结钕铁硼高性能永磁体、转子磁轭钢件与充磁设备'],
      ['中游','无框电机定转子成套配对、动平衡校正与大中空轴套加工'],
      ['下游','一体化旋转关节的高扭矩密度直驱输入端']
     ],
     sup:[
      ['Maxon','瑞士','EC 45/60 Flat 无框电机定转子套件','B',['h44','h45']],
      ['Kollmorgen','美国','TBM2G 系列无框伺服电机定转子套件','B',['h43']],
      ['步科股份','中国','第四代 FMK 大中空无框力矩电机套件','B',['h47']]
     ],
     rep:['h43','h44','h45','h47'],
     take:'在无框电机体系中转子与定子均以套件形式配套交付，转子中空孔径与永磁体极对数设计直接约束关节内部走线和力矩密度。'
    },
    {
     id:'reducer',name:'精密减速器',en:'Precision reducer',qty:'每关节1台',drill:'harmonic',
     blurb:'将无框电机的高转速低扭矩转化为关节所需的低转速高扭矩，上肢与中小负载旋转关节常采用谐波减速器，大扭矩冲击工况亦见行星或 RV 等多路线并存。',
     facts:[
      ['Harmonic Drive Systems 公告投资约 65 亿日元扩建日本长野县有明工厂，使谐波减速器月产能由 15 万台提升至 22 万台。','h30'],
      ['绿的谐波 2025 年年报自述率先在国内实现谐波减速器工业化生产和规模化应用，其 Y 系列采用三次谐波技术取代二次谐波。','h32'],
      ['据人民网报道，来福谐波于 2026 年 4 月宣布完成第 100 万台谐波减速器交付；其港股招股书引述灼识咨询称 2025 年中国份额 21.4% 排名第二，并自述已实现人形机器人用谐波减速器量产交付（原文没有点名客户）。','h34'],
      ['Nabtesco 官网自述其精密减速器 RV-E 系列居全球精密减速器市占率第一，累计产量达 700 万台。','h35'],
      ['据中国证券报报道，斯菱智驱的谐波减速器已开始小批量生产（原文没有点名客户）；富临精工拓展谐波减速器与行星减速器两平台电关节并实现小批量生产。','h36']
     ],
     chain:[
      ['上游','特种合金钢、精密热处理、齿轮磨削/滚齿机床与精密轴承'],
      ['中游','谐波、行星及 RV 精密减速器制造与精度寿命检测'],
      ['下游','人形机器人旋转关节、工业机器人及精密转台']
     ],
     sup:[
      ['Harmonic Drive Systems','日本','谐波减速器','A',['h30']],
      ['Nabtesco','日本','RV-E 系列精密减速器','A',['h35']],
      ['绿的谐波','中国','精密谐波减速器（含 Y 系列）','A',['h31','h32']],
      ['来福谐波','中国','机器人及人形用谐波减速器（没有点名客户）','A',['h33','h34']],
      ['斯菱智驱','中国','谐波减速器小批量生产（没有点名客户）','B',['h36']],
      ['富临精工','中国','谐波与行星电关节平台小批量生产','B',['h84']]
     ],
     rep:['h30','h31','h32','h33','h34','h35','h36','h84'],
     take:'精密减速器领域日系头部保持规模优势，中国谐波厂商已迈过百万台累计交付门槛并切入人形机器人需求，同时行星与谐波路线正依关节载荷分工共存。'
    },
    {
     id:'enc',name:'关节编码器',en:'Joint encoder',qty:'每关节1—2套',
     blurb:'实时反馈电机转子电角度与关节输出端绝对位置，常采用中空磁电或光电编码器，双编码器配置可补偿减速器柔性与回差以提升末端定位精度。',
     facts:[
      ['禹衡光学官网自述为专业研发制造编码器、光栅尺及旋转变压器的企业（原文未提及人形机器人具体客户）。','h60'],
      ['鸣志电器 2025 年半年度业绩说明会公告自述，产品平台涵盖编码器及一体化关节模组（原文没有点名客户）。','h49'],
      ['据中国证券报报道，禾川科技人形机器人事业部相关产品覆盖编码器等类别（原文没有点名客户）。','h52'],
      ['步科股份 2024 年 ESG 报告披露，其 iSMK 驱动电机一体机将编码器与电机、驱动器、抱闸进行集成设计。','h61']
     ],
     chain:[
      ['上游','光电码盘/磁环材料、霍尔或光电感应芯片与信号解算 ASIC'],
      ['中游','中空绝对值编码器、旋转变压器与一体化集成模块'],
      ['下游','关节伺服闭环控制与整机运动学状态估计']
     ],
     sup:[
      ['禹衡光学','中国','编码器、光栅尺与旋转变压器制造','A',['h60']],
      ['鸣志电器','中国','关节配套编码器与模组平台（没有点名客户）','A',['h49']],
      ['禾川科技','中国','人形机器人事业部编码器产品（没有点名客户）','B',['h52']],
      ['步科股份','中国','集成编码器的一体化驱动电机（iSMK）','A',['h61']]
     ],
     rep:['h60','h49','h52','h61'],
     take:'编码器是旋转关节伺服闭环的基础器件，当前国内运动控制厂商倾向于在自研关节平台内打包集成，公开的独立定点信息仍有限。'
    },
    {
     id:'torque',name:'力矩与六维力传感器',en:'Torque & 6-axis force sensor',qty:'按关节与末端需求配置',
     blurb:'用于感知关节输出力矩或末端多维接触力，为柔顺控制、碰撞检测与精密装配提供力反馈，常见基于金属应变片或硅基 MEMS 应变原理。',
     facts:[
      ['美国 ATI Industrial Automation 官网披露，专门面向人形机器人应用场景开发了 Mini85 六轴力/力矩传感器。','h53'],
      ['据 ITES 展商资料，坤维科技 KWR36 系列微型六轴力传感器基于应变电测原理与六轴联合标定技术，可实时测量正交三方向力与力矩。','h54'],
      ['据世界机器人大会官网展商产品页，宇立仪器（SRI）推出 C025XX-C060XX 系列六轴力矩传感器，专门适配人形机器人腕部安装要求。','h55'],
      ['柯力传感在董秘问答及业绩说明会上自述，其六维力传感器可用于机器手臂运动与工作载荷监测，并初步构建以六维力为核心的多模态传感体系（原文没有点名具体客户）。','h56'],
      ['汉威科技 2026 年 4 月公告自述，公司多维力传感器已在部分机器人企业试用，自产硅基 MEMS 力敏应变片已批量上市（原文没有点名客户）。','h58']
     ],
     chain:[
      ['上游','弹性体特种金属、金属箔式或硅基 MEMS 应变片与低噪声放大电路'],
      ['中游','多维力传感器结构解耦、六轴联合标定与温度补偿'],
      ['下游','人形机器人腕踝多维力感知、柔顺控制与装配载荷监测']
     ],
     sup:[
      ['ATI Industrial Automation','美国','面向人形机器人的 Mini85 六轴力/力矩传感器','A',['h53']],
      ['宇立仪器（SRI）','中国','适配人形机器人腕部的六轴力矩传感器','A',['h55']],
      ['坤维科技','中国','KWR36 微型六轴力传感器','B',['h54']],
      ['柯力传感','中国','六维力传感器及多模态传感体系（没有点名客户）','B',['h56','h57']],
      ['汉威科技','中国','多维力传感器试用及硅基 MEMS 力敏应变片量产（没有点名客户）','A',['h58']]
     ],
     rep:['h53','h54','h55','h56','h57','h58'],
     take:'多维力传感器的难点在于高解耦精度、小型化与规模标定效率；国内多家传感器企业已推出人形适配型号并进入试用阶段，但多未公开整机客户名单。'
    },
    {
     id:'brake',name:'电磁抱闸',en:'Electromagnetic brake',qty:'关键承重关节按需配置',
     blurb:'在整机断电或急停时机械锁止关节，防止机械臂或下肢在重力作用下坠落造成人员或设备损伤，需兼顾断电响应速度、保持力矩与轻薄体积。',
     facts:[
      ['步科股份 2024 年 ESG 报告披露，其 iSMK 驱动电机一体机实现了电机、驱动器、编码器与抱闸的高度集成设计。','h61']
     ],
     chain:[
      ['上游','摩擦片材料、电磁线圈、弹簧组件与精密导磁件'],
      ['中游','超薄断电电磁抱闸制造与一体化电机内置集成'],
      ['下游','人形机器人与协作机器人断电安全保持机制']
     ],
     sup:[
      ['步科股份','中国','集成抱闸的 iSMK 驱动电机一体机','A',['h61']]
     ],
     rep:['h61'],
     take:'现有公开资料较少单独披露人形机器人电磁抱闸参数与独立供应商，常见以集成在一体化驱动电机内部的形态出现。'
    },
    {
     id:'bearing',name:'关节精密轴承',en:'Precision joint bearing',qty:'每旋转关节多套',
     blurb:'承担关节输出端倾覆力矩、径向与轴向复合载荷并维持低摩擦运转，交叉滚子轴承因单套即可承受多向载荷而广泛用于旋转关节与谐波减速器输出端。',
     facts:[
      ['THK 官网发布高刚性系列交叉滚柱轴环 RB-H/RE-H/RU-H 型共 91 种型号，通过相互垂直排列的圆柱滚柱使单个轴承同时承受径向、轴向与力矩载荷，广泛用于机器人旋转关节。','h62'],
      ['洛阳鸿元轴承官网自述，其 HRU 系列交叉圆柱滚子轴承内外圈均为整体结构且带安装孔，安装时无需固定法兰与支撑座即可维持旋转精度和扭矩。','h63'],
      ['据新浪财经行业专题整理，每个谐波减速器通常配套 1 个交叉滚子轴承和 1 个柔性轴承。','h64'],
      ['据中国证券报报道，单台人形机器人需配套 150 多个轴承；汽车轴承企业五洲新春机器人零部件业务已实现超千万元营收。','h36'],
      ['据中国证券报引述投资者关系记录，长盛轴承面向机器人关节处的自润滑轴承已实现小批量生产销售（占主营收入不足 1%），并已与宇树科技签订合作协议及取得订单。','h65']
     ],
     chain:[
      ['上游','高纯净度轴承钢、保持架材料、精密热处理与超精磨削设备'],
      ['中游','交叉滚子轴承、薄壁柔性轴承与关节自润滑轴承制造'],
      ['下游','人形机器人旋转关节、谐波减速器及多自由度铰接部位']
     ],
     sup:[
      ['THK','日本','RB-H/RE-H/RU-H 高刚性交叉滚柱轴环','A',['h62']],
      ['洛阳鸿元轴承','中国','HRU 系列整体安装孔交叉圆柱滚子轴承','A',['h63']],
      ['长盛轴承','中国','机器人关节自润滑轴承（已获宇树科技订单）','B',['h65']],
      ['五洲新春','中国','依托轴承工艺切入机器人零部件（超千万元营收）','B',['h36']]
     ],
     rep:['h62','h63','h64','h36','h65'],
     take:'单机上百个轴承的用量使汽车与工业精密轴承厂具备天然工艺迁移基础，其中长盛轴承已明确公告与宇树科技的合作及订单。'
    },
    {
     id:'drv',name:'关节伺服驱动器',en:'Joint servo drive',qty:'每关节1块',
     blurb:'执行电流环、速度环与位置环高频闭环运算，将低压直流母线电能逆变为三相电流驱动无框电机，并经由实时工业总线与主控计算机同步交互。',
     facts:[
      ['伟创电气自述推出的空心杯电机动力系统及对应驱动器等配件可直接应用于人形机器人（原文没有点名客户）。','h51'],
      ['据中国证券报报道，禾川科技于 2023 年成立人形机器人事业部，产品覆盖驱动器、无框力矩电机、编码器等（原文没有点名客户）。','h52'],
      ['步科股份 2024 年 ESG 报告披露，其 iSMK 驱动电机一体机将驱动器、电机、编码器与抱闸进行了高度集成设计。','h61']
     ],
     chain:[
      ['上游','低压大电流功率 MOSFET/GaN、实时控制 DSP/MCU 与电流采样芯片'],
      ['中游','环状/超薄微型伺服驱动器 PCB 设计、固件算法与驱控一体集成'],
      ['下游','人形机器人分布式关节实时闭环控制']
     ],
     sup:[
      ['步科股份','中国','集成驱动器的 iSMK 驱动电机一体机','A',['h61']],
      ['伟创电气','中国','人形机器人配套驱动器与关节模组（没有点名客户）','B',['h51']],
      ['禾川科技','中国','人形机器人事业部伺服驱动器（没有点名客户）','B',['h52']]
     ],
     rep:['h51','h52','h61'],
     take:'驱动器正从机柜独立安装演进为关节尾部环状内置及驱控一体架构，既减少长距离动力线束干扰，也对高温密闭空间的功率密度提出更高要求。'
    }
   ]
  },

  harmonic:{
   name:'谐波减速器',
   en:'Harmonic drive',
   scale:'示意拆解，未按真实尺寸',
   intro:'谐波减速器利用柔轮在波发生器作用下的可控弹性变形与刚轮产生齿差啮合，从而在极小体积内实现高减速比、低背隙与高定位精度。其核心壁垒集中在齿形设计、薄壁柔轮材料热处理、精密轴承配套与规模化一致性良率。',
   stats:[
    ['22万台/月','Harmonic Drive 有明工厂扩产后月产能','h30'],
    ['100万台','来福谐波宣布累计交付里程碑','h33'],
    ['21.4%','招股书引述来福谐波 2025 年中国份额','h34'],
    ['±15角秒','来福谐波自述 2025 年定位精度','h34']
   ],
   parts:[
    {
     id:'wavegen',name:'波发生器',en:'Wave generator',qty:'每台1套',
     blurb:'通常由椭圆形凸轮盘与薄壁柔性轴承组合而成，连接电机输入轴并迫使柔轮产生周期性可控弹性变形，是驱动谐波啮合行波运转的激励源。',
     facts:[],
     chain:[
      ['上游','合金结构钢、精密轮廓磨削工艺与薄壁轴承内圈配合材料'],
      ['中游','椭圆凸轮轮廓精密加工与柔性轴承装配'],
      ['下游','谐波减速器高速输入端激励总成']
     ],
     sup:[],
     rep:[],
     take:'波发生器凸轮曲线与柔轮齿形高度耦合，主流谐波厂商通常在内部完成凸轮轮廓加工并与整机配对装配，公开资料无独立供应商数据。'
    },
    {
     id:'flexbearing',name:'柔性轴承',en:'Flexible bearing',qty:'每台1套',
     blurb:'套装在椭圆形波发生器凸轮外缘的薄壁球轴承，随凸轮旋转持续发生弹性变形，同时承受交变接触应力，是决定谐波减速器运转平稳性与疲劳寿命的关键易耗基础件。',
     facts:[
      ['据新浪财经行业专题分析，每个谐波减速器通常配套 1 个交叉滚子轴承和 1 个柔性轴承。','h64']
     ],
     chain:[
      ['上游','超洁净真空脱气轴承钢、薄壁套圈精密车磨与高精度钢球'],
      ['中游','谐波专用薄壁柔性轴承制造与抗疲劳寿命测试'],
      ['下游','谐波减速器波发生器组件配套']
     ],
     sup:[],
     rep:['h64'],
     take:'柔性轴承薄壁且长期处于椭圆交变受力状态，制造壁垒高，但本批核对资料中尚无单独点名的柔性轴承厂商数据。'
    },
    {
     id:'flexspline',name:'柔轮',en:'Flexspline',qty:'每台1件',
     blurb:'带外齿的薄壁杯状或礼帽状金属弹性件，与刚轮存在少齿差并在波发生器激励下反复弹性变形传递高扭矩，其齿形设计与抗疲劳性能直接决定整机精度、刚性与寿命。',
     facts:[
      ['Harmonic Drive Systems 官方公告投资约 65 亿日元（约 7,000 万美元）扩建日本长野县有明工厂并提升自动化水平，使谐波减速器月产能由 15 万台增至 22 万台。','h30'],
      ['绿的谐波在 2020 年科创板招股书中规划年产 50 万台精密谐波减速器募投项目，核心产品主要面向工业机器人。','h31'],
      ['绿的谐波 2025 年年报自述率先在国内实现谐波减速器工业化生产和规模化应用；其 Y 系列采用全新结构和齿形设计，以三次谐波技术取代二次谐波，适用于高精度、高刚性与强承载场景。','h32'],
      ['据人民网报道，来福谐波于 2026 年 4 月宣布完成第 100 万台谐波减速器交付，并建成 47,000 平方米全流程自动化产线工厂。','h33'],
      ['来福谐波港股招股书引述灼识咨询称其 2025 年中国机器人谐波减速器份额达 21.4% 排第二，并自述 2025 年实现 ±15 角秒定位精度、使用寿命超 10,000 小时及人形机器人用产品量产交付（原文没有点名客户），IPO 募资 55% 用于扩产。','h34'],
      ['据中国证券报报道，斯菱智驱的谐波减速器产品已开始小批量生产（原文没有点名客户）。','h36']
     ],
     chain:[
      ['上游','高纯净合金钢坯料、薄壁成型热处理、高精度滚齿/插齿机床'],
      ['中游','谐波减速器核心齿形设计、柔轮/刚轮成对制造与自动化装配'],
      ['下游','工业机器人、协作机器人及人形机器人旋转关节']
     ],
     sup:[
      ['Harmonic Drive Systems','日本','谐波减速器整机及核心齿形制造','A',['h30']],
      ['绿的谐波','中国','谐波减速器整机及三次谐波 Y 系列','A',['h31','h32']],
      ['来福谐波','中国','谐波减速器整机（已实现人形用产品量产交付，没有点名客户）','A',['h33','h34']],
      ['斯菱智驱','中国','谐波减速器小批量生产（没有点名客户）','B',['h36']]
     ],
     rep:['h30','h31','h32','h33','h34','h36'],
     take:'柔轮与齿形迭代（如三次谐波）是决定谐波减速器刚性、寿命和精度的核心；日系老牌与国内头部厂商均在大规模扩建自动化产线以承接机器人增量。'
    },
    {
     id:'circspline',name:'刚轮',en:'Circular spline',qty:'每台1件',
     blurb:'带内齿的刚性圆环件，齿数略多于柔轮并与柔轮成对啮合，通常固定于关节壳体或作为输出端承受全部反作用扭矩，对内齿节距精度与耐磨性要求极高。',
     facts:[],
     chain:[
      ['上游','球墨铸铁或合金钢锻件毛坯与高精度内齿插齿/拉削刀具'],
      ['中游','内齿精密加工、表面强化处理与柔轮成对配研'],
      ['下游','谐波减速器内部定子/输出啮合环']
     ],
     sup:[],
     rep:[],
     take:'刚轮在工程上均由谐波减速器整机厂与柔轮成套加工配对，本批核对资料未单独披露刚轮分项参数或独立外协厂商。'
    },
    {
     id:'output',name:'输出交叉滚子轴承与法兰',en:'Output bearing & flange',qty:'每台1套',
     blurb:'位于谐波减速器输出端，直接承载外部臂杆传来的倾覆力矩、径向力和轴向力，高刚性一体化带孔交叉滚子轴承可省去额外法兰与支撑座以压缩关节厚度。',
     facts:[
      ['据新浪财经行业专题分析，每个谐波减速器通常配套 1 个交叉滚子轴承和 1 个柔性轴承。','h64'],
      ['THK 官网发布高刚性交叉滚柱轴环 RB-H/RE-H/RU-H 型共 91 种型号，尺寸可与现有产品互换，单个轴承即可同时承受径向、轴向和力矩载荷。','h62'],
      ['洛阳鸿元轴承官网自述 HRU 系列交叉圆柱滚子轴承内外圈均为整体结构且带安装孔，安装时不需要固定法兰和支撑座。','h63']
     ],
     chain:[
      ['上游','轴承钢精密锻造、滚柱超精加工与尼龙/铜保持器'],
      ['中游','整体带安装孔交叉滚子轴承制造与游隙预紧控制'],
      ['下游','谐波减速器输出端一体化支撑与旋转关节直接安装']
     ],
     sup:[
      ['THK','日本','RB-H/RE-H/RU-H 高刚性交叉滚柱轴环','A',['h62']],
      ['洛阳鸿元轴承','中国','HRU 系列无需额外法兰的整体式交叉圆柱滚子轴承','A',['h63']]
     ],
     rep:['h64','h62','h63'],
     take:'输出端交叉滚子轴承决定减速器整机的抗倾覆刚性与端面跳动，内外圈带安装孔的整体式设计有助于人形关节进一步减薄减重。'
    },
    {
     id:'seal',name:'密封件与润滑',en:'Seal & lubrication',qty:'每台1套',
     blurb:'防止内部专用润滑脂泄漏并阻隔外部粉尘杂质进入齿面与轴承滚道，同时需将密封唇口摩擦阻力矩控制在低水平以避免影响关节灵敏度与温升。',
     facts:[],
     chain:[
      ['上游','耐油耐磨弹性体、合成基础油与极压抗磨润滑添加剂'],
      ['中游','低摩擦骨架油封、O 形圈及减速器专用长寿命润滑脂配制'],
      ['下游','谐波减速器全生命周期防漏与齿面抗磨保护']
     ],
     sup:[],
     rep:[],
     take:'润滑脂配方与低阻密封关系到减速器长期温升和寿命一致性，目前公开资料尚未披露面向人形机器人谐波减速器的专项密封及润滑数据。'
    }
   ]
  },

  linact:{
   name:'直线关节',
   en:'Linear actuator',
   parent:'bot',
   scale:'示意剖面，未按真实尺寸',
   intro:'直线关节将旋转电机的扭矩通过行星滚柱丝杠或滚珠丝杠转化为高推力直线行程，常用于部分人形机器人下肢承重与推拉机构。在重载紧凑空间内，行星滚柱丝杠因多线接触而具备更高的推力密度与抗冲击寿命，但精密螺纹磨削与规模降本仍是核心瓶颈。',
   stats:[
    ['82 kN','Ewellix EMA-100 滚柱丝杠版最大推力','h38'],
    ['7万套/年','恒立液压磨削滚珠丝杠加工能力','h39'],
    ['36万米/年','恒立液压高精度直线导轨加工能力','h39'],
    ['40 kg','智元远征 A2-Max 搬运能力（腿部直线关节）','h14']
   ],
   parts:[
    {
     id:'housing',name:'直线执行器壳体',en:'Linear actuator housing',qty:'每关节1套',
     blurb:'包裹电机、丝杠副与导向机构并承受轴向反推力与侧向弯矩，通常采用高强轻质筒体结构，直接参与整机腿部或躯干连杆受力。',
     facts:[],
     chain:[
      ['上游','高强轻合金管材/锻坯与表面硬化材料'],
      ['中游','深孔精密加工、导轨导向面磨削与筒体装配'],
      ['下游','机电直线执行器的承载外壳与防护结构']
     ],
     sup:[],
     rep:[],
     take:'壳体需要兼顾长径比下的抗弯刚度与轻量化，目前公开资料未见针对人形直线执行器壳体的独立数据或供应商披露。'
    },
    {
     id:'motor',name:'驱动电机',en:'Drive motor',qty:'每关节1台',
     blurb:'向丝杠副提供正反转旋转输入，常见布置方式包括电机与丝杠同轴直连（反向式/空心轴结构）或平行带传动布置，以适应肢体安装长度约束。',
     facts:[
      ['Rollvis 官网介绍，高精度行星滚柱丝杠用于将电机的旋转输入转化为高承载、高精度、长寿命的直线运动。','h37'],
      ['据 Linear Motion Tips 报道，舍弗勒旗下 Ewellix EMA-100 为机电直线执行器，提供滚珠丝杠与滚柱丝杠两种版本以替代传统液压驱动。','h38']
     ],
     chain:[
      ['上游','高性能永磁材料、硅钢片、绕组铜线与高速轴承'],
      ['中游','高功率密度无刷伺服电机或无框电机制造'],
      ['下游','机电直线执行器旋转动力输入源']
     ],
     sup:[],
     rep:['h37','h38'],
     take:'直线关节对驱动电机的高转速响应与短时过载能力敏感，但本批资料中尚未有厂商单独披露专供人形直线执行器的电机定点数据。'
    },
    {
     id:'screw',name:'行星滚柱丝杠轴',en:'Planetary roller screw shaft',qty:'每关节1副',
     blurb:'直线关节的核心精密传动副，通过在丝杠轴、多个行星滚柱与螺母之间形成密集螺纹啮合接触，承受远高于同尺寸滚珠丝杠的轴向推力与冲击载荷。',
     facts:[
      ['瑞士 Rollvis 官网自述，其 RV/HRV 高精度行星滚柱丝杠可将电机旋转输入转化为高承载、高耐久直线运动，可替代滚珠丝杠与液压驱动。','h37'],
      ['据 Linear Motion Tips 报道，舍弗勒旗下 Ewellix EMA-100 机电直线执行器滚珠丝杠版最大推力 60 kN，滚柱丝杠版最大推力可达 82 kN。','h38'],
      ['恒立液压 2025 年年报自述，公司行星滚柱丝杠已完成送样和初步量产（原文没有点名客户）；线性驱动项目已具备年产高精度直线导轨 36 万米、精密磨削滚珠丝杠 7 万套的加工能力。','h39'],
      ['贝斯特 2025 年年报摘要自述，公司面向工业母机与人形机器人布局高精度滚珠/滚柱丝杠副、微型丝杠及直线执行器（原文没有点名客户）。','h40'],
      ['五洲新春 2025 年年报自述，公司依托轴承制造技术成功研发机器人行星滚柱丝杠、滚珠丝杠及微型丝杠，正与多家行业知名客户推进送样测试与小批量供货（原文没有点名具体客户）。','h41'],
      ['北特科技 2026 年半年报自述，公司持续配合客户开发行星滚柱丝杠、滚珠丝杠、梯形丝杠等产品（原文没有点名客户），已具备规模化量产基本条件，并推进江苏昆山及泰国生产基地建设。','h42'],
      ['绿的谐波 2025 年年报亦自述公司产品涵盖行星滚柱丝杠及机电一体化产品（原文没有点名客户）。','h32']
     ],
     chain:[
      ['上游','高淬透性合金钢材、精密感应淬火热处理、高精度内外螺纹磨床与旋风铣装备'],
      ['中游','行星滚柱丝杠副、滚珠丝杠副精密加工、配对选配与寿命测试'],
      ['下游','人形机器人直线关节、重载工业电动缸与精密机床']
     ],
     sup:[
      ['Rollvis SA','瑞士','RV/HRV 高精度行星滚柱丝杠','A',['h37']],
      ['Ewellix（舍弗勒）','欧洲','EMA-100 滚柱/滚珠丝杠机电直线执行器','B',['h38']],
      ['恒立液压','中国','行星滚柱丝杠完成送样与初步量产（没有点名客户）','A',['h39']],
      ['贝斯特','中国','高精度滚珠/滚柱丝杠副布局（没有点名客户）','A',['h40']],
      ['五洲新春','中国','机器人行星滚柱丝杠送样测试与小批量供货（没有点名客户）','A',['h41','h36']],
      ['北特科技','中国','行星滚柱丝杠具备量产基本条件及昆山/泰国基地建设（没有点名客户）','A',['h42']],
      ['绿的谐波','中国','产品涵盖行星滚柱丝杠（没有点名客户）','A',['h32']]
     ],
     rep:['h37','h38','h39','h40','h41','h42','h32'],
     take:'海外老牌厂商长期主导高精度行星滚柱丝杠，而多家中国液压、汽车零部件与轴承背景上市公司已在 2025 至 2026 年披露送样、小批量或基地建设进展，但公开公告均未点名终端客户。'
    },
    {
     id:'rollers',name:'行星滚柱',en:'Planetary rollers',qty:'每副多根',
     blurb:'围绕丝杠轴周向均布的多根带螺纹精密滚柱，在丝杠与螺母之间作行星公转与自转运动，通过多点接触分担轴向载荷并消除滑动摩擦咬死风险。',
     facts:[],
     chain:[
      ['上游','高耐磨合金轴承钢棒材与精密热处理工艺'],
      ['中游','微米级外螺纹磨削、同步端齿轮加工与分组等径选配'],
      ['下游','行星滚柱丝杠副内部核心载荷传递滚动体']
     ],
     sup:[],
     rep:[],
     take:'行星滚柱的螺纹节距一致性直接影响各滚柱载荷均匀度，通常由丝杠整副制造厂内部成套加工选配，公开资料无独立分项数据。'
    },
    {
     id:'nut',name:'丝杠螺母',en:'Screw nut',qty:'每副1件',
     blurb:'带高精度内螺纹的套筒部件，与行星滚柱外螺纹啮合并输出直线推力或承接电机转子驱动，其细长孔内螺纹精密磨削是行星滚柱丝杠加工的主要工艺难点之一。',
     facts:[],
     chain:[
      ['上游','高强合金钢毛坯、精密内孔热处理与内螺纹磨削机床'],
      ['中游','内螺纹高精度磨削、保持环装配与预紧力调校'],
      ['下游','标准式或反向式行星滚柱丝杠核心配合件']
     ],
     sup:[],
     rep:[],
     take:'内螺纹加工效率与良率是制约行星滚柱丝杠降本放量的关键工艺环节，本批核对资料未单独列出独立螺母供应商。'
    },
    {
     id:'rod',name:'推杆',en:'Push rod',qty:'每关节1根',
     blurb:'与丝杠或螺母刚性连接并伸出壳体端部，通过铰链或关节轴承与相邻肢体连杆相连，将内部直线推拉力输出至机械结构并承担往复导向防转功能。',
     facts:[],
     chain:[
      ['上游','高强合金钢或轻合金精密棒管材与耐磨镀层'],
      ['中游','外圆精密磨削、防转键槽加工与端头铰接件装配'],
      ['下游','直线关节对外机械推拉输出接口']
     ],
     sup:[],
     rep:[],
     take:'推杆属于成熟精密机加工件，对表面耐磨度与防尘密封配合有一定要求，本批核对资料未涉及具体推杆参数与厂商。'
    },
    {
     id:'bearing',name:'直线关节支撑轴承',en:'Linear actuator support bearing',qty:'每关节多套',
     blurb:'承受丝杠运行过程中的双向轴向推力与径向定位载荷，常见配置为角接触球轴承组或四点接触轴承，要求高轴向刚性、低游隙与长疲劳寿命。',
     facts:[
      ['据中国证券报报道，滚柱丝杠与轴承在材料、热处理、精密磨削等底层工艺上高度同源，单台人形机器人需配套 150 多个轴承。','h36']
     ],
     chain:[
      ['上游','高纯净度轴承钢、保持架与超精密滚道磨削工艺'],
      ['中游','成对角接触球轴承与四点接触轴承制造'],
      ['下游','机电直线执行器丝杠轴向推力支撑']
     ],
     sup:[],
     rep:['h36'],
     take:'精密轴承企业因工艺同源具备向行星滚柱丝杠与直线支撑轴承双向延伸的条件，但公开资料尚未细化披露人形直线关节专用支撑轴承型号。'
    },
    {
     id:'enc',name:'直线关节编码器',en:'Linear actuator encoder',qty:'每关节1—2套',
     blurb:'用于检测电机转角换算丝杠位移或直接测量推杆直线行程，为直线关节位置闭环与步态同步提供高精度反馈。',
     facts:[],
     chain:[
      ['上游','磁栅/光栅传感元件、霍尔芯片与嵌入式解算电路'],
      ['中游','紧凑型旋转编码器或直线位移传感器集成'],
      ['下游','直线关节位置伺服闭环控制']
     ],
     sup:[],
     rep:[],
     take:'本批核对资料未单独披露人形机器人直线关节编码器的规格参数或定点供应商，工程上通常与驱动电机闭环传感配套选型。'
    },
    {
     id:'force',name:'拉压力与力矩传感器',en:'Linear force sensor',qty:'按需每关节1套',
     blurb:'串接于推杆端头或底座铰接处，直接测量直线执行器输出的轴向拉压力，帮助全身控制器在步行着地与搬运作业中实现精确力控与过载保护。',
     facts:[],
     chain:[
      ['上游','金属或硅基应变敏感元件、弹性体材料与微弱信号放大芯片'],
      ['中游','一维拉压力传感器封装、标定与温度漂移补偿'],
      ['下游','人形机器人下肢落地冲击控制与重载力反馈']
     ],
     sup:[],
     rep:[],
     take:'虽然本批资料覆盖了多家多维力传感器及硅基应变片企业，但尚无专门针对人形直线关节一维拉压力传感器的实测参数与定点披露。'
    }
   ]
  },

  hand:{
   name:'灵巧手',
   en:'Dexterous hand',
   parent:'bot',
   scale:'示意拆解，未按真实尺寸',
   intro:'灵巧手是人形机器人实现通用作业的末端关键总成，需要在人手相近的尺寸与重量约束内集成十余至二十余个自由度、微型机电驱动以及指尖触觉或掌内视觉。当前行业在微型伺服电缸连杆、前臂腱绳传动与微型直驱三条路线上并行探索。',
   stats:[
    ['25自由度','1X NEO 腱绳驱动灵巧手（厂商自述）','h25'],
    ['24自由度','Shadow Robot 经典腱绳灵巧手','h66'],
    ['16自由度','Figure 02 第四代人手尺寸灵巧手','h3'],
    ['640克','傲意科技第二代灵巧手 ROH-AP001 重量','h70']
   ],
   parts:[
    {
     id:'palm',name:'手掌结构与掌内感知',en:'Palm structure & sensing',qty:'每手1套',
     blurb:'承载五指基座、掌内微型传动单元及布线板卡，部分新一代灵巧手开始在掌心嵌入广角摄像头以弥补抓取遮挡时的近距离视觉盲区。',
     facts:[
      ['Figure 自述 Figure 03 双手手掌均集成低延迟广角嵌入式摄像头，在抓取过程中提供冗余的近距离视觉反馈。','h6'],
      ['Figure 自述 Figure 02 搭载人手尺寸的第四代灵巧手，单手拥有 16 个自由度并具备与人手相当的力量输出。','h3'],
      ['据科技日报报道，傲意科技于 2025 年 5 月发布第二代机器人灵巧手 ROH-AP001，重 640 克、高 184 毫米，采用工业级仿生结构。','h70'],
      ['据新浪财经报道，兆威机电于 2025 年 7 月在深圳正式发布新一代仿生灵巧手 ZWHAND。','h71'],
      ['据世界机器人大会官网展商信息，灵心巧手（LinkerBot）自述覆盖腱绳、连杆、直驱三大主流路线，Linker Hand O30 采用高自由度直驱设计。','h69'],
      ['智元自述远征 A2-Max 配备 19 自由度工业级视触觉灵巧手；NVIDIA 官方文档提及宇树 G1 可配置 Dex3-1 灵巧手。','h14']
     ],
     chain:[
      ['上游','轻量化结构壳体、掌内微型摄像头模组、柔性触觉与控制主板'],
      ['中游','仿人五指灵巧手整手结构集成与标定'],
      ['下游','人形机器人灵巧抓取与端到端操作模型数据采集']
     ],
     sup:[
      ['Figure AI','美国','Figure 02/03 灵巧手及掌内广角视觉集成','A',['h3','h6']],
      ['灵心巧手（LinkerBot）','中国','多技术路线灵巧手整手（含 O30）','A',['h69']],
      ['傲意科技','中国','ROH-AP001 轻量化触觉灵巧手','B',['h70']],
      ['兆威机电','中国','新一代仿生灵巧手 ZWHAND','B',['h71']],
      ['智元机器人','中国','远征 A2-Max 19 自由度视触觉灵巧手','A',['h14']],
      ['宇树科技','中国','G1 配套 Dex3-1 灵巧手（见 NVIDIA 文档）','A',['h76']]
     ],
     rep:['h3','h6','h14','h69','h70','h71','h76'],
     take:'掌内集成近距广角视觉与高密度触觉正成为提升复杂抓取成功率的新方向，整机厂自研手与第三方通用灵巧手并存竞争。'
    },
    {
     id:'finger',name:'手指关节与自由度构型',en:'Finger linkage & DOF',qty:'每手5指',
     blurb:'决定灵巧手能否完成对指捏持、包络握持与手内物体姿态调整；自由度越高越接近人手运动空间，但也对驱动器布置位置和结构复杂度提出更高挑战。',
     facts:[
      ['据 New Atlas 报道，特斯拉 Optimus Gen 2 配备 11 自由度灵巧手，具备更快执行器且全手指带触觉传感器。','h2'],
      ['据新浪财经行业转述，特斯拉 Optimus 下一代灵巧手自由度提升至 22 个，因手部空间不足将驱动装置全部移至前臂。','h67'],
      ['英国 Shadow Robot 官网自述，其经典灵巧手具备 20 个主动自由度加 4 个欠驱动关节共计 24 个自由度，支持内收与外展运动。','h66'],
      ['1X Technologies 自述为 NEO 平台推出 25 自由度腱绳驱动灵巧手。','h25'],
      ['因时科技官网自述专注于仿人五指灵巧手与微型伺服电缸研发制造。','h68']
     ],
     chain:[
      ['上游','微型精密铰链、粉末冶金/CNC 金属指节件与连杆机构'],
      ['中游','多自由度手指模块装配、欠驱动/全驱动机构调校'],
      ['下游','高灵巧操作训练、装配抓取与家庭通用交互']
     ],
     sup:[
      ['Shadow Robot Company','英国','24 自由度经典仿人灵巧手','A',['h66']],
      ['1X Technologies','挪威/美国','25 自由度腱绳灵巧手','A',['h25']],
      ['因时科技','中国','仿人五指灵巧手','A',['h68']]
     ],
     rep:['h2','h25','h66','h67','h68'],
     take:'主流方案正从早期约 6 至 12 自由度向 16 至 25 自由度迈进，当自由度超过手掌空间承载极限时，将驱动外移至前臂成为普遍工程选择。'
    },
    {
     id:'motor',name:'空心杯与微型电机',en:'Coreless & micro motor',qty:'每手多台',
     blurb:'灵巧手动力核心，空心杯（无铁芯）电机因无铁芯转子惯量极低、无齿槽转矩、启停响应快且体积小巧，广泛适配手指高频微幅精密驱动。',
     facts:[
      ['FAULHABER 官网自述其有刷直流微电机采用紧凑无铁芯（空心杯）结构，具备低转子惯量与无齿槽转矩平稳运行特性，适用于高精度运动应用。','h46'],
      ['鸣志电器 2025 年半年度业绩说明会公告自述，已形成空心杯/微型伺服、微型减速机/丝杠及关节模组平台，实现从灵巧手到上肢关节批量供货（原文没有点名具体客户）。','h49'],
      ['据新浪财经报道，鸣志电器于 2019 年收购 T Motion 掌握空心杯驱动控制技术，截至 2024 年 11 月已与中美两地超 20 家人形机器人企业建立实质性合作（原文没有点名具体客户）。','h50'],
      ['伟创电气自述推出空心杯电机动力系统及对应驱动器，可直接用于人形机器人（原文没有点名客户）；据中证报报道，禾川科技人形机器人事业部产品覆盖空心杯电机。','h51'],
      ['英国 Shadow Robot 官网自述其经典灵巧手单手内置 20 个电机。','h66']
     ],
     chain:[
      ['上游','超细漆包铜线、高性能微型永磁体、精密斜绕/马鞍绕线机与换向器'],
      ['中游','空心杯电机与微型无刷伺服电机制造'],
      ['下游','人形机器人灵巧手、医疗精密器械与微特伺服系统']
     ],
     sup:[
      ['FAULHABER','德国','紧凑无铁芯（空心杯）直流微电机','A',['h46']],
      ['鸣志电器','中国','空心杯/微型伺服平台及灵巧手批量供货（没有点名客户）','A',['h49','h50']],
      ['伟创电气','中国','空心杯电机动力系统（没有点名客户）','B',['h51']],
      ['禾川科技','中国','人形机器人事业部空心杯电机（没有点名客户）','B',['h52']]
     ],
     rep:['h46','h49','h50','h51','h52','h66'],
     take:'高自由度灵巧手单手可达十余至二十台微型电机，欧洲老牌微电机厂商在绕线与一致性上积淀深厚，中国厂商正依托平台化微特电机能力加速切入。'
    },
    {
     id:'gear',name:'微型齿轮箱与减速机构',en:'Micro gearbox',qty:'每微型驱动单元1套',
     blurb:'串联于微型电机输出轴以放大指节抓取扭矩，常见微型行星齿轮箱、蜗轮蜗杆或微型减速组件，需在毫米级外径内承受频繁堵转抓取冲击。',
     facts:[
      ['鸣志电器 2025 年半年度业绩说明会公告自述，公司产品涵盖空心杯/微型伺服、微型减速机/丝杠等，实现了从灵巧手到上肢关节的批量供货能力（原文没有点名客户）。','h49']
     ],
     chain:[
      ['上游','精密微模数齿轮加工、金属粉末注射成型（MIM）与特种耐磨材料'],
      ['中游','微型行星齿轮箱与微减速模组组装测试'],
      ['下游','灵巧手微电机扭矩放大与自锁机构']
     ],
     sup:[
      ['鸣志电器','中国','灵巧手用微型减速机与微伺服模组（没有点名客户）','A',['h49']]
     ],
     rep:['h49'],
     take:'微型减速机构往往与空心杯电机捆绑交付以保证同轴度与噪声控制，本批核对资料中明确提及微型减速机布局的公开披露仍相对有限。'
    },
    {
     id:'screw',name:'微型丝杠与伺服电缸',en:'Micro screw & linear micro-actuator',qty:'电缸路线每主动自由度1套',
     blurb:'将微型电机旋转转化为直线推拉力，通过连杆驱动手指屈伸；微型丝杠精度与反向自锁特性有助于提升指尖握持力并降低静态维持能耗。',
     facts:[
      ['因时科技官网自述专注于微型伺服电缸与仿人五指灵巧手研发制造，其电缸采用电机与丝杠中心轴线平行布置结构。','h68'],
      ['鸣志电器 2025 年半年度业绩说明会公告自述，公司产品平台涵盖微型丝杠，支持灵巧手批量供货（原文没有点名客户）。','h49'],
      ['贝斯特 2025 年年报摘要自述面向人形机器人布局微型丝杠等直线运动功能部件（原文没有点名客户）。','h40'],
      ['五洲新春 2025 年年报自述成功研发微型丝杠等多款高端产品，正推进送样测试与小批量供货（原文没有点名客户）。','h41'],
      ['北特科技 2026 年半年报自述持续配合客户开发含微型在内的多种丝杠产品（原文没有点名客户）。','h42']
     ],
     chain:[
      ['上游','微径特种钢丝棒、微型精密滚丝/磨削设备与微螺母工艺'],
      ['中游','微型丝杠副制造及微型伺服电缸总成集成'],
      ['下游','连杆式与微电缸式仿人灵巧手驱动单元']
     ],
     sup:[
      ['因时科技','中国','平行轴微型伺服电缸及仿人灵巧手','A',['h68']],
      ['鸣志电器','中国','微型丝杠及灵巧手模组平台（没有点名客户）','A',['h49']],
      ['贝斯特','中国','面向人形机器人布局微型丝杠（没有点名客户）','A',['h40']],
      ['五洲新春','中国','微型丝杠研发与送样测试（没有点名客户）','A',['h41']],
      ['北特科技','中国','配合客户开发微型丝杠（没有点名客户）','A',['h42']]
     ],
     rep:['h68','h49','h40','h41','h42'],
     take:'多家国内传统精密丝杠与轴承厂商已同步切入灵巧手用微型丝杠，但现阶段公告均未点名具体灵巧手或整机客户。'
    },
    {
     id:'tendon',name:'腱绳传动',en:'Tendon transmission',qty:'腱绳路线每手多组牵引绳',
     blurb:'模仿人手肌腱原理，将体积与质量较大的电机群外置到前臂并通过柔性高强腱绳远距离牵引手指关节，显著降低手部末端惯量并释放多自由度布置空间。',
     facts:[
      ['Shadow Robot 官网自述其经典灵巧手内置 20 个电机并采用腱绳驱动，实现 24 个自由度与内收外展动作。','h66'],
      ['1X Technologies 自述为 NEO 平台推出 25 自由度腱绳驱动灵巧手，同时 NEO 整机采用专利 Tendon Drive 腱绳驱动系统。','h25'],
      ['据新浪财经行业转述，特斯拉 Optimus 下一代 22 自由度灵巧手将驱动装置全部移至前臂并采用腱绳传动。','h67'],
      ['据世界机器人大会展商信息，灵心巧手（LinkerBot）自述覆盖腱绳、连杆、直驱三大主流技术路线。','h69']
     ],
     chain:[
      ['上游','高强低蠕变纤维绳/细钢丝绳、微型滑轮导向件与张紧机构'],
      ['中游','前臂远程腱绳驱动模组、防松弛标定与手部牵引总成'],
      ['下游','高自由度轻量化灵巧手与柔顺交互人形机器人']
     ],
     sup:[
      ['Shadow Robot Company','英国','24 自由度腱绳驱动经典灵巧手','A',['h66']],
      ['1X Technologies','挪威/美国','25 自由度腱绳灵巧手及 NEO 腱绳驱动系统','A',['h25']],
      ['灵心巧手（LinkerBot）','中国','覆盖腱绳、连杆、直驱三大路线','A',['h69']]
     ],
     rep:['h66','h25','h67','h69'],
     take:'腱绳传动是 20 自由度以上高灵巧方案的重要路径，但长期高频弯曲下的绳体蠕变、张紧维护与寿命衰减仍需在量产场景持续验证。'
    },
    {
     id:'tactile',name:'触觉传感器',en:'Tactile sensor',qty:'覆盖指尖、指腹或全手表面',
     blurb:'感知抓取接触力分布、滑移趋势与表面纹理，为易碎品拿取和精密装配提供闭环反馈，技术路线涵盖柔性压阻/电容阵列、电子皮肤与视触觉感知。',
     facts:[
      ['据 New Atlas 报道，特斯拉 Optimus Gen 2 灵巧手全部手指均配备触觉传感器，以支持更灵巧的物体操作。','h2'],
      ['汉威科技 2026 年 4 月投资者关系记录自述，旗下苏州能斯达柔性触觉传感器已在机器人、汽车、医疗健康领域拥有众多客户，经营规模持续放大（原文没有点名具体客户）。','h58'],
      ['据新华网报道，他山科技在 2026 WAIC 首发动态触觉感知芯片“绿宝石 E10A”，形成覆盖芯片、数据与产业的机器人触觉感知方案（原文没有点名客户）。','h59'],
      ['据新浪财经报道，柯力传感初步构建融合六维力、触觉与 IMU 的机器人多模态传感体系，并投资了他山科技。','h57'],
      ['据科技日报报道，傲意科技第二代灵巧手 ROH-AP001 搭载高密度点阵触觉传感器；智元自述远征 A2-Max 配备 19 自由度工业级视触觉灵巧手。','h70']
     ],
     chain:[
      ['上游','柔性导电聚合物/压敏材料、微弱电容检测专用芯片与微光学元件'],
      ['中游','柔性触觉阵列封装、视触觉指尖模组与多点标定算法'],
      ['下游','灵巧手防滑抓取、易碎物操作与具身大模型多模态数据采集']
     ],
     sup:[
      ['汉威科技（苏州能斯达）','中国','柔性触觉传感器（没有点名具体客户）','A',['h58']],
      ['他山科技','中国','动态触觉感知芯片“绿宝石 E10A”及触觉方案（没有点名客户）','B',['h59']],
      ['柯力传感','中国','融合触觉的多模态传感体系及投资他山科技','B',['h57']]
     ],
     rep:['h2','h58','h59','h57','h70','h14'],
     take:'触觉感知正在从可选演示件变为全手指标准配置，柔性感测阵列、专用触觉芯片与视触觉方案正并行迭代，耐磨耐久与低成本阵列标定是量产核心考验。'
    },
    {
     id:'enc',name:'手部位置编码器',en:'Hand position encoder',qty:'每主动驱动单元1套',
     blurb:'测量微型电机转子位置或手指关节弯曲角度，用于闭环伺服控制和手指姿态重建，需满足毫米级超薄封装与高抗干扰要求。',
     facts:[],
     chain:[
      ['上游','微型霍尔/磁阻感应芯片、微磁环与柔性电路板'],
      ['中游','微电机尾部集成编码器与指节角度传感组件'],
      ['下游','灵巧手闭环位置控制与抓取姿态回传']
     ],
     sup:[],
     rep:[],
     take:'手部微型位置传感多随微电机或整手厂内部集成，本批核对资料未单独列出指节级微型编码器的具体参数与独立供应商。'
    },
    {
     id:'drv',name:'手部微型驱动控制',en:'Hand micro-drive & control',qty:'每手1套多通道驱控板',
     blurb:'在手掌或前臂极小空间内对十余至二十余路微型电机执行电流、力矩与位置多通道协调控制，同时处理触觉采集并与上层主机高速通信。',
     facts:[
      ['据新浪财经报道，鸣志电器于 2019 年收购 T Motion 掌握空心杯驱动控制技术（原文没有点名客户）。','h50'],
      ['伟创电气自述推出空心杯电机动力系统及对应驱动器，可直接运用于人形机器人（原文没有点名客户）。','h51'],
      ['据中国证券报报道，禾川科技人形机器人事业部产品覆盖驱动器与空心杯电机等类别（原文没有点名客户）。','h52']
     ],
     chain:[
      ['上游','高集成多通道微电机驱动芯片、低功耗 MCU 与高密度互连 PCB'],
      ['中游','掌内/前臂多轴微型伺服驱控板及协同控制固件'],
      ['下游','多自由度灵巧手实时抓握力位混合控制']
     ],
     sup:[
      ['鸣志电器','中国','空心杯驱动控制技术及灵巧手配套（没有点名客户）','B',['h50']],
      ['伟创电气','中国','空心杯电机动力系统及对应驱动器（没有点名客户）','B',['h51']],
      ['禾川科技','中国','人形机器人事业部驱动器及空心杯电机（没有点名客户）','B',['h52']]
     ],
     rep:['h50','h51','h52'],
     take:'多路微电机的紧凑散热与实时力控同步使手部驱控板高度定制化，具备“微电机加驱控”成套能力的企业更易贴合灵巧手空间约束。'
    },
    {
     id:'wrist',name:'腕部六维力与接口',en:'Wrist 6-axis force & interface',qty:'每手腕1套',
     blurb:'连接前臂与灵巧手并负责姿态微调与机械/电气快换接口，常集成微型六维力/力矩传感器以精准感知手部整体接触外力与力矩，支撑插拔、打磨等精细作业。',
     facts:[
      ['据世界机器人大会官网展商产品页，宇立仪器（SRI）推出 C025XX-C060XX 系列六轴力矩传感器，专门适配人形机器人腕部安装要求并获得专利保护。','h55'],
      ['据 ITES 展商资料，坤维科技 KWR36 系列微型六轴力传感器采用应变电测与六轴联合标定，可实时测量正交三方向力与力矩。','h54'],
      ['美国 ATI Industrial Automation 官网披露，专门面向人形机器人开发 Mini85 六轴力/力矩传感器。','h53'],
      ['柯力传感在董秘问答中自述，其六维力传感器可用于机器手臂运动与工作载荷监测等精密测控场景（原文没有点名客户）。','h56']
     ],
     chain:[
      ['上游','紧凑型高刚度弹性体、应变片/硅基 MEMS 敏感器件与高速采样电路'],
      ['中游','腕部微型六维力传感器、机电快换法兰与腕关节模组'],
      ['下游','人形机器人双臂精细装配、柔顺牵引与载荷监控']
     ],
     sup:[
      ['宇立仪器（SRI）','中国','C025XX-C060XX 人形机器人腕部适配六轴力矩传感器','A',['h55']],
      ['坤维科技','中国','KWR36 微型六轴力传感器','B',['h54']],
      ['ATI Industrial Automation','美国','面向人形机器人的 Mini85 六轴力/力矩传感器','A',['h53']],
      ['柯力传感','中国','机器手臂载荷监测六维力传感器（没有点名客户）','B',['h56']]
     ],
     rep:['h55','h54','h53','h56'],
     take:'腕部是人形机器人最先普及六维力传感器的位置之一，小外径低高度、抗过载与低串扰标定是腕部力传感的核心选型指标。'
    }
   ]
  }
 };

 const ORDER=['bot','rotact','harmonic','linact','hand'];

 const TIMELINE=[
  ['2007-08','rotact','美国 ATI Industrial Automation 面向人形机器人推出 Mini85 六轴力/力矩传感器。','h53'],
  ['2020-08','harmonic','绿的谐波在科创板招股书中规划年产 50 万台精密谐波减速器募投项目。','h31'],
  ['2021-10','harmonic','Harmonic Drive Systems 公告投资约 65 亿日元扩建日本有明工厂，月产能规划由 15 万台提至 22 万台。','h30'],
  ['2022-04','rotact','Kollmorgen 推出新一代面向机器人关节的 TBM2G 系列无框伺服电机。','h43'],
  ['2022-09','bot','特斯拉在 AI Day 2022 展示 Optimus 原型机，自述内置 2.3 kWh 电池包并采用自研执行器与电力电子系统。','h1'],
  ['2023-09','bot','Agility Robotics 启用美国俄勒冈州 RoboFab 工厂，自述产能可扩展至年产超 10,000 台 Digit。','h20'],
  ['2023-12','hand','特斯拉发布 Optimus Gen 2，配备 11 自由度且全手指带触觉传感器的灵巧手。','h2'],
  ['2024-03','bot','NVIDIA 发布基于 Blackwell 架构的 Jetson Thor 人形机器人计算平台，首发公布 800 FP8 TFLOPS 算力。','h72'],
  ['2024-08','hand','Figure 发布 Figure 02，搭载 16 自由度人手尺寸第四代灵巧手与 2.25 kWh 躯干定制电池包。','h3'],
  ['2025-01','bot','智元第 1,000 台通用具身机器人下线，含 731 台双足人形机器人与 269 台轮式机器人。','h15'],
  ['2025-02','bot','宇树科技 Unitree G1（99,000 元）与 H1（650,000 元）在京东线上首发开售。','h9'],
  ['2025-02','bot','全球电子制造服务商 Jabil 公告与 Apptronik 合作，代工制造 Apollo 并部署于自有工厂产线。','h87'],
  ['2025-03','bot','Figure 公布自建高产量制造工厂 BotQ，自述第一代产线设计年产能最高可达 12,000 台。','h4'],
  ['2025-10','hand','Figure 发布 Figure 03，在双掌集成低延迟广角嵌入式摄像头以提供抓取近距视觉反馈。','h6'],
  ['2025-10','hand','1X Technologies 开放家用机型 NEO 20,000 美元 Early Access 预订，并公布 25 自由度腱绳驱动灵巧手。','h25'],
  ['2025-11','bot','Figure 披露 Figure 02 完成宝马斯帕坦堡工厂 11 个月部署，参与生产超 30,000 辆 X3 汽车。','h7'],
  ['2026-01','bot','波士顿动力在 CES 2026 发布 56 自由度全旋转关节量产版电动 Atlas，2026 年产能已分配完毕。','h18'],
  ['2026-04','linact','恒立液压 2025 年年报披露其行星滚柱丝杠已完成送样和初步量产（原文没有点名客户）。','h39'],
  ['2026-04','harmonic','来福谐波宣布完成第 100 万台谐波减速器交付。','h33'],
  ['2026-06','bot','宇树科技宣布消费级入门人形机器人 Unitree R1 起售价下调至 2.99 万元并现货发售。','h10'],
  ['2026-07','hand','他山科技在 2026 WAIC 首发动态触觉感知芯片“绿宝石 E10A”。','h59'],
  ['2026-08','linact','北特科技 2026 年半年报披露丝杠产品已具备规模化量产基本条件，持续推进昆山与泰国基地建设。','h42'],
  ['2026-10','bot','GXO Logistics 披露 Agility Robotics Digit 已在佐治亚州仓库累计搬运超 100,000 个料箱。','h22'],
  ['2026-11','rotact','券商研报摘要显示步科股份 2026 年 1 至 9 月无框力矩电机累计出货约 21 万台（原文没有点名客户）。','h48']
 ];

 TOPICS.humanoid={
  id:'humanoid',
  name:'人形机器人',
  en:'Humanoid robot',
  root:'bot',
  main:{bot:'rotact',rotact:'harmonic'},
  tl:{bot:'整机',rotact:'旋转关节',harmonic:'谐波减速器',linact:'直线关节',hand:'灵巧手'},
  tlTitle:'人形机器人大事记',
  tlSpan:'2007—2026',
  SRC,
  LEVELS,
  ORDER,
  TIMELINE
 };
})();
