(function(){
 const SRC={
  s1:{t:'SK 海力士 12 层 HBM3E 全球率先量产新闻稿',p:'SK hynix',d:'2024-09-26',u:'https://news.skhynix.com/en/sk-hynix-begins-volume-production-of-the-world-first-12-layer-hbm3e/',k:'官方',sum:'SK 海力士自述以 12 层 3 GB DRAM 芯片堆叠出与上一代 8 层相同厚度的 HBM3E，容量提高 50%、散热性能提升 10% 并增强翘曲控制。'},
  s2:{t:'SK 海力士 HBM4 开发完成并构建量产体系新闻稿',p:'SK hynix',d:'2025-09-12',u:'https://news.skhynix.com/cn/sk-hynix-completes-worlds-first-hbm4-development-and-readies-mass-production/',k:'官方',sum:'SK 海力士自述其 HBM4 采用翻倍至 2048 条的 I/O 通道，带宽扩大一倍、能效提升 40% 以上，并采用第五代 10 纳米级（1b）DRAM 工艺与自主先进 MR-MUF 技术。'},
  s3:{t:'三星电子 36 GB HBM3E 12H 开发新闻稿',p:'Samsung Electronics',d:'2024-02-27',u:'https://news.samsung.com/global/samsung-develops-industry-first-36gb-hbm3e-12h-dram',k:'官方',sum:'三星电子自述其 12 层 HBM3E 12H 提供最高 1,280 GB/s 带宽与 36 GB 容量，并借助更薄 NCF 实现 7 微米芯片间隙、消除层间空洞并缓解薄裸片翘曲。'},
  s4:{t:'三星电子商用 HBM4 量产并出货新闻稿',p:'Samsung Electronics',d:'2026-02-12',u:'https://news.samsung.com/global/samsung-ships-industry-first-commercial-hbm4-with-ultimate-performance-for-ai-computing',k:'官方',sum:'三星电子自述于 2026 年 2 月 12 日启动商用 HBM4 量产出货，12 层堆叠提供 24 GB 至 36 GB 容量、11.7 Gbps 稳定速率、最高 3.3 TB/s 单颗带宽及 4 nm 逻辑基底裸片。'},
  s5:{t:'美光 24 GB 8 层 HBM3E 量产新闻稿',p:'Micron Technology',d:'2024-02-26',u:'https://investors.micron.com/news/press-release/2024/Micron-Commences-Volume-Production-of-Industry-Leading-HBM3E-Solution-to-Accelerate-the-Growth-of-AI-02-26-2024/default.aspx',k:'官方',sum:'美光自述采用 1-beta 工艺与先进 TSV 开发 24 GB 8 层 HBM3E，将搭载于计划 2024 年第二季度开始出货的 NVIDIA H200 Tensor Core GPU。'},
  s6:{t:'美光 HBM4 向关键客户送样新闻稿',p:'Micron Technology',d:'2025-06-10',u:'https://investors.micron.com/news/press-release/2025/Micron-Ships-HBM4-to-Key-Customers-to-Power-Next-Gen-AI-Platforms-06-10-2025/default.aspx',k:'官方',sum:'美光自述其 HBM4 采用 2048-bit 接口，单颗内存堆栈速度超过 2.0 TB/s，性能较上一代提升 60% 以上。'},
  s7:{t:'SK 海力士与台积电合作新闻稿',p:'SK hynix',d:'2024-04-19',u:'https://news.skhynix.com/en/sk-hynix-partners-with-tsmc-to-strengthen-hbm-technological-leadership/',k:'官方',sum:'SK 海力士自述其与台积电的合作首先聚焦于提升安装在 HBM 封装最底部的基底裸片（base die）性能。'},
  s8:{t:'三星电子 HBM4 核心规格信息图页面',p:'Samsung Electronics',d:'2026-03-13',u:'https://news.samsungsemiconductor.com/global/video-the-hbm4-infographic-key-specs-and-performance-leap/',k:'官方',sum:'三星电子自述其 HBM4 将第六代 10 纳米级（1c）DRAM 核心裸片工艺与 4 nm 逻辑基底裸片相结合，整合自身存储与晶圆代工能力。'},
  s9:{t:'SK 海力士 HBM3 量产工程团队访谈',p:'SK hynix',d:'2022-06-22',u:'https://news.skhynix.com/en/meet-the-engineers-leading-the-worlds-first-mass-production-of-hbm3/',k:'官方',sum:'SK 海力士说明 TSV 硅通孔技术在 DRAM 芯片上钻出数千个微孔，并通过贯穿微孔的电极垂直连接多层芯片传输数据。'},
  s10:{t:'Semiconductor Engineering：HBM4 沿用微凸点并推迟混合键合',p:'Semiconductor Engineering',d:'2026-01-13',u:'https://semiengineering.com/hbm4-sticks-with-microbumps-postponing-hybrid-bonding/',k:'媒体',sum:'报道 HBM 微凸点间距从历来的约 40 µm 向 HBM4 的趋近 10 µm 演进，以及 JEDEC 将模块高度上限从 720 µm 放宽至 775 µm。'},
  s11:{t:'SK 海力士 MR-MUF 与 EMC 封装技术文章',p:'SK hynix',d:'2024-07-30',u:'https://news.skhynix.com/en/rulebreaker-revolutions-mr-muf-unlocks-hbm-heat-control/',k:'官方',sum:'SK 海力士介绍热固性环氧模塑料（EMC）兼具机械与电绝缘性及耐热性，用于保障高环境可靠性并控制芯片翘曲。'},
  s12:{t:'TrendForce：HBM 顶部虚拟硅片功能报道',p:'TrendForce',d:'2026-07-02',u:'https://www.trendforce.com/news/2026/07/02/news-samsung-files-new-hbm-dummy-die-patent-to-enhance-high-stack-reliability-seen-as-aimed-at-16-layer-hbm5/',k:'机构',sum:'指出顶部虚拟硅片（dummy die）用于维持所需封装高度、保护存储堆栈并辅助散热。'},
  s13:{t:'TechInsights：NVIDIA HGX B200（GB100）拆解分析博客',p:'TechInsights',d:'2025-04-14',u:'https://www.techinsights.com/blog/techinsights-nvidia-hgx-b200-analysis-reveals-hbm3e-supplier-and-advanced-packaging-innovation',k:'拆解',sum:'TechInsights 对所拆解的那一台 HGX B200 样本分析显示，其 GB100 将 8 颗 HBM 与两倍光罩尺寸的台积电硅片并排合封。'},
  s14:{t:'NVIDIA H200 搭载 HBM3e 官方新闻稿',p:'NVIDIA',d:'2023-11-13',u:'https://nvidianews.nvidia.com/news/nvidia-supercharges-hopper-the-worlds-leading-ai-computing-platform',k:'官方',sum:'NVIDIA 自述搭载 HBM3e 的 H200 提供 141 GB 内存与 4.8 TB/s 带宽，较 A100 容量近乎翻倍、带宽增至 2.4 倍。'},
  s15:{t:'AMD Instinct MI300X 架构技术文档',p:'AMD',d:'2026-12-01',u:'https://instinct.docs.amd.com/projects/amdgpu-docs/en/latest/gpu-partitioning/mi300x/overview.html',k:'官方',sum:'AMD 官方文档说明 Instinct MI300X 集成 8 颗 HBM 堆栈，提供 192 GB 统一内存。'},
  s16:{t:'JEDEC 发布 JESD270-4 HBM4 标准新闻稿',p:'JEDEC',d:'2025-04-16',u:'https://www.jedec.org/news/pressreleases/jedec%C2%AE-and-industry-leaders-collaborate-release-jesd270-4-hbm4-standard-advancing',k:'官方',sum:'JEDEC 发布 HBM4 标准：2048-bit 接口最高 8 Gb/s、2 TB/s 总带宽，支持 4/8/12/16 层堆叠与 24 Gb/32 Gb 裸片（最高 64 GB），并引入 DRFM 改善行锤防护与 RAS。'},
  s17:{t:'JEDEC 发布 JESD235A HBM 更新标准新闻稿',p:'JEDEC',d:'2016-01-12',u:'https://www.jedec.org/news/pressreleases/jedec-updates-groundbreaking-high-bandwidth-memory-hbm-standard',k:'官方',sum:'JEDEC 于 2016 年 1 月发布 JESD235A 更新标准，借助宽 I/O 与 TSV 支持单颗最高 8 GB 容量与最高 256 GB/s 带宽。'},
  s18:{t:'JEDEC 发布 JESD238 HBM3 标准新闻稿',p:'JEDEC',d:'2022-01-27',u:'https://www.jedec.org/news/pressreleases/jedec-publishes-hbm3-update-high-bandwidth-memory-hbm-standard',k:'官方',sum:'JEDEC 于 2022 年 1 月发布 HBM3 标准，将独立通道从 HBM2 的 8 个翻倍至 16 个，配合每通道两个伪通道虚拟支持 32 个通道。'},
  s19:{t:'SK 海力士向 NVIDIA 供应 HBM3 新闻稿',p:'SK hynix',d:'2022-06-08',u:'https://news.skhynix.com/en/sk-hynix-to-supply-industrys-first-hbm3-dram-to-nvidia/',k:'官方',sum:'SK 海力士于 2022 年 6 月自述将为预计于当年第三季度起出货的 NVIDIA 系统提供 HBM3。'},
  s20:{t:'Semiconductor Engineering：HBM 层数增加带来的 TSV 面积挑战',p:'Semiconductor Engineering',d:'2026-08-27',u:'https://semiengineering.com/issues-stack-up-with-more-hbm-layers/',k:'媒体',sum:'指出通过增加 TSV 提升带宽的缺点在于 TSV 阵列占用硅片面积，迫使设计持续缩小 TSV 间距。'},
  s21:{t:'SK 海力士 24 GB HBM3 开发新闻稿',p:'SK hynix',d:'2021-10-20',u:'https://news.skhynix.com/cn/sk-hynix-announces-development-of-hbm3-dram/',k:'官方',sum:'SK 海力士自述将单片 DRAM 芯片高度磨削至约 30 微米（相当于 A4 纸厚度的 1/3），再用 TSV 垂直连接 12 颗芯片实现 24 GB 容量。'},
  s22:{t:'SK 海力士半导体后道封装科普（KGSD）',p:'SK hynix',d:'2023-10-05',u:'https://news.skhynix.com/en/semiconductor-back-end-process-episode-8-the-process-stages-of-wafer-level-packages/',k:'官方',sum:'SK 海力士解释已知合格堆叠裸片（KGSD）指经过测试确认品质合格的堆叠芯片产品，HBM 即为典型代表。'},
  s23:{t:'Semiconductor Engineering：HBM 测试左移与冗余修复',p:'Semiconductor Engineering',d:'2026-05-12',u:'https://semiengineering.com/hbm-shifts-testing-left-to-preserve-ai-chip-yield/',k:'媒体',sum:'报道指出由于存储位单元密度极高，冗余修复在 HBM 测试中起关键作用，否则晶圆级良率将显著降低。'},
  s24:{t:'泛林集团 Syndion 深硅刻蚀产品页',p:'Lam Research',d:'2026-12-01',u:'https://www.lamresearch.com/product/syndion-product-family/',k:'官方',sum:'泛林集团自述其 Syndion 系列针对深硅刻蚀优化，提供高精度所需的深度与跨晶圆均匀性控制。'},
  s25:{t:'Semiconductor Engineering：TSV 复杂度与制造瓶颈',p:'Semiconductor Engineering',d:'2026-04-22',u:'https://semiengineering.com/tsv-complexity-leads-to-manufacturing-bottleneck/',k:'媒体',sum:'报道 HBM 内部 TSV 的直径通常为 2 至 5 微米，深度为 30 至 60 微米。'},
  s26:{t:'Semiconductor Engineering：TSV 阻挡层与沉积工艺',p:'Semiconductor Engineering',d:'2025-01-06',u:'https://semiengineering.com/whats-next-for-tsvs/',k:'媒体',sum:'介绍在 TSV 孔壁与孔底通过 PVD、长抛距 PVD 或原子层沉积（ALD）共形沉积 TaN 或 TiN 阻挡层金属。'},
  s27:{t:'泛林集团 SABRE 3D 晶圆电镀产品页',p:'Lam Research',d:'2026-12-01',u:'https://www.lamresearch.com/product/sabre-3d/',k:'官方',sum:'泛林集团自述 SABRE 3D 系列结合 SABRE Electrofill 技术，为晶圆级封装（WLP）与 TSV 提供高产能高质量电镀膜层。'},
  s28:{t:'MDPI Materials 论文：HBM 微凸点尺寸与互连作用',p:'MDPI Materials',d:'2025-10-03',u:'https://www.mdpi.com/1996-1944/18/19/4602',k:'研究',sum:'开放获取论文指出，HBM 所用微凸点平均尺寸为 20 µm，用于芯片之间以及芯片与基板之间的电连接。'},
  s29:{t:'韩美半导体获 SK 海力士 TC 键合机订单公告',p:'HANMI Semiconductor',d:'2023-10-04',u:'https://www.hanmisemi.com/index.php?module=Board&action=SiteBoardEn&sMode=VIEW_FORM&iBrdNo=5&iBrdContNo=243&sBrdContRe=0&sSearchField=&sSearchValue=&CurrentPage=4',k:'官方',sum:'韩美半导体自述于 2023 年 10 月 4 日获 SK 海力士价值 596.17 亿韩元的 DUAL TC BONDER GRIFFIN 设备订单。'},
  s30:{t:'ASMPT 2024 年第三季度业绩公告',p:'ASMPT',d:'2024-10-30',u:'https://www.asmpt.com/en/investor-relations/news-events/asmpt-announces-2024-third-quarter-results/',k:'官方',sum:'ASMPT 自述获得面向客户 12 层 HBM3e 产能爬坡的批量订单，设备将在后续季度陆续交付。'},
  s31:{t:'Besi 与应用材料混合键合合作公告',p:'BE Semiconductor Industries (Besi)',d:'2026-10-27',u:'https://www.besi.com/investor-relations/press-releases/details/applied-materials-to-increase-its-strategic-investment-in-be-semiconductor-industries/',k:'官方',sum:'Besi 自述其与应用材料自 2020 年起合作开发并商业化面向领先半导体制造商的集成混合键合量产系统。'},
  s32:{t:'Resonac 150 亿日元扩产封装材料新闻稿',p:'Resonac',d:'2024-03-29',u:'https://www.resonac.com/news/2024/03/29/3007.html',k:'官方',sum:'Resonac 自述 NCF 需满足粘接强度、可靠器件连接与低于微米级厚度公差，并计划投资 150 亿日元自 2024 年起分阶段投运扩产设施。'},
  s33:{t:'TrendForce 转引 ZDNet：日本 NAMICS 几近独供 HBM 底填材料',p:'TrendForce',d:'2025-09-02',u:'https://www.trendforce.com/news/2025/09/02/news-memory-giant-fragile-link-koreas-reliance-on-japan-in-hbm-supply-chain/',k:'机构',sum:'TrendForce 转引 ZDNet 报道称，HBM 堆叠必需的底填材料几乎由日本 NAMICS 独家供应。'},
  s34:{t:'东京电子 Synapse 晶圆临时键合与解键合产品页',p:'Tokyo Electron',d:'2026-12-01',u:'https://www.tel.com/product/synapse-ulucus.html',k:'官方',sum:'东京电子自述 Synapse V 与 Synapse Z Plus 为 300 mm 晶圆键合/解键合系统，用于高效完成临时键合与解键合工艺。'},
  s35:{t:'台积电第五代 CoWoS-S5 3 倍光罩硅中介层论文摘要',p:'TSMC',d:'2021',u:'https://research.tsmc.com/english/research/interconnect/off-chip-interconnect/publish-time-1.html',k:'官方',sum:'台积电自述 CoWoS-S5 借助掩模拼接实现 3 倍完整光罩尺寸（约 2500 平方毫米）的硅中介层。'},
  s36:{t:'台积电 2026 北美技术论坛 14 倍光罩 CoWoS 路线图新闻稿',p:'TSMC',d:'2026-04-22',u:'https://pr.tsmc.com/english/news/3302',k:'官方',sum:'台积电自述可集成约 10 颗大型计算裸片与 20 颗 HBM 堆栈的 14 倍光罩尺寸 CoWoS 计划于 2028 年量产。'},
  s37:{t:'TrendForce：CoWoS-L 嵌入式硅桥技术研究新闻稿',p:'TrendForce',d:'2026-09-18',u:'https://www.trendforce.com/presscenter/news/20260918-13241.html',k:'机构',sum:'指出 CoWoS-L 通过在中介层内嵌入高速硅桥裸片提供更高灵活性，增强计算裸片与 HBM 之间的集成与互连。'},
  s38:{t:'英特尔 2025 财年 Form 10-K 年报',p:'Intel Corporation',d:'2026-01-22',u:'https://www.sec.gov/Archives/edgar/data/50863/000005086326000011/intc-20251227.htm',k:'官方',sum:'英特尔在 2025 年 10-K 年报中自述，EMIB 2.5D 集成技术于 2017 年进入量产，2025 年推出 EMIB-T 并预计自 2026 年起扩大采用。'},
  s39:{t:'台积电 CoWoS-R 4 层 2/2 µm 重布线层论文摘要',p:'TSMC',d:'2026-12-01',u:'https://research.tsmc.com/page/interconnect/50.html',k:'官方',sum:'台积电自述最小线宽/线距为 2/2 µm 的 4 层重布线层（RDL）稳健性良好，可保障高性能计算产品的长功能寿命。'},
  s40:{t:'Semiconductor Engineering：扇出封装与系统级封装重布线层进展',p:'Semiconductor Engineering',d:'2022-09-15',u:'https://semiengineering.com/improving-redistribution-layers-for-fan-out-packages-and-sips/',k:'媒体',sum:'报道安靠（Amkor）方面指出 HBM 数据总线需要 4 层 RDL，并估计未来数年约 85% 的封装需求可由 4 层 RDL 满足。'},
  s41:{t:'Semiconductor Engineering：先进封装凸点间距微缩',p:'Semiconductor Engineering',d:'2021-10-25',u:'https://semiengineering.com/scaling-bump-pitches-in-advanced-packaging/',k:'媒体',sum:'介绍先进封装互连层级，指出 C4 凸点负责将有机载板与中介层连接起来。'},
  s42:{t:'味之素 ABF 增层绝缘膜技术页',p:'Ajinomoto Group',d:'2026-12-01',u:'https://www.ajinomoto.com/innovation/our_innovation/buildupfilm',k:'官方',sum:'味之素集团自述 ABF 薄膜表面适配激光加工与直接镀铜工艺，用于在载板上形成微米级电路。'},
  s43:{t:'NVIDIA 扩大供应链合作伙伴扩产承诺新闻稿',p:'NVIDIA',d:'2026-11-17',u:'https://nvidianews.nvidia.com/news/nvidia-expands-commitments-with-supply-chain-partners-to-support-ai-infrastructure-buildout',k:'官方',sum:'NVIDIA 自述于 2026 年 10 月与 Amkor、揖斐电、京元电子、三星电机、矽品及欣兴电子宣布制造扩产承诺。'},
  s44:{t:'Semiconductor Engineering：大芯片散热盖与加强环封装挑战',p:'Semiconductor Engineering',d:'2025-05-22',u:'https://semiengineering.com/cooling-chips-still-a-top-challenge/',k:'媒体',sum:'报道指出对于没有散热盖机械支撑的芯片，在载板边缘设置加强环等结构可提供刚性并在温变时抑制翘曲。'},
  s45:{t:'Cadence 技术博客：从初代 HBM 到 HBM4 的世代演进',p:'Cadence Design Systems',d:'2025-09-04',u:'https://community.cadence.com/cadence_blogs_8/b/fv/posts/high-bandwidth-memory-evolution-from-first-generation-hbm-to-the-latest-hbm4',k:'官方',sum:'梳理高带宽内存标准演进，记录 JEDEC 于 2013 年 10 月发布初代 HBM 标准 JESD235。'}
 };

 const LEVELS={
  hbm_stack:{
   name:'HBM 堆栈整颗',
   en:'HBM stack',
   scale:'示意模型，未按真实尺寸',
   intro:'高带宽内存（HBM）并不是把内存条插在主板上，而是把多层磨得极薄的 DRAM 存储裸片像盖高楼一样垂直摞在一颗基底逻辑裸片上，再用贯穿硅片的数千条竖向微小铜柱（TSV）和层间微凸点把整座楼连成一体。做好后的整颗 HBM 堆栈高度不到一毫米，直接紧挨着 GPU 并排装在同一块中介层上，用极宽的并行通道和极短的走线距离，在有限功耗下给计算芯片喂进每秒数 TB 的数据。',
   stats:[
    ['最高 3.3 TB/s','三星电子自述商用 HBM4 单颗堆栈最高总带宽','s4'],
    ['超过 2.0 TB/s','美光自述 HBM4 单颗内存堆栈带宽','s6'],
    ['775 µm','Semiconductor Engineering 报道 JEDEC 修订后的 HBM 模块高度上限','s10'],
    ['7 µm','三星电子自述 HBM3E 12H 采用 NCF 实现的芯片层间间隙','s3']
   ],
   parts:[
    {
     id:'core',name:'DRAM 核心裸片',en:'DRAM core die',qty:'4 至 16 层',drill:'hbm_die',
     blurb:'真正存放权重和数据的“存储楼层”。传统内存把一颗颗芯片平铺在电路板上，HBM 则是把 4 层、8 层、12 层甚至 16 层磨薄的 DRAM 芯片叠成一摞，在指甲盖大小的面积里塞进几十 GB 的高速容量。',
     facts:[
      ['SK 海力士自述，其 12 层 HBM3E 将 12 层 3 GB DRAM 芯片堆叠在与上一代 8 层产品相同的厚度内，容量提高 50%。','s1'],
      ['SK 海力士自述，其完成开发并构建量产体系的 HBM4 采用较前代翻倍的 2048 条数据传输通道（I/O），将带宽扩大一倍，能效提升 40% 以上（原文没有点名客户）。','s2'],
      ['三星电子自述，其 12 层堆叠的 HBM3E 12H 提供最高 1,280 GB/s 带宽与 36 GB 容量（原文没有点名客户）。','s3'],
      ['三星电子自述，其商用出货的 HBM4 通过 12 层堆叠提供 24 GB 至 36 GB 容量，单颗堆叠总带宽较 HBM3E 提升至 2.7 倍、最高达 3.3 TB/s（原文没有点名客户）。','s4'],
      ['美光自述，其 HBM3E 具备 24 GB 容量，24 GB 8 层（8H）HBM3E 将搭载于计划 2024 年第二季度开始出货的 NVIDIA H200 Tensor Core GPU。','s5'],
      ['美光自述，其 HBM4 采用 2048-bit 接口，单颗内存堆栈速度超过 2.0 TB/s，性能较上一代提升 60% 以上（原文没有点名客户）。','s6'],
      ['JEDEC 发布的 JESD235A 标准利用宽 I/O 与 TSV 技术，支持单颗最高 8 GB 容量与最高 256 GB/s 带宽。','s17']
     ],
     chain:[
      ['上游','12 英寸大硅片、极紫外（EUV）光刻机、高介电常数电容沉积设备与特种电子气体'],
      ['中游','先进 DRAM 核心晶圆制造、晶圆级冗余修复测试以及多层垂直堆叠整合'],
      ['下游','AI 训练与推理 GPU、数据中心加速卡及高性能计算超算节点的高带宽显存供应']
     ],
     sup:[
      ['SK 海力士','韩国','12 层 HBM3E 与 HBM4 核心裸片及堆栈','A',['s1','s2']],
      ['三星电子','韩国','HBM3E 12H 与商用 HBM4 核心裸片及堆栈','A',['s3','s4']],
      ['美光科技','美国','24 GB 8 层 HBM3E 与 HBM4 核心裸片及堆栈','A',['s5','s6']]
     ],
     rep:['s1','s2','s3','s4','s5','s6','s17'],
     take:'堆的层数越多，单颗芯片的良率要求就越苛刻——12 层里只要坏掉任何一层且无法修复，整颗堆栈就得报废；同时外框总高度被标准卡死，层数翻倍就得把每片硅片磨得更薄、把层间距压得更窄。'
    },
    {
     id:'base',name:'基底/逻辑裸片',en:'Base / logic die',qty:'1 颗',
     blurb:'垫在整摞存储芯片最底层的“总控地基”。它不负责存数据，而是专门负责对接旁边的 GPU 控制器、统一调度上面每一层 DRAM 的读写信号、管理供电与测试，到了 HBM4 世代开始转向先进逻辑代工制程。',
     facts:[
      ['SK 海力士自述，其与台积电的合作首先聚焦于提升安装在 HBM 封装最底部的基底裸片（base die）性能。','s7'],
      ['三星电子自述，其商用 HBM4 采用 4 nm 逻辑基底裸片，以提升下一代数据中心的性能、可靠性与能效（原文没有点名客户）。','s4'],
      ['三星电子自述，其 HBM4 将第六代 10 纳米级（1c）DRAM 核心裸片工艺与 4 nm 逻辑基底裸片相结合，整合自身存储与晶圆代工能力（原文没有点名客户）。','s8']
     ],
     chain:[
      ['上游','先进逻辑晶圆代工产线、高速接口 IP 核以及电子设计自动化（EDA）时序仿真工具'],
      ['中游','低功耗高速逻辑基底裸片设计与制造、TSV 背面布线及与上方 DRAM 堆栈协同验证'],
      ['下游','HBM4 及后续定制化内存堆栈的信号中转、能效优化与算力芯片紧耦合对接']
     ],
     sup:[
      ['SK 海力士','韩国','与台积电合作提升 HBM 底部基底裸片性能','A',['s7']],
      ['台积电','中国台湾','与 SK 海力士合作提升 HBM 基底裸片性能','A',['s7']],
      ['三星电子','韩国','结合晶圆代工能力的 HBM4 4 nm 逻辑基底裸片','A',['s4','s8']]
     ],
     rep:['s7','s4','s8'],
     take:'过去存储厂用成熟 DRAM 工艺顺手把基底裸片做出来就行，但 HBM4 把接口翻倍到 2048 条通道后，信号速度和功耗压力陡增，基底裸片必须改用先进逻辑制程，也让存储厂与逻辑代工厂的绑定更紧。'
    },
    {
     id:'tsv',name:'硅通孔',en:'Through-silicon via (TSV)',qty:'数千个',drill:'hbm_tsv',
     blurb:'直接打穿每一层薄硅片的“竖向电梯井”。传统芯片靠从边缘拉金线连线，线又长又少；TSV 直接在芯片内部垂直钻出数千个几微米粗的小孔并灌满铜，让上下十几层芯片抄近道高速传数据、同时把热量导出来。',
     facts:[
      ['SK 海力士自述，TSV 技术在 DRAM 芯片上钻出数千个微孔，并通过贯穿微孔的电极连接多层芯片以传输数据。','s9'],
      ['据 Semiconductor Engineering 报道，HBM 内部的 TSV 直径通常为 2 至 5 微米，深度为 30 至 60 微米。','s25']
     ],
     chain:[
      ['上游','深硅刻蚀设备、原子层与物理气相阻挡层沉积机台、电镀铜设备及超纯电镀液'],
      ['中游','高深宽比通孔刻蚀、绝缘衬垫与金属阻挡层包覆、无空洞填铜与化学机械平坦化'],
      ['下游','多层 DRAM 裸片之间的高密度低延时垂直数据互连、供电分配与竖向导热通道']
     ],
     sup:[
      ['SK 海力士','韩国','DRAM 芯片内部数千微孔 TSV 垂直互连工艺','A',['s9']]
     ],
     rep:['s9','s25'],
     take:'在比头发丝还细十几倍的孔径里往下钻出十几倍深的笔直竖洞，再严丝合缝镀上绝缘层、阻挡层并灌满铜且不能留下气泡，只要几个通孔空洞或漏电，热胀冷缩几次就可能把整颗堆栈搞坏。'
    },
    {
     id:'bond',name:'层间微凸点或混合键合',en:'Inter-layer micro-bumps / hybrid bonding',qty:'多层',
     blurb:'把上下两层芯片的 TSV 对齐焊牢的“楼层接头”。目前量产 HBM 普遍靠数万个极细小的焊料微凸点加压加热粘在一起；未来当层数更高、间距更窄时，行业还在准备去掉焊料球、直接让铜面贴铜面长在一起的混合键合。',
     facts:[
      ['据 Semiconductor Engineering 报道，微凸点间距历来在 40 µm 左右，但到 HBM4 阶段将趋近 10 µm。','s10'],
      ['据 Semiconductor Engineering 报道，JEDEC 将 HBM 模块高度上限从 720 µm 修订放宽至 775 µm，为 HBM4 继续采用微凸点键合留出空间。','s10'],
      ['Besi 公告自述，其与应用材料自 2020 年起合作开发并商业化集成混合键合量产系统，面向领先半导体制造商（原文没有点名客户）。','s31']
     ],
     chain:[
      ['上游','亚微米高精度热压键合机、混合键合联机设备、化学机械抛光机及超洁净焊料材料'],
      ['中游','多层裸片对准热压键合、助焊剂残留控制以及下一代无凸点铜-铜直接键合工艺研发'],
      ['下游','8 层、12 层至 16 层高堆叠 HBM 的层间电气互联与封装总高度控制']
     ],
     sup:[
      ['Besi','荷兰','与应用材料合作开发集成混合键合量产系统（没有点名客户）','A',['s31']],
      ['应用材料（Applied Materials）','美国','与 Besi 合作开发集成混合键合量产系统（没有点名客户）','A',['s31']]
     ],
     rep:['s10','s31'],
     take:'微凸点间距压到接近 10 微米时，稍有对偏或焊料挤出就会相邻短路；而跳去无凸点的混合键合虽然能把楼层压得更薄、散热更好，却对表面平整度和洁净度要求近乎苛刻，设备成本与良率爬坡都不轻松。'
    },
    {
     id:'fill',name:'MR-MUF 或 NCF 填充',en:'MR-MUF / NCF gap fill',qty:'多层',
     blurb:'灌进或贴在每层芯片夹缝里的“绝缘导热胶”。没有它，悬在微凸点上的十几片薄硅片一受热就会弯翘断裂、热也散不出去。业界分成两条路：一条是叠完后往缝里灌液态填充材料再一次固化（MR-MUF），另一条是每叠一层先贴一张极薄的非导电膜再热压（TC-NCF）。',
     facts:[
      ['SK 海力士自述，其在 12 层 HBM3E 工艺下实现较上一代提升 10% 的散热性能，并通过增强翘曲控制确保产品的稳定性与可靠性（原文没有点名客户）。','s1'],
      ['SK 海力士自述，其在 HBM4 开发过程中采用了稳定性获市场认可的自主先进 MR-MUF 技术，以最大程度降低量产风险（原文没有点名客户）。','s2'],
      ['三星电子自述，其持续减薄 HBM3E 12H 所用 NCF 材料厚度，实现了 7 微米的芯片间隙并消除层间空洞（原文没有点名客户）。','s3']
     ],
     chain:[
      ['上游','高导热微米/亚微米填料、高纯环氧树脂体系、精密涂布薄膜基材与液态底填配方材料'],
      ['中游','批量回流模塑底部填充（MR-MUF）或热压非导电薄膜（TC-NCF）无空洞填充工艺'],
      ['下游','高堆叠 HBM 堆栈的热应力缓冲、防翘曲加固与层间散热通路保障']
     ],
     sup:[
      ['SK 海力士','韩国','自主先进 MR-MUF 层间填充工艺','A',['s1','s2']],
      ['三星电子','韩国','7 µm 芯片间隙薄型 NCF 层间填充工艺','A',['s3']]
     ],
     rep:['s1','s2','s3'],
     take:'芯片之间只剩几微米宽的窄缝，里面还密布着成千上万根微凸点柱子；液态填充怕流不均匀留下气泡，贴膜热压怕膜厚误差或把焊点挤歪，哪条路线都得在散热、翘曲控制和生产节拍之间反复找平衡。'
    },
    {
     id:'mold',name:'模塑封装',en:'Epoxy molding compound (EMC) encapsulation',qty:'1 层',
     blurb:'包裹在整座芯片堆栈外侧的“黑色保护壳”。它把脆弱的超薄硅片和层间结构牢牢固封成一个规整的小方块，既挡住湿气、灰尘和机械磕碰，又帮着拉住整颗堆栈在冷热循环里别翘曲变形。',
     facts:[
      ['SK 海力士自述，环氧模塑料（EMC）是一种兼具良好机械与电绝缘性及耐热性的热固性聚合物，用于满足高环境可靠性与控制芯片翘曲的需求。','s11']
     ],
     chain:[
      ['上游','球形二氧化硅或氧化铝高导热微粉、低应力热固性环氧树脂及固化添加剂'],
      ['中游','晶圆级或颗粒级压缩模塑封装、无空洞固化成型与封装顶面精密研磨平坦化'],
      ['下游','高可靠 HBM 成品封装体机械防护、防潮绝缘以及向顶面散热器导热']
     ],
     sup:[
      ['SK 海力士','韩国','采用热固性 EMC 的 HBM 模塑封装工艺','A',['s11']]
     ],
     rep:['s11'],
     take:'硅片和塑料受热后的膨胀幅度不一样，模塑料配得太软扛不住翘曲，配得太硬冷却时又会把里面几十微米厚的硅片拉裂；同时还要混入足够多的导热微粉，让堆栈里闷住的热量能顺利传出去。'
    },
    {
     id:'dummy',name:'顶部虚拟硅片',en:'Top dummy silicon die',qty:'1 片',
     blurb:'盖在最顶层存储芯片上面的“配平保护盖”。它里面没有存储电路，专门用来把不同层数的堆栈补齐到统一的标准封装高度，顺便替底下娇贵的薄存储片挡住外力、把热量更均匀地散到顶面散热器。',
     facts:[
      ['据 TrendForce 转引 ETNews 报道，虚拟硅片（dummy die）有助于维持所需封装高度、保护存储堆栈并辅助散热。','s12'],
      ['据 Semiconductor Engineering 报道，JEDEC 将 HBM 模块高度上限从 720 µm 修订放宽至 775 µm。','s10']
     ],
     chain:[
      ['上游','高平整度抛光单晶硅片与低缺陷背面研磨及激光切割加工耗材'],
      ['中游','按堆叠层数定制厚度的虚拟硅片贴装、顶面共面度修整与低热阻键合'],
      ['下游','8 层与 12 层等不同规格 HBM 堆栈的高度标准化配平与封装顶面散热配合']
     ],
     sup:[],
     rep:['s12','s10'],
     take:'看着像一块普通的“空白硅片”，但因为 GPU 和旁边好几颗 HBM 要一起压在同一个大散热盖或冷板底下，顶面哪怕差出几微米就会接触不良导致过热，而且层数越堆越高，这块顶盖也越容易跟着翘曲。'
    },
    {
     id:'bump',name:'底部凸点',en:'Bottom micro-bumps',qty:'多个',
     blurb:'长在整颗 HBM 最底面的密密麻麻“焊脚阵列”。整颗 HBM 堆栈做好测试合格后，就靠底面这一排排直径约二十微米的微小焊点倒扣焊接到硅中介层上，把上千条数据通道和供电线路全部接通。',
     facts:[
      ['《Materials》期刊 2025 年论文指出，HBM 所用微凸点平均尺寸为 20 µm，用于芯片之间以及芯片与基板之间的电连接。','s28'],
      ['据 Semiconductor Engineering 报道，HBM 微凸点间距历来在 40 µm 范围，到 HBM4 阶段正趋近 10 µm。','s10']
     ],
     chain:[
      ['上游','高纯铜柱电镀液、锡银无铅焊料靶材与微米级光刻凸点图形化光刻胶'],
      ['中游','基底裸片底面凸点下金属层（UBM）制作、铜柱焊帽电镀成型与倒装回流焊接'],
      ['下游','已知合格 HBM 堆栈（KGSD）与硅中介层或硅桥之间高密度并行接口互连']
     ],
     sup:[],
     rep:['s28','s10'],
     take:'整颗 HBM 已经把十几层昂贵的裸片堆完了，如果在最后倒装焊到中介层这一步出现几个底部凸点虚焊、桥连或高度不齐，不只这颗 HBM 报废，还可能连带着旁边昂贵的 GPU 封装一起报废。'
    },
    {
     id:'sip',name:'在 2.5D 封装中的位置',en:'Placement in 2.5D SiP',qty:'多个',drill:'hbm_sub',
     blurb:'HBM 最终上岗的“邻座工位”。它不会像传统内存那样孤零零焊在主板远处，而是以 4 颗、6 颗、8 颗甚至更多颗成群紧贴着 GPU 两侧排开，共同坐在一块高密度中介层上组成系统级封装（SiP）。',
     facts:[
      ['TechInsights 对所拆解的那一台 HGX B200 样本分析显示：GB100 上有 8 颗 HBM3E，每颗是 8 层 DRAM 裸片 3D 堆叠、下方另有一颗控制裸片，供应商是 SK 海力士。这只说明被拆的那一台，不代表独家供应。','s13'],
      ['NVIDIA 自述，采用 HBM3e 的 H200 提供 141 GB 内存容量与 4.8 TB/s 带宽，较前代 A100 容量近乎翻倍、带宽提升至 2.4 倍。','s14'],
      ['AMD 官方文档自述，Instinct MI300X 配备 8 颗 HBM 堆栈，提供 192 GB 统一内存。','s15'],
      ['SK 海力士于 2022 年 6 月自述，将为预计于当年第三季度起出货的 NVIDIA 系统提供 HBM3。','s19']
     ],
     chain:[
      ['上游','已知合格 HBM 堆栈（KGSD）、大尺寸 AI 计算 GPU 裸片、硅中介层与有机载板'],
      ['中游','2.5D 芯片到晶圆再到基板（CoWoS 等）高精度贴装合封、热管理集成与整包终测'],
      ['下游','AI 数据中心训练集群、大模型推理服务器及高性能计算加速模组']
     ],
     sup:[
      ['NVIDIA','美国','集成多颗 HBM 堆栈的 H200 与 GB100 封装平台','A',['s14','s13']],
      ['AMD','美国','集成 8 颗 HBM 堆栈的 Instinct MI300X 平台','A',['s15']],
      ['台积电','中国台湾','TechInsights 所拆解 GB100 样本中与 8 颗 HBM 合封的硅片代工','B',['s13']],
      ['SK 海力士','韩国','为 NVIDIA 系统供应 HBM3 堆栈','A',['s19']]
     ],
     rep:['s13','s14','s15','s19'],
     take:'把高发热的 GPU 和对温度敏感的 HBM 贴得只隔几毫米，既要让上万条高速走线短到几乎没有衰减，又要防止 GPU 的几百瓦热量把旁边的 HBM 烤到必须加倍刷新甚至降频，是整个 2.5D 封装最难啃的综合题。'
    }
   ]
  },

  hbm_die:{
   name:'DRAM 芯粒',
   en:'DRAM core die',
   scale:'示意模型，未按真实尺寸',
   intro:'拆开整颗 HBM 堆栈，每一层核心裸片本质上都是一片专门为高并发读写改造过的超薄 DRAM 芯片。它由存放海量比特的存储阵列、负责刷新与防干扰的外围电路、穿过芯片中央的 TSV 专有区域，以及支撑上千条并行数据线的宽接口 PHY 组成；在完成先进 10 纳米级晶圆制造、晶圆级测试与冗余修复后，还要磨薄到只有 A4 纸厚度的几分之一才能送去堆叠。',
   stats:[
    ['2048 条','SK 海力士自述 HBM4 数据传输通道（I/O）数量','s2'],
    ['11.7 Gbps','三星电子自述商用 HBM4 稳定处理速率','s4'],
    ['约 30 µm','SK 海力士自述 24 GB 12 层 HBM3 单片 DRAM 磨削厚度','s21'],
    ['最高 64 GB','JEDEC HBM4 标准支持的 32 Gb 16 层堆叠单颗容量','s16']
   ],
   parts:[
    {
     id:'array',name:'存储阵列',en:'DRAM cell array',qty:'多个',
     blurb:'芯片上占面积最大的“数据格子间”。每个格子由一个极小的晶体管和一个微型电容组成，靠电容里存没存电荷来记 0 和 1；HBM 往往把这些格子划分成十几个到几十个独立通道，方便同时多路并发读写。',
     facts:[
      ['JEDEC 发布的 HBM4 标准支持 4 层、8 层、12 层与 16 层 DRAM 堆叠配置，单片裸片密度支持 24 Gb 或 32 Gb，采用 32 Gb 16 层堆叠时单颗容量可达 64 GB。','s16'],
      ['三星电子自述，其通过 12 层堆叠技术提供 24 GB 至 36 GB 容量的 HBM4（原文没有点名客户）。','s4'],
      ['SK 海力士自述，其通过堆叠 12 层 3 GB DRAM 芯片，在与上一代 8 层产品相同的厚度内将容量提高 50%。','s1']
     ],
     chain:[
      ['上游','高深宽比电容刻蚀机、极紫外光刻设备与高介电常数金属氧化物薄膜沉积材料'],
      ['中游','高密度 DRAM 存储单元阵列设计、多存储体（Bank）分区排布与低漏电电容制造'],
      ['下游','单颗 24 Gb 至 32 Gb HBM 核心裸片容量支撑与大模型参数高频读写存储']
     ],
     sup:[
      ['三星电子','韩国','12 层堆叠 24 GB 至 36 GB HBM4 存储阵列裸片','A',['s4']],
      ['SK 海力士','韩国','单颗 3 GB DRAM 核心裸片与 12 层堆叠','A',['s1']]
     ],
     rep:['s16','s4','s1'],
     take:'存储阵列越做越密，每个微型电容存的电荷越少，稍微漏电或受热就会丢数据；再加上 HBM 芯片本身还被 TSV 区和宽接口挤占了宝贵面积，要在固定裸片尺寸里塞下 24 Gb 甚至 32 Gb 并不容易。'
    },
    {
     id:'periph',name:'外围电路',en:'Peripheral & control circuitry',qty:'1 套',
     blurb:'围在存储阵列旁边的“库房管家”。它负责把外部传来的地址翻译成具体行号列号、定时给电容补充电荷（刷新）、并在高频反复读写同一行时防止把相邻行数据震乱（行锤防护），顺便管好片内电源与纠错。',
     facts:[
      ['JEDEC 发布的 HBM4 标准引入定向刷新管理（DRFM），用于改善行锤（row-hammer）缓解能力以及可靠性、可用性与可维护性（RAS）。','s16']
     ],
     chain:[
      ['上游','存储电路仿真与验证 EDA 工具、低漏电高速晶体管器件模型与晶圆代工工艺库'],
      ['中游','行列译码器、灵敏放大器、定向刷新管理（DRFM）及片内纠错可靠性电路设计制造'],
      ['下游','AI 集群长时间高负荷运行下的低出错率数据保持与内存可靠性保障']
     ],
     sup:[],
     rep:['s16'],
     take:'数据中心成千上万张 GPU 连续跑几周训练模型，内存只要随机翻转几个比特就可能让训练前功尽弃；外围电路既要把刷新和纠错做扎实，又不能占太多面积或拖慢读写速度、增加额外发热。'
    },
    {
     id:'tsvarea',name:'TSV 区',en:'TSV keep-out & array area',qty:'多个',
     blurb:'在芯片版图里专门空出来的“打孔走廊”。铜柱要直接穿过整片硅片，周围还会产生机械应力和电干扰，不能随便在上面排晶体管，所以版图设计必须专门划出成排的 TSV 区域，随着通道数翻倍，这块地盘越来越紧俏。',
     facts:[
      ['据 Semiconductor Engineering 报道，通过增加 TSV 提升带宽的缺点在于 TSV 阵列会占用硅片面积，迫使设计持续缩小 TSV 间距。','s20']
     ],
     chain:[
      ['上游','三维电磁与热机械应力仿真软件、高精度光刻套刻设备及晶圆应力检测仪器'],
      ['中游','核心裸片版图 TSV 阵列与禁布区（KOZ）规划、微间距互连布局及信号完整性优化'],
      ['下游','HBM3E 至 HBM4 通道数翻倍背景下兼顾裸片面积成本与高密度垂直布线']
     ],
     sup:[],
     rep:['s20'],
     take:'芯片面积就是真金白银的晶圆成本：TSV 阵列排得宽，一片晶圆切出来的芯片颗数就少、单片变贵；TSV 间距硬往小里挤，又会碰到刻蚀难度、串扰干扰和硅片局部应力开裂这几道硬坎。'
    },
    {
     id:'phy',name:'接口/PHY',en:'Wide-I/O interface & PHY',qty:'1 套',
     blurb:'站在芯片门口收发数据的“超宽收费站”。普通显卡显存靠几十条超高速车道拼命飙车，HBM 反过来把车道拓宽到 1024 条甚至 HBM4 的 2048 条，每条车道跑相对克制的速率，既省电又能把总吞吐量堆到每秒数 TB。',
     facts:[
      ['JEDEC 发布的 HBM3 标准将独立通道数从 HBM2 的 8 个翻倍至 16 个，配合每通道两个伪通道，虚拟支持 32 个通道。','s18'],
      ['JEDEC 发布的 HBM4 标准采用 2048-bit 接口，传输速率最高达 8 Gb/s，将总带宽提升至最高 2 TB/s。','s16'],
      ['SK 海力士自述，其构建量产体系的 HBM4 采用较前代翻倍的 2048 条数据传输通道（I/O），将带宽扩大一倍并使能效提升 40% 以上（原文没有点名客户）。','s2'],
      ['三星电子自述，其商用 HBM4 稳定处理速率达 11.7 Gbps，较 8 Gbps 行业标准高出约 46%（原文没有点名客户）。','s4'],
      ['美光自述，其 HBM4 配备 2048-bit 接口，单颗内存堆栈速度超过 2.0 TB/s，性能较上一代提升 60% 以上（原文没有点名客户）。','s6']
     ],
     chain:[
      ['上游','高速并行接口物理层（PHY）IP、信号完整性与电源完整性仿真软件及高频测试仪器'],
      ['中游','1024-bit 至 2048-bit 超宽低摆幅接口电路设计、时序校准与低功耗驱动器集成'],
      ['下游','GPU 内存控制器与 HBM 堆栈间低延时、高能效海量数据吞吐对接']
     ],
     sup:[
      ['SK 海力士','韩国','2048 条 I/O 数据传输通道 HBM4 接口方案','A',['s2']],
      ['三星电子','韩国','11.7 Gbps 稳定处理速率 HBM4 接口方案','A',['s4']],
      ['美光科技','美国','2048-bit 接口、超 2.0 TB/s 带宽 HBM4 方案','A',['s6']]
     ],
     rep:['s18','s16','s2','s4','s6'],
     take:'2048 条高速并行线挤在几毫米宽的芯片边上同时翻转电平，稍微控制不好就会互相串扰、电源电压跟着抖动；想把单线速率从标准 8 Gbps 继续往上拔到 10 Gbps 以上，同时压低每比特能耗，非常考验电路设计功底。'
    },
    {
     id:'thin',name:'减薄后的硅片',en:'Thinned silicon die',qty:'1 片',
     blurb:'磨到几乎能透光的“蝉翼硅片”。刚从前道产线出来的 12 英寸晶圆有七百多微米厚，为了在不到一毫米的总高度里叠进 12 层甚至 16 层芯片，每片晶圆背面都得磨掉九成多厚度，只留下约 30 微米。',
     facts:[
      ['SK 海力士自述，为实现 24 GB 容量，其技术团队将单片 DRAM 芯片高度磨削到约 30 微米（相当于 A4 纸厚度的 1/3），再用 TSV 技术垂直连接 12 颗芯片。','s21'],
      ['三星电子自述，随着堆叠层数提高与裸片变薄带来芯片翘曲问题，其薄型 NCF 工艺预计在更高堆叠下有助于缓解薄裸片翘曲（原文没有点名客户）。','s3']
     ],
     chain:[
      ['上游','超精密晶圆背面减薄砂轮与研磨机、化学机械抛光液及超薄晶圆厚度在线量测设备'],
      ['中游','30 微米级超薄晶圆无损伤磨削、背面露铜（TSV Reveal）抛光与低崩边切割'],
      ['下游','8 层、12 层至 16 层高堆叠 HBM 封装高度达标及低热阻垂直导热结构']
     ],
     sup:[
      ['SK 海力士','韩国','约 30 µm 超薄 DRAM 芯片磨削与 12 层 TSV 堆叠工艺','A',['s21']],
      ['三星电子','韩国','面向更薄裸片高堆叠的抗翘曲封装工艺','A',['s3']]
     ],
     rep:['s21','s3'],
     take:'把一片 300 毫米直径的脆性硅片磨到只剩 A4 纸厚度的三分之一，拿起来像一张软纸一样容易卷曲翘边，稍微沾上一颗微米尘埃或者应力不均就会从边缘一路碎裂，而且背面还得刚好把里面的 TSV 铜柱精准露出来。'
    },
    {
     id:'node',name:'1b/1c 制程节点',en:'1b / 1c DRAM process node',qty:'1 代',
     blurb:'决定存储单元能缩得多小、多省电的“工艺代际”。DRAM 的 10 纳米级制程按代次演进到第五代（1b/1-beta）和第六代（1c），线宽越细，同样面积能塞进更多存储容量，跑同样带宽时耗电也越低。',
     facts:[
      ['SK 海力士自述，其在 HBM4 开发过程中采用了第五代 10 纳米级（1b）DRAM 工艺与自主先进 MR-MUF 技术，以最大程度降低量产风险（原文没有点名客户）。','s2'],
      ['三星电子自述，其 HBM4 核心裸片采用第六代 10 纳米级（1c）DRAM 工艺，并与 4 nm 逻辑基底裸片相结合（原文没有点名客户）。','s8'],
      ['美光自述，其 HBM3E 采用 1-beta 工艺技术与先进硅通孔（TSV）开发。','s5']
     ],
     chain:[
      ['上游','极紫外（EUV）与深紫外光刻设备、原子层沉积与刻蚀设备及高纯光刻胶材料'],
      ['中游','10 纳米级第五代（1b）与第六代（1c）先进 DRAM 晶圆量产工艺开发及良率爬坡'],
      ['下游','高密度低功耗 HBM3E 与 HBM4 核心存储裸片规模化供货']
     ],
     sup:[
      ['SK 海力士','韩国','采用第五代 10 nm 级（1b）DRAM 工艺的 HBM4','A',['s2']],
      ['三星电子','韩国','采用第六代 10 nm 级（1c）DRAM 工艺的 HBM4','A',['s8']],
      ['美光科技','美国','采用 1-beta 工艺技术的 HBM3E','A',['s5']]
     ],
     rep:['s2','s8','s5'],
     take:'HBM4 在工艺选择上出现了明显分歧：用成熟的 1b 工艺稳住良率和供货节奏更稳妥，直接跨上 1c 工艺则能争取更高的频率余量与能效，但新制程叠加高堆叠本身就是一场良率大考。'
    },
    {
     id:'test',name:'测试与修复',en:'Wafer test, redundancy & KGSD',qty:'多道',
     blurb:'堆叠前后层层把关的“体检与替补机制”。芯片里预先留了一批备用存储行和备用通道，在还没切开堆叠之前先用探针卡逐颗测完，把坏点自动切换到替补单元修好；堆叠完毕后还得整颗再测成“已知合格堆叠裸片（KGSD）”才能交给封测厂和 GPU 合封。',
     facts:[
      ['SK 海力士技术文章自述，已知合格堆叠裸片（KGSD）是指经过测试并确认品质合格的堆叠芯片产品，HBM 即为典型代表。','s22'],
      ['据 Semiconductor Engineering 报道，由于存储位单元密度极高，冗余修复在测试过程中起着关键作用，否则晶圆级良率会显著降低。','s23']
     ],
     chain:[
      ['上游','微间距高频 MEMS 探针卡、高速内存自动测试机（ATE）及老化筛选温控设备'],
      ['中游','晶圆级已知合格裸片（KGD）筛选、片上冗余行列与通道修复及堆栈级 KGSD 终测'],
      ['下游','保障 2.5D 高价值 GPU 与多颗 HBM 合封前的整包良率，避免坏内存拖累整颗算力封装']
     ],
     sup:[],
     rep:['s22','s23'],
     take:'测试 HBM 有个天然难题：微凸点又密又脆，扎探针很容易扎坏焊盘，而且很多信号得等全部叠完之后才能全速跑起来；但一旦漏掉一颗带隐患的芯片合封到几万美元的算力模组里，损失就没法挽回。'
    }
   ]
  },

  hbm_tsv:{
   name:'硅通孔与微凸点',
   en:'TSV and micro-bumps',
   scale:'示意模型，未按真实尺寸',
   intro:'把十几片薄如蝉翼的硅片稳稳竖着叠起来并全部打通电路，靠的就是这一整套精密三维互联工艺链。先在晶圆上刻出数千个几微米宽、几十微米深的竖孔，沿孔壁铺上绝缘衬垫与金属阻挡层，再无气泡灌满铜柱；随后借临时载片托住超薄晶圆完成背面露孔，做好微凸点后用热压键合（或未来的混合键合）逐层对齐压合，并把极窄层缝用底填材料严密灌满加固。',
   stats:[
    ['2 至 5 µm','Semiconductor Engineering 报道 HBM 内部 TSV 常见直径','s25'],
    ['20 µm','MDPI Materials 论文记录 HBM 微凸点平均尺寸','s28'],
    ['趋近 10 µm','Semiconductor Engineering 报道 HBM4 微凸点间距趋势','s10'],
    ['150 亿日元','Resonac 2024 年 3 月自述扩建封装材料设施投资计划','s32']
   ],
   parts:[
    {
     id:'etch',name:'TSV 深孔刻蚀',en:'Deep silicon via etch',qty:'数千个',
     blurb:'往单晶硅里打竖井的“微米钻机”。它不是拿机械钻头去钻，而是用刻蚀气体与保护气体毫秒级快速交替，把硅一层层垂直往下掏，钻出直径只有几微米、深度却是直径十来倍的笔直深孔。',
     facts:[
      ['泛林集团（Lam Research）官网自述，其 Syndion 产品系列针对深硅刻蚀进行了优化，可提供高精度所需的刻蚀深度与跨晶圆均匀性控制（原文没有点名客户）。','s24'],
      ['据 Semiconductor Engineering 报道，HBM 内部的 TSV 直径通常为 2 至 5 微米，深度为 30 至 60 微米。','s25']
     ],
     chain:[
      ['上游','高纯含氟刻蚀与钝化特种气体、射频等离子体电源及精密真空腔体部件'],
      ['中游','高深宽比深反应离子刻蚀（DRIE）机台制造、跨片孔深均匀性与侧壁形貌控制工艺'],
      ['下游','DRAM 晶圆及硅中介层垂直互连通孔规模化精密成型']
     ],
     sup:[
      ['泛林集团（Lam Research）','美国','Syndion 系列深硅刻蚀设备（没有点名客户）','A',['s24']]
     ],
     rep:['s24','s25'],
     take:'深孔刻蚀最怕上宽下窄、侧壁凹凸不平或者一整片晶圆中间钻得深、边缘钻得浅；只要孔壁毛糙或深度参差不齐，后面镀膜和填铜就容易留下空洞，背面磨薄时也会有的孔露出来、有的还没露出来。'
    },
    {
     id:'liner',name:'衬垫与阻挡层',en:'Dielectric liner & barrier metal',qty:'多层',
     blurb:'刷在深孔内壁上的“绝缘漆与防渗墙”。铜一旦直接碰到硅，受热就会渗进硅片把周围晶体管毒坏，所以在灌铜之前必须先在又深又窄的孔壁和孔底严严实实铺一层绝缘衬垫，再镀一层氮化钽或氮化钛等金属阻挡层。',
     facts:[
      ['据 Semiconductor Engineering 报道，TSV 孔壁与孔底会通过 PVD、长抛距 PVD 或原子层沉积（ALD）共形沉积氮化钽（TaN）或氮化钛（TiN）等阻挡层金属。','s26']
     ],
     chain:[
      ['上游','超高纯钽/钛金属溅射靶材、原子层沉积前驱体化学品及超高真空沉积腔室'],
      ['中游','高深宽比通孔绝缘衬垫沉积与共形 TaN/TiN 金属阻挡层、铜种子层镀膜设备工艺'],
      ['下游','TSV 铜互连防扩散隔离、电学绝缘保护以及后续无空洞电镀铜底层附着支撑']
     ],
     sup:[],
     rep:['s26'],
     take:'在口子只有几微米、深度几十微米的细管子里刷漆，普通喷涂全堆在洞口，底面刷不到就会漏铜；必须靠长抛距溅射或原子级逐层生长的 ALD 把孔壁和孔底涂得厚薄均匀、一丝不漏。'
    },
    {
     id:'cu',name:'铜填充',en:'Copper electroplating fill',qty:'数千个',
     blurb:'把空洞灌成实心导线的“微米电镀浇筑”。在铺好阻挡层和种子层的深孔里，通过精密调配的电镀液和脉冲电流，让铜从孔底自下而上长满整个深孔，再把晶圆表面多出来的铜层磨平。',
     facts:[
      ['泛林集团（Lam Research）官网自述，其 SABRE 3D 系列结合 SABRE Electrofill 技术，以高产能为晶圆级封装（WLP）与硅通孔（TSV）应用提供高质量电镀膜层（原文没有点名客户）。','s27']
     ],
     chain:[
      ['上游','超高纯硫酸铜电镀液、有机加速剂/抑制剂/整平剂配方化学品与阳极铜材'],
      ['中游','晶圆级电化学沉积（ECD）电镀设备制造、自底向上无空洞填孔及化学机械平坦化'],
      ['下游','低电阻、高可靠性的垂直 TSV 实心铜电极柱与微凸点铜柱制造']
     ],
     sup:[
      ['泛林集团（Lam Research）','美国','SABRE 3D 晶圆级封装与 TSV 电镀设备（没有点名客户）','A',['s27']]
     ],
     rep:['s27'],
     take:'如果电镀液配方或电流没调好，孔口长得比孔底快就会提前封口，在铜柱肚子里包住空洞；以后芯片一通电发热，铜膨胀把空洞撑开甚至向上拱出表面，就会直接顶裂电路或拉断连接。'
    },
    {
     id:'ubump',name:'微凸点',en:'Micro-bumps',qty:'多个',
     blurb:'长在每层芯片正反面、比普通焊锡球细好几倍的“微米焊点”。它们像两排精密按扣一样把上下芯片的铜柱接通，平均只有约二十微米宽，到了 HBM4 还要把间距继续压缩到接近十微米。',
     facts:[
      ['《Materials》期刊 2025 年论文指出，HBM 所用微凸点平均尺寸为 20 µm，用于芯片之间以及芯片与基板之间的电连接。','s28'],
      ['据 Semiconductor Engineering 报道，微凸点间距历来在 40 µm 范围，到 HBM4 阶段正趋近 10 µm。','s10']
     ],
     chain:[
      ['上游','高分辨率厚膜光刻胶、电镀铜与锡银焊料化学品及微米级三维共面度光学检测仪'],
      ['中游','晶圆级图形化电镀铜柱与焊料帽成型、微凸点高度一致性控制及助焊剂清洗工艺'],
      ['下游','多层 DRAM 裸片垂直堆叠互联及 HBM 堆栈底部高密度接口连接']
     ],
     sup:[],
     rep:['s28','s10'],
     take:'一片芯片上挤着成千上万颗微凸点，只要少数几颗比邻居矮了一两微米，压合时就会虚焊断路；间距缩到接近 10 微米后，稍微加热压重一点，熔化的焊锡挤出来就会把隔壁两根通道粘连短路。'
    },
    {
     id:'tcb',name:'热压键合',en:'Thermo-compression bonding (TCB)',qty:'1 套',
     blurb:'逐层精准对齐并趁热压牢的“芯片叠叠乐专机”。传统整炉回流焊容易让超薄芯片热弯移位，热压键合机用精密压头抓起一片芯片，微米级对准下方焊点后瞬间局部升温加压焊死，再迅速降温定型，反复十几遍叠成一整颗堆栈。',
     facts:[
      ['韩美半导体（HANMI Semiconductor）公告自述，其于 2023 年 10 月 4 日获 SK 海力士价值 596.17 亿韩元的 DUAL TC BONDER GRIFFIN 设备订单。','s29'],
      ['ASMPT 2024 年第三季度业绩公告自述，公司获得面向客户 12 层 HBM3e（HBM3e 12H）产能爬坡的批量订单，设备将在随后数个季度陆续交付（原文没有点名客户）。','s30']
     ],
     chain:[
      ['上游','亚微米视觉对准光学系统、超快升降温陶瓷加热压头、纳米级精密运动平台'],
      ['中游','HBM 专用双头/多头热压键合机研发装配、无助焊剂及薄裸片防翘曲键合工艺调校'],
      ['下游','8 层、12 层至 16 层 HBM 规模化堆叠产线核心瓶颈设备']
     ],
     sup:[
      ['韩美半导体（HANMI Semiconductor）','韩国','向 SK 海力士供应 DUAL TC BONDER GRIFFIN 热压键合机','A',['s29']],
      ['ASMPT','新加坡','获得面向 HBM3e 12H 扩产的批量设备订单（没有点名客户）','A',['s30']]
     ],
     rep:['s29','s30'],
     take:'热压键合机既要在几秒内把压头温度拉到几百度再瞬间冷却以保证产线效率，又要让压头与承片台完全平行不压碎 30 微米薄芯片，还要在受热膨胀时保持亚微米对准不跑偏，一直是 HBM 扩产的关键设备。'
    },
    {
     id:'hybrid',name:'混合键合',en:'Hybrid bonding',qty:'多层',
     blurb:'省掉中间焊料球、直接让上下两层芯片的铜焊盘和绝缘层原子级贴合的“无缝焊接”。去掉微凸点后层间距可以大幅压扁、互联密度和散热能力都会再上一个台阶，但因标准放宽了高度上限，HBM4 仍可沿用微凸点，混合键合更多在为下一代高堆叠做准备。',
     facts:[
      ['Besi 公告自述，其与应用材料自 2020 年起合作开发并商业化集成混合键合量产系统，面向领先半导体制造商（原文没有点名客户）。','s31'],
      ['据 Semiconductor Engineering 报道，JEDEC 将 HBM 模块高度上限从 720 µm 修订放宽至 775 µm，为 HBM4 继续采用微凸点键合留出空间。','s10']
     ],
     chain:[
      ['上游','原子级超平坦化学机械抛光（CMP）设备、等离子体表面活化腔室与亚百纳米贴装机'],
      ['中游','晶圆到晶圆（W2W）与芯片到晶圆（D2W）集成混合键合联机系统研发及工艺整合'],
      ['下游','未来 16 层以上更高堆叠 HBM 与超细间距三维存储逻辑直连封装']
     ],
     sup:[
      ['Besi','荷兰','与应用材料合作开发并商业化集成混合键合量产系统（没有点名客户）','A',['s31']],
      ['应用材料（Applied Materials）','美国','与 Besi 合作开发并商业化集成混合键合量产系统（没有点名客户）','A',['s31']]
     ],
     rep:['s31','s10'],
     take:'混合键合容不得一粒亚微米灰尘——表面哪怕夹进一颗极微小的颗粒就会鼓起一片空洞导致整片废掉；同时铜面必须精确凹陷几纳米，靠退火膨胀刚好顶牢接触，对前道抛光和洁净环境提出了近乎极限的要求。'
    },
    {
     id:'underfill',name:'底填材料',en:'Underfill & NCF materials',qty:'多层',
     blurb:'钻进微凸点缝隙里的“特种高分子填充料”，形态上既有流进去固化的液态底填与模塑填料，也有提前压成极薄胶片贴上去的非导电薄膜（NCF）。它既要流动性好或膜厚极准，又要导热够快、不留气泡。',
     facts:[
      ['Resonac 2024 年 3 月公告自述，非导电薄膜（NCF）须具备粘接强度、可靠器件连接能力及低于微米级的精确厚度公差，并计划投资 150 亿日元建设生产设施、自 2024 年起分阶段投运（原文没有点名客户）。','s32'],
      ['据 TrendForce 转引 ZDNet 报道，HBM 堆叠必需的底填材料几乎由日本 NAMICS 独家供应。','s33'],
      ['SK 海力士自述，其 12 层 HBM3E 工艺实现散热性能较上一代提升 10%，并通过增强翘曲控制确保稳定性与可靠性（原文没有点名客户）。','s1']
     ],
     chain:[
      ['上游','超细球形二氧化硅/氧化铝导热填料、高纯特种环氧单体、潜伏性固化剂与精密离型膜'],
      ['中游','低粘度毛细/模塑液态底填胶配方合成、亚微米厚度公差 NCF 薄膜精密涂布制造'],
      ['下游','高堆叠 HBM 层间机械保护、防翘曲加固与低热阻导热填缝耗材供应']
     ],
     sup:[
      ['Resonac','日本','厚度公差低于微米级的非导电薄膜（NCF）等材料（没有点名客户）','A',['s32']],
      ['NAMICS','日本','据 TrendForce 转引 ZDNet 报道几乎独供 HBM 堆叠底填材料','C',['s33']]
     ],
     rep:['s32','s33','s1'],
     take:'底填材料要同时满足一对互相打架的要求：想导热好、防翘曲，就得多塞无机微粉；可微粉一多，胶水就变稠流不进只有几微米的窄缝，或者容易卡在微凸点间形成空洞，因此少数老牌化工材料厂的配方积累极难短期替代。'
    },
    {
     id:'carrier',name:'临时键合与解键合',en:'Temporary bonding & debonding',qty:'1 片',
     blurb:'给 30 微米超薄晶圆临时绑上的“硬夹板”。磨薄后的晶圆软得连机械手都抓不起来，工厂会先用特殊临时胶把它粘在一片厚实的玻璃或硅载片上做完背面减薄、露孔和凸点工序，等全部干完再用激光或热滑移把载片安全揭下来并洗净。',
     facts:[
      ['东京电子（Tokyo Electron）官网自述，其 Synapse V 与 Synapse Z Plus 为 300 mm 晶圆键合与解键合系统，用于高效完成临时键合或解键合工艺（原文没有点名客户）。','s34']
     ],
     chain:[
      ['上游','高平整度玻璃或硅临时载片、耐高温临时键合胶与激光/热释放层化学品'],
      ['中游','300 mm 晶圆临时键合机、无损伤激光/机械解键合系统及残胶清洗机台制造'],
      ['下游','超薄 HBM 晶圆背面减薄、TSV 露铜、背面布线与微凸点制造全流程搬运支撑']
     ],
     sup:[
      ['东京电子（Tokyo Electron）','日本','Synapse V 与 Synapse Z Plus 300 mm 晶圆临时键合/解键合系统（没有点名客户）','A',['s34']]
     ],
     rep:['s34'],
     take:'临时键合胶既要在后面几百度高温、酸碱湿法清洗和研磨剪切力下死死抱紧晶圆不打滑、不起泡，又要在最后解键合时轻轻一揭就干干净净分离，不能留下一点残胶，更不能把满是昂贵裸片的超薄晶圆撕裂。'
    }
   ]
  },

  hbm_sub:{
   name:'封装基板与 2.5D 集成',
   en:'Substrate & 2.5D integration',
   parent:'hbm_stack',
   scale:'示意模型，未按真实尺寸',
   intro:'单颗 HBM 做得再快，也必须和并排的 GPU 裸片紧密合封才能把每秒数 TB 的带宽真正发挥出来。它们共同坐在一块高密度的硅中介层或带嵌入硅桥的重布线中介层上，先用细密的微米级走线把 GPU 与多颗 HBM 的上万条高速线在几毫米内互相连通，再通过底部的 C4 凸点过渡到多层有机 ABF 载板接入主板，最后配以散热盖或边缘加强环来稳住整块大封装不翘曲、把上千瓦热量导走。',
   stats:[
    ['约 2500 mm²','台积电自述第五代 CoWoS-S5 3 倍光罩硅中介层面积','s35'],
    ['20 颗堆栈','台积电 2026 年 4 月自述计划 2028 年量产的 14 倍光罩 CoWoS 可集成 HBM 数量','s36'],
    ['2/2 µm','台积电自述 4 层 RDL 最小线宽与线距','s39'],
    ['4.8 TB/s','NVIDIA 自述搭载 141 GB HBM3e 的 H200 内存带宽','s14']
   ],
   parts:[
    {
     id:'interposer',name:'硅中介层',en:'Silicon interposer',qty:'1 片',
     blurb:'垫在 GPU 和多颗 HBM 底下的“微米级高架立交桥”。有机电路板的线路太粗，根本接不下 HBM 上千条极细引脚，所以要用芯片光刻工艺在硅片上做出超密铜导线层，让 GPU 和旁边的 HBM 近距离高速对话，再把稀疏下来的供电与外部信号传给底下载板。',
     facts:[
      ['台积电 2021 年官网论文摘要自述，其第五代 CoWoS-S（CoWoS-S5）通过掩模拼接方式实现 3 倍完整光罩尺寸（约 2500 平方毫米）的硅中介层（原文没有点名客户）。','s35'],
      ['台积电于 2026 年 4 月 22 日新闻稿自述，可集成约 10 颗大型计算裸片与 20 颗 HBM 堆栈的 14 倍光罩尺寸 CoWoS 计划于 2028 年投入量产（原文没有点名客户）。','s36']
     ],
     chain:[
      ['上游','12 英寸大硅片、大视场光刻掩模拼接工艺、深硅刻蚀及电镀铜平坦化设备'],
      ['中游','多倍光罩大面积硅中介层晶圆制造、TSV 与细间距金属走线加工及 CoWoS 合封'],
      ['下游','高算力 AI GPU 与多颗 HBM 堆栈超高带宽近距互联平台']
     ],
     sup:[
      ['台积电','中国台湾','CoWoS-S5 3 倍光罩硅中介层与 14 倍光罩 CoWoS 平台（没有点名客户）','A',['s35','s36']]
     ],
     rep:['s35','s36'],
     take:'一块芯片光刻机单次曝光面积只有八百多平方毫米，要把两颗大 GPU 加八颗甚至二十颗 HBM 摆在一整张“大硅饼”上，就得把多张掩模精准拼接起来，面积越大越容易碎裂翘曲，一片晶圆上切出来的数量也越少。'
    },
    {
     id:'bridge',name:'硅桥',en:'Silicon bridge (LSI / EMIB)',qty:'多颗',
     blurb:'把整张昂贵的大硅片拆成几块“局部立交小桥”。既然只有 GPU 和 HBM 挨着的边沿才需要极密走线，就不必满底铺硅，而是改用大尺寸有机重布线或载板托底，只在芯片紧邻的缝隙下面埋入几小片高密度硅桥，既省成本又方便把封装越做越大。',
     facts:[
      ['TrendForce 2026 年 9 月研究新闻稿指出，CoWoS-L 通过在中介层内部嵌入高速硅桥裸片提供更高灵活性，增强计算裸片与 HBM 之间的集成与互连。','s37'],
      ['英特尔 2025 财年 Form 10-K 年报自述，其支持高密度 2.5D 集成的嵌入式多芯片互连桥接技术 EMIB 于 2017 年进入量产，公司并于 2025 年推出 EMIB-T，预计自 2026 年起扩大采用（原文没有点名外部客户）。','s38']
     ],
     chain:[
      ['上游','成熟至先进逻辑金属布线晶圆代工、精密塑封有机中介层及高精度贴片对准设备'],
      ['中游','局部硅互连（LSI）硅桥裸片制造、嵌入式硅桥中介层（CoWoS-L）或载板（EMIB）集成'],
      ['下游','突破整片硅中介层尺寸上限的超大型双裸片及多芯粒 AI 加速器封装']
     ],
     sup:[
      ['台积电','中国台湾','在中介层内嵌入高速硅桥裸片的 CoWoS-L 平台','B',['s37']],
      ['英特尔（Intel）','美国','EMIB 与 EMIB-T 2.5D 嵌入式硅桥集成技术（没有点名客户）','A',['s38']]
     ],
     rep:['s37','s38'],
     take:'把好几片小硅桥埋进有机材料或载板里，难的是让每块硅桥在高温固化塑封后不发生哪怕几微米的漂移或倾斜——只要硅桥歪了一点，上面倒扣过来的 GPU 和 HBM 焊盘就会对不齐。'
    },
    {
     id:'rdl',name:'重布线层',en:'Redistribution layer (RDL)',qty:'多层',
     blurb:'铺在有机绝缘薄膜里的“微米级多层电路走线”。它把芯片底面极密的接口引脚按扇形一层层展开、重新排布到适合下方互连的位置，同时靠柔性有机介质帮着吸收上方硅片和下方载板之间的热胀冷缩拉力。',
     facts:[
      ['台积电官网论文摘要自述，最小线宽/线距为 2/2 µm 的 4 层重布线层（RDL）展现出良好稳健性，以保障高性能计算产品的长功能寿命（原文没有点名客户）。','s39'],
      ['据 Semiconductor Engineering 报道，安靠（Amkor）方面指出 HBM 数据总线需要 4 层重布线层（RDL），并估计未来数年约 85% 的封装需求可由 4 层 RDL 满足（原文没有点名客户）。','s40']
     ],
     chain:[
      ['上游','感光聚酰亚胺（PI）或 PBO 有机介电薄膜材料、细线宽步进光刻机与铜电镀液'],
      ['中游','多层 2/2 微米级精细重布线层图形化电镀、层间通孔对准及大面板/晶圆良率控制'],
      ['下游','有机中介层（CoWoS-R）、局部硅桥中介层（CoWoS-L）与扇出型 HBM 封装互联']
     ],
     sup:[
      ['台积电','中国台湾','最小线宽/线距 2/2 µm 的 4 层 RDL 重布线层技术（没有点名客户）','A',['s39']],
      ['安靠（Amkor）','美国','面向 HBM 数据总线的 4 层 RDL 先进封装方案（没有点名客户）','B',['s40']]
     ],
     rep:['s39','s40'],
     take:'要把四层线宽和间距都只有 2 微米的铜线平稳铺在比巴掌还大的有机薄膜上，既不能断线短路，又要经得起几千次冷热冲击不开裂，大面积涂布均匀性和微粒缺陷控制都直接决定整板良率。'
    },
    {
     id:'c4',name:'C4 凸点',en:'Controlled collapse chip connection (C4) bumps',qty:'多个',
     blurb:'长在中介层底面、负责把整套“芯片加中介层模组”焊到有机载板上的“中号焊球”。它的尺寸介于芯片微凸点和载板底部大焊球之间，专门完成从脆性硅结构到有机塑料载板的电气连接与机械承重。',
     facts:[
      ['据 Semiconductor Engineering 报道，在封装互连层级中，更小尺寸的 C4 凸点负责将有机载板与中介层连接在一起。','s41']
     ],
     chain:[
      ['上游','无铅锡银铜焊料球与电镀化学品、凸点下金属层溅射靶材及高可靠底部填充胶'],
      ['中游','中介层底面 C4 凸点制作、大尺寸倒装芯片回流对准焊接与 C4 间隙毛细底填加固'],
      ['下游','硅中介层或硅桥重布线模组与多层有机 ABF 载板之间的供电与信号过渡互连']
     ],
     sup:[],
     rep:['s41'],
     take:'C4 凸点正好夹在膨胀系数最小的硅片和膨胀系数大好几倍的有机载板中间，温度一升一降，封装四个角落的 C4 焊点承受的剪切拉力最大，稍有疲劳裂纹就会引发整卡供电不稳或掉链。'
    },
    {
     id:'abf',name:'有机 ABF 载板',en:'Organic ABF substrate',qty:'1 块',
     blurb:'托起整个 2.5D 大封装并接通服务器主板的“多层超细电路底板”。它靠一层层压合特殊的增层绝缘膜（ABF）并用激光打孔镀铜制成，把上面中介层引下来的上万个信号与大电流供电脚位，逐层展开送到载板底面接入主板。',
     facts:[
      ['味之素集团（Ajinomoto）官网自述，ABF 薄膜表面适配激光加工与直接镀铜工艺，有助于在增层载板上形成微米级电路（原文没有点名客户）。','s42'],
      ['NVIDIA 于 2026 年 11 月 17 日新闻稿自述，在数十年合作基础上，其于 10 月与 Amkor、揖斐电（IBIDEN）、京元电子（KYEC）、三星电机、矽品（SPIL）及欣兴电子（Unimicron）宣布制造扩产承诺。','s43']
     ],
     chain:[
      ['上游','味之素 ABF 等增层绝缘薄膜材料、低膨胀玻璃纤维芯板、超薄铜箔与激光钻孔机'],
      ['中游','高层数大尺寸倒装芯片球栅阵列（FC-BGA）载板逐层压合、微盲孔电镀与平整度管控'],
      ['下游','超大型 AI GPU 与多颗 HBM 2.5D 封装的供电分配、信号引出及主板机械安装基础']
     ],
     sup:[
      ['味之素集团（Ajinomoto）','日本','用于形成微米级增层电路的 ABF 绝缘膜（没有点名客户）','A',['s42']],
      ['揖斐电（IBIDEN）','日本','与 NVIDIA 达成制造扩产承诺的封装载板伙伴','A',['s43']],
      ['欣兴电子（Unimicron）','中国台湾','与 NVIDIA 达成制造扩产承诺的封装载板伙伴','A',['s43']],
      ['三星电机（Samsung Electro-Mechanics）','韩国','与 NVIDIA 达成制造扩产承诺的封装载板伙伴','A',['s43']]
     ],
     rep:['s42','s43'],
     take:'封装越做越大、层数动辄十几二十层，一块大板子只要任意一层微孔对偏或压合翘曲超标就整片作废；再加上最关键的增层绝缘膜和高端大尺寸载板产能高度集中，扩产周期往往按年计。'
    },
    {
     id:'gpu',name:'并排的 GPU 裸片',en:'Co-packaged GPU die',qty:'1 至 2 颗',
     blurb:'坐在 HBM 旁边的“算力主角”。现代 AI 加速器把海量并行计算核心塞进接近甚至跨过单次光罩极限的超大逻辑裸片（或双裸片合体），四周团团围满 6 颗、8 颗甚至更多颗 HBM，靠极近的物理距离喂饱成千上万个张量核心。',
     facts:[
      ['TechInsights 对所拆解的那一台 HGX B200 样本分析显示，其 GB100 将两倍光罩尺寸的台积电硅片与 8 颗高带宽内存（HBM）并排合封。','s13'],
      ['NVIDIA 自述，采用 HBM3e 的 H200 提供 141 GB 内存容量与 4.8 TB/s 带宽，较前代 A100 容量近乎翻倍、带宽增至 2.4 倍。','s14'],
      ['AMD 官方文档自述，Instinct MI300X 配备 8 颗 HBM 堆栈，提供 192 GB 统一内存。','s15']
     ],
     chain:[
      ['上游','先进逻辑晶圆代工产线、高速片间互连与 HBM 内存控制器 IP 及系统架构设计工具'],
      ['中游','超大尺寸或双裸片高算力 GPU/加速器芯片流片、晶圆级筛选及与 HBM 2.5D 合封'],
      ['下游','云端大模型训练集群、推理加速卡及国家级高性能计算中心核心算力引擎']
     ],
     sup:[
      ['NVIDIA','美国','搭载 HBM3e 的 H200 与 GB100 等 AI 计算 GPU','A',['s14','s13']],
      ['AMD','美国','集成 8 颗 HBM 堆栈的 Instinct MI300X 加速器','A',['s15']],
      ['台积电','中国台湾','TechInsights 所拆解 GB100 样本中的双光罩尺寸硅片制造','B',['s13']]
     ],
     rep:['s13','s14','s15'],
     take:'GPU 裸片算得越快、发热越猛，留给旁边 HBM 排布的海岸线长度就越吃紧——每颗 HBM 要接 1024 到 2048 条并行线，怎么在中介层上把多颗计算裸片和越来越多颗 HBM 既排得下、又供得上电、还散得出热，正在倒逼整套封装形态演进。'
    },
    {
     id:'lid',name:'散热盖与加强环',en:'Heat spreader lid & stiffener ring',qty:'1 个',
     blurb:'扣在整块大封装上面的“金属盔甲或外框箍”。带盖方案用一块导热金属盖罩住 GPU 和 HBM 保护脆弱裸片并均热；若为了追求更低热阻干脆省去金属盖让冷板直触裸片，就常在载板四边粘一圈金属加强环，像相框一样拉住整块大基板防止受热变形。',
     facts:[
      ['据 Semiconductor Engineering 报道，对于没有散热盖提供机械支撑的芯片，在载板边缘放置加强环等加固结构有助于提供刚性，并在温度变化时抑制翘曲。','s44']
     ],
     chain:[
      ['上游','高导热无氧铜或铜合金冲压锻造坯料、镀镍防氧化表面处理及高导热热界面材料'],
      ['中游','大尺寸一体化均热散热盖与高精度平面度加强环加工、微米级贴装粘接与共面度检验'],
      ['下游','高功耗 2.5D 大封装的裸片机械防护、全温域防翘曲加固以及风冷/液冷冷板热耦合']
     ],
     sup:[],
     rep:['s44'],
     take:'GPU 裸片和旁边多颗 HBM 堆栈高度差哪怕多出几十微米，扣上金属散热盖或冷板时要么高的那颗被压碎、要么矮的那颗留出空气缝散不出热；封装边长逼近甚至超过百毫米后，用加强环拉平翘曲同时保住极低热阻成了必修课。'
    }
   ]
  }
 };

 const ORDER=['hbm_stack','hbm_die','hbm_tsv','hbm_sub'];

 const TIMELINE=[
  ['2013-10','hbm_stack','据 Cadence 技术博客梳理，JEDEC 于 2013 年 10 月发布初代高带宽内存标准 JESD235。','s45'],
  ['2016-01-12','hbm_stack','JEDEC 发布高带宽内存更新标准 JESD235A，借助宽 I/O 与 TSV 技术支持单颗最高 8 GB 容量与最高 256 GB/s 带宽。','s17'],
  ['2022-01-27','hbm_stack','JEDEC 发布 HBM3 标准，将独立通道数从 HBM2 的 8 个翻倍至 16 个，配合每通道两个伪通道，虚拟支持 32 个通道。','s18'],
  ['2022-06-08','hbm_stack','SK 海力士公告自述，将为预计于当年第三季度起出货的 NVIDIA 系统供应 HBM3。','s19'],
  ['2023-10-04','hbm_tsv','韩美半导体公告自述，于当日获得 SK 海力士价值 596.17 亿韩元的 DUAL TC BONDER GRIFFIN 设备订单。','s29'],
  ['2024-02-26','hbm_stack','美光公告自述，其 24 GB 8 层 HBM3E 将搭载于预计 2024 年第二季度开始出货的 NVIDIA H200 Tensor Core GPU。','s5'],
  ['2024-03-29','hbm_tsv','Resonac 公告自述，计划投资 150 亿日元建设封装材料生产设施，并自 2024 年起分阶段投运（原文没有点名客户）。','s32'],
  ['2024-09-26','hbm_stack','SK 海力士自述在全球率先量产 12 层 HBM3E，把 12 层 3 GB DRAM 芯片堆在与 8 层产品相同的厚度内，单颗容量 36 GB。','s1'],
  ['2025-04-16','hbm_stack','JEDEC 发布 HBM4 标准，在 2048-bit 接口上以最高 8 Gb/s 传输速率将总带宽提升至最高 2 TB/s，并支持最高 16 层 64 GB 堆叠。','s16'],
  ['2025-06-10','hbm_stack','美光自述向多家关键客户出货 12 层 36 GB HBM4 样品，采用 2048-bit 接口，单颗带宽超过 2.0 TB/s（原文没有点名客户）。','s6'],
  ['2025-09-12','hbm_die','SK 海力士自述完成 HBM4 开发并建成量产体系，I/O 通道翻倍到 2048 条，采用 1b DRAM 工艺与自家 MR-MUF（原文没有点名客户）。','s2'],
  ['2026-02-12','hbm_stack','三星电子公告自述启动 HBM4 量产并向客户出货商用产品，单颗最高带宽达 3.3 TB/s（原文没有点名客户）。','s4'],
  ['2026-10','hbm_sub','NVIDIA 于 2026 年 11 月新闻稿自述，其与 Amkor、揖斐电（IBIDEN）、京元电子（KYEC）、三星电机、矽品（SPIL）及欣兴电子（Unimicron）于 10 月宣布制造扩产承诺。','s43']
];

 TOPICS.hbm={
  id:'hbm',
  name:'高带宽内存 HBM',
  en:'High Bandwidth Memory',
  root:'hbm_stack',
  main:{hbm_stack:'hbm_die',hbm_die:'hbm_tsv'},
  tl:{hbm_stack:'堆栈',hbm_die:'芯粒',hbm_tsv:'TSV 与键合',hbm_sub:'封装'},
  tlTitle:'高带宽内存大事记',
  tlSpan:'2013—2026',
  SRC,
  LEVELS,
  ORDER,
  TIMELINE
 };
})();
