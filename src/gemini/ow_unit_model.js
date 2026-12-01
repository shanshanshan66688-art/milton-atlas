window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.ow_unit = function (THREE) {
  var parts = [];
  var PI = Math.PI, HP = PI * 0.5, TP = PI * 2, cos = Math.cos, sin = Math.sin;

  // Materials (strict palette: metallic grays 0x4c545d..0x9aa3ad, copper, ochre, single vermilion)
  function mkM(c, m, r, ex) {
    var o = { color: c, metalness: m, roughness: r };
    if (ex) for (var k in ex) o[k] = ex[k];
    return new THREE.MeshStandardMaterial(o);
  }
  var M = {
    s1: mkM(0x4c545d, 0.72, 0.42),
    s2: mkM(0x5b636c, 0.76, 0.36),
    s3: mkM(0x6c7580, 0.74, 0.34),
    s4: mkM(0x7e8791, 0.78, 0.28),
    s5: mkM(0x9aa3ad, 0.84, 0.22),
    m1: mkM(0x4c545d, 0.14, 0.74),
    m2: mkM(0x6c7580, 0.1, 0.8),
    m3: mkM(0x7e8791, 0.08, 0.84),
    m4: mkM(0x9aa3ad, 0.06, 0.88),
    bl: mkM(0x9aa3ad, 0.22, 0.36),
    sea: mkM(0x7e8791, 0.12, 0.22, { transparent: true, opacity: 0.34, depthWrite: false }),
    cu: mkM(0xb87333, 0.88, 0.24),
    co: mkM(0xc9a66b, 0.14, 0.54),
    red: mkM(0xc8102e, 0.18, 0.42)
  };

  // Layout constants
  var TX = -0.62, TZ = 0, HY = 0.88, HZ = 0.34;
  var SEA_Y = -0.78, MUD_Y = -1.56, OX = 1.14, OZ = -0.26;
  var SX0 = -1.6, SX1 = 1.6, SZ0 = -0.84, SZ1 = 0.8;
  var UP = new THREE.Vector3(0, 1, 0);
  var CORNERS = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  var BANG = [HP, HP + TP / 3, HP + TP * 2 / 3];

  // Geometry & hardware helpers
  function addM(p, g, m, x, y, z, rx, ry, rz) {
    var o = new THREE.Mesh(g, m);
    o.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) o.rotation.set(rx || 0, ry || 0, rz || 0);
    p.add(o);
    return o;
  }
  function box(p, w, h, d, m, x, y, z, rx, ry, rz) {
    return addM(p, new THREE.BoxGeometry(w, h, d), m, x, y, z, rx, ry, rz);
  }
  function cyl(p, rt, rb, h, seg, m, x, y, z, rx, ry, rz, open) {
    return addM(p, new THREE.CylinderGeometry(rt, rb, h, seg, 1, !!open), m, x, y, z, rx, ry, rz);
  }
  function tor(p, R, r, rs, ts, m, x, y, z, rx, ry, rz, arc) {
    return addM(p, new THREE.TorusGeometry(R, r, rs, ts, arc), m, x, y, z, rx, ry, rz);
  }
  function poly(pts) {
    var s = new THREE.Shape();
    s.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
    s.closePath();
    return s;
  }
  function ext(shape, depth, segs) {
    var g = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: false, curveSegments: segs || 10 });
    g.translate(0, 0, -depth * 0.5);
    return g;
  }
  function cbox(p, w, h, d, ch, m, x, y, z, rx, ry, rz) {
    var hw = w * 0.5, hh = h * 0.5, c = Math.min(ch, hw * 0.42, hh * 0.42);
    var s = poly([
      [-hw + c, -hh], [hw - c, -hh], [hw, -hh + c], [hw, hh - c],
      [hw - c, hh], [-hw + c, hh], [-hw, hh - c], [-hw, -hh + c]
    ]);
    return addM(p, ext(s, d, 4), m, x, y, z, rx, ry, rz);
  }
  function strut(p, a, b, r, seg, m) {
    var v1 = new THREE.Vector3(a[0], a[1], a[2]), v2 = new THREE.Vector3(b[0], b[1], b[2]);
    var dir = v2.clone().sub(v1), len = dir.length();
    if (len < 1e-4) return null;
    var o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg || 8), m);
    o.position.copy(v1).add(v2).multiplyScalar(0.5);
    o.quaternion.setFromUnitVectors(UP, dir.normalize());
    p.add(o);
    return o;
  }
  function tubePath(p, pts, segs, r, rSeg, m, tens) {
    var vs = [];
    for (var i = 0; i < pts.length; i++) vs.push(new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]));
    var crv = new THREE.CatmullRomCurve3(vs, false, 'catmullrom', tens || 0.4);
    return addM(p, new THREE.TubeGeometry(crv, segs, r, rSeg, false), m, 0, 0, 0);
  }
  function lathe(pts, segs) {
    var v2 = [];
    for (var i = 0; i < pts.length; i++) v2.push(new THREE.Vector2(pts[i][0], pts[i][1]));
    return new THREE.LatheGeometry(v2, segs || 16);
  }
  function bolt(p, r, len, nut, m, x, y, z, rx, ry, rz) {
    var g = new THREE.Group(), mb = m || M.s5;
    var hh = r * 1.25, hr = r * 1.85, wr = r * 2.15, wh = r * 0.35, hl = len * 0.5;
    g.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    cyl(g, r, r, len, 6, mb, 0, 0, 0);
    cyl(g, hr, hr, hh, 6, mb, 0, hl + hh * 0.5, 0);
    cyl(g, wr, wr, wh, 6, M.s4, 0, hl - wh * 0.5, 0);
    if (nut) {
      cyl(g, wr, wr, wh, 6, M.s4, 0, -hl + wh * 0.5, 0);
      cyl(g, hr, hr, hh, 6, mb, 0, -hl - hh * 0.5, 0);
    }
    p.add(g);
    return g;
  }
  function boltRing(p, rad, cnt, br, bl, nut, axis, cx, cy, cz, a0) {
    for (var i = 0; i < cnt; i++) {
      var a = (a0 || 0) + (TP * i) / cnt, ca = cos(a) * rad, sa = sin(a) * rad;
      if (axis === 'y') bolt(p, br, bl, nut, M.s5, cx + ca, cy, cz + sa);
      else if (axis === 'z') bolt(p, br, bl, nut, M.s5, cx + ca, cy + sa, cz, HP, 0, 0);
      else bolt(p, br, bl, nut, M.s5, cx, cy + ca, cz + sa, 0, 0, HP);
    }
  }
  function gussets(p, rIn, rOut, h, th, cnt, y0, dirY, m, cx, cz) {
    var pts = dirY < 0 ? [[0, 0], [0, dirY * h], [rOut - rIn, 0]] : [[0, 0], [rOut - rIn, 0], [0, dirY * h]];
    var g = ext(poly(pts), th, 2);
    for (var i = 0; i < cnt; i++) {
      var a = (TP * i) / cnt;
      addM(p, g, m, cx + cos(a) * rIn, y0, cz + sin(a) * rIn, 0, -a, 0);
    }
  }
  function holedSlab(x0, x1, z0, z1, ch, holes, depth) {
    var s = poly([
      [x0 + ch, z0], [x1 - ch, z0], [x1, z0 + ch], [x1, z1 - ch],
      [x1 - ch, z1], [x0 + ch, z1], [x0, z1 - ch], [x0, z0 + ch]
    ]);
    for (var i = 0; i < holes.length; i++) {
      var hp = new THREE.Path();
      hp.absarc(holes[i][0], holes[i][1], holes[i][2], 0, TP, true);
      s.holes.push(hp);
    }
    var g = ext(s, depth, 12);
    g.rotateX(HP);
    return g;
  }
  function boxes(p, a) {
    for (var i = 0; i < a.length; i++) {
      var b = a[i];
      box(p, b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9]);
    }
  }
  function cboxes(p, a) {
    for (var i = 0; i < a.length; i++) {
      var b = a[i];
      cbox(p, b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9], b[10]);
    }
  }
  function struts(p, a, r, seg, m) {
    for (var i = 0; i < a.length; i++) strut(p, a[i][0], a[i][1], r, seg, m);
  }
  function addLadder(p, x, y0, y1, z, w, rungs, rSide, rRung, padTop) {
    var h = y1 - y0, ym = (y0 + y1) * 0.5, pt = padTop || 0;
    cyl(p, rSide, rSide, h + pt, 6, M.s5, x - w * 0.5, ym + pt * 0.5, z);
    cyl(p, rSide, rSide, h + pt, 6, M.s5, x + w * 0.5, ym + pt * 0.5, z);
    for (var i = 0; i < rungs; i++) {
      var ry = y0 + 0.024 + (i * (h - 0.036)) / Math.max(1, rungs - 1);
      cyl(p, rRung, rRung, w + 0.002, 6, M.s5, x, ry, z, 0, 0, HP);
    }
  }
  function addLouvers(p, cnt, x, y0, dy, z, w, h, d, rx, rz, m) {
    for (var i = 0; i < cnt; i++) box(p, w, h, d, m, x, y0 + i * dy, z, rx, 0, rz);
  }
  function addRailLoop(p, pts, yTop, yMid, yKick, skipIdx, rTop, rMid) {
    var n = pts.length;
    for (var i = 0; i < n; i++) {
      if (i === skipIdx) continue;
      var a = pts[i], b = pts[(i + 1) % n];
      strut(p, [a[0], yTop, a[1]], [b[0], yTop, b[1]], rTop, 6, M.s5);
      strut(p, [a[0], yMid, a[1]], [b[0], yMid, b[1]], rMid, 6, M.s4);
      if (yKick !== null) strut(p, [a[0], yKick, a[1]], [b[0], yKick, b[1]], 0.005, 6, M.s3);
    }
  }
  function rnd(s) {
    var x = sin(s * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  // 1. Three twisted airfoil blades (id = 'blade')
  function buildBladeGeom(bladeLen, iStart, iEnd) {
    // [span, chord, thickness, airfoilBlend, twist, prebend, camber]
    var st = [
      [0, .07, 1, 0, .36, 0, 0], [.05, .072, .96, .08, .35, .001, .01],
      [.11, .088, .62, .45, .32, .003, .03], [.18, .114, .38, .85, .27, .006, .05],
      [.25, .122, .28, 1, .22, .009, .06], [.34, .114, .24, 1, .17, .013, .055],
      [.44, .1, .21, 1, .13, .018, .05], [.55, .086, .18, 1, .09, .023, .045],
      [.66, .072, .16, 1, .06, .029, .04], [.77, .058, .145, 1, .035, .035, .035],
      [.86, .044, .135, 1, .02, .042, .03], [.93, .032, .125, 1, .01, .049, .025],
      [.98, .019, .115, 1, .005, .055, .02], [1, .008, .11, 1, 0, .059, .01]
    ];
    var i0 = iStart !== undefined ? iStart : 0;
    var i1 = iEnd !== undefined ? iEnd : st.length - 1;
    var nP = 18, pos = [], idx = [], nR = i1 - i0 + 1, sc = iStart !== undefined ? 1.04 : 1;

    for (var si = i0; si <= i1; si++) {
      var s = st[si], y = s[0] * bladeLen, ch = s[1] * sc, rc = ch * 0.5;
      var th = s[2], bl = s[3], cT = cos(s[4]), sT = sin(s[4]), pb = s[5], cam = s[6];
      for (var k = 0; k < nP; k++) {
        var t = (TP * k) / nP, cx = rc * cos(t), cz = rc * sin(t);
        var xn = 0.5 * (1 + cos(t)), x2 = xn * xn;
        var yt = 5 * th * (0.2969 * Math.sqrt(Math.max(xn, 1e-4)) - 0.126 * xn - 0.3516 * x2 + 0.2843 * x2 * xn - 0.1015 * x2 * x2);
        var yc = cam * 4 * xn * (1 - xn), sgn = k === 0 ? 0 : (sin(t) >= 0 ? 1 : -1);
        var lx = (1 - bl) * cx + bl * (xn - 0.3) * ch;
        var lz = (1 - bl) * cz + bl * (yc + sgn * yt) * ch;
        pos.push(lx * cT - lz * sT, y, lx * sT + lz * cT + pb);
      }
    }
    for (var r = 0; r < nR - 1; r++) {
      var rA = r * nP, rB = (r + 1) * nP;
      for (var k2 = 0; k2 < nP; k2++) {
        var kn = (k2 + 1) % nP;
        idx.push(rA + k2, rB + k2, rA + kn, rA + kn, rB + k2, rB + kn);
      }
    }
    if (iStart === undefined) {
      var cBot = pos.length / 3;
      pos.push(0, 0, st[0][5]);
      for (var kb = 0; kb < nP; kb++) idx.push(cBot, kb, (kb + 1) % nP);
      var lastR = (nR - 1) * nP, cTop = pos.length / 3;
      pos.push(0, bladeLen, st[i1][5]);
      for (var kt = 0; kt < nP; kt++) idx.push(cTop, lastR + ((kt + 1) % nP), lastR + kt);
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  function buildBlades() {
    var bladeLen = 0.855, rStart = 0.133;
    var mainG = buildBladeGeom(bladeLen), tipG = buildBladeGeom(bladeLen, 10, 11);
    var rootG = lathe([
      [.024, 0], [.041, 0], [.041, .014], [.0365, .018], [.0365, .044],
      [.0355, .048], [.028, .048], [.024, .012], [.024, 0]
    ], 14);
    var recs = [[0.46, 0.027], [0.68, 0.036], [0.8, 0.046]];

    for (var bi = 0; bi < 3; bi++) {
      var ang = BANG[bi], g = new THREE.Group();
      var holder = new THREE.Group(), bRoot = new THREE.Group();
      holder.position.set(TX, HY, HZ);
      holder.rotation.z = ang - HP;
      bRoot.position.set(0, rStart, 0);
      holder.add(bRoot);
      g.add(holder);

      addM(bRoot, mainG, M.bl, 0, 0, 0);
      addM(bRoot, tipG, M.co, 0, 0, 0);
      addM(bRoot, rootG, M.s4, 0, 0, 0);
      cyl(bRoot, 0.0372, 0.0372, 0.02, 14, M.co, 0, 0.032, 0);
      boltRing(bRoot, 0.038, 12, 0.0028, 0.012, false, 'y', 0, 0.008, 0);
      box(bRoot, 0.012, 0.018, 0.008, M.s1, 0, 0.026, 0.037);
      cbox(bRoot, 0.022, 0.03, 0.005, 0.004, M.s3, 0.005, 0.078, 0.035);

      for (var vg = 0; vg < 6; vg++) {
        box(bRoot, 0.003, 0.014, 0.01, M.s2, -0.012 + vg * 0.002, 0.145 + vg * 0.022, 0.024, 0, vg % 2 === 0 ? 0.32 : -0.32, 0);
      }
      for (var ri = 0; ri < recs.length; ri++) {
        cyl(bRoot, 0.0055, 0.0055, 0.014, 8, M.cu, 0.002, recs[ri][0], recs[ri][1], HP, 0, 0);
      }
      cyl(bRoot, 0.004, 0.006, 0.018, 8, M.cu, 0, bladeLen - 0.004, 0.058);
      strut(bRoot, [-0.033, 0.25, 0.007], [-0.015, 0.72, 0.033], 0.0028, 6, M.s1);

      parts.push({ id: 'blade', obj: g, ex: [cos(ang) * 0.38, 0.62 + sin(ang) * 0.38, 0.56] });
    }
  }

  // 2. Cast hub core & streamlined spinner (id = 'hub')
  function buildHub() {
    var gCore = new THREE.Group();
    gCore.position.set(TX, HY, HZ);
    addM(gCore, new THREE.SphereGeometry(0.094, 14, 10), M.s2, 0, 0, 0);

    var rearNeck = lathe([
      [.032, -.078], [.064, -.078], [.064, -.064], [.052, -.06],
      [.052, -.04], [.036, -.04], [.032, -.078]
    ], 16);
    rearNeck.rotateX(HP);
    addM(gCore, rearNeck, M.s3, 0, 0, 0);
    boltRing(gCore, 0.055, 12, 0.0035, 0.016, false, 'z', 0, 0, -0.072);
    cyl(gCore, 0.052, 0.056, 0.018, 12, M.s3, 0, 0, 0.072, HP, 0, 0);
    boltRing(gCore, 0.042, 6, 0.0028, 0.012, false, 'z', 0, 0, 0.08);

    var pitchG = lathe([
      [.028, .078], [.048, .078], [.048, .094], [.052, .098], [.052, .116],
      [.044, .12], [.044, .13], [.028, .13], [.028, .078]
    ], 16);
    for (var i = 0; i < 3; i++) {
      var fg = new THREE.Group();
      fg.rotation.z = BANG[i] - HP;
      addM(fg, pitchG, M.s4, 0, 0, 0);
      tor(fg, 0.049, 0.004, 6, 14, M.s1, 0, 0.107, 0, HP, 0, 0);
      boltRing(fg, 0.047, 12, 0.0028, 0.014, false, 'y', 0, 0.122, 0);
      cyl(fg, 0.014, 0.014, 0.036, 8, M.s1, 0.018, 0.094, 0.014);
      cyl(fg, 0.018, 0.018, 0.01, 10, M.cu, 0, 0.118, 0);
      box(fg, 0.014, 0.072, 0.044, M.s3, 0.068, 0.04, 0, 0, 0, -PI / 3);
      gCore.add(fg);
    }
    parts.push({ id: 'hub', obj: gCore, ex: [0, 0.62, 0.56] });

    var gSpin = new THREE.Group();
    gSpin.position.set(TX, HY, HZ);
    var noseG = lathe([
      [.122, .044], [.132, .044], [.13, .068], [.122, .098], [.108, .13],
      [.088, .162], [.064, .192], [.038, .218], [.016, .235], [0, .242],
      [0, .23], [.034, .208], [.078, .156], [.112, .094], [.122, .044]
    ], 16);
    noseG.rotateX(HP);
    addM(gSpin, noseG, M.bl, 0, 0, 0);
    cyl(gSpin, 0.012, 0.02, 0.012, 12, M.s5, 0, 0, 0.239, HP, 0, 0);
    tor(gSpin, 0.064, 0.003, 6, 14, M.s1, 0, 0, 0.19);

    var rearSpin = lathe([
      [.114, -.104], [.122, -.104], [.128, -.078], [.132, -.044],
      [.122, -.044], [.118, -.078], [.114, -.104]
    ], 16);
    rearSpin.rotateX(HP);
    addM(gSpin, rearSpin, M.bl, 0, 0, 0);
    tor(gSpin, 0.12, 0.004, 6, 16, M.s1, 0, 0, -0.102);

    var cheekA = [PI / 6, PI * 5 / 6, PI * 1.5];
    for (var ci = 0; ci < 3; ci++) {
      var ca = cheekA[ci], sh = new THREE.Shape(), sp = 1.12;
      for (var s = 0; s <= 8; s++) {
        var a = ca - sp * 0.5 + (sp * s) / 8;
        if (s === 0) sh.moveTo(cos(a) * 0.132, sin(a) * 0.132);
        else sh.lineTo(cos(a) * 0.132, sin(a) * 0.132);
      }
      for (var s2 = 8; s2 >= 0; s2--) {
        var a2 = ca - sp * 0.5 + (sp * s2) / 8;
        sh.lineTo(cos(a2) * 0.122, sin(a2) * 0.122);
      }
      sh.closePath();
      addM(gSpin, ext(sh, 0.088, 4), M.bl, 0, 0, 0);
      box(gSpin, 0.008, 0.012, 0.14, M.s3, cos(ca) * 0.129, sin(ca) * 0.129, 0.035, 0, 0, ca);

      var pg = new THREE.Group();
      pg.rotation.z = BANG[ci] - HP;
      tor(pg, 0.044, 0.0065, 8, 14, M.s1, 0, 0.131, 0, HP, 0, 0);
      tor(pg, 0.05, 0.003, 6, 14, M.s5, 0, 0.133, 0, HP, 0, 0);
      gSpin.add(pg);
    }
    parts.push({ id: 'hub', obj: gSpin, ex: [0, 0.62, 1.06] });
  }

  // 3. Nacelle bedplate drivetrain & upper chamfered canopy (id = 'nacelle')
  function buildNacelle() {
    var gLow = new THREE.Group();
    gLow.position.set(TX, 0, TZ);

    var yawG = lathe([
      [.058, .75], [.094, .75], [.094, .764], [.086, .768], [.086, .784],
      [.096, .788], [.096, .798], [.058, .798], [.058, .75]
    ], 16);
    addM(gLow, yawG, M.s2, 0, 0, 0);
    boltRing(gLow, 0.084, 16, 0.0032, 0.016, false, 'y', 0, 0.758, 0);
    for (var gt = 0; gt < 24; gt++) {
      var ga = (TP * gt) / 24;
      box(gLow, 0.009, 0.014, 0.008, M.s5, cos(ga) * 0.09, 0.776, sin(ga) * 0.09, 0, -ga, 0);
    }
    var yawA = [0.65, 2.49, 3.79, 5.63];
    for (var yi = 0; yi < 4; yi++) {
      var yx = cos(yawA[yi]) * 0.072, yz = sin(yawA[yi]) * 0.072;
      cyl(gLow, 0.015, 0.015, 0.052, 8, M.s3, yx, 0.824, yz);
      cyl(gLow, 0.018, 0.018, 0.008, 8, M.s1, yx, 0.802, yz);
      cyl(gLow, 0.011, 0.011, 0.016, 8, M.s5, yx, 0.854, yz);
    }

    cbox(gLow, 0.214, 0.022, 0.456, 0.012, M.s2, 0, 0.809, -0.04);
    for (var sx = -1; sx <= 1; sx += 2) box(gLow, 0.016, 0.03, 0.44, M.s1, sx * 0.088, 0.826, -0.04);
    for (var cz = -0.22; cz <= 0.16; cz += 0.095) box(gLow, 0.172, 0.018, 0.014, M.s3, 0, 0.822, cz);

    var shaftG = lathe([
      [.012, -.02], [.024, -.02], [.024, .03], [.03, .036], [.03, .236],
      [.05, .242], [.05, .258], [.014, .258], [.012, -.02]
    ], 14);
    shaftG.rotateX(HP);
    addM(gLow, shaftG, M.s5, 0, HY, 0);

    var bZs = [0.155, 0.068];
    for (var bi = 0; bi < 2; bi++) {
      var bz = bZs[bi];
      cbox(gLow, 0.118, 0.082, 0.038, 0.01, M.s3, 0, 0.866, bz);
      cyl(gLow, 0.044, 0.044, 0.042, 12, M.s4, 0, HY, bz, HP, 0, 0);
      bolt(gLow, 0.0035, 0.022, false, M.s5, -0.046, 0.905, bz);
      bolt(gLow, 0.0035, 0.022, false, M.s5, 0.046, 0.905, bz);
    }

    cyl(gLow, 0.062, 0.066, 0.088, 12, M.s2, 0, 0.884, -0.012, HP, 0, 0);
    cbox(gLow, 0.14, 0.098, 0.076, 0.014, M.s3, 0, 0.878, -0.02);
    for (var gf = -3; gf <= 3; gf++) box(gLow, 0.148, 0.006, 0.064, M.s1, 0, 0.88 + gf * 0.012, -0.02);

    cyl(gLow, 0.052, 0.052, 0.008, 14, M.s5, 0, HY, -0.078, HP, 0, 0);
    boxes(gLow, [
      [0.022, 0.028, 0.022, M.s1, 0.048, HY, -0.078],
      [0.022, 0.028, 0.022, M.s1, -0.048, HY, -0.078]
    ]);

    cyl(gLow, 0.064, 0.064, 0.076, 14, M.s3, 0, 0.886, -0.145, HP, 0, 0);
    cyl(gLow, 0.042, 0.042, 0.084, 12, M.s1, 0, 0.886, -0.145, HP, 0, 0);
    for (var cw = 0; cw < 12; cw++) {
      var wa = (TP * cw) / 12;
      box(gLow, 0.014, 0.014, 0.082, M.cu, cos(wa) * 0.054, 0.886 + sin(wa) * 0.054, -0.145, 0, 0, wa);
    }
    cbox(gLow, 0.148, 0.086, 0.064, 0.008, M.s2, 0, 0.87, -0.228);
    for (var tb = -1; tb <= 1; tb++) {
      cyl(gLow, 0.007, 0.009, 0.022, 8, M.co, tb * 0.036, 0.922, -0.228);
      box(gLow, 0.007, 0.007, 0.066, M.cu, tb * 0.036, 0.936, -0.194);
    }
    parts.push({ id: 'nacelle', obj: gLow, ex: [0, 0.62, -0.1] });

    var gUp = new THREE.Group();
    gUp.position.set(TX, 0, TZ);
    var wt = 0.014, gz = -0.145;
    for (var sd = -1; sd <= 1; sd += 2) {
      boxes(gUp, [
        [wt, 0.168, 0.484, M.s4, sd * 0.118, 0.915, -0.05],
        [0.024, 0.024, 0.484, M.s3, sd * 0.108, 1.006, -0.05, 0, 0, sd * PI * 0.25],
        [0.024, 0.024, 0.484, M.s3, sd * 0.108, 0.824, -0.05, 0, 0, sd * PI * 0.25],
        [0.008, 0.094, 0.142, M.s1, sd * 0.124, 0.918, gz],
        [0.012, 0.01, 0.148, M.s3, sd * 0.125, 0.964, gz],
        [0.012, 0.01, 0.148, M.s3, sd * 0.125, 0.872, gz]
      ]);
      for (var pz = -0.2; pz <= 0.14; pz += 0.11) box(gUp, 0.006, 0.162, 0.01, M.s1, sd * 0.126, 0.915, pz);
      addLouvers(gUp, 7, sd * 0.128, 0.884, 0.0115, gz, 0.012, 0.005, 0.132, 0, sd * 0.45, M.s5);
    }

    box(gUp, 0.204, wt, 0.484, M.s4, 0, 1.018, -0.05);
    cbox(gUp, 0.236, 0.204, wt, 0.024, M.s3, 0, 0.915, -0.293);
    var frSh = poly([
      [-.118, .822], [-.044, .822], [-.044, .88], [-.036, .908], [-.018, .922],
      [.018, .922], [.036, .908], [.044, .88], [.044, .822], [.118, .822],
      [.118, .996], [.096, 1.018], [-.096, 1.018], [-.118, .996]
    ]);
    addM(gUp, ext(frSh, wt, 6), M.s3, 0, 0, 0.193);
    tor(gUp, 0.044, 0.005, 6, 12, M.s1, 0, HY, 0.2, 0, 0, 0, PI);

    cbox(gUp, 0.186, 0.044, 0.146, 0.01, M.s3, 0, 1.044, -0.175);
    for (var fi = -1; fi <= 1; fi += 2) {
      var fx = fi * 0.044;
      tor(gUp, 0.034, 0.005, 6, 14, M.s1, fx, 1.068, -0.175, HP, 0, 0);
      cyl(gUp, 0.009, 0.009, 0.01, 8, M.s5, fx, 1.064, -0.175);
      for (var fb = 0; fb < 5; fb++) {
        var fba = (TP * fb) / 5;
        box(gUp, 0.026, 0.003, 0.008, M.s4, fx + cos(fba) * 0.016, 1.064, -0.175 + sin(fba) * 0.016, 0.35, -fba, 0);
      }
    }
    box(gUp, 0.148, 0.086, 0.008, M.s1, 0, 0.93, -0.301);
    addLouvers(gUp, 6, 0, 0.896, 0.013, -0.305, 0.138, 0.005, 0.01, 0.45, 0, M.s5);

    boxes(gUp, [
      [0.168, 0.006, 0.2, M.m1, 0, 1.028, 0.055],
      [0.176, 0.005, 0.012, M.co, 0, 1.028, 0.158],
      [0.18, 0.005, 0.005, M.s5, 0, 1.068, 0.15]
    ]);
    cbox(gUp, 0.072, 0.016, 0.072, 0.006, M.s5, -0.026, 1.036, 0.07);
    for (var rs = -1; rs <= 1; rs += 2) {
      boxes(gUp, [
        [0.005, 0.005, 0.184, M.s5, rs * 0.088, 1.068, 0.06],
        [0.005, 0.004, 0.184, M.s5, rs * 0.088, 1.048, 0.06]
      ]);
      for (var rz = -0.03; rz <= 0.16; rz += 0.09) cyl(gUp, 0.003, 0.003, 0.044, 6, M.s5, rs * 0.088, 1.047, rz);
    }

    // Roof meteorological & anemometer mast
    var mz = -0.262;
    cbox(gUp, 0.042, 0.01, 0.042, 0.005, M.s1, 0, 1.03, mz);
    cyl(gUp, 0.006, 0.009, 0.122, 8, M.s5, 0, 1.094, mz);
    struts(gUp, [[[-0.022, 1.032, mz + 0.016], [0, 1.088, mz]], [[0.022, 1.032, mz + 0.016], [0, 1.088, mz]]], 0.003, 6, M.s3);
    cyl(gUp, 0.004, 0.004, 0.118, 6, M.s5, 0, 1.132, mz, 0, 0, HP);
    cyl(gUp, 0.0035, 0.0035, 0.026, 6, M.s3, -0.056, 1.145, mz);
    cyl(gUp, 0.007, 0.007, 0.008, 8, M.s1, -0.056, 1.158, mz);
    var cupG = new THREE.SphereGeometry(0.0065, 8, 6);
    for (var ac = 0; ac < 3; ac++) {
      var aca = (TP * ac) / 3;
      strut(gUp, [-0.056, 1.158, mz], [-0.056 + cos(aca) * 0.02, 1.158, mz + sin(aca) * 0.02], 0.0018, 6, M.s5);
      addM(gUp, cupG, M.s5, -0.056 + cos(aca) * 0.022, 1.158, mz + sin(aca) * 0.022);
    }
    cyl(gUp, 0.0035, 0.0035, 0.026, 6, M.s3, 0.056, 1.145, mz);
    cyl(gUp, 0.0025, 0.0025, 0.036, 6, M.s5, 0.056, 1.158, mz, HP, 0, 0);
    box(gUp, 0.002, 0.016, 0.016, M.s5, 0.056, 1.16, mz - 0.016);
    addM(gUp, new THREE.ConeGeometry(0.005, 0.012, 6), M.s1, 0.056, 1.158, mz + 0.02, HP, 0, 0);
    cyl(gUp, 0.009, 0.011, 0.012, 8, M.s1, 0, 1.158, mz);
    cyl(gUp, 0.007, 0.008, 0.012, 8, M.co, 0, 1.168, mz);
    parts.push({ id: 'nacelle', obj: gUp, ex: [0, 0.98, -0.28] });
  }

  // 4. Conical steel tower - 3 flanged sections (id = 'tower')
  function buildTower() {
    var secs = [
      [-0.22, 0.1, 0.118, 0.102, 0.06, 1, 0],
      [0.104, 0.422, 0.102, 0.087, 0.24, 0, 1],
      [0.426, 0.745, 0.087, 0.072, 0.42, 0, 0]
    ];
    for (var si = 0; si < secs.length; si++) {
      var sc = secs[si], y0 = sc[0], y1 = sc[1], r0 = sc[2], r1 = sc[3];
      var g = new THREE.Group(), h = y1 - y0, ym = (y0 + y1) * 0.5, rm = (r0 + r1) * 0.5;
      var w = 0.012, fl = 0.014;
      g.position.set(TX, 0, TZ);

      var shG = lathe([
        [r0 - w - fl, y0], [r0 + fl, y0], [r0 + fl, y0 + 0.014], [r0, y0 + 0.018],
        [r1, y1 - 0.018], [r1 + fl, y1 - 0.014], [r1 + fl, y1], [r1 - w - fl, y1],
        [r1 - w - fl, y1 - 0.014], [r1 - w, y1 - 0.018], [r0 - w, y0 + 0.018],
        [r0 - w - fl, y0 + 0.014], [r0 - w - fl, y0]
      ], 16);
      addM(g, shG, si % 2 === 0 ? M.s4 : M.s3, 0, 0, 0);
      boltRing(g, r0 + fl * 0.55, 12, 0.0032, 0.016, false, 'y', 0, y0 + 0.012, 0);
      boltRing(g, r1 + fl * 0.55, 12, 0.0032, 0.016, false, 'y', 0, y1 - 0.012, 0);

      for (var wi = 1; wi <= 2; wi++) {
        tor(g, r0 + ((r1 - r0) * wi) / 3 + 0.001, 0.0026, 6, 16, M.s1, 0, y0 + (h * wi) / 3, 0, HP, 0, 0);
      }

      var pR = r0 - w - 0.004, dSh = new THREE.Shape(), hh = new THREE.Path();
      dSh.absarc(0, 0, pR, 0, TP, false);
      hh.moveTo(-0.022, 0.015);
      hh.lineTo(0.022, 0.015);
      hh.lineTo(0.022, pR - 0.014);
      hh.lineTo(-0.022, pR - 0.014);
      hh.closePath();
      dSh.holes.push(hh);
      var dG = ext(dSh, 0.008, 12);
      dG.rotateX(HP);
      addM(g, dG, M.s2, 0, y0 + 0.028, 0);

      addLadder(g, 0, y0 + 0.012, y1 - 0.012, rm - w - 0.016, 0.028, 7, 0.0028, 0.0022, 0);

      var busZ = -(rm - w - 0.016);
      for (var bp = -1; bp <= 1; bp++) cyl(g, 0.004, 0.004, h - 0.016, 6, M.cu, bp * 0.016, ym, busZ);
      boxes(g, [
        [0.052, 0.012, 0.014, M.co, 0, y0 + h * 0.3, busZ],
        [0.052, 0.012, 0.014, M.co, 0, y0 + h * 0.72, busZ]
      ]);

      if (sc[5]) {
        cbox(g, 0.052, 0.098, 0.018, 0.01, M.s1, 0, y0 + 0.078, r0 - 0.002);
        cbox(g, 0.04, 0.084, 0.01, 0.008, M.s5, 0, y0 + 0.078, r0 + 0.005);
        box(g, 0.006, 0.016, 0.008, M.s1, 0.014, y0 + 0.078, r0 + 0.012);
      }
      if (sc[6]) cyl(g, rm + 0.001, rm + 0.004, 0.052, 16, M.co, 0, ym, 0, 0, 0, 0, true);

      parts.push({ id: 'tower', obj: g, ex: [0, sc[4], 0] });
    }
  }

  // 5. Transition piece, platform, railings, boat landing & ladder (id = 'tp')
  function buildTP() {
    var g = new THREE.Group();
    g.position.set(TX, 0, TZ);
    var yB = -0.7, yT = -0.225, rB = 0.132, rT = 0.118;

    addM(g, lathe([
      [.104, yB], [rB + .022, yB], [rB + .022, yB + .018], [rB, yB + .024],
      [rT, yT - .022], [rT + .018, yT - .016], [rT + .018, yT], [.096, yT],
      [.096, yT - .016], [rT - .016, yT - .022], [rB - .016, yB + .024],
      [.104, yB + .018], [.104, yB]
    ], 16), M.s3, 0, 0, 0);

    cyl(g, 0.125, 0.133, 0.285, 16, M.co, 0, -0.525, 0, 0, 0, 0, true);
    tor(g, 0.133, 0.0035, 6, 16, M.s1, 0, -0.668, 0, HP, 0, 0);
    tor(g, 0.125, 0.0035, 6, 16, M.s1, 0, -0.382, 0, HP, 0, 0);
    boltRing(g, rB + 0.012, 16, 0.0036, 0.02, false, 'y', 0, yB + 0.016, 0);
    boltRing(g, rT + 0.01, 16, 0.0034, 0.018, false, 'y', 0, yT - 0.014, 0);
    gussets(g, rB, rB + 0.021, 0.044, 0.008, 8, yB + 0.018, 1, M.s2, 0, 0);
    gussets(g, rT, rT + 0.017, 0.038, 0.007, 8, yT - 0.016, -1, M.s2, 0, 0);

    var dY = -0.355, rOut = 0.262, rIn = 0.124, oct = [];
    for (var oi = 0; oi < 12; oi++) {
      var oa = (TP * oi) / 12 + PI / 12;
      oct.push([cos(oa) * rOut, sin(oa) * rOut]);
    }
    var dSh = poly(oct), tpH = new THREE.Path();
    tpH.absarc(0, 0, rIn, 0, TP, true);
    dSh.holes.push(tpH);
    var pG = ext(dSh, 0.018, 12);
    pG.rotateX(HP);
    addM(g, pG, M.s2, 0, dY, 0);

    for (var gr = 0; gr < 16; gr++) {
      var ga = (TP * gr) / 16, gm = (rIn + rOut) * 0.5;
      box(g, rOut - rIn - 0.014, 0.006, 0.007, M.s4, cos(ga) * gm, dY + 0.011, sin(ga) * gm, 0, -ga, 0);
    }
    gussets(g, rIn + 0.004, rOut - 0.014, 0.105, 0.01, 8, dY - 0.009, -1, M.s1, 0, 0);

    var rRail = rOut - 0.01, rH = 0.092, pPts = [];
    for (var pi = 0; pi < 12; pi++) {
      var pa = (TP * pi) / 12 + PI / 12, px = cos(pa) * rRail, pz = sin(pa) * rRail;
      pPts.push([px, pz]);
      cyl(g, 0.004, 0.004, rH, 6, M.s5, px, dY + 0.009 + rH * 0.5, pz);
      box(g, 0.014, 0.008, 0.014, M.s1, px, dY + 0.011, pz);
    }
    addRailLoop(g, pPts, dY + 0.098, dY + 0.056, dY + 0.018, 2, 0.0038, 0.0032);

    // Single vermilion accent in the entire model: lifebuoy ring on front-right handrail
    var lbA = PI * 0.25, lbR = rRail + 0.014;
    box(g, 0.014, 0.048, 0.012, M.s1, cos(lbA) * (rRail + 0.004), dY + 0.062, sin(lbA) * (rRail + 0.004), 0, -lbA, 0);
    tor(g, 0.03, 0.0085, 8, 14, M.red, cos(lbA) * lbR, dY + 0.064, sin(lbA) * lbR, 0, HP - lbA, 0);

    cboxes(g, [
      [0.046, 0.076, 0.018, 0.008, M.s1, -0.092, dY + 0.052, 0.084, 0, -PI * 0.28, 0],
      [0.056, 0.074, 0.038, 0.006, M.s3, -0.042, dY + 0.046, -0.184],
      [0.014, 0.016, 0.01, 0.003, M.s5, -0.278, dY + 0.108, 0.188]
    ]);
    box(g, 0.044, 0.008, 0.008, M.s1, -0.042, dY + 0.064, -0.163);
    var cx = -0.172, cz = 0.118;
    cyl(g, 0.014, 0.018, 0.086, 8, M.s2, cx, dY + 0.052, cz);
    cyl(g, 0.019, 0.019, 0.01, 8, M.s5, cx, dY + 0.096, cz);
    strut(g, [cx, dY + 0.098, cz], [cx - 0.052, dY + 0.168, cz + 0.034], 0.009, 6, M.s4);
    strut(g, [cx - 0.052, dY + 0.168, cz + 0.034], [cx - 0.11, dY + 0.158, cz + 0.072], 0.007, 6, M.s4);
    cyl(g, 0.0022, 0.0022, 0.044, 6, M.s1, cx - 0.106, dY + 0.134, cz + 0.07);

    // Boat landing twin fender piles & caged access ladder
    var bZ = 0.252, fTop = dY + 0.005, fBot = SEA_Y + 0.016, fMid = (fTop + fBot) * 0.5, fH = fTop - fBot;
    var capG = new THREE.SphereGeometry(0.014, 8, 6), armYs = [-0.415, -0.565, -0.715];
    for (var fx = -1; fx <= 1; fx += 2) {
      var xF = fx * 0.066;
      cyl(g, 0.014, 0.014, fH, 10, M.s2, xF, fMid, bZ);
      addM(g, capG, M.s5, xF, fTop, bZ);
      cyl(g, 0.015, 0.011, 0.014, 8, M.s1, xF, fBot + 0.005, bZ);
      for (var ai = 0; ai < 3; ai++) {
        strut(g, [xF, armYs[ai], bZ], [xF * 0.72, armYs[ai], 0.118], 0.0085, 8, M.s3);
        cyl(g, 0.017, 0.017, 0.012, 8, M.s1, xF, armYs[ai], bZ);
      }
      struts(g, [
        [[xF, -0.565, bZ], [xF * 0.72, -0.465, 0.118]],
        [[xF, -0.715, bZ], [xF * 0.72, -0.615, 0.118]]
      ], 0.0065, 6, M.s4);
    }
    var ladZ = bZ - 0.022;
    addLadder(g, 0, fBot, fTop, ladZ, 0.044, 12, 0.0038, 0.0026, 0.082);
    for (var ci = 0; ci < 4; ci++) tor(g, 0.032, 0.0028, 6, 10, M.s4, 0, -0.395 - ci * 0.07, ladZ + 0.004, HP, 0, 0, PI);
    for (var cs = -1; cs <= 1; cs++) {
      var ca = HP + cs * 0.65;
      cyl(g, 0.0022, 0.0022, 0.214, 6, M.s4, cos(ca) * 0.032, -0.5, ladZ + 0.004 + sin(ca) * 0.032);
    }
    parts.push({ id: 'tp', obj: g, ex: [-0.12, -0.14, 0.12] });
  }

  // 6. Monopile shaft, semi-transparent sea surface & layered seabed (id = 'monopile')
  function buildMonopile() {
    var gPile = new THREE.Group();
    gPile.position.set(TX, 0, TZ);
    var pB = -1.82, pT = -0.705, rO = 0.14, rI = 0.118;
    addM(gPile, lathe([
      [rI + .008, pB], [rO - .006, pB], [rO, pB + .018], [rO, -1.56], [rO - .002, -1.2],
      [rO - .004, pT - .024], [rO + .018, pT - .018], [rO + .018, pT], [rI - .01, pT],
      [rI - .01, pT - .018], [rI, pT - .024], [rI, pB + .018], [rI + .008, pB]
    ], 16), M.s2, 0, 0, 0);
    boltRing(gPile, rO + 0.008, 16, 0.0036, 0.02, false, 'y', 0, pT - 0.014, 0);
    gussets(gPile, rO - 0.003, rO + 0.017, 0.044, 0.008, 8, pT - 0.018, -1, M.s3, 0, 0);

    for (var wi = 0; wi < 4; wi++) tor(gPile, rO + 0.001, 0.0028, 6, 16, M.s1, 0, -0.96 - wi * 0.22, 0, HP, 0, 0);

    var anYs = [-1.06, -1.32];
    for (var ayi = 0; ayi < 2; ayi++) {
      var ay = anYs[ayi];
      tor(gPile, rO + 0.002, 0.0035, 6, 16, M.s3, 0, ay + 0.044, 0, HP, 0, 0);
      tor(gPile, rO + 0.002, 0.0035, 6, 16, M.s3, 0, ay - 0.044, 0, HP, 0, 0);
      for (var ai = 0; ai < 6; ai++) {
        var aa = (TP * ai) / 6 + PI / 6, cA = cos(aa), sA = sin(aa);
        box(gPile, 0.01, 0.104, 0.014, M.s5, cA * (rO + 0.015), ay, sA * (rO + 0.015), 0, -aa, 0);
        box(gPile, 0.016, 0.007, 0.008, M.s1, cA * (rO + 0.007), ay + 0.042, sA * (rO + 0.007), 0, -aa, 0);
        box(gPile, 0.016, 0.007, 0.008, M.s1, cA * (rO + 0.007), ay - 0.042, sA * (rO + 0.007), 0, -aa, 0);
      }
    }
    for (var sz = -1; sz <= 1; sz += 2) {
      cyl(gPile, 0.022, 0.024, 0.036, 10, M.s3, 0, -0.87, sz * (rO + 0.012), HP, 0, 0);
      cyl(gPile, 0.027, 0.027, 0.009, 10, M.s5, 0, -0.87, sz * (rO + 0.028), HP, 0, 0);
    }
    parts.push({ id: 'monopile', obj: gPile, ex: [-0.12, -0.3, -0.1] });

    // Sea surface cutaway plate
    var gSea = new THREE.Group(), seaH = [[TX, TZ, 0.148], [TX + 0.18, TZ, 0.024], [OX - 0.186, OZ, 0.02]];
    var bedH = [[TX, TZ, 0.148]];
    for (var hi = 0; hi < 4; hi++) {
      seaH.push([OX + CORNERS[hi][0] * 0.162, OZ + CORNERS[hi][1] * 0.145, 0.028]);
      bedH.push([OX + CORNERS[hi][0] * 0.192, OZ + CORNERS[hi][1] * 0.172, 0.03]);
    }
    addM(gSea, holedSlab(SX0, SX1, SZ0, SZ1, 0.04, seaH, 0.022), M.sea, 0, SEA_Y, 0);
    var waves = [
      [-1.12, 0.42, 0.62, 0.035], [-0.08, 0.48, 0.74, 0.03], [0.58, 0.34, 0.68, 0.034],
      [-0.95, -0.46, 0.58, 0.032], [0.16, -0.42, 0.66, 0.03], [0.64, -0.58, 0.52, 0.028]
    ];
    for (var wvi = 0; wvi < waves.length; wvi++) {
      var ws = waves[wvi];
      cbox(gSea, ws[2], 0.008, ws[3], 0.004, M.sea, ws[0], SEA_Y + 0.015, ws[1]);
    }
    boxes(gSea, [
      [SX1 - SX0 - 0.08, 0.006, 0.008, M.s4, 0, SEA_Y, SZ1 + 0.003],
      [SX1 - SX0 - 0.08, 0.006, 0.008, M.s4, 0, SEA_Y, SZ0 - 0.003]
    ]);
    parts.push({ id: 'monopile', obj: gSea, ex: [0, -0.16, -0.28] });

    // Layered seabed cutaway slab
    var gBed = new THREE.Group();
    var strata = [[0.07, -1.595, M.m4], [0.195, -1.7275, M.m3], [0.02, -1.835, M.m2]];
    for (var st = 0; st < 3; st++) {
      addM(gBed, holedSlab(SX0, SX1, SZ0, SZ1, 0.04, bedH, strata[st][0]), strata[st][2], 0, strata[st][1], 0);
    }
    var rips = [
      [-1.24, 0.44, 0.42, 0.044], [-1.18, -0.46, 0.46, 0.042], [0.12, -0.56, 0.54, 0.04],
      [0.54, -0.62, 0.48, 0.038], [1.26, 0.48, 0.44, 0.044], [-0.08, 0.62, 0.42, 0.038]
    ];
    for (var rpi = 0; rpi < rips.length; rpi++) {
      var rp = rips[rpi];
      cbox(gBed, rp[2], 0.012, rp[3], 0.006, M.m4, rp[0], MUD_Y + 0.005, rp[1], 0, 0.18, 0);
    }
    for (var ti = -1.4; ti <= 1.41; ti += 0.7) box(gBed, 0.008, 0.255, 0.008, M.s2, ti, -1.7, SZ1 + 0.003);
    parts.push({ id: 'monopile', obj: gBed, ex: [0, -0.74, 0] });
  }

  // 7. Seabed scour protection armor rock ring (id = 'scour')
  function buildScour() {
    var g = new THREE.Group();
    g.position.set(TX, MUD_Y, TZ);
    addM(g, lathe([[.152, 0], [.415, 0], [.39, .011], [.24, .016], [.156, .015], [.152, 0]], 16), M.m2, 0, 0.001, 0);

    var rMats = [M.m1, M.m2, M.m3];
    var rings = [
      { n: 14, a0: 0.12, skip: 0.44, r0: 0.215, dr: 0.048, sx: [0.036, 0.02], sy: [0.024, 0.016], sz: [0.034, 0.018], yb: 0.014, yf: 0.72, sd: 1, mo: 0, g: new THREE.DodecahedronGeometry(1, 0) },
      { n: 18, a0: 0.22, skip: 0.42, r0: 0.305, dr: 0.068, sx: [0.03, 0.018], sy: [0.018, 0.012], sz: [0.028, 0.016], yb: 0.008, yf: 0.68, sd: 40, mo: 1, g: new THREE.IcosahedronGeometry(1, 0) }
    ];
    for (var ri = 0; ri < 2; ri++) {
      var rg = rings[ri];
      for (var i = 0; i < rg.n; i++) {
        var ang = (TP * i) / rg.n + rg.a0;
        if (Math.abs(Math.atan2(sin(ang), cos(ang))) < rg.skip) continue;
        var r = rg.r0 + rnd(i * 3.7 + rg.sd) * rg.dr;
        var sx = rg.sx[0] + rnd(i * 5.9 + rg.sd + 2) * rg.sx[1];
        var sy = rg.sy[0] + rnd(i * 7.3 + rg.sd + 5) * rg.sy[1];
        var sz = rg.sz[0] + rnd(i * 2.9 + rg.sd + 9) * rg.sz[1];
        var m = addM(g, rg.g, rMats[(i + rg.mo) % 3], cos(ang) * r, rg.yb + sy * rg.yf, sin(ang) * r, rnd(i + rg.sd + 11) * 3, rnd(i + rg.sd + 23) * 3, rnd(i + rg.sd + 37) * 3);
        m.scale.set(sx, sy, sz);
      }
    }
    for (var cs = -1; cs <= 1; cs += 2) cbox(g, 0.145, 0.028, 0.036, 0.006, M.m3, 0.295, 0.022, cs * 0.068);
    parts.push({ id: 'scour', obj: g, ex: [-0.12, -0.58, 0.52] });
  }

  // 8. Array subsea cable & J-tube with exposed copper cores (id = 'cable')
  function buildCable() {
    var jtX = TX + 0.18, gJT = new THREE.Group();
    tubePath(gJT, [
      [jtX, -0.375, TZ], [jtX, -0.78, TZ], [jtX, -1.24, TZ], [jtX, -1.39, TZ],
      [jtX + 0.03, -1.472, TZ], [jtX + 0.095, -1.515, TZ], [jtX + 0.172, -1.522, TZ]
    ], 28, 0.0175, 10, M.s3, 0.45);
    cyl(gJT, 0.034, 0.034, 0.012, 12, M.s2, jtX, -0.38, TZ);
    boltRing(gJT, 0.026, 6, 0.0026, 0.014, false, 'y', jtX, -0.378, TZ);
    addM(gJT, lathe([[.018, 0], [.028, 0], [.022, .044], [.018, .044], [.018, 0]], 12), M.co, jtX, -0.428, TZ);

    var clYs = [-0.52, -0.94, -1.16, -1.36];
    for (var ci = 0; ci < 4; ci++) {
      var cy = clYs[ci];
      cyl(gJT, 0.023, 0.023, 0.022, 10, M.s1, jtX, cy, TZ);
      box(gJT, 0.042, 0.022, 0.02, M.s2, jtX - 0.022, cy, TZ);
      box(gJT, 0.008, 0.044, 0.036, M.s4, jtX - 0.038, cy, TZ);
      bolt(gJT, 0.0026, 0.026, true, M.s5, jtX + 0.018, cy, 0.016, HP, 0, 0);
      bolt(gJT, 0.0026, 0.026, true, M.s5, jtX + 0.018, cy, -0.016, HP, 0, 0);
    }
    var bellG = lathe([
      [.016, 0], [.022, 0], [.024, .012], [.032, .024], [.04, .032],
      [.036, .036], [.024, .022], [.016, .008], [.016, 0]
    ], 14);
    bellG.rotateZ(-HP);
    addM(gJT, bellG, M.s5, jtX + 0.168, -1.522, TZ);
    strut(gJT, [jtX - 0.022, -1.44, TZ], [jtX + 0.14, -1.52, TZ], 0.006, 6, M.s2);
    parts.push({ id: 'cable', obj: gJT, ex: [0.22, -0.32, 0.64] });

    var gCab = new THREE.Group(), cabY = MUD_Y + 0.024, cabR = 0.016;
    for (var vi = 0; vi < 5; vi++) {
      cyl(gCab, 0.019, 0.021, 0.018, 10, M.co, -0.248 + vi * 0.024, -1.524 - vi * 0.0025, vi * 0.008, 0, -0.28, HP);
    }
    tubePath(gCab, [[-0.248, -1.524, 0], [-0.08, cabY, 0.055], [0.095, cabY, 0.185], [0.24, cabY, 0.24]], 22, cabR, 10, M.m1, 0.4);

    // Mid-span stepped cutaway exposing armor strands, ochre XLPE & copper conductors
    var cwX0 = 0.24, cwX1 = 0.46, cwZ = 0.24, cwM = 0.35;
    cyl(gCab, 0.0185, 0.0185, 0.024, 10, M.s3, cwX0 + 0.012, cabY, cwZ, 0, 0, HP);
    cyl(gCab, 0.0185, 0.0185, 0.024, 10, M.s3, cwX1 - 0.012, cabY, cwZ, 0, 0, HP);
    for (var aw = 0; aw < 10; aw++) {
      var awa = (TP * aw) / 10, ay = cabY + cos(awa) * 0.0145, az = cwZ + sin(awa) * 0.0145;
      cyl(gCab, 0.0022, 0.0022, 0.036, 6, M.s5, cwX0 + 0.036, ay, az, 0, 0, HP);
      cyl(gCab, 0.0022, 0.0022, 0.036, 6, M.s5, cwX1 - 0.036, ay, az, 0, 0, HP);
    }
    for (var ph = 0; ph < 3; ph++) {
      var pha = (TP * ph) / 3 + PI / 6, py = cabY + cos(pha) * 0.0068, pz = cwZ + sin(pha) * 0.0068;
      cyl(gCab, 0.0056, 0.0056, 0.142, 8, M.co, cwM, py, pz, 0, 0, HP);
      cyl(gCab, 0.004, 0.004, 0.082, 8, M.cu, cwM, py, pz, 0, 0, HP);
    }
    cyl(gCab, 0.002, 0.002, 0.15, 6, M.s5, cwM, cabY, cwZ, 0, 0, HP);

    tubePath(gCab, [[0.46, cabY, 0.24], [0.61, cabY, 0.175], [0.75, cabY, 0.025], [0.865, cabY, -0.175], [0.938, -1.522, -0.26]], 28, cabR, 10, M.m1, 0.4);

    // Articulated concrete mattress saddles
    var mats = [[-0.04, 0.08, -0.58], [0.13, 0.2, -0.36], [0.71, 0.07, 0.85], [0.83, -0.12, 0.96]];
    for (var mi = 0; mi < 4; mi++) {
      var mp = mats[mi], mg = new THREE.Group();
      mg.position.set(mp[0], MUD_Y + 0.014, mp[1]);
      mg.rotation.y = mp[2];
      for (var bx = -1; bx <= 1; bx++) cbox(mg, 0.024, 0.016, 0.082, 0.004, M.m3, bx * 0.028, 0.012, 0);
      boxes(mg, [[0.086, 0.005, 0.012, M.s2, 0, 0.021, 0.026], [0.086, 0.005, 0.012, M.s2, 0, 0.021, -0.026]]);
      gCab.add(mg);
    }

    // Bolted branch joint housing & hero cross-section stub facing viewer
    var jx = 0.6, jz = 0.18;
    cboxes(gCab, [
      [0.078, 0.046, 0.078, 0.01, M.s2, jx, cabY + 0.004, jz],
      [0.086, 0.01, 0.086, 0.008, M.s4, jx, cabY + 0.028, jz]
    ]);
    for (var jb = 0; jb < 4; jb++) bolt(gCab, 0.0028, 0.014, false, M.s5, jx + CORNERS[jb][0] * 0.032, cabY + 0.034, jz + CORNERS[jb][1] * 0.032);
    tubePath(gCab, [[jx, cabY, jz + 0.034], [0.56, cabY, 0.36], [0.5, cabY, 0.51], [0.5, cabY, 0.61]], 16, cabR, 10, M.m1, 0.4);

    var tipX = 0.5, tipZ = 0.61;
    cyl(gCab, 0.019, 0.019, 0.022, 12, M.s3, tipX, cabY, tipZ + 0.01, HP, 0, 0);
    cyl(gCab, 0.0135, 0.0135, 0.03, 10, M.s1, tipX, cabY, tipZ + 0.034, HP, 0, 0);
    for (var tw = 0; tw < 12; tw++) {
      var twa = (TP * tw) / 12;
      cyl(gCab, 0.0023, 0.0023, 0.038, 6, M.s5, tipX + cos(twa) * 0.0155, cabY + sin(twa) * 0.0155, tipZ + 0.036, HP, 0, 0);
    }
    for (var tp = 0; tp < 3; tp++) {
      var tpa = (TP * tp) / 3 + HP, tpx = tipX + cos(tpa) * 0.0072, tpy = cabY + sin(tpa) * 0.0072;
      cyl(gCab, 0.006, 0.006, 0.056, 8, M.co, tpx, tpy, tipZ + 0.058, HP, 0, 0);
      cyl(gCab, 0.0044, 0.0044, 0.044, 8, M.cu, tpx, tpy, tipZ + 0.094, HP, 0, 0);
      cyl(gCab, 0.0018, 0.0018, 0.014, 6, M.cu, tpx + 0.002, tpy + 0.001, tipZ + 0.118, HP, 0, 0);
      cyl(gCab, 0.0018, 0.0018, 0.014, 6, M.cu, tpx - 0.002, tpy - 0.001, tipZ + 0.118, HP, 0, 0);
    }
    parts.push({ id: 'cable', obj: gCab, ex: [0.22, -0.5, 0.64] });
  }

  // 9. Remote offshore substation - jacket & topside module (id = 'osp')
  function ospPt(sx, sz, y) {
    var t = Math.max(0, Math.min(1, (y - MUD_Y) / (-0.52 - MUD_Y)));
    return [OX + sx * (0.192 - t * 0.04), y, OZ + sz * (0.172 - t * 0.036)];
  }

  function buildOSP() {
    var gJac = new THREE.Group();
    for (var ci = 0; ci < 4; ci++) {
      var sx = CORNERS[ci][0], sz = CORNERS[ci][1];
      var pM = ospPt(sx, sz, MUD_Y), pT = ospPt(sx, sz, -0.52), pA = ospPt(sx, sz, -1.26);
      strut(gJac, pM, pT, 0.019, 10, M.s3);
      cyl(gJac, 0.024, 0.024, 0.24, 10, M.s2, pM[0], MUD_Y - 0.12, pM[2]);
      cbox(gJac, 0.096, 0.014, 0.096, 0.012, M.s1, pM[0], MUD_Y + 0.008, pM[2]);
      cyl(gJac, 0.032, 0.036, 0.048, 10, M.s4, pM[0], MUD_Y + 0.036, pM[2]);
      boltRing(gJac, 0.038, 6, 0.0024, 0.014, false, 'y', pM[0], MUD_Y + 0.016, pM[2]);
      cyl(gJac, 0.03, 0.026, 0.018, 10, M.s5, pT[0], pT[1] - 0.009, pT[2]);
      boltRing(gJac, 0.024, 6, 0.0024, 0.012, false, 'y', pT[0], pT[1] - 0.005, pT[2]);
      box(gJac, 0.008, 0.072, 0.01, M.s5, pA[0] + sx * 0.024, pA[1], pA[2] + sz * 0.01);
    }

    var tiers = [-1.5, -1.16, -0.82, -0.73, -0.55];
    for (var ti = 0; ti < 5; ti++) {
      var ty = tiers[ti];
      for (var ei = 0; ei < 4; ei++) {
        var cA = CORNERS[ei], cB = CORNERS[(ei + 1) % 4], pn = ospPt(cA[0], cA[1], ty);
        strut(gJac, pn, ospPt(cB[0], cB[1], ty), 0.011, 8, M.s4);
        cyl(gJac, 0.023, 0.023, 0.028, 10, M.s1, pn[0], pn[1], pn[2]);
      }
    }
    var xBays = [[-1.5, -1.16], [-1.16, -0.82], [-0.73, -0.55]];
    for (var bi = 0; bi < 3; bi++) {
      var yA = xBays[bi][0], yB = xBays[bi][1];
      for (var fi = 0; fi < 4; fi++) {
        var fA = CORNERS[fi], fB = CORNERS[(fi + 1) % 4];
        strut(gJac, ospPt(fA[0], fA[1], yA), ospPt(fB[0], fB[1], yB), 0.0095, 8, M.s2);
        strut(gJac, ospPt(fB[0], fB[1], yA), ospPt(fA[0], fA[1], yB), 0.0095, 8, M.s2);
      }
    }

    var ojtX = OX - 0.186;
    tubePath(gJac, [[ojtX, -0.525, OZ], [ojtX, -0.96, OZ], [ojtX, -1.44, OZ], [ojtX - 0.008, -1.522, OZ]], 16, 0.013, 8, M.s5, 0.4);
    cyl(gJac, 0.024, 0.015, 0.022, 10, M.s5, ojtX - 0.012, -1.522, OZ, 0, 0, HP);
    var oCl = [-0.66, -1.04, -1.36];
    for (var oci = 0; oci < 3; oci++) box(gJac, 0.036, 0.014, 0.022, M.s1, ojtX + 0.016, oCl[oci], OZ);

    var olZ = OZ + 0.168;
    for (var olx = -1; olx <= 1; olx += 2) {
      var px = OX + olx * 0.034;
      cyl(gJac, 0.008, 0.008, 0.215, 8, M.s5, px, -0.642, olZ);
      struts(gJac, [[[px, -0.56, olZ], [px, -0.56, OZ + 0.136]], [[px, -0.72, olZ], [px, -0.72, OZ + 0.145]]], 0.006, 6, M.s3);
    }
    for (var or = 0; or < 6; or++) cyl(gJac, 0.0025, 0.0025, 0.068, 6, M.s5, OX, -0.73 + or * 0.034, olZ - 0.006, 0, 0, HP);
    parts.push({ id: 'osp', obj: gJac, ex: [0.68, -0.26, -0.32] });

    // OSP Topside module
    var gTop = new THREE.Group();
    gTop.position.set(OX, -0.515, OZ);
    var dW = 0.5, dD = 0.42;
    cboxes(gTop, [
      [dW, 0.022, dD, 0.016, M.s2, 0, 0.032, 0],
      [0.305, 0.212, 0.33, 0.016, M.s4, 0.055, 0.149, -0.01],
      [0.318, 0.014, 0.342, 0.016, M.s3, 0.055, 0.258, -0.01],
      [0.044, 0.072, 0.01, 0.005, M.s2, -0.028, 0.088, 0.158],
      [0.095, 0.042, 0.078, 0.006, M.s3, -0.028, 0.285, 0.052],
      [0.082, 0.036, 0.068, 0.006, M.s3, -0.028, 0.282, -0.062]
    ]);
    for (var cs = 0; cs < 4; cs++) cyl(gTop, 0.026, 0.03, 0.024, 10, M.s3, CORNERS[cs][0] * 0.152, 0.012, CORNERS[cs][1] * 0.136);
    for (var ib = -1; ib <= 1; ib++) {
      box(gTop, 0.014, 0.02, dD - 0.03, M.s1, ib * 0.152, 0.014, 0);
      box(gTop, dW - 0.03, 0.02, 0.014, M.s1, 0, 0.014, ib * 0.136);
    }

    boxes(gTop, [
      [0.312, 0.01, 0.336, M.s1, 0.055, 0.15, -0.01],
      [0.112, 0.054, 0.008, M.s1, 0.105, 0.2, 0.157],
      [0.006, 0.014, 0.006, M.s5, -0.014, 0.088, 0.164],
      [0.125, 0.145, 0.01, M.s3, -0.168, 0.116, 0]
    ]);
    for (var wr = -0.06; wr <= 0.181; wr += 0.06) box(gTop, 0.008, 0.204, 0.338, M.s3, wr, 0.149, -0.01);
    addLouvers(gTop, 5, 0.105, 0.18, 0.01, 0.16, 0.104, 0.004, 0.01, 0.4, 0, M.s5);

    struts(gTop, [[[-0.075, 0.045, 0.184], [0.065, 0.152, 0.184]], [[-0.075, 0.045, 0.168], [0.065, 0.152, 0.168]]], 0.004, 6, M.s5);
    for (var st = 0; st < 7; st++) {
      var sf = (st + 0.5) / 7;
      box(gTop, 0.014, 0.004, 0.018, M.s4, -0.075 + sf * 0.14, 0.045 + sf * 0.107, 0.176);
    }

    // Twin HV power transformers with ochre bushings & copper HV busbars
    var bushG = lathe([[.005, 0], [.008, .004], [.005, .01], [.009, .015], [.005, .021], [.009, .026], [.005, .032], [0, .034]], 8);
    for (var tx = -1; tx <= 1; tx += 2) {
      var tzP = tx * 0.088;
      cbox(gTop, 0.104, 0.108, 0.118, 0.008, M.s2, -0.168, 0.097, tzP);
      for (var fn = -2; fn <= 2; fn++) box(gTop, 0.012, 0.084, 0.008, M.s3, -0.224, 0.097, tzP + fn * 0.022);
      cyl(gTop, 0.014, 0.014, 0.072, 8, M.s4, -0.195, 0.168, tzP, HP, 0, 0);
      for (var ph = -1; ph <= 1; ph++) {
        var bzP = tzP + ph * 0.03;
        addM(gTop, bushG, M.co, -0.152, 0.151, bzP);
        cyl(gTop, 0.0035, 0.0035, 0.016, 6, M.cu, -0.152, 0.19, bzP);
        strut(gTop, [-0.152, 0.196, bzP], [-0.096, 0.196, bzP], 0.0035, 6, M.cu);
      }
    }

    var rC = [[-0.242, -0.202], [0.242, -0.202], [0.242, 0.202], [-0.242, 0.202]];
    addRailLoop(gTop, rC, 0.088, 0.064, null, -1, 0.0028, 0.0024);
    for (var re = 0; re < 4; re++) {
      var a = rC[re], b = rC[(re + 1) % 4];
      for (var sp = 0; sp < 3; sp++) {
        var f = sp / 3;
        cyl(gTop, 0.0026, 0.0026, 0.048, 6, M.s5, a[0] + (b[0] - a[0]) * f, 0.066, a[1] + (b[1] - a[1]) * f);
      }
    }

    // Cantilevered octagonal helideck
    var hx = 0.21, hy = 0.298, hz = 0.128;
    cyl(gTop, 0.148, 0.142, 0.016, 8, M.s3, hx, hy, hz, 0, PI / 8, 0);
    cyl(gTop, 0.134, 0.134, 0.004, 8, M.m1, hx, hy + 0.009, hz, 0, PI / 8, 0);
    tor(gTop, 0.092, 0.004, 6, 16, M.co, hx, hy + 0.011, hz, HP, 0, 0);
    tor(gTop, 0.158, 0.0032, 6, 8, M.s5, hx, hy + 0.004, hz, HP, 0, PI / 8);
    boxes(gTop, [
      [0.01, 0.004, 0.064, M.s5, hx - 0.022, hy + 0.011, hz],
      [0.01, 0.004, 0.064, M.s5, hx + 0.022, hy + 0.011, hz],
      [0.048, 0.004, 0.01, M.s5, hx, hy + 0.011, hz]
    ]);
    struts(gTop, [
      [[0.18, 0.256, 0.08], [hx + 0.09, hy - 0.006, hz + 0.08]],
      [[0.18, 0.256, 0.15], [hx + 0.1, hy - 0.006, hz - 0.04]],
      [[0.1, 0.256, 0.15], [hx - 0.02, hy - 0.006, hz + 0.1]],
      [[0.16, 0.185, 0.15], [hx + 0.08, hy - 0.006, hz + 0.08]]
    ], 0.007, 6, M.s1);

    // Pedestal offshore deck crane & roof HVAC fan ring
    var crx = 0.155, crz = -0.145;
    cyl(gTop, 0.018, 0.022, 0.072, 10, M.s2, crx, 0.298, crz);
    cbox(gTop, 0.052, 0.044, 0.046, 0.006, M.s4, crx, 0.348, crz);
    strut(gTop, [crx, 0.354, crz], [crx - 0.165, 0.448, crz - 0.045], 0.0085, 6, M.s5);
    strut(gTop, [crx, 0.376, crz], [crx - 0.16, 0.446, crz - 0.044], 0.003, 6, M.s1);
    cyl(gTop, 0.0022, 0.0022, 0.064, 6, M.s1, crx - 0.162, 0.412, crz - 0.044);
    box(gTop, 0.012, 0.014, 0.01, M.s5, crx - 0.162, 0.378, crz - 0.044);
    tor(gTop, 0.022, 0.004, 6, 10, M.s1, -0.028, 0.308, 0.052, HP, 0, 0);

    // Tapered comms & radar lattice mast
    var cmx = -0.052, cmz = -0.128;
    for (var ml = 0; ml < 4; ml++) {
      var lx = CORNERS[ml][0], lz = CORNERS[ml][1];
      strut(gTop, [cmx + lx * 0.024, 0.264, cmz + lz * 0.024], [cmx + lx * 0.007, 0.468, cmz + lz * 0.007], 0.0032, 6, M.s5);
    }
    var mR = [[0.32, 0.019], [0.39, 0.013], [0.46, 0.008]];
    for (var mr = 0; mr < 3; mr++) box(gTop, mR[mr][1] * 2.1, 0.005, mR[mr][1] * 2.1, M.s3, cmx, mR[mr][0], cmz);
    cyl(gTop, 0.003, 0.004, 0.044, 6, M.s5, cmx, 0.486, cmz);
    box(gTop, 0.068, 0.007, 0.01, M.s5, cmx, 0.474, cmz);
    cyl(gTop, 0.018, 0.006, 0.012, 10, M.s4, cmx - 0.022, 0.418, cmz + 0.016, 0.3, 0, HP);
    parts.push({ id: 'osp', obj: gTop, ex: [0.68, 0.26, -0.32] });
  }

  buildBlades();
  buildHub();
  buildNacelle();
  buildTower();
  buildTP();
  buildMonopile();
  buildScour();
  buildCable();
  buildOSP();

  return parts;
};
