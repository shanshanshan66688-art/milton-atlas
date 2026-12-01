(function(){
  const $=s=>document.querySelector(s);
  const stage=$('#stage'), canvas=$('#gl'), panel=$('#panel'), bom=$('#bom'), balloons=$('#balloons'), tip=$('#tip');
  /* 当前课题的数据。切课题时整体换掉。 */
  let T,SRC,LEVELS,ORDER,TIMELINE,SIDS,COMPANY;
  const LVTOPIC={}; Object.keys(TOPICS).forEach(k=>TOPICS[k].ORDER.forEach(lv=>{LVTOPIC[lv]=k;}));
  const STAT={}; Object.keys(TOPICS).forEach(k=>{const t=TOPICS[k],co={}; let n=0; t.ORDER.forEach(lv=>t.LEVELS[lv].parts.forEach(p=>{n++; p.sup.forEach(s=>{co[s[0]]=1;});}));
    STAT[k]={lv:t.ORDER.length,parts:n,src:Object.keys(t.SRC).length,co:Object.keys(co).length};});
  function useTopic(id){
    T=TOPICS[id]; SRC=T.SRC; LEVELS=T.LEVELS; ORDER=T.ORDER; TIMELINE=T.TIMELINE||[]; SIDS=Object.keys(SRC); COMPANY={};
    ORDER.forEach(lv=>LEVELS[lv].parts.forEach(p=>p.sup.forEach(s=>{(COMPANY[s[0]]=COMPANY[s[0]]||{region:s[1],hits:[]}).hits.push({lv,p,role:s[2],conf:s[3]});})));
    $('#btnSrc').textContent='来源 '+SIDS.length; $('#btnTl').hidden=!TIMELINE.length;
  }
  const sNum=id=>SIDS.indexOf(id)+1;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LV_TXT={A:'官方或拆解确认',B:'机构或券商报告',C:'二手线索，待核实'};


  /* ---------- three ---------- */
  let renderer;
  try{ renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true}); }catch(e){ stage.classList.add('nogl'); }
  const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(30,1,.1,600), root=new THREE.Group();
  scene.add(root);
  scene.add(new THREE.HemisphereLight(0xffffff,0x77828e,.78));
  const d1=new THREE.DirectionalLight(0xffffff,.85); d1.position.set(9,16,12); scene.add(d1);
  const d2=new THREE.DirectionalLight(0xffffff,.3); d2.position.set(-12,6,-9); scene.add(d2);
  let controls=null;
  if(renderer){ renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
    controls=new THREE.OrbitControls(cam,canvas); controls.enableDamping=true; controls.dampingFactor=.09; controls.rotateSpeed=.7; }
  const VIEW={rack:[.62,.3,.72],tray:[.5,.62,.62],pkg:[.5,.55,.68],sw:[.5,.62,.62],cdu:[.62,.3,.72],psu:[.5,.62,.62],cart:[.5,.55,.68],coldplate:[.5,.6,.65],interposer:[.5,.55,.68],bbu:[.5,.62,.62],manifold:[.62,.3,.72]};
  const st={home:false,lv:'rack',sel:null,hover:null,t:0,tt:0,parts:{},labels:true,alt:true};
  let edgeColor=new THREE.Color(0x1b2422), hlColor=new THREE.Color(0xc23b22);
  const edgeCache=new Map();
  const tmp=new THREE.Vector3();

  function readTheme(){
    const cs=getComputedStyle(document.documentElement);
    edgeColor.set(cs.getPropertyValue('--edge').trim()||'#1b2422'); hlColor.set(cs.getPropertyValue('--hl').trim()||'#c23b22');
    Object.values(st.parts).forEach(P=>{P.line.color.copy(edgeColor);});
    paint();
  }

  function clearRoot(){
    while(root.children.length)root.remove(root.children[0]);
    st.parts={}; balloons.innerHTML='';
  }

  function loadLevel(lv,keepSel){
    if(!T||LVTOPIC[lv]!==T.id){ useTopic(LVTOPIC[lv]); st.view=null; setTabs(); }
    if(st.home){ st.home=false; document.body.classList.remove('home'); resize(); }
    st.lv=lv; st.sel=keepSel||null; st.hover=null; clearRoot();
    const L=LEVELS[lv];
    const build=(window.GEMINI_MODELS&&window.GEMINI_MODELS[lv]&&(st.alt||!MODELS[lv]))?window.GEMINI_MODELS[lv]:MODELS[lv];
    let list=[]; try{ list=build(THREE)||[]; }catch(e){ console.error(e); list=MODELS[lv]?MODELS[lv](THREE):[]; }
    if(build!==MODELS[lv]&&lv==='tray') list.forEach(it=>{ it.ex=[it.ex[0],it.ex[1]*2.6,it.ex[2]]; });
    list.forEach(it=>{
      const P=st.parts[it.id]=st.parts[it.id]||{inst:[],mats:new Map(),line:new THREE.LineBasicMaterial({color:edgeColor,transparent:true,opacity:.55})};
      it.obj.userData.pid=it.id; it.base=it.obj.position.clone(); it.exv=new THREE.Vector3(it.ex[0],it.ex[1],it.ex[2]);
      it.obj.traverse(o=>{
        if(!o.isMesh)return;
        const key=o.material.uuid; if(!P.mats.has(key)){ const m=o.material.clone(); m.userData.op=m.opacity; m.userData.tr=m.transparent; P.mats.set(key,m); }
        o.material=P.mats.get(key);
        if(!o.isInstancedMesh&&o.userData.edge!==false){
          let eg=edgeCache.get(o.geometry.uuid); if(!eg){ eg=new THREE.EdgesGeometry(o.geometry,30); edgeCache.set(o.geometry.uuid,eg); }
          const ln=new THREE.LineSegments(eg,P.line); ln.raycast=()=>{}; o.add(ln);
        }
      });
      root.add(it.obj); P.inst.push(it);
    });
    /* 标号气泡：取每种部件居中的一个实例做锚点 */
    L.parts.forEach((p,i)=>{
      const P=st.parts[p.id]; if(!P)return;
      const a=P.inst[Math.floor(P.inst.length/2)], bx=new THREE.Box3().setFromObject(a.obj);
      P.anchor=a; P.off=bx.getCenter(new THREE.Vector3()).sub(a.obj.position); P.off.y+= (bx.max.y-bx.min.y)/2;
      const b=document.createElement('button'); b.className='balloon'; b.type='button'; b.textContent=i+1; b.title=p.name;
      b.setAttribute('aria-label','件号 '+(i+1)+' '+p.name); b.onclick=()=>select(p.id); balloons.appendChild(b); P.el=b;
    });
    st.t=reduce?.62:0; st.tt=.62; applyExplode(st.t); fit();
    $('#ex').value=Math.round(st.tt*100);
    const ab=$('#btnAlt'); ab.hidden=!(window.GEMINI_MODELS&&window.GEMINI_MODELS[lv]&&MODELS[lv]); ab.setAttribute('aria-pressed',!!st.alt);
    renderBom(); renderCrumbs(); renderPanel(); paint();
    try{ if(location.hash!=='#'+lv) history.replaceState(null,'','#'+lv); }catch(e){}
  }

  function applyExplode(t){
    Object.values(st.parts).forEach(P=>P.inst.forEach(it=>{
      it.obj.position.copy(it.base).addScaledVector(it.exv,t);
      const f=it.obj.userData.onExplode; if(typeof f==='function'){ try{f(t);}catch(e){} }
    }));
  }

  function fit(){
    const keep=st.t; applyExplode(.62);
    const bx=new THREE.Box3().setFromObject(root), c=bx.getCenter(new THREE.Vector3()), r=bx.getSize(new THREE.Vector3()).length()/2;
    applyExplode(keep);
    const v=LEVELS[st.lv].view||VIEW[st.lv]||[.55,.45,.7], dir=new THREE.Vector3(v[0],v[1],v[2]).normalize();
    const asp=Math.max(.5,cam.aspect), fov=cam.fov*Math.PI/180, dist=r/Math.sin(Math.min(fov,2*Math.atan(Math.tan(fov/2)*asp))/2)*1.02;
    cam.position.copy(c).addScaledVector(dir,dist); cam.near=dist/60; cam.far=dist*8; cam.updateProjectionMatrix();
    if(controls){ controls.target.copy(c); controls.minDistance=dist*.25; controls.maxDistance=dist*2.2; controls.update(); }
  }

  function paint(){
    Object.keys(st.parts).forEach(id=>{
      const P=st.parts[id], on=st.sel===id, dim=st.sel&&!on&&!LEVELS[st.lv].parts.find(p=>p.id===st.sel).virtual, hv=st.hover===id&&!on;
      P.mats.forEach(m=>{
        if(m.emissive&&!m.userData.em0){ m.userData.em0=m.emissive.clone(); m.userData.ei0=m.emissiveIntensity; }
        if(on||hv){ m.emissive.copy(hlColor); m.emissiveIntensity=on?.26:.14; } else if(m.userData.em0){ m.emissive.copy(m.userData.em0); m.emissiveIntensity=m.userData.ei0; }
        m.transparent=dim?true:m.userData.tr; m.opacity=dim?.16:m.userData.op; m.depthWrite=!dim;
      });
      P.line.opacity=dim?.1:(on?.9:.55);
      if(P.el){ P.el.classList.toggle('on',on); P.el.classList.toggle('dim',!!dim); }
    });
  }

  function select(id){
    st.sel=(st.sel===id)?null:id; paint(); renderBom(); renderPanel();
    if(st.sel && innerWidth<=900) panel.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});
    else panel.scrollTop=0;
  }

  /* 拾取 */
  const ray=new THREE.Raycaster(), ptr=new THREE.Vector2(); let down=null;
  function pick(e){
    const r=canvas.getBoundingClientRect(); ptr.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1));
    ray.setFromCamera(ptr,cam); const hits=ray.intersectObjects(root.children,true);
    for(const h of hits){ let o=h.object; while(o&&!o.userData.pid)o=o.parent; if(o){ const P=st.parts[o.userData.pid]; if(st.sel&&st.sel!==o.userData.pid&&P&&P.line.opacity<.2)continue; return o.userData.pid; } }
    return null;
  }
  canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];});
  canvas.addEventListener('pointerup',e=>{ if(!down)return; const moved=Math.hypot(e.clientX-down[0],e.clientY-down[1]); down=null;
    if(moved<6){ const id=pick(e); if(id)select(id); else if(st.sel)select(st.sel); } });
  canvas.addEventListener('pointermove',e=>{ if(e.pointerType==='touch')return; const id=down?null:pick(e);
    if(id!==st.hover){ st.hover=id; paint(); }
    canvas.style.cursor=id?'pointer':'grab';
    if(id){ const p=LEVELS[st.lv].parts.find(x=>x.id===id), r=stage.getBoundingClientRect(); tip.textContent=p?p.name:''; tip.hidden=false;
      tip.style.left=(e.clientX-r.left+14)+'px'; tip.style.top=(e.clientY-r.top+14)+'px'; } else tip.hidden=true; });
  canvas.addEventListener('pointerleave',()=>{ tip.hidden=true; if(st.hover){st.hover=null;paint();} });

  function resize(){ if(!renderer)return; const w=stage.clientWidth,h=stage.clientHeight; if(!w||!h)return;
    renderer.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); }
  new ResizeObserver(()=>{resize();}).observe(stage);

  function frame(){
    requestAnimationFrame(frame);
    if(Math.abs(st.tt-st.t)>.001){ st.t+=(st.tt-st.t)*(reduce?1:.12); applyExplode(st.t); }
    if(controls)controls.update();
    if(renderer)renderer.render(scene,cam);
    const w=stage.clientWidth,h=stage.clientHeight;
    Object.values(st.parts).forEach(P=>{ if(!P.el)return;
      tmp.copy(P.anchor.obj.position).add(P.off).project(cam);
      const vis=st.labels&&tmp.z<1&&Math.abs(tmp.x)<1.02&&Math.abs(tmp.y)<1.02;
      P.el.style.display=vis?'':'none';
      if(vis)P.el.style.transform='translate('+((tmp.x+1)/2*w-13).toFixed(1)+'px,'+((1-tmp.y)/2*h-30).toFixed(1)+'px)'; });
  }

  /* ---------- 界面 ---------- */
  function renderCrumbs(){
    const MAIN=T.main||{}; const path=[]; let c=st.lv;
    while(c){path.unshift(c); c=LEVELS[c].parent||Object.keys(MAIN).find(k=>MAIN[k]===c);}
    c=MAIN[st.lv]; while(c){path.push(c); c=MAIN[c];}
    $('#crumbs').innerHTML='<button type="button" data-home="1" class="tp"><b>'+T.name+'</b><i>← 总目录</i></button><span class="sep" aria-hidden="true">›</span>'+path.map((lv,i)=>(i?'<span class="sep" aria-hidden="true">›</span>':'')+
      '<button type="button" data-lv="'+lv+'"'+(lv===st.lv?' aria-current="true"':'')+'><b>'+LEVELS[lv].name+'</b><i>'+LEVELS[lv].en+'</i></button>').join('');
    $('#scale').textContent=LEVELS[st.lv].scale;
  }
  $('#crumbs').addEventListener('click',e=>{const b=e.target.closest('button'); if(!b)return; if(b.dataset.home)goHome(); else loadLevel(b.dataset.lv);});

  function renderBom(){
    bom.innerHTML='<h2>件号表 <span>'+LEVELS[st.lv].name+'</span></h2><ol>'+LEVELS[st.lv].parts.map((p,i)=>
      '<li><button type="button" data-id="'+p.id+'"'+(st.sel===p.id?' aria-pressed="true"':'')+'><span class="n">'+(i+1)+'</span><span class="nm">'+p.name+
      (p.drill?'<em>可继续拆</em>':'')+(p.virtual?'<em>工序</em>':'')+'</span><span class="q">'+p.qty.split(' · ')[0]+'</span></button></li>').join('')+'</ol>';
  }
  bom.addEventListener('click',e=>{const b=e.target.closest('button'); if(b)select(b.dataset.id);});

  const ref=ids=>[].concat(ids).map(id=>'<a class="ref" href="'+SRC[id].u+'" target="_blank" rel="noopener" title="'+SRC[id].p+'：'+SRC[id].t.replace(/"/g,'&quot;')+'">'+sNum(id)+'</a>').join('');
  const srcCard=id=>{const s=SRC[id]; return '<li class="src"><div class="sh"><span class="sn">'+sNum(id)+'</span><span class="kind k-'+s.k+'">'+s.k+'</span><span class="sp">'+s.p+' · '+s.d+'</span></div>'+
      '<a href="'+s.u+'" target="_blank" rel="noopener">'+s.t+'</a><p>'+s.sum+'</p></li>';};
  const foot='<div class="legend"><h3>可信度怎么读</h3><ul><li><span class="cf A">A</span>'+LV_TXT.A+'</li><li><span class="cf B">B</span>'+LV_TXT.B+'</li><li><span class="cf C">C</span>'+LV_TXT.C+'</li></ul>'+
      '<p>摘要由 AI 依据公开网页整理，数字以原文为准，点编号可看原文。模型为示意，未按真实尺寸。本页不构成投资建议。资料截至 2026 年 11 月 30 日。部分补查由 Gemini 4 完成，收录前已逐条回查原文。</p></div>';

  function renderPanel(){
    const L=LEVELS[st.lv], p=L.parts.find(x=>x.id===st.sel);
    if(st.view==='index'){ renderIndex(); return; }
    if(st.view==='sources'){ panel.innerHTML='<p class="eyebrow">全部来源</p><h2>'+SIDS.length+' 份公开资料</h2><p class="lead">官方文档、实物拆解、研究机构新闻稿、券商报告和媒体报道。自媒体与二手汇编单独标出，只作线索。</p><ul class="srcs">'+SIDS.map(srcCard).join('')+'</ul>'+foot; return; }
    if(st.view==='timeline'){ const TL=T.tl||{}; let y='',h='';
      TIMELINE.forEach(t=>{ const yy=t[0].slice(0,4); if(yy!==y){ h+=(y?'</ol>':'')+'<h3>'+yy+' 年</h3><ol class="tl">'; y=yy; }
        h+='<li><time>'+t[0]+'<span class="lv">'+(TL[t[1]]||'')+'</span></time>'+t[2]+ref(t[3])+'</li>'; });
      panel.innerHTML='<p class="eyebrow">大事记</p><h2>'+(T.tlTitle||'大事记')+'<small>'+(T.tlSpan||'')+'</small></h2><p class="lead">'+TIMELINE.length+' 件事，按时间排。只收官方公告、财报文件和具名机构的报道，每条都能点编号看原文。机构的预测照原样标成预测。</p>'+h+'</ol>'+foot; return; }
    if(st.view&&st.view.co){ renderCompany(st.view.co); return; }
    if(!p){
      panel.innerHTML='<p class="eyebrow">'+T.name+' · '+(LEVELS[st.lv].parent?'从'+LEVELS[LEVELS[st.lv].parent].name+'拆出':'第 '+(ORDER.indexOf(st.lv)+1)+' 层')+' · 共 '+ORDER.length+' 个可拆视图</p><h2>'+L.name+'<small>'+L.en+'</small></h2><p class="lead">'+L.intro+'</p>'+
        '<dl class="stats">'+L.stats.map(s=>'<div><dt>'+s[1]+ref(s[2])+'</dt><dd>'+s[0]+'</dd></div>').join('')+'</dl>'+
        '<h3>怎么用</h3><ul class="how"><li>拖动旋转，滚轮或双指缩放。</li><li>点模型上的部件或圆形件号，右侧给出它的产业链、供应商和公开研报。</li><li>底部滑杆控制拆开的程度。</li><li>标有“可继续拆”的部件可以进入下一层。</li></ul>'+
        '<h3>这一层的部件</h3><ol class="plist">'+L.parts.map((x,i)=>'<li><button type="button" data-id="'+x.id+'"><span class="n">'+(i+1)+'</span><span><b>'+x.name+'</b><i>'+x.blurb+'</i></span></button></li>').join('')+'</ol>'+foot;
      return;
    }
    const i=L.parts.indexOf(p);
    panel.innerHTML='<p class="eyebrow">件号 '+(i+1)+' · '+L.name+'层</p><h2>'+p.name+'<small>'+p.en+' · '+p.qty+'</small></h2><p class="lead">'+p.blurb+'</p>'+
      (p.drill?'<button type="button" class="drill" data-drill="'+p.drill+'">拆开这一层，进入'+LEVELS[p.drill].name+' <span aria-hidden="true">→</span></button>':'')+
      '<h3>已核对的事实</h3>'+(p.facts.length?'<ul class="facts">'+p.facts.map(f=>'<li>'+f[0]+ref(f[1])+'</li>').join('')+'</ul>':'<p class="none">这一项本轮没有找到能逐条核实的公开事实。</p>')+
      '<h3>产业链位置</h3><div class="chain">'+p.chain.map(c=>'<div><b>'+c[0]+'</b><span>'+c[1]+'</span></div>').join('')+'</div>'+
      '<h3>供应商</h3>'+(p.sup.length?'<div class="tblwrap"><table class="sup"><thead><tr><th>公司</th><th>角色</th><th>可信度</th></tr></thead><tbody>'+
        p.sup.map(s=>'<tr><td><button type="button" class="co" data-co="'+s[0]+'">'+s[0]+'</button><i>'+s[1]+'</i></td><td>'+s[2]+ref(s[4])+'</td><td><span class="cf '+s[3]+'" title="'+LV_TXT[s[3]]+'">'+s[3]+'</span></td></tr>').join('')+
        '</tbody></table></div>':'<p class="none">本轮检索没有找到带可靠出处的供应商，暂不列名。</p>')+
      '<h3>本站判断</h3><p class="take">'+p.take+'</p>'+
      (p.rep.length?'<h3>公开研报与来源</h3><ul class="srcs">'+p.rep.map(srcCard).join('')+'</ul>':'')+foot;
  }
  function renderCompany(name){
    const c=COMPANY[name];
    panel.innerHTML='<button type="button" class="back" data-back="1">← 返回</button><p class="eyebrow">公司 · '+c.region+'</p><h2>'+name+'</h2><p class="lead">在“'+T.name+'”的拆解里，这家公司出现在 '+c.hits.length+' 个部件上。</p>'+
      '<ol class="plist">'+c.hits.map(h=>'<li><button type="button" data-go="'+h.lv+'|'+h.p.id+'"><span class="cf '+h.conf+'">'+h.conf+'</span><span><b>'+LEVELS[h.lv].name+' · '+h.p.name+'</b><i>'+h.role+'</i></span></button></li>').join('')+'</ol>'+foot;
  }
  function renderIndex(){
    const names=Object.keys(COMPANY).sort((a,b)=>COMPANY[b].hits.length-COMPANY[a].hits.length||a.localeCompare(b,'zh'));
    panel.innerHTML='<p class="eyebrow">公司索引</p><h2>'+names.length+' 家公司</h2><p class="lead">按出现的部件数排序。点公司看它在哪几层、哪些部件上出现。</p>'+
      '<label class="find" for="q">筛选<input id="q" type="search" placeholder="公司名或地区" autocomplete="off"></label>'+
      '<ul class="cos">'+names.map(n=>'<li data-k="'+(n+' '+COMPANY[n].region).toLowerCase()+'"><button type="button" class="co" data-co="'+n+'">'+n+'</button><i>'+COMPANY[n].region+'</i><span>'+COMPANY[n].hits.length+'</span></li>').join('')+'</ul>'+foot;
    $('#q').addEventListener('input',e=>{const v=e.target.value.trim().toLowerCase(); panel.querySelectorAll('.cos li').forEach(li=>{li.hidden=v&&li.dataset.k.indexOf(v)<0;});});
  }
  panel.addEventListener('click',e=>{
    const b=e.target.closest('button'); if(!b)return;
    if(b.dataset.id){ select(b.dataset.id); }
    else if(b.dataset.drill){ loadLevel(b.dataset.drill); }
    else if(b.dataset.co){ st.prev=st.view; st.view={co:b.dataset.co}; renderPanel(); panel.scrollTop=0; }
    else if(b.dataset.back){ st.view=st.prev&&!st.prev.co?st.prev:null; st.prev=null; setTabs(); renderPanel(); }
    else if(b.dataset.go){ const g=b.dataset.go.split('|'); st.view=null; setTabs(); if(g[0]!==st.lv)loadLevel(g[0],g[1]); else { st.sel=g[1]; paint(); renderBom(); renderPanel(); } panel.scrollTop=0; }
  });
  function setTabs(){ $('#btnIndex').setAttribute('aria-pressed',st.view==='index'); $('#btnTl').setAttribute('aria-pressed',st.view==='timeline'); $('#btnSrc').setAttribute('aria-pressed',st.view==='sources'); }
  $('#btnIndex').onclick=()=>{ st.view=st.view==='index'?null:'index'; setTabs(); renderPanel(); panel.scrollTop=0; if(innerWidth<=900)panel.scrollIntoView(); };
  $('#btnSrc').onclick=()=>{ st.view=st.view==='sources'?null:'sources'; setTabs(); renderPanel(); panel.scrollTop=0; if(innerWidth<=900)panel.scrollIntoView(); };
  $('#btnTl').onclick=()=>{ st.view=st.view==='timeline'?null:'timeline'; setTabs(); renderPanel(); panel.scrollTop=0; if(innerWidth<=900)panel.scrollIntoView(); };
  $('#ex').addEventListener('input',e=>{st.tt=e.target.value/100;});
  $('#btnFit').onclick=()=>fit();
  $('#btnAlt').onclick=()=>{ st.alt=!st.alt; loadLevel(st.lv,st.sel); };
  $('#btnLab').onclick=e=>{ st.labels=!st.labels; e.currentTarget.setAttribute('aria-pressed',st.labels); };
  addEventListener('hashchange',()=>{const h=location.hash.slice(1); if(LVTOPIC[h]){ if(h!==st.lv||st.home)loadLevel(h); } else if(!st.home)goHome();});
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change',readTheme);
  new MutationObserver(readTheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});

  resize(); readTheme();
  /* ---------- 总目录 ---------- */
  const ST_TXT={live:'已上线',building:'敬请期待',planned:'敬请期待'};
  function renderHome(){
    const all=[].concat.apply([],CATS.map(c=>c.topics)), live=all.filter(t=>t.status==='live'&&TOPICS[t.id]);
    const tot=live.reduce((a,t)=>{const s=STAT[t.id]; a.lv+=s.lv; a.parts+=s.parts; a.src+=s.src; return a;},{lv:0,parts:0,src:0});
    const row=t=>{ const ok=t.status==='live'&&TOPICS[t.id], s=ok?STAT[t.id]:null;
      const inner='<span class="tn"><b>'+t.name+'</b><i>'+t.en+'</i></span><span class="chip s-'+t.status+'">'+ST_TXT[t.status]+'</span>'+
        '<span class="path">'+t.path.join(' <u aria-hidden="true">›</u> ')+'</span>'+
        (s?'<span class="nums">'+s.lv+' 个可拆视图 · '+s.parts+' 个部件 · '+s.co+' 家公司 · '+s.src+' 份来源</span>':'');
      return '<li>'+(ok?'<button type="button" class="trow live" data-topic="'+t.id+'">'+inner+'<span class="go" aria-hidden="true">进入 →</span></button>':'<div class="trow">'+inner+'</div>')+'</li>'; };
    $('#home').innerHTML='<div class="hw">'+
      '<header class="mast"><p class="eyebrow">MILTON LENS · 弥尔顿札记</p><h1>拆解图鉴</h1>'+
      '<p class="lead">把一件热门的工业品摆上台面，一层一层拆开。每拆出一个部件，就写清楚它是什么、谁在做、凭什么这么说。所有课题照同一张表来做，所以能横着比。</p>'+
      '<dl class="hstats"><div><dd>'+CATS.length+'</dd><dt>个分类</dt></div><div><dd>'+all.length+'</dd><dt>个课题在册</dt></div><div><dd>'+live.length+'</dd><dt>个已上线</dt></div><div><dd>'+tot.parts+'</dd><dt>个部件已拆</dt></div><div><dd>'+tot.src+'</dd><dt>份来源已核对</dt></div></dl></header>'+
      '<section><h2 class="sec"><span>壹</span>分类</h2>'+CATS.map((c,i)=>'<section class="cat"><div class="ch"><p class="eyebrow">'+String(i+1).padStart(2,'0')+' · '+c.en+'</p><h3>'+c.name+'</h3><p>'+c.note+'</p></div><ul class="tlist">'+c.topics.map(row).join('')+'</ul></section>').join('')+'</section>'+
      '<section><h2 class="sec"><span>贰</span>范式</h2><p class="lead">每个课题都按下面这套做法来。先定拆到哪一层，再定每个部件写哪几栏，最后是什么能收、什么不收。</p>'+
      '<div class="pg"><div><h3>拆四层</h3><ol class="steps">'+PARADIGM.layers.map((x,i)=>'<li><b>'+x[0]+'</b><i>'+x[1]+'</i></li>').join('')+'</ol></div>'+
      '<div><h3>每个部件六栏</h3><ol class="steps">'+PARADIGM.fields.map(x=>'<li><b>'+x[0]+'</b><i>'+x[1]+'</i></li>').join('')+'</ol></div>'+
      '<div><h3>每个课题三张表</h3><ol class="steps">'+PARADIGM.tables.map(x=>'<li><b>'+x[0]+'</b><i>'+x[1]+'</i></li>').join('')+'</ol>'+
      '<h3>可信度三档</h3><ul class="grades"><li><span class="cf A">A</span>'+LV_TXT.A+'</li><li><span class="cf B">B</span>'+LV_TXT.B+'</li><li><span class="cf C">C</span>'+LV_TXT.C+'</li></ul></div>'+
      '<div><h3>收录规矩</h3><ol class="rules">'+PARADIGM.rules.map(x=>'<li>'+x+'</li>').join('')+'</ol></div></div></section>'+
      '<p class="hfoot">模型为示意，未按真实尺寸，也不对应任何一家的具体产品外观。摘要由 AI 依据公开网页整理，数字以原文为准。本站不构成投资建议。资料截至 2026 年 11 月 30 日。</p></div>';
  }
  function goHome(){ st.home=true; st.view=null; setTabs(); document.body.classList.add('home'); renderHome(); $('#home').scrollTop=0; scrollTo(0,0);
    try{ if(location.hash&&location.hash!=='#home') history.replaceState(null,'','#home'); }catch(e){} }
  $('#home').addEventListener('click',e=>{const b=e.target.closest('button[data-topic]'); if(b)loadLevel(TOPICS[b.dataset.topic].root);});
  $('#brand').onclick=()=>goHome();

  const h0=location.hash.slice(1); useTopic('blackwell');
  if(LVTOPIC[h0]) loadLevel(h0); else goHome();
  frame();
  window.__atlas={st,loadLevel,select,goHome};
})();
