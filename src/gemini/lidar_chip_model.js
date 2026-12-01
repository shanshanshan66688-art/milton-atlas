window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.lidar_chip = function (THREE) {
  'use strict';

  var parts = [];
  var PI = Math.PI;
  var LX = -1.02;
  var RX = 1.02;

  var VCSEL_ZX = [-0.294, -0.098, 0.098, 0.294];
  var VCSEL_ZZ = [-0.190, 0.190];
  var VCSEL_DX = [-0.039, 0.039];
  var VCSEL_DZ = [-0.092, 0.0, 0.092];

  var SPAD_N = 8;
  var SPAD_PITCH = 0.090;

  var Y = {
    pkgBot: -0.340,
    pkgBaseBot: -0.315,
    cavityFloor: -0.195,
    floorPadTop: -0.190,
    shelfTop: -0.055,
    fingerTop: -0.047,
    wallTop: 0.235,
    sealTop: 0.258,
    lidBot: 0.260,
    lidTop: 0.335,

    vsubBot: -0.188,
    vsubCath: -0.172,
    vsubBodyBot: -0.162,
    vsubTop: -0.072,

    dbr1Bot: -0.069,
    dbr1Top: -0.025,
    mqwBot: -0.022,
    mqwTop: 0.006,
    dbr2Bot: 0.009,
    dbr2Top: 0.041,

    vmesaBot: 0.044,
    vmesaIslandTop: 0.056,
    vmesaFrustumTop: 0.094,
    vmesaTop: 0.102,

    vpadBot: 0.103,
    vpadTop: 0.116,

    vlensFootBot: 0.118,
    vlensPlateBot: 0.168,
    vlensPlateTop: 0.205,

    logicBot: -0.188,
    logicBodyBot: -0.172,
    logicBodyTop: -0.072,
    logicReliefTop: -0.052,

    bondBot: -0.049,
    bondMidBot: -0.025,
    bondMidTop: -0.009,
    bondTop: 0.015,

    spadBot: 0.018,
    spadBodyTop: 0.078,
    spadTop: 0.118,

    mlensFootBot: 0.121,
    mlensPlateBot: 0.165,
    mlensPlateTop: 0.198
  };

  function stdMat(color, rough, metal, extra) {
    var cfg = { color: color, roughness: rough, metalness: metal };
    if (extra) {
      var keys = Object.keys(extra);
      for (var i = 0; i < keys.length; i++) {
        cfg[keys[i]] = extra[keys[i]];
      }
    }
    return new THREE.MeshStandardMaterial(cfg);
  }

  var M = {
    ceramic: stdMat(0x2b3039, 0.72, 0.08),
    ceramicLt: stdMat(0x3a414e, 0.64, 0.12),
    ceramicDk: stdMat(0x1f232b, 0.78, 0.06),
    ceramicStripe: stdMat(0x5b6472, 0.50, 0.35),
    kovar: stdMat(0x9ea7b2, 0.26, 0.88),
    kovarDark: stdMat(0x636c77, 0.36, 0.80),
    gold: stdMat(0xe5b84b, 0.22, 0.94),
    goldSoft: stdMat(0xd1a236, 0.30, 0.88),
    goldDeep: stdMat(0xb68624, 0.34, 0.85),
    copper: stdMat(0xd87544, 0.24, 0.92),
    cuBright: stdMat(0xe68b58, 0.20, 0.94),
    cuDark: stdMat(0x9b4f2e, 0.38, 0.82),
    gaas: stdMat(0x3c4254, 0.24, 0.72),
    gaasDark: stdMat(0x282d3b, 0.30, 0.68),
    silicon: stdMat(0x35404f, 0.22, 0.76),
    siliconDk: stdMat(0x242c38, 0.28, 0.70),
    dbrA: stdMat(0x4c5e7c, 0.22, 0.68),
    dbrB: stdMat(0x8298b8, 0.24, 0.56),
    mqw: stdMat(0xd9304d, 0.20, 0.34, { emissive: 0x700c20, emissiveIntensity: 0.58 }),
    mqwClad: stdMat(0x6b3a4d, 0.32, 0.52),
    oxide: stdMat(0x5b4d68, 0.52, 0.20),
    mesaBody: stdMat(0x495268, 0.28, 0.66),
    mesaSkirt: stdMat(0x313847, 0.44, 0.36),
    emitRed: stdMat(0xff3a5c, 0.14, 0.22, { emissive: 0xb51430, emissiveIntensity: 0.72 }),
    spadDiode: stdMat(0x1f4e6d, 0.20, 0.60),
    spadCore: stdMat(0x2faad6, 0.14, 0.44, { emissive: 0x0d506b, emissiveIntensity: 0.44 }),
    spadGuard: stdMat(0xb9c4d0, 0.26, 0.84),
    dtiBlack: stdMat(0x171a20, 0.68, 0.24),
    passiv: stdMat(0x2b4b48, 0.36, 0.40),
    cmosAl: stdMat(0x8c9eb0, 0.28, 0.80),
    cmosTdc: stdMat(0x3f6478, 0.30, 0.56),
    cmosSram: stdMat(0x375955, 0.34, 0.48),
    cmosPoly: stdMat(0x5c5373, 0.34, 0.52),
    solder: stdMat(0xb8bfc8, 0.28, 0.86),
    smdTan: stdMat(0x8e6e4a, 0.52, 0.10),
    sio2: stdMat(0xa0c8e0, 0.16, 0.10, { transparent: true, opacity: 0.36, depthWrite: false }),
    lensBase: stdMat(0xc2e6f7, 0.10, 0.08, { transparent: true, opacity: 0.42, depthWrite: false }),
    lensDome: stdMat(0xdcf3ff, 0.06, 0.10, { transparent: true, opacity: 0.64 }),
    lensDomeSpad: stdMat(0xc8f2ee, 0.06, 0.12, { transparent: true, opacity: 0.64 }),
    glassAR: stdMat(0xa8caff, 0.05, 0.12, { transparent: true, opacity: 0.30, depthWrite: false }),
    glassBP: stdMat(0x5cd8ca, 0.06, 0.18, { transparent: true, opacity: 0.36, depthWrite: false }),
    filterRim: stdMat(0x286e75, 0.20, 0.65)
  };

  // --- Custom Curve Classes (ES6 extends THREE.Curve) ---

  class WireArcCurve extends THREE.Curve {
    constructor(p0, p1, peakY) {
      super();
      this.p0 = p0;
      this.p1 = p1;
      this.peakY = peakY;
    }
    getPoint(t, optionalTarget) {
      var out = optionalTarget || new THREE.Vector3();
      var p0 = this.p0;
      var p1 = this.p1;
      var u = t < 0.18 ? (t / 0.18) * 0.08 : 0.08 + ((t - 0.18) / 0.82) * 0.92;
      var x = p0.x + (p1.x - p0.x) * u;
      var z = p0.z + (p1.z - p0.z) * u;
      var y;
      if (t < 0.32) {
        var a = t / 0.32;
        y = p0.y + (this.peakY - p0.y) * Math.sin(a * PI * 0.5);
      } else {
        var b = (t - 0.32) / 0.68;
        var s = Math.max(0, 0.5 * (1 + Math.cos(b * PI)));
        y = p1.y + (this.peakY - p1.y) * Math.pow(s, 0.60);
      }
      return out.set(x, y, z);
    }
  }

  class SpiralCoilCurve extends THREE.Curve {
    constructor(cx, y, cz, rIn, rOut, turns) {
      super();
      this.cx = cx;
      this.y = y;
      this.cz = cz;
      this.rIn = rIn;
      this.rOut = rOut;
      this.turns = turns;
    }
    getPoint(t, optionalTarget) {
      var out = optionalTarget || new THREE.Vector3();
      var ang = t * this.turns * PI * 2;
      var r = this.rIn + (this.rOut - this.rIn) * t;
      return out.set(this.cx + Math.cos(ang) * r, this.y, this.cz + Math.sin(ang) * r);
    }
  }

  // --- Precision Geometry Helpers ---

  function roundedRectShape(w, d, r, notchType) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var cr = Math.min(r, hw * 0.45, hd * 0.45);
    var p1c = notchType === 'pin1' ? Math.max(cr, 0.085) : cr;
    var sh = new THREE.Shape();

    if (notchType === 'pin1') {
      sh.moveTo(-hw + p1c, -hd);
    } else {
      sh.moveTo(-hw + cr, -hd);
    }

    if (notchType === 'notch') {
      sh.lineTo(-0.044, -hd);
      sh.lineTo(-0.022, -hd + 0.026);
      sh.lineTo(0.022, -hd + 0.026);
      sh.lineTo(0.044, -hd);
    }

    sh.lineTo(hw - cr, -hd);
    if (cr > 0.0005) sh.quadraticCurveTo(hw, -hd, hw, -hd + cr);
    sh.lineTo(hw, hd - cr);
    if (cr > 0.0005) sh.quadraticCurveTo(hw, hd, hw - cr, hd);
    sh.lineTo(-hw + cr, hd);
    if (cr > 0.0005) sh.quadraticCurveTo(-hw, hd, -hw, hd - cr);

    if (notchType === 'pin1') {
      sh.lineTo(-hw, -hd + p1c);
      sh.lineTo(-hw + p1c, -hd);
    } else {
      sh.lineTo(-hw, -hd + cr);
      if (cr > 0.0005) sh.quadraticCurveTo(-hw, -hd, -hw + cr, -hd);
    }
    return sh;
  }

  function addRectHole(shape, w, d, r) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var cr = Math.min(r, hw * 0.45, hd * 0.45);
    var p = new THREE.Path();
    p.moveTo(-hw + cr, -hd);
    if (cr > 0.0005) p.quadraticCurveTo(-hw, -hd, -hw, -hd + cr);
    p.lineTo(-hw, hd - cr);
    if (cr > 0.0005) p.quadraticCurveTo(-hw, hd, -hw + cr, hd);
    p.lineTo(hw - cr, hd);
    if (cr > 0.0005) p.quadraticCurveTo(hw, hd, hw, hd - cr);
    p.lineTo(hw, -hd + cr);
    if (cr > 0.0005) p.quadraticCurveTo(hw, -hd, hw - cr, -hd);
    p.lineTo(-hw + cr, -hd);
    shape.holes.push(p);
  }

  function makeBevelPlateGeo(w, d, h, r, bt, bs, notchType, curveSegs) {
    var t = Math.min(bt, h * 0.42);
    var s = Math.min(bs, w * 0.20, d * 0.20);
    var innerW = Math.max(0.01, w - 2 * s);
    var innerD = Math.max(0.01, d - 2 * s);
    var innerH = Math.max(0.0005, h - 2 * t);
    var sh = roundedRectShape(innerW, innerD, Math.max(0.001, r - s * 0.5), notchType);
    var geo = new THREE.ExtrudeGeometry(sh, {
      depth: innerH,
      bevelEnabled: t > 0.0002 && s > 0.0002,
      bevelThickness: t,
      bevelSize: s,
      bevelSegments: 1,
      curveSegments: curveSegs || 4
    });
    geo.rotateX(-PI * 0.5);
    if (t > 0.0002 && s > 0.0002) {
      geo.translate(0, t, 0);
    }
    return geo;
  }

  function makeFrameGeo(ow, od, iw, id, h, orad, irad, bt, bs, notchType, curveSegs) {
    var t = Math.min(bt, h * 0.42);
    var s = Math.min(bs, (ow - iw) * 0.20, (od - id) * 0.20);
    var innerH = Math.max(0.0005, h - 2 * t);
    var sh = roundedRectShape(ow - 2 * s, od - 2 * s, Math.max(0.001, orad - s * 0.5), notchType);
    addRectHole(sh, iw + 2 * s, id + 2 * s, Math.max(0.001, irad + s * 0.5));
    var geo = new THREE.ExtrudeGeometry(sh, {
      depth: innerH,
      bevelEnabled: t > 0.0002 && s > 0.0002,
      bevelThickness: t,
      bevelSize: s,
      bevelSegments: 1,
      curveSegments: curveSegs || 4
    });
    geo.rotateX(-PI * 0.5);
    if (t > 0.0002 && s > 0.0002) {
      geo.translate(0, t, 0);
    }
    return geo;
  }

  function makeHollowRingGeo(rIn, rOut, h, segs, topChamfer) {
    var c = topChamfer || 0;
    var pts = [];
    pts.push(new THREE.Vector2(rIn, 0));
    pts.push(new THREE.Vector2(rOut, 0));
    if (c > 0.0002) {
      pts.push(new THREE.Vector2(rOut, h - c));
      pts.push(new THREE.Vector2(rOut - c, h));
      pts.push(new THREE.Vector2(rIn + c * 0.6, h));
      pts.push(new THREE.Vector2(rIn, h - c * 0.6));
    } else {
      pts.push(new THREE.Vector2(rOut, h));
      pts.push(new THREE.Vector2(rIn, h));
    }
    pts.push(new THREE.Vector2(rIn, 0));
    return new THREE.LatheGeometry(pts, segs || 12);
  }

  function makeCuPillarGeo(rPad, rMid, h, segs) {
    var h1 = h * 0.24;
    var h2 = h * 0.44;
    var h3 = h * 0.56;
    var h4 = h * 0.76;
    var rFlange = rPad * 1.12;
    var pts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(rPad, 0),
      new THREE.Vector2(rPad, h1),
      new THREE.Vector2(rMid, h2),
      new THREE.Vector2(rFlange, h * 0.5),
      new THREE.Vector2(rMid, h3),
      new THREE.Vector2(rPad, h4),
      new THREE.Vector2(rPad, h),
      new THREE.Vector2(0, h)
    ];
    return new THREE.LatheGeometry(pts, segs || 8);
  }

  function makeSteppedPinGeo(rBot, rMid, rTop, h, segs) {
    var pts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(rBot, 0),
      new THREE.Vector2(rBot, h * 0.22),
      new THREE.Vector2(rMid, h * 0.28),
      new THREE.Vector2(rMid, h * 0.76),
      new THREE.Vector2(rTop, h * 0.82),
      new THREE.Vector2(rTop, h),
      new THREE.Vector2(0, h)
    ];
    return new THREE.LatheGeometry(pts, segs || 10);
  }

  function makeLensDomeGeo(rRim, hDome, segW, segH) {
    var R = (rRim * rRim + hDome * hDome) / (2 * hDome);
    var thetaMax = Math.asin(Math.min(0.999, rRim / R));
    var geo = new THREE.SphereGeometry(R, segW || 12, segH || 4, 0, PI * 2, 0, thetaMax);
    geo.translate(0, -R * Math.cos(thetaMax), 0);
    return geo;
  }

  function makeStepCutPlateGeo(w, d, h, cutW, cutD) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var sh = new THREE.Shape();
    sh.moveTo(-hw, -hd + cutD);
    sh.lineTo(-hw + cutW, -hd + cutD);
    sh.lineTo(-hw + cutW, -hd);
    sh.lineTo(hw, -hd);
    sh.lineTo(hw, hd);
    sh.lineTo(-hw, hd);
    sh.lineTo(-hw, -hd + cutD);
    var geo = new THREE.ExtrudeGeometry(sh, {
      depth: h,
      bevelEnabled: false,
      curveSegments: 2
    });
    geo.rotateX(-PI * 0.5);
    return geo;
  }

  function makeChamferPrismGeo(w, h, d, cTop) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var tw = Math.max(0.002, hw - cTop);
    var td = Math.max(0.002, hd - cTop);
    var pos = new Float32Array([
      -hw, 0,  hd,   hw, 0,  hd,   hw, 0, -hd,  -hw, 0, -hd,
      -tw, h,  td,   tw, h,  td,   tw, h, -td,  -tw, h, -td
    ]);
    var idx = [
      0, 2, 1, 0, 3, 2,
      4, 5, 6, 4, 6, 7,
      0, 1, 5, 0, 5, 4,
      1, 2, 6, 1, 6, 5,
      2, 3, 7, 2, 7, 6,
      3, 0, 4, 3, 4, 7
    ];
    var base = new THREE.BufferGeometry();
    base.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    base.setIndex(idx);
    var geo = base.toNonIndexed();
    geo.computeVertexNormals();
    return geo;
  }

  function addMesh(parent, geo, mat, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx) m.rotation.x = rx;
    if (ry) m.rotation.y = ry;
    if (rz) m.rotation.z = rz;
    parent.add(m);
    return m;
  }

  function addBox(parent, w, h, d, mat, x, y, z, ry) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (ry) m.rotation.y = ry;
    parent.add(m);
    return m;
  }

  var sharedBallGeo = new THREE.SphereGeometry(0.0095, 7, 4);
  var sharedHeelGeo = new THREE.BoxGeometry(0.016, 0.005, 0.012);

  function addWirebond(parent, x0, y0, z0, x1, y1, z1, peakY, radius, mat) {
    var p0 = new THREE.Vector3(x0, y0, z0);
    var p1 = new THREE.Vector3(x1, y1, z1);
    var curve = new WireArcCurve(p0, p1, peakY);
    var tubeGeo = new THREE.TubeGeometry(curve, 12, radius, 5, false);
    addMesh(parent, tubeGeo, mat, 0, 0, 0);
    addMesh(parent, sharedBallGeo, mat, x0, y0 + 0.003, z0);
    var ang = Math.atan2(z1 - z0, x1 - x0);
    addMesh(parent, sharedHeelGeo, mat, x1, y1 + 0.0025, z1, 0, -ang, 0);
  }

  function addFiducialCross(parent, x, y, z, armLen, armW, h, mat) {
    addBox(parent, armLen, h, armW, mat, x, y + h * 0.5, z);
    addBox(parent, armW, h, armLen, mat, x, y + h * 0.5, z);
  }

  function addVernierTarget(parent, x, y, z, rotY, mat) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    if (rotY) g.rotation.y = rotY;
    addBox(g, 0.044, 0.004, 0.006, mat, 0, 0.002, -0.016);
    addBox(g, 0.006, 0.004, 0.044, mat, -0.016, 0.002, 0);
    for (var i = 0; i < 3; i++) {
      addBox(g, 0.004, 0.004, 0.012, mat, -0.004 + i * 0.010, 0.002, 0.008);
    }
    parent.add(g);
  }

  function addSMDCap(parent, x, y, z, rotY) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    if (rotY) g.rotation.y = rotY;
    addBox(g, 0.068, 0.004, 0.048, M.goldSoft, 0, 0.002, 0);
    addBox(g, 0.048, 0.030, 0.032, M.smdTan, 0, 0.019, 0);
    addBox(g, 0.016, 0.032, 0.034, M.solder, -0.028, 0.020, 0);
    addBox(g, 0.016, 0.032, 0.034, M.solder, 0.028, 0.020, 0);
    addBox(g, 0.010, 0.012, 0.038, M.solder, -0.036, 0.008, 0);
    addBox(g, 0.010, 0.012, 0.038, M.solder, 0.036, 0.008, 0);
    parent.add(g);
  }

  // --- Builder 1: Ceramic Cavity Package Base (Left VCSEL / Right SPAD) ---

  function buildCeramicPackage(isRight) {
    var g = new THREE.Group();

    // 1. Main lower ceramic substrate slab with Pin-1 chamfer
    var baseH = Y.cavityFloor - Y.pkgBaseBot;
    var baseGeo = makeBevelPlateGeo(1.76, 1.76, baseH, 0.04, 0.008, 0.008, 'pin1', 4);
    addMesh(g, baseGeo, M.ceramic, 0, Y.pkgBaseBot, 0);

    // Subtle internal co-fired tungsten metallization trace band visible around outer ceramic body
    var stripeGeo = makeFrameGeo(1.764, 1.764, 1.72, 1.72, 0.010, 0.04, 0.03, 0.001, 0.001, 'pin1', 4);
    addMesh(g, stripeGeo, M.ceramicStripe, 0, Y.pkgBaseBot + 0.055, 0);
    addMesh(g, stripeGeo, M.ceramicStripe, 0, Y.cavityFloor + 0.085, 0);

    // 2. Stepped internal wirebond shelf ring
    var shelfH = Y.shelfTop - Y.cavityFloor;
    var shelfGeo = makeFrameGeo(1.54, 1.54, 1.24, 1.24, shelfH, 0.02, 0.025, 0.005, 0.005, null, 4);
    addMesh(g, shelfGeo, M.ceramicLt, 0, Y.cavityFloor, 0);

    // 3. Outer ceramic cavity wall
    var wallH = Y.wallTop - Y.cavityFloor;
    var wallGeo = makeFrameGeo(1.76, 1.76, 1.52, 1.52, wallH, 0.04, 0.02, 0.007, 0.007, 'pin1', 4);
    addMesh(g, wallGeo, M.ceramic, 0, Y.cavityFloor, 0);

    // Dark optical baffle coating along inner cavity upper wall
    var linerGeo = makeFrameGeo(1.522, 1.522, 1.496, 1.496, 0.16, 0.02, 0.018, 0.002, 0.002, null, 3);
    addMesh(g, linerGeo, M.ceramicDk, 0, Y.shelfTop + 0.02, 0);

    // 4. Machined Kovar / AuSn seal ring on top of outer wall
    var sealH = Y.sealTop - Y.wallTop;
    var sealGeo = makeFrameGeo(1.74, 1.74, 1.535, 1.535, sealH, 0.036, 0.02, 0.004, 0.004, 'pin1', 4);
    addMesh(g, sealGeo, M.kovar, 0, Y.wallTop, 0);

    // Gold wetting track along seal ring center
    var brazeTrackGeo = makeFrameGeo(1.66, 1.66, 1.60, 1.60, 0.004, 0.03, 0.025, 0.001, 0.001, 'pin1', 4);
    addMesh(g, brazeTrackGeo, M.goldSoft, 0, Y.sealTop - 0.003, 0);

    // 4 corner alignment dowel pockets on seal ring
    var pocketGeo = makeHollowRingGeo(0.018, 0.034, 0.006, 10, 0.001);
    var pCorners = [[-0.815, -0.815], [0.815, -0.815], [0.815, 0.815], [-0.815, 0.815]];
    for (var pc = 0; pc < 4; pc++) {
      if (pc === 3) {
        // Pin-1 front-left gold index triangle/diamond marker
        addBox(g, 0.042, 0.006, 0.042, M.gold, -0.785, Y.sealTop - 0.001, 0.785, PI * 0.25);
      } else {
        addMesh(g, pocketGeo, M.kovarDark, pCorners[pc][0], Y.sealTop - 0.004, pCorners[pc][1]);
      }
    }

    // 5. Cavity floor gold die-attach pad, thermal relief channels & moat
    var padMat = isRight ? M.goldSoft : M.gold;
    addBox(g, 1.16, 0.005, 1.16, padMat, 0, Y.cavityFloor + 0.0025, 0);
    // Thermal epoxy-bleed relief grid channels
    for (var ch = -1; ch <= 1; ch++) {
      addBox(g, 1.12, 0.006, 0.016, M.ceramicDk, 0, Y.cavityFloor + 0.003, ch * 0.34);
      addBox(g, 0.016, 0.006, 1.12, M.ceramicDk, ch * 0.34, Y.cavityFloor + 0.003, 0);
    }
    // Corner fiducials on cavity floor
    var fOff = 0.585;
    addFiducialCross(g, -fOff, Y.cavityFloor, -fOff, 0.042, 0.008, 0.005, M.gold);
    addFiducialCross(g, fOff, Y.cavityFloor, -fOff, 0.042, 0.008, 0.005, M.gold);
    addFiducialCross(g, fOff, Y.cavityFloor, fOff, 0.042, 0.008, 0.005, M.gold);
    addFiducialCross(g, -fOff, Y.cavityFloor, fOff, 0.042, 0.008, 0.005, M.gold);

    // 6. Stepped wirebond shelf gold fingers & routing vias
    var fingerGeo = new THREE.BoxGeometry(0.095, 0.008, isRight ? 0.042 : 0.056);
    var viaGeo = new THREE.CylinderGeometry(0.009, 0.009, 0.010, 8);
    var count = isRight ? 6 : 5;
    for (var fi = 0; fi < count; fi++) {
      var pos = isRight
        ? ((fi - 2.5) * 0.145) * 1.14
        : ((fi - 2.0) * 0.170) * 1.12;
      var fy = Y.shelfTop + 0.004;
      // East & West fingers
      addMesh(g, fingerGeo, M.gold, 0.688, fy, pos);
      addMesh(g, fingerGeo, M.gold, -0.688, fy, pos);
      addMesh(g, viaGeo, M.goldDeep, 0.722, Y.shelfTop + 0.005, pos);
      addMesh(g, viaGeo, M.goldDeep, -0.722, Y.shelfTop + 0.005, pos);
      // North & South fingers
      addMesh(g, fingerGeo, M.gold, pos, fy, -0.688, 0, PI * 0.5, 0);
      addMesh(g, fingerGeo, M.gold, pos, fy, 0.688, 0, PI * 0.5, 0);
      addMesh(g, viaGeo, M.goldDeep, pos, Y.shelfTop + 0.005, -0.722);
      addMesh(g, viaGeo, M.goldDeep, pos, Y.shelfTop + 0.005, 0.722);
    }

    // 7. Four 0201 SMD decoupling / ESD chip capacitors seated in shelf corners
    addSMDCap(g, -0.682, Y.shelfTop, -0.682, PI * 0.25);
    addSMDCap(g, 0.682, Y.shelfTop, -0.682, -PI * 0.25);
    addSMDCap(g, 0.682, Y.shelfTop, 0.682, PI * 0.25);
    addSMDCap(g, -0.682, Y.shelfTop, 0.682, -PI * 0.25);

    // 8. Plated half-via castellations along all 4 outer flanks (8 per side = 32)
    var castH = 0.210;
    var castGeo = new THREE.CylinderGeometry(0.024, 0.024, castH, 8, 1, false, 0, PI);
    var castCapGeo = new THREE.BoxGeometry(0.056, 0.012, 0.030);
    var castY = Y.pkgBaseBot + castH * 0.5 + 0.015;
    for (var ci = 0; ci < 8; ci++) {
      var cp = (ci - 3.5) * 0.195;
      // Front (+Z)
      addMesh(g, castGeo, M.gold, cp, castY, 0.878, 0, PI * 0.5, 0);
      addMesh(g, castCapGeo, M.goldSoft, cp, Y.pkgBaseBot + 0.008, 0.868);
      // Back (-Z)
      addMesh(g, castGeo, M.gold, cp, castY, -0.878, 0, -PI * 0.5, 0);
      addMesh(g, castCapGeo, M.goldSoft, cp, Y.pkgBaseBot + 0.008, -0.868);
      // Right (+X)
      addMesh(g, castGeo, M.gold, 0.878, castY, cp, 0, PI, 0);
      addMesh(g, castCapGeo, M.goldSoft, 0.868, Y.pkgBaseBot + 0.008, cp, 0, PI * 0.5, 0);
      // Left (-X)
      addMesh(g, castGeo, M.gold, -0.878, castY, cp, 0, 0, 0);
      addMesh(g, castCapGeo, M.goldSoft, -0.868, Y.pkgBaseBot + 0.008, cp, 0, PI * 0.5, 0);
    }

    // 9. Underside electrical & thermal interface
    var botH = Y.pkgBaseBot - Y.pkgBot;
    if (!isRight) {
      // Left VCSEL: large exposed CuW thermal dissipation slug + dual high-current bus pads
      var slugGeo = makeBevelPlateGeo(0.96, 0.96, botH, 0.03, 0.004, 0.006, null, 4);
      addMesh(g, slugGeo, M.cuDark, 0, Y.pkgBot, 0);
      var slugGoldGeo = makeBevelPlateGeo(0.84, 0.84, 0.006, 0.02, 0.001, 0.002, null, 3);
      addMesh(g, slugGoldGeo, M.gold, 0, Y.pkgBot - 0.001, 0);
      // Perimeter high-current LGA contact lands
      var lgaGeo = new THREE.BoxGeometry(0.11, botH * 0.85, 0.14);
      for (var li = -3; li <= 3; li++) {
        var lp = li * 0.21;
        addMesh(g, lgaGeo, M.gold, lp, Y.pkgBot + botH * 0.45, 0.72);
        addMesh(g, lgaGeo, M.gold, lp, Y.pkgBot + botH * 0.45, -0.72);
        addMesh(g, lgaGeo, M.gold, 0.72, Y.pkgBot + botH * 0.45, lp, 0, PI * 0.5, 0);
        addMesh(g, lgaGeo, M.gold, -0.72, Y.pkgBot + botH * 0.45, lp, 0, PI * 0.5, 0);
      }
    } else {
      // Right SPAD: central ground shield pad + dual-row perimeter BGA/LGA solder ball matrix
      var gndGeo = makeBevelPlateGeo(0.76, 0.76, botH * 0.72, 0.025, 0.003, 0.004, null, 3);
      addMesh(g, gndGeo, M.goldSoft, 0, Y.pkgBot + botH * 0.28, 0);
      var bgaPadGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.008, 10);
      var bgaBallGeo = new THREE.SphereGeometry(0.026, 8, 5);
      for (var bi = -3; bi <= 3; bi++) {
        for (var bj = -3; bj <= 3; bj++) {
          if (Math.abs(bi) < 2 && Math.abs(bj) < 2) continue;
          if (Math.abs(bi) === 2 && Math.abs(bj) === 2) continue;
          var bx = bi * 0.235;
          var bz = bj * 0.235;
          addMesh(g, bgaPadGeo, M.gold, bx, Y.pkgBaseBot - 0.004, bz);
          addMesh(g, bgaBallGeo, M.solder, bx, Y.pkgBot + 0.013, bz);
        }
      }
    }

    return g;
  }

  // --- Builder 2: Optical Glass Lid & Machined Seal Frame ---

  function buildOpticalLid(isRight) {
    var g = new THREE.Group();
    var lidH = Y.lidTop - Y.lidBot;

    // 1. Outer machined Kovar lid bezel with Pin-1 chamfer
    var frameGeo = makeFrameGeo(1.73, 1.73, 1.32, 1.32, lidH, 0.036, 0.028, 0.008, 0.010, 'pin1', 4);
    addMesh(g, frameGeo, M.kovar, 0, Y.lidBot, 0);

    // 2. Stepped recessed glass-seating bezel inner rim
    var rabbetGeo = makeFrameGeo(1.42, 1.42, 1.24, 1.24, 0.026, 0.024, 0.022, 0.003, 0.003, null, 4);
    addMesh(g, rabbetGeo, M.kovarDark, 0, Y.lidBot + 0.006, 0);

    // 3. Underside AuSn braze sealing preform bead
    var preformGeo = makeFrameGeo(1.66, 1.66, 1.59, 1.59, 0.008, 0.03, 0.025, 0.002, 0.002, 'pin1', 4);
    addMesh(g, preformGeo, M.goldSoft, 0, Y.lidBot - 0.001, 0);

    // 4. Optical window glass pane (Left: clear-violet AR glass; Right: cyan-teal 905nm bandpass glass)
    var glassMat = isRight ? M.glassBP : M.glassAR;
    var glassH = 0.044;
    var glassGeo = makeBevelPlateGeo(1.33, 1.33, glassH, 0.024, 0.004, 0.005, null, 4);
    addMesh(g, glassGeo, glassMat, 0, Y.lidBot + 0.020, 0);

    // 5. Internal stray-light optical chrome mask & AR/filter edge collar
    var maskMat = isRight ? M.filterRim : M.dtiBlack;
    var maskGeo = makeFrameGeo(1.32, 1.32, 1.18, 1.18, 0.006, 0.022, 0.018, 0.001, 0.001, null, 4);
    addMesh(g, maskGeo, maskMat, 0, Y.lidBot + 0.018, 0);

    // Top optical retaining trim ring
    var trimGeo = makeFrameGeo(1.36, 1.36, 1.28, 1.28, 0.008, 0.024, 0.022, 0.002, 0.002, null, 4);
    addMesh(g, trimGeo, M.goldSoft, 0, Y.lidTop - 0.007, 0);

    // 6. Precision midpoint optical witness notches & corner tooling bosses
    var notchGeo = new THREE.BoxGeometry(0.11, 0.009, 0.026);
    addMesh(g, notchGeo, M.kovarDark, 0, Y.lidTop - 0.003, -0.785);
    addMesh(g, notchGeo, M.kovarDark, 0, Y.lidTop - 0.003, 0.785);
    addMesh(g, notchGeo, M.kovarDark, -0.785, Y.lidTop - 0.003, 0, 0, PI * 0.5, 0);
    addMesh(g, notchGeo, M.kovarDark, 0.785, Y.lidTop - 0.003, 0, 0, PI * 0.5, 0);

    // Corner alignment dimples & Pin-1 index triangle
    var bossGeo = new THREE.CylinderGeometry(0.020, 0.022, 0.010, 10);
    var corners = [[-0.785, -0.785], [0.785, -0.785], [0.785, 0.785]];
    for (var i = 0; i < corners.length; i++) {
      addMesh(g, bossGeo, M.goldSoft, corners[i][0], Y.lidTop - 0.002, corners[i][1]);
    }
    addBox(g, 0.044, 0.008, 0.044, M.gold, -0.765, Y.lidTop - 0.002, 0.765, PI * 0.25);

    // Right SPAD lid: subtle internal double-layer dichroic filter ring edge
    if (isRight) {
      var bandGeo = makeFrameGeo(1.26, 1.26, 1.21, 1.21, 0.007, 0.02, 0.018, 0.001, 0.001, null, 4);
      addMesh(g, bandGeo, M.spadCore, 0, Y.lidBot + 0.062, 0);
    }

    return g;
  }

  // --- Builder 3: vsub (VCSEL GaAs Wafer Substrate & Backside Cathode) ---

  function buildVSub() {
    var g = new THREE.Group();

    // 1. Underside 6x6 AuSn eutectic thermal attach micro-bumps
    var bumpH = Y.vsubCath - Y.vsubBot;
    var bumpGeo = new THREE.CylinderGeometry(0.026, 0.030, bumpH, 10);
    for (var i = 0; i < 6; i++) {
      for (var j = 0; j < 6; j++) {
        var bx = (i - 2.5) * 0.175;
        var bz = (j - 2.5) * 0.175;
        addMesh(g, bumpGeo, M.solder, bx, Y.vsubBot + bumpH * 0.5, bz);
      }
    }
    // Perimeter solder containment frame
    var damGeo = makeFrameGeo(1.06, 1.06, 0.99, 0.99, bumpH * 0.65, 0.02, 0.016, 0.002, 0.002, null, 3);
    addMesh(g, damGeo, M.goldDeep, 0, Y.vsubCath - bumpH * 0.65, 0);

    // 2. Full backside gold N-cathode metallization layer
    var cathH = Y.vsubBodyBot - Y.vsubCath;
    var cathGeo = makeBevelPlateGeo(1.16, 1.16, cathH, 0.02, 0.002, 0.003, 'notch', 4);
    addMesh(g, cathGeo, M.gold, 0, Y.vsubCath, 0);

    // 3. Polished single-crystal n-GaAs semiconductor wafer substrate
    var subH = Y.vsubTop - Y.vsubBodyBot;
    var subGeo = makeBevelPlateGeo(1.16, 1.16, subH, 0.022, 0.006, 0.008, 'notch', 4);
    addMesh(g, subGeo, M.gaas, 0, Y.vsubBodyBot, 0);

    // 4. Perimeter dicing scribe-street moat & epitaxial guard ring on top surface
    var moatGeo = makeFrameGeo(1.13, 1.13, 1.06, 1.06, 0.006, 0.018, 0.015, 0.001, 0.001, null, 3);
    addMesh(g, moatGeo, M.gaasDark, 0, Y.vsubTop - 0.005, 0);

    // Gold backside-to-topside thermal/cathode via pillars visible along outer perimeter
    var tViaGeo = new THREE.CylinderGeometry(0.012, 0.012, subH + 0.003, 8);
    for (var k = -2; k <= 2; k++) {
      var kp = k * 0.21;
      addMesh(g, tViaGeo, M.goldSoft, 0.555, Y.vsubBodyBot + subH * 0.5, kp);
      addMesh(g, tViaGeo, M.goldSoft, -0.555, Y.vsubBodyBot + subH * 0.5, kp);
    }

    // Top central epitaxial buffer pad & 4 corner wafer alignment vernier marks
    addBox(g, 1.02, 0.004, 1.02, M.dbrA, 0, Y.vsubTop - 0.0015, 0);
    addVernierTarget(g, -0.525, Y.vsubTop, -0.525, 0, M.gold);
    addVernierTarget(g, 0.525, Y.vsubTop, -0.525, -PI * 0.5, M.gold);
    addVernierTarget(g, 0.525, Y.vsubTop, 0.525, PI, M.gold);
    addVernierTarget(g, -0.525, Y.vsubTop, 0.525, PI * 0.5, M.gold);

    return g;
  }

  // --- Builder 4: vdbr (3 Layered Assemblies: Bottom N-DBR, MQW Active, Top P-DBR) ---

  function buildVDBRLayers() {
    // 4A. Bottom N-DBR Mirror Stack (5 alternating GaAs/AlGaAs quarter-wave Bragg layers)
    var gBot = new THREE.Group();
    var botStackH = Y.dbr1Top - Y.dbr1Bot;
    var nBot = 5;
    var layerH = (botStackH - 0.004) / nBot;
    for (var i = 0; i < nBot; i++) {
      var w = 1.14 - i * 0.010;
      var ly = Y.dbr1Bot + i * (layerH + 0.0008);
      var mat = (i % 2 === 0) ? M.dbrA : M.dbrB;
      var cutW = i > 0 ? 0.14 + i * 0.036 : 0;
      var cutD = i > 0 ? 0.14 + i * 0.036 : 0;
      var geo = i > 0
        ? makeStepCutPlateGeo(w, w, layerH, cutW, cutD)
        : makeBevelPlateGeo(w, w, layerH, 0.018, 0.0015, 0.002, 'notch', 3);
      addMesh(gBot, geo, mat, 0, ly, 0);
    }
    // Etch-stop perimeter shoulder & micro alignment fiducials
    var stopGeo = makeFrameGeo(1.09, 1.09, 0.98, 0.98, 0.004, 0.016, 0.012, 0.001, 0.001, null, 3);
    addMesh(gBot, stopGeo, M.goldSoft, 0, Y.dbr1Top - 0.003, 0);
    addFiducialCross(gBot, 0.495, Y.dbr1Top, -0.495, 0.040, 0.007, 0.003, M.gold);
    addFiducialCross(gBot, 0.495, Y.dbr1Top, 0.495, 0.040, 0.007, 0.003, M.gold);

    // 4B. Active MQW Gain Region & AlOx Current-Confinement Oxide Layer
    var gMid = new THREE.Group();
    // Bottom spacer cladding layer
    var cladBotGeo = makeBevelPlateGeo(1.12, 1.12, 0.006, 0.016, 0.001, 0.0015, 'notch', 3);
    addMesh(gMid, cladBotGeo, M.mqwClad, 0, Y.mqwBot, 0);

    // Central luminous Multi-Quantum-Well active gain core
    var mqwCoreGeo = makeBevelPlateGeo(1.105, 1.105, 0.010, 0.016, 0.0015, 0.002, null, 3);
    addMesh(gMid, mqwCoreGeo, M.mqw, 0, Y.mqwBot + 0.0065, 0);

    // Quantum-well horizontal micro-ribbing along exposed front/right flanks
    for (var qi = 0; qi < 3; qi++) {
      var qy = Y.mqwBot + 0.008 + qi * 0.0032;
      addBox(gMid, 1.08, 0.0014, 0.006, M.emitRed, 0, qy, 0.554);
      addBox(gMid, 0.006, 0.0014, 1.08, M.emitRed, 0.554, qy, 0);
    }

    // Upper AlOx oxidized current-confinement aperture mask with terraced front-left cutaway
    var oxGeo = makeStepCutPlateGeo(1.095, 1.095, 0.009, 0.24, 0.24);
    addMesh(gMid, oxGeo, M.oxide, 0, Y.mqwBot + 0.017, 0);

    // 8 glowing active emitter zone windows & 48 sub-aperture rings defined by oxide confinement
    var zoneWinGeo = new THREE.BoxGeometry(0.150, 0.0035, 0.285);
    var apDotGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.003, 10);
    for (var zx = 0; zx < VCSEL_ZX.length; zx++) {
      for (var zz = 0; zz < VCSEL_ZZ.length; zz++) {
        var cx = VCSEL_ZX[zx];
        var cz = VCSEL_ZZ[zz];
        addMesh(gMid, zoneWinGeo, M.mqw, cx, Y.mqwTop - 0.001, cz);
        for (var dx = 0; dx < VCSEL_DX.length; dx++) {
          for (var dz = 0; dz < VCSEL_DZ.length; dz++) {
            addMesh(gMid, apDotGeo, M.emitRed, cx + VCSEL_DX[dx], Y.mqwTop, cz + VCSEL_DZ[dz]);
          }
        }
      }
    }

    // 4C. Top P-DBR Partially-Transmissive Mirror Stack (4 alternating Bragg pairs)
    var gTop = new THREE.Group();
    var topStackH = Y.dbr2Top - Y.dbr2Bot;
    var nTop = 4;
    var tLayerH = (topStackH - 0.003) / nTop;
    for (var ti = 0; ti < nTop; ti++) {
      var tw = 1.10 - ti * 0.009;
      var tly = Y.dbr2Bot + ti * (tLayerH + 0.0008);
      var tMat = (ti % 2 === 0) ? M.dbrB : M.dbrA;
      var tCut = ti > 0 ? 0.12 + ti * 0.032 : 0;
      var tGeo = ti > 0
        ? makeStepCutPlateGeo(tw, tw, tLayerH, tCut, tCut)
        : makeBevelPlateGeo(tw, tw, tLayerH, 0.016, 0.0015, 0.002, 'notch', 3);
      addMesh(gTop, tGeo, tMat, 0, tly, 0);
    }
    // 8 subtle top-DBR Bragg emission window frames aligned with mesa zones
    var winFrameGeo = makeFrameGeo(0.160, 0.300, 0.136, 0.276, 0.0035, 0.008, 0.005, 0.0005, 0.0005, null, 2);
    for (var wx = 0; wx < VCSEL_ZX.length; wx++) {
      for (var wz = 0; wz < VCSEL_ZZ.length; wz++) {
        addMesh(gTop, winFrameGeo, M.goldSoft, VCSEL_ZX[wx], Y.dbr2Top - 0.0025, VCSEL_ZZ[wz]);
      }
    }

    return { bot: gBot, mid: gMid, top: gTop };
  }

  // --- Builder 5: vmesa (48 Circular Frustum Emitting Mesas in 8 Addressable Zones) ---

  function buildVMesa() {
    var g = new THREE.Group();

    // 1. Outer etched passivation shoulder frame (flushes die perimeter for vpad support)
    var shH = Y.vmesaFrustumTop - Y.vmesaBot + 0.004;
    var shGeo = makeFrameGeo(1.08, 1.08, 0.84, 0.84, shH, 0.018, 0.014, 0.004, 0.004, null, 4);
    addMesh(g, shGeo, M.mesaSkirt, 0, Y.vmesaBot, 0);

    // Etched recessed cavity floor inside the shoulder frame
    addBox(g, 0.85, 0.006, 0.85, M.gaasDark, 0, Y.vmesaBot + 0.003, 0);

    // 2. Deep isolation trench dividing channels separating the 4x2 addressable zones
    var trenchX = [-0.196, 0.0, 0.196];
    for (var tx = 0; tx < trenchX.length; tx++) {
      addBox(g, 0.022, 0.011, 0.80, M.dtiBlack, trenchX[tx], Y.vmesaBot + 0.006, 0);
    }
    addBox(g, 0.80, 0.011, 0.036, M.dtiBlack, 0, Y.vmesaBot + 0.006, 0);

    // 3. 8 addressable semiconductor zone sub-island pedestals + 48 multi-part circular frustum mesas
    var islandH = Y.vmesaIslandTop - Y.vmesaBot;
    var islandGeo = makeBevelPlateGeo(0.156, 0.304, islandH, 0.012, 0.002, 0.003, null, 3);
    var frustumH = Y.vmesaFrustumTop - Y.vmesaIslandTop;
    var skirtGeo = new THREE.CylinderGeometry(0.028, 0.031, 0.008, 12);
    var frustumGeo = new THREE.CylinderGeometry(0.019, 0.027, frustumH, 12);
    var ringH = Y.vmesaTop - Y.vmesaFrustumTop;
    var ringGeo = makeHollowRingGeo(0.0118, 0.0196, ringH, 10, 0.0018);
    var emitGeo = new THREE.CylinderGeometry(0.0112, 0.0112, 0.0045, 10);

    for (var zx = 0; zx < VCSEL_ZX.length; zx++) {
      for (var zz = 0; zz < VCSEL_ZZ.length; zz++) {
        var cx = VCSEL_ZX[zx];
        var cz = VCSEL_ZZ[zz];
        addMesh(g, islandGeo, M.gaas, cx, Y.vmesaBot, cz);
        // Zone address index tick along outer north/south rim of island
        var tickZ = zz === 0 ? cz - 0.145 : cz + 0.145;
        addBox(g, 0.032 + zx * 0.014, 0.004, 0.010, M.goldSoft, cx, Y.vmesaIslandTop + 0.002, tickZ);

        for (var dx = 0; dx < VCSEL_DX.length; dx++) {
          for (var dz = 0; dz < VCSEL_DZ.length; dz++) {
            var mx = cx + VCSEL_DX[dx];
            var mz = cz + VCSEL_DZ[dz];
            addMesh(g, skirtGeo, M.mesaSkirt, mx, Y.vmesaIslandTop + 0.004, mz);
            addMesh(g, frustumGeo, M.mesaBody, mx, Y.vmesaIslandTop + frustumH * 0.5, mz);
            addMesh(g, ringGeo, M.gold, mx, Y.vmesaFrustumTop, mz);
            addMesh(g, emitGeo, M.emitRed, mx, Y.vmesaFrustumTop + 0.0025, mz);
          }
        }
      }
    }

    // Subtle test-coupon alignment crosses in shoulder corners
    var cPos = 0.485;
    addFiducialCross(g, -cPos, Y.vmesaBot + shH, -cPos, 0.036, 0.006, 0.0025, M.goldSoft);
    addFiducialCross(g, cPos, Y.vmesaBot + shH, -cPos, 0.036, 0.006, 0.0025, M.goldSoft);
    addFiducialCross(g, cPos, Y.vmesaBot + shH, cPos, 0.036, 0.006, 0.0025, M.goldSoft);
    addFiducialCross(g, -cPos, Y.vmesaBot + shH, cPos, 0.036, 0.006, 0.0025, M.goldSoft);

    return g;
  }

  // --- Builder 6: vpad (Anode Metallization, Zone Buses, Bond Pads & 20 Gold Wirebonds) ---

  function buildVPad() {
    var g = new THREE.Group();
    var padH = Y.vpadTop - Y.vpadBot;

    // 1. Planarized dielectric passivation carrier frame around outer perimeter
    var carGeo = makeFrameGeo(1.08, 1.08, 0.85, 0.85, padH * 0.55, 0.018, 0.014, 0.0015, 0.0015, null, 3);
    addMesh(g, carGeo, M.passiv, 0, Y.vpadBot, 0);

    // Inner continuous gold cathode return guard rail
    var guardGeo = makeFrameGeo(0.885, 0.885, 0.850, 0.850, padH * 0.72, 0.014, 0.012, 0.001, 0.001, null, 3);
    addMesh(g, guardGeo, M.goldSoft, 0, Y.vpadBot + 0.002, 0);

    // 4 raised optical-spacer corner landing bosses (at +-0.415 for vlens standoffs)
    var bossGeo = new THREE.CylinderGeometry(0.034, 0.038, padH, 12);
    var spC = [[-0.415, -0.415], [0.415, -0.415], [0.415, 0.415], [-0.415, 0.415]];
    for (var sc = 0; sc < 4; sc++) {
      addMesh(g, bossGeo, M.kovar, spC[sc][0], Y.vpadBot + padH * 0.5, spC[sc][1]);
    }

    // 2. Addressable gold anode bus rails threading cleanly between the 8 VCSEL zones
    var traceY = Y.vpadBot + 0.0045;
    // Central transverse common return bus (Z = 0)
    addBox(g, 0.86, 0.006, 0.022, M.gold, 0, traceY, 0);
    // Longitudinal zone-feeder trunks in isolation trenches
    var laneX = [-0.196, 0.0, 0.196];
    for (var lx = 0; lx < laneX.length; lx++) {
      addBox(g, 0.014, 0.006, 0.84, M.gold, laneX[lx], traceY, 0);
    }

    // Fine anode distribution bus bars flanking each zone and branching between mesa rows
    var busViaGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.008, 6);
    for (var zx = 0; zx < VCSEL_ZX.length; zx++) {
      var cx = VCSEL_ZX[zx];
      // North & South zone supply stubs from outer bond pad ring
      addBox(g, 0.024, 0.006, 0.115, M.gold, cx, traceY, -0.415);
      addBox(g, 0.024, 0.006, 0.115, M.gold, cx, traceY, 0.415);
      for (var zz = 0; zz < VCSEL_ZZ.length; zz++) {
        var cz = VCSEL_ZZ[zz];
        // Center spine between the 2 mesa columns of each zone (clears mesas cleanly!)
        addBox(g, 0.011, 0.0055, 0.275, M.gold, cx, traceY, cz);
        // Transverse micro-bridges between mesa rows inside each zone
        addBox(g, 0.135, 0.0045, 0.008, M.goldSoft, cx, traceY, cz - 0.046);
        addBox(g, 0.135, 0.0045, 0.008, M.goldSoft, cx, traceY, cz + 0.046);
        addMesh(g, busViaGeo, M.goldDeep, cx, traceY + 0.002, cz);
      }
    }

    // 3. 20 perimeter beveled gold bond pads (5 per side) + 20 sweeping 3D gold wirebonds
    var padGeo = makeChamferPrismGeo(0.064, padH, 0.064, 0.006);
    var peakY = 0.182;
    var rPad = 0.495;
    var rShelf = 0.688;
    var wRad = 0.0052;

    for (var pi = 0; pi < 5; pi++) {
      var pDie = (pi - 2.0) * 0.170;
      var pShelf = pDie * 1.12;

      // East (+X)
      addMesh(g, padGeo, M.gold, rPad, Y.vpadBot, pDie);
      addWirebond(g, rPad, Y.vpadTop, pDie, rShelf, Y.fingerTop, pShelf, peakY, wRad, M.gold);

      // West (-X)
      addMesh(g, padGeo, M.gold, -rPad, Y.vpadBot, pDie);
      addWirebond(g, -rPad, Y.vpadTop, pDie, -rShelf, Y.fingerTop, pShelf, peakY, wRad, M.gold);

      // North (-Z)
      addMesh(g, padGeo, M.gold, pDie, Y.vpadBot, -rPad);
      addWirebond(g, pDie, Y.vpadTop, -rPad, pShelf, Y.fingerTop, -rShelf, peakY, wRad, M.gold);

      // South (+Z)
      addMesh(g, padGeo, M.gold, pDie, Y.vpadBot, rPad);
      addWirebond(g, pDie, Y.vpadTop, rPad, pShelf, Y.fingerTop, rShelf, peakY, wRad, M.gold);
    }

    return g;
  }

  // --- Builder 7: vlens (48-Element VCSEL Collimating Micro-Lens Array) ---

  function buildVLens() {
    var g = new THREE.Group();

    // 1. 4 precision stepped optical spacer standoffs resting cleanly on vpad corner bosses
    var footH = Y.vlensPlateBot - Y.vlensFootBot;
    var pinGeo = makeSteppedPinGeo(0.026, 0.020, 0.024, footH, 10);
    var collarGeo = makeHollowRingGeo(0.020, 0.030, 0.008, 10, 0.0015);
    var spC = [[-0.415, -0.415], [0.415, -0.415], [0.415, 0.415], [-0.415, 0.415]];
    for (var sc = 0; sc < 4; sc++) {
      addMesh(g, pinGeo, M.kovar, spC[sc][0], Y.vlensFootBot, spC[sc][1]);
      addMesh(g, collarGeo, M.goldSoft, spC[sc][0], Y.vlensFootBot + footH * 0.45, spC[sc][1]);
    }

    // 2. Fused-silica optical carrier substrate wafer
    var plateH = Y.vlensPlateTop - Y.vlensPlateBot;
    var plateGeo = makeBevelPlateGeo(0.88, 0.88, plateH, 0.020, 0.004, 0.005, 'notch', 4);
    addMesh(g, plateGeo, M.lensBase, 0, Y.vlensPlateBot, 0);

    // 3. Dark chrome anti-reflective perimeter optical bezel frame
    var bezelGeo = makeFrameGeo(0.89, 0.89, 0.79, 0.79, plateH + 0.006, 0.022, 0.014, 0.003, 0.003, 'notch', 4);
    addMesh(g, bezelGeo, M.dtiBlack, 0, Y.vlensPlateBot - 0.002, 0);

    // Metallic top alignment trim line & corner fiducials
    var rimLineGeo = makeFrameGeo(0.855, 0.855, 0.825, 0.825, 0.004, 0.018, 0.016, 0.0005, 0.0005, null, 3);
    addMesh(g, rimLineGeo, M.kovar, 0, Y.vlensPlateTop + 0.001, 0);

    // 4. Underside stray-light zone baffle ribs partitioning the 8 VCSEL zones
    var bafY = Y.vlensPlateBot - 0.005;
    var bafX = [-0.196, 0.0, 0.196];
    for (var bx = 0; bx < bafX.length; bx++) {
      addBox(g, 0.014, 0.010, 0.78, M.dtiBlack, bafX[bx], bafY, 0);
    }
    addBox(g, 0.78, 0.010, 0.024, M.dtiBlack, 0, bafY, 0);

    // 5. 48 collimating spherical micro-lenslets + metallic aperture collars (1-to-1 with vmesa!)
    var domeGeo = makeLensDomeGeo(0.0285, 0.021, 12, 4);
    var apRingGeo = makeHollowRingGeo(0.0265, 0.0325, 0.0045, 10, 0.001);
    var underRingGeo = makeHollowRingGeo(0.022, 0.029, 0.004, 10, 0.0008);

    for (var zx = 0; zx < VCSEL_ZX.length; zx++) {
      for (var zz = 0; zz < VCSEL_ZZ.length; zz++) {
        var cx = VCSEL_ZX[zx];
        var cz = VCSEL_ZZ[zz];
        for (var dx = 0; dx < VCSEL_DX.length; dx++) {
          for (var dz = 0; dz < VCSEL_DZ.length; dz++) {
            var lx = cx + VCSEL_DX[dx];
            var lz = cz + VCSEL_DZ[dz];
            addMesh(g, apRingGeo, M.kovarDark, lx, Y.vlensPlateTop, lz);
            addMesh(g, domeGeo, M.lensDome, lx, Y.vlensPlateTop + 0.001, lz);
            addMesh(g, underRingGeo, M.dtiBlack, lx, Y.vlensPlateBot - 0.004, lz);
          }
        }
      }
    }

    // Alignment crosses on optical frame corners
    var fC = 0.412;
    addFiducialCross(g, -fC, Y.vlensPlateTop + 0.004, -fC, 0.032, 0.005, 0.002, M.gold);
    addFiducialCross(g, fC, Y.vlensPlateTop + 0.004, -fC, 0.032, 0.005, 0.002, M.gold);
    addFiducialCross(g, fC, Y.vlensPlateTop + 0.004, fC, 0.032, 0.005, 0.002, M.gold);
    addFiducialCross(g, -fC, Y.vlensPlateTop + 0.004, fC, 0.032, 0.005, 0.002, M.gold);

    return g;
  }

  // --- Builder 8: logic (Bottom CMOS Readout ASIC Wafer + Floorplan + 24 Wirebonds) ---

  function buildLogic() {
    var g = new THREE.Group();

    // 1. Underside 6x6 solder attach micro-bump matrix & backside redistribution ring
    var bumpH = Y.logicBodyBot - Y.logicBot;
    var bumpGeo = new THREE.CylinderGeometry(0.025, 0.029, bumpH, 10);
    for (var bi = 0; bi < 6; bi++) {
      for (var bj = 0; bj < 6; bj++) {
        addMesh(g, bumpGeo, M.solder, (bi - 2.5) * 0.175, Y.logicBot + bumpH * 0.5, (bj - 2.5) * 0.175);
      }
    }
    var rdlGeo = makeFrameGeo(1.06, 1.06, 0.98, 0.98, 0.004, 0.018, 0.015, 0.001, 0.001, null, 3);
    addMesh(g, rdlGeo, M.copper, 0, Y.logicBodyBot - 0.004, 0);

    // 2. Polished silicon CMOS ASIC substrate wafer
    var bodyH = Y.logicBodyTop - Y.logicBodyBot;
    var bodyGeo = makeBevelPlateGeo(1.16, 1.16, bodyH, 0.022, 0.006, 0.008, 'notch', 4);
    addMesh(g, bodyGeo, M.silicon, 0, Y.logicBodyBot, 0);

    // 3. Topside CMOS semiconductor passivation & metal redistribution layer
    var topY = Y.logicBodyTop;
    addBox(g, 1.10, 0.004, 1.10, M.passiv, 0, topY + 0.002, 0);

    // Dual concentric copper M8/M9 power & ground distribution rings
    var pwrRing1 = makeFrameGeo(1.00, 1.00, 0.96, 0.96, 0.006, 0.014, 0.012, 0.001, 0.001, null, 3);
    var pwrRing2 = makeFrameGeo(0.93, 0.93, 0.895, 0.895, 0.006, 0.012, 0.010, 0.001, 0.001, null, 3);
    addMesh(g, pwrRing1, M.copper, 0, topY + 0.003, 0);
    addMesh(g, pwrRing2, M.cmosAl, 0, topY + 0.003, 0);

    // 4. Central CMOS readout core floorplan (visible when exploded + beneath bond!)
    // TDC (Time-to-Digital Converter) fine-pitched timing banks (North & South inner strips)
    for (var ts = -1; ts <= 1; ts += 2) {
      addBox(g, 0.72, 0.006, 0.125, M.cmosTdc, 0, topY + 0.006, ts * 0.345);
      for (var tl = -6; tl <= 6; tl++) {
        addBox(g, 0.014, 0.008, 0.112, M.cmosAl, tl * 0.052, topY + 0.008, ts * 0.345);
      }
    }

    // Histogramming SRAM memory macro banks (East & West inner strips)
    for (var ss = -1; ss <= 1; ss += 2) {
      addBox(g, 0.13, 0.006, 0.50, M.cmosSram, ss * 0.355, topY + 0.006, 0);
      for (var sl = -4; sl <= 4; sl++) {
        addBox(g, 0.115, 0.008, 0.022, M.cmosPoly, ss * 0.355, topY + 0.008, sl * 0.052);
      }
    }

    // Central H-tree clock spine & digital signal processing core ribs
    addBox(g, 0.54, 0.007, 0.018, M.copper, 0, topY + 0.007, 0);
    addBox(g, 0.018, 0.007, 0.54, M.copper, 0, topY + 0.007, 0);
    addBox(g, 0.014, 0.007, 0.42, M.cmosAl, -0.18, topY + 0.007, 0);
    addBox(g, 0.014, 0.007, 0.42, M.cmosAl, 0.18, topY + 0.007, 0);

    // Central 8x8 top-metal copper hybrid-bonding landing pads (matching bond & spad 1-to-1!)
    var landGeo = new THREE.BoxGeometry(0.044, 0.008, 0.044);
    for (var li = 0; li < SPAD_N; li++) {
      for (var lj = 0; lj < SPAD_N; lj++) {
        var lx = (li - 3.5) * SPAD_PITCH;
        var lz = (lj - 3.5) * SPAD_PITCH;
        addMesh(g, landGeo, M.cuBright, lx, topY + 0.015, lz);
      }
    }

    // Continuous copper seal-ring landing pad around central 8x8 area
    var sealLandGeo = makeFrameGeo(0.865, 0.865, 0.815, 0.815, 0.008, 0.014, 0.012, 0.001, 0.001, null, 3);
    addMesh(g, sealLandGeo, M.copper, 0, topY + 0.011, 0);

    // 5. Exposed outer corner mixed-signal macro features (visible even when assembled!)
    // Two diagonal corners: planar spiral copper PLL inductors
    var coilPts = [[-0.512, 0.512], [0.512, -0.512]];
    for (var ci = 0; ci < 2; ci++) {
      var cx = coilPts[ci][0];
      var cz = coilPts[ci][1];
      addBox(g, 0.095, 0.005, 0.095, M.siliconDk, cx, topY + 0.0055, cz);
      var coilCurve = new SpiralCoilCurve(cx, topY + 0.011, cz, 0.010, 0.038, 2.75);
      var coilGeo = new THREE.TubeGeometry(coilCurve, 26, 0.0036, 5, false);
      addMesh(g, coilGeo, M.cuBright, 0, 0, 0);
      addBox(g, 0.014, 0.007, 0.014, M.gold, cx, topY + 0.009, cz);
    }

    // Opposite two diagonal corners: MIPI SerDes / LDO regulator blocks & vernier marks
    var serPts = [[0.512, 0.512], [-0.512, -0.512]];
    for (var si = 0; si < 2; si++) {
      var sx = serPts[si][0];
      var sz = serPts[si][1];
      addBox(g, 0.095, 0.007, 0.095, M.cmosTdc, sx, topY + 0.0065, sz);
      for (var sr = -1; sr <= 1; sr++) {
        addBox(g, 0.072, 0.005, 0.012, M.cmosAl, sx, topY + 0.0115, sz + sr * 0.024);
      }
      addFiducialCross(g, sx * 0.89, topY + 0.006, sz * 0.89, 0.028, 0.005, 0.003, M.gold);
    }

    // 6. 24 fine-pitch gold perimeter I/O bond pads (6 per side) + 24 sweeping 3D wirebonds
    var ioPadGeo = makeChamferPrismGeo(0.048, 0.012, 0.048, 0.004);
    var rPad = 0.525;
    var rShelf = 0.688;
    var padTopY = topY + 0.012;
    var peakY = 0.024;
    var wRad = 0.0046;

    for (var pi = 0; pi < 6; pi++) {
      var pDie = (pi - 2.5) * 0.145;
      var pShelf = pDie * 1.14;

      // East (+X)
      addMesh(g, ioPadGeo, M.gold, rPad, topY, pDie);
      addWirebond(g, rPad, padTopY, pDie, rShelf, Y.fingerTop, pShelf, peakY, wRad, M.gold);

      // West (-X)
      addMesh(g, ioPadGeo, M.gold, -rPad, topY, pDie);
      addWirebond(g, -rPad, padTopY, pDie, -rShelf, Y.fingerTop, pShelf, peakY, wRad, M.gold);

      // North (-Z)
      addMesh(g, ioPadGeo, M.gold, pDie, topY, -rPad);
      addWirebond(g, pDie, padTopY, -rPad, pShelf, Y.fingerTop, -rShelf, peakY, wRad, M.gold);

      // South (+Z)
      addMesh(g, ioPadGeo, M.gold, pDie, topY, rPad);
      addWirebond(g, pDie, padTopY, rPad, pShelf, Y.fingerTop, rShelf, peakY, wRad, M.gold);
    }

    return g;
  }

  // --- Builder 9: bond (Cu-Cu Hybrid Bonding Micro-Pillar Array & SiO2 Interface) ---

  function buildBond() {
    var g = new THREE.Group();
    var totalH = Y.bondTop - Y.bondBot;
    var midH = Y.bondMidTop - Y.bondMidBot;

    // 1. Translucent SiO2/SiCN hybrid-bonding dielectric interface membrane
    var sio2Geo = makeBevelPlateGeo(0.90, 0.90, midH, 0.016, 0.002, 0.003, 'notch', 4);
    addMesh(g, sio2Geo, M.sio2, 0, Y.bondMidBot, 0);

    // 2. Twin continuous electroplated copper moisture / crack-stop perimeter seal rings
    var sealRingBot = makeFrameGeo(0.865, 0.865, 0.820, 0.820, totalH * 0.44, 0.014, 0.012, 0.002, 0.002, null, 4);
    var sealRingTop = makeFrameGeo(0.865, 0.865, 0.820, 0.820, totalH * 0.44, 0.014, 0.012, 0.002, 0.002, null, 4);
    addMesh(g, sealRingBot, M.copper, 0, Y.bondBot, 0);
    addMesh(g, sealRingTop, M.cuBright, 0, Y.bondTop - totalH * 0.44, 0);

    // Inner copper guard-bar ring embedded in dielectric seam
    var seamRingGeo = makeFrameGeo(0.790, 0.790, 0.768, 0.768, midH + 0.004, 0.012, 0.010, 0.001, 0.001, null, 3);
    addMesh(g, seamRingGeo, M.cuDark, 0, Y.bondMidBot - 0.002, 0);

    // 3. 8x8 = 64 dual-flanged Cu-Cu hybrid bonding micro-pillars (1-to-1 with SPAD & logic!)
    var pillarGeo = makeCuPillarGeo(0.022, 0.0145, totalH, 8);
    var padWasherGeo = new THREE.BoxGeometry(0.048, 0.004, 0.048);
    for (var i = 0; i < SPAD_N; i++) {
      for (var j = 0; j < SPAD_N; j++) {
        var px = (i - 3.5) * SPAD_PITCH;
        var pz = (j - 3.5) * SPAD_PITCH;
        addMesh(g, pillarGeo, M.cuBright, px, Y.bondBot, pz);
        addMesh(g, padWasherGeo, M.copper, px, Y.bondMidBot + midH * 0.5, pz);
      }
    }

    // 4. Perimeter copper CMP dummy-fill & power-return micro-pillars (28 total)
    var dumGeo = new THREE.CylinderGeometry(0.013, 0.013, totalH * 0.86, 8);
    for (var d = -3; d <= 3; d++) {
      var dp = d * 0.115;
      addMesh(g, dumGeo, M.copper, dp, Y.bondBot + totalH * 0.5, -0.394);
      addMesh(g, dumGeo, M.copper, dp, Y.bondBot + totalH * 0.5, 0.394);
      if (Math.abs(d) < 3) {
        addMesh(g, dumGeo, M.copper, -0.394, Y.bondBot + totalH * 0.5, dp);
        addMesh(g, dumGeo, M.copper, 0.394, Y.bondBot + totalH * 0.5, dp);
      }
    }

    // 5. Fine copper power-grid redistribution trace ribs inside the dielectric seam
    for (var r = -1; r <= 1; r += 2) {
      addBox(g, 0.74, 0.004, 0.009, M.copper, 0, Y.bondMidTop - 0.002, r * 0.180);
      addBox(g, 0.009, 0.004, 0.74, M.copper, r * 0.180, Y.bondMidTop - 0.002, 0);
    }

    // 6. 4 corner wafer-to-wafer copper vernier alignment targets
    var vOff = 0.402;
    addVernierTarget(g, -vOff, Y.bondMidTop, -vOff, 0, M.cuBright);
    addVernierTarget(g, vOff, Y.bondMidTop, -vOff, -PI * 0.5, M.cuBright);
    addVernierTarget(g, vOff, Y.bondMidTop, vOff, PI, M.cuBright);
    addVernierTarget(g, -vOff, Y.bondMidTop, vOff, PI * 0.5, M.cuBright);

    return g;
  }

  // --- Builder 10: spad (BSI-SPAD 8x8 Single-Photon Detector Pixel Array Wafer) ---

  function buildSPAD() {
    var g = new THREE.Group();

    // 1. Thinned backside-illuminated (BSI) silicon epitaxial wafer body
    var bodyH = Y.spadBodyTop - Y.spadBot;
    var bodyGeo = makeBevelPlateGeo(0.91, 0.91, bodyH, 0.018, 0.005, 0.006, 'notch', 4);
    addMesh(g, bodyGeo, M.silicon, 0, Y.spadBot, 0);

    // Underside copper contact perimeter ring mating cleanly with bond
    var underRingGeo = makeFrameGeo(0.86, 0.86, 0.81, 0.81, 0.004, 0.014, 0.012, 0.001, 0.001, null, 3);
    addMesh(g, underRingGeo, M.copper, 0, Y.spadBot - 0.001, 0);

    // 2. Perimeter dark tungsten optical light-shield frame & high-voltage bias bus ring
    var shieldH = Y.spadTop - Y.spadBodyTop - 0.004;
    var shieldGeo = makeFrameGeo(0.90, 0.90, 0.735, 0.735, shieldH, 0.016, 0.010, 0.003, 0.003, 'notch', 4);
    addMesh(g, shieldGeo, M.dtiBlack, 0, Y.spadBodyTop, 0);

    // High-voltage cathode bias gold distribution rail inset on perimeter shield
    var biasGeo = makeFrameGeo(0.835, 0.835, 0.785, 0.785, 0.006, 0.014, 0.012, 0.001, 0.001, null, 3);
    addMesh(g, biasGeo, M.goldSoft, 0, Y.spadTop - 0.006, 0);

    // 4 raised optical spacer landing pads at (+-0.415, +-0.415) for mlens standoffs
    var spPadGeo = new THREE.CylinderGeometry(0.030, 0.034, 0.008, 10);
    var spC = [[-0.415, -0.415], [0.415, -0.415], [0.415, 0.415], [-0.415, 0.415]];
    for (var sc = 0; sc < 4; sc++) {
      addMesh(g, spPadGeo, M.kovar, spC[sc][0], Y.spadTop - 0.004, spC[sc][1]);
    }

    // 3. Recessed photosensitive silicon floor & Deep Trench Isolation (DTI) grid walls
    addBox(g, 0.73, 0.006, 0.73, M.siliconDk, 0, Y.spadBodyTop + 0.003, 0);
    var dtiH = 0.034;
    var dtiY = Y.spadBodyTop + dtiH * 0.5;
    var dtiBarX = new THREE.BoxGeometry(0.730, dtiH, 0.011);
    var dtiBarZ = new THREE.BoxGeometry(0.011, dtiH, 0.730);
    var metalCapX = new THREE.BoxGeometry(0.730, 0.003, 0.006);
    var metalCapZ = new THREE.BoxGeometry(0.006, 0.003, 0.730);
    for (var gi = 0; gi <= SPAD_N; gi++) {
      var gp = (gi - 4) * SPAD_PITCH;
      addMesh(g, dtiBarX, M.dtiBlack, 0, dtiY, gp);
      addMesh(g, dtiBarZ, M.dtiBlack, gp, dtiY, 0);
      // Thin metallic optical-isolation cap on top of DTI trench walls
      addMesh(g, metalCapX, M.kovarDark, 0, Y.spadBodyTop + dtiH + 0.001, gp);
      addMesh(g, metalCapZ, M.kovarDark, gp, Y.spadBodyTop + dtiH + 0.001, 0);
    }

    // 4. 8x8 = 64 single-photon avalanche diode (SPAD) pixels
    var mesaGeo = new THREE.BoxGeometry(0.068, 0.016, 0.068);
    var guardGeo = makeHollowRingGeo(0.0195, 0.0285, 0.009, 8, 0.0015);
    var activeGeo = new THREE.CylinderGeometry(0.0185, 0.0195, 0.0065, 8);
    var viaDotGeo = new THREE.BoxGeometry(0.010, 0.009, 0.010);

    for (var pi = 0; pi < SPAD_N; pi++) {
      for (var pj = 0; pj < SPAD_N; pj++) {
        var px = (pi - 3.5) * SPAD_PITCH;
        var pz = (pj - 3.5) * SPAD_PITCH;
        addMesh(g, mesaGeo, M.spadDiode, px, Y.spadBodyTop + 0.012, pz);
        addMesh(g, guardGeo, M.spadGuard, px, Y.spadBodyTop + 0.020, pz);
        addMesh(g, activeGeo, M.spadCore, px, Y.spadBodyTop + 0.024, pz);
        addMesh(g, viaDotGeo, M.goldSoft, px + 0.024, Y.spadBodyTop + 0.024, pz - 0.024);
      }
    }

    // 5. Peripheral quenching-test probe pads along East/West/North/South borders
    var probeGeo = new THREE.BoxGeometry(0.032, 0.005, 0.016);
    for (var tp = -2; tp <= 2; tp++) {
      var pos = tp * 0.145;
      addMesh(g, probeGeo, M.gold, pos, Y.spadTop - 0.002, -0.405);
      addMesh(g, probeGeo, M.gold, pos, Y.spadTop - 0.002, 0.405);
      addMesh(g, probeGeo, M.gold, -0.405, Y.spadTop - 0.002, pos, 0, PI * 0.5, 0);
      addMesh(g, probeGeo, M.gold, 0.405, Y.spadTop - 0.002, pos, 0, PI * 0.5, 0);
    }

    return g;
  }

  // --- Builder 11: mlens (SPAD 8x8 Pixel Micro-Lens Array & Optical Baffle) ---

  function buildMLens() {
    var g = new THREE.Group();

    // 1. 4 precision stepped optical alignment standoffs resting on spad corner pads
    var footH = Y.mlensPlateBot - Y.mlensFootBot;
    var pinGeo = makeSteppedPinGeo(0.025, 0.019, 0.023, footH, 10);
    var collarGeo = makeHollowRingGeo(0.019, 0.028, 0.007, 10, 0.0012);
    var spC = [[-0.415, -0.415], [0.415, -0.415], [0.415, 0.415], [-0.415, 0.415]];
    for (var sc = 0; sc < 4; sc++) {
      addMesh(g, pinGeo, M.kovar, spC[sc][0], Y.mlensFootBot, spC[sc][1]);
      addMesh(g, collarGeo, M.goldSoft, spC[sc][0], Y.mlensFootBot + footH * 0.45, spC[sc][1]);
    }

    // 2. Optical planarization & IR filter dielectric carrier plate
    var plateH = Y.mlensPlateTop - Y.mlensPlateBot;
    var plateGeo = makeBevelPlateGeo(0.87, 0.87, plateH, 0.018, 0.004, 0.005, 'notch', 4);
    addMesh(g, plateGeo, M.lensBase, 0, Y.mlensPlateBot, 0);

    // 3. Dark chrome stray-light perimeter optical bezel frame
    var bezelGeo = makeFrameGeo(0.89, 0.89, 0.74, 0.74, plateH + 0.007, 0.020, 0.010, 0.003, 0.003, 'notch', 4);
    addMesh(g, bezelGeo, M.dtiBlack, 0, Y.mlensPlateBot - 0.002, 0);

    // Bandpass dielectric edge coating trim frame
    var trimGeo = makeFrameGeo(0.855, 0.855, 0.820, 0.820, 0.004, 0.016, 0.014, 0.0005, 0.0005, null, 3);
    addMesh(g, trimGeo, M.filterRim, 0, Y.mlensPlateTop + 0.002, 0);

    // 4. Precision 9+9 crosstalk-blocking optical baffle grid on topside & underside
    var bafBarX = new THREE.BoxGeometry(0.735, 0.006, 0.008);
    var bafBarZ = new THREE.BoxGeometry(0.008, 0.006, 0.735);
    for (var bi = 0; bi <= SPAD_N; bi++) {
      var bp = (bi - 4) * SPAD_PITCH;
      addMesh(g, bafBarX, M.dtiBlack, 0, Y.mlensPlateTop + 0.002, bp);
      addMesh(g, bafBarZ, M.dtiBlack, bp, Y.mlensPlateTop + 0.002, 0);
    }

    // 5. 8x8 = 64 collecting spherical micro-lens domes + AR aperture collars (1-to-1 with SPAD!)
    var domeGeo = makeLensDomeGeo(0.0365, 0.026, 10, 4);
    var rimGeo = makeHollowRingGeo(0.034, 0.0395, 0.0045, 8, 0.0008);

    for (var mi = 0; mi < SPAD_N; mi++) {
      for (var mj = 0; mj < SPAD_N; mj++) {
        var mx = (mi - 3.5) * SPAD_PITCH;
        var mz = (mj - 3.5) * SPAD_PITCH;
        addMesh(g, rimGeo, M.filterRim, mx, Y.mlensPlateTop, mz);
        addMesh(g, domeGeo, M.lensDomeSpad, mx, Y.mlensPlateTop + 0.001, mz);
      }
    }

    // 6. Optical alignment witness fiducials on corners & tilt-check bars on mid-edges
    var fC = 0.412;
    addFiducialCross(g, -fC, Y.mlensPlateTop + 0.005, -fC, 0.030, 0.005, 0.002, M.gold);
    addFiducialCross(g, fC, Y.mlensPlateTop + 0.005, -fC, 0.030, 0.005, 0.002, M.gold);
    addFiducialCross(g, fC, Y.mlensPlateTop + 0.005, fC, 0.030, 0.005, 0.002, M.gold);
    addFiducialCross(g, -fC, Y.mlensPlateTop + 0.005, fC, 0.030, 0.005, 0.002, M.gold);

    var wBarGeo = new THREE.BoxGeometry(0.10, 0.004, 0.012);
    addMesh(g, wBarGeo, M.kovar, 0, Y.mlensPlateTop + 0.005, -0.412);
    addMesh(g, wBarGeo, M.kovar, 0, Y.mlensPlateTop + 0.005, 0.412);

    return g;
  }

  // --- Assemble Left (VCSEL) & Right (SPAD) Chips and Register All Parts ---

  function placeChipPart(id, group, cx, exX, exY, exZ) {
    group.position.set(cx, 0, 0);
    parts.push({ id: id, obj: group, ex: [exX, exY, exZ] });
  }

  // Left Chip: Multi-Zone VCSEL Emitter Package & Layered Optical Stack
  var leftPkgBase = buildCeramicPackage(false);
  var leftVSub = buildVSub();
  var leftDBRs = buildVDBRLayers();
  var leftVMesa = buildVMesa();
  var leftVPad = buildVPad();
  var leftVLens = buildVLens();
  var leftPkgLid = buildOpticalLid(false);

  placeChipPart('pkg', leftPkgBase, LX, -0.22, -1.15, 0);
  placeChipPart('vsub', leftVSub, LX, -0.22, -0.55, 0);
  placeChipPart('vdbr', leftDBRs.bot, LX, -0.22, -0.30, 0);
  placeChipPart('vdbr', leftDBRs.mid, LX, -0.22, -0.08, 0);
  placeChipPart('vdbr', leftDBRs.top, LX, -0.22, 0.14, 0);
  placeChipPart('vmesa', leftVMesa, LX, -0.22, 0.40, 0);
  placeChipPart('vpad', leftVPad, LX, -0.22, 0.76, 0);
  placeChipPart('vlens', leftVLens, LX, -0.22, 1.08, 0);
  placeChipPart('pkg', leftPkgLid, LX, -0.22, 1.36, 0);

  // Right Chip: 3D-Stacked BSI-SPAD + CMOS Readout Logic Package
  var rightPkgBase = buildCeramicPackage(true);
  var rightLogic = buildLogic();
  var rightBond = buildBond();
  var rightSPAD = buildSPAD();
  var rightMLens = buildMLens();
  var rightPkgLid = buildOpticalLid(true);

  placeChipPart('pkg', rightPkgBase, RX, 0.22, -1.15, 0);
  placeChipPart('logic', rightLogic, RX, 0.22, -0.42, 0);
  placeChipPart('bond', rightBond, RX, 0.22, 0.10, 0);
  placeChipPart('spad', rightSPAD, RX, 0.22, 0.58, 0);
  placeChipPart('mlens', rightMLens, RX, 0.22, 1.08, 0);
  placeChipPart('pkg', rightPkgLid, RX, 0.22, 1.36, 0);

  return parts;
};
