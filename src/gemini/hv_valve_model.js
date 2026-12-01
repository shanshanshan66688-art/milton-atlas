window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.hv_valve = function (THREE) {
  var parts = [];

  // 1. MATERIALS PALETTE (Strict 5 metallic grays, copper, beige insulator, single vermilion)
  var mat = {
    darkGray: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.62, roughness: 0.48 }),
    fiberJacket: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.16, roughness: 0.56 }),
    steelDark: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.74, roughness: 0.38 }),
    arresterGray: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.18, roughness: 0.52 }),
    steelMid: new THREE.MeshStandardMaterial({ color: 0x6c7580, metalness: 0.78, roughness: 0.34 }),
    pipeGray: new THREE.MeshStandardMaterial({ color: 0x6c7580, metalness: 0.32, roughness: 0.44 }),
    aluMid: new THREE.MeshStandardMaterial({ color: 0x7e8791, metalness: 0.82, roughness: 0.28 }),
    shieldAlu: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.86, roughness: 0.22 }),
    boltSteel: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.88, roughness: 0.20 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.88, roughness: 0.24 }),
    insulBeam: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.08, roughness: 0.56 }),
    insulShed: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.06, roughness: 0.42 }),
    vermilion: new THREE.MeshStandardMaterial({ color: 0xc8102e, metalness: 0.26, roughness: 0.40 })
  };

  // 2. CUSTOM ROUTE CURVE (ES6 class extends THREE.Curve)
  class ValveRouteCurve extends THREE.Curve {
    constructor(points, tension) {
      super();
      this.spline = new THREE.CatmullRomCurve3(points, false, 'catmullrom', tension !== undefined ? tension : 0.35);
    }
    getPoint(t, optionalTarget) {
      var target = optionalTarget || new THREE.Vector3();
      return this.spline.getPoint(t, target);
    }
  }

  // 3. LAYOUT CONSTANTS
  var FLOOR_Y = -1.76;
  var LAYERS = 4;
  var LAYER_Y0 = -1.08;
  var LAYER_PITCH = 0.62;
  var LAYER_EX_Y = [-0.42, -0.14, 0.14, 0.42];
  var FRAME_XY = 0.66;
  var SHIELD_XY = 0.88;
  var SHIELD_R = 0.22;
  var SM_XS = [-0.39, -0.13, 0.13, 0.39];
  var SM_EX_X = [-0.24, -0.08, 0.08, 0.24];
  var CORNERS = [
    { sx: 1, sz: 1, ry: 0 },
    { sx: 1, sz: -1, ry: Math.PI * 0.5 },
    { sx: -1, sz: -1, ry: Math.PI },
    { sx: -1, sz: 1, ry: -Math.PI * 0.5 }
  ];
  var VBC_X = -1.55;
  var ARR_X = 1.48;
  var ARR_Z = 0.06;

  // 4. GEOMETRY & HARDWARE HELPERS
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
      bevelThickness: bevel ? (bevelSize || 0.002) : 0,
      bevelSize: bevel ? (bevelSize || 0.002) : 0,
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
    return addMesh(parent, makeExtrude(s, d, false, 0, 2), material, x, y, z, rx, ry, rz);
  }

  function addGussetTri(parent, w, h, thick, material, x, y, z, rx, ry, rz) {
    var s = makePolyShape([
      [0, 0], [w, 0], [w, h * 0.16], [w * 0.16, h], [0, h]
    ]);
    return addMesh(parent, makeExtrude(s, thick, false, 0, 2), material, x, y, z, rx, ry, rz);
  }

  function addCapBolt(parent, r, material, x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    var mB = material || mat.boltSteel;
    var wH = r * 0.38;
    var hH = r * 1.15;
    addCyl(g, r * 2.1, r * 2.1, wH, 8, mat.aluMid, 0, wH * 0.5, 0);
    addCyl(g, r * 1.75, r * 1.75, hH, 6, mB, 0, wH + hH * 0.5, 0);
    parent.add(g);
    return g;
  }

  function addFlangeBolts(parent, radius, count, boltR, y, zOff, axis, material, cx, cy, cz) {
    var g = new THREE.Group();
    g.position.set(cx || 0, cy || 0, cz || 0);
    for (var i = 0; i < count; i++) {
      var a = (Math.PI * 2 * i) / count + Math.PI / count;
      var px = Math.cos(a) * radius;
      var pz = Math.sin(a) * radius;
      if (axis === 'z') {
        addCapBolt(g, boltR, material, px, pz, zOff, Math.PI * 0.5, 0, 0);
      } else {
        addCapBolt(g, boltR, material, px, y, pz);
      }
    }
    parent.add(g);
    return g;
  }

  function makeShedLathe(rCore, rOut, hTop, hBot, segs) {
    var pts = [
      new THREE.Vector2(rCore, -hBot),
      new THREE.Vector2(rOut, -hBot * 1.35),
      new THREE.Vector2(rOut, hTop * 0.35),
      new THREE.Vector2(rCore, hTop)
    ];
    return new THREE.LatheGeometry(pts, segs || 12);
  }

  function makeStadiumShape(halfThick, halfH) {
    var yFlat = Math.max(0.002, halfH - halfThick);
    var s = new THREE.Shape();
    s.absarc(0, yFlat, halfThick, 0, Math.PI, false);
    s.absarc(0, -yFlat, halfThick, Math.PI, Math.PI * 2, false);
    s.closePath();
    return s;
  }

  function makeShieldCornerLathe(rCenter, halfThick, halfH, arcSegs) {
    var rIn = rCenter - halfThick;
    var rOut = rCenter + halfThick;
    var yFlat = Math.max(0.002, halfH - halfThick);
    var pts = [];
    pts.push(new THREE.Vector2(rOut, -yFlat));
    pts.push(new THREE.Vector2(rOut, yFlat));
    for (var i = 1; i <= 3; i++) {
      var a = (Math.PI * i) / 4;
      pts.push(new THREE.Vector2(rCenter + halfThick * Math.cos(a), yFlat + halfThick * Math.sin(a)));
    }
    pts.push(new THREE.Vector2(rIn, yFlat));
    pts.push(new THREE.Vector2(rIn, -yFlat));
    for (var j = 1; j <= 3; j++) {
      var b = Math.PI + (Math.PI * j) / 4;
      pts.push(new THREE.Vector2(rCenter + halfThick * Math.cos(b), -yFlat + halfThick * Math.sin(b)));
    }
    pts.push(new THREE.Vector2(rOut, -yFlat));
    return new THREE.LatheGeometry(pts, arcSegs || 8, 0, Math.PI * 0.5);
  }

  function makeTorusQuarter(R, r, radSegs, tubSegs) {
    var g = new THREE.TorusGeometry(R, r, radSegs, tubSegs, Math.PI * 0.5);
    g.rotateX(Math.PI * 0.5);
    return g;
  }

  function addTubeAlong(parent, pts, radius, tubSegs, radSegs, material, tension) {
    var curve = new ValveRouteCurve(pts, tension);
    var g = new THREE.TubeGeometry(curve, tubSegs, radius, radSegs, false);
    addMesh(parent, g, material, 0, 0, 0);
    return curve;
  }

  // Reusable shared geometries for repeating elements
  var shieldProfile = makeStadiumShape(0.036, 0.058);
  var shieldStraightGeom = makeExtrude(shieldProfile, 1.316, false, 0, 5);
  var shieldCapGeom = makeExtrude(shieldProfile, 0.006, false, 0, 5);
  var shieldCornerGeom = makeShieldCornerLathe(SHIELD_R, 0.036, 0.058, 8);
  var topRingQuarterGeom = makeTorusQuarter(SHIELD_R, 0.050, 8, 8);
  var botRingQuarterGeom = makeTorusQuarter(SHIELD_R, 0.038, 8, 8);
  var postShedLargeGeom = makeShedLathe(0.043, 0.112, 0.011, 0.006, 12);
  var postShedSmallGeom = makeShedLathe(0.043, 0.088, 0.009, 0.005, 12);
  var arrShedLargeGeom = makeShedLathe(0.066, 0.132, 0.013, 0.007, 12);
  var arrShedSmallGeom = makeShedLathe(0.066, 0.106, 0.011, 0.006, 12);

  // 5. PART 1: INSULATING TOWER FRAMEWORK (id = 'tower')
  function buildTowerLayer(li) {
    var g = new THREE.Group();
    var yBot = LAYER_Y0 + li * LAYER_PITCH;
    var yBeam = yBot + 0.030;
    var yColMid = yBot + 0.315;
    var yTopBeam = yBot + 0.579;
    var yFlange = yBot + 0.608;
    var spanLen = FRAME_XY * 2 - 0.112;

    // 4 lower beige FRP perimeter beams with recessed outer stiffening channel
    for (var s = -1; s <= 1; s += 2) {
      // Front & rear beams along X
      addChamferBox(g, 0.056, 0.056, spanLen, 0.008, mat.insulBeam, 0, yBeam, s * FRAME_XY, 0, Math.PI * 0.5, 0);
      addBox(g, spanLen - 0.06, 0.016, 0.004, mat.darkGray, 0, yBeam, s * (FRAME_XY + 0.027));
      // Left & right beams along Z
      addChamferBox(g, 0.056, 0.056, spanLen, 0.008, mat.insulBeam, s * FRAME_XY, yBeam, 0);
      addBox(g, 0.004, 0.016, spanLen - 0.06, mat.darkGray, s * (FRAME_XY + 0.027), yBeam, 0);

      // Mid-span metallic reinforcing clamp sleeves on all 4 beams
      var clampOffs = [-0.30, 0.30];
      for (var ci = 0; ci < clampOffs.length; ci++) {
        var co = clampOffs[ci];
        addBox(g, 0.064, 0.064, 0.064, mat.steelMid, co, yBeam, s * FRAME_XY);
        addBox(g, 0.064, 0.064, 0.064, mat.steelMid, s * FRAME_XY, yBeam, co);
      }
    }

    // 2 internal transverse beige FRP support rails for submodules
    var railZs = [-0.34, 0.26];
    for (var ri = 0; ri < railZs.length; ri++) {
      var rz = railZs[ri];
      addChamferBox(g, 0.044, 0.046, 1.24, 0.006, mat.insulBeam, 0, yBot + 0.031, rz, 0, Math.PI * 0.5, 0);
      // Gray U-channel end hanger brackets bolted to left/right side beams
      for (var sx = -1; sx <= 1; sx += 2) {
        addBox(g, 0.036, 0.054, 0.058, mat.aluMid, sx * 0.612, yBot + 0.031, rz);
      }
      // Dark isolation bearing pads beneath each of the 4 submodules
      for (var mi = 0; mi < SM_XS.length; mi++) {
        addBox(g, 0.18, 0.008, 0.048, mat.darkGray, SM_XS[mi], yBot + 0.058, rz);
      }
    }

    // 4 corner cast-metal junction blocks, vertical FRP columns, ferrules & top splice flanges
    for (var k = 0; k < CORNERS.length; k++) {
      var c = CORNERS[k];
      var cx = c.sx * FRAME_XY;
      var cz = c.sz * FRAME_XY;

      // Lower corner casting block
      addChamferBox(g, 0.114, 0.072, 0.114, 0.012, mat.aluMid, cx, yBot + 0.036, cz);
      addBox(g, 0.120, 0.012, 0.120, mat.steelDark, cx, yBot + 0.006, cz);
      // Outer bolts on corner casting
      addCapBolt(g, 0.007, mat.boltSteel, cx + c.sx * 0.057, yBot + 0.036, cz, 0, 0, -c.sx * Math.PI * 0.5);
      addCapBolt(g, 0.007, mat.boltSteel, cx, yBot + 0.036, cz + c.sz * 0.057, c.sz * Math.PI * 0.5, 0, 0);

      // Triangular gusset ribs stiffening lower beam-to-column joints (pointing inward along beams)
      addGussetTri(g, 0.072, 0.072, 0.012, mat.steelMid, cx - c.sx * 0.054, yBot + 0.068, cz, 0, c.sx > 0 ? Math.PI : 0, 0);
      addGussetTri(g, 0.072, 0.072, 0.012, mat.steelMid, cx, yBot + 0.068, cz - c.sz * 0.054, 0, c.sz > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0);

      // Vertical beige FRP insulating corner column
      addCyl(g, 0.038, 0.038, 0.488, 10, mat.insulBeam, cx, yColMid, cz);
      // Lower & upper machined socket ferrules
      addCyl(g, 0.045, 0.048, 0.042, 10, mat.steelMid, cx, yBot + 0.092, cz);
      addCyl(g, 0.048, 0.045, 0.042, 10, mat.steelMid, cx, yBot + 0.538, cz);
      // 2 intermediate composite clamping collars on column
      addCyl(g, 0.044, 0.044, 0.022, 10, mat.aluMid, cx, yBot + 0.24, cz);
      addCyl(g, 0.044, 0.044, 0.022, 10, mat.aluMid, cx, yBot + 0.39, cz);

      // Upper corner node collar + machined inter-layer splice flange with 2 bolts
      addChamferBox(g, 0.104, 0.044, 0.104, 0.010, mat.steelMid, cx, yTopBeam, cz);
      addChamferBox(g, 0.118, 0.016, 0.118, 0.012, mat.aluMid, cx, yFlange, cz);
      addCapBolt(g, 0.007, mat.boltSteel, cx + c.sx * 0.036, yFlange + 0.008, cz + c.sz * 0.036);
      addCapBolt(g, 0.007, mat.boltSteel, cx - c.sx * 0.036, yFlange + 0.008, cz + c.sz * 0.036);
    }

    // 4 upper slimmer beige FRP tie-beams closing the rigid tier cage
    for (var s2 = -1; s2 <= 1; s2 += 2) {
      addChamferBox(g, 0.038, 0.038, spanLen, 0.006, mat.insulBeam, 0, yTopBeam, s2 * FRAME_XY, 0, Math.PI * 0.5, 0);
      addChamferBox(g, 0.038, 0.038, spanLen, 0.006, mat.insulBeam, s2 * FRAME_XY, yTopBeam, 0);
    }

    // Rear & side diagonal knee-braces (keeping front open for submodule extraction)
    for (var sx2 = -1; sx2 <= 1; sx2 += 2) {
      addBox(g, 0.022, 0.16, 0.018, mat.insulBeam, sx2 * 0.59, yBot + 0.51, -FRAME_XY, 0, 0, -sx2 * 0.78);
      addBox(g, 0.018, 0.16, 0.022, mat.insulBeam, sx2 * FRAME_XY, yBot + 0.51, -0.59, 0.78, 0, 0);
    }

    // Top layer (L3): HV overhead cross-bridge & copper output terminal aligned with arrester
    if (li === LAYERS - 1) {
      addChamferBox(g, 0.064, 0.044, 1.24, 0.008, mat.aluMid, 0, yTopBeam + 0.006, ARR_Z, 0, Math.PI * 0.5, 0);
      addBox(g, 0.34, 0.020, 0.056, mat.copper, 0.62, yBot + 0.52, ARR_Z);
      addCyl(g, 0.022, 0.026, 0.044, 10, mat.insulBeam, 0.54, yBot + 0.55, ARR_Z);
      addChamferBox(g, 0.072, 0.060, 0.016, 0.008, mat.copper, 0.80, yBot + 0.52, ARR_Z);
      addCapBolt(g, 0.007, mat.boltSteel, 0.80, yBot + 0.52, ARR_Z + 0.008, Math.PI * 0.5, 0, 0);
    }

    parts.push({ id: 'tower', obj: g, ex: [0, LAYER_EX_Y[li], 0] });
  }

  // 6. PART 2: SUBMODULES & SERIES COPPER BUSBARS (id = 'sm')
  function buildSingleSubmodule(li, si) {
    var g = new THREE.Group();
    var yBot = LAYER_Y0 + li * LAYER_PITCH;
    var cx = SM_XS[si];
    var cy = yBot + 0.252;
    var cz = -0.03;

    // Main chamfered aluminum drawer chassis
    addChamferBox(g, 0.196, 0.360, 0.78, 0.010, mat.steelMid, cx, cy, cz - 0.01);
    // Top & bottom slide guide rails
    addBox(g, 0.204, 0.016, 0.82, mat.aluMid, cx, cy - 0.180, cz);
    addBox(g, 0.204, 0.016, 0.82, mat.aluMid, cx, cy + 0.178, cz);

    // Side ventilation recesses & longitudinal stiffening ribs
    for (var sx = -1; sx <= 1; sx += 2) {
      addBox(g, 0.006, 0.22, 0.30, mat.darkGray, cx + sx * 0.097, cy, -0.22);
      addBox(g, 0.008, 0.014, 0.74, mat.aluMid, cx + sx * 0.099, cy + 0.125, cz);
      addBox(g, 0.008, 0.014, 0.74, mat.aluMid, cx + sx * 0.099, cy - 0.125, cz);
    }

    // Rear DC-link film capacitor bank module domes & top copper bus straps
    addBox(g, 0.184, 0.022, 0.34, mat.steelDark, cx, cy + 0.188, -0.25);
    for (var kz = -0.34; kz <= -0.15; kz += 0.17) {
      addCyl(g, 0.044, 0.046, 0.028, 10, mat.aluMid, cx - 0.044, cy + 0.206, kz);
      addCyl(g, 0.044, 0.046, 0.028, 10, mat.aluMid, cx + 0.044, cy + 0.206, kz);
    }
    addBox(g, 0.026, 0.008, 0.34, mat.copper, cx - 0.044, cy + 0.222, -0.14);
    addBox(g, 0.026, 0.008, 0.34, mat.copper, cx + 0.044, cy + 0.222, -0.14);

    // Front IGBT power stack aluminum heatsink fin array & press-pack clamp bar
    addBox(g, 0.182, 0.014, 0.34, mat.aluMid, cx, cy + 0.188, 0.16);
    for (var fi = -2; fi <= 2; fi++) {
      addBox(g, 0.010, 0.032, 0.32, mat.aluMid, cx + fi * 0.036, cy + 0.208, 0.16);
    }
    addBox(g, 0.172, 0.016, 0.044, mat.steelDark, cx, cy + 0.226, 0.16);
    addCapBolt(g, 0.006, mat.boltSteel, cx - 0.064, cy + 0.234, 0.16);
    addCapBolt(g, 0.006, mat.boltSteel, cx + 0.064, cy + 0.234, 0.16);

    // Rear louvered exhaust grille & rear insulating bump stop
    addBox(g, 0.156, 0.260, 0.014, mat.darkGray, cx, cy, -0.436);
    addBox(g, 0.176, 0.024, 0.018, mat.insulBeam, cx, cy - 0.140, -0.440);
    addBox(g, 0.176, 0.024, 0.018, mat.insulBeam, cx, cy + 0.140, -0.440);

    // Front chamfered service faceplate
    var zFace = 0.388;
    addChamferBox(g, 0.206, 0.372, 0.022, 0.010, mat.aluMid, cx, cy, zFace);
    // 4 corner faceplate captive hex screws
    var scOff = [[-0.086, 0.166], [0.086, 0.166], [-0.086, -0.166], [0.086, -0.166]];
    for (var sc = 0; sc < scOff.length; sc++) {
      addCyl(g, 0.007, 0.007, 0.008, 6, mat.boltSteel, cx + scOff[sc][0], cy + scOff[sc][1], zFace + 0.013, Math.PI * 0.5, 0, 0);
    }

    // Upper front EMI control board enclosure + optical transceiver ports
    addBox(g, 0.144, 0.082, 0.024, mat.steelDark, cx, cy + 0.116, zFace + 0.016);
    addBox(g, 0.152, 0.012, 0.018, mat.insulBeam, cx, cy + 0.068, zFace + 0.014);
    addCyl(g, 0.011, 0.011, 0.018, 8, mat.darkGray, cx - 0.036, cy + 0.118, zFace + 0.030, Math.PI * 0.5, 0, 0);
    addCyl(g, 0.011, 0.011, 0.018, 8, mat.darkGray, cx + 0.036, cy + 0.118, zFace + 0.030, Math.PI * 0.5, 0, 0);
    addCyl(g, 0.006, 0.006, 0.024, 8, mat.boltSteel, cx - 0.036, cy + 0.118, zFace + 0.033, Math.PI * 0.5, 0, 0);
    addCyl(g, 0.006, 0.006, 0.024, 8, mat.boltSteel, cx + 0.036, cy + 0.118, zFace + 0.033, Math.PI * 0.5, 0, 0);

    // 2 heavy copper power terminals on beige insulating bushings (y = yBot + 0.278)
    var yTerm = yBot + 0.278;
    for (var tx = -1; tx <= 1; tx += 2) {
      var ptx = cx + tx * 0.052;
      addCyl(g, 0.020, 0.022, 0.024, 8, mat.insulBeam, ptx, yTerm, zFace + 0.016, Math.PI * 0.5, 0, 0);
      addBox(g, 0.034, 0.044, 0.028, mat.copper, ptx, yTerm, zFace + 0.036);
      addCapBolt(g, 0.006, mat.boltSteel, ptx, yTerm, zFace + 0.050, Math.PI * 0.5, 0, 0);
    }

    // 2 staggered copper cooling-water quick-disconnect couplings (matching manifold heights)
    var yInlet = yBot + 0.128;
    var yOutlet = yBot + 0.184;
    var ports = [
      { x: cx - 0.042, y: yInlet },
      { x: cx + 0.042, y: yOutlet }
    ];
    for (var pi = 0; pi < ports.length; pi++) {
      var pr = ports[pi];
      addCyl(g, 0.017, 0.017, 0.014, 6, mat.copper, pr.x, pr.y, zFace + 0.016, Math.PI * 0.5, 0, 0);
      addCyl(g, 0.011, 0.011, 0.028, 8, mat.copper, pr.x, pr.y, zFace + 0.033, Math.PI * 0.5, 0, 0);
    }

    // Front stainless extraction U-handle along bottom edge
    var yHdl = yBot + 0.088;
    addBox(g, 0.010, 0.010, 0.028, mat.boltSteel, cx - 0.056, yHdl, zFace + 0.018);
    addBox(g, 0.010, 0.010, 0.028, mat.boltSteel, cx + 0.056, yHdl, zFace + 0.018);
    addBox(g, 0.122, 0.012, 0.010, mat.boltSteel, cx, yHdl, zFace + 0.030);

    parts.push({ id: 'sm', obj: g, ex: [SM_EX_X[si], LAYER_EX_Y[li], 1.22] });
  }

  function buildLayerBusbars(li) {
    var g = new THREE.Group();
    var yBot = LAYER_Y0 + li * LAYER_PITCH;
    var yTerm = yBot + 0.278;
    var zBar = 0.448;

    // 3 horizontal copper series bridge busbars joining adjacent submodules
    for (var i = 0; i < SM_XS.length - 1; i++) {
      var xL = SM_XS[i] + 0.052;
      var xR = SM_XS[i + 1] - 0.052;
      var xMid = (xL + xR) * 0.5;
      var barW = (xR - xL) + 0.032;
      addBox(g, barW, 0.036, 0.010, mat.copper, xMid, yTerm, zBar);
      addBox(g, barW - 0.052, 0.044, 0.016, mat.insulBeam, xMid, yTerm, zBar);
      addCapBolt(g, 0.006, mat.boltSteel, xL, yTerm, zBar + 0.005, Math.PI * 0.5, 0, 0);
      addCapBolt(g, 0.006, mat.boltSteel, xR, yTerm, zBar + 0.005, Math.PI * 0.5, 0, 0);
    }

    // Outer serpentine copper tier-jumper busbar stubs on left & right ends
    var xLeftEnd = SM_XS[0] - 0.052;
    var xRightEnd = SM_XS[SM_XS.length - 1] + 0.052;
    var upSide = (li % 2 === 0) ? 1 : -1;
    var xUp = upSide > 0 ? xRightEnd : xLeftEnd;
    var xDn = upSide > 0 ? xLeftEnd : xRightEnd;

    // Upper-going copper busbar riser stub
    addBox(g, 0.032, 0.16, 0.010, mat.copper, xUp, yTerm + 0.068, zBar);
    addBox(g, 0.042, 0.038, 0.018, mat.aluMid, xUp, yTerm + 0.145, zBar);
    addCapBolt(g, 0.006, mat.boltSteel, xUp, yTerm, zBar + 0.005, Math.PI * 0.5, 0, 0);
    // Incoming end copper busbar lug
    addBox(g, 0.032, 0.09, 0.010, mat.copper, xDn, yTerm - 0.025, zBar);
    addBox(g, 0.042, 0.034, 0.018, mat.insulBeam, xDn, yTerm - 0.068, zBar);
    addCapBolt(g, 0.006, mat.boltSteel, xDn, yTerm, zBar + 0.005, Math.PI * 0.5, 0, 0);

    parts.push({ id: 'sm', obj: g, ex: [0, LAYER_EX_Y[li], 1.36] });
  }

  // 7. PART 3: VALVE COOLING WATER PIPES & MANIFOLDS (id = 'pipe')
  function buildMainWaterRiser(side) {
    var g = new THREE.Group();
    var px = side * 0.565;
    var pz = 0.555;
    var lowX = side * 0.38;
    var lowZ = 0.52;

    // Upper vertical insulated cooling main pipe (y = -1.04 to +1.36)
    addCyl(g, 0.024, 0.024, 2.40, 12, mat.pipeGray, px, 0.16, pz);

    // 3 mid-layer modular bolted union joints with copper collars
    for (var j = 0; j < LAYERS - 1; j++) {
      var jy = LAYER_Y0 + j * LAYER_PITCH + 0.42;
      addCyl(g, 0.038, 0.038, 0.012, 12, mat.aluMid, px, jy + 0.010, pz);
      addCyl(g, 0.038, 0.038, 0.012, 12, mat.aluMid, px, jy - 0.010, pz);
      addCyl(g, 0.031, 0.031, 0.018, 6, mat.copper, px, jy, pz);
      addFlangeBolts(g, 0.030, 4, 0.004, 0.016, 0, 'y', mat.boltSteel, px, jy, pz);
    }

    // 4 layer manifold tee junctions (supply on left at inlet Y, return on right at outlet Y)
    for (var li = 0; li < LAYERS; li++) {
      var yBot = LAYER_Y0 + li * LAYER_PITCH;
      var ty = side < 0 ? (yBot + 0.128) : (yBot + 0.184);
      addCyl(g, 0.033, 0.033, 0.060, 10, mat.aluMid, px, ty, pz);
      addCyl(g, 0.020, 0.020, 0.034, 8, mat.copper, px - side * 0.026, ty, pz, 0, 0, Math.PI * 0.5);
    }

    // Top automatic air-bleed vent valve & copper cap
    addCyl(g, 0.034, 0.034, 0.016, 12, mat.aluMid, px, 1.368, pz);
    addCyl(g, 0.018, 0.022, 0.044, 8, mat.copper, px, 1.396, pz);
    addCyl(g, 0.010, 0.010, 0.022, 6, mat.boltSteel, px, 1.428, pz);

    // Smooth S-bend riser jogging inward below Layer 0 to clear corner post insulators
    addTubeAlong(g, [
      new THREE.Vector3(px, -1.04, pz),
      new THREE.Vector3(side * 0.49, -1.10, 0.542),
      new THREE.Vector3(side * 0.41, -1.18, 0.526),
      new THREE.Vector3(lowX, -1.27, lowZ),
      new THREE.Vector3(lowX, -1.72, lowZ)
    ], 0.024, 18, 10, mat.pipeGray, 0.30);

    // Floor isolation valve, handwheel & pressure gauge boss at y = -1.52
    var vy = -1.52;
    addCyl(g, 0.044, 0.044, 0.016, 12, mat.aluMid, lowX, vy + 0.046, lowZ);
    addCyl(g, 0.044, 0.044, 0.016, 12, mat.aluMid, lowX, vy - 0.046, lowZ);
    addCyl(g, 0.034, 0.034, 0.076, 10, mat.steelMid, lowX, vy, lowZ);
    // Copper valve stem & aluminum wheel facing +Z
    addCyl(g, 0.010, 0.010, 0.068, 8, mat.copper, lowX, vy, lowZ + 0.048, Math.PI * 0.5, 0, 0);
    addMesh(g, new THREE.TorusGeometry(0.044, 0.007, 8, 12), mat.aluMid, lowX, vy, lowZ + 0.082);
    addBox(g, 0.084, 0.008, 0.008, mat.aluMid, lowX, vy, lowZ + 0.082);
    addBox(g, 0.008, 0.084, 0.008, mat.aluMid, lowX, vy, lowZ + 0.082);
    // Side pressure gauge boss
    addCyl(g, 0.008, 0.008, 0.032, 6, mat.copper, lowX + side * 0.038, vy + 0.026, lowZ, 0, 0, Math.PI * 0.5);
    addCyl(g, 0.022, 0.022, 0.014, 10, mat.aluMid, lowX + side * 0.058, vy + 0.026, lowZ, Math.PI * 0.5, 0, 0);

    // Heavy floor anchor base flange + 4 anchor bolts
    addChamferBox(g, 0.14, 0.022, 0.14, 0.014, mat.steelDark, lowX, FLOOR_Y + 0.011, lowZ);
    addCyl(g, 0.044, 0.052, 0.036, 10, mat.steelMid, lowX, FLOOR_Y + 0.036, lowZ);
    addFlangeBolts(g, 0.052, 4, 0.006, 0.022, 0, 'y', mat.boltSteel, lowX, FLOOR_Y, lowZ);

    parts.push({ id: 'pipe', obj: g, ex: [side * 0.16, 0, 1.72] });
  }

  function buildLayerManifold(li) {
    var g = new THREE.Group();
    var yBot = LAYER_Y0 + li * LAYER_PITCH;
    var yIn = yBot + 0.128;
    var yOut = yBot + 0.184;
    var zIn = 0.555;
    var zOut = 0.515;

    // Lower horizontal inlet distribution header (fed from left main riser at x = -0.565)
    var inLen = 0.94;
    var inCx = -0.055;
    addCyl(g, 0.015, 0.015, inLen, 10, mat.pipeGray, inCx, yIn, zIn, 0, 0, Math.PI * 0.5);
    addCyl(g, 0.022, 0.022, 0.024, 6, mat.copper, -0.525, yIn, zIn, 0, 0, Math.PI * 0.5);
    addCyl(g, 0.019, 0.019, 0.018, 6, mat.copper, 0.415, yIn, zIn, 0, 0, Math.PI * 0.5);

    // Upper horizontal outlet collection header (discharging to right main riser at x = +0.565)
    var outLen = 0.94;
    var outCx = 0.055;
    addCyl(g, 0.015, 0.015, outLen, 10, mat.pipeGray, outCx, yOut, zOut, 0, 0, Math.PI * 0.5);
    addCyl(g, 0.019, 0.019, 0.018, 6, mat.copper, -0.415, yOut, zOut, 0, 0, Math.PI * 0.5);
    // Short Z-transition stub at right end meeting return riser at z = +0.555
    addCyl(g, 0.015, 0.015, 0.042, 8, mat.pipeGray, 0.525, yOut, 0.535, Math.PI * 0.5, 0, 0);
    addCyl(g, 0.022, 0.022, 0.024, 6, mat.copper, 0.525, yOut, 0.548, 0, 0, Math.PI * 0.5);

    // 8 branch stub pipes & copper quick-coupling unions into all 4 submodules
    for (var si = 0; si < SM_XS.length; si++) {
      var sx = SM_XS[si];
      // Inlet branch (from z = +0.555 to z = +0.437)
      var bxIn = sx - 0.042;
      addCyl(g, 0.020, 0.020, 0.028, 8, mat.aluMid, bxIn, yIn, zIn, 0, 0, Math.PI * 0.5);
      addCyl(g, 0.010, 0.010, 0.116, 8, mat.pipeGray, bxIn, yIn, 0.496, Math.PI * 0.5, 0, 0);
      addCyl(g, 0.016, 0.016, 0.022, 6, mat.copper, bxIn, yIn, 0.448, Math.PI * 0.5, 0, 0);

      // Outlet branch (from z = +0.515 to z = +0.437)
      var bxOut = sx + 0.042;
      addCyl(g, 0.020, 0.020, 0.028, 8, mat.aluMid, bxOut, yOut, zOut, 0, 0, Math.PI * 0.5);
      addCyl(g, 0.010, 0.010, 0.076, 8, mat.pipeGray, bxOut, yOut, 0.476, Math.PI * 0.5, 0, 0);
      addCyl(g, 0.016, 0.016, 0.022, 6, mat.copper, bxOut, yOut, 0.448, Math.PI * 0.5, 0, 0);
    }

    // 2 vertical twin-manifold tie clamps joining upper & lower headers rigidly
    var tieXs = [-0.26, 0.26];
    for (var ti = 0; ti < tieXs.length; ti++) {
      var tx = tieXs[ti];
      addBox(g, 0.022, 0.086, 0.068, mat.steelDark, tx, (yIn + yOut) * 0.5, (zIn + zOut) * 0.5);
      addCapBolt(g, 0.005, mat.boltSteel, tx, (yIn + yOut) * 0.5, zIn + 0.018, Math.PI * 0.5, 0, 0);
    }

    parts.push({ id: 'pipe', obj: g, ex: [0, LAYER_EX_Y[li], 1.56] });
  }

  // 8. PART 4: ELECTROSTATIC GRADING SHIELDS (id = 'shield')
  function addShieldStandoff(parent, x, y, z, axis, sign) {
    var len = 0.132;
    if (axis === 'z') {
      addCyl(parent, 0.012, 0.012, len, 8, mat.aluMid, x, y, z - sign * (len * 0.5 + 0.034), Math.PI * 0.5, 0, 0);
      addBox(parent, 0.044, 0.044, 0.010, mat.steelMid, x, y, z - sign * 0.168);
    } else {
      addCyl(parent, 0.012, 0.012, len, 8, mat.aluMid, x - sign * (len * 0.5 + 0.034), y, z, 0, 0, Math.PI * 0.5);
      addBox(parent, 0.010, 0.044, 0.044, mat.steelMid, x - sign * 0.168, y, z);
    }
  }

  function addSealedCornerHood(parent, cx, y, cz, ry) {
    var cg = new THREE.Group();
    cg.position.set(cx, y, cz);
    cg.rotation.y = ry;
    addMesh(cg, shieldCornerGeom, mat.shieldAlu, 0, 0, 0);
    // Seal both open ends of the 90-deg lathe arc so zero hollow backfaces appear when exploded
    addMesh(cg, shieldCapGeom, mat.aluMid, 0, 0, SHIELD_R, 0, Math.PI * 0.5, 0);
    addMesh(cg, shieldCapGeom, mat.aluMid, SHIELD_R, 0, 0);
    // Internal curved stiffening brace linking corner hood back toward corner frame
    addBox(cg, 0.12, 0.022, 0.018, mat.aluMid, 0.105, 0, 0.105, 0, Math.PI * 0.25, 0);
    parent.add(cg);
  }

  function buildLayerShields(li) {
    var yBot = LAYER_Y0 + li * LAYER_PITCH;
    var ySh = yBot + 0.030;
    var exY = LAYER_EX_Y[li];

    // Front straight rounded shield bar (explodes forward past cooling pipes)
    var gFront = new THREE.Group();
    addMesh(gFront, shieldStraightGeom, mat.shieldAlu, 0, ySh, SHIELD_XY, 0, Math.PI * 0.5, 0);
    addBox(gFront, 1.24, 0.014, 0.006, mat.aluMid, 0, ySh, SHIELD_XY + 0.035);
    addShieldStandoff(gFront, -0.30, ySh, SHIELD_XY, 'z', 1);
    addShieldStandoff(gFront, 0.30, ySh, SHIELD_XY, 'z', 1);
    parts.push({ id: 'shield', obj: gFront, ex: [0, exY, 1.84] });

    // Rear straight rounded shield bar
    var gRear = new THREE.Group();
    addMesh(gRear, shieldStraightGeom, mat.shieldAlu, 0, ySh, -SHIELD_XY, 0, Math.PI * 0.5, 0);
    addBox(gRear, 1.24, 0.014, 0.006, mat.aluMid, 0, ySh, -SHIELD_XY - 0.035);
    addShieldStandoff(gRear, -0.30, ySh, -SHIELD_XY, 'z', -1);
    addShieldStandoff(gRear, 0.30, ySh, -SHIELD_XY, 'z', -1);
    parts.push({ id: 'shield', obj: gRear, ex: [0, exY, -0.92] });

    // Left straight bar + 2 large rounded corner arc hoods
    var gLeft = new THREE.Group();
    addMesh(gLeft, shieldStraightGeom, mat.shieldAlu, -SHIELD_XY, ySh, 0);
    addBox(gLeft, 0.006, 0.014, 1.24, mat.aluMid, -SHIELD_XY - 0.035, ySh, 0);
    addShieldStandoff(gLeft, -SHIELD_XY, ySh, -0.30, 'x', -1);
    addShieldStandoff(gLeft, -SHIELD_XY, ySh, 0.30, 'x', -1);
    addSealedCornerHood(gLeft, -FRAME_XY, ySh, FRAME_XY, -Math.PI * 0.5);
    addSealedCornerHood(gLeft, -FRAME_XY, ySh, -FRAME_XY, Math.PI);
    parts.push({ id: 'shield', obj: gLeft, ex: [-0.64, exY, 0] });

    // Right straight bar + 2 large rounded corner arc hoods
    var gRight = new THREE.Group();
    addMesh(gRight, shieldStraightGeom, mat.shieldAlu, SHIELD_XY, ySh, 0);
    addBox(gRight, 0.006, 0.014, 1.24, mat.aluMid, SHIELD_XY + 0.035, ySh, 0);
    addShieldStandoff(gRight, SHIELD_XY, ySh, -0.30, 'x', 1);
    addShieldStandoff(gRight, SHIELD_XY, ySh, 0.30, 'x', 1);
    addSealedCornerHood(gRight, FRAME_XY, ySh, FRAME_XY, 0);
    addSealedCornerHood(gRight, FRAME_XY, ySh, -FRAME_XY, Math.PI * 0.5);
    parts.push({ id: 'shield', obj: gRight, ex: [0.64, exY, 0] });
  }

  function buildTopCrownShield() {
    var g = new THREE.Group();
    var yLow = 1.41;
    var yHigh = 1.63;
    var span = FRAME_XY * 2;

    // Lower top perimeter smooth aluminum hood ring (4 bars + 4 corner lathe hoods)
    for (var s = -1; s <= 1; s += 2) {
      addMesh(g, shieldStraightGeom, mat.shieldAlu, 0, yLow, s * SHIELD_XY, 0, Math.PI * 0.5, 0);
      addMesh(g, shieldStraightGeom, mat.shieldAlu, s * SHIELD_XY, yLow, 0);
    }
    for (var k = 0; k < CORNERS.length; k++) {
      var c = CORNERS[k];
      addSealedCornerHood(g, c.sx * FRAME_XY, yLow, c.sz * FRAME_XY, c.ry);
    }

    // Upper sculpted thick tubular corona ring (4 straight tubes + 4 smooth 90-deg torus elbows)
    for (var s2 = -1; s2 <= 1; s2 += 2) {
      addCyl(g, 0.050, 0.050, span, 12, mat.shieldAlu, 0, yHigh, s2 * SHIELD_XY, 0, 0, Math.PI * 0.5);
      addCyl(g, 0.050, 0.050, span, 12, mat.shieldAlu, s2 * SHIELD_XY, yHigh, 0, Math.PI * 0.5, 0, 0);
    }
    for (var k2 = 0; k2 < CORNERS.length; k2++) {
      var c2 = CORNERS[k2];
      addMesh(g, topRingQuarterGeom, mat.shieldAlu, c2.sx * FRAME_XY, yHigh, c2.sz * FRAME_XY, 0, c2.ry, 0);
      // Corner vertical spacer struts linking lower & upper top shields
      addCyl(g, 0.015, 0.018, 0.16, 8, mat.aluMid, c2.sx * FRAME_XY, 1.52, c2.sz * FRAME_XY);
      // Angled radial struts out to the upper corner torus
      addCyl(g, 0.013, 0.013, 0.24, 8, mat.aluMid, c2.sx * 0.74, 1.56, c2.sz * 0.74, c2.sz * 0.62, 0, -c2.sx * 0.62);
    }

    // 4 mid-side vertical tie struts between lower & upper top rings
    var sidePos = [[0, SHIELD_XY], [0, -SHIELD_XY], [SHIELD_XY, 0], [-SHIELD_XY, 0]];
    for (var sp = 0; sp < sidePos.length; sp++) {
      addCyl(g, 0.014, 0.014, 0.14, 8, mat.aluMid, sidePos[sp][0], 1.52, sidePos[sp][1]);
    }

    // Central smooth shallow corona dome saucer (LatheGeometry) above HV cross-bridge
    var domePts = [
      new THREE.Vector2(0.001, 0.000),
      new THREE.Vector2(0.42, 0.000),
      new THREE.Vector2(0.44, 0.018),
      new THREE.Vector2(0.40, 0.044),
      new THREE.Vector2(0.24, 0.072),
      new THREE.Vector2(0.001, 0.082)
    ];
    addMesh(g, new THREE.LatheGeometry(domePts, 16), mat.shieldAlu, 0, 1.52, 0);
    for (var dm = 0; dm < 4; dm++) {
      var da = (Math.PI * 0.5) * dm + Math.PI * 0.25;
      addCyl(g, 0.012, 0.014, 0.12, 8, mat.aluMid, Math.cos(da) * 0.28, 1.46, Math.sin(da) * 0.28);
    }

    parts.push({ id: 'shield', obj: g, ex: [0, 0.98, 0] });
  }

  function buildBottomSkirtShield() {
    var g = new THREE.Group();
    var ySk = -1.185;
    var span = FRAME_XY * 2;

    // Continuous tubular bottom corona shield ring (4 cylinders + 4 smooth 90-deg torus elbows)
    for (var s = -1; s <= 1; s += 2) {
      addCyl(g, 0.038, 0.038, span, 12, mat.shieldAlu, 0, ySk, s * SHIELD_XY, 0, 0, Math.PI * 0.5);
      addCyl(g, 0.038, 0.038, span, 12, mat.shieldAlu, s * SHIELD_XY, ySk, 0, Math.PI * 0.5, 0, 0);
    }
    for (var k = 0; k < CORNERS.length; k++) {
      var c = CORNERS[k];
      addMesh(g, botRingQuarterGeom, mat.shieldAlu, c.sx * FRAME_XY, ySk, c.sz * FRAME_XY, 0, c.ry, 0);
    }

    // 8 radial standoff arms along straight sides reaching up to Layer 0 lower beams (avoiding corner insulators)
    var stOff = [-0.30, 0.30];
    for (var si = 0; si < stOff.length; si++) {
      var so = stOff[si];
      for (var sg = -1; sg <= 1; sg += 2) {
        addCyl(g, 0.011, 0.011, 0.22, 8, mat.aluMid, so, -1.14, sg * 0.77, sg * 1.15, 0, 0);
        addCyl(g, 0.011, 0.011, 0.22, 8, mat.aluMid, sg * 0.77, -1.14, so, 0, 0, -sg * 1.15);
      }
    }

    parts.push({ id: 'shield', obj: g, ex: [0, -0.82, 0] });
  }

  // 9. PART 5: PEDESTAL POST INSULATORS (id = 'insulator')
  function buildPostInsulator(sx, sz) {
    var g = new THREE.Group();
    var ix = sx * FRAME_XY;
    var iz = sz * FRAME_XY;

    // Heavy chamfered square floor anchor plate + 4 corner anchor bolts
    addChamferBox(g, 0.23, 0.026, 0.23, 0.018, mat.steelDark, ix, FLOOR_Y + 0.013, iz);
    var bOff = [[-0.082, -0.082], [0.082, -0.082], [-0.082, 0.082], [0.082, 0.082]];
    for (var bi = 0; bi < bOff.length; bi++) {
      addCapBolt(g, 0.008, mat.boltSteel, ix + bOff[bi][0], FLOOR_Y + 0.026, iz + bOff[bi][1]);
    }

    // Lower circular mounting flange, tapered metal socket & 4 stiffening gussets
    addCyl(g, 0.084, 0.088, 0.022, 12, mat.aluMid, ix, FLOOR_Y + 0.037, iz);
    addCyl(g, 0.054, 0.070, 0.048, 12, mat.steelMid, ix, FLOOR_Y + 0.072, iz);
    for (var gi = 0; gi < 4; gi++) {
      var ga = gi * Math.PI * 0.5;
      addGussetTri(g, 0.034, 0.046, 0.010, mat.steelDark, ix + Math.cos(ga) * 0.052, FLOOR_Y + 0.048, iz + Math.sin(ga) * 0.052, 0, -ga, 0);
    }

    // Central beige composite FRP insulating core rod (y = -1.664 to -1.160)
    addCyl(g, 0.044, 0.044, 0.504, 12, mat.insulBeam, ix, -1.412, iz);

    // 6 alternating large/small tapered beige umbrella weather sheds (LatheGeometry)
    var shedCount = 6;
    for (var si = 0; si < shedCount; si++) {
      var sy = -1.608 + si * 0.078;
      var sGeom = (si % 2 === 0) ? postShedLargeGeom : postShedSmallGeom;
      addMesh(g, sGeom, mat.insulShed, ix, sy, iz);
    }

    // Upper metallic end-fitting socket, square top mounting flange & seismic pad (ends flush at y = -1.08)
    addCyl(g, 0.070, 0.054, 0.044, 12, mat.steelMid, ix, -1.138, iz);
    addChamferBox(g, 0.152, 0.022, 0.152, 0.014, mat.aluMid, ix, -1.105, iz);
    addBox(g, 0.124, 0.014, 0.124, mat.darkGray, ix, -1.087, iz);
    var tOff = [[-0.056, -0.056], [0.056, -0.056], [-0.056, 0.056], [0.056, 0.056]];
    for (var ti = 0; ti < tOff.length; ti++) {
      addCapBolt(g, 0.006, mat.boltSteel, ix + tOff[ti][0], -1.094, iz + tOff[ti][1]);
    }

    // Compact individual aluminum grading ring collar around upper insulator neck (clears bottom skirt shield)
    addMesh(g, new THREE.TorusGeometry(0.118, 0.011, 8, 14), mat.shieldAlu, ix, -1.158, iz, Math.PI * 0.5, 0, 0);
    for (var sp = 0; sp < 3; sp++) {
      var sa = (Math.PI * 2 * sp) / 3 + 0.3;
      addCyl(g, 0.006, 0.006, 0.064, 6, mat.aluMid, ix + Math.cos(sa) * 0.084, -1.148, iz + Math.sin(sa) * 0.084, 0, -sa, Math.PI * 0.44);
    }

    parts.push({ id: 'insulator', obj: g, ex: [sx * 0.16, -1.16, sz * 0.16] });
  }

  // 10. PART 6: VBC CONTROL CABINET & FIBER OPTIC BUNDLE (id = 'vbc')
  function buildVbcCabinet() {
    var g = new THREE.Group();
    var w = 0.62;
    var h = 1.30;
    var d = 0.70;
    var yPlinth = FLOOR_Y + 0.050;
    var yBody = FLOOR_Y + 0.100 + h * 0.5;
    var yRoof = FLOOR_Y + 0.100 + h;

    // Floor plinth base with front/rear cable-entry vents & corner anchor flanges
    addBox(g, w - 0.02, 0.100, d - 0.02, mat.darkGray, VBC_X, yPlinth, 0);
    addBox(g, w - 0.08, 0.044, 0.012, mat.steelDark, VBC_X, yPlinth, d * 0.5 - 0.006);
    for (var sx = -1; sx <= 1; sx += 2) {
      for (var sz = -1; sz <= 1; sz += 2) {
        addBox(g, 0.060, 0.016, 0.060, mat.steelMid, VBC_X + sx * 0.29, FLOOR_Y + 0.008, sz * 0.33);
      }
    }

    // Main cabinet outer carcass (rear wall, left/right side walls, bottom floor, top ceiling)
    addBox(g, w, h, 0.026, mat.steelDark, VBC_X, yBody, -d * 0.5 + 0.013);
    addBox(g, 0.026, h, d, mat.steelDark, VBC_X - w * 0.5 + 0.013, yBody, 0);
    addBox(g, 0.026, h, d, mat.steelDark, VBC_X + w * 0.5 - 0.013, yBody, 0);
    addBox(g, w, 0.024, d, mat.steelDark, VBC_X, FLOOR_Y + 0.112, 0);
    addBox(g, w, 0.028, d, mat.steelMid, VBC_X, yRoof - 0.014, 0);

    // Side recessed service panels & subtle vertical seam trim on left/right walls
    for (var sw = -1; sw <= 1; sw += 2) {
      addChamferBox(g, 0.010, 1.08, 0.54, 0.016, mat.steelMid, VBC_X + sw * (w * 0.5 + 0.003), yBody, 0);
      addBox(g, 0.008, 0.18, 0.40, mat.darkGray, VBC_X + sw * (w * 0.5 + 0.008), yBody - 0.36, 0);
    }

    // Raised top exhaust cooling hood with perimeter louvers & 4 corner lifting eyebolts
    addChamferBox(g, w - 0.06, 0.072, d - 0.08, 0.014, mat.aluMid, VBC_X, yRoof + 0.036, 0);
    addBox(g, w - 0.12, 0.030, d - 0.06, mat.darkGray, VBC_X, yRoof + 0.024, 0);
    for (var lx = -1; lx <= 1; lx += 2) {
      for (var lz = -1; lz <= 1; lz += 2) {
        addMesh(g, new THREE.TorusGeometry(0.018, 0.005, 6, 10), mat.boltSteel, VBC_X + lx * 0.25, yRoof + 0.082, lz * 0.27);
      }
    }

    // Internal 19-inch vertical mounting rails + 4 stacked VBC optical/FPGA sub-rack shelves
    for (var rx = -1; rx <= 1; rx += 2) {
      addBox(g, 0.024, h - 0.08, 0.032, mat.aluMid, VBC_X + rx * 0.265, yBody, 0.27);
    }
    var rackYs = [FLOOR_Y + 0.34, FLOOR_Y + 0.62, FLOOR_Y + 0.90, FLOOR_Y + 1.18];
    for (var ri = 0; ri < rackYs.length; ri++) {
      var ry = rackYs[ri];
      // Shelf chassis tray
      addBox(g, 0.52, 0.21, 0.48, mat.steelMid, VBC_X, ry, -0.02);
      // Recessed front card bay cavity
      addBox(g, 0.48, 0.17, 0.020, mat.darkGray, VBC_X, ry, 0.222);
      // 6 vertical plug-in optical/control interface cards with copper backplane edge & steel handles
      for (var ci = 0; ci < 6; ci++) {
        var cardX = VBC_X - 0.20 + ci * 0.080;
        addBox(g, 0.014, 0.155, 0.028, mat.aluMid, cardX, ry, 0.236);
        addBox(g, 0.008, 0.024, 0.014, mat.boltSteel, cardX, ry + 0.062, 0.254);
        addBox(g, 0.008, 0.024, 0.014, mat.boltSteel, cardX, ry - 0.062, 0.254);
        addBox(g, 0.006, 0.130, 0.008, mat.copper, cardX + 0.012, ry, 0.232);
      }
      // Rack-ear mounting flanges on left/right
      addBox(g, 0.024, 0.19, 0.012, mat.boltSteel, VBC_X - 0.265, ry, 0.252);
      addBox(g, 0.024, 0.19, 0.012, mat.boltSteel, VBC_X + 0.265, ry, 0.252);
    }

    // Top-right optical cable exit gland collar (feeding vertical fiber mast)
    addCyl(g, 0.044, 0.052, 0.056, 10, mat.aluMid, -1.30, yRoof + 0.050, 0);
    addCyl(g, 0.034, 0.034, 0.036, 10, mat.insulBeam, -1.30, yRoof + 0.088, 0);

    parts.push({ id: 'vbc', obj: g, ex: [-1.18, 0, 0] });
  }

  function buildVbcDoor() {
    var g = new THREE.Group();
    var w = 0.59;
    var h = 1.26;
    var yBody = FLOOR_Y + 0.100 + 0.65;
    var zDoor = 0.362;

    // Chamfered steel front service door panel & recessed perimeter gasket
    addChamferBox(g, w, h, 0.026, 0.014, mat.steelMid, VBC_X, yBody, zDoor);
    addBox(g, w - 0.04, h - 0.04, 0.008, mat.darkGray, VBC_X, yBody, zDoor - 0.014);

    // 3 heavy barrel hinges along left door edge
    var hingeYs = [yBody - 0.44, yBody, yBody + 0.44];
    for (var hi = 0; hi < hingeYs.length; hi++) {
      addCyl(g, 0.011, 0.011, 0.058, 8, mat.aluMid, VBC_X - w * 0.5 - 0.004, hingeYs[hi], zDoor + 0.008);
      addBox(g, 0.024, 0.044, 0.012, mat.steelDark, VBC_X - w * 0.5 + 0.010, hingeYs[hi], zDoor + 0.012);
    }

    // Right-edge recessed 3-point swing-handle lock latch
    var hx = VBC_X + w * 0.5 - 0.056;
    addBox(g, 0.044, 0.150, 0.012, mat.darkGray, hx, yBody + 0.02, zDoor + 0.016);
    addBox(g, 0.018, 0.105, 0.016, mat.boltSteel, hx, yBody + 0.01, zDoor + 0.026);
    addCyl(g, 0.010, 0.010, 0.012, 8, mat.aluMid, hx, yBody + 0.070, zDoor + 0.024, Math.PI * 0.5, 0, 0);

    // Upper geometric status bezel window & 3 metallic indicator bezels (no text)
    addChamferBox(g, 0.36, 0.18, 0.016, 0.010, mat.aluMid, VBC_X - 0.02, yBody + 0.42, zDoor + 0.016);
    addBox(g, 0.31, 0.13, 0.012, mat.darkGray, VBC_X - 0.02, yBody + 0.42, zDoor + 0.021);
    for (var bi = -1; bi <= 1; bi++) {
      addCyl(g, 0.012, 0.012, 0.012, 8, bi === 0 ? mat.copper : mat.boltSteel, VBC_X - 0.02 + bi * 0.072, yBody + 0.28, zDoor + 0.018, Math.PI * 0.5, 0, 0);
    }

    // 2 recessed ventilation louver grilles (upper & lower, 7 angled slats each)
    var grilleYs = [yBody + 0.02, yBody - 0.38];
    for (var gi = 0; gi < grilleYs.length; gi++) {
      var gy = grilleYs[gi];
      addChamferBox(g, 0.40, 0.26, 0.014, 0.010, mat.steelDark, VBC_X - 0.02, gy, zDoor + 0.014);
      addBox(g, 0.36, 0.22, 0.008, mat.darkGray, VBC_X - 0.02, gy, zDoor + 0.018);
      for (var sl = 0; sl < 7; sl++) {
        var sy = gy - 0.090 + sl * 0.030;
        addBox(g, 0.34, 0.014, 0.016, mat.aluMid, VBC_X - 0.02, sy, zDoor + 0.022, 0.42, 0, 0);
      }
    }

    parts.push({ id: 'vbc', obj: g, ex: [-1.18, 0, 0.42] });
  }

  function buildVbcFiberBundle() {
    var g = new THREE.Group();
    var mastX = -1.16;
    var yGland = FLOOR_Y + 1.48;

    // Vertical beige FRP insulating cable-tray support spine ascending beside the tower
    addTubeAlong(g, [
      new THREE.Vector3(-1.30, yGland, 0),
      new THREE.Vector3(-1.24, yGland + 0.09, 0),
      new THREE.Vector3(mastX, yGland + 0.20, 0),
      new THREE.Vector3(mastX, 1.18, 0)
    ], 0.018, 22, 8, mat.insulBeam, 0.30);

    // 4 layer optical distribution boxes & 8 curved optical fiber conduits (2 per layer, TubeGeometry)
    for (var li = 0; li < LAYERS; li++) {
      var yBot = LAYER_Y0 + li * LAYER_PITCH;
      var yWin = yBot + 0.36;
      var boxX = -0.56;

      // Beige insulating clamp collar on vertical mast at each branch elevation
      addChamferBox(g, 0.058, 0.044, 0.092, 0.008, mat.aluMid, mastX, yWin - 0.08, 0);
      addBox(g, 0.064, 0.014, 0.098, mat.insulBeam, mastX, yWin - 0.08, 0);

      // Compact layer optical splitter/junction box tucked cleanly in inner left gallery
      addChamferBox(g, 0.042, 0.086, 0.168, 0.006, mat.aluMid, boxX, yWin, 0);
      addBox(g, 0.012, 0.070, 0.148, mat.steelDark, boxX - 0.022, yWin, 0);
      // 4 tiny copper optical coupler ferrules on inner face facing submodules
      for (var fz = -0.054; fz <= 0.055; fz += 0.036) {
        addCyl(g, 0.006, 0.006, 0.022, 6, mat.copper, boxX + 0.028, yWin, fz, 0, 0, Math.PI * 0.5);
      }

      // 2 slender optical fiber tubes per layer ascending from cabinet gland & arcing cleanly into layer box
      for (var fi = -1; fi <= 1; fi += 2) {
        var zOff = fi * (0.022 + li * 0.007);
        var xMast = mastX + 0.022 + (li % 2) * 0.008;
        var fMat = ((li + (fi > 0 ? 1 : 0)) % 2 === 0) ? mat.fiberJacket : mat.insulBeam;
        var pts;
        if (li === 0) {
          // Layer 0 lies below cabinet top gland: fiber loops out of gland and curves down-right into L0 window
          pts = [
            new THREE.Vector3(-1.30, yGland, zOff * 0.6),
            new THREE.Vector3(-1.18, yGland + 0.04, zOff),
            new THREE.Vector3(-1.08, yWin + 0.08, zOff),
            new THREE.Vector3(-0.84, yWin, zOff * 1.15),
            new THREE.Vector3(boxX - 0.020, yWin, zOff * 1.15)
          ];
        } else {
          pts = [
            new THREE.Vector3(-1.30, yGland, zOff * 0.6),
            new THREE.Vector3(xMast, yGland + 0.14, zOff),
            new THREE.Vector3(xMast, yWin - 0.14, zOff),
            new THREE.Vector3(xMast + 0.08, yWin - 0.02, zOff * 1.1),
            new THREE.Vector3(-0.84, yWin, zOff * 1.15),
            new THREE.Vector3(boxX - 0.020, yWin, zOff * 1.15)
          ];
        }
        addTubeAlong(g, pts, 0.0085, 20, 8, fMat, 0.35);
      }
    }

    parts.push({ id: 'vbc', obj: g, ex: [-1.18, 0.10, 0] });
  }

  // 11. PART 7: VALVE SURGE ARRESTER, GRADING RINGS & VERMILION COUNTER (id = 'arrester')
  function buildArresterMain() {
    var g = new THREE.Group();

    // Heavy floor anchor plate + 4 anchor bolts
    addChamferBox(g, 0.34, 0.028, 0.34, 0.024, mat.steelDark, ARR_X, FLOOR_Y + 0.014, ARR_Z);
    var aOff = [[-0.125, -0.125], [0.125, -0.125], [-0.125, 0.125], [0.125, 0.125]];
    for (var ai = 0; ai < aOff.length; ai++) {
      addCapBolt(g, 0.008, mat.boltSteel, ARR_X + aOff[ai][0], FLOOR_Y + 0.028, ARR_Z + aOff[ai][1]);
    }

    // Steel support pedestal column + 4 bottom welded gussets + top flange
    addCyl(g, 0.060, 0.066, 0.52, 12, mat.steelMid, ARR_X, -1.472, ARR_Z);
    for (var gi = 0; gi < 4; gi++) {
      var ga = gi * Math.PI * 0.5 + Math.PI * 0.25;
      addGussetTri(g, 0.072, 0.115, 0.012, mat.steelDark, ARR_X + Math.cos(ga) * 0.060, FLOOR_Y + 0.028, ARR_Z + Math.sin(ga) * 0.060, 0, -ga, 0);
    }
    addCyl(g, 0.114, 0.114, 0.020, 14, mat.aluMid, ARR_X, -1.202, ARR_Z);
    // Grounding lug ear on lower front pedestal base (receives counter earth strap)
    addBox(g, 0.044, 0.030, 0.052, mat.copper, ARR_X, FLOOR_Y + 0.046, ARR_Z + 0.088);
    addCapBolt(g, 0.006, mat.boltSteel, ARR_X, FLOOR_Y + 0.046, ARR_Z + 0.114, Math.PI * 0.5, 0, 0);

    // 3 beige insulating base standoffs isolating arrester base from grounded pedestal
    for (var si = 0; si < 3; si++) {
      var sa = (Math.PI * 2 * si) / 3 + Math.PI / 6;
      var sx = ARR_X + Math.cos(sa) * 0.076;
      var sz = ARR_Z + Math.sin(sa) * 0.076;
      addCyl(g, 0.021, 0.021, 0.076, 8, mat.insulBeam, sx, -1.154, sz);
      addCyl(g, 0.028, 0.028, 0.012, 8, mat.aluMid, sx, -1.188, sz);
      addCyl(g, 0.028, 0.028, 0.012, 8, mat.aluMid, sx, -1.120, sz);
    }

    // Insulated arrester bottom flange plate + 6 perimeter bolts + surge-lead tab
    addCyl(g, 0.112, 0.112, 0.022, 14, mat.aluMid, ARR_X, -1.105, ARR_Z);
    addFlangeBolts(g, 0.094, 6, 0.005, 0.011, 0, 'y', mat.boltSteel, ARR_X, -1.105, ARR_Z);
    addBox(g, 0.036, 0.016, 0.044, mat.copper, ARR_X, -1.105, ARR_Z + 0.118);

    // Lower & Upper gray polymer/porcelain shedded surge arrester units (2 stacked units, 18 sheds total)
    var units = [
      { yStart: -1.094, yEnd: 0.020 },
      { yStart: 0.100, yEnd: 1.214 }
    ];
    for (var ui = 0; ui < units.length; ui++) {
      var u = units[ui];
      var uH = u.yEnd - u.yStart;
      var uMid = (u.yStart + u.yEnd) * 0.5;
      addCyl(g, 0.068, 0.068, uH, 12, mat.arresterGray, ARR_X, uMid, ARR_Z);
      // Dark end sealing rings
      addCyl(g, 0.082, 0.086, 0.028, 12, mat.darkGray, ARR_X, u.yStart + 0.014, ARR_Z);
      addCyl(g, 0.086, 0.082, 0.028, 12, mat.darkGray, ARR_X, u.yEnd - 0.014, ARR_Z);
      // 9 alternating large/small tapered gray weather sheds per unit
      var nSheds = 9;
      for (var sh = 0; sh < nSheds; sh++) {
        var shy = u.yStart + 0.088 + sh * ((uH - 0.176) / (nSheds - 1));
        var sGeom = (sh % 2 === 0) ? arrShedLargeGeom : arrShedSmallGeom;
        addMesh(g, sGeom, mat.arresterGray, ARR_X, shy, ARR_Z);
      }
    }

    // Mid-height inter-unit bolted coupler flange & pressure-relief vent hood (y = +0.02 to +0.10)
    addCyl(g, 0.114, 0.114, 0.022, 14, mat.aluMid, ARR_X, 0.031, ARR_Z);
    addCyl(g, 0.098, 0.098, 0.036, 12, mat.steelMid, ARR_X, 0.060, ARR_Z);
    addCyl(g, 0.114, 0.114, 0.022, 14, mat.aluMid, ARR_X, 0.089, ARR_Z);
    addFlangeBolts(g, 0.096, 6, 0.005, 0.011, 0, 'y', mat.boltSteel, ARR_X, 0.089, ARR_Z);
    addBox(g, 0.036, 0.034, 0.044, mat.darkGray, ARR_X + 0.108, 0.060, ARR_Z);

    // Top metallic cap flange, pressure-relief dome & copper HV terminal stud
    addCyl(g, 0.112, 0.112, 0.022, 14, mat.aluMid, ARR_X, 1.225, ARR_Z);
    addFlangeBolts(g, 0.094, 6, 0.005, 0.011, 0, 'y', mat.boltSteel, ARR_X, 1.225, ARR_Z);
    addCyl(g, 0.072, 0.086, 0.040, 12, mat.steelMid, ARR_X, 1.256, ARR_Z);
    addCyl(g, 0.020, 0.020, 0.064, 10, mat.copper, ARR_X, 1.304, ARR_Z);

    parts.push({ id: 'arrester', obj: g, ex: [1.18, 0, 0] });
  }

  function buildArresterGradingTop() {
    var g = new THREE.Group();

    // Double concentric smooth aluminum HV corona grading rings (TorusGeometry)
    addMesh(g, new THREE.TorusGeometry(0.235, 0.022, 8, 18), mat.shieldAlu, ARR_X, 1.14, ARR_Z, Math.PI * 0.5, 0, 0);
    addMesh(g, new THREE.TorusGeometry(0.165, 0.015, 8, 16), mat.shieldAlu, ARR_X, 1.22, ARR_Z, Math.PI * 0.5, 0, 0);

    // 4 angled tubular aluminum support arms linking top cap hub to both grading rings
    addCyl(g, 0.036, 0.036, 0.026, 10, mat.aluMid, ARR_X, 1.29, ARR_Z);
    for (var i = 0; i < 4; i++) {
      var a = i * Math.PI * 0.5 + Math.PI * 0.25;
      addTubeAlong(g, [
        new THREE.Vector3(ARR_X + Math.cos(a) * 0.032, 1.288, ARR_Z + Math.sin(a) * 0.032),
        new THREE.Vector3(ARR_X + Math.cos(a) * 0.165, 1.22, ARR_Z + Math.sin(a) * 0.165),
        new THREE.Vector3(ARR_X + Math.cos(a) * 0.235, 1.14, ARR_Z + Math.sin(a) * 0.235)
      ], 0.009, 10, 6, mat.aluMid, 0.25);
    }

    // Copper HV terminal clamp & curved horizontal copper lead busbar pointing toward Layer 3 HV bus
    addChamferBox(g, 0.062, 0.044, 0.056, 0.008, mat.copper, ARR_X, 1.324, ARR_Z);
    addCapBolt(g, 0.007, mat.boltSteel, ARR_X, 1.346, ARR_Z);
    addTubeAlong(g, [
      new THREE.Vector3(ARR_X - 0.024, 1.324, ARR_Z),
      new THREE.Vector3(ARR_X - 0.18, 1.335, ARR_Z),
      new THREE.Vector3(ARR_X - 0.34, 1.318, ARR_Z),
      new THREE.Vector3(1.04, 1.300, ARR_Z)
    ], 0.013, 14, 8, mat.copper, 0.30);
    // Bolted copper HV terminal palm at inward tip
    addChamferBox(g, 0.064, 0.056, 0.014, 0.008, mat.copper, 1.02, 1.300, ARR_Z);
    addCapBolt(g, 0.006, mat.boltSteel, 1.01, 1.300, ARR_Z + 0.007, Math.PI * 0.5, 0, 0);

    parts.push({ id: 'arrester', obj: g, ex: [1.18, 0.34, 0] });
  }

  function buildArresterCounter() {
    var g = new THREE.Group();
    var cy = -1.44;
    var cz = ARR_Z + 0.132;

    // Steel mounting bracket saddle clamping surge counter to front of pedestal column
    addBox(g, 0.096, 0.064, 0.056, mat.steelDark, ARR_X, cy, ARR_Z + 0.072);
    addBox(g, 0.112, 0.088, 0.014, mat.aluMid, ARR_X, cy, ARR_Z + 0.104);
    addCapBolt(g, 0.005, mat.boltSteel, ARR_X - 0.042, cy + 0.030, ARR_Z + 0.111, Math.PI * 0.5, 0, 0);
    addCapBolt(g, 0.005, mat.boltSteel, ARR_X + 0.042, cy + 0.030, ARR_Z + 0.111, Math.PI * 0.5, 0, 0);

    // SOLE VERMILION ACCENT IN ENTIRE MODEL: Surge arrester action counter cylindrical casing
    addCyl(g, 0.058, 0.058, 0.054, 16, mat.vermilion, ARR_X, cy, cz, Math.PI * 0.5, 0, 0);

    // Machined metallic dial bezel ring, recessed dark gauge face, needle & mechanical counter slot
    addMesh(g, new THREE.TorusGeometry(0.048, 0.007, 8, 16), mat.boltSteel, ARR_X, cy, cz + 0.027);
    addCyl(g, 0.044, 0.044, 0.006, 14, mat.darkGray, ARR_X, cy, cz + 0.025, Math.PI * 0.5, 0, 0);
    addBox(g, 0.005, 0.030, 0.004, mat.boltSteel, ARR_X + 0.006, cy + 0.006, cz + 0.030, 0, 0, -0.58);
    addCyl(g, 0.007, 0.007, 0.008, 8, mat.copper, ARR_X, cy, cz + 0.030, Math.PI * 0.5, 0, 0);
    addBox(g, 0.036, 0.012, 0.004, mat.aluMid, ARR_X, cy - 0.020, cz + 0.030);

    // Upper insulated HV surge-input bushing & lower earth-exit terminal gland on counter casing
    addCyl(g, 0.015, 0.017, 0.028, 8, mat.insulBeam, ARR_X, cy + 0.068, cz);
    addCyl(g, 0.009, 0.009, 0.024, 8, mat.copper, ARR_X, cy + 0.090, cz);
    addCyl(g, 0.013, 0.015, 0.022, 8, mat.aluMid, ARR_X, cy - 0.064, cz);
    addCyl(g, 0.009, 0.009, 0.022, 8, mat.copper, ARR_X, cy - 0.082, cz);

    // Curved copper surge-current lead from arrester insulated base flange into counter top terminal
    addTubeAlong(g, [
      new THREE.Vector3(ARR_X, -1.105, ARR_Z + 0.128),
      new THREE.Vector3(ARR_X, -1.160, cz + 0.020),
      new THREE.Vector3(ARR_X, -1.265, cz + 0.014),
      new THREE.Vector3(ARR_X, cy + 0.098, cz)
    ], 0.0075, 14, 8, mat.copper, 0.30);

    // Curved copper grounding lead from counter bottom terminal down to pedestal earth lug
    addTubeAlong(g, [
      new THREE.Vector3(ARR_X, cy - 0.088, cz),
      new THREE.Vector3(ARR_X, -1.610, cz - 0.008),
      new THREE.Vector3(ARR_X, FLOOR_Y + 0.046, ARR_Z + 0.106)
    ], 0.0075, 12, 8, mat.copper, 0.30);

    parts.push({ id: 'arrester', obj: g, ex: [1.18, -0.08, 0.34] });
  }

  // 12. ASSEMBLE ALL 7 SUBSYSTEMS
  for (var li = 0; li < LAYERS; li++) {
    buildTowerLayer(li);
    for (var si = 0; si < SM_XS.length; si++) {
      buildSingleSubmodule(li, si);
    }
    buildLayerBusbars(li);
    buildLayerManifold(li);
    buildLayerShields(li);
  }
  buildMainWaterRiser(-1);
  buildMainWaterRiser(1);
  buildTopCrownShield();
  buildBottomSkirtShield();
  for (var ci = 0; ci < CORNERS.length; ci++) {
    buildPostInsulator(CORNERS[ci].sx, CORNERS[ci].sz);
  }
  buildVbcCabinet();
  buildVbcDoor();
  buildVbcFiberBundle();
  buildArresterMain();
  buildArresterGradingTop();
  buildArresterCounter();

  return parts;
};
