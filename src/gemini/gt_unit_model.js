window.GEMINI_MODELS = window.GEMINI_MODELS || {};

window.GEMINI_MODELS.gt_unit = function (THREE) {
  'use strict';

  var PI = Math.PI;
  var TWO_PI = PI * 2;
  var CY = 0.08;
  var FLOOR_Y = -0.48;

  // --- Shared PBR Materials (paper / off-white friendly palette) ---
  var M = {
    castDark: new THREE.MeshStandardMaterial({ color: 0x3b4048, roughness: 0.60, metalness: 0.58 }),
    castMid:  new THREE.MeshStandardMaterial({ color: 0x575f69, roughness: 0.50, metalness: 0.66 }),
    steel:    new THREE.MeshStandardMaterial({ color: 0x7e8791, roughness: 0.36, metalness: 0.78 }),
    bright:   new THREE.MeshStandardMaterial({ color: 0xb2bac2, roughness: 0.24, metalness: 0.88 }),
    darkIron: new THREE.MeshStandardMaterial({ color: 0x262a30, roughness: 0.72, metalness: 0.45 }),
    alloyHot: new THREE.MeshStandardMaterial({ color: 0x6c635b, roughness: 0.42, metalness: 0.74 }),
    copper:   new THREE.MeshStandardMaterial({ color: 0xb86a38, roughness: 0.30, metalness: 0.86 }),
    bronze:   new THREE.MeshStandardMaterial({ color: 0x9e7444, roughness: 0.34, metalness: 0.82 }),
    brass:    new THREE.MeshStandardMaterial({ color: 0xc49c48, roughness: 0.28, metalness: 0.84 }),
    red:      new THREE.MeshStandardMaterial({ color: 0xc83c28, roughness: 0.42, metalness: 0.22 }),
    panel:    new THREE.MeshStandardMaterial({ color: 0x8d959e, roughness: 0.54, metalness: 0.36 })
  };

  // --- Custom 3D Curve (ES6 class extends THREE.Curve) ---
  class ElbowCurve3D extends THREE.Curve {
    constructor(pts) {
      super();
      this.pts = pts;
      this.lens = [0];
      var total = 0;
      for (var i = 1; i < pts.length; i++) {
        total += pts[i].distanceTo(pts[i - 1]);
        this.lens.push(total);
      }
      this.total = total || 1;
    }
    getPoint(t, target) {
      var out = target || new THREE.Vector3();
      var d = Math.max(0, Math.min(1, t)) * this.total;
      for (var i = 1; i < this.pts.length; i++) {
        if (d <= this.lens[i] || i === this.pts.length - 1) {
          var seg = this.lens[i] - this.lens[i - 1];
          var u = seg > 1e-6 ? (d - this.lens[i - 1]) / seg : 0;
          return out.lerpVectors(this.pts[i - 1], this.pts[i], u);
        }
      }
      return out.copy(this.pts[this.pts.length - 1]);
    }
  }

  class SmoothPipeCurve extends THREE.Curve {
    constructor(pts) {
      super();
      this.spline = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.35);
    }
    getPoint(t, target) {
      return this.spline.getPoint(t, target);
    }
  }

  // --- Geometry & Assembly Helpers ---
  function addMesh(parent, geo, mat, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(geo, mat);
    if (x || y || z) m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    parent.add(m);
    return m;
  }

  function box(parent, w, h, d, mat, x, y, z, rx, ry, rz) {
    return addMesh(parent, new THREE.BoxGeometry(w, h, d), mat, x, y, z, rx, ry, rz);
  }

  function cylX(parent, rL, rR, len, seg, mat, x, y, z, open) {
    var g = new THREE.CylinderGeometry(rR, rL, len, seg || 14, 1, !!open);
    return addMesh(parent, g, mat, x, y, z, 0, 0, -PI / 2);
  }

  function cylY(parent, rT, rB, len, seg, mat, x, y, z, open) {
    var g = new THREE.CylinderGeometry(rT, rB, len, seg || 12, 1, !!open);
    return addMesh(parent, g, mat, x, y, z);
  }

  function cylZ(parent, rF, rB, len, seg, mat, x, y, z, open) {
    var g = new THREE.CylinderGeometry(rF, rB, len, seg || 12, 1, !!open);
    return addMesh(parent, g, mat, x, y, z, PI / 2, 0, 0);
  }

  function ringX(parent, R, r, rSeg, tSeg, mat, x, y, z, arc, flipLower) {
    var g = new THREE.TorusGeometry(R, r, rSeg || 8, tSeg || 20, arc || TWO_PI);
    return addMesh(parent, g, mat, x, y, z, flipLower ? PI : 0, PI / 2, 0);
  }

  function latheX(parent, pts2d, seg, mat, phiStart, phiLen, x, y, z) {
    var v2 = [];
    for (var i = 0; i < pts2d.length; i++) {
      v2.push(new THREE.Vector2(pts2d[i][0], pts2d[i][1]));
    }
    var g = new THREE.LatheGeometry(v2, seg || 14, phiStart || 0, phiLen || TWO_PI);
    return addMesh(parent, g, mat, x || 0, y || 0, z || 0, 0, 0, -PI / 2);
  }

  // Thick-walled half-shell along X: outerPts & innerPts are [[r, x], ...] from xMin to xMax
  function halfShellX(parent, outerPts, innerPts, seg, mat, isUpper, yOff) {
    var loop = [];
    var i;
    for (i = 0; i < outerPts.length; i++) loop.push(outerPts[i]);
    for (i = innerPts.length - 1; i >= 0; i--) loop.push(innerPts[i]);
    loop.push(outerPts[0]);
    var phiStart = isUpper ? PI : 0;
    return latheX(parent, loop, seg || 14, mat, phiStart, PI, 0, yOff !== undefined ? yOff : CY, 0);
  }

  // Bolt ring around X-axis
  function boltRingX(parent, x, y, z, R, count, rBolt, lenBolt, mat, startAng, spanAng) {
    var geo = new THREE.CylinderGeometry(rBolt, rBolt, lenBolt, 6);
    var a0 = startAng || 0;
    var sp = spanAng || TWO_PI;
    var full = Math.abs(sp - TWO_PI) < 1e-4;
    for (var i = 0; i < count; i++) {
      var a = full ? a0 + (i / count) * sp : a0 + (i / Math.max(1, count - 1)) * sp;
      addMesh(parent, geo, mat || M.bright, x, y + Math.sin(a) * R, z + Math.cos(a) * R, 0, 0, -PI / 2);
    }
  }

  // Row of vertical bolts along X
  function boltRowX(parent, x0, x1, y, z, count, rBolt, hBolt, mat) {
    var geo = new THREE.CylinderGeometry(rBolt, rBolt, hBolt, 6);
    for (var i = 0; i < count; i++) {
      var u = count > 1 ? i / (count - 1) : 0.5;
      addMesh(parent, geo, mat || M.bright, x0 + (x1 - x0) * u, y, z);
    }
  }

  // Smooth pipe along 3D control points
  function pipe(parent, ptsArr, r, segs, mat, linear) {
    var vecs = [];
    for (var i = 0; i < ptsArr.length; i++) {
      vecs.push(new THREE.Vector3(ptsArr[i][0], ptsArr[i][1], ptsArr[i][2]));
    }
    var curve = linear ? new ElbowCurve3D(vecs) : new SmoothPipeCurve(vecs);
    var g = new THREE.TubeGeometry(curve, segs || 14, r, 8, false);
    return addMesh(parent, g, mat);
  }

  // Extruded chamfered plate in XY plane centered on Z
  function chamferPlateZ(parent, w, h, depth, bev, mat, x, y, z, rx, ry, rz) {
    var hw = w / 2, hh = h / 2, c = Math.min(bev || 0.015, hw * 0.3, hh * 0.3);
    var s = new THREE.Shape();
    s.moveTo(-hw + c, -hh);
    s.lineTo(hw - c, -hh);
    s.lineTo(hw, -hh + c);
    s.lineTo(hw, hh - c);
    s.lineTo(hw - c, hh);
    s.lineTo(-hw + c, hh);
    s.lineTo(-hw, hh - c);
    s.lineTo(-hw, -hh + c);
    s.closePath();
    var g = new THREE.ExtrudeGeometry(s, { depth: depth, bevelEnabled: false });
    g.translate(0, 0, -depth / 2);
    return addMesh(parent, g, mat, x, y, z, rx, ry, rz);
  }

  // Compact valve with vermilion handwheel
  function addValve(parent, x, y, z, scale, axis) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    var s = scale || 1;
    cylX(g, 0.024 * s, 0.024 * s, 0.075 * s, 10, M.castMid, 0, 0, 0);
    cylX(g, 0.036 * s, 0.036 * s, 0.012 * s, 10, M.steel, -0.036 * s, 0, 0);
    cylX(g, 0.036 * s, 0.036 * s, 0.012 * s, 10, M.steel, 0.036 * s, 0, 0);
    cylY(g, 0.014 * s, 0.018 * s, 0.055 * s, 8, M.brass, 0, 0.036 * s, 0);
    cylY(g, 0.006 * s, 0.006 * s, 0.035 * s, 8, M.bright, 0, 0.072 * s, 0);
    addMesh(g, new THREE.TorusGeometry(0.032 * s, 0.0055 * s, 6, 12), M.red, 0, 0.088 * s, 0, PI / 2, 0, 0);
    box(g, 0.060 * s, 0.006 * s, 0.006 * s, M.red, 0, 0.088 * s, 0);
    box(g, 0.006 * s, 0.006 * s, 0.060 * s, M.red, 0, 0.088 * s, 0);
    if (axis === 'z') g.rotation.y = PI / 2;
    else if (axis === 'y') g.rotation.z = PI / 2;
    parent.add(g);
    return g;
  }

  // Dial pressure gauge
  function addGauge(parent, x, y, z, ry) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    if (ry) g.rotation.y = ry;
    cylY(g, 0.006, 0.006, 0.026, 6, M.brass, 0, -0.022, 0);
    cylZ(g, 0.022, 0.022, 0.014, 12, M.brass, 0, 0, 0);
    cylZ(g, 0.018, 0.018, 0.004, 12, M.bright, 0, 0, 0.007);
    box(g, 0.003, 0.014, 0.003, M.red, 0.003, 0.003, 0.010, 0, 0, -0.5);
    parent.add(g);
    return g;
  }

  // Shared aerodynamic blade geometry (tapered thin airfoil-like box)
  function makeBladeGeo(span, chord, thick) {
    var s = new THREE.Shape();
    var hc = chord * 0.5, ht = thick * 0.5;
    s.moveTo(-hc, 0);
    s.quadraticCurveTo(-hc * 0.25, ht * 1.35, hc, 0);
    s.quadraticCurveTo(-hc * 0.15, -ht * 0.65, -hc, 0);
    var g = new THREE.ExtrudeGeometry(s, { depth: span, bevelEnabled: false, curveSegments: 3 });
    g.rotateX(-PI / 2); // span along +Y, chord along X, camber along Z
    return g;
  }

  // Helper: Compressor & turbine radial profiles (shared by rotor, comp, turb, casing for exact clearance)
  function compHubR(u) { return 0.145 + u * 0.052; }
  function compTipR(u) { return 0.322 - u * 0.036; }
  function turbHubR(u) { return 0.166 - u * 0.016; }
  function turbTipR(u) { return 0.308 + u * 0.078; }

  var COMP_X0 = -0.46, COMP_X1 = 0.16;
  var COMB_X0 = 0.16,  COMB_X1 = 0.51;
  var TURB_X0 = 0.51,  TURB_X1 = 0.92;

  var parts = [];

  // =========================================================================
  // 1. ROTOR (转子) — Continuous single shaft: coupling, journals, 8 comp stages,
  //    central torque tube, 3 copper-bronze turbine stages
  // =========================================================================
  function buildRotor() {
    var g = new THREE.Group();

    // Main shaft spine from generator coupling (-1.13) to rear journal (+1.07)
    cylX(g, 0.060, 0.060, 0.24, 14, M.bright, -1.00, CY, 0); // front journal & coupling neck
    cylX(g, 0.074, 0.088, 0.42, 14, M.steel, -0.67, CY, 0);  // inlet shaft transition

    // Flexible diaphragm coupling flange at cold end (-1.13)
    cylX(g, 0.132, 0.132, 0.026, 16, M.steel, -1.115, CY, 0);
    cylX(g, 0.105, 0.105, 0.020, 14, M.castMid, -1.092, CY, 0);
    boltRingX(g, -1.115, CY, 0, 0.108, 10, 0.008, 0.036, M.bright);

    // Thrust collar inside front bearing (-0.98)
    cylX(g, 0.102, 0.102, 0.024, 14, M.bright, -0.985, CY, 0);
    cylX(g, 0.074, 0.074, 0.016, 12, M.bronze, -0.962, CY, 0);
    cylX(g, 0.074, 0.074, 0.016, 12, M.bronze, -1.008, CY, 0);

    // Front labyrinth seal teeth
    for (var s0 = 0; s0 < 4; s0++) {
      cylX(g, 0.095, 0.095, 0.006, 14, M.bright, -0.52 + s0 * 0.014, CY, 0);
    }

    // 8 Axial Compressor Rotor Stages
    var nComp = 8;
    for (var i = 0; i < nComp; i++) {
      var u = i / (nComp - 1);
      var sx = -0.42 + i * 0.078;
      var rHub = compHubR(u);
      var rTip = compTipR(u);
      var span = rTip - rHub;
      var chord = 0.028 - u * 0.006;

      // Forged compressor disc with stepped rim
      cylX(g, rHub * 0.90, rHub * 0.90, 0.044, 16, M.steel, sx, CY, 0);
      cylX(g, rHub, rHub, 0.032, 16, M.bright, sx, CY, 0);
      if (i < nComp - 1) {
        cylX(g, rHub * 0.82, compHubR((i + 1) / (nComp - 1)) * 0.82, 0.046, 14, M.castMid, sx + 0.039, CY, 0);
      }

      // 18 compressor blades per stage
      var bCount = i < 4 ? 18 : 20;
      var bGeo = makeBladeGeo(span, chord, 0.0055);
      var twist = 0.42 + u * 0.18;
      for (var b = 0; b < bCount; b++) {
        var ang = (b / bCount) * TWO_PI + i * 0.17;
        var pivot = new THREE.Group();
        pivot.position.set(sx, CY, 0);
        pivot.rotation.x = ang;
        var bm = new THREE.Mesh(bGeo, M.bright);
        bm.position.set(0, rHub - 0.004, 0);
        bm.rotation.y = twist;
        pivot.add(bm);
        g.add(pivot);
      }
    }

    // Compressor front & rear tie-bolt heads
    boltRingX(g, -0.445, CY, 0, 0.105, 8, 0.009, 0.016, M.bright);

    // Central hollow torque tube through combustor section (0.16..0.51)
    cylX(g, 0.146, 0.146, 0.35, 16, M.alloyHot, 0.335, CY, 0);
    cylX(g, 0.172, 0.152, 0.045, 16, M.steel, 0.185, CY, 0);
    cylX(g, 0.152, 0.168, 0.045, 16, M.alloyHot, 0.485, CY, 0);
    // Labyrinth seal ridges & cooling air transfer holes on torque tube
    for (var k = 0; k < 6; k++) {
      cylX(g, 0.155, 0.155, 0.007, 16, M.bright, 0.23 + k * 0.042, CY, 0);
    }
    boltRingX(g, 0.195, CY, 0, 0.158, 12, 0.007, 0.016, M.copper);
    boltRingX(g, 0.475, CY, 0, 0.158, 12, 0.007, 0.016, M.copper);

    // 3 Heavy-Duty Axial Turbine Rotor Stages (copper/bronze high-temp alloy)
    var turbXs = [0.585, 0.725, 0.865];
    for (var t = 0; t < 3; t++) {
      var tu = t / 2;
      var tx = turbXs[t];
      var tHub = turbHubR(tu);
      var tTip = turbTipR(tu);
      var tSpan = tTip - tHub;
      var tChord = 0.036 + tu * 0.006;

      // Heavy forged turbine disc with heat-shield side plates & cooling holes
      cylX(g, tHub * 0.88, tHub * 0.88, 0.058, 16, M.alloyHot, tx, CY, 0);
      cylX(g, tHub, tHub, 0.042, 16, M.bronze, tx, CY, 0);
      boltRingX(g, tx - 0.030, CY, 0, tHub * 0.66, 10, 0.008, 0.010, M.copper);
      if (t < 2) {
        cylX(g, tHub * 0.76, turbHubR((t + 1) / 2) * 0.76, 0.084, 14, M.castDark, tx + 0.070, CY, 0);
      }

      // 20 high-temp turbine blades with root platforms & tip shroud
      var tbCount = 20;
      var tbGeo = makeBladeGeo(tSpan, tChord, 0.0085);
      var tMat = t === 0 ? M.copper : M.bronze;
      for (var tb = 0; tb < tbCount; tb++) {
        var tang = (tb / tbCount) * TWO_PI + t * 0.14;
        var tp = new THREE.Group();
        tp.position.set(tx, CY, 0);
        tp.rotation.x = tang;
        var tbm = new THREE.Mesh(tbGeo, tMat);
        tbm.position.set(0, tHub - 0.004, 0);
        tbm.rotation.y = -0.48 - tu * 0.10;
        tp.add(tbm);
        // Fir-tree root platform block
        box(tp, tChord * 0.92, 0.014, 0.022, M.alloyHot, 0, tHub + 0.002, 0);
        g.add(tp);
      }
      // Interlocked tip shroud band on stage 2 & 3
      if (t >= 1) {
        cylX(g, tTip + 0.003, tTip + 0.003, tChord * 0.72, 18, M.bronze, tx, CY, 0, true);
      }
    }

    // Rear turbine stub shaft & bearing journal (+0.90..+1.09)
    cylX(g, 0.120, 0.066, 0.065, 14, M.alloyHot, 0.925, CY, 0);
    cylX(g, 0.062, 0.062, 0.155, 14, M.bright, 1.025, CY, 0);
    cylX(g, 0.078, 0.062, 0.020, 12, M.steel, 1.105, CY, 0);

    return g;
  }

  parts.push({ id: 'rotor', obj: buildRotor(), ex: [0, 0, 0] });

  // =========================================================================
  // 2. COMP (压气机) — Horizontally split upper & lower stator vane carriers,
  //    9 interleaved stator rows, VSV unison rings, linkages & bleed manifolds
  // =========================================================================
  function buildCompHalf(isUpper) {
    var g = new THREE.Group();
    var sign = isUpper ? 1 : -1;

    // Thick-walled tapered stator carrier half-shell
    var rIn0 = compTipR(0) + 0.008, rOut0 = rIn0 + 0.034;
    var rIn1 = compTipR(1) + 0.008, rOut1 = rIn1 + 0.034;
    halfShellX(g,
      [[rOut0, COMP_X0], [rOut1, COMP_X1]],
      [[rIn0, COMP_X0], [rIn1, COMP_X1]],
      14, M.castMid, isUpper
    );

    // End positioning flanges on carrier
    halfShellX(g,
      [[rOut0 + 0.014, COMP_X0], [rOut0 + 0.014, COMP_X0 + 0.022]],
      [[rIn0, COMP_X0], [rIn0, COMP_X0 + 0.022]],
      14, M.steel, isUpper
    );
    halfShellX(g,
      [[rOut1 + 0.014, COMP_X1 - 0.022], [rOut1 + 0.014, COMP_X1]],
      [[rIn1, COMP_X1 - 0.022], [rIn1, COMP_X1]],
      14, M.steel, isUpper
    );

    // Horizontal split flange strips on +Z and -Z edges
    for (var s = -1; s <= 1; s += 2) {
      var rAvg = (rOut0 + rOut1) * 0.5;
      box(g, COMP_X1 - COMP_X0, 0.018, 0.044, M.steel, (COMP_X0 + COMP_X1) * 0.5, CY + sign * 0.010, s * (rAvg + 0.008));
      boltRowX(g, COMP_X0 + 0.04, COMP_X1 - 0.04, CY + sign * 0.022, s * (rAvg + 0.014), 7, 0.006, 0.012, M.bright);
    }

    // 9 Interleaved stator vane rows (IGV + 7 intermediate + EGV)
    for (var r = 0; r < 9; r++) {
      var u = r / 8;
      var rx = -0.458 + r * 0.077;
      var rHub = compHubR(u) + 0.007;
      var rTip = compTipR(u) + 0.010;
      var vSpan = rTip - rHub;
      var vChord = 0.022 - u * 0.004;
      var vGeo = makeBladeGeo(vSpan, vChord, 0.0045);

      // Inner diaphragm shroud half-ring
      halfShellX(g,
        [[rHub + 0.008, rx - 0.012], [rHub + 0.008, rx + 0.012]],
        [[rHub, rx - 0.012], [rHub, rx + 0.012]],
        12, M.steel, isUpper
      );

      // 9 vanes per half-ring (18 full circle)
      var vCount = 9;
      for (var v = 0; v < vCount; v++) {
        var frac = (v + 0.5) / vCount;
        var ang = isUpper ? (frac * PI) : (-frac * PI); // sin(ang) > 0 for upper
        var vp = new THREE.Group();
        vp.position.set(rx, CY, 0);
        vp.rotation.x = ang - PI / 2; // local +Y aligns with (cos, sin)
        var vm = new THREE.Mesh(vGeo, r === 0 ? M.brass : M.steel);
        vm.position.set(0, rHub, 0);
        vm.rotation.y = -0.36;
        vp.add(vm);
        g.add(vp);
      }

      // Variable Stator Vane (VSV) unison rings & linkage levers on first 3 rows
      if (r < 3) {
        var rRing = rTip + 0.036;
        ringX(g, rRing, 0.0075, 6, 16, M.brass, rx, CY, 0, PI, !isUpper);
        for (var lv = 0; lv < 6; lv++) {
          var la = (lv + 0.5) / 6 * PI;
          var ly = CY + sign * Math.sin(la) * rRing;
          var lz = Math.cos(la) * rRing;
          box(g, 0.018, 0.008, 0.008, M.red, rx + 0.008, ly, lz);
        }
      }
    }

    // External VSV torque shaft & bleed-air manifold arc on upper half
    if (isUpper) {
      cylX(g, 0.009, 0.009, 0.24, 8, M.bright, -0.35, CY + 0.375, 0.14);
      box(g, 0.042, 0.026, 0.026, M.red, -0.44, CY + 0.375, 0.14);
      ringX(g, rOut1 + 0.012, 0.014, 8, 16, M.copper, -0.04, CY, 0, PI, false);
    } else {
      ringX(g, rOut1 + 0.012, 0.014, 8, 16, M.copper, -0.04, CY, 0, PI, true);
    }

    return g;
  }

  parts.push({ id: 'comp', obj: buildCompHalf(true),  ex: [-0.05,  0.56, 0] });
  parts.push({ id: 'comp', obj: buildCompHalf(false), ex: [-0.05, -0.46, 0] });

  // =========================================================================
  // 3. COMB (燃烧室) — 10 can-annular combustor barrels ringing the mid-body,
  //    copper flame liners, transition ducts, fuel nozzles, cross-flame tubes,
  //    split into upper 5 cans & lower 5 cans
  // =========================================================================
  function buildCombHalf(isUpper) {
    var g = new THREE.Group();
    var totalCans = 10;
    var R_CAN = 0.348;

    // Half fuel gas supply ring manifold (copper)
    ringX(g, R_CAN + 0.068, 0.014, 8, 20, M.copper, COMB_X0 + 0.035, CY, 0, PI, !isUpper);
    // Secondary pilot fuel manifold ring (brass)
    ringX(g, R_CAN + 0.046, 0.008, 6, 18, M.brass, COMB_X0 + 0.012, CY, 0, PI, !isUpper);

    for (var i = 0; i < totalCans; i++) {
      var ang = ((i + 0.5) / totalCans) * TWO_PI; // avoids exact 0 and PI split plane!
      var sinA = Math.sin(ang);
      if (isUpper && sinA < 0) continue;
      if (!isUpper && sinA >= 0) continue;

      var cosA = Math.cos(ang);
      var canG = new THREE.Group();
      canG.position.set(0, CY, 0);
      canG.rotation.x = ang; // local +Z is radial outward! (Wait: rotX(a) maps (0,0,1) -> (0,-sinA,cosA))

      // Compute exact world center directly to avoid rotation sign confusion:
      var cg = new THREE.Group();
      var cy = CY + sinA * R_CAN;
      var cz = cosA * R_CAN;
      cg.position.set(0.325, cy, cz);
      // Orient radial-outward vector (0, sinA, cosA)
      var tiltGroup = new THREE.Group();
      tiltGroup.position.set(0, CY, 0);
      // Rotate around X so local +Y points along (0, sinA, cosA):
      // rotX(theta) maps (0,1,0) -> (0, cos(theta), sin(theta))
      var rotXAng = Math.atan2(cosA, sinA);
      tiltGroup.rotation.x = rotXAng;

      // Now inside tiltGroup: local +X is axial, local +Y is radial outward!
      var cSub = new THREE.Group();
      cSub.position.set(0.315, R_CAN, 0);
      cSub.rotation.z = -0.14; // slight inward cant toward turbine inlet

      // Outer pressure casing barrel (metallic cast steel)
      cylX(cSub, 0.056, 0.054, 0.22, 12, M.castMid, 0, 0, 0);
      // Cooling louvers / stiffening rings on barrel
      cylX(cSub, 0.062, 0.062, 0.014, 12, M.steel, -0.055, 0, 0);
      cylX(cSub, 0.062, 0.062, 0.014, 12, M.steel, 0.045, 0, 0);

      // Front bolted end-cover flange & fuel nozzle head
      cylX(cSub, 0.068, 0.068, 0.016, 12, M.steel, -0.112, 0, 0);
      boltRingX(cSub, -0.118, 0, 0, 0.056, 6, 0.005, 0.014, M.bright);
      cylX(cSub, 0.040, 0.046, 0.032, 10, M.castDark, -0.132, 0, 0);

      // 3-nozzle DLN (Dry Low NOx) fuel injector cluster + vermilion pilot valve
      for (var n = 0; n < 3; n++) {
        var na = (n / 3) * TWO_PI;
        cylX(cSub, 0.009, 0.009, 0.026, 6, M.brass, -0.152, Math.sin(na) * 0.020, Math.cos(na) * 0.020);
      }
      cylX(cSub, 0.013, 0.013, 0.028, 8, M.red, -0.154, 0, 0);

      // Inner copper flame liner peeking out at transition end
      cylX(cSub, 0.042, 0.038, 0.068, 12, M.copper, 0.128, 0, 0);

      // Rear mounting flange + transition duct curving down into turbine inlet
      cylX(cSub, 0.064, 0.064, 0.014, 12, M.alloyHot, 0.112, 0, 0);
      tiltGroup.add(cSub);

      // Transition piece from can rear (x=0.43, r=R_CAN-0.015) to turbine inlet (x=0.505, r=0.255)
      pipe(tiltGroup, [
        [0.425, R_CAN - 0.016, 0],
        [0.468, R_CAN - 0.045, 0],
        [0.502, 0.252, 0]
      ], 0.036, 8, M.alloyHot, false);

      // Fuel pigtail tube connecting main copper manifold ring to nozzle head
      pipe(tiltGroup, [
        [COMB_X0 + 0.035, R_CAN + 0.068, 0],
        [COMB_X0 - 0.008, R_CAN + 0.056, 0],
        [0.165, R_CAN + 0.018, 0]
      ], 0.007, 8, M.copper, false);

      // Spark igniter / flame detector boss on top of can
      cylY(tiltGroup, 0.009, 0.011, 0.036, 6, M.red, 0.285, R_CAN + 0.064, 0);

      g.add(tiltGroup);

      // Cross-flame interconnecting tube to next can within the same half
      var nextI = i + 1;
      if (nextI < totalCans) {
        var nextAng = ((nextI + 0.5) / totalCans) * TWO_PI;
        if ((isUpper && Math.sin(nextAng) >= 0) || (!isUpper && Math.sin(nextAng) < 0)) {
          pipe(g, [
            [0.34, CY + sinA * R_CAN, cosA * R_CAN],
            [0.34, CY + Math.sin((ang + nextAng) * 0.5) * (R_CAN + 0.014), Math.cos((ang + nextAng) * 0.5) * (R_CAN + 0.014)],
            [0.34, CY + Math.sin(nextAng) * R_CAN, Math.cos(nextAng) * R_CAN]
          ], 0.012, 6, M.copper, false);
        }
      }
    }

    // Manifold isolation valve & flange on upper half
    if (isUpper) {
      addValve(g, COMB_X0 + 0.035, CY + R_CAN + 0.072, 0, 0.85, 'z');
    }

    return g;
  }

  parts.push({ id: 'comb', obj: buildCombHalf(true),  ex: [0.06,  0.65, 0] });
  parts.push({ id: 'comb', obj: buildCombHalf(false), ex: [0.06, -0.55, 0] });

  // =========================================================================
  // 4. TURB (透平) — Horizontally split high-temp turbine stator blade rings,
  //    3 nozzle guide vane rows, thermal barrier liners, cooling air pipes
  // =========================================================================
  function buildTurbHalf(isUpper) {
    var g = new THREE.Group();
    var sign = isUpper ? 1 : -1;

    var rIn0 = turbTipR(0) + 0.008, rOut0 = rIn0 + 0.038;
    var rIn1 = turbTipR(1) + 0.008, rOut1 = rIn1 + 0.038;

    // Expanding high-temp stator blade carrier half-shell
    halfShellX(g,
      [[rOut0, TURB_X0], [rOut1, TURB_X1]],
      [[rIn0, TURB_X0], [rIn1, TURB_X1]],
      14, M.alloyHot, isUpper
    );

    // Circumferential cooling-air distribution channels
    for (var c = 0; c < 3; c++) {
      var cu = c / 2;
      var cx = 0.545 + c * 0.140;
      var cr = rOut0 + (rOut1 - rOut0) * cu + 0.010;
      halfShellX(g,
        [[cr + 0.014, cx - 0.016], [cr + 0.014, cx + 0.016]],
        [[cr - 0.006, cx - 0.016], [cr - 0.006, cx + 0.016]],
        14, M.castDark, isUpper
      );
    }

    // Horizontal split flanges + high-temp bolts
    for (var s = -1; s <= 1; s += 2) {
      var rAvg = (rOut0 + rOut1) * 0.5;
      box(g, TURB_X1 - TURB_X0, 0.020, 0.048, M.alloyHot, (TURB_X0 + TURB_X1) * 0.5, CY + sign * 0.011, s * (rAvg + 0.008));
      boltRowX(g, TURB_X0 + 0.04, TURB_X1 - 0.04, CY + sign * 0.024, s * (rAvg + 0.014), 5, 0.007, 0.014, M.brass);
    }

    // 3 Turbine Nozzle Guide Vane (NGV) rows interleaved with rotor discs
    var ngvXs = [0.525, 0.655, 0.795];
    for (var n = 0; n < 3; n++) {
      var nu = n / 2;
      var nx = ngvXs[n];
      var nHub = turbHubR(nu) + 0.007;
      var nTip = turbTipR(nu) + 0.010;
      var nSpan = nTip - nHub;
      var nChord = 0.032 + nu * 0.006;
      var nGeo = makeBladeGeo(nSpan, nChord, 0.0085);

      // Inner nozzle diaphragm half-ring (copper/bronze)
      halfShellX(g,
        [[nHub + 0.012, nx - 0.018], [nHub + 0.012, nx + 0.018]],
        [[nHub, nx - 0.018], [nHub, nx + 0.018]],
        12, M.bronze, isUpper
      );

      // 9 nozzle vanes per half-ring (18 full circle)
      var vCount = 9;
      for (var v = 0; v < vCount; v++) {
        var frac = (v + 0.5) / vCount;
        var ang = isUpper ? (frac * PI) : (-frac * PI);
        var vp = new THREE.Group();
        vp.position.set(nx, CY, 0);
        vp.rotation.x = ang - PI / 2;
        var vm = new THREE.Mesh(nGeo, n === 0 ? M.copper : M.bronze);
        vm.position.set(0, nHub, 0);
        vm.rotation.y = 0.48;
        vp.add(vm);
        g.add(vp);
      }
    }

    // External stage-1/2 cooling-air jumper pipes
    var rPipe = rOut1 + 0.018;
    for (var p = 0; p < 2; p++) {
      var pz = (p === 0 ? 1 : -1) * 0.24;
      var py = CY + sign * Math.sqrt(Math.max(0.02, rPipe * rPipe - pz * pz));
      pipe(g, [
        [0.535, py, pz],
        [0.655, py + sign * 0.024, pz * 1.04],
        [0.795, py + sign * 0.018, pz * 1.06]
      ], 0.010, 10, M.copper, false);
    }

    return g;
  }

  parts.push({ id: 'turb', obj: buildTurbHalf(true),  ex: [0.18,  0.56, 0] });
  parts.push({ id: 'turb', obj: buildTurbHalf(false), ex: [0.18, -0.46, 0] });

  // =========================================================================
  // 5. CASING (气缸) — Horizontally split heavy cast-steel outer pressure casing
  //    Upper half lifts off cleanly to reveal compressor, combustor & turbine!
  // =========================================================================
  function buildCasingHalf(isUpper) {
    var g = new THREE.Group();
    var sign = isUpper ? 1 : -1;

    var cIn0 = compTipR(0) + 0.048, cOut0 = cIn0 + 0.036; // ~0.370 / 0.406
    var cIn1 = compTipR(1) + 0.048, cOut1 = cIn1 + 0.036; // ~0.334 / 0.370
    var tIn0 = turbTipR(0) + 0.052, tOut0 = tIn0 + 0.038; // ~0.360 / 0.398
    var tIn1 = turbTipR(1) + 0.052, tOut1 = tIn1 + 0.038; // ~0.438 / 0.476

    // Compressor outer casing half-shell (-0.48..+0.16)
    halfShellX(g,
      [[cOut0, -0.48], [cOut1, 0.16]],
      [[cIn0, -0.48], [cIn1, 0.16]],
      16, M.castDark, isUpper
    );

    // Combustor inner wrapper drum (0.16..0.51) — nests cleanly inside the ring of 10 combustor cans!
    halfShellX(g,
      [[0.242, 0.16], [0.242, 0.51]],
      [[0.196, 0.16], [0.196, 0.51]],
      16, M.castMid, isUpper
    );
    // Bulkhead flanges connecting compressor & turbine casings to combustor wrapper
    halfShellX(g,
      [[cOut1 + 0.028, 0.145], [cOut1 + 0.028, 0.172]],
      [[0.196, 0.145], [0.196, 0.172]],
      16, M.steel, isUpper
    );
    halfShellX(g,
      [[tOut0 + 0.028, 0.498], [tOut0 + 0.028, 0.525]],
      [[0.196, 0.498], [0.196, 0.525]],
      16, M.steel, isUpper
    );

    // Turbine outer casing half-shell (+0.51..+0.92)
    halfShellX(g,
      [[tOut0, 0.51], [tOut1, 0.92]],
      [[tIn0, 0.51], [tIn1, 0.92]],
      16, M.alloyHot, isUpper
    );

    // Front inlet mating flange (-0.48) & rear exhaust mating flange (+0.92)
    halfShellX(g,
      [[cOut0 + 0.042, -0.48], [cOut0 + 0.042, -0.452]],
      [[cIn0, -0.48], [cIn0, -0.452]],
      16, M.steel, isUpper
    );
    halfShellX(g,
      [[tOut1 + 0.044, 0.892], [tOut1 + 0.044, 0.92]],
      [[tIn1, 0.892], [tIn1, 0.92]],
      16, M.steel, isUpper
    );
    boltRingX(g, -0.478, CY, 0, cOut0 + 0.024, 9, 0.008, 0.026, M.bright, isUpper ? 0.12 : PI + 0.12, PI - 0.24);
    boltRingX(g, 0.918, CY, 0, tOut1 + 0.026, 10, 0.009, 0.028, M.bright, isUpper ? 0.12 : PI + 0.12, PI - 0.24);

    // Circumferential stiffening ribs on compressor & turbine shells
    var compRibs = [-0.36, -0.22, -0.08, 0.05];
    for (var r = 0; r < compRibs.length; r++) {
      var rx = compRibs[r];
      var ru = (rx - (-0.48)) / 0.64;
      var rr = cOut0 + (cOut1 - cOut0) * ru;
      halfShellX(g,
        [[rr + 0.026, rx - 0.011], [rr + 0.026, rx + 0.011]],
        [[rr - 0.004, rx - 0.011], [rr - 0.004, rx + 0.011]],
        16, M.castMid, isUpper
      );
    }
    var turbRibs = [0.62, 0.74, 0.84];
    for (var tr = 0; tr < turbRibs.length; tr++) {
      var trx = turbRibs[tr];
      var tru = (trx - 0.51) / 0.41;
      var trr = tOut0 + (tOut1 - tOut0) * tru;
      halfShellX(g,
        [[trr + 0.028, trx - 0.012], [trr + 0.028, trx + 0.012]],
        [[trr - 0.004, trx - 0.012], [trr - 0.004, trx + 0.012]],
        16, M.castDark, isUpper
      );
    }

    // Heavy horizontal split flanges along +Z and -Z (compressor & turbine sections)
    for (var s = -1; s <= 1; s += 2) {
      // Compressor split flange
      var cAvg = (cOut0 + cOut1) * 0.5;
      box(g, 0.64, 0.028, 0.072, M.steel, -0.16, CY + sign * 0.016, s * (cAvg + 0.024));
      boltRowX(g, -0.43, 0.11, CY + sign * 0.036, s * (cAvg + 0.036), 9, 0.008, 0.018, M.bright);

      // Turbine split flange
      var tAvg = (tOut0 + tOut1) * 0.5;
      box(g, 0.41, 0.032, 0.078, M.steel, 0.715, CY + sign * 0.018, s * (tAvg + 0.024));
      boltRowX(g, 0.55, 0.88, CY + sign * 0.040, s * (tAvg + 0.038), 6, 0.009, 0.020, M.brass);

      // Gusset ribs on split flanges
      for (var gx = -0.36; gx <= 0.08; gx += 0.22) {
        box(g, 0.016, 0.052, 0.046, M.castMid, gx, CY + sign * 0.050, s * (cAvg + 0.014));
      }
      for (var tgx = 0.60; tgx <= 0.84; tgx += 0.12) {
        box(g, 0.018, 0.056, 0.048, M.castDark, tgx, CY + sign * 0.054, s * (tAvg + 0.016));
      }
    }

    if (isUpper) {
      // Longitudinal spine rib on top of compressor & turbine casings
      box(g, 0.60, 0.032, 0.024, M.castMid, -0.16, CY + (cOut0 + cOut1) * 0.5 + 0.012, 0);
      box(g, 0.36, 0.034, 0.026, M.castDark, 0.71, CY + (tOut0 + tOut1) * 0.5 + 0.014, 0);

      // 4 Heavy lifting trunnion lugs with vermilion safety pins
      var lugs = [[-0.36, cOut0 + 0.018], [0.04, cOut1 + 0.018], [0.60, tOut0 + 0.030], [0.84, tOut1 + 0.012]];
      for (var l = 0; l < lugs.length; l++) {
        for (var ls = -1; ls <= 1; ls += 2) {
          var lx = lugs[l][0], lr = lugs[l][1];
          var ly = CY + lr * 0.72, lz = ls * lr * 0.72;
          box(g, 0.038, 0.048, 0.026, M.steel, lx, ly, lz, ls * 0.78, 0, 0);
          cylX(g, 0.010, 0.010, 0.048, 8, M.red, lx, ly + 0.016, lz + ls * 0.014);
        }
      }

      // Compressor bleed-air extraction nozzle & flange on top
      cylY(g, 0.052, 0.052, 0.085, 12, M.castMid, -0.15, CY + 0.415, 0);
      cylY(g, 0.072, 0.072, 0.016, 12, M.steel, -0.15, CY + 0.458, 0);
      for (var bk = 0; bk < 6; bk++) {
        var ba = (bk / 6) * TWO_PI;
        cylY(g, 0.006, 0.006, 0.022, 6, M.bright, -0.15 + Math.cos(ba) * 0.058, CY + 0.460, Math.sin(ba) * 0.058);
      }

      // Borescope inspection ports (brass caps) along top-side
      for (var bp = 0; bp < 3; bp++) {
        var bpx = -0.30 + bp * 0.16;
        cylZ(g, 0.014, 0.014, 0.032, 8, M.brass, bpx, CY + 0.34, 0.21);
      }
      cylZ(g, 0.016, 0.016, 0.034, 8, M.brass, 0.70, CY + 0.38, 0.24);
    } else {
      // Lower casing heavy cast support legs / trunnion feet resting on FLOOR_Y (-0.48)
      var footXs = [-0.36, 0.08, 0.62, 0.84];
      for (var f = 0; f < footXs.length; f++) {
        var fx = footXs[f];
        var isT = fx > 0.4;
        var fz = isT ? 0.40 : 0.36;
        var fTop = isT ? CY - 0.24 : CY - 0.22;
        var fH = fTop - FLOOR_Y;
        for (var fs = -1; fs <= 1; fs += 2) {
          box(g, 0.085, fH, 0.072, M.castDark, fx, FLOOR_Y + fH * 0.5, fs * fz);
          // Foot sole plate with anchor bolts
          box(g, 0.135, 0.024, 0.115, M.steel, fx, FLOOR_Y + 0.012, fs * fz);
          cylY(g, 0.009, 0.009, 0.032, 6, M.bright, fx - 0.045, FLOOR_Y + 0.022, fs * (fz + 0.032));
          cylY(g, 0.009, 0.009, 0.032, 6, M.bright, fx + 0.045, FLOOR_Y + 0.022, fs * (fz + 0.032));
        }
      }
      // Bottom casing drain port
      cylY(g, 0.026, 0.026, 0.065, 10, M.castMid, -0.16, CY - 0.41, 0);
      cylY(g, 0.038, 0.038, 0.014, 10, M.brass, -0.16, CY - 0.445, 0);
    }

    return g;
  }

  parts.push({ id: 'casing', obj: buildCasingHalf(true),  ex: [0.04,  1.15, 0] });
  parts.push({ id: 'casing', obj: buildCasingHalf(false), ex: [0.04, -0.92, 0] });

  // =========================================================================
  // 6. INLET (进气缸) — Bellmouth radial-to-axial intake plenum, top acoustic
  //    splitter duct, inner nose cone, IGV actuator ring & support feet
  // =========================================================================
  function buildInlet() {
    var g = new THREE.Group();

    // Main circular intake plenum shell (-0.87..-0.48)
    latheX(g, [
      [0.115, -0.87], [0.395, -0.87], [0.415, -0.84], [0.415, -0.52],
      [0.448, -0.50], [0.448, -0.48], [0.372, -0.48], [0.355, -0.54],
      [0.365, -0.82], [0.115, -0.82], [0.115, -0.87]
    ], 16, M.castMid, 0, TWO_PI, 0, CY, 0);

    // Inner shaft fairing / aerodynamic bellmouth nose cone
    latheX(g, [
      [0.105, -0.87], [0.148, -0.82], [0.145, -0.48], [0.120, -0.48], [0.105, -0.87]
    ], 14, M.steel, 0, TWO_PI, 0, CY, 0);

    // 4 Radial intake support struts inside bellmouth
    for (var st = 0; st < 4; st++) {
      var sa = (st / 4) * TWO_PI + PI / 4;
      var sg = new THREE.Group();
      sg.position.set(-0.68, CY, 0);
      sg.rotation.x = sa;
      box(sg, 0.14, 0.22, 0.022, M.steel, 0, 0.25, 0);
      g.add(sg);
    }

    // Mating flange bolts at compressor interface (-0.48)
    boltRingX(g, -0.485, CY, 0, 0.428, 16, 0.008, 0.024, M.bright);

    // Top rectangular-to-round intake hood & acoustic baffle plenum
    box(g, 0.34, 0.36, 0.62, M.castDark, -0.68, CY + 0.46, 0);
    // Upper intake rim flange with bolts
    box(g, 0.40, 0.026, 0.68, M.steel, -0.68, CY + 0.65, 0);
    boltRowX(g, -0.85, -0.51, CY + 0.668, 0.315, 5, 0.007, 0.014, M.bright);
    boltRowX(g, -0.85, -0.51, CY + 0.668, -0.315, 5, 0.007, 0.014, M.bright);

    // 5 Acoustic splitter vanes visible inside top intake hood
    for (var av = -2; av <= 2; av++) {
      box(g, 0.30, 0.26, 0.018, M.panel, -0.68, CY + 0.52, av * 0.115);
      // Rounded leading edge cap on each splitter
      cylX(g, 0.010, 0.010, 0.30, 8, M.bright, -0.68, CY + 0.65, av * 0.115);
    }

    // External vertical stiffening ribs on intake hood sides
    for (var rx = -0.78; rx <= -0.58; rx += 0.10) {
      box(g, 0.016, 0.30, 0.66, M.castMid, rx, CY + 0.46, 0);
    }

    // Front inspection hatch door on -X face
    chamferPlateZ(g, 0.16, 0.16, 0.018, 0.02, M.steel, -0.875, CY + 0.46, 0, 0, PI / 2, 0);

    // IGV hydraulic actuator cylinder (vermilion) on +Z side
    cylY(g, 0.024, 0.024, 0.16, 10, M.red, -0.53, CY + 0.20, 0.44);
    cylY(g, 0.010, 0.010, 0.10, 8, M.bright, -0.53, CY + 0.32, 0.44);
    box(g, 0.048, 0.022, 0.048, M.steel, -0.53, CY + 0.11, 0.44);

    // Support legs down to FLOOR_Y (-0.48)
    var legH = (CY - 0.24) - FLOOR_Y;
    for (var ls = -1; ls <= 1; ls += 2) {
      box(g, 0.26, legH, 0.068, M.castDark, -0.68, FLOOR_Y + legH * 0.5, ls * 0.34);
      box(g, 0.32, 0.024, 0.11, M.steel, -0.68, FLOOR_Y + 0.012, ls * 0.34);
    }

    return g;
  }

  parts.push({ id: 'inlet', obj: buildInlet(), ex: [-0.42, 0.42, 0] });

  // =========================================================================
  // 7. BEARING (轴承) — Front thrust+journal pedestal (cold end) & Rear
  //    high-temp shielded journal bearing housing (hot end)
  // =========================================================================
  function buildFrontBearing() {
    var g = new THREE.Group();
    var bx = -0.975;

    // Heavy cast pedestal base resting on FLOOR_Y
    var pedH = (CY - 0.01) - FLOOR_Y;
    box(g, 0.165, pedH, 0.26, M.castDark, bx, FLOOR_Y + pedH * 0.5, 0);
    // Side stiffening gussets
    for (var s = -1; s <= 1; s += 2) {
      box(g, 0.13, pedH * 0.78, 0.026, M.castMid, bx, FLOOR_Y + pedH * 0.42, s * 0.145);
    }
    // Baseplate foot with anchor bolts
    box(g, 0.21, 0.024, 0.38, M.steel, bx, FLOOR_Y + 0.012, 0);
    boltRowX(g, bx - 0.07, bx + 0.07, FLOOR_Y + 0.028, 0.155, 2, 0.008, 0.016, M.bright);
    boltRowX(g, bx - 0.07, bx + 0.07, FLOOR_Y + 0.028, -0.155, 2, 0.008, 0.016, M.bright);

    // Split cylindrical bearing housing around shaft (inner bore r=0.068 > shaft 0.060)
    latheX(g, [
      [0.068, bx - 0.082], [0.148, bx - 0.082], [0.148, bx + 0.082],
      [0.068, bx + 0.082], [0.068, bx - 0.082]
    ], 16, M.castMid, 0, TWO_PI, 0, CY, 0);

    // Bronze babbitt bearing liner visible at ends
    cylX(g, 0.084, 0.084, 0.172, 14, M.bronze, bx, CY, 0, true);

    // Horizontal split flange & cap bolts
    for (var fs = -1; fs <= 1; fs += 2) {
      box(g, 0.16, 0.028, 0.048, M.steel, bx, CY, fs * 0.158);
      boltRowX(g, bx - 0.052, bx + 0.052, CY + 0.020, fs * 0.162, 2, 0.008, 0.024, M.bright);
    }

    // Top lube-oil manifold cap, thermometer & vermilion oil sight-glass
    box(g, 0.085, 0.036, 0.085, M.steel, bx, CY + 0.156, 0);
    cylY(g, 0.016, 0.016, 0.038, 10, M.red, bx, CY + 0.188, 0);
    addGauge(g, bx + 0.048, CY + 0.162, 0.048, 0);

    // Lube oil supply & drain pipes down pedestal side
    pipe(g, [
      [bx + 0.035, CY + 0.155, 0.05],
      [bx + 0.055, CY + 0.145, 0.175],
      [bx + 0.055, FLOOR_Y + 0.06, 0.175]
    ], 0.011, 10, M.copper, false);
    pipe(g, [
      [bx - 0.035, CY - 0.12, 0.11],
      [bx - 0.045, CY - 0.16, 0.175],
      [bx - 0.045, FLOOR_Y + 0.06, 0.175]
    ], 0.014, 10, M.steel, false);

    // Coupling guard half-shroud over flexible coupling (-1.12..-1.05)
    halfShellX(g,
      [[0.162, -1.125], [0.162, -1.058]],
      [[0.148, -1.125], [0.148, -1.058]],
      14, M.panel, true
    );

    return g;
  }

  function buildRearBearing() {
    var g = new THREE.Group();
    var bx = 1.025;

    // Compact high-temp shielded journal bearing housing (fits inside exhaust inner cone r=0.155)
    latheX(g, [
      [0.068, bx - 0.072], [0.132, bx - 0.072], [0.132, bx + 0.072],
      [0.068, bx + 0.072], [0.068, bx - 0.072]
    ], 16, M.alloyHot, 0, TWO_PI, 0, CY, 0);

    // Bronze journal liner & end labyrinth seal rings
    cylX(g, 0.082, 0.082, 0.152, 14, M.bronze, bx, CY, 0, true);
    cylX(g, 0.142, 0.142, 0.016, 14, M.steel, bx - 0.060, CY, 0);
    cylX(g, 0.142, 0.142, 0.016, 14, M.steel, bx + 0.060, CY, 0);
    boltRingX(g, bx + 0.072, CY, 0, 0.105, 8, 0.007, 0.014, M.bright);

    // Thermal shield jacket & vibration probe (vermilion cap)
    cylY(g, 0.014, 0.014, 0.042, 8, M.red, bx, CY + 0.148, 0);

    // Support pedestal & lube/cooling pipes routed down through exhaust strut tunnel
    var pedH = (CY - 0.12) - FLOOR_Y;
    box(g, 0.12, pedH, 0.11, M.castDark, bx, FLOOR_Y + pedH * 0.5, 0);
    box(g, 0.18, 0.024, 0.22, M.steel, bx, FLOOR_Y + 0.012, 0);

    pipe(g, [
      [bx - 0.025, CY - 0.12, 0.04],
      [bx - 0.025, FLOOR_Y + 0.08, 0.075],
      [bx - 0.025, FLOOR_Y + 0.08, 0.14]
    ], 0.010, 8, M.copper, false);
    pipe(g, [
      [bx + 0.025, CY - 0.12, -0.04],
      [bx + 0.025, FLOOR_Y + 0.08, -0.075],
      [bx + 0.025, FLOOR_Y + 0.08, -0.14]
    ], 0.010, 8, M.brass, false);

    return g;
  }

  parts.push({ id: 'bearing', obj: buildFrontBearing(), ex: [-0.45, -0.22, -0.58] });
  parts.push({ id: 'bearing', obj: buildRearBearing(),  ex: [ 0.42, -0.22, -0.58] });

  // =========================================================================
  // 8. EXHAUST (排气扩压段) — Expanding diffuser cone, expansion bellows,
  //    6 radial airfoil struts, inner bullet cone, rear collector hood
  // =========================================================================
  function buildExhaust() {
    var g = new THREE.Group();

    // Outer expanding diffuser shell (0.92..1.44)
    latheX(g, [
      [0.440, 0.92], [0.520, 0.92], [0.520, 0.946], [0.476, 0.946],
      [0.548, 1.44], [0.548, 1.46], [0.512, 1.46], [0.440, 0.946], [0.440, 0.92]
    ], 18, M.alloyHot, 0, TWO_PI, 0, CY, 0);

    // Front bolted flange ring matching turbine casing
    boltRingX(g, 0.922, CY, 0, 0.500, 18, 0.009, 0.026, M.bright);

    // External circumferential stiffening rings & corrugated expansion bellows
    var stiffXs = [1.06, 1.20, 1.34];
    for (var i = 0; i < stiffXs.length; i++) {
      var sx = stiffXs[i];
      var su = (sx - 0.92) / 0.52;
      var sr = 0.476 + su * 0.072;
      cylX(g, sr + 0.026, sr + 0.026, 0.018, 18, M.castDark, sx, CY, 0, false);
    }
    // Expansion joint bellows corrugations (copper-tinted high-temp alloy) at 1.38..1.43
    for (var bw = 0; bw < 3; bw++) {
      ringX(g, 0.548, 0.012, 6, 18, M.bronze, 1.385 + bw * 0.020, CY, 0);
    }

    // Inner aerodynamic bullet diffuser cone (hollow over rear bearing 0.94..1.14, tapering to 1.54)
    latheX(g, [
      [0.158, 0.94], [0.172, 0.94], [0.176, 1.15], [0.120, 1.36],
      [0.030, 1.53], [0.004, 1.55], [0.004, 1.52], [0.158, 1.15], [0.158, 0.94]
    ], 16, M.castMid, 0, TWO_PI, 0, CY, 0);

    // 6 Radial airfoil-section struts connecting inner cone to outer diffuser (x=1.18..1.34)
    for (var st = 0; st < 6; st++) {
      var sa = (st / 6) * TWO_PI + PI / 6;
      var sg = new THREE.Group();
      sg.position.set(1.24, CY, 0);
      sg.rotation.x = sa;
      box(sg, 0.16, 0.34, 0.026, M.alloyHot, 0, 0.33, 0);
      // Leading edge fairing
      cylY(sg, 0.013, 0.013, 0.34, 8, M.bronze, -0.08, 0.33, 0);
      g.add(sg);
    }

    // Rear rectangular-to-round exhaust collector transition hood (1.44..1.66)
    box(g, 0.22, 1.06, 1.06, M.castDark, 1.55, CY + 0.02, 0);
    // Hollow-looking dark interior recess on +X exhaust exit face
    box(g, 0.04, 0.90, 0.90, M.darkIron, 1.645, CY + 0.02, 0);
    // Turning / flow-straightening vanes across exhaust outlet
    for (var tv = -2; tv <= 2; tv++) {
      box(g, 0.08, 0.016, 0.88, M.alloyHot, 1.62, CY + 0.02 + tv * 0.18, 0, 0, 0, 0.22);
    }
    // Rear perimeter flange with bolts
    box(g, 0.024, 1.14, 1.14, M.steel, 1.66, CY + 0.02, 0);
    for (var eb = -2; eb <= 2; eb++) {
      cylX(g, 0.008, 0.008, 0.032, 6, M.bright, 1.66, CY + 0.555, eb * 0.24);
      cylX(g, 0.008, 0.008, 0.032, 6, M.bright, 1.66, CY - 0.515, eb * 0.24);
      cylX(g, 0.008, 0.008, 0.032, 6, M.bright, 1.66, CY + 0.02 + eb * 0.24, 0.545);
      cylX(g, 0.008, 0.008, 0.032, 6, M.bright, 1.66, CY + 0.02 + eb * 0.24, -0.545);
    }

    // Thermocouple probes (brass/red) ringing the diffuser exit
    for (var tc = 0; tc < 4; tc++) {
      var ta = (tc / 4) * TWO_PI + PI / 4;
      var tcg = new THREE.Group();
      tcg.position.set(1.12, CY, 0);
      tcg.rotation.x = ta;
      cylY(tcg, 0.011, 0.011, 0.055, 6, M.brass, 0, 0.525, 0);
      cylY(tcg, 0.014, 0.014, 0.018, 6, M.red, 0, 0.558, 0);
      g.add(tcg);
    }

    // Exhaust support legs resting on FLOOR_Y (-0.48)
    var exLegH = (CY - 0.36) - FLOOR_Y;
    for (var es = -1; es <= 1; es += 2) {
      box(g, 0.14, exLegH, 0.075, M.castDark, 1.24, FLOOR_Y + exLegH * 0.5, es * 0.42);
      box(g, 0.20, 0.024, 0.12, M.steel, 1.24, FLOOR_Y + 0.012, es * 0.42);
      box(g, 0.18, 0.024, 0.12, M.steel, 1.55, FLOOR_Y + 0.012, es * 0.46);
    }

    return g;
  }

  parts.push({ id: 'exhaust', obj: buildExhaust(), ex: [0.85, 0, 0] });

  // =========================================================================
  // 9. GEN (发电机) — Cold-end synchronous turbo-generator: ribbed stator frame,
  //    copper end-windings, top air cooler hood, HV terminal box with copper
  //    busbars, brushless exciter, mounting feet
  // =========================================================================
  function buildGenerator() {
    var g = new THREE.Group();
    var gx = -1.46;

    // Main cylindrical stator core housing (-1.74..-1.18)
    cylX(g, 0.34, 0.34, 0.56, 16, M.castMid, gx, CY, 0);
    // Heavy end-frame rings & circumferential ribs
    var ribXs = [-1.73, -1.60, -1.46, -1.32, -1.19];
    for (var r = 0; r < ribXs.length; r++) {
      cylX(g, 0.368, 0.368, 0.026, 16, M.castDark, ribXs[r], CY, 0);
    }

    // 16 Axial cooling fins around stator exterior
    for (var f = 0; f < 16; f++) {
      var fa = (f / 16) * TWO_PI;
      if (Math.sin(fa) > 0.72) continue; // clear top cooler hood
      if (Math.sin(fa) < -0.78) continue; // clear mounting feet
      var fg = new THREE.Group();
      fg.position.set(gx, CY, 0);
      fg.rotation.x = fa;
      box(fg, 0.52, 0.030, 0.012, M.steel, 0, 0.352, 0);
      g.add(fg);
    }

    // Front (+X, coupling end) & Rear (-X, exciter end) end-shields with bolt rings
    cylX(g, 0.32, 0.25, 0.055, 16, M.steel, -1.155, CY, 0);
    boltRingX(g, -1.18, CY, 0, 0.305, 12, 0.008, 0.020, M.bright);
    cylX(g, 0.25, 0.32, 0.055, 16, M.steel, -1.765, CY, 0);
    boltRingX(g, -1.74, CY, 0, 0.305, 12, 0.008, 0.020, M.bright);

    // Visible copper stator end-winding coils peeking through ventilation ring slots
    for (var w = 0; w < 14; w++) {
      var wa = (w / 14) * TWO_PI;
      var wy = CY + Math.sin(wa) * 0.215;
      var wz = Math.cos(wa) * 0.215;
      cylX(g, 0.020, 0.020, 0.048, 8, M.copper, -1.168, wy, wz);
      cylX(g, 0.020, 0.020, 0.048, 8, M.copper, -1.752, wy, wz);
    }

    // Generator drive shaft stub (+X) mating to flexible coupling
    cylX(g, 0.062, 0.062, 0.055, 12, M.bright, -1.145, CY, 0);

    // Brushless Exciter housing on rear (-X) end (-1.92..-1.78)
    cylX(g, 0.195, 0.215, 0.145, 14, M.castDark, -1.855, CY, 0);
    cylX(g, 0.165, 0.165, 0.022, 14, M.steel, -1.932, CY, 0);
    boltRingX(g, -1.938, CY, 0, 0.142, 8, 0.006, 0.014, M.bright);
    // Exciter ventilation louver cap (vermilion center hub)
    cylX(g, 0.055, 0.055, 0.024, 10, M.red, -1.946, CY, 0);

    // Top Air-to-Water Heat Exchanger / Cooler Hood
    box(g, 0.50, 0.22, 0.44, M.panel, gx, CY + 0.42, 0);
    box(g, 0.54, 0.024, 0.48, M.steel, gx, CY + 0.535, 0);
    // Louvered cooling slats on hood sides
    for (var lv = 0; lv < 4; lv++) {
      box(g, 0.42, 0.012, 0.458, M.castDark, gx, CY + 0.36 + lv * 0.036, 0);
    }
    // Cooling water inlet/outlet pipes on cooler hood
    for (var cp = -1; cp <= 1; cp += 2) {
      cylZ(g, 0.020, 0.020, 0.075, 8, M.copper, gx + cp * 0.14, CY + 0.44, -0.255);
      cylZ(g, 0.030, 0.030, 0.012, 8, M.steel, gx + cp * 0.14, CY + 0.44, -0.292);
    }

    // High-Voltage Terminal Box (+Z side) with 3 copper phase busbar bushings
    box(g, 0.26, 0.22, 0.14, M.castDark, gx, CY + 0.04, 0.39);
    chamferPlateZ(g, 0.22, 0.18, 0.016, 0.015, M.panel, gx, CY + 0.04, 0.464);
    for (var b = -1; b <= 1; b++) {
      var bx = gx + b * 0.072;
      // Ceramic/dark insulator rib stack + copper busbar terminal
      cylY(g, 0.018, 0.022, 0.058, 10, M.darkIron, bx, CY + 0.175, 0.39);
      cylY(g, 0.024, 0.024, 0.010, 10, M.red, bx, CY + 0.175, 0.39);
      cylY(g, 0.010, 0.010, 0.045, 8, M.copper, bx, CY + 0.222, 0.39);
      box(g, 0.022, 0.032, 0.008, M.copper, bx, CY + 0.250, 0.39);
    }

    // Heavy cast mounting feet down to FLOOR_Y (-0.48)
    var gLegH = (CY - 0.22) - FLOOR_Y;
    for (var gs = -1; gs <= 1; gs += 2) {
      box(g, 0.56, gLegH, 0.082, M.castDark, gx, FLOOR_Y + gLegH * 0.5, gs * 0.31);
      box(g, 0.62, 0.026, 0.125, M.steel, gx, FLOOR_Y + 0.013, gs * 0.31);
      boltRowX(g, -1.72, -1.20, FLOOR_Y + 0.030, gs * 0.345, 4, 0.009, 0.016, M.bright);
    }

    return g;
  }

  parts.push({ id: 'gen', obj: buildGenerator(), ex: [-0.85, 0, 0] });

  // =========================================================================
  // 10. AUX (辅机与控制撬) — (A) Main structural H-beam baseplate skid under
  //     entire train; (B) Side-mounted Lube Oil, Fuel Gas & PLC Control Skid
  // =========================================================================
  function buildBaseSkid() {
    var g = new THREE.Group();
    var skidTop = FLOOR_Y;       // -0.48
    var skidH = 0.10;
    var skidMid = skidTop - skidH * 0.5; // -0.53
    var x0 = -1.94, x1 = 1.68;
    var len = x1 - x0;           // 3.62
    var xc = (x0 + x1) * 0.5;

    // Two longitudinal H-beam main rails along +Z and -Z
    for (var s = -1; s <= 1; s += 2) {
      var rz = s * 0.44;
      box(g, len, 0.018, 0.12, M.castDark, xc, skidTop - 0.009, rz);       // top flange
      box(g, len, 0.018, 0.12, M.castDark, xc, skidTop - skidH + 0.009, rz); // bottom flange
      box(g, len - 0.02, skidH - 0.036, 0.022, M.darkIron, xc, skidMid, rz); // web

      // Anchor bolt sole plates protruding outward
      for (var ax = -1.80; ax <= 1.56; ax += 0.56) {
        box(g, 0.12, 0.018, 0.06, M.steel, ax, skidTop - skidH + 0.009, s * 0.52);
        cylY(g, 0.009, 0.009, 0.028, 6, M.bright, ax, skidTop - skidH + 0.022, s * 0.53);
      }
    }

    // 8 Transverse cross-beams connecting the rails
    var crossXs = [-1.90, -1.46, -0.98, -0.68, -0.16, 0.42, 1.02, 1.64];
    for (var c = 0; c < crossXs.length; c++) {
      box(g, 0.068, skidH - 0.012, 0.84, M.castDark, crossXs[c], skidMid, 0);
    }

    // Machined mounting pads along top surface for generator, bearings, casing & exhaust
    var pads = [
      [-1.46, 0.64, 0.31], [-0.975, 0.24, 0.0], [-0.68, 0.34, 0.34],
      [-0.36, 0.16, 0.36], [0.08, 0.16, 0.36], [0.62, 0.16, 0.40],
      [0.84, 0.16, 0.40], [1.24, 0.22, 0.42], [1.55, 0.20, 0.46]
    ];
    for (var p = 0; p < pads.length; p++) {
      var px = pads[p][0], pw = pads[p][1], pz = pads[p][2];
      if (pz === 0) {
        box(g, pw, 0.010, 0.42, M.steel, px, skidTop - 0.002, 0);
      } else {
        box(g, pw, 0.010, 0.14, M.steel, px, skidTop - 0.002, pz);
        box(g, pw, 0.010, 0.14, M.steel, px, skidTop - 0.002, -pz);
      }
    }

    // Central oil drip tray deck with drainage ribs
    box(g, len - 0.18, 0.016, 0.72, M.darkIron, xc, skidTop - 0.062, 0);
    for (var dr = -1.6; dr <= 1.4; dr += 0.30) {
      box(g, 0.018, 0.012, 0.68, M.castMid, dr, skidTop - 0.048, 0);
    }

    // Corner lifting eyes (vermilion)
    for (var lx = 0; lx < 2; lx++) {
      for (var lz = -1; lz <= 1; lz += 2) {
        var ex = lx === 0 ? x0 + 0.04 : x1 - 0.04;
        ringX(g, 0.022, 0.007, 6, 10, M.red, ex, skidMid, lz * 0.515);
      }
    }

    return g;
  }

  function buildAuxSkid() {
    var g = new THREE.Group();
    var z0 = 0.80; // centered at z = +0.80 (clears main turbine at z <= 0.54)
    var deckY = FLOOR_Y;

    // Auxiliary skid steel frame (-0.82..+0.78, z = 0.60..1.00)
    box(g, 1.62, 0.08, 0.42, M.castDark, -0.02, deckY - 0.04, z0);
    box(g, 1.56, 0.014, 0.36, M.steel, -0.02, deckY + 0.005, z0);

    // 1. Lube Oil Reservoir Tank (-0.76..-0.30)
    box(g, 0.44, 0.24, 0.30, M.castMid, -0.54, deckY + 0.13, z0);
    box(g, 0.46, 0.018, 0.32, M.steel, -0.54, deckY + 0.255, z0);
    // Tank top inspection hatch, breather cap & level gauge
    cylY(g, 0.068, 0.068, 0.022, 12, M.steel, -0.62, deckY + 0.272, z0);
    cylY(g, 0.018, 0.018, 0.055, 8, M.red, -0.42, deckY + 0.285, z0);
    addGauge(g, -0.54, deckY + 0.17, z0 + 0.155, 0);

    // 2. Twin Vertical Duplex Lube Oil Filter Canisters (-0.22..-0.02)
    for (var fi = 0; fi < 2; fi++) {
      var fx = -0.20 + fi * 0.13;
      cylY(g, 0.046, 0.046, 0.30, 12, M.steel, fx, deckY + 0.16, z0 - 0.04);
      cylY(g, 0.058, 0.058, 0.018, 12, M.castDark, fx, deckY + 0.31, z0 - 0.04);
      cylY(g, 0.020, 0.020, 0.026, 8, M.brass, fx, deckY + 0.33, z0 - 0.04);
    }
    // Transfer valve between duplex filters
    addValve(g, -0.135, deckY + 0.24, z0 + 0.06, 0.78, 'x');

    // 3. Horizontal Shell-and-Tube Oil Cooler (copper tube-sheet end bells)
    cylX(g, 0.062, 0.062, 0.36, 12, M.copper, -0.14, deckY + 0.42, z0 - 0.04);
    cylX(g, 0.074, 0.074, 0.018, 12, M.steel, -0.31, deckY + 0.42, z0 - 0.04);
    cylX(g, 0.074, 0.074, 0.018, 12, M.steel, 0.03, deckY + 0.42, z0 - 0.04);
    // Cooler support brackets
    box(g, 0.022, 0.10, 0.09, M.castDark, -0.24, deckY + 0.35, z0 - 0.04);
    box(g, 0.022, 0.10, 0.09, M.castDark, -0.04, deckY + 0.35, z0 - 0.04);

    // 4. Twin Electric Motor-Driven Lube Oil Pumps (+0.04..+0.26)
    for (var pi = 0; pi < 2; pi++) {
      var pz = z0 - 0.08 + pi * 0.16;
      cylX(g, 0.044, 0.044, 0.12, 10, M.castDark, 0.10, deckY + 0.075, pz); // motor
      cylX(g, 0.052, 0.052, 0.045, 10, M.bronze, 0.20, deckY + 0.075, pz);   // pump volute
      cylX(g, 0.018, 0.018, 0.04, 8, M.bright, 0.165, deckY + 0.075, pz);   // coupling
    }

    // 5. Fuel Gas Control Valve Train (+0.04..+0.34, upper tier)
    pipe(g, [
      [0.04, deckY + 0.26, z0 + 0.09],
      [0.34, deckY + 0.26, z0 + 0.09]
    ], 0.015, 8, M.copper, true);
    addValve(g, 0.12, deckY + 0.26, z0 + 0.09, 0.85, 'x');
    addValve(g, 0.26, deckY + 0.26, z0 + 0.09, 0.85, 'x');
    addGauge(g, 0.19, deckY + 0.31, z0 + 0.09, 0);

    // 6. PLC / Turbine Control Cabinet (+0.38..+0.76)
    box(g, 0.36, 0.56, 0.28, M.panel, 0.57, deckY + 0.29, z0);
    // Double cabinet doors with recessed seams & handles
    box(g, 0.155, 0.48, 0.014, M.steel, 0.485, deckY + 0.29, z0 + 0.142);
    box(g, 0.155, 0.48, 0.014, M.steel, 0.655, deckY + 0.29, z0 + 0.142);
    box(g, 0.012, 0.075, 0.018, M.darkIron, 0.545, deckY + 0.28, z0 + 0.155);
    box(g, 0.012, 0.075, 0.018, M.darkIron, 0.595, deckY + 0.28, z0 + 0.155);
    // HMI display screen recess + vermilion E-stop button + status beacon
    box(g, 0.11, 0.085, 0.010, M.darkIron, 0.485, deckY + 0.40, z0 + 0.152);
    cylZ(g, 0.014, 0.014, 0.016, 10, M.red, 0.655, deckY + 0.38, z0 + 0.154);
    addGauge(g, 0.625, deckY + 0.44, z0 + 0.152, 0);
    addGauge(g, 0.685, deckY + 0.44, z0 + 0.152, 0);
    // Top warning beacon & cable conduit
    cylY(g, 0.016, 0.020, 0.045, 10, M.red, 0.57, deckY + 0.595, z0);
    cylY(g, 0.024, 0.024, 0.014, 10, M.darkIron, 0.57, deckY + 0.572, z0);

    // Interconnecting skid pipework (lube oil & fuel gas headers)
    pipe(g, [
      [-0.42, deckY + 0.16, z0 + 0.12],
      [-0.36, deckY + 0.16, z0 + 0.16],
      [0.20, deckY + 0.16, z0 + 0.16],
      [0.20, deckY + 0.11, z0 + 0.08]
    ], 0.012, 12, M.steel, false);
    pipe(g, [
      [-0.20, deckY + 0.31, z0 - 0.04],
      [-0.20, deckY + 0.37, z0 - 0.04],
      [-0.28, deckY + 0.42, z0 - 0.04]
    ], 0.011, 8, M.copper, false);
    pipe(g, [
      [0.03, deckY + 0.42, z0 - 0.04],
      [0.14, deckY + 0.42, z0 - 0.14],
      [0.14, deckY + 0.12, z0 - 0.18]
    ], 0.012, 10, M.copper, false);
    pipe(g, [
      [0.34, deckY + 0.26, z0 + 0.09],
      [0.36, deckY + 0.38, z0 - 0.06],
      [0.36, deckY + 0.48, z0 - 0.18]
    ], 0.013, 10, M.brass, false);

    return g;
  }

  parts.push({ id: 'aux', obj: buildBaseSkid(), ex: [0, -1.32, 0] });
  parts.push({ id: 'aux', obj: buildAuxSkid(),  ex: [0, -0.10, 0.88] });

  return parts;
};
