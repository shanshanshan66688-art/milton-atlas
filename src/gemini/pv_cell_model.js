window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.pv_cell = function (THREE) {
  var parts = [];

  // 1. MATERIALS PALETTE
  var mat = {
    siDark: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.72, roughness: 0.36 }),
    siWafer: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.76, roughness: 0.28 }),
    siFacet: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.80, roughness: 0.22, flatShading: true }),
    siEmitter: new THREE.MeshStandardMaterial({ color: 0x6c7580, metalness: 0.74, roughness: 0.26 }),
    siEmitFacet: new THREE.MeshStandardMaterial({ color: 0x6c7580, metalness: 0.78, roughness: 0.22, flatShading: true }),
    polySiA: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.68, roughness: 0.42 }),
    polySiB: new THREE.MeshStandardMaterial({ color: 0x6c7580, metalness: 0.70, roughness: 0.38 }),
    agBase: new THREE.MeshStandardMaterial({ color: 0x7e8791, metalness: 0.84, roughness: 0.26 }),
    agBright: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.90, roughness: 0.18 }),
    datumMetal: new THREE.MeshStandardMaterial({ color: 0x7e8791, metalness: 0.78, roughness: 0.34 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.88, roughness: 0.22 }),
    copperMatte: new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.80, roughness: 0.34 }),
    oxideFilm: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.18, roughness: 0.46 }),
    arcFilm: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.28, roughness: 0.30 }),
    aloxFilm: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.14, roughness: 0.54 }),
    vermilion: new THREE.MeshStandardMaterial({ color: 0xc8102e, metalness: 0.30, roughness: 0.36 })
  };

  // 2. CUSTOM CURVE CLASS FOR INTERCONNECT TABS
  class RibbonTabCurve extends THREE.Curve {
    constructor(pts) {
      super();
      this.spline = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.32);
    }
    getPoint(t, optionalTarget) {
      var target = optionalTarget || new THREE.Vector3();
      return this.spline.getPoint(t, target);
    }
  }

  // 3. GEOMETRY & DETAIL HELPER FUNCTIONS
  function addMesh(parent, geom, material, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(geom, material);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) {
      m.rotation.set(rx || 0, ry || 0, rz || 0);
    }
    parent.add(m);
    return m;
  }

  function addBox(parent, w, h, d, material, x, y, z, rx, ry, rz) {
    return addMesh(parent, new THREE.BoxGeometry(w, h, d), material, x, y, z, rx, ry, rz);
  }

  function addCyl(parent, rTop, rBot, h, segs, material, x, y, z, rx, ry, rz) {
    return addMesh(parent, new THREE.CylinderGeometry(rTop, rBot, h, segs), material, x, y, z, rx, ry, rz);
  }

  function makePolyShape(pts) {
    var s = new THREE.Shape();
    s.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) {
      s.lineTo(pts[i][0], pts[i][1]);
    }
    s.closePath();
    return s;
  }

  function makeExtrude(shape, depth, bevel, bevelSize, curveSegs) {
    var opts = {
      depth: depth,
      bevelEnabled: !!bevel,
      bevelThickness: bevel ? (bevelSize || 0.004) : 0,
      bevelSize: bevel ? (bevelSize || 0.004) : 0,
      bevelSegments: bevel ? 1 : 0,
      curveSegments: curveSegs || 6
    };
    var g = new THREE.ExtrudeGeometry(shape, opts);
    g.translate(0, 0, -depth * 0.5);
    return g;
  }

  // Horizontal chamfered rectangular slab centered at (x, y, z) with thickness along Y
  function makeChamferSlabGeom(w, h, d, ch, bevel, bevelSize) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var c = Math.min(ch, hw * 0.35, hd * 0.35);
    var s = makePolyShape([
      [-hw + c, -hd], [hw - c, -hd], [hw, -hd + c], [hw, hd - c],
      [hw - c, hd], [-hw + c, hd], [-hw, hd - c], [-hw, -hd + c]
    ]);
    var g = makeExtrude(s, h, bevel, bevelSize, 4);
    g.rotateX(Math.PI * 0.5);
    return g;
  }

  // Horizontal chamfered slab with a corner cutaway step at (+X, +Z)
  function makeSteppedSlabGeom(w, h, d, ch, cutW, cutD, bevel, bevelSize) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var c = Math.min(ch, hw * 0.35, hd * 0.35);
    var cw = cutW || 0.28;
    var cd = cutD || 0.24;
    var s = makePolyShape([
      [-hw + c, -hd], [hw - c, -hd], [hw, -hd + c],
      [hw, hd - cd], [hw - cw, hd - cd], [hw - cw, hd],
      [-hw + c, hd], [-hw, hd - c], [-hw, -hd + c]
    ]);
    var g = makeExtrude(s, h, bevel, bevelSize, 4);
    g.rotateX(Math.PI * 0.5);
    return g;
  }

  // Crisp 4-sided <111> silicon pyramid with base at y=0 and apex at y=h
  function makePyramidGeom(baseW, baseD, h) {
    var hw = baseW * 0.5;
    var hd = baseD * 0.5;
    var pos = new Float32Array([
      // +Z face
      -hw, 0, hd,  hw, 0, hd,  0, h, 0,
      // +X face
      hw, 0, hd,   hw, 0, -hd, 0, h, 0,
      // -Z face
      hw, 0, -hd, -hw, 0, -hd, 0, h, 0,
      // -X face
      -hw, 0, -hd, -hw, 0, hd, 0, h, 0,
      // Base
      -hw, 0, -hd, hw, 0, -hd, hw, 0, hd,
      -hw, 0, -hd, hw, 0, hd, -hw, 0, hd
    ]);
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.computeVertexNormals();
    return g;
  }

  // Trapezoidal extruded bar running along X, centered in X, base at y=0, top at y=h
  function makeTrapBarXGeom(len, botW, topW, h) {
    var hb = botW * 0.5;
    var ht = topW * 0.5;
    var s = makePolyShape([
      [-hb, 0], [hb, 0], [ht, h], [-ht, h]
    ]);
    var g = makeExtrude(s, len, false, 0, 2);
    g.rotateY(Math.PI * 0.5);
    return g;
  }

  // Inverted trapezoidal bar along X for rear fingers (base at y=h, narrow face at y=0)
  function makeInvTrapBarXGeom(len, topW, botW, h) {
    var ht = topW * 0.5;
    var hb = botW * 0.5;
    var s = makePolyShape([
      [-hb, 0], [hb, 0], [ht, h], [-ht, h]
    ]);
    var g = makeExtrude(s, len, false, 0, 2);
    g.rotateY(Math.PI * 0.5);
    return g;
  }

  // Light-Capturing Ribbon (LCR) grooved profile running along Z, base at y=0
  function makeGroovedRibbonZGeom(len, w, baseH, ridgeH, grooves) {
    var hw = w * 0.5;
    var pts = [[-hw, 0], [hw, 0], [hw, baseH]];
    var n = grooves || 3;
    var step = w / n;
    for (var i = n - 1; i >= 0; i--) {
      var xRight = -hw + (i + 1) * step;
      var xMid = -hw + (i + 0.5) * step;
      var xLeft = -hw + i * step;
      pts.push([xRight - step * 0.08, baseH]);
      pts.push([xMid, baseH + ridgeH]);
      pts.push([xLeft + step * 0.08, baseH]);
    }
    pts.push([-hw, baseH]);
    var s = makePolyShape(pts);
    return makeExtrude(s, len, false, 0, 2);
  }

  // Precision datum clamp / thickness gauge bracket at cutaway edges
  function addDatumBracket(parent, x, y, z, h, rotY, material) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    if (rotY) g.rotation.y = rotY;
    var m = material || mat.datumMetal;
    addBox(g, 0.068, h + 0.008, 0.022, m, 0, 0, 0);
    addBox(g, 0.024, h * 0.72, 0.036, mat.agBright, 0, 0, 0.012);
    addCyl(g, 0.008, 0.008, h + 0.016, 8, mat.siDark, -0.020, 0, 0);
    addCyl(g, 0.008, 0.008, h + 0.016, 8, mat.siDark, 0.020, 0, 0);
    parent.add(g);
    return g;
  }

  // Corner alignment notch + precision index pin
  function addCornerIndexPin(parent, x, y, z, h, matBody, matCap) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    addCyl(g, 0.024, 0.024, h, 8, matBody || mat.datumMetal, 0, 0, 0);
    addCyl(g, 0.014, 0.014, h + 0.010, 6, matCap || mat.agBright, 0, 0, 0);
    parent.add(g);
    return g;
  }

  // Curved copper stringing tab lead with terminal lug & strain-relief rings
  function addStringingTab(parent, pts, rTube, lugX, lugY, lugZ, signZ, isFront) {
    var curve = new RibbonTabCurve(pts);
    var tubeGeom = new THREE.TubeGeometry(curve, 14, rTube, 8, false);
    addMesh(parent, tubeGeom, mat.copper, 0, 0, 0);

    // Strain-relief rings along curve
    var ringTs = [0.24, 0.56, 0.82];
    var tang = new THREE.Vector3();
    var upVec = new THREE.Vector3(0, 1, 0);
    var qRing = new THREE.Quaternion();
    var ringGeom = new THREE.CylinderGeometry(rTube * 1.28, rTube * 1.28, 0.014, 8);
    for (var i = 0; i < ringTs.length; i++) {
      var pt = curve.getPoint(ringTs[i]);
      curve.spline.getTangent(ringTs[i], tang);
      qRing.setFromUnitVectors(upVec, tang);
      var rm = new THREE.Mesh(ringGeom, mat.agBright);
      rm.position.copy(pt);
      rm.quaternion.copy(qRing);
      parent.add(rm);
    }

    // Stamped terminal lug pad at end of tab
    var lugGeom = makeChamferSlabGeom(0.092, 0.016, 0.118, 0.018, false, 0);
    addMesh(parent, lugGeom, mat.copper, lugX, lugY, lugZ);
    // Welded solder eyelet ring on lug
    var eyeY = isFront ? lugY + 0.010 : lugY - 0.010;
    addCyl(parent, 0.022, 0.024, 0.008, 10, mat.agBright, lugX, eyeY, lugZ + signZ * 0.014);
    addCyl(parent, 0.011, 0.011, 0.012, 8, mat.siDark, lugX, eyeY, lugZ + signZ * 0.014);
  }

  // Deterministic pseudo-random helper for realistic alkaline-etched pyramid variation
  function hash01(ix, iz, salt) {
    var v = Math.sin(ix * 12.9898 + iz * 78.233 + (salt || 0) * 37.719) * 43758.5453;
    return v - Math.floor(v);
  }

  // 4. SHARED CELL GEOMETRIC CONSTANTS & NON-OVERLAPPING Y STACK
  var CELL_W = 3.16;
  var CELL_D = 2.76;
  var CELL_CH = 0.14;

  // 11 parallel fingers along X (spaced evenly along Z)
  var FINGER_ZS = [-1.20, -0.96, -0.72, -0.48, -0.24, 0.0, 0.24, 0.48, 0.72, 0.96, 1.20];
  // 3 perpendicular busbars along Z
  var BUSBAR_XS = [-0.96, 0.0, 0.96];

  // Pyramid texture grid (7 columns in X x 6 rows in Z)
  var PYR_NX = 7;
  var PYR_NZ = 6;
  var PYR_PITCH_X = 0.40;
  var PYR_PITCH_Z = 0.40;

  // Exact Y stack bounds (strictly non-overlapping in closed state)
  var Y_REAR_BUS_BOT = -0.560;
  var Y_REAR_BUS_TOP = -0.510;
  var Y_REAR_GRID_BOT = -0.504;
  var Y_REAR_GRID_TOP = -0.440;

  var Y_POLY_BOT = -0.432;
  var Y_POLY_TOP = -0.340;
  var Y_SIOX_BOT = -0.334;
  var Y_SIOX_TOP = -0.296;

  var Y_WAFER_BOT = -0.290;
  var Y_WAFER_BULK_TOP = 0.110;
  var Y_WAFER_PYR_TOP = 0.250;

  var Y_EMIT_BOT = 0.256;
  var Y_EMIT_WEB_TOP = 0.288;
  var Y_EMIT_PYR_TOP = 0.336;

  var Y_ARC_BOT = 0.342;
  var Y_ARC_ALOX_TOP = 0.358;
  var Y_ARC_SINX_TOP = 0.388;
  var Y_ARC_TOP = 0.404;

  var Y_FINGER_BOT = 0.410;
  var Y_FINGER_TOP = 0.466;

  var Y_BUS_BOT = 0.472;
  var Y_BUS_TRACK_TOP = 0.492;
  var Y_BUS_RIB_TOP = 0.548;

  // =========================================================================
  // 5. PART 1: WAFER (id = 'wafer') — Thickest N-Type Mono-Si + Front Pyramids
  // =========================================================================
  function buildWafer() {
    var g = new THREE.Group();
    var bulkH = Y_WAFER_BULK_TOP - Y_WAFER_BOT; // 0.400
    var bulkMidY = (Y_WAFER_BOT + Y_WAFER_BULK_TOP) * 0.5; // -0.090

    // Main N-type monocrystalline silicon bulk slab (chamfered pseudo-square)
    var bulkGeom = makeChamferSlabGeom(CELL_W, bulkH - 0.016, CELL_D, CELL_CH, true, 0.008);
    addMesh(g, bulkGeom, mat.siWafer, 0, bulkMidY, 0);

    // Top & bottom subtle stepped shoulder plates for crisp engineering silhouette
    var rimPlateGeom = makeChamferSlabGeom(CELL_W - 0.04, 0.010, CELL_D - 0.04, CELL_CH - 0.01, false, 0);
    addMesh(g, rimPlateGeom, mat.siDark, 0, Y_WAFER_BULK_TOP - 0.006, 0);

    // Rear lapped/polished planar silicon finish (TOPCon uses planarized rear surface)
    var rearLapGeom = makeChamferSlabGeom(CELL_W - 0.10, 0.008, CELL_D - 0.10, CELL_CH - 0.02, false, 0);
    addMesh(g, rearLapGeom, mat.siEmitter, 0, Y_WAFER_BOT + 0.004, 0);
    // Subtle rear laser-scribe calibration lines
    for (var rx = -1.2; rx <= 1.201; rx += 0.60) {
      addBox(g, 0.008, 0.004, CELL_D - 0.24, mat.siDark, rx, Y_WAFER_BOT + 0.002, 0);
    }
    for (var rz = -0.96; rz <= 0.961; rz += 0.48) {
      addBox(g, CELL_W - 0.24, 0.004, 0.008, mat.siDark, 0, Y_WAFER_BOT + 0.002, rz);
    }

    // Cutaway side-wall ingot-slicing striations (horizontal layers on all 4 walls)
    var bandYs = [-0.235, -0.165, -0.095, -0.025, 0.045];
    for (var bi = 0; bi < bandYs.length; bi++) {
      var bMat = (bi % 2 === 0) ? mat.siDark : mat.siEmitter;
      var by = bandYs[bi];
      // +Z and -Z cutaway walls
      addBox(g, CELL_W - CELL_CH * 2.1, 0.014, 0.008, bMat, 0, by, CELL_D * 0.5 + 0.003);
      addBox(g, CELL_W - CELL_CH * 2.1, 0.014, 0.008, bMat, 0, by, -CELL_D * 0.5 - 0.003);
      // +X and -X cutaway walls
      addBox(g, 0.008, 0.014, CELL_D - CELL_CH * 2.1, bMat, CELL_W * 0.5 + 0.003, by, 0);
      addBox(g, 0.008, 0.014, CELL_D - CELL_CH * 2.1, bMat, -CELL_W * 0.5 - 0.003, by, 0);
    }

    // Vertical cutaway cross-section datum ribs along +Z and +X walls
    var ribXs = [-1.20, -0.60, 0.0, 0.60, 1.20];
    for (var ri = 0; ri < ribXs.length; ri++) {
      addBox(g, 0.016, bulkH - 0.04, 0.012, mat.datumMetal, ribXs[ri], bulkMidY, CELL_D * 0.5 + 0.005);
      addBox(g, 0.016, bulkH - 0.04, 0.012, mat.datumMetal, ribXs[ri], bulkMidY, -CELL_D * 0.5 - 0.005);
    }
    var ribZs = [-0.96, -0.48, 0.0, 0.48, 0.96];
    for (var rj = 0; rj < ribZs.length; rj++) {
      addBox(g, 0.012, bulkH - 0.04, 0.016, mat.datumMetal, CELL_W * 0.5 + 0.005, bulkMidY, ribZs[rj]);
      addBox(g, 0.012, bulkH - 0.04, 0.016, mat.datumMetal, -CELL_W * 0.5 - 0.005, bulkMidY, ribZs[rj]);
    }

    // Chamfered corner precision datum collars & alignment dowel bosses
    var cornerSigns = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (var ci = 0; ci < cornerSigns.length; ci++) {
      var sx = cornerSigns[ci][0];
      var sz = cornerSigns[ci][1];
      var cx = sx * (CELL_W * 0.5 - CELL_CH * 0.52);
      var cz = sz * (CELL_D * 0.5 - CELL_CH * 0.52);
      var rotY = Math.atan2(sx, sz);
      addBox(g, 0.145, bulkH - 0.05, 0.014, mat.datumMetal, cx, bulkMidY, cz, 0, rotY, 0);
      addBox(g, 0.055, 0.022, 0.022, mat.agBright, cx, Y_WAFER_BULK_TOP - 0.05, cz, 0, rotY, 0);
      addBox(g, 0.055, 0.022, 0.022, mat.agBright, cx, Y_WAFER_BOT + 0.05, cz, 0, rotY, 0);
    }

    // Perimeter recessed etched border frame around the front textured pyramid field
    var fieldW = PYR_NX * PYR_PITCH_X; // 2.80
    var fieldD = PYR_NZ * PYR_PITCH_Z; // 2.40
    var frameH = 0.026;
    var frameY = Y_WAFER_BULK_TOP + frameH * 0.5;
    var sideW = (CELL_W - fieldW) * 0.5 - 0.02;
    var sideD = (CELL_D - fieldD) * 0.5 - 0.02;
    addBox(g, CELL_W - 0.24, frameH, sideD, mat.siDark, 0, frameY, (fieldD + sideD) * 0.5);
    addBox(g, CELL_W - 0.24, frameH, sideD, mat.siDark, 0, frameY, -(fieldD + sideD) * 0.5);
    addBox(g, sideW, frameH, fieldD, mat.siDark, (fieldW + sideW) * 0.5, frameY, 0);
    addBox(g, sideW, frameH, fieldD, mat.siDark, -(fieldW + sideW) * 0.5, frameY, 0);

    // Front textured <111> alkaline-etched pyramid array (7 x 6 primary 4-sided pyramids)
    var x0 = -(PYR_NX - 1) * PYR_PITCH_X * 0.5;
    var z0 = -(PYR_NZ - 1) * PYR_PITCH_Z * 0.5;
    var baseCollarGeom = new THREE.BoxGeometry(PYR_PITCH_X * 0.94, 0.014, PYR_PITCH_Z * 0.94);

    for (var ix = 0; ix < PYR_NX; ix++) {
      for (var iz = 0; iz < PYR_NZ; iz++) {
        var px = x0 + ix * PYR_PITCH_X;
        var pz = z0 + iz * PYR_PITCH_Z;
        var rv = hash01(ix, iz, 1);
        var pH = 0.112 + rv * 0.026; // max peak = 0.110 + 0.138 = 0.248 <= 0.250
        var pW = PYR_PITCH_X * (0.86 + hash01(ix, iz, 2) * 0.08);
        var pD = PYR_PITCH_Z * (0.86 + hash01(ix, iz, 3) * 0.08);

        // Micro-plinth collar at pyramid valley floor
        addMesh(g, baseCollarGeom, mat.siDark, px, Y_WAFER_BULK_TOP + 0.007, pz);
        // 4-sided <111> silicon pyramid
        var pGeom = makePyramidGeom(pW, pD, pH);
        var pMat = ((ix + iz) % 2 === 0) ? mat.siFacet : mat.siWafer;
        addMesh(g, pGeom, pMat, px, Y_WAFER_BULK_TOP + 0.002, pz);
      }
    }

    // Secondary interstitial micro-pyramids along the central valley junctions (adds genuine texture depth)
    var microPyrGeom = makePyramidGeom(0.115, 0.115, 0.056);
    for (var mx = 0; mx < PYR_NX - 1; mx++) {
      for (var mz = 0; mz < PYR_NZ - 1; mz++) {
        if ((mx + mz) % 2 !== 0) continue;
        var mpx = x0 + (mx + 0.5) * PYR_PITCH_X;
        var mpz = z0 + (mz + 0.5) * PYR_PITCH_Z;
        addMesh(g, microPyrGeom, mat.siFacet, mpx, Y_WAFER_BULK_TOP + 0.002, mpz);
      }
    }

    // Datum gauge brackets on wafer cutaway perimeter
    addDatumBracket(g, -0.96, bulkMidY, CELL_D * 0.5 + 0.012, 0.18, 0, mat.datumMetal);
    addDatumBracket(g, 0.96, bulkMidY, CELL_D * 0.5 + 0.012, 0.18, 0, mat.datumMetal);
    addDatumBracket(g, CELL_W * 0.5 + 0.012, bulkMidY, 0, 0.18, Math.PI * 0.5, mat.datumMetal);

    parts.push({ id: 'wafer', obj: g, ex: [0, 0, 0] });
  }

  // =========================================================================
  // 6. PART 2: EMITTER (id = 'emitter') — Front Thin P+ Boron Diffusion Layer
  // =========================================================================
  function buildEmitter() {
    var g = new THREE.Group();
    var webH = Y_EMIT_WEB_TOP - Y_EMIT_BOT; // 0.032
    var webMidY = (Y_EMIT_BOT + Y_EMIT_WEB_TOP) * 0.5; // 0.272

    // Thin chamfered boron-diffused base membrane (with subtle cutaway step at +X,+Z corner)
    var baseGeom = makeSteppedSlabGeom(CELL_W, webH, CELL_D, CELL_CH, 0.26, 0.22, true, 0.003);
    addMesh(g, baseGeom, mat.siEmitter, 0, webMidY, 0);

    // Lower P-N space-charge junction transition trim along the cutaway edges
    var juncTrimGeom = makeSteppedSlabGeom(CELL_W - 0.02, 0.008, CELL_D - 0.02, CELL_CH - 0.005, 0.26, 0.22, false, 0);
    addMesh(g, juncTrimGeom, mat.siDark, 0, Y_EMIT_BOT + 0.004, 0);

    // Conformal micro-pyramid ridges on top of emitter aligned with the wafer's 7 x 6 pyramids
    var x0 = -(PYR_NX - 1) * PYR_PITCH_X * 0.5;
    var z0 = -(PYR_NZ - 1) * PYR_PITCH_Z * 0.5;
    var emitPyrGeom = makePyramidGeom(PYR_PITCH_X * 0.72, PYR_PITCH_Z * 0.72, 0.044);
    for (var ix = 0; ix < PYR_NX; ix++) {
      for (var iz = 0; iz < PYR_NZ; iz++) {
        // Skip the stepped cutaway corner pyramid
        if (ix === PYR_NX - 1 && iz === PYR_NZ - 1) continue;
        var px = x0 + ix * PYR_PITCH_X;
        var pz = z0 + iz * PYR_PITCH_Z;
        addMesh(g, emitPyrGeom, mat.siEmitFacet, px, Y_EMIT_WEB_TOP, pz);
      }
    }

    // Selective Emitter (SE) heavy boron laser-doped tracks aligned directly under the 11 front fingers
    var seTrackH = 0.010;
    for (var fi = 0; fi < FINGER_ZS.length; fi++) {
      var fz = FINGER_ZS[fi];
      var trackLen = (fz > 1.05) ? (CELL_W - 0.42) : (CELL_W - 0.16);
      var trackX = (fz > 1.05) ? -0.13 : 0;
      addBox(g, trackLen, seTrackH, 0.036, mat.siDark, trackX, Y_EMIT_WEB_TOP + seTrackH * 0.5, fz);
      // Small diffusion-depth tick marks at both ends of each SE track
      addBox(g, 0.018, webH + 0.004, 0.042, mat.datumMetal, trackX - trackLen * 0.5, webMidY, fz);
      addBox(g, 0.018, webH + 0.004, 0.042, mat.datumMetal, trackX + trackLen * 0.5, webMidY, fz);
    }

    // Perimeter stepped inspection rail & corner index pins
    var rimZLen = CELL_W - 0.56;
    addBox(g, rimZLen, 0.010, 0.022, mat.datumMetal, -0.14, Y_EMIT_WEB_TOP + 0.005, CELL_D * 0.5 - 0.032);
    addBox(g, CELL_W - 0.34, 0.010, 0.022, mat.datumMetal, 0, Y_EMIT_WEB_TOP + 0.005, -CELL_D * 0.5 + 0.032);
    addBox(g, 0.022, 0.010, CELL_D - 0.34, mat.datumMetal, -CELL_W * 0.5 + 0.032, Y_EMIT_WEB_TOP + 0.005, 0);
    addBox(g, 0.022, 0.010, CELL_D - 0.52, mat.datumMetal, CELL_W * 0.5 - 0.032, Y_EMIT_WEB_TOP + 0.005, -0.10);

    addCornerIndexPin(g, -CELL_W * 0.5 + 0.16, webMidY, -CELL_D * 0.5 + 0.16, webH + 0.012, mat.datumMetal, mat.agBright);
    addCornerIndexPin(g, CELL_W * 0.5 - 0.16, webMidY, -CELL_D * 0.5 + 0.16, webH + 0.012, mat.datumMetal, mat.agBright);
    addCornerIndexPin(g, -CELL_W * 0.5 + 0.16, webMidY, CELL_D * 0.5 - 0.16, webH + 0.012, mat.datumMetal, mat.agBright);

    parts.push({ id: 'emitter', obj: g, ex: [0, 0.56, 0] });
  }

  // =========================================================================
  // 7. PART 3: TUNNEL OXIDE & DOPED POLY-SI (id = 'tunnel') — Two Sub-Layers
  // =========================================================================
  function buildTunnel() {
    // --- Sub-Layer 3A: Ultra-Thin SiOx Tunnel Oxide (ex: [0, -0.64, 0]) ---
    var gOx = new THREE.Group();
    var oxH = 0.022;
    var oxMidY = (Y_SIOX_BOT + Y_SIOX_TOP) * 0.5; // -0.315

    // Main ultra-thin beige SiOx dielectric membrane
    var oxGeom = makeChamferSlabGeom(CELL_W, oxH, CELL_D, CELL_CH, true, 0.002);
    addMesh(gOx, oxGeom, mat.oxideFilm, 0, oxMidY, 0);

    // Subtle stepped micro-bevel border framing the oxide sheet
    addBox(gOx, CELL_W - 0.34, 0.006, 0.032, mat.aloxFilm, 0, oxMidY + oxH * 0.5 + 0.003, CELL_D * 0.5 - 0.04);
    addBox(gOx, CELL_W - 0.34, 0.006, 0.032, mat.aloxFilm, 0, oxMidY + oxH * 0.5 + 0.003, -CELL_D * 0.5 + 0.04);
    addBox(gOx, 0.032, 0.006, CELL_D - 0.34, mat.aloxFilm, CELL_W * 0.5 - 0.04, oxMidY + oxH * 0.5 + 0.003, 0);
    addBox(gOx, 0.032, 0.006, CELL_D - 0.34, mat.aloxFilm, -CELL_W * 0.5 + 0.04, oxMidY + oxH * 0.5 + 0.003, 0);

    // Carrier-tunneling micro-channel hex pad array on top & bottom surfaces
    var x0 = -(PYR_NX - 1) * PYR_PITCH_X * 0.5;
    var z0 = -(PYR_NZ - 1) * PYR_PITCH_Z * 0.5;
    var padGeom = new THREE.CylinderGeometry(0.056, 0.062, 0.006, 6);
    var ringGeom = new THREE.CylinderGeometry(0.088, 0.088, 0.004, 6);
    for (var ix = 0; ix < PYR_NX; ix++) {
      for (var iz = 0; iz < PYR_NZ; iz++) {
        var px = x0 + ix * PYR_PITCH_X;
        var pz = z0 + iz * PYR_PITCH_Z;
        addMesh(gOx, ringGeom, mat.aloxFilm, px, oxMidY + oxH * 0.5 + 0.002, pz);
        addMesh(gOx, padGeom, mat.arcFilm, px, oxMidY + oxH * 0.5 + 0.004, pz);
        addMesh(gOx, padGeom, mat.arcFilm, px, oxMidY - oxH * 0.5 - 0.004, pz);
      }
    }

    // Ultra-thin edge calibration clips along cutaway perimeter
    addDatumBracket(gOx, -0.72, oxMidY, CELL_D * 0.5 + 0.008, oxH + 0.004, 0, mat.datumMetal);
    addDatumBracket(gOx, 0.72, oxMidY, CELL_D * 0.5 + 0.008, oxH + 0.004, 0, mat.datumMetal);
    addDatumBracket(gOx, CELL_W * 0.5 + 0.008, oxMidY, -0.48, oxH + 0.004, Math.PI * 0.5, mat.datumMetal);
    addDatumBracket(gOx, CELL_W * 0.5 + 0.008, oxMidY, 0.48, oxH + 0.004, Math.PI * 0.5, mat.datumMetal);

    parts.push({ id: 'tunnel', obj: gOx, ex: [0, -0.64, 0] });

    // --- Sub-Layer 3B: N+ Doped Poly-Si Layer (ex: [0, -1.12, 0]) ---
    var gPoly = new THREE.Group();
    var polyH = 0.072;
    var polyMidY = Y_POLY_TOP - polyH * 0.5 - 0.004; // -0.380

    // Main chamfered N+ doped polycrystalline silicon slab
    var polyGeom = makeChamferSlabGeom(CELL_W, polyH, CELL_D, CELL_CH, true, 0.004);
    addMesh(gPoly, polyGeom, mat.polySiA, 0, polyMidY, 0);

    // Top interface film shoulder contacting the SiOx tunnel oxide
    var topShimGeom = makeChamferSlabGeom(CELL_W - 0.08, 0.006, CELL_D - 0.08, CELL_CH - 0.01, false, 0);
    addMesh(gPoly, topShimGeom, mat.polySiB, 0, Y_POLY_TOP - 0.003, 0);

    // Cutaway side-wall vertical columnar polycrystalline grain ribs (visual contrast vs mono-Si)
    var grainCountX = 24;
    var gxSpan = CELL_W - CELL_CH * 2.2;
    var gxStep = gxSpan / grainCountX;
    for (var gi = 0; gi < grainCountX; gi++) {
      var gx = -gxSpan * 0.5 + (gi + 0.5) * gxStep;
      var gMat = (gi % 2 === 0) ? mat.polySiB : mat.siDark;
      var gDepth = (gi % 3 === 0) ? 0.012 : 0.007;
      addBox(gPoly, gxStep * 0.72, polyH - 0.012, gDepth, gMat, gx, polyMidY, CELL_D * 0.5 + gDepth * 0.5);
      addBox(gPoly, gxStep * 0.72, polyH - 0.012, gDepth, gMat, gx, polyMidY, -CELL_D * 0.5 - gDepth * 0.5);
    }
    var grainCountZ = 20;
    var gzSpan = CELL_D - CELL_CH * 2.2;
    var gzStep = gzSpan / grainCountZ;
    for (var gj = 0; gj < grainCountZ; gj++) {
      var gz = -gzSpan * 0.5 + (gj + 0.5) * gzStep;
      var gMatZ = (gj % 2 === 0) ? mat.polySiB : mat.siDark;
      var gDepthZ = (gj % 3 === 0) ? 0.012 : 0.007;
      addBox(gPoly, gDepthZ, polyH - 0.012, gzStep * 0.72, gMatZ, CELL_W * 0.5 + gDepthZ * 0.5, polyMidY, gz);
      addBox(gPoly, gDepthZ, polyH - 0.012, gzStep * 0.72, gMatZ, -CELL_W * 0.5 - gDepthZ * 0.5, polyMidY, gz);
    }

    // Rear-side SiNx dielectric capping strips (beige) between the 11 rear-finger contact channels
    var capH = 0.012;
    var capY = Y_POLY_BOT + capH * 0.5; // -0.426
    var prevZ = -CELL_D * 0.5 + 0.06;
    for (var fi = 0; fi <= FINGER_ZS.length; fi++) {
      var nextZ = (fi < FINGER_ZS.length) ? (FINGER_ZS[fi] - 0.034) : (CELL_D * 0.5 - 0.06);
      var stripD = nextZ - prevZ;
      if (stripD > 0.02) {
        var midZ = (prevZ + nextZ) * 0.5;
        addBox(gPoly, CELL_W - 0.22, capH, stripD, mat.oxideFilm, 0, capY, midZ);
      }
      if (fi < FINGER_ZS.length) {
        prevZ = FINGER_ZS[fi] + 0.034;
        // Exposed N+ poly-Si local contact track along the rear finger line
        addBox(gPoly, CELL_W - 0.24, 0.006, 0.044, mat.agBase, 0, Y_POLY_BOT + 0.011, FINGER_ZS[fi]);
      }
    }

    // Corner precision alignment bosses on poly-Si slab
    var cSigns = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (var ci = 0; ci < cSigns.length; ci++) {
      addCornerIndexPin(
        gPoly,
        cSigns[ci][0] * (CELL_W * 0.5 - 0.16),
        polyMidY,
        cSigns[ci][1] * (CELL_D * 0.5 - 0.16),
        polyH + 0.010,
        mat.datumMetal,
        mat.agBright
      );
    }

    parts.push({ id: 'tunnel', obj: gPoly, ex: [0, -1.12, 0] });
  }

  // =========================================================================
  // 8. PART 4: ANTI-REFLECTION & PASSIVATION FILM (id = 'arc')
  // =========================================================================
  function buildARC() {
    var g = new THREE.Group();
    var aloxH = Y_ARC_ALOX_TOP - Y_ARC_BOT; // 0.016
    var aloxMidY = (Y_ARC_BOT + Y_ARC_ALOX_TOP) * 0.5; // 0.350
    var sinxH = Y_ARC_SINX_TOP - Y_ARC_ALOX_TOP; // 0.030
    var sinxMidY = (Y_ARC_ALOX_TOP + Y_ARC_SINX_TOP) * 0.5; // 0.373

    // Lower ultra-thin AlOx passivation film (stepped cutaway at +X,+Z corner to expose dual stack)
    var aloxGeom = makeSteppedSlabGeom(CELL_W, aloxH, CELL_D, CELL_CH, 0.18, 0.15, false, 0);
    addMesh(g, aloxGeom, mat.aloxFilm, 0, aloxMidY, 0);

    // Upper SiNx anti-reflection film segmented by 11 narrow Laser Contact Opening (LCO) trenches
    var trenchHalfW = 0.022;
    var prevZ = -CELL_D * 0.5 + 0.04;
    for (var fi = 0; fi <= FINGER_ZS.length; fi++) {
      var nextZ = (fi < FINGER_ZS.length) ? (FINGER_ZS[fi] - trenchHalfW) : (CELL_D * 0.5 - 0.04);
      var stripD = nextZ - prevZ;
      if (stripD > 0.02) {
        var midZ = (prevZ + nextZ) * 0.5;
        // Trim last strip on +X side for the stepped cutaway corner
        var isCutStrip = (fi === FINGER_ZS.length);
        var stripW = isCutStrip ? (CELL_W - 0.52) : (CELL_W - 0.14);
        var stripX = isCutStrip ? -0.19 : 0;
        addBox(g, stripW, sinxH, stripD, mat.arcFilm, stripX, sinxMidY, midZ);

        // Optical anti-reflection micro-ridge texture on top of each SiNx strip
        if (stripD > 0.08) {
          var ridgeH = 0.014;
          var ridgeGeom = makeTrapBarXGeom(stripW - 0.06, stripD * 0.58, stripD * 0.18, ridgeH);
          addMesh(g, ridgeGeom, mat.oxideFilm, stripX, Y_ARC_SINX_TOP, midZ);
        }
      }
      if (fi < FINGER_ZS.length) {
        prevZ = FINGER_ZS[fi] + trenchHalfW;
        // Thin LCO laser-ablated trench lip borders (gives crisp engineering detail)
        var lipW = CELL_W - 0.18;
        addBox(g, lipW, 0.006, 0.008, mat.datumMetal, 0, Y_ARC_SINX_TOP + 0.002, FINGER_ZS[fi] - trenchHalfW - 0.004);
        addBox(g, lipW, 0.006, 0.008, mat.datumMetal, 0, Y_ARC_SINX_TOP + 0.002, FINGER_ZS[fi] + trenchHalfW + 0.004);
      }
    }

    // Perimeter thin-film containment trim & cutaway thickness datum clips
    addBox(g, 0.048, sinxH + aloxH, CELL_D - 0.30, mat.arcFilm, -CELL_W * 0.5 + 0.045, (Y_ARC_BOT + Y_ARC_SINX_TOP) * 0.5, 0);
    addBox(g, 0.048, sinxH + aloxH, CELL_D - 0.52, mat.arcFilm, CELL_W * 0.5 - 0.045, (Y_ARC_BOT + Y_ARC_SINX_TOP) * 0.5, -0.10);

    addDatumBracket(g, -0.96, sinxMidY, CELL_D * 0.5 + 0.006, sinxH + aloxH, 0, mat.datumMetal);
    addDatumBracket(g, 0.48, sinxMidY, CELL_D * 0.5 + 0.006, sinxH + aloxH, 0, mat.datumMetal);
    addDatumBracket(g, -CELL_W * 0.5 - 0.006, sinxMidY, 0, sinxH + aloxH, Math.PI * 0.5, mat.datumMetal);

    parts.push({ id: 'arc', obj: g, ex: [0, 1.08, 0] });
  }

  // =========================================================================
  // 9. PART 5: FINE FINGERS (id = 'finger') — Front Parallel Silver-Gray Grid
  // =========================================================================
  function buildFinger() {
    var g = new THREE.Group();
    var fingerLen = CELL_W - 0.14; // 3.02
    var footH = 0.012;
    var railH = 0.014;
    var crownH = 0.028;

    // Reusable geometries for the 11 parallel fingers
    var crownGeom = makeTrapBarXGeom(fingerLen, 0.036, 0.014, crownH);
    var railGeom = new THREE.BoxGeometry(fingerLen, railH, 0.042);
    var footGeom = new THREE.BoxGeometry(0.11, footH, 0.028);
    var padGeom = makeChamferSlabGeom(0.118, 0.022, 0.072, 0.016, false, 0);

    // Fire-through contact foot X positions (7 per finger)
    var footXs = [-1.26, -0.84, -0.42, 0.0, 0.42, 0.84, 1.26];

    for (var fi = 0; fi < FINGER_ZS.length; fi++) {
      var fz = FINGER_ZS[fi];

      // 1) Fire-through silver-crystallite contact feet (y in [0.410, 0.422])
      for (var kx = 0; kx < footXs.length; kx++) {
        addMesh(g, footGeom, mat.siEmitter, footXs[kx], Y_FINGER_BOT + footH * 0.5, fz);
      }

      // 2) Screen-printed silver paste base rail (y in [0.422, 0.436])
      addMesh(g, railGeom, mat.agBase, 0, Y_FINGER_BOT + footH + railH * 0.5, fz);

      // 3) High-aspect-ratio trapezoidal silver crown (y in [0.436, 0.464])
      addMesh(g, crownGeom, mat.agBright, 0, Y_FINGER_BOT + footH + railH, fz);

      // 4) Widened chamfered busbar-landing shoulders at the 3 busbar intersections
      for (var bi = 0; bi < BUSBAR_XS.length; bi++) {
        var bx = BUSBAR_XS[bi];
        addMesh(g, padGeom, mat.agBright, bx, Y_FINGER_BOT + footH + railH + 0.011, fz);
        // Micro solder-wetting groove ribs on each landing pad
        addBox(g, 0.084, 0.006, 0.012, mat.agBase, bx, Y_FINGER_TOP - 0.003, fz - 0.018);
        addBox(g, 0.084, 0.006, 0.012, mat.agBase, bx, Y_FINGER_TOP - 0.003, fz + 0.018);
      }
    }

    // Perimeter collector edge rails connecting the 11 fingers at x = ±1.51
    var edgeX = fingerLen * 0.5;
    var edgeLen = FINGER_ZS[FINGER_ZS.length - 1] - FINGER_ZS[0] + 0.06; // 2.46
    var edgeMidY = Y_FINGER_BOT + footH + railH + 0.008;
    for (var side = -1; side <= 1; side += 2) {
      var exPos = side * edgeX;
      addBox(g, 0.044, 0.022, edgeLen, mat.agBase, exPos, edgeMidY - 0.004, 0);
      addBox(g, 0.028, 0.016, edgeLen - 0.04, mat.agBright, exPos, edgeMidY + 0.012, 0);

      // End-node tie bosses where each finger meets the perimeter collector
      for (var ei = 0; ei < FINGER_ZS.length; ei++) {
        addCyl(g, 0.024, 0.028, 0.026, 8, mat.agBright, exPos, edgeMidY + 0.004, FINGER_ZS[ei]);
      }

      // Micro-probe electrical test pads at mid-edge
      addMesh(g, makeChamferSlabGeom(0.086, 0.018, 0.120, 0.016, false, 0), mat.agBright, exPos - side * 0.024, edgeMidY + 0.006, 0);
      addCyl(g, 0.016, 0.016, 0.024, 8, mat.siDark, exPos - side * 0.024, edgeMidY + 0.006, 0);
    }

    parts.push({ id: 'finger', obj: g, ex: [0, 1.56, 0] });
  }

  // =========================================================================
  // 10. PART 6: BUSBARS (id = 'busbar') — 3 Perpendicular Main Busbars
  //     + Grooved Copper LCR Ribbons + Solder Joints + ONLY Vermilion Accent
  // =========================================================================
  function buildBusbar() {
    var g = new THREE.Group();
    var trackLen = CELL_D - 0.04; // 2.72
    var trackH = Y_BUS_TRACK_TOP - Y_BUS_BOT; // 0.020
    var trackMidY = (Y_BUS_BOT + Y_BUS_TRACK_TOP) * 0.5; // 0.482
    var ribBaseH = 0.032;
    var ribRidgeH = 0.024;
    var ribLen = CELL_D + 0.08; // 2.84 (extends slightly to feed stringing tabs)

    var trackGeom = new THREE.BoxGeometry(0.118, trackH, trackLen);
    var ribbonGeom = makeGroovedRibbonZGeom(ribLen, 0.094, ribBaseH, ribRidgeH, 3);
    var collarGeom = makeChamferSlabGeom(0.136, 0.028, 0.088, 0.016, false, 0);
    var filletGeom = new THREE.BoxGeometry(0.144, 0.014, 0.068);
    var beadGeom = new THREE.CylinderGeometry(0.014, 0.014, 0.112, 8);
    beadGeom.rotateZ(Math.PI * 0.5);

    for (var bi = 0; bi < BUSBAR_XS.length; bi++) {
      var bx = BUSBAR_XS[bi];

      // 1) Screen-printed silver-gray base busbar track
      addMesh(g, trackGeom, mat.agBase, bx, trackMidY, 0);

      // 2) Copper-core grooved Light-Capturing Ribbon (LCR)
      addMesh(g, ribbonGeom, mat.copper, bx, Y_BUS_TRACK_TOP, 0);

      // 3) Side tinned-solder bevel rails along the copper ribbon
      addBox(g, 0.012, 0.018, trackLen - 0.08, mat.agBright, bx - 0.054, Y_BUS_TRACK_TOP + 0.010, 0);
      addBox(g, 0.012, 0.018, trackLen - 0.08, mat.agBright, bx + 0.054, Y_BUS_TRACK_TOP + 0.010, 0);

      // 4) Precision solder-joint assemblies at all 11 finger intersections
      for (var fi = 0; fi < FINGER_ZS.length; fi++) {
        var fz = FINGER_ZS[fi];

        // Lower solder fillet bridging busbar to finger landing pad
        addMesh(g, filletGeom, mat.agBright, bx, Y_BUS_BOT + 0.008, fz);

        // Key solder joints (every second intersection + center) get full clamping collars
        if (fi % 2 === 0 || fi === 5) {
          addMesh(g, collarGeom, mat.agBase, bx, Y_BUS_TRACK_TOP + 0.014, fz);
          // Copper solder-pad crown boss
          addBox(g, 0.072, 0.016, 0.052, mat.copperMatte, bx, Y_BUS_RIB_TOP + 0.006, fz);
          // Transverse solder fillet beads on ±Z edges of the joint
          addMesh(g, beadGeom, mat.agBright, bx, Y_BUS_TRACK_TOP + 0.022, fz - 0.040);
          addMesh(g, beadGeom, mat.agBright, bx, Y_BUS_TRACK_TOP + 0.022, fz + 0.040);
        }

        // THE ONE AND ONLY VERMILION ACCENT IN THE ENTIRE FILE:
        // Precision solder-joint inspection marker cap on center busbar at z = +0.48
        if (bi === 1 && fi === 7) {
          var vCapGeom = makeChamferSlabGeom(0.118, 0.026, 0.096, 0.018, true, 0.004);
          addMesh(g, vCapGeom, mat.vermilion, bx, Y_BUS_RIB_TOP + 0.024, fz);
        }
      }

      // 5) Curved copper cell-to-cell stringing tab leads at +Z and -Z ends
      var tabStartY = Y_BUS_TRACK_TOP + 0.020;
      // +Z end tab (steps gently downward for series connection to next cell's rear)
      var ptsPos = [
        new THREE.Vector3(bx, tabStartY, ribLen * 0.5 - 0.02),
        new THREE.Vector3(bx, tabStartY + 0.010, ribLen * 0.5 + 0.08),
        new THREE.Vector3(bx, tabStartY - 0.012, ribLen * 0.5 + 0.18),
        new THREE.Vector3(bx, tabStartY - 0.022, ribLen * 0.5 + 0.28)
      ];
      addStringingTab(g, ptsPos, 0.014, bx, tabStartY - 0.022, ribLen * 0.5 + 0.32, 1, true);

      // -Z end tab
      var ptsNeg = [
        new THREE.Vector3(bx, tabStartY, -ribLen * 0.5 + 0.02),
        new THREE.Vector3(bx, tabStartY + 0.010, -ribLen * 0.5 - 0.08),
        new THREE.Vector3(bx, tabStartY - 0.012, -ribLen * 0.5 - 0.18),
        new THREE.Vector3(bx, tabStartY - 0.022, -ribLen * 0.5 - 0.28)
      ];
      addStringingTab(g, ptsNeg, 0.014, bx, tabStartY - 0.022, -ribLen * 0.5 - 0.32, -1, true);
    }

    parts.push({ id: 'busbar', obj: g, ex: [0, 2.08, 0] });
  }

  // =========================================================================
  // 11. PART 7: REAR ELECTRODE (id = 'rear') — Bifacial Rear Grid + Rear Busbars
  // =========================================================================
  function buildRear() {
    // --- Group 7A: Rear Bifacial Silver-Gray Grid Fingers (ex: [0, -1.65, 0]) ---
    var gGrid = new THREE.Group();
    var rFingerLen = CELL_W - 0.16; // 3.00
    var bossH = 0.014;
    var barH = 0.042;
    var barBotY = Y_REAR_GRID_TOP - bossH - barH; // -0.496

    // Inverted trapezoidal rear fingers (wider than front fingers for lower series resistance)
    var rFingerGeom = makeInvTrapBarXGeom(rFingerLen, 0.056, 0.030, barH);
    var bossGeom = new THREE.BoxGeometry(0.12, bossH, 0.040);
    var bossXs = [-1.26, -0.84, -0.42, 0.0, 0.42, 0.84, 1.26];

    for (var fi = 0; fi < FINGER_ZS.length; fi++) {
      var fz = FINGER_ZS[fi];

      // Inverted trapezoidal rear finger bar
      addMesh(gGrid, rFingerGeom, mat.agBase, 0, barBotY, fz);

      // Subtle bright silver bottom ridge strip
      addBox(gGrid, rFingerLen - 0.04, 0.008, 0.024, mat.agBright, 0, barBotY - 0.003, fz);

      // Upward-facing local contact bosses meeting the rear N+ poly-Si channels
      for (var kx = 0; kx < bossXs.length; kx++) {
        addMesh(gGrid, bossGeom, mat.agBright, bossXs[kx], Y_REAR_GRID_TOP - bossH * 0.5, fz);
      }
    }

    // Rear perimeter collector rails & bifacial light-window corner brackets
    var edgeX = rFingerLen * 0.5;
    var edgeLen = FINGER_ZS[FINGER_ZS.length - 1] - FINGER_ZS[0] + 0.08;
    var edgeMidY = barBotY + barH * 0.5;
    for (var side = -1; side <= 1; side += 2) {
      var exPos = side * edgeX;
      addBox(gGrid, 0.056, barH, edgeLen, mat.agBase, exPos, edgeMidY, 0);
      addBox(gGrid, 0.036, 0.012, edgeLen - 0.04, mat.agBright, exPos, barBotY - 0.004, 0);
      for (var ei = 0; ei < FINGER_ZS.length; ei++) {
        addCyl(gGrid, 0.026, 0.022, barH + 0.008, 8, mat.agBright, exPos, edgeMidY, FINGER_ZS[ei]);
      }
    }

    // Transverse tie bars at ±Z edges of the rear bifacial grid
    addBox(gGrid, rFingerLen + 0.04, 0.026, 0.048, mat.datumMetal, 0, edgeMidY, FINGER_ZS[0] - 0.042);
    addBox(gGrid, rFingerLen + 0.04, 0.026, 0.048, mat.datumMetal, 0, edgeMidY, FINGER_ZS[FINGER_ZS.length - 1] + 0.042);

    parts.push({ id: 'rear', obj: gGrid, ex: [0, -1.65, 0] });

    // --- Group 7B: Rear Busbars & Segmented Copper Solder Pads (ex: [0, -1.98, 0]) ---
    var gBus = new THREE.Group();
    var rBusH = Y_REAR_BUS_TOP - Y_REAR_BUS_BOT; // 0.050
    var rBusMidY = (Y_REAR_BUS_BOT + Y_REAR_BUS_TOP) * 0.5; // -0.535
    var rBusLen = CELL_D + 0.04; // 2.80

    var rRailGeom = new THREE.BoxGeometry(0.112, 0.024, rBusLen);
    var rCuStripGeom = new THREE.BoxGeometry(0.086, 0.020, rBusLen + 0.04);
    var rPadGeom = makeChamferSlabGeom(0.168, 0.026, 0.142, 0.022, false, 0);
    var rCollarGeom = makeChamferSlabGeom(0.146, 0.014, 0.112, 0.016, false, 0);

    // 7 segmented rear solder pads along each rear busbar
    var padZs = [-1.08, -0.72, -0.36, 0.0, 0.36, 0.72, 1.08];

    for (var bi = 0; bi < BUSBAR_XS.length; bi++) {
      var bx = BUSBAR_XS[bi];

      // Silver-gray rear busbar backing rail
      addMesh(gBus, rRailGeom, mat.agBase, bx, Y_REAR_BUS_TOP - 0.012, 0);
      // Copper rear interconnect ribbon
      addMesh(gBus, rCuStripGeom, mat.copper, bx, Y_REAR_BUS_BOT + 0.014, 0);

      // Segmented copper-tinned rear solder pads & fillet collars
      for (var pi = 0; pi < padZs.length; pi++) {
        var pz = padZs[pi];
        addMesh(gBus, rPadGeom, mat.copperMatte, bx, rBusMidY, pz);
        addMesh(gBus, rCollarGeom, mat.agBright, bx, Y_REAR_BUS_BOT + 0.007, pz);
        // Micro solder-rivet dimples on each rear pad
        addCyl(gBus, 0.012, 0.012, 0.010, 8, mat.siDark, bx - 0.046, Y_REAR_BUS_BOT + 0.004, pz);
        addCyl(gBus, 0.012, 0.012, 0.010, 8, mat.siDark, bx + 0.046, Y_REAR_BUS_BOT + 0.004, pz);
      }

      // Curved rear copper stringing tabs at +Z and -Z ends
      var tabY = Y_REAR_BUS_BOT + 0.016;
      var ptsPos = [
        new THREE.Vector3(bx, tabY, rBusLen * 0.5 - 0.02),
        new THREE.Vector3(bx, tabY - 0.008, rBusLen * 0.5 + 0.08),
        new THREE.Vector3(bx, tabY + 0.014, rBusLen * 0.5 + 0.18),
        new THREE.Vector3(bx, tabY + 0.022, rBusLen * 0.5 + 0.28)
      ];
      addStringingTab(gBus, ptsPos, 0.014, bx, tabY + 0.022, rBusLen * 0.5 + 0.32, 1, false);

      var ptsNeg = [
        new THREE.Vector3(bx, tabY, -rBusLen * 0.5 + 0.02),
        new THREE.Vector3(bx, tabY - 0.008, -rBusLen * 0.5 - 0.08),
        new THREE.Vector3(bx, tabY + 0.014, -rBusLen * 0.5 - 0.18),
        new THREE.Vector3(bx, tabY + 0.022, -rBusLen * 0.5 - 0.28)
      ];
      addStringingTab(gBus, ptsNeg, 0.014, bx, tabY + 0.022, -rBusLen * 0.5 - 0.32, -1, false);
    }

    parts.push({ id: 'rear', obj: gBus, ex: [0, -1.98, 0] });
  }

  // 12. ASSEMBLE ALL 7 PARTS
  buildWafer();
  buildEmitter();
  buildTunnel();
  buildARC();
  buildFinger();
  buildBusbar();
  buildRear();

  return parts;
};
