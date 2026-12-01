window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.pv_module = function (THREE) {
  var parts = [];

  // 1. MATERIALS PALETTE (Strict: metallic grays, copper, beige, single vermilion accent)
  var mat = {
    darkElastomer: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.08, roughness: 0.72 }),
    siliconWafer: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.64, roughness: 0.24 }),
    cableJacket: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.12, roughness: 0.62 }),
    jboxBody: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.18, roughness: 0.48 }),
    aluDark: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.78, roughness: 0.34 }),
    aluFrame: new THREE.MeshStandardMaterial({ color: 0x6c7580, metalness: 0.82, roughness: 0.28 }),
    aluWeb: new THREE.MeshStandardMaterial({ color: 0x7e8791, metalness: 0.80, roughness: 0.30 }),
    backsheetMain: new THREE.MeshStandardMaterial({ color: 0x7e8791, metalness: 0.16, roughness: 0.44 }),
    backsheetRib: new THREE.MeshStandardMaterial({ color: 0x6c7580, metalness: 0.22, roughness: 0.48 }),
    steelBright: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.86, roughness: 0.22 }),
    cellGrid: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.84, roughness: 0.24 }),
    glassPlate: new THREE.MeshStandardMaterial({
      color: 0x9aa3ad, metalness: 0.14, roughness: 0.08,
      transparent: true, opacity: 0.34, depthWrite: false
    }),
    glassEdge: new THREE.MeshStandardMaterial({
      color: 0x7e8791, metalness: 0.20, roughness: 0.14,
      transparent: true, opacity: 0.56
    }),
    evaFilm: new THREE.MeshStandardMaterial({
      color: 0xc9a66b, metalness: 0.04, roughness: 0.42,
      transparent: true, opacity: 0.56, depthWrite: false
    }),
    evaBorder: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.06, roughness: 0.50 }),
    insulatorBeige: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.08, roughness: 0.58 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.88, roughness: 0.22 }),
    copperMatte: new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.78, roughness: 0.34 }),
    vermilion: new THREE.MeshStandardMaterial({ color: 0xc8102e, metalness: 0.26, roughness: 0.38 })
  };

  // 2. CORE GEOMETRIC DIMENSIONS & STACK LEVELS
  var FRAME_W = 3.20;
  var FRAME_D = 2.00;
  var LAM_W = 3.15;
  var LAM_D = 1.95;

  // Laminate vertical stack (Y-up, zero interpenetration)
  var Y_BS_BOT = 0.000;
  var Y_BS_TOP = 0.006;
  var Y_EVA_REAR_BOT = 0.007;
  var Y_EVA_REAR_TOP = 0.011;
  var Y_CELL_BOT = 0.012;
  var Y_CELL_TOP = 0.018;
  var Y_RIB_BOT = 0.019;
  var Y_RIB_TOP = 0.022;
  var Y_EVA_FRONT_BOT = 0.024;
  var Y_EVA_FRONT_TOP = 0.028;
  var Y_GLASS_BOT = 0.029;
  var Y_GLASS_TOP = 0.043;

  // Cell array layout: 6 rows along Z, 10 columns along X (twin 5-column halves)
  var CELL_ROWS = 6;
  var CELL_COLS = 10;
  var CELL_W = 0.266;
  var CELL_D = 0.274;
  var CELL_GAP_X = 0.014;
  var CELL_GAP_Z = 0.014;
  var CENTER_SPLIT = 0.040;

  // Junction box mounting anchor on underside of backsheet
  var JBOX_X = 0.0;
  var JBOX_Z = -0.58;

  // Precompute cell X and Z centers
  var CELL_XS = [];
  (function () {
    var pitchX = CELL_W + CELL_GAP_X;
    for (var c = 0; c < CELL_COLS; c++) {
      var side = c < 5 ? -1 : 1;
      var idx = c < 5 ? (4 - c) : (c - 5);
      var xPos = side * (CENTER_SPLIT * 0.5 + CELL_W * 0.5 + idx * pitchX);
      CELL_XS.push(xPos);
    }
  })();

  var CELL_ZS = [];
  (function () {
    var pitchZ = CELL_D + CELL_GAP_Z;
    var startZ = -((CELL_ROWS - 1) * 0.5) * pitchZ;
    for (var r = 0; r < CELL_ROWS; r++) {
      CELL_ZS.push(startZ + r * pitchZ);
    }
  })();

  // 3. GEOMETRY & HARDWARE HELPER FUNCTIONS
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

  function addCyl(parent, rTop, rBot, h, segs, material, x, y, z, rx, ry, rz) {
    return addMesh(parent, new THREE.CylinderGeometry(rTop, rBot, h, segs), material, x, y, z, rx, ry, rz);
  }

  function addTorus(parent, radius, tube, radSegs, tubSegs, material, x, y, z, rx, ry, rz) {
    return addMesh(parent, new THREE.TorusGeometry(radius, tube, radSegs, tubSegs), material, x, y, z, rx, ry, rz);
  }

  function makePolyShape(pts) {
    var s = new THREE.Shape();
    s.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
    s.closePath();
    return s;
  }

  function makeExtrude(shape, depth, bevel, bevelSize, curveSegs) {
    var opts = {
      depth: depth,
      bevelEnabled: !!bevel,
      bevelThickness: bevel ? (bevelSize || 0.0015) : 0,
      bevelSize: bevel ? (bevelSize || 0.0015) : 0,
      bevelSegments: bevel ? 1 : 0,
      curveSegments: curveSegs || 6
    };
    var g = new THREE.ExtrudeGeometry(shape, opts);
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
    var g = makeExtrude(s, d, false, 0, 4);
    return addMesh(parent, g, material, x, y, z, rx, ry, rz);
  }

  // Exact 45-degree mitered extrusion along X; pts is CCW in (u=inward, v=Y)
  function makeMiteredProfileGeom(pts, outerLen, miterGap) {
    var n = pts.length;
    var halfL = outerLen * 0.5;
    var gap = miterGap || 0.0006;
    var pos = [];

    function pushTri(ax, ay, az, bx, by, bz, cx, cy, cz) {
      pos.push(ax, ay, az, bx, by, bz, cx, cy, cz);
    }

    // Side faces around profile perimeter
    for (var i = 0; i < n; i++) {
      var j = (i + 1) % n;
      var ui = pts[i][0], vi = pts[i][1];
      var uj = pts[j][0], vj = pts[j][1];
      var xi = halfL - ui - gap;
      var xj = halfL - uj - gap;
      var zi = -ui;
      var zj = -uj;
      // Outward CCW: (A, D, C) and (A, C, B)
      pushTri(-xi, vi, zi, -xj, vj, zj, xj, vj, zj);
      pushTri(-xi, vi, zi, xj, vj, zj, xi, vi, zi);
    }

    // Triangulate 2D profile for +X and -X 45-degree miter end caps
    var contour = [];
    for (var k = 0; k < n; k++) contour.push(new THREE.Vector2(pts[k][0], pts[k][1]));
    var tris = THREE.ShapeUtils.triangulateShape(contour, []);

    for (var t = 0; t < tris.length; t++) {
      var ia = tris[t][0], ib = tris[t][1], ic = tris[t][2];
      var ua = pts[ia][0], va = pts[ia][1], xa = halfL - ua - gap;
      var ub = pts[ib][0], vb = pts[ib][1], xb = halfL - ub - gap;
      var uc = pts[ic][0], vc = pts[ic][1], xc = halfL - uc - gap;
      // +X miter cap
      pushTri(xa, va, -ua, xb, vb, -ub, xc, vc, -uc);
      // -X miter cap (reversed winding)
      pushTri(-xa, va, -ua, -xc, vc, -uc, -xb, vb, -ub);
    }

    var geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geom.computeVertexNormals();
    return geom;
  }

  function addHexBolt(parent, radius, length, withNut, material, x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    var m = material || mat.steelBright;
    var headH = radius * 1.25;
    var headR = radius * 1.90;
    var washR = radius * 2.20;
    var washH = radius * 0.35;
    addCyl(g, radius, radius, length, 8, m, 0, 0, 0);
    addCyl(g, headR, headR, headH, 6, m, 0, length * 0.5 + headH * 0.5, 0);
    addCyl(g, washR, washR, washH, 10, mat.aluWeb, 0, length * 0.5 - washH * 0.5, 0);
    if (withNut) {
      addCyl(g, washR, washR, washH, 10, mat.aluWeb, 0, -length * 0.5 + washH * 0.5, 0);
      addCyl(g, headR, headR, headH, 6, m, 0, -length * 0.5 - headH * 0.5, 0);
    }
    parent.add(g);
    return g;
  }

  function addPanScrew(parent, radius, headH, material, x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    var m = material || mat.steelBright;
    addCyl(g, radius * 0.92, radius, headH, 10, m, 0, 0, 0);
    addBox(g, radius * 1.25, headH * 0.35, radius * 0.24, mat.aluDark, 0, headH * 0.42, 0);
    addBox(g, radius * 0.24, headH * 0.35, radius * 1.25, mat.aluDark, 0, headH * 0.42, 0);
    parent.add(g);
    return g;
  }

  function addMountingSlotBoss(parent, x, y, z, rotY) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    if (rotY) g.rotation.y = rotY;
    // Raised oblong reinforcement collar around mounting slot on bottom flange
    addBox(g, 0.036, 0.004, 0.006, mat.aluWeb, 0, 0, 0.011);
    addBox(g, 0.036, 0.004, 0.006, mat.aluWeb, 0, 0, -0.011);
    addCyl(g, 0.014, 0.014, 0.004, 10, mat.aluWeb, -0.018, 0, 0);
    addCyl(g, 0.014, 0.014, 0.004, 10, mat.aluWeb, 0.018, 0, 0);
    // Dark recessed slot center indicator
    addBox(g, 0.034, 0.0045, 0.014, mat.aluDark, 0, 0, 0);
    addCyl(g, 0.007, 0.007, 0.0045, 8, mat.aluDark, -0.017, 0, 0);
    addCyl(g, 0.007, 0.007, 0.0045, 8, mat.aluDark, 0.017, 0, 0);
    parent.add(g);
    return g;
  }

  function addDrainageSlotRim(parent, x, y, z, rotY) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    if (rotY) g.rotation.y = rotY;
    addBox(g, 0.028, 0.003, 0.014, mat.aluDark, 0, 0, 0);
    addBox(g, 0.034, 0.0025, 0.003, mat.steelBright, 0, 0.0005, 0.0085);
    addBox(g, 0.034, 0.0025, 0.003, mat.steelBright, 0, 0.0005, -0.0085);
    parent.add(g);
    return g;
  }

  function addCableClip(parent, x, y, z, rotY) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    if (rotY) g.rotation.y = rotY;
    // Adhesive mounting saddle + U-clip wrapping cable
    addBox(g, 0.034, 0.005, 0.028, mat.aluWeb, 0, 0.028, 0);
    addBox(g, 0.022, 0.022, 0.005, mat.jboxBody, 0, 0.016, 0.014);
    addBox(g, 0.022, 0.022, 0.005, mat.jboxBody, 0, 0.016, -0.014);
    addBox(g, 0.022, 0.005, 0.032, mat.jboxBody, 0, 0.004, 0);
    addBox(g, 0.005, 0.016, 0.026, mat.aluDark, 0, 0.016, 0);
    parent.add(g);
    return g;
  }

  // =========================================================================
  // 4. PART 1: FRONT TEMPERED GLASS (id = 'glass')
  // =========================================================================
  function buildGlass() {
    var g = new THREE.Group();
    var hGlass = Y_GLASS_TOP - Y_GLASS_BOT;
    var yMid = (Y_GLASS_BOT + Y_GLASS_TOP) * 0.5;
    var edgeW = 0.018;

    // Main low-iron tempered solar glass plate (semi-transparent)
    addBox(g, LAM_W - edgeW * 2, hGlass, LAM_D - edgeW * 2, mat.glassPlate, 0, yMid, 0);

    // Beveled perimeter glass edge bands (higher opacity so glass thickness reads clearly)
    var bevelH = hGlass * 0.86;
    addBox(g, LAM_W - edgeW * 2, hGlass, edgeW, mat.glassEdge, 0, yMid, (LAM_D - edgeW) * 0.5);
    addBox(g, LAM_W - edgeW * 2, hGlass, edgeW, mat.glassEdge, 0, yMid, -(LAM_D - edgeW) * 0.5);
    addBox(g, edgeW, hGlass, LAM_D - edgeW * 2, mat.glassEdge, (LAM_W - edgeW) * 0.5, yMid, 0);
    addBox(g, edgeW, hGlass, LAM_D - edgeW * 2, mat.glassEdge, -(LAM_W - edgeW) * 0.5, yMid, 0);

    // 4 chamfered glass corner pieces
    var cSigns = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    var cShape = makePolyShape([
      [-edgeW * 0.5, -edgeW * 0.5], [edgeW * 0.5, -edgeW * 0.5],
      [edgeW * 0.5, edgeW * 0.15], [edgeW * 0.15, edgeW * 0.5],
      [-edgeW * 0.5, edgeW * 0.5]
    ]);
    var cGeom = makeExtrude(cShape, hGlass, false, 0, 4);
    cGeom.rotateX(Math.PI * 0.5);
    for (var ci = 0; ci < 4; ci++) {
      var sx = cSigns[ci][0], sz = cSigns[ci][1];
      var cm = new THREE.Mesh(cGeom, mat.glassEdge);
      cm.position.set(sx * (LAM_W * 0.5 - edgeW * 0.5), yMid, sz * (LAM_D * 0.5 - edgeW * 0.5));
      if (sx < 0 && sz > 0) cm.rotation.y = Math.PI * 0.5;
      else if (sx < 0 && sz < 0) cm.rotation.y = Math.PI;
      else if (sx > 0 && sz < 0) cm.rotation.y = -Math.PI * 0.5;
      g.add(cm);
    }

    // Fine top anti-reflective chamfer rim & optical alignment fiducials around perimeter
    var rimW = 0.005;
    addBox(g, LAM_W - 0.04, 0.0018, rimW, mat.steelBright, 0, Y_GLASS_TOP - 0.0009, LAM_D * 0.5 - 0.024);
    addBox(g, LAM_W - 0.04, 0.0018, rimW, mat.steelBright, 0, Y_GLASS_TOP - 0.0009, -LAM_D * 0.5 + 0.024);
    addBox(g, rimW, 0.0018, LAM_D - 0.04, mat.steelBright, LAM_W * 0.5 - 0.024, Y_GLASS_TOP - 0.0009, 0);
    addBox(g, rimW, 0.0018, LAM_D - 0.04, mat.steelBright, -LAM_W * 0.5 + 0.024, Y_GLASS_TOP - 0.0009, 0);

    // Subtle micro-textured edge calibration ticks along long edges
    var tickGeom = new THREE.BoxGeometry(0.008, bevelH * 0.22, 0.012);
    for (var ti = -6; ti <= 6; ti++) {
      var tx = ti * 0.22;
      addMesh(g, tickGeom, mat.steelBright, tx, Y_GLASS_TOP - 0.0016, LAM_D * 0.5 - 0.012);
      addMesh(g, tickGeom, mat.steelBright, tx, Y_GLASS_TOP - 0.0016, -LAM_D * 0.5 + 0.012);
    }

    parts.push({ id: 'glass', obj: g, ex: [0, 1.55, 0] });
  }

  // =========================================================================
  // 5. PART 2: EVA ENCAPSULANT FILMS (id = 'eva', pushed twice: front & rear)
  // =========================================================================
  function buildSingleEvaLayer(yBot, yTop, isRear, exVec) {
    var g = new THREE.Group();
    var h = yTop - yBot;
    var yMid = (yBot + yTop) * 0.5;
    var bW = 0.024;

    // Translucent beige EVA core film
    addBox(g, LAM_W - bW * 2, h * 0.84, LAM_D - bW * 2, mat.evaFilm, 0, yMid, 0);

    // Embossed perimeter sealing border strips (opaque beige so film outline reads crisply)
    addBox(g, LAM_W, h, bW, mat.evaBorder, 0, yMid, (LAM_D - bW) * 0.5);
    addBox(g, LAM_W, h, bW, mat.evaBorder, 0, yMid, -(LAM_D - bW) * 0.5);
    addBox(g, bW, h, LAM_D - bW * 2, mat.evaBorder, (LAM_W - bW) * 0.5, yMid, 0);
    addBox(g, bW, h, LAM_D - bW * 2, mat.evaBorder, -(LAM_W - bW) * 0.5, yMid, 0);

    // Corner registration gusset pads
    var cOffX = LAM_W * 0.5 - 0.046;
    var cOffZ = LAM_D * 0.5 - 0.046;
    var cornerGeom = new THREE.BoxGeometry(0.042, h * 1.05, 0.042);
    var cs = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (var i = 0; i < 4; i++) {
      addMesh(g, cornerGeom, mat.evaBorder, cs[i][0] * cOffX, yMid, cs[i][1] * cOffZ);
    }

    // Subtle embossed anti-slip cross-ribs along perimeter margins
    var ribXGeom = new THREE.BoxGeometry(0.012, h * 0.95, 0.020);
    for (var rx = -7; rx <= 7; rx++) {
      addMesh(g, ribXGeom, mat.evaBorder, rx * 0.19, yMid, LAM_D * 0.5 - 0.036);
      addMesh(g, ribXGeom, mat.evaBorder, rx * 0.19, yMid, -LAM_D * 0.5 + 0.036);
    }
    var ribZGeom = new THREE.BoxGeometry(0.020, h * 0.95, 0.012);
    for (var rz = -4; rz <= 4; rz++) {
      addMesh(g, ribZGeom, mat.evaBorder, LAM_W * 0.5 - 0.036, yMid, rz * 0.19);
      addMesh(g, ribZGeom, mat.evaBorder, -LAM_W * 0.5 + 0.036, yMid, rz * 0.19);
    }

    // Central twin-string registration strip
    addBox(g, 0.014, h * 0.92, LAM_D - 0.08, mat.evaBorder, 0, yMid, 0);

    // Rear EVA has a reinforced lead-out pass-through window frame aligned with J-box
    if (isRear) {
      var fw = 0.136, fd = 0.056, bar = 0.010;
      addBox(g, fw, h * 1.10, bar, mat.insulatorBeige, JBOX_X, yMid, JBOX_Z + fd * 0.5);
      addBox(g, fw, h * 1.10, bar, mat.insulatorBeige, JBOX_X, yMid, JBOX_Z - fd * 0.5);
      addBox(g, bar, h * 1.10, fd, mat.insulatorBeige, JBOX_X - fw * 0.5, yMid, JBOX_Z);
      addBox(g, bar, h * 1.10, fd, mat.insulatorBeige, JBOX_X + fw * 0.5, yMid, JBOX_Z);
    }

    parts.push({ id: 'eva', obj: g, ex: exVec });
  }

  function buildEvaLayers() {
    buildSingleEvaLayer(Y_EVA_FRONT_BOT, Y_EVA_FRONT_TOP, false, [0, 1.05, 0]);
    buildSingleEvaLayer(Y_EVA_REAR_BOT, Y_EVA_REAR_TOP, true, [0, -0.45, 0]);
  }

  // =========================================================================
  // 6. PART 3: SOLAR CELL MATRIX (id = 'cell') — 6x10 Pseudo-Square Mono Cells
  // =========================================================================
  function buildCellMatrix() {
    var g = new THREE.Group();
    var hCell = Y_CELL_TOP - Y_CELL_BOT;
    var yMid = (Y_CELL_BOT + Y_CELL_TOP) * 0.5;
    var hw = CELL_W * 0.5;
    var hd = CELL_D * 0.5;
    var ch = 0.022;

    // Shared octagonal pseudo-square monocrystalline wafer geometry
    var waferShape = makePolyShape([
      [-hw + ch, -hd], [hw - ch, -hd], [hw, -hd + ch], [hw, hd - ch],
      [hw - ch, hd], [-hw + ch, hd], [-hw, hd - ch], [-hw, -hd + ch]
    ]);
    var waferGeom = makeExtrude(waferShape, hCell * 0.78, false, 0, 4);
    waferGeom.rotateX(Math.PI * 0.5);

    // Shared rear aluminum BSF passivation backing pad
    var rearPadGeom = new THREE.BoxGeometry(CELL_W - 0.024, hCell * 0.22, CELL_D - 0.024);

    // Shared fine front silver-gray collector fingers (perpendicular to X-running ribbons)
    var fingerGeom = new THREE.BoxGeometry(0.0028, 0.0008, CELL_D - 0.028);
    // Shared front solder-pad busbar tracks (3 per cell, aligned with tabbing ribbons)
    var trackGeom = new THREE.BoxGeometry(CELL_W - 0.016, 0.0009, 0.0075);

    var fingerOffsets = [-0.096, -0.048, 0.0, 0.048, 0.096];
    var trackOffsets = [-0.082, 0.0, 0.082];

    for (var r = 0; r < CELL_ROWS; r++) {
      var cz = CELL_ZS[r];
      for (var c = 0; c < CELL_COLS; c++) {
        var cx = CELL_XS[c];
        // Silicon wafer body
        addMesh(g, waferGeom, mat.siliconWafer, cx, yMid + hCell * 0.08, cz);
        // Rear aluminum passivation layer
        addMesh(g, rearPadGeom, mat.aluWeb, cx, Y_CELL_BOT + hCell * 0.11, cz);

        // 5 fine front metallic collector fingers
        for (var fi = 0; fi < fingerOffsets.length; fi++) {
          addMesh(g, fingerGeom, mat.cellGrid, cx + fingerOffsets[fi], Y_CELL_TOP - 0.0004, cz);
        }

        // 3 front busbar contact tracks
        for (var ti = 0; ti < trackOffsets.length; ti++) {
          addMesh(g, trackGeom, mat.aluFrame, cx, Y_CELL_TOP - 0.0003, cz + trackOffsets[ti]);
        }
      }
    }

    // Insulating spacer guide strips along central twin-string split
    addBox(g, 0.008, hCell * 0.5, CELL_ROWS * (CELL_D + CELL_GAP_Z) - 0.02, mat.aluDark, 0, yMid, 0);

    parts.push({ id: 'cell', obj: g, ex: [0, 0.05, 0] });
  }

  // =========================================================================
  // 7. PART 4: COPPER TABBING RIBBONS & BUSBARS (id = 'ribbon')
  // =========================================================================
  function buildRibbons() {
    var g = new THREE.Group();
    var hRib = Y_RIB_TOP - Y_RIB_BOT;
    var yMid = (Y_RIB_BOT + Y_RIB_TOP) * 0.5;
    var ribTrackZ = [-0.082, 0.0, 0.082];

    // Shared geometries for tabbing ribbon segments & solder fillets
    var segW = CELL_W - 0.006;
    var segGeom = new THREE.BoxGeometry(segW, hRib * 0.72, 0.0068);
    var jogGeom = new THREE.BoxGeometry(CELL_GAP_X + 0.010, hRib * 0.96, 0.0068);
    var padGeom = new THREE.BoxGeometry(0.016, hRib * 0.98, 0.011);

    // 1) Series tabbing ribbons across all 6 rows x 10 cells (3 ribbons per row)
    for (var r = 0; r < CELL_ROWS; r++) {
      var rz = CELL_ZS[r];
      for (var t = 0; t < ribTrackZ.length; t++) {
        var tz = rz + ribTrackZ[t];
        for (var c = 0; c < CELL_COLS; c++) {
          var cx = CELL_XS[c];
          // Main flat copper ribbon segment over cell
          addMesh(g, segGeom, mat.copper, cx, yMid, tz);
          // End solder pad tabs near cell edges
          addMesh(g, padGeom, mat.copperMatte, cx - CELL_W * 0.42, yMid, tz);
          addMesh(g, padGeom, mat.copperMatte, cx + CELL_W * 0.42, yMid, tz);
          // Inter-cell stepped series jog bridge (within each 5-cell half-string)
          if (c < CELL_COLS - 1 && c !== 4) {
            var midX = (CELL_XS[c] + CELL_XS[c + 1]) * 0.5;
            addMesh(g, jogGeom, mat.copperMatte, midX, yMid - hRib * 0.10, tz);
          }
        }
        // Central twin-string bridge across the center split
        addBox(g, CENTER_SPLIT + 0.022, hRib * 0.82, 0.0072, mat.copper, 0, yMid, tz);
      }
    }

    // 2) Wide copper cross-busbars at left (-X) and right (+X) ends connecting rows in series
    var leftBusX = CELL_XS[0] - CELL_W * 0.5 - 0.040;
    var rightBusX = CELL_XS[CELL_COLS - 1] + CELL_W * 0.5 + 0.040;
    var busW = 0.024;
    var busH = hRib * 1.10;

    // Horizontal lead extensions from outer cells to end cross-busbars
    var extLen = 0.044;
    var extGeom = new THREE.BoxGeometry(extLen, hRib * 0.78, 0.0072);
    for (var r2 = 0; r2 < CELL_ROWS; r2++) {
      var rz2 = CELL_ZS[r2];
      for (var t2 = 0; t2 < ribTrackZ.length; t2++) {
        addMesh(g, extGeom, mat.copper, leftBusX + extLen * 0.5, yMid, rz2 + ribTrackZ[t2]);
        addMesh(g, extGeom, mat.copper, rightBusX - extLen * 0.5, yMid, rz2 + ribTrackZ[t2]);
      }
    }

    // Left end U-turn cross-busbars: pair (0-1), pair (2-3), pair (4-5)
    var leftPairs = [[0, 1], [2, 3], [4, 5]];
    for (var lp = 0; lp < leftPairs.length; lp++) {
      var zA = CELL_ZS[leftPairs[lp][0]] - 0.095;
      var zB = CELL_ZS[leftPairs[lp][1]] + 0.095;
      var zMid = (zA + zB) * 0.5;
      var zLen = Math.abs(zB - zA);
      addBox(g, busW, busH, zLen, mat.copper, leftBusX, yMid, zMid);
      // Solder reinforcement pads at busbar ends
      addBox(g, busW * 1.25, busH * 1.15, 0.018, mat.copperMatte, leftBusX, yMid, zA + 0.012);
      addBox(g, busW * 1.25, busH * 1.15, 0.018, mat.copperMatte, leftBusX, yMid, zB - 0.012);
    }

    // Right end cross-busbars: bridge (1-2), bridge (3-4), plus terminal collector bars for row 0 & row 5
    var rightPairs = [[1, 2], [3, 4]];
    for (var rp = 0; rp < rightPairs.length; rp++) {
      var rZA = CELL_ZS[rightPairs[rp][0]] - 0.095;
      var rZB = CELL_ZS[rightPairs[rp][1]] + 0.095;
      var rZMid = (rZA + rZB) * 0.5;
      addBox(g, busW, busH, Math.abs(rZB - rZA), mat.copper, rightBusX, yMid, rZMid);
      addBox(g, busW * 1.25, busH * 1.15, 0.018, mat.copperMatte, rightBusX, yMid, rZA + 0.012);
      addBox(g, busW * 1.25, busH * 1.15, 0.018, mat.copperMatte, rightBusX, yMid, rZB - 0.012);
    }
    // End terminal collector bars at row 0 and row 5 on right side
    addBox(g, busW, busH, 0.210, mat.copper, rightBusX, yMid, CELL_ZS[0]);
    addBox(g, busW, busH, 0.210, mat.copper, rightBusX, yMid, CELL_ZS[5]);

    // 3) Four copper lead-out busbar rails routing along center split to J-box feed zone
    var feedOffsetsX = [-0.042, -0.014, 0.014, 0.042];
    var feedZEnd = JBOX_Z;
    for (var fi = 0; fi < feedOffsetsX.length; fi++) {
      var fx = JBOX_X + feedOffsetsX[fi];
      // Feed tab terminal pad above J-box entry slot
      addBox(g, 0.016, busH * 1.25, 0.036, mat.copperMatte, fx, yMid, feedZEnd);
      // Strain-relief fold collar
      addBox(g, 0.018, busH * 1.4, 0.008, mat.insulatorBeige, fx, yMid, feedZEnd + 0.022);
    }
    // Feed routing traces along the -Z margin from rightBusX to JBOX_X
    var topMarginZ = -LAM_D * 0.5 + 0.046;
    addBox(g, rightBusX - JBOX_X + 0.04, busH, 0.016, mat.copper, (rightBusX + JBOX_X) * 0.5, yMid, topMarginZ);
    addBox(g, 0.016, busH, Math.abs(CELL_ZS[0] - topMarginZ) + 0.02, mat.copper, rightBusX, yMid, (CELL_ZS[0] + topMarginZ) * 0.5);
    addBox(g, 0.016, busH, Math.abs(feedZEnd - topMarginZ) + 0.02, mat.copper, JBOX_X + 0.042, yMid, (feedZEnd + topMarginZ) * 0.5);

    // Opposite polarity return trace along left side of J-box feed zone
    var midTapZ = (CELL_ZS[1] + CELL_ZS[2]) * 0.5;
    addBox(g, Math.abs(leftBusX - JBOX_X) + 0.04, busH, 0.014, mat.copper, (leftBusX + JBOX_X) * 0.5, yMid, topMarginZ);
    addBox(g, 0.014, busH, Math.abs(CELL_ZS[0] - topMarginZ) + 0.02, mat.copper, leftBusX, yMid, (CELL_ZS[0] + topMarginZ) * 0.5);
    addBox(g, 0.014, busH, Math.abs(feedZEnd - topMarginZ) + 0.02, mat.copper, JBOX_X - 0.042, yMid, (feedZEnd + topMarginZ) * 0.5);
    // Center bypass-diode tap runners along central split
    addBox(g, 0.012, busH, Math.abs(midTapZ - feedZEnd) + 0.02, mat.copper, JBOX_X - 0.014, yMid, (midTapZ + feedZEnd) * 0.5);
    addBox(g, 0.012, busH, Math.abs(CELL_ZS[3] - feedZEnd) + 0.02, mat.copper, JBOX_X + 0.014, yMid, (CELL_ZS[3] + feedZEnd) * 0.5);

    parts.push({ id: 'ribbon', obj: g, ex: [0, 0.55, 0] });
  }

  // =========================================================================
  // 8. PART 5: COMPOSITE BACKSHEET (id = 'backsheet')
  // =========================================================================
  function buildBacksheet() {
    var g = new THREE.Group();
    var hBS = Y_BS_TOP - Y_BS_BOT;
    var yMid = (Y_BS_BOT + Y_BS_TOP) * 0.5;

    // Main fluoropolymer/PET composite backsheet
    addBox(g, LAM_W, hBS * 0.80, LAM_D, mat.backsheetMain, 0, yMid, 0);

    // Inner (top-facing) beige adhesive primer perimeter frame
    var pW = 0.030;
    var yTopPrim = Y_BS_TOP - hBS * 0.12;
    addBox(g, LAM_W - 0.004, hBS * 0.24, pW, mat.insulatorBeige, 0, yTopPrim, (LAM_D - pW) * 0.5 - 0.002);
    addBox(g, LAM_W - 0.004, hBS * 0.24, pW, mat.insulatorBeige, 0, yTopPrim, -(LAM_D - pW) * 0.5 + 0.002);
    addBox(g, pW, hBS * 0.24, LAM_D - pW * 2 - 0.004, mat.insulatorBeige, (LAM_W - pW) * 0.5 - 0.002, yTopPrim, 0);
    addBox(g, pW, hBS * 0.24, LAM_D - pW * 2 - 0.004, mat.insulatorBeige, -(LAM_W - pW) * 0.5 + 0.002, yTopPrim, 0);

    // Subtle molded weather-barrier stiffener ribs on underside (facing -Y)
    var yRib = Y_BS_BOT + hBS * 0.10;
    var ribLongGeom = new THREE.BoxGeometry(LAM_W - 0.16, hBS * 0.20, 0.012);
    var ribZs = [-0.82, -0.32, 0.0, 0.32, 0.82];
    for (var rz = 0; rz < ribZs.length; rz++) {
      addMesh(g, ribLongGeom, mat.backsheetRib, 0, yRib, ribZs[rz]);
    }
    var ribCrossGeom = new THREE.BoxGeometry(0.012, hBS * 0.20, LAM_D - 0.16);
    var ribXs = [-1.20, -0.60, 0.60, 1.20];
    for (var rx = 0; rx < ribXs.length; rx++) {
      addMesh(g, ribCrossGeom, mat.backsheetRib, ribXs[rx], yRib, 0);
    }

    // Reinforced J-box mounting pad & cable-entry slot bezel on backsheet underside
    var padW = 0.285, padD = 0.205;
    addBox(g, padW, hBS * 0.32, padD, mat.backsheetRib, JBOX_X, Y_BS_BOT + hBS * 0.14, JBOX_Z);
    // 4 locating boss rings for J-box alignment
    var bOff = [[-0.118, -0.078], [0.118, -0.078], [0.118, 0.078], [-0.118, 0.078]];
    for (var bi = 0; bi < 4; bi++) {
      addCyl(g, 0.009, 0.009, hBS * 0.36, 10, mat.aluDark, JBOX_X + bOff[bi][0], Y_BS_BOT + hBS * 0.14, JBOX_Z + bOff[bi][1]);
    }
    // Busbar pass-through slot bezel
    addBox(g, 0.128, hBS * 0.42, 0.042, mat.darkElastomer, JBOX_X, Y_BS_BOT + hBS * 0.16, JBOX_Z);
    // 4 exposed copper feed contact pads flush on underside of slot
    var cpXs = [-0.042, -0.014, 0.014, 0.042];
    for (var ci = 0; ci < cpXs.length; ci++) {
      addBox(g, 0.014, hBS * 0.48, 0.024, mat.copper, JBOX_X + cpXs[ci], Y_BS_BOT + hBS * 0.16, JBOX_Z);
    }

    // Raised technical rating plate bezel (pure geometric detail, no text)
    var npX = 0.72, npZ = -0.58;
    addBox(g, 0.24, hBS * 0.30, 0.14, mat.aluWeb, npX, Y_BS_BOT + hBS * 0.12, npZ);
    addBox(g, 0.22, hBS * 0.34, 0.12, mat.steelBright, npX, Y_BS_BOT + hBS * 0.10, npZ);
    addBox(g, 0.18, hBS * 0.38, 0.012, mat.aluDark, npX, Y_BS_BOT + hBS * 0.09, npZ - 0.036);
    addBox(g, 0.18, hBS * 0.38, 0.006, mat.aluFrame, npX, Y_BS_BOT + hBS * 0.09, npZ - 0.008);
    addBox(g, 0.14, hBS * 0.38, 0.006, mat.aluFrame, npX - 0.02, Y_BS_BOT + hBS * 0.09, npZ + 0.016);
    addBox(g, 0.16, hBS * 0.38, 0.006, mat.aluFrame, npX - 0.01, Y_BS_BOT + hBS * 0.09, npZ + 0.038);

    parts.push({ id: 'backsheet', obj: g, ex: [0, -0.95, 0] });
  }

  // =========================================================================
  // 9. PART 6: FRAME CHANNEL SEALANT STRIPS (id = 'sealant', 4 mitered sides)
  // =========================================================================
  function buildSealant() {
    // U-channel silicone gasket profile in (u = inward from frame outer edge, v = Y)
    // Exact 0.001 clearance from both laminate (u=0.025, v=[0,0.043]) and frame slot (u=0.014, v=[-0.007,0.050])
    var sealProfile = [
      [0.015, -0.006],
      [0.058, -0.006],
      [0.058, -0.001],
      [0.024, -0.001],
      [0.024, 0.044],
      [0.058, 0.044],
      [0.058, 0.049],
      [0.015, 0.049]
    ];

    var sides = [
      { len: FRAME_W, x: 0, z: FRAME_D * 0.5, ry: 0, ex: [0, 0.48, 0.44] },
      { len: FRAME_W, x: 0, z: -FRAME_D * 0.5, ry: Math.PI, ex: [0, 0.48, -0.44] },
      { len: FRAME_D, x: FRAME_W * 0.5, z: 0, ry: Math.PI * 0.5, ex: [0.44, 0.48, 0] },
      { len: FRAME_D, x: -FRAME_W * 0.5, z: 0, ry: -Math.PI * 0.5, ex: [-0.44, 0.48, 0] }
    ];

    for (var i = 0; i < sides.length; i++) {
      var s = sides[i];
      var g = new THREE.Group();
      var railG = new THREE.Group();
      railG.position.set(s.x, 0, s.z);
      railG.rotation.y = s.ry;

      // Main mitered U-channel elastomer body
      var geom = makeMiteredProfileGeom(sealProfile, s.len, 0.0008);
      addMesh(railG, geom, mat.darkElastomer, 0, 0, 0);

      // Molded exterior compression rib beads along the back of the U-channel
      var innerSpan = s.len - 0.14;
      addBox(railG, innerSpan, 0.004, 0.002, mat.jboxBody, 0, 0.036, -0.0148);
      addBox(railG, innerSpan, 0.004, 0.002, mat.jboxBody, 0, 0.008, -0.0148);

      // Serrated grip ribs along top & bottom sealing lips
      var ribCount = s.len > 2.5 ? 14 : 9;
      var ribPitch = (s.len - 0.24) / (ribCount - 1);
      var ribStart = -(s.len - 0.24) * 0.5;
      var gripGeom = new THREE.BoxGeometry(0.010, 0.0014, 0.026);
      for (var ri = 0; ri < ribCount; ri++) {
        var rx = ribStart + ri * ribPitch;
        addMesh(railG, gripGeom, mat.jboxBody, rx, 0.0493, -0.040);
        addMesh(railG, gripGeom, mat.jboxBody, rx, -0.0063, -0.040);
      }

      // Corner silicone injection cushion pads near each mitered end
      var endX = s.len * 0.5 - 0.056;
      addBox(railG, 0.024, 0.046, 0.003, mat.insulatorBeige, -endX, 0.0215, -0.0165);
      addBox(railG, 0.024, 0.046, 0.003, mat.insulatorBeige, endX, 0.0215, -0.0165);

      g.add(railG);
      parts.push({ id: 'sealant', obj: g, ex: s.ex });
    }
  }

  // =========================================================================
  // 10. PART 7: EXTRUDED ALUMINUM FRAME (id = 'frame', 4 mitered rails + keys)
  // =========================================================================
  function buildCornerKey(parent, cornerX, cornerZ, signX, signZ) {
    // L-shaped cast aluminum corner key seated inside the hollow chamber
    // Chamber is u in [0.014, 0.056], v in [-0.068, -0.015]
    var keyW = 0.036;
    var keyH = 0.047;
    var yMid = -0.0415;
    var armLen = 0.165;
    var inset = 0.035; // centerline u of chamber

    var kx = cornerX - signX * inset;
    var kz = cornerZ - signZ * inset;

    // Corner elbow block
    addBox(parent, keyW, keyH, keyW, mat.aluDark, kx, yMid, kz);

    // Arm along X (projects into long rail hollow chamber)
    var armXCenter = kx - signX * (armLen * 0.5);
    addBox(parent, armLen, keyH, keyW, mat.aluDark, armXCenter, yMid, kz);
    // Serrated retention teeth along X arm
    for (var i = 1; i <= 4; i++) {
      var tx = kx - signX * (0.032 + i * 0.028);
      addBox(parent, 0.008, keyH * 0.86, keyW + 0.004, mat.aluWeb, tx, yMid, kz);
    }
    // Tapered lead-in nose on X arm
    addBox(parent, 0.016, keyH * 0.72, keyW * 0.72, mat.steelBright, kx - signX * (armLen + 0.006), yMid, kz);

    // Arm along Z (seated inside short rail hollow chamber)
    var armZCenter = kz - signZ * (armLen * 0.5);
    addBox(parent, keyW, keyH, armLen, mat.aluDark, kx, yMid, armZCenter);
    for (var j = 1; j <= 4; j++) {
      var tz = kz - signZ * (0.032 + j * 0.028);
      addBox(parent, keyW + 0.004, keyH * 0.86, 0.008, mat.aluWeb, kx, yMid, tz);
    }
    addBox(parent, keyW * 0.72, keyH * 0.72, 0.016, mat.steelBright, kx, yMid, kz - signZ * (armLen + 0.006));
  }

  function buildFrame() {
    // True hollow-chamber extruded PV aluminum frame cross-section (CCW in u, v)
    var outerProfile = [
      [0.004, -0.078],
      [0.114, -0.078],
      [0.118, -0.074],
      [0.118, -0.068],
      [0.014, -0.068],
      [0.014, -0.015],
      [0.064, -0.015],
      [0.064, -0.007],
      [0.014, -0.007],
      [0.014, 0.050],
      [0.062, 0.050],
      [0.062, 0.055],
      [0.058, 0.058],
      [0.004, 0.058],
      [0.000, 0.054],
      [0.000, -0.074]
    ];

    // Inner vertical web closing the hollow box chamber
    var innerWebProfile = [
      [0.056, -0.0678],
      [0.064, -0.0678],
      [0.064, -0.0152],
      [0.056, -0.0152]
    ];

    var rails = [
      { id: 'Z+', len: FRAME_W, x: 0, z: FRAME_D * 0.5, ry: 0, isLong: true, ex: [0, 0.25, 0.88] },
      { id: 'Z-', len: FRAME_W, x: 0, z: -FRAME_D * 0.5, ry: Math.PI, isLong: true, ex: [0, 0.25, -0.88] },
      { id: 'X+', len: FRAME_D, x: FRAME_W * 0.5, z: 0, ry: Math.PI * 0.5, isLong: false, ex: [0.88, 0.25, 0] },
      { id: 'X-', len: FRAME_D, x: -FRAME_W * 0.5, z: 0, ry: -Math.PI * 0.5, isLong: false, ex: [-0.88, 0.25, 0] }
    ];

    for (var i = 0; i < rails.length; i++) {
      var r = rails[i];
      var g = new THREE.Group();
      var railG = new THREE.Group();
      railG.position.set(r.x, 0, r.z);
      railG.rotation.y = r.ry;

      // Main extruded outer + glazing U-channel + bottom flange
      addMesh(railG, makeMiteredProfileGeom(outerProfile, r.len, 0.0008), mat.aluFrame, 0, 0, 0);
      // Inner vertical web closing hollow structural chamber
      addMesh(railG, makeMiteredProfileGeom(innerWebProfile, r.len, 0.0008), mat.aluWeb, 0, 0, 0);

      // Exterior longitudinal aesthetic groove along outer vertical wall
      addBox(railG, r.len - 0.04, 0.008, 0.002, mat.aluDark, 0, -0.012, 0.0005);
      addBox(railG, r.len - 0.04, 0.006, 0.002, mat.steelBright, 0, 0.054, -0.001);

      // Slotted mounting holes on bottom inward flange (v = -0.078, u = 0.090 -> z = -0.090)
      var slotXs = r.isLong ? [-1.05, -0.58, 0.58, 1.05] : [-0.48, 0.48];
      for (var si = 0; si < slotXs.length; si++) {
        addMountingSlotBoss(railG, slotXs[si], -0.0785, -0.090, 0);
      }

      // Corner drainage slots near both ends on underside of hollow box (u = 0.035 -> z = -0.035)
      var drainX = r.len * 0.5 - 0.14;
      addDrainageSlotRim(railG, -drainX, -0.0785, -0.036, 0);
      addDrainageSlotRim(railG, drainX, -0.0785, -0.036, 0);

      // Corner crimping stake dimples + M4 corner lock screws on inner vertical web
      var crimpX = r.len * 0.5 - 0.092;
      addBox(railG, 0.016, 0.022, 0.004, mat.aluDark, -crimpX, -0.042, -0.065);
      addBox(railG, 0.016, 0.022, 0.004, mat.aluDark, crimpX, -0.042, -0.065);
      addPanScrew(railG, 0.007, 0.004, mat.steelBright, -crimpX - 0.024, -0.042, -0.066, -Math.PI * 0.5, 0, 0);
      addPanScrew(railG, 0.007, 0.004, mat.steelBright, crimpX + 0.024, -0.042, -0.066, -Math.PI * 0.5, 0, 0);

      // Grounding lug boss + stainless bolt + copper grounding clip on Z- long rail
      if (r.id === 'Z-') {
        var gndXs = [-0.28, 0.28];
        for (var gi = 0; gi < gndXs.length; gi++) {
          var gx = gndXs[gi];
          addCyl(railG, 0.014, 0.014, 0.004, 12, mat.steelBright, gx, -0.0795, -0.090);
          addHexBolt(railG, 0.0045, 0.020, true, mat.steelBright, gx, -0.073, -0.090);
          addBox(railG, 0.020, 0.003, 0.024, mat.copper, gx, -0.0805, -0.090);
        }
      }

      g.add(railG);

      // Attach L-shaped corner keys to the X+ and X- short rails so they pull straight out of Z+/Z- chambers
      if (r.id === 'X+') {
        buildCornerKey(g, FRAME_W * 0.5, FRAME_D * 0.5, 1, 1);
        buildCornerKey(g, FRAME_W * 0.5, -FRAME_D * 0.5, 1, -1);
      } else if (r.id === 'X-') {
        buildCornerKey(g, -FRAME_W * 0.5, FRAME_D * 0.5, -1, 1);
        buildCornerKey(g, -FRAME_W * 0.5, -FRAME_D * 0.5, -1, -1);
      }

      parts.push({ id: 'frame', obj: g, ex: r.ex });
    }
  }

  // =========================================================================
  // 11. PART 8: JUNCTION BOX, DIODES, CABLES & CONNECTORS (id = 'jbox')
  //     Includes the SINGLE vermilion accent on the (+) connector
  // =========================================================================
  function buildCableGland(parent, x, y, z, dirX) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    // Align along dirX (+1 or -1)
    var rotZ = dirX > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
    g.rotation.z = rotZ;

    // Base mounting flange & O-ring
    addCyl(g, 0.021, 0.022, 0.007, 12, mat.jboxBody, 0, 0.0035, 0);
    addTorus(g, 0.019, 0.0022, 8, 12, mat.insulatorBeige, 0, 0.008, 0, Math.PI * 0.5, 0, 0);
    // Threaded barrel
    addCyl(g, 0.017, 0.017, 0.016, 12, mat.aluDark, 0, 0.016, 0);
    // Hex compression nut
    addCyl(g, 0.022, 0.022, 0.014, 6, mat.jboxBody, 0, 0.028, 0);
    // Tapered strain-relief flex boot with 4 annular ribs
    addCyl(g, 0.012, 0.016, 0.028, 10, mat.darkElastomer, 0, 0.048, 0);
    for (var ri = 0; ri < 4; ri++) {
      var ry = 0.039 + ri * 0.0065;
      var rr = 0.0165 - ri * 0.0011;
      addCyl(g, rr, rr, 0.003, 10, mat.jboxBody, 0, ry, 0);
    }

    parent.add(g);
    return g;
  }

  function buildPVConnector(parent, pos, tangent, isPositive) {
    var g = new THREE.Group();
    g.position.copy(pos);
    var q = new THREE.Quaternion();
    q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent.clone().normalize());
    g.quaternion.copy(q);

    // 1) Rear cable strain-relief nut & hex collar
    addCyl(g, 0.013, 0.011, 0.022, 10, mat.darkElastomer, 0, 0.011, 0);
    addCyl(g, 0.019, 0.019, 0.016, 6, mat.jboxBody, 0, 0.030, 0);

    // 2) Main ergonomic ribbed connector barrel (LatheGeometry, 12 segments)
    var lathePts = [
      new THREE.Vector2(0.014, 0.038),
      new THREE.Vector2(0.017, 0.044),
      new THREE.Vector2(0.017, 0.058),
      new THREE.Vector2(0.019, 0.062),
      new THREE.Vector2(0.019, 0.088),
      new THREE.Vector2(0.016, 0.094),
      new THREE.Vector2(0.016, 0.112),
      new THREE.Vector2(0.013, 0.116)
    ];
    addMesh(g, new THREE.LatheGeometry(lathePts, 12), mat.aluDark, 0, 0, 0);

    // Grip ribs around barrel
    for (var gi = 0; gi < 4; gi++) {
      addCyl(g, 0.0202, 0.0202, 0.003, 12, mat.aluFrame, 0, 0.065 + gi * 0.0065, 0);
    }

    // Waterproof beige O-ring seal
    addTorus(g, 0.0158, 0.0022, 8, 12, mat.insulatorBeige, 0, 0.104, 0, Math.PI * 0.5, 0, 0);

    if (isPositive) {
      // POSITIVE (+) MALE CONNECTOR:
      // THE SINGLE VERMILION ACCENT IN THE ENTIRE FILE: polarity locking collar
      addCyl(g, 0.0198, 0.0198, 0.013, 14, mat.vermilion, 0, 0.097, 0);

      // Male outer mating shroud + dual snap-lock latch ears
      addCyl(g, 0.0145, 0.0145, 0.030, 12, mat.jboxBody, 0, 0.128, 0);
      addBox(g, 0.036, 0.024, 0.006, mat.aluWeb, 0, 0.124, 0);
      addBox(g, 0.007, 0.014, 0.010, mat.steelBright, 0.017, 0.132, 0);
      addBox(g, 0.007, 0.014, 0.010, mat.steelBright, -0.017, 0.132, 0);
      // Protruding solid copper contact pin
      addCyl(g, 0.0042, 0.0042, 0.026, 10, mat.copper, 0, 0.146, 0);
      addCyl(g, 0.0024, 0.0042, 0.006, 10, mat.copper, 0, 0.162, 0);
    } else {
      // NEGATIVE (-) FEMALE CONNECTOR:
      // Neutral metallic locking collar
      addCyl(g, 0.0198, 0.0198, 0.013, 14, mat.aluWeb, 0, 0.097, 0);

      // Female recessed coupling sleeve + lock-window slots
      addCyl(g, 0.0165, 0.0165, 0.034, 12, mat.jboxBody, 0, 0.130, 0);
      addBox(g, 0.038, 0.016, 0.008, mat.aluFrame, 0, 0.126, 0);
      addBox(g, 0.004, 0.010, 0.006, mat.darkElastomer, 0.0165, 0.132, 0);
      addBox(g, 0.004, 0.010, 0.006, mat.darkElastomer, -0.0165, 0.132, 0);
      // Recessed copper socket contact rim
      addCyl(g, 0.0065, 0.0065, 0.020, 10, mat.copper, 0, 0.138, 0);
      addCyl(g, 0.0040, 0.0040, 0.021, 8, mat.darkElastomer, 0, 0.1385, 0);
    }

    parent.add(g);
    return g;
  }

  function buildJBox() {
    var gMain = new THREE.Group();
    var boxW = 0.264;
    var boxD = 0.184;
    var yTop = -0.005;
    var yBot = -0.052;
    var boxH = yTop - yBot;
    var yMid = (yTop + yBot) * 0.5;
    var wall = 0.012;

    // 1) Beige silicone base sealing gasket between backsheet and J-box flange
    addBox(gMain, boxW + 0.022, 0.004, boxD + 0.022, mat.insulatorBeige, JBOX_X, -0.003, JBOX_Z);

    // 2) Molded J-box housing (hollow open-bottom cavity facing -Y to expose diodes when exploded)
    // Top roof plate (against backsheet)
    addBox(gMain, boxW + 0.026, 0.008, boxD + 0.026, mat.jboxBody, JBOX_X, yTop - 0.004, JBOX_Z);
    // 4 perimeter housing walls
    addBox(gMain, boxW, boxH, wall, mat.jboxBody, JBOX_X, yMid, JBOX_Z + (boxD - wall) * 0.5);
    addBox(gMain, boxW, boxH, wall, mat.jboxBody, JBOX_X, yMid, JBOX_Z - (boxD - wall) * 0.5);
    addBox(gMain, wall, boxH, boxD - wall * 2, mat.jboxBody, JBOX_X + (boxW - wall) * 0.5, yMid, JBOX_Z);
    addBox(gMain, wall, boxH, boxD - wall * 2, mat.jboxBody, JBOX_X - (boxW - wall) * 0.5, yMid, JBOX_Z);

    // Side heat-dissipation cooling fins on +Z and -Z faces of J-box
    var finGeom = new THREE.BoxGeometry(0.006, boxH * 0.78, 0.012);
    for (var fi = -4; fi <= 4; fi++) {
      var fx = JBOX_X + fi * 0.024;
      addMesh(gMain, finGeom, mat.aluDark, fx, yMid, JBOX_Z + boxD * 0.5 + 0.005);
      addMesh(gMain, finGeom, mat.aluDark, fx, yMid, JBOX_Z - boxD * 0.5 - 0.005);
    }

    // 4 corner screw bosses & snap-latch ears
    var earOff = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (var ei = 0; ei < 4; ei++) {
      var ex = JBOX_X + earOff[ei][0] * (boxW * 0.5 - 0.014);
      var ez = JBOX_Z + earOff[ei][1] * (boxD * 0.5 - 0.014);
      addCyl(gMain, 0.011, 0.011, boxH, 10, mat.aluDark, ex, yMid, ez);
    }

    // 3) Internal insulating bay divider walls (separating the 3 bypass diode bays)
    var bayDivXs = [-0.044, 0.044];
    for (var di = 0; di < bayDivXs.length; di++) {
      addBox(gMain, 0.006, boxH * 0.65, boxD * 0.55, mat.aluDark, JBOX_X + bayDivXs[di], yTop - 0.022, JBOX_Z + 0.022);
    }

    // 4) Four internal copper busbar rails + spring-cage clamping terminals
    var railXs = [-0.088, -0.029, 0.029, 0.088];
    var yBus = yTop - 0.016;
    for (var ri = 0; ri < railXs.length; ri++) {
      var rx = JBOX_X + railXs[ri];
      // Copper busbar rail
      addBox(gMain, 0.016, 0.006, boxD - 0.048, mat.copper, rx, yBus, JBOX_Z);
      // Spring-cage terminal clamp block at rear (-Z) end of rail
      addBox(gMain, 0.024, 0.014, 0.022, mat.aluWeb, rx, yBus - 0.006, JBOX_Z - 0.042);
      addBox(gMain, 0.014, 0.005, 0.012, mat.steelBright, rx, yBus - 0.014, JBOX_Z - 0.042);
      // Front solder lug tab
      addBox(gMain, 0.012, 0.008, 0.016, mat.copperMatte, rx, yBus - 0.004, JBOX_Z + 0.046);
    }

    // 5) Three Schottky bypass diodes bridging across the 4 copper busbar rails
    var diodeXs = [-0.0585, 0.0, 0.0585];
    var yDiode = yBus - 0.012;
    var zDiode = JBOX_Z + 0.016;
    for (var bi = 0; bi < diodeXs.length; bi++) {
      var dx = JBOX_X + diodeXs[bi];
      // Cylindrical axial diode body
      addCyl(gMain, 0.0095, 0.0095, 0.028, 12, mat.darkElastomer, dx, yDiode, zDiode, 0, 0, Math.PI * 0.5);
      // Silver-gray cathode polarity band
      addCyl(gMain, 0.0098, 0.0098, 0.004, 12, mat.steelBright, dx + 0.008, yDiode, zDiode, 0, 0, Math.PI * 0.5);
      // Copper axial leads + bent solder knees to adjacent busbar rails
      addCyl(gMain, 0.0028, 0.0028, 0.058, 8, mat.copper, dx, yDiode, zDiode, 0, 0, Math.PI * 0.5);
      addBox(gMain, 0.006, 0.012, 0.008, mat.copperMatte, dx - 0.029, yDiode + 0.006, zDiode);
      addBox(gMain, 0.006, 0.012, 0.008, mat.copperMatte, dx + 0.029, yDiode + 0.006, zDiode);
      // Copper heat-sink dissipation pad beneath diode
      addBox(gMain, 0.026, 0.003, 0.022, mat.copperMatte, dx, yTop - 0.010, zDiode);
    }

    // 6) Two threaded cable glands on -X and +X walls of J-box
    var yCable = -0.032;
    var zGland = JBOX_Z - 0.012;
    buildCableGland(gMain, JBOX_X - boxW * 0.5, yCable, zGland, -1);
    buildCableGland(gMain, JBOX_X + boxW * 0.5, yCable, zGland, 1);

    // 7) Two curved PV DC output cables (CatmullRomCurve3 + TubeGeometry) + retention clips
    var negPts = [
      new THREE.Vector3(JBOX_X - boxW * 0.5 - 0.058, yCable, zGland),
      new THREE.Vector3(-0.34, yCable, zGland - 0.02),
      new THREE.Vector3(-0.62, yCable, zGland + 0.14),
      new THREE.Vector3(-0.78, yCable, zGland + 0.44),
      new THREE.Vector3(-0.66, yCable, zGland + 0.72),
      new THREE.Vector3(-0.42, yCable, zGland + 0.80)
    ];
    var negCurve = new THREE.CatmullRomCurve3(negPts);
    addMesh(gMain, new THREE.TubeGeometry(negCurve, 28, 0.0105, 10, false), mat.cableJacket, 0, 0, 0);

    var posPts = [
      new THREE.Vector3(JBOX_X + boxW * 0.5 + 0.058, yCable, zGland),
      new THREE.Vector3(0.34, yCable, zGland - 0.02),
      new THREE.Vector3(0.62, yCable, zGland + 0.14),
      new THREE.Vector3(0.78, yCable, zGland + 0.44),
      new THREE.Vector3(0.66, yCable, zGland + 0.72),
      new THREE.Vector3(0.42, yCable, zGland + 0.80)
    ];
    var posCurve = new THREE.CatmullRomCurve3(posPts);
    addMesh(gMain, new THREE.TubeGeometry(posCurve, 28, 0.0105, 10, false), mat.cableJacket, 0, 0, 0);

    // Cable retention clips anchored along the cable runs
    addCableClip(gMain, -0.58, yCable - 0.016, zGland + 0.11, 0.55);
    addCableClip(gMain, -0.76, yCable - 0.016, zGland + 0.48, 1.48);
    addCableClip(gMain, 0.58, yCable - 0.016, zGland + 0.11, -0.55);
    addCableClip(gMain, 0.76, yCable - 0.016, zGland + 0.48, -1.48);

    // 8) Two industrial PV connectors (Female '-' on left, Male '+' with single vermilion ring on right)
    buildPVConnector(gMain, negCurve.getPoint(1.0), negCurve.getTangent(1.0), false);
    buildPVConnector(gMain, posCurve.getPoint(1.0), posCurve.getTangent(1.0), true);

    parts.push({ id: 'jbox', obj: gMain, ex: [0, -1.52, 0] });

    // 9) Removable J-box inspection lid (pushed separately with id='jbox' to expose diodes when exploded)
    var gLid = new THREE.Group();
    var yLidTop = -0.053;
    var yLidBot = -0.062;
    var lidH = yLidTop - yLidBot;
    var yLidMid = (yLidTop + yLidBot) * 0.5;

    // Chamfered main lid plate
    addChamferBox(gLid, boxW + 0.010, boxD + 0.010, lidH, 0.014, mat.jboxBody, JBOX_X, yLidMid, JBOX_Z, Math.PI * 0.5, 0, 0);

    // Perimeter tongue-and-groove beige sealing gasket on lid top face
    var gW = boxW - 0.014, gD = boxD - 0.014, gT = 0.006;
    addBox(gLid, gW, 0.003, gT, mat.insulatorBeige, JBOX_X, yLidTop + 0.001, JBOX_Z + (gD - gT) * 0.5);
    addBox(gLid, gW, 0.003, gT, mat.insulatorBeige, JBOX_X, yLidTop + 0.001, JBOX_Z - (gD - gT) * 0.5);
    addBox(gLid, gT, 0.003, gD - gT * 2, mat.insulatorBeige, JBOX_X + (gW - gT) * 0.5, yLidTop + 0.001, JBOX_Z);
    addBox(gLid, gT, 0.003, gD - gT * 2, mat.insulatorBeige, JBOX_X - (gW - gT) * 0.5, yLidTop + 0.001, JBOX_Z);

    // External structural stiffening ribs on lid underside
    for (var li = -2; li <= 2; li++) {
      addBox(gLid, 0.008, 0.0035, boxD - 0.044, mat.aluDark, JBOX_X + li * 0.044, yLidBot - 0.0015, JBOX_Z);
    }
    addBox(gLid, boxW - 0.044, 0.0035, 0.010, mat.aluDark, JBOX_X, yLidBot - 0.0015, JBOX_Z);

    // 4 snap-fit latch hooks on lid sides + 4 captive corner stainless screws
    addBox(gLid, 0.032, 0.014, 0.006, mat.aluWeb, JBOX_X - 0.068, yLidTop + 0.004, JBOX_Z + boxD * 0.5 + 0.002);
    addBox(gLid, 0.032, 0.014, 0.006, mat.aluWeb, JBOX_X + 0.068, yLidTop + 0.004, JBOX_Z + boxD * 0.5 + 0.002);
    addBox(gLid, 0.032, 0.014, 0.006, mat.aluWeb, JBOX_X - 0.068, yLidTop + 0.004, JBOX_Z - boxD * 0.5 - 0.002);
    addBox(gLid, 0.032, 0.014, 0.006, mat.aluWeb, JBOX_X + 0.068, yLidTop + 0.004, JBOX_Z - boxD * 0.5 - 0.002);

    for (var si = 0; si < 4; si++) {
      var sx = JBOX_X + earOff[si][0] * (boxW * 0.5 - 0.014);
      var sz = JBOX_Z + earOff[si][1] * (boxD * 0.5 - 0.014);
      addPanScrew(gLid, 0.0075, 0.004, mat.steelBright, sx, yLidBot - 0.002, sz, Math.PI, 0, 0);
    }

    parts.push({ id: 'jbox', obj: gLid, ex: [0, -1.94, 0] });
  }

  // =========================================================================
  // 12. ASSEMBLE ALL PARTS
  // =========================================================================
  buildGlass();
  buildEvaLayers();
  buildCellMatrix();
  buildRibbons();
  buildBacksheet();
  buildSealant();
  buildFrame();
  buildJBox();

  return parts;
};
