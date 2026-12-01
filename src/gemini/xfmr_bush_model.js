window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.xfmr_bush = function (THREE) {
  var parts = [];
  var DS = THREE.DoubleSide;

  // ---------------------------------------------------------------------
  // Materials (shared palette with the other transformer models)
  // ---------------------------------------------------------------------
  function M(c, m, r) {
    return new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r, side: DS });
  }
  var mat = {
    steel: M(0x6c7580, 0.78, 0.32),
    cabinet: M(0x8f98a2, 0.70, 0.40),
    steelDark: M(0x4c545d, 0.80, 0.38),
    steelLight: M(0x9aa3ad, 0.86, 0.22),
    bolt: M(0xb2bac2, 0.88, 0.20),
    copper: M(0xb87333, 0.86, 0.26),
    copperDark: M(0x9c5328, 0.84, 0.32),
    paper: M(0xc9a66b, 0.05, 0.78),
    paperCut: M(0xd8b97f, 0.04, 0.80),
    foil: M(0xc3c9cf, 0.82, 0.26),
    porcelain: M(0x8a5a44, 0.10, 0.34),
    porcelainCut: M(0xa77a60, 0.06, 0.55),
    epoxy: M(0x9e7442, 0.10, 0.60),
    epoxyCut: M(0xb38953, 0.08, 0.66),
    ceramic: M(0xd2cbc0, 0.08, 0.30),
    window: M(0x2c3136, 0.60, 0.30),
    ctCase: M(0x87909a, 0.72, 0.36),
    vermilion: M(0xc8102e, 0.28, 0.42)
  };

  var PHI0 = Math.PI / 2, PHIL = Math.PI * 1.5, SEG = 36; // quarter removed facing +x/+z

  function mesh(g, m, x, y, z, rx, ry, rz) {
    var o = new THREE.Mesh(g, m);
    o.position.set(x || 0, y || 0, z || 0);
    o.rotation.set(rx || 0, ry || 0, rz || 0);
    return o;
  }
  function cyl(rt, rb, h, seg, m, x, y, z, rx, ry, rz) {
    return mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 16), m, x, y, z, rx, ry, rz);
  }
  function box(w, h, d, m, x, y, z, rx, ry, rz) {
    return mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z, rx, ry, rz);
  }

  // Lathe a closed (r,y) profile through 270 deg and cap both cut faces.
  function sectorSolid(pts, m, capM, full) {
    var g = new THREE.Group();
    var v = [], i;
    for (i = 0; i < pts.length; i++) v.push(new THREE.Vector2(pts[i][0], pts[i][1]));
    var closed = v.slice();
    closed.push(v[0].clone());
    if (full) {
      g.add(new THREE.Mesh(new THREE.LatheGeometry(closed, SEG + 12), m));
      return g;
    }
    g.add(new THREE.Mesh(new THREE.LatheGeometry(closed, SEG, PHI0, PHIL), m));
    var sg = new THREE.ShapeGeometry(new THREE.Shape(v));
    g.add(new THREE.Mesh(sg, capM || m));               // face at phi = 90 deg (plane z = 0, x > 0)
    var c2 = new THREE.Mesh(sg, capM || m);
    c2.rotation.y = -Math.PI / 2;                       // face at phi = 0 (plane x = 0, z > 0)
    g.add(c2);
    return g;
  }
  function ring(r0, r1, y0, y1, m, capM, full) {
    return sectorSolid([[r0, y0], [r1, y0], [r1, y1], [r0, y1]], m, capM, full);
  }
  function polar(r, phi, y) { return new THREE.Vector3(r * Math.sin(phi), y, r * Math.cos(phi)); }

  // =====================================================================
  // LEFT: capacitor-graded (condenser) bushing, axis at x = BX
  // =====================================================================
  var BX = -1.5;

  // --- conductor: copper tube through the centre, top terminal & head
  var cond = new THREE.Group();
  cond.add(cyl(0.058, 0.058, 3.62, 24, mat.copper, 0, -0.08, 0));
  cond.add(cyl(0.045, 0.045, 0.16, 16, mat.copperDark, 0, -1.95, 0));
  cond.add(sectorSolid([[0, 1.55], [0.34, 1.55], [0.34, 1.60], [0.29, 1.66], [0.18, 1.72], [0, 1.74]], mat.steel, null, true));
  cond.add(cyl(0.07, 0.08, 0.05, 20, mat.steelLight, 0, 1.765, 0));
  cond.add(cyl(0.048, 0.048, 0.2, 18, mat.copper, 0, 1.88, 0));
  cond.add(box(0.2, 0.05, 0.09, mat.copper, 0.1, 1.95, 0));
  for (var tb = 0; tb < 2; tb++) cond.add(cyl(0.014, 0.014, 0.07, 8, mat.bolt, 0.12 + tb * 0.06, 1.95, 0));
  cond.position.x = BX;
  parts.push({ id: 'conductor', obj: cond, ex: [0, 0.85, 0] });

  // --- condenser core: stepped paper layers with aluminium foil grading screens
  var core = new THREE.Group();
  var NL = 7;
  for (var L = 0; L < NL; L++) {
    var r0 = 0.07 + L * 0.03;
    var yb = -1.62 + L * 0.075, yt = 1.42 - L * 0.12;
    core.add(ring(r0, r0 + 0.022, yb, yt, mat.paper, mat.paperCut));
    if (L < NL - 1) core.add(ring(r0 + 0.022, r0 + 0.028, yb + 0.05, yt - 0.06, mat.foil, mat.foil));
  }
  core.position.x = BX;
  parts.push({ id: 'condenser', obj: core, ex: [0, 0.25, 0] });

  // --- insulator: air-side shed housing (upper) and short oil-side housing (lower)
  var up = [[0.285, -0.36], [0.33, -0.36]];
  var NS = 13, pitch = 1.86 / NS;
  for (var s = 0; s < NS; s++) {
    var y = -0.30 + s * pitch, rs = (s % 2 === 0) ? 0.47 : 0.41;
    up.push([0.33, y], [rs, y + 0.02], [rs, y + 0.045], [0.33, y + 0.11]);
  }
  up.push([0.33, 1.55], [0.285, 1.55]);
  var ins = new THREE.Group();
  ins.add(sectorSolid(up, mat.porcelain, mat.porcelainCut));
  ins.add(ring(0.285, 0.36, -0.42, -0.36, mat.steelDark, mat.steelDark));   // cemented base
  ins.position.x = BX;
  parts.push({ id: 'insulator', obj: ins, ex: [-0.6, 0.45, 0] });

  var lo = [[0.275, -1.08], [0.325, -1.08]];
  for (var k = 0; k < 4; k++) {
    var yy = -1.14 - k * 0.15, rr = 0.325 - k * 0.012;
    lo.push([rr, yy], [rr + 0.035, yy - 0.03], [rr + 0.035, yy - 0.06], [rr - 0.006, yy - 0.09]);
  }
  lo.push([0.27, -1.76], [0.12, -1.80], [0.12, -1.76], [0.275, -1.72]);
  var ins2 = new THREE.Group();
  ins2.add(sectorSolid(lo, mat.porcelain, mat.porcelainCut));
  ins2.position.x = BX;
  parts.push({ id: 'insulator', obj: ins2, ex: [-0.6, -0.4, 0] });

  // --- flange: bolted mounting flange (sector extrusion with holes) + CT pocket sleeve
  var fl = new THREE.Group();
  var fo = 0.56, fi = 0.29, sh = new THREE.Shape(), n, a;
  for (n = 0; n <= 36; n++) {
    a = PHI0 + PHIL * n / 36;
    if (n === 0) sh.moveTo(fo * Math.sin(a), -fo * Math.cos(a)); else sh.lineTo(fo * Math.sin(a), -fo * Math.cos(a));
  }
  for (n = 36; n >= 0; n--) {
    a = PHI0 + PHIL * n / 36;
    sh.lineTo(fi * Math.sin(a), -fi * Math.cos(a));
  }
  for (n = 0; n < 9; n++) {
    a = PHI0 + 0.26 + n * (PHIL - 0.52) / 8;
    var hp = new THREE.Path();
    hp.absarc(0.47 * Math.sin(a), -0.47 * Math.cos(a), 0.026, 0, Math.PI * 2, true);
    sh.holes.push(hp);
    var bt = cyl(0.02, 0.02, 0.16, 8, mat.bolt, 0, 0, 0);
    bt.position.copy(polar(0.47, a, -0.42));
    fl.add(bt);
    var nt = cyl(0.034, 0.034, 0.03, 6, mat.bolt, 0, 0, 0);
    nt.position.copy(polar(0.47, a, -0.32));
    fl.add(nt);
  }
  var fg = new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: false, curveSegments: 8 });
  var fm = new THREE.Mesh(fg, mat.steel);
  fm.rotation.x = -Math.PI / 2;
  fm.position.y = -0.46;
  fl.add(fm);
  fl.add(ring(0.285, 0.31, -1.08, -0.46, mat.steelDark, mat.steelLight));   // CT pocket sleeve
  fl.add(ring(0.285, 0.36, -1.12, -1.06, mat.steelDark, mat.steelLight));   // lower collar
  var tap = cyl(0.04, 0.04, 0.09, 12, mat.steelLight, 0, 0, 0);            // test tap
  tap.position.copy(polar(0.4, Math.PI * 1.1, -0.345));
  fl.add(tap);
  fl.position.x = BX;
  parts.push({ id: 'flange', obj: fl, ex: [0, -0.2, 0] });

  // --- bushing CTs: three flat toroidal current transformers around the sleeve
  for (var c = 0; c < 3; c++) {
    var ct = new THREE.Group();
    var y0 = -0.66 - c * 0.15;
    ct.add(sectorSolid([[0.33, y0 - 0.06], [0.52, y0 - 0.06], [0.53, y0 - 0.04], [0.53, y0 + 0.04], [0.52, y0 + 0.06], [0.33, y0 + 0.06]], mat.ctCase, mat.copperDark));
    ct.add(ring(0.36, 0.49, y0 - 0.035, y0 + 0.035, mat.steelLight, mat.copper));
    var tb2 = box(0.06, 0.05, 0.05, mat.steelDark, 0, 0, 0);
    tb2.position.copy(polar(0.55, Math.PI * 1.25, y0));
    ct.add(tb2);
    ct.position.x = BX;
    parts.push({ id: 'ct', obj: ct, ex: [0.85, -0.45 - c * 0.22, 0.12] });
  }

  // =====================================================================
  // RIGHT: on-load tap changer, axis at x = TX
  // =====================================================================
  var TX = 0.6;

  // --- diverter switch: oil compartment with vacuum interrupters
  var dv = new THREE.Group();
  dv.add(ring(0.40, 0.44, 0.0, 1.2, mat.epoxy, mat.epoxyCut));
  dv.add(ring(0, 0.44, -0.05, 0.0, mat.steelDark, mat.steel));
  dv.add(sectorSolid([[0, 1.2], [0.5, 1.2], [0.5, 1.29], [0.46, 1.33], [0, 1.33]], mat.steel, mat.steelLight));
  for (n = 0; n < 10; n++) {
    a = PHI0 + 0.15 + n * (PHIL - 0.3) / 9;
    var hb = cyl(0.016, 0.016, 0.06, 6, mat.bolt, 0, 0, 0);
    hb.position.copy(polar(0.475, a, 1.35));
    dv.add(hb);
  }
  dv.add(cyl(0.045, 0.045, 1.12, 14, mat.epoxy, 0, 0.6, 0));                     // insulating drive shaft
  dv.add(ring(0.05, 0.36, 0.22, 0.26, mat.paper, mat.paperCut));                 // insert support plates
  dv.add(ring(0.05, 0.36, 0.86, 0.9, mat.paper, mat.paperCut));
  var vi = [0.32, 0.78, 1.25, Math.PI + 0.3, Math.PI * 1.55];
  for (n = 0; n < vi.length; n++) {
    var p = polar(0.23, vi[n], 0);
    var vg = new THREE.Group();
    vg.add(cyl(0.062, 0.062, 0.36, 20, mat.ceramic, 0, 0.56, 0));
    vg.add(cyl(0.068, 0.068, 0.03, 20, mat.steelLight, 0, 0.395, 0));
    vg.add(cyl(0.068, 0.068, 0.03, 20, mat.steelLight, 0, 0.725, 0));
    vg.add(cyl(0.064, 0.064, 0.012, 20, mat.steelLight, 0, 0.56, 0));
    vg.add(cyl(0.016, 0.016, 0.13, 8, mat.copper, 0, 0.32, 0));
    vg.add(cyl(0.016, 0.016, 0.13, 8, mat.copper, 0, 0.8, 0));
    vg.position.set(p.x, 0, p.z);
    dv.add(vg);
  }
  dv.add(cyl(0.11, 0.11, 0.14, 24, mat.vermilion, 0, 1.06, 0));                  // spring energy accumulator
  dv.add(cyl(0.125, 0.125, 0.02, 24, mat.steelLight, 0, 0.98, 0));
  dv.position.x = TX;
  parts.push({ id: 'diverter', obj: dv, ex: [0, 0.45, 0] });

  // --- tap selector: cage of insulating bars carrying a ring of fixed contacts
  var sel = new THREE.Group();
  var STop = -0.16, SBot = -1.58;
  sel.add(ring(0.3, 0.46, STop - 0.05, STop, mat.paper, mat.paperCut, true));
  sel.add(ring(0.3, 0.46, SBot, SBot + 0.05, mat.paper, mat.paperCut, true));
  sel.add(ring(0, 0.12, SBot - 0.06, SBot, mat.steelDark, null, true));
  var NB = 12, lv = [-0.42, -0.66, -0.9, -1.14, -1.38];
  for (n = 0; n < NB; n++) {
    a = n * Math.PI * 2 / NB;
    var bp = polar(0.4, a, (STop + SBot) / 2);
    sel.add(cyl(0.022, 0.022, STop - SBot, 10, mat.epoxy, bp.x, bp.y, bp.z));
    for (var j = 0; j < lv.length; j++) {
      var cp = polar(0.36, a, lv[j]);
      var cb = box(0.05, 0.05, 0.035, mat.copper, cp.x, cp.y, cp.z);
      cb.rotation.y = a;
      sel.add(cb);
    }
  }
  sel.add(cyl(0.04, 0.04, STop - SBot + 0.1, 14, mat.epoxy, 0, (STop + SBot) / 2, 0));
  for (j = 0; j < 2; j++) {
    var arm = new THREE.Group();
    arm.add(box(0.3, 0.035, 0.05, mat.copperDark, 0.18, 0, 0));
    arm.add(box(0.04, 0.08, 0.06, mat.copper, 0.33, 0, 0));
    arm.position.y = lv[1 + j * 2];
    arm.rotation.y = j ? 0.5 : 1.15;
    sel.add(arm);
  }
  sel.position.x = TX;
  parts.push({ id: 'selector', obj: sel, ex: [0, -0.35, 0] });

  // --- motor drive: wall-mounted cabinet, vertical shaft, bevel gearboxes
  var dr = new THREE.Group();
  var DX = 1.85, DY = -0.62;
  dr.add(box(0.5, 0.86, 0.42, mat.cabinet, DX, DY, 0));
  dr.add(box(0.56, 0.04, 0.48, mat.steelDark, DX, DY + 0.45, 0));
  dr.add(box(0.44, 0.78, 0.02, mat.steelLight, DX, DY, 0.22));
  dr.add(box(0.16, 0.1, 0.012, mat.window, DX - 0.06, DY + 0.22, 0.235));
  dr.add(box(0.03, 0.12, 0.03, mat.steelDark, DX + 0.17, DY, 0.24));
  for (n = 0; n < 4; n++) dr.add(box(0.2, 0.012, 0.01, mat.steelDark, DX - 0.05, DY - 0.2 - n * 0.045, 0.235));
  dr.add(box(0.06, 0.6, 0.06, mat.steelDark, DX, DY, -0.24));                    // wall bracket
  var SY = 1.48;
  dr.add(cyl(0.026, 0.026, SY - (DY + 0.47), 12, mat.steelLight, DX, (SY + DY + 0.47) / 2, 0));
  dr.add(cyl(0.05, 0.05, 0.06, 12, mat.steelDark, DX, DY + 0.5, 0));            // coupling
  dr.add(box(0.15, 0.15, 0.15, mat.steelDark, DX, SY, 0));                        // corner bevel gearbox
  dr.add(cyl(0.024, 0.024, DX - TX, 12, mat.steelLight, (DX + TX) / 2, SY, 0, 0, 0, Math.PI / 2));
  dr.add(cyl(0.11, 0.11, 0.14, 20, mat.steelDark, TX, SY - 0.02, 0));            // head gearbox
  dr.add(cyl(0.06, 0.04, 0.05, 16, mat.steelLight, TX + 0.12, SY, 0, 0, 0, Math.PI / 2));
  dr.add(cyl(0.035, 0.035, 0.08, 12, mat.steelLight, TX, SY - 0.12, 0));
  dr.add(cyl(0.006, 0.05, 0.05, 16, mat.steelLight, DX, SY + 0.09, 0));
  parts.push({ id: 'drive', obj: dr, ex: [0.6, 0.45, 0] });

  return parts;
};
