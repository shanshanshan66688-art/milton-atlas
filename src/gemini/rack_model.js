window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;
// NVIDIA GB200 NVL72 Full-Rack - Procedural 3D Model (Three.js r128 UMD)

window.GEMINI_MODELS.rack = function (THREE) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Shared Math Temporaries (reused during setup to avoid allocations)
  // ---------------------------------------------------------------------------
  var _mat4 = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();

  // ---------------------------------------------------------------------------
  // Shared Material Palette (MeshStandardMaterial ONLY, medium lightness)
  // Designed to remain crisp and legible against both light and dark backgrounds
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: roughness,
      metalness: metalness
    });
  }

  var MAT = {
    // Rack Structure & Sheet Metal
    rackDark: stdMat(0x3a424d, 0.48, 0.62),
    rackMid: stdMat(0x505a68, 0.42, 0.68),
    rackSilver: stdMat(0x8e99a6, 0.30, 0.78),
    rackSidePanel: new THREE.MeshStandardMaterial({
      color: 0x4e5d70,
      roughness: 0.34,
      metalness: 0.42,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false
    }),
    rubberFoot: stdMat(0x3b4048, 0.74, 0.10),

    // Tray Chassis, Bezels & Handles
    chassisAl: stdMat(0x7c8794, 0.36, 0.74),
    chassisDark: stdMat(0x46505c, 0.46, 0.60),
    bezelTrim: stdMat(0x606b79, 0.36, 0.68),

    // NVIDIA Branding & Status LEDs
    nvGreen: stdMat(0x6ab830, 0.34, 0.18),
    ledCyan: stdMat(0x3aa7c9, 0.28, 0.16),
    ledAmber: stdMat(0xcf8c34, 0.32, 0.16),

    // PCBs, Silicon & Interconnects
    pcbGreen: stdMat(0x317858, 0.46, 0.08),
    pcbBlue: stdMat(0x385e85, 0.44, 0.10),
    silicon: stdMat(0x5d6d85, 0.20, 0.72),
    copper: stdMat(0xcf7f4e, 0.26, 0.82),
    copperDark: stdMat(0xb2693f, 0.34, 0.76),
    nickelColdPlate: stdMat(0x9aa7b4, 0.24, 0.82),
    connectorGold: stdMat(0xd4a44a, 0.24, 0.82),
    cableJacket: stdMat(0x465261, 0.56, 0.16),

    // Liquid Cooling & CDU
    tubeCold: stdMat(0x3886ba, 0.34, 0.34),
    tubeHot: stdMat(0xc45a3d, 0.34, 0.34),
    stainless: stdMat(0x95a1ae, 0.26, 0.80),
    cduBody: stdMat(0x556374, 0.42, 0.54),
    cduPump: stdMat(0x3d7396, 0.34, 0.66),
    cduScreen: stdMat(0x336f8c, 0.24, 0.22)
  };

  // ---------------------------------------------------------------------------
  // Procedural Geometry & Instancing Helpers (Three.js r128 compatible)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  function xfGeo(geo, x, y, z, rx, ry, rz) {
    var g = geo.clone();
    if (rx) g.rotateX(rx);
    if (ry) g.rotateY(ry);
    if (rz) g.rotateZ(rz);
    if (x || y || z) g.translate(x || 0, y || 0, z || 0);
    return g;
  }

  function addBox(list, w, h, d, x, y, z, rx, ry, rz) {
    var g = new THREE.BoxGeometry(w, h, d);
    if (rx) g.rotateX(rx);
    if (ry) g.rotateY(ry);
    if (rz) g.rotateZ(rz);
    if (x || y || z) g.translate(x || 0, y || 0, z || 0);
    list.push(g);
  }

  function addCyl(list, rTop, rBot, h, segs, x, y, z, rx, ry, rz) {
    var g = new THREE.CylinderGeometry(rTop, rBot, h, segs || 10);
    if (rx) g.rotateX(rx);
    if (ry) g.rotateY(ry);
    if (rz) g.rotateZ(rz);
    if (x || y || z) g.translate(x || 0, y || 0, z || 0);
    list.push(g);
  }

  function addTube(list, pts, radius, tubularSegs, radialSegs) {
    var vecs = [];
    for (var i = 0; i < pts.length; i++) {
      vecs.push(new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]));
    }
    var curve = new THREE.CatmullRomCurve3(vecs);
    list.push(new THREE.TubeGeometry(curve, tubularSegs || 12, radius, radialSegs || 6, false));
  }

  // Merge an array of BufferGeometries into one non-indexed BufferGeometry (position + normal)
  function mergeGeos(geos) {
    var list = [];
    var totalVerts = 0;
    var i, g, posAttr;

    for (i = 0; i < geos.length; i++) {
      if (!geos[i]) continue;
      g = geos[i].index ? geos[i].toNonIndexed() : geos[i].clone();
      if (!g.attributes.normal) g.computeVertexNormals();
      posAttr = g.attributes.position;
      if (!posAttr || posAttr.count === 0) continue;
      list.push(g);
      totalVerts += posAttr.count;
    }

    var positions = new Float32Array(totalVerts * 3);
    var normals = new Float32Array(totalVerts * 3);
    var offset = 0;

    for (i = 0; i < list.length; i++) {
      g = list[i];
      var pArr = g.attributes.position.array;
      var nArr = g.attributes.normal.array;
      positions.set(pArr, offset);
      normals.set(nArr, offset);
      offset += pArr.length;
      g.dispose();
    }

    var merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    merged.computeBoundingBox();
    merged.computeBoundingSphere();
    return merged;
  }

  function makeMergedMesh(geos, mat) {
    return enableShadows(new THREE.Mesh(mergeGeos(geos), mat));
  }

  // Build an InstancedMesh from an array of { x, y, z, sx, sy, sz, rx, ry, rz }
  function buildInstanced(geo, mat, items) {
    var count = items.length;
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false; // Essential for Three.js r128 InstancedMesh
    enableShadows(mesh);

    for (var i = 0; i < count; i++) {
      var it = items[i];
      _pos.set(it.x || 0, it.y || 0, it.z || 0);
      if (it.rx || it.ry || it.rz) {
        _euler.set(it.rx || 0, it.ry || 0, it.rz || 0);
        _quat.setFromEuler(_euler);
      } else {
        _quat.set(0, 0, 0, 1);
      }
      _scale.set(
        it.sx !== undefined ? it.sx : 1,
        it.sy !== undefined ? it.sy : 1,
        it.sz !== undefined ? it.sz : 1
      );
      _mat4.compose(_pos, _quat, _scale);
      mesh.setMatrixAt(i, _mat4);
    }
    mesh.instanceMatrix.needsUpdate = true;
    return mesh;
  }

  // Shared unit geometries for InstancedMesh
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_UNIT_CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 10);
  var GEO_UNIT_CYL_Z = xfGeo(new THREE.CylinderGeometry(0.5, 0.5, 1, 10), 0, 0, 0, Math.PI * 0.5, 0, 0);

  // ---------------------------------------------------------------------------
  // Master Parametric Rack Layout (Height = 22.0, Width = 6.0, Depth = 10.0)
  // Bottom sits at y = 0.0; Front faces +z (+5.0); Back faces -z (-5.0)
  // ---------------------------------------------------------------------------
  var RACK_W = 6.00;
  var RACK_H = 22.00;
  var RACK_D = 10.00;
  var BAY_W = 4.86;

  var MANIFOLD_X = 2.18;
  var MANIFOLD_Z = -3.65;
  var CARTRIDGE_XS = [-1.48, -0.68, 0.68, 1.48];
  var BUSBAR_Z = -2.48;

  // Vertical stack centers (Bottom -> Top: Power x4 -> Compute x8 -> Switch x9 -> Compute x10 -> Power x4 -> ToR x2)
  var POWER_LOW_YS = [];
  var COMPUTE_LOW_YS = [];
  var SWITCH_YS = [];
  var COMPUTE_HIGH_YS = [];
  var POWER_HIGH_YS = [];
  var TOR_YS = [];
  var i;

  for (i = 0; i < 4; i++) POWER_LOW_YS.push(0.72 + i * 0.62 + 0.26);     // 0.98 .. 2.84
  for (i = 0; i < 8; i++) COMPUTE_LOW_YS.push(3.30 + i * 0.52 + 0.21);   // 3.51 .. 7.15
  for (i = 0; i < 9; i++) SWITCH_YS.push(7.56 + i * 0.52 + 0.21);        // 7.77 .. 11.93
  for (i = 0; i < 10; i++) COMPUTE_HIGH_YS.push(12.34 + i * 0.52 + 0.21);// 12.55 .. 17.23
  for (i = 0; i < 4; i++) POWER_HIGH_YS.push(17.64 + i * 0.62 + 0.26);   // 17.90 .. 19.76
  for (i = 0; i < 2; i++) TOR_YS.push(20.22 + i * 0.52 + 0.21);          // 20.43, 20.95

  var ALL_POWER_YS = POWER_LOW_YS.concat(POWER_HIGH_YS);
  var ALL_COMPUTE_SWITCH_YS = COMPUTE_LOW_YS.concat(SWITCH_YS, COMPUTE_HIGH_YS);
  var ALL_RAIL_YS = POWER_LOW_YS.concat(COMPUTE_LOW_YS, SWITCH_YS, COMPUTE_HIGH_YS, POWER_HIGH_YS, TOR_YS);

  // ===========================================================================
  // 1. FRAME: Rack Skeleton, Uprights, Dividers, Rails, Feet & Side Panels
  // ===========================================================================
  function buildFrame() {
    var group = new THREE.Group();
    group.name = 'GB200_Rack_Frame';

    var darkGeos = [];
    var midGeos = [];
    var silverGeos = [];
    var rubberGeos = [];
    var greenGeos = [];

    var hw = RACK_W * 0.5; // 3.00
    var hd = RACK_D * 0.5; // 5.00

    // --- Base Plinth (y = 0.44 .. 0.68) ---
    addBox(darkGeos, RACK_W, 0.24, 0.56, 0, 0.56, hd - 0.28);
    addBox(darkGeos, RACK_W, 0.24, 0.56, 0, 0.56, -hd + 0.28);
    addBox(darkGeos, 0.46, 0.24, RACK_D - 1.12, -hw + 0.23, 0.56, 0);
    addBox(darkGeos, 0.46, 0.24, RACK_D - 1.12,  hw - 0.23, 0.56, 0);
    // Internal floor cross-ties & cable pass-through deck
    addBox(midGeos, RACK_W - 0.92, 0.12, 0.42, 0, 0.52, -2.35);
    addBox(midGeos, RACK_W - 0.92, 0.12, 0.42, 0, 0.52,  1.20);
    addBox(midGeos, RACK_W - 0.92, 0.08, 0.36, 0, 0.50,  3.80);

    // --- 4 Heavy Corner Leveling Feet & 4 Dual-Wheel Casters (bottom at y = 0.00) ---
    var footCoords = [
      [-hw + 0.26, -hd + 0.28], [hw - 0.26, -hd + 0.28],
      [-hw + 0.26,  hd - 0.28], [hw - 0.26,  hd - 0.28]
    ];
    for (i = 0; i < footCoords.length; i++) {
      var fx = footCoords[i][0];
      var fz = footCoords[i][1];
      addCyl(rubberGeos, 0.22, 0.25, 0.08, 12, fx, 0.04, fz);
      addCyl(silverGeos, 0.07, 0.07, 0.36, 10, fx, 0.26, fz);
      addCyl(midGeos, 0.14, 0.14, 0.06, 8, fx, 0.12, fz);
    }
    var casterCoords = [
      [-hw + 0.66, -hd + 0.72], [hw - 0.66, -hd + 0.72],
      [-hw + 0.66,  hd - 0.72], [hw - 0.66,  hd - 0.72]
    ];
    for (i = 0; i < casterCoords.length; i++) {
      var cx = casterCoords[i][0];
      var cz = casterCoords[i][1];
      addCyl(rubberGeos, 0.18, 0.18, 0.11, 14, cx - 0.09, 0.18, cz, 0, 0, Math.PI * 0.5);
      addCyl(rubberGeos, 0.18, 0.18, 0.11, 14, cx + 0.09, 0.18, cz, 0, 0, Math.PI * 0.5);
      addBox(silverGeos, 0.28, 0.24, 0.22, cx, 0.34, cz);
    }

    // --- 6 Vertical Structural Uprights (4 Outer Corners + 2 Rear-Mid Tie Posts) ---
    var colH = RACK_H - 1.18; // 0.68 .. 21.50
    var colMidY = 0.68 + colH * 0.5;
    // Front Left/Right C-Posts
    addBox(darkGeos, 0.42, colH, 0.44, -hw + 0.21, colMidY, hd - 0.22);
    addBox(darkGeos, 0.42, colH, 0.44,  hw - 0.21, colMidY, hd - 0.22);
    // Rear Left/Right C-Posts
    addBox(darkGeos, 0.42, colH, 0.44, -hw + 0.21, colMidY, -hd + 0.22);
    addBox(darkGeos, 0.42, colH, 0.44,  hw - 0.21, colMidY, -hd + 0.22);
    // Mid-Rear Mounting Posts (behind tray rear plane at z = -2.28)
    addBox(midGeos, 0.24, colH, 0.24, -hw + 0.32, colMidY, -2.28);
    addBox(midGeos, 0.24, colH, 0.24,  hw - 0.32, colMidY, -2.28);

    // Front inner EIA mounting flanges
    addBox(midGeos, 0.14, colH, 0.12, -2.51, colMidY, 4.46);
    addBox(midGeos, 0.14, colH, 0.12,  2.51, colMidY, 4.46);

    // --- Top Crown & Header Assembly (y = 21.40 .. 22.00) ---
    addBox(darkGeos, RACK_W, 0.50, 0.58, 0, 21.75, hd - 0.29);
    addBox(darkGeos, RACK_W, 0.50, 0.58, 0, 21.75, -hd + 0.29);
    addBox(darkGeos, 0.46, 0.50, RACK_D - 1.16, -hw + 0.23, 21.75, 0);
    addBox(darkGeos, 0.46, 0.50, RACK_D - 1.16,  hw - 0.23, 21.75, 0);
    // Top roof bridge deck with openings for cables & manifolds
    addBox(midGeos, RACK_W - 0.92, 0.14, 4.60, 0, 21.82, 1.50);
    addBox(midGeos, RACK_W - 0.92, 0.14, 1.20, 0, 21.82, -2.80);
    // Chamfered NVIDIA Green front eyebrow trim on header
    addBox(darkGeos, 5.10, 0.34, 0.22, 0, 21.66, hd - 0.04);
    addBox(greenGeos, 4.60, 0.07, 0.08, 0, 21.52, hd + 0.04);
    addBox(silverGeos, 1.20, 0.12, 0.06, 0, 21.68, hd + 0.05);

    // 4 Top Lifting Eyebolt Lugs
    for (i = 0; i < footCoords.length; i++) {
      addCyl(silverGeos, 0.13, 0.15, 0.14, 10, footCoords[i][0], 22.00 - 0.07, footCoords[i][1]);
    }

    // --- Side Structural Crossbeams & Section Divider Rails ---
    var sectionDivYs = [3.20, 7.46, 12.24, 17.54, 20.12];
    for (i = 0; i < sectionDivYs.length; i++) {
      var sy = sectionDivYs[i];
      addBox(midGeos, 0.22, 0.14, RACK_D - 0.90, -hw + 0.26, sy, 0);
      addBox(midGeos, 0.22, 0.14, RACK_D - 0.90,  hw - 0.26, sy, 0);
      // Rear lateral tie bar across backplane zone
      addBox(midGeos, RACK_W - 0.88, 0.10, 0.16, 0, sy, -4.74);
    }

    // Diagonal structural bracing along left & right sides (in outer frame plane)
    var braceMidYs = [5.33, 9.85, 14.89];
    for (i = 0; i < braceMidYs.length; i++) {
      var by = braceMidYs[i];
      addBox(midGeos, 0.10, 0.12, 5.20, -hw + 0.24, by, 1.10, 0.62, 0, 0);
      addBox(midGeos, 0.10, 0.12, 5.20,  hw - 0.24, by, 1.10, 0.62, 0, 0);
    }

    // Rear lower/upper structural doors/bars around cartridge & manifold bay
    addBox(darkGeos, 0.28, colH, 0.18, -hw + 0.54, colMidY, -hd + 0.20);
    addBox(darkGeos, 0.28, colH, 0.18,  hw - 0.54, colMidY, -hd + 0.20);

    group.add(makeMergedMesh(darkGeos, MAT.rackDark));
    group.add(makeMergedMesh(midGeos, MAT.rackMid));
    group.add(makeMergedMesh(silverGeos, MAT.rackSilver));
    group.add(makeMergedMesh(rubberGeos, MAT.rubberFoot));
    group.add(makeMergedMesh(greenGeos, MAT.nvGreen));

    // --- 37 Pairs of L-Shaped Shelf Guide Rails (InstancedMesh) ---
    var railItems = [];
    for (i = 0; i < ALL_RAIL_YS.length; i++) {
      var ry = ALL_RAIL_YS[i] - 0.21;
      railItems.push({ x: -2.47, y: ry, z: 1.15, sx: 0.10, sy: 0.05, sz: 6.60 });
      railItems.push({ x:  2.47, y: ry, z: 1.15, sx: 0.10, sy: 0.05, sz: 6.60 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.rackSilver, railItems));

    // --- Front Upright EIA Mounting Hole Array (InstancedMesh) ---
    var holeItems = [];
    for (var hy = 0.90; hy <= 21.10; hy += 0.52) {
      holeItems.push({ x: -2.51, y: hy, z: 4.53, sx: 0.05, sy: 0.05, sz: 0.03 });
      holeItems.push({ x:  2.51, y: hy, z: 4.53, sx: 0.05, sy: 0.05, sz: 0.03 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.rackDark, holeItems));

    // --- Left & Right Semi-Transparent Side Panels (open slightly in onExplode) ---
    function buildSidePanel(side) {
      var pGrp = new THREE.Group();
      var sx = side * (hw - 0.04);
      var pDark = [];
      var pRib = [];

      // Perimeter bezel frame
      addBox(pDark, 0.08, 20.50, 0.26, sx, 11.08,  4.42);
      addBox(pDark, 0.08, 20.50, 0.26, sx, 11.08, -4.42);
      addBox(pDark, 0.08, 0.28, 9.10, sx, 21.20, 0);
      addBox(pDark, 0.08, 0.28, 9.10, sx,  0.96, 0);

      // Horizontal perforated panel stiffener ribs
      for (var r = 0; r < 5; r++) {
        addBox(pRib, 0.06, 0.12, 8.60, sx, 3.20 + r * 3.85, 0);
      }
      // Vertical grip latch bar
      addBox(pRib, 0.10, 1.40, 0.18, sx + side * 0.03, 11.08, 4.15);

      pGrp.add(makeMergedMesh(pDark, MAT.rackDark));
      pGrp.add(makeMergedMesh(pRib, MAT.rackMid));

      // Semi-transparent window insert (castShadow false so interior stays bright)
      var winMesh = new THREE.Mesh(new THREE.BoxGeometry(0.03, 19.96, 8.58), MAT.rackSidePanel);
      winMesh.position.set(sx, 11.08, 0);
      winMesh.castShadow = false;
      winMesh.receiveShadow = true;
      pGrp.add(winMesh);

      return pGrp;
    }

    var leftPanel = buildSidePanel(-1);
    var rightPanel = buildSidePanel(1);
    group.add(leftPanel);
    group.add(rightPanel);

    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      leftPanel.position.x = -0.85 * u;
      rightPanel.position.x = 0.85 * u;
    };

    return group;
  }

  // ===========================================================================
  // 2. POWER: 8 Power Shelves (6 PSUs each) + Rear Vertical Copper Busbar
  // ===========================================================================
  var POWER_SHELF_SHARED = (function () {
    var shelfAl = [];
    var shelfDark = [];
    var shelfCopper = [];
    var shelfSilver = [];

    var w = BAY_W; // 4.86
    var h = 0.50;
    var d = 6.00; // z in [-2.00 .. +4.00]
    var zMid = 1.00;

    // Main outer shelf chassis walls & bottom tray
    addBox(shelfAl, w, 0.05, d, 0, -h * 0.5 + 0.025, zMid);
    addBox(shelfAl, w, 0.04, d, 0,  h * 0.5 - 0.02,  zMid);
    addBox(shelfAl, 0.06, h, d, -w * 0.5 + 0.03, 0, zMid);
    addBox(shelfAl, 0.06, h, d,  w * 0.5 - 0.03, 0, zMid);

    // 5 internal PSU bay dividers
    for (var dv = -2; dv <= 2; dv++) {
      addBox(shelfDark, 0.04, h - 0.08, d - 0.40, dv * 0.74, 0, zMid);
    }

    // Front mounting ears & thumbscrews
    addBox(shelfDark, 0.18, h, 0.14, -w * 0.5 + 0.09, 0, 3.96);
    addBox(shelfDark, 0.18, h, 0.14,  w * 0.5 - 0.09, 0, 3.96);
    addCyl(shelfSilver, 0.05, 0.05, 0.12, 8, -w * 0.5 + 0.09, 0.14, 4.05, Math.PI * 0.5, 0, 0);
    addCyl(shelfSilver, 0.05, 0.05, 0.12, 8,  w * 0.5 - 0.09, 0.14, 4.05, Math.PI * 0.5, 0, 0);

    // Rear power distribution PCB / busbar blind-mate bridge
    addBox(shelfDark, w - 0.24, h - 0.12, 0.14, 0, 0, -2.02);
    // Central blind-mate copper busbar clips (engaging central vertical busbar at z = -2.48)
    addBox(shelfCopper, 0.09, 0.22, 0.42, -0.14, 0, -2.24);
    addBox(shelfCopper, 0.09, 0.22, 0.42,  0.00, 0, -2.24);
    addBox(shelfCopper, 0.09, 0.22, 0.42,  0.14, 0, -2.24);
    // Rear AC input cord receptacles (left & right)
    addBox(shelfDark, 0.52, 0.28, 0.20, -1.75, 0, -2.14);
    addBox(shelfDark, 0.52, 0.28, 0.20,  1.75, 0, -2.14);

    // Shared geometries for even (0,2,4) & odd (1,3,5) PSU module sets
    function makePsuSetGeos(parity) {
      var body = [];
      var trim = [];
      var grille = [];
      var ledG = [];
      var ledA = [];
      for (var p = 0; p < 6; p++) {
        if (p % 2 !== parity) continue;
        var px = -1.85 + p * 0.74;
        // PSU casing body
        addBox(body, 0.67, h - 0.11, 5.55, px, 0, 1.15);
        // Front pull handle & latch lever
        addBox(trim, 0.56, 0.05, 0.18, px, -0.12, 4.00);
        addBox(trim, 0.05, 0.16, 0.12, px - 0.25, -0.06, 3.98);
        addBox(trim, 0.05, 0.16, 0.12, px + 0.25, -0.06, 3.98);
        addBox(ledA, 0.12, 0.07, 0.08, px + 0.18, 0.12, 3.98);
        // Front perforated louver slats (4 horizontal bars)
        for (var sl = 0; sl < 4; sl++) {
          addBox(grille, 0.44, 0.025, 0.05, px - 0.05, -0.02 + sl * 0.045, 3.95);
        }
        // Status green LED
        addBox(ledG, 0.07, 0.04, 0.06, px - 0.24, 0.13, 3.96);
      }
      return {
        body: mergeGeos(body),
        trim: mergeGeos(trim),
        grille: mergeGeos(grille),
        ledG: mergeGeos(ledG),
        ledA: mergeGeos(ledA)
      };
    }

    return {
      geoAl: mergeGeos(shelfAl),
      geoDark: mergeGeos(shelfDark),
      geoCopper: mergeGeos(shelfCopper),
      geoSilver: mergeGeos(shelfSilver),
      psuEven: makePsuSetGeos(0),
      psuOdd: makePsuSetGeos(1)
    };
  })();

  function buildPowerShelf(index, centerY) {
    var group = new THREE.Group();
    group.name = 'Power_Shelf_' + index;
    group.position.set(0, centerY, 0);

    group.add(enableShadows(new THREE.Mesh(POWER_SHELF_SHARED.geoAl, MAT.chassisAl)));
    group.add(enableShadows(new THREE.Mesh(POWER_SHELF_SHARED.geoDark, MAT.chassisDark)));
    group.add(enableShadows(new THREE.Mesh(POWER_SHELF_SHARED.geoCopper, MAT.copper)));
    group.add(enableShadows(new THREE.Mesh(POWER_SHELF_SHARED.geoSilver, MAT.rackSilver)));

    function makePsuGroup(set) {
      var pg = new THREE.Group();
      pg.add(enableShadows(new THREE.Mesh(set.body, MAT.chassisDark)));
      pg.add(enableShadows(new THREE.Mesh(set.trim, MAT.bezelTrim)));
      pg.add(enableShadows(new THREE.Mesh(set.grille, MAT.rackSilver)));
      pg.add(enableShadows(new THREE.Mesh(set.ledG, MAT.nvGreen)));
      pg.add(enableShadows(new THREE.Mesh(set.ledA, MAT.ledAmber)));
      return pg;
    }

    var evenGrp = makePsuGroup(POWER_SHELF_SHARED.psuEven);
    var oddGrp = makePsuGroup(POWER_SHELF_SHARED.psuOdd);
    group.add(evenGrp);
    group.add(oddGrp);

    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      evenGrp.position.z = 0.34 * u;
      oddGrp.position.z = 0.62 * u;
    };

    return group;
  }

  function buildVerticalBusbar() {
    var group = new THREE.Group();
    group.name = 'Rear_Vertical_Copper_Busbar';

    var barH = 19.65;
    var barMidY = 0.72 + barH * 0.5; // 10.545

    var carrierGeos = [];
    var copperGeos = [];

    // Insulated rear spine housing
    addBox(carrierGeos, 0.52, barH, 0.12, 0, barMidY, BUSBAR_Z - 0.08);
    // Top & bottom terminal caps
    addBox(carrierGeos, 0.62, 0.24, 0.24, 0, 0.72, BUSBAR_Z - 0.04);
    addBox(carrierGeos, 0.62, 0.24, 0.24, 0, 20.36, BUSBAR_Z - 0.04);

    // 3 Continuous Solid Copper Busbar Rails (+54V / GND / +54V)
    addBox(copperGeos, 0.09, barH - 0.16, 0.14, -0.14, barMidY, BUSBAR_Z + 0.02);
    addBox(copperGeos, 0.09, barH - 0.16, 0.14,  0.00, barMidY, BUSBAR_Z + 0.02);
    addBox(copperGeos, 0.09, barH - 0.16, 0.14,  0.14, barMidY, BUSBAR_Z + 0.02);

    group.add(makeMergedMesh(carrierGeos, MAT.rackDark));
    group.add(makeMergedMesh(copperGeos, MAT.copper));

    // Blind-mate copper busbar tap fingers aligned with all 8 power + 27 compute/switch trays
    var tapYs = ALL_POWER_YS.concat(ALL_COMPUTE_SWITCH_YS);
    var tapItems = [];
    for (i = 0; i < tapYs.length; i++) {
      tapItems.push({ x: -0.14, y: tapYs[i], z: BUSBAR_Z + 0.12, sx: 0.06, sy: 0.14, sz: 0.10 });
      tapItems.push({ x:  0.00, y: tapYs[i], z: BUSBAR_Z + 0.12, sx: 0.06, sy: 0.14, sz: 0.10 });
      tapItems.push({ x:  0.14, y: tapYs[i], z: BUSBAR_Z + 0.12, sx: 0.06, sy: 0.14, sz: 0.10 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperDark, tapItems));

    // Structural insulated standoffs mounting to frame divider bars
    var standoffItems = [];
    var standYs = [3.20, 7.46, 12.24, 17.54];
    for (i = 0; i < standYs.length; i++) {
      standoffItems.push({ x: -0.22, y: standYs[i], z: BUSBAR_Z - 0.22, sx: 0.14, sy: 0.12, sz: 0.24 });
      standoffItems.push({ x:  0.22, y: standYs[i], z: BUSBAR_Z - 0.22, sx: 0.14, sy: 0.12, sz: 0.24 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.rackSilver, standoffItems));

    return group;
  }

  // ===========================================================================
  // 3. COMPUTE: 18 x 1U GB200 Compute Trays (8 Lower + 10 Upper)
  // Front handles, LEDs, vents, QDCs; Internal 2 GPU modules + Cold Plates
  // ===========================================================================
  var COMPUTE_SHARED = (function () {
    var alGeos = [];
    var darkGeos = [];
    var trimGeos = [];
    var pcbGreenGeos = [];
    var pcbBlueGeos = [];
    var siliconGeos = [];
    var copperGeos = [];
    var nickelGeos = [];
    var goldGeos = [];
    var coldGeos = [];
    var hotGeos = [];
    var lidAlGeos = [];
    var lidTrimGeos = [];

    var w = BAY_W; // 4.86
    var h = 0.42;
    var d = 6.50; // z in [-2.10 .. +4.40]
    var zMid = 1.15;

    // --- Chassis Base & Side Rails ---
    addBox(alGeos, w, 0.04, d, 0, -h * 0.5 + 0.02, zMid);
    addBox(alGeos, 0.06, h - 0.04, d, -w * 0.5 + 0.03, -0.01, zMid);
    addBox(alGeos, 0.06, h - 0.04, d,  w * 0.5 - 0.03, -0.01, zMid);
    // Front & rear tie walls
    addBox(darkGeos, w - 0.12, h - 0.06, 0.10, 0, -0.01, 4.35);
    addBox(darkGeos, w - 0.12, h - 0.06, 0.10, 0, -0.01, -2.05);

    // --- Front Panel Details (z = +4.40) ---
    // Left & Right Ejector Handles & Mounting Ears
    for (var s = -1; s <= 1; s += 2) {
      addBox(trimGeos, 0.24, h - 0.04, 0.14, s * 2.30, 0, 4.44);
      addBox(trimGeos, 0.10, 0.08, 0.34, s * 2.18, -0.08, 4.56);
      addBox(trimGeos, 0.22, 0.05, 0.08, s * 2.24, -0.08, 4.70);
      // Front liquid cooling service couplings (left = cold blue, right = hot red)
      addCyl(s < 0 ? coldGeos : hotGeos, 0.075, 0.075, 0.22, 10, s * 1.92, 0.02, 4.50, Math.PI * 0.5, 0, 0);
      addCyl(nickelGeos, 0.09, 0.09, 0.09, 10, s * 1.92, 0.02, 4.44, Math.PI * 0.5, 0, 0);
    }
    // 8 Front EDSFF Drive / Airflow Bezel Bays
    for (var b = 0; b < 8; b++) {
      var bx = -1.40 + b * 0.40;
      addBox(darkGeos, 0.34, 0.26, 0.10, bx, -0.02, 4.42);
      addBox(trimGeos, 0.28, 0.04, 0.04, bx, -0.10, 4.47);
    }

    // --- Internal Motherboard, 2 Dual-GPU Modules, Cold Plates & Loops ---
    addBox(pcbGreenGeos, w - 0.32, 0.03, 5.40, 0, -0.145, 0.90);
    addBox(pcbBlueGeos,  w - 0.40, 0.03, 0.70, 0, -0.135, -1.65);

    // 2 GB200 Compute Modules (Left x = -1.06, Right x = +1.06)
    for (var ms = -1; ms <= 1; ms += 2) {
      var mx = ms * 1.06;
      // Carrier PCB + DIMM banks flanking each GPU module
      addBox(pcbGreenGeos, 1.82, 0.03, 2.35, mx, -0.11, 0.65);
      for (var dm = -2; dm <= 2; dm++) {
        if (dm === 0) continue;
        addBox(darkGeos, 0.06, 0.14, 1.35, mx + dm * 0.42, -0.04, 2.65);
      }
      // 2 Blackwell GPU Die Packages + 1 Grace CPU silhouette per module
      addBox(siliconGeos, 0.64, 0.05, 0.82, mx - 0.38, -0.07, 0.25);
      addBox(siliconGeos, 0.64, 0.05, 0.82, mx + 0.38, -0.07, 0.25);
      addBox(siliconGeos, 0.90, 0.05, 0.66, mx,        -0.07, 1.25);

      // Copper Cold Plate Base + Machined Nickel Micro-Channel Cold Plate Housing
      addBox(copperGeos, 1.48, 0.03, 1.05, mx, -0.03, 0.25);
      addBox(nickelGeos, 1.42, 0.08, 0.98, mx,  0.025, 0.25);
      // Grace CPU cold plate
      addBox(copperGeos, 0.94, 0.025, 0.72, mx, -0.03, 1.25);
      addBox(nickelGeos, 0.88, 0.065, 0.66, mx,  0.015, 1.25);

      // Cold supply & hot return internal tubing routing from cold plates to rear blind-mate QDCs
      if (ms < 0) {
        addTube(coldGeos, [[mx - 0.35, 0.04, 1.25], [mx - 0.42, 0.04, 0.25], [-1.75, 0.04, -0.90], [-2.18, 0.0, -2.18]], 0.042, 12, 6);
        addTube(hotGeos,  [[mx + 0.35, 0.04, 1.25], [mx + 0.30, 0.04, 0.25], [0.00,  0.06, -1.25], [ 2.02, 0.0, -2.18]], 0.042, 12, 6);
      } else {
        addTube(coldGeos, [[mx - 0.35, 0.04, 1.25], [mx - 0.30, 0.04, 0.25], [-0.45, 0.08, -1.10], [-2.02, 0.0, -2.18]], 0.042, 12, 6);
        addTube(hotGeos,  [[mx + 0.35, 0.04, 1.25], [mx + 0.42, 0.04, 0.25], [ 1.75, 0.04, -0.90], [ 2.18, 0.0, -2.18]], 0.042, 12, 6);
      }
    }

    // --- Rear Blind-Mate Connectors (Busbar Clip, 4 NVLink Headers, Left/Right QDC Probes) ---
    addBox(copperGeos, 0.07, 0.16, 0.36, -0.14, 0, -2.24);
    addBox(copperGeos, 0.07, 0.16, 0.36,  0.00, 0, -2.24);
    addBox(copperGeos, 0.07, 0.16, 0.36,  0.14, 0, -2.24);

    for (var ci = 0; ci < CARTRIDGE_XS.length; ci++) {
      var cx = CARTRIDGE_XS[ci];
      addBox(darkGeos, 0.54, 0.24, 0.16, cx, 0, -2.18);
      addBox(goldGeos, 0.44, 0.12, 0.12, cx, 0, -2.25);
    }

    // Rear blind-mate liquid QDC probes aligned with left (cold) and right (hot) manifolds
    addCyl(coldGeos, 0.07, 0.07, 0.24, 10, -MANIFOLD_X, 0, -2.24, Math.PI * 0.5, 0, 0);
    addCyl(hotGeos,  0.07, 0.07, 0.24, 10,  MANIFOLD_X, 0, -2.24, Math.PI * 0.5, 0, 0);

    // --- Movable Top Cover Lid (lifts slightly on explode to expose cold plates & GPUs) ---
    addBox(lidAlGeos, w - 0.10, 0.035, d - 0.08, 0, h * 0.5 - 0.018, zMid);
    addBox(lidTrimGeos, 1.40, 0.015, 0.50, 0, h * 0.5 + 0.004, 2.20);

    // Pre-build static InstancedMesh templates (vent slots + front LEDs)
    var ventItems = [];
    for (var vi = 0; vi < 8; vi++) {
      var vx = -1.40 + vi * 0.40;
      for (var vr = 0; vr < 3; vr++) {
        ventItems.push({ x: vx, y: 0.02 + vr * 0.04, z: 4.475, sx: 0.24, sy: 0.018, sz: 0.02 });
      }
    }

    var greenLedItems = [];
    for (var li = 0; li < 8; li++) {
      greenLedItems.push({ x: -1.50 + li * 0.40, y: 0.13, z: 4.475, sx: 0.04, sy: 0.024, sz: 0.02 });
    }
    greenLedItems.push({ x: -2.26, y: 0.13, z: 4.515, sx: 0.06, sy: 0.04, sz: 0.03 });

    return {
      geoAl: mergeGeos(alGeos),
      geoDark: mergeGeos(darkGeos),
      geoTrim: mergeGeos(trimGeos),
      geoPcbGreen: mergeGeos(pcbGreenGeos),
      geoPcbBlue: mergeGeos(pcbBlueGeos),
      geoSilicon: mergeGeos(siliconGeos),
      geoCopper: mergeGeos(copperGeos),
      geoNickel: mergeGeos(nickelGeos),
      geoGold: mergeGeos(goldGeos),
      geoCold: mergeGeos(coldGeos),
      geoHot: mergeGeos(hotGeos),
      geoLidAl: mergeGeos(lidAlGeos),
      geoLidTrim: mergeGeos(lidTrimGeos),
      ventItems: ventItems,
      greenLedItems: greenLedItems
    };
  })();

  function buildComputeTray(index, centerY) {
    var group = new THREE.Group();
    group.name = 'Compute_Tray_' + index;
    group.position.set(0, centerY, 0);

    group.add(enableShadows(new THREE.Mesh(COMPUTE_SHARED.geoAl, MAT.chassisAl)));
    group.add(enableShadows(new THREE.Mesh(COMPUTE_SHARED.geoDark, MAT.chassisDark)));
    group.add(enableShadows(new THREE.Mesh(COMPUTE_SHARED.geoTrim, MAT.bezelTrim)));
    group.add(enableShadows(new THREE.Mesh(COMPUTE_SHARED.geoPcbGreen, MAT.pcbGreen)));
    group.add(enableShadows(new THREE.Mesh(COMPUTE_SHARED.geoPcbBlue, MAT.pcbBlue)));
    group.add(enableShadows(new THREE.Mesh(COMPUTE_SHARED.geoSilicon, MAT.silicon)));
    group.add(enableShadows(new THREE.Mesh(COMPUTE_SHARED.geoCopper, MAT.copper)));
    group.add(enableShadows(new THREE.Mesh(COMPUTE_SHARED.geoNickel, MAT.nickelColdPlate)));
    group.add(enableShadows(new THREE.Mesh(COMPUTE_SHARED.geoGold, MAT.connectorGold)));
    group.add(enableShadows(new THREE.Mesh(COMPUTE_SHARED.geoCold, MAT.tubeCold)));
    group.add(enableShadows(new THREE.Mesh(COMPUTE_SHARED.geoHot, MAT.tubeHot)));

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.rackSilver, COMPUTE_SHARED.ventItems));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.nvGreen, COMPUTE_SHARED.greenLedItems));

    var lidGrp = new THREE.Group();
    lidGrp.add(enableShadows(new THREE.Mesh(COMPUTE_SHARED.geoLidAl, MAT.chassisAl)));
    lidGrp.add(enableShadows(new THREE.Mesh(COMPUTE_SHARED.geoLidTrim, MAT.nvGreen)));
    group.add(lidGrp);

    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      lidGrp.position.y = 0.28 * u;
    };

    return group;
  }

  // ===========================================================================
  // 4. SWITCH: 9 x 1U NVLink Switch Trays
  // ===========================================================================
  var SWITCH_SHARED = (function () {
    var alGeos = [];
    var darkGeos = [];
    var trimGeos = [];
    var pcbBlueGeos = [];
    var siliconGeos = [];
    var nickelGeos = [];
    var copperGeos = [];
    var goldGeos = [];
    var coldGeos = [];
    var hotGeos = [];
    var lidAlGeos = [];

    var w = BAY_W;
    var h = 0.42;
    var d = 6.20; // z in [-2.10 .. +4.10]
    var zMid = 1.00;

    // Chassis base, side walls & front/rear bulkheads
    addBox(alGeos, w, 0.04, d, 0, -h * 0.5 + 0.02, zMid);
    addBox(alGeos, 0.06, h - 0.04, d, -w * 0.5 + 0.03, -0.01, zMid);
    addBox(alGeos, 0.06, h - 0.04, d,  w * 0.5 - 0.03, -0.01, zMid);
    addBox(darkGeos, w - 0.12, h - 0.06, 0.12, 0, -0.01, 4.04);
    addBox(darkGeos, w - 0.12, h - 0.06, 0.12, 0, -0.01, -2.04);

    // Front Switch Faceplate: Handles + 4 Hot-Swap Fan Module Pull Tabs
    for (var s = -1; s <= 1; s += 2) {
      addBox(trimGeos, 0.22, h - 0.04, 0.14, s * 2.31, 0, 4.14);
      addBox(trimGeos, 0.09, 0.08, 0.30, s * 2.20, -0.06, 4.24);
      addCyl(s < 0 ? coldGeos : hotGeos, 0.06, 0.06, 0.14, 10, s * 1.94, 0.02, 4.16, Math.PI * 0.5, 0, 0);
    }
    for (var fn = 0; fn < 4; fn++) {
      var fx = -1.35 + fn * 0.90;
      addBox(darkGeos, 0.78, 0.28, 0.10, fx, 0, 4.12);
      addBox(trimGeos, 0.28, 0.05, 0.08, fx, -0.09, 4.19);
    }

    // Internal Switch Mainboard + 2 NVLink 5 Switch ASICs + Cold Plates
    addBox(pcbBlueGeos, w - 0.32, 0.03, 5.20, 0, -0.145, 0.85);
    for (var sw = -1; sw <= 1; sw += 2) {
      var sx = sw * 1.05;
      addBox(siliconGeos, 0.82, 0.05, 0.82, sx, -0.07, 0.50);
      addBox(copperGeos,  0.96, 0.03, 0.96, sx, -0.03, 0.50);
      addBox(nickelGeos,  0.90, 0.08, 0.90, sx,  0.025, 0.50);
    }
    // High-density SerDes trace busbars feeding rear NVLink connectors
    for (var bi = 0; bi < CARTRIDGE_XS.length; bi++) {
      addBox(goldGeos, 0.28, 0.02, 1.85, CARTRIDGE_XS[bi], -0.115, -0.95);
    }

    // Internal coolant tubes to rear QDCs
    addTube(coldGeos, [[-1.05, 0.04, 0.50], [-1.75, 0.04, -0.80], [-2.18, 0.0, -2.18]], 0.04, 10, 6);
    addTube(coldGeos, [[ 1.05, 0.04, 0.50], [-0.20, 0.07, -0.90], [-2.02, 0.0, -2.18]], 0.04, 10, 6);
    addTube(hotGeos,  [[ 1.05, 0.04, 0.50], [ 1.75, 0.04, -0.80], [ 2.18, 0.0, -2.18]], 0.04, 10, 6);
    addTube(hotGeos,  [[-1.05, 0.04, 0.50], [ 0.20, 0.07, -0.90], [ 2.02, 0.0, -2.18]], 0.04, 10, 6);

    // Rear blind-mate busbar clip, 4 NVLink backplane headers, and QDC probes
    addBox(copperGeos, 0.07, 0.16, 0.36, -0.14, 0, -2.24);
    addBox(copperGeos, 0.07, 0.16, 0.36,  0.00, 0, -2.24);
    addBox(copperGeos, 0.07, 0.16, 0.36,  0.14, 0, -2.24);
    for (var ci = 0; ci < CARTRIDGE_XS.length; ci++) {
      addBox(darkGeos, 0.54, 0.24, 0.16, CARTRIDGE_XS[ci], 0, -2.18);
      addBox(goldGeos, 0.44, 0.12, 0.12, CARTRIDGE_XS[ci], 0, -2.25);
    }
    addCyl(coldGeos, 0.07, 0.07, 0.24, 10, -MANIFOLD_X, 0, -2.24, Math.PI * 0.5, 0, 0);
    addCyl(hotGeos,  0.07, 0.07, 0.24, 10,  MANIFOLD_X, 0, -2.24, Math.PI * 0.5, 0, 0);

    // Movable Top Lid
    addBox(lidAlGeos, w - 0.10, 0.035, d - 0.08, 0, h * 0.5 - 0.018, zMid);

    var ventItems = [];
    for (var vf = 0; vf < 4; vf++) {
      var vfx = -1.35 + vf * 0.90;
      for (var vs = 0; vs < 3; vs++) {
        ventItems.push({ x: vfx, y: 0.01 + vs * 0.04, z: 4.175, sx: 0.56, sy: 0.018, sz: 0.02 });
      }
    }
    var cyanLedItems = [
      { x: -2.28, y: 0.12, z: 4.215, sx: 0.06, sy: 0.04, sz: 0.03 },
      { x: -1.35, y: 0.13, z: 4.175, sx: 0.05, sy: 0.025, sz: 0.02 },
      { x: -0.45, y: 0.13, z: 4.175, sx: 0.05, sy: 0.025, sz: 0.02 },
      { x:  0.45, y: 0.13, z: 4.175, sx: 0.05, sy: 0.025, sz: 0.02 },
      { x:  1.35, y: 0.13, z: 4.175, sx: 0.05, sy: 0.025, sz: 0.02 }
    ];

    return {
      geoAl: mergeGeos(alGeos),
      geoDark: mergeGeos(darkGeos),
      geoTrim: mergeGeos(trimGeos),
      geoPcbBlue: mergeGeos(pcbBlueGeos),
      geoSilicon: mergeGeos(siliconGeos),
      geoNickel: mergeGeos(nickelGeos),
      geoCopper: mergeGeos(copperGeos),
      geoGold: mergeGeos(goldGeos),
      geoCold: mergeGeos(coldGeos),
      geoHot: mergeGeos(hotGeos),
      geoLidAl: mergeGeos(lidAlGeos),
      ventItems: ventItems,
      cyanLedItems: cyanLedItems
    };
  })();

  function buildSwitchTray(index, centerY) {
    var group = new THREE.Group();
    group.name = 'NVLink_Switch_Tray_' + index;
    group.position.set(0, centerY, 0);

    group.add(enableShadows(new THREE.Mesh(SWITCH_SHARED.geoAl, MAT.chassisAl)));
    group.add(enableShadows(new THREE.Mesh(SWITCH_SHARED.geoDark, MAT.chassisDark)));
    group.add(enableShadows(new THREE.Mesh(SWITCH_SHARED.geoTrim, MAT.bezelTrim)));
    group.add(enableShadows(new THREE.Mesh(SWITCH_SHARED.geoPcbBlue, MAT.pcbBlue)));
    group.add(enableShadows(new THREE.Mesh(SWITCH_SHARED.geoSilicon, MAT.silicon)));
    group.add(enableShadows(new THREE.Mesh(SWITCH_SHARED.geoNickel, MAT.nickelColdPlate)));
    group.add(enableShadows(new THREE.Mesh(SWITCH_SHARED.geoCopper, MAT.copper)));
    group.add(enableShadows(new THREE.Mesh(SWITCH_SHARED.geoGold, MAT.connectorGold)));
    group.add(enableShadows(new THREE.Mesh(SWITCH_SHARED.geoCold, MAT.tubeCold)));
    group.add(enableShadows(new THREE.Mesh(SWITCH_SHARED.geoHot, MAT.tubeHot)));

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.rackSilver, SWITCH_SHARED.ventItems));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.ledCyan, SWITCH_SHARED.cyanLedItems));

    var lidMesh = enableShadows(new THREE.Mesh(SWITCH_SHARED.geoLidAl, MAT.chassisAl));
    group.add(lidMesh);

    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      lidMesh.position.y = 0.28 * u;
    };

    return group;
  }

  // ===========================================================================
  // 5. TOR: 2 x Top Management Switches (with 48-Port RJ45 / SFP Array)
  // ===========================================================================
  var TOR_SHARED = (function () {
    var alGeos = [];
    var darkGeos = [];
    var trimGeos = [];
    var pcbGeos = [];
    var lidGeos = [];

    var w = BAY_W;
    var h = 0.42;
    var d = 4.00; // z in [+0.40 .. +4.40]
    var zMid = 2.40;

    addBox(alGeos, w, 0.04, d, 0, -h * 0.5 + 0.02, zMid);
    addBox(alGeos, 0.06, h - 0.04, d, -w * 0.5 + 0.03, -0.01, zMid);
    addBox(alGeos, 0.06, h - 0.04, d,  w * 0.5 - 0.03, -0.01, zMid);
    addBox(darkGeos, w - 0.12, h - 0.06, 0.14, 0, -0.01, 4.33);
    addBox(darkGeos, w - 0.12, h - 0.06, 0.14, 0, -0.01, 0.47);

    // Front Rack Ears & Console/USB Block
    addBox(trimGeos, 0.24, h - 0.04, 0.14, -2.30, 0, 4.44);
    addBox(trimGeos, 0.24, h - 0.04, 0.14,  2.30, 0, 4.44);
    addBox(trimGeos, 0.34, 0.26, 0.08, -1.92, 0, 4.42);

    // Internal Switch PCB & Finned Heatsink
    addBox(pcbGeos, w - 0.40, 0.03, 3.20, 0, -0.14, 2.40);
    addBox(trimGeos, 1.20, 0.14, 1.10, 0, -0.05, 2.40);

    // Rear Dual Hot-Swap Micro-PSUs & 4 Fan Bays
    addBox(trimGeos, 0.85, 0.28, 0.16, -1.80, 0, 0.36);
    addBox(trimGeos, 0.85, 0.28, 0.16,  1.80, 0, 0.36);

    addBox(lidGeos, w - 0.10, 0.035, d - 0.08, 0, h * 0.5 - 0.018, zMid);

    // 48 Front Network Ports (2 rows x 24 columns) + 4 SFP+ Uplink Cages on Right
    var portCageItems = [];
    var portGoldItems = [];
    var portLedItems = [];

    for (var col = 0; col < 24; col++) {
      var px = -1.52 + Math.floor(col / 6) * 0.08 + col * 0.125;
      for (var row = 0; row < 2; row++) {
        var py = row === 0 ? -0.075 : 0.075;
        portCageItems.push({ x: px, y: py, z: 4.42, sx: 0.095, sy: 0.095, sz: 0.06 });
        portGoldItems.push({ x: px, y: py - 0.015, z: 4.44, sx: 0.065, sy: 0.045, sz: 0.03 });
        portLedItems.push({ x: px - 0.025, y: py + 0.055, z: 4.42, sx: 0.022, sy: 0.016, sz: 0.02 });
      }
    }
    // 4 SFP28 Uplink Ports on Right Side
    for (var sfp = 0; sfp < 4; sfp++) {
      var ux = 1.72 + sfp * 0.12;
      portCageItems.push({ x: ux, y: 0, z: 4.42, sx: 0.095, sy: 0.12, sz: 0.08 });
    }

    return {
      geoAl: mergeGeos(alGeos),
      geoDark: mergeGeos(darkGeos),
      geoTrim: mergeGeos(trimGeos),
      geoPcb: mergeGeos(pcbGeos),
      geoLid: mergeGeos(lidGeos),
      portCageItems: portCageItems,
      portGoldItems: portGoldItems,
      portLedItems: portLedItems
    };
  })();

  function buildTorSwitch(index, centerY) {
    var group = new THREE.Group();
    group.name = 'Management_ToR_Switch_' + index;
    group.position.set(0, centerY, 0);

    group.add(enableShadows(new THREE.Mesh(TOR_SHARED.geoAl, MAT.chassisAl)));
    group.add(enableShadows(new THREE.Mesh(TOR_SHARED.geoDark, MAT.chassisDark)));
    group.add(enableShadows(new THREE.Mesh(TOR_SHARED.geoTrim, MAT.bezelTrim)));
    group.add(enableShadows(new THREE.Mesh(TOR_SHARED.geoPcb, MAT.pcbGreen)));

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.rackSilver, TOR_SHARED.portCageItems));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.connectorGold, TOR_SHARED.portGoldItems));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.nvGreen, TOR_SHARED.portLedItems));

    var lidMesh = enableShadows(new THREE.Mesh(TOR_SHARED.geoLid, MAT.chassisAl));
    group.add(lidMesh);

    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      lidMesh.position.y = 0.24 * u;
    };

    return group;
  }

  // ===========================================================================
  // 6. CARTRIDGE: 4 x Rear Vertical NVLink Copper Cable Backplane Cartridges
  // ===========================================================================
  var CARTRIDGE_SHARED = (function () {
    var spineGeos = [];
    var shroudGeos = [];
    var accentGeos = [];
    var cableGeos = [];
    var collarGeos = [];

    var minY = 3.25;
    var maxY = 17.55;
    var spanH = maxY - minY; // 14.30
    var midY = (minY + maxY) * 0.5; // 10.40

    // Aluminum structural cartridge spine & top/bottom locking handles
    addBox(spineGeos, 0.56, spanH, 0.18, 0, midY, -2.42);
    addBox(spineGeos, 0.60, 0.34, 1.75, 0, maxY + 0.12, -3.28);
    addBox(spineGeos, 0.60, 0.34, 1.75, 0, minY - 0.12, -3.28);
    // Side perforated vertical rails
    addBox(spineGeos, 0.05, spanH, 1.56, -0.27, midY, -3.22);
    addBox(spineGeos, 0.05, spanH, 1.56,  0.27, midY, -3.22);

    // Removable rear protective shroud cover (slides back in onExplode)
    addBox(shroudGeos, 0.58, spanH - 0.10, 0.10, 0, midY, -4.18);
    addBox(shroudGeos, 0.04, spanH - 0.10, 0.34, -0.27, midY, -4.06);
    addBox(shroudGeos, 0.04, spanH - 0.10, 0.34,  0.27, midY, -4.06);
    // Green latch tabs on rear handle
    addBox(accentGeos, 0.22, 0.30, 0.08, 0, midY + 3.20, -4.25);
    addBox(accentGeos, 0.22, 0.30, 0.08, 0, midY - 3.20, -4.25);

    // Dense arched copper twinax cable bundles linking compute trays to middle switch trays
    for (var k = 0; k < 18; k++) {
      var srcY = k < 8 ? COMPUTE_LOW_YS[k] : COMPUTE_HIGH_YS[k - 8];
      var dstY = SWITCH_YS[k % 9];
      var laneX = (k % 2 === 0 ? -0.11 : 0.11);
      var archZ = -3.05 - (k % 5) * 0.18;
      var midCableY = (srcY + dstY) * 0.5;
      addTube(
        cableGeos,
        [
          [laneX, srcY, -2.52],
          [laneX, srcY + (dstY - srcY) * 0.18, archZ],
          [laneX, midCableY, archZ - 0.22],
          [laneX, dstY - (dstY - srcY) * 0.18, archZ],
          [laneX, dstY, -2.52]
        ],
        0.046,
        12,
        6
      );
      // Copper/metallic crimp collars near exits
      addCyl(collarGeos, 0.06, 0.06, 0.12, 8, laneX, srcY, -2.62, Math.PI * 0.5, 0, 0);
    }

    // 27 rows of blind-mate backplane connector blocks facing +z (InstancedMesh templates)
    var connBodyItems = [];
    var connPinItems = [];
    for (i = 0; i < ALL_COMPUTE_SWITCH_YS.length; i++) {
      var cy = ALL_COMPUTE_SWITCH_YS[i];
      connBodyItems.push({ x: 0, y: cy, z: -2.30, sx: 0.48, sy: 0.20, sz: 0.14 });
      connPinItems.push({ x: -0.12, y: cy, z: -2.22, sx: 0.14, sy: 0.10, sz: 0.08 });
      connPinItems.push({ x:  0.12, y: cy, z: -2.22, sx: 0.14, sy: 0.10, sz: 0.08 });
    }

    return {
      geoSpine: mergeGeos(spineGeos),
      geoShroud: mergeGeos(shroudGeos),
      geoAccent: mergeGeos(accentGeos),
      geoCable: mergeGeos(cableGeos),
      geoCollar: mergeGeos(collarGeos),
      connBodyItems: connBodyItems,
      connPinItems: connPinItems
    };
  })();

  function buildCartridge(index, posX) {
    var group = new THREE.Group();
    group.name = 'NVLink_Cable_Cartridge_' + index;
    group.position.set(posX, 0, 0);

    group.add(enableShadows(new THREE.Mesh(CARTRIDGE_SHARED.geoSpine, MAT.chassisAl)));
    group.add(enableShadows(new THREE.Mesh(CARTRIDGE_SHARED.geoCable, MAT.cableJacket)));
    group.add(enableShadows(new THREE.Mesh(CARTRIDGE_SHARED.geoCollar, MAT.copper)));

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.rackDark, CARTRIDGE_SHARED.connBodyItems));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.connectorGold, CARTRIDGE_SHARED.connPinItems));

    var shroudGrp = new THREE.Group();
    shroudGrp.add(enableShadows(new THREE.Mesh(CARTRIDGE_SHARED.geoShroud, MAT.chassisDark)));
    shroudGrp.add(enableShadows(new THREE.Mesh(CARTRIDGE_SHARED.geoAccent, MAT.nvGreen)));
    group.add(shroudGrp);

    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      shroudGrp.position.z = -0.65 * u;
    };

    return group;
  }

  // ===========================================================================
  // 7. MANIFOLD: 2 x Rear Vertical Liquid Cooling Manifolds (Cold Left / Hot Right)
  // ===========================================================================
  function buildManifold(isHot) {
    var group = new THREE.Group();
    group.name = isHot ? 'Liquid_Manifold_Hot_Return' : 'Liquid_Manifold_Cold_Supply';

    var mx = isHot ? MANIFOLD_X : -MANIFOLD_X;
    var mz = MANIFOLD_Z;
    group.position.set(mx, 0, mz);

    var colorMat = isHot ? MAT.tubeHot : MAT.tubeCold;
    var pipeGeos = [];
    var colorGeos = [];
    var bracketGeos = [];

    var minY = 1.40;
    var maxY = 18.20;
    var pipeH = maxY - minY;
    var pipeMidY = (minY + maxY) * 0.5;

    // Main vertical stainless-steel manifold riser pipe + anodized color collector bar
    addCyl(pipeGeos, 0.14, 0.14, pipeH, 14, 0, pipeMidY, 0);
    addBox(colorGeos, 0.20, pipeH - 0.40, 0.14, 0, pipeMidY, 0.15);

    // Top air-bleed valve, cap & pressure gauge dial
    addCyl(pipeGeos, 0.18, 0.18, 0.16, 14, 0, maxY + 0.08, 0);
    addCyl(colorGeos, 0.09, 0.09, 0.24, 10, 0, maxY + 0.28, 0);
    addCyl(pipeGeos, 0.14, 0.14, 0.08, 12, 0, maxY - 0.25, -0.18, Math.PI * 0.5, 0, 0);

    // Bottom inlet/outlet elbow pointing toward -x (toward external CDU!)
    var portY = isHot ? 2.40 : 1.40;
    addCyl(pipeGeos, 0.18, 0.18, 0.16, 14, 0, minY, 0);
    addTube(colorGeos, [[0, minY, 0], [0, portY, -0.35], [-0.45, portY, -0.35], [-0.72, portY, 0]], 0.10, 10, 8);
    addCyl(pipeGeos, 0.16, 0.16, 0.10, 12, -0.72, portY, 0, 0, 0, Math.PI * 0.5);

    // Mounting brackets tying manifold to rear frame uprights
    var brYs = [3.20, 7.46, 12.24, 17.54];
    for (i = 0; i < brYs.length; i++) {
      addBox(bracketGeos, 0.36, 0.10, 0.48, isHot ? 0.24 : -0.24, brYs[i], 0.12);
    }

    group.add(makeMergedMesh(pipeGeos, MAT.stainless));
    group.add(makeMergedMesh(colorGeos, colorMat));
    group.add(makeMergedMesh(bracketGeos, MAT.rackMid));

    // 27 Quick-Disconnect Couplings (QDCs) aligned with all compute & switch trays
    var qdcBodyItems = [];
    var qdcCollarItems = [];
    for (i = 0; i < ALL_COMPUTE_SWITCH_YS.length; i++) {
      var qy = ALL_COMPUTE_SWITCH_YS[i];
      // Coupling spans forward from manifold (z = 0 local -> -3.65 world) toward tray rear (z = -2.24 world)
      qdcBodyItems.push({ x: 0, y: qy, z: 0.62, sx: 0.13, sy: 0.13, sz: 1.05 });
      qdcCollarItems.push({ x: 0, y: qy, z: 1.12, sx: 0.17, sy: 0.17, sz: 0.20 });
    }
    group.add(buildInstanced(GEO_UNIT_CYL_Z, MAT.stainless, qdcBodyItems));
    group.add(buildInstanced(GEO_UNIT_CYL_Z, colorMat, qdcCollarItems));

    return group;
  }

  // ===========================================================================
  // 8. CDU: External Coolant Distribution Unit (Floor-standing at -X, y = 0)
  // ===========================================================================
  function buildCDU() {
    var group = new THREE.Group();
    group.name = 'External_CDU_Unit';
    // Placed outside the rack on the -x side (x in [-7.4 .. -3.6], z in [-4.2 .. +2.6], y = 0 .. 14.8)
    var cx = -5.50;
    var cz = -0.80;
    group.position.set(cx, 0, cz);

    var frameGeos = [];
    var bodyGeos = [];
    var rubberGeos = [];
    var pumpGeos = [];
    var silverGeos = [];
    var stainlessGeos = [];
    var coldPipeGeos = [];
    var hotPipeGeos = [];

    var cw = 3.80;
    var ch = 14.80;
    var cd = 6.80;

    // --- Base Plinth & Leveling Feet (bottom y = 0.00) ---
    var cFeet = [[-1.65, -3.10], [1.65, -3.10], [-1.65, 3.10], [1.65, 3.10]];
    for (i = 0; i < cFeet.length; i++) {
      addCyl(rubberGeos, 0.22, 0.24, 0.08, 12, cFeet[i][0], 0.04, cFeet[i][1]);
      addCyl(silverGeos, 0.08, 0.08, 0.30, 8, cFeet[i][0], 0.23, cFeet[i][1]);
    }
    addBox(frameGeos, cw, 0.36, cd, 0, 0.54, 0);

    // --- CDU Cabinet Frame (Openable on -X & semi-transparent front/side) ---
    addBox(frameGeos, 0.26, ch - 0.72, 0.26, -cw * 0.5 + 0.13, 7.58,  cd * 0.5 - 0.13);
    addBox(frameGeos, 0.26, ch - 0.72, 0.26,  cw * 0.5 - 0.13, 7.58,  cd * 0.5 - 0.13);
    addBox(frameGeos, 0.26, ch - 0.72, 0.26, -cw * 0.5 + 0.13, 7.58, -cd * 0.5 + 0.13);
    addBox(frameGeos, 0.26, ch - 0.72, 0.26,  cw * 0.5 - 0.13, 7.58, -cd * 0.5 + 0.13);
    // Top roof & upper louver hood
    addBox(frameGeos, cw, 0.40, cd, 0, ch - 0.20, 0);
    addBox(bodyGeos, cw - 0.18, ch - 0.90, 0.16, 0, 7.58, -cd * 0.5 + 0.08);
    // Front lower/upper solid panels + middle HMI control bay
    addBox(bodyGeos, cw - 0.28, 4.40, 0.16, 0, 2.92, cd * 0.5 - 0.08);
    addBox(bodyGeos, cw - 0.28, 4.60, 0.16, 0, 12.10, cd * 0.5 - 0.08);
    addBox(frameGeos, cw - 0.28, 4.80, 0.16, 0, 7.50, cd * 0.5 - 0.08);

    // --- Dual Redundant Centrifugal Pumps (y ~ 2.0 .. 3.6) ---
    for (var ps = -1; ps <= 1; ps += 2) {
      var px = ps * 0.85;
      addBox(silverGeos, 1.20, 0.20, 2.20, px, 0.82, 0.60);
      // Electric drive motor (finned cylinder)
      addCyl(pumpGeos, 0.54, 0.54, 1.50, 14, px, 1.55, 1.05, Math.PI * 0.5, 0, 0);
      // Volute pump head
      addCyl(stainlessGeos, 0.64, 0.64, 0.42, 16, px, 1.65, -0.05, Math.PI * 0.5, 0, 0);
      addCyl(pumpGeos, 0.22, 0.22, 0.85, 12, px, 2.35, -0.05);
    }

    // --- Brazed Plate Heat Exchanger (HX, y ~ 5.2 .. 8.8) ---
    addBox(silverGeos, 2.20, 0.26, 2.20, 0, 4.95, -0.60);
    addBox(stainlessGeos, 1.85, 0.24, 1.75, 0, 5.20, -0.60);
    addBox(stainlessGeos, 1.85, 0.24, 1.75, 0, 8.90, -0.60);
    // Secondary facility water pipes exiting top of HX
    addCyl(stainlessGeos, 0.20, 0.20, 5.60, 12, -0.65, 11.75, -0.95);
    addCyl(stainlessGeos, 0.20, 0.20, 5.60, 12,  0.65, 11.75, -0.95);

    // --- Coolant Expansion Tank / Reservoir (y ~ 11.0 .. 13.6) ---
    addCyl(silverGeos, 0.72, 0.72, 2.60, 16, -0.75, 12.10, 1.15);
    addCyl(pumpGeos, 0.75, 0.75, 0.20, 16, -0.75, 13.45, 1.15);
    addCyl(pumpGeos, 0.75, 0.75, 0.20, 16, -0.75, 10.75, 1.15);

    // --- Internal & Rack-Connecting Supply (Cold) / Return (Hot) Piping ---
    // Cold Supply: Pump headers -> HX -> exits +x at y=1.40, z=-2.85 (world z = -3.65!)
    addTube(coldPipeGeos, [[-0.85, 2.75, -0.05], [0.0, 2.75, -0.05], [0.85, 2.75, -0.05]], 0.13, 10, 8);
    addTube(coldPipeGeos, [[0.0, 2.75, -0.05], [0.0, 4.20, -0.05], [-0.45, 5.20, -0.60]], 0.14, 10, 8);
    addTube(coldPipeGeos, [[0.85, 1.65, -0.26], [0.85, 1.40, -1.65], [1.45, 1.40, -2.85], [2.65, 1.40, -2.85]], 0.14, 14, 8);

    // Hot Return: Enters from rack at x=+2.65, y=2.40, z=-2.85 -> HX top -> Reservoir
    addTube(hotPipeGeos, [[2.65, 2.40, -2.85], [1.35, 2.40, -2.85], [0.85, 5.20, -1.55], [0.55, 8.95, -0.60]], 0.14, 14, 8);
    addTube(hotPipeGeos, [[0.55, 8.95, -0.60], [0.0, 10.20, 0.65], [-0.75, 10.80, 1.15]], 0.13, 12, 8);

    group.add(makeMergedMesh(frameGeos, MAT.rackDark));
    group.add(makeMergedMesh(bodyGeos, MAT.cduBody));
    group.add(makeMergedMesh(rubberGeos, MAT.rubberFoot));
    group.add(makeMergedMesh(pumpGeos, MAT.cduPump));
    group.add(makeMergedMesh(silverGeos, MAT.rackSilver));
    group.add(makeMergedMesh(stainlessGeos, MAT.stainless));
    group.add(makeMergedMesh(coldPipeGeos, MAT.tubeCold));
    group.add(makeMergedMesh(hotPipeGeos, MAT.tubeHot));

    // Stacked HX Plates (16 parallel stainless plates via InstancedMesh)
    var hxItems = [];
    for (i = 0; i < 16; i++) {
      hxItems.push({ x: 0, y: 5.42 + i * 0.22, z: -0.60, sx: 1.72, sy: 0.08, sz: 1.60 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.stainless, hxItems));

    // Pipe Flanges along external rack-bound pipes
    var flangeItems = [
      { x: 1.92, y: 1.40, z: -2.85, sx: 0.36, sy: 0.36, sz: 0.10 },
      { x: 2.65, y: 1.40, z: -2.85, sx: 0.38, sy: 0.38, sz: 0.12 },
      { x: 1.92, y: 2.40, z: -2.85, sx: 0.36, sy: 0.36, sz: 0.10 },
      { x: 2.65, y: 2.40, z: -2.85, sx: 0.38, sy: 0.38, sz: 0.12 }
    ];
    group.add(buildInstanced(GEO_UNIT_CYL_Z, MAT.stainless, flangeItems));

    // --- Front HMI Touchscreen & Control Panel ---
    var hmiBox = enableShadows(new THREE.Mesh(new THREE.BoxGeometry(1.70, 1.25, 0.14), MAT.chassisDark));
    hmiBox.position.set(0, 8.20, cd * 0.5 + 0.02);
    group.add(hmiBox);

    var hmiScreen = enableShadows(new THREE.Mesh(new THREE.BoxGeometry(1.46, 1.00, 0.04), MAT.cduScreen));
    hmiScreen.position.set(0, 8.20, cd * 0.5 + 0.09);
    group.add(hmiScreen);

    var hmiBars = enableShadows(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.03), MAT.nvGreen));
    hmiBars.position.set(-0.14, 8.42, cd * 0.5 + 0.11);
    group.add(hmiBars);

    var eStop = enableShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.14, 12), MAT.tubeHot));
    eStop.rotation.x = Math.PI * 0.5;
    eStop.position.set(1.20, 7.20, cd * 0.5 + 0.06);
    group.add(eStop);

    // --- Movable Left Service Door (-X side, slides outward on explode) ---
    var doorGrp = new THREE.Group();
    var doorFrame = [];
    addBox(doorFrame, 0.10, 13.80, 0.24, -cw * 0.5 + 0.02, 7.58,  2.95);
    addBox(doorFrame, 0.10, 13.80, 0.24, -cw * 0.5 + 0.02, 7.58, -2.95);
    addBox(doorFrame, 0.10, 0.24, 6.14, -cw * 0.5 + 0.02, 14.36, 0);
    addBox(doorFrame, 0.10, 0.24, 6.14, -cw * 0.5 + 0.02,  0.80, 0);
    doorGrp.add(makeMergedMesh(doorFrame, MAT.cduBody));

    var doorWin = new THREE.Mesh(new THREE.BoxGeometry(0.03, 13.32, 5.66), MAT.rackSidePanel);
    doorWin.position.set(-cw * 0.5 + 0.02, 7.58, 0);
    doorWin.castShadow = false;
    doorWin.receiveShadow = true;
    doorGrp.add(doorWin);
    group.add(doorGrp);

    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      doorGrp.position.x = -0.68 * u;
    };

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable Rack Components
  // Allowed IDs ONLY: 'frame', 'power', 'compute', 'switch', 'tor', 'cartridge', 'manifold', 'cdu'
  // ===========================================================================
  var parts = [];

  // 1. Frame (Rack Skeleton & Side Panels)
  parts.push({
    id: 'frame',
    obj: buildFrame(),
    ex: [0, 0, 0]
  });

  // 2. Power Shelves (4 Lower + 4 Upper = 8) + Rear Vertical Copper Busbar
  for (i = 0; i < ALL_POWER_YS.length; i++) {
    parts.push({
      id: 'power',
      obj: buildPowerShelf(i, ALL_POWER_YS[i]),
      ex: [0, 0, i % 2 === 0 ? 5.2 : 11.8]
    });
  }
  parts.push({
    id: 'power',
    obj: buildVerticalBusbar(),
    ex: [0, 0, -2.9]
  });

  // 3. Lower Compute Trays (8)
  for (i = 0; i < COMPUTE_LOW_YS.length; i++) {
    parts.push({
      id: 'compute',
      obj: buildComputeTray(i, COMPUTE_LOW_YS[i]),
      ex: [0, 0, i % 2 === 0 ? 7.0 : 13.8]
    });
  }

  // 4. Middle NVLink Switch Trays (9)
  for (i = 0; i < SWITCH_YS.length; i++) {
    parts.push({
      id: 'switch',
      obj: buildSwitchTray(i, SWITCH_YS[i]),
      ex: [0, 0, i % 2 === 0 ? 6.2 : 13.0]
    });
  }

  // 5. Upper Compute Trays (10)
  for (i = 0; i < COMPUTE_HIGH_YS.length; i++) {
    parts.push({
      id: 'compute',
      obj: buildComputeTray(8 + i, COMPUTE_HIGH_YS[i]),
      ex: [0, 0, i % 2 === 0 ? 7.0 : 13.8]
    });
  }

  // 6. Top Management Switches (2)
  for (i = 0; i < TOR_YS.length; i++) {
    parts.push({
      id: 'tor',
      obj: buildTorSwitch(i, TOR_YS[i]),
      ex: [0, 0, i % 2 === 0 ? 4.6 : 9.2]
    });
  }

  // 7. Rear NVLink Copper Cable Backplane Cartridges (4)
  var cartEx = [
    [-0.90, 0, -5.80],
    [-0.30, 0, -6.60],
    [ 0.30, 0, -6.60],
    [ 0.90, 0, -5.80]
  ];
  for (i = 0; i < CARTRIDGE_XS.length; i++) {
    parts.push({
      id: 'cartridge',
      obj: buildCartridge(i, CARTRIDGE_XS[i]),
      ex: cartEx[i]
    });
  }

  // 8. Rear Vertical Liquid Cooling Manifolds (Left = Cold Supply, Right = Hot Return)
  parts.push({
    id: 'manifold',
    obj: buildManifold(false),
    ex: [-1.80, 0, -3.60]
  });
  parts.push({
    id: 'manifold',
    obj: buildManifold(true),
    ex: [1.80, 0, -3.60]
  });

  // 9. External Coolant Distribution Unit (CDU on -X side)
  parts.push({
    id: 'cdu',
    obj: buildCDU(),
    ex: [-4.00, 0, 0]
  });

  return parts;
};
