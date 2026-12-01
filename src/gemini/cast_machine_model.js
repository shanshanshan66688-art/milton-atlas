window.GEMINI_MODELS = window.GEMINI_MODELS || {};

window.GEMINI_MODELS.cast_machine = function (THREE) {
  var parts = [];
  var Y_FLOOR = -0.60;
  var Y_RAIL = -0.35;
  var Y_MC = 0.18;
  var Y_SHOT = 0.02;
  var TB_OFF = 0.39;
  var TB_R = 0.051;
  var UP = new THREE.Vector3(0, 1, 0);
  var TB_COORDS = [
    [-TB_OFF, -TB_OFF],
    [-TB_OFF, TB_OFF],
    [TB_OFF, -TB_OFF],
    [TB_OFF, TB_OFF]
  ];

  function mat(col, met, rou, emi, emiI) {
    var o = { color: col, metalness: met, roughness: rou };
    if (emi !== undefined) {
      o.emissive = emi;
      o.emissiveIntensity = emiI || 0.8;
    }
    return new THREE.MeshStandardMaterial(o);
  }

  var M = {
    cast: mat(0x5c6b78, 0.55, 0.48),
    base: mat(0x343b42, 0.46, 0.56),
    steel: mat(0xaab4be, 0.82, 0.28),
    chrome: mat(0xdce3ea, 0.92, 0.14),
    dark: mat(0x454d55, 0.72, 0.36),
    hyd: mat(0x426878, 0.45, 0.40),
    accu: mat(0x2f546e, 0.42, 0.34),
    n2: mat(0x3b685a, 0.38, 0.38),
    copper: mat(0xc48f47, 0.84, 0.26),
    core: mat(0x6e7680, 0.86, 0.24),
    kiln: mat(0x4a4745, 0.34, 0.72),
    ceram: mat(0xcbc3b4, 0.06, 0.84),
    molten: mat(0xff8c24, 0.25, 0.22, 0xff5500, 0.88),
    robA: mat(0xc48b35, 0.36, 0.38),
    robB: mat(0xc6cdd4, 0.38, 0.34),
    joint: mat(0x2d3238, 0.52, 0.46),
    hose: mat(0x22252a, 0.08, 0.82),
    pipe: mat(0xbcc4cc, 0.88, 0.22),
    safe: mat(0xd96b27, 0.22, 0.45),
    panel: mat(0x9ea7ae, 0.26, 0.48),
    coolB: mat(0x3b729c, 0.42, 0.40),
    coolR: mat(0xa8463e, 0.42, 0.40),
    dial: mat(0xe6e9ec, 0.10, 0.45)
  };

  class HelixCurve extends THREE.Curve {
    constructor(r, len, turns) {
      super();
      this.r = r;
      this.len = len;
      this.turns = turns;
    }
    getPoint(t, optionalTarget) {
      var target = optionalTarget || new THREE.Vector3();
      var a = t * Math.PI * 2 * this.turns;
      return target.set(Math.cos(a) * this.r, t * this.len, Math.sin(a) * this.r);
    }
  }

  function add(p, geo, m, x, y, z, rx, ry, rz) {
    var mesh = new THREE.Mesh(geo, m);
    if (x || y || z) mesh.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) mesh.rotation.set(rx || 0, ry || 0, rz || 0);
    p.add(mesh);
    return mesh;
  }

  function box(w, h, d) {
    return new THREE.BoxGeometry(w, h, d);
  }

  function cyl(rt, rb, h, seg, ax) {
    var g = new THREE.CylinderGeometry(rt, rb, h, seg || 12);
    if (ax === 'x') g.rotateZ(Math.PI / 2);
    else if (ax === 'z') g.rotateX(Math.PI / 2);
    return g;
  }

  function cBox(w, h, d, bv) {
    var b = Math.min(bv || 0.008, w * 0.28, h * 0.28, d * 0.28);
    var hw = w * 0.5 - b;
    var hh = h * 0.5 - b;
    var c = Math.min(b * 1.1, hw * 0.45, hh * 0.45);
    var s = new THREE.Shape();
    s.moveTo(-hw + c, -hh);
    s.lineTo(hw - c, -hh);
    s.lineTo(hw, -hh + c);
    s.lineTo(hw, hh - c);
    s.lineTo(hw - c, hh);
    s.lineTo(-hw + c, hh);
    s.lineTo(-hw, hh - c);
    s.lineTo(-hw, -hh + c);
    s.closePath();
    var dep = Math.max(0.002, d - 2 * b);
    var g = new THREE.ExtrudeGeometry(s, {
      depth: dep,
      bevelEnabled: true,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 1,
      curveSegments: 1
    });
    g.translate(0, 0, -dep * 0.5);
    return g;
  }

  function pPlate(w, h, t, bv, cut, holes) {
    var b = bv || 0.01;
    var hw = w * 0.5 - b;
    var hh = h * 0.5 - b;
    var c = cut || 0.04;
    var s = new THREE.Shape();
    s.moveTo(-hw + c, -hh);
    s.lineTo(hw - c, -hh);
    s.lineTo(hw, -hh + c);
    s.lineTo(hw, hh - c);
    s.lineTo(hw - c, hh);
    s.lineTo(-hw + c, hh);
    s.lineTo(-hw, hh - c);
    s.lineTo(-hw, -hh + c);
    s.closePath();
    if (holes) {
      for (var i = 0; i < holes.length; i++) {
        var hl = holes[i];
        var path = new THREE.Path();
        path.absarc(-hl[1], hl[0], hl[2] + b, 0, Math.PI * 2, true);
        s.holes.push(path);
      }
    }
    var dep = Math.max(0.004, t - 2 * b);
    var g = new THREE.ExtrudeGeometry(s, {
      depth: dep,
      bevelEnabled: true,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 1,
      curveSegments: 10
    });
    g.translate(0, 0, -dep * 0.5);
    g.rotateY(Math.PI / 2);
    return g;
  }

  function notchedBlock(w, h, t, bv, nc, holes) {
    var b = bv || 0.008;
    var hw = w * 0.5 - b;
    var hh = h * 0.5 - b;
    var n = nc;
    var s = new THREE.Shape();
    s.moveTo(-hw + n, -hh);
    s.lineTo(hw - n, -hh);
    s.lineTo(hw - n, -hh + n);
    s.lineTo(hw, -hh + n);
    s.lineTo(hw, hh - n);
    s.lineTo(hw - n, hh - n);
    s.lineTo(hw - n, hh);
    s.lineTo(-hw + n, hh);
    s.lineTo(-hw + n, hh - n);
    s.lineTo(-hw, hh - n);
    s.lineTo(-hw, -hh + n);
    s.lineTo(-hw + n, -hh + n);
    s.closePath();
    if (holes) {
      for (var i = 0; i < holes.length; i++) {
        var hl = holes[i];
        var path = new THREE.Path();
        path.absarc(-hl[1], hl[0], hl[2] + b, 0, Math.PI * 2, true);
        s.holes.push(path);
      }
    }
    var dep = Math.max(0.004, t - 2 * b);
    var g = new THREE.ExtrudeGeometry(s, {
      depth: dep,
      bevelEnabled: true,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 1,
      curveSegments: 8
    });
    g.translate(0, 0, -dep * 0.5);
    g.rotateY(Math.PI / 2);
    return g;
  }

  function gear(rOut, rIn, teeth, thick, bore, ax) {
    var b = Math.min(0.003, thick * 0.15);
    var s = new THREE.Shape();
    var step = (Math.PI * 2) / teeth;
    for (var i = 0; i < teeth; i++) {
      var a0 = i * step;
      var a1 = a0 + step * 0.18;
      var a2 = a0 + step * 0.34;
      var a3 = a0 + step * 0.66;
      var a4 = a0 + step * 0.82;
      var ri = rIn - b;
      var ro = rOut - b;
      if (i === 0) s.moveTo(Math.cos(a0) * ri, Math.sin(a0) * ri);
      else s.lineTo(Math.cos(a0) * ri, Math.sin(a0) * ri);
      s.lineTo(Math.cos(a1) * ri, Math.sin(a1) * ri);
      s.lineTo(Math.cos(a2) * ro, Math.sin(a2) * ro);
      s.lineTo(Math.cos(a3) * ro, Math.sin(a3) * ro);
      s.lineTo(Math.cos(a4) * ri, Math.sin(a4) * ri);
    }
    s.closePath();
    if (bore && bore > 0.004) {
      var hp = new THREE.Path();
      hp.absarc(0, 0, bore + b, 0, Math.PI * 2, true);
      s.holes.push(hp);
    }
    var dep = Math.max(0.002, thick - 2 * b);
    var g = new THREE.ExtrudeGeometry(s, {
      depth: dep,
      bevelEnabled: true,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 1,
      curveSegments: 8
    });
    g.translate(0, 0, -dep * 0.5);
    if (ax === 'x') g.rotateY(Math.PI / 2);
    else if (ax === 'y') g.rotateX(Math.PI / 2);
    return g;
  }

  function lathe(pts, seg, ax) {
    var v = [];
    for (var i = 0; i < pts.length; i++) v.push(new THREE.Vector2(pts[i][0], pts[i][1]));
    var g = new THREE.LatheGeometry(v, seg || 14);
    if (ax === 'x') g.rotateZ(-Math.PI / 2);
    else if (ax === 'z') g.rotateX(Math.PI / 2);
    return g;
  }

  function boltRing(p, cx, cy, cz, rad, n, br, bh, ax, m) {
    var bg = cyl(br, br, bh, 6, ax);
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2;
      var c = Math.cos(a) * rad;
      var s = Math.sin(a) * rad;
      if (ax === 'x') add(p, bg, m || M.dark, cx, cy + s, cz + c);
      else if (ax === 'y') add(p, bg, m || M.dark, cx + c, cy, cz + s);
      else add(p, bg, m || M.dark, cx + c, cy + s, cz);
    }
  }

  function orientY(obj, p1, p2) {
    var d = p2.clone().sub(p1);
    var l = d.length();
    if (l < 1e-5) return 0;
    obj.position.copy(p1).add(p2).multiplyScalar(0.5);
    var u = d.divideScalar(l);
    if (u.y < -0.9999) obj.quaternion.set(1, 0, 0, 0);
    else obj.quaternion.setFromUnitVectors(UP, u);
    return l;
  }

  function pipe(p, pts, r, m, tSeg, rSeg, flgM) {
    var v = [];
    for (var i = 0; i < pts.length; i++) v.push(new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]));
    var curve = new THREE.CatmullRomCurve3(v);
    add(p, new THREE.TubeGeometry(curve, tSeg || 16, r, rSeg || 8, false), m);
    if (flgM) {
      var fg = cyl(r * 1.65, r * 1.65, r * 0.7, 10, 'y');
      var ends = [0, 1];
      for (var k = 0; k < 2; k++) {
        var pt = curve.getPoint(ends[k]);
        var tan = curve.getTangent(ends[k]);
        var fm = new THREE.Mesh(fg, flgM);
        fm.position.copy(pt);
        if (tan.y < -0.9999) fm.quaternion.set(1, 0, 0, 0);
        else fm.quaternion.setFromUnitVectors(UP, tan);
        p.add(fm);
      }
    }
    return curve;
  }

  function hydCyl(p, p1, p2, bR, rR, ratio, mBar, mRod, mCap) {
    var grp = new THREE.Group();
    var len = orientY(grp, p1, p2);
    if (len < 0.02) return grp;
    var capH = Math.min(bR * 0.55, len * 0.14);
    var bLen = Math.max(0.02, (len - 2 * capH) * (ratio || 0.58));
    var bY = -len * 0.5 + capH + bLen * 0.5;
    add(grp, cyl(bR, bR, bLen, 12, 'y'), mBar || M.hyd, 0, bY, 0);
    var capW = bR * 2.15;
    var cg = cBox(capW, capH, capW, capH * 0.18);
    add(grp, cg, mCap || M.dark, 0, -len * 0.5 + capH * 0.5, 0);
    add(grp, cg, mCap || M.dark, 0, -len * 0.5 + capH + bLen + capH * 0.4, 0);
    var rodL = len - (bLen + capH * 1.6);
    if (rodL > 0.01) {
      add(grp, cyl(rR * 1.45, rR * 1.45, capH * 0.7, 10, 'y'), M.copper, 0, -len * 0.5 + capH + bLen + capH * 0.9, 0);
      add(grp, cyl(rR, rR, rodL, 10, 'y'), mRod || M.chrome, 0, len * 0.5 - rodL * 0.5, 0);
      add(grp, cyl(rR * 1.5, rR * 1.5, rR * 1.6, 10, 'z'), mCap || M.dark, 0, len * 0.5 - rR * 0.6, 0);
    }
    var trG = cyl(bR * 0.12, bR * 0.12, bLen + capH * 1.5, 6, 'y');
    var to = capW * 0.39;
    var tcs = [[-to, -to], [to, -to], [-to, to], [to, to]];
    for (var i = 0; i < 4; i++) add(grp, trG, M.steel, tcs[i][0], bY + capH * 0.15, tcs[i][1]);
    add(grp, cyl(bR * 0.25, bR * 0.25, bR * 0.6, 8, 'x'), M.copper, bR * 1.05, -len * 0.5 + capH + bR * 0.35, 0);
    add(grp, cyl(bR * 0.25, bR * 0.25, bR * 0.6, 8, 'x'), M.copper, bR * 1.05, -len * 0.5 + capH + bLen - bR * 0.35, 0);
    p.add(grp);
    return grp;
  }

  function gauge(p, x, y, z, ax, sc) {
    var s = sc || 1;
    var g = new THREE.Group();
    g.position.set(x, y, z);
    if (ax === 'x') g.rotation.y = Math.PI / 2;
    else if (ax === '-x') g.rotation.y = -Math.PI / 2;
    else if (ax === '-z') g.rotation.y = Math.PI;
    else if (ax === 'y') g.rotation.x = -Math.PI / 2;
    add(g, cyl(0.006 * s, 0.006 * s, 0.022 * s, 8, 'y'), M.copper, 0, -0.018 * s, 0);
    add(g, cyl(0.024 * s, 0.024 * s, 0.014 * s, 12, 'z'), M.dark, 0, 0, 0);
    add(g, cyl(0.020 * s, 0.020 * s, 0.004 * s, 12, 'z'), M.dial, 0, 0, 0.006 * s);
    add(g, box(0.003 * s, 0.016 * s, 0.003 * s), M.safe, 0.003 * s, 0.003 * s, 0.009 * s, 0, 0, -0.5);
    p.add(g);
    return g;
  }

  function tLink(p, x1, y1, x2, y2, z, r1, r2, thick, m, holeR) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var L = Math.hypot(dx, dy);
    var b = Math.min(0.004, thick * 0.2, r1 * 0.2, r2 * 0.2);
    var a1 = r1 - b;
    var a2 = r2 - b;
    var ratio = Math.max(-0.85, Math.min(0.85, (a1 - a2) / Math.max(L, 0.001)));
    var al = Math.asin(ratio);
    var s = new THREE.Shape();
    s.absarc(0, 0, a1, Math.PI * 0.5 - al, Math.PI * 1.5 + al, false);
    s.absarc(L, 0, a2, -Math.PI * 0.5 + al, Math.PI * 0.5 - al, false);
    s.closePath();
    if (holeR && holeR > 0.004) {
      var h1 = new THREE.Path();
      h1.absarc(0, 0, holeR + b, 0, Math.PI * 2, true);
      var h2 = new THREE.Path();
      h2.absarc(L, 0, holeR + b, 0, Math.PI * 2, true);
      s.holes.push(h1, h2);
    }
    var dep = Math.max(0.002, thick - 2 * b);
    var g = new THREE.ExtrudeGeometry(s, {
      depth: dep,
      bevelEnabled: true,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 1,
      curveSegments: 8
    });
    g.translate(0, 0, -dep * 0.5);
    var mesh = add(p, g, m, x1, y1, z, 0, 0, Math.atan2(dy, dx));
    return mesh;
  }

  function motor(p, x, y, z, r, len, ax, mBody, mCap) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    if (ax === 'x') g.rotation.z = -Math.PI / 2;
    else if (ax === 'z') g.rotation.x = Math.PI / 2;
    add(g, cyl(r, r, len * 0.72, 12, 'y'), mBody || M.hyd, 0, 0, 0);
    add(g, cyl(r * 0.94, r * 0.84, len * 0.16, 12, 'y'), mCap || M.dark, 0, -len * 0.44, 0);
    add(g, cyl(r * 1.06, r * 1.06, len * 0.12, 12, 'y'), mCap || M.dark, 0, len * 0.42, 0);
    var fg = box(r * 0.14, len * 0.64, r * 2.16);
    for (var i = 0; i < 4; i++) add(g, fg, mBody || M.hyd, 0, 0, 0, 0, (i * Math.PI) / 4, 0);
    add(g, cBox(r * 0.75, len * 0.28, r * 0.68, 0.004), mCap || M.dark, r * 0.85, len * 0.08, 0);
    p.add(g);
    return g;
  }

  function addLiftingLugs(p, x, yTop, zSpan, m) {
    var lg = cBox(0.05, 0.07, 0.06, 0.006);
    var pg = cyl(0.012, 0.012, 0.062, 8, 'x');
    for (var s = -1; s <= 1; s += 2) {
      add(p, lg, m || M.dark, x, yTop + 0.032, s * zSpan);
      add(p, pg, M.steel, x, yTop + 0.042, s * zSpan);
    }
  }

  function buildRobot(o) {
    var root = new THREE.Group();
    root.position.set(o.x, Y_FLOOR, o.z);
    var sc = o.sc || 1;
    var pH = o.plinthH || 0.28;
    add(root, cBox(0.42 * sc, 0.036, 0.42 * sc, 0.006), M.base, 0, 0.018, 0);
    boltRing(root, 0, 0.042, 0, 0.17 * sc, 8, 0.011, 0.016, 'y', M.steel);
    add(root, cyl(0.16 * sc, 0.19 * sc, pH - 0.036, 12, 'y'), M.base, 0, 0.036 + (pH - 0.036) * 0.5, 0);
    for (var g = 0; g < 4; g++) {
      var ga = (g * Math.PI) / 2 + Math.PI / 4;
      add(root, box(0.02, pH * 0.65, 0.07 * sc), M.dark, Math.cos(ga) * 0.16 * sc, 0.036 + pH * 0.32, Math.sin(ga) * 0.16 * sc, 0, -ga + Math.PI / 2, 0);
    }
    add(root, gear(0.17 * sc, 0.152 * sc, 20, 0.03, 0.08 * sc, 'y'), M.dark, 0, pH + 0.015, 0);

    var tur = new THREE.Group();
    tur.position.set(0, pH + 0.03, 0);
    tur.rotation.y = o.yaw;
    root.add(tur);

    add(tur, cyl(0.155 * sc, 0.165 * sc, 0.13 * sc, 14, 'y'), o.mat, 0, 0.065 * sc, 0);
    add(tur, cBox(0.24 * sc, 0.16 * sc, 0.22 * sc, 0.012), o.mat, -0.02 * sc, 0.16 * sc, 0);
    motor(tur, -0.17 * sc, 0.14 * sc, 0, 0.045 * sc, 0.12 * sc, 'x', M.joint, M.dark);

    var j2x = 0.06 * sc;
    var j2y = 0.22 * sc;
    add(tur, cyl(0.075 * sc, 0.075 * sc, 0.25 * sc, 12, 'z'), M.joint, j2x, j2y, 0);
    boltRing(tur, j2x, j2y, 0.128 * sc, 0.055 * sc, 6, 0.008 * sc, 0.01, 'z', M.steel);
    boltRing(tur, j2x, j2y, -0.128 * sc, 0.055 * sc, 6, 0.008 * sc, 0.01, 'z', M.steel);
    motor(tur, j2x, j2y, -0.17 * sc, 0.046 * sc, 0.11 * sc, 'z', M.joint, M.dark);

    var L1 = o.L1;
    var a1 = o.a1;
    var j3x = j2x + L1 * Math.cos(a1);
    var j3y = j2y + L1 * Math.sin(a1);
    tLink(tur, j2x, j2y, j3x, j3y, 0.082 * sc, 0.068 * sc, 0.054 * sc, 0.056 * sc, o.mat, 0.018 * sc);
    tLink(tur, j2x, j2y, j3x, j3y, -0.082 * sc, 0.068 * sc, 0.054 * sc, 0.056 * sc, o.mat, 0.018 * sc);
    add(tur, cBox(0.06 * sc, 0.06 * sc, 0.13 * sc, 0.008), M.joint, (j2x + j3x) * 0.5, (j2y + j3y) * 0.5, 0, 0, 0, a1);
    hydCyl(
      tur,
      new THREE.Vector3(-0.14 * sc, 0.19 * sc, 0.11 * sc),
      new THREE.Vector3(j2x + L1 * 0.42 * Math.cos(a1), j2y + L1 * 0.42 * Math.sin(a1), 0.11 * sc),
      0.032 * sc, 0.015 * sc, 0.6, M.joint, M.chrome, M.dark
    );

    add(tur, cyl(0.068 * sc, 0.068 * sc, 0.21 * sc, 12, 'z'), M.joint, j3x, j3y, 0);
    add(tur, cBox(0.22 * sc, 0.13 * sc, 0.14 * sc, 0.012), o.mat, j3x - 0.09 * sc, j3y + 0.03 * sc, 0);
    motor(tur, j3x - 0.21 * sc, j3y + 0.03 * sc, 0.035 * sc, 0.038 * sc, 0.11 * sc, 'x', M.joint, M.dark);
    motor(tur, j3x - 0.21 * sc, j3y + 0.03 * sc, -0.035 * sc, 0.038 * sc, 0.11 * sc, 'x', M.joint, M.dark);

    var L2 = o.L2;
    var a2 = o.a2;
    var j5x = j3x + L2 * Math.cos(a2);
    var j5y = j3y + L2 * Math.sin(a2);
    var armMidX = (j3x + j5x) * 0.5;
    var armMidY = (j3y + j5y) * 0.5;
    add(tur, cyl(0.044 * sc, 0.058 * sc, L2 * 0.92, 12, 'x'), o.mat, armMidX, armMidY, 0, 0, 0, a2);
    add(tur, cyl(0.060 * sc, 0.060 * sc, 0.045 * sc, 12, 'x'), M.joint, j3x + 0.11 * sc * Math.cos(a2), j3y + 0.11 * sc * Math.sin(a2), 0, 0, 0, a2);

    pipe(tur, [
      [-0.14 * sc, 0.06 * sc, -0.14 * sc],
      [-0.22 * sc, 0.36 * sc, -0.14 * sc],
      [j3x - 0.14 * sc, j3y + 0.14 * sc, -0.09 * sc],
      [armMidX, armMidY + 0.12 * sc, -0.05 * sc],
      [j5x - 0.05 * sc, j5y + 0.06 * sc, -0.03 * sc]
    ], 0.022 * sc, M.hose, 18, 8, M.dark);

    var wrist = new THREE.Group();
    wrist.position.set(j5x, j5y, 0);
    wrist.rotation.z = o.a3 || 0;
    tur.add(wrist);
    add(wrist, cyl(0.046 * sc, 0.046 * sc, 0.11 * sc, 10, 'z'), M.joint, 0, 0, 0);
    add(wrist, cyl(0.038 * sc, 0.044 * sc, 0.075 * sc, 12, 'x'), M.steel, 0.045 * sc, 0, 0);
    boltRing(wrist, 0.084 * sc, 0, 0, 0.028 * sc, 6, 0.005 * sc, 0.008, 'x', M.dark);

    return { root: root, tur: tur, wrist: wrist };
  }

  // ==================== 1. BASE (机座) ====================
  var gBase = new THREE.Group();
  add(gBase, cBox(2.46, 0.21, 1.10, 0.012), M.base, -0.49, -0.475, 0);
  add(gBase, cBox(1.16, 0.21, 0.86, 0.012), M.base, 1.28, -0.475, 0);
  add(gBase, cBox(0.18, 0.22, 1.02, 0.010), M.dark, 0.72, -0.47, 0);
  for (var s = -1; s <= 1; s += 2) {
    add(gBase, cBox(2.42, 0.026, 0.12, 0.004), M.steel, -0.49, Y_RAIL - 0.013, s * 0.43);
    add(gBase, cBox(2.40, 0.012, 0.045, 0.003), M.chrome, -0.49, Y_RAIL - 0.006, s * 0.43);
    add(gBase, cBox(1.12, 0.026, 0.10, 0.004), M.steel, 1.28, Y_RAIL - 0.013, s * 0.34);
    for (var ri = 0; ri < 11; ri++) {
      var rx = -1.62 + ri * 0.22;
      add(gBase, box(0.024, 0.17, 0.055), M.dark, rx, -0.48, s * 0.555);
    }
    for (var rj = 0; rj < 5; rj++) {
      add(gBase, box(0.024, 0.17, 0.05), M.dark, 0.88 + rj * 0.22, -0.48, s * 0.435);
    }
    var footXs = [-1.62, -1.05, -0.45, 0.15, 0.68, 1.25, 1.76];
    for (var fi = 0; fi < footXs.length; fi++) {
      var fz = footXs[fi] > 0.75 ? s * 0.42 : s * 0.54;
      add(gBase, cBox(0.13, 0.028, 0.11, 0.004), M.dark, footXs[fi], Y_FLOOR + 0.014, fz);
      add(gBase, cyl(0.014, 0.014, 0.036, 6, 'y'), M.steel, footXs[fi], Y_FLOOR + 0.038, fz);
    }
  }
  add(gBase, cBox(0.76, 0.04, 0.66, 0.006), M.dark, 0.08, -0.37, 0);
  for (var gi = 0; gi < 9; gi++) {
    add(gBase, box(0.68, 0.014, 0.028), M.steel, 0.08, -0.352, -0.26 + gi * 0.065);
  }
  add(gBase, cBox(0.56, 0.14, 0.05, 0.005), M.panel, -1.18, -0.47, 0.565);
  add(gBase, cBox(0.46, 0.14, 0.05, 0.005), M.panel, -0.44, -0.47, 0.565);
  add(gBase, cBox(0.46, 0.14, 0.05, 0.005), M.panel, 1.26, -0.47, 0.445);
  add(gBase, cBox(0.42, 0.15, 0.08, 0.006), M.hyd, -1.35, -0.465, -0.575);
  for (var cf = 0; cf < 8; cf++) {
    add(gBase, box(0.012, 0.13, 0.085), M.dark, -1.52 + cf * 0.048, -0.465, -0.585);
  }
  add(gBase, box(1.36, 0.04, 0.055), M.dark, -0.68, -0.41, -0.585);
  for (var dc = 0; dc < 14; dc++) {
    add(gBase, box(0.055, 0.038, 0.042), M.hose, -1.32 + dc * 0.088, -0.375, -0.585);
  }
  parts.push({ id: 'base', obj: gBase, ex: [0, -0.68, 0] });

  // ==================== SHARED PLATEN HELPER ====================
  function buildPlatenBody(g, xC, thick, centerHole, faceDir) {
    var holes = [];
    for (var i = 0; i < 4; i++) holes.push([TB_COORDS[i][0], TB_COORDS[i][1], TB_R + 0.005]);
    if (centerHole) holes.push(centerHole);
    add(g, pPlate(1.06, 1.06, thick, 0.012, 0.055, holes), M.cast, xC, Y_MC, 0);
    for (var s = -1; s <= 1; s += 2) {
      add(g, cBox(thick + 0.04, 0.06, 0.16, 0.006), M.dark, xC, Y_RAIL + 0.03, s * 0.43);
      add(g, box(thick + 0.05, 0.016, 0.13), M.copper, xC, Y_RAIL + 0.008, s * 0.43);
    }
    addLiftingLugs(g, xC, Y_MC + 0.53, 0.24, M.dark);
    if (faceDir) {
      var fx = xC + faceDir * (thick * 0.5 + 0.006);
      for (var t = -3; t <= 3; t++) {
        if (Math.abs(t) === 0 && centerHole && Math.abs(centerHole[0]) < 0.08) continue;
        add(g, box(0.012, 0.018, 0.62), M.steel, fx, Y_MC + t * 0.095, 0);
      }
    }
  }

  // ==================== 2. FIXED PLATEN (定模板) ====================
  var gFixed = new THREE.Group();
  var X_FIX = 0.56;
  buildPlatenBody(gFixed, X_FIX, 0.24, [Y_SHOT - Y_MC, 0, 0.088], -1);
  for (var i = 0; i < 4; i++) {
    var ty = Y_MC + TB_COORDS[i][0];
    var tz = TB_COORDS[i][1];
    add(gFixed, cyl(0.082, 0.088, 0.036, 14, 'x'), M.dark, X_FIX + 0.125, ty, tz);
    boltRing(gFixed, X_FIX + 0.145, ty, tz, 0.072, 6, 0.009, 0.014, 'x', M.steel);
  }
  add(gFixed, cyl(0.118, 0.128, 0.042, 14, 'x'), M.dark, X_FIX + 0.125, Y_SHOT, 0);
  boltRing(gFixed, X_FIX + 0.148, Y_SHOT, 0, 0.104, 8, 0.010, 0.016, 'x', M.steel);
  var fRibAngs = [0.4, 1.15, 1.95, 2.75, 3.55, 4.35, 5.15, 5.95];
  for (var fr = 0; fr < fRibAngs.length; fr++) {
    var fa = fRibAngs[fr];
    add(gFixed, cBox(0.06, 0.032, 0.26, 0.004), M.cast, X_FIX + 0.135, Y_SHOT + Math.sin(fa) * 0.23, Math.cos(fa) * 0.23, fa, 0, 0);
  }
  for (var s = -1; s <= 1; s += 2) {
    add(gFixed, cBox(0.07, 0.84, 0.048, 0.006), M.cast, X_FIX + 0.14, Y_MC, s * 0.49);
    add(gFixed, cBox(0.07, 0.048, 0.94, 0.006), M.cast, X_FIX + 0.14, Y_MC + s * 0.49, 0);
  }
  parts.push({ id: 'fixed', obj: gFixed, ex: [0.32, 0, 0] });

  // ==================== 3. MOVING PLATEN (动模板) ====================
  var gMoving = new THREE.Group();
  var X_MOV = -0.40;
  buildPlatenBody(gMoving, X_MOV, 0.24, [0, 0, 0.056], 1);
  for (var i = 0; i < 4; i++) {
    var ty = Y_MC + TB_COORDS[i][0];
    var tz = TB_COORDS[i][1];
    add(gMoving, cyl(0.078, 0.078, 0.075, 14, 'x'), M.copper, X_MOV - 0.14, ty, tz);
    add(gMoving, cyl(0.074, 0.074, 0.025, 14, 'x'), M.copper, X_MOV + 0.125, ty, tz);
    boltRing(gMoving, X_MOV - 0.178, ty, tz, 0.068, 6, 0.008, 0.012, 'x', M.steel);
  }
  for (var sy = -1; sy <= 1; sy += 2) {
    for (var sz = -1; sz <= 1; sz += 2) {
      var ey = Y_MC + sy * 0.28;
      var ez = sz * 0.20;
      for (var ck = -1; ck <= 1; ck += 2) {
        add(gMoving, cBox(0.11, 0.10, 0.018, 0.004), M.cast, X_MOV - 0.165, ey, ez + ck * 0.026);
      }
    }
    add(gMoving, cBox(0.075, 0.045, 0.86, 0.006), M.cast, X_MOV - 0.145, Y_MC + sy * 0.47, 0);
    add(gMoving, cBox(0.075, 0.86, 0.045, 0.006), M.cast, X_MOV - 0.145, Y_MC, sy * 0.47);
  }
  add(gMoving, cyl(0.072, 0.078, 0.19, 14, 'x'), M.hyd, X_MOV - 0.215, Y_MC, 0);
  add(gMoving, cBox(0.028, 0.17, 0.17, 0.005), M.dark, X_MOV - 0.315, Y_MC, 0);
  boltRing(gMoving, X_MOV - 0.33, Y_MC, 0, 0.065, 6, 0.008, 0.012, 'x', M.steel);
  add(gMoving, cBox(0.024, 0.22, 0.22, 0.005), M.steel, X_MOV - 0.135, Y_MC, 0);
  for (var ej = 0; ej < 4; ej++) {
    var ea = (ej * Math.PI) / 2 + Math.PI / 4;
    add(gMoving, cyl(0.012, 0.012, 0.16, 8, 'x'), M.chrome, X_MOV - 0.215, Y_MC + Math.sin(ea) * 0.095, Math.cos(ea) * 0.095);
  }
  parts.push({ id: 'moving', obj: gMoving, ex: [-0.28, 0, 0] });

  // ==================== 4. TAIL PLATEN (尾板) ====================
  var gTail = new THREE.Group();
  var X_TAIL = -1.51;
  buildPlatenBody(gTail, X_TAIL, 0.22, [0, 0, 0.076], 0);
  for (var sy = -1; sy <= 1; sy += 2) {
    for (var sz = -1; sz <= 1; sz += 2) {
      add(gTail, cBox(0.11, 0.10, 0.028, 0.004), M.cast, X_TAIL + 0.155, Y_MC + sy * 0.28, sz * 0.20);
    }
  }
  add(gTail, gear(0.32, 0.292, 32, 0.036, 0.18, 'x'), M.steel, X_TAIL - 0.135, Y_MC, 0);
  add(gTail, cyl(0.145, 0.155, 0.048, 14, 'x'), M.dark, X_TAIL - 0.125, Y_MC, 0);
  boltRing(gTail, X_TAIL - 0.152, Y_MC, 0, 0.125, 8, 0.010, 0.014, 'x', M.steel);
  for (var i = 0; i < 4; i++) {
    var gy = Y_MC + TB_COORDS[i][0];
    var gz = TB_COORDS[i][1];
    add(gTail, cyl(0.105, 0.112, 0.045, 14, 'x'), M.dark, X_TAIL - 0.125, gy, gz);
    var my = Y_MC + TB_COORDS[i][0] * 0.62;
    var mz = TB_COORDS[i][1] * 0.62;
    add(gTail, gear(0.088, 0.072, 14, 0.032, 0.022, 'x'), M.copper, X_TAIL - 0.135, my, mz);
    add(gTail, cyl(0.020, 0.020, 0.06, 10, 'x'), M.steel, X_TAIL - 0.135, my, mz);
  }
  motor(gTail, X_TAIL - 0.22, Y_MC + 0.44, 0, 0.062, 0.17, 'x', M.hyd, M.dark);
  add(gTail, gear(0.082, 0.068, 14, 0.032, 0.022, 'x'), M.steel, X_TAIL - 0.135, Y_MC + 0.37, 0);
  parts.push({ id: 'tail', obj: gTail, ex: [-1.15, 0, 0] });

  // ==================== 5. FOUR TIE-BARS (四根大拉杆) ====================
  var tbEx = [
    [0, -0.32, -0.58],
    [0, -0.32, 0.58],
    [0, 0.62, -0.48],
    [0, 0.62, 0.48]
  ];
  var gTbShaft = cyl(TB_R, TB_R, 2.02, 14, 'x');
  var gTbThreadCore = cyl(TB_R * 0.88, TB_R * 0.88, 0.48, 12, 'x');
  var gTbRing = cyl(TB_R * 1.03, TB_R * 1.03, 0.015, 12, 'x');
  var gTbRearNut = gear(0.098, 0.084, 16, 0.095, TB_R * 0.92, 'x');
  var gTbFrontNut = cyl(0.092, 0.092, 0.082, 12, 'x');
  var gTbCap = cyl(0.072, 0.078, 0.032, 12, 'x');
  for (var ti = 0; ti < 4; ti++) {
    var gTb = new THREE.Group();
    var ty = Y_MC + TB_COORDS[ti][0];
    var tz = TB_COORDS[ti][1];
    add(gTb, gTbShaft, M.chrome, -0.33, ty, tz);
    add(gTb, gTbThreadCore, M.dark, -1.56, ty, tz);
    for (var th = 0; th < 10; th++) {
      add(gTb, gTbRing, M.steel, -1.78 + th * 0.044, ty, tz);
    }
    add(gTb, gTbRearNut, M.dark, -1.675, ty, tz);
    add(gTb, gTbFrontNut, M.dark, 0.725, ty, tz);
    boltRing(gTb, 0.768, ty, tz, 0.068, 6, 0.008, 0.012, 'x', M.steel);
    add(gTb, gTbCap, M.copper, 0.78, ty, tz);
    parts.push({ id: 'tiebar', obj: gTb, ex: tbEx[ti] });
  }

  // ==================== 6. TOGGLE CLAMPING & CYLINDER (曲肘合模机构与合模油缸) ====================
  var gTogLink = new THREE.Group();
  var pxTail = -1.33;
  var pxKnee = -0.96;
  var pxMov = -0.59;
  var pxCh = -1.07;
  var pxLug = -1.03;
  for (var sy = -1; sy <= 1; sy += 2) {
    var yEnd = Y_MC + sy * 0.28;
    var yKnee = Y_MC + sy * 0.315;
    var yCh = Y_MC + sy * 0.105;
    var yLug = Y_MC + sy * 0.235;
    for (var sz = -1; sz <= 1; sz += 2) {
      var zc = sz * 0.20;
      tLink(gTogLink, pxTail, yEnd, pxKnee, yKnee, zc - 0.026, 0.048, 0.044, 0.018, M.cast, 0.016);
      tLink(gTogLink, pxTail, yEnd, pxKnee, yKnee, zc + 0.026, 0.048, 0.044, 0.018, M.cast, 0.016);
      tLink(gTogLink, pxKnee, yKnee, pxMov, yEnd, zc, 0.044, 0.048, 0.028, M.cast, 0.016);
      tLink(gTogLink, pxCh, yCh, pxLug, yLug, zc, 0.032, 0.032, 0.024, M.steel, 0.012);
      var pins = [[pxTail, yEnd], [pxKnee, yKnee], [pxMov, yEnd], [pxLug, yLug], [pxCh, yCh]];
      for (var pi = 0; pi < pins.length; pi++) {
        add(gTogLink, cyl(0.018, 0.018, 0.098, 10, 'z'), M.chrome, pins[pi][0], pins[pi][1], zc);
        add(gTogLink, cyl(0.026, 0.026, 0.010, 10, 'z'), M.copper, pins[pi][0], pins[pi][1], zc + 0.048);
        add(gTogLink, cyl(0.026, 0.026, 0.010, 10, 'z'), M.copper, pins[pi][0], pins[pi][1], zc - 0.048);
      }
    }
    add(gTogLink, cyl(0.022, 0.022, 0.44, 10, 'z'), M.dark, pxKnee, yKnee, 0);
    add(gTogLink, cyl(0.016, 0.016, 0.40, 10, 'z'), M.dark, pxLug, yLug, 0);
  }
  add(gTogLink, cBox(0.14, 0.25, 0.44, 0.010), M.cast, pxCh, Y_MC, 0);
  add(gTogLink, cyl(0.068, 0.068, 0.04, 12, 'x'), M.dark, pxCh - 0.075, Y_MC, 0);
  boltRing(gTogLink, pxCh - 0.096, Y_MC, 0, 0.052, 6, 0.008, 0.010, 'x', M.steel);
  for (var gy = -1; gy <= 1; gy += 2) {
    for (var gz = -1; gz <= 1; gz += 2) {
      add(gTogLink, cyl(0.018, 0.018, 0.56, 10, 'x'), M.chrome, -1.11, Y_MC + gy * 0.075, gz * 0.115);
      add(gTogLink, cyl(0.026, 0.026, 0.06, 10, 'x'), M.copper, pxCh, Y_MC + gy * 0.075, gz * 0.115);
    }
  }
  add(gTogLink, cBox(0.036, 0.21, 0.28, 0.006), M.dark, -0.83, Y_MC, 0);
  pipe(gTogLink, [
    [-1.06, Y_MC - 0.14, -0.25],
    [-0.96, Y_MC - 0.22, -0.27],
    [-0.96, Y_MC - 0.31, -0.25]
  ], 0.008, M.copper, 10, 6);
  pipe(gTogLink, [
    [-1.06, Y_MC + 0.14, 0.25],
    [-0.96, Y_MC + 0.22, 0.27],
    [-0.96, Y_MC + 0.31, 0.25]
  ], 0.008, M.copper, 10, 6);
  parts.push({ id: 'toggle', obj: gTogLink, ex: [-0.62, 0.25, 0] });

  var gTogCyl = new THREE.Group();
  add(gTogCyl, cyl(0.125, 0.125, 0.26, 14, 'x'), M.hyd, -1.78, Y_MC, 0);
  add(gTogCyl, cBox(0.036, 0.29, 0.29, 0.008), M.dark, -1.64, Y_MC, 0);
  add(gTogCyl, cBox(0.040, 0.29, 0.29, 0.008), M.dark, -1.92, Y_MC, 0);
  for (var cy = -1; cy <= 1; cy += 2) {
    for (var cz = -1; cz <= 1; cz += 2) {
      add(gTogCyl, cyl(0.015, 0.015, 0.32, 8, 'x'), M.steel, -1.78, Y_MC + cy * 0.115, cz * 0.115);
    }
  }
  add(gTogCyl, cyl(0.042, 0.042, 0.50, 12, 'x'), M.chrome, -1.39, Y_MC, 0);
  add(gTogCyl, cyl(0.068, 0.072, 0.035, 12, 'x'), M.copper, -1.61, Y_MC, 0);
  add(gTogCyl, cBox(0.15, 0.11, 0.13, 0.006), M.steel, -1.78, Y_MC + 0.175, 0);
  add(gTogCyl, cyl(0.032, 0.032, 0.055, 10, 'y'), M.dark, -1.74, Y_MC + 0.25, 0.03);
  add(gTogCyl, cyl(0.032, 0.032, 0.055, 10, 'y'), M.dark, -1.82, Y_MC + 0.25, -0.03);
  pipe(gTogCyl, [
    [-1.72, Y_MC + 0.18, 0.06],
    [-1.67, Y_MC + 0.16, 0.11],
    [-1.67, Y_MC + 0.08, 0.12]
  ], 0.014, M.pipe, 10, 6, M.copper);
  pipe(gTogCyl, [
    [-1.84, Y_MC + 0.18, -0.06],
    [-1.89, Y_MC + 0.16, -0.11],
    [-1.89, Y_MC + 0.08, -0.12]
  ], 0.014, M.pipe, 10, 6, M.copper);
  parts.push({ id: 'toggle', obj: gTogCyl, ex: [-1.70, 0, 0] });

  // ==================== 7. SHOT SLEEVE & PLUNGER (压室与冲头) ====================
  var gSleeve = new THREE.Group();
  var slPts = [
    [0.052, 0.44], [0.078, 0.44], [0.078, 0.675], [0.110, 0.675],
    [0.110, 0.708], [0.080, 0.708], [0.080, 1.06], [0.072, 1.075],
    [0.052, 1.075], [0.052, 0.44]
  ];
  add(gSleeve, lathe(slPts, 16, 'x'), M.dark, 0, Y_SHOT, 0);
  boltRing(gSleeve, 0.712, Y_SHOT, 0, 0.095, 6, 0.008, 0.014, 'x', M.steel);
  for (var sr = 0; sr < 4; sr++) {
    add(gSleeve, cyl(0.085, 0.085, 0.016, 14, 'x'), M.steel, 0.745 + sr * 0.042, Y_SHOT, 0);
  }
  var cupPts = [
    [0.036, 0], [0.054, 0], [0.064, 0.045], [0.072, 0.062],
    [0.058, 0.062], [0.046, 0.032], [0.036, 0.015], [0.036, 0]
  ];
  add(gSleeve, lathe(cupPts, 14, 'y'), M.dark, 0.96, Y_SHOT + 0.068, 0);
  add(gSleeve, cyl(0.042, 0.042, 0.012, 12, 'y'), M.molten, 0.96, Y_SHOT + 0.082, 0);
  add(gSleeve, cyl(0.048, 0.048, 0.095, 14, 'x'), M.copper, 0.86, Y_SHOT, 0);
  add(gSleeve, cyl(0.026, 0.026, 0.34, 12, 'x'), M.chrome, 1.04, Y_SHOT, 0);
  add(gSleeve, cyl(0.046, 0.046, 0.068, 12, 'x'), M.steel, 1.19, Y_SHOT, 0);
  boltRing(gSleeve, 1.19, Y_SHOT + 0.048, 0, 0.022, 4, 0.006, 0.01, 'y', M.dark);
  add(gSleeve, cBox(0.14, 0.25, 0.16, 0.008), M.cast, 0.94, Y_RAIL + 0.125, 0);
  add(gSleeve, cBox(0.18, 0.032, 0.24, 0.005), M.dark, 0.94, Y_RAIL + 0.016, 0);
  pipe(gSleeve, [
    [1.14, Y_SHOT - 0.02, 0.02],
    [1.12, Y_SHOT - 0.12, 0.09],
    [1.02, Y_SHOT - 0.24, 0.12]
  ], 0.009, M.coolB, 10, 6);
  pipe(gSleeve, [
    [1.14, Y_SHOT - 0.02, -0.02],
    [1.12, Y_SHOT - 0.12, -0.09],
    [1.02, Y_SHOT - 0.24, -0.12]
  ], 0.009, M.coolR, 10, 6);
  parts.push({ id: 'sleeve', obj: gSleeve, ex: [0.78, 0, 0] });

  // ==================== 8. SHOT UNIT (压射单元：油缸与蓄能器氮气瓶) ====================
  var gShot = new THREE.Group();
  var rodY = [Y_SHOT - 0.14, Y_SHOT + 0.125];
  for (var ry = 0; ry < 2; ry++) {
    for (var sz = -1; sz <= 1; sz += 2) {
      add(gShot, cyl(0.022, 0.022, 0.58, 10, 'x'), M.chrome, 0.97, rodY[ry], sz * 0.185);
      add(gShot, cyl(0.034, 0.034, 0.03, 6, 'x'), M.dark, 0.70, rodY[ry], sz * 0.185);
      add(gShot, cyl(0.034, 0.034, 0.03, 6, 'x'), M.dark, 1.24, rodY[ry], sz * 0.185);
    }
  }
  add(gShot, cBox(0.12, 0.44, 0.48, 0.010), M.cast, 1.28, Y_SHOT - 0.02, 0);
  add(gShot, cBox(0.58, 0.18, 0.44, 0.010), M.base, 1.54, Y_RAIL + 0.09, 0);
  for (var sz = -1; sz <= 1; sz += 2) {
    add(gShot, cBox(0.54, 0.24, 0.055, 0.006), M.cast, 1.54, Y_RAIL + 0.26, sz * 0.21);
  }
  add(gShot, cyl(0.135, 0.135, 0.36, 16, 'x'), M.hyd, 1.50, Y_SHOT, 0);
  add(gShot, cBox(0.042, 0.32, 0.32, 0.008), M.dark, 1.32, Y_SHOT, 0);
  add(gShot, cBox(0.045, 0.32, 0.32, 0.008), M.dark, 1.69, Y_SHOT, 0);
  add(gShot, cyl(0.105, 0.105, 0.21, 14, 'x'), M.hyd, 1.81, Y_SHOT, 0);
  add(gShot, cBox(0.038, 0.26, 0.26, 0.008), M.dark, 1.925, Y_SHOT, 0);
  add(gShot, cyl(0.024, 0.024, 0.055, 10, 'x'), M.copper, 1.955, Y_SHOT, 0);
  for (var cy = -1; cy <= 1; cy += 2) {
    for (var cz = -1; cz <= 1; cz += 2) {
      add(gShot, cyl(0.015, 0.015, 0.42, 8, 'x'), M.steel, 1.50, Y_SHOT + cy * 0.128, cz * 0.128);
      add(gShot, cyl(0.012, 0.012, 0.26, 8, 'x'), M.steel, 1.81, Y_SHOT + cy * 0.10, cz * 0.10);
    }
  }
  add(gShot, cBox(0.34, 0.17, 0.38, 0.008), M.steel, 1.52, Y_SHOT + 0.23, 0);
  for (var vi = 0; vi < 3; vi++) {
    add(gShot, cyl(0.036, 0.036, 0.045, 10, 'y'), M.dark, 1.40 + vi * 0.11, Y_SHOT + 0.335, 0.08);
    add(gShot, cBox(0.058, 0.055, 0.085, 0.005), M.hyd, 1.40 + vi * 0.11, Y_SHOT + 0.34, -0.09);
    add(gShot, cyl(0.020, 0.020, 0.05, 8, 'z'), M.dark, 1.40 + vi * 0.11, Y_SHOT + 0.34, -0.155);
  }
  gauge(gShot, 1.36, Y_SHOT + 0.28, 0.20, 'z', 1.1);
  gauge(gShot, 1.46, Y_SHOT + 0.28, 0.20, 'z', 1.1);

  var accuPts = [
    [0.001, 0], [0.045, 0.008], [0.075, 0.035], [0.084, 0.08],
    [0.084, 0.72], [0.075, 0.77], [0.045, 0.805], [0.022, 0.82],
    [0.022, 0.86], [0.001, 0.86]
  ];
  var n2Pts = [
    [0.001, 0], [0.042, 0.008], [0.072, 0.038], [0.078, 0.085],
    [0.078, 0.84], [0.068, 0.89], [0.040, 0.93], [0.018, 0.945],
    [0.018, 0.985], [0.001, 0.985]
  ];
  var gAccu = lathe(accuPts, 14, 'y');
  var gN2 = lathe(n2Pts, 14, 'y');
  for (var sz = -1; sz <= 1; sz += 2) {
    var az = sz * 0.33;
    add(gShot, gAccu, M.accu, 1.48, -0.16, az);
    add(gShot, gN2, M.n2, 1.72, -0.16, az);
    add(gShot, cyl(0.032, 0.032, 0.045, 10, 'y'), M.copper, 1.48, 0.72, az);
    add(gShot, cyl(0.028, 0.028, 0.042, 10, 'y'), M.copper, 1.72, 0.84, az);
    add(gShot, cBox(0.46, 0.04, 0.14, 0.005), M.dark, 1.60, -0.18, az);
    add(gShot, cBox(0.05, 0.17, 0.08, 0.005), M.base, 1.48, -0.265, az);
    add(gShot, cBox(0.05, 0.17, 0.08, 0.005), M.base, 1.72, -0.265, az);
    for (var br = 0; br < 2; br++) {
      var by = 0.08 + br * 0.38;
      add(gShot, cBox(0.42, 0.028, 0.032, 0.004), M.dark, 1.60, by, az - sz * 0.085);
      add(gShot, cyl(0.089, 0.089, 0.026, 14, 'y'), M.dark, 1.48, by, az);
      add(gShot, cyl(0.083, 0.083, 0.026, 14, 'y'), M.dark, 1.72, by, az);
    }
    pipe(gShot, [
      [1.72, 0.85, az],
      [1.72, 0.90, az - sz * 0.04],
      [1.48, 0.84, az - sz * 0.04],
      [1.48, 0.73, az]
    ], 0.015, M.pipe, 14, 8, M.copper);
    pipe(gShot, [
      [1.48, -0.16, az],
      [1.48, -0.22, az - sz * 0.11],
      [1.48, Y_SHOT + 0.18, sz * 0.17]
    ], 0.022, M.pipe, 14, 8, M.dark);
  }
  parts.push({ id: 'shot', obj: gShot, ex: [1.35, 0, 0] });

  // ==================== 9. DIE HALVES (模具两半：动模与定模) ====================
  // Moving Die Half (x = -0.28 .. +0.076)
  var gDieMov = new THREE.Group();
  add(gDieMov, notchedBlock(0.86, 0.86, 0.046, 0.006, 0.175), M.dark, -0.257, Y_MC, 0);
  add(gDieMov, notchedBlock(0.76, 0.76, 0.090, 0.006, 0.135), M.cast, -0.189, Y_MC, 0);
  add(gDieMov, notchedBlock(0.80, 0.80, 0.220, 0.008, 0.145), M.steel, -0.034, Y_MC, 0);
  // Sculpted megacasting structural core on parting face (x = +0.076)
  add(gDieMov, cBox(0.032, 0.44, 0.48, 0.006), M.core, 0.074, Y_MC + 0.02, 0);
  for (var cr = -2; cr <= 2; cr++) {
    add(gDieMov, cBox(0.028, 0.022, 0.42, 0.003), M.steel, 0.090, Y_MC + 0.02 + cr * 0.088, 0);
  }
  for (var cz = -1; cz <= 1; cz += 2) {
    add(gDieMov, cBox(0.030, 0.38, 0.028, 0.004), M.steel, 0.090, Y_MC + 0.02, cz * 0.155);
    add(gDieMov, cyl(0.038, 0.056, 0.042, 12, 'x'), M.core, 0.092, Y_MC + 0.13, cz * 0.14);
    add(gDieMov, cyl(0.024, 0.034, 0.038, 12, 'x'), M.core, 0.090, Y_MC - 0.11, cz * 0.12);
  }
  // Ejector pins / bushings + corner alignment sockets
  for (var bi = 0; bi < 4; bi++) {
    var by = Y_MC + (bi < 2 ? -0.24 : 0.24);
    var bz = (bi % 2 === 0 ? -0.24 : 0.24);
    add(gDieMov, cyl(0.024, 0.024, 0.018, 10, 'x'), M.copper, 0.072, by, bz);
    add(gDieMov, cyl(0.014, 0.014, 0.020, 10, 'x'), M.base, 0.074, by, bz);
  }
  // Hydraulic core-pull cylinders on moving die (-Z side and +Y top)
  hydCyl(gDieMov, new THREE.Vector3(-0.02, Y_MC, -0.51), new THREE.Vector3(-0.02, Y_MC, -0.39), 0.038, 0.018, 0.62, M.hyd, M.chrome, M.dark);
  hydCyl(gDieMov, new THREE.Vector3(-0.02, Y_MC + 0.51, 0), new THREE.Vector3(-0.02, Y_MC + 0.39, 0), 0.038, 0.018, 0.62, M.hyd, M.chrome, M.dark);
  // Cooling water manifold blocks on moving die (+Z side)
  add(gDieMov, cBox(0.16, 0.032, 0.038, 0.004), M.coolB, -0.05, Y_MC - 0.08, 0.415);
  add(gDieMov, cBox(0.16, 0.032, 0.038, 0.004), M.coolR, -0.05, Y_MC + 0.08, 0.415);
  for (var cm = 0; cm < 4; cm++) {
    add(gDieMov, cyl(0.008, 0.008, 0.028, 6, 'z'), M.copper, -0.10 + cm * 0.035, Y_MC - 0.08, 0.435);
    add(gDieMov, cyl(0.008, 0.008, 0.028, 6, 'z'), M.copper, -0.10 + cm * 0.035, Y_MC + 0.08, 0.435);
  }
  parts.push({ id: 'die', obj: gDieMov, ex: [-0.14, 0.58, 0] });

  // Fixed Die Half (x = +0.084 .. +0.44)
  var gDieFix = new THREE.Group();
  add(gDieFix, notchedBlock(0.86, 0.86, 0.052, 0.006, 0.175, [[Y_SHOT - Y_MC, 0, 0.068]]), M.dark, 0.414, Y_MC, 0);
  add(gDieFix, notchedBlock(0.80, 0.80, 0.220, 0.008, 0.145, [[Y_SHOT - Y_MC, 0, 0.056]]), M.steel, 0.278, Y_MC, 0);
  // Recessed cavity perimeter walls (x = +0.084 .. +0.168)
  add(gDieFix, cBox(0.084, 0.16, 0.50, 0.006), M.steel, 0.126, Y_MC + 0.31, 0);
  add(gDieFix, cBox(0.084, 0.16, 0.50, 0.006), M.steel, 0.126, Y_MC - 0.31, 0);
  add(gDieFix, cBox(0.084, 0.48, 0.15, 0.006), M.steel, 0.126, Y_MC, -0.325);
  add(gDieFix, cBox(0.084, 0.48, 0.15, 0.006), M.steel, 0.126, Y_MC, 0.325);
  // Cavity recessed floor, runner gates & biscuit port
  add(gDieFix, cBox(0.026, 0.48, 0.50, 0.004), M.core, 0.156, Y_MC, 0);
  add(gDieFix, cyl(0.052, 0.052, 0.032, 14, 'x'), M.copper, 0.154, Y_SHOT, 0);
  for (var rg = -2; rg <= 2; rg++) {
    add(gDieFix, cBox(0.022, 0.11, 0.022, 0.003), M.steel, 0.148, Y_SHOT + 0.08, rg * 0.065, rg * 0.25, 0, 0);
  }
  for (var bi = 0; bi < 4; bi++) {
    var by = Y_MC + (bi < 2 ? -0.24 : 0.24);
    var bz = (bi % 2 === 0 ? -0.24 : 0.24);
    add(gDieFix, cyl(0.013, 0.016, 0.018, 10, 'x'), M.chrome, 0.092, by, bz);
  }
  // Vacuum chill-vent block & pneumatic cutoff valve on top of fixed die
  add(gDieFix, cBox(0.18, 0.095, 0.20, 0.006), M.dark, 0.25, Y_MC + 0.445, 0.04);
  add(gDieFix, cyl(0.045, 0.045, 0.032, 12, 'y'), M.pipe, 0.25, Y_MC + 0.50, 0.06);
  boltRing(gDieFix, 0.25, Y_MC + 0.515, 0.06, 0.035, 6, 0.005, 0.008, 'y', M.steel);
  add(gDieFix, cyl(0.028, 0.028, 0.075, 10, 'x'), M.hyd, 0.13, Y_MC + 0.45, 0.04);
  // Hydraulic core-pull on fixed die (+Z side) + cooling manifolds (-Z side)
  hydCyl(gDieFix, new THREE.Vector3(0.24, Y_MC, 0.51), new THREE.Vector3(0.24, Y_MC, 0.39), 0.038, 0.018, 0.62, M.hyd, M.chrome, M.dark);
  add(gDieFix, cBox(0.16, 0.032, 0.038, 0.004), M.coolB, 0.26, Y_MC - 0.08, -0.415);
  add(gDieFix, cBox(0.16, 0.032, 0.038, 0.004), M.coolR, 0.26, Y_MC + 0.08, -0.415);
  parts.push({ id: 'die', obj: gDieFix, ex: [0.16, 0.58, 0] });

  // ==================== 10. HOLDING FURNACE & AUTO-LADLER (机边保温炉与定量给汤装置) ====================
  var gFurn = new THREE.Group();
  var fx = 1.40;
  var fz = -1.24;
  // Furnace steel legs & frame
  add(gFurn, cBox(0.72, 0.055, 0.72, 0.008), M.base, fx, Y_FLOOR + 0.028, fz);
  for (var lx = -1; lx <= 1; lx += 2) {
    for (var lz = -1; lz <= 1; lz += 2) {
      add(gFurn, cBox(0.09, 0.11, 0.09, 0.006), M.dark, fx + lx * 0.29, Y_FLOOR + 0.09, fz + lz * 0.29);
    }
  }
  // Insulated heavy kiln vessel with stiffening ribs
  add(gFurn, cBox(0.68, 0.62, 0.68, 0.018), M.kiln, fx, Y_FLOOR + 0.44, fz);
  for (var kr = -2; kr <= 2; kr++) {
    add(gFurn, box(0.032, 0.60, 0.715), M.dark, fx + kr * 0.135, Y_FLOOR + 0.44, fz);
    add(gFurn, box(0.715, 0.60, 0.032), M.dark, fx, Y_FLOOR + 0.44, fz + kr * 0.135);
  }
  add(gFurn, cBox(0.72, 0.065, 0.72, 0.012), M.dark, fx, Y_FLOOR + 0.77, fz);
  // Roof heating elements & insulated lid
  add(gFurn, cBox(0.56, 0.085, 0.52, 0.010), M.kiln, fx + 0.02, Y_FLOOR + 0.84, fz - 0.04);
  for (var he = 0; he < 5; he++) {
    var hx = fx - 0.18 + he * 0.10;
    add(gFurn, cyl(0.018, 0.022, 0.07, 8, 'y'), M.ceram, hx, Y_FLOOR + 0.91, fz - 0.12);
    add(gFurn, cyl(0.018, 0.022, 0.07, 8, 'y'), M.ceram, hx, Y_FLOOR + 0.91, fz + 0.04);
    add(gFurn, box(0.016, 0.012, 0.18), M.copper, hx, Y_FLOOR + 0.945, fz - 0.04);
  }
  hydCyl(gFurn, new THREE.Vector3(fx + 0.24, Y_FLOOR + 0.46, fz - 0.38), new THREE.Vector3(fx + 0.24, Y_FLOOR + 0.84, fz - 0.30), 0.026, 0.012, 0.58, M.hyd, M.chrome, M.dark);
  // Exhaust flue chimney & charging chute
  add(gFurn, cyl(0.052, 0.058, 0.44, 12, 'y'), M.dark, fx + 0.24, Y_FLOOR + 1.02, fz - 0.24);
  add(gFurn, cyl(0.075, 0.075, 0.018, 12, 'y'), M.steel, fx + 0.24, Y_FLOOR + 1.25, fz - 0.24);
  add(gFurn, cBox(0.15, 0.24, 0.24, 0.008), M.kiln, fx + 0.37, Y_FLOOR + 0.62, fz + 0.05, 0, 0, -0.35);
  add(gFurn, cBox(0.22, 0.40, 0.12, 0.008), M.panel, fx + 0.18, Y_FLOOR + 0.46, fz + 0.39);
  gauge(gFurn, fx + 0.14, Y_FLOOR + 0.55, fz + 0.46, 'z', 0.9);
  // Front dipping well with glowing molten aluminum bath
  var wx = 1.08;
  var wz = -0.98;
  add(gFurn, cBox(0.28, 0.48, 0.28, 0.010), M.kiln, wx, Y_FLOOR + 0.30, wz);
  add(gFurn, cBox(0.25, 0.04, 0.04, 0.004), M.ceram, wx, Y_FLOOR + 0.56, wz - 0.105);
  add(gFurn, cBox(0.25, 0.04, 0.04, 0.004), M.ceram, wx, Y_FLOOR + 0.56, wz + 0.105);
  add(gFurn, cBox(0.04, 0.04, 0.25, 0.004), M.ceram, wx - 0.105, Y_FLOOR + 0.56, wz);
  add(gFurn, cBox(0.04, 0.04, 0.25, 0.004), M.ceram, wx + 0.105, Y_FLOOR + 0.56, wz);
  add(gFurn, box(0.18, 0.025, 0.18), M.molten, wx, Y_FLOOR + 0.545, wz);

  // Quantitative Auto-Ladling Device (定量给汤装置)
  var lx0 = 0.86;
  var lz0 = -0.96;
  add(gFurn, cBox(0.26, 0.04, 0.26, 0.006), M.base, lx0, Y_FLOOR + 0.02, lz0);
  boltRing(gFurn, lx0, Y_FLOOR + 0.045, lz0, 0.10, 6, 0.008, 0.012, 'y', M.steel);
  add(gFurn, cyl(0.082, 0.098, 0.68, 12, 'y'), M.cast, lx0, Y_FLOOR + 0.38, lz0);
  add(gFurn, gear(0.102, 0.088, 16, 0.028, 0.05, 'y'), M.dark, lx0, Y_FLOOR + 0.74, lz0);
  add(gFurn, cBox(0.18, 0.18, 0.18, 0.010), M.robA, lx0, Y_FLOOR + 0.85, lz0);
  motor(gFurn, lx0 - 0.14, Y_FLOOR + 0.85, lz0, 0.042, 0.12, 'x', M.joint, M.dark);

  // Pantograph ladler boom oriented from pedestal (0.86, -0.96) to pouring cup (0.96, -0.04)
  var ladArm = new THREE.Group();
  ladArm.position.set(lx0, Y_FLOOR + 0.86, lz0);
  ladArm.rotation.y = Math.atan2(-0.92, 0.10);
  gFurn.add(ladArm);
  tLink(ladArm, 0, 0.03, 0.88, 0.10, 0.042, 0.032, 0.024, 0.022, M.robA, 0.010);
  tLink(ladArm, 0, 0.03, 0.88, 0.10, -0.042, 0.032, 0.024, 0.022, M.robA, 0.010);
  tLink(ladArm, 0, -0.045, 0.88, 0.025, 0, 0.022, 0.018, 0.018, M.steel, 0.008);
  hydCyl(ladArm, new THREE.Vector3(0.05, -0.14, 0), new THREE.Vector3(0.42, 0.02, 0), 0.024, 0.011, 0.56, M.hyd, M.chrome, M.dark);
  add(ladArm, cBox(0.065, 0.12, 0.11, 0.006), M.dark, 0.89, 0.06, 0);
  add(ladArm, cyl(0.016, 0.016, 0.17, 10, 'y'), M.chrome, 0.91, -0.06, 0);
  // Ceramic-lined pouring ladle cup poised right above shot sleeve pouring funnel
  var ladlePts = [
    [0.001, 0], [0.042, 0.004], [0.064, 0.045], [0.068, 0.105],
    [0.056, 0.105], [0.050, 0.045], [0.034, 0.018], [0.001, 0.016]
  ];
  add(ladArm, lathe(ladlePts, 14, 'y'), M.ceram, 0.92, -0.155, 0, 0, 0, -0.14);
  add(ladArm, cyl(0.046, 0.038, 0.014, 12, 'y'), M.molten, 0.922, -0.095, 0, 0, 0, -0.14);
  add(ladArm, cBox(0.04, 0.022, 0.034, 0.004), M.ceram, 0.985, -0.068, 0, 0, 0, -0.22);
  parts.push({ id: 'furnace', obj: gFurn, ex: [0.55, 0, -0.88] });

  // ==================== 11. VACUUM TANK & PIPING (真空罐与管路) ====================
  var gVac = new THREE.Group();
  add(gVac, cBox(0.90, 0.055, 0.74, 0.008), M.base, 1.25, Y_FLOOR + 0.028, 1.19);
  for (var vr = 0; vr < 4; vr++) {
    add(gVac, box(0.04, 0.03, 0.72), M.dark, 0.88 + vr * 0.25, Y_FLOOR + 0.065, 1.19);
  }
  // Horizontal surge vacuum tank with torispherical domes & saddle cradles
  var vtPts = [
    [0.001, -0.36], [0.095, -0.35], [0.165, -0.32], [0.205, -0.26],
    [0.215, -0.20], [0.215, 0.20], [0.205, 0.26], [0.165, 0.32],
    [0.095, 0.35], [0.001, 0.36]
  ];
  add(gVac, lathe(vtPts, 16, 'x'), M.accu, 1.32, Y_FLOOR + 0.44, 1.30);
  for (var sb = -1; sb <= 1; sb += 2) {
    add(gVac, cBox(0.065, 0.24, 0.32, 0.006), M.dark, 1.32 + sb * 0.16, Y_FLOOR + 0.18, 1.30);
    add(gVac, cyl(0.223, 0.223, 0.024, 16, 'x'), M.dark, 1.32 + sb * 0.16, Y_FLOOR + 0.44, 1.30);
  }
  add(gVac, cyl(0.223, 0.223, 0.024, 16, 'x'), M.dark, 1.32, Y_FLOOR + 0.44, 1.30);
  add(gVac, cyl(0.088, 0.088, 0.04, 12, 'x'), M.dark, 1.67, Y_FLOOR + 0.44, 1.30);
  boltRing(gVac, 1.692, Y_FLOOR + 0.44, 1.30, 0.072, 6, 0.007, 0.012, 'x', M.steel);
  gauge(gVac, 1.18, Y_FLOOR + 0.67, 1.30, 'z', 1.25);
  add(gVac, cyl(0.020, 0.020, 0.08, 8, 'y'), M.copper, 1.48, Y_FLOOR + 0.20, 1.30);
  // Roots + rotary-vane vacuum pump unit & intake filter pot
  motor(gVac, 1.45, Y_FLOOR + 0.20, 0.94, 0.082, 0.28, 'x', M.hyd, M.dark);
  add(gVac, cBox(0.22, 0.19, 0.19, 0.010), M.cast, 1.18, Y_FLOOR + 0.20, 0.94);
  add(gVac, cyl(0.068, 0.068, 0.18, 12, 'y'), M.steel, 1.03, Y_FLOOR + 0.36, 0.94);
  boltRing(gVac, 1.03, Y_FLOOR + 0.455, 0.94, 0.052, 6, 0.006, 0.010, 'y', M.dark);
  pipe(gVac, [
    [1.03, Y_FLOOR + 0.45, 0.94],
    [1.08, Y_FLOOR + 0.56, 1.04],
    [1.14, Y_FLOOR + 0.54, 1.16]
  ], 0.024, M.pipe, 12, 8, M.dark);
  // Control cabinet & status beacon
  add(gVac, cBox(0.16, 0.72, 0.32, 0.008), M.panel, 0.88, Y_FLOOR + 0.42, 1.32);
  add(gVac, cyl(0.022, 0.022, 0.11, 10, 'y'), M.safe, 0.88, Y_FLOOR + 0.84, 1.32);
  // Overhead pipe gantry post + high-flow stainless vacuum line to fixed die chill-vent
  add(gVac, cBox(0.055, 1.36, 0.055, 0.005), M.dark, 0.98, Y_FLOOR + 0.72, 0.86);
  add(gVac, cBox(0.055, 0.055, 0.28, 0.005), M.dark, 0.98, Y_FLOOR + 1.38, 0.98);
  pipe(gVac, [
    [1.30, Y_FLOOR + 0.65, 1.30],
    [1.18, Y_FLOOR + 1.34, 1.12],
    [0.92, Y_FLOOR + 1.38, 0.86],
    [0.52, Y_FLOOR + 1.40, 0.56],
    [0.25, Y_FLOOR + 1.36, 0.12],
    [0.25, Y_MC + 0.52, 0.06]
  ], 0.030, M.pipe, 24, 8, M.dark);
  // Bellows rings near chill-vent drop
  for (var bl = 0; bl < 4; bl++) {
    add(gVac, cyl(0.042, 0.042, 0.012, 12, 'y'), M.steel, 0.25, Y_MC + 0.57 + bl * 0.026, 0.06);
  }
  // Parallel pneumatic pilot line & coiled flexible whip
  pipe(gVac, [
    [0.88, Y_FLOOR + 0.78, 1.24],
    [0.94, Y_FLOOR + 1.32, 0.88],
    [0.52, Y_FLOOR + 1.34, 0.58],
    [0.21, Y_FLOOR + 1.30, 0.14],
    [0.18, Y_MC + 0.48, 0.05]
  ], 0.010, M.hose, 20, 6);
  parts.push({ id: 'vacuum', obj: gVac, ex: [0.55, 0.18, 0.88] });

  // ==================== 12. SPRAYER ROBOT (喷涂机器人) ====================
  var gSpray = new THREE.Group();
  var spYaw = Math.atan2(-0.54, 0.30);
  var rSpray = buildRobot({
    x: -0.22, z: -1.24, sc: 0.94, plinthH: 0.26,
    yaw: spYaw, mat: M.robA,
    L1: 0.54, a1: 1.82, L2: 0.54, a2: 0.22, a3: 0
  });
  gSpray.add(rSpray.root);
  // Double-sided multi-nozzle die-spraying manifold head aligned squarely to parting plane
  var spHead = new THREE.Group();
  spHead.position.set(0.11, -0.02, 0);
  spHead.rotation.y = -spYaw;
  rSpray.wrist.add(spHead);
  add(spHead, cBox(0.052, 0.44, 0.072, 0.006), M.steel, 0, 0, 0);
  add(spHead, cyl(0.016, 0.016, 0.46, 10, 'y'), M.pipe, 0, 0, -0.048);
  add(spHead, cyl(0.016, 0.016, 0.46, 10, 'y'), M.coolB, 0, 0, 0.048);
  for (var ni = 0; ni < 5; ni++) {
    var ny = -0.17 + ni * 0.085;
    for (var sd = -1; sd <= 1; sd += 2) {
      add(spHead, cyl(0.011, 0.015, 0.042, 8, 'x'), M.copper, sd * 0.044, ny, 0);
      add(spHead, cyl(0.005, 0.009, 0.018, 8, 'x'), M.steel, sd * 0.072, ny, 0);
    }
  }
  // Coiled pneumatic whip hose near wrist using HelixCurve
  add(spHead, new THREE.TubeGeometry(new HelixCurve(0.024, 0.14, 5), 24, 0.006, 6, false), M.hose, 0, -0.24, -0.06);
  // Release-agent mixing tank & dosing valve skid beside sprayer robot
  var tx = -0.74;
  var tz = -1.26;
  add(gSpray, cBox(0.44, 0.045, 0.44, 0.006), M.base, tx, Y_FLOOR + 0.022, tz);
  var tkPts = [
    [0.001, 0], [0.082, 0.012], [0.095, 0.045], [0.095, 0.44],
    [0.082, 0.48], [0.032, 0.50], [0.001, 0.505]
  ];
  var gTank = lathe(tkPts, 14, 'y');
  add(gSpray, gTank, M.pipe, tx - 0.10, Y_FLOOR + 0.05, tz - 0.06);
  add(gSpray, gTank, M.coolB, tx + 0.10, Y_FLOOR + 0.05, tz - 0.06);
  add(gSpray, cBox(0.32, 0.14, 0.12, 0.006), M.panel, tx, Y_FLOOR + 0.34, tz + 0.12);
  gauge(gSpray, tx - 0.08, Y_FLOOR + 0.36, tz + 0.19, 'z', 0.9);
  gauge(gSpray, tx + 0.08, Y_FLOOR + 0.36, tz + 0.19, 'z', 0.9);
  pipe(gSpray, [
    [tx + 0.10, Y_FLOOR + 0.55, tz - 0.06],
    [tx + 0.22, Y_FLOOR + 0.58, tz - 0.04],
    [-0.36, Y_FLOOR + 0.26, -1.26]
  ], 0.012, M.hose, 14, 6, M.copper);
  pipe(gSpray, [
    [tx - 0.10, Y_FLOOR + 0.55, tz - 0.06],
    [tx + 0.16, Y_FLOOR + 0.62, tz - 0.10],
    [-0.34, Y_FLOOR + 0.30, -1.30]
  ], 0.012, M.coolB, 14, 6, M.copper);
  parts.push({ id: 'sprayer', obj: gSpray, ex: [-0.15, 0, -0.88] });

  // ==================== 13. EXTRACTOR ROBOT (取件机器人) ====================
  var gExt = new THREE.Group();
  var exYaw = Math.atan2(0.50, -0.04);
  var rExt = buildRobot({
    x: -0.14, z: 1.22, sc: 1.06, plinthH: 0.32,
    yaw: exYaw, mat: M.robB,
    L1: 0.58, a1: 1.88, L2: 0.54, a2: -0.08, a3: 0
  });
  gExt.add(rExt.root);
  // Heavy aluminum H-frame part gripper end-effector (EOAT)
  var eoat = new THREE.Group();
  eoat.position.set(0.095, -0.03, 0);
  eoat.rotation.y = -exYaw;
  rExt.wrist.add(eoat);
  add(eoat, cBox(0.36, 0.042, 0.042, 0.005), M.steel, 0, 0, 0);
  add(eoat, cBox(0.075, 0.085, 0.065, 0.006), M.dark, 0, 0, 0.035);
  for (var gx = -1; gx <= 1; gx += 2) {
    add(eoat, cBox(0.036, 0.24, 0.036, 0.004), M.steel, gx * 0.155, 0, 0);
    for (var gy = -1; gy <= 1; gy += 2) {
      add(eoat, cBox(0.048, 0.052, 0.068, 0.005), M.hyd, gx * 0.155, gy * 0.10, -0.038);
      add(eoat, cBox(0.016, 0.018, 0.058, 0.003), M.copper, gx * 0.155, gy * 0.10 + 0.018, -0.085);
      add(eoat, cBox(0.016, 0.018, 0.058, 0.003), M.copper, gx * 0.155, gy * 0.10 - 0.018, -0.085);
    }
  }
  add(eoat, cBox(0.11, 0.034, 0.034, 0.004), M.safe, 0, 0.065, 0.01);
  // Robot controller cabinet & optical part-presence verification arch
  add(gExt, cBox(0.34, 0.78, 0.36, 0.010), M.panel, 0.36, Y_FLOOR + 0.39, 1.32);
  add(gExt, cBox(0.36, 0.05, 0.38, 0.006), M.base, 0.36, Y_FLOOR + 0.025, 1.32);
  add(gExt, cBox(0.24, 0.16, 0.025, 0.004), M.dark, 0.36, Y_FLOOR + 0.58, 1.505);
  add(gExt, cyl(0.022, 0.022, 0.09, 10, 'y'), M.safe, 0.26, Y_FLOOR + 0.825, 1.32);
  pipe(gExt, [
    [0.20, Y_FLOOR + 0.18, 1.32],
    [0.06, Y_FLOOR + 0.12, 1.28],
    [-0.02, Y_FLOOR + 0.16, 1.24]
  ], 0.020, M.hose, 12, 6, M.dark);
  // Part inspection sensor stand between extractor & trim press
  add(gExt, cBox(0.18, 0.03, 0.18, 0.004), M.base, -0.60, Y_FLOOR + 0.015, 1.24);
  add(gExt, cyl(0.024, 0.028, 0.82, 10, 'y'), M.dark, -0.60, Y_FLOOR + 0.43, 1.24);
  add(gExt, cBox(0.06, 0.28, 0.24, 0.006), M.safe, -0.60, Y_FLOOR + 0.84, 1.24);
  parts.push({ id: 'extractor', obj: gExt, ex: [-0.05, 0, 0.92] });

  // ==================== 14. TRIM PRESS (切边机) ====================
  var gTrim = new THREE.Group();
  var txC = -1.28;
  var tzC = 1.18;
  // Heavy welded bolster base with open scrap tunnel & sloped discharge chute
  add(gTrim, cBox(0.84, 0.06, 0.74, 0.008), M.base, txC, Y_FLOOR + 0.03, tzC);
  for (var sx = -1; sx <= 1; sx += 2) {
    add(gTrim, cBox(0.18, 0.34, 0.70, 0.008), M.cast, txC + sx * 0.31, Y_FLOOR + 0.23, tzC);
  }
  add(gTrim, cBox(0.46, 0.14, 0.68, 0.008), M.base, txC, Y_FLOOR + 0.32, tzC);
  add(gTrim, cBox(0.82, 0.065, 0.72, 0.008), M.steel, txC, Y_FLOOR + 0.415, tzC);
  // Angled stainless scrap chute exiting -X
  add(gTrim, cBox(0.42, 0.025, 0.36, 0.004), M.pipe, txC - 0.34, Y_FLOOR + 0.14, tzC, 0, 0, 0.28);
  add(gTrim, box(0.40, 0.08, 0.018), M.dark, txC - 0.34, Y_FLOOR + 0.18, tzC - 0.18, 0, 0, 0.28);
  add(gTrim, box(0.40, 0.08, 0.018), M.dark, txC - 0.34, Y_FLOOR + 0.18, tzC + 0.18, 0, 0, 0.28);
  // Four chrome precision guide columns & lock nuts
  var colOff = [[-0.31, -0.26], [0.31, -0.26], [-0.31, 0.26], [0.31, 0.26]];
  var gCol = cyl(0.035, 0.035, 0.72, 12, 'y');
  var gBush = cyl(0.056, 0.056, 0.11, 12, 'y');
  var gNut = cyl(0.052, 0.052, 0.042, 6, 'y');
  for (var ci = 0; ci < 4; ci++) {
    var cx = txC + colOff[ci][0];
    var cz = tzC + colOff[ci][1];
    add(gTrim, gCol, M.chrome, cx, Y_FLOOR + 0.80, cz);
    add(gTrim, gBush, M.copper, cx, Y_FLOOR + 0.82, cz);
    add(gTrim, gNut, M.dark, cx, Y_FLOOR + 1.18, cz);
  }
  // Sliding upper ram platen & upper crown head
  add(gTrim, cBox(0.78, 0.11, 0.68, 0.008), M.cast, txC, Y_FLOOR + 0.82, tzC);
  add(gTrim, cBox(0.84, 0.13, 0.74, 0.010), M.cast, txC, Y_FLOOR + 1.10, tzC);
  // Lower trimming die & upper trimming punch with open daylight gap
  add(gTrim, cBox(0.50, 0.11, 0.44, 0.006), M.core, txC, Y_FLOOR + 0.505, tzC);
  add(gTrim, cBox(0.38, 0.035, 0.32, 0.004), M.steel, txC, Y_FLOOR + 0.575, tzC);
  add(gTrim, cBox(0.48, 0.10, 0.42, 0.006), M.core, txC, Y_FLOOR + 0.715, tzC);
  for (var tp = -1; tp <= 1; tp += 2) {
    add(gTrim, cyl(0.015, 0.015, 0.10, 8, 'y'), M.chrome, txC + tp * 0.21, Y_FLOOR + 0.61, tzC - 0.17);
    add(gTrim, cyl(0.015, 0.015, 0.10, 8, 'y'), M.chrome, txC + tp * 0.21, Y_FLOOR + 0.61, tzC + 0.17);
  }
  // Top main press hydraulic cylinder, 2 fast-approach side cylinders & power unit
  add(gTrim, cyl(0.112, 0.112, 0.29, 14, 'y'), M.hyd, txC, Y_FLOOR + 1.31, tzC);
  add(gTrim, cBox(0.26, 0.038, 0.26, 0.006), M.dark, txC, Y_FLOOR + 1.465, tzC);
  boltRing(gTrim, txC, Y_FLOOR + 1.49, tzC, 0.095, 6, 0.008, 0.014, 'y', M.steel);
  add(gTrim, cyl(0.056, 0.056, 0.16, 12, 'y'), M.chrome, txC, Y_FLOOR + 0.955, tzC);
  for (var sx = -1; sx <= 1; sx += 2) {
    add(gTrim, cyl(0.044, 0.044, 0.22, 12, 'y'), M.hyd, txC + sx * 0.22, Y_FLOOR + 1.27, tzC);
    add(gTrim, cyl(0.022, 0.022, 0.16, 10, 'y'), M.chrome, txC + sx * 0.22, Y_FLOOR + 0.955, tzC);
  }
  add(gTrim, cBox(0.28, 0.15, 0.22, 0.006), M.base, txC - 0.24, Y_FLOOR + 1.24, tzC + 0.23);
  motor(gTrim, txC + 0.20, Y_FLOOR + 1.25, tzC + 0.24, 0.052, 0.18, 'x', M.hyd, M.dark);
  pipe(gTrim, [
    [txC - 0.12, Y_FLOOR + 1.28, tzC + 0.22],
    [txC - 0.04, Y_FLOOR + 1.36, tzC + 0.16],
    [txC, Y_FLOOR + 1.38, tzC + 0.10]
  ], 0.016, M.pipe, 12, 6, M.copper);
  // Safety light-curtain bars on +X entry & operator control stand
  for (var sz = -1; sz <= 1; sz += 2) {
    add(gTrim, cBox(0.032, 0.64, 0.036, 0.004), M.safe, txC + 0.43, Y_FLOOR + 0.76, tzC + sz * 0.34);
  }
  add(gTrim, cBox(0.14, 0.22, 0.075, 0.006), M.panel, txC + 0.44, Y_FLOOR + 0.78, tzC + 0.41);
  gauge(gTrim, txC + 0.12, Y_FLOOR + 1.24, tzC + 0.37, 'z', 1.0);
  parts.push({ id: 'trim', obj: gTrim, ex: [-0.65, 0, 0.85] });

  return parts;
};
