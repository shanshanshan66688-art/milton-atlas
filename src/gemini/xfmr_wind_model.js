window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.xfmr_wind = function (THREE) {
  var parts = [];
  var PI = Math.PI;

  // ---------------------------------------------------------------------------
  // Materials (shared palette for the transformer topic)
  // ---------------------------------------------------------------------------
  function std(c, m, r) { return new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r }); }
  var mat = {
    core: std(0x5b636c, 0.78, 0.34),
    coreLt: std(0x6c7580, 0.76, 0.30),
    steel: std(0x9aa3ad, 0.70, 0.34),
    steelDk: std(0x4c545d, 0.80, 0.38),
    steelLt: std(0x9aa3ad, 0.86, 0.22),
    cu: std(0xbf7838, 0.45, 0.40),
    cuDk: std(0xa0612b, 0.55, 0.42),
    cuLt: std(0xc98648, 0.55, 0.34),
    paper: std(0xc9a66b, 0.05, 0.72),
    paperDk: std(0xb8925a, 0.05, 0.76),
    paperLt: std(0xd8bb85, 0.04, 0.70),
    wood: std(0x6b4630, 0.08, 0.72),
    woodLt: std(0x7c5038, 0.08, 0.70),
    glass: std(0x6f7a80, 0.30, 0.25),
    red: std(0xc8102e, 0.30, 0.40)
  };

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------
  // Keep shape angles 0..1.5PI; shape angle t maps to world (r cos t, y, -r sin t),
  // so the missing quarter is the (+x,+z) quadrant facing the camera.
  var A0 = 0, A1 = 1.5 * PI;
  var gcache = {};
  function sectorGeo(ri, ro, h, a0, a1, segs) {
    var key = [ri, ro, h, a0, a1, segs].join('_');
    if (gcache[key]) return gcache[key];
    var s = new THREE.Shape();
    s.moveTo(ro * Math.cos(a0), ro * Math.sin(a0));
    s.absarc(0, 0, ro, a0, a1, false);
    s.lineTo(ri * Math.cos(a1), ri * Math.sin(a1));
    s.absarc(0, 0, ri, a1, a0, true);
    s.closePath();
    var g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: segs || 22 });
    g.rotateX(-PI / 2);
    g.translate(0, -h / 2, 0);
    gcache[key] = g;
    return g;
  }
  function sector(parent, ri, ro, h, y, m, segs, a0, a1) {
    var mesh = new THREE.Mesh(sectorGeo(ri, ro, h, a0 === undefined ? A0 : a0, a1 === undefined ? A1 : a1, segs), m);
    mesh.position.y = y;
    parent.add(mesh);
    return mesh;
  }
  function box(parent, w, h, d, m, x, y, z, ry) {
    var b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    b.position.set(x, y, z);
    if (ry) b.rotation.y = ry;
    parent.add(b);
    return b;
  }
  function cyl(parent, rt, rb, h, segs, m, x, y, z) {
    var c = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), m);
    c.position.set(x || 0, y || 0, z || 0);
    parent.add(c);
    return c;
  }
  // radial box at shape angle t, radius r (box local x = radial)
  function radialBox(parent, t, r, lenR, h, wT, y, m) {
    return box(parent, lenR, h, wT, m, r * Math.cos(t), y, -r * Math.sin(t), t);
  }
  function addPart(id, obj, ex) { parts.push({ id: id, obj: obj, ex: ex }); }
  function v(R, k, up) { return [R[0] * k, up || 0, R[2] * k]; }

  // screen-right direction for the default view (camera toward +x,+z)
  var R = [0.82, 0, -0.57];

  // Radial build-up (inside -> out)
  var rCore = 0.30;
  var pA = [0.330, 0.350];
  var LV = [0.380, 0.580];
  var pB = [0.615, 0.640];
  var HV = [0.675, 0.975];
  var pC = [1.005, 1.030];
  var RG = [1.060, 1.140];
  var H = 2.10;          // coil height
  var HP = 2.30;         // paper tube height
  var yRing = 1.20;      // clamping ring center

  // ---------------------------------------------------------------------------
  // clamping: core leg (merged here) + upper / lower laminated pressure rings
  // ---------------------------------------------------------------------------
  var exLV = v(R, -1.3, -0.1);
  var exHV = v(R, 0.3, 0);
  var exRG = v(R, 1.95, -0.1);
  var core = new THREE.Group();
  cyl(core, rCore, rCore, 2.9, 36, mat.core, 0, 0, 0);
  for (var ci = 0; ci < 5; ci++) cyl(core, rCore + 0.004, rCore + 0.004, 0.012, 36, mat.coreLt, 0, -1.2 + ci * 0.6, 0);
  addPart('clamping', core, exLV);

  function pressRing(sign) {
    var g = new THREE.Group();
    var lam = [mat.wood, mat.woodLt, mat.wood, mat.woodLt];
    for (var i = 0; i < 4; i++) sector(g, 0.31, 1.20, 0.026, -0.039 + i * 0.026, lam[i], 26);
    // steel tie lugs on the rim
    for (var k = 0; k < 6; k++) {
      var t = 0.1 * PI + k * 0.26 * PI;
      radialBox(g, t, 1.22, 0.08, 0.14, 0.1, 0, mat.steelDk);
      var bolt = cyl(g, 0.016, 0.016, 0.22, 10, mat.steelLt, 1.24 * Math.cos(t), 0.0, -1.24 * Math.sin(t));
      bolt.position.y = 0.02 * sign;
    }
    g.position.y = yRing * sign;
    return g;
  }
  addPart('clamping', pressRing(1), [exHV[0], 0.85, exHV[2]]);
  addPart('clamping', pressRing(-1), [exHV[0], -0.70, exHV[2]]);

  // ---------------------------------------------------------------------------
  // lv: inner helical / layer winding, many thin turns
  // ---------------------------------------------------------------------------
  var lv = new THREE.Group();
  var nLV = 28, pitchLV = H / nLV, gapLV = 0.012;
  for (var i = 0; i < nLV; i++) {
    var y = -H / 2 + pitchLV * (i + 0.5);
    // two radial layers per turn so the cut shows the conductor grid
    var mid = (LV[0] + LV[1]) / 2;
    sector(lv, LV[0], mid - 0.004, pitchLV - gapLV, y, i % 2 ? mat.cu : mat.cuDk, 22);
    sector(lv, mid + 0.004, LV[1], pitchLV - gapLV, y, i % 2 ? mat.cuDk : mat.cu, 22);
  }
  // inter-layer paper strip visible in the gap
  sector(lv, mid - 0.004, mid + 0.004, H, 0, mat.paperLt, 22);
  addPart('lv', lv, exLV);

  // ---------------------------------------------------------------------------
  // hv: disc winding, discs stacked with radial spacer blocks in between
  // ---------------------------------------------------------------------------
  var hv = new THREE.Group();
  var nHV = 20, pitchHV = H / nHV, gapHV = 0.026;
  for (i = 0; i < nHV; i++) {
    y = -H / 2 + pitchHV * (i + 0.5);
    var dm = i % 2 ? mat.cu : mat.cuLt;
    // each disc split into 3 radial bands to suggest turns
    var w3 = (HV[1] - HV[0]) / 3;
    for (var b = 0; b < 3; b++) {
      sector(hv, HV[0] + w3 * b + 0.002, HV[0] + w3 * (b + 1) - 0.002, pitchHV - gapHV, y, b === 1 ? mat.cuDk : dm, 22);
    }
    // disc-to-disc crossover on the cut face
    if (i < nHV - 1) {
      var cr = i % 2 ? HV[0] + 0.01 : HV[1] - 0.01;
      box(hv, 0.02, pitchHV, 0.03, mat.cuDk, cr, y + pitchHV / 2, -0.03);
    }
  }
  addPart('hv', hv, exHV);

  // ---------------------------------------------------------------------------
  // reg: thin outer tapping winding with tap leads
  // ---------------------------------------------------------------------------
  var reg = new THREE.Group();
  var HR = 1.70, nRG = 12, pitchRG = HR / nRG;
  for (i = 0; i < nRG; i++) {
    y = -HR / 2 + pitchRG * (i + 0.5);
    sector(reg, RG[0], RG[1], pitchRG - 0.02, y, i % 2 ? mat.cu : mat.cuDk, 24);
  }
  var tT = 1.38 * PI;
  for (i = 0; i < 5; i++) {
    var ty = -0.64 + i * 0.32;
    radialBox(reg, tT, RG[1] + 0.12, 0.26, 0.035, 0.06, ty, mat.cu);
    radialBox(reg, tT, RG[1] + 0.07, 0.12, 0.06, 0.085, ty, mat.paper);
    var lug = cyl(reg, 0.028, 0.028, 0.05, 12, mat.cuLt, (RG[1] + 0.25) * Math.cos(tT), ty, -(RG[1] + 0.25) * Math.sin(tT));
  }
  addPart('reg', reg, exRG);

  // ---------------------------------------------------------------------------
  // paper: pressboard barrier cylinders between windings
  // ---------------------------------------------------------------------------
  var pa = new THREE.Group(); sector(pa, pA[0], pA[1], HP, 0, mat.paper, 22);
  addPart('paper', pa, [exLV[0], 0.35, exLV[2]]);
  var pb = new THREE.Group(); sector(pb, pB[0], pB[1], HP, 0, mat.paper, 24);
  // folded collar flanges at the ends
  sector(pb, pB[0], pB[1] + 0.03, 0.02, HP / 2 - 0.01, mat.paperDk, 24);
  sector(pb, pB[0], pB[1] + 0.03, 0.02, -HP / 2 + 0.01, mat.paperDk, 24);
  addPart('paper', pb, [exLV[0], 0.55, exLV[2]]);
  var pc = new THREE.Group(); sector(pc, pC[0], pC[1], HP, 0, mat.paper, 26);
  sector(pc, pC[0] - 0.03, pC[1], 0.02, HP / 2 - 0.01, mat.paperDk, 26);
  sector(pc, pC[0] - 0.03, pC[1], 0.02, -HP / 2 + 0.01, mat.paperDk, 26);
  addPart('paper', pc, [exHV[0], 0.5, exHV[2]]);

  // ---------------------------------------------------------------------------
  // spacer: axial sticks in each oil duct, radial blocks between HV discs,
  //         end blocks between coils and pressure rings
  // ---------------------------------------------------------------------------
  function sticks(r0, r1, h, n, ex) {
    var g = new THREE.Group();
    for (var k = 0; k < n; k++) {
      var t = A0 + (A1 - A0) * (k + 0.5) / n;
      radialBox(g, t, (r0 + r1) / 2, r1 - r0, h, 0.035, 0, k % 2 ? mat.paperDk : mat.wood);
    }
    addPart('spacer', g, ex);
  }
  sticks(pA[1], LV[0], H + 0.05, 9, [exLV[0], 0.7, exLV[2]]);
  sticks(LV[1], pB[0], H + 0.05, 11, [exLV[0], 0.7, exLV[2]]);
  sticks(pB[1], HV[0], H + 0.05, 12, [exHV[0], 0.7, exHV[2]]);
  sticks(HV[1], pC[0], H + 0.05, 14, [exHV[0], 0.7, exHV[2]]);
  sticks(pC[1], RG[0], HR + 0.05, 15, [exRG[0], 0.55, exRG[2]]);

  var blk = new THREE.Group();
  for (i = 0; i < nHV - 1; i++) {
    y = -H / 2 + pitchHV * (i + 1);
    for (var k2 = 0; k2 < 8; k2++) {
      var tb = A0 + (A1 - A0) * (k2 + 0.5) / 8;
      radialBox(blk, tb, (HV[0] + HV[1]) / 2, HV[1] - HV[0] + 0.02, gapHV - 0.002, 0.05, y, mat.paperDk);
    }
  }
  addPart('spacer', blk, exHV);

  function endBlocks(sign, ex) {
    var g = new THREE.Group();
    var hgt = yRing - 0.05 - H / 2;
    for (var k = 0; k < 10; k++) {
      var t = A0 + (A1 - A0) * (k + 0.5) / 10;
      radialBox(g, t, 0.77, 0.80, hgt, 0.07, sign * (H / 2 + hgt / 2), k % 2 ? mat.wood : mat.paperDk);
    }
    addPart('spacer', g, ex);
  }
  endBlocks(1, [exHV[0], 0.42, exHV[2]]);
  endBlocks(-1, [exHV[0], -0.36, exHV[2]]);

  // ---------------------------------------------------------------------------
  // lead: insulated copper leads out of the coil ends
  // ---------------------------------------------------------------------------
  function lead(pts, rCu, ex) {
    var g = new THREE.Group();
    var vp = pts.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); });
    var curve = new THREE.CatmullRomCurve3(vp, false, 'catmullrom', 0.3);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 36, rCu, 8, false), mat.cu));
    // paper wrap over the middle section (copper visible at both ends)
    var sub = [];
    for (var s = 0; s <= 12; s++) sub.push(curve.getPoint(0.12 + 0.76 * s / 12));
    var wrap = new THREE.CatmullRomCurve3(sub);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(wrap, 30, rCu * 1.8, 10, false), mat.paper));
    var end = vp[vp.length - 1];
    box(g, 0.1, 0.03, 0.07, mat.cuLt, end.x, end.y, end.z);
    addPart('lead', g, ex);
  }
  function polar(t, r, y) { return [r * Math.cos(t), y, -r * Math.sin(t)]; }
  // LV leads: from LV top, up through the ring
  lead([polar(0.08 * PI, 0.48, 1.0), polar(0.08 * PI, 0.48, 1.45), polar(0.12 * PI, 0.75, 1.62), polar(0.14 * PI, 1.15, 1.66)], 0.03, [exLV[0], 0.95, exLV[2]]);
  lead([polar(1.42 * PI, 0.48, 1.0), polar(1.42 * PI, 0.48, 1.45), polar(1.40 * PI, 0.78, 1.6), polar(1.38 * PI, 1.15, 1.64)], 0.03, [exLV[0], 0.95, exLV[2]]);
  // HV line lead from top disc
  lead([polar(0.6 * PI, 0.83, 1.0), polar(0.6 * PI, 0.83, 1.5), polar(0.62 * PI, 0.9, 1.75), polar(0.66 * PI, 1.0, 1.9)], 0.024, [exHV[0], 1.0, exHV[2]]);
  // HV neutral / bottom lead
  lead([polar(1.1 * PI, 0.83, -1.0), polar(1.1 * PI, 0.83, -1.42), polar(1.12 * PI, 1.05, -1.5), polar(1.14 * PI, 1.35, -1.52)], 0.024, [exHV[0], -0.55, exHV[2]]);

  // ---------------------------------------------------------------------------
  // ctc: magnified continuously transposed conductor sample
  // ---------------------------------------------------------------------------
  var ctc = new THREE.Group();
  var rows = 7, nStr = rows * 2, segN = 14, L = 1.30;
  var sw = 0.075, sh = 0.028, segL = L / segN;
  function slot(p) { // perimeter position -> [col,row]
    return p < rows ? [0, p] : [1, rows - 1 - (p - rows)];
  }
  var strandGeo = new THREE.BoxGeometry(segL * 0.97, sh * 0.86, sw * 0.92);
  var cuMats = [mat.cu, mat.cuDk, mat.cuLt];
  for (var sIdx = 0; sIdx < nStr; sIdx++) {
    for (var sg = 0; sg < segN; sg++) {
      var cr2 = slot((sIdx + sg) % nStr);
      var m = new THREE.Mesh(strandGeo, cuMats[sIdx % 3]);
      m.position.set(-L / 2 + segL * (sg + 0.5), -rows * sh / 2 + sh * (cr2[1] + 0.5), (cr2[0] - 0.5) * (sw + 0.012));
      ctc.add(m);
    }
  }
  // center paper separator
  box(ctc, L, rows * sh, 0.008, mat.paperLt, 0, 0, 0);
  // paper wrap over the left part (open on the right to show strands)
  var wl = L * 0.45, ww = 2 * sw + 0.05, wh = rows * sh + 0.04, tk = 0.016;
  var wx = -L / 2 + wl / 2;
  box(ctc, wl, tk, ww, mat.paper, wx, wh / 2, 0);
  box(ctc, wl, tk, ww, mat.paper, wx, -wh / 2, 0);
  box(ctc, wl, wh, tk, mat.paper, wx, 0, ww / 2);
  box(ctc, wl, wh, tk, mat.paper, wx, 0, -ww / 2);
  // wrap tape bands
  for (i = 0; i < 6; i++) box(ctc, 0.025, wh + 0.012, ww + 0.012, mat.paperDk, -L / 2 + 0.05 + i * 0.1, 0, 0);
  ctc.rotation.y = 0.61;
  ctc.position.set(0.95, -1.38, 1.15);
  addPart('ctc', ctc, [0.25, -0.25, 0.35]);

  // ---------------------------------------------------------------------------
  // dry: simplified vapour-phase vacuum drying tank (horizontal, with door)
  // ---------------------------------------------------------------------------
  var dry = new THREE.Group();
  var TR = 0.36, TL = 1.0;
  var shell = cyl(dry, TR, TR, TL, 36, mat.steel, 0, 0, 0); shell.rotation.z = PI / 2;
  for (i = 0; i < 4; i++) { var rib = cyl(dry, TR + 0.015, TR + 0.015, 0.03, 36, mat.steelDk, -0.4 + i * 0.27, 0, 0); rib.rotation.z = PI / 2; }
  var dish = new THREE.Mesh(new THREE.SphereGeometry(TR, 28, 8, 0, 2 * PI, 0, PI / 2), mat.steel);
  dish.scale.set(1, 0.35, 1); dish.rotation.z = PI / 2; dish.position.x = -TL / 2; dry.add(dish);
  // door with flange, locking ring and handwheel
  var fl = cyl(dry, TR + 0.04, TR + 0.04, 0.05, 36, mat.steelDk, TL / 2 + 0.02, 0, 0); fl.rotation.z = PI / 2;
  var door = cyl(dry, TR + 0.02, TR + 0.02, 0.06, 36, mat.steelLt, TL / 2 + 0.075, 0, 0); door.rotation.z = PI / 2;
  var wheel = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.014, 8, 24), mat.steelDk);
  wheel.rotation.y = PI / 2; wheel.position.x = TL / 2 + 0.14; dry.add(wheel);
  for (i = 0; i < 3; i++) box(dry, 0.012, 0.24, 0.02, mat.steelDk, TL / 2 + 0.14, 0, 0).rotation.x = i * PI / 3;
  box(dry, 0.06, 0.1, 0.08, mat.steelDk, TL / 2 + 0.06, 0, TR + 0.02); // hinge
  // saddles
  box(dry, 0.12, 0.3, 0.6, mat.steelDk, -0.3, -TR - 0.06, 0);
  box(dry, 0.12, 0.3, 0.6, mat.steelDk, 0.3, -TR - 0.06, 0);
  box(dry, 1.0, 0.04, 0.66, mat.core, 0, -TR - 0.22, 0);
  // vacuum / vapour pipe on top
  cyl(dry, 0.05, 0.05, 0.26, 14, mat.steelLt, -0.2, TR + 0.1, 0);
  cyl(dry, 0.08, 0.08, 0.03, 16, mat.steelDk, -0.2, TR + 0.23, 0);
  var pipe = cyl(dry, 0.04, 0.04, 0.4, 12, mat.steelLt, -0.4, TR + 0.23, 0); pipe.rotation.z = PI / 2;
  // control box with gauge + status lamp (the single vermilion accent)
  box(dry, 0.2, 0.22, 0.08, mat.steelDk, 0.18, TR + 0.12, 0.18);
  var gauge = cyl(dry, 0.045, 0.045, 0.02, 18, mat.glass, 0.13, TR + 0.15, 0.23); gauge.rotation.x = PI / 2;
  var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 10), mat.red);
  lamp.position.set(0.23, TR + 0.15, 0.225); dry.add(lamp);
  dry.rotation.y = 0.61;
  dry.position.set(-1.62, -0.75, 1.0);
  addPart('dry', dry, [-0.75, -0.2, 1.0]);

  return parts;
};
