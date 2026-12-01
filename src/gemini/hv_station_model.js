window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.hv_station = function (THREE) {
  var parts = [];

  // 1. MATERIALS PALETTE
  function mkMat(c, mt, rg, op) {
    var o = { color: c, metalness: mt, roughness: rg };
    if (op) { o.transparent = true; o.opacity = op; o.depthWrite = false; }
    return new THREE.MeshStandardMaterial(o);
  }
  var M = {
    dk: mkMat(0x4c545d, 0.72, 0.42),
    s1: mkMat(0x5b636c, 0.74, 0.36),
    s2: mkMat(0x6c7580, 0.68, 0.38),
    s3: mkMat(0x7e8791, 0.72, 0.32),
    br: mkMat(0x9aa3ad, 0.84, 0.24),
    cn: mkMat(0x6c7580, 0.08, 0.78),
    cl: mkMat(0x7e8791, 0.08, 0.74),
    gn: mkMat(0x9aa3ad, 0.06, 0.82),
    hw: mkMat(0x7e8791, 0.24, 0.34, 0.22),
    hr: mkMat(0x9aa3ad, 0.20, 0.30, 0.20),
    cu: mkMat(0xb87333, 0.86, 0.26),
    ins: mkMat(0xc9a66b, 0.10, 0.48),
    vm: mkMat(0xc8102e, 0.22, 0.32)
  };

  // 2. GEOMETRY & HARDWARE HELPERS
  var HPI = Math.PI * 0.5, PI2 = Math.PI * 2, Y_GND = -0.48;
  var UP = new THREE.Vector3(0, 1, 0);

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
  function cyl(p, rt, rb, h, seg, m, x, y, z, rx, ry, rz) {
    return mesh(p, new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z, rx, ry, rz);
  }
  function tor(p, R, r, rs, ts, m, x, y, z, rx, ry, rz) {
    return mesh(p, new THREE.TorusGeometry(R, r, rs, ts), m, x, y, z, rx, ry, rz);
  }
  function boxes(p, arr) {
    for (var i = 0; i < arr.length; i++) {
      var b = arr[i];
      box(p, b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9]);
    }
  }
  function perim(p, w, d, h, t, m, cx, y, cz) {
    for (var s = -1; s < 2; s += 2) {
      box(p, w, h, t, m, cx, y, cz + s * (d - t) * 0.5);
      box(p, t, h, d - t * 2, m, cx + s * (w - t) * 0.5, y, cz);
    }
  }
  function polyShape(pts) {
    var s = new THREE.Shape();
    s.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
    s.closePath();
    return s;
  }
  function extrude(sh, d) {
    var g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 6 });
    g.translate(0, 0, -d * 0.5);
    return g;
  }
  function cbox(p, w, h, d, ch, m, x, y, z, rx, ry, rz) {
    var hw = w * 0.5, hh = h * 0.5, c = Math.min(ch, hw * 0.38, hh * 0.38);
    var sh = polyShape([
      [-hw + c, -hh], [hw - c, -hh], [hw, -hh + c], [hw, hh - c],
      [hw - c, hh], [-hw + c, hh], [-hw, hh - c], [-hw, -hh + c]
    ]);
    return mesh(p, extrude(sh, d), m, x, y, z, rx, ry, rz);
  }
  function lathe(pts, seg) {
    var v = [];
    for (var i = 0; i < pts.length; i++) v.push(new THREE.Vector2(pts[i][0], pts[i][1]));
    return new THREE.LatheGeometry(v, seg);
  }
  function tube(p, pts, r, ts, rs, m) {
    var v = [];
    for (var i = 0; i < pts.length; i++) v.push(new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]));
    return mesh(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(v, false, 'catmullrom', 0.25), ts, r, rs, false), m, 0, 0, 0);
  }
  function strut(p, a, b, r, seg, m) {
    var va = new THREE.Vector3(a[0], a[1], a[2]), vb = new THREE.Vector3(b[0], b[1], b[2]);
    var dir = new THREE.Vector3().subVectors(vb, va), len = dir.length();
    if (len < 0.0005) return null;
    var o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg || 6), m);
    o.position.addVectors(va, vb).multiplyScalar(0.5);
    o.quaternion.setFromUnitVectors(UP, dir.normalize());
    p.add(o);
    return o;
  }
  function bolt(p, r, h, m, x, y, z, rx, ry, rz) {
    return cyl(p, r, r, h, 6, m || M.br, x, y, z, rx, ry, rz);
  }
  function flg(p, rF, th, nB, ax, mF, x, y, z) {
    var rx = ax === 'z' ? HPI : 0, rz = ax === 'x' ? HPI : 0;
    cyl(p, rF, rF, th, rF < 0.032 ? 10 : 12, mF || M.s1, x, y, z, rx, 0, rz);
    for (var i = 0; i < nB; i++) {
      var a = (i / nB) * PI2, ca = Math.cos(a) * rF * 0.8, sa = Math.sin(a) * rF * 0.8;
      if (ax === 'x') bolt(p, rF * 0.09, th * 1.6, M.br, x, y + ca, z + sa, 0, 0, HPI);
      else if (ax === 'z') bolt(p, rF * 0.09, th * 1.6, M.br, x + ca, y + sa, z, HPI, 0, 0);
      else bolt(p, rF * 0.09, th * 1.6, M.br, x + ca, y, z + sa, 0, 0, 0);
    }
  }
  function postIns(p, h, rC, rS, nS, seg, x, y0, z, sq) {
    var g = new THREE.Group(), cH = Math.min(0.012, h * 0.08), u = h - cH * 2.8, sH = Math.min(0.006, u / (nS * 2.4));
    g.position.set(x, y0, z);
    if (sq) box(g, rS * 2.2, cH, rS * 2.2, M.s1, 0, cH * 0.5, 0);
    else cyl(g, rS * 1.05, rS * 1.15, cH, seg, M.s1, 0, cH * 0.5, 0);
    cyl(g, rC, rC * 1.08, h - cH * 2, seg, M.ins, 0, h * 0.5, 0);
    for (var i = 0; i < nS; i++) {
      var rr = (i % 2 === 0) ? rS : rS * 0.84;
      cyl(g, rr * 0.72, rr, sH, seg, M.ins, 0, cH * 1.4 + u * ((i + 0.5) / nS), 0);
    }
    cyl(g, rS * 0.92, rS * 0.98, cH, seg, M.br, 0, h - cH * 0.5, 0);
    p.add(g);
    return g;
  }
  function coneBush(p, len, rT, rB, nS, rA, rB2, seg, s0, sStep, capR, capH, torR, spokes, cuL, lug, x, y, z, rz) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    if (rz) g.rotation.z = rz;
    cyl(g, rT, rB, len, seg, M.ins, 0, len * 0.5, 0);
    for (var i = 0; i < nS; i++) {
      var rr = (i % 2 === 0) ? rA : rB2;
      cyl(g, rr * 0.73, rr, 0.0062, seg, M.ins, 0, s0 + i * sStep, 0);
    }
    cyl(g, capR, capR, capH, 10, M.br, 0, len + capH * 0.5 - 0.002, 0);
    if (torR) {
      tor(g, torR, 0.0044, 6, 12, M.br, 0, len - 0.006, 0, HPI, 0, 0);
      for (var k = 0; k < spokes; k++) {
        var a = (k / spokes) * PI2;
        strut(g, [0, len, 0], [Math.cos(a) * (torR - 0.002), len - 0.006, Math.sin(a) * (torR - 0.002)], 0.0025, 6, M.br);
      }
    }
    if (cuL) cyl(g, 0.007, 0.007, cuL, 8, M.cu, 0, len + capH + cuL * 0.5 - 0.004, 0);
    if (lug) box(g, lug[0], lug[1], lug[2], M.cu, lug[3], len + capH + (cuL || 0) + lug[4], 0);
    p.add(g);
    return g;
  }
  function hCol(p, h, w, d, m, x, y0, z, ry) {
    var g = new THREE.Group(), tf = Math.max(0.004, d * 0.22), tw = Math.max(0.004, w * 0.22);
    g.position.set(x, y0, z);
    if (ry) g.rotation.y = ry;
    boxes(g, [
      [w, h, tf, m, 0, h * 0.5, (d - tf) * 0.5],
      [w, h, tf, m, 0, h * 0.5, -(d - tf) * 0.5],
      [tw, h, d - tf * 2, m, 0, h * 0.5, 0],
      [w * 1.7, 0.008, d * 1.5, M.dk, 0, 0.004, 0]
    ]);
    p.add(g);
  }
  function winWall(p, w, h, t, nW, wW, y0, y1, mW, x, yB, z, ry) {
    var g = new THREE.Group(), wH = y1 - y0, yM = (y0 + y1) * 0.5, pW = (w - nW * wW) / (nW + 1);
    g.position.set(x, yB, z);
    if (ry) g.rotation.y = ry;
    box(g, w, y0, t, mW, 0, y0 * 0.5, 0);
    box(g, w, h - y1, t, mW, 0, (y1 + h) * 0.5, 0);
    for (var i = 0; i <= nW; i++) {
      box(g, pW, wH, t, mW, -w * 0.5 + i * (pW + wW) + pW * 0.5, yM, 0);
    }
    for (var j = 0; j < nW; j++) {
      var wx = -w * 0.5 + (j + 1) * pW + j * wW + wW * 0.5;
      boxes(g, [
        [wW + 0.014, 0.01, t + 0.014, M.br, wx, y0 + 0.003, 0],
        [wW + 0.01, 0.008, t + 0.008, M.s1, wx, y1 - 0.002, 0],
        [0.006, wH, t * 0.72, M.dk, wx - wW * 0.5 + 0.003, yM, 0],
        [0.006, wH, t * 0.72, M.dk, wx + wW * 0.5 - 0.003, yM, 0],
        [0.005, wH - 0.012, t * 0.6, M.dk, wx, yM, 0],
        [wW - 0.012, wH - 0.014, 0.004, M.hr, wx, yM, 0]
      ]);
    }
    p.add(g);
  }
  function rail(p, x0, z0, x1, z1, y0, hR, nP) {
    var dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz), ang = Math.atan2(-dz, dx);
    var mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    box(p, len, 0.005, 0.005, M.br, mx, y0 + hR, mz, 0, ang, 0);
    box(p, len, 0.004, 0.004, M.s3, mx, y0 + hR * 0.52, mz, 0, ang, 0);
    for (var i = 0; i <= nP; i++) {
      var f = i / nP;
      box(p, 0.005, hR, 0.005, M.s1, x0 + dx * f, y0 + hR * 0.5, z0 + dz * f);
    }
  }

  // 3. VALVEHALL (id = 'valvehall')
  function buildValveHall() {
    var gGnd = new THREE.Group(), yS = Y_GND - 0.002;
    box(gGnd, 3.84, 0.056, 3.32, M.gn, 0, Y_GND - 0.032, 0);
    perim(gGnd, 3.84, 3.32, 0.004, 0.044, M.cn, 0, yS, 0);
    boxes(gGnd, [
      [3.64, 0.003, 0.14, M.cl, 0, yS, 0.72],
      [3.64, 0.003, 0.12, M.cl, 0, yS, -0.71],
      [0.10, 0.003, 1.32, M.cl, -1.24, yS, 0],
      [0.10, 0.003, 1.32, M.cl, 0.90, yS, 0],
      [0.08, 0.004, 0.30, M.s1, 0.02, yS, 0.73],
      [1.76, 0.004, 0.06, M.s1, -0.14, yS, 0.72],
      [1.42, 0.004, 0.06, M.s1, 0.98, yS, 0.72],
      [0.06, 0.004, 0.84, M.s1, -0.66, yS, 0.30],
      [0.06, 0.004, 0.78, M.s1, 0.92, yS, 0.33],
      [0.06, 0.004, 0.42, M.s1, -0.10, yS, -0.78]
    ]);
    for (var sx = -1; sx < 2; sx += 2) {
      for (var sz = -1; sz < 2; sz += 2) {
        box(gGnd, 0.07, 0.004, 0.07, M.dk, sx * 1.8, yS, sz * 1.54);
        cyl(gGnd, 0.01, 0.01, 0.005, 8, M.cu, sx * 1.72, yS, sz * 1.54);
      }
    }
    parts.push({ id: 'valvehall', obj: gGnd, ex: [0, -0.36, 0] });

    // 3B. Portal Frame, Bridge Crane, Doors & Translucent Walls
    var gWall = new THREE.Group();
    var x0 = -0.22, x1 = 0.66, xM = 0.22, z0 = -0.64, z1 = 0.64, yEave = 0.34, wH = yEave - Y_GND;
    var hw = x1 - x0, hd = z1 - z0, colZs = [-0.63, -0.315, 0, 0.315, 0.63];
    boxes(gWall, [
      [hw + 0.02, 0.024, 0.036, M.cn, xM, Y_GND + 0.012, z0 + 0.01],
      [0.036, 0.024, hd + 0.02, M.cn, x0 + 0.01, Y_GND + 0.012, 0],
      [0.036, 0.024, hd + 0.02, M.cn, x1 - 0.01, Y_GND + 0.012, 0],
      [0.28, 0.024, 0.036, M.cn, -0.08, Y_GND + 0.012, z1 - 0.01],
      [0.14, 0.024, 0.036, M.cn, 0.59, Y_GND + 0.012, z1 - 0.01]
    ]);
    for (var ci = 0; ci < colZs.length; ci++) {
      var cz = colZs[ci];
      for (var s = -1; s < 2; s += 2) {
        var wx = s < 0 ? x0 : x1;
        hCol(gWall, wH, 0.028, 0.036, M.dk, wx - s * 0.014, Y_GND, cz, 0);
        box(gWall, 0.032, 0.026, 0.02, M.s1, wx - s * 0.042, 0.255, cz);
        strut(gWall, [wx - s * 0.025, 0.26, cz], [wx - s * 0.09, 0.33, cz], 0.005, 6, M.s1);
      }
    }
    var endXs = [0.05, 0.33];
    for (var ei = 0; ei < endXs.length; ei++) {
      for (var ez = -1; ez < 2; ez += 2) {
        hCol(gWall, wH, 0.024, 0.028, M.s1, endXs[ei], Y_GND, ez * 0.626, HPI);
      }
    }
    perim(gWall, hw, hd, 0.026, 0.026, M.dk, xM, yEave - 0.013, 0);

    var girtYs = [-0.2, 0.02, 0.2];
    for (var gi = 0; gi < girtYs.length; gi++) {
      var gy = girtYs[gi];
      box(gWall, 0.014, 0.014, hd - 0.04, M.s1, x0 + 0.012, gy, 0);
      box(gWall, hw - 0.04, 0.014, 0.014, M.s1, xM, gy, z0 + 0.012);
      if (gy > -0.18) box(gWall, hw - 0.04, 0.014, 0.014, M.s1, xM, gy, z1 - 0.012);
      if (gi !== 1) box(gWall, 0.014, 0.014, hd - 0.04, M.s1, x1 - 0.012, gy, 0);
      else boxes(gWall, [
        [0.014, 0.014, 0.36, M.s1, x1 - 0.012, gy, -0.45],
        [0.014, 0.014, 0.24, M.s1, x1 - 0.012, gy, 0],
        [0.014, 0.014, 0.36, M.s1, x1 - 0.012, gy, 0.45]
      ]);
    }
    var bBays = [[-0.63, -0.315], [0.315, 0.63]];
    for (var bi = 0; bi < 2; bi++) {
      strut(gWall, [x0 + 0.014, -0.42, bBays[bi][0]], [x0 + 0.014, 0.28, bBays[bi][1]], 0.004, 6, M.s2);
      strut(gWall, [x0 + 0.014, 0.28, bBays[bi][0]], [x0 + 0.014, -0.42, bBays[bi][1]], 0.004, 6, M.s2);
    }
    boxes(gWall, [
      [0.022, 0.022, hd - 0.06, M.s2, x0 + 0.048, 0.278, 0],
      [0.022, 0.022, hd - 0.06, M.s2, x1 - 0.048, 0.278, 0],
      [hw - 0.09, 0.028, 0.032, M.s1, xM, 0.304, -0.57],
      [0.06, 0.024, 0.048, M.dk, 0.16, 0.284, -0.57]
    ]);
    cyl(gWall, 0.01, 0.01, 0.026, 8, M.br, 0.16, 0.264, -0.57);

    // East DC bushing openings, West AC phase ports, North valve cooling ports
    for (var s2 = -1; s2 < 2; s2 += 2) {
      var bz = s2 * 0.19;
      boxes(gWall, [
        [0.024, 0.014, 0.156, M.dk, x1 - 0.01, 0.137, bz],
        [0.024, 0.014, 0.156, M.dk, x1 - 0.01, -0.017, bz],
        [0.024, 0.14, 0.014, M.dk, x1 - 0.01, 0.06, bz - 0.077],
        [0.024, 0.14, 0.014, M.dk, x1 - 0.01, 0.06, bz + 0.077]
      ]);
    }
    var acZs = [-0.36, 0, 0.36], vcXs = [-0.12, -0.02];
    for (var ai = 0; ai < 3; ai++) {
      cbox(gWall, 0.092, 0.092, 0.018, 0.01, M.s1, x0 + 0.008, 0.04, acZs[ai], 0, HPI, 0);
      cyl(gWall, 0.018, 0.022, 0.036, 10, M.ins, x0 + 0.002, 0.04, acZs[ai], 0, 0, HPI);
      cyl(gWall, 0.008, 0.008, 0.056, 8, M.cu, x0 + 0.002, 0.04, acZs[ai], 0, 0, HPI);
    }
    for (var vi = 0; vi < 2; vi++) {
      box(gWall, 0.064, 0.064, 0.014, M.s1, vcXs[vi], -0.22, z0 + 0.008);
      flg(gWall, 0.024, 0.01, 4, 'z', M.br, vcXs[vi], -0.22, z0 - 0.002);
    }

    // South double access door, bollards, service door & translucent wall cladding
    var dX = 0.19, dW = 0.26, dH = 0.30, yCM = Y_GND + 0.024 + (wH - 0.04) * 0.5;
    boxes(gWall, [
      [dW + 0.024, 0.018, 0.028, M.dk, dX, Y_GND + dH + 0.009, z1 - 0.008],
      [0.016, dH, 0.028, M.dk, dX - dW * 0.5 - 0.008, Y_GND + dH * 0.5, z1 - 0.008],
      [0.016, dH, 0.028, M.dk, dX + dW * 0.5 + 0.008, Y_GND + dH * 0.5, z1 - 0.008],
      [dW - 0.006, dH - 0.004, 0.014, M.s2, dX, Y_GND + dH * 0.5, z1 - 0.008],
      [0.006, dH - 0.01, 0.018, M.dk, dX, Y_GND + dH * 0.5, z1 - 0.006],
      [0.114, 0.014, 0.024, M.dk, 0.47, Y_GND + 0.207, z1 - 0.008],
      [0.096, 0.20, 0.014, M.s1, 0.47, Y_GND + 0.10, z1 - 0.008],
      [0.13, 0.01, 0.048, M.s3, 0.47, Y_GND + 0.218, z1 + 0.016],
      [0.01, wH - 0.04, hd - 0.04, M.hw, x0 + 0.005, yCM, 0],
      [hw - 0.04, wH - 0.04, 0.01, M.hw, xM, yCM, z0 + 0.005],
      [0.01, 0.446, hd - 0.04, M.hw, x1 - 0.005, -0.233, 0],
      [0.01, 0.194, hd - 0.04, M.hw, x1 - 0.005, 0.234, 0],
      [0.01, 0.14, 0.36, M.hw, x1 - 0.005, 0.06, -0.445],
      [0.01, 0.14, 0.24, M.hw, x1 - 0.005, 0.06, 0],
      [0.01, 0.14, 0.36, M.hw, x1 - 0.005, 0.06, 0.445],
      [hw - 0.04, 0.50, 0.01, M.hw, xM, 0.08, z1 - 0.005],
      [0.25, 0.28, 0.01, M.hw, -0.075, -0.32, z1 - 0.005],
      [0.09, 0.28, 0.01, M.hw, 0.375, -0.32, z1 - 0.005],
      [0.12, 0.28, 0.01, M.hw, 0.585, -0.32, z1 - 0.005],
      [0.10, 0.09, 0.01, M.hw, 0.47, -0.225, z1 - 0.005]
    ]);
    for (var dr = 0; dr < 5; dr++) box(gWall, dW - 0.024, 0.006, 0.018, M.s3, dX, Y_GND + 0.045 + dr * 0.052, z1 - 0.005);
    for (var bs = -1; bs < 2; bs += 2) cyl(gWall, 0.009, 0.009, 0.07, 8, M.s1, dX + bs * (dW * 0.5 + 0.032), Y_GND + 0.035, z1 + 0.026);
    parts.push({ id: 'valvehall', obj: gWall, ex: [0, 0.86, 0] });

    // 3C. Pitched Roof Trusses, Purlins, Ridge Monitor & Translucent Deck
    var gRoof = new THREE.Group(), yRidge = 0.46, rLen = hd + 0.06;
    var sAng = Math.atan2(yRidge - yEave, xM - x0), sSpan = Math.hypot(0.47, 0.128);
    for (var ri = 0; ri < colZs.length; ri++) {
      var rz = colZs[ri];
      strut(gRoof, [x0 + 0.01, yEave + 0.008, rz], [x1 - 0.01, yEave + 0.008, rz], 0.007, 6, M.dk);
      strut(gRoof, [xM, yEave + 0.008, rz], [xM, yRidge, rz], 0.006, 6, M.s1);
      for (var rs = -1; rs < 2; rs += 2) {
        strut(gRoof, [xM + rs * 0.46, yEave - 0.002, rz], [xM, yRidge, rz], 0.008, 6, M.dk);
        strut(gRoof, [xM + rs * 0.22, yEave + 0.008, rz], [xM + rs * 0.22, yEave + 0.06, rz], 0.005, 6, M.s1);
        strut(gRoof, [xM, yEave + 0.008, rz], [xM + rs * 0.22, yEave + 0.06, rz], 0.005, 6, M.s2);
      }
    }
    box(gRoof, 0.018, 0.018, rLen, M.dk, xM, yRidge + 0.006, 0);
    var pF = [0.12, 0.31, 0.5, 0.69, 0.88];
    for (var pi = 0; pi < pF.length; pi++) {
      var pf = pF[pi], py = yEave + (yRidge - yEave) * pf + 0.012;
      for (var ps = -1; ps < 2; ps += 2) {
        box(gRoof, 0.012, 0.014, rLen - 0.02, M.s3, xM - ps * (xM - x0) * (1 - pf), py, 0, 0, 0, ps * sAng);
      }
    }
    var gGable = extrude(polyShape([[x0, yEave], [x1, yEave], [xM, yRidge]]), 0.008);
    for (var sd = -1; sd < 2; sd += 2) {
      box(gRoof, 0.016, 0.018, rLen, M.s1, xM + sd * 0.472, yEave - 0.004, 0);
      box(gRoof, sSpan, 0.008, rLen, M.hr, xM - sd * 0.235, 0.412, 0, 0, 0, sd * sAng);
      mesh(gRoof, gGable, M.hw, 0, 0, sd * (z1 - 0.005));
      box(gRoof, 0.006, 0.022, 0.92, M.s3, xM + sd * 0.044, yRidge + 0.034, 0);
    }
    box(gRoof, 0.12, 0.01, 0.96, M.s2, xM, yRidge + 0.056, 0);
    for (var mi = -2; mi <= 2; mi++) {
      for (var ms = -1; ms < 2; ms += 2) box(gRoof, 0.008, 0.044, 0.008, M.dk, xM + ms * 0.044, yRidge + 0.032, mi * 0.22);
    }
    parts.push({ id: 'valvehall', obj: gRoof, ex: [0, 1.30, 0] });
  }

  // 4. CONVERTER VALVE TOWERS (id = 'valve')
  function buildValveTowers() {
    var g = new THREE.Group(), colXs = [-0.02, 0.22], rowZs = [-0.38, 0, 0.38], tw = 0.156, td = 0.228;
    var spG = new THREE.SphereGeometry(0.0072, 6, 4);
    var rxG = new THREE.CylinderGeometry(0.0056, 0.0056, tw + 0.012, 6);
    var rzG = new THREE.CylinderGeometry(0.0056, 0.0056, td + 0.012, 6);

    function gradeRing(cx, y, cz) {
      var hx = tw * 0.5 + 0.006, hz = td * 0.5 + 0.006;
      for (var s = -1; s < 2; s += 2) {
        mesh(g, rxG, M.br, cx, y, cz + s * hz, 0, 0, HPI);
        mesh(g, rzG, M.br, cx + s * hx, y, cz, HPI, 0, 0);
        for (var s2 = -1; s2 < 2; s2 += 2) mesh(g, spG, M.br, cx + s * hx, y, cz + s2 * hz);
      }
    }

    var yBot = Y_GND + 0.118, tierH = 0.122, towH = tierH * 4, pxO = tw * 0.39, pzO = td * 0.4;
    for (var ci = 0; ci < 2; ci++) {
      for (var ri = 0; ri < 3; ri++) {
        var cx = colXs[ci], cz = rowZs[ri];
        box(g, tw + 0.016, 0.012, td + 0.016, M.dk, cx, Y_GND + 0.006, cz);
        box(g, tw - 0.02, 0.008, td - 0.02, M.s1, cx, Y_GND + 0.014, cz);
        for (var sx = -1; sx < 2; sx += 2) {
          for (var sz = -1; sz < 2; sz += 2) {
            postIns(g, 0.105, 0.0065, 0.013, 2, 8, cx + sx * pxO, Y_GND + 0.012, cz + sz * pzO, false);
            cyl(g, 0.0055, 0.0055, towH, 8, M.ins, cx + sx * pxO, yBot + towH * 0.5, cz + sz * pzO);
          }
          strut(g, [cx - pxO, Y_GND + 0.022, cz + sx * pzO], [cx + pxO, Y_GND + 0.108, cz + sx * pzO], 0.003, 6, M.ins);
        }
        cyl(g, 0.005, 0.005, towH + 0.08, 8, M.ins, cx, yBot + towH * 0.5 - 0.04, cz - td * 0.44);
        gradeRing(cx, yBot, cz);
        for (var t = 0; t < 4; t++) {
          var yt = yBot + t * tierH, ym = yt + tierH * 0.5;
          box(g, tw - 0.012, 0.009, td - 0.012, M.s3, cx, yt + 0.005, cz);
          for (var mx = -1; mx < 2; mx += 2) {
            for (var mz = -1; mz < 2; mz += 2) {
              var smX = cx + mx * 0.036, smZ = cz + mz * 0.052;
              box(g, 0.056, tierH - 0.036, 0.088, ((t + mx + mz) % 2 === 0) ? M.s1 : M.s2, smX, ym, smZ);
              box(g, 0.004, tierH - 0.05, 0.072, M.dk, smX + mx * 0.029, ym, smZ);
              box(g, 0.012, 0.008, 0.024, M.cu, smX + mx * 0.026, ym - 0.02, smZ);
            }
          }
          box(g, 0.008, tierH - 0.024, 0.016, M.cu, cx, ym, cz);
          gradeRing(cx, yt + tierH, cz);
        }
        cyl(g, 0.018, 0.022, 0.022, 10, M.br, cx, yBot + towH + 0.012, cz);
        box(g, 0.028, 0.012, 0.028, M.cu, cx, yBot + towH + 0.028, cz);
      }
    }

    var yTop = yBot + towH + 0.034, acZs = [-0.36, 0, 0.36];
    for (var p = 0; p < 3; p++) {
      var pz = rowZs[p];
      cyl(g, 0.007, 0.007, 0.36, 8, M.cu, 0.04, yTop, pz, 0, 0, HPI);
      cyl(g, 0.007, 0.007, 0.12, 8, M.cu, -0.14, yTop - 0.06, pz);
      box(g, 0.022, 0.018, 0.022, M.cu, -0.14, 0.04, pz);
      strut(g, [-0.14, 0.04, pz], [-0.19, 0.04, acZs[p]], 0.0065, 8, M.cu);
      strut(g, [0.22, yTop, pz], [0.345, p < 2 ? 0.155 : 0.125, pz], 0.0065, 8, M.cu);
    }
    var dcCols = [[-0.19, 0.155, -0.4, 0.02], [0.19, 0.125, -0.02, 0.4]];
    for (var d = 0; d < 2; d++) {
      var dc = dcCols[d];
      cyl(g, 0.008, 0.008, dc[3] - dc[2], 8, M.cu, 0.345, dc[1], (dc[2] + dc[3]) * 0.5, HPI, 0, 0);
      strut(g, [0.345, dc[1], dc[0]], [0.342, 0.06, dc[0]], 0.008, 8, M.cu);
      box(g, 0.014, 0.024, 0.024, M.cu, 0.342, 0.06, dc[0]);
    }
    parts.push({ id: 'valve', obj: g, ex: [0, 0.06, 0] });
  }

  // 5. DC WALL BUSHINGS (id = 'bushing')
  function buildDCBushings() {
    var g = new THREE.Group(), bOff = [-0.052, 0, 0.052], lug = [0.024, 0.016, 0.022, 0, -0.004];
    for (var s = -1; s < 2; s += 2) {
      var bg = new THREE.Group();
      bg.position.set(0.65, 0.06, s * 0.19);
      cbox(bg, 0.136, 0.136, 0.016, 0.012, M.s2, 0, 0, 0, 0, HPI, 0);
      for (var i = 0; i < 3; i++) {
        for (var j = 0; j < 3; j++) {
          if (i !== 1 || j !== 1) bolt(bg, 0.0045, 0.024, M.br, 0, bOff[i], bOff[j], 0, 0, HPI);
        }
      }
      cyl(bg, 0.036, 0.036, 0.054, 12, M.s1, 0, 0, 0, 0, 0, HPI);
      for (var d = -1; d < 2; d += 2) flg(bg, 0.044, 0.008, 4, 'x', M.dk, d * 0.028, 0, 0);
      cyl(bg, 0.01, 0.01, 0.024, 8, M.br, 0.018, 0.044, 0);
      coneBush(bg, 0.252, 0.015, 0.024, 9, 0.036, 0.029, 12, 0.022, 0.0245, 0.017, 0.02, 0.04, 3, 0.024, lug, 0.028, 0, 0, -HPI);
      coneBush(bg, 0.252, 0.015, 0.024, 5, 0.028, 0.028, 12, 0.034, 0.042, 0.017, 0.02, 0.04, 3, 0.024, lug, -0.028, 0, 0, HPI);
      g.add(bg);
    }
    parts.push({ id: 'bushing', obj: g, ex: [0.48, 0.26, 0] });
  }

  // 6. INTERFACE TRANSFORMER (id = 'xfmr')
  function buildInterfaceXfmr() {
    var g = new THREE.Group(), tx = -0.89, tw = 0.28, th = 0.36, td = 0.66;
    var yB = Y_GND + 0.068, yT = yB + th, yM = yB + th * 0.5;

    box(g, 0.52, 0.032, 0.92, M.cn, tx - 0.03, Y_GND + 0.016, 0);
    perim(g, 0.52, 0.92, 0.016, 0.024, M.s1, tx - 0.03, Y_GND + 0.04, 0);
    box(g, 0.46, 0.006, 0.84, M.dk, tx - 0.03, Y_GND + 0.035, 0);
    for (var sk = -1; sk < 2; sk += 2) {
      box(g, 0.038, 0.032, 0.72, M.dk, tx + sk * 0.105, Y_GND + 0.052, 0);
      for (var sz = -1; sz < 2; sz += 2) box(g, 0.052, 0.012, 0.06, M.s1, tx + sk * 0.125, yB + 0.03, sz * 0.3);
    }

    cbox(g, tw, th, td, 0.014, M.s1, tx, yM, 0);
    cbox(g, tw + 0.036, 0.02, td + 0.036, 0.014, M.dk, tx, yT - 0.008, 0);
    for (var bz = -3; bz <= 3; bz++) {
      for (var sx = -1; sx < 2; sx += 2) bolt(g, 0.0045, 0.028, M.br, tx + sx * (tw * 0.5 + 0.01), yT - 0.004, bz * 0.1);
    }
    for (var ez = -1; ez < 2; ez += 2) bolt(g, 0.0045, 0.028, M.br, tx, yT - 0.004, ez * (td * 0.5 + 0.01));

    var ribZs = [-0.26, -0.13, 0, 0.13, 0.26];
    for (var ri = 0; ri < 5; ri++) {
      for (var s = -1; s < 2; s += 2) box(g, 0.016, th - 0.032, 0.014, M.s2, tx + s * (tw * 0.5 + 0.007), yM, ribZs[ri]);
    }
    for (var rx = -1; rx <= 1; rx++) {
      for (var s2 = -1; s2 < 2; s2 += 2) box(g, 0.014, th - 0.032, 0.016, M.s2, tx + rx * 0.085, yM, s2 * (td * 0.5 + 0.007));
    }
    boxes(g, [
      [tw + 0.026, 0.014, td + 0.026, M.s2, tx, yB + 0.11, 0],
      [tw + 0.026, 0.014, td + 0.026, M.s2, tx, yB + 0.25, 0],
      [0.068, 0.16, 0.10, M.s3, tx + tw * 0.5 + 0.034, yB + 0.15, -0.22],
      [0.006, 0.13, 0.082, M.s1, tx + tw * 0.5 + 0.07, yB + 0.15, -0.22]
    ]);
    cyl(g, 0.009, 0.009, 0.044, 8, M.br, tx + tw * 0.5 + 0.022, yB + 0.03, 0.24, 0, 0, HPI);

    // Cooling radiator fin banks (-X and +-Z)
    var radZs = [-0.21, 0, 0.21];
    for (var rzi = 0; rzi < 3; rzi++) {
      var rcz = radZs[rzi], xIn = tx - tw * 0.5, xm = xIn - 0.0525;
      for (var ry = 0; ry < 2; ry++) {
        var ryy = yB + (ry === 0 ? 0.06 : 0.30);
        cyl(g, 0.012, 0.012, 0.11, 8, M.s1, xm, ryy, rcz, 0, 0, HPI);
        flg(g, 0.018, 0.008, 0, 'x', M.dk, xIn - 0.016, ryy, rcz);
      }
      for (var f = 0; f < 6; f++) box(g, 0.082, 0.26, 0.005, M.s3, xm - 0.008, yB + 0.18, rcz - 0.055 + f * 0.022);
      tor(g, 0.034, 0.005, 6, 12, M.dk, xm - 0.008, yB + 0.024, rcz, HPI, 0, 0);
    }
    for (var szR = -1; szR < 2; szR += 2) {
      for (var sxR = -1; sxR < 2; sxR += 2) {
        var rcx = tx + sxR * 0.068, zm = szR * (td * 0.5 + 0.0475);
        cyl(g, 0.011, 0.011, 0.10, 8, M.s1, rcx, yB + 0.06, zm, HPI, 0, 0);
        cyl(g, 0.011, 0.011, 0.10, 8, M.s1, rcx, yB + 0.29, zm, HPI, 0, 0);
        for (var f2 = 0; f2 < 5; f2++) box(g, 0.005, 0.25, 0.074, M.s3, rcx - 0.044 + f2 * 0.022, yB + 0.175, zm + szR * 0.006);
      }
    }

    // Oil conservator, A-frame brackets, Buchholz pipe, breather & relief vent
    var yC = yT + 0.145, zC = 0.37;
    cyl(g, 0.052, 0.052, 0.32, 14, M.s3, tx, yC, zC, 0, 0, HPI);
    cyl(g, 0.042, 0.052, 0.016, 14, M.s2, tx - 0.168, yC, zC, 0, 0, HPI);
    cyl(g, 0.052, 0.042, 0.016, 14, M.s2, tx + 0.168, yC, zC, 0, 0, HPI);
    cyl(g, 0.022, 0.022, 0.012, 12, M.br, tx + 0.178, yC, zC, 0, 0, HPI);
    for (var sb = -1; sb < 2; sb += 2) {
      var sxB = tx + sb * 0.095;
      strut(g, [sxB, yT, 0.29], [sxB, yC - 0.046, zC], 0.007, 6, M.dk);
      strut(g, [sxB, yT, 0.22], [sxB, yC - 0.046, zC], 0.006, 6, M.dk);
      tor(g, 0.054, 0.004, 6, 12, M.s1, sxB, yC, zC, 0, HPI, 0);
    }
    tube(g, [[tx, yT, 0.16], [tx, yT + 0.05, 0.25], [tx, yC - 0.048, zC]], 0.01, 10, 6, M.s2);
    box(g, 0.032, 0.028, 0.032, M.dk, tx, yT + 0.052, 0.255);
    tube(g, [[tx + 0.12, yC - 0.048, zC], [tx + 0.155, yC - 0.08, zC], [tx + 0.155, yB + 0.18, zC]], 0.005, 10, 6, M.br);
    cyl(g, 0.014, 0.014, 0.062, 10, M.ins, tx + 0.155, yB + 0.15, zC);
    cyl(g, 0.018, 0.02, 0.055, 10, M.s1, tx, yT + 0.028, -0.27);
    cyl(g, 0.026, 0.022, 0.012, 10, M.br, tx, yT + 0.06, -0.27);

    // 3 Top HV AC Bushings & 3 LV Valve-Side Bushings
    var phZs = [-0.22, 0, 0.22];
    for (var ph = 0; ph < 3; ph++) {
      var pz = phZs[ph];
      cyl(g, 0.026, 0.03, 0.062, 10, M.s2, tx - 0.08, yT + 0.031, pz);
      flg(g, 0.036, 0.008, 4, 'y', M.dk, tx - 0.08, yT + 0.06, pz);
      coneBush(g, 0.25, 0.012, 0.02, 7, 0.028, 0.023, 10, 0.028, 0.03, 0.016, 0.026, 0.034, 0, 0.024, [0.028, 0.016, 0.014, -0.01, -0.004], tx - 0.08, yT + 0.062, pz, 0.36);

      cyl(g, 0.022, 0.026, 0.048, 10, M.s2, tx + 0.09, yT + 0.024, pz);
      flg(g, 0.032, 0.007, 0, 'y', M.dk, tx + 0.09, yT + 0.048, pz);
      coneBush(g, 0.165, 0.013, 0.018, 4, 0.025, 0.025, 10, 0.026, 0.034, 0.014, 0.018, 0, 0, 0, [0.024, 0.018, 0.014, 0.008, 0.006], tx + 0.09, yT + 0.05, pz, -0.34);
    }
    parts.push({ id: 'xfmr', obj: g, ex: [-0.74, 0.16, 0] });
  }

  // 7. ARM REACTORS (id = 'reactor')
  function buildArmReactors() {
    var g = new THREE.Group(), colXs = [-0.54, -0.35], rowZs = [-0.36, 0, 0.36], yPad = Y_GND + 0.034;
    box(g, 0.40, 0.034, 1.04, M.cn, -0.445, Y_GND + 0.017, 0);
    var coilG = lathe([
      [0.038, 0], [0.062, 0], [0.062, 0.244], [0.053, 0.244],
      [0.053, 0.228], [0.047, 0.228], [0.047, 0.244], [0.038, 0.244], [0.038, 0]
    ], 14);

    function spider(cx, y, cz) {
      cyl(g, 0.018, 0.018, 0.016, 8, M.br, cx, y, cz);
      for (var k = 0; k < 6; k++) {
        var a = (k / 6) * PI2;
        box(g, 0.07, 0.011, 0.01, M.br, cx + Math.cos(a) * 0.035, y, cz + Math.sin(a) * 0.035, 0, -a, 0);
      }
      tor(g, 0.06, 0.0038, 5, 12, M.s3, cx, y, cz, HPI, 0, 0);
    }

    var yLow = yPad + 0.214, yCoil = yLow + 0.008, yTop = yCoil + 0.252;
    for (var ci = 0; ci < 2; ci++) {
      for (var ri = 0; ri < 3; ri++) {
        var cx = colXs[ci], cz = rowZs[ri];
        box(g, 0.132, 0.012, 0.132, M.s1, cx, yPad + 0.006, cz);
        for (var sx = -1; sx < 2; sx += 2) {
          for (var sz = -1; sz < 2; sz += 2) postIns(g, 0.195, 0.007, 0.015, 3, 8, cx + sx * 0.044, yPad + 0.012, cz + sz * 0.044, false);
        }
        spider(cx, yLow, cz);
        mesh(g, coilG, M.cu, cx, yCoil, cz);
        for (var rb = 0; rb < 6; rb++) {
          var ar = (rb / 6) * PI2 + Math.PI / 6;
          box(g, 0.006, 0.242, 0.008, M.s3, cx + Math.cos(ar) * 0.064, yCoil + 0.122, cz + Math.sin(ar) * 0.064, 0, -ar, 0);
        }
        tor(g, 0.0635, 0.003, 5, 12, M.s2, cx, yCoil + 0.075, cz, HPI, 0, 0);
        tor(g, 0.0635, 0.003, 5, 12, M.s2, cx, yCoil + 0.168, cz, HPI, 0, 0);
        spider(cx, yTop, cz);
        tor(g, 0.066, 0.0042, 6, 12, M.br, cx, yTop + 0.016, cz, HPI, 0, 0);
        box(g, 0.022, 0.02, 0.014, M.cu, cx, yTop + 0.02, cz);
      }
    }

    var yBus = yTop + 0.022, xfZs = [-0.22, 0, 0.22];
    for (var p = 0; p < 3; p++) {
      var rz = rowZs[p];
      cyl(g, 0.006, 0.006, 0.21, 8, M.cu, -0.445, yBus, rz, 0, 0, HPI);
      tube(g, [[-0.54, yBus, rz], [-0.63, yBus + 0.05, rz], [-0.68, 0.17, xfZs[p]], [-0.72, 0.18, xfZs[p]]], 0.006, 10, 6, M.cu);
      tube(g, [[-0.35, yBus, rz], [-0.29, yBus - 0.02, rz], [-0.255, 0.04, rz]], 0.006, 8, 6, M.cu);
    }
    parts.push({ id: 'reactor', obj: g, ex: [-0.38, 0.24, 0] });
  }

  // 8. AC SWITCHYARD (id = 'acyard')
  function buildACYard() {
    var g = new THREE.Group(), yPad = Y_GND + 0.038, yBus = yPad + 0.22, yCb = yPad + 0.125;
    box(g, 0.62, 0.038, 2.20, M.cn, -1.57, Y_GND + 0.019, 0);
    var busXs = [-1.78, -1.66, -1.54], flgZs = [-0.98, -0.76, -0.52, -0.24, 0, 0.24, 0.52, 0.76, 0.98];
    for (var bi = 0; bi < 3; bi++) {
      var bx = busXs[bi];
      box(g, 0.022, 0.006, 2.12, M.s1, bx, yPad + 0.003, 0);
      cyl(g, 0.027, 0.027, 2.10, 12, M.s3, bx, yBus, 0, HPI, 0, 0);
      cyl(g, 0.018, 0.027, 0.016, 12, M.s2, bx, yBus, -1.058, HPI, 0, 0);
      cyl(g, 0.027, 0.018, 0.016, 12, M.s2, bx, yBus, 1.058, HPI, 0, 0);
      for (var fi = 0; fi < flgZs.length; fi++) flg(g, 0.039, 0.01, (fi % 2 === 0) ? 4 : 0, 'z', M.s1, bx, yBus, flgZs[fi]);
    }
    var supZs = [-0.94, -0.46, 0, 0.46, 0.94];
    for (var si = 0; si < 5; si++) {
      var sz = supZs[si];
      box(g, 0.34, 0.016, 0.02, M.dk, -1.66, yBus - 0.032, sz);
      for (var ss = -1; ss < 2; ss += 2) box(g, 0.018, 0.19, 0.018, M.dk, -1.66 + ss * 0.15, yPad + 0.095, sz);
      strut(g, [-1.81, yPad + 0.02, sz], [-1.51, yBus - 0.04, sz], 0.005, 6, M.s1);
    }

    var bays = [
      { zPh: [-0.9, -0.76, -0.62], toX: false, lccZ: -0.76 },
      { zPh: [-0.22, 0, 0.22], toX: true, lccZ: 0 },
      { zPh: [0.62, 0.76, 0.9], toX: false, lccZ: 0.76 }
    ];
    for (var b = 0; b < 3; b++) {
      var bay = bays[b];
      boxes(g, [
        [0.068, 0.17, 0.11, M.s2, -1.84, yPad + 0.085, bay.lccZ],
        [0.006, 0.14, 0.09, M.s3, -1.876, yPad + 0.088, bay.lccZ],
        [0.008, 0.03, 0.056, M.dk, -1.878, yPad + 0.125, bay.lccZ]
      ]);
      for (var p = 0; p < 3; p++) {
        var pz = bay.zPh[p], tapX = busXs[p], brL = -1.46 - tapX;
        cyl(g, 0.021, 0.021, 0.085, 10, M.s2, tapX, yBus + 0.042, pz);
        flg(g, 0.03, 0.008, 0, 'y', M.dk, tapX, yBus + 0.084, pz);
        if (brL > 0.01) cyl(g, 0.02, 0.02, brL, 10, M.s3, tapX + brL * 0.5, yBus + 0.084, pz, 0, 0, HPI);
        cyl(g, 0.022, 0.022, 0.18, 10, M.s2, -1.46, yCb + 0.09, pz);
        flg(g, 0.032, 0.008, 4, 'y', M.s1, -1.46, yCb + 0.14, pz);
        cyl(g, 0.038, 0.038, 0.19, 12, M.s2, -1.39, yCb, pz, 0, 0, HPI);
        for (var ef = -1; ef < 2; ef += 2) flg(g, 0.048, 0.011, 4, 'x', M.dk, -1.39 + ef * 0.096, yCb, pz);
        box(g, 0.14, 0.086, 0.044, M.dk, -1.39, yPad + 0.043, pz);
        box(g, 0.06, 0.092, 0.042, M.s1, -1.48, yPad + 0.046, pz);
        cyl(g, 0.024, 0.028, 0.055, 10, M.s1, -1.30, yCb + 0.045, pz);
        postIns(g, 0.25, 0.011, 0.022, 4, 8, -1.30, yCb + 0.072, pz, false);
        box(g, 0.018, 0.016, 0.014, M.cu, -1.30, yCb + 0.33, pz);
        if (bay.toX) {
          tube(g, [[-1.30, yCb + 0.332, pz], [-1.23, yCb + 0.375, pz], [-1.15, 0.325, pz], [-1.095, 0.292, pz]], 0.0065, 10, 6, M.cu);
        }
      }
    }
    parts.push({ id: 'acyard', obj: g, ex: [-1.08, 0.06, 0] });
  }

  // 9. DC SWITCHYARD (id = 'dcyard')
  function buildDCYard() {
    var g = new THREE.Group(), yPad = Y_GND + 0.036, poleZs = [-0.19, 0.19], yBlade = yPad + 0.492;
    box(g, 0.88, 0.036, 1.06, M.cn, 1.43, Y_GND + 0.018, 0);

    for (var pi = 0; pi < 2; pi++) {
      var pz = poleZs[pi], side = pi === 0 ? -1 : 1, dx = 1.24;
      // Surge arrester column
      cyl(g, 0.018, 0.022, 0.16, 8, M.s1, 1.04, yPad + 0.08, pz);
      postIns(g, 0.33, 0.011, 0.022, 4, 8, 1.04, yPad + 0.16, pz, true);
      tor(g, 0.03, 0.0038, 6, 10, M.br, 1.04, 0.036, pz, HPI, 0, 0);
      box(g, 0.022, 0.016, 0.016, M.cu, 1.04, 0.055, pz);

      // Disconnector: twin posts, drive box, copper blade & angled knife arm
      for (var ds = -1; ds < 2; ds += 2) {
        cyl(g, 0.014, 0.016, 0.18, 8, M.s1, dx + ds * 0.065, yPad + 0.09, pz);
        postIns(g, 0.285, 0.01, 0.021, 4, 8, dx + ds * 0.065, yPad + 0.198, pz, false);
        box(g, 0.028, 0.018, 0.024, M.br, dx + ds * 0.065, yBlade, pz);
      }
      boxes(g, [
        [0.19, 0.02, 0.044, M.dk, dx, yPad + 0.188, pz],
        [0.048, 0.092, 0.044, M.s2, dx - 0.065, yPad + 0.088, pz + side * 0.04],
        [0.135, 0.009, 0.01, M.cu, dx, yBlade + 0.008, pz],
        [0.018, 0.022, 0.02, M.cu, dx + 0.052, yBlade + 0.01, pz]
      ]);
      cyl(g, 0.004, 0.004, 0.14, 6, M.br, dx - 0.065, yPad + 0.15, pz + side * 0.028);
      strut(g, [dx - 0.06, yBlade + 0.008, pz], [dx + 0.01, yBlade + 0.048, pz], 0.0055, 6, M.cu);

      // Twin tall slender DC measuring columns (DCCT & DCVD)
      var meas = [[1.46, 0.37], [1.56, 0.42]];
      for (var mi = 0; mi < 2; mi++) {
        var mx = meas[mi][0], mH = meas[mi][1], yHd = yPad + 0.20 + mH;
        cyl(g, 0.015, 0.02, 0.20, 8, M.s1, mx, yPad + 0.10, pz);
        box(g, 0.044, 0.054, 0.04, M.s2, mx, yPad + 0.055, pz + side * 0.028);
        postIns(g, mH, 0.008, 0.0165, 6, 8, mx, yPad + 0.20, pz, true);
        cyl(g, 0.02, 0.018, 0.036, 10, M.br, mx, yHd + 0.018, pz);
        tor(g, 0.034, 0.004, 6, 12, M.br, mx, yHd + 0.02, pz, HPI, 0, 0);
        box(g, 0.02, 0.014, 0.014, M.cu, mx, yHd + 0.042, pz);
      }

      // 6 Catenary overhead copper conductor spans
      var spans = [
        [[0.98, 0.06, pz], [1.01, 0.05, pz], [1.04, 0.058, pz]],
        [[1.04, 0.058, pz], [1.11, 0.038, pz], [1.175, yBlade + 0.008, pz]],
        [[1.305, yBlade + 0.008, pz], [1.38, 0.095, pz], [1.46, yPad + 0.612, pz]],
        [[1.46, yPad + 0.612, pz], [1.51, yPad + 0.635, pz], [1.56, yPad + 0.662, pz]],
        [[1.56, yPad + 0.662, pz], [1.66, 0.14, pz], [1.76, 0.135, pz]],
        [[1.76, 0.135, pz], [1.82, 0.152, pz], [1.88, 0.175, pz]]
      ];
      for (var sp = 0; sp < spans.length; sp++) tube(g, spans[sp], 0.0046, 8, 6, M.cu);
    }

    // Outgoing lattice steel gantry portal (X = 1.76)
    var gx = 1.76, yGT = 0.34, yBB = 0.26, bH = 0.034, tH = 0.02, bmW = 0.024;
    for (var gs = -1; gs < 2; gs += 2) {
      var gz = gs * 0.46;
      box(g, 0.095, 0.022, 0.095, M.dk, gx, yPad + 0.011, gz);
      for (var cx = -1; cx < 2; cx += 2) {
        for (var cz = -1; cz < 2; cz += 2) {
          strut(g, [gx + cx * bH, yPad + 0.02, gz + cz * bH], [gx + cx * tH, yGT, gz + cz * tH], 0.0048, 6, M.s1);
        }
      }
      for (var nb = 0; nb < 5; nb++) {
        var f0 = nb / 5, f1 = (nb + 1) / 5;
        var y0 = yPad + 0.02 + (yGT - yPad - 0.02) * f0, y1 = yPad + 0.02 + (yGT - yPad - 0.02) * f1;
        var r0 = bH + (tH - bH) * f0, r1 = bH + (tH - bH) * f1;
        strut(g, [gx - r0, y0, gz - r0], [gx + r1, y1, gz - r1], 0.003, 6, M.s2);
        strut(g, [gx + r0, y0, gz + r0], [gx - r1, y1, gz + r1], 0.003, 6, M.s2);
        strut(g, [gx - r0, y0, gz + r0], [gx - r1, y1, gz - r1], 0.003, 6, M.s2);
        strut(g, [gx + r0, y0, gz - r0], [gx + r1, y1, gz + r1], 0.003, 6, M.s2);
        box(g, r1 * 2, 0.005, r1 * 2, M.s1, gx, y1, gz);
      }
      cyl(g, 0.003, 0.014, 0.14, 6, M.br, gx, yGT + 0.07, gz);
    }
    for (var cs = -1; cs < 2; cs += 2) {
      strut(g, [gx + cs * bmW, yBB, -0.46], [gx + cs * bmW, yBB, 0.46], 0.005, 6, M.dk);
      strut(g, [gx + cs * bmW, yGT, -0.46], [gx + cs * bmW, yGT, 0.46], 0.005, 6, M.dk);
    }
    for (var bz = 0; bz < 8; bz++) {
      var za = -0.44 + bz * 0.11, zb = za + 0.11;
      strut(g, [gx - bmW, yBB, za], [gx - bmW, yGT, zb], 0.0032, 6, M.s2);
      strut(g, [gx + bmW, yGT, za], [gx + bmW, yBB, zb], 0.0032, 6, M.s2);
      box(g, bmW * 2, 0.005, 0.005, M.s1, gx, yBB, zb);
    }
    tube(g, [[gx, yGT + 0.135, -0.46], [gx, yGT + 0.105, 0], [gx, yGT + 0.135, 0.46]], 0.0024, 10, 6, M.br);
    for (var si2 = 0; si2 < 2; si2++) {
      postIns(g, 0.125, 0.007, 0.015, 4, 8, gx, 0.135, poleZs[si2], false);
      tor(g, 0.024, 0.0032, 6, 10, M.br, gx, 0.145, poleZs[si2], HPI, 0, 0);
    }
    parts.push({ id: 'dcyard', obj: g, ex: [0.96, 0.04, 0] });
  }

  // 10. VALVE COOLING SYSTEM (id = 'vcool')
  function buildValveCooling() {
    // 10A. Pump House, Circulation Pumps, Vessels & Pipe Bridges
    var gP = new THREE.Group(), yPad = Y_GND + 0.036, px0 = -0.48, px1 = 0.06, pz0 = -1.42, pz1 = -0.88;
    var pH = 0.32, pmx = -0.21, pmz = -1.15, pw = 0.54, pd = 0.54, pumpZs = [-1.24, -1.04];

    for (var sx = 0; sx < 2; sx++) {
      for (var sz = 0; sz < 2; sz++) {
        box(gP, 0.022, pH, 0.022, M.dk, sx ? px1 : px0, yPad + pH * 0.5, sz ? pz1 : pz0);
      }
    }
    boxes(gP, [
      [0.58, 0.036, 0.60, M.cn, pmx, Y_GND + 0.018, pmz],
      [pw + 0.03, 0.02, pd + 0.03, M.s3, pmx, yPad + pH + 0.01, pmz],
      [pw + 0.03, 0.022, 0.016, M.s1, pmx, yPad + pH + 0.03, pz0 - 0.008],
      [pw + 0.03, 0.022, 0.016, M.s1, pmx, yPad + pH + 0.03, pz1 + 0.008],
      [0.016, pH, pd - 0.02, M.s2, px1, yPad + pH * 0.5, pmz],
      [pw - 0.02, pH, 0.016, M.s2, pmx, yPad + pH * 0.5, pz1],
      [0.016, pH, pd - 0.02, M.s2, px0, yPad + pH * 0.5, pmz],
      [0.022, 0.20, 0.11, M.s1, px0 - 0.004, yPad + 0.10, -1.24],
      [0.022, 0.08, 0.14, M.dk, px0 - 0.004, yPad + 0.22, -1.04],
      [pw - 0.02, 0.05, 0.016, M.s1, pmx, yPad + 0.025, pz0],
      [pw - 0.02, 0.04, 0.016, M.s1, pmx, yPad + pH - 0.02, pz0],
      [0.012, pH - 0.08, 0.014, M.dk, pmx, yPad + pH * 0.5, pz0],
      [pw - 0.04, pH - 0.09, 0.008, M.hw, pmx, yPad + pH * 0.5, pz0]
    ]);
    cyl(gP, 0.032, 0.036, 0.036, 10, M.s2, -0.24, yPad + pH + 0.038, -1.16);

    for (var pi = 0; pi < 2; pi++) {
      var pz = pumpZs[pi];
      box(gP, 0.22, 0.016, 0.088, M.dk, -0.14, yPad + 0.008, pz);
      cyl(gP, 0.032, 0.032, 0.105, 12, M.s1, -0.19, yPad + 0.052, pz, 0, 0, HPI);
      for (var mf = 0; mf < 4; mf++) box(gP, 0.088, 0.004, 0.072, M.dk, -0.19, yPad + 0.034 + mf * 0.012, pz);
      cyl(gP, 0.016, 0.016, 0.034, 8, M.br, -0.122, yPad + 0.052, pz, 0, 0, HPI);
      cyl(gP, 0.04, 0.04, 0.042, 12, M.s3, -0.082, yPad + 0.056, pz, 0, 0, HPI);
      cyl(gP, 0.014, 0.016, 0.115, 10, M.br, -0.082, yPad + 0.125, pz);
      flg(gP, 0.024, 0.007, 4, 'y', M.s1, -0.082, yPad + 0.155, pz);
    }
    cyl(gP, 0.046, 0.046, 0.22, 14, M.br, -0.37, yPad + 0.125, -1.14);
    cyl(gP, 0.032, 0.046, 0.016, 14, M.s3, -0.37, yPad + 0.243, -1.14);
    for (var ds = -1; ds < 2; ds += 2) cyl(gP, 0.022, 0.022, 0.16, 10, M.s3, -0.37, yPad + 0.092, -1.14 + ds * 0.16);
    cyl(gP, 0.015, 0.015, 0.30, 10, M.br, -0.082, yPad + 0.185, -1.14, HPI, 0, 0);
    tube(gP, [[-0.37, yPad + 0.22, -1.14], [-0.26, yPad + 0.23, -1.14], [-0.082, yPad + 0.185, -1.14]], 0.008, 10, 6, M.cu);

    var yPipe = yPad + 0.185, vhXs = [-0.12, -0.02];
    for (var pp = 0; pp < 2; pp++) {
      var ppz = pumpZs[pp], vpx = vhXs[pp];
      cyl(gP, 0.015, 0.015, 0.29, 10, M.br, 0.068, yPipe, ppz, 0, 0, HPI);
      flg(gP, 0.025, 0.009, 4, 'x', M.s1, 0.11, yPipe, ppz);
      flg(gP, 0.025, 0.009, 4, 'x', M.dk, 0.212, yPipe, ppz);
      cyl(gP, 0.005, 0.005, 0.032, 6, M.s1, 0.145, yPipe + 0.024, ppz);
      tor(gP, 0.018, 0.0032, 6, 10, M.dk, 0.145, yPipe + 0.042, ppz, HPI, 0, 0);

      cyl(gP, 0.014, 0.014, 0.23, 10, M.br, vpx, -0.22, -0.775, HPI, 0, 0);
      flg(gP, 0.024, 0.009, 4, 'z', M.dk, vpx, -0.22, -0.664);
      flg(gP, 0.024, 0.008, 0, 'z', M.s1, vpx, -0.22, -0.884);
    }
    boxes(gP, [
      [0.016, 0.016, 0.28, M.dk, 0.145, yPipe - 0.022, -1.14],
      [0.016, yPipe - yPad + 0.02, 0.016, M.dk, 0.145, (yPipe + Y_GND) * 0.5, -1.26],
      [0.016, yPipe - yPad + 0.02, 0.016, M.dk, 0.145, (yPipe + Y_GND) * 0.5, -1.02],
      [0.18, 0.014, 0.014, M.dk, -0.07, -0.242, -0.77],
      [0.014, 0.24, 0.014, M.dk, -0.15, Y_GND + 0.12, -0.77],
      [0.014, 0.24, 0.014, M.dk, 0.01, Y_GND + 0.12, -0.77]
    ]);
    parts.push({ id: 'vcool', obj: gP, ex: [-0.14, 0.10, -0.64] });

    // 10B. Outdoor Air-Cooled Dry Cooling Tower Bank (4 Top Shrouded Fans)
    var gC = new THREE.Group(), cx0 = 0.25, cx1 = 0.71, cz0 = -1.48, cz1 = -0.88;
    var cw = 0.46, cd = 0.60, cmx = 0.48, cmz = -1.18, yBas = Y_GND + 0.044, yTop = -0.05, cH = yTop - yBas;

    box(gC, 0.52, 0.044, 0.68, M.cn, cmx, Y_GND + 0.022, cmz);
    box(gC, 0.50, 0.012, 0.66, M.s1, cmx, yBas + 0.006, cmz);
    var frXs = [cx0, cmx, cx1], frZs = [cz0, cmz, cz1];
    for (var fx = 0; fx < 3; fx++) {
      for (var fz = 0; fz < 3; fz++) {
        if (fx !== 1 || fz !== 1) box(gC, 0.022, cH, 0.022, M.dk, frXs[fx], yBas + cH * 0.5, frZs[fz]);
      }
    }
    perim(gC, cw + 0.016, cd + 0.016, yTop + 0.24, 0.016, M.s3, cmx, (-0.24 + yTop) * 0.5, cmz);
    box(gC, cw + 0.02, 0.016, cd + 0.02, M.s2, cmx, yTop, cmz);

    for (var cb = -1; cb < 2; cb += 2) {
      box(gC, 0.065, 0.155, cd - 0.08, M.cu, cmx + cb * 0.10, yBas + 0.095, cmz, 0, 0, -cb * 0.22);
    }
    for (var lv = 0; lv < 4; lv++) {
      var ly = yBas + 0.036 + lv * 0.038;
      box(gC, cw - 0.04, 0.006, 0.024, M.s3, cmx, ly, cz0, 0.45, 0, 0);
      box(gC, cw - 0.04, 0.006, 0.024, M.s3, cmx, ly, cz1, -0.45, 0, 0);
    }
    for (var hd = 0; hd < 2; hd++) {
      cyl(gC, 0.018, 0.018, 0.24, 10, M.br, 0.232, yBas + 0.14, pumpZs[hd]);
      flg(gC, 0.025, 0.008, 4, 'x', M.dk, 0.224, yPipe, pumpZs[hd]);
    }
    rail(gC, cx0, cz0, cx1, cz0, yTop + 0.008, 0.068, 3);
    rail(gC, cx1, cz0, cx1, cz1, yTop + 0.008, 0.068, 3);
    rail(gC, cx1, cz1, cx0, cz1, yTop + 0.008, 0.068, 3);
    for (var lr = -1; lr < 2; lr += 2) box(gC, 0.006, cH + 0.05, 0.006, M.dk, cx1 + 0.022, yBas + cH * 0.5 + 0.02, cmz + lr * 0.028);
    for (var ld = 0; ld < 7; ld++) box(gC, 0.005, 0.005, 0.056, M.br, cx1 + 0.022, yBas + 0.03 + ld * 0.056, cmz);

    var shG = lathe([[0.088, 0], [0.095, 0], [0.09, 0.058], [0.083, 0.058], [0.088, 0]], 14);
    var fanXs = [0.365, 0.595], fanZs = [-1.33, -1.03];
    for (var fi = 0; fi < 2; fi++) {
      for (var fj = 0; fj < 2; fj++) {
        var fxx = fanXs[fi], fzz = fanZs[fj], yF = yTop + 0.008;
        mesh(gC, shG, M.s1, fxx, yF, fzz);
        tor(gC, 0.087, 0.0045, 6, 12, M.br, fxx, yF + 0.058, fzz, HPI, 0, 0);
        cyl(gC, 0.018, 0.02, 0.038, 10, M.dk, fxx, yF + 0.026, fzz);
        for (var bl = 0; bl < 4; bl++) {
          var bg = new THREE.Group();
          bg.position.set(fxx, yF + 0.032, fzz);
          bg.rotation.y = (bl / 4) * PI2 + 0.3;
          box(bg, 0.068, 0.004, 0.018, M.br, 0.044, 0, 0, 0.34, 0, 0);
          gC.add(bg);
        }
        box(gC, 0.17, 0.004, 0.004, M.dk, fxx, yF + 0.054, fzz);
        box(gC, 0.004, 0.004, 0.17, M.dk, fxx, yF + 0.054, fzz);
      }
    }
    parts.push({ id: 'vcool', obj: gC, ex: [0.24, 0.24, -0.78] });
  }

  // 11. CONTROL & PROTECTION BUILDING & CABINETS (id = 'cp')
  function buildControlBuilding() {
    var x0 = -0.46, x1 = 0.52, z0 = 0.86, z1 = 1.48, bxM = 0.03, bzM = 1.17, bw = 0.98, bd = 0.62;
    var yF1 = Y_GND + 0.04, yF2 = yF1 + 0.30, yRoof = yF2 + 0.30;

    // 11A. Foundation, Decks, Stairs & Control/Protection Cabinets
    var gI = new THREE.Group(), cabY = yF2 + 0.011, cabH = 0.215;
    boxes(gI, [
      [bw + 0.04, 0.04, bd + 0.04, M.cn, bxM, Y_GND + 0.02, bzM],
      [0.22, 0.026, 0.056, M.cl, 0.39, Y_GND + 0.013, z1 + 0.042],
      [0.22, 0.013, 0.032, M.cn, 0.39, Y_GND + 0.0065, z1 + 0.082],
      [bw - 0.04, 0.016, bd - 0.04, M.s3, bxM, yF1 + 0.008, bzM],
      [bw - 0.04, 0.022, bd - 0.04, M.s3, bxM, yF2, bzM],
      [0.56, 0.008, 0.048, M.s3, -0.12, yF1 + 0.245, 1.13],
      [0.72, 0.008, 0.01, M.cu, -0.04, cabY + cabH + 0.018, 1.065],
      [0.74, 0.01, 0.008, M.s3, -0.04, cabY + cabH + 0.034, 1.08],
      [0.74, 0.01, 0.008, M.s3, -0.04, cabY + cabH + 0.034, 1.14],
      [0.36, 0.068, 0.07, M.s2, -0.04, cabY + 0.034, 1.32],
      [0.38, 0.01, 0.082, M.s3, -0.04, cabY + 0.072, 1.32],
      [0.095, 0.056, 0.01, M.dk, -0.11, cabY + 0.106, 1.30, -0.18, 0, 0],
      [0.095, 0.056, 0.01, M.dk, 0.03, cabY + 0.106, 1.30, -0.18, 0, 0]
    ]);
    for (var fx = -0.34; fx <= 0.36; fx += 0.14) box(gI, 0.004, 0.004, bd - 0.08, M.br, fx, yF2 + 0.013, bzM);
    var icXs = [-0.36, 0.28], icZs = [0.96, 1.38];
    for (var ix = 0; ix < 2; ix++) {
      for (var iz = 0; iz < 2; iz++) box(gI, 0.02, 0.28, 0.02, M.s1, icXs[ix], yF1 + 0.15, icZs[iz]);
    }
    for (var st = 0; st < 6; st++) box(gI, 0.095, 0.012, 0.044, M.s1, 0.39, yF1 + 0.042 + st * 0.046, 1.34 - st * 0.048);
    for (var ss = -1; ss < 2; ss += 2) strut(gI, [0.39 + ss * 0.05, yF1 + 0.02, 1.38], [0.39 + ss * 0.05, yF2 + 0.01, 1.06], 0.006, 6, M.dk);

    for (var f1 = 0; f1 < 4; f1++) {
      var c1x = -0.32 + f1 * 0.135;
      boxes(gI, [
        [0.095, 0.20, 0.092, M.s1, c1x, yF1 + 0.116, 1.13],
        [0.082, 0.175, 0.006, M.s2, c1x, yF1 + 0.116, 1.178],
        [0.012, 0.024, 0.008, M.br, c1x + 0.028, yF1 + 0.116, 1.182]
      ]);
    }
    for (var c2 = 0; c2 < 6; c2++) {
      var cx = -0.34 + c2 * 0.12, cz = 1.11;
      boxes(gI, [
        [0.102, cabH, 0.096, M.dk, cx, cabY + cabH * 0.5, cz],
        [0.106, 0.014, 0.10, M.s1, cx, cabY + 0.007, cz],
        [0.096, 0.012, 0.09, M.s3, cx, cabY + cabH + 0.006, cz],
        [0.086, cabH - 0.028, 0.008, M.s3, cx, cabY + cabH * 0.5 + 0.004, cz + 0.046],
        [0.01, cabH - 0.03, 0.005, M.cu, cx, cabY + cabH * 0.5, cz - 0.05]
      ]);
      for (var rk = 0; rk < 4; rk++) {
        var ry = cabY + 0.042 + rk * 0.042;
        box(gI, 0.076, 0.032, 0.008, (rk % 2 === 0) ? M.s1 : M.s2, cx, ry, cz + 0.051);
        for (var hs = -1; hs < 2; hs += 2) box(gI, 0.005, 0.016, 0.008, M.br, cx + hs * 0.03, ry, cz + 0.056);
      }
    }
    for (var tr = 0; tr < 9; tr++) box(gI, 0.008, 0.006, 0.06, M.br, -0.38 + tr * 0.085, cabY + cabH + 0.032, 1.11);
    parts.push({ id: 'cp', obj: gI, ex: [0, 0.08, 0.62] });

    // 11B. Two-Story Windowed Shell, Roof, Parapet & THE ONE Vermilion Alarm Beacon
    var gS = new THREE.Group(), wt = 0.02, yRTop = yRoof + 0.024, yPar = yRTop + 0.022, yCop = yRTop + 0.048;
    var wDefs = [
      [0.72, 3, 0.15, 0.09, 0.23, -0.10, yF1, z1 - wt * 0.5, 0],
      [bw, 4, 0.175, 0.075, 0.235, bxM, yF2, z1 - wt * 0.5, 0],
      [bw, 3, 0.16, 0.10, 0.23, bxM, yF1, z0 + wt * 0.5, 0],
      [bw, 4, 0.165, 0.08, 0.23, bxM, yF2, z0 + wt * 0.5, 0],
      [bd - wt * 2, 2, 0.15, 0.09, 0.23, x0 + wt * 0.5, yF1, bzM, HPI],
      [bd - wt * 2, 2, 0.16, 0.08, 0.23, x0 + wt * 0.5, yF2, bzM, HPI],
      [bd - wt * 2, 2, 0.15, 0.09, 0.23, x1 - wt * 0.5, yF1, bzM, HPI],
      [bd - wt * 2, 2, 0.16, 0.08, 0.23, x1 - wt * 0.5, yF2, bzM, HPI]
    ];
    for (var wi = 0; wi < wDefs.length; wi++) {
      var w = wDefs[wi];
      winWall(gS, w[0], 0.30, wt, w[1], w[2], w[3], w[4], M.s2, w[5], w[6], w[7], w[8]);
    }
    boxes(gS, [
      [0.06, 0.30, wt, M.s2, 0.29, yF1 + 0.15, z1 - wt * 0.5],
      [0.06, 0.30, wt, M.s2, 0.49, yF1 + 0.15, z1 - wt * 0.5],
      [0.14, 0.08, wt, M.s2, 0.39, yF1 + 0.26, z1 - wt * 0.5],
      [0.14, 0.215, 0.008, M.hr, 0.39, yF1 + 0.108, z1 - wt * 0.5],
      [0.008, 0.215, 0.016, M.dk, 0.39, yF1 + 0.108, z1 - wt * 0.5],
      [0.006, 0.044, 0.022, M.br, 0.376, yF1 + 0.105, z1 - wt * 0.3],
      [0.006, 0.044, 0.022, M.br, 0.404, yF1 + 0.105, z1 - wt * 0.3],
      [0.22, 0.014, 0.095, M.s1, 0.39, yF1 + 0.232, z1 + 0.044],
      [bw + 0.024, 0.024, bd + 0.024, M.s3, bxM, yRoof + 0.012, bzM],
      [0.20, 0.088, 0.14, M.s2, -0.22, yRTop + 0.044, 1.12],
      [0.12, 0.036, 0.11, M.s1, 0.18, yRTop + 0.018, 1.06]
    ]);
    for (var rs = -1; rs < 2; rs += 2) {
      strut(gS, [0.39 + rs * 0.09, yF1 + 0.285, z1], [0.39 + rs * 0.09, yF1 + 0.238, z1 + 0.082], 0.003, 6, M.br);
      tor(gS, 0.042, 0.005, 6, 12, M.dk, -0.215 + rs * 0.045, yRTop + 0.09, 1.12, HPI, 0, 0);
    }
    perim(gS, bw + 0.018, bd + 0.018, 0.022, 0.016, M.s1, bxM, yF2, bzM);
    perim(gS, bw + 0.022, bd + 0.022, 0.044, 0.022, M.s1, bxM, yPar, bzM);
    perim(gS, bw + 0.034, bd + 0.034, 0.008, 0.032, M.br, bxM, yCop, bzM);
    for (var px = 0; px < 2; px++) {
      for (var pz = 0; pz < 2; pz++) {
        box(gS, 0.028, 0.60, 0.028, M.s1, px ? x1 - 0.008 : x0 + 0.008, yF1 + 0.30, pz ? z1 - 0.008 : z0 + 0.008);
        cyl(gS, 0.0025, 0.004, 0.065, 6, M.br, px ? x1 : x0, yCop + 0.034, pz ? z1 : z0);
      }
    }
    cyl(gS, 0.005, 0.007, 0.14, 8, M.br, -0.34, yRTop + 0.07, 0.98);

    // Rooftop Alarm Beacon Mast & THE SINGLE VERMILION ELEMENT IN THE ENTIRE FILE
    var ax = 0.41, az = 1.38;
    cbox(gS, 0.056, 0.056, 0.01, 0.008, M.br, ax, yRTop + 0.005, az, HPI, 0, 0);
    for (var bx = -1; bx < 2; bx += 2) {
      for (var bz = -1; bz < 2; bz += 2) bolt(gS, 0.0035, 0.014, M.dk, ax + bx * 0.018, yRTop + 0.008, az + bz * 0.018);
    }
    cyl(gS, 0.007, 0.009, 0.088, 10, M.br, ax, yRTop + 0.054, az);
    cyl(gS, 0.021, 0.016, 0.016, 12, M.dk, ax, yRTop + 0.104, az);
    mesh(gS, lathe([
      [0, 0], [0.019, 0], [0.02, 0.009], [0.018, 0.015], [0.02, 0.022],
      [0.018, 0.03], [0.013, 0.037], [0.006, 0.041], [0, 0.042]
    ], 14), M.vm, ax, yRTop + 0.112, az);
    parts.push({ id: 'cp', obj: gS, ex: [0, 0.76, 0.62] });
  }

  // 12. ASSEMBLE ALL 9 SUBSYSTEMS
  buildValveHall();
  buildValveTowers();
  buildDCBushings();
  buildInterfaceXfmr();
  buildArmReactors();
  buildACYard();
  buildDCYard();
  buildValveCooling();
  buildControlBuilding();

  return parts;
};
