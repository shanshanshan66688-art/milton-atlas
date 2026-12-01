window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.edrv_motor = function (THREE) {
  var PI = Math.PI;
  var PI2 = PI * 2;
  var N_SLOTS = 48;
  var N_POLES = 8;
  var SLOT_PITCH = PI2 / N_SLOTS;
  var POLE_PITCH = PI2 / N_POLES;
  var COIL_SPAN = 6;
  var L_CORE = 0.88;
  var R_BORE = 0.095;
  var R_ROT_IN = 0.228;
  var R_ROT_OUT = 0.540;
  var R_STAT_IN = 0.562;
  var R_STAT_OUT = 0.868;
  var LAYER_R = [0.612, 0.653, 0.694, 0.735];
  var SKEW_ANGLES = [-0.06545, -0.02182, 0.02182, 0.06545];
  var SEG_X = [-0.3165, -0.1055, 0.1055, 0.3165];
  var SEG_LEN = 0.207;

  function mat(hex, metal, rough, extra) {
    var cfg = { color: hex, metalness: metal, roughness: rough };
    if (extra) {
      for (var k in extra) cfg[k] = extra[k];
    }
    return new THREE.MeshStandardMaterial(cfg);
  }

  var M = {
    steelCore: mat(0x47505a, 0.78, 0.38),
    steelCoreAlt: mat(0x56616e, 0.76, 0.42),
    lamGroove: mat(0x252a31, 0.48, 0.68),
    weldSeam: mat(0x8893a0, 0.86, 0.26),
    cuEnamelA: mat(0xc6642e, 0.82, 0.26),
    cuEnamelB: mat(0xb25322, 0.82, 0.29),
    cuBright: mat(0xdf8448, 0.90, 0.18),
    paper: mat(0xe9e3d3, 0.04, 0.78),
    wedge: mat(0xd4cab0, 0.05, 0.72),
    epoxyCoat: mat(0x1f7e8f, 0.08, 0.24),
    epoxyRing: mat(0x2b6270, 0.06, 0.38),
    polyDark: mat(0x2d323a, 0.08, 0.52),
    hvOrange: mat(0xd85e16, 0.06, 0.42),
    aluCast: mat(0xadb6c0, 0.74, 0.38),
    aluMach: mat(0xc8d0d8, 0.84, 0.23),
    brass: mat(0xc8a44b, 0.86, 0.25),
    rubber: mat(0x1d2025, 0.04, 0.80),
    magN: mat(0x808e9e, 0.84, 0.25),
    magS: mat(0x5e6b7b, 0.82, 0.30),
    shaftSteel: mat(0xb6bfc9, 0.88, 0.20),
    bearRace: mat(0xcbd3dd, 0.92, 0.14),
    bearBall: mat(0xe4eaf2, 0.96, 0.08),
    fastener: mat(0x69737f, 0.84, 0.30),
    darkBore: mat(0x16191e, 0.25, 0.82),
    bobbin: mat(0xc5b89a, 0.05, 0.62),
    resCu: mat(0xb95c28, 0.80, 0.30),
    lacing: mat(0xdad2bc, 0.05, 0.70)
  };

  function ptRad(x, r, ang) {
    return new THREE.Vector3(x, r * Math.sin(ang), -r * Math.cos(ang));
  }

  function addM(parent, geo, material, px, py, pz, rx, ry, rz) {
    var mesh = new THREE.Mesh(geo, material);
    if (px || py || pz) mesh.position.set(px || 0, py || 0, pz || 0);
    if (rx || ry || rz) mesh.rotation.set(rx || 0, ry || 0, rz || 0);
    parent.add(mesh);
    return mesh;
  }

  function makeAxialLathe(profileXR, segs) {
    var pts = [];
    for (var i = 0; i < profileXR.length; i++) {
      pts.push(new THREE.Vector2(profileXR[i][1], profileXR[i][0]));
    }
    var geo = new THREE.LatheGeometry(pts, segs || 28);
    geo.rotateZ(-PI / 2);
    return geo;
  }

  function makeAxialExtrude(shape, xStart, xEnd, bevel) {
    var len = xEnd - xStart;
    var opts = { depth: len, bevelEnabled: false, curveSegments: 12, steps: 1 };
    var offset = xStart;
    if (bevel) {
      opts.bevelEnabled = true;
      opts.bevelThickness = bevel.t;
      opts.bevelSize = bevel.s;
      opts.bevelSegments = bevel.n || 1;
      opts.depth = Math.max(0.002, len - 2 * bevel.t);
      offset = xStart + bevel.t;
    }
    var geo = new THREE.ExtrudeGeometry(shape, opts);
    geo.rotateY(PI / 2);
    geo.translate(offset, 0, 0);
    return geo;
  }

  function makeHollowRingGeo(x0, x1, rIn, rOut, segs, ch) {
    var c = ch || 0;
    var p = c > 0
      ? [
          [x0 + c, rOut], [x1 - c, rOut], [x1, rOut - c], [x1, rIn + c],
          [x1 - c, rIn], [x0 + c, rIn], [x0, rIn + c], [x0, rOut - c], [x0 + c, rOut]
        ]
      : [[x0, rOut], [x1, rOut], [x1, rIn], [x0, rIn], [x0, rOut]];
    return makeAxialLathe(p, segs || 32);
  }

  function makeRectSweep(pts, width, thick, closed, fixedUp) {
    var n = pts.length;
    var hw = width * 0.5;
    var ht = thick * 0.5;
    var rings = [];
    var tan = new THREE.Vector3();
    var u = new THREE.Vector3();
    var v = new THREE.Vector3();
    var ref = new THREE.Vector3();

    for (var i = 0; i < n; i++) {
      var p = pts[i];
      if (closed) {
        var prev = pts[(i - 1 + n) % n];
        var next = pts[(i + 1) % n];
        tan.subVectors(next, prev).normalize();
      } else if (i === 0) {
        tan.subVectors(pts[1], p).normalize();
      } else if (i === n - 1) {
        tan.subVectors(p, pts[n - 2]).normalize();
      } else {
        tan.subVectors(pts[i + 1], pts[i - 1]).normalize();
      }

      if (fixedUp) {
        ref.copy(fixedUp);
      } else {
        ref.set(0, p.y, p.z);
        if (ref.lengthSq() < 1e-6) ref.set(0, 1, 0);
        else ref.normalize();
      }

      var proj = ref.dot(tan);
      u.copy(ref).addScaledVector(tan, -proj);
      if (u.lengthSq() < 1e-5) {
        ref.set(1, 0, 0);
        u.copy(ref).addScaledVector(tan, -ref.dot(tan));
      }
      u.normalize();
      v.crossVectors(tan, u).normalize();

      rings.push([
        new THREE.Vector3().copy(p).addScaledVector(u, ht).addScaledVector(v, hw),
        new THREE.Vector3().copy(p).addScaledVector(u, -ht).addScaledVector(v, hw),
        new THREE.Vector3().copy(p).addScaledVector(u, -ht).addScaledVector(v, -hw),
        new THREE.Vector3().copy(p).addScaledVector(u, ht).addScaledVector(v, -hw)
      ]);
    }

    var pos = [];
    function pushTri(a, b, c) {
      pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    }
    function pushQuad(a, b, c, d) {
      pushTri(a, b, c);
      pushTri(a, c, d);
    }

    var segCount = closed ? n : n - 1;
    for (var s = 0; s < segCount; s++) {
      var rA = rings[s];
      var rB = rings[(s + 1) % n];
      for (var f = 0; f < 4; f++) {
        var f2 = (f + 1) % 4;
        pushQuad(rA[f], rA[f2], rB[f2], rB[f]);
      }
    }
    if (!closed) {
      var r0 = rings[0];
      pushQuad(r0[0], r0[3], r0[2], r0[1]);
      var rL = rings[n - 1];
      pushQuad(rL[0], rL[1], rL[2], rL[3]);
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.computeVertexNormals();
    return geo;
  }

  class HelixCurve extends THREE.Curve {
    constructor(x0, x1, radius, turns, startAng) {
      super();
      this.x0 = x0;
      this.x1 = x1;
      this.radius = radius;
      this.turns = turns;
      this.startAng = startAng || 0;
    }
    getPoint(t, optionalTarget) {
      var out = optionalTarget || new THREE.Vector3();
      var ang = this.startAng + t * this.turns * PI2;
      var x = this.x0 + (this.x1 - this.x0) * t;
      return out.set(x, this.radius * Math.sin(ang), -this.radius * Math.cos(ang));
    }
  }

  class HairpinCrownCurve extends THREE.Curve {
    constructor(rStart, rEnd, spanAng, xExit, xPeak) {
      super();
      this.rStart = rStart;
      this.rEnd = rEnd;
      this.spanAng = spanAng;
      this.xExit = xExit;
      this.xPeak = xPeak;
    }
    getPoint(t, optionalTarget) {
      var out = optionalTarget || new THREE.Vector3();
      var ang = t * this.spanAng;
      var s = Math.sin(t * PI);
      var roof = Math.pow(s, 0.78);
      var x = this.xExit + (this.xPeak - this.xExit) * roof;
      var blend = 0.5 + 0.5 * Math.tanh((t - 0.5) * 14.0);
      var r = this.rStart + (this.rEnd - this.rStart) * blend;
      return out.set(x, r * Math.sin(ang), -r * Math.cos(ang));
    }
  }

  class TwistLegCurve extends THREE.Curve {
    constructor(rStart, rEnd, twistAng, x0, x1) {
      super();
      this.rStart = rStart;
      this.rEnd = rEnd;
      this.twistAng = twistAng;
      this.x0 = x0;
      this.x1 = x1;
    }
    getPoint(t, optionalTarget) {
      var out = optionalTarget || new THREE.Vector3();
      var x = this.x0 + (this.x1 - this.x0) * t;
      var uAng = t < 0.72 ? t / 0.72 : 1.0;
      var smoothA = uAng * uAng * (3.0 - 2.0 * uAng);
      var ang = this.twistAng * smoothA;
      var uRad = t < 0.60 ? 0.0 : (t > 0.86 ? 1.0 : (t - 0.60) / 0.26);
      var smoothR = uRad * uRad * (3.0 - 2.0 * uRad);
      var r = this.rStart + (this.rEnd - this.rStart) * smoothR;
      return out.set(x, r * Math.sin(ang), -r * Math.cos(ang));
    }
  }

  class CageWaveCurve extends THREE.Curve {
    constructor(xMid, rPitch, nBalls, ampX, ampR, phase) {
      super();
      this.xMid = xMid;
      this.rPitch = rPitch;
      this.nBalls = nBalls;
      this.ampX = ampX;
      this.ampR = ampR;
      this.phase = phase;
    }
    getPoint(t, optionalTarget) {
      var out = optionalTarget || new THREE.Vector3();
      var ang = t * PI2;
      var wave = Math.cos(ang * this.nBalls + this.phase);
      var x = this.xMid + this.ampX * wave;
      var r = this.rPitch + this.ampR * wave;
      return out.set(x, r * Math.sin(ang), -r * Math.cos(ang));
    }
  }

  class SmoothPathCurve extends THREE.Curve {
    constructor(ctrlPts) {
      super();
      this.spline = new THREE.CatmullRomCurve3(ctrlPts);
    }
    getPoint(t, optionalTarget) {
      return this.spline.getPoint(t, optionalTarget || new THREE.Vector3());
    }
  }

  function makeBoltGroup(rHead, hHead, rWash, matHead) {
    var g = new THREE.Group();
    var wash = new THREE.CylinderGeometry(rWash, rWash, hHead * 0.22, 12);
    wash.rotateZ(PI / 2);
    addM(g, wash, M.aluMach, hHead * 0.11, 0, 0);
    var head = new THREE.CylinderGeometry(rHead, rHead, hHead, 6);
    head.rotateZ(PI / 2);
    addM(g, head, matHead || M.fastener, hHead * 0.72, 0, 0);
    var sock = new THREE.CylinderGeometry(rHead * 0.45, rHead * 0.45, hHead * 0.18, 6);
    sock.rotateZ(PI / 2);
    addM(g, sock, M.darkBore, hHead * 1.16, 0, 0);
    return g;
  }

  function makeKeywayHolePath(rBore, keyW, keyDepth, rotOffset) {
    var path = new THREE.Path();
    var halfW = keyW * 0.5;
    var alpha = Math.asin(Math.min(0.95, halfW / rBore));
    var aMid = PI / 2 + (rotOffset || 0);
    var a1 = aMid - alpha;
    var a2 = aMid + alpha;
    var rKey = rBore + keyDepth;
    var c1 = Math.cos(a1), s1 = Math.sin(a1);
    var c2 = Math.cos(a2), s2 = Math.sin(a2);
    var cm = Math.cos(aMid), sm = Math.sin(aMid);
    var tx = -sm, ty = cm;

    path.moveTo(rBore * c2, rBore * s2);
    path.lineTo(rKey * cm + halfW * tx, rKey * sm + halfW * ty);
    path.lineTo(rKey * cm - halfW * tx, rKey * sm - halfW * ty);
    path.lineTo(rBore * c1, rBore * s1);
    path.absarc(0, 0, rBore, a1, a2 - PI2, true);
    return path;
  }

  function buildCore() {
    var g = new THREE.Group();
    var shape = new THREE.Shape();
    var nNotch = 12;
    var nOuterPer = 4;
    var totalOuter = nNotch * nOuterPer;
    for (var o = 0; o < totalOuter; o++) {
      var a = (o / totalOuter) * PI2;
      var mod = o % nOuterPer;
      if (mod === 0) {
        var da = 0.018;
        var pL = [R_STAT_OUT * Math.cos(a - da), R_STAT_OUT * Math.sin(a - da)];
        var pM = [(R_STAT_OUT - 0.015) * Math.cos(a), (R_STAT_OUT - 0.015) * Math.sin(a)];
        var pR = [R_STAT_OUT * Math.cos(a + da), R_STAT_OUT * Math.sin(a + da)];
        if (o === 0) shape.moveTo(pL[0], pL[1]);
        else shape.lineTo(pL[0], pL[1]);
        shape.lineTo(pM[0], pM[1]);
        shape.lineTo(pR[0], pR[1]);
      } else {
        var rOut = R_STAT_OUT;
        if (mod === 2 && ((o / nOuterPer) | 0) % 3 === 0) rOut = R_STAT_OUT - 0.010;
        shape.lineTo(rOut * Math.cos(a), rOut * Math.sin(a));
      }
    }
    shape.closePath();

    var hole = new THREE.Path();
    var rTip = R_STAT_IN;
    var rMouth = 0.580;
    var rBack = 0.764;
    var hwOpen = 0.008;
    var hwSlot = 0.019;
    var first = true;
    for (var s = 0; s < N_SLOTS; s++) {
      var th = s * SLOT_PITCH;
      var ca = Math.cos(th), sa = Math.sin(th);
      var tx = -sa, ty = ca;
      var aOpen = Math.asin(hwOpen / rTip);
      var aPrev = th - SLOT_PITCH * 0.5;
      var aL = th - aOpen;
      var aR = th + aOpen;
      var pts = [
        [rTip * Math.cos(aPrev), rTip * Math.sin(aPrev)],
        [rTip * Math.cos(aL), rTip * Math.sin(aL)],
        [rMouth * ca - hwOpen * tx, rMouth * sa - hwOpen * ty],
        [0.584 * ca - hwSlot * tx, 0.584 * sa - hwSlot * ty],
        [rBack * ca - hwSlot * tx, rBack * sa - hwSlot * ty],
        [rBack * ca + hwSlot * tx, rBack * sa + hwSlot * ty],
        [0.584 * ca + hwSlot * tx, 0.584 * sa + hwSlot * ty],
        [rMouth * ca + hwOpen * tx, rMouth * sa + hwOpen * ty],
        [rTip * Math.cos(aR), rTip * Math.sin(aR)]
      ];
      for (var k = 0; k < pts.length; k++) {
        if (first) {
          hole.moveTo(pts[k][0], pts[k][1]);
          first = false;
        } else {
          hole.lineTo(pts[k][0], pts[k][1]);
        }
      }
    }
    hole.closePath();
    shape.holes.push(hole);

    var halfL = L_CORE * 0.5;
    var geoFront = makeAxialExtrude(shape, -halfL + 0.016, -0.002);
    var geoBack = makeAxialExtrude(shape, 0.002, halfL - 0.016);
    addM(g, geoFront, M.steelCore);
    addM(g, geoBack, M.steelCoreAlt);

    var midBand = makeHollowRingGeo(-0.002, 0.002, rBack + 0.002, R_STAT_OUT - 0.001, 36);
    addM(g, midBand, M.lamGroove);

    var endCapL = makeHollowRingGeo(-halfL, -halfL + 0.016, rBack + 0.004, R_STAT_OUT - 0.002, 36, 0.006);
    var endCapR = makeHollowRingGeo(halfL - 0.016, halfL, rBack + 0.004, R_STAT_OUT - 0.002, 36, 0.006);
    addM(g, endCapL, M.steelCoreAlt);
    addM(g, endCapR, M.steelCoreAlt);

    var grooveGeo = new THREE.CylinderGeometry(R_STAT_OUT + 0.0008, R_STAT_OUT + 0.0008, 0.006, 36, 1, true);
    grooveGeo.rotateZ(PI / 2);
    var nBands = 16;
    for (var b = 0; b < nBands; b++) {
      var bx = -halfL + 0.042 + (b / (nBands - 1)) * (L_CORE - 0.084);
      addM(g, grooveGeo, M.lamGroove, bx, 0, 0);
    }

    var seamGeo = new THREE.BoxGeometry(L_CORE - 0.036, 0.011, 0.011);
    for (var w = 0; w < nNotch; w++) {
      var wa = (w / nNotch) * PI2;
      var p = ptRad(0, R_STAT_OUT - 0.008, wa);
      addM(g, seamGeo, M.weldSeam, p.x, p.y, p.z, wa, 0, 0);
    }

    var toothClampGeo = new THREE.BoxGeometry(0.014, 0.022, 0.024);
    for (var tc = 0; tc < N_SLOTS; tc += 2) {
      var ta = (tc + 0.5) * SLOT_PITCH;
      var pL = ptRad(-halfL + 0.007, 0.670, ta);
      var pR = ptRad(halfL - 0.007, 0.670, ta);
      addM(g, toothClampGeo, M.steelCore, pL.x, pL.y, pL.z, ta, 0, 0);
      addM(g, toothClampGeo, M.steelCore, pR.x, pR.y, pR.z, ta, 0, 0);
    }
    return g;
  }

  function buildPaper() {
    var g = new THREE.Group();
    var rIn = 0.587;
    var rOut = 0.761;
    var hwO = 0.0175;
    var tWall = 0.0025;
    var hwI = hwO - tWall;
    var rBackI = rOut - tWall;

    var uShape = new THREE.Shape();
    uShape.moveTo(rIn, -hwO);
    uShape.lineTo(rOut, -hwO);
    uShape.lineTo(rOut, hwO);
    uShape.lineTo(rIn, hwO);
    uShape.lineTo(rIn, hwI);
    uShape.lineTo(rBackI, hwI);
    uShape.lineTo(rBackI, -hwI);
    uShape.lineTo(rIn, -hwI);
    uShape.closePath();

    var linerGeo = makeAxialExtrude(uShape, -0.475, 0.475);

    var cuffShape = new THREE.Shape();
    var cwO = hwO + 0.0022;
    cuffShape.moveTo(rIn - 0.002, -cwO);
    cuffShape.lineTo(rOut + 0.002, -cwO);
    cuffShape.lineTo(rOut + 0.002, cwO);
    cuffShape.lineTo(rIn - 0.002, cwO);
    cuffShape.lineTo(rIn - 0.002, hwO);
    cuffShape.lineTo(rOut, hwO);
    cuffShape.lineTo(rOut, -hwO);
    cuffShape.lineTo(rIn - 0.002, -hwO);
    cuffShape.closePath();

    var cuffGeoL = makeAxialExtrude(cuffShape, -0.476, -0.443);
    var cuffGeoR = makeAxialExtrude(cuffShape, 0.443, 0.476);

    var wedgeGeo = new THREE.BoxGeometry(0.920, 0.005, 0.032);
    var sepGeo = new THREE.BoxGeometry(0.916, 0.003, 0.029);

    for (var s = 0; s < N_SLOTS; s++) {
      var a = s * SLOT_PITCH;
      var slotG = new THREE.Group();
      slotG.rotation.x = a;
      addM(slotG, linerGeo, M.paper);
      addM(slotG, cuffGeoL, M.paper);
      addM(slotG, cuffGeoR, M.paper);
      addM(slotG, wedgeGeo, M.wedge, 0, 0, -0.5865);
      addM(slotG, sepGeo, M.wedge, 0, 0, -0.6735);
      g.add(slotG);
    }

    var cuffRingL = makeHollowRingGeo(-0.464, -0.454, 0.586, 0.592, 36);
    var cuffRingR = makeHollowRingGeo(0.454, 0.464, 0.586, 0.592, 36);
    addM(g, cuffRingL, M.wedge);
    addM(g, cuffRingR, M.wedge);
    return g;
  }

  function buildHairpin() {
    var g = new THREE.Group();
    var wCu = 0.025;
    var tCu = 0.031;
    var spanAng = COIL_SPAN * SLOT_PITCH;

    function makeHairpinGeo(rA, rB, xPeak) {
      var pts = [];
      pts.push(ptRad(0.510, rA, 0));
      pts.push(ptRad(-0.455, rA, 0));
      var curve = new HairpinCrownCurve(rA, rB, spanAng, -0.455, xPeak);
      var nCrown = 8;
      for (var i = 1; i < nCrown; i++) {
        pts.push(curve.getPoint(i / nCrown));
      }
      pts.push(ptRad(-0.455, rB, spanAng));
      pts.push(ptRad(0.510, rB, spanAng));
      return makeRectSweep(pts, wCu, tCu, false);
    }

    var pinInnerGeo = makeHairpinGeo(LAYER_R[0], LAYER_R[1], -0.692);
    var pinOuterGeo = makeHairpinGeo(LAYER_R[2], LAYER_R[3], -0.718);

    for (var s = 0; s < N_SLOTS; s++) {
      var a = s * SLOT_PITCH;
      addM(g, pinInnerGeo, M.cuEnamelA, 0, 0, 0, a, 0, 0);
      addM(g, pinOuterGeo, M.cuEnamelB, 0, 0, 0, a, 0, 0);
    }

    var laceIn = new THREE.TorusGeometry(0.590, 0.007, 8, 36);
    laceIn.rotateY(PI / 2);
    var laceOut = new THREE.TorusGeometry(0.758, 0.007, 8, 36);
    laceOut.rotateY(PI / 2);
    addM(g, laceIn, M.lacing, -0.565, 0, 0);
    addM(g, laceOut, M.lacing, -0.575, 0, 0);

    var clipGeo = new THREE.BoxGeometry(0.020, 0.012, 0.172);
    for (var c = 0; c < 12; c++) {
      var ca = (c / 12) * PI2 + SLOT_PITCH * 0.5;
      var cp = ptRad(-0.570, 0.674, ca);
      addM(g, clipGeo, M.lacing, cp.x, cp.y, cp.z, ca, 0, 0);
    }

    var crownSep = makeHollowRingGeo(-0.625, -0.530, 0.671, 0.676, 36);
    addM(g, crownSep, M.wedge);
    return g;
  }

  function buildWeld() {
    var g = new THREE.Group();
    var wCu = 0.024;
    var tCu = 0.026;
    var halfTwist = (COIL_SPAN * 0.5) * SLOT_PITCH;
    var rPairIn = (LAYER_R[0] + LAYER_R[1]) * 0.5;
    var rPairOut = (LAYER_R[2] + LAYER_R[3]) * 0.5;

    function makeLegGeo(r0, r1, twistAng) {
      var curve = new TwistLegCurve(r0, r1, twistAng, 0.510, 0.752);
      var pts = [];
      var segs = 4;
      for (var i = 0; i <= segs; i++) {
        pts.push(curve.getPoint(i / segs));
      }
      return makeRectSweep(pts, wCu, tCu, false);
    }

    var legGeo0 = makeLegGeo(LAYER_R[0], rPairIn - 0.0135, halfTwist);
    var legGeo1 = makeLegGeo(LAYER_R[1], rPairIn + 0.0135, -halfTwist);
    var legGeo2 = makeLegGeo(LAYER_R[2], rPairOut - 0.0135, halfTwist);
    var legGeo3 = makeLegGeo(LAYER_R[3], rPairOut + 0.0135, -halfTwist);

    for (var s = 0; s < N_SLOTS; s++) {
      var a = s * SLOT_PITCH;
      addM(g, legGeo0, M.cuEnamelA, 0, 0, 0, a, 0, 0);
      addM(g, legGeo1, M.cuEnamelA, 0, 0, 0, a, 0, 0);
      addM(g, legGeo2, M.cuEnamelB, 0, 0, 0, a, 0, 0);
      addM(g, legGeo3, M.cuEnamelB, 0, 0, 0, a, 0, 0);
    }

    var beadGeo = new THREE.SphereGeometry(0.020, 8, 5);
    beadGeo.scale(1.25, 0.80, 1.38);

    var collarGeo = new THREE.BoxGeometry(0.056, 0.032, 0.062);
    var tipStubGeo = new THREE.BoxGeometry(0.014, 0.026, 0.052);

    for (var k = 0; k < N_SLOTS; k++) {
      var ak = (k + 3) * SLOT_PITCH;
      var pInCol = ptRad(0.720, rPairIn, ak);
      var pOutCol = ptRad(0.720, rPairOut, ak);
      addM(g, collarGeo, M.epoxyCoat, pInCol.x, pInCol.y, pInCol.z, ak, 0, 0);
      addM(g, collarGeo, M.epoxyCoat, pOutCol.x, pOutCol.y, pOutCol.z, ak, 0, 0);

      var pInSt = ptRad(0.752, rPairIn, ak);
      var pOutSt = ptRad(0.752, rPairOut, ak);
      addM(g, tipStubGeo, M.cuBright, pInSt.x, pInSt.y, pInSt.z, ak, 0, 0);
      addM(g, tipStubGeo, M.cuBright, pOutSt.x, pOutSt.y, pOutSt.z, ak, 0, 0);

      var pInB = ptRad(0.766, rPairIn, ak);
      var pOutB = ptRad(0.766, rPairOut, ak);
      addM(g, beadGeo, M.cuBright, pInB.x, pInB.y, pInB.z, ak, 0, 0);
      addM(g, beadGeo, M.cuBright, pOutB.x, pOutB.y, pOutB.z, ak, 0, 0);
    }

    var barIn = makeHollowRingGeo(0.675, 0.756, 0.590, 0.598, 36, 0.003);
    var barMid = makeHollowRingGeo(0.668, 0.764, 0.669, 0.678, 36, 0.003);
    var barOut = makeHollowRingGeo(0.675, 0.756, 0.752, 0.760, 36, 0.003);
    addM(g, barIn, M.epoxyRing);
    addM(g, barMid, M.epoxyCoat);
    addM(g, barOut, M.epoxyRing);

    var resinRimIn = makeHollowRingGeo(0.692, 0.742, 0.600, 0.666, 36);
    var resinRimOut = makeHollowRingGeo(0.692, 0.742, 0.680, 0.750, 36);
    addM(g, resinRimIn, M.epoxyCoat);
    addM(g, resinRimOut, M.epoxyCoat);
    return g;
  }

  function buildBusring() {
    var g = new THREE.Group();
    var carrierProf = [
      [0.812, 0.818], [0.958, 0.818], [0.964, 0.812], [0.964, 0.662],
      [0.958, 0.656], [0.812, 0.656], [0.806, 0.662], [0.806, 0.812],
      [0.812, 0.818]
    ];
    addM(g, makeAxialLathe(carrierProf, 36), M.polyDark);

    var wallR = [0.694, 0.734, 0.774];
    for (var w = 0; w < wallR.length; w++) {
      var sepRing = makeHollowRingGeo(0.958, 0.986, wallR[w] - 0.005, wallR[w] + 0.005, 36);
      addM(g, sepRing, M.polyDark);
    }
    addM(g, makeHollowRingGeo(0.958, 0.986, 0.656, 0.664, 36), M.polyDark);
    addM(g, makeHollowRingGeo(0.958, 0.986, 0.810, 0.818, 36), M.polyDark);

    var ribGeo = new THREE.BoxGeometry(0.028, 0.016, 0.156);
    for (var r = 0; r < 12; r++) {
      var ra = (r / 12) * PI2;
      var rp = ptRad(0.822, 0.737, ra);
      addM(g, ribGeo, M.polyDark, rp.x, rp.y, rp.z, ra, 0, 0);
    }

    var tabShape = new THREE.Shape();
    tabShape.moveTo(0.810, -0.042);
    tabShape.lineTo(0.882, -0.032);
    tabShape.absarc(0.882, 0, 0.032, -PI / 2, PI / 2, false);
    tabShape.lineTo(0.810, 0.042);
    tabShape.closePath();
    var tabHole = new THREE.Path();
    tabHole.absarc(0.882, 0, 0.014, 0, PI2, true);
    tabShape.holes.push(tabHole);
    var tabGeo = makeAxialExtrude(tabShape, 0.840, 0.892, { t: 0.004, s: 0.004, n: 1 });
    var bushGeo = makeHollowRingGeo(0.838, 0.894, 0.012, 0.018, 12);
    var tabAngles = [0.35, 2.79, 3.65, 5.75];
    for (var tb = 0; tb < tabAngles.length; tb++) {
      var ta = tabAngles[tb];
      addM(g, tabGeo, M.polyDark, 0, 0, 0, ta, 0, 0);
      var bp = ptRad(0, 0.882, ta);
      addM(g, bushGeo, M.brass, 0, bp.y, bp.z);
    }

    var busSpecs = [
      { r: 0.678, a0: -0.45, a1: 4.35, segs: 28 },
      { r: 0.714, a0: 0.55, a1: 4.95, segs: 26 },
      { r: 0.754, a0: 1.05, a1: 5.50, segs: 26 },
      { r: 0.792, a0: 0.25, a1: 5.95, segs: 30 }
    ];
    for (var b = 0; b < busSpecs.length; b++) {
      var sp = busSpecs[b];
      var arcPts = [];
      for (var i = 0; i <= sp.segs; i++) {
        var ang = sp.a0 + (sp.a1 - sp.a0) * (i / sp.segs);
        arcPts.push(ptRad(0.970, sp.r, ang));
      }
      addM(g, makeRectSweep(arcPts, 0.022, 0.014, false), M.cuBright);
    }

    var weldLinks = [
      { k: 1, rBus: 0.678 }, { k: 17, rBus: 0.678 }, { k: 31, rBus: 0.678 },
      { k: 9, rBus: 0.714 }, { k: 21, rBus: 0.714 }, { k: 33, rBus: 0.714 },
      { k: 11, rBus: 0.754 }, { k: 23, rBus: 0.754 }, { k: 35, rBus: 0.754 },
      { k: 13, rBus: 0.792 }, { k: 25, rBus: 0.792 }, { k: 37, rBus: 0.792 }
    ];
    var rPairOut = (LAYER_R[2] + LAYER_R[3]) * 0.5;
    for (var l = 0; l < weldLinks.length; l++) {
      var wl = weldLinks[l];
      var la = (wl.k + 3) * SLOT_PITCH;
      var lPts = [
        ptRad(0.968, wl.rBus, la),
        ptRad(0.840, wl.rBus, la),
        ptRad(0.818, rPairOut, la),
        ptRad(0.790, rPairOut, la)
      ];
      addM(g, makeRectSweep(lPts, 0.020, 0.012, false), M.cuBright);
    }

    var zOffsets = [-0.140, 0.0, 0.140];
    var srcR = [0.714, 0.754, 0.792];
    var upX = new THREE.Vector3(1, 0, 0);
    var lugShape = new THREE.Shape();
    lugShape.moveTo(-0.040, -0.055);
    lugShape.lineTo(0.040, -0.055);
    lugShape.lineTo(0.040, 0.032);
    lugShape.absarc(0, 0.032, 0.040, 0, PI, false);
    lugShape.closePath();
    var lugHole = new THREE.Path();
    lugHole.absarc(0, 0.032, 0.017, 0, PI2, true);
    lugShape.holes.push(lugHole);
    var lugGeo = new THREE.ExtrudeGeometry(lugShape, {
      depth: 0.020, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1, curveSegments: 10
    });
    lugGeo.rotateY(PI / 2);

    var studCyl = new THREE.CylinderGeometry(0.014, 0.014, 0.055, 10);
    studCyl.rotateZ(PI / 2);
    var nutHex = new THREE.CylinderGeometry(0.026, 0.026, 0.018, 6);
    nutHex.rotateZ(PI / 2);
    var washCyl = new THREE.CylinderGeometry(0.030, 0.030, 0.005, 12);
    washCyl.rotateZ(PI / 2);

    for (var p = 0; p < 3; p++) {
      var zp = zOffsets[p];
      var xLead = 0.895 + (p - 1) * 0.012;
      var angStart = PI / 2 + Math.atan2(zp, srcR[p]);
      var pStart = ptRad(0.968, srcR[p], angStart);
      var leadPts = [
        pStart,
        new THREE.Vector3(0.960, 0.835, zp),
        new THREE.Vector3(xLead, 0.915, zp),
        new THREE.Vector3(xLead, 1.075, zp)
      ];
      addM(g, makeRectSweep(leadPts, 0.052, 0.018, false, upX), M.cuBright);
      addM(g, lugGeo, M.cuBright, xLead - 0.010, 1.115, zp);
      addM(g, studCyl, M.fastener, xLead + 0.012, 1.147, zp);
      addM(g, washCyl, M.aluMach, xLead + 0.018, 1.147, zp);
      addM(g, nutHex, M.fastener, xLead + 0.028, 1.147, zp);
    }

    var hvBase = new THREE.BoxGeometry(0.145, 0.140, 0.440);
    addM(g, hvBase, M.hvOrange, 0.895, 0.925, 0);
    var hvFlange = new THREE.BoxGeometry(0.115, 0.032, 0.560);
    addM(g, hvFlange, M.hvOrange, 0.895, 0.870, 0);

    var finGeo = new THREE.BoxGeometry(0.156, 0.215, 0.016);
    var finZ = [-0.212, -0.070, 0.070, 0.212];
    for (var f = 0; f < finZ.length; f++) {
      addM(g, finGeo, M.hvOrange, 0.895, 0.995, finZ[f]);
    }

    var clampBolt = makeBoltGroup(0.019, 0.020, 0.025, M.fastener);
    var bL = clampBolt.clone();
    bL.position.set(0.895, 0.886, -0.246);
    bL.rotation.z = PI / 2;
    g.add(bL);
    var bR = clampBolt.clone();
    bR.position.set(0.895, 0.886, 0.246);
    bR.rotation.z = PI / 2;
    g.add(bR);

    var gromGeo = new THREE.BoxGeometry(0.050, 0.044, 0.076);
    for (var gr = 0; gr < 3; gr++) {
      addM(g, gromGeo, M.rubber, 0.895 + (gr - 1) * 0.012, 1.008, zOffsets[gr]);
    }
    return g;
  }

  function buildJacket() {
    var barrel = new THREE.Group();
    var rIn = 0.874;
    var rCore = 0.930;
    var rLand = 1.018;
    var rG = 0.992;

    var barrelProf = [
      [-0.532, rLand], [-0.506, rLand], [-0.506, rG], [-0.486, rG], [-0.486, rLand],
      [-0.464, rLand], [-0.464, rG], [-0.444, rG], [-0.444, rLand],
      [-0.422, rLand], [-0.414, rCore],
      [0.414, rCore], [0.422, rLand],
      [0.444, rLand], [0.444, rG], [0.464, rG], [0.464, rLand],
      [0.486, rLand], [0.486, rG], [0.506, rG], [0.506, rLand],
      [0.532, rLand], [0.540, rLand - 0.008], [0.540, rIn + 0.008],
      [0.532, rIn], [-0.532, rIn], [-0.540, rIn + 0.008],
      [-0.540, rLand - 0.008], [-0.532, rLand]
    ];
    addM(barrel, makeAxialLathe(barrelProf, 36), M.aluCast);

    var landFaceL = makeHollowRingGeo(-0.540, -0.520, rIn + 0.004, rLand - 0.002, 36);
    var landFaceR = makeHollowRingGeo(0.520, 0.540, rIn + 0.004, rLand - 0.002, 36);
    addM(barrel, landFaceL, M.aluMach);
    addM(barrel, landFaceR, M.aluMach);

    var helix = new HelixCurve(-0.395, 0.395, 0.966, 6.0, 0);
    var hPts = [];
    var hSegs = 144;
    for (var i = 0; i <= hSegs; i++) {
      hPts.push(helix.getPoint(i / hSegs));
    }
    addM(barrel, makeRectSweep(hPts, 0.026, 0.078, false), M.aluMach);

    var oringGeo = new THREE.TorusGeometry(1.006, 0.013, 8, 32);
    oringGeo.rotateY(PI / 2);
    var oringX = [-0.496, -0.454, 0.454, 0.496];
    for (var o = 0; o < oringX.length; o++) {
      addM(barrel, oringGeo, M.rubber, oringX[o], 0, 0);
    }

    var baffleGeo = new THREE.BoxGeometry(0.830, 0.022, 0.068);
    addM(barrel, baffleGeo, M.aluCast, 0, 0, 0.964);

    var portShape = new THREE.Shape();
    portShape.absarc(-0.062, 0, 0.040, PI / 2, PI * 1.5, false);
    portShape.absarc(0.062, 0, 0.040, -PI / 2, PI / 2, false);
    portShape.closePath();
    var pHoleL = new THREE.Path();
    pHoleL.absarc(-0.062, 0, 0.014, 0, PI2, true);
    var pHoleR = new THREE.Path();
    pHoleR.absarc(0.062, 0, 0.014, 0, PI2, true);
    portShape.holes.push(pHoleL, pHoleR);
    var portFlangeGeo = new THREE.ExtrudeGeometry(portShape, {
      depth: 0.028, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 1, curveSegments: 10
    });

    var portNeckGeo = new THREE.CylinderGeometry(0.056, 0.066, 0.145, 14);
    portNeckGeo.rotateX(PI / 2);
    var portTipGeo = new THREE.CylinderGeometry(0.048, 0.054, 0.065, 14);
    portTipGeo.rotateX(PI / 2);
    var portBoreGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.080, 12);
    portBoreGeo.rotateX(PI / 2);
    var portBeadGeo = new THREE.TorusGeometry(0.052, 0.007, 8, 16);
    var pBoltProto = makeBoltGroup(0.016, 0.018, 0.022, M.fastener);

    var portXs = [-0.30, 0.30];
    for (var pp = 0; pp < 2; pp++) {
      var px = portXs[pp];
      addM(barrel, portNeckGeo, M.aluCast, px, 0, 1.035);
      addM(barrel, portFlangeGeo, M.aluMach, px, 0, 1.095);
      addM(barrel, portTipGeo, M.aluMach, px, 0, 1.148);
      addM(barrel, portBeadGeo, M.aluMach, px, 0, 1.170);
      addM(barrel, portBoreGeo, M.darkBore, px, 0, 1.146);
      var gusGeo = new THREE.BoxGeometry(0.024, 0.092, 0.092);
      addM(barrel, gusGeo, M.aluCast, px, 0, 1.010);

      for (var bs = -1; bs <= 1; bs += 2) {
        var pb = pBoltProto.clone();
        pb.position.set(px + bs * 0.062, 0, 1.124);
        pb.rotation.y = -PI / 2;
        barrel.add(pb);
      }
    }

    var lugShape = new THREE.Shape();
    lugShape.moveTo(0.985, -0.062);
    lugShape.lineTo(1.092, -0.046);
    lugShape.absarc(1.092, 0, 0.046, -PI / 2, PI / 2, false);
    lugShape.lineTo(0.985, 0.062);
    lugShape.closePath();
    var lugHole = new THREE.Path();
    lugHole.absarc(1.092, 0, 0.022, 0, PI2, true);
    lugShape.holes.push(lugHole);
    var lugGeoL = makeAxialExtrude(lugShape, -0.534, -0.434, { t: 0.005, s: 0.004, n: 1 });
    var lugGeoR = makeAxialExtrude(lugShape, 0.434, 0.534, { t: 0.005, s: 0.004, n: 1 });
    var lugAngles = [PI * 0.25, PI * 0.75, PI * 1.25, PI * 1.75];
    for (var la = 0; la < lugAngles.length; la++) {
      addM(barrel, lugGeoL, M.aluCast, 0, 0, 0, lugAngles[la], 0, 0);
      addM(barrel, lugGeoR, M.aluCast, 0, 0, 0, lugAngles[la], 0, 0);
    }

    var oilPipeGeo = new THREE.CylinderGeometry(0.024, 0.024, 1.06, 12);
    oilPipeGeo.rotateZ(PI / 2);
    addM(barrel, oilPipeGeo, M.aluMach, 0, 0, -1.045);

    var oilFeedBoss = new THREE.CylinderGeometry(0.038, 0.044, 0.120, 12);
    oilFeedBoss.rotateX(PI / 2);
    addM(barrel, oilFeedBoss, M.brass, 0, 0, -1.090);
    var oilFeedBore = new THREE.CylinderGeometry(0.022, 0.022, 0.060, 10);
    oilFeedBore.rotateX(PI / 2);
    addM(barrel, oilFeedBore, M.darkBore, 0, 0, -1.128);

    var clampGeo = new THREE.BoxGeometry(0.044, 0.072, 0.078);
    var banjoCyl = new THREE.CylinderGeometry(0.036, 0.036, 0.046, 12);
    var clampX = [-0.48, -0.18, 0.18, 0.48];
    for (var cl = 0; cl < clampX.length; cl++) {
      addM(barrel, clampGeo, M.aluCast, clampX[cl], 0, -1.028);
    }
    addM(barrel, banjoCyl, M.brass, -0.515, 0, -1.045, PI / 2, 0, 0);
    addM(barrel, banjoCyl, M.brass, 0.515, 0, -1.045, PI / 2, 0, 0);

    var sensCyl = new THREE.CylinderGeometry(0.024, 0.028, 0.090, 10);
    var spPos = ptRad(-0.475, 1.042, PI * 0.62);
    addM(barrel, sensCyl, M.brass, spPos.x, spPos.y, spPos.z, PI * 0.62 - PI / 2, 0, 0);

    function makeSprayRing(xCenter, sideSign) {
      var sg = new THREE.Group();
      var x0 = xCenter - 0.040;
      var x1 = xCenter + 0.040;
      var ringGeo = makeHollowRingGeo(x0, x1, 0.792, 0.884, 32, 0.008);
      addM(sg, ringGeo, M.aluMach);

      var ribRing = makeHollowRingGeo(xCenter - 0.012, xCenter + 0.012, 0.882, 0.900, 32, 0.003);
      addM(sg, ribRing, M.aluCast);

      var nozBody = new THREE.CylinderGeometry(0.011, 0.016, 0.032, 8);
      var nozTip = new THREE.CylinderGeometry(0.006, 0.006, 0.010, 8);
      var nozHex = new THREE.CylinderGeometry(0.019, 0.019, 0.012, 6);
      var nNoz = 12;
      for (var n = 0; n < nNoz; n++) {
        var na = (n / nNoz) * PI2 + PI / nNoz;
        var ng = new THREE.Group();
        ng.rotation.x = na;
        var nb = new THREE.Mesh(nozBody, M.brass);
        nb.position.set(xCenter, 0, -0.782);
        nb.rotation.x = PI / 2;
        ng.add(nb);
        var nh = new THREE.Mesh(nozHex, M.brass);
        nh.position.set(xCenter, 0, -0.796);
        nh.rotation.x = PI / 2;
        ng.add(nh);
        var nt = new THREE.Mesh(nozTip, M.darkBore);
        nt.position.set(xCenter, 0, -0.764);
        nt.rotation.x = PI / 2;
        ng.add(nt);
        sg.add(ng);
      }

      var earShape = new THREE.Shape();
      earShape.moveTo(0.876, -0.034);
      earShape.lineTo(0.946, -0.026);
      earShape.absarc(0.946, 0, 0.026, -PI / 2, PI / 2, false);
      earShape.lineTo(0.876, 0.034);
      earShape.closePath();
      var earGeo = makeAxialExtrude(earShape, xCenter - 0.020, xCenter + 0.020, { t: 0.003, s: 0.003, n: 1 });
      var boltS = makeBoltGroup(0.015, 0.018, 0.020, M.fastener);
      var earAngles = [PI * 0.25, PI * 0.75, PI * 1.25, PI * 1.75];
      for (var e = 0; e < earAngles.length; e++) {
        var ea = earAngles[e];
        addM(sg, earGeo, M.aluMach, 0, 0, 0, ea, 0, 0);
        var ep = ptRad(xCenter + sideSign * 0.020, 0.946, ea);
        var eb = boltS.clone();
        eb.position.copy(ep);
        if (sideSign < 0) eb.rotation.y = PI;
        sg.add(eb);
      }

      var unionNeck = new THREE.CylinderGeometry(0.026, 0.030, 0.160, 10);
      unionNeck.rotateX(PI / 2);
      addM(sg, unionNeck, M.aluMach, xCenter, 0, -0.960);
      var unionHead = new THREE.CylinderGeometry(0.036, 0.036, 0.044, 12);
      unionHead.rotateZ(PI / 2);
      addM(sg, unionHead, M.brass, xCenter, 0, -1.045);
      var unionBolt = makeBoltGroup(0.020, 0.022, 0.028, M.brass);
      unionBolt.position.set(xCenter + sideSign * 0.022, 0, -1.045);
      if (sideSign < 0) unionBolt.rotation.y = PI;
      sg.add(unionBolt);
      return sg;
    }

    var deSpray = makeSprayRing(-0.62, -1);
    var ndeSpray = makeSprayRing(0.62, 1);
    return { barrel: barrel, deSpray: deSpray, ndeSpray: ndeSpray };
  }

  function buildRotorCore() {
    var g = new THREE.Group();
    var uC = 0.440;
    var vC = 0.078;
    var alpha = 40 * PI / 180;
    var cA = Math.cos(alpha), sA = Math.sin(alpha);
    var halfLp = 0.075;
    var halfTp = 0.0175;
    var coolR = 0.304;
    var coolRad = 0.031;

    function makeSegShape(skew) {
      var sh = new THREE.Shape();
      var nOut = 64;
      for (var i = 0; i < nOut; i++) {
        var a = (i / nOut) * PI2;
        var rel = ((a - skew) % POLE_PITCH + POLE_PITCH) % POLE_PITCH;
        var distBoundary = Math.min(Math.abs(rel - POLE_PITCH * 0.5), 1.0);
        var r = R_ROT_OUT;
        if (distBoundary < 0.065) {
          r -= 0.007 * (1.0 - distBoundary / 0.065);
        }
        var x = r * Math.cos(a), y = r * Math.sin(a);
        if (i === 0) sh.moveTo(x, y);
        else sh.lineTo(x, y);
      }
      sh.closePath();

      sh.holes.push(makeKeywayHolePath(R_ROT_IN, 0.048, 0.022, 0));

      for (var c = 0; c < N_POLES; c++) {
        var ca = c * POLE_PITCH + skew;
        var ch = new THREE.Path();
        ch.absarc(coolR * Math.cos(ca), coolR * Math.sin(ca), coolRad, 0, PI2, true);
        sh.holes.push(ch);
      }

      for (var p = 0; p < N_POLES; p++) {
        var pa = p * POLE_PITCH + skew;
        var cp = Math.cos(pa), sp = Math.sin(pa);
        for (var side = -1; side <= 1; side += 2) {
          var du = cA;
          var dv = side * sA;
          var nu = -side * sA;
          var nv = cA;
          var vc = side * vC;
          var localPts = [
            [-halfLp, -halfTp * 0.72],
            [halfLp, -halfTp * 0.72],
            [halfLp + 0.008, 0],
            [halfLp, halfTp * 0.85],
            [-halfLp, halfTp * 0.85],
            [-halfLp - 0.007, 0]
          ];
          var ph = new THREE.Path();
          if (side < 0) localPts.reverse();
          for (var j = 0; j < localPts.length; j++) {
            var sl = localPts[j][0];
            var st = localPts[j][1];
            var u = uC + sl * du + st * nu;
            var v = vc + sl * dv + st * nv;
            var gx = u * cp - v * sp;
            var gy = u * sp + v * cp;
            if (j === 0) ph.moveTo(gx, gy);
            else ph.lineTo(gx, gy);
          }
          ph.closePath();
          sh.holes.push(ph);
        }
      }
      return sh;
    }

    for (var s = 0; s < 4; s++) {
      var x0 = SEG_X[s] - SEG_LEN * 0.5;
      var x1 = SEG_X[s] + SEG_LEN * 0.5;
      var segGeo = makeAxialExtrude(makeSegShape(SKEW_ANGLES[s]), x0, x1);
      addM(g, segGeo, (s % 2 === 0) ? M.steelCore : M.steelCoreAlt);
    }

    var spRingGeo = makeHollowRingGeo(-0.002, 0.002, R_ROT_IN + 0.015, R_ROT_OUT - 0.006, 32);
    var spX = [-0.211, 0.0, 0.211];
    for (var sr = 0; sr < spX.length; sr++) {
      addM(g, spRingGeo, M.lamGroove, spX[sr], 0, 0);
    }

    var lamRingGeo = new THREE.CylinderGeometry(R_ROT_OUT + 0.0007, R_ROT_OUT + 0.0007, 0.005, 36, 1, true);
    lamRingGeo.rotateZ(PI / 2);
    for (var lr = 0; lr < 12; lr++) {
      var lx = -0.390 + (lr / 11) * 0.780;
      addM(g, lamRingGeo, M.lamGroove, lx, 0, 0);
    }

    var rodGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.836, 8);
    rodGeo.rotateZ(PI / 2);
    for (var tr = 0; tr < N_POLES; tr++) {
      var ta = tr * POLE_PITCH;
      var tp = ptRad(0, coolR, ta);
      addM(g, rodGeo, M.fastener, tp.x, tp.y, tp.z);
    }
    return g;
  }

  function buildMagnet() {
    var g = new THREE.Group();
    var uC = 0.440;
    var vC = 0.078;
    var alpha = 40 * PI / 180;
    var halfL = 0.065;
    var halfT = 0.0145;
    var magLen = SEG_LEN - 0.006;

    var barShape = new THREE.Shape();
    var c = 0.003;
    barShape.moveTo(-halfL + c, -halfT);
    barShape.lineTo(halfL - c, -halfT);
    barShape.lineTo(halfL, -halfT + c);
    barShape.lineTo(halfL, halfT - c);
    barShape.lineTo(halfL - c, halfT);
    barShape.lineTo(-halfL + c, halfT);
    barShape.lineTo(-halfL, halfT - c);
    barShape.lineTo(-halfL, -halfT + c);
    barShape.closePath();

    var barGeo = makeAxialExtrude(barShape, -magLen * 0.5, magLen * 0.5, { t: 0.003, s: 0.002, n: 1 });

    var wedgeGeo = new THREE.BoxGeometry(magLen - 0.010, 0.014, 0.009);

    for (var s = 0; s < 4; s++) {
      var sx = SEG_X[s];
      var skew = SKEW_ANGLES[s];
      for (var p = 0; p < N_POLES; p++) {
        var pa = p * POLE_PITCH + skew;
        var cp = Math.cos(pa), sp = Math.sin(pa);
        var poleMat = (p % 2 === 0) ? M.magN : M.magS;
        for (var side = -1; side <= 1; side += 2) {
          var vc = side * vC;
          var shapeX = uC * cp - vc * sp;
          var shapeY = uC * sp + vc * cp;
          var worldY = shapeY;
          var worldZ = -shapeX;
          var worldRotX = pa + side * alpha;

          addM(g, barGeo, poleMat, sx, worldY, worldZ, worldRotX, 0, 0);

          var uTip = uC + side * 0.0 * 0 + 0.070 * Math.cos(alpha);
          var vTip = vc + side * 0.070 * Math.sin(alpha);
          var wty = uTip * sp + vTip * cp;
          var wtz = -(uTip * cp - vTip * sp);
          addM(g, wedgeGeo, M.epoxyRing, sx, wty, wtz, worldRotX, 0, 0);
        }
      }
    }
    return g;
  }

  function buildEndplates() {
    function makePlate(sideSign) {
      var g = new THREE.Group();
      var xInner = sideSign * 0.424;
      var xOuter = sideSign * 0.484;
      var xMin = Math.min(xInner, xOuter);
      var xMax = Math.max(xInner, xOuter);
      var xMid = (xMin + xMax) * 0.5;

      var discSh = new THREE.Shape();
      discSh.absarc(0, 0, 0.534, 0, PI2, false);
      discSh.holes.push(makeKeywayHolePath(R_ROT_IN, 0.048, 0.022, 0));
      var discGeo = makeAxialExtrude(discSh, xMin, xMax, { t: 0.005, s: 0.005, n: 1 });
      addM(g, discGeo, M.aluMach);

      var rimX0 = sideSign < 0 ? xMin - 0.008 : xMax - 0.016;
      var rimX1 = sideSign < 0 ? xMin + 0.016 : xMax + 0.008;
      var rimGeo = makeHollowRingGeo(rimX0, rimX1, 0.468, 0.530, 32, 0.005);
      addM(g, rimGeo, M.aluCast);

      var hubX0 = sideSign < 0 ? xMin - 0.012 : xMax - 0.014;
      var hubX1 = sideSign < 0 ? xMin + 0.014 : xMax + 0.012;
      var hubGeo = makeHollowRingGeo(hubX0, hubX1, 0.252, 0.305, 24, 0.004);
      addM(g, hubGeo, M.aluMach);

      var vaneGeo = new THREE.BoxGeometry(0.016, 0.018, 0.165);
      var boltProto = makeBoltGroup(0.019, 0.018, 0.025, M.fastener);
      for (var i = 0; i < N_POLES; i++) {
        var a = i * POLE_PITCH;
        var va = a + POLE_PITCH * 0.5;
        var vp = ptRad(xOuter + sideSign * 0.004, 0.395, va);
        addM(g, vaneGeo, M.aluCast, vp.x, vp.y, vp.z, va, 0, 0);

        var bp = ptRad(xOuter, 0.304, a);
        var bt = boltProto.clone();
        bt.position.copy(bp);
        if (sideSign < 0) bt.rotation.y = PI;
        g.add(bt);
      }

      var plugGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.014, 10);
      plugGeo.rotateZ(PI / 2);
      var drillGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.010, 10);
      drillGeo.rotateZ(PI / 2);

      var plugAngs = sideSign < 0 ? [0.22, 0.56, 0.90] : [2.40, 2.74, 3.08, 3.42];
      for (var p = 0; p < plugAngs.length; p++) {
        var pp = ptRad(xOuter + sideSign * 0.007, 0.498, plugAngs[p]);
        addM(g, plugGeo, M.brass, pp.x, pp.y, pp.z);
      }
      var drillAngs = sideSign < 0 ? [3.65, 3.98, 4.30] : [5.10, 5.45];
      for (var d = 0; d < drillAngs.length; d++) {
        var dp = ptRad(xOuter + sideSign * 0.005, 0.498, drillAngs[d]);
        addM(g, drillGeo, M.darkBore, dp.x, dp.y, dp.z);
      }

      var weirGeo = makeHollowRingGeo(xMid - 0.022, xMid + 0.022, 0.232, 0.250, 24);
      addM(g, weirGeo, M.fastener);
      return g;
    }

    return { dePlate: makePlate(-1), ndePlate: makePlate(1) };
  }

  function buildShaft() {
    var g = new THREE.Group();
    var prof = [
      [-1.092, 0.136], [-0.840, 0.136],
      [-0.834, 0.186], [-0.818, 0.186], [-0.818, 0.172], [-0.806, 0.172], [-0.806, 0.186],
      [-0.630, 0.186], [-0.620, 0.212],
      [-0.506, 0.212], [-0.496, 0.226],
      [0.496, 0.226], [0.506, 0.208],
      [0.620, 0.208], [0.630, 0.178],
      [0.802, 0.178], [0.802, 0.164], [0.814, 0.164], [0.814, 0.178], [0.822, 0.178],
      [0.830, 0.142], [0.978, 0.142],
      [0.982, 0.132], [1.038, 0.132], [1.044, 0.122],
      [1.044, R_BORE + 0.010], [1.032, R_BORE],
      [-1.088, R_BORE], [-1.100, R_BORE + 0.010],
      [-1.100, 0.124], [-1.092, 0.136]
    ];
    addM(g, makeAxialLathe(prof, 28), M.shaftSteel);

    var boreWall = new THREE.CylinderGeometry(R_BORE - 0.001, R_BORE - 0.001, 2.08, 16, 1, true);
    boreWall.rotateZ(PI / 2);
    addM(g, boreWall, M.darkBore, -0.025, 0, 0);

    var nSpline = 16;
    var toothGeo = new THREE.BoxGeometry(0.240, 0.013, 0.022);
    var tipCham = new THREE.BoxGeometry(0.014, 0.010, 0.014);
    for (var t = 0; t < nSpline; t++) {
      var ta = (t / nSpline) * PI2;
      var tp = ptRad(-0.966, 0.146, ta);
      addM(g, toothGeo, M.shaftSteel, tp.x, tp.y, tp.z, ta, 0, 0);
      var tc = ptRad(-1.090, 0.142, ta);
      addM(g, tipCham, M.shaftSteel, tc.x, tc.y, tc.z, ta, 0, 0);
    }

    var keyGeo = new THREE.BoxGeometry(0.960, 0.024, 0.042);
    addM(g, keyGeo, M.fastener, 0, 0.234, 0);
    var resKeyGeo = new THREE.BoxGeometry(0.115, 0.014, 0.022);
    addM(g, resKeyGeo, M.fastener, 0.895, 0.147, 0);

    var clipDE = new THREE.TorusGeometry(0.184, 0.009, 8, 20, PI * 1.82);
    clipDE.rotateY(PI / 2);
    addM(g, clipDE, M.fastener, -0.812, 0, 0);
    var clipNDE = new THREE.TorusGeometry(0.176, 0.009, 8, 20, PI * 1.82);
    clipNDE.rotateY(PI / 2);
    addM(g, clipNDE, M.fastener, 0.808, 0, 0);

    var holeRimGeo = new THREE.CylinderGeometry(0.020, 0.024, 0.010, 10);
    var holeBoreGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.020, 10);

    function addOilRing(xPos, rSurf, count, offsetAng) {
      for (var i = 0; i < count; i++) {
        var a = (i / count) * PI2 + (offsetAng || 0);
        var hg = new THREE.Group();
        hg.rotation.x = a;
        var rim = new THREE.Mesh(holeRimGeo, M.aluMach);
        rim.position.set(xPos, 0, -(rSurf - 0.002));
        rim.rotation.x = PI / 2;
        hg.add(rim);
        var bore = new THREE.Mesh(holeBoreGeo, M.darkBore);
        bore.position.set(xPos, 0, -(rSurf - 0.005));
        bore.rotation.x = PI / 2;
        hg.add(bore);
        g.add(hg);
      }
    }

    addOilRing(-0.562, 0.212, 6, 0);
    addOilRing(0.562, 0.208, 6, PI / 6);
    addOilRing(0.0, 0.226, 4, PI / 4);

    var baffleInL = makeHollowRingGeo(-0.98, -0.92, 0.055, R_BORE - 0.002, 16);
    var baffleInR = makeHollowRingGeo(0.90, 0.96, 0.055, R_BORE - 0.002, 16);
    addM(g, baffleInL, M.brass);
    addM(g, baffleInR, M.brass);

    var nutSh = new THREE.Shape();
    var rNut = 0.172;
    var nNotch = 4;
    var segNut = 32;
    for (var k = 0; k < segNut; k++) {
      var na = (k / segNut) * PI2;
      var inNotch = (k % (segNut / nNotch)) === 0;
      var rn = inNotch ? rNut - 0.018 : rNut;
      var nx = rn * Math.cos(na), ny = rn * Math.sin(na);
      if (k === 0) nutSh.moveTo(nx, ny);
      else nutSh.lineTo(nx, ny);
    }
    nutSh.closePath();
    var nutHole = new THREE.Path();
    nutHole.absarc(0, 0, 0.130, 0, PI2, true);
    nutSh.holes.push(nutHole);
    addM(g, makeAxialExtrude(nutSh, 0.990, 1.034, { t: 0.004, s: 0.003, n: 1 }), M.fastener);

    var lockWash = makeHollowRingGeo(0.978, 0.988, 0.134, 0.178, 20, 0.002);
    addM(g, lockWash, M.aluMach);
    return g;
  }

  function buildBearings() {
    function makeBearing(xMid, width, rIn, rOut, nBalls) {
      var g = new THREE.Group();
      var hw = width * 0.5;
      var rPitch = (rIn + rOut) * 0.5;
      var rBall = (rOut - rIn) * 0.215;
      var rInRace = rPitch - rBall * 0.84;
      var rOutRace = rPitch + rBall * 0.84;
      var c = 0.008;
      var gw = rBall * 0.92;

      var inProf = [
        [xMid - hw + c, rInRace],
        [xMid - gw, rInRace],
        [xMid - gw * 0.5, rPitch - rBall * 0.97],
        [xMid, rPitch - rBall * 1.01],
        [xMid + gw * 0.5, rPitch - rBall * 0.97],
        [xMid + gw, rInRace],
        [xMid + hw - c, rInRace],
        [xMid + hw, rInRace - c],
        [xMid + hw, rIn + c],
        [xMid + hw - c, rIn],
        [xMid - hw + c, rIn],
        [xMid - hw, rIn + c],
        [xMid - hw, rInRace - c],
        [xMid - hw + c, rInRace]
      ];
      addM(g, makeAxialLathe(inProf, 24), M.bearRace);

      var outProf = [
        [xMid - hw + c, rOut],
        [xMid + hw - c, rOut],
        [xMid + hw, rOut - c],
        [xMid + hw, rOutRace + c],
        [xMid + hw - c, rOutRace],
        [xMid + gw, rOutRace],
        [xMid + gw * 0.5, rPitch + rBall * 0.97],
        [xMid, rPitch + rBall * 1.01],
        [xMid - gw * 0.5, rPitch + rBall * 0.97],
        [xMid - gw, rOutRace],
        [xMid - hw + c, rOutRace],
        [xMid - hw, rOutRace + c],
        [xMid - hw, rOut - c],
        [xMid - hw + c, rOut]
      ];
      addM(g, makeAxialLathe(outProf, 24), M.bearRace);

      var ballGeo = new THREE.SphereGeometry(rBall, 10, 8);
      var rivGeo = new THREE.CylinderGeometry(0.005, 0.005, width * 0.42, 6);
      rivGeo.rotateZ(PI / 2);

      for (var b = 0; b < nBalls; b++) {
        var ba = (b / nBalls) * PI2;
        var bp = ptRad(xMid, rPitch, ba);
        addM(g, ballGeo, M.bearBall, bp.x, bp.y, bp.z);

        var ra = ba + PI / nBalls;
        var rp = ptRad(xMid, rPitch, ra);
        addM(g, rivGeo, M.fastener, rp.x, rp.y, rp.z);
      }

      var cA = new CageWaveCurve(xMid - rBall * 0.52, rPitch, nBalls, rBall * 0.34, 0.003, 0);
      var cB = new CageWaveCurve(xMid + rBall * 0.52, rPitch, nBalls, -rBall * 0.34, 0.003, 0);
      var cageGeoA = new THREE.TubeGeometry(cA, 32, 0.0075, 6, true);
      var cageGeoB = new THREE.TubeGeometry(cB, 32, 0.0075, 6, true);
      addM(g, cageGeoA, M.brass);
      addM(g, cageGeoB, M.brass);

      var sealLipL = makeHollowRingGeo(xMid - hw + 0.006, xMid - hw + 0.014, rOutRace - 0.008, rOutRace + 0.004, 24);
      var sealLipR = makeHollowRingGeo(xMid + hw - 0.014, xMid + hw - 0.006, rOutRace - 0.008, rOutRace + 0.004, 24);
      addM(g, sealLipL, M.rubber);
      addM(g, sealLipR, M.rubber);
      return g;
    }

    return {
      deBearing: makeBearing(-0.73, 0.18, 0.188, 0.372, 10),
      ndeBearing: makeBearing(0.72, 0.16, 0.180, 0.352, 10)
    };
  }

  function buildResolver() {
    var rotG = new THREE.Group();
    var rShape = new THREE.Shape();
    var nLobePts = 48;
    for (var i = 0; i < nLobePts; i++) {
      var a = (i / nLobePts) * PI2;
      var r = 0.215 + 0.036 * Math.cos(4 * a);
      var x = r * Math.cos(a), y = r * Math.sin(a);
      if (i === 0) rShape.moveTo(x, y);
      else rShape.lineTo(x, y);
    }
    rShape.closePath();
    rShape.holes.push(makeKeywayHolePath(0.144, 0.026, 0.012, 0));

    addM(rotG, makeAxialExtrude(rShape, 0.848, 0.942), M.steelCore);

    var hubL = makeHollowRingGeo(0.838, 0.852, 0.144, 0.178, 20, 0.003);
    var hubR = makeHollowRingGeo(0.938, 0.952, 0.144, 0.178, 20, 0.003);
    addM(rotG, hubL, M.aluMach);
    addM(rotG, hubR, M.aluMach);

    var rGroove = new THREE.CylinderGeometry(0.180, 0.180, 0.004, 24, 1, true);
    rGroove.rotateZ(PI / 2);
    addM(rotG, rGroove, M.lamGroove, 0.878, 0, 0);
    addM(rotG, rGroove, M.lamGroove, 0.912, 0, 0);

    var statG = new THREE.Group();
    var nTeeth = 12;
    var tPitch = PI2 / nTeeth;
    var sShape = new THREE.Shape();
    sShape.absarc(0, 0, 0.415, 0, PI2, false);

    var sHole = new THREE.Path();
    var rYoke = 0.365;
    var rTip = 0.268;
    var rHead = 0.280;
    var hwStem = 0.022;
    var hwShoe = 0.036;
    var firstT = true;
    for (var t = 0; t < nTeeth; t++) {
      var ta = t * tPitch;
      var ca = Math.cos(ta), sa = Math.sin(ta);
      var tx = -sa, ty = ca;
      var midA = ta + tPitch * 0.5;
      var pts = [
        [rYoke * ca - hwStem * tx, rYoke * sa - hwStem * ty],
        [rHead * ca - hwStem * tx, rHead * sa - hwStem * ty],
        [rHead * ca - hwShoe * tx, rHead * sa - hwShoe * ty],
        [rTip * ca - hwShoe * 0.82 * tx, rTip * sa - hwShoe * 0.82 * ty],
        [rTip * ca + hwShoe * 0.82 * tx, rTip * sa + hwShoe * 0.82 * ty],
        [rHead * ca + hwShoe * tx, rHead * sa + hwShoe * ty],
        [rHead * ca + hwStem * tx, rHead * sa + hwStem * ty],
        [rYoke * ca + hwStem * tx, rYoke * sa + hwStem * ty],
        [rYoke * Math.cos(midA), rYoke * Math.sin(midA)]
      ];
      for (var k = 0; k < pts.length; k++) {
        if (firstT) {
          sHole.moveTo(pts[k][0], pts[k][1]);
          firstT = false;
        } else {
          sHole.lineTo(pts[k][0], pts[k][1]);
        }
      }
    }
    sHole.closePath();
    sShape.holes.push(sHole);
    addM(statG, makeAxialExtrude(sShape, 0.838, 0.946), M.steelCoreAlt);

    var bobGeo = new THREE.BoxGeometry(0.132, 0.056, 0.064);
    var coilGeo = new THREE.BoxGeometry(0.118, 0.072, 0.050);
    for (var c = 0; c < nTeeth; c++) {
      var a = c * tPitch;
      var bp = ptRad(0.892, 0.324, a);
      addM(statG, bobGeo, M.bobbin, bp.x, bp.y, bp.z, a, 0, 0);
      addM(statG, coilGeo, M.resCu, bp.x, bp.y, bp.z, a, 0, 0);
    }

    var shroudProf = [
      [0.822, 0.432], [0.996, 0.432], [1.004, 0.422], [1.004, 0.300],
      [0.996, 0.292], [0.972, 0.292], [0.972, 0.415], [0.836, 0.415],
      [0.836, 0.380], [0.822, 0.380], [0.822, 0.432]
    ];
    addM(statG, makeAxialLathe(shroudProf, 32), M.polyDark);

    var coverRibGeo = new THREE.BoxGeometry(0.016, 0.014, 0.110);
    for (var cr = 0; cr < 6; cr++) {
      var cra = (cr / 6) * PI2 + PI / 6;
      var crp = ptRad(1.006, 0.358, cra);
      addM(statG, coverRibGeo, M.polyDark, crp.x, crp.y, crp.z, cra, 0, 0);
    }

    var earSh = new THREE.Shape();
    earSh.moveTo(0.420, -0.052);
    earSh.lineTo(0.478, -0.040);
    earSh.absarc(0.478, 0, 0.040, -PI / 2, PI / 2, false);
    earSh.lineTo(0.420, 0.052);
    earSh.closePath();
    var slotH = new THREE.Path();
    slotH.absarc(0.476, -0.014, 0.012, PI, PI2, false);
    slotH.absarc(0.476, 0.014, 0.012, 0, PI, false);
    slotH.closePath();
    earSh.holes.push(slotH);
    var earGeo = makeAxialExtrude(earSh, 0.892, 0.930, { t: 0.003, s: 0.003, n: 1 });
    var scrProto = makeBoltGroup(0.014, 0.014, 0.020, M.fastener);

    var earAngs = [PI * 0.16, PI * 0.84, PI * 1.50];
    for (var e = 0; e < earAngs.length; e++) {
      var ea = earAngs[e];
      addM(statG, earGeo, M.polyDark, 0, 0, 0, ea, 0, 0);
      var sp = ptRad(0.930, 0.476, ea);
      var sc = scrProto.clone();
      sc.position.copy(sp);
      statG.add(sc);
    }

    var bootGeo = new THREE.CylinderGeometry(0.028, 0.036, 0.068, 10);
    addM(statG, bootGeo, M.rubber, 0.968, -0.440, 0);
    var bootRib = new THREE.TorusGeometry(0.031, 0.005, 6, 12);
    bootRib.rotateX(PI / 2);
    addM(statG, bootRib, M.rubber, 0.968, -0.445, 0);
    addM(statG, bootRib, M.rubber, 0.968, -0.460, 0);

    var hCurve = new SmoothPathCurve([
      new THREE.Vector3(0.968, -0.468, 0),
      new THREE.Vector3(0.976, -0.555, 0.028),
      new THREE.Vector3(0.985, -0.625, 0.088),
      new THREE.Vector3(0.985, -0.648, 0.165)
    ]);
    addM(statG, new THREE.TubeGeometry(hCurve, 14, 0.015, 8, false), M.rubber);

    var plugBody = new THREE.BoxGeometry(0.062, 0.050, 0.095);
    addM(statG, plugBody, M.polyDark, 0.985, -0.652, 0.212);
    var plugLatch = new THREE.BoxGeometry(0.024, 0.014, 0.062);
    addM(statG, plugLatch, M.hvOrange, 0.985, -0.624, 0.212);
    var plugShroud = new THREE.BoxGeometry(0.052, 0.040, 0.028);
    addM(statG, plugShroud, M.darkBore, 0.985, -0.652, 0.260);
    var pinGeo = new THREE.CylinderGeometry(0.0035, 0.0035, 0.022, 6);
    pinGeo.rotateX(PI / 2);
    for (var pi = 0; pi < 6; pi++) {
      var row = pi < 3 ? -0.009 : 0.009;
      var col = ((pi % 3) - 1) * 0.014;
      addM(statG, pinGeo, M.brass, 0.985 + col, -0.652 + row, 0.264);
    }

    return { resRotor: rotG, resStator: statG };
  }

  var bearings = buildBearings();
  var shaft = buildShaft();
  var endplates = buildEndplates();
  var magnet = buildMagnet();
  var rotorcore = buildRotorCore();
  var jacket = buildJacket();
  var core = buildCore();
  var paper = buildPaper();
  var hairpin = buildHairpin();
  var weld = buildWeld();
  var busring = buildBusring();
  var resolver = buildResolver();

  var parts = [];
  parts.push({ id: 'bearing', obj: bearings.deBearing, ex: [-5.09, 0, 0] });
  parts.push({ id: 'shaft', obj: shaft, ex: [-4.47, 0, 0] });
  parts.push({ id: 'endplate', obj: endplates.dePlate, ex: [-2.79, 0, 0] });
  parts.push({ id: 'magnet', obj: magnet, ex: [-2.65, 0, 0] });
  parts.push({ id: 'rotorcore', obj: rotorcore, ex: [-1.65, 0, 0] });
  parts.push({ id: 'endplate', obj: endplates.ndePlate, ex: [-1.51, 0, 0] });
  parts.push({ id: 'jacket', obj: jacket.deSpray, ex: [-0.21, 0, 0] });
  parts.push({ id: 'jacket', obj: jacket.barrel, ex: [-0.11, 0, 0] });
  parts.push({ id: 'jacket', obj: jacket.ndeSpray, ex: [-0.01, 0, 0] });
  parts.push({ id: 'core', obj: core, ex: [1.27, 0, 0] });
  parts.push({ id: 'paper', obj: paper, ex: [2.33, 0, 0] });
  parts.push({ id: 'hairpin', obj: hairpin, ex: [3.69, 0, 0] });
  parts.push({ id: 'weld', obj: weld, ex: [3.85, 0, 0] });
  parts.push({ id: 'busring', obj: busring, ex: [4.00, 0, 0] });
  parts.push({ id: 'bearing', obj: bearings.ndeBearing, ex: [4.51, 0, 0] });
  parts.push({ id: 'resolver', obj: resolver.resRotor, ex: [4.63, 0, 0] });
  parts.push({ id: 'resolver', obj: resolver.resStator, ex: [4.92, 0, 0] });

  return parts;
};
