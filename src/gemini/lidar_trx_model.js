window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.lidar_trx = function (THREE) {
  'use strict';

  var parts = [], PI = Math.PI, TX = -0.90, RX = 0.62, BAF = -0.22;

  function sm(c, m, r, e) {
    var o = { color: c, metalness: m, roughness: r };
    if (e) for (var k in e) if (Object.prototype.hasOwnProperty.call(e, k)) o[k] = e[k];
    return new THREE.MeshStandardMaterial(o);
  }

  var M = {
    aluBody: sm(0xbec6cf, 0.84, 0.30),
    aluBright: sm(0xd7dee5, 0.90, 0.20),
    aluDark: sm(0x3b424c, 0.78, 0.34),
    aluBlack: sm(0x22262d, 0.68, 0.38),
    optBlack: sm(0x14161a, 0.12, 0.94),
    steel: sm(0xcbd2da, 0.92, 0.22),
    steelDark: sm(0x2c3037, 0.80, 0.36),
    brass: sm(0xcba34d, 0.88, 0.26),
    copper: sm(0xc97546, 0.90, 0.24),
    gold: sm(0xe4ba4f, 0.92, 0.20),
    ceramic: sm(0xe5dfd2, 0.06, 0.42),
    ceramicDark: sm(0x2c2f36, 0.16, 0.48),
    pcbTx: sm(0x154a3b, 0.12, 0.52),
    pcbRx: sm(0x143852, 0.12, 0.52),
    bgaSub: sm(0x1f5339, 0.14, 0.46),
    epoxy: sm(0x1d2025, 0.10, 0.62),
    ganPkg: sm(0x2a2f39, 0.34, 0.38),
    silicon: sm(0x1c3152, 0.82, 0.14),
    spadCell: sm(0x294b78, 0.86, 0.12, { emissive: 0x0b1f3a, emissiveIntensity: 0.28 }),
    gaasDie: sm(0x2c2337, 0.78, 0.18),
    laserGlow: sm(0xff284b, 0.15, 0.12, { emissive: 0xff1638, emissiveIntensity: 1.45 }),
    capTan: sm(0xb6874e, 0.10, 0.42),
    capBlue: sm(0x295478, 0.18, 0.44),
    capTerm: sm(0xc9d0d8, 0.86, 0.25),
    ferrite: sm(0x34383f, 0.22, 0.72),
    rubber: sm(0x1a1c20, 0.04, 0.90),
    accentRing: sm(0xb87634, 0.80, 0.28),
    glassRim: sm(0x96b0be, 0.16, 0.56, { transparent: true, opacity: 0.72 }),
    glassTx: sm(0x98d8ff, 0.18, 0.06, { emissive: 0x0c2b42, emissiveIntensity: 0.18, transparent: true, opacity: 0.42, depthWrite: false }),
    glassRx: sm(0x82e0d8, 0.20, 0.06, { emissive: 0x0a3030, emissiveIntensity: 0.18, transparent: true, opacity: 0.40, depthWrite: false }),
    glassFlint: sm(0x9cb8ff, 0.22, 0.07, { emissive: 0x101c42, emissiveIntensity: 0.16, transparent: true, opacity: 0.44, depthWrite: false }),
    glassCover: sm(0xc8f0ff, 0.16, 0.05, { emissive: 0x0c2430, emissiveIntensity: 0.12, transparent: true, opacity: 0.30, depthWrite: false }),
    filterGlass: sm(0x1ce0c0, 0.56, 0.07, { emissive: 0x0c5b52, emissiveIntensity: 0.36, transparent: true, opacity: 0.64, depthWrite: false }),
    filterCoat: sm(0x7656ff, 0.68, 0.08, { emissive: 0x221060, emissiveIntensity: 0.30, transparent: true, opacity: 0.32, depthWrite: false })
  };

  class BondArc extends THREE.Curve {
    constructor(p0, p1, ay, lz) {
      super();
      this.p0 = p0; this.p1 = p1; this.ay = ay || 0; this.lz = lz || 0.036;
    }
    getPoint(t, target) {
      var o = target || new THREE.Vector3(), s = Math.sin(PI * t);
      return o.set(
        this.p0.x + (this.p1.x - this.p0.x) * t,
        this.p0.y + (this.p1.y - this.p0.y) * t + this.ay * s,
        this.p0.z + (this.p1.z - this.p0.z) * t + this.lz * s
      );
    }
  }

  function am(p, g, m, x, y, z, rx, ry, rz) {
    var ms = new THREE.Mesh(g, m);
    if (x || y || z) ms.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) ms.rotation.set(rx || 0, ry || 0, rz || 0);
    p.add(ms);
    return ms;
  }

  function bx(p, w, h, d, m, x, y, z, rx, ry, rz) {
    return am(p, new THREE.BoxGeometry(w, h, d), m, x, y, z, rx, ry, rz);
  }

  function cy(p, rt, rb, l, s, m, x, y, z, rx, ry, rz) {
    return am(p, new THREE.CylinderGeometry(rt, rb, l, s || 12), m, x, y, z, rx, ry, rz);
  }

  function cz(p, rt, rb, l, s, m, x, y, z) {
    return cy(p, rt, rb, l, s, m, x, y, z, PI / 2, 0, 0);
  }

  function cShape(w, h, c) {
    var hw = w / 2, hh = h / 2, k = Math.min(c || 0, hw * 0.45, hh * 0.45), s = new THREE.Shape();
    s.moveTo(-hw + k, -hh); s.lineTo(hw - k, -hh); s.lineTo(hw, -hh + k); s.lineTo(hw, hh - k);
    s.lineTo(hw - k, hh); s.lineTo(-hw + k, hh); s.lineTo(-hw, hh - k); s.lineTo(-hw, -hh + k);
    s.closePath();
    return s;
  }

  function sqHole(sh, h) {
    var p = new THREE.Path();
    p.moveTo(-h, -h); p.lineTo(-h, h); p.lineTo(h, h); p.lineTo(h, -h); p.closePath();
    sh.holes.push(p);
  }

  function extC(sh, td, bs, bt, seg, bSeg) {
    var t = bt || 0, d = Math.max(0.002, td - 2 * t);
    var g = new THREE.ExtrudeGeometry(sh, {
      depth: d, bevelEnabled: t > 0 && (bs || 0) > 0,
      bevelThickness: t, bevelSize: bs || 0, bevelSegments: bSeg || 2, curveSegments: seg || 8
    });
    g.translate(0, 0, -d / 2);
    return g;
  }

  function cb(p, w, h, d, c, bvl, m, x, y, z, rx, ry, rz) {
    var b = bvl || 0;
    return am(p, extC(cShape(Math.max(0.004, w - 2 * b), Math.max(0.004, h - 2 * b), c || 0), d, b, b, 6, 1), m, x, y, z, rx, ry, rz);
  }

  function lz(p, pairs, seg, m, x, y, z) {
    var pts = [];
    for (var i = 0; i < pairs.length; i++) pts.push(new THREE.Vector2(pairs[i][0], pairs[i][1]));
    return am(p, new THREE.LatheGeometry(pts, seg || 16), m, x, y, z, PI / 2, 0, 0);
  }

  function lens(p, R, te, sr, sf, m, x, y, zc, seg) {
    var n = 5, pts = [], hE = te / 2, i, u, r;
    for (i = 0; i <= n; i++) { u = i / n; r = Math.max(0.001, R * u); pts.push([r, zc - hE - sr * (1 - u * u)]); }
    pts.push([R, zc + hE]);
    for (i = n - 1; i >= 0; i--) { u = i / n; r = Math.max(0.001, R * u); pts.push([r, zc + hE + sf * (1 - u * u)]); }
    lz(p, pts, seg || 16, m, x, y, 0);
    lz(p, [
      [R - 0.006, zc - hE], [R + 0.002, zc - hE + 0.004],
      [R + 0.002, zc + hE - 0.004], [R - 0.006, zc + hE], [R - 0.006, zc - hE]
    ], seg || 16, M.glassRim, x, y, 0);
  }

  function mb(p, specs, m) {
    var n = specs.length;
    if (!n) return null;
    var pos = new Float32Array(n * 72), nrm = new Float32Array(n * 72), idx = new Uint32Array(n * 36);
    var vp = 0, ip = 0, vb = 0;
    for (var i = 0; i < n; i++) {
      var s = specs[i];
      var x0 = s[0] - s[3] / 2, x1 = s[0] + s[3] / 2;
      var y0 = s[1] - s[4] / 2, y1 = s[1] + s[4] / 2;
      var z0 = s[2] - s[5] / 2, z1 = s[2] + s[5] / 2;
      var faces = [
        [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0]],
        [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]],
        [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0]],
        [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]],
        [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]],
        [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1]]
      ];
      for (var f = 0; f < 6; f++) {
        var fd = faces[f], fn = fd[4];
        for (var v = 0; v < 4; v++) {
          pos[vp] = fd[v][0]; pos[vp + 1] = fd[v][1]; pos[vp + 2] = fd[v][2];
          nrm[vp] = fn[0]; nrm[vp + 1] = fn[1]; nrm[vp + 2] = fn[2];
          vp += 3;
        }
        idx[ip] = vb; idx[ip + 1] = vb + 1; idx[ip + 2] = vb + 2;
        idx[ip + 3] = vb; idx[ip + 4] = vb + 2; idx[ip + 5] = vb + 3;
        ip += 6; vb += 4;
      }
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    return am(p, g, m);
  }

  function bolt(p, rH, hH, rS, lS, m, x, y, z, dir) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    if (dir === '+z') g.rotation.x = PI / 2;
    else if (dir === '-z') g.rotation.x = -PI / 2;
    else if (dir === '-y') g.rotation.x = PI;
    else if (dir === '+x') g.rotation.z = -PI / 2;
    else if (dir === '-x') g.rotation.z = PI / 2;
    cy(g, rH * 1.18, rH * 1.18, 0.008, 12, M.steelDark, 0, 0.004, 0);
    cy(g, rH * 0.92, rH, hH * 0.25, 12, m, 0, 0.008 + hH * 0.875, 0);
    cy(g, rH, rH, hH * 0.75, 12, m, 0, 0.008 + hH * 0.375, 0);
    cy(g, rH * 0.52, rH * 0.52, hH * 0.35, 6, M.optBlack, 0, 0.008 + hH * 0.86, 0);
    if (lS > 0) cy(g, rS, rS, lS, 10, M.steelDark, 0, -lS / 2, 0);
    p.add(g);
    return g;
  }

  function cap(p, l, w, h, m, x, y, z, rz) {
    var g = new THREE.Group(), tw = l * 0.22;
    g.position.set(x, y, z);
    if (rz) g.rotation.z = rz;
    bx(g, l - 2 * tw + 0.004, w * 0.94, h * 0.94, m, 0, 0, 0);
    bx(g, tw, w, h, M.capTerm, -(l - tw) / 2, 0, 0);
    bx(g, tw, w, h, M.capTerm, (l - tw) / 2, 0, 0);
    p.add(g);
    return g;
  }

  function knurl(p, rad, z0, z1, cnt, tw, th, m, cx, cy0) {
    var g = new THREE.BoxGeometry(tw, th, z1 - z0), zc = (z0 + z1) / 2;
    for (var i = 0; i < cnt; i++) {
      var a = (i / cnt) * PI * 2;
      am(p, g, m, cx + Math.cos(a) * rad, cy0 + Math.sin(a) * rad, zc, 0, 0, a + PI / 2);
    }
  }

  function retRing(p, rI, rO, z0, z1, slots, cx, cy0) {
    lz(p, [
      [rI, z0], [rO - 0.008, z0], [rO, z0 + 0.008], [rO, z1 - 0.010],
      [rO - 0.010, z1], [rI + 0.012, z1], [rI, z1 - 0.012], [rI, z0]
    ], 16, M.aluBlack, cx, cy0, 0);
    var rM = (rI + rO) / 2, sg = new THREE.BoxGeometry((rO - rI) * 0.52, 0.022, 0.024);
    for (var i = 0; i < slots; i++) {
      var a = (i / slots) * PI * 2;
      am(p, sg, M.optBlack, cx + Math.cos(a) * rM, cy0 + Math.sin(a) * rM, z1 - 0.008, 0, 0, a);
    }
    lz(p, [
      [rI + 0.006, z1 - 0.006], [rI + 0.018, z1 + 0.002], [rI + 0.014, z1 - 0.010], [rI + 0.006, z1 - 0.006]
    ], 16, M.aluBright, cx, cy0, 0);
  }

  function wb(p, x0, y0, z0, x1, y1, z1, ay, lzV, r) {
    var c = new BondArc(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1), ay, lzV);
    return am(p, new THREE.TubeGeometry(c, 8, r || 0.0038, 6, false), M.gold);
  }

  function grooves(p, rI, rO, z0, dz, n, cx, w) {
    for (var i = 0; i < n; i++) {
      var gz = z0 + i * dz;
      lz(p, [[rI, gz], [rO, gz + w / 2], [rI, gz + w], [rI, gz]], 16, M.optBlack, cx, 0, 0);
    }
  }

  function flangeBolts(p, cx, rad, z, rH, hH, rS, lS) {
    for (var i = 0; i < 4; i++) {
      var a = PI * (0.25 + i * 0.5);
      bolt(p, rH, hH, rS, lS, M.steel, cx + Math.cos(a) * rad, Math.sin(a) * rad, z, '+z');
    }
  }

  function pcbBase(g, w, h, cx, zMid, mat, mHoles, vxL, vxR, uStep, uN) {
    var bs = 0.006, brd = cShape(w - 2 * bs, h - 2 * bs, 0.04), i;
    for (i = 0; i < mHoles.length; i++) {
      var hp = new THREE.Path();
      hp.absarc(mHoles[i][0], mHoles[i][1], 0.032 + bs, 0, PI * 2, true);
      brd.holes.push(hp);
    }
    am(g, extC(brd, 0.08, bs, bs, 10, 1), mat, cx, 0, zMid);
    for (i = 0; i < mHoles.length; i++) {
      var mx = cx + mHoles[i][0], my = mHoles[i][1];
      cz(g, 0.056, 0.056, 0.086, 12, M.gold, mx, my, zMid);
      bolt(g, 0.036, 0.032, 0.018, 0.08, M.steel, mx, my, zMid - 0.042, '-z');
    }
    var fg = [];
    for (i = -5; i <= 5; i++) {
      fg.push([vxL, i * 0.105, -0.978, 0.018, 0.018, 0.008], [vxR, i * 0.105, -0.978, 0.018, 0.018, 0.008]);
    }
    for (i = -uN; i <= uN; i++) {
      fg.push([cx + i * uStep, 0.645, -0.978, 0.018, 0.018, 0.008], [cx + i * uStep, -0.645, -0.978, 0.018, 0.018, 0.008]);
    }
    return fg;
  }

  // 1. BRACKET (Main CNC Optical Chassis)
  function buildBracketMain() {
    var g = new THREE.Group(), bs = 0.014, s = new THREE.Shape();
    var hw = 1.58 - bs, hh = 0.88 - bs, ch = 0.12, nL = -0.28 - bs, nR = -0.16 + bs, nB = -0.72 - bs;
    s.moveTo(-hw + ch, -hh); s.lineTo(hw - ch, -hh); s.lineTo(hw, -hh + ch); s.lineTo(hw, hh - ch);
    s.lineTo(hw - ch, hh); s.lineTo(nR, hh); s.lineTo(nR, nB); s.lineTo(nL, nB); s.lineTo(nL, hh);
    s.lineTo(-hw + ch, hh); s.lineTo(-hw, hh - ch); s.lineTo(-hw, -hh + ch); s.closePath();
    var h1 = new THREE.Path(); h1.absarc(TX, 0, 0.46 + bs, 0, PI * 2, true); s.holes.push(h1);
    var h2 = new THREE.Path(); h2.absarc(RX, 0, 0.68 + bs, 0, PI * 2, true); s.holes.push(h2);
    am(g, extC(s, 0.44, bs, bs, 16, 2), M.aluBody, 0, 0, 0.32);

    var collars = [[TX, 0.46, 0.52, 0.505, 0.044, 0.020], [RX, 0.68, 0.73, 0.715, 0.046, 0.022]], i, j;
    for (i = 0; i < 2; i++) {
      var cl = collars[i], r0 = cl[1], r1 = cl[2];
      lz(g, [[r0, 0.535], [r1, 0.535], [r1, 0.585], [r1 - 0.01, 0.595], [r0 + 0.005, 0.595], [r0, 0.588], [r0, 0.535]], 16, M.aluDark, cl[0], 0, 0);
      for (j = 0; j < 4; j++) {
        var a = PI * (0.25 + j * 0.5), cx = cl[0] + Math.cos(a) * cl[3], cy0 = Math.sin(a) * cl[3];
        cz(g, cl[4], cl[4] + 0.004, 0.055, 12, M.aluBright, cx, cy0, 0.562);
        cz(g, cl[5], cl[5], 0.060, 10, M.brass, cx, cy0, 0.562);
      }
    }

    var corners = [[-1.40, 0.70], [-1.40, -0.70], [1.42, 0.72], [1.42, -0.72]];
    for (i = 0; i < 4; i++) {
      cb(g, 0.16, 0.16, 0.024, 0.025, 0.004, M.aluDark, corners[i][0], corners[i][1], 0.542);
      cz(g, 0.024, 0.024, 0.036, 10, M.steel, corners[i][0], corners[i][1], 0.548);
    }

    cb(g, 3.16, 0.16, 1.32, 0.06, 0.012, M.aluBody, 0, -0.80, -0.56);
    var uRibs = [];
    for (var ux = -1.30; ux <= 1.31; ux += 0.52) uRibs.push([ux, -0.915, -0.34, 0.06, 0.07, 1.56]);
    for (var uz = -1.12; uz <= 0.45; uz += 0.52) uRibs.push([0, -0.915, uz, 2.94, 0.07, 0.06]);
    mb(g, uRibs, M.aluDark);

    var pads = [[-1.32, -1.04], [1.32, -1.04], [-1.32, 0.34], [1.32, 0.34]];
    for (i = 0; i < 4; i++) {
      cy(g, 0.11, 0.12, 0.04, 14, M.aluBright, pads[i][0], -0.94, pads[i][1]);
      cy(g, 0.04, 0.04, 0.044, 10, M.steelDark, pads[i][0], -0.94, pads[i][1]);
    }

    var earZ = [-0.94, 0.30];
    for (var sd = -1; sd <= 1; sd += 2) {
      for (i = 0; i < 2; i++) {
        var ez = earZ[i];
        cb(g, 0.24, 0.14, 0.30, 0.045, 0.01, M.aluBody, sd * 1.66, -0.81, ez);
        cy(g, 0.078, 0.082, 0.146, 14, M.aluDark, sd * 1.69, -0.81, ez);
        cy(g, 0.046, 0.046, 0.152, 12, M.steel, sd * 1.69, -0.81, ez);
        bolt(g, 0.052, 0.044, 0, 0, M.steel, sd * 1.69, -0.736, ez, '+y');
      }
      cb(g, 0.14, 1.44, 1.32, 0.02, 0.008, M.aluBody, sd * 1.51, 0, -0.56);
      bx(g, 0.016, 1.10, 0.72, M.optBlack, sd * 1.435, 0, -0.34);
    }

    var fins = [
      [-1.615, 0, 0.04, 0.07, 1.24, 0.045], [-1.615, 0, -1.14, 0.07, 1.24, 0.045],
      [1.615, 0, 0.04, 0.07, 1.24, 0.045], [1.615, 0, -1.14, 0.07, 1.24, 0.045]
    ];
    for (i = 0; i < 7; i++) {
      var fy = -0.54 + i * 0.18;
      fins.push([-1.63, fy, -0.54, 0.10, 0.042, 1.18], [1.63, fy, -0.54, 0.10, 0.042, 1.18]);
    }
    mb(g, fins, M.aluDark);

    var topZ = [-1.06, -0.56, -0.06];
    for (i = 0; i < 3; i++) {
      cy(g, 0.036, 0.036, 0.016, 10, M.brass, -1.51, 0.722, topZ[i]);
      cy(g, 0.036, 0.036, 0.016, 10, M.brass, 1.51, 0.722, topZ[i]);
    }
    cy(g, 0.022, 0.022, 0.020, 10, M.steel, -1.51, 0.722, -0.82);
    cy(g, 0.022, 0.022, 0.020, 10, M.steel, 1.51, 0.722, -0.30);

    mb(g, [
      [-0.298, -0.688, -0.55, 0.032, 0.064, 1.26], [-0.142, -0.688, -0.55, 0.032, 0.064, 1.26],
      [0.64, -0.685, -0.505, 1.22, 0.066, 0.036], [0.64, -0.685, -0.355, 1.22, 0.066, 0.036],
      [1.38, 0.0, -0.505, 0.11, 0.72, 0.036], [1.38, 0.0, -0.355, 0.11, 0.72, 0.036]
    ], M.aluDark);
    bx(g, 1.06, 0.014, 1.12, M.optBlack, TX, -0.715, -0.55);
    bx(g, 1.44, 0.014, 1.12, M.optBlack, RX, -0.715, -0.55);

    var wBoss = [[-1.39, 0.59, 0.11], [-1.39, -0.59, 0.11], [1.38, 0.59, 0.12], [1.38, -0.59, 0.12]];
    for (i = 0; i < 4; i++) {
      var b = wBoss[i];
      bx(g, b[2], 0.11, 0.11, M.aluDark, b[0], b[1], -0.92);
      cz(g, 0.026, 0.026, 0.024, 10, M.brass, b[0] + (b[0] < 0 ? 0.02 : -0.02), b[1], -0.968);
    }
    var fPeds = [-1.26, -0.46, 0.04, 1.24];
    for (i = 0; i < 4; i++) {
      bx(g, 0.11, 0.14, 0.11, M.aluDark, fPeds[i], -0.65, -0.92);
      cz(g, 0.026, 0.026, 0.024, 10, M.brass, fPeds[i], -0.60, -0.968);
    }

    mb(g, [
      [-1.40, 0.64, -1.17, 0.08, 0.12, 0.09], [-1.40, -0.64, -1.17, 0.08, 0.12, 0.09],
      [1.40, 0.64, -1.17, 0.08, 0.12, 0.09], [1.40, -0.64, -1.17, 0.08, 0.12, 0.09]
    ], M.aluBright);
    cy(g, 0.075, 0.085, 0.05, 12, M.brass, 1.66, 0, -0.96, 0, 0, PI / 2);
    cy(g, 0.045, 0.045, 0.06, 10, M.optBlack, 1.665, 0, -0.96, 0, 0, PI / 2);
    return g;
  }

  // 2. BRACKET #2 (Removable Top CNC Bridge Clamp)
  function buildBracketTop() {
    var g = new THREE.Group(), i;
    cb(g, 3.16, 0.13, 1.31, 0.06, 0.012, M.aluBody, 0, 0.815, -0.565);
    mb(g, [
      [-0.30, 0.742, -0.565, 0.036, 0.026, 1.24], [-0.14, 0.742, -0.565, 0.036, 0.026, 1.24],
      [-0.90, 0.742, -1.18, 1.12, 0.024, 0.04], [0.62, 0.742, -1.18, 1.48, 0.024, 0.04],
      [-0.90, 0.742, 0.05, 1.12, 0.024, 0.04], [0.62, 0.742, 0.05, 1.48, 0.024, 0.04]
    ], M.aluDark);
    bx(g, 1.04, 0.016, 0.96, M.aluDark, TX, 0.878, -0.565);
    bx(g, 1.40, 0.016, 0.96, M.aluDark, RX, 0.878, -0.565);

    var ribs = [
      [BAF, 0.912, -0.565, 0.14, 0.066, 1.20],
      [0, 0.905, 0.01, 2.84, 0.052, 0.07], [0, 0.905, -1.14, 2.84, 0.052, 0.07]
    ];
    for (i = -1; i <= 1; i++) ribs.push([TX + i * 0.28, 0.916, -0.565, 0.042, 0.066, 0.92]);
    for (i = 0; i < 4; i++) ribs.push([RX - 0.45 + i * 0.30, 0.916, -0.565, 0.042, 0.066, 0.92]);
    mb(g, ribs, M.aluBright);

    var tur = [[TX, -0.34], [RX, -0.43]];
    for (i = 0; i < 2; i++) {
      cy(g, 0.075, 0.088, 0.055, 14, M.aluDark, tur[i][0], 0.905, tur[i][1]);
      cy(g, 0.044, 0.044, 0.072, 12, M.brass, tur[i][0], 0.915, tur[i][1]);
      bx(g, 0.062, 0.014, 0.014, M.optBlack, tur[i][0], 0.950, tur[i][1]);
    }
    var bz = [-1.06, -0.56, -0.06];
    for (i = 0; i < 3; i++) {
      bolt(g, 0.046, 0.044, 0.022, 0.05, M.steel, -1.51, 0.880, bz[i], '+y');
      bolt(g, 0.046, 0.044, 0.022, 0.05, M.steel, 1.51, 0.880, bz[i], '+y');
    }
    return g;
  }

  // 3. BAFFLE (Optical Isolation Septum & Knife-Edge Stray-Light Trap)
  function buildBaffle() {
    var g = new THREE.Group(), sh = new THREE.Shape(), i;
    sh.moveTo(-1.14, -0.68); sh.lineTo(0.62, -0.68); sh.lineTo(1.22, -0.56); sh.lineTo(1.30, -0.46);
    sh.lineTo(1.30, 0.46); sh.lineTo(1.22, 0.56); sh.lineTo(0.62, 0.68); sh.lineTo(-1.14, 0.68);
    sh.closePath();
    am(g, extC(sh, 0.044, 0.004, 0.004, 6, 1), M.optBlack, BAF, 0, 0, 0, -PI / 2, 0);
    bx(g, 0.058, 1.38, 0.032, M.aluDark, BAF, 0, 0.075);
    bx(g, 0.058, 1.38, 0.032, M.aluDark, BAF, 0, 0.565);

    var vgI = new THREE.BoxGeometry(0.026, 1.24, 0.018);
    for (i = 0; i < 9; i++) {
      var vz = -0.92 + i * 0.11;
      am(g, vgI, M.optBlack, BAF - 0.028, 0, vz, 0, 0.34, 0);
      am(g, vgI, M.optBlack, BAF + 0.028, 0, vz, 0, -0.34, 0);
    }
    var vgF = new THREE.BoxGeometry(0.028, 1.02, 0.016);
    for (i = 0; i < 6; i++) {
      var fz = 0.66 + i * 0.105, hs = 1.0 - i * 0.04;
      am(g, vgF, M.optBlack, BAF - 0.028, 0, fz, 0, -0.38, 0).scale.y = hs;
      am(g, vgF, M.optBlack, BAF + 0.028, 0, fz, 0, 0.38, 0).scale.y = hs;
    }

    var hr = [[BAF, 0, 1.305, 0.018, 0.92, 0.022]];
    for (i = -2; i <= 2; i++) {
      hr.push([BAF - 0.024, i * 0.24, -0.45, 0.016, 0.016, 0.96], [BAF + 0.024, i * 0.24, -0.45, 0.016, 0.016, 0.96]);
    }
    mb(g, hr, M.aluBlack);

    bx(g, 0.064, 0.028, 1.22, M.rubber, BAF, 0.695, -0.54);
    bx(g, 0.064, 0.028, 1.22, M.rubber, BAF, -0.695, -0.54);
    bx(g, 0.056, 0.024, 0.66, M.aluDark, BAF, 0.62, 0.90, 0.18, 0, 0);
    bx(g, 0.056, 0.024, 0.66, M.aluDark, BAF, -0.62, 0.90, -0.18, 0, 0);

    var emi = [];
    for (i = 0; i < 11; i++) {
      var ey = -0.55 + i * 0.11;
      emi.push(
        [BAF, ey, -1.148, 0.048, 0.048, 0.022],
        [BAF - 0.028, ey, -1.140, 0.012, 0.036, 0.036],
        [BAF + 0.028, ey, -1.140, 0.012, 0.036, 0.036]
      );
    }
    mb(g, emi, M.copper);
    cz(g, 0.018, 0.018, 0.075, 10, M.steel, BAF, 0.58, -1.04);
    cz(g, 0.018, 0.018, 0.075, 10, M.steel, BAF, -0.58, -1.04);
    return g;
  }

  // 4. TXLENS (4 Separable Sub-Parts)
  function buildTxRear() {
    var g = new THREE.Group();
    lz(g, [
      [0.352, -0.28], [0.422, -0.28], [0.432, -0.268], [0.432, 0.095], [0.452, 0.105], [0.452, 0.24],
      [0.436, 0.25], [0.436, 0.29], [0.452, 0.30], [0.452, 0.595], [0.515, 0.602], [0.522, 0.612],
      [0.522, 0.662], [0.512, 0.672], [0.422, 0.672], [0.422, 0.685], [0.352, 0.685],
      [0.352, 0.04], [0.332, 0.03], [0.332, -0.02], [0.352, -0.03], [0.352, -0.28]
    ], 16, M.aluBlack, TX, 0, 0);
    am(g, new THREE.TorusGeometry(0.444, 0.014, 8, 16), M.rubber, TX, 0, 0.27);
    grooves(g, 0.336, 0.351, -0.24, 0.052, 4, TX, 0.024);
    flangeBolts(g, TX, 0.482, 0.672, 0.028, 0.028, 0.015, 0.06);
    cz(g, 0.016, 0.016, 0.04, 10, M.brass, TX, 0.482, 0.678);
    return g;
  }

  function buildTxInner() {
    var g = new THREE.Group(), fs = new THREE.Shape(), i;
    fs.moveTo(-0.045, -0.22); fs.lineTo(0.010, -0.22); fs.quadraticCurveTo(0.082, 0, 0.010, 0.22);
    fs.lineTo(-0.045, 0.22); fs.closePath();
    am(g, extC(fs, 0.42, 0.004, 0.004, 10, 1), M.glassTx, TX, 0, 0.18, 0, PI / 2, PI / 2);
    lz(g, [[0.26, 0.08], [0.338, 0.08], [0.342, 0.09], [0.342, 0.27], [0.338, 0.28], [0.26, 0.28], [0.26, 0.08]], 16, M.aluDark, TX, 0, 0);
    for (var sy = -1; sy <= 1; sy += 2) {
      bx(g, 0.46, 0.044, 0.048, M.aluBright, TX, sy * 0.235, 0.18);
      bolt(g, 0.018, 0.016, 0, 0, M.brass, TX - 0.14, sy * 0.235, 0.206, '+z');
      bolt(g, 0.018, 0.016, 0, 0, M.brass, TX + 0.14, sy * 0.235, 0.206, '+z');
    }
    lz(g, [
      [0.285, 0.31], [0.340, 0.31], [0.340, 0.64], [0.295, 0.64], [0.295, 0.56], [0.265, 0.54],
      [0.265, 0.51], [0.295, 0.49], [0.295, 0.42], [0.265, 0.40], [0.265, 0.37], [0.285, 0.35], [0.285, 0.31]
    ], 16, M.optBlack, TX, 0, 0);
    for (i = 0; i < 4; i++) {
      var a = (i / 4) * PI * 2;
      cy(g, 0.018, 0.018, 0.024, 10, M.brass, TX + Math.cos(a) * 0.336, Math.sin(a) * 0.336, 0.475, 0, 0, a + PI / 2);
    }
    lens(g, 0.332, 0.072, -0.022, 0.078, M.glassTx, TX, 0, 0.78, 16);
    lz(g, [[0.295, 0.66], [0.338, 0.66], [0.338, 0.688], [0.295, 0.688], [0.295, 0.66]], 16, M.brass, TX, 0, 0);
    return g;
  }

  function buildTxFront() {
    var g = new THREE.Group();
    lz(g, [
      [0.354, 0.69], [0.432, 0.69], [0.442, 0.702], [0.442, 1.15], [0.422, 1.175], [0.422, 1.345],
      [0.408, 1.36], [0.372, 1.36], [0.354, 1.34], [0.354, 0.98], [0.344, 0.96], [0.344, 0.74], [0.354, 0.72], [0.354, 0.69]
    ], 16, M.aluBlack, TX, 0, 0);
    lz(g, [[0.423, 1.185], [0.434, 1.192], [0.434, 1.245], [0.423, 1.252], [0.423, 1.185]], 16, M.accentRing, TX, 0, 0);
    knurl(g, 0.444, 0.77, 1.09, 16, 0.022, 0.018, M.aluDark, TX, 0);
    lz(g, [[0.436, 0.71], [0.446, 0.715], [0.446, 0.745], [0.436, 0.75], [0.436, 0.71]], 16, M.aluBright, TX, 0, 0);
    cy(g, 0.024, 0.026, 0.025, 10, M.steel, TX, 0.444, 1.29);
    cy(g, 0.024, 0.026, 0.025, 10, M.steel, TX, -0.444, 1.29);
    return g;
  }

  function buildTxFrontOpt() {
    var g = new THREE.Group();
    lens(g, 0.336, 0.088, 0.042, 0.095, M.glassTx, TX, 0, 1.22, 16);
    am(g, new THREE.TorusGeometry(0.326, 0.011, 8, 16), M.rubber, TX, 0, 1.34);
    retRing(g, 0.298, 0.386, 1.365, 1.475, 2, TX, 0);
    return g;
  }

  // 5. RXLENS (4 Separable Wide-Aperture Sub-Parts)
  function buildRxRear() {
    var g = new THREE.Group();
    lz(g, [
      [0.526, -0.12], [0.605, -0.12], [0.620, -0.102], [0.620, 0.092], [0.672, 0.104], [0.672, 0.25],
      [0.654, 0.262], [0.654, 0.308], [0.672, 0.32], [0.672, 0.595], [0.718, 0.604], [0.724, 0.616],
      [0.724, 0.692], [0.714, 0.704], [0.652, 0.704], [0.652, 0.768], [0.638, 0.780], [0.526, 0.780],
      [0.526, 0.12], [0.506, 0.10], [0.506, -0.02], [0.526, -0.04], [0.526, -0.12]
    ], 16, M.aluBlack, RX, 0, 0);
    am(g, new THREE.TorusGeometry(0.662, 0.016, 8, 16), M.rubber, RX, 0, 0.285);
    grooves(g, 0.494, 0.514, -0.10, 0.052, 3, RX, 0.028);
    flangeBolts(g, RX, 0.688, 0.704, 0.030, 0.030, 0.016, 0.065);
    cz(g, 0.018, 0.018, 0.045, 10, M.brass, RX + 0.688, 0, 0.710);
    return g;
  }

  function buildRxInner() {
    var g = new THREE.Group();
    lens(g, 0.486, 0.064, -0.034, 0.064, M.glassRx, RX, 0, 0.12, 16);
    lz(g, [[0.486, 0.06], [0.512, 0.06], [0.512, 0.18], [0.486, 0.18], [0.486, 0.06]], 16, M.aluDark, RX, 0, 0);
    lz(g, [
      [0.445, 0.22], [0.512, 0.22], [0.512, 0.58], [0.460, 0.58], [0.460, 0.45],
      [0.395, 0.42], [0.395, 0.39], [0.460, 0.36], [0.460, 0.26], [0.445, 0.22]
    ], 16, M.optBlack, RX, 0, 0);
    var bg = new THREE.BoxGeometry(0.14, 0.056, 0.012);
    for (var i = 0; i < 6; i++) {
      var a = (i / 6) * PI * 2;
      am(g, bg, M.aluDark, RX + Math.cos(a) * 0.425, Math.sin(a) * 0.425, 0.405 + (i % 2) * 0.008, 0, 0, a + 0.52);
    }
    lens(g, 0.504, 0.068, 0.056, 0.048, M.glassRx, RX, 0, 0.67, 16);
    lens(g, 0.504, 0.054, -0.044, 0.062, M.glassFlint, RX, 0, 0.785, 16);
    lz(g, [[0.505, 0.625], [0.518, 0.632], [0.518, 0.825], [0.505, 0.832], [0.505, 0.625]], 16, M.brass, RX, 0, 0);
    return g;
  }

  function buildRxFront() {
    var g = new THREE.Group();
    lz(g, [
      [0.562, 0.79], [0.648, 0.79], [0.660, 0.805], [0.660, 1.26], [0.642, 1.29], [0.642, 1.425],
      [0.626, 1.44], [0.580, 1.44], [0.562, 1.42], [0.562, 1.06], [0.548, 1.04], [0.548, 0.84], [0.562, 0.82], [0.562, 0.79]
    ], 16, M.aluBlack, RX, 0, 0);
    knurl(g, 0.662, 0.88, 1.22, 18, 0.024, 0.020, M.aluDark, RX, 0);
    lz(g, [[0.644, 1.30], [0.656, 1.306], [0.656, 1.345], [0.644, 1.351], [0.644, 1.30]], 16, M.aluBright, RX, 0, 0);
    lz(g, [[0.644, 1.362], [0.654, 1.368], [0.654, 1.392], [0.644, 1.398], [0.644, 1.362]], 16, M.accentRing, RX, 0, 0);
    grooves(g, 0.550, 0.562, 1.26, 0.048, 3, RX, 0.024);
    return g;
  }

  function buildRxFrontOpt() {
    var g = new THREE.Group();
    lens(g, 0.544, 0.105, 0.036, 0.135, M.glassRx, RX, 0, 1.26, 16);
    am(g, new THREE.TorusGeometry(0.532, 0.013, 8, 16), M.rubber, RX, 0, 1.415);
    retRing(g, 0.502, 0.602, 1.445, 1.55, 4, RX, 0);
    return g;
  }

  // 6. FILTER (Narrowband Optical Bandpass Filter Cassette)
  function buildFilter() {
    var g = new THREE.Group(), fx = RX, fz = -0.43, bs = 0.008, i;
    var fs = cShape(1.16 - 2 * bs, 1.24 - 2 * bs, 0.06), wh = new THREE.Path(), aw = 0.43 + bs, ac = 0.06;
    wh.moveTo(-aw + ac, -aw); wh.lineTo(-aw, -aw + ac); wh.lineTo(-aw, aw - ac); wh.lineTo(-aw + ac, aw);
    wh.lineTo(aw - ac, aw); wh.lineTo(aw, aw - ac); wh.lineTo(aw, -aw + ac); wh.lineTo(aw - ac, -aw); wh.closePath();
    fs.holes.push(wh);
    am(g, extC(fs, 0.088, bs, bs, 8, 1), M.aluBlack, fx, 0, fz);

    cb(g, 0.16, 0.52, 0.072, 0.025, 0.006, M.aluDark, fx + 0.64, 0, fz);
    cb(g, 0.96, 0.044, 0.082, 0.012, 0.004, M.aluDark, fx, -0.635, fz);
    cb(g, 0.72, 0.064, 0.092, 0.016, 0.006, M.aluDark, fx, 0.652, fz);
    var gr = [];
    for (i = -4; i <= 4; i++) gr.push([fx + i * 0.065, 0.686, fz, 0.024, 0.012, 0.084]);
    mb(g, gr, M.aluBright);

    cb(g, 0.90, 0.90, 0.036, 0.05, 0.004, M.filterGlass, fx, 0, fz);
    bx(g, 0.87, 0.87, 0.006, M.filterCoat, fx, 0, fz + 0.021);
    bx(g, 0.87, 0.87, 0.006, M.filterCoat, fx, 0, fz - 0.021);
    mb(g, [
      [fx, 0.445, fz, 0.88, 0.022, 0.048], [fx, -0.445, fz, 0.88, 0.022, 0.048],
      [fx - 0.445, 0, fz, 0.022, 0.88, 0.048], [fx + 0.445, 0, fz, 0.022, 0.88, 0.048]
    ], M.rubber);

    var cp = [[-0.45, 0.45, PI * 0.25], [0.45, 0.45, -PI * 0.25], [-0.45, -0.45, -PI * 0.25], [0.45, -0.45, PI * 0.25]];
    for (i = 0; i < 4; i++) {
      var cx = fx + cp[i][0], cy0 = cp[i][1];
      bx(g, 0.17, 0.042, 0.014, M.copper, cx, cy0, fz + 0.048, 0, 0, cp[i][2]);
      bx(g, 0.17, 0.042, 0.014, M.copper, cx, cy0, fz - 0.048, 0, 0, cp[i][2]);
      bolt(g, 0.020, 0.016, 0, 0, M.steel, cx + (cp[i][0] > 0 ? 0.035 : -0.035), cy0 + (cp[i][1] > 0 ? 0.035 : -0.035), fz + 0.052, '+z');
    }
    cy(g, 0.016, 0.016, 0.036, 10, M.brass, fx - 0.588, 0.26, fz, 0, 0, PI / 2);
    return g;
  }

  // 7. LASER (Multi-Channel Emitter Array on AlN Ceramic Submount)
  function buildLaser() {
    var g = new THREE.Group(), lx = TX, zb = -0.976, i;
    bx(g, 0.33, 0.61, 0.010, M.gold, lx, 0, zb + 0.005);
    cb(g, 0.34, 0.62, 0.074, 0.022, 0.006, M.ceramic, lx, 0, zb + 0.047);

    var pads = [
      [lx, 0.282, zb + 0.088, 0.24, 0.036, 0.010], [lx, -0.282, zb + 0.088, 0.24, 0.036, 0.010],
      [lx - 0.14, 0.28, zb + 0.088, 0.024, 0.024, 0.008], [lx + 0.14, -0.28, zb + 0.088, 0.024, 0.024, 0.008],
      [lx - 0.042, 0, zb + 0.174, 0.022, 0.39, 0.007], [lx + 0.042, 0, zb + 0.174, 0.022, 0.39, 0.007],
      [lx, 0.192, zb + 0.174, 0.10, 0.014, 0.007], [lx, -0.192, zb + 0.174, 0.10, 0.014, 0.007]
    ];
    for (i = 0; i < 6; i++) {
      var py = -0.225 + i * 0.090;
      pads.push(
        [lx - 0.138, py, zb + 0.088, 0.056, 0.058, 0.010], [lx + 0.138, py, zb + 0.088, 0.056, 0.058, 0.010],
        [lx - 0.171, py, zb + 0.047, 0.008, 0.054, 0.068], [lx + 0.171, py, zb + 0.047, 0.008, 0.054, 0.068]
      );
      var wy = -0.175 + i * 0.070;
      wb(g, lx - 0.045, wy, zb + 0.176, lx - 0.138, py, zb + 0.092, 0.005, 0.042, 0.0036);
      wb(g, lx + 0.045, wy, zb + 0.176, lx + 0.138, py, zb + 0.092, -0.005, 0.042, 0.0036);
    }

    cb(g, 0.20, 0.48, 0.040, 0.012, 0.004, M.copper, lx, 0, zb + 0.104);
    bx(g, 0.19, 0.47, 0.008, M.gold, lx, 0, zb + 0.126);
    cb(g, 0.126, 0.415, 0.042, 0.008, 0.003, M.gaasDie, lx, 0, zb + 0.151);

    for (i = 0; i < 8; i++) {
      var ey = -0.1575 + i * 0.045;
      pads.push(
        [lx - 0.016, ey, zb + 0.178, 0.007, 0.030, 0.012], [lx + 0.016, ey, zb + 0.178, 0.007, 0.030, 0.012],
        [lx, ey + 0.014, zb + 0.178, 0.036, 0.006, 0.012], [lx, ey - 0.014, zb + 0.178, 0.036, 0.006, 0.012]
      );
      bx(g, 0.024, 0.020, 0.012, M.laserGlow, lx, ey, zb + 0.180);
      cz(g, 0.007, 0.009, 0.009, 10, M.laserGlow, lx, ey, zb + 0.186);
    }
    mb(g, pads, M.gold);

    cap(g, 0.064, 0.034, 0.026, M.ferrite, lx + 0.08, 0.275, zb + 0.102, 0);
    cb(g, 0.048, 0.042, 0.024, 0.005, 0.002, M.silicon, lx - 0.07, 0.274, zb + 0.100);
    return g;
  }

  // 8. DRIVER (GaN Power FET Drivers & Pulse Energy-Storage Capacitors)
  function buildDriver() {
    var g = new THREE.Group(), lx = TX, zb = -0.976, i;
    var bus = [
      [lx, 0.382, zb + 0.014, 0.86, 0.044, 0.024], [lx, 0.542, zb + 0.014, 0.86, 0.044, 0.024],
      [lx - 0.435, 0.462, zb + 0.036, 0.032, 0.17, 0.064], [lx + 0.435, 0.462, zb + 0.036, 0.032, 0.17, 0.064],
      [lx, -0.382, zb + 0.014, 0.86, 0.044, 0.024], [lx, -0.542, zb + 0.014, 0.86, 0.044, 0.024]
    ], leads = [];

    for (var sgn = -1; sgn <= 1; sgn += 2) {
      var gx = lx + sgn * 0.325, dx = lx + sgn * 0.405;
      bus.push(
        [lx + sgn * 0.205, 0, zb + 0.014, 0.056, 0.56, 0.022],
        [lx + sgn * 0.205, 0.34, zb + 0.014, 0.052, 0.11, 0.022],
        [lx + sgn * 0.205, -0.34, zb + 0.014, 0.052, 0.11, 0.022]
      );
      for (i = -2; i <= 2; i++) {
        bus.push([lx + sgn * 0.184, i * 0.105, zb + 0.012, 0.018, 0.052, 0.016]);
        leads.push([dx - 0.058, i * 0.032, zb + 0.010, 0.014, 0.016, 0.014], [dx + 0.058, i * 0.032, zb + 0.010, 0.014, 0.016, 0.014]);
      }
      for (var gy = -0.135; gy <= 0.14; gy += 0.27) {
        var fx = gx - sgn * 0.025;
        bx(g, 0.165, 0.205, 0.012, M.gold, fx, gy, zb + 0.008);
        cb(g, 0.152, 0.190, 0.056, 0.014, 0.005, M.ganPkg, fx, gy, zb + 0.042);
        bx(g, 0.102, 0.138, 0.014, M.copper, fx, gy, zb + 0.072);
        bx(g, 0.084, 0.118, 0.008, M.aluBright, fx, gy, zb + 0.080);
        leads.push([gx - sgn * 0.078, gy + 0.070, zb + 0.072, 0.018, 0.018, 0.006]);
      }
      cb(g, 0.115, 0.175, 0.044, 0.010, 0.004, M.epoxy, dx, 0, zb + 0.026);
      for (var sy = -1; sy <= 1; sy += 2) {
        cap(g, 0.072, 0.034, 0.028, M.capTan, dx, sy * 0.145, zb + 0.018, 0);
        cap(g, 0.068, 0.032, 0.024, M.epoxy, dx, sy * 0.215, zb + 0.016, 0);
      }
    }

    for (i = 0; i < 6; i++) cap(g, 0.155, 0.095, 0.092, M.capTan, lx - 0.35 + i * 0.14, 0.462, zb + 0.068, PI / 2);
    for (i = 0; i < 4; i++) cap(g, 0.155, 0.102, 0.105, i % 2 === 0 ? M.capBlue : M.capTan, lx - 0.21 + i * 0.14, -0.462, zb + 0.075, PI / 2);

    for (var s = -1; s <= 1; s += 2) {
      var kx = lx + s * 0.365;
      cb(g, 0.142, 0.142, 0.020, 0.024, 0.003, M.epoxy, kx, -0.462, zb + 0.014);
      cz(g, 0.066, 0.068, 0.132, 14, M.aluBright, kx, -0.462, zb + 0.088);
      bx(g, 0.090, 0.026, 0.008, M.aluDark, kx, -0.422, zb + 0.155);
      bx(g, 0.076, 0.008, 0.006, M.aluDark, kx, -0.462, zb + 0.155);
      bx(g, 0.008, 0.076, 0.006, M.aluDark, kx, -0.462, zb + 0.155);
    }
    mb(g, bus, M.copper);
    mb(g, leads, M.gold);
    return g;
  }

  // 9. TXPCB (High-Current Pulsed-Laser Transmitter PCB)
  function buildTxPcb() {
    var g = new THREE.Group(), cx = -0.88, i;
    var fg = pcbBase(g, 1.08, 1.36, cx, -1.02, M.pcbTx, [
      [-1.36 - cx, 0.59], [-1.36 - cx, -0.59], [-0.46 - cx, -0.60], [-1.26 - cx, -0.60]
    ], -1.39, -0.37, 0.105, 4);
    fg.push(
      [TX, 0, -0.978, 0.36, 0.64, 0.006], [TX - 0.32, 0, -0.978, 0.20, 0.56, 0.006],
      [TX + 0.32, 0, -0.978, 0.20, 0.56, 0.006], [TX, 0.46, -0.978, 0.88, 0.22, 0.006],
      [TX, -0.46, -0.978, 0.88, 0.22, 0.006]
    );
    mb(g, fg, M.gold);

    cb(g, 0.40, 0.64, 0.036, 0.02, 0.004, M.copper, TX, 0, -1.078);
    var hs = [];
    for (i = 0; i < 6; i++) hs.push([TX - 0.15 + i * 0.06, 0, -1.132, 0.022, 0.58, 0.078]);
    mb(g, hs, M.aluDark);

    cb(g, 0.22, 0.22, 0.095, 0.022, 0.006, M.ferrite, -0.54, 0.36, -1.108);
    bx(g, 0.23, 0.07, 0.024, M.aluBright, -0.54, 0.36, -1.072);
    cb(g, 0.14, 0.14, 0.038, 0.010, 0.003, M.epoxy, -0.54, 0.12, -1.079);
    cap(g, 0.11, 0.065, 0.055, M.capTan, -0.54, -0.06, -1.088, 0);
    cap(g, 0.11, 0.065, 0.055, M.capTan, -0.54, -0.16, -1.088, 0);
    cb(g, 0.12, 0.075, 0.042, 0.008, 0.003, M.epoxy, -0.54, 0.54, -1.081);
    bx(g, 0.024, 0.072, 0.044, M.capTerm, -0.60, 0.54, -1.081);
    bx(g, 0.024, 0.072, 0.044, M.capTerm, -0.48, 0.54, -1.081);

    bx(g, 0.12, 0.12, 0.055, M.gold, -1.24, 0.42, -1.088);
    cz(g, 0.046, 0.046, 0.070, 12, M.gold, -1.24, 0.42, -1.140);
    cz(g, 0.028, 0.028, 0.074, 10, M.ceramic, -1.24, 0.42, -1.142);
    cz(g, 0.011, 0.011, 0.078, 8, M.gold, -1.24, 0.42, -1.144);

    cb(g, 0.54, 0.11, 0.095, 0.010, 0.004, M.epoxy, TX + 0.04, -0.52, -1.108);
    bx(g, 0.48, 0.052, 0.055, M.optBlack, TX + 0.04, -0.52, -1.135);
    var rp = [
      [-1.24, 0.18, -1.063, 0.016, 0.36, 0.006], [-1.20, 0.18, -1.063, 0.016, 0.36, 0.006],
      [-1.22, -0.02, -1.063, 0.09, 0.016, 0.006]
    ];
    for (i = 0; i < 7; i++) {
      var px = TX - 0.17 + i * 0.07;
      rp.push([px, -0.502, -1.132, 0.014, 0.014, 0.055], [px, -0.538, -1.132, 0.014, 0.014, 0.055], [px, -0.41, -1.063, 0.014, 0.13, 0.006]);
    }
    mb(g, rp, M.gold);
    cap(g, 0.08, 0.045, 0.036, M.capTan, -1.24, -0.18, -1.078, 0);
    cap(g, 0.08, 0.045, 0.036, M.capTan, -1.24, -0.28, -1.078, 0);
    return g;
  }

  // 10. DET (Single-Photon Avalanche Diode SPAD Array Chip)
  function buildDetector() {
    var g = new THREE.Group(), dx = RX, zb = -0.976, i, j;
    cb(g, 0.72, 0.72, 0.074, 0.032, 0.006, M.ceramicDark, dx, 0, zb + 0.037);
    var ws = cShape(0.71, 0.71, 0.030); sqHole(ws, 0.285);
    am(g, extC(ws, 0.068, 0.004, 0.004, 6, 1), M.ceramicDark, dx, 0, zb + 0.106);

    var gs = [[dx - 0.305, 0.305, zb + 0.144, 0.042, 0.042, 0.008]];
    for (i = 0; i < 8; i++) {
      var o = -0.245 + i * 0.070;
      gs.push(
        [dx + o, 0.360, zb + 0.036, 0.034, 0.012, 0.070], [dx + o, -0.360, zb + 0.036, 0.034, 0.012, 0.070],
        [dx - 0.360, o, zb + 0.036, 0.012, 0.034, 0.070], [dx + 0.360, o, zb + 0.036, 0.012, 0.034, 0.070]
      );
    }
    for (i = 0; i < 4; i++) {
      var bo = -0.165 + i * 0.110, wo = -0.15 + i * 0.10;
      gs.push(
        [dx + bo, 0.268, zb + 0.088, 0.036, 0.026, 0.014], [dx + bo, -0.268, zb + 0.088, 0.036, 0.026, 0.014],
        [dx - 0.268, bo, zb + 0.088, 0.026, 0.036, 0.014], [dx + 0.268, bo, zb + 0.088, 0.026, 0.036, 0.014]
      );
      wb(g, dx + wo, 0.222, zb + 0.106, dx + bo, 0.268, zb + 0.095, 0.008, 0.030, 0.0032);
      wb(g, dx + wo, -0.222, zb + 0.106, dx + bo, -0.268, zb + 0.095, -0.008, 0.030, 0.0032);
      wb(g, dx - 0.222, wo, zb + 0.106, dx - 0.268, bo, zb + 0.095, 0, 0.030, 0.0032);
      wb(g, dx + 0.222, wo, zb + 0.106, dx + 0.268, bo, zb + 0.095, 0, 0.030, 0.0032);
    }
    mb(g, gs, M.gold);

    bx(g, 0.49, 0.49, 0.028, M.silicon, dx, 0, zb + 0.088);
    var px = [], st = 0.048;
    for (i = 0; i < 8; i++) for (j = 0; j < 8; j++) px.push([dx - 3.5 * st + i * st, -3.5 * st + j * st, zb + 0.106, 0.037, 0.037, 0.009]);
    mb(g, px, M.spadCell);
    mb(g, [
      [dx, 0.214, zb + 0.105, 0.43, 0.014, 0.006], [dx, -0.214, zb + 0.105, 0.43, 0.014, 0.006],
      [dx - 0.214, 0, zb + 0.105, 0.014, 0.43, 0.006], [dx + 0.214, 0, zb + 0.105, 0.014, 0.43, 0.006]
    ], M.aluBright);

    var rs = cShape(0.66, 0.66, 0.025); sqHole(rs, 0.275);
    am(g, extC(rs, 0.042, 0.004, 0.004, 6, 1), M.gold, dx, 0, zb + 0.161);
    bx(g, 0.56, 0.56, 0.018, M.glassCover, dx, 0, zb + 0.178);
    return g;
  }

  // 11. RXPCB (Mixed-Signal SPAD Receiver PCB)
  function buildRxPcb() {
    var g = new THREE.Group(), cx = 0.66, i;
    var fg = pcbBase(g, 1.48, 1.36, cx, -1.02, M.pcbRx, [
      [1.34 - cx, 0.59], [1.34 - cx, -0.59], [0.04 - cx, -0.60], [1.24 - cx, -0.60]
    ], -0.04, 1.36, 0.115, 5);
    fg.push(
      [RX, 0.405, -0.978, 0.80, 0.022, 0.006], [RX, -0.405, -0.978, 0.80, 0.022, 0.006],
      [RX - 0.405, 0, -0.978, 0.022, 0.80, 0.006], [RX + 0.405, 0, -0.978, 0.022, 0.80, 0.006]
    );
    mb(g, fg, M.gold);

    cb(g, 0.14, 0.14, 0.068, 0.014, 0.004, M.ferrite, 0.10, 0.36, -0.946);
    for (i = 0; i < 4; i++) cap(g, 0.105, 0.052, 0.044, M.capTan, 0.10, 0.16 - i * 0.11, -0.958, 0);
    cb(g, 0.14, 0.14, 0.038, 0.010, 0.003, M.epoxy, 1.19, 0.24, -0.960);
    cb(g, 0.11, 0.11, 0.032, 0.008, 0.003, M.epoxy, 1.19, -0.22, -0.963);
    cap(g, 0.085, 0.044, 0.036, M.capBlue, 1.19, 0.02, -0.961, 0);
    cap(g, 0.085, 0.044, 0.036, M.capTan, 1.19, -0.07, -0.961, 0);

    cb(g, 0.30, 0.24, 0.072, 0.018, 0.005, M.aluBright, 0.14, 0.50, -1.096);
    bx(g, 0.26, 0.20, 0.010, M.aluBody, 0.14, 0.50, -1.132);
    cb(g, 0.72, 0.12, 0.092, 0.010, 0.004, M.epoxy, RX + 0.04, -0.53, -1.106);
    bx(g, 0.66, 0.056, 0.054, M.optBlack, RX + 0.04, -0.53, -1.132);

    var rg = [];
    for (i = 0; i < 12; i++) {
      var kx = RX - 0.235 + i * 0.050;
      rg.push([kx, -0.512, -1.130, 0.012, 0.012, 0.052], [kx, -0.548, -1.130, 0.012, 0.012, 0.052]);
    }
    for (i = 0; i < 6; i++) {
      var tx = RX - 0.20 + i * 0.088;
      rg.push(
        [tx, -0.39, -1.063, 0.011, 0.055, 0.006], [tx + 0.018, -0.415, -1.063, 0.046, 0.011, 0.006],
        [tx + 0.036, -0.435, -1.063, 0.011, 0.040, 0.006], [tx + 0.018, -0.452, -1.063, 0.046, 0.011, 0.006],
        [tx, -0.466, -1.063, 0.011, 0.025, 0.006]
      );
    }
    for (i = -3; i <= 2; i++) rg.push([0.08, i * 0.095, -1.063, 0.026, 0.026, 0.007]);
    mb(g, rg, M.gold);

    cb(g, 0.16, 0.16, 0.072, 0.016, 0.005, M.ferrite, 0.56, 0.52, -1.096);
    cb(g, 0.16, 0.16, 0.072, 0.016, 0.005, M.ferrite, 0.80, 0.52, -1.096);
    cap(g, 0.10, 0.056, 0.048, M.capTan, 1.02, 0.54, -1.084, 0);
    cap(g, 0.10, 0.056, 0.048, M.capTan, 1.02, 0.45, -1.084, 0);
    cap(g, 0.10, 0.052, 0.044, M.capBlue, 0.12, -0.18, -1.082, PI / 2);
    cap(g, 0.10, 0.052, 0.044, M.capTan, 0.12, -0.34, -1.082, PI / 2);
    return g;
  }

  // 12. READOUT (Multi-Channel Picosecond TDC Timing & Readout ASIC)
  function buildReadout() {
    var g = new THREE.Group(), ax = RX + 0.02, zf = -1.062, i, j;
    var bga = [];
    for (i = -3; i <= 3; i++) {
      for (j = -3; j <= 3; j++) {
        if (Math.abs(i) === 3 || Math.abs(j) === 3 || (Math.abs(i) <= 1 && Math.abs(j) <= 1)) {
          bga.push([ax + i * 0.082, j * 0.082, zf - 0.008, 0.028, 0.028, 0.014]);
        }
      }
    }
    mb(g, bga, M.capTerm);

    cb(g, 0.64, 0.64, 0.040, 0.024, 0.005, M.bgaSub, ax, 0, zf - 0.032);
    var sg = [[ax - 0.275, 0.275, zf - 0.054, 0.036, 0.036, 0.006]];
    for (i = -2; i <= 2; i++) {
      sg.push(
        [ax + i * 0.09, 0.295, zf - 0.053, 0.022, 0.034, 0.005], [ax + i * 0.09, -0.295, zf - 0.053, 0.022, 0.034, 0.005],
        [ax - 0.295, i * 0.09, zf - 0.053, 0.034, 0.022, 0.005], [ax + 0.295, i * 0.09, zf - 0.053, 0.034, 0.022, 0.005]
      );
    }
    mb(g, sg, M.gold);

    cb(g, 0.54, 0.54, 0.032, 0.020, 0.005, M.epoxy, ax, 0, zf - 0.064);
    cb(g, 0.48, 0.48, 0.042, 0.022, 0.006, M.aluBright, ax, 0, zf - 0.098);
    bx(g, 0.495, 0.495, 0.012, M.copper, ax, 0, zf - 0.080);
    var af = [];
    for (i = 0; i < 7; i++) af.push([ax - 0.18 + i * 0.06, 0, zf - 0.142, 0.022, 0.42, 0.048]);
    mb(g, af, M.aluDark);

    for (var sx = -1; sx <= 1; sx += 2) {
      for (var sy = -1; sy <= 1; sy += 2) cap(g, 0.056, 0.028, 0.022, M.capTan, ax + sx * 0.25, sy * 0.25, zf - 0.062, 0);
    }

    var cx = 1.13;
    cb(g, 0.20, 0.15, 0.022, 0.012, 0.003, M.ceramicDark, cx, 0.20, zf - 0.014);
    cb(g, 0.18, 0.13, 0.042, 0.014, 0.004, M.aluBright, cx, 0.20, zf - 0.044);
    cb(g, 0.18, 0.18, 0.046, 0.012, 0.004, M.epoxy, cx, -0.18, zf - 0.026);
    bx(g, 0.08, 0.08, 0.008, M.aluBody, cx, -0.18, zf - 0.051);

    var tp = [
      [cx - 0.082, 0.258, zf - 0.014, 0.036, 0.032, 0.026], [cx + 0.082, 0.258, zf - 0.014, 0.036, 0.032, 0.026],
      [cx - 0.082, 0.142, zf - 0.014, 0.036, 0.032, 0.026], [cx + 0.082, 0.142, zf - 0.014, 0.036, 0.032, 0.026],
      [1.00, 0.215, zf - 0.006, 0.12, 0.012, 0.006], [1.00, 0.185, zf - 0.006, 0.12, 0.012, 0.006],
      [1.00, -0.165, zf - 0.006, 0.12, 0.012, 0.006], [1.00, -0.195, zf - 0.006, 0.12, 0.012, 0.006],
      [1.115, 0.01, zf - 0.006, 0.012, 0.21, 0.006], [1.145, 0.01, zf - 0.006, 0.012, 0.21, 0.006]
    ];
    for (i = -2; i <= 2; i++) {
      tp.push(
        [cx - 0.092, -0.18 + i * 0.032, zf - 0.012, 0.016, 0.016, 0.018],
        [cx + 0.092, -0.18 + i * 0.032, zf - 0.012, 0.016, 0.016, 0.018],
        [cx + i * 0.032, -0.272, zf - 0.012, 0.016, 0.016, 0.018],
        [cx + i * 0.032, -0.088, zf - 0.012, 0.016, 0.016, 0.018]
      );
    }
    mb(g, tp, M.gold);

    cap(g, 0.072, 0.036, 0.028, M.capTan, 1.04, 0.04, zf - 0.016, PI / 2);
    cap(g, 0.072, 0.036, 0.028, M.capTan, 1.04, -0.05, zf - 0.016, PI / 2);
    cap(g, 0.076, 0.038, 0.030, M.capBlue, 1.13, 0.32, zf - 0.017, 0);
    cap(g, 0.076, 0.038, 0.030, M.capTan, 1.13, -0.32, zf - 0.017, 0);
    return g;
  }

  var spec = [
    ['bracket', buildBracketMain, [0, 0, 0]],
    ['bracket', buildBracketTop, [0, 2.08, -0.15]],
    ['baffle', buildBaffle, [0, 1.72, 0.20]],
    ['txlens', buildTxRear, [-0.30, 0, 0.98]],
    ['txlens', buildTxInner, [-0.30, 0, 1.82]],
    ['txlens', buildTxFront, [-0.30, 0, 2.48]],
    ['txlens', buildTxFrontOpt, [-0.30, 0, 3.02]],
    ['rxlens', buildRxRear, [0.30, 0, 0.95]],
    ['rxlens', buildRxInner, [0.30, 0, 1.88]],
    ['rxlens', buildRxFront, [0.30, 0, 2.45]],
    ['rxlens', buildRxFrontOpt, [0.30, 0, 3.05]],
    ['filter', buildFilter, [1.80, 0.70, -0.05]],
    ['laser', buildLaser, [-0.45, 0, -0.78]],
    ['driver', buildDriver, [-0.45, 0, -1.42]],
    ['txpcb', buildTxPcb, [-0.45, 0, -2.15]],
    ['det', buildDetector, [0.45, 0, -0.82]],
    ['rxpcb', buildRxPcb, [0.45, 0, -1.68]],
    ['readout', buildReadout, [0.45, 0, -2.52]]
  ];
  for (var k = 0; k < spec.length; k++) parts.push({ id: spec[k][0], obj: spec[k][1](), ex: spec[k][2] });

  return parts;
};
