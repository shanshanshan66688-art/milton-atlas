window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.batt_cyl = function (THREE) {
  'use strict';

  var PI = Math.PI;
  var TAU = PI * 2;

  // Master dimensional constants (4680-class large cylindrical tabless cell, axis along Y)
  // Scale: 1 unit ~= 30 mm (outer diameter 1.530, can height 2.660, H/D = 1.739)
  var D = {
    canROut: 0.765,
    canRIn: 0.733,
    canGrooveRIn: 0.704,
    canGrooveROut: 0.736,
    canLedgeRIn: 0.714,
    canYBot: -1.330,
    canYTop: 1.330,
    canFloorY: -1.292,
    canBossY: -1.284,
    canBossR: 0.215,
    canGrooveY0: 1.180,
    canGrooveY1: 1.245,
    canLedgeY: 1.292,

    jrRIn: 0.132,
    jrROut: 0.692,
    jrHalfH: 1.110,

    pinRIn: 0.082,
    pinROut: 0.114,
    pinCollarR: 0.126,
    pinHalfH: 1.106,

    lyteRIn: 0.700,
    lyteROut: 0.722,
    lyteYBot: -1.160,
    lyteYTop: 1.140,

    tabRIn: 0.140,
    tabROut: 0.678,
    tabTopY0: 1.114,
    tabTopY1: 1.202,
    tabBotY0: -1.214,
    tabBotY1: -1.114,

    ccPosY0: 1.206,
    ccPosY1: 1.242,
    ccPosBossY1: 1.256,
    ccPosROut: 0.676,
    ccPosHubR: 0.232,
    ccHoleR: 0.088,

    ccNegBossY0: -1.280,
    ccNegY0: -1.262,
    ccNegY1: -1.224,
    ccNegROut: 0.688,
    ccNegHubR: 0.212,

    insTopY0: 1.248,
    insTopY1: 1.266,
    insTopRibY1: 1.290,
    insTopSkirtY0: 1.200,
    insTopRIn: 0.248,
    insTopROut: 0.696,

    insBotY0: -1.288,
    insBotY1: -1.266,
    insBotRimY1: -1.236,
    insBotRIn: 0.235,
    insBotROut: 0.726,

    capY0: 1.296,
    capY1: 1.332,
    capRIn: 0.258,
    capROut: 0.729,

    gaskLowY0: 1.278,
    gaskLowY1: 1.292,
    gaskLowROut: 0.326,
    gaskUpY0: 1.336,
    gaskUpY1: 1.364,
    gaskUpROut: 0.346,
    gaskRIn: 0.164,
    gaskSleeveROut: 0.254,

    termLowY0: 1.260,
    termLowY1: 1.274,
    termLowR: 0.228,
    termShankR: 0.158,
    termHeadY0: 1.368,
    termHeadY1: 1.448,
    termCollarR: 0.282,
    termPadR: 0.228
  };

  function mkMat(color, metalness, roughness, extra) {
    var cfg = { color: color, metalness: metalness, roughness: roughness };
    if (extra) {
      var keys = Object.keys(extra);
      for (var i = 0; i < keys.length; i++) cfg[keys[i]] = extra[keys[i]];
    }
    return new THREE.MeshStandardMaterial(cfg);
  }

  var M = {
    steelCan: mkMat(0xcbd3dc, 0.88, 0.25),
    steelBright: mkMat(0xe0e6ee, 0.93, 0.14),
    steelWeld: mkMat(0xa5b0be, 0.86, 0.30),
    steelGroove: mkMat(0x2f3742, 0.65, 0.48),
    capMain: mkMat(0xc5ced8, 0.90, 0.22),
    capBurnish: mkMat(0xe4eaf2, 0.94, 0.13),
    termAl: mkMat(0xe4e9f0, 0.92, 0.16),
    termPad: mkMat(0xdbe2eb, 0.95, 0.12),
    termShank: mkMat(0xc0c9d4, 0.88, 0.24),
    gaskMain: mkMat(0x2a323d, 0.05, 0.56),
    gaskBead: mkMat(0x3a4554, 0.06, 0.42),
    insMain: mkMat(0xdfd9cc, 0.04, 0.64),
    insRib: mkMat(0xd0c9ba, 0.04, 0.58),
    ccPos: mkMat(0xd5dde6, 0.88, 0.22),
    ccNeg: mkMat(0xc5885c, 0.86, 0.24),
    weldPos: mkMat(0xf0f5fb, 0.95, 0.12),
    weldNeg: mkMat(0xe0a474, 0.93, 0.14),
    foilAl: mkMat(0xd6dde6, 0.85, 0.28),
    foilAlShade: mkMat(0xadb7c4, 0.82, 0.35),
    foilCu: mkMat(0xc87442, 0.84, 0.28),
    foilCuShade: mkMat(0x9b542b, 0.80, 0.36),
    jrAnode: mkMat(0x252b34, 0.12, 0.78),
    jrCathode: mkMat(0x3c4452, 0.16, 0.68),
    jrSep: mkMat(0xe8e4da, 0.02, 0.72),
    jrTape: mkMat(0xc7892e, 0.10, 0.32, { transparent: true, opacity: 0.80 }),
    pinSteel: mkMat(0x9ca7b5, 0.85, 0.28),
    pinCollar: mkMat(0xbec8d4, 0.90, 0.19),
    pinSlot: mkMat(0x262d36, 0.55, 0.52),
    lyteShell: mkMat(0x38bdf8, 0.08, 0.12, {
      transparent: true, opacity: 0.34, depthWrite: false,
      emissive: 0x0c4a6e, emissiveIntensity: 0.22
    }),
    lyteMeniscus: mkMat(0x7dd3fc, 0.10, 0.08, {
      transparent: true, opacity: 0.52, depthWrite: false,
      emissive: 0x0369a1, emissiveIntensity: 0.18
    }),
    lyteVein: mkMat(0x0ea5e9, 0.06, 0.10, {
      transparent: true, opacity: 0.45, depthWrite: false,
      emissive: 0x075985, emissiveIntensity: 0.20
    }),
    lyteDrop: mkMat(0xbae6fd, 0.12, 0.06, {
      transparent: true, opacity: 0.66, depthWrite: false,
      emissive: 0x0284c7, emissiveIntensity: 0.15
    })
  };

  // --- Custom Curve Classes (ES6 extends THREE.Curve) ---

  class HelixCurve extends THREE.Curve {
    constructor(radius, y0, y1, turns, phase, rAmp, rFreq) {
      super();
      this.radius = radius;
      this.y0 = y0;
      this.y1 = y1;
      this.turns = turns;
      this.phase = phase || 0;
      this.rAmp = rAmp || 0;
      this.rFreq = rFreq || 0;
    }
    getPoint(t, optionalTarget) {
      var out = optionalTarget || new THREE.Vector3();
      var ang = this.phase + t * this.turns * TAU;
      var rr = this.radius + (this.rAmp ? Math.sin(t * this.rFreq * TAU) * this.rAmp : 0);
      return out.set(Math.cos(ang) * rr, this.y0 + (this.y1 - this.y0) * t, Math.sin(ang) * rr);
    }
  }

  class RadialWobbleCurve extends THREE.Curve {
    constructor(r0, r1, angle, yLevel, amp, cycles, lateralOff) {
      super();
      this.r0 = r0;
      this.r1 = r1;
      this.angle = angle;
      this.yLevel = yLevel;
      this.amp = amp;
      this.cycles = cycles;
      this.lateralOff = lateralOff || 0;
    }
    getPoint(t, optionalTarget) {
      var out = optionalTarget || new THREE.Vector3();
      var r = this.r0 + (this.r1 - this.r0) * t;
      var env = Math.sin(Math.min(1, t * 7) * PI * 0.5) * Math.sin(Math.min(1, (1 - t) * 7) * PI * 0.5);
      var lat = this.lateralOff + Math.sin(t * this.cycles * TAU) * this.amp * env;
      var ca = Math.cos(this.angle);
      var sa = Math.sin(this.angle);
      return out.set(r * ca - lat * sa, this.yLevel, r * sa + lat * ca);
    }
  }

  class RingWobbleCurve extends THREE.Curve {
    constructor(radius, yLevel, amp, cycles, a0, a1, yRipple) {
      super();
      this.radius = radius;
      this.yLevel = yLevel;
      this.amp = amp;
      this.cycles = cycles;
      this.a0 = a0 || 0;
      this.a1 = a1 !== undefined ? a1 : TAU;
      this.yRipple = yRipple || 0;
    }
    getPoint(t, optionalTarget) {
      var out = optionalTarget || new THREE.Vector3();
      var ang = this.a0 + (this.a1 - this.a0) * t;
      var r = this.radius + Math.sin(t * this.cycles * TAU) * this.amp;
      var yy = this.yLevel + (this.yRipple ? Math.cos(t * this.cycles * TAU) * this.yRipple : 0);
      return out.set(Math.cos(ang) * r, yy, Math.sin(ang) * r);
    }
  }

  class VentScoreCurve extends THREE.Curve {
    constructor(radius, yLevel, a0, a1, hookLen, hookInward) {
      super();
      this.radius = radius;
      this.yLevel = yLevel;
      this.a0 = a0;
      this.a1 = a1;
      this.hookLen = hookLen || 0;
      this.hookInward = hookInward || 0;
    }
    getPoint(t, optionalTarget) {
      var out = optionalTarget || new THREE.Vector3();
      var ang = this.a0 + (this.a1 - this.a0) * t;
      var r = this.radius;
      if (this.hookLen > 0) {
        if (t < 0.04) {
          var u0 = 1 - t / 0.04;
          r -= this.hookInward * u0 * u0;
        } else if (t > 0.96) {
          var u1 = (t - 0.96) / 0.04;
          r -= this.hookInward * u1 * u1;
        }
      }
      return out.set(Math.cos(ang) * r, this.yLevel, Math.sin(ang) * r);
    }
  }

  // --- Shared Procedural Geometry Toolkit ---

  function makeLathe(pts, segs, phiStart, phiLen) {
    var v2 = [];
    for (var i = 0; i < pts.length; i++) v2.push(new THREE.Vector2(pts[i][0], pts[i][1]));
    return new THREE.LatheGeometry(v2, segs || 64, phiStart || 0, phiLen || TAU);
  }

  function addLathe(parent, pts, mat, segs, phiStart, phiLen) {
    var m = new THREE.Mesh(makeLathe(pts, segs, phiStart, phiLen), mat);
    parent.add(m);
    return m;
  }

  function addMesh(parent, geo, mat, x, y, z) {
    var m = new THREE.Mesh(geo, mat);
    if (x || y || z) m.position.set(x || 0, y || 0, z || 0);
    parent.add(m);
    return m;
  }

  function addTorus(parent, radius, tube, y, mat, rSeg, tSeg) {
    var g = new THREE.TorusGeometry(radius, tube, rSeg || 12, tSeg || 64);
    g.rotateX(PI * 0.5);
    return addMesh(parent, g, mat, 0, y, 0);
  }

  function addTube(parent, curve, tSegs, radius, rSegs, closed, mat) {
    var g = new THREE.TubeGeometry(curve, tSegs, radius, rSegs || 8, !!closed);
    return addMesh(parent, g, mat);
  }

  function addExtrudeY(parent, shape, yBot, yTop, mat, bevelT, bevelS, curveSegs) {
    var bt = bevelT || 0;
    var bs = bevelS || 0;
    var depth = Math.max(0.001, (yTop - yBot) - bt * 2);
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: bt > 0 && bs > 0,
      bevelThickness: bt,
      bevelSize: bs,
      bevelSegments: 2,
      curveSegments: curveSegs || 40
    });
    geo.rotateX(-PI * 0.5);
    geo.translate(0, yBot + bt, 0);
    return addMesh(parent, geo, mat);
  }

  function makeAnnularShape(rOut, rIn) {
    var s = new THREE.Shape();
    s.absarc(0, 0, rOut, 0, TAU, false);
    if (rIn > 0.001) {
      var h = new THREE.Path();
      h.absarc(0, 0, rIn, 0, TAU, true);
      s.holes.push(h);
    }
    return s;
  }

  // Clockwise rounded sector cutout path for ExtrudeGeometry holes
  function makeRadialSlotPath(r0, r1, a0, a1, arcSteps) {
    var seg = arcSteps || 10;
    var ea = Math.min((a1 - a0) * 0.20, 0.075);
    var er = Math.min((r1 - r0) * 0.24, 0.028);
    var p = new THREE.Path();
    var aStart = a1 - ea;
    var aEnd = a0 + ea;
    p.moveTo(Math.cos(aStart) * r1, Math.sin(aStart) * r1);
    for (var i = 1; i <= seg; i++) {
      var a = aStart + (aEnd - aStart) * (i / seg);
      p.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    }
    p.quadraticCurveTo(Math.cos(a0) * r1, Math.sin(a0) * r1, Math.cos(a0) * (r1 - er), Math.sin(a0) * (r1 - er));
    p.lineTo(Math.cos(a0) * (r0 + er), Math.sin(a0) * (r0 + er));
    p.quadraticCurveTo(Math.cos(a0) * r0, Math.sin(a0) * r0, Math.cos(aEnd) * r0, Math.sin(aEnd) * r0);
    for (var j = 1; j <= seg; j++) {
      var b = aEnd + (aStart - aEnd) * (j / seg);
      p.lineTo(Math.cos(b) * r0, Math.sin(b) * r0);
    }
    p.quadraticCurveTo(Math.cos(a1) * r0, Math.sin(a1) * r0, Math.cos(a1) * (r0 + er), Math.sin(a1) * (r0 + er));
    p.lineTo(Math.cos(a1) * (r1 - er), Math.sin(a1) * (r1 - er));
    p.quadraticCurveTo(Math.cos(a1) * r1, Math.sin(a1) * r1, Math.cos(aStart) * r1, Math.sin(aStart) * r1);
    p.closePath();
    return p;
  }

  function makeCircleHole(cx, cy, r) {
    var h = new THREE.Path();
    h.absarc(cx, cy, r, 0, TAU, true);
    return h;
  }

  // Unified solid rectangular-cross-section XZ ribbon sweep with analytical outward normals.
  // sampleFn(u) returns [r, theta] for u in [0, 1] with theta increasing.
  function buildRibbonMeshGeo(sampleFn, steps, closed, yBot, yTop, halfThick) {
    var count = steps + 1;
    var cx = new Float32Array(count);
    var cz = new Float32Array(count);
    var nx = new Float32Array(count);
    var nz = new Float32Array(count);

    for (var i = 0; i < count; i++) {
      var u = closed && i === steps ? 0 : i / steps;
      var rt = sampleFn(u);
      cx[i] = Math.cos(rt[1]) * rt[0];
      cz[i] = Math.sin(rt[1]) * rt[0];
    }

    for (var k = 0; k < count; k++) {
      var prev = k > 0 ? k - 1 : (closed ? steps - 1 : 0);
      var next = k < steps ? k + 1 : (closed ? 1 : steps);
      var tx = cx[next] - cx[prev];
      var tz = cz[next] - cz[prev];
      var len = Math.sqrt(tx * tx + tz * tz) || 1;
      nx[k] = tz / len;
      nz[k] = -tx / len;
    }

    var pos = [];
    var nor = [];
    var idx = [];
    var vCount = 0;

    function pushQuad(ax, ay, az, bx, by, bz, cxp, cyp, czp, dx, dy, dz, nmx, nmy, nmz) {
      var base = vCount;
      pos.push(ax, ay, az, bx, by, bz, cxp, cyp, czp, dx, dy, dz);
      for (var q = 0; q < 4; q++) nor.push(nmx, nmy, nmz);
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      vCount += 4;
    }

    for (var s = 0; s < steps; s++) {
      var s1 = s + 1;
      var ox0 = cx[s] + nx[s] * halfThick, oz0 = cz[s] + nz[s] * halfThick;
      var ix0 = cx[s] - nx[s] * halfThick, iz0 = cz[s] - nz[s] * halfThick;
      var ox1 = cx[s1] + nx[s1] * halfThick, oz1 = cz[s1] + nz[s1] * halfThick;
      var ix1 = cx[s1] - nx[s1] * halfThick, iz1 = cz[s1] - nz[s1] * halfThick;

      var mx = (nx[s] + nx[s1]) * 0.5;
      var mz = (nz[s] + nz[s1]) * 0.5;
      var ml = Math.sqrt(mx * mx + mz * mz) || 1;
      mx /= ml;
      mz /= ml;

      // Top (+Y)
      pushQuad(ox0, yTop, oz0, ix0, yTop, iz0, ix1, yTop, iz1, ox1, yTop, oz1, 0, 1, 0);
      // Bottom (-Y)
      pushQuad(ox0, yBot, oz0, ox1, yBot, oz1, ix1, yBot, iz1, ix0, yBot, iz0, 0, -1, 0);
      // Outer (+N)
      pushQuad(ox0, yTop, oz0, ox1, yTop, oz1, ox1, yBot, oz1, ox0, yBot, oz0, mx, 0, mz);
      // Inner (-N)
      pushQuad(ix0, yTop, iz0, ix0, yBot, iz0, ix1, yBot, iz1, ix1, yTop, iz1, -mx, 0, -mz);
    }

    if (!closed) {
      var oxS = cx[0] + nx[0] * halfThick, ozS = cz[0] + nz[0] * halfThick;
      var ixS = cx[0] - nx[0] * halfThick, izS = cz[0] - nz[0] * halfThick;
      pushQuad(oxS, yTop, ozS, oxS, yBot, ozS, ixS, yBot, izS, ixS, yTop, izS, nz[0], 0, -nx[0]);

      var e = steps;
      var oxE = cx[e] + nx[e] * halfThick, ozE = cz[e] + nz[e] * halfThick;
      var ixE = cx[e] - nx[e] * halfThick, izE = cz[e] - nz[e] * halfThick;
      pushQuad(oxE, yTop, ozE, ixE, yTop, izE, ixE, yBot, izE, oxE, yBot, ozE, -nz[e], 0, nx[e]);
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setIndex(idx);
    return geo;
  }

  // Arched trapezoidal folded foil petal along +X for crushed tabless end-faces
  function buildFoldedPetalGeo(len, wIn, wOut, thick, arch, foldDrop) {
    var segs = 4;
    var h = thick * 0.5;
    var st = [];
    for (var i = 0; i <= segs; i++) {
      var u = i / segs;
      var x = u * len;
      var hw = 0.5 * (wIn + (wOut - wIn) * u);
      var y = arch * Math.sin(u * PI) - foldDrop * u * u;
      st.push({ x: x, y: y, hw: hw });
    }

    var pos = [];
    var idx = [];
    var vCount = 0;

    function quad(a, b, c, d) {
      var base = vCount;
      pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2]);
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      vCount += 4;
    }

    for (var s = 0; s < segs; s++) {
      var p0 = st[s], p1 = st[s + 1];
      var tl0 = [p0.x, p0.y + h, -p0.hw], tr0 = [p0.x, p0.y + h, p0.hw];
      var bl0 = [p0.x, p0.y - h, -p0.hw], br0 = [p0.x, p0.y - h, p0.hw];
      var tl1 = [p1.x, p1.y + h, -p1.hw], tr1 = [p1.x, p1.y + h, p1.hw];
      var bl1 = [p1.x, p1.y - h, -p1.hw], br1 = [p1.x, p1.y - h, p1.hw];

      quad(tl0, tr0, tr1, tl1); // Top
      quad(bl0, bl1, br1, br0); // Bottom
      quad(tr0, br0, br1, tr1); // +Z side
      quad(tl0, tl1, bl1, bl0); // -Z side
    }

    var s0 = st[0], sN = st[segs];
    quad([s0.x, s0.y + h, -s0.hw], [s0.x, s0.y - h, -s0.hw], [s0.x, s0.y - h, s0.hw], [s0.x, s0.y + h, s0.hw]);
    quad([sN.x, sN.y + h, sN.hw], [sN.x, sN.y - h, sN.hw], [sN.x, sN.y - h, -sN.hw], [sN.x, sN.y + h, -sN.hw]);

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  }

  // --- 1. Nickel-Plated Steel Can (can) ---

  function buildCan() {
    var g = new THREE.Group();
    var rOut = D.canROut;
    var rIn = D.canRIn;
    var yB = D.canYBot;
    var yT = D.canYTop;

    // Closed CCW lathe profile (outer bottom -> roll groove -> top lip -> inner bore -> floor weld pad)
    var canProf = [
      [0.000, yB + 0.008], [0.115, yB + 0.008], [0.125, yB], [0.355, yB],
      [0.365, yB + 0.009], [0.435, yB + 0.009], [0.445, yB], [0.565, yB],
      [0.575, yB + 0.009], [0.638, yB + 0.009], [0.648, yB], [0.725, yB],
      [0.744, yB + 0.006], [0.758, yB + 0.018], [rOut, yB + 0.036],
      [rOut, D.canGrooveY0 - 0.004], [rOut - 0.005, D.canGrooveY0 + 0.006],
      [D.canGrooveROut + 0.007, 1.198], [D.canGrooveROut, 1.212],
      [D.canGrooveROut + 0.007, 1.227], [rOut - 0.005, D.canGrooveY1 - 0.004],
      [rOut, D.canGrooveY1 + 0.005], [rOut, yT - 0.009],
      [rOut - 0.007, yT], [rIn + 0.007, yT], [rIn, yT - 0.008],
      [rIn, D.canLedgeY + 0.004], [rIn - 0.004, D.canLedgeY],
      [D.canLedgeRIn + 0.004, D.canLedgeY], [D.canLedgeRIn, D.canLedgeY - 0.004],
      [D.canLedgeRIn, D.canGrooveY1 + 0.004], [D.canGrooveRIn + 0.007, 1.227],
      [D.canGrooveRIn, 1.212], [D.canGrooveRIn + 0.007, 1.198],
      [rIn - 0.004, D.canGrooveY0 + 0.004], [rIn, D.canGrooveY0 - 0.006],
      [rIn, D.canFloorY + 0.022], [rIn - 0.014, D.canFloorY + 0.006],
      [rIn - 0.030, D.canFloorY], [D.canBossR + 0.010, D.canFloorY],
      [D.canBossR, D.canBossY], [0.000, D.canBossY]
    ];
    addLathe(g, canProf, M.steelCan, 80);

    // Bright burnished rim bevel collar & lower drawn-radius accent bands
    addTorus(g, (rOut + rIn) * 0.5, 0.0075, yT - 0.003, M.steelBright, 10, 72);
    addLathe(g, [
      [rOut, 1.292], [rOut + 0.0018, 1.295], [rOut + 0.0018, 1.320], [rOut, 1.323]
    ], M.steelWeld, 72);
    addLathe(g, [
      [rOut, yB + 0.055], [rOut + 0.0014, yB + 0.058], [rOut + 0.0014, yB + 0.088], [rOut, yB + 0.091]
    ], M.steelBright, 72);

    // Roll-groove subtle compression highlight ring
    addTorus(g, D.canGrooveROut + 0.001, 0.004, 1.212, M.steelBright, 10, 72);

    // 24 precision rim-indexing micro flutes around top weld collar
    var tickGeo = new THREE.BoxGeometry(0.010, 0.018, 0.004);
    for (var i = 0; i < 24; i++) {
      var a = (i / 24) * TAU;
      var tm = new THREE.Mesh(tickGeo, M.steelBright);
      tm.position.set(Math.cos(a) * (rOut + 0.001), 1.307, Math.sin(a) * (rOut + 0.001));
      tm.rotation.y = -a + PI * 0.5;
      g.add(tm);
    }

    // Bottom stamped structural stiffening features (recessed annular rings + 6 radial ribs)
    addTorus(g, 0.400, 0.005, yB + 0.006, M.steelWeld, 8, 64);
    addTorus(g, 0.606, 0.005, yB + 0.006, M.steelWeld, 8, 64);
    addTorus(g, 0.120, 0.0045, yB + 0.005, M.steelBright, 8, 48);

    var botRibGeo = new THREE.BoxGeometry(0.195, 0.006, 0.022);
    for (var b = 0; b < 6; b++) {
      var ba = (b / 6) * TAU;
      var rb = new THREE.Mesh(botRibGeo, M.steelBright);
      rb.position.set(Math.cos(ba) * 0.245, yB + 0.003, Math.sin(ba) * 0.245);
      rb.rotation.y = -ba;
      g.add(rb);
    }

    // Internal floor negative weld contact ring
    addTorus(g, 0.155, 0.0035, D.canBossY + 0.001, M.steelBright, 8, 48);

    return g;
  }

  // --- 2. Wound Electrode Jellyroll (jellyroll) ---

  function buildJellyroll() {
    var g = new THREE.Group();
    var rIn = D.jrRIn;
    var rOut = D.jrROut;
    var hh = D.jrHalfH;

    // Main wound core body (recessed slightly at top/bottom to seat 3D spiral faces)
    var coreProf = [
      [rIn + 0.005, -hh + 0.014], [rOut - 0.010, -hh + 0.014],
      [rOut - 0.006, -hh + 0.020], [rOut - 0.006, hh - 0.020],
      [rOut - 0.010, hh - 0.014], [rIn + 0.005, hh - 0.014],
      [rIn + 0.004, hh - 0.018], [rIn + 0.004, -hh + 0.018],
      [rIn + 0.005, -hh + 0.014]
    ];
    addLathe(g, coreProf, M.jrAnode, 72);

    // Outer ceramic-coated separator final wrap sleeve
    var wrapProf = [
      [rOut - 0.006, -hh + 0.008], [rOut - 0.002, -hh + 0.008],
      [rOut - 0.002, hh - 0.008], [rOut - 0.006, hh - 0.008],
      [rOut - 0.006, -hh + 0.008]
    ];
    addLathe(g, wrapProf, M.jrSep, 72);

    // Authentic longitudinal separator wrap termination overlap edge
    var seamAng = 0.42;
    var seamGeo = new THREE.BoxGeometry(0.005, hh * 2 - 0.020, 0.048);
    var seam = new THREE.Mesh(seamGeo, M.jrSep);
    seam.position.set(Math.cos(seamAng) * (rOut - 0.002), 0, Math.sin(seamAng) * (rOut - 0.002));
    seam.rotation.y = -seamAng;
    g.add(seam);

    // 3 circumferential polyimide termination tape bands with lap-joint steps
    var tapeYs = [-0.74, 0.0, 0.74];
    var lapGeo = new THREE.BoxGeometry(0.003, 0.112, 0.068);
    for (var t = 0; t < tapeYs.length; t++) {
      var ty = tapeYs[t];
      var th = 0.056;
      addLathe(g, [
        [rOut - 0.002, ty - th], [rOut + 0.0018, ty - th + 0.003],
        [rOut + 0.0018, ty + th - 0.003], [rOut - 0.002, ty + th]
      ], M.jrTape, 72);

      var lap = new THREE.Mesh(lapGeo, M.jrTape);
      lap.position.set(Math.cos(seamAng) * (rOut + 0.0018), ty, Math.sin(seamAng) * (rOut + 0.0018));
      lap.rotation.y = -seamAng;
      g.add(lap);
    }

    // Inner bore starter liner with 12 subtle mandrel winding impression ribs
    addLathe(g, [
      [rIn, -hh + 0.012], [rIn + 0.004, -hh + 0.012],
      [rIn + 0.004, hh - 0.012], [rIn, hh - 0.012], [rIn, -hh + 0.012]
    ], M.jrSep, 48);
    var boreRibGeo = new THREE.BoxGeometry(0.003, hh * 2 - 0.040, 0.006);
    for (var r = 0; r < 12; r++) {
      var ra = (r / 12) * TAU;
      var br = new THREE.Mesh(boreRibGeo, M.jrCathode);
      br.position.set(Math.cos(ra) * (rIn + 0.002), 0, Math.sin(ra) * (rIn + 0.002));
      br.rotation.y = -ra;
      g.add(br);
    }

    // True 3D Archimedean spiral winding texture on BOTH top and bottom end-faces
    var turns = 11;
    var steps = turns * 32;
    var rStart = rIn + 0.014;
    var rEnd = rOut - 0.014;

    function addSpiralEnd(isTop) {
      var yBase = isTop ? hh - 0.016 : -hh + 0.016;
      var ySep = isTop ? hh : -hh;
      var yCoat = isTop ? hh - 0.005 : -hh + 0.005;
      var yFoil = isTop ? hh - 0.002 : -hh + 0.002;

      var y0Sep = Math.min(yBase, ySep), y1Sep = Math.max(yBase, ySep);
      var y0Coat = Math.min(yBase, yCoat), y1Coat = Math.max(yBase, yCoat);
      var y0Foil = Math.min(yBase, yFoil), y1Foil = Math.max(yBase, yFoil);

      // 1. Overhanging ceramic separator spiral (brightest proud ridge)
      var sepGeo = buildRibbonMeshGeo(function (u) {
        return [rStart + (rEnd - rStart) * u, u * turns * TAU];
      }, steps, false, y0Sep, y1Sep, 0.0058);
      addMesh(g, sepGeo, M.jrSep);

      // 2. Active cathode coating spiral (phase +120 deg)
      var catGeo = buildRibbonMeshGeo(function (u) {
        return [rStart + (rEnd - rStart) * u, TAU / 3 + u * turns * TAU];
      }, steps, false, y0Coat, y1Coat, 0.0072);
      addMesh(g, catGeo, M.jrCathode);

      // 3. Gleaming metallic foil spiral edge (Al at top, Cu at bottom, phase +240 deg)
      var foilGeo = buildRibbonMeshGeo(function (u) {
        return [rStart + (rEnd - rStart) * u, (2 * TAU) / 3 + u * turns * TAU];
      }, steps, false, y0Foil, y1Foil, 0.0042);
      addMesh(g, foilGeo, isTop ? M.foilAl : M.foilCu);
    }

    addSpiralEnd(true);
    addSpiralEnd(false);

    return g;
  }

  // --- 3. Crushed / Folded Tabless Foil End-Faces (tabless x2) ---

  function buildTabless(isTop) {
    var g = new THREE.Group();
    var dir = isTop ? 1 : -1;
    var yRoot = isTop ? D.tabTopY0 : D.tabBotY1; // Face closest to jellyroll
    var matMain = isTop ? M.foilAl : M.foilCu;
    var matShade = isTop ? M.foilAlShade : M.foilCuShade;
    var matWeld = isTop ? M.weldPos : M.weldNeg;

    function yPair(h0, h1) {
      var a = yRoot + dir * h0;
      var b = yRoot + dir * h1;
      return [Math.min(a, b), Math.max(a, b)];
    }

    // 1. Base pleated/corrugated foil transition rings rising from jellyroll into folded zone
    var ringRadii = [0.195, 0.305, 0.420, 0.535, 0.642];
    var ringWaves = [18, 24, 30, 36, 42];
    var ypBase = yPair(0.0, 0.058);
    for (var i = 0; i < ringRadii.length; i++) {
      var rGeo = buildRibbonMeshGeo((function (rm, wv) {
        return function (u) {
          return [rm + Math.sin(u * wv * TAU) * 0.0075, u * TAU];
        };
      })(ringRadii[i], ringWaves[i]), ringWaves[i] * 3, true, ypBase[0], ypBase[1], 0.0055);
      addMesh(g, rGeo, i % 2 === 0 ? matMain : matShade);
    }

    // 2. Solid flattened backing disc inside the kneaded foil zone so no empty gaps show through
    var ypBacking = yPair(0.032, 0.066);
    addLathe(g, [
      [D.tabRIn + 0.012, ypBacking[0]], [D.tabROut - 0.012, ypBacking[0]],
      [D.tabROut - 0.006, ypBacking[1]], [D.tabRIn + 0.008, ypBacking[1]],
      [D.tabRIn + 0.012, ypBacking[0]]
    ], matShade, 64);

    // 3. Four concentric tiers of overlapping spiral-kneaded radial foil petals
    var tiers = [
      { rIn: 0.155, len: 0.132, wIn: 0.036, wOut: 0.056, cnt: 18, yaw: 0.34, hOff: 0.069 },
      { rIn: 0.268, len: 0.148, wIn: 0.044, wOut: 0.068, cnt: 24, yaw: 0.32, hOff: 0.070 },
      { rIn: 0.398, len: 0.152, wIn: 0.048, wOut: 0.072, cnt: 32, yaw: 0.30, hOff: 0.071 },
      { rIn: 0.530, len: 0.142, wIn: 0.052, wOut: 0.070, cnt: 40, yaw: 0.28, hOff: 0.070 }
    ];

    for (var ti = 0; ti < tiers.length; ti++) {
      var tr = tiers[ti];
      var pGeo = buildFoldedPetalGeo(tr.len, tr.wIn, tr.wOut, 0.010, 0.0075, 0.017);
      var phase = ti * 0.17;
      for (var k = 0; k < tr.cnt; k++) {
        var ang = phase + (k / tr.cnt) * TAU;
        var piv = new THREE.Group();
        piv.rotation.y = ang;
        var pm = new THREE.Mesh(pGeo, (k + ti) % 2 === 0 ? matMain : matShade);
        var stagger = (k % 3 - 1) * 0.0018;
        pm.position.set(tr.rIn, yRoot + dir * (tr.hOff + stagger), 0);
        // Flip cleanly around X (determinant +1) for bottom end-face, add slight pinwheel roll
        var roll = 0.075;
        pm.rotation.x = isTop ? roll : PI - roll;
        pm.rotation.y = tr.yaw * (isTop ? 1 : -1);
        piv.add(pm);
        g.add(piv);
      }
    }

    // 4. Inner mandrel tuck collar & outer rolled containment edge
    var ypCollar = yPair(0.004, 0.078);
    addLathe(g, [
      [D.tabRIn, ypCollar[0] + 0.004], [D.tabRIn + 0.006, ypCollar[0]],
      [D.tabRIn + 0.022, ypCollar[0]], [D.tabRIn + 0.022, ypCollar[1]],
      [D.tabRIn + 0.005, ypCollar[1]], [D.tabRIn, ypCollar[1] - 0.005],
      [D.tabRIn, ypCollar[0] + 0.004]
    ], matMain, 56);

    addLathe(g, [
      [D.tabROut - 0.018, ypCollar[0]], [D.tabROut - 0.005, ypCollar[0]],
      [D.tabROut, ypCollar[0] + 0.006], [D.tabROut, ypCollar[1] - 0.006],
      [D.tabROut - 0.006, ypCollar[1]], [D.tabROut - 0.018, ypCollar[1]],
      [D.tabROut - 0.018, ypCollar[0]]
    ], matMain, 72);

    // 5. Six flattened radial spoke laser-contact witness lanes (aligned with ccplate spokes)
    var laneGeo = new THREE.BoxGeometry(0.455, 0.006, 0.064);
    var dimpGeo = new THREE.CylinderGeometry(0.012, 0.014, 0.004, 12);
    var yLane = yRoot + dir * 0.083;
    for (var s = 0; s < 6; s++) {
      var sa = (s / 6) * TAU;
      var lp = new THREE.Group();
      lp.rotation.y = sa;
      addMesh(lp, laneGeo, matWeld, 0.415, yLane, 0);
      for (var d = 0; d < 5; d++) {
        addMesh(lp, dimpGeo, matShade, 0.245 + d * 0.085, yRoot + dir * 0.086, 0);
      }
      g.add(lp);
    }

    return g;
  }

  // --- 4. Positive & Negative Current Collector Plates (ccplate x2) ---

  function buildCCPlate(isTop) {
    var g = new THREE.Group();
    var matBody = isTop ? M.ccPos : M.ccNeg;
    var matWeld = isTop ? M.weldPos : M.weldNeg;
    var rOut = isTop ? D.ccPosROut : D.ccNegROut;
    var rHub = isTop ? D.ccPosHubR : D.ccNegHubR;
    var rHole = D.ccHoleR;
    var yBot = isTop ? D.ccPosY0 : D.ccNegY0;
    var yTop = isTop ? D.ccPosY1 : D.ccNegY1;
    var bs = 0.005;
    var bt = 0.005;

    // 1. Main 6-spoke beveled spider collector plate with 6 sector venting windows
    var plateShape = makeAnnularShape(rOut - bs, rHole + bs);
    var rWin0 = rHub + 0.036;
    var rWin1 = rOut - 0.068;
    var spokeHalfAng = isTop ? 0.145 : 0.160;
    for (var i = 0; i < 6; i++) {
      var a0 = (i / 6) * TAU + spokeHalfAng;
      var a1 = ((i + 1) / 6) * TAU - spokeHalfAng;
      plateShape.holes.push(makeRadialSlotPath(rWin0, rWin1, a0, a1, 10));

      // Small circular electrolyte bypass holes on outer ring midway between spokes
      var am = ((i + 0.5) / 6) * TAU;
      var rh = rOut - 0.036;
      plateShape.holes.push(makeCircleHole(Math.cos(am) * rh, Math.sin(am) * rh, 0.015));
    }
    addExtrudeY(g, plateShape, yBot, yTop, matBody, bt, bs, 48);

    // 2. Outer stiffened rim collar with 12 micro stress-relief perimeter lugs
    var rimDir = isTop ? 1 : -1;
    var rimY0 = isTop ? yBot : yTop;
    var rimY1 = isTop ? yTop + 0.006 : yBot - 0.006;
    var rLo = Math.min(rimY0, rimY1), rHi = Math.max(rimY0, rimY1);
    addLathe(g, [
      [rOut - 0.022, rLo], [rOut - 0.004, rLo], [rOut, rLo + 0.004],
      [rOut, rHi - 0.004], [rOut - 0.004, rHi], [rOut - 0.022, rHi],
      [rOut - 0.022, rLo]
    ], matBody, 72);

    var lugGeo = new THREE.BoxGeometry(0.018, 0.014, 0.024);
    for (var lg = 0; lg < 12; lg++) {
      var la = ((lg + 0.5) / 12) * TAU;
      var lm = new THREE.Mesh(lugGeo, matWeld);
      lm.position.set(Math.cos(la) * (rOut - 0.014), isTop ? yTop - 0.004 : yBot + 0.004, Math.sin(la) * (rOut - 0.014));
      lm.rotation.y = -la;
      g.add(lm);
    }

    // 3. Stepped central terminal/can weld boss + deflection ring
    if (isTop) {
      addLathe(g, [
        [rHole, yBot], [rHub, yBot], [rHub, yTop + 0.006],
        [rHub - 0.010, D.ccPosBossY1], [rHole + 0.008, D.ccPosBossY1],
        [rHole, D.ccPosBossY1 - 0.006], [rHole, yBot]
      ], matBody, 64);

      // Double concentric oscillating laser-weld rings on positive terminal hub
      addTube(g, new RingWobbleCurve(0.145, D.ccPosBossY1 - 0.001, 0.006, 20, 0, TAU, 0.001), 160, 0.0045, 7, true, matWeld);
      addTube(g, new RingWobbleCurve(0.194, D.ccPosBossY1 - 0.001, 0.006, 26, 0, TAU, 0.001), 180, 0.0045, 7, true, matWeld);
    } else {
      // Negative collector downward stepped weld boss contacting steel can bottom pad
      addLathe(g, [
        [rHole, D.ccNegBossY0 + 0.004], [rHole + 0.006, D.ccNegBossY0],
        [rHub - 0.008, D.ccNegBossY0], [rHub, D.ccNegBossY0 + 0.006],
        [rHub, yTop], [rHole, yTop], [rHole, D.ccNegBossY0 + 0.004]
      ], matBody, 64);

      // Concentric thermal-relief groove & rosette laser weld on negative central boss
      addTorus(g, 0.172, 0.005, D.ccNegBossY0 + 0.003, matWeld, 8, 56);
      addTube(g, new RingWobbleCurve(0.142, yTop + 0.001, 0.012, 12, 0, TAU, 0.001), 140, 0.0048, 7, true, matWeld);
      addTube(g, new RingWobbleCurve(0.186, yTop + 0.001, 0.007, 24, 0, TAU, 0.001), 160, 0.0042, 7, true, matWeld);
    }

    // 4. Stamped spoke stiffening rails, contact keels, gussets & sinusoidal laser-weld seams
    var railGeo = new THREE.BoxGeometry(rWin1 - rWin0 + 0.03, 0.009, 0.014);
    var keelGeo = new THREE.BoxGeometry(rWin1 - rWin0 + 0.02, 0.007, 0.036);
    var gussetGeo = new THREE.BoxGeometry(0.055, 0.012, 0.016);
    var tackGeo = new THREE.CylinderGeometry(0.008, 0.010, 0.005, 10);

    var yWeldFace = isTop ? yTop + 0.001 : yTop + 0.0015;
    var yWeldBack = isTop ? yBot - 0.001 : yBot - 0.0015;
    var rMid = (rWin0 + rWin1) * 0.5;

    for (var s = 0; s < 6; s++) {
      var sa = (s / 6) * TAU;
      var sp = new THREE.Group();
      sp.rotation.y = sa;

      // Twin stamped edge rails along each spoke arm
      addMesh(sp, railGeo, matBody, rMid, isTop ? yTop + 0.003 : yBot - 0.003, 0.038);
      addMesh(sp, railGeo, matBody, rMid, isTop ? yTop + 0.003 : yBot - 0.003, -0.038);

      // Embossed tabless-contact keel facing the folded foil
      addMesh(sp, keelGeo, matBody, rMid, isTop ? yBot + 0.002 : yTop - 0.002, 0);

      // Radial gusset reinforcing hub-to-spoke transition
      addMesh(sp, gussetGeo, matBody, rHub + 0.022, isTop ? yTop + 0.004 : yBot - 0.004, 0);

      // Micro tack-weld spots flanking the spoke ends
      addMesh(sp, tackGeo, matWeld, rWin0 + 0.02, yWeldFace, 0.026);
      addMesh(sp, tackGeo, matWeld, rWin0 + 0.02, yWeldFace, -0.026);
      addMesh(sp, tackGeo, matWeld, rWin1 - 0.02, yWeldFace, 0.026);
      addMesh(sp, tackGeo, matWeld, rWin1 - 0.02, yWeldFace, -0.026);
      g.add(sp);

      // Sinusoidal wobble-beam laser weld seams on BOTH visible faces of each spoke
      if (isTop) {
        addTube(g, new RadialWobbleCurve(rWin0 - 0.008, rWin1 + 0.018, sa, yWeldFace, 0.016, 11, 0), 96, 0.0045, 7, false, matWeld);
        addTube(g, new RadialWobbleCurve(rWin0 + 0.005, rWin1 + 0.005, sa, yWeldBack, 0.012, 9, 0), 72, 0.0036, 6, false, matWeld);
      } else {
        // Dual parallel laser-weld tracks on each negative collector spoke
        addTube(g, new RadialWobbleCurve(rWin0 - 0.005, rWin1 + 0.015, sa, yWeldFace, 0.008, 12, 0.015), 88, 0.0038, 6, false, matWeld);
        addTube(g, new RadialWobbleCurve(rWin0 - 0.005, rWin1 + 0.015, sa, yWeldFace, 0.008, 12, -0.015), 88, 0.0038, 6, false, matWeld);
        addTube(g, new RadialWobbleCurve(rWin0 + 0.005, rWin1 + 0.010, sa, yWeldBack, 0.014, 10, 0), 76, 0.0040, 6, false, matWeld);
      }
    }

    // Subtle circumferential tie-ring laser-weld stitch pattern on outer rim
    addTube(g, new RingWobbleCurve(rOut - 0.045, isTop ? yTop + 0.001 : yBot - 0.001, 0.0035, 36, 0, TAU, 0), 180, 0.003, 6, true, matWeld);

    return g;
  }

  // --- 5. Upper & Lower Insulating Sheets (insul x2) ---

  function buildInsul(isTop) {
    var g = new THREE.Group();

    if (isTop) {
      var rIn = D.insTopRIn;
      var rOut = D.insTopROut;
      var y0 = D.insTopY0;
      var y1 = D.insTopY1;
      var bs = 0.003;
      var bt = 0.003;

      // Main flat insulating disc with 6 kidney gas-venting cutouts & 6 outer ports
      var sTop = makeAnnularShape(rOut - bs, rIn + bs);
      for (var i = 0; i < 6; i++) {
        var a0 = (i / 6) * TAU + 0.16;
        var a1 = ((i + 1) / 6) * TAU - 0.16;
        sTop.holes.push(makeRadialSlotPath(0.375, 0.565, a0, a1, 8));
        var am = ((i + 0.5) / 6) * TAU;
        sTop.holes.push(makeCircleHole(Math.cos(am) * 0.625, Math.sin(am) * 0.625, 0.022));
      }
      addExtrudeY(g, sTop, y0, y1, M.insMain, bt, bs, 48);

      // Downward L-section perimeter insulating skirt (clears ccplate & can roll-groove)
      var skirtRIn = 0.682;
      var segSpan = TAU / 6 - 0.035;
      for (var sk = 0; sk < 6; sk++) {
        addLathe(g, [
          [skirtRIn, D.insTopSkirtY0 + 0.004], [skirtRIn + 0.003, D.insTopSkirtY0],
          [rOut - 0.003, D.insTopSkirtY0], [rOut, D.insTopSkirtY0 + 0.004],
          [rOut, y0 + 0.002], [skirtRIn, y0 + 0.002], [skirtRIn, D.insTopSkirtY0 + 0.004]
        ], M.insRib, 16, sk * (TAU / 6) + 0.0175, segSpan);
      }

      // 6 upper radial standoff locating ribs (spacing beneath cap outside gasket lower flange)
      var ribH = D.insTopRibY1 - y1;
      var ribGeo = new THREE.BoxGeometry(0.305, ribH, 0.022);
      for (var rb = 0; rb < 6; rb++) {
        var ra = (rb / 6) * TAU;
        var rm = new THREE.Mesh(ribGeo, M.insRib);
        rm.position.set(Math.cos(ra) * 0.520, y1 + ribH * 0.5, Math.sin(ra) * 0.520);
        rm.rotation.y = -ra;
        g.add(rm);
      }

      // Inner chamfered centering bead collar
      addLathe(g, [
        [rIn, y0], [rIn + 0.020, y0], [rIn + 0.020, y1 + 0.004],
        [rIn + 0.004, y1 + 0.004], [rIn, y1], [rIn, y0]
      ], M.insRib, 56);
    } else {
      var bRIn = D.insBotRIn;
      var bROut = D.insBotROut;
      var by0 = D.insBotY0;
      var by1 = D.insBotY1;
      var bbs = 0.003;
      var bbt = 0.003;

      // Bottom annular insulating disc with 8 radial electrolyte-circulation slots
      var sBot = makeAnnularShape(bROut - bbs, bRIn + bbs);
      for (var j = 0; j < 8; j++) {
        var ba0 = (j / 8) * TAU + 0.14;
        var ba1 = ((j + 1) / 8) * TAU - 0.14;
        sBot.holes.push(makeRadialSlotPath(0.335, 0.625, ba0, ba1, 8));
      }
      addExtrudeY(g, sBot, by0, by1, M.insMain, bbt, bbs, 48);

      // Upward chamfered outer locating rim cradling negative collector outer perimeter
      addLathe(g, [
        [0.708, by1 - 0.002], [bROut, by1 - 0.002], [bROut, D.insBotRimY1 - 0.005],
        [bROut - 0.005, D.insBotRimY1], [0.713, D.insBotRimY1],
        [0.708, D.insBotRimY1 - 0.006], [0.708, by1 - 0.002]
      ], M.insRib, 64);

      // Inner reinforcing collar & 8 radial spacer pads on lower face
      addLathe(g, [
        [bRIn, by0], [bRIn + 0.024, by0], [bRIn + 0.024, by1 + 0.005],
        [bRIn + 0.004, by1 + 0.005], [bRIn, by1], [bRIn, by0]
      ], M.insRib, 56);

      var padGeo = new THREE.BoxGeometry(0.180, 0.004, 0.024);
      for (var p = 0; p < 8; p++) {
        var pa = (p / 8) * TAU;
        var pm = new THREE.Mesh(padGeo, M.insRib);
        pm.position.set(Math.cos(pa) * 0.480, by1 + 0.002, Math.sin(pa) * 0.480);
        pm.rotation.y = -pa;
        g.add(pm);
      }
    }

    return g;
  }

  // --- 6. Top Sealing Cover Plate with Explosion-Proof Vent Score (cap) ---

  function buildCap() {
    var g = new THREE.Group();
    var rIn = D.capRIn;
    var rOut = D.capROut;
    var y0 = D.capY0;
    var y1 = D.capY1;
    var yWell = y1 - 0.011;

    // Stepped precision-stamped lid profile with sunken annular burst-diaphragm well
    var capProf = [
      [rIn + 0.004, y0], [0.365, y0], [0.375, y0 + 0.005], [0.662, y0 + 0.005],
      [0.672, y0], [rOut - 0.007, y0], [rOut, y0 + 0.006], [rOut, y1 - 0.006],
      [rOut - 0.007, y1], [0.680, y1], [0.668, yWell], [0.372, yWell],
      [0.360, y1 + 0.002], [rIn + 0.005, y1 + 0.002], [rIn, y1 - 0.004],
      [rIn, y0 + 0.004], [rIn + 0.004, y0]
    ];
    addLathe(g, capProf, M.capMain, 80);

    // Outer circumferential pulsed laser-weld seam ring
    addTube(g, new RingWobbleCurve(rOut - 0.014, y1 + 0.0005, 0.0032, 48, 0, TAU, 0.0008), 220, 0.0036, 6, true, M.capBurnish);

    // 4 outer assembly fixture indexing dimples
    var idxGeo = new THREE.CylinderGeometry(0.013, 0.010, 0.004, 14);
    for (var d = 0; d < 4; d++) {
      var da = d * PI * 0.5 + PI * 0.25;
      addMesh(g, idxGeo, M.steelGroove, Math.cos(da) * 0.700, y1, Math.sin(da) * 0.700);
    }

    // --- Precision-Stamped Explosion-Proof Vent Score Grooves (C-ring + inner hinge + chevron notches) ---
    var aStart = 0.56;
    var aEnd = TAU - 0.56;

    // Primary C-shaped V-score groove (dark recessed core + coined bright flanking shoulders)
    var rScore1 = 0.528;
    addTube(g, new VentScoreCurve(rScore1, yWell + 0.001, aStart, aEnd, 1, 0.036), 140, 0.0068, 7, false, M.steelGroove);
    addTube(g, new VentScoreCurve(rScore1 - 0.011, yWell + 0.0022, aStart + 0.03, aEnd - 0.03, 0, 0), 120, 0.0034, 6, false, M.capBurnish);
    addTube(g, new VentScoreCurve(rScore1 + 0.011, yWell + 0.0022, aStart + 0.03, aEnd - 0.03, 0, 0), 120, 0.0034, 6, false, M.capBurnish);

    // Secondary inner stress-hinge arc score groove
    var rScore2 = 0.432;
    addTube(g, new VentScoreCurve(rScore2, yWell + 0.001, aStart + 0.16, aEnd - 0.16, 0, 0), 110, 0.0048, 6, false, M.steelGroove);
    addTube(g, new VentScoreCurve(rScore2 - 0.008, yWell + 0.002, aStart + 0.18, aEnd - 0.18, 0, 0), 100, 0.0024, 6, false, M.capBurnish);

    // Underside matching score relief groove visible from beneath
    addTube(g, new VentScoreCurve(rScore1, y0 + 0.0045, aStart, aEnd, 0, 0), 110, 0.0048, 6, false, M.steelGroove);

    // 6 radial / chevron tear-initiation score notches branching off the primary C-groove
    var notchAngles = [1.05, 1.88, 2.72, 3.56, 4.40, 5.23];
    var notchBarGeo = new THREE.BoxGeometry(0.088, 0.005, 0.009);
    var notchEdgeGeo = new THREE.BoxGeometry(0.088, 0.004, 0.004);
    for (var n = 0; n < notchAngles.length; n++) {
      var na = notchAngles[n];
      var ng = new THREE.Group();
      ng.rotation.y = na;
      addMesh(ng, notchBarGeo, M.steelGroove, rScore1 + 0.052, yWell + 0.0015, 0);
      addMesh(ng, notchEdgeGeo, M.capBurnish, rScore1 + 0.052, yWell + 0.0025, 0.007);
      addMesh(ng, notchEdgeGeo, M.capBurnish, rScore1 + 0.052, yWell + 0.0025, -0.007);
      g.add(ng);
    }

    // 2 stress-relief tear-stop circular eyelets at the ends of the C-score
    var eyeGeo = new THREE.TorusGeometry(0.016, 0.004, 8, 20);
    eyeGeo.rotateX(PI * 0.5);
    addMesh(g, eyeGeo, M.capBurnish, Math.cos(aStart) * (rScore1 - 0.036), yWell + 0.002, Math.sin(aStart) * (rScore1 - 0.036));
    addMesh(g, eyeGeo, M.capBurnish, Math.cos(aEnd) * (rScore1 - 0.036), yWell + 0.002, Math.sin(aEnd) * (rScore1 - 0.036));

    // --- Electrolyte Injection Port & Laser-Sealed Nail Plug (in un-scored hinge sector at theta = 0) ---
    var portG = new THREE.Group();
    portG.position.set(0.525, 0, 0);
    addLathe(portG, [
      [0.052, yWell], [0.082, yWell], [0.082, yWell + 0.008],
      [0.075, yWell + 0.011], [0.058, yWell + 0.011], [0.052, yWell + 0.006], [0.052, yWell]
    ], M.capMain, 32);
    // Sealed stainless filling pin head
    addLathe(portG, [
      [0.000, yWell + 0.001], [0.048, yWell + 0.001], [0.054, yWell + 0.006],
      [0.054, yWell + 0.010], [0.044, yWell + 0.013], [0.016, yWell + 0.013],
      [0.010, yWell + 0.010], [0.000, yWell + 0.010]
    ], M.steelBright, 32);
    // Miniature circular laser-weld seal bead around injection nail
    addTube(portG, new RingWobbleCurve(0.055, yWell + 0.0105, 0.002, 16, 0, TAU, 0.0005), 64, 0.0025, 6, true, M.weldPos);
    g.add(portG);

    // Raised inner gasket-seat burnished collar ring
    addTorus(g, 0.308, 0.004, y1 + 0.002, M.capBurnish, 8, 56);

    return g;
  }

  // --- 7. Terminal Insulating Sealing Gasket (gasket) ---

  function buildGasket() {
    var g = new THREE.Group();
    var rIn = D.gaskRIn;
    var rSlv = D.gaskSleeveROut;

    // Closed CCW lathe profile: lower compression washer -> central bore sleeve -> upper flanged seal
    var gaskProf = [
      [rIn + 0.004, D.gaskLowY0], [D.gaskLowROut - 0.006, D.gaskLowY0],
      [D.gaskLowROut, D.gaskLowY0 + 0.005], [D.gaskLowROut, D.gaskLowY1 - 0.003],
      [D.gaskLowROut - 0.005, D.gaskLowY1], [rSlv + 0.003, D.gaskLowY1],
      [rSlv, D.gaskLowY1 + 0.003], [rSlv, D.gaskUpY0 - 0.003],
      [rSlv + 0.003, D.gaskUpY0], [D.gaskUpROut - 0.006, D.gaskUpY0],
      [D.gaskUpROut, D.gaskUpY0 + 0.005], [D.gaskUpROut, D.gaskUpY1 - 0.007],
      [D.gaskUpROut - 0.007, D.gaskUpY1], [0.292, D.gaskUpY1],
      [0.288, D.gaskUpY1 - 0.005], [rIn + 0.005, D.gaskUpY1 - 0.005],
      [rIn, D.gaskUpY1 - 0.009], [rIn, D.gaskLowY0 + 0.004], [rIn + 0.004, D.gaskLowY0]
    ];
    addLathe(g, gaskProf, M.gaskMain, 64);

    // Twin molded elastomeric O-ring compression sealing beads on upper and lower faces
    addTorus(g, 0.305, 0.0038, D.gaskUpY1 + 0.001, M.gaskBead, 8, 56);
    addTorus(g, 0.328, 0.0036, D.gaskUpY1 + 0.001, M.gaskBead, 8, 56);
    addTorus(g, 0.280, 0.0035, D.gaskLowY1 - 0.001, M.gaskBead, 8, 56);
    addTorus(g, 0.305, 0.0035, D.gaskLowY0 + 0.001, M.gaskBead, 8, 56);

    // 12 radial anti-rotation / compression-indicator ribs around upper perimeter rim
    var ribGeo = new THREE.BoxGeometry(0.036, 0.008, 0.010);
    for (var i = 0; i < 12; i++) {
      var a = (i / 12) * TAU;
      var rm = new THREE.Mesh(ribGeo, M.gaskBead);
      rm.position.set(Math.cos(a) * 0.322, D.gaskUpY1 - 0.003, Math.sin(a) * 0.322);
      rm.rotation.y = -a;
      g.add(rm);
    }

    // 6 internal bore-grip micro-splines inside the insulating sleeve
    var splGeo = new THREE.BoxGeometry(0.004, D.gaskUpY0 - D.gaskLowY1 + 0.02, 0.009);
    for (var s = 0; s < 6; s++) {
      var sa = (s / 6) * TAU;
      var sm = new THREE.Mesh(splGeo, M.gaskBead);
      sm.position.set(Math.cos(sa) * (rIn + 0.002), (D.gaskUpY0 + D.gaskLowY1) * 0.5, Math.sin(sa) * (rIn + 0.002));
      sm.rotation.y = -sa;
      g.add(sm);
    }

    return g;
  }

  // --- 8. Riveted Positive Terminal Post (terminal) ---

  function buildTerminal() {
    var g = new THREE.Group();
    var rShk = D.termShankR;
    var rCol = D.termCollarR;
    var rPad = D.termPadR;

    // Main turned / cold-headed positive terminal stud with recessed top weld groove & lower peen
    var termProf = [
      [0.000, D.termLowY0 + 0.012], [0.058, D.termLowY0 + 0.012], [0.072, D.termLowY0],
      [D.termLowR - 0.012, D.termLowY0], [D.termLowR, D.termLowY0 + 0.006],
      [D.termLowR, D.termLowY1 - 0.003], [rShk + 0.008, D.termLowY1],
      [rShk, D.termLowY1 + 0.005],
      // Central shank with 2 hermetic labyrinth grip grooves
      [rShk, 1.300], [rShk - 0.008, 1.304], [rShk - 0.008, 1.312], [rShk, 1.316],
      [rShk, 1.334], [rShk - 0.008, 1.338], [rShk - 0.008, 1.346], [rShk, 1.350],
      [rShk, D.termHeadY0 - 0.003],
      // Upper flanged anti-rotation collar
      [rCol - 0.008, D.termHeadY0], [rCol, D.termHeadY0 + 0.006],
      [rCol, 1.394], [rCol - 0.007, 1.400], [rPad + 0.006, 1.400],
      // Raised busbar laser-weld contact plateau with bevel & top alignment groove
      [rPad, 1.406], [rPad, D.termHeadY1 - 0.012], [rPad - 0.014, D.termHeadY1],
      [0.165, D.termHeadY1], [0.158, D.termHeadY1 - 0.006], [0.146, D.termHeadY1 - 0.006],
      [0.139, D.termHeadY1], [0.052, D.termHeadY1], [0.044, D.termHeadY1 - 0.009],
      [0.000, D.termHeadY1 - 0.009]
    ];
    addLathe(g, termProf, M.termAl, 64);

    // Polished clad busbar-weld plateau inlay ring
    addLathe(g, [
      [0.056, D.termHeadY1 - 0.001], [0.136, D.termHeadY1 - 0.001],
      [0.136, D.termHeadY1 + 0.0012], [0.056, D.termHeadY1 + 0.0012],
      [0.056, D.termHeadY1 - 0.001]
    ], M.termPad, 48);
    addTorus(g, 0.152, 0.003, D.termHeadY1 - 0.004, M.termShank, 8, 48);

    // 24 machined anti-rotation knurling teeth around upper collar perimeter
    var knurlGeo = new THREE.BoxGeometry(0.007, 0.022, 0.011);
    for (var k = 0; k < 24; k++) {
      var ka = (k / 24) * TAU;
      var km = new THREE.Mesh(knurlGeo, M.termShank);
      km.position.set(Math.cos(ka) * (rCol - 0.001), 1.384, Math.sin(ka) * (rCol - 0.001));
      km.rotation.y = -ka;
      g.add(km);
    }

    // 4 radial busbar-welding fixture indexing notches on upper collar shoulder
    var idxSlotGeo = new THREE.BoxGeometry(0.036, 0.006, 0.014);
    for (var q = 0; q < 4; q++) {
      var qa = (q / 4) * TAU;
      var qm = new THREE.Mesh(idxSlotGeo, M.steelGroove);
      qm.position.set(Math.cos(qa) * 0.252, 1.399, Math.sin(qa) * 0.252);
      qm.rotation.y = -qa;
      g.add(qm);
    }

    // 12 radial cold-formed spin-rivet crimp lobes on lower peened upset flange
    var lobeGeo = new THREE.BoxGeometry(0.072, 0.008, 0.016);
    for (var c = 0; c < 12; c++) {
      var ca = (c / 12) * TAU;
      var cm = new THREE.Mesh(lobeGeo, M.termShank);
      cm.position.set(Math.cos(ca) * 0.158, D.termLowY0 + 0.005, Math.sin(ca) * 0.158);
      cm.rotation.y = -ca;
      g.add(cm);
    }

    return g;
  }

  // --- 9. Center Hole & Hollow Center Mandrel Core Tube (pin) ---

  function buildPin() {
    var g = new THREE.Group();
    var rIn = D.pinRIn;
    var rOut = D.pinROut;
    var rCol = D.pinCollarR;
    var hh = D.pinHalfH;

    // Main hollow stainless center core tube with flared chamfered end-hole guide bushings
    var pinProf = [
      [rIn + 0.008, -hh], [rCol - 0.008, -hh], [rCol, -hh + 0.008],
      [rCol, -hh + 0.044], [rOut + 0.004, -hh + 0.052], [rOut, -hh + 0.060],
      [rOut, hh - 0.060], [rOut + 0.004, hh - 0.052], [rCol, hh - 0.044],
      [rCol, hh - 0.008], [rCol - 0.008, hh], [rIn + 0.008, hh],
      [rIn, hh - 0.010], [rIn, -hh + 0.010], [rIn + 0.008, -hh]
    ];
    addLathe(g, pinProf, M.pinSteel, 48);

    // Bright hardened guide bushing bevel collars + 4 internal mandrel-drive keyways at both ends
    var keyGeo = new THREE.BoxGeometry(0.008, 0.052, 0.014);
    for (var e = -1; e <= 1; e += 2) {
      addTorus(g, (rIn + rCol) * 0.5, 0.008, e * (hh - 0.006), M.pinCollar, 8, 40);
      addTorus(g, rCol - 0.001, 0.0045, e * (hh - 0.026), M.pinCollar, 8, 40);
      for (var kw = 0; kw < 4; kw++) {
        var kwa = (kw / 4) * TAU;
        var km = new THREE.Mesh(keyGeo, M.pinSlot);
        km.position.set(Math.cos(kwa) * (rIn + 0.004), e * (hh - 0.032), Math.sin(kwa) * (rIn + 0.004));
        km.rotation.y = -kwa;
        g.add(km);
      }
    }

    // 6 longitudinal axial stiffening flutes along the mandrel tube
    var fluteGeo = new THREE.BoxGeometry(0.010, hh * 2 - 0.140, 0.012);
    for (var f = 0; f < 6; f++) {
      var fa = (f / 6) * TAU;
      var fm = new THREE.Mesh(fluteGeo, M.pinCollar);
      fm.position.set(Math.cos(fa) * (rOut + 0.002), 0, Math.sin(fa) * (rOut + 0.002));
      fm.rotation.y = -fa;
      g.add(fm);
    }

    // Staggered axial gas-vent & electrolyte-circulation port rings (11 axial levels x 6 slots)
    var slotGeo = new THREE.BoxGeometry(0.008, 0.068, 0.024);
    var bezelGeo = new THREE.BoxGeometry(0.006, 0.080, 0.032);
    for (var lv = -5; lv <= 5; lv++) {
      var ly = lv * 0.175;
      var ph = (lv % 2 === 0 ? 0.5 : 0) * (TAU / 6);
      for (var p = 0; p < 6; p++) {
        var pa = ph + (p / 6) * TAU + TAU / 12;
        var pg = new THREE.Group();
        pg.rotation.y = pa;
        addMesh(pg, bezelGeo, M.pinCollar, rOut + 0.0005, ly, 0);
        addMesh(pg, slotGeo, M.pinSlot, rOut + 0.0025, ly, 0);
        g.add(pg);
      }
    }

    // Twin counter-wound helical reinforcement micro-ribs wrapping the core tube
    addTube(g, new HelixCurve(rOut + 0.0025, -hh + 0.09, hh - 0.09, 3.0, 0, 0, 0), 120, 0.0032, 6, false, M.pinCollar);
    addTube(g, new HelixCurve(rOut + 0.0025, -hh + 0.09, hh - 0.09, -3.0, PI, 0, 0), 120, 0.0032, 6, false, M.pinCollar);

    return g;
  }

  // --- 10. Electrolyte Schematic Envelope (lyte) ---

  function buildLyte() {
    var g = new THREE.Group();
    var rIn = D.lyteRIn;
    var rOut = D.lyteROut;
    var yB = D.lyteYBot;
    var yT = D.lyteYTop;

    // 1. Translucent annular wetting film with smooth capillary surface undulation & concave menisci
    var envProf = [];
    // Bottom concave capillary meniscus lip (outer wall dips lower than inner edge)
    envProf.push([rIn + 0.004, yB - 0.004]);
    envProf.push([rIn + 0.011, yB - 0.012]);
    envProf.push([rOut - 0.004, yB - 0.024]);
    envProf.push([rOut, yB - 0.020]);

    // Outer undulating fluid wall (subtle harmonic wave shimmer)
    var wallSteps = 28;
    for (var i = 0; i <= wallSteps; i++) {
      var u = i / wallSteps;
      var yy = yB + (yT - yB) * u;
      var wave = Math.sin(u * 5 * TAU) * 0.0022;
      envProf.push([rOut + wave, yy]);
    }

    // Top concave capillary meniscus collar (outer wall climbs higher by surface tension)
    envProf.push([rOut, yT + 0.022]);
    envProf.push([rOut - 0.004, yT + 0.026]);
    envProf.push([rIn + 0.011, yT + 0.012]);
    envProf.push([rIn + 0.004, yT + 0.004]);
    envProf.push([rIn, yT]);

    // Inner wetting wall descending cleanly back to bottom
    for (var j = wallSteps; j >= 0; j--) {
      var v = j / wallSteps;
      var y2 = yB + (yT - yB) * v;
      var w2 = Math.cos(v * 5 * TAU) * 0.0014;
      envProf.push([rIn + w2, y2]);
    }
    envProf.push([rIn + 0.004, yB - 0.004]);
    addLathe(g, envProf, M.lyteShell, 72);

    // 2. Gleaming upper & lower capillary meniscus highlight rings
    addTorus(g, rOut - 0.004, 0.0055, yT + 0.022, M.lyteMeniscus, 10, 64);
    addTorus(g, rIn + 0.008, 0.0042, yT + 0.008, M.lyteMeniscus, 10, 64);
    addTorus(g, rOut - 0.004, 0.0055, yB - 0.020, M.lyteMeniscus, 10, 64);
    addTorus(g, rIn + 0.008, 0.0042, yB - 0.008, M.lyteMeniscus, 10, 64);

    // 3. Five subtle annular ionic-diffusion wave ripple rings along the fluid column
    var rippleYs = [-0.82, -0.41, 0.0, 0.41, 0.82];
    for (var rp = 0; rp < rippleYs.length; rp++) {
      addTorus(g, (rIn + rOut) * 0.5, 0.0052, rippleYs[rp], M.lyteMeniscus, 8, 64);
    }

    // 4. Six helical capillary wicking / ion-transport fluid streams inside the annular gap
    var rMid = (rIn + rOut) * 0.5;
    for (var h = 0; h < 6; h++) {
      var phase = (h / 6) * TAU;
      var hCurve = new HelixCurve(rMid, yB + 0.02, yT - 0.02, h % 2 === 0 ? 1.15 : -1.15, phase, 0.003, 4);
      addTube(g, hCurve, 84, 0.0055, 6, false, M.lyteVein);
    }

    // 5. Suspended glossy electrolyte micro-droplets & rising meniscus beads
    var dropGeoS = new THREE.SphereGeometry(0.011, 10, 8);
    var dropGeoM = new THREE.SphereGeometry(0.016, 10, 8);
    for (var dr = 0; dr < 24; dr++) {
      var da = (dr / 24) * TAU;
      var topDrop = dr % 2 === 0;
      var dy = topDrop
        ? (yT + 0.022 + (dr % 4) * 0.0035)
        : (yB - 0.020 - (dr % 4) * 0.0035);
      var dm = new THREE.Mesh(dr % 3 === 0 ? dropGeoM : dropGeoS, M.lyteDrop);
      dm.position.set(Math.cos(da) * rMid, dy, Math.sin(da) * rMid);
      dm.scale.set(0.72, 1.25, 0.72);
      g.add(dm);
    }
    for (var b = 0; b < 18; b++) {
      var ba = (b / 18) * TAU + 0.18;
      var by = -0.92 + (b / 17) * 1.84;
      var bm = new THREE.Mesh(b % 2 === 0 ? dropGeoS : dropGeoM, M.lyteDrop);
      bm.position.set(Math.cos(ba) * rMid, by, Math.sin(ba) * rMid);
      bm.scale.set(0.65, 1.35, 0.65);
      g.add(bm);
    }

    return g;
  }

  // --- Assemble All 10 Component Categories (13 Part Instances) ---

  var parts = [];

  parts.push({ id: 'can', obj: buildCan(), ex: [-1.92, -0.08, 0] });
  parts.push({ id: 'jellyroll', obj: buildJellyroll(), ex: [0, 0, 0] });
  parts.push({ id: 'pin', obj: buildPin(), ex: [0, 0, 1.30] });
  parts.push({ id: 'lyte', obj: buildLyte(), ex: [1.90, -0.08, 0] });

  parts.push({ id: 'tabless', obj: buildTabless(true), ex: [0, 0.28, 0] });
  parts.push({ id: 'tabless', obj: buildTabless(false), ex: [0, -0.28, 0] });

  parts.push({ id: 'ccplate', obj: buildCCPlate(true), ex: [0, 0.58, 0] });
  parts.push({ id: 'ccplate', obj: buildCCPlate(false), ex: [0, -0.60, 0] });

  parts.push({ id: 'insul', obj: buildInsul(true), ex: [0, 0.90, 0] });
  parts.push({ id: 'insul', obj: buildInsul(false), ex: [0, -0.92, 0] });

  parts.push({ id: 'cap', obj: buildCap(), ex: [0, 1.24, 0] });
  parts.push({ id: 'gasket', obj: buildGasket(), ex: [0, 1.56, 0] });
  parts.push({ id: 'terminal', obj: buildTerminal(), ex: [0, 1.92, 0] });

  return parts;
};
