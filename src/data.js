/* 数据层：来源、部件、供应商。所有事实条目都带来源编号；没有出处的地方明确写“未取得出处”。 */
const SRC = {
  s1:{t:'DGX GB200 User Guide · Hardware',p:'NVIDIA 官方文档',d:'2026-09-17 更新',u:'https://docs.nvidia.com/dgx/dgxgb200-user-guide/hardware.html',k:'官方',
      sum:'整柜 18 个 1U 计算托盘、9 个 NVLink 交换托盘、2 台管理用 TOR 交换机、8 个电源架，整柜功耗约 120kW。每个计算托盘含 2 颗 Grace CPU 和 4 颗 Blackwell GPU。'},
  s2:{t:'NVIDIA GB200 NVL72 Delivers Trillion-Parameter LLM Training and Real-Time Inference',p:'NVIDIA Developer Blog',d:'2024-03-18',u:'https://developer.nvidia.com/blog/nvidia-gb200-nvl72-delivers-trillion-parameter-llm-training-and-real-time-inference/',k:'官方',
      sum:'单柜 72 颗 GPU 通过 9 个 NVLink 交换托盘全互联，每颗 GPU 有 18 个 NVLink 端口，双向 1.8 TB/s；背部使用铜缆 cartridge。'},
  s3:{t:'How the World’s Most Advanced AI Infrastructure Supply Chain Invents the Future',p:'NVIDIA Blog',d:'2026-11-16',u:'https://blogs.nvidia.com/blog/ai-infrastructure-supply-chain/',k:'官方',
      sum:'英伟达自己点名的供应链伙伴：台积电（芯片）、鸿海与纬创（GB200 计算板量产与整机组装，从芯片下线到整机下线由 5 周压到 2 周）、安费诺（线缆 cartridge，单件 1,500 条线腿、目标低于 1 DPPM）、矽品与京元电（封装测试）、Coherent 与 Lumentum（光器件），另列出欣兴与 Amkor。'},
  s4:{t:'NVIDIA GB200 NVL72 产品页规格表',p:'NVIDIA 官网',d:'页面元数据 2026-08-27',u:'https://www.nvidia.com/en-us/data-center/gb200-nvl72/',k:'官方',
      sum:'NVL72：36 Grace CPU、72 Blackwell GPU，13.4 TB HBM3E，2,592 个 Arm Neoverse V2 核心，17 TB LPDDR5X，NVLink 带宽 130 TB/s。单个 GB200 Superchip：1 CPU + 2 GPU，372 GB HBM3E。'},
  s5:{t:'NVIDIA Blackwell B200 High Performance Interconnect and Packaging Analysis',p:'TechInsights（拆解）',d:'2025-03-05',u:'https://www.techinsights.com/blog/nvidia-blackwell-b200-high-performance-interconnect-and-packaging-analysis',k:'拆解',
      sum:'从 Supermicro HGX B200 整机拆下的 GPU：两颗接近光罩极限的 GPU 裸片加 8 颗 SK 海力士 HBM3E，采用 CoWoS-L，是英伟达首次使用桥接式 2.5D 封装。'},
  s6:{t:'TechInsights’ NVIDIA HGX B200 Analysis Reveals HBM3E Supplier and Advanced Packaging Innovation',p:'TechInsights（拆解）',d:'2025-04-14',u:'https://www.techinsights.com/blog/techinsights-nvidia-hgx-b200-analysis-reveals-hbm3e-supplier-and-advanced-packaging-innovation',k:'拆解',
      sum:'两颗 GPU 裸片为台积电 4nm 制程，面积较 Hopper 接近翻倍；8 颗 HBM 每颗是 8 层 DRAM 裸片 3D 堆叠，下方另有控制裸片，供应商为 SK 海力士。'},
  s7:{t:'Nvidia shifts to CoWoS-L packaging for Blackwell GPU production ramp-up',p:'Tom’s Hardware',d:'2025-01-16',u:'https://www.tomshardware.com/tech-industry/nvidia-shifts-to-cowos-l-packaging-for-blackwell-gpu-production-ramp-up',k:'媒体',
      sum:'黄仁勋称 Blackwell 将“主要使用 CoWoS-L”。CoWoS-L 用局部硅互连（LSI）桥加有机 RDL 中介层；B100/B200 需要两颗计算芯粒，芯粒间互连 10 TB/s。'},
  s8:{t:'Blackwell Enters the Scene: A Closer Look at TSMC’s CoWoS Branch',p:'TrendForce',d:'2024-03-21',u:'https://www.trendforce.com/news/2024/03/21/news-blackwell-enters-the-scene-a-closer-look-at-tsmcs-cowos-branch/',k:'机构',
      sum:'Blackwell 采用台积电 4NP 制程；发布时口径为 B200 配 192GB HBM3E、带宽最高 8 TB/s。'},
  s9:{t:'TSMC Reportedly Expands Outsourcing of Key CoWoS Front-End Step to OSATs Amid Rising NVIDIA, ASIC Demand',p:'TrendForce',d:'2026-08-05',u:'https://www.trendforce.com/news/2026/08/05/news-tsmc-reportedly-expands-outsourcing-of-key-cowos-front-end-step-to-osats-amid-rising-nvidia-asic-demand/',k:'机构',
      sum:'台积电把 CoWoS 前段的 CoW 工序也外包给日月光等 OSAT。报道称英伟达 2026 年预订约 80 万到 85 万片 CoWoS 晶圆，占台积电总量一半以上；月产能从 2025 年约 7 万片升到 2026 年底 13 万到 14 万片，2026 年供需缺口约 20%。'},
  s10:{t:'TSMC’s CoWoS-L/S Reportedly Fully Booked, OSAT Partners Step up with ASE’s CoWoP in Focus',p:'TrendForce',d:'2025-12-08',u:'https://www.trendforce.com/news/2025/12/08/news-tsmcs-cowos-l-s-reportedly-fully-booked-osat-partners-step-up-with-ases-cowop-in-focus',k:'机构',
      sum:'CoWoS-L 与 CoWoS-S 订单满载；当时月产能 7.5 万到 8 万片，目标 2026 年底 12 万到 13 万片。日月光 CoWoS 月产能预计年底达 2 万到 2.5 万片；英伟达的 CoWoP 方案据称由矽品主导。'},
  s11:{t:'SK hynix Reportedly to Supply About Two-Thirds of NVIDIA HBM4; Samsung Targets Early Delivery',p:'TrendForce',d:'2026-01-28',u:'https://www.trendforce.com/news/2026/01/28/news-sk-hynix-reportedly-to-supply-about-two-thirds-of-nvidia-hbm4-samsung-targets-early-delivery/',k:'机构',
      sum:'下一代 Vera Rubin 的 HBM4 需求，英伟达预计约三分之二分给 SK 海力士；三星 HBM4 用 1c DRAM 加 4nm 逻辑裸片，12 层 HBM4 单价预计超过 600 美元。'},
  s12:{t:'Samsung’s HBM4 Yield Reportedly Hits 80% as HBM Race Heats Up',p:'TrendForce',d:'2026-08-10',u:'https://www.trendforce.com/news/2026/08/10/news-samsungs-hbm4-yield-reportedly-hits-80-as-race-to-supply-vera-rubin-heats-up-sk-hynix-labor-talks-add-a-twist/',k:'机构',
      sum:'三星 HBM4 良率据称由 2 月量产时不足 60% 升至 80%，目标年底 HBM 份额约 38%。TrendForce 预计 2027 年 HBM 位元出货同比增长 50% 到 60%，仍低于需求。'},
  s13:{t:'Liquid Cooling Becomes Standard for High-End AI Infrastructure, with Penetration Expected to Reach 53% in 2026',p:'TrendForce 新闻稿',d:'2026-08-17',u:'https://www.trendforce.com/presscenter/news/20260817-13183.html',k:'机构',
      sum:'AI 芯片液冷渗透率：2025 年约 33%，2026 年 53%，2027 年接近 60%。英伟达 GB/VR 整柜出货 2026 年预计翻倍。冷板供应商包括酷冷至尊、奇鋐（AVC）、BOYD、双鸿；健策是 Rubin 均热片的独家供应商。'},
  s14:{t:'Liquid Cooling to Scale in AI Data Centers, Penetration to Surpass 30% in 2025',p:'TrendForce 新闻稿',d:'2025-08-21',u:'https://www.trendforce.com/presscenter/news/20250821-12682.html',k:'机构',
      sum:'GB200/GB300 NVL72 整柜 TDP 为 130 到 140kW。冷板：酷冷至尊、奇鋐、BOYD、双鸿。CDU：sidecar 以台达为首，in-row 主要由 Vertiv 与 BOYD 供应。GB200 项目的快接头：CPC、Parker Hannifin、Danfoss、Staubli。'},
  s15:{t:'The state of ABF substrates in data center silicon in 2026',p:'Tom’s Hardware',d:'2026-09-10',u:'https://www.tomshardware.com/tech-industry/semiconductors/the-state-of-abf-substrates-in-data-center-silicon-in-2026-solving-the-supply-crunch-and-material-wall-beneath-every-ai-accelerator',k:'媒体',
      sum:'ABF 膜据报 95% 以上由味之素供应，2026 年 5 月通知载板厂涨价约 30%。载板厂有欣兴、Ibiden、景硕、新光电气、三星电机、南亚电路板。文中估计 ABF 缺口 2026 下半年约 10%，2027 年约 21%，2028 年超过 40%。截至 2025 年底英伟达累计出货 320 万颗 Blackwell 封装。'},
  s16:{t:'The ABF Substrate Bottleneck',p:'Wing VC（Chris Zeoli）',d:'2026-06',u:'https://www.wing.vc/content/the-abf-substrate-bottleneck',k:'研究',
      sum:'高端 FC-BGA 载板份额：Ibiden 约 35%、新光约 18%、欣兴约 14%、AT&S 约 10%、南亚约 5%。Ibiden 2026 到 2028 财年资本开支计划 5,000 亿日元。ABF 载板均价由 2024 年约 65 美元升至 2025 年约 82 美元。'},
  s17:{t:'The Chip Testing Bottleneck',p:'Wing VC（Chris Zeoli）',d:'2026-05',u:'https://wing.vc/content/the-chip-testing-bottleneck',k:'研究',
      sum:'Blackwell 级加速器单颗测试时间“远超 20 分钟”，5nm 手机 SoC 约 30 到 60 秒。爱德万 SoC 测试机份额 2025 年由 56% 升至 66%，其 V93000 是英伟达、AMD 认证的 SoC 测试平台。2025 年 ATE 市场 90 亿美元，同比增长 50%。'},
  s18:{t:'Advantest Pioneers a New Era of AI-Powered Semiconductor Testing',p:'Advantest 新闻稿',d:'2025-10-06',u:'https://www.advantest.com/en/news/2025/2025100602.html',k:'官方',
      sum:'爱德万称英伟达已选用其 ACS RTDI 平台用于 Blackwell 及下一代器件的量产测试。'},
  s19:{t:'GB200 Hardware Architecture - Component Supply Chain & BOM',p:'SemiAnalysis（仅公开部分）',d:'2024-07-17',u:'https://newsletter.semianalysis.com/p/gb200-hardware-architecture-and-component',k:'研究',
      sum:'每块 Bianca 板为 1 颗 Grace CPU 加 2 颗 Blackwell GPU，单托盘最大 TDP 估计 6.3kW。NVL72 背板使用 5,184 条铜缆，英伟达选用安费诺 Ultrapass Paladin 作为主要初始来源。BOM 表与供应商章节在付费墙后，本站未引用。'},
  s20:{t:'NVIDIA GB200 Supply Chain: The Global Ecosystem Explained',p:'IntuitionLabs（二手汇编）',d:'2025-12-22，2026-09-17 更新',u:'https://intuitionlabs.ai/articles/nvidia-gb200-supply-chain',k:'汇编',
      sum:'一份自称“不完整”的部件到供应商对照表，并说明公开资料不足以确定完整名单。可信度低于官方与机构来源，本站只作线索使用。'},
  s21:{t:'胜宏科技（300476.SZ）：营收业绩爆发式增长，深度受益 AI PCB 升级',p:'国盛证券（郑震湘、佘凌星、刘嘉元）',d:'2025-04-22',u:'https://pdf.dfcfw.com/pdf/H3_AP202504221660552990_1.pdf',k:'券商',
      sum:'GB200 NVL72 单 GPU 对应 HDI 价值量约 394 美元，较 H100 提升 298.7%。胜宏 5 阶、6 阶 HDI 已量产，良率超 80%；2025Q1 归母净利润 9.21 亿元，同比增长 339.22%。'},
  s22:{t:'高速通信为 HDI 注入新动能',p:'国金证券 行业深度',d:'2024-08-06',u:'https://pdf.dfcfw.com/pdf/H3_AP202408061639158116_1.pdf',k:'券商',
      sum:'GB200 在算力层和 NVLink Switch 连接层都采用 HDI 工艺；建议关注胜宏科技、生益电子、沪电股份、深南电路、生益科技。'},
  s23:{t:'英伟达 GB300：PCB 增量环节及相关厂商梳理',p:'东方财富财富号（个人作者）',d:'2025-06-18',u:'https://caifuhao.eastmoney.com/news/20250618190823112192830',k:'自媒体',
      sum:'称 GB200 计算托盘为 22 层 5 阶 HDI，供应商欣兴、胜宏；NVL72 交换托盘为 22 层高多层板，供应商沪电、TTM；覆铜板（M8/M9/PTFE）为斗山、台光、生益。个人作者表述，未经核实。'},
  s24:{t:'英伟达的芯片很牛，但它能离开国产的 PCB 吗？',p:'虎嗅（转载自公众号星海情报局）',d:'2026-11-02',u:'https://www.huxiu.com/article/4902334.html',k:'自媒体',
      sum:'称英伟达配套高速 PCB 中大陆厂商综合供货约 65%（按整机价值加权），胜宏 2025 年成为 Tier-1，沪电完成 78 层正交背板工艺验证。自媒体口径，未经核实。'},
  s25:{t:'800V HVDC roadmap – More content upside',p:'凯基证券（KGI）台湾产业报告',d:'2025-09-26',u:'https://www.kgi.com.hk/en/-/media/files/kgishk/research-reports/tw-reports/power-supply-sector_20250926e.pdf',k:'券商',
      sum:'台达在 AI 服务器电源份额约 60% 到 65%，Flex 与光宝为第二梯队，Vertiv 随 HVDC 迁移进入。单柜 AC-DC 电源价值量：GB200 约 4.5 万到 5 万美元，GB300 约 8 万到 8.5 万美元，800V HVDC 的 Rubin Ultra 可达 45 万美元。台达液对气 sidecar 份额超过 50%。'},
  s26:{t:'LITEON Shows NVIDIA GB200 NVL72 Rack at OCP Summit 2024',p:'ServeTheHome',d:'2024-10-27',u:'https://www.servethehome.com/liteon-shows-nvidia-gb200-nvl72-rack-at-ocp-summit-2024/2/',k:'媒体',
      sum:'光宝在 OCP 2024 展出 GB200 NVL72 机柜方案：33kW ORv3 电源架、33kW 电池备援系统（均为 48V）以及带管理界面的 CDU。'},
  s27:{t:'AI Power Demand Drives HVDC Shift in Data Centers; Full-Stack Integration Emerges as Key',p:'TrendForce',d:'2026-03-02',u:'https://www.trendforce.com/news/2026/03/02/insights-ai-power-demand-drives-hvdc-shift-in-data-centers-full-stack-integration-emerges-as-key/',k:'机构',
      sum:'机柜电源系统约占数据中心资本开支 3% 到 5%，转向 HVDC 后占比上升。台达在 800V HVDC 有先发优势；麦格米特已进入英伟达供应链；Vertiv 与施耐德带着 Power Rack 进入白区。'},
  s28:{t:'Strong Demand from CSPs and Sovereign Cloud to Drive Over 20% Growth in AI Server Shipments by 2026',p:'TrendForce（I-Connect007 转载）',d:'2025-10-30',u:'https://iconnect007.com/article/147504/strong-demand-from-csps-and-sovereign-cloud-to-drive-over-20-growth-in-ai-server-shipments-by-2026/147501/ein',k:'机构',
      sum:'2026 年全球 AI 服务器出货预计增长 20% 以上，占服务器出货 17%；AI 服务器产值占服务器市场 74%。GB200、GB300 整柜方案带动 2025 年 AI 服务器产值增长约 48%。'},
  s29:{t:'AI 算力推升功耗極限！ABF 載板廠 AT&S 與 Ibiden 啟動大規模擴產',p:'TechNews 科技新報（引 Aletheia Capital）',d:'2026-07-03',u:'https://finance.technews.tw/2026/07/03/ats-ibiden/',k:'媒体',
      sum:'载板芯层约占 ABF 载板成本 10%，改为 6 到 8 层芯层后成本可能升至 3 到 4 倍，英伟达和 AMD 最先采用多层芯层。Ibiden 在马来西亚槟城投入约 1,200 亿日元扩芯层产能。'}
};

/* 供应商条目：[公司, 地区, 角色, 可信度, 来源]
   可信度 A = 官方或实物拆解确认；B = 研究机构或券商报告；C = 二手汇编或自媒体，仅作线索 */
const LEVELS = {
  rack:{
    name:'整机柜', en:'GB200 NVL72', scale:'示意模型，未按真实尺寸',
    intro:'一个机柜就是一台“72 颗 GPU 的计算机”。英伟达把它当作一个整体出货，所以产业链研究要从整柜开始往下拆。',
    stats:[['72','Blackwell GPU','s4'],['36','Grace CPU','s4'],['≈120 kW','整柜功耗','s1'],['5,184','背板铜缆','s19']],
    parts:[
      {id:'compute',name:'计算托盘',en:'Compute Tray',qty:'18 个 · 1U',drill:'tray',
        blurb:'整柜价值最集中的地方。每个托盘装 2 块 Bianca 板，合计 4 颗 GPU 和 2 颗 CPU，全部走冷板液冷。',
        facts:[['每托盘 2 颗 Grace CPU 加 4 颗 Blackwell GPU，另有 4 张 ConnectX-7 网卡和 2 张 BlueField-3 DPU。','s1'],
               ['每块 Bianca 板是 1 颗 CPU 加 2 颗 GPU，单托盘最大 TDP 估计 6.3kW。','s19'],
               ['鸿海与纬创负责 GB200 计算板量产，芯片下线到整机下线由 5 周压到 2 周。','s3']],
        chain:[['上游','GPU/CPU 芯片、HBM、PCB、冷板、连接器'],['中游','主板贴装与托盘组装'],['下游','整柜集成后交付云厂商']],
        sup:[['鸿海 Foxconn','台湾','计算板量产、整机组装','A',['s3']],['纬创 Wistron','台湾','计算板量产、整机组装','A',['s3']],
             ['广达 Quanta','台湾','服务器主板与整机','C',['s20']],['英业达 Inventec','台湾','服务器主板','C',['s20']]],
        rep:['s3','s19','s28'],
        take:'组装环节的名单已经由英伟达官方点名，分歧在份额。真正的利润池在托盘里面的芯片和散热，继续往下拆。'},
      {id:'switch',name:'NVLink 交换托盘',en:'NVLink Switch Tray',qty:'9 个 · 1U',
        blurb:'把 72 颗 GPU 连成一个整体的“柜内交换机”。有了它，机柜内部不需要光模块。',
        facts:[['每个托盘有 2 颗 NVLink 交换芯片，每颗 72 个 NVLink 端口。','s1'],
               ['9 个交换托盘把每颗 GPU 的 18 个 NVLink 端口全部连通，单颗 GPU 双向 1.8 TB/s。','s2'],
               ['整柜 NVLink 带宽 130 TB/s。','s4']],
        chain:[['上游','交换芯片（英伟达设计、台积电代工）、高多层 PCB、高速连接器'],['中游','交换托盘组装'],['下游','与计算托盘经背部铜缆互联']],
        sup:[['英伟达 / 台积电','美国 / 台湾','交换芯片设计与代工','C',['s20']],
             ['沪电股份','中国大陆','22 层高多层板','C',['s23']],['TTM','美国','22 层高多层板','C',['s23']]],
        rep:['s2','s22','s23'],
        take:'交换托盘的 PCB 供应商目前只有自媒体口径，没有找到券商或官方的直接确认，引用时要留意。'},
      {id:'cartridge',name:'NVLink 铜缆背板',en:'Cable Cartridge',qty:'4 组',
        blurb:'机柜背面的铜缆盒，把计算托盘和交换托盘连起来。它是“铜进光退”这条逻辑的实物载体。',
        facts:[['NVL72 背板共 5,184 条铜缆，英伟达选用安费诺 Ultrapass Paladin 作为主要初始来源。','s19'],
               ['安费诺为此建了一百多条自动化产线，单个大 cartridge 有 1,500 条线腿，缺陷目标低于 1 DPPM。','s3']],
        chain:[['上游','高速铜线材、连接器端子'],['中游','线缆组件与 cartridge 自动化组装'],['下游','整柜背部盲插']],
        sup:[['安费诺 Amphenol','美国','背板连接器与线缆 cartridge','A',['s3','s19']],
             ['TE Connectivity','瑞士 / 美国','连接器与线缆','C',['s20']],['Samtec','美国','高速线缆','C',['s20']],['US Conec','美国','连接组件','C',['s20']]],
        rep:['s3','s19'],
        take:'这是整柜里供应商集中度最高的环节之一。二供名单只有二手汇编提到，值得作为后续跟踪点。'},
      {id:'power',name:'电源架与母排',en:'Power Shelf & Busbar',qty:'8 个电源架',
        blurb:'把机房交流电转成约 50V 直流，经机柜背部的铜母排送到每个托盘。',
        facts:[['8 个电源架，每架 6 个 5.5kW 电源模块，单架输入 33kW，N+N 冗余；输出 50 到 51V 直流经母排分配。','s1'],
               ['单柜 AC-DC 电源价值量：GB200 约 4.5 万到 5 万美元，GB300 约 8 万到 8.5 万美元。','s25'],
               ['机柜电源系统约占数据中心资本开支 3% 到 5%，转向 800V HVDC 后占比上升。','s27']],
        chain:[['上游','功率半导体、磁性元件、电容、铜材'],['中游','电源模块、电源架、电池备援（BBU）'],['下游','整柜集成；下一代转向 800V HVDC 独立电源柜']],
        sup:[['台达电 Delta','台湾','AI 服务器电源，份额约 60% 到 65%','B',['s25']],['光宝 Lite-On','台湾','33kW 电源架、BBU，第二梯队','B',['s25','s26']],
             ['Flex','美国','电源，第二梯队','B',['s25']],['麦格米特','中国大陆','已进入英伟达供应链','B',['s27']],
             ['Vertiv','美国','随 HVDC 进入 Power Rack','B',['s25','s27']]],
        rep:['s25','s27','s26'],
        take:'电源是单柜价值量随代际涨得最快的环节之一，从 GB200 到 Rubin Ultra 是数量级的变化。母排本身的供应商本轮没有找到可靠出处，暂不列名。'},
      {id:'manifold',name:'分歧管与快接头',en:'Manifold & Quick Disconnect',qty:'2 根立管',
        blurb:'冷却液沿机柜背部的立管上下流动，每个托盘通过快接头盲插接入。',
        facts:[['冷却液经分歧管在机柜内上下流动，再进入 CPU 和 GPU 上的冷板；网络和存储部分仍由风扇散热。','s1'],
               ['GB200 项目的快接头供应商为 CPC、Parker Hannifin、Danfoss、Staubli。','s14']],
        chain:[['上游','不锈钢管材、密封件'],['中游','分歧管焊接、快接头精密加工'],['下游','整柜液冷回路集成与漏液检测']],
        sup:[['CPC','美国','快接头','B',['s14']],['Parker Hannifin','美国','快接头','B',['s14']],['Danfoss','丹麦','快接头','B',['s14']],['Staubli','瑞士','快接头','B',['s14']]],
        rep:['s14','s13'],
        take:'快接头是液冷里认证门槛最高的小零件，名单清一色欧美厂。分歧管供应商本轮没有找到可靠出处。'},
      {id:'cdu',name:'冷却液分配单元',en:'CDU',qty:'柜外 · 1 台',
        blurb:'液冷回路的“心脏”，负责泵送冷却液并把热量交换给机房水系统或空气。',
        facts:[['GB200/GB300 NVL72 整柜 TDP 为 130 到 140kW。','s14'],
               ['AI 芯片液冷渗透率 2025 年约 33%，2026 年 53%，2027 年接近 60%。','s13'],
               ['台达在液对气 sidecar 的份额超过 50%。','s25']],
        chain:[['上游','水泵、板式换热器、传感器与控制'],['中游','CDU 整机（sidecar 或 in-row）'],['下游','机房二次侧水系统']],
        sup:[['台达电 Delta','台湾','sidecar CDU 龙头','B',['s14','s25']],['Vertiv','美国','in-row CDU 主要供应商','B',['s14']],
             ['BOYD','美国','in-row CDU','B',['s14']],['光宝 Lite-On','台湾','已展出自有 CDU','B',['s26']]],
        rep:['s13','s14','s25'],
        take:'渗透率一年内从三成到过半，这是 Blackwell 整柜方案带出来的最确定的增量环节。'},
      {id:'tor',name:'管理交换机与光互联',en:'TOR Switch & Optics',qty:'2 台',
        blurb:'柜内靠铜缆，出柜靠光。机柜之间的网络仍然需要交换机和光模块。',
        facts:[['每柜 2 台 TOR 交换机用于管理网络。','s1'],
               ['每个计算托盘有 4 个 400G OSFP 口（ConnectX-7）和 2 张双口 400G 的 BlueField-3。','s1'],
               ['英伟达点名 Coherent 与 Lumentum 为光器件伙伴，并对其投资。','s3']],
        chain:[['上游','激光器与光芯片、DSP'],['中游','光模块封装'],['下游','交换机与网卡的柜间互联']],
        sup:[['Coherent','美国','光器件','A',['s3']],['Lumentum','美国','光器件','A',['s3']],
             ['中际旭创 InnoLight','中国大陆','光模块','B',['s19']],['新易盛 Eoptolink','中国大陆','光模块','B',['s19']],
             ['Fabrinet','泰国','光模块代工','B',['s19']],['Marvell / Broadcom','美国','DSP','B',['s19']]],
        rep:['s3','s19'],
        take:'Blackwell 这一代柜内不用光，光模块的量来自柜间网络。光模块厂商名单来自 SemiAnalysis 的公开部分，属于行业覆盖而非逐项确认。'},
      {id:'frame',name:'机柜与整柜集成',en:'Rack & Integration',qty:'1 套',
        blurb:'把上面所有东西装进一个柜子并测试到能开机，是这一代新出现的系统级难题。',
        facts:[['整柜由 18 个计算托盘、9 个交换托盘、2 台 TOR 和 8 个电源架组成，功耗约 120kW。','s1'],
               ['2026 年全球 AI 服务器出货预计增长 20% 以上，产值占服务器市场 74%。','s28']],
        chain:[['上游','机柜钣金、滑轨、线缆管理'],['中游','L10 到 L11 整柜组装与测试'],['下游','云厂商与主权云数据中心']],
        sup:[['鸿海 Foxconn','台湾','整机与整柜组装','A',['s3']],['纬创 Wistron','台湾','整机组装','A',['s3']],
             ['勤诚 Chenbro','台湾','机箱','C',['s20']],['Supermicro','美国','机柜与整机','C',['s20']]],
        rep:['s28','s3'],
        take:'整柜交付让 ODM 的角色从装服务器变成装“一台超算”，测试和良率爬坡成了交付节奏的关键。'}
    ]
  },
  tray:{
    name:'计算托盘', en:'Compute Tray · 1U', scale:'示意模型，未按真实尺寸',
    intro:'抽出一个 1U 托盘。两块 Bianca 板并排，芯片上压着冷板，前面是网卡和硬盘，后面是 NVLink 连接器和液冷接头。',
    stats:[['4','Blackwell GPU','s1'],['2','Grace CPU','s1'],['6.3 kW','最大 TDP（估计）','s19'],['≈394 美元','单 GPU 对应 HDI 价值量','s21']],
    parts:[
      {id:'gpu',name:'Blackwell GPU',en:'B200',qty:'4 颗',drill:'pkg',
        blurb:'整条产业链的起点。一颗 GPU 本身就是一个由两颗大裸片和八颗 HBM 组成的多芯片封装。',
        facts:[['两颗接近光罩极限的 GPU 裸片加 8 颗 HBM3E，CoWoS-L 封装。','s5'],
               ['单个 GB200 Superchip（1 CPU + 2 GPU）配 372 GB HBM3E。','s4'],
               ['截至 2025 年底累计出货 320 万颗 Blackwell 封装。','s15']],
        chain:[['上游','晶圆代工、HBM、载板、封装材料'],['中游','CoWoS-L 封装与测试'],['下游','贴装到 Bianca 板']],
        sup:[['台积电 TSMC','台湾','晶圆代工与 CoWoS 封装','A',['s3','s6']],['SK 海力士','韩国','HBM3E','A',['s5','s6']]],
        rep:['s5','s6','s9'],
        take:'点“拆开这一层”进入封装内部，那里才是产能瓶颈所在。'},
      {id:'cpu',name:'Grace CPU',en:'Arm Neoverse V2',qty:'2 颗',
        blurb:'英伟达自研的 Arm 服务器 CPU，和两颗 GPU 组成一个 Superchip。',
        facts:[['每颗 72 个 Arm Neoverse V2 核心，单个 Superchip 最多 480 GB LPDDR5X。','s4'],
               ['整柜 2,592 个核心、17 TB LPDDR5X。','s4']],
        chain:[['上游','Arm IP、晶圆代工、LPDDR5X 内存'],['中游','封装测试'],['下游','贴装到 Bianca 板']],
        sup:[['台积电 TSMC','台湾','芯片代工（英伟达称其为“关键部件”供应方）','A',['s3']]],
        rep:['s4'],
        take:'LPDDR5X 的具体供应商本轮没有找到可靠出处，暂不列名。'},
      {id:'pcb',name:'主板 PCB',en:'HDI Board',qty:'2 块 Bianca 板',
        blurb:'承载 GPU 和 CPU 的高阶 HDI 板。信号速率上去之后，板材和层数都跟着升级，单机价值量大幅抬升。',
        facts:[['GB200 NVL72 单 GPU 对应 HDI 价值量约 394 美元，较 H100 提升 298.7%。','s21'],
               ['GB200 在算力层和 NVLink Switch 连接层都采用 HDI 工艺。','s22'],
               ['计算托盘为 22 层 5 阶 HDI（自媒体口径）。','s23']],
        chain:[['上游','覆铜板（M8 级及以上）、铜箔、玻纤布'],['中游','HDI 制造'],['下游','SMT 贴装']],
        sup:[['胜宏科技','中国大陆','5 阶、6 阶 HDI','B',['s21']],['欣兴 Unimicron','台湾','HDI（英伟达官方名单中出现，角色未写明）','C',['s23','s3']],
             ['台光电 EMC','台湾','覆铜板','C',['s23']],['斗山电子 Doosan','韩国','覆铜板','C',['s23']],['生益科技','中国大陆','覆铜板','C',['s22','s23']],
             ['沪电股份','中国大陆','高多层板','C',['s22','s23']]],
        rep:['s21','s22','s24'],
        take:'这是 A 股覆盖最密集的环节，但要分清券商报告和自媒体。“大陆厂商供货约 65%”这类数字目前只有自媒体口径。'},
      {id:'coldplate',name:'冷板与液冷管路',en:'Cold Plate Loop',qty:'6 块冷板',
        blurb:'直接压在 GPU 和 CPU 上的铜质水冷头，里面是微流道。热量在这里被冷却液带走。',
        facts:[['冷板覆盖 CPU 和 GPU；网络和存储部分仍由风扇散热。','s1'],
               ['冷板供应商包括酷冷至尊、奇鋐、BOYD、双鸿。','s13'],
               ['健策是下一代 Rubin 均热片的独家供应商。','s13']],
        chain:[['上游','无氧铜、微流道加工'],['中游','冷板模组与托盘内管路'],['下游','经快接头接入机柜分歧管']],
        sup:[['奇鋐 AVC','台湾','冷板','B',['s13','s14']],['酷冷至尊 Cooler Master','台湾','冷板','B',['s13','s14']],
             ['双鸿 Auras','台湾','冷板','B',['s13','s14']],['BOYD','美国','冷板','B',['s13','s14']]],
        rep:['s13','s14'],
        take:'四家名单在 TrendForce 连续两年的新闻稿里保持一致，是整柜里确定性较高的一组供应商。'},
      {id:'vrm',name:'供电模块',en:'VRM',qty:'多相 · 环绕芯片',
        blurb:'把母排送来的约 50V 直流降到芯片需要的不到 1V，电流极大，所以紧贴 GPU 布置。',
        facts:[['电源架输出 50 到 51V 直流，经母排送入托盘。','s1'],
               ['二手汇编称英伟达没有公开托盘内 VRM 的供应商。','s20']],
        chain:[['上游','功率器件、电感、电容'],['中游','多相控制器与功率级'],['下游','板上贴装']],
        sup:[['Murata / TDK / 太阳诱电','日本','电感','C',['s20']],['AVX / Rubycon / 三星电机','美国 / 日本 / 韩国','电容','C',['s20']]],
        rep:['s20','s25'],
        take:'这是公开信息最薄的一层。功率级芯片的供应商本轮没有找到可靠出处，暂不列名，值得后续专门查。'},
      {id:'nvconn',name:'NVLink 后部连接器',en:'Backplane Connector',qty:'4 组',
        blurb:'托盘尾部的盲插连接器，推入机柜时与背部铜缆 cartridge 对接。',
        facts:[['计算托盘尾部的 NVLink 连接器与铜缆 cartridge 对接。','s2'],
               ['英伟达选用安费诺 Ultrapass Paladin 作为背板的主要初始来源。','s19']],
        chain:[['上游','端子、塑壳'],['中游','高速背板连接器'],['下游','与机柜 cartridge 盲插']],
        sup:[['安费诺 Amphenol','美国','Paladin 背板连接器','A',['s3','s19']]],
        rep:['s19','s3'],
        take:'和机柜层的铜缆背板是同一条供应链，看安费诺一家即可覆盖大半。'},
      {id:'net',name:'网卡与 DPU',en:'ConnectX-7 / BlueField-3',qty:'4 + 2 张',
        blurb:'托盘通向柜外网络的出口，全部是英伟达自家的网络芯片。',
        facts:[['4 张 ConnectX-7 单口 400G OSFP 网卡；GB300 版本换成 4 张 ConnectX-8 800G。','s1'],
               ['2 张 BlueField-3 DPU，双口 400G，InfiniBand 或以太网。','s1']],
        chain:[['上游','网络芯片（英伟达设计）、光模块'],['中游','网卡板卡'],['下游','柜间网络']],
        sup:[['英伟达 NVIDIA','美国','ConnectX-7 与 BlueField-3 自研','A',['s1']]],
        rep:['s1'],
        take:'这一层的外部机会在光模块，见机柜层的“管理交换机与光互联”。'},
      {id:'ssd',name:'存储',en:'E1.S NVMe',qty:'4 + 1 块',
        blurb:'前面板上的企业级固态硬盘。',
        facts:[['4 块 3.84TB E1.S NVMe 做软件 RAID 0，另有 1 块 1.92TB M.2 启动盘。','s1']],
        chain:[['上游','NAND 颗粒、主控'],['中游','企业级 SSD'],['下游','前面板热插拔']],
        sup:[],
        rep:['s1'],
        take:'SSD 供应商本轮没有找到可靠出处，暂不列名。'},
      {id:'chassis',name:'机箱、风扇与管理板',en:'Chassis / BMC',qty:'1 套',
        blurb:'钣金机箱、给网卡和硬盘散热的风扇，以及负责带外管理的 BMC。',
        facts:[['计算托盘 BMC 提供 1 个 1GbE RJ45 带外管理口。','s1'],
               ['从芯片下线到整机下线的周期由 5 周缩短到 2 周。','s3']],
        chain:[['上游','钣金、风扇、BMC 芯片'],['中游','机箱与托盘总装'],['下游','整柜集成']],
        sup:[['鸿海 Foxconn','台湾','托盘总装','A',['s3']],['纬创 Wistron','台湾','托盘总装','A',['s3']],
             ['信骅 ASPEED','台湾','BMC 芯片','C',['s20']],['勤诚 Chenbro','台湾','机箱','C',['s20']]],
        rep:['s3','s20'],
        take:'BMC 与机箱的名单只来自二手汇编，仅作线索。'}
    ]
  },
  pkg:{
    name:'GPU 封装', en:'B200 · CoWoS-L', scale:'示意模型，未按真实尺寸，厚度方向夸张',
    intro:'把一颗 GPU 揭开。从下往上是载板、中介层、裸片和 HBM。Blackwell 的产能瓶颈几乎都在这一层。',
    stats:[['2','GPU 裸片 · 台积电 4NP','s6'],['8','HBM3E 堆叠 · SK 海力士','s5'],['>50%','英伟达占台积电 2026 年 CoWoS','s9'],['>20 分钟','单颗测试时间','s17']],
    parts:[
      {id:'die',name:'GPU 裸片',en:'TSMC 4NP',qty:'2 颗',
        blurb:'两颗接近光罩极限的大裸片并排，中间靠中介层里的硅桥相连，合起来当一颗 GPU 用。',
        facts:[['两颗 GPU 裸片采用台积电 4nm 制程，面积较上一代 Hopper 接近翻倍。','s6'],
               ['Blackwell 使用台积电 4NP 制程。','s8'],
               ['两颗计算芯粒之间的互连带宽为 10 TB/s。','s7']],
        chain:[['上游','EDA 与 IP、硅片、光刻与刻蚀设备、掩膜'],['中游','晶圆代工'],['下游','切割后送入 CoWoS 封装']],
        sup:[['台积电 TSMC','台湾','4NP 晶圆代工','A',['s3','s6','s8']]],
        rep:['s6','s8','s7'],
        take:'单一来源。裸片做到光罩极限之后，继续放大只能靠封装，这就是 CoWoS-L 登场的原因。'},
      {id:'hbm',name:'高带宽内存',en:'HBM3E',qty:'8 颗',
        blurb:'紧贴 GPU 两侧的内存塔，每颗都是多层 DRAM 垂直堆起来的。拉开爆炸视图可以看到分层。',
        facts:[['8 颗 HBM3E 来自 SK 海力士，每颗 8 层 DRAM 裸片 3D 堆叠，下方另有一颗控制裸片。','s6'],
               ['单个 Superchip（2 颗 GPU）共 372 GB HBM3E，折合每颗 GPU 186 GB；2024 年发布时的口径是 192 GB。','s4'],
               ['下一代 HBM4：英伟达预计约三分之二分给 SK 海力士；三星良率据称升至 80%。','s11']],
        chain:[['上游','DRAM 晶圆、TSV 与键合设备、底填材料'],['中游','HBM 堆叠与测试'],['下游','与 GPU 裸片一起上 CoWoS']],
        sup:[['SK 海力士','韩国','拆解确认的 HBM3E 供应商','A',['s5','s6']],
             ['三星电子','韩国','HBM4 追赶中，目标 2026 年底份额约 38%','B',['s12']],
             ['美光 Micron','美国','被称为英伟达主要内存伙伴之一','C',['s20']]],
        rep:['s6','s11','s12'],
        take:'拆解只证明被拆的那一台用的是 SK 海力士，不能推出独供。真正的看点已经转到 HBM4 的份额分配。'},
      {id:'interposer',name:'CoWoS-L 中介层',en:'RDL + LSI Bridge',qty:'1 片',
        blurb:'裸片和 HBM 都坐在它上面。有机重布线层里嵌着小块硅桥，只在需要高密度连线的地方用硅。',
        facts:[['Blackwell 是英伟达首次使用桥接式 2.5D 封装，用 CoWoS-L 取代整片硅中介层的 CoWoS-S。','s5'],
               ['CoWoS-L 由局部硅互连（LSI）桥加有机 RDL 中介层构成。','s7'],
               ['英伟达 2026 年预订约 80 万到 85 万片 CoWoS 晶圆，占台积电总量一半以上；2026 年供需缺口约 20%。','s9'],
               ['台积电 CoWoS 月产能由 2025 年约 7 万片升至 2026 年底 13 万到 14 万片。','s9']],
        chain:[['上游','硅桥晶圆、RDL 材料、键合与模塑设备'],['中游','CoW（芯片上晶圆）与 oS（上载板）'],['下游','成品测试']],
        sup:[['台积电 TSMC','台湾','CoWoS-L 主力','A',['s3','s5']],['日月光 ASE','台湾','承接外包的 CoW 与 oS 工序','B',['s9','s10']],
             ['矽品 SPIL','台湾','封装测试伙伴；据称主导 CoWoP','A',['s3','s10']],['Amkor','美国','英伟达官方名单中出现，角色未写明','A',['s3']]],
        rep:['s9','s10','s5'],
        take:'整条链上最硬的瓶颈。台积电连前段 CoW 都开始外包，说明自有产能扩到翻倍仍然不够，OSAT 的角色在变重。'},
      {id:'substrate',name:'ABF 载板',en:'FC-BGA Substrate',qty:'1 片',
        blurb:'封装的地基，把中介层上极细的线路放大到主板能接的间距。底部是一整面锡球。',
        facts:[['ABF 膜据报 95% 以上由味之素供应，2026 年 5 月通知涨价约 30%。','s15'],
               ['高端 FC-BGA 份额：Ibiden 约 35%、新光约 18%、欣兴约 14%、AT&S 约 10%、南亚约 5%。','s16'],
               ['ABF 缺口估计 2026 下半年约 10%，2027 年约 21%，2028 年超过 40%。','s15'],
               ['英伟达和 AMD 最先采用多层芯层，芯层成本可能升至 3 到 4 倍。','s29']],
        chain:[['上游','ABF 膜（味之素）、玻纤布、铜箔、芯层'],['中游','FC-BGA 载板制造'],['下游','CoWoS 的 oS 工序']],
        sup:[['Ibiden','日本','高端载板份额第一','B',['s16','s29']],['欣兴 Unimicron','台湾','载板；英伟达官方名单中出现','B',['s16','s3']],
             ['新光电气 Shinko','日本','载板','B',['s16']],['AT&S','奥地利','载板','B',['s16','s29']],['南亚电路板','台湾','载板','B',['s16']],
             ['味之素 Ajinomoto','日本','ABF 膜，近乎独占','B',['s15','s16']]],
        rep:['s15','s16','s29'],
        take:'本轮查到的来源给的是全市场份额，都没有写明 Blackwell 这颗载板具体由谁供货。上游材料的集中度比载板厂本身更值得关注。'},
      {id:'lid',name:'加强环与散热界面',en:'Stiffener & TIM',qty:'1 套',
        blurb:'一圈金属环压住载板防止翘曲，裸片顶面涂导热界面材料后直接贴冷板。',
        facts:[['健策是下一代 Rubin 均热片的独家供应商。','s13']],
        chain:[['上游','铜材、导热界面材料'],['中游','冲压与电镀、点胶'],['下游','封装最后一道']],
        sup:[['健策 Jentech','台湾','Rubin 均热片独家（下一代，非 Blackwell）','B',['s13']]],
        rep:['s13'],
        take:'Blackwell 这一代的加强环和导热材料供应商本轮没有找到可靠出处。模型里这一层的形状是示意。'},
      {id:'test',name:'测试与老化',en:'Test & Burn-in',qty:'工序 · 无实体',virtual:true,
        blurb:'封装好的 GPU 要逐颗测试。芯片越大、越贵，测试时间越长，测试机台成了新的瓶颈。',
        facts:[['Blackwell 级加速器单颗测试时间远超 20 分钟，5nm 手机 SoC 只要 30 到 60 秒。','s17'],
               ['爱德万 SoC 测试机份额 2025 年由 56% 升至 66%，V93000 是英伟达认证平台。','s17'],
               ['英伟达已选用爱德万 ACS RTDI 用于 Blackwell 及下一代器件的量产测试。','s18'],
               ['京元电与矽品是英伟达合作二十多年的封测伙伴。','s3']],
        chain:[['上游','测试机、探针卡、测试座'],['中游','晶圆测试、成品测试、老化'],['下游','出货到板卡厂']],
        sup:[['爱德万 Advantest','日本','SoC 测试机','A',['s18','s17']],['京元电 KYEC','台湾','测试代工','A',['s3']],
             ['矽品 SPIL','台湾','封装测试','A',['s3']],['泰瑞达 Teradyne','美国','测试机双寡头之一','B',['s17']]],
        rep:['s17','s18','s3'],
        take:'测试时间随芯片面积和功耗一起膨胀，这个环节的需求弹性大于芯片出货量本身。'}
    ]
  }
};
const ORDER = ['rack','tray','pkg'];

/* ---------- 第二轮补查（由 Gemini 4 检索，逐条回查原文后才收录；打不开原文的条目没有收录） ---------- */
Object.assign(SRC,{
  s30:{t:'NVIDIA Blackwell Platform and ASIC Chip Upgrades to Boost Liquid Cooling Penetration to Over 20% in 2025',p:'TrendForce 新闻稿',d:'2024-09-23',u:'https://www.trendforce.com/presscenter/news/20240923-12310.html',k:'机构',
       sum:'GB200 液冷各环节的首批名单：分歧管由酷冷至尊与双鸿供应，冷板为奇鋐与酷冷至尊，CDU 为 Vertiv 与台达，快接头为 CPC、Parker Hannifin、Danfoss、Staubli，嘉泽与富世达当时在验证中。'},
  s31:{t:'NVIDIA and Supply Chain Partners Expand Capacity to Accelerate AI Infrastructure Buildout',p:'NVIDIA Newsroom',d:'2026-10-21',u:'https://nvidianews.nvidia.com/news/nvidia-and-supply-chain-partners-expand-capacity-to-accelerate-ai-infrastructure-buildout',k:'官方',
       sum:'英伟达与供应链伙伴的扩产公告，点名 Amkor（先进封装）、Ibiden（载板，大野工厂）、京元电（测试，提到 11 亿美元预付款）、三星电机（新加入载板供应链）、矽品（共封装光学的光引擎）、欣兴（载板，KF 厂扩产）。'},
  s32:{t:'NVIDIA Expands Commitments With Supply Chain Partners to Support AI Infrastructure Buildout',p:'NVIDIA Newsroom',d:'2026-11-17',u:'https://nvidianews.nvidia.com/news/nvidia-expands-commitments-with-supply-chain-partners-to-support-ai-infrastructure-buildout',k:'官方',
       sum:'第二批扩产公告，点名 Amkor（先进封装）、鸿海（GPU 与网络产品生产）、景硕（ABF 载板产能扩大到 3.5 倍以上）、三星电机（修订后的载板协议）、矽品（先进封装）、台积电（5nm、3nm 与 CoWoS，面向 Vera Rubin）。'},
  s33:{t:'Liquid cooling to boost thermal solution content value',p:'凯基证券（KGI）台湾产业报告',d:'2024-03-27',u:'https://www.kgi.com.hk/en/-/media/files/kgishk/research-reports/tw-reports/2024/01/thermal-sector_27032024.pdf',k:'券商',
       sum:'B100/B200 的封装由边框加强环改为全尺寸均热片，受益方为健策。'},
  s34:{t:'Samsung Suffers Another Setback as Galaxy S25 Reportedly Features Micron’s LPDDR5 over Its Own',p:'TrendForce（转引《韩国先驱报》）',d:'2025-01-03',u:'https://www.trendforce.com/news/2025/01/03/news-samsungs-memory-business-suffers-another-setback-as-galaxy-s25-features-microns-lpddr5-over-its-own/',k:'机构',
       sum:'文中提到英伟达 Blackwell GB200 使用 16 颗美光 LPDDR5X。'},
  s35:{t:'This is the NVIDIA MGX 44RU Manifold for Liquid Cooling',p:'ServeTheHome',d:'2025-05-11',u:'https://www.servethehome.com/this-is-the-nvidia-mgx-44ru-manifold-for-liquid-cooling/',k:'媒体',
       sum:'GTC 2025 现场看到 8 家厂商在做 MGX 44RU 机柜分歧管：品达、光宝、领裕、鸿海、台达、酷冷至尊、奇鋐、双鸿。'},
  s36:{t:'AI 投资的新范式：电子行业 2025 年中期投资策略',p:'民生证券研究院（方竞）',d:'2025-06-30',u:'http://pdf.dfcfw.com/pdf/H3_AP202506301700370835_1.pdf',k:'券商',
       sum:'根据 Computex 2025 英伟达 MGX 展台整理的各部件供应商名单。1400A 母排：安费诺、贸联、台达、鸿海、Interplex、领裕、TE。44RU 分歧管：双鸿、奇鋐、品达、台达、鸿海、领裕、光宝、酷冷至尊。UQD 快接头：双鸿、富世达、丹佛斯、英维克、鸿海、领裕、帕克、立敏达、史陶比尔、诺通。'},
  s37:{t:'Western Digital Enterprise SSDs Certified to Support NVIDIA GB200 NVL72 System',p:'Western Digital 新闻稿',d:'2024-10-14',u:'https://www.westerndigital.com/company/newsroom/press-releases/2024/2024-10-14-western-digital-enterprise-ssds-certified-to-support-nvidia-gb200-nvl72-system-for-compute-intensive-ai-environments',k:'官方',
       sum:'西部数据称其 PCIe Gen5 DC SN861 E1.S 固态硬盘已通过认证，支持 GB200 NVL72 整柜系统。'},
  s38:{t:'KIOXIA and NVIDIA collaborate to expand effective high-bandwidth memory capacity with SSDs',p:'KIOXIA Europe 新闻稿',d:'2026-11-27',u:'https://europe.kioxia.com/en-europe/business/news/2026/20261127-1.html',k:'官方',
       sum:'铠侠与英伟达的概念验证：在一台 GB200 NVL72 上使用 144 块 XD8 系列 7.68TB E1.S 固态硬盘。属于技术验证，不是供货认证。'},
  s39:{t:'Rittal Unveils MGX Architecture Rack at the 2025 OCP Global Summit',p:'Rittal 新闻稿',d:'2025-10-14',u:'https://www.rittal.com/us-en_US/News/Rittal-Unveils-MGX-Architecture-Rack-at-2025-OCP-Global-Summit',k:'官方',
       sum:'威图发布 MGX 架构机柜，集成额定 1,400A（67.2kW）的母排支持。'},
  s40:{t:'CoolIT Systems’ Growing Liquid-Cooling Product Line & Manufacturing Capacity to Support NVIDIA Blackwell Platform Ramp',p:'CoolIT Systems 新闻稿',d:'2024-10-15',u:'https://www.coolitsystems.com/resources/news/coolit-systems-growing-liquid-cooling-product-line-manufacturing-capacity-to-support-nvidia-blackwell-platform-ramp/',k:'官方',
       sum:'CoolIT 称推出围绕 Blackwell 需求设计的机柜分歧管系统并扩产。新闻稿没有写明这些分歧管已用于 GB200 NVL72。'}
});
(function(){
  const P=(lv,id)=>LEVELS[lv].parts.find(p=>p.id===id);
  const S=(lv,id,name)=>P(lv,id).sup.find(s=>s[0]===name);
  let p;
  p=P('rack','power');
  p.facts.push(['Computex 2025 英伟达 MGX 展台列出的 1400A 母排供应商有 7 家：安费诺、贸联、台达、鸿海、Interplex、领裕、TE。','s36']);
  p.sup.push(['贸联 BizLink','台湾','1400A 机柜母排','B',['s36']],['Interplex','新加坡','1400A 机柜母排','B',['s36']],['安费诺 Amphenol','美国','1400A 机柜母排','B',['s36']]);
  p.rep.push('s36');
  p.take='电源是单柜价值量随代际涨得最快的环节之一，从 GB200 到 Rubin Ultra 是数量级的变化。母排的名单来自券商对展台的整理，说明的是谁有资格供货，不是谁拿到了份额。';
  p=P('rack','manifold');
  p.facts.push(['GB200 首批分歧管由酷冷至尊与双鸿供应；嘉泽与富世达的快接头当时在验证中。','s30'],['到 GTC 2025，现场已有 8 家厂商在做 MGX 44RU 机柜分歧管。','s35']);
  p.sup.push(['酷冷至尊 Cooler Master','台湾','分歧管，首批供应商','B',['s30','s35']],['双鸿 Auras','台湾','分歧管，首批供应商','B',['s30','s35']],
    ['品达 Pinda','台湾','分歧管','B',['s35','s36']],['光宝 Lite-On','台湾','分歧管','B',['s35','s36']],['台达电 Delta','台湾','分歧管','B',['s35','s36']],
    ['奇鋐 AVC','台湾','分歧管','B',['s35','s36']],['鸿海 Foxconn','台湾','分歧管','B',['s35','s36']],['领裕 Lead Wealth','中国大陆','分歧管与快接头','B',['s35','s36']],
    ['CoolIT Systems','加拿大','自称为 Blackwell 设计机柜分歧管','C',['s40']],['富世达 Fositek','台湾','快接头，2024 年验证中','B',['s30','s36']],['英维克','中国大陆','UQD 快接头','B',['s36']]);
  p.rep=['s30','s35','s36','s14'];
  p.take='一年之内分歧管从 2 家变成 8 家，快接头也从清一色欧美厂扩到台厂和陆厂。供应商变多意味着这个环节的议价权在往下游走。';
  p=P('rack','cdu'); S('rack','cdu','台达电 Delta')[4].push('s30'); S('rack','cdu','Vertiv')[4].push('s30');
  P('rack','frame').sup.push(['威图 Rittal','德国','MGX 架构机柜，集成 1,400A 母排','A',['s39']]);
  S('rack','compute','鸿海 Foxconn')[4].push('s32');
  p=P('tray','cpu');
  p.facts.push(['GB200 使用 16 颗美光 LPDDR5X（TrendForce 转引《韩国先驱报》）。','s34']);
  p.sup.push(['美光 Micron','美国','LPDDR5X 内存','B',['s34']]); p.rep.push('s34');
  p.take='LPDDR5X 目前只查到美光一家，且是媒体转引，没有官方或拆解确认。';
  p=P('tray','ssd');
  p.sup.push(['西部数据 Western Digital','美国','DC SN861 E1.S，自称通过 GB200 NVL72 认证','A',['s37']],['铠侠 KIOXIA','日本','XD8 E1.S，与英伟达做过概念验证，非认证','A',['s38']]);
  p.rep.push('s37','s38');
  p.take='这里的“A”是厂商自己的新闻稿，说明的是通过了认证或做过验证。另有美光、三星、Solidigm、SK 海力士入选的说法，原文页面打不开，没有收录。';
  P('tray','vrm').take='这是公开信息最薄的一层。有媒体转述称 MPS、英飞凌、瑞萨、德州仪器在分 Blackwell 的供电芯片订单，但原文页面打不开，本站没能核实，暂不列名。';
  p=P('pkg','substrate');
  p.facts.push(['英伟达 2026 年 10 月和 11 月两份扩产公告点名了四家载板伙伴：Ibiden、欣兴、三星电机（新加入）、景硕（产能扩大到 3.5 倍以上）。',['s31','s32']]);
  p.sup=[['Ibiden','日本','载板，英伟达官方点名；高端份额第一','A',['s31','s16']],['欣兴 Unimicron','台湾','载板，英伟达官方点名','A',['s31','s3']],
    ['景硕 Kinsus','台湾','ABF 载板，英伟达官方点名','A',['s32']],['三星电机 SEMCO','韩国','2026 年 10 月新加入英伟达载板供应链','A',['s31']],
    ['新光电气 Shinko','日本','载板','B',['s16']],['AT&S','奥地利','载板','B',['s16','s29']],['南亚电路板','台湾','载板','B',['s16']],
    ['味之素 Ajinomoto','日本','ABF 膜，近乎独占','B',['s15','s16']]];
  p.rep=['s31','s32','s15','s16'];
  p.take='官方公告确认了谁是英伟达的载板伙伴，但没有单列 Blackwell 这一颗的份额。三星电机在 2026 年才加入，说明载板已经紧到需要引入新供应商。上游材料的集中度仍然比载板厂本身更值得关注。';
  p=P('pkg','lid'); p.name='均热片与散热界面'; p.en='Heat Spreader & TIM';
  p.blurb='Blackwell 把上一代的边框加强环换成了全尺寸均热片，用来压住双裸片大封装的翘曲。模型里仍画成环形，是为了能看到内部。';
  p.facts.unshift(['B100/B200 由边框加强环改为全尺寸均热片，受益方为健策。','s33']);
  p.sup=[['健策 Jentech','台湾','B100/B200 全尺寸均热片；也是 Rubin 均热片独家','B',['s33','s13']]]; p.rep=['s33','s13'];
  p.take='从环到整片盖板，单颗用铜量和加工难度都上去了。导热界面材料的具名供应商两轮检索都没有找到公开出处。';
  S('pkg','interposer','Amkor')[2]='先进封装，英伟达官方点名'; S('pkg','interposer','Amkor')[4].push('s31','s32');
  S('pkg','interposer','矽品 SPIL')[2]='先进封装，英伟达官方点名；据称主导 CoWoP'; S('pkg','interposer','矽品 SPIL')[4].push('s32');
  p=P('pkg','test'); p.facts.push(['英伟达 2026 年 10 月的扩产公告点名京元电负责测试，并提到 11 亿美元预付款。','s31']); S('pkg','test','京元电 KYEC')[4].push('s31'); p.rep.push('s31');
})();

/* 第四层：HBM 堆叠（数据待补查核实后充实） */
LEVELS.hbm={
  name:'HBM 堆叠', en:'HBM3E', scale:'示意模型，未按真实尺寸，厚度方向夸张',
  intro:'把一颗高带宽内存竖着剖开。它不是一颗芯片，是一摞磨薄的 DRAM 裸片，靠打穿硅片的通孔上下连通。',
  stats:[['8','每颗 B200 的 HBM3E 堆叠','s5'],['8 层','拆解所见每摞 DRAM 层数','s6']],
  parts:[
    {id:'dram',name:'DRAM 裸片',en:'DRAM Die',qty:'8 层',blurb:'存数据的地方。每层都磨得很薄，一层层叠上去。',
      facts:[['拆解到的 B200 上，每颗 HBM3E 是 8 层 DRAM 裸片 3D 堆叠。','s6']],chain:[['上游','DRAM 晶圆制造'],['中游','减薄、堆叠'],['下游','交给台积电上 CoWoS']],
      sup:[['SK 海力士','韩国','拆解确认的 HBM3E 供应商','A',['s5','s6']]],rep:['s6'],take:'层数越多，每层要磨得越薄，良率的压力落在堆叠这一步。'},
    {id:'basedie',name:'基底裸片',en:'Base Die',qty:'1 片',blurb:'垫在最底下的一片，负责把上面每一层的信号接出去。',
      facts:[['拆解显示 DRAM 堆叠下方另有一颗控制裸片。','s6']],chain:[['上游','逻辑或存储工艺晶圆'],['中游','与 DRAM 堆叠键合'],['下游','经微凸点接到中介层']],
      sup:[['SK 海力士','韩国','HBM3E 整颗供应','A',['s6']]],rep:['s6'],take:'这一片在下一代改用逻辑代工厂制造，是份额之争的新变量。'},
    {id:'tsv',name:'硅通孔与微凸点',en:'TSV & Microbump',qty:'阵列',blurb:'打穿每层硅片的铜柱，加上层与层之间的小焊点，是整摞内存的电梯井。',
      facts:[],chain:[['上游','刻蚀、电镀、键合设备'],['中游','通孔制作与层间键合'],['下游','堆叠测试']],sup:[],rep:[],take:''},
    {id:'muf',name:'层间填充与模塑',en:'MR-MUF / NCF',qty:'材料',blurb:'填在层与层之间、包在外面的材料，管散热也管强度。',
      facts:[],chain:[['上游','环氧模塑料、薄膜材料'],['中游','回流与模塑'],['下游','成品测试']],sup:[],rep:[],take:''},
    {id:'bump',name:'底部微凸点',en:'Microbump',qty:'阵列',blurb:'整摞内存坐到中介层上的那一排焊点。',
      facts:[],chain:[['上游','凸点材料与设备'],['中游','植球'],['下游','CoWoS 贴装']],sup:[],rep:[],take:''}
  ]};
ORDER.push('hbm');
LEVELS.pkg.parts.find(p=>p.id==='hbm').drill='hbm';

/* 第三轮：HBM 堆叠与整柜的补查，逐条回看原文后收录 */
Object.assign(SRC,{
  s41:{t:'SK hynix Begins Volume Production of Industry’s First HBM3E',p:'SK 海力士新闻稿',d:'2024-03-19',u:'https://news.skhynix.com/en/sk-hynix-begins-volume-production-of-industry-first-hbm3e/',k:'官方',
       sum:'SK 海力士宣布 HBM3E 量产，3 月下旬起向客户供货；每秒处理数据最高 1.18TB，采用先进 MR-MUF 工艺后散热性能比上一代提高 10%。'},
  s42:{t:'SK hynix Begins Volume Production of the World’s First 12-Layer HBM3E',p:'SK 海力士新闻稿',d:'2024-09-26',u:'https://news.skhynix.com/en/sk-hynix-begins-volume-production-of-the-world-first-12-layer-hbm3e/',k:'官方',
       sum:'12 层、36GB 的 HBM3E 量产；运行速度提高到 9.6 Gbps，每片 DRAM 比此前薄 40%。'},
  s43:{t:'Micron Innovates From the Data Center to the Edge With NVIDIA',p:'美光新闻稿',d:'2025-03-18',u:'https://investors.micron.com/news/press-release/2025/Micron-Innovates-From-the-Data-Center-to-the-Edge-With-NVIDIA-03-18-2025/default.aspx',k:'官方',
       sum:'美光称 HBM3E 8 层 24GB 可用于 HGX B200 与 GB200 NVL72 平台；12 层 36GB 已设计进 HGX B300 NVL16 与 GB300 NVL72。两处措辞不同，前者是“可用于”，后者是“设计进”。'},
  s44:{t:'Micron Commences Volume Production of Industry-Leading HBM3E Solution',p:'美光新闻稿',d:'2024-02-26',u:'https://investors.micron.com/news/press-release/2024/Micron-Commences-Volume-Production-of-Industry-Leading-HBM3E-Solution-to-Accelerate-the-Growth-of-AI-02-26-2024/default.aspx',k:'官方',
       sum:'美光宣布 HBM3E 量产，自称功耗比同类产品低约 30%。这份新闻稿点名的英伟达产品是 H200，不是 Blackwell。'},
  s45:{t:'HANMI Semiconductor 新闻（转载 Asia Economy 报道）',p:'韩美半导体官网',d:'2025-05-16',u:'https://www.hanmisemi.com/index.php?module=Board&action=SiteBoardEn&sMode=VIEW_FORM&iBrdNo=5&iBrdContNo=249&sBrdContRe=0&sSearchField=&sSearchValue=&CurrentPage=1',k:'官方',
       sum:'韩美半导体称其 HBM 用 TC 键合机市场份额全球第一；TC BONDER 1.0 GRIFFIN SB 用于 8 层和 12 层 HBM3E 的生产。份额是公司自己的说法。'},
  s46:{t:'Memory Giant, Fragile Link: Korea’s Reliance on Japan in HBM Supply Chain',p:'TrendForce（转引 ZDNet）',d:'2025-09-02',u:'https://www.trendforce.com/news/2025/09/02/news-memory-giant-fragile-link-koreas-reliance-on-japan-in-hbm-supply-chain/',k:'机构',
       sum:'转引 ZDNet 的报道称，HBM 堆叠必需的底部填充材料几乎全部由日本 NAMICS 供应。属于媒体转引。'},
  s47:{t:'Resonac 扩大 AI 半导体材料产能',p:'Resonac 新闻稿',d:'2024-03-29',u:'https://www.resonac.com/news/2024/03/29/3007.html',k:'官方',
       sum:'Resonac 计划把相关材料产能扩到当前的 3.5 到 5 倍；其中非导电膜（NCF）用于 HBM 多层堆叠的连接。新闻稿没有写明客户。'},
  s48:{t:'Inside the Chip: Advanced Packaging',p:'Lam Research 官方博客',d:'2025-12-09',u:'https://newsroom.lamresearch.com/inside-the-chip-advanced-packaging?blog=true',k:'官方',
       sum:'Lam 把 Syndion、SABRE 3D、VECTOR TEOS 3D 列为先进封装设备，提到硅通孔刻蚀和铜沉积。文中没有逐台对应工序，也没有写明客户。'},
  s49:{t:'Advantest 发布 HBM 用测试分选机 M5241',p:'爱德万测试新闻稿',d:'2025-12-10',u:'https://www.advantest.com/en/news/2025/20251210.html',k:'官方',
       sum:'M5241 与 T5801 超高速 DRAM 测试机垂直对接，针对高带宽、大容量内存的需求开发；首批出货计划在 2026 年二季度。'},
  s50:{t:'Hanmi Semiconductor Reportedly Sees Strong TC Bonder Demand from Micron, Chinese Clients',p:'TrendForce（转引《朝鲜日报》）',d:'2025-04-24',u:'https://www.trendforce.com/news/2025/04/24/news-hanmi-semiconductor-reportedly-sees-strong-tc-bonder-demand-from-micron-chinese-clients/',k:'机构',
       sum:'转引《朝鲜日报》称韩美半导体在 HBM3E 用 TC 键合机市场约占 90%，新增需求主要来自美光和中国存储厂商。'},
  s51:{t:'Samsung 12H HBM3e Reportedly Clears NVIDIA Tests After 18-Month Setback',p:'TrendForce（转引韩国媒体）',d:'2025-09-22',u:'https://www.trendforce.com/news/2025/09/22/news-samsung-12h-hbm3e-reportedly-clears-nvidia-tests-after-18-month-setback-hbm4-reaches-final-phase/',k:'机构',
       sum:'《韩国经济日报》称三星 12 层 HBM3E 通过了英伟达质量验证；同一篇里 Aju News 的说法是三星尚未获得英伟达正式批准。两种说法并存。'},
  s52:{t:'NVL72 AI Factory 企业参考架构：Components',p:'英伟达官方文档',d:'2026-09-15',u:'https://docs.nvidia.com/enterprise-reference-architectures/nvl72-ai-factory/latest/components.html',k:'官方',
       sum:'这一页写的是 GB300 NVL72：每柜 9 个第五代 NVLink 交换托盘，每托盘 2 颗 NVSwitch 芯片；8 个 33kW 电源架，每架 6 个 5.5kW 电源模块。日期为页面最后更新日。'},
  s53:{t:'NVIDIA Contributes NVIDIA GB200 NVL72 Designs to Open Compute Project',p:'英伟达开发者博客',d:'2024-10-15',u:'https://developer.nvidia.com/blog/nvidia-contributes-nvidia-gb200-nvl72-designs-to-open-compute-project/',k:'官方',
       sum:'英伟达在 2024 年 OCP 全球峰会把 GB200 NVL72 的机柜、计算托盘和交换托盘液冷设计贡献给 OCP；4 组 NVLink cartridge 共 5,000 多根铜缆；与 Vertiv 的联合参考架构称可把部署时间最多缩短 50%。'},
  s54:{t:'Delta Showcases Power, Cooling and ICT Infrastructure Solutions at COMPUTEX Taipei 2024',p:'台达新闻稿',d:'2024-06-05',u:'https://www.prnewswire.com/news-releases/delta-showcases-energy-saving-power-cooling-and-ict-infrastructure-solutions-for-cloud-to-edge-ai-data-centers-at-computex-taipei-2024-302164621.html',k:'官方',
       sum:'台达展出面向英伟达 Blackwell 平台的 19 英寸 1RU 33kW 电源架，内含 6 个 5.5kW 电源模块；同场展出服务器级冷板回路和柜内 CDU。新闻稿写的是 Blackwell 平台，没有点名 GB200。'},
  s55:{t:'Delta 在 SC24 展出 AI 与 HPC 电源、散热方案',p:'台达新闻稿',d:'2024-11-25',u:'https://www.deltaww.com/en-US/press/39543',k:'官方',
       sum:'台达在 SC24 展出定制 MGX 机柜，配 19 英寸 33kW 电源架；另有内置锂离子电容的电力电容架，可支撑 20kW 负载 15 秒。'},
  s56:{t:'NVIDIA 800 V HVDC Architecture Will Power the Next Generation of AI Factories',p:'英伟达开发者博客',d:'2025-05-20',u:'https://developer.nvidia.com/blog/nvidia-800-v-hvdc-architecture-will-power-the-next-generation-of-ai-factories/',k:'官方',
       sum:'800V 直流架构从 2027 年起支持 1MW 及以上机柜，量产与 Kyber 机柜同步；铜用量减少 45%，端到端效率最多提高 5%。点名三类伙伴：芯片（ADI、英飞凌、英诺赛科、MPS、纳微、安森美、瑞萨、罗姆、意法、德州仪器），电源部件（台达、Flex Power、领裕、光宝、麦格米特），数据中心电源系统（伊顿、施耐德、Vertiv）。'},
  s57:{t:'LITEON 参展 COMPUTEX 2025',p:'光宝新闻稿',d:'2025-05-20',u:'https://www.liteon.com/en/news/press-center/content/liteon-computex-nv-2025',k:'官方',
       sum:'光宝展出为 GB200 NVL72 设计的电源方案、与英伟达合作开发的 800V HVDC 方案，以及柜内 CDU、sidecar 和 in-row CDU。'},
  s58:{t:'Custom Power Solutions for Data Centers',p:'Flex 官网',d:'2025-09-15',u:'https://flex.com/resources/custom-power-solutions-for-data-centers',k:'官方',
       sum:'Flex 产品页列出 GB200 Power Shelf，输出功率最高 33kW；同页列有电池备援单元（BBU）。'},
  s59:{t:'MEGMEET Collaborating with NVIDIA to Develop 800 VDC Sidecar',p:'麦格米特新闻稿',d:'2025-10-13',u:'https://en.megmeet.com/news/info/2336.html',k:'官方',
       sum:'麦格米特称与英伟达合作开发 800V 直流 sidecar 电源柜。'},
  s60:{t:'Vertiv Coolant Distribution Unit Qualified as NVIDIA DSX Ready',p:'Vertiv 新闻稿',d:'2026-09-21',u:'https://www.vertiv.com/en-asia/about/news-and-events/news-releases/2026/vertiv-coolant-distribution-unit-qualified-as-nvidia-dsx-ready-for-ai-factory-infrastructure/',k:'官方',
       sum:'Vertiv 的 2.3MW CoolChip CDU 通过 NVIDIA DSX Ready 认证，Vertiv 称这是第一台专门取得该认证的 CDU。'},
  s61:{t:'Schneider Electric Acquires Controlling Interest in Motivair',p:'Motivair 新闻稿',d:'2024-10-17',u:'https://www.motivaircorp.com/news/schneider-electric-acquires-controlling-interest-i/',k:'官方',
       sum:'施耐德电气签约收购液冷厂商 Motivair 的控股权，首期 75% 股权作价 8.5 亿美元。Motivair 的产品包括 CDU、后门换热器和冷板。'},
  s62:{t:'Hon Hai Tech Day 2024',p:'鸿海新闻稿',d:'2024-10-08',u:'https://www.honhai.com/en-us/press-center/press-releases/latest-news/1437',k:'官方',
       sum:'鸿海在 2024 年科技日展出“首个可量产的 NVIDIA GB200 NVL72 平台”。'},
  s63:{t:'QCT Announces First Shipment of its NVIDIA GB200 NVL72 System',p:'云达 QCT 新闻稿',d:'2025-05-27',u:'https://www.qct.io/Press-Releases/index/PR/Server/QCT-Announces-First-Shipment-of-its-NVIDIA-GB200-NVL72-System/1/0',k:'官方',
       sum:'云达首批 GB200 NVL72 于 2025 年 3 月底出货给美国 GPU 云厂商 WhiteFiber，5 月安装并投入运行。'},
  s64:{t:'Artemis Rack',p:'英业达产品页',d:'未注明',u:'https://ebg.inventec.com/en/solution/NVIDIA/Artemis%20%20Rack',k:'官方',
       sum:'英业达 Artemis 机柜符合 NVIDIA MGX 1U 架构，面向 GB200 NVL72 组件最高支持 125kW。页面没有标注发布日期。'},
  s65:{t:'Supermicro’s Liquid-Cooled SuperClusters Powered by NVIDIA GB200 NVL72 and HGX B200',p:'Supermicro 新闻稿',d:'2024-10-15',u:'https://ir.supermicro.com/news/news-details/2024/Supermicros-Liquid-Cooled-SuperClusters-for-AI-Data-Centers-Powered-by-NVIDIA-GB200-NVL72-and-NVIDIA-HGX-B200-Systems-Deliver-a-New-Paradigm-of-Energy-Efficient-Exascale-Computing/default.aspx',k:'官方',
       sum:'Supermicro 发布基于 GB200 NVL72 的液冷整柜，当时处于向部分客户送样阶段，计划四季度末量产。“2024 年 6 月以来出货 2,000 多个液冷机柜”说的是全部液冷产品，不是 GB200。'},
  s66:{t:'TrendForce：GB200 整柜出货高峰延后',p:'TrendForce 新闻稿',d:'2024-12-17',u:'https://www.trendforce.com/presscenter/news/20241217-12412.html',k:'机构',
       sum:'GB200 NVL72 单柜 TDP 达 140kW，供应链需要更多时间优化调整；整柜出货高峰预计延后到 2025 年二季度到三季度。'},
  s67:{t:'CoreWeave and Dell Technologies Extend Relationship to Deliver AI at Scale',p:'戴尔新闻稿',d:'2024-12-09',u:'https://www.prnewswire.com/news-releases/coreweave-and-dell-technologies-extend-relationship-to-deliver-ai-at-scale-302326486.html',k:'官方',
       sum:'戴尔称率先出货搭载 GB200 NVL72 的 PowerEdge XE9712 液冷机柜，客户为 CoreWeave。新闻稿没有给出交付日期。'},
  s68:{t:'英伟达博客：Blackwell 平台的液冷与用水效率',p:'英伟达官方博客',d:'2025-04-22',u:'https://blogs.nvidia.com/blog/blackwell-platform-water-efficiency-liquid-cooling-data-centers-ai-factories/',k:'官方',
       sum:'英伟达称 GB200 NVL72 相比传统风冷架构能效高 25 倍、用水效率高 300 倍；GB300 NVL72 能效高 30 倍。均为英伟达自己的口径。'},
  s69:{t:'Wiwynn Showcases Innovations on NVIDIA GB200 NVL72 at GTC 2024',p:'纬颖新闻稿',d:'2024-03-19',u:'https://www.wiwynn.com/news/wiwynn-showcases-innovations-on-nvidia-gb200-nvl72-at-gtc-2024',k:'官方',
       sum:'纬颖预告将在 GTC 2024 展出基于 GB200 NVL72 的 AI 服务器机柜，并称会做机柜级液冷方案。这是会前预告。'}
});
(function(){
  const P=(lv,id)=>LEVELS[lv].parts.find(p=>p.id===id);
  const S=(lv,id,name)=>P(lv,id).sup.find(s=>s[0]===name);
  let p;
  /* HBM */
  LEVELS.hbm.stats.push(['9.6 Gbps','12 层 HBM3E 的运行速度','s42'],['40%','12 层产品每片 DRAM 的减薄幅度','s42']);
  p=P('hbm','dram');
  p.facts.push(['SK 海力士 2024 年 3 月宣布 HBM3E 量产，当月下旬起供货，每秒处理数据最高 1.18TB。','s41'],
    ['2024 年 9 月 SK 海力士量产 12 层 36GB 产品，每片 DRAM 比此前薄 40%，速度到 9.6 Gbps。','s42'],
    ['美光称 8 层 24GB 可用于 HGX B200 与 GB200 NVL72，12 层 36GB 已设计进 HGX B300 与 GB300 NVL72。','s43'],
    ['三星 12 层 HBM3E 是否通过英伟达验证，2025 年 9 月的韩国媒体说法不一。','s51']);
  p.sup.push(['美光 Micron','美国','8 层 24GB，自称可用于 GB200 NVL72','A',['s43','s44']],
    ['三星电子','韩国','12 层 HBM3E，验证结果有两种说法','C',['s51']]);
  p.rep=['s6','s41','s42','s43'];
  p.take='拆解确认的是 SK 海力士，美光是自己新闻稿里的说法，三星到 2025 年 9 月还没有一致的消息。三家的确定程度不一样，不能当成并列的三供。';
  p=P('hbm','tsv');
  p.facts=[['12 层产品每片 DRAM 要比 8 层时薄 40%，通孔和层间键合的精度要求随之上升。','s42'],
    ['韩美半导体称其 TC 键合机用于 8 层和 12 层 HBM3E 的生产，自称份额全球第一。','s45'],
    ['韩国媒体的口径是韩美在 HBM3E 用 TC 键合机市场约占 90%，新增需求来自美光和中国存储厂商。','s50'],
    ['Lam 把 Syndion、SABRE 3D、VECTOR TEOS 3D 列为先进封装设备，涉及硅通孔刻蚀和铜沉积。','s48'],
    ['爱德万 2025 年 12 月发布 HBM 用分选机 M5241，与 T5801 测试机对接，首批出货在 2026 年二季度。','s49']];
  p.sup=[['韩美半导体 Hanmi','韩国','TC 键合机；份额为公司自述','A',['s45','s50']],
    ['Lam Research','美国','硅通孔刻蚀与铜沉积设备；未写明客户','A',['s48']],
    ['爱德万测试 Advantest','日本','HBM 测试机与分选机','A',['s49']]];
  p.rep=['s45','s50','s48','s49'];
  p.take='这一层的官方出处都是设备商自己的说法，能说明谁在做这类设备，说明不了谁在给哪家内存厂供货。把设备对到具体 HBM 产线的公开信息，目前只有韩国媒体的转述。';
  p=P('hbm','muf');
  p.facts=[['SK 海力士称 HBM3E 用了先进 MR-MUF 工艺，散热性能比上一代提高 10%。','s41'],
    ['Resonac 计划把 AI 半导体材料产能扩到 3.5 到 5 倍，其中非导电膜（NCF）用于 HBM 多层堆叠。','s47'],
    ['有报道称 HBM 堆叠用的底部填充材料几乎全由日本 NAMICS 供应。','s46']];
  p.sup=[['SK 海力士','韩国','MR-MUF 工艺的使用方','A',['s41']],
    ['Resonac','日本','NCF 非导电膜；未写明客户','A',['s47']],
    ['NAMICS','日本','底部填充材料，媒体转引','C',['s46']]];
  p.rep=['s41','s47','s46'];
  p.take='填充材料有两条路线：先叠好再灌液态材料的 MR-MUF，和每层垫一张膜的 NCF。两条路线的上游都在日本，这是韩国媒体自己也在讲的一处依赖。';
  p=P('hbm','bump');
  p.take='这一排焊点的材料和设备供应商，本轮检索没有找到能逐条核实的公开出处，暂不列名。';
  /* 整柜 */
  p=P('rack','switch');
  p.facts.push(['英伟达在 2024 年 OCP 峰会把 GB200 NVL72 的机柜、计算托盘和交换托盘液冷设计贡献给了 OCP。','s53'],
    ['GB300 NVL72 沿用同样的布局：9 个交换托盘，每托盘 2 颗 NVSwitch 芯片。','s52']);
  p.rep.push('s53','s52');
  p=P('rack','cartridge');
  p.facts.push(['英伟达自己的口径：4 组 NVLink cartridge，铜缆 5,000 多根。','s53']);
  p=P('rack','power');
  p.facts.push(['台达 2024 年 6 月展出面向 Blackwell 平台的 19 英寸 1RU 33kW 电源架，内含 6 个 5.5kW 模块。','s54'],
    ['台达在 SC24 展出的 MGX 机柜另配电力电容架，内置锂离子电容，可支撑 20kW 负载 15 秒。','s55'],
    ['Flex 产品页列有 GB200 Power Shelf，输出最高 33kW。','s58'],
    ['英伟达的 800V 直流架构计划 2027 年随 Kyber 机柜量产，面向 1MW 以上机柜，铜用量减少 45%。','s56'],
    ['800V 架构点名的电源部件伙伴是台达、Flex Power、领裕、光宝、麦格米特；系统层是伊顿、施耐德、Vertiv。','s56'],
    ['同一份名单里的功率芯片伙伴有 10 家：ADI、英飞凌、英诺赛科、MPS、纳微、安森美、瑞萨、罗姆、意法、德州仪器。','s56']);
  S('rack','power','台达电 Delta')[4].push('s54','s55','s56');
  S('rack','power','光宝 Lite-On')[4].push('s57','s56');
  S('rack','power','Flex')[2]='GB200 电源架（33kW）与 BBU'; S('rack','power','Flex')[3]='A'; S('rack','power','Flex')[4].push('s58','s56');
  S('rack','power','麦格米特')[2]='800V 直流 sidecar，英伟达官方点名'; S('rack','power','麦格米特')[3]='A'; S('rack','power','麦格米特')[4].push('s56','s59');
  S('rack','power','Vertiv')[4].push('s56');
  p.sup.push(['领裕 Lead Wealth','中国大陆','800V 电源部件伙伴，英伟达官方点名','A',['s56']],
    ['伊顿 Eaton','美国','800V 数据中心电源系统伙伴','A',['s56']],['施耐德电气','法国','800V 数据中心电源系统伙伴','A',['s56']]);
  p.rep=['s56','s25','s27','s36','s55'];
  p.take='这一代是 50V 母排加 33kW 电源架，名单以台系为主。英伟达为 2027 年的 800V 架构公布了一份三层伙伴名单，功率芯片厂第一次被官方点名。母排的名单来自券商对展台的整理，说明的是谁有资格供货，不是谁拿到了份额。';
  p=P('rack','cdu');
  p.facts.push(['TrendForce 2024 年 12 月的口径是 GB200 NVL72 单柜 TDP 达 140kW。','s66'],
    ['Vertiv 的 2.3MW CoolChip CDU 在 2026 年 9 月通过 NVIDIA DSX Ready 认证，Vertiv 称是首台。','s60'],
    ['CoolIT 加入英伟达伙伴网络，为 GB200 推出冷板和 AHx240、AHx180 液对气 CDU。','s40'],
    ['施耐德电气 2024 年 10 月以 8.5 亿美元收购液冷厂商 Motivair 75% 股权。','s61'],
    ['英伟达自称 GB200 NVL72 比传统风冷架构能效高 25 倍、用水效率高 300 倍。','s68']);
  S('rack','cdu','Vertiv')[4].push('s53','s60'); S('rack','cdu','光宝 Lite-On')[4].push('s57');
  p.sup.push(['CoolIT Systems','加拿大','液对气 CDU 与 GB200 冷板，厂商自述','A',['s40']]);
  p.rep.push('s60','s66');
  p=P('rack','frame');
  p.facts.push(['鸿海在 2024 年 10 月的科技日展出“首个可量产的 GB200 NVL72 平台”。','s62'],
    ['TrendForce 在 2024 年 12 月判断，供应链还需要时间调整，整柜出货高峰延后到 2025 年二季度到三季度。','s66'],
    ['云达首批 GB200 NVL72 在 2025 年 3 月底出货，客户是美国 GPU 云厂商 WhiteFiber。','s63'],
    ['戴尔称率先出货搭载 GB200 NVL72 的 XE9712 液冷机柜，客户为 CoreWeave。','s67'],
    ['英业达 Artemis 机柜面向 GB200 NVL72 组件最高支持 125kW。','s64']);
  S('rack','frame','鸿海 Foxconn')[4].push('s62');
  S('rack','frame','Supermicro')[2]='GB200 NVL72 液冷整柜，2024 年 10 月送样'; S('rack','frame','Supermicro')[3]='A'; S('rack','frame','Supermicro')[4]=['s65'];
  p.sup.push(['广达 / 云达 QCT','台湾','GB200 NVL72 整柜，2025 年 3 月首批出货','A',['s63']],
    ['戴尔 Dell','美国','XE9712 整柜，客户 CoreWeave','A',['s67']],
    ['英业达 Inventec','台湾','Artemis MGX 机柜','A',['s64']],
    ['纬颖 Wiwynn','台湾','GB200 NVL72 机柜，会前预告','A',['s69']]);
  p.rep=['s66','s62','s63','s28','s3'];
  p.take='从 2024 年 3 月发布到 2025 年 3 月才看到第二家 ODM 的首批出货，中间隔了一年，这就是整柜交付的爬坡代价。各家新闻稿用词不同，有的写“可量产”，有的写“出货”，有的写“送样”，读的时候要分开看。';
})();

/* 第四轮：第二份补查与上一轮交叉比对后新增，逐条回看原文 */
Object.assign(SRC,{
  s70:{t:'NVIDIA Blackwell Platform（Hot Chips 2024 演讲幻灯片）',p:'英伟达 · Hot Chips 2024',d:'2024-08',u:'https://hc2024.hotchips.org/assets/program/conference/day1/64_HC2024.NVIDIA.TirumalaWong.pdf',k:'官方',
       sum:'Blackwell GPU：2,080 亿晶体管，台积电 4NP，8 个 HBM3E 位，内存带宽 8 TB/s。交换芯片一页的标题是“第四代 NVLink 交换芯片”：台积电 4NP，面积超过 800 平方毫米，72 个端口，全互联双向带宽 7.2 TB/s。幻灯片本身没有印日期。'},
  s71:{t:'Samsung Develops Industry-First 36GB HBM3E 12H DRAM',p:'三星新闻稿',d:'2024-02-27',u:'https://news.samsung.com/global/samsung-develops-industry-first-36gb-hbm3e-12h-dram',k:'官方',
       sum:'三星开发出 12 层 36GB 的 HBM3E，带宽最高 1,280 GB/s，采用先进 TC NCF（热压非导电膜），芯片间隙做到 7 微米。这是开发完成的公告，不涉及客户验证。'},
  s72:{t:'HANMI 获 SK 海力士约 600 亿韩元 TC 键合机订单',p:'韩美半导体官网',d:'2023-10-04',u:'https://www.hanmisemi.com/index.php?module=Board&action=SiteBoardEn&sMode=VIEW_FORM&iBrdNo=5&iBrdContNo=243&sBrdContRe=0&sSearchField=&sSearchValue=&CurrentPage=4',k:'官方',
       sum:'韩美半导体公告从 SK 海力士拿到 596.17 亿韩元的 DUAL TC BONDER GRIFFIN 订单，一个月内累计订单超过 1,000 亿韩元。'},
  s73:{t:'SK hynix Reportedly Places HBM4 TC Bonder Order with ASMPT',p:'TrendForce（转引 The Elec）',d:'2025-12-12',u:'https://www.trendforce.com/news/2025/12/12/news-sk-hynix-reportedly-places-hbm4-tc-bonder-order-with-asmpt-as-hanmi-hanwha-patent-clash-heats-up/',k:'机构',
       sum:'转引 The Elec：ASMPT 在 2024 年 10 月已拿到 SK 海力士数十台用于 12 层 HBM3E 的 TC 键合机订单；2025 年 11 月再获 7 台 HBM4 用设备订单，合同额估计约 300 亿韩元。'},
  s74:{t:'High Bandwidth Memory Explained（Semi 101）',p:'Lam Research 官方博客',d:'2025-09-11',u:'https://newsroom.lamresearch.com/high-bandwidth-memory-explained-semi-101/?blog=true',k:'官方',
       sum:'Lam 写明：Syndion 刻蚀设备用来打 HBM3 及以后各代所需精度的硅通孔，SABRE 3D 沉积设备用铜把通孔填满。文中没有写明客户。'},
  s75:{t:'Camtek Receives Over $105 Million Multi-System Orders',p:'Camtek 新闻稿',d:'2026-06-02',u:'https://www.camtek.com/news-and-events/camtek-receives-over-105-million-multi-system-orders-from-a-tier-1-osat-and-a-leading-hbm-manufacturer/',k:'官方',
       sum:'Camtek 从一家头部 HBM 厂商拿到 5,000 多万美元订单，全部是 Hawk 检测设备，2027 年交付；另有 5,500 万美元来自一家一线封测厂。客户均未具名。'},
  s76:{t:'Nvidia’s next-gen AI GPU revealed: Blackwell B200',p:'Tom’s Hardware',d:'2024-03-18',u:'https://www.tomshardware.com/pc-components/gpus/nvidias-next-gen-ai-gpu-revealed-blackwell-b200-gpu-delivers-up-to-20-petaflops-of-compute-and-massive-improvements-over-hopper-h100',k:'媒体',
       sum:'报道称新的 NVSwitch 芯片有 500 亿晶体管，与 GPU 同用台积电 4NP 工艺。'},
  s77:{t:'Hon Hai 谈 GB200 量产时间表',p:'Taipei Times',d:'2024-10-02',u:'https://www.taipeitimes.com/News/biz/archives/2024/10/02/2003824647',k:'媒体',
       sum:'鸿海发言人巫俊毅称：不算 GPU 和 CPU，新 AI 服务器约 80% 的零部件（如交换机和散热系统）由鸿海供应；11 月起量产搭载 GB200 的服务器或机柜，12 月从台湾、墨西哥和美国的工厂首批出货。'},
  s78:{t:'Production Hurdles for GB200 Spark Rumors of Microsoft Cutting Orders',p:'TrendForce（转引《工商时报》）',d:'2024-12-02',u:'https://www.trendforce.com/news/2024/12/02/news-production-hurdles-for-gb200-spark-rumors-of-microsoft-cutting-orders/',k:'机构',
       sum:'转引《工商时报》：一线供应商安费诺提供的 cartridge 连接器测试良率不理想，与背板连接设计有关，量产可能推迟到 2025 年 3 月。属于媒体转引。'},
  s79:{t:'Vertiv PowerDirect 3000 33kW 规格书',p:'Vertiv 官方规格书',d:'2026-05',u:'https://www.vertiv.com/4acfe7/globalassets/shared/vertiv-powerdirect-3000-33kw-nvidia-gb200-gb300-nvl72_datasheet_global_english.pdf',k:'官方',
       sum:'1U、33kW、50V 直流电源架，支持 GB200 与 GB300 NVL72；Vertiv 称这套 50V 电源系统在英伟达的推荐供应商名单上。日期取自文件修订号。'},
  s80:{t:'Delta Unveils Power and Cooling Solution for NVIDIA MGX at OCP Global Summit 2024',p:'台达新闻稿',d:'2024-10-16',u:'https://www.delta-americas.com/en-us/news/delta-unveils-a-total-cutting-edge-power-and-cooling-solution-tailored-for-the-nvidia-mgx-platform-at-ocp-global-summit-2024',k:'官方',
       sum:'台达展出面向 MGX 平台的 33kW 电源架（效率最高 97.5%）、锂离子电容架，以及 4U 柜内液对液 CDU（最高 135kW）和柜内 115kW 液对气 CDU。'},
  s81:{t:'Delta Presents Solutions for AI Data Center at COMPUTEX 2025',p:'台达新闻稿',d:'2025-05-21',u:'https://www.deltapowersolutions.com/en/mcis/news-2025-delta-presents-comprehensive-solutions-for-ai-data-center-with-cdc-and-hvdc-power-at-computex.php',k:'官方',
       sum:'台达发布 800V 高压直流供电架构方案，并宣布其柜内 CDU 方案取得面向 GB200 NVL72 的新认证。'},
  s82:{t:'LITEON 参展 GTC 2025',p:'光宝新闻稿',d:'2025-03-19',u:'https://www.liteon.com/en/news/press-center/content/liteon-gtc-2025',k:'官方',
       sum:'光宝展出为 GB200 NVL72 与 GB300 NVL72 设计的方案：33kW 锂电池备援单元（BBU）、120kW 柜内 CDU、140kW 液对气 sidecar。'},
  s83:{t:'LITEON Partner with QCT, Showcasing NVIDIA GB300 NVL72 Platform',p:'光宝新闻稿',d:'2025-10-16',u:'https://www.liteon.com/en/news/press-center/content/liteon-ocp-qct-2025',k:'官方',
       sum:'2025 年 OCP 全球峰会上，云达展出的 GB300 NVL72 机柜集成了光宝的 33kW 电源架。'},
  s84:{t:'TrendForce：GB300 与 BBU',p:'TrendForce 新闻稿',d:'2025-03-18',u:'https://www.trendforce.com/presscenter/news/20250318-12522.html',k:'机构',
       sum:'电池备援单元（BBU）不是 GB300 的标配，但预计采用率会上升。文中没有点名供应商。'},
  s85:{t:'TrendForce：Blackwell 新平台二季度起放量',p:'TrendForce 新闻稿',d:'2025-07-24',u:'https://www.trendforce.com/presscenter/news/20250724-12653.html',k:'机构',
       sum:'2025 年二季度起 GB200 机柜和 HGX B200 出货逐步放量；甲骨文在北美扩建数据中心给鸿海带来明显订单增长，Supermicro 和广达也受益。富世达开始出货 GB300 专用快接头，与母公司奇鋐的冷板搭配；双鸿在为进入 GB200 液冷供应链做准备。'},
  s86:{t:'Foxconn to Build Taiwan’s Fastest AI Supercomputer With NVIDIA Blackwell',p:'英伟达官方博客',d:'2024-10-07',u:'https://blogs.nvidia.com/blog/foxconn-taiwan-blackwell/',k:'官方',
       sum:'鸿海高雄超算中心采用 GB200 NVL72 平台，共 64 个机柜、4,608 颗 GPU，预期 AI 算力超过 90 exaflops。'},
  s87:{t:'Wiwynn at OCP Global Summit 2024',p:'纬颖新闻稿',d:'2024-10-14',u:'https://www.wiwynn.com/news/wiwynn-launches-state-of-the-art-ai-data-center-and-cooling-solutions-at-ocp-global-summit-2024',k:'官方',
       sum:'纬颖称其方案是“市场上最早一批基于 GB200 NVL72 平台的方案之一”，并称加强了与纬创的合作。'},
  s88:{t:'Artemis Rack 产品页',p:'英业达产品页',d:'未注明',u:'https://ebg.inventec.com/en/product/Rack/Artemis/Artemis%20Rack',k:'官方',
       sum:'Artemis 机柜基于 GB200 NVL72，36 颗 Grace CPU 配 72 颗 Blackwell GPU；NVLink cable cartridge 和分歧管采用盲插设计。'},
  s89:{t:'Supermicro Ramps Full Production of NVIDIA Blackwell Rack-Scale Solutions with NVIDIA HGX B200',p:'Supermicro 新闻稿',d:'2025-02-05',u:'https://ir.supermicro.com/news/news-details/2025/Supermicro-Ramps-Full-Production-of-NVIDIA-Blackwell-Rack-Scale-Solutions-with-NVIDIA-HGX-B200/default.aspx',k:'官方',
       sum:'Supermicro 宣布 Blackwell 平台的风冷和液冷方案全面量产，标题点名的是 HGX B200。新闻稿另有一节介绍 GB200 NVL72 整柜，但没有对它用“全面量产”的说法。'},
  s90:{t:'CoolIT Announces the CHx1000 Liquid-to-Liquid CDU',p:'CoolIT Systems 新闻稿',d:'2024-11-18',u:'https://www.prweb.com/releases/coolit-announces-the-worlds-highest-density-liquid-to-liquid-coolant-distribution-unit-302308381.html',k:'官方',
       sum:'CoolIT 发布 CHx1000 液对液 CDU，制冷量 1,000kW，单机柜大小，称为英伟达 Blackwell 平台设计。'}
});
(function(){
  const P=(lv,id)=>LEVELS[lv].parts.find(p=>p.id===id);
  const S=(lv,id,name)=>P(lv,id).sup.find(s=>s[0]===name);
  let p;
  /* HBM */
  LEVELS.hbm.stats.push(['8 TB/s','单颗 Blackwell GPU 的内存带宽','s70']);
  p=P('hbm','dram');
  p.facts.push(['英伟达在 Hot Chips 2024 的口径：每颗 Blackwell GPU 有 8 个 HBM3E 位，内存带宽 8 TB/s。','s70'],
    ['三星 2024 年 2 月宣布开发出 12 层 36GB 的 HBM3E，带宽最高 1,280 GB/s。','s71']);
  S('hbm','dram','三星电子')[4].unshift('s71');
  p=P('hbm','tsv');
  p.facts[3]=['Lam 写明 Syndion 刻蚀设备用来打 HBM3 及以后各代的硅通孔，SABRE 3D 用铜把通孔填满。','s74'];
  p.facts.push(['韩美半导体 2023 年 10 月公告从 SK 海力士拿到 596 亿韩元的 TC 键合机订单，一个月内累计超过 1,000 亿韩元。','s72'],
    ['据 The Elec，ASMPT 在 2024 年 10 月拿到 SK 海力士数十台 12 层 HBM3E 用 TC 键合机订单。','s73'],
    ['Camtek 2026 年 6 月披露从一家头部 HBM 厂商拿到 5,000 多万美元的 Hawk 检测设备订单，客户未具名。','s75']);
  S('hbm','tsv','韩美半导体 Hanmi')[2]='TC 键合机；公告过 SK 海力士订单'; S('hbm','tsv','韩美半导体 Hanmi')[4].push('s72');
  S('hbm','tsv','Lam Research')[2]='Syndion 打硅通孔、SABRE 3D 铜填充；未写明客户'; S('hbm','tsv','Lam Research')[4].unshift('s74');
  p.sup.push(['ASMPT','新加坡 / 香港','TC 键合机，据报道获 SK 海力士订单','C',['s73']],
    ['Camtek','以色列','堆叠检测设备；客户未具名','A',['s75']]);
  p.rep=['s72','s45','s73','s74','s49','s75'];
  p.take='韩美对 SK 海力士的订单有公司公告，是这一层里唯一能把设备对到具体内存厂的官方出处。ASMPT 进入同一家客户只有媒体转述。其余设备商的官方材料说明的是谁在做这类设备，没有写明卖给谁。';
  p=P('hbm','muf');
  p.facts.push(['三星走的是另一条路线：12 层 HBM3E 用先进 TC NCF，芯片间隙做到 7 微米。','s71']);
  p.sup.push(['三星电子','韩国','TC NCF 路线的使用方','A',['s71']]);
  p.rep.push('s71');
  p.take='填充有两条路线：SK 海力士先叠好再灌液态材料（MR-MUF），三星每层垫一张膜再热压（TC NCF）。两条路线的上游材料都在日本，这是韩国媒体自己也在讲的一处依赖。';
  /* 整柜 */
  p=P('rack','switch');
  p.facts.push(['英伟达在 Hot Chips 2024 的 Blackwell 演讲里给出“第四代 NVLink 交换芯片”的规格：台积电 4NP，面积超过 800 平方毫米，72 个端口，全互联双向带宽 7.2 TB/s。','s70'],
    ['Tom’s Hardware 报道这颗交换芯片有 500 亿晶体管。','s76'],
    ['鸿海发言人称，不算 GPU 和 CPU，新 AI 服务器约 80% 的零部件由鸿海供应，包括交换机和散热系统。','s77']);
  S('rack','switch','英伟达 / 台积电')[2]='交换芯片设计与代工（4NP）'; S('rack','switch','英伟达 / 台积电')[3]='A'; S('rack','switch','英伟达 / 台积电')[4]=['s70'];
  p.sup.push(['鸿海 Foxconn','台湾','自称供应交换机在内约 80% 零部件','C',['s77']]);
  p.rep=['s70','s2','s53','s22','s23'];
  p.take='交换芯片本身的规格和代工厂有英伟达自己的幻灯片可查。交换托盘的 PCB 供应商仍然只有自媒体口径，组装方只有鸿海发言人对媒体的说法，引用时要留意。';
  p=P('rack','cartridge');
  p.facts.push(['《工商时报》2024 年 12 月报道，安费诺的 cartridge 连接器测试良率不理想，与背板连接设计有关。','s78'],
    ['英业达的 Artemis 机柜在 NVLink cartridge 和分歧管上用盲插设计。','s88']);
  p.rep.push('s53','s78');
  p=P('rack','power');
  p.facts.push(['Vertiv 的 33kW、50V 电源架支持 GB200 与 GB300 NVL72，Vertiv 称其在英伟达的推荐供应商名单上。','s79'],
    ['台达在 2024 年 OCP 峰会展出的 33kW 电源架效率最高 97.5%。','s80'],
    ['光宝在 GTC 2025 展出 33kW 锂电池备援单元；云达的 GB300 NVL72 机柜用了光宝的 33kW 电源架。',['s82','s83']],
    ['TrendForce：电池备援单元不是 GB300 的标配，但预计采用率会上升。','s84']);
  S('rack','power','Vertiv')[2]='33kW 电源架，自称在英伟达推荐名单；随 HVDC 进入 Power Rack'; S('rack','power','Vertiv')[3]='A'; S('rack','power','Vertiv')[4].push('s79');
  S('rack','power','台达电 Delta')[4].push('s80','s81');
  S('rack','power','光宝 Lite-On')[4].push('s82','s83');
  p=P('rack','cdu');
  p.facts.push(['台达在 2024 年 OCP 峰会展出 4U 柜内液对液 CDU（最高 135kW）和 115kW 液对气 CDU；2025 年 5 月宣布柜内 CDU 取得面向 GB200 NVL72 的认证。',['s80','s81']],
    ['光宝在 GTC 2025 展出 120kW 柜内 CDU 和 140kW 液对气 sidecar。','s82'],
    ['CoolIT 2024 年 11 月发布制冷量 1,000kW 的 CHx1000 液对液 CDU，称为 Blackwell 平台设计。','s90']);
  S('rack','cdu','台达电 Delta')[2]='sidecar CDU 龙头；柜内 CDU 获 GB200 NVL72 认证'; S('rack','cdu','台达电 Delta')[3]='A'; S('rack','cdu','台达电 Delta')[4].push('s80','s81');
  S('rack','cdu','光宝 Lite-On')[4].push('s82'); S('rack','cdu','CoolIT Systems')[4].push('s90');
  p=P('rack','manifold');
  p.facts.push(['TrendForce 2025 年 7 月：富世达开始出货 GB300 专用快接头，与母公司奇鋐的冷板搭配。','s85']);
  S('rack','manifold','富世达 Fositek')[2]='快接头，2025 年已出货 GB300 专用型号'; S('rack','manifold','富世达 Fositek')[4].push('s85');
  p=P('rack','frame');
  p.facts.push(['鸿海发言人 2024 年 10 月称，11 月起量产搭载 GB200 的服务器或机柜，12 月从台湾、墨西哥和美国首批出货。','s77'],
    ['鸿海高雄超算中心用 GB200 NVL72，共 64 个机柜、4,608 颗 GPU。','s86'],
    ['TrendForce：2025 年二季度起 GB200 机柜出货逐步放量，甲骨文扩建带动鸿海订单，Supermicro 和广达也受益。','s85'],
    ['Supermicro 2025 年 2 月宣布 Blackwell 方案全面量产，标题点名的是 HGX B200，不是 GB200 NVL72。','s89']);
  S('rack','frame','鸿海 Foxconn')[4].push('s77','s86');
  S('rack','frame','Supermicro')[4].push('s89');
  S('rack','frame','纬颖 Wiwynn')[2]='自称最早一批 GB200 NVL72 方案之一'; S('rack','frame','纬颖 Wiwynn')[4].push('s87');
  S('rack','frame','英业达 Inventec')[4].push('s88');
  S('rack','frame','广达 / 云达 QCT')[4].push('s85');
  /* 封装层 HBM 卡片同步 */
  p=P('pkg','hbm');
  p.facts.push(['英伟达在 Hot Chips 2024 的口径：每颗 GPU 有 8 个 HBM3E 位，内存带宽 8 TB/s。','s70'],
    ['美光称其 8 层 24GB 的 HBM3E 可用于 HGX B200 与 GB200 NVL72。','s43']);
  S('pkg','hbm','美光 Micron')[2]='8 层 24GB，自称可用于 GB200 NVL72'; S('pkg','hbm','美光 Micron')[3]='A'; S('pkg','hbm','美光 Micron')[4]=['s43','s44'];
})();

/* 支线：NVLink 交换托盘内部（从整机柜拆出） */
LEVELS.sw={
  parent:'rack',
  name:'交换托盘', en:'NVLink Switch Tray · 1U', scale:'示意模型，未按真实尺寸',
  intro:'抽出一个交换托盘。里面是两颗 NVLink 交换芯片，后面一排连接器接到机柜背部的铜缆。公开资料对这个托盘内部的披露比计算托盘少得多，下面只写查得到出处的部分。',
  stats:[['2','每托盘的交换芯片数','s1'],['72','每颗芯片的 NVLink 端口数','s1'],['>800 mm²','交换芯片面积','s70'],['4NP','交换芯片工艺','s70']],
  parts:[
    {id:'asic',name:'NVLink 交换芯片',en:'NVLink Switch ASIC',qty:'2 颗',blurb:'托盘的核心。每颗芯片有 72 个端口，两颗一起把柜内 72 颗 GPU 的连接汇到一处。',
      facts:[['每个托盘有 2 颗 NVLink 交换芯片，每颗 72 个 NVLink 端口。','s1'],
        ['英伟达在 Hot Chips 2024 给出的规格：台积电 4NP，面积超过 800 平方毫米，全互联双向带宽 7.2 TB/s。','s70'],
        ['Tom’s Hardware 报道这颗芯片有 500 亿晶体管。','s76'],
        ['GB300 NVL72 沿用每托盘 2 颗交换芯片的配置。','s52']],
      chain:[['上游','台积电 4NP 晶圆、先进封装、载板'],['中游','芯片封测'],['下游','贴装到交换托盘主板']],
      sup:[['英伟达','美国','芯片设计','A',['s70']],['台积电 TSMC','台湾','4NP 代工','A',['s70']]],
      rep:['s70','s1','s76'],take:'面积超过 800 平方毫米，已经接近单次曝光能做的上限，这颗交换芯片本身就是一颗大芯片。它的封装和载板由谁做，没有查到公开出处。'},
    {id:'pcb',name:'高多层主板',en:'High-Layer-Count PCB',qty:'1 块',blurb:'承载交换芯片的电路板，高速信号要在板内走很长的距离。',
      facts:[],chain:[['上游','高速覆铜板、铜箔、玻纤布'],['中游','高多层板压合与背钻'],['下游','贴片与托盘组装']],
      sup:[['沪电股份','中国大陆','22 层高多层板','C',['s23']],['TTM','美国','22 层高多层板','C',['s23']]],
      rep:['s23'],take:'层数和供应商目前只有自媒体口径，本站没有找到官方或券商的直接确认，所以事实一栏留空，供应商只标 C。'},
    {id:'backconn',name:'后部背板连接器',en:'Backplane Connectors',qty:'阵列',blurb:'托盘插进机柜时，这排连接器盲插到背部的铜缆 cartridge 上。',
      facts:[['英伟达的口径：整柜 4 组 NVLink cartridge，铜缆 5,000 多根。','s53'],
        ['《工商时报》2024 年 12 月报道，安费诺的 cartridge 连接器测试良率不理想，与背板连接设计有关。','s78']],
      chain:[['上游','铜合金端子、高速线材'],['中游','连接器与线缆组件'],['下游','与计算托盘经背部铜缆互联']],
      sup:[['安费诺 Amphenol','美国','背板连接器与线缆 cartridge','A',['s3','s19','s78']]],
      rep:['s53','s78','s19'],take:'柜内不用光模块的代价，是把难度压到了这排连接器上。2024 年底的量产延迟传闻就出在这里。'},
    {id:'flyover',name:'板内跨接线缆',en:'Flyover Cables',qty:'多组',blurb:'从芯片旁边直接拉到后部连接器的细线缆，让高速信号少走电路板。',
      facts:[],chain:[['上游','极细同轴线材'],['中游','线缆组件与近芯片连接器'],['下游','托盘组装']],sup:[],rep:[],
      take:'这部分的具体用量和供应商，本站还没有查到能逐条核实的公开出处。'},
    {id:'coldloop',name:'液冷管路与快接头',en:'Cold Plate Loop',qty:'1 套',blurb:'交换芯片也走液冷。冷板压在两颗芯片上，经快接头接入机柜分歧管。',
      facts:[['英伟达贡献给 OCP 的设计里包括交换托盘的液冷设计。','s53'],
        ['GB200 项目的快接头供应商为 CPC、Parker Hannifin、Danfoss、Staubli。','s14']],
      chain:[['上游','铜材、密封件'],['中游','冷板与管路加工'],['下游','接入机柜分歧管']],
      sup:[['CPC','美国','快接头','B',['s14']],['Parker Hannifin','美国','快接头','B',['s14']],['Danfoss','丹麦','快接头','B',['s14']],['Staubli','瑞士','快接头','B',['s14']]],
      rep:['s53','s14'],take:'快接头名单是整柜项目的口径，没有单列交换托盘。交换托盘冷板由谁做，没有查到公开出处。'},
    {id:'psu',name:'供电与母排夹',en:'Busbar Clip & Power',qty:'1 套',blurb:'从机柜背部母排取电，再降压给交换芯片。',
      facts:[['电源架输出 50 到 51V 直流，经母排分配到各托盘。','s1']],
      chain:[['上游','铜排、功率器件'],['中游','母排夹与板上电源'],['下游','托盘组装']],sup:[],rep:['s1'],
      take:'托盘内供电芯片的供应商没有查到公开出处。'},
    {id:'chassis',name:'机箱与组装',en:'Chassis & Assembly',qty:'1 套',blurb:'1U 的钣金机箱，以及把上面所有东西装到一起的那道工序。',
      facts:[['鸿海发言人称，不算 GPU 和 CPU，新 AI 服务器约 80% 的零部件由鸿海供应，包括交换机和散热系统。','s77']],
      chain:[['上游','钣金、滑轨'],['中游','托盘组装与测试'],['下游','整柜集成']],
      sup:[['鸿海 Foxconn','台湾','自称供应交换机在内约 80% 零部件','C',['s77']]],
      rep:['s77'],take:'交换托盘由谁组装，目前只有鸿海发言人对媒体的说法，没有英伟达方面的确认。'}
  ]};
ORDER.push('sw');
LEVELS.rack.parts.find(p=>p.id==='switch').drill='sw';

/* 支线：CDU 内部（从整机柜拆出） */
LEVELS.cdu={
  parent:'rack',
  name:'冷却液分配单元', en:'CDU · 液对液', scale:'示意模型，未按真实尺寸；以 in-row 液对液机型为原型',
  intro:'打开一台 CDU。它做的事很朴素：用泵把冷却液推进机柜，再经一块换热器把热量交给机房的水。各家整机的公开信息不少，但里面的泵、换热器、阀门由谁供货，公开出处很少，下面如实留空。',
  stats:[['130–140 kW','GB200/GB300 NVL72 单柜 TDP','s14'],['33%','2025 年 AI 数据中心液冷渗透率','s13'],['2.3 MW','Vertiv 获认证的 CoolChip CDU 容量','s60'],['1,000 kW','CoolIT CHx1000 的制冷量','s90']],
  parts:[
    {id:'cabinet',name:'整机与柜体',en:'CDU System',qty:'1 台',blurb:'整台设备。厂商卖的是这一整柜，里面的部件多数外购。',
      facts:[['in-row CDU 主要由 Vertiv 和 BOYD 供应，sidecar 由台达领先。','s14'],
        ['Vertiv 的 2.3MW CoolChip CDU 在 2026 年 9 月通过 NVIDIA DSX Ready 认证，Vertiv 称是首台。','s60'],
        ['台达 2025 年 5 月宣布柜内 CDU 取得面向 GB200 NVL72 的认证；此前展出过 4U 柜内液对液 CDU（最高 135kW）。',['s81','s80']],
        ['CoolIT 的 CHx1000 液对液 CDU 制冷量 1,000kW，单机柜大小，称为 Blackwell 平台设计。','s90'],
        ['光宝在 GTC 2025 展出 120kW 柜内 CDU 和 140kW 液对气 sidecar。','s82'],
        ['施耐德电气 2024 年 10 月以 8.5 亿美元收购 Motivair 75% 股权，后者产品包括 CDU。','s61']],
      chain:[['上游','水泵、换热器、阀门、传感器、钣金'],['中游','CDU 整机设计与组装'],['下游','机房二次侧回路，接机柜分歧管']],
      sup:[['Vertiv','美国','in-row CDU；2.3MW 机型获 DSX Ready 认证','A',['s60','s14','s53']],
        ['台达电 Delta','台湾','sidecar 领先；柜内 CDU 获 GB200 NVL72 认证','A',['s81','s80','s14']],
        ['BOYD','美国','in-row CDU','B',['s14']],
        ['CoolIT Systems','加拿大','CHx1000 液对液与 AHx 液对气 CDU','A',['s90','s40']],
        ['光宝 Lite-On','台湾','柜内 CDU 与 sidecar','A',['s82','s57']],
        ['Motivair（施耐德电气）','美国 / 法国','CDU、后门换热器、冷板','A',['s61']]],
      rep:['s14','s60','s81','s90','s61'],
      take:'整机这一层的名单已经比较清楚，而且在变长：电源厂（台达、光宝）和配电厂（施耐德、Vertiv）都从自己的位置切了进来。各家“认证”的说法不一样，有的是英伟达的认证项目，有的是厂商自述，要分开看。'},
    {id:'pump',name:'冗余水泵',en:'Redundant Pumps',qty:'2 台',blurb:'CDU 里唯一一直在转的东西。两台互为备份，一台坏了另一台顶上。',
      facts:[],chain:[['上游','电机、变频器、机械密封'],['中游','离心泵整机'],['下游','CDU 组装']],sup:[],rep:[],
      take:'水泵的具名供应商，本站还没有查到能逐条核实的公开出处。'},
    {id:'hx',name:'板式换热器',en:'Plate Heat Exchanger',qty:'1 台',blurb:'两路水隔着薄金属板擦肩而过，热量从机柜一侧传到机房一侧，水本身不混。',
      facts:[],chain:[['上游','不锈钢板材、钎焊材料'],['中游','板式换热器'],['下游','CDU 组装']],sup:[],rep:[],
      take:'换热器的具名供应商，本站还没有查到能逐条核实的公开出处。'},
    {id:'pipe2',name:'二次侧管路',en:'Secondary Loop',qty:'供回各 1',blurb:'接机柜的一侧。冷却液从这里出去，经分歧管进每个托盘的冷板，再带着热量回来。',
      facts:[['冷却液经分歧管在机柜内上下流动，再进入 CPU 和 GPU 上的冷板。','s1'],
        ['GB200 项目的快接头供应商为 CPC、Parker Hannifin、Danfoss、Staubli。','s14'],
        ['富世达 2025 年开始出货 GB300 专用快接头，与母公司奇鋐的冷板搭配。','s85']],
      chain:[['上游','不锈钢管、软管、快接头'],['中游','管路预制'],['下游','机柜分歧管']],
      sup:[['CPC','美国','快接头','B',['s14']],['Parker Hannifin','美国','快接头','B',['s14']],['Danfoss','丹麦','快接头','B',['s14']],['Staubli','瑞士','快接头','B',['s14']],['富世达 Fositek','台湾','GB300 专用快接头','B',['s85']]],
      rep:['s14','s85'],take:'二次侧能查到名字的主要是快接头，这也是整条液冷回路里认证最严的小零件。'},
    {id:'pipe1',name:'一次侧管路',en:'Primary Loop',qty:'供回各 1',blurb:'接机房的一侧，连到楼宇的冷却水系统。',
      facts:[],
      chain:[['上游','管材、阀门'],['中游','机房水系统施工'],['下游','冷水机组或冷却塔']],sup:[],rep:[],
      take:'这一侧属于机房基建，供应商因项目而异，不在本站的拆解范围内。'},
    {id:'tank',name:'膨胀罐与补液',en:'Expansion Tank',qty:'1 套',blurb:'冷却液受热会胀，这个罐子给它留出余地，也负责补液。',
      facts:[],chain:[['上游','压力容器、冷却液'],['中游','罐体与补液泵'],['下游','CDU 组装']],sup:[],rep:[],take:'没有查到具名的公开出处。'},
    {id:'filter',name:'过滤器',en:'Filter',qty:'1 套',blurb:'冷板里的流道很细，冷却液里的杂质要先在这里拦下来。',
      facts:[],chain:[['上游','滤芯'],['中游','过滤器总成'],['下游','CDU 组装']],sup:[],rep:[],take:'没有查到具名的公开出处。'},
    {id:'valve',name:'比例阀与传感器',en:'Valves & Sensors',qty:'多个',blurb:'量温度、压力、流量，再用阀门把流量调到刚好够用。',
      facts:[],chain:[['上游','执行器、传感元件'],['中游','阀门与传感器'],['下游','CDU 控制回路']],sup:[],rep:[],take:'没有查到具名的公开出处。'},
    {id:'ctrl',name:'控制器',en:'Controller',qty:'1 套',blurb:'CDU 的大脑，盯着漏液、温度和泵的状态，出了问题先切换再报警。',
      facts:[],chain:[['上游','工控板、触摸屏'],['中游','控制软件与柜级管理'],['下游','接入机房监控']],sup:[],rep:[],take:'控制部分多为整机厂自研，没有查到具名的外部供应商。'}
  ]};
ORDER.push('cdu');
LEVELS.rack.parts.find(p=>p.id==='cdu').drill='cdu';

/* 支线：33kW 电源架内部（从整机柜拆出） */
LEVELS.psu={
  parent:'rack',
  name:'电源架', en:'Power Shelf · 33kW · 1RU', scale:'示意模型，未按真实尺寸；模块内部结构为通用拓扑示意',
  intro:'抽出一个电源架。6 个电源模块并排插在 1U 高的架子里，把交流电整成约 50V 直流送上母排。模块里面的电路画的是这类电源的通用结构，不代表某一家的实际设计。',
  stats:[['33 kW','单架功率','s1'],['6 × 5.5 kW','每架电源模块','s1'],['97.5%','台达展品的最高效率','s80'],['8','每柜电源架数','s1']],
  parts:[
    {id:'module',name:'电源模块',en:'5.5kW PSU',qty:'6 个',blurb:'可以热插拔的抽屉。坏一个抽出来换，其余照常供电。',
      facts:[['8 个电源架，每架 6 个 5.5kW 电源模块，单架 33kW，N+N 冗余。','s1'],
        ['台达 2024 年 6 月展出面向 Blackwell 平台的 19 英寸 1RU 33kW 电源架，内含 6 个 5.5kW 模块。','s54'],
        ['台达在 2024 年 OCP 峰会展出的 33kW 电源架效率最高 97.5%。','s80'],
        ['GB300 NVL72 沿用 8 个 33kW 电源架、每架 6 个 5.5kW 模块的配置。','s52'],
        ['单柜 AC-DC 电源价值量：GB200 约 4.5 万到 5 万美元，GB300 约 8 万到 8.5 万美元。','s25']],
      chain:[['上游','功率器件、磁性元件、电容、风扇、控制芯片'],['中游','电源模块设计与制造'],['下游','装入电源架，再进整柜']],
      sup:[['台达电 Delta','台湾','33kW 电源架；份额约 60% 到 65%','A',['s54','s80','s25']],
        ['光宝 Lite-On','台湾','33kW 电源架，云达 GB300 机柜采用','A',['s83','s57','s25']],
        ['Flex','美国','GB200 电源架（33kW）','A',['s58','s25']],
        ['Vertiv','美国','PowerDirect 3000，自称在英伟达推荐名单','A',['s79']],
        ['麦格米特','中国大陆','已进入英伟达供应链','B',['s27']]],
      rep:['s25','s54','s80','s79','s58'],
      take:'同样是 33kW、1U、6 个模块，至少四家各自发布了产品，规格是英伟达定的，厂商比的是效率和交付。份额数字来自券商，官方材料只能证明谁有产品。'},
    {id:'pfc',name:'功率因数校正级',en:'PFC Stage',qty:'每模块 1 组',blurb:'交流电进来的第一站，把电流波形整得和电压同步，同时升到几百伏直流。',
      facts:[['英伟达为下一代 800V 架构点名的功率芯片伙伴有 10 家：ADI、英飞凌、英诺赛科、MPS、纳微、安森美、瑞萨、罗姆、意法、德州仪器。','s56']],
      chain:[['上游','碳化硅、氮化镓功率器件，电感磁芯'],['中游','PFC 电路'],['下游','后级隔离变换']],sup:[],rep:['s56'],
      take:'上面这份名单是为 2027 年的 800V 架构公布的，不是这一代 33kW 电源架的用料清单。这一代模块里用了谁家的功率器件，本站还没有查到能逐条核实的公开出处。'},
    {id:'llc',name:'隔离变换级',en:'LLC Converter',qty:'每模块 1 组',blurb:'用高频变压器把几百伏降到约 50V，同时把输入和输出在电气上隔开。',
      facts:[['电源架输出 50 到 51V 直流，经母排分配到各托盘。','s1']],
      chain:[['上游','高频变压器、同步整流器件'],['中游','谐振变换电路'],['下游','输出铜排']],sup:[],rep:['s1'],
      take:'磁性元件和整流器件的具名供应商，没有查到公开出处。'},
    {id:'caps',name:'母线电容',en:'Bulk Capacitors',qty:'每模块 1 组',blurb:'模块里的小水库，交流电过零的瞬间靠它撑住输出。',
      facts:[['台达另外做了独立的电力电容架，内置锂离子电容，可支撑 20kW 负载 15 秒。','s55'],
        ['TrendForce：电池备援单元不是 GB300 的标配，但预计采用率会上升。','s84'],
        ['光宝在 GTC 2025 展出 33kW 锂电池备援单元。','s82']],
      chain:[['上游','铝箔、电解液'],['中游','电解电容、锂离子电容'],['下游','电源模块与电容架']],
      sup:[['台达电 Delta','台湾','电力电容架（锂离子电容）','A',['s55','s80']],['光宝 Lite-On','台湾','33kW 电池备援单元','A',['s82']],['Flex','美国','电池备援单元','A',['s58']]],
      rep:['s55','s84','s82'],
      take:'AI 负载的功率跳变很大，模块里的电容不够用，于是机柜里多出了专门的电容架和电池架。这是这一代新长出来的环节。模块内电解电容本身的供应商没有查到公开出处。'},
    {id:'fan',name:'模块风扇',en:'Fans',qty:'每模块 1 到 2 个',blurb:'电源架仍然是风冷，每个模块自带风扇。',
      facts:[['整柜的液冷只覆盖 CPU 和 GPU，网络和存储部分仍由风扇散热。','s1']],
      chain:[['上游','电机、轴承、扇叶'],['中游','散热风扇'],['下游','电源模块']],sup:[],rep:['s1'],
      take:'风扇的具名供应商没有查到公开出处。'},
    {id:'busclip',name:'母排夹与输出铜排',en:'Busbar Clip',qty:'1 套',blurb:'电源架尾部夹住机柜母排的那一段，几百安的电流从这里出去。',
      facts:[['Computex 2025 英伟达 MGX 展台列出的 1400A 母排供应商有 7 家：安费诺、贸联、台达、鸿海、Interplex、领裕、TE。','s36'],
        ['威图的 MGX 架构机柜集成了 1,400A 母排。','s39']],
      chain:[['上游','铜材、镀层'],['中游','母排与连接器'],['下游','机柜配电']],
      sup:[['贸联 BizLink','台湾','1400A 机柜母排','B',['s36']],['Interplex','新加坡','1400A 机柜母排','B',['s36']],['安费诺 Amphenol','美国','1400A 机柜母排','B',['s36']],['威图 Rittal','德国','机柜集成 1,400A 母排','A',['s39']]],
      rep:['s36','s39'],take:'名单来自券商对展台的整理，说明的是谁有资格供货。'},
    {id:'ctrl',name:'架级控制板',en:'Shelf Controller',qty:'1 块',blurb:'管 6 个模块怎么分担负载，并把状态报给机柜管理系统。',
      facts:[],chain:[['上游','控制芯片、通信接口'],['中游','控制板'],['下游','机柜管理']],sup:[],rep:[],take:'没有查到具名的公开出处。'},
    {id:'shell',name:'架体',en:'Shelf Chassis',qty:'1 个',blurb:'19 英寸宽、1U 高的钣金外壳。',
      facts:[['台达的 33kW 电源架为 19 英寸、1RU 规格。','s54']],
      chain:[['上游','钣金'],['中游','架体加工'],['下游','装入机柜']],sup:[],rep:['s54'],take:'架体通常由电源厂自己配套，没有查到单独的供应商信息。'}
  ]};
ORDER.push('psu');
LEVELS.rack.parts.find(p=>p.id==='power').drill='psu';

/* 第五轮：大事记。逐条回看原文；财报评论原文未印发布日，只标到月份 */
Object.assign(SRC,{
  s91:{t:'NVIDIA Blackwell Platform Arrives to Power a New Era of Computing',p:'英伟达新闻稿',d:'2024-03-18',u:'https://nvidianews.nvidia.com/news/nvidia-blackwell-platform-arrives-to-power-a-new-era-of-computing',k:'官方',
       sum:'英伟达发布 Blackwell 平台，称成本和能耗最多降到上一代的二十五分之一；正文里这个数字对应的是 GB200 NVL72 整柜。'},
  s92:{t:'TrendForce：Blackwell 带动 CoWoS 产能',p:'TrendForce 新闻稿',d:'2024-05-30',u:'https://www.trendforce.com/presscenter/news/20240530-12154.html',k:'机构',
       sum:'B100 这类 Blackwell 芯片的裸片面积是 H100 的两倍；台积电 CoWoS 总产能预计 2024 年增长 150%，2025 年再增 70% 以上。均为预测。'},
  s93:{t:'NVIDIA COMPUTEX 2024：MGX 支持 Blackwell',p:'英伟达新闻稿',d:'2024-06-02',u:'https://nvidianews.nvidia.com/news/computer-industry-ai-factories-data-centers',k:'官方',
       sum:'MGX 模块化参考设计开始支持 Blackwell 产品，包括新的 GB200 NVL2 平台。'},
  s94:{t:'TrendForce：2025 年英伟达在 HBM 采购中的占比',p:'TrendForce 新闻稿',d:'2024-08-08',u:'https://www.trendforce.com/presscenter/news/20240808-12248.html',k:'机构',
       sum:'随着 Blackwell 平台全面采用 HBM3E，预计 2025 年英伟达在 HBM 市场的采购占比超过 70%；12 层产品在 HBM3E 中的比例升到 40%。均为预测。'},
  s95:{t:'NVIDIA 2025 财年第二季度 CFO 评论',p:'英伟达财报文件',d:'2024-08',u:'https://s201.q4cdn.com/141608511/files/doc_financials/2025/Q225/Q2FY25-CFO-Commentary.pdf',k:'官方',
       sum:'当季已向客户送出 Blackwell 样品；为提高良率修改了 Blackwell GPU 的光罩；量产爬坡定在第四财季开始，延续到 2026 财年。'},
  s96:{t:'TSMC and Amkor 签署亚利桑那先进封装合作备忘录',p:'台积电新闻稿',d:'2024-10-04',u:'https://pr.tsmc.com/english/news/3174',k:'官方',
       sum:'台积电与 Amkor 签署备忘录，把先进封装和测试能力带到亚利桑那，Amkor 计划在 Peoria 设厂。具体封装技术由双方再定，文中举例提到 InFO 和 CoWoS。'},
  s97:{t:'TSMC 2024 年第三季度业绩说明会实录',p:'台积电投资人关系',d:'2024-10-17',u:'https://investor.tsmc.com/english/encrypt/files/encrypt_file/reports/2024-10/b474da862d1c24b1aa0c635a9f771261d93d3154/TSMC%203Q24%20Transcript.pdf',k:'官方',
       sum:'魏哲家称 CoWoS 产能今年是去年的两倍多，明年大概还要再翻一倍，但仍然不够；客户需求远超供给能力。'},
  s98:{t:'TrendForce：Blackwell Ultra 更名为 B300 系列',p:'TrendForce 新闻稿',d:'2024-10-22',u:'https://www.trendforce.com/presscenter/news/20241022-12335.html',k:'机构',
       sum:'英伟达把 Blackwell Ultra 产品统一改名为 B300 系列，GB200 Ultra 改称 GB300；B300 与 GB300 采用 CoWoS-L。这是 TrendForce 的报道，不是英伟达公告。'},
  s99:{t:'NVIDIA 2025 财年第三季度 CFO 评论',p:'英伟达财报文件',d:'2024-11',u:'https://s201.q4cdn.com/141608511/files/doc_financials/2025/Q325/Q3FY25-CFO-Commentary.pdf',k:'官方',
       sum:'Blackwell 光罩修改完成，良率改善；量产出货定在 2025 财年第四季度开始；预计 2026 财年有数个季度需求超过供给。'},
  s100:{t:'NVIDIA 2025 财年第四季度 CFO 评论',p:'英伟达财报文件',d:'2025-02',u:'https://s201.q4cdn.com/141608511/files/doc_financials/2025/Q425/Q4FY25-CFO-Commentary.pdf',k:'官方',
       sum:'第四财季 Blackwell 架构收入 110 亿美元，英伟达称是公司历史上最快的产品爬坡。'},
  s101:{t:'NVIDIA Blackwell Ultra AI Factory Platform',p:'英伟达新闻稿',d:'2025-03-18',u:'https://nvidianews.nvidia.com/news/nvidia-blackwell-ultra-ai-factory-platform-paves-way-for-age-of-ai-reasoning',k:'官方',
       sum:'发布 Blackwell Ultra，包括 GB300 NVL72 和 HGX B300 NVL16；称 GB300 NVL72 的 AI 性能比 GB200 NVL72 高 1.5 倍；合作伙伴的产品预计 2025 年下半年起供货。'},
  s102:{t:'NVIDIA to Manufacture American-Made AI Supercomputers in US',p:'英伟达官方博客',d:'2025-04-14',u:'https://blogs.nvidia.com/blog/nvidia-manufacture-american-made-ai-supercomputers-us/',k:'官方',
       sum:'Blackwell 芯片已在台积电亚利桑那凤凰城工厂开始生产；与 Amkor、矽品在亚利桑那合作封装测试；与鸿海在休斯敦、与纬创在达拉斯建整机厂，两座厂预计 12 到 15 个月内进入量产。'},
  s103:{t:'TSMC 2025 年第一季度业绩说明会实录',p:'台积电投资人关系',d:'2025-04-17',u:'https://investor.tsmc.com/english/encrypt/files/encrypt_file/reports/2025-04/7630274eecc1197a4e3ea6a415f44a47204fe10a/TSMC%201Q25%20Transcript.pdf',k:'官方',
       sum:'魏哲家称正努力在 2025 年把 CoWoS 产能翻倍；计划在亚利桑那新建两座先进封装厂和一个研发中心。'},
  s104:{t:'CoreWeave Becomes First Cloud Provider to Deploy NVIDIA GB300 NVL72',p:'CoreWeave 新闻稿',d:'2025-07-03',u:'https://www.coreweave.com/news/coreweave-becomes-first-cloud-provider-to-deploy-nvidia-gb300-nvl72-platform',k:'官方',
       sum:'CoreWeave 称是第一家为客户部署 GB300 NVL72 的 AI 云厂商，首批部署与戴尔、Switch、Vertiv 合作完成。'},
  s105:{t:'Gearing Up for the Gigawatt Data Center Age',p:'英伟达官方博客',d:'2025-08-21',u:'https://blogs.nvidia.com/blog/networking-matters-more-than-ever/',k:'官方',
       sum:'单套 GB300 NVL72 的 GPU 互联带宽为 130 TB/s；NVLink spine 由 5,000 多根同轴线缆组成（文中没有指明机型）。'},
  s106:{t:'NVIDIA Announces Financial Results for Second Quarter Fiscal 2026',p:'英伟达新闻稿',d:'2025-08-27',u:'https://nvidianews.nvidia.com/news/nvidia-announces-financial-results-for-second-quarter-fiscal-2026',k:'官方',
       sum:'Blackwell 数据中心收入环比增长 17%；黄仁勋称 Blackwell Ultra 的生产正在全速爬坡。'},
  s107:{t:'Supermicro Begins Volume Shipments of NVIDIA Blackwell Ultra Systems',p:'Supermicro 新闻稿',d:'2025-09-11',u:'https://ir.supermicro.com/news/news-details/2025/Supermicro-Begins-Volume-Shipments-of-NVIDIA-Blackwell-Ultra-Systems-and-Rack-Plug-and-Play-Data-Center-Scale-Solutions/default.aspx',k:'官方',
       sum:'Supermicro 开始向全球客户批量交付 HGX B300 系统和 GB300 NVL72 机柜。'},
  s108:{t:'Foxconn at OCP Global Summit 2025',p:'鸿海新闻稿',d:'2025-10-14',u:'https://www.foxconn.com/en-us/press-center/press-releases/latest-news/1848',k:'官方',
       sum:'鸿海与英伟达合作落地 800V 直流供电架构，首先用在高雄 K-1 数据中心项目；鸿佰展出集成 in-row CDU 的 GB300 NVL72 平台。'},
  s109:{t:'First NVIDIA Blackwell Wafer Produced in the US',p:'英伟达官方博客',d:'2025-10-17',u:'https://blogs.nvidia.com/blog/tsmc-blackwell-manufacturing/',k:'官方',
       sum:'第一片在美国本土生产的 Blackwell 晶圆在台积电凤凰城工厂下线，英伟达称这代表 Blackwell 已进入量产。'},
  s110:{t:'Samsung Electronics Announces Third Quarter 2025 Results',p:'三星新闻稿',d:'2025-10-30',u:'https://news.samsung.com/global/samsung-electronics-announces-third-quarter-2025-results',k:'官方',
       sum:'三星称 HBM3E 已量产并销售给所有相关客户，HBM4 样品同时在送给主要客户。文中没有点名客户。'},
  s111:{t:'TrendForce：2026 年 HBM 用量',p:'TrendForce 新闻稿',d:'2025-10-30',u:'https://www.trendforce.com/presscenter/news/20251030-12762.html',k:'机构',
       sum:'2025 年 AI 芯片出货预计带动 HBM 需求增长 130% 以上；2026 年在 B300、GB300 等平台带动下仍有 70% 以上的年增长。'},
  s112:{t:'NVIDIA 2026 财年第三季度 CFO 评论',p:'英伟达财报文件',d:'2025-11',u:'https://s201.q4cdn.com/141608511/files/doc_financials/2026/Q326/Q3FY26-CFO-Commentary.pdf',k:'官方',
       sum:'Blackwell Ultra 已是各类客户中的主力架构；网络业务收入 82 亿美元，同比增长 162%，来自 GB200 与 GB300 系统的 NVLink 互联的导入和增长。'},
  s113:{t:'TrendForce：HBM3E 供应商重新拿回定价权',p:'TrendForce 新闻稿',d:'2025-12-18',u:'https://www.trendforce.com/presscenter/news/20251218-12843.html',k:'机构',
       sum:'英伟达在 2025 年 5 月率先启动 2026 年的采购谈判；GPU 和 ASIC 需求上升等因素叠加，让供应商重新拿回定价权。'},
  s114:{t:'NVIDIA 2026 财年第四季度 CFO 评论',p:'英伟达财报文件',d:'2026-02',u:'https://s201.q4cdn.com/141608511/files/doc_financials/2026/Q426/Q4FY26-CFO-Commentary.pdf',k:'官方',
       sum:'网络业务收入 110 亿美元，同比增长 263%，来自 GB200 与 GB300 系统 NVLink 互联的持续放量，以及以太网和 InfiniBand 平台的增长。'},
  s115:{t:'TrendForce：GB300 成为旗舰方案',p:'TrendForce 新闻稿',d:'2026-03-18',u:'https://www.trendforce.com/presscenter/news/20260318-12976.html',k:'机构',
       sum:'GB300 在 2025 年四季度取代 GB200 成为英伟达的旗舰方案，预计 2026 年出货占比接近 80%。'},
  s116:{t:'NVIDIA 2027 财年第二季度 CFO 评论',p:'英伟达财报文件',d:'2026-08',u:'https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q227/Q2FY27-CFO-Commentary.pdf',k:'官方',
       sum:'Blackwell 架构仍占公司收入的绝大部分。'},
  s117:{t:'TrendForce：GB300 需求延续到 2027 年上半年',p:'TrendForce 新闻稿',d:'2026-08-28',u:'https://www.trendforce.com/presscenter/news/20260828-13204.html',k:'机构',
       sum:'GB300 整柜是英伟达 2026 年出货的主要来源，需求预计延续到 2027 年上半年；北美五大云厂商的占比预计从 2025 年约 70% 降到 2026 年的 60%。'},
  s118:{t:'TrendForce：CoWoS-L 到 2028 年仍是主流',p:'TrendForce 新闻稿',d:'2026-09-18',u:'https://www.trendforce.com/presscenter/news/20260918-13241.html',k:'机构',
       sum:'英伟达和 AMD 的 AI 加速器都已采用 CoWoS-L；凭成熟度和良率，预计到 2028 年仍是 AI 芯片的主流封装技术，同时面临英特尔 EMIB-T 的竞争。'},
  s119:{t:'NVIDIA 2027 财年第三季度 CFO 评论',p:'英伟达财报文件',d:'2026-11',u:'https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf',k:'官方',
       sum:'增长来自 Rubin 基础设施的导入（英伟达称是其最快的架构爬坡）、独立销售的 Vera CPU，以及 Blackwell Ultra 的持续增长。'}
});
const TIMELINE=[
  ['2024-02-26','hbm','美光宣布 HBM3E 量产，这份新闻稿点名的是 H200。','s44'],
  ['2024-02-27','hbm','三星宣布开发出 12 层 36GB 的 HBM3E。','s71'],
  ['2024-03-18','platform','英伟达在 GTC 发布 Blackwell 平台和 GB200 NVL72 整柜。','s91'],
  ['2024-03-19','hbm','SK 海力士宣布 HBM3E 量产，当月下旬起供货。','s41'],
  ['2024-05-30','pkg','TrendForce：Blackwell 裸片面积是 H100 的两倍，预计 CoWoS 总产能 2024 年增长 150%。','s92'],
  ['2024-06-02','tray','英伟达在 COMPUTEX 宣布 MGX 参考设计支持 Blackwell。','s93'],
  ['2024-08','platform','英伟达披露已送出 Blackwell 样品，并为提高良率修改了 GPU 光罩。','s95'],
  ['2024-08-08','hbm','TrendForce 预计 2025 年英伟达在 HBM 采购中的占比超过 70%。','s94'],
  ['2024-09-26','hbm','SK 海力士量产 12 层 36GB 的 HBM3E。','s42'],
  ['2024-10-02','rack','鸿海发言人称 11 月起量产 GB200 服务器或机柜，12 月首批出货。','s77'],
  ['2024-10-04','pkg','台积电与 Amkor 签署备忘录，在亚利桑那合作先进封装和测试。','s96'],
  ['2024-10-08','rack','鸿海在科技日展出“首个可量产的 GB200 NVL72 平台”。','s62'],
  ['2024-10-15','rack','英伟达把 GB200 NVL72 的机柜和托盘液冷设计贡献给 OCP。','s53'],
  ['2024-10-17','pkg','台积电魏哲家：CoWoS 产能今年翻倍有余，明年大概再翻一倍，仍然不够。','s97'],
  ['2024-10-22','pkg','TrendForce：Blackwell Ultra 改名 B300 系列，采用 CoWoS-L。','s98'],
  ['2024-11','platform','英伟达称光罩修改完成、良率改善，量产出货定在当季开始。','s99'],
  ['2024-12-09','rack','戴尔称率先出货搭载 GB200 NVL72 的液冷机柜，客户为 CoreWeave。','s67'],
  ['2024-12-17','rack','TrendForce：供应链还需调整，GB200 整柜出货高峰延后到 2025 年二、三季度。','s66'],
  ['2025-02','platform','英伟达披露上一财季 Blackwell 收入 110 亿美元，称是公司史上最快的产品爬坡。','s100'],
  ['2025-03-18','platform','英伟达发布 Blackwell Ultra 与 GB300 NVL72，伙伴产品预计下半年供货。','s101'],
  ['2025-03-18','hbm','美光称 8 层 HBM3E 可用于 GB200 NVL72，12 层已设计进 GB300 NVL72。','s43'],
  ['2025-03 底','rack','云达首批 GB200 NVL72 出货给 WhiteFiber。','s63'],
  ['2025-04-14','pkg','英伟达称 Blackwell 芯片已在台积电凤凰城工厂开始生产，并在德州与鸿海、纬创建整机厂。','s102'],
  ['2025-04-17','pkg','台积电称正努力在 2025 年把 CoWoS 产能翻倍，并计划在亚利桑那建两座先进封装厂。','s103'],
  ['2025-05-21','rack','台达宣布柜内 CDU 取得面向 GB200 NVL72 的认证，同时发布 800V 直流方案。','s81'],
  ['2025-07-03','rack','CoreWeave 称率先为客户部署 GB300 NVL72。','s104'],
  ['2025-07-24','rack','TrendForce：二季度起 GB200 机柜逐步放量，富世达开始出货 GB300 专用快接头。','s85'],
  ['2025-08-27','platform','英伟达：Blackwell 数据中心收入环比增长 17%，Blackwell Ultra 全速爬坡。','s106'],
  ['2025-09-11','rack','Supermicro 开始批量交付 GB300 NVL72 机柜。','s107'],
  ['2025-10-14','rack','鸿海与英伟达合作的 800V 直流架构将先用在高雄 K-1 数据中心。','s108'],
  ['2025-10-17','pkg','第一片美国本土生产的 Blackwell 晶圆在台积电凤凰城工厂下线。','s109'],
  ['2025-10-30','hbm','三星称 HBM3E 已量产并销售给所有相关客户。','s110'],
  ['2025-10-30','hbm','TrendForce 预计 2026 年 HBM 用量仍有 70% 以上的增长。','s111'],
  ['2025-11','platform','英伟达称 Blackwell Ultra 已是各类客户中的主力架构。','s112'],
  ['2025-12-18','hbm','TrendForce：英伟达 5 月就启动了 2026 年的采购谈判，HBM3E 供应商重新拿回定价权。','s113'],
  ['2026-02','tray','英伟达网络业务单季收入 110 亿美元，NVLink 互联随 GB200、GB300 放量。','s114'],
  ['2026-03-18','platform','TrendForce：GB300 已取代 GB200 成为旗舰方案，预计 2026 年出货占比接近 80%。','s115'],
  ['2026-08','platform','英伟达称 Blackwell 架构仍占公司收入的绝大部分。','s116'],
  ['2026-08-17','rack','TrendForce 预计 AI 芯片液冷渗透率从 2025 年约 33% 升到 2026 年 53%。','s13'],
  ['2026-08-28','rack','TrendForce：GB300 需求延续到 2027 年上半年，北美五大云厂商占比从约 70% 降到 60%。','s117'],
  ['2026-09-18','pkg','TrendForce：CoWoS-L 预计到 2028 年仍是 AI 芯片的主流封装。','s118'],
  ['2026-09-21','rack','Vertiv 的 2.3MW CDU 通过 NVIDIA DSX Ready 认证。','s60'],
  ['2026-11','platform','英伟达称下一代 Rubin 开始爬坡，Blackwell Ultra 仍在增长。','s119']
];

/* 支线：线缆盒（从整机柜的 NVLink 铜缆背板拆出） */
LEVELS.cart={
  parent:'rack',
  name:'线缆盒', en:'NVLink Cable Cartridge', scale:'示意模型，未按真实尺寸；内部走线与端子为通用结构示意',
  intro:'从机柜背面抽出一只线缆盒。里面是成束的双轴铜线，两头各一排盲插连接器，一头接计算托盘，一头接交换托盘。盒子内部的排布没有公开图纸，这里画的是这类线缆组件的通用结构。',
  stats:[['5,184','整柜背板铜缆条数','s19'],['1,500','单个大线缆盒的线腿数','s3'],['4 组','每柜线缆盒','s1'],['< 1 DPPM','安费诺的缺陷目标','s3']],
  parts:[
    {id:'twinax',name:'双轴铜线束',en:'Twinax Bundle',qty:'成束',blurb:'两根芯线并排、外面包一层屏蔽的高速线。信号成对地走，抗干扰靠的就是这层包裹。',
      facts:[['NVL72 背板共 5,184 条铜缆。','s19'],['单个大线缆盒有 1,500 条线腿，缺陷目标低于 1 DPPM。','s3']],
      chain:[['上游','镀银铜导体、绝缘料、屏蔽箔'],['中游','双轴线押出与成缆'],['下游','裁切、端接进连接器']],
      sup:[['安费诺 Amphenol','美国','线缆盒整体供应','A',['s3','s19']]],
      rep:['s3','s19'],take:'线材本身由谁押出，公开资料里没有逐家点名。能确认的只到线缆盒这一层。'},
    {id:'connA',name:'计算托盘侧连接器',en:'Backplane Connector (Compute)',qty:'1 排',blurb:'托盘推到底，自己就插上了，不用人手去对。',
      facts:[['英伟达选用安费诺 Ultrapass Paladin 作为背板互联的主要初始来源。','s19']],
      chain:[['上游','铜合金端子、工程塑料'],['中游','冲压、电镀、注塑、组装'],['下游','与线束端接后装入盒体']],
      sup:[['安费诺 Amphenol','美国','背板连接器','A',['s19']]],rep:['s19'],take:'连接器和线缆出自同一家，这是这个环节集中度高的直接原因。'},
    {id:'connB',name:'交换托盘侧连接器',en:'Backplane Connector (Switch)',qty:'1 排',blurb:'另一头，对着机柜中段的交换托盘。',
      facts:[['英伟达选用安费诺 Ultrapass Paladin 作为背板互联的主要初始来源。','s19']],
      chain:[['上游','铜合金端子、工程塑料'],['中游','冲压、电镀、注塑、组装'],['下游','与线束端接后装入盒体']],
      sup:[['安费诺 Amphenol','美国','背板连接器','A',['s19']]],rep:['s19'],take:'两端用的是否完全同一型号，公开资料没有说明。'},
    {id:'wafer',name:'端子片组',en:'Contact Wafers',qty:'若干片',blurb:'连接器里一片一片叠起来的薄片，每片上是一列信号端子。',
      facts:[],chain:[['上游','铜合金带材、电镀'],['中游','端子冲压与包塑成片'],['下游','叠装进连接器壳体']],sup:[],rep:[],
      take:'这一层没有找到能逐条核实的公开资料。'},
    {id:'shield',name:'屏蔽与理线夹',en:'Shield & Cable Management',qty:'若干',blurb:'把几百根线按顺序压住，免得互相挤压、弯得太急。',
      facts:[],chain:[['上游','金属冲压件、塑料件'],['中游','理线结构件'],['下游','线缆盒组装']],sup:[],rep:[],
      take:'这一层没有找到能逐条核实的公开资料。'},
    {id:'housing',name:'外壳',en:'Housing',qty:'1 套',blurb:'一只扁长的金属盒，保护里面的线束，也让整盒能一次装进机柜。',
      facts:[['安费诺为线缆盒建了一百多条自动化产线。','s3']],
      chain:[['上游','钣金'],['中游','盒体加工'],['下游','线缆盒总装与测试']],
      sup:[['安费诺 Amphenol','美国','线缆盒总装','A',['s3']]],rep:['s3'],take:'把上千条线做成一个可整体更换的盒子，难处在一致性，而不在盒子本身。'},
    {id:'latch',name:'锁扣与导向销',en:'Latch & Guide Pins',qty:'2 侧',blurb:'导向销先对位，锁扣再咬住。盲插靠它们保证每次都插在同一个位置。',
      facts:[],chain:[['上游','精密机加件、弹簧'],['中游','锁扣组件'],['下游','线缆盒组装']],sup:[],rep:[],
      take:'这一层没有找到能逐条核实的公开资料。'}
  ]
};
ORDER.push('cart');
LEVELS.rack.parts.find(p=>p.id==='cartridge').drill='cart';

/* 支线：GPU 冷板（从计算托盘的冷板拆出） */
LEVELS.coldplate={
  parent:'tray',
  name:'GPU 冷板', en:'GPU Cold Plate', scale:'示意模型，未按真实尺寸；内部流道为这类冷板的通用结构示意',
  intro:'把压在 GPU 上的一块冷板掀开。底下是一块铜底座，里面铣出密密的细鳍片，冷却液从一头进、贴着鳍片流过、从另一头带着热量出去。各家冷板的内部流道都不公开，这里画的是通用结构。',
  stats:[['6 块','每个计算托盘的冷板数','s1'],['130–140 kW','整柜散热设计功率','s14'],['4 家','机构点名的冷板供应商','s13'],['4 + 2','每托盘冷板覆盖的 GPU 与 CPU','s1']],
  parts:[
    {id:'base',name:'铜底座',en:'Copper Base',qty:'1 块',blurb:'贴着芯片的那一面。热量先传进这块铜，再传给里面的鳍片。',
      facts:[['冷板覆盖 CPU 和 GPU；网络和存储部分仍由风扇散热。','s1'],['冷板供应商包括酷冷至尊、奇鋐、BOYD、双鸿。','s13']],
      chain:[['上游','无氧铜'],['中游','铣削、铲齿或钎焊成型'],['下游','冷板模组组装']],
      sup:[['奇鋐 AVC','台湾','冷板','B',['s13','s14']],['酷冷至尊 Cooler Master','台湾','冷板','B',['s13','s14']],
           ['双鸿 Auras','台湾','冷板','B',['s13','s14']],['BOYD','美国','冷板','B',['s13','s14']],
           ['CoolIT Systems','加拿大','GB200 冷板，厂商自述','A',['s40']]],
      rep:['s13','s14','s40'],take:'四家的名单来自研究机构，各家份额没有官方数字。'},
    {id:'fins',name:'微通道鳍片',en:'Microchannel Fins',qty:'密排',blurb:'冷板真正干活的地方。鳍片越密，冷却液碰到的铜面越多，带走的热也越多。',
      facts:[],chain:[['上游','铜材'],['中游','铲齿或精密铣削'],['下游','与底座一体或焊接']],sup:[],rep:[],
      take:'鳍片的间距和做法各家都不公开，这一层没有找到能逐条核实的资料。'},
    {id:'cover',name:'上盖',en:'Cover',qty:'1 块',blurb:'盖住流道，把冷却液关在里面。',
      facts:[],chain:[['上游','铜或不锈钢板'],['中游','机加与焊接'],['下游','冷板模组组装']],sup:[],rep:[],
      take:'这一层没有找到能逐条核实的公开资料。'},
    {id:'seal',name:'密封圈',en:'Seal',qty:'1 圈',blurb:'一圈橡胶，压在底座和上盖之间。液冷最怕的就是漏。',
      facts:[],chain:[['上游','氟橡胶或三元乙丙橡胶'],['中游','密封件成型'],['下游','冷板组装']],sup:[],rep:[],
      take:'这一层没有找到能逐条核实的公开资料。'},
    {id:'inlet',name:'进液接头',en:'Inlet Fitting',qty:'1 个',blurb:'冷的冷却液从这里进来。',
      facts:[['冷却液经分歧管在机柜内上下流动，再进入 CPU 和 GPU 上的冷板。','s1']],
      chain:[['上游','铜或不锈钢接头、软管'],['中游','托盘内管路组装'],['下游','经快接头接机柜分歧管']],sup:[],rep:['s1'],
      take:'托盘内部这段管路由谁做，没有单列的公开出处。'},
    {id:'outlet',name:'出液接头',en:'Outlet Fitting',qty:'1 个',blurb:'带着热量的冷却液从这里出去，回到机柜的分歧管。',
      facts:[['GB200 项目的快接头供应商：CPC、Parker Hannifin、Danfoss、Staubli。','s14']],
      chain:[['上游','铜或不锈钢接头、软管'],['中游','托盘内管路组装'],['下游','经快接头接机柜分歧管']],
      sup:[['CPC','美国','快接头','B',['s14']],['Parker Hannifin','美国','快接头','B',['s14']],['Danfoss','丹麦','快接头','B',['s14']],['Staubli','瑞士','快接头','B',['s14']]],
      rep:['s14'],take:'名单说的是托盘和机柜之间的快接头，不是冷板上的这个接头本身。'},
    {id:'bracket',name:'压紧支架',en:'Retention Bracket',qty:'1 套',blurb:'用弹簧螺丝把冷板均匀地压在芯片上。压力不匀，芯片会翘，导热也会变差。',
      facts:[],chain:[['上游','钢材、弹簧螺丝'],['中游','冲压与组装'],['下游','主板贴装后安装']],sup:[],rep:[],
      take:'这一层没有找到能逐条核实的公开资料。'},
    {id:'tim',name:'导热界面材料',en:'TIM',qty:'1 层',blurb:'芯片和冷板之间薄薄的一层，填掉两个金属面之间肉眼看不见的缝。',
      facts:[],chain:[['上游','导热填料、基材'],['中游','界面材料配方与成型'],['下游','贴装时涂敷或贴片']],sup:[],rep:[],
      take:'Blackwell 在这一层用的是什么材料、谁供货，没有找到可核实的公开出处。'}
  ]
};
ORDER.push('coldplate');
LEVELS.tray.parts.find(p=>p.id==='coldplate').drill='coldplate';

/* 支线：CoWoS-L 中介层（从 GPU 封装的中介层拆出） */
LEVELS.interposer={
  parent:'pkg',
  name:'CoWoS-L 中介层', en:'CoWoS-L Interposer', scale:'剖面示意，未按真实尺寸，厚度方向大幅夸张；层数与排布不代表实际设计',
  intro:'把垫在裸片底下的那层中介层单独拿出来，再一层一层揭开。大部分是有机材料做的重布线层，只在两颗芯片交界、连线最密的地方嵌进小块硅桥。内部的层数和排布台积电没有逐项公开，这里画的是这类结构的示意。',
  stats:[['首次','英伟达用桥接式 2.5D 封装','s5'],['10 TB/s','两颗计算芯粒之间的互连','s7'],['13–14 万片','台积电 2026 年底 CoWoS 月产能','s9'],['到 2028 年','TrendForce 预计仍是主流封装','s118']],
  parts:[
    {id:'rdl',name:'重布线层',en:'RDL',qty:'多层',blurb:'一层层有机薄膜，里面走铜线，把芯片底下密密的触点重新排开，引到下面去。',
      facts:[['CoWoS-L 由局部硅互连（LSI）桥加有机 RDL 中介层构成。','s7'],
             ['Blackwell 用 CoWoS-L 取代了整片硅中介层的 CoWoS-S。','s5']],
      chain:[['上游','感光介电材料、电镀铜、光刻与电镀设备'],['中游','晶圆级重布线'],['下游','与硅桥、模塑一起构成中介层']],
      sup:[['台积电 TSMC','台湾','CoWoS-L 主力','A',['s3','s5']]],rep:['s7','s5'],
      take:'用有机层代替整片硅，是为了把中介层做得比光罩更大。代价是翘曲更难控制。'},
    {id:'lsi',name:'硅桥',en:'LSI Bridge',qty:'若干块',blurb:'小块的硅片，只放在两颗芯片挨着的地方。芯片之间最密的那些连线从它上面过。',
      facts:[['CoWoS-L 用局部硅互连（LSI）桥连接芯粒；B100/B200 需要两颗计算芯粒，芯粒间互连 10 TB/s。','s7']],
      chain:[['上游','硅晶圆、后段布线制程'],['中游','硅桥晶圆制造与切割'],['下游','嵌入中介层']],
      sup:[['台积电 TSMC','台湾','CoWoS-L 主力','A',['s3','s5']]],rep:['s7'],
      take:'硅只用在刀刃上。这是 CoWoS-L 和整片硅中介层最大的区别。'},
    {id:'tiv',name:'贯穿模塑通孔',en:'TIV',qty:'阵列',blurb:'一根根竖着的铜柱，穿过模塑料，把上下两面的线路接通。',
      facts:[],chain:[['上游','电镀铜、光刻胶'],['中游','铜柱电镀成型'],['下游','模塑后研磨露出']],sup:[],rep:[],
      take:'这一层没有找到能逐条核实的公开资料。'},
    {id:'mold',name:'模塑料',en:'Molding Compound',qty:'1 层',blurb:'把硅桥和铜柱裹在一起的填充料，凝固后成为一整块。',
      facts:[],chain:[['上游','环氧树脂、二氧化硅填料'],['中游','模塑料配方与生产'],['下游','晶圆级模塑']],sup:[],rep:[],
      take:'Blackwell 中介层用的是谁家的模塑料，没有找到可核实的公开出处。'},
    {id:'ubump',name:'上表面微凸点',en:'Microbumps',qty:'阵列',blurb:'中介层朝上的一面。GPU 裸片和 HBM 就焊在这些小点上。',
      facts:[['两颗接近光罩极限的 GPU 裸片加 8 颗 HBM3E 坐在同一片中介层上。','s5']],
      chain:[['上游','焊料、电镀化学品'],['中游','凸点电镀'],['下游','芯片贴装（CoW）']],sup:[],rep:['s5'],
      take:'凸点间距没有官方数字，这里不写。'},
    {id:'c4',name:'下表面凸点',en:'C4 Bumps',qty:'阵列',blurb:'中介层朝下的一面，比上面的点大得多，用来焊到载板上。',
      facts:[],chain:[['上游','焊料'],['中游','凸点成型'],['下游','上载板（oS）']],
      sup:[['日月光 ASE','台湾','承接外包的 CoW 与 oS 工序','B',['s9','s10']]],rep:['s9','s10'],
      take:'上载板这一步是台积电最先外包出去的工序。'},
    {id:'dtc',name:'嵌入式深沟槽电容',en:'Embedded DTC',qty:'若干',blurb:'埋在中介层里的小电容，紧贴着芯片，供电瞬间抖动时就近补上。',
      facts:[],chain:[['上游','硅晶圆、深沟槽刻蚀'],['中游','电容芯片制造'],['下游','嵌入中介层']],sup:[],rep:[],
      take:'Blackwell 的中介层里具体怎么用，没有找到可核实的公开出处。'}
  ]
};
ORDER.push('interposer');
LEVELS.pkg.parts.find(p=>p.id==='interposer').drill='interposer';

/* 第六轮：第四批专题补查，逐条回查原文后合入（s120–s135） */
Object.assign(SRC,{
  s120:{t:'NVIDIA Liquid Cooling Solutions',p:'CoolIT Systems 官网',d:'2025-07-29',u:'https://www.coolitsystems.com/capabilities/co-innovation/nvidia/',k:'官方',
        sum:'CoolIT 称其 NA2 冷板回路是为 NVIDIA GB200 定制设计的；Split-Flow 设计把冷却液导向芯片热点，冷却液流量和吸热比标准冷板最多好 30%。厂商自述。'},
  s121:{t:'Cold Plates for HPC & Enterprise Servers',p:'CoolIT Systems 官网',d:'2025-05-30',u:'https://www.coolitsystems.com/products/coldplates/',k:'官方',
        sum:'CoolIT 称自己有能力开发微通道鳍片、全金属、一体式结构的 Omni 冷板。页面没有写鳍片的加工方法和密封方式。'},
  s122:{t:'Boyd Has Delivered 5 Million Liquid Cold Plates to Hyperscalers',p:'Boyd 新闻稿（Business Wire，Bastille Post 转载）',d:'2025-09-08',u:'https://www.bastillepost.com/global/article/5177197-boyd-has-delivered-5-million-liquid-cold-plates-to-hyperscalers-through-reliable-high-volume-global-manufacturing-advancing-ai-data-center-liquid-cooling-technology',k:'官方',
        sum:'Boyd 宣布已向超大规模云厂商交付 500 万块液冷冷板。冷板经精密 CNC 加工和钎焊后 100% 做泄漏测试；铝制安装框提供较高的压紧力。新闻稿没有提到英伟达或具体平台。'},
  s123:{t:'Cooler Master Advances Global AI Cooling Infrastructure with Next Generation Liquid Cooling Solutions',p:'酷冷至尊新闻稿',d:'2026-05-26',u:'https://www.coolermaster.com/en-us/cooler-master-advances-global-ai-cooling-infrastructure.html',k:'官方',
        sum:'酷冷至尊称为 NVIDIA MGX 参考架构供应精密液冷部件，并供应用于高性能 GPU 和 CPU 的冷板。新闻稿没有点名 GB200、GB300 或 Blackwell。'},
  s124:{t:'Cable Backplanes Come of Age',p:'Connector Supplier',d:'2025-05-20',u:'https://connectorsupplier.com/cable-backplanes-come-of-age/',k:'媒体',
        sum:'GB200 NVL72 把 5,000 条、总长两英里的 NVLink 铜缆装进四个竖直的线缆盒。文章列举了额定 224G 的背板连接器（安费诺 Paladin HD2、Molex Inception、TE AdrenaLINE Slingshot、Samtec NovaRay），但没有说英伟达用的是哪一款。'},
  s125:{t:'Stäubli Drives Next-Generation Liquid Cooling Standards for AI Data Centers at OCP Global Summit',p:'Stäubli 新闻稿',d:'2025-11-06',u:'https://www.prnewswire.com/news-releases/staubli-drives-next-generation-liquid-cooling-standards-for-ai-data-centers-at-ocp-global-summit-302607085.html',k:'官方',
        sum:'通用快接头（UQD）标准 2020 年由包括 Stäubli、Parker、CPC 在内的工作组制定；OCP 在 10 月的全球峰会上公布了 UQD v2，测试更严，流量性能限值更紧，并统一了盲插和手动接头的机械尺寸。'},
  s126:{t:'Rack Manifolds for Liquid Cooling Systems',p:'CoolIT Systems 官网',d:'2025-06-04',u:'https://www.coolitsystems.com/products/rack-manifolds/',k:'官方',
        sum:'CoolIT 为 EIA、ORV3 和 MGX 系列机柜提供标准分歧管配置，不锈钢结构，配全金属干断式快接头，快接头可来自多家供应商。'},
  s127:{t:'CoWoS®',p:'台积电 3DFabric 官网',d:'未标日期',u:'https://3dfabric.tsmc.com/english/dedicatedFoundry/technology/cowos.htm',k:'官方',
        sum:'CoWoS-S 的硅中介层最大 3.3 倍光罩（约 2,700 平方毫米），更大的建议用 CoWoS-L 或 CoWoS-R。首个 3.5 倍光罩的 CoWoS-L 自 2024 年起量产。CoWoS-L 用 LSI 芯片里多层亚微米铜线做芯片间高密度互连，中介层以模塑为基础，正反两面都有宽间距 RDL，还能在 SoC 正下方放独立的嵌入式深沟槽电容。页面未标日期。'},
  s128:{t:'TSMC “Super Carrier” CoWoS interposer gets bigger, enabling massive AI chips to reach 9-reticle sizes with 12 HBM4 stacks',p:'Tom’s Hardware',d:'2024-11-27',u:'https://www.tomshardware.com/tech-industry/tsmc-super-carrier-cowos-interposer-gets-bigger-enabling-massive-ai-chips-to-reach-9-reticle-sizes-with-12-hbm4-stacks',k:'媒体',
        sum:'台积电计划 2027 年认证中介层达 9 倍光罩、可放 12 个 HBM4 堆叠的 CoWoS。5.5 倍光罩的封装需要 100×100 毫米以上的载板，9 倍光罩的要超过 120×120 毫米。'},
  s129:{t:'Notice Regarding Capital Investment Plan for High-Performance IC Package Substrates',p:'Ibiden 公告',d:'2026-02-03',u:'https://www.ibiden.com/company/2026/02/notice-regarding-capital-investment-plan-for-high-performance-ic-package-substrates.html',k:'官方',
        sum:'Ibiden 董事会批准 2026 到 2028 三个财年电子业务约 5,000 亿日元的资本开支计划；第一期约 2,200 亿日元，以现有的河间工厂（Cell6）为主，计划 2027 财年起量产。'},
  s130:{t:'Unimicron Warns of IC Substrate Crunch: Up to 30-Month Equipment Lead Times, 20% Material Gap in 2027',p:'TrendForce',d:'2026-10-20',u:'https://www.trendforce.com/news/2026/10/20/news-unimicron-warns-of-ic-substrate-crunch-up-to-30-month-equipment-lead-times-20-material-gap-in-2027/',k:'机构',
        sum:'转引《财讯》：欣兴董事长在 TPCA 展上说，低热膨胀玻纤布、铜箔基板和 ABF 供应尤其紧；他预计 2028 年 CoWoS 产能是 2024 年的 6.8 倍，而载板产能只翻一倍，同时提醒这些倍数不一定等于缺货。'},
  s131:{t:'Nittobo Raises FY2027 Net Profit Forecast by JPY 3B; No Further T-Glass Price Hikes Planned',p:'TrendForce',d:'2026-08-06',u:'https://www.trendforce.com/news/2026/08/06/news-nittobo-raises-fy2027-net-profit-forecast-by-jpy-3b-no-further-t-glass-price-hikes-planned/',k:'机构',
        sum:'日东纺称此前计划的 T-glass 涨价已基本完成，目前没有再涨的计划，但能源成本若持续偏高会再评估；电子材料业务的年度营收目标由 770 亿日元上调到 778 亿日元。'},
  s132:{t:'Ajinomoto Boosts Chip Materials Business With ¥1.2B Land Buy for 2032 Plant; ABF Margins Top 50% on AI Boom',p:'TrendForce',d:'2026-05-08',u:'https://www.trendforce.com/news/2026/05/08/news-ajinomoto-ramps-chip-packaging-push-with-%C2%A51-2b-land-buy-for-new-plant-in-2032-abf-margins-top-50-on-ai-boom/',k:'机构',
        sum:'味之素通过子公司 Ajinomoto Fine-Techno 在岐阜县可儿市买地建 ABF 新厂，土地约 12 亿日元，计划 2028 年动工、2032 年投产。'},
  s133:{t:'Building the 800 VDC Ecosystem for Efficient, Scalable AI Factories',p:'英伟达开发者博客',d:'2025-10-13',u:'https://developer.nvidia.com/blog/building-the-800-vdc-ecosystem-for-efficient-scalable-ai-factories/',k:'官方',
        sum:'英伟达称，同样线径下 800V 直流能比 415V 交流多送 157% 的电。'},
  s134:{t:'From Vision to Readiness: Vertiv Collaborates with NVIDIA to Advance 800 VDC Platform Designs',p:'Vertiv 新闻稿',d:'2025-10-13',u:'https://investors.vertiv.com/news/news-details/2025/From-Vision-to-Readiness-Vertiv-Collaborates-with-NVIDIA-to-Advance-800-VDC-Platform-Designs-to-Power-the-Next-Generation-of-AI-Factories/default.aspx',k:'官方',
        sum:'Vertiv 的 800V 直流电源产品计划 2026 年下半年发布，配合 2027 年英伟达 Rubin Ultra 平台上线。'},
  s135:{t:'Schneider Electric Highlights Innovation in 800 VDC Power Systems in support of NVIDIA’s next generation GPUs',p:'施耐德电气新闻稿',d:'2025-10-14',u:'https://www.prnewswire.com/news-releases/schneider-electric-highlights-innovation-in-800-vdc-power-systems-in-support-of-nvidias-next-generation-gpus-302583389.html',k:'官方',
        sum:'施耐德电气称正与英伟达合作开发 800V 直流 sidecar，可为最高 1.2MW 的机柜供电。'},
  s136:{t:'Delta & NVIDIA: Powering the AI Era with 800 VDC',p:'台达新闻稿',d:'2025-11-14',u:'https://www.deltaww.com/en-US/press/40095',k:'官方',
        sum:'台达称其 800V 直流方案把电网侧的固态变压器、大容量母线槽和液冷母排组合起来，省掉重复的电能转换。'},
  s137:{t:'TI teams with NVIDIA to bring efficient power distribution to AI infrastructure',p:'德州仪器新闻稿',d:'2025-05-23',u:'https://www.ti.com/en-us/about-ti/newsroom/news-releases/2025/ti-teams-with-nvidia-to-bring-efficient-power-distribution-to-ai-infrastructure',k:'官方',
        sum:'德州仪器宣布与英伟达合作，为数据中心服务器的 800V 高压直流配电开发电源管理和传感技术。'}
});
(function(){
  const P=(lv,id)=>LEVELS[lv].parts.find(p=>p.id===id);
  const add=(p,name,...row)=>{ if(!p.sup.find(s=>s[0]===name)) p.sup.push([name,...row]); };
  const rep=(p,...ids)=>ids.forEach(i=>{ if(!p.rep.includes(i)) p.rep.push(i); });
  let p;
  /* 冷板 */
  p=P('coldplate','base');
  p.facts.push(['CoolIT 称其 NA2 冷板回路是为 GB200 定制设计的。厂商自述。','s120'],
    ['酷冷至尊称为 NVIDIA MGX 参考架构供应液冷部件，并供应 GPU 和 CPU 用的冷板；新闻稿没有点名 GB200。','s123'],
    ['Boyd 2025 年 9 月宣布已向超大规模云厂商累计交付 500 万块液冷冷板；新闻稿没有提到英伟达。','s122']);
  p.sup.find(s=>s[0]==='CoolIT Systems')[4].push('s120'); rep(p,'s120','s122','s123');
  p.take='四家的名单来自研究机构，各家份额没有官方数字。厂商自己的新闻稿大多只说到“超大规模客户”或 MGX 架构，肯点名 GB200 的只有 CoolIT。';
  p=P('coldplate','fins');
  p.facts.push(['CoolIT 称有能力自行开发微通道鳍片、全金属、一体式结构的冷板；页面没有写鳍片怎么加工。','s121'],
    ['CoolIT 的 Split-Flow 设计把冷却液直接导向芯片热点，称流量和吸热比标准冷板最多好 30%。厂商自述。','s120']);
  add(p,'CoolIT Systems','加拿大','微通道鳍片冷板，厂商自述','A',['s121','s120']); rep(p,'s121','s120');
  p.take='能查到的只有厂商对自家设计的描述。鳍片间距、加工方法这些真正的门槛，没有一家写在公开页面上。';
  p=P('coldplate','cover');
  p.facts.push(['Boyd 称其冷板经精密 CNC 加工和钎焊制成，出厂前 100% 做泄漏测试。这是该公司对自家产品的通用描述，不特指某个平台。','s122']);
  add(p,'BOYD','美国','CNC 加工加钎焊的冷板，厂商自述','A',['s122']); rep(p,'s122');
  p.take='钎焊把上盖和底座焊成一体，是防漏的一种做法。Blackwell 的冷板具体怎么封，没有公开出处。';
  p=P('coldplate','bracket');
  p.facts.push(['Boyd 称其冷板用铝制安装框提供较高的压紧力，以保持板子的结构完整并把热尽量传给冷板。通用描述，不特指某个平台。','s122']);
  rep(p,'s122'); p.take='压紧结构各家不同，这里只有 Boyd 对自家产品的一句描述。';
  p=P('coldplate','outlet');
  p.facts.push(['通用快接头（UQD）标准 2020 年由包括 Stäubli、Parker、CPC 在内的工作组制定，OCP 在 2025 年公布了 UQD v2。','s125']); rep(p,'s125');
  p=P('tray','coldplate');
  p.facts.push(['CoolIT 称其 NA2 冷板回路是为 GB200 定制设计的。厂商自述。','s120']); rep(p,'s120');
  /* 线缆盒 */
  p=P('cart','twinax');
  p.facts.push(['英伟达：整柜四个 NVLink 线缆盒里装着 5,000 多条铜缆。','s53'],
    ['行业媒体的说法是 5,000 条、总长两英里。','s124']); rep(p,'s53','s124');
  p=P('cart','latch');
  p.facts.push(['英伟达为 NVLink 的安装加了盲插滑轨和锁扣结构。','s53'],
    ['机柜多加了 100 磅以上的钢材加固，用来承受部件和机架之间 6,000 磅的插合力。','s53']); rep(p,'s53');
  p.take='锁扣和滑轨是英伟达自己写进开放设计里的，但零件由谁做没有公开。';
  p=P('cart','connA');
  p.facts.push(['行业媒体列举的 224G 级背板连接器有安费诺 Paladin HD2、Molex Inception、TE AdrenaLINE Slingshot、Samtec NovaRay；文章没有说英伟达用的是哪一款。','s124']); rep(p,'s124');
  p=P('cart','housing'); p.facts.push(['四个线缆盒竖直装在机柜背部。','s124']); rep(p,'s124');
  LEVELS.cart.stats[2]=['4 个','每柜线缆盒','s53'];
  p=P('rack','cartridge');
  p.facts.push(['英伟达：四个 NVLink 线缆盒里装着 5,000 多条铜缆；机柜为此加了 100 磅以上的钢材，承受 6,000 磅的插合力。','s53']); rep(p,'s53');
  /* 分歧管与快接头 */
  p=P('rack','manifold');
  p.facts.push(['通用快接头（UQD）标准 2020 年由包括 Stäubli、Parker、CPC 在内的工作组制定；OCP 在 2025 年公布 UQD v2，测试更严，并统一了盲插和手动接头的机械尺寸。','s125'],
    ['CoolIT 为 MGX 系列机柜提供标准分歧管配置，不锈钢结构，配全金属干断式快接头。','s126']);
  add(p,'CoolIT Systems','加拿大','MGX 机柜分歧管，厂商自述','A',['s126']); rep(p,'s125','s126');
  /* 中介层 */
  p=P('interposer','rdl');
  p.facts.push(['台积电：CoWoS-L 的中介层以模塑为基础，正反两面都有宽间距的 RDL，用来送信号和电。','s127'],
    ['CoWoS-S 的硅中介层最大 3.3 倍光罩（约 2,700 平方毫米），更大的台积电建议用 CoWoS-L 或 CoWoS-R。','s127'],
    ['台积电首个 3.5 倍光罩的 CoWoS-L 自 2024 年起量产。','s127'],
    ['台积电计划 2027 年认证 9 倍光罩、可放 12 个 HBM4 堆叠的 CoWoS。','s128']); rep(p,'s127','s128');
  p=P('interposer','lsi');
  p.facts.push(['台积电：LSI 芯片里用多层亚微米铜线做芯片之间的高密度互连。','s127']); rep(p,'s127');
  p=P('interposer','mold');
  p.facts.push(['台积电把 CoWoS-L 的中介层称为“以模塑为基础”的中介层。','s127']); rep(p,'s127');
  p.take='结构上有这一层，台积电自己写明了。用的是谁家的模塑料，没有找到可核实的公开出处。';
  p=P('interposer','dtc');
  p.facts.push(['台积电：CoWoS-L 可以在 SoC 裸片正下方集成独立的嵌入式深沟槽电容，用来改善供电。','s127']); rep(p,'s127');
  p.take='这是 CoWoS-L 这项技术的能力。Blackwell 的中介层里具体用了多少，没有公开出处。';
  p=P('interposer','tiv');
  p.take='台积电的 CoWoS 官方页面没有提到这种通孔，这一层没有找到能逐条核实的官方资料。';
  p=P('interposer','c4');
  p.facts.push(['中介层越大，载板也得跟着变大：5.5 倍光罩的 CoWoS 需要 100×100 毫米以上的载板，9 倍光罩的要超过 120×120 毫米。','s128']); rep(p,'s128');
  LEVELS.interposer.stats[2]=['3.5 倍光罩','首个量产 CoWoS-L 的中介层尺寸','s127'];
  p=P('pkg','interposer');
  p.facts.push(['台积电首个 3.5 倍光罩的 CoWoS-L 自 2024 年起量产；硅中介层的 CoWoS-S 最大只到 3.3 倍光罩。','s127']); rep(p,'s127');
  /* 载板 */
  p=P('pkg','substrate');
  p.facts.push(['Ibiden 2026 年 2 月批准三年约 5,000 亿日元的电子业务资本开支，第一期约 2,200 亿日元，以河间工厂为主，2027 财年起量产。','s129'],
    ['欣兴董事长 2026 年 10 月说，低热膨胀玻纤布、铜箔基板和 ABF 供应尤其紧；他预计 2028 年 CoWoS 产能是 2024 年的 6.8 倍，载板产能只翻一倍。媒体转述。','s130'],
    ['日东纺 2026 年 8 月称 T-glass 的计划内涨价已基本完成，目前没有再涨的计划。','s131'],
    ['味之素在岐阜县买地建 ABF 新厂，计划 2028 年动工、2032 年投产。','s132'],
    ['5.5 倍光罩的 CoWoS 封装需要 100×100 毫米以上的载板。','s128']);
  add(p,'日东纺 Nittobo','日本','T-glass 低热膨胀玻纤布','B',['s131']);
  p.sup.find(s=>s[0]==='Ibiden')[4].push('s129'); p.sup.find(s=>s[0]==='欣兴 Unimicron')[4].push('s130'); p.sup.find(s=>s[0]==='味之素 Ajinomoto')[4].push('s132');
  rep(p,'s129','s130','s131','s132');
  /* 供电 */
  p=P('rack','power');
  p.facts.push(['英伟达：现在的机柜用 54V 直流配电，粗铜母排把电从电源架送到计算托盘；照这个电压做 1MW 的机柜，要用到 200 公斤铜母排。','s56'],
    ['同样线径下，800V 直流能比 415V 交流多送 157% 的电。','s133'],
    ['Vertiv 的 800V 直流产品计划 2026 年下半年发布，配合 2027 年 Rubin Ultra 平台。','s134'],
    ['施耐德电气称正与英伟达合作开发 800V 直流 sidecar，可供最高 1.2MW 的机柜。','s135'],
    ['台达的 800V 方案包含电网侧的固态变压器、大容量母线槽和液冷母排。','s136']);
  rep(p,'s133','s134','s135','s136');
  p=P('psu','busclip');
  p.facts.push(['英伟达为 GB200 NVL72 重新设计了母排，支持 1,400 安的电流，是此前标准的 2 倍。','s53'],
    ['按 54V 直流做 1MW 的机柜，要用到 200 公斤铜母排。这是英伟达转向 800V 的理由之一。','s56']); rep(p,'s53','s56');
  p=P('psu','pfc');
  p.facts.push(['德州仪器 2025 年 5 月宣布与英伟达合作，为 800V 高压直流配电开发电源管理和传感技术。','s137']);
  add(p,'德州仪器 TI','美国','800V 配电的电源管理与传感，面向下一代','A',['s137','s56']); rep(p,'s137');
  /* 大事记 */
  TIMELINE.push(['2025-05-23','rack','德州仪器宣布与英伟达合作开发 800V 高压直流配电技术。','s137'],
    ['2025-09-08','tray','Boyd 宣布累计交付 500 万块液冷冷板。','s122'],
    ['2025-10-13','rack','Vertiv 称 800V 直流产品 2026 年下半年发布。','s134'],
    ['2025-10-14','rack','施耐德电气称在与英伟达合作开发供 1.2MW 机柜的 800V sidecar。','s135'],
    ['2025-11-06','rack','Stäubli 新闻稿：OCP 公布通用快接头 UQD v2。','s125'],
    ['2026-02-03','pkg','Ibiden 批准三年约 5,000 亿日元的载板资本开支。','s129'],
    ['2026-05-08','pkg','味之素买地建 ABF 新厂，计划 2032 年投产。','s132'],
    ['2026-08-06','pkg','日东纺称 T-glass 暂无进一步涨价计划。','s131'],
    ['2026-10-20','pkg','欣兴董事长称低热膨胀玻纤布、铜箔基板和 ABF 供应尤其紧。','s130']);
  TIMELINE.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
})();

/* 第七轮：交换托盘、电源架、冷却液分配单元、托盘供电、均热片与界面材料、底部微凸点的专题补查，逐条回查原文后合入（s138–s162） */
Object.assign(SRC,{
  s138:{t:'NVIDIA NVLink and NVIDIA NVSwitch Supercharge Large Language Model Inference',p:'英伟达技术博客',d:'2024-08-12',u:'https://developer.nvidia.com/blog/nvidia-nvlink-and-nvidia-nvswitch-supercharge-large-language-model-inference/',k:'官方',sum:'Blackwell 的第五代 NVLink 把每颗 GPU 的互联速率翻倍到 1,800 GB/s，并为此引入新的 NVSwitch 芯片和 NVLink 交换托盘。'},
  s139:{t:'Foxconn Rumored to Secure Exclusive NVIDIA GB200 AI Deal',p:'TrendForce 转述经济日报',d:'2024-06-18',u:'https://www.trendforce.com/news/2024/06/18/news-foxconn-rumored-to-secure-another-major-ai-deal-as-exclusive-supplier-of-nvidias-gb200-switch/',k:'媒体',sum:'转述台湾经济日报：鸿海独家拿下 GB200 的 NVLink 交换机订单。标题用的是“传闻”，鸿海不评论订单。'},
  s140:{t:'Taiwanese Supply Chain Players Showcase Next-Gen AI Server Solutions at NVIDIA’s GTC',p:'TrendForce 转述工商时报',d:'2024-03-20',u:'https://www.trendforce.com/news/2024/03/20/news-taiwanese-supply-chain-players-showcase-next-gen-ai-server-solutions-at-nvidias-gtc/',k:'媒体',sum:'GTC 2024 上台湾厂商的 GB200 展品：云达宣布支持 GB200 NVL72，纬颖和鸿佰展出 NVL72 机柜方案，和硕据称在开发 NVL36。'},
  s141:{t:'Power shelves',p:'Flex 官网产品页',d:'2025-08-04',u:'https://flex.com/resources/power-shelves',k:'官方',sum:'Flex 电源架规格表，列出 GB200 NVL72 和 GB300 NVL72 两档。GB200 档 6 个模块、最大 33kW、50V 输出、峰值效率 97.5%。'},
  s142:{t:'onsemi Collaborates with NVIDIA to Accelerate Transition to 800 VDC Power Solutions',p:'安森美新闻稿',d:'2025-07-29',u:'https://www.onsemi.com/company/newsroom/news-and-insights/onsemi-collaborates-with-nvidia-to-accelerate-transition-to-800-vdc-power-solutions-for-next-generation-ai-data-centers',k:'官方',sum:'安森美宣布与英伟达合作支持 800V 直流架构，产品覆盖固态变压器、电源模块、800V 配电和芯片核心供电，硅和碳化硅都用。'},
  s143:{t:'NVIDIA GB300 Ignites Supercapacitor Push Among Leading Taiwanese Suppliers',p:'TrendForce 转述中央社',d:'2025-03-25',u:'https://www.trendforce.com/news/2025/03/25/news-nvidia-gb300-ignites-supercapacitor-push-among-leading-taiwanese-suppliers/',k:'媒体',sum:'转述中央社：武藏精密子公司 Musashi Energy Solutions 的锂离子电容已用在 GB200 上，预计也会进 GB300。国巨旗下 KEMET、台达、光宝也在布局。'},
  s144:{t:'Flex and Musashi Energy Solutions Partner to Mitigate Utility Power Challenges in AI Data Centers',p:'Flex / Musashi 新闻稿',d:'2024-08-08',u:'https://www.prnewswire.com/news-releases/flex-and-musashi-energy-solutions-partner-to-mitigate-utility-power-challenges-in-ai-data-centers-302217694.html',k:'官方',sum:'Flex 与 Musashi Energy Solutions 合作，由 Flex 设计制造电容储能系统，用来削平 AI 数据中心的功率尖峰。新闻稿没有提英伟达。'},
  s145:{t:'SWEP expands production capacity to serve growing global AI Data Center demand',p:'SWEP 新闻稿',d:'2026-06-10',u:'https://www.prnewswire.com/in/news-releases/swep-expands-production-capacity-to-serve-growing-global-ai-data-center-demand-302796434.html',k:'官方',sum:'钎焊板式换热器厂 SWEP（隶属 Dover）在 2026 到 2027 年追加 3,000 万美元，五座工厂都扩，大尺寸产品产能翻倍以上。'},
  s146:{t:'Danfoss strengthens its support for next-generation liquid cooling in data centers',p:'丹佛斯官网新闻',d:'未标日期',u:'https://www.danfoss.com/en/about-danfoss/news/dcs/danfoss-strengthens-its-support-for-next-generation-liquid-cooling-in-data-centers/',k:'官方',sum:'丹佛斯列出面向冷却液分配单元的部件：换热器、压力无关阀、阀门与过滤网、控制器、变频器和传感器。'},
  s147:{t:'DOWFROST LC Heat Transfer Fluid',p:'OCP Marketplace 产品页',d:'未标日期',u:'https://www.opencompute.org/marketplace/facilities-physical-infrastructure/dowfrost-lc-heat-transfer-fluid/',k:'官方',sum:'陶氏的 DOWFROST LC 是 OCP 认可的 PG25 冷却液，带定制缓蚀剂，面向铜表面积大的直接芯片液冷。'},
  s148:{t:'Siemens’ new stainless steel valve expands liquid cooling offering for AI data centers',p:'西门子新闻稿',d:'2026-11-11',u:'https://press.siemens.com/global/en/pressrelease/siemens-new-stainless-steel-valve-expands-liquid-cooling-offering-ai-data-centers',k:'官方',sum:'西门子推出不锈钢版智能阀，用在直接芯片液冷的机柜回路，自带控制回路，可以不依赖冷却液分配单元的控制器独立运行。'},
  s149:{t:'Delta Unveils “From-Grid-to-Chip” Cooling Innovations for AI Infrastructure at SC26',p:'台达新闻稿',d:'2026-11-11',u:'https://www.delta-americas.com/en-us/news/40296',k:'官方',sum:'台达在 SC26 展出 800V 直流供电的 2.5MW 行间液对液冷却液分配单元、垂直供电双面冷却方案和微通道盖板。新闻稿正文没有提英伟达。'},
  s150:{t:'Renesas Powers 800 Volt Direct Current AI Data Center Architecture with Next-Generation Power Semiconductors',p:'瑞萨新闻稿',d:'2025-10-13',u:'https://www.renesas.com/en/about/newsroom/renesas-powers-800-volt-direct-current-ai-data-center-architecture-next-generation-power',k:'官方',sum:'瑞萨宣布支持 800V 直流架构。氮化镓变换器用 LLC DCX 拓扑，效率最高 98%，工作电压 48V 到 400V，可堆叠到 800V。'},
  s151:{t:'Infineon unveils next generation of high-density power modules for vertical power delivery in AI data centers',p:'Smart Building International 转载英飞凌发布',d:'2025-03-19',u:'https://www.smartbuildingmag.com/news/92591-infineon-unveils-next-generation-of-high-density-power-modules-for-vertical-power-delivery-vpd-in-ai-data-centers',k:'媒体',sum:'英飞凌 OptiMOS TDM2454xx 四相功率模块，面向垂直供电，电流密度 2 A/mm²，四相合计最高 280A，尺寸 10×9 毫米。文中没有提英伟达。'},
  s152:{t:'TI’s new power-management solutions enable scalable AI infrastructures',p:'德州仪器新闻稿',d:'2025-10-13',u:'https://www.ti.com/en-us/about-ti/newsroom/news-releases/2025/tis-new-power-management-solutions-enable-scalable-ai-infrastructures',k:'官方',sum:'德州仪器发布 CSDM65295 双相功率模块（9×10×5 毫米，峰值 180A）和 30kW 服务器电源参考设计，并称在与英伟达合作开发 800V 直流器件。'},
  s153:{t:'Monolithic Power Systems retains Peerperform amid competitor’s report',p:'Investing.com 转述 Wolfe Research',d:'2024-11-11',u:'https://www.investing.com/news/analyst-ratings/monolithic-power-systems-retains-peerperform-amid-competitors-report-93CH-3715065',k:'券商',sum:'转述 Wolfe Research 的渠道调研：瑞萨计划向英伟达 Blackwell 和 Hopper 平台出货数字电源芯片；MPS 称至今没有订单被取消。文章注明由 AI 辅助生成、编辑审阅。本站只取其中的供货关系。'},
  s154:{t:'Vicor licenses VPD to a leading AI OEM',p:'Vicor 新闻稿',d:'2026-09-17',u:'https://www.vicorpower.com/press-room/2026/vicor-licenses-vpd-to-a-leading-ai-oem',k:'官方',sum:'Vicor 把垂直供电专利以非独占方式授权给一家新的整机客户，新闻稿没有写是谁。'},
  s155:{t:'Why Nvidia’s Blackwell is Having Issues with TSMC CoWoS-L Technology',p:'3D InCites（Phil Garrou）',d:'2024-10-02',u:'https://www.3dincites.com/2024/10/iftle-607-why-nvidias-blackwell-is-having-issues-with-tsmc-cowos-l-technology/',k:'研究',sum:'封装业资深作者梳理公开报道：B100/B200 是首批用 CoWoS-L 的处理器，据称各层材料热膨胀系数不匹配导致翘曲，英伟达为此改了顶层金属和凸点。'},
  s156:{t:'Jentech: From Heat Spreaders to AI Cooling Heavyweight',p:'TVBS 英文新闻',d:'2026-04-27',u:'https://t.media/3188903',k:'媒体',sum:'健策头三十年给英伟达、英特尔、AMD 等供应均热片、导线架、屏蔽件和加强环，现在与英伟达等芯片厂共同开发微通道盖板。'},
  s157:{t:'Innovative Metal Thermal Interface Materials for Bare Die AI GPU Server Processors and ASICs',p:'铟泰公司技术博客',d:'2025-12-04',u:'https://www.indium.com/blog/innovative-metal-thermal-interface-materials-for-bare-die-ai-gpu-server-processors-and-asics/',k:'官方',sum:'厂商自述：AI 处理器单颗裸片功耗已超过 850 瓦，旁边的 HBM 对温度敏感，聚合物类界面材料吃力，金属类更有效；成本优先时聚合物仍然够用。'},
  s158:{t:'Indium Corporation to Highlight Advanced Thermal Management Solutions for Supercomputing at SC26',p:'铟泰公司新闻稿',d:'2026-11-12',u:'https://www.indium.com/press-releases/indium-corporation-to-highlight-advanced-thermal-management-solutions-for-supercomputing-at-sc26/',k:'官方',sum:'铟泰在 SC26 展出三类金属界面材料：面向 1,000 瓦以上器件的焊料型、可压缩免回流的纯铟垫片（86 W/mK）、镓基液态金属。'},
  s159:{t:'Shaping Our Future with AI: DuPont Reveals Next-Generation Solutions at 2024 TPCA Show',p:'杜邦新闻稿',d:'2024-10-22',u:'https://www.dupont.com/news/shaping-our-future-with-AI--dupont-reveals-next-generation-solutions-at-2024-TCPA-show.html',k:'官方',sum:'杜邦发布 Solderon BP TS7100SA 凸点电镀液，面向 HBM 和 2.5D/3D 封装里越来越小的微凸点，强调对银含量的控制。'},
  s160:{t:'Camtek receives multiple Hawk systems order of approximately $25 Million from an IDM for AI applications',p:'Camtek 新闻稿',d:'2026-02-10',u:'https://www.prnewswire.com/il/news-releases/camtek-receives-multiple-hawk-systems-order-of-approximately-25-million-from-an-idm-for-ai-applications-302684039.html',k:'官方',sum:'Camtek 从一家一线 IDM 拿到约 2,500 万美元的 Hawk 检测设备订单，累计 4,500 万美元。Hawk 面向 HBM、芯粒和混合键合，可检测多达 5 亿个微凸点的晶圆。客户未具名。'},
  s161:{t:'Onto Innovation Advances Process Control Suite for 3D Interconnect Yields',p:'Onto Innovation 新闻稿',d:'2025-01-14',u:'https://investors.ontoinnovation.com/news/news-details/2025/Onto-Innovation-Advances-Process-Control-Suite-for-3D-Interconnect-Yields/default.aspx',k:'官方',sum:'Onto 的 3Di 凸点量测技术按量产 5 微米以下、研发 2 微米的凸点设计，首批订单来自一家头部 HBM 厂、一家一线封测厂和一家凸点设备商，均未具名。'},
  s162:{t:'MKS’ Atotech to showcase solutions for advanced semiconductor manufacturing at SEDEX 2026',p:'MKS Atotech 新闻稿',d:'2026-10-02',u:'https://www.atotech.com/mks-atotech-to-showcase-solutions-for-advanced-semiconductor-manufacturing-at-sedex-2026/',k:'官方',sum:'Atotech 在韩国 SEDEX 展出硅通孔填铜、铜柱电镀和锡银焊料凸点三类电镀液。'}
});
(function(){
  const P=(lv,id)=>LEVELS[lv].parts.find(p=>p.id===id);
  const add=(p,name,...row)=>{ if(!p.sup.find(s=>s[0]===name)) p.sup.push([name,...row]); };
  const rep=(p,...ids)=>ids.forEach(i=>{ if(!p.rep.includes(i)) p.rep.push(i); });
  let p;

  /* 交换托盘 */
  p=P('sw','asic');
  p.facts.push(['英伟达技术博客：第五代 NVLink 把每颗 GPU 的互联速率翻倍到 1,800 GB/s，新的交换芯片和交换托盘就是为它做的。','s138'],
    ['Tom’s Hardware 的发布会报道：芯片内置 3.6 TFLOPS 的 SHARP v4 网内计算；每个交换托盘 2 颗芯片，总带宽 14.4 TB/s。','s76']);
  rep(p,'s138');
  p=P('sw','chassis');
  p.facts.push(['TrendForce 转述经济日报：鸿海独家拿下 GB200 的 NVLink 交换机订单，报道称每柜对应 7 台。这个数和机柜规格里的 9 个交换托盘对不上，报道没有解释。','s139'],
    ['鸿海不评论订单和客户，TrendForce 的标题用的是“传闻”。','s139']);
  add(p,'鸿佰 Ingrasys','中国台湾','鸿海子公司，GTC 2024 展出 GB200 NVL72 方案','B',['s140']);
  rep(p,'s139','s140');
  p.take='交换托盘由谁组装，公开信息有两条：鸿海发言人自己的说法，和经济日报关于独家订单的报道。两条都出自鸿海一侧或媒体，英伟达没有确认过。';

  /* 机柜层：整机展出 */
  p=P('rack','cartridge'); /* 不动线缆盒；整机厂信息写进大事记 */

  /* 电源架 */
  p=P('psu','module');
  p.facts.push(['Flex 官网规格表（GB200 NVL72 档）：6 个模块、最大 33kW、50V 输出、760A、峰值效率 97.5%，尺寸 44×465×766 毫米，三相 346 到 480V 交流输入。','s141'],
    ['同一张表的 GB300 档输出电流是 670A，通信接口从 RS-485 换成了以太网。','s141']);
  rep(p,'s141');
  p=P('psu','fan');
  p.facts.push(['Flex 规格表写明电源架靠模块自带的风扇散热。','s141']);
  rep(p,'s141');
  p=P('psu','ctrl');
  p.facts.push(['Flex 的 GB200 电源架用 RS-485 上的 MODBUS 通信，架级控制器支持 Redfish。','s141']);
  rep(p,'s141');
  p.take='架级控制板谁做，没有单独的公开出处，能看到的只是整架厂商规格表里的接口：MODBUS、Redfish，到 GB300 换成以太网。';
  p=P('psu','busclip');
  p.facts.push(['Flex 规格表里，GB300 档的电源连接器写了 BizLink 和 Amphenol 的料号；GB200 档只有料号，没有写厂名。','s141']);
  add(p,'贸联 BizLink','中国台湾','Flex GB300 电源架规格表列出的电源连接器','A',['s141']);
  rep(p,'s141');
  p=P('psu','pfc');
  p.facts.push(['安森美 2025 年 7 月宣布与英伟达合作支持 800V 直流，称产品覆盖固态变压器、电源模块、800V 配电和核心供电，硅和碳化硅都用。','s142'],
    ['德州仪器 2025 年 10 月发布 30kW 服务器电源参考设计，并再次确认与英伟达合作开发 800V 器件。','s152'],
    ['瑞萨的氮化镓变换器用 LLC DCX 拓扑，效率最高 98%，工作电压 48V 到 400V，可堆叠到 800V。','s150']);
  add(p,'安森美 onsemi','美国','硅与碳化硅功率器件，官宣与英伟达合作 800V','A',['s142']);
  add(p,'瑞萨 Renesas','日本','氮化镓变换器，官宣支持 800V 架构','A',['s150']);
  rep(p,'s142','s152','s150');
  p=P('psu','caps');
  p.facts.push(['TrendForce 转述中央社：武藏精密子公司 Musashi Energy Solutions 的锂离子电容已用在 GB200 上，预计也会进 GB300。','s143'],
    ['同一篇报道：国巨旗下 KEMET 在开发超级电容方案，国巨已进入供应商名单。','s143'],
    ['Flex 2024 年 8 月与 Musashi 合作，由 Flex 设计制造电容储能系统。这份新闻稿没有提英伟达。','s144']);
  add(p,'Musashi Energy Solutions','日本','锂离子电容；媒体称已用在 GB200','B',['s143','s144']);
  add(p,'国巨 Yageo（KEMET）','中国台湾','超级电容方案在开发，媒体称已进供应商名单','B',['s143']);
  rep(p,'s143','s144');
  p.take='AI 负载的功率跳变很大，模块里的电容不够用，于是机柜里多出了专门的电容架和电池架。电容本体现在有了一个具名来源：日本武藏的锂离子电容，不过出处是媒体转述，英伟达没有确认。模块内电解电容的供应商仍然没有公开出处。';

  /* 冷却液分配单元 */
  p=P('cdu','hx');
  p.facts.push(['钎焊板式换热器厂 SWEP 在 2026 到 2027 年追加 3,000 万美元，五座工厂都扩，大尺寸产品产能翻倍以上，理由是 AI 数据中心需求。','s145'],
    ['SWEP 隶属美国 Dover 集团。新闻稿没有写供给哪家冷却液分配单元厂。','s145'],
    ['丹佛斯把高效换热器列为它面向冷却液分配单元的部件之一。','s146']);
  add(p,'SWEP（Dover）','瑞典','钎焊板式换热器，为 AI 数据中心扩产','B',['s145']);
  add(p,'丹佛斯 Danfoss','丹麦','换热器','B',['s146']);
  rep(p,'s145','s146');
  p.take='换热器是冷却液分配单元里最像“标准件”的一块，做的人是老牌暖通厂。它们的新闻稿都只说“AI 数据中心”，没有一份点名英伟达或哪家整机厂，所以这里只能说谁在扩产，不能说谁供了谁。';
  p=P('cdu','valve');
  p.facts.push(['丹佛斯提供压力无关阀，用来做精确的流量控制和水力平衡。','s146'],
    ['西门子 2026 年 11 月推出不锈钢版智能阀，用在直接芯片液冷的机柜回路，自带控制回路，可以不依赖冷却液分配单元的控制器独立运行。','s148'],
    ['西门子说换不锈钢是因为芯片厂和大型云厂商对接液材质的要求越来越严，黄铜不够了。','s148']);
  add(p,'丹佛斯 Danfoss','丹麦','压力无关阀、传感器','B',['s146']);
  add(p,'西门子 Siemens','德国','不锈钢智能阀','B',['s148']);
  rep(p,'s146','s148');
  p.take='阀门这一格终于有了具名厂商，都是楼宇自控的老面孔。西门子那句“芯片厂对接液材质有要求”值得留意：冷却回路里用什么金属，现在是芯片厂在定。两家都没有点名英伟达。';
  p=P('cdu','filter');
  p.facts.push(['丹佛斯的部件清单里有阀门与过滤网，说明是为了可靠运行和便于维护。','s146']);
  add(p,'丹佛斯 Danfoss','丹麦','过滤网','B',['s146']);
  rep(p,'s146');
  p=P('cdu','ctrl');
  p.facts.push(['丹佛斯的清单里还有控制器、变频器和传感器。','s146'],
    ['台达在 SC26 展出的 2.5MW 行间液对液冷却液分配单元直接用 800V 直流供电。','s149']);
  add(p,'丹佛斯 Danfoss','丹麦','控制器、变频器','B',['s146']);
  rep(p,'s146','s149');
  p=P('cdu','tank');
  p.facts.push(['回路里灌的冷却液也有了公开目录：陶氏的 DOWFROST LC 是 OCP 认可的 PG25 冷却液，带定制缓蚀剂，面向铜表面积大的直接芯片液冷。','s147']);
  add(p,'陶氏 Dow','美国','PG25 冷却液 DOWFROST LC，OCP 认可','B',['s147']);
  rep(p,'s147');
  p.take='膨胀罐和补液装置本身没有具名出处。能查到的是罐里装的东西：25% 丙二醇的冷却液，OCP 有认可目录。冷板里全是铜，缓蚀剂是这瓶液体的关键。';
  p=P('cdu','pump');
  p.take='水泵的具名供应商仍然没有能核实的公开出处。有厂商发布过面向液冷的水泵，但页面本站没能打开核对，暂不列名。';

  /* 托盘供电 */
  p=P('tray','vrm');
  p.facts.push(['Investing.com 转述 Wolfe Research 的渠道调研：瑞萨计划向英伟达 Blackwell 和 Hopper 平台出货数字电源芯片。','s153'],
    ['同一篇里 MPS 的回应：它一直提示英伟达的数字电源可能引入第二、第三供应商，至今没有订单被取消。','s153'],
    ['德州仪器的 CSDM65295 双相功率模块，9×10×5 毫米里装两路功率级和两颗电感，峰值 180A，走的是横向供电。','s152'],
    ['英飞凌的 TDM2454xx 四相模块面向垂直供电，贴在处理器背面，电流密度 2 A/mm²，四相合计最高 280A。发布稿没有提英伟达。','s151'],
    ['Vicor 2026 年 9 月把垂直供电专利以非独占方式授权给一家新的整机客户，没有写是谁。','s154']);
  add(p,'MPS 芯源系统','美国','数字电源芯片；券商调研称为英伟达现有供应商','C',['s153']);
  add(p,'瑞萨 Renesas','日本','数字电源芯片；券商调研称计划向 Blackwell 出货','C',['s153']);
  add(p,'德州仪器 TI','美国','双相功率模块；官宣与英伟达合作的是 800V','B',['s152']);
  add(p,'英飞凌 Infineon','德国','垂直供电功率模块，未点名英伟达','B',['s151']);
  rep(p,'s153','s152','s151','s154');
  p.take='这一层还是薄，但比上一版多了些抓手。谁在供 Blackwell 的电源芯片，唯一的出处是一份券商渠道调研，经财经网站转述，本站标为 C 级。原厂新闻稿能证明的是另一件事：大家都在做更小、更靠近芯片的功率模块，从主板侧面供电改成从芯片正下方供电。';

  /* 均热片与界面材料 */
  p=P('pkg','lid');
  p.facts.push(['TVBS 英文报道：健策头三十年给英伟达、英特尔、AMD 等供应均热片、导线架、屏蔽件和加强环。','s156'],
    ['同一篇报道：健策正与英伟达等芯片厂共同开发微通道盖板，把液冷流道直接做进盖板里。','s156'],
    ['3D InCites 梳理公开报道：B100/B200 是首批用 CoWoS-L 的处理器，据称裸片、硅桥、中介层和载板之间热膨胀系数不匹配，导致翘曲。','s155'],
    ['铟泰的技术博客（厂商自述）：AI 处理器单颗裸片功耗已超过 850 瓦，旁边的 HBM 对温度敏感，聚合物类界面材料吃力。同一篇也承认成本优先时聚合物仍然够用。','s157'],
    ['铟泰在 SC26 展出三类金属界面材料：面向 1,000 瓦以上器件的焊料型、纯铟可压缩垫片（86 W/mK）、镓基液态金属。','s158'],
    ['台达在 SC26 也展出了微通道盖板配先进界面材料的方案。','s149']);
  add(p,'铟泰 Indium','美国','金属类导热界面材料，未点名英伟达','B',['s157','s158']);
  rep(p,'s156','s155','s157','s158');
  p.take='从环到整片盖板，单颗用铜量和加工难度都上去了；下一步是把水路直接做进盖板。界面材料这边，能找到的只有材料厂自己的说法，谁的料真的用在 Blackwell 上没有公开出处。铟泰的图表里出现了英伟达的功耗曲线，但正文没有说供货。';

  /* 底部微凸点 */
  p=P('hbm','bump');
  p.facts.push(['杜邦 2024 年 10 月发布 Solderon BP TS7100SA 凸点电镀液，面向 HBM 和 2.5D/3D 封装里越来越小的微凸点，强调对银含量的控制。','s159'],
    ['Atotech 2026 年在韩国 SEDEX 展出三类电镀液：硅通孔填铜、铜柱电镀、锡银焊料凸点。','s162'],
    ['Camtek 2026 年 2 月从一家一线 IDM 拿到约 2,500 万美元的 Hawk 检测设备订单，累计 4,500 万美元。这台设备可检测多达 5 亿个微凸点的晶圆。','s160'],
    ['Onto 的 3Di 凸点量测按量产 5 微米以下的凸点设计，首批订单来自一家头部 HBM 厂和一家一线封测厂，均未具名。','s161']);
  add(p,'杜邦 DuPont','美国','凸点电镀液','B',['s159']);
  add(p,'MKS Atotech','德国','铜柱与锡银凸点电镀液','B',['s162']);
  add(p,'Camtek','以色列','微凸点检测设备，客户未具名','B',['s160']);
  add(p,'Onto Innovation','美国','凸点量测，称获头部 HBM 厂订单','B',['s161']);
  rep(p,'s159','s162','s160','s161');
  p.take='这一排焊点先电镀、再回流、再逐颗检查。材料和设备厂的新闻稿都写了 HBM，却都不写客户名字，“一家头部 HBM 厂”是这个环节的标准措辞。所以这里列的是谁在做这门生意，不是谁供了哪一家。';

  /* 大事记 */
  TIMELINE.push(['2024-03-20','rack','GTC 上云达宣布支持 GB200 NVL72，纬颖和鸿佰展出 NVL72 机柜方案。','s140'],
    ['2024-06-18','rack','经济日报称鸿海独家拿下 GB200 的 NVLink 交换机订单。','s139'],
    ['2025-03-19','tray','英飞凌发布面向垂直供电的四相功率模块。','s151'],
    ['2025-03-25','rack','中央社称武藏的锂离子电容已用在 GB200 上。','s143'],
    ['2025-07-29','rack','安森美宣布与英伟达合作 800V 直流供电。','s142'],
    ['2025-10-13','rack','瑞萨、德州仪器同日发布面向 800V 架构的功率器件。','s150'],
    ['2026-06-10','rack','换热器厂 SWEP 宣布追加 3,000 万美元扩产。','s145'],
    ['2026-09-17','tray','Vicor 把垂直供电专利授权给一家未具名的整机客户。','s154'],
    ['2026-11-11','rack','西门子推出液冷回路用的不锈钢智能阀。','s148']);
  TIMELINE.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
})();

/* 支线：电池备援与电容架（从电源架的母线电容拆出） */
LEVELS.bbu={
  parent:'psu',
  name:'备援与电容架', en:'BBU & Capacitor Shelf', scale:'示意模型，未按真实尺寸；内部排布为这类抽屉的通用结构示意',
  intro:'电源架旁边多出来的一只 1U 抽屉。里面装两样东西：锂电池，市电断了顶几分钟；锂离子电容，负载猛跳的那几秒顶上去。各家抽屉内部怎么排没有公开图纸，这里画的是通用结构。',
  stats:[['33kW','光宝锂电池备援单元的功率','s82'],['20kW × 15 秒','台达电容架能撑的负载','s55'],['非标配','TrendForce 对 GB300 备援单元的说法','s84'],['已用于 GB200','媒体对武藏锂离子电容的说法','s143']],
  parts:[
    {id:'cells',name:'锂电芯组',en:'Li-ion Cells',qty:'成组',blurb:'一排排圆柱电芯。市电断掉之后，由它把机柜撑到柴油发电机接上。',
      facts:[['光宝在 GTC 2025 展出为 GB200 与 GB300 NVL72 设计的 33kW 锂电池备援单元。','s82'],['TrendForce：电池备援单元不是 GB300 的标配，但预计采用率会上升。文中没有点名供应商。','s84'],['Flex 的数据中心电源产品页上，电池备援单元和 GB200 电源架列在一起。','s58']],
      chain:[['上游','正负极材料、电解液、隔膜'],['中游','圆柱电芯'],['下游','电池模组与抽屉组装']],
      sup:[['光宝 Lite-On','中国台湾','33kW 电池备援单元整机','A',['s82']],['Flex','美国','电池备援单元整机','A',['s58']]],
      rep:['s82','s84','s58'],take:'能确认的只到抽屉这一层：谁在卖整只备援单元。里面的电芯是哪家的，本站还没有核实过的公开出处。'},
    {id:'lic',name:'锂离子电容组',en:'Lithium-ion Capacitors',qty:'成组',blurb:'介于电池和电容之间的东西。存的电不多，但放得极快，专门对付几秒钟的功率尖峰。',
      facts:[['台达的电力电容架内置锂离子电容，可支撑 20kW 负载 15 秒。','s55'],['TrendForce 转述中央社：武藏精密子公司 Musashi Energy Solutions 的锂离子电容已用在 GB200 上，预计也会进 GB300。','s143'],['同一篇报道：国巨旗下 KEMET 在开发超级电容方案，国巨已进入供应商名单。','s143'],['Flex 2024 年 8 月与 Musashi 合作，由 Flex 设计制造电容储能系统。这份新闻稿没有提英伟达。','s144']],
      chain:[['上游','活性炭、预锂化负极、电解液'],['中游','锂离子电容单体'],['下游','电容模组与电容架']],
      sup:[['Musashi Energy Solutions','日本','锂离子电容；媒体称已用在 GB200','B',['s143','s144']],['台达电 Delta','中国台湾','电力电容架整机','A',['s55']],['国巨 Yageo（KEMET）','中国台湾','超级电容方案在开发','B',['s143']],['Flex','美国','电容储能系统整机，用 Musashi 的电容','A',['s144']]],
      rep:['s55','s143','s144'],take:'训练任务一启动，整柜功率几毫秒内就能跳几十千瓦，电网和上游变压器受不了这种抖动。电容架就是垫在中间的缓冲。电容本体目前只有一个具名来源，出处是媒体转述。'},
    {id:'bms',name:'电池管理板',en:'BMS Board',qty:'1 块',blurb:'盯着每一节电芯的电压和温度，哪节不对就把它切出去。',
      facts:[],chain:[['上游','模拟前端芯片、微控制器'],['中游','管理板'],['下游','抽屉组装']],sup:[],rep:[],take:'没有查到具名的公开出处。'},
    {id:'dcdc',name:'双向直流变换模块',en:'Bidirectional DC-DC',qty:'1 组',blurb:'平时把母排上的 50V 电灌进电池，断电时反过来把电池的电推回母排。',
      facts:[['安森美称其与英伟达的 800V 合作覆盖从固态变压器到核心供电的各级功率器件。备援单元里的变换级用谁的器件，没有单独的公开说法。','s142']],
      chain:[['上游','功率器件、电感'],['中游','变换模块'],['下游','抽屉组装']],sup:[],rep:['s142'],take:'没有查到点名备援单元的器件供应商。'},
    {id:'busbar',name:'内部汇流排',en:'Internal Busbar',qty:'1 套',blurb:'抽屉里的铜排，把一组组电芯并到一起。',
      facts:[],chain:[['上游','电解铜'],['中游','冲压、镀层'],['下游','抽屉组装']],sup:[],rep:[],take:'没有查到具名的公开出处。'},
    {id:'conn',name:'后部母排夹',en:'Busbar Clip',qty:'1 组',blurb:'抽屉推到底，夹子咬住机柜背后的竖直母排。和电源架用的是同一根母排。',
      facts:[['券商根据 Computex 2025 英伟达 MGX 展台整理的名单里，1,400A 母排的供应商有安费诺、贸联、台达、鸿海、Interplex、领裕、TE。','s36']],
      chain:[['上游','铜合金、镀银'],['中游','母排夹'],['下游','抽屉组装']],sup:[],rep:['s36'],take:'母排一侧的名单是有的，备援抽屉这一侧的夹子由谁做没有单独的出处。'},
    {id:'fan',name:'风扇',en:'Fans',qty:'数个',blurb:'电池怕热，抽屉自己带风扇。',
      facts:[],chain:[['上游','马达、轴承'],['中游','风扇'],['下游','抽屉组装']],sup:[],rep:[],take:'没有查到具名的公开出处。'},
    {id:'shell',name:'抽屉外壳',en:'Chassis',qty:'1 只',blurb:'1U 高的钣金抽屉，和电源架同宽，插在同一个机柜里。',
      facts:[['光宝的备援单元与电源架同为 33kW 一档。','s82']],chain:[['上游','镀锌钢板'],['中游','钣金'],['下游','整机组装']],sup:[],rep:['s82'],take:'外壳没有单独的供应商信息。'},
    {id:'handle',name:'前面板与拉手',en:'Front Panel',qty:'1 套',blurb:'拉手、指示灯和通风孔。运维的人从正面就能把整只抽屉换掉。',
      facts:[],chain:[['上游','钣金、导光柱'],['中游','面板组件'],['下游','整机组装']],sup:[],rep:[],take:'没有查到具名的公开出处。'}
  ]
};
ORDER.push('bbu');
(function(){const p=LEVELS.psu.parts.find(p=>p.id==='caps'); p.drill='bbu';})();

/* 支线：分歧管与快接头（从整机柜拆出） */
LEVELS.manifold={
  parent:'rack',
  name:'分歧管与快接头', en:'Manifold & Quick Disconnects', scale:'示意模型，未按真实尺寸；快接头剖面为通用干断式结构示意',
  intro:'机柜背后一冷一热两根竖管，每隔 1U 开一个口。托盘推到底，快接头自己对上，拔出来时两头各自封死，不滴水。接头内部的剖面画的是这类干断式接头的通用结构，不是哪一家的图纸。',
  stats:[['8 家','GTC 2025 现场做 MGX 分歧管的厂商','s35'],['4 家','GB200 项目的快接头供应商','s14'],['UQD v2','OCP 2025 年公布的新版接头标准','s125'],['PG25','回路里灌的冷却液配比','s147']],
  parts:[
    {id:'supply',name:'供液竖管',en:'Supply Manifold',qty:'1 根',blurb:'冷的那根。冷却液从冷却液分配单元过来，沿这根管分给每个托盘。',
      facts:[['GB200 首批分歧管由酷冷至尊与双鸿供应。','s30'],['到 GTC 2025，现场已有 8 家厂商在做 MGX 44RU 机柜分歧管。','s35'],['券商根据 Computex 2025 展台整理的 44RU 分歧管名单：双鸿、奇鋐、品达、台达、鸿海、领裕、光宝、酷冷至尊。','s36'],['CoolIT 为 MGX 系列机柜提供标准分歧管配置，不锈钢结构。','s126']],
      chain:[['上游','不锈钢管材'],['中游','开孔、焊接、内壁清洗'],['下游','保压与漏液检测后装柜']],
      sup:[['酷冷至尊 Cooler Master','台湾','首批供应商','B',['s30','s35']],['双鸿 Auras','台湾','首批供应商','B',['s30','s35']],['奇鋐 AVC','台湾','分歧管','B',['s35','s36']],['台达电 Delta','台湾','分歧管','B',['s35','s36']],['光宝 Lite-On','台湾','分歧管','B',['s35','s36']],['品达 Pinda','台湾','分歧管','B',['s35','s36']],['鸿海 Foxconn','台湾','分歧管','B',['s35','s36']],['领裕 Lead Wealth','中国大陆','分歧管','B',['s35','s36']],['CoolIT Systems','加拿大','MGX 标准分歧管','A',['s126']]],
      rep:['s30','s35','s36','s126'],take:'一根不锈钢管，一年之内做的人从 2 家变成 8 家。门槛不在管子本身，在焊缝和洁净度：漏一滴就是整柜的事故。'},
    {id:'ret',name:'回液竖管',en:'Return Manifold',qty:'1 根',blurb:'热的那根。带着芯片热量的冷却液从这里回到冷却液分配单元。',
      facts:[['冷却液经分歧管在机柜内上下流动，再进入 CPU 和 GPU 上的冷板；网络和存储部分仍由风扇散热。','s1']],
      chain:[['上游','不锈钢管材'],['中游','开孔、焊接'],['下游','装柜']],sup:[],rep:['s1'],take:'和供液管是同一批厂商成对供货，不单列。'},
    {id:'uqd_m',name:'歧管侧快接头',en:'UQD Socket',qty:'每 U 一对',blurb:'固定在竖管上的那一半，等着托盘插进来。',
      facts:[['GB200 项目的快接头供应商为 CPC、Parker Hannifin、Danfoss、Staubli。','s14'],['通用快接头标准 2020 年由包括 Stäubli、Parker、CPC 在内的工作组制定。','s125'],['OCP 在 2025 年公布 UQD v2，测试更严，流量性能限值更紧，并统一了盲插和手动接头的机械尺寸。','s125'],['券商整理的 Computex 2025 展台快接头名单：双鸿、富世达、丹佛斯、英维克、鸿海、领裕、帕克、立敏达、史陶比尔、诺通。','s36']],
      chain:[['上游','不锈钢棒材、密封件、弹簧'],['中游','精密车削、装配、逐只测漏'],['下游','装上分歧管']],
      sup:[['CPC','美国','GB200 快接头','B',['s14']],['Parker Hannifin','美国','GB200 快接头','B',['s14','s36']],['Danfoss','丹麦','GB200 快接头','B',['s14','s36']],['Stäubli','瑞士','GB200 快接头','B',['s14','s125']],['富世达 Fositek','台湾','GB300 专用快接头，2025 年出货','B',['s85','s36']],['英维克','中国大陆','UQD 快接头','B',['s36']]],
      rep:['s14','s125','s36','s85'],take:'起步时四家全是欧美老牌流体连接器厂，到 GB300 名单里多了台厂和陆厂。标准统一尺寸之后，换供应商的成本降了。'},
    {id:'uqd_f',name:'托盘侧快接头',en:'UQD Plug',qty:'每托盘一对',blurb:'跟着托盘走的那一半。盲插，推到底就通水。',
      facts:[['TrendForce 2025 年 7 月：富世达开始出货 GB300 专用快接头，与母公司奇鋐的冷板搭配。','s85'],['英伟达为托盘的安装加了盲插滑轨和锁扣结构，液冷接头靠它对位。','s53']],
      chain:[['上游','不锈钢棒材、密封件'],['中游','车削、装配'],['下游','装上托盘冷板回路']],
      sup:[['富世达 Fositek','台湾','GB300 专用快接头，配奇鋐冷板','B',['s85']]],
      rep:['s85','s53'],take:'接头跟着冷板一起卖是个值得留意的变化：做冷板的厂把接头也揽了过去。'},
    {id:'valve',name:'阀芯与弹簧',en:'Valve & Spring',qty:'每只接头 1 套',blurb:'接头里的小机关。两头对上时互相顶开，分开时各自弹回去封死，所以叫干断。',
      facts:[['CoolIT 的分歧管配的是全金属干断式快接头，可来自多家供应商。','s126']],
      chain:[['上游','不锈钢、弹簧钢'],['中游','阀芯车削与研磨'],['下游','接头装配']],sup:[],rep:['s126'],take:'阀芯由接头厂自己做，没有单独的公开供应商。'},
    {id:'oring',name:'密封圈',en:'O-rings',qty:'每只接头数个',blurb:'几个橡胶圈。整套液冷不漏水，最后靠的是它。',
      facts:[['西门子说，芯片厂和大型云厂商对接液材质的要求越来越严。','s148']],
      chain:[['上游','三元乙丙等橡胶料'],['中游','模压硫化'],['下游','接头装配']],sup:[],rep:['s148'],take:'密封件的具名供应商没有公开出处。能确认的只是：回路里碰到冷却液的每种材料，现在都有人在管。'},
    {id:'hose',name:'软管',en:'Hoses',qty:'数根',blurb:'竖管到冷却液分配单元之间的那几段，要能弯，也要耐压。',
      facts:[],chain:[['上游','橡胶或氟塑料内管、不锈钢编织层'],['中游','软管总成'],['下游','装柜']],sup:[],rep:[],take:'没有查到具名的公开出处。'},
    {id:'bracket',name:'固定支架',en:'Brackets',qty:'数个',blurb:'把竖管固定在机柜立柱上。托盘几十次插拔，管子不能晃。',
      facts:[['机柜多加了 100 磅以上的钢材加固，用来承受部件和机架之间 6,000 磅的插合力。','s53']],
      chain:[['上游','钢板'],['中游','钣金'],['下游','装柜']],sup:[],rep:['s53'],take:'支架随分歧管或机柜一起供货，不单列。'},
    {id:'drain',name:'排液与排气口',en:'Drain & Vent Ports',qty:'上下各一',blurb:'顶上放气，底下放水。灌液和维修时用。',
      facts:[['陶氏的 DOWFROST LC 是 OCP 认可的 PG25 冷却液，带定制缓蚀剂，面向铜表面积大的直接芯片液冷。','s147']],
      chain:[['上游','阀件'],['中游','装配'],['下游','现场灌液、排气']],
      sup:[['陶氏 Dow','美国','PG25 冷却液','B',['s147']]],
      rep:['s147'],take:'接口本身没什么可说的，值得记的是从这里灌进去的东西：25% 丙二醇加缓蚀剂。'}
  ]
};
ORDER.push('manifold');
(function(){const p=LEVELS.rack.parts.find(p=>p.id==='manifold'); p.drill='manifold';})();

/* 第八轮：水泵、快接头、备援电芯、800V 器件、GB300 与 Vera Rubin 变化的补查，逐条回查原文后合入（s163–s186） */
Object.assign(SRC,{
  s163:{t:'Nidec Starts Shipping OCP-standard, In-rack-type, 4U-size 250KW CDU to Supermicro',p:'尼得科新闻稿',d:'2024-12-05',u:'https://www.nidec.com/en/products/news/2024/news1205-02/',k:'官方',sum:'尼得科与 Supermicro 共同开发的 4U、250kW 柜内冷却液分配单元开始出货，符合 OCP 标准，面向装 GB200 的 NVL72 系统。'},
  s164:{t:'Achievement of 5,000 Units in Cumulative Shipments of Open Liquid-Cooling CDU',p:'尼得科新闻稿',d:'2024-12-19',u:'https://www.nidec.com/en/products/news/2024/news1219-01/',k:'官方',sum:'尼得科的冷却液分配单元在泰国大城府工厂量产，到 2024 年 11 月底累计出货 5,000 台，下一个目标是 1 万台。'},
  s165:{t:'Motivair’s MCDU-50 Powers Next-Gen Cooling for High-Performance Platforms Like Nvidia’s GB-200',p:'Motivair 新闻稿',d:'2024-09-16',u:'https://www.prweb.com/releases/motivairs-mcdu-50-powers-next-gen-cooling-for-high-performance-platforms-like-nvidias-gb-200-302247309.html',k:'官方',sum:'Motivair 发布 MCDU-50 冷却液分配单元，制冷量最高 1.7MW，称支持 GB200 这类平台。新闻稿没有说通过了英伟达认证。'},
  s166:{t:'DCX and Wilo sign a cooperation agreement',p:'DCX 官网',d:'2026-04-03',u:'https://www.dcx.eu/blog/dcx-wilo-group-cooperation',k:'官方',sum:'液冷厂商 DCX 与水泵厂威乐签合作协议，DCX 的设施级分配单元全线用威乐的水泵和变频器。没有提英伟达。'},
  s167:{t:'NVIDIA to Unveil GB300 at GTC, with Shipment Reportedly to Begin in May, Driving Cooling Demands',p:'TrendForce 转述经济日报',d:'2025-03-10',u:'https://www.trendforce.com/news/2025/03/10/news-nvidia-to-unveil-gb300-at-gtc-with-shipment-reportedly-to-begin-in-may-driving-cooling-demands/',k:'媒体',sum:'转述经济日报：GB300 用更多冷板，快接头用量可能是 GB200 的四倍。富世达已开始量产 GB200 和 GB300 用的快接头。'},
  s168:{t:'OCP-Compliant Liquid Cooling Quick Disconnects: Standardize Faster, Maintain Smarter',p:'安费诺工业官网',d:'2025-11-06',u:'https://amphenol-industrial.com/ocp-compliant-liquid-cooling-quick-disconnects/',k:'官方',sum:'安费诺工业的液冷快接头扩到五个系列：BMQC、LQC、MQD、UQD、UQDB。页面没有提英伟达。'},
  s169:{t:'nVent Expands Data Center Liquid Cooling Capacity',p:'nVent 新闻稿',d:'2026-07-31',u:'https://investors.nvent.com/press-releases/press-release-details/2026/nVent-Expands-Data-Center-Liquid-Cooling-Capacity/default.aspx',k:'官方',sum:'nVent 三年内第三次扩充数据中心液冷产能，在明尼苏达州新增 16 万平方英尺厂房，累计新增超过 40 万平方英尺，2027 年上半年投产。'},
  s170:{t:'Kaori Breaks Ground on NT$3.25 Billion Taiwan Manufacturing Hub',p:'Refindustry',d:'2026-06-25',u:'https://refindustry.com/news/kaori-breaks-ground-on-nt-3-25-billion-taiwan-manufacturing-hub/',k:'媒体',sum:'高力在桥头科学园区动工建新厂，投资最高 32.5 亿新台币，用于换热器、热管理和燃料电池业务，建成后产能超过现有全部厂区之和。'},
  s171:{t:'Samsung SDI Supplies AI Data Center Battery Cells to Taiwan’s Simplo Technology',p:'The Elec',d:'2026-07-05',u:'https://www.thelec.net/news/articleView.html?idxno=11952',k:'媒体',sum:'三星 SDI 向新普供应备援单元用的 NCA 圆柱电芯。新普组装后交给亚马逊、Meta 等北美科技公司。两家公司都没有确认客户，文中没有提英伟达。'},
  s172:{t:'[SDI Focus] BBU Batteries: The Rising Star of the AI Era',p:'三星 SDI 官网',d:'2025-08-26',u:'https://news.samsungsdi.com/global/articleView?seq=307',k:'官方',sum:'三星 SDI 称备援单元目前主要用 18650 圆柱电芯，21700 的应用会逐步扩大，需求随备援单元市场增长。'},
  s173:{t:'Molicel S Series Engineered for Ultimate Safety in BBUs, Data Centers, and AI computing',p:'能元科技新闻稿',d:'2025-05-08',u:'https://www.molicel.com/newsroom/molicel-s-series-engineered-for-ultimate-safety-in-bbus-data-centers-and-ai-computing/',k:'官方',sum:'能元科技的 S 系列 18650 和 21700 电芯专为备援单元设计，自称已向主要云厂商出货，没有具名。文中提到 GB300 只是作为功耗背景。'},
  s174:{t:'Samsung SDI to Start Mass Production of BBU Battery Cells in Malaysia in July',p:'The Elec',d:'2026-04-24',u:'https://www.thelec.net/news/articleView.html?idxno=6792',k:'媒体',sum:'业内消息：三星 SDI 2026 年 7 月在马来西亚工厂量产备援单元用的新款 21700 电芯，据称在与亚马逊、Meta、谷歌洽谈。'},
  s175:{t:'TI unveils complete 800 VDC power architecture for future generation AI data centers with NVIDIA',p:'德州仪器新闻稿',d:'2026-03-16',u:'https://www.ti.com/en-us/about-ti/newsroom/news-releases/2026/2026-03-16-ti-unveils-complete-800-vdc-power-architecture-for-future-generation-ai-data-centers-with-nvidia',k:'官方',sum:'德州仪器按英伟达 800V 参考设计发布整套方案：从 800V 到 GPU 核心只要两级变换，其中 800V 转 6V 的母线变换器峰值效率 97.6%。'},
  s176:{t:'Power Integrations Details 1250 V and 1700 V PowiGaN Technology for Next-Generation 800 VDC AI Data Centers',p:'Power Integrations 新闻稿',d:'2025-10-13',u:'https://investors.power.com/news/news-details/2025/Power-Integrations-Details-1250-V-and-1700-V-PowiGaN-Technology-for-Next-Generation-800-VDC-AI-Data-Centers/default.aspx',k:'官方',sum:'Power Integrations 称在与英伟达合作推进 800V 直流和兆瓦级机柜，并介绍 1250V 和 1700V 的氮化镓器件。'},
  s177:{t:'Navitas collaborates with NVIDIA on 24kW, 800V-to-12V power delivery board',p:'Semiconductor Today',d:'2026-10-13',u:'https://www.semiconductor-today.com/news_items/2026/oct/navitas-131026.shtml',k:'媒体',sum:'纳微与英伟达合作开发 24kW 的 800V 转 12V 供电板，单级变换，原边用 16 颗 650V 氮化镓器件，堆叠半桥拓扑。'},
  s178:{t:'Advancing 800 VDC architectures with all-GaN technology',p:'Power Electronics Magazine（英诺赛科署名文章）',d:'2026-03-19',u:'https://powerelectronicsmagazine.net/article/123816/Advancing_800_VDC_architectures_with_all-GaN_technology',k:'官方',sum:'英诺赛科工程师署名的技术文章，自述在与英伟达合作开发从 800V 到 GPU 的全氮化镓变换方案。杂志没有另行求证。'},
  s179:{t:'China’s Megmeet Goes Limit Up After Becoming Parts Supplier for Nvidia’s Blackwell Chip',p:'第一财经英文版',d:'2024-10-18',u:'https://www.yicaiglobal.com/news/chinas-megmeet-soars-by-limit-after-becoming-nvidias-new-computing-system-power-supplier',k:'媒体',sum:'麦格米特宣布将为英伟达 Blackwell GB200 提供电源系统和方案，供货量以协议为准。本站只取供货关系。'},
  s180:{t:'How New GB300 NVL72 Features Provide Steady Power for AI',p:'英伟达技术博客',d:'2025-07-28',u:'https://developer.nvidia.com/blog/how-new-gb300-nvl72-features-provide-steady-power-for-ai/',k:'官方',sum:'GB300 NVL72 的电源模块内置储能：约一半体积是电解电容，折合每颗 GPU 65 焦耳，可把电网看到的峰值需求降低最多 30%。电源由英伟达与光宝共同设计。'},
  s181:{t:'ASUS AI Pod NVIDIA GB300 NVL72 at NVIDIA GTC 2025',p:'ServeTheHome',d:'2025-04-07',u:'https://www.servethehome.com/asus-ai-pod-nvidia-gb300-nvl72-at-nvidia-gtc-2025/',k:'拆解',sum:'GTC 2025 现场看华硕的 GB300 NVL72：每个托盘 4 个 B300 模块和 2 颗 Grace，CPU 旁边是最高 1.6Tbps 的 ConnectX-8；整柜 18 个计算托盘、9 个交换托盘、4 个线缆盒。'},
  s182:{t:'Nvidia postpones disruptive new SOCAMM memory tech',p:'Tom’s Hardware',d:'2025-05-15',u:'https://www.tomshardware.com/pc-components/gpus/nvidia-postpones-socamm-technology-originally-planned-for-blackwell-ultra-gb300-now-scheduled-for-rubin-rubin-ultra',k:'媒体',sum:'据称英伟达把 SOCAMM 内存推迟到 Rubin；GB300 原定用代号 Cordelia 的新板，后来改回现有的 Bianca 板。均为转述，未获官方确认。'},
  s183:{t:'The NVIDIA Rubin NVL576 Kyber Midplane is Huge',p:'ServeTheHome',d:'2025-03-27',u:'https://www.servethehome.com/the-nvidia-rubin-nvl576-kyber-midplane-is-huge/',k:'拆解',sum:'GTC 2025 展出的 Kyber 机架：英伟达打算取消线缆盒，改用中板，板上 18 列 4 行连接器；风扇和电源移到机柜外。'},
  s184:{t:'NVIDIA Launches Next-Generation Rubin AI Compute Platform at CES 2026',p:'ServeTheHome',d:'2026-01-05',u:'https://www.servethehome.com/nvidia-launches-next-generation-rubin-ai-compute-platform-at-ces-2026/',k:'媒体',sum:'Rubin 平台：每颗 GPU 配最多 288GB 的 HBM4，NVLink 带宽 3.6 TB/s；托盘改成完全无线缆的模块化设计，组装时间从 100 分钟降到 6 分钟。'},
  s185:{t:'NVIDIA Vera Rubin POD: Seven Chips, Five Rack-Scale Systems, One AI Supercomputer',p:'英伟达技术博客',d:'2026-03-16',u:'https://developer.nvidia.com/blog/nvidia-vera-rubin-pod-seven-chips-five-rack-scale-systems-one-ai-supercomputer/',k:'官方',sum:'Vera Rubin NVL72：72 颗 GPU、36 颗 CPU、18 个计算托盘、9 个交换托盘，约 4,000 磅；45°C 温水进液，液冷母排 5,000A；托盘无线缆、无软管、无风扇；每颗 GPU 400 焦耳储能。'},
  s186:{t:'DGX GB Rack Scale Systems User Guide: Hardware',p:'英伟达官方文档',d:'2026-09-17',u:'https://docs.nvidia.com/dgx/dgxgb200-user-guide/hardware.html',k:'官方',sum:'英伟达 DGX 机柜硬件手册：18 个 1RU 计算托盘，9 个 1RU 交换托盘，8 个电源架各 6 个 5.5kW 模块，整柜约 120kW。网卡 GB200 用 ConnectX-7 400G，GB300 用 ConnectX-8 800G。日期为页面最后更新日。'}
});
(function(){
  const P=(lv,id)=>LEVELS[lv].parts.find(p=>p.id===id);
  const add=(p,name,...row)=>{ if(!p.sup.find(s=>s[0]===name)) p.sup.push([name,...row]); };
  const rep=(p,...ids)=>ids.forEach(i=>{ if(!p.rep.includes(i)) p.rep.push(i); });
  let p;

  /* 冷却液分配单元 */
  p=P('cdu','cabinet');
  p.facts.push(['尼得科与 Supermicro 共同开发的 4U、250kW 柜内冷却液分配单元 2024 年 12 月开始出货，面向装 GB200 的 NVL72 系统。','s163'],
    ['尼得科在泰国大城府量产，到 2024 年 11 月底累计出货 5,000 台。','s164'],
    ['Motivair 的 MCDU-50 制冷量最高 1.7MW，新闻稿称支持 GB200 这类平台，没有说通过认证。','s165'],
    ['nVent 三年内第三次扩充液冷产能，累计新增超过 40 万平方英尺厂房。新闻稿没有点名英伟达。','s169']);
  add(p,'尼得科 Nidec','日本','250kW 柜内机，与 Supermicro 共同开发','A',['s163','s164']);
  add(p,'Motivair','美国','1.7MW 机型，自称支持 GB200 类平台','B',['s165']);
  add(p,'nVent','美国','液冷设备，扩产中，未点名英伟达','B',['s169']);
  rep(p,'s163','s164','s165','s169');
  p=P('cdu','pump');
  p.facts.push(['水泵厂威乐与液冷厂商 DCX 签了合作协议，DCX 的设施级分配单元全线用威乐的水泵和变频器。','s166'],
    ['DCX 的技术负责人说，靠威乐的泵，单台分配单元做到了 8MW 制冷量。','s166'],
    ['尼得科以马达起家，自己做整机。它的新闻稿没有说泵是不是自产。','s163']);
  add(p,'威乐 Wilo','德国','水泵与变频器，供 DCX；未点名英伟达','B',['s166']);
  rep(p,'s166','s163');
  p.take='水泵终于有了一个能核实的具名来源：德国威乐，供的是欧洲液冷厂 DCX。但这条线没有连到英伟达的机柜上。台达、Vertiv 这些主力厂商的泵是自己做还是外购，仍然没有公开出处。';
  p=P('cdu','hx');
  p.facts.push(['高力 2026 年 6 月在桥头科学园区动工建新厂，投资最高 32.5 亿新台币，用于换热器和热管理业务，建成后产能超过现有全部厂区之和。','s170']);
  add(p,'高力 Kaori','台湾','板式换热器，扩产中','B',['s170']);
  rep(p,'s170');

  /* 分歧管与快接头 */
  p=P('manifold','uqd_m');
  p.facts.push(['TrendForce 转述经济日报：GB300 用更多冷板，快接头用量可能是 GB200 的四倍。','s167'],
    ['同一篇报道：富世达已开始量产 GB200 和 GB300 用的快接头，Global Tek 的 GB300 快接头在开发收尾阶段。','s167'],
    ['安费诺工业的液冷快接头扩到五个系列，其中有 UQD 和 UQDB。页面没有提英伟达。','s168']);
  add(p,'安费诺工业 Amphenol Industrial','美国','五个系列的液冷快接头，未点名英伟达','B',['s168']);
  rep(p,'s167','s168');
  p=P('rack','manifold');
  p.facts.push(['TrendForce 转述经济日报：GB300 的快接头用量可能是 GB200 的四倍。','s167']);
  rep(p,'s167');

  /* 备援与电容架 */
  p=P('bbu','cells');
  p.facts.push(['三星 SDI 称备援单元目前主要用 18650 圆柱电芯，21700 的应用会逐步扩大。','s172'],
    ['The Elec：三星 SDI 向新普供应 NCA 圆柱电芯，新普组装成备援单元后交给亚马逊、Meta 等北美公司。两家都不确认客户，文中没有提英伟达。','s171'],
    ['The Elec：三星 SDI 2026 年 7 月在马来西亚量产备援单元专用的新款 21700 电芯。','s174'],
    ['能元科技的 S 系列电芯专为备援单元设计，自称已向主要云厂商出货，没有具名。','s173']);
  add(p,'三星 SDI','韩国','圆柱电芯；媒体称供新普','B',['s171','s172','s174']);
  add(p,'新普 Simplo','台湾','电池模组；媒体称供北美云厂商','B',['s171']);
  add(p,'能元科技 Molicel','台湾','圆柱电芯；自称已向云厂商出货','B',['s173']);
  rep(p,'s171','s172','s173','s174');
  p.take='电芯这一层现在有了名字：韩国三星 SDI 和台湾能元做电芯，新普做模组。但公开报道里的买家是亚马逊、Meta 这些云厂商，没有一条说这些电芯装进了英伟达参考设计的备援抽屉。云厂商自己定备援方案，这条链是绕开英伟达的。';
  p=P('bbu','lic');
  p.facts.push(['英伟达技术博客：GB300 NVL72 的电源模块自己就带储能，约一半体积是电解电容，折合每颗 GPU 65 焦耳，可把电网看到的峰值需求降低最多 30%。','s180'],
    ['到 Vera Rubin NVL72，机柜级储能是原来的 6 倍，每颗 GPU 400 焦耳。','s185']);
  rep(p,'s180','s185');
  p=P('bbu','dcdc');
  p.facts.push(['GB300 的电源里新加了充电管理控制器，另有一个“功率燃烧器”，在 GPU 突然空转时把多余的功率耗掉，让电网看到的曲线平滑。','s180']);
  rep(p,'s180');

  /* 电源架 */
  p=P('psu','caps');
  p.facts.push(['英伟达技术博客：GB300 NVL72 的新电源模块约一半体积是储能用的电解电容，折合每颗 GPU 65 焦耳。这套电源是英伟达与光宝共同设计的。','s180'],
    ['博客正文说这项功能也会用到 GB200 NVL72 上。','s180']);
  add(p,'光宝 Lite-On','台湾','与英伟达共同设计带储能的电源模块','A',['s180','s82']);
  rep(p,'s180');
  p=P('psu','module');
  p.facts.push(['麦格米特 2024 年 10 月宣布将为 Blackwell GB200 提供电源系统和方案，供货量以协议为准。','s179'],
    ['英伟达官方硬件手册：8 个电源架各 6 个风冷 5.5kW 模块，输出 50 到 51V 直流，整柜约 120kW。','s186']);
  { const s=p.sup.find(s=>s[0]==='麦格米特'); if(s && !s[4].includes('s179')) s[4].push('s179'); }
  rep(p,'s179','s186');
  p=P('psu','llc');
  p.facts.push(['德州仪器按英伟达 800V 参考设计做的方案：从 800V 到 GPU 核心只要两级变换，其中 800V 转 6V 的母线变换器用氮化镓，峰值效率 97.6%。','s175'],
    ['纳微与英伟达合作的 24kW 供电板把 800V 一级降到 12V，原边 16 颗 650V 氮化镓器件，堆叠半桥拓扑。','s177'],
    ['Power Integrations 称在与英伟达合作推进 800V 直流，器件是 1250V 和 1700V 的氮化镓。','s176'],
    ['英诺赛科的工程师在署名文章里自述，在与英伟达合作开发从 800V 到 GPU 的全氮化镓方案。','s178']);
  add(p,'德州仪器 TI','美国','800V 转 6V 氮化镓母线变换器','A',['s175']);
  add(p,'纳微 Navitas','美国','800V 转 12V 供电板，与英伟达合作','B',['s177']);
  add(p,'Power Integrations','美国','高压氮化镓器件，官宣与英伟达合作','A',['s176']);
  add(p,'英诺赛科 Innoscience','中国大陆','全氮化镓方案，厂商自述与英伟达合作','B',['s178']);
  rep(p,'s175','s177','s176','s178');
  p.take='这一级在 GB200 的 54V 电源架里是谁的器件，没有公开出处。热闹都在下一代：800V 进柜之后，隔离降压这一步成了氮化镓厂商的必争之地，一年里至少四家宣布与英伟达合作。这些是参考设计和合作声明，不是量产订单。';

  /* 计算托盘 */
  p=P('tray','net');
  p.facts.push(['英伟达官方硬件手册：GB200 托盘用 4 张 ConnectX-7 单口 400G 网卡，GB300 换成 4 张 ConnectX-8 单口 800G；两代都是 2 张 BlueField-3。','s186'],
    ['ServeTheHome 在 GTC 2025 现场看到的 GB300 托盘，ConnectX-8 就在 Grace CPU 旁边。','s181']);
  rep(p,'s186','s181');
  p=P('tray','pcb');
  p.facts.push(['Tom’s Hardware 转述：GB300 原定用代号 Cordelia 的新板，后来改回现有的 Bianca 板，据称原因是可靠性。未获官方确认。','s182'],
    ['同一篇：原本要随 GB300 上的 SOCAMM 内存模块，据称推迟到 Rubin。','s182'],
    ['到 Rubin，托盘改成完全无线缆的模块化设计，组装时间从 Blackwell 的 100 分钟降到 6 分钟。','s184']);
  rep(p,'s182','s184');
  p=P('tray','chassis');
  p.facts.push(['英伟达称 Vera Rubin 的计算托盘无线缆、无软管、无风扇。','s185']);
  rep(p,'s185');

  /* 整机柜：下一代的变化 */
  p=P('rack','cartridge');
  p.facts.push(['GB300 NVL72 仍是 4 个线缆盒，每个一千多根线。','s181'],
    ['2025 年 GTC 展出的 Kyber 机架打算取消线缆盒，改用中板，板上 18 列 4 行连接器。','s183'],
    ['英伟达 2026 年 3 月的说法：Vera Rubin NVL72 的机柜背脊仍是最多 4 个预装好的铜缆盒；Kyber 会先随 Vera Rubin Ultra 推出。','s185']);
  rep(p,'s181','s183','s185');
  p=P('rack','power');
  p.facts.push(['英伟达官方硬件手册：8 个电源架各 6 个 5.5kW 模块，整柜约 120kW。','s186'],
    ['GB300 的电源模块内置储能，可把电网看到的峰值需求降低最多 30%。','s180'],
    ['Vera Rubin NVL72 用液冷母排，最大 5,000A。','s185']);
  rep(p,'s186','s180','s185');
  p=P('rack','compute');
  p.facts.push(['Vera Rubin NVL72 沿用 18 个计算托盘加 9 个交换托盘的排法，整柜约 4,000 磅，45°C 温水进液。','s185']);
  rep(p,'s185');
  p=P('sw','asic');
  p.facts.push(['Rubin 一代每颗 GPU 的 NVLink 带宽到 3.6 TB/s，是 Blackwell 的两倍；交换芯片必须液冷。','s184']);
  rep(p,'s184');

  TIMELINE.push(['2024-09-16','rack','Motivair 发布 1.7MW 冷却液分配单元，点名 GB200 类平台。','s165'],
    ['2024-10-18','rack','麦格米特宣布为 GB200 提供电源系统。','s179'],
    ['2024-12-05','rack','尼得科与 Supermicro 共同开发的 250kW 柜内机开始出货。','s163'],
    ['2025-03-10','rack','经济日报称 GB300 的快接头用量可能是 GB200 的四倍。','s167'],
    ['2025-03-27','platform','Kyber 机架在 GTC 亮相，打算用中板取代线缆盒。','s183'],
    ['2025-05-15','tray','媒体称 GB300 改回 Bianca 板，SOCAMM 推迟到 Rubin。','s182'],
    ['2025-07-28','rack','英伟达披露 GB300 电源内置储能，削峰最多 30%。','s180'],
    ['2026-01-05','platform','Rubin 平台在 CES 发布，托盘改为无线缆设计。','s184'],
    ['2026-03-16','platform','英伟达公布 Vera Rubin NVL72 机柜规格：45°C 进液，5,000A 液冷母排。','s185'],
    ['2026-07-05','rack','The Elec 称三星 SDI 向新普供应备援单元电芯。','s171']);
  TIMELINE.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
})();

/* ---- 支线：机柜母排（从电源架的母排夹拆出） ---- */
(function(){
  const L36=['s36'], names=[['贸联 BizLink','台湾'],['Interplex','新加坡'],['安费诺 Amphenol','美国']];
  const part=(id,name,en,qty,blurb,facts,chain,sup,rep,take)=>({id,name,en,qty,blurb,facts,chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup,rep,take});
  LEVELS.busbar={parent:'psu',name:'机柜母排',en:'Rack Busbar · 1,400A',scale:'示意模型，未按真实尺寸',view:[.62,.3,.72],
    intro:'机柜背后竖着的一对铜排，从上到下贯穿整柜。电源架把约 50V 直流送上去，每个托盘再用夹子从上面取电。电压低，电流就大，这一代要走 1,400 安。',
    stats:[['1,400 A','GB200 NVL72 母排额定电流','s53'],['2 倍','相对此前标准','s53'],['200 kg','54V 下 1MW 机柜所需铜母排','s56'],['5,000 A','Vera Rubin NVL72 液冷母排上限','s185']],
    parts:[
     part('bar_p','正极铜排','Positive bar','1 根','一根贯穿机柜的厚铜排，带正电。',
       [['英伟达为 GB200 NVL72 重新设计了母排，支持 1,400 安的电流，是此前标准的 2 倍。','s53'],['电源架输出 50 到 51V 直流，经母排分配到各托盘。','s1'],['券商根据 Computex 2025 英伟达 MGX 展台整理的名单里，1,400A 母排的供应商有安费诺、贸联、台达、鸿海、Interplex、领裕、TE。','s36']],
       ['电解铜、镀层','铜排冲压、折弯、电镀','机柜集成'],names.map(n=>[n[0],n[1],'1,400A 机柜母排','B',L36]).concat([['威图 Rittal','德国','机柜集成 1,400A 母排','A',['s39']]]),['s53','s36','s39','s1'],'母排的名单来自券商对展台的整理，说明的是谁有资格供货，不是谁拿到了份额。'),
     part('bar_n','负极铜排','Return bar','1 根','和正极并排的另一根，电流从这里回去。',
       [['照 54V 直流做 1MW 的机柜，要用到 200 公斤铜母排。英伟达把这一点列为转向 800V 的理由之一。','s56']],
       ['电解铜、镀层','铜排加工','机柜集成'],[],['s56'],'铜用得多不是好事。电流再往上走，母排会先撞上重量和空间的墙。'),
     part('insul','绝缘层','Insulation','1 套','夹在两根铜排之间和包在外面的绝缘材料，让正负极贴得很近又不短路。',[],
       ['绝缘薄膜、粉末涂料','叠层压合或喷涂','母排厂'],[],[],'这一项没有查到点名这台机柜的公开出处。'),
     part('clip','母排夹','Busbar clip','多组','托盘尾部的弹片夹子，推进机柜时咬住母排。很多片弹性触指并在一起分摊电流。',[],
       ['铜合金带材、镀银','冲压、电镀、组装','托盘与电源架组装'],[],[],'夹子是整条供电路径上唯一会反复插拔的接触面。由谁供货，本轮没有找到单独的出处。'),
     part('shelf_in','电源架接入段','Shelf feed','8 组','电源架尾部伸出来、接到母排上的那一截铜排。',
       [['8 个电源架，每架 6 个 5.5kW 电源模块，单架输入 33kW；输出 50 到 51V 直流经母排分配。','s1']],
       ['铜材','铜排加工','电源架厂'],[],['s1'],'接入段跟着电源架走，一般由电源厂自己配。'),
     part('cover','防触碰护罩','Safety cover','1 套','罩在母排外面的塑料件，防止维护时碰到带电的铜。',[],
       ['阻燃工程塑料','注塑','机柜集成'],[],[],'没有查到具名的公开出处。'),
     part('mount','绝缘支座','Insulating mounts','若干','把母排固定在机柜立柱上，同时和机柜隔开。',[],
       ['绝缘复合材料','模压','机柜集成'],[],[],'没有查到具名的公开出处。'),
     part('sense','电流与温度传感','Current & temperature sensing','若干','盯着母排上走了多少电、有没有哪一段发热。',[],
       ['电流传感器、热敏元件','传感器模组','机柜管理'],[],[],'没有查到点名这台机柜的公开出处。'),
     part('coolant','液冷母排（下一代）','Liquid-cooled busbar','示意','在铜排里或铜排旁走冷却液，把同样截面能走的电流提上去。这一代没有，画在这里是为了对照。',
       [['Vera Rubin NVL72 用液冷母排，最大 5,000A。','s185'],['台达的 800V 方案包含电网侧的固态变压器、大容量母线槽和液冷母排。','s136']],
       ['铜材、冷却流道、快接头','液冷母排','下一代机柜'],[['台达 Delta','台湾','800V 方案中的液冷母排（自述）','A',['s136']]],['s185','s136'],'从 1,400 安到 5,000 安，母排从一块铜变成了一个要接水的部件，这是它第一次进入液冷回路。')]};
  ORDER.push('busbar');
  LEVELS.psu.parts.find(p=>p.id==='busclip').drill='busbar';
})();

/* ---- 支线：电源模块内部（从电源架的电源模块拆出） ---- */
(function(){
  const part=(id,name,en,qty,blurb,facts,chain,sup,rep,take)=>({id,name,en,qty,blurb,facts,chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup,rep,take});
  const none='这一代模块里这个位置用了谁家的器件，没有查到能逐条核实的公开出处。';
  LEVELS.psumod={parent:'psu',name:'电源模块内部',en:'5.5kW PSU · inside',scale:'示意模型，通用电路结构，不代表某一家的设计',view:[.5,.55,.68],
    intro:'把一个 5.5kW 的电源抽屉打开。交流电从一头进，先滤波，再整成几百伏直流存进电容，然后经变压器降到约 50V 从另一头出去。这里画的是这类电源的通用结构。各家实际的拓扑和用料大多没有公开。',
    stats:[['5.5 kW','单模块功率','s186'],['50–51 V','输出电压','s186'],['97.5%','Flex 规格表的峰值效率','s141'],['约一半','GB300 新模块里储能电容占的体积','s180']],
    parts:[
     part('emi','输入滤波与保护','EMI filter & fusing','1 组','交流电进门的第一道。保险丝防短路，滤波器把开关噪声挡在模块里面，不让它倒灌回电网。',
       [['Flex 规格表：电源架接三相 346 到 480V 交流输入。','s141']],['共模电感、安规电容、保险丝','滤波电路','电源模块'],[],['s141'],none),
     part('pfc_l','功率因数校正电感','PFC inductor','1 至数个','一个绕着粗铜线的磁环。和后面的开关管配合，把输入电流的波形整得和电压同步。',[],
       ['磁粉芯、漆包线','电感绕制','电源模块'],[],[],none),
     part('pfc_sw','校正级开关管','PFC switches','1 组','每秒开关几万到几十万次的功率器件，背在散热片上。这个位置现在多用碳化硅或氮化镓。',
       [['英伟达为下一代 800V 架构点名的功率芯片伙伴有 10 家：ADI、英飞凌、英诺赛科、MPS、纳微、安森美、瑞萨、罗姆、意法、德州仪器。','s56'],
        ['安森美 2025 年 7 月宣布与英伟达合作支持 800V 直流，称硅和碳化硅都用。','s142'],
        ['德州仪器 2025 年 10 月发布 30kW 服务器电源参考设计，并再次确认与英伟达合作开发 800V 器件。','s152']],
       ['碳化硅、氮化镓晶圆','功率器件封装','电源模块'],
       [['安森美 onsemi','美国','硅与碳化硅功率器件，官宣与英伟达合作 800V（下一代）','A',['s142']],['德州仪器 TI','美国','30kW 电源参考设计，面向下一代','A',['s152']]],['s56','s142','s152'],
       '点名的都是为 2027 年的 800V 架构，不是这一代 5.5kW 模块的用料清单。'+none),
     part('bulk','母线电解电容','Bulk capacitors','一排','模块里的小水库。交流电过零的瞬间靠它撑住输出，负载突然跳变时也靠它垫一下。',
       [['英伟达技术博客：GB300 NVL72 的新电源模块约一半体积是储能用的电解电容，折合每颗 GPU 65 焦耳。这套电源是英伟达与光宝共同设计的。','s180'],
        ['博客正文说这项功能也会用到 GB200 NVL72 上。','s180']],
       ['铝箔、电解液','铝电解电容','电源模块'],[['光宝 Lite-On','台湾','与英伟达共同设计带储能的电源模块','A',['s180']]],['s180'],
       'AI 负载忽高忽低，英伟达的办法是往电源里塞更多电容，把波动在柜内吃掉。电容本身由谁供货，博客没有说。'),
     part('llc_tx','隔离变压器','Isolation transformer','1 至 2 个','用高频变压器把几百伏降到约 50V，同时把输入和输出在电气上隔开。',
       [['英伟达官方硬件手册：电源模块输出 50 到 51V 直流。','s186'],['瑞萨的氮化镓变换器用 LLC DCX 拓扑，效率最高 98%，工作电压 48V 到 400V，可堆叠到 800V。','s150']],
       ['铁氧体磁芯、利兹线或平面绕组','变压器绕制','电源模块'],[],['s186','s150'],'瑞萨这条说的是它自己的方案，用来说明这一级常见的拓扑。'+none),
     part('sr','同步整流与输出铜排','Sync rectifier & output','1 组','变压器后面的一排低压大电流开关管，把交流再整回直流，经铜排送到模块尾部。',
       [['Flex 规格表（GB200 NVL72 档）：整架 50V 输出、760A；GB300 档是 670A。','s141']],
       ['低压功率器件、铜排','整流电路','电源模块'],[],['s141'],none),
     part('ctrl','数字控制板','Control board','1 块','一块小子板，上面的控制芯片管着两级开关怎么动，也负责和架子通信。',
       [['Flex 的 GB200 电源架用 RS-485 上的 MODBUS 通信，架级控制器支持 Redfish；GB300 档改成了以太网。','s141']],
       ['数字控制芯片、隔离驱动','控制板贴装','电源模块'],[],['s141'],none),
     part('fan','风扇','Fan','1 至 2 个','电源模块还是风冷，自己带风扇，从前往后吹。',
       [['英伟达官方硬件手册：8 个电源架各 6 个风冷 5.5kW 模块。','s186'],['Flex 规格表写明电源架靠模块自带的风扇散热。','s141']],
       ['电机、轴承、扇叶','散热风扇','电源模块'],[],['s186','s141'],'整柜液冷了，电源还在吹风。风扇的具名供应商没有查到公开出处。'),
     part('conn','尾部连接器','Rear connector','1 个','模块推进架子时插上的那一头，电和信号都从这里走。',[],
       ['铜合金、镀层','电源连接器','电源架'],[],[],none),
     part('case','外壳','Enclosure','1 套','钣金外壳加把手，1U 高，可以带电插拔。',
       [['Flex 规格表：整架尺寸 44×465×766 毫米，装 6 个模块。','s141']],
       ['镀锌钢板','钣金冲压','电源模块'],[],['s141'],'外壳不值钱，但 1U 的高度把里面所有器件的个头都限死了。')]};
  ORDER.push('psumod');
  LEVELS.psu.parts.find(p=>p.id==='module').drill='psumod';
})();

/* 第六批补查（2026-11-30 回看原文后写入）。 */
Object.assign(SRC,{
 s187:{t:'Open Compute Project (OCP) ORv3 Vertical DC Busbars 数据表',p:'Legrand',d:'未标日期',u:'https://assets.legrand.com/webf/ldcs/LDCS_OCP%20-%20ORv3%20Busbar%20Data%20Sheet_R1_V2441.pdf',k:'官方',sum:'罗格朗的 ORv3 竖直直流母排有 400A、700A、1400A 和液冷 5000A 四档；1400A 一档写明支持 NVIDIA MGX 架构。'},
 s188:{t:'Rack Busbar 产品页',p:'贸联 BizLink',d:'未标日期',u:'https://www.bizlinktech.com/products/rack-busbar',k:'官方',sum:'机柜母排支持 48 到 54V 直流，额定电流 300A、600A、1200A、1400A。产品正文没有点名英伟达。'},
 s189:{t:'Direct Liquid Cooling Rack Busbar 产品页',p:'贸联 BizLink',d:'未标日期',u:'https://www.bizlinktech.com/products/direct-liquid-cooling-rack-busbar',k:'官方',sum:'直接液冷的机柜母排，自述散热好于传统风冷母排；44OU 高度压降小于 0.1V，建议流量 0.15 到 5 升每分钟。页面没给电流档，也没有点名英伟达。'},
 s190:{t:'1400A Rack Busbar 产品页',p:'Interplex',d:'未标日期',u:'https://interplex.com/interplex-on-nvidia-mgx-ecosystem/1400a-rack-busbar/',k:'官方',sum:'1400A 机柜母排，导体镀银，44OU/48U 机柜用的整体尺寸 35×87×2196 毫米，自述同时符合 ORV3 与 MGX 规范。'},
 s191:{t:'1RU Chassis for NVIDIA GB200 NVL72 产品页',p:'Interplex',d:'未标日期',u:'https://interplex.com/interplex-on-nvidia-mgx-ecosystem/1ru-chassis-for-nvidia-gb200-nvl72/',k:'官方',sum:'面向 GB200 NVL72 的 1RU 机箱。背板接口列了母排夹、高速背板接口和快接头；附带 M.2、HMC、BMC 的支架。'},
 s192:{t:'Open Rack V3 HPR 2000A DC Power Output Connector Design Specification Rev 1.0.0',p:'Open Compute Project（作者署 Meta）',d:'2026-06-23',u:'https://www.opencompute.org/documents/ocp-orv3-hpr-2000a-dc-power-output-connector-rev1-0-0-final-pdf/',k:'官方',sum:'OCP 的开放规范，定义 HPRv2 72kW/100kW 电源架与 HPRv3 竖直母排之间的 2000A 接口，母排正负极直流电阻各不超过 20 微欧。文中没有提到英伟达。'},
 s193:{t:'RA4401-72N1 / NVIDIA GB200 NVL72 Liquid Cooled Rack 数据表',p:'和硕 Pegatron',d:'未标日期',u:'https://svr.pegatroncorp.com/SpecFile/PEGATRON_RA4401-72N1_DS_2025v1.pdf',k:'官方',sum:'和硕的 GB200 NVL72 整柜数据表：48U MGX 机柜、1400A 母排、9 台 NVLink 交换机、3 台 SN2201 管理交换机、6 个 33kW 电源架、AST2600 BMC。'},
 s194:{t:'Vertiv PowerDirect 3000 33kW Power Shelf for NVIDIA GB200 and GB300 platforms 数据表（R07/26）',p:'Vertiv',d:'2026-07',u:'https://www.vertiv.com/4a904f/globalassets/shared/vertiv-powerdirect-in-rack-33kw-gb200-300_datasheet_na-english_dc-00606.pdf',k:'官方',sum:'每架 6 个可热插拔的 5.5kW 模块加一个电源管理控制器；每个模块内另有储能；满载保持时间 20 毫秒，GB300 档另标 150 焦耳储能；50% 到 100% 负载效率高于 96.5%。'},
 s195:{t:'NVIDIA Blackwell Architecture 产品页',p:'NVIDIA',d:'未标日期',u:'https://www.nvidia.com/en-sg/data-center/technologies/blackwell-architecture/',k:'官方',sum:'Blackwell GPU 有 2,080 亿个晶体管，用定制的台积电 4NP 工艺；所有 Blackwell 产品都是两颗光罩极限的裸片用 10 TB/s 的片间互连合成一颗 GPU。'},
 s196:{t:'Inside NVIDIA Blackwell Ultra: The Chip Powering the AI Factory Era',p:'NVIDIA Technical Blog',d:'2025-08-22',u:'https://developer.nvidia.com/blog/inside-nvidia-blackwell-ultra-the-chip-powering-the-ai-factory-era/',k:'官方',sum:'Blackwell Ultra 由两颗光罩尺寸的裸片经 NV-HBI 相连，2,080 亿晶体管，台积电 4NP；每颗 GPU 配 288GB HBM3e；最大功耗最高 1,400W，Blackwell 是最高 1,200W。'},
 s197:{t:'SN2201 and SN2201_M 1G Management Switch Systems User Manual · Specifications',p:'NVIDIA',d:'2026-05-26',u:'https://networking-docs.nvidia.com/sn2201hw/specifications',k:'官方',sum:'SN2201 有 48 个 1GbE RJ45 口和 4 个 100GbE QSFP28 口。SN2201_M 一型输入 40 到 60V 直流，安装方式写的是 19 英寸 MGX 机柜（母排）。'},
 s198:{t:'NVIDIA Spectrum Ethernet Switches Product Guide',p:'Lenovo Press',d:'2026-10-16',u:'https://lenovopress.lenovo.com/lp2451-nvidia-spectrum-ethernet-switches',k:'官方',sum:'联想的产品指南把 SN2201 称作为带外管理优化的接入层 1GbE 交换机。'},
 s199:{t:'AMI Achieves NVIDIA Qualified Software and System Test Suite Compliance for NVIDIA GB200 and GB300 NVL72',p:'AMI',d:'2025-09-08',u:'https://www.ami.com/resources/ami-achieves-nvidia-qualified-software-and-system-test-suite-compliance-for-nvidia-gb200-and-gb300-nvl72-exascale-computer-with-aptio-and-megarac-firmware/',k:'官方',sum:'AMI 称其 Aptio V 与 MegaRAC SP-X 固件在 GB200 与 GB300 NVL72 上通过了英伟达的合格软件与系统测试套件。'},
 s200:{t:'King Slide posts record revenue in second quarter',p:'Taipei Times',d:'2026-07-07',u:'https://www.taipeitimes.com/News/biz/archives/2026/07/07/2003860333',k:'媒体',sum:'报道称川湖的主要客户包括英伟达和大型云服务商，在 AI 服务器导轨上占全球七到八成份额。份额数字是记者行文，没有给出处。'},
 s201:{t:'南俊国际取得英伟达推荐供应商认证的报道',p:'Taipei Times',d:'2024-08-22',u:'https://www.taipeitimes.com/News/biz/archives/2024/08/22/2003822571',k:'媒体',sum:'南俊国际在法说会上称已取得英伟达的推荐供应商名单认证；报道称它将和川湖一起成为 GB200 服务器的第二家导轨供应商。'},
 s202:{t:'Repon Rail Solutions for NVIDIA GB200/300 and Vera Rubin Platforms',p:'富世达旗下 Repon（厂商新闻）',d:'2026-06-01',u:'https://repon.com.tw/new?id=1780289985',k:'官方',sum:'Repon 称为 GB200/300 NVL72 和 Vera Rubin NVL72 平台提供兼容 MGX 的导轨。'},
 s203:{t:'Chenbro launches Nvidia MGX server chassis solutions',p:'勤诚 Chenbro',d:'2024-12-24',u:'https://www.chenbro.com/en-US/news/release/676a44c0541c781f14716734',k:'官方',sum:'勤诚称提供兼容 GB200 NVL72 与 NVL36 机柜的 1U、2U 计算托盘机箱。'},
 s204:{t:'Chenbro Showcases Latest AI Server Chassis Solutions at NVIDIA GTC 2025',p:'勤诚 Chenbro',d:'2025-03-19',u:'https://www.chenbro.com/en-US/news/release/2025GTC',k:'官方',sum:'勤诚在 GTC 2025 展出面向 GB300 与 GB200 NVL72 的计算托盘机箱。'},
 s205:{t:'Chenbro Reinforces NVIDIA MGX Support, Achieving Full Chassis-to-Rack AI Deployment Coverage',p:'勤诚 Chenbro',d:'2026-05-29',u:'https://www.chenbro.com/en-US/news/release/6a30106741048fe746417ae3',k:'官方',sum:'勤诚称把 MGX 支持从单个机箱扩到整柜一级，并覆盖从 GB200/300 到 Vera Rubin 的换代。'},
 s206:{t:'NVIDIA fixes design flaw in Blackwell AI chips',p:'Techerati',d:'2024-10-24',u:'https://www.techerati.com/news-hub/nvidia-fixes-design-flaw-in-blackwell-ai-chips/',k:'媒体',sum:'转引路透社：黄仁勋说 Blackwell 有一处设计缺陷导致良率偏低，责任百分之百在英伟达，已经修好。'},
 s207:{t:'NVIDIA Grace CPU Superchip Architecture In Depth',p:'NVIDIA Technical Blog',d:'2023-01-20',u:'https://developer.nvidia.com/blog/nvidia-grace-cpu-superchip-architecture-in-depth/',k:'官方',sum:'Grace CPU Superchip 由两颗 72 核的 Grace 经 NVLink-C2C 相连，共 144 个 Neoverse V2 核心，最多 960GB 带纠错的 LPDDR5X；片内网格的对分带宽超过 3.2 TB/s。'},
 s208:{t:'Micron Unveils LPDDR5 SOCAMM for NVIDIA GB300, Reportedly Ahead of Rivals',p:'TrendForce',d:'2025-03-26',u:'https://www.trendforce.com/news/2025/03/26/news-micron-unveils-lpddr5-socamm-for-nvidia-gb300-reportedly-ahead-of-rivals/',k:'机构',sum:'美光称与英伟达共同开发的 SOCAMM 支持 GB300。转引《韩国先驱报》称美光已宣布量产，早于 SK 海力士；SK 海力士在 GTC 展出样品，三星此前称在和客户验证。'},
 s209:{t:'SOCAMM Ignites a New Memory War After HBM — Samsung and SK hynix Join the Race',p:'TrendForce',d:'2025-07-23',u:'https://www.trendforce.com/news/2025/07/23/news-socamm-ignites-a-new-memory-war-after-hbm-samsung-and-sk-hynix-join-the-race/',k:'机构',sum:'按美光的说法，SOCAMM 带宽是传统 RDIMM 的 2.5 倍以上，功耗约三分之一，尺寸 14×90 毫米；三星和 SK 海力士也在加入。'},
 s210:{t:'Micron set to supply SOCAMM chips to Nvidia ahead of Samsung, SK Hynix',p:'KED Global',d:'2025-06-10',u:'https://www.kedglobal.com/korean-chipmakers/newsView/ked202506100008',k:'媒体',sum:'报道称英伟达选美光做 SOCAMM 的首家供应商；三家内存厂都受托做了样品，三星和 SK 海力士尚未拿到认证。'},
 s211:{t:'AI semiconductor market shifts focus from HBM to low-power DRAM module Socamm2',p:'Korea JoongAng Daily',d:'2026-03-11',u:'https://www.koreajoongangdaily.com/business/ai-semiconductor-market-shifts-focus-from-hbm-to-low-power-dram-module-socamm2/12614719',k:'媒体',sum:'三家内存厂的 SOCAMM2 竞争进到 256GB 一档：美光先送出 256GB 客户样品，三星和 SK 海力士的主力是 192GB。'},
 s212:{t:'Panasonic Plant Fire Reportedly Puts 4% of Global High-End CCL Supply at Risk; Taiwan Makers Eye Order Shifts',p:'TrendForce',d:'2026-11-05',u:'https://www.trendforce.com/news/2026/11/05/news-panasonic-plant-fire-reportedly-puts-4-of-global-high-end-ccl-supply-at-risk-taiwan-makers-eye-order-shifts/',k:'机构',sum:'松下台湾湖口厂 11 月 4 日起火，转引台媒称约影响全球 4% 的高阶铜箔基板供应。该厂做的等级两家台媒说法不一。台光电在开发 M10 级材料，台燿推出了石英布材料。'},
 s213:{t:'Nvidia CEO says orders for 3.6 million Blackwell GPUs exclude Meta',p:'路透社（The Star 转载）',d:'2025-03-20',u:'https://www.thestar.com.my/tech/tech-news/2025/03/20/nvidia-ceo-says-orders-for-36-million-blackwell-gpus-exclude-meta',k:'媒体',sum:'黄仁勋在分析师问答上说，前四大云厂商订了至多 360 万颗 Blackwell GPU，这个数不含 Meta，也不含较小的云厂商和初创公司。'},
 s214:{t:'NVIDIA Q1 FY2026 Earnings Call 文字稿',p:'NVIDIA（FactSet 整理）',d:'2025-05-28',u:'https://s201.q4cdn.com/141608511/files/doc_financials/2026/q1/NVDA-Q1-2026-Earnings-Call-28-May-2025-5_00-PM-ET.pdf',k:'官方',sum:'财务长 Kress：大型云厂商平均每家每周部署近 1,000 个 NVL72 机柜，即 7.2 万颗 Blackwell GPU；GB300 本月初开始向主要云厂商送样。'},
 s215:{t:'Investor Presentation Q2 FY26',p:'NVIDIA',d:'2025-09',u:'https://s201.q4cdn.com/141608511/files/doc_financials/2026/q2/NVDA-F2Q26-Quarterly-Presentation-FINAL.pdf',k:'官方',sum:'数据中心要点里写目前每周约生产 1,000 个机柜，预计三季度继续加快；另提到 Mistral AI 第一期用 1.8 万套 Grace Blackwell 系统。'},
 s216:{t:'NVIDIA Q3 FY2027 Earnings Call 文字稿',p:'NVIDIA（Bloomberg 整理）',d:'2026-11-17',u:'https://s201.q4cdn.com/141608511/files/content_files/NVDA-3Q27-Earnings-Transcript.pdf',k:'官方',sum:'电话会上提到 Lambda 在 Supercomputing 26 宣布首个量产部署的英伟达共封装光学交换机，连接超过 1 万颗 GB300 GPU。'}
});
(function(){
  const P=(lv,id)=>LEVELS[lv].parts.find(p=>p.id===id);
  const fact=(p,t,s)=>p.facts.push([t,s]);
  const add=(p,name,region,role,grade,srcs)=>{ const e=p.sup.find(s=>s[0]===name); if(e){ srcs.forEach(x=>{if(!e[4].includes(x))e[4].push(x)}); if(grade<e[3]){e[3]=grade;e[2]=role;} } else p.sup.push([name,region,role,grade,srcs]); };
  const rep=(p,...ids)=>ids.forEach(i=>{if(!p.rep.includes(i))p.rep.push(i)});
  let p;

  /* 母排 */
  p=P('busbar','bar_p');
  fact(p,'罗格朗的数据表：ORv3 竖直直流母排有 400A、700A、1400A 和液冷 5000A 四档，1400A 一档写明支持 NVIDIA MGX 架构。','s187');
  fact(p,'Interplex 产品页：1400A 母排导体镀银，44OU/48U 机柜用的整体尺寸是 35×87×2196 毫米，自述同时符合 ORV3 与 MGX 规范。','s190');
  fact(p,'贸联产品页：机柜母排支持 48 到 54V 直流，额定电流有 300A、600A、1200A、1400A 四档。产品正文没有点名英伟达。','s188');
  fact(p,'和硕的 GB200 NVL72 整柜数据表在机柜图上标的是 1400A 母排。','s193');
  add(p,'罗格朗 Legrand','法国','ORv3 竖直母排，1400A 档自述支持 MGX','A',['s187']);
  add(p,'Interplex','新加坡','1400A 机柜母排，自述符合 MGX 规范','A',['s190']);
  add(p,'贸联 BizLink','台湾','机柜母排，最高 1400A 档','B',['s188']);
  rep(p,'s187','s190','s188','s193');

  p=P('busbar','coolant');
  fact(p,'罗格朗的 ORv3 母排目录里已经有一档液冷 5000A。','s187');
  fact(p,'贸联有直接液冷的机柜母排，自述散热好于传统风冷母排；44OU 高度压降小于 0.1V，建议流量 0.15 到 5 升每分钟。页面没给电流档，也没有点名英伟达。','s189');
  add(p,'罗格朗 Legrand','法国','液冷 5000A 母排（厂商目录）','A',['s187']);
  add(p,'贸联 BizLink','台湾','直接液冷机柜母排，未点名客户','C',['s189']);
  rep(p,'s187','s189');

  p=P('busbar','shelf_in');
  fact(p,'作对照：OCP 在 2026 年 6 月发布了 2000A 电源输出连接器规范，定义 72kW/100kW 电源架与竖直母排之间的接口，母排正负极电阻各不超过 20 微欧，也就是 2000A 下压降最多 40 毫伏。规范由 Meta 的工程师署名，没有提到英伟达。','s192');
  rep(p,'s192');

  /* 电源 */
  p=P('psu','module');
  fact(p,'Vertiv 2026 年 7 月版数据表：每架 6 个可热插拔的 5.5kW 模块加 1 个电源管理控制器，50% 到 100% 负载下效率高于 96.5%。','s194');
  fact(p,'同一份数据表：满载保持时间 20 毫秒；GB300 档的电源架另标 150 焦耳储能，GB200 档没有这一项。','s194');
  add(p,'Vertiv','美国','33kW 电源架，自述在英伟达推荐供应商名单上','A',['s194']);
  rep(p,'s194');
  p=P('psumod','bulk');
  fact(p,'Vertiv 数据表写明每个电源模块内另有储能；GB300 档电源架标 150 焦耳储能，GB200 档只标 20 毫秒保持时间。','s194');
  add(p,'Vertiv','美国','GB300 档电源模块内置储能','A',['s194']);
  rep(p,'s194');
  p=P('rack','power');
  fact(p,'和硕的 GB200 NVL72 数据表写的是 6 个 1U 33kW 电源架，英伟达官方手册写的是 8 个。两份文件数量不一样，本站照录，没有查到解释。',['s193','s186']);
  fact(p,'英伟达参考架构：GB300 NVL72 整柜最高需要 142kW。','s52');
  rep(p,'s193','s194');

  /* 管理网络 */
  p=P('rack','tor');
  fact(p,'英伟达参考架构：每柜 2 台 SN2201 做带外管理；GB300 NVL72 的柜内交换机接在直流母排上，用直流供电。','s52');
  fact(p,'SN2201 有 48 个 1GbE RJ45 口和 4 个 100GbE QSFP28 口；SN2201_M 一型输入 40 到 60V 直流，安装方式写的是 MGX 机柜母排。','s197');
  fact(p,'和硕的 GB200 NVL72 数据表列的是 3 台 SN2201 管理交换机，比英伟达文档多 1 台。','s193');
  fact(p,'联想的产品指南把 SN2201 称作为带外管理优化的接入层交换机。','s198');
  add(p,'英伟达（SN2201）','美国','柜内带外管理交换机','A',['s52','s197']);
  rep(p,'s52','s197','s193','s198');

  /* 机柜、导轨、机箱 */
  p=P('rack','frame');
  fact(p,'和硕的 GB200 NVL72 整柜用 48U 的 MGX 机柜，外形 600×2296×1200 毫米。','s193');
  fact(p,'Taipei Times 2026 年 7 月：川湖的主要客户包括英伟达和大型云服务商，在 AI 服务器导轨上占全球七到八成。份额数字是记者行文，没有给出处。','s200');
  fact(p,'南俊国际 2024 年 8 月在法说会上称已取得英伟达推荐供应商名单认证；报道称它将和川湖一起成为 GB200 服务器的第二家导轨供应商。','s201');
  fact(p,'Repon 2026 年 6 月称为 GB200/300 NVL72 和 Vera Rubin NVL72 提供兼容 MGX 的导轨。','s202');
  fact(p,'勤诚 2026 年 5 月称把 MGX 支持从单个机箱扩到整柜一级。','s205');
  add(p,'和硕 Pegatron','台湾','GB200 NVL72 整柜（RA4401-72N1）','A',['s193']);
  add(p,'川湖 King Slide','台湾','服务器导轨，报道称英伟达是主要客户','B',['s200']);
  add(p,'南俊国际 Nan Juen','台湾','服务器导轨，自述取得英伟达推荐供应商认证','B',['s201']);
  add(p,'Repon','台湾','MGX 兼容导轨（厂商自述）','B',['s202']);
  add(p,'勤诚 Chenbro','台湾','MGX 机箱到整柜（厂商自述）','B',['s205','s203']);
  rep(p,'s193','s200','s201','s202','s205');
  p=P('rack','compute');
  add(p,'和硕 Pegatron','台湾','GB200 NVL72 整柜与计算托盘','A',['s193']);
  rep(p,'s193');

  p=P('tray','chassis');
  fact(p,'勤诚 2024 年 12 月称提供兼容 GB200 NVL72 与 NVL36 机柜的 1U、2U 计算托盘机箱；2025 年 3 月在 GTC 展出面向 GB300 与 GB200 NVL72 的版本。',['s203','s204']);
  fact(p,'Interplex 的 GB200 NVL72 用 1RU 机箱，背板一侧列了三样接口：母排夹、高速背板接口、快接头；附带 M.2、HMC、BMC 的支架。','s191');
  fact(p,'和硕的 GB200 NVL72 数据表写管理芯片是信骅 AST2600。','s193');
  fact(p,'AMI 2025 年 9 月称其 Aptio V 与 MegaRAC SP-X 固件在 GB200 与 GB300 NVL72 上通过了英伟达的合格软件与系统测试套件。','s199');
  add(p,'勤诚 Chenbro','台湾','计算托盘机箱（厂商自述）','B',['s203','s204']);
  add(p,'Interplex','新加坡','GB200 NVL72 用 1RU 机箱','A',['s191']);
  add(p,'信骅 ASPEED','台湾','BMC 芯片 AST2600（见和硕数据表）','B',['s193']);
  add(p,'AMI','美国','BIOS 与 BMC 固件','A',['s199']);
  rep(p,'s203','s204','s191','s193','s199');

  /* CPU 与内存 */
  p=P('tray','cpu');
  fact(p,'英伟达 2023 年的技术博客：Grace CPU Superchip 是两颗 72 核 Grace 经 NVLink-C2C 相连，最多 960GB 带纠错的 LPDDR5X；片内网格的对分带宽超过 3.2 TB/s。','s207');
  fact(p,'和硕的 GB200 NVL72 数据表：每个托盘 960GB LPDDR5X（2×480GB），整柜最多 17TB。','s193');
  fact(p,'美光称与英伟达共同开发的 SOCAMM 内存模块支持 GB300；TrendForce 转引《韩国先驱报》称美光已宣布量产，早于 SK 海力士。同期另有报道说这项技术推迟到 Rubin，两种说法并存。',['s208','s182']);
  fact(p,'按美光的说法，SOCAMM 的带宽是传统 RDIMM 的 2.5 倍以上，功耗约三分之一，尺寸 14×90 毫米。','s209');
  fact(p,'KED Global 2025 年 6 月：英伟达选美光做 SOCAMM 的首家供应商；三星和 SK 海力士也受托做了样品，当时尚未拿到认证。','s210');
  fact(p,'到 2026 年 3 月，竞争进到 256GB 的 SOCAMM2：美光先送出 256GB 客户样品，三星和 SK 海力士的主力是 192GB。','s211');
  add(p,'美光 Micron','美国','LPDDR5X；报道称为 SOCAMM 首家供应商','B',['s208','s210']);
  add(p,'三星电子','韩国','SOCAMM 样品与验证（报道）','C',['s208','s210','s211']);
  add(p,'SK 海力士','韩国','SOCAMM 样品（报道）','C',['s208','s210','s211']);
  rep(p,'s207','s208','s209','s210','s211');

  p=P('tray','pcb');
  fact(p,'2026 年 11 月 4 日松下台湾湖口厂起火。TrendForce 转引《经济日报》称约影响全球 4% 的高阶铜箔基板供应。该厂做什么等级，两家台媒说法不一：一说 M6、M7、M8，一说主要是 M6。报道里英伟达是作为需求方被提到的，没有说它直接受影响。','s212');
  fact(p,'同一篇：台光电在开发 M10 级的 EM-898K4，台燿推出了石英布的 TU-963Q。','s212');
  add(p,'松下 Panasonic','日本','MEGTRON 系列铜箔基板（湖口厂）','B',['s212']);
  add(p,'台光电 EMC','台湾','高阶铜箔基板，在开发 M10 级材料','C',['s212']);
  add(p,'台燿 TUC','台湾','高阶铜箔基板，石英布材料','C',['s212']);
  rep(p,'s212');

  /* 芯片 */
  p=P('pkg','die');
  fact(p,'英伟达在 Hot Chips 2024 的对照表：Blackwell 超过 2,080 亿晶体管、面积超过 1,600 平方毫米、台积电 4NP；Hopper 是超过 800 亿晶体管、814 平方毫米、台积电 4N。','s70');
  fact(p,'英伟达产品页：所有 Blackwell 产品都是两颗光罩极限的裸片用 10 TB/s 的片间互连合成一颗 GPU。','s195');
  fact(p,'Blackwell Ultra 仍是两颗裸片、2,080 亿晶体管、台积电 4NP；最大功耗从 Blackwell 的最高 1,200W 升到最高 1,400W。','s196');
  fact(p,'2024 年 10 月，媒体转引路透社：黄仁勋说 Blackwell 有一处设计缺陷导致良率偏低，责任百分之百在英伟达，已经修好。','s206');
  rep(p,'s70','s195','s196','s206');
  p=P('pkg','hbm');
  fact(p,'Blackwell Ultra 每颗 GPU 配 288GB HBM3e，内存带宽仍是 8 TB/s。','s196');
  rep(p,'s196');
  p=P('sw','asic');
  fact(p,'和硕的 GB200 NVL72 数据表：整柜 9 台第五代 NVLink 交换机，NVLink 总带宽 130 TB/s。','s193');
  rep(p,'s193');

  TIMELINE.push(
   ['2024-10-24','pkg','媒体转引路透社：黄仁勋称 Blackwell 的设计缺陷已修好，责任在英伟达。','s206'],
   ['2024-08-22','rack','南俊国际称取得英伟达推荐供应商认证，做 GB200 服务器导轨。','s201'],
   ['2025-03-19','platform','黄仁勋：前四大云厂商订了至多 360 万颗 Blackwell GPU，不含 Meta。','s213'],
   ['2025-05-28','rack','英伟达财务长：大型云厂商平均每家每周部署近 1,000 个 NVL72 机柜；GB300 本月开始送样。','s214'],
   ['2025-06-10','tray','韩媒称英伟达选美光做 SOCAMM 内存模块的首家供应商。','s210'],
   ['2025-09','rack','英伟达投资者材料：目前每周约生产 1,000 个机柜。','s215'],
   ['2026-03-11','tray','SOCAMM2 竞争进到 256GB，美光先送样。','s211'],
   ['2026-06-23','rack','OCP 发布 2000A 电源架到母排的连接器规范，作者来自 Meta。','s192'],
   ['2026-11-04','tray','松下台湾湖口厂起火，据称影响全球约 4% 的高阶铜箔基板供应。','s212'],
   ['2026-11-17','platform','英伟达电话会：Lambda 首个量产部署共封装光学交换机，连接超过 1 万颗 GB300 GPU。','s216']
  );
  TIMELINE.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
})();
