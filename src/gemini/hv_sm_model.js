window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.hv_sm = function (THREE) {
  var parts = [];
  var PI = Math.PI, HPI = PI * 0.5;

  // 1. Materials
  function sm(c, m, r) {
    return new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r });
  }
  var M = {
    dk: sm(0x4c545d, 0.74, 0.42),
    dm: sm(0x4c545d, 0.16, 0.66),
    md: sm(0x5b636c, 0.78, 0.36),
    pcb: sm(0x5b636c, 0.14, 0.58),
    gm: sm(0x6c7580, 0.80, 0.32),
    lt: sm(0x7e8791, 0.82, 0.28),
    br: sm(0x9aa3ad, 0.88, 0.20),
    cu: sm(0xb87333, 0.88, 0.24),
    cc: sm(0xb87333, 0.82, 0.34),
    ins: sm(0xc9a66b, 0.06, 0.58),
    cer: sm(0xc9a66b, 0.08, 0.28),
    red: sm(0xc8102e, 0.24, 0.40)
  };

  // 2. Geometry & hardware helpers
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

  function cyl(p, r, h, s, m, x, y, z, rx, ry, rz) {
    return mesh(p, new THREE.CylinderGeometry(r, r, h, s), m, x, y, z, rx, ry, rz);
  }

  function cone(p, rT, rB, h, s, m, x, y, z, rx, ry, rz) {
    return mesh(p, new THREE.CylinderGeometry(rT, rB, h, s), m, x, y, z, rx, ry, rz);
  }

  function boxes(p, list) {
    for (var i = 0; i < list.length; i++) {
      var a = list[i];
      box(p, a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8], a[9]);
    }
  }

  function cyls(p, list) {
    for (var i = 0; i < list.length; i++) {
      var a = list[i];
      cyl(p, a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8], a[9]);
    }
  }

  function poly(pts) {
    var s = new THREE.Shape();
    s.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
    s.closePath();
    return s;
  }

  function extrude(s, d, bev, bSz, cSeg) {
    var g = new THREE.ExtrudeGeometry(s, {
      depth: d,
      bevelEnabled: !!bev,
      bevelThickness: bev ? (bSz || 0.002) : 0,
      bevelSize: bev ? (bSz || 0.002) : 0,
      bevelSegments: bev ? 1 : 0,
      curveSegments: cSeg || 8
    });
    g.translate(0, 0, -d * 0.5);
    return g;
  }

  function chamfShape(w, h, ch) {
    var hw = w * 0.5, hh = h * 0.5, c = Math.min(ch, hw * 0.42, hh * 0.42);
    return poly([
      [-hw + c, -hh], [hw - c, -hh], [hw, -hh + c], [hw, hh - c],
      [hw - c, hh], [-hw + c, hh], [-hw, hh - c], [-hw, -hh + c]
    ]);
  }

  function cbox(p, w, h, d, ch, m, x, y, z, rx, ry, rz) {
    return mesh(p, extrude(chamfShape(w, h, ch), d, false, 0, 4), m, x, y, z, rx, ry, rz);
  }

  function octY(p, wX, hY, dZ, ch, m, x, y, z) {
    var g = extrude(chamfShape(wX, dZ, ch), hY, false, 0, 4);
    g.rotateX(HPI);
    return mesh(p, g, m, x, y, z);
  }

  function plateHoles(pts, holes, thick, bev, bSz) {
    var s = poly(pts);
    for (var i = 0; i < holes.length; i++) {
      var h = holes[i], hp = new THREE.Path();
      hp.absarc(h[0], h[1], h[2], 0, PI * 2, true);
      s.holes.push(hp);
    }
    return extrude(s, thick, bev, bSz || 0.002, 8);
  }

  function bolt(p, r, len, nut, m, x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    var mb = m || M.br, hh = r * 1.3, hr = r * 1.9, wr = r * 2.25, wh = r * 0.35;
    cyls(g, [
      [r, len, 8, mb, 0, 0, 0],
      [hr, hh, 6, mb, 0, len * 0.5 + hh * 0.5, 0],
      [wr, wh, 8, M.lt, 0, len * 0.5 - wh * 0.5, 0]
    ]);
    if (nut) {
      cyls(g, [
        [wr, wh, 8, M.lt, 0, -len * 0.5 + wh * 0.5, 0],
        [hr, hh, 6, mb, 0, -len * 0.5 - hh * 0.5, 0]
      ]);
    }
    p.add(g);
    return g;
  }

  function hex(p, r, h, m, x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    cyl(g, r * 1.35, h * 0.32, 8, M.lt, 0, h * 0.16, 0);
    cyl(g, r, h, 6, m || M.br, 0, h * 0.72, 0);
    p.add(g);
    return g;
  }

  function hexPts(p, r, h, m, pts, rx, ry, rz) {
    for (var i = 0; i < pts.length; i++) {
      hex(p, r, h, m, pts[i][0], pts[i][1], pts[i][2], rx, ry, rz);
    }
  }

  function stand(p, rO, rB, len, ax, x, y, z) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.set(ax === 'z' ? HPI : 0, 0, ax === 'x' ? HPI : 0);
    cyls(g, [
      [rO, len, 8, M.ins, 0, 0, 0],
      [rO * 1.25, len * 0.12, 8, M.lt, 0, len * 0.44, 0],
      [rO * 1.25, len * 0.12, 8, M.lt, 0, -len * 0.44, 0],
      [rB, len + 0.022, 6, M.br, 0, 0, 0],
      [rB * 1.7, 0.010, 6, M.br, 0, len * 0.5 + 0.011, 0]
    ]);
    p.add(g);
    return g;
  }

  function ribIns(p, rC, rS, h, nS, seg, m, x, y, z, rx, ry, rz) {
    var pts = [new THREE.Vector2(0, 0), new THREE.Vector2(rC * 0.96, 0)];
    var em = h * 0.10, step = (h - em * 2) / nS;
    pts.push(new THREE.Vector2(rC, em * 0.7));
    for (var i = 0; i < nS; i++) {
      var y0 = em + i * step;
      pts.push(
        new THREE.Vector2(rC * 0.96, y0 + step * 0.12),
        new THREE.Vector2(rS, y0 + step * 0.42),
        new THREE.Vector2(rS, y0 + step * 0.58),
        new THREE.Vector2(rC * 0.96, y0 + step * 0.88)
      );
    }
    pts.push(new THREE.Vector2(rC, h - em * 0.7), new THREE.Vector2(rC * 0.96, h), new THREE.Vector2(0, h));
    var g = new THREE.LatheGeometry(pts, seg);
    g.translate(0, -h * 0.5, 0);
    return mesh(p, g, m || M.cer, x, y, z, rx, ry, rz);
  }

  function belleville(p, rO, rI, totalH, n, seg, x, y, z) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    var dh = totalH / n;
    cyl(g, rI, totalH + 0.012, Math.min(seg, 10), M.br, 0, 0, 0);
    for (var i = 0; i < n; i++) {
      var fl = (i % 2 === 0);
      cone(g, fl ? rO * 0.78 : rO, fl ? rO : rO * 0.78, dh * 0.86, seg, fl ? M.dk : M.gm, 0, -totalH * 0.5 + (i + 0.5) * dh, 0);
    }
    p.add(g);
    return g;
  }

  function ppDisc(p, rC, rS, rCu, totalH, nS, seg, gateZ, x, y, z) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    var cerH = totalH * 0.72, cuH = totalH * 0.14, fY = cerH * 0.5 + 0.004;
    ribIns(g, rC, rS, cerH, nS, seg, M.cer, 0, 0, 0);
    for (var s = -1; s < 2; s += 2) {
      cone(g, rC * 0.95, rC * 0.98, 0.012, seg, M.br, 0, s * fY, 0);
      cyl(g, rCu * 1.06, cuH * 0.55, seg, M.cu, 0, s * (cerH * 0.5 + cuH * 0.35), 0);
      cone(g, rCu * 0.92, rCu * 0.98, cuH * 0.52, seg, M.cu, 0, s * (totalH * 0.5 - cuH * 0.26), 0);
      cyl(g, rCu * 0.22, 0.008, 10, M.dk, 0, s * (totalH * 0.5 - 0.002), 0);
      cyl(g, rCu * 0.10, 0.012, 8, M.br, 0, s * (totalH * 0.5 + 0.002), 0);
    }
    for (var k = 0; k < 6; k++) {
      var ang = (k / 6) * PI * 2 + 0.26;
      var lx = Math.cos(ang) * rC * 0.97, lz = Math.sin(ang) * rC * 0.97;
      for (var sy = -1; sy < 2; sy += 2) box(g, 0.018, 0.016, 0.014, M.gm, lx, sy * fY, lz, 0, -ang, 0);
    }
    if (gateZ) {
      var gz = rS + 0.018;
      cone(g, 0.024, 0.028, 0.044, 10, M.gm, 0, 0, gz - 0.014, HPI);
      cyls(g, [
        [0.018, 0.028, 8, M.ins, 0, 0, gz + 0.016, HPI],
        [0.005, 0.026, 6, M.cu, -0.007, 0, gz + 0.032, HPI],
        [0.005, 0.026, 6, M.cu, 0.007, 0, gz + 0.032, HPI]
      ]);
    }
    p.add(g);
    return g;
  }

  function capCan(p, r, h, ax, x, y, z) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    if (ax === 'x') g.rotation.z = -HPI;
    else if (ax === 'z') g.rotation.x = HPI;
    cyl(g, r * 1.06, h * 0.12, 10, M.dm, 0, -h * 0.44, 0);
    cyl(g, r, h * 0.84, 12, M.br, 0, 0.02 * h, 0);
    cone(g, r * 0.96, r, h * 0.12, 12, M.dk, 0, h * 0.46, 0);
    cyl(g, r * 0.80, 0.006, 12, M.br, 0, h * 0.51, 0);
    boxes(g, [
      [r * 1.15, 0.004, 0.004, M.dk, 0, h * 0.52, 0],
      [0.004, 0.004, r * 1.15, M.dk, 0, h * 0.52, 0]
    ]);
    p.add(g);
    return g;
  }

  function hdr(p, n, pitch, ax, x, y, z) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    if (ax === 'x') g.rotation.y = HPI;
    var len = n * pitch + 0.024;
    boxes(g, [
      [len, 0.036, 0.012, M.dm, 0, 0, -0.012],
      [len, 0.008, 0.034, M.dm, 0, 0.016, 0.005],
      [len, 0.008, 0.034, M.dm, 0, -0.016, 0.005],
      [0.009, 0.036, 0.034, M.dm, -len * 0.5 + 0.004, 0, 0.005],
      [0.009, 0.036, 0.034, M.dm, len * 0.5 - 0.004, 0, 0.005],
      [0.022, 0.008, 0.016, M.lt, 0, 0.022, 0.012]
    ]);
    for (var i = 0; i < n; i++) {
      var px = -((n - 1) * pitch) * 0.5 + i * pitch;
      for (var s = -1; s < 2; s += 2) box(g, 0.005, 0.005, 0.028, M.cu, px, s * 0.005, 0.006);
    }
    p.add(g);
    return g;
  }

  function xfmr(p, w, h, d, axX, x, y, z) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    if (axX) g.rotation.y = HPI;
    var cw = w * 0.22;
    boxes(g, [
      [w * 0.92, h * 0.88, 0.012, M.ins, 0, 0, -d * 0.44],
      [w * 0.92, h * 0.88, 0.012, M.ins, 0, 0, d * 0.44],
      [w * 0.86, h * 0.82, 0.010, M.ins, 0, 0, 0],
      [w, h * 0.16, d * 0.88, M.dm, 0, h * 0.44, 0],
      [w, h * 0.16, d * 0.88, M.dm, 0, -h * 0.44, 0],
      [cw, h * 0.92, d * 0.88, M.dm, -w * 0.42, 0, 0],
      [cw, h * 0.92, d * 0.88, M.dm, w * 0.42, 0, 0],
      [w + 0.012, 0.018, 0.022, M.br, 0, h * 0.53, 0],
      [0.010, h * 0.96, 0.022, M.br, -w * 0.51, 0.04 * h, 0],
      [0.010, h * 0.96, 0.022, M.br, w * 0.51, 0.04 * h, 0]
    ]);
    for (var s = -1; s < 2; s += 2) cbox(g, w * 0.78, h * 0.74, d * 0.34, 0.012, M.cc, 0, 0, s * d * 0.22);
    for (var i = -2; i <= 2; i++) cyl(g, 0.004, 0.022, 6, M.cu, i * (w * 0.17), -h * 0.48, -d * 0.50, HPI);
    p.add(g);
    return g;
  }

  function tube(p, pts, rad, tSeg, rSeg, m) {
    var v = [];
    for (var i = 0; i < pts.length; i++) v.push(new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]));
    return mesh(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(v, false, 'catmullrom', 0.35), tSeg, rad, rSeg, false), m);
  }

  function footPair(p, w, h, d, ch, m, xc, dx, y, z, bR, bH, by, bdz) {
    for (var s = -1; s < 2; s += 2) {
      var fx = xc + s * dx;
      cbox(p, w, h, d, ch, m, fx, y, z);
      hexPts(p, bR, bH, M.br, [[fx, by, z + bdz], [fx, by, z - bdz]]);
    }
  }

  // 3. Master layout datums
  var SX = -0.58, SZ = 0.58, TDX = 0.38, TDZ = 0.36;
  var BX = 0.46, BZ = 0.62, TX = 1.08, TZ = 0.62;
  var DCZ = -0.28, DCP = -0.56, DCN = 0.56;

  // 4. DC Film Capacitor (id = 'cap')
  function buildCapGroups() {
    var tW = 2.84, tH = 1.36, tD = 1.20, tY = -0.16, tZ = -0.68, wT = 0.055;
    var gTank = new THREE.Group();

    // Outer tank shell, top welded collar, internal insulating sheet, collector bars, under-chassis ties
    boxes(gTank, [
      [tW, 0.08, tD, M.md, 0, -0.80, tZ],
      [tW, tH - 0.08, wT, M.md, 0, tY + 0.04, -1.28 + wT * 0.5],
      [tW, tH - 0.08, wT, M.md, 0, tY + 0.04, -0.08 - wT * 0.5],
      [wT, tH - 0.08, tD - wT * 2, M.md, -tW * 0.5 + wT * 0.5, tY + 0.04, tZ],
      [wT, tH - 0.08, tD - wT * 2, M.md, tW * 0.5 - wT * 0.5, tY + 0.04, tZ],
      [tW + 0.05, 0.042, 0.08, M.gm, 0, 0.499, -1.265],
      [tW + 0.05, 0.042, 0.08, M.gm, 0, 0.499, -0.095],
      [0.08, 0.042, tD + 0.05, M.gm, -1.405, 0.499, tZ],
      [0.08, 0.042, tD + 0.05, M.gm, 1.405, 0.499, tZ],
      [tW - 0.14, 0.016, tD - 0.14, M.ins, 0, 0.445, tZ],
      [0.12, 0.024, 0.68, M.cu, DCP, 0.442, -0.64],
      [0.12, 0.024, 0.68, M.cu, DCN, 0.442, -0.64],
      [2.86, 0.044, 0.08, M.dk, 0, -0.936, -1.24],
      [2.86, 0.044, 0.07, M.dk, 0, -0.936, -0.12],
      [2.86, 0.042, 0.06, M.md, 0, -0.938, 0.88]
    ]);

    // Front & rear perimeter structural border frames
    for (var fz = -1; fz < 2; fz += 2) {
      var faceZ = tZ + fz * (tD * 0.5 + 0.008);
      boxes(gTank, [
        [tW - 0.08, 0.042, 0.016, M.lt, 0, 0.42, faceZ],
        [tW - 0.08, 0.042, 0.016, M.lt, 0, -0.76, faceZ],
        [0.042, tH - 0.14, 0.016, M.lt, -tW * 0.5 + 0.05, tY - 0.01, faceZ],
        [0.042, tH - 0.14, 0.016, M.lt, tW * 0.5 - 0.05, tY - 0.01, faceZ]
      ]);
    }

    // Vertical stiffening ribs on rear & front tank walls
    for (var ri = -5; ri <= 5; ri++) {
      var rx = ri * 0.23;
      box(gTank, 0.026, tH - 0.24, 0.024, M.gm, rx, tY - 0.01, -1.292);
      if (ri % 2 === 0) box(gTank, 0.022, tH - 0.24, 0.016, M.gm, rx, tY - 0.01, -0.072);
    }

    // Side wall horizontal stiffening ribs
    var ribYs = [-0.54, -0.22, 0.10, 0.34];
    for (var sy = 0; sy < ribYs.length; sy++) {
      box(gTank, 0.024, 0.026, tD - 0.16, M.gm, -1.432, ribYs[sy], tZ);
      box(gTank, 0.014, 0.024, tD - 0.16, M.gm, 1.425, ribYs[sy], tZ);
    }

    // Internal film capacitor winding rolls & copper collector strips
    for (var row = 0; row < 2; row++) {
      var rZ = -0.96 + row * 0.56;
      for (var col = 0; col < 5; col++) {
        var rX = -1.04 + col * 0.52;
        cyls(gTank, [
          [0.225, 1.06, 14, M.ins, rX, -0.14, rZ],
          [0.210, 0.026, 14, M.br, rX, 0.40, rZ],
          [0.048, 0.042, 10, M.dk, rX, 0.41, rZ]
        ]);
      }
      box(gTank, 2.30, 0.016, 0.072, M.cu, 0, 0.422, rZ);
    }

    // Submodule bottom slide-in drawer rails, gussets & front locking ears
    var gZs = [-1.14, -0.68, -0.22];
    for (var sx = -1; sx < 2; sx += 2) {
      var railX = sx * 1.44;
      boxes(gTank, [
        [0.14, 0.028, 2.22, M.dk, railX, -0.946, -0.19],
        [0.026, 0.095, 2.22, M.gm, railX + sx * 0.056, -0.892, -0.19]
      ]);
      for (var gi = 0; gi < gZs.length; gi++) {
        cbox(gTank, 0.08, 0.10, 0.024, 0.012, M.lt, railX - sx * 0.02, -0.85, gZs[gi]);
        hex(gTank, 0.012, 0.014, M.br, railX - sx * 0.02, -0.932, gZs[gi]);
      }
      cbox(gTank, 0.08, 0.085, 0.024, 0.012, M.lt, railX, -0.90, 0.932);
      bolt(gTank, 0.010, 0.036, false, M.br, railX, -0.90, 0.942, HPI);
    }

    // Rear corner hoisting lugs
    var lugGeom = plateHoles([[-0.055, 0], [0.055, 0], [0.042, 0.105], [-0.042, 0.105]], [[0, 0.066, 0.022]], 0.022, false);
    for (var lx = -1; lx < 2; lx += 2) mesh(gTank, lugGeom, M.lt, lx * 1.32, 0.51, -1.22);

    parts.push({ id: 'cap', obj: gTank, ex: [0, -0.18, -1.16] });

    // Bolted top sealing cover plate, relief valve & 2 large DC terminals
    var gTop = new THREE.Group();
    octY(gTop, tW + 0.04, 0.046, tD + 0.04, 0.04, M.gm, 0, 0.556, tZ);
    octY(gTop, tW + 0.01, 0.012, tD + 0.01, 0.04, M.ins, 0, 0.526, tZ);
    boxes(gTop, [
      [2.54, 0.022, 0.036, M.lt, 0, 0.586, -0.98],
      [0.036, 0.022, 1.04, M.lt, 0, 0.586, tZ]
    ]);

    var lidXs = [-1.34, -0.80, -0.26, 0.26, 0.80, 1.34];
    for (var bi = 0; bi < lidXs.length; bi++) {
      hexPts(gTop, 0.013, 0.016, M.br, [[lidXs[bi], 0.580, -1.24], [lidXs[bi], 0.580, -0.12]]);
    }
    var lidZs = [-0.90, -0.46];
    for (var bz = 0; bz < lidZs.length; bz++) {
      hexPts(gTop, 0.013, 0.016, M.br, [[-1.38, 0.580, lidZs[bz]], [1.38, 0.580, lidZs[bz]]]);
    }

    // Overpressure burst-disc relief valve
    var rvZ = -0.98;
    cone(gTop, 0.088, 0.096, 0.024, 12, M.lt, 0, 0.592, rvZ);
    cone(gTop, 0.058, 0.064, 0.048, 12, M.dk, 0, 0.626, rvZ);
    cyl(gTop, 0.072, 0.016, 12, M.br, 0, 0.656, rvZ);
    for (var rvi = 0; rvi < 4; rvi++) {
      var ra = rvi * HPI + 0.785;
      hex(gTop, 0.008, 0.010, M.br, Math.cos(ra) * 0.076, 0.605, rvZ + Math.sin(ra) * 0.076);
    }

    // Two large insulated DC terminals
    var termXs = [DCP, DCN];
    for (var ti = 0; ti < 2; ti++) {
      var tx = termXs[ti];
      octY(gTop, 0.28, 0.024, 0.28, 0.032, M.lt, tx, 0.592, DCZ);
      for (var fx = -1; fx < 2; fx += 2) {
        for (var fz2 = -1; fz2 < 2; fz2 += 2) {
          hex(gTop, 0.011, 0.014, M.br, tx + fx * 0.105, 0.605, DCZ + fz2 * 0.105);
        }
      }
      ribIns(gTop, 0.076, 0.114, 0.180, 3, 16, M.cer, tx, 0.694, DCZ);
      cone(gTop, 0.078, 0.084, 0.022, 14, M.br, tx, 0.794, DCZ);
      cone(gTop, 0.068, 0.072, 0.048, 14, M.cu, tx, 0.826, DCZ);
      octY(gTop, 0.155, 0.020, 0.155, 0.022, M.cu, tx, 0.850, DCZ);
      cyl(gTop, 0.022, 0.032, 10, M.cu, tx, 0.868, DCZ);
    }

    parts.push({ id: 'cap', obj: gTop, ex: [0, 0.46, -1.04] });
  }

  // 5. Press-Pack IGBTs, Press Plates & Tie Rods (id = 'igbt')
  function buildIgbtGroups() {
    var exX = -0.16, exZ = 0.52;

    // Top press plate, Belleville stack & spherical seat
    var gTop = new THREE.Group();
    cyls(gTop, [
      [0.220, 0.040, 16, M.ins, SX, 0.400, SZ],
      [0.226, 0.010, 16, M.gm, SX, 0.425, SZ],
      [0.056, 0.040, 6, M.br, SX, 0.758, SZ],
      [0.088, 0.014, 12, M.lt, SX, 0.742, SZ]
    ]);
    cone(gTop, 0.145, 0.195, 0.042, 14, M.lt, SX, 0.451, SZ);
    cone(gTop, 0.125, 0.145, 0.022, 14, M.br, SX, 0.480, SZ);
    belleville(gTop, 0.128, 0.048, 0.128, 6, 14, SX, 0.554, SZ);
    octY(gTop, 0.90, 0.076, 0.86, 0.075, M.gm, SX, 0.658, SZ);
    cone(gTop, 0.135, 0.155, 0.044, 14, M.md, SX, 0.718, SZ);
    for (var ri = 0; ri < 4; ri++) {
      var ang = ri * HPI + 0.76;
      box(gTop, 0.34, 0.048, 0.036, M.md, SX + Math.cos(ang) * 0.28, 0.718, SZ + Math.sin(ang) * 0.26, 0, -ang, 0);
    }
    for (var sx = -1; sx < 2; sx += 2) {
      for (var sz = -1; sz < 2; sz += 2) {
        var bx = SX + sx * TDX, bz = SZ + sz * TDZ;
        cone(gTop, 0.052, 0.058, 0.092, 10, M.lt, bx, 0.666, bz);
        cyl(gTop, 0.034, 0.016, 10, M.ins, bx, 0.718, bz);
      }
    }
    parts.push({ id: 'igbt', obj: gTop, ex: [exX, 0.92, exZ] });

    // 4 vertical insulated tie rods & lock nuts
    var gRods = new THREE.Group();
    for (var rx = -1; rx < 2; rx += 2) {
      for (var rz = -1; rz < 2; rz += 2) {
        var tx = SX + rx * TDX, tz = SZ + rz * TDZ;
        cyls(gRods, [
          [0.016, 1.71, 8, M.br, tx, -0.015, tz],
          [0.025, 1.24, 10, M.ins, tx, -0.04, tz],
          [0.030, 0.018, 10, M.dk, tx, 0.585, tz],
          [0.030, 0.018, 10, M.dk, tx, -0.665, tz],
          [0.036, 0.012, 10, M.lt, tx, 0.735, tz],
          [0.031, 0.034, 6, M.br, tx, 0.758, tz],
          [0.028, 0.022, 6, M.gm, tx, 0.788, tz],
          [0.036, 0.012, 10, M.lt, tx, -0.808, tz],
          [0.031, 0.034, 6, M.br, tx, -0.832, tz]
        ]);
      }
    }
    parts.push({ id: 'igbt', obj: gRods, ex: [exX, 0.08, exZ] });

    // Upper & lower press-pack IGBTs
    var igSpecs = [[0.08, 0.36], [-0.36, -0.20]];
    for (var ii = 0; ii < 2; ii++) {
      var gIgbt = new THREE.Group();
      ppDisc(gIgbt, 0.242, 0.298, 0.208, 0.240, 4, 16, true, SX, igSpecs[ii][0], SZ);
      parts.push({ id: 'igbt', obj: gIgbt, ex: [exX, igSpecs[ii][1], exZ] });
    }

    // Bottom press plate, insulating pad & pedestal feet
    var gBot = new THREE.Group();
    cyls(gBot, [
      [0.220, 0.040, 16, M.ins, SX, -0.680, SZ],
      [0.226, 0.010, 16, M.gm, SX, -0.705, SZ]
    ]);
    octY(gBot, 0.90, 0.082, 0.86, 0.075, M.gm, SX, -0.752, SZ);
    boxes(gBot, [
      [0.76, 0.028, 0.044, M.md, SX, -0.806, SZ],
      [0.044, 0.028, 0.72, M.md, SX, -0.806, SZ]
    ]);
    for (var bx2 = -1; bx2 < 2; bx2 += 2) {
      for (var bz2 = -1; bz2 < 2; bz2 += 2) {
        cone(gBot, 0.052, 0.058, 0.092, 10, M.lt, SX + bx2 * TDX, -0.754, SZ + bz2 * TDZ);
      }
    }
    footPair(gBot, 0.14, 0.070, 0.42, 0.014, M.dk, SX, 0.22, -0.822, SZ, 0.011, 0.014, -0.788, 0.16);
    parts.push({ id: 'igbt', obj: gBot, ex: [exX, -0.78, exZ] });
  }

  // 6. Water-Cooled Heatsinks & Coolant Manifolds (id = 'heatsink')
  function addFitting(p, x, y, z) {
    cyls(p, [
      [0.032, 0.022, 6, M.br, x - 0.011, y, z, 0, 0, HPI],
      [0.026, 0.018, 10, M.cu, x - 0.030, y, z, 0, 0, HPI],
      [0.014, 0.026, 8, M.gm, x - 0.114, y, z, 0, 0, HPI]
    ]);
    cone(p, 0.022, 0.024, 0.044, 10, M.lt, x - 0.060, y, z, 0, 0, HPI);
    cone(p, 0.018, 0.022, 0.024, 10, M.br, x - 0.092, y, z, 0, 0, HPI);
    mesh(p, new THREE.TorusGeometry(0.023, 0.005, 6, 10), M.dm, x - 0.046, y, z, 0, HPI, 0);
  }

  function buildHeatsinkGroups() {
    var hsSpecs = [[0.29, 0.16, 0.40], [-0.14, 0.18, 0.06], [-0.57, 0.16, -0.28]];
    var wX = 0.64, dZ = 0.56, screwXs = [-0.18, 0, 0.18];

    for (var i = 0; i < hsSpecs.length; i++) {
      var yc = hsSpecs[i][0], hB = hsSpecs[i][1], exY = hsSpecs[i][2];
      var g = new THREE.Group();
      octY(g, wX, hB - 0.016, dZ, 0.11, M.lt, SX, yc, SZ);
      for (var s = -1; s < 2; s += 2) {
        cyl(g, 0.214, 0.010, 16, M.cu, SX, yc + s * (hB * 0.5 - 0.004), SZ);
      }

      var frontZ = SZ + dZ * 0.5 + 0.006;
      cbox(g, 0.42, hB - 0.032, 0.014, 0.016, M.gm, SX, yc, frontZ);
      for (var fi = -1; fi <= 1; fi++) {
        box(g, 0.34, 0.012, 0.012, M.dk, SX, yc + fi * (hB * 0.24), frontZ + 0.010);
      }
      for (var si = 0; si < screwXs.length; si++) {
        hexPts(g, 0.008, 0.010, M.br, [
          [SX + screwXs[si], yc + hB * 0.34, frontZ + 0.006],
          [SX + screwXs[si], yc - hB * 0.34, frontZ + 0.006]
        ], HPI);
      }

      var backZ = SZ - dZ * 0.5;
      cbox(g, 0.24, hB * 0.68, 0.022, 0.012, M.cu, SX, yc, backZ - 0.008);
      hexPts(g, 0.010, 0.014, M.br, [
        [SX - 0.068, yc, backZ - 0.020],
        [SX + 0.068, yc, backZ - 0.020]
      ], -HPI);

      var leftX = SX - wX * 0.5;
      addFitting(g, leftX, yc, SZ + 0.14);
      addFitting(g, leftX, yc, SZ - 0.14);
      cyl(g, 0.018, 0.016, 6, M.br, SX + wX * 0.5 + 0.006, yc, SZ, 0, 0, HPI);

      parts.push({ id: 'heatsink', obj: g, ex: [-1.24, exY, 0.52] });
    }

    // Twin vertical supply/return manifolds, clamps & 6 curved PTFE hoses
    var gMan = new THREE.Group();
    var manX = -1.24, manZs = [SZ - 0.14, SZ + 0.14];
    for (var mi = 0; mi < 2; mi++) {
      var mz = manZs[mi];
      cyls(gMan, [
        [0.036, 1.16, 12, M.lt, manX, -0.14, mz],
        [0.044, 0.028, 12, M.br, manX, 0.454, mz],
        [0.046, 0.064, 12, M.gm, manX, -0.72, mz],
        [0.036, 0.12, 12, M.br, manX, -0.72, mz + 0.09, HPI],
        [0.048, 0.028, 8, M.cu, manX, -0.72, mz + 0.15, HPI],
        [0.028, 0.046, 10, M.lt, manX, -0.72, mz + 0.18, HPI]
      ]);
      hex(gMan, 0.014, 0.018, M.gm, manX, 0.468, mz);

      for (var hi = 0; hi < hsSpecs.length; hi++) {
        var hy = hsSpecs[hi][0], bendZ = mz + (mi === 0 ? -0.055 : 0.055);
        cyls(gMan, [
          [0.046, 0.056, 10, M.gm, manX, hy, mz],
          [0.022, 0.042, 8, M.br, manX + 0.048, hy, mz, 0, 0, HPI],
          [0.022, 0.022, 10, M.br, manX + 0.066, hy, mz, 0, 0, HPI],
          [0.022, 0.022, 10, M.br, -1.034, hy, mz, 0, 0, HPI]
        ]);
        tube(gMan, [
          [manX + 0.060, hy, mz],
          [manX + 0.115, hy + 0.015, bendZ],
          [manX + 0.175, hy + 0.012, bendZ],
          [-1.028, hy, mz]
        ], 0.017, 14, 8, M.ins);
      }
    }

    var clampYs = [-0.36, 0.08], boltZs = [0, -0.20, 0.20];
    for (var ci = 0; ci < clampYs.length; ci++) {
      var cy = clampYs[ci];
      cbox(gMan, 0.11, 0.056, 0.42, 0.012, M.ins, manX, cy, SZ);
      boxes(gMan, [
        [0.016, 0.048, 0.44, M.dk, manX - 0.062, cy, SZ],
        [0.016, 0.048, 0.44, M.dk, manX + 0.062, cy, SZ]
      ]);
      for (var bi = 0; bi < boltZs.length; bi++) {
        bolt(gMan, 0.008, 0.135, true, M.br, manX, cy, SZ + boltZs[bi], 0, 0, HPI);
      }
    }
    parts.push({ id: 'heatsink', obj: gMan, ex: [-1.56, 0.06, 0.52] });
  }

  // 7. Laminated Busbar (id = 'busbar')
  function buildBusbarGroups() {
    function hPlate(p, pts, holes, thick, m, yPos) {
      var g = plateHoles(pts, holes, thick, false);
      g.rotateX(HPI);
      return mesh(p, g, m, 0, yPos, 0);
    }

    var insOut = [
      [-0.88, -0.46], [0.88, -0.46], [0.94, -0.40], [0.94, 0.04],
      [1.20, 0.12], [1.20, 0.72], [1.12, 0.78], [0.16, 0.78],
      [0.08, 0.22], [-0.82, 0.22], [-0.88, 0.16]
    ];
    var cuOut = [
      [-0.84, -0.42], [0.84, -0.42], [0.90, -0.36], [0.90, 0.08],
      [1.15, 0.15], [1.15, 0.68], [1.08, 0.74], [0.20, 0.74],
      [0.12, 0.18], [-0.78, 0.18], [-0.84, 0.12]
    ];

    // Upper horizontal laminated layers + AC output bridge & terminals
    var gUp = new THREE.Group();
    hPlate(gUp, insOut, [[DCP, DCZ, 0.082], [DCN, DCZ, 0.092]], 0.015, M.ins, 0.908);
    hPlate(gUp, [
      [-0.84, -0.42], [0.84, -0.42], [0.84, -0.10],
      [0.12, -0.10], [0.12, 0.16], [-0.84, 0.16]
    ], [[DCP, DCZ, 0.026], [DCN, DCZ, 0.112]], 0.020, M.cu, 0.930);
    hPlate(gUp, [
      [0.18, 0.08], [1.16, 0.08], [1.16, 1.18], [0.80, 1.18],
      [0.76, 0.84], [0.54, 0.84], [0.50, 1.18], [0.18, 1.18]
    ], [[0.34, 1.06, 0.022], [0.34, 0.94, 0.022], [0.98, 1.06, 0.022], [0.98, 0.94, 0.022]], 0.022, M.cu, 0.930);
    hPlate(gUp, [
      [-0.88, -0.46], [0.88, -0.46], [0.94, -0.40], [0.94, 0.04],
      [1.20, 0.10], [1.20, 0.82], [0.14, 0.82], [0.08, 0.22], [-0.88, 0.22]
    ], [[DCP, DCZ, 0.085], [DCN, DCZ, 0.095]], 0.012, M.ins, 0.950);

    var termXs = [DCP, DCN];
    for (var ti = 0; ti < 2; ti++) {
      var tx = termXs[ti];
      cyls(gUp, [
        [0.072, 0.014, 12, M.ins, tx, 0.954, DCZ],
        [0.056, 0.018, 12, M.cu, tx, 0.966, DCZ],
        [0.036, 0.032, 6, M.br, tx, 0.988, DCZ]
      ]);
    }

    var deckBolts = [[-0.74, -0.34], [0, -0.34], [0.74, -0.34], [-0.68, 0.04], [-0.14, 0.04], [0.46, 0.22], [1.02, 0.22]];
    for (var dbi = 0; dbi < deckBolts.length; dbi++) {
      var db = deckBolts[dbi];
      cyl(gUp, 0.022, 0.018, 8, M.ins, db[0], 0.962, db[1]);
      hex(gUp, 0.012, 0.014, M.br, db[0], 0.972, db[1]);
    }

    // Copper dropper tab to bypass top stem
    cbox(gUp, 0.14, 0.17, 0.024, 0.012, M.cu, BX, 0.84, BZ - 0.06);
    octY(gUp, 0.16, 0.024, 0.16, 0.018, M.cu, BX, 0.754, BZ);
    hexPts(gUp, 0.011, 0.014, M.br, [[BX - 0.044, 0.768, BZ + 0.044], [BX + 0.044, 0.768, BZ + 0.044]]);

    // Front AC output terminals & dielectric phase barrier
    cbox(gUp, 0.022, 0.22, 0.42, 0.012, M.ins, 0.66, 0.92, 1.00);
    var outXs = [0.34, 0.98];
    for (var oi = 0; oi < 2; oi++) {
      var ox = outXs[oi];
      octY(gUp, 0.26, 0.030, 0.34, 0.024, M.cu, ox, 0.930, 1.04);
      box(gUp, 0.28, 0.016, 0.18, M.ins, ox, 0.902, 0.84);
      bolt(gUp, 0.016, 0.064, true, M.br, ox, 0.930, 1.08);
      bolt(gUp, 0.016, 0.064, true, M.br, ox, 0.930, 0.96);
      ribIns(gUp, 0.036, 0.056, 0.095, 2, 12, M.cer, ox, 0.858, 0.92);
      cone(gUp, 0.054, 0.058, 0.016, 10, M.lt, ox, 0.806, 0.92);
    }
    parts.push({ id: 'busbar', obj: gUp, ex: [0.10, 1.48, -0.02] });

    // Lower horizontal layers + vertical 7-layer laminated drop-down feeder wall
    var gLow = new THREE.Group();
    hPlate(gLow, insOut, [[DCP, DCZ, 0.088], [DCN, DCZ, 0.080]], 0.012, M.ins, 0.866);
    hPlate(gLow, cuOut, [[DCP, DCZ, 0.112], [DCN, DCZ, 0.026]], 0.020, M.cu, 0.884);

    var vLayers = [
      [-0.022, 0.010, 1.98, 1.48, 0.16, 0.13, M.ins],
      [-0.005, 0.016, 1.90, 1.44, 0.16, 0.13, M.cu],
      [0.014, 0.014, 1.98, 1.48, 0.16, 0.13, M.ins],
      [0.032, 0.016, 1.90, 1.06, 0.16, 0.32, M.cu],
      [0.052, 0.014, 1.98, 1.12, 0.16, 0.32, M.ins],
      [0.070, 0.016, 0.82, 0.64, -0.44, 0.54, M.cu],
      [0.088, 0.012, 0.90, 0.70, -0.44, 0.54, M.ins]
    ];
    for (var li = 0; li < vLayers.length; li++) {
      var L = vLayers[li];
      cbox(gLow, L[2], L[3], L[1], 0.024, L[6], L[4], L[5], L[0]);
    }

    var vBolts = [[-0.68, 0.66], [-0.14, 0.66], [0.46, 0.66], [0.98, 0.66], [-0.14, -0.06], [0.46, -0.42], [0.98, -0.42]];
    for (var vbi = 0; vbi < vBolts.length; vbi++) {
      var vb = vBolts[vbi];
      cyl(gLow, 0.024, 0.132, 8, M.ins, vb[0], vb[1], 0.032, HPI);
      bolt(gLow, 0.010, 0.144, true, M.br, vb[0], vb[1], 0.032, HPI);
    }

    // Horizontal feeder tabs to heatsinks, thyristor & bypass switch
    var hsTabs = [[0.29, 0.070], [-0.14, 0.032], [-0.57, -0.005]];
    for (var hti = 0; hti < 3; hti++) {
      var hy = hsTabs[hti][0], z0 = hsTabs[hti][1], tDep = 0.285 - z0;
      boxes(gLow, [
        [0.22, 0.022, tDep, M.cu, SX, hy, z0 + tDep * 0.5],
        [0.24, 0.010, tDep * 0.72, M.ins, SX, hy - 0.017, z0 + tDep * 0.42],
        [0.22, 0.090, 0.016, M.cu, SX, hy, 0.282]
      ]);
    }
    var thyTabs = [[-0.02, 0.032, 1], [-0.26, -0.005, -1]];
    for (var tti = 0; tti < 2; tti++) {
      var ty = thyTabs[tti][0], tz0 = thyTabs[tti][1], dT = 0.44 - tz0;
      boxes(gLow, [
        [0.14, 0.018, dT, M.cu, TX, ty, tz0 + dT * 0.5],
        [0.16, 0.008, dT * 0.65, M.ins, TX, ty + thyTabs[tti][2] * 0.014, tz0 + dT * 0.4]
      ]);
    }
    boxes(gLow, [
      [0.16, 0.020, 0.39, M.cu, BX, -0.06, 0.19],
      [0.18, 0.010, 0.26, M.ins, BX, -0.076, 0.15]
    ]);
    parts.push({ id: 'busbar', obj: gLow, ex: [0.08, 1.04, -0.10] });
  }

  // 8. Vacuum Bypass Switch (id = 'bypass')
  function buildBypassGroups() {
    // Vacuum interrupter cylinder, metallic end caps, bellows, stems & tie pillars
    var gVac = new THREE.Group();
    ribIns(gVac, 0.165, 0.196, 0.44, 5, 16, M.cer, BX, 0.26, BZ);
    cyls(gVac, [
      [0.204, 0.036, 16, M.lt, BX, 0.26, BZ],
      [0.210, 0.010, 16, M.br, BX, 0.26, BZ],
      [0.026, 0.024, 10, M.cu, BX, 0.736, BZ],
      [0.044, 0.068, 12, M.cu, BX, -0.056, BZ]
    ]);

    var capYs = [0.51, 0.01];
    for (var ci = 0; ci < 2; ci++) {
      var cy = capYs[ci], sgn = ci === 0 ? 1 : -1;
      cyl(gVac, 0.175, 0.044, 16, M.gm, BX, cy, BZ);
      octY(gVac, 0.44, 0.032, 0.44, 0.055, M.br, BX, cy + sgn * 0.034, BZ);
      for (var bi = 0; bi < 6; bi++) {
        var ba = (bi / 6) * PI * 2;
        hex(gVac, 0.010, 0.014, M.br, BX + Math.cos(ba) * 0.145, cy + sgn * 0.052, BZ + Math.sin(ba) * 0.145, sgn > 0 ? 0 : PI);
      }
    }

    cone(gVac, 0.064, 0.072, 0.14, 14, M.cu, BX, 0.628, BZ);
    octY(gVac, 0.15, 0.028, 0.15, 0.018, M.cu, BX, 0.714, BZ);

    var belPts = [new THREE.Vector2(0, 0), new THREE.Vector2(0.052, 0)];
    for (var b = 0; b < 4; b++) {
      var y0 = b * 0.014;
      belPts.push(new THREE.Vector2(0.072, y0 + 0.005), new THREE.Vector2(0.050, y0 + 0.012));
    }
    belPts.push(new THREE.Vector2(0.050, 0.058), new THREE.Vector2(0, 0.058));
    var belGeom = new THREE.LatheGeometry(belPts, 12);
    belGeom.translate(0, -0.029, 0);
    mesh(gVac, belGeom, M.br, BX, -0.028, BZ);

    for (var sh = -1; sh < 2; sh += 2) {
      box(gVac, 0.044, 0.022, 0.18, M.cc, BX + sh * 0.056, -0.056, BZ - 0.12);
    }
    for (var px = -1; px < 2; px += 2) {
      for (var pz = -1; pz < 2; pz += 2) {
        var tx = BX + px * 0.182, tz = BZ + pz * 0.182;
        cyl(gVac, 0.014, 0.56, 8, M.ins, tx, 0.26, tz);
        hex(gVac, 0.014, 0.018, M.br, tx, 0.560, tz);
        hex(gVac, 0.014, 0.018, M.br, tx, -0.040, tz, PI);
      }
    }
    parts.push({ id: 'bypass', obj: gVac, ex: [0.74, 0.36, 0.86] });

    // Operating mechanism box + single vermilion status indicator flag
    var gMech = new THREE.Group();
    var boxY = -0.32, boxW = 0.46, boxH = 0.46, boxD = 0.44, fZ = BZ + boxD * 0.5 + 0.010;
    cbox(gMech, boxW, boxH, boxD, 0.028, M.gm, BX, boxY, BZ);
    octY(gMech, boxW + 0.02, 0.024, boxD + 0.02, 0.036, M.lt, BX, -0.082, BZ);
    for (var ms = -1; ms < 2; ms += 2) {
      for (var mz = -1; mz < 2; mz += 2) {
        box(gMech, 0.018, 0.34, 0.026, M.md, BX + ms * (boxW * 0.5 + 0.008), boxY, BZ + mz * 0.10);
      }
    }

    cbox(gMech, 0.38, 0.36, 0.018, 0.018, M.lt, BX, boxY, fZ);
    for (var csx = -1; csx < 2; csx += 2) {
      for (var csy = -1; csy < 2; csy += 2) {
        hex(gMech, 0.009, 0.012, M.br, BX + csx * 0.155, boxY + csy * 0.145, fZ + 0.010, HPI);
      }
    }

    cone(gMech, 0.028, 0.032, 0.042, 10, M.dk, BX - 0.10, boxY - 0.10, fZ + 0.022, HPI);
    cyls(gMech, [
      [0.020, 0.024, 8, M.br, BX - 0.10, boxY - 0.10, fZ + 0.046, HPI],
      [0.024, 0.026, 10, M.md, BX + 0.10, boxY - 0.10, fZ + 0.018, HPI],
      [0.014, 0.024, 6, M.br, BX + 0.10, boxY - 0.10, fZ + 0.034, HPI]
    ]);

    var indY = boxY + 0.065, indZ = fZ + 0.016;
    boxes(gMech, [
      [0.22, 0.105, 0.012, M.dm, BX, indY, indZ],
      [0.24, 0.016, 0.022, M.br, BX, indY + 0.056, indZ + 0.004],
      [0.24, 0.016, 0.022, M.br, BX, indY - 0.056, indZ + 0.004],
      [0.016, 0.128, 0.022, M.br, BX - 0.114, indY, indZ + 0.004],
      [0.016, 0.128, 0.022, M.br, BX + 0.114, indY, indZ + 0.004]
    ]);
    cyl(gMech, 0.010, 0.024, 8, M.br, BX - 0.068, indY, indZ + 0.008, HPI);

    // Single vermilion accent piece: bypass switch mechanical status indicator flag
    var flagGeom = extrude(poly([
      [-0.068, -0.026], [0.052, -0.026], [0.088, 0], [0.052, 0.026], [-0.068, 0.026]
    ]), 0.016, true, 0.002, 4);
    mesh(gMech, flagGeom, M.red, BX + 0.004, indY, indZ + 0.012);

    cone(gMech, 0.155, 0.145, 0.095, 14, M.dk, BX, -0.595, BZ);
    cyls(gMech, [
      [0.165, 0.016, 14, M.cc, BX, -0.578, BZ],
      [0.165, 0.016, 14, M.cc, BX, -0.614, BZ]
    ]);
    footPair(gMech, 0.068, 0.082, 0.34, 0.012, M.md, BX, 0.20, -0.59, BZ, 0.009, 0.012, -0.548, 0.12);
    parts.push({ id: 'bypass', obj: gMech, ex: [0.74, -0.34, 0.92] });
  }

  // 9. Protective Thyristor (id = 'thyristor')
  function buildThyristorGroups() {
    var exX = 1.32, exZ = 0.56, rodDX = 0.190;

    // Upper press plate, mini Belleville springs & 2 insulated tie rods
    var gUp = new THREE.Group();
    cyls(gUp, [
      [0.122, 0.028, 14, M.ins, TX, 0.040, TZ],
      [0.044, 0.034, 12, M.lt, TX, 0.246, TZ],
      [0.032, 0.034, 6, M.br, TX, 0.280, TZ]
    ]);
    belleville(gUp, 0.088, 0.032, 0.086, 4, 12, TX, 0.100, TZ);
    octY(gUp, 0.44, 0.068, 0.34, 0.036, M.gm, TX, 0.180, TZ);
    box(gUp, 0.38, 0.028, 0.062, M.md, TX, 0.228, TZ);

    for (var rs = -1; rs < 2; rs += 2) {
      var rx = TX + rs * rodDX;
      cyls(gUp, [
        [0.013, 0.78, 8, M.br, rx, -0.09, TZ],
        [0.020, 0.48, 8, M.ins, rx, -0.14, TZ],
        [0.028, 0.014, 8, M.lt, rx, 0.222, TZ],
        [0.024, 0.026, 6, M.br, rx, 0.244, TZ],
        [0.028, 0.014, 8, M.lt, rx, -0.446, TZ],
        [0.024, 0.026, 6, M.br, rx, -0.468, TZ]
      ]);
    }
    parts.push({ id: 'thyristor', obj: gUp, ex: [exX, 0.46, exZ] });

    // Smaller pancake press-pack thyristor disc & copper contact blocks
    var gDisc = new THREE.Group();
    ppDisc(gDisc, 0.128, 0.158, 0.112, 0.160, 3, 14, true, TX, -0.14, TZ);
    var blkYs = [-0.02, -0.26];
    for (var bi = 0; bi < 2; bi++) {
      var by = blkYs[bi];
      octY(gDisc, 0.26, 0.072, 0.26, 0.036, M.cu, TX, by, TZ);
      box(gDisc, 0.14, 0.036, 0.075, M.cu, TX, by, TZ - 0.155);
      hexPts(gDisc, 0.009, 0.012, M.br, [
        [TX - 0.038, by + 0.020, TZ - 0.165],
        [TX + 0.038, by + 0.020, TZ - 0.165]
      ]);
    }
    parts.push({ id: 'thyristor', obj: gDisc, ex: [exX, 0.04, exZ] });

    // Lower press plate, insulating pad & mounting feet
    var gLow = new THREE.Group();
    cyl(gLow, 0.122, 0.028, 14, M.ins, TX, -0.320, TZ);
    octY(gLow, 0.44, 0.072, 0.34, 0.036, M.gm, TX, -0.376, TZ);
    box(gLow, 0.36, 0.032, 0.062, M.md, TX, -0.428, TZ);
    footPair(gLow, 0.12, 0.088, 0.28, 0.014, M.dk, TX, 0.11, -0.490, TZ, 0.010, 0.012, -0.445, 0.10);
    parts.push({ id: 'thyristor', obj: gLow, ex: [exX, -0.44, exZ] });
  }

  // 10. Two Vertical Gate Driver Boards (id = 'driver')
  function buildDriverGroups() {
    var specs = [[0.18, 0.34], [-0.36, -0.28]];
    var bx = SX, bz = 1.05, bw = 0.72, bh = 0.48, bt = 0.022, cfZ = bz + bt * 0.5;

    for (var di = 0; di < 2; di++) {
      var yc = specs[di][0], exY = specs[di][1];
      var g = new THREE.Group();

      cbox(g, bw, bh, bt, 0.018, M.pcb, bx, yc, bz);
      boxes(g, [
        [bw + 0.008, 0.012, bt + 0.004, M.ins, bx, yc + bh * 0.5, bz],
        [bw + 0.008, 0.012, bt + 0.004, M.ins, bx, yc - bh * 0.5, bz],
        [0.56, 0.016, 0.004, M.cu, bx, yc + 0.165, cfZ + 0.002],
        [0.56, 0.016, 0.004, M.cu, bx, yc - 0.165, cfZ + 0.002],
        [0.016, 0.30, 0.004, M.cu, bx - 0.04, yc, cfZ + 0.002],
        [0.128, 0.092, 0.006, M.br, bx + 0.03, yc + 0.055, cfZ + 0.003],
        [0.092, 0.128, 0.006, M.br, bx + 0.03, yc + 0.055, cfZ + 0.003],
        [0.072, 0.044, 0.018, M.dm, bx - 0.01, yc - 0.075, cfZ + 0.009],
        [0.072, 0.044, 0.018, M.dm, bx + 0.085, yc - 0.075, cfZ + 0.009]
      ]);

      for (var sx = -1; sx < 2; sx += 2) {
        box(g, 0.022, bh - 0.04, 0.032, M.lt, bx + sx * (bw * 0.5 + 0.004), yc, bz + 0.004);
        for (var sy = -1; sy < 2; sy += 2) {
          stand(g, 0.014, 0.006, 0.048, 'z', bx + sx * 0.31, yc + sy * 0.19, bz - 0.032);
        }
      }

      xfmr(g, 0.135, 0.135, 0.088, false, bx - 0.21, yc + 0.08, cfZ + 0.046);
      cbox(g, 0.115, 0.115, 0.022, 0.008, M.dm, bx + 0.03, yc + 0.055, cfZ + 0.011);

      for (var fi = 0; fi < 2; fi++) {
        var fx = bx - 0.24 + fi * 0.105;
        cbox(g, 0.072, 0.095, 0.064, 0.008, M.br, fx, yc - 0.105, cfZ + 0.032);
        cone(g, 0.020, 0.022, 0.036, 10, M.dm, fx, yc - 0.105, cfZ + 0.072, HPI);
        cyl(g, 0.011, 0.014, 8, M.br, fx, yc - 0.105, cfZ + 0.092, HPI);
      }

      for (var ri = 0; ri < 4; ri++) {
        var rx = bx + 0.155 + ri * 0.042;
        boxes(g, [
          [0.026, 0.082, 0.028, M.ins, rx, yc + 0.078, cfZ + 0.014],
          [0.030, 0.014, 0.030, M.br, rx, yc + 0.116, cfZ + 0.014],
          [0.030, 0.014, 0.030, M.br, rx, yc + 0.040, cfZ + 0.014]
        ]);
        capCan(g, 0.022, 0.074, 'z', bx + 0.155 + ri * 0.048, yc - 0.020, cfZ + 0.037);
      }

      hdr(g, 6, 0.024, 'z', bx + 0.20, yc - 0.125, cfZ + 0.018);
      cbox(g, 0.11, 0.068, 0.056, 0.008, M.ins, bx, yc, bz - bt * 0.5 - 0.028);
      cyls(g, [
        [0.010, 0.036, 8, M.cu, bx - 0.022, yc, bz - bt * 0.5 - 0.060, HPI],
        [0.010, 0.036, 8, M.cu, bx + 0.022, yc, bz - bt * 0.5 - 0.060, HPI]
      ]);

      parts.push({ id: 'driver', obj: g, ex: [-0.16, exY, 1.28] });
    }
  }

  // 11. Energy-Tapping Power Supply Board (id = 'psu')
  function buildPsuGroup() {
    var g = new THREE.Group();
    var px = 1.50, py = -0.08, pz = -0.40, pH = 1.04, pD = 1.12, pT = 0.024, cfX = px + pT * 0.5;
    var torY = py + 0.18, torZ = pz + 0.38, torX = cfX + 0.068;
    var hsY = py - 0.20, hsZ = pz + 0.36;
    var tbY = py + 0.40, tbZ = pz - 0.34;

    // Inner mounting sub-frame, PCB border strips, copper traces, choke base, heatsink base, rectifier & barrier
    boxes(g, [
      [0.014, pH + 0.03, 0.045, M.lt, px - 0.052, py, pz - pD * 0.5 + 0.04],
      [0.014, pH + 0.03, 0.045, M.lt, px - 0.052, py, pz + pD * 0.5 - 0.04],
      [0.014, 0.045, pD, M.lt, px - 0.052, py + pH * 0.5 - 0.03, pz],
      [0.014, 0.045, pD, M.lt, px - 0.052, py - pH * 0.5 + 0.03, pz],
      [pT + 0.004, 0.014, pD + 0.008, M.ins, px, py + pH * 0.5, pz],
      [pT + 0.004, 0.014, pD + 0.008, M.ins, px, py - pH * 0.5, pz],
      [0.004, 0.022, 0.92, M.cu, cfX + 0.002, py + 0.36, pz],
      [0.004, 0.022, 0.92, M.cu, cfX + 0.002, py - 0.36, pz],
      [0.004, 0.72, 0.022, M.cu, cfX + 0.002, py, pz - 0.04],
      [0.030, 0.145, 0.145, M.ins, cfX + 0.015, torY, torZ],
      [0.022, 0.26, 0.18, M.lt, cfX + 0.011, hsY, hsZ],
      [0.026, 0.056, 0.074, M.dm, cfX + 0.013, py - 0.34, pz + 0.14],
      [0.076, 0.105, 0.012, M.ins, cfX + 0.038, tbY, tbZ]
    ]);

    var stZs = [-0.88, -0.40, 0.08];
    for (var si = 0; si < stZs.length; si++) {
      stand(g, 0.015, 0.006, 0.046, 'x', px - 0.028, py + 0.45, stZs[si]);
      stand(g, 0.015, 0.006, 0.046, 'x', px - 0.028, py - 0.45, stZs[si]);
    }

    cbox(g, pD, pH, pT, 0.024, M.pcb, px, py, pz, 0, HPI, 0);
    xfmr(g, 0.24, 0.25, 0.145, true, cfX + 0.074, py + 0.16, pz - 0.24);
    xfmr(g, 0.17, 0.18, 0.115, true, cfX + 0.060, py - 0.16, pz - 0.24);

    for (var c1 = 0; c1 < 4; c1++) {
      capCan(g, 0.056, 0.145, 'x', cfX + 0.074, py + 0.26 - Math.floor(c1 / 2) * 0.165, pz + 0.06 + (c1 % 2) * 0.145);
    }
    capCan(g, 0.042, 0.115, 'x', cfX + 0.058, py - 0.12, pz + 0.07);
    capCan(g, 0.042, 0.115, 'x', cfX + 0.058, py - 0.12, pz + 0.20);

    // Toroidal common-mode choke
    mesh(g, new THREE.TorusGeometry(0.068, 0.022, 8, 14), M.dm, torX, torY, torZ, 0, HPI, 0);
    for (var wi = 0; wi < 10; wi++) {
      var wa = (wi / 10) * PI * 2;
      cyl(g, 0.011, 0.056, 6, M.cc, torX, torY + Math.sin(wa) * 0.068, torZ + Math.cos(wa) * 0.068, 0, 0, HPI);
    }

    // Finned MOSFET heatsink & 2 TO-247 MOSFETs
    for (var fi = -3; fi <= 3; fi++) {
      box(g, 0.082, 0.25, 0.009, M.lt, cfX + 0.056, hsY, hsZ + fi * 0.025);
    }
    for (var qi = -1; qi < 2; qi += 2) {
      var qy = hsY + qi * 0.065;
      box(g, 0.036, 0.072, 0.018, M.dm, cfX + 0.028, qy, hsZ - 0.098);
      hex(g, 0.006, 0.008, M.br, cfX + 0.028, qy + 0.018, hsZ - 0.110, -HPI);
    }

    // 3 HV ceramic bleeder resistors
    for (var ri = 0; ri < 3; ri++) {
      var rY = py - 0.26 + ri * 0.26;
      cyls(g, [
        [0.024, 0.16, 10, M.cer, cfX + 0.042, rY, pz - 0.45],
        [0.027, 0.024, 10, M.br, cfX + 0.042, rY + 0.074, pz - 0.45],
        [0.027, 0.024, 10, M.br, cfX + 0.042, rY - 0.074, pz - 0.45]
      ]);
      boxes(g, [
        [0.036, 0.012, 0.012, M.cu, cfX + 0.018, rY + 0.076, pz - 0.45],
        [0.036, 0.012, 0.012, M.cu, cfX + 0.018, rY - 0.076, pz - 0.45]
      ]);
    }

    // PWM controller, output headers & HV DC tap terminal block
    cbox(g, 0.022, 0.088, 0.088, 0.006, M.dm, cfX + 0.011, py - 0.34, pz - 0.02);
    hdr(g, 5, 0.026, 'x', cfX + 0.018, py + 0.38, pz + 0.42);
    hdr(g, 4, 0.026, 'x', cfX + 0.018, py - 0.38, pz + 0.42);
    cbox(g, 0.068, 0.095, 0.18, 0.008, M.ins, cfX + 0.034, tbY, tbZ);
    for (var ts = -1; ts < 2; ts += 2) {
      box(g, 0.024, 0.048, 0.056, M.cu, cfX + 0.048, tbY, tbZ + ts * 0.046);
      hex(g, 0.010, 0.014, M.br, cfX + 0.066, tbY, tbZ + ts * 0.046, 0, 0, -HPI);
    }

    parts.push({ id: 'psu', obj: g, ex: [1.38, 0.06, -0.40] });
  }

  // 12. Assemble all 8 subsystems
  buildCapGroups();
  buildIgbtGroups();
  buildHeatsinkGroups();
  buildBusbarGroups();
  buildBypassGroups();
  buildThyristorGroups();
  buildDriverGroups();
  buildPsuGroup();

  return parts;
};
