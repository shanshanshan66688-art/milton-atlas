window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.ow_blade = function (THREE) {
  var parts = [];
  var PI = Math.PI, TAU = PI * 2, HPI = PI * 0.5;
  var cos = Math.cos, sin = Math.sin;

  function mkMat(c, m, r) {
    return new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r });
  }

  // Materials: metallic grays, copper, beige, single vermilion
  var mat = {
    gDark: mkMat(0x4c545d, 0.72, 0.38),
    carbonA: mkMat(0x4c545d, 0.24, 0.38),
    seal: mkMat(0x4c545d, 0.10, 0.72),
    gMidDark: mkMat(0x5b636c, 0.78, 0.32),
    carbonB: mkMat(0x5b636c, 0.20, 0.46),
    gMid: mkMat(0x6c7580, 0.80, 0.28),
    shellIn: mkMat(0x6c7580, 0.16, 0.46),
    gLight: mkMat(0x7e8791, 0.14, 0.32),
    lepMat: mkMat(0x7e8791, 0.24, 0.24),
    cage: mkMat(0x7e8791, 0.74, 0.30),
    gBright: mkMat(0x9aa3ad, 0.88, 0.20),
    copper: mkMat(0xb87333, 0.88, 0.24),
    copperMatte: mkMat(0xb87333, 0.78, 0.38),
    beigeFoam: mkMat(0xc9a66b, 0.04, 0.76),
    beigeFilm: mkMat(0xc9a66b, 0.10, 0.46),
    vermilion: mkMat(0xc8102e, 0.26, 0.36)
  };

  // Spline curve for lightning conductors
  class BladeLeadCurve extends THREE.Curve {
    constructor(pts) {
      super();
      var vecs = [];
      for (var i = 0; i < pts.length; i++) {
        vecs.push(new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]));
      }
      this.spline = new THREE.CatmullRomCurve3(vecs, false, 'catmullrom', 0.32);
    }
    getPoint(t, optionalTarget) {
      return this.spline.getPoint(t, optionalTarget || new THREE.Vector3());
    }
  }

  // Global dimensional parameters (Y-up span, X chord, Z thickness)
  var CHORD = 2.28, X_LE = 1.02, X_AXIS = 0.20;
  var THICK_RATIO = 0.34, CAMBER_MAX = 0.062;
  var Y_SEC_BOT = -0.20, Y_SEC_TOP = 1.52;
  var Y_ROOT_TOP = -0.22, Y_TRANS_BOT = -0.46, Y_ROOT_BOT = -1.20;
  var Y_BRG_TOP = -1.24, Y_BRG_BOT = -1.60;
  var R_ROOT_OUT = 0.48, R_ROOT_IN = 0.35, R_BOLT_PCD = 0.415;
  var N_ROOT_BOLTS = 20, U_WEB_FWD = 0.29, U_WEB_AFT = 0.43;

  // Parametric airfoil surface and outward normal offset helpers
  function chordX(u) { return X_LE - u * CHORD; }

  function airfoilHalfT(u) {
    var uc = Math.max(0, Math.min(1, u));
    var u2 = uc * uc;
    return 5 * THICK_RATIO * CHORD * (
      0.2969 * Math.sqrt(uc) - 0.1260 * uc - 0.3516 * u2 + 0.2843 * u2 * uc - 0.0880 * u2 * u2
    );
  }

  function airfoilCamber(u) {
    var uc = Math.max(0, Math.min(1, u));
    return CAMBER_MAX * 4 * uc * (1 - uc);
  }

  function airfoilSurf(u, side) {
    return [chordX(u), airfoilCamber(u) + side * airfoilHalfT(u)];
  }

  function airfoilNormal(u, side) {
    var du = 0.0025;
    var p0 = airfoilSurf(Math.max(0.0005, u - du), side);
    var p1 = airfoilSurf(Math.min(0.9995, u + du), side);
    var tx = p1[0] - p0[0], tz = p1[1] - p0[1];
    var nx = side > 0 ? tz : -tz, nz = side > 0 ? -tx : tx;
    var len = Math.sqrt(nx * nx + nz * nz) || 1;
    return [nx / len, nz / len];
  }

  function airfoilOffset(u, side, dist) {
    var p = airfoilSurf(u, side);
    var n = airfoilNormal(u, side);
    return [p[0] + n[0] * dist, p[1] + n[1] * dist];
  }

  function airfoilPerimeter(theta, offset) {
    var a = ((theta % TAU) + TAU) % TAU;
    var teBand = 0.045 * PI;
    if (a < PI - teBand) {
      var u = 0.5 * (1 - cos((a / (PI - teBand)) * PI));
      return u < 0.001 ? [X_LE + offset, 0] : airfoilOffset(u, 1, offset);
    }
    if (a <= PI + teBand) {
      var s = (a - (PI - teBand)) / (2 * teBand);
      var pT = airfoilOffset(1, 1, offset), pB = airfoilOffset(1, -1, offset);
      return [pT[0] + (pB[0] - pT[0]) * s, pT[1] + (pB[1] - pT[1]) * s];
    }
    var u2 = 0.5 * (1 - cos(((TAU - a) / (PI - teBand)) * PI));
    return u2 < 0.001 ? [X_LE + offset, 0] : airfoilOffset(u2, -1, offset);
  }

  // Generic mesh, extrusion, lathe, and hardware helpers
  function addMesh(parent, geom, material, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(geom, material);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    parent.add(m);
    return m;
  }

  function addBox(parent, w, h, d, material, x, y, z, rx, ry, rz) {
    return addMesh(parent, new THREE.BoxGeometry(w, h, d), material, x, y, z, rx, ry, rz);
  }

  function addCyl(parent, rt, rb, h, segs, material, x, y, z, rx, ry, rz) {
    return addMesh(parent, new THREE.CylinderGeometry(rt, rb, h, segs), material, x, y, z, rx, ry, rz);
  }

  function addTorus(parent, r, tube, rs, ts, material, x, y, z, rx, ry, rz) {
    return addMesh(parent, new THREE.TorusGeometry(r, tube, rs, ts), material, x, y, z, rx, ry, rz);
  }

  function latheFromPairs(pairs, segs) {
    var pts = [];
    for (var i = 0; i < pairs.length; i++) {
      pts.push(new THREE.Vector2(pairs[i][0], pairs[i][1]));
    }
    return new THREE.LatheGeometry(pts, segs);
  }

  function makePolyShape(pts) {
    var s = new THREE.Shape();
    s.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
    s.closePath();
    return s;
  }

  function extrudeXZAlongY(ptsXZ, y0, y1, bevel, bevelSz, curveSegs) {
    var s = new THREE.Shape();
    s.moveTo(ptsXZ[0][0], -ptsXZ[0][1]);
    for (var i = 1; i < ptsXZ.length; i++) s.lineTo(ptsXZ[i][0], -ptsXZ[i][1]);
    s.closePath();
    var bs = bevel ? (bevelSz || 0.003) : 0;
    var g = new THREE.ExtrudeGeometry(s, {
      depth: Math.max(0.001, (y1 - y0) - 2 * bs),
      bevelEnabled: !!bevel,
      bevelThickness: bs,
      bevelSize: bs,
      bevelSegments: bevel ? 1 : 0,
      curveSegments: curveSegs || 6
    });
    g.rotateX(-HPI);
    g.translate(0, y0 + bs, 0);
    return g;
  }

  function makeCurvedStripPts(u0, u1, side, dOutFn, dInFn, steps) {
    var pts = [], i, t, u, isOF = typeof dOutFn === 'function', isIF = typeof dInFn === 'function';
    for (i = 0; i <= steps; i++) {
      t = i / steps;
      u = u0 + (u1 - u0) * t;
      pts.push(airfoilOffset(u, side, isOF ? dOutFn(t, u) : dOutFn));
    }
    for (i = steps; i >= 0; i--) {
      t = i / steps;
      u = u0 + (u1 - u0) * t;
      pts.push(airfoilOffset(u, side, isIF ? dInFn(t, u) : dInFn));
    }
    return pts;
  }

  function addCurvedStrip(parent, u0, u1, side, dOut, dIn, steps, y0, y1, material, bevel, bSz, cSegs) {
    var pts = makeCurvedStripPts(u0, u1, side, dOut, dIn, steps);
    return addMesh(parent, extrudeXZAlongY(pts, y0, y1, bevel, bSz, cSegs), material, 0, 0, 0);
  }

  function addArcStrip(parent, cx, rOut, rIn, a0, a1, segs, y0, y1, material, bevel, bSz) {
    var pts = [], i, a;
    for (i = 0; i <= segs; i++) {
      a = a0 + (a1 - a0) * (i / segs);
      pts.push([cx + rOut * cos(a), rOut * sin(a)]);
    }
    for (i = segs; i >= 0; i--) {
      a = a0 + (a1 - a0) * (i / segs);
      pts.push([cx + rIn * cos(a), rIn * sin(a)]);
    }
    return addMesh(parent, extrudeXZAlongY(pts, y0, y1, bevel, bSz, 4), material, 0, 0, 0);
  }

  function makeHoledRingGeom(rOut, rIn, rPcd, rHole, nHoles, depth, bevel, bThk, bSz, cSegs) {
    var sh = new THREE.Shape();
    sh.absarc(0, 0, rOut, 0, TAU, false);
    var bore = new THREE.Path();
    bore.absarc(0, 0, rIn, 0, TAU, true);
    sh.holes.push(bore);
    for (var i = 0; i < nHoles; i++) {
      var th = (i / nHoles) * TAU;
      var hp = new THREE.Path();
      hp.absarc(rPcd * cos(th), -rPcd * sin(th), rHole, 0, TAU, true);
      sh.holes.push(hp);
    }
    var g = new THREE.ExtrudeGeometry(sh, {
      depth: depth,
      bevelEnabled: !!bevel,
      bevelThickness: bevel ? bThk : 0,
      bevelSize: bevel ? bSz : 0,
      bevelSegments: bevel ? 1 : 0,
      curveSegments: cSegs
    });
    g.rotateX(-HPI);
    return g;
  }

  function addHexBolt(parent, r, len, withNut, material, x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    var mB = material || mat.gBright;
    var hH = r * 1.3, rH = r * 1.9, rW = r * 2.25, hW = r * 0.38;
    addCyl(g, r, r, len, 8, mB, 0, 0, 0);
    addCyl(g, rW, rW, hW, 8, mat.gMid, 0, len * 0.5 - hW * 0.5, 0);
    addCyl(g, rH, rH, hH, 6, mB, 0, len * 0.5 + hH * 0.5, 0);
    if (withNut) {
      addCyl(g, rW, rW, hW, 8, mat.gMid, 0, -len * 0.5 + hW * 0.5, 0);
      addCyl(g, rH, rH, hH, 6, mB, 0, -len * 0.5 - hH * 0.5, 0);
    }
    parent.add(g);
    return g;
  }

  function addChamferBlock(parent, w, h, d, ch, material, x, y, z, rx, ry, rz) {
    var hw = w * 0.5, hh = h * 0.5;
    var c = Math.min(ch, hw * 0.38, hh * 0.38);
    var sh = makePolyShape([
      [-hw + c, -hh], [hw - c, -hh], [hw, -hh + c], [hw, hh - c],
      [hw - c, hh], [-hw + c, hh], [-hw, hh - c], [-hw, -hh + c]
    ]);
    var g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 4 });
    g.translate(0, 0, -d * 0.5);
    return addMesh(parent, g, material, x, y, z, rx, ry, rz);
  }

  function addOrientedGroup(parent, x, y, z, dx, dy, dz) {
    var grp = new THREE.Group();
    grp.position.set(x, y, z);
    var q = new THREE.Quaternion();
    q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize());
    grp.quaternion.copy(q);
    parent.add(grp);
    return grp;
  }

  // Watertight hollow lofted transition collar (circle at y0 -> airfoil at y1)
  function buildHollowTransitionLoft(y0, y1, nCirc, nVert) {
    var positions = [], indices = [], ringSize = nCirc * 2;
    var j, i, t, w, y, theta, cx, cz, ao, ai;
    for (j = 0; j <= nVert; j++) {
      t = j / nVert;
      w = t * t * (3 - 2 * t);
      y = y0 + (y1 - y0) * t;
      for (i = 0; i < nCirc; i++) {
        theta = (i / nCirc) * TAU;
        cx = X_AXIS + R_ROOT_OUT * cos(theta);
        cz = R_ROOT_OUT * sin(theta);
        ao = airfoilPerimeter(theta, 0);
        positions.push(cx + (ao[0] - cx) * w, y, cz + (ao[1] - cz) * w);
      }
      for (i = 0; i < nCirc; i++) {
        theta = (i / nCirc) * TAU;
        cx = X_AXIS + R_ROOT_IN * cos(theta);
        cz = R_ROOT_IN * sin(theta);
        ai = airfoilPerimeter(theta, -0.032);
        positions.push(cx + (ai[0] - cx) * w, y, cz + (ai[1] - cz) * w);
      }
    }
    for (j = 0; j < nVert; j++) {
      var r0 = j * ringSize, r1 = (j + 1) * ringSize;
      for (i = 0; i < nCirc; i++) {
        var iN = (i + 1) % nCirc;
        var oa = r0 + i, ob = r0 + iN, oc = r1 + i, od = r1 + iN;
        indices.push(oa, oc, ob, oc, od, ob);
        var ia = oa + nCirc, ib = ob + nCirc, ic = oc + nCirc, id = od + nCirc;
        indices.push(ia, ib, ic, ib, id, ic);
      }
    }
    var topBase = nVert * ringSize;
    for (i = 0; i < nCirc; i++) {
      var iN2 = (i + 1) % nCirc;
      indices.push(i, iN2, nCirc + i, nCirc + i, iN2, nCirc + iN2);
      indices.push(topBase + i, topBase + nCirc + i, topBase + iN2);
      indices.push(topBase + nCirc + i, topBase + nCirc + iN2, topBase + iN2);
    }
    var geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return geom;
  }

  // PART 1: Aerodynamic shell (id = 'shell')
  function buildShellParts() {
    var sides = [
      { side: 1, ex: [0, 0.40, 1.40] },
      { side: -1, ex: [0, 0.40, -1.40] }
    ];
    for (var sIdx = 0; sIdx < sides.length; sIdx++) {
      var side = sides[sIdx].side;
      var g = new THREE.Group();

      // Outer gelcoat skin and inner biaxial backing laminate
      var nU = 34, outPts = [], midPts = [], plyMid = [], plyIn = [];
      for (var i = 0; i <= nU; i++) {
        var c = 0.5 * (1 - cos((i / nU) * PI));
        var u = 0.003 + 0.997 * c;
        outPts.push(airfoilOffset(u, side, 0));
        midPts.push(airfoilOffset(u, side, -0.0165));
        var uk = 0.006 + 0.990 * c;
        plyMid.push(airfoilOffset(uk, side, -0.0172));
        plyIn.push(airfoilOffset(uk, side, -0.024));
      }
      addMesh(g, extrudeXZAlongY(outPts.concat(midPts.reverse()), Y_SEC_BOT, Y_SEC_TOP, true, 0.0028, 4), mat.gLight, 0, 0, 0);
      addMesh(g, extrudeXZAlongY(plyMid.concat(plyIn.reverse()), Y_SEC_BOT + 0.004, Y_SEC_TOP - 0.012, false, 0, 4), mat.shellIn, 0, 0, 0);

      // LE and TE internal epoxy bonding flanges
      addCurvedStrip(g, 0.005, 0.044, side, -0.0248, -0.032, 8, Y_SEC_BOT + 0.010, Y_SEC_TOP - 0.010, mat.beigeFilm, false, 0, 4);
      addCurvedStrip(g, 0.912, 0.994, side, -0.0248, -0.036, 8, Y_SEC_BOT + 0.010, Y_SEC_TOP - 0.010, mat.beigeFilm, false, 0, 4);

      // Flatback trailing-edge shear closure lip
      var pTeOut = airfoilOffset(1.0, side, -0.002);
      var pTeIn = airfoilOffset(1.0, side, -0.024);
      var teCapPts = [
        [pTeOut[0] - 0.005, pTeOut[1]], [pTeOut[0], pTeOut[1]],
        [pTeIn[0], pTeIn[1] - side * 0.016], [pTeOut[0] - 0.005, pTeIn[1] - side * 0.016]
      ];
      addMesh(g, extrudeXZAlongY(teCapPts, Y_SEC_BOT + 0.006, Y_SEC_TOP - 0.006, false, 0, 2), mat.gMidDark, 0, 0, 0);

      // Root-end external scarf reinforcement collar and spanwise datum bands
      addCurvedStrip(g, 0.14, 0.96, side, 0.0055, 0.0008, 22, Y_SEC_BOT + 0.004, Y_SEC_BOT + 0.072, mat.shellIn, true, 0.0018, 4);
      var bandYs = [0.22, 0.78, 1.32];
      for (var bi = 0; bi < bandYs.length; bi++) {
        addCurvedStrip(g, 0.145, 0.95, side, 0.0032, 0.0005, 18, bandYs[bi] - 0.009, bandYs[bi] + 0.009, mat.gMid, false, 0, 2);
      }

      // Flush bolted service inspection hatch on aft outer shell
      var hPos = airfoilOffset(0.68, side, 0.005), hNrm = airfoilNormal(0.68, side);
      var hGrp = addOrientedGroup(g, hPos[0], 0.48, hPos[1], hNrm[0], 0, hNrm[1]);
      addChamferBlock(hGrp, 0.19, 0.010, 0.14, 0.016, mat.gMid, 0, 0.004, 0, HPI, 0, 0);
      addChamferBlock(hGrp, 0.15, 0.006, 0.10, 0.010, mat.gDark, 0, 0.008, 0, HPI, 0, 0);
      var hbOff = [[-0.072, -0.048], [0.072, -0.048], [-0.072, 0.048], [0.072, 0.048], [0, -0.048], [0, 0.048]];
      for (var hi = 0; hi < hbOff.length; hi++) {
        addCyl(hGrp, 0.007, 0.007, 0.012, 6, mat.gBright, hbOff[hi][0], 0.007, hbOff[hi][1]);
      }

      // Trailing-edge moisture drain port near root end
      var dPos = airfoilOffset(0.93, side, 0.004), dNrm = airfoilNormal(0.93, side);
      var dGrp = addOrientedGroup(g, dPos[0], 0.06, dPos[1], dNrm[0], 0, dNrm[1]);
      addCyl(dGrp, 0.022, 0.024, 0.010, 12, mat.gBright, 0, 0.004, 0);
      addCyl(dGrp, 0.011, 0.011, 0.012, 10, mat.gDark, 0, 0.005, 0);

      // Top cut-face laminated ply-edge inspection trim bead
      addCurvedStrip(g, 0.52, 0.94, side, -0.006, -0.014, 12, Y_SEC_TOP - 0.005, Y_SEC_TOP + 0.001, mat.gMidDark, false, 0, 2);

      parts.push({ id: 'shell', obj: g, ex: sides[sIdx].ex });
    }
  }

  // PART 2: Pultruded carbon spar caps (id = 'sparcap')
  function buildSparCapParts() {
    var plyTiers = [2, 2, 1, 0, 0];
    var tierExZ = [0.30, 0.44, 0.58], tierExY = [0.24, 0.26, 0.28];

    for (var side = -1; side <= 1; side += 2) {
      var tierGroups = [new THREE.Group(), new THREE.Group(), new THREE.Group()];
      for (var p = 0; p < 5; p++) {
        var u0 = 0.220 + p * 0.012, u1 = 0.500 - p * 0.012;
        var dOut = -0.029 - p * 0.017, dIn = dOut - 0.014;
        var yTop = Y_SEC_TOP - 0.008 - p * 0.006;
        var tg = tierGroups[plyTiers[p]];
        var pMat = (p % 2 === 0) ? mat.carbonA : mat.carbonB;

        // Curved pultruded carbon plank
        addCurvedStrip(tg, u0, u1, side, dOut, dIn, 12, Y_SEC_BOT + 0.012, yTop, pMat, true, 0.0018, 4);

        // Longitudinal resin-infusion grooves
        var grooveUs = [u0 + 0.04, 0.36, u1 - 0.04];
        for (var gi = 0; gi < grooveUs.length; gi++) {
          var gp = airfoilOffset(grooveUs[gi], side, dIn + 0.002);
          addBox(tg, 0.008, yTop - Y_SEC_BOT - 0.04, 0.003, mat.gDark, gp[0], (Y_SEC_BOT + yTop) * 0.5, gp[1]);
        }

        // Beige interleaf glass-veil film between adjacent planks
        if (p < 4) {
          addCurvedStrip(tg, u0 + 0.008, u1 - 0.008, side, dIn - 0.0006, dIn - 0.0024, 10, Y_SEC_BOT + 0.018, yTop - 0.003, mat.beigeFilm, false, 0, 4);
        }

        // Forward and aft ply-drop glass-fiber taper wedges
        addCurvedStrip(tg, u0 - 0.006, u0, side, dIn + 0.002, dIn, 2, Y_SEC_BOT + 0.02, yTop - 0.01, mat.gMid, false, 0, 2);
        addCurvedStrip(tg, u1, u1 + 0.006, side, dIn + 0.002, dIn, 2, Y_SEC_BOT + 0.02, yTop - 0.01, mat.gMid, false, 0, 2);
      }

      // Transverse tension tie-straps on outermost tier and root-end locking plate
      var strapYs = [0.06, 0.64, 1.22];
      for (var si = 0; si < strapYs.length; si++) {
        addCurvedStrip(tierGroups[2], 0.222, 0.498, side, -0.0265, -0.0285, 10, strapYs[si] - 0.014, strapYs[si] + 0.014, mat.gMid, false, 0, 2);
      }
      addCurvedStrip(tierGroups[0], 0.270, 0.450, side, -0.1115, -0.1145, 8, Y_SEC_BOT + 0.016, Y_SEC_BOT + 0.095, mat.gMidDark, false, 0, 2);

      for (var ti = 0; ti < 3; ti++) {
        parts.push({ id: 'sparcap', obj: tierGroups[ti], ex: [0, tierExY[ti], side * tierExZ[ti]] });
      }
    }
  }

  // PART 3: Twin vertical shear webs (id = 'web')
  function buildSingleShearWeb(uWeb, exX) {
    var g = new THREE.Group();
    var xWeb = chordX(uWeb);
    var zUp = airfoilOffset(uWeb, 1, -0.116)[1];
    var zLo = airfoilOffset(uWeb, -1, -0.116)[1];
    var zMid = (zUp + zLo) * 0.5, zSpan = zUp - zLo;
    var yBot = Y_SEC_BOT + 0.012, yTop = Y_SEC_TOP - 0.012;
    var hWeb = yTop - yBot, yMid = (yBot + yTop) * 0.5;
    var holeYs = [0.20, 0.66, 1.12];
    var holeR = Math.min(0.112, zSpan * 0.24);

    function makePunchedWebPlate(thickX) {
      var z0 = zLo + 0.014, z1 = zUp - 0.014;
      var sh = makePolyShape([[z0, yBot], [z1, yBot], [z1, yTop], [z0, yTop]]);
      for (var hi = 0; hi < holeYs.length; hi++) {
        var hp = new THREE.Path();
        hp.absarc(zMid, holeYs[hi], holeR, 0, TAU, true);
        sh.holes.push(hp);
      }
      var geom = new THREE.ExtrudeGeometry(sh, { depth: thickX, bevelEnabled: false, curveSegments: 10 });
      geom.translate(0, 0, -thickX * 0.5);
      geom.rotateY(-HPI);
      return geom;
    }

    // Central PET foam core and twin outer structural skins
    addMesh(g, makePunchedWebPlate(0.020), mat.beigeFoam, xWeb, 0, 0);
    var skinGeom = makePunchedWebPlate(0.008);
    addMesh(g, skinGeom, mat.carbonB, xWeb + 0.0145, 0, 0);
    addMesh(g, skinGeom, mat.carbonB, xWeb - 0.0145, 0, 0);

    // Reinforced collar rings around lightening holes
    var ringGeom = new THREE.TorusGeometry(holeR + 0.004, 0.0075, 6, 14);
    for (var hi = 0; hi < holeYs.length; hi++) {
      addMesh(g, ringGeom, mat.cage, xWeb + 0.019, holeYs[hi], zMid, 0, HPI, 0);
      addMesh(g, ringGeom, mat.cage, xWeb - 0.019, holeYs[hi], zMid, 0, HPI, 0);
    }

    // Sloped top and bottom bonded T-flange feet, fillets, and shear-clip pads
    var clipYs = [0.02, 0.43, 0.89, 1.34];
    for (var fSide = -1; fSide <= 1; fSide += 2) {
      var nrm = airfoilNormal(uWeb, fSide);
      var slopeAng = Math.atan2(nrm[0], fSide * nrm[1]);
      var zFoot = fSide > 0 ? (zUp - 0.007) : (zLo + 0.007);
      addBox(g, 0.106, hWeb, 0.014, mat.gMidDark, xWeb, yMid, zFoot, 0, -fSide * slopeAng, 0);
      addBox(g, 0.094, hWeb - 0.016, 0.004, mat.beigeFilm, xWeb, yMid, zFoot + fSide * 0.008, 0, -fSide * slopeAng, 0);
      for (var sx = -1; sx <= 1; sx += 2) {
        addBox(g, 0.014, hWeb - 0.02, 0.014, mat.beigeFilm, xWeb + sx * 0.025, yMid, zFoot - fSide * 0.013, 0, PI * 0.25, 0);
      }
      for (var ci = 0; ci < clipYs.length; ci++) {
        addBox(g, 0.036, 0.044, 0.018, mat.gMid, xWeb - 0.032, clipYs[ci], zFoot - fSide * 0.012);
        addHexBolt(g, 0.006, 0.024, false, mat.gBright, xWeb - 0.036, clipYs[ci], zFoot - fSide * 0.012, HPI * fSide, 0, 0);
      }
    }

    // Transverse horizontal stiffening ribs between cutouts
    var ribYs = [-0.03, 0.43, 0.89, 1.35];
    for (var ri = 0; ri < ribYs.length; ri++) {
      addBox(g, 0.007, 0.022, zSpan - 0.046, mat.gMid, xWeb + 0.022, ribYs[ri], zMid);
      addBox(g, 0.007, 0.022, zSpan - 0.046, mat.gMid, xWeb - 0.022, ribYs[ri], zMid);
    }

    // Root-end termination brackets, shear tie-lugs, and top inspection cap
    var inSign = exX > 0 ? -1 : 1;
    var brkZs = [zMid - 0.12, zMid + 0.12];
    for (var bi = 0; bi < brkZs.length; bi++) {
      addChamferBlock(g, 0.046, 0.082, 0.028, 0.008, mat.gMidDark, xWeb + inSign * 0.034, yBot + 0.044, brkZs[bi]);
      addHexBolt(g, 0.007, 0.032, true, mat.gBright, xWeb + inSign * 0.042, yBot + 0.044, brkZs[bi], 0, 0, -inSign * HPI);
    }
    addBox(g, 0.040, 0.010, zSpan - 0.04, mat.gMid, xWeb, yTop + 0.004, zMid);

    parts.push({ id: 'web', obj: g, ex: [exX, 0.16, 0] });
  }

  function buildWebParts() {
    buildSingleShearWeb(U_WEB_FWD, 0.16);
    buildSingleShearWeb(U_WEB_AFT, -0.16);
  }

  // PART 4: Balsa / PET structural foam core (id = 'core')
  function buildCoreParts() {
    var spanRows = 4, y0All = Y_SEC_BOT + 0.022, y1All = Y_SEC_TOP - 0.022;
    var rowGap = 0.014, rowH = (y1All - y0All - (spanRows - 1) * rowGap) / spanRows;
    var panels = [
      { uStart: 0.062, uEnd: 0.200, cols: 2, tStart: 0.036, tEnd: 0.042 },
      { uStart: 0.520, uEnd: 0.882, cols: 3, tStart: 0.042, tEnd: 0.026 }
    ];

    for (var side = -1; side <= 1; side += 2) {
      var g = new THREE.Group();
      for (var pi = 0; pi < panels.length; pi++) {
        var pan = panels[pi];
        var uGap = 0.007, colU = (pan.uEnd - pan.uStart - (pan.cols - 1) * uGap) / pan.cols;
        var innerOff = function (t, u) {
          var frac = (u - pan.uStart) / (pan.uEnd - pan.uStart);
          return -0.030 - (pan.tStart + (pan.tEnd - pan.tStart) * frac);
        };

        for (var ci = 0; ci < pan.cols; ci++) {
          var ua = pan.uStart + ci * (colU + uGap), ub = ua + colU;
          for (var ri = 0; ri < spanRows; ri++) {
            var ya = y0All + ri * (rowH + rowGap);
            var tileMat = ((ci + ri) % 2 === 0) ? mat.beigeFoam : mat.beigeFilm;
            addCurvedStrip(g, ua, ub, side, -0.030, innerOff, 4, ya, ya + rowH, tileMat, true, 0.0022, 3);
          }
          if (ci < pan.cols - 1) {
            var uK = ub + uGap * 0.5;
            addCurvedStrip(g, uK - 0.002, uK + 0.002, side, -0.046, -0.058, 2, y0All + 0.01, y1All - 0.01, mat.shellIn, false, 0, 2);
          }
        }

        // Inner fiberglass sandwich backing scrim and horizontal kerf mesh strips
        addCurvedStrip(
          g, pan.uStart + 0.003, pan.uEnd - 0.003, side,
          function (t, u) { return innerOff(t, u) - 0.001; },
          function (t, u) { return innerOff(t, u) - 0.0055; },
          10, y0All + 0.004, y1All - 0.004, mat.shellIn, false, 0, 4
        );
        for (var rj = 0; rj < spanRows - 1; rj++) {
          var yK = y0All + (rj + 1) * rowH + rj * rowGap + rowGap * 0.5;
          addCurvedStrip(g, pan.uStart + 0.005, pan.uEnd - 0.005, side, -0.048, -0.056, 8, yK - 0.003, yK + 0.003, mat.gMid, false, 0, 2);
        }
      }
      parts.push({ id: 'core', obj: g, ex: [0, 0.34, side * 0.96] });
    }
  }

  // PART 5: Blade root and embedded bolt bushings + studs (id = 'root')
  function buildEmbeddedBushingGeom() {
    var rIn = 0.017;
    return latheFromPairs([
      [rIn, 0.000], [0.031, 0.000], [0.031, 0.014], [0.025, 0.020],
      [0.029, 0.058], [0.023, 0.072], [0.028, 0.116], [0.022, 0.130],
      [0.026, 0.176], [0.021, 0.194], [0.024, 0.244], [0.019, 0.295],
      [0.020, 0.340], [rIn, 0.340], [rIn, 0.000]
    ], 10);
  }

  function buildRootParts() {
    var gBarrel = new THREE.Group();
    var yMidB = Y_TRANS_BOT - 0.38;

    // Upper full-circle composite root barrel
    var upGeom = latheFromPairs([
      [R_ROOT_IN, yMidB], [R_ROOT_OUT, yMidB],
      [R_ROOT_OUT + 0.008, Y_TRANS_BOT - 0.28], [R_ROOT_OUT + 0.008, Y_TRANS_BOT - 0.24],
      [R_ROOT_OUT, Y_TRANS_BOT - 0.22], [R_ROOT_OUT, Y_TRANS_BOT],
      [R_ROOT_IN, Y_TRANS_BOT], [R_ROOT_IN, yMidB]
    ], 32);
    addMesh(gBarrel, upGeom, mat.gLight, X_AXIS, 0, 0);

    // Lower root barrel with 72-deg cutaway exposing embedded bushings + liner + trim
    var aCutStart = 8 * PI / 180, aCutEnd = 80 * PI / 180;
    addArcStrip(gBarrel, X_AXIS, R_ROOT_OUT, R_ROOT_IN, aCutEnd, aCutStart + TAU, 28, Y_ROOT_BOT + 0.008, yMidB, mat.shellIn, true, 0.0025);
    addArcStrip(gBarrel, X_AXIS, 0.378, R_ROOT_IN, aCutStart, aCutEnd, 8, Y_ROOT_BOT + 0.012, yMidB, mat.gMidDark, false, 0);
    addArcStrip(gBarrel, X_AXIS, R_ROOT_OUT + 0.004, R_ROOT_OUT - 0.018, aCutStart, aCutEnd, 8, yMidB - 0.008, yMidB + 0.008, mat.beigeFilm, false, 0);

    // Machined circular root end-ring face with 20 bolt bushing holes
    var endRingGeom = makeHoledRingGeom(R_ROOT_OUT, R_ROOT_IN, R_BOLT_PCD, 0.032, N_ROOT_BOLTS, 0.010, false, 0, 0, 10);
    addMesh(gBarrel, endRingGeom, mat.gMid, X_AXIS, Y_ROOT_BOT - 0.002, 0);

    // 20 Embedded serrated steel bolt bushings + epoxy anchor sleeves in cutaway
    var bushingGeom = buildEmbeddedBushingGeom();
    var bondSleeveGeom = new THREE.CylinderGeometry(0.0325, 0.0325, 0.042, 10, 1, true);
    for (var k = 0; k < N_ROOT_BOLTS; k++) {
      var theta = (k / N_ROOT_BOLTS) * TAU;
      var bx = X_AXIS + R_BOLT_PCD * cos(theta), bz = R_BOLT_PCD * sin(theta);
      addMesh(gBarrel, bushingGeom, mat.gBright, bx, Y_ROOT_BOT - 0.004, bz);
      if (theta > aCutStart && theta < aCutEnd) {
        addMesh(gBarrel, bondSleeveGeom, mat.beigeFilm, bx, Y_ROOT_BOT + 0.092, bz);
        addMesh(gBarrel, bondSleeveGeom, mat.beigeFilm, bx, Y_ROOT_BOT + 0.196, bz);
      }
    }

    // Internal structural bulkhead stiffening ring and 10 radial gussets
    var bulkGeom = latheFromPairs([
      [0.245, Y_TRANS_BOT - 0.08], [R_ROOT_IN - 0.002, Y_TRANS_BOT - 0.08],
      [R_ROOT_IN - 0.002, Y_TRANS_BOT - 0.045], [0.245, Y_TRANS_BOT - 0.045], [0.245, Y_TRANS_BOT - 0.08]
    ], 24);
    addMesh(gBarrel, bulkGeom, mat.gMidDark, X_AXIS, 0, 0);
    for (var gi = 0; gi < 10; gi++) {
      var ga = (gi / 10) * TAU;
      addBox(gBarrel, 0.082, 0.064, 0.014, mat.gMid, X_AXIS + 0.300 * cos(ga), Y_TRANS_BOT - 0.11, 0.300 * sin(ga), 0, -ga, 0);
    }

    // Watertight lofted root-to-airfoil transition shell, collar band, and lifting bosses
    addMesh(gBarrel, buildHollowTransitionLoft(Y_TRANS_BOT, Y_ROOT_TOP, 44, 5), mat.gLight, 0, 0, 0);
    addTorus(gBarrel, R_ROOT_OUT + 0.005, 0.011, 8, 32, mat.gMid, X_AXIS, Y_TRANS_BOT, 0, HPI, 0, 0);
    for (var lz = -1; lz <= 1; lz += 2) {
      var lBossZ = lz * (R_ROOT_OUT + 0.018);
      addCyl(gBarrel, 0.044, 0.052, 0.036, 12, mat.gMidDark, X_AXIS, Y_TRANS_BOT - 0.16, lBossZ, HPI, 0, 0);
      addCyl(gBarrel, 0.022, 0.022, 0.044, 10, mat.gBright, X_AXIS, Y_TRANS_BOT - 0.16, lBossZ + lz * 0.006, HPI, 0, 0);
    }

    // Top structural airfoil mating gasket rim
    var rimSh = new THREE.Shape(), rimHole = new THREE.Path();
    for (var ti = 0; ti < 36; ti++) {
      var aR = (ti / 36) * TAU;
      var op = airfoilPerimeter(aR, -0.004), ip = airfoilPerimeter(aR, -0.028);
      if (ti === 0) { rimSh.moveTo(op[0], -op[1]); rimHole.moveTo(ip[0], -ip[1]); }
      else { rimSh.lineTo(op[0], -op[1]); rimHole.lineTo(ip[0], -ip[1]); }
    }
    rimSh.closePath();
    rimHole.closePath();
    rimSh.holes.push(rimHole);
    var rimGeom = new THREE.ExtrudeGeometry(rimSh, { depth: 0.006, bevelEnabled: false, curveSegments: 4 });
    rimGeom.rotateX(-HPI);
    addMesh(gBarrel, rimGeom, mat.beigeFilm, 0, Y_ROOT_TOP - 0.001, 0);

    parts.push({ id: 'root', obj: gBarrel, ex: [0, -0.20, 0] });

    // Second root sub-group: 20 protruding threaded studs, washers, and heavy hex locknuts
    var gStuds = new THREE.Group();
    var shankGeom = new THREE.CylinderGeometry(0.0135, 0.0135, 0.270, 8);
    var collarGeom = new THREE.CylinderGeometry(0.017, 0.017, 0.012, 8);
    var washerGeom = new THREE.CylinderGeometry(0.024, 0.024, 0.009, 10);
    var nutGeom = new THREE.CylinderGeometry(0.0235, 0.0235, 0.032, 6);
    for (var s = 0; s < N_ROOT_BOLTS; s++) {
      var stA = (s / N_ROOT_BOLTS) * TAU;
      var sx = X_AXIS + R_BOLT_PCD * cos(stA), sz = R_BOLT_PCD * sin(stA);
      addMesh(gStuds, shankGeom, mat.gBright, sx, -1.305, sz);
      addMesh(gStuds, collarGeom, mat.gMid, sx, -1.216, sz);
      addMesh(gStuds, collarGeom, mat.gMid, sx, -1.425, sz);
      addMesh(gStuds, washerGeom, mat.gMidDark, sx, -1.360, sz);
      addMesh(gStuds, nutGeom, mat.gBright, sx, -1.384, sz, 0, stA, 0);
    }
    parts.push({ id: 'root', obj: gStuds, ex: [0, -0.44, 0] });
  }

  // PART 6: Double-row pitch bearing and drive teeth (id = 'pitchbrg')
  function buildBearingRacewayLathe(isOuter, yTop, yBot, yRowHi, yRowLo) {
    var rPcd = 0.565, rGroove = 0.050, segs = 6;
    var rLand = isOuter ? 0.595 : 0.535;
    var dy = Math.sqrt(rGroove * rGroove - 0.030 * 0.030);
    var aMax = Math.asin(dy / rGroove);
    var pts = [];

    function pushGroove(yRow) {
      for (var i = 0; i <= segs; i++) {
        var f = i / segs;
        var ang = isOuter ? (aMax - 2 * aMax * f) : (-aMax + 2 * aMax * f);
        pts.push([rPcd + (isOuter ? 1 : -1) * rGroove * cos(ang), yRow + rGroove * sin(ang)]);
      }
    }

    if (!isOuter) {
      pts.push([0.455, yBot], [rLand - 0.010, yBot], [rLand, yBot + 0.012]);
      pushGroove(yRowLo);
      pushGroove(yRowHi);
      pts.push([rLand, yTop - 0.010], [rLand - 0.010, yTop], [0.498, yTop], [0.498, -1.352], [0.455, -1.352], [0.455, yBot]);
    } else {
      pts.push(
        [rLand + 0.008, yBot], [0.712, yBot], [0.712, yBot + 0.056], [0.680, yBot + 0.064],
        [0.680, yTop - 0.012], [0.668, yTop], [rLand + 0.008, yTop], [rLand, yTop - 0.010]
      );
      pushGroove(yRowHi);
      pushGroove(yRowLo);
      pts.push([rLand, yBot + 0.010], [rLand + 0.008, yBot]);
    }
    return latheFromPairs(pts, 28);
  }

  function buildExternalGearRingGeom(nTeeth, rRoot, rTip, rBore, height) {
    var sh = new THREE.Shape(), step = TAU / nTeeth;
    var fracs = [0, 0.22, 0.34, 0.66, 0.78];
    var rads = [rRoot, rRoot, rTip, rTip, rRoot];
    for (var i = 0; i < nTeeth; i++) {
      var a0 = i * step;
      for (var j = 0; j < 5; j++) {
        var a = a0 + step * fracs[j], r = rads[j];
        if (i === 0 && j === 0) sh.moveTo(r * cos(a), r * sin(a));
        else sh.lineTo(r * cos(a), r * sin(a));
      }
    }
    sh.closePath();
    var bore = new THREE.Path();
    bore.absarc(0, 0, rBore, 0, TAU, true);
    sh.holes.push(bore);
    var g = new THREE.ExtrudeGeometry(sh, {
      depth: height - 0.006, bevelEnabled: true,
      bevelThickness: 0.003, bevelSize: 0.0025, bevelSegments: 1, curveSegments: 24
    });
    g.rotateX(-HPI);
    g.translate(0, 0.003, 0);
    return g;
  }

  function buildPitchBearingParts() {
    var yRowHi = -1.34, yRowLo = -1.50, rBallPcd = 0.565, rBall = 0.042, nBalls = 22;

    // Sub-group 1: Inner bearing ring, 20-hole blade mounting flange, upper seal, encoder lugs
    var gInner = new THREE.Group();
    addMesh(gInner, buildBearingRacewayLathe(false, Y_BRG_TOP, Y_BRG_BOT + 0.02, yRowHi, yRowLo), mat.gMidDark, X_AXIS, 0, 0);
    var flGeom = makeHoledRingGeom(0.502, 0.345, R_BOLT_PCD, 0.020, N_ROOT_BOLTS, 0.104, true, 0.003, 0.0025, 8);
    addMesh(gInner, flGeom, mat.gMid, X_AXIS, -1.347, 0);
    addTorus(gInner, 0.562, 0.011, 8, 28, mat.seal, X_AXIS, Y_BRG_TOP - 0.008, 0, HPI, 0, 0);
    addTorus(gInner, 0.352, 0.008, 6, 24, mat.gBright, X_AXIS, Y_BRG_TOP - 0.004, 0, HPI, 0, 0);
    for (var idx = 0; idx < 4; idx++) {
      var ia = idx * HPI + PI * 0.25;
      addBox(gInner, 0.026, 0.044, 0.018, mat.gBright, X_AXIS + 0.338 * cos(ia), -1.295, 0.338 * sin(ia), 0, -ia, 0);
    }
    parts.push({ id: 'pitchbrg', obj: gInner, ex: [0, -0.74, 0] });

    // Sub-group 2: Double-row steel bearing balls (2 x 22) and retainer cages
    var gBalls = new THREE.Group();
    var ballGeom = new THREE.SphereGeometry(rBall, 10, 7);
    var spacerGeom = new THREE.CylinderGeometry(0.011, 0.011, 0.054, 6);
    var cageRailGeom = new THREE.TorusGeometry(rBallPcd, 0.007, 6, 28);
    var rowYs = [yRowHi, yRowLo];
    for (var rIdx = 0; rIdx < rowYs.length; rIdx++) {
      var ry = rowYs[rIdx], phase = rIdx * (PI / nBalls);
      addMesh(gBalls, cageRailGeom, mat.cage, X_AXIS, ry + 0.026, 0, HPI, 0, 0);
      addMesh(gBalls, cageRailGeom, mat.cage, X_AXIS, ry - 0.026, 0, HPI, 0, 0);
      for (var bi = 0; bi < nBalls; bi++) {
        var ba = phase + (bi / nBalls) * TAU;
        var sa = ba + PI / nBalls;
        addMesh(gBalls, ballGeom, mat.gBright, X_AXIS + rBallPcd * cos(ba), ry, rBallPcd * sin(ba));
        addMesh(gBalls, spacerGeom, mat.gMid, X_AXIS + rBallPcd * cos(sa), ry, rBallPcd * sin(sa));
      }
    }
    parts.push({ id: 'pitchbrg', obj: gBalls, ex: [0, -1.06, 0] });

    // Sub-group 3: Outer bearing ring, 48-tooth external pitch drive gear, hub bolts, grease fittings
    var gOuter = new THREE.Group();
    addMesh(gOuter, buildBearingRacewayLathe(true, Y_BRG_TOP - 0.01, Y_BRG_BOT, yRowHi, yRowLo), mat.gMidDark, X_AXIS, 0, 0);
    addMesh(gOuter, buildExternalGearRingGeom(48, 0.678, 0.742, 0.625, 0.220), mat.gMid, X_AXIS, -1.530, 0);
    addTorus(gOuter, 0.562, 0.011, 8, 28, mat.seal, X_AXIS, Y_BRG_BOT + 0.010, 0, HPI, 0, 0);
    addTorus(gOuter, 0.675, 0.008, 6, 28, mat.gBright, X_AXIS, Y_BRG_TOP - 0.022, 0, HPI, 0, 0);

    var nHubBolts = 24;
    var hubBoltHead = new THREE.CylinderGeometry(0.017, 0.017, 0.016, 6);
    var hubWasher = new THREE.CylinderGeometry(0.021, 0.021, 0.006, 8);
    var hubShank = new THREE.CylinderGeometry(0.010, 0.010, 0.032, 6);
    for (var hb = 0; hb < nHubBolts; hb++) {
      var ha = (hb / nHubBolts) * TAU;
      var hx = X_AXIS + 0.658 * cos(ha), hz = 0.658 * sin(ha);
      addMesh(gOuter, hubShank, mat.gMid, hx, Y_BRG_BOT - 0.012, hz);
      addMesh(gOuter, hubWasher, mat.gDark, hx, Y_BRG_BOT + 0.059, hz);
      addMesh(gOuter, hubBoltHead, mat.gBright, hx, Y_BRG_BOT + 0.070, hz, 0, ha, 0);
    }

    var nippleGeom = latheFromPairs([
      [0, 0], [0.014, 0], [0.014, 0.012], [0.009, 0.016],
      [0.009, 0.028], [0.013, 0.034], [0.007, 0.042], [0, 0.042]
    ], 8);
    for (var ni = 0; ni < 4; ni++) {
      var na = ni * HPI + 0.35;
      var nGrp = addOrientedGroup(gOuter, X_AXIS + 0.680 * cos(na), -1.280, 0.680 * sin(na), cos(na), 0, sin(na));
      addMesh(nGrp, nippleGeom, mat.gBright, 0, 0, 0);
      addCyl(nGrp, 0.008, 0.009, 0.009, 8, mat.seal, 0, 0.044, 0);
    }

    var plugA = 0.78;
    var pGrp = addOrientedGroup(gOuter, X_AXIS + 0.682 * cos(plugA), -1.285, 0.682 * sin(plugA), cos(plugA), 0, sin(plugA));
    addCyl(pGrp, 0.026, 0.026, 0.014, 12, mat.gDark, 0, 0.005, 0);
    addCyl(pGrp, 0.014, 0.014, 0.018, 6, mat.gBright, 0, 0.007, 0);

    parts.push({ id: 'pitchbrg', obj: gOuter, ex: [0, -1.38, 0] });
  }

  // PART 7: Leading edge protection sheath (id = 'lep')
  function buildLepPart() {
    var g = new THREE.Group();
    var uMax = 0.125, stepsHalf = 14, y0 = Y_SEC_BOT + 0.008, y1 = Y_SEC_TOP - 0.008;

    function sampleNoseWrap(uLim, dFn) {
      var pts = [], i, t, u;
      var isFn = typeof dFn === 'function';
      for (i = stepsHalf; i >= 1; i--) {
        t = i / stepsHalf;
        u = 0.002 + (uLim - 0.002) * t * t;
        pts.push(airfoilOffset(u, -1, isFn ? dFn(u / uLim) : dFn));
      }
      pts.push([X_LE + (isFn ? dFn(0) : dFn), 0]);
      for (i = 1; i <= stepsHalf; i++) {
        t = i / stepsHalf;
        u = 0.002 + (uLim - 0.002) * t * t;
        pts.push(airfoilOffset(u, 1, isFn ? dFn(u / uLim) : dFn));
      }
      return pts;
    }

    function addNoseBand(uLim, dOut, dIn, ya, yb, material, bevel, bSz, cSegs) {
      var poly = sampleNoseWrap(uLim, dOut).concat(sampleNoseWrap(uLim, dIn).reverse());
      return addMesh(g, extrudeXZAlongY(poly, ya, yb, bevel, bSz, cSegs), material, 0, 0, 0);
    }

    // Outer erosion shield, inner beige adhesive primer, and stagnation-line wear strip
    addNoseBand(uMax, function (f) { return 0.0065 + 0.0175 * (1 - 0.72 * f * f); }, 0.0065, y0, y1, mat.lepMat, true, 0.0022, 4);
    addNoseBand(uMax - 0.008, 0.0060, 0.0030, y0 + 0.008, y1 - 0.008, mat.beigeFilm, false, 0, 4);
    addNoseBand(0.022, function (f) { return 0.024 + 0.005 * (1 - f * f); }, 0.0235, y0 + 0.012, y1 - 0.012, mat.gMid, false, 0, 4);

    // Modular expansion joint bands and top/bottom end-trim sealing collars
    var seamPoly = sampleNoseWrap(uMax - 0.004, function (f) { return 0.011 + 0.016 * (1 - 0.68 * f * f); })
      .concat(sampleNoseWrap(uMax - 0.004, 0.0065).reverse());
    var seamYs = [0.24, 0.66, 1.08];
    for (var si = 0; si < seamYs.length; si++) {
      addMesh(g, extrudeXZAlongY(seamPoly, seamYs[si] - 0.010, seamYs[si] + 0.010, false, 0, 2), mat.gMidDark, 0, 0, 0);
    }
    addMesh(g, extrudeXZAlongY(seamPoly, y0, y0 + 0.014, false, 0, 2), mat.gDark, 0, 0, 0);
    addMesh(g, extrudeXZAlongY(seamPoly, y1 - 0.014, y1, false, 0, 2), mat.gDark, 0, 0, 0);

    parts.push({ id: 'lep', obj: g, ex: [0.92, 0.40, 0] });
  }

  // PART 8: Lightning protection system (id = 'lightning')
  function buildLightningPart() {
    var g = new THREE.Group();

    // Primary tip lightning receptor on outer suction face (sole vermilion key cap)
    var uRec = 0.19, yRec = 1.32;
    var recSurf = airfoilOffset(uRec, 1, 0.004), recNrm = airfoilNormal(uRec, 1);
    var recGrp = addOrientedGroup(g, recSurf[0], yRec, recSurf[1], recNrm[0], 0, recNrm[1]);
    addCyl(recGrp, 0.070, 0.074, 0.009, 16, mat.gBright, 0, 0.0045, 0);
    addCyl(recGrp, 0.078, 0.078, 0.004, 16, mat.beigeFilm, 0, 0.002, 0);
    addCyl(recGrp, 0.056, 0.060, 0.013, 16, mat.copper, 0, 0.012, 0);
    addCyl(recGrp, 0.036, 0.044, 0.018, 16, mat.vermilion, 0, 0.020, 0);
    for (var rb = 0; rb < 6; rb++) {
      var ra = (rb / 6) * TAU;
      addCyl(recGrp, 0.006, 0.006, 0.012, 6, mat.gBright, 0.063 * cos(ra), 0.009, 0.063 * sin(ra));
    }

    // Curved copper collector bridge over top edge and secondary copper arrestor disc
    var pRecO = airfoilOffset(uRec, 1, 0.015), pTopE = airfoilOffset(uRec, 1, 0.018);
    var bridgeCurve = new BladeLeadCurve([
      [pRecO[0], yRec + 0.055, pRecO[1]], [pTopE[0], 1.485, pTopE[1] + 0.005],
      [pTopE[0] - 0.03, 1.544, pTopE[1] - 0.055], [0.495, 1.548, 0.175],
      [0.422, 1.515, 0.095], [0.410, 1.400, 0.080]
    ]);
    addMesh(g, new THREE.TubeGeometry(bridgeCurve, 22, 0.011, 8, false), mat.copper, 0, 0, 0);
    addCyl(g, 0.044, 0.048, 0.014, 14, mat.gBright, 0.495, 1.552, 0.175);
    addCyl(g, 0.034, 0.038, 0.016, 14, mat.copper, 0.495, 1.560, 0.175);
    addHexBolt(g, 0.006, 0.022, false, mat.gBright, 0.495, 1.564, 0.175);

    // Bolted internal copper junction block beside forward shear web
    addChamferBlock(g, 0.034, 0.072, 0.052, 0.006, mat.copper, 0.410, 1.380, 0.080);
    addBox(g, 0.010, 0.080, 0.060, mat.beigeFilm, 0.391, 1.380, 0.080);
    addHexBolt(g, 0.007, 0.034, false, mat.gBright, 0.414, 1.400, 0.080, 0, 0, -HPI);
    addHexBolt(g, 0.007, 0.034, false, mat.gBright, 0.414, 1.360, 0.080, 0, 0, -HPI);

    // Braided copper down-conductor cable along forward shear web into hollow root
    var cableCurve = new BladeLeadCurve([
      [0.410, 1.350, 0.080], [0.410, 0.920, 0.080], [0.410, 0.420, 0.080],
      [0.410, -0.140, 0.080], [0.375, -0.360, 0.080], [0.335, -0.580, 0.078], [0.335, -0.940, 0.078]
    ]);
    addMesh(g, new THREE.TubeGeometry(cableCurve, 38, 0.0155, 10, false), mat.copper, 0, 0, 0);

    // 4 Insulated dielectric saddle clamps along forward web span
    var clampYs = [1.12, 0.72, 0.32, -0.06];
    for (var ci = 0; ci < clampYs.length; ci++) {
      var cy = clampYs[ci];
      addBox(g, 0.016, 0.040, 0.056, mat.beigeFilm, 0.392, cy, 0.080);
      addCyl(g, 0.021, 0.021, 0.024, 10, mat.copperMatte, 0.410, cy, 0.080);
      addBox(g, 0.028, 0.024, 0.050, mat.copperMatte, 0.402, cy, 0.080);
      addHexBolt(g, 0.0055, 0.024, false, mat.gBright, 0.410, cy, 0.104, 0, 0, -HPI);
      addHexBolt(g, 0.0055, 0.024, false, mat.gBright, 0.410, cy, 0.056, 0, 0, -HPI);
    }

    // 3 Strain-relief ferrules along root-entry bend
    var ferruleTs = [0.68, 0.78, 0.88];
    var tang = new THREE.Vector3(), upAxis = new THREE.Vector3(0, 1, 0), qF = new THREE.Quaternion();
    var ferGeom = new THREE.CylinderGeometry(0.020, 0.020, 0.024, 10);
    for (var fi = 0; fi < ferruleTs.length; fi++) {
      var fp = cableCurve.getPoint(ferruleTs[fi]);
      cableCurve.spline.getTangent(ferruleTs[fi], tang);
      qF.setFromUnitVectors(upAxis, tang.normalize());
      var fMesh = new THREE.Mesh(ferGeom, mat.copperMatte);
      fMesh.position.copy(fp);
      fMesh.quaternion.copy(qF);
      g.add(fMesh);
    }

    // Internal root curved copper earthing busbar, crimped lug, insulators, and spark-gap arrestor
    var yBus = -0.96, rBus = 0.275;
    addArcStrip(g, X_AXIS, rBus + 0.012, rBus - 0.012, -0.35, 0.95, 12, yBus - 0.024, yBus + 0.024, mat.copper, true, 0.002);
    addChamferBlock(g, 0.135, 0.044, 0.024, 0.006, mat.copper, 0.398, yBus, 0.078);
    addHexBolt(g, 0.008, 0.036, true, mat.gBright, 0.448, yBus, 0.078, HPI, 0, 0);

    var stGeom = latheFromPairs([
      [0, 0], [0.018, 0], [0.018, 0.008], [0.024, 0.015], [0.015, 0.022],
      [0.024, 0.030], [0.015, 0.038], [0.017, 0.048], [0, 0.048]
    ], 10);
    var stAngles = [-0.15, 0.78];
    for (var si = 0; si < stAngles.length; si++) {
      var sa = stAngles[si];
      var sGrp = addOrientedGroup(g, X_AXIS + (rBus + 0.012) * cos(sa), yBus, (rBus + 0.012) * sin(sa), cos(sa), 0, sin(sa));
      addMesh(sGrp, stGeom, mat.beigeFilm, 0, 0, 0);
      addCyl(sGrp, 0.022, 0.022, 0.008, 10, mat.gMid, 0, 0.050, 0);
    }

    var arrA = 0.52;
    var ax = X_AXIS + (rBus - 0.034) * cos(arrA), az = (rBus - 0.034) * sin(arrA);
    addCyl(g, 0.024, 0.024, 0.076, 12, mat.gDark, ax, yBus, az);
    addCyl(g, 0.027, 0.027, 0.014, 12, mat.copper, ax, yBus + 0.036, az);
    addCyl(g, 0.027, 0.027, 0.014, 12, mat.copper, ax, yBus - 0.036, az);

    parts.push({ id: 'lightning', obj: g, ex: [0.56, 0.44, 0.52] });
  }

  buildShellParts();
  buildSparCapParts();
  buildWebParts();
  buildCoreParts();
  buildRootParts();
  buildPitchBearingParts();
  buildLepPart();
  buildLightningPart();

  return parts;
};
