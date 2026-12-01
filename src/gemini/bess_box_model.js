window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.bess_box = function (THREE) {
  var parts = [];

  // =========================================================================
  // 1. MATERIALS PALETTE (Strict grays 0x4c545d..0x9aa3ad, copper, beige, 1 vermilion)
  // =========================================================================
  var mat = {
    grayDark: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.70, roughness: 0.44 }),
    grayDarkMatte: new THREE.MeshStandardMaterial({ color: 0x4c545d, metalness: 0.25, roughness: 0.68 }),
    graySteel: new THREE.MeshStandardMaterial({ color: 0x5b636c, metalness: 0.76, roughness: 0.36 }),
    grayBody: new THREE.MeshStandardMaterial({ color: 0x6c7580, metalness: 0.72, roughness: 0.34 }),
    grayPanel: new THREE.MeshStandardMaterial({ color: 0x7e8791, metalness: 0.78, roughness: 0.30 }),
    grayLight: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.84, roughness: 0.22 }),
    grayBright: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.35, roughness: 0.28 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.88, roughness: 0.24 }),
    insul: new THREE.MeshStandardMaterial({ color: 0xc9a66b, metalness: 0.12, roughness: 0.56 }),
    vermilion: new THREE.MeshStandardMaterial({ color: 0xc8102e, metalness: 0.30, roughness: 0.38 })
  };

  // =========================================================================
  // 2. GEOMETRY & HARDWARE HELPERS
  // =========================================================================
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

  function makePolyShape(pts) {
    var s = new THREE.Shape();
    s.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
    s.closePath();
    return s;
  }

  function makeExtrude(shape, depth, bevel, bevelSize, curveSegs) {
    var g = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: !!bevel,
      bevelThickness: bevel ? (bevelSize || 0.002) : 0,
      bevelSize: bevel ? (bevelSize || 0.002) : 0,
      bevelSegments: bevel ? 1 : 0,
      curveSegments: curveSegs || 6
    });
    g.translate(0, 0, -depth * 0.5);
    return g;
  }

  function addChamferBox(parent, w, h, d, ch, material, x, y, z, rx, ry, rz) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var c = Math.min(ch, hw * 0.35, hh * 0.35);
    var s = makePolyShape([
      [-hw + c, -hh], [hw - c, -hh], [hw, -hh + c], [hw, hh - c],
      [hw - c, hh], [-hw + c, hh], [-hw, hh - c], [-hw, -hh + c]
    ]);
    return addMesh(parent, makeExtrude(s, d, false, 0, 2), material, x, y, z, rx, ry, rz);
  }

  function addBolt(parent, r, len, material, x, y, z, rx, ry, rz) {
    var g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) g.rotation.set(rx || 0, ry || 0, rz || 0);
    var mB = material || mat.grayLight;
    addCyl(g, r * 1.8, r * 1.8, r * 1.2, 6, mB, 0, len * 0.5 + r * 0.6, 0);
    addCyl(g, r * 2.1, r * 2.1, r * 0.35, 8, mat.grayPanel, 0, len * 0.5, 0);
    if (len > r * 1.5) addCyl(g, r, r, len, 8, mB, 0, 0, 0);
    parent.add(g);
    return g;
  }

  function addTube(parent, vecs, radius, tSegs, rSegs, material) {
    var curve = new THREE.CatmullRomCurve3(vecs, false, 'catmullrom', 0.25);
    var geom = new THREE.TubeGeometry(curve, tSegs || 18, radius, rSegs || 8, false);
    return addMesh(parent, geom, material, 0, 0, 0);
  }

  function addPipeFlange(parent, rPipe, x, y, z, axis) {
    var rx = 0, ry = 0, rz = 0;
    if (axis === 'x') rz = Math.PI * 0.5;
    else if (axis === 'z') rx = Math.PI * 0.5;
    addCyl(parent, rPipe * 1.65, rPipe * 1.65, 0.012, 10, mat.grayLight, x, y, z, rx, ry, rz);
    addCyl(parent, rPipe * 1.45, rPipe * 1.45, 0.016, 10, mat.insul, x, y, z, rx, ry, rz);
  }

  function addLouverPanel(parent, w, h, d, count, frameMat, slatMat, x, y, z, ry) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    if (ry) g.rotation.y = ry;
    var fw = 0.014;
    addBox(g, w, fw, d, frameMat, 0, h * 0.5 - fw * 0.5, 0);
    addBox(g, w, fw, d, frameMat, 0, -h * 0.5 + fw * 0.5, 0);
    addBox(g, fw, h - fw * 2, d, frameMat, -w * 0.5 + fw * 0.5, 0, 0);
    addBox(g, fw, h - fw * 2, d, frameMat, w * 0.5 - fw * 0.5, 0, 0);
    addBox(g, w - fw * 2, h - fw * 2, d * 0.35, mat.grayDarkMatte, 0, 0, -d * 0.25);
    var innerH = h - fw * 2.4;
    var step = innerH / count;
    for (var i = 0; i < count; i++) {
      var sy = -innerH * 0.5 + (i + 0.5) * step;
      addBox(g, w - fw * 2.2, step * 0.58, d * 0.72, slatMat, 0, sy, d * 0.08, 0.42, 0, 0);
    }
    parent.add(g);
    return g;
  }

  function addDoorHandle(parent, x, y, z, ry) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    if (ry) g.rotation.y = ry;
    addChamferBox(g, 0.026, 0.095, 0.012, 0.005, mat.grayDark, 0, 0, 0);
    addBox(g, 0.014, 0.068, 0.016, mat.grayLight, 0, -0.006, 0.010);
    addCyl(g, 0.007, 0.007, 0.016, 8, mat.grayLight, 0, 0.028, 0.006, Math.PI * 0.5, 0, 0);
    parent.add(g);
    return g;
  }

  function addIsoCorner(parent, x, y, z) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    addChamferBox(g, 0.11, 0.11, 0.11, 0.012, mat.grayDark, 0, 0, 0);
    addBox(g, 0.048, 0.032, 0.114, mat.grayDarkMatte, 0, 0, 0);
    addBox(g, 0.114, 0.032, 0.048, mat.grayDarkMatte, 0, 0, 0);
    addBox(g, 0.048, 0.114, 0.048, mat.grayDarkMatte, 0, 0, 0);
    parent.add(g);
    return g;
  }

  function addCorrugatedSpan(parent, x0, x1, yMid, h, zBase, signZ, stepX, ribDepth, mPanel) {
    var span = x1 - x0;
    var n = Math.max(2, Math.floor(span / stepX));
    var dx = span / n;
    addBox(parent, span, h, 0.010, mat.graySteel, (x0 + x1) * 0.5, yMid, zBase);
    for (var i = 0; i < n; i++) {
      var rx = x0 + (i + 0.5) * dx;
      addBox(parent, dx * 0.52, h - 0.012, ribDepth, mPanel, rx, yMid, zBase + signZ * (ribDepth * 0.5 + 0.003));
    }
  }

  // =========================================================================
  // 3. SHARED LAYOUT CONSTANTS (20ft Container: 3.80 x 1.62 x 1.52)
  // =========================================================================
  var L_HALF = 1.90;
  var H_HALF = 0.81;
  var W_HALF = 0.76;
  var FLOOR_Y = -0.68;
  var ROOF_Y = 0.73;
  var RACK_XS = [-0.94, -0.46, 0.02, 0.50];
  var ROW_ZS = [-0.44, 0.44];

  // =========================================================================
  // 4. PART 1: CONTAINER SHELL (id = 'container')
  //    Base frame + Rear wall + Cutaway roof + Front cutaway frame + End doors
  // =========================================================================
  function buildContainerBase() {
    var g = new THREE.Group();
    // Main longitudinal bottom side rails
    for (var sz = -1; sz <= 1; sz += 2) {
      var zr = sz * (W_HALF - 0.035);
      addBox(g, 3.68, 0.11, 0.052, mat.graySteel, 0, -0.755, zr);
      addBox(g, 3.68, 0.018, 0.072, mat.grayDark, 0, -0.801, zr);
      addBox(g, 3.68, 0.018, 0.072, mat.grayDark, 0, -0.708, zr);
    }
    // End sill crossbeams
    for (var sx = -1; sx <= 1; sx += 2) {
      addBox(g, 0.068, 0.11, 1.38, mat.graySteel, sx * (L_HALF - 0.055), -0.755, 0);
    }
    // 11 Transverse floor crossmembers (I-beam style)
    for (var i = 0; i < 11; i++) {
      var cx = -1.55 + i * 0.31;
      addBox(g, 0.024, 0.088, 1.38, mat.grayDark, cx, -0.752, 0);
      addBox(g, 0.056, 0.012, 1.38, mat.graySteel, cx, -0.794, 0);
    }
    // Forklift pocket tunnels (2 pairs centered on X)
    var forkXs = [-0.46, 0.46];
    for (var f = 0; f < forkXs.length; f++) {
      var fx = forkXs[f];
      addBox(g, 0.22, 0.068, 1.50, mat.grayDarkMatte, fx, -0.768, 0);
      addBox(g, 0.24, 0.012, 1.52, mat.grayPanel, fx, -0.730, 0);
      addBox(g, 0.24, 0.012, 1.52, mat.grayPanel, fx, -0.804, 0);
    }
    // Anti-slip steel floor deck + central service aisle tread plate
    addBox(g, 3.66, 0.024, 1.40, mat.grayBody, 0, FLOOR_Y - 0.012, 0);
    addBox(g, 2.28, 0.006, 0.36, mat.grayPanel, -0.18, FLOOR_Y + 0.003, 0);
    for (var t = -1.16; t <= 0.80; t += 0.24) {
      addBox(g, 0.012, 0.008, 0.34, mat.grayDark, t, FLOOR_Y + 0.004, 0);
    }
    // Lower 4 ISO corner castings
    for (var cx2 = -1; cx2 <= 1; cx2 += 2) {
      for (var cz2 = -1; cz2 <= 1; cz2 += 2) {
        addIsoCorner(g, cx2 * (L_HALF - 0.055), -H_HALF + 0.055, cz2 * (W_HALF - 0.055));
      }
    }
    // Tie-down anchor lugs along bottom rails
    for (var lx = -1.40; lx <= 1.41; lx += 0.70) {
      addBolt(g, 0.008, 0.024, mat.grayLight, lx, -0.755, W_HALF - 0.008, Math.PI * 0.5, 0, 0);
      addBolt(g, 0.008, 0.024, mat.grayLight, lx, -0.755, -W_HALF + 0.008, -Math.PI * 0.5, 0, 0);
    }
    parts.push({ id: 'container', obj: g, ex: [0, -0.56, 0] });
  }

  function buildContainerRearWall() {
    var g = new THREE.Group();
    var zWall = -W_HALF + 0.032;
    // Full-length rear corrugated side wall
    addCorrugatedSpan(g, -1.78, 1.78, 0.02, 1.36, zWall, -1, 0.135, 0.024, mat.grayBody);
    // Top and bottom longitudinal header/sill trim channels
    addBox(g, 3.58, 0.052, 0.056, mat.graySteel, 0, ROOF_Y - 0.01, zWall);
    addBox(g, 3.58, 0.044, 0.056, mat.graySteel, 0, FLOOR_Y + 0.022, zWall);
    // Internal vertical structural ribs
    for (var rx = -1.35; rx <= 1.36; rx += 0.90) {
      addBox(g, 0.036, 1.36, 0.026, mat.grayDark, rx, 0.02, zWall + 0.022);
    }
    // Left-end cooling air-intake surround frame on -X end
    addBox(g, 0.060, 1.40, 0.14, mat.graySteel, -L_HALF + 0.032, 0.02, -W_HALF + 0.07);
    addBox(g, 0.060, 0.12, 1.38, mat.graySteel, -L_HALF + 0.032, ROOF_Y - 0.04, 0);
    addBox(g, 0.060, 0.10, 1.38, mat.graySteel, -L_HALF + 0.032, FLOOR_Y + 0.05, 0);
    // Rear-left & rear-right vertical corner posts
    addChamferBox(g, 0.095, 1.42, 0.095, 0.010, mat.graySteel, -L_HALF + 0.052, 0.02, -W_HALF + 0.052);
    addChamferBox(g, 0.095, 1.42, 0.095, 0.010, mat.graySteel, L_HALF - 0.052, 0.02, -W_HALF + 0.052);
    // Upper rear corner castings
    addIsoCorner(g, -L_HALF + 0.055, H_HALF - 0.055, -W_HALF + 0.055);
    addIsoCorner(g, L_HALF - 0.055, H_HALF - 0.055, -W_HALF + 0.055);
    // Rear exterior ventilation louver grille near PCS end
    addLouverPanel(g, 0.42, 0.56, 0.032, 8, mat.grayDark, mat.grayPanel, 1.50, 0.12, -W_HALF + 0.006, Math.PI);
    parts.push({ id: 'container', obj: g, ex: [0, 0, -0.90] });
  }

  function buildContainerRoof() {
    var g = new THREE.Group();
    // Perimeter top rails
    addBox(g, 3.58, 0.068, 0.062, mat.graySteel, 0, H_HALF - 0.042, -W_HALF + 0.038);
    addBox(g, 3.58, 0.068, 0.062, mat.graySteel, 0, H_HALF - 0.042, W_HALF - 0.038);
    addBox(g, 0.068, 0.068, 1.36, mat.graySteel, -L_HALF + 0.052, H_HALF - 0.042, 0);
    addBox(g, 0.068, 0.068, 1.36, mat.graySteel, L_HALF - 0.052, H_HALF - 0.042, 0);
    // Cutaway corrugated roof deck covering back half (z in [-0.71, -0.04])
    var roofZMid = -0.375;
    var roofDepth = 0.67;
    addBox(g, 3.60, 0.014, roofDepth, mat.graySteel, 0, ROOF_Y + 0.028, roofZMid);
    for (var i = 0; i < 20; i++) {
      var rx = -1.71 + i * 0.18;
      addBox(g, 0.092, 0.024, roofDepth - 0.02, mat.grayBody, rx, ROOF_Y + 0.046, roofZMid);
    }
    // Cutaway edge trim beam along z = -0.04 (shows clean architectural section)
    addBox(g, 3.60, 0.036, 0.024, mat.grayLight, 0, ROOF_Y + 0.032, -0.035);
    // Short front roof stub over cooling unit (-X) & PCS/EMS end (+X)
    addBox(g, 0.50, 0.024, 0.72, mat.grayBody, -1.56, ROOF_Y + 0.034, 0.34);
    addBox(g, 0.024, 0.036, 0.72, mat.grayLight, -1.31, ROOF_Y + 0.032, 0.34);
    // Roof transverse stiffener bows inside cutaway
    for (var bx = -1.10; bx <= 1.35; bx += 0.60) {
      addBox(g, 0.026, 0.028, roofDepth, mat.grayDark, bx, ROOF_Y + 0.012, roofZMid);
    }
    // 4 Roof lifting padeyes
    var lugXs = [-1.42, 1.42];
    for (var l = 0; l < lugXs.length; l++) {
      addChamferBox(g, 0.075, 0.038, 0.022, 0.008, mat.grayLight, lugXs[l], H_HALF + 0.010, -W_HALF + 0.042);
    }
    parts.push({ id: 'container', obj: g, ex: [0, 1.00, 0] });
  }

  function buildContainerFrontCutaway() {
    var g = new THREE.Group();
    var zFront = W_HALF - 0.032;
    // Front-left & front-right corner posts
    addChamferBox(g, 0.095, 1.42, 0.095, 0.010, mat.graySteel, -L_HALF + 0.052, 0.02, W_HALF - 0.052);
    addChamferBox(g, 0.095, 1.42, 0.095, 0.010, mat.graySteel, L_HALF - 0.052, 0.02, W_HALF - 0.052);
    // Upper front corner castings
    addIsoCorner(g, -L_HALF + 0.055, H_HALF - 0.055, W_HALF - 0.055);
    addIsoCorner(g, L_HALF - 0.055, H_HALF - 0.055, W_HALF - 0.055);
    // Short left & right cutaway corrugated side stubs (x in [-1.80,-1.44] and [1.54,1.80])
    addCorrugatedSpan(g, -1.80, -1.44, 0.02, 1.36, zFront, 1, 0.12, 0.022, mat.grayBody);
    addCorrugatedSpan(g, 1.54, 1.80, 0.02, 1.36, zFront, 1, 0.12, 0.022, mat.grayBody);
    // Vertical cutaway edge trim rails (machined section border)
    addBox(g, 0.022, 1.38, 0.054, mat.grayLight, -1.43, 0.02, zFront);
    addBox(g, 0.022, 1.38, 0.054, mat.grayLight, 1.53, 0.02, zFront);
    // Top cutaway valance & lower kick-plate along the open front span
    addBox(g, 2.98, 0.064, 0.050, mat.graySteel, 0.05, ROOF_Y - 0.012, zFront);
    addBox(g, 2.98, 0.068, 0.046, mat.graySteel, 0.05, FLOOR_Y + 0.036, zFront);
    addBox(g, 2.96, 0.016, 0.052, mat.grayLight, 0.05, FLOOR_Y + 0.074, zFront);
    // Left-front maintenance louver panel on stub
    addLouverPanel(g, 0.24, 0.42, 0.028, 6, mat.grayDark, mat.grayPanel, -1.62, 0.14, W_HALF - 0.002, 0);
    // Exterior bolts along cutaway frame
    for (var bx = -1.20; bx <= 1.30; bx += 0.50) {
      addBolt(g, 0.007, 0.018, mat.grayLight, bx, ROOF_Y - 0.012, W_HALF - 0.004, Math.PI * 0.5, 0, 0);
    }
    parts.push({ id: 'container', obj: g, ex: [0, 0, 0.94] });
  }

  function buildContainerEndDoors() {
    var g = new THREE.Group();
    var xDoor = L_HALF - 0.026;
    // Door jamb header & sill seal strips
    addBox(g, 0.044, 0.042, 1.36, mat.grayDark, xDoor, ROOF_Y - 0.018, 0);
    addBox(g, 0.044, 0.038, 1.36, mat.grayDark, xDoor, FLOOR_Y + 0.018, 0);

    // Helper to build one cargo door leaf hinged at its outer Z edge
    function makeDoorLeaf(hingeZ, dirZ, openAngle) {
      var leaf = new THREE.Group();
      leaf.position.set(xDoor, 0.02, hingeZ);
      leaf.rotation.y = openAngle;
      var wLeaf = 0.65;
      var hLeaf = 1.34;
      var zCenter = dirZ * (wLeaf * 0.5);
      // Door frame + recessed corrugated steel panel
      addBox(leaf, 0.032, hLeaf, wLeaf, mat.grayBody, 0, 0, zCenter);
      addBox(leaf, 0.038, hLeaf + 0.01, 0.028, mat.grayDarkMatte, 0, 0, dirZ * (wLeaf - 0.014));
      for (var r = -0.46; r <= 0.47; r += 0.23) {
        addBox(leaf, 0.018, 0.11, wLeaf - 0.10, mat.graySteel, 0.020, r, zCenter);
      }
      // 3 Heavy door hinges on outer edge
      for (var hy = -0.48; hy <= 0.49; hy += 0.48) {
        addBox(leaf, 0.042, 0.048, 0.082, mat.grayDark, 0.016, hy, dirZ * 0.035);
        addCyl(leaf, 0.011, 0.011, 0.068, 8, mat.grayLight, 0.026, hy, dirZ * 0.005);
      }
      // 2 Vertical cam-lock rods + cam keepers + lever handles
      var rodOffs = [0.22, 0.46];
      for (var k = 0; k < rodOffs.length; k++) {
        var rz = dirZ * rodOffs[k];
        addCyl(leaf, 0.009, 0.009, hLeaf - 0.04, 8, mat.grayLight, 0.034, 0, rz);
        // Top & bottom cam locks
        addBox(leaf, 0.024, 0.038, 0.032, mat.grayDark, 0.030, hLeaf * 0.48, rz);
        addBox(leaf, 0.024, 0.038, 0.032, mat.grayDark, 0.030, -hLeaf * 0.48, rz);
        // Guide brackets
        addBox(leaf, 0.024, 0.024, 0.034, mat.grayDark, 0.026, 0.26, rz);
        addBox(leaf, 0.024, 0.024, 0.034, mat.grayDark, 0.026, -0.26, rz);
        // Swing handle lever
        addBox(leaf, 0.016, 0.022, 0.12, mat.grayLight, 0.046, -0.14, rz + dirZ * 0.05);
      }
      // Ventilation louver on lower door half
      addLouverPanel(leaf, 0.34, 0.24, 0.024, 5, mat.grayDark, mat.grayPanel, 0.022, -0.34, zCenter, Math.PI * 0.5);
      g.add(leaf);
    }

    // Rear leaf closed (-Z), Front leaf swung open 24 deg (+Z) to showcase interior
    makeDoorLeaf(-0.665, 1, 0);
    makeDoorLeaf(0.665, -1, 0.42);
    parts.push({ id: 'container', obj: g, ex: [1.14, 0, 0] });
  }

  // =========================================================================
  // 5. PART 2: BATTERY RACKS (id = 'rack')
  //    2 parallel rows x 4 racks, 5 battery module packs per rack + 1 pulled module
  // =========================================================================
  function addBatteryModule(parent, cx, cy, cz, faceSignZ) {
    var mw = 0.378;
    var mh = 0.148;
    var md = 0.388;
    // Main aluminum pack housing + top cooling/ventilation ribs
    addChamferBox(parent, mw, mh, md, 0.008, mat.grayPanel, cx, cy, cz);
    addBox(parent, mw - 0.024, 0.010, md - 0.028, mat.graySteel, cx, cy + mh * 0.5 + 0.003, cz);
    // Front aisle-facing faceplate bezel
    var zFace = cz + faceSignZ * (md * 0.5 + 0.006);
    addBox(parent, mw - 0.012, mh - 0.012, 0.012, mat.grayBody, cx, cy, zFace);
    // Recessed front ventilation slot & status strip
    addBox(parent, 0.14, 0.022, 0.008, mat.grayDarkMatte, cx, cy + 0.036, zFace + faceSignZ * 0.005);
    addBox(parent, 0.14, 0.008, 0.008, mat.insul, cx, cy + 0.012, zFace + faceSignZ * 0.005);
    // Left & right stainless pull handles
    for (var hx = -1; hx <= 1; hx += 2) {
      var px = cx + hx * 0.152;
      addBox(parent, 0.012, 0.072, 0.008, mat.grayLight, px, cy, zFace + faceSignZ * 0.018);
      addBox(parent, 0.012, 0.012, 0.018, mat.grayDark, px, cy + 0.030, zFace + faceSignZ * 0.010);
      addBox(parent, 0.012, 0.012, 0.018, mat.grayDark, px, cy - 0.030, zFace + faceSignZ * 0.010);
    }
    // Positive & negative HV copper terminals with beige insulating boots
    for (var tx = -1; tx <= 1; tx += 2) {
      var lx = cx + tx * 0.056;
      addCyl(parent, 0.013, 0.013, 0.018, 8, mat.insul, lx, cy - 0.026, zFace + faceSignZ * 0.010, Math.PI * 0.5, 0, 0);
      addCyl(parent, 0.008, 0.008, 0.024, 8, mat.copper, lx, cy - 0.026, zFace + faceSignZ * 0.016, Math.PI * 0.5, 0, 0);
    }
    // Liquid-cooling quick-disconnect ports (bottom-left of front face)
    addCyl(parent, 0.009, 0.009, 0.020, 8, mat.grayLight, cx - 0.112, cy - 0.044, zFace + faceSignZ * 0.010, Math.PI * 0.5, 0, 0);
    addCyl(parent, 0.009, 0.009, 0.020, 8, mat.grayLight, cx - 0.112, cy + 0.044, zFace + faceSignZ * 0.010, Math.PI * 0.5, 0, 0);
  }

  function addSingleRackFrame(parent, rx, rz, faceSignZ, skipSlotIdx) {
    var rw = 0.436;
    var rd = 0.436;
    var yBot = FLOOR_Y + 0.01;
    var yTop = 0.44;
    var rh = yTop - yBot;
    var yMid = (yBot + yTop) * 0.5;

    // Base plinth frame + 4 leveling feet
    addBox(parent, rw, 0.042, rd, mat.grayDark, rx, yBot + 0.021, rz);
    for (var fx = -1; fx <= 1; fx += 2) {
      for (var fz = -1; fz <= 1; fz += 2) {
        addCyl(parent, 0.016, 0.020, 0.014, 8, mat.grayLight, rx + fx * (rw * 0.42), yBot + 0.007, rz + fz * (rd * 0.42));
      }
    }
    // 4 Vertical corner uprights (C-channel posts)
    for (var ux = -1; ux <= 1; ux += 2) {
      for (var uz = -1; uz <= 1; uz += 2) {
        addBox(parent, 0.026, rh, 0.026, mat.graySteel, rx + ux * (rw * 0.5 - 0.013), yMid, rz + uz * (rd * 0.5 - 0.013));
      }
    }
    // Top cap frame & rear cross-braces
    addBox(parent, rw, 0.026, rd, mat.graySteel, rx, yTop - 0.013, rz);
    var zBack = rz - faceSignZ * (rd * 0.5 - 0.010);
    addBox(parent, rw - 0.04, 0.024, 0.012, mat.grayDark, rx, yMid + 0.22, zBack);
    addBox(parent, rw - 0.04, 0.024, 0.012, mat.grayDark, rx, yMid - 0.22, zBack);

    // 5 Module shelf rails + 5 stacked battery modules
    for (var m = 0; m < 5; m++) {
      var my = -0.535 + m * 0.186;
      // Left & right support shelf angles
      addBox(parent, 0.018, 0.016, rd - 0.04, mat.grayDark, rx - rw * 0.5 + 0.022, my - 0.082, rz);
      addBox(parent, 0.018, 0.016, rd - 0.04, mat.grayDark, rx + rw * 0.5 - 0.022, my - 0.082, rz);
      if (m !== skipSlotIdx) {
        addBatteryModule(parent, rx, my, rz, faceSignZ);
      }
    }

    // Vertical HV copper series busbar on rack aisle edge with beige standoffs
    var bx = rx + 0.184;
    var bz = rz + faceSignZ * (rd * 0.5 + 0.008);
    addBox(parent, 0.014, 0.88, 0.008, mat.copper, bx, -0.14, bz);
    for (var sy = -0.52; sy <= 0.25; sy += 0.38) {
      addBox(parent, 0.026, 0.022, 0.016, mat.insul, bx, sy, bz - faceSignZ * 0.004);
    }
  }

  function buildBatteryRacks() {
    // Rear row (-Z, facing +Z aisle)
    var gRear = new THREE.Group();
    for (var i = 0; i < RACK_XS.length; i++) {
      addSingleRackFrame(gRear, RACK_XS[i], ROW_ZS[0], 1, -1);
    }
    parts.push({ id: 'rack', obj: gRear, ex: [-0.06, 0, -0.44] });

    // Front row (+Z, facing -Z aisle; rack #2 slot 2 extracted separately for showcase)
    var gFront = new THREE.Group();
    for (var j = 0; j < RACK_XS.length; j++) {
      addSingleRackFrame(gFront, RACK_XS[j], ROW_ZS[1], -1, j === 1 ? 2 : -1);
    }
    parts.push({ id: 'rack', obj: gFront, ex: [-0.06, 0, 0.44] });

    // Showcase extracted battery module (from Front Row rack #2, middle slot)
    var gMod = new THREE.Group();
    addBatteryModule(gMod, RACK_XS[1], -0.535 + 2 * 0.186, ROW_ZS[1], -1);
    parts.push({ id: 'rack', obj: gMod, ex: [-0.06, 0.04, 0.78] });
  }

  // =========================================================================
  // 6. PART 3: BATTERY MANAGEMENT SYSTEM (id = 'bms')
  //    8 Rack-top BMU control boxes + Master BCU bridge hub + data harness
  // =========================================================================
  function addRackBmuBox(parent, rx, rz, faceSignZ) {
    var yMid = 0.502;
    var bw = 0.36;
    var bh = 0.104;
    var bd = 0.34;
    // Chamfered aluminum BMU enclosure + mounting feet
    addChamferBox(parent, bw, bh, bd, 0.009, mat.grayPanel, rx, yMid, rz);
    addBox(parent, bw + 0.032, 0.010, bd - 0.04, mat.grayDark, rx, yMid - bh * 0.5 + 0.005, rz);
    // Top heatsink fins
    for (var fx = -0.12; fx <= 0.121; fx += 0.048) {
      addBox(parent, 0.012, 0.014, bd - 0.06, mat.graySteel, rx + fx, yMid + bh * 0.5 + 0.006, rz);
    }
    // Front aisle-facing interface faceplate
    var zFace = rz + faceSignZ * (bd * 0.5 + 0.005);
    addBox(parent, bw - 0.024, bh - 0.018, 0.010, mat.grayDark, rx, yMid, zFace);
    // 4 Status indicator LED bezels (metallic light gray)
    for (var l = 0; l < 4; l++) {
      var lx = rx - 0.115 + l * 0.028;
      addCyl(parent, 0.007, 0.007, 0.010, 8, mat.grayLight, lx, yMid + 0.018, zFace + faceSignZ * 0.005, Math.PI * 0.5, 0, 0);
    }
    // CAN / daisy-chain circular aviation connectors (2 ports)
    for (var c = 0; c < 2; c++) {
      var cx = rx + 0.035 + c * 0.044;
      addCyl(parent, 0.012, 0.012, 0.018, 10, mat.grayLight, cx, yMid - 0.010, zFace + faceSignZ * 0.008, Math.PI * 0.5, 0, 0);
      addCyl(parent, 0.007, 0.007, 0.022, 8, mat.copper, cx, yMid - 0.010, zFace + faceSignZ * 0.012, Math.PI * 0.5, 0, 0);
    }
    // Manual Service Disconnect (MSD) insulated plug on right side
    addChamferBox(parent, 0.042, 0.052, 0.022, 0.005, mat.insul, rx + 0.128, yMid, zFace + faceSignZ * 0.010);
    addBox(parent, 0.016, 0.032, 0.028, mat.grayDark, rx + 0.128, yMid, zFace + faceSignZ * 0.014);
    // 4 corner fastening bolts on front bezel
    for (var bx = -1; bx <= 1; bx += 2) {
      for (var by = -1; by <= 1; by += 2) {
        addBolt(parent, 0.004, 0.010, mat.grayLight, rx + bx * 0.156, yMid + by * 0.034, zFace + faceSignZ * 0.004, faceSignZ * Math.PI * 0.5, 0, 0);
      }
    }
  }

  function buildBmsSystem() {
    // Rear row BMUs
    var gRear = new THREE.Group();
    for (var i = 0; i < RACK_XS.length; i++) {
      addRackBmuBox(gRear, RACK_XS[i], ROW_ZS[0], 1);
    }
    // Longitudinal CAN daisy-chain trunk cable linking rear BMUs
    addTube(gRear, [
      new THREE.Vector3(RACK_XS[0], 0.50, -0.24),
      new THREE.Vector3(RACK_XS[1], 0.50, -0.24),
      new THREE.Vector3(RACK_XS[2], 0.50, -0.24),
      new THREE.Vector3(RACK_XS[3], 0.50, -0.24)
    ], 0.008, 16, 8, mat.insul);
    parts.push({ id: 'bms', obj: gRear, ex: [-0.06, 0.42, -0.44] });

    // Front row BMUs
    var gFront = new THREE.Group();
    for (var j = 0; j < RACK_XS.length; j++) {
      addRackBmuBox(gFront, RACK_XS[j], ROW_ZS[1], -1);
    }
    addTube(gFront, [
      new THREE.Vector3(RACK_XS[0], 0.50, 0.24),
      new THREE.Vector3(RACK_XS[1], 0.50, 0.24),
      new THREE.Vector3(RACK_XS[2], 0.50, 0.24),
      new THREE.Vector3(RACK_XS[3], 0.50, 0.24)
    ], 0.008, 16, 8, mat.insul);
    parts.push({ id: 'bms', obj: gFront, ex: [-0.06, 0.42, 0.44] });

    // Master BCU / BMS Bridge Hub spanning central aisle at x = +0.50
    var gHub = new THREE.Group();
    var hx = 0.50;
    var hy = 0.505;
    addBox(gHub, 0.22, 0.016, 0.44, mat.grayDark, hx, hy - 0.048, 0);
    addChamferBox(gHub, 0.20, 0.094, 0.30, 0.008, mat.grayBody, hx, hy, 0);
    // Display & diagnostic port strip on +X side of hub
    addBox(gHub, 0.012, 0.056, 0.18, mat.grayDarkMatte, hx + 0.102, hy, 0);
    for (var d = -0.06; d <= 0.061; d += 0.04) {
      addCyl(gHub, 0.008, 0.008, 0.014, 8, mat.grayLight, hx + 0.106, hy + 0.012, d, 0, 0, Math.PI * 0.5);
      addCyl(gHub, 0.006, 0.006, 0.016, 8, mat.copper, hx + 0.106, hy - 0.014, d, 0, 0, Math.PI * 0.5);
    }
    // Cross-aisle armored harness tubes to combiner & EMS
    addTube(gHub, [
      new THREE.Vector3(hx + 0.10, hy, -0.08),
      new THREE.Vector3(0.72, hy + 0.01, -0.14),
      new THREE.Vector3(0.84, hy - 0.02, -0.22)
    ], 0.009, 12, 8, mat.copper);
    addTube(gHub, [
      new THREE.Vector3(hx + 0.10, hy, 0.08),
      new THREE.Vector3(0.78, hy + 0.02, 0.18),
      new THREE.Vector3(1.18, hy + 0.02, 0.32),
      new THREE.Vector3(1.36, 0.46, 0.38)
    ], 0.009, 16, 8, mat.insul);
    parts.push({ id: 'bms', obj: gHub, ex: [-0.06, 0.54, 0] });
  }

  // =========================================================================
  // 7. PART 4: LIQUID COOLING UNIT & PIPING (id = 'cool')
  //    Chiller cabinet + dual axial fans + condenser coil + rack coolant headers
  // =========================================================================
  function addAxialFan(parent, x, y, z, radius) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    // Cylindrical shroud ring
    addMesh(g, new THREE.TorusGeometry(radius, 0.016, 8, 16), mat.grayDark, 0, 0, 0, 0, Math.PI * 0.5, 0);
    // Motor hub
    addCyl(g, radius * 0.26, radius * 0.26, 0.056, 12, mat.graySteel, 0.01, 0, 0, 0, 0, Math.PI * 0.5);
    // 6 pitched impeller blades
    for (var b = 0; b < 6; b++) {
      var ang = (b / 6) * Math.PI * 2;
      var blade = new THREE.Group();
      blade.rotation.x = ang;
      addBox(blade, 0.010, radius * 0.66, 0.056, mat.grayPanel, 0.004, radius * 0.56, 0, 0, 0.36, 0);
      g.add(blade);
    }
    // Protective concentric grille rings on -X outer face
    addMesh(g, new THREE.TorusGeometry(radius * 0.88, 0.005, 6, 16), mat.grayLight, -0.026, 0, 0, 0, Math.PI * 0.5, 0);
    addMesh(g, new THREE.TorusGeometry(radius * 0.54, 0.005, 6, 14), mat.grayLight, -0.026, 0, 0, 0, Math.PI * 0.5, 0);
    // 4 radial grille struts
    addBox(g, 0.008, radius * 1.92, 0.008, mat.grayLight, -0.026, 0, 0);
    addBox(g, 0.008, 0.008, radius * 1.92, mat.grayLight, -0.026, 0, 0);
    parent.add(g);
    return g;
  }

  function buildLiquidCooling() {
    var gUnit = new THREE.Group();
    var ux = -1.53;
    // Heavy steel skid base + 4 rubber-insulated vibration mounts
    addBox(gUnit, 0.48, 0.052, 1.28, mat.grayDark, ux, FLOOR_Y + 0.026, 0);
    for (var vx = -1; vx <= 1; vx += 2) {
      for (var vz = -1; vz <= 1; vz += 2) {
        addCyl(gUnit, 0.022, 0.022, 0.020, 8, mat.insul, ux + vx * 0.19, FLOOR_Y + 0.010, vz * 0.56);
      }
    }
    // Main chiller structural frame (corner posts + mid deck + top cover)
    for (var px = -1; px <= 1; px += 2) {
      for (var pz = -1; pz <= 1; pz += 2) {
        addBox(gUnit, 0.032, 1.24, 0.032, mat.graySteel, ux + px * 0.22, -0.01, pz * 0.61);
      }
    }
    addBox(gUnit, 0.48, 0.026, 1.26, mat.graySteel, ux, 0.60, 0);
    addBox(gUnit, 0.46, 0.022, 1.22, mat.grayDark, ux, -0.02, 0);
    // Back (-Z) and right (+X) enclosure panels
    addBox(gUnit, 0.46, 1.20, 0.018, mat.grayBody, ux, -0.01, -0.61);
    addBox(gUnit, 0.018, 1.20, 1.22, mat.grayBody, ux + 0.225, -0.01, 0);
    // Front (+Z) upper louver & lower access door (cutaway partially to show internals)
    addLouverPanel(gUnit, 0.36, 0.46, 0.026, 7, mat.grayDark, mat.grayPanel, ux, 0.28, 0.61, 0);

    // Upper condenser bay: 2 large axial exhaust fans facing -X
    addAxialFan(gUnit, ux - 0.21, 0.30, -0.30, 0.22);
    addAxialFan(gUnit, ux - 0.21, 0.30, 0.30, 0.22);

    // Angled finned copper condenser heat-exchanger coil inside upper bay
    var nFins = 14;
    for (var fi = 0; fi < nFins; fi++) {
      var fz = -0.50 + (1.00 * fi) / (nFins - 1);
      addBox(gUnit, 0.16, 0.50, 0.008, mat.grayLight, ux + 0.06, 0.30, fz);
    }
    for (var cy = 0.10; cy <= 0.50; cy += 0.10) {
      addCyl(gUnit, 0.012, 0.012, 1.06, 8, mat.copper, ux + 0.06, cy, 0, Math.PI * 0.5, 0, 0);
      addMesh(gUnit, new THREE.TorusGeometry(0.024, 0.009, 6, 10, Math.PI), mat.copper, ux + 0.06, cy + 0.024, 0.53, 0, Math.PI * 0.5, 0);
    }

    // Lower hydraulic & compressor bay (visible from +Z cutaway)
    // Hermetic scroll compressor cylinder
    addCyl(gUnit, 0.095, 0.095, 0.34, 14, mat.grayDark, ux - 0.04, -0.42, -0.34);
    addCyl(gUnit, 0.088, 0.095, 0.05, 14, mat.graySteel, ux - 0.04, -0.23, -0.34);
    addBox(gUnit, 0.072, 0.092, 0.042, mat.grayPanel, ux - 0.04, -0.36, -0.23);
    // Stainless coolant expansion tank (vertical cylindrical vessel)
    addCyl(gUnit, 0.082, 0.082, 0.40, 14, mat.grayLight, ux + 0.02, -0.38, 0.34);
    addMesh(gUnit, new THREE.SphereGeometry(0.082, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), mat.grayLight, ux + 0.02, -0.18, 0.34);
    // Circulation pump + motor fins + flanged volute
    addCyl(gUnit, 0.058, 0.058, 0.18, 12, mat.graySteel, ux - 0.06, -0.48, 0.02, 0, 0, Math.PI * 0.5);
    addCyl(gUnit, 0.072, 0.072, 0.052, 12, mat.grayBody, ux + 0.06, -0.48, 0.02, 0, 0, Math.PI * 0.5);
    addCyl(gUnit, 0.024, 0.024, 0.08, 10, mat.copper, ux + 0.06, -0.39, 0.02);
    // Brazed plate heat exchanger (BPHE) block
    addChamferBox(gUnit, 0.10, 0.28, 0.14, 0.008, mat.grayPanel, ux + 0.08, -0.34, -0.14);
    for (var py = -0.44; py <= -0.24; py += 0.05) {
      addBox(gUnit, 0.106, 0.006, 0.146, mat.copper, ux + 0.08, py, -0.14);
    }
    // Pressure gauge & manual isolation valve on front service manifold
    addCyl(gUnit, 0.026, 0.026, 0.016, 12, mat.grayLight, ux + 0.02, -0.12, 0.44, Math.PI * 0.5, 0, 0);
    addCyl(gUnit, 0.020, 0.020, 0.018, 12, mat.grayDarkMatte, ux + 0.02, -0.12, 0.444, Math.PI * 0.5, 0, 0);

    parts.push({ id: 'cool', obj: gUnit, ex: [-1.06, 0, 0] });

    // Coolant Supply & Return Header Pipes extending along central aisle to all 8 racks
    var gPipes = new THREE.Group();
    var ySup = -0.638;
    var yRet = -0.596;
    var zSup = -0.068;
    var zRet = 0.068;
    // Main longitudinal headers from chiller outlet (x = -1.29) to rack 4 (x = +0.52)
    addCyl(gPipes, 0.018, 0.018, 1.84, 10, mat.grayLight, -0.37, ySup, zSup, 0, 0, Math.PI * 0.5);
    addCyl(gPipes, 0.018, 0.018, 1.84, 10, mat.grayPanel, -0.37, yRet, zRet, 0, 0, Math.PI * 0.5);
    // Insulated pipe collar clamps & flanged chiller joints
    addPipeFlange(gPipes, 0.018, -1.27, ySup, zSup, 'x');
    addPipeFlange(gPipes, 0.018, -1.27, yRet, zRet, 'x');
    for (var cx = -1.06; cx <= 0.48; cx += 0.48) {
      addBox(gPipes, 0.024, 0.068, 0.21, mat.grayDark, cx, -0.625, 0);
    }
    // Branch tees + vertical rack coolant risers along aisle face of each rack
    for (var ri = 0; ri < RACK_XS.length; ri++) {
      var rx = RACK_XS[ri] - 0.112;
      for (var sz = -1; sz <= 1; sz += 2) {
        var zRiser = sz * 0.205;
        // Horizontal floor stub from header to riser
        addCyl(gPipes, 0.011, 0.011, 0.14, 8, mat.copper, rx, ySup, sz * 0.135, Math.PI * 0.5, 0, 0);
        // Vertical riser manifold alongside rack module quick-connects
        addCyl(gPipes, 0.011, 0.011, 0.94, 8, mat.grayLight, rx, -0.16, zRiser);
        addPipeFlange(gPipes, 0.011, rx, -0.56, zRiser, 'y');
        // 5 short horizontal quick-connect stubs to the 5 modules
        for (var m = 0; m < 5; m++) {
          var my = -0.535 + m * 0.186 - 0.044;
          addCyl(gPipes, 0.007, 0.007, 0.036, 8, mat.copper, rx, my, zRiser + sz * 0.018, Math.PI * 0.5, 0, 0);
        }
      }
    }
    parts.push({ id: 'cool', obj: gPipes, ex: [-0.36, -0.26, 0] });
  }

  // =========================================================================
  // 8. PART 5: FIRE SUPPRESSION SYSTEM (id = 'fire')
  //    Overhead gas cylinders (with THE ONLY vermilion part: valve head),
  //    nozzle pipe network, and ceiling smoke/thermal detectors
  // =========================================================================
  function makeGasCylinderGeom(r, bodyLen) {
    var pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(r * 0.85, 0.0),
      new THREE.Vector2(r, 0.020),
      new THREE.Vector2(r, bodyLen),
      new THREE.Vector2(r * 0.88, bodyLen + 0.038),
      new THREE.Vector2(r * 0.38, bodyLen + 0.068),
      new THREE.Vector2(r * 0.34, bodyLen + 0.090),
      new THREE.Vector2(0.0, bodyLen + 0.090)
    ];
    return new THREE.LatheGeometry(pts, 14);
  }

  function buildFireSystem() {
    var g = new THREE.Group();
    var cylGeom = makeGasCylinderGeom(0.050, 0.36);

    // Dual horizontal fire-suppression gas cylinders mounted in upper-left rear bay
    var cylZs = [-0.46, -0.32];
    var xBase = -1.16;
    var yCyl = 0.648;
    // Steel cradle frame & wall/ceiling suspension straps
    addBox(g, 0.44, 0.016, 0.28, mat.grayDark, xBase + 0.22, yCyl + 0.056, -0.39);
    for (var i = 0; i < cylZs.length; i++) {
      var cz = cylZs[i];
      // Horizontal pressurized cylinder (rotated so neck points +X)
      addMesh(g, cylGeom, mat.grayBody, xBase, yCyl, cz, 0, 0, -Math.PI * 0.5);
      // 2 Mounting band clamps per cylinder
      addMesh(g, new THREE.TorusGeometry(0.052, 0.006, 6, 14), mat.grayDark, xBase + 0.11, yCyl, cz, 0, Math.PI * 0.5, 0);
      addMesh(g, new THREE.TorusGeometry(0.052, 0.006, 6, 14), mat.grayDark, xBase + 0.30, yCyl, cz, 0, Math.PI * 0.5, 0);
      // Valve head at neck (x = xBase + 0.465):
      // Primary cylinder (i === 1, front-most) gets THE SINGLE VERMILION MATERIAL in the entire file!
      if (i === 1) {
        addCyl(g, 0.022, 0.022, 0.044, 12, mat.vermilion, xBase + 0.470, yCyl, cz, 0, 0, Math.PI * 0.5);
      } else {
        addCyl(g, 0.022, 0.022, 0.044, 12, mat.copper, xBase + 0.470, yCyl, cz, 0, 0, Math.PI * 0.5);
      }
      // Pressure gauge dial on top of valve neck
      addCyl(g, 0.014, 0.014, 0.010, 10, mat.grayLight, xBase + 0.470, yCyl + 0.028, cz);
    }

    // Discharge collector manifold joining both cylinder valves into central overhead pipe
    addBox(g, 0.036, 0.036, 0.22, mat.copper, -0.64, yCyl, -0.39);
    addTube(g, [
      new THREE.Vector3(-0.62, yCyl, -0.39),
      new THREE.Vector3(-0.56, 0.678, -0.22),
      new THREE.Vector3(-0.52, 0.678, 0.0)
    ], 0.013, 14, 8, mat.grayLight);

    // Main central ceiling distribution header (z = 0, y = 0.678, x in [-0.52, +1.54])
    addCyl(g, 0.013, 0.013, 2.08, 10, mat.grayLight, 0.51, 0.678, 0, 0, 0, Math.PI * 0.5);

    // 4 Transverse nozzle branches + flanged discharge nozzles
    var branchXs = [-0.46, 0.26, 0.98, 1.50];
    for (var b = 0; b < branchXs.length; b++) {
      var bx = branchXs[b];
      // T-fitting on main header
      addCyl(g, 0.018, 0.018, 0.042, 8, mat.grayDark, bx, 0.678, 0, 0, 0, Math.PI * 0.5);
      // Cross branch pipe
      addCyl(g, 0.009, 0.009, 0.66, 8, mat.grayPanel, bx, 0.678, 0, Math.PI * 0.5, 0, 0);
      // 2 Spray nozzle heads at z = ±0.32
      for (var nz = -1; nz <= 1; nz += 2) {
        var zNoz = nz * 0.32;
        addCyl(g, 0.016, 0.016, 0.016, 8, mat.grayDark, bx, 0.672, zNoz);
        addCyl(g, 0.008, 0.018, 0.026, 10, mat.copper, bx, 0.652, zNoz);
        addCyl(g, 0.022, 0.022, 0.006, 10, mat.grayLight, bx, 0.638, zNoz);
      }
    }

    // 4 Ceiling-mounted smoke & thermal detectors along rear roof line (z = -0.36, y = 0.692)
    var detXs = [-0.90, -0.18, 0.52, 1.38];
    for (var d = 0; d < detXs.length; d++) {
      var dx = detXs[d];
      addCyl(g, 0.042, 0.042, 0.012, 12, mat.grayLight, dx, 0.698, -0.36);
      addCyl(g, 0.032, 0.036, 0.018, 12, mat.grayDark, dx, 0.684, -0.36);
      addCyl(g, 0.026, 0.022, 0.010, 12, mat.grayPanel, dx, 0.670, -0.36);
    }

    parts.push({ id: 'fire', obj: g, ex: [0, 0.78, -0.10] });
  }

  // =========================================================================
  // 9. PART 6: HIGH-VOLTAGE BOX & COMBINER CABINET (id = 'combiner')
  //    HV combiner enclosure, copper busbars, breakers, fuses, outgoing busbar bridge
  // =========================================================================
  function buildCombinerCabinet() {
    var g = new THREE.Group();
    var cx = 1.02;
    var cz = -0.36;
    var cw = 0.38;
    var ch = 1.22;
    var cd = 0.58;
    var yMid = FLOOR_Y + ch * 0.5 + 0.01;

    // Base plinth + structural frame (open front +Z cutaway to expose internal HV busbars)
    addBox(g, cw, 0.056, cd, mat.grayDark, cx, FLOOR_Y + 0.038, cz);
    addBox(g, cw, 0.026, cd, mat.graySteel, cx, yMid + ch * 0.5 - 0.013, cz);
    // Back plate (-Z) and left/right side panels (with busbar pass-through cutouts)
    addBox(g, cw, ch - 0.06, 0.018, mat.grayBody, cx, yMid, cz - cd * 0.5 + 0.009);
    addBox(g, 0.018, ch - 0.06, cd - 0.02, mat.graySteel, cx - cw * 0.5 + 0.009, yMid, cz);
    addBox(g, 0.018, ch - 0.06, cd - 0.02, mat.graySteel, cx + cw * 0.5 - 0.009, yMid, cz);
    // Front perimeter door frame (left/right/top/bottom rails, open center window)
    var zFront = cz + cd * 0.5 - 0.010;
    addBox(g, 0.028, ch - 0.06, 0.020, mat.grayPanel, cx - cw * 0.5 + 0.014, yMid, zFront);
    addBox(g, 0.028, ch - 0.06, 0.020, mat.grayPanel, cx + cw * 0.5 - 0.014, yMid, zFront);
    addBox(g, cw, 0.044, 0.022, mat.grayPanel, cx, yMid + ch * 0.5 - 0.032, zFront);
    addDoorHandle(g, cx + cw * 0.5 - 0.016, 0.04, zFront + 0.014, 0);

    // Internal back mounting pan + horizontal beige insulating busbar supports
    addBox(g, cw - 0.048, ch - 0.14, 0.014, mat.grayPanel, cx, yMid, cz - cd * 0.5 + 0.036);
    var standYs = [0.34, 0.12, -0.14, -0.38];
    for (var s = 0; s < standYs.length; s++) {
      addBox(g, cw - 0.06, 0.024, 0.044, mat.insul, cx, standYs[s], cz - 0.18);
    }

    // Main vertical Positive & Negative DC Copper Busbars inside cabinet
    addBox(g, 0.036, 0.88, 0.014, mat.copper, cx - 0.075, -0.02, cz - 0.12);
    addBox(g, 0.036, 0.88, 0.014, mat.copper, cx + 0.075, -0.02, cz - 0.12);
    // Copper cross-feeder busbars + bolts
    for (var by = -0.34; by <= 0.30; by += 0.21) {
      addBox(g, 0.24, 0.024, 0.012, mat.copper, cx, by, cz - 0.08);
      addBolt(g, 0.006, 0.016, mat.grayLight, cx - 0.075, by, cz - 0.07, Math.PI * 0.5, 0, 0);
      addBolt(g, 0.006, 0.016, mat.grayLight, cx + 0.075, by, cz - 0.07, Math.PI * 0.5, 0, 0);
    }

    // 4 Rack-feeder DC Circuit Breakers / Contactors (upper-mid row)
    for (var b = 0; b < 4; b++) {
      var bx = cx - 0.114 + b * 0.076;
      addChamferBox(g, 0.062, 0.135, 0.092, 0.006, mat.grayDark, bx, 0.24, cz + 0.04);
      addBox(g, 0.022, 0.034, 0.024, mat.grayLight, bx, 0.24, cz + 0.095);
      addBox(g, 0.048, 0.014, 0.016, mat.insul, bx, 0.312, cz + 0.04);
    }

    // Main HV DC Isolator + 4 Cylindrical HRC Fuses (lower-mid row)
    addChamferBox(g, 0.14, 0.16, 0.10, 0.008, mat.grayDark, cx - 0.06, -0.04, cz + 0.05);
    addCyl(g, 0.024, 0.024, 0.036, 10, mat.grayLight, cx - 0.06, -0.04, cz + 0.115, Math.PI * 0.5, 0, 0);
    for (var f = 0; f < 3; f++) {
      var fx = cx + 0.045 + f * 0.046;
      addCyl(g, 0.015, 0.015, 0.11, 10, mat.insul, fx, -0.04, cz + 0.05);
      addCyl(g, 0.017, 0.017, 0.022, 10, mat.copper, fx, 0.018, cz + 0.05);
      addCyl(g, 0.017, 0.017, 0.022, 10, mat.copper, fx, -0.098, cz + 0.05);
    }

    // Surge Protection Device (SPD) & Shunt block at bottom
    addBox(g, 0.24, 0.095, 0.072, mat.grayBody, cx, -0.32, cz + 0.06);
    addBox(g, 0.18, 0.028, 0.016, mat.copper, cx, -0.44, cz + 0.04);

    // Outgoing HV Copper Busbar Bridge exiting +X into PCS cabinet (x = 1.21..1.31)
    var outYs = [0.18, 0.02];
    for (var o = 0; o < outYs.length; o++) {
      addBox(g, 0.14, 0.034, 0.014, mat.copper, cx + cw * 0.5 + 0.04, outYs[o], cz - 0.04);
      addChamferBox(g, 0.028, 0.056, 0.046, 0.006, mat.insul, cx + cw * 0.5 + 0.006, outYs[o], cz - 0.04);
    }
    // Incoming DC collector busbars from battery racks (-X side, x = 0.72..0.83)
    for (var n = 0; n < 2; n++) {
      var ny = -0.10 + n * 0.16;
      addBox(g, 0.12, 0.028, 0.012, mat.copper, cx - cw * 0.5 - 0.04, ny, cz - 0.08);
      addChamferBox(g, 0.026, 0.048, 0.042, 0.006, mat.insul, cx - cw * 0.5 - 0.006, ny, cz - 0.08);
    }

    parts.push({ id: 'combiner', obj: g, ex: [0.36, 0, -0.48] });
  }

  // =========================================================================
  // 10. PART 7: POWER CONVERSION SYSTEM (id = 'pcs')
  //     End-mounted inverter cabinet: heatsink fins, louvers, door handle, AC coils
  // =========================================================================
  function buildPcsCabinet() {
    var g = new THREE.Group();
    var px = 1.54;
    var pz = -0.29;
    var pw = 0.46;
    var ph = 1.24;
    var pd = 0.72;
    var yMid = FLOOR_Y + ph * 0.5 + 0.01;

    // Base plinth with cable entry slot
    addBox(g, pw, 0.062, pd, mat.grayDark, px, FLOOR_Y + 0.041, pz);
    // Main cabinet body (slightly recessed +Z face for cutaway power-stage view)
    addChamferBox(g, pw, ph - 0.06, pd - 0.02, 0.010, mat.graySteel, px, yMid + 0.02, pz);
    // Top roof hood with exhaust vent slots + 4 lifting eye bolts
    addBox(g, pw - 0.02, 0.036, pd - 0.04, mat.grayDark, px, yMid + ph * 0.5 + 0.006, pz);
    for (var lx = -1; lx <= 1; lx += 2) {
      for (var lz = -1; lz <= 1; lz += 2) {
        addMesh(g, new THREE.TorusGeometry(0.016, 0.005, 6, 10), mat.grayLight, px + lx * 0.18, yMid + ph * 0.5 + 0.034, pz + lz * 0.28);
      }
    }

    // Right (+X) service door facing container end doors
    var xFace = px + pw * 0.5 + 0.008;
    addChamferBox(g, 0.018, ph - 0.10, pd - 0.06, 0.006, mat.grayBody, xFace, yMid + 0.02, pz);
    // Upper & lower cooling intake/exhaust louver grilles on +X door
    addLouverPanel(g, 0.52, 0.34, 0.024, 7, mat.grayDark, mat.grayPanel, xFace + 0.008, 0.28, pz, Math.PI * 0.5);
    addLouverPanel(g, 0.52, 0.30, 0.024, 6, mat.grayDark, mat.grayPanel, xFace + 0.008, -0.34, pz, Math.PI * 0.5);
    // Mid-height HMI status strip + door swing handle + 3 hinges
    addBox(g, 0.014, 0.12, 0.22, mat.grayDarkMatte, xFace + 0.008, -0.02, pz - 0.14);
    addBox(g, 0.016, 0.135, 0.235, mat.grayLight, xFace + 0.005, -0.02, pz - 0.14);
    addDoorHandle(g, xFace + 0.012, -0.02, pz + 0.24, Math.PI * 0.5);
    for (var hy = -0.44; hy <= 0.45; hy += 0.44) {
      addCyl(g, 0.009, 0.009, 0.044, 8, mat.grayLight, xFace + 0.008, hy, pz - pd * 0.5 + 0.028);
    }

    // Front (+Z) cutaway bay showing internal IGBT heatsinks, DC-link caps & AC copper inductors
    var zFront = pz + pd * 0.5;
    addBox(g, pw - 0.06, ph - 0.14, 0.024, mat.grayDarkMatte, px, yMid + 0.02, zFront - 0.008);
    // Upper IGBT power module heatsink fin stack (10 vertical aluminum fins)
    for (var fi = 0; fi < 10; fi++) {
      var fx = px - 0.16 + (0.32 * fi) / 9;
      addBox(g, 0.010, 0.34, 0.075, mat.grayLight, fx, 0.28, zFront + 0.012);
    }
    addBox(g, 0.36, 0.024, 0.082, mat.copper, px, 0.46, zFront + 0.012);
    // Mid-height row of 4 DC-link film capacitor cylinders
    for (var ci = 0; ci < 4; ci++) {
      var capX = px - 0.135 + ci * 0.090;
      addCyl(g, 0.032, 0.032, 0.14, 10, mat.grayPanel, capX, -0.02, zFront + 0.012);
      addCyl(g, 0.034, 0.034, 0.014, 10, mat.insul, capX, 0.052, zFront + 0.012);
    }
    // Lower 3-phase AC filter copper inductors + 3-phase copper busbar terminals
    for (var ai = 0; ai < 3; ai++) {
      var ax = px - 0.12 + ai * 0.12;
      addBox(g, 0.076, 0.13, 0.056, mat.grayDark, ax, -0.34, zFront + 0.008);
      addCyl(g, 0.032, 0.032, 0.095, 10, mat.copper, ax, -0.34, zFront + 0.018);
      // AC output busbar tab + beige standoff
      addBox(g, 0.024, 0.085, 0.012, mat.copper, ax, -0.49, zFront + 0.016);
      addCyl(g, 0.014, 0.014, 0.020, 8, mat.insul, ax, -0.49, zFront + 0.002, Math.PI * 0.5, 0, 0);
    }

    parts.push({ id: 'pcs', obj: g, ex: [0.76, 0, -0.34] });
  }

  // =========================================================================
  // 11. PART 8: ENERGY MANAGEMENT & CONTROL CABINET (id = 'ems')
  //     Compact control cabinet with HMI screen bezel, LEDs, louvers, roof antenna
  // =========================================================================
  function buildEmsCabinet() {
    var g = new THREE.Group();
    var ex = 1.54;
    var ez = 0.43;
    var ew = 0.42;
    var eh = 1.16;
    var ed = 0.42;
    var yMid = FLOOR_Y + eh * 0.5 + 0.01;

    // Base plinth + chamfered control cabinet body
    addBox(g, ew, 0.056, ed, mat.grayDark, ex, FLOOR_Y + 0.038, ez);
    addChamferBox(g, ew, eh - 0.06, ed, 0.010, mat.grayPanel, ex, yMid + 0.02, ez);

    // Front (+Z) control door facing cutaway side
    var zDoor = ez + ed * 0.5 + 0.008;
    addChamferBox(g, ew - 0.026, eh - 0.10, 0.016, 0.006, mat.grayBody, ex, yMid + 0.02, zDoor);
    // Recessed industrial HMI touchscreen display bezel (upper door)
    addChamferBox(g, 0.25, 0.19, 0.016, 0.008, mat.grayLight, ex, 0.26, zDoor + 0.008);
    addBox(g, 0.215, 0.152, 0.010, mat.grayDarkMatte, ex, 0.26, zDoor + 0.014);
    // Indicator LED row + 3 selector switches below screen
    for (var l = 0; l < 5; l++) {
      var lx = ex - 0.10 + l * 0.05;
      addCyl(g, 0.009, 0.009, 0.014, 8, mat.grayLight, lx, 0.115, zDoor + 0.012, Math.PI * 0.5, 0, 0);
      addCyl(g, 0.005, 0.005, 0.018, 8, l === 0 ? mat.copper : mat.insul, lx, 0.115, zDoor + 0.014, Math.PI * 0.5, 0, 0);
    }
    for (var sw = 0; sw < 3; sw++) {
      var sx = ex - 0.075 + sw * 0.075;
      addCyl(g, 0.014, 0.016, 0.016, 10, mat.grayDark, sx, 0.045, zDoor + 0.012, Math.PI * 0.5, 0, 0);
      addBox(g, 0.008, 0.024, 0.018, mat.grayLight, sx, 0.045, zDoor + 0.020, 0, 0, sw === 1 ? 0.45 : -0.45);
    }
    // Cabinet swing handle + lower cooling louver grille
    addDoorHandle(g, ex + 0.155, -0.06, zDoor + 0.012, 0);
    addLouverPanel(g, 0.30, 0.26, 0.022, 6, mat.grayDark, mat.grayPanel, ex, -0.34, zDoor + 0.006, 0);

    // Side (+X) PLC / IPC inspection window strip
    addBox(g, 0.016, 0.28, 0.24, mat.grayDark, ex + ew * 0.5 + 0.006, 0.18, ez);
    for (var p = -0.07; p <= 0.071; p += 0.035) {
      addBox(g, 0.020, 0.14, 0.022, mat.grayLight, ex + ew * 0.5 + 0.008, 0.18, ez + p);
    }

    // Telemetry Communication Antenna Assembly rising above EMS cabinet top (4G/5G + GPS)
    var ayBase = yMid + eh * 0.5 - 0.01;
    // Bulkhead mounting flange + 4 bolts
    addChamferBox(g, 0.12, 0.020, 0.12, 0.010, mat.grayDark, ex, ayBase + 0.010, ez);
    // Rigid stainless mast rising through open roof cutaway to y = 0.90
    addCyl(g, 0.012, 0.015, 0.36, 10, mat.grayLight, ex - 0.02, ayBase + 0.19, ez);
    // Fiberglass/beige radome antenna tip + collar rings
    addCyl(g, 0.010, 0.014, 0.14, 10, mat.insul, ex - 0.02, ayBase + 0.42, ez);
    addMesh(g, new THREE.SphereGeometry(0.010, 8, 6), mat.grayLight, ex - 0.02, ayBase + 0.49, ez);
    // Secondary GPS dome puck on short side arm
    addBox(g, 0.085, 0.012, 0.022, mat.graySteel, ex + 0.025, ayBase + 0.26, ez);
    addCyl(g, 0.032, 0.036, 0.024, 12, mat.grayLight, ex + 0.062, ayBase + 0.278, ez);
    // Coaxial feed cable with copper SMA connector
    addCyl(g, 0.009, 0.009, 0.022, 8, mat.copper, ex - 0.02, ayBase + 0.030, ez);

    parts.push({ id: 'ems', obj: g, ex: [0.76, 0.08, 0.52] });
  }

  // =========================================================================
  // 12. PART 9: AUXILIARY POWER, LIGHTING & CABLE TRAYS (id = 'aux')
  //     Aux distribution box, 2 ceiling LED light strips, 2 perforated cable trays
  // =========================================================================
  function buildAuxSystem() {
    // Sub-group 1: Auxiliary Power Distribution Box (front-right bay, x in [0.84, 1.18], z in [0.36, 0.64])
    var gBox = new THREE.Group();
    var ax = 1.01;
    var az = 0.50;
    // Steel support pedestal legs from floor to box bottom
    for (var lx = -1; lx <= 1; lx += 2) {
      addBox(gBox, 0.028, 0.52, 0.22, mat.grayDark, ax + lx * 0.135, FLOOR_Y + 0.27, az);
      addBox(gBox, 0.062, 0.016, 0.26, mat.graySteel, ax + lx * 0.135, FLOOR_Y + 0.018, az);
    }
    // Distribution enclosure body
    var bw = 0.34;
    var bh = 0.58;
    var bd = 0.26;
    var by = 0.14;
    addChamferBox(gBox, bw, bh, bd, 0.008, mat.grayBody, ax, by, az);
    // Front (+Z) hinged access door
    var zFront = az + bd * 0.5 + 0.007;
    addChamferBox(gBox, bw - 0.024, bh - 0.024, 0.014, 0.005, mat.grayPanel, ax, by, zFront);
    // Breaker inspection window + 6 miniature circuit breakers (MCBs)
    addBox(gBox, 0.22, 0.12, 0.014, mat.grayDarkMatte, ax - 0.02, by + 0.11, zFront + 0.006);
    for (var m = 0; m < 6; m++) {
      var mx = ax - 0.10 + m * 0.032;
      addBox(gBox, 0.024, 0.072, 0.018, mat.grayLight, mx, by + 0.11, zFront + 0.012);
      addBox(gBox, 0.016, 0.014, 0.022, mat.grayDark, mx, by + 0.12, zFront + 0.018);
    }
    // Main rotary disconnect switch + insulated collar
    addBox(gBox, 0.056, 0.056, 0.014, mat.insul, ax - 0.07, by - 0.09, zFront + 0.009);
    addCyl(gBox, 0.016, 0.018, 0.022, 10, mat.grayDark, ax - 0.07, by - 0.09, zFront + 0.018, Math.PI * 0.5, 0, 0);
    addDoorHandle(gBox, ax + 0.115, by - 0.06, zFront + 0.010, 0);
    // Bottom waterproof cable glands (4 brass/copper glands) + copper PE ground bar
    for (var gIdx = 0; gIdx < 4; gIdx++) {
      var gx = ax - 0.09 + gIdx * 0.06;
      addCyl(gBox, 0.012, 0.010, 0.036, 8, mat.copper, gx, by - bh * 0.5 - 0.016, az);
      addCyl(gBox, 0.016, 0.016, 0.012, 6, mat.grayLight, gx, by - bh * 0.5 - 0.006, az);
    }
    addBox(gBox, 0.20, 0.016, 0.016, mat.copper, ax, by - bh * 0.5 + 0.022, az - bd * 0.5 - 0.010);
    parts.push({ id: 'aux', obj: gBox, ex: [0.28, 0, 0.60] });

    // Sub-group 2: Overhead LED Light Strips & Longitudinal Perforated Cable Trays
    var gOverhead = new THREE.Group();
    // 2 Linear industrial LED ceiling light fixtures flanking central aisle (z = ±0.15, y = 0.674)
    var lightZs = [-0.15, 0.15];
    for (var li = 0; li < lightZs.length; li++) {
      var lz = lightZs[li];
      // Aluminum heatsink extrusion housing + matte bright diffuser lens + end caps
      addBox(gOverhead, 2.24, 0.022, 0.054, mat.graySteel, 0.02, 0.684, lz);
      addBox(gOverhead, 2.18, 0.014, 0.044, mat.grayBright, 0.02, 0.668, lz);
      addBox(gOverhead, 0.024, 0.032, 0.058, mat.grayDark, -1.10, 0.676, lz);
      addBox(gOverhead, 0.024, 0.032, 0.058, mat.grayDark, 1.14, 0.676, lz);
      // 4 Mounting clips per fixture
      for (var mc = -0.85; mc <= 0.90; mc += 0.58) {
        addBox(gOverhead, 0.028, 0.030, 0.064, mat.grayLight, mc, 0.688, lz);
      }
    }

    // 2 Longitudinal Steel Cable Trays (wireways) along rear (-Z) and front (+Z) upper walls
    var trayZs = [-0.615, 0.575];
    for (var ti = 0; ti < trayZs.length; ti++) {
      var tz = trayZs[ti];
      var trayLen = 2.86;
      var txMid = 0.22;
      var ty = 0.618;
      // U-channel side rails
      addBox(gOverhead, trayLen, 0.038, 0.008, mat.grayPanel, txMid, ty, tz - 0.046);
      addBox(gOverhead, trayLen, 0.038, 0.008, mat.grayPanel, txMid, ty, tz + 0.046);
      // Ladder rungs & wall support brackets
      for (var rx = -1.14; rx <= 1.60; rx += 0.24) {
        addBox(gOverhead, 0.016, 0.008, 0.092, mat.graySteel, rx, ty - 0.015, tz);
      }
      for (var bx = -1.00; bx <= 1.50; bx += 0.62) {
        addBox(gOverhead, 0.024, 0.052, 0.11, mat.grayDark, bx, ty - 0.010, tz);
      }
      // Bundled insulated power & control cables inside tray
      addCyl(gOverhead, 0.010, 0.010, trayLen - 0.06, 8, mat.insul, txMid, ty + 0.002, tz - 0.018, 0, 0, Math.PI * 0.5);
      addCyl(gOverhead, 0.009, 0.009, trayLen - 0.06, 8, mat.copper, txMid, ty + 0.002, tz + 0.014, 0, 0, Math.PI * 0.5);
    }

    // Cross-aisle cable bridge connecting rear & front trays above combiner/aux zone
    addBox(gOverhead, 0.088, 0.016, 1.18, mat.grayPanel, 1.01, 0.604, -0.02);
    addBox(gOverhead, 0.008, 0.034, 1.18, mat.graySteel, 0.97, 0.614, -0.02);
    addBox(gOverhead, 0.008, 0.034, 1.18, mat.graySteel, 1.05, 0.614, -0.02);
    // Vertical cable drop from front tray down into Auxiliary Distribution Box
    addCyl(gOverhead, 0.012, 0.012, 0.18, 8, mat.insul, 1.01, 0.52, 0.54);

    parts.push({ id: 'aux', obj: gOverhead, ex: [0, 0.62, 0.16] });
  }

  // =========================================================================
  // 13. ASSEMBLE ALL 9 PARTS
  // =========================================================================
  buildContainerBase();
  buildContainerRearWall();
  buildContainerRoof();
  buildContainerFrontCutaway();
  buildContainerEndDoors();
  buildBatteryRacks();
  buildBmsSystem();
  buildLiquidCooling();
  buildFireSystem();
  buildCombinerCabinet();
  buildPcsCabinet();
  buildEmsCabinet();
  buildAuxSystem();

  return parts;
};
