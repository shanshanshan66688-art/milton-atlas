window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.cast_alloy = function (THREE) {
  var parts = [];
  var FLOOR_Y = -0.92;
  var PI = Math.PI, HPI = PI * 0.5, cos = Math.cos, sin = Math.sin;

  function mat(col, met, rough, extra) {
    var o = { color: col, metalness: met, roughness: rough };
    if (extra) for (var k in extra) o[k] = extra[k];
    return new THREE.MeshStandardMaterial(o);
  }

  // Industrial foundry MeshStandardMaterial palette
  var M = {
    sd: mat(0x2c3239, 0.78, 0.42),
    sm: mat(0x505a65, 0.72, 0.38),
    sl: mat(0x909aa4, 0.84, 0.28),
    sb: mat(0x364f66, 0.46, 0.48),
    st: mat(0x2e565c, 0.44, 0.50),
    ci: mat(0x26292d, 0.64, 0.60),
    ab: mat(0xd8dfe6, 0.90, 0.22),
    ar: mat(0xb2bac2, 0.78, 0.36),
    as: mat(0x78828e, 0.76, 0.40),
    rf: mat(0xd0c4ae, 0.05, 0.88),
    rd: mat(0x9c8b74, 0.06, 0.90),
    ce: mat(0xebe6dc, 0.04, 0.76),
    fm: mat(0xd9ccb5, 0.06, 0.92),
    fp: mat(0x584d3f, 0.08, 0.96),
    gr: mat(0x1f2226, 0.32, 0.44),
    ml: mat(0xff7a1a, 0.32, 0.22, { emissive: 0xff4e00, emissiveIntensity: 1.15 }),
    ms: mat(0xffaa44, 0.52, 0.26, { emissive: 0xff6208, emissiveIntensity: 0.82, transparent: true, opacity: 0.72 }),
    br: mat(0xb8903e, 0.86, 0.28),
    cp: mat(0xb6653d, 0.84, 0.32),
    am: mat(0xc87b24, 0.34, 0.48),
    re: mat(0xa83228, 0.30, 0.48),
    gg: mat(0x38a85c, 0.20, 0.35, { emissive: 0x1d7a3a, emissiveIntensity: 0.7 }),
    ag: mat(0xe69824, 0.20, 0.35, { emissive: 0xcc6e00, emissiveIntensity: 0.65 }),
    hs: mat(0x222529, 0.16, 0.76),
    da: mat(0x615e5a, 0.18, 0.92, { flatShading: true }),
    dd: mat(0x3f3b37, 0.22, 0.90, { flatShading: true }),
    em: mat(0xe04812, 0.10, 0.80, { emissive: 0xff3800, emissiveIntensity: 1.0 }),
    bu: mat(0xdceeff, 0.10, 0.20, { emissive: 0x88ccff, emissiveIntensity: 0.35, transparent: true, opacity: 0.66 }),
    fw: mat(0xe8e5dc, 0.05, 0.90, { flatShading: true }),
    fr: mat(0x9e4b34, 0.14, 0.84, { flatShading: true }),
    fa: mat(0xc99636, 0.16, 0.80, { flatShading: true }),
    si: mat(0x55606e, 0.74, 0.34, { flatShading: true }),
    gl: mat(0xcce2ee, 0.15, 0.14, { transparent: true, opacity: 0.45 }),
    df: mat(0xe6e8e2, 0.05, 0.65)
  };

  function v3(x, y, z) { return new THREE.Vector3(x, y, z); }

  class ArcBendCurve extends THREE.Curve {
    constructor(rawPts, bendR) {
      super();
      var pts = rawPts.map(function (p) { return v3(p[0], p[1], p[2]); });
      var samples = [pts[0].clone()], r = bendR || 0.04;
      for (var j = 1; j < pts.length - 1; j++) {
        var pPrev = pts[j - 1], pCurr = pts[j], pNext = pts[j + 1];
        var vA = v3(0, 0, 0).subVectors(pPrev, pCurr);
        var vB = v3(0, 0, 0).subVectors(pNext, pCurr);
        var trim = Math.min(r, vA.length() * 0.45, vB.length() * 0.45);
        var q0 = pCurr.clone().addScaledVector(vA.normalize(), trim);
        var q2 = pCurr.clone().addScaledVector(vB.normalize(), trim);
        for (var s = 0; s <= 4; s++) {
          var u = s / 4, iu = 1 - u;
          samples.push(v3(
            iu * iu * q0.x + 2 * iu * u * pCurr.x + u * u * q2.x,
            iu * iu * q0.y + 2 * iu * u * pCurr.y + u * u * q2.y,
            iu * iu * q0.z + 2 * iu * u * pCurr.z + u * u * q2.z
          ));
        }
      }
      samples.push(pts[pts.length - 1].clone());
      this.samples = samples;
      this.cum = [0];
      var tot = 0;
      for (var k = 1; k < samples.length; k++) {
        tot += samples[k].distanceTo(samples[k - 1]);
        this.cum.push(tot);
      }
      this.totalLen = tot || 1;
    }
    getPoint(t, target) {
      var out = target || v3(0, 0, 0);
      var d = Math.max(0, Math.min(1, t)) * this.totalLen;
      var cum = this.cum, smp = this.samples;
      for (var i = 1; i < cum.length; i++) {
        if (d <= cum[i] || i === cum.length - 1) {
          return out.lerpVectors(smp[i - 1], smp[i], (d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1));
        }
      }
      return out.copy(smp[smp.length - 1]);
    }
  }

  class FlexCoilCurve extends THREE.Curve {
    constructor(p0, p1, p2, p3, sag) {
      super();
      this.p0 = v3(p0[0], p0[1], p0[2]);
      this.p1 = v3(p1[0], p1[1], p1[2]);
      this.p2 = v3(p2[0], p2[1], p2[2]);
      this.p3 = v3(p3[0], p3[1], p3[2]);
      this.sag = sag || 0;
    }
    getPoint(t, target) {
      var out = target || v3(0, 0, 0);
      var u = 1 - t, u2 = u * u, t2 = t * t;
      var a = u2 * u, b = 3 * u2 * t, c = 3 * u * t2, d = t2 * t;
      return out.set(
        a * this.p0.x + b * this.p1.x + c * this.p2.x + d * this.p3.x,
        a * this.p0.y + b * this.p1.y + c * this.p2.y + d * this.p3.y - sin(t * PI) * this.sag,
        a * this.p0.z + b * this.p1.z + c * this.p2.z + d * this.p3.z
      );
    }
  }

  class SpiralCoilCurve extends THREE.Curve {
    constructor(radius, width, turns) {
      super();
      this.r = radius; this.w = width; this.turns = turns;
    }
    getPoint(t, target) {
      var out = target || v3(0, 0, 0), a = t * PI * 2 * this.turns;
      return out.set(cos(a) * this.r, sin(a) * this.r, (t - 0.5) * this.w);
    }
  }

  function mkGrp(x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    if (x || y || z) g.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    return g;
  }

  function add(parent, geo, material, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(geo, material);
    if (x || y || z) m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    parent.add(m);
    return m;
  }

  function box(parent, w, h, d, material, x, y, z, rx, ry, rz) {
    return add(parent, new THREE.BoxGeometry(w, h, d), material, x, y, z, rx, ry, rz);
  }

  function cyl(parent, rt, rb, h, seg, material, x, y, z, rx, ry, rz) {
    return add(parent, new THREE.CylinderGeometry(rt, rb, h, seg || 14), material, x, y, z, rx, ry, rz);
  }

  function boxes(parent, arr) {
    for (var i = 0; i < arr.length; i++) {
      var b = arr[i];
      box(parent, b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9]);
    }
  }

  function cyls(parent, arr) {
    for (var i = 0; i < arr.length; i++) {
      var c = arr[i];
      cyl(parent, c[0], c[1], c[2], c[3], c[4], c[5], c[6], c[7], c[8], c[9], c[10]);
    }
  }

  function lathe(parent, pts, seg, material, x, y, z, rx, ry, rz) {
    var v = pts.map(function (p) { return new THREE.Vector2(p[0], p[1]); });
    return add(parent, new THREE.LatheGeometry(v, seg || 16), material, x, y, z, rx, ry, rz);
  }

  function bevelPlateGeo(w, h, d, rad, bev) {
    var r = Math.min(rad || 0.012, w * 0.45, h * 0.45);
    var b = Math.min(bev || 0.005, d * 0.35);
    var hw = w * 0.5 - b, hh = h * 0.5 - b;
    var s = new THREE.Shape();
    s.moveTo(-hw + r, -hh);
    s.lineTo(hw - r, -hh); s.quadraticCurveTo(hw, -hh, hw, -hh + r);
    s.lineTo(hw, hh - r); s.quadraticCurveTo(hw, hh, hw - r, hh);
    s.lineTo(-hw + r, hh); s.quadraticCurveTo(-hw, hh, -hw, hh - r);
    s.lineTo(-hw, -hh + r); s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    var g = new THREE.ExtrudeGeometry(s, {
      depth: Math.max(0.002, d - 2 * b),
      bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 1, curveSegments: 4
    });
    g.center();
    return g;
  }

  function octPlateGeo(rOut, rIn, depth, bev) {
    var b = bev || 0.005, s = new THREE.Shape();
    for (var i = 0; i < 8; i++) {
      var a = (i + 0.5) * PI / 4;
      var x = cos(a) * (rOut - b), y = sin(a) * (rOut - b);
      if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
    }
    s.closePath();
    if (rIn > 0) {
      var hole = new THREE.Path();
      for (var k = 0; k < 16; k++) {
        var ak = (k / 16) * PI * 2;
        if (k === 0) hole.moveTo(cos(ak) * rIn, sin(ak) * rIn);
        else hole.lineTo(cos(ak) * rIn, sin(ak) * rIn);
      }
      hole.closePath();
      s.holes.push(hole);
    }
    var g = new THREE.ExtrudeGeometry(s, {
      depth: Math.max(0.004, depth - 2 * b),
      bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 1, curveSegments: 6
    });
    g.center();
    return g;
  }

  function gussetGeo(w, h, thk) {
    var s = new THREE.Shape();
    s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(0, h); s.closePath();
    var g = new THREE.ExtrudeGeometry(s, { depth: thk, bevelEnabled: false });
    g.translate(0, 0, -thk * 0.5);
    return g;
  }

  var boltGeoCache = {};
  function hexBoltGeo(r, h) {
    var key = r.toFixed(4) + '_' + h.toFixed(4);
    if (!boltGeoCache[key]) boltGeoCache[key] = new THREE.CylinderGeometry(r, r, h, 6);
    return boltGeoCache[key];
  }

  function boltCircle(parent, count, rad, bR, bH, material, cx, cy, cz, axis) {
    var g = hexBoltGeo(bR, bH);
    for (var i = 0; i < count; i++) {
      var a = (i / count) * PI * 2, ca = cos(a) * rad, sa = sin(a) * rad;
      if (axis === 'x') add(parent, g, material, cx, cy + ca, cz + sa, 0, 0, HPI);
      else if (axis === 'z') add(parent, g, material, cx + ca, cy + sa, cz, HPI, 0, 0);
      else add(parent, g, material, cx + ca, cy, cz + sa);
    }
  }

  function iBeam(parent, len, h, w, t, material, x, y, z, rx, ry, rz) {
    var grp = mkGrp(x, y, z, rx, ry, rz);
    boxes(grp, [
      [w, t, len, material, 0, (h - t) * 0.5, 0],
      [w, t, len, material, 0, -(h - t) * 0.5, 0],
      [t, h - 2 * t, len, material, 0, 0, 0]
    ]);
    parent.add(grp);
    return grp;
  }

  function flangeRing(parent, rOut, rIn, thk, material, x, y, z, rx, ry, rz, nBolts, bMat) {
    var grp = mkGrp(x, y, z, rx, ry, rz);
    var s = new THREE.Shape();
    s.absarc(0, 0, rOut, 0, PI * 2, false);
    if (rIn > 0) {
      var p = new THREE.Path();
      p.absarc(0, 0, rIn, 0, PI * 2, true);
      s.holes.push(p);
    }
    var g = new THREE.ExtrudeGeometry(s, { depth: thk, bevelEnabled: false, curveSegments: 14 });
    g.rotateX(HPI); g.translate(0, thk * 0.5, 0);
    add(grp, g, material);
    if (nBolts) boltCircle(grp, nBolts, (rOut + rIn) * 0.52, Math.min(0.008, (rOut - rIn) * 0.22), thk * 1.6, bMat || M.sl, 0, 0, 0, 'y');
    parent.add(grp);
    return grp;
  }

  function pipeBent(parent, pts, rad, bendR, material, segs) {
    return add(parent, new THREE.TubeGeometry(new ArcBendCurve(pts, bendR), segs || 20, rad, 10, false), material);
  }

  function valveAsm(parent, sc, bodyMat, wheelMat, x, y, z, rx, ry, rz) {
    var g = mkGrp(x, y, z, rx, ry, rz);
    cyls(g, [
      [0.024 * sc, 0.024 * sc, 0.068 * sc, 10, bodyMat, 0, 0, 0, 0, 0, HPI],
      [0.032 * sc, 0.032 * sc, 0.01 * sc, 10, bodyMat, -0.032 * sc, 0, 0, 0, 0, HPI],
      [0.032 * sc, 0.032 * sc, 0.01 * sc, 10, bodyMat, 0.032 * sc, 0, 0, 0, 0, HPI],
      [0.016 * sc, 0.022 * sc, 0.045 * sc, 10, bodyMat, 0, 0.03 * sc, 0],
      [0.007 * sc, 0.007 * sc, 0.04 * sc, 8, M.sl, 0, 0.062 * sc, 0]
    ]);
    add(g, new THREE.TorusGeometry(0.036 * sc, 0.0055 * sc, 8, 14), wheelMat, 0, 0.08 * sc, 0, HPI, 0, 0);
    boxes(g, [
      [0.068 * sc, 0.006 * sc, 0.006 * sc, wheelMat, 0, 0.08 * sc, 0],
      [0.006 * sc, 0.006 * sc, 0.068 * sc, wheelMat, 0, 0.08 * sc, 0]
    ]);
    parent.add(g);
    return g;
  }

  function gaugeAsm(parent, r, x, y, z, rx, ry, rz) {
    var g = mkGrp(x, y, z, rx, ry, rz);
    cyls(g, [
      [r, r, r * 0.45, 12, M.sd, 0, 0, 0, HPI, 0, 0],
      [r * 0.86, r * 0.86, r * 0.08, 12, M.df, 0, 0, r * 0.21, HPI, 0, 0],
      [r * 0.14, r * 0.14, r * 0.1, 8, M.sd, 0, 0, r * 0.26, HPI, 0, 0],
      [r * 0.22, r * 0.22, r * 0.5, 8, M.br, 0, -r * 1.15, 0]
    ]);
    add(g, new THREE.TorusGeometry(r * 0.92, r * 0.09, 6, 12), M.br, 0, 0, r * 0.23);
    box(g, r * 0.65, r * 0.09, r * 0.05, M.re, r * 0.14, r * 0.14, r * 0.26, 0, 0, 0.72);
    parent.add(g);
    return g;
  }

  function louverPanel(parent, w, h, count, matFrame, x, y, z, ry) {
    var g = mkGrp(x, y, z, 0, ry, 0);
    box(g, w, h, 0.008, matFrame);
    var step = (h - 0.02) / count;
    for (var i = 0; i < count; i++) {
      box(g, w - 0.022, step * 0.55, 0.012, M.sd, 0, -h * 0.5 + 0.015 + (i + 0.5) * step, 0.004, 0.35, 0, 0);
    }
    parent.add(g);
    return g;
  }

  function toggleClamp(parent, sc, x, y, z, ry) {
    var g = mkGrp(x, y, z, 0, ry, 0);
    box(g, 0.028 * sc, 0.055 * sc, 0.018 * sc, M.sd, 0, 0, 0);
    box(g, 0.012 * sc, 0.062 * sc, 0.01 * sc, M.sl, 0, 0.022 * sc, 0.014 * sc, -0.22, 0, 0);
    cyl(g, 0.009 * sc, 0.009 * sc, 0.045 * sc, 8, M.re, 0, 0.055 * sc, 0.024 * sc, 0.4, 0, 0);
    parent.add(g);
    return g;
  }

  function granularHeapGeo(radX, radZ, height, seed, segR, rings) {
    var sr = segR || 14, nr = rings || 6, verts = [], idx = [];
    for (var j = 0; j <= nr; j++) {
      var v = j / nr, profile = Math.pow(1 - v, 0.78), yBase = sin(v * HPI) * height;
      for (var i = 0; i <= sr; i++) {
        var ang = (i / sr) * PI * 2;
        var n = sin(ang * 3.7 + seed * 1.9) * cos(v * 4.3 + seed * 2.7) * 0.55 + sin(ang * 7.1 - v * 5.3 + seed * 4.1) * 0.45;
        var r = Math.max(0.002, profile * (1 + (v > 0 && v < 1 ? n * 0.16 : 0)));
        verts.push(
          cos(ang) * radX * r,
          j === 0 ? 0 : Math.max(0.003, yBase + n * height * 0.18 * (1 - v * 0.4)),
          sin(ang) * radZ * r
        );
      }
    }
    var stride = sr + 1;
    for (var r0 = 0; r0 < nr; r0++) {
      for (var c0 = 0; c0 < sr; c0++) {
        var p00 = r0 * stride + c0, p10 = (r0 + 1) * stride + c0;
        idx.push(p00, p10, p00 + 1, p10, p10 + 1, p00 + 1);
      }
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts), 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  function castIngotGeo(len, wBot, wTop, h, notched) {
    var s = new THREE.Shape();
    s.moveTo(-wBot * 0.5, 0); s.lineTo(wBot * 0.5, 0); s.lineTo(wTop * 0.5, h);
    if (notched) {
      s.lineTo(wTop * 0.18, h); s.lineTo(wTop * 0.12, h * 0.84);
      s.lineTo(-wTop * 0.12, h * 0.84); s.lineTo(-wTop * 0.18, h);
    }
    s.lineTo(-wTop * 0.5, h); s.closePath();
    var g = new THREE.ExtrudeGeometry(s, {
      depth: len - 0.012, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.004, bevelSegments: 1
    });
    g.translate(0, 0, -(len - 0.012) * 0.5);
    return g;
  }

  function buildFoamTile(size, thk, withClip) {
    var grp = mkGrp(), half = size * 0.5;
    var gSide = bevelPlateGeo(size, thk, 0.016, 0.005, 0.003);
    var gGask = bevelPlateGeo(size + 0.012, thk * 0.84, 0.009, 0.003, 0.002);
    for (var s = 0; s < 4; s++) {
      var side = mkGrp(0, 0, 0, 0, s * HPI, 0);
      add(side, gSide, M.fm, 0, 0, half - 0.009, 0.12, 0, 0);
      add(side, gGask, M.ce, 0, 0, half + 0.002, 0.12, 0, 0);
      grp.add(side);
    }
    var inner = size - 0.028, nCells = 5, step = inner / nCells;
    box(grp, inner, thk * 0.62, inner, M.fp);
    var strutX = new THREE.BoxGeometry(inner, thk * 0.22, 0.0065);
    var strutZ = new THREE.BoxGeometry(0.0065, thk * 0.22, inner);
    var nodeGeo = new THREE.OctahedronGeometry(0.0075, 0);
    var poreGeo = new THREE.CylinderGeometry(step * 0.30, step * 0.24, thk * 0.24, 6);
    for (var face = -1; face <= 1; face += 2) {
      var fy = face * thk * 0.36;
      for (var k = 0; k <= nCells; k++) {
        var off = -inner * 0.5 + k * step;
        add(grp, strutX, M.fm, 0, fy, off, 0, k % 2 ? 0.03 : -0.03, 0);
        add(grp, strutZ, M.fm, off, fy, 0, 0, k % 2 ? -0.03 : 0.03, 0);
      }
      for (var ix = 0; ix < nCells; ix++) {
        for (var iz = 0; iz < nCells; iz++) {
          var px = -inner * 0.5 + (ix + 0.5) * step + ((ix * 7 + iz * 13) % 5 - 2) * 0.0022;
          var pz = -inner * 0.5 + (iz + 0.5) * step + ((ix * 11 + iz * 5) % 5 - 2) * 0.0022;
          add(grp, poreGeo, M.fp, px, fy + face * 0.002, pz, 0, (ix + iz) * 0.4, 0);
          if ((ix + iz) % 2 === 0) box(grp, step * 0.95, thk * 0.16, 0.0055, M.fm, px, fy + face * 0.006, pz, 0, ix % 2 ? 0.78 : -0.78, 0);
          add(grp, nodeGeo, M.fm, px + step * 0.42, fy + face * 0.005, pz + step * 0.42);
        }
      }
    }
    if (withClip) {
      var rOff = half + 0.008;
      for (var c = 0; c < 4; c++) {
        var cg = mkGrp(0, 0, 0, 0, c * HPI, 0);
        box(cg, size + 0.018, 0.007, 0.007, M.sl, 0, thk * 0.46, rOff);
        if (c % 2 === 0) {
          box(cg, 0.042, 0.048, 0.006, M.sl, 0, thk * 0.5 + 0.024, rOff);
          cyl(cg, 0.006, 0.006, 0.012, 8, M.sd, 0, thk * 0.5 + 0.034, rOff, HPI, 0, 0);
        }
        grp.add(cg);
      }
    }
    return grp;
  }

  // 1. INGOT: Cast aluminum ingot stack on steel stillage with strapping
  function buildIngot() {
    var g = mkGrp(-1.38, FLOOR_Y, 0.52);
    for (var r = -1; r <= 1; r++) {
      box(g, 0.07, 0.075, 0.70, M.sd, r * 0.30, 0.038, 0);
      box(g, 0.085, 0.012, 0.72, M.sm, r * 0.30, 0.006, 0);
    }
    for (var s = -1; s <= 1; s += 2) {
      box(g, 0.72, 0.018, 0.07, M.sm, 0, 0.084, s * 0.28);
      box(g, 0.72, 0.018, 0.06, M.am, 0, 0.084, s * 0.33);
    }
    box(g, 0.68, 0.016, 0.54, M.sd, 0, 0.082, 0);
    var gGus = gussetGeo(0.055, 0.07, 0.008);
    for (var cx = -1; cx <= 1; cx += 2) {
      for (var cz = -1; cz <= 1; cz += 2) {
        box(g, 0.028, 0.58, 0.028, M.sd, cx * 0.34, 0.34, cz * 0.33);
        box(g, 0.036, 0.014, 0.036, M.am, cx * 0.34, 0.635, cz * 0.33);
        add(g, gGus, M.sm, cx * 0.33, 0.09, cz * 0.32, 0, cx > 0 ? PI : 0, 0);
      }
    }
    var iGeo = castIngotGeo(0.60, 0.096, 0.076, 0.072, true), baseY = 0.092;
    for (var f = -1; f <= 1; f += 2) add(g, iGeo, M.ar, f * 0.22, baseY, 0);
    for (var ly = 0; ly < 5; ly++) {
      var yPos = baseY + 0.074 + ly * 0.074, rotY = (ly % 2 === 0) ? HPI : 0;
      for (var k = 0; k < 5; k++) {
        var off = (k - 2) * 0.114, mAl = ((ly + k) % 3 === 0) ? M.ab : M.ar;
        add(g, iGeo, mAl, rotY === 0 ? off : 0, yPos, rotY === 0 ? 0 : off, 0, rotY, 0);
      }
    }
    var topY = baseY + 0.074 + 5 * 0.074 + 0.004, bandH = topY - baseY, midY = baseY + bandH * 0.5;
    for (var b = -1; b <= 1; b += 2) {
      var bx = b * 0.18;
      boxes(g, [
        [0.022, 0.006, 0.625, M.sd, bx, topY, 0],
        [0.022, bandH, 0.006, M.sd, bx, midY, 0.31],
        [0.022, bandH, 0.006, M.sd, bx, midY, -0.31],
        [0.032, 0.014, 0.048, M.sl, bx, topY + 0.004, 0.04]
      ]);
      for (var sz = -1; sz <= 1; sz += 2) {
        box(g, 0.038, 0.012, 0.034, M.am, bx, topY + 0.002, sz * 0.30);
        box(g, 0.038, 0.034, 0.012, M.am, bx, topY - 0.012, sz * 0.314);
      }
    }
    return g;
  }

  // 2. MELTER: Central tower/hearth melting furnace with door and flue
  function buildMelter() {
    var g = mkGrp(-1.08, FLOOR_Y, -0.82);
    box(g, 1.16, 0.055, 1.04, M.sd, 0, 0.095, 0);
    for (var sx = -1; sx <= 1; sx += 2) {
      iBeam(g, 1.06, 0.08, 0.09, 0.014, M.sd, sx * 0.48, 0.04, 0);
      for (var sz = -1; sz <= 1; sz += 2) {
        box(g, 0.14, 0.018, 0.14, M.sm, sx * 0.50, 0.009, sz * 0.44);
        boltCircle(g, 4, 0.048, 0.007, 0.024, M.sl, sx * 0.50, 0.018, sz * 0.44, 'y');
      }
    }
    // Insulated hearth shell, recessed refractory throat, molten bath, crown frame, charging tower, tap-out spout, PLC box
    boxes(g, [
      [1.12, 0.86, 0.80, M.sb, 0, 0.55, -0.10],
      [0.26, 0.86, 0.20, M.sb, -0.43, 0.55, 0.40],
      [0.26, 0.86, 0.20, M.sb, 0.43, 0.55, 0.40],
      [0.62, 0.20, 0.20, M.sb, 0, 0.22, 0.40],
      [0.62, 0.24, 0.20, M.sb, 0, 0.86, 0.40],
      [0.56, 0.06, 0.22, M.rf, 0, 0.34, 0.39],
      [0.52, 0.04, 0.18, M.ml, 0, 0.38, 0.39],
      [0.06, 0.42, 0.20, M.rd, -0.27, 0.55, 0.39],
      [0.06, 0.42, 0.20, M.rd, 0.27, 0.55, 0.39],
      [0.56, 0.06, 0.20, M.rd, 0, 0.74, 0.39],
      [0.50, 0.36, 0.04, M.ml, 0, 0.54, 0.29],
      [1.20, 0.06, 0.06, M.sd, 0, 0.99, -0.50],
      [1.20, 0.06, 0.06, M.sd, 0, 0.99, 0.50],
      [0.06, 0.06, 1.06, M.sd, -0.57, 0.99, 0],
      [0.06, 0.06, 1.06, M.sd, 0.57, 0.99, 0],
      [0.58, 0.62, 0.56, M.sb, -0.22, 1.31, 0.02],
      [0.63, 0.042, 0.61, M.sd, -0.22, 1.12, 0.02],
      [0.63, 0.042, 0.61, M.sd, -0.22, 1.48, 0.02],
      [0.22, 0.16, 0.24, M.sd, 0.65, 0.52, 0.12],
      [0.20, 0.04, 0.18, M.rf, 0.66, 0.55, 0.12],
      [0.20, 0.08, 0.04, M.rf, 0.66, 0.60, 0.21],
      [0.20, 0.08, 0.04, M.rf, 0.66, 0.60, 0.03],
      [0.18, 0.022, 0.11, M.ml, 0.66, 0.58, 0.12],
      [0.12, 0.38, 0.30, M.st, -0.64, 0.62, -0.28]
    ]);
    add(g, bevelPlateGeo(0.68, 0.045, 0.14, 0.01, 0.005), M.ci, 0, 0.32, 0.54);

    // Buckstays
    var bPosX = [-0.57, -0.18, 0.18, 0.57];
    for (var bi = 0; bi < bPosX.length; bi++) {
      iBeam(g, 0.90, 0.065, 0.055, 0.011, M.sd, bPosX[bi], 0.56, -0.51, HPI, 0, 0);
      if (bi === 0 || bi === 3) iBeam(g, 0.90, 0.065, 0.055, 0.011, M.sd, bPosX[bi], 0.56, 0.51, HPI, 0, 0);
    }
    var bPosZ = [-0.32, 0.06, 0.38];
    for (var bz = 0; bz < bPosZ.length; bz++) {
      iBeam(g, 0.90, 0.06, 0.052, 0.011, M.sd, -0.57, 0.56, bPosZ[bz], HPI, 0, HPI);
      iBeam(g, 0.90, 0.06, 0.052, 0.011, M.sd, 0.57, 0.56, bPosZ[bz], HPI, 0, HPI);
    }

    // Pneumatic vertical-lift furnace door & gantry
    for (var dx = -1; dx <= 1; dx += 2) {
      box(g, 0.048, 1.32, 0.055, M.sd, dx * 0.35, 0.88, 0.53);
      box(g, 0.09, 0.024, 0.034, M.sd, dx * 0.38, 0.62, 0.55);
      cyls(g, [
        [0.026, 0.026, 0.56, 12, M.sm, dx * 0.42, 1.24, 0.54],
        [0.034, 0.034, 0.022, 10, M.sd, dx * 0.42, 0.96, 0.54],
        [0.034, 0.034, 0.022, 10, M.sd, dx * 0.42, 1.52, 0.54],
        [0.011, 0.011, 0.46, 8, M.sl, dx * 0.42, 0.82, 0.54]
      ]);
    }
    iBeam(g, 0.92, 0.07, 0.06, 0.011, M.sd, 0, 1.54, 0.53, 0, HPI, 0);
    var doorY = 0.72;
    add(g, bevelPlateGeo(0.64, 0.44, 0.085, 0.014, 0.008), M.ci, 0, doorY, 0.55);
    box(g, 0.56, 0.36, 0.035, M.rf, 0, doorY, 0.515);
    for (var dr = -1; dr <= 1; dr++) box(g, 0.58, 0.022, 0.022, M.sm, 0, doorY + dr * 0.11, 0.60);
    cyl(g, 0.042, 0.048, 0.032, 12, M.sd, 0.12, doorY + 0.02, 0.605, HPI, 0, 0);
    cyl(g, 0.024, 0.024, 0.016, 10, M.am, 0.12, doorY + 0.02, 0.624, HPI, 0, 0);
    box(g, 0.055, 0.014, 0.012, M.re, 0.16, doorY + 0.04, 0.632, 0, 0, 0.45);
    pipeBent(g, [[0.42, 1.50, 0.54], [0.42, 1.58, 0.54], [-0.42, 1.58, 0.54], [-0.42, 1.50, 0.54]], 0.008, 0.025, M.br, 18);

    // Charge hopper & hinged lid
    lathe(g, [[0.24, 0], [0.32, 0.18], [0.29, 0.18], [0.21, 0]], 4, M.sm, -0.22, 1.62, 0.02, 0, PI * 0.25, 0);
    add(g, bevelPlateGeo(0.46, 0.045, 0.46, 0.012, 0.006), M.sd, -0.22, 1.83, -0.02, -0.22, 0, 0);
    cyl(g, 0.028, 0.028, 0.09, 10, M.am, -0.22, 1.78, -0.28, 0, 0, HPI);

    // Regenerative burners on -X and +X hearth walls
    for (var bSide = -1; bSide <= 1; bSide += 2) {
      var bx = bSide * 0.60, bzPos = bSide < 0 ? 0.08 : -0.18;
      cyl(g, 0.095, 0.115, 0.12, 14, M.ci, bx + bSide * 0.03, 0.56, bzPos, 0, 0, HPI);
      flangeRing(g, 0.12, 0.07, 0.018, M.sd, bx + bSide * 0.09, 0.56, bzPos, 0, 0, HPI, 8, M.sl);
      cyl(g, 0.068, 0.068, 0.11, 12, M.sm, bx + bSide * 0.14, 0.56, bzPos, 0, 0, HPI);
      pipeBent(g, [[bx + bSide * 0.14, 0.62, bzPos], [bx + bSide * 0.14, 0.92, bzPos], [bx + bSide * 0.02, 0.92, bzPos - 0.16]], 0.026, 0.04, M.sl, 14);
      valveAsm(g, 0.85, M.br, M.re, bx + bSide * 0.14, 0.78, bzPos, 0, bSide > 0 ? 0 : PI, HPI);
      gaugeAsm(g, 0.026, bx + bSide * 0.14, 0.92, bzPos + 0.04);
    }

    // Tap-hole stopper lever & exhaust flue / recuperator / chimney stack
    var fx = -0.26, fz = -0.34, sx2 = fx + 0.44;
    cyls(g, [
      [0.012, 0.012, 0.28, 8, M.sl, 0.62, 0.72, 0.12, 0, 0, -0.25],
      [0.022, 0.014, 0.06, 10, M.ce, 0.58, 0.61, 0.12, 0, 0, -0.25],
      [0.018, 0.018, 0.06, 8, M.re, 0.66, 0.86, 0.12, 0, 0, -0.25],
      [0.145, 0.16, 0.42, 16, M.sm, fx, 1.18, fz],
      [0.155, 0.155, 0.52, 16, M.sd, fx + 0.22, 1.50, fz, 0, 0, HPI],
      [0.125, 0.138, 0.68, 16, M.sl, sx2, 1.84, fz],
      [0.01, 0.01, 0.14, 8, M.sl, sx2 + 0.19, 1.78, fz, 0, 0, HPI],
      [0.016, 0.016, 0.07, 10, M.ag, -0.64, 0.85, -0.34],
      [0.016, 0.016, 0.04, 10, M.gg, -0.64, 0.90, -0.34]
    ]);
    flangeRing(g, 0.185, 0.14, 0.022, M.sd, fx, 1.38, fz, 0, 0, 0, 10, M.sl);
    for (var rf = 0; rf < 5; rf++) cyl(g, 0.175, 0.175, 0.014, 16, M.sm, fx + 0.04 + rf * 0.095, 1.50, fz, 0, 0, HPI);
    flangeRing(g, 0.165, 0.125, 0.02, M.sd, sx2, 1.66, fz, 0, 0, 0, 8, M.sl);
    flangeRing(g, 0.16, 0.125, 0.02, M.sd, sx2, 2.02, fz, 0, 0, 0, 8, M.sl);
    boxes(g, [
      [0.075, 0.075, 0.09, M.sd, sx2 + 0.14, 1.78, fz],
      [0.016, 0.16, 0.024, M.re, sx2 + 0.22, 1.84, fz, 0, 0, -0.4],
      [0.36, 0.032, 0.032, M.sd, 0.0, 1.78, fz + 0.18, 0, -0.45, 0]
    ]);
    for (var wc = 0; wc < 4; wc++) {
      var wa = wc * HPI + PI * 0.25;
      cyl(g, 0.008, 0.008, 0.09, 6, M.sd, sx2 + cos(wa) * 0.11, 2.20, fz + sin(wa) * 0.11);
    }
    add(g, new THREE.ConeGeometry(0.185, 0.09, 16), M.sd, sx2, 2.26, fz);
    louverPanel(g, 0.20, 0.12, 5, M.sm, -0.705, 0.52, -0.28, -HPI);
    return g;
  }

  // 3. MASTER: Master alloys & additives (mini-ingots, rods, coil reel, 4 colored heaps)
  function buildMaster() {
    var g = mkGrp(-1.36, FLOOR_Y, 1.36);
    var tw = 0.86, th = 0.34, td = 0.58, deckY = th + 0.012;
    for (var lx = -1; lx <= 1; lx += 2) {
      for (var lz = -1; lz <= 1; lz += 2) {
        box(g, 0.036, th, 0.036, M.sd, lx * 0.39, th * 0.5, lz * 0.25);
        box(g, 0.062, 0.012, 0.062, M.sm, lx * 0.39, 0.006, lz * 0.25);
      }
    }
    add(g, bevelPlateGeo(tw, 0.024, td, 0.014, 0.005), M.sm, 0, th, 0);
    boxes(g, [
      [tw - 0.06, 0.018, td - 0.06, M.sd, 0, 0.10, 0],
      [tw, 0.032, 0.014, M.sd, 0, th + 0.02, -td * 0.5 + 0.007],
      [0.014, 0.032, td, M.sd, -tw * 0.5 + 0.007, th + 0.02, 0],
      [0.014, 0.032, td, M.sd, tw * 0.5 - 0.007, th + 0.02, 0],
      [0.045, 0.11, 0.08, M.sm, 0.20, 0.165, 0.005],
      [0.16, 0.026, 0.14, M.sd, -0.02, 0.122, 0.14],
      [0.14, 0.01, 0.12, M.sl, -0.02, 0.14, 0.14],
      [0.08, 0.022, 0.03, M.st, -0.02, 0.132, 0.22, -0.45, 0, 0]
    ]);

    // Mini-ingots (Al-Si20 on deck + Al-Mg on lower shelf)
    var miniGeo = castIngotGeo(0.21, 0.056, 0.044, 0.034, true);
    for (var ml = 0; ml < 2; ml++) {
      for (var mi = 0; mi < 3; mi++) {
        var my = deckY + ml * 0.035, mOff = (mi - 1) * 0.066;
        add(g, miniGeo, M.as, ml === 0 ? -0.28 + mOff : -0.28, my, ml === 0 ? 0.10 : 0.10 + mOff, 0, ml === 0 ? 0 : HPI, 0);
      }
    }
    for (var si = 0; si < 4; si++) {
      add(g, miniGeo, M.ab, -0.24 + (si % 2) * 0.075, 0.11 + Math.floor(si / 2) * 0.035, 0.02, 0, 0.1, 0);
    }

    // Extruded Al-Ti-B grain-refiner rods in V-cradle
    for (var vb = -1; vb <= 1; vb += 2) {
      box(g, 0.014, 0.055, 0.12, M.sd, -0.28 + vb * 0.10, deckY + 0.028, -0.15);
      box(g, 0.016, 0.045, 0.014, M.am, -0.28 + vb * 0.10, deckY + 0.055, -0.20, -0.35, 0, 0);
      box(g, 0.016, 0.045, 0.014, M.am, -0.28 + vb * 0.10, deckY + 0.055, -0.10, 0.35, 0, 0);
    }
    var rodGeo = new THREE.CylinderGeometry(0.0095, 0.0095, 0.30, 8);
    var rodOffsets = [[0, -0.028], [0, -0.009], [0, 0.009], [0, 0.028], [0.017, -0.019], [0.017, 0], [0.017, 0.019], [0.034, -0.009], [0.034, 0.009]];
    for (var ri = 0; ri < rodOffsets.length; ri++) {
      add(g, rodGeo, ri % 2 === 0 ? M.ar : M.ab, -0.28, deckY + 0.048 + rodOffsets[ri][0], -0.15 + rodOffsets[ri][1], 0, 0, HPI);
    }

    // Rod coil dispenser reel on lower shelf right bay
    cyl(g, 0.082, 0.082, 0.008, 14, M.sd, 0.20, 0.205, -0.03, HPI, 0, 0);
    cyl(g, 0.082, 0.082, 0.008, 14, M.sd, 0.20, 0.205, 0.04, HPI, 0, 0);
    add(g, new THREE.TubeGeometry(new SpiralCoilCurve(0.062, 0.054, 4), 48, 0.007, 6, false), M.ab, 0.20, 0.205, 0.005);

    // 4 color-coded additive & flux heaps in partitioned stainless bins
    var bins = [
      { x: 0.10, z: 0.12, mat: M.fw, seed: 1.3, h: 0.095, mode: 0 },
      { x: 0.30, z: 0.12, mat: M.fr, seed: 3.1, h: 0.090, mode: 1 },
      { x: 0.30, z: -0.12, mat: M.fa, seed: 5.7, h: 0.088, mode: 2 },
      { x: 0.10, z: -0.12, mat: M.si, seed: 8.2, h: 0.080, mode: 3 }
    ];
    var tabGeo = new THREE.CylinderGeometry(0.013, 0.013, 0.009, 8);
    var briqGeo = new THREE.DodecahedronGeometry(0.015, 0);
    var chipGeo = new THREE.OctahedronGeometry(0.014, 0);
    for (var bi = 0; bi < bins.length; bi++) {
      var b = bins[bi], bw = 0.175, bd = 0.19, bh = 0.048;
      boxes(g, [
        [bw, 0.008, bd, M.sl, b.x, deckY + 0.004, b.z],
        [bw, bh, 0.008, M.sl, b.x, deckY + bh * 0.5, b.z - bd * 0.5 + 0.004],
        [bw, bh, 0.008, M.sl, b.x, deckY + bh * 0.5, b.z + bd * 0.5 - 0.004],
        [0.008, bh, bd, M.sl, b.x - bw * 0.5 + 0.004, deckY + bh * 0.5, b.z],
        [0.008, bh, bd, M.sl, b.x + bw * 0.5 - 0.004, deckY + bh * 0.5, b.z]
      ]);
      add(g, granularHeapGeo(bw * 0.43, bd * 0.43, b.h, b.seed, 12, 5), b.mat, b.x, deckY + 0.008, b.z);
      for (var p = 0; p < 4; p++) {
        var pa = p * 1.55 + b.seed, px = b.x + cos(pa) * 0.036, pz = b.z + sin(pa) * 0.038, py = deckY + b.h * 0.62 + (p % 2) * 0.012;
        if (b.mode === 0) add(g, tabGeo, M.ce, px, py, pz, 0.35, pa, 0.25);
        else if (b.mode === 1) add(g, briqGeo, M.fr, px, py, pz, pa, pa * 0.5, 0);
        else if (b.mode === 2) add(g, tabGeo, M.fa, px, py, pz, 0.5, pa, 0.4);
        else add(g, chipGeo, M.si, px, py, pz, pa, pa * 0.7, 0.3);
      }
    }
    // Hand charging scoop on deck
    add(g, new THREE.CylinderGeometry(0.024, 0.02, 0.09, 10, 1, true, 0, PI), M.sl, -0.06, deckY + 0.022, 0.14, HPI, 0, 0.2);
    cyl(g, 0.006, 0.006, 0.09, 6, M.am, -0.06, deckY + 0.022, 0.22, HPI, 0, 0);
    return g;
  }

  // 4. LADLE: Refractory-lined transfer ladle & heavy forklift cradle
  function buildLadle() {
    var g = mkGrp(0.08, FLOOR_Y, 0.44);
    boxes(g, [
      [0.80, 0.055, 0.06, M.sd, 0, 0.028, -0.37],
      [0.80, 0.055, 0.06, M.sd, 0, 0.028, 0.37],
      [0.06, 0.055, 0.70, M.sd, -0.37, 0.028, 0],
      [0.06, 0.055, 0.70, M.sd, 0.37, 0.028, 0],
      [0.72, 0.022, 0.46, M.sd, 0, 0.122, 0],
      [0.08, 0.12, 0.12, M.ci, 0.42, 0.54, 0]
    ]);
    for (var fp = -1; fp <= 1; fp += 2) {
      var px = fp * 0.21;
      boxes(g, [
        [0.15, 0.014, 0.78, M.sm, px, 0.007, 0],
        [0.15, 0.014, 0.78, M.sm, px, 0.105, 0],
        [0.014, 0.105, 0.78, M.sd, px - 0.068, 0.056, 0],
        [0.014, 0.105, 0.78, M.sd, px + 0.068, 0.056, 0]
      ]);
      for (var fz = -1; fz <= 1; fz += 2) {
        boxes(g, [
          [0.17, 0.018, 0.022, M.am, px, 0.114, fz * 0.39],
          [0.018, 0.12, 0.022, M.am, px - 0.078, 0.06, fz * 0.39],
          [0.018, 0.12, 0.022, M.am, px + 0.078, 0.06, fz * 0.39]
        ]);
      }
    }
    var bmpGeo = bevelPlateGeo(0.08, 0.12, 0.08, 0.012, 0.005);
    for (var bx = -1; bx <= 1; bx += 2) {
      for (var bz = -1; bz <= 1; bz += 2) add(g, bmpGeo, M.am, bx * 0.37, 0.065, bz * 0.36);
    }

    // Twin A-frame trunnion pedestals & tilt gearbox
    var pGus = gussetGeo(0.09, 0.28, 0.014);
    for (var ts = -1; ts <= 1; ts += 2) {
      var tx = ts * 0.365;
      box(g, 0.055, 0.42, 0.14, M.sd, tx, 0.33, 0);
      add(g, pGus, M.sm, tx, 0.13, 0.07, 0, -HPI, 0);
      add(g, pGus, M.sm, tx, 0.13, -0.07, 0, HPI, 0);
      cyl(g, 0.048, 0.048, 0.065, 12, M.ci, tx, 0.54, 0, 0, 0, HPI);
      box(g, 0.06, 0.032, 0.13, M.ci, tx, 0.555, 0);
      boltCircle(g, 2, 0.045, 0.007, 0.03, M.sl, tx, 0.58, 0, 'y');
      box(g, 0.04, 0.14, 0.14, M.sd, ts * 0.30, 0.54, 0);
      box(g, 0.022, 0.075, 0.065, M.am, ts * 0.338, 0.76, 0);
    }
    cyls(g, [
      [0.045, 0.045, 0.09, 12, M.sm, 0.42, 0.47, 0, HPI, 0, 0],
      [0.011, 0.011, 0.08, 8, M.sl, 0.42, 0.47, 0.07, HPI, 0, 0],
      [0.01, 0.01, 0.045, 8, M.sd, 0.495, 0.47, 0.13, HPI, 0, 0],
      [0.034, 0.034, 0.80, 12, M.sl, 0, 0.54, 0, 0, 0, HPI],
      [0.236, 0.228, 0.032, 16, M.ml, 0, 0.278, 0]
    ]);
    add(g, new THREE.TorusGeometry(0.082, 0.011, 8, 16), M.re, 0.42, 0.47, 0.105);
    for (var sp = 0; sp < 4; sp++) box(g, 0.155, 0.011, 0.011, M.sd, 0.42, 0.47, 0.105, 0, 0, sp * PI * 0.25);
    toggleClamp(g, 1.1, -0.37, 0.46, 0.08, 0);

    // Tapered steel ladle shell, refractory liner & molten vortex meniscus
    lathe(g, [[0.002, 0.18], [0.255, 0.18], [0.275, 0.21], [0.328, 0.78], [0.345, 0.78], [0.345, 0.805], [0.295, 0.805], [0.295, 0.76], [0.242, 0.24], [0.002, 0.24]], 16, M.sm);
    lathe(g, [[0.002, 0.245], [0.245, 0.245], [0.298, 0.77], [0.322, 0.77], [0.322, 0.81], [0.286, 0.81], [0.232, 0.26], [0.002, 0.26]], 16, M.rf);
    lathe(g, [[0.033, 0.550], [0.282, 0.626], [0.284, 0.642], [0.220, 0.635], [0.145, 0.622], [0.082, 0.602], [0.046, 0.576], [0.033, 0.562], [0.033, 0.550]], 16, M.ms);

    var bandY = [0.28, 0.52, 0.72], bandR = [0.288, 0.312, 0.332];
    for (var b = 0; b < 3; b++) cyl(g, bandR[b], bandR[b] - 0.003, 0.036, 16, M.sd, 0, bandY[b], 0);
    for (var vr = 0; vr < 8; vr++) {
      var va = vr * PI * 0.25 + PI * 0.125;
      box(g, 0.016, 0.54, 0.022, M.sd, cos(va) * 0.306, 0.50, sin(va) * 0.306, 0, -va, -0.09);
    }
    boltCircle(g, 12, 0.332, 0.007, 0.02, M.sl, 0, 0.808, 0, 'y');

    // Angled refractory pouring spout
    var spGrp = mkGrp(0, 0.75, 0, 0, 0.62, 0);
    boxes(spGrp, [
      [0.16, 0.09, 0.14, M.sd, 0.34, -0.02, 0, 0, 0, -0.18],
      [0.15, 0.028, 0.10, M.rf, 0.35, 0.015, 0, 0, 0, -0.18],
      [0.15, 0.055, 0.024, M.rf, 0.35, 0.032, 0.052, 0, 0, -0.18],
      [0.15, 0.055, 0.024, M.rf, 0.35, 0.032, -0.052, 0, 0, -0.18]
    ]);
    g.add(spGrp);
    return g;
  }

  // 5. DEGAS: Rotary degassing machine with graphite rotor in molten aluminum
  function buildDegas() {
    var g = mkGrp(0.08, FLOOR_Y, -0.32);
    add(g, bevelPlateGeo(0.52, 0.045, 0.50, 0.02, 0.006), M.sd, 0, 0.022, 0);
    for (var ax = -1; ax <= 1; ax += 2) {
      for (var az = -1; az <= 1; az += 2) add(g, hexBoltGeo(0.011, 0.032), M.sl, ax * 0.21, 0.052, az * 0.20);
    }
    var mGus = gussetGeo(0.12, 0.20, 0.014);
    for (var mg = 0; mg < 4; mg++) {
      var gg = mkGrp(0, 0, 0, 0, mg * HPI, 0);
      add(gg, mGus, M.sm, 0.11, 0.044, 0);
      g.add(gg);
    }
    add(g, bevelPlateGeo(0.28, 0.035, 0.28, 0.012, 0.005), M.sd, 0, 1.885, 0);
    boxes(g, [
      [0.22, 1.84, 0.22, M.sm, 0, 0.96, 0],
      [0.10, 0.036, 0.055, M.sd, -0.12, 1.56, 0],
      [0.14, 0.44, 0.24, M.st, 0.18, 0.88, -0.02],
      [0.28, 0.24, 0.16, M.sd, 0, 1.52, 0.12],
      [0.17, 0.13, 0.68, M.sb, 0, 1.52, 0.46],
      [0.06, 0.06, 0.05, M.st, 0.105, 1.70, 0.44]
    ]);
    for (var gr = -1; gr <= 1; gr += 2) {
      cyl(g, 0.016, 0.016, 1.74, 10, M.sl, gr * 0.078, 0.96, 0.135);
      box(g, 0.046, 0.042, 0.065, M.sd, gr * 0.078, 0.11, 0.125);
      box(g, 0.046, 0.042, 0.065, M.sd, gr * 0.078, 1.82, 0.125);
      cyl(g, 0.028, 0.028, 0.09, 10, M.ci, gr * 0.078, 1.60, 0.135);
      cyl(g, 0.028, 0.028, 0.09, 10, M.ci, gr * 0.078, 1.44, 0.135);
      cyl(g, 0.012, 0.012, 0.54, 8, M.sl, gr * 0.14, 1.19, 0.76);
      cyl(g, 0.022, 0.022, 0.04, 8, M.sd, gr * 0.14, 0.93, 0.76);
    }
    var boomGus = gussetGeo(0.24, 0.15, 0.016);
    add(g, boomGus, M.sd, -0.075, 1.38, 0.20, 0, -HPI, 0);
    add(g, boomGus, M.sd, 0.075, 1.38, 0.20, 0, -HPI, 0);

    // Lift cylinder, rotameter, motor, turret, splash shield, graphite shaft & ceramic sleeve
    cyls(g, [
      [0.036, 0.036, 1.05, 12, M.sb, -0.16, 0.68, 0],
      [0.045, 0.045, 0.025, 12, M.sd, -0.16, 0.16, 0],
      [0.045, 0.045, 0.025, 12, M.sd, -0.16, 1.20, 0],
      [0.015, 0.015, 0.44, 10, M.sl, -0.16, 1.40, 0],
      [0.014, 0.014, 0.16, 10, M.gl, 0.265, 0.96, 0.04],
      [0.018, 0.018, 0.024, 10, M.br, 0.265, 1.045, 0.04],
      [0.018, 0.018, 0.024, 10, M.br, 0.265, 0.875, 0.04],
      [0.015, 0.015, 0.045, 10, M.gg, 0.18, 1.125, -0.06],
      [0.088, 0.088, 0.22, 14, M.sd, 0, 1.70, 0.44],
      [0.092, 0.084, 0.05, 14, M.sm, 0, 1.825, 0.44],
      [0.064, 0.064, 0.16, 14, M.ci, 0, 1.45, 0.76],
      [0.026, 0.032, 0.075, 12, M.br, 0, 1.62, 0.76],
      [0.018, 0.018, 0.045, 10, M.sl, 0, 1.67, 0.76],
      [0.34, 0.35, 0.042, 16, M.sm, 0, 0.895, 0.76],
      [0.31, 0.31, 0.025, 16, M.rf, 0, 0.868, 0.76],
      [0.055, 0.062, 0.065, 12, M.ce, 0, 0.91, 0.76],
      [0.038, 0.032, 0.09, 12, M.sl, 0, 1.32, 0.76],
      [0.021, 0.021, 0.88, 14, M.gr, 0, 0.86, 0.76],
      [0.029, 0.027, 0.17, 12, M.ce, 0, 0.76, 0.76],
      [0.034, 0.030, 0.038, 12, M.gr, 0, 0.445, 0.76]
    ]);
    louverPanel(g, 0.16, 0.11, 4, M.sm, 0.252, 0.74, -0.02, HPI);
    add(g, new THREE.SphereGeometry(0.009, 8, 8), M.re, 0.265, 0.98, 0.04);
    gaugeAsm(g, 0.026, 0.255, 0.99, -0.06, 0, HPI, 0);
    valveAsm(g, 0.75, M.br, M.am, 0.21, 1.14, 0.04);
    flangeRing(g, 0.085, 0.045, 0.018, M.sd, 0, 1.38, 0.76, 0, 0, 0, 6, M.sl);

    for (var mf = 0; mf < 10; mf++) {
      var ma = (mf / 10) * PI * 2;
      box(g, 0.008, 0.19, 0.02, M.sm, cos(ma) * 0.092, 1.70, 0.44 + sin(ma) * 0.092, 0, -ma, 0);
    }
    var beltShape = new THREE.Shape();
    beltShape.absarc(0, 0.44, 0.105, PI, PI * 2, false);
    beltShape.absarc(0, 0.76, 0.082, 0, PI, false);
    beltShape.closePath();
    var beltGeo = new THREE.ExtrudeGeometry(beltShape, { depth: 0.085, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 1, curveSegments: 10 });
    beltGeo.rotateX(HPI);
    add(g, beltGeo, M.am, 0, 1.565, 0);

    add(g, new THREE.TubeGeometry(new FlexCoilCurve([0.21, 1.18, 0.04], [0.24, 1.68, 0.18], [0.16, 1.86, 0.56], [0, 1.69, 0.76], -0.04), 22, 0.012, 8, false), M.hs);

    // Fluted graphite gas-dispersion impeller head & spiraling argon bubble plume
    lathe(g, [[0.002, 0.34], [0.074, 0.34], [0.088, 0.358], [0.088, 0.415], [0.072, 0.432], [0.002, 0.432]], 16, M.gr, 0, 0, 0.76);
    for (var rv = 0; rv < 8; rv++) {
      var ra = (rv / 8) * PI * 2;
      box(g, 0.018, 0.072, 0.032, M.gr, cos(ra) * 0.084, 0.386, 0.76 + sin(ra) * 0.084, 0, -ra + 0.25, 0);
      cyl(g, 0.007, 0.007, 0.016, 6, M.sd, cos(ra + 0.39) * 0.086, 0.382, 0.76 + sin(ra + 0.39) * 0.086, 0, -ra - 0.39, HPI);
    }
    var bubGeo = new THREE.IcosahedronGeometry(0.0095, 0);
    for (var bi = 0; bi < 14; bi++) {
      var bt = bi / 14, ba = bt * PI * 5.2, br = 0.055 + bt * 0.088, bs = 0.75 + (bi % 3) * 0.28;
      var bm = add(g, bubGeo, M.bu, cos(ba) * br, 0.442 + bt * 0.092, 0.76 + sin(ba) * br);
      bm.scale.set(bs, bs, bs);
    }
    return g;
  }

  // 6. DROSS: Cast-steel dross skimming bin, craggy dross & perforated rake
  function buildDross() {
    var g = mkGrp(-0.44, FLOOR_Y, 1.36);
    for (var sk = -1; sk <= 1; sk += 2) {
      box(g, 0.07, 0.068, 0.52, M.sd, sk * 0.21, 0.034, 0);
      box(g, 0.09, 0.012, 0.54, M.sm, sk * 0.21, 0.006, 0);
      cyl(g, 0.024, 0.024, 0.065, 10, M.am, sk * 0.32, 0.22, 0, 0, 0, HPI);
      add(g, new THREE.TorusGeometry(0.032, 0.008, 6, 12, PI), M.am, sk * 0.30, 0.365, -0.14, 0, HPI, 0);
    }
    boxes(g, [
      [0.48, 0.02, 0.42, M.ci, 0, 0.075, 0],
      [0.54, 0.27, 0.028, M.ci, 0, 0.21, -0.23, -0.18, 0, 0],
      [0.56, 0.28, 0.028, M.ci, 0, 0.21, 0.24, 0.26, 0, 0],
      [0.028, 0.27, 0.52, M.ci, -0.275, 0.21, 0.005, 0, 0, 0.16],
      [0.028, 0.27, 0.52, M.ci, 0.275, 0.21, 0.005, 0, 0, -0.16],
      [0.62, 0.024, 0.044, M.sd, 0, 0.345, -0.26],
      [0.62, 0.024, 0.052, M.sd, 0, 0.342, 0.285],
      [0.044, 0.024, 0.56, M.sd, -0.30, 0.345, 0.012],
      [0.044, 0.024, 0.56, M.sd, 0.30, 0.345, 0.012]
    ]);
    var dGus = gussetGeo(0.052, 0.22, 0.014);
    for (var rx = -1; rx <= 1; rx++) {
      add(g, dGus, M.sd, rx * 0.18, 0.09, -0.245, 0, HPI, 0);
      add(g, dGus, M.sd, rx * 0.18, 0.09, 0.255, 0, -HPI, 0);
    }
    for (var rz = -1; rz <= 1; rz += 2) {
      add(g, dGus, M.sd, -0.285, 0.09, rz * 0.14, 0, PI, 0);
      add(g, dGus, M.sd, 0.285, 0.09, rz * 0.14, 0, 0, 0);
    }

    // Oxidized dross crust, chunks & hot embers
    add(g, granularHeapGeo(0.24, 0.21, 0.24, 2.4, 14, 6), M.da, -0.02, 0.14, -0.01);
    add(g, granularHeapGeo(0.16, 0.15, 0.17, 6.8, 10, 4), M.dd, 0.09, 0.15, 0.06);
    var chunkGeo = new THREE.DodecahedronGeometry(0.048, 0);
    var chunkSpecs = [
      [-0.12, 0.32, -0.07, 1.1, 0.65, 0.9, M.da], [0.04, 0.36, -0.04, 1.3, 0.72, 1.0, M.dd],
      [0.14, 0.30, 0.09, 0.95, 0.60, 1.1, M.da], [-0.08, 0.33, 0.11, 1.0, 0.58, 0.85, M.dd],
      [0.01, 0.39, 0.03, 0.85, 0.55, 0.9, M.da], [-0.16, 0.28, 0.04, 0.80, 0.52, 0.75, M.da],
      [0.12, 0.31, -0.10, 0.90, 0.58, 0.8, M.dd]
    ];
    for (var ck = 0; ck < chunkSpecs.length; ck++) {
      var cs = chunkSpecs[ck];
      var cm = add(g, chunkGeo, cs[6], cs[0], cs[1], cs[2], ck * 0.7, ck * 1.1, ck * 0.4);
      cm.scale.set(cs[3], cs[4], cs[5]);
    }
    var embGeo = new THREE.OctahedronGeometry(0.022, 0);
    var embPts = [[-0.04, 0.355, 0.02], [0.07, 0.34, -0.02], [-0.10, 0.31, 0.06], [0.02, 0.36, 0.08]];
    for (var ei = 0; ei < embPts.length; ei++) {
      var em = add(g, embGeo, M.em, embPts[ei][0], embPts[ei][1], embPts[ei][2], ei, ei * 0.8, 0);
      em.scale.set(1.2, 0.55, 0.95);
    }

    // Perforated foundry skimming paddle/rake
    var rake = mkGrp(0.02, 0.42, 0.08, 0.10, -0.58, 0.24);
    cyl(rake, 0.011, 0.011, 0.52, 8, M.sm, 0.06, 0, 0, 0, 0, HPI);
    add(rake, new THREE.TorusGeometry(0.028, 0.007, 6, 12), M.re, 0.33, 0, 0, HPI, 0, 0);
    add(rake, bevelPlateGeo(0.14, 0.012, 0.11, 0.018, 0.003), M.ci, -0.22, -0.015, 0, 0, 0, 0.35);
    for (var hx = -1; hx <= 1; hx++) {
      for (var hz = -1; hz <= 1; hz += 2) {
        cyl(rake, 0.012, 0.012, 0.016, 8, M.dd, -0.22 + hx * 0.036, -0.015 + hx * 0.012, hz * 0.024, 0, 0, 0.35);
      }
    }
    g.add(rake);
    return g;
  }

  // 7. SAMPLE: Spectrometer chill mold, OES discs & tensile test-bar mold
  function buildSample() {
    var g = mkGrp(0.52, FLOOR_Y, 1.36);
    var bw = 0.82, bh = 0.30, bd = 0.54, topY = bh + 0.012, padY = topY + 0.012;
    for (var lx = -1; lx <= 1; lx += 2) {
      for (var lz = -1; lz <= 1; lz += 2) {
        box(g, 0.034, bh, 0.034, M.sd, lx * 0.37, bh * 0.5, lz * 0.23);
        box(g, 0.056, 0.012, 0.056, M.sm, lx * 0.37, 0.006, lz * 0.23);
      }
    }
    add(g, bevelPlateGeo(bw, 0.024, bd, 0.014, 0.005), M.sm, 0, bh, 0);
    boxes(g, [
      [bw - 0.06, 0.016, bd - 0.06, M.sd, 0, 0.09, 0],
      [0.37, 0.012, 0.46, M.rf, -0.20, topY + 0.006, 0],
      [0.37, 0.01, 0.46, M.sl, 0.20, topY + 0.005, 0]
    ]);

    // Hinged copper-chill spectrometer coin book-mold (cracked open)
    var bmGrp = mkGrp(-0.23, padY, -0.09);
    boxes(bmGrp, [
      [0.20, 0.018, 0.16, M.sd, 0, 0.009, 0],
      [0.13, 0.12, 0.044, M.cp, -0.01, 0.08, -0.03],
      [0.016, 0.048, 0.01, M.sd, -0.01, 0.115, -0.006]
    ]);
    cyls(bmGrp, [
      [0.014, 0.014, 0.15, 10, M.sl, -0.08, 0.09, -0.055],
      [0.036, 0.036, 0.01, 14, M.sd, -0.01, 0.068, -0.006, HPI, 0, 0],
      [0.03, 0.012, 0.032, 12, M.ci, -0.01, 0.155, -0.018]
    ]);
    var bmDoor = mkGrp(-0.08, 0.08, -0.005, 0, -0.46, 0);
    box(bmDoor, 0.13, 0.12, 0.044, M.cp, 0.07, 0, 0.024);
    for (var cf = -2; cf <= 2; cf++) {
      box(bmGrp, 0.01, 0.11, 0.016, M.cp, -0.01 + cf * 0.024, 0.08, -0.058);
      box(bmDoor, 0.01, 0.11, 0.016, M.cp, 0.07 + cf * 0.024, 0, 0.052);
    }
    cyl(bmDoor, 0.036, 0.036, 0.01, 14, M.sd, 0.07, -0.012, 0.001, HPI, 0, 0);
    cyl(bmDoor, 0.009, 0.009, 0.075, 8, M.re, 0.16, 0, 0.028, 0, 0, HPI);
    bmGrp.add(bmDoor);
    g.add(bmGrp);

    // Two cast aluminum OES spectrometer discs
    cyl(g, 0.052, 0.054, 0.018, 16, M.ab, -0.28, padY + 0.009, 0.13);
    for (var sp = 0; sp < 4; sp++) {
      var sa = sp * 1.45 + 0.3;
      cyl(g, 0.0075, 0.0075, 0.003, 8, M.ci, -0.28 + cos(sa) * 0.026, padY + 0.019, 0.13 + sin(sa) * 0.026);
    }
    var mush = mkGrp(-0.12, padY + 0.018, 0.13, 0, 0, -0.22);
    cyl(mush, 0.048, 0.050, 0.016, 16, M.ar);
    cyl(mush, 0.018, 0.013, 0.046, 12, M.ar, 0, 0.03, 0);
    g.add(mush);

    // Split cast-iron tensile test-bar permanent mold
    var tmGrp = mkGrp(0.18, padY, -0.09);
    var dieGeo = bevelPlateGeo(0.28, 0.115, 0.048, 0.008, 0.004);
    for (var dh = -1; dh <= 1; dh += 2) {
      add(tmGrp, dieGeo, M.ci, 0, 0.058, dh * 0.028);
      for (var tr = -2; tr <= 2; tr++) box(tmGrp, 0.014, 0.10, 0.014, M.sd, tr * 0.055, 0.058, dh * 0.056);
      cyl(tmGrp, 0.007, 0.007, 0.11, 8, M.br, dh * 0.11, 0.032, 0, HPI, 0, 0);
      cyl(tmGrp, 0.007, 0.007, 0.11, 8, M.br, dh * 0.11, 0.088, 0, HPI, 0, 0);
    }
    cyls(tmGrp, [
      [0.032, 0.014, 0.046, 12, M.ci, 0, 0.138, 0],
      [0.012, 0.012, 0.036, 10, M.sm, -0.095, 0.132, 0],
      [0.012, 0.012, 0.036, 10, M.sm, 0.095, 0.132, 0],
      [0.008, 0.008, 0.07, 8, M.sl, 0.155, 0.058, 0.09, HPI, 0, 0],
      [0.008, 0.008, 0.068, 8, M.re, 0.155, 0.058, 0.125, 0, 0, HPI]
    ]);
    box(tmGrp, 0.032, 0.028, 0.145, M.sm, 0.155, 0.058, 0);
    g.add(tmGrp);

    // Dog-bone tensile test bar on brass V-blocks + hand sampling dipper on lower shelf
    lathe(g, [[0.002, -0.115], [0.018, -0.115], [0.018, -0.068], [0.014, -0.056], [0.0095, -0.044], [0.0095, 0.044], [0.014, 0.056], [0.018, 0.068], [0.018, 0.115], [0.002, 0.115]], 14, M.ab, 0.18, padY + 0.036, 0.12, 0, 0, HPI);
    for (var vb = -1; vb <= 1; vb += 2) box(g, 0.022, 0.024, 0.042, M.br, 0.18 + vb * 0.088, padY + 0.012, 0.12);

    var dip = mkGrp(0.04, 0.125, 0.04, 0, 0.25, 0);
    add(dip, new THREE.SphereGeometry(0.042, 12, 8, 0, PI * 2, HPI, HPI), M.rd, -0.14, 0.026, 0);
    cyl(dip, 0.007, 0.007, 0.30, 8, M.sm, 0.04, 0.026, 0, 0, 0, HPI);
    cyl(dip, 0.013, 0.013, 0.095, 8, M.am, 0.22, 0.026, 0, 0, 0, HPI);
    g.add(dip);
    return g;
  }

  // 8. HOLDING: Machine-side holding furnace with charging/filter well
  function buildHolding() {
    var g = mkGrp(1.28, FLOOR_Y, -0.44);
    for (var fs = -1; fs <= 1; fs += 2) {
      iBeam(g, 0.92, 0.075, 0.085, 0.014, M.sd, fs * 0.34, 0.038, 0);
      for (var fz = -1; fz <= 1; fz += 2) {
        box(g, 0.12, 0.016, 0.12, M.sm, fs * 0.36, 0.008, fz * 0.38);
        boltCircle(g, 4, 0.04, 0.006, 0.02, M.sl, fs * 0.36, 0.016, fz * 0.38, 'y');
      }
      box(g, 0.06, 0.12, 0.09, M.ci, fs * 0.18, 0.86, -0.46);
      cyl(g, 0.014, 0.014, 0.09, 8, M.sl, fs * 0.18, 0.90, -0.49, 0, 0, HPI);
      var hx = fs * 0.27, hz = -0.18;
      box(g, 0.085, 0.07, 0.085, M.sd, hx, 0.98, hz);
      cyl(g, 0.018, 0.022, 0.045, 10, M.ce, hx, 1.03, hz);
      pipeBent(g, [[hx, 1.02, hz - 0.03], [hx, 1.04, -0.48], [hx, 0.92, -0.54]], 0.012, 0.025, M.hs, 14);
    }

    // Octagonal ribbed body, refractory liner, molten bath, bands & hinged lid
    add(g, octPlateGeo(0.50, 0, 0.045, 0.006), M.sd, 0, 0.095, 0, HPI, 0, 0);
    add(g, octPlateGeo(0.48, 0.35, 0.74, 0.008), M.sb, 0, 0.48, 0, HPI, 0, 0);
    add(g, octPlateGeo(0.365, 0.275, 0.68, 0.004), M.rf, 0, 0.48, 0, HPI, 0, 0);
    lathe(g, [[0.074, 0.59], [0.276, 0.59], [0.276, 0.625], [0.074, 0.625], [0.074, 0.59]], 16, M.ml);
    for (var vr = 0; vr < 8; vr++) {
      var va = (vr + 0.5) * PI * 0.25;
      box(g, 0.036, 0.75, 0.044, M.sd, cos(va) * 0.475, 0.48, sin(va) * 0.475, 0, -va, 0);
    }
    var bandGeo = octPlateGeo(0.505, 0.475, 0.038, 0.004);
    add(g, bandGeo, M.sd, 0, 0.28, 0, HPI, 0, 0);
    add(g, bandGeo, M.sd, 0, 0.68, 0, HPI, 0, 0);
    add(g, octPlateGeo(0.51, 0.108, 0.105, 0.01), M.sm, 0, 0.895, 0, HPI, 0, 0);
    flangeRing(g, 0.185, 0.108, 0.026, M.sl, 0, 0.948, 0, 0, 0, 0, 10, M.sd);
    toggleClamp(g, 1.0, 0.20, 0.82, 0.45, 0);
    toggleClamp(g, 1.0, -0.20, 0.82, 0.45, 0);
    toggleClamp(g, 1.0, 0.45, 0.82, 0.18, HPI);

    // Side charging/filter well + rear thyristor control cabinet
    boxes(g, [
      [0.30, 0.44, 0.36, M.sb, -0.58, 0.24, 0],
      [0.32, 0.04, 0.38, M.sd, -0.58, 0.02, 0],
      [0.20, 0.04, 0.20, M.ml, -0.58, 0.46, 0],
      [0.05, 0.24, 0.34, M.rf, -0.715, 0.58, 0],
      [0.05, 0.24, 0.34, M.rf, -0.445, 0.58, 0],
      [0.26, 0.24, 0.06, M.rf, -0.58, 0.58, -0.14],
      [0.26, 0.24, 0.06, M.rf, -0.58, 0.58, 0.14],
      [0.32, 0.05, 0.02, M.sd, -0.58, 0.68, -0.175],
      [0.32, 0.05, 0.02, M.sd, -0.58, 0.68, 0.175],
      [0.02, 0.05, 0.37, M.sd, -0.745, 0.68, 0],
      [0.08, 0.025, 0.24, M.rd, -0.76, 0.67, 0, 0, 0, -0.35],
      [0.62, 0.72, 0.20, M.st, 0, 0.54, -0.58],
      [0.02, 0.08, 0.08, M.am, 0.315, 0.68, -0.56]
    ]);
    add(g, bevelPlateGeo(0.56, 0.64, 0.022, 0.01, 0.004), M.sm, 0, 0.54, -0.685);
    louverPanel(g, 0.22, 0.14, 5, M.sd, -0.15, 0.36, -0.696, PI);
    louverPanel(g, 0.22, 0.14, 5, M.sd, 0.15, 0.36, -0.696, PI);

    cyls(g, [
      [0.30, 0.30, 0.10, 16, M.rd, 0, 0.17, 0],
      [0.026, 0.026, 0.36, 10, M.sd, 0.47, 0.56, -0.22, 0.18, 0, 0],
      [0.011, 0.011, 0.24, 8, M.sl, 0.47, 0.78, -0.26, 0.18, 0, 0],
      [0.018, 0.018, 0.025, 10, M.re, 0.335, 0.68, -0.56, 0, 0, HPI],
      [0.009, 0.009, 0.10, 8, M.sl, 0.24, 0.95, -0.58],
      [0.024, 0.024, 0.042, 12, M.gg, 0.24, 1.02, -0.58],
      [0.024, 0.024, 0.042, 12, M.ag, 0.24, 1.064, -0.58],
      [0.024, 0.024, 0.042, 12, M.re, 0.24, 1.108, -0.58],
      [0.026, 0.026, 0.012, 12, M.sd, 0.24, 1.135, -0.58],
      [0.011, 0.011, 0.16, 8, M.ce, 0.49, 0.54, 0.12, 0, 0, HPI],
      [0.028, 0.028, 0.055, 10, M.ci, 0.57, 0.54, 0.12]
    ]);
    return g;
  }

  // 9. FILTER: Ceramic Foam Filter (CFF) plates (installed + spare display)
  function buildFilterInstalled() {
    var g = mkGrp(0.70, FLOOR_Y + 0.615, -0.44);
    g.add(buildFoamTile(0.184, 0.078, true));
    return g;
  }

  function buildFilterSpare() {
    var g = mkGrp(0.66, FLOOR_Y, 0.22);
    add(g, bevelPlateGeo(0.22, 0.024, 0.18, 0.01, 0.004), M.sd, 0, 0.012, 0);
    for (var cr = -1; cr <= 1; cr += 2) {
      box(g, 0.026, 0.055, 0.14, M.rf, cr * 0.072, 0.05, 0);
      box(g, 0.024, 0.11, 0.026, M.sm, cr * 0.072, 0.08, -0.055, -0.32, 0, 0);
    }
    var tile = buildFoamTile(0.172, 0.056, false);
    tile.position.set(0, 0.145, 0.005);
    tile.rotation.set(1.16, -0.18, 0);
    g.add(tile);
    return g;
  }

  // 10. DOSER: Precision dosing riser stalk, pressure manifold & heated launder
  function buildDoser() {
    var g = mkGrp(1.28, FLOOR_Y, -0.44);
    // Silicon-nitride immersion riser stalk & pressure-seal metering dome
    lathe(g, [[0.032, 0.29], [0.058, 0.29], [0.050, 0.34], [0.050, 0.97], [0.032, 0.97], [0.032, 0.29]], 16, M.ce);
    flangeRing(g, 0.182, 0.045, 0.028, M.sl, 0, 0.985, 0, 0, 0, 0, 10, M.sd);
    flangeRing(g, 0.12, 0, 0.026, M.sd, 0, 1.255, 0, 0, 0, 0, 6, M.sl);
    cyls(g, [
      [0.068, 0.062, 0.075, 14, M.sl, 0, 0.935, 0],
      [0.095, 0.11, 0.24, 16, M.sm, 0, 1.12, 0],
      [0.024, 0.024, 0.045, 10, M.br, 0, 1.29, 0],
      [0.082, 0.082, 0.044, 14, M.am, 0.16, 1.09, 0.56, HPI + 0.22, 0, -0.26]
    ]);
    for (var cf = 0; cf < 4; cf++) cyl(g, 0.118, 0.118, 0.01, 16, M.sl, 0, 1.04 + cf * 0.032, 0);

    // Pneumatic pressurization & solenoid valve manifold
    box(g, 0.16, 0.095, 0.14, M.sd, -0.17, 1.16, -0.02);
    for (var sv = -1; sv <= 1; sv += 2) {
      box(g, 0.046, 0.068, 0.046, M.st, -0.17 + sv * 0.04, 1.24, -0.02);
      cyl(g, 0.012, 0.012, 0.032, 8, M.br, -0.17 + sv * 0.04, 1.29, -0.02);
    }
    gaugeAsm(g, 0.028, -0.17, 1.16, 0.06);
    valveAsm(g, 0.72, M.br, M.re, -0.27, 1.16, -0.02, 0, 0, HPI);
    add(g, new THREE.TubeGeometry(new FlexCoilCurve([-0.17, 1.29, -0.02], [-0.14, 1.42, -0.02], [-0.04, 1.40, 0], [0, 1.31, 0], -0.01), 16, 0.01, 8, false), M.hs);

    // Heated insulated inclined dosing launder tube
    var pStart = v3(0, 1.22, 0.04), pEnd = v3(0.30, 0.98, 1.06);
    var dir = v3(0, 0, 0).subVectors(pEnd, pStart), tubeLen = dir.length();
    var tubeGrp = mkGrp();
    tubeGrp.position.addVectors(pStart, pEnd).multiplyScalar(0.5);
    tubeGrp.quaternion.setFromUnitVectors(v3(0, 1, 0), dir.clone().normalize());
    cyls(tubeGrp, [
      [0.064, 0.068, tubeLen, 16, M.sl],
      [0.040, 0.042, tubeLen + 0.02, 12, M.ce],
      [0.009, 0.009, tubeLen * 0.82, 8, M.hs, 0, 0, -0.095]
    ]);
    for (var hb = 0; hb < 4; hb++) {
      var hy = -tubeLen * 0.36 + hb * (tubeLen * 0.24);
      cyls(tubeGrp, [
        [0.075, 0.075, 0.11, 14, M.sb, 0, hy, 0],
        [0.080, 0.080, 0.014, 14, M.sd, 0, hy - 0.052, 0],
        [0.080, 0.080, 0.014, 14, M.sd, 0, hy + 0.052, 0]
      ]);
      box(tubeGrp, 0.042, 0.052, 0.038, M.sd, 0, hy, -0.082);
    }
    g.add(tubeGrp);

    pipeBent(g, [[0.10, 1.00, 0.10], [0.16, 1.02, 0.44], [0.18, 1.07, 0.56]], 0.014, 0.03, M.sd, 14);
    pipeBent(g, [[-0.08, 1.00, 0.12], [0.06, 1.03, 0.46], [0.14, 1.07, 0.56]], 0.014, 0.03, M.sd, 14);

    // Ceramic pouring nozzle elbow, thermocouple & molten tip
    add(g, new THREE.SphereGeometry(0.072, 14, 12), M.sm, pEnd.x, pEnd.y, pEnd.z);
    flangeRing(g, 0.085, 0.042, 0.02, M.sd, pEnd.x, pEnd.y - 0.065, pEnd.z, 0, 0, 0, 6, M.sl);
    lathe(g, [[0.016, 0.78], [0.030, 0.78], [0.048, 0.87], [0.056, 0.92], [0.034, 0.92], [0.016, 0.78]], 14, M.ce, pEnd.x, 0, pEnd.z);
    cyls(g, [
      [0.064, 0.056, 0.05, 14, M.sl, pEnd.x, 0.89, pEnd.z],
      [0.008, 0.008, 0.18, 8, M.ce, pEnd.x + 0.03, pEnd.y + 0.11, pEnd.z - 0.02, 0, 0, -0.32],
      [0.022, 0.022, 0.046, 10, M.ci, pEnd.x + 0.062, pEnd.y + 0.20, pEnd.z - 0.02, 0, 0, -0.32]
    ]);
    add(g, new THREE.SphereGeometry(0.019, 10, 8), M.ml, pEnd.x, 0.785, pEnd.z);
    pipeBent(g, [[pEnd.x + 0.062, pEnd.y + 0.22, pEnd.z - 0.02], [pEnd.x + 0.04, pEnd.y + 0.27, pEnd.z - 0.16], [0.14, 1.24, 0.44]], 0.007, 0.03, M.hs, 14);
    return g;
  }

  parts.push({ id: 'ingot', obj: buildIngot(), ex: [-1.05, 0.05, 0.40] });
  parts.push({ id: 'melter', obj: buildMelter(), ex: [-0.85, 0.30, -0.85] });
  parts.push({ id: 'master', obj: buildMaster(), ex: [-1.05, 0.15, 1.05] });
  parts.push({ id: 'ladle', obj: buildLadle(), ex: [0.00, -0.25, 0.65] });
  parts.push({ id: 'degas', obj: buildDegas(), ex: [0.00, 1.05, -0.35] });
  parts.push({ id: 'dross', obj: buildDross(), ex: [-0.30, 0.05, 1.10] });
  parts.push({ id: 'sample', obj: buildSample(), ex: [0.40, 0.25, 1.15] });
  parts.push({ id: 'holding', obj: buildHolding(), ex: [0.85, -0.20, -0.55] });
  parts.push({ id: 'filter', obj: buildFilterInstalled(), ex: [0.40, 1.05, 0.20] });
  parts.push({ id: 'filter', obj: buildFilterSpare(), ex: [0.55, 0.70, 0.55] });
  parts.push({ id: 'doser', obj: buildDoser(), ex: [1.15, 0.95, 0.50] });

  return parts;
};
