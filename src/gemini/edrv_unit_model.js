window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.edrv_unit = function (THREE) {
  'use strict';

  var parts = [];
  var PI = Math.PI, HP = PI / 2, TAU = PI * 2;
  var sin = Math.sin, cos = Math.cos;

  // Parallel shaft axes in YZ plane (shafts parallel to X; d12=0.550, d23=0.650)
  var A1 = { y: 0.02, z: 0.38 };   // Motor & Stage-1 input pinion
  var A2 = { y: -0.31, z: -0.06 }; // Intermediate countershaft & park gear
  var A3 = { y: -0.15, z: -0.69 }; // Differential & output axle
  var C1 = { x: -A1.z, y: A1.y };
  var C2 = { x: -A2.z, y: A2.y };
  var C3 = { x: -A3.z, y: A3.y };

  function mat(color, metalness, roughness) {
    return new THREE.MeshStandardMaterial({ color: color, metalness: metalness, roughness: roughness });
  }

  var M = {
    castAl: mat(0xb6bdc6, 0.78, 0.42),
    castAlDk: mat(0x8a929c, 0.76, 0.48),
    machAl: mat(0xd5dbe2, 0.88, 0.24),
    invBody: mat(0xa2aab4, 0.74, 0.36),
    steel: mat(0x9ca4ae, 0.90, 0.26),
    gear: mat(0x848e9a, 0.88, 0.30),
    dkSteel: mat(0x454c54, 0.76, 0.44),
    lam: mat(0x58606a, 0.78, 0.46),
    chrome: mat(0xdce2e8, 0.95, 0.14),
    copper: mat(0xc66936, 0.88, 0.28),
    cuBright: mat(0xd87e46, 0.90, 0.22),
    brass: mat(0xc29a46, 0.86, 0.30),
    hvOrange: mat(0xe65c18, 0.06, 0.48),
    rubber: mat(0x23272c, 0.05, 0.82),
    plastic: mat(0x2d3238, 0.08, 0.56),
    pcb: mat(0x1e5c42, 0.12, 0.50),
    peek: mat(0xd6be8a, 0.06, 0.60),
    cooler: mat(0xc2c8d0, 0.86, 0.30),
    magnet: mat(0x3a414a, 0.82, 0.36)
  };

  class HelixCurve extends THREE.Curve {
    constructor(radius, length, turns, phase) {
      super();
      this.radius = radius;
      this.length = length;
      this.turns = turns;
      this.phase = phase || 0;
    }
    getPoint(t, target) {
      var pt = target || new THREE.Vector3();
      var a = this.phase + t * TAU * this.turns;
      return pt.set(cos(a) * this.radius, t * this.length, sin(a) * this.radius);
    }
  }

  class FilletPipeCurve extends THREE.Curve {
    constructor(points, filletR) {
      super();
      this.segs = [];
      this.totalLen = 0;
      var pts = points.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); });
      var n = pts.length;
      if (n < 2) return;
      var curr = pts[0].clone();
      for (var i = 1; i < n - 1; i++) {
        var prev = pts[i - 1], mid = pts[i], next = pts[i + 1];
        var d1 = mid.clone().sub(prev), d2 = next.clone().sub(mid);
        var trim = Math.min(filletR, d1.length() * 0.42, d2.length() * 0.42);
        var pIn = mid.clone().addScaledVector(d1.normalize(), -trim);
        var pOut = mid.clone().addScaledVector(d2.normalize(), trim);
        var sl = curr.distanceTo(pIn);
        if (sl > 1e-4) {
          this.segs.push({ t: 0, a: curr.clone(), b: pIn.clone(), len: sl });
          this.totalLen += sl;
        }
        var al = Math.max((pIn.distanceTo(mid) + mid.distanceTo(pOut)) * 0.82, 1e-4);
        this.segs.push({ t: 1, a: pIn, b: mid.clone(), c: pOut, len: al });
        this.totalLen += al;
        curr = pOut.clone();
      }
      var endL = curr.distanceTo(pts[n - 1]);
      if (endL > 1e-4) {
        this.segs.push({ t: 0, a: curr, b: pts[n - 1].clone(), len: endL });
        this.totalLen += endL;
      }
    }
    getPoint(u, target) {
      var pt = target || new THREE.Vector3();
      if (!this.segs.length) return pt.set(0, 0, 0);
      var dist = Math.max(0, Math.min(1, u)) * this.totalLen;
      var acc = 0;
      for (var i = 0; i < this.segs.length; i++) {
        var s = this.segs[i];
        if (dist <= acc + s.len || i === this.segs.length - 1) {
          var f = Math.max(0, Math.min(1, (dist - acc) / Math.max(s.len, 1e-5)));
          if (s.t === 0) return pt.copy(s.a).lerp(s.b, f);
          var inv = 1 - f;
          return pt.set(0, 0, 0)
            .addScaledVector(s.a, inv * inv)
            .addScaledVector(s.b, 2 * inv * f)
            .addScaledVector(s.c, f * f);
        }
        acc += s.len;
      }
      return pt;
    }
  }

  // Geometry & placement helpers
  function G(x, y, z) {
    var g = new THREE.Group();
    if (x !== undefined) g.position.set(x, y, z);
    return g;
  }

  function addM(parent, geo, material, pos, rot, scale) {
    var m = new THREE.Mesh(geo, material);
    if (pos) m.position.set(pos[0], pos[1], pos[2]);
    if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
    if (scale) m.scale.set(scale[0], scale[1], scale[2]);
    parent.add(m);
    return m;
  }

  function B(p, w, h, d, m, pos, rot) {
    return addM(p, new THREE.BoxGeometry(w, h, d), m, pos, rot);
  }

  function C(p, rt, rb, h, s, m, pos, rot) {
    return addM(p, new THREE.CylinderGeometry(rt, rb, h, s), m, pos, rot);
  }

  function T(p, r, t, rs, ts, m, pos, rot, arc) {
    return addM(p, new THREE.TorusGeometry(r, t, rs, ts, arc !== undefined ? arc : TAU), m, pos, rot);
  }

  function radX(p, n, geo, m, pos, rot, a0, skip) {
    var base = a0 || 0;
    for (var i = 0; i < n; i++) {
      var a = base + (i / n) * TAU;
      if (skip && skip(a, i)) continue;
      var h = new THREE.Group();
      h.rotation.x = -a;
      addM(h, geo, m, pos, rot);
      p.add(h);
    }
  }

  var _v0 = new THREE.Vector3(), _v1 = new THREE.Vector3(), _vm = new THREE.Vector3();
  var _vd = new THREE.Vector3(), _vu = new THREE.Vector3(), _m4 = new THREE.Matrix4();

  function addBar(parent, p0, p1, w, h, material, upArr) {
    _v0.set(p0[0], p0[1], p0[2]);
    _v1.set(p1[0], p1[1], p1[2]);
    _vd.subVectors(_v1, _v0);
    var len = _vd.length();
    if (len < 1e-5) return null;
    _vm.addVectors(_v0, _v1).multiplyScalar(0.5);
    _vd.divideScalar(len);
    if (upArr) _vu.set(upArr[0], upArr[1], upArr[2]).normalize();
    else _vu.set(0, 1, 0);
    if (Math.abs(_vd.dot(_vu)) > 0.94) {
      _vu.set(1, 0, 0);
      if (Math.abs(_vd.dot(_vu)) > 0.94) _vu.set(0, 0, 1);
    }
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, len), material);
    m.position.copy(_vm);
    _m4.lookAt(_v1, _v0, _vu);
    m.quaternion.setFromRotationMatrix(_m4);
    parent.add(m);
    return m;
  }

  function makeLatheX(rxPairs, segs) {
    var pts = [];
    for (var i = 0; i < rxPairs.length; i++) {
      pts.push(new THREE.Vector2(Math.max(0.0001, rxPairs[i][0]), rxPairs[i][1]));
    }
    var g = new THREE.LatheGeometry(pts, segs || 20);
    g.rotateZ(-HP);
    return g;
  }

  function L(p, rxPairs, segs, m, pos, rot) {
    return addM(p, makeLatheX(rxPairs, segs), m, pos, rot);
  }

  function makeExtrudeX(shape, depth, bevel, steps, twistPerUnit, curveSegs) {
    var b = bevel || 0;
    var g = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.002, depth - b * 2),
      steps: steps || 1,
      bevelEnabled: b > 0,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 1,
      curveSegments: curveSegs || 10
    });
    if (b > 0) g.translate(0, 0, b);
    if (twistPerUnit) {
      var pos = g.attributes.position, half = depth * 0.5;
      for (var i = 0; i < pos.count; i++) {
        var vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
        var ang = (vz - half) * twistPerUnit, ca = cos(ang), sa = sin(ang);
        pos.setXY(i, vx * ca - vy * sa, vx * sa + vy * ca);
      }
      g.computeVertexNormals();
    }
    g.rotateY(HP);
    return g;
  }

  function extY(shape, depth, bSize, bThick, cs, rx) {
    var g = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: !!bSize,
      bevelSize: bSize || 0,
      bevelThickness: bThick || bSize || 0,
      bevelSegments: 1,
      curveSegments: cs || 8
    });
    if (rx) g.rotateX(rx);
    return g;
  }

  function makeRoundedRectShape(w, h, r) {
    var s = new THREE.Shape(), hw = w * 0.5, hh = h * 0.5;
    var rr = Math.min(r, hw * 0.48, hh * 0.48);
    s.moveTo(-hw + rr, -hh);
    s.lineTo(hw - rr, -hh); s.quadraticCurveTo(hw, -hh, hw, -hh + rr);
    s.lineTo(hw, hh - rr);  s.quadraticCurveTo(hw, hh, hw - rr, hh);
    s.lineTo(-hw + rr, hh); s.quadraticCurveTo(-hw, hh, -hw, hh - rr);
    s.lineTo(-hw, -hh + rr); s.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
    return s;
  }

  function makePolarShape(segs, rFn) {
    var s = new THREE.Shape();
    for (var i = 0; i < segs; i++) {
      var a = (i / segs) * TAU, r = rFn(a, i);
      var x = cos(a) * r, y = sin(a) * r;
      if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
    }
    s.closePath();
    return s;
  }

  function addHoleCircle(shape, cx, cy, r) {
    var p = new THREE.Path();
    p.absarc(cx, cy, r, 0, TAU, true);
    shape.holes.push(p);
  }

  function makeHullPoints(circles, arcSegs) {
    var n = circles.length, segs = arcSegs || 10, th = [];
    for (var i = 0; i < n; i++) {
      var a = circles[i], b = circles[(i + 1) % n];
      var dx = b.x - a.x, dy = b.y - a.y;
      var c = Math.max(-0.999, Math.min(0.999, (a.r - b.r) / Math.hypot(dx, dy)));
      th.push(Math.atan2(dy, dx) - Math.acos(c));
    }
    var out = [];
    for (var j = 0; j < n; j++) {
      var cur = circles[j], a0 = th[(j - 1 + n) % n], da = th[j] - a0;
      while (da <= 0) da += TAU;
      for (var k = 0; k <= segs; k++) {
        var ang = a0 + da * (k / segs);
        out.push([cur.x + cos(ang) * cur.r, cur.y + sin(ang) * cur.r]);
      }
    }
    return out;
  }

  function triHull(r1, r2, r3, segs) {
    return makeHullPoints([
      { x: C1.x, y: C1.y, r: r1 },
      { x: C2.x, y: C2.y, r: r2 },
      { x: C3.x, y: C3.y, r: r3 }
    ], segs || 10);
  }

  function biHull(r2, r3, segs) {
    return makeHullPoints([
      { x: C2.x, y: C2.y, r: r2 },
      { x: C3.x, y: C3.y, r: r3 }
    ], segs || 10);
  }

  function pointsToShape(pts) {
    var s = new THREE.Shape();
    s.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
    s.closePath();
    return s;
  }

  function addHullHole(shape, pts) {
    var p = new THREE.Path();
    p.moveTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    for (var i = pts.length - 2; i >= 0; i--) p.lineTo(pts[i][0], pts[i][1]);
    p.closePath();
    shape.holes.push(p);
  }

  // Reusable hex flange bolt
  var boltCache = {};
  function addBolt(parent, x, y, z, axis, dir, r, h, material) {
    var rr = r || 0.018, hh = h || 0.022;
    var key = rr.toFixed(4) + '_' + hh.toFixed(4);
    if (!boltCache[key]) {
      boltCache[key] = {
        head: new THREE.CylinderGeometry(rr * 0.92, rr, hh, 6),
        washer: new THREE.CylinderGeometry(rr * 1.38, rr * 1.42, hh * 0.28, 10)
      };
    }
    var g = boltCache[key], matB = material || M.steel, grp = G(x, y, z);
    var sign = dir >= 0 ? 1 : -1;
    addM(grp, g.washer, matB, [0, sign * hh * 0.14, 0]);
    addM(grp, g.head, matB, [0, sign * hh * 0.65, 0]);
    if (axis === 'x') grp.rotation.z = -HP;
    else if (axis === 'z') grp.rotation.x = HP;
    parent.add(grp);
    return grp;
  }

  function addBoltCircleX(parent, x, cy, cz, rad, count, dir, r, h, matB, startA) {
    var a0 = startA || 0;
    for (var i = 0; i < count; i++) {
      var a = a0 + (i / count) * TAU;
      addBolt(parent, x, cy + sin(a) * rad, cz + cos(a) * rad, 'x', dir, r, h, matB);
    }
  }

  // Precision chamfered spur / helical gear aligned along X
  function makeGear(opts) {
    var g = G(), Z = opts.teeth, rP = opts.rPitch;
    var rTip = rP + (opts.add || 0.018), rRoot = rP - (opts.ded || 0.020);
    var w = opts.width, bore = opts.bore || 0.06, matG = opts.mat || M.gear;
    var shape = new THREE.Shape(), step = TAU / Z;
    for (var i = 0; i < Z; i++) {
      var b = i * step;
      var a0 = b - step * 0.34, a1 = b - step * 0.17, a2 = b + step * 0.17, a3 = b + step * 0.34;
      if (i === 0) shape.moveTo(cos(a0) * rRoot, sin(a0) * rRoot);
      else shape.lineTo(cos(a0) * rRoot, sin(a0) * rRoot);
      shape.lineTo(cos(a1) * rTip, sin(a1) * rTip);
      shape.lineTo(cos(a2) * rTip, sin(a2) * rTip);
      shape.lineTo(cos(a3) * rRoot, sin(a3) * rRoot);
    }
    shape.closePath();

    var webR = opts.webR || 0, hubR = opts.hubR || 0;
    if (webR > 0) {
      addHoleCircle(shape, 0, 0, webR);
      addM(g, makeExtrudeX(shape, w, 0.005, opts.twist ? 2 : 1, opts.twist || 0, 6), matG, [-w * 0.5, 0, 0]);
      var webShape = new THREE.Shape();
      webShape.absarc(0, 0, webR + 0.012, 0, TAU, false);
      addHoleCircle(webShape, 0, 0, bore);
      if (opts.holes && opts.holeR) {
        var hRad = (webR + (hubR || bore)) * 0.52;
        for (var h = 0; h < opts.holes; h++) {
          var ha = (h / opts.holes) * TAU;
          addHoleCircle(webShape, cos(ha) * hRad, sin(ha) * hRad, opts.holeR);
        }
      }
      var webW = w * 0.42;
      addM(g, makeExtrudeX(webShape, webW, 0.003, 1, 0, 8), matG, [-webW * 0.5, 0, 0]);
      if (hubR > bore) {
        L(g, [
          [bore, -w * 0.54], [hubR - 0.006, -w * 0.54], [hubR, -w * 0.48],
          [hubR, w * 0.48], [hubR - 0.006, w * 0.54], [bore, w * 0.54], [bore, -w * 0.54]
        ], 16, matG);
      }
    } else {
      addHoleCircle(shape, 0, 0, bore);
      addM(g, makeExtrudeX(shape, w, 0.005, opts.twist ? 2 : 1, opts.twist || 0, 6), matG, [-w * 0.5, 0, 0]);
    }
    return g;
  }

  // Conical bevel gear along +Y
  function makeBevelGear(rBot, rTop, h, teeth, rBore, matG) {
    var g = G(), mG = matG || M.gear;
    addM(g, new THREE.LatheGeometry([
      new THREE.Vector2(rBore, 0), new THREE.Vector2(rBot, 0),
      new THREE.Vector2(rBot, h * 0.30), new THREE.Vector2(rTop, h),
      new THREE.Vector2(rBore, h), new THREE.Vector2(rBore, 0)
    ], 16), mG);
    var tLen = Math.hypot(rBot - rTop, h * 0.72) * 0.88;
    var tilt = Math.atan2(rBot - rTop, h * 0.70);
    var rMid = (rBot + rTop) * 0.5 + 0.004;
    var tGeo = new THREE.BoxGeometry((TAU * rMid / teeth) * 0.44, tLen, 0.016);
    for (var i = 0; i < teeth; i++) {
      var holder = G();
      holder.rotation.y = (i / teeth) * TAU;
      addM(holder, tGeo, mG, [0, h * 0.65, rMid], [-tilt, 0, 0]);
      g.add(holder);
    }
    return g;
  }

  // Deep-groove ball or tapered roller bearing along X
  function makeBearing(rIn, rOut, w, count, isTapered) {
    var g = G(), hw = w * 0.5;
    var ch = Math.min(0.006, (rOut - rIn) * 0.12);
    var tRace = (rOut - rIn) * 0.27, rMid = (rIn + rOut) * 0.5, rBall = (rOut - rIn) * 0.255;
    L(g, [
      [rIn, -hw], [rIn + tRace - ch, -hw], [rIn + tRace, -hw + ch],
      [rIn + tRace, -hw * 0.55], [rIn + tRace * 0.78, 0], [rIn + tRace, hw * 0.55],
      [rIn + tRace, hw - ch], [rIn + tRace - ch, hw], [rIn, hw], [rIn, -hw]
    ], 16, M.chrome);
    L(g, [
      [rOut - tRace, -hw + ch], [rOut - tRace + ch, -hw], [rOut - ch, -hw],
      [rOut, -hw + ch], [rOut, hw - ch], [rOut - ch, hw],
      [rOut - tRace + ch, hw], [rOut - tRace, hw - ch],
      [rOut - tRace, hw * 0.55], [rOut - tRace * 0.78, 0], [rOut - tRace, -hw * 0.55],
      [rOut - tRace, -hw + ch]
    ], 16, M.chrome);
    var n = count || 9;
    var elemGeo = isTapered
      ? new THREE.CylinderGeometry(rBall * 0.76, rBall * 0.96, w * 0.64, 8)
      : new THREE.SphereGeometry(rBall, 7, 5);
    for (var i = 0; i < n; i++) {
      var a = (i / n) * TAU;
      if (isTapered) {
        var holder = G();
        holder.rotation.x = -a;
        addM(holder, elemGeo, M.chrome, [0, 0, rMid], [0, 0, HP - 0.16]);
        g.add(holder);
      } else {
        addM(g, elemGeo, M.chrome, [0, sin(a) * rMid, cos(a) * rMid]);
      }
    }
    var cage = new THREE.TorusGeometry(rMid, rBall * 0.32, 6, 16);
    cage.rotateY(HP);
    addM(g, cage, M.brass, [isTapered ? hw * 0.25 : 0, 0, 0]);
    return g;
  }

  // Radial lip oil seal along X
  function makeOilSeal(rIn, rOut, w) {
    var g = G(), hw = w * 0.5;
    L(g, [
      [rOut - 0.012, -hw], [rOut, -hw], [rOut, hw],
      [rIn + 0.022, hw], [rIn + 0.022, hw - 0.010], [rOut - 0.012, hw - 0.010],
      [rOut - 0.012, -hw]
    ], 16, M.dkSteel);
    L(g, [
      [rIn, -hw * 0.75], [rOut - 0.013, -hw * 0.85], [rOut - 0.013, hw * 0.72],
      [rIn + 0.018, hw * 0.72], [rIn, hw * 0.15], [rIn + 0.008, -hw * 0.2], [rIn, -hw * 0.75]
    ], 16, M.rubber);
    var garter = new THREE.TorusGeometry(rIn + 0.014, 0.0045, 6, 14);
    garter.rotateY(HP);
    addM(g, garter, M.steel, [-hw * 0.28, 0, 0]);
    return g;
  }

  // Pipe with end flare nuts
  function addOilPipe(parent, pts, rTube, rFillet, matPipe) {
    var curve = new FilletPipeCurve(pts, rFillet || 0.06);
    addM(parent, new THREE.TubeGeometry(curve, 20, rTube, 8, false), matPipe || M.steel);
    var nutGeo = new THREE.CylinderGeometry(rTube * 1.9, rTube * 1.9, rTube * 2.4, 6);
    var ends = [[pts[0], pts[1]], [pts[pts.length - 1], pts[pts.length - 2]]];
    for (var i = 0; i < 2; i++) {
      var pA = new THREE.Vector3(ends[i][0][0], ends[i][0][1], ends[i][0][2]);
      var pB = new THREE.Vector3(ends[i][1][0], ends[i][1][1], ends[i][1][2]);
      var dir = pB.clone().sub(pA).normalize();
      var nut = new THREE.Mesh(nutGeo, M.brass);
      nut.position.copy(pA).addScaledVector(dir, rTube * 1.4);
      nut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      parent.add(nut);
    }
  }

  // 1. HOUSING PART A: Main Motor Barrel + Inverter Deck + Left Shaft Tunnel
  function buildMotorHousing() {
    var g = G(), xL = -1.04, xR = 0.30, xMid = (xL + xR) * 0.5, len = xR - xL;
    var barrel = G(0, A1.y, A1.z);
    L(barrel, [
      [0.566, xL], [0.715, xL], [0.720, xL + 0.010], [0.720, xL + 0.055],
      [0.662, xL + 0.068], [0.662, xR - 0.068], [0.720, xR - 0.055],
      [0.720, xR - 0.010], [0.715, xR], [0.566, xR], [0.566, xR - 0.055],
      [0.566, xL + 0.055], [0.566, xL]
    ], 28, M.castAl);

    var flGeo = makeLatheX([[0.566, 0], [0.716, 0], [0.716, 0.008], [0.566, 0.008], [0.566, 0]], 24);
    addM(barrel, flGeo, M.machAl, [xL - 0.002, 0, 0]);
    addM(barrel, flGeo, M.machAl, [xR - 0.006, 0, 0]);

    var cRib = makeLatheX([[0.658, -0.012], [0.684, -0.008], [0.684, 0.008], [0.658, 0.012], [0.658, -0.012]], 24);
    for (var ri = 0; ri < 7; ri++) addM(barrel, cRib, M.castAlDk, [xL + 0.14 + ri * 0.175, 0, 0]);
    radX(barrel, 14, new THREE.BoxGeometry(len - 0.14, 0.022, 0.036), M.castAl, [xMid, 0, 0.672], null, 0.12,
      function (a) { return sin(a) > 0.72; });
    radX(barrel, 6, new THREE.BoxGeometry(len - 0.12, 0.014, 0.016), M.machAl, [xMid, 0, 0.564]);

    for (var wi = 0; wi < 2; wi++) {
      var wx = wi === 0 ? -0.82 : 0.04;
      C(barrel, 0.052, 0.062, 0.11, 12, M.castAlDk, [wx, -0.26, 0.64], [HP + 0.36, 0, 0]);
      C(barrel, 0.032, 0.034, 0.09, 12, M.machAl, [wx, -0.29, 0.71], [HP + 0.36, 0, 0]);
    }
    g.add(barrel);

    // Top inverter mounting deck & cast support buttresses
    B(g, 1.32, 0.065, 1.12, M.castAl, [-0.36, 0.685, 0.31]);
    B(g, 1.30, 0.012, 1.10, M.machAl, [-0.36, 0.716, 0.31]);
    var buttShape = pointsToShape([[0, 0], [0.24, 0], [0.24, 0.30], [0.06, 0.30]]);
    var buttGeo = extY(buttShape, 0.032, 0.004, 0.004, 6);
    for (var bi = 0; bi < 5; bi++) {
      var bx = -0.94 + bi * 0.285;
      addM(g, buttGeo, M.castAlDk, [bx, 0.36, -0.22], [0, HP, 0]);
      addM(g, buttGeo, M.castAlDk, [bx + 0.032, 0.36, 0.84], [0, -HP, 0]);
    }

    // 3-phase busbar pass-through throat pocket
    B(g, 0.27, 0.04, 0.23, M.dkSteel, [0.165, 0.712, 0.47]);
    B(g, 0.23, 0.045, 0.19, M.rubber, [0.165, 0.715, 0.47]);

    // Rear integrated left half-shaft tunnel along A3
    var tun = G(0, A3.y, A3.z);
    L(tun, [
      [0.102, -1.22], [0.185, -1.22], [0.190, -1.16], [0.155, -1.10],
      [0.148, 0.22], [0.210, 0.26], [0.210, 0.30], [0.125, 0.30],
      [0.102, 0.20], [0.102, -1.08], [0.155, -1.08], [0.155, -1.22], [0.102, -1.22]
    ], 18, M.castAl);
    L(tun, [[0.156, -1.224], [0.186, -1.224], [0.186, -1.214], [0.156, -1.214], [0.156, -1.224]], 16, M.machAl);
    g.add(tun);

    // Structural bridge webs & lower truss tying tunnel A3 to barrel A1
    for (var ti = 0; ti < 4; ti++) {
      var tx = -0.96 + ti * 0.38;
      addBar(g, [tx, A1.y - 0.22, A1.z - 0.58], [tx, A3.y + 0.04, A3.z + 0.12], 0.046, 0.22, M.castAlDk, [0, 1, 0]);
      addBar(g, [tx, A1.y + 0.24, A1.z - 0.54], [tx, A3.y + 0.10, A3.z + 0.08], 0.036, 0.10, M.castAl, [0, 1, 0]);
    }
    addBar(g, [-0.96, A3.y - 0.10, A3.z + 0.06], [0.24, A3.y - 0.10, A3.z + 0.06], 0.04, 0.06, M.castAlDk, [0, 1, 0]);

    // 4 Subframe mounting lugs with rubber isolation bushings
    var mountPts = [[-0.94, -0.58, 0.80], [-0.94, -0.44, -0.58], [0.18, -0.58, 0.80], [0.18, -0.34, -0.84]];
    for (var mi = 0; mi < 4; mi++) {
      var mp = mountPts[mi], lug = G(mp[0], mp[1], mp[2]);
      C(lug, 0.085, 0.095, 0.14, 14, M.castAlDk, null, [0, 0, HP]);
      C(lug, 0.062, 0.062, 0.15, 14, M.rubber, null, [0, 0, HP]);
      C(lug, 0.036, 0.036, 0.165, 12, M.steel, null, [0, 0, HP]);
      g.add(lug);
    }
    addBoltCircleX(g, xR + 0.002, A1.y, A1.z, 0.692, 10, 1, 0.017, 0.022, M.steel, 0.2);
    return g;
  }

  // 2. HOUSING PART B: Motor NDE End-Bell & Resolver Dome Cap
  function buildMotorNdeCover() {
    var g = G(0, A1.y, A1.z);
    L(g, [
      [0.186, -1.16], [0.285, -1.16], [0.295, -1.14], [0.660, -1.11],
      [0.720, -1.09], [0.720, -1.04], [0.568, -1.04], [0.568, -1.07],
      [0.245, -1.07], [0.245, -1.03], [0.186, -1.03], [0.186, -1.16]
    ], 24, M.castAl);
    L(g, [[0.570, -1.044], [0.718, -1.044], [0.718, -1.038], [0.570, -1.038], [0.570, -1.044]], 24, M.machAl);
    radX(g, 10, new THREE.BoxGeometry(0.048, 0.024, 0.36), M.castAlDk, [-1.135, 0, 0.46]);

    // Removable resolver protective dome cap
    L(g, [
      [0.001, -1.345], [0.195, -1.345], [0.248, -1.315], [0.255, -1.185],
      [0.285, -1.180], [0.285, -1.158], [0.232, -1.158], [0.232, -1.298],
      [0.180, -1.320], [0.001, -1.320]
    ], 20, M.castAlDk);
    B(g, 0.018, 0.34, 0.024, M.castAl, [-1.350, 0, 0]);
    B(g, 0.018, 0.024, 0.34, M.castAl, [-1.350, 0, 0]);
    C(g, 0.055, 0.062, 0.024, 12, M.machAl, [-1.352, 0, 0], [0, 0, HP]);
    addBoltCircleX(g, -1.092, 0, 0, 0.690, 10, -1, 0.017, 0.024, M.steel, 0.15);
    addBoltCircleX(g, -1.182, 0, 0, 0.268, 6, -1, 0.013, 0.018, M.steel, 0.25);
    return g;
  }

  // 3. HOUSING PART C: Gearbox Inner Partition Housing (x = 0.30..0.68)
  function buildGearboxInnerHousing() {
    var g = G(), x0 = 0.30, xSplit = 0.68;
    var webShape = pointsToShape(triHull(0.280, 0.485, 0.568));
    addHoleCircle(webShape, C1.x, C1.y, 0.185);
    addHoleCircle(webShape, C2.x, C2.y, 0.158);
    addHoleCircle(webShape, C3.x, C3.y, 0.125);
    addM(g, makeExtrudeX(webShape, 0.065, 0.005, 1, 0, 8), M.castAl, [x0, 0, 0]);

    L(g, [[0.568, x0], [0.720, x0], [0.720, x0 + 0.048], [0.568, x0 + 0.048], [0.568, x0]], 24, M.castAl, [0, A1.y, A1.z]);

    var wallIn = triHull(0.218, 0.436, 0.520);
    var wallShape = pointsToShape(triHull(0.268, 0.476, 0.560));
    addHullHole(wallShape, wallIn);
    addM(g, makeExtrudeX(wallShape, xSplit - 0.36, 0.004, 1, 0, 8), M.castAl, [0.36, 0, 0]);

    var flOut = triHull(0.312, 0.520, 0.604);
    var flShape = pointsToShape(flOut);
    addHullHole(flShape, wallIn);
    addM(g, makeExtrudeX(flShape, 0.052, 0.004, 1, 0, 8), M.castAlDk, [xSplit - 0.052, 0, 0]);

    var faceShape = pointsToShape(flOut);
    addHullHole(faceShape, wallIn);
    addM(g, makeExtrudeX(faceShape, 0.006, 0, 1, 0, 8), M.machAl, [xSplit - 0.005, 0, 0]);

    // Internal bearing bosses on A1, A2, A3
    var bosses = [
      [A1, 0.185, 0.222, 0.31, 0.405],
      [A2, 0.158, 0.194, 0.34, 0.432],
      [A3, 0.188, 0.218, 0.42, 0.532]
    ];
    for (var bi = 0; bi < 3; bi++) {
      var bs = bosses[bi];
      L(g, [[bs[1], bs[3]], [bs[2], bs[3]], [bs[2], bs[4]], [bs[1], bs[4]], [bs[1], bs[3]]], 16, M.machAl, [0, bs[0].y, bs[0].z]);
    }
    L(g, [[0.125, 0.35], [0.248, 0.35], [0.218, 0.425], [0.188, 0.425], [0.125, 0.35]], 16, M.castAlDk, [0, A3.y, A3.z]);

    // Cast pillars & overhang deck supporting inverter
    addBar(g, [0.48, 0.25, 0.42], [0.52, 0.70, 0.62], 0.08, 0.08, M.castAlDk, [0, 0, 1]);
    addBar(g, [0.48, 0.38, -0.32], [0.52, 0.70, -0.14], 0.08, 0.08, M.castAlDk, [0, 0, 1]);
    B(g, 0.28, 0.048, 1.06, M.castAl, [0.44, 0.692, 0.31]);
    B(g, 0.26, 0.012, 1.04, M.machAl, [0.44, 0.716, 0.31]);

    for (var ri = 0; ri < 4; ri++) {
      var ang = -1.6 + ri * 0.55;
      B(g, 0.26, 0.022, 0.042, M.castAlDk, [0.50, A3.y + sin(ang) * 0.568, A3.z + cos(ang) * 0.568], [ang, 0, 0]);
    }
    // Oil sump drain boss & magnetic plug
    C(g, 0.056, 0.064, 0.045, 12, M.castAlDk, [0.52, -0.80, -0.06]);
    C(g, 0.028, 0.028, 0.032, 6, M.brass, [0.52, -0.835, -0.06]);
    return g;
  }

  // 4. HOUSING PART D: Gearbox Stepped Outer Cover (x = 0.68..1.18)
  function buildGearboxOuterCover() {
    var g = G(), xSplit = 0.68;
    var flShape = pointsToShape(triHull(0.312, 0.520, 0.604));
    addHullHole(flShape, triHull(0.218, 0.436, 0.520));
    addM(g, makeExtrudeX(flShape, 0.055, 0.004, 1, 0, 8), M.castAlDk, [xSplit, 0, 0]);

    var cav2 = biHull(0.242, 0.518);
    var stepShape = pointsToShape(triHull(0.268, 0.476, 0.560));
    addHullHole(stepShape, cav2);
    addM(g, makeExtrudeX(stepShape, 0.052, 0.005, 1, 0, 8), M.castAl, [0.733, 0, 0]);

    L(g, [
      [0.001, 0.785], [0.185, 0.785], [0.205, 0.745], [0.205, 0.630],
      [0.165, 0.630], [0.165, 0.735], [0.001, 0.735]
    ], 16, M.castAlDk, [0, A1.y, A1.z]);

    var wall2Out = biHull(0.285, 0.560);
    var wall2Shape = pointsToShape(wall2Out);
    addHullHole(wall2Shape, cav2);
    addM(g, makeExtrudeX(wall2Shape, 0.34, 0.004, 1, 0, 8), M.castAl, [0.78, 0, 0]);

    var endShape = pointsToShape(wall2Out);
    addHoleCircle(endShape, C3.x, C3.y, 0.156);
    addM(g, makeExtrudeX(endShape, 0.058, 0.006, 1, 0, 8), M.castAl, [1.115, 0, 0]);

    L(g, [
      [0.160, 1.005], [0.202, 1.005], [0.202, 1.175], [0.145, 1.195],
      [0.001, 1.195], [0.001, 1.115], [0.160, 1.115], [0.160, 1.005]
    ], 16, M.castAlDk, [0, A2.y, A2.z]);

    L(g, [
      [0.156, 1.12], [0.195, 1.12], [0.195, 1.00], [0.232, 1.00],
      [0.242, 1.18], [0.195, 1.205], [0.156, 1.205], [0.156, 1.12]
    ], 18, M.machAl, [0, A3.y, A3.z]);

    // External waffle stiffening ribs
    for (var wi = -2; wi <= 2; wi++) {
      B(g, 0.028, 0.022, 0.62, M.castAlDk, [1.182, A3.y + wi * 0.17, A3.z + 0.08]);
      B(g, 0.028, 0.64, 0.022, M.castAlDk, [1.182, A3.y - 0.04, A3.z + 0.06 + wi * 0.16]);
    }
    // Breather vent, oil fill plug, & park actuator boss
    C(g, 0.032, 0.036, 0.075, 10, M.steel, [0.95, 0.43, -0.64]);
    C(g, 0.044, 0.044, 0.032, 10, M.plastic, [0.95, 0.475, -0.64]);
    C(g, 0.036, 0.036, 0.024, 6, M.brass, [1.192, -0.45, -0.45], [0, 0, HP]);
    B(g, 0.24, 0.07, 0.24, M.machAl, [0.94, 0.02, 0.16], [0.58, 0, 0]);

    var boltHull = triHull(0.292, 0.500, 0.584, 6);
    var bStep = Math.max(1, Math.floor(boltHull.length / 14));
    for (var bi = 0; bi < boltHull.length; bi += bStep) {
      addBolt(g, xSplit + 0.056, boltHull[bi][1], -boltHull[bi][0], 'x', 1, 0.015, 0.022, M.steel);
    }
    return g;
  }

  // 5. STATOR: Slotted Lamination Stack + Hairpin Flat-Wire Copper Windings
  function buildStator() {
    var g = G(0, A1.y, A1.z);
    var x0 = -0.84, coreL = 0.90, rOut = 0.554, rIn = 0.340, rSlot = 0.482, slots = 36;
    var shape = makePolarShape(72, function (a) {
      var m6 = (a * 6 / TAU) % 1;
      return (m6 < 0.09 || m6 > 0.91) ? rOut + 0.009 : rOut;
    });
    var hole = new THREE.Path(), dp = TAU / slots;
    for (var s = slots - 1; s >= 0; s--) {
      var b = s * dp;
      var pts = [
        [rIn, b + dp * 0.46], [rIn, b + dp * 0.14], [rIn + 0.016, b + dp * 0.10],
        [rSlot, b + dp * 0.08], [rSlot, b - dp * 0.34], [rIn + 0.016, b - dp * 0.36]
      ];
      for (var p = 0; p < 6; p++) {
        var px = cos(pts[p][1]) * pts[p][0], py = sin(pts[p][1]) * pts[p][0];
        if (s === slots - 1 && p === 0) hole.moveTo(px, py); else hole.lineTo(px, py);
      }
    }
    hole.closePath();
    shape.holes.push(hole);
    addM(g, makeExtrudeX(shape, coreL, 0, 1, 0, 4), M.lam, [x0, 0, 0]);

    var clampGeo = makeLatheX([[0.494, -0.014], [0.556, -0.014], [0.556, 0.014], [0.494, 0.014], [0.494, -0.014]], 24);
    addM(g, clampGeo, M.dkSteel, [x0 - 0.008, 0, 0]);
    addM(g, clampGeo, M.dkSteel, [x0 + coreL + 0.008, 0, 0]);

    var grooveGeo = new THREE.TorusGeometry(rOut + 0.002, 0.004, 6, 24);
    grooveGeo.rotateY(HP);
    for (var gi = 1; gi <= 4; gi++) addM(g, grooveGeo, M.dkSteel, [x0 + (coreL * gi) / 5, 0, 0]);

    // Slot copper conductors, PEEK cuffs & double-layer hairpin crowns
    var rInLay = 0.382, rOutLay = 0.448, rMidLay = 0.415;
    var slotBarGeo = new THREE.BoxGeometry(coreL + 0.04, 0.022, 0.095);
    var linerGeo = new THREE.BoxGeometry(0.036, 0.030, 0.112);
    var crownGeo = new THREE.BoxGeometry(0.026, 0.018, 0.018);

    for (var k = 0; k < slots; k++) {
      var ak = (k - 0.13) * dp, sh = G();
      sh.rotation.x = -ak;
      addM(sh, slotBarGeo, M.copper, [x0 + coreL * 0.5, 0, rMidLay]);
      addM(sh, linerGeo, M.peek, [x0 - 0.012, 0, rMidLay]);
      addM(sh, linerGeo, M.peek, [x0 + coreL + 0.012, 0, rMidLay]);
      g.add(sh);

      var aApex = ak + dp * 1.65, aNext = ak + dp * 3.30;
      for (var side = -1; side <= 1; side += 2) {
        var xs = side < 0 ? x0 - 0.018 : x0 + coreL + 0.018;
        var xApex = xs + side * 0.132;
        var pApex = [xApex, sin(aApex) * rMidLay, cos(aApex) * rMidLay];
        addBar(g, [xs, sin(ak) * rInLay, cos(ak) * rInLay], pApex, 0.015, 0.026, M.copper,
          [0, sin((ak + aApex) * 0.5), cos((ak + aApex) * 0.5)]);
        addBar(g, [xs, sin(aNext) * rOutLay, cos(aNext) * rOutLay], pApex, 0.015, 0.026, M.cuBright,
          [0, sin((aNext + aApex) * 0.5), cos((aNext + aApex) * 0.5)]);
        if (side < 0) addM(g, crownGeo, M.cuBright, [xApex - 0.014, pApex[1], pApex[2]], [-aApex, 0, 0]);
      }
    }

    // DE-end 3-phase collector bus rings, PEEK combs & U/V/W terminal lead tabs
    var ringRadii = [0.495, 0.455, 0.415, 0.375];
    for (var ri = 0; ri < 4; ri++) {
      var ringG = new THREE.TorusGeometry(ringRadii[ri], 0.011, 6, 20, ri === 3 ? TAU : TAU * 0.68);
      ringG.rotateY(HP);
      addM(g, ringG, ri === 3 ? M.copper : M.cuBright, [x0 + coreL + 0.155 + (ri % 2) * 0.026, 0, 0], [ri * 0.35, 0, 0]);
    }
    radX(g, 4, new THREE.BoxGeometry(0.056, 0.032, 0.145), M.peek, [x0 + coreL + 0.168, 0, 0.435], null, 0.4);
    for (var pi = 0; pi < 3; pi++) {
      var tx = 0.09 + pi * 0.075;
      addBar(g, [x0 + coreL + 0.15, 0.44, 0.09], [tx, 0.48, 0.09], 0.018, 0.026, M.cuBright);
      B(g, 0.032, 0.11, 0.014, M.cuBright, [tx, 0.535, 0.09]);
      C(g, 0.014, 0.014, 0.026, 6, M.brass, [tx, 0.565, 0.09], [HP, 0, 0]);
    }
    return g;
  }

  // 6. ROTOR: Laminated V-Magnet Core + End Balancing Plates + Hollow Shaft
  function buildRotor() {
    var g = G(0, A1.y, A1.z), x0 = -0.83, coreL = 0.88, rOut = 0.324, poles = 8;
    var shape = makePolarShape(64, function (a) {
      var m8 = (a * poles / TAU) % 1;
      return (m8 < 0.06 || m8 > 0.94) ? rOut - 0.010 : rOut;
    });
    addHoleCircle(shape, 0, 0, 0.105);
    addM(g, makeExtrudeX(shape, coreL, 0.004, 1, 0, 6), M.lam, [x0, 0, 0]);

    var seamGeo = new THREE.TorusGeometry(rOut + 0.001, 0.003, 6, 20);
    seamGeo.rotateY(HP);
    for (var si = 1; si <= 5; si++) addM(g, seamGeo, M.dkSteel, [x0 + (coreL * si) / 6, 0, 0]);

    // 8-pole V-shaped embedded permanent magnets & flux barriers
    var magGeo = new THREE.BoxGeometry(coreL + 0.012, 0.022, 0.088);
    var barGeo = new THREE.BoxGeometry(coreL + 0.015, 0.016, 0.032);
    for (var p = 0; p < poles; p++) {
      var ph = G();
      ph.rotation.x = -((p / poles) * TAU + PI / poles);
      for (var sg = -1; sg <= 1; sg += 2) {
        addM(ph, magGeo, M.magnet, [x0 + coreL * 0.5, sg * 0.044, 0.238], [sg * 0.46, 0, 0]);
        addM(ph, barGeo, M.rubber, [x0 + coreL * 0.5, sg * 0.088, 0.278], [sg * 0.46, 0, 0]);
      }
      g.add(ph);
    }

    var endPlateGeo = makeLatheX([
      [0.105, -0.014], [0.305, -0.014], [0.312, -0.006], [0.312, 0.008],
      [0.302, 0.014], [0.105, 0.014], [0.105, -0.014]
    ], 20);
    addM(g, endPlateGeo, M.machAl, [x0 - 0.015, 0, 0]);
    addM(g, endPlateGeo, M.machAl, [x0 + coreL + 0.015, 0, 0]);

    var drillGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.012, 8);
    for (var di = 0; di < 6; di++) {
      var da = di * 0.42 + 0.2;
      addM(g, drillGeo, M.dkSteel, [x0 - 0.025, sin(da) * 0.25, cos(da) * 0.25], [0, 0, HP]);
      addM(g, drillGeo, M.dkSteel, [x0 + coreL + 0.025, sin(da + 2.1) * 0.25, cos(da + 2.1) * 0.25], [0, 0, HP]);
    }

    L(g, [
      [0.036, -1.26], [0.056, -1.26], [0.056, -1.16], [0.085, -1.14],
      [0.085, -0.99], [0.108, -0.97], [0.108, 0.12], [0.085, 0.14],
      [0.085, 0.40], [0.072, 0.42], [0.044, 0.42], [0.044, -1.22], [0.036, -1.26]
    ], 20, M.steel);
    radX(g, 16, new THREE.BoxGeometry(0.072, 0.009, 0.010), M.chrome, [0.378, 0, 0.086]);
    L(g, [[0.086, -0.99], [0.126, -0.99], [0.126, -0.95], [0.086, -0.95], [0.086, -0.99]], 12, M.dkSteel);
    return g;
  }

  // 7. GEARBOX: Two-Stage Helical Reduction Gearset + Park Ratchet Gear
  function buildGearbox() {
    var g = G();
    var ang12 = Math.atan2(A2.y - A1.y, -(A2.z - A1.z));
    var ang23 = Math.atan2(A3.y - A2.y, -(A3.z - A2.z));

    // Axis 1: Input Pinion Shaft & Stage-1 Drive Pinion
    var inGrp = G(0, A1.y, A1.z);
    L(inGrp, [
      [0.056, 0.34], [0.110, 0.34], [0.110, 0.42], [0.095, 0.43],
      [0.095, 0.61], [0.075, 0.62], [0.075, 0.725], [0.042, 0.725],
      [0.042, 0.42], [0.056, 0.34]
    ], 16, M.steel);
    var g1 = makeGear({ teeth: 19, rPitch: 0.155, add: 0.017, ded: 0.019, width: 0.132, bore: 0.094, twist: 0.72 });
    g1.position.x = 0.495; g1.rotation.x = ang12;
    inGrp.add(g1); g.add(inGrp);

    // Axis 2: Intermediate Countershaft + Stage-1 Driven + Stage-2 Pinion + Park Gear
    var midGrp = G(0, A2.y, A2.z);
    L(midGrp, [
      [0.032, 0.34], [0.070, 0.34], [0.070, 0.43], [0.098, 0.44],
      [0.098, 0.68], [0.092, 0.69], [0.092, 0.99], [0.070, 1.00],
      [0.070, 1.10], [0.032, 1.10], [0.032, 0.34]
    ], 16, M.steel);

    var g2 = makeGear({
      teeth: 48, rPitch: 0.395, add: 0.017, ded: 0.019, width: 0.132,
      bore: 0.096, webR: 0.328, hubR: 0.145, holes: 6, holeR: 0.056, twist: -0.72
    });
    g2.position.x = 0.495; g2.rotation.x = ang12 + PI - PI / 48;
    midGrp.add(g2);

    var g3 = makeGear({ teeth: 18, rPitch: 0.170, add: 0.019, ded: 0.021, width: 0.144, bore: 0.091, twist: 0.65 });
    g3.position.x = 0.785; g3.rotation.x = ang23;
    midGrp.add(g3);

    // Parking Lock Ratchet Gear (14 notches)
    var pkShape = new THREE.Shape(), pN = 14, pStep = TAU / pN;
    for (var pi = 0; pi < pN; pi++) {
      var pb = pi * pStep;
      var pts = [[0.174, pb - pStep * 0.28], [0.214, pb - pStep * 0.20], [0.214, pb + pStep * 0.20], [0.174, pb + pStep * 0.28]];
      for (var pp = 0; pp < 4; pp++) {
        var vx = cos(pts[pp][1]) * pts[pp][0], vy = sin(pts[pp][1]) * pts[pp][0];
        if (pi === 0 && pp === 0) pkShape.moveTo(vx, vy); else pkShape.lineTo(vx, vy);
      }
    }
    pkShape.closePath();
    addHoleCircle(pkShape, 0, 0, 0.092);
    var pkMesh = addM(midGrp, makeExtrudeX(pkShape, 0.066, 0.004, 1, 0, 4), M.dkSteel, [0.908, 0, 0]);
    pkMesh.rotation.x = Math.atan2(0.24, -0.18) + PI / pN;

    var clipGeo = new THREE.TorusGeometry(0.102, 0.006, 6, 14);
    clipGeo.rotateY(HP);
    addM(midGrp, clipGeo, M.dkSteel, [0.64, 0, 0]);
    addM(midGrp, clipGeo, M.dkSteel, [0.885, 0, 0]);
    g.add(midGrp);

    // Axis 3: Stage-2 Final Drive Ring Gear (51T)
    var ringGrp = G(0, A3.y, A3.z);
    var g4 = makeGear({
      teeth: 51, rPitch: 0.480, add: 0.019, ded: 0.021, width: 0.144,
      bore: 0.295, webR: 0.415, hubR: 0.345, holes: 12, holeR: 0.016, twist: -0.65
    });
    g4.position.x = 0.785; g4.rotation.x = ang23 + PI - PI / 51;
    ringGrp.add(g4); g.add(ringGrp);
    return g;
  }

  // 8. DIFF: Open Differential Carrier Cage + Spider Pin + 4 Bevel Gears
  function buildDifferential() {
    var g = G(0, A3.y, A3.z);
    L(g, [
      [0.076, 0.43], [0.110, 0.43], [0.110, 0.56], [0.175, 0.59],
      [0.248, 0.64], [0.342, 0.665], [0.342, 0.712], [0.242, 0.712],
      [0.210, 0.645], [0.145, 0.615], [0.076, 0.615], [0.076, 0.43]
    ], 20, M.dkSteel);
    L(g, [
      [0.076, 0.905], [0.155, 0.905], [0.215, 0.880], [0.246, 0.880],
      [0.246, 0.925], [0.178, 0.965], [0.110, 0.985], [0.110, 1.09],
      [0.076, 1.09], [0.076, 0.905]
    ], 20, M.dkSteel);

    var archGeo = new THREE.BoxGeometry(0.195, 0.088, 0.145);
    var wGeo = new THREE.CylinderGeometry(0.068, 0.076, 0.012, 12);
    for (var ai = -1; ai <= 1; ai += 2) {
      addM(g, archGeo, M.dkSteel, [0.79, ai * 0.215, 0]);
      C(g, 0.056, 0.062, 0.065, 12, M.castAlDk, [0.79, ai * 0.238, 0]);
      addM(g, wGeo, M.brass, [0.79, ai * 0.156, 0]);
      var pGear = makeBevelGear(0.074, 0.044, 0.056, 10, 0.029);
      pGear.position.set(0.79, ai * 0.145, 0);
      if (ai > 0) pGear.rotation.x = PI;
      g.add(pGear);
    }

    addBoltCircleX(g, 0.664, 0, 0, 0.312, 12, -1, 0.015, 0.022, M.steel, 0.12);
    C(g, 0.028, 0.028, 0.44, 12, M.chrome, [0.79, 0, 0]);
    C(g, 0.008, 0.008, 0.09, 8, M.steel, [0.79, 0.21, 0], [0, 0, HP]);

    var sLeft = makeBevelGear(0.106, 0.068, 0.068, 14, 0.062);
    sLeft.position.set(0.652, 0, 0); sLeft.rotation.z = -HP; g.add(sLeft);
    var sRight = makeBevelGear(0.106, 0.068, 0.068, 14, 0.062);
    sRight.position.set(0.928, 0, 0); sRight.rotation.z = HP; g.add(sRight);
    return g;
  }

  // 9. OUTPUT: Left & Right Half-Shaft Output Flanges, Tulip Cups & Oil Seals
  function buildOutputSide(isLeft) {
    var g = G(0, A3.y, A3.z), dir = isLeft ? -1 : 1;
    var xSeal = isLeft ? -1.21 : 1.155, xCup = isLeft ? -1.26 : 1.20;
    var seal = makeOilSeal(0.074, 0.154, 0.054);
    seal.position.x = xSeal;
    if (isLeft) seal.rotation.y = PI;
    g.add(seal);

    var spGeo = new THREE.BoxGeometry(0.082, 0.009, 0.009);
    if (isLeft) {
      L(g, [
        [0.001, -1.27], [0.073, -1.27], [0.073, -1.07], [0.064, -1.04],
        [0.064, 0.62], [0.058, 0.63], [0.058, 0.72], [0.001, 0.72]
      ], 16, M.steel);
      radX(g, 12, spGeo, M.chrome, [0.675, 0, 0.059]);
      L(g, [[0.064, -0.42], [0.086, -0.42], [0.086, -0.34], [0.064, -0.34], [0.064, -0.42]], 14, M.rubber);
    } else {
      L(g, [[0.001, 0.86], [0.058, 0.86], [0.058, 0.96], [0.073, 0.98], [0.073, 1.21], [0.001, 1.21]], 16, M.steel);
      radX(g, 12, spGeo, M.chrome, [0.905, 0, 0.059]);
    }

    // Dust slinger shield & CV tulip cup
    L(g, [
      [0.074, 0], [0.172, 0], [0.184, -dir * 0.028], [0.174, -dir * 0.028],
      [0.162, 0.008 * dir], [0.074, 0.008 * dir], [0.074, 0]
    ], 18, M.dkSteel, [xCup - dir * 0.014, 0, 0]);
    L(g, [
      [0.001, 0], [0.095, 0], [0.185, dir * 0.048], [0.212, dir * 0.055],
      [0.212, dir * 0.145], [0.198, dir * 0.155], [0.148, dir * 0.155],
      [0.142, dir * 0.055], [0.001, dir * 0.055]
    ], 20, M.machAl, [xCup, 0, 0]);
    addBoltCircleX(g, xCup + dir * 0.156, 0, 0, 0.178, 6, dir, 0.014, 0.022, M.dkSteel, 0.25);
    C(g, 0.048, 0.052, 0.028, 6, M.steel, [xCup + dir * 0.070, 0, 0], [0, 0, HP]);
    C(g, 0.068, 0.068, 0.010, 12, M.brass, [xCup + dir * 0.058, 0, 0], [0, 0, HP]);
    return g;
  }

  // 10. INVERTER PART A: Base Housing + Pin-Fin Cold Plate + Power Electronics
  function buildInverterBase() {
    var g = G(), cx = -0.22, cz = 0.31, wX = 1.56, dZ = 1.12, yBot = 0.722;
    addM(g, extY(makeRoundedRectShape(wX, dZ, 0.09), 0.048, 0.005, 0.005, 8, HP), M.invBody, [cx, yBot + 0.052, cz]);

    // Pin-fin liquid cooling plate underneath
    B(g, 1.16, 0.016, 0.76, M.machAl, [cx, yBot + 0.004, cz]);
    var pinGeo = new THREE.BoxGeometry(0.022, 0.022, 0.022);
    for (var px = 0; px < 9; px++) {
      for (var pz = 0; pz < 6; pz++) {
        addM(g, pinGeo, M.machAl, [cx - 0.48 + px * 0.12, yBot - 0.009, cz - 0.28 + pz * 0.112]);
      }
    }

    // Hollow outer side walls
    var wallShape = makeRoundedRectShape(wX, dZ, 0.09);
    wallShape.holes.push(new THREE.Path(makeRoundedRectShape(wX - 0.10, dZ - 0.10, 0.05).getPoints(8).reverse()));
    addM(g, extY(wallShape, 0.295, 0.004, 0.004, 8, -HP), M.invBody, [cx, yBot + 0.052, cz]);

    // External cooling fins
    var finGeo = new THREE.BoxGeometry(0.020, 0.22, 0.036);
    for (var fi = 0; fi < 11; fi++) {
      var fx = cx - 0.60 + fi * 0.12;
      addM(g, finGeo, M.castAlDk, [fx, yBot + 0.19, cz + dZ * 0.5 + 0.016]);
      addM(g, finGeo, M.castAlDk, [fx, yBot + 0.19, cz - dZ * 0.5 - 0.016]);
    }

    // 8 perimeter mounting ear lugs & M8 bolts
    var earX = [-0.96, -0.46, 0.06, 0.50], earZ = [0.90, -0.28];
    for (var ez = 0; ez < 2; ez++) {
      for (var ex = 0; ex < 4; ex++) {
        C(g, 0.044, 0.050, 0.055, 10, M.castAlDk, [earX[ex], yBot + 0.030, earZ[ez]]);
        addBolt(g, earX[ex], yBot + 0.058, earZ[ez], 'y', 1, 0.015, 0.022, M.steel);
      }
    }

    // Coolant spigots & 24-pin LV signal header
    for (var si = 0; si < 2; si++) {
      var sx = cx - 0.50 + si * 0.24;
      C(g, 0.038, 0.044, 0.09, 12, M.machAl, [sx, yBot + 0.12, cz + dZ * 0.5 + 0.055], [HP, 0, 0]);
      T(g, 0.040, 0.007, 6, 12, M.machAl, [sx, yBot + 0.12, cz + dZ * 0.5 + 0.088]);
    }
    B(g, 0.24, 0.11, 0.095, M.plastic, [cx + 0.34, yBot + 0.21, cz + dZ * 0.5 + 0.052]);
    B(g, 0.20, 0.072, 0.04, M.rubber, [cx + 0.34, yBot + 0.21, cz + dZ * 0.5 + 0.092]);
    var pinS = new THREE.BoxGeometry(0.008, 0.008, 0.026);
    for (var lpi = 0; lpi < 6; lpi++) {
      addM(g, pinS, M.brass, [cx + 0.27 + lpi * 0.028, yBot + 0.225, cz + dZ * 0.5 + 0.095]);
      addM(g, pinS, M.brass, [cx + 0.27 + lpi * 0.028, yBot + 0.195, cz + dZ * 0.5 + 0.095]);
    }

    // DC-Link film capacitor & 3 SiC/IGBT half-bridge power modules
    B(g, 0.62, 0.135, 0.84, M.plastic, [-0.54, yBot + 0.125, cz]);
    B(g, 0.58, 0.012, 0.78, M.peek, [-0.54, yBot + 0.195, cz]);
    B(g, 0.055, 0.016, 0.72, M.cuBright, [-0.26, yBot + 0.204, cz]);
    for (var mi = 0; mi < 3; mi++) {
      var mz = cz - 0.27 + mi * 0.27;
      B(g, 0.42, 0.018, 0.21, M.cuBright, [0.16, yBot + 0.064, mz]);
      B(g, 0.36, 0.048, 0.18, M.plastic, [0.16, yBot + 0.095, mz]);
      B(g, 0.28, 0.010, 0.13, M.peek, [0.16, yBot + 0.122, mz]);
      B(g, 0.11, 0.010, 0.036, M.cuBright, [-0.08, yBot + 0.120, mz - 0.04]);
      B(g, 0.11, 0.010, 0.036, M.cuBright, [-0.08, yBot + 0.120, mz + 0.04]);
      B(g, 0.09, 0.010, 0.052, M.cuBright, [0.38, yBot + 0.120, mz]);
      addBolt(g, 0.34, yBot + 0.124, mz, 'y', 1, 0.011, 0.014, M.brass);
    }

    // Gate-Driver & MCU Control PCB on brass standoffs
    var yPcb = yBot + 0.262;
    B(g, 1.36, 0.016, 0.90, M.pcb, [cx, yPcb, cz]);
    var standoffs = [[-0.84, 0.72], [-0.84, -0.10], [0.40, 0.72], [0.40, -0.10], [-0.22, 0.31]];
    for (var sti = 0; sti < 5; sti++) {
      C(g, 0.016, 0.016, 0.065, 6, M.brass, [standoffs[sti][0], yPcb - 0.040, standoffs[sti][1]]);
      addBolt(g, standoffs[sti][0], yPcb + 0.008, standoffs[sti][1], 'y', 1, 0.010, 0.012, M.steel);
    }
    B(g, 0.16, 0.016, 0.16, M.plastic, [-0.58, yPcb + 0.015, cz + 0.18]);
    B(g, 0.18, 0.006, 0.18, M.chrome, [-0.58, yPcb + 0.009, cz + 0.18]);
    for (var gi = 0; gi < 3; gi++) {
      var gz = cz - 0.26 + gi * 0.26;
      B(g, 0.11, 0.016, 0.09, M.plastic, [0.10, yPcb + 0.015, gz]);
      B(g, 0.11, 0.038, 0.11, M.dkSteel, [-0.14, yPcb + 0.026, gz]);
      B(g, 0.075, 0.022, 0.125, M.copper, [-0.14, yPcb + 0.022, gz]);
    }
    var capGeo = new THREE.CylinderGeometry(0.030, 0.030, 0.052, 10);
    var capTop = new THREE.CylinderGeometry(0.026, 0.026, 0.008, 10);
    for (var ci = 0; ci < 4; ci++) {
      addM(g, capGeo, M.machAl, [-0.74 + ci * 0.095, yPcb + 0.032, cz - 0.25]);
      addM(g, capTop, M.dkSteel, [-0.74 + ci * 0.095, yPcb + 0.059, cz - 0.25]);
    }
    T(g, 0.068, 0.022, 8, 14, M.copper, [-0.74, yPcb + 0.032, cz + 0.18], [HP, 0, 0]);
    return g;
  }

  // 11. INVERTER PART B: Top Die-Cast EMI Shield Cover + Seal Gasket + Bolts
  function buildInverterCover() {
    var g = G(), cx = -0.22, cz = 0.31, wX = 1.56, dZ = 1.12, yBase = 1.072;
    var gOut = makeRoundedRectShape(wX - 0.02, dZ - 0.02, 0.085);
    gOut.holes.push(new THREE.Path(makeRoundedRectShape(wX - 0.09, dZ - 0.09, 0.055).getPoints(8).reverse()));
    addM(g, extY(gOut, 0.012, 0, 0, 8, -HP), M.rubber, [cx, yBase - 0.004, cz]);

    addM(g, extY(makeRoundedRectShape(wX, dZ, 0.09), 0.055, 0.014, 0.012, 8, -HP), M.invBody, [cx, yBase + 0.012, cz]);
    addM(g, extY(makeRoundedRectShape(wX - 0.24, dZ - 0.24, 0.06), 0.038, 0.010, 0.008, 8, -HP), M.castAl, [cx, yBase + 0.068, cz]);

    for (var ri = -2; ri <= 2; ri++) B(g, 1.16, 0.018, 0.024, M.castAlDk, [cx, yBase + 0.118, cz + ri * 0.165]);
    for (var rj = -3; rj <= 3; rj++) B(g, 0.024, 0.016, 0.72, M.castAlDk, [cx + rj * 0.18, yBase + 0.116, cz]);

    // Service access hatch cover + 4 bolts
    B(g, 0.28, 0.020, 0.22, M.castAlDk, [cx + 0.42, yBase + 0.122, cz + 0.18]);
    var hb = [[0.32, 0.11], [0.52, 0.11], [0.32, 0.25], [0.52, 0.25]];
    for (var hi = 0; hi < 4; hi++) addBolt(g, cx + hb[hi][0], yBase + 0.132, cz + hb[hi][1], 'y', 1, 0.010, 0.014, M.steel);

    var coverBolts = [
      [-0.92, 0.81], [-0.45, 0.81], [0.02, 0.81], [0.48, 0.81],
      [-0.92, -0.19], [-0.45, -0.19], [0.02, -0.19], [0.48, -0.19],
      [-0.94, 0.12], [-0.94, 0.50], [0.50, 0.12], [0.50, 0.50]
    ];
    for (var bi = 0; bi < 12; bi++) addBolt(g, coverBolts[bi][0], yBase + 0.072, coverBolts[bi][1], 'y', 1, 0.012, 0.016, M.steel);
    return g;
  }

  // 12. HVBUS PART A: 3-Phase AC Copper Busbars + PEEK Bulkhead + Current Sensor
  function buildAcBusbars() {
    var g = G();
    B(g, 0.28, 0.056, 0.22, M.peek, [0.165, 0.70, 0.47]);
    B(g, 0.32, 0.018, 0.26, M.castAlDk, [0.165, 0.732, 0.47]);
    B(g, 0.30, 0.012, 0.24, M.hvOrange, [0.165, 0.720, 0.47]);
    var fb = [[0.03, 0.37], [0.30, 0.37], [0.03, 0.57], [0.30, 0.57]];
    for (var fi = 0; fi < 4; fi++) addBolt(g, fb[fi][0], 0.742, fb[fi][1], 'y', 1, 0.011, 0.014, M.steel);

    B(g, 0.27, 0.058, 0.12, M.plastic, [0.165, 0.795, 0.47]);
    B(g, 0.055, 0.032, 0.045, M.plastic, [0.31, 0.80, 0.47]);

    for (var i = 0; i < 3; i++) {
      var bx = 0.09 + i * 0.075, zInv = 0.04 + i * 0.27;
      B(g, 0.034, 0.27, 0.016, M.cuBright, [bx, 0.695, 0.47]);
      C(g, 0.017, 0.017, 0.012, 10, M.brass, [bx, 0.585, 0.486], [HP, 0, 0]);
      C(g, 0.013, 0.013, 0.018, 6, M.steel, [bx, 0.585, 0.498], [HP, 0, 0]);
      addBar(g, [bx, 0.825, 0.47], [0.38, 0.842, zInv], 0.030, 0.014, M.cuBright, [0, 1, 0]);
      B(g, 0.046, 0.014, 0.044, M.cuBright, [0.38, 0.842, zInv]);
      addBolt(g, 0.38, 0.848, zInv, 'y', 1, 0.011, 0.014, M.brass);
      B(g, 0.054, 0.042, 0.068, M.dkSteel, [bx, 0.795, 0.47]);
    }
    B(g, 0.012, 0.14, 0.085, M.hvOrange, [0.1275, 0.65, 0.47]);
    B(g, 0.012, 0.14, 0.085, M.hvOrange, [0.2025, 0.65, 0.47]);
    return g;
  }

  // 13. HVBUS PART B: HV DC+/DC- Orange Shielded Connector & Laminated DC Bars
  function buildHvDcInterface() {
    var g = G(), xWall = -1.00, yMid = 0.92, zMid = 0.31;
    B(g, 0.028, 0.22, 0.38, M.machAl, [xWall - 0.014, yMid, zMid]);
    var flBolts = [[-0.08, -0.15], [-0.08, 0.15], [0.08, -0.15], [0.08, 0.15]];
    for (var bi = 0; bi < 4; bi++) addBolt(g, xWall - 0.028, yMid + flBolts[bi][0], zMid + flBolts[bi][1], 'x', -1, 0.011, 0.014, M.steel);

    B(g, 0.14, 0.165, 0.31, M.hvOrange, [xWall - 0.095, yMid, zMid]);
    B(g, 0.08, 0.032, 0.26, M.dkSteel, [xWall - 0.08, yMid + 0.095, zMid]);
    B(g, 0.045, 0.038, 0.055, M.hvOrange, [xWall - 0.11, yMid + 0.105, zMid]);
    C(g, 0.022, 0.024, 0.075, 10, M.plastic, [xWall - 0.165, yMid + 0.045, zMid], [0, 0, HP]);

    for (var s = -1; s <= 1; s += 2) {
      var zc = zMid + s * 0.082;
      C(g, 0.056, 0.060, 0.095, 14, M.hvOrange, [xWall - 0.18, yMid - 0.008, zc], [0, 0, HP]);
      for (var ri = 0; ri < 3; ri++) {
        T(g, 0.042 - ri * 0.004, 0.010, 6, 12, M.rubber, [xWall - 0.235 - ri * 0.022, yMid - 0.008, zc], [0, HP, 0]);
      }
      var cCurve = new FilletPipeCurve([
        [xWall - 0.27, yMid - 0.008, zc],
        [xWall - 0.42, yMid - 0.018, zc + s * 0.02],
        [xWall - 0.50, yMid - 0.10, zc + s * 0.05]
      ], 0.07);
      addM(g, new THREE.TubeGeometry(cCurve, 14, 0.028, 8, false), M.hvOrange);
      C(g, 0.024, 0.024, 0.036, 10, M.chrome, [xWall - 0.50, yMid - 0.115, zc + s * 0.05]);
    }

    // Internal laminated DC+ / DC- copper busbars
    B(g, 0.32, 0.014, 0.19, M.cuBright, [xWall + 0.16, yMid - 0.015, zMid]);
    B(g, 0.33, 0.008, 0.21, M.peek, [xWall + 0.16, yMid, zMid]);
    B(g, 0.32, 0.014, 0.19, M.copper, [xWall + 0.16, yMid + 0.015, zMid]);
    addBolt(g, xWall + 0.28, yMid + 0.022, zMid - 0.055, 'y', 1, 0.012, 0.014, M.brass);
    addBolt(g, xWall + 0.28, yMid + 0.022, zMid + 0.055, 'y', 1, 0.012, 0.014, M.brass);
    return g;
  }

  // 14. OILPUMP PART A: Electric Oil Pump + Cartridge Oil Filter + Manifold
  function buildOilPumpAndFilter() {
    var g = G();
    var pGrp = G(0.18, -0.74, 0.66);
    L(pGrp, [
      [0.001, -0.18], [0.105, -0.18], [0.118, -0.16], [0.118, 0.04],
      [0.145, 0.05], [0.145, 0.085], [0.125, 0.085], [0.125, 0.175], [0.105, 0.19], [0.001, 0.19]
    ], 18, M.castAlDk);
    radX(pGrp, 8, new THREE.BoxGeometry(0.16, 0.014, 0.024), M.castAl, [-0.07, 0, 0.124]);

    L(pGrp, [[0.001, -0.245], [0.095, -0.245], [0.114, -0.225], [0.114, -0.178], [0.001, -0.178]], 16, M.plastic);
    B(pGrp, 0.068, 0.056, 0.072, M.plastic, [-0.21, -0.01, 0.125]);
    B(pGrp, 0.042, 0.036, 0.022, M.rubber, [-0.21, -0.01, 0.164]);
    addBoltCircleX(pGrp, 0.086, 0, 0, 0.132, 6, 1, 0.010, 0.014, M.steel, 0.2);
    C(pGrp, 0.044, 0.050, 0.12, 12, M.machAl, [0.12, -0.02, -0.13], [HP, 0, 0]);
    C(pGrp, 0.036, 0.040, 0.09, 12, M.machAl, [0.12, 0.02, 0.13], [HP, 0, 0]);
    B(pGrp, 0.18, 0.042, 0.22, M.castAl, [0.02, 0.125, -0.04]);
    addBolt(pGrp, -0.04, 0.148, -0.09, 'y', 1, 0.012, 0.016, M.steel);
    addBolt(pGrp, 0.08, 0.148, -0.09, 'y', 1, 0.012, 0.016, M.steel);
    g.add(pGrp);

    // Cartridge Oil Filter Assembly
    var fGrp = G(-0.30, -0.73, 0.78);
    B(fGrp, 0.18, 0.16, 0.18, M.castAl, [0.06, 0.02, -0.02]);
    L(fGrp, [
      [0.001, -0.22], [0.082, -0.22], [0.108, -0.195], [0.108, -0.01],
      [0.122, -0.005], [0.122, 0.025], [0.001, 0.025]
    ], 18, M.dkSteel);
    radX(fGrp, 12, new THREE.BoxGeometry(0.14, 0.012, 0.016), M.plastic, [-0.11, 0, 0.108]);
    C(fGrp, 0.044, 0.046, 0.032, 6, M.plastic, [-0.232, 0, 0], [0, 0, HP]);
    T(fGrp, 0.114, 0.009, 6, 16, M.rubber, [0.028, 0, 0], [0, HP, 0]);
    C(fGrp, 0.024, 0.024, 0.026, 6, M.brass, [0.08, -0.072, -0.02]);
    g.add(fGrp);

    addOilPipe(g, [[0.30, -0.72, 0.80], [0.30, -0.72, 0.92], [-0.18, -0.72, 0.92], [-0.18, -0.72, 0.84]], 0.018, 0.05, M.steel);
    return g;
  }

  // 15. OILPUMP PART B: Stacked-Plate Oil-to-Water Cooler + Rigid Oil Lines
  function buildOilCoolerAndLines() {
    var g = G(), cx = 0.68, cy = -0.47, cz = 0.72;
    var baseGeo = extY(makeRoundedRectShape(0.50, 0.28, 0.045), 0.024, 0.004, 0.004, 8);
    addM(g, baseGeo, M.machAl, [cx, cy, cz - 0.14]);
    addM(g, baseGeo, M.machAl, [cx, cy, cz + 0.116]);

    var thinGeo = extY(makeRoundedRectShape(0.46, 0.245, 0.036), 0.013, 0.003, 0.002, 6);
    for (var pi = 0; pi < 10; pi++) addM(g, thinGeo, pi % 2 === 0 ? M.cooler : M.castAl, [cx, cy, cz - 0.11 + pi * 0.0225]);

    var corners = [[-0.20, -0.095], [0.20, -0.095], [-0.20, 0.095], [0.20, 0.095]];
    for (var ci = 0; ci < 4; ci++) addBolt(g, cx + corners[ci][0], cy + corners[ci][1], cz + 0.144, 'z', 1, 0.012, 0.016, M.steel);

    for (var si = -1; si <= 1; si += 2) {
      var sx = cx + si * 0.14;
      C(g, 0.034, 0.040, 0.085, 12, M.machAl, [sx, cy + 0.02, cz + 0.18], [HP, 0, 0]);
      T(g, 0.036, 0.006, 6, 12, M.machAl, [sx, cy + 0.02, cz + 0.215]);
      C(g, 0.034, 0.038, 0.065, 12, M.brass, [cx + si * 0.13, cy + si * 0.02, cz - 0.17], [HP, 0, 0]);
    }

    addOilPipe(g, [[-0.18, -0.68, 0.72], [0.12, -0.64, 0.64], [0.42, -0.52, 0.56], [cx - 0.13, cy - 0.02, cz - 0.19]], 0.018, 0.06, M.steel);
    addOilPipe(g, [[cx + 0.13, cy + 0.02, cz - 0.19], [cx + 0.13, cy + 0.06, 0.34], [0.52, -0.28, 0.32], [0.36, -0.20, 0.32]], 0.018, 0.06, M.steel);
    C(g, 0.034, 0.034, 0.038, 12, M.steel, [0.36, -0.20, 0.32]);
    C(g, 0.020, 0.020, 0.056, 6, M.brass, [0.36, -0.20, 0.32]);
    return g;
  }

  // 16. RESOLVER: Variable-Reluctance 4-Lobe Rotor + 12-Pole Wound Stator
  function buildResolver() {
    var g = G(0, A1.y, A1.z), xR = -1.21;
    var rotShape = makePolarShape(48, function (a) { return 0.095 + 0.021 * cos(4 * a); });
    addHoleCircle(rotShape, 0, 0, 0.056);
    addM(g, makeExtrudeX(rotShape, 0.044, 0.003, 1, 0, 6), M.lam, [xR - 0.022, 0, 0]);
    L(g, [[0.056, -0.028], [0.074, -0.028], [0.074, 0.028], [0.056, 0.028], [0.056, -0.028]], 14, M.steel, [xR, 0, 0]);

    var stShape = makePolarShape(48, function (sa) {
      var m3 = ((sa * 3 / TAU) + 10) % 1;
      return (m3 < 0.14 || m3 > 0.86) ? 0.228 : 0.198;
    });
    addHoleCircle(stShape, 0, 0, 0.168);
    addM(g, makeExtrudeX(stShape, 0.046, 0.002, 1, 0, 6), M.lam, [xR - 0.023, 0, 0]);

    var bobGeo = makeLatheX([[0.145, -0.036], [0.194, -0.036], [0.194, -0.023], [0.145, -0.023], [0.145, -0.036]], 18);
    addM(g, bobGeo, M.peek, [xR, 0, 0]);
    addM(g, bobGeo, M.peek, [xR + 0.059, 0, 0]);

    var poleGeo = new THREE.BoxGeometry(0.042, 0.020, 0.042);
    var coilGeo = new THREE.CylinderGeometry(0.019, 0.019, 0.034, 8);
    for (var p = 0; p < 12; p++) {
      var ph = G();
      ph.rotation.x = -(p / 12) * TAU;
      addM(ph, poleGeo, M.lam, [xR, 0, 0.146]);
      addM(ph, coilGeo, M.copper, [xR, 0, 0.150], [HP, 0, 0]);
      g.add(ph);
    }
    for (var bi = 0; bi < 3; bi++) {
      var ba = (bi / 3) * TAU;
      addBolt(g, xR - 0.025, sin(ba) * 0.212, -cos(ba) * 0.212, 'x', -1, 0.010, 0.014, M.steel);
    }

    B(g, 0.044, 0.048, 0.054, M.plastic, [xR, 0.205, 0.04]);
    var hCurve = new FilletPipeCurve([[xR, 0.225, 0.04], [xR + 0.02, 0.34, 0.08], [xR + 0.10, 0.42, 0.14]], 0.05);
    addM(g, new THREE.TubeGeometry(hCurve, 12, 0.013, 8, false), M.rubber);
    B(g, 0.068, 0.042, 0.042, M.plastic, [xR + 0.125, 0.42, 0.14]);
    B(g, 0.018, 0.032, 0.032, M.hvOrange, [xR + 0.155, 0.42, 0.14]);
    return g;
  }

  // 17. PARK: Electronic Park Lock Actuator + Torsion Spring + Cam + Pawl
  function buildParkActuator() {
    var g = G(), act = G(0.94, 0.24, 0.32);
    act.rotation.x = 0.58;
    addM(act, extY(makeRoundedRectShape(0.24, 0.24, 0.04), 0.032, 0.004, 0.004, 6, -HP), M.castAlDk, [0, -0.14, 0]);
    var mPts = [[-0.085, -0.085], [0.085, -0.085], [0, 0.09]];
    for (var mi = 0; mi < 3; mi++) addBolt(act, mPts[mi][0], -0.104, mPts[mi][1], 'y', 1, 0.011, 0.015, M.steel);

    C(act, 0.088, 0.098, 0.11, 14, M.castAl, [0, -0.06, 0]);
    C(act, 0.090, 0.090, 0.048, 14, M.plastic, [0, 0.02, 0]);
    for (var ci = 0; ci < 4; ci++) {
      var ca = (ci / 4) * TAU + PI / 4;
      addBolt(act, cos(ca) * 0.072, 0.044, sin(ca) * 0.072, 'y', 1, 0.008, 0.010, M.steel);
    }

    C(act, 0.068, 0.070, 0.22, 14, M.dkSteel, [0, -0.045, 0.145], [HP, 0, 0]);
    C(act, 0.062, 0.068, 0.036, 14, M.castAlDk, [0, -0.045, 0.265], [HP, 0, 0]);
    B(act, 0.085, 0.048, 0.062, M.plastic, [-0.11, 0.015, 0]);
    B(act, 0.018, 0.038, 0.050, M.rubber, [-0.152, 0.015, 0]);

    // Actuation rod, helical return spring & cam cone
    C(act, 0.022, 0.022, 0.30, 12, M.steel, [0, -0.26, 0]);
    addM(act, new THREE.TubeGeometry(new HelixCurve(0.036, 0.12, 4.5, 0), 36, 0.0065, 6, false), M.chrome, [0, -0.30, 0]);
    C(act, 0.044, 0.026, 0.062, 12, M.gear, [0, -0.35, 0]);
    C(act, 0.046, 0.046, 0.012, 12, M.brass, [0, -0.18, 0]);
    g.add(act);

    // Forged steel pivoting parking pawl & guide bracket
    var pawlShape = pointsToShape([
      [-0.24, 0.05], [-0.24, -0.02], [-0.14, -0.08], [-0.085, -0.145],
      [-0.045, -0.125], [-0.075, -0.045], [-0.17, 0.075]
    ]);
    addHoleCircle(pawlShape, -0.21, 0.025, 0.018);
    addM(g, makeExtrudeX(pawlShape, 0.056, 0.004, 1, 0, 6), M.gear, [0.912, 0, 0]);
    C(g, 0.017, 0.017, 0.13, 10, M.chrome, [0.94, 0.025, 0.21], [0, 0, HP]);
    B(g, 0.095, 0.022, 0.14, M.dkSteel, [0.94, -0.025, 0.20], [0.58, 0, 0]);
    return g;
  }

  // 18. BEARINGS: 8 Precision Rolling-Element Bearings
  function buildBearingGroup(specs) {
    var g = G();
    for (var i = 0; i < specs.length; i++) {
      var s = specs[i];
      var b = makeBearing(s.rIn, s.rOut, s.w, s.n, s.taper);
      b.position.set(s.x, s.axis.y, s.axis.z);
      if (s.flip) b.rotation.y = PI;
      g.add(b);
    }
    return g;
  }

  function reg(id, obj, ex) { parts.push({ id: id, obj: obj, ex: ex }); }

  // Register all parts with non-overlapping explosion vectors
  reg('housing', buildMotorHousing(), [0, 0, 0]);
  reg('housing', buildMotorNdeCover(), [-3.35, 0, 0]);
  reg('housing', buildGearboxInnerHousing(), [0.76, 0, 0]);
  reg('housing', buildGearboxOuterCover(), [2.98, 0, 0]);

  reg('stator', buildStator(), [-1.32, 0, 0]);
  reg('rotor', buildRotor(), [-2.42, 0, 0]);
  reg('resolver', buildResolver(), [-2.95, 0, 0]);

  reg('gearbox', buildGearbox(), [1.78, 0, 0]);
  reg('diff', buildDifferential(), [1.95, 0, -0.96]);

  reg('output', buildOutputSide(true), [-0.45, -0.22, -1.18]);
  reg('output', buildOutputSide(false), [3.58, 0, 0]);

  reg('inverter', buildInverterBase(), [0, 1.15, 0]);
  reg('inverter', buildInverterCover(), [0, 1.92, 0]);

  reg('hvbus', buildAcBusbars(), [0.16, 0.62, 0.88]);
  reg('hvbus', buildHvDcInterface(), [-0.95, 1.15, 0.24]);

  reg('oilpump', buildOilPumpAndFilter(), [-0.36, -0.95, 0.96]);
  reg('oilpump', buildOilCoolerAndLines(), [0.76, -0.82, 1.08]);

  reg('park', buildParkActuator(), [1.72, 0.96, 0.78]);

  reg('bearing', buildBearingGroup([{ axis: A1, x: -1.08, rIn: 0.085, rOut: 0.184, w: 0.088, n: 9 }]), [-2.70, 0, 0]);
  reg('bearing', buildBearingGroup([{ axis: A1, x: 0.355, rIn: 0.085, rOut: 0.184, w: 0.088, n: 9 }]), [0.34, 0, 0]);
  reg('bearing', buildBearingGroup([
    { axis: A2, x: 0.385, rIn: 0.070, rOut: 0.157, w: 0.082, n: 9 },
    { axis: A3, x: 0.482, rIn: 0.110, rOut: 0.187, w: 0.092, n: 12, taper: true }
  ]), [1.28, 0, 0]);
  reg('bearing', buildBearingGroup([
    { axis: A1, x: 0.678, rIn: 0.075, rOut: 0.164, w: 0.084, n: 9 },
    { axis: A2, x: 1.052, rIn: 0.070, rOut: 0.159, w: 0.084, n: 9 },
    { axis: A3, x: 1.045, rIn: 0.110, rOut: 0.193, w: 0.092, n: 12, taper: true, flip: true }
  ]), [2.42, 0, 0]);
  reg('bearing', buildBearingGroup([{ axis: A3, x: -1.135, rIn: 0.073, rOut: 0.154, w: 0.078, n: 9 }]), [-0.66, -0.08, -0.58]);

  return parts;
};
