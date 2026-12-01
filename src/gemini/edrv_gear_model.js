window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.edrv_gear = function (THREE) {
  var parts = [];
  var PI = Math.PI, TAU = PI * 2;
  var cos = Math.cos, sin = Math.sin, atan2 = Math.atan2, hypot = Math.hypot;

  // 3-axis parallel-shaft kinematics (3-4-5 right triangle: C12=0.84, C34=1.12, D13=1.40)
  var S1 = { x: -0.974, y: 0.072 };
  var S2 = { x: -0.302, y: 0.576 };
  var S3 = { x: 0.370, y: -0.320 };
  var S4 = { x: -1.120, y: -0.280 };

  var M1 = 0.024, Z1 = 19, Z2 = 51;
  var RP1 = M1 * Z1 * 0.5, RF1 = RP1 - 1.25 * M1, RA1 = RP1 + 0.95 * M1;
  var RP2 = M1 * Z2 * 0.5, RF2 = RP2 - 1.25 * M1, RA2 = RP2 + 0.95 * M1;

  var M2 = 0.028, Z3 = 18, Z4 = 62;
  var RP3 = M2 * Z3 * 0.5, RF3 = RP3 - 1.25 * M2, RA3 = RP3 + 0.95 * M2;
  var RP4 = M2 * Z4 * 0.5, RF4 = RP4 - 1.25 * M2, RA4 = RP4 + 0.95 * M2;

  var Z_S1 = -0.22, W1 = 0.24, Z_S2 = 0.18, W2 = 0.30;
  var BETA1 = 18 * PI / 180, BETA2 = 16 * PI / 180;
  var A12 = atan2(S2.y - S1.y, S2.x - S1.x);
  var A23 = atan2(S3.y - S2.y, S3.x - S2.x);

  function stdMat(col, met, rough, dbl) {
    var o = { color: col, metalness: met, roughness: rough };
    if (dbl) o.side = THREE.DoubleSide;
    return new THREE.MeshStandardMaterial(o);
  }
  var matCase = stdMat(0xb6bfc9, 0.62, 0.44);
  var matCaseMach = stdMat(0xd6dde5, 0.78, 0.24);
  var matShaft = stdMat(0xc3ccd6, 0.86, 0.21);
  var matGearWeb = stdMat(0x69727e, 0.76, 0.35);
  var matGearTeeth = stdMat(0xcbd4de, 0.87, 0.19);
  var matDiffCage = stdMat(0x4d545e, 0.62, 0.50);
  var matBevel = stdMat(0x9da7b4, 0.83, 0.25);
  var matRace = stdMat(0xdce3eb, 0.90, 0.15);
  var matBrass = stdMat(0xc49a48, 0.82, 0.28);
  var matPark = stdMat(0x5a626d, 0.78, 0.32);
  var matSpring = stdMat(0x3a4d64, 0.84, 0.26);
  var matRubber = stdMat(0x282c31, 0.08, 0.74);
  var matViton = stdMat(0x7c392d, 0.08, 0.60);
  var matOilGuide = stdMat(0xc69b50, 0.08, 0.44);
  var matBaffle = stdMat(0x464e58, 0.48, 0.44);
  var matBreather = stdMat(0x32373e, 0.12, 0.56);
  var matBolt = stdMat(0x88929e, 0.84, 0.27);
  var matBoltDark = stdMat(0x3d444e, 0.78, 0.34);
  var matCopper = stdMat(0xb96e3c, 0.82, 0.28);

  class HelixCurve extends THREE.Curve {
    constructor(r, len, turns, a0) {
      super();
      this.r = r; this.len = len; this.turns = turns; this.a0 = a0 || 0;
    }
    getPoint(t, target) {
      var a = this.a0 + t * TAU * this.turns;
      return (target || new THREE.Vector3()).set(cos(a) * this.r, sin(a) * this.r, (t - 0.5) * this.len);
    }
  }

  class ArcChannelCurve extends THREE.Curve {
    constructor(cx, cy, r, a0, a1, z0, z1) {
      super();
      this.cx = cx; this.cy = cy; this.r = r; this.a0 = a0; this.a1 = a1; this.z0 = z0; this.z1 = z1;
    }
    getPoint(t, target) {
      var a = this.a0 + (this.a1 - this.a0) * t;
      return (target || new THREE.Vector3()).set(this.cx + cos(a) * this.r, this.cy + sin(a) * this.r, this.z0 + (this.z1 - this.z0) * t);
    }
  }

  function addM(parent, geo, mat, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(geo, mat);
    if (x || y || z) m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    parent.add(m);
    return m;
  }

  function addCylZ(parent, rT, rB, h, seg, mat, x, y, z) {
    var g = new THREE.CylinderGeometry(rT, rB, h, seg);
    g.rotateX(PI * 0.5);
    return addM(parent, g, mat, x, y, z);
  }

  function addCylY(parent, rT, rB, h, seg, mat, x, y, z) {
    return addM(parent, new THREE.CylinderGeometry(rT, rB, h, seg), mat, x, y, z);
  }

  function addBox(parent, w, h, d, mat, x, y, z, rx, ry, rz) {
    return addM(parent, new THREE.BoxGeometry(w, h, d), mat, x, y, z, rx, ry, rz);
  }

  function addTorus(parent, r, tr, rs, ts, mat, x, y, z, rx, ry, rz, arc) {
    return addM(parent, new THREE.TorusGeometry(r, tr, rs, ts, arc === undefined ? TAU : arc), mat, x, y, z, rx, ry, rz);
  }

  function addTubePts(parent, pts, segs, r, rSegs, mat) {
    var vs = pts.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); });
    return addM(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(vs), segs, r, rSegs, false), mat);
  }

  function latheGeo(pairs, seg, rotZ) {
    var pts = [];
    for (var i = 0; i < pairs.length; i++) pts.push(new THREE.Vector2(Math.max(0.001, pairs[i][0]), pairs[i][1]));
    var g = new THREE.LatheGeometry(pts, seg || 16);
    if (rotZ) g.rotateX(PI * 0.5);
    return g;
  }

  function addLatheZ(parent, pairs, seg, mat, x, y, z, flipX) {
    return addM(parent, latheGeo(pairs, seg, true), mat, x, y, z, flipX ? PI : 0, 0, 0);
  }

  function pushQuad(arr, a, b, c, d) {
    arr.push(
      a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2],
      a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2]
    );
  }

  function finalizeGeo(arr) {
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    g.computeVertexNormals();
    return g;
  }

  // Procedural helical gear teeth ring (involute-approximated profile + end chamfers)
  function buildHelicalRingGeo(zCount, rRoot, rPitch, rTip, rInner, width, twistTotal) {
    var verts = [], dp = TAU / zCount;
    var ch = Math.min(0.014, width * 0.08), drCh = Math.min(0.008, (rTip - rPitch) * 0.38);
    var zRings = [-width * 0.5, -width * 0.5 + ch, 0, width * 0.5 - ch, width * 0.5];
    var tipMod = [-drCh, 0, 0, 0, -drCh];
    var profOffsets = [[-0.34, 0], [-0.23, 1], [-0.13, 2], [0.13, 2], [0.23, 1], [0.34, 0]];
    var nProf = zCount * 6, rings = [];

    for (var rz = 0; rz < zRings.length; rz++) {
      var zv = zRings[rz], tw = (zv / width) * twistTotal, rT = rTip + tipMod[rz], ring = [];
      for (var i = 0; i < zCount; i++) {
        var aBase = i * dp + tw;
        for (var k = 0; k < 6; k++) {
          var a = aBase + profOffsets[k][0] * dp, kind = profOffsets[k][1];
          var rad = kind === 0 ? rRoot : (kind === 1 ? rPitch : rT);
          ring.push([cos(a) * rad, sin(a) * rad, zv]);
        }
      }
      rings.push(ring);
    }

    for (var b = 0; b < zRings.length - 1; b++) {
      var r0 = rings[b], r1 = rings[b + 1];
      for (var p = 0; p < nProf; p++) {
        var pn = (p + 1) % nProf;
        pushQuad(verts, r0[p], r0[pn], r1[pn], r1[p]);
      }
    }

    var frontOut = rings[rings.length - 1], backOut = rings[0];
    var twF = 0.5 * twistTotal, twB = -0.5 * twistTotal, frontIn = [], backIn = [];
    for (var i2 = 0; i2 < zCount; i2++) {
      for (var k2 = 0; k2 < 6; k2++) {
        var af = (i2 + profOffsets[k2][0]) * dp + twF;
        var ab = (i2 + profOffsets[k2][0]) * dp + twB;
        frontIn.push([cos(af) * rInner, sin(af) * rInner, width * 0.5]);
        backIn.push([cos(ab) * rInner, sin(ab) * rInner, -width * 0.5]);
      }
    }
    for (var q = 0; q < nProf; q++) {
      var qn = (q + 1) % nProf;
      pushQuad(verts, frontIn[q], frontOut[q], frontOut[qn], frontIn[qn]);
      pushQuad(verts, backIn[q], backIn[qn], backOut[qn], backOut[q]);
    }

    var segIn = Math.max(16, Math.min(32, zCount));
    for (var s = 0; s < segIn; s++) {
      var a0 = (s / segIn) * TAU, a1 = ((s + 1) / segIn) * TAU;
      pushQuad(
        verts,
        [cos(a0) * rInner, sin(a0) * rInner, -width * 0.5],
        [cos(a0) * rInner, sin(a0) * rInner, width * 0.5],
        [cos(a1) * rInner, sin(a1) * rInner, width * 0.5],
        [cos(a1) * rInner, sin(a1) * rInner, -width * 0.5]
      );
    }
    return finalizeGeo(verts);
  }

  // Procedural conical bevel gear for differential
  function buildBevelGearGeo(zCount, delta, rConeIn, rConeOut, rHub, zBack) {
    var verts = [], dp = TAU / zCount, sinD = sin(delta), cosD = cos(delta);
    var profOff = [[-0.35, -1], [-0.22, 0], [-0.12, 1], [0.12, 1], [0.22, 0], [0.35, -1]];
    var nProf = zCount * 6;

    function coneRing(R) {
      var m = (2 * R * sinD) / zCount, ha = 0.84 * m, hf = 1.12 * m;
      var rP = R * sinD, zP = R * cosD, ring = [];
      for (var i = 0; i < zCount; i++) {
        for (var k = 0; k < 6; k++) {
          var a = (i + profOff[k][0]) * dp;
          var h = profOff[k][1] > 0 ? ha : (profOff[k][1] < 0 ? -hf : 0);
          var rad = rP + h * cosD, zv = zP - h * sinD;
          ring.push([cos(a) * rad, sin(a) * rad, zv]);
        }
      }
      return ring;
    }

    var inRing = coneRing(rConeIn), outRing = coneRing(rConeOut);
    var rBackOut = rConeOut * sinD - 1.12 * ((2 * rConeOut * sinD) / zCount) * cosD;
    var zHubIn = rConeIn * cosD + 1.12 * ((2 * rConeIn * sinD) / zCount) * sinD;
    var backRing = [], hubInRing = [], hubBackRing = [];
    for (var i = 0; i < zCount; i++) {
      for (var k = 0; k < 6; k++) {
        var a = (i + profOff[k][0]) * dp, ca = cos(a), sa = sin(a);
        backRing.push([ca * rBackOut, sa * rBackOut, zBack]);
        hubInRing.push([ca * rHub, sa * rHub, zHubIn]);
        hubBackRing.push([ca * rHub, sa * rHub, zBack]);
      }
    }

    for (var p = 0; p < nProf; p++) {
      var pn = (p + 1) % nProf;
      pushQuad(verts, inRing[p], inRing[pn], outRing[pn], outRing[p]);
      pushQuad(verts, backRing[p], outRing[p], outRing[pn], backRing[pn]);
      pushQuad(verts, hubInRing[p], hubInRing[pn], inRing[pn], inRing[p]);
      pushQuad(verts, hubBackRing[p], backRing[p], backRing[pn], hubBackRing[pn]);
    }
    return finalizeGeo(verts);
  }

  // External splined shaft builder
  function buildSplineShaftGeo(rRoot, rTip, len, count) {
    var verts = [], dp = TAU / count, ch = Math.min(0.012, len * 0.1);
    var zs = [-len * 0.5, -len * 0.5 + ch, len * 0.5 - ch, len * 0.5];
    var rTips = [rRoot + (rTip - rRoot) * 0.35, rTip, rTip, rRoot + (rTip - rRoot) * 0.35];
    var off = [[-0.28, 0], [-0.18, 1], [0.18, 1], [0.28, 0]];
    var nP = count * 4, rings = [];
    for (var rz = 0; rz < 4; rz++) {
      var ring = [];
      for (var i = 0; i < count; i++) {
        for (var k = 0; k < 4; k++) {
          var a = (i + off[k][0]) * dp, r = off[k][1] ? rTips[rz] : rRoot;
          ring.push([cos(a) * r, sin(a) * r, zs[rz]]);
        }
      }
      rings.push(ring);
    }
    for (var b = 0; b < 3; b++) {
      for (var p = 0; p < nP; p++) {
        var pn = (p + 1) % nP;
        pushQuad(verts, rings[b][p], rings[b][pn], rings[b + 1][pn], rings[b + 1][p]);
      }
    }
    var rInCap = rRoot * 0.55;
    for (var q = 0; q < nP; q++) {
      var qn = (q + 1) % nP;
      var a0 = atan2(rings[0][q][1], rings[0][q][0]);
      var a1 = atan2(rings[0][qn][1], rings[0][qn][0]);
      pushQuad(verts, [cos(a0) * rInCap, sin(a0) * rInCap, len * 0.5], rings[3][q], rings[3][qn], [cos(a1) * rInCap, sin(a1) * rInCap, len * 0.5]);
      pushQuad(verts, [cos(a0) * rInCap, sin(a0) * rInCap, -len * 0.5], [cos(a1) * rInCap, sin(a1) * rInCap, -len * 0.5], rings[0][qn], rings[0][q]);
    }
    return finalizeGeo(verts);
  }

  // CCW external bitangent contour around convex circles
  function buildHullPoints(circles, arcSegs) {
    var n = circles.length, normAngles = [], pts = [];
    for (var i = 0; i < n; i++) {
      var c0 = circles[i], c1 = circles[(i + 1) % n];
      var dx = c1.x - c0.x, dy = c1.y - c0.y, d = hypot(dx, dy);
      normAngles.push(atan2(dy, dx) - Math.acos(Math.max(-0.999, Math.min(0.999, (c0.r - c1.r) / d))));
    }
    for (var j = 0; j < n; j++) {
      var c = circles[j], aStart = normAngles[(j + n - 1) % n], sweep = normAngles[j] - aStart;
      while (sweep <= 0) sweep += TAU;
      var steps = Math.max(3, Math.round((sweep / TAU) * (arcSegs || 36)));
      for (var s = 0; s <= steps; s++) {
        var a = aStart + (sweep * s) / steps;
        pts.push([c.x + cos(a) * c.r, c.y + sin(a) * c.r]);
      }
    }
    return pts;
  }

  function ptsToShape(pts) {
    var sh = new THREE.Shape();
    sh.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]);
    sh.closePath();
    return sh;
  }

  function ptsToHole(pts) {
    var p = new THREE.Path();
    p.moveTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    for (var i = pts.length - 2; i >= 0; i--) p.lineTo(pts[i][0], pts[i][1]);
    p.closePath();
    return p;
  }

  function circleHole(cx, cy, r, seg) {
    var p = new THREE.Path(), n = seg || 16;
    for (var i = 0; i <= n; i++) {
      var a = -(i / n) * TAU, x = cx + cos(a) * r, y = cy + sin(a) * r;
      if (i === 0) p.moveTo(x, y); else p.lineTo(x, y);
    }
    return p;
  }

  function samplePerimeter(pts, count) {
    var cum = [0], total = 0, out = [];
    for (var i = 0; i < pts.length; i++) {
      var p0 = pts[i], p1 = pts[(i + 1) % pts.length];
      total += hypot(p1[0] - p0[0], p1[1] - p0[1]);
      cum.push(total);
    }
    for (var k = 0; k < count; k++) {
      var target = (k / count) * total, idx = 0;
      while (idx < pts.length - 1 && cum[idx + 1] < target) idx++;
      var t = (target - cum[idx]) / (cum[idx + 1] - cum[idx] || 1);
      var a = pts[idx], b = pts[(idx + 1) % pts.length];
      var dx = b[0] - a[0], dy = b[1] - a[1], dl = hypot(dx, dy) || 1;
      out.push({ x: a[0] + dx * t, y: a[1] + dy * t, nx: dy / dl, ny: -dx / dl });
    }
    return out;
  }

  function buildCurvedWall(cx, cy, rIn, rOut, a0, a1, z0, z1, segs, mat) {
    var sh = new THREE.Shape();
    for (var i = 0; i <= segs; i++) {
      var a = a0 + (a1 - a0) * (i / segs), x = cx + cos(a) * rOut, y = cy + sin(a) * rOut;
      if (i === 0) sh.moveTo(x, y); else sh.lineTo(x, y);
    }
    for (var j = segs; j >= 0; j--) {
      var a2 = a0 + (a1 - a0) * (j / segs);
      sh.lineTo(cx + cos(a2) * rIn, cy + sin(a2) * rIn);
    }
    sh.closePath();
    var g = new THREE.ExtrudeGeometry(sh, { depth: z1 - z0, bevelEnabled: false });
    g.translate(0, 0, z0);
    return new THREE.Mesh(g, mat);
  }

  function addHexBolt(parent, x, y, zHead, dirZ, rShank, headH, shankL, matB, matW) {
    var g = new THREE.Group();
    g.position.set(x, y, zHead);
    addCylZ(g, rShank * 1.95, rShank * 1.95, headH * 0.28, 12, matW || matB, 0, 0, dirZ * headH * 0.14);
    addCylZ(g, rShank * 1.55, rShank * 1.55, headH * 0.78, 6, matB, 0, 0, dirZ * headH * 0.65);
    addCylZ(g, rShank * 0.95, rShank * 1.25, headH * 0.12, 6, matB, 0, 0, dirZ * headH * 1.06);
    if (shankL > 0) addCylZ(g, rShank, rShank, shankL, 8, matB, 0, 0, -dirZ * shankL * 0.5);
    parent.add(g);
    return g;
  }

  function addCirclip(parent, z, rIn, rOut, thick, mat) {
    var g = new THREE.Group();
    g.position.z = z;
    var rMid = (rIn + rOut) * 0.5, rTube = (rOut - rIn) * 0.5;
    addTorus(g, rMid, Math.min(rTube, thick * 0.55), 6, 16, mat, 0, 0, 0, 0, 0, PI * 0.12, TAU * 0.88);
    var earA = [0.06, TAU - 0.06];
    for (var i = 0; i < 2; i++) {
      var a = earA[i];
      addCylZ(g, rTube * 1.3, rTube * 1.3, thick, 8, mat, cos(a) * (rMid + rTube * 0.5), sin(a) * (rMid + rTube * 0.5), 0);
    }
    parent.add(g);
  }

  function addRib(parent, x1, y1, x2, y2, zBase, height, thick, side, mat) {
    var dx = x2 - x1, dy = y2 - y1, len = hypot(dx, dy);
    if (len < 0.02) return;
    addBox(parent, len, thick, height, mat, (x1 + x2) * 0.5, (y1 + y2) * 0.5, zBase + side * height * 0.5, 0, 0, atan2(dy, dx));
  }

  function addRadialRibs(parent, cx, cy, r0, r1, n, a0, zBase, h, th, side, mat) {
    for (var i = 0; i < n; i++) {
      var a = (i / n) * TAU + a0, ca = cos(a), sa = sin(a);
      addRib(parent, cx + ca * r0, cy + sa * r0, cx + ca * r1, cy + sa * r1, zBase, h, th, side, mat);
    }
  }

  function addExtrudeSide(parent, shape, zNear, zFar, side, mat) {
    var geo = new THREE.ExtrudeGeometry(shape, { depth: zFar - zNear, bevelEnabled: false, curveSegments: 8 });
    return addM(parent, geo, mat, 0, 0, side > 0 ? zNear : -zFar);
  }

  function addInternalSplines(parent, rBore, z0, z1, count, mat) {
    var len = z1 - z0, zm = (z0 + z1) * 0.5;
    for (var i = 0; i < count; i++) {
      var a = (i / count) * TAU;
      addBox(parent, 0.015, 0.016, len, mat, cos(a) * (rBore - 0.006), sin(a) * (rBore - 0.006), zm, 0, 0, a);
    }
  }

  // 1. CASE: Two Die-Cast Aluminum Gearbox Housing Halves (Rear -Z & Front +Z)
  var cIn = [
    { x: S3.x, y: S3.y, r: 0.960 },
    { x: S2.x, y: S2.y, r: 0.700 },
    { x: S1.x, y: S1.y, r: 0.390 },
    { x: S4.x, y: S4.y, r: 0.340 }
  ];
  function offsetCircles(dr) { return cIn.map(function (c) { return { x: c.x, y: c.y, r: c.r + dr }; }); }
  var ptsIn = buildHullPoints(cIn, 36);
  var ptsOut = buildHullPoints(offsetCircles(0.075), 36);
  var ptsFlg = buildHullPoints(offsetCircles(0.165), 36);
  var ptsTrim = buildHullPoints(offsetCircles(0.045), 32);
  var perimBolts = samplePerimeter(buildHullPoints(offsetCircles(0.118), 40), 14);

  function buildCaseHalf(side) {
    var g = new THREE.Group(), flp = side < 0;

    var shFlg = ptsToShape(ptsFlg);
    shFlg.holes.push(ptsToHole(ptsIn));
    addExtrudeSide(g, shFlg, 0.000, 0.010, side, matCaseMach);
    addExtrudeSide(g, shFlg, 0.010, 0.075, side, matCase);

    var shWall = ptsToShape(ptsOut);
    shWall.holes.push(ptsToHole(ptsIn));
    addExtrudeSide(g, shWall, 0.075, 0.560, side, matCase);

    var shEnd = ptsToShape(ptsOut);
    shEnd.holes.push(circleHole(S3.x, S3.y, 0.305, 16));
    if (flp) shEnd.holes.push(circleHole(S1.x, S1.y, 0.215, 14));
    addExtrudeSide(g, shEnd, 0.560, 0.630, side, matCase);

    var shTrim = ptsToShape(ptsTrim);
    shTrim.holes.push(circleHole(S3.x, S3.y, 0.360, 16));
    if (flp) shTrim.holes.push(circleHole(S1.x, S1.y, 0.250, 14));
    addExtrudeSide(g, shTrim, 0.630, 0.650, side, matCase);

    // Internal machined bearing seats (S1, S2, S3) & output neck
    var s1N = flp ? 0.40 : 0.36, s1F = flp ? 0.56 : 0.52;
    addLatheZ(g, [[0.242, s1N], [0.305, s1N], [0.320, s1F], [0.320, 0.565], [0.205, 0.565], [0.205, s1F], [0.242, s1F], [0.242, s1N]], 16, matCaseMach, S1.x, S1.y, 0, flp);
    addLatheZ(g, [[0.267, 0.39], [0.335, 0.39], [0.355, 0.565], [0.220, 0.565], [0.220, 0.555], [0.267, 0.555], [0.267, 0.39]], 16, matCaseMach, S2.x, S2.y, 0, flp);
    addLatheZ(g, [[0.367, 0.38], [0.445, 0.38], [0.465, 0.56], [0.405, 0.56], [0.395, 0.70], [0.306, 0.70], [0.306, 0.585], [0.330, 0.56], [0.367, 0.56], [0.367, 0.38]], 16, matCase, S3.x, S3.y, 0, flp);
    addLatheZ(g, [[0.305, 0.588], [0.305, 0.702], [0.345, 0.702], [0.345, 0.692], [0.312, 0.692], [0.312, 0.588]], 16, matCaseMach, S3.x, S3.y, 0, flp);

    // Internal tie ribs between bearing bosses
    addRib(g, S1.x + 0.25, S1.y + 0.19, S2.x - 0.25, S2.y - 0.19, side * 0.56, 0.10, 0.042, -side, matCase);
    addRib(g, S2.x + 0.22, S2.y - 0.29, S3.x - 0.28, S3.y + 0.37, side * 0.56, 0.10, 0.046, -side, matCase);

    // Perimeter flange bosses, bolts & alignment dowels
    for (var bi = 0; bi < perimBolts.length; bi++) {
      var bp = perimBolts[bi];
      addCylZ(g, 0.056, 0.062, 0.12, 10, matCase, bp.x, bp.y, side * 0.062);
      addCylZ(g, 0.052, 0.052, 0.012, 10, matCaseMach, bp.x, bp.y, side * 0.125);
      addRib(g, bp.x, bp.y, bp.x - bp.nx * 0.08, bp.y - bp.ny * 0.08, side * 0.12, 0.14, 0.030, side, matCase);
      if (bi === 3 || bi === 10) {
        if (flp) addLatheZ(g, [[0.022, -0.04], [0.032, -0.04], [0.032, 0.045], [0.022, 0.045]], 10, matShaft, bp.x, bp.y, 0);
      } else if (!flp) {
        addHexBolt(g, bp.x, bp.y, 0.132, 1, 0.022, 0.036, 0.18, matBolt, matCaseMach);
      }
    }

    // External radial stiffening ribs & S2 blind cap
    addRadialRibs(g, S3.x, S3.y, 0.38, 0.90, 6, 0.26, side * 0.64, 0.055, 0.034, side, matCase);
    addCylZ(g, 0.285, 0.320, 0.065, 16, matCase, S2.x, S2.y, side * 0.675);
    addCylZ(g, 0.160, 0.180, 0.022, 12, matCaseMach, S2.x, S2.y, side * 0.712);
    addRadialRibs(g, S2.x, S2.y, 0.29, 0.66, 5, 0.15, side * 0.64, 0.052, 0.032, side, matCase);

    // Structural bridge ribs linking S1-S2-S3
    addRib(g, S1.x + 0.24, S1.y + 0.18, S2.x - 0.24, S2.y - 0.18, side * 0.64, 0.058, 0.036, side, matCase);
    addRib(g, S2.x + 0.20, S2.y - 0.26, S3.x - 0.26, S3.y + 0.34, side * 0.64, 0.058, 0.038, side, matCase);
    addRib(g, S1.x + 0.28, S1.y - 0.08, S3.x - 0.38, S3.y + 0.11, side * 0.64, 0.052, 0.034, side, matCase);

    // 3 Subframe mounting ears with bushings
    var ears = [[-0.96, 0.78, 2.35], [0.76, 0.88, 0.78], [-0.68, -0.92, -2.10]];
    for (var ei = 0; ei < ears.length; ei++) {
      var ex0 = ears[ei][0], ey0 = ears[ei][1], ea = ears[ei][2], ez = side * 0.24;
      addCylZ(g, 0.115, 0.125, 0.26, 12, matCase, ex0, ey0, ez);
      addCylZ(g, 0.068, 0.068, 0.272, 10, matShaft, ex0, ey0, ez);
      addCylZ(g, 0.045, 0.045, 0.276, 10, matRubber, ex0, ey0, ez);
      addBox(g, 0.22, 0.13, 0.18, matCase, ex0 - cos(ea) * 0.13, ey0 - sin(ea) * 0.13, ez, 0, 0, ea);
    }

    if (flp) {
      // Rear (-Z) motor-side bell flange around S1
      addLatheZ(g, [[0.215, -0.74], [0.215, -0.58], [0.280, -0.58], [0.340, -0.63], [0.415, -0.64], [0.415, -0.72], [0.305, -0.72], [0.295, -0.745], [0.255, -0.745], [0.245, -0.72], [0.215, -0.72]], 16, matCase, S1.x, S1.y, 0);
      addLatheZ(g, [[0.255, -0.748], [0.295, -0.748], [0.295, -0.724], [0.416, -0.724], [0.416, -0.715], [0.255, -0.715]], 16, matCaseMach, S1.x, S1.y, 0);
      for (var m6 = 0; m6 < 6; m6++) {
        var am = (m6 / 6) * TAU + 0.2, mx = S1.x + cos(am) * 0.365, my = S1.y + sin(am) * 0.365;
        addCylZ(g, 0.044, 0.048, 0.095, 10, matCase, mx, my, -0.675);
        addCylZ(g, 0.022, 0.022, 0.098, 8, matBoltDark, mx, my, -0.678);
      }
      // Top breather boss & bottom sump magnetic drain plug
      addCylY(g, 0.095, 0.118, 0.14, 12, matCase, -0.20, 1.31, -0.28);
      addCylY(g, 0.085, 0.085, 0.016, 12, matCaseMach, -0.20, 1.384, -0.28);
      addCylY(g, 0.056, 0.056, 0.024, 12, matBoltDark, -0.20, 1.382, -0.28);
      addCylY(g, 0.115, 0.095, 0.09, 12, matCase, S3.x, -1.35, -0.28);
      addCylY(g, 0.072, 0.072, 0.016, 12, matCopper, S3.x, -1.400, -0.28);
      addCylY(g, 0.062, 0.062, 0.046, 6, matBrass, S3.x, -1.430, -0.28);

      // Speed / resolver sensor boss near S1
      var sbG = new THREE.Group();
      sbG.position.set(S1.x - 0.39, S1.y + 0.25, -0.22);
      sbG.rotation.z = 2.55;
      addCylY(sbG, 0.075, 0.090, 0.10, 12, matCase, 0, 0.03, 0);
      addCylY(sbG, 0.050, 0.050, 0.07, 10, matBreather, 0, 0.09, 0);
      addBox(sbG, 0.07, 0.055, 0.09, matBreather, 0.02, 0.125, 0.02);
      g.add(sbG);
    } else {
      // Front (+Z) blind cap over S1
      addCylZ(g, 0.255, 0.290, 0.065, 16, matCase, S1.x, S1.y, 0.675);
      addCylZ(g, 0.140, 0.160, 0.022, 12, matCaseMach, S1.x, S1.y, 0.712);
      addRadialRibs(g, S1.x, S1.y, 0.25, 0.42, 4, 0.4, 0.64, 0.048, 0.030, 1, matCase);

      // Side oil fill / level inspection plug
      var af = -0.32, fpG = new THREE.Group();
      fpG.position.set(S3.x + cos(af) * 1.04, S3.y + sin(af) * 1.04, 0.26);
      fpG.rotation.z = af - PI * 0.5;
      addCylY(fpG, 0.095, 0.110, 0.07, 12, matCase, 0, 0.02, 0);
      addCylY(fpG, 0.068, 0.068, 0.015, 12, matCopper, 0, 0.060, 0);
      addCylY(fpG, 0.060, 0.060, 0.036, 12, matBrass, 0, 0.084, 0);
      addCylY(fpG, 0.034, 0.034, 0.018, 6, matBoltDark, 0, 0.100, 0);
      g.add(fpG);

      // Parking lock actuator entry boss & internal oil-guide bosses
      addCylZ(g, 0.088, 0.105, 0.11, 12, matCase, -0.80, -0.39, 0.665);
      addCylZ(g, 0.082, 0.082, 0.015, 12, matCaseMach, -0.80, -0.39, 0.722);
      addCylZ(g, 0.044, 0.044, 0.024, 10, matBoltDark, -0.80, -0.39, 0.720);
      addHexBolt(g, -0.92, -0.39, 0.665, 1, 0.018, 0.028, 0.05, matBolt, matCaseMach);
      addHexBolt(g, -0.68, -0.39, 0.665, 1, 0.018, 0.028, 0.05, matBolt, matCaseMach);
      addCylZ(g, 0.048, 0.055, 0.14, 10, matCase, -0.05, 1.04, 0.48);
      addCylZ(g, 0.048, 0.055, 0.14, 10, matCase, -0.64, 0.94, 0.48);
    }
    return g;
  }

  parts.push({ id: 'case', obj: buildCaseHalf(-1), ex: [0, 0, -1.65] });
  parts.push({ id: 'case', obj: buildCaseHalf(1), ex: [0, 0, 1.65] });

  // 2. INPUT: Input Shaft with External Splines & Integral G1 Helical Pinion
  var inputGrp = new THREE.Group();
  inputGrp.position.set(S1.x, S1.y, 0);
  addLatheZ(inputGrp, [
    [0.052, -0.94], [0.086, -0.94], [0.094, -0.925], [0.094, -0.685],
    [0.115, -0.675], [0.115, -0.402], [0.156, -0.395], [0.156, -0.340],
    [0.195, -0.335], [0.195, -0.105], [0.146, -0.098], [0.146, 0.048],
    [0.120, 0.052], [0.120, 0.208], [0.128, 0.214], [0.128, 0.358],
    [0.115, 0.362], [0.115, 0.538], [0.098, 0.550], [0.052, 0.550], [0.052, -0.94]
  ], 16, matShaft);

  addM(inputGrp, buildSplineShaftGeo(0.092, 0.109, 0.24, 14), matGearTeeth, 0, 0, -0.81);
  addM(inputGrp, buildSplineShaftGeo(0.118, 0.130, 0.14, 12), matShaft, 0, 0, 0.13);
  addCirclip(inputGrp, 0.052, 0.122, 0.152, 0.012, matSpring);
  addCirclip(inputGrp, 0.208, 0.122, 0.152, 0.012, matSpring);
  addCirclip(inputGrp, 0.530, 0.110, 0.138, 0.012, matSpring);

  var twist1 = (W1 * Math.tan(BETA1)) / RP1;
  addM(inputGrp, buildHelicalRingGeo(Z1, RF1, RP1, RA1, 0.155, W1, twist1), matGearTeeth, 0, 0, Z_S1, 0, 0, A12);
  addCylZ(inputGrp, 0.186, 0.186, 0.012, 16, matGearWeb, 0, 0, Z_S1 - W1 * 0.5 - 0.004);
  addCylZ(inputGrp, 0.186, 0.186, 0.012, 16, matGearWeb, 0, 0, Z_S1 + W1 * 0.5 + 0.004);

  for (var ih = 0; ih < 3; ih++) {
    var ah = (ih / 3) * TAU;
    addCylY(inputGrp, 0.012, 0.012, 0.232, 6, matBoltDark, 0, 0, -0.02).rotation.z = ah;
    addCylY(inputGrp, 0.010, 0.010, 0.232, 6, matBoltDark, 0, 0, 0.28).rotation.z = ah + 0.5;
  }
  parts.push({ id: 'input', obj: inputGrp, ex: [-0.45, 0.05, -0.15] });

  // 3. INTER: Intermediate Countershaft with G2 Driven Gear & G3 Driving Pinion
  var interGrp = new THREE.Group();
  interGrp.position.set(S2.x, S2.y, 0);
  addLatheZ(interGrp, [
    [0.058, -0.562], [0.112, -0.562], [0.125, -0.550], [0.125, -0.392],
    [0.178, -0.384], [0.178, -0.342], [0.220, -0.342], [0.220, -0.098],
    [0.182, -0.094], [0.182, 0.028], [0.214, 0.032], [0.214, 0.328],
    [0.172, 0.334], [0.172, 0.388], [0.125, 0.392], [0.125, 0.550],
    [0.112, 0.562], [0.058, 0.562], [0.058, -0.562]
  ], 16, matShaft);
  addTorus(interGrp, 0.183, 0.008, 6, 16, matGearWeb, 0, 0, -0.035);

  var twist2 = -(W1 * Math.tan(BETA1)) / RP2;
  addM(interGrp, buildHelicalRingGeo(Z2, RF2, RP2, RA2, 0.520, W1, twist2), matGearTeeth, 0, 0, Z_S1, 0, 0, A12 + PI - PI / Z2);

  var g2WebGrp = new THREE.Group();
  g2WebGrp.position.z = Z_S1;
  var g2Sh = new THREE.Shape();
  g2Sh.absarc(0, 0, 0.524, 0, TAU, false);
  g2Sh.holes.push(circleHole(0, 0, 0.215, 16));
  for (var lh = 0; lh < 6; lh++) {
    var alh = (lh / 6) * TAU;
    g2Sh.holes.push(circleHole(cos(alh) * 0.382, sin(alh) * 0.382, 0.072, 10));
  }
  var g2WebGeo = new THREE.ExtrudeGeometry(g2Sh, { depth: 0.090, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1, curveSegments: 14 });
  g2WebGeo.translate(0, 0, -0.045);
  addM(g2WebGrp, g2WebGeo, matGearWeb);
  addLatheZ(g2WebGrp, [[0.218, -0.125], [0.268, -0.125], [0.278, -0.110], [0.278, 0.110], [0.268, 0.125], [0.218, 0.125], [0.218, -0.125]], 16, matGearWeb);
  for (var r2i = 0; r2i < 6; r2i++) {
    var ar = (r2i / 6) * TAU + PI / 6, ah2 = (r2i / 6) * TAU;
    for (var s2f = -1; s2f <= 1; s2f += 2) {
      addBox(g2WebGrp, 0.235, 0.028, 0.036, matGearWeb, cos(ar) * 0.385, sin(ar) * 0.385, s2f * 0.062, 0, 0, ar);
      addTorus(g2WebGrp, 0.076, 0.011, 6, 12, matShaft, cos(ah2) * 0.382, sin(ah2) * 0.382, s2f * 0.052);
    }
  }
  interGrp.add(g2WebGrp);

  var twist3 = -(W2 * Math.tan(BETA2)) / RP3;
  addM(interGrp, buildHelicalRingGeo(Z3, RF3, RP3, RA3, 0.170, W2, twist3), matGearTeeth, 0, 0, Z_S2, 0, 0, A23);
  addCylZ(interGrp, 0.205, 0.205, 0.014, 16, matGearWeb, 0, 0, Z_S2 - W2 * 0.5 - 0.005);
  addCylZ(interGrp, 0.205, 0.205, 0.014, 16, matGearWeb, 0, 0, Z_S2 + W2 * 0.5 + 0.005);
  addCirclip(interGrp, -0.352, 0.175, 0.208, 0.014, matSpring);
  addCirclip(interGrp, 0.352, 0.170, 0.202, 0.014, matSpring);
  parts.push({ id: 'inter', obj: interGrp, ex: [-0.10, 0.40, 0.00] });

  // 4. RING: Final Drive Large Helical Ring Gear G4 (Z4=62) + 10 Flange Bolts
  var ringGrp = new THREE.Group();
  ringGrp.position.set(S3.x, S3.y, 0);
  var twist4 = (W2 * Math.tan(BETA2)) / RP4;
  addM(ringGrp, buildHelicalRingGeo(Z4, RF4, RP4, RA4, 0.745, W2, twist4), matGearTeeth, 0, 0, Z_S2, 0, 0, A23 + PI - PI / Z4);
  addLatheZ(ringGrp, [
    [0.440, 0.032], [0.620, 0.032], [0.640, 0.085], [0.745, 0.085],
    [0.748, 0.032], [0.752, 0.032], [0.752, 0.328], [0.745, 0.328],
    [0.745, 0.220], [0.635, 0.220], [0.618, 0.162], [0.440, 0.162], [0.440, 0.032]
  ], 24, matGearWeb);
  addLatheZ(ringGrp, [[0.440, 0.030], [0.452, 0.030], [0.452, 0.164], [0.612, 0.164], [0.612, 0.158], [0.440, 0.158], [0.440, 0.030]], 20, matCaseMach);

  for (var rb = 0; rb < 10; rb++) {
    var arb = (rb / 10) * TAU, arMid = arb + PI / 10;
    addBox(ringGrp, 0.135, 0.028, 0.068, matGearWeb, cos(arMid) * 0.685, sin(arMid) * 0.685, 0.242, 0, 0, arMid);
    addBox(ringGrp, 0.135, 0.028, 0.042, matGearWeb, cos(arMid) * 0.685, sin(arMid) * 0.685, 0.062, 0, 0, arMid);
    var bx = cos(arb) * 0.535, by = sin(arb) * 0.535;
    addCylZ(ringGrp, 0.056, 0.060, 0.022, 10, matCaseMach, bx, by, 0.168);
    addHexBolt(ringGrp, bx, by, 0.178, 1, 0.028, 0.046, 0.195, matBoltDark, matBolt);
  }
  parts.push({ id: 'ring', obj: ringGrp, ex: [0.30, -0.20, 0.55] });

  // 5. DIFF: Differential Carrier Cage (#1) & Internal Bevel Gearset (#2)
  var diffCage = new THREE.Group();
  diffCage.position.set(S3.x, S3.y, 0);
  var bellPts = [
    [0.108, 0.720], [0.188, 0.720], [0.195, 0.708], [0.195, 0.562],
    [0.215, 0.556], [0.215, 0.380], [0.245, 0.376], [0.335, 0.352],
    [0.402, 0.312], [0.402, 0.270], [0.315, 0.270], [0.285, 0.295],
    [0.162, 0.295], [0.162, 0.380], [0.118, 0.420], [0.108, 0.720]
  ];
  var sleevePts = [
    [0.1955, 0.565], [0.1955, 0.706], [0.196, 0.706], [0.196, 0.565],
    [0.2155, 0.554], [0.2155, 0.382], [0.216, 0.382], [0.216, 0.554]
  ];
  for (var ds = -1; ds <= 1; ds += 2) {
    addLatheZ(diffCage, bellPts, 18, matDiffCage, 0, 0, 0, ds < 0);
    addLatheZ(diffCage, sleevePts, 16, matShaft, 0, 0, 0, ds < 0);
    addInternalSplines(diffCage, 0.110, ds > 0 ? 0.44 : -0.70, ds > 0 ? 0.70 : -0.44, 12, matGearTeeth);
  }

  for (var cp = 0; cp < 2; cp++) {
    var aMid = cp === 0 ? PI * 0.5 : -PI * 0.5;
    diffCage.add(buildCurvedWall(0, 0, 0.315, 0.402, aMid - 0.72, aMid + 0.72, -0.273, 0.273, 8, matDiffCage));
    var py = sin(aMid) * 0.365;
    addCylY(diffCage, 0.095, 0.105, 0.085, 12, matDiffCage, 0, py, 0);
    addCylY(diffCage, 0.060, 0.060, 0.092, 10, matCaseMach, 0, py, 0);
    for (var wr = -1; wr <= 1; wr += 2) {
      var aw = aMid + wr * 0.68;
      addBox(diffCage, 0.036, 0.045, 0.54, matDiffCage, cos(aw) * 0.398, sin(aw) * 0.398, 0, 0, 0, aw);
    }
  }
  addCylZ(diffCage, 0.036, 0.042, 0.12, 8, matDiffCage, 0, 0.355, -0.09);
  addCylZ(diffCage, 0.016, 0.016, 0.14, 8, matSpring, 0, 0.355, -0.09);

  addLatheZ(diffCage, [[0.402, -0.034], [0.614, -0.034], [0.614, 0.030], [0.436, 0.030], [0.436, 0.072], [0.402, 0.072], [0.402, -0.034]], 24, matDiffCage);
  addM(diffCage, new THREE.RingGeometry(0.436, 0.612, 24), matCaseMach, 0, 0, 0.031);
  for (var db = 0; db < 10; db++) {
    var adb = (db / 10) * TAU, dbx = cos(adb) * 0.535, dby = sin(adb) * 0.535;
    addCylZ(diffCage, 0.046, 0.052, 0.072, 10, matDiffCage, dbx, dby, -0.008);
    addCylZ(diffCage, 0.026, 0.026, 0.076, 8, matBoltDark, dbx, dby, -0.008);
    if (db % 2 === 0) addBox(diffCage, 0.14, 0.032, 0.09, matDiffCage, cos(adb) * 0.455, sin(adb) * 0.455, -0.080, 0, 0, adb);
  }
  parts.push({ id: 'diff', obj: diffCage, ex: [0.30, -0.20, -0.22] });

  // DIFF #2: Internal Bevel Gearset
  var diffInt = new THREE.Group();
  diffInt.position.set(S3.x, S3.y, 0);
  var ZS_DIFF = 14, ZP_DIFF = 10;
  var sideGearGeo = buildBevelGearGeo(ZS_DIFF, atan2(ZS_DIFF, ZP_DIFF), 0.160, 0.255, 0.105, 0.194);
  var spiderGearGeo = buildBevelGearGeo(ZP_DIFF, atan2(ZP_DIFF, ZS_DIFF), 0.160, 0.255, 0.054, 0.242);

  for (var sg = -1; sg <= 1; sg += 2) {
    var sGrp = new THREE.Group();
    if (sg < 0) sGrp.rotation.x = PI;
    addM(sGrp, sideGearGeo, matBevel);
    addLatheZ(sGrp, [[0.092, 0.192], [0.148, 0.192], [0.148, 0.265], [0.138, 0.272], [0.092, 0.272], [0.092, 0.192]], 16, matGearWeb);
    addInternalSplines(sGrp, 0.094, 0.115, 0.268, 12, matGearTeeth);
    addLatheZ(sGrp, [[0.149, 0.266], [0.212, 0.266], [0.212, 0.282], [0.149, 0.282], [0.149, 0.266]], 16, matBrass);
    diffInt.add(sGrp);
  }
  for (var pg = -1; pg <= 1; pg += 2) {
    var pGrp = new THREE.Group();
    pGrp.rotation.x = pg > 0 ? -PI * 0.5 : PI * 0.5;
    addM(pGrp, spiderGearGeo, matGearTeeth, 0, 0, 0, 0, 0, PI / ZP_DIFF);
    addLatheZ(pGrp, [[0.054, 0.130], [0.095, 0.130], [0.118, 0.242], [0.054, 0.242], [0.054, 0.130]], 14, matBevel);
    addLatheZ(pGrp, [[0.055, 0.243], [0.138, 0.243], [0.128, 0.265], [0.055, 0.265], [0.055, 0.243]], 14, matBrass);
    diffInt.add(pGrp);
  }
  addCylY(diffInt, 0.051, 0.051, 0.77, 14, matShaft, 0, 0, 0);
  addCylY(diffInt, 0.044, 0.051, 0.015, 12, matShaft, 0, 0.392, 0);
  addCylY(diffInt, 0.051, 0.044, 0.015, 12, matShaft, 0, -0.392, 0);
  addBox(diffInt, 0.022, 0.34, 0.104, matGearWeb, 0, 0, 0);
  addCylZ(diffInt, 0.015, 0.015, 0.125, 8, matSpring, 0, 0.355, -0.02);
  parts.push({ id: 'diff', obj: diffInt, ex: [1.20, -0.75, -0.22] });

  // 6. BEARING: 4 Deep-Groove Ball Bearings (S1, S2) & 2 Tapered Roller Bearings (S3)
  function buildBallBearing(rIn, rOut, w, ballCount, shielded) {
    var g = new THREE.Group(), hw = w * 0.5, rMid = (rIn + rOut) * 0.5;
    var rBall = (rOut - rIn) * 0.295, rInS = rIn + (rOut - rIn) * 0.28, rOutS = rOut - (rOut - rIn) * 0.28, ch = 0.009;
    addLatheZ(g, [
      [rIn + ch, -hw], [rInS - ch, -hw], [rInS, -hw + ch], [rInS, -rBall * 0.62], [rMid - rBall * 0.88, 0],
      [rInS, rBall * 0.62], [rInS, hw - ch], [rInS - ch, hw], [rIn + ch, hw], [rIn, hw - ch], [rIn, -hw + ch], [rIn + ch, -hw]
    ], 16, matRace);
    addLatheZ(g, [
      [rOutS + ch, -hw], [rOut - ch, -hw], [rOut, -hw + ch], [rOut, hw - ch], [rOut - ch, hw],
      [rOutS + ch, hw], [rOutS, hw - ch], [rOutS, rBall * 0.62], [rMid + rBall * 0.88, 0], [rOutS, -rBall * 0.62], [rOutS, -hw + ch], [rOutS + ch, -hw]
    ], 16, matRace);

    var cageMat = shielded ? matBrass : matBolt;
    for (var s = -1; s <= 1; s += 2) addTorus(g, rMid, rBall * 0.22, 6, 16, cageMat, 0, 0, s * rBall * 0.72);
    var bGeo = new THREE.SphereGeometry(rBall, 8, 6);
    for (var i = 0; i < ballCount; i++) {
      var a = (i / ballCount) * TAU, aSep = a + PI / ballCount;
      addM(g, bGeo, matRace, cos(a) * rMid, sin(a) * rMid, 0);
      addBox(g, rBall * 0.55, rBall * 0.34, rBall * 1.35, cageMat, cos(aSep) * rMid, sin(aSep) * rMid, 0, 0, 0, aSep);
    }
    return g;
  }

  function buildTaperedBearing(rIn, rOut, w, rollerCount, side) {
    var g = new THREE.Group(), hw = w * 0.5, rMid = (rIn + rOut) * 0.5;
    var rRolBig = (rOut - rIn) * 0.235, rRolSm = rRolBig * 0.76, rolLen = w * 0.64, coneAng = 0.23;
    addLatheZ(g, [
      [rIn + 0.008, -hw], [rIn + 0.068, -hw], [rIn + 0.072, -hw + 0.028], [rMid - rRolBig * 0.70, -hw + 0.032],
      [rMid - rRolSm * 0.95 - 0.015, hw - 0.022], [rIn + 0.048, hw - 0.020], [rIn + 0.048, hw], [rIn + 0.008, hw],
      [rIn, hw - 0.008], [rIn, -hw + 0.008], [rIn + 0.008, -hw]
    ], 16, matRace);
    addLatheZ(g, [
      [rMid + rRolBig * 0.92, -hw + 0.016], [rOut - 0.008, -hw + 0.016], [rOut, -hw + 0.024],
      [rOut, hw - 0.008], [rOut - 0.008, hw], [rMid + rRolSm * 0.85 - 0.008, hw], [rMid + rRolBig * 0.92, -hw + 0.016]
    ], 16, matRace);
    addTorus(g, rMid + 0.014, 0.011, 6, 16, matBrass, 0, 0, -hw + 0.024);
    addTorus(g, rMid - 0.016, 0.010, 6, 16, matBrass, 0, 0, hw - 0.014);

    var rGeo = new THREE.CylinderGeometry(rRolSm, rRolBig, rolLen, 8);
    rGeo.rotateX(PI * 0.5);
    for (var i = 0; i < rollerCount; i++) {
      var a = (i / rollerCount) * TAU;
      var rg = new THREE.Group();
      rg.rotation.z = a;
      addM(rg, rGeo, matRace, rMid, 0, 0.006, 0, -coneAng, 0);
      var bg = new THREE.Group();
      bg.rotation.z = a + PI / rollerCount;
      addBox(bg, 0.012, 0.014, rolLen * 1.05, matBrass, rMid + 0.002, 0, 0.006, 0, -coneAng, 0);
      g.add(rg); g.add(bg);
    }
    if (side < 0) g.rotation.x = PI;
    return g;
  }

  var brgSpecs = [
    [0, 0.115, 0.240, 0.158, 10, false, S1, -0.48, [-0.45, 0.05, -0.95]],
    [0, 0.115, 0.240, 0.158, 10, false, S1, 0.44, [-0.45, 0.05, 0.95]],
    [0, 0.125, 0.265, 0.168, 11, true, S2, -0.475, [-0.10, 0.40, -0.95]],
    [0, 0.125, 0.265, 0.168, 11, true, S2, 0.475, [-0.10, 0.40, 0.95]],
    [1, 0.215, 0.365, 0.178, 14, -1, S3, -0.47, [0.30, -0.20, -0.95]],
    [1, 0.215, 0.365, 0.178, 14, 1, S3, 0.47, [0.30, -0.20, 0.95]]
  ];
  for (var bsi = 0; bsi < brgSpecs.length; bsi++) {
    var bs = brgSpecs[bsi];
    var brg = bs[0] ? buildTaperedBearing(bs[1], bs[2], bs[3], bs[4], bs[5]) : buildBallBearing(bs[1], bs[2], bs[3], bs[4], bs[5]);
    brg.position.set(bs[6].x, bs[6].y, bs[7]);
    parts.push({ id: 'bearing', obj: brg, ex: bs[8] });
  }

  // 7. PARK: Parking Lock Ratchet Wheel (#1) & Pawl/Cam Actuator (#2)
  var parkWheel = new THREE.Group();
  parkWheel.position.set(S1.x, S1.y, 0.13);
  var nPark = 12, dpPk = TAU / nPark, pkSh = new THREE.Shape();
  for (var pi = 0; pi < nPark; pi++) {
    var aB = (pi + 0.5) * dpPk;
    var pPts = [[aB - dpPk * 0.25, 0.235], [aB - dpPk * 0.18, 0.305], [aB + dpPk * 0.18, 0.305], [aB + dpPk * 0.25, 0.235]];
    for (var pk = 0; pk < 4; pk++) {
      var px = cos(pPts[pk][0]) * pPts[pk][1], py2 = sin(pPts[pk][0]) * pPts[pk][1];
      if (pi === 0 && pk === 0) pkSh.moveTo(px, py2); else pkSh.lineTo(px, py2);
    }
  }
  pkSh.closePath();
  pkSh.holes.push(circleHole(0, 0, 0.131, 14));
  var pkGeo = new THREE.ExtrudeGeometry(pkSh, { depth: 0.112, bevelEnabled: true, bevelThickness: 0.009, bevelSize: 0.008, bevelSegments: 1, curveSegments: 6 });
  pkGeo.translate(0, 0, -0.056);
  addM(parkWheel, pkGeo, matPark);
  addLatheZ(parkWheel, [[0.131, -0.068], [0.195, -0.068], [0.205, -0.056], [0.205, 0.056], [0.195, 0.068], [0.131, 0.068], [0.131, -0.068]], 16, matGearWeb);
  addInternalSplines(parkWheel, 0.132, -0.064, 0.064, 12, matGearTeeth);
  for (var ph = 0; ph < 6; ph++) {
    var aph = (ph / 6) * TAU;
    addCylZ(parkWheel, 0.024, 0.024, 0.128, 8, matBoltDark, cos(aph) * 0.185, sin(aph) * 0.185, 0);
  }
  parts.push({ id: 'park', obj: parkWheel, ex: [-0.45, 0.05, 0.45] });

  var parkPawl = new THREE.Group(), zPk = 0.13;
  var pwSh = new THREE.Shape();
  pwSh.moveTo(-1.325, -0.220);
  pwSh.quadraticCurveTo(-1.325, -0.155, -1.265, -0.155);
  var pwPts = [[-1.145, -0.228], [-1.006, -0.240], [-0.996, -0.182], [-0.952, -0.182], [-0.942, -0.240], [-0.770, -0.268]];
  for (var pwi = 0; pwi < pwPts.length; pwi++) pwSh.lineTo(pwPts[pwi][0], pwPts[pwi][1]);
  pwSh.quadraticCurveTo(-0.730, -0.285, -0.742, -0.330);
  pwSh.lineTo(-0.960, -0.342);
  pwSh.lineTo(-1.265, -0.286);
  pwSh.quadraticCurveTo(-1.325, -0.278, -1.325, -0.220);
  pwSh.holes.push(circleHole(-1.265, -0.220, 0.036, 12));
  var pwGeo = new THREE.ExtrudeGeometry(pwSh, { depth: 0.098, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.007, bevelSegments: 1, curveSegments: 8 });
  pwGeo.translate(0, 0, zPk - 0.049);
  addM(parkPawl, pwGeo, matPark);

  addBox(parkPawl, 0.36, 0.026, 0.122, matGearTeeth, -1.02, -0.292, zPk, 0, 0, -0.13);
  addBox(parkPawl, 0.046, 0.042, 0.114, matRace, -0.974, -0.202, zPk);
  addCylZ(parkPawl, 0.035, 0.035, 0.34, 12, matShaft, -1.265, -0.220, zPk + 0.04);
  addCylZ(parkPawl, 0.056, 0.056, 0.024, 12, matCaseMach, -1.265, -0.220, zPk - 0.115);
  addCirclip(parkPawl, zPk + 0.18, 0.030, 0.054, 0.010, matSpring);
  addM(parkPawl, new THREE.TubeGeometry(new HelixCurve(0.058, 0.092, 4.5, 0.4), 32, 0.009, 6, false), matSpring, -1.265, -0.220, zPk + 0.105);
  addCylY(parkPawl, 0.009, 0.009, 0.18, 6, matSpring, -1.19, -0.265, zPk + 0.068).rotation.z = 1.38;

  addBox(parkPawl, 0.24, 0.034, 0.18, matCaseMach, -0.82, -0.448, zPk + 0.02);
  addBox(parkPawl, 0.032, 0.095, 0.18, matCaseMach, -0.924, -0.405, zPk + 0.02);
  addBox(parkPawl, 0.032, 0.095, 0.18, matCaseMach, -0.716, -0.405, zPk + 0.02);
  addHexBolt(parkPawl, -0.92, -0.468, zPk + 0.02, 1, 0.015, 0.022, 0.03, matBolt, matCaseMach);
  addHexBolt(parkPawl, -0.72, -0.468, zPk + 0.02, 1, 0.015, 0.022, 0.03, matBolt, matCaseMach);

  var camX = -0.815, camY = -0.390;
  addCylZ(parkPawl, 0.022, 0.022, 0.56, 10, matShaft, camX, camY, 0.36);
  addLatheZ(parkPawl, [[0.024, 0.04], [0.056, 0.04], [0.056, 0.10], [0.034, 0.18], [0.024, 0.18], [0.024, 0.04]], 14, matRace, camX, camY, 0);
  addM(parkPawl, new THREE.TubeGeometry(new HelixCurve(0.040, 0.16, 6.0, 0), 34, 0.008, 6, false), matSpring, camX, camY, 0.27);
  addCylZ(parkPawl, 0.046, 0.046, 0.016, 12, matBolt, camX, camY, 0.36);
  addCylZ(parkPawl, 0.036, 0.036, 0.065, 10, matPark, camX, camY, 0.65);
  parts.push({ id: 'park', obj: parkPawl, ex: [-1.05, -0.55, 0.45] });

  // 8. SEAL: 3 Multi-Lip Radial Shaft Oil Seals with Garter Springs
  function buildOilSeal(rShaft, rOuter, width, side) {
    var g = new THREE.Group(), hw = width * 0.5, rMid = (rShaft + rOuter) * 0.5, tW = (rOuter - rShaft) * 0.24;
    addLatheZ(g, [
      [rOuter - tW, -hw], [rOuter - 0.005, -hw], [rOuter, -hw + 0.012], [rOuter - 0.004, -hw * 0.33],
      [rOuter, 0], [rOuter - 0.004, hw * 0.33], [rOuter, hw - 0.012], [rOuter - 0.005, hw],
      [rShaft + 0.020, hw], [rShaft + 0.020, hw - 0.018], [rOuter - tW, hw - 0.018], [rOuter - tW, -hw]
    ], 16, matRubber);
    addLatheZ(g, [
      [rOuter - tW - 0.010, -hw + 0.008], [rOuter - tW, -hw + 0.008], [rOuter - tW, hw - 0.016],
      [rMid, hw - 0.016], [rMid, hw - 0.026], [rOuter - tW - 0.010, hw - 0.026], [rOuter - tW - 0.010, -hw + 0.008]
    ], 16, matShaft);
    addLatheZ(g, [
      [rShaft + 0.002, -hw + 0.008], [rShaft + 0.028, -hw + 0.020], [rMid, hw - 0.026], [rMid, hw - 0.010],
      [rShaft + 0.012, hw], [rShaft + 0.003, hw - 0.010], [rShaft + 0.018, 0.006], [rShaft + 0.002, -hw + 0.008]
    ], 16, matViton);
    addTorus(g, rShaft + 0.024, 0.008, 6, 16, matRace, 0, 0, -hw + 0.024);
    for (var sv = 0; sv < 8; sv++) {
      var asv = (sv / 8) * TAU;
      addBox(g, 0.022, 0.008, 0.008, matViton, cos(asv) * (rShaft + 0.032), sin(asv) * (rShaft + 0.032), hw + 0.002, 0, 0, asv + 0.45);
    }
    if (side < 0) g.rotation.x = PI;
    return g;
  }

  var sealSpecs = [
    [0.115, 0.214, 0.096, -1, S1, -0.63, [-0.45, 0.05, -2.35]],
    [0.195, 0.304, 0.098, -1, S3, -0.64, [0.30, -0.20, -2.35]],
    [0.195, 0.304, 0.098, 1, S3, 0.64, [0.30, -0.20, 2.20]]
  ];
  for (var ssi = 0; ssi < sealSpecs.length; ssi++) {
    var ss = sealSpecs[ssi];
    var sl = buildOilSeal(ss[0], ss[1], ss[2], ss[3]);
    sl.position.set(ss[4].x, ss[4].y, ss[5]);
    parts.push({ id: 'seal', obj: sl, ex: ss[6] });
  }

  // 9. OILGUIDE: Upper Catch Trough & Feed Channels (#1) + Lower Windage Baffle (#2)
  var oilUpper = new THREE.Group(), uA0 = 0.52, uA1 = 2.36;
  oilUpper.add(buildCurvedWall(S2.x, S2.y, 0.41, 0.61, uA0, uA1, 0.295, 0.320, 12, matOilGuide));
  oilUpper.add(buildCurvedWall(S2.x, S2.y, 0.585, 0.615, uA0, uA1, 0.085, 0.320, 12, matOilGuide));
  oilUpper.add(buildCurvedWall(S2.x, S2.y, 0.405, 0.435, uA0, uA1, 0.140, 0.320, 12, matOilGuide));

  var divAngles = [0.54, 1.05, 1.56, 2.02, 2.34];
  for (var di = 0; di < divAngles.length; di++) {
    var ad = divAngles[di], hDiv = (di === 0 || di === divAngles.length - 1) ? 0.22 : 0.13;
    addBox(oilUpper, 0.18, 0.018, hDiv, matOilGuide, S2.x + cos(ad) * 0.51, S2.y + sin(ad) * 0.51, 0.315 - hDiv * 0.5, 0, 0, ad);
  }

  oilUpper.add(buildCurvedWall(S3.x, S3.y, 0.916, 0.938, 1.26, 1.70, 0.055, 0.315, 8, matOilGuide));
  oilUpper.add(buildCurvedWall(S3.x, S3.y, 0.898, 0.938, 1.30, 1.68, 0.300, 0.320, 6, matOilGuide));
  addTubePts(oilUpper, [[0.28, 0.61, 0.22], [0.24, 0.72, 0.22], [0.18, 0.84, 0.24]], 10, 0.038, 8, matOilGuide);
  addTubePts(oilUpper, [[-0.62, 0.90, 0.25], [-0.74, 0.74, 0.28], [-0.84, 0.56, 0.31], [-0.91, 0.43, 0.33]], 14, 0.028, 8, matOilGuide);
  addCylY(oilUpper, 0.044, 0.026, 0.065, 10, matOilGuide, -0.91, 0.41, 0.33).rotation.z = 0.42;

  addM(oilUpper, new THREE.TubeGeometry(new ArcChannelCurve(S2.x, S2.y, 0.38, 1.45, 0.68, 0.27, 0.35), 12, 0.024, 8, false), matOilGuide);
  addCylZ(oilUpper, 0.032, 0.022, 0.06, 8, matOilGuide, S2.x + 0.28, S2.y + 0.22, 0.35);

  var ogTabs = [[-0.05, 1.04], [-0.64, 0.94]];
  for (var ot = 0; ot < 2; ot++) {
    addCylZ(oilUpper, 0.044, 0.044, 0.075, 10, matOilGuide, ogTabs[ot][0], ogTabs[ot][1], 0.345);
    addHexBolt(oilUpper, ogTabs[ot][0], ogTabs[ot][1], 0.305, -1, 0.016, 0.024, 0.09, matBolt, matCaseMach);
  }
  parts.push({ id: 'oilguide', obj: oilUpper, ex: [0.15, 0.95, 0.85] });

  var oilLower = new THREE.Group(), lA0 = -1.96, lA1 = -0.36;
  oilLower.add(buildCurvedWall(S3.x, S3.y, 0.912, 0.938, lA0, lA1, -0.35, -0.07, 12, matBaffle));
  oilLower.add(buildCurvedWall(S3.x, S3.y, 0.882, 0.938, lA0, lA1, -0.355, -0.338, 12, matBaffle));
  oilLower.add(buildCurvedWall(S3.x, S3.y, 0.892, 0.938, lA0, lA1, -0.082, -0.066, 12, matBaffle));
  for (var lv = 0; lv < 5; lv++) {
    var alv = lA0 + 0.18 + (lv / 4) * (lA1 - lA0 - 0.36);
    addBox(oilLower, 0.036, 0.016, 0.24, matOilGuide, S3.x + cos(alv) * 0.896, S3.y + sin(alv) * 0.896, -0.21, 0, 0.22, alv);
  }
  var bTabs = [lA0 + 0.08, lA1 - 0.08];
  for (var bt = 0; bt < 2; bt++) {
    var abt = bTabs[bt], tx = S3.x + cos(abt) * 0.865, ty = S3.y + sin(abt) * 0.865;
    addBox(oilLower, 0.085, 0.068, 0.022, matBaffle, tx, ty, -0.348, 0, 0, abt);
    addHexBolt(oilLower, tx, ty, -0.335, 1, 0.015, 0.022, 0.04, matBolt, matCaseMach);
  }
  parts.push({ id: 'oilguide', obj: oilLower, ex: [0.35, -0.95, -0.85] });

  // 10. BREATHER: Top Labyrinth Breather Vent Valve, Weather Cap & Vent Hose
  var breatherGrp = new THREE.Group();
  breatherGrp.position.set(-0.20, 1.385, -0.28);
  addM(breatherGrp, latheGeo([
    [0.026, -0.055], [0.048, -0.055], [0.053, -0.046], [0.046, -0.038],
    [0.053, -0.030], [0.046, -0.022], [0.053, -0.014], [0.046, -0.006],
    [0.068, 0.000], [0.068, 0.016], [0.056, 0.056], [0.056, 0.145],
    [0.038, 0.158], [0.038, 0.195], [0.022, 0.195], [0.022, -0.055]
  ], 14, false), matBrass);
  addTorus(breatherGrp, 0.058, 0.009, 6, 14, matViton, 0, 0.004, 0, PI * 0.5, 0, 0);
  addCylY(breatherGrp, 0.084, 0.084, 0.044, 6, matBrass, 0, 0.036, 0);
  addM(breatherGrp, new THREE.TubeGeometry(new HelixCurve(0.042, 0.048, 3.5, 0), 22, 0.006, 6, false), matSpring, 0, 0.118, 0, PI * 0.5, 0, 0);
  addCylY(breatherGrp, 0.068, 0.068, 0.012, 12, matCaseMach, 0, 0.144, 0);
  addM(breatherGrp, latheGeo([
    [0.106, 0.110], [0.118, 0.112], [0.122, 0.210], [0.108, 0.246],
    [0.072, 0.262], [0.002, 0.265], [0.002, 0.238], [0.095, 0.228], [0.102, 0.114], [0.106, 0.110]
  ], 16, false), matBreather);
  for (var cr = 0; cr < 6; cr++) {
    var acr = (cr / 6) * TAU;
    addBox(breatherGrp, 0.022, 0.115, 0.016, matBreather, cos(acr) * 0.122, 0.178, sin(acr) * 0.122, 0, -acr, 0);
  }
  addCylY(breatherGrp, 0.026, 0.028, 0.065, 10, matBreather, 0.128, 0.195, 0).rotation.z = -PI * 0.5;
  addTorus(breatherGrp, 0.032, 0.006, 6, 12, matSpring, 0.148, 0.195, 0, 0, PI * 0.5, 0);
  addTubePts(breatherGrp, [[0.145, 0.195, 0.00], [0.245, 0.190, 0.02], [0.315, 0.135, 0.06], [0.335, 0.045, 0.09]], 14, 0.028, 8, matRubber);
  addTorus(breatherGrp, 0.028, 0.005, 6, 10, matCaseMach, 0.335, 0.045, 0.09, PI * 0.5, 0, 0);
  parts.push({ id: 'breather', obj: breatherGrp, ex: [-0.10, 0.85, -1.65] });

  return parts;
};
