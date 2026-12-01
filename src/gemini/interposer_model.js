window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;
// TSMC CoWoS-L Interposer (Cross-Section Cutaway) - Procedural 3D Exploded Model (Three.js r128 UMD)
window.GEMINI_MODELS.interposer = function (THREE) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Shared Math Temporaries (reused during setup to avoid allocations)
  // ---------------------------------------------------------------------------
  var _mat4 = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();
  var _color = new THREE.Color();

  // ---------------------------------------------------------------------------
  // Shared Material Palette (MeshStandardMaterial ONLY, mid-high lightness)
  // High contrast and legibility against both light and dark backgrounds
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: roughness,
      metalness: metalness
    });
  }

  var MAT = {
    // Silica-Filled Epoxy Molding Compound (EMC)
    moldBody: stdMat(0x7e8896, 0.62, 0.08),
    moldAdhesive: stdMat(0x5b6878, 0.54, 0.12),
    moldViaBore: stdMat(0x4b5666, 0.48, 0.24),

    // Multi-Layer Organic RDL Dielectrics (3 Frontside PID layers + 1 Backside Passivation)
    rdlDielectric1: stdMat(0x5a8fb8, 0.42, 0.12),
    rdlDielectric2: stdMat(0x69a1ca, 0.40, 0.12),
    rdlDielectric3: stdMat(0x7ab2da, 0.38, 0.12),
    rdlBackside: stdMat(0x4e967e, 0.44, 0.10),

    // Electroplated Copper, Gold UBM, and Solder Interconnects
    copper: stdMat(0xe08d58, 0.25, 0.80),
    copperBright: stdMat(0xeca16a, 0.22, 0.82),
    copperDark: stdMat(0xc47546, 0.30, 0.76),
    gold: stdMat(0xe6ba58, 0.22, 0.82),
    solderBright: stdMat(0xc5d1de, 0.20, 0.78),

    // Embedded Local Silicon Interconnect (LSI) Bridges
    lsiSilicon: stdMat(0x6c8fb6, 0.20, 0.70),
    lsiBeolOxide: stdMat(0x9cb6d2, 0.30, 0.34),

    // Embedded Deep Trench Capacitors (eDTC)
    dtcSilicon: stdMat(0x8e7aaf, 0.26, 0.56),
    dtcTrenchOxide: stdMat(0xb8cde2, 0.28, 0.28),
    dtcElectrode: stdMat(0xdca952, 0.24, 0.78)
  };

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Three.js r128 Core Built-Ins Only)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  // Self-contained BufferGeometry merger (r128 UMD has no BufferGeometryUtils)
  function mergeGeometries(geos) {
    var nonIndexed = [];
    var totalVerts = 0;
    var i, g;
    for (i = 0; i < geos.length; i++) {
      g = geos[i].index ? geos[i].toNonIndexed() : geos[i].clone();
      if (!g.attributes.normal) g.computeVertexNormals();
      totalVerts += g.attributes.position.count;
      nonIndexed.push(g);
    }
    var positions = new Float32Array(totalVerts * 3);
    var normals = new Float32Array(totalVerts * 3);
    var offset = 0;
    for (i = 0; i < nonIndexed.length; i++) {
      g = nonIndexed[i];
      positions.set(g.attributes.position.array, offset);
      normals.set(g.attributes.normal.array, offset);
      offset += g.attributes.position.array.length;
      g.dispose();
    }
    var merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    merged.computeBoundingBox();
    merged.computeBoundingSphere();
    return merged;
  }

  // CW rounded rectangular hole path in 2D shape coordinates (world z maps to shape -y)
  function createRoundedHolePath(cx, cy, w, d, r) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var rr = Math.min(r || 0, hw * 0.45, hd * 0.45);
    var path = new THREE.Path();
    path.moveTo(cx - hw + rr, cy + hd);
    path.lineTo(cx + hw - rr, cy + hd);
    if (rr > 0) path.quadraticCurveTo(cx + hw, cy + hd, cx + hw, cy + hd - rr);
    path.lineTo(cx + hw, cy - hd + rr);
    if (rr > 0) path.quadraticCurveTo(cx + hw, cy - hd, cx + hw - rr, cy - hd);
    path.lineTo(cx - hw + rr, cy - hd);
    if (rr > 0) path.quadraticCurveTo(cx - hw, cy - hd, cx - hw, cy - hd + rr);
    path.lineTo(cx - hw, cy + hd - rr);
    if (rr > 0) path.quadraticCurveTo(cx - hw, cy + hd, cx - hw + rr, cy + hd);
    path.closePath();
    return path;
  }

  // CCW slab shape: crisp front cross-section cut at world z = +D/2 (shape y = -D/2),
  // smoothly rounded outer corners on the rear package edge at world z = -D/2 (shape y = +D/2)
  function createCutawaySlabGeometry(w, h, d, backR, yBottom) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var rr = Math.min(backR || 0, hw * 0.4, hd * 0.4);
    var shape = new THREE.Shape();
    shape.moveTo(-hw, -hd);
    shape.lineTo(hw, -hd);
    shape.lineTo(hw, hd - rr);
    if (rr > 0) shape.quadraticCurveTo(hw, hd, hw - rr, hd);
    shape.lineTo(-hw + rr, hd);
    if (rr > 0) shape.quadraticCurveTo(-hw, hd, -hw, hd - rr);
    shape.lineTo(-hw, -hd);
    shape.closePath();

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: h,
      bevelEnabled: false,
      curveSegments: 4
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBottom, 0);
    return geo;
  }

  // Build an InstancedMesh from an array of { x, y, z, sx, sy, sz, rx, ry, rz, color }
  function buildInstanced(geo, mat, items, useInstanceColor) {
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
      if (useInstanceColor && it.color !== undefined) {
        _color.setHex(it.color);
        mesh.setColorAt(i, _color);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (useInstanceColor && mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
    return mesh;
  }

  // ---------------------------------------------------------------------------
  // Master Parametric Dimensions (~1.0 unit wide, assembled centered at origin)
  // Vertical stackup spans y in [-0.168, +0.168] (total height 0.336)
  // Front precision cross-section cut plane lies at z = +0.340
  // ---------------------------------------------------------------------------
  var W = 1.04;
  var HW = W * 0.5;   // 0.520
  var D = 0.68;
  var HD = D * 0.5;   // 0.340
  var BACK_R = 0.022;

  // Vertical Y boundaries (assembled state, t = 0)
  var Y_C4_BOT = -0.168;
  var Y_C4_TOP = -0.114;
  var Y_RDLB_BOT = -0.114;
  var Y_RDLB_TOP = -0.088;
  var Y_MOLD_BOT = -0.088;
  var Y_MOLD_MID = -0.044; // Floor of shallower LSI pockets; full depth for DTC & TIV
  var Y_MOLD_TOP = 0.044;
  var Y_LSI_BOT = -0.042;
  var Y_LSI_TOP = 0.044;
  var Y_RDL1_BOT = 0.044;
  var Y_RDL_LAYER_H = 0.028; // 3 frontside RDL layers: [0.044..0.072..0.100..0.128]
  var Y_UBUMP_BOT = 0.128;

  // Embedded Silicon Coordinates: 6 LSI Bridges (3 front cutaway + 3 rear) & 4 DTCs (2 front + 2 rear)
  var POCKET_CLEAR = 0.003;
  var FRONT_Z0 = 0.174;
  var FRONT_Z1 = HD;         // 0.340 (flush with cutaway face)
  var FRONT_D = FRONT_Z1 - FRONT_Z0;       // 0.166
  var FRONT_CZ = (FRONT_Z0 + FRONT_Z1) * 0.5; // 0.257
  var FRONT_BAY_Z = FRONT_Z0 - POCKET_CLEAR;  // 0.171

  var REAR_Z0 = -0.200;
  var REAR_Z1 = -0.024;
  var REAR_D = REAR_Z1 - REAR_Z0;          // 0.176
  var REAR_CZ = (REAR_Z0 + REAR_Z1) * 0.5; // -0.112

  var LSI_SPECS = [
    // Front cutaway row (flush at z = +0.340)
    { cx: -0.315, cz: FRONT_CZ, w: 0.094, d: FRONT_D, isFront: true, kind: 'hbm', fanX: -0.018, fanZ: 0.014 },
    { cx:  0.000, cz: FRONT_CZ, w: 0.124, d: FRONT_D, isFront: true, kind: 'd2d', fanX:  0.000, fanZ: 0.014 },
    { cx:  0.315, cz: FRONT_CZ, w: 0.094, d: FRONT_D, isFront: true, kind: 'hbm', fanX:  0.018, fanZ: 0.014 },
    // Rear enclosed row
    { cx: -0.315, cz: REAR_CZ,  w: 0.094, d: REAR_D,  isFront: false, kind: 'hbm', fanX: -0.018, fanZ: -0.014 },
    { cx:  0.000, cz: REAR_CZ,  w: 0.124, d: REAR_D,  isFront: false, kind: 'd2d', fanX:  0.000, fanZ: -0.014 },
    { cx:  0.315, cz: REAR_CZ,  w: 0.094, d: REAR_D,  isFront: false, kind: 'hbm', fanX:  0.018, fanZ: -0.014 }
  ];

  var DTC_SPECS = [
    // Front cutaway row (deep trenches sliced open at z = +0.340)
    { cx: -0.165, cz: FRONT_CZ, w: 0.112, d: FRONT_D, isFront: true,  fanX: -0.014, fanZ: 0.014 },
    { cx:  0.165, cz: FRONT_CZ, w: 0.112, d: FRONT_D, isFront: true,  fanX:  0.014, fanZ: 0.014 },
    // Rear enclosed row
    { cx: -0.165, cz: REAR_CZ,  w: 0.112, d: REAR_D,  isFront: false, fanX: -0.014, fanZ: -0.014 },
    { cx:  0.165, cz: REAR_CZ,  w: 0.112, d: REAR_D,  isFront: false, fanX:  0.014, fanZ: -0.014 }
  ];

  // Through-InFO Via (TIV) Master Layout (81 copper pillars strictly outside all 10 pockets)
  var FLUTE_R = 0.0112;
  var FLUTE_Z = 0.3292;
  var FLUTE_XS = [-0.476, -0.408, -0.2445, -0.0855, 0.0855, 0.2445, 0.408, 0.476];
  var WING_XS = [-0.476, -0.408, 0.408, 0.476];
  var RIB_XS = [-0.2445, -0.0855, 0.0855, 0.2445];
  var FULL_ROW_XS = [];
  (function () {
    for (var i = 0; i < 15; i++) {
      FULL_ROW_XS.push(-0.476 + i * 0.068);
    }
  })();

  var TIV_POINTS = [];
  (function () {
    var i;
    function pushRow(xs, z, isFluted) {
      for (var k = 0; k < xs.length; k++) {
        TIV_POINTS.push({ x: xs[k], z: z, isFluted: !!isFluted });
      }
    }
    pushRow(FULL_ROW_XS, -0.278, false);
    pushRow(WING_XS, -0.198, false);
    pushRow(WING_XS, -0.118, false);
    pushRow(RIB_XS, -0.118, false);
    pushRow(WING_XS, -0.038, false);
    pushRow(FULL_ROW_XS, 0.036, false);
    pushRow(FULL_ROW_XS, 0.112, false);
    pushRow(WING_XS, 0.188, false);
    pushRow(WING_XS, 0.258, false);
    pushRow(RIB_XS, 0.258, false);
    pushRow(FLUTE_XS, FLUTE_Z, true);
  })();

  // Upper Micro-Bump Grid (216 total: 120 standard power/ground + 96 dense fine-pitch LSI I/O)
  var UBUMP_POINTS = [];
  (function () {
    var stdXs = [-0.476, -0.422, -0.236, -0.188, -0.140, -0.092, 0.092, 0.140, 0.188, 0.236, 0.422, 0.476];
    var ix, iz;
    for (ix = 0; ix < stdXs.length; ix++) {
      for (iz = 0; iz < 10; iz++) {
        UBUMP_POINTS.push({ x: stdXs[ix], z: -0.290 + iz * 0.065, dense: false });
      }
    }
    var denseXs = [-0.344, -0.286, -0.032, 0.032, 0.286, 0.344];
    for (ix = 0; ix < denseXs.length; ix++) {
      for (iz = 0; iz < 16; iz++) {
        UBUMP_POINTS.push({ x: denseXs[ix], z: -0.300 + iz * 0.040, dense: true });
      }
    }
  })();

  // Lower C4 Solder Bump Grid (88 flip-chip solder balls: 11 x 8)
  var C4_POINTS = [];
  (function () {
    for (var ix = 0; ix < 11; ix++) {
      var bx = -0.450 + ix * 0.090;
      for (var iz = 0; iz < 8; iz++) {
        var bz = -0.275 + iz * 0.080;
        C4_POINTS.push({ x: bx, z: bz });
      }
    }
  })();

  // Shared Primitive Geometries for InstancedMeshes
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_CYL6 = new THREE.CylinderGeometry(1, 1, 1, 6, 1);
  var GEO_CYL8 = new THREE.CylinderGeometry(1, 1, 1, 8, 1);
  var GEO_UBUMP_PILLAR = new THREE.CylinderGeometry(0.0070, 0.0078, 0.022, 6, 1);
  var GEO_UBUMP_DOME = new THREE.SphereGeometry(0.0092, 7, 4);
  var GEO_C4_UBM = new THREE.CylinderGeometry(0.0170, 0.0150, 0.007, 8, 1);
  var GEO_C4_BALL = new THREE.SphereGeometry(0.0240, 9, 6);

  // Merged composite unit geometry for a single electroplated copper TIV pillar with top/bottom capture flanges
  var GEO_TIV_PILLAR = (function () {
    var hTotal = Y_MOLD_TOP - Y_MOLD_BOT; // 0.132
    var flangeH = 0.004;
    var shaftH = hTotal - flangeH * 2;    // 0.124
    var shaft = new THREE.CylinderGeometry(0.0085, 0.0085, shaftH, 8, 1, true);
    var topFlange = new THREE.CylinderGeometry(0.0102, 0.0085, flangeH, 8, 1);
    topFlange.translate(0, (hTotal - flangeH) * 0.5, 0);
    var botFlange = new THREE.CylinderGeometry(0.0085, 0.0102, flangeH, 8, 1);
    botFlange.translate(0, -(hTotal - flangeH) * 0.5, 0);
    var merged = mergeGeometries([shaft, topFlange, botFlange]);
    shaft.dispose();
    topFlange.dispose();
    botFlange.dispose();
    return merged;
  })();

  // ===========================================================================
  // 1. MOLD: Silica-Filled Epoxy Molding Compound with Carved Pockets & TIV Flutes
  // ===========================================================================
  function createMoldTierGeometry(yBottom, h, includeLsiCavities) {
    var shape = new THREE.Shape();
    var syFront = -HD;             // world z = +0.340
    var syBack = HD;               // world z = -0.340
    var syBayBack = -FRONT_BAY_Z;  // world z = +0.171 -> shape y = -0.171
    var syFluteC = -FLUTE_Z;       // world z = +0.3292 -> shape y = -0.3292
    var bayR = 0.006;

    // Collect ordered front-edge cutouts (open bays + semi-circular TIV flutes) from left (-X) to right (+X)
    var features = [];
    var i;
    for (i = 0; i < FLUTE_XS.length; i++) {
      features.push({ kind: 'flute', cx: FLUTE_XS[i], x0: FLUTE_XS[i] - FLUTE_R });
    }
    for (i = 0; i < DTC_SPECS.length; i++) {
      if (DTC_SPECS[i].isFront) {
        var dc = DTC_SPECS[i];
        var dhw = dc.w * 0.5 + POCKET_CLEAR;
        features.push({ kind: 'bay', x0: dc.cx - dhw, x1: dc.cx + dhw });
      }
    }
    if (includeLsiCavities) {
      for (i = 0; i < LSI_SPECS.length; i++) {
        if (LSI_SPECS[i].isFront) {
          var lc = LSI_SPECS[i];
          var lhw = lc.w * 0.5 + POCKET_CLEAR;
          features.push({ kind: 'bay', x0: lc.cx - lhw, x1: lc.cx + lhw });
        }
      }
    }
    features.sort(function (a, b) { return a.x0 - b.x0; });

    // Trace CCW outer perimeter starting at front-left corner (-HW, -HD)
    shape.moveTo(-HW, syFront);
    for (i = 0; i < features.length; i++) {
      var ft = features[i];
      if (ft.kind === 'flute') {
        var fcx = ft.cx;
        shape.lineTo(fcx - FLUTE_R, syFront);
        shape.lineTo(fcx - FLUTE_R, syFluteC);
        for (var s = 1; s <= 6; s++) {
          var ang = Math.PI * (1 - s / 6);
          shape.lineTo(fcx + FLUTE_R * Math.cos(ang), syFluteC + FLUTE_R * Math.sin(ang));
        }
        shape.lineTo(fcx + FLUTE_R, syFront);
      } else {
        shape.lineTo(ft.x0, syFront);
        shape.lineTo(ft.x0, syBayBack - bayR);
        shape.quadraticCurveTo(ft.x0, syBayBack, ft.x0 + bayR, syBayBack);
        shape.lineTo(ft.x1 - bayR, syBayBack);
        shape.quadraticCurveTo(ft.x1, syBayBack, ft.x1, syBayBack - bayR);
        shape.lineTo(ft.x1, syFront);
      }
    }

    // Complete right edge, rounded back-right corner, back edge, rounded back-left corner, left edge
    shape.lineTo(HW, syFront);
    shape.lineTo(HW, syBack - BACK_R);
    shape.quadraticCurveTo(HW, syBack, HW - BACK_R, syBack);
    shape.lineTo(-HW + BACK_R, syBack);
    shape.quadraticCurveTo(-HW, syBack, -HW, syBack - BACK_R);
    shape.lineTo(-HW, syFront);
    shape.closePath();

    // Carve closed CW rear interior cavities (DTC through-holes always; LSI pockets on upper tier)
    var rearPocketD = REAR_D + POCKET_CLEAR * 2;
    for (i = 0; i < DTC_SPECS.length; i++) {
      if (!DTC_SPECS[i].isFront) {
        shape.holes.push(createRoundedHolePath(
          DTC_SPECS[i].cx, -DTC_SPECS[i].cz, DTC_SPECS[i].w + POCKET_CLEAR * 2, rearPocketD, 0.005
        ));
      }
    }
    if (includeLsiCavities) {
      for (i = 0; i < LSI_SPECS.length; i++) {
        if (!LSI_SPECS[i].isFront) {
          shape.holes.push(createRoundedHolePath(
            LSI_SPECS[i].cx, -LSI_SPECS[i].cz, LSI_SPECS[i].w + POCKET_CLEAR * 2, rearPocketD, 0.005
          ));
        }
      }
    }

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: h,
      bevelEnabled: false,
      curveSegments: 4
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBottom, 0);
    return geo;
  }

  function buildMold() {
    var group = new THREE.Group();
    group.name = 'EMC_Molding_Compound';

    // Merge lower mold bed (solid under LSI pockets) and upper mold body (full cavities) into 1 mesh
    var lowerGeo = createMoldTierGeometry(Y_MOLD_BOT, Y_MOLD_MID - Y_MOLD_BOT, false);
    var upperGeo = createMoldTierGeometry(Y_MOLD_MID, Y_MOLD_TOP - Y_MOLD_MID, true);
    var moldGeo = mergeGeometries([lowerGeo, upperGeo]);
    lowerGeo.dispose();
    upperGeo.dispose();
    group.add(enableShadows(new THREE.Mesh(moldGeo, MAT.moldBody)));

    // Die-attach adhesive beds inside all 6 LSI pocket floors (revealed when LSI bridges lift)
    var adhesivePads = [];
    for (var i = 0; i < LSI_SPECS.length; i++) {
      var ls = LSI_SPECS[i];
      adhesivePads.push({
        x: ls.cx,
        y: Y_MOLD_MID + 0.001,
        z: ls.cz - (ls.isFront ? 0.002 : 0),
        sx: ls.w - 0.002,
        sy: 0.002,
        sz: ls.d - (ls.isFront ? 0.004 : 0.002)
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.moldAdhesive, adhesivePads));

    // Recessed via-bore collars on top & bottom mold surfaces for all interior TIVs (visible when TIVs slide out)
    var viaBores = [];
    for (var t = 0; t < TIV_POINTS.length; t++) {
      var tp = TIV_POINTS[t];
      if (tp.isFluted) continue;
      viaBores.push({ x: tp.x, y: Y_MOLD_TOP - 0.0005, z: tp.z, sx: 0.0110, sy: 0.0014, sz: 0.0110 });
      viaBores.push({ x: tp.x, y: Y_MOLD_BOT + 0.0005, z: tp.z, sx: 0.0110, sy: 0.0014, sz: 0.0110 });
    }
    group.add(buildInstanced(GEO_CYL6, MAT.moldViaBore, viaBores));

    return group;
  }

  // ===========================================================================
  // 2. TIV: Through-InFO Via Electroplated Copper Pillar Array (InstancedMesh)
  // ===========================================================================
  function buildTiv() {
    var group = new THREE.Group();
    group.name = 'Through_InFO_Vias_TIV';

    var midY = (Y_MOLD_BOT + Y_MOLD_TOP) * 0.5; // -0.022
    var items = [];
    for (var i = 0; i < TIV_POINTS.length; i++) {
      items.push({ x: TIV_POINTS[i].x, y: midY, z: TIV_POINTS[i].z });
    }
    group.add(buildInstanced(GEO_TIV_PILLAR, MAT.copper, items));

    return group;
  }

  // ===========================================================================
  // 3. LSI: 6 Embedded Local Silicon Interconnect Bridges (Cutaway BEOL + Lanes)
  // Supports subtle zero-allocation horizontal breathing fan via onExplode(t)
  // ===========================================================================
  function buildLsi() {
    var group = new THREE.Group();
    group.name = 'Embedded_LSI_Silicon_Bridges';

    var silItems = [];
    var beolItems = [];
    var cuItems = [];
    var goldItems = [];

    function pushTracked(list, item, fanX, fanZ) {
      item.baseX = item.x;
      item.baseZ = item.z;
      item.fanX = fanX;
      item.fanZ = fanZ;
      list.push(item);
    }

    var silH = 0.064;  // [-0.042, +0.022]
    var silCY = Y_LSI_BOT + silH * 0.5;
    var beolH = 0.0185; // [+0.022, +0.0405]
    var beolCY = Y_LSI_BOT + silH + beolH * 0.5;

    for (var i = 0; i < LSI_SPECS.length; i++) {
      var b = LSI_SPECS[i];
      var fx = b.fanX;
      var fz = b.fanZ;

      // Crystalline silicon bridge substrate
      pushTracked(silItems, {
        x: b.cx, y: silCY, z: b.cz,
        sx: b.w, sy: silH, sz: b.d
      }, fx, fz);

      // Upper SiO2 BEOL insulator cap (sub-micron routing dielectric)
      pushTracked(beolItems, {
        x: b.cx, y: beolCY, z: b.isFront ? b.cz + 0.0005 : b.cz,
        sx: b.w - 0.002, sy: beolH, sz: b.d - (b.isFront ? 0.001 : 0.002)
      }, fx, fz);

      // Top high-density parallel left-to-right copper interconnect lanes
      var laneCount = 8;
      var laneSpanZ = b.d - 0.028;
      for (var l = 0; l < laneCount; l++) {
        var lz = b.cz - laneSpanZ * 0.5 + (l / (laneCount - 1)) * laneSpanZ;
        pushTracked(cuItems, {
          x: b.cx, y: 0.0418, z: lz,
          sx: b.w - 0.016, sy: 0.0024, sz: 0.0062
        }, fx, fz);
      }

      // Top fine-pitch micro-via landing pad columns along left & right bridge landing edges
      var padRows = 6;
      var padSpanZ = b.d - 0.026;
      for (var side = -1; side <= 1; side += 2) {
        for (var col = 0; col < 2; col++) {
          var px = b.cx + side * (b.w * 0.5 - 0.009 - col * 0.010);
          for (var r = 0; r < padRows; r++) {
            var pz = b.cz - padSpanZ * 0.5 + (r / (padRows - 1)) * padSpanZ;
            pushTracked(goldItems, {
              x: px, y: 0.0424, z: pz,
              sx: 0.0052, sy: 0.0026, sz: 0.0052
            }, fx, fz);
          }
        }
      }

      // Underside TSV landing contacts (visible from underneath when lifted)
      for (var ux = -1; ux <= 1; ux++) {
        for (var uz = -1; uz <= 1; uz++) {
          pushTracked(goldItems, {
            x: b.cx + ux * (b.w * 0.28),
            y: Y_LSI_BOT + 0.0008,
            z: b.cz + uz * (b.d * 0.28),
            sx: 0.0095, sy: 0.0020, sz: 0.0095
          }, fx, fz);
        }
      }

      // Front cross-section cutaway detail on the 3 front LSI bridges:
      // 3 fine horizontal Cu BEOL layers (M1/M2/M3) + micro-via ticks + vertical TSV stripes
      if (b.isFront) {
        var cutZ = HD + 0.0004;
        var beolYs = [0.0255, 0.0312, 0.0370];
        for (var m = 0; m < beolYs.length; m++) {
          pushTracked(cuItems, {
            x: b.cx, y: beolYs[m], z: cutZ,
            sx: b.w - 0.010, sy: 0.0022, sz: 0.0012
          }, fx, fz);
        }
        // Vertical BEOL inter-layer micro-vias & TSV stubs across cutaway face
        var viaCount = b.kind === 'd2d' ? 5 : 4;
        var viaSpan = b.w - 0.024;
        for (var v = 0; v < viaCount; v++) {
          var vx = b.cx - viaSpan * 0.5 + (v / (viaCount - 1)) * viaSpan;
          pushTracked(cuItems, {
            x: vx, y: 0.0312, z: cutZ + 0.0002,
            sx: 0.0026, sy: 0.0120, sz: 0.0012
          }, fx, fz);
          if (v === 0 || v === viaCount - 1 || (b.kind === 'd2d' && v === 2)) {
            pushTracked(goldItems, {
              x: vx, y: silCY, z: cutZ,
              sx: 0.0034, sy: silH - 0.004, sz: 0.0012
            }, fx, fz);
          }
        }
      }
    }

    var instSil = buildInstanced(GEO_UNIT_BOX, MAT.lsiSilicon, silItems);
    var instBeol = buildInstanced(GEO_UNIT_BOX, MAT.lsiBeolOxide, beolItems);
    var instCu = buildInstanced(GEO_UNIT_BOX, MAT.copperBright, cuItems);
    var instGold = buildInstanced(GEO_UNIT_BOX, MAT.gold, goldItems);

    group.add(instSil);
    group.add(instBeol);
    group.add(instCu);
    group.add(instGold);

    var trackedGroups = [
      { mesh: instSil, items: silItems },
      { mesh: instBeol, items: beolItems },
      { mesh: instCu, items: cuItems },
      { mesh: instGold, items: goldItems }
    ];

    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      for (var g = 0; g < trackedGroups.length; g++) {
        var mesh = trackedGroups[g].mesh;
        var list = trackedGroups[g].items;
        var arr = mesh.instanceMatrix.array;
        for (var k = 0; k < list.length; k++) {
          var it = list[k];
          arr[k * 16 + 12] = it.baseX + it.fanX * u;
          arr[k * 16 + 14] = it.baseZ + it.fanZ * u;
        }
        mesh.instanceMatrix.needsUpdate = true;
      }
    };

    return group;
  }

  // ===========================================================================
  // 4. DTC: 4 Embedded Deep Trench Capacitor Dies (Visible Vertical MIM Trenches)
  // ===========================================================================
  function buildDtc() {
    var group = new THREE.Group();
    group.name = 'Embedded_Deep_Trench_Capacitors_DTC';

    var silItems = [];
    var oxideItems = [];
    var electrodeItems = [];
    var cuItems = [];

    function pushTracked(list, item, fanX, fanZ) {
      item.baseX = item.x;
      item.baseZ = item.z;
      item.fanX = fanX;
      item.fanZ = fanZ;
      list.push(item);
    }

    // Exact trench comb dimensions across w = 0.112:
    // 7 silicon fins (0.0064 each) + 6 deep MIM trenches (0.0112 each) = 0.1120 exact
    var finW = 0.0064;
    var pitchX = 0.0176;
    var baseH = 0.032;     // [-0.088, -0.056]
    var baseCY = Y_MOLD_BOT + baseH * 0.5;
    var finH = 0.090;      // [-0.056, +0.034]
    var finCY = Y_MOLD_BOT + baseH + finH * 0.5;

    for (var i = 0; i < DTC_SPECS.length; i++) {
      var d = DTC_SPECS[i];
      var fx = d.fanX;
      var fz = d.fanZ;

      // Solid lower doped-silicon wafer base
      pushTracked(silItems, {
        x: d.cx, y: baseCY, z: d.cz,
        sx: d.w, sy: baseH, sz: d.d
      }, fx, fz);

      // Rear enclosure silicon wall (plus front wall on rear enclosed dies only; front dies stay open-cut!)
      pushTracked(silItems, {
        x: d.cx, y: finCY, z: d.cz - d.d * 0.5 + 0.003,
        sx: d.w, sy: finH, sz: 0.006
      }, fx, fz);
      if (!d.isFront) {
        pushTracked(silItems, {
          x: d.cx, y: finCY, z: d.cz + d.d * 0.5 - 0.003,
          sx: d.w, sy: finH, sz: 0.006
        }, fx, fz);
      }

      // 7 vertical silicon trench divider fins
      for (var f = 0; f < 7; f++) {
        var finX = d.cx - d.w * 0.5 + finW * 0.5 + f * pitchX;
        pushTracked(silItems, {
          x: finX, y: finCY, z: d.cz,
          sx: finW, sy: finH, sz: d.d
        }, fx, fz);
      }

      // 6 high-aspect-ratio deep vertical trenches filled with High-K oxide sleeve + gold MIM electrode plate
      var oxDepth = d.isFront ? (d.d - 0.007) : (d.d - 0.014);
      var oxCZ = d.isFront ? (d.cz + 0.0031) : d.cz; // stops 0.0004 inside front cut face
      var elDepth = d.isFront ? (d.d - 0.006) : (d.d - 0.015);
      var elCZ = d.isFront ? (d.cz + 0.0030) : d.cz; // flush at z = +0.3400 for crisp cutaway relief

      for (var tr = 0; tr < 6; tr++) {
        var trX = d.cx - 0.0440 + tr * pitchX;
        // High-K dielectric capacitor insulator lining the deep trench
        pushTracked(oxideItems, {
          x: trX, y: finCY - 0.0005, z: oxCZ,
          sx: 0.0108, sy: finH - 0.002, sz: oxDepth
        }, fx, fz);
        // Central metallic MIM capacitor electrode plate
        pushTracked(electrodeItems, {
          x: trX, y: finCY + 0.002, z: elCZ,
          sx: 0.0054, sy: finH - 0.003, sz: elDepth
        }, fx, fz);
      }

      // Top interdigitated VDD (copper) and VSS (gold electrode) power collector busbars: [0.035, 0.043]
      for (var bx = -1; bx <= 1; bx += 2) {
        pushTracked(cuItems, {
          x: d.cx + bx * 0.028, y: 0.0392, z: d.cz,
          sx: 0.016, sy: 0.0075, sz: d.d - 0.010
        }, fx, fz);
      }
      pushTracked(electrodeItems, {
        x: d.cx, y: 0.0392, z: d.cz,
        sx: 0.018, sy: 0.0075, sz: d.d - 0.010
      }, fx, fz);

      // Transverse top power tie-bars & micro-via studs
      for (var tz = -1; tz <= 1; tz++) {
        pushTracked(cuItems, {
          x: d.cx, y: 0.0426, z: d.cz + tz * (d.d * 0.30),
          sx: d.w - 0.014, sy: 0.0024, sz: 0.009
        }, fx, fz);
      }

      // Bottom backside copper power rails (connecting down to Backside RDL-B)
      for (var r = -1; r <= 1; r++) {
        pushTracked(cuItems, {
          x: d.cx + r * 0.032, y: Y_MOLD_BOT + 0.0014, z: d.cz,
          sx: 0.014, sy: 0.0028, sz: d.d - 0.014
        }, fx, fz);
      }
    }

    var instSil = buildInstanced(GEO_UNIT_BOX, MAT.dtcSilicon, silItems);
    var instOx = buildInstanced(GEO_UNIT_BOX, MAT.dtcTrenchOxide, oxideItems);
    var instEl = buildInstanced(GEO_UNIT_BOX, MAT.dtcElectrode, electrodeItems);
    var instCu = buildInstanced(GEO_UNIT_BOX, MAT.copper, cuItems);

    group.add(instSil);
    group.add(instOx);
    group.add(instEl);
    group.add(instCu);

    var trackedGroups = [
      { mesh: instSil, items: silItems },
      { mesh: instOx, items: oxideItems },
      { mesh: instEl, items: electrodeItems },
      { mesh: instCu, items: cuItems }
    ];

    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      for (var g = 0; g < trackedGroups.length; g++) {
        var mesh = trackedGroups[g].mesh;
        var list = trackedGroups[g].items;
        var arr = mesh.instanceMatrix.array;
        for (var k = 0; k < list.length; k++) {
          var it = list[k];
          arr[k * 16 + 12] = it.baseX + it.fanX * u;
          arr[k * 16 + 14] = it.baseZ + it.fanZ * u;
        }
        mesh.instanceMatrix.needsUpdate = true;
      }
    };

    return group;
  }

  // ===========================================================================
  // 5. RDL: Multi-Layer Redistribution Plates (3 Frontside + 1 Backside)
  // ===========================================================================
  // Shared front cutaway via X positions aligned with TIV flutes, DTC terminals, and LSI I/O edges
  var CUTAWAY_VIA_XS = [
    -0.476, -0.408,
    -0.344, -0.286,
    -0.2445,
    -0.193, -0.165, -0.137,
    -0.0855,
    -0.036, 0.036,
    0.0855,
    0.137, 0.165, 0.193,
    0.2445,
    0.286, 0.344,
    0.408, 0.476
  ];

  // Frontside RDL-1 (Bottom of top RDL stack: X-routed fine-pitch Cu traces + vertical micro-vias)
  function buildRdlFront1() {
    var group = new THREE.Group();
    group.name = 'Frontside_RDL_Layer_1';
    var y0 = Y_RDL1_BOT;       // 0.044
    var dieH = 0.0235;
    var traceY = y0 + dieH + 0.0018;

    group.add(enableShadows(new THREE.Mesh(
      createCutawaySlabGeometry(W, dieH, D, BACK_R, y0),
      MAT.rdlDielectric1
    )));

    var cuTraces = [];
    // Manhattan X-direction fine copper routing tracks spanning across LSI bridges & TIV zones
    var traceZs = [-0.285, -0.235, -0.175, -0.115, -0.055, 0.015, 0.075, 0.135, 0.195, 0.255, 0.310];
    for (var i = 0; i < traceZs.length; i++) {
      var tz = traceZs[i];
      cuTraces.push({ x: -0.315, y: traceY, z: tz, sx: 0.26, sy: 0.0036, sz: 0.010 });
      cuTraces.push({ x:  0.000, y: traceY, z: tz, sx: 0.28, sy: 0.0036, sz: 0.010 });
      cuTraces.push({ x:  0.315, y: traceY, z: tz, sx: 0.26, sy: 0.0036, sz: 0.010 });
    }
    // Perimeter copper power bus bars
    cuTraces.push({ x: 0, y: traceY, z: -0.322, sx: 0.96, sy: 0.0036, sz: 0.014 });
    cuTraces.push({ x: -0.502, y: traceY, z: 0, sx: 0.014, sy: 0.0036, sz: 0.62 });
    cuTraces.push({ x:  0.502, y: traceY, z: 0, sx: 0.014, sy: 0.0036, sz: 0.62 });
    // Exposed copper trace cross-section bars along front cutaway face
    cuTraces.push({ x: -0.34, y: traceY, z: HD + 0.0003, sx: 0.26, sy: 0.0036, sz: 0.0014 });
    cuTraces.push({ x:  0.00, y: traceY, z: HD + 0.0003, sx: 0.34, sy: 0.0036, sz: 0.0014 });
    cuTraces.push({ x:  0.34, y: traceY, z: HD + 0.0003, sx: 0.26, sy: 0.0036, sz: 0.0014 });
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperBright, cuTraces));

    // Vertical copper micro-vias along front cutaway edge + landing stubs over TIVs
    var cuVias = [];
    for (var v = 0; v < CUTAWAY_VIA_XS.length; v++) {
      cuVias.push({
        x: CUTAWAY_VIA_XS[v],
        y: y0 + dieH * 0.5,
        z: HD + 0.0004,
        sx: 0.0068,
        sy: dieH,
        sz: 0.0014
      });
    }
    // Interior TIV capture pads on top of RDL-1
    for (var t = 0; t < TIV_POINTS.length; t++) {
      var tp = TIV_POINTS[t];
      cuVias.push({ x: tp.x, y: traceY + 0.0005, z: tp.z, sx: 0.014, sy: 0.0026, sz: 0.014 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperDark, cuVias));

    return group;
  }

  // Frontside RDL-2 (Middle layer: Orthogonal Z-routed Cu buses + power distribution mesh)
  function buildRdlFront2() {
    var group = new THREE.Group();
    group.name = 'Frontside_RDL_Layer_2';
    var y0 = Y_RDL1_BOT + Y_RDL_LAYER_H; // 0.072
    var dieH = 0.0235;
    var traceY = y0 + dieH + 0.0018;

    group.add(enableShadows(new THREE.Mesh(
      createCutawaySlabGeometry(W, dieH, D, BACK_R, y0),
      MAT.rdlDielectric2
    )));

    var cuTraces = [];
    // Orthogonal Z-direction copper routing buses terminating cleanly at the front cutaway face
    var busXs = [
      -0.476, -0.432, -0.388, -0.344, -0.286, -0.2445,
      -0.193, -0.165, -0.137, -0.0855, -0.036, 0.000, 0.036,
      0.0855, 0.137, 0.165, 0.193, 0.2445, 0.286, 0.344, 0.388, 0.432, 0.476
    ];
    for (var i = 0; i < busXs.length; i++) {
      var bx = busXs[i];
      var isWidePower = (Math.abs(Math.abs(bx) - 0.165) < 0.04 || Math.abs(bx) > 0.40);
      cuTraces.push({
        x: bx, y: traceY, z: 0.012,
        sx: isWidePower ? 0.013 : 0.0085,
        sy: 0.0036,
        sz: D - 0.024
      });
    }
    // Transverse tie-bars for power/ground mesh stability
    var tieZs = [-0.24, -0.04, 0.14];
    for (var j = 0; j < tieZs.length; j++) {
      cuTraces.push({ x: 0, y: traceY + 0.0003, z: tieZs[j], sx: 0.96, sy: 0.0030, sz: 0.011 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperBright, cuTraces));

    // Staggered vertical micro-vias visible along the front cutaway plane
    var cuVias = [];
    for (var v = 0; v < CUTAWAY_VIA_XS.length; v++) {
      cuVias.push({
        x: CUTAWAY_VIA_XS[v],
        y: y0 + dieH * 0.5,
        z: HD + 0.0004,
        sx: 0.0068,
        sy: dieH,
        sz: 0.0014
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperDark, cuVias));

    return group;
  }

  // Frontside RDL-3 (Top passivation RDL: Die footprint frames + UBM landing pads for uBumps)
  function buildRdlFront3() {
    var group = new THREE.Group();
    group.name = 'Frontside_RDL_Layer_3';
    var y0 = Y_RDL1_BOT + Y_RDL_LAYER_H * 2; // 0.100
    var dieH = 0.0235;
    var traceY = y0 + dieH + 0.0013;

    group.add(enableShadows(new THREE.Mesh(
      createCutawaySlabGeometry(W, dieH, D, BACK_R, y0),
      MAT.rdlDielectric3
    )));

    // Copper fan-out perimeter rails, compute/HBM zone outlines, and cutaway trace/via cross-sections
    var cuFeatures = [
      // Outer perimeter seal ring
      { x: 0, y: traceY, z: -0.324, sx: 0.99, sy: 0.0026, sz: 0.012 },
      { x: -0.504, y: traceY, z: 0, sx: 0.012, sy: 0.0026, sz: 0.64 },
      { x:  0.504, y: traceY, z: 0, sx: 0.012, sy: 0.0026, sz: 0.64 },
      // Subtle copper zone divider lines highlighting Left HBM | Left SoC | Right SoC | Right HBM regions
      { x: -0.315, y: traceY, z: 0.01, sx: 0.006, sy: 0.0024, sz: 0.60 },
      { x:  0.000, y: traceY, z: 0.01, sx: 0.006, sy: 0.0024, sz: 0.60 },
      { x:  0.315, y: traceY, z: 0.01, sx: 0.006, sy: 0.0024, sz: 0.60 },
      // Cutaway horizontal top copper distribution segments
      { x: -0.44, y: traceY, z: HD + 0.0003, sx: 0.12, sy: 0.0032, sz: 0.0014 },
      { x: -0.17, y: traceY, z: HD + 0.0003, sx: 0.24, sy: 0.0032, sz: 0.0014 },
      { x:  0.17, y: traceY, z: HD + 0.0003, sx: 0.24, sy: 0.0032, sz: 0.0014 },
      { x:  0.44, y: traceY, z: HD + 0.0003, sx: 0.12, sy: 0.0032, sz: 0.0014 }
    ];
    for (var v = 0; v < CUTAWAY_VIA_XS.length; v++) {
      cuFeatures.push({
        x: CUTAWAY_VIA_XS[v],
        y: y0 + dieH * 0.5,
        z: HD + 0.0004,
        sx: 0.0065,
        sy: dieH,
        sz: 0.0014
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copper, cuFeatures));

    // Gold micro-bump UBM landing pad matrix aligned 1-to-1 with UBUMP_POINTS
    var padItems = [];
    for (var p = 0; p < UBUMP_POINTS.length; p++) {
      var up = UBUMP_POINTS[p];
      var ps = up.dense ? 0.0135 : 0.0185;
      padItems.push({
        x: up.x,
        y: y0 + dieH + 0.0028,
        z: up.z,
        sx: ps,
        sy: 0.0024,
        sz: ps
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, padItems));

    return group;
  }

  // Backside RDL-B (Substrate-side redistribution & passivation layer fanning TIV/DTC bottoms to C4 grid)
  function buildRdlBackside() {
    var group = new THREE.Group();
    group.name = 'Backside_RDL_Redistribution';
    var y0 = Y_RDLB_BOT + 0.0035; // -0.1105
    var dieH = 0.0220;            // [-0.1105, -0.0885]

    group.add(enableShadows(new THREE.Mesh(
      createCutawaySlabGeometry(W, dieH, D, BACK_R, y0),
      MAT.rdlBackside
    )));

    // Upper & lower copper fan-out traces + cutaway vertical vias connecting TIV/DTC to C4
    var cuItems = [];
    var topY = Y_RDLB_TOP - 0.0010;
    var botY = Y_RDLB_BOT + 0.0022;
    for (var ix = 0; ix < 11; ix++) {
      var bx = -0.450 + ix * 0.090;
      cuItems.push({ x: bx, y: topY, z: 0.005, sx: 0.013, sy: 0.0024, sz: 0.61 });
      cuItems.push({ x: bx, y: botY, z: 0.005, sx: 0.011, sy: 0.0024, sz: 0.59 });
    }
    var crossZs = [-0.275, -0.115, 0.045, 0.205, 0.285];
    for (var iz = 0; iz < crossZs.length; iz++) {
      cuItems.push({ x: 0, y: topY, z: crossZs[iz], sx: 0.94, sy: 0.0024, sz: 0.012 });
    }
    // Front cutaway vias aligned with TIV flutes & DTC power bars
    var backViaXs = [-0.476, -0.408, -0.2445, -0.193, -0.165, -0.137, -0.0855, 0.0855, 0.137, 0.165, 0.193, 0.2445, 0.408, 0.476];
    for (var v = 0; v < backViaXs.length; v++) {
      cuItems.push({
        x: backViaXs[v],
        y: y0 + dieH * 0.5,
        z: HD + 0.0004,
        sx: 0.0082,
        sy: dieH,
        sz: 0.0014
      });
    }
    cuItems.push({ x: 0, y: botY, z: HD + 0.0003, sx: 0.96, sy: 0.0026, sz: 0.0014 });
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copper, cuItems));

    // Underside circular gold C4 UBM landing pads aligned 1-to-1 with C4_POINTS
    var c4Pads = [];
    for (var c = 0; c < C4_POINTS.length; c++) {
      var cp = C4_POINTS[c];
      c4Pads.push({
        x: cp.x,
        y: Y_RDLB_BOT + 0.0012,
        z: cp.z,
        sx: 0.0195,
        sy: 0.0024,
        sz: 0.0195
      });
    }
    group.add(buildInstanced(GEO_CYL8, MAT.gold, c4Pads));

    return group;
  }

  // ===========================================================================
  // 6. UBUMP: Upper Surface Micro-Bump Array (Cu Pillar + SnAg Solder Dome)
  // ===========================================================================
  function buildUBumps() {
    var group = new THREE.Group();
    group.name = 'Top_Micro_Bump_Array';

    var pillars = [];
    var domes = [];
    var pillarCY = Y_UBUMP_BOT + 0.011; // 0.139 (spans [0.128, 0.150])
    var domeCY = Y_UBUMP_BOT + 0.029;   // 0.157 (peaks at ~0.1665)

    for (var i = 0; i < UBUMP_POINTS.length; i++) {
      var pt = UBUMP_POINTS[i];
      var s = pt.dense ? 0.78 : 1.0;
      pillars.push({ x: pt.x, y: pillarCY, z: pt.z, sx: s, sy: 1.0, sz: s });
      domes.push({ x: pt.x, y: domeCY, z: pt.z, sx: s, sy: 0.95 * s, sz: s });
    }

    group.add(buildInstanced(GEO_UBUMP_PILLAR, MAT.copper, pillars));
    group.add(buildInstanced(GEO_UBUMP_DOME, MAT.solderBright, domes));

    return group;
  }

  // ===========================================================================
  // 7. C4: Bottom Surface C4 Solder Bump Array (Gold UBM Collar + Solder Ball)
  // ===========================================================================
  function buildC4Bumps() {
    var group = new THREE.Group();
    group.name = 'Bottom_C4_Solder_Bump_Array';

    var collars = [];
    var balls = [];
    var ubmCY = Y_C4_TOP - 0.0035;   // -0.1175 (spans [-0.121, -0.114])
    var ballCY = Y_C4_BOT + 0.0235;  // -0.1445 (bottom at -0.167, embeds into UBM at -0.122)

    for (var i = 0; i < C4_POINTS.length; i++) {
      var pt = C4_POINTS[i];
      collars.push({ x: pt.x, y: ubmCY, z: pt.z });
      balls.push({ x: pt.x, y: ballCY, z: pt.z, sx: 1.0, sy: 0.94, sz: 1.0 });
    }

    group.add(buildInstanced(GEO_C4_UBM, MAT.gold, collars));
    group.add(buildInstanced(GEO_C4_BALL, MAT.solderBright, balls));

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable Interposer Parts
  // Allowed IDs ONLY: 'ubump', 'rdl', 'lsi', 'mold', 'dtc', 'tiv', 'c4'
  // Strict vertical separation at t = 1: centered around y = 0, >= 0.090 gap between all layers
  // ===========================================================================
  var parts = [];

  // Top Micro-Bump Array (t=0: [+0.128, +0.168] -> t=1: [+0.718, +0.758])
  parts.push({
    id: 'ubump',
    obj: buildUBumps(),
    ex: [0, 0.590, 0]
  });

  // Frontside Multi-Layer RDL Stack (3 distinct thin plates separating cleanly)
  // RDL-3 (t=0: [+0.100, +0.128] -> t=1: [+0.600, +0.628])
  parts.push({
    id: 'rdl',
    obj: buildRdlFront3(),
    ex: [0, 0.500, 0]
  });
  // RDL-2 (t=0: [+0.072, +0.100] -> t=1: [+0.482, +0.510])
  parts.push({
    id: 'rdl',
    obj: buildRdlFront2(),
    ex: [0, 0.410, 0]
  });
  // RDL-1 (t=0: [+0.044, +0.072] -> t=1: [+0.364, +0.392])
  parts.push({
    id: 'rdl',
    obj: buildRdlFront1(),
    ex: [0, 0.320, 0]
  });

  // Embedded LSI Silicon Bridges (t=0: [-0.042, +0.044] -> t=1: [+0.188, +0.274])
  parts.push({
    id: 'lsi',
    obj: buildLsi(),
    ex: [0, 0.230, 0]
  });

  // Silica-Filled Epoxy Molding Compound (t=0: [-0.088, +0.044] -> t=1: [-0.038, +0.094])
  parts.push({
    id: 'mold',
    obj: buildMold(),
    ex: [0, 0.050, 0]
  });

  // Embedded Deep Trench Capacitors (t=0: [-0.088, +0.044] -> t=1: [-0.266, -0.134])
  parts.push({
    id: 'dtc',
    obj: buildDtc(),
    ex: [0, -0.178, 0]
  });

  // Through-InFO Via Copper Pillar Array (t=0: [-0.088, +0.044] -> t=1: [-0.494, -0.362])
  parts.push({
    id: 'tiv',
    obj: buildTiv(),
    ex: [0, -0.406, 0]
  });

  // Backside RDL / Redistribution Plate (t=0: [-0.114, -0.088] -> t=1: [-0.610, -0.584])
  parts.push({
    id: 'rdl',
    obj: buildRdlBackside(),
    ex: [0, -0.496, 0]
  });

  // Bottom C4 Solder Bump Array (t=0: [-0.168, -0.114] -> t=1: [-0.754, -0.700])
  parts.push({
    id: 'c4',
    obj: buildC4Bumps(),
    ex: [0, -0.586, 0]
  });

  return parts;
};
