window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.ow_nacelle = function (THREE) {
  var parts = [];
  var PI = Math.PI, HPI = PI * 0.5, TAU = PI * 2;
  var YA = 0.16, XY = 0.18;

  function mkM(c, met, rgh) {
    return new THREE.MeshStandardMaterial({ color: c, metalness: met, roughness: rgh });
  }
  var m = {
    dk: mkM(0x4c545d, 0.74, 0.42),
    mt: mkM(0x4c545d, 0.28, 0.62),
    ir: mkM(0x5b636c, 0.76, 0.38),
    md: mkM(0x6c7580, 0.80, 0.32),
    lt: mkM(0x7e8791, 0.82, 0.28),
    tr: mkM(0x7e8791, 0.38, 0.44),
    mc: mkM(0x9aa3ad, 0.88, 0.20),
    sh: mkM(0x9aa3ad, 0.30, 0.48),
    cu: mkM(0xb87333, 0.86, 0.24),
    ins: mkM(0xc9a66b, 0.14, 0.56),
    vm: mkM(0xc8102e, 0.30, 0.38)
  };

  class ConduitCurve extends THREE.Curve {
    constructor(pts) {
      super();
      this.spline = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.3);
    }
    getPoint(t, target) {
      return this.spline.getPoint(t, target || new THREE.Vector3());
    }
  }

  function mesh(p, g, mat, x, y, z, rx, ry, rz) {
    var o = new THREE.Mesh(g, mat);
    o.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) o.rotation.set(rx || 0, ry || 0, rz || 0);
    p.add(o);
    return o;
  }

  function box(p, w, h, d, mat, x, y, z, rx, ry, rz) {
    return mesh(p, new THREE.BoxGeometry(w, h, d), mat, x, y, z, rx, ry, rz);
  }

  function boxes(p, list) {
    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      box(p, b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9]);
    }
  }

  function cyl(p, r, h, seg, mat, x, y, z, ax, rb) {
    var rx = ax === 'z' ? HPI : 0, rz = ax === 'x' ? HPI : 0;
    return mesh(p, new THREE.CylinderGeometry(r, rb == null ? r : rb, h, seg), mat, x, y, z, rx, 0, rz);
  }

  function cyls(p, list) {
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      cyl(p, c[0], c[1], c[2], c[3], c[4], c[5], c[6], c[7], c[8]);
    }
  }

  function torus(p, R, r, rs, ts, mat, x, y, z, ax) {
    var rx = ax === 'y' ? HPI : 0, ry = ax === 'x' ? HPI : 0;
    return mesh(p, new THREE.TorusGeometry(R, r, rs, ts), mat, x, y, z, rx, ry, 0);
  }

  function poly(pts) {
    var s = new THREE.Shape();
    s.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
    s.closePath();
    return s;
  }

  function ext(shape, depth, bev, bSz, cSeg) {
    var g = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: !!bev,
      bevelThickness: bev ? (bSz || 0.004) : 0,
      bevelSize: bev ? (bSz || 0.004) : 0,
      bevelSegments: bev ? 1 : 0,
      curveSegments: cSeg || 8
    });
    g.translate(0, 0, -depth * 0.5);
    return g;
  }

  function cbox(p, w, h, d, ch, mat, x, y, z, rx, ry, rz) {
    var hw = w * 0.5, hh = h * 0.5, c = Math.min(ch, hw * 0.42, hh * 0.42);
    var s = poly([
      [-hw + c, -hh], [hw - c, -hh], [hw, -hh + c], [hw, hh - c],
      [hw - c, hh], [-hw + c, hh], [-hw, hh - c], [-hw, -hh + c]
    ]);
    return mesh(p, ext(s, d, false, 0, 4), mat, x, y, z, rx, ry, rz);
  }

  function mkRing(ro, ri, depth, seg, bev, bSz) {
    var s = new THREE.Shape();
    s.absarc(0, 0, ro, 0, TAU, false);
    if (ri > 0.001) {
      var h = new THREE.Path();
      h.absarc(0, 0, ri, 0, TAU, true);
      s.holes.push(h);
    }
    return ext(s, depth, bev, bSz || 0.004, seg || 8);
  }

  function ring(p, ro, ri, depth, ax, mat, x, y, z, bev, bSz, seg) {
    var rx = ax === 'y' ? HPI : 0, ry = ax === 'x' ? HPI : 0;
    return mesh(p, mkRing(ro, ri, depth, seg, bev, bSz), mat, x, y, z, rx, ry, 0);
  }

  function arcBand(ro, ri, a0, a1, seg, depth) {
    var s = new THREE.Shape(), i, a;
    for (i = 0; i <= seg; i++) {
      a = a0 + (a1 - a0) * (i / seg);
      if (i === 0) s.moveTo(Math.cos(a) * ro, Math.sin(a) * ro);
      else s.lineTo(Math.cos(a) * ro, Math.sin(a) * ro);
    }
    for (i = seg; i >= 0; i--) {
      a = a0 + (a1 - a0) * (i / seg);
      s.lineTo(Math.cos(a) * ri, Math.sin(a) * ri);
    }
    s.closePath();
    return ext(s, depth, false, 0, 6);
  }

  function lathe(pts, seg) {
    var v = [];
    for (var i = 0; i < pts.length; i++) v.push(new THREE.Vector2(pts[i][0], pts[i][1]));
    return new THREE.LatheGeometry(v, seg);
  }

  function pipe(p, pts, r, tSeg, rSeg, mat) {
    var v = [];
    for (var i = 0; i < pts.length; i++) v.push(new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]));
    return mesh(p, new THREE.TubeGeometry(new ConduitCurve(v), tSeg || 14, r, rSeg || 8, false), mat);
  }

  function bolt(p, r, len, nut, mat, x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    var mb = mat || m.mc, hh = r * 1.25, hr = r * 1.85, wr = r * 2.15, wh = r * 0.35;
    if ((nut || len > 0.04) && len > 0.002) cyl(g, r, len, 6, mb, 0, 0, 0);
    cyl(g, wr, wh, 6, m.lt, 0, len * 0.5 + wh * 0.5, 0);
    cyl(g, hr, hh, 6, mb, 0, len * 0.5 + wh + hh * 0.5, 0);
    if (nut) {
      cyl(g, wr, wh, 6, m.lt, 0, -len * 0.5 - wh * 0.5, 0);
      cyl(g, hr, hh, 6, mb, 0, -len * 0.5 - wh - hh * 0.5, 0);
    }
    p.add(g);
    return g;
  }

  function boltRing(p, n, rad, br, bl, nut, ax, x, y, z, mat, off) {
    var o = off || 0;
    for (var i = 0; i < n; i++) {
      var a = o + (i / n) * TAU, c = Math.cos(a) * rad, s = Math.sin(a) * rad;
      if (ax === 'x') bolt(p, br, bl, nut, mat, x, y + s, z + c, 0, 0, -HPI);
      else if (ax === '-x') bolt(p, br, bl, nut, mat, x, y + s, z + c, 0, 0, HPI);
      else if (ax === 'y') bolt(p, br, bl, nut, mat, x + c, y, z + s);
      else bolt(p, br, bl, nut, mat, x + c, y + s, z, HPI, 0, 0);
    }
  }

  function louver(p, w, h, d, slats, mF, mS, x, y, z, ry) {
    var g = new THREE.Group(), fw = 0.018, ih = h - fw * 2.4;
    g.position.set(x || 0, y || 0, z || 0);
    if (ry) g.rotation.y = ry;
    boxes(g, [
      [w, h, d * 0.35, m.mt, 0, 0, -d * 0.25],
      [w, fw, d, mF, 0, h * 0.5 - fw * 0.5, 0],
      [w, fw, d, mF, 0, -h * 0.5 + fw * 0.5, 0],
      [fw, h - fw * 2, d, mF, -w * 0.5 + fw * 0.5, 0, 0],
      [fw, h - fw * 2, d, mF, w * 0.5 - fw * 0.5, 0, 0]
    ]);
    for (var i = 0; i < slats; i++) {
      box(g, w - fw * 2.2, 0.008, d * 0.85, mS, 0, -ih * 0.5 + ((i + 0.5) / slats) * ih, d * 0.1, 0.42, 0, 0);
    }
    p.add(g);
    return g;
  }

  function ribs(p, n, span, w, h, d, ax, mat, x, y, z) {
    for (var i = 0; i < n; i++) {
      var off = (n === 1 ? 0 : -0.5 + i / (n - 1)) * span;
      box(p, w, h, d, mat, x + (ax === 'x' ? off : 0), y + (ax === 'y' ? off : 0), z + (ax === 'z' ? off : 0));
    }
  }

  function ibeam(p, len, h, wt, fw, ft, ax, mw, mt, mb, x, y, z) {
    var dy = h * 0.5 + ft * 0.5;
    if (ax === 'x') {
      boxes(p, [[len, h, wt, mw, x, y, z], [len, ft, fw, mt, x, y + dy, z], [len, ft, fw, mb, x, y - dy, z]]);
    } else {
      boxes(p, [[wt, h, len, mw, x, y, z], [fw, ft, len, mt, x, y + dy, z], [fw, ft, len, mb, x, y - dy, z]]);
    }
  }

  function pair(fn) {
    fn(-1);
    fn(1);
  }

  function quad(fn) {
    for (var a = -1; a <= 1; a += 2) {
      for (var b = -1; b <= 1; b += 2) fn(a, b);
    }
  }

  // 1. Cast bedplate (front mainframe + rear welded skid)
  function buildBedplate() {
    var g = new THREE.Group();

    ring(g, 0.62, 0.35, 0.075, 'y', m.ir, XY, -0.462, 0, true, 0.006);
    ring(g, 0.635, 0.54, 0.024, 'y', m.lt, XY, -0.415, 0);
    boltRing(g, 16, 0.575, 0.011, 0.016, false, 'y', XY, -0.404, 0, m.mc, PI / 16);

    for (var r = 0; r < 12; r++) {
      var a = (r / 12) * TAU + PI / 12;
      box(g, 0.14, 0.095, 0.022, m.dk, XY + Math.cos(a) * 0.52, -0.375, Math.sin(a) * 0.52, 0, -a, 0);
    }

    var girderGeom = ext(poly([
      [-0.46, -0.46], [0.82, -0.46], [1.06, -0.41], [1.34, -0.34],
      [1.34, -0.155], [1.02, -0.155], [0.94, -0.26], [0.80, -0.26],
      [0.76, -0.155], [0.48, -0.155], [0.36, -0.30], [-0.46, -0.34]
    ]), 0.11, true, 0.005, 4);
    var ribXs = [-0.40, -0.18, 0.04, 0.28, 0.50, 0.74, 0.98, 1.24];

    pair(function (sz) {
      var zG = sz * 0.31;
      mesh(g, girderGeom, m.ir, 0, 0, zG);
      boxes(g, [
        [1.78, 0.024, 0.15, m.md, 0.44, -0.45, zG],
        [0.24, 0.09, 0.014, m.dk, 1.16, -0.27, zG + sz * 0.056],
        [0.20, 0.09, 0.014, m.dk, 0.62, -0.27, zG + sz * 0.056],
        [0.34, 0.08, 0.014, m.dk, -0.16, -0.39, zG + sz * 0.056]
      ]);
      for (var i = 0; i < ribXs.length; i++) {
        var rx = ribXs[i];
        box(g, 0.024, rx > 0.45 ? 0.22 : 0.11, 0.042, m.md, rx, rx > 0.45 ? -0.31 : -0.39, zG + sz * 0.068);
      }
    });

    boxes(g, [
      [0.26, 0.18, 0.52, m.ir, 1.18, -0.29, 0],
      [0.22, 0.18, 0.52, m.ir, 0.62, -0.29, 0],
      [0.76, 0.075, 0.52, m.dk, -0.06, -0.40, 0],
      [0.04, 0.13, 0.54, m.md, -0.44, -0.39, 0]
    ]);

    var peds = [
      { cx: 1.18, lx: 0.32, wz: 0.76, bx: 0.11, bz: 0.31 },
      { cx: 0.62, lx: 0.28, wz: 0.72, bx: 0.09, bz: 0.29 }
    ];
    for (var pi = 0; pi < peds.length; pi++) {
      var ps = peds[pi];
      cbox(g, ps.lx, 0.032, ps.wz, 0.014, m.mc, ps.cx, -0.156, 0);
      box(g, ps.lx + 0.02, 0.024, ps.wz + 0.02, m.md, ps.cx, -0.182, 0);
      quad(function (sx, sz) {
        cyl(g, 0.022, 0.016, 10, m.dk, ps.cx + sx * ps.bx, -0.146, sz * ps.bz);
        cyl(g, 0.011, 0.018, 8, m.mt, ps.cx + sx * ps.bx, -0.145, sz * ps.bz);
        box(g, 0.026, 0.16, 0.09, m.ir, ps.cx + sx * ps.bx, -0.25, sz * 0.35);
      });
    }

    var tGusGeom = ext(poly([[0.36, -0.44], [0.56, -0.30], [0.56, -0.27], [0.36, -0.27]]), 0.024, false, 0, 2);
    pair(function (tz) {
      cbox(g, 0.22, 0.036, 0.22, 0.014, m.mc, 0.12, -0.258, tz * 0.50);
      box(g, 0.20, 0.15, 0.16, m.ir, 0.12, -0.35, tz * 0.48);
      var ry = tz > 0 ? -HPI : HPI;
      mesh(g, tGusGeom, m.md, 0.03, 0, 0, 0, ry, 0);
      mesh(g, tGusGeom, m.md, 0.21, 0, 0, 0, ry, 0);
      cyls(g, [
        [0.018, 0.014, 8, m.dk, 0.12, -0.244, tz * 0.56],
        [0.018, 0.014, 8, m.dk, 0.12, -0.244, tz * 0.44]
      ]);

      cbox(g, 0.20, 0.030, 0.18, 0.012, m.mc, -0.36, -0.295, tz * 0.42);
      box(g, 0.18, 0.13, 0.14, m.ir, -0.36, -0.375, tz * 0.41);
      bolt(g, 0.009, 0.016, false, m.mc, -0.41, -0.285, tz * 0.46);
      bolt(g, 0.009, 0.016, false, m.mc, -0.31, -0.285, tz * 0.46);

      cbox(g, 0.048, 0.20, 0.28, 0.012, m.md, -0.46, -0.365, tz * 0.50);
      for (var fb = -1; fb <= 1; fb++) {
        bolt(g, 0.009, 0.056, true, m.mc, -0.46, -0.365 + fb * 0.055, tz * 0.56, 0, 0, HPI);
        bolt(g, 0.009, 0.056, true, m.mc, -0.46, -0.365 + fb * 0.055, tz * 0.42, 0, 0, HPI);
      }

      cbox(g, 0.05, 0.08, 0.024, 0.012, m.lt, -1.64, -0.34, tz * 0.62);
      cyl(g, 0.016, 0.028, 8, m.dk, -1.64, -0.34, tz * 0.62, 'z');
    });

    var railZs = [-0.62, -0.20, 0.20, 0.62];
    for (var qi = 0; qi < railZs.length; qi++) {
      var rz = railZs[qi], flW = Math.abs(rz) > 0.4 ? 0.095 : 0.072;
      ibeam(g, 1.16, 0.15, 0.018, flW, 0.020, 'x', m.md, m.lt, m.md, -1.04, -0.365, rz);
      ribs(g, 5, 0.96, 0.014, 0.145, flW - 0.012, 'x', m.dk, -1.04, -0.365, rz);
    }

    var crossXs = [-0.52, -0.79, -1.06, -1.33, -1.60];
    for (var ci = 0; ci < crossXs.length; ci++) {
      ibeam(g, 1.24, 0.144, 0.020, 0.068, 0.018, 'z', m.ir, m.md, m.md, crossXs[ci], -0.365, 0);
    }

    box(g, 1.06, 0.016, 0.30, m.dk, -1.06, -0.278, 0);
    ribs(g, 12, 0.96, 0.016, 0.008, 0.26, 'x', m.lt, -1.06, -0.268, 0);

    var padXs = [-1.46, -1.14, -0.82];
    for (var mi = 0; mi < padXs.length; mi++) {
      var px = padXs[mi];
      pair(function (mz) {
        var zs = [mz * 0.61, mz * 0.21];
        for (var zi = 0; zi < 2; zi++) {
          box(g, 0.11, 0.008, 0.09, m.mc, px, -0.268, zs[zi]);
          cyl(g, 0.010, 0.010, 8, m.mt, px, -0.266, zs[zi]);
        }
      });
    }

    parts.push({ id: 'bedplate', obj: g, ex: [0, -0.32, 0] });
  }

  // 2. Main shaft & split bearing housings
  function buildBearingHalf(isUpper, rOut, rBore, depthX, footW, isFront) {
    var g = new THREE.Group(), s = new THREE.Shape(), segs = 12, wEar = rOut + 0.08, i, a;
    if (isUpper) {
      s.moveTo(wEar, 0.002);
      s.lineTo(wEar, 0.042);
      s.lineTo(rOut, 0.058);
      for (i = 0; i <= segs; i++) {
        a = 0.18 + (PI - 0.36) * (i / segs);
        s.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
      }
      s.lineTo(-rOut, 0.058);
      s.lineTo(-wEar, 0.042);
      s.lineTo(-wEar, 0.002);
      s.lineTo(-rBore, 0.002);
      for (i = segs; i >= 0; i--) {
        a = (i / segs) * PI;
        s.lineTo(Math.cos(a) * rBore, Math.max(0.002, Math.sin(a) * rBore));
      }
      s.closePath();
      mesh(g, ext(s, depthX, true, 0.004, 8), m.ir, 0, 0, 0, 0, HPI, 0);
      mesh(g, arcBand(rOut + 0.022, rOut - 0.004, 0.25, PI - 0.25, 10, 0.036), m.md, 0, 0, 0, 0, HPI, 0);
      quad(function (sx, sz) {
        bolt(g, 0.011, 0.048, false, m.mc, sx * depthX * 0.30, 0.045, sz * (rOut + 0.042));
      });
      cyl(g, 0.024, 0.022, 10, m.lt, 0, rOut + 0.026, 0, null, 0.028);
      torus(g, 0.020, 0.006, 6, 12, m.mc, 0, rOut + 0.052, 0);
      box(g, 0.048, 0.026, 0.034, m.mc, depthX * 0.26, rOut + 0.012, 0.06);
      cyl(g, 0.008, 0.024, 8, m.mc, depthX * 0.26, rOut + 0.032, 0.06);
    } else {
      var hw = footW * 0.5, yBot = -0.298;
      s.moveTo(-hw, yBot);
      s.lineTo(hw, yBot);
      s.lineTo(hw, yBot + 0.055);
      s.lineTo(wEar, -0.045);
      s.lineTo(wEar, -0.002);
      s.lineTo(rBore, -0.002);
      for (i = 0; i <= segs; i++) {
        a = -(i / segs) * PI;
        s.lineTo(Math.cos(a) * rBore, Math.min(-0.002, Math.sin(a) * rBore));
      }
      s.lineTo(-wEar, -0.002);
      s.lineTo(-wEar, -0.045);
      s.lineTo(-hw, yBot + 0.055);
      s.closePath();
      mesh(g, ext(s, depthX, true, 0.004, 8), m.ir, 0, 0, 0, 0, HPI, 0);
      box(g, depthX + 0.02, 0.030, footW + 0.01, m.md, 0, yBot + 0.015, 0);
      quad(function (sx, sz) {
        bolt(g, 0.013, 0.032, false, m.mc, sx * depthX * 0.34, yBot + 0.034, sz * (hw - 0.048));
        box(g, 0.022, 0.16, 0.065, m.md, sx * depthX * 0.42, -0.17, sz * (rOut - 0.02));
      });
      ring(g, rBore + 0.016, rBore - 0.004, depthX * 0.65, 'x', m.mc, 0, 0, 0);
      if (isFront) ring(g, rBore + 0.024, rBore - 0.002, 0.018, 'x', m.dk, depthX * 0.5 + 0.008, 0, 0);
    }
    return g;
  }

  function buildMainShaft() {
    var gShaft = new THREE.Group();
    var shaftGeom = lathe([
      [0.115, 0.365], [0.235, 0.365], [0.235, 0.430], [0.172, 0.445],
      [0.165, 0.520], [0.165, 0.720], [0.180, 0.745], [0.195, 1.030],
      [0.205, 1.050], [0.205, 1.310], [0.232, 1.360], [0.255, 1.600],
      [0.415, 1.640], [0.415, 1.755], [0.225, 1.760], [0.225, 1.815],
      [0.115, 1.815], [0.115, 0.365]
    ], 16);
    mesh(gShaft, shaftGeom, m.mc, 0, YA, 0, 0, 0, -HPI);

    cyls(gShaft, [
      [0.112, 1.42, 12, m.dk, 1.09, YA, 0, 'x'],
      [0.045, 1.46, 10, m.md, 1.09, YA, 0, 'x']
    ]);

    ring(gShaft, 0.418, 0.255, 0.016, 'x', m.lt, 1.758, YA, 0);
    boltRing(gShaft, 16, 0.342, 0.014, 0.13, true, 'x', 1.698, YA, 0, m.mc, 0);

    var seals = [[1.045, 0.212, 0.195, 0.018], [1.315, 0.212, 0.195, 0.018], [0.515, 0.175, 0.160, 0.016], [0.725, 0.175, 0.160, 0.016]];
    for (var si = 0; si < seals.length; si++) {
      var sl = seals[si];
      ring(gShaft, sl[1], sl[2], sl[3], 'x', m.dk, sl[0], YA, 0);
    }

    var lockShape = new THREE.Shape();
    lockShape.absarc(0, 0, 0.285, 0, TAU, false);
    var lockIn = new THREE.Path();
    lockIn.absarc(0, 0, 0.188, 0, TAU, true);
    lockShape.holes.push(lockIn);
    for (var li = 0; li < 12; li++) {
      var la = (li / 12) * TAU, lh = new THREE.Path();
      lh.absarc(Math.cos(la) * 0.242, Math.sin(la) * 0.242, 0.016, 0, TAU, true);
      lockShape.holes.push(lh);
    }
    mesh(gShaft, ext(lockShape, 0.036, false, 0, 6), m.md, 0.91, YA, 0, 0, HPI, 0);

    ring(gShaft, 0.242, 0.165, 0.056, 'x', m.lt, 0.398, YA, 0, true, 0.004);
    boltRing(gShaft, 12, 0.205, 0.010, 0.072, true, 'x', 0.398, YA, 0, m.mc, 0);
    parts.push({ id: 'mainshaft', obj: gShaft, ex: [0.92, 0.20, 0] });

    var brgSpecs = [[1.18, 0.31, 0.212, 0.26, 0.72, true], [0.62, 0.275, 0.172, 0.21, 0.68, false]];
    var gBase = new THREE.Group(), gCap = new THREE.Group();
    for (var bi = 0; bi < 2; bi++) {
      var bs = brgSpecs[bi];
      var lo = buildBearingHalf(false, bs[1], bs[2], bs[3], bs[4], bs[5]);
      lo.position.set(bs[0], YA, 0);
      gBase.add(lo);
      var up = buildBearingHalf(true, bs[1], bs[2], bs[3], bs[4], bs[5]);
      up.position.set(bs[0], YA, 0);
      gCap.add(up);
    }
    parts.push({ id: 'mainshaft', obj: gBase, ex: [0.48, 0.10, 0] });
    parts.push({ id: 'mainshaft', obj: gCap, ex: [0.48, 0.46, 0] });
  }

  // 3. Medium-speed gearbox (planetary drum + box housing + torque arms)
  function buildGearbox() {
    var g = new THREE.Group();

    cyl(g, 0.245, 0.072, 16, m.md, 0.312, YA, 0, 'x', 0.265);
    ring(g, 0.255, 0.175, 0.018, 'x', m.mc, 0.344, YA, 0);
    boltRing(g, 12, 0.215, 0.009, 0.022, false, 'x', 0.345, YA, 0, m.mc, PI / 12);

    cyl(g, 0.355, 0.215, 16, m.md, 0.16, YA, 0, 'x');
    ring(g, 0.40, 0.25, 0.034, 'x', m.ir, 0.258, YA, 0, true, 0.004);
    ring(g, 0.40, 0.33, 0.034, 'x', m.ir, 0.062, YA, 0, true, 0.004);
    boltRing(g, 12, 0.376, 0.010, 0.044, true, 'x', 0.258, YA, 0, m.mc, 0);
    boltRing(g, 12, 0.376, 0.010, 0.044, true, 'x', 0.062, YA, 0, m.mc, 0);

    for (var i = 0; i < 12; i++) {
      var a = (i / 12) * TAU;
      if (Math.abs(Math.sin(a)) < 0.28) continue;
      box(g, 0.165, 0.018, 0.034, m.ir, 0.16, YA + Math.sin(a) * 0.365, Math.cos(a) * 0.365, -a, 0, 0);
    }

    cbox(g, 0.14, 0.030, 0.18, 0.016, m.lt, 0.16, YA + 0.372, 0);
    quad(function (hx, hz) {
      bolt(g, 0.006, 0.014, false, m.mc, 0.16 + hx * 0.052, YA + 0.386, hz * 0.068);
    });
    cyls(g, [
      [0.024, 0.046, 10, m.dk, 0.16, YA + 0.408, 0.03],
      [0.030, 0.014, 10, m.mc, 0.16, YA + 0.432, 0.03]
    ]);

    var boxShape = poly([
      [-0.30, -0.34], [0.30, -0.34], [0.34, -0.26], [0.34, 0.24],
      [0.24, 0.35], [-0.24, 0.35], [-0.34, 0.24], [-0.34, -0.26]
    ]);
    mesh(g, ext(boxShape, 0.175, true, 0.006, 4), m.ir, -0.04, YA - 0.015, 0, 0, HPI, 0);
    cbox(g, 0.24, 0.045, 0.46, 0.018, m.dk, 0.02, -0.205, 0);
    bolt(g, 0.011, 0.018, false, m.mc, 0.02, -0.225, 0.14, PI, 0, 0);

    pair(function (sz) {
      cbox(g, 0.13, 0.34, 0.022, 0.014, m.lt, -0.04, YA + 0.01, sz * 0.346);
      ribs(g, 5, 0.24, 0.11, 0.012, 0.016, 'y', m.md, -0.04, YA + 0.01, sz * 0.36);
    });

    box(g, 0.11, 0.09, 0.07, m.md, -0.04, YA - 0.14, 0.375);
    cyls(g, [
      [0.036, 0.14, 12, m.lt, -0.075, YA + 0.02, 0.395],
      [0.040, 0.018, 12, m.dk, -0.075, YA + 0.092, 0.395],
      [0.036, 0.14, 12, m.lt, 0.005, YA + 0.02, 0.395],
      [0.040, 0.018, 12, m.dk, 0.005, YA + 0.092, 0.395]
    ]);
    pipe(g, [[-0.04, YA - 0.12, 0.39], [0.06, YA - 0.08, 0.41], [0.14, YA + 0.16, 0.38], [0.14, YA + 0.30, 0.26]], 0.011, 14, 8, m.mc);

    ring(g, 0.35, 0.22, 0.028, 'x', m.lt, -0.132, YA, 0, true, 0.004);
    boltRing(g, 12, 0.315, 0.009, 0.022, false, '-x', -0.136, YA, 0, m.mc, 0);

    var armGeom = ext(poly([[0.30, 0.09], [0.55, -0.11], [0.56, -0.24], [0.43, -0.24], [0.30, -0.15]]), 0.13, true, 0.005, 4);
    pair(function (az) {
      mesh(g, armGeom, m.ir, 0.12, YA, 0, 0, az > 0 ? -HPI : HPI, 0);
      box(g, 0.155, 0.024, 0.18, m.md, 0.12, YA - 0.06, az * 0.42, az * 0.45, 0, 0);
      cyls(g, [
        [0.082, 0.056, 12, m.lt, 0.12, -0.095, az * 0.50],
        [0.074, 0.072, 12, m.mt, 0.12, -0.160, az * 0.50],
        [0.086, 0.022, 12, m.md, 0.12, -0.208, az * 0.50]
      ]);
      cbox(g, 0.19, 0.022, 0.19, 0.014, m.mc, 0.12, -0.228, az * 0.50);
      bolt(g, 0.018, 0.17, true, m.mc, 0.12, -0.145, az * 0.50);
      bolt(g, 0.010, 0.024, false, m.mc, 0.12, -0.218, az * 0.56);
      bolt(g, 0.010, 0.024, false, m.mc, 0.12, -0.218, az * 0.44);
    });

    parts.push({ id: 'gearbox', obj: g, ex: [0.14, 0.18, 0] });
  }

  // 4. Permanent magnet generator (stator + exposed copper end-windings + rear shield)
  function buildGenerator() {
    var gMain = new THREE.Group(), xMid = -0.375;

    ring(gMain, 0.425, 0.27, 0.040, 'x', m.ir, -0.172, YA, 0, true, 0.004);
    boltRing(gMain, 12, 0.375, 0.009, 0.044, true, 'x', -0.172, YA, 0, m.mc, 0);
    ring(gMain, 0.415, 0.355, 0.37, 'x', m.md, xMid, YA, 0);

    var bandXs = [-0.215, -0.375, -0.535];
    for (var bi = 0; bi < bandXs.length; bi++) {
      ring(gMain, 0.432, 0.410, 0.024, 'x', m.lt, bandXs[bi], YA, 0);
    }

    for (var fi = 0; fi < 24; fi++) {
      var fa = (fi / 24) * TAU, sA = Math.sin(fa);
      if (sA > 0.86 || sA < -0.82) continue;
      box(gMain, 0.355, 0.011, 0.036, m.lt, xMid, YA + sA * 0.428, Math.cos(fa) * 0.428, -fa, 0, 0);
    }

    ring(gMain, 0.354, 0.295, 0.31, 'x', m.dk, xMid, YA, 0);
    torus(gMain, 0.326, 0.022, 8, 16, m.cu, -0.548, YA, 0, 'x');
    torus(gMain, 0.326, 0.010, 6, 16, m.ins, -0.568, YA, 0, 'x');
    torus(gMain, 0.302, 0.008, 6, 16, m.ins, -0.536, YA, 0, 'x');

    for (var ci = 0; ci < 18; ci++) {
      var ca = (ci / 18) * TAU, wa = ca + PI / 18;
      box(gMain, 0.056, 0.020, 0.034, m.cu, -0.552, YA + Math.sin(ca) * 0.325, Math.cos(ca) * 0.325, -ca, 0.22, 0);
      box(gMain, 0.030, 0.010, 0.022, m.ins, -0.532, YA + Math.sin(wa) * 0.312, Math.cos(wa) * 0.312, -wa, 0, 0);
    }

    cyl(gMain, 0.11, 0.36, 12, m.mc, xMid, YA, 0, 'x');
    ring(gMain, 0.268, 0.215, 0.31, 'x', m.ir, xMid, YA, 0);
    for (var sp = 0; sp < 6; sp++) {
      var sa = (sp / 6) * TAU;
      box(gMain, 0.06, 0.024, 0.13, m.md, -0.50, YA + Math.sin(sa) * 0.16, Math.cos(sa) * 0.16, -sa, 0, 0);
    }
    for (var pm = 0; pm < 16; pm++) {
      var pa = (pm / 16) * TAU;
      box(gMain, 0.295, 0.068, 0.018, pm % 2 === 0 ? m.mc : m.dk, xMid, YA + Math.sin(pa) * 0.276, Math.cos(pa) * 0.276, -pa, 0, 0);
    }

    pair(function (gz) {
      boxes(gMain, [
        [0.20, 0.18, 0.11, m.ir, -0.36, -0.17, gz * 0.415],
        [0.024, 0.16, 0.13, m.md, -0.44, -0.18, gz * 0.415],
        [0.024, 0.16, 0.13, m.md, -0.28, -0.18, gz * 0.415]
      ]);
      cbox(gMain, 0.21, 0.028, 0.17, 0.012, m.lt, -0.36, -0.264, gz * 0.42);
      bolt(gMain, 0.010, 0.024, false, m.mc, -0.42, -0.252, gz * 0.46);
      bolt(gMain, 0.010, 0.024, false, m.mc, -0.30, -0.252, gz * 0.46);
    });

    box(gMain, 0.20, 0.045, 0.24, m.ir, -0.37, YA + 0.415, 0);
    cbox(gMain, 0.24, 0.115, 0.28, 0.016, m.lt, -0.37, YA + 0.480, 0);
    box(gMain, 0.255, 0.018, 0.295, m.md, -0.37, YA + 0.542, 0);
    quad(function (tx, tz) {
      bolt(gMain, 0.006, 0.014, false, m.mc, -0.37 + tx * 0.105, YA + 0.550, tz * 0.125);
    });

    var phZs = [-0.075, 0, 0.075];
    for (var pb = 0; pb < 3; pb++) {
      var pz = phZs[pb];
      cyl(gMain, 0.022, 0.042, 10, m.ins, -0.505, YA + 0.48, pz, 'x', 0.024);
      cyl(gMain, 0.028, 0.010, 10, m.ins, -0.514, YA + 0.48, pz, 'x');
      box(gMain, 0.095, 0.014, 0.028, m.cu, -0.565, YA + 0.48, pz);
      bolt(gMain, 0.005, 0.020, true, m.mc, -0.598, YA + 0.48, pz);
    }
    parts.push({ id: 'generator', obj: gMain, ex: [-0.22, 0.18, 0] });

    var gRear = new THREE.Group();
    ring(gRear, 0.425, 0.345, 0.036, 'x', m.ir, -0.580, YA, 0, true, 0.004);
    boltRing(gRear, 12, 0.392, 0.008, 0.026, false, '-x', -0.585, YA, 0, m.mc, 0);
    for (var ra = 0; ra < 6; ra++) {
      var ang = (ra / 6) * TAU + PI / 6;
      box(gRear, 0.032, 0.044, 0.24, m.md, -0.584, YA + Math.sin(ang) * 0.24, Math.cos(ang) * 0.24, -ang, 0, 0);
    }
    cyls(gRear, [
      [0.145, 0.048, 14, m.ir, -0.588, YA, 0, 'x', 0.155],
      [0.072, 0.042, 12, m.lt, -0.628, YA, 0, 'x', 0.076],
      [0.036, 0.022, 10, m.dk, -0.654, YA, 0, 'x']
    ]);
    boltRing(gRear, 8, 0.118, 0.006, 0.014, false, '-x', -0.606, YA, 0, m.mc, 0);
    torus(gRear, 0.024, 0.007, 6, 12, m.mc, -0.58, YA + 0.445, 0, 'x');
    parts.push({ id: 'generator', obj: gRear, ex: [-0.52, 0.18, 0] });
  }

  // 5. Power converter cabinets (3-bay row on +Z rear deck)
  function buildConverter() {
    var g = new THREE.Group(), zMid = 0.40, cabD = 0.46;
    var zFront = zMid + cabD * 0.5, zBack = zMid - cabD * 0.5;
    var bayXs = [-1.405, -1.14, -0.875];

    boxes(g, [
      [0.80, 0.056, cabD + 0.02, m.dk, -1.14, -0.238, zMid],
      [0.82, 0.014, cabD + 0.04, m.md, -1.14, -0.205, zMid],
      [0.81, 0.018, cabD + 0.01, m.ir, -1.14, 0.506, zMid],
      [0.81, 0.054, 0.018, m.md, -1.14, 0.536, zMid + 0.21],
      [0.81, 0.054, 0.018, m.md, -1.14, 0.536, zMid - 0.21]
    ]);

    for (var ci = 0; ci < 3; ci++) {
      var cx = bayXs[ci], cw = 0.258, ch = 0.70, cy = 0.152, hx = cx + cw * 0.5 - 0.034;
      box(g, 0.19, 0.034, 0.012, m.mt, cx, -0.238, zFront + 0.010);
      bolt(g, 0.007, 0.014, false, m.mc, cx - 0.10, -0.258, zFront + 0.018);
      bolt(g, 0.007, 0.014, false, m.mc, cx + 0.10, -0.258, zFront + 0.018);

      cbox(g, cw, ch, cabD, 0.010, m.lt, cx, cy, zMid);
      boxes(g, [
        [cw - 0.022, ch - 0.024, 0.008, m.mt, cx, cy, zFront + 0.001],
        [cw - 0.032, ch - 0.036, 0.014, m.md, cx, cy, zFront + 0.007],
        [0.024, 0.095, 0.008, m.dk, hx, cy + 0.01, zFront + 0.016],
        [0.010, 0.072, 0.018, m.mc, hx, cy + 0.002, zFront + 0.025],
        [0.012, 0.014, 0.014, m.lt, hx, cy + 0.036, zFront + 0.020],
        [cw - 0.030, ch - 0.04, 0.010, m.md, cx, cy, zBack - 0.005]
      ]);
      for (var hi = -1; hi <= 1; hi++) {
        cyl(g, 0.006, 0.028, 8, m.mc, cx - cw * 0.5 + 0.016, cy + hi * 0.22, zFront + 0.015);
      }
      cyl(g, 0.006, 0.008, 8, m.mc, hx, cy - 0.032, zFront + 0.020, 'z');

      louver(g, cw - 0.068, 0.145, 0.018, 6, m.lt, m.dk, cx - 0.006, cy + 0.21, zFront + 0.014, 0);
      louver(g, cw - 0.068, 0.155, 0.018, 6, m.lt, m.dk, cx - 0.006, cy - 0.20, zFront + 0.014, 0);
      louver(g, cw - 0.065, 0.18, 0.016, 6, m.lt, m.dk, cx, cy + 0.16, zBack - 0.010, PI);
      louver(g, cw - 0.065, 0.16, 0.016, 5, m.lt, m.dk, cx, cy - 0.18, zBack - 0.010, PI);

      if (ci === 1) {
        boxes(g, [
          [0.11, 0.085, 0.012, m.dk, cx - 0.012, cy + 0.03, zFront + 0.015],
          [0.092, 0.066, 0.006, m.mt, cx - 0.012, cy + 0.03, zFront + 0.020],
          [0.034, 0.034, 0.008, m.lt, cx - 0.012, cy - 0.052, zFront + 0.016],
          [0.026, 0.009, 0.016, m.mc, cx - 0.012, cy - 0.052, zFront + 0.024, 0, 0, 0.5]
        ]);
      } else {
        boxes(g, [
          [0.085, 0.048, 0.010, m.dk, cx - 0.014, cy + 0.01, zFront + 0.014],
          [0.068, 0.032, 0.006, m.lt, cx - 0.014, cy + 0.01, zFront + 0.018]
        ]);
      }
    }

    var busZs = [zMid - 0.10, zMid, zMid + 0.10];
    for (var ub = 0; ub < 3; ub++) {
      box(g, 0.78, 0.022, 0.014, m.cu, -1.14, 0.542, busZs[ub]);
      for (var si = 0; si < 3; si++) {
        cyl(g, 0.014, 0.022, 8, m.ins, bayXs[si], 0.522, busZs[ub], null, 0.016);
      }
      cyl(g, 0.015, 0.028, 8, m.ins, -0.74, 0.542, busZs[ub], 'x');
    }
    ribs(g, 4, 0.74, 0.024, 0.010, 0.44, 'x', m.lt, -1.14, 0.562, zMid);

    pair(function (my) {
      cyls(g, [
        [0.018, 0.055, 10, m.md, -1.558, 0.16 + my * 0.12, zMid, 'x'],
        [0.030, 0.014, 10, m.mc, -1.584, 0.16 + my * 0.12, zMid, 'x']
      ]);
    });

    parts.push({ id: 'converter', obj: g, ex: [-0.26, 0.12, 0.92] });
  }

  // 6. Nacelle dry-type 3-phase transformer (on -Z rear deck)
  function buildTransformer() {
    var g = new THREE.Group(), zMid = -0.39, limbXs = [-1.36, -1.14, -0.92];

    pair(function (sz) {
      var zs = zMid + sz * 0.16;
      boxes(g, [
        [0.76, 0.044, 0.058, m.ir, -1.14, -0.222, zs],
        [0.78, 0.012, 0.072, m.md, -1.14, -0.194, zs]
      ]);
      pair(function (sx) {
        box(g, 0.09, 0.022, 0.082, m.mt, -1.14 + sx * 0.30, -0.256, zs);
        bolt(g, 0.008, 0.018, false, m.mc, -1.14 + sx * 0.30, -0.200, zs + sz * 0.022);
      });
    });
    ribs(g, 3, 0.54, 0.044, 0.036, 0.34, 'x', m.dk, -1.14, -0.222, zMid);

    var yokeYs = [-0.132, 0.362];
    for (var yi = 0; yi < 2; yi++) {
      var yy = yokeYs[yi];
      boxes(g, [
        [0.68, 0.104, 0.056, m.ir, -1.14, yy, zMid],
        [0.66, 0.084, 0.086, m.dk, -1.14, yy, zMid],
        [0.64, 0.060, 0.106, m.md, -1.14, yy, zMid]
      ]);
      pair(function (cz) {
        boxes(g, [
          [0.72, 0.095, 0.026, m.lt, -1.14, yy, zMid + cz * 0.072],
          [0.72, 0.014, 0.046, m.md, -1.14, yy + 0.044, zMid + cz * 0.082],
          [0.72, 0.014, 0.046, m.md, -1.14, yy - 0.044, zMid + cz * 0.082]
        ]);
      });
      for (var bi = 0; bi < 4; bi++) {
        bolt(g, 0.008, 0.195, true, m.mc, -1.46 + bi * 0.213, yy, zMid, HPI, 0, 0);
      }
    }

    quad(function (tx, tz) {
      cyl(g, 0.007, 0.54, 8, m.mc, -1.14 + tx * 0.345, 0.115, zMid + tz * 0.082);
    });

    var bushGeom = lathe([
      [0.016, 0], [0.028, 0.018], [0.017, 0.032], [0.028, 0.050],
      [0.017, 0.064], [0.026, 0.082], [0.015, 0.100], [0, 0.100]
    ], 12);

    for (var li = 0; li < 3; li++) {
      var lx = limbXs[li];
      box(g, 0.088, 0.39, 0.088, m.ir, lx, 0.115, zMid);
      cyls(g, [
        [0.066, 0.31, 12, m.cu, lx, 0.115, zMid],
        [0.074, 0.34, 12, m.ins, lx, 0.115, zMid],
        [0.098, 0.018, 12, m.ins, lx, 0.285, zMid],
        [0.098, 0.018, 12, m.ins, lx, -0.055, zMid],
        [0.012, 0.020, 8, m.ins, lx, 0.20, zMid + 0.104, 'z'],
        [0.012, 0.020, 8, m.ins, lx, 0.04, zMid + 0.104, 'z'],
        [0.011, 0.036, 8, m.cu, lx, 0.538, zMid - 0.045],
        [0.014, 0.028, 8, m.ins, lx + 0.032, 0.425, zMid + 0.088]
      ]);
      for (var sb = 0; sb < 4; sb++) {
        var sa = (sb / 4) * TAU + PI / 4;
        var sx = lx + Math.cos(sa) * 0.080, sz = zMid + Math.sin(sa) * 0.080;
        box(g, 0.022, 0.022, 0.022, m.ins, sx, 0.302, sz);
        box(g, 0.022, 0.022, 0.022, m.ins, sx, -0.072, sz);
      }
      for (var di = 0; di < 6; di++) {
        cyl(g, 0.095, 0.041, 14, m.cu, lx, -0.015 + di * 0.052, zMid);
      }
      mesh(g, bushGeom, m.ins, lx, 0.422, zMid - 0.045);
      boxes(g, [
        [0.016, 0.25, 0.010, m.cu, lx, 0.14, zMid + 0.118],
        [0.036, 0.024, 0.012, m.cu, lx, 0.556, zMid - 0.045],
        [0.022, 0.12, 0.012, m.cu, lx + 0.032, 0.46, zMid + 0.088]
      ]);
      bolt(g, 0.005, 0.018, true, m.mc, lx, 0.556, zMid - 0.045, HPI, 0, 0);
    }

    boxes(g, [
      [0.009, 0.37, 0.23, m.ins, -1.25, 0.115, zMid],
      [0.009, 0.37, 0.23, m.ins, -1.03, 0.115, zMid],
      [0.48, 0.018, 0.010, m.cu, -1.14, 0.265, zMid + 0.128],
      [0.48, 0.018, 0.010, m.cu, -1.14, 0.495, zMid + 0.098]
    ]);
    pair(function (ll) {
      cbox(g, 0.045, 0.068, 0.018, 0.012, m.md, -1.14 + ll * 0.32, 0.44, zMid);
      cyl(g, 0.014, 0.022, 8, m.dk, -1.14 + ll * 0.32, 0.448, zMid, 'z');
    });

    parts.push({ id: 'transformer', obj: g, ex: [-0.26, 0.16, -0.92] });
  }

  // 7. Yaw bearing, ring gear, 6 yaw drives & 4 brake calipers (sole vermilion on caliper #0)
  function buildYaw() {
    var g = new THREE.Group();

    ring(g, 0.505, 0.375, 0.105, 'y', m.mc, XY, -0.558, 0, true, 0.004);
    boltRing(g, 16, 0.440, 0.009, 0.018, false, 'y', XY, -0.512, 0, m.mc, 0);
    ring(g, 0.568, 0.506, 0.098, 'y', m.ir, XY, -0.562, 0);
    torus(g, 0.506, 0.010, 6, 16, m.mt, XY, -0.508, 0, 'y');

    for (var ti = 0; ti < 32; ti++) {
      var ta = (ti / 32) * TAU;
      box(g, 0.032, 0.090, 0.022, m.md, XY + Math.cos(ta) * 0.578, -0.562, Math.sin(ta) * 0.578, 0, -ta, 0);
    }

    ring(g, 0.572, 0.435, 0.028, 'y', m.mc, XY, -0.665, 0, true, 0.003);
    ring(g, 0.490, 0.395, 0.125, 'y', m.md, XY, -0.715, 0);
    ring(g, 0.535, 0.395, 0.028, 'y', m.ir, XY, -0.780, 0, true, 0.003);
    boltRing(g, 16, 0.508, 0.009, 0.026, true, 'y', XY, -0.780, 0, m.mc, 0);

    for (var di = 0; di < 6; di++) {
      var da = ((15 + di * 60) * PI) / 180, dg = new THREE.Group();
      dg.position.set(XY + Math.cos(da) * 0.648, 0, Math.sin(da) * 0.648);
      dg.rotation.y = -da;

      cyls(dg, [
        [0.078, 0.022, 12, m.lt, 0, -0.514, 0],
        [0.048, 0.088, 12, m.mc, 0, -0.562, 0],
        [0.072, 0.095, 12, m.ir, 0, -0.660, 0],
        [0.078, 0.018, 12, m.md, 0, -0.714, 0],
        [0.064, 0.095, 12, m.md, 0, -0.770, 0],
        [0.072, 0.016, 12, m.lt, 0, -0.824, 0],
        [0.058, 0.185, 12, m.dk, 0, -0.925, 0],
        [0.060, 0.044, 12, m.lt, 0, -1.038, 0, null, 0.052]
      ]);
      boltRing(dg, 4, 0.062, 0.006, 0.016, false, 'y', 0, -0.506, 0, m.mc, PI / 4);
      for (var pt = 0; pt < 8; pt++) {
        var pa = (pt / 8) * TAU;
        box(dg, 0.014, 0.084, 0.011, m.lt, Math.cos(pa) * 0.052, -0.562, Math.sin(pa) * 0.052, 0, -pa, 0);
        box(dg, 0.014, 0.165, 0.008, m.md, Math.cos(pa) * 0.062, -0.925, Math.sin(pa) * 0.062, 0, -pa, 0);
      }
      box(dg, 0.032, 0.054, 0.046, m.lt, 0.064, -0.885, 0);
      g.add(dg);
    }

    var calAngles = [45, 165, 225, 345];
    var calGeom = ext(poly([
      [-0.068, -0.058], [0.068, -0.058], [0.068, 0.058], [-0.068, 0.058],
      [-0.068, 0.022], [0.018, 0.022], [0.018, -0.022], [-0.068, -0.022]
    ]), 0.115, true, 0.005, 4);

    for (var ci = 0; ci < calAngles.length; ci++) {
      var ca = (calAngles[ci] * PI) / 180, cg = new THREE.Group();
      cg.position.set(XY + Math.cos(ca) * 0.570, -0.665, Math.sin(ca) * 0.570);
      cg.rotation.y = -ca;
      mesh(cg, calGeom, ci === 0 ? m.vm : m.ir, 0, 0, 0);
      boxes(cg, [
        [0.068, 0.009, 0.095, m.mt, -0.026, 0.019, 0],
        [0.068, 0.009, 0.095, m.mt, -0.026, -0.019, 0],
        [0.055, 0.105, 0.095, m.md, 0.056, 0.102, 0]
      ]);
      quad(function (sy, sz) {
        cyl(cg, 0.022, 0.018, 10, m.mc, -0.024, sy * 0.066, sz * 0.028);
      });
      pair(function (sz) {
        bolt(cg, 0.007, 0.125, true, m.mc, 0.044, 0, sz * 0.036);
      });
      g.add(cg);
    }

    torus(g, 0.545, 0.008, 6, 16, m.mc, XY, -0.725, 0, 'y');
    parts.push({ id: 'yaw', obj: g, ex: [0, -1.14, 0] });
  }

  // 8. Rooftop cooling radiators & twin axial fans
  function buildCooling() {
    var g = new THREE.Group(), xMid = -1.17, yB = 1.00;

    cbox(g, 0.90, 0.036, 1.32, 0.020, m.ir, xMid, yB + 0.018, 0);
    for (var bx = -1; bx <= 1; bx++) {
      bolt(g, 0.008, 0.016, false, m.mc, xMid + bx * 0.36, yB + 0.038, 0.62);
      bolt(g, 0.008, 0.016, false, m.mc, xMid + bx * 0.36, yB + 0.038, -0.62);
    }
    cyls(g, [
      [0.024, 0.024, 10, m.cu, -0.86, yB - 0.002, 0.24],
      [0.024, 0.024, 10, m.cu, -0.86, yB - 0.002, -0.24]
    ]);
    quad(function (sx, sz) {
      cbox(g, 0.072, 0.23, 0.072, 0.012, m.md, xMid + sx * 0.405, yB + 0.145, sz * 0.615);
    });

    mesh(g, ext(poly([[0, 0], [0.14, 0], [0.02, 0.23], [0, 0.23]]), 1.24, false, 0, 2), m.lt, -0.76, yB + 0.036, 0);
    boxes(g, [
      [0.88, 0.032, 1.30, m.lt, xMid, yB + 0.258, 0],
      [0.80, 0.21, 1.16, m.mt, xMid, yB + 0.14, 0],
      [0.032, 0.20, 1.14, m.dk, -1.59, yB + 0.145, 0]
    ]);

    pair(function (rz) {
      var zBank = rz * 0.615, zH = zBank + rz * 0.030;
      box(g, 0.74, 0.20, 0.032, m.dk, xMid, yB + 0.145, zBank);
      ribs(g, 12, 0.68, 0.010, 0.185, 0.048, 'x', m.lt, xMid, yB + 0.145, zBank + rz * 0.012);
      boxes(g, [
        [0.022, 0.175, 0.024, m.cu, -0.80, yB + 0.145, zH],
        [0.022, 0.175, 0.024, m.cu, -1.54, yB + 0.145, zH]
      ]);
      cyls(g, [
        [0.014, 0.74, 10, m.cu, xMid, yB + 0.228, zH, 'x'],
        [0.014, 0.74, 10, m.cu, xMid, yB + 0.062, zH, 'x'],
        [0.022, 0.014, 8, m.mc, -0.82, yB + 0.228, zH, 'x'],
        [0.022, 0.014, 8, m.mc, -0.82, yB + 0.062, zH, 'x']
      ]);
    });

    ribs(g, 10, 1.06, 0.044, 0.185, 0.010, 'z', m.lt, -1.60, yB + 0.145, 0);
    cyls(g, [
      [0.014, 1.14, 10, m.cu, -1.615, yB + 0.225, 0, 'z'],
      [0.014, 1.14, 10, m.cu, -1.615, yB + 0.065, 0, 'z']
    ]);

    var shroudGeom = lathe([
      [0.268, 0], [0.268, 0.016], [0.242, 0.022], [0.238, 0.072],
      [0.262, 0.092], [0.244, 0.092], [0.218, 0.070], [0.218, 0]
    ], 16);

    pair(function (sf) {
      var fg = new THREE.Group();
      fg.position.set(xMid, yB + 0.272, sf * 0.31);
      cyls(fg, [
        [0.216, 0.018, 16, m.mt, 0, 0.004, 0],
        [0.064, 0.068, 12, m.ir, 0, 0.044, 0, null, 0.068],
        [0.042, 0.018, 12, m.mc, 0, 0.084, 0, null, 0.056]
      ]);
      mesh(fg, shroudGeom, m.md, 0, 0, 0);
      boltRing(fg, 8, 0.256, 0.006, 0.012, false, 'y', 0, 0.018, 0, m.mc, 0);
      for (var st = 0; st < 4; st++) {
        var sa = (st / 4) * TAU + PI / 4;
        box(fg, 0.15, 0.012, 0.012, m.dk, Math.cos(sa) * 0.14, 0.022, Math.sin(sa) * 0.14, 0, -sa, 0);
      }
      for (var bl = 0; bl < 6; bl++) {
        var bg = new THREE.Group();
        bg.rotation.y = (bl / 6) * TAU;
        box(bg, 0.145, 0.008, 0.052, m.mc, 0.132, 0.054, 0, 0.44, 0, 0);
        fg.add(bg);
      }
      torus(fg, 0.195, 0.004, 6, 16, m.lt, 0, 0.092, 0, 'y');
      torus(fg, 0.125, 0.004, 6, 16, m.lt, 0, 0.092, 0, 'y');
      boxes(fg, [[0.45, 0.006, 0.006, m.lt, 0, 0.092, 0], [0.006, 0.006, 0.45, m.lt, 0, 0.092, 0]]);
      g.add(fg);
    });

    parts.push({ id: 'cooling', obj: g, ex: [-0.30, 1.68, 0] });
  }

  // 9. Internal overhead nacelle crane (rails, bridge, hoist & hook)
  function buildCrane() {
    var g = new THREE.Group(), yRail = 0.80, xBr = 0.42, yBr = 0.745, yHoist = 0.678;
    var hangXs = [-1.26, -0.58, 0.10, 0.78];

    pair(function (rz) {
      var zR = rz * 0.54;
      ibeam(g, 2.34, 0.074, 0.012, 0.064, 0.014, 'x', m.md, m.lt, m.lt, -0.24, yRail, zR);
      for (var hi = 0; hi < hangXs.length; hi++) {
        var hx = hangXs[hi];
        boxes(g, [
          [0.012, 0.076, 0.056, m.ir, hx, yRail, zR],
          [0.078, 0.014, 0.088, m.md, hx, yRail + 0.056, zR]
        ]);
        bolt(g, 0.006, 0.016, false, m.mc, hx - 0.022, yRail + 0.064, zR + rz * 0.026);
        bolt(g, 0.006, 0.016, false, m.mc, hx + 0.022, yRail + 0.064, zR + rz * 0.026);
      }
      boxes(g, [
        [0.028, 0.068, 0.048, m.mt, 0.935, yRail, zR],
        [0.028, 0.068, 0.048, m.mt, -1.415, yRail, zR],
        [0.24, 0.052, 0.088, m.ir, xBr, yBr + 0.02, zR]
      ]);
      cyls(g, [
        [0.024, 0.072, 10, m.mc, xBr - 0.085, yBr + 0.032, zR, 'z'],
        [0.024, 0.072, 10, m.mc, xBr + 0.085, yBr + 0.032, zR, 'z']
      ]);
    });

    boxes(g, [
      [0.036, 0.034, 1.14, m.ir, -1.39, yRail + 0.032, 0],
      [0.036, 0.034, 1.14, m.ir, 0.91, yRail + 0.032, 0]
    ]);
    pipe(g, [
      [-1.32, yRail - 0.03, -0.585], [-0.98, yRail - 0.10, -0.585],
      [-0.62, yRail - 0.03, -0.585], [-0.26, yRail - 0.10, -0.585],
      [0.08, yRail - 0.03, -0.585], [0.28, yRail - 0.09, -0.585],
      [0.42, yRail - 0.03, -0.575]
    ], 0.007, 20, 6, m.mt);

    ibeam(g, 1.06, 0.062, 0.018, 0.074, 0.014, 'z', m.md, m.lt, m.lt, xBr, yBr, 0);

    pair(function (tx) {
      box(g, 0.014, 0.085, 0.18, m.ir, xBr + tx * 0.048, yHoist + 0.024, 0);
      cyls(g, [
        [0.016, 0.016, 8, m.mc, xBr + tx * 0.034, yBr - 0.018, -0.065, 'x'],
        [0.016, 0.016, 8, m.mc, xBr + tx * 0.034, yBr - 0.018, 0.065, 'x']
      ]);
      cbox(g, 0.056, 0.058, 0.014, 0.012, m.lt, xBr, 0.545, tx * 0.020);
    });

    cyls(g, [
      [0.026, 0.078, 10, m.md, xBr - 0.06, yBr + 0.015, 0.61, 'z'],
      [0.038, 0.125, 12, m.dk, xBr, yHoist, 0, 'z'],
      [0.036, 0.105, 10, m.md, xBr, yHoist, 0.118, 'z'],
      [0.032, 0.064, 10, m.ir, xBr, yHoist, -0.095, 'z'],
      [0.0045, 0.115, 6, m.mc, xBr, 0.605, -0.022],
      [0.0045, 0.115, 6, m.mc, xBr, 0.605, 0.022],
      [0.026, 0.022, 12, m.dk, xBr, 0.545, 0, 'z'],
      [0.012, 0.026, 8, m.mc, xBr, 0.506, 0]
    ]);
    for (var wr = -2; wr <= 2; wr++) {
      torus(g, 0.040, 0.004, 6, 12, m.mc, xBr, yHoist, wr * 0.018);
    }
    bolt(g, 0.007, 0.054, true, m.mc, xBr, 0.545, 0, HPI, 0, 0);
    pipe(g, [
      [xBr, 0.496, 0], [xBr + 0.022, 0.480, 0], [xBr + 0.020, 0.456, 0],
      [xBr - 0.004, 0.450, 0], [xBr - 0.024, 0.464, 0], [xBr - 0.018, 0.482, 0]
    ], 0.009, 14, 8, m.mc);
    box(g, 0.022, 0.005, 0.006, m.lt, xBr - 0.008, 0.484, 0, 0, 0, 0.55);

    parts.push({ id: 'crane', obj: g, ex: [0, 0.62, 0] });
  }

  // 10. Split chamfered nacelle cover (upper lid & lower shell)
  function makeWallWithShaftCutout(isUpper) {
    var s = new THREE.Shape(), rCut = 0.36, segs = 14, i, a;
    if (isUpper) {
      var dy = 0.20 - YA, u0 = Math.sqrt(rCut * rCut - dy * dy);
      var a0 = Math.atan2(dy, u0), a1 = PI - a0;
      s.moveTo(u0, 0.20);
      s.lineTo(0.92, 0.20);
      s.lineTo(0.92, 0.76);
      s.lineTo(0.70, 0.98);
      s.lineTo(-0.70, 0.98);
      s.lineTo(-0.92, 0.76);
      s.lineTo(-0.92, 0.20);
      s.lineTo(-u0, 0.20);
      for (i = 0; i <= segs; i++) {
        a = a1 - (a1 - a0) * (i / segs);
        s.lineTo(Math.cos(a) * rCut, YA + Math.sin(a) * rCut);
      }
    } else {
      var dy2 = 0.18 - YA, u1 = Math.sqrt(rCut * rCut - dy2 * dy2), al = Math.atan2(dy2, u1);
      s.moveTo(-0.74, -0.54);
      s.lineTo(0.74, -0.54);
      s.lineTo(0.92, -0.36);
      s.lineTo(0.92, 0.18);
      s.lineTo(u1, 0.18);
      for (i = 0; i <= segs; i++) {
        a = al - (PI + 2 * al) * (i / segs);
        s.lineTo(Math.cos(a) * rCut, YA + Math.sin(a) * rCut);
      }
      s.lineTo(-0.92, 0.18);
      s.lineTo(-0.92, -0.36);
    }
    s.closePath();
    return ext(s, 0.048, true, 0.008, 8);
  }

  function buildCover() {
    var xF = 1.48, xR = -1.76, lenX = xF - xR, midX = (xF + xR) * 0.5;
    var seamXs = [-1.18, -0.42, 0.34, 1.06];

    // Upper cover
    var gUp = new THREE.Group();
    var upArch = poly([
      [0.92, 0.20], [0.92, 0.76], [0.70, 0.98], [-0.70, 0.98],
      [-0.92, 0.76], [-0.92, 0.20], [-0.87, 0.20], [-0.87, 0.74],
      [-0.68, 0.93], [0.68, 0.93], [0.87, 0.74], [0.87, 0.20]
    ]);
    mesh(gUp, ext(upArch, lenX, true, 0.018, 4), m.sh, midX, 0, 0, 0, HPI, 0);
    mesh(gUp, makeWallWithShaftCutout(true), m.sh, xF, 0, 0, 0, HPI, 0);
    mesh(gUp, arcBand(0.365, 0.315, 0.12, PI - 0.12, 12, 0.056), m.mt, xF + 0.012, YA, 0, 0, HPI, 0);

    var rearUp = poly([[-0.92, 0.20], [0.92, 0.20], [0.92, 0.76], [0.70, 0.98], [-0.70, 0.98], [-0.92, 0.76]]);
    mesh(gUp, ext(rearUp, 0.048, true, 0.008, 4), m.sh, xR, 0, 0, 0, HPI, 0);
    louver(gUp, 1.08, 0.42, 0.026, 7, m.tr, m.dk, xR - 0.026, 0.56, 0, -HPI);

    var ribGeom = ext(poly([
      [0.865, 0.22], [0.865, 0.74], [0.675, 0.925], [-0.675, 0.925],
      [-0.865, 0.74], [-0.865, 0.22], [-0.83, 0.22], [-0.83, 0.72],
      [-0.655, 0.89], [0.655, 0.89], [0.83, 0.72], [0.83, 0.22]
    ]), 0.034, false, 0, 4);
    var ribXs = [-1.30, -0.58, 0.18, 0.94];
    for (var ir = 0; ir < ribXs.length; ir++) {
      mesh(gUp, ribGeom, m.tr, ribXs[ir], 0, 0, 0, HPI, 0);
    }

    pair(function (sz) {
      box(gUp, lenX + 0.04, 0.026, 0.056, m.tr, midX, 0.213, sz * 0.942);
      for (var fb = 0; fb < 9; fb++) {
        bolt(gUp, 0.008, 0.024, false, m.mc, xR + 0.16 + fb * 0.365, 0.228, sz * 0.955);
      }
      for (var sm = 0; sm < seamXs.length; sm++) {
        box(gUp, 0.026, 0.54, 0.016, m.tr, seamXs[sm], 0.49, sz * 0.928);
      }
      louver(gUp, 0.52, 0.32, 0.022, 6, m.tr, m.dk, -1.46, 0.48, sz * 0.928, sz > 0 ? 0 : PI);
      boxes(gUp, [
        [0.38, 0.38, 0.014, m.tr, -0.04, 0.48, sz * 0.926],
        [0.34, 0.34, 0.012, m.sh, -0.04, 0.48, sz * 0.930],
        [0.014, 0.065, 0.016, m.mc, 0.10, 0.48, sz * 0.940]
      ]);
      cyl(gUp, 0.007, 1.62, 6, m.mc, 0.36, 1.045, sz * 0.64, 'x');
      for (var ps = 0; ps < 4; ps++) {
        cyl(gUp, 0.007, 0.065, 6, m.md, -0.40 + ps * 0.51, 1.012, sz * 0.64);
      }
    });

    cbox(gUp, 0.62, 0.032, 0.72, 0.024, m.tr, 0.78, 0.996, 0);
    cbox(gUp, 0.54, 0.024, 0.64, 0.018, m.sh, 0.78, 1.016, 0);
    cbox(gUp, 0.92, 0.020, 1.34, 0.022, m.tr, -1.17, 0.990, 0);
    boxes(gUp, [
      [0.020, 0.022, 0.16, m.mc, 0.55, 1.032, 0],
      [0.78, 0.016, 1.18, m.mt, -1.17, 0.996, 0]
    ]);
    quad(function (hx, hz) {
      bolt(gUp, 0.007, 0.014, false, m.mc, 0.78 + hx * 0.25, 1.028, hz * 0.29);
    });
    parts.push({ id: 'cover', obj: gUp, ex: [0, 1.46, 0] });

    // Lower shell
    var gLow = new THREE.Group();
    var lowTub = poly([
      [0.92, 0.18], [0.92, -0.36], [0.74, -0.54], [-0.74, -0.54],
      [-0.92, -0.36], [-0.92, 0.18], [-0.87, 0.18], [-0.87, -0.34],
      [-0.72, -0.49], [0.72, -0.49], [0.87, -0.34], [0.87, 0.18]
    ]);
    mesh(gLow, ext(lowTub, 1.18, true, 0.010, 4), m.sh, -1.17, 0, 0, 0, HPI, 0);
    mesh(gLow, ext(lowTub, 0.54, true, 0.010, 4), m.sh, 1.21, 0, 0, 0, HPI, 0);

    var skirtR = poly([[0.92, 0.18], [0.92, -0.36], [0.79, -0.49], [0.75, -0.45], [0.87, -0.34], [0.87, 0.18]]);
    var skirtL = poly([[-0.87, 0.18], [-0.87, -0.34], [-0.75, -0.45], [-0.79, -0.49], [-0.92, -0.36], [-0.92, 0.18]]);
    mesh(gLow, ext(skirtR, 1.52, false, 0, 4), m.sh, XY, 0, 0, 0, HPI, 0);
    mesh(gLow, ext(skirtL, 1.52, false, 0, 4), m.sh, XY, 0, 0, 0, HPI, 0);
    ring(gLow, 0.77, 0.735, 0.032, 'y', m.tr, XY, -0.478, 0);

    mesh(gLow, makeWallWithShaftCutout(false), m.sh, xF, 0, 0, 0, HPI, 0);
    mesh(gLow, arcBand(0.365, 0.315, -PI + 0.06, -0.06, 12, 0.056), m.mt, xF + 0.012, YA, 0, 0, HPI, 0);

    var rearLow = poly([[-0.74, -0.54], [0.74, -0.54], [0.92, -0.36], [0.92, 0.18], [-0.92, 0.18], [-0.92, -0.36]]);
    mesh(gLow, ext(rearLow, 0.048, true, 0.008, 4), m.sh, xR, 0, 0, 0, HPI, 0);
    cbox(gLow, 0.022, 0.34, 0.58, 0.018, m.tr, xR - 0.022, -0.16, 0);
    box(gLow, 0.014, 0.28, 0.50, m.md, xR - 0.032, -0.16, 0);

    pair(function (lz) {
      boxes(gLow, [
        [lenX + 0.04, 0.024, 0.056, m.tr, midX, 0.168, lz * 0.942],
        [lenX + 0.03, 0.008, 0.050, m.mt, midX, 0.184, lz * 0.942],
        [lenX - 0.06, 0.024, 0.020, m.tr, midX, -0.34, lz * 0.916]
      ]);
      for (var lm = 0; lm < seamXs.length; lm++) {
        box(gLow, 0.026, 0.50, 0.016, m.tr, seamXs[lm], -0.10, lz * 0.928);
      }
    });

    ribs(gLow, 4, 0.92, 0.024, 0.022, 1.38, 'x', m.tr, -1.17, -0.550, 0);
    ribs(gLow, 2, 0.32, 0.024, 0.022, 1.38, 'x', m.tr, 1.21, -0.550, 0);
    parts.push({ id: 'cover', obj: gLow, ex: [0, -0.76, 0] });
  }

  buildBedplate();
  buildMainShaft();
  buildGearbox();
  buildGenerator();
  buildConverter();
  buildTransformer();
  buildYaw();
  buildCooling();
  buildCrane();
  buildCover();

  return parts;
};
