/* 课题：可复用液体火箭发动机。骨架（是什么、产业链位置、本站判断）在前，事实与供应商在后面用 F()/S()/ST()/T() 逐条填入，每条都回原文核对过。 */
(function(){
  const SRC={};
  const part=(id,name,en,qty,blurb,chain,take,drill)=>({id,name,en,qty,blurb,facts:[],chain:[['上游',chain[0]],['中游',chain[1]],['下游',chain[2]]],sup:[],rep:[],take,drill});
  const LEVELS={
   rkeng:{name:'发动机整机',en:'Reusable liquid rocket engine',scale:'示意模型，通用造型，未按真实尺寸',view:[.55,.25,.8],
    intro:'一台能反复点火的液体发动机，拆开看是四样东西：把推进剂烧成高速燃气的推力室，把推进剂加压送进去的涡轮泵，管开关和流量的阀门，还有把这些连起来的管路和控制。火箭要回收复用，发动机得先扛得住几十次点火和深度调节推力。',
    stats:[],
    parts:[
     part('chamber','推力室','Thrust chamber','1 个','推进剂在这里混合、燃烧，再从喉部挤出去变成推力。内壁一面是三千多度的燃气，一面是零下一百多度的冷却剂，中间只隔着不到一毫米的铜。',['铜合金、高温合金、不锈钢','机加工、焊接或金属 3D 打印','发动机总装'],'推力室是整台发动机里最贵、最费工时的一件，也是 3D 打印替代传统工艺最彻底的地方。','rkchamber'),
     part('nozzle','喷管延伸段','Nozzle extension','1 个','接在推力室下面的钟形薄壁筒，让燃气继续膨胀、再多换一点推力。海平面用的短，真空用的长。',['高温合金板材、铌合金、碳碳复材','旋压、焊接、定向能量沉积打印','发动机总装'],'喷管个头大、壁又薄，是大型金属打印和传统钣金焊接正在比拼成本的地方。'),
     part('pump','涡轮泵','Turbopump','1 至 2 台','发动机的心脏。一头是涡轮，被燃气吹着转；另一头是泵，把贮箱里的推进剂加压到几百个大气压送进燃烧室。转速每分钟几万转。',['高温合金锻件与铸件、轴承、密封件','叶轮和壳体的精密制造、动平衡、装配','发动机总装'],'复用次数能做到多少，多半看涡轮泵。轴承、密封和涡轮叶片是最先到寿的几样东西。','rkpump'),
     part('preburner','预燃室与燃气发生器','Preburner / gas generator','1 至 2 个','一个小燃烧器，烧掉一小部分推进剂，产出燃气去吹涡轮。分级燃烧发动机把这股燃气再送回主燃烧室烧干净，燃气发生器循环则直接排掉。',['高温合金','机加工、焊接或 3D 打印','发动机总装'],'用哪种循环是发动机的头号设计选择：燃气发生器简单便宜，分级燃烧效率高但研制难，全流量分级燃烧最难。'),
     part('valve','推进剂阀门','Propellant valves','十几到几十个','管主路开关的主阀、调节流量的调节阀、吹除和泄出用的小电磁阀。要在零下一百八十度和几百个大气压下开关自如，还不能漏。',['不锈钢与高温合金锻件、密封材料、电机','阀体加工、装配、低温试验','发动机总装'],'阀门单价不高、数量不少，是发动机上外购比例最高的一类零件。','rkvalve'),
     part('gimbal','常平座与摇摆作动器','Gimbal & TVC actuators','1 套','发动机顶上的万向节加两根作动器，推着发动机偏转几度，火箭靠它掌握方向。回收着陆时全靠它和节流一起把箭体扶正。',['高强度钢、钛合金、伺服电机、滚柱丝杠','伺服机构的制造与试验','发动机与箭体总装'],'作动器正在从液压改成电动，供应商多是做飞机舵机起家的那几家。'),
     part('igniter','点火器','Igniter','1 至数个','给主燃烧室和预燃室点火。一次性发动机可以用化学点火剂，要多次起动的多用电火花加小火炬。',['火花塞、高压点火线圈、小型阀门','点火器装配','发动机总装'],'点火方式决定了发动机能不能在空中多次再起动，这是回收的前提。'),
     part('lines','管路与补偿器','Propellant lines & bellows','几十根','把泵、阀、推力室连起来的导管。带波纹管的那几段负责吸收热胀冷缩和发动机摇摆带来的位移。',['不锈钢与高温合金管材、波纹管','弯管、焊接、检漏','发动机总装'],'新一代发动机都在想办法把管路做进壳体里或者干脆取消，零件数是最直观的进步指标。'),
     part('ctrl','发动机控制器','Engine controller','1 台','一台带冗余的计算机，读几十路压力、温度和转速，指挥阀门和点火。起动和关机的几秒钟里，时序要精确到毫秒。',['处理器、功率器件、连接器','电子装配与环境试验','发动机总装'],'控制器让发动机能自己查健康状况，这是快速复飞而不必每次拆检的基础。'),
     part('hex','换热器','Heat exchanger','1 至 2 个','借发动机的热量把一小股推进剂气化，送回贮箱维持压力，省掉沉重的高压氦气瓶。',['不锈钢与高温合金管材','盘管成形与焊接','发动机总装'],'自生增压是甲烷火箭的常见做法，系统更简单，但换热器一旦泄漏后果很重。'),
     part('frame','推力架','Thrust frame','1 个','把发动机的推力传给箭体的承力结构。',['钛合金、高强度钢、铝合金','锻造、机加工或 3D 打印','发动机与箭体总装'],'结构件本身不稀奇，值得看的是多台发动机并联时怎么做得又轻又好拆。'),
     part('harness','传感器与线束','Sensors & harness','几十路','压力、温度、转速、振动传感器，以及把它们连到控制器的电缆。',['传感器、耐高温电缆、连接器','线束加工','发动机总装'],'传感器越多，地面越容易判断这台发动机还能不能再飞一次。')]},
   rkpump:{parent:'rkeng',name:'涡轮泵',en:'Turbopump',scale:'示意模型，沿轴线拆开',view:[.5,.4,.78],
    intro:'沿着轴把涡轮泵拆开：一端是诱导轮和离心叶轮，负责给推进剂加压；另一端是涡轮，负责出力；中间是轴、轴承和一组密封，把极冷的推进剂和极热的燃气隔开。',
    stats:[],
    parts:[
     part('inducer','诱导轮','Inducer','1 个','泵入口的一段螺旋桨，先给推进剂加一点压，免得后面的叶轮吸进气泡。',['铝合金、钛合金、高温合金','五轴加工或 3D 打印','涡轮泵装配'],'诱导轮决定了贮箱压力能压到多低，间接决定箭体能做多轻。'),
     part('impeller','离心叶轮','Impeller','1 至 2 级','高速旋转，把推进剂甩向外圈，压力一下升到几百个大气压。',['高温合金、钛合金锻件或粉末','五轴加工、电火花、3D 打印后热等静压','涡轮泵装配'],'闭式叶轮的内流道刀具伸不进去，是金属 3D 打印最早站稳脚跟的零件之一。'),
     part('volute','泵壳','Pump housing / volute','1 个','包着叶轮的蜗壳，把甩出来的推进剂收拢、导向出口。',['高温合金或不锈钢铸件','精密铸造或 3D 打印、机加工','涡轮泵装配'],'壳体形状复杂、承压又高，过去靠精密铸造，现在不少改成了打印。'),
     part('turbine','涡轮','Turbine','1 至 2 级','一圈叶片被高温高压燃气吹着转，带动整根轴。富氧燃气里的涡轮还得防着自己被点着。',['镍基高温合金','整体叶盘加工、3D 打印、涂层','涡轮泵装配'],'富氧分级燃烧的难点就在这里：材料既要耐热，又不能在高压热氧里烧起来。'),
     part('stator','涡轮喷嘴环','Turbine nozzle ring','1 至 2 个','固定不动的一圈导向叶片，把燃气加速并拧到合适的角度再吹向涡轮。',['镍基高温合金','精密铸造、电火花或 3D 打印','涡轮泵装配'],'静子件形状复杂但不转动，是打印件最容易先替换的部位。'),
     part('shaft','主轴','Shaft','1 根','把涡轮的功率传给泵。又细又长，转速极高，临界转速要仔细避开。',['高强度钢、镍基合金棒材','车削、磨削、动平衡','涡轮泵装配'],'轴本身是成熟零件，转子动力学才是功夫所在。'),
     part('bearing','轴承','Bearings','2 至 4 套','泡在液氧或甲烷里转，没有润滑油，只靠推进剂自己冷却。',['轴承钢、氮化硅陶瓷球、保持架材料','超精密磨削与装配','涡轮泵装配'],'低温高速轴承是寿命件里最要紧的一样，能做的厂家屈指可数。'),
     part('seal','动密封','Dynamic seals','1 组','装在泵和涡轮之间，不让推进剂和燃气窜到一起。氧化剂泵这一处如果漏了，就是爆炸。',['石墨、金属波纹管、特种合金','精密加工与研磨','涡轮泵装配'],'密封是涡轮泵里零件最小、后果最大的地方，也是全流量循环想从设计上绕开的难题。'),
     part('manifold','涡轮进排气壳体','Turbine manifolds','1 套','把预燃室来的燃气均匀分给涡轮一周，再把做完功的燃气收集起来送走。',['镍基高温合金','铸造、焊接或 3D 打印','涡轮泵装配'],'热燃气管路做进壳体里，是新发动机外观变“干净”的主要原因。')]},
   rkchamber:{parent:'rkeng',name:'推力室',en:'Thrust chamber',scale:'示意模型，沿轴线拆开',view:[.55,.3,.78],
    intro:'推力室从上到下是喷注器、燃烧室、喉部和喷管。内壁用导热好的铜合金，外面铣出上百条细槽走冷却剂，再套一层受力的外壳。这种“再生冷却”的夹层结构，是它难做的根源。',
    stats:[],
    parts:[
     part('dome','头部集合腔','Injector dome','1 个','喷注器上方的穹顶，把一路推进剂均匀分给下面成百上千个喷嘴。',['高温合金或不锈钢锻件','机加工、焊接或 3D 打印','推力室装配'],'头部要扛住全部推力，又连着常平座，是承力最集中的地方。'),
     part('injector','喷注器','Injector','1 个','一块布满喷嘴的面板，把燃料和氧化剂按比例喷进燃烧室并打碎混匀。燃烧稳不稳、效率高不高，主要看它。',['高温合金、不锈钢、铜合金','钎焊、电火花或 3D 打印','推力室装配'],'传统喷注器由几百个零件钎焊而成，打印可以把它做成一个件，这是零件数下降最多的一处。'),
     part('film','液膜冷却环','Film cooling ring','1 圈','沿内壁喷一层薄薄的燃料，替壁面挡掉一部分热量。',['与喷注器同材','与喷注器一体加工','推力室装配'],'液膜牺牲一点效率换寿命，要复用的发动机一般舍得多给一些。'),
     part('ignport','点火器座','Igniter port','1 至数个','头部给点火器留的接口。',['高温合金','机加工','推力室装配'],'小零件，但多次点火的可靠性从这里开始。'),
     part('liner','铜合金内壁','Copper alloy liner','1 个','直接面对火焰的那层壁。铜导热快，热量才来得及被外侧槽里的冷却剂带走。',['铜铬铌、铜铬锆等铜合金的锻件或粉末','旋压加铣槽，或激光粉末床打印','推力室装配'],'内壁在每次点火的热胀冷缩里一点点变形、开裂，它的疲劳寿命基本就是推力室的寿命。'),
     part('jacket','外壳夹套','Structural jacket','1 个','套在内壁外面，封住冷却槽并承受压力。',['镍、镍基高温合金、不锈钢','电铸、钎焊、激光熔覆或打印','推力室装配'],'把外壳和内壁结合起来的工序，电铸要以周计，这是各家想用新工艺压缩的环节。'),
     part('throat','喉部','Throat','1 处','全程最细的地方，燃气在这里达到声速，热流也最大。',['铜合金内壁加高强度外箍','随内壁一体制造','推力室装配'],'喉部是最先烧坏的位置，冷却槽在这里做得最密。'),
     part('manifold','冷却剂集合环','Coolant manifolds','2 个','一进一出两个环形管，把冷却剂分进上百条槽，再收回来送去喷注器。',['高温合金、不锈钢','焊接或与外壳一体打印','推力室装配'],'集合环和夹套之间的焊缝多，是传统工艺里最容易出泄漏的地方。'),
     part('flange','喷管对接法兰','Nozzle flange','1 个','推力室和喷管延伸段的接口。',['高温合金环锻件','机加工','推力室装配'],'铜和高温合金在这里相接，异种金属怎么连是个老问题。')]},
   rkvalve:{parent:'rkeng',name:'推进剂阀门',en:'Cryogenic propellant valve',scale:'示意模型，剖开示意',view:[.5,.35,.8],
    intro:'以一只电动的低温主阀为例拆开看：阀体和阀芯管通断，阀座管密封，阀杆穿过一段加长的阀盖把动作传进去，上面是电机作动器和位置传感器。',
    stats:[],
    parts:[
     part('body','阀体','Valve body','1 个','承压的壳体，里面是流道和阀芯的腔。',['不锈钢、高温合金、铝合金锻件','机加工或 3D 打印','阀门装配'],'阀体打印后可以把流道做得更顺、重量更轻，是小件里用打印最多的。'),
     part('ball','阀芯','Ball / poppet','1 个','转动或者提起来，把流道打开或堵上。',['不锈钢、高温合金','精密磨削、表面硬化','阀门装配'],'球面和阀座的配合精度以微米计，决定了漏率。'),
     part('seat','阀座与密封','Seat & seals','1 至 2 个','贴着阀芯的密封环。低温下普通橡胶会变脆，只能用氟塑料或金属。',['聚酰亚胺、聚三氟氯乙烯等工程塑料，金属密封环','精密车削','阀门装配'],'密封材料在液氧里还得不易燃，可选的材料很少。'),
     part('stem','阀杆','Stem','1 根','把作动器的转动或推拉传给阀芯。',['高强度不锈钢','车削、磨削','阀门装配'],'普通零件。'),
     part('bonnet','加长阀盖','Extended bonnet','1 个','一段细长的颈，把怕冷的作动器和零下一百多度的流道隔开一段距离。',['不锈钢','机加工、焊接','阀门装配'],'低温阀和常温阀在外观上最明显的区别就是这段长脖子。'),
     part('bellows','波纹管密封','Bellows seal','1 个','一段可以伸缩的金属波纹管，包着阀杆，让它能动又不漏。',['镍基合金、不锈钢薄带','成形、焊接','阀门装配'],'焊接波纹管的寿命以循环次数计，复用发动机对它的要求高了一个量级。'),
     part('actuator','作动器','Actuator','1 个','推动阀芯的动力。过去多用高压气体或液压，新发动机倾向用电机直接驱动。',['无刷电机、减速器、电磁铁','机电装配','阀门装配'],'气动改电动能省掉一整套气瓶和管路，也让发动机更容易连续调节推力。'),
     part('sensor','位置传感器','Position sensor','1 至 2 个','告诉控制器阀门现在开了多少。',['旋转变压器、霍尔元件、电位计','传感器装配','阀门装配'],'有了位置反馈，阀门才能参与闭环调节，而不只是开和关。'),
     part('flange','法兰与静密封','Flanges & static seals','2 套','阀门和管路的接口，用金属密封圈压紧。',['高温合金、金属密封圈','机加工','发动机总装'],'每一个法兰都是一个潜在漏点，所以新设计都在减少接口数量。')]}
  };
  const ORDER=['rkeng','rkpump','rkchamber','rkvalve'];
  const TIMELINE=[];
  const P=(lv,id)=>{const p=LEVELS[lv].parts.find(x=>x.id===id); if(!p) throw new Error('no part '+lv+'/'+id); return p;};
  const add=(id,t,p,d,u,k,sum)=>{SRC[id]={t,p,d,u,k,sum};};
  const F=(lv,id,text,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.facts.push([text,src]);};
  const S=(lv,id,co,region,role,conf,src)=>{const p=P(lv,id),a=[].concat(src); a.forEach(s=>{if(!SRC[s])throw new Error('no src '+s); if(p.rep.indexOf(s)<0)p.rep.push(s);}); p.sup.push([co,region,role,conf,a]);};
  const ST=(lv,val,label,src)=>{if(!SRC[src])throw new Error('no src '+src); LEVELS[lv].stats.push([val,label,src]);};
  const T=(date,lv,text,src)=>{if(!SRC[src])throw new Error('no src '+src); TIMELINE.push([date,lv,text,src]);};
  /* ---------- 来源（均已回原文核对，核对记录见 verify.md） ---------- */
  add('r1','BE-4 发动机产品页','Blue Origin 官网','页面未标日期（2026-11 查看）','https://www.blueorigin.com/engines/be-4','官方','液氧加液化天然气，富氧分级燃烧；推力 640,000 磅力（2,846 千牛），可深度节流到 220,000 磅力。New Glenn 一级用 7 台，Vulcan 一级用 2 台。在亨茨维尔和肯特制造。');
  add('r2','Blue Origin Completes the Delivery of Flight Engines to ULA for Vulcan’s Initial Launch','Blue Origin','2022-10-31','https://www.blueorigin.com/news/blue-origin-completes-the-delivery-of-flight-engines-to-ula-for-vulcan-initial-launch','官方','向 ULA 交付首套 BE-4 飞行发动机（Vulcan 首飞用的两台）；当时写的单台推力是 550,000 磅；称已有几十台在产。');
  add('r3','Rocket Lab Completes Archimedes Engine Build, Begins Engine Test Campaign','Rocket Lab 新闻稿（Business Wire）','2024-05-06','https://www.businesswire.com/news/home/20240506111202/en/Rocket-Lab-Completes-Archimedes-Engine-Build-Begins-Engine-Test-Campaign','官方','Archimedes：液氧甲烷、富氧分级燃烧，单台 165,000 磅力（733 千牛），Neutron 一级用 9 台，每台复用目标最多 20 次。涡轮泵壳体、预燃室和主燃烧室部件、阀门壳体、结构件为 3D 打印。');
  add('r4','Stoke Space Completes First Successful Hotfire Test of Full-Flow, Staged-Combustion Engine','Stoke Space','2024-06-11','https://www.stokespace.com/news/stoke-space-completes-first-successful-hotfire-test-of-full-flow-staged-combustion-engine','官方','2024-06-05 在华盛顿州摩西湖首次热试车；全流量分级燃烧，设计推力超过 10 万磅，用于 Nova 火箭一级；称从设计到造出用了 18 个月。');
  add('r5','Full ignition for ESA’s reusable rocket engine','ESA','2023-06-23','https://www.esa.int/Enabling_Support/Space_Transportation/Full_ignition_for_ESA_s_reusable_rocket_engine','官方','Prometheus：100 吨级推力、液氧甲烷，成本目标是 Vulcain 2 的十分之一，大量采用 3D 打印以减少零件数。2023-06-22 在法国韦尔农点火 12 秒。');
  add('r6','Prometheus development accelerates with new contract from ESA','ArianeGroup','2021-05-17','https://www.ariane.group/en/news/le-developpement-de-prometheus-saccelere-avec-un-nouveau-contrat-de-lesa/','官方','ESA 追加 1.35 亿欧元合同；称按质量算发动机最多 70% 由 3D 打印制成，燃烧室在德国奥托布伦整体打印；推力可在 30% 到 100% 之间调节。');
  add('r7','朱雀三号重复使用运载火箭发射入轨','新华网','2025-12-03','https://www.news.cn/20251203/ebb1af0feb0d4ba688911358eb3ff498/c.html','媒体','2025-12-03 朱雀三号遥一发射，二级进入预定轨道；一级回收验证中发生异常燃烧，未能软着陆，回收试验失败。动力为蓝箭自研的天鹊系列液氧甲烷发动机。');
  add('r8','3D Printed Rocket Launched Using Innovative NASA Alloy','NASA Glenn','2023-05-02','https://www.nasa.gov/centers-and-facilities/glenn/3d-printed-rocket-launched-using-innovative-nasa-alloy/','官方','GRCop 是铜、铬、铌的合金，NASA 格伦研究中心研制，耐温比传统铜合金高最多 40%。Relativity 的 Terran 1 在 2023 年 3 月发射，9 台发动机的燃烧室用 GRCop-42 打印。');
  add('r9','Rapid Analysis and Manufacturing Propulsion Technology (RAMPT)','NASA Marshall','页面更新于 2025-06-30','https://www.nasa.gov/rapid-analysis-and-manufacturing-propulsion-technology','官方','RAMPT 项目：用定向能量沉积打印大尺寸喷管，铜燃烧室外缠复合材料，铜与另一种合金直接做成双金属接头。累计热试车超过 16,000 秒、近 500 次起动。');
  add('r10','NASA Additive Manufacturing Project Shapes Future for Agency, Industry Rocket Makers','NASA Marshall','2024-08-01','https://www.nasa.gov/centers-and-facilities/marshall/nasa-additive-manufacturing-project-shapes-future-for-agency-industry-rocket-makers','官方','称传统火箭硬件可能需要一千个以上单独连接的零件；打印后样件交付从“几年”变成“几周”。文中点名的商业用户只有 Relativity Space。');
  add('r11','SpaceX – Velo3D License and Support Services Agreement（8-K 附件 10.1）','SEC EDGAR','2024-09','https://www.sec.gov/Archives/edgar/data/0001825079/000095017024106206/vldx-ex10_1.htm','官方','Velo3D 向 SpaceX 授予全球、非独占、免版税、永久的技术许可，仅限 SpaceX 内部使用；许可费 500 万美元，另有 300 万美元服务费。协议正文没有提到发动机。');
  add('r12','SpaceX secures Velo3D licensing and service agreement in $8 million deal','Metal AM','2024-09-17','https://www.metal-am.com/spacex-secures-velo3d-licensing-and-service-agreement-in-8-million-deal/','媒体','报道称 SpaceX 已购入至少 22 台 Velo3D Sapphire 激光粉末床设备，用于包括 Raptor 3 在内的一系列部件。');
  add('r13','Ursa Major Delivers First-Ever Rocket Engines Qualified for Both Hypersonics and Space Launch Applications','Ursa Major','2022-03-23','https://ursamajor.com/media/press-release/propulsion-company-ursa-major-delivers-first-ever-rocket-engines-qualified-for-both-hypersonics-and-space-launch-applications','官方','Hadley：5,000 磅推力的富氧分级燃烧发动机，“大部分为 3D 打印”，已进入批产，客户点名 Phantom Space 和 Stratolaunch。');
  add('r14','Ursa Major Rapidly Advances its Hadley H13 Engine','Ursa Major','2026-03-04','https://ursamajor.com/media/press-release/ursa-major-rapidly-advances-its-hadley-h13-engine/','官方','H13 型完成首批热试车，称可复用次数是此前型号的两倍以上，并把主要部件收回自制。Hadley 用液氧煤油，80% 为增材制造，打印产线在俄亥俄州扬斯敦。');
  add('r15','Marotta Controls Delivers 30,000th CoRe Valve to SpaceX','Marotta Controls 新闻稿','2023-07-25','https://www.globenewswire.com/news-release/2023/07/25/2710363/0/en/Marotta-Controls-Delivers-30-000th-CoRe-Valve-to-SpaceX.html','官方','第 30,000 只 CoRe 系列电磁阀交付到 SpaceX 的麦格雷戈试验场。该系列用在 10 多种运载器上，介质包括氦、甲烷、氮、氧，按 10 次飞行的标准做过鉴定。');
  add('r16','Marotta Controls Delivers 50,000th CoRe Valve to Rocket Lab','Marotta Controls 新闻稿','2025-02-19','https://www.globenewswire.com/news-release/2025/02/19/3028696/0/en/marotta-controls-delivers-50-000th-core-valve-to-rocket-lab.html','官方','第 50,000 只 CoRe 阀交付 Rocket Lab；自 2020 年起向其供货，并进入 Neutron 项目。称产量每年增长 25% 以上。');
  add('r17','Relativity Space Achieves Major Design and Production Milestones for Terran R','Relativity Space','2025-03-10','https://www.relativityspace.com/press-release/2025/3/7/rycbar123','官方','Terran R 一级用 13 台 3D 打印的 Aeon R，液氧甲烷、燃气发生器循环，单台海平面推力 269,000 磅，其中 9 台可摇摆。用到粉末床和电弧熔丝两种打印工艺；称部分零件外包给供应商，但没有点名。');
  add('r18','Terran R update','NASASpaceflight','2025-03','https://www.nasaspaceflight.com/2025/03/terran-r-update/','媒体','Aeon R 的燃烧室、喷注器和泵等关键部件为打印件；发动机在 NASA 斯坦尼斯航天中心试车。');
  add('r19','朱雀三号重复使用运载火箭发射入轨','国际科技创新中心（转新华网）','2025-12-04','https://www.ncsti.gov.cn/kjdt/xwjj/202512/t20251204_231061.html','媒体','朱雀三号一级 9 台天鹊 12A 并联，二级 1 台天鹊 15A 真空型，起飞推力 7542 千牛，设计重复使用不低于 20 次；国内首次九机并联液氧甲烷动力系统；贮箱用不锈钢。');
  add('r20','Rocket Engine Turbopumps','Barber-Nichols 官网','页面未标日期（2026-11 查看）','https://www.barber-nichols.com/products/rocket-engine-turbopumps','官方','自述为美国设计制造新型火箭发动机涡轮泵最多的公司；曾为 SpaceX 设计并生产 Merlin 涡轮泵，首台在设计开始后不到一年交付；另有 LauncherOne、Fastrac 等项目，以及面向小发动机的液氧甲烷涡轮泵平台。');
  add('r21','Barber-Nichols Wins Contract to Help Develop Largest 3D-Printed Rocket Engine Turbopump to Date','Barber-Nichols','2016-03-17','https://www.barber-nichols.com/news/barber-nichols-wins-contract-to-develop-3d-printed-rocket-engine-turbopump','官方','美国空军出资约 550 万美元，由 Barber-Nichols 与诺斯罗普·格鲁曼为 30 万磅推力级的液氧甲烷一级发动机设计并增材制造涡轮泵。');
  add('r22','Moog Celebrates First Flight of its New Actuators Successfully Steering ULA’s Vulcan Rocket','Moog','2024-01-11','https://www.moog.com/news/operating-group-news/2024/moog-celebrates-first-flight-of-new-actuators-successfully-steering-united-launch-alliances-vulcan-rocket.html','官方','Moog 为 Vulcan 一级主发动机的推力矢量控制系统设计制造了新的液压作动器，并提供上面级的推力矢量控制和低温阀门控制。Vulcan 于 2024-01-08 首飞。');
  add('r23','我国可重复使用火箭研制获新进展','人民日报','2024-04-15','https://paper.people.com.cn/rmrb/html/2024-04/15/nw.D110000renmrb_20240415_4-12.htm','媒体','航天科技集团六院的 130 吨级可重复使用液氧煤油发动机，同一台累计完成 15 次重复试验、30 次点火起动，累计试验时长超过 3900 秒；提到突破复杂结构组合件增材制造一体成型。');
  add('r24','长征十二号甲可重复使用运载火箭计划年底首飞，商业发动机首次进入国家队','IT之家（转蚌埠市禹会区官方公众号）','2025-08-26','https://www.ithome.com/0/878/024.htm','媒体','九州云箭的龙云液氧甲烷发动机配套长征十二号甲一级（7 台）。指标：地面推力 676 千牛，推力调节 32% 到 106%，单次任务可起动不少于 3 次，重复使用不少于 50 次。');
  add('r25','中国的运载火箭有多强：“液氧甲烷发动机”篇','虎嗅（转“中国航天”，作者来自西安航天动力研究所）','2023-06-14','https://www.huxiu.com/article/1678822.html','研究','综述：当时国内各型 10 吨级和 80 吨级液氧甲烷发动机均采用燃气发生器循环；九州云箭“龙云”和宇航推进“沧龙一号”已通过整机热试。');
  add('r26','China’s LandSpace Successfully Tests TQ-12 Engine','Via Satellite','2019-05-17','https://www.satellitetoday.com/launch/2019/05/17/chinas-landspace-successfully-tests-tq-12-engine/','媒体','蓝箭 80 吨级液氧甲烷发动机 TQ-12 一周内完成四次试车，最长约 20 秒。');
  add('r27','蓝箭航天天鹊80吨改进型发动机完成二次起动试车','中国日报网','2022-08-25','https://cn.chinadaily.com.cn/a/202208/25/WS63076e6aa3101c3ee7ae5a33.html','媒体','TQ-12A 通过二次起动试车；相对 TQ-12 推力提高 9%、减重 100 千克；推力可在 50% 到 110% 之间调节。截至 2022 年 7 月底天鹊 80 吨发动机已有 37 台样机热试车，单机最长试车 11 次。');
  add('r28','蓝箭航天IPO获受理：拟募资75亿','澎湃新闻','2026-01-01','https://www.thepaper.cn/newsDetail_forward_32293597','媒体','蓝箭航天科创板申请 2025-12-31 获受理，拟募资 75 亿元用于可重复使用火箭技术和产能；天鹊系列发动机已生产超过 140 台，湖州建有动力制造基地，计划研制 220 吨级全流量分级燃烧液氧甲烷发动机。');
  add('r29','蓝箭航天更新招股书','东方财富网（转财联社）','2026-06-30','https://finance.eastmoney.com/a/202606303788002664.html','媒体','2025 年研发费用 9.22 亿元；朱雀三号遥二于 2026-06-29 完成静态点火，争取四季度尝试复用飞行。');
  add('r30','火箭运力就是“算力”（行业报告）','国金证券','2026 年初','https://pdf.dfcfw.com/pdf/H301_AP202602011819058166_1.pdf','券商','称飞沃科技持股 60% 的新杉宇航为商业航天发动机 3D 打印供应商，产品含喷注器、燃烧室、涡轮泵等，客户覆盖天兵科技、中科宇航、星际荣耀、星火空间；西部材料控股的西诺稀贵做航天铌合金；国内液体发动机的龙头是航天六院。');
  add('r31','Blue Origin Opens Huntsville Engine Factory','Blue Origin','2020-02-17','https://www.blueorigin.com/news/blue-origin-opens-huntsville-engine-factory','官方','亨茨维尔发动机工厂投资超过 2 亿美元，用于 BE-4 和 BE-3U 的高速率生产。具体年产量原文没有写。');
  add('r32','SpaceX’s Stunning Rocket Engine Is Complex, Yet Simple & 51% More Powerful','Wccftech','2024-08-10','https://wccftech.com/spacexs-stunning-rocket-engine-is-complex-yet-simple-51-more-powerful','媒体','转述 SpaceX 公布的参数：Raptor 3 海平面推力 280 吨力，比第一代的 185 吨力高 51%；不再需要隔热罩；马斯克称冷却回路做进了各个零件内部。');
  add('r33','The engines of Ariane 6','ESA','2024-06-05','https://www.esa.int/Enabling_Support/Space_Transportation/Ariane/The_engines_of_Ariane_6','官方','Vulcain 2.1 有氢、氧两台涡轮泵，其中液氢泵每分钟 33,000 转、功率 15 兆瓦。');
  add('r34','Turbopumps for Space Propulsion Systems','Avio 官网','页面未标日期（2026-11 查看）','https://avio.com/cryogenic-turbopumps','官方','Avio 负责生产 Ariane 6 的 Vulcain 2.1 和 Vinci 两型发动机的液氧涡轮泵；动密封组件一侧是最高 600 度的燃气，另一侧是零下 180 度的液氧。');
  add('r35','First Ariane 6 commercial flight: a success for the European space project','NTN Europe','2025','https://ntn-snr.com/commercial-launch-ariane','官方','自述：SNR 轴承装在 Vulcain 2.1 发动机的液氢涡轮泵和低温阀门上，产地为法国阿尔戈奈。');
  add('r36','CEROBEAR Custom Bearings','MinebeaMitsumi 官网','页面未标日期（2026-11 查看）','https://product.minebeamitsumi.com/en/product/category/bearing/cerobear/index.html','官方','自述：混合陶瓷轴承的应用包括火箭涡轮泵；陶瓷圆柱滚子轴承曾装在美国航天飞机主发动机的液氢泵上，转速 36,200 转每分、温度零下 250 度；滚动体材料为氮化硅。');
  add('r37','Starship Flight 5/6 preparations（Raptor 3）','NASASpaceflight','2024-08','https://www.nasaspaceflight.com/2024/08/flight-5-6-preparations-raptor-3/','媒体','Raptor 3 计划推力 280 吨、自重 1,525 千克（含箭上附件 1,720 千克）；Raptor 1 为 185 吨力、2,080 千克，Raptor 2 为 230 吨力、1,630 千克。大量外部管路改成壳体内的再生冷却通道，取消隔热罩。首台 SN1 在麦格雷戈试车。');
  add('r38','SpaceX launches first flight-proven Super Heavy booster, loses control of Starship mid-flight','Spaceflight Now','2025-05-28','https://spaceflightnow.com/2025/05/28/spacex-launches-first-flight-proven-super-heavy-booster-loses-control-of-starship-mid-flight/','媒体','2025-05-27 星舰第九次飞行首次复用超重助推器（B14），33 台 Raptor 中有 29 台是飞过的；助推器在着陆点火阶段解体。');
  add('r39','New Glenn Launches NASA’s ESCAPADE, Lands Fully Reusable Booster','Blue Origin','2025-11-13','https://www.blueorigin.com/news/new-glenn-launches-nasa-escapade-lands-fully-reusable-booster','官方','2025-11-13 New Glenn 第二次任务，7 台 BE-4 点火，一级降落在大西洋上的 Jacklyn 号。');
  add('r40','Blue Origin launches rocket with used booster for first time','CTV News（法新社）','2026-04-19','https://www.ctvnews.ca/sci-tech/article/blue-origin-launches-rocket-with-used-booster-for-first-time/','媒体','2026-04-19 Blue Origin 首次用飞过的助推器发射 New Glenn，并再次回收。报道没有写发动机是否原样复用。');
  add('r41','朱雀三号完成一子级回收，A股这些公司有合作','南方财经网','2026-08-19','https://www.sfccn.com/2026/8-19/3OMDE1MjBfMjIxMzI3OA.html','媒体','朱雀三号一子级成功着陆于甘肃民勤的着陆场。斯瑞新材称其火箭发动机推力室内壁的主要客户包括蓝箭航天；多家公司同时强调与蓝箭相关的业务量较小。');
  add('r42','2026年火箭发动机行业词条报告','头豹研究院','2026-09-02','https://pdf.dfcfw.com/pdf/H3_AP202609111829279509_1.pdf','机构','称斯瑞新材铜铬锆合金推力室产品销量从 2022 年的 41 套增至 2024 年的 125 套，已批量配套朱雀二号和朱雀三号的发动机；铜铬铌合金已纳入后续型号。报告没有列出数据出处。');
  add('r43','上市公司角力航天新赛道 3D打印成商业火箭制造“标配”','东方财富网（转证券时报）','2026-07-10','https://finance.eastmoney.com/a/202607103800484660.html','媒体','报道称蓝箭、星河动力、天兵、深蓝等均大规模用 3D 打印生产推力室、喷管；铂力特客户覆盖蓝箭、星河动力、东方空间、星际荣耀；飞沃科技通过并购成都新杉宇航进入这一业务；飞而康的大型设备主要来自华曙高科和铂力特。');

  /* ---------- 整机 ---------- */
  ST('rkeng','280 吨力','Raptor 3 海平面推力（计划值）','r37');
  ST('rkeng','640,000 磅力','BE-4 官网标称推力','r1');
  ST('rkeng','9 台并联','朱雀三号一级的天鹊 12A','r19');
  ST('rkeng','超过 140 台','天鹊系列已生产数量（2025 年底）','r28');
  F('rkeng','chamber','Raptor 3 把大量外部管路改成了做在壳体里的再生冷却通道，并取消了 Raptor 2 上的隔热罩。','r37');
  F('rkeng','chamber','NASA 称推力室组件是火箭发动机里研制成本最高的部分。','r9');
  F('rkeng','chamber','Relativity 称 Aeon R 用到粉末床和电弧熔丝两种打印工艺；媒体报道其燃烧室、喷注器和泵为打印件。',['r17','r18']);
  F('rkeng','nozzle','NASA 的 RAMPT 项目用定向能量沉积打印大尺寸喷管，称把喷管的制造周期从以年计缩短到以月、以周计。','r9');
  F('rkeng','nozzle','Relativity 称 Aeon R 用的是整段打印的海平面再生冷却喷管。','r17');
  F('rkeng','nozzle','券商报告提到，西部材料控股的西诺稀贵从事航天用铌合金。报告没有写具体配套哪一型商业发动机。','r30');
  F('rkeng','pump','Rocket Lab 的 Archimedes 涡轮泵壳体是 3D 打印件。','r3');
  F('rkeng','pump','Barber-Nichols 自述曾为 SpaceX 设计并生产 Merlin 发动机的涡轮泵，首台在设计开始后不到一年交付。','r20');
  F('rkeng','preburner','BE-4 和 Archimedes 都是富氧分级燃烧；Stoke 的一级发动机是全流量分级燃烧；Aeon R 是燃气发生器循环。',['r1','r3','r4','r17']);
  F('rkeng','preburner','2023 年的一篇综述写到，当时国内各型 10 吨级和 80 吨级液氧甲烷发动机都采用燃气发生器循环。','r25');
  F('rkeng','preburner','蓝箭航天在招股材料里提到，计划研制 220 吨级全流量分级燃烧液氧甲烷发动机。','r28');
  F('rkeng','valve','Marotta 在 2023 年 7 月向 SpaceX 交付了第 30,000 只 CoRe 系列电磁阀，2025 年 2 月向 Rocket Lab 交付了第 50,000 只。',['r15','r16']);
  F('rkeng','valve','Rocket Lab 称 Archimedes 的阀门壳体为 3D 打印。','r3');
  F('rkeng','gimbal','Moog 为 Vulcan 一级主发动机的推力矢量控制设计制造了新的液压作动器，2024 年 1 月首飞。','r22');
  F('rkeng','gimbal','Terran R 一级 13 台发动机里有 9 台可以摇摆。','r17');
  F('rkeng','igniter','TQ-12A 在 2022 年通过二次起动试车：第一次工作 400 秒，再次起动后工作 10 秒。','r27');
  F('rkeng','igniter','龙云发动机的指标是单次任务可起动不少于 3 次。','r24');
  F('rkeng','lines','NASA 称传统火箭硬件可能需要一千个以上单独连接的零件，打印可以把它们并成少数几件。','r10');
  F('rkeng','lines','马斯克介绍 Raptor 3 时说，冷却回路已经做进了各个零件内部。','r32');
  F('rkeng','ctrl','ArianeGroup 称 Prometheus 由数字系统控制，推力可在 30% 到 100% 之间调节；BE-4 官网标称可从 640,000 磅力节流到 220,000 磅力。',['r6','r1']);
  F('rkeng','ctrl','龙云的推力调节范围指标是 32% 到 106%，TQ-12A 验证过 50% 到 110%。',['r24','r27']);
  F('rkeng','hex','Relativity 提到给 Aeon R 加装了为增压气体加热的换热器，制造方法原文没有写。','r17');
  F('rkeng','frame','Rocket Lab 称 Archimedes 的发动机结构件为 3D 打印。','r3');
  S('rkeng','chamber','SpaceX','美国','Raptor 整机自研自制；报道称已购入至少 22 台 Velo3D 打印设备','B',['r12','r37']);
  S('rkeng','chamber','Blue Origin','美国','BE-4 整机，自用并供 ULA 的 Vulcan','A',['r1','r2']);
  S('rkeng','chamber','Rocket Lab','美国','Archimedes 整机，长滩生产','A',['r3']);
  S('rkeng','chamber','Relativity Space','美国','Aeon R 整机','A',['r17']);
  S('rkeng','chamber','Stoke Space','美国','全流量分级燃烧一级发动机','A',['r4']);
  S('rkeng','chamber','ArianeGroup','法国、德国','Prometheus 验证机，受 ESA 合同研制','A',['r5','r6']);
  S('rkeng','chamber','Ursa Major','美国','Hadley 等发动机，对外销售','A',['r13','r14']);
  S('rkeng','chamber','蓝箭航天','中国','天鹊系列液氧甲烷发动机，自研自用','B',['r7','r19','r28']);
  S('rkeng','chamber','九州云箭','中国','龙云发动机，配套长征十二号甲一级','B',['r24']);
  S('rkeng','chamber','航天科技集团六院','中国','130 吨级可重复使用液氧煤油发动机','B',['r23']);
  S('rkeng','nozzle','西诺稀贵（西部材料控股）','中国','航天用铌合金；未见点名的商业发动机客户','C',['r30']);
  S('rkeng','pump','Barber-Nichols','美国','曾为 Merlin 设计并生产涡轮泵（自述）','A',['r20']);
  S('rkeng','valve','Marotta Controls','美国','CoRe 系列电磁阀，供 SpaceX、Rocket Lab','A',['r15','r16']);
  S('rkeng','gimbal','Moog','美国','Vulcan 一级主发动机推力矢量作动器','A',['r22']);

  /* ---------- 涡轮泵 ---------- */
  ST('rkpump','33,000 转/分','Vulcain 2.1 液氢涡轮泵转速（参照）','r33');
  ST('rkpump','15 兆瓦','同一台泵的功率','r33');
  F('rkpump','impeller','券商报告称，新杉宇航的打印产品里包括涡轮泵零件，客户覆盖天兵科技、中科宇航、星际荣耀、星火空间。','r30');
  F('rkpump','volute','Rocket Lab 把涡轮泵壳体列为 Archimedes 上的关键打印件之一。','r3');
  F('rkpump','turbine','欧洲 Vulcain 2.1 的液氢涡轮泵每分钟 33,000 转、功率 15 兆瓦。它是一次性发动机，这里只用来说明涡轮泵的量级。','r33');
  F('rkpump','bearing','NTN 自述其 SNR 轴承装在 Vulcain 2.1 的液氢涡轮泵和低温阀门上。','r35');
  F('rkpump','bearing','CEROBEAR 自述其陶瓷圆柱滚子轴承曾装在航天飞机主发动机的液氢泵上，转速 36,200 转每分、温度零下 250 度，滚动体用氮化硅。','r36');
  F('rkpump','seal','Avio 称，液氧涡轮泵的动密封组件一侧是最高 600 度的燃气，另一侧是零下 180 度的液氧。','r34');
  F('rkpump','manifold','2016 年美国空军出资约 550 万美元，请 Barber-Nichols 和诺斯罗普·格鲁曼为 30 万磅推力级液氧甲烷发动机设计并增材制造涡轮泵。','r21');
  S('rkpump','impeller','新杉宇航（飞沃科技控股）','中国','发动机打印件，含涡轮泵零件；客户含天兵、中科宇航、星际荣耀、星火空间','B',['r30','r43']);
  S('rkpump','volute','Rocket Lab','美国','Archimedes 涡轮泵壳体自行打印','A',['r3']);
  S('rkpump','turbine','Avio','意大利','Vulcain 2.1 与 Vinci 的液氧涡轮泵','A',['r34']);
  S('rkpump','bearing','NTN Europe（SNR）','法国','Vulcain 2.1 液氢涡轮泵与低温阀门轴承（自述）','A',['r35']);
  S('rkpump','bearing','CEROBEAR（MinebeaMitsumi）','德国','混合陶瓷轴承，应用含火箭涡轮泵（自述，未点名在役型号）','C',['r36']);
  S('rkpump','manifold','Barber-Nichols','美国','涡轮泵整机设计制造，含增材制造涡轮泵研制合同','A',['r20','r21']);

  /* ---------- 推力室 ---------- */
  ST('rkchamber','最多 70%','Prometheus 按质量计由 3D 打印制成的比例（自述）','r6');
  ST('rkchamber','高 40%','GRCop 合金相对传统铜合金的耐温','r8');
  F('rkchamber','injector','报道称蓝箭、星河动力、天兵、深蓝等国内商业火箭公司都大规模用 3D 打印生产推力室、喷管等零件。','r43');
  F('rkchamber','injector','ESA 称 Prometheus 大量采用 3D 打印来减少零件数，成本目标是 Vulcain 2 的十分之一。','r5');
  F('rkchamber','liner','GRCop 是铜、铬、铌的合金，由 NASA 格伦研究中心研制，耐温比传统铜合金高最多 40%。','r8');
  F('rkchamber','liner','2023 年 3 月发射的 Terran 1，9 台发动机的燃烧室用 GRCop-42 打印，燃气温度接近 6,000 华氏度。','r8');
  F('rkchamber','liner','斯瑞新材称，它在火箭发动机推力室内壁这个细分领域的主要客户包括蓝箭航天，同时说明相关业务量较小。','r41');
  F('rkchamber','liner','一份研究机构报告称，斯瑞新材的铜铬锆合金推力室产品销量从 2022 年的 41 套增至 2024 年的 125 套。报告没有列出这组数字的出处。','r42');
  F('rkchamber','liner','ArianeGroup 称 Prometheus 的燃烧室在德国奥托布伦整体打印。','r6');
  F('rkchamber','jacket','NASA 的做法之一是在打印的铜燃烧室外缠一层复合材料，称比金属外壳最多减重 40%。','r9');
  F('rkchamber','flange','NASA 开发了“双金属接头”，把铜燃烧室直接和另一种合金的喷管做成一体。','r9');
  F('rkchamber','throat','NASA 马歇尔中心的打印推力室试车，燃烧室压力最高到 1,400 磅每平方英寸。','r10');
  S('rkchamber','liner','NASA 格伦研究中心','美国','GRCop 系列铜合金的研制方','A',['r8']);
  S('rkchamber','liner','斯瑞新材','中国','推力室内壁用铜合金，客户含蓝箭航天（自述业务量较小）','B',['r41','r42']);
  S('rkchamber','injector','铂力特','中国','金属 3D 打印设备与服务；报道称客户覆盖蓝箭、星河动力、东方空间、星际荣耀','B',['r43']);
  S('rkchamber','injector','新杉宇航（飞沃科技控股）','中国','喷注器、燃烧室等打印件','B',['r30','r43']);
  S('rkchamber','injector','飞而康','中国','发动机零件打印服务，称与国内头部商业火箭公司基本都有合作','B',['r43']);
  S('rkchamber','injector','华曙高科','中国','金属打印设备，飞而康等服务商在用','B',['r43']);
  S('rkchamber','injector','Velo3D','美国','激光粉末床设备，2024 年向 SpaceX 授予技术许可','A',['r11','r12']);
  S('rkchamber','liner','ArianeGroup 奥托布伦工厂','德国','Prometheus 燃烧室整体打印','A',['r6']);

  /* ---------- 阀门 ---------- */
  ST('rkvalve','50,000 只','Marotta CoRe 系列阀门累计交付（2025-02）','r16');
  ST('rkvalve','10 次飞行','该系列阀门的鉴定标准','r15');
  F('rkvalve','body','Rocket Lab 称 Archimedes 的阀门壳体为 3D 打印。','r3');
  F('rkvalve','actuator','Marotta 的 CoRe 系列是电磁阀，用在姿控、推进剂系统、着陆腿展开和级间分离等处，介质包括氦、甲烷、氮和氧。','r15');
  F('rkvalve','actuator','该系列按美国空军航天司令部 SMC-S-016 标准做过 10 次飞行的鉴定。','r15');
  F('rkvalve','actuator','Moog 为 Vulcan 提供上面级的低温阀门控制。','r22');
  F('rkvalve','seat','NTN 自述其轴承也用在 Vulcain 2.1 的低温阀门上。','r35');
  S('rkvalve','actuator','Marotta Controls','美国','电磁阀，供 SpaceX、Rocket Lab 等 10 多种运载器','A',['r15','r16']);
  S('rkvalve','actuator','Moog','美国','Vulcan 上面级低温阀门控制','A',['r22']);
  S('rkvalve','body','Rocket Lab','美国','Archimedes 阀门壳体自行打印','A',['r3']);

  /* ---------- 大事记 ---------- */
  T('2016-03','part','美国空军出资请 Barber-Nichols 等为 30 万磅级液氧甲烷发动机研制增材制造的涡轮泵。','r21');
  T('2019-05','engine','蓝箭 80 吨级液氧甲烷发动机 TQ-12 一周内完成四次试车。','r26');
  T('2020-02','engine','Blue Origin 亨茨维尔发动机工厂启用，投资超过 2 亿美元，生产 BE-4 和 BE-3U。','r31');
  T('2021-05','engine','ESA 向 ArianeGroup 追加 1.35 亿欧元合同，加快可复用发动机 Prometheus 的研制。','r6');
  T('2022-03','engine','Ursa Major 宣布 Hadley 发动机进入批产并交付客户。','r13');
  T('2022-08','engine','蓝箭 TQ-12A 通过二次起动试车。','r27');
  T('2022-10','engine','Blue Origin 向 ULA 交付 Vulcan 首飞用的 BE-4。','r2');
  T('2023-03','part','Terran 1 发射，9 台发动机的燃烧室用 NASA 的 GRCop-42 铜合金打印。','r8');
  T('2023-06','engine','Prometheus 在法国韦尔农完成 12 秒点火。','r5');
  T('2023-07','part','Marotta 向 SpaceX 交付第 30,000 只 CoRe 阀。','r15');
  T('2024-01','flight','Vulcan 首飞，一级用两台 BE-4，Moog 的新作动器负责摇摆。','r22');
  T('2024-04','engine','航天六院 130 吨级可重复使用液氧煤油发动机，同一台累计完成 15 次重复试验、30 次点火。','r23');
  T('2024-05','engine','Rocket Lab 造出首台 Archimedes，开始试车。','r3');
  T('2024-06','engine','Stoke Space 的全流量分级燃烧发动机首次热试车。','r4');
  T('2024-08','engine','SpaceX 公布 Raptor 3，首台在麦格雷戈试车。','r37');
  T('2024-09','part','Velo3D 向 SpaceX 授予金属打印技术许可，合计 800 万美元。','r11');
  T('2025-05','flight','星舰第九次飞行首次复用超重助推器，33 台 Raptor 里有 29 台是飞过的。','r38');
  T('2025-08','engine','九州云箭的龙云发动机配套长征十二号甲的消息公开。','r24');
  T('2025-11','flight','New Glenn 第二次任务，一级首次成功着陆。','r39');
  T('2025-12','flight','朱雀三号首飞入轨，一级回收试验失败。','r7');
  T('2025-12','engine','蓝箭航天科创板申请获受理，披露天鹊系列已生产超过 140 台。','r28');
  T('2026-03','engine','Ursa Major 的 Hadley H13 完成首批热试车，称可复用次数翻倍。','r14');
  T('2026-04','flight','Blue Origin 首次用飞过的助推器发射 New Glenn 并再次回收。','r40');
  T('2026-08','flight','朱雀三号一子级成功着陆于甘肃民勤的着陆场。','r41');

  TOPICS.rocket={id:'rocket',name:'可复用液体火箭发动机',en:'Reusable rocket engine',root:'rkeng',main:{},
    tl:{engine:'发动机',flight:'飞行与回收',part:'零部件与工艺'},tlTitle:'从第一次点火到飞第二次',tlSpan:'2016 年 3 月 – 2026 年 8 月',SRC,LEVELS,ORDER,TIMELINE};
})();
