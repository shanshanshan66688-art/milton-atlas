window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.pv_paste = function (THREE) {
  var parts = [];

  var mat = {
    darkSteel: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.72, roughness: 0.42 }),
    waferSi: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.45, roughness: 0.18 }),
    midDarkSteel: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.76, roughness: 0.36 }),
    midSteel: new THREE.MeshStandardMaterial({ color: 0x6c7580, metalness: 0.78, roughness: 0.32 }),
    lightSteel: new THREE.MeshStandardMaterial({ color: 0x7e8791, metalness: 0.82, roughness: 0.28 }),
    machined: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.86, roughness: 0.22 }),
    silverPowder: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.92, roughness: 0.14 }),
    bolt: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.88, roughness: 0.20 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.88, roughness: 0.24 }),
    copperHeater: new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.82, roughness: 0.30 }),
    beigeRefractory: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.08, roughness: 0.74 }),
    beigePaste: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.16, roughness: 0.34 }),
    beigeFrit: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.12, roughness: 0.20 }),
    beigeEmulsion: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.10, roughness: 0.52 }),
    vermilion: new THREE.MeshStandardMaterial({ color: 0xc8102e, metalness: 0.22, roughness: 0.38 })
  };

  class PipeCurve extends THREE.Curve {
    constructor(pts) {
      super();
      this.spline = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.3);
    }
    getPoint(t, target) {
      return this.spline.getPoint(t, target || new THREE.Vector3());
    }
  }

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

  function addCyl(parent, rT, rB, h, segs, material, x, y, z, rx, ry, rz) {
    return addMesh(parent, new THREE.CylinderGeometry(rT, rB, h, segs), material, x, y, z, rx, ry, rz);
  }

  function addSphere(parent, r, ws, hs, material, x, y, z) {
    return addMesh(parent, new THREE.SphereGeometry(r, ws, hs), material, x, y, z);
  }

  function makePolyShape(pts) {
    var s = new THREE.Shape();
    s.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
    s.closePath();
    return s;
  }

  function makeExtrude(shape, depth, bevel, bevelSz, curveSegs) {
    var g = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: !!bevel,
      bevelThickness: bevel ? (bevelSz || 0.002) : 0,
      bevelSize: bevel ? (bevelSz || 0.002) : 0,
      bevelSegments: bevel ? 1 : 0,
      curveSegments: curveSegs || 8
    });
    g.translate(0, 0, -depth * 0.5);
    return g;
  }

  function addChamferBox(parent, w, h, d, ch, material, x, y, z, rx, ry, rz) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var c = Math.min(ch, hw * 0.4, hh * 0.4);
    var s = makePolyShape([
      [-hw + c, -hh], [hw - c, -hh], [hw, -hh + c], [hw, hh - c],
      [hw - c, hh], [-hw + c, hh], [-hw, hh - c], [-hw, -hh + c]
    ]);
    return addMesh(parent, makeExtrude(s, d, false, 0, 4), material, x, y, z, rx, ry, rz);
  }

  function addBolt(parent, r, len, withNut, material, x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    var mB = material || mat.bolt;
    var hH = r * 1.3;
    var hR = r * 1.9;
    var wR = r * 2.25;
    var wH = r * 0.35;
    addCyl(g, r, r, len, 8, mB, 0, 0, 0);
    addCyl(g, hR, hR, hH, 6, mB, 0, len * 0.5 + hH * 0.5, 0);
    addCyl(g, wR, wR, wH, 8, mat.lightSteel, 0, len * 0.5 - wH * 0.5, 0);
    if (withNut) {
      addCyl(g, wR, wR, wH, 8, mat.lightSteel, 0, -len * 0.5 + wH * 0.5, 0);
      addCyl(g, hR, hR, hH, 6, mB, 0, -len * 0.5 - hH * 0.5, 0);
    }
    parent.add(g);
    return g;
  }

  function addFlangeRing(parent, rIn, rOut, thick, segs, material, x, y, z, rx, ry, rz) {
    var s = new THREE.Shape();
    s.absarc(0, 0, rOut, 0, Math.PI * 2, false);
    var h = new THREE.Path();
    h.absarc(0, 0, rIn, 0, Math.PI * 2, true);
    s.holes.push(h);
    var g = makeExtrude(s, thick, true, 0.0015, segs || 14);
    g.rotateX(Math.PI * 0.5);
    return addMesh(parent, g, material, x, y, z, rx, ry, rz);
  }

  function addBoltCircle(parent, rBolt, count, bRad, bLen, withNut, cx, cy, cz, rx, ry, rz) {
    var grp = new THREE.Group();
    grp.position.set(cx || 0, cy || 0, cz || 0);
    if (rx || ry || rz) grp.rotation.set(rx || 0, ry || 0, rz || 0);
    for (var i = 0; i < count; i++) {
      var a = (i / count) * Math.PI * 2;
      addBolt(grp, bRad, bLen, withNut, mat.bolt, Math.cos(a) * rBolt, 0, Math.sin(a) * rBolt);
    }
    parent.add(grp);
    return grp;
  }

  function addLevelingFoot(parent, x, yBase, z, rPad) {
    var r = rPad || 0.036;
    addCyl(parent, r, r * 1.08, 0.016, 10, mat.darkSteel, x, yBase + 0.008, z);
    addCyl(parent, r * 0.65, r * 0.72, 0.012, 10, mat.midSteel, x, yBase + 0.022, z);
    addCyl(parent, r * 0.30, r * 0.30, 0.042, 8, mat.machined, x, yBase + 0.044, z);
    addCyl(parent, r * 0.52, r * 0.52, 0.012, 6, mat.bolt, x, yBase + 0.042, z);
  }

  function addPipeRun(parent, pts, radius, segs, material) {
    var c = new PipeCurve(pts);
    var g = new THREE.TubeGeometry(c, segs || 16, radius, 8, false);
    return addMesh(parent, g, material, 0, 0, 0);
  }

  function addSolarWafer(parent, cx, cy, cz, size, withGrid, withBusbars) {
    var hs = size * 0.5;
    var ch = size * 0.085;
    var wShape = makePolyShape([
      [-hs + ch, -hs], [hs - ch, -hs], [hs, -hs + ch], [hs, hs - ch],
      [hs - ch, hs], [-hs + ch, hs], [-hs, hs - ch], [-hs, -hs + ch]
    ]);
    var wGeom = makeExtrude(wShape, 0.010, false, 0, 4);
    wGeom.rotateX(Math.PI * 0.5);
    addMesh(parent, wGeom, mat.waferSi, cx, cy, cz);

    var fIn = hs - 0.014;
    addBox(parent, size - 0.028, 0.002, 0.006, mat.beigeEmulsion, cx, cy + 0.006, cz - fIn);
    addBox(parent, size - 0.028, 0.002, 0.006, mat.beigeEmulsion, cx, cy + 0.006, cz + fIn);
    addBox(parent, 0.006, 0.002, size - 0.028, mat.beigeEmulsion, cx - fIn, cy + 0.006, cz);
    addBox(parent, 0.006, 0.002, size - 0.028, mat.beigeEmulsion, cx + fIn, cy + 0.006, cz);

    if (withBusbars) {
      var bbOffs = [-size * 0.28, 0, size * 0.28];
      for (var b = 0; b < bbOffs.length; b++) {
        addBox(parent, size * 0.84, 0.0028, 0.009, mat.silverPowder, cx, cy + 0.0064, cz + bbOffs[b]);
      }
    }
    if (withGrid) {
      var nF = 9;
      var span = size * 0.78;
      for (var f = 0; f < nF; f++) {
        var fx = cx - span * 0.5 + span * (f / (nF - 1));
        addBox(parent, 0.0032, 0.0022, size * 0.82, mat.silverPowder, fx, cy + 0.0062, cz);
      }
    }
  }

  function addSpecimenPedestal(parent, cx, yBase, cz, radius, isOctagon) {
    var hBase = 0.026;
    var hBody = 0.072;
    if (isOctagon) {
      addCyl(parent, radius * 1.04, radius * 1.08, hBase, 8, mat.darkSteel, cx, yBase + hBase * 0.5, cz, 0, Math.PI / 8, 0);
      addCyl(parent, radius * 0.96, radius * 0.99, hBody, 8, mat.midDarkSteel, cx, yBase + hBase + hBody * 0.5, cz, 0, Math.PI / 8, 0);
      addFlangeRing(parent, radius * 0.80, radius * 1.00, 0.022, 8, mat.lightSteel, cx, yBase + hBase + hBody + 0.011, cz, 0, Math.PI / 8, 0);
    } else {
      addCyl(parent, radius * 1.04, radius * 1.08, hBase, 16, mat.darkSteel, cx, yBase + hBase * 0.5, cz);
      addCyl(parent, radius * 0.94, radius * 0.98, hBody, 16, mat.midDarkSteel, cx, yBase + hBase + hBody * 0.5, cz);
      addFlangeRing(parent, radius * 0.78, radius * 0.98, 0.024, 16, mat.lightSteel, cx, yBase + hBase + hBody + 0.012, cz);
    }
    for (var i = 0; i < 4; i++) {
      var a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
      var ex = cx + Math.cos(a) * (radius * 0.98);
      var ez = cz + Math.sin(a) * (radius * 0.98);
      addBox(parent, 0.024, 0.020, 0.030, mat.midSteel, ex, yBase + 0.020, ez, 0, -a, 0);
      addBolt(parent, 0.0045, 0.018, false, mat.bolt, ex, yBase + 0.032, ez);
    }
    for (var r = 0; r < 8; r++) {
      var ra = (r / 8) * Math.PI * 2;
      addBox(parent, 0.008, hBody * 0.72, 0.014, mat.midSteel,
        cx + Math.cos(ra) * (radius * 0.95), yBase + hBase + hBody * 0.5,
        cz + Math.sin(ra) * (radius * 0.95), 0, -ra, 0);
    }
    addCyl(parent, radius * 0.79, radius * 0.79, 0.010, 14, mat.darkSteel, cx, yBase + hBase + hBody - 0.002, cz);
  }

  // =========================================================================
  // 1. SILVER POWDER (id = 'silver')
  // =========================================================================
  function buildSilverPowder() {
    var g = new THREE.Group();
    var cx = -1.68;
    var yBase = -0.65;
    var cz = 0.44;
    var trayR = 0.20;
    addSpecimenPedestal(g, cx, yBase, cz, trayR, false);

    var bedY = yBase + 0.104;
    var spheres = [
      [0.000, 0.036, 0.000, 0.044],
      [-0.072, 0.034, -0.042, 0.040],
      [0.070, 0.034, -0.048, 0.041],
      [-0.078, 0.032, 0.044, 0.038],
      [0.068, 0.035, 0.052, 0.042],
      [0.002, 0.032, -0.088, 0.037],
      [-0.008, 0.033, 0.088, 0.039],
      [-0.118, 0.026, -0.002, 0.030],
      [0.116, 0.028, 0.004, 0.032],
      [-0.056, 0.026, -0.102, 0.028],
      [0.062, 0.026, -0.098, 0.029],
      [-0.064, 0.027, 0.098, 0.030],
      [0.058, 0.025, 0.104, 0.027],
      [-0.042, 0.086, -0.022, 0.038],
      [0.044, 0.088, -0.018, 0.039],
      [0.004, 0.085, 0.046, 0.037],
      [-0.044, 0.080, 0.048, 0.032],
      [0.048, 0.082, 0.046, 0.033],
      [0.000, 0.082, -0.058, 0.034],
      [-0.022, 0.136, 0.006, 0.036],
      [0.030, 0.132, 0.012, 0.034],
      [0.004, 0.134, -0.026, 0.033],
      [0.002, 0.180, -0.004, 0.040]
    ];
    for (var i = 0; i < spheres.length; i++) {
      var sp = spheres[i];
      var sMat = (i % 4 === 0) ? mat.machined : mat.silverPowder;
      addSphere(g, sp[3], 12, 10, sMat, cx + sp[0], bedY + sp[1], cz + sp[2]);
    }

    // Small calibration ring & datum pin on dish rim
    addCyl(g, 0.012, 0.012, 0.026, 8, mat.machined, cx + trayR * 0.88, yBase + 0.125, cz - 0.01);
    addMesh(g, new THREE.TorusGeometry(0.014, 0.0035, 6, 12), mat.midSteel, cx + trayR * 0.88, yBase + 0.138, cz - 0.01, Math.PI * 0.5, 0, 0);

    parts.push({ id: 'silver', obj: g, ex: [-0.88, 0.22, 0.68] });
  }

  // =========================================================================
  // 2. GLASS FRIT POWDER (id = 'frit')
  // =========================================================================
  function buildGlassFrit() {
    var g = new THREE.Group();
    var cx = -1.22;
    var yBase = -0.65;
    var cz = 0.52;
    var trayR = 0.195;
    addSpecimenPedestal(g, cx, yBase, cz, trayR, true);

    // Side crucible lifting lugs
    for (var sx = -1; sx <= 1; sx += 2) {
      addChamferBox(g, 0.026, 0.036, 0.052, 0.006, mat.midSteel, cx + sx * (trayR + 0.008), yBase + 0.088, cz);
      addCyl(g, 0.007, 0.007, 0.032, 8, mat.machined, cx + sx * (trayR + 0.012), yBase + 0.094, cz, Math.PI * 0.5, 0, 0);
    }

    var bedY = yBase + 0.104;
    var dodecGeom = new THREE.DodecahedronGeometry(1, 0);
    var icosaGeom = new THREE.IcosahedronGeometry(1, 0);

    var shardSpecs = [
      [0.000, 0.036, 0.000, 0.044, 0.032, 0.038, 0.4, 0.7, 0.2, 0],
      [-0.072, 0.030, -0.040, 0.042, 0.028, 0.034, 1.1, 0.3, 0.8, 1],
      [0.074, 0.032, -0.036, 0.038, 0.030, 0.042, 0.2, 1.4, 0.5, 0],
      [-0.068, 0.031, 0.048, 0.040, 0.026, 0.036, 0.9, 0.6, 1.3, 1],
      [0.066, 0.030, 0.052, 0.044, 0.028, 0.032, 1.5, 0.2, 0.6, 0],
      [0.004, 0.028, -0.082, 0.038, 0.024, 0.034, 0.6, 1.1, 0.3, 1],
      [-0.006, 0.028, 0.086, 0.040, 0.025, 0.032, 1.2, 0.8, 0.9, 0],
      [-0.112, 0.022, 0.006, 0.032, 0.022, 0.028, 0.5, 0.4, 1.1, 1],
      [0.110, 0.024, 0.008, 0.034, 0.022, 0.026, 0.8, 1.2, 0.4, 0],
      [-0.052, 0.022, -0.094, 0.030, 0.020, 0.026, 1.4, 0.5, 0.7, 0],
      [0.056, 0.023, -0.092, 0.032, 0.022, 0.026, 0.3, 0.9, 1.2, 1],
      [-0.058, 0.023, 0.094, 0.030, 0.021, 0.028, 0.7, 1.5, 0.3, 1],
      [0.056, 0.022, 0.096, 0.032, 0.020, 0.026, 1.0, 0.4, 0.8, 0],
      [-0.038, 0.076, -0.018, 0.040, 0.028, 0.034, 0.8, 0.2, 1.1, 1],
      [0.042, 0.078, -0.014, 0.038, 0.028, 0.036, 0.3, 1.3, 0.6, 0],
      [0.002, 0.075, 0.042, 0.038, 0.026, 0.034, 1.2, 0.7, 0.4, 1],
      [-0.038, 0.070, 0.046, 0.032, 0.024, 0.028, 0.5, 1.0, 0.9, 0],
      [0.044, 0.072, 0.042, 0.034, 0.024, 0.030, 1.4, 0.3, 0.5, 1],
      [0.000, 0.072, -0.054, 0.034, 0.024, 0.030, 0.9, 1.1, 0.2, 0],
      [-0.018, 0.120, 0.006, 0.038, 0.026, 0.032, 0.4, 0.8, 1.3, 0],
      [0.026, 0.118, 0.010, 0.036, 0.026, 0.030, 1.1, 0.5, 0.7, 1],
      [0.004, 0.158, -0.004, 0.042, 0.030, 0.036, 0.6, 1.2, 0.5, 0]
    ];

    for (var i = 0; i < shardSpecs.length; i++) {
      var sh = shardSpecs[i];
      var geom = sh[9] === 0 ? dodecGeom : icosaGeom;
      var fMat = (i % 3 === 0) ? mat.beigeRefractory : mat.beigeFrit;
      var m = new THREE.Mesh(geom, fMat);
      m.position.set(cx + sh[0], bedY + sh[1], cz + sh[2]);
      m.scale.set(sh[3], sh[4], sh[5]);
      m.rotation.set(sh[6], sh[7], sh[8]);
      g.add(m);
    }

    // Two sharp angular fractured prism chips on top for milled-frit silhouette
    var chipPts = [[-0.028, -0.014], [0.022, -0.018], [0.030, 0.006], [0.008, 0.022], [-0.024, 0.014]];
    var chipGeom = makeExtrude(makePolyShape(chipPts), 0.016, true, 0.002, 2);
    addMesh(g, chipGeom, mat.beigeFrit, cx - 0.048, bedY + 0.112, cz + 0.016, 0.6, 0.4, -0.5);
    addMesh(g, chipGeom, mat.beigeRefractory, cx + 0.052, bedY + 0.106, cz - 0.022, -0.5, 0.8, 0.4);

    parts.push({ id: 'frit', obj: g, ex: [-0.42, -0.26, 0.92] });
  }

  // =========================================================================
  // 3. SILVER-COATED COPPER POWDER (id = 'copper') — Half-Sectioned Core-Shell
  // =========================================================================
  function makeHalfShellGroup(rIn, rOut, segs) {
    var grp = new THREE.Group();
    var pts = [];
    var nArc = 10;
    for (var i = 0; i <= nArc; i++) {
      var th = -Math.PI * 0.5 + Math.PI * (i / nArc);
      pts.push(new THREE.Vector2(Math.max(0.001, Math.cos(th) * rOut), Math.sin(th) * rOut));
    }
    for (var j = nArc; j >= 0; j--) {
      var th2 = -Math.PI * 0.5 + Math.PI * (j / nArc);
      pts.push(new THREE.Vector2(Math.max(0.001, Math.cos(th2) * rIn), Math.sin(th2) * rIn));
    }
    var shellGeom = new THREE.LatheGeometry(pts, segs || 14, Math.PI * 0.5, Math.PI);
    addMesh(grp, shellGeom, mat.silverPowder, 0, 0, 0);

    var capGeom = new THREE.RingGeometry(rIn, rOut, segs || 14);
    addMesh(grp, capGeom, mat.machined, 0, 0, 0);
    return grp;
  }

  function buildCopperCoreShell() {
    var gBase = new THREE.Group();
    var cx = -0.76;
    var yBase = -0.65;
    var cz = 0.44;
    var trayR = 0.20;
    addSpecimenPedestal(gBase, cx, yBase, cz, trayR, false);

    var bedY = yBase + 0.104;
    // Central raised cradle collar for hero Ag-coated Cu sphere
    addCyl(gBase, 0.068, 0.078, 0.044, 14, mat.midSteel, cx, bedY + 0.022, cz);
    addFlangeRing(gBase, 0.056, 0.072, 0.010, 14, mat.lightSteel, cx, bedY + 0.046, cz);

    // Hero copper core sphere
    var heroY = bedY + 0.148;
    var heroRIn = 0.096;
    var heroROut = 0.122;
    addSphere(gBase, heroRIn - 0.002, 16, 12, mat.copper, cx, heroY, cz);

    // 6 smaller surrounding Ag-coated Cu core-shell particles in the tray
    var subAngles = [0.2, 1.25, 2.3, 3.35, 4.4, 5.45];
    for (var i = 0; i < subAngles.length; i++) {
      var a = subAngles[i];
      var dist = 0.118;
      var sx = cx + Math.cos(a) * dist;
      var sz = cz + Math.sin(a) * dist;
      var rCore = 0.028 + (i % 2) * 0.005;
      var rShell = rCore + 0.009;
      var sy = bedY + rShell + 0.002;
      addSphere(gBase, rCore - 0.001, 10, 8, mat.copper, sx, sy, sz);
      var subShell = makeHalfShellGroup(rCore, rShell, 10);
      subShell.position.set(sx, sy, sz);
      subShell.rotation.set(0.18, a * 0.25 - 0.2, 0);
      gBase.add(subShell);
    }

    parts.push({ id: 'copper', obj: gBase, ex: [-0.08, 0.16, 0.92] });

    // Separate exploded hero silver outer shell (lifts off the copper core on explode)
    var gShell = new THREE.Group();
    var heroShell = makeHalfShellGroup(heroRIn, heroROut, 16);
    heroShell.position.set(cx, heroY, cz);
    gShell.add(heroShell);

    // Subtle coating-thickness gauge collar on top pole of hero shell
    addCyl(gShell, 0.012, 0.014, 0.012, 10, mat.lightSteel, cx, heroY + heroROut + 0.004, cz - 0.014);
    parts.push({ id: 'copper', obj: gShell, ex: [-0.08, 0.48, 0.68] });
  }

  // =========================================================================
  // 4. ORGANIC VEHICLE MIXING TANK (id = 'vehicle')
  // =========================================================================
  function buildVehicleTank() {
    var cx = -1.28;
    var yBase = -0.65;
    var cz = -0.24;
    var rIn = 0.295;
    var rOut = 0.330;
    var yTankBot = -0.40;
    var yTankTop = 0.16;
    var tankH = yTankTop - yTankBot;
    var yTankMid = (yTankBot + yTankTop) * 0.5;

    // --- Sub-group A: Cutaway Jacketed Tank Body, Support Frame & Discharge Valve ---
    var gBody = new THREE.Group();

    // 3 heavy support legs with cross-brace ring and leveling feet
    for (var i = 0; i < 3; i++) {
      var a = (i / 3) * Math.PI * 2 + Math.PI * 0.18;
      var lx = cx + Math.cos(a) * (rOut - 0.02);
      var lz = cz + Math.sin(a) * (rOut - 0.02);
      addLevelingFoot(gBody, lx, yBase, lz, 0.034);
      addCyl(gBody, 0.022, 0.024, 0.24, 10, mat.midDarkSteel, lx, yBase + 0.165, lz);
      addChamferBox(gBody, 0.048, 0.072, 0.028, 0.006, mat.midSteel,
        cx + Math.cos(a) * (rOut + 0.004), yTankBot + 0.045, cz + Math.sin(a) * (rOut + 0.004), 0, -a, 0);
      addBolt(gBody, 0.006, 0.024, false, mat.bolt,
        cx + Math.cos(a) * (rOut + 0.018), yTankBot + 0.045, cz + Math.sin(a) * (rOut + 0.018), 0, -a, Math.PI * 0.5);
    }
    addFlangeRing(gBody, rOut - 0.045, rOut - 0.005, 0.018, 16, mat.darkSteel, cx, yBase + 0.11, cz);

    // 270-degree cutaway tank wall (front-right 90 deg sector cut open to show slurry & agitator)
    var phiStart = Math.PI * 0.55;
    var phiLen = Math.PI * 1.48;
    var wallPts = [
      new THREE.Vector2(0.042, -0.072),
      new THREE.Vector2(0.180, -0.056),
      new THREE.Vector2(rOut, 0.0),
      new THREE.Vector2(rOut, tankH),
      new THREE.Vector2(rIn, tankH),
      new THREE.Vector2(rIn, 0.014),
      new THREE.Vector2(0.170, -0.036),
      new THREE.Vector2(0.042, -0.050)
    ];
    var vesselGeom = new THREE.LatheGeometry(wallPts, 18, phiStart, phiLen);
    addMesh(gBody, vesselGeom, mat.midSteel, cx, yTankBot, cz);

    // Solid vertical section-cut end-caps closing the 2 cutaway wall edges
    var cutAngles = [phiStart, phiStart + phiLen];
    for (var ca = 0; ca < cutAngles.length; ca++) {
      var ang = cutAngles[ca];
      var rMid = (rIn + rOut) * 0.5;
      addBox(gBody, rOut - rIn, tankH, 0.010, mat.lightSteel,
        cx + Math.sin(ang) * rMid, yTankMid, cz + Math.cos(ang) * rMid, 0, ang, 0);
    }

    // Outer cooling jacket ribs & reinforcing bands around the 270 deg shell
    var bandYs = [yTankBot + 0.12, yTankMid, yTankTop - 0.12];
    for (var b = 0; b < bandYs.length; b++) {
      var bandPts = [
        new THREE.Vector2(rOut, -0.012),
        new THREE.Vector2(rOut + 0.018, -0.010),
        new THREE.Vector2(rOut + 0.018, 0.010),
        new THREE.Vector2(rOut, 0.012)
      ];
      addMesh(gBody, new THREE.LatheGeometry(bandPts, 18, phiStart, phiLen), mat.lightSteel, cx, bandYs[b], cz);
    }

    // Top bolted vessel flange ring (full 360 deg ring on rim so lid seats cleanly)
    addFlangeRing(gBody, rIn, rOut + 0.042, 0.026, 18, mat.lightSteel, cx, yTankTop + 0.013, cz);

    // Internal vertical mixing baffles (2 stainless baffles welded to inner wall)
    var bafAngles = [Math.PI * 0.9, Math.PI * 1.65];
    for (var bf = 0; bf < bafAngles.length; bf++) {
      var ba = bafAngles[bf];
      var rBaf = rIn - 0.022;
      addBox(gBody, 0.040, tankH * 0.78, 0.008, mat.machined,
        cx + Math.sin(ba) * rBaf, yTankMid - 0.02, cz + Math.cos(ba) * rBaf, 0, ba, 0);
    }

    // Organic vehicle slurry volume inside tank (cutaway sector matches wall)
    var slurryH = tankH * 0.56;
    var slPts = [
      new THREE.Vector2(0.002, 0.0),
      new THREE.Vector2(rIn - 0.008, 0.0),
      new THREE.Vector2(rIn - 0.008, slurryH),
      new THREE.Vector2(0.002, slurryH)
    ];
    addMesh(gBody, new THREE.LatheGeometry(slPts, 16, phiStart + 0.04, phiLen - 0.08), mat.beigePaste, cx, yTankBot + 0.012, cz);
    // Flat cutaway faces of the slurry meniscus
    for (var sf = 0; sf < 2; sf++) {
      var sa = sf === 0 ? (phiStart + 0.04) : (phiStart + phiLen - 0.04);
      var rHalf = (rIn - 0.008) * 0.5;
      addBox(gBody, rIn - 0.008, slurryH, 0.006, mat.beigePaste,
        cx + Math.sin(sa) * rHalf, yTankBot + 0.012 + slurryH * 0.5, cz + Math.cos(sa) * rHalf, 0, sa, 0);
    }

    // Bottom discharge nozzle, tri-clamp valve & handwheel
    addCyl(gBody, 0.044, 0.044, 0.065, 12, mat.midSteel, cx, yTankBot - 0.095, cz);
    addFlangeRing(gBody, 0.022, 0.064, 0.016, 12, mat.lightSteel, cx, yTankBot - 0.130, cz);
    addPipeRun(gBody, [
      new THREE.Vector3(cx, yTankBot - 0.132, cz),
      new THREE.Vector3(cx, yTankBot - 0.175, cz),
      new THREE.Vector3(cx + 0.14, yTankBot - 0.175, cz + 0.08),
      new THREE.Vector3(cx + 0.26, yTankBot - 0.175, cz + 0.10)
    ], 0.022, 14, mat.machined);
    // Discharge valve body & handwheel
    addCyl(gBody, 0.032, 0.032, 0.056, 10, mat.midDarkSteel, cx + 0.17, yTankBot - 0.175, cz + 0.085, 0, 0, Math.PI * 0.5);
    addCyl(gBody, 0.010, 0.010, 0.052, 8, mat.machined, cx + 0.17, yTankBot - 0.132, cz + 0.085);
    addMesh(gBody, new THREE.TorusGeometry(0.036, 0.006, 6, 12), mat.darkSteel, cx + 0.17, yTankBot - 0.106, cz + 0.085, Math.PI * 0.5, 0, 0);

    // Side jacket thermal circulation pipe stubs on -X side
    for (var jz = -1; jz <= 1; jz += 2) {
      var jy = yTankMid + jz * 0.15;
      addCyl(gBody, 0.018, 0.018, 0.075, 10, mat.midSteel, cx - rOut - 0.032, jy, cz, 0, 0, Math.PI * 0.5);
      addFlangeRing(gBody, 0.012, 0.034, 0.012, 10, mat.lightSteel, cx - rOut - 0.068, jy, cz, 0, 0, Math.PI * 0.5);
    }

    parts.push({ id: 'vehicle', obj: gBody, ex: [-0.36, -0.18, -0.26] });

    // --- Sub-group B: Top Flange Cover, Feed Hopper, Sight Port & Drive Motor ---
    var gLid = new THREE.Group();
    var yLid = yTankTop + 0.036;
    // Main bolted cover plate + dished crown
    addCyl(gLid, rOut + 0.042, rOut + 0.042, 0.022, 18, mat.midSteel, cx, yLid, cz);
    addCyl(gLid, rOut * 0.86, rOut * 0.96, 0.036, 16, mat.midDarkSteel, cx, yLid + 0.028, cz);
    addBoltCircle(gLid, rOut + 0.020, 12, 0.0065, 0.042, true, cx, yLid - 0.006, cz);

    // Powder/solvent feed hopper funnel on left-front of lid
    var hx = cx - 0.155;
    var hz = cz + 0.115;
    addCyl(gLid, 0.038, 0.038, 0.045, 12, mat.lightSteel, hx, yLid + 0.048, hz);
    addFlangeRing(gLid, 0.032, 0.056, 0.012, 12, mat.machined, hx, yLid + 0.072, hz);
    addCyl(gLid, 0.082, 0.036, 0.088, 14, mat.midSteel, hx, yLid + 0.118, hz);
    addFlangeRing(gLid, 0.072, 0.090, 0.012, 14, mat.lightSteel, hx, yLid + 0.164, hz);

    // Vacuum / vent gauge port on right-rear of lid
    var vx = cx + 0.165;
    var vz = cz - 0.095;
    addCyl(gLid, 0.024, 0.024, 0.078, 10, mat.midSteel, vx, yLid + 0.062, vz);
    addCyl(gLid, 0.040, 0.040, 0.024, 12, mat.machined, vx, yLid + 0.116, vz, Math.PI * 0.5, 0, 0);
    addCyl(gLid, 0.032, 0.032, 0.028, 12, mat.darkSteel, vx, yLid + 0.116, vz, Math.PI * 0.5, 0, 0);

    // Central mechanical seal housing, reducer gearbox & ribbed vertical drive motor
    addCyl(gLid, 0.066, 0.078, 0.058, 14, mat.lightSteel, cx, yLid + 0.068, cz);
    addFlangeRing(gLid, 0.042, 0.084, 0.014, 14, mat.machined, cx, yLid + 0.102, cz);
    addBoltCircle(gLid, 0.068, 6, 0.005, 0.024, false, cx, yLid + 0.108, cz);
    // Gearbox cylinder
    addCyl(gLid, 0.078, 0.078, 0.095, 14, mat.midDarkSteel, cx, yLid + 0.156, cz);
    // Electric motor stator with cooling fins
    addCyl(gLid, 0.088, 0.088, 0.156, 14, mat.darkSteel, cx, yLid + 0.285, cz);
    for (var fi = 0; fi < 10; fi++) {
      var fa = (fi / 10) * Math.PI * 2;
      addBox(gLid, 0.008, 0.132, 0.018, mat.midSteel,
        cx + Math.cos(fa) * 0.092, yLid + 0.285, cz + Math.sin(fa) * 0.092, 0, -fa, 0);
    }
    // Motor top fan cowl & terminal junction box
    addCyl(gLid, 0.072, 0.088, 0.044, 14, mat.midSteel, cx, yLid + 0.382, cz);
    addChamferBox(gLid, 0.068, 0.076, 0.052, 0.008, mat.midDarkSteel, cx + 0.108, yLid + 0.285, cz);

    parts.push({ id: 'vehicle', obj: gLid, ex: [-0.36, 0.72, -0.26] });

    // --- Sub-group C: Agitator Shaft, Pitched Turbine & Anchor Scraper Impeller ---
    var gAgit = new THREE.Group();
    // Main central shaft & flanged coupling
    addCyl(gAgit, 0.022, 0.022, 0.62, 12, mat.machined, cx, yTankMid + 0.04, cz);
    addCyl(gAgit, 0.044, 0.044, 0.036, 12, mat.lightSteel, cx, yTankTop - 0.02, cz);
    addBoltCircle(gAgit, 0.034, 4, 0.0045, 0.044, false, cx, yTankTop - 0.02, cz);

    // Upper 4-blade pitched turbine impeller
    var yTurb = yTankMid + 0.04;
    addCyl(gAgit, 0.046, 0.046, 0.042, 12, mat.midSteel, cx, yTurb, cz);
    for (var tb = 0; tb < 4; tb++) {
      var ta = (tb / 4) * Math.PI * 2;
      var bladeGrp = new THREE.Group();
      bladeGrp.position.set(cx, yTurb, cz);
      bladeGrp.rotation.y = ta;
      addChamferBox(bladeGrp, 0.145, 0.044, 0.008, 0.005, mat.machined, 0.112, 0, 0, 0.52, 0, 0);
      addCyl(bladeGrp, 0.010, 0.010, 0.028, 8, mat.lightSteel, 0.052, 0, 0, 0, 0, Math.PI * 0.5);
      gAgit.add(bladeGrp);
    }

    // Lower anchor/scraper paddle frame with beige PTFE wiper strips
    var yAnch = yTankBot + 0.10;
    addCyl(gAgit, 0.048, 0.048, 0.044, 12, mat.midSteel, cx, yAnch, cz);
    addBox(gAgit, 0.44, 0.024, 0.018, mat.lightSteel, cx, yAnch, cz);
    for (var ax = -1; ax <= 1; ax += 2) {
      addBox(gAgit, 0.022, 0.24, 0.018, mat.lightSteel, cx + ax * 0.215, yAnch + 0.11, cz);
      // PTFE wall-scraper blade in beige
      addBox(gAgit, 0.014, 0.22, 0.028, mat.beigeEmulsion, cx + ax * 0.232, yAnch + 0.11, cz, 0, ax * 0.28, 0);
      addBolt(gAgit, 0.004, 0.026, false, mat.bolt, cx + ax * 0.222, yAnch + 0.17, cz, 0, 0, Math.PI * 0.5);
      addBolt(gAgit, 0.004, 0.026, false, mat.bolt, cx + ax * 0.222, yAnch + 0.05, cz, 0, 0, Math.PI * 0.5);
    }
    // Lower steady bearing tip
    addCyl(gAgit, 0.024, 0.016, 0.042, 10, mat.beigeRefractory, cx, yTankBot + 0.018, cz);

    parts.push({ id: 'vehicle', obj: gAgit, ex: [-0.36, 0.34, -0.26] });
  }

  // =========================================================================
  // 5. SCREEN PRINTING STENCIL & MESH (id = 'screen')
  // =========================================================================
  function buildScreenStencil() {
    var g = new THREE.Group();
    var cx = 0.06;
    var cy = 0.015;
    var cz = -0.04;
    var fW = 0.76;
    var fD = 0.70;
    var railW = 0.052;
    var railH = 0.040;

    // 4 tubular aluminum perimeter frame rails
    addChamferBox(g, fW, railH, railW, 0.006, mat.lightSteel, cx, cy, cz - (fD - railW) * 0.5);
    addChamferBox(g, fW, railH, railW, 0.006, mat.lightSteel, cx, cy, cz + (fD - railW) * 0.5);
    addChamferBox(g, railW, railH, fD - railW * 2, 0.006, mat.lightSteel, cx - (fW - railW) * 0.5, cy, cz);
    addChamferBox(g, railW, railH, fD - railW * 2, 0.006, mat.lightSteel, cx + (fW - railW) * 0.5, cy, cz);

    // 4 corner reinforcement gusset plates + clamping bolts
    for (var sx = -1; sx <= 1; sx += 2) {
      for (var sz = -1; sz <= 1; sz += 2) {
        var gx = cx + sx * (fW * 0.5 - 0.036);
        var gz = cz + sz * (fD * 0.5 - 0.036);
        addChamferBox(g, 0.072, 0.010, 0.072, 0.008, mat.midSteel, gx, cy + railH * 0.5 + 0.004, gz);
        addBolt(g, 0.0055, 0.022, false, mat.bolt, gx - sx * 0.014, cy + railH * 0.5 + 0.010, gz);
        addBolt(g, 0.0055, 0.022, false, mat.bolt, gx, cy + railH * 0.5 + 0.010, gz - sz * 0.014);
      }
    }

    // Side tension-lock clamp bars & fiducial registration tabs
    for (var side = -1; side <= 1; side += 2) {
      addBox(g, 0.014, 0.018, fD * 0.68, mat.midDarkSteel, cx + side * (fW * 0.5 + 0.006), cy, cz);
      addChamferBox(g, 0.036, 0.014, 0.056, 0.006, mat.machined, cx + side * (fW * 0.5 + 0.016), cy - 0.008, cz);
      addCyl(g, 0.008, 0.008, 0.020, 8, mat.darkSteel, cx + side * (fW * 0.5 + 0.022), cy - 0.008, cz);
    }

    // Beige photosensitive emulsion mask border inside frame (4 strips framing the 0.42x0.42 pattern window)
    var innerW = fW - railW * 2;
    var innerD = fD - railW * 2;
    var winW = 0.40;
    var winD = 0.40;
    var borX = (innerW - winW) * 0.5;
    var borZ = (innerD - winD) * 0.5;
    var yMesh = cy - 0.010;
    addBox(g, innerW, 0.005, borZ, mat.beigeEmulsion, cx, yMesh, cz - (winD + borZ) * 0.5);
    addBox(g, innerW, 0.005, borZ, mat.beigeEmulsion, cx, yMesh, cz + (winD + borZ) * 0.5);
    addBox(g, borX, 0.005, winD, mat.beigeEmulsion, cx - (winW + borX) * 0.5, yMesh, cz);
    addBox(g, borX, 0.005, winD, mat.beigeEmulsion, cx + (winW + borX) * 0.5, yMesh, cz);

    // Fine metallic screen mesh grid (11 x 11 crisp thin wires across the pattern window)
    var nWires = 11;
    for (var i = 0; i < nWires; i++) {
      var t = -0.5 + i / (nWires - 1);
      addBox(g, winW + 0.012, 0.0032, 0.0032, mat.machined, cx, yMesh, cz + t * winD);
      addBox(g, 0.0032, 0.0032, winD + 0.012, mat.machined, cx + t * winW, yMesh, cz);
    }

    // 3 busbar stencil reinforcement ribbons along X
    var bbZs = [-0.115, 0.0, 0.115];
    for (var b = 0; b < bbZs.length; b++) {
      addBox(g, winW, 0.0038, 0.008, mat.silverPowder, cx, yMesh + 0.001, cz + bbZs[b]);
    }

    // Rolled bead of conductive silver paste sitting near the trailing edge of the stencil
    addCyl(g, 0.014, 0.014, 0.36, 10, mat.silverPowder, cx, yMesh + 0.015, cz - 0.175, 0, 0, Math.PI * 0.5);

    parts.push({ id: 'screen', obj: g, ex: [0, 0.18, 0.78] });
  }

  // =========================================================================
  // 6. SCREEN PRINTER (id = 'printer') — Base, Table, Rails, Gantry, Squeegee
  // =========================================================================
  function buildScreenPrinter() {
    var cx = 0.06;
    var yBase = -0.65;
    var cz = -0.04;
    var baseW = 1.02;
    var baseD = 0.92;

    // --- Sub-group A: Machine Base, Linear Guideways, Vacuum Chuck & Wafer ---
    var gBase = new THREE.Group();

    // 4 heavy leveling feet
    for (var fx = -1; fx <= 1; fx += 2) {
      for (var fz = -1; fz <= 1; fz += 2) {
        addLevelingFoot(gBase, cx + fx * (baseW * 0.42), yBase, cz + fz * (baseD * 0.40), 0.038);
      }
    }

    // Heavy welded cast machine bed
    var bedBot = yBase + 0.062;
    var bedH = 0.24;
    var bedMid = bedBot + bedH * 0.5;
    addChamferBox(gBase, baseW, bedH, baseD, 0.020, mat.darkSteel, cx, bedMid, cz);
    // Upper machined datum plate
    var topY = bedBot + bedH + 0.018;
    addChamferBox(gBase, baseW + 0.02, 0.036, baseD + 0.02, 0.014, mat.midSteel, cx, topY, cz);

    // Side structural stiffening ribs & front recessed operator control panel
    for (var rx = -0.36; rx <= 0.37; rx += 0.24) {
      addBox(gBase, 0.022, bedH * 0.80, 0.024, mat.midDarkSteel, cx + rx, bedMid, cz - baseD * 0.5 - 0.008);
    }
    addChamferBox(gBase, 0.44, 0.14, 0.024, 0.010, mat.midDarkSteel, cx, bedMid + 0.01, cz + baseD * 0.5 + 0.008);
    // Control knobs & indicator bosses on front panel
    for (var k = 0; k < 4; k++) {
      var kx = cx - 0.15 + k * 0.10;
      addCyl(gBase, 0.016, 0.018, 0.022, 10, mat.lightSteel, kx, bedMid + 0.01, cz + baseD * 0.5 + 0.024, Math.PI * 0.5, 0, 0);
      addCyl(gBase, 0.010, 0.010, 0.028, 8, mat.machined, kx, bedMid + 0.01, cz + baseD * 0.5 + 0.028, Math.PI * 0.5, 0, 0);
    }

    // Twin precision linear guide rails along Z on the datum plate + 4 linear bearing blocks
    var railY = topY + 0.030;
    for (var sx = -1; sx <= 1; sx += 2) {
      var rlx = cx + sx * 0.30;
      addBox(gBase, 0.036, 0.024, baseD - 0.10, mat.midDarkSteel, rlx, railY, cz);
      addCyl(gBase, 0.012, 0.012, baseD - 0.10, 10, mat.machined, rlx, railY + 0.016, cz, Math.PI * 0.5, 0, 0);
      for (var bz = -1; bz <= 1; bz += 2) {
        addChamferBox(gBase, 0.068, 0.044, 0.095, 0.008, mat.lightSteel, rlx, railY + 0.024, cz + bz * 0.19);
        addBolt(gBase, 0.005, 0.020, false, mat.bolt, rlx - 0.020, railY + 0.048, cz + bz * 0.19);
        addBolt(gBase, 0.005, 0.020, false, mat.bolt, rlx + 0.020, railY + 0.048, cz + bz * 0.19);
      }
    }

    // XY Theta alignment sub-table & perforated vacuum chuck platen
    var stageY = railY + 0.068;
    addChamferBox(gBase, 0.68, 0.032, 0.56, 0.014, mat.midSteel, cx, stageY, cz);
    var chuckY = stageY + 0.042;
    addChamferBox(gBase, 0.48, 0.048, 0.48, 0.012, mat.lightSteel, cx, chuckY, cz);
    // Vacuum port grooves & side vacuum manifold fitting
    for (var vr = 0; vr < 3; vr++) {
      var vOff = -0.14 + vr * 0.14;
      addBox(gBase, 0.38, 0.004, 0.008, mat.darkSteel, cx, chuckY + 0.025, cz + vOff);
      addBox(gBase, 0.008, 0.004, 0.38, mat.darkSteel, cx + vOff, chuckY + 0.025, cz);
    }
    addCyl(gBase, 0.016, 0.016, 0.064, 10, mat.machined, cx + 0.27, chuckY, cz, 0, 0, Math.PI * 0.5);
    addFlangeRing(gBase, 0.010, 0.026, 0.010, 10, mat.midDarkSteel, cx + 0.30, chuckY, cz, 0, 0, Math.PI * 0.5);

    // Printed monocrystalline solar wafer seated on the vacuum chuck (top at y = -0.157)
    addSolarWafer(gBase, cx, chuckY + 0.031, cz, 0.36, true, true);

    parts.push({ id: 'printer', obj: gBase, ex: [0, -0.44, 0] });

    // --- Sub-group B: Twin Gantry Columns, Overhead Crossbeam & Ball-Screw Drive ---
    var gGantry = new THREE.Group();
    var colBot = topY + 0.018;
    var colTop = 0.46;
    var colH = colTop - colBot;
    var colMid = (colBot + colTop) * 0.5;
    var colXs = [cx - 0.45, cx + 0.45];

    for (var ci = 0; ci < colXs.length; ci++) {
      var gx = colXs[ci];
      var sgn = ci === 0 ? -1 : 1;
      // Base mounting flange + 4 bolts
      addChamferBox(gGantry, 0.12, 0.024, 0.26, 0.010, mat.midSteel, gx, colBot + 0.012, cz);
      for (var bx = -1; bx <= 1; bx += 2) {
        for (var bz2 = -1; bz2 <= 1; bz2 += 2) {
          addBolt(gGantry, 0.006, 0.028, false, mat.bolt, gx + bx * 0.038, colBot + 0.028, cz + bz2 * 0.092);
        }
      }
      // Vertical C-profile column & triangular gusset web
      addChamferBox(gGantry, 0.072, colH, 0.16, 0.008, mat.midDarkSteel, gx, colMid, cz);
      addBox(gGantry, 0.018, colH * 0.88, 0.22, mat.midSteel, gx + sgn * 0.036, colMid, cz);
      // Screen-holder side clamping shelf inside column (at y = 0.015)
      addBox(gGantry, 0.032, 0.024, 0.32, mat.lightSteel, gx - sgn * 0.044, -0.008, cz);
      // Linear Z-stroke side guide rails on upper column
      addCyl(gGantry, 0.010, 0.010, 0.34, 8, mat.machined, gx, colTop - 0.04, cz, Math.PI * 0.5, 0, 0);
    }

    // Overhead twin-rail crossbeam bridge (at y = 0.40)
    var beamY = 0.40;
    addChamferBox(gGantry, 1.02, 0.095, 0.068, 0.010, mat.midDarkSteel, cx, beamY, cz - 0.072);
    addChamferBox(gGantry, 1.02, 0.095, 0.068, 0.010, mat.midDarkSteel, cx, beamY, cz + 0.072);
    // Top and bottom tie plates connecting twin beams
    for (var tx = -0.34; tx <= 0.35; tx += 0.34) {
      addBox(gGantry, 0.075, 0.018, 0.20, mat.lightSteel, cx + tx, beamY + 0.056, cz);
    }
    // Precision linear guide rails mounted on front/rear crossbeam faces
    addCyl(gGantry, 0.012, 0.012, 0.90, 10, mat.machined, cx, beamY - 0.02, cz + 0.112, 0, 0, Math.PI * 0.5);
    addCyl(gGantry, 0.012, 0.012, 0.90, 10, mat.machined, cx, beamY + 0.02, cz + 0.112, 0, 0, Math.PI * 0.5);
    // Central ball-screw drive shaft & left-side servo motor
    addCyl(gGantry, 0.014, 0.014, 0.94, 10, mat.machined, cx, beamY, cz, 0, 0, Math.PI * 0.5);
    addCyl(gGantry, 0.046, 0.046, 0.13, 12, mat.darkSteel, cx - 0.56, beamY, cz, 0, 0, Math.PI * 0.5);
    addFlangeRing(gGantry, 0.020, 0.052, 0.014, 12, mat.lightSteel, cx - 0.495, beamY, cz, 0, 0, Math.PI * 0.5);

    parts.push({ id: 'printer', obj: gGantry, ex: [0, 0.62, -0.32] });

    // --- Sub-group C: Squeegee Carriage, Pneumatic Cylinders & VERMILION Squeegee Blade ---
    var gSq = new THREE.Group();
    // Main carriage saddle riding on crossbeam
    addChamferBox(gSq, 0.46, 0.11, 0.22, 0.010, mat.midSteel, cx, beamY - 0.01, cz + 0.02);
    addBoltCircle(gSq, 0.055, 4, 0.005, 0.024, false, cx - 0.14, beamY + 0.052, cz + 0.02);
    addBoltCircle(gSq, 0.055, 4, 0.005, 0.024, false, cx + 0.14, beamY + 0.052, cz + 0.02);

    // Twin vertical pneumatic down-force cylinders + piston rods + micrometer knobs
    for (var px = -1; px <= 1; px += 2) {
      var pcx = cx + px * 0.14;
      addCyl(gSq, 0.032, 0.032, 0.16, 12, mat.lightSteel, pcx, beamY + 0.11, cz + 0.02);
      addCyl(gSq, 0.038, 0.038, 0.016, 12, mat.midDarkSteel, pcx, beamY + 0.19, cz + 0.02);
      addCyl(gSq, 0.014, 0.014, 0.042, 10, mat.machined, pcx, beamY + 0.218, cz + 0.02);
      // Lower chrome piston rod descending to squeegee bar
      addCyl(gSq, 0.012, 0.012, 0.22, 10, mat.machined, pcx, 0.24, cz + 0.02);
      // Pneumatic air-port elbow fitting
      addCyl(gSq, 0.009, 0.009, 0.036, 8, mat.copper, pcx + px * 0.042, beamY + 0.14, cz + 0.02, 0, 0, Math.PI * 0.5);
    }

    // Squeegee head transverse mounting bar (at y = 0.15)
    addChamferBox(gSq, 0.46, 0.044, 0.088, 0.008, mat.midDarkSteel, cx, 0.155, cz + 0.02);
    // Steel flood-bar (回墨刀) behind the squeegee
    addBox(gSq, 0.40, 0.052, 0.008, mat.machined, cx, 0.112, cz - 0.018, -0.18, 0, 0);

    // Angled squeegee clamp holder bar + 5 clamping thumbscrews
    var sqHolder = new THREE.Group();
    sqHolder.position.set(cx, 0.115, cz + 0.046);
    sqHolder.rotation.x = 0.32;
    addChamferBox(sqHolder, 0.42, 0.034, 0.026, 0.004, mat.lightSteel, 0, 0.018, 0);
    for (var sb = -2; sb <= 2; sb++) {
      addBolt(sqHolder, 0.0045, 0.028, false, mat.bolt, sb * 0.085, 0.018, 0.008, Math.PI * 0.5, 0, 0);
    }
    // Sole vermilion accent: precision squeegee blade
    addBox(sqHolder, 0.40, 0.052, 0.012, mat.vermilion, 0, -0.024, 0);
    gSq.add(sqHolder);

    parts.push({ id: 'printer', obj: gSq, ex: [0, 0.42, 0.36] });
  }

  // =========================================================================
  // 7. CONVEYOR BELT FIRING FURNACE (id = 'firing')
  // =========================================================================
  function buildFiringFurnace() {
    var cx = 1.30;
    var yBase = -0.65;
    var cz = -0.04;
    var fLen = 1.16;
    var fDep = 0.78;
    var xL = cx - fLen * 0.5;
    var xR = cx + fLen * 0.5;

    // --- Sub-group A: Base Frame, Control Cabinet, Lower Refractory Hearth & Lower Copper Heaters ---
    var gLower = new THREE.Group();

    // 4 heavy leveling feet & vertical corner leg posts
    for (var sx = -1; sx <= 1; sx += 2) {
      for (var sz = -1; sz <= 1; sz += 2) {
        var lx = cx + sx * (fLen * 0.44);
        var lz = cz + sz * (fDep * 0.42);
        addLevelingFoot(gLower, lx, yBase, lz, 0.036);
        addBox(gLower, 0.048, 0.28, 0.048, mat.darkSteel, lx, yBase + 0.195, lz);
      }
    }
    // Lower horizontal perimeter frame beams
    addBox(gLower, fLen * 0.92, 0.042, 0.044, mat.darkSteel, cx, yBase + 0.10, cz - fDep * 0.42);
    addBox(gLower, fLen * 0.92, 0.042, 0.044, mat.darkSteel, cx, yBase + 0.10, cz + fDep * 0.42);
    addBox(gLower, fLen * 0.92, 0.042, 0.044, mat.midDarkSteel, cx, yBase + 0.315, cz - fDep * 0.42);
    addBox(gLower, fLen * 0.92, 0.042, 0.044, mat.midDarkSteel, cx, yBase + 0.315, cz + fDep * 0.42);
    for (var bx = -1; bx <= 1; bx += 2) {
      addBox(gLower, 0.044, 0.042, fDep * 0.86, mat.darkSteel, cx + bx * (fLen * 0.44), yBase + 0.10, cz);
      addBox(gLower, 0.044, 0.042, fDep * 0.86, mat.midDarkSteel, cx + bx * (fLen * 0.44), yBase + 0.315, cz);
    }

    // Recessed lower electrical power cabinet with ventilation louver bars
    addChamferBox(gLower, fLen * 0.72, 0.18, fDep * 0.74, 0.012, mat.midDarkSteel, cx, yBase + 0.205, cz);
    for (var lv = 0; lv < 4; lv++) {
      addBox(gLower, 0.22, 0.010, 0.012, mat.darkSteel, cx - 0.18, yBase + 0.165 + lv * 0.026, cz + fDep * 0.37 + 0.004);
      addBox(gLower, 0.22, 0.010, 0.012, mat.darkSteel, cx + 0.18, yBase + 0.165 + lv * 0.026, cz + fDep * 0.37 + 0.004);
    }

    // Lower furnace hearth steel shell (y = -0.25 to -0.10) with front half-section cutaway
    var hBot = -0.25;
    var hTop = -0.10;
    var hH = hTop - hBot;
    var hMid = (hBot + hTop) * 0.5;
    // Bottom steel plate & rear steel wall
    addBox(gLower, fLen, 0.024, fDep, mat.midSteel, cx, hBot + 0.012, cz);
    addBox(gLower, fLen, hH, 0.032, mat.midSteel, cx, hMid, cz - fDep * 0.5 + 0.016);
    // Thick beige refractory ceramic-fiber hearth liner (half-cutaway exposing front cross-section)
    addBox(gLower, fLen - 0.04, 0.056, fDep - 0.06, mat.beigeRefractory, cx, hBot + 0.052, cz);
    addBox(gLower, fLen - 0.04, hH - 0.04, 0.095, mat.beigeRefractory, cx, hMid + 0.01, cz - fDep * 0.5 + 0.080);
    // Low front refractory lip so lower heaters are clearly visible in half-section
    addBox(gLower, fLen - 0.04, 0.034, 0.055, mat.beigeRefractory, cx, hBot + 0.082, cz + fDep * 0.5 - 0.055);
    addBox(gLower, fLen, 0.022, 0.046, mat.lightSteel, cx, hBot + 0.034, cz + fDep * 0.5 - 0.010);

    // 5 lower transverse copper heating elements + copper collector busbar
    for (var lh = 0; lh < 5; lh++) {
      var lhx = xL + 0.14 + lh * 0.22;
      addCyl(gLower, 0.013, 0.013, fDep * 0.68, 10, mat.copperHeater, lhx, -0.136, cz + 0.02, Math.PI * 0.5, 0, 0);
      addCyl(gLower, 0.020, 0.020, 0.026, 8, mat.beigeRefractory, lhx, -0.136, cz - fDep * 0.34, Math.PI * 0.5, 0, 0);
      addCyl(gLower, 0.020, 0.020, 0.026, 8, mat.beigeRefractory, lhx, -0.136, cz + fDep * 0.36, Math.PI * 0.5, 0, 0);
    }
    // Lower copper power busbar along front edge
    addBox(gLower, fLen - 0.16, 0.018, 0.014, mat.copper, cx, -0.136, cz + fDep * 0.40);

    parts.push({ id: 'firing', obj: gLower, ex: [0.58, -0.32, -0.18] });

    // --- Sub-group B: Stainless Mesh Conveyor Belt, Drive Drums & Fired Wafers ---
    var gBelt = new THREE.Group();
    var yBeltTop = -0.06;
    var yBeltBot = -0.29;
    var yDrum = (yBeltTop + yBeltBot) * 0.5;
    var rDrum = (yBeltTop - yBeltBot) * 0.5;
    var beltW = 0.44;
    var xDrumL = xL - 0.02;
    var xDrumR = xR + 0.02;

    // Entry & exit machined conveyor drums + pillow-block bearings + tensioner bolts
    var drumXs = [xDrumL, xDrumR];
    for (var di = 0; di < drumXs.length; di++) {
      var dx = drumXs[di];
      addCyl(gBelt, rDrum, rDrum, beltW + 0.04, 14, mat.midSteel, dx, yDrum, cz, Math.PI * 0.5, 0, 0);
      addCyl(gBelt, rDrum * 0.32, rDrum * 0.32, beltW + 0.18, 10, mat.machined, dx, yDrum, cz, Math.PI * 0.5, 0, 0);
      for (var bz3 = -1; bz3 <= 1; bz3 += 2) {
        var pz = cz + bz3 * (beltW * 0.5 + 0.058);
        addChamferBox(gBelt, 0.088, 0.082, 0.042, 0.008, mat.midDarkSteel, dx, yDrum, pz);
        addBolt(gBelt, 0.005, 0.022, false, mat.bolt, dx - 0.026, yDrum + 0.044, pz);
        addBolt(gBelt, 0.005, 0.022, false, mat.bolt, dx + 0.026, yDrum + 0.044, pz);
      }
    }
    // Exit-end chain drive sprocket & geared drive motor on rear side
    addCyl(gBelt, 0.072, 0.072, 0.018, 14, mat.lightSteel, xDrumR, yDrum, cz - beltW * 0.5 - 0.10, Math.PI * 0.5, 0, 0);
    addCyl(gBelt, 0.044, 0.044, 0.12, 12, mat.darkSteel, xDrumR - 0.04, yDrum - 0.08, cz - beltW * 0.5 - 0.12, Math.PI * 0.5, 0, 0);

    // Longitudinal mesh belt wire rails (7 upper + 5 lower)
    var beltLen = xDrumR - xDrumL;
    for (var lw = 0; lw < 7; lw++) {
      var wz = cz - beltW * 0.46 + (beltW * 0.92) * (lw / 6);
      addBox(gBelt, beltLen, 0.005, 0.005, mat.machined, cx, yBeltTop, wz);
      if (lw % 2 === 0) addBox(gBelt, beltLen, 0.005, 0.005, mat.lightSteel, cx, yBeltBot, wz);
    }
    // Transverse woven conveyor cross-rods (22 upper + 12 lower)
    var nCross = 22;
    for (var cw = 0; cw < nCross; cw++) {
      var wx = xDrumL + beltLen * (cw / (nCross - 1));
      addBox(gBelt, 0.006, 0.005, beltW, mat.lightSteel, wx, yBeltTop + 0.003, cz);
      if (cw % 2 === 0) addBox(gBelt, 0.006, 0.005, beltW, mat.midSteel, wx, yBeltBot - 0.003, cz);
    }

    // 2 solar wafers traveling along the belt (entry burnout & exit co-fired metallized cell)
    addSolarWafer(gBelt, cx - 0.28, yBeltTop + 0.011, cz, 0.30, true, true);
    addSolarWafer(gBelt, cx + 0.28, yBeltTop + 0.011, cz, 0.30, true, true);

    parts.push({ id: 'firing', obj: gBelt, ex: [0.62, -0.02, 0.36] });

    // --- Sub-group C: Upper 3-Zone Copper Heating Assembly & Thermal Baffles ---
    var gHeat = new THREE.Group();
    var yHeat = 0.105;
    var zoneXs = [cx - 0.36, cx, cx + 0.36];

    // Longitudinal copper power busbars & ceramic standoff insulators
    addBox(gHeat, fLen - 0.10, 0.020, 0.016, mat.copper, cx, yHeat + 0.048, cz - 0.24);
    addBox(gHeat, fLen - 0.10, 0.020, 0.016, mat.copper, cx, yHeat + 0.048, cz + 0.24);

    for (var zIdx = 0; zIdx < zoneXs.length; zIdx++) {
      var zx = zoneXs[zIdx];
      // Zone copper heater bank (3 transverse copper IR/resistance rods per zone)
      for (var rIdx = -1; rIdx <= 1; rIdx++) {
        var rx2 = zx + rIdx * 0.095;
        addCyl(gHeat, 0.014, 0.014, 0.46, 10, mat.copperHeater, rx2, yHeat, cz, Math.PI * 0.5, 0, 0);
        // Copper terminal straps rising to upper busbars
        addBox(gHeat, 0.012, 0.052, 0.014, mat.copper, rx2, yHeat + 0.024, cz - 0.24);
        addBox(gHeat, 0.012, 0.052, 0.014, mat.copper, rx2, yHeat + 0.024, cz + 0.24);
        // Ceramic insulating collars at rod ends
        addCyl(gHeat, 0.020, 0.020, 0.022, 8, mat.beigeRefractory, rx2, yHeat, cz - 0.21, Math.PI * 0.5, 0, 0);
        addCyl(gHeat, 0.020, 0.020, 0.022, 8, mat.beigeRefractory, rx2, yHeat, cz + 0.21, Math.PI * 0.5, 0, 0);
      }
      // Copper reflector/equalizer plate above each heating zone
      addChamferBox(gHeat, 0.28, 0.012, 0.42, 0.008, mat.copper, zx, yHeat + 0.072, cz);
      // Thermocouple probe rod descending into zone center
      addCyl(gHeat, 0.008, 0.008, 0.14, 8, mat.machined, zx, yHeat + 0.135, cz - 0.12);
      addCyl(gHeat, 0.018, 0.018, 0.026, 8, mat.darkSteel, zx, yHeat + 0.205, cz - 0.12);
    }

    // Refractory zone-separation thermal baffle curtains between zones
    var bafXs = [cx - 0.18, cx + 0.18];
    for (var bi = 0; bi < bafXs.length; bi++) {
      addBox(gHeat, 0.022, 0.14, 0.44, mat.beigeRefractory, bafXs[bi], yHeat + 0.02, cz);
      addBox(gHeat, 0.032, 0.016, 0.46, mat.midSteel, bafXs[bi], yHeat + 0.095, cz);
    }

    parts.push({ id: 'firing', obj: gHeat, ex: [0.62, 0.40, 0.06] });

    // --- Sub-group D: Half-Sectioned Upper Furnace Hood, Refractory Roof & Exhaust Stacks ---
    var gHood = new THREE.Group();
    var hoodBot = -0.02;
    var hoodTop = 0.34;
    var hoodH = hoodTop - hoodBot;
    var hoodMid = (hoodBot + hoodTop) * 0.5;

    // Rear full-height insulated steel wall (front +Z is open half-section!)
    addBox(gHood, fLen, hoodH, 0.034, mat.midDarkSteel, cx, hoodMid, cz - fDep * 0.5 + 0.017);
    addBox(gHood, fLen - 0.04, hoodH - 0.04, 0.095, mat.beigeRefractory, cx, hoodMid, cz - fDep * 0.5 + 0.082);

    // Top roof casing + thick beige refractory crown liner (covering full depth, front edge cut clean)
    addChamferBox(gHood, fLen + 0.02, 0.038, fDep, 0.010, mat.midSteel, cx, hoodTop - 0.019, cz);
    addBox(gHood, fLen - 0.04, 0.068, fDep - 0.06, mat.beigeRefractory, cx, hoodTop - 0.072, cz);

    // Front cutaway trim flange framing the open half-section view
    addBox(gHood, fLen + 0.02, 0.024, 0.024, mat.lightSteel, cx, hoodTop - 0.042, cz + fDep * 0.5 - 0.012);
    // End tunnel baffle hoods at furnace entry & exit (rear half + upper arch)
    for (var exS = -1; exS <= 1; exS += 2) {
      var exX = cx + exS * (fLen * 0.5 - 0.016);
      addBox(gHood, 0.032, hoodH, fDep * 0.38, mat.midDarkSteel, exX, hoodMid, cz - fDep * 0.31);
      addBox(gHood, 0.032, 0.14, fDep, mat.midDarkSteel, exX, hoodTop - 0.07, cz);
      // Bolted end-flange ribs
      addBolt(gHood, 0.0055, 0.026, false, mat.bolt, exX + exS * 0.014, hoodTop - 0.06, cz + 0.24, 0, 0, Math.PI * 0.5);
      addBolt(gHood, 0.0055, 0.026, false, mat.bolt, exX + exS * 0.014, hoodTop - 0.06, cz - 0.24, 0, 0, Math.PI * 0.5);
    }

    // External vertical stiffening ribs across the hood roof & rear wall
    var ribXs = [cx - 0.42, cx - 0.14, cx + 0.14, cx + 0.42];
    for (var ri = 0; ri < ribXs.length; ri++) {
      addBox(gHood, 0.022, 0.026, fDep + 0.02, mat.lightSteel, ribXs[ri], hoodTop + 0.012, cz);
      addBox(gHood, 0.022, hoodH, 0.026, mat.lightSteel, ribXs[ri], hoodMid, cz - fDep * 0.5 - 0.012);
    }

    // 2 flanged cylindrical exhaust stacks (burnout exhaust & cooling exhaust) on hood roof
    var stackXs = [cx - 0.28, cx + 0.28];
    for (var st = 0; st < stackXs.length; st++) {
      var stx = stackXs[st];
      addFlangeRing(gHood, 0.052, 0.092, 0.018, 14, mat.lightSteel, stx, hoodTop + 0.010, cz - 0.06);
      addBoltCircle(gHood, 0.076, 6, 0.0045, 0.024, false, stx, hoodTop + 0.018, cz - 0.06);
      addCyl(gHood, 0.056, 0.060, 0.19, 14, mat.midSteel, stx, hoodTop + 0.112, cz - 0.06);
      // Exhaust damper collar & top bolted flange
      addFlangeRing(gHood, 0.048, 0.084, 0.016, 14, mat.machined, stx, hoodTop + 0.208, cz - 0.06);
      addCyl(gHood, 0.008, 0.008, 0.052, 8, mat.darkSteel, stx + 0.072, hoodTop + 0.125, cz - 0.06, 0, 0, Math.PI * 0.5);
    }

    parts.push({ id: 'firing', obj: gHood, ex: [0.62, 0.78, -0.26] });
  }

  buildSilverPowder();
  buildGlassFrit();
  buildCopperCoreShell();
  buildVehicleTank();
  buildScreenStencil();
  buildScreenPrinter();
  buildFiringFurnace();

  return parts;
};
