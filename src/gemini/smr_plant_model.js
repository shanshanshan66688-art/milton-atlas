window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.smr_plant = function (THREE) {
  var parts = [];
  var HP = Math.PI * 0.5;
  var TP = Math.PI * 2;

  // Strict palette: 5 architectural/metallic grays, copper, beige insulation, single vermilion
  function mkM(c, m, r, op) {
    var o = { color: c, metalness: m, roughness: r };
    if (op) {
      o.transparent = true;
      o.opacity = op;
      o.depthWrite = false;
      o.side = THREE.DoubleSide;
    }
    return new THREE.MeshStandardMaterial(o);
  }

  var M = {
    sD: mkM(0x4c545d, 0.78, 0.36),
    sM: mkM(0x5b636c, 0.80, 0.32),
    sB: mkM(0x6c7580, 0.76, 0.30),
    sL: mkM(0x7e8791, 0.82, 0.26),
    sH: mkM(0x9aa3ad, 0.86, 0.22),
    cD: mkM(0x5b636c, 0.08, 0.82),
    cM: mkM(0x6c7580, 0.08, 0.80),
    cL: mkM(0x7e8791, 0.08, 0.78),
    gS: mkM(0x9aa3ad, 0.06, 0.84),
    sc: mkM(0x4c545d, 0.22, 0.42),
    wG: mkM(0x9aa3ad, 0.14, 0.34, 0.22),
    rG: mkM(0x7e8791, 0.16, 0.36, 0.25),
    wS: mkM(0x7e8791, 0.16, 0.14, 0.42),
    cu: mkM(0xb87333, 0.86, 0.24),
    is: mkM(0xc9a66b, 0.12, 0.58),
    vr: mkM(0xc8102e, 0.28, 0.38)
  };

  // Shared site layout coordinates
  var YG = -0.32;
  var YPF = -0.88;
  var YW = -0.39;
  var CX = -0.42;
  var CZ = 0.10;
  var HX = -0.42;
  var HZ = -0.54;
  var TY = 0.34;
  var TZ = -0.48;

  // Core geometry helpers
  function mesh(p, g, m, x, y, z, rx, ry, rz) {
    var o = new THREE.Mesh(g, m);
    o.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) o.rotation.set(rx || 0, ry || 0, rz || 0);
    p.add(o);
    return o;
  }

  function box(p, w, h, d, m, x, y, z, rx, ry, rz) {
    return mesh(p, new THREE.BoxGeometry(w, h, d), m, x, y, z, rx, ry, rz);
  }

  function boxes(p, list) {
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      box(p, r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9]);
    }
  }

  function cone(p, rt, rb, h, seg, m, x, y, z, ax) {
    return mesh(p, new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z, ax === 'z' ? HP : 0, 0, ax === 'x' ? HP : 0);
  }

  function cyl(p, r, h, seg, m, x, y, z, ax) {
    return cone(p, r, r, h, seg, m, x, y, z, ax);
  }

  function torus(p, R, r, rs, ts, m, x, y, z, rx, ry, rz, arc) {
    return mesh(p, new THREE.TorusGeometry(R, r, rs, ts, arc || TP), m, x, y, z, rx, ry, rz);
  }

  function poly(pts) {
    var s = new THREE.Shape();
    s.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
    s.closePath();
    return s;
  }

  function extrude(shape, depth, bevel, bSize, cSeg) {
    var g = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: !!bevel,
      bevelThickness: bevel ? (bSize || 0.003) : 0,
      bevelSize: bevel ? (bSize || 0.003) : 0,
      bevelSegments: bevel ? 1 : 0,
      curveSegments: cSeg || 8
    });
    g.translate(0, 0, -depth * 0.5);
    return g;
  }

  function cbox(p, w, h, d, ch, m, x, y, z, rx, ry, rz) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var c = Math.min(ch, hw * 0.4, hh * 0.4);
    var s = poly([
      [-hw + c, -hh], [hw - c, -hh], [hw, -hh + c], [hw, hh - c],
      [hw - c, hh], [-hw + c, hh], [-hw, hh - c], [-hw, -hh + c]
    ]);
    return mesh(p, extrude(s, d, false, 0, 4), m, x, y, z, rx, ry, rz);
  }

  function lathe(p, pts, seg, m, x, y, z, rx, ry, rz) {
    var v = [];
    for (var i = 0; i < pts.length; i++) v.push(new THREE.Vector2(pts[i][0], pts[i][1]));
    return mesh(p, new THREE.LatheGeometry(v, seg), m, x, y, z, rx, ry, rz);
  }

  function arcPts(out, rx, cy, ry, a0, a1, n) {
    for (var i = 0; i <= n; i++) {
      var a = a0 + (a1 - a0) * (i / n);
      out.push([Math.max(0.0001, Math.cos(a) * rx), cy + Math.sin(a) * ry]);
    }
  }

  function bolt(p, r, len, m, x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    var bm = m || M.sH;
    cyl(g, r * 1.85, r * 1.25, 6, bm, 0, len * 0.5 + r * 0.62, 0);
    cyl(g, r * 2.25, r * 0.35, 8, M.sL, 0, len * 0.5 + r * 0.12, 0);
    if (len > 0.004) cyl(g, r, len, 6, bm, 0, 0, 0);
    p.add(g);
    return g;
  }

  function boltRing(p, n, rad, ax, br, bl, m, x, y, z, ph) {
    var p0 = ph || 0;
    for (var i = 0; i < n; i++) {
      var a = p0 + (i / n) * TP;
      var ca = Math.cos(a) * rad;
      var sa = Math.sin(a) * rad;
      if (ax === 'y') bolt(p, br, bl, m, x + ca, y, z + sa);
      else if (ax === 'x') bolt(p, br, bl, m, x, y + ca, z + sa, 0, 0, -HP);
      else bolt(p, br, bl, m, x + ca, y + sa, z, HP, 0, 0);
    }
  }

  function flange(p, rOut, rIn, thk, ax, nBolts, m, x, y, z, gask) {
    cyl(p, rOut, thk, 14, m || M.sL, x, y, z, ax);
    if (gask) {
      cyl(
        p, rOut * 0.94, 0.004, 14, M.is,
        x + (ax === 'x' ? thk * 0.52 : 0),
        y + (ax === 'y' ? thk * 0.52 : 0),
        z + (ax === 'z' ? thk * 0.52 : 0), ax
      );
    }
    if (nBolts > 0) {
      var bRad = (rOut + Math.max(rIn, rOut * 0.55)) * 0.5;
      var br = Math.max(0.0045, Math.min(0.009, (rOut - rIn) * 0.20));
      boltRing(p, nBolts, bRad, ax, br, thk * 1.15, M.sH, x, y, z);
    }
  }

  function pipe(p, pts, r, bendR, tubSeg, radSeg, m) {
    var cs = [];
    for (var i = 0; i < pts.length; i++) cs.push(new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]));
    var out = [cs[0].clone()];
    var br = bendR || r * 2.2;
    for (var j = 1; j < cs.length - 1; j++) {
      var cur = cs[j];
      var v1 = cs[j - 1].clone().sub(cur);
      var v2 = cs[j + 1].clone().sub(cur);
      var rad = Math.min(br, v1.length() * 0.42, v2.length() * 0.42);
      v1.normalize();
      v2.normalize();
      out.push(
        cur.clone().addScaledVector(v1, rad),
        cur.clone().addScaledVector(v1, rad * 0.30).addScaledVector(v2, rad * 0.30),
        cur.clone().addScaledVector(v2, rad)
      );
    }
    out.push(cs[cs.length - 1].clone());
    var curve = new THREE.CatmullRomCurve3(out, false, 'centripetal', 0.5);
    mesh(p, new THREE.TubeGeometry(curve, tubSeg || 24, r, radSeg || 10, false), m || M.sL);
    return curve;
  }

  function hcol(p, h, w, d, m, x, yBase, z, ry) {
    var g = new THREE.Group();
    g.position.set(x, yBase + h * 0.5, z);
    if (ry) g.rotation.y = ry;
    var tf = Math.max(0.008, d * 0.22);
    var tw = Math.max(0.008, w * 0.22);
    boxes(g, [
      [w, h, tf, m, 0, 0, d * 0.5 - tf * 0.5],
      [w, h, tf, m, 0, 0, -d * 0.5 + tf * 0.5],
      [tw, h, d - tf * 2, m, 0, 0, 0],
      [w + 0.024, 0.012, d + 0.024, M.sD, 0, -h * 0.5 + 0.006, 0]
    ]);
    p.add(g);
    return g;
  }

  function bayWall(p, w, h, t, bays, mW, mF, x, yBase, z, ry) {
    var g = new THREE.Group();
    g.position.set(x, yBase, z);
    if (ry) g.rotation.y = ry;
    var cur = -w * 0.5;
    var ft = t + 0.014;
    var fw = 0.022;
    for (var i = 0; i < bays.length; i++) {
      var b = bays[i];
      var x0 = b[0], x1 = b[1], y0 = b[2], y1 = b[3], muls = b[4];
      if (x0 > cur + 0.002) box(g, x0 - cur, h, t, mW, (cur + x0) * 0.5, h * 0.5, 0);
      var bw = x1 - x0;
      var bx = (x0 + x1) * 0.5;
      var oh = y1 - y0;
      var oy = (y0 + y1) * 0.5;
      if (y0 > 0.002) {
        box(g, bw, y0, t, mW, bx, y0 * 0.5, 0);
        box(g, bw + fw * 2, fw, ft + 0.008, mF, bx, y0 - fw * 0.3, 0);
      }
      if (y1 < h - 0.002) box(g, bw, h - y1, t, mW, bx, (y1 + h) * 0.5, 0);
      boxes(g, [
        [fw, oh, ft, mF, x0 + fw * 0.5, oy, 0],
        [fw, oh, ft, mF, x1 - fw * 0.5, oy, 0],
        [bw + fw, fw * 1.15, ft + 0.006, mF, bx, y1 + fw * 0.25, 0]
      ]);
      for (var k = 1; k <= muls; k++) {
        box(g, 0.012, oh - fw, t * 0.85, mF, x0 + (bw * k) / (muls + 1), oy, 0);
      }
      cur = x1;
    }
    if (cur < w * 0.5 - 0.002) box(g, w * 0.5 - cur, h, t, mW, (cur + w * 0.5) * 0.5, h * 0.5, 0);
    p.add(g);
    return g;
  }

  function rail(p, x0, z0, x1, z1, yBase, h, nPosts, m) {
    var dx = x1 - x0;
    var dz = z1 - z0;
    var len = Math.sqrt(dx * dx + dz * dz);
    var ang = Math.atan2(dx, dz);
    var rm = m || M.sH;
    for (var i = 0; i <= nPosts; i++) {
      var t = i / nPosts;
      cyl(p, 0.0045, h, 6, rm, x0 + dx * t, yBase + h * 0.5, z0 + dz * t);
    }
    var mx = (x0 + x1) * 0.5;
    var mz = (z0 + z1) * 0.5;
    mesh(p, new THREE.CylinderGeometry(0.0055, 0.0055, len, 6), rm, mx, yBase + h, mz, HP, 0, -ang);
    mesh(p, new THREE.CylinderGeometry(0.004, 0.004, len, 6), rm, mx, yBase + h * 0.52, mz, HP, 0, -ang);
  }

  function bearing(p, x, yBase, z, sY, sR) {
    var g = new THREE.Group();
    var hLow = sY - yBase;
    cbox(g, 0.095, 0.018, 0.24, 0.010, M.sD, x, yBase + 0.009, z);
    boxes(g, [
      [0.072, hLow - 0.018, 0.18, M.sM, x, yBase + 0.018 + (hLow - 0.018) * 0.5, z],
      [0.082, 0.016, 0.21, M.sL, x, sY - 0.006, z]
    ]);
    cyl(g, sR * 1.95, 0.078, 12, M.sB, x, sY, z, 'x');
    cbox(g, 0.068, sR * 1.3, 0.17, 0.012, M.sL, x, sY + sR * 0.72, z);
    for (var s = -1; s <= 1; s += 2) bolt(g, 0.0055, 0.022, M.sH, x, sY + sR * 1.38, z + s * 0.062);
    cyl(g, 0.009, 0.018, 8, M.sH, x, sY - 0.055, z + 0.096, 'z');
    p.add(g);
    return g;
  }

  function runway(p, xG, xR, xB, zs, i0, i1) {
    box(p, 0.088, 0.064, 1.75, M.sD, xG, 0.838, -0.075);
    box(p, 0.026, 0.014, 1.75, M.sH, xR, 0.873, -0.075);
    for (var i = i0; i < i1; i++) cbox(p, 0.095, 0.085, 0.022, 0.014, M.sM, xB, 0.775, zs[i]);
  }

  // 1. REACTOR BUILDING & SITE GROUND SLAB (id = 'building')
  function buildBuilding() {
    // 1a. Light-gray site ground slab with recessed pool pit cutout
    var gSlab = new THREE.Group();
    var slabShape = poly([[-1.86, -1.34], [1.86, -1.34], [1.86, 1.34], [-1.86, 1.34]]);
    var pitHole = new THREE.Path();
    pitHole.moveTo(-1.62, -0.90);
    pitHole.lineTo(-1.62, 0.76);
    pitHole.lineTo(0.04, 0.76);
    pitHole.lineTo(0.04, -0.90);
    pitHole.closePath();
    slabShape.holes.push(pitHole);
    mesh(gSlab, extrude(slabShape, 0.05, true, 0.004, 4), M.gS, 0, YG - 0.025, 0, HP);

    boxes(gSlab, [
      [3.74, 0.012, 0.024, M.cL, 0, YG - 0.044, -1.34],
      [3.74, 0.012, 0.024, M.cL, 0, YG - 0.044, 1.34],
      [0.024, 0.012, 2.70, M.cL, -1.86, YG - 0.044, 0],
      [0.024, 0.012, 2.70, M.cL, 1.86, YG - 0.044, 0],
      [1.54, 0.008, 1.06, M.cL, 1.05, YG + 0.002, -0.58],
      [1.32, 0.008, 0.96, M.cL, 1.07, YG + 0.002, 0.71],
      [0.76, 0.006, 0.28, M.cM, -0.79, YG + 0.002, 1.06],
      [0.24, 0.006, 0.92, M.cM, 0.28, YG + 0.002, 0.44]
    ]);
    parts.push({ id: 'building', obj: gSlab, ex: [0, -0.18, 0] });

    var y0 = YG + 0.002;
    var wallH = 1.498;
    var yTop = y0 + wallH;
    var colXs = [-1.69, -1.24, -0.79, -0.34, 0.11];
    var colZs = [-0.99, -0.54, -0.09, 0.36, 0.85];
    var girtYs = [y0 + 0.018, y0 + 0.56, y0 + 1.12, yTop - 0.022];

    // 1b. Back-Left L-Shell (-X and -Z translucent walls + frame + left runway)
    var gBL = new THREE.Group();
    for (var i = 0; i < 4; i++) hcol(gBL, wallH, 0.056, 0.056, M.sM, -1.69, y0, colZs[i]);
    for (var j = 1; j < colXs.length; j++) hcol(gBL, wallH, 0.056, 0.056, M.sM, colXs[j], y0, -0.99);
    for (var g1 = 0; g1 < girtYs.length; g1++) {
      box(gBL, 0.036, 0.036, 1.82, M.sD, -1.69, girtYs[g1], -0.10);
      box(gBL, 1.80, 0.036, 0.036, M.sD, -0.76, girtYs[g1], -0.99);
    }
    bayWall(gBL, 1.836, wallH, 0.024, [[-0.68, -0.44, 0, 0.42, 0]], M.wG, M.sM, -1.69, y0, -0.101, HP);
    bayWall(gBL, 1.798, wallH, 0.024, [
      [-0.62, -0.14, 0.92, 1.24, 2],
      [0.14, 0.62, 0.92, 1.24, 2]
    ], M.wG, M.sM, -0.759, y0, -0.99);
    for (var s = -1; s <= 1; s += 2) {
      box(gBL, 0.014, 0.64, 0.014, M.sL, -1.69, y0 + 0.84, -0.765, s * 0.68, 0, 0);
      box(gBL, 0.014, 0.64, 0.014, M.sL, -1.465, y0 + 0.84, -0.99, 0, 0, s * 0.68);
    }
    runway(gBL, -1.605, -1.60, -1.61, colZs, 0, 4);
    parts.push({ id: 'building', obj: gBL, ex: [-0.56, 0.16, -0.56] });

    // 1c. Front-Right L-Shell (+Z equipment bay door + +X wall + right runway)
    var gFR = new THREE.Group();
    for (var i2 = 0; i2 < 4; i2++) hcol(gFR, wallH, 0.056, 0.056, M.sM, colXs[i2], y0, 0.85);
    for (var j2 = 1; j2 < colZs.length; j2++) hcol(gFR, wallH, 0.056, 0.056, M.sM, 0.11, y0, colZs[j2]);
    for (var g2 = 0; g2 < girtYs.length; g2++) {
      if (g2 > 0) box(gFR, 1.80, 0.036, 0.036, M.sD, -0.82, girtYs[g2], 0.85);
      box(gFR, 0.036, 0.036, 1.82, M.sD, 0.11, girtYs[g2], -0.04);
    }
    bayWall(gFR, 1.798, wallH, 0.024, [
      [-0.30, 0.30, 0, 0.78, 0],
      [-0.74, -0.44, 0.94, 1.24, 1],
      [0.44, 0.74, 0.94, 1.24, 1]
    ], M.wG, M.sM, -0.821, y0, 0.85);
    cbox(gFR, 0.66, 0.088, 0.084, 0.014, M.sD, -0.82, y0 + 0.825, 0.862);
    box(gFR, 0.60, 0.016, 0.032, M.sL, -0.82, y0 + 0.785, 0.855);
    for (var bx = -1; bx <= 1; bx += 2) cone(gFR, 0.014, 0.016, 0.14, 8, M.sD, -0.82 + bx * 0.34, y0 + 0.07, 0.90);

    bayWall(gFR, 1.838, wallH, 0.024, [
      [-0.58, -0.08, 0.94, 1.24, 2],
      [0.16, 0.64, 0.94, 1.24, 2]
    ], M.wG, M.sM, 0.11, y0, -0.039, HP);
    cbox(gFR, 0.036, 0.24, 0.24, 0.016, M.sM, 0.116, 0.44, -0.48);
    flange(gFR, 0.068, 0.038, 0.034, 'x', 8, M.sL, 0.142, 0.44, -0.48, 1);
    runway(gFR, 0.025, 0.02, 0.03, colZs, 1, 5);
    parts.push({ id: 'building', obj: gFR, ex: [0.14, 0.10, 0.94] });

    // 1d. Translucent pitched roof + 5 steel portal trusses + ridge ventilator monitor
    var gRoof = new THREE.Group();
    var rY = 1.182;
    var rPeak = 1.32;
    var rMidX = -0.79;
    var halfW = 0.95;
    var rise = rPeak - rY;
    var slopeLen = Math.sqrt(halfW * halfW + rise * rise);
    var slopeAng = Math.atan2(rise, halfW);

    boxes(gRoof, [
      [1.90, 0.044, 0.038, M.sD, rMidX, rY + 0.022, -1.02],
      [1.90, 0.044, 0.038, M.sD, rMidX, rY + 0.022, 0.88],
      [0.038, 0.044, 1.94, M.sD, -1.73, rY + 0.022, -0.07],
      [0.038, 0.044, 1.94, M.sD, 0.15, rY + 0.022, -0.07]
    ]);
    for (var ti = 0; ti < colZs.length; ti++) {
      var tz = colZs[ti];
      boxes(gRoof, [
        [1.84, 0.026, 0.028, M.sM, rMidX, rY + 0.018, tz],
        [slopeLen, 0.024, 0.026, M.sM, rMidX - halfW * 0.5, (rY + rPeak) * 0.5, tz, 0, 0, slopeAng],
        [slopeLen, 0.024, 0.026, M.sM, rMidX + halfW * 0.5, (rY + rPeak) * 0.5, tz, 0, 0, -slopeAng],
        [0.020, rise - 0.01, 0.022, M.sL, rMidX, (rY + rPeak) * 0.5, tz],
        [0.018, rise * 0.52, 0.018, M.sL, rMidX - 0.46, rY + rise * 0.28, tz],
        [0.018, rise * 0.52, 0.018, M.sL, rMidX + 0.46, rY + rise * 0.28, tz]
      ]);
    }
    var purlXs = [-1.42, -1.10, -0.79, -0.48, -0.16];
    for (var pi = 0; pi < purlXs.length; pi++) {
      var px = purlXs[pi];
      box(gRoof, 0.022, 0.020, 1.90, M.sL, px, rPeak - Math.abs(px - rMidX) * (rise / halfW) - 0.006, -0.07);
    }
    for (var rs = -1; rs <= 1; rs += 2) {
      box(gRoof, slopeLen + 0.02, 0.016, 1.94, M.rG, rMidX + rs * halfW * 0.5, (rY + rPeak) * 0.5 + 0.014, -0.07, 0, 0, -rs * slopeAng);
    }
    cbox(gRoof, 0.24, 0.058, 1.24, 0.014, M.sM, rMidX, rPeak + 0.032, -0.07);
    box(gRoof, 0.28, 0.014, 1.28, M.sL, rMidX, rPeak + 0.064, -0.07);
    for (var vi = -1; vi <= 1; vi += 2) {
      cone(gRoof, 0.036, 0.040, 0.055, 10, M.sL, rMidX, rPeak + 0.095, -0.07 + vi * 0.42);
      cone(gRoof, 0.052, 0.044, 0.016, 10, M.sD, rMidX, rPeak + 0.125, -0.07 + vi * 0.42);
    }
    parts.push({ id: 'building', obj: gRoof, ex: [-0.16, 1.22, -0.06] });
  }

  // 2. REACTOR POOL & SPENT FUEL POOL (id = 'pool')
  function buildPools() {
    var g = new THREE.Group();
    var yBot = -0.94;
    var yTop = -0.30;
    var pH = yTop - yBot;
    var yMid = (yBot + yTop) * 0.5;

    // Concrete base, perimeter walls, transfer canal divider, sluice gate & stainless rim copings
    boxes(g, [
      [1.62, 0.06, 1.62, M.cD, -0.79, yBot + 0.03, -0.07],
      [0.06, pH, 1.62, M.cM, -1.57, yMid, -0.07],
      [0.06, pH, 1.62, M.cM, -0.01, yMid, -0.07],
      [1.50, pH, 0.06, M.cM, -0.79, yMid, -0.85],
      [1.50, pH, 0.06, M.cM, -0.79, yMid, 0.71],
      [0.08, pH, 0.70, M.cM, -0.84, yMid, -0.47],
      [0.08, pH, 0.44, M.cM, -0.84, yMid, 0.46],
      [0.08, 0.28, 0.36, M.cM, -0.84, yBot + 0.14, 0.06],
      [0.092, 0.30, 0.024, M.sL, -0.84, -0.45, -0.11],
      [0.092, 0.30, 0.024, M.sL, -0.84, -0.45, 0.23],
      [0.022, 0.26, 0.32, M.sB, -0.84, -0.46, 0.06],
      [0.044, 0.020, 0.36, M.sH, -0.84, -0.32, 0.06],
      [1.64, 0.016, 0.072, M.sL, -0.79, yTop + 0.006, -0.85],
      [1.64, 0.016, 0.072, M.sL, -0.79, yTop + 0.006, 0.71],
      [0.072, 0.016, 1.50, M.sL, -1.57, yTop + 0.006, -0.07],
      [0.072, 0.016, 1.50, M.sL, -0.01, yTop + 0.006, -0.07],
      [0.088, 0.016, 0.70, M.sL, -0.84, yTop + 0.006, -0.47],
      [0.088, 0.016, 0.44, M.sL, -0.84, yTop + 0.006, 0.46]
    ]);

    // Safety handrails and stainless inner access ladders
    rail(g, -1.55, 0.72, -0.03, 0.72, yTop + 0.012, 0.13, 6, M.sH);
    rail(g, 0.00, -0.83, 0.00, 0.70, yTop + 0.012, 0.13, 5, M.sH);
    var ladXs = [-1.02, -0.14];
    for (var li = 0; li < ladXs.length; li++) {
      var lx = ladXs[li];
      for (var ls = -1; ls <= 1; ls += 2) cyl(g, 0.005, 0.56, 6, M.sH, lx + ls * 0.036, -0.59, 0.665);
      for (var rg = 0; rg < 5; rg++) cyl(g, 0.004, 0.072, 6, M.sH, lx, -0.80 + rg * 0.105, 0.665, 'x');
    }

    // Translucent water surface plates (SFP solid + Reactor Pool with vessel/riser cutouts)
    box(g, 0.652, 0.012, 1.492, M.wS, -1.21, YW, -0.07);
    var rwShape = poly([[-0.796, -0.816], [-0.044, -0.816], [-0.044, 0.676], [-0.796, 0.676]]);
    var rwHoles = [[CX, CZ, 0.262], [-0.54, HZ, 0.032], [-0.30, HZ, 0.032]];
    for (var hi = 0; hi < rwHoles.length; hi++) {
      var hp = new THREE.Path();
      hp.absarc(rwHoles[hi][0], rwHoles[hi][1], rwHoles[hi][2], 0, TP, true);
      rwShape.holes.push(hp);
    }
    mesh(g, extrude(rwShape, 0.012, false, 0, 14), M.wS, 0, YW, 0, HP);

    // Spent Fuel Pool storage racks (row of 4 cellular stainless rack modules)
    var rackZs = [-0.54, -0.20, 0.14, 0.48];
    var rW = 0.50, rD = 0.26, rH = 0.36;
    for (var ri = 0; ri < rackZs.length; ri++) {
      var rk = new THREE.Group();
      rk.position.set(-1.21, YPF + 0.024, rackZs[ri]);
      for (var fx = -1; fx <= 1; fx += 2) {
        for (var fz = -1; fz <= 1; fz += 2) {
          cone(rk, 0.016, 0.020, 0.024, 8, M.sD, fx * rW * 0.44, -0.012, fz * rD * 0.40);
        }
      }
      boxes(rk, [
        [rW, 0.016, rD, M.sD, 0, 0.008, 0],
        [rW, rH, 0.010, M.sB, 0, rH * 0.5, -rD * 0.5 + 0.005],
        [rW, rH, 0.010, M.sB, 0, rH * 0.5, rD * 0.5 - 0.005],
        [0.010, rH, rD - 0.02, M.sB, -rW * 0.5 + 0.005, rH * 0.5, 0],
        [0.010, rH, rD - 0.02, M.sB, rW * 0.5 - 0.005, rH * 0.5, 0],
        [rW - 0.02, rH - 0.01, 0.008, M.sL, 0, rH * 0.5, 0],
        [rW + 0.012, 0.014, 0.016, M.sH, 0, rH + 0.007, -rD * 0.5],
        [rW + 0.012, 0.014, 0.016, M.sH, 0, rH + 0.007, rD * 0.5]
      ]);
      for (var cx2 = -1; cx2 <= 1; cx2++) box(rk, 0.008, rH - 0.01, rD - 0.02, M.sL, cx2 * rW * 0.25, rH * 0.5, 0);
      for (var fc = 0; fc < 4; fc++) {
        var fpx = -rW * 0.375 + fc * rW * 0.25;
        var fpz = ((ri + fc) % 2 === 0 ? -1 : 1) * rD * 0.25;
        box(rk, 0.072, 0.018, 0.072, M.sM, fpx, rH - 0.02, fpz);
        box(rk, 0.044, 0.024, 0.010, M.sH, fpx, rH + 0.002, fpz);
      }
      g.add(rk);
    }

    parts.push({ id: 'pool', obj: g, ex: [-0.22, -0.56, 0.10] });
  }

  // 3. STEEL CONTAINMENT VESSEL (id = 'containment')
  function buildContainment() {
    var rOut = 0.245;
    var rIn = 0.228;

    // 3a. Lower cylindrical shell + ellipsoidal head + skirt + stiffening rings + mating flange
    var gLow = new THREE.Group();
    gLow.position.set(CX, 0, CZ);

    var lowPts = [];
    arcPts(lowPts, rOut, -0.61, 0.175, -HP, 0, 8);
    lowPts.push([rOut, 0.436], [rIn, 0.436]);
    arcPts(lowPts, rIn, -0.61, 0.158, 0, -HP, 8);
    lathe(gLow, lowPts, 16, M.sB);

    cone(gLow, 0.215, 0.232, 0.175, 16, M.sM, 0, -0.785, 0);
    flange(gLow, 0.268, 0.210, 0.020, 'y', 8, M.sD, 0, -0.868, 0);
    for (var gi = 0; gi < 8; gi++) {
      var ga = (gi / 8) * TP;
      box(gLow, 0.014, 0.12, 0.056, M.sL, Math.sin(ga) * 0.235, -0.80, Math.cos(ga) * 0.235, 0, ga, 0);
    }

    var ringYs = [-0.50, -0.32, -0.14, 0.04, 0.22, 0.35];
    for (var ri = 0; ri < ringYs.length; ri++) {
      cyl(gLow, rOut + 0.018, 0.014, 16, M.sM, 0, ringYs[ri], 0);
      torus(gLow, rOut + 0.019, 0.008, 6, 16, M.sL, 0, ringYs[ri], 0, HP);
    }

    flange(gLow, 0.286, rIn, 0.028, 'y', 16, M.sL, 0, 0.426, 0, 1);

    // External penetration nozzles (passive HX rear, steam east, inspection front)
    cyl(gLow, 0.030, 0.064, 10, M.sM, 0, -0.22, -rOut - 0.015, 'z');
    flange(gLow, 0.046, 0.024, 0.014, 'z', 6, M.sL, 0, -0.22, -rOut - 0.046, 1);
    cyl(gLow, 0.036, 0.068, 10, M.sM, rOut + 0.016, 0.14, 0, 'x');
    flange(gLow, 0.054, 0.030, 0.016, 'x', 6, M.sL, rOut + 0.048, 0.14, 0, 1);
    cyl(gLow, 0.042, 0.054, 12, M.sM, 0, -0.05, rOut + 0.012, 'z');
    flange(gLow, 0.058, 0.036, 0.016, 'z', 6, M.sD, 0, -0.05, rOut + 0.038);
    parts.push({ id: 'containment', obj: gLow, ex: [-0.04, 0.54, 0.58] });

    // 3b. Upper ellipsoidal dome head + mating flange + top bolted access flange
    var gTop = new THREE.Group();
    gTop.position.set(CX, 0, CZ);

    var topPts = [];
    arcPts(topPts, rOut, 0.464, 0.176, 0, HP, 8);
    arcPts(topPts, rIn, 0.464, 0.158, HP, 0, 8);
    lathe(gTop, topPts, 16, M.sB);

    flange(gTop, 0.286, rIn, 0.026, 'y', 0, M.sL, 0, 0.456, 0);
    for (var ug = 0; ug < 8; ug++) {
      var ua = (ug / 8) * TP + Math.PI / 8;
      box(gTop, 0.012, 0.042, 0.040, M.sM, Math.sin(ua) * 0.258, 0.486, Math.cos(ua) * 0.258, 0, ua, 0);
    }

    cone(gTop, 0.068, 0.074, 0.052, 12, M.sM, 0, 0.648, 0);
    flange(gTop, 0.096, 0.060, 0.020, 'y', 8, M.sL, 0, 0.678, 0, 1);
    cyl(gTop, 0.088, 0.014, 12, M.sD, 0, 0.692, 0);
    for (var sx = -1; sx <= 1; sx += 2) {
      cbox(gTop, 0.048, 0.056, 0.018, 0.010, M.sD, sx * 0.165, 0.595, 0);
      cyl(gTop, 0.012, 0.036, 8, M.sH, sx * 0.175, 0.608, 0, 'z');
    }
    parts.push({ id: 'containment', obj: gTop, ex: [-0.04, 0.94, 0.58] });
  }

  // 4. INTEGRAL REACTOR MODULE / PRESSURE VESSEL (id = 'module')
  function buildModule() {
    var g = new THREE.Group();
    g.position.set(CX, 0, CZ);

    var rV = 0.148;
    var rpvPts = [];
    arcPts(rpvPts, rV, -0.54, 0.118, -HP, 0, 7);
    rpvPts.push([rV, -0.14], [rV + 0.006, -0.13], [rV + 0.006, 0.25], [rV, 0.26]);
    arcPts(rpvPts, rV, 0.32, 0.105, 0, HP, 7);
    lathe(g, rpvPts, 16, M.sM);

    // Thermal insulation jackets & clamping bands
    var insYs = [-0.04, 0.08, 0.19];
    for (var ii = 0; ii < insYs.length; ii++) {
      cyl(g, rV + 0.011, 0.082, 16, M.is, 0, insYs[ii], 0);
      for (var cs = -1; cs <= 1; cs += 2) cyl(g, rV + 0.014, 0.010, 16, M.sH, 0, insYs[ii] + cs * 0.036, 0);
    }

    // Main bolted closure flange, weld ribs, radial seismic keys & copper heater bus strips
    flange(g, 0.178, rV, 0.034, 'y', 12, M.sL, 0, 0.285, 0, 1);
    cyl(g, rV + 0.008, 0.018, 16, M.sD, 0, -0.46, 0);
    cyl(g, rV + 0.008, 0.018, 16, M.sD, 0, -0.24, 0);
    for (var ki = 0; ki < 4; ki++) {
      var ka = (ki / 4) * TP + Math.PI * 0.25;
      cbox(g, 0.036, 0.052, 0.038, 0.006, M.sD, Math.cos(ka) * (rV + 0.018), -0.35, Math.sin(ka) * (rV + 0.018), 0, -ka, 0);
      cbox(g, 0.032, 0.046, 0.034, 0.006, M.sL, Math.cos(ka) * (rV + 0.016), 0.14, Math.sin(ka) * (rV + 0.016), 0, -ka, 0);
    }
    for (var bs = -1; bs <= 1; bs += 2) box(g, 0.014, 0.18, 0.010, M.cu, rV + 0.015, 0.08, bs * 0.025);

    // 5 CRDM standpipes with copper drive coils + 4 outer process nozzles
    var crdmPos = [[0, 0], [0.044, 0], [-0.044, 0], [0, 0.044], [0, -0.044]];
    for (var ci = 0; ci < crdmPos.length; ci++) {
      var px = crdmPos[ci][0];
      var pz = crdmPos[ci][1];
      var hTop = ci === 0 ? 0.565 : 0.545;
      cone(g, 0.012, 0.013, hTop - 0.40, 10, M.sL, px, (0.40 + hTop) * 0.5, pz);
      cyl(g, 0.017, 0.046, 10, M.cu, px, hTop - 0.056, pz);
      cyl(g, 0.0185, 0.006, 10, M.is, px, hTop - 0.031, pz);
      cyl(g, 0.0185, 0.006, 10, M.is, px, hTop - 0.081, pz);
      flange(g, 0.020, 0.010, 0.010, 'y', 4, M.sH, px, hTop, pz);
    }

    for (var ni = 0; ni < 4; ni++) {
      var na = (ni / 4) * TP + Math.PI * 0.25;
      var nx = Math.cos(na) * 0.084;
      var nz = Math.sin(na) * 0.084;
      cone(g, 0.016, 0.018, 0.13, 10, M.sB, nx, 0.455, nz);
      cyl(g, 0.020, 0.036, 10, M.is, nx, 0.455, nz);
      flange(g, 0.026, 0.014, 0.012, 'y', 6, M.sL, nx, 0.522, nz, 1);
    }

    parts.push({ id: 'module', obj: g, ex: [-0.04, 0.62, -0.04] });
  }

  // 5. PASSIVE RESIDUAL HEAT REMOVAL SYSTEM (id = 'passive')
  function buildPassive() {
    var g = new THREE.Group();

    // 5a. Submerged heat exchanger tube bundle in rear of Reactor Pool
    var hxYBot = -0.78;
    var hxYTop = -0.45;
    var hxLen = 0.44;
    cyl(g, 0.030, hxLen, 12, M.sB, HX, hxYBot, HZ, 'x');
    cyl(g, 0.030, hxLen, 12, M.sB, HX, hxYTop, HZ, 'x');
    for (var sx = -1; sx <= 1; sx += 2) {
      flange(g, 0.042, 0.024, 0.014, 'x', 6, M.sL, HX + sx * (hxLen * 0.5 + 0.006), hxYBot, HZ);
      flange(g, 0.042, 0.024, 0.014, 'x', 6, M.sL, HX + sx * (hxLen * 0.5 + 0.006), hxYTop, HZ);
      cbox(g, 0.032, 0.088, 0.14, 0.008, M.sD, HX + sx * 0.16, -0.835, HZ);
    }

    for (var ti = 0; ti < 6; ti++) {
      var tx = HX - 0.17 + (0.34 * ti) / 5;
      for (var ts = -1; ts <= 1; ts += 2) {
        var tzOff = ts * 0.055;
        cyl(g, 0.010, hxYTop - hxYBot, 8, M.sH, tx, (hxYBot + hxYTop) * 0.5, HZ + tzOff);
        cyl(g, 0.009, 0.056, 8, M.sL, tx, hxYBot, HZ + tzOff * 0.5, 'z');
        cyl(g, 0.009, 0.056, 8, M.sL, tx, hxYTop, HZ + tzOff * 0.5, 'z');
      }
    }
    var bafYs = [-0.70, -0.615, -0.53];
    for (var bi = 0; bi < bafYs.length; bi++) cbox(g, 0.40, 0.010, 0.16, 0.010, M.sM, HX, bafYs[bi], HZ);
    for (var rx2 = -1; rx2 <= 1; rx2 += 2) {
      for (var rz2 = -1; rz2 <= 1; rz2 += 2) {
        cyl(g, 0.006, 0.34, 6, M.sD, HX + rx2 * 0.185, -0.615, HZ + rz2 * 0.068);
      }
    }

    // Flanged decay-heat tie stub toward containment rear penetration
    pipe(g, [[HX, -0.45, HZ + 0.03], [HX, -0.45, -0.34], [HX, -0.22, -0.34], [HX, -0.22, -0.21]], 0.018, 0.05, 16, 8, M.sM);
    flange(g, 0.036, 0.018, 0.012, 'z', 6, M.sL, HX, -0.22, -0.205, 1);

    // 5b. Elevated passive cooling water tank & braced structural stand
    var legXs = [-1.56, -0.84];
    var legZs = [-0.84, -0.42];
    var standY = 0.30;
    for (var lx = 0; lx < 2; lx++) {
      for (var lz = 0; lz < 2; lz++) hcol(g, standY + 0.298, 0.044, 0.044, M.sD, legXs[lx], -0.298, legZs[lz]);
    }
    boxes(g, [
      [0.76, 0.036, 0.044, M.sM, -1.20, standY, -0.84],
      [0.76, 0.036, 0.044, M.sM, -1.20, standY, -0.42],
      [0.044, 0.036, 0.46, M.sM, -1.56, standY, -0.63],
      [0.044, 0.036, 0.46, M.sM, -0.84, standY, -0.63],
      [0.68, 0.018, 0.40, M.sD, -1.20, standY + 0.014, -0.63],
      [0.56, 0.010, 0.34, M.is, -1.20, standY + 0.026, -0.63]
    ]);
    for (var bz = 0; bz < 2; bz++) {
      box(g, 0.014, 0.24, 0.014, M.sL, -1.46, 0.19, legZs[bz], 0, 0, -0.78);
      box(g, 0.014, 0.24, 0.014, M.sL, -0.94, 0.19, legZs[bz], 0, 0, 0.78);
    }

    var tX = -1.20, tY = 0.515, tZ = -0.63;
    cbox(g, 0.56, 0.36, 0.34, 0.028, M.sB, tX, tY, tZ);
    for (var ry = -1; ry <= 1; ry++) box(g, 0.584, 0.016, 0.364, M.sM, tX, tY + ry * 0.11, tZ);
    for (var rx3 = -1; rx3 <= 1; rx3++) box(g, 0.016, 0.35, 0.368, M.sL, tX + rx3 * 0.16, tY, tZ);
    cone(g, 0.064, 0.068, 0.036, 12, M.sM, tX - 0.10, tY + 0.196, tZ);
    flange(g, 0.084, 0.056, 0.014, 'y', 8, M.sL, tX - 0.10, tY + 0.218, tZ, 1);
    pipe(g, [
      [tX + 0.14, tY + 0.18, tZ], [tX + 0.14, tY + 0.25, tZ],
      [tX + 0.20, tY + 0.25, tZ], [tX + 0.20, tY + 0.215, tZ]
    ], 0.011, 0.025, 14, 8, M.sH);
    cyl(g, 0.008, 0.24, 8, M.sH, tX + 0.21, tY, tZ + 0.19);
    for (var sy = -1; sy <= 1; sy += 2) box(g, 0.022, 0.014, 0.032, M.sD, tX + 0.21, tY + sy * 0.12, tZ + 0.18);

    // 5c. Supply downcomer & return riser pipes connecting elevated tank to HX bundle
    pipe(g, [[-0.92, 0.42, HZ], [-0.54, 0.42, HZ], [-0.54, hxYBot, HZ]], 0.020, 0.055, 22, 10, M.sL);
    flange(g, 0.038, 0.020, 0.014, 'x', 6, M.sM, -0.905, 0.42, HZ, 1);
    flange(g, 0.036, 0.020, 0.014, 'y', 6, M.sM, -0.54, -0.22, HZ);

    pipe(g, [[-0.30, hxYTop, HZ], [-0.30, 0.60, HZ], [-0.92, 0.60, HZ]], 0.020, 0.055, 22, 10, M.sL);
    flange(g, 0.038, 0.020, 0.014, 'x', 6, M.sM, -0.905, 0.60, HZ, 1);
    flange(g, 0.036, 0.020, 0.014, 'y', 6, M.sM, -0.30, -0.22, HZ);
    cyl(g, 0.025, 0.24, 10, M.is, -0.62, 0.60, HZ, 'x');

    // 5d. Isolation valve assembly + THE SINGLE VERMILION HANDWHEEL
    var vx = -0.74, vy = 0.42, vz = HZ;
    cyl(g, 0.034, 0.095, 12, M.sD, vx, vy, vz, 'x');
    for (var vs = -1; vs <= 1; vs += 2) flange(g, 0.044, 0.022, 0.014, 'x', 6, M.sL, vx + vs * 0.050, vy, vz, 1);
    cone(g, 0.024, 0.030, 0.068, 10, M.sM, vx, vy, vz + 0.048, 'z');
    flange(g, 0.032, 0.018, 0.010, 'z', 4, M.sL, vx, vy, vz + 0.084);
    cyl(g, 0.008, 0.058, 8, M.sH, vx, vy, vz + 0.112, 'z');

    var whShape = new THREE.Shape();
    whShape.absarc(0, 0, 0.064, 0, TP, false);
    for (var sp = 0; sp < 4; sp++) {
      var a0 = sp * HP + 0.24;
      var a1 = (sp + 1) * HP - 0.24;
      var wp = new THREE.Path();
      wp.moveTo(Math.cos(a1) * 0.018, Math.sin(a1) * 0.018);
      wp.lineTo(Math.cos(a1) * 0.049, Math.sin(a1) * 0.049);
      for (var s2 = 1; s2 <= 5; s2++) {
        var sa = a1 - ((a1 - a0) * s2) / 5;
        wp.lineTo(Math.cos(sa) * 0.049, Math.sin(sa) * 0.049);
      }
      wp.lineTo(Math.cos(a0) * 0.018, Math.sin(a0) * 0.018);
      for (var s3 = 1; s3 <= 5; s3++) {
        var sb = a0 + ((a1 - a0) * s3) / 5;
        wp.lineTo(Math.cos(sb) * 0.018, Math.sin(sb) * 0.018);
      }
      wp.closePath();
      whShape.holes.push(wp);
    }
    mesh(g, extrude(whShape, 0.014, true, 0.0025, 12), M.vr, vx, vy, vz + 0.136);
    cyl(g, 0.011, 0.010, 6, M.sH, vx, vy, vz + 0.146, 'z');

    parts.push({ id: 'passive', obj: g, ex: [-0.24, 0.52, -0.48] });
  }

  // 6. OVERHEAD BRIDGE CRANE (id = 'crane')
  function buildCrane() {
    var g = new THREE.Group();
    var cZ = CZ;
    var leftX = -1.60;
    var rightX = 0.02;
    var midX = (leftX + rightX) * 0.5;
    var span = rightX - leftX;

    // 6a. Two end trucks resting cleanly on building runway rails (Y = 0.880)
    var truckXs = [leftX, rightX];
    for (var ti = 0; ti < 2; ti++) {
      var tx = truckXs[ti];
      cbox(g, 0.072, 0.068, 0.46, 0.010, M.sM, tx, 0.942, cZ);
      for (var bz = -1; bz <= 1; bz += 2) {
        cone(g, 0.016, 0.018, 0.028, 8, M.sD, tx, 0.942, cZ + bz * 0.244, 'z');
        var wz = cZ + bz * 0.155;
        cyl(g, 0.026, 0.030, 12, M.sL, tx, 0.906, wz, 'x');
        for (var wf = -1; wf <= 1; wf += 2) cyl(g, 0.032, 0.007, 12, M.sD, tx + wf * 0.017, 0.906, wz, 'x');
      }
      cyl(g, 0.024, 0.068, 10, M.sD, tx + (ti === 0 ? 0.056 : -0.056), 0.946, cZ - 0.155, 'x');
    }

    // 6b. Two parallel welded box-section main bridge girders + stiffeners + catwalk
    for (var gs = -1; gs <= 1; gs += 2) {
      var gz = cZ + gs * 0.11;
      boxes(g, [
        [span + 0.02, 0.105, 0.062, M.sB, midX, 1.005, gz],
        [span + 0.04, 0.014, 0.082, M.sL, midX, 1.058, gz],
        [span + 0.04, 0.014, 0.082, M.sL, midX, 0.952, gz],
        [span - 0.04, 0.014, 0.018, M.sH, midX, 1.072, gz]
      ]);
      for (var r = 0; r < 9; r++) {
        box(g, 0.010, 0.092, 0.078, M.sD, leftX + 0.12 + ((span - 0.24) * r) / 8, 1.005, gz);
      }
    }
    box(g, span - 0.12, 0.010, 0.072, M.sD, midX, 0.975, cZ - 0.18);
    rail(g, leftX + 0.08, cZ - 0.21, rightX - 0.08, cZ - 0.21, 0.980, 0.11, 7, M.sH);

    // 6c. Hoist trolley centered over containment / reactor module axis
    var trX = CX;
    cbox(g, 0.30, 0.024, 0.28, 0.012, M.sD, trX, 1.098, cZ);
    for (var wx = -1; wx <= 1; wx += 2) {
      for (var wz2 = -1; wz2 <= 1; wz2 += 2) {
        cyl(g, 0.018, 0.022, 10, M.sH, trX + wx * 0.11, 1.096, cZ + wz2 * 0.11, 'z');
      }
    }
    cyl(g, 0.036, 0.15, 14, M.sL, trX - 0.02, 1.132, cZ, 'z');
    for (var dg = -3; dg <= 3; dg++) torus(g, 0.038, 0.0035, 6, 12, M.sD, trX - 0.02, 1.132, cZ + dg * 0.018);
    cbox(g, 0.068, 0.072, 0.078, 0.008, M.sM, trX + 0.068, 1.134, cZ - 0.055);
    cyl(g, 0.028, 0.088, 10, M.sD, trX + 0.068, 1.134, cZ + 0.038, 'z');
    box(g, 0.032, 0.056, 0.036, M.sM, trX - 0.11, 1.130, cZ);

    // 6d. Dual wire ropes, twin-sheave hook block & forged C-shaped crane hook
    for (var rx = -1; rx <= 1; rx += 2) {
      for (var rz = -1; rz <= 1; rz += 2) {
        cyl(g, 0.0045, 0.25, 6, M.sH, trX + rx * 0.028, 0.995, cZ + rz * 0.024);
      }
    }
    cbox(g, 0.095, 0.088, 0.074, 0.014, M.sM, trX, 0.855, cZ);
    for (var sh = -1; sh <= 1; sh += 2) cyl(g, 0.032, 0.014, 12, M.sD, trX, 0.858, cZ + sh * 0.020, 'z');
    cyl(g, 0.012, 0.036, 8, M.sH, trX, 0.802, cZ);
    var hookShape = poly([
      [-0.012, 0.025], [0.012, 0.025], [0.014, 0.002], [0.034, -0.018],
      [0.032, -0.048], [0.008, -0.064], [-0.022, -0.056], [-0.036, -0.034],
      [-0.022, -0.024], [-0.012, -0.040], [0.006, -0.044], [0.016, -0.034],
      [0.014, -0.016], [-0.010, 0.002]
    ]);
    mesh(g, extrude(hookShape, 0.018, true, 0.002, 6), M.sL, trX, 0.795, cZ);

    parts.push({ id: 'crane', obj: g, ex: [-0.14, 1.00, 0.02] });
  }

  // 7. MULTI-STAGE STEAM TURBINE & SUPPORT TABLE (id = 'turbine')
  function buildTurbine() {
    var g = new THREE.Group();
    var yDeck = 0.14;
    var yBase = YG + 0.002;

    // 7a. Steel turbine pedestal table straddling the condenser
    var legXs = [0.36, 1.08];
    var legZs = [-0.76, -0.20];
    for (var lx = 0; lx < 2; lx++) {
      for (var lz = 0; lz < 2; lz++) hcol(g, yDeck - 0.05 - yBase, 0.058, 0.058, M.sD, legXs[lx], yBase, legZs[lz]);
    }
    boxes(g, [
      [0.82, 0.052, 0.072, M.sM, 0.72, yDeck - 0.026, -0.76],
      [0.82, 0.052, 0.072, M.sM, 0.72, yDeck - 0.026, -0.20],
      [0.14, 0.052, 0.62, M.sM, 0.38, yDeck - 0.026, TZ],
      [0.12, 0.052, 0.62, M.sM, 1.07, yDeck - 0.026, TZ],
      [0.16, 0.044, 0.62, M.sM, 0.68, yDeck - 0.022, TZ]
    ]);
    for (var gx = 0; gx < 5; gx++) {
      var bx = 0.36 + gx * 0.18;
      box(g, 0.014, 0.046, 0.056, M.sL, bx, yDeck - 0.026, -0.79);
      box(g, 0.014, 0.046, 0.056, M.sL, bx, yDeck - 0.026, -0.17);
    }

    // 7b. Coaxial rotor shaft & 3 pillow-block bearing pedestals
    cyl(g, 0.032, 0.80, 12, M.sH, 0.73, TY, TZ, 'x');
    var brXs = [0.37, 0.68, 1.07];
    for (var bi = 0; bi < brXs.length; bi++) bearing(g, brXs[bi], yDeck, TZ, TY, 0.032);

    // 7c. High-Pressure (HP) multi-step turbine casing & main steam admission line
    lathe(g, [
      [0.052, -0.10], [0.092, -0.095], [0.118, -0.075], [0.126, -0.035],
      [0.142, -0.025], [0.142, 0.045], [0.124, 0.060], [0.100, 0.095], [0.052, 0.10]
    ], 16, M.sB, 0.53, TY, TZ, 0, 0, -HP);
    cyl(g, 0.146, 0.062, 16, M.is, 0.54, TY, TZ, 'x');
    box(g, 0.19, 0.028, 0.34, M.sL, 0.53, TY, TZ);
    for (var hb = 0; hb < 4; hb++) {
      for (var hz = -1; hz <= 1; hz += 2) bolt(g, 0.0055, 0.034, M.sH, 0.455 + hb * 0.05, TY, TZ + hz * 0.155);
    }
    for (var sz = -1; sz <= 1; sz += 2) box(g, 0.14, 0.18, 0.044, M.sD, 0.53, yDeck + 0.09, TZ + sz * 0.15);

    pipe(g, [
      [0.21, 0.44, TZ], [0.32, 0.44, TZ], [0.32, 0.50, TZ], [0.51, 0.50, TZ], [0.51, TY + 0.13, TZ]
    ], 0.026, 0.045, 22, 10, M.sL);
    flange(g, 0.052, 0.026, 0.016, 'x', 6, M.sM, 0.21, 0.44, TZ, 1);
    cyl(g, 0.046, 0.088, 12, M.sD, 0.39, 0.50, TZ, 'x');
    cyl(g, 0.032, 0.068, 10, M.sM, 0.39, 0.565, TZ);
    cyl(g, 0.031, 0.092, 10, M.is, 0.27, 0.44, TZ, 'x');

    // 7d. Low-Pressure (LP) double-flow flared multi-stage casing & crossover pipes
    lathe(g, [
      [0.056, -0.14], [0.115, -0.132], [0.165, -0.105], [0.195, -0.055],
      [0.205, 0.0], [0.195, 0.055], [0.165, 0.105], [0.115, 0.132], [0.056, 0.14]
    ], 16, M.sM, 0.875, TY, TZ, 0, 0, -HP);
    var lpRibXs = [0.78, 0.84, 0.91, 0.97];
    for (var lr = 0; lr < lpRibXs.length; lr++) {
      cyl(g, (lr === 1 || lr === 2) ? 0.212 : 0.182, 0.016, 16, M.sL, lpRibXs[lr], TY, TZ, 'x');
    }
    box(g, 0.27, 0.032, 0.45, M.sL, 0.875, TY, TZ);
    for (var lb = 0; lb < 5; lb++) {
      for (var lz2 = -1; lz2 <= 1; lz2 += 2) bolt(g, 0.006, 0.038, M.sH, 0.765 + lb * 0.055, TY, TZ + lz2 * 0.208);
    }
    cbox(g, 0.28, 0.14, 0.34, 0.018, M.sB, 0.875, yDeck + 0.072, TZ);
    box(g, 0.31, 0.016, 0.37, M.sL, 0.875, yDeck + 0.008, TZ);

    for (var cz2 = -1; cz2 <= 1; cz2 += 2) {
      var cOff = cz2 * 0.068;
      pipe(g, [
        [0.56, TY + 0.12, TZ + cOff], [0.56, TY + 0.26, TZ + cOff],
        [0.875, TY + 0.26, TZ + cOff], [0.875, TY + 0.18, TZ + cOff]
      ], 0.024, 0.048, 20, 10, M.sL);
      cyl(g, 0.032, 0.018, 10, M.sD, 0.715, TY + 0.26, TZ + cOff, 'x');
      cyl(g, 0.030, 0.068, 10, M.is, 0.64, TY + 0.26, TZ + cOff, 'x');
    }

    parts.push({ id: 'turbine', obj: g, ex: [0.36, 0.52, -0.28] });
  }

  // 8. COAXIAL GENERATOR WITH COOLING FINS & COPPER END-WINDINGS (id = 'generator')
  function buildGenerator() {
    var g = new THREE.Group();
    var yDeck = 0.14;
    var yBase = YG + 0.002;
    var genX = 1.44;
    var pedH = yDeck - yBase;

    // 8a. Bolted steel box-pedestal
    cbox(g, 0.56, pedH, 0.42, 0.016, M.sD, 1.46, yBase + pedH * 0.5, TZ);
    box(g, 0.60, 0.022, 0.46, M.sM, 1.46, yBase + 0.011, TZ);
    box(g, 0.58, 0.024, 0.44, M.sL, 1.46, yDeck - 0.012, TZ);
    for (var pr = 0; pr < 4; pr++) {
      var prx = 1.24 + pr * 0.145;
      box(g, 0.016, pedH - 0.04, 0.44, M.sM, prx, yBase + pedH * 0.5, TZ);
      for (var pz = -1; pz <= 1; pz += 2) bolt(g, 0.006, 0.024, M.sH, prx, yBase + 0.022, TZ + pz * 0.21);
    }

    // 8b. Flexible bolted shaft coupling
    cyl(g, 0.032, 0.10, 12, M.sH, 1.185, TY, TZ, 'x');
    flange(g, 0.068, 0.034, 0.022, 'x', 8, M.sL, 1.158, TY, TZ, 1);
    flange(g, 0.068, 0.034, 0.018, 'x', 0, M.sM, 1.178, TY, TZ);

    // 8c. Cylindrical generator stator barrel + radial cooling fins + cooler hood
    var rGen = 0.172;
    var genLen = 0.36;
    cyl(g, rGen, genLen, 16, M.sB, genX, TY, TZ, 'x');
    cyl(g, rGen + 0.018, 0.024, 16, M.sL, genX - genLen * 0.5 + 0.012, TY, TZ, 'x');
    cyl(g, rGen + 0.018, 0.024, 16, M.sL, genX + genLen * 0.5 - 0.012, TY, TZ, 'x');
    cyl(g, rGen + 0.012, 0.016, 16, M.sD, genX, TY, TZ, 'x');

    for (var fi = 0; fi < 16; fi++) {
      var fa = (fi / 16) * TP;
      if (Math.abs(Math.sin(fa)) > 0.72) continue;
      box(g, genLen - 0.05, 0.008, 0.026, M.sL, genX, TY + Math.sin(fa) * (rGen + 0.012), TZ + Math.cos(fa) * (rGen + 0.012), -fa);
    }

    cbox(g, 0.30, 0.088, 0.24, 0.014, M.sM, genX, TY + rGen + 0.036, TZ);
    for (var lv = -2; lv <= 2; lv++) box(g, 0.034, 0.048, 0.248, M.sD, genX + lv * 0.052, TY + rGen + 0.042, TZ);
    for (var fz2 = -1; fz2 <= 1; fz2 += 2) {
      cbox(g, 0.34, 0.095, 0.052, 0.008, M.sM, genX, yDeck + 0.048, TZ + fz2 * 0.165);
      for (var fx = -1; fx <= 1; fx += 2) bolt(g, 0.006, 0.024, M.sH, genX + fx * 0.12, yDeck + 0.022, TZ + fz2 * 0.185);
    }
    cone(g, 0.132, rGen, 0.042, 16, M.sM, genX - genLen * 0.5 - 0.021, TY, TZ, 'x');

    // 8d. Open-frame +X end-bell exposing copper stator end-windings & slip rings
    var endX = genX + genLen * 0.5;
    cyl(g, rGen - 0.012, 0.018, 16, M.sD, endX - 0.006, TY, TZ, 'x');
    for (var ci = 0; ci < 12; ci++) {
      var cg = new THREE.Group();
      cg.position.set(endX + 0.004, TY, TZ);
      cg.rotation.x = (ci / 12) * TP;
      torus(cg, 0.030, 0.0095, 6, 10, M.cu, 0, 0, 0.118, 0, HP, -HP, Math.PI);
      box(cg, 0.018, 0.012, 0.024, M.is, 0.004, 0, 0.144);
      g.add(cg);
    }
    torus(g, 0.118, 0.008, 6, 16, M.is, endX + 0.028, TY, TZ, 0, HP);
    cyl(g, 0.056, 0.016, 14, M.cu, endX + 0.034, TY, TZ, 'x');
    cyl(g, 0.056, 0.016, 14, M.cu, endX + 0.058, TY, TZ, 'x');
    cyl(g, 0.030, 0.12, 10, M.sH, endX + 0.06, TY, TZ, 'x');

    for (var sp = 0; sp < 4; sp++) {
      var sa = sp * HP + Math.PI * 0.25;
      box(g, 0.016, 0.022, 0.13, M.sL, endX + 0.072, TY + Math.sin(sa) * 0.11, TZ + Math.cos(sa) * 0.11, -sa);
    }
    torus(g, rGen + 0.004, 0.010, 6, 16, M.sL, endX + 0.072, TY, TZ, 0, HP);
    cone(g, 0.074, 0.078, 0.068, 12, M.sM, endX + 0.106, TY, TZ, 'x');
    flange(g, 0.082, 0.056, 0.012, 'x', 6, M.sL, endX + 0.140, TY, TZ);

    // 8e. 3-phase copper output busbars & standoff insulators on +Z side
    box(g, 0.20, 0.095, 0.064, M.sD, genX, yDeck + 0.11, TZ + 0.19);
    for (var ph = -1; ph <= 1; ph++) {
      var bx2 = genX + ph * 0.056;
      cone(g, 0.013, 0.015, 0.036, 8, M.is, bx2, yDeck + 0.11, TZ + 0.236, 'z');
      box(g, 0.016, 0.085, 0.008, M.cu, bx2, yDeck + 0.08, TZ + 0.258);
      box(g, 0.016, 0.008, 0.044, M.cu, bx2, yDeck + 0.12, TZ + 0.240);
    }

    parts.push({ id: 'generator', obj: g, ex: [0.94, 0.14, -0.28] });
  }

  // 9. RECTANGULAR CONDENSER WITH CIRCULATING WATER PIPES (id = 'condenser')
  function buildCondenser() {
    var g = new THREE.Group();
    var cX = 0.73;
    var cZ = TZ;
    var yBase = YG + 0.002;

    // 9a. Base skids & condensate hotwell sump
    for (var sz = -1; sz <= 1; sz += 2) {
      box(g, 0.50, 0.042, 0.048, M.sD, cX, yBase + 0.021, cZ + sz * 0.155);
      for (var bx = -1; bx <= 1; bx += 2) bolt(g, 0.0055, 0.022, M.sH, cX + bx * 0.22, yBase + 0.024, cZ + sz * 0.155);
    }
    cbox(g, 0.24, 0.046, 0.22, 0.008, M.sM, cX, yBase + 0.028, cZ);

    // 9b. Main rectangular shell, external stiffener ribs, inspection manways & extraction nozzle
    var shellY = yBase + 0.185;
    cbox(g, 0.50, 0.28, 0.36, 0.014, M.sB, cX, shellY, cZ);
    for (var vr = 0; vr < 5; vr++) box(g, 0.014, 0.288, 0.376, M.sL, cX - 0.20 + vr * 0.10, shellY, cZ);
    for (var hr = -1; hr <= 1; hr += 2) box(g, 0.514, 0.016, 0.376, M.sM, cX, shellY + hr * 0.068, cZ);

    for (var mx = -1; mx <= 1; mx += 2) {
      cyl(g, 0.044, 0.024, 12, M.sD, cX + mx * 0.11, shellY, cZ + 0.188, 'z');
      flange(g, 0.052, 0.036, 0.010, 'z', 6, M.sL, cX + mx * 0.11, shellY, cZ + 0.202);
    }
    cyl(g, 0.018, 0.075, 8, M.sL, cX, yBase + 0.036, cZ + 0.15, 'z');
    flange(g, 0.030, 0.016, 0.010, 'z', 4, M.sM, cX, yBase + 0.036, cZ + 0.19, 1);

    // 9c. Upper tapered exhaust transition neck + bolted expansion flange
    var neckH = 0.095;
    cbox(g, 0.34, neckH, 0.30, 0.014, M.sM, cX + 0.08, yBase + 0.325 + neckH * 0.5, cZ);
    box(g, 0.38, 0.016, 0.34, M.sL, cX + 0.08, 0.122, cZ);
    box(g, 0.36, 0.006, 0.32, M.is, cX + 0.08, 0.131, cZ);
    for (var nb = -2; nb <= 2; nb++) {
      for (var nz = -1; nz <= 1; nz += 2) bolt(g, 0.005, 0.020, M.sH, cX + 0.08 + nb * 0.075, 0.122, cZ + nz * 0.155);
    }

    // 9d. Rear domed waterbox headers & twin circulating water inlet/outlet pipes
    for (var wi = 0; wi < 2; wi++) {
      var wx = cX + (wi === 0 ? -0.11 : 0.11);
      cone(g, 0.084, 0.088, 0.088, 14, M.sM, wx, shellY, cZ - 0.215, 'z');
      flange(g, 0.098, 0.078, 0.016, 'z', 8, M.sL, wx, shellY, cZ - 0.184, 1);
      mesh(g, new THREE.SphereGeometry(0.084, 12, 8, 0, TP, 0, HP), M.sB, wx, shellY, cZ - 0.258, -HP);

      var py = shellY + (wi === 0 ? -0.036 : 0.036);
      pipe(g, [[wx, py, cZ - 0.25], [wx, py, -1.16]], 0.040, 0.05, 14, 12, M.sL);
      flange(g, 0.058, 0.038, 0.016, 'z', 6, M.sM, wx, py, -0.84, 1);
      flange(g, 0.058, 0.038, 0.016, 'z', 6, M.sM, wx, py, -1.15, 1);
      cyl(g, 0.048, 0.032, 12, M.sD, wx, py, -0.96, 'z');
      box(g, 0.028, 0.058, 0.034, M.sM, wx, py + 0.056, -0.96);
      var ch = py - 0.032 - yBase;
      cbox(g, 0.10, ch, 0.052, 0.008, M.cD, wx, yBase + ch * 0.5, -1.06);
    }

    parts.push({ id: 'condenser', obj: g, ex: [0.36, -0.06, -0.58] });
  }

  // 10. MAIN CONTROL ROOM BUILDING, CONSOLES & DISPLAY WALL (id = 'cr')
  function buildControlRoom() {
    var x0 = 0.46, x1 = 1.68, z0 = 0.28, z1 = 1.14;
    var w = x1 - x0, d = z1 - z0;
    var cx = (x0 + x1) * 0.5, cz = (z0 + z1) * 0.5;
    var yBase = YG + 0.002;
    var yFloor = yBase + 0.056;
    var wallH = 0.602;
    var wt = 0.046;

    // 10a. Building shell with framed window & door openings + interior consoles + display wall
    var gBody = new THREE.Group();
    cbox(gBody, w + 0.04, 0.056, d + 0.04, 0.012, M.cD, cx, yBase + 0.028, cz);
    boxes(gBody, [
      [w - 0.06, 0.008, d - 0.06, M.cL, cx, yFloor + 0.002, cz],
      [0.10, 0.040, 0.24, M.cM, x0 - 0.06, yBase + 0.020, cz + 0.16],
      [0.06, 0.020, 0.24, M.cL, x0 - 0.13, yBase + 0.010, cz + 0.16],
      [w, wallH, wt, M.cM, cx, yFloor + wallH * 0.5, z0 + wt * 0.5],
      [0.32, 0.024, 0.056, M.sD, cx + 0.16, yFloor + 0.34, z0 - 0.03]
    ]);
    cbox(gBody, 0.26, 0.24, 0.075, 0.008, M.sB, cx - 0.28, yFloor + 0.20, z0 - 0.04);

    bayWall(gBody, w, wallH, wt, [
      [-0.48, -0.20, 0.20, 0.46, 1],
      [-0.14, 0.14, 0.20, 0.46, 1],
      [0.20, 0.48, 0.20, 0.46, 1]
    ], M.cL, M.sD, cx, yFloor, z1 - wt * 0.5);
    bayWall(gBody, d - wt * 2, wallH, wt, [
      [-0.30, -0.04, 0.20, 0.46, 1],
      [0.04, 0.30, 0.20, 0.46, 1]
    ], M.cL, M.sD, x1 - wt * 0.5, yFloor, cz, HP);
    bayWall(gBody, d - wt * 2, wallH, wt, [
      [-0.30, -0.04, 0.0, 0.42, 0],
      [0.06, 0.30, 0.20, 0.46, 1]
    ], M.cL, M.sD, x0 + wt * 0.5, yFloor, cz, HP);

    for (var px = -1; px <= 1; px += 2) {
      for (var pz = -1; pz <= 1; pz += 2) {
        box(gBody, 0.064, wallH + 0.01, 0.064, M.sM, cx + px * (w * 0.5 - 0.022), yFloor + wallH * 0.5, cz + pz * (d * 0.5 - 0.022));
      }
    }

    // Interior status display wall (thin gray mimic plates)
    var dispZ = z0 + 0.088;
    box(gBody, 0.96, 0.34, 0.024, M.sD, cx, yFloor + 0.32, dispZ - 0.014);
    for (var ds = -1; ds <= 1; ds++) {
      var sx = cx + ds * 0.30;
      cbox(gBody, 0.275, 0.27, 0.012, 0.006, M.sH, sx, yFloor + 0.32, dispZ + 0.002);
      boxes(gBody, [
        [0.252, 0.244, 0.008, M.sc, sx, yFloor + 0.32, dispZ + 0.009],
        [0.20, 0.028, 0.004, M.sL, sx, yFloor + 0.38, dispZ + 0.015],
        [0.085, 0.082, 0.004, M.sB, sx - 0.055, yFloor + 0.29, dispZ + 0.015],
        [0.085, 0.082, 0.004, M.sL, sx + 0.055, yFloor + 0.29, dispZ + 0.015]
      ]);
    }

    // Row of 4 operator control consoles & chairs
    for (var ci = 0; ci < 4; ci++) {
      var t = ci / 3 - 0.5;
      var cg = new THREE.Group();
      cg.position.set(cx + t * 0.78, yFloor, cz + 0.02 + Math.abs(t) * 0.06);
      cg.rotation.y = -t * 0.32;
      cbox(cg, 0.21, 0.12, 0.12, 0.008, M.sM, 0, 0.062, 0);
      boxes(cg, [
        [0.22, 0.014, 0.145, M.sL, 0, 0.128, 0.010, 0.18],
        [0.18, 0.006, 0.065, M.sc, 0, 0.138, 0.028, 0.18],
        [0.19, 0.010, 0.006, M.cu, 0, 0.045, -0.064],
        [0.19, 0.012, 0.014, M.is, 0, 0.024, -0.064]
      ]);
      for (var ms = -1; ms <= 1; ms += 2) {
        cone(cg, 0.005, 0.007, 0.032, 6, M.sD, ms * 0.052, 0.146, -0.036);
        box(cg, 0.092, 0.058, 0.008, M.sH, ms * 0.052, 0.184, -0.038, -0.14);
        box(cg, 0.082, 0.048, 0.004, M.sc, ms * 0.052, 0.184, -0.033, -0.14);
      }
      cone(cg, 0.034, 0.042, 0.012, 8, M.sD, 0, 0.010, 0.145);
      cyl(cg, 0.008, 0.064, 6, M.sH, 0, 0.046, 0.145);
      cbox(cg, 0.072, 0.016, 0.072, 0.008, M.sD, 0, 0.082, 0.145);
      cbox(cg, 0.068, 0.088, 0.014, 0.008, M.sM, 0, 0.130, 0.176);
      gBody.add(cg);
    }

    // Rear supervisor workstation
    cbox(gBody, 0.34, 0.125, 0.12, 0.008, M.sB, cx, yFloor + 0.064, z1 - 0.18);
    box(gBody, 0.36, 0.014, 0.14, M.sH, cx, yFloor + 0.132, z1 - 0.18);
    box(gBody, 0.14, 0.062, 0.008, M.sc, cx, yFloor + 0.174, z1 - 0.21);
    parts.push({ id: 'cr', obj: gBody, ex: [0.46, 0.08, 0.52] });

    // 10b. Detachable control room roof slab, parapet, skylight, HVAC units & mast
    var gRoof = new THREE.Group();
    var rY = yFloor + wallH + 0.002;
    cbox(gRoof, w + 0.06, 0.044, d + 0.06, 0.012, M.cL, cx, rY + 0.022, cz);
    boxes(gRoof, [
      [w + 0.06, 0.042, 0.034, M.cM, cx, rY + 0.062, z0 - 0.012],
      [w + 0.06, 0.042, 0.034, M.cM, cx, rY + 0.062, z1 + 0.012],
      [0.034, 0.042, d, M.cM, x0 - 0.012, rY + 0.062, cz],
      [0.034, 0.042, d, M.cM, x1 + 0.012, rY + 0.062, cz],
      [0.38, 0.010, 0.20, M.rG, cx - 0.14, rY + 0.072, cz + 0.08],
      [0.09, 0.008, 0.008, M.sH, x0 + 0.10, rY + 0.21, z0 + 0.10],
      [0.008, 0.008, 0.09, M.sH, x0 + 0.10, rY + 0.18, z0 + 0.10]
    ]);
    cbox(gRoof, 0.42, 0.028, 0.24, 0.008, M.sD, cx - 0.14, rY + 0.056, cz + 0.08);
    for (var hv = 0; hv < 2; hv++) {
      var hx = cx + 0.26 + hv * 0.20;
      cbox(gRoof, 0.15, 0.086, 0.22, 0.010, M.sM, hx, rY + 0.086, cz - 0.10);
      cone(gRoof, 0.048, 0.052, 0.022, 12, M.sD, hx, rY + 0.138, cz - 0.10);
      cyl(gRoof, 0.036, 0.010, 10, M.sH, hx, rY + 0.144, cz - 0.10);
    }
    cone(gRoof, 0.008, 0.012, 0.20, 8, M.sL, x0 + 0.10, rY + 0.14, z0 + 0.10);
    parts.push({ id: 'cr', obj: gRoof, ex: [0.46, 0.68, 0.52] });
  }

  buildBuilding();
  buildPools();
  buildContainment();
  buildModule();
  buildPassive();
  buildCrane();
  buildTurbine();
  buildGenerator();
  buildCondenser();
  buildControlRoom();

  return parts;
};
