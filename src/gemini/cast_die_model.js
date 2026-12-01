window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.cast_die = function (THREE) {
  var parts = [];
  var PI = Math.PI, HPI = PI * 0.5;

  class HelixCurve extends THREE.Curve {
    constructor(r, len, turns, x0, cy, cz, rEnd) {
      super();
      this.r = r;
      this.rEnd = rEnd != null ? rEnd : r;
      this.len = len;
      this.turns = turns;
      this.x0 = x0;
      this.cy = cy;
      this.cz = cz;
    }
    getPoint(t, target) {
      var v = target || new THREE.Vector3();
      var a = t * PI * 2 * this.turns;
      var rad = this.r + (this.rEnd - this.r) * t;
      return v.set(this.x0 + t * this.len, this.cy + Math.cos(a) * rad, this.cz + Math.sin(a) * rad);
    }
  }

  function mat(hex, m, r, extra) {
    var o = { color: hex, metalness: m, roughness: r };
    if (extra) for (var k in extra) o[k] = extra[k];
    return new THREE.MeshStandardMaterial(o);
  }

  var M = {
    fDark: mat(0x4c545e, 0.72, 0.38),
    fPlt: mat(0x3e454e, 0.66, 0.45),
    fRib: mat(0x58616c, 0.74, 0.35),
    h13: mat(0x8c95a0, 0.84, 0.27),
    hDrk: mat(0x5e6774, 0.85, 0.24),
    hBrt: mat(0xb0b9c3, 0.88, 0.18),
    chr: mat(0xdbe2e8, 0.94, 0.12),
    brz: mat(0xb98a3d, 0.82, 0.28),
    cuBe: mat(0xc77944, 0.85, 0.24),
    brs: mat(0xcfa44a, 0.84, 0.26),
    cBlu: mat(0x1b75d6, 0.45, 0.26),
    cCyn: mat(0x2cb7eb, 0.48, 0.22),
    cRed: mat(0xc23934, 0.44, 0.30),
    oAmb: mat(0xd18424, 0.56, 0.28),
    oBrn: mat(0x8c5124, 0.58, 0.32),
    hyd: mat(0x2e4e68, 0.54, 0.36),
    sld: mat(0x6b747f, 0.78, 0.32),
    al: mat(0xc7cfd7, 0.86, 0.21),
    slv: mat(0x464d56, 0.80, 0.32),
    vStl: mat(0x9ba5af, 0.78, 0.26),
    vBrt: mat(0xc0c8d0, 0.88, 0.20),
    spr: mat(0x2262b0, 0.62, 0.30),
    blt: mat(0x282d34, 0.76, 0.36),
    rub: mat(0x22262b, 0.12, 0.78),
    dl: mat(0xe6e9ec, 0.08, 0.55),
    gls: mat(0xa8d6ea, 0.15, 0.12, { transparent: true, opacity: 0.55 })
  };

  var gBoltHead = new THREE.CylinderGeometry(1, 1, 1, 8);
  var gBoltHex = new THREE.CylinderGeometry(0.56, 0.56, 0.35, 6);
  var gNut = new THREE.CylinderGeometry(1, 1, 1, 6);
  var gSph = new THREE.SphereGeometry(1, 10, 8);

  function grp() { return new THREE.Group(); }

  function add(p, geo, m, x, y, z, rx, ry, rz) {
    var mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) mesh.rotation.set(rx || 0, ry || 0, rz || 0);
    p.add(mesh);
    return mesh;
  }

  function box(p, w, h, d, m, x, y, z, rx, ry, rz) {
    return add(p, new THREE.BoxGeometry(w, h, d), m, x, y, z, rx, ry, rz);
  }

  function cyl(p, rt, rb, h, seg, m, x, y, z, rx, ry, rz) {
    return add(p, new THREE.CylinderGeometry(rt, rb, h, seg || 14), m, x, y, z, rx, ry, rz);
  }

  function cylX(p, rt, rb, h, seg, m, x, y, z) {
    return cyl(p, rt, rb, h, seg, m, x, y, z, 0, 0, HPI);
  }

  function cylZ(p, rt, rb, h, seg, m, x, y, z) {
    return cyl(p, rt, rb, h, seg, m, x, y, z, HPI, 0, 0);
  }

  function tor(p, R, r, m, x, y, z, rx, ry, rz, tSeg, rSeg) {
    return add(p, new THREE.TorusGeometry(R, r, rSeg || 8, tSeg || 16), m, x, y, z, rx, ry, rz);
  }

  function torX(p, R, r, m, x, y, z, tSeg, rSeg) {
    return tor(p, R, r, m, x, y, z, 0, HPI, 0, tSeg, rSeg);
  }

  function polyShape(pts) {
    var s = new THREE.Shape();
    s.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
    s.closePath();
    return s;
  }

  function rRect(w, h, r, cx, cy) {
    var x = (cx || 0) - w * 0.5, y = (cy || 0) - h * 0.5;
    var cr = Math.min(r || 0.02, w * 0.45, h * 0.45);
    var s = new THREE.Shape();
    s.moveTo(x + cr, y);
    s.lineTo(x + w - cr, y); s.quadraticCurveTo(x + w, y, x + w, y + cr);
    s.lineTo(x + w, y + h - cr); s.quadraticCurveTo(x + w, y + h, x + w - cr, y + h);
    s.lineTo(x + cr, y + h); s.quadraticCurveTo(x, y + h, x, y + h - cr);
    s.lineTo(x, y + cr); s.quadraticCurveTo(x, y, x + cr, y);
    return s;
  }

  function octRect(w, h, c, cx, cy) {
    var hw = w * 0.5, hh = h * 0.5, ox = cx || 0, oy = cy || 0;
    return polyShape([
      [ox - hw + c, oy - hh], [ox + hw - c, oy - hh], [ox + hw, oy - hh + c], [ox + hw, oy + hh - c],
      [ox + hw - c, oy + hh], [ox - hw + c, oy + hh], [ox - hw, oy + hh - c], [ox - hw, oy - hh + c]
    ]);
  }

  function cHole(u, v, r) {
    var h = new THREE.Path();
    h.absarc(u, v, r, 0, PI * 2, true);
    return h;
  }

  function rHole(u, v, w, h) {
    var p = new THREE.Path();
    p.moveTo(u - w * 0.5, v - h * 0.5);
    p.lineTo(u - w * 0.5, v + h * 0.5);
    p.lineTo(u + w * 0.5, v + h * 0.5);
    p.lineTo(u + w * 0.5, v - h * 0.5);
    p.closePath();
    return p;
  }

  function ext(p, sh, thk, bev, m, cx, cy, cz, cSeg, alongZ) {
    var b = bev || 0, dep = Math.max(0.002, thk - 2 * b);
    var g = new THREE.ExtrudeGeometry(sh, {
      depth: dep, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b,
      bevelSegments: 1, curveSegments: cSeg || 6
    });
    g.translate(0, 0, -dep * 0.5);
    return add(p, g, m, cx, cy, cz, 0, alongZ ? 0 : -HPI, 0);
  }

  function cBox(p, dx, dy, dz, bev, m, x, y, z) {
    var b = Math.min(bev || 0.012, dx * 0.25, dy * 0.25, dz * 0.25);
    return ext(p, octRect(dz - 2 * b, dy - 2 * b, b, 0, 0), dx, b, m, x, y, z, 2);
  }

  function lathe(p, pts, seg, m, x, y, z, alongY) {
    var v2 = [];
    for (var i = 0; i < pts.length; i++) v2.push(new THREE.Vector2(pts[i][0], pts[i][1]));
    return add(p, new THREE.LatheGeometry(v2, seg || 16), m, x, y, z, 0, 0, alongY ? 0 : -HPI);
  }

  function pipe(p, pts, r, tSeg, rSeg, m) {
    var v3 = [];
    for (var i = 0; i < pts.length; i++) v3.push(new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]));
    var curve = new THREE.CatmullRomCurve3(v3, false, 'catmullrom', 0.25);
    return add(p, new THREE.TubeGeometry(curve, tSeg || 20, r, rSeg || 8, false), m);
  }

  function bolt(p, r, h, x, y, z, ax, m) {
    var g = grp();
    g.position.set(x, y, z);
    if (ax === 'x') g.rotation.z = -HPI;
    else if (ax === '-x') g.rotation.z = HPI;
    else if (ax === '-y') g.rotation.z = PI;
    else if (ax === 'z') g.rotation.x = HPI;
    else if (ax === '-z') g.rotation.x = -HPI;
    var hd = new THREE.Mesh(gBoltHead, m || M.blt);
    hd.scale.set(r, h, r);
    hd.position.y = h * 0.5;
    g.add(hd);
    var hx = new THREE.Mesh(gBoltHex, M.rub);
    hx.scale.set(r, h * 0.5, r);
    hx.position.y = h * 0.92;
    g.add(hx);
    p.add(g);
    return g;
  }

  function hexNut(p, r, h, x, y, z, ax, m) {
    var mesh = new THREE.Mesh(gNut, m || M.brs);
    mesh.scale.set(r, h, r);
    mesh.position.set(x, y, z);
    if (ax === 'x') mesh.rotation.z = -HPI;
    else if (ax === 'z') mesh.rotation.x = HPI;
    p.add(mesh);
    return mesh;
  }

  function eyeBolt(p, x, y, z, m) {
    var bm = m || M.fRib;
    cyl(p, 0.048, 0.056, 0.026, 12, bm, x, y + 0.013, z);
    cyl(p, 0.030, 0.038, 0.036, 10, bm, x, y + 0.040, z);
    torX(p, 0.062, 0.020, bm, x, y + 0.112, z, 14, 8);
  }

  function dialGauge(p, x, y, z, dir, r) {
    var gr = r || 0.052, g = grp();
    g.position.set(x, y, z);
    cyl(g, 0.012, 0.014, 0.042, 8, M.brs, 0, -0.021, 0);
    hexNut(g, 0.020, 0.016, 0, -0.016, 0, 'y', M.brs);
    var d = grp();
    d.position.set(0, gr * 0.9, 0);
    if (dir === 'z') d.rotation.x = HPI;
    else if (dir === '-z') d.rotation.x = -HPI;
    else if (dir === 'x') d.rotation.z = -HPI;
    cyl(d, gr, gr, 0.028, 14, M.vStl, 0, 0, 0);
    cyl(d, gr * 0.84, gr * 0.84, 0.008, 14, M.dl, 0, 0.013, 0);
    tor(d, gr * 0.92, 0.007, M.chr, 0, 0.014, 0, HPI, 0, 0, 14, 6);
    for (var i = 0; i < 7; i++) {
      var a = -2.1 + i * 0.7;
      box(d, 0.004, 0.004, gr * 0.22, M.blt, Math.sin(a) * gr * 0.62, 0.017, -Math.cos(a) * gr * 0.62, 0, -a, 0);
    }
    box(d, 0.005, 0.005, gr * 0.62, M.cRed, 0.009, 0.019, -0.009, 0, -0.72, 0);
    cyl(d, 0.008, 0.008, 0.008, 8, M.blt, 0, 0.019, 0);
    g.add(d);
    p.add(g);
    return g;
  }

  // Shared coordinate tables for exact mating alignment
  var CORNERS = [[-0.88, -0.88], [-0.88, 0.88], [0.88, -0.88], [0.88, 0.88]];
  var EJ_PINS = [
    [0.44, -0.46, 0], [0.44, -0.18, 0], [0.44, 0.18, 0], [0.44, 0.46, 0],
    [0.28, -0.16, 1], [0.28, 0.16, 1], [0.14, -0.50, 0], [0.14, 0.50, 0],
    [-0.18, -0.46, 0], [-0.18, -0.20, 0], [-0.18, 0.20, 0], [-0.18, 0.46, 0]
  ];
  var RET_PINS = [[0.58, -0.52], [0.58, 0.52], [-0.54, -0.52], [-0.54, 0.52]];
  var EJ_GUIDES = [[0.60, -0.66], [0.60, 0.66], [-0.60, -0.66], [-0.60, 0.66]];
  var SUP_INNER = [[0, -0.34], [0, 0.34]];
  var SUP_OUTER = [[0.46, -0.88], [0.46, 0.88], [-0.46, -0.88], [-0.46, 0.88]];
  var MV_JETS = [[0.14, 0], [0.14, -0.18], [0.14, 0.18], [0.30, 0], [-0.02, -0.16], [-0.02, 0.16]];
  var ST_JETS = [[0.34, -0.22], [0.34, 0.22], [-0.08, -0.22], [-0.08, 0.22]];
  var SHOT_Y = -0.42;

  // 1. FRAME (模架：定模套板、底板 / 动模套板、支承板、模脚、撑头与底板)
  function addClampSlots(g, x) {
    for (var sy = -1; sy <= 1; sy += 2) {
      for (var iz = -1; iz <= 1; iz += 2) {
        box(g, 0.124, 0.075, 0.10, M.blt, x, sy * 1.185, iz * 0.68);
        box(g, 0.124, 0.075, 0.10, M.blt, x, sy * 1.185, iz * 0.24);
      }
    }
  }

  function buildBolsterFrontSurround(g, xMid, isMoving) {
    var bev = 0.014, thk = 0.44, fDir = isMoving ? '-x' : 'x', sg = isMoving ? 1 : -1;
    var botSh = octRect(2.20 - 2 * bev, 0.44 - 2 * bev, 0.06, 0, -0.88);
    botSh.holes.push(cHole(-0.88, -0.88, 0.096 + bev), cHole(0.88, -0.88, 0.096 + bev));
    ext(g, botSh, thk, bev, M.fDark, xMid, 0, 0, 8);

    var zIn = 0.36 + bev, zMid = 0.68 + bev, zOut = 1.10 - bev;
    var yLow = 0.38 + bev, yMid = 0.76 + bev, yTop = 1.10 - bev, ch = 0.06;
    var uBase = [
      [zMid, yLow], [zOut, yLow], [zOut, yTop - ch], [zOut - ch, yTop],
      [zIn, yTop], [zIn, yMid], [zMid, yMid]
    ];
    for (var s = -1; s <= 1; s += 2) {
      var uPts = [];
      for (var ui = 0; ui < uBase.length; ui++) {
        var idx = s > 0 ? ui : uBase.length - 1 - ui;
        uPts.push([s * uBase[idx][0], uBase[idx][1]]);
      }
      var uSh = polyShape(uPts);
      uSh.holes.push(cHole(s * 0.88, 0.88, 0.096 + bev));
      ext(g, uSh, thk, bev, M.fDark, xMid, 0, 0, 8);

      cBox(g, 0.34, 0.45, 0.41, 0.012, M.fDark, sg * 0.17, -0.43, s * 0.89);
      cBox(g, 0.10, 0.23, 0.41, 0.008, M.fDark, sg * 0.39, -0.32, s * 0.89);
      cBox(g, 0.10, 0.09, 0.41, 0.008, M.fDark, sg * 0.39, -0.61, s * 0.89);
      box(g, 0.40, 0.022, 0.40, M.fRib, xMid, -0.195, s * 0.89);
      box(g, 0.40, 0.022, 0.40, M.fRib, xMid, 0.375, s * 0.89);
      box(g, 0.06, 0.07, 0.07, M.blt, sg * 0.03, -1.07, s * 1.07);
      box(g, 0.06, 0.07, 0.07, M.blt, sg * 0.03, 1.07, s * 1.07);
      bolt(g, 0.026, 0.020, 0, -0.92, s * 0.42, fDir);
      bolt(g, 0.026, 0.020, 0, 0.94, s * 0.52, fDir);
      bolt(g, 0.024, 0.018, 0, -0.42, s * 0.88, fDir);

      var portX = isMoving ? 0.56 : -0.60;
      cBox(g, 0.36, 0.14, 0.026, 0.006, M.fRib, portX, -0.50, s * 1.105);
      for (var k = -1; k <= 1; k += 2) {
        cylZ(g, 0.026, 0.028, 0.026, 10, M.brs, portX + k * 0.11, -0.50, s * 1.115);
        cylZ(g, 0.022, 0.024, 0.024, 10, M.brs, portX + k * 0.11, -0.78, s * 1.110);
      }
    }
    box(g, 0.18, 0.12, 0.012, M.vBrt, xMid, 0.56, 1.102);
    for (var rx = -1; rx <= 1; rx += 2) {
      for (var ry = -1; ry <= 1; ry += 2) {
        cylZ(g, 0.008, 0.008, 0.016, 6, M.blt, xMid + rx * 0.07, 0.56 + ry * 0.04, 1.106);
      }
    }
  }

  var stFrame = grp();
  (function () {
    var bev = 0.016;
    var clampSh = octRect(2.24 - 2 * bev, 2.44 - 2 * bev, 0.08);
    clampSh.holes.push(cHole(0, SHOT_Y, 0.215 + bev));
    ext(stFrame, clampSh, 0.12, bev, M.fPlt, -0.84, 0, 0, 8);
    addClampSlots(stFrame, -0.84);

    var webSh = octRect(2.20 - 2 * bev, 2.20 - 2 * bev, 0.08);
    webSh.holes.push(cHole(0, SHOT_Y, 0.215 + bev));
    for (var i = 0; i < CORNERS.length; i++) webSh.holes.push(cHole(CORNERS[i][1], CORNERS[i][0], 0.096 + bev));
    ext(stFrame, webSh, 0.34, bev, M.fDark, -0.61, 0, 0, 8);
    buildBolsterFrontSurround(stFrame, -0.22, false);

    for (var bz = -0.88; bz <= 0.89; bz += 0.44) {
      bolt(stFrame, 0.030, 0.024, -0.90, 1.02, bz, '-x');
      bolt(stFrame, 0.030, 0.024, -0.90, -1.02, bz, '-x');
    }
    for (var by = -0.50; by <= 0.51; by += 0.50) {
      bolt(stFrame, 0.030, 0.024, -0.90, by, -0.98, '-x');
      bolt(stFrame, 0.030, 0.024, -0.90, by, 0.98, '-x');
    }
    eyeBolt(stFrame, -0.60, 1.10, -0.62);
    eyeBolt(stFrame, -0.60, 1.10, 0.62);
  })();

  var mvFrame = grp();
  (function () {
    var bev = 0.016, i;
    buildBolsterFrontSurround(mvFrame, 0.22, true);

    var supSh = octRect(2.20 - 2 * bev, 2.20 - 2 * bev, 0.08);
    for (i = 0; i < EJ_PINS.length; i++) supSh.holes.push(cHole(EJ_PINS[i][1], EJ_PINS[i][0], 0.024 + bev));
    for (i = 0; i < RET_PINS.length; i++) supSh.holes.push(cHole(RET_PINS[i][1], RET_PINS[i][0], 0.034 + bev));
    for (i = 0; i < CORNERS.length; i++) supSh.holes.push(cHole(CORNERS[i][1], CORNERS[i][0], 0.068 + bev));
    ext(mvFrame, supSh, 0.24, bev, M.fRib, 0.56, 0, 0, 6);

    for (var sy = -1; sy <= 1; sy += 2) {
      cBox(mvFrame, 0.62, 0.36, 2.20, 0.014, M.fPlt, 0.99, sy * 0.92, 0);
      for (var sz = -1; sz <= 1; sz += 2) {
        box(mvFrame, 0.44, 0.20, 0.024, M.fDark, 0.99, sy * 0.92, sz * 1.095);
        box(mvFrame, 0.05, 0.22, 0.030, M.fRib, 0.99, sy * 0.92, sz * 1.102);
      }
      for (var rz = -0.68; rz <= 0.69; rz += 0.68) {
        box(mvFrame, 0.54, 0.022, 0.08, M.fRib, 0.99, sy * 1.105, rz);
      }
    }

    function addSupportPillars(arr, r, rCap, m) {
      for (var k = 0; k < arr.length; k++) {
        cylX(mvFrame, r, r, 0.62, 14, m, 0.99, arr[k][0], arr[k][1]);
        cylX(mvFrame, rCap, rCap, 0.034, 14, M.fDark, 0.70, arr[k][0], arr[k][1]);
        cylX(mvFrame, rCap, rCap, 0.034, 14, M.fDark, 1.28, arr[k][0], arr[k][1]);
      }
    }
    addSupportPillars(SUP_OUTER, 0.066, 0.078, M.fRib);
    addSupportPillars(SUP_INNER, 0.052, 0.062, M.hDrk);

    var rearSh = octRect(2.24 - 2 * bev, 2.44 - 2 * bev, 0.08);
    rearSh.holes.push(cHole(0, 0, 0.155 + bev));
    ext(mvFrame, rearSh, 0.12, bev, M.fPlt, 1.36, 0, 0, 8);
    addClampSlots(mvFrame, 1.36);
    for (var cy2 = -1; cy2 <= 1; cy2 += 2) {
      for (var bz2 = -0.88; bz2 <= 0.89; bz2 += 0.44) {
        bolt(mvFrame, 0.030, 0.024, 1.42, cy2 * 0.96, bz2, 'x');
      }
    }
    eyeBolt(mvFrame, 0.56, 1.10, -0.62);
    eyeBolt(mvFrame, 0.56, 1.10, 0.62);
  })();

  // Shared outer retention rim for cavity & core inserts
  function buildInsertRim(g, sg) {
    var b = 0.008, fx = sg * 0.005, fDir = sg > 0 ? '-x' : 'x';
    cBox(g, 0.43, 0.08, 1.34, b, M.hDrk, sg * 0.22, 0.71, 0);
    cBox(g, 0.43, 0.08, 1.34, b, M.hDrk, sg * 0.22, -0.61, 0);
    for (var s = -1; s <= 1; s += 2) {
      cBox(g, 0.43, 0.42, 0.085, b, M.hDrk, sg * 0.22, 0.46, s * 0.625);
      cBox(g, 0.43, 0.48, 0.085, b, M.hDrk, sg * 0.22, -0.33, s * 0.625);
      cBox(g, 0.25, 0.34, 0.085, b, M.hDrk, sg * 0.31, 0.09, s * 0.625);
      box(g, 0.16, 0.05, 0.022, M.chr, sg * 0.24, 0.50, s * 0.672);
      box(g, 0.16, 0.05, 0.022, M.chr, sg * 0.24, -0.44, s * 0.672);
      var bPos = [[0.71, 0.56], [0.71, 0.24], [-0.61, 0.56], [-0.61, 0.24]];
      for (var k = 0; k < bPos.length; k++) bolt(g, 0.020, 0.016, fx, bPos[k][0], s * bPos[k][1], fDir);
    }
  }

  // 2. CAVITY (定模型腔镶块，拼块式)
  var cavOuter = grp(), cavSplit = grp();
  (function () {
    var b = 0.008;
    buildInsertRim(cavOuter, -1);

    // Lower gate / sprue sub-insert block
    var sprRear = rRect(0.48 - 2 * b, 0.38 - 2 * b, 0.03, 0, -0.37);
    sprRear.holes.push(cHole(0, SHOT_Y, 0.205 + b));
    ext(cavOuter, sprRear, 0.28, b, M.h13, -0.29, 0, 0, 10);

    var gateSh = rRect(1.14 - 2 * b, 0.38 - 2 * b, 0.03, 0, -0.37);
    gateSh.holes.push(cHole(0, SHOT_Y, 0.136 + b));
    ext(cavOuter, gateSh, 0.11, b, M.h13, -0.095, 0, 0, 10);
    for (var s2 = -1; s2 <= 1; s2 += 2) {
      cBox(cavOuter, 0.036, 0.36, 0.16, 0.005, M.hBrt, -0.023, -0.37, s2 * 0.49);
      bolt(cavOuter, 0.018, 0.014, -0.005, -0.37, s2 * 0.50, 'x');
    }
    for (var rIdx = -1; rIdx <= 1; rIdx++) box(cavOuter, 0.018, 0.12, 0.032, M.hDrk, -0.032, -0.24, rIdx * 0.22);

    // Upper overflow & vent collector sub-block
    ext(cavOuter, rRect(1.14 - 2 * b, 0.21 - 2 * b, 0.02, 0, 0.555), 0.26, b, M.h13, -0.20, 0, 0, 6);
    cBox(cavOuter, 0.065, 0.055, 1.14, 0.005, M.hBrt, -0.038, 0.478, 0);
    cBox(cavOuter, 0.065, 0.055, 0.40, 0.005, M.hBrt, -0.038, 0.632, -0.37);
    cBox(cavOuter, 0.065, 0.055, 0.40, 0.005, M.hBrt, -0.038, 0.632, 0.37);
    for (var oz = -0.40; oz <= 0.41; oz += 0.266) cBox(cavOuter, 0.062, 0.10, 0.045, 0.005, M.h13, -0.038, 0.555, oz);
    for (var bz = -0.48; bz <= 0.49; bz += 0.32) bolt(cavOuter, 0.016, 0.014, -0.005, 0.62, bz, 'x');

    // Removable modular split sub-inserts (central + left/right wings)
    var cBackSh = rRect(0.70 - 2 * b, 0.59 - 2 * b, 0.025, 0, 0.135);
    for (var ji = 0; ji < ST_JETS.length; ji++) cBackSh.holes.push(cHole(ST_JETS[ji][1], ST_JETS[ji][0], 0.025 + b));
    ext(cavSplit, cBackSh, 0.04, b, M.h13, -0.31, 0, 0, 6);

    var cWallSh = rRect(0.70 - 2 * b, 0.59 - 2 * b, 0.025, 0, 0.135);
    cWallSh.holes.push(rHole(0, 0.14, 0.58 + 2 * b, 0.50 + 2 * b));
    ext(cavSplit, cWallSh, 0.285, b, M.hBrt, -0.148, 0, 0, 6);

    torX(cavSplit, 0.145, 0.018, M.hBrt, -0.275, 0.14, 0, 18, 8);
    torX(cavSplit, 0.075, 0.014, M.h13, -0.278, 0.14, 0, 14, 8);
    for (var a = 0; a < 6; a++) {
      var ang = a * PI / 3;
      box(cavSplit, 0.024, 0.024, 0.11, M.h13, -0.278, 0.14 + Math.sin(ang) * 0.20, Math.cos(ang) * 0.20, ang, 0, 0);
    }
    for (var cs = -1; cs <= 1; cs += 2) {
      cBox(cavSplit, 0.09, 0.08, 0.10, 0.006, M.cuBe, -0.052, 0.395, cs * 0.28);
      bolt(cavSplit, 0.015, 0.012, -0.005, 0.395, cs * 0.28, 'x');
      bolt(cavSplit, 0.015, 0.012, -0.005, -0.13, cs * 0.28, 'x');
    }

    for (var ws = -1; ws <= 1; ws += 2) {
      cBox(cavSplit, 0.15, 0.58, 0.205, 0.008, M.hDrk, -0.255, 0.135, ws * 0.475);
      cBox(cavSplit, 0.175, 0.165, 0.205, 0.007, M.hDrk, -0.093, 0.345, ws * 0.475);
      cBox(cavSplit, 0.175, 0.085, 0.205, 0.006, M.hDrk, -0.093, -0.120, ws * 0.475);
      box(cavSplit, 0.06, 0.028, 0.16, M.hBrt, -0.165, 0.245, ws * 0.475);
      box(cavSplit, 0.06, 0.028, 0.16, M.hBrt, -0.165, -0.065, ws * 0.475);
      bolt(cavSplit, 0.016, 0.014, -0.005, 0.36, ws * 0.48, 'x');
      bolt(cavSplit, 0.016, 0.014, -0.005, -0.12, ws * 0.48, 'x');
      cylX(cavSplit, 0.014, 0.014, 0.024, 10, M.chr, -0.012, 0.31, ws * 0.42);
    }
  })();

  // 3. CORE (动模型芯镶块)
  var coreGrp = grp();
  (function () {
    var b = 0.008, i;
    buildInsertRim(coreGrp, 1);

    var baseSh = rRect(1.16 - 2 * b, 1.24 - 2 * b, 0.03, 0, 0.05);
    baseSh.holes.push(cHole(0, SHOT_Y, 0.155 + b));
    for (i = 0; i < EJ_PINS.length; i++) baseSh.holes.push(cHole(EJ_PINS[i][1], EJ_PINS[i][0], 0.020 + b));
    for (i = 0; i < RET_PINS.length; i++) baseSh.holes.push(cHole(RET_PINS[i][1], RET_PINS[i][0], 0.032 + b));
    for (i = 0; i < MV_JETS.length; i++) baseSh.holes.push(cHole(MV_JETS[i][1], MV_JETS[i][0], 0.024 + b));
    ext(coreGrp, baseSh, 0.29, b, M.h13, 0.185, 0, 0, 6);

    var topLand = rRect(1.14 - 2 * b, 0.28 - 2 * b, 0.02, 0, 0.52);
    for (i = 0; i < 4; i++) topLand.holes.push(cHole(EJ_PINS[i][1], EJ_PINS[i][0], 0.020 + b));
    topLand.holes.push(cHole(-0.52, 0.58, 0.032 + b), cHole(0.52, 0.58, 0.032 + b));
    ext(coreGrp, topLand, 0.035, 0.004, M.hBrt, 0.023, 0, 0, 6);

    var t1Sh = octRect(0.50, 0.44, 0.06, 0, 0.14);
    t1Sh.holes.push(cHole(-0.16, 0.28, 0.022), cHole(0.16, 0.28, 0.022));
    ext(coreGrp, t1Sh, 0.12, 0.010, M.hBrt, -0.02, 0, 0, 6);

    lathe(coreGrp, [[0.001, -0.19], [0.105, -0.19], [0.122, -0.175], [0.155, -0.07], [0.001, -0.07]], 16, M.hBrt, 0, 0.14, 0);
    lathe(coreGrp, [[0.001, -0.22], [0.072, -0.22], [0.095, -0.205], [0.102, -0.185], [0.001, -0.185]], 16, M.cuBe, 0, 0.14, 0);
    bolt(coreGrp, 0.016, 0.012, -0.22, 0.14, 0, '-x');

    for (var ra = 0; ra < 6; ra++) {
      var rAng = ra * PI / 3 + PI / 6;
      cBox(coreGrp, 0.11, 0.026, 0.11, 0.005, M.h13, -0.12, 0.14 + Math.sin(rAng) * 0.165, Math.cos(rAng) * 0.165);
      cylX(coreGrp, 0.020, 0.028, 0.10, 12, M.chr, -0.135, 0.14 + Math.sin(rAng) * 0.19, Math.cos(rAng) * 0.19);
    }

    for (var ws = -1; ws <= 1; ws += 2) {
      cBox(coreGrp, 0.12, 0.095, 0.18, 0.008, M.h13, -0.03, 0.32, ws * 0.44);
      cBox(coreGrp, 0.09, 0.065, 0.16, 0.006, M.h13, -0.015, -0.10, ws * 0.44);
      box(coreGrp, 0.14, 0.024, 0.14, M.brz, 0.02, 0.26, ws * 0.44);
      box(coreGrp, 0.14, 0.024, 0.14, M.brz, 0.02, -0.075, ws * 0.44);
      cylX(coreGrp, 0.016, 0.022, 0.12, 10, M.cuBe, -0.08, 0.32, ws * 0.44);
      cylX(coreGrp, 0.036, 0.042, 0.06, 12, M.hDrk, 0.02, 0.14, ws * 0.50);
    }
    torX(coreGrp, 0.162, 0.014, M.hDrk, 0.045, SHOT_Y, 0, 18, 8);
  })();

  // 4. SLIDE (侧向滑块、抽芯油缸与楔紧块)
  function buildSlideAndHeel(s) {
    var sl = grp(), hl = grp(), cy = 0.09, cx = 0.14;

    // Side core nose & pins
    cBox(sl, 0.25, 0.24, 0.38, 0.010, M.hBrt, 0.02, cy, s * 0.485);
    cyl(sl, 0.062, 0.074, 0.06, 14, M.cuBe, 0.02, cy, s * 0.30, s * HPI, 0, 0);
    cyl(sl, 0.024, 0.030, 0.11, 12, M.chr, -0.05, cy + 0.055, s * 0.34, s * HPI, 0, 0);
    cyl(sl, 0.024, 0.030, 0.11, 12, M.chr, 0.09, cy - 0.055, s * 0.34, s * HPI, 0, 0);
    bolt(sl, 0.015, 0.014, 0.02, cy + 0.12, s * 0.56, 'y');
    bolt(sl, 0.015, 0.014, 0.02, cy - 0.12, s * 0.56, '-y');

    function extXZ(parent, pts, depth, m) {
      var g = new THREE.ExtrudeGeometry(polyShape(pts), {
        depth: depth, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.010, bevelSegments: 1
      });
      g.translate(0, 0, -depth * 0.5);
      return add(parent, g, m, 0, cy, 0, s > 0 ? HPI : -HPI, 0, 0);
    }

    // Slide carrier with 18-deg wedge locking ramp
    extXZ(sl, [[-0.20, 0.68], [0.36, 0.68], [0.36, 1.16], [-0.04, 1.16], [-0.20, 0.80]], 0.48, M.sld);
    box(sl, 0.022, 0.40, 0.34, M.brz, -0.132, cy, s * 0.985, 0, s * Math.atan2(0.16, 0.36), 0);
    box(sl, 0.44, 0.018, 0.40, M.brz, 0.10, cy - 0.258, s * 0.92);
    box(sl, 0.44, 0.018, 0.40, M.brz, 0.10, cy + 0.258, s * 0.92);

    for (var gy = -1; gy <= 1; gy += 2) {
      cBox(sl, 0.48, 0.042, 0.38, 0.005, M.fDark, 0.12, cy + gy * 0.285, s * 0.92);
      box(sl, 0.46, 0.014, 0.06, M.brz, 0.12, cy + gy * 0.262, s * 0.74);
      for (var gx = -0.04; gx <= 0.29; gx += 0.16) bolt(sl, 0.016, 0.014, gx, cy + gy * 0.306, s * 0.92, gy > 0 ? 'y' : '-y');
    }

    // Hydraulic cylinder mounting bridge
    for (var bx = -1; bx <= 1; bx += 2) {
      cBox(sl, 0.045, 0.36, 0.25, 0.006, M.fPlt, cx + bx * 0.14, cy, s * 1.29);
      box(sl, 0.024, 0.055, 0.20, M.fRib, cx + bx * 0.14, cy + 0.18, s * 1.29);
      box(sl, 0.024, 0.055, 0.20, M.fRib, cx + bx * 0.14, cy - 0.18, s * 1.29);
    }
    cBox(sl, 0.38, 0.38, 0.036, 0.008, M.fDark, cx, cy, s * 1.415);

    // Tie-rod hydraulic cylinder
    cylZ(sl, 0.138, 0.138, 0.42, 16, M.hyd, cx, cy, s * 1.69);
    cBox(sl, 0.35, 0.35, 0.056, 0.010, M.fDark, cx, cy, s * 1.465);
    cBox(sl, 0.35, 0.35, 0.062, 0.010, M.fDark, cx, cy, s * 1.925);
    for (var tx = -1; tx <= 1; tx += 2) {
      for (var ty = -1; ty <= 1; ty += 2) {
        cylZ(sl, 0.016, 0.016, 0.56, 8, M.chr, cx + tx * 0.135, cy + ty * 0.135, s * 1.695);
        hexNut(sl, 0.026, 0.020, cx + tx * 0.135, cy + ty * 0.135, s * 1.965, 'z', M.chr);
        hexNut(sl, 0.026, 0.020, cx + tx * 0.135, cy + ty * 0.135, s * 1.425, 'z', M.chr);
      }
    }
    cylZ(sl, 0.050, 0.050, 0.30, 14, M.chr, cx, cy, s * 1.30);
    cylZ(sl, 0.072, 0.072, 0.036, 14, M.brz, cx, cy, s * 1.42);
    cBox(sl, 0.14, 0.14, 0.07, 0.008, M.hDrk, cx, cy, s * 1.185);
    cyl(sl, 0.022, 0.022, 0.16, 10, M.chr, cx, cy, s * 1.185);

    // Hydraulic ports & hoses
    for (var pZ = 0; pZ < 2; pZ++) {
      var pz = s * (pZ === 0 ? 1.47 : 1.92);
      box(sl, 0.08, 0.055, 0.06, M.fRib, cx, cy + 0.19, pz);
      hexNut(sl, 0.024, 0.024, cx, cy + 0.23, pz, 'y', M.brs);
      cyl(sl, 0.016, 0.016, 0.045, 8, M.brs, cx, cy + 0.255, pz);
      cylX(sl, 0.015, 0.015, 0.055, 8, M.brs, cx - 0.03, cy + 0.275, pz);
      pipe(sl, [[cx - 0.055, cy + 0.275, pz], [cx - 0.14, cy + 0.26, pz], [cx - 0.18, cy + 0.19, pz]], 0.012, 10, 6, M.rub);
    }

    // Inductive limit switch
    box(sl, 0.022, 0.06, 0.22, M.fRib, cx + 0.185, cy + 0.14, s * 1.56);
    cBox(sl, 0.048, 0.052, 0.075, 0.004, M.oAmb, cx + 0.21, cy + 0.14, s * 1.48);
    cylZ(sl, 0.010, 0.010, 0.05, 8, M.chr, cx + 0.21, cy + 0.14, s * 1.425);

    // Separate wedge heel lock block
    extXZ(hl, [[-0.43, 0.80], [-0.22, 0.80], [-0.06, 1.16], [-0.06, 1.23], [-0.43, 1.23]], 0.44, M.hDrk);
    for (var hy = -0.14; hy <= 0.15; hy += 0.28) {
      bolt(hl, 0.022, 0.018, -0.43, cy + hy, s * 0.94, '-x');
      bolt(hl, 0.022, 0.018, -0.43, cy + hy, s * 1.12, '-x');
    }
    return { slide: sl, heel: hl };
  }

  var frontSlide = buildSlideAndHeel(1);
  var backSlide = buildSlideAndHeel(-1);

  // 5. EJECTOR (顶针板、成排顶针、垃圾钉与蓝弹簧复位杆)
  var ejGrp = grp();
  (function () {
    var b = 0.010, i;
    function makeEjPlate(xMid, m) {
      var sh = octRect(1.48 - 2 * b, 1.36 - 2 * b, 0.06);
      for (var k = 0; k < SUP_INNER.length; k++) sh.holes.push(cHole(SUP_INNER[k][1], SUP_INNER[k][0], 0.062 + b));
      for (var j = 0; j < EJ_GUIDES.length; j++) sh.holes.push(cHole(EJ_GUIDES[j][1], EJ_GUIDES[j][0], 0.045 + b));
      ext(ejGrp, sh, 0.098, b, m, xMid, 0, 0, 6);
    }
    makeEjPlate(1.07, M.h13);
    makeEjPlate(1.17, M.fDark);

    var ejBolts = [[0.56, -0.26], [0.56, 0.26], [-0.56, -0.26], [-0.56, 0.26], [0.20, -0.62], [0.20, 0.62], [-0.20, -0.62], [-0.20, 0.62]];
    for (i = 0; i < ejBolts.length; i++) bolt(ejGrp, 0.022, 0.018, 1.22, ejBolts[i][0], ejBolts[i][1], 'x');

    var stops = [[0.46, -0.58], [0.46, 0.58], [-0.46, -0.58], [-0.46, 0.58], [0, -0.62], [0, 0.62]];
    for (i = 0; i < stops.length; i++) {
      cylX(ejGrp, 0.036, 0.040, 0.072, 12, M.hDrk, 1.256, stops[i][0], stops[i][1]);
      bolt(ejGrp, 0.014, 0.010, 1.292, stops[i][0], stops[i][1], 'x');
    }

    // Knock-out coupling rod
    cylX(ejGrp, 0.125, 0.130, 0.042, 14, M.hDrk, 1.242, 0, 0);
    cylX(ejGrp, 0.076, 0.076, 0.29, 14, M.chr, 1.40, 0, 0);
    hexNut(ejGrp, 0.105, 0.045, 1.535, 0, 0, 'x', M.hDrk);
    for (i = 0; i < 4; i++) {
      var ka = i * HPI + PI / 4;
      bolt(ejGrp, 0.016, 0.014, 1.263, Math.sin(ka) * 0.10, Math.cos(ka) * 0.10, 'x');
    }

    // 12 stepped & blade ejector pins
    for (i = 0; i < EJ_PINS.length; i++) {
      var ey = EJ_PINS[i][0], ez = EJ_PINS[i][1];
      cylX(ejGrp, 0.025, 0.025, 0.022, 8, M.hDrk, 1.015, ey, ez);
      cylX(ejGrp, 0.018, 0.018, 0.48, 10, M.chr, 0.78, ey, ez);
      if (EJ_PINS[i][2]) box(ejGrp, 0.53, 0.009, 0.028, M.chr, 0.275, ey, ez);
      else cylX(ejGrp, 0.012, 0.012, 0.53, 10, M.chr, 0.275, ey, ez);
    }

    // 4 return pins + blue helical springs
    for (i = 0; i < RET_PINS.length; i++) {
      var ry = RET_PINS[i][0], rz = RET_PINS[i][1];
      cylX(ejGrp, 0.027, 0.027, 1.01, 12, M.chr, 0.515, ry, rz);
      cylX(ejGrp, 0.048, 0.048, 0.016, 12, M.hDrk, 1.012, ry, rz);
      cylX(ejGrp, 0.048, 0.048, 0.016, 12, M.hDrk, 0.692, ry, rz);
      add(ejGrp, new THREE.TubeGeometry(new HelixCurve(0.042, 0.31, 7.5, 0.698, ry, rz), 44, 0.0085, 6, false), M.spr);
    }
  })();

  // 6. COOLING (冷却水道与点冷喷管，蓝色管路示意)
  var coolSt = grp(), coolMv = grp();
  (function () {
    function jetTube(g, xBase, xTip, y, z, sg) {
      var len = Math.abs(xTip - xBase);
      hexNut(g, 0.029, 0.022, xBase, y, z, 'x', M.brs);
      torX(g, 0.025, 0.0055, M.rub, xBase + sg * 0.018, y, z, 12, 6);
      cylX(g, 0.019, 0.019, len * 0.72, 10, M.cBlu, xBase + sg * len * 0.36, y, z);
      cylX(g, 0.012, 0.014, len * 0.36, 10, M.cCyn, xTip - sg * len * 0.16, y, z);
      torX(g, 0.013, 0.004, M.brs, xTip - sg * 0.012, y, z, 10, 6);
      cylX(g, 0.022, 0.022, 0.028, 10, M.brs, xBase - sg * 0.018, y, z);
    }

    function jiffyPlug(g, x, y, z, zSg) {
      hexNut(g, 0.028, 0.024, x, y, z, 'z', M.brs);
      cylZ(g, 0.022, 0.024, 0.048, 10, M.brs, x, y, z + zSg * 0.032);
      tor(g, 0.024, 0.005, M.cBlu, x, y, z + zSg * 0.034, 0, 0, 0, 12, 6);
      tor(g, 0.022, 0.0045, M.rub, x, y, z - zSg * 0.014, 0, 0, 0, 12, 6);
    }

    // Stationary cavity cooling circuit
    var sx = -0.385, i;
    pipe(coolSt, [
      [sx, -0.50, -1.04], [sx, -0.50, -0.50], [sx, -0.10, -0.50], [sx, 0.56, -0.50],
      [sx, 0.58, -0.18], [sx, 0.34, -0.18], [sx, 0.34, 0.18], [sx, 0.58, 0.18],
      [sx, 0.56, 0.50], [sx, -0.10, 0.50], [sx, -0.50, 0.50], [sx, -0.50, 1.04]
    ], 0.021, 52, 8, M.cBlu);
    pipe(coolSt, [
      [sx, -0.46, -0.52], [sx, -0.14, -0.38], [sx, -0.08, -0.18], [sx, -0.06, 0],
      [sx, -0.08, 0.18], [sx, -0.14, 0.38], [sx, -0.46, 0.52]
    ], 0.018, 28, 8, M.cCyn);

    var stPlugs = [[0.56, -0.50], [0.56, 0.50], [-0.50, -0.50], [-0.50, 0.50], [0.34, 0]];
    for (i = 0; i < stPlugs.length; i++) hexNut(coolSt, 0.026, 0.022, sx, stPlugs[i][0], stPlugs[i][1], 'x', M.brs);
    jiffyPlug(coolSt, sx, -0.50, -1.04, -1);
    jiffyPlug(coolSt, sx, -0.50, 1.04, 1);
    for (i = 0; i < ST_JETS.length; i++) jetTube(coolSt, sx, -0.22, ST_JETS[i][0], ST_JETS[i][1], 1);

    // Moving core cooling circuit & deep jet array
    var mx = 0.385;
    pipe(coolMv, [
      [mx, -0.50, -1.04], [mx, -0.50, -0.34], [mx, -0.02, -0.34], [mx, 0.32, -0.34],
      [mx, 0.56, -0.34], [mx, 0.58, 0], [mx, 0.56, 0.34], [mx, 0.32, 0.34],
      [mx, -0.02, 0.34], [mx, -0.50, 0.34], [mx, -0.50, 1.04]
    ], 0.021, 52, 8, M.cBlu);
    pipe(coolMv, [[mx, 0.14, -0.34], [mx, 0.14, -0.18], [mx, 0.14, 0], [mx, 0.14, 0.18], [mx, 0.14, 0.34]], 0.018, 18, 8, M.cCyn);
    pipe(coolMv, [[mx, -0.02, -0.34], [mx, -0.02, -0.16], [mx, 0.04, 0], [mx, -0.02, 0.16], [mx, -0.02, 0.34]], 0.017, 18, 8, M.cCyn);
    pipe(coolMv, [[mx, 0.30, -0.34], [mx, 0.30, 0], [mx, 0.30, 0.34]], 0.017, 14, 8, M.cCyn);

    for (i = 0; i < MV_JETS.length; i++) jetTube(coolMv, mx, -0.14, MV_JETS[i][0], MV_JETS[i][1], -1);

    add(coolMv, new THREE.TubeGeometry(new HelixCurve(0.026, 0.34, 4.5, 0.03, SHOT_Y, 0, 0.068), 36, 0.011, 6, false), M.cCyn);
    pipe(coolMv, [[0.37, SHOT_Y + 0.068, 0], [0.385, -0.36, -0.14], [0.385, -0.44, -0.34]], 0.014, 12, 6, M.cBlu);
    pipe(coolMv, [[0.03, SHOT_Y, 0], [0.38, SHOT_Y, 0], [0.385, -0.46, 0.34]], 0.014, 14, 6, M.cCyn);
    hexNut(coolMv, 0.034, 0.022, 0.385, SHOT_Y, 0, 'x', M.brs);

    jiffyPlug(coolMv, mx, -0.50, -1.04, -1);
    jiffyPlug(coolMv, mx, -0.50, 1.04, 1);
    for (var mp = -1; mp <= 1; mp += 2) {
      hexNut(coolMv, 0.025, 0.020, mx, 0.56, mp * 0.34, 'x', M.brs);
      hexNut(coolMv, 0.025, 0.020, mx, -0.50, mp * 0.34, 'x', M.brs);
    }
  })();

  // 7. RUNNER (分流锥与流道)
  var runGrp = grp();
  (function () {
    lathe(runGrp, [
      [0.001, -0.10], [0.038, -0.095], [0.072, -0.065], [0.102, 0], [0.116, 0.05],
      [0.145, 0.055], [0.145, 0.145], [0.125, 0.150], [0.125, 0.180], [0.076, 0.180],
      [0.076, 0.045], [0.001, 0.045]
    ], 18, M.cuBe, 0, SHOT_Y, 0);

    add(runGrp, new THREE.TubeGeometry(new HelixCurve(0.044, 0.135, 2.2, -0.09, SHOT_Y, 0, 0.108), 26, 0.007, 6, false), M.hBrt);
    torX(runGrp, 0.145, 0.010, M.hDrk, 0.145, SHOT_Y, 0, 18, 6);
    for (var rb = 0; rb < 6; rb++) {
      var ra = rb * PI / 3;
      bolt(runGrp, 0.012, 0.012, 0.155, SHOT_Y + Math.sin(ra) * 0.132, Math.cos(ra) * 0.132, 'x');
    }

    lathe(runGrp, [
      [0.001, -0.150], [0.122, -0.150], [0.130, -0.138], [0.130, 0.010],
      [0.108, 0.010], [0.078, -0.062], [0.042, -0.102], [0.001, -0.106]
    ], 18, M.al, 0, SHOT_Y, 0);

    cBox(runGrp, 0.046, 0.10, 0.12, 0.010, M.al, 0, -0.29, 0);
    var arms = [[-0.22, -0.38, -0.11, 0.022], [-0.09, -0.14, -0.10, 0.024], [0.09, 0.14, -0.10, 0.024], [0.22, 0.38, -0.11, 0.022]];
    for (var ai = 0; ai < arms.length; ai++) {
      var ar = arms[ai];
      pipe(runGrp, [[0, -0.30, ar[0] * 0.25], [0, -0.24, ar[0]], [0, -0.16, ar[1] * 0.92], [0, ar[2], ar[1]]], ar[3], 16, 8, M.al);
      cBox(runGrp, 0.022, 0.055, 0.11, 0.005, M.al, 0, ar[2] + 0.022, ar[1]);
    }
    for (var ds = -1; ds <= 1; ds += 2) {
      cylZ(runGrp, 0.020, 0.024, 0.075, 10, M.al, 0, -0.14, ds * 0.44);
      add(runGrp, gSph, M.al, 0, -0.14, ds * 0.478).scale.set(0.020, 0.020, 0.020);
    }
  })();

  // 8. SLEEVE (压室入口)
  var slvGrp = grp();
  (function () {
    lathe(slvGrp, [
      [0.135, -1.78], [0.238, -1.78], [0.238, -1.72], [0.224, -1.71], [0.224, -0.98],
      [0.305, -0.98], [0.305, -0.90], [0.195, -0.90], [0.195, -0.18], [0.175, -0.15],
      [0.135, -0.15], [0.135, -1.78]
    ], 18, M.slv, 0, SHOT_Y, 0);
    lathe(slvGrp, [[0.133, -1.795], [0.165, -1.795], [0.165, -1.74], [0.133, -1.74], [0.133, -1.795]], 16, M.cuBe, 0, SHOT_Y, 0);

    for (var fx = -1.66; fx <= -1.04; fx += 0.12) {
      if (Math.abs(fx + 1.42) >= 0.11) torX(slvGrp, 0.228, 0.013, M.fRib, fx, SHOT_Y, 0, 18, 6);
    }
    for (var fb = 0; fb < 8; fb++) {
      var fa = fb * PI / 4 + PI / 8;
      bolt(slvGrp, 0.019, 0.020, -0.98, SHOT_Y + Math.sin(fa) * 0.262, Math.cos(fa) * 0.262, '-x');
    }

    lathe(slvGrp, [
      [0.088, 0], [0.126, 0], [0.130, 0.075], [0.158, 0.135],
      [0.158, 0.152], [0.138, 0.152], [0.095, 0.085], [0.088, 0]
    ], 16, M.hDrk, -1.42, SHOT_Y + 0.20, 0, true);
    cyl(slvGrp, 0.086, 0.086, 0.02, 14, M.blt, -1.42, SHOT_Y + 0.215, 0);

    for (var cz = -1; cz <= 1; cz += 2) {
      cyl(slvGrp, 0.020, 0.022, 0.055, 8, M.brs, -1.18, SHOT_Y - 0.24, cz * 0.09, cz * 0.35, 0, 0);
      hexNut(slvGrp, 0.026, 0.016, -1.18, SHOT_Y - 0.265, cz * 0.10, 'y', M.brs);
    }
  })();

  // 9. VACBLOCK (排气块与真空阀)
  var vacSt = grp(), vacMv = grp();
  (function () {
    function buildChillHalf(g, isMv) {
      var y0 = 0.77, y1 = 1.11, steps = 6, dy = (y1 - y0) / steps, sg = isMv ? 1 : -1;
      var xBack = sg * 0.25, xMid = sg * 0.024, amp = 0.022;
      var pts = [[xBack, y0], [xMid, y0]];
      for (var i = 0; i < steps; i++) {
        pts.push([xMid + amp, y0 + (i + 0.5) * dy], [xMid - amp * 0.4, y0 + (i + 1) * dy]);
      }
      pts.push([xBack, y1]);
      if (isMv) pts.reverse();
      ext(g, polyShape(pts), 0.64, 0.008, M.vBrt, 0, 0, 0, 4, true);

      cBox(g, 0.045, 0.30, 0.68, 0.006, M.hDrk, sg * 0.235, 0.94, 0);
      for (var bz = -0.22; bz <= 0.23; bz += 0.22) {
        bolt(g, 0.017, 0.015, sg * 0.26, 0.85, bz, isMv ? 'x' : '-x');
        bolt(g, 0.017, 0.015, sg * 0.26, 1.03, bz, isMv ? 'x' : '-x');
      }
      box(g, 0.14, 0.018, 0.44, M.rub, sg * 0.11, 1.115, 0);
    }

    buildChillHalf(vacSt, false);
    buildChillHalf(vacMv, true);

    cBox(vacMv, 0.42, 0.30, 0.50, 0.012, M.vStl, 0, 1.275, 0);
    for (var rx = -0.14; rx <= 0.15; rx += 0.07) box(vacMv, 0.022, 0.22, 0.525, M.vBrt, rx, 1.275, 0);
    cBox(vacMv, 0.44, 0.042, 0.52, 0.008, M.hDrk, 0, 1.442, 0);
    for (var vx = -0.16; vx <= 0.17; vx += 0.32) {
      for (var vz = -0.20; vz <= 0.21; vz += 0.40) bolt(vacMv, 0.018, 0.016, vx, 1.463, vz, 'y');
    }

    cyl(vacMv, 0.115, 0.115, 0.22, 16, M.hyd, 0, 1.575, 0);
    cBox(vacMv, 0.26, 0.032, 0.26, 0.006, M.vBrt, 0, 1.478, 0);
    cBox(vacMv, 0.26, 0.036, 0.26, 0.006, M.vBrt, 0, 1.688, 0);
    for (var tx = -1; tx <= 1; tx += 2) {
      for (var tz = -1; tz <= 1; tz += 2) {
        cyl(vacMv, 0.011, 0.011, 0.25, 8, M.chr, tx * 0.10, 1.585, tz * 0.10);
        hexNut(vacMv, 0.018, 0.014, tx * 0.10, 1.712, tz * 0.10, 'y', M.chr);
      }
    }
    cyl(vacMv, 0.024, 0.028, 0.06, 12, M.chr, 0, 1.73, 0);
    cyl(vacMv, 0.032, 0.032, 0.018, 12, M.cRed, 0, 1.76, 0);

    for (var sz = -1; sz <= 1; sz += 2) {
      cBox(vacMv, 0.10, 0.08, 0.09, 0.005, M.blt, -0.175, 1.57, sz * 0.068);
      cylX(vacMv, 0.014, 0.014, 0.04, 8, M.brs, -0.225, 1.57, sz * 0.068);
    }

    cylZ(vacMv, 0.032, 0.036, 0.11, 12, M.vBrt, 0, 1.28, -0.31);
    hexNut(vacMv, 0.042, 0.022, 0, 1.28, -0.27, 'z', M.brs);
    cylZ(vacMv, 0.020, 0.020, 0.045, 10, M.blt, 0, 1.28, -0.38);

    cylZ(vacMv, 0.072, 0.072, 0.055, 14, M.vBrt, 0, 1.28, 0.275);
    var vacPts = [[0, 1.28, 0.30], [0, 1.30, 0.44], [0, 1.38, 0.56], [0, 1.48, 0.62]];
    pipe(vacMv, vacPts, 0.046, 18, 12, M.vBrt);
    var vCurve = new THREE.CatmullRomCurve3(vacPts.map(function (q) { return new THREE.Vector3(q[0], q[1], q[2]); }));
    var bGeo = new THREE.TorusGeometry(0.050, 0.0085, 6, 14);
    var zAxis = new THREE.Vector3(0, 0, 1);
    for (var bi = 1; bi <= 8; bi++) {
      var t = bi / 9;
      var bTor = new THREE.Mesh(bGeo, M.vStl);
      bTor.position.copy(vCurve.getPoint(t));
      bTor.quaternion.setFromUnitVectors(zAxis, vCurve.getTangent(t));
      vacMv.add(bTor);
    }
    cyl(vacMv, 0.082, 0.082, 0.026, 14, M.chr, 0, 1.50, 0.63, -0.35, 0, 0);
    tor(vacMv, 0.086, 0.014, M.cBlu, 0, 1.50, 0.63, 1.22, 0, 0, 14, 6);
    dialGauge(vacMv, 0.14, 1.49, 0.16, 'z', 0.048);
  })();

  // 10. GUIDE (导柱导套、精定位边锁与顶针板导柱)
  var gdPins = grp(), gdBush = grp(), gdEj = grp();
  (function () {
    var i;
    for (i = 0; i < CORNERS.length; i++) {
      var gy = CORNERS[i][0], gz = CORNERS[i][1];
      lathe(gdPins, [
        [0.001, -0.78], [0.094, -0.78], [0.094, -0.73], [0.088, -0.72], [0.088, -0.44],
        [0.052, -0.44], [0.052, 0.34], [0.036, 0.39], [0.012, 0.405], [0.001, 0.405]
      ], 16, M.chr, 0, gy, gz);
      for (var gx = -0.10; gx <= 0.28; gx += 0.12) torX(gdPins, 0.051, 0.0045, M.blt, gx, gy, gz, 14, 6);
      bolt(gdPins, 0.022, 0.018, -0.78, gy, gz, '-x');

      lathe(gdBush, [[0.068, 0.01], [0.092, 0.01], [0.092, 0.38], [0.114, 0.38], [0.114, 0.43], [0.068, 0.43], [0.068, 0.01]], 16, M.hDrk, 0, gy, gz);
      lathe(gdBush, [[0.056, 0.015], [0.068, 0.015], [0.068, 0.425], [0.056, 0.425], [0.056, 0.015]], 16, M.brz, 0, gy, gz);
      for (var bb = 0; bb < 4; bb++) {
        var ba = bb * HPI + PI / 4;
        bolt(gdBush, 0.012, 0.012, 0.43, gy + Math.sin(ba) * 0.098, gz + Math.cos(ba) * 0.098, 'x');
      }
    }

    for (var sy = -1; sy <= 1; sy += 2) {
      for (var lz = -0.52; lz <= 0.53; lz += 1.04) {
        var ly = sy * 1.115, dir = sy > 0 ? 'y' : '-y';
        cBox(gdPins, 0.22, 0.055, 0.14, 0.006, M.hBrt, -0.12, ly, lz);
        cBox(gdPins, 0.07, 0.032, 0.072, 0.005, M.chr, 0.025, ly, lz);
        bolt(gdPins, 0.014, 0.012, -0.15, ly + sy * 0.028, lz, dir);
        cBox(gdBush, 0.22, 0.055, 0.14, 0.006, M.hDrk, 0.12, ly, lz);
        box(gdBush, 0.08, 0.036, 0.016, M.brz, 0.03, ly, lz - 0.046);
        box(gdBush, 0.08, 0.036, 0.016, M.brz, 0.03, ly, lz + 0.046);
        bolt(gdBush, 0.014, 0.012, 0.15, ly + sy * 0.028, lz, dir);
      }
    }

    for (i = 0; i < EJ_GUIDES.length; i++) {
      var ey = EJ_GUIDES[i][0], ez = EJ_GUIDES[i][1];
      cylX(gdEj, 0.029, 0.029, 0.62, 12, M.chr, 0.99, ey, ez);
      cylX(gdEj, 0.044, 0.044, 0.028, 12, M.hDrk, 0.695, ey, ez);
      cylX(gdEj, 0.044, 0.044, 0.028, 12, M.hDrk, 1.285, ey, ez);
      lathe(gdEj, [[0.031, 1.02], [0.043, 1.02], [0.043, 1.19], [0.056, 1.19], [0.056, 1.22], [0.031, 1.22], [0.031, 1.02]], 14, M.brz, 0, ey, ez);
    }
  })();

  // 11. MANIFOLD (模温机油路与水路集分水块)
  function buildManifold(isOil, cx, zSg) {
    var g = grp(), zBar = zSg * 1.28, ySup = -0.50, yRet = -0.78;
    var supM = isOil ? M.oAmb : M.cBlu, retM = isOil ? M.oBrn : M.cRed;

    cBox(g, 0.50, 0.105, 0.11, 0.008, supM, cx, ySup, zBar);
    cBox(g, 0.50, 0.105, 0.11, 0.008, retM, cx, yRet, zBar);

    for (var bx = -1; bx <= 1; bx += 2) {
      var mx = cx + bx * 0.19;
      cBox(g, 0.052, 0.42, 0.024, 0.004, M.fRib, mx, -0.64, zSg * 1.12);
      cBox(g, 0.042, 0.048, 0.13, 0.004, M.fDark, mx, ySup, zSg * 1.18);
      cBox(g, 0.042, 0.048, 0.13, 0.004, M.fDark, mx, yRet, zSg * 1.18);
      bolt(g, 0.015, 0.014, mx, -0.64, zSg * 1.132, zSg > 0 ? 'z' : '-z');
    }

    var eDir = cx < 0 ? -1 : 1, endX = cx + eDir * 0.25;
    for (var bi = 0; bi < 2; bi++) {
      var by = bi === 0 ? ySup : yRet;
      cylX(g, 0.036, 0.036, 0.055, 12, M.brs, endX + eDir * 0.028, by, zBar);
      hexNut(g, 0.044, 0.024, endX + eDir * 0.045, by, zBar, 'x', M.brs);
      hexNut(g, 0.034, 0.022, cx - eDir * 0.26, by, zBar, 'x', M.brs);
    }

    for (var ci = 0; ci < 4; ci++) {
      var vx = cx - 0.165 + ci * 0.11;
      hexNut(g, 0.020, 0.018, vx, ySup + 0.060, zBar, 'y', M.brs);
      cyl(g, 0.017, 0.017, 0.036, 10, M.brs, vx, ySup + 0.084, zBar);
      cyl(g, 0.008, 0.008, 0.024, 8, M.chr, vx, ySup + 0.108, zBar);
      cBox(g, 0.014, 0.012, 0.068, 0.003, isOil ? M.oAmb : M.cRed, vx, ySup + 0.120, zBar + zSg * 0.022).rotation.y = ci % 2 === 0 ? 0.25 : -0.35;

      var zF = zBar + zSg * 0.048;
      if (!isOil) {
        cyl(g, 0.018, 0.018, 0.16, 10, M.gls, vx, -0.64, zF);
        cyl(g, 0.022, 0.022, 0.018, 10, M.brs, vx, -0.555, zF);
        cyl(g, 0.022, 0.022, 0.018, 10, M.brs, vx, -0.725, zF);
        cyl(g, 0.004, 0.011, 0.024, 8, M.cRed, vx, -0.66 + (ci % 3) * 0.026, zF);
      } else {
        cyl(g, 0.022, 0.022, 0.15, 10, M.hDrk, vx, -0.64, zF);
        for (var fk = -2; fk <= 2; fk++) tor(g, 0.024, 0.0045, M.cuBe, vx, -0.64 + fk * 0.026, zF, HPI, 0, 0, 10, 6);
        hexNut(g, 0.022, 0.018, vx, -0.725, zF, 'y', M.brs);
      }

      if (ci === 0 || ci === 3) {
        var portX = cx + (ci === 0 ? -0.11 : 0.11);
        pipe(g, [[vx, ySup, zBar - zSg * 0.055], [vx, ySup + 0.04, zSg * 1.18], [portX, ySup, zSg * 1.12]], 0.014, 12, 6, supM);
        pipe(g, [[vx, yRet, zBar - zSg * 0.055], [vx, yRet - 0.04, zSg * 1.18], [portX, yRet, zSg * 1.12]], 0.014, 12, 6, retM);
        hexNut(g, 0.022, 0.016, vx, ySup, zBar - zSg * 0.062, 'z', M.brs);
        hexNut(g, 0.022, 0.016, vx, yRet, zBar - zSg * 0.062, 'z', M.brs);
      }
    }

    var gDir = zSg > 0 ? 'z' : '-z';
    dialGauge(g, cx - 0.11, ySup + 0.055, zBar + zSg * 0.045, gDir, 0.044);
    dialGauge(g, cx + 0.11, yRet - 0.090, zBar + zSg * 0.045, gDir, 0.044);
    return g;
  }

  var reg = [
    ['sleeve', slvGrp, [-2.18, 0, 0]],
    ['frame', stFrame, [-1.36, 0, 0]],
    ['cooling', coolSt, [-0.90, 0.68, 0]],
    ['cavity', cavOuter, [-0.68, 0, 0]],
    ['cavity', cavSplit, [-0.30, 0, 0]],
    ['guide', gdPins, [-0.52, 0, 0]],
    ['runner', runGrp, [0, -1.25, 0]],
    ['vacblock', vacSt, [-0.24, 1.05, 0]],
    ['vacblock', vacMv, [0.18, 1.25, 0]],
    ['slide', frontSlide.slide, [0, 0, 1.28]],
    ['slide', frontSlide.heel, [-0.38, 0, 1.28]],
    ['slide', backSlide.slide, [0, 0, -1.28]],
    ['slide', backSlide.heel, [-0.38, 0, -1.28]],
    ['core', coreGrp, [0.48, 0, 0]],
    ['guide', gdBush, [0.95, 0, 0]],
    ['cooling', coolMv, [1.08, 0.68, 0]],
    ['frame', mvFrame, [1.54, 0, 0]],
    ['guide', gdEj, [2.32, 0, 0]],
    ['ejector', ejGrp, [3.05, 0, 0]],
    ['manifold', buildManifold(false, -0.60, 1), [-1.36, -0.58, 0.92]],
    ['manifold', buildManifold(false, 0.56, 1), [1.54, -0.58, 0.92]],
    ['manifold', buildManifold(true, -0.60, -1), [-1.36, -0.58, -0.92]],
    ['manifold', buildManifold(true, 0.56, -1), [1.54, -0.58, -0.92]]
  ];
  for (var ri = 0; ri < reg.length; ri++) {
    parts.push({ id: reg[ri][0], obj: reg[ri][1], ex: reg[ri][2] });
  }
  return parts;
};
