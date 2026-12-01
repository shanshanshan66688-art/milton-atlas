(function(){
 const SRC={
  o1:{t:'OSFP与OSFP-XD封装规范概览',p:'OSFP MSA',d:'2025-11-23',u:'https://osfpmsa.org/',k:'官方',sum:'OSFP MSA官网定义8通道OSFP可插拔封装（支持400G/800G/1.6T，单1U面板最多36口）、内置散热片与骑跨式OSFP-RHS变体，以及16通道OSFP-XD Rev 1.11高密度规范。'},
  o2:{t:'QSFP-DD/QSFP-DD800/QSFP-DD1600硬件规范Rev 7.1',p:'QSFP-DD MSA',d:'2024-06-25',u:'http://www.qsfp-dd.com/specification/',k:'官方',sum:'QSFP-DD MSA发布硬件规范Rev 7.1，正式覆盖400G QSFP-DD、800G QSFP-DD800与1.6T QSFP-DD1600八通道双密度可插拔模块。'},
  o3:{t:'QSFP-DD八通道PAM4电接口概览',p:'QSFP-DD MSA',d:'2024-06',u:'http://www.qsfp-dd.com/',k:'官方',sum:'QSFP-DD MSA说明该系列采用8条电通道，分别运行于单通道50G、100G与200G PAM4。'},
  o4:{t:'MMS4X50-NM 800G双端口OSFP 2xFR4规格书',p:'NVIDIA',d:'2026-04-01',u:'https://networking-docs.nvidia.com/mms4x50nm800g2kmpub/specifications',k:'官方',sum:'英伟达官方规格书披露MMS4X50-NM 800G双端口OSFP 2xFR4光模块采用8通道53.125 GBd电口，典型功耗16W、最大功耗17W、低功耗模式1.5W。'},
  o5:{t:'中际旭创OFC 2023展示1.6T OSFP-XD DR8+光模块',p:'InnoLight / PR Newswire',d:'2023-03-02',u:'https://www.prnewswire.com/news-releases/innolight-demonstrates-pluggable-1-6t-osfp-xd-dr8-and-low-power-800g-optical-transceivers-at-ofc-2023--301757786.html',k:'官方',sum:'中际旭创自述在OFC 2023展示基于单通道200G光技术的1.6T OSFP-XD DR8+可插拔光模块，在0至70℃商业温区实现2公里传输且功耗低于23W。'},
  o6:{t:'中际旭创2025年年度报告',p:'中际旭创 / 巨潮资讯网',d:'2026-03-31',u:'https://static.cninfo.com.cn/finalpage/2026-03-31/1225056459.PDF',k:'官方',sum:'中际旭创2025年报披露全年光通信收发模块产能2806万只、产量2376万只、销量2109万只，对应营收374.57亿元、毛利率42.61%，800G与1.6T均采用EML与硅光双平台方案。'},
  o7:{t:'新易盛2025年年度报告',p:'新易盛 / 巨潮资讯网',d:'2026-04-24',u:'https://static.cninfo.com.cn/finalpage/2026-04-24/1225172598.PDF',k:'官方',sum:'新易盛2025年报披露全年光互联产品产能1747万只、产量1634万只、销量1603万只、收入247.71亿元、毛利率47.81%，泰国工厂二期于2025年初运行，并于2026年3月发布单波400G 1.6T DR4、6.4T NPO及12.8T XPO方案。'},
  o8:{t:'新易盛OFC 2025推出200G VCSEL 1.6T OSFP 2VR4',p:'Eoptolink / PR Newswire',d:'2025-03-29',u:'https://www.prnewswire.com/news-releases/eoptolink-launches-1-6t-osfp-2vr4-transceivers-using-200g-vcsels-302414876.html',k:'官方',sum:'新易盛（Eoptolink）宣布在OFC 2025推出基于850nm 200G VCSEL的1.6T OSFP 2VR4多模光模块，单波速率达212Gb/s。'},
  o9:{t:'新易盛OFC 2025发布3nm DSP第二代1.6T OSFP模块',p:'The Fast Mode',d:'2025-03-31',u:'https://www.thefastmode.com/technology-solutions/40654-eoptolink-unveils-gen2-1-6t-osfp-transceivers-with-3nm-dsp-at-ofc-2025',k:'媒体',sum:'The Fast Mode报道新易盛在OFC 2025发布采用3nm DSP的第二代1.6T OSFP与OSFP-RHS光模块，提供硅光与EML版本，厂商自述可降低整机功耗约20%。'},
  o10:{t:'英伟达GTC 2025发布Spectrum-X与Quantum-X硅光CPO交换机',p:'NVIDIA',d:'2025-03-18',u:'https://nvidianews.nvidia.com/news/nvidia-spectrum-x-co-packaged-optics-networking-switches-ai-factories',k:'官方',sum:'英伟达发布液冷Quantum-X（144口800G）与Spectrum-X（128口/512口800G）硅光CPO交换机，自述激光器减至四分之一并实现3.5倍能效与10倍韧性提升，同时点名4家可插拔领军厂商与台积电、天孚通信等11家CPO生态合作方。'},
  o11:{t:'Lumentum以约7.5亿美元完成收购Cloud Light',p:'Semiconductor Today',d:'2023-11-08',u:'https://www.semiconductor-today.com/news_items/2023/nov/lumentum-081123.shtml',k:'媒体',sum:'Semiconductor Today报道Lumentum以约7.5亿美元现金完成对云光模块厂商Cloud Light的收购，扩充面向超大规模云数据中心的光模块营收规模。'},
  o12:{t:'Fabrinet泰国春武里Building 10新厂动工',p:'optics.org',d:'2025-02-05',u:'https://optics.org/news/industrial-laser-sales-aid-fabrinet-push',k:'媒体',sum:'optics.org报道Fabrinet于2025年初在泰国春武里园区动工建设200万平方英尺的Building 10新厂区，计划将总制造面积扩大超过50%。'},
  o13:{t:'天孚通信2024年年度报告',p:'天孚通信 / 巨潮资讯网',d:'2025-04-21',u:'https://static.cninfo.com.cn/finalpage/2025-04-21/1223152632.PDF',k:'官方',sum:'天孚通信2024年报披露已在苏州、江西与泰国春武里建成规模量产基地，为全球客户提供高速光引擎、光纤阵列（FAU）、微光学平台及陶瓷套管/插芯方案（没有点名具体客户）。'},
  o14:{t:'光迅科技2025年年度报告',p:'光迅科技 / 巨潮资讯网',d:'2026-04-23',u:'https://static.cninfo.com.cn/finalpage/2026-04-23/1225148212.PDF',k:'官方',sum:'光迅科技2025年报披露其数据中心高速光模块支持100G至1.6T速率与QSFP-DD、OSFP封装，800G涵盖LRO/LPO型号，1.6T含1.6T DR8。'},
  o15:{t:'Marvell发布Nova 2 1.6T PAM4光DSP',p:'Marvell',d:'2024-03-25',u:'https://investor.marvell.com/news-events/press-releases/detail/144/marvell-extends-1-6t-connectivity-leadership-with-industrys-first-pam4-optical-dsp-integrating-200-gbps-electrical-and-optical-interfaces',k:'官方',sum:'Marvell发布Nova 2 1.6T PAM4光DSP，自述为业界首款同时集成单通道200Gbps电接口与200Gbps光接口的1.6T光DSP芯片。'},
  o16:{t:'Marvell 3nm 1.6T光DSP平台Ara大规模量产出货',p:'Marvell',d:'2026-03-12',u:'https://investor.marvell.com/news-events/press-releases/detail/1013/marvell-ushers-in-the-1-6t-era-with-expanded-optical-dsp-platform-portfolio-redefining-ai-data-center-end-to-end-connectivity',k:'官方',sum:'Marvell宣布3nm 1.6T PAM4光DSP平台Ara已面向全球超大规模与云客户实现大规模量产出货（原文没有点名具体客户）。'},
  o17:{t:'Marvell发布1.6T ZR/ZR+可插拔模块与2nm相干DSP',p:'Marvell',d:'2026-03-05',u:'https://investor.marvell.com/news-events/press-releases/detail/1010/marvell-extends-zrzr-leadership-with-industry-first-1-6t-zrzr-pluggable-and-2nm-coherent-dsps-for-secure-ai-scale-across-interconnects',k:'官方',sum:'Marvell发布1.6T ZR/ZR+可插拔模块及2nm相干DSP，自述为业界首款，用于支持跨数据中心AI算力集群互联。'},
  o18:{t:'Marvell推出3nm第二代Alaska A 1.6T AEC DSP与3.2T重定时器',p:'Marvell',d:'2026-10-13',u:'https://investor.marvell.com/news-events/press-releases/detail/1039/marvell-bolsters-connectivity-portfolio-with-new-3-2t-protocol-aware-retimer-and-second-generation-1-6t-aec-dsp',k:'官方',sum:'Marvell自述推出采用3nm制程的第二代Alaska A 1.6T有源电缆（AEC）DSP及16通道224G PAM4 3.2T重定时器，已向客户送样（没有点名具体客户）。'},
  o19:{t:'Broadcom发布3nm单通道400G光DSP芯片Taurus',p:'SDxCentral',d:'2026-03-11',u:'https://www.sdxcentral.com/news/broadcom-debuts-taurus-dsp-to-power-16t-optical-modules-for-ai-networks/',k:'媒体',sum:'SDxCentral报道Broadcom发布3nm单通道400G光DSP芯片Taurus（BCM83640），片内集成激光驱动器以支撑低功耗1.6T可插拔模块及未来3.2T演进。'},
  o20:{t:'Credo发布Bluebird 1.6T 224G PAM4光DSP',p:'SDxCentral',d:'2025-09-12',u:'https://www.sdxcentral.com/news/credo-unveils-power-efficient-chip-to-accelerate-ai-data-center-networks/',k:'媒体',sum:'SDxCentral报道Credo发布支持单通道224G PAM4的Bluebird 1.6T光DSP，厂商自述面向800G与1.6T模块可将功耗降至20W以下、时延控制在40纳秒以内。'},
  o21:{t:'MaxLinear OFC 2026演示三星代工Rushmore 1.6T DSP与Washington TIA',p:'MaxLinear',d:'2026-03-12',u:'https://www.maxlinear.com/news/press-releases/2026/maxlinear-to-showcase-next%E2%80%91generation-1-6t-rushmore-dsp-live-at-ofc-2026',k:'官方',sum:'MaxLinear在OFC 2026演示完全基于三星晶圆代工的Rushmore 200G/通道1.6T PAM4 DSP及Washington 200G/通道TIA芯片组，自述为客户提供第二代工源（没有点名具体客户）。'},
  o22:{t:'MaxLinear OFC 2025展示Keystone与Rushmore DSP及Washington TIA',p:'MaxLinear',d:'2025-03-27',u:'https://investors.maxlinear.com/press-releases/detail/568/maxlinear-showcases-full-suite-of-dsp-solutions-for',k:'官方',sum:'MaxLinear在OFC 2025展示400G/800G Keystone与1.6T Rushmore PAM4 DSP系列，并自述与Washington 1.6T TIA协同优化以降低整机功耗。'},
  o23:{t:'Semtech发布1.6T AI集群用FiberEdge GN1834D与GN1818 TIA',p:'Semtech',d:'2025-09-07',u:'https://www.semtech.com/company/press/semtech-unveils-high-performance-tias-for-1.6t-ai-data-centers',k:'官方',sum:'Semtech发布面向8x200G 1.6T光模块的FiberEdge GN1834D跨阻放大器（TIA），并同步推出自述降耗达20%的GN1818 TIA。'},
  o24:{t:'POET与Semtech联合发布1.6T DR8/2xFR4光接收引擎',p:'POET Technologies',d:'2025-09-30',u:'https://www.poet-technologies.com/news/poet-technologies-and-semtech-launch-1-6t-optical-receivers-for-ai-networks',k:'官方',sum:'POET与Semtech联合发布面向AI集群及数据中心内互联的1.6T DR8与2xFR4光接收引擎，将Semtech单通道200G接收芯片集成至POET芯片级光中介层。'},
  o25:{t:'Lumentum收购Qorvo格林斯伯勒24万平方英尺InP厂房',p:'Lumentum',d:'2026-03-26',u:'https://investor.lumentum.com/financial-news-releases/news-details/2026/Lumentum-Announces-New-U-S--Manufacturing-Facility-to-Produce-Advanced-Lasers-for-the-Worlds-Largest-AI-Data-Centers/default.aspx',k:'官方',sum:'Lumentum宣布收购Qorvo位于美国北卡罗来纳州格林斯伯勒的24万平方英尺厂房，用于扩建面向超大型AI数据中心的磷化铟（InP）光器件产线。'},
  o26:{t:'Lumentum格林斯伯勒6英寸InP晶圆产线预计2028年中爬坡',p:'Semiconductor Today',d:'2026-03-26',u:'https://www.semiconductor-today.com/news_items/2026/mar/lumentum-260326.shtml',k:'媒体',sum:'Semiconductor Today报道Lumentum格林斯伯勒新厂将建设6英寸InP晶圆产线，预计于2028年中实现量产爬坡并将英伟达列为关键客户。'},
  o27:{t:'Coherent获美国芯片法案5000万美元意向资助扩建谢尔曼InP厂',p:'Semiconductor Today',d:'2026-06-17',u:'https://www.semiconductor-today.com/news_items/2026/jun/coherent-170626.shtml',k:'媒体',sum:'Semiconductor Today报道Coherent获美国芯片法案5000万美元意向资助，用于扩建得州谢尔曼6英寸InP晶圆厂，计划使生产面积翻倍、晶圆产能增至四倍。'},
  o28:{t:'Coherent量产800G/1.6T高速InP光电二极管阵列',p:'Semiconductor Today',d:'2024-11-20',u:'https://www.semiconductor-today.com/news_items/2024/nov/coherent-201124.shtml',k:'媒体',sum:'Semiconductor Today报道Coherent正式量产面向800G与1.6T光模块的高速InP光电二极管阵列，并提供两种倒装焊盘构型以适配高速TIA。'},
  o29:{t:'住友电工追加180亿日元扩建InP衬底产能',p:'TrendForce',d:'2026-07-13',u:'https://www.trendforce.com/news/2026/07/13/news-sumitomo-electric-to-raise-inp-substrate-expansion-scale-with-jpy-18-billion/',k:'机构',sum:'TrendForce报道住友电工追加投入180亿日元扩大InP衬底产能，目标到2028财年将InP衬底产能提升至2024财年水平的3.1倍。'},
  o30:{t:'三菱电机量产200Gbps EML并送样配套200Gbps PIN-PD',p:'Mitsubishi Electric',d:'2024-08-20',u:'https://www.mitsubishielectric.com/en/pr/2024/0820/',k:'官方',sum:'三菱电机宣布继2024年4月量产用于800G/1.6T传输的200Gbps（112Gbaud PAM4）EML激光器芯片后，于同年10月起送样配套200Gbps PIN-PD接收芯片。'},
  o31:{t:'源杰科技2025年年度报告',p:'源杰科技 / 巨潮资讯网',d:'2026-03-25',u:'https://static.cninfo.com.cn/finalpage/2026-03-25/1225028582.PDF',k:'官方',sum:'源杰科技2025年报披露其光通信芯片覆盖2.5G至200G及更高速率DFB/EML激光器及50mW、70mW、100mW大功率硅光CW光源，并指出AI应用带动100G PAM4 EML与大功率激光器需求增长。'},
  o32:{t:'长光华芯2025年年度报告',p:'长光华芯 / 巨潮资讯网',d:'2026-04-18',u:'https://static.cninfo.com.cn/finalpage/2026-04-18/1225123248.PDF',k:'官方',sum:'长光华芯2025年报披露光通信芯片已形成VCSEL、DFB、EML与PIN四大产品矩阵，前期布局业务获终端客户认可并实现批量出货（没有点名具体客户）。'},
  o33:{t:'TrendForce预测2026年全球EML与CW-DFB激光二极管月产能翻倍',p:'Semiconductor Today（援引 TrendForce）',d:'2026-06-04',u:'https://www.semiconductor-today.com/news_items/2026/jun/trendforce-040626.shtml',k:'媒体',sum:'Semiconductor Today援引TrendForce研究预测，在AI数据中心加速向1.6T演进驱动下，2026年全球EML与CW-DFB激光二极管合计月产能将翻倍至约5070万颗。'},
  o34:{t:'Tower Semiconductor与英伟达合作推进1.6T硅光部署',p:'Tower Semiconductor',d:'2026-02-05',u:'https://towersemi.com/2026/02/05/02052026/',k:'官方',sum:'Tower Semiconductor宣布与英伟达合作，依托其先进硅光代工平台推进面向AI数据中心基础设施的1.6T高速光模块部署。'},
  o35:{t:'Tower与NewPhotonics启动集成激光器硅光PIC大批量出货',p:'Semiconductor Today',d:'2026-09-18',u:'https://www.semiconductor-today.com/news_items/2026/sep/tower-newphotonics-180926.shtml',k:'媒体',sum:'Semiconductor Today报道Tower Semiconductor与NewPhotonics启动集成激光器的光引擎硅光PIC大批量出货，当前覆盖800G至1.6T并规划未来6.4T NPO量产。'},
  o36:{t:'GlobalFoundries收购新加坡硅光代工厂AMF',p:'GlobalFoundries',d:'2025-11-17',u:'https://gf.com/news-and-events/news/globalfoundries-acquires-advanced-micro-foundry-accelerating-silicon-photonics-global-leadership-and-expanding-ai-infrastructure-portfolio/',k:'官方',sum:'GlobalFoundries宣布收购新加坡硅光代工厂Advanced Micro Foundry（AMF），整合新加坡与美国产能并自述按营收成为全球最大纯硅光晶圆代工厂。'},
  o37:{t:'GlobalFoundries推进硅光与SiGe工艺向单波200G演进',p:'GlobalFoundries',d:'2026-03-12',u:'https://gf.com/news-and-events/blog/advancing-high-performance-silicon-photonics-and-silicon-germanium-sige-for-the-next-era-of-optical-connectivity/',k:'官方',sum:'GlobalFoundries官方文章自述在SiGe8XP支撑单波100G部署基础上，结合硅光平台与9HP+等高性能硅锗工艺推进单波200G（200G/λ）互连升级。'},
  o38:{t:'台积电披露COUPE采用SoIC-X 3D堆叠65nm EIC与PIC',p:'Tom\'s Hardware',d:'2024-04-30',u:'https://www.tomshardware.com/desktops/servers/tsmc-details-128-tbps-on-package-communication-solution-an-efficient-silicon-photonics-interconnect-for-ai',k:'媒体',sum:'Tom\'s Hardware报道台积电紧凑型通用光子引擎（COUPE）采用SoIC-X 3D堆叠技术，将65nm电芯片（EIC）与硅光芯片（PIC）垂直键合以降低互连阻抗与功耗。'},
  o39:{t:'PIC Magazine报道台积电拟在未来两年扩充PIC产能',p:'PIC Magazine',d:'2026-07-02',u:'https://picmagazine.net/article/124665/TSMC_targets_PIC_capacity_expansion',k:'媒体',sum:'PIC Magazine报道预计，受AI基础设施对硅光与共封装光学（CPO）需求增长拉动，台积电将在未来两年显著扩充光子集成电路（PIC）晶圆制造产能。'},
  o40:{t:'MaxLinear与Jabil宣布基于Intel硅光的800G模块量产',p:'MaxLinear',d:'2024-03-25',u:'https://www.maxlinear.com/news/press-releases/2024/maxlinear-and-jabil-announce-silicon-photonics-based-pluggable-800g-optical-module-production-availa',k:'官方',sum:'MaxLinear与Jabil联合宣布，依托Jabil与Intel的硅光合作方案，基于Intel硅光技术的800G可插拔光模块实现量产供货。'},
  o41:{t:'Jabil光电子制造能力概览',p:'Jabil',d:'2026-10-23',u:'https://www.jabil.com/industries/photonics.html',k:'官方',sum:'Jabil官网自述光电子业务具备十年器件设计与工艺积累，产品与制造能力覆盖高速可插拔光模块至共封装光学（CPO）方案。'},
  o42:{t:'英伟达向Lumentum投资20亿美元并签多年期采购协议',p:'NVIDIA',d:'2026-03-02',u:'https://nvidianews.nvidia.com/news/nvidia-announces-strategic-partnership-with-lumentum-to-develop-state-of-the-art-optics-technology',k:'官方',sum:'英伟达宣布向Lumentum投资20亿美元并签署数十亿美元多年期采购协议，锁定先进激光器产能并支持其美国新晶圆厂建设。'},
  o43:{t:'英伟达向Coherent投资20亿美元并签多年期战略协议',p:'NVIDIA',d:'2026-03-02',u:'https://nvidianews.nvidia.com/news/nvidia-and-coherent-announce-strategic-partnership-to-develop-optics-technology-to-scale-next-generation-data-center-architecture',k:'官方',sum:'英伟达宣布向Coherent投资20亿美元并签署多年期非排他战略协议，涵盖数十亿美元先进激光器与光网络产品采购承诺及未来产能优先权。'},
  o44:{t:'博通交付51.2Tbps CPO以太网交换机Bailly',p:'PIC Magazine',d:'2024-03-25',u:'https://picmagazine.net/article/118963/Broadcom_delivers_512T_co-packaged_optics_Ethernet_switch',k:'媒体',sum:'PIC Magazine报道博通向客户（没有点名）交付51.2Tbps CPO以太网交换机Bailly，集成8颗6.4T硅光引擎与Tomahawk 5交换芯片，博通自述较可插拔模块降低70%光互连功耗。'},
  o45:{t:'博通出货102.4Tbps CPO交换机Tomahawk 6 – Davisson',p:'ServeTheHome',d:'2025-10-13',u:'https://www.servethehome.com/broadcom-tomahawk-6-davisson-102-4t-switch-with-co-packaged-optics-shipping/',k:'媒体',sum:'ServeTheHome报道博通出货102.4Tbps CPO以太网交换机Tomahawk 6 – Davisson（没有点名客户），集成16颗采用台积电COUPE技术的6.4Tbps Davisson DR光引擎。'},
  o46:{t:'US Conec联合康宁、藤仓与住友电工光波建立PRIZM TMT/MMC多源框架',p:'US Conec / PR Newswire',d:'2026-03-11',u:'https://www.prnewswire.com/news-releases/us-conec-corning-incorporated-fujikura-and-sumitomo-electric-lightwave-announce-multi-source-framework-for-prizm-tmt-expanded-beam-ferrules-and-associated-mmc-connectors-302710483.html',k:'官方',sum:'US Conec联合康宁、藤仓与住友电工光波宣布达成多源供应框架，推动PRIZM TMT扩束插芯与配套MMC超小型多纤连接器在数据中心普及。'},
  o47:{t:'US Conec与Hakusan、Sanwa达成MMC及TMT插芯多源协议',p:'US Conec / PR Newswire',d:'2026-02-17',u:'https://www.prnewswire.com/news-releases/us-conec-hakusan-and-sanwa-technologies-announce-agreements-to-multi-source-and-develop-mmc-very-small-form-factor-vsff-connector-and-tmt-ferrule-solutions-302689168.html',k:'官方',sum:'US Conec与Sanwa、Hakusan达成多源协议，由Hakusan依托低损MT工艺量产12芯与16芯TMT插芯，以强化MMC超小型多纤连接器供应链。'},
  o48:{t:'SENKO将SN-MT多纤连接器技术授权给Lightera',p:'SENKO Advanced Components',d:'2026-09-15',u:'https://www.senko.com/de/senko-licenses-sn-mt-technology-to-lightera-to-expand-high-density-ai-and-data-center-connectivity-ecosystem/',k:'官方',sum:'SENKO宣布将超小型高密度多纤连接器SN-MT技术授权给Lightera全球制造与供货，满足AI数据中心高端口密度与低插损布线需求。'},
  o49:{t:'太辰光2025年年度报告',p:'太辰光 / 巨潮资讯网',d:'2026-03-31',u:'https://static.cninfo.com.cn/finalpage/2026-03-31/1225061015.PDF',k:'官方',sum:'太辰光2025年报自述为全球数据中心MPO/MTP高密度光纤连接器核心供应商，并披露持续推进MT插芯研发与量产、拓展光纤路由柔性板应用。'},
  o50:{t:'京瓷OFC 2026展示1.6T高速光电多层精密陶瓷封装与基板',p:'Kyocera',d:'2026-02-26',u:'https://global.kyocera.com/prdct/semicon/news/news20260226.html',k:'官方',sum:'京瓷（Kyocera）宣布在OFC 2026展示高速光电多层精密陶瓷封装与基板，自述其多层陶瓷高速布线方案已覆盖从早期155Mbps演进至1.6Tbps光器件。'},
  o51:{t:'Cignal AI预计2024年全球400G/800G数通光模块出货破2000万只',p:'Cignal AI',d:'2025-01-07',u:'https://cignal.ai/2025/01/over-20-million-400g-800g-datacom-optical-module-shipments-expected-for-2024/',k:'机构',sum:'Cignal AI报告称过去12个月全球数通400G与800G光模块出货量近乎翻四倍，预测2024年合计出货量将突破2000万只。'},
  o52:{t:'Cignal AI披露数通光模块格局并预测2025年1.6T出货',p:'Cignal AI',d:'2025-05-07',u:'https://cignal.ai/2025/05/800gbe-optics-shipments-to-grow-60-in-2025/',k:'机构',sum:'Cignal AI披露中际旭创、Coherent与新易盛为全球最大数通光模块厂商，Coherent、Broadcom与Lumentum为关键光器件核心来源，并预测2025年1.6T全年出货低于100万只。'},
  o53:{t:'Cignal AI上调2026年800ZR/800ZR+相干模块出货预测',p:'Cignal AI',d:'2025-07-28',u:'https://cignal.ai/2025/07/800g-coherent-pluggable-shipments-to-exceed-1b-revenue-in-2026/',k:'机构',sum:'Cignal AI大幅上调全球800ZR与800ZR+相干可插拔光模块年度出货量预测，预计2026年将超过20万只。'},
  o54:{t:'TrendForce预测2027年1.6T将占全球可插拔光模块营收约56%',p:'TrendForce',d:'2026-11-02',u:'https://www.trendforce.com/presscenter/news/20261102-13291.html',k:'机构',sum:'TrendForce预测2027年全球可插拔光模块营收将同比增长76%，其中1.6T产品将取代800G成为主力，贡献约56%营收。'},
  o55:{t:'C-Light汇总2025年Q3全球400G+数通光模块单季出货突破1000万只',p:'C-Light',d:'2026-04-17',u:'https://m.c-light.com/news/details/2026_Telecom_Optical_Module_Market.html',k:'媒体',sum:'C-Light汇总行业跟踪数据称，2025年第三季度全球400G及以上数通光模块单季出货量首次突破1000万只（单一来源转述）。'}
 };

 const LEVELS={
  optmod:{
   name:'可插拔光模块',
   en:'Pluggable optical module',
   scale:'示意模型，未按真实尺寸',
   intro:'可插拔光模块插在交换机或网卡前面板笼口中，负责电信号与光信号之间的高速转换。随着AI算力集群从400G/800G向单通道200G的1.6T演进，OSFP与QSFP-DD成为主流封装，3nm光DSP、硅光与EML并行成为整机功耗与产能博弈的焦点。',
   stats:[
    ['>2,000万只','Cignal AI预测2024年全球400G/800G数通光模块合计出货','o51'],
    ['>1,000万只','C-Light汇总2025年Q3全球400G+数通光模块单季出货首次突破','o55'],
    ['约56%','TrendForce预测2027年1.6T占全球可插拔光模块营收比重','o54'],
    ['16–17W','英伟达800G OSFP 2xFR4规格书标称典型/最大功耗','o4']
   ],
   parts:[
    {
     id:'shell',
     name:'金属外壳与散热壳体',
     en:'Housing and heatsink',
     qty:'1套',
     blurb:'包覆电路板与光引擎的金属屏蔽外壳，兼顾电磁屏蔽、机械定位与风冷/骑跨散热，直接限定模块尺寸与功耗上限。',
     facts:[
      ['OSFP MSA规范定义8条高速电通道，支持8x50G（400G）、8x100G（800G）及8x200G（1.6T），单1U面板最多容纳36个端口；标准OSFP内置顶置散热片，OSFP-RHS则取消内置散热片改用骑跨式散热器。','o1'],
      ['OSFP-XD Rev 1.11高密度扩展规范将电通道翻倍至16条，支持800G、1.6T（16x100G）乃至3.2T速率，并使面板密度较OSFP倍增。','o1'],
      ['QSFP-DD MSA硬件规范Rev 7.1已覆盖400G QSFP-DD、800G QSFP-DD800与1.6T QSFP-DD1600八通道双密度可插拔模块。','o2'],
      ['QSFP-DD系列采用8条高速电通道，分别运行于单通道50G、100G与200G PAM4速率。','o3'],
      ['英伟达MMS4X50-NM 800G双端口OSFP 2xFR4规格书标称采用8通道53.125 GBd电口，典型功耗16W、最大功耗17W、低功耗模式1.5W。','o4'],
      ['中际旭创自述在OFC 2023展示的1.6T OSFP-XD DR8+模块在0至70℃商业温区内实现2公里传输且功耗低于23W。','o5'],
      ['据The Fast Mode报道，新易盛在OFC 2025推出采用3nm DSP的第二代1.6T OSFP与OSFP-RHS模块，覆盖标准散热片与平顶骑跨散热两种外壳形态。','o9']
     ],
     chain:[
      ['上游','压铸锌合金或铝合金原料、表面电镀与精密模具加工'],
      ['中游','OSFP、OSFP-RHS、OSFP-XD与QSFP-DD标准壳体压铸及CNC精加工'],
      ['下游','800G/1.6T高速可插拔光模块总装与交换机前面板散热系统']
     ],
     sup:[],
     rep:['o1','o2','o3','o4','o5'],
     take:'从800G跨向1.6T后，功耗已普遍进入16W至23W区间，散热边界正推动OSFP内置散热片、OSFP-RHS骑跨散热与16通道OSFP-XD并行分化；本次核对资料涵盖封装规范与整机功耗，未收录外壳压铸件供应商名单。'
    },
    {
     id:'pcb',
     name:'高速印制电路板',
     en:'High-speed PCB',
     qty:'1块',
     blurb:'承载电芯片、光引擎焊盘与后端金手指电接口的刚性或刚挠结合电路板，负责高速差分走线与供电分配。',
     facts:[],
     chain:[
      ['上游','高频低损耗覆铜板、特种树脂与超低轮廓铜箔'],
      ['中游','高多层高速印制电路板制造、背钻与表面处理'],
      ['下游','高速可插拔光模块整机贴片与组装']
     ],
     sup:[],
     rep:[],
     take:'单通道速率提高后，板材介电损耗与阻抗一致性要求同步趋严；本次核对资料未包含具体印制电路板厂商与参数。'
    },
    {
     id:'dsp',
     name:'数字信号处理芯片',
     en:'Optical DSP',
     qty:'1颗',
     blurb:'执行PAM4或相干调制解调、均衡、时钟恢复与前向纠错的核心电芯片，通常是800G与1.6T可插拔模块中功耗占比最高的单颗器件。',
     facts:[
      ['Marvell发布Nova 2 1.6T PAM4光DSP，自述为业界首款同时集成单通道200Gbps电接口与200Gbps光接口的1.6T光DSP芯片。','o15'],
      ['Marvell宣布3nm 1.6T PAM4光DSP平台Ara已面向全球超大规模与云客户实现大规模量产出货，用于AI数据中心1.6T可插拔互连（原文没有点名具体客户）。','o16'],
      ['Marvell发布1.6T ZR/ZR+可插拔模块及2nm相干DSP，自述为业界首款，面向跨数据中心AI算力集群互联。','o17'],
      ['在光模块DSP之外，Marvell自述推出采用3nm制程的第二代Alaska A 1.6T有源电缆（AEC）DSP及16通道224G PAM4 3.2T重定时器并向客户送样（没有点名具体客户）。','o18'],
      ['据SDxCentral报道，Broadcom发布3nm单通道400G光DSP芯片Taurus（BCM83640），片内集成激光驱动器以支撑低功耗1.6T模块及未来3.2T演进。','o19'],
      ['据SDxCentral报道，Credo发布支持单通道224G PAM4的Bluebird 1.6T光DSP，厂商自述面向800G与1.6T模块可将功耗降至20W以下、时延控制在40纳秒以内。','o20'],
      ['MaxLinear在OFC 2026演示完全基于三星晶圆代工的Rushmore 200G/通道1.6T PAM4 DSP，自述为客户提供第二代工源以增加供应弹性（没有点名具体客户）。','o21'],
      ['MaxLinear在OFC 2025展示400G/800G Keystone与1.6T Rushmore PAM4 DSP系列，并自述与Washington 1.6T TIA协同优化以降低整机功耗。','o22'],
      ['据The Fast Mode报道，新易盛在OFC 2025推出采用3nm DSP的第二代1.6T OSFP及OSFP-RHS光模块，厂商自述整机功耗可降低约20%。','o9'],
      ['光迅科技2025年报披露其800G数据中心光模块亦覆盖LRO与LPO等缩减或去除DSP的型号。','o14']
     ],
     chain:[
      ['上游','3nm/2nm先进逻辑晶圆代工、高速SerDes IP与先进封装'],
      ['中游','高速PAM4与相干光DSP芯片设计、验证与量产供应'],
      ['下游','800G/1.6T数通及ZR/ZR+相干可插拔光模块']
     ],
     sup:[
      ['Marvell','美国','1.6T PAM4光DSP（Nova 2/Ara）、2nm相干DSP及3nm AEC DSP供应商','A',['o15','o16','o17','o18']],
      ['Broadcom','美国','3nm单通道400G光DSP（Taurus）供应商','B',['o19']],
      ['Credo','美国','1.6T 224G PAM4光DSP（Bluebird）供应商','B',['o20']],
      ['MaxLinear','美国','400G/800G（Keystone）与1.6T（Rushmore）PAM4光DSP供应商','A',['o21','o22','o40']]
     ],
     rep:['o15','o16','o17','o18','o19','o20','o21','o22'],
     take:'1.6T阶段光DSP全面切入3nm制程以压缩20W级热预算，并已出现2nm相干芯片与单通道400G预研；同时三星代工第二来源与LRO/LPO架构并行，反映下游对功耗与单一供应链风险的双重权衡。'
    },
    {
     id:'driver',
     name:'激光器驱动芯片',
     en:'Laser driver',
     qty:'1–2颗（或片内集成）',
     blurb:'将DSP输出的高速电信号放大至足以驱动激光器或调制器的电流/电压摆幅，决定发射端眼图质量与动态功耗。',
     facts:[
      ['据SDxCentral报道，Broadcom发布的3nm单通道400G光DSP芯片Taurus（BCM83640）已在片内集成激光驱动器，以支撑低功耗1.6T可插拔模块及未来3.2T演进。','o19']
     ],
     chain:[
      ['上游','高性能硅锗（SiGe）或先进CMOS工艺晶圆代工'],
      ['中游','分立高速线性激光驱动芯片或与DSP片内集成的驱动模块'],
      ['下游','EML、硅光调制器与VCSEL高速发射光路']
     ],
     sup:[
      ['Broadcom','美国','在3nm光DSP芯片Taurus片内集成激光驱动器','B',['o19']]
     ],
     rep:['o19'],
     take:'随着3nm高速光DSP开始在片内集成激光驱动器，分立驱动芯片与高集成DSP之间出现边界重划；本次核对资料仅涵盖片内集成动态，未收录分立驱动芯片厂商的独立数据。'
    },
    {
     id:'tia',
     name:'跨阻放大器',
     en:'Transimpedance amplifier (TIA)',
     qty:'1–2颗',
     blurb:'紧贴光电探测器芯片放置的低噪声模拟前端，将微弱光电流线性转换为电压信号送入DSP或交换机主机侧。',
     facts:[
      ['Semtech发布面向8x200G 1.6T光模块的FiberEdge GN1834D跨阻放大器（TIA），同步推出自述降耗达20%的GN1818 TIA以缓解AI集群功耗瓶颈。','o23'],
      ['MaxLinear在OFC 2026演示Washington 200G/通道TIA芯片组，与基于三星代工的Rushmore 1.6T PAM4 DSP配套。','o21'],
      ['MaxLinear自述Rushmore 1.6T DSP与Washington 1.6T TIA协同优化后，预期提供低功耗1.6T电芯片组方案。','o22'],
      ['据Semiconductor Today报道，Coherent量产的800G与1.6T高速InP光电二极管阵列专门提供两种倒装焊盘构型，以适配不同高速TIA布局。','o28']
     ],
     chain:[
      ['上游','高速低噪声SiGe BiCMOS等特色模拟晶圆代工'],
      ['中游','单通道100G/200G线性跨阻放大器设计及与DSP套片协同调优'],
      ['下游','800G/1.6T光接收组件与光引擎接收通道']
     ],
     sup:[
      ['Semtech','美国','1.6T跨阻放大器（FiberEdge GN1834D/GN1818）供应商','A',['o23']],
      ['MaxLinear','美国','200G/通道1.6T跨阻放大器（Washington）供应商','A',['o21','o22']]
     ],
     rep:['o23','o21','o22','o28'],
     take:'200G/通道PAM4接收链路对信噪比与线性度极为敏感，TIA既出现Semtech这类独立模拟芯片更新，也呈现与DSP厂商套片协同及与PD倒装焊盘深度匹配的双重趋势。'
    },
    {
     id:'engine',
     name:'光引擎与整机集成',
     en:'Optical engine subassembly',
     qty:'1–2套',
     drill:'optengine',
     blurb:'集成激光器、调制器、硅光PIC或分立光芯片与无源耦合件的核心光电模组；本条目向下钻取至光引擎内部器件，并汇总可插拔模块与光引擎整机格局。',
     facts:[
      ['中际旭创2025年报披露全年光通信收发模块产能2806万只、产量2376万只、销量2109万只，对应营收374.57亿元、毛利率42.61%；800G OSFP与1.6T OSFP224 DR8/2xFR4均布局EML与硅光双平台。','o6'],
      ['新易盛2025年报披露全年光互联产品产能1747万只、产量1634万只、销量1603万只，收入247.71亿元、毛利率47.81%；泰国工厂二期已于2025年初运行，并于2026年3月发布单波400G IMDD 1.6T DR4、6.4T NPO及12.8T XPO方案。','o7'],
      ['英伟达在GTC 2025官方公告中点名Coherent、新易盛（Eoptolink）、Fabrinet与中际旭创为支撑AI工厂可插拔光模块的核心领军厂商。','o10'],
      ['据Cignal AI披露，中际旭创、Coherent与新易盛为全球最大数通光模块厂商；Cignal AI预测2025年1.6T将在英伟达与部分超大规模应用中进入量产（其余客户没有点名），但全年总出货量低于100万只。','o52'],
      ['天孚通信2024年报披露已在苏州、江西与泰国春武里建成规模量产基地，为全球光模块客户提供高速光引擎等垂直整合一站式方案（没有点名具体客户）。','o13'],
      ['据optics.org报道，Fabrinet于2025年初在泰国春武里园区动工建设200万平方英尺的Building 10新厂区，计划将总制造面积扩大超过50%。','o12'],
      ['据Semiconductor Today报道，Lumentum以约7.5亿美元现金完成对云光模块厂商Cloud Light的收购，扩充面向超大规模云数据中心的光模块营收规模。','o11'],
      ['光迅科技2025年报披露其数据中心高速光模块覆盖100G至1.6T速率及QSFP-DD、OSFP封装，800G含LRO/LPO型号，1.6T含1.6T DR8。','o14'],
      ['Jabil承接与Intel的硅光合作业务后，联合MaxLinear宣布基于Intel硅光技术方案的800G可插拔光模块实现量产供货；Jabil自述光电子制造覆盖高速模块至CPO。','o40'],
      ['Cignal AI报告称过去12个月全球数通400G与800G光模块出货量近乎翻四倍，预测2024年合计突破2000万只；另上调预测称2026年800ZR/800ZR+相干可插拔模块出货量将超20万只。','o51'],
      ['Cignal AI大幅上调2026年全球800ZR与800ZR+相干可插拔光模块出货预测至超过20万只；Marvell亦于2026年3月发布1.6T ZR/ZR+可插拔模块。','o53'],
      ['TrendForce预测2027年全球可插拔光模块营收将同比增长76%，其中1.6T产品将取代800G成为主力并贡献约56%营收。','o54'],
      ['C-Light汇总行业跟踪数据称，2025年第三季度全球400G及以上数通光模块单季出货量首次突破1000万只（单一来源转述）。','o55']
     ],
     chain:[
      ['上游','激光器/探测器芯片、硅光PIC代工、光DSP与陶瓷基板等核心器件'],
      ['中游','高速光引擎耦合封装、可插拔模块自动化总装与泰国等海外基地扩产'],
      ['下游','超大规模云数据中心与AI算力工厂交换机及集群互连']
     ],
     sup:[
      ['中际旭创','中国大陆','800G/1.6T可插拔光模块头部厂商（EML与硅光双平台）','A',['o5','o6','o10','o52']],
      ['新易盛','中国大陆','800G/1.6T可插拔光模块头部厂商（含VCSEL、3nm DSP与NPO/XPO布局）','A',['o7','o8','o9','o10','o52']],
      ['Coherent','美国','全球头部数通光模块与关键光器件厂商','A',['o10','o52']],
      ['Fabrinet','泰国/美国','高速光模块精密代工制造与CPO生态合作方','A',['o10','o12']],
      ['天孚通信','中国大陆','高速光引擎垂直整合一站式方案商','A',['o13','o10']],
      ['Lumentum','美国','通过收购Cloud Light扩充云数据中心光模块业务','B',['o11','o52']],
      ['光迅科技','中国大陆','100G至1.6T数据中心高速光模块供应商','A',['o14']],
      ['Jabil','美国','承接Intel硅光合作的800G模块与CPO制造服务商','A',['o40','o41']],
      ['Marvell','美国','1.6T ZR/ZR+相干可插拔光模块供应商','A',['o17']]
     ],
     rep:['o6','o7','o10','o13','o51','o52','o53','o54','o55'],
     take:'2025年头部模块厂年销已达1600万至2100万只量级，且制造产能普遍向泰国春武里等地双基地延伸；在800G放量与1.6T爬坡交汇期，同时掌握EML与硅光双平台并绑定上游激光器及DSP资源的厂商占据先机。'
    },
    {
     id:'rosa',
     name:'光接收组件',
     en:'Receiver optical sub-assembly (ROSA)',
     qty:'1–2套',
     blurb:'完成输入光信号解复用、聚焦耦合、光电转换与前端跨阻放大的接收子组件，在硅光方案中常与发射端集成于同一光引擎。',
     facts:[
      ['POET与Semtech联合发布面向AI集群及数据中心内互联的1.6T DR8与2xFR4光接收引擎，将Semtech单通道200G接收芯片集成至POET芯片级光中介层。','o24'],
      ['据Semiconductor Today报道，Coherent正式量产面向800G与1.6T光模块的高速InP光电二极管阵列，提供两种倒装焊盘构型以适配高速TIA。','o28'],
      ['三菱电机宣布于2024年10月起送样面向800G/1.6T传输的200Gbps PIN-PD接收芯片。','o30']
     ],
     chain:[
      ['上游','高速InP PIN光电二极管阵列、微光学解复用件与200G/通道TIA芯片'],
      ['中游','PD与TIA倒装共封装、芯片级光中介层集成与光耦合测试'],
      ['下游','800G/1.6T DR8与2xFR4等高速可插拔光模块接收通道']
     ],
     sup:[
      ['POET Technologies','加拿大','联合Semtech推出1.6T DR8与2xFR4芯片级光中介层接收引擎','A',['o24']],
      ['Semtech','美国','为1.6T光接收引擎提供单通道200G接收芯片','A',['o24']],
      ['Coherent','美国','800G/1.6T高速InP光电二极管阵列供应商','B',['o28']],
      ['三菱电机','日本','200Gbps PIN-PD光接收芯片供应商','A',['o30']]
     ],
     rep:['o24','o28','o30'],
     take:'单通道速率升至200G后，传统分立ROSA的寄生参数限制凸显，PD倒装焊盘与TIA近距互联以及芯片级光中介层集成正成为主流演进方向。'
    },
    {
     id:'fiber',
     name:'内部跳纤与光纤路由',
     en:'Internal fiber and routing',
     qty:'1组',
     blurb:'负责将光引擎端面或光纤阵列的光路低损耗引出至模块前端光口，在机架与交换机高密布线中亦延伸至光纤路由柔性板。',
     facts:[
      ['太辰光2025年报披露公司持续拓展光纤路由柔性板在数据中心布纤方案中的应用。','o49']
     ],
     chain:[
      ['上游','抗弯曲单模/多模裸纤、保偏光纤与柔性聚酰亚胺覆膜材料'],
      ['中游','短距跳纤裁剪端接、光纤路由柔性板排布与插损检测'],
      ['下游','高速光模块内部耦合走线及高密度数据中心交换机布纤系统']
     ],
     sup:[
      ['太辰光','中国大陆','数据中心布纤用光纤路由柔性板供应商','A',['o49']]
     ],
     rep:['o49'],
     take:'通道数从4路增至8路乃至16路后，内部与机柜级光纤路由的紧凑度与弯折损耗管理变得突出；本次核对资料仅披露太辰光光纤路由柔性板，未涉及模块内部保偏或抗弯裸纤供应商。'
    },
    {
     id:'conn',
     name:'光纤连接器与插芯',
     en:'Optical connector and ferrule',
     qty:'1–2口',
     blurb:'模块前端面板侧的标准化光接口与精密多芯插芯，决定前面板端口密度、插拔重复性与端面防尘性能。',
     facts:[
      ['US Conec联合康宁、藤仓与住友电工光波宣布建立多源供应框架，推动PRIZM TMT扩束插芯与配套MMC超小型多纤连接器在数据中心普及。','o46'],
      ['US Conec与Sanwa、Hakusan达成多源协议，由Hakusan依托低损MT工艺量产12芯与16芯TMT插芯以强化MMC超小型多纤连接器供应链。','o47'],
      ['SENKO将超小型高密度多纤连接器SN-MT技术授权给Lightera全球制造与供货，满足AI数据中心高端口密度与低插损布线需求。','o48'],
      ['太辰光2025年报自述为全球数据中心MPO/MTP高密度光纤连接器核心供应商，并披露持续推进核心部件MT插芯的研发与量产工作。','o49'],
      ['天孚通信2024年报披露其无源光器件整体解决方案涵盖陶瓷套管与插芯等基础部件。','o13']
     ],
     chain:[
      ['上游','特种工程塑料注塑模芯、氧化锆陶瓷粉体与亚微米精密模具'],
      ['中游','MT/TMT多芯插芯、扩束插芯、陶瓷套管与MMC/SN-MT/MPO连接器制造'],
      ['下游','800G/1.6T可插拔光模块光口及CPO高密前面板光纤跳线']
     ],
     sup:[
      ['US Conec','美国','PRIZM TMT扩束插芯与MMC超小型多纤连接器技术主导方','A',['o46','o47']],
      ['康宁','美国','参与PRIZM TMT扩束插芯与MMC连接器多源供应框架','A',['o46']],
      ['藤仓','日本','参与PRIZM TMT扩束插芯与MMC连接器多源供应框架','A',['o46']],
      ['住友电工光波','美国/日本','参与PRIZM TMT扩束插芯与MMC连接器多源供应框架','A',['o46']],
      ['Hakusan','日本','12芯与16芯TMT插芯低损MT工艺量产供应商','A',['o47']],
      ['Sanwa','日本','参与MMC超小型多纤连接器与TMT插芯多源协议','A',['o47']],
      ['SENKO','日本/美国','SN-MT超小型高密度多纤连接器技术授权方','A',['o48']],
      ['Lightera','美国','获SENKO授权全球制造与供货SN-MT多纤连接器','A',['o48']],
      ['太辰光','中国大陆','MPO/MTP高密度光纤连接器与MT插芯供应商','A',['o49']],
      ['天孚通信','中国大陆','陶瓷套管与插芯等无源光器件供应商','A',['o13']]
     ],
     rep:['o46','o47','o48','o49','o13'],
     take:'2026年MMC与SN-MT两大超小型多纤连接器阵营均密集落地多源授权，旨在通过去单源化打消超大规模数据中心导入顾虑，而高精度MT与TMT扩束插芯仍是该环节最核心的制造壁垒。'
    },
    {
     id:'tim',
     name:'导热界面材料',
     en:'Thermal interface material',
     qty:'若干',
     blurb:'填充在高发热电芯片、光引擎与金属壳体之间的导热垫片或导热凝胶，用于降低接触热阻并将热量传导至外壳散热片。',
     facts:[],
     chain:[
      ['上游','导热填料粉体与有机硅或相变基材'],
      ['中游','导热垫片、导热凝胶与相变片材成型加工'],
      ['下游','高速光模块及数据中心高热流密度封装热管理']
     ],
     sup:[],
     rep:[],
     take:'模块功耗持续上升使界面热阻与长期可靠性权重提高，但本次核对资料未覆盖导热界面材料供应商与规格。'
    },
    {
     id:'pull',
     name:'拉环与解锁机构',
     en:'Pull tab and latch',
     qty:'1套',
     blurb:'位于模块前端面板侧的机械解锁与插拔拉手，用于在交换机高密度端口阵列中锁定模块并实现单手拔出。',
     facts:[],
     chain:[
      ['上游','不锈钢冲压件、工程塑料与弹簧件'],
      ['中游','精密冲压、注塑成型与结构件装配'],
      ['下游','可插拔光模块外壳总成与机架面板运维']
     ],
     sup:[],
     rep:[],
     take:'拉环与解锁结构属于成熟机械标准件，主要制约高密度面板插拔便利性与防误脱可靠性；本次核对资料未涉及相关供应商。'
    }
   ]
  },
  optengine:{
   name:'光引擎',
   en:'Optical engine',
   scale:'示意模型，未按真实尺寸',
   intro:'光引擎是可插拔光模块与共封装光学（CPO）共同的光电转换核心，封装了激光器光源、调制与硅光PIC芯片、光电探测器及精密光耦合件。随着单波速率迈向200G且交换芯片带宽跨入51.2T至102.4T，上游InP激光器晶圆与硅光3D堆叠代工正成为扩产最密集的瓶颈环节。',
   stats:[
    ['约5,070万颗/月','TrendForce预测2026年全球EML与CW-DFB激光二极管合计月产能','o33'],
    ['降耗70%','博通自述Bailly 51.2T CPO相比可插拔方案降低光互连功耗','o44'],
    ['102.4Tbps','博通已出货Tomahawk 6 – Davisson CPO交换机（16颗6.4T光引擎）','o45'],
    ['3.5倍能效','英伟达自述GTC 2025硅光CPO交换机（激光器数减至四分之一）','o10']
   ],
   parts:[
    {
     id:'pic',
     name:'硅光芯片与共封装光学',
     en:'Silicon photonics PIC and CPO',
     qty:'1颗（CPO交换机为多颗阵列）',
     blurb:'基于CMOS兼容硅晶圆将波导、调制器、复用器与探测器单片集成的光子集成电路（PIC），既用于800G/1.6T可插拔模块，也是共封装光学（CPO）交换机的核心载体。',
     facts:[
      ['英伟达在GTC 2025发布Spectrum-X与Quantum-X硅光CPO交换机，自述通过激光器数量减至四分之一实现3.5倍能效、63倍信号完整性、10倍网络韧性与1.3倍部署速度提升；Quantum-X Photonics提供144口800Gb/s InfiniBand并采用液冷散热，Spectrum-X Photonics提供128口800G（100Tb/s）与512口800G（400Tb/s）规格。','o10'],
      ['英伟达GTC 2025官方公告披露其硅光CPO生态合作方共11家：台积电、波若威、Coherent、康宁、Fabrinet、鸿海、Lumentum、SENKO、矽品、住友电工与天孚通信；台积电在公告中证实其方案结合先进制程与TSMC-SoIC 3D堆叠技术。','o10'],
      ['据Tom\'s Hardware报道，台积电紧凑型通用光子引擎（COUPE）采用SoIC-X 3D堆叠技术，将65nm电芯片（EIC）与硅光芯片（PIC）垂直键合以降低互连阻抗与功耗。','o38'],
      ['据PIC Magazine报道预计，受AI基础设施对硅光与CPO需求增长拉动，台积电将在未来两年显著扩充PIC晶圆制造产能。','o39'],
      ['据PIC Magazine报道，博通向客户（没有点名）交付51.2Tbps CPO以太网交换机Bailly，将8颗6.4T硅光引擎与StrataXGS Tomahawk 5交换芯片集成于同一封装，博通自述较可插拔模块降低70%光互连功耗。','o44'],
      ['据ServeTheHome报道，博通已出货102.4Tbps CPO以太网交换机Tomahawk 6 – Davisson（没有点名客户），集成16颗采用台积电COUPE技术的6.4Tbps Davisson DR光引擎。','o45'],
      ['Tower Semiconductor宣布与英伟达合作，依托其先进硅光代工平台推进面向AI数据中心基础设施的1.6T高速光模块部署。','o34'],
      ['据Semiconductor Today报道，Tower Semiconductor与NewPhotonics启动集成激光器的光引擎硅光PIC大批量出货，当前覆盖800G至1.6T并规划未来6.4T NPO量产。','o35'],
      ['GlobalFoundries收购新加坡硅光代工厂Advanced Micro Foundry（AMF），整合新加坡与美国产能并自述按营收成为全球最大纯硅光晶圆代工厂。','o36'],
      ['GlobalFoundries自述在SiGe8XP支撑单波100G部署基础上，结合硅光平台与9HP+等高性能硅锗工艺推进单波200G（200G/λ）互连升级。','o37'],
      ['Jabil依托与Intel的硅光合作方案，联合MaxLinear实现800G硅光可插拔光模块量产；中际旭创2025年报亦披露800G与1.6T同时布局硅光方案，新易盛则于2026年3月发布6.4T NPO及12.8T XPO方案。','o40']
     ],
     chain:[
      ['上游','SOI绝缘体上硅晶圆、硅光PDK与先进3D堆叠封装工艺'],
      ['中游','硅光PIC晶圆代工、EIC/PIC三维键合与集成激光器硅光引擎制造'],
      ['下游','800G/1.6T硅光可插拔模块、NPO近封装与51.2T/102.4T CPO交换机']
     ],
     sup:[
      ['台积电','中国台湾','COUPE硅光引擎与SoIC-X 3D堆叠代工平台（英伟达与博通CPO合作方）','A',['o10','o38','o39','o45']],
      ['GlobalFoundries','美国','收购AMF后的纯硅光与SiGe晶圆代工厂','A',['o36','o37']],
      ['Tower Semiconductor','以色列','硅光晶圆代工平台（合作英伟达1.6T及NewPhotonics PIC量产）','A',['o34','o35']],
      ['NewPhotonics','以色列','集成激光器的800G/1.6T硅光PIC光引擎厂商','B',['o35']],
      ['Broadcom','美国','51.2T（Bailly）与102.4T（Tomahawk 6 – Davisson）CPO交换平台','B',['o44','o45']],
      ['NVIDIA','美国','Spectrum-X与Quantum-X硅光CPO交换机系统方','A',['o10']],
      ['Jabil','美国','承接Intel硅光合作的800G硅光模块与CPO制造服务商','A',['o40','o41']]
     ],
     rep:['o10','o34','o35','o36','o37','o38','o39','o44','o45'],
     take:'硅光已同时在可插拔与CPO两条路径上进入工程放量期：代工侧呈现台积电COUPE 3D堆叠、GlobalFoundries并购AMF与Tower量产集成激光器PIC三强角力，系统侧则由博通102.4T与英伟达Spectrum-X/Quantum-X牵引CPO商用试水。'
    },
    {
     id:'laser',
     name:'激光器芯片与外置光源',
     en:'Laser diode and CW source',
     qty:'1–8颗',
     blurb:'光引擎的光源核心，涵盖用于直调/外调的DFB、EML、短距多模VCSEL，以及为硅光与CPO提供连续光的大功率CW激光器芯片。',
     facts:[
      ['英伟达于2026年3月宣布向Lumentum投资20亿美元并签署数十亿美元多年期采购协议，锁定先进激光器产能并支持其美国新晶圆厂建设。','o42'],
      ['英伟达同期宣布向Coherent投资20亿美元并签署多年期非排他战略协议，涵盖数十亿美元先进激光器与光网络产品采购承诺及未来产能优先权。','o43'],
      ['Lumentum宣布收购Qorvo位于美国北卡罗来纳州格林斯伯勒的24万平方英尺厂房，用于扩建面向超大型AI数据中心的磷化铟（InP）光器件产线。','o25'],
      ['据Semiconductor Today报道，Lumentum格林斯伯勒新厂将建设6英寸InP晶圆产线，预计于2028年中实现量产爬坡并将英伟达列为关键客户。','o26'],
      ['据Semiconductor Today报道，Coherent获美国芯片法案5000万美元意向资助，用于扩建得州谢尔曼6英寸InP晶圆厂，计划使生产面积翻倍、晶圆产能增至四倍。','o27'],
      ['三菱电机于2024年4月量产用于800G/1.6T传输的200Gbps（112Gbaud PAM4）EML激光器芯片。','o30'],
      ['源杰科技2025年报披露其光通信芯片覆盖2.5G至200G及更高速率DFB与EML激光器系列，以及50mW、70mW、100mW大功率硅光CW光源，并指出AI应用直接带动100G PAM4 EML与70mW/100mW大功率激光器需求增长。','o31'],
      ['长光华芯2025年报披露光通信芯片已形成VCSEL、DFB、EML与PIN四大产品矩阵，前期布局业务获终端客户认可并实现批量出货（没有点名具体客户）。','o32'],
      ['新易盛（Eoptolink）在OFC 2025推出基于850nm 200G VCSEL的1.6T OSFP 2VR4多模光模块，单波速率达212Gb/s。','o8'],
      ['据Semiconductor Today援引TrendForce研究预测，受AI数据中心向1.6T演进驱动，2026年全球EML与CW-DFB激光二极管合计月产能将翻倍至约5070万颗。','o33'],
      ['英伟达在GTC 2025公告中自述其硅光CPO交换机架构将激光器数量减至四分之一。','o10']
     ],
     chain:[
      ['上游','磷化铟（InP）与砷化镓（GaAs）单晶衬底及MOCVD外延生长'],
      ['中游','4英寸至6英寸InP晶圆制造、光栅刻蚀与高速EML/CW-DFB/VCSEL芯片流片'],
      ['下游','800G/1.6T EML与硅光可插拔模块及CPO外置激光光源模块']
     ],
     sup:[
      ['Lumentum','美国','先进激光器与6英寸InP晶圆扩产方（英伟达投资与长协合作方）','A',['o25','o26','o42','o52']],
      ['Coherent','美国','先进激光器与6英寸InP晶圆扩产方（英伟达投资与长协合作方）','A',['o27','o43','o52']],
      ['三菱电机','日本','200Gbps（112Gbaud PAM4）EML激光器芯片量产供应商','A',['o30']],
      ['源杰科技','中国大陆','DFB/EML激光器芯片及50mW至100mW大功率硅光CW光源供应商','A',['o31']],
      ['长光华芯','中国大陆','VCSEL、DFB、EML光通信芯片供应商','A',['o32']],
      ['Broadcom','美国','Cignal AI所列关键光器件核心供应商之一','B',['o52']]
     ],
     rep:['o25','o26','o27','o30','o31','o32','o33','o42','o43'],
     take:'2026年英伟达合计40亿美元资本加长协锁定Lumentum与Coherent的6英寸InP产线，说明无论是1.6T EML还是硅光/CPO所需的大功率CW光源，上游InP激光器晶圆产能都是整个光互连链条最刚性的供给瓶颈，且新产能爬坡普遍延续至2028年前后。'
    },
    {
     id:'mod',
     name:'光调制器',
     en:'Optical modulator',
     qty:'集成于EML或硅光PIC内',
     blurb:'将高速电脉冲加载到光载波上的关键有源单元；在800G与1.6T数通模块中主要表现为与激光器单片集成的电吸收调制器（EML）及硅光芯片上的硅基调制器。',
     facts:[
      ['三菱电机于2024年4月量产用于800G/1.6T传输的200Gbps（112Gbaud PAM4）电吸收调制激光器（EML）芯片。','o30'],
      ['源杰科技2025年报披露产品覆盖100G PAM4 EML及200G与更高速率EML系列，AI算力建设直接带动100G PAM4 EML光芯片需求增长。','o31'],
      ['长光华芯2025年报披露光通信芯片矩阵包含EML产品，前期布局已实现批量出货（没有点名具体客户）。','o32'],
      ['中际旭创2025年报披露其800G OSFP与1.6T OSFP224光模块同时采用传统EML设计与硅光方案双平台路线。','o6'],
      ['据Semiconductor Today援引TrendForce研究预测，2026年全球EML与CW-DFB激光二极管合计月产能将翻倍至约5070万颗。','o33']
     ],
     chain:[
      ['上游','InP多量子阱外延材料或SOI硅光晶圆'],
      ['中游','高速电吸收调制激光器（EML）芯片制造或硅光PIC片上调制器集成'],
      ['下游','800G/1.6T单模可插拔光模块发射引擎']
     ],
     sup:[
      ['三菱电机','日本','200Gbps电吸收调制激光器（EML）芯片量产供应商','A',['o30']],
      ['源杰科技','中国大陆','100G PAM4至200G+ EML光芯片供应商','A',['o31']],
      ['长光华芯','中国大陆','EML光通信芯片供应商','A',['o32']]
     ],
     rep:['o30','o31','o32','o33','o6'],
     take:'在单波200G阶段，EML凭借成熟的高消光比表现仍是主力，同时模块厂普遍并行布局硅光调制路线以分散InP产能约束；本次核对资料集中于EML与硅光平台，未收录薄膜铌酸锂等独立分立调制器参数。'
    },
    {
     id:'pd',
     name:'光电探测器芯片',
     en:'Photodiode (PD)',
     qty:'1–8通道阵列',
     blurb:'位于接收端最前端的半导体芯片，负责将经光纤传来的高速光脉冲按比例还原为高频电信号，200G/通道对响应带宽与结电容提出严苛要求。',
     facts:[
      ['据Semiconductor Today报道，Coherent正式量产面向800G与1.6T光模块的高速磷化铟（InP）光电二极管阵列，并提供两种倒装焊盘构型以适配高速TIA。','o28'],
      ['三菱电机宣布继200Gbps EML量产后，于2024年10月起送样配套800G/1.6T的200Gbps PIN-PD光电探测器接收芯片。','o30'],
      ['长光华芯2025年报披露光通信芯片产品矩阵包含PIN探测器并已实现批量出货（没有点名具体客户）。','o32']
     ],
     chain:[
      ['上游','磷化铟（InP）衬底与高速PIN/锗硅外延片'],
      ['中游','高速InP PIN光电二极管阵列芯片制造与倒装凸点工艺'],
      ['下游','800G/1.6T光接收组件（ROSA）及高速光引擎接收端']
     ],
     sup:[
      ['Coherent','美国','800G/1.6T高速InP光电二极管阵列量产供应商','B',['o28']],
      ['三菱电机','日本','200Gbps PIN-PD光电探测器芯片供应商','A',['o30']],
      ['长光华芯','中国大陆','PIN光通信接收芯片供应商','A',['o32']]
     ],
     rep:['o28','o30','o32'],
     take:'高速探测器芯片随发射端同步向200G/通道演进，且通过倒装焊盘阵列化设计来缩短与TIA之间的互连距离、压低高频寄生损耗。'
    },
    {
     id:'lens',
     name:'微光学透镜与准直元件',
     en:'Micro-optics and lens',
     qty:'1组',
     blurb:'微米级准直透镜、聚焦透镜阵列、棱镜及扩束光学元件，负责在激光器、硅光芯片波导与光纤之间完成模场匹配与低损耦合。',
     facts:[
      ['天孚通信2024年报披露公司构建无源光器件整体解决方案与光电先进封装两大板块，包含微光学技术平台与产品解决方案（没有点名具体客户）。','o13'],
      ['US Conec联合康宁、藤仓与住友电工光波建立多源框架，推动采用扩束光学设计的PRIZM TMT扩束插芯在MMC超小型多纤平台落地。','o46']
     ],
     chain:[
      ['上游','光学玻璃、特种硅片、非球面微模具与增透镀膜工艺'],
      ['中游','微透镜阵列、准直器、微棱镜及扩束光学插芯加工'],
      ['下游','高速光引擎空间光耦合及高密度多纤扩束连接器']
     ],
     sup:[
      ['天孚通信','中国大陆','微光学技术平台与无源光器件产品方案商','A',['o13']],
      ['US Conec','美国','PRIZM TMT扩束光学插芯多源框架主导方','A',['o46']]
     ],
     rep:['o13','o46'],
     take:'高通道数光引擎与扩束多纤连接器共同放大了微光学元件的装配精度门槛，拥有一站式微光学平台与耦合封装能力的厂商更易切入高速引擎供应链。'
    },
    {
     id:'isolator',
     name:'光隔离器',
     en:'Optical isolator',
     qty:'1颗',
     blurb:'利用磁光法拉第旋转效应阻断端面反射光回射至激光器腔体的无源器件，用于抑制激光器噪声与波长漂移。',
     facts:[],
     chain:[
      ['上游','磁光晶体薄膜、偏振片与微磁体材料'],
      ['中游','微型光隔离器芯件切割、贴装与光学对准'],
      ['下游','激光器发射光组件与硅光外置光源耦合封装']
     ],
     sup:[],
     rep:[],
     take:'高调制速率下激光器对回波反射更为敏感，隔离器常与准直透镜集成于发射光路中；本次核对资料未覆盖具体供应商与产能。'
    },
    {
     id:'fau',
     name:'光纤阵列单元',
     en:'Fiber array unit (FAU)',
     qty:'1–2套',
     blurb:'利用精密V型槽将多根单模或保偏光纤以微米级间距固定并研磨端面的无源耦合组件，是硅光芯片与CPO光引擎进出光的关键接口。',
     facts:[
      ['天孚通信2024年报披露公司无源光器件与光电先进封装两大板块涵盖光纤阵列（FAU）无源光器件产品解决方案，并在苏州、江西与泰国春武里建有规模量产基地（没有点名具体客户）。','o13'],
      ['英伟达在GTC 2025硅光CPO官方公告中将天孚通信列为11家硅光CPO生态合作方之一（公告未逐一细分各家供货部件）。','o10']
     ],
     chain:[
      ['上游','石英或硅基精密V型槽基片、保偏光纤与紫外固化光学胶'],
      ['中游','多通道FAU高精度排纤、端面研磨、镀膜与自动耦合测试'],
      ['下游','800G/1.6T硅光引擎及CPO交换机高密度光纤耦合接口']
     ],
     sup:[
      ['天孚通信','中国大陆','光纤阵列（FAU）无源光器件方案商及英伟达CPO生态合作方','A',['o13','o10']]
     ],
     rep:['o13','o10'],
     take:'硅光与CPO需要把成倍增加的激光器入光和信号出光通道接入有限芯片边缘，高密度低损耗FAU的重要性随之抬升；公开披露的一手信息目前集中在天孚通信等头部封装件厂商。'
    },
    {
     id:'tec',
     name:'热电制冷器',
     en:'Thermoelectric cooler',
     qty:'视温控需求配置',
     blurb:'基于帕尔帖效应的微型半导体制冷控温元件，用于将对温度敏感的激光器或波分复用芯片稳定在目标工作温区。',
     facts:[],
     chain:[
      ['上游','热电半导体晶棒材料与氧化铝或氮化铝陶瓷基板'],
      ['中游','微型热电粒子切割、焊接与金属化封装'],
      ['下游','温控型激光器封装、相干光组件与多波分模块']
     ],
     sup:[],
     rep:[],
     take:'非制冷方案可节省功耗与封装空间，而波分与窄线宽场景仍依赖精密控温；本次核对资料未涵盖热电制冷器厂商及规格。'
    },
    {
     id:'substrate',
     name:'精密陶瓷基板与InP衬底',
     en:'Ceramic substrate and InP wafer',
     qty:'1套（封装基板）',
     blurb:'兼具高速高频电气布线、热匹配与气密支撑功能的封装陶瓷基板及光中介层，以及上游激光器与探测器芯片赖以生长的磷化铟（InP）单晶衬底。',
     facts:[
      ['京瓷（Kyocera）在OFC 2026展示高速光电多层精密陶瓷封装与基板，自述其多层陶瓷高速布线方案已覆盖从早期155Mbps演进至1.6Tbps光器件。','o50'],
      ['据TrendForce报道，住友电工追加投入180亿日元扩大磷化铟（InP）衬底产能，目标到2028财年将InP衬底产能提升至2024财年水平的3.1倍。','o29'],
      ['POET与Semtech联合发布的1.6T DR8与2xFR4光接收引擎采用POET芯片级光中介层作为光电集成载体。','o24']
     ],
     chain:[
      ['上游','高纯铟/磷单晶生长原料与氮化铝/氧化铝精密陶瓷粉体'],
      ['中游','InP单晶衬底抛光片、多层高频陶瓷封装基板与芯片级光中介层制造'],
      ['下游','高速EML/CW激光器与PD外延流片及1.6T光引擎封装']
     ],
     sup:[
      ['京瓷','日本','高速光电多层精密陶瓷封装与基板供应商（最高覆盖1.6Tbps）','A',['o50']],
      ['住友电工','日本','磷化铟（InP）外延衬底供应商（目标2028财年扩至2024财年3.1倍）','B',['o29']],
      ['POET Technologies','加拿大','芯片级光中介层平台供应商','A',['o24']]
     ],
     rep:['o50','o29','o24'],
     take:'向上看，InP单晶衬底是6英寸激光器产线扩产的前置瓶颈，住友电工加码180亿日元扩产印证其紧缺周期较长；向封装看，1.6T高频布线正在推动多层精密陶瓷与芯片级光中介层同步升级。'
    },
    {
     id:'wirebond',
     name:'引线键合',
     en:'Wire bonding',
     qty:'若干',
     blurb:'通过微米级金属引线实现光芯片、电芯片与封装基板之间电气互连的传统微组装工艺，主要决定高频通道的寄生电感与封装良率。',
     facts:[],
     chain:[
      ['上游','高纯键合金属丝与劈刀耗材'],
      ['中游','高速高精度引线键合设备与光电微组装工艺'],
      ['下游','可插拔光引擎封装与光电芯片混合集成']
     ],
     sup:[],
     rep:[],
     take:'随着单通道波特率持续抬升，传统打线引入的寄生电感成为带宽瓶颈，业界正逐步与倒装焊及三维堆叠互连并行演进；本次核对资料未涉及键合设备或耗材供应商。'
    }
   ]
  }
 };

 const ORDER=['optmod','optengine'];

 const TIMELINE=[
  ['2023-03','optmod','中际旭创在OFC 2023展示基于单通道200G光技术的1.6T OSFP-XD DR8+可插拔光模块，自述0至70℃商业温区2公里传输功耗低于23W','o5'],
  ['2023-11','optmod','据Semiconductor Today报道，Lumentum以约7.5亿美元现金完成对云光模块厂商Cloud Light的收购','o11'],
  ['2024-03','optmod','Marvell发布Nova 2 1.6T PAM4光DSP，自述为业界首款同时集成单通道200Gbps电接口与200Gbps光接口的1.6T光DSP','o15'],
  ['2024-03','optengine','据PIC Magazine报道，博通向客户（没有点名）交付51.2Tbps CPO以太网交换机Bailly，集成8颗6.4T硅光引擎，自述较可插拔方案降低70%光互连功耗','o44'],
  ['2024-04','optengine','据Tom\'s Hardware报道，台积电披露紧凑型通用光子引擎（COUPE），采用SoIC-X 3D堆叠技术将65nm电芯片（EIC）与硅光芯片（PIC）垂直键合','o38'],
  ['2024-06','optmod','QSFP-DD MSA发布硬件规范Rev 7.1，正式覆盖400G QSFP-DD、800G QSFP-DD800与1.6T QSFP-DD1600八通道双密度可插拔模块','o2'],
  ['2024-08','optengine','三菱电机宣布继2024年4月量产200Gbps（112Gbaud PAM4）EML激光器芯片后，将于同年10月起送样配套200Gbps PIN-PD接收芯片','o30'],
  ['2025-01','optmod','据optics.org报道，Fabrinet于2025年初在泰国春武里园区动工建设200万平方英尺的Building 10新厂区，计划将总制造面积扩大超过50%','o12'],
  ['2025-03','optengine','英伟达在GTC 2025发布Spectrum-X与Quantum-X硅光CPO交换机，自述激光器减至四分之一并提升3.5倍能效，同步披露台积电、天孚通信等11家CPO生态伙伴','o10'],
  ['2025-03','optmod','新易盛（Eoptolink）在OFC 2025推出基于850nm 200G VCSEL的1.6T OSFP 2VR4多模光模块，单波速率达212Gb/s','o8'],
  ['2025-09','optmod','据SDxCentral报道，Credo发布支持单通道224G PAM4的Bluebird 1.6T光DSP，自述面向800G与1.6T模块功耗低于20W、时延低于40纳秒','o20'],
  ['2025-10','optengine','据ServeTheHome报道，博通出货102.4Tbps CPO以太网交换机Tomahawk 6 – Davisson（没有点名客户），集成16颗采用台积电COUPE技术的6.4Tbps光引擎','o45'],
  ['2025-11','optengine','GlobalFoundries收购新加坡硅光代工厂Advanced Micro Foundry（AMF），自述按营收成为全球最大纯硅光晶圆代工厂','o36'],
  ['2026-02','optengine','Tower Semiconductor宣布与英伟达合作，依托其先进硅光代工平台推进面向AI数据中心基础设施的1.6T高速光模块部署','o34'],
  ['2026-03','optengine','英伟达宣布向Lumentum投资20亿美元并签署数十亿美元多年期采购协议，锁定先进激光器产能并支持其美国新晶圆厂建设','o42'],
  ['2026-03','optengine','英伟达宣布向Coherent投资20亿美元并签署多年期非排他战略协议，涵盖数十亿美元先进激光器与光网络产品采购承诺','o43'],
  ['2026-03','optmod','Marvell宣布3nm 1.6T PAM4光DSP平台Ara已面向全球超大规模与云客户实现大规模量产出货（没有点名具体客户）','o16'],
  ['2026-03','optmod','据SDxCentral报道，Broadcom发布3nm单通道400G光DSP芯片Taurus（BCM83640），片内集成激光驱动器以支撑1.6T及未来3.2T演进','o19'],
  ['2026-03','optengine','Lumentum宣布收购Qorvo位于美国北卡罗来纳州格林斯伯勒的24万平方英尺厂房，用于扩建面向AI数据中心的磷化铟（InP）光器件产线','o25'],
  ['2026-06','optengine','据Semiconductor Today报道，Coherent获美国芯片法案5000万美元意向资助，用于扩建得州谢尔曼6英寸InP晶圆厂','o27'],
  ['2026-07','optengine','据TrendForce报道，住友电工追加投入180亿日元扩建InP衬底产能，目标到2028财年提升至2024财年水平的3.1倍','o29'],
  ['2026-09','optengine','据Semiconductor Today报道，Tower Semiconductor与NewPhotonics启动集成激光器的硅光PIC大批量出货，覆盖800G至1.6T并规划6.4T NPO','o35'],
  ['2026-11','optmod','TrendForce预测2027年全球可插拔光模块营收将同比增长76%，其中1.6T产品将取代800G成为主力并贡献约56%营收','o54']
 ];

 TOPICS.optics={id:'optics',name:'光模块与共封装光学',en:'Optical modules &amp; CPO',root:'optmod',main:{optmod:'optengine'},tl:{optmod:'光模块',optengine:'光引擎'},tlTitle:'光互连大事记',tlSpan:'2023–2026',SRC,LEVELS,ORDER,TIMELINE};
})();
