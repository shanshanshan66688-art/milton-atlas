window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.lidar_scan = function (THREE) {
  'use strict';

  var parts = [];
  var PI = Math.PI, PI2 = PI * 2, HPI = PI * 0.5;
  var C = Math.cos, S = Math.sin;

  // Shared mechanical layout constants (centered near origin, Y-up)
  var XP = -0.92, ZP = 0.0;
  var XG = 0.34, YG = 0.46, ZG = 0.0;
  var XM = 1.32, ZM = 0.02, Y_PED = -0.142;
  var Y_DECK_BOT = -0.64, Y_DECK_TOP = -0.52;
  var GALVO_TILT = 0.62;

  // Custom curves (ES6 class extends THREE.Curve)
  class ArchCurve extends THREE.Curve {
    constructor(a, b, lift) {
      super();
      this.a = a; this.b = b; this.lift = lift;
    }
    getPoint(t, target) {
      var out = target || new THREE.Vector3(), u = 1 - t;
      var mx = (this.a.x + this.b.x) * 0.5 + this.lift.x;
      var my = (this.a.y + this.b.y) * 0.5 + this.lift.y;
      var mz = (this.a.z + this.b.z) * 0.5 + this.lift.z;
      return out.set(
        u * u * this.a.x + 2 * u * t * mx + t * t * this.b.x,
        u * u * this.a.y + 2 * u * t * my + t * t * this.b.y,
        u * u * this.a.z + 2 * u * t * mz + t * t * this.b.z
      );
    }
  }

  class HelixCurve extends THREE.Curve {
    constructor(r, len, turns, phase, axis) {
      super();
      this.r = r; this.len = len; this.turns = turns;
      this.phase = phase || 0; this.axis = axis || 'y';
    }
    getPoint(t, target) {
      var out = target || new THREE.Vector3();
      var a = this.phase + t * this.turns * PI2;
      var c = C(a) * this.r, s = S(a) * this.r, l = (t - 0.5) * this.len;
      if (this.axis === 'z') return out.set(c, s, l);
      if (this.axis === 'x') return out.set(l, c, s);
      return out.set(c, l, s);
    }
  }

  class WaveRingCurve extends THREE.Curve {
    constructor(r, amp, waves) {
      super();
      this.r = r; this.amp = amp; this.waves = waves;
    }
    getPoint(t, target) {
      var out = target || new THREE.Vector3(), a = t * PI2;
      return out.set(C(a) * this.r, S(a * this.waves) * this.amp, S(a) * this.r);
    }
  }

  // Materials (MeshStandardMaterial only)
  function mat(col, met, rgh, extra) {
    var cfg = { color: col, metalness: met, roughness: rgh };
    if (extra) { for (var k in extra) cfg[k] = extra[k]; }
    return new THREE.MeshStandardMaterial(cfg);
  }

  var M = {
    baseAnod: mat(0x3b424d, 0.72, 0.42),
    baseDark: mat(0x282d36, 0.60, 0.52),
    aluRaw: mat(0xbcc5cf, 0.86, 0.28),
    aluMatte: mat(0x9aa4b0, 0.78, 0.38),
    steel: mat(0xcfd6de, 0.92, 0.20),
    steelDark: mat(0x525a66, 0.84, 0.34),
    lamSteel: mat(0x47505c, 0.78, 0.44),
    titanium: mat(0x88919b, 0.86, 0.30),
    copper: mat(0xc4642c, 0.88, 0.28),
    copperDark: mat(0x9a471b, 0.82, 0.36),
    brass: mat(0xd2a94b, 0.88, 0.26),
    gold: mat(0xe6be54, 0.94, 0.18),
    magnetN: mat(0x383e48, 0.65, 0.40),
    magnetS: mat(0x6e7682, 0.78, 0.30),
    ceramicBall: mat(0x23272e, 0.35, 0.14),
    ceramicPkg: mat(0xd8d2c5, 0.08, 0.55),
    ceramicIn: mat(0xc2bba9, 0.08, 0.62),
    mirrorOpt: mat(0xdcebfa, 0.97, 0.04),
    mirrorMems: mat(0xeed47a, 0.96, 0.06),
    silicaSub: mat(0x7e94a8, 0.35, 0.25),
    silicon: mat(0x354354, 0.72, 0.24),
    siliconEtch: mat(0x25303d, 0.62, 0.32),
    pcbGreen: mat(0x1f5c47, 0.16, 0.52),
    pcbDark: mat(0x183d32, 0.18, 0.50),
    peekCage: mat(0x9e7e4f, 0.12, 0.48),
    polymer: mat(0x21242a, 0.08, 0.70),
    rubber: mat(0x1a1c20, 0.04, 0.88),
    wireRed: mat(0xb83832, 0.10, 0.58),
    wireBlk: mat(0x262930, 0.10, 0.62),
    wireBlu: mat(0x2c669e, 0.10, 0.58),
    wireYel: mat(0xc89e2e, 0.10, 0.56),
    wireGry: mat(0x6d747e, 0.16, 0.56),
    glassDisk: mat(0x9cc0dc, 0.20, 0.08, { transparent: true, opacity: 0.48, depthWrite: false }),
    glassAr: mat(0x7cc0f2, 0.18, 0.05, { transparent: true, opacity: 0.28, depthWrite: false })
  };

  // Core geometry helpers
  function add(parent, geo, material, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(geo, material);
    if (x || y || z) m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    parent.add(m);
    return m;
  }

  function box(w, h, d) { return new THREE.BoxGeometry(w, h, d); }
  function cyl(r1, r2, h, seg) { return new THREE.CylinderGeometry(r1, r2, h, seg || 14); }

  function addBoxes(p, material, list) {
    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      add(p, box(b[0], b[1], b[2]), material, b[3], b[4], b[5], b[6], b[7], b[8]);
    }
  }

  function polyShape(pts, isPath) {
    var s = isPath ? new THREE.Path() : new THREE.Shape();
    s.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
    s.closePath();
    return s;
  }

  function rrShape(w, h, r) {
    var s = new THREE.Shape(), x = w * 0.5, y = h * 0.5;
    var cr = Math.min(r || 0, x * 0.48, y * 0.48);
    if (cr <= 0.0005) {
      s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath();
    } else {
      s.moveTo(-x + cr, -y);
      s.lineTo(x - cr, -y); s.absarc(x - cr, -y + cr, cr, -HPI, 0, false);
      s.lineTo(x, y - cr); s.absarc(x - cr, y - cr, cr, 0, HPI, false);
      s.lineTo(-x + cr, y); s.absarc(-x + cr, y - cr, cr, HPI, PI, false);
      s.lineTo(-x, -y + cr); s.absarc(-x + cr, -y + cr, cr, PI, PI * 1.5, false);
    }
    return s;
  }

  function extZ(shape, depth, bev, seg, bevSize) {
    var b = bev || 0;
    var g = new THREE.ExtrudeGeometry(shape, {
      depth: depth, bevelEnabled: b > 0.0004,
      bevelThickness: b, bevelSize: bevSize || b,
      bevelSegments: 1, curveSegments: seg || 8
    });
    g.translate(0, 0, -depth * 0.5);
    return g;
  }

  function extY(shape, depth, bev, seg, bevSize) {
    var g = extZ(shape, depth, bev, seg, bevSize);
    g.rotateX(-HPI);
    return g;
  }

  function frameGeo(oW, oH, oR, iW, iH, iR, depth, bev, seg) {
    var s = rrShape(oW, oH, oR);
    s.holes.push(rrShape(iW, iH, iR));
    return extY(s, depth, bev || 0, seg || 6);
  }

  function chamferBox(w, h, d, ch, cornerR) {
    var c = Math.min(ch || 0.006, w * 0.2, h * 0.2, d * 0.2);
    return extZ(rrShape(w - c * 2, h - c * 2, Math.max(0, (cornerR || c) - c)), d - c * 2, c, 6);
  }

  function ringGeo(rIn, rOut, h, seg, bev) {
    var b = Math.min(bev || 0, (rOut - rIn) * 0.22, h * 0.22);
    var ro = rOut - b, ri = rIn + b;
    var s = new THREE.Shape();
    s.absarc(0, 0, ro, 0, PI2, false);
    if (ri > 0.001) {
      var p = new THREE.Path();
      p.absarc(0, 0, ri, 0, PI2, true);
      s.holes.push(p);
    }
    return extY(s, h - b * 2, b, seg || 16);
  }

  function ringZ(rIn, rOut, h, seg, bev) {
    var g = ringGeo(rIn, rOut, h, seg, bev);
    g.rotateX(HPI);
    return g;
  }

  function arcSectorGeo(rIn, rOut, a0, a1, h, seg, bev) {
    var b = Math.min(bev || 0, (rOut - rIn) * 0.2, h * 0.2);
    var ro = rOut - b, ri = rIn + b, da = b / Math.max(0.05, ro);
    var s0 = a0 + da, s1 = a1 - da, s = new THREE.Shape();
    s.moveTo(C(s0) * ri, S(s0) * ri);
    s.lineTo(C(s0) * ro, S(s0) * ro);
    s.absarc(0, 0, ro, s0, s1, false);
    s.lineTo(C(s1) * ri, S(s1) * ri);
    s.absarc(0, 0, ri, s1, s0, true);
    s.closePath();
    return extY(s, h - b * 2, b, seg || 10);
  }

  function arcZ(rIn, rOut, a0, a1, h, seg, bev) {
    var g = arcSectorGeo(rIn, rOut, a0, a1, h, seg, bev);
    g.rotateX(HPI);
    return g;
  }

  function latheGeo(pts, seg) {
    var v = [];
    for (var i = 0; i < pts.length; i++) v.push(new THREE.Vector2(pts[i][0], pts[i][1]));
    return new THREE.LatheGeometry(v, seg || 16);
  }

  function taperGussetGeo(len, h, thick) {
    return extZ(polyShape([[0, 0], [len, 0], [len, h * 0.14], [len * 0.16, h], [0, h]]), thick, 0, 4);
  }

  // Custom BufferGeometry for trapezoidal beveled wedge ribs
  function wedgeRibGeo(len, h, wBot, wTop) {
    var x0 = -len * 0.5, x1 = len * 0.5, zb = wBot * 0.5, zt = wTop * 0.5;
    var v = [
      x0, 0, zb, x1, 0, zb, x1, h, zt, x0, h, zt,
      x1, 0, -zb, x0, 0, -zb, x0, h, -zt, x1, h, -zt,
      x0, h, zt, x1, h, zt, x1, h, -zt, x0, h, -zt,
      x0, 0, -zb, x1, 0, -zb, x1, 0, zb, x0, 0, zb,
      x1, 0, zb, x1, 0, -zb, x1, h, -zt, x1, h, zt,
      x0, 0, -zb, x0, 0, zb, x0, h, zt, x0, h, -zt
    ];
    var idx = [];
    for (var f = 0; f < 6; f++) { var o = f * 4; idx.push(o, o + 1, o + 2, o, o + 2, o + 3); }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  // Fastener & electronic micro-part helpers
  var boltHeadGeo = cyl(1, 1, 1, 10);
  var boltRecessGeo = cyl(0.55, 0.55, 0.35, 6);
  var washerGeo = cyl(1.32, 1.32, 0.22, 10);

  function addBolt(parent, x, y, z, r, h, rx, ry, rz, material) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    var specs = [
      [boltHeadGeo, material || M.steel, h * 0.5],
      [boltRecessGeo, M.baseDark, h * 0.92],
      [washerGeo, M.aluRaw, h * 0.11]
    ];
    for (var i = 0; i < 3; i++) {
      var m = new THREE.Mesh(specs[i][0], specs[i][1]);
      m.scale.set(r, h, r);
      m.position.y = specs[i][2];
      g.add(m);
    }
    parent.add(g);
    return g;
  }

  function addDowel(parent, x, y, z, r, h, rx, ry, rz) {
    return add(parent, cyl(r, r, h, 10), M.steel, x, y, z, rx, ry, rz);
  }

  function addSmd(parent, x, y, z, w, h, d, rotY, bodyMat) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    if (rotY) g.rotation.y = rotY;
    add(g, box(w * 0.62, h, d), bodyMat || M.copperDark, 0, h * 0.5, 0);
    var capG = box(w * 0.20, h * 1.04, d * 1.03);
    add(g, capG, M.aluRaw, -w * 0.40, h * 0.5, 0);
    add(g, capG, M.aluRaw, w * 0.40, h * 0.5, 0);
    parent.add(g);
    return g;
  }

  function addIc(parent, x, y, z, w, h, d, pinsPerSide, rotY) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    if (rotY) g.rotation.y = rotY;
    add(g, chamferBox(w, h, d, h * 0.15, h * 0.2), M.polymer, 0, h * 0.5, 0);
    add(g, cyl(w * 0.08, w * 0.08, h * 0.12, 8), M.aluMatte, -w * 0.30, h * 1.02, -d * 0.30);
    var n = pinsPerSide || 4, pinG = box(w * 0.14, h * 0.35, (d * 0.72) / (n * 1.9));
    for (var i = 0; i < n; i++) {
      var pz = -d * 0.34 + (n > 1 ? (i / (n - 1)) * d * 0.68 : 0);
      add(g, pinG, M.aluRaw, -w * 0.54, h * 0.18, pz);
      add(g, pinG, M.aluRaw, w * 0.54, h * 0.18, pz);
    }
    parent.add(g);
    return g;
  }

  function addCable(parent, pts, r, material, segs) {
    var v = [];
    for (var i = 0; i < pts.length; i++) v.push(new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]));
    return add(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(v), segs || 22, r, 6, false), material);
  }

  // 1. BASE — Common CNC Optical & Mechanical Mounting Baseplate
  function buildBase() {
    var grp = new THREE.Group();

    var deckShape = polyShape([
      [-1.52, -0.78], [-0.34, -0.78], [-0.14, -1.04], [0.84, -1.04],
      [0.96, -0.52], [1.74, -0.52], [1.78, -0.44], [1.78, 0.44],
      [1.72, 0.50], [0.96, 0.50], [0.84, 1.04], [-0.14, 1.04],
      [-0.34, 0.78], [-1.52, 0.78], [-1.66, 0.62], [-1.66, -0.62]
    ]);
    var encHole = new THREE.Path();
    encHole.absarc(XP, -ZP, 0.255, 0, PI2, true);
    deckShape.holes.push(encHole);
    deckShape.holes.push(polyShape([[0.08, -0.26], [0.60, -0.26], [0.60, 0.26], [0.08, 0.26]], true));

    var deckH = Y_DECK_TOP - Y_DECK_BOT;
    add(grp, extY(deckShape, deckH - 0.024, 0.012, 14), M.baseAnod, 0, (Y_DECK_TOP + Y_DECK_BOT) * 0.5, 0);

    // Underside stiffener ribs & encoder protective arch skirt
    var ribY = Y_DECK_BOT - 0.032;
    addBoxes(grp, M.baseDark, [
      [0.045, 0.064, 1.98, -0.10, ribY, 0], [0.045, 0.064, 1.98, 0.78, ribY, 0],
      [0.92, 0.064, 0.045, 0.34, ribY, -0.96], [0.92, 0.064, 0.045, 0.34, ribY, 0.96],
      [0.92, 0.064, 0.045, 0.34, ribY, -0.34], [0.92, 0.064, 0.045, 0.34, ribY, 0.34],
      [0.84, 0.064, 0.045, 1.32, ribY, -0.44], [0.84, 0.064, 0.045, 1.32, ribY, 0.44],
      [0.045, 0.064, 0.92, 1.70, ribY, 0], [0.045, 0.064, 1.36, -1.56, ribY, 0],
      [1.38, 0.064, 0.045, -0.88, ribY, -0.70], [1.38, 0.064, 0.045, -0.88, ribY, 0.70]
    ]);
    add(grp, arcSectorGeo(0.45, 0.50, -PI * 0.25, PI * 1.25, 0.068, 16, 0.004), M.baseDark, XP, ribY, ZP);

    // 6 Vibration-isolation mounting feet & flange bolts
    var feet = [[-1.48, -0.62], [-1.48, 0.62], [0.72, -0.92], [0.72, 0.92], [1.62, -0.38], [1.62, 0.38]];
    var footAlu = cyl(0.095, 0.105, 0.08, 12), footRub = cyl(0.088, 0.096, 0.042, 12);
    for (var fi = 0; fi < feet.length; fi++) {
      var fx = feet[fi][0], fz = feet[fi][1];
      add(grp, footAlu, M.aluMatte, fx, Y_DECK_BOT - 0.09, fz);
      add(grp, footRub, M.rubber, fx, Y_DECK_BOT - 0.151, fz);
      addBolt(grp, fx, Y_DECK_TOP, fz, 0.036, 0.028);
    }

    // Polygon Spindle Bearing Tower & stator pedestal / guard rings
    add(grp, latheGeo([
      [0.210, -0.52], [0.255, -0.52], [0.255, 0.152], [0.246, 0.160],
      [0.218, 0.160], [0.210, 0.152], [0.210, -0.012], [0.188, -0.018],
      [0.188, -0.342], [0.210, -0.348], [0.210, -0.52]
    ], 16), M.aluRaw, XP, 0, ZP);
    add(grp, ringGeo(0.255, 0.495, 0.080, 16, 0.008), M.baseAnod, XP, -0.48, ZP);
    add(grp, ringGeo(0.585, 0.640, 0.068, 16, 0.008), M.baseDark, XP, -0.486, ZP);

    var gusGeo = taperGussetGeo(0.14, 0.11, 0.028);
    for (var gi = 0; gi < 6; gi++) {
      var ga = gi * PI / 3 + PI / 6;
      add(grp, gusGeo, M.baseAnod, XP + C(ga) * 0.63, Y_DECK_TOP, ZP + S(ga) * 0.63, 0, -ga, 0);
      addBolt(grp, XP + C(ga) * 0.43, -0.44, ZP + S(ga) * 0.43, 0.020, 0.018);
    }

    // Optical stray-light baffle trap & galvo lower liner
    add(grp, chamferBox(0.32, 0.05, 0.68, 0.006, 0.012), M.baseDark, -0.09, Y_DECK_TOP + 0.025, 0);
    var bafGeo = wedgeRibGeo(0.60, 0.085, 0.018, 0.004);
    for (var bi = 0; bi < 5; bi++) add(grp, bafGeo, M.polymer, -0.20 + bi * 0.055, Y_DECK_TOP + 0.048, 0, 0, HPI, 0);
    add(grp, chamferBox(0.58, 0.026, 0.58, 0.004, 0.01), M.polymer, XG, Y_DECK_BOT - 0.015, 0);

    // Twin CNC-Machined Galvo A-Frame Pillow-Block Stanchions
    var stShape = new THREE.Shape();
    stShape.moveTo(-0.34, Y_DECK_TOP); stShape.lineTo(0.34, Y_DECK_TOP);
    stShape.lineTo(0.34, Y_DECK_TOP + 0.10); stShape.lineTo(0.21, YG);
    stShape.absarc(0, YG, 0.21, 0, PI, false);
    stShape.lineTo(-0.34, Y_DECK_TOP + 0.10); stShape.closePath();
    var stBore = new THREE.Path();
    stBore.absarc(0, YG, 0.136, 0, PI2, true);
    stShape.holes.push(stBore);
    stShape.holes.push(polyShape([
      [-0.15, Y_DECK_TOP + 0.12], [0.15, Y_DECK_TOP + 0.12], [0.08, YG - 0.24], [-0.08, YG - 0.24]
    ], true));

    var stGeo = extZ(stShape, 0.16, 0.010, 14);
    var stSideRib = taperGussetGeo(0.14, 0.52, 0.028);
    var clampBoss = chamferBox(0.09, 0.08, 0.12, 0.005, 0.008);
    var clampSlot = box(0.014, 0.095, 0.13);
    for (var si = -1; si <= 1; si += 2) {
      var sz = si * 0.47;
      add(grp, stGeo, M.aluMatte, XG, 0, sz);
      add(grp, stSideRib, M.baseAnod, XG + 0.28, Y_DECK_TOP, sz);
      add(grp, stSideRib, M.baseAnod, XG - 0.28, Y_DECK_TOP, sz, 0, PI, 0);
      for (var bx = -1; bx <= 1; bx += 2) {
        for (var bz = -1; bz <= 1; bz += 2) {
          addBolt(grp, XG + bx * 0.28, Y_DECK_TOP + 0.10, sz + bz * 0.045, 0.020, 0.022);
        }
      }
      add(grp, clampBoss, M.aluRaw, XG, YG + 0.215, sz);
      add(grp, clampSlot, M.baseDark, XG, YG + 0.215, sz);
      addBolt(grp, XG + 0.046, YG + 0.222, sz, 0.016, 0.022, 0, 0, -HPI);
    }

    // Rear coil-housing structural support saddle & arc cradle
    add(grp, chamferBox(0.28, 0.61, 0.10, 0.008, 0.015), M.baseAnod, XG, -0.215, -0.82);
    add(grp, arcZ(0.326, 0.365, PI * 1.18, PI * 1.82, 0.10, 12, 0.005), M.aluMatte, XG, YG, -0.82);

    // Baseplate terminal strip, optical datum dowel pins
    add(grp, chamferBox(0.40, 0.075, 0.11, 0.005, 0.008), M.polymer, 0.34, Y_DECK_TOP + 0.037, 0.90);
    var termPin = cyl(0.016, 0.016, 0.024, 8);
    for (var ti = 0; ti < 6; ti++) add(grp, termPin, M.brass, 0.19 + ti * 0.06, Y_DECK_TOP + 0.082, 0.90);
    addDowel(grp, -0.26, Y_DECK_TOP + 0.04, 0.68, 0.016, 0.08);
    addDowel(grp, -0.26, Y_DECK_TOP + 0.04, -0.68, 0.016, 0.08);

    // Raised MEMS Side-Comparison Pedestal
    var pedH = Y_PED - Y_DECK_TOP;
    add(grp, chamferBox(0.86, pedH, 0.90, 0.018, 0.032), M.baseAnod, XM, Y_DECK_TOP + pedH * 0.5, ZM);
    add(grp, chamferBox(0.80, 0.028, 0.84, 0.006, 0.020), M.baseDark, XM, Y_PED - 0.014, ZM);
    var grvGeo = box(0.87, 0.016, 0.72);
    for (var pi = 0; pi < 4; pi++) add(grp, grvGeo, M.baseDark, XM, Y_DECK_TOP + 0.065 + pi * 0.065, ZM);
    var stOffGeo = cyl(0.026, 0.026, 0.012, 8);
    for (var mx = -1; mx <= 1; mx += 2) {
      for (var mz = -1; mz <= 1; mz += 2) {
        add(grp, stOffGeo, M.brass, XM + mx * 0.36, Y_PED + 0.002, ZM + mz * 0.38);
      }
    }
    add(grp, chamferBox(0.10, 0.035, 0.18, 0.004, 0.006), M.aluMatte, 0.86, Y_DECK_TOP + 0.018, ZM);

    return grp;
  }

  // 2. POLYGON — Multi-Faceted Polygon Mirror Drum & Coated Reflective Facets
  function buildPolygon() {
    var grp = new THREE.Group();
    grp.position.set(XP, 0, ZP);

    var nFacets = 8, rFlat = 0.495, rVert = rFlat / C(PI / nFacets);
    var yBot = 0.235, yTop = 0.675, bodyH = yTop - yBot, yMid = (yBot + yTop) * 0.5;

    var octPts = [];
    for (var i = 0; i < nFacets; i++) {
      var a = (i + 0.5) * PI2 / nFacets;
      octPts.push([C(a) * rVert, S(a) * rVert]);
    }
    var octShape = polyShape(octPts);
    var bore = new THREE.Path();
    bore.absarc(0, 0, 0.138, 0, PI2, true);
    octShape.holes.push(bore);
    add(grp, extY(octShape, bodyH - 0.040, 0.020, 14, 0.016), M.aluMatte, 0, yMid, 0);

    // 8 Coated reflective mirror facets + backing shims + vertex absorber strips
    var facetW = 2 * rFlat * Math.tan(PI / nFacets) - 0.042, facetH = bodyH - 0.064;
    var shimGeo = box(facetW + 0.016, facetH + 0.014, 0.008);
    var mirrorGeo = chamferBox(facetW, facetH, 0.016, 0.003, 0.004);
    var cornerStripGeo = box(0.026, bodyH - 0.036, 0.018);
    for (var fi = 0; fi < nFacets; fi++) {
      var fa = fi * PI2 / nFacets, va = (fi + 0.5) * PI2 / nFacets;
      add(grp, shimGeo, M.baseDark, C(fa) * (rFlat + 0.003), yMid, S(fa) * (rFlat + 0.003), 0, -fa + HPI, 0);
      add(grp, mirrorGeo, M.mirrorOpt, C(fa) * (rFlat + 0.014), yMid, S(fa) * (rFlat + 0.014), 0, -fa + HPI, 0);
      add(grp, cornerStripGeo, M.polymer, C(va) * (rVert - 0.005), yMid, S(va) * (rVert - 0.005), 0, -va + HPI, 0);
    }

    // Upper & lower shroud rings, 8 balance pockets & 2 brass set screws
    add(grp, ringGeo(0.245, 0.450, 0.022, 16, 0.005), M.aluRaw, 0, yTop + 0.006, 0);
    add(grp, ringGeo(0.320, 0.415, 0.016, 16, 0.003), M.baseDark, 0, yTop + 0.016, 0);
    add(grp, ringGeo(0.150, 0.435, 0.016, 16, 0.004), M.aluRaw, 0, yBot - 0.004, 0);

    var pocketGeo = cyl(0.038, 0.036, 0.014, 10);
    for (var pi = 0; pi < 8; pi++) {
      var pa = pi * PI / 4;
      add(grp, pocketGeo, M.baseDark, C(pa) * 0.368, yTop + 0.018, S(pa) * 0.368);
    }
    var balGeo = cyl(0.022, 0.022, 0.026, 10), balA = [0.42, 2.55];
    for (var bi = 0; bi < 2; bi++) add(grp, balGeo, M.brass, C(balA[bi]) * 0.368, yTop + 0.024, S(balA[bi]) * 0.368);

    // Central stainless clamping flange, tapered collet & 6 M3 bolts
    add(grp, latheGeo([
      [0.138, yTop - 0.005], [0.265, yTop - 0.005], [0.265, yTop + 0.044], [0.248, yTop + 0.060],
      [0.165, yTop + 0.060], [0.150, yTop + 0.088], [0.095, yTop + 0.088], [0.095, yTop + 0.050],
      [0.138, yTop + 0.050], [0.138, yTop - 0.005]
    ], 16), M.steel, 0, 0, 0);
    add(grp, cyl(0.092, 0.092, 0.024, 12), M.baseAnod, 0, yTop + 0.072, 0);
    add(grp, cyl(0.036, 0.036, 0.012, 6), M.baseDark, 0, yTop + 0.082, 0);
    for (var si = 0; si < 6; si++) {
      var sa = si * PI / 3;
      addBolt(grp, C(sa) * 0.212, yTop + 0.060, S(sa) * 0.212, 0.018, 0.020);
    }
    return grp;
  }

  // 3. PMOTOR — Brushless DC Stator (12-Slot) & Outer-Rotor Magnet Bell + Shaft
  function buildPmotor() {
    var stator = new THREE.Group();
    stator.position.set(XP, 0, ZP);
    var nSlots = 12, yCoreMid = -0.24, coreH = 0.25;

    add(stator, ringGeo(0.259, 0.342, coreH, 16, 0.005), M.lamSteel, 0, yCoreMid, 0);
    var lamBand = ringGeo(0.338, 0.346, 0.008, 16, 0);
    for (var li = -2; li <= 2; li++) add(stator, lamBand, M.baseDark, 0, yCoreMid + li * 0.044, 0);

    var stemGeo = box(0.115, coreH, 0.042);
    var shoeGeo = arcSectorGeo(0.440, 0.464, -0.21, 0.21, coreH, 6, 0.004);
    var insGeo = box(0.095, 0.014, 0.096);
    var coilCoreGeo = chamferBox(0.086, coreH + 0.036, 0.086, 0.010, 0.014);
    var coilLoopGeo = new THREE.TorusGeometry(0.044, 0.007, 6, 12);

    for (var ti = 0; ti < nSlots; ti++) {
      var tGrp = new THREE.Group();
      tGrp.rotation.y = ti * PI2 / nSlots;
      add(tGrp, stemGeo, M.lamSteel, 0.392, yCoreMid, 0);
      add(tGrp, shoeGeo, M.lamSteel, 0, yCoreMid, 0);
      add(tGrp, insGeo, M.polymer, 0.392, yCoreMid + coreH * 0.5 + 0.008, 0);
      add(tGrp, insGeo, M.polymer, 0.392, yCoreMid - coreH * 0.5 - 0.008, 0);
      add(tGrp, coilCoreGeo, M.copper, 0.392, yCoreMid, 0);
      for (var wi = -1; wi <= 1; wi++) add(tGrp, coilLoopGeo, M.copperDark, 0.392 + wi * 0.024, yCoreMid, 0, 0, HPI, 0);
      stator.add(tGrp);
    }

    // Stator PCB busbar collector ring, 3 copper bus rings, 3 Hall ICs & 3-phase lead wires
    add(stator, ringGeo(0.262, 0.455, 0.026, 16, 0.003), M.pcbGreen, 0, -0.422, 0);
    for (var bi = 0; bi < 3; bi++) {
      var br = 0.285 + bi * 0.027;
      add(stator, ringGeo(br, br + 0.015, 0.010, 16, 0), M.copper, 0, -0.405, 0);
    }
    for (var hi = 0; hi < 3; hi++) {
      var ha = hi * PI2 / 3 + 0.25;
      addIc(stator, C(ha) * 0.415, -0.408, S(ha) * 0.415, 0.044, 0.020, 0.036, 3, -ha);
    }
    var phaseMats = [M.wireRed, M.wireYel, M.wireBlu];
    for (var pi = 0; pi < 3; pi++) {
      var zOff = (pi - 1) * 0.022;
      addCable(stator, [[0.34, -0.425, 0.16 + zOff], [0.48, -0.445, 0.26 + zOff], [0.62, -0.455, 0.36 + zOff]], 0.0085, phaseMats[pi], 14);
    }
    add(stator, chamferBox(0.055, 0.042, 0.092, 0.004, 0.006), M.polymer, 0.64, -0.455, 0.36);

    // Outer-Rotor Steel Bell, 14 NdFeB Magnets & Spindle Shaft
    var rotor = new THREE.Group();
    rotor.position.set(XP, 0, ZP);
    add(rotor, latheGeo([
      [0.515, -0.415], [0.560, -0.415], [0.565, -0.405], [0.565, 0.205],
      [0.545, 0.224], [0.145, 0.224], [0.145, 0.172], [0.500, 0.172],
      [0.515, 0.155], [0.515, -0.415]
    ], 16), M.steelDark, 0, 0, 0);
    add(rotor, ringGeo(0.563, 0.571, 0.042, 16, 0.004), M.aluRaw, 0, -0.02, 0);
    add(rotor, ringGeo(0.563, 0.571, 0.032, 16, 0.004), M.aluRaw, 0, -0.34, 0);

    var vaneGeo = chamferBox(0.28, 0.016, 0.030, 0.003, 0.004);
    var ventGeo = arcSectorGeo(0.22, 0.46, -0.22, 0.22, 0.012, 8, 0.002);
    for (var vi = 0; vi < 6; vi++) {
      var va = vi * PI / 3;
      add(rotor, vaneGeo, M.aluMatte, C(va) * 0.34, 0.222, S(va) * 0.34, 0, -va + 0.18, 0);
      add(rotor, ventGeo, M.baseDark, 0, 0.219, 0, 0, va + PI / 6, 0);
      addBolt(rotor, C(va) * 0.18, 0.224, S(va) * 0.18, 0.014, 0.012);
    }

    var nMag = 14, magSpan = PI2 / nMag - 0.045;
    var magGeo = arcSectorGeo(0.476, 0.513, -magSpan * 0.5, magSpan * 0.5, 0.295, 6, 0.004);
    for (var mi = 0; mi < nMag; mi++) {
      add(rotor, magGeo, (mi % 2 === 0) ? M.magnetN : M.magnetS, 0, yCoreMid, 0, 0, mi * PI2 / nMag, 0);
    }

    add(rotor, latheGeo([
      [0.002, -0.56], [0.095, -0.56], [0.095, -0.51], [0.114, -0.51],
      [0.114, -0.34], [0.108, -0.34], [0.108, -0.02], [0.114, -0.02],
      [0.114, 0.165], [0.146, 0.165], [0.146, 0.232], [0.134, 0.232],
      [0.134, 0.505], [0.120, 0.520], [0.002, 0.520]
    ], 16), M.steel, 0, 0, 0);
    add(rotor, box(0.024, 0.22, 0.026), M.brass, 0.128, 0.37, 0);
    var circlip = ringGeo(0.110, 0.124, 0.012, 14, 0.002);
    add(rotor, circlip, M.baseDark, 0, -0.335, 0);
    add(rotor, circlip, M.baseDark, 0, -0.025, 0);

    return { stator: stator, rotor: rotor };
  }

  // 4. PBEARING — Precision Hybrid Angular-Contact Spindle Bearings & Preload
  var brgOutGeo = latheGeo([
    [0.184, -0.077], [0.202, -0.077], [0.208, -0.070], [0.208, 0.070],
    [0.202, 0.077], [0.184, 0.077], [0.178, 0.068], [0.178, 0.036],
    [0.188, 0.018], [0.191, 0.000], [0.188, -0.018], [0.178, -0.036],
    [0.178, -0.068], [0.184, -0.077]
  ], 16);
  var brgInGeo = latheGeo([
    [0.116, -0.077], [0.142, -0.077], [0.146, -0.068], [0.146, -0.034],
    [0.136, -0.016], [0.133, 0.000], [0.136, 0.016], [0.146, 0.034],
    [0.146, 0.068], [0.142, 0.077], [0.116, 0.077], [0.116, -0.077]
  ], 16);
  var brgBallGeo = new THREE.SphereGeometry(0.0285, 12, 10);
  var brgWebGeo = box(0.022, 0.064, 0.014);

  function makeAngularBearing(yCenter) {
    var bg = new THREE.Group();
    bg.position.y = yCenter;
    add(bg, brgOutGeo, M.steel);
    add(bg, brgInGeo, M.steel);
    var nBalls = 10, rPitch = 0.162;
    for (var i = 0; i < nBalls; i++) {
      var a = i * PI2 / nBalls, wa = (i + 0.5) * PI2 / nBalls;
      add(bg, brgBallGeo, M.ceramicBall, C(a) * rPitch, 0, S(a) * rPitch);
      add(bg, brgWebGeo, M.peekCage, C(wa) * rPitch, 0, S(wa) * rPitch, 0, -wa, 0);
    }
    add(bg, ringGeo(0.149, 0.175, 0.022, 16, 0.003), M.peekCage, 0, 0.038, 0);
    add(bg, ringGeo(0.149, 0.175, 0.016, 16, 0.003), M.peekCage, 0, -0.036, 0);
    add(bg, ringGeo(0.142, 0.184, 0.010, 16, 0.002), M.baseDark, 0, 0.066, 0);
    return bg;
  }

  function buildPbearing() {
    var upper = new THREE.Group();
    upper.position.set(XP, 0, ZP);
    upper.add(makeAngularBearing(0.070));
    add(upper, ringGeo(0.118, 0.142, 0.330, 16, 0.004), M.aluRaw, 0, -0.180, 0);
    add(upper, ringGeo(0.168, 0.186, 0.320, 16, 0.004), M.brass, 0, -0.180, 0);
    var portGeo = cyl(0.014, 0.014, 0.024, 8);
    for (var pi = 0; pi < 4; pi++) {
      var pa = pi * HPI;
      add(upper, portGeo, M.baseDark, C(pa) * 0.178, -0.180, S(pa) * 0.178, 0, -pa, HPI);
    }

    var lower = new THREE.Group();
    lower.position.set(XP, 0, ZP);
    lower.add(makeAngularBearing(-0.430));
    add(lower, new THREE.TubeGeometry(new WaveRingCurve(0.155, 0.007, 3), 36, 0.006, 6, true), M.steelDark, 0, -0.514, 0);
    add(lower, ringGeo(0.097, 0.158, 0.036, 16, 0.004), M.steelDark, 0, -0.542, 0);
    var slotG = box(0.028, 0.040, 0.024);
    for (var ni = 0; ni < 4; ni++) {
      var na = ni * HPI;
      add(lower, slotG, M.baseDark, C(na) * 0.154, -0.542, S(na) * 0.154, 0, -na, 0);
    }
    add(lower, ringGeo(0.098, 0.140, 0.010, 14, 0.002), M.brass, 0, -0.518, 0);

    return { upper: upper, lower: lower };
  }

  // 5. ENCODER — Optical Rotary Codewheel Disk & Differential Readhead
  function buildEncoder() {
    var wheel = new THREE.Group();
    wheel.position.set(XP, 0, ZP);
    add(wheel, latheGeo([
      [0.002, -0.775], [0.110, -0.775], [0.110, -0.752], [0.158, -0.752],
      [0.158, -0.695], [0.118, -0.680], [0.118, -0.568], [0.094, -0.568],
      [0.094, -0.660], [0.002, -0.660]
    ], 16), M.aluRaw);
    addBolt(wheel, 0.156, -0.724, 0, 0.012, 0.016, 0, 0, -HPI);
    addBolt(wheel, -0.156, -0.724, 0, 0.012, 0.016, 0, 0, HPI);

    add(wheel, ringGeo(0.156, 0.375, 0.018, 16, 0.002), M.glassDisk, 0, -0.735, 0);
    add(wheel, ringGeo(0.160, 0.245, 0.020, 16, 0), M.baseDark, 0, -0.735, 0);
    add(wheel, ringGeo(0.362, 0.376, 0.020, 16, 0.002), M.steel, 0, -0.735, 0);
    var tickGeo = box(0.068, 0.021, 0.010);
    for (var ti = 0; ti < 36; ti++) {
      var ta = ti * PI2 / 36;
      add(wheel, tickGeo, M.steel, C(ta) * 0.318, -0.735, S(ta) * 0.318, 0, -ta, 0);
    }
    add(wheel, ringGeo(0.258, 0.270, 0.021, 16, 0), M.polymer, 0, -0.735, 0);
    add(wheel, box(0.028, 0.023, 0.016), M.gold, 0.264, -0.735, 0);

    // Stationary Optical Readhead, Reticle Fork, PCB & Flex Harness
    var head = new THREE.Group();
    head.position.set(XP, -0.735, ZP + 0.365);
    var forkGeo = extZ(polyShape([
      [-0.08, -0.068], [0.11, -0.068], [0.11, 0.068], [-0.08, 0.068],
      [-0.08, 0.025], [0.038, 0.025], [0.038, -0.025], [-0.08, -0.025]
    ]), 0.16, 0.005, 6);
    forkGeo.rotateY(HPI);
    add(head, forkGeo, M.baseAnod);

    add(head, cyl(0.024, 0.024, 0.022, 12), M.brass, 0, 0.066, -0.028);
    add(head, new THREE.SphereGeometry(0.016, 10, 8), M.glassAr, 0, 0.026, -0.028);
    add(head, box(0.056, 0.010, 0.036), M.silicon, 0, -0.025, -0.028);
    add(head, box(0.030, 0.012, 0.006), M.gold, 0, -0.024, -0.028);

    add(head, chamferBox(0.19, 0.115, 0.020, 0.003, 0.006), M.pcbGreen, 0, 0, 0.126);
    addIc(head, -0.032, 0, 0.136, 0.048, 0.016, 0.048, 4, 0).rotation.x = HPI;
    for (var si = 0; si < 3; si++) addSmd(head, 0.042, 0.028 - si * 0.026, 0.140, 0.024, 0.010, 0.012, 0, M.copperDark);

    add(head, chamferBox(0.24, 0.026, 0.11, 0.004, 0.008), M.aluMatte, 0, 0.082, 0.065);
    for (var dx = -1; dx <= 1; dx += 2) {
      addBolt(head, dx * 0.088, 0.095, 0.075, 0.016, 0.018);
      addDowel(head, dx * 0.048, 0.095, 0.075, 0.010, 0.026);
    }

    var encCols = [M.wireRed, M.wireBlk, M.wireBlu, M.wireYel];
    for (var wi = 0; wi < 4; wi++) {
      var wy = -0.028 + wi * 0.018;
      addCable(head, [[0.088, wy, 0.128], [0.22, wy + 0.01, 0.18], [0.36, wy + 0.06, 0.20]], 0.0055, encCols[wi], 14);
    }
    add(head, chamferBox(0.034, 0.086, 0.040, 0.003, 0.004), M.polymer, 0.37, 0.06, 0.20);

    return { wheel: wheel, head: head };
  }

  // 6. GALVO — Oscillating Mirror Plate, Ribbed Substrate & Precision Cradle
  function buildGalvo() {
    var grp = new THREE.Group();
    grp.position.set(XG, YG, ZG);
    var tilt = new THREE.Group();
    tilt.rotation.z = GALVO_TILT;
    grp.add(tilt);

    var mW = 0.40, mL = 0.58;
    add(tilt, chamferBox(mW, 0.014, mL, 0.003, 0.008), M.mirrorOpt, 0, 0.038, 0);
    add(tilt, chamferBox(mW - 0.008, 0.022, mL - 0.008, 0.003, 0.008), M.silicaSub, 0, 0.020, 0);

    // Backside lightweighted stiffening frame & 5 structural ribs
    var frZ = chamferBox(mW - 0.016, 0.016, 0.022, 0.002, 0.004);
    var frX = chamferBox(0.022, 0.016, mL - 0.020, 0.002, 0.004);
    for (var s = -1; s <= 1; s += 2) {
      add(tilt, frZ, M.silicaSub, 0, 0.002, s * mL * 0.45);
      add(tilt, frX, M.silicaSub, s * mW * 0.44, 0.002, 0);
    }
    var ribG = wedgeRibGeo(mW - 0.044, 0.018, 0.014, 0.006);
    for (var ri = -2; ri <= 2; ri++) add(tilt, ribG, M.silicaSub, 0, -0.006, ri * 0.118, PI, 0, 0);

    // CNC contoured aluminum mirror cradle saddle
    add(tilt, extZ(polyShape([
      [-0.185, 0.008], [0.185, 0.008], [0.165, -0.028],
      [0.088, -0.068], [-0.088, -0.068], [-0.165, -0.028]
    ]), 0.46, 0.006, 6), M.baseAnod);

    // 4 Spring-steel retaining jaw clamps + elastomer pads + brass counterweights
    var jawGeo = chamferBox(0.042, 0.056, 0.044, 0.003, 0.005);
    var padGeo = box(0.012, 0.028, 0.038);
    var cwGeo = chamferBox(0.070, 0.022, 0.046, 0.003, 0.005);
    for (var jz = -1; jz <= 1; jz += 2) {
      add(tilt, cwGeo, M.brass, 0, -0.072, jz * 0.18);
      for (var jx = -1; jx <= 1; jx += 2) {
        add(tilt, jawGeo, M.aluRaw, jx * 0.205, 0.010, jz * 0.17);
        add(tilt, padGeo, M.rubber, jx * 0.187, 0.020, jz * 0.17);
        addBolt(tilt, jx * 0.225, 0.008, jz * 0.17, 0.011, 0.012, 0, 0, -jx * HPI);
      }
    }

    // Coaxial hollow titanium shaft bridge & keyed drive flats
    var brGeo = latheGeo([
      [0.036, -0.372], [0.052, -0.372], [0.052, -0.330], [0.072, -0.320],
      [0.072, 0.320], [0.052, 0.330], [0.052, 0.372], [0.036, 0.372], [0.036, -0.372]
    ], 16);
    brGeo.rotateX(HPI);
    add(grp, brGeo, M.titanium);
    var keyG = box(0.018, 0.016, 0.044);
    add(grp, keyG, M.brass, 0, 0.052, -0.350);
    add(grp, keyG, M.brass, 0, 0.052, 0.350);

    return grp;
  }

  // 7. FLEXURE — Precision Cross-Blade Flexural Pivot Cartridges & Torsion Springs
  function makeFlexurePivot(isFront) {
    var grp = new THREE.Group(), sgn = isFront ? 1 : -1;
    grp.position.set(XG, YG, sgn * 0.468);

    add(grp, ringZ(0.114, 0.133, 0.172, 16, 0.005), M.steelDark);
    add(grp, ringZ(0.114, 0.154, 0.020, 16, 0.004), M.aluRaw, 0, 0, -sgn * 0.094);
    add(grp, box(0.022, 0.018, 0.140), M.brass, 0, 0.132, 0);

    add(grp, ringZ(0.048, 0.070, 0.162, 16, 0.004), M.steel);
    add(grp, cyl(0.047, 0.047, 0.120, 14), M.steel, 0, 0, sgn * 0.116, HPI, 0, 0);
    add(grp, box(0.016, 0.018, 0.076), M.brass, 0, 0.046, sgn * 0.134);

    // 4 Crossed thin spring-steel flexural blades in 2 axially staggered planes
    var bladeGeo = box(0.054, 0.0055, 0.054), clampGeo = box(0.018, 0.016, 0.060);
    var planes = [[-0.040, PI * 0.25], [0.040, PI * 0.75]];
    for (var pi = 0; pi < 2; pi++) {
      for (var bi = 0; bi < 2; bi++) {
        var ba = planes[pi][1] + bi * PI, ca = C(ba), sa = S(ba), pz = planes[pi][0];
        add(grp, bladeGeo, M.gold, ca * 0.092, sa * 0.092, pz, 0, 0, ba);
        add(grp, clampGeo, M.aluRaw, ca * 0.112, sa * 0.112, pz, 0, 0, ba);
        add(grp, clampGeo, M.aluRaw, ca * 0.072, sa * 0.072, pz, 0, 0, ba);
      }
    }

    // Coaxial helical torsion-assist spring & over-travel stops
    add(grp, new THREE.TubeGeometry(new HelixCurve(0.092, 0.062, 2.5, 0, 'z'), 32, 0.0045, 6, false), M.copper);
    var stopGeo = box(0.034, 0.014, 0.018);
    for (var si = 0; si < 2; si++) {
      var sa2 = si * PI;
      addDowel(grp, C(sa2) * 0.092, S(sa2) * 0.092, -sgn * 0.088, 0.010, 0.032, HPI, 0, 0);
      add(grp, stopGeo, M.steelDark, C(sa2) * 0.082, S(sa2) * 0.082, -sgn * 0.076, 0, 0, sa2 + 0.38);
    }
    return grp;
  }

  // 8. COIL — Galvo Electromagnetic Voice-Coil Armature & Permanent Magnet Stator
  function buildCoil() {
    var armature = new THREE.Group();
    armature.position.set(XG, YG, -0.765);

    add(armature, ringZ(0.049, 0.088, 0.280, 14, 0.005), M.aluRaw);
    add(armature, chamferBox(0.076, 0.056, 0.068, 0.004, 0.006), M.aluMatte, 0, 0.084, 0.125);
    add(armature, box(0.010, 0.060, 0.072), M.baseDark, 0, 0.084, 0.125);
    addBolt(armature, 0.038, 0.090, 0.125, 0.012, 0.016, 0, 0, -HPI);

    var bobFlangeGeo = arcZ(0.092, 0.184, -0.58, 0.58, 0.016, 10, 0.003);
    var coilMassGeo = arcZ(0.104, 0.178, -0.52, 0.52, 0.244, 10, 0.006);
    var endLoopGeo = arcZ(0.118, 0.166, -0.50, 0.50, 0.018, 10, 0.005);
    var spokeGeo = chamferBox(0.068, 0.024, 0.240, 0.003, 0.004);
    var turnBarGeo = box(0.014, 0.014, 0.268);

    for (var ci = 0; ci < 2; ci++) {
      var side = ci === 0 ? 1 : -1;
      var cGrp = new THREE.Group();
      if (ci === 1) cGrp.rotation.z = PI;
      add(cGrp, spokeGeo, M.aluMatte, 0.098, 0, 0);
      add(cGrp, bobFlangeGeo, M.peekCage, 0, 0, -0.132);
      add(cGrp, bobFlangeGeo, M.peekCage, 0, 0, 0.132);
      add(cGrp, coilMassGeo, M.copper);
      for (var wi = -3; wi <= 3; wi++) {
        var wa = wi * 0.155;
        add(cGrp, turnBarGeo, (wi % 2 === 0) ? M.copper : M.copperDark, C(wa) * 0.180, S(wa) * 0.180, 0, 0, 0, wa);
      }
      add(cGrp, endLoopGeo, M.copperDark, 0, 0, -0.148);
      add(cGrp, endLoopGeo, M.copperDark, 0, 0, 0.148);
      armature.add(cGrp);

      var curve = new ArchCurve(
        new THREE.Vector3(side * 0.135, -0.055, 0.148),
        new THREE.Vector3(side * 0.042, -0.095, 0.175),
        new THREE.Vector3(side * 0.025, -0.042, 0.036)
      );
      add(armature, new THREE.TubeGeometry(curve, 14, 0.0055, 6, false), ci === 0 ? M.wireRed : M.wireBlk);
    }
    add(armature, chamferBox(0.110, 0.028, 0.026, 0.003, 0.004), M.polymer, 0, -0.096, 0.172);
    var lugPin = cyl(0.009, 0.009, 0.020, 8);
    add(armature, lugPin, M.gold, -0.036, -0.096, 0.184, HPI, 0, 0);
    add(armature, lugPin, M.gold, 0.036, -0.096, 0.184, HPI, 0, 0);

    // Stationary Permanent Magnet & Soft-Iron Flux Stator Yoke
    var yoke = new THREE.Group();
    yoke.position.set(XG, YG, -0.785);
    add(yoke, ringZ(0.252, 0.294, 0.430, 16, 0.007), M.steelDark);

    var finGeo = chamferBox(0.034, 0.015, 0.365, 0.002, 0.003);
    for (var fi = 0; fi < 12; fi++) {
      var fa = fi * PI2 / 12;
      add(yoke, finGeo, M.baseAnod, C(fa) * 0.308, S(fa) * 0.308, 0, 0, 0, fa);
    }

    add(yoke, ringZ(0.245, 0.315, 0.030, 16, 0.005), M.aluMatte, 0, 0, 0.205);
    var earGeo = cyl(0.044, 0.044, 0.030, 12);
    var poleGeo = arcZ(0.198, 0.250, -0.64, 0.64, 0.315, 10, 0.005);
    var wedgeGeo = chamferBox(0.046, 0.024, 0.305, 0.003, 0.004);
    for (var mi = 0; mi < 4; mi++) {
      var ma = mi * HPI, ea = ma + PI * 0.25;
      add(yoke, earGeo, M.aluMatte, C(ea) * 0.320, S(ea) * 0.320, 0.205, HPI, 0, 0);
      addBolt(yoke, C(ea) * 0.320, S(ea) * 0.320, 0.190, 0.018, 0.022, -HPI, 0, 0);
      add(yoke, poleGeo, (mi % 2 === 0) ? M.magnetN : M.magnetS, 0, 0, 0.010, 0, 0, ma);
      add(yoke, wedgeGeo, M.brass, C(ea) * 0.228, S(ea) * 0.228, 0.010, 0, 0, ea);
      addBolt(yoke, C(ea) * 0.235, S(ea) * 0.235, -0.250, 0.016, 0.020, -HPI, 0, 0);
    }

    add(yoke, cyl(0.292, 0.280, 0.036, 16), M.steelDark, 0, 0, -0.233, HPI, 0, 0);
    add(yoke, cyl(0.105, 0.115, 0.024, 14), M.aluRaw, 0, 0, -0.256, HPI, 0, 0);

    // Side 2-pole power terminal block & twisted red/black power pair
    add(yoke, chamferBox(0.088, 0.115, 0.086, 0.005, 0.008), M.polymer, -0.325, -0.105, -0.08);
    var postGeo = cyl(0.016, 0.016, 0.030, 8);
    add(yoke, postGeo, M.brass, -0.372, -0.080, -0.08, 0, 0, HPI);
    add(yoke, postGeo, M.brass, -0.372, -0.132, -0.08, 0, 0, HPI);
    add(yoke, new THREE.TubeGeometry(new HelixCurve(0.011, 0.44, 5.5, 0, 'y'), 36, 0.0075, 6, false), M.wireRed, -0.340, -0.375, -0.08);
    add(yoke, new THREE.TubeGeometry(new HelixCurve(0.011, 0.44, 5.5, PI, 'y'), 36, 0.0075, 6, false), M.wireBlk, -0.340, -0.375, -0.08);
    add(yoke, chamferBox(0.068, 0.044, 0.056, 0.004, 0.006), M.polymer, -0.340, -0.605, -0.08);

    return { armature: armature, yoke: yoke };
  }

  // 9. ANGLE — Galvo Capacitive Butterfly Rotor & 4-Quadrant Stator Sensor
  function buildAngle() {
    var rotor = new THREE.Group();
    rotor.position.set(XG, YG, 0.655);

    add(rotor, ringZ(0.049, 0.082, 0.105, 14, 0.004), M.steel, 0, 0, -0.012);
    add(rotor, chamferBox(0.068, 0.046, 0.048, 0.003, 0.005), M.aluRaw, 0, 0.076, -0.028);
    add(rotor, box(0.009, 0.050, 0.052), M.baseDark, 0, 0.076, -0.028);
    addBolt(rotor, 0.034, 0.082, -0.028, 0.011, 0.014, 0, 0, -HPI);

    // 2-Wing Butterfly Capacitive Rotor Vane
    var rHub = 0.076, rTip = 0.194, wA = PI * 0.23;
    var vaneShape = new THREE.Shape();
    vaneShape.absarc(0, 0, rHub, wA, PI - wA, false);
    vaneShape.lineTo(C(PI - wA) * rTip, S(PI - wA) * rTip);
    vaneShape.absarc(0, 0, rTip, PI - wA, PI + wA, false);
    vaneShape.lineTo(C(PI + wA) * rHub, S(PI + wA) * rHub);
    vaneShape.absarc(0, 0, rHub, PI + wA, PI2 - wA, false);
    vaneShape.lineTo(C(PI2 - wA) * rTip, S(PI2 - wA) * rTip);
    vaneShape.absarc(0, 0, rTip, -wA, wA, false);
    vaneShape.closePath();
    var vaneHole = new THREE.Path();
    vaneHole.absarc(0, 0, 0.049, 0, PI2, true);
    vaneShape.holes.push(vaneHole);

    add(rotor, extZ(vaneShape, 0.018, 0.003, 14), M.brass, 0, 0, 0.032, 0, 0, GALVO_TILT * 0.5);
    add(rotor, cyl(0.068, 0.068, 0.014, 14), M.gold, 0, 0, 0.044, HPI, 0, 0);
    add(rotor, box(0.022, 0.036, 0.016), M.steel, 0, 0.196, 0.032);

    // 4-Quadrant Capacitive Stator PCB & EMI Shield Housing
    var stator = new THREE.Group();
    stator.position.set(XG, YG, 0.755);
    add(stator, cyl(0.214, 0.214, 0.026, 16), M.pcbGreen, 0, 0, 0, HPI, 0, 0);

    var quadGeo = arcZ(0.072, 0.186, 0.09, HPI - 0.09, 0.006, 10, 0.001);
    for (var qi = 0; qi < 4; qi++) add(stator, quadGeo, M.gold, 0, 0, -0.016, 0, 0, qi * HPI);
    add(stator, ringZ(0.194, 0.206, 0.006, 16, 0), M.gold, 0, 0, -0.016);
    add(stator, cyl(0.056, 0.056, 0.008, 12), M.gold, 0, 0, -0.016, HPI, 0, 0);

    addIc(stator, 0, 0, 0.014, 0.088, 0.020, 0.088, 5, 0).rotation.x = HPI;
    for (var si = 0; si < 6; si++) {
      var sa = si * PI / 3 + 0.3;
      addSmd(stator, C(sa) * 0.135, S(sa) * 0.135, 0.018, 0.032, 0.012, 0.016, 0, (si % 2 === 0) ? M.copperDark : M.polymer).rotation.set(HPI, 0, sa);
    }

    var capGeo = latheGeo([
      [0.222, -0.188], [0.258, -0.188], [0.258, 0.175], [0.238, 0.196],
      [0.068, 0.196], [0.068, 0.165], [0.214, 0.165], [0.222, 0.155], [0.222, -0.188]
    ], 16);
    capGeo.rotateX(HPI);
    add(stator, capGeo, M.aluMatte);
    add(stator, cyl(0.064, 0.064, 0.034, 12), M.brass, 0, 0, 0.186, HPI, 0, 0);
    add(stator, box(0.072, 0.014, 0.010), M.baseDark, 0, 0, 0.202);

    var sEarGeo = cyl(0.038, 0.038, 0.028, 12);
    for (var ei = 0; ei < 4; ei++) {
      var ea = ei * HPI + PI * 0.25;
      add(stator, sEarGeo, M.aluMatte, C(ea) * 0.278, S(ea) * 0.278, -0.174, HPI, 0, 0);
      addBolt(stator, C(ea) * 0.278, S(ea) * 0.278, -0.160, 0.015, 0.020, HPI, 0, 0);
    }

    add(stator, chamferBox(0.078, 0.078, 0.070, 0.005, 0.008), M.polymer, 0, -0.270, 0.055);
    addCable(stator, [[0, -0.308, 0.055], [0, -0.49, 0.11], [0, -0.74, 0.14], [0, -0.88, 0.14]], 0.015, M.wireGry, 18);
    add(stator, cyl(0.024, 0.024, 0.052, 10), M.baseDark, 0, -0.335, 0.068, 0.22, 0, 0);
    add(stator, chamferBox(0.064, 0.044, 0.052, 0.004, 0.006), M.polymer, 0, -0.89, 0.14);

    return { rotor: rotor, stator: stator };
  }

  // 10. MEMS — Comparative Side-Mounted MEMS Micromirror Chip Assembly
  function buildMems() {
    // Carrier Evaluation PCB, Fan-Out Traces & LCC Socket
    var pcb = new THREE.Group();
    pcb.position.set(XM, Y_PED, ZM);
    add(pcb, chamferBox(0.82, 0.042, 0.86, 0.005, 0.028), M.pcbGreen, 0, 0.025, 0);
    add(pcb, box(0.62, 0.004, 0.62), M.pcbDark, 0, 0.047, 0);

    var padRing = cyl(0.036, 0.036, 0.005, 12);
    for (var cx = -1; cx <= 1; cx += 2) {
      for (var cz = -1; cz <= 1; cz += 2) {
        add(pcb, padRing, M.gold, cx * 0.36, 0.047, cz * 0.38);
        addBolt(pcb, cx * 0.36, 0.049, cz * 0.38, 0.018, 0.018);
      }
    }

    add(pcb, frameGeo(0.652, 0.652, 0.024, 0.592, 0.592, 0.010, 0.042, 0.004, 8), M.polymer, 0, 0.068, 0);

    var trGeoX = box(0.062, 0.004, 0.014), trGeoZ = box(0.014, 0.004, 0.062);
    for (var ti = -2; ti <= 2; ti++) {
      var off = ti * 0.095;
      add(pcb, trGeoX, M.gold, 0.348, 0.047, off);
      add(pcb, trGeoX, M.gold, -0.348, 0.047, off);
      add(pcb, trGeoZ, M.gold, off, 0.047, 0.358);
      add(pcb, trGeoZ, M.gold, off, 0.047, -0.358);
    }

    add(pcb, chamferBox(0.062, 0.042, 0.44, 0.003, 0.005), M.ceramicPkg, 0.372, 0.067, 0);
    add(pcb, box(0.028, 0.016, 0.40), M.polymer, 0.356, 0.088, 0);
    var fpcPin = box(0.022, 0.012, 0.018);
    for (var fi = 0; fi < 8; fi++) add(pcb, fpcPin, M.gold, 0.398, 0.054, -0.175 + fi * 0.050);

    for (var si = 0; si < 4; si++) {
      addSmd(pcb, -0.21 + si * 0.14, 0.047, 0.388, 0.044, 0.018, 0.024, 0, (si % 2 === 0) ? M.copperDark : M.polymer);
      addSmd(pcb, -0.21 + si * 0.14, 0.047, -0.388, 0.044, 0.018, 0.024, 0, M.copperDark);
    }
    addIc(pcb, -0.362, 0.047, 0, 0.064, 0.020, 0.140, 4, 0);

    // Ceramic LCC Package + SOI Silicon MEMS Die (Mirror, Torsion Beams, Comb Drives)
    var dieGrp = new THREE.Group();
    dieGrp.position.set(XM, Y_PED + 0.050, ZM);

    add(dieGrp, chamferBox(0.580, 0.052, 0.580, 0.004, 0.012), M.ceramicPkg, 0, 0.026, 0);
    add(dieGrp, frameGeo(0.580, 0.580, 0.012, 0.432, 0.432, 0.008, 0.034, 0, 6), M.ceramicIn, 0, 0.069, 0);
    add(dieGrp, frameGeo(0.580, 0.580, 0.012, 0.494, 0.494, 0.008, 0.054, 0.003, 6), M.ceramicPkg, 0, 0.113, 0);
    add(dieGrp, frameGeo(0.562, 0.562, 0.010, 0.506, 0.506, 0.006, 0.005, 0, 6), M.gold, 0, 0.141, 0);

    var castGeo = cyl(0.015, 0.015, 0.082, 8);
    for (var ki = -2; ki <= 2; ki++) {
      var ko = ki * 0.095;
      add(dieGrp, castGeo, M.gold, 0.289, 0.044, ko);
      add(dieGrp, castGeo, M.gold, -0.289, 0.044, ko);
      add(dieGrp, castGeo, M.gold, ko, 0.044, 0.289);
      add(dieGrp, castGeo, M.gold, ko, 0.044, -0.289);
    }

    var padGeoX = box(0.024, 0.005, 0.030), padGeoZ = box(0.030, 0.005, 0.024);
    var diePadG = box(0.022, 0.004, 0.024), padOffs = [-0.14, -0.048, 0.048, 0.14];
    for (var bi = 0; bi < 4; bi++) {
      add(dieGrp, padGeoX, M.gold, -0.232, 0.088, padOffs[bi]);
      add(dieGrp, padGeoX, M.gold, 0.232, 0.088, padOffs[bi]);
      add(dieGrp, diePadG, M.gold, -0.192, 0.093, padOffs[bi]);
      add(dieGrp, diePadG, M.gold, 0.192, 0.093, padOffs[bi]);
    }
    for (var px = -1; px <= 1; px += 2) {
      for (var pz = -1; pz <= 1; pz += 2) {
        add(dieGrp, padGeoZ, M.gold, px * 0.08, 0.088, pz * 0.232);
        add(dieGrp, box(0.050, 0.004, 0.008), M.ceramicIn, px * 0.188, 0.093, pz * 0.115);
      }
    }

    // Etched SOI Silicon MEMS Micromirror Die
    add(dieGrp, box(0.424, 0.004, 0.424), M.gold, 0, 0.053, 0);
    add(dieGrp, box(0.328, 0.006, 0.328), M.siliconEtch, 0, 0.057, 0);
    add(dieGrp, frameGeo(0.420, 0.420, 0.006, 0.330, 0.330, 0.006, 0.038, 0, 6), M.silicon, 0, 0.073, 0);

    // Suspended Central Silicon Micromirror Plate
    var yDev = 0.086;
    var memsTilt = new THREE.Group();
    memsTilt.position.set(0, yDev, 0);
    memsTilt.rotation.z = 0.06;
    dieGrp.add(memsTilt);
    add(memsTilt, cyl(0.086, 0.086, 0.012, 16), M.silicon);
    add(memsTilt, cyl(0.080, 0.080, 0.004, 16), M.mirrorMems, 0, 0.007, 0);
    add(memsTilt, ringGeo(0.056, 0.072, 0.012, 16, 0.001), M.siliconEtch, 0, -0.011, 0);
    add(memsTilt, box(0.116, 0.008, 0.010), M.siliconEtch, 0, -0.010, 0);
    add(memsTilt, box(0.010, 0.008, 0.116), M.siliconEtch, 0, -0.010, 0);

    // Dual Folded / Serpentine Silicon Torsion Beams along +Z and -Z
    for (var ts = -1; ts <= 1; ts += 2) {
      addBoxes(dieGrp, M.silicon, [
        [0.010, 0.010, 0.022, 0, yDev, ts * 0.094],
        [0.046, 0.010, 0.007, 0, yDev, ts * 0.106],
        [0.007, 0.010, 0.026, -0.020, yDev, ts * 0.117],
        [0.007, 0.010, 0.026, 0.020, yDev, ts * 0.117],
        [0.046, 0.010, 0.007, 0, yDev, ts * 0.128],
        [0.009, 0.010, 0.042, 0, yDev, ts * 0.148],
        [0.026, 0.012, 0.012, 0, yDev, ts * 0.164]
      ]);
      add(dieGrp, box(0.020, 0.003, 0.008), M.gold, 0, yDev + 0.006, ts * 0.158);
    }

    // Interdigitated Electrostatic Comb-Drive Actuator Finger Arrays & 8 Arched Gold Wire-Bonds
    var fingerGeo = box(0.048, 0.011, 0.0055);
    var movSpineGeo = box(0.009, 0.012, 0.168), statBarGeo = box(0.012, 0.014, 0.184);
    var strutMid = box(0.018, 0.010, 0.010), strutEnd = box(0.026, 0.010, 0.009);
    var goldBar = box(0.010, 0.003, 0.172);
    for (var side = -1; side <= 1; side += 2) {
      add(memsTilt, movSpineGeo, M.silicon, side * 0.094, 0, 0);
      add(memsTilt, strutMid, M.silicon, side * 0.086, 0, 0);
      add(memsTilt, strutEnd, M.silicon, side * 0.082, 0, -0.052);
      add(memsTilt, strutEnd, M.silicon, side * 0.082, 0, 0.052);
      for (var mf = 0; mf < 8; mf++) add(memsTilt, fingerGeo, M.aluRaw, side * 0.122, 0, -0.070 + mf * 0.020);
      add(dieGrp, statBarGeo, M.silicon, side * 0.161, yDev, 0);
      add(dieGrp, goldBar, M.gold, side * 0.162, yDev + 0.008, 0);
      for (var sf = 0; sf < 9; sf++) add(dieGrp, fingerGeo, M.brass, side * 0.132, yDev, -0.080 + sf * 0.020);
      for (var wi = 0; wi < 4; wi++) {
        var wb = new ArchCurve(
          new THREE.Vector3(side * 0.192, 0.095, padOffs[wi]),
          new THREE.Vector3(side * 0.232, 0.090, padOffs[wi]),
          new THREE.Vector3(side * 0.004, 0.036, 0)
        );
        add(dieGrp, new THREE.TubeGeometry(wb, 10, 0.0028, 5, false), M.gold);
      }
    }

    // Hermetic Kovar Seal Frame & Anti-Reflective Optical Glass Window Lid
    var lid = new THREE.Group();
    lid.position.set(XM, Y_PED + 0.192, ZM);
    add(lid, frameGeo(0.580, 0.580, 0.012, 0.440, 0.440, 0.010, 0.036, 0.004, 8), M.steel, 0, 0.022, 0);
    add(lid, frameGeo(0.466, 0.466, 0.010, 0.422, 0.422, 0.008, 0.012, 0, 8), M.baseDark, 0, 0.041, 0);
    add(lid, cyl(0.018, 0.018, 0.006, 3), M.gold, -0.250, 0.045, -0.250, 0, PI * 0.25, 0);
    add(lid, chamferBox(0.452, 0.014, 0.452, 0.002, 0.006), M.glassAr, 0, 0.024, 0);

    return { pcb: pcb, die: dieGrp, lid: lid };
  }

  // Assemble all 10 required IDs with collision-free explosion vectors
  var motor = buildPmotor(), bearing = buildPbearing(), enc = buildEncoder();
  var galvoCoil = buildCoil(), galvoAngle = buildAngle(), memsSet = buildMems();

  var layout = [
    ['base', buildBase(), [0, -0.45, 0]],
    ['polygon', buildPolygon(), [-0.15, 1.78, 0]],
    ['pmotor', motor.rotor, [-0.15, 1.36, 0]],
    ['pmotor', motor.stator, [-0.15, 0.86, 0]],
    ['pbearing', bearing.upper, [-0.15, 0.16, 0]],
    ['pbearing', bearing.lower, [-0.15, -0.82, 0]],
    ['encoder', enc.wheel, [-0.15, -1.02, 0]],
    ['encoder', enc.head, [-0.15, -0.85, 0.62]],
    ['galvo', buildGalvo(), [0.05, 0.92, 0]],
    ['flexure', makeFlexurePivot(false), [0.05, 0.38, -0.38]],
    ['flexure', makeFlexurePivot(true), [0.05, 0.38, 0.38]],
    ['coil', galvoCoil.armature, [0.05, 0.38, -0.95]],
    ['coil', galvoCoil.yoke, [0.05, 0.38, -1.68]],
    ['angle', galvoAngle.rotor, [0.05, 0.38, 0.86]],
    ['angle', galvoAngle.stator, [0.05, 0.38, 1.52]],
    ['mems', memsSet.pcb, [0.78, 0.08, 0.05]],
    ['mems', memsSet.die, [0.78, 0.62, 0.05]],
    ['mems', memsSet.lid, [0.78, 1.18, 0.05]]
  ];
  for (var i = 0; i < layout.length; i++) {
    parts.push({ id: layout[i][0], obj: layout[i][1], ex: layout[i][2] });
  }

  return parts;
};
