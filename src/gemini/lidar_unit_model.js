window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.lidar_unit = function (THREE) {
  'use strict';

  var T = THREE, parts = [];
  var W = 3.28, D = 2.36, WIN_TILT = 0.18;
  var MOT_X = 0.10, MOT_Z = 0.26, WIN_CY = -0.01, WIN_CZ = 1.095;
  var PI = Math.PI, PI2 = PI * 2, HP = PI / 2;
  var cos = Math.cos, sin = Math.sin;

  function M(col, met, rgh, ex) {
    var o = { color: col, metalness: met, roughness: rgh };
    if (ex) { for (var k in ex) o[k] = ex[k]; }
    return new T.MeshStandardMaterial(o);
  }

  var mC = M(0x2b313a, 0.58, 0.46), mCD = M(0x21262e, 0.52, 0.52);
  var mAl = M(0xb2bcc6, 0.85, 0.27), mAn = M(0x1b1f26, 0.46, 0.50);
  var mTi = M(0x4b5461, 0.72, 0.34), mMr = M(0xe6eef6, 0.98, 0.03);
  var mSt = M(0xcdd5dd, 0.90, 0.21), mEm = M(0xbac2c8, 0.82, 0.30);
  var mCu = M(0xc97440, 0.88, 0.25), mAu = M(0xdab044, 0.92, 0.19);
  var mBr = M(0xc69e4a, 0.86, 0.28), mPm = M(0x164a38, 0.14, 0.56);
  var mPp = M(0x18394f, 0.14, 0.56), mPd = M(0x1d232b, 0.12, 0.58);
  var mIc = M(0x23272e, 0.10, 0.62), mCe = M(0xd9d7cf, 0.06, 0.46);
  var mTm = M(0x6e95aa, 0.04, 0.78), mPl = M(0x1e2229, 0.06, 0.72);
  var mCb = M(0x2d5e8e, 0.08, 0.50), mLr = M(0xc83d2c, 0.06, 0.46);
  var mGk = M(0xc45034, 0.04, 0.72), mFp = M(0xba6a24, 0.22, 0.42);
  var mHs = M(0x363d46, 0.08, 0.64), mWy = M(0xd4a834, 0.08, 0.56);
  var mWb = M(0x2a5a96, 0.08, 0.56), mHt = M(0xcf8e48, 0.76, 0.28);
  var trOpt = { transparent: true, side: T.DoubleSide, depthWrite: false };
  function MT(col, met, rgh, op) {
    return M(col, met, rgh, { transparent: true, opacity: op, side: T.DoubleSide, depthWrite: false });
  }
  var mWn = MT(0x162030, 0.20, 0.06, 0.40);
  var mHf = MT(0x98b4c4, 0.06, 0.12, 0.14);
  var mLn = MT(0x5ea6bc, 0.14, 0.05, 0.56);
  var mFl = MT(0x523082, 0.54, 0.08, 0.66);

  class HelicalToroidCurve extends T.Curve {
    constructor(R, r, turns) { super(); this.R = R; this.r = r; this.turns = turns; }
    getPoint(t, out) {
      var o = out || new T.Vector3(), u = t * PI2, v = u * this.turns, rr = this.R + this.r * cos(v);
      return o.set(rr * cos(u), this.r * sin(v), rr * sin(u));
    }
  }

  class FlexRibbonCurve extends T.Curve {
    constructor(p0, p1, c0, c1) { super(); this.p0 = p0; this.p1 = p1; this.c0 = c0; this.c1 = c1; }
    getPoint(t, out) {
      var o = out || new T.Vector3(), it = 1 - t;
      var b0 = it * it * it, b1 = 3 * it * it * t, b2 = 3 * it * t * t, b3 = t * t * t;
      var a = this.p0, b = this.c0, c = this.c1, d = this.p1;
      return o.set(b0 * a.x + b1 * b.x + b2 * c.x + b3 * d.x, b0 * a.y + b1 * b.y + b2 * c.y + b3 * d.y, b0 * a.z + b1 * b.z + b2 * c.z + b3 * d.z);
    }
  }

  function am(p, geo, mat, x, y, z, rx, ry, rz) {
    var m = new T.Mesh(geo, mat);
    if (x || y || z) m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    p.add(m);
    return m;
  }

  function ab(p, w, h, d, mat, x, y, z, rx, ry, rz) {
    return am(p, new T.BoxGeometry(w, h, d), mat, x, y, z, rx, ry, rz);
  }

  function ac(p, r1, r2, h, seg, mat, x, y, z, rx, ry, rz) {
    return am(p, new T.CylinderGeometry(r1, r2, h, seg), mat, x, y, z, rx, ry, rz);
  }

  function atr(p, R, r, ts, rs, mat, x, y, z, rx, ry, rz, arc) {
    var g = arc !== undefined ? new T.TorusGeometry(R, r, ts, rs, arc) : new T.TorusGeometry(R, r, ts, rs);
    return am(p, g, mat, x, y, z, rx, ry, rz);
  }

  function rr(w, h, r, cx, cy, isPath) {
    var s = isPath ? new T.Path() : new T.Shape();
    var hw = w / 2, hh = h / 2, ox = cx || 0, oy = cy || 0;
    r = Math.min(r, hw * 0.9, hh * 0.9);
    s.moveTo(ox - hw + r, oy - hh);
    s.lineTo(ox + hw - r, oy - hh);
    s.quadraticCurveTo(ox + hw, oy - hh, ox + hw, oy - hh + r);
    s.lineTo(ox + hw, oy + hh - r);
    s.quadraticCurveTo(ox + hw, oy + hh, ox + hw - r, oy + hh);
    s.lineTo(ox - hw + r, oy + hh);
    s.quadraticCurveTo(ox - hw, oy + hh, ox - hw, oy + hh - r);
    s.lineTo(ox - hw, oy - hh + r);
    s.quadraticCurveTo(ox - hw, oy - hh, ox - hw + r, oy - hh);
    return s;
  }

  function me(sh, depth, bev, bSeg, cSeg, centerZ) {
    var g = new T.ExtrudeGeometry(sh, {
      depth: depth, bevelEnabled: bev > 0, bevelThickness: bev || 0,
      bevelSize: bev || 0, bevelSegments: bSeg || 1, curveSegments: cSeg || 5
    });
    if (centerZ) g.translate(0, 0, -depth / 2);
    return g;
  }

  function afm(p, ow, oh, or, iw, ih, ir, dep, bev, mat, x, y, z, rx, cs) {
    var s = rr(ow, oh, or);
    s.holes.push(rr(iw, ih, ir, 0, 0, true));
    var g = me(s, dep, bev, 1, cs || 5, true);
    if (rx) g.rotateX(rx);
    return am(p, g, mat, x, y, z);
  }

  function acb(p, w, h, d, r, bev, mat, x, y, z, rx, ry, rz) {
    var b = bev || 0;
    var g = me(rr(Math.max(0.004, w - b * 2), Math.max(0.004, d - b * 2), Math.max(0.002, r - b)), Math.max(0.002, h - b * 2), b, 1, 4, true);
    g.rotateX(-HP);
    return am(p, g, mat, x, y, z, rx, ry, rz);
  }

  function alt(p, arr, seg, mat, x, y, z, rx) {
    var pts = [];
    for (var i = 0; i < arr.length; i += 2) pts.push(new T.Vector2(arr[i], arr[i + 1]));
    var g = new T.LatheGeometry(pts, seg || 16);
    if (rx) g.rotateX(rx);
    return am(p, g, mat, x, y, z);
  }

  function abt(p, x, y, z, r, h, mat, axis, dir) {
    var g = new T.Group(), d = dir === -1 ? -1 : 1;
    ac(g, r * 1.28, r * 1.28, h * 0.22, 8, mTi, 0, d * h * 0.11, 0);
    ac(g, r, r, h * 0.78, 8, mat || mSt, 0, d * h * 0.61, 0);
    ac(g, r * 0.52, r * 0.52, h * 0.26, 6, mAn, 0, d * h * 0.90, 0);
    g.position.set(x, y, z);
    if (axis === 'z') g.rotation.x = HP;
    else if (axis === 'x') g.rotation.z = -HP;
    p.add(g);
    return g;
  }

  function atb(p, pts, r, mat, tSeg, rSeg) {
    var vs = [];
    for (var i = 0; i < pts.length; i++) vs.push(new T.Vector3(pts[i][0], pts[i][1], pts[i][2]));
    return am(p, new T.TubeGeometry(new T.CatmullRomCurve3(vs), tSeg || 14, r, rSeg || 6, false), mat);
  }

  function afr(p, p0, p1, c0, c1, w, th, segs, mat, sv) {
    var v = function (a) { return new T.Vector3(a[0], a[1], a[2]); };
    var curve = new FlexRibbonCurve(v(p0), v(p1), v(c0), v(c1));
    var side = sv ? v(sv).normalize() : new T.Vector3(1, 0, 0);
    var pos = [], idx = [], hw = w / 2, ht = th / 2;
    for (var i = 0; i <= segs; i++) {
      var t = i / segs, pt = curve.getPoint(t), tan = curve.getTangent(t).normalize();
      var s = side.clone(), n = new T.Vector3().crossVectors(tan, s).normalize();
      s.crossVectors(n, tan).normalize();
      var cs = [[-hw, ht], [hw, ht], [hw, -ht], [-hw, -ht]];
      for (var c = 0; c < 4; c++) {
        var cp = pt.clone().addScaledVector(s, cs[c][0]).addScaledVector(n, cs[c][1]);
        pos.push(cp.x, cp.y, cp.z);
      }
      if (i < segs) {
        var b = i * 4, nb = b + 4;
        for (var k = 0; k < 4; k++) {
          var k1 = (k + 1) % 4;
          idx.push(b + k, nb + k, nb + k1, b + k, nb + k1, b + k1);
        }
      }
    }
    var geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return am(p, geo, mat || mFp);
  }

  function aln(p, r, edgeT, bulge, mat, z, seg) {
    var pts = [], st = 6;
    for (var i = 0; i <= st; i++) {
      var u = i / st;
      pts.push(new T.Vector2(r * u, -edgeT / 2 - bulge * (1 - u * u)));
    }
    for (var j = st; j >= 0; j--) {
      var v = j / st;
      pts.push(new T.Vector2(r * v, edgeT / 2 + bulge * (1 - v * v)));
    }
    var g = new T.LatheGeometry(pts, seg || 16);
    g.rotateX(HP);
    return am(p, g, mat || mLn, 0, 0, z || 0);
  }

  function asc(p, w, h, d, wall, mat, x, y, z, vR, vC) {
    var grp = new T.Group();
    grp.position.set(x, y, z);
    ab(grp, w, wall, d, mat, 0, h / 2 - wall / 2, 0);
    ab(grp, w, h, wall, mat, 0, 0, d / 2 - wall / 2);
    ab(grp, w, h, wall, mat, 0, 0, -d / 2 + wall / 2);
    ab(grp, wall, h, d - wall * 2, mat, -w / 2 + wall / 2, 0, 0);
    ab(grp, wall, h, d - wall * 2, mat, w / 2 - wall / 2, 0, 0);
    ab(grp, w + 0.012, 0.012, d + 0.012, mSt, 0, -h / 2 + 0.008, 0);
    var rows = vR || 2, cols = vC || 4;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var vx = -w * 0.34 + (cols > 1 ? c * (w * 0.68 / (cols - 1)) : 0);
        var vz = -d * 0.28 + (rows > 1 ? r * (d * 0.56 / (rows - 1)) : 0);
        ab(grp, 0.042, 0.005, 0.014, mAn, vx, h / 2 + 0.002, vz);
      }
    }
    p.add(grp);
    return grp;
  }

  // 1A. Lower die-cast housing tub
  function buildLowerHousing() {
    var g = new T.Group();
    var fg = me(rr(W, D, 0.14, 0, 0.02), 0.064, 0.008, 1, 5, false);
    fg.rotateX(-HP);
    am(g, fg, mC, 0, -0.452, 0);

    var sideS = new T.Shape();
    sideS.moveTo(-1.20, -0.38); sideS.lineTo(1.16, -0.38);
    sideS.lineTo(1.04, 0.33); sideS.lineTo(-1.20, 0.33); sideS.closePath();
    for (var sx = -1; sx <= 1; sx += 2) {
      var sg = me(sideS, 0.11, 0.006, 1, 3, true);
      sg.rotateY(-HP);
      am(g, sg, mC, sx * 1.58, 0, 0);
      for (var fi = 0; fi < 6; fi++) acb(g, 0.056, 0.028, 2.06, 0.008, 0.004, mC, sx * 1.655, -0.28 + fi * 0.088, -0.05);
      acb(g, 0.14, 0.72, 0.14, 0.03, 0.008, mC, sx * 1.56, -0.03, -1.12);
    }

    var rearS = new T.Shape();
    rearS.moveTo(-1.54, -0.38); rearS.lineTo(1.54, -0.38);
    rearS.lineTo(1.54, 0.33); rearS.lineTo(-1.54, 0.33); rearS.closePath();
    rearS.holes.push(rr(0.46, 0.28, 0.03, -0.42, -0.04, true));
    rearS.holes.push(rr(0.44, 0.26, 0.03, 0.44, -0.04, true));
    var vh = new T.Path(); vh.absarc(1.18, -0.02, 0.078, 0, PI2, true);
    rearS.holes.push(vh);
    am(g, me(rearS, 0.104, 0.006, 1, 5, true), mC, 0, 0, -1.14);

    ab(g, 0.60, 0.42, 0.012, mAl, -0.42, -0.04, -1.196);
    ab(g, 0.56, 0.40, 0.012, mAl, 0.44, -0.04, -1.196);
    ac(g, 0.125, 0.125, 0.012, 14, mAl, 1.18, -0.02, -1.196, HP);
    var rRibs = [-1.32, -1.04, -0.82, 0.01, 0.84, 1.42];
    for (var ri = 0; ri < rRibs.length; ri++) acb(g, 0.032, 0.62, 0.045, 0.006, 0.004, mC, rRibs[ri], -0.03, -1.215);

    acb(g, 3.16, 0.09, 0.16, 0.02, 0.008, mC, 0, -0.355, 1.10);
    for (var ps = -1; ps <= 1; ps += 2) ab(g, 0.10, 0.66, 0.06, mAl, ps * 1.49, -0.01, 1.07, -WIN_TILT);
    ab(g, 2.94, 0.045, 0.055, mAl, 0, -0.31, 1.125, -WIN_TILT);

    // Internal optical/electronics bulkhead with 3 cable slots
    var bhPts = [
      [-1.52, -0.38], [1.52, -0.38], [1.52, 0.27],
      [1.14, 0.27], [1.14, 0.17], [0.86, 0.17], [0.86, 0.27],
      [0.18, 0.27], [0.18, 0.18], [-0.18, 0.18], [-0.18, 0.27],
      [-0.88, 0.27], [-0.88, 0.17], [-1.18, 0.17], [-1.18, 0.27], [-1.52, 0.27]
    ];
    var bhS = new T.Shape();
    bhS.moveTo(bhPts[0][0], bhPts[0][1]);
    for (var bi = 1; bi < bhPts.length; bi++) bhS.lineTo(bhPts[bi][0], bhPts[bi][1]);
    bhS.closePath();
    am(g, me(bhS, 0.052, 0.004, 1, 2, true), mCD, 0, 0, -0.19);
    for (var gi = -1.2; gi <= 1.21; gi += 0.6) {
      ab(g, 0.032, 0.24, 0.10, mCD, gi, -0.26, -0.12);
      ab(g, 0.032, 0.24, 0.08, mCD, gi, -0.26, -0.25);
    }

    // CNC optical datum pads & motor sump boss
    ab(g, 0.72, 0.022, 0.86, mAl, -1.10, -0.372, 0.36);
    ab(g, 0.88, 0.022, 0.96, mAl, 1.02, -0.372, 0.41);
    ab(g, 0.38, 0.022, 0.36, mAl, -0.47, -0.372, 0.66);
    alt(g, [0.32, -0.49, 0.39, -0.49, 0.41, -0.44, 0.41, -0.35, 0.33, -0.35, 0.33, -0.44, 0.14, -0.44, 0.14, -0.49], 16, mAl, MOT_X, 0, MOT_Z);
    ac(g, 0.14, 0.14, 0.035, 14, mC, MOT_X, -0.472, MOT_Z);
    for (var bx = -1.24; bx <= 1.25; bx += 0.31) ab(g, 0.028, 0.036, 2.08, mCD, bx, -0.476, -0.02);
    for (var bz = -0.92; bz <= 0.88; bz += 0.45) ab(g, 2.94, 0.032, 0.028, mCD, 0, -0.474, bz);

    // Top perimeter threaded boss lugs
    var landXs = [-1.42, -0.72, 0, 0.72, 1.42], sideZs = [-0.62, -0.04, 0.56, 0.98];
    for (var li = 0; li < landXs.length; li++) {
      ac(g, 0.052, 0.056, 0.06, 10, mAl, landXs[li], 0.30, -1.14);
      ac(g, 0.022, 0.022, 0.064, 8, mAn, landXs[li], 0.302, -1.14);
    }
    for (var si = 0; si < sideZs.length; si++) {
      for (var sd = -1; sd <= 1; sd += 2) {
        ac(g, 0.050, 0.054, 0.06, 10, mAl, sd * 1.57, 0.30, sideZs[si]);
        ac(g, 0.022, 0.022, 0.064, 8, mAn, sd * 1.57, 0.302, sideZs[si]);
      }
    }

    // 4 corner mounting ears with damped bushings & gussets
    var ears = [[-1, -0.82], [1, -0.82], [-1, 0.72], [1, 0.72]];
    for (var ei = 0; ei < ears.length; ei++) {
      var ex = ears[ei][0], ez = ears[ei][1];
      var earS = rr(0.32, 0.30, 0.09);
      var eh = new T.Path(); eh.absarc(ex * 0.04, 0, 0.072, 0, PI2, true);
      earS.holes.push(eh);
      var eg = me(earS, 0.11, 0.008, 1, 5, true);
      eg.rotateX(-HP);
      am(g, eg, mC, ex * 1.71, -0.40, ez);
      ac(g, 0.075, 0.075, 0.145, 12, mPl, ex * 1.75, -0.40, ez);
      ac(g, 0.050, 0.050, 0.165, 12, mSt, ex * 1.75, -0.40, ez);
      ac(g, 0.032, 0.032, 0.172, 10, mAn, ex * 1.75, -0.40, ez);
      ab(g, 0.14, 0.14, 0.028, mC, ex * 1.66, -0.29, ez - 0.10);
      ab(g, 0.14, 0.14, 0.028, mC, ex * 1.66, -0.29, ez + 0.10);
    }
    return g;
  }

  // 1B. Upper finned heatsink cover
  function buildUpperCover() {
    var g = new T.Group();
    var lg = me(rr(W, 2.26, 0.14, 0, 0.07), 0.054, 0.008, 1, 5, false);
    lg.rotateX(-HP);
    am(g, lg, mC, 0, 0.366, 0);

    var vs = new T.Shape();
    vs.moveTo(0, 0); vs.lineTo(0.14, 0); vs.lineTo(0.10, 0.068); vs.lineTo(-0.02, 0.068); vs.closePath();
    var vg = me(vs, 3.06, 0.006, 1, 2, true);
    vg.rotateY(-HP);
    am(g, vg, mC, 0, 0.362, 1.03);

    var finS = new T.Shape();
    finS.moveTo(-0.022, 0); finS.lineTo(0.022, 0); finS.lineTo(0.011, 0.135); finS.lineTo(-0.011, 0.135); finS.closePath();
    var segZ = [[-1.12, -0.38], [-0.26, 0.32], [0.44, 0.96]];
    for (var fi = -8; fi <= 8; fi++) {
      for (var si = 0; si < segZ.length; si++) {
        if (Math.abs(fi) <= 2 && si === 1) continue;
        var z0 = segZ[si][0], z1 = segZ[si][1];
        am(g, me(finS, z1 - z0 - 0.012, 0.005, 1, 2, true), mC, fi * 0.172, 0.422, (z0 + z1) / 2);
      }
    }
    acb(g, 0.84, 0.028, 0.56, 0.04, 0.006, mTi, 0, 0.432, 0.03);
    acb(g, 0.72, 0.012, 0.44, 0.025, 0.003, mAl, 0, 0.446, 0.03);
    acb(g, 3.02, 0.032, 0.06, 0.01, 0.004, mCD, 0, 0.432, -0.32);
    acb(g, 3.02, 0.032, 0.06, 0.01, 0.004, mCD, 0, 0.432, 0.38);

    // Underside thermal contact bosses & waffle ribs
    acb(g, 0.56, 0.050, 0.56, 0.04, 0.006, mAl, 0, 0.340, -0.68);
    acb(g, 0.44, 0.032, 0.34, 0.03, 0.004, mAl, 0.92, 0.348, -0.66);
    acb(g, 0.36, 0.028, 0.30, 0.03, 0.004, mAl, -0.92, 0.350, -0.68);
    for (var rx = -1.1; rx <= 1.11; rx += 0.55) ab(g, 0.024, 0.022, 1.98, mCD, rx, 0.354, -0.06);

    var rXs = [-1.42, -0.72, 0, 0.72, 1.42], sZs = [-0.62, -0.04, 0.56, 0.96];
    for (var bi = 0; bi < rXs.length; bi++) {
      ac(g, 0.052, 0.052, 0.018, 10, mCD, rXs[bi], 0.430, -1.14);
      abt(g, rXs[bi], 0.434, -1.14, 0.028, 0.034, mSt);
    }
    for (var sj = 0; sj < sZs.length; sj++) {
      for (var sd = -1; sd <= 1; sd += 2) {
        ac(g, 0.050, 0.050, 0.018, 10, mCD, sd * 1.56, 0.430, sZs[sj]);
        abt(g, sd * 1.56, 0.434, sZs[sj], 0.028, 0.034, mSt);
      }
    }
    return g;
  }

  // 2. Gaskets & rear breather valve
  function buildTopGasket() {
    var g = new T.Group();
    var outer = rr(3.19, 2.21, 0.13, 0, 0.07);
    outer.holes.push(rr(3.07, 2.09, 0.10, 0, 0.07, true));
    var geo = me(outer, 0.020, 0.005, 1, 5, true);
    geo.rotateX(-HP);
    am(g, geo, mGk, 0, 0.346, 0);

    var rXs = [-1.42, -0.72, 0, 0.72, 1.42], sZs = [-0.62, -0.04, 0.56, 0.96];
    for (var i = 0; i < rXs.length; i++) atr(g, 0.038, 0.012, 8, 12, mGk, rXs[i], 0.346, -1.14, HP);
    for (var j = 0; j < sZs.length; j++) {
      for (var sd = -1; sd <= 1; sd += 2) atr(g, 0.036, 0.012, 8, 12, mGk, sd * 1.56, 0.346, sZs[j], HP);
    }
    acb(g, 3.06, 0.022, 0.034, 0.008, 0.004, mGk, 0, 0.346, -0.19);
    return g;
  }

  function buildWindowGasket() {
    var g = new T.Group();
    g.position.set(0, WIN_CY, 1.052);
    g.rotation.x = -WIN_TILT;
    afm(g, 2.90, 0.62, 0.07, 2.74, 0.48, 0.045, 0.018, 0.004, mGk);
    afm(g, 2.84, 0.57, 0.06, 2.79, 0.52, 0.05, 0.010, 0.003, mGk, 0, 0, 0.008);
    for (var sx = -1; sx <= 1; sx += 2) {
      for (var sy = -1; sy <= 1; sy += 2) ac(g, 0.018, 0.018, 0.028, 8, mGk, sx * 1.40, sy * 0.27, -0.006, HP);
    }
    return g;
  }

  function buildRearSealsAndVent() {
    var g = new T.Group(), vent = new T.Group();
    vent.position.set(1.18, -0.02, -1.21);
    ac(vent, 0.064, 0.064, 0.085, 14, mSt, 0, 0, 0.038, HP);
    for (var ti = 0; ti < 4; ti++) atr(vent, 0.066, 0.005, 6, 14, mTi, 0, 0, 0.016 + ti * 0.018);
    atr(vent, 0.088, 0.013, 8, 16, mGk, 0, 0, 0.002);
    ac(vent, 0.118, 0.118, 0.044, 6, mTi, 0, 0, -0.026, HP);
    ac(vent, 0.072, 0.072, 0.016, 14, mCe, 0, 0, -0.056, HP);
    ac(vent, 0.104, 0.094, 0.022, 16, mPl, 0, 0, -0.082, HP);
    for (var si = 0; si < 8; si++) {
      var a = si * PI2 / 8;
      ab(vent, 0.016, 0.018, 0.036, mPl, cos(a) * 0.092, sin(a) * 0.092, -0.062, 0, 0, a);
    }
    g.add(vent);

    var cfg = [[-0.42, 0.56, 0.38, 0.44, 0.26], [0.44, 0.52, 0.36, 0.42, 0.24]];
    for (var ci = 0; ci < cfg.length; ci++) {
      var c = cfg[ci];
      afm(g, c[1], c[2], 0.045, c[3], c[4], 0.028, 0.014, 0.003, mGk, c[0], -0.04, -1.208, 0, 4);
      for (var bx = -1; bx <= 1; bx += 2) {
        for (var by = -1; by <= 1; by += 2) atr(g, 0.022, 0.007, 6, 10, mGk, c[0] + bx * c[1] * 0.42, -0.04 + by * c[2] * 0.38, -1.208);
      }
    }
    return g;
  }

  // 3. Tilted optical IR window & bezel
  function buildWindow() {
    var g = new T.Group();
    g.position.set(0, WIN_CY, WIN_CZ);
    g.rotation.x = -WIN_TILT;
    am(g, me(rr(2.80, 0.55, 0.05), 0.024, 0.004, 1, 5, true), mWn);
    afm(g, 2.79, 0.54, 0.048, 2.60, 0.41, 0.032, 0.004, 0, mAn, 0, 0, -0.013, 0, 4);
    afm(g, 3.04, 0.67, 0.08, 2.68, 0.45, 0.036, 0.036, 0.009, mAn, 0, 0, 0.012);
    afm(g, 2.73, 0.49, 0.04, 2.64, 0.42, 0.032, 0.022, 0.004, mTi, 0, 0, 0.024, 0, 4);

    var sXs = [-1.36, -0.68, 0, 0.68, 1.36];
    for (var i = 0; i < sXs.length; i++) {
      abt(g, sXs[i], -0.285, 0.030, 0.018, 0.020, mSt, 'z', 1);
      abt(g, sXs[i], 0.285, 0.030, 0.018, 0.020, mSt, 'z', 1);
    }
    for (var sx = -1; sx <= 1; sx += 2) {
      for (var sy = -1; sy <= 1; sy += 2) ac(g, 0.016, 0.014, 0.038, 8, mBr, sx * 1.44, sy * 0.27, -0.018, HP);
    }
    return g;
  }

  // 4A. Conductive defogger heater film
  function buildHeaterFilm() {
    var g = new T.Group();
    g.position.set(0, WIN_CY, 1.072);
    g.rotation.x = -WIN_TILT;
    am(g, me(rr(2.74, 0.51, 0.042), 0.004, 0, 1, 4, true), mHf);
    ab(g, 0.042, 0.45, 0.007, mCu, -1.30, 0, 0.002);
    ab(g, 0.042, 0.45, 0.007, mCu, 1.30, 0, 0.002);
    ab(g, 2.64, 0.016, 0.006, mHt, 0, 0.220, 0.002);
    ab(g, 2.64, 0.016, 0.006, mHt, 0, -0.220, 0.002);
    for (var i = 0; i < 11; i++) ab(g, 2.56, 0.0055, 0.005, mHt, 0, -0.185 + i * 0.037, 0.002);
    for (var j = -2; j <= 2; j++) ab(g, 0.005, 0.43, 0.005, mHt, j * 0.46, 0, 0.002);

    ab(g, 0.085, 0.055, 0.010, mFp, -1.21, -0.195, -0.005);
    ab(g, 0.032, 0.022, 0.012, mIc, -1.21, -0.195, -0.010);
    ab(g, 0.012, 0.022, 0.013, mAu, -1.23, -0.195, -0.010);
    ab(g, 0.012, 0.022, 0.013, mAu, -1.19, -0.195, -0.010);

    afr(g, [-1.30, -0.22, -0.004], [-1.30, -0.34, -0.14], [-1.30, -0.28, -0.02], [-1.30, -0.32, -0.10], 0.088, 0.008, 10, mFp, [1, 0, 0]);
    ab(g, 0.094, 0.014, 0.044, mAn, -1.30, -0.342, -0.155);
    for (var k = -1; k <= 1; k++) ab(g, 0.016, 0.004, 0.036, mAu, -1.30 + k * 0.026, -0.334, -0.156);
    return g;
  }

  // 4B. Washer nozzle manifold & fluid line
  function buildWasherSystem() {
    var g = new T.Group();
    acb(g, 1.92, 0.044, 0.068, 0.014, 0.005, mAn, -0.06, 0.326, 1.095);
    var tabXs = [-0.84, 0, 0.78];
    for (var ti = 0; ti < tabXs.length; ti++) {
      ab(g, 0.09, 0.018, 0.075, mTi, tabXs[ti], 0.344, 1.055);
      abt(g, tabXs[ti], 0.352, 1.045, 0.014, 0.016, mSt);
    }

    var nozXs = [-0.58, 0.56];
    for (var ni = 0; ni < nozXs.length; ni++) {
      var nz = new T.Group();
      nz.position.set(nozXs[ni], 0.312, 1.128);
      acb(nz, 0.14, 0.062, 0.095, 0.018, 0.006, mPl, 0, 0, 0.015);
      for (var ji = -1; ji <= 1; ji += 2) {
        am(nz, new T.SphereGeometry(0.020, 10, 8), mBr, ji * 0.030, -0.018, 0.036);
        ac(nz, 0.009, 0.012, 0.026, 8, mBr, ji * 0.030, -0.032, 0.040, 0.55, 0, ji * -0.18);
        ac(nz, 0.004, 0.004, 0.028, 6, mAn, ji * 0.030, -0.034, 0.041, 0.55, 0, ji * -0.18);
      }
      g.add(nz);
    }

    ac(g, 0.032, 0.032, 0.14, 12, mTi, -1.10, 0.326, 1.095, 0, 0, HP);
    ac(g, 0.038, 0.038, 0.026, 6, mBr, -1.03, 0.326, 1.095, 0, 0, HP);
    ac(g, 0.034, 0.034, 0.026, 6, mBr, -1.17, 0.326, 1.095, 0, 0, HP);

    atb(g, [
      [-1.18, 0.326, 1.095], [-1.56, 0.315, 1.06], [-1.675, 0.285, 0.88],
      [-1.675, 0.285, 0.15], [-1.675, 0.285, -0.62], [-1.675, 0.255, -0.96], [-1.58, 0.21, -1.16]
    ], 0.022, mHs, 22, 8);

    var clipZs = [0.58, -0.08, -0.74];
    for (var ci = 0; ci < clipZs.length; ci++) {
      atr(g, 0.028, 0.006, 6, 12, mSt, -1.675, 0.285, clipZs[ci], 0, HP);
      ab(g, 0.026, 0.048, 0.026, mSt, -1.652, 0.255, clipZs[ci]);
      abt(g, -1.662, 0.244, clipZs[ci], 0.011, 0.014, mSt, 'x', -1);
    }

    var qc = new T.Group();
    qc.position.set(-1.54, 0.20, -1.24);
    ac(qc, 0.042, 0.042, 0.08, 12, mPl, 0, 0, 0, HP);
    ac(qc, 0.050, 0.050, 0.024, 12, mCb, 0, 0, -0.025, HP);
    ac(qc, 0.026, 0.024, 0.07, 10, mBr, 0, 0, -0.068, HP);
    atr(qc, 0.030, 0.006, 6, 10, mBr, 0, 0, -0.058);
    atr(qc, 0.030, 0.006, 6, 10, mBr, 0, 0, -0.082);
    g.add(qc);
    return g;
  }

  // 5. TX laser transmitter module
  function buildTxModule() {
    var g = new T.Group();
    g.position.set(-1.10, 0, 0.34);
    acb(g, 0.66, 0.048, 0.84, 0.04, 0.006, mAn, 0, -0.334, 0);
    for (var bx = -1; bx <= 1; bx += 2) {
      for (var bz = -1; bz <= 1; bz += 2) abt(g, bx * 0.27, -0.308, bz * 0.36, 0.020, 0.028, mSt);
    }
    ac(g, 0.016, 0.016, 0.058, 10, mBr, -0.20, -0.305, 0.36);
    ac(g, 0.016, 0.016, 0.058, 10, mBr, 0.20, -0.305, -0.36);

    // Copper submount + TEC Peltier stack
    acb(g, 0.42, 0.065, 0.36, 0.02, 0.005, mCu, 0.04, -0.275, -0.18);
    for (var fi = -3; fi <= 3; fi++) ab(g, 0.022, 0.042, 0.34, mCu, 0.04 + fi * 0.054, -0.23, -0.18);
    ab(g, 0.30, 0.016, 0.26, mCe, 0.04, -0.200, -0.18);
    for (var tx = -2; tx <= 2; tx++) {
      for (var tz = -2; tz <= 2; tz++) ab(g, 0.026, 0.028, 0.026, mTi, 0.04 + tx * 0.052, -0.178, -0.18 + tz * 0.046);
    }
    ab(g, 0.30, 0.016, 0.26, mCe, 0.04, -0.156, -0.18);
    acb(g, 0.32, 0.068, 0.28, 0.016, 0.005, mCu, 0.04, -0.112, -0.18);

    // 4-channel laser diode emitter array
    acb(g, 0.30, 0.14, 0.18, 0.014, 0.004, mAl, 0.04, -0.005, -0.22);
    for (var li = 0; li < 4; li++) {
      var ly = -0.050 + li * 0.032;
      ab(g, 0.16, 0.022, 0.12, mAu, 0.04, ly, -0.16);
      ab(g, 0.06, 0.014, 0.04, mCe, 0.04, ly, -0.095);
      ac(g, 0.008, 0.008, 0.016, 8, mLn, 0.04, ly, -0.082, HP);
    }
    acb(g, 0.32, 0.032, 0.14, 0.012, 0.004, mTi, 0.04, 0.082, -0.20);
    abt(g, -0.07, 0.098, -0.20, 0.016, 0.022, mSt);
    abt(g, 0.15, 0.098, -0.20, 0.016, 0.022, mSt);

    // Collimating optics barrel & kinematic mount
    var bar = new T.Group();
    bar.position.set(0.04, -0.005, 0.09);
    alt(bar, [0.115, -0.14, 0.145, -0.14, 0.145, -0.08, 0.132, -0.07, 0.132, 0.05, 0.142, 0.06, 0.142, 0.13, 0.118, 0.14, 0.105, 0.14, 0.105, -0.14], 16, mAn, 0, 0, 0, HP);
    acb(bar, 0.32, 0.14, 0.14, 0.02, 0.005, mTi, 0, -0.195, -0.02);
    atr(bar, 0.146, 0.012, 6, 16, mAl, 0, 0, -0.03);
    for (var ki = 0; ki < 3; ki++) {
      var ka = ki * PI2 / 3 + PI / 6;
      ac(bar, 0.016, 0.016, 0.075, 8, mBr, cos(ka) * 0.155, sin(ka) * 0.155, -0.09, HP);
      ac(bar, 0.022, 0.022, 0.018, 10, mSt, cos(ka) * 0.155, sin(ka) * 0.155, -0.13, HP);
    }
    ab(bar, 0.16, 0.052, 0.024, mLn, 0, 0, -0.09);
    aln(bar, 0.102, 0.018, 0.022, mLn, 0.01, 14);
    aln(bar, 0.102, 0.016, 0.018, mLn, 0.095, 14);
    g.add(bar);

    // 45-deg fold mirror steering beam onto galvo
    var fold = new T.Group();
    fold.position.set(0.04, -0.005, 0.33);
    acb(fold, 0.24, 0.08, 0.18, 0.015, 0.004, mAl, 0, -0.265, 0);
    ab(fold, 0.045, 0.24, 0.14, mTi, -0.06, -0.10, 0.04, 0, -PI / 4);
    ab(fold, 0.22, 0.22, 0.024, mTi, 0, 0, 0, 0, -PI / 4);
    ab(fold, 0.20, 0.20, 0.010, mMr, 0.012, 0, -0.012, 0, -PI / 4);
    abt(fold, -0.06, 0.05, 0.06, 0.014, 0.022, mBr, 'z', 1);
    g.add(fold);

    // Vertical laser driver PCB
    var dpcb = new T.Group();
    dpcb.position.set(-0.275, -0.02, -0.04);
    ab(dpcb, 0.026, 0.44, 0.68, mPd);
    for (var fi2 = 0; fi2 < 4; fi2++) {
      var fz = -0.22 + fi2 * 0.12;
      ab(dpcb, 0.022, 0.065, 0.065, mIc, -0.022, 0.06, fz);
      ab(dpcb, 0.018, 0.028, 0.044, mCe, -0.020, -0.04, fz);
      ab(dpcb, 0.024, 0.032, 0.032, mCu, -0.024, -0.12, fz);
    }
    ab(dpcb, 0.032, 0.10, 0.10, mIc, -0.026, 0.04, 0.24);
    ab(dpcb, 0.16, 0.016, 0.18, mCu, 0.08, 0.16, -0.14);
    afr(dpcb, [0.01, 0.12, -0.34], [0.08, 0.20, -0.50], [0.01, 0.14, -0.42], [0.05, 0.20, -0.45], 0.12, 0.008, 10, mFp, [0, 1, 0]);
    g.add(dpcb);
    return g;
  }

  // 6. RX receiver telescope & photodetector module
  function buildRxModule() {
    var g = new T.Group();
    g.position.set(1.02, 0, 0.40);
    acb(g, 0.80, 0.048, 0.94, 0.04, 0.006, mAn, 0, -0.334, 0);
    for (var bx = -1; bx <= 1; bx += 2) {
      for (var bz = -1; bz <= 1; bz += 2) abt(g, bx * 0.33, -0.308, bz * 0.40, 0.020, 0.028, mSt);
    }
    var sZs = [-0.04, 0.26];
    for (var si = 0; si < sZs.length; si++) {
      acb(g, 0.66, 0.24, 0.095, 0.025, 0.005, mTi, 0, -0.20, sZs[si]);
      atr(g, 0.285, 0.022, 8, 16, mAl, 0, -0.02, sZs[si], 0, 0, 0, PI);
      abt(g, -0.295, -0.075, sZs[si], 0.016, 0.026, mSt);
      abt(g, 0.295, -0.075, sZs[si], 0.016, 0.026, mSt);
    }

    var tube = new T.Group();
    tube.position.set(0, -0.02, 0.01);
    alt(tube, [
      0.18, -0.20, 0.23, -0.20, 0.26, -0.14, 0.26, 0.02, 0.29, 0.05, 0.29, 0.34,
      0.31, 0.36, 0.31, 0.46, 0.28, 0.48, 0.255, 0.48, 0.255, 0.40, 0.24, 0.38,
      0.24, 0.14, 0.21, 0.12, 0.21, -0.04, 0.175, -0.08, 0.175, -0.20
    ], 16, mAn, 0, 0, 0, HP);
    ac(tube, 0.305, 0.305, 0.068, 16, mTi, 0, 0, 0.14, HP);
    for (var ki = 0; ki < 16; ki++) {
      var ka = ki * PI2 / 16;
      ab(tube, 0.014, 0.018, 0.062, mCD, cos(ka) * 0.306, sin(ka) * 0.306, 0.14, 0, 0, ka);
    }
    atr(tube, 0.268, 0.016, 8, 16, mTi, 0, 0, 0.465);
    ab(tube, 0.024, 0.048, 0.022, mAn, -0.268, 0, 0.472);
    ab(tube, 0.024, 0.048, 0.022, mAn, 0.268, 0, 0.472);
    aln(tube, 0.252, 0.028, 0.056, mLn, 0.38, 16);
    aln(tube, 0.228, 0.022, 0.036, mLn, 0.18, 16);
    aln(tube, 0.185, 0.020, 0.028, mLn, -0.02, 14);
    g.add(tube);

    // Bandpass IR filter & focal-plane detector board
    acb(g, 0.46, 0.44, 0.072, 0.03, 0.005, mTi, 0, -0.02, -0.21);
    ab(g, 0.34, 0.32, 0.018, mFl, 0, -0.02, -0.21);
    ab(g, 0.18, 0.032, 0.055, mAl, 0, 0.215, -0.21);
    abt(g, 0, 0.232, -0.21, 0.016, 0.024, mBr);

    var det = new T.Group();
    det.position.set(0, -0.02, -0.34);
    ab(det, 0.56, 0.50, 0.030, mPd);
    ab(det, 0.22, 0.20, 0.020, mCe, 0, 0, 0.024);
    ab(det, 0.17, 0.15, 0.010, mAu, 0, 0, 0.036);
    ab(det, 0.13, 0.11, 0.008, mIc, 0, 0, 0.042);
    for (var ti = -1; ti <= 1; ti += 2) {
      ab(det, 0.075, 0.075, 0.022, mIc, ti * 0.19, 0.12, 0.022);
      ab(det, 0.075, 0.075, 0.022, mIc, ti * 0.19, -0.12, 0.022);
    }
    ab(det, 0.22, 0.20, 0.044, mCu, 0, 0, -0.036);
    asc(det, 0.48, 0.09, 0.42, 0.014, mEm, 0, 0, -0.062, 2, 4).rotation.x = -HP;
    atb(det, [[-0.14, 0.18, -0.08], [-0.14, 0.24, -0.16], [-0.10, 0.26, -0.24]], 0.014, mHs, 10, 6);
    atb(det, [[0.12, 0.18, -0.08], [0.12, 0.24, -0.16], [0.06, 0.26, -0.24]], 0.014, mHs, 10, 6);
    g.add(det);
    return g;
  }

  // 7. 5-facet rotating polygon mirror
  function buildPolygonMirror() {
    var g = new T.Group();
    g.position.set(MOT_X, 0.11, MOT_Z);
    var N = 5, R = 0.34, RB = 0.315, RI = 0.205, yF0 = -0.11, yF1 = 0.11, yB0 = -0.135, yB1 = 0.135;
    var fPos = [], bPos = [];
    function pq(arr, a, b, c, d) {
      arr.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2]);
    }
    for (var k = 0; k < N; k++) {
      var a0 = k * PI2 / N + 0.18, a1 = (k + 1) * PI2 / N + 0.18;
      var c0 = cos(a0), s0 = -sin(a0), c1 = cos(a1), s1 = -sin(a1);
      var f00 = [R * c0, yF0, R * s0], f10 = [R * c1, yF0, R * s1];
      var f11 = [R * c1, yF1, R * s1], f01 = [R * c0, yF1, R * s0];
      var t0 = [RB * c0, yB1, RB * s0], t1 = [RB * c1, yB1, RB * s1];
      var b0 = [RB * c0, yB0, RB * s0], b1 = [RB * c1, yB0, RB * s1];
      pq(fPos, f00, f10, f11, f01);
      pq(bPos, f01, f11, t1, t0);
      pq(bPos, b0, b1, f10, f00);
      pq(bPos, t0, t1, [RI * c1, yB1, RI * s1], [RI * c0, yB1, RI * s0]);
      pq(bPos, [RI * c0, yB0, RI * s0], [RI * c1, yB0, RI * s1], b1, b0);
    }
    var fg = new T.BufferGeometry(), bg = new T.BufferGeometry();
    fg.setAttribute('position', new T.Float32BufferAttribute(fPos, 3)); fg.computeVertexNormals();
    bg.setAttribute('position', new T.Float32BufferAttribute(bPos, 3)); bg.computeVertexNormals();
    am(g, fg, mMr); am(g, bg, mAl);

    alt(g, [0.062, -0.135, 0.215, -0.135, 0.215, -0.085, 0.185, -0.075, 0.185, 0.075, 0.215, 0.085, 0.215, 0.135, 0.195, 0.135, 0.195, 0.085, 0.062, 0.085], 16, mTi);
    ac(g, 0.145, 0.155, 0.042, 16, mAn, 0, 0.108, 0);
    ac(g, 0.064, 0.064, 0.28, 12, mAn);
    for (var bi = 0; bi < 5; bi++) {
      var ba = bi * PI2 / 5 + 0.18;
      abt(g, cos(ba) * 0.105, 0.128, -sin(ba) * 0.105, 0.015, 0.022, mSt);
      ac(g, 0.024, 0.024, 0.018, 8, mAn, cos(ba + 0.62) * 0.245, 0.130, -sin(ba + 0.62) * 0.245);
    }
    atr(g, 0.172, 0.009, 6, 16, mSt, 0, 0.094, 0, HP);
    var bal = [0.4, 2.5, 4.9];
    for (var wi = 0; wi < bal.length; wi++) ac(g, 0.018, 0.018, 0.026, 8, mBr, cos(bal[wi]) * 0.172, 0.098, sin(bal[wi]) * 0.172);
    return g;
  }

  // 8. 1D galvanometer oscillating scan mirror
  function buildGalvoMirror() {
    var g = new T.Group();
    g.position.set(-0.47, -0.02, 0.66);
    g.rotation.y = 0.68;
    acb(g, 0.30, 0.044, 0.28, 0.026, 0.005, mAn, 0, -0.312, 0);
    abt(g, -0.10, -0.288, 0.09, 0.016, 0.022, mSt);
    abt(g, 0.10, -0.288, 0.09, 0.016, 0.022, mSt);
    abt(g, 0, -0.288, -0.10, 0.016, 0.022, mSt);

    for (var sx = -1; sx <= 1; sx += 2) {
      acb(g, 0.048, 0.44, 0.12, 0.012, 0.004, mTi, sx * 0.135, -0.08, -0.04);
      ac(g, 0.048, 0.048, 0.056, 12, mAl, sx * 0.135, 0.11, -0.04, 0, 0, HP);
      atr(g, 0.032, 0.008, 6, 12, mSt, sx * 0.164, 0.11, -0.04, 0, HP);
      ab(g, 0.042, 0.054, 0.006, mBr, sx * 0.095, 0.11, -0.04);
    }
    ab(g, 0.28, 0.045, 0.08, mTi, 0, -0.26, -0.04);
    ac(g, 0.020, 0.020, 0.36, 12, mSt, 0, 0.11, -0.04, 0, 0, HP);

    var mir = new T.Group();
    mir.position.set(0, 0.11, -0.04);
    mir.rotation.x = 0.14;
    ab(mir, 0.21, 0.24, 0.014, mMr, 0, -0.03, 0.032);
    acb(mir, 0.22, 0.25, 0.022, 0.014, 0.003, mAl, 0, -0.03, 0.012);
    for (var ri = -1; ri <= 1; ri++) {
      ab(mir, 0.016, 0.22, 0.022, mTi, ri * 0.068, -0.03, -0.006);
      ab(mir, 0.19, 0.016, 0.022, mTi, 0, -0.03 + ri * 0.072, -0.006);
    }
    ac(mir, 0.034, 0.034, 0.11, 10, mAn, 0, 0, 0, 0, 0, HP);
    g.add(mir);

    var act = new T.Group();
    act.position.set(-0.195, 0.11, -0.04);
    ac(act, 0.088, 0.088, 0.12, 14, mC, 0, 0, 0, 0, 0, HP);
    ac(act, 0.096, 0.096, 0.018, 14, mAl, 0.056, 0, 0, 0, 0, HP);
    ac(act, 0.092, 0.092, 0.018, 14, mAl, -0.056, 0, 0, 0, 0, HP);
    for (var ci = 0; ci < 4; ci++) {
      var ca = ci * HP + PI / 4;
      ab(act, 0.072, 0.044, 0.044, mCu, 0, cos(ca) * 0.058, sin(ca) * 0.058, ca);
    }
    abt(act, -0.068, 0.056, 0, 0.012, 0.016, mSt, 'x', -1);
    abt(act, -0.068, -0.056, 0, 0.012, 0.016, mSt, 'x', -1);
    g.add(act);

    var enc = new T.Group();
    enc.position.set(0.195, 0.11, -0.04);
    ac(enc, 0.064, 0.064, 0.010, 14, mSt, -0.015, 0, 0, 0, 0, HP);
    ab(enc, 0.012, 0.08, 0.024, mAn, -0.015, 0.04, 0);
    ab(enc, 0.022, 0.15, 0.14, mPd, 0.024, -0.02, 0);
    ab(enc, 0.038, 0.048, 0.042, mPl, 0.002, 0.046, 0);
    ab(enc, 0.018, 0.042, 0.042, mIc, 0.040, -0.04, 0);
    atb(enc, [[0.03, -0.08, -0.03], [0.05, -0.18, -0.08], [-0.02, -0.26, -0.12]], 0.009, mWy, 10, 5);
    atb(enc, [[0.03, -0.08, 0.02], [0.06, -0.19, -0.04], [-0.01, -0.26, -0.09]], 0.009, mWb, 10, 5);
    g.add(enc);
    return g;
  }

  // 9. Brushless polygon spinner motor
  function buildSpinnerMotor() {
    var g = new T.Group();
    g.position.set(MOT_X, 0, MOT_Z);
    ac(g, 0.305, 0.305, 0.24, 16, mCD, 0, -0.28, 0);
    ac(g, 0.328, 0.328, 0.032, 16, mAl, 0, -0.365, 0);
    for (var fi = 0; fi < 4; fi++) {
      var fa = fi * HP + PI / 4, fx = cos(fa) * 0.345, fz = sin(fa) * 0.345;
      ac(g, 0.054, 0.054, 0.034, 10, mAl, fx, -0.364, fz);
      abt(g, fx, -0.346, fz, 0.018, 0.024, mSt);
    }

    ac(g, 0.125, 0.125, 0.18, 14, mTi, 0, -0.22, 0);
    for (var pi = 0; pi < 9; pi++) {
      var pa = pi * PI2 / 9, pc = cos(pa), ps = sin(pa);
      ab(g, 0.11, 0.12, 0.042, mTi, pc * 0.175, -0.185, ps * 0.175, 0, -pa);
      ab(g, 0.072, 0.138, 0.068, mCu, pc * 0.178, -0.185, ps * 0.178, 0, -pa);
      atr(g, 0.044, 0.010, 6, 10, mCu, pc * 0.182, -0.118, ps * 0.182, HP);
    }
    alt(g, [0.250, -0.26, 0.286, -0.26, 0.286, -0.11, 0.245, -0.10, 0.245, -0.13, 0.258, -0.14, 0.258, -0.26], 16, mAl);

    atr(g, 0.118, 0.014, 8, 16, mSt, 0, -0.105, 0, HP);
    atr(g, 0.074, 0.014, 8, 16, mSt, 0, -0.105, 0, HP);
    atr(g, 0.096, 0.008, 6, 16, mBr, 0, -0.100, 0, HP);
    for (var bi = 0; bi < 8; bi++) {
      var ba = bi * PI2 / 8;
      am(g, new T.SphereGeometry(0.016, 8, 6), mCe, cos(ba) * 0.096, -0.105, sin(ba) * 0.096);
    }

    ac(g, 0.088, 0.095, 0.042, 14, mSt, 0, -0.078, 0);
    ac(g, 0.054, 0.054, 0.30, 14, mSt, 0, 0.085, 0);
    ab(g, 0.018, 0.14, 0.022, mTi, 0.050, 0.09, 0);
    ac(g, 0.068, 0.068, 0.024, 6, mBr, 0, 0.238, 0);

    ac(g, 0.215, 0.215, 0.008, 16, mAn, 0, -0.088, 0);
    for (var ei = 0; ei < 12; ei++) {
      var ea = ei * PI2 / 12;
      ab(g, 0.044, 0.010, 0.012, mSt, cos(ea) * 0.175, -0.087, sin(ea) * 0.175, 0, -ea);
    }
    ab(g, 0.14, 0.020, 0.11, mPm, 0.24, -0.096, -0.18, 0, 0.52);
    ab(g, 0.042, 0.026, 0.034, mIc, 0.21, -0.082, -0.16, 0, 0.52);

    var phCols = [mLr, mWy, mWb];
    for (var wi = 0; wi < 3; wi++) {
      var ox = -0.04 + wi * 0.04;
      atb(g, [[ox, -0.26, -0.30], [ox, -0.28, -0.39], [ox * 1.1, -0.25, -0.46]], 0.011, phCols[wi], 10, 5);
    }
    return g;
  }

  // 10. Mainboard with SoC/FPGA
  function buildMainboard() {
    var g = new T.Group();
    g.position.set(0, 0.085, -0.66);
    var pg = me(rr(2.86, 0.78, 0.05), 0.032, 0.003, 1, 4, true);
    pg.rotateX(-HP);
    am(g, pg, mPm);

    var mPts = [[-1.34, -0.31], [0, -0.32], [1.34, -0.31], [-1.34, 0.31], [0, 0.32], [1.34, 0.31]];
    for (var mi = 0; mi < mPts.length; mi++) {
      ac(g, 0.042, 0.042, 0.036, 10, mAu, mPts[mi][0], 0, mPts[mi][1]);
      abt(g, mPts[mi][0], 0.018, mPts[mi][1], 0.018, 0.022, mSt);
    }
    ab(g, 2.74, 0.004, 0.016, mAu, 0, 0.017, -0.365);
    ab(g, 2.74, 0.004, 0.016, mAu, 0, 0.017, 0.365);

    // Main SoC / FPGA + IHS + TIM pad
    acb(g, 0.50, 0.044, 0.50, 0.022, 0.005, mPd, 0, 0.038, -0.02);
    acb(g, 0.42, 0.068, 0.42, 0.024, 0.008, mSt, 0, 0.090, -0.02);
    acb(g, 0.38, 0.056, 0.38, 0.018, 0.006, mTm, 0, 0.154, -0.02);
    for (var di = -3; di <= 3; di++) {
      ab(g, 0.028, 0.016, 0.016, mCe, di * 0.064, 0.024, -0.295);
      ab(g, 0.028, 0.016, 0.016, mCe, di * 0.064, 0.024, 0.255);
    }
    for (var sx = -1; sx <= 1; sx += 2) {
      acb(g, 0.17, 0.036, 0.26, 0.012, 0.004, mIc, sx * 0.44, 0.034, -0.02);
      for (var ti = -3; ti <= 3; ti++) ab(g, 0.14, 0.004, 0.010, mCu, sx * 0.31, 0.018, -0.02 + ti * 0.030);
    }

    // Right analog front-end & EMI fence
    acb(g, 0.22, 0.040, 0.22, 0.014, 0.004, mIc, 0.84, 0.036, 0.06);
    acb(g, 0.20, 0.038, 0.20, 0.014, 0.004, mIc, 1.14, 0.035, 0.06);
    ab(g, 0.14, 0.030, 0.12, mIc, 0.98, 0.031, -0.18);
    var fW = 0.68, fD = 0.52, fH = 0.095, fX = 0.98, fZ = -0.02;
    ab(g, fW, fH, 0.014, mEm, fX, 0.062, fZ - fD / 2);
    ab(g, fW, fH, 0.014, mEm, fX, 0.062, fZ + fD / 2);
    ab(g, 0.014, fH, fD, mEm, fX - fW / 2, 0.062, fZ);
    ab(g, 0.014, fH, fD, mEm, fX + fW / 2, 0.062, fZ);
    ab(g, fW, fH * 0.85, 0.012, mEm, fX, 0.056, fZ - 0.08);
    ab(g, 0.012, fH * 0.85, fD * 0.56, mEm, fX + 0.02, 0.056, fZ + 0.11);

    // Left MCU, PHY, flash, TCXOs & JTAG
    acb(g, 0.24, 0.042, 0.24, 0.014, 0.004, mIc, -0.88, 0.037, -0.04);
    acb(g, 0.18, 0.036, 0.18, 0.012, 0.004, mIc, -1.18, 0.034, -0.12);
    acb(g, 0.16, 0.034, 0.14, 0.010, 0.003, mIc, -1.16, 0.033, 0.14);
    acb(g, 0.085, 0.028, 0.062, 0.008, 0.003, mAu, -0.66, 0.030, -0.22);
    acb(g, 0.072, 0.026, 0.052, 0.008, 0.003, mAu, 0.56, 0.029, -0.24);
    ab(g, 0.16, 0.036, 0.065, mPl, -0.82, 0.034, -0.28);
    for (var ji = 0; ji < 5; ji++) {
      for (var jr = -1; jr <= 1; jr += 2) ac(g, 0.005, 0.005, 0.062, 6, mAu, -0.876 + ji * 0.028, 0.046, -0.28 + jr * 0.014);
    }
    for (var si = 0; si < 8; si++) {
      ab(g, 0.026, 0.016, 0.042, mCe, -1.16 + si * 0.054, 0.024, 0.28);
      ab(g, 0.024, 0.016, 0.038, mIc, -0.66, 0.024, -0.12 + si * 0.042);
    }

    // Front ZIF FPC sockets & underside mezzanine receptacles
    var fpcXs = [-1.02, 0.02, 0.98];
    for (var fi = 0; fi < fpcXs.length; fi++) {
      var fx = fpcXs[fi];
      ab(g, 0.24, 0.036, 0.072, mPl, fx, 0.034, 0.34);
      ab(g, 0.22, 0.016, 0.022, mCe, fx, 0.048, 0.365);
      afr(g, [fx, 0.038, 0.37], [fx, 0.095, 0.47], [fx, 0.042, 0.42], [fx, 0.092, 0.43], 0.15, 0.007, 8, mFp, [1, 0, 0]);
    }
    ab(g, 0.38, 0.056, 0.10, mPl, -0.34, -0.044, -0.14);
    ab(g, 0.32, 0.056, 0.10, mPl, 0.46, -0.044, -0.14);
    for (var pi = 0; pi < 8; pi++) ab(g, 0.014, 0.028, 0.055, mAu, -0.49 + pi * 0.042, -0.062, -0.14);
    return g;
  }

  // 11. PSU power supply & HV bias board
  function buildPsuBoard() {
    var g = new T.Group();
    g.position.set(0, -0.315, -0.66);
    var pg = me(rr(2.86, 0.78, 0.05), 0.032, 0.003, 1, 4, true);
    pg.rotateX(-HP);
    am(g, pg, mPp);

    var stPts = [[-1.34, -0.31], [0, -0.32], [1.34, -0.31], [-1.34, 0.31], [0, 0.32], [1.34, 0.31]];
    for (var si = 0; si < stPts.length; si++) {
      ac(g, 0.036, 0.036, 0.048, 6, mBr, stPts[si][0], -0.040, stPts[si][1]);
      abt(g, stPts[si][0], 0.016, stPts[si][1], 0.018, 0.020, mSt);
    }

    // Toroidal common-mode choke
    var choke = new T.Group();
    choke.position.set(-1.02, 0.115, -0.08);
    atr(choke, 0.118, 0.044, 10, 16, mIc);
    am(choke, new T.TubeGeometry(new HelicalToroidCurve(0.118, 0.052, 14), 88, 0.010, 5, true), mCu);
    ab(choke, 0.24, 0.022, 0.14, mPl, 0, -0.088, 0);
    g.add(choke);

    for (var ti = 0; ti < 2; ti++) {
      acb(g, 0.14, 0.058, 0.095, 0.010, 0.004, mIc, -1.04, 0.045, 0.16 + ti * 0.13);
      ab(g, 0.17, 0.018, 0.055, mSt, -1.04, 0.026, 0.16 + ti * 0.13);
    }
    ab(g, 0.16, 0.048, 0.068, mPl, -0.68, 0.040, -0.24);
    acb(g, 0.13, 0.088, 0.044, 0.008, 0.003, mLr, -0.68, 0.092, -0.24);
    ab(g, 0.11, 0.024, 0.065, mSt, -0.68, 0.028, 0.26);

    // Shielded inductors & polymer capacitors
    var indPts = [[-0.44, 0.12], [-0.14, 0.12], [0.16, 0.12], [-0.44, -0.14]];
    for (var ii = 0; ii < indPts.length; ii++) {
      var ix = indPts[ii][0], iz = indPts[ii][1];
      acb(g, 0.20, 0.115, 0.20, 0.020, 0.008, mIc, ix, 0.074, iz);
      ab(g, 0.214, 0.022, 0.12, mSt, ix, 0.028, iz);
      ac(g, 0.065, 0.065, 0.006, 12, mTi, ix, 0.134, iz);
    }
    var capPts = [[-0.72, 0.04], [-0.72, 0.24], [-0.14, -0.18], [0.16, -0.18], [0.42, 0.22], [0.42, 0.02]];
    for (var ci = 0; ci < capPts.length; ci++) {
      var cx = capPts[ci][0], cz = capPts[ci][1];
      ab(g, 0.135, 0.018, 0.135, mPl, cx, 0.025, cz);
      ac(g, 0.062, 0.062, 0.165, 12, mSt, cx, 0.112, cz);
      ac(g, 0.063, 0.063, 0.032, 12, mCb, cx, 0.176, cz);
      ab(g, 0.085, 0.004, 0.008, mTi, cx, 0.196, cz);
      ab(g, 0.008, 0.004, 0.085, mTi, cx, 0.196, cz);
    }

    // Power MOSFET bank + heatsink
    for (var qi = 0; qi < 4; qi++) ab(g, 0.085, 0.026, 0.085, mIc, -0.36 + qi * 0.17, 0.029, 0.30);
    acb(g, 0.68, 0.056, 0.11, 0.012, 0.004, mAn, -0.10, 0.072, 0.30);
    for (var hf = 0; hf < 9; hf++) ab(g, 0.018, 0.085, 0.10, mAn, -0.40 + hf * 0.075, 0.135, 0.30);

    // HV bias isolated section
    asc(g, 0.58, 0.185, 0.44, 0.014, mEm, 0.96, 0.108, -0.02, 3, 4);
    ab(g, 0.018, 0.036, 0.48, mCD, 0.63, 0, -0.02);
    acb(g, 0.18, 0.125, 0.16, 0.014, 0.005, mIc, 0.96, 0.078, 0.29);
    ab(g, 0.14, 0.072, 0.175, mWy, 0.96, 0.078, 0.29);
    for (var hc = 0; hc < 3; hc++) ab(g, 0.044, 0.024, 0.085, mCe, 0.70 + hc * 0.068, 0.028, 0.30);

    // Mezzanine headers & BLDC driver
    ab(g, 0.38, 0.048, 0.095, mPl, -0.34, 0.175, -0.14);
    ab(g, 0.32, 0.048, 0.095, mPl, 0.46, 0.175, -0.14);
    ab(g, 0.36, 0.14, 0.076, mPl, -0.34, 0.092, -0.14);
    ab(g, 0.30, 0.14, 0.076, mPl, 0.46, 0.092, -0.14);
    for (var mp = 0; mp < 8; mp++) ac(g, 0.007, 0.007, 0.048, 6, mAu, -0.49 + mp * 0.042, 0.212, -0.14);
    acb(g, 0.14, 0.032, 0.14, 0.010, 0.003, mIc, 0.12, 0.032, 0.31);
    ab(g, 0.13, 0.056, 0.068, mCe, 0.32, 0.044, 0.34);
    return g;
  }

  // 12. Automotive bulkhead connectors & internal harness
  function buildConnectors() {
    var g = new T.Group();

    // Connector A: Power / CAN / Sync
    var cA = new T.Group();
    cA.position.set(-0.42, -0.04, -1.22);
    am(cA, me(rr(0.56, 0.38, 0.045), 0.036, 0.006, 1, 5, true), mPl, 0, 0, -0.012);
    for (var bx = -1; bx <= 1; bx += 2) {
      for (var by = -1; by <= 1; by += 2) abt(cA, bx * 0.235, by * 0.145, -0.030, 0.018, 0.024, mSt, 'z', -1);
    }
    afm(cA, 0.42, 0.26, 0.036, 0.35, 0.19, 0.022, 0.23, 0.006, mPl, 0, 0, -0.135);
    ab(cA, 0.026, 0.068, 0.20, mPl, -0.215, 0.03, -0.14);
    ab(cA, 0.026, 0.048, 0.20, mPl, 0.215, -0.04, -0.14);
    acb(cA, 0.16, 0.044, 0.15, 0.012, 0.004, mLr, 0, 0.148, -0.14);
    ab(cA, 0.18, 0.024, 0.042, mLr, 0, 0.166, -0.20);
    ab(cA, 0.34, 0.18, 0.036, mCb, 0, 0, -0.04);
    for (var px = 0; px < 4; px++) {
      for (var py = -1; py <= 1; py += 2) ab(cA, 0.018, 0.012, 0.16, mAu, -0.114 + px * 0.076, py * 0.044, -0.125);
    }
    acb(cA, 0.38, 0.22, 0.095, 0.025, 0.006, mCD, 0, 0, 0.055);
    var wCols = [mLr, mAn, mWy, mWb];
    for (var wi = 0; wi < 4; wi++) {
      var wx = -0.105 + wi * 0.07;
      atb(cA, [[wx, -0.02, 0.09], [wx, -0.08, 0.16], [wx * 0.85, -0.15, 0.19]], 0.013, wCols[wi], 10, 6);
    }
    ab(cA, 0.28, 0.068, 0.072, mCe, 0, -0.165, 0.195);
    g.add(cA);

    // Connector B: Automotive Ethernet + Coax/FAKRA
    var cB = new T.Group();
    cB.position.set(0.44, -0.04, -1.22);
    am(cB, me(rr(0.52, 0.36, 0.042), 0.036, 0.006, 1, 5, true), mAl, 0, 0, -0.012);
    for (var fx = -1; fx <= 1; fx += 2) {
      for (var fy = -1; fy <= 1; fy += 2) abt(cB, fx * 0.215, fy * 0.135, -0.030, 0.018, 0.024, mSt, 'z', -1);
    }
    afm(cB, 0.20, 0.18, 0.024, 0.145, 0.125, 0.014, 0.22, 0.005, mCb, -0.095, 0, -0.13, 0, 4);
    ab(cB, 0.078, 0.036, 0.12, mCb, -0.095, 0.102, -0.13);
    ab(cB, 0.13, 0.11, 0.036, mPl, -0.095, 0, -0.045);
    for (var ep = -1; ep <= 1; ep += 2) {
      for (var er = -1; er <= 1; er += 2) ac(cB, 0.007, 0.007, 0.14, 6, mAu, -0.095 + ep * 0.032, er * 0.026, -0.12, HP);
    }
    ac(cB, 0.082, 0.088, 0.22, 16, mSt, 0.115, 0, -0.13, HP);
    atr(cB, 0.088, 0.011, 6, 16, mTi, 0.115, 0, -0.16);
    ac(cB, 0.062, 0.062, 0.20, 14, mAn, 0.115, 0, -0.142, HP);
    ac(cB, 0.042, 0.042, 0.16, 12, mCe, 0.115, 0, -0.12, HP);
    ac(cB, 0.012, 0.010, 0.19, 8, mAu, 0.115, 0, -0.135, HP);

    acb(cB, 0.36, 0.20, 0.088, 0.022, 0.005, mEm, 0, 0, 0.052);
    atb(cB, [[-0.09, 0.02, 0.08], [-0.09, 0.09, 0.15], [-0.06, 0.13, 0.19]], 0.017, mCb, 10, 6);
    atb(cB, [[0.11, 0.02, 0.08], [0.11, 0.09, 0.15], [0.08, 0.13, 0.19]], 0.015, mHs, 10, 6);
    ab(cB, 0.22, 0.055, 0.064, mEm, 0.01, 0.135, 0.195);
    g.add(cB);
    return g;
  }

  var spec = [
    ['housing', buildLowerHousing, [0, -0.95, 0]],
    ['housing', buildUpperCover, [0, 1.68, 0]],
    ['gasket', buildTopGasket, [0, 1.05, 0]],
    ['gasket', buildWindowGasket, [0, -0.06, 0.92]],
    ['gasket', buildRearSealsAndVent, [0.12, -0.34, -1.16]],
    ['window', buildWindow, [0, 0.04, 1.95]],
    ['heater', buildHeaterFilm, [0, -0.02, 1.42]],
    ['heater', buildWasherSystem, [0, 0.88, 1.45]],
    ['tx', buildTxModule, [-1.35, 0.20, 0.25]],
    ['rx', buildRxModule, [1.35, 0.20, 0.25]],
    ['polygon', buildPolygonMirror, [0.08, 0.62, 0.12]],
    ['galvo', buildGalvoMirror, [-0.82, 0.42, 0.58]],
    ['motor', buildSpinnerMotor, [0.08, -0.08, 0.10]],
    ['mainboard', buildMainboard, [0, 0.48, -0.45]],
    ['psu', buildPsuBoard, [0, -0.15, -0.55]],
    ['conn', buildConnectors, [0, -0.12, -1.68]]
  ];
  for (var i = 0; i < spec.length; i++) {
    parts.push({ id: spec[i][0], obj: spec[i][1](), ex: spec[i][2] });
  }
  return parts;
};
