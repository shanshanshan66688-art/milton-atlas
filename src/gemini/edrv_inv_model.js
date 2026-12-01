window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.edrv_inv = function (THREE) {
  var parts = [];
  var PI = Math.PI;
  var HPI = PI * 0.5;
  var PHASE_X = [-0.44, 0.0, 0.44];

  function mat(color, metalness, roughness, extra) {
    var cfg = { color: color, metalness: metalness, roughness: roughness };
    if (extra) {
      for (var k in extra) cfg[k] = extra[k];
    }
    return new THREE.MeshStandardMaterial(cfg);
  }

  var M = {
    alu: mat(0xb4bcc4, 0.78, 0.36),
    aluMach: mat(0xd2d8de, 0.86, 0.22),
    aluDark: mat(0x7c858f, 0.75, 0.42),
    cu: mat(0xd97c46, 0.90, 0.24),
    cuTin: mat(0xc4cad0, 0.88, 0.26),
    gold: mat(0xe2b64c, 0.92, 0.20),
    steel: mat(0x9aa2aa, 0.88, 0.28),
    brass: mat(0xcfa654, 0.86, 0.28),
    hvOrg: mat(0xe85c18, 0.06, 0.40),
    kapton: mat(0xd47f24, 0.08, 0.34),
    ceramic: mat(0xe6dec8, 0.05, 0.64),
    pps: mat(0x262a30, 0.08, 0.48),
    pbt: mat(0x383e47, 0.10, 0.50),
    capShell: mat(0x2f353d, 0.14, 0.44),
    capEpoxy: mat(0x1b1f25, 0.06, 0.26),
    pcbGate: mat(0x165a3c, 0.10, 0.46),
    pcbCtrl: mat(0x17405e, 0.10, 0.44),
    ferrite: mat(0x34383e, 0.32, 0.54),
    yCap: mat(0x2468b2, 0.06, 0.34),
    xCap: mat(0xd9a928, 0.06, 0.38),
    gasket: mat(0xc84b36, 0.04, 0.64),
    sealGrn: mat(0x26967a, 0.04, 0.54),
    sicDie: mat(0x5a7088, 0.70, 0.18),
    smdCap: mat(0x8c623d, 0.10, 0.44),
    smdBlk: mat(0x1c1e22, 0.12, 0.42),
    rubber: mat(0x1c1f24, 0.02, 0.78),
    wireRed: mat(0xc93b2b, 0.05, 0.55),
    wireBlu: mat(0x2b6cb0, 0.05, 0.55),
    wireYel: mat(0xd6a628, 0.05, 0.55),
    wireGrn: mat(0x2f855a, 0.05, 0.55),
    wireWht: mat(0xdbe0e5, 0.05, 0.55),
    gel: mat(0x98b4c8, 0.05, 0.18, { transparent: true, opacity: 0.24 })
  };

  function v3(x, y, z) { return new THREE.Vector3(x, y, z); }

  class ArcWireCurve extends THREE.Curve {
    constructor(p0, p1, lift) {
      super();
      this.p0 = p0;
      this.p1 = p1;
      this.lift = lift;
    }
    getPoint(t) {
      var s = Math.sin(PI * t);
      return v3(
        this.p0.x + (this.p1.x - this.p0.x) * t + this.lift.x * s,
        this.p0.y + (this.p1.y - this.p0.y) * t + this.lift.y * s,
        this.p0.z + (this.p1.z - this.p0.z) * t + this.lift.z * s
      );
    }
  }

  class BezierPathCurve extends THREE.Curve {
    constructor(p0, p1, p2, p3) {
      super();
      this.p0 = p0;
      this.p1 = p1;
      this.p2 = p2;
      this.p3 = p3;
    }
    getPoint(t) {
      var u = 1 - t, uu = u * u, tt = t * t;
      var a = uu * u, b = 3 * uu * t, c = 3 * u * tt, d = tt * t;
      return v3(
        a * this.p0.x + b * this.p1.x + c * this.p2.x + d * this.p3.x,
        a * this.p0.y + b * this.p1.y + c * this.p2.y + d * this.p3.y,
        a * this.p0.z + b * this.p1.z + c * this.p2.z + d * this.p3.z
      );
    }
  }

  class ToroidCoilCurve extends THREE.Curve {
    constructor(cx, cy, cz, R, r, a0, a1, turns, axis) {
      super();
      this.cx = cx; this.cy = cy; this.cz = cz;
      this.R = R; this.r = r; this.a0 = a0; this.a1 = a1;
      this.turns = turns; this.axis = axis || 'y';
    }
    getPoint(t) {
      var th = this.a0 + (this.a1 - this.a0) * t;
      var ph = t * this.turns * PI * 2;
      var rad = this.R + this.r * Math.cos(ph);
      var off = this.r * Math.sin(ph);
      if (this.axis === 'x') {
        return v3(this.cx + off, this.cy + rad * Math.sin(th), this.cz + rad * Math.cos(th));
      }
      return v3(this.cx + rad * Math.cos(th), this.cy + off, this.cz + rad * Math.sin(th));
    }
  }

  function addMesh(parent, geo, material, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(geo, material);
    if (x || y || z) m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    parent.add(m);
    return m;
  }

  function box(parent, w, h, d, material, x, y, z, rx, ry, rz) {
    return addMesh(parent, new THREE.BoxGeometry(w, h, d), material, x, y, z, rx, ry, rz);
  }

  function cyl(parent, rTop, rBot, h, seg, material, x, y, z, rx, ry, rz, open) {
    return addMesh(parent, new THREE.CylinderGeometry(rTop, rBot, h, seg, 1, !!open), material, x, y, z, rx, ry, rz);
  }

  function torus(parent, R, r, rSeg, tSeg, material, x, y, z, rx, ry, rz, arc) {
    return addMesh(parent, new THREE.TorusGeometry(R, r, rSeg, tSeg, arc || PI * 2), material, x, y, z, rx, ry, rz);
  }

  function tube(parent, curve, segs, r, rSeg, material) {
    var m = new THREE.Mesh(new THREE.TubeGeometry(curve, segs, r, rSeg, false), material);
    parent.add(m);
    return m;
  }

  function lathe(parent, pairs, segs, material, x, y, z, rx, ry, rz) {
    var pts = [];
    for (var i = 0; i < pairs.length; i++) pts.push(new THREE.Vector2(pairs[i][0], pairs[i][1]));
    return addMesh(parent, new THREE.LatheGeometry(pts, segs), material, x, y, z, rx, ry, rz);
  }

  function rrPath(isHole, cx, cy, w, h, r) {
    var s = isHole ? new THREE.Path() : new THREE.Shape();
    var hw = w * 0.5, hh = h * 0.5;
    var rr = Math.min(r, hw * 0.9, hh * 0.9);
    s.moveTo(cx - hw + rr, cy - hh);
    s.lineTo(cx + hw - rr, cy - hh);
    if (rr > 0) s.quadraticCurveTo(cx + hw, cy - hh, cx + hw, cy - hh + rr);
    s.lineTo(cx + hw, cy + hh - rr);
    if (rr > 0) s.quadraticCurveTo(cx + hw, cy + hh, cx + hw - rr, cy + hh);
    s.lineTo(cx - hw + rr, cy + hh);
    if (rr > 0) s.quadraticCurveTo(cx - hw, cy + hh, cx - hw, cy + hh - rr);
    s.lineTo(cx - hw, cy - hh + rr);
    if (rr > 0) s.quadraticCurveTo(cx - hw, cy - hh, cx - hw + rr, cy - hh);
    return s;
  }

  function rrShape(cx, cy, w, h, r) { return rrPath(false, cx, cy, w, h, r); }
  function rrHole(cx, cy, w, h, r) { return rrPath(true, cx, cy, w, h, r); }

  function circHole(cx, cy, r) {
    var p = new THREE.Path();
    p.absarc(cx, cy, r, 0, PI * 2, true);
    return p;
  }

  function extrudeXZ(parent, shape, height, material, yBot, bevT, bevS, cSeg, bSeg) {
    var bt = bevT || 0, bs = bevS || 0;
    var g = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.002, height - 2 * bt),
      bevelEnabled: bt > 0 || bs > 0,
      bevelThickness: bt,
      bevelSize: bs,
      bevelSegments: bSeg || 1,
      curveSegments: cSeg || 4
    });
    return addMesh(parent, g, material, 0, yBot + bt, 0, -HPI, 0, 0);
  }

  function extrudeX(parent, shape, depth, material, xPos, bevT, bevS) {
    var bt = bevT || 0, bs = bevS || 0;
    var g = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: bt > 0 || bs > 0,
      bevelThickness: bt,
      bevelSize: bs,
      bevelSegments: 1,
      curveSegments: 4
    });
    return addMesh(parent, g, material, xPos, 0, 0, 0, HPI, 0);
  }

  function rrBoxXZ(parent, cx, cz, w, d, h, r, material, yBot, bt, bs) {
    var s = rrShape(cx, -cz, w - 2 * (bs || 0), d - 2 * (bs || 0), Math.max(0.002, r - (bs || 0)));
    return extrudeXZ(parent, s, h, material, yBot, bt || 0, bs || 0, 4, 2);
  }

  function boltY(parent, x, yBase, z, rHead, hHead, dir, material) {
    var d = dir || 1, m = material || M.steel;
    cyl(parent, rHead * 1.32, rHead * 1.32, hHead * 0.22, 8, M.aluMach, x, yBase + d * hHead * 0.11, z);
    cyl(parent, rHead, rHead, hHead, 6, m, x, yBase + d * hHead * 0.72, z);
    cyl(parent, rHead * 0.52, rHead * 0.52, hHead * 0.26, 6, M.pps, x, yBase + d * hHead * 1.12, z);
  }

  function boltX(parent, xBase, y, z, rHead, hHead, dir, material) {
    var d = dir || 1, m = material || M.steel;
    cyl(parent, rHead * 1.3, rHead * 1.3, hHead * 0.22, 8, M.aluMach, xBase + d * hHead * 0.11, y, z, 0, 0, HPI);
    cyl(parent, rHead, rHead, hHead, 6, m, xBase + d * hHead * 0.72, y, z, 0, 0, HPI);
    cyl(parent, rHead * 0.5, rHead * 0.5, hHead * 0.24, 6, M.pps, xBase + d * hHead * 1.12, y, z, 0, 0, HPI);
  }

  function boltZ(parent, x, y, zBase, rHead, hHead, dir, material) {
    var d = dir || 1, m = material || M.steel;
    cyl(parent, rHead * 1.3, rHead * 1.3, hHead * 0.22, 8, M.aluMach, x, y, zBase + d * hHead * 0.11, HPI, 0, 0);
    cyl(parent, rHead, rHead, hHead, 6, m, x, y, zBase + d * hHead * 0.72, HPI, 0, 0);
  }

  function standoff(parent, x, y0, y1, z, r, matBody) {
    var h = y1 - y0;
    cyl(parent, r, r, h, 6, matBody || M.brass, x, y0 + h * 0.5, z);
    cyl(parent, r * 1.25, r * 1.25, 0.008, 8, M.aluMach, x, y0 + 0.004, z);
    cyl(parent, r * 1.25, r * 1.25, 0.008, 8, M.aluMach, x, y1 - 0.004, z);
  }

  function addIcPkg(parent, x, yBot, z, w, h, d, pinsX, pinsZ, hasDot) {
    box(parent, w, h, d, M.smdBlk, x, yBot + h * 0.5, z);
    box(parent, w * 0.88, h * 0.16, d * 0.88, M.pbt, x, yBot + h * 1.04, z);
    if (hasDot) {
      cyl(parent, Math.min(w, d) * 0.06, Math.min(w, d) * 0.06, 0.003, 8, M.aluMach, x - w * 0.34, yBot + h + 0.003, z - d * 0.34);
    }
    var i, px, pz;
    if (pinsX > 0) {
      var sx = w * 0.84 / Math.max(1, pinsX - 1);
      for (i = 0; i < pinsX; i++) {
        px = x - w * 0.42 + (pinsX === 1 ? 0 : i * sx);
        box(parent, sx * 0.42, h * 0.52, 0.022, M.cuTin, px, yBot + h * 0.26, z - d * 0.5 - 0.009);
        box(parent, sx * 0.42, h * 0.52, 0.022, M.cuTin, px, yBot + h * 0.26, z + d * 0.5 + 0.009);
      }
    }
    if (pinsZ > 0) {
      var sz = d * 0.84 / Math.max(1, pinsZ - 1);
      for (i = 0; i < pinsZ; i++) {
        pz = z - d * 0.42 + (pinsZ === 1 ? 0 : i * sz);
        box(parent, 0.022, h * 0.52, sz * 0.42, M.cuTin, x - w * 0.5 - 0.009, yBot + h * 0.26, pz);
        box(parent, 0.022, h * 0.52, sz * 0.42, M.cuTin, x + w * 0.5 + 0.009, yBot + h * 0.26, pz);
      }
    }
  }

  function addSmdRow(parent, x0, yBot, z0, dx, dz, count, w, h, d, bodyMat) {
    for (var i = 0; i < count; i++) {
      var cx = x0 + dx * i, cz = z0 + dz * i;
      box(parent, w * 0.68, h, d, bodyMat, cx, yBot + h * 0.5, cz);
      box(parent, w * 0.18, h * 1.04, d * 1.02, M.cuTin, cx - w * 0.41, yBot + h * 0.5, cz);
      box(parent, w * 0.18, h * 1.04, d * 1.02, M.cuTin, cx + w * 0.41, yBot + h * 0.5, cz);
    }
  }

  function addCuLug(parent, x, yBot, z, w, h, d, holeR, withNut, matLug) {
    var s = rrShape(x, -z, w, d, Math.min(w, d) * 0.2);
    if (holeR > 0) s.holes.push(circHole(x, -z, holeR));
    extrudeXZ(parent, s, h, matLug || M.cu, yBot, 0.002, 0.002, 4, 1);
    if (withNut) cyl(parent, holeR * 1.7, holeR * 1.7, 0.016, 6, M.brass, x, yBot - 0.008, z);
  }

  function addCableCutEnd(parent, tipX, tipY, tipZ, dirX, rOuter, rCore, matJacket) {
    var rotZ = dirX < 0 ? HPI : -HPI;
    cyl(parent, rOuter, rOuter, 0.014, 12, matJacket || M.hvOrg, tipX, tipY, tipZ, 0, 0, rotZ);
    cyl(parent, rOuter * 0.82, rOuter * 0.82, 0.018, 10, M.cuTin, tipX + dirX * 0.008, tipY, tipZ, 0, 0, rotZ);
    cyl(parent, rOuter * 0.66, rOuter * 0.66, 0.024, 10, M.ceramic, tipX + dirX * 0.014, tipY, tipZ, 0, 0, rotZ);
    cyl(parent, rCore, rCore, 0.032, 10, M.cu, tipX + dirX * 0.022, tipY, tipZ, 0, 0, rotZ);
  }

  function addSealRingXZ(parent, cx, cz, w, d, r, thick, h, yBot, material) {
    var outer = rrShape(cx, -cz, w, d, r);
    outer.holes.push(rrHole(cx, -cz, w - 2 * thick, d - 2 * thick, Math.max(0.01, r - thick)));
    return extrudeXZ(parent, outer, h, material, yBot, 0.003, 0.002, 4, 1);
  }

  function buildCooler() {
    var g = new THREE.Group();
    var bodyZ = -0.44, bodyW = 1.92, bodyD = 1.12;
    var outer = rrShape(0, -bodyZ, bodyW, bodyD, 0.10);
    outer.holes.push(rrHole(0, -bodyZ, 1.50, 0.72, 0.06));
    extrudeXZ(g, outer, 0.16, M.aluDark, -0.58, 0.008, 0.008, 4, 2);

    rrBoxXZ(g, 0, bodyZ, bodyW - 0.04, bodyD - 0.04, 0.10, 0.09, M.alu, -0.68, 0.008, 0.008);

    var flg = rrShape(0, -bodyZ, bodyW + 0.14, bodyD + 0.10, 0.11);
    flg.holes.push(rrHole(0, -bodyZ, 1.52, 0.74, 0.06));
    extrudeXZ(g, flg, 0.045, M.aluMach, -0.465, 0.004, 0.004, 4, 1);

    addSealRingXZ(g, 0, bodyZ, 1.66, 0.88, 0.07, 0.028, 0.022, -0.432, M.gasket);
    extrudeXZ(g, rrShape(0, -bodyZ, 1.54, 0.76, 0.05), 0.04, M.aluMach, -0.50, 0.002, 0.002, 4, 1);

    var i, r, c;
    for (i = -7; i <= 7; i++) {
      box(g, 0.026, 0.036, 0.94, M.aluDark, i * 0.115, -0.70, bodyZ);
    }
    var baffleX = [-0.22, 0.22];
    for (i = 0; i < 2; i++) {
      var bz = bodyZ + (i === 0 ? -0.06 : 0.06);
      box(g, 0.028, 0.088, 0.56, M.alu, baffleX[i], -0.422, bz);
      box(g, 0.042, 0.016, 0.62, M.gasket, baffleX[i], -0.372, bz);
    }

    var pinGeo = new THREE.CylinderGeometry(0.013, 0.015, 0.112, 6);
    for (i = 0; i < 3; i++) {
      var cx = PHASE_X[i];
      box(g, 0.30, 0.014, 0.52, M.aluMach, cx, -0.456, bodyZ);
      box(g, 0.024, 0.028, 0.72, M.aluMach, cx - 0.155, -0.446, bodyZ);
      box(g, 0.024, 0.028, 0.72, M.aluMach, cx + 0.155, -0.446, bodyZ);
      for (r = 0; r < 7; r++) {
        var cols = (r % 2 === 0) ? 5 : 4;
        var rowZ = bodyZ - 0.21 + r * 0.07;
        for (c = 0; c < cols; c++) {
          addMesh(g, pinGeo, M.aluMach, cx - (cols - 1) * 0.028 + c * 0.056, -0.402, rowZ);
        }
      }
    }

    var nozzleX = [-0.58, 0.58];
    var nozzleProf = [
      [0.056, 0.00], [0.095, 0.00], [0.095, 0.05], [0.078, 0.07],
      [0.076, 0.15], [0.092, 0.17], [0.092, 0.20], [0.074, 0.21],
      [0.074, 0.29], [0.090, 0.31], [0.072, 0.36], [0.072, 0.41],
      [0.054, 0.41], [0.054, 0.00]
    ];
    for (i = 0; i < 2; i++) {
      var nx = nozzleX[i];
      rrBoxXZ(g, nx, -0.96, 0.30, 0.20, 0.20, 0.04, M.aluDark, -0.65, 0.005, 0.005);
      box(g, 0.24, 0.19, 0.042, M.aluMach, nx, -0.55, -1.045);
      lathe(g, nozzleProf, 14, M.aluMach, nx, -0.55, -1.055, -HPI, 0, 0);
      torus(g, 0.078, 0.011, 8, 14, M.sealGrn, nx, -0.55, -1.275);
      torus(g, 0.076, 0.010, 8, 14, i === 0 ? M.wireBlu : M.wireRed, nx, -0.55, -1.16);
      boltZ(g, nx - 0.085, -0.49, -1.066, 0.018, 0.018, -1);
      boltZ(g, nx + 0.085, -0.61, -1.066, 0.018, 0.018, -1);
    }

    var bPos = [
      [-0.96, -0.98], [-0.48, -0.98], [0, -0.98], [0.48, -0.98], [0.96, -0.98],
      [-0.96, 0.10], [-0.48, 0.10], [0, 0.10], [0.48, 0.10], [0.96, 0.10],
      [-0.96, -0.44], [0.96, -0.44]
    ];
    for (i = 0; i < bPos.length; i++) {
      cyl(g, 0.042, 0.044, 0.14, 10, M.alu, bPos[i][0], -0.51, bPos[i][1]);
      boltY(g, bPos[i][0], -0.58, bPos[i][1], 0.022, 0.024, -1);
    }

    var sensorProf = [[0.001, 0], [0.028, 0], [0.034, 0.02], [0.034, 0.05], [0.024, 0.055], [0.024, 0.085], [0.001, 0.095]];
    lathe(g, sensorProf, 10, M.brass, -0.92, -0.55, -0.72, 0, 0, HPI);
    cyl(g, 0.026, 0.026, 0.034, 6, M.pps, -1.01, -0.55, -0.72, 0, 0, HPI);
    cyl(g, 0.036, 0.036, 0.04, 6, M.brass, 0, -0.69, -0.78);

    var mRibs = [-0.78, -0.38, 0.38, 0.78];
    for (i = 0; i < mRibs.length; i++) {
      box(g, 0.024, 0.14, 0.036, M.aluDark, mRibs[i], -0.58, -1.015);
      box(g, 0.024, 0.14, 0.036, M.aluDark, mRibs[i], -0.58, 0.135);
    }
    return g;
  }

  function buildLowerCase() {
    var g = new THREE.Group();
    var floor = rrShape(0, 0, 2.94, 2.22, 0.12);
    var i, j;
    for (i = 0; i < 3; i++) {
      floor.holes.push(rrHole(PHASE_X[i], 0.44, 0.30, 0.52, 0.04));
    }
    extrudeXZ(g, floor, 0.08, M.alu, -0.42, 0.005, 0.005, 4, 1);

    for (i = 0; i < 3; i++) {
      addSealRingXZ(g, PHASE_X[i], -0.44, 0.36, 0.58, 0.05, 0.022, 0.008, -0.343, M.aluMach);
    }

    box(g, 2.94, 0.90, 0.10, M.alu, 0, 0.07, 1.07);
    box(g, 2.94, 0.90, 0.10, M.alu, 0, 0.07, -1.07);

    function wallRect() {
      var s = new THREE.Shape();
      s.moveTo(-1.02, -0.38); s.lineTo(1.02, -0.38);
      s.lineTo(1.02, 0.52); s.lineTo(-1.02, 0.52);
      s.closePath();
      return s;
    }
    var wallL = wallRect();
    wallL.holes.push(rrHole(0.46, -0.14, 0.48, 0.24, 0.04));
    wallL.holes.push(rrHole(-0.46, 0.31, 0.42, 0.20, 0.03));
    extrudeX(g, wallL, 0.10, M.alu, -1.48);

    var wallR = wallRect();
    wallR.holes.push(rrHole(0.44, -0.18, 0.84, 0.22, 0.04));
    extrudeX(g, wallR, 0.10, M.alu, 1.38);

    var cX = [-1.43, 1.43], cZ = [-1.07, 1.07];
    for (i = 0; i < 2; i++) {
      for (j = 0; j < 2; j++) {
        cyl(g, 0.085, 0.085, 0.92, 12, M.alu, cX[i], 0.06, cZ[j]);
      }
    }

    var topFlg = rrShape(0, 0, 3.16, 2.44, 0.14);
    topFlg.holes.push(rrHole(0, 0, 2.76, 2.04, 0.08));
    extrudeXZ(g, topFlg, 0.075, M.aluMach, 0.445, 0.005, 0.005, 4, 1);
    addSealRingXZ(g, 0, 0, 2.94, 2.22, 0.10, 0.022, 0.012, 0.514, M.gasket);

    var botRim = rrShape(0, 0, 3.04, 2.32, 0.13);
    botRim.holes.push(rrHole(0, 0, 2.78, 2.06, 0.09));
    extrudeXZ(g, botRim, 0.06, M.aluDark, -0.43, 0.004, 0.004, 4, 1);

    for (i = 0; i < 4; i++) {
      var ry = -0.22 + i * 0.19;
      box(g, 2.76, 0.028, 0.042, M.alu, 0, ry, 1.135);
      box(g, 2.76, 0.028, 0.042, M.alu, 0, ry, -1.135);
    }
    for (i = -5; i <= 5; i++) {
      if (i !== 0) {
        box(g, 0.032, 0.72, 0.038, M.alu, i * 0.24, 0.06, 1.13);
        box(g, 0.032, 0.72, 0.038, M.alu, i * 0.24, 0.06, -1.13);
      }
    }
    var sRibZ = [-0.94, -0.02, 0.88];
    for (i = 0; i < 3; i++) {
      box(g, 0.038, 0.74, 0.032, M.alu, -1.495, 0.06, sRibZ[i]);
      box(g, 0.038, 0.74, 0.032, M.alu, 1.495, 0.06, sRibZ[i]);
      box(g, 0.04, 0.028, 0.82, M.alu, 1.495, -0.18 + i * 0.20, 0.44);
    }

    var bezels = [
      [0.46, -0.14, 0.56, 0.32, 0.05, 0.48, 0.24, 0.04, -1.512],
      [-0.46, 0.31, 0.50, 0.28, 0.04, 0.42, 0.20, 0.03, -1.512],
      [0.44, -0.18, 0.94, 0.32, 0.05, 0.84, 0.22, 0.04, 1.48]
    ];
    for (i = 0; i < 3; i++) {
      var bz = bezels[i];
      var bs = rrShape(bz[0], bz[1], bz[2], bz[3], bz[4]);
      bs.holes.push(rrHole(bz[0], bz[1], bz[5], bz[6], bz[7]));
      extrudeX(g, bs, 0.032, M.aluMach, bz[8]);
    }

    var feet = [[-1.36, 1.21], [1.36, 1.21], [-1.36, -1.21], [1.36, -1.21]];
    for (i = 0; i < 4; i++) {
      var fx = feet[i][0], fz = feet[i][1], sgn = fz > 0 ? 1 : -1;
      rrBoxXZ(g, fx, fz - sgn * 0.04, 0.24, 0.28, 0.14, 0.06, M.alu, -0.42, 0.006, 0.006);
      cyl(g, 0.062, 0.062, 0.156, 12, M.steel, fx, -0.348, fz + sgn * 0.01);
      cyl(g, 0.038, 0.038, 0.164, 10, M.pps, fx, -0.348, fz + sgn * 0.01);
      box(g, 0.034, 0.22, 0.12, M.alu, fx, -0.24, fz - sgn * 0.07);
    }

    var flgBoss = [
      [-1.48, -1.12], [-0.74, -1.12], [0, -1.12], [0.74, -1.12], [1.48, -1.12],
      [-1.48, 1.12], [-0.74, 1.12], [0, 1.12], [0.74, 1.12], [1.48, 1.12],
      [-1.48, -0.38], [-1.48, 0.38], [1.48, -0.38], [1.48, 0.38]
    ];
    for (i = 0; i < flgBoss.length; i++) {
      cyl(g, 0.056, 0.060, 0.11, 10, M.alu, flgBoss[i][0], 0.462, flgBoss[i][1]);
      cyl(g, 0.026, 0.026, 0.114, 8, M.pps, flgBoss[i][0], 0.464, flgBoss[i][1]);
    }

    var shelves = [[-1.30, -0.62, 0.16, 0.12], [-1.30, 0.80, 0.16, 0.12], [-0.30, 0.94, 0.14, 0.16], [0.78, 0.94, 0.14, 0.16]];
    for (i = 0; i < 4; i++) {
      var sh = shelves[i];
      box(g, sh[2], 0.09, sh[3], M.aluMach, sh[0], 0.215, sh[1]);
      cyl(g, 0.022, 0.022, 0.094, 8, M.brass, sh[0], 0.215, sh[1]);
    }
    cyl(g, 0.044, 0.056, 0.60, 10, M.alu, 0.84, -0.04, 0.14);
    cyl(g, 0.024, 0.024, 0.02, 8, M.brass, 0.84, 0.255, 0.14);

    cyl(g, 0.048, 0.054, 0.05, 10, M.aluMach, -1.24, -0.315, -0.82);
    boltY(g, -1.24, -0.29, -0.82, 0.02, 0.018, 1, M.brass);
    cyl(g, 0.044, 0.048, 0.042, 10, M.aluMach, -1.498, -0.28, 0.82, 0, 0, HPI);
    boltX(g, -1.518, -0.28, 0.82, 0.018, 0.020, -1, M.brass);

    var guides = [[-1.34, -0.96], [1.34, -0.96], [-1.34, 0.96], [1.34, 0.96]];
    for (i = 0; i < 4; i++) {
      cyl(g, 0.022, 0.022, 0.036, 8, M.steel, guides[i][0], 0.532, guides[i][1]);
    }
    var gussetX = [-1.18, -0.62, 0.0, 0.62, 1.18];
    for (i = 0; i < 5; i++) {
      box(g, 0.032, 0.12, 0.065, M.aluDark, gussetX[i], 0.39, 1.125);
      box(g, 0.032, 0.12, 0.065, M.aluDark, gussetX[i], 0.39, -1.125);
      box(g, 0.026, 0.42, 0.036, M.aluDark, gussetX[i] * 0.95, -0.12, 1.002);
      box(g, 0.026, 0.42, 0.036, M.aluDark, gussetX[i] * 0.95, -0.12, -1.002);
    }
    rrBoxXZ(g, 0.0, 1.152, 0.42, 0.042, 0.18, 0.015, M.aluMach, -0.04, 0.003, 0.003);
    return g;
  }

  function buildTopLid() {
    var g = new THREE.Group();
    rrBoxXZ(g, 0, 0, 3.16, 2.44, 0.058, 0.14, M.aluMach, 0.522, 0.005, 0.005);
    rrBoxXZ(g, 0, 0, 2.86, 2.14, 0.11, 0.11, M.alu, 0.574, 0.014, 0.014);
    rrBoxXZ(g, 0, 0, 2.52, 1.80, 0.052, 0.09, M.alu, 0.674, 0.012, 0.012);

    var underRim = rrShape(0, 0, 2.74, 2.02, 0.08);
    underRim.holes.push(rrHole(0, 0, 2.60, 1.88, 0.06));
    extrudeXZ(g, underRim, 0.026, M.aluDark, 0.502, 0.002, 0.002, 4, 1);

    var i;
    for (i = -3; i <= 3; i++) box(g, 0.036, 0.034, 1.72, M.aluMach, i * 0.34, 0.728, 0);
    for (i = -2; i <= 2; i++) box(g, 2.44, 0.030, 0.036, M.aluMach, 0, 0.726, i * 0.36);

    var diagX = [-0.58, 0.58];
    for (i = 0; i < 2; i++) {
      box(g, 1.48, 0.028, 0.032, M.alu, diagX[i], 0.726, 0, 0, 0.62, 0);
      box(g, 1.48, 0.028, 0.032, M.alu, diagX[i], 0.726, 0, 0, -0.62, 0);
    }

    rrBoxXZ(g, 0, 0, 0.54, 0.44, 0.024, 0.04, M.aluDark, 0.722, 0.004, 0.004);
    var tri = new THREE.Shape();
    tri.moveTo(0, 0.14); tri.lineTo(-0.14, -0.11); tri.lineTo(0.14, -0.11); tri.closePath();
    var triH = new THREE.Path();
    triH.moveTo(0, 0.09); triH.lineTo(-0.095, -0.08); triH.lineTo(0.095, -0.08); triH.closePath();
    tri.holes.push(triH);
    extrudeXZ(g, tri, 0.016, M.hvOrg, 0.742, 0.002, 0.002, 3, 1);

    var boltSym = new THREE.Shape();
    boltSym.moveTo(0.015, 0.055); boltSym.lineTo(-0.035, -0.005); boltSym.lineTo(0.005, -0.005);
    boltSym.lineTo(-0.018, -0.062); boltSym.lineTo(0.036, 0.006); boltSym.lineTo(-0.004, 0.006);
    boltSym.closePath();
    extrudeXZ(g, boltSym, 0.014, M.hvOrg, 0.742, 0.001, 0.001, 2, 1);

    var ventProf = [
      [0.001, 0.042], [0.058, 0.042], [0.064, 0.034], [0.064, 0.018],
      [0.046, 0.018], [0.046, 0.00], [0.072, 0.00], [0.072, 0.012]
    ];
    lathe(g, ventProf, 12, M.steel, 1.06, 0.724, -0.62);
    torus(g, 0.056, 0.008, 6, 12, M.sealGrn, 1.06, 0.732, -0.62, HPI, 0, 0);
    torus(g, 0.11, 0.008, 6, 14, M.aluMach, 1.06, 0.728, -0.62, HPI, 0, 0);

    var bolts = [
      [-1.48, -1.12], [-0.74, -1.12], [0, -1.12], [0.74, -1.12], [1.48, -1.12],
      [-1.48, 1.12], [-0.74, 1.12], [0, 1.12], [0.74, 1.12], [1.48, 1.12],
      [-1.48, -0.38], [-1.48, 0.38], [1.48, -0.38], [1.48, 0.38]
    ];
    for (i = 0; i < bolts.length; i++) {
      cyl(g, 0.056, 0.058, 0.064, 10, M.aluMach, bolts[i][0], 0.554, bolts[i][1]);
      boltY(g, bolts[i][0], 0.584, bolts[i][1], 0.026, 0.030, 1);
    }

    var tabs = [[-1.56, -0.75], [-1.56, 0.75], [1.56, -0.75], [1.56, 0.75]];
    var guides = [[-1.34, -0.96], [1.34, -0.96], [-1.34, 0.96], [1.34, 0.96]];
    for (i = 0; i < 4; i++) {
      rrBoxXZ(g, tabs[i][0], tabs[i][1], 0.10, 0.14, 0.042, 0.02, M.aluMach, 0.528, 0.003, 0.003);
      cyl(g, 0.034, 0.034, 0.022, 8, M.aluDark, guides[i][0], 0.514, guides[i][1]);
    }
    rrBoxXZ(g, -0.96, -0.62, 0.34, 0.22, 0.016, 0.02, M.aluMach, 0.724, 0.002, 0.002);
    cyl(g, 0.042, 0.042, 0.044, 10, M.aluMach, -1.24, 0.695, 0.68);
    cyl(g, 0.018, 0.018, 0.048, 8, M.pps, -1.24, 0.697, 0.68);
    return g;
  }

  function buildPowerModule(cx) {
    var g = new THREE.Group();
    var cz = -0.44, i, j;

    var base = rrShape(cx, -cz, 0.37, 0.62, 0.035);
    var ears = [
      [cx - 0.155, -cz - 0.275], [cx + 0.155, -cz - 0.275],
      [cx - 0.155, -cz + 0.275], [cx + 0.155, -cz + 0.275]
    ];
    for (i = 0; i < 4; i++) base.holes.push(circHole(ears[i][0], ears[i][1], 0.016));
    extrudeXZ(g, base, 0.038, M.cuTin, -0.34, 0.003, 0.003, 4, 1);

    for (i = 0; i < 4; i++) boltY(g, ears[i][0], -0.302, -ears[i][1], 0.015, 0.018, 1);

    var shell = rrShape(cx, -cz, 0.34, 0.56, 0.025);
    shell.holes.push(rrHole(cx, -cz, 0.24, 0.42, 0.016));
    extrudeXZ(g, shell, 0.152, M.pps, -0.302, 0.006, 0.005, 4, 1);
    rrBoxXZ(g, cx, cz, 0.32, 0.54, 0.036, 0.02, M.pps, -0.302, 0.002, 0.002);

    var sideRibs = [-0.18, -0.06, 0.06, 0.18];
    for (i = 0; i < 4; i++) {
      box(g, 0.014, 0.12, 0.024, M.pbt, cx - 0.172, -0.23, cz + sideRibs[i]);
      box(g, 0.014, 0.12, 0.024, M.pbt, cx + 0.172, -0.23, cz + sideRibs[i]);
    }

    var dbcZ = [cz - 0.105, cz + 0.105];
    for (i = 0; i < 2; i++) {
      var dz = dbcZ[i];
      box(g, 0.22, 0.012, 0.18, M.ceramic, cx, -0.260, dz);
      box(g, 0.19, 0.008, 0.068, M.cu, cx, -0.250, dz - 0.044);
      box(g, 0.19, 0.008, 0.068, M.cu, cx, -0.250, dz + 0.044);
      for (j = -1; j <= 1; j++) {
        var dx = cx + j * 0.056;
        box(g, 0.036, 0.010, 0.038, M.sicDie, dx, -0.241, dz - 0.044);
        tube(g, new ArcWireCurve(v3(dx, -0.236, dz - 0.044), v3(dx, -0.245, dz + 0.040), v3(0, 0.042, 0)), 8, 0.0038, 5, M.aluMach);
        tube(g, new ArcWireCurve(v3(dx, -0.236, dz - 0.034), v3(dx, -0.244, dz + 0.080), v3(0, 0.026, 0)), 6, 0.0024, 4, M.gold);
      }
      box(g, 0.17, 0.006, 0.012, M.gold, cx, -0.246, dz + 0.082);
    }

    box(g, 0.036, 0.010, 0.048, M.ceramic, cx + 0.075, -0.246, cz);
    box(g, 0.018, 0.012, 0.018, M.smdBlk, cx + 0.075, -0.238, cz);
    tube(g, new ArcWireCurve(v3(cx + 0.075, -0.236, cz), v3(cx + 0.125, -0.236, cz), v3(0, 0.032, 0)), 6, 0.0032, 5, M.gold);
    box(g, 0.235, 0.042, 0.415, M.gel, cx, -0.186, cz);
    box(g, 0.25, 0.018, 0.022, M.pbt, cx, -0.156, cz);

    var dcX = [cx - 0.08, cx + 0.08];
    box(g, 0.014, 0.11, 0.092, M.pps, cx, -0.205, -0.12);
    for (i = 0; i < 2; i++) {
      box(g, 0.062, 0.095, 0.046, M.pps, dcX[i], -0.225, -0.138);
      addCuLug(g, dcX[i], -0.182, -0.096, 0.056, 0.018, 0.095, 0.016, true, M.cu);
      box(g, 0.052, 0.072, 0.016, M.cu, dcX[i], -0.218, -0.146);
      box(g, 0.018, 0.044, 0.036, M.kapton, dcX[i], -0.194, -0.134);
    }

    box(g, 0.096, 0.092, 0.046, M.pps, cx, -0.228, -0.742);
    addCuLug(g, cx, -0.206, -0.780, 0.076, 0.020, 0.092, 0.018, true, M.cu);
    box(g, 0.068, 0.062, 0.018, M.cu, cx, -0.232, -0.736);

    var pinZ = [-0.62, -0.53, -0.44, -0.35, -0.26];
    var pinSide = [-0.142, 0.142];
    for (i = 0; i < 2; i++) {
      var px = cx + pinSide[i];
      box(g, 0.032, 0.024, 0.42, M.pbt, px, -0.138, cz);
      for (j = 0; j < 5; j++) {
        cyl(g, 0.010, 0.012, 0.022, 6, M.pps, px, -0.122, pinZ[j]);
        cyl(g, 0.0055, 0.0055, 0.148, 6, M.gold, px, -0.046, pinZ[j]);
        cyl(g, 0.002, 0.0055, 0.014, 6, M.gold, px, 0.032, pinZ[j]);
      }
    }
    return g;
  }

  function buildDcLink() {
    var g = new THREE.Group();
    var cx = -0.25, cz = 0.54, w = 1.94, d = 0.78, i;
    rrBoxXZ(g, cx, cz, w, d, 0.42, 0.05, M.capShell, -0.335, 0.010, 0.010);

    var rim = rrShape(cx, -cz, w - 0.04, d - 0.04, 0.042);
    rim.holes.push(rrHole(cx, -cz, w - 0.14, d - 0.14, 0.03));
    extrudeXZ(g, rim, 0.026, M.pps, 0.076, 0.003, 0.003, 4, 1);
    rrBoxXZ(g, cx, cz, w - 0.14, d - 0.14, 0.022, 0.03, M.capEpoxy, 0.068, 0.002, 0.002);

    for (i = 0; i < 6; i++) {
      var bx = cx - 0.75 + i * 0.30;
      rrBoxXZ(g, bx, cz, 0.24, 0.56, 0.016, 0.08, M.pbt, 0.084, 0.004, 0.004);
      box(g, 0.022, 0.34, 0.024, M.pbt, bx, -0.12, cz + 0.395);
      box(g, 0.022, 0.34, 0.024, M.pbt, bx, -0.12, cz - 0.395);
    }

    var straps = [-0.88, -0.25, 0.38];
    for (i = 0; i < 3; i++) {
      box(g, 0.056, 0.012, 0.76, M.steel, straps[i], 0.100, cz);
      box(g, 0.056, 0.42, 0.012, M.steel, straps[i], -0.116, 0.928);
      box(g, 0.056, 0.42, 0.012, M.steel, straps[i], -0.116, 0.152);
    }

    var mtX = [cx - 0.80, cx, cx + 0.80];
    for (i = 0; i < 3; i++) {
      var mx = mtX[i];
      box(g, 0.14, 0.028, 0.072, M.steel, mx, -0.320, cz + 0.42);
      box(g, 0.14, 0.095, 0.024, M.steel, mx, -0.285, cz + 0.392);
      boltY(g, mx, -0.306, cz + 0.428, 0.018, 0.020, 1);
      if (i !== 1) {
        box(g, 0.14, 0.028, 0.072, M.steel, mx, -0.320, cz - 0.42);
        box(g, 0.14, 0.095, 0.024, M.steel, mx, -0.285, cz - 0.392);
        boltY(g, mx, -0.306, cz - 0.428, 0.018, 0.020, 1);
      }
    }

    for (i = 0; i < 3; i++) {
      var xm = PHASE_X[i] - 0.08, xp = PHASE_X[i] + 0.08;
      box(g, 0.020, 0.14, 0.095, M.kapton, PHASE_X[i], -0.135, 0.125);
      box(g, 0.068, 0.082, 0.036, M.pps, xm, -0.175, 0.148);
      box(g, 0.068, 0.082, 0.036, M.pps, xp, -0.150, 0.148);
      addCuLug(g, xm, -0.174, 0.105, 0.058, 0.018, 0.095, 0.016, true, M.cu);
      addCuLug(g, xp, -0.144, 0.105, 0.058, 0.018, 0.095, 0.016, true, M.cu);
    }

    box(g, 0.068, 0.085, 0.036, M.pps, -0.92, -0.175, 0.148);
    box(g, 0.068, 0.085, 0.036, M.pps, -1.10, -0.150, 0.148);
    addCuLug(g, -0.92, -0.174, 0.105, 0.060, 0.018, 0.095, 0.016, true, M.cu);
    addCuLug(g, -1.10, -0.144, 0.105, 0.060, 0.018, 0.095, 0.016, true, M.cu);

    var termBarX = [-1.10, -0.92, -0.52, -0.36, -0.08, 0.08, 0.36, 0.52];
    for (i = 0; i < termBarX.length; i++) box(g, 0.048, 0.14, 0.016, M.cu, termBarX[i], -0.22, 0.146);

    rrBoxXZ(g, -1.04, 0.80, 0.22, 0.10, 0.044, 0.015, M.ceramic, 0.088, 0.003, 0.003);
    box(g, 0.024, 0.046, 0.022, M.cuTin, -1.16, 0.108, 0.80);
    box(g, 0.024, 0.046, 0.022, M.cuTin, -0.92, 0.108, 0.80);
    rrBoxXZ(g, 0.52, 0.80, 0.24, 0.10, 0.034, 0.014, M.pps, 0.088, 0.002, 0.002);
    cyl(g, 0.018, 0.018, 0.042, 8, M.steel, 0.44, 0.105, 0.80);
    cyl(g, 0.018, 0.018, 0.042, 8, M.steel, 0.60, 0.105, 0.80);
    return g;
  }

  function buildDcBusbar() {
    var g = new THREE.Group();
    var i;

    var negMain = rrShape(-0.24, -0.005, 1.62, 0.165, 0.02);
    var ins = rrShape(-0.24, -0.005, 1.68, 0.215, 0.026);
    var posMain = rrShape(-0.24, -0.005, 1.62, 0.165, 0.02);
    for (i = 0; i < 3; i++) {
      negMain.holes.push(circHole(PHASE_X[i] + 0.08, 0.005, 0.022));
      ins.holes.push(circHole(PHASE_X[i] - 0.08, 0.095, 0.024));
      ins.holes.push(circHole(PHASE_X[i] + 0.08, -0.095, 0.024));
      posMain.holes.push(circHole(PHASE_X[i] - 0.08, 0.005, 0.022));
    }
    extrudeXZ(g, negMain, 0.016, M.cu, -0.156, 0.002, 0.002, 4, 1);
    extrudeXZ(g, ins, 0.014, M.kapton, -0.140, 0.001, 0.001, 4, 1);
    extrudeXZ(g, posMain, 0.016, M.cu, -0.126, 0.002, 0.002, 4, 1);

    for (i = 0; i < 3; i++) {
      var bx = PHASE_X[i], xm = bx - 0.08, xp = bx + 0.08;
      addCuLug(g, xm, -0.160, -0.096, 0.056, 0.016, 0.082, 0.016, false, M.cu);
      addCuLug(g, xm, -0.156, 0.105, 0.056, 0.016, 0.072, 0.016, false, M.cu);
      boltY(g, xm, -0.144, -0.096, 0.016, 0.018, 1);
      boltY(g, xm, -0.140, 0.105, 0.016, 0.018, 1);

      box(g, 0.054, 0.044, 0.016, M.cu, xp, -0.140, -0.068);
      addCuLug(g, xp, -0.160, -0.096, 0.056, 0.016, 0.072, 0.016, false, M.cu);
      addCuLug(g, xp, -0.126, 0.105, 0.056, 0.016, 0.072, 0.016, false, M.cu);
      boltY(g, xp, -0.144, -0.096, 0.016, 0.018, 1);
      boltY(g, xp, -0.110, 0.105, 0.016, 0.018, 1);

      box(g, 0.016, 0.034, 0.084, M.kapton, bx, -0.140, -0.096);
      box(g, 0.016, 0.034, 0.084, M.kapton, bx, -0.140, 0.102);
    }

    addCuLug(g, -0.92, -0.156, -0.102, 0.058, 0.016, 0.085, 0.016, false, M.cu);
    addCuLug(g, -0.92, -0.156, 0.105, 0.058, 0.016, 0.072, 0.016, false, M.cu);
    boltY(g, -0.92, -0.140, -0.102, 0.016, 0.018, 1);
    boltY(g, -0.92, -0.140, 0.105, 0.016, 0.018, 1);

    box(g, 0.056, 0.036, 0.016, M.cu, -1.10, -0.136, -0.066);
    addCuLug(g, -1.10, -0.156, -0.102, 0.058, 0.016, 0.085, 0.016, false, M.cu);
    addCuLug(g, -1.10, -0.126, 0.105, 0.058, 0.016, 0.072, 0.016, false, M.cu);
    boltY(g, -1.10, -0.140, -0.102, 0.016, 0.018, 1);
    boltY(g, -1.10, -0.110, 0.105, 0.016, 0.018, 1);
    box(g, 0.018, 0.036, 0.092, M.kapton, -1.01, -0.140, -0.102);
    box(g, 0.018, 0.036, 0.092, M.kapton, -1.01, -0.140, 0.102);

    var clips = [-0.98, -0.68, -0.22, 0.22, 0.44];
    for (i = 0; i < clips.length; i++) {
      box(g, 0.044, 0.062, 0.225, M.pps, clips[i], -0.132, 0.005);
      box(g, 0.050, 0.014, 0.235, M.ceramic, clips[i], -0.102, 0.005);
    }
    var senseX = [-0.52, 0.52];
    for (i = 0; i < 2; i++) {
      box(g, 0.022, 0.014, 0.036, M.gold, senseX[i], -0.106, 0.032);
      cyl(g, 0.008, 0.008, 0.026, 6, M.gold, senseX[i], -0.094, 0.032);
    }
    return g;
  }

  function buildAcBusbar() {
    var g = new THREE.Group();
    var w = 0.042, hw = w * 0.5, yBot = -0.189, th = 0.018;

    function addBarSeg(x0, z0, x1, z1) {
      var dx = x1 - x0, dz = z1 - z0;
      var len = Math.sqrt(dx * dx + dz * dz) + w;
      var s = rrShape(0, 0, len, w, hw * 0.45);
      var eg = new THREE.ExtrudeGeometry(s, { depth: th - 0.004, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1, curveSegments: 3 });
      addMesh(g, eg, M.cu, (x0 + x1) * 0.5, yBot + 0.002, (z0 + z1) * 0.5, -HPI, 0, Math.atan2(-dz, dx));
    }

    var routes = [
      [[-0.44, -0.78], [-0.44, -0.95], [0.88, -0.95], [0.88, -0.76], [1.37, -0.76]],
      [[0.00, -0.78], [0.00, -0.865], [0.795, -0.865], [0.795, -0.44], [1.37, -0.44]],
      [[0.44, -0.78], [0.71, -0.78], [0.71, -0.12], [1.37, -0.12]]
    ];
    var i, j;
    for (i = 0; i < 3; i++) {
      var r = routes[i];
      for (j = 0; j < r.length - 1; j++) addBarSeg(r[j][0], r[j][1], r[j + 1][0], r[j + 1][1]);
      var st = r[0], en = r[r.length - 1];
      addCuLug(g, st[0], yBot, st[1], 0.068, th, 0.068, 0.016, false, M.cu);
      boltY(g, st[0], yBot + th, st[1], 0.016, 0.018, 1);
      addCuLug(g, en[0], yBot, en[1], 0.072, th, 0.068, 0.018, false, M.cu);
      boltY(g, en[0], yBot + th, en[1], 0.018, 0.020, 1);
      box(g, 0.042, 0.024, 0.056, M.hvOrg, 1.29, -0.180, en[1]);
      box(g, 0.042, 0.024, 0.056, M.hvOrg, 0.94, -0.180, en[1]);
    }

    var combX = [0.22, 0.58];
    for (i = 0; i < 2; i++) {
      var cx = combX[i];
      box(g, 0.056, 0.026, 0.24, M.pps, cx, yBot - 0.014, -0.865);
      box(g, 0.056, 0.022, 0.24, M.pps, cx, yBot + th + 0.012, -0.865);
      box(g, 0.052, 0.056, 0.022, M.pps, cx, yBot + th * 0.5, -0.908);
      box(g, 0.052, 0.056, 0.022, M.pps, cx, yBot + th * 0.5, -0.822);
      boltY(g, cx, yBot + th + 0.023, -0.908, 0.010, 0.012, 1);
      boltY(g, cx, yBot + th + 0.023, -0.822, 0.010, 0.012, 1);
    }

    box(g, 0.26, 0.024, 0.052, M.pps, 0.795, yBot - 0.013, -0.62);
    box(g, 0.26, 0.022, 0.052, M.pps, 0.795, yBot + th + 0.012, -0.62);
    box(g, 0.056, 0.032, 0.74, M.pbt, 0.88, -0.212, -0.44);
    boltY(g, 0.88, -0.196, -0.09, 0.012, 0.014, 1);
    boltY(g, 0.88, -0.196, -0.84, 0.012, 0.014, 1);

    var acClips = [[-0.22, -0.95], [0.22, -0.95], [0.71, -0.44], [0.795, -0.64], [0.88, -0.84]];
    for (i = 0; i < acClips.length; i++) {
      box(g, 0.048, 0.028, 0.052, M.kapton, acClips[i][0], -0.180, acClips[i][1]);
      cyl(g, 0.018, 0.022, 0.036, 8, M.pps, acClips[i][0], -0.208, acClips[i][1]);
    }
    return g;
  }

  function buildGateBoard() {
    var g = new THREE.Group();
    var yBot = 0.020, th = 0.026, yTop = yBot + th;

    var pcb = rrShape(0, 0.40, 1.36, 0.72, 0.03);
    pcb.holes.push(rrHole(-0.22, 0.48, 0.032, 0.36, 0.01));
    pcb.holes.push(rrHole(0.22, 0.48, 0.032, 0.36, 0.01));
    pcb.holes.push(rrHole(0, 0.19, 1.10, 0.026, 0.008));
    var mh = [[-0.62, 0.70], [0.62, 0.70], [-0.62, 0.10], [0.62, 0.10]];
    var i, j, k;
    for (i = 0; i < 4; i++) pcb.holes.push(circHole(mh[i][0], mh[i][1], 0.018));
    extrudeXZ(g, pcb, th, M.pcbGate, yBot, 0.002, 0.002, 4, 1);

    for (i = 0; i < 4; i++) {
      cyl(g, 0.032, 0.032, 0.004, 10, M.gold, mh[i][0], yTop + 0.001, -mh[i][1]);
      boltY(g, mh[i][0], yTop + 0.002, -mh[i][1], 0.014, 0.014, 1);
    }

    standoff(g, -0.62, yTop, 0.26, -0.64, 0.024, M.brass);
    standoff(g, 0.62, yTop, 0.26, -0.64, 0.024, M.brass);

    for (i = 0; i < 3; i++) {
      var cx = PHASE_X[i];
      for (j = 0; j < 2; j++) {
        var sideX = cx + (j === 0 ? -0.142 : 0.142);
        box(g, 0.036, 0.034, 0.42, M.pps, sideX, yBot - 0.017, -0.44);
        for (k = 0; k < 5; k++) cyl(g, 0.009, 0.009, 0.006, 6, M.gold, sideX, yTop + 0.002, -0.62 + k * 0.09);
      }

      addIcPkg(g, cx - 0.055, yTop, -0.54, 0.072, 0.018, 0.105, 0, 6, true);
      addIcPkg(g, cx + 0.055, yTop, -0.54, 0.072, 0.018, 0.105, 0, 6, true);

      box(g, 0.11, 0.088, 0.10, M.ferrite, cx, yTop + 0.044, -0.36);
      box(g, 0.084, 0.072, 0.114, M.kapton, cx, yTop + 0.042, -0.36);
      for (j = -2; j <= 2; j++) box(g, 0.092, 0.010, 0.122, M.cu, cx, yTop + 0.042 + j * 0.015, -0.36);

      addIcPkg(g, cx - 0.06, yTop, -0.19, 0.076, 0.016, 0.088, 0, 5, false);
      addIcPkg(g, cx + 0.06, yTop, -0.19, 0.076, 0.016, 0.088, 0, 5, false);

      var capS = [-0.095, 0.095];
      for (j = 0; j < 2; j++) {
        cyl(g, 0.026, 0.026, 0.064, 10, M.aluMach, cx + capS[j], yTop + 0.032, -0.36);
        cyl(g, 0.027, 0.027, 0.014, 10, M.pbt, cx + capS[j], yTop + 0.058, -0.36);
        box(g, 0.018, 0.012, 0.18, M.gold, cx + (j === 0 ? -0.118 : 0.118), yTop + 0.002, -0.44);
      }

      addSmdRow(g, cx - 0.09, yTop, -0.66, 0.045, 0, 5, 0.028, 0.012, 0.016, M.smdBlk);
      addSmdRow(g, cx - 0.09, yTop, -0.45, 0.045, 0, 5, 0.024, 0.014, 0.016, M.smdCap);
      addSmdRow(g, cx - 0.06, yTop, -0.28, 0.040, 0, 4, 0.022, 0.010, 0.014, M.smdBlk);
      box(g, 0.18, 0.003, 0.010, M.gold, cx, yTop + 0.001, -0.71);
    }

    box(g, 0.52, 0.072, 0.072, M.pps, 0, yTop + 0.036, -0.092);
    box(g, 0.46, 0.076, 0.048, M.pbt, 0, yTop + 0.044, -0.092);
    for (i = 0; i < 12; i++) {
      var gx = -0.20 + i * 0.036;
      box(g, 0.008, 0.145, 0.008, M.gold, gx, yTop + 0.112, -0.104);
      box(g, 0.008, 0.145, 0.008, M.gold, gx, yTop + 0.112, -0.080);
    }
    box(g, 0.50, 0.062, 0.066, M.pps, 0, 0.228, -0.092);
    box(g, 0.18, 0.024, 0.072, M.smdBlk, -0.44, yTop + 0.012, -0.09);
    box(g, 0.18, 0.024, 0.072, M.smdBlk, 0.44, yTop + 0.012, -0.09);
    box(g, 0.064, 0.026, 0.064, M.ferrite, -0.54, yTop + 0.013, -0.10);
    box(g, 0.064, 0.026, 0.064, M.ferrite, 0.54, yTop + 0.013, -0.10);
    addSmdRow(g, -0.52, yTop, -0.10, 0.042, 0, 6, 0.026, 0.012, 0.018, M.smdCap);
    addSmdRow(g, 0.30, yTop, -0.10, 0.042, 0, 6, 0.026, 0.012, 0.018, M.smdCap);
    return g;
  }

  function buildCtrlBoard() {
    var g = new THREE.Group();
    var yBot = 0.260, th = 0.028, yTop = yBot + th;

    var pcb = rrShape(-0.21, -0.10, 2.22, 1.56, 0.04);
    var mPts = [[-1.26, 0.62], [-1.26, -0.80], [-0.30, -0.84], [0.78, -0.84], [0.84, -0.14], [-0.62, 0.64], [0.62, 0.64]];
    var i;
    for (i = 0; i < mPts.length; i++) pcb.holes.push(circHole(mPts[i][0], mPts[i][1], 0.018));
    extrudeXZ(g, pcb, th, M.pcbCtrl, yBot, 0.002, 0.002, 4, 1);

    for (i = 0; i < mPts.length; i++) {
      cyl(g, 0.036, 0.036, 0.004, 10, M.gold, mPts[i][0], yTop + 0.001, -mPts[i][1]);
      boltY(g, mPts[i][0], yTop + 0.002, -mPts[i][1], 0.015, 0.016, 1);
    }

    addIcPkg(g, -0.12, yTop, 0.08, 0.30, 0.030, 0.30, 12, 12, true);
    box(g, 0.36, 0.004, 0.36, M.gold, -0.12, yTop + 0.001, 0.08);

    rrBoxXZ(g, 0.42, 0.14, 0.44, 0.42, 0.088, 0.02, M.steel, yTop, 0.004, 0.004);
    for (i = -2; i <= 2; i++) {
      cyl(g, 0.016, 0.016, 0.006, 8, M.pps, 0.42 + i * 0.07, yTop + 0.088, 0.14);
      cyl(g, 0.016, 0.016, 0.006, 8, M.pps, 0.42 + i * 0.07, yTop + 0.088, 0.24);
      cyl(g, 0.016, 0.016, 0.006, 8, M.pps, 0.42 + i * 0.07, yTop + 0.088, 0.04);
    }
    var scX = [0.22, 0.42, 0.62];
    for (i = 0; i < 3; i++) {
      box(g, 0.034, 0.026, 0.016, M.cuTin, scX[i], yTop + 0.012, 0.354);
      box(g, 0.034, 0.026, 0.016, M.cuTin, scX[i], yTop + 0.012, -0.074);
    }

    addIcPkg(g, -0.68, yTop, 0.08, 0.16, 0.022, 0.16, 6, 6, true);
    addIcPkg(g, -0.68, yTop, -0.26, 0.12, 0.020, 0.16, 0, 6, true);
    addIcPkg(g, -0.96, yTop, 0.36, 0.10, 0.018, 0.14, 0, 5, false);
    addIcPkg(g, -0.96, yTop, 0.56, 0.10, 0.018, 0.14, 0, 5, false);
    addIcPkg(g, 0.42, yTop, -0.24, 0.14, 0.020, 0.18, 0, 6, true);
    addIcPkg(g, -0.44, yTop, -0.28, 0.11, 0.018, 0.11, 4, 4, true);

    rrBoxXZ(g, -0.68, 0.44, 0.14, 0.14, 0.072, 0.018, M.ferrite, yTop, 0.005, 0.005);
    rrBoxXZ(g, -0.46, 0.44, 0.14, 0.14, 0.072, 0.018, M.ferrite, yTop, 0.005, 0.005);
    rrBoxXZ(g, -0.96, -0.36, 0.12, 0.12, 0.048, 0.014, M.ferrite, yTop, 0.003, 0.003);
    box(g, 0.08, 0.016, 0.044, M.aluMach, -0.12, yTop + 0.008, -0.22);

    var capPos = [[-0.96, -0.02], [-0.96, -0.18], [-0.46, 0.66], [-0.26, 0.66]];
    for (i = 0; i < 4; i++) {
      var cx = capPos[i][0], cz = capPos[i][1];
      box(g, 0.096, 0.012, 0.096, M.pps, cx, yTop + 0.006, cz);
      cyl(g, 0.042, 0.042, 0.092, 12, M.aluMach, cx, yTop + 0.054, cz);
      cyl(g, 0.043, 0.043, 0.018, 12, M.pcbCtrl, cx, yTop + 0.086, cz);
      box(g, 0.052, 0.004, 0.006, M.pbt, cx, yTop + 0.101, cz);
      box(g, 0.006, 0.004, 0.052, M.pbt, cx, yTop + 0.101, cz);
    }

    addSmdRow(g, -0.34, yTop, 0.34, 0.055, 0, 8, 0.032, 0.014, 0.018, M.smdCap);
    addSmdRow(g, -0.34, yTop, 0.42, 0.055, 0, 8, 0.032, 0.012, 0.018, M.smdBlk);
    addSmdRow(g, 0.18, yTop, 0.56, 0.058, 0, 8, 0.032, 0.014, 0.020, M.smdCap);
    addSmdRow(g, -0.44, yTop, -0.42, 0.062, 0, 10, 0.034, 0.012, 0.018, M.smdBlk);
    addSmdRow(g, -0.44, yTop, -0.50, 0.062, 0, 10, 0.034, 0.014, 0.018, M.smdCap);
    addSmdRow(g, 0.14, yTop, -0.24, 0, 0.048, 5, 0.032, 0.014, 0.020, M.smdCap);

    for (i = 0; i < 16; i++) box(g, 0.042, 0.003, 0.016, M.gold, -0.92 + i * 0.105, yTop + 0.001, 0.78);

    box(g, 0.16, 0.052, 0.092, M.pps, 0.14, yTop + 0.026, -0.56);
    for (i = 0; i < 5; i++) cyl(g, 0.006, 0.006, 0.036, 6, M.gold, 0.08 + i * 0.03, yTop + 0.036, -0.56);
    box(g, 0.22, 0.036, 0.076, M.pps, -1.04, yTop + 0.018, -0.48);
    for (i = 0; i < 6; i++) box(g, 0.010, 0.022, 0.010, M.gold, -1.12 + i * 0.032, yTop + 0.038, -0.48);

    box(g, 0.072, 0.095, 0.42, M.pps, -1.26, yTop + 0.048, 0.46);
    for (i = 0; i < 12; i++) {
      var lz = 0.28 + i * 0.032;
      cyl(g, 0.006, 0.006, 0.016, 6, M.gold, -1.24, yBot - 0.006, lz);
      cyl(g, 0.006, 0.006, 0.016, 6, M.gold, -1.28, yBot - 0.006, lz);
    }

    box(g, 0.078, 0.062, 0.24, M.pps, 0.84, yTop + 0.031, -0.44);
    var wireMats = [M.wireRed, M.wireBlu, M.wireYel, M.wireGrn];
    for (i = 0; i < 4; i++) {
      var wz = -0.515 + i * 0.050;
      box(g, 0.024, 0.014, 0.014, M.gold, 0.88, yTop + 0.036, wz);
      var wc = new BezierPathCurve(v3(0.88, yTop + 0.036, wz), v3(1.04, yTop + 0.052, wz), v3(1.11, 0.16, wz), v3(1.11, 0.088, wz));
      tube(g, wc, 12, 0.008, 6, wireMats[i]);
    }

    box(g, 0.48, 0.028, 0.076, M.pps, 0, yBot - 0.014, -0.092);
    return g;
  }

  function buildCurSense() {
    var g = new THREE.Group();
    var cx = 1.11, slotZ = [-0.76, -0.44, -0.12], i, k;

    var body = rrShape(0.44, -0.145, 0.94, 0.37, 0.035);
    for (i = 0; i < 3; i++) body.holes.push(rrHole(-slotZ[i], -0.18, 0.105, 0.096, 0.016));
    extrudeX(g, body, 0.27, M.pps, cx - 0.135, 0.006, 0.006);

    for (i = 0; i < 3; i++) {
      var sz = slotZ[i];
      var core = rrShape(-sz, -0.18, 0.21, 0.20, 0.035);
      core.holes.push(rrHole(-sz, -0.18, 0.12, 0.11, 0.018));
      extrudeX(g, core, 0.14, M.ferrite, cx - 0.07);

      box(g, 0.155, 0.032, 0.034, M.pps, cx, -0.092, sz);
      box(g, 0.024, 0.068, 0.020, M.smdBlk, cx, -0.044, sz);
      for (k = -1; k <= 1; k++) box(g, 0.006, 0.044, 0.006, M.cuTin, cx + k * 0.014, 0.008, sz);
      box(g, 0.18, 0.010, 0.14, M.kapton, cx, -0.268, sz);
      box(g, 0.018, 0.14, 0.018, M.steel, 1.246, -0.18, sz - 0.082);
      box(g, 0.018, 0.14, 0.018, M.steel, 1.246, -0.18, sz + 0.082);
    }

    rrBoxXZ(g, cx, -0.44, 0.22, 0.84, 0.022, 0.02, M.pcbCtrl, 0.032, 0.002, 0.002);
    addSmdRow(g, cx - 0.05, 0.054, -0.78, 0, 0.085, 8, 0.032, 0.012, 0.020, M.smdCap);
    addSmdRow(g, cx + 0.05, 0.054, -0.74, 0, 0.10, 6, 0.024, 0.010, 0.016, M.smdBlk);
    addIcPkg(g, cx + 0.03, 0.054, -0.26, 0.072, 0.016, 0.084, 0, 4, false);

    box(g, 0.092, 0.048, 0.24, M.pps, cx, 0.076, -0.44);
    for (i = 0; i < 4; i++) cyl(g, 0.006, 0.006, 0.036, 6, M.gold, cx, 0.078, -0.515 + i * 0.050);

    var earsZ = [-0.88, 0.00];
    for (i = 0; i < 2; i++) {
      rrBoxXZ(g, cx, earsZ[i], 0.34, 0.092, 0.044, 0.02, M.pbt, -0.335, 0.003, 0.003);
      cyl(g, 0.026, 0.026, 0.048, 8, M.brass, cx - 0.12, -0.313, earsZ[i]);
      cyl(g, 0.026, 0.026, 0.048, 8, M.brass, cx + 0.12, -0.313, earsZ[i]);
      boltY(g, cx - 0.12, -0.291, earsZ[i], 0.015, 0.016, 1);
      boltY(g, cx + 0.12, -0.291, earsZ[i], 0.015, 0.016, 1);
    }
    return g;
  }

  function buildEmiFilter() {
    var g = new THREE.Group();
    var cx = -1.03, cz = -0.46, i;

    rrBoxXZ(g, cx, cz, 0.54, 0.78, 0.042, 0.03, M.pps, -0.335, 0.004, 0.004);
    var mt = [[-1.24, -0.78], [-0.82, -0.78], [-1.24, -0.14], [-0.82, -0.14]];
    for (i = 0; i < 4; i++) {
      cyl(g, 0.026, 0.026, 0.048, 8, M.brass, mt[i][0], -0.312, mt[i][1]);
      boltY(g, mt[i][0], -0.289, mt[i][1], 0.014, 0.016, 1);
    }

    box(g, 0.24, 0.14, 0.064, M.pbt, cx, -0.24, -0.68);
    box(g, 0.24, 0.14, 0.064, M.pbt, cx, -0.24, -0.24);
    box(g, 0.032, 0.24, 0.044, M.pbt, -1.24, -0.19, cz);
    box(g, 0.032, 0.24, 0.044, M.pbt, -0.82, -0.19, cz);
    box(g, 0.44, 0.024, 0.038, M.pbt, cx, 0.012, cz);
    boltY(g, -1.24, 0.024, cz, 0.012, 0.014, 1);
    boltY(g, -0.82, 0.024, cz, 0.012, 0.014, 1);

    torus(g, 0.165, 0.056, 12, 16, M.ferrite, cx, -0.115, cz, 0, HPI, 0);
    torus(g, 0.165, 0.060, 10, 14, M.pbt, cx, -0.115, cz, 0, HPI, 0, PI * 0.22);

    tube(g, new ToroidCoilCurve(cx, -0.115, cz, 0.165, 0.066, -2.3, -0.75, 4.5, 'x'), 36, 0.015, 7, M.cu);
    tube(g, new ToroidCoilCurve(cx, -0.115, cz, 0.165, 0.066, 0.75, 2.3, 4.5, 'x'), 36, 0.015, 7, M.cu);

    var zPair = [-0.60, -0.32];
    for (i = 0; i < 2; i++) {
      box(g, 0.26, 0.022, 0.056, M.cu, -1.16, -0.14, zPair[i]);
      box(g, 0.08, 0.036, 0.072, M.hvOrg, -1.24, -0.14, zPair[i]);
      box(g, 0.036, 0.052, 0.078, M.pps, cx, -0.26, zPair[i]);
      boltY(g, cx, -0.234, zPair[i], 0.012, 0.014, 1);
    }

    box(g, 0.056, 0.020, 0.50, M.cu, -1.10, -0.166, -0.34);
    box(g, 0.056, 0.020, 0.24, M.cu, -0.92, -0.166, -0.21);
    addCuLug(g, -1.10, -0.174, -0.102, 0.060, 0.018, 0.082, 0.016, true, M.cu);
    addCuLug(g, -0.92, -0.174, -0.102, 0.060, 0.018, 0.082, 0.016, true, M.cu);

    rrBoxXZ(g, -0.84, cz, 0.14, 0.28, 0.16, 0.018, M.xCap, -0.292, 0.004, 0.004);
    box(g, 0.12, 0.012, 0.016, M.cuTin, -0.94, -0.16, -0.56);
    box(g, 0.12, 0.012, 0.016, M.cuTin, -0.94, -0.16, -0.36);

    var yCapZ = [-0.74, -0.18];
    for (i = 0; i < 2; i++) {
      var yz = yCapZ[i];
      cyl(g, 0.056, 0.056, 0.036, 14, M.yCap, -0.86, -0.19, yz, 0, 0, HPI);
      box(g, 0.014, 0.085, 0.014, M.cuTin, -0.86, -0.255, yz - 0.022);
      box(g, 0.014, 0.075, 0.014, M.cuTin, -0.86, -0.195, yz + 0.022);
    }

    box(g, 0.044, 0.012, 0.62, M.cuTin, -0.86, -0.288, cz);
    box(g, 0.40, 0.012, 0.044, M.cuTin, -1.04, -0.288, -0.82);
    addCuLug(g, -1.24, -0.292, -0.82, 0.068, 0.014, 0.068, 0.018, false, M.cuTin);
    return g;
  }

  function buildHvDcConn() {
    var g = new THREE.Group();
    var cz = -0.46, cy = -0.14, i;

    extrudeX(g, rrShape(-cz, cy, 0.56, 0.34, 0.05), 0.044, M.hvOrg, -1.556, 0.004, 0.004);
    var gsk = rrShape(-cz, cy, 0.52, 0.30, 0.045);
    gsk.holes.push(rrHole(-cz, cy, 0.46, 0.24, 0.035));
    extrudeX(g, gsk, 0.014, M.sealGrn, -1.516);

    var fBolts = [[-0.69, -0.02], [-0.69, -0.26], [-0.23, -0.02], [-0.23, -0.26]];
    for (i = 0; i < 4; i++) boltX(g, -1.560, fBolts[i][1], fBolts[i][0], 0.018, 0.022, -1);

    var portZ = [-0.60, -0.32];
    var bootProf = [[0.062, 0], [0.064, 0.04], [0.050, 0.06], [0.060, 0.09], [0.048, 0.11], [0.056, 0.14], [0.045, 0.16], [0.044, 0.20]];
    for (i = 0; i < 2; i++) {
      var pz = portZ[i], dz = i === 0 ? -1 : 1;
      cyl(g, 0.088, 0.094, 0.16, 14, M.hvOrg, -1.62, cy, pz, 0, 0, HPI);
      cyl(g, 0.096, 0.096, 0.032, 6, M.aluMach, -1.57, cy, pz, 0, 0, HPI);
      torus(g, 0.088, 0.009, 6, 14, M.sealGrn, -1.69, cy, pz, 0, HPI, 0);
      lathe(g, bootProf, 12, M.rubber, -1.70, cy, pz, 0, 0, HPI);

      var cab = new BezierPathCurve(v3(-1.86, cy, pz), v3(-1.92, cy, pz), v3(-1.94, cy - 0.04, pz + dz * 0.03), v3(-1.94, cy - 0.12, pz + dz * 0.05));
      tube(g, cab, 10, 0.036, 10, M.hvOrg);
      cyl(g, 0.036, 0.036, 0.012, 10, M.hvOrg, -1.94, cy - 0.124, pz + dz * 0.05);
      cyl(g, 0.024, 0.024, 0.022, 8, M.cu, -1.94, cy - 0.132, pz + dz * 0.05);

      cyl(g, 0.064, 0.064, 0.12, 12, M.aluMach, -1.45, cy, pz, 0, 0, HPI);
      box(g, 0.20, 0.020, 0.052, M.cu, -1.36, cy, pz);
      cyl(g, 0.016, 0.016, 0.026, 8, M.brass, -1.29, cy, pz);
      box(g, 0.044, 0.022, 0.088, M.hvOrg, -1.64, -0.025, pz);
    }

    box(g, 0.12, 0.068, 0.11, M.pps, -1.61, cy + 0.072, cz);
    box(g, 0.044, 0.032, 0.082, M.wireRed, -1.66, cy + 0.086, cz);
    box(g, 0.14, 0.012, 0.012, M.gold, -1.44, cy + 0.068, cz - 0.018);
    box(g, 0.14, 0.012, 0.012, M.gold, -1.44, cy + 0.068, cz + 0.018);
    box(g, 0.068, 0.026, 0.34, M.pbt, -1.59, -0.265, cz);
    return g;
  }

  function buildHvAcConn() {
    var g = new THREE.Group();
    var cz = -0.44, cy = -0.18, i;

    extrudeX(g, rrShape(-cz, cy, 0.94, 0.34, 0.05), 0.046, M.hvOrg, 1.512, 0.004, 0.004);
    var gsk = rrShape(-cz, cy, 0.89, 0.29, 0.04);
    gsk.holes.push(rrHole(-cz, cy, 0.83, 0.23, 0.032));
    extrudeX(g, gsk, 0.014, M.sealGrn, 1.500);

    var fb = [[-0.86, -0.05], [-0.86, -0.31], [-0.02, -0.05], [-0.02, -0.31], [-0.44, -0.05], [-0.44, -0.31]];
    for (i = 0; i < 6; i++) boltX(g, 1.562, fb[i][1], fb[i][0], 0.018, 0.022, 1);

    var pZ = [-0.76, -0.44, -0.12];
    var glandProf = [[0.068, 0], [0.068, 0.04], [0.054, 0.06], [0.064, 0.09], [0.050, 0.12], [0.058, 0.15], [0.046, 0.18], [0.045, 0.21]];
    for (i = 0; i < 3; i++) {
      var pz = pZ[i];
      cyl(g, 0.092, 0.098, 0.14, 14, M.hvOrg, 1.62, cy, pz, 0, 0, -HPI);
      cyl(g, 0.104, 0.104, 0.042, 6, M.aluMach, 1.60, cy, pz, 0, 0, -HPI);
      torus(g, 0.090, 0.009, 6, 14, M.sealGrn, 1.68, cy, pz, 0, HPI, 0);
      lathe(g, glandProf, 12, M.rubber, 1.69, cy, pz, 0, 0, -HPI);

      addCableCutEnd(g, 1.93, cy, pz, 1, 0.042, 0.024, M.hvOrg);
      cyl(g, 0.042, 0.042, 0.05, 10, M.hvOrg, 1.90, cy, pz, 0, 0, -HPI);

      cyl(g, 0.068, 0.068, 0.10, 12, M.aluMach, 1.46, cy, pz, 0, 0, -HPI);
      addCuLug(g, 1.37, cy - 0.028, pz, 0.12, 0.018, 0.068, 0.018, true, M.cu);
      box(g, 0.08, 0.032, 0.052, M.cu, 1.44, cy - 0.012, pz);
      box(g, 0.042, 0.024, 0.068, M.hvOrg, 1.63, -0.070, pz);
    }

    box(g, 0.08, 0.024, 0.84, M.pps, 1.45, cy + 0.072, cz);
    box(g, 0.068, 0.026, 0.72, M.pbt, 1.59, -0.305, cz);
    return g;
  }

  function buildLvConn() {
    var g = new THREE.Group();
    var cz = 0.46, cy = 0.31, i, r;

    extrudeX(g, rrShape(-cz, cy, 0.50, 0.28, 0.04), 0.042, M.pps, -1.554, 0.004, 0.004);
    var gsk = rrShape(-cz, cy, 0.45, 0.23, 0.03);
    gsk.holes.push(rrHole(-cz, cy, 0.39, 0.17, 0.024));
    extrudeX(g, gsk, 0.014, M.sealGrn, -1.514);

    boltX(g, -1.558, cy, 0.245, 0.016, 0.020, -1);
    boltX(g, -1.558, cy, 0.675, 0.016, 0.020, -1);

    var shroud = rrShape(-cz, cy, 0.38, 0.18, 0.025);
    shroud.holes.push(rrHole(-cz, cy, 0.32, 0.12, 0.018));
    extrudeX(g, shroud, 0.17, M.pps, -1.72, 0.003, 0.003);

    box(g, 0.15, 0.042, 0.11, M.hvOrg, -1.64, cy + 0.098, cz);
    box(g, 0.06, 0.024, 0.14, M.pbt, -1.69, cy - 0.092, cz);
    box(g, 0.16, 0.11, 0.30, M.pbt, -1.55, cy, cz);
    box(g, 0.036, 0.024, 0.32, M.wireRed, -1.58, 0.398, cz);
    box(g, 0.036, 0.024, 0.32, M.pbt, -1.58, 0.222, cz);

    for (i = 0; i < 12; i++) {
      var pz = 0.28 + i * 0.032;
      for (r = 0; r < 2; r++) {
        var py = cy - 0.026 + r * 0.052;
        box(g, 0.30, 0.009, 0.009, M.gold, -1.52 + r * 0.02, py, pz);
        var dropH = py - 0.285;
        if (dropH > 0.008) box(g, 0.009, dropH, 0.009, M.gold, -1.24 - r * 0.04, 0.285 + dropH * 0.5, pz);
      }
    }

    var bootP = [[0.054, 0], [0.054, 0.03], [0.044, 0.05], [0.050, 0.08], [0.040, 0.10], [0.042, 0.13]];
    lathe(g, bootP, 10, M.rubber, -1.72, cy, cz, 0, 0, HPI);

    var wMats = [M.wireRed, M.wireBlu, M.wireYel, M.wireGrn, M.wireWht];
    for (i = 0; i < 5; i++) {
      var offZ = (i - 2) * 0.024, offY = (i % 2 === 0 ? 0.014 : -0.014);
      var wC = new BezierPathCurve(
        v3(-1.82, cy + offY, cz + offZ),
        v3(-1.88, cy + offY, cz + offZ * 1.1),
        v3(-1.91, cy - 0.03 + offY, cz + offZ * 1.4),
        v3(-1.91, cy - 0.09, cz + offZ * 1.6)
      );
      tube(g, wC, 8, 0.009, 6, wMats[i]);
    }
    return g;
  }

  parts.push({ id: 'cooler', obj: buildCooler(), ex: [0, -1.38, 0] });
  parts.push({ id: 'case', obj: buildLowerCase(), ex: [0, -0.48, 0] });
  parts.push({ id: 'pmod', obj: buildPowerModule(-0.44), ex: [-0.18, 0.56, -0.18] });
  parts.push({ id: 'pmod', obj: buildPowerModule(0.0), ex: [0, 0.56, -0.18] });
  parts.push({ id: 'pmod', obj: buildPowerModule(0.44), ex: [0.18, 0.56, -0.18] });
  parts.push({ id: 'dclink', obj: buildDcLink(), ex: [-0.08, 0.54, 0.86] });
  parts.push({ id: 'emi', obj: buildEmiFilter(), ex: [-0.94, 0.54, -0.42] });
  parts.push({ id: 'cursense', obj: buildCurSense(), ex: [0.96, 0.72, -0.18] });
  parts.push({ id: 'busbar', obj: buildDcBusbar(), ex: [0, 1.04, 0.22] });
  parts.push({ id: 'busbar', obj: buildAcBusbar(), ex: [0.36, 0.96, -0.46] });
  parts.push({ id: 'gate', obj: buildGateBoard(), ex: [0, 1.42, -0.18] });
  parts.push({ id: 'ctrl', obj: buildCtrlBoard(), ex: [0, 1.88, 0.16] });
  parts.push({ id: 'case', obj: buildTopLid(), ex: [0, 2.38, 0] });
  parts.push({ id: 'hvconn', obj: buildHvDcConn(), ex: [-1.22, -0.48, -0.18] });
  parts.push({ id: 'hvconn', obj: buildHvAcConn(), ex: [1.22, -0.48, -0.14] });
  parts.push({ id: 'lvconn', obj: buildLvConn(), ex: [-1.22, -0.48, 0.26] });

  return parts;
};
