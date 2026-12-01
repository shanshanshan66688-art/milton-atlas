window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.cast_part = function (THREE) {
  'use strict';

  var parts = [];
  var Y0 = -0.12, ZW = 0.02, YW = -0.18;
  var SUB_ZS = [-1.04, -0.60, 0.46, 0.96];
  var FRONT_RX = [-1.04, -0.88, -0.72, -0.56, -0.40, -0.24, -0.10, 0.10, 0.24, 0.40, 0.56, 0.72, 0.88, 1.04];
  var REAR_RH = [0.16, 0.30, 0.44, 0.58, 0.72, 0.86];
  var MID_IX = [-0.30, -0.14, 0.14, 0.30];

  function mat(c, m, r) { return new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r }); }
  var mFloor = mat(0xb6bec6, 0.62, 0.46), mRib = mat(0x9ea7b1, 0.60, 0.52), mCavity = mat(0x8e98a3, 0.58, 0.54);
  var mRail = mat(0xb2bac3, 0.63, 0.45), mWheel = mat(0xadb6bf, 0.62, 0.47), mTower = mat(0xc0c8d0, 0.64, 0.44);
  var mCross = mat(0xb4bdc6, 0.63, 0.45), mGate = mat(0x8d8880, 0.52, 0.62), mVent = mat(0x77726b, 0.50, 0.66);
  var mDatum = mat(0xe6ecf2, 0.88, 0.18), mSteel = mat(0x4c5660, 0.82, 0.34), mBrass = mat(0xaa915c, 0.84, 0.28);
  var mAdh = mat(0x267c78, 0.06, 0.40), mSPR = mat(0xd4dce4, 0.88, 0.24), mFDS = mat(0x67727e, 0.86, 0.26);

  var V2 = function (x, y) { return new THREE.Vector2(x, y); };
  var V3 = function (x, y, z) { return new THREE.Vector3(x, y, z); };
  var R4 = function (x0, y0, x1, y1) { return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; };

  // Custom 3D curves (class extends THREE.Curve)
  class PolySplineCurve extends THREE.Curve {
    constructor(pts) {
      super();
      this.pts = pts;
      this.segs = [];
      this.total = 0;
      for (var i = 0; i < pts.length - 1; i++) {
        var d = pts[i].distanceTo(pts[i + 1]);
        this.segs.push(d);
        this.total += d;
      }
    }
    getPoint(t, target) {
      var out = target || V3(0, 0, 0);
      var dist = Math.max(0, Math.min(1, t)) * this.total, acc = 0;
      for (var i = 0; i < this.segs.length; i++) {
        var len = this.segs[i];
        if (acc + len >= dist || i === this.segs.length - 1) {
          return out.lerpVectors(this.pts[i], this.pts[i + 1], len > 1e-6 ? (dist - acc) / len : 0);
        }
        acc += len;
      }
      return out.copy(this.pts[this.pts.length - 1]);
    }
  }

  class CubicBezier3D extends THREE.Curve {
    constructor(p0, p1, p2, p3) {
      super();
      this.p0 = p0; this.p1 = p1; this.p2 = p2; this.p3 = p3;
    }
    getPoint(t, target) {
      var out = target || V3(0, 0, 0), m = 1 - t;
      var a = m * m * m, b = 3 * m * m * t, c = 3 * m * t * t, d = t * t * t;
      return out.set(
        a * this.p0.x + b * this.p1.x + c * this.p2.x + d * this.p3.x,
        a * this.p0.y + b * this.p1.y + c * this.p2.y + d * this.p3.y,
        a * this.p0.z + b * this.p1.z + c * this.p2.z + d * this.p3.z
      );
    }
  }

  class ArchCurve3D extends THREE.Curve {
    constructor(xConst, zc, yc, rad, a0, a1) {
      super();
      this.xConst = xConst; this.zc = zc; this.yc = yc; this.rad = rad; this.a0 = a0; this.a1 = a1;
    }
    getPoint(t, target) {
      var out = target || V3(0, 0, 0), a = this.a0 + (this.a1 - this.a0) * t;
      return out.set(this.xConst, this.yc + Math.sin(a) * this.rad, this.zc - Math.cos(a) * this.rad);
    }
  }

  var RAIL_STATIONS = [
    [-1.26, -0.30, -0.06], [-0.52, -0.30, -0.06], [-0.28, -0.06, 0.18],
    [0.22, -0.06, 0.18], [0.40, -0.08, 0.14], [1.18, -0.08, 0.14]
  ];

  function railY(z) {
    var st = RAIL_STATIONS;
    if (z <= st[0][0]) return { bot: st[0][1], top: st[0][2] };
    for (var i = 0; i < st.length - 1; i++) {
      if (z <= st[i + 1][0]) {
        var u = (z - st[i][0]) / (st[i + 1][0] - st[i][0]);
        return { bot: st[i][1] + (st[i + 1][1] - st[i][1]) * u, top: st[i][2] + (st[i + 1][2] - st[i][2]) * u };
      }
    }
    var last = st[st.length - 1];
    return { bot: last[1], top: last[2] };
  }

  // Core assembly & geometry helpers
  function pushPart(id, inner, ex) {
    var root = new THREE.Group();
    inner.position.y = Y0;
    root.add(inner);
    parts.push({ id: id, obj: root, ex: ex });
  }

  function addM(parent, geo, m, x, y, z, rx, ry, rz) {
    var mesh = new THREE.Mesh(geo, m);
    if (x || y || z) mesh.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) mesh.rotation.set(rx || 0, ry || 0, rz || 0);
    parent.add(mesh);
    return mesh;
  }

  function addB(parent, w, h, d, m, x, y, z, rx, ry, rz) {
    return addM(parent, new THREE.BoxGeometry(w, h, d), m, x, y, z, rx, ry, rz);
  }

  function addC(parent, rt, rb, h, segs, m, x, y, z, rx, ry, rz) {
    return addM(parent, new THREE.CylinderGeometry(rt, rb, h, segs), m, x, y, z, rx, ry, rz);
  }

  function addBar(parent, p1, p2, w, h, m) {
    var v1 = V3(p1[0], p1[1], p1[2]), v2 = V3(p2[0], p2[1], p2[2]);
    var dir = V3(0, 0, 0).subVectors(v2, v1), len = dir.length();
    if (len < 1e-5) return null;
    var mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, len), m);
    mesh.position.copy(v1).add(v2).multiplyScalar(0.5);
    if (Math.abs(dir.x) < 1e-5 && Math.abs(dir.z) < 1e-5) mesh.rotation.x = Math.PI / 2;
    else mesh.lookAt(v2);
    parent.add(mesh);
    return mesh;
  }

  function makeShape(pts) {
    var s = new THREE.Shape();
    s.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
    s.closePath();
    return s;
  }

  function circlePts(cx, cz, r, n) {
    var pts = [];
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2;
      pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
    }
    return pts;
  }

  function addHoleCircle(sh, cx, cy, r) {
    var p = new THREE.Path();
    p.absarc(cx, cy, r, 0, Math.PI * 2, true);
    sh.holes.push(p);
  }

  function addHoleRect(sh, x0, y0, x1, y1, ch) {
    var p = new THREE.Path(), c = ch || 0;
    if (c > 0) {
      p.moveTo(x0 + c, y0); p.lineTo(x1 - c, y0); p.lineTo(x1, y0 + c); p.lineTo(x1, y1 - c);
      p.lineTo(x1 - c, y1); p.lineTo(x0 + c, y1); p.lineTo(x0, y1 - c); p.lineTo(x0, y0 + c);
    } else {
      p.moveTo(x0, y0); p.lineTo(x1, y0); p.lineTo(x1, y1); p.lineTo(x0, y1);
    }
    p.closePath();
    sh.holes.push(p);
  }

  function addHoleSlot(sh, cx, cy, hl, r) {
    var p = new THREE.Path();
    p.absarc(cx - hl, cy, r, Math.PI * 0.5, Math.PI * 1.5, false);
    p.absarc(cx + hl, cy, r, -Math.PI * 0.5, Math.PI * 0.5, false);
    p.closePath();
    sh.holes.push(p);
  }

  function extrudeExact(shape, depth, bs, bt, segs) {
    var useB = bs > 0 && bt > 0 && depth > bt * 2.2;
    var g = new THREE.ExtrudeGeometry(shape, {
      depth: useB ? depth - bt * 2 : depth, bevelEnabled: useB,
      bevelThickness: useB ? bt : 0, bevelSize: useB ? bs : 0, bevelSegments: 1, curveSegments: segs || 8
    });
    if (useB) g.translate(0, 0, bt);
    return g;
  }

  function plateXZ(ptsXZ, holes, y0, thick, bs, bt, segs) {
    var pts2 = [];
    for (var i = 0; i < ptsXZ.length; i++) pts2.push([ptsXZ[i][0], -ptsXZ[i][1]]);
    var sh = makeShape(pts2);
    if (holes) {
      for (var j = 0; j < holes.length; j++) {
        var h = holes[j];
        if (h[0] === 'c') addHoleCircle(sh, h[1], -h[2], h[3]);
        else if (h[0] === 's') addHoleSlot(sh, h[1], -h[2], h[3], h[4]);
        else if (h[0] === 'r') addHoleRect(sh, h[1], -h[4], h[3], -h[2], h[5] || 0);
      }
    }
    var g = extrudeExact(sh, thick, bs || 0, bt || 0, segs || 8);
    g.rotateX(-Math.PI / 2);
    g.translate(0, y0, 0);
    return g;
  }

  function plateYZ(ptsZY, holes, x0, thick, bs, bt, segs) {
    var pts2 = [];
    for (var i = 0; i < ptsZY.length; i++) pts2.push([-ptsZY[i][0], ptsZY[i][1]]);
    var sh = makeShape(pts2);
    if (holes) {
      for (var j = 0; j < holes.length; j++) {
        var h = holes[j];
        if (h[0] === 'c') addHoleCircle(sh, -h[1], h[2], h[3]);
        else if (h[0] === 'r') addHoleRect(sh, -h[3], h[2], -h[1], h[4], h[5] || 0);
      }
    }
    var g = extrudeExact(sh, thick, bs || 0, bt || 0, segs || 8);
    g.rotateY(Math.PI / 2);
    g.translate(x0, 0, 0);
    return g;
  }

  function plateXY(ptsXY, holes, z0, thick, bs, bt, segs) {
    var sh = makeShape(ptsXY);
    if (holes) {
      for (var j = 0; j < holes.length; j++) {
        var h = holes[j];
        if (h[0] === 'c') addHoleCircle(sh, h[1], h[2], h[3]);
        else if (h[0] === 'r') addHoleRect(sh, h[1], h[2], h[3], h[4], h[5] || 0);
      }
    }
    var g = extrudeExact(sh, thick, bs || 0, bt || 0, segs || 8);
    g.translate(0, 0, z0);
    return g;
  }

  function makeLathe(arr, segs) {
    var pts = [];
    for (var i = 0; i < arr.length; i++) pts.push(V2(arr[i][0], arr[i][1]));
    return new THREE.LatheGeometry(pts, segs || 14);
  }

  function hollowLathe(rOB, rOT, rIn, h, ch, segs) {
    var c = ch || 0.004;
    return makeLathe([
      [rIn + c * 0.5, 0], [rOB - c, 0], [rOB, c], [rOT, h - c], [rOT - c, h],
      [rIn + c * 0.5, h], [rIn, h - c * 0.6], [rIn, c * 0.6], [rIn + c * 0.5, 0]
    ], segs || 14);
  }

  function groovedSleeve(rOut, rIn, h, flgR, flgH, nGrv, segs) {
    var pts = [[rIn + 0.002, 0], [flgR - 0.003, 0], [flgR, 0.003], [flgR, flgH - 0.002], [rOut, flgH]];
    var step = (h - flgH - 0.004) / (nGrv * 2 + 1);
    for (var i = 0; i < nGrv; i++) {
      var yA = flgH + step * (i * 2 + 1), yB = yA + step * 0.85;
      pts.push([rOut, yA], [rOut - 0.0045, yA + 0.0015], [rOut - 0.0045, yB - 0.0015], [rOut, yB]);
    }
    pts.push([rOut, h - 0.003], [rOut - 0.003, h], [rIn + 0.002, h], [rIn, h - 0.002], [rIn, 0.002], [rIn + 0.002, 0]);
    return makeLathe(pts, segs || 12);
  }

  function sweepArch(prof, zc, yc, a0, a1, nSeg) {
    var m = prof.length, pos = [], idx = [];
    for (var k = 0; k <= nSeg; k++) {
      var a = a0 + (a1 - a0) * (k / nSeg), sa = Math.sin(a), ca = Math.cos(a);
      for (var j = 0; j < m; j++) pos.push(prof[j][0], yc + prof[j][1] * sa, zc - prof[j][1] * ca);
    }
    for (var k2 = 0; k2 < nSeg; k2++) {
      var b0 = k2 * m, b1 = (k2 + 1) * m;
      for (var j2 = 0; j2 < m; j2++) {
        var jn = (j2 + 1) % m;
        idx.push(b0 + j2, b0 + jn, b1 + jn, b0 + j2, b1 + jn, b1 + j2);
      }
    }
    var cx = 0, cr = 0;
    for (var c = 0; c < m; c++) { cx += prof[c][0]; cr += prof[c][1]; }
    cx /= m; cr /= m;
    var cap0 = pos.length / 3;
    pos.push(cx, yc + cr * Math.sin(a0), zc - cr * Math.cos(a0));
    var cap1 = pos.length / 3;
    pos.push(cx, yc + cr * Math.sin(a1), zc - cr * Math.cos(a1));
    var endBase = nSeg * m;
    for (var e = 0; e < m; e++) {
      var en = (e + 1) % m;
      idx.push(cap0, en, e, cap1, endBase + e, endBase + en);
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  function mirrorXR(prof, side) {
    if (side > 0) return prof;
    var out = [];
    for (var i = prof.length - 1; i >= 0; i--) out.push([-prof[i][0], prof[i][1]]);
    return out;
  }

  function ribGrid(parent, x0, x1, z0, z1, yTop, ribH, nx, nz, diag, m, bossMat) {
    var ym = yTop - ribH * 0.5, dx = (x1 - x0) / nx, dz = (z1 - z0) / nz;
    for (var ix = 0; ix <= nx; ix++) addB(parent, 0.014, ribH, z1 - z0, m, x0 + ix * dx, ym, (z0 + z1) * 0.5);
    for (var iz = 0; iz <= nz; iz++) addB(parent, x1 - x0, ribH, 0.014, m, (x0 + x1) * 0.5, ym, z0 + iz * dz);
    if (diag) {
      var dH = ribH * 0.86, yd = yTop - dH * 0.5;
      for (var cx = 0; cx < nx; cx++) {
        for (var cz = 0; cz < nz; cz++) {
          var ax = x0 + cx * dx, bx = ax + dx, az = z0 + cz * dz, bz = az + dz;
          if ((cx + cz) % 2 === 0) addBar(parent, [ax, yd, az], [bx, yd, bz], 0.011, dH, m);
          else addBar(parent, [bx, yd, az], [ax, yd, bz], 0.011, dH, m);
        }
      }
    }
    if (bossMat) {
      var bGeo = new THREE.CylinderGeometry(0.014, 0.016, ribH * 0.96, 10);
      for (var bx2 = 1; bx2 < nx; bx2++) {
        for (var bz2 = 1; bz2 < nz; bz2++) {
          if ((bx2 + bz2) % 2 === 0) addM(parent, bGeo, bossMat, x0 + bx2 * dx, yTop - ribH * 0.48, z0 + bz2 * dz);
        }
      }
    }
  }

  // 1. FLOOR (Center floor pan, HV tunnel, sunken tub, dense underside rib grids)
  function buildFloor() {
    var g = new THREE.Group();
    addM(g, plateXZ(R4(-0.66, -1.06, 0.66, -0.18), [
      ['c', -0.36, -0.62, 0.032], ['c', 0.36, -0.62, 0.032], ['r', -0.11, -1.00, 0.11, -0.24, 0.02]
    ], -0.184, 0.024, 0.002, 0.002), mFloor);

    // Central HV routing tunnel & bulkheads
    var tunProf = [[-0.14, -0.16], [-0.10, -0.075], [0.10, -0.075], [0.14, -0.16],
      [0.116, -0.16], [0.084, -0.097], [-0.084, -0.097], [-0.116, -0.16]];
    addM(g, plateXY(tunProf, null, -1.04, 0.84, 0.002, 0.002), mFloor);
    var tunCap = [[-0.12, -0.16], [-0.085, -0.085], [0.085, -0.085], [0.12, -0.16]];
    addM(g, plateXY(tunCap, null, -1.04, 0.02), mRib);
    addM(g, plateXY(tunCap, null, -0.22, 0.02), mRib);
    for (var tz = -0.92; tz <= -0.32; tz += 0.15) addB(g, 0.19, 0.014, 0.016, mRib, 0, -0.070, tz);
    addB(g, 0.022, 0.012, 0.78, mRib, 0, -0.071, -0.62);

    // Front swage beads & drain ring collars
    var beadXs = [-0.54, -0.44, -0.25, 0.25, 0.44, 0.54];
    for (var bi = 0; bi < beadXs.length; bi++) {
      var bx = beadXs[bi];
      addB(g, 0.024, 0.014, Math.abs(bx) > 0.3 && Math.abs(bx) < 0.42 ? 0.28 : 0.72, mFloor, bx, -0.154, -0.62);
    }
    var drainColGeo = hollowLathe(0.044, 0.040, 0.032, 0.014, 0.002, 12);
    for (var fs = -1; fs <= 1; fs += 2) {
      addB(g, 0.44, 0.014, 0.022, mFloor, fs * 0.40, -0.154, -0.84);
      addB(g, 0.44, 0.014, 0.022, mFloor, fs * 0.40, -0.154, -0.38);
      addM(g, drainColGeo, mRib, fs * 0.36, -0.162, -0.62);
    }

    // Under-mid-crossmember continuous bridge
    addB(g, 1.32, 0.022, 0.22, mRib, 0, -0.196, -0.07);
    for (var mx = -0.60; mx <= 0.61; mx += 0.15) addB(g, 0.016, 0.056, 0.22, mRib, mx, -0.234, -0.07);
    addB(g, 1.32, 0.052, 0.016, mRib, 0, -0.232, -0.172);
    addB(g, 1.32, 0.052, 0.016, mRib, 0, -0.232, 0.032);

    // Rear upper deck perimeter shelves & sunken utility tub
    addM(g, plateXZ(R4(-0.66, 0.04, 0.66, 1.06), [['r', -0.42, 0.10, 0.42, 0.90, 0.04]], -0.004, 0.024, 0.002, 0.002), mFloor);
    addM(g, plateXZ(R4(-0.36, 0.16, 0.36, 0.84), [
      ['c', -0.16, 0.50, 0.028], ['c', 0.16, 0.50, 0.028]
    ], -0.164, 0.024, 0.002, 0.002), mFloor);

    // Four sloped chamfered tub walls
    var wallAngle = Math.atan2(0.06, 0.16), wallLen = Math.hypot(0.06, 0.16);
    addB(g, 0.022, wallLen, 0.76, mFloor, -0.39, -0.072, 0.50, 0, 0, wallAngle);
    addB(g, 0.022, wallLen, 0.76, mFloor, 0.39, -0.072, 0.50, 0, 0, -wallAngle);
    addB(g, 0.76, wallLen, 0.022, mFloor, 0, -0.072, 0.13, -wallAngle, 0, 0);
    addB(g, 0.76, wallLen, 0.022, mFloor, 0, -0.072, 0.87, wallAngle, 0, 0);

    // Tub interior stiffener beads & rear shelf swage ribs
    for (var tx = -0.28; tx <= 0.29; tx += 0.14) addB(g, 0.018, 0.012, 0.58, mFloor, tx, -0.135, 0.50);
    for (var tz2 = 0.26; tz2 <= 0.75; tz2 += 0.16) addB(g, 0.62, 0.012, 0.018, mFloor, 0, -0.135, tz2);
    for (var s = -1; s <= 1; s += 2) {
      addB(g, 0.020, 0.014, 0.86, mFloor, s * 0.54, 0.026, 0.55);
      for (var sz = 0.20; sz <= 0.92; sz += 0.18) addB(g, 0.20, 0.014, 0.018, mFloor, s * 0.54, 0.026, sz);
    }

    // Dense underside reinforcing rib grids
    ribGrid(g, -0.64, -0.13, -1.04, -0.20, -0.184, 0.088, 3, 4, true, mRib, mCavity);
    ribGrid(g, 0.13, 0.64, -1.04, -0.20, -0.184, 0.088, 3, 4, true, mRib, mCavity);
    for (var uz = -0.96; uz <= -0.26; uz += 0.14) addB(g, 0.26, 0.048, 0.014, mCavity, 0, -0.208, uz);
    ribGrid(g, -0.35, 0.35, 0.17, 0.83, -0.164, 0.082, 4, 4, true, mRib, mCavity);
    for (var sd = -1; sd <= 1; sd += 2) {
      ribGrid(g, sd < 0 ? -0.64 : 0.42, sd < 0 ? -0.42 : 0.64, 0.06, 1.04, -0.004, 0.125, 2, 5, true, mRib, mCavity);
      addB(g, 0.018, 0.14, 1.02, mRib, sd * 0.651, -0.072, 0.55);
      addB(g, 0.018, 0.09, 0.88, mRib, sd * 0.651, -0.228, -0.62);
    }
    ribGrid(g, -0.40, 0.40, 0.90, 1.04, -0.004, 0.115, 4, 1, true, mRib, null);
    for (var rx = -0.34; rx <= 0.35; rx += 0.113) addB(g, 0.014, 0.14, 0.09, mRib, rx, -0.072, 0.08);

    pushPart('floor', g, [0, -0.52, 0]);
  }

  // 2. RAIL (Left & Right S-curve hollow rails with internal truss ribbing)
  function buildRail(side) {
    var g = new THREE.Group(), xMid = side * 0.81, wallT = 0.022, deckW = 0.256;
    var sidePts = [];
    for (var i = 0; i < RAIL_STATIONS.length; i++) sidePts.push([RAIL_STATIONS[i][0], RAIL_STATIONS[i][1]]);
    for (var j = RAIL_STATIONS.length - 1; j >= 0; j--) sidePts.push([RAIL_STATIONS[j][0], RAIL_STATIONS[j][2]]);

    var wallHoles = [
      ['r', -1.16, -0.255, -0.90, -0.105, 0.016], ['r', -0.82, -0.255, -0.56, -0.105, 0.016],
      ['r', -0.22, -0.018, 0.16, 0.138, 0.016], ['r', 0.46, -0.038, 0.76, 0.098, 0.016],
      ['r', 0.84, -0.038, 1.10, 0.098, 0.016]
    ];
    addM(g, plateYZ(sidePts, wallHoles, side > 0 ? 0.66 : -0.682, wallT, 0.0015, 0.0015), mRail);
    addM(g, plateYZ(sidePts, wallHoles, side > 0 ? 0.938 : -0.96, wallT, 0.0015, 0.0015), mRail);

    // Top & bottom continuous flange decks
    for (var s = 0; s < RAIL_STATIONS.length - 1; s++) {
      var st0 = RAIL_STATIONS[s], st1 = RAIL_STATIONS[s + 1];
      addBar(g, [xMid, st0[2] - 0.011, st0[0]], [xMid, st1[2] - 0.011, st1[0]], deckW, 0.022, mRail);
      addBar(g, [xMid, st0[1] + 0.011, st0[0]], [xMid, st1[1] + 0.011, st1[0]], deckW, 0.022, mRail);
    }

    // Internal transverse cast bulkheads & diagonal X-truss webs
    var bulkZs = [-1.24, -1.04, -0.86, -0.60, -0.44, -0.26, -0.06, 0.16, 0.38, 0.64, 0.88, 1.16];
    var bh = 0.184;
    for (var k = 0; k < bulkZs.length; k++) {
      var ry = railY(bulkZs[k]);
      bh = ry.top - ry.bot - 0.036;
      addB(g, deckW, bh, 0.016, mCavity, xMid, (ry.top + ry.bot) * 0.5, bulkZs[k]);
    }
    for (var c = 0; c < bulkZs.length - 1; c++) {
      var za = bulkZs[c] + 0.012, zb = bulkZs[c + 1] - 0.012, rA = railY(za), rB = railY(zb);
      var yaB = rA.bot + 0.026, yaT = rA.top - 0.026, ybB = rB.bot + 0.026, ybT = rB.top - 0.026;
      addBar(g, [xMid, yaB, za], [xMid, ybT, zb], 0.014, 0.018, mRib);
      addBar(g, [xMid, yaT, za], [xMid, ybB, zb], 0.014, 0.018, mRib);
      var xL = xMid - 0.095, xR = xMid + 0.095, yA = (yaB + yaT) * 0.5, yB = (ybB + ybT) * 0.5;
      addBar(g, [c % 2 === 0 ? xL : xR, yA, za], [c % 2 === 0 ? xR : xL, yB, zb], 0.014, bh * 0.55 || 0.10, mCavity);
    }

    // Subframe internal load-transfer columns
    for (var si = 0; si < SUB_ZS.length; si++) {
      var sr = railY(SUB_ZS[si]);
      addM(g, hollowLathe(0.056, 0.052, 0.036, sr.top - sr.bot - 0.04, 0.003, 12), mRib, xMid, sr.bot + 0.02, SUB_ZS[si]);
    }

    // Front torque-box lateral flare
    var tbX0 = side > 0 ? 0.96 : -1.18, tbX1 = side > 0 ? 1.18 : -0.96, tbXm = side * 1.07;
    addB(g, 0.22, 0.020, 0.58, mRail, tbXm, -0.090, -0.97);
    addB(g, 0.22, 0.020, 0.58, mRail, tbXm, -0.270, -0.97);
    addB(g, 0.22, 0.18, 0.020, mRail, tbXm, -0.180, -1.25);
    addB(g, 0.22, 0.18, 0.020, mRail, tbXm, -0.180, -0.69);
    addM(g, plateYZ(R4(-1.26, -0.28, -0.68, -0.08), [
      ['r', -1.20, -0.24, -1.00, -0.12, 0.014], ['r', -0.94, -0.24, -0.74, -0.12, 0.014]
    ], side > 0 ? 1.16 : -1.18, 0.020, 0.0015, 0.0015), mRail);
    addB(g, 0.20, 0.16, 0.016, mCavity, tbXm, -0.18, -0.97);
    var tbBays = [[-1.23, -0.98], [-0.96, -0.71]];
    for (var ti = 0; ti < 2; ti++) {
      addBar(g, [tbX0 + 0.015, -0.18, tbBays[ti][0]], [tbX1 - 0.015, -0.18, tbBays[ti][1]], 0.014, 0.15, mRib);
      addBar(g, [tbX1 - 0.015, -0.18, tbBays[ti][0]], [tbX0 + 0.015, -0.18, tbBays[ti][1]], 0.014, 0.15, mRib);
    }

    // Front side-sill punched horizontal lap flange & crash-rail interface ribs
    var flX0 = side > 0 ? 1.18 : -1.245, flX1 = side > 0 ? 1.245 : -1.18;
    addM(g, plateXZ(R4(flX0, -1.22, flX1, -0.70), [
      ['c', side * 1.218, -1.12, 0.014], ['c', side * 1.218, -0.96, 0.014], ['c', side * 1.218, -0.80, 0.014]
    ], -0.10, 0.022, 0.001, 0.001), mRail);
    addB(g, 0.28, 0.016, 0.024, mRib, xMid, -0.18, -1.248);
    addB(g, 0.016, 0.22, 0.024, mRib, xMid, -0.18, -1.248);

    pushPart('rail', g, [side * 0.95, -0.18, 0]);
  }

  // 3. WHEELHOUSE (Left & Right curved domes, radial ribs, punched flanges)
  function buildWheelhouse(side) {
    var g = new THREE.Group(), a0 = 0.06, a1 = Math.PI - 0.06;
    addM(g, sweepArch(mirrorXR([[1.04, 0.560], [1.44, 0.560], [1.44, 0.606], [1.30, 0.610], [1.04, 0.610]], side), ZW, YW, a0, a1, 16), mWheel);
    addM(g, sweepArch(mirrorXR([[1.38, 0.544], [1.44, 0.544], [1.44, 0.560], [1.38, 0.560]], side), ZW, YW, a0, a1, 14), mRib);

    // Exterior circumferential stiffener hoops
    var hoopXs = [1.16, 1.32];
    for (var hi = 0; hi < 2; hi++) {
      var hx = hoopXs[hi];
      addM(g, sweepArch(mirrorXR([[hx - 0.010, 0.609], [hx + 0.010, 0.609], [hx + 0.007, 0.638], [hx - 0.007, 0.638]], side), ZW, YW, 0.12, Math.PI - 0.12, 14), mRib);
    }

    // 10 Radial cast stiffener ribs
    for (var ri = 0; ri < 10; ri++) {
      var a = 0.18 + (Math.PI - 0.36) * (ri / 9), rm = 0.627;
      addB(g, 0.37, 0.038, 0.014, mRib, side * 1.24, YW + rm * Math.sin(a), ZW - rm * Math.cos(a), a - Math.PI * 0.5, 0, 0);
    }

    // Outer standing arch lap flange with 11 punched rivet holes
    var flPts = [], nArc = 18;
    for (var k = 0; k <= nArc; k++) {
      var ak = a0 + (a1 - a0) * (k / nArc);
      flPts.push([ZW - Math.cos(ak) * 0.70, YW + Math.sin(ak) * 0.70]);
    }
    for (var k2 = nArc; k2 >= 0; k2--) {
      var ak2 = a0 + (a1 - a0) * (k2 / nArc);
      flPts.push([ZW - Math.cos(ak2) * 0.606, YW + Math.sin(ak2) * 0.606]);
    }
    var archHoles = [];
    for (var ah = 0; ah < 11; ah++) {
      var ang = (15 + ah * 15) * Math.PI / 180;
      archHoles.push(['c', ZW - Math.cos(ang) * 0.672, YW + Math.sin(ang) * 0.672, 0.014]);
    }
    addM(g, plateYZ(flPts, archHoles, side > 0 ? 1.44 : -1.462, 0.022, 0.001, 0.001, 8), mWheel);

    // Front & rear inboard transition cheeks
    var chX0 = side > 0 ? 0.96 : -1.04;
    addM(g, plateYZ([[-0.68, -0.18], [-0.28, -0.18], [-0.28, 0.34], [-0.44, 0.24], [-0.58, 0.06], [-0.68, -0.08]], null, chX0, 0.08, 0.002, 0.002), mWheel);
    addBar(g, [side * 1.04, -0.16, -0.64], [side * 1.04, 0.26, -0.30], 0.016, 0.022, mRib);
    addB(g, 0.08, 0.018, 0.32, mRib, side * 1.00, 0.04, -0.46);
    addM(g, plateYZ([[0.14, -0.14], [0.72, -0.14], [0.72, -0.02], [0.58, 0.18], [0.38, 0.36], [0.14, 0.42]], null, chX0, 0.08, 0.002, 0.002), mWheel);
    addBar(g, [side * 1.04, 0.36, 0.18], [side * 1.04, -0.06, 0.68], 0.016, 0.022, mRib);

    // Rear quarter apron extension & punched lap flange
    var apX0 = side > 0 ? 0.96 : -1.38, apX1 = side > 0 ? 1.38 : -0.96, apXm = side * 1.17;
    addM(g, plateXZ(R4(apX0, 0.72, apX1, 1.18), [
      ['r', side > 0 ? 1.06 : -1.30, 0.82, side > 0 ? 1.30 : -1.06, 1.08, 0.02]
    ], 0.118, 0.022, 0.002, 0.002), mWheel);
    addB(g, 0.42, 0.020, 0.46, mCavity, apXm, -0.050, 0.95);
    addB(g, 0.020, 0.18, 0.46, mWheel, side * 1.37, 0.04, 0.95);
    addB(g, 0.42, 0.18, 0.020, mWheel, apXm, 0.04, 1.17);
    addB(g, 0.42, 0.18, 0.020, mWheel, apXm, 0.04, 0.73);
    addBar(g, [apX0 + 0.03, 0.03, 0.76], [apX1 - 0.03, 0.03, 1.14], 0.014, 0.14, mRib);
    addBar(g, [apX1 - 0.03, 0.03, 0.76], [apX0 + 0.03, 0.03, 1.14], 0.014, 0.14, mRib);
    addB(g, 0.38, 0.14, 0.014, mRib, apXm, 0.03, 0.95);

    var rFlX0 = side > 0 ? 1.38 : -1.445, rFlX1 = side > 0 ? 1.445 : -1.38;
    addM(g, plateXZ(R4(rFlX0, 0.74, rFlX1, 1.16), [
      ['c', side * 1.418, 0.82, 0.014], ['c', side * 1.418, 0.96, 0.014], ['c', side * 1.418, 1.10, 0.014]
    ], 0.12, 0.022, 0.001, 0.001), mWheel);

    pushPart('wheelhouse', g, [side * 1.25, 0.52, 0.06]);
  }

  // 4. TOWER (Left & Right cast shock/strut towers with radial buttress ribs)
  function buildTower(side) {
    var g = new THREE.Group(), tx = side * 0.86, tz = -0.07;
    var bx0 = side > 0 ? 0.68 : -1.04, bx1 = side > 0 ? 1.04 : -0.68;
    addM(g, plateXZ(R4(bx0, -0.28, bx1, 0.14), [['c', tx, tz, 0.122]], 0.18, 0.028, 0.002, 0.002), mTower);
    addB(g, 0.08, 0.22, 0.42, mTower, side * 1.00, 0.07, tz);
    addB(g, 0.022, 0.18, 0.018, mRib, side * 1.028, 0.07, -0.20);
    addB(g, 0.022, 0.18, 0.018, mRib, side * 1.028, 0.07, 0.06);

    // Hollow drafted conical cast turret & bored top mounting deck
    addM(g, makeLathe([
      [0.122, 0], [0.172, 0], [0.168, 0.04], [0.146, 0.33], [0.156, 0.365],
      [0.095, 0.365], [0.092, 0.33], [0.122, 0.04], [0.122, 0]
    ], 16), mTower, tx, 0.205, tz);

    var topHoles = [['c', tx, tz, 0.062]];
    for (var bh = 0; bh < 3; bh++) {
      var ba = (30 + bh * 120) * Math.PI / 180;
      topHoles.push(['c', tx + Math.cos(ba) * 0.106, tz + Math.sin(ba) * 0.106, 0.022]);
    }
    addM(g, plateXZ(circlePts(tx, tz, 0.156, 16), topHoles, 0.57, 0.05, 0.002, 0.002, 10), mTower);

    // 8 Sculpted radial buttress ribs
    var finGeo = extrudeExact(makeShape([[0, 0], [0.068, 0], [0.058, 0.09], [0.026, 0.33], [0, 0.36]]), 0.018, 0.0015, 0.0015, 4);
    finGeo.translate(0, 0, -0.009);
    for (var fi = 0; fi < 8; fi++) {
      var fa = (fi / 8) * Math.PI * 2, cosA = Math.cos(fa), sinA = Math.sin(fa), reach = 0.068;
      if (Math.abs(cosA) > 0.2) reach = Math.min(reach, (0.178 - 0.142 * Math.abs(cosA)) / Math.abs(cosA));
      if (Math.abs(sinA) > 0.2) reach = Math.min(reach, (0.205 - 0.142 * Math.abs(sinA)) / Math.abs(sinA));
      var finM = new THREE.Mesh(finGeo, mRib);
      finM.scale.x = Math.max(0.35, Math.min(1.0, reach / 0.068));
      finM.position.set(tx + cosA * 0.142, 0.206, tz - sinA * 0.142);
      finM.rotation.y = fa;
      g.add(finM);
    }

    // Lateral brace webs, longitudinal end walls & control-arm clevis lug
    var wx0 = side > 0 ? 0.96 : -1.04, wx1 = side > 0 ? 1.04 : -0.96;
    for (var wz = -0.17; wz <= 0.04; wz += 0.20) {
      addM(g, plateXY([[wx0, 0.208], [wx1, 0.208], [wx1, 0.36], [wx0, 0.44]], null, wz, 0.018, 0.0015, 0.0015), mRib);
    }
    addB(g, 0.34, 0.09, 0.020, mRib, tx, 0.25, -0.268);
    addB(g, 0.34, 0.09, 0.020, mRib, tx, 0.25, 0.128);
    addM(g, plateYZ([[-0.14, 0.02], [0, 0.02], [-0.01, 0.14], [-0.13, 0.14]], [['c', -0.07, 0.08, 0.024]], side > 0 ? 1.00 : -1.036, 0.036, 0.002, 0.002), mCavity);

    pushPart('tower', g, [side * 1.02, 1.18, -0.10]);
  }

  // 5. CROSS (Front, Mid/Axle, and Rear Crash Crossmembers)
  function buildCrossMembers() {
    // 5A. Front Crossmember
    var gF = new THREE.Group();
    addM(gF, plateXZ(R4(-0.66, -1.26, 0.66, -1.06), [['c', -0.18, -1.16, 0.022], ['c', 0.18, -1.16, 0.022]], -0.102, 0.022, 0.002, 0.002), mCross);
    addB(gF, 1.32, 0.022, 0.20, mCross, 0, -0.269, -1.16);
    addM(gF, plateXY(R4(-0.66, -0.28, 0.66, -0.08), [
      ['r', -0.58, -0.24, -0.28, -0.12, 0.015], ['r', 0.28, -0.24, 0.58, -0.12, 0.015]
    ], -1.26, 0.022, 0.0015, 0.0015), mCross);
    addM(gF, plateXY(R4(-0.66, -0.28, 0.66, -0.08), [['r', -0.11, -0.23, 0.11, -0.12, 0.022]], -1.082, 0.022, 0.0015, 0.0015), mCross);

    var fBays = [-0.62, -0.42, -0.22, 0.0, 0.22, 0.42, 0.62];
    for (var fi = 0; fi < fBays.length; fi++) addB(gF, 0.016, 0.16, 0.16, mCavity, fBays[fi], -0.18, -1.16);
    for (var fj = 0; fj < fBays.length - 1; fj++) {
      addBar(gF, [fBays[fj] + 0.012, -0.25, -1.16], [fBays[fj + 1] - 0.012, -0.11, -1.16], 0.014, 0.14, mRib);
      addBar(gF, [fBays[fj] + 0.012, -0.11, -1.16], [fBays[fj + 1] - 0.012, -0.25, -1.16], 0.014, 0.14, mRib);
    }
    var colF = hollowLathe(0.038, 0.035, 0.022, 0.024, 0.002, 12);
    addM(gF, colF, mRib, -0.18, -0.08, -1.16);
    addM(gF, colF, mRib, 0.18, -0.08, -1.16);

    var fFlHoles = [];
    for (var fh = 0; fh < FRONT_RX.length; fh++) fFlHoles.push(['c', FRONT_RX[fh], -1.312, 0.014]);
    addM(gF, plateXZ(R4(-1.14, -1.34, 1.14, -1.26), fFlHoles, -0.132, 0.022, 0.001, 0.001), mCross);
    for (var fg = -0.96; fg <= 0.97; fg += 0.32) {
      addM(gF, plateYZ([[-1.26, -0.132], [-1.33, -0.132], [-1.26, -0.195]], null, fg - 0.007, 0.014, 0.001, 0.001), mRib);
    }
    pushPart('cross', gF, [0, -0.16, -0.92]);

    // 5B. Mid / Rear-Axle Kick-Up Crossmember
    var gM = new THREE.Group(), mTopHoles = [];
    for (var mi = 0; mi < MID_IX.length; mi++) mTopHoles.push(['c', MID_IX[mi], -0.07, 0.020]);
    addM(gM, plateXZ(R4(-0.66, -0.18, 0.66, 0.04), mTopHoles, 0.056, 0.024, 0.002, 0.002), mCross);
    addB(gM, 1.32, 0.022, 0.22, mCross, 0, -0.169, -0.07);
    addM(gM, plateXY(R4(-0.66, -0.18, 0.66, 0.08), [
      ['r', -0.58, -0.13, -0.34, 0.03, 0.018], ['r', -0.26, -0.13, -0.04, 0.03, 0.018],
      ['r', 0.04, -0.13, 0.26, 0.03, 0.018], ['r', 0.34, -0.13, 0.58, 0.03, 0.018]
    ], -0.18, 0.022, 0.0015, 0.0015), mCross);
    addM(gM, plateXY(R4(-0.66, -0.18, 0.66, 0.08), [
      ['c', -0.46, -0.05, 0.062], ['c', -0.15, -0.05, 0.062], ['c', 0.15, -0.05, 0.062], ['c', 0.46, -0.05, 0.062]
    ], 0.018, 0.022, 0.0015, 0.0015), mCross);

    var mBays = [-0.64, -0.30, 0.0, 0.30, 0.64];
    for (var mb = 0; mb < mBays.length; mb++) addB(gM, 0.018, 0.22, 0.18, mCavity, mBays[mb], -0.05, -0.07);
    for (var mc = 0; mc < mBays.length - 1; mc++) {
      addBar(gM, [mBays[mc] + 0.016, -0.145, -0.07], [mBays[mc + 1] - 0.016, 0.045, -0.07], 0.016, 0.14, mRib);
      addBar(gM, [mBays[mc] + 0.016, 0.045, -0.07], [mBays[mc + 1] - 0.016, -0.145, -0.07], 0.016, 0.14, mRib);
    }
    var colM = hollowLathe(0.034, 0.031, 0.020, 0.024, 0.002, 12);
    for (var mci = 0; mci < MID_IX.length; mci++) addM(gM, colM, mRib, MID_IX[mci], 0.08, -0.07);
    for (var ms = -1; ms <= 1; ms += 2) {
      addM(gM, plateYZ([[-0.12, 0.08], [-0.02, 0.08], [-0.03, 0.145], [-0.11, 0.145]], [['c', -0.07, 0.116, 0.016]], ms * 0.58 - 0.010, 0.020, 0.0015, 0.0015), mRib);
    }
    pushPart('cross', gM, [0, 0.56, -0.06]);

    // 5C. Rear End / Crash Crossmember
    var gR = new THREE.Group();
    addB(gR, 1.32, 0.022, 0.12, mCross, 0, 0.129, 1.12);
    addB(gR, 1.32, 0.022, 0.12, mCross, 0, -0.069, 1.12);
    addB(gR, 1.32, 0.22, 0.020, mCross, 0, 0.03, 1.07);
    for (var rx = -0.58; rx <= 0.59; rx += 0.193) addB(gR, 0.016, 0.18, 0.11, mRib, rx, 0.03, 1.12);
    addB(gR, 1.92, 0.022, 0.14, mCross, 0, 0.129, 1.25);
    addB(gR, 1.92, 0.022, 0.14, mCross, 0, -0.069, 1.25);
    addB(gR, 1.92, 0.22, 0.022, mCross, 0, 0.03, 1.191);
    addB(gR, 0.022, 0.22, 0.14, mCross, -0.949, 0.03, 1.25);
    addB(gR, 0.022, 0.22, 0.14, mCross, 0.949, 0.03, 1.25);

    for (var cs = -1; cs <= 1; cs += 2) {
      var cx0 = cs > 0 ? 0.68 : -0.94, cx1 = cs > 0 ? 0.94 : -0.68, cMid = cs * 0.81;
      addM(gR, plateXY(R4(cx0, -0.08, cx1, 0.14), [
        ['c', cMid - 0.072, 0.079, 0.020], ['c', cMid + 0.072, 0.079, 0.020],
        ['c', cMid - 0.072, -0.009, 0.020], ['c', cMid + 0.072, -0.009, 0.020], ['c', cMid, 0.035, 0.026]
      ], 1.298, 0.022, 0.0015, 0.0015), mCross);
    }

    var rDivs = [-0.68, -0.48, -0.28, -0.10, 0.10, 0.28, 0.48, 0.68];
    for (var rd = 0; rd < rDivs.length; rd++) addB(gR, 0.018, 0.18, 0.12, mRib, rDivs[rd], 0.03, 1.26);
    for (var rb = 0; rb < rDivs.length - 1; rb++) {
      if (rb === 3) {
        addB(gR, 0.18, 0.018, 0.09, mCavity, 0, 0.03, 1.24);
        addC(gR, 0.010, 0.010, 0.07, 10, mSteel, 0, 0.068, 1.27, 0, 0, Math.PI / 2);
        continue;
      }
      addBar(gR, [rDivs[rb] + 0.012, -0.055, 1.255], [rDivs[rb + 1] - 0.012, 0.115, 1.255], 0.014, 0.10, mRib);
      addBar(gR, [rDivs[rb] + 0.012, 0.115, 1.255], [rDivs[rb + 1] - 0.012, -0.055, 1.255], 0.014, 0.10, mRib);
    }

    for (var rs = -1; rs <= 1; rs += 2) {
      var rfX0 = rs > 0 ? 0.10 : -0.94, rfX1 = rs > 0 ? 0.94 : -0.10, rFlHoles = [];
      for (var rh = 0; rh < REAR_RH.length; rh++) rFlHoles.push(['c', rs * REAR_RH[rh], 1.372, 0.014]);
      addM(gR, plateXZ(R4(rfX0, 1.32, rfX1, 1.40), rFlHoles, 0.12, 0.022, 0.001, 0.001), mCross);
    }
    pushPart('cross', gR, [0, 0.06, 0.98]);
  }

  // 6. GATING (HPDC Shot Biscuit, Branching Runners, Overflows & Chill Vents)
  function makeOverflowBlock(w, d, h) {
    var grp = new THREE.Group();
    var geo = extrudeExact(makeShape([[-w * 0.5, -d * 0.5], [w * 0.5, -d * 0.5], [w * 0.42, d * 0.5], [-w * 0.42, d * 0.5]]), h, 0.004, 0.004, 4);
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, -h * 0.5, 0);
    addM(grp, geo, mGate);
    addC(grp, 0.011, 0.013, 0.016, 8, mVent, 0, h * 0.5 + 0.008, 0);
    return grp;
  }

  function makeChillVent(width, length, thick, nTeeth) {
    var grp = new THREE.Group(), pts = [], step = length / nTeeth, amp = thick * 0.42;
    for (var i = 0; i <= nTeeth; i++) pts.push([i * step, (i % 2 === 0 ? amp : -amp) + thick * 0.45]);
    for (var j = nTeeth; j >= 0; j--) pts.push([j * step, (j % 2 === 0 ? amp : -amp) - thick * 0.45]);
    addM(grp, plateYZ(pts, null, -width * 0.5, width, 0.001, 0.001, 4), mVent);
    addB(grp, 0.014, thick * 1.4, length, mGate, -width * 0.5 - 0.005, 0, length * 0.5);
    addB(grp, 0.014, thick * 1.4, length, mGate, width * 0.5 + 0.005, 0, length * 0.5);
    addB(grp, width + 0.02, thick * 1.6, 0.022, mGate, 0, 0, length + 0.011);
    addC(grp, 0.018, 0.020, 0.055, 10, mVent, 0, 0, length + 0.048, Math.PI / 2, 0, 0);
    return grp;
  }

  function buildGating() {
    // 6A. Front Shot Biscuit + 4 Branching Runners + 8 Fan Ingates
    var gFront = new THREE.Group();
    addM(gFront, makeLathe([
      [0.001, 0], [0.158, 0], [0.165, 0.012], [0.162, 0.072],
      [0.150, 0.084], [0.115, 0.084], [0.110, 0.074], [0.001, 0.074]
    ], 16), mGate, 0, -0.292, -1.76);
    addB(gFront, 0.24, 0.056, 0.09, mGate, 0, -0.25, -1.62);

    var runnerTargets = [
      { xOut: 0.24, zMid: -1.52, rTube: 0.024, gates: [0.14, 0.34] },
      { xOut: 0.80, zMid: -1.56, rTube: 0.022, gates: [0.62, 0.96] }
    ];
    for (var side = -1; side <= 1; side += 2) {
      for (var ri = 0; ri < 2; ri++) {
        var rt = runnerTargets[ri];
        var curve = new CubicBezier3D(
          V3(side * 0.07, -0.25, -1.60), V3(side * rt.xOut * 0.45, -0.25, rt.zMid),
          V3(side * rt.xOut * 0.92, -0.245, -1.46), V3(side * rt.xOut, -0.242, -1.36)
        );
        addM(gFront, new THREE.TubeGeometry(curve, 16, rt.rTube, 8, false), mGate);
        addC(gFront, 0.012, 0.014, 0.05, 8, mVent, side * rt.xOut, -0.245, -1.36);
        var gxA = side * rt.gates[0], gxB = side * rt.gates[1];
        addB(gFront, Math.abs(gxB - gxA) + 0.04, 0.032, 0.036, mGate, (gxA + gxB) * 0.5, -0.242, -1.35);
        for (var gi = 0; gi < 2; gi++) {
          var gx = side * rt.gates[gi];
          addM(gFront, plateXZ([[gx - 0.030, -1.34], [gx + 0.030, -1.34], [gx + 0.068, -1.26], [gx - 0.068, -1.26]], null, -0.250, 0.014, 0.0015, 0.0015), mGate);
        }
      }
      addB(gFront, 0.34, 0.022, 0.024, mGate, side * 0.50, -0.245, -1.41);
    }
    pushPart('gating', gFront, [0, -0.78, -1.62]);

    // 6B. Rear 5 Slag Overflows + 2 Corrugated Chill Vents
    var gRear = new THREE.Group(), rearOvXs = [-0.78, -0.38, 0.0, 0.38, 0.78];
    for (var ro = 0; ro < rearOvXs.length; ro++) {
      var ox = rearOvXs[ro];
      addB(gRear, 0.085, 0.010, 0.055, mGate, ox, -0.07, 1.348);
      var ov = makeOverflowBlock(0.14, 0.075, 0.036);
      ov.position.set(ox, -0.07, 1.41);
      gRear.add(ov);
    }
    addB(gRear, 1.62, 0.018, 0.022, mGate, 0, -0.07, 1.455);
    for (var vs = -1; vs <= 1; vs += 2) {
      var vent = makeChillVent(0.22, 0.24, 0.026, 7);
      vent.position.set(vs * 0.56, -0.07, 1.465);
      gRear.add(vent);
    }
    pushPart('gating', gRear, [0, -0.34, 1.62]);

    // 6C & 6D. Left & Right Perimeter Overflows + Corrugated Chill Vents
    var ovSpecs = [
      [1.18, 1.28, -0.24, -0.94, 0.07, 0.14], [1.462, 1.56, -0.16, -0.65, 0.07, 0.13],
      [1.462, 1.56, -0.16, 0.69, 0.07, 0.13], [1.38, 1.48, -0.04, 0.96, 0.07, 0.14]
    ];
    for (var s = -1; s <= 1; s += 2) {
      var gSide = new THREE.Group();
      for (var oi = 0; oi < ovSpecs.length; oi++) {
        var sp = ovSpecs[oi], gLen = sp[1] - sp[0];
        addB(gSide, gLen, 0.010, 0.075, mGate, s * (sp[0] + gLen * 0.5), sp[2], sp[3]);
        var blk = makeOverflowBlock(sp[4], sp[5], 0.034);
        blk.position.set(s * sp[1], sp[2], sp[3]);
        gSide.add(blk);
      }
      var colCurve = new PolySplineCurve([
        V3(s * 1.32, -0.24, -0.94), V3(s * 1.58, -0.16, -0.65),
        V3(s * 1.58, -0.16, 0.69), V3(s * 1.51, -0.04, 0.96)
      ]);
      addM(gSide, new THREE.TubeGeometry(colCurve, 20, 0.011, 8, false), mGate);
      var sVent = makeChillVent(0.26, 0.21, 0.026, 6);
      sVent.position.set(s * 1.58, -0.16, 0.02);
      sVent.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2;
      gSide.add(sVent);
      pushPart('gating', gSide, [s * 1.78, -0.26, 0.08]);
    }
  }

  // 7. DATUM (CNC-Machined Datum Pads, Hollow Subframe Bosses & Face Plates)
  function buildDatum() {
    var subBossGeo = hollowLathe(0.068, 0.064, 0.036, 0.064, 0.005, 16);
    var spotRingGeo = hollowLathe(0.056, 0.056, 0.038, 0.004, 0.001, 16);
    for (var s = -1; s <= 1; s += 2) {
      var gSub = new THREE.Group();
      for (var i = 0; i < SUB_ZS.length; i++) {
        var sz = SUB_ZS[i], yBot = railY(sz).bot;
        addM(gSub, subBossGeo, mDatum, s * 0.81, yBot - 0.064, sz);
        addM(gSub, spotRingGeo, mDatum, s * 0.81, yBot - 0.068, sz);
      }
      pushPart('datum', gSub, [s * 0.95, -0.96, 0]);
    }

    // Shock Tower CNC-Machined Top Mounting Rings
    var spotGeo = hollowLathe(0.032, 0.030, 0.022, 0.008, 0.0015, 12);
    for (var ts = -1; ts <= 1; ts += 2) {
      var gTowD = new THREE.Group(), tx = ts * 0.86, tz = -0.07;
      var rHoles = [['c', tx, tz, 0.062]];
      for (var b = 0; b < 3; b++) {
        var ba = (30 + b * 120) * Math.PI / 180;
        var bx = tx + Math.cos(ba) * 0.106, bz = tz + Math.sin(ba) * 0.106;
        rHoles.push(['c', bx, bz, 0.022]);
        addM(gTowD, spotGeo, mDatum, bx, 0.642, bz);
      }
      addM(gTowD, plateXZ(circlePts(tx, tz, 0.148, 16), rHoles, 0.62, 0.022, 0.002, 0.002, 10), mDatum);
      pushPart('datum', gTowD, [ts * 1.02, 1.58, -0.10]);
    }

    // Center & Crossmember RPS Locating Datum Pads
    var gRPS = new THREE.Group();
    addM(gRPS, plateXZ(R4(-0.525, -1.21, -0.395, -1.11), [['c', -0.46, -1.16, 0.022]], -0.08, 0.024, 0.0025, 0.0025), mDatum);
    addM(gRPS, hollowLathe(0.034, 0.031, 0.022, 0.010, 0.002, 14), mDatum, -0.46, -0.056, -1.16);
    addM(gRPS, plateXZ(R4(0.395, -1.21, 0.525, -1.11), [['s', 0.46, -1.16, 0.016, 0.014]], -0.08, 0.024, 0.0025, 0.0025), mDatum);
    for (var ms = -1; ms <= 1; ms += 2) {
      var mx = ms * 0.48, rx = ms * 0.54;
      addM(gRPS, plateXZ(R4(mx - 0.055, -0.115, mx + 0.055, -0.025), [['c', mx, -0.07, 0.018]], 0.08, 0.022, 0.002, 0.002), mDatum);
      addM(gRPS, plateXZ(R4(rx - 0.055, 1.075, rx + 0.055, 1.165), [['c', rx, 1.12, 0.016]], 0.14, 0.020, 0.002, 0.002), mDatum);
    }
    pushPart('datum', gRPS, [0, 0.96, -0.06]);

    // Rear Crash-Box CNC-Milled 4-Bolt Mounting Face Plates
    var gRearD = new THREE.Group();
    for (var cs = -1; cs <= 1; cs += 2) {
      var cx = cs * 0.81, cy = 0.035;
      addM(gRearD, plateXY(R4(cx - 0.11, cy - 0.075, cx + 0.11, cy + 0.075), [
        ['c', cx - 0.072, cy + 0.044, 0.019], ['c', cx + 0.072, cy + 0.044, 0.019],
        ['c', cx - 0.072, cy - 0.044, 0.019], ['c', cx + 0.072, cy - 0.044, 0.019], ['c', cx, cy, 0.024]
      ], 1.32, 0.024, 0.0025, 0.0025), mDatum);
    }
    pushPart('datum', gRearD, [0, 0.06, 1.42]);
  }

  // 8. INSERT (Cast-In Steel Sleeves, Threaded Bushings & Load Collars)
  function buildInserts() {
    var subSleeveGeo = groovedSleeve(0.033, 0.020, 0.074, 0.042, 0.012, 3, 12);
    var hexColGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.010, 6);
    for (var s = -1; s <= 1; s += 2) {
      var gSubI = new THREE.Group();
      for (var i = 0; i < SUB_ZS.length; i++) {
        var sz = SUB_ZS[i], yBot = railY(sz).bot;
        addM(gSubI, subSleeveGeo, mSteel, s * 0.81, yBot - 0.076, sz);
        addM(gSubI, hexColGeo, mBrass, s * 0.81, yBot - 0.072, sz);
      }
      pushPart('insert', gSubI, [s * 0.95, -1.38, 0]);
    }

    // Shock Tower Central Steel Collar + 3 Threaded Bushings
    var towCenterGeo = groovedSleeve(0.058, 0.044, 0.082, 0.072, 0.012, 2, 16);
    var towBoltGeo = groovedSleeve(0.0195, 0.011, 0.084, 0.027, 0.011, 3, 10);
    for (var ts = -1; ts <= 1; ts += 2) {
      var gTowI = new THREE.Group(), tx = ts * 0.86, tz = -0.07;
      addM(gTowI, towCenterGeo, mSteel, tx, 0.654, tz, Math.PI, 0, 0);
      for (var b = 0; b < 3; b++) {
        var ba = (30 + b * 120) * Math.PI / 180;
        addM(gTowI, towBoltGeo, mBrass, tx + Math.cos(ba) * 0.106, 0.658, tz + Math.sin(ba) * 0.106, Math.PI, 0, 0);
      }
      pushPart('insert', gTowI, [ts * 1.02, 1.96, -0.10]);
    }

    // Front & Mid Crossmember Threaded Bushings
    var gCrossI = new THREE.Group();
    var crossInsGeo = groovedSleeve(0.0195, 0.011, 0.052, 0.027, 0.010, 2, 10);
    addM(gCrossI, crossInsGeo, mBrass, -0.18, -0.046, -1.16, Math.PI, 0, 0);
    addM(gCrossI, crossInsGeo, mBrass, 0.18, -0.046, -1.16, Math.PI, 0, 0);
    var midInsGeo = groovedSleeve(0.0175, 0.010, 0.052, 0.025, 0.010, 2, 10);
    for (var mi = 0; mi < MID_IX.length; mi++) addM(gCrossI, midInsGeo, mBrass, MID_IX[mi], 0.114, -0.07, Math.PI, 0, 0);
    pushPart('insert', gCrossI, [0, 1.34, -0.10]);

    // Rear Crash-Box Threaded Sleeves (8 pcs)
    var gRearI = new THREE.Group();
    var rearSlvGeo = groovedSleeve(0.0165, 0.0095, 0.056, 0.024, 0.012, 2, 10);
    var rearHexGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.009, 6);
    var offs = [[-0.072, 0.044], [0.072, 0.044], [-0.072, -0.044], [0.072, -0.044]];
    for (var cs = -1; cs <= 1; cs += 2) {
      var cx = cs * 0.81;
      for (var oi = 0; oi < 4; oi++) {
        var hx = cx + offs[oi][0], hy = 0.035 + offs[oi][1];
        addM(gRearI, rearSlvGeo, mSteel, hx, hy, 1.356, -Math.PI / 2, 0, 0);
        addM(gRearI, rearHexGeo, mBrass, hx, hy, 1.352, Math.PI / 2, 0, 0);
      }
    }
    pushPart('insert', gRearI, [0, 0.06, 1.76]);
  }

  // 9. ADHESIVE (Structural Epoxy Beads on Mating Lap Flanges)
  function addBeadHoriz(parent, x0, z0, x1, z1, yFace, rad, segs) {
    var halfH = rad * 0.68;
    var g = new THREE.TubeGeometry(new PolySplineCurve([V3(x0, 0, z0), V3(x1, 0, z1)]), segs || 12, rad, 8, false);
    g.scale(1, 0.68, 1);
    g.translate(0, yFace + halfH, 0);
    addM(parent, g, mAdh);
    var capG = new THREE.SphereGeometry(rad, 8, 6);
    capG.scale(1, 0.68, 1);
    addM(parent, capG, mAdh, x0, yFace + halfH, z0);
    addM(parent, capG, mAdh, x1, yFace + halfH, z1);
  }

  function buildAdhesive() {
    var gFA = new THREE.Group();
    addBeadHoriz(gFA, -1.10, -1.280, 1.10, -1.280, -0.110, 0.011, 18);
    pushPart('adhesive', gFA, [0, 0.42, -1.26]);

    var gRA = new THREE.Group();
    addBeadHoriz(gRA, -0.90, 1.340, -0.13, 1.340, 0.142, 0.011, 12);
    addBeadHoriz(gRA, 0.13, 1.340, 0.90, 1.340, 0.142, 0.011, 12);
    pushPart('adhesive', gRA, [0, 0.48, 1.32]);

    for (var s = -1; s <= 1; s += 2) {
      var gSA = new THREE.Group(), rad = 0.010, halfX = rad * 0.68;
      var archC = new ArchCurve3D(0, ZW, YW, 0.635, 0.14, Math.PI - 0.14);
      var archG = new THREE.TubeGeometry(archC, 24, rad, 8, false);
      archG.scale(0.68, 1, 1);
      archG.translate(s * (1.462 + halfX), 0, 0);
      addM(gSA, archG, mAdh);
      var capA = new THREE.SphereGeometry(rad, 8, 6);
      capA.scale(0.68, 1, 1);
      var pS = archC.getPoint(0), pE = archC.getPoint(1);
      addM(gSA, capA, mAdh, s * (1.462 + halfX), pS.y, pS.z);
      addM(gSA, capA, mAdh, s * (1.462 + halfX), pE.y, pE.z);
      addBeadHoriz(gSA, s * 1.192, -1.20, s * 1.192, -0.72, -0.078, 0.010, 8);
      addBeadHoriz(gSA, s * 1.392, 0.76, s * 1.392, 1.14, 0.142, 0.010, 8);
      pushPart('adhesive', gSA, [s * 1.62, 0.76, 0.06]);
    }
  }

  // 10. RIVET (Rows of Self-Piercing Rivets [SPR] & Flow-Drill Screws [FDS])
  function buildRivets() {
    var sprHead = new THREE.CylinderGeometry(0.017, 0.019, 0.007, 10);
    var sprCap = new THREE.CylinderGeometry(0.013, 0.017, 0.004, 10);
    var sprShank = new THREE.CylinderGeometry(0.010, 0.010, 0.026, 8);
    var sprSkirt = new THREE.CylinderGeometry(0.010, 0.013, 0.010, 8);
    var fdsHex = new THREE.CylinderGeometry(0.013, 0.013, 0.011, 6);
    var fdsWash = new THREE.CylinderGeometry(0.020, 0.020, 0.0045, 10);
    var fdsShank = new THREE.CylinderGeometry(0.0085, 0.0085, 0.030, 8);
    var fdsThd = new THREE.CylinderGeometry(0.0108, 0.0108, 0.003, 8);
    var fdsTip = new THREE.ConeGeometry(0.0085, 0.012, 6);

    function makeSPR(parent, x, y, z, rz) {
      var f = new THREE.Group();
      addM(f, sprHead, mSPR, 0, 0.0035, 0);
      addM(f, sprCap, mSPR, 0, 0.009, 0);
      addM(f, sprShank, mSPR, 0, -0.013, 0);
      addM(f, sprSkirt, mSPR, 0, -0.030, 0);
      f.position.set(x, y, z);
      if (rz) f.rotation.z = rz;
      parent.add(f);
    }

    function makeFDS(parent, x, y, z) {
      var f = new THREE.Group();
      addM(f, fdsWash, mFDS, 0, 0.0022, 0);
      addM(f, fdsHex, mFDS, 0, 0.010, 0);
      addM(f, fdsShank, mFDS, 0, -0.015, 0);
      for (var t = 1; t <= 3; t++) addM(f, fdsThd, mFDS, 0, -0.008 * t, 0);
      addM(f, fdsTip, mFDS, 0, -0.036, 0, Math.PI, 0, 0);
      f.position.set(x, y, z);
      parent.add(f);
    }

    var gFR = new THREE.Group();
    for (var fi = 0; fi < FRONT_RX.length; fi++) makeFDS(gFR, FRONT_RX[fi], -0.110, -1.312);
    pushPart('rivet', gFR, [0, 0.86, -1.48]);

    var gRR = new THREE.Group();
    for (var rs = -1; rs <= 1; rs += 2) {
      for (var ri = 0; ri < REAR_RH.length; ri++) makeSPR(gRR, rs * REAR_RH[ri], 0.142, 1.372, 0);
    }
    pushPart('rivet', gRR, [0, 0.92, 1.54]);

    var sillZs = [-1.12, -0.96, -0.80], apronZs = [0.82, 0.96, 1.10];
    for (var s = -1; s <= 1; s += 2) {
      var gSR = new THREE.Group();
      for (var ah = 0; ah < 11; ah++) {
        var ang = (15 + ah * 15) * Math.PI / 180;
        makeSPR(gSR, s * 1.462, YW + Math.sin(ang) * 0.672, ZW - Math.cos(ang) * 0.672, s > 0 ? -Math.PI / 2 : Math.PI / 2);
      }
      for (var si = 0; si < 3; si++) {
        makeFDS(gSR, s * 1.218, -0.078, sillZs[si]);
        makeFDS(gSR, s * 1.418, 0.142, apronZs[si]);
      }
      pushPart('rivet', gSR, [s * 2.04, 1.08, 0.06]);
    }
  }

  buildFloor();
  buildRail(-1); buildRail(1);
  buildWheelhouse(-1); buildWheelhouse(1);
  buildTower(-1); buildTower(1);
  buildCrossMembers();
  buildGating();
  buildDatum();
  buildInserts();
  buildAdhesive();
  buildRivets();

  return parts;
};
