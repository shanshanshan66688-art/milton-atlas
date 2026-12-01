window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;
// Generic Surgical Robot Patient-Side Manipulator Arm - Procedural 3D Exploded Model (Three.js r128 UMD)

window.GEMINI_MODELS.surgarm = function (THREE) {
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
  // Shared Material Palette (MeshStandardMaterial ONLY, medium-high lightness)
  // Neutral engineering palette legible on both light and dark backgrounds
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: roughness,
      metalness: metalness
    });
  }

  var MAT = {
    shroudLight: stdMat(0xdce3ec, 0.36, 0.08),
    shroudMid: stdMat(0xc3cdd9, 0.40, 0.10),
    aluBright: stdMat(0xb9c5d3, 0.26, 0.78),
    aluMid: stdMat(0x97a6b6, 0.30, 0.74),
    steel: stdMat(0xc4ced9, 0.20, 0.86),
    steelDark: stdMat(0x6c7a89, 0.32, 0.72),
    titanium: stdMat(0x8c97a3, 0.28, 0.76),
    accentTeal: stdMat(0x538ca0, 0.34, 0.22),
    accentSlate: stdMat(0x6484a1, 0.38, 0.18),
    copper: stdMat(0xd4824b, 0.26, 0.82),
    copperDark: stdMat(0xb66a3c, 0.34, 0.76),
    brass: stdMat(0xd8ae52, 0.24, 0.82),
    pcbGreen: stdMat(0x468f6f, 0.42, 0.10),
    magnetN: stdMat(0x8aa0b8, 0.24, 0.78),
    magnetS: stdMat(0x65798f, 0.28, 0.74),
    codeDisc: stdMat(0x9ab8c9, 0.16, 0.55),
    friction: stdMat(0x7d6c5d, 0.65, 0.12),
    rubber: stdMat(0x535d68, 0.72, 0.05),
    sterileWhite: stdMat(0xe3e9f0, 0.30, 0.06),
    ledCyan: stdMat(0x6ecbe0, 0.20, 0.10)
  };

  // ---------------------------------------------------------------------------
  // Shared Unit Geometries for InstancedMesh
  // ---------------------------------------------------------------------------
  var GEO_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 12);
  var GEO_CYL_Z = new THREE.CylinderGeometry(0.5, 0.5, 1, 12);
  GEO_CYL_Z.rotateX(Math.PI * 0.5);
  var GEO_SPHERE = new THREE.SphereGeometry(0.5, 10, 8);

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Three.js r128 Core Only)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  function makeBox(w, h, d, mat, x, y, z) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    return enableShadows(m);
  }

  function makeCyl(rTop, rBot, h, segs, mat, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, segs || 20), mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    return enableShadows(m);
  }

  function buildInstanced(geo, mat, items, useInstanceColor) {
    var count = items.length;
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false;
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

  // CCW rounded rectangle shape in XY
  function createRoundedRectShape(w, h, r) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var rr = Math.min(r || 0, hw * 0.45, hh * 0.45);
    var s = new THREE.Shape();
    s.moveTo(-hw + rr, -hh);
    s.lineTo(hw - rr, -hh);
    if (rr > 0) s.quadraticCurveTo(hw, -hh, hw, -hh + rr);
    s.lineTo(hw, hh - rr);
    if (rr > 0) s.quadraticCurveTo(hw, hh, hw - rr, hh);
    s.lineTo(-hw + rr, hh);
    if (rr > 0) s.quadraticCurveTo(-hw, hh, -hw, hh - rr);
    s.lineTo(-hw, -hh + rr);
    if (rr > 0) s.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
    s.closePath();
    return s;
  }

  // Extruded horizontal slab spanning world Y in [yBottom, yBottom + h]
  function createHorizontalSlabGeo(w, h, d, r, yBottom, bevel) {
    var bv = bevel || 0;
    var bvOn = bv > 0 && h > bv * 2.2;
    var iw = bvOn ? w - bv * 2 : w;
    var id = bvOn ? d - bv * 2 : d;
    var ir = Math.max(0, (r || 0) - (bvOn ? bv : 0));
    var depth = bvOn ? h - bv * 2 : h;
    var shape = createRoundedRectShape(iw, id, ir);
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: bvOn,
      bevelThickness: bvOn ? bv : 0,
      bevelSize: bvOn ? bv : 0,
      bevelSegments: bvOn ? 2 : 0,
      curveSegments: 8
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBottom + (bvOn ? bv : 0), 0);
    return geo;
  }

  // True hollow annular cylinder along Z spanning [z0, z0 + length]
  function createAnnularRingGeo(rInner, rOuter, length, z0, opts) {
    opts = opts || {};
    var segs = opts.curveSegments || 28;
    var bv = opts.bevel || 0;
    var bvOn = bv > 0 && length > bv * 2.2 && (rOuter - rInner) > bv * 2.4;
    var ro = bvOn ? rOuter - bv : rOuter;
    var ri = bvOn ? rInner + bv : rInner;
    var depth = bvOn ? length - bv * 2 : length;

    var shape = new THREE.Shape();
    shape.absarc(0, 0, ro, 0, Math.PI * 2, false);
    if (ri > 0.001) {
      var hole = new THREE.Path();
      hole.absarc(0, 0, ri, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: bvOn,
      bevelThickness: bvOn ? bv : 0,
      bevelSize: bvOn ? bv : 0,
      bevelSegments: bvOn ? 2 : 0,
      curveSegments: segs
    });
    geo.translate(0, 0, (z0 || 0) + (bvOn ? bv : 0));
    return geo;
  }

  // Elliptical ring (for harmonic wave generator cam plug) along Z spanning [z0, z0 + length]
  function createEllipticalRingGeo(rxOut, ryOut, rInner, length, z0, segs) {
    var n = segs || 36;
    var shape = new THREE.Shape();
    var i, a;
    for (i = 0; i <= n; i++) {
      a = (i / n) * Math.PI * 2;
      var px = Math.cos(a) * rxOut;
      var py = Math.sin(a) * ryOut;
      if (i === 0) shape.moveTo(px, py);
      else shape.lineTo(px, py);
    }
    shape.closePath();
    if (rInner > 0.001) {
      var hole = new THREE.Path();
      hole.absarc(0, 0, rInner, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: length,
      bevelEnabled: false,
      curveSegments: n
    });
    geo.translate(0, 0, z0 || 0);
    return geo;
  }

  // Extruded link beam connecting two XY points along local X of length L, centered at (0,0), depth D along Z
  function createLinkBeamGeo(length, height, depth, cornerR, cutouts) {
    var shape = createRoundedRectShape(length, height, cornerR || height * 0.35);
    if (cutouts && cutouts.length > 0) {
      for (var i = 0; i < cutouts.length; i++) {
        var c = cutouts[i];
        var hw = c.w * 0.5;
        var hh = c.h * 0.5;
        var rr = Math.min(c.r || 0.015, hw * 0.4, hh * 0.4);
        var p = new THREE.Path();
        p.moveTo(c.x - hw + rr, c.y + hh);
        p.lineTo(c.x + hw - rr, c.y + hh);
        p.quadraticCurveTo(c.x + hw, c.y + hh, c.x + hw, c.y + hh - rr);
        p.lineTo(c.x + hw, c.y - hh + rr);
        p.quadraticCurveTo(c.x + hw, c.y - hh, c.x + hw - rr, c.y - hh);
        p.lineTo(c.x - hw + rr, c.y - hh);
        p.quadraticCurveTo(c.x - hw, c.y - hh, c.x - hw, c.y - hh + rr);
        p.lineTo(c.x - hw, c.y + hh - rr);
        p.quadraticCurveTo(c.x - hw, c.y + hh, c.x - hw + rr, c.y + hh);
        p.closePath();
        shape.holes.push(p);
      }
    }
    var bv = Math.min(0.006, depth * 0.12);
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth - bv * 2,
      bevelEnabled: true,
      bevelThickness: bv,
      bevelSize: bv,
      bevelSegments: 2,
      curveSegments: 8
    });
    geo.translate(0, 0, -(depth - bv * 2) * 0.5);
    return geo;
  }

  // Helper to push a bolt circle along Z into an InstancedMesh array
  function pushBoltCircleZ(arr, count, radius, z, diam, len, angleOffset) {
    var off = angleOffset || 0;
    for (var i = 0; i < count; i++) {
      var a = off + (i / count) * Math.PI * 2;
      arr.push({
        x: Math.cos(a) * radius,
        y: Math.sin(a) * radius,
        z: z,
        sx: diam,
        sy: diam,
        sz: len
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Master Parametric Coordinates (Assembled Bounding Box <= 3.2 x 2.8 x 1.0,
  // centered right around Origin (0, 0, 0), Y-axis UP)
  // ---------------------------------------------------------------------------
  var FLOOR_Y = -1.43;
  var BASE_X = -1.15;

  // Hero RCM Shoulder Pitch Joint Center (axis parallel to Z)
  var JX = 0.18;
  var JY = 0.35;
  var JZ = 0.02;
  var HERO_R_OUT = 0.240;
  var HERO_R_IN = 0.195;

  // RCM Elbow Pivot B and Wrist Pivot C
  var ELBOW_X = 0.86;
  var ELBOW_Y = 0.85;
  var WRIST_X = 1.32;
  var WRIST_Y = 0.47;

  // Distal Insertion Stage Rail Frame (tilted -18 deg around Z so instrument points down-left toward RCM)
  var RAIL_ORIGIN_X = 1.26;
  var RAIL_ORIGIN_Y = 0.39;
  var RAIL_ROT_Z = -18 * Math.PI / 180;

  // ===========================================================================
  // 1. BASE: Patient-Side Cart Base, Locking Casters & Telescoping Column
  // ===========================================================================
  function buildBase() {
    var group = new THREE.Group();
    group.name = 'Arm_Cart_Base_Column';
    group.position.set(BASE_X, 0, 0);

    // Lower heavy cast structural chassis: y = [-1.31, -1.13]
    group.add(enableShadows(new THREE.Mesh(
      createHorizontalSlabGeo(0.84, 0.18, 0.90, 0.14, FLOOR_Y + 0.12, 0.015),
      MAT.shroudMid
    )));
    // Upper contoured shroud deck: y = [-1.13, -1.04]
    group.add(enableShadows(new THREE.Mesh(
      createHorizontalSlabGeo(0.76, 0.09, 0.82, 0.12, FLOOR_Y + 0.30, 0.012),
      MAT.shroudLight
    )));
    // Perimeter protective bumper trim band
    group.add(enableShadows(new THREE.Mesh(
      createHorizontalSlabGeo(0.86, 0.036, 0.92, 0.15, FLOOR_Y + 0.14, 0.005),
      MAT.accentSlate
    )));
    // Base pedestal machined collar plate
    group.add(enableShadows(new THREE.Mesh(
      createHorizontalSlabGeo(0.44, 0.04, 0.46, 0.06, FLOOR_Y + 0.39, 0.006),
      MAT.aluBright
    )));

    // 4 Swivel Locking Casters + Stabilizer Outrigger Pads
    var casterOffsets = [
      [-0.29, -0.31], [0.29, -0.31],
      [-0.29,  0.31], [0.29,  0.31]
    ];
    var wheelGeo = new THREE.CylinderGeometry(0.056, 0.056, 0.044, 18);
    wheelGeo.rotateX(Math.PI * 0.5);
    var hubGeo = new THREE.CylinderGeometry(0.030, 0.030, 0.050, 14);
    hubGeo.rotateX(Math.PI * 0.5);

    var wheels = [];
    var hubs = [];
    var forks = [];
    var bolts = [];
    for (var i = 0; i < casterOffsets.length; i++) {
      var cx = casterOffsets[i][0];
      var cz = casterOffsets[i][1];
      wheels.push({ x: cx, y: FLOOR_Y + 0.056, z: cz });
      hubs.push({ x: cx, y: FLOOR_Y + 0.056, z: cz });
      // Swivel stem + fork bracket
      forks.push({ x: cx, y: FLOOR_Y + 0.105, z: cz, sx: 0.075, sy: 0.032, sz: 0.075 });
      forks.push({ x: cx, y: FLOOR_Y + 0.080, z: cz - 0.032, sx: 0.042, sy: 0.055, sz: 0.012 });
      forks.push({ x: cx, y: FLOOR_Y + 0.080, z: cz + 0.032, sx: 0.042, sy: 0.055, sz: 0.012 });
      // Pedestal corner mounting bolts
      bolts.push({ x: cx * 0.58, y: FLOOR_Y + 0.435, z: cz * 0.58, sx: 0.024, sy: 0.014, sz: 0.024 });
    }
    group.add(buildInstanced(wheelGeo, MAT.rubber, wheels));
    group.add(buildInstanced(hubGeo, MAT.aluBright, hubs));
    group.add(buildInstanced(GEO_BOX, MAT.steelDark, forks));

    // Dual Retractable Floor-Lock Stabilizer Feet (front/back edges)
    group.add(makeCyl(0.032, 0.048, 0.08, 16, MAT.steelDark, 0.34, FLOOR_Y + 0.08, 0));
    group.add(makeCyl(0.052, 0.056, 0.024, 16, MAT.rubber, 0.34, FLOOR_Y + 0.024, 0));
    group.add(makeCyl(0.032, 0.048, 0.08, 16, MAT.steelDark, -0.34, FLOOR_Y + 0.08, 0));
    group.add(makeCyl(0.052, 0.056, 0.024, 16, MAT.rubber, -0.34, FLOOR_Y + 0.024, 0));

    // Lower Outer Vertical Column Shroud: y = [-1.00, +0.44] (height 1.44)
    group.add(enableShadows(new THREE.Mesh(
      createHorizontalSlabGeo(0.30, 1.44, 0.34, 0.055, FLOOR_Y + 0.43, 0.008),
      MAT.shroudLight
    )));
    // Side vertical accent channel strips & rear cable spine
    group.add(makeBox(0.055, 1.32, 0.018, MAT.accentTeal, 0.02, -0.28,  0.174));
    group.add(makeBox(0.055, 1.32, 0.018, MAT.accentTeal, 0.02, -0.28, -0.174));
    group.add(makeBox(0.065, 1.36, 0.14, MAT.shroudMid, -0.165, -0.28, 0));

    // Ventilation louver ribs along lower rear column
    var louvers = [];
    for (var lv = 0; lv < 9; lv++) {
      louvers.push({ x: -0.200, y: -0.82 + lv * 0.055, z: 0, sx: 0.014, sy: 0.018, sz: 0.10 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.steelDark, louvers));

    // Machined transition collar between lower & upper column: y = [+0.44, +0.49]
    group.add(enableShadows(new THREE.Mesh(
      createHorizontalSlabGeo(0.32, 0.05, 0.36, 0.055, 0.44, 0.006),
      MAT.aluBright
    )));

    // Upper Telescoping Column Mast: y = [+0.49, +1.26] (height 0.77)
    group.add(enableShadows(new THREE.Mesh(
      createHorizontalSlabGeo(0.22, 0.77, 0.25, 0.04, 0.49, 0.006),
      MAT.aluMid
    )));
    // Twin stainless linear lift rails + central lead-screw on +X face of upper mast
    group.add(makeCyl(0.012, 0.012, 0.72, 12, MAT.steel, 0.115, 0.87, -0.062));
    group.add(makeCyl(0.012, 0.012, 0.72, 12, MAT.steel, 0.115, 0.87,  0.062));
    group.add(makeCyl(0.015, 0.015, 0.72, 12, MAT.steelDark, 0.115, 0.87, 0));

    // Top Status Indicator Ring & Crown Cap: y = [+1.26, +1.33]
    group.add(enableShadows(new THREE.Mesh(
      createHorizontalSlabGeo(0.235, 0.024, 0.265, 0.045, 1.26, 0.003),
      MAT.ledCyan
    )));
    group.add(enableShadows(new THREE.Mesh(
      createHorizontalSlabGeo(0.24, 0.046, 0.27, 0.048, 1.284, 0.008),
      MAT.shroudLight
    )));

    // Vertical Lift Carriage Bracket on +X face at y = +0.93 (mates cleanly with setup at x = BASE_X + 0.24 = -0.91)
    group.add(makeBox(0.11, 0.24, 0.24, MAT.aluBright, 0.165, 0.93, 0));
    group.add(makeBox(0.04, 0.18, 0.18, MAT.steelDark, 0.225, 0.93, 0));
    // Rear ergonomic push handle bar
    group.add(makeCyl(0.014, 0.014, 0.34, 12, MAT.steel, -0.28, 0.15, 0, Math.PI * 0.5, 0, 0));
    group.add(makeBox(0.12, 0.028, 0.028, MAT.aluMid, -0.22, 0.15, -0.15));
    group.add(makeBox(0.12, 0.028, 0.028, MAT.aluMid, -0.22, 0.15,  0.15));

    // Instanced structural fasteners on column collar & carriage
    for (var b = 0; b < 4; b++) {
      var bz = -0.075 + b * 0.05;
      bolts.push({ x: 0.19, y: 1.055, z: bz, sx: 0.016, sy: 0.012, sz: 0.016 });
      bolts.push({ x: 0.19, y: 0.805, z: bz, sx: 0.016, sy: 0.012, sz: 0.016 });
    }
    group.add(buildInstanced(GEO_CYL, MAT.steelDark, bolts));

    return group;
  }

  // ===========================================================================
  // 2. SETUP: Multi-Link Passive Setup Arm & Electromagnetic Clutch Joints
  // ===========================================================================
  function buildSetupArm() {
    var group = new THREE.Group();
    group.name = 'Setup_Joint_Assembly';

    // Mating flange at (-0.905, 0.93, 0) connecting from base carriage (-0.905) to Pivot 1 (-0.79, 0.93, 0)
    group.add(makeBox(0.12, 0.16, 0.16, MAT.aluBright, -0.845, 0.93, 0));

    // --- Setup Pivot Joint 1 (Vertical Axis) at (-0.79, 0.93, 0) ---
    var p1x = -0.79, p1y = 0.93, p1z = 0.0;
    group.add(makeCyl(0.115, 0.115, 0.24, 24, MAT.shroudLight, p1x, p1y, p1z));
    group.add(makeCyl(0.122, 0.122, 0.032, 24, MAT.accentTeal, p1x, p1y + 0.085, p1z));
    group.add(makeCyl(0.120, 0.120, 0.028, 24, MAT.aluBright, p1x, p1y - 0.105, p1z));
    group.add(makeCyl(0.068, 0.068, 0.024, 20, MAT.steelDark, p1x, p1y + 0.132, p1z));

    // --- Setup Horizontal Link 1: from (-0.79, 0.97, 0.0) to (-0.25, 0.97, -0.18) ---
    var p2x = -0.25, p2y = 0.97, p2z = -0.18;
    var dx1 = p2x - p1x;
    var dz1 = p2z - p1z;
    var len1 = Math.sqrt(dx1 * dx1 + dz1 * dz1);
    var yaw1 = Math.atan2(-dz1, dx1);

    var link1 = new THREE.Group();
    link1.position.set((p1x + p2x) * 0.5, 0.97, (p1z + p2z) * 0.5);
    link1.rotation.y = yaw1;
    // Extruded structural box beam with lightening pockets
    var l1Geo = createLinkBeamGeo(len1 - 0.10, 0.115, 0.110, 0.025, [
      { x: -0.11, y: 0, w: 0.12, h: 0.055, r: 0.012 },
      { x:  0.11, y: 0, w: 0.12, h: 0.055, r: 0.012 }
    ]);
    link1.add(enableShadows(new THREE.Mesh(l1Geo, MAT.shroudLight)));
    // Top & bottom anodized aluminum reinforcement rails
    link1.add(makeBox(len1 - 0.14, 0.016, 0.088, MAT.aluBright, 0,  0.062, 0));
    link1.add(makeBox(len1 - 0.14, 0.016, 0.088, MAT.aluMid,    0, -0.062, 0));
    // Sterile drape clip guides along front side
    link1.add(makeBox(0.028, 0.042, 0.016, MAT.accentSlate, -0.11, 0, 0.062));
    link1.add(makeBox(0.028, 0.042, 0.016, MAT.accentSlate,  0.11, 0, 0.062));
    group.add(link1);

    // --- Setup Pivot Joint 2 (Vertical Axis Passive Elbow) at (-0.25, 0.97, -0.18) ---
    group.add(makeCyl(0.105, 0.105, 0.25, 24, MAT.shroudMid, p2x, p2y + 0.02, p2z));
    group.add(makeCyl(0.112, 0.112, 0.028, 24, MAT.accentTeal, p2x, p2y + 0.11, p2z));
    group.add(makeCyl(0.110, 0.110, 0.024, 24, MAT.aluBright, p2x, p2y - 0.095, p2z));
    // Clutch release push-cap on top
    group.add(makeCyl(0.058, 0.064, 0.026, 20, MAT.accentSlate, p2x, p2y + 0.155, p2z));

    // --- Setup Horizontal Link 2: from (-0.25, 1.04, -0.18) to (JX=0.18, 1.04, -0.18) ---
    var len2 = JX - p2x; // 0.43
    var l2Grp = new THREE.Group();
    l2Grp.position.set((p2x + JX) * 0.5, 1.04, -0.18);
    var l2Geo = createLinkBeamGeo(len2 - 0.06, 0.105, 0.105, 0.022, [
      { x: 0, y: 0, w: 0.16, h: 0.048, r: 0.012 }
    ]);
    l2Grp.add(enableShadows(new THREE.Mesh(l2Geo, MAT.shroudLight)));
    l2Grp.add(makeBox(len2 - 0.10, 0.015, 0.086, MAT.aluBright, 0,  0.056, 0));
    l2Grp.add(makeBox(len2 - 0.10, 0.015, 0.086, MAT.aluMid,    0, -0.056, 0));
    group.add(l2Grp);

    // End mounting boss & downward drop flange at (JX=0.18, y=0.87..1.09, z=-0.18)
    // Stops cleanly at y = 0.870 where RCM Yaw Joint top flange begins!
    group.add(makeCyl(0.110, 0.110, 0.15, 24, MAT.aluBright, JX, 0.995, -0.18));
    group.add(makeCyl(0.128, 0.128, 0.048, 24, MAT.steelDark, JX, 0.896, -0.18));

    // Instanced degree-scale ticks around Pivot 1 & Pivot 2 collars
    var ticks = [];
    for (var t = 0; t < 16; t++) {
      var a = (t / 16) * Math.PI * 2;
      ticks.push({
        x: p1x + Math.cos(a) * 0.124, y: p1y + 0.085, z: p1z + Math.sin(a) * 0.124,
        sx: 0.008, sy: 0.018, sz: 0.008
      });
      ticks.push({
        x: p2x + Math.cos(a) * 0.114, y: p2y + 0.11, z: p2z + Math.sin(a) * 0.114,
        sx: 0.007, sy: 0.016, sz: 0.007
      });
    }
    group.add(buildInstanced(GEO_BOX, MAT.steel, ticks));

    return group;
  }

  // ===========================================================================
  // 3A. JOINT #1: RCM Yaw Joint Housing (Vertical Axis + Drop Yoke to Shoulder)
  // ===========================================================================
  function buildYawJointHousing() {
    var group = new THREE.Group();
    group.name = 'Joint_Housing_RCM_Yaw';
    group.position.set(JX, 0.71, -0.18);

    // Top bolted mounting flange: local y = [+0.132, +0.158] -> world y = [0.842, 0.868]
    group.add(makeCyl(0.132, 0.132, 0.026, 24, MAT.aluBright, 0, 0.145, 0));
    // Main cylindrical actuator housing: local y = [-0.125, +0.132]
    group.add(makeCyl(0.122, 0.122, 0.257, 26, MAT.shroudLight, 0, 0.003, 0));
    // Mid-body machined cooling ring & accent band
    group.add(makeCyl(0.128, 0.128, 0.022, 26, MAT.accentTeal, 0, 0.075, 0));
    group.add(makeCyl(0.126, 0.126, 0.018, 26, MAT.aluMid, 0, -0.065, 0));
    // Bottom rotary output hub: local y = [-0.165, -0.125]
    group.add(makeCyl(0.105, 0.098, 0.040, 24, MAT.steelDark, 0, -0.145, 0));

    // Rigid machined yoke arm dropping from yaw output hub (world y=0.545, z=-0.18)
    // down to Hero Shoulder Joint rear face (world y=0.35, z=-0.162)
    group.add(makeBox(0.17, 0.21, 0.056, MAT.aluMid, 0, -0.26, -0.012));
    // Circular mounting pad backing the hero shoulder joint rear flange (world z = -0.188..-0.162)
    group.add(makeCyl(0.145, 0.145, 0.026, 24, MAT.aluBright, 0, -0.36, 0.005, Math.PI * 0.5, 0, 0));

    // Instanced flange bolts around top collar
    var bolts = [];
    for (var i = 0; i < 8; i++) {
      var a = (i / 8) * Math.PI * 2;
      bolts.push({
        x: Math.cos(a) * 0.114, y: 0.160, z: Math.sin(a) * 0.114,
        sx: 0.014, sy: 0.010, sz: 0.014
      });
    }
    group.add(buildInstanced(GEO_CYL, MAT.steelDark, bolts));

    return group;
  }

  // ===========================================================================
  // 3B. JOINT #2 (HERO REAR): Hollow Cylindrical Actuator Housing Barrel
  // Spans local z = [-0.180, +0.145] (world z = [-0.160, +0.165]), r = [0.195, 0.240]
  // ===========================================================================
  function buildHeroJointRear() {
    var group = new THREE.Group();
    group.name = 'Joint_Housing_Hero_Rear';
    group.position.set(JX, JY, JZ);

    // Rear end-wall annular disc: local z = [-0.180, -0.155]
    group.add(enableShadows(new THREE.Mesh(
      createAnnularRingGeo(0.062, HERO_R_OUT, 0.025, -0.180, { bevel: 0.004, curveSegments: 32 }),
      MAT.aluBright
    )));
    // Main hollow cylindrical housing barrel: local z = [-0.155, +0.145], r = [0.195, 0.240]
    group.add(enableShadows(new THREE.Mesh(
      createAnnularRingGeo(HERO_R_IN, HERO_R_OUT, 0.300, -0.155, { bevel: 0.004, curveSegments: 36 }),
      MAT.shroudLight
    )));
    // Outer machined aluminum mounting ring & radial heat-dissipation fins
    group.add(enableShadows(new THREE.Mesh(
      createAnnularRingGeo(HERO_R_OUT - 0.002, HERO_R_OUT + 0.010, 0.042, -0.135, { curveSegments: 32 }),
      MAT.aluMid
    )));
    group.add(enableShadows(new THREE.Mesh(
      createAnnularRingGeo(HERO_R_OUT - 0.002, HERO_R_OUT + 0.008, 0.024, 0.095, { curveSegments: 32 }),
      MAT.accentTeal
    )));

    // 5 circumferential cooling ribs along outer barrel
    for (var rf = 0; rf < 5; rf++) {
      var zf = -0.075 + rf * 0.036;
      group.add(enableShadows(new THREE.Mesh(
        createAnnularRingGeo(HERO_R_OUT - 0.001, HERO_R_OUT + 0.007, 0.012, zf, { curveSegments: 32 }),
        MAT.aluBright
      )));
    }

    // Central hollow titanium cable pass-through tube (runs cleanly inside r <= 0.054)
    group.add(enableShadows(new THREE.Mesh(
      createAnnularRingGeo(0.038, 0.054, 0.318, -0.175, { curveSegments: 24 }),
      MAT.titanium
    )));

    // Radial electrical/sensor bulkhead connector port on -Y underside of barrel
    group.add(makeBox(0.068, 0.048, 0.095, MAT.aluMid, 0, -HERO_R_OUT - 0.018, -0.04));
    group.add(makeCyl(0.022, 0.022, 0.036, 16, MAT.steelDark, 0, -HERO_R_OUT - 0.052, -0.04));
    group.add(makeCyl(0.016, 0.016, 0.024, 14, MAT.brass, 0, -HERO_R_OUT - 0.072, -0.04));

    // Rear flange mounting bolts (12x) & front barrel threaded bosses (12x)
    var bolts = [];
    pushBoltCircleZ(bolts, 12, 0.218, -0.184, 0.014, 0.010, 0);
    pushBoltCircleZ(bolts, 12, 0.218,  0.146, 0.012, 0.006, 0);
    group.add(buildInstanced(GEO_CYL_Z, MAT.steelDark, bolts));

    return group;
  }

  // ===========================================================================
  // 3C. JOINT #3 (HERO FRONT): Machined Output Flange & Cross-Roller End-Cap
  // Spans local z = [+0.146, +0.180] (world z = [+0.166, +0.200])
  // ===========================================================================
  function buildHeroJointFront() {
    var group = new THREE.Group();
    group.name = 'Joint_Housing_Hero_Front';
    group.position.set(JX, JY, JZ);

    // Outer stepped front cover ring: local z = [+0.146, +0.174]
    group.add(enableShadows(new THREE.Mesh(
      createAnnularRingGeo(0.115, HERO_R_OUT, 0.028, 0.146, { bevel: 0.004, curveSegments: 36 }),
      MAT.aluBright
    )));
    // Raised inner rotary output flange face: local z = [+0.156, +0.182]
    group.add(enableShadows(new THREE.Mesh(
      createAnnularRingGeo(0.062, 0.118, 0.026, 0.156, { bevel: 0.003, curveSegments: 32 }),
      MAT.steel
    )));
    // Teal dust-lip wiper seal between stationary outer ring and rotating inner flange
    group.add(enableShadows(new THREE.Mesh(
      createAnnularRingGeo(0.114, 0.124, 0.008, 0.172, { curveSegments: 32 }),
      MAT.accentTeal
    )));

    // 12 outer housing cap screws + 8 inner output flange dowel bolts
    var bolts = [];
    pushBoltCircleZ(bolts, 12, 0.218, 0.178, 0.015, 0.010, 0);
    pushBoltCircleZ(bolts, 8,  0.090, 0.185, 0.013, 0.009, Math.PI / 8);
    group.add(buildInstanced(GEO_CYL_Z, MAT.steelDark, bolts));

    return group;
  }

  // ===========================================================================
  // 3D. JOINT #4: RCM Elbow Pitch Joint Housing (at Elbow Pivot B)
  // ===========================================================================
  function buildElbowJointHousing() {
    var group = new THREE.Group();
    group.name = 'Joint_Housing_RCM_Elbow';
    group.position.set(ELBOW_X, ELBOW_Y, JZ);

    // Central cylindrical actuator barrel along Z: [-0.10, +0.10]
    group.add(makeCyl(0.112, 0.112, 0.20, 26, MAT.shroudLight, 0, 0, 0, Math.PI * 0.5, 0, 0));
    // Front & rear anodized end-bells: [-0.122, -0.10] and [+0.10, +0.122]
    group.add(makeCyl(0.106, 0.114, 0.022, 26, MAT.aluBright, 0, 0,  0.111, Math.PI * 0.5, 0, 0));
    group.add(makeCyl(0.114, 0.106, 0.022, 26, MAT.aluBright, 0, 0, -0.111, Math.PI * 0.5, 0, 0));
    // Center teal accent collar & stainless bearing caps
    group.add(makeCyl(0.117, 0.117, 0.026, 26, MAT.accentTeal, 0, 0, 0, Math.PI * 0.5, 0, 0));
    group.add(makeCyl(0.054, 0.054, 0.252, 20, MAT.steelDark, 0, 0, 0, Math.PI * 0.5, 0, 0));

    var bolts = [];
    pushBoltCircleZ(bolts, 8, 0.082,  0.124, 0.012, 0.008, 0);
    pushBoltCircleZ(bolts, 8, 0.082, -0.124, 0.012, 0.008, 0);
    group.add(buildInstanced(GEO_CYL_Z, MAT.steelDark, bolts));

    return group;
  }

  // ===========================================================================
  // 4. BRAKE: Thin Annular Electromagnetic Fail-Safe Brake
  // Assembled local z = [-0.150, -0.095] (world z = [-0.130, -0.075])
  // ===========================================================================
  function buildBrake() {
    var group = new THREE.Group();
    group.name = 'Electromagnetic_Brake';
    group.position.set(JX, JY, JZ);

    var z0 = -0.150;
    // Outer magnet-yoke coil housing ring: z = [-0.150, -0.114]
    group.add(enableShadows(new THREE.Mesh(
      createAnnularRingGeo(0.112, 0.188, 0.036, z0, { bevel: 0.003, curveSegments: 32 }),
      MAT.steelDark
    )));
    // Recessed copper excitation winding ring visible on front face of yoke
    group.add(enableShadows(new THREE.Mesh(
      createAnnularRingGeo(0.126, 0.172, 0.026, z0 + 0.012, { curveSegments: 28 }),
      MAT.copper
    )));
    // Friction armature disc: z = [-0.112, -0.097]
    group.add(enableShadows(new THREE.Mesh(
      createAnnularRingGeo(0.092, 0.184, 0.015, z0 + 0.038, { bevel: 0.002, curveSegments: 32 }),
      MAT.aluBright
    )));
    // High-friction composite lining ring bonded to armature face
    group.add(enableShadows(new THREE.Mesh(
      createAnnularRingGeo(0.118, 0.176, 0.006, z0 + 0.050, { curveSegments: 28 }),
      MAT.friction
    )));
    // Splined inner clamping rotor hub riding on central shaft: r = [0.058, 0.090]
    group.add(enableShadows(new THREE.Mesh(
      createAnnularRingGeo(0.058, 0.088, 0.048, z0 + 0.004, { bevel: 0.002, curveSegments: 24 }),
      MAT.titanium
    )));

    // 12 Compression return springs + 12 inner hub spline keys via InstancedMesh
    var springs = [];
    var splines = [];
    for (var i = 0; i < 12; i++) {
      var a = (i / 12) * Math.PI * 2;
      springs.push({
        x: Math.cos(a) * 0.149,
        y: Math.sin(a) * 0.149,
        z: z0 + 0.037,
        sx: 0.013, sy: 0.013, sz: 0.016
      });
      splines.push({
        x: Math.cos(a) * 0.089,
        y: Math.sin(a) * 0.089,
        z: z0 + 0.028,
        rz: a,
        sx: 0.010, sy: 0.011, sz: 0.038
      });
    }
    group.add(buildInstanced(GEO_CYL_Z, MAT.brass, springs));
    group.add(buildInstanced(GEO_BOX, MAT.steel, splines));

    return group;
  }

  // ===========================================================================
  // 5. MOTOR: Frameless Torque Motor (Laminated Stator Ring + PM Rotor Ring)
  // Assembled local z = [-0.088, +0.012] (world z = [-0.068, +0.032])
  // Supports axial rotor separation via onExplode(t)
  // ===========================================================================
  function buildMotor() {
    var group = new THREE.Group();
    group.name = 'Frameless_Torque_Motor';
    group.position.set(JX, JY, JZ);

    var z0 = -0.088;
    var zLen = 0.098;
    var zMid = z0 + zLen * 0.5;

    // --- Stationary Outer Stator Sub-Group ---
    var statorGrp = new THREE.Group();
    // Laminated stator back-iron outer ring: r = [0.164, 0.188]
    statorGrp.add(enableShadows(new THREE.Mesh(
      createAnnularRingGeo(0.164, 0.188, zLen - 0.016, z0 + 0.008, { bevel: 0.002, curveSegments: 36 }),
      MAT.steelDark
    )));
    // Rear phase-interconnect PCB bus ring
    statorGrp.add(enableShadows(new THREE.Mesh(
      createAnnularRingGeo(0.142, 0.184, 0.008, z0, { curveSegments: 32 }),
      MAT.pcbGreen
    )));
    // Front & rear copper end-turn winding crowns
    statorGrp.add(enableShadows(new THREE.Mesh(
      createAnnularRingGeo(0.142, 0.168, 0.011, z0 + 0.009, { curveSegments: 32 }),
      MAT.copperDark
    )));
    statorGrp.add(enableShadows(new THREE.Mesh(
      createAnnularRingGeo(0.142, 0.168, 0.011, z0 + zLen - 0.014, { curveSegments: 32 }),
      MAT.copperDark
    )));

    // 18 Laminated Stator Teeth + 18 Concentrated Copper Winding Coils
    var teeth = [];
    var coils = [];
    var numSlots = 18;
    for (var s = 0; s < numSlots; s++) {
      var a = (s / numSlots) * Math.PI * 2;
      teeth.push({
        x: Math.cos(a) * 0.151,
        y: Math.sin(a) * 0.151,
        z: zMid,
        rz: a,
        sx: 0.028, sy: 0.014, sz: zLen - 0.020
      });
      coils.push({
        x: Math.cos(a) * 0.153,
        y: Math.sin(a) * 0.153,
        z: zMid,
        rz: a,
        sx: 0.022, sy: 0.026, sz: zLen - 0.014
      });
    }
    statorGrp.add(buildInstanced(GEO_BOX, MAT.aluMid, teeth));
    statorGrp.add(buildInstanced(GEO_BOX, MAT.copper, coils));
    group.add(statorGrp);

    // --- Rotating Inner Permanent-Magnet Rotor Sub-Group ---
    var rotorGrp = new THREE.Group();
    // Hollow machined rotor steel yoke: r = [0.062, 0.108]
    rotorGrp.add(enableShadows(new THREE.Mesh(
      createAnnularRingGeo(0.062, 0.108, zLen - 0.014, z0 + 0.007, { bevel: 0.002, curveSegments: 32 }),
      MAT.titanium
    )));
    // Inner mounting flange lip
    rotorGrp.add(enableShadows(new THREE.Mesh(
      createAnnularRingGeo(0.058, 0.082, 0.012, z0 + zLen - 0.012, { curveSegments: 28 }),
      MAT.steel
    )));

    // 24 Alternating Surface-Mounted Permanent Magnet Poles (N / S)
    // Outer radius ~0.128 -> leaves crisp 0.008 air gap to stator teeth at r=0.137
    var magN = [];
    var magS = [];
    var numPoles = 24;
    for (var p = 0; p < numPoles; p++) {
      var pa = (p / numPoles) * Math.PI * 2;
      var item = {
        x: Math.cos(pa) * 0.118,
        y: Math.sin(pa) * 0.118,
        z: zMid,
        rz: pa,
        sx: 0.019, sy: 0.024, sz: zLen - 0.018
      };
      if (p % 2 === 0) magN.push(item);
      else magS.push(item);
    }
    rotorGrp.add(buildInstanced(GEO_BOX, MAT.magnetN, magN));
    rotorGrp.add(buildInstanced(GEO_BOX, MAT.magnetS, magS));
    group.add(rotorGrp);

    // Smoothly slide rotor forward out of stator during explode
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      rotorGrp.position.z = 0.22 * u;
    };

    return group;
  }

  // ===========================================================================
  // 6. ENCODER: Dual-Track Optical/Magnetic Code Disc + Stationary Readhead
  // Assembled local z = [+0.018, +0.058] (world z = [+0.038, +0.078])
  // ===========================================================================
  function buildEncoder() {
    var group = new THREE.Group();
    group.name = 'Hollow_Shaft_Encoder';
    group.position.set(JX, JY, JZ);

    var z0 = 0.022;
    // Aluminum clamping hub: r = [0.058, 0.092], z = [+0.018, +0.044]
    group.add(enableShadows(new THREE.Mesh(
      createAnnularRingGeo(0.058, 0.092, 0.026, z0 - 0.004, { bevel: 0.002, curveSegments: 28 }),
      MAT.aluBright
    )));
    // Precision reflective optical code disc: r = [0.088, 0.166], z = [+0.026, +0.036]
    group.add(enableShadows(new THREE.Mesh(
      createAnnularRingGeo(0.088, 0.166, 0.010, z0 + 0.004, { curveSegments: 36 }),
      MAT.codeDisc
    )));

    // Dual-track radial encoder graduations (36 fine outer ticks + 18 inner index ticks)
    var outerTicks = [];
    var innerTicks = [];
    for (var i = 0; i < 36; i++) {
      var a = (i / 36) * Math.PI * 2;
      outerTicks.push({
        x: Math.cos(a) * 0.148,
        y: Math.sin(a) * 0.148,
        z: z0 + 0.015,
        rz: a,
        sx: 0.022, sy: 0.005, sz: 0.0025
      });
      if (i % 2 === 0) {
        innerTicks.push({
          x: Math.cos(a) * 0.114,
          y: Math.sin(a) * 0.114,
          z: z0 + 0.015,
          rz: a,
          sx: 0.018, sy: 0.008, sz: 0.0025
        });
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.steelDark, outerTicks));
    group.add(buildInstanced(GEO_BOX, MAT.brass, innerTicks));

    // Hub clamping screws (6x)
    var hubBolts = [];
    pushBoltCircleZ(hubBolts, 6, 0.075, z0 + 0.024, 0.010, 0.006, 0);
    group.add(buildInstanced(GEO_CYL_Z, MAT.steelDark, hubBolts));

    // --- Stationary Optical Readhead PCB & Sensor Module ---
    var headGrp = new THREE.Group();
    // Readhead mounting bracket + PCB seated just in front of upper code disc track: z = [+0.039, +0.056]
    headGrp.add(makeBox(0.115, 0.052, 0.012, MAT.pcbGreen, 0, 0.148, z0 + 0.024));
    // Optical ASIC sensor package & status LED
    headGrp.add(makeBox(0.034, 0.024, 0.008, MAT.steelDark, 0, 0.148, z0 + 0.032));
    headGrp.add(makeBox(0.010, 0.010, 0.006, MAT.ledCyan, 0.036, 0.156, z0 + 0.031));
    // Gold micro-connector & mounting ears
    headGrp.add(makeBox(0.026, 0.014, 0.012, MAT.brass, -0.038, 0.152, z0 + 0.032));
    headGrp.add(makeBox(0.138, 0.024, 0.016, MAT.aluBright, 0, 0.172, z0 + 0.020));
    group.add(headGrp);

    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      headGrp.position.y = 0.08 * u;
      headGrp.position.z = 0.07 * u;
    };

    return group;
  }

  // ===========================================================================
  // 7. REDUCER: Thin Annular Strain-Wave (Harmonic) Reducer
  // Circular Spline (刚轮) + Flexspline Cup (柔轮) + Elliptical Wave Generator (波发生器)
  // Assembled local z = [+0.064, +0.140] (world z = [+0.084, +0.160])
  // ===========================================================================
  function buildReducer() {
    var group = new THREE.Group();
    group.name = 'Harmonic_Strain_Wave_Reducer';
    group.position.set(JX, JY, JZ);

    var z0 = 0.064;
    var zLen = 0.074;
    var zMid = z0 + zLen * 0.5;

    // --- 7A. Circular Spline (刚轮): Rigid Outer Ring with 36 Internal Gear Teeth ---
    var csGrp = new THREE.Group();
    csGrp.add(enableShadows(new THREE.Mesh(
      createAnnularRingGeo(0.152, 0.188, 0.056, z0 + 0.004, { bevel: 0.003, curveSegments: 36 }),
      MAT.steelDark
    )));
    var csTeeth = [];
    var csBolts = [];
    for (var i = 0; i < 36; i++) {
      var a = (i / 36) * Math.PI * 2;
      csTeeth.push({
        x: Math.cos(a) * 0.149,
        y: Math.sin(a) * 0.149,
        z: z0 + 0.032,
        rz: a,
        sx: 0.009, sy: 0.008, sz: 0.048
      });
    }
    pushBoltCircleZ(csBolts, 12, 0.172, z0 + 0.062, 0.011, 0.006, 0);
    csGrp.add(buildInstanced(GEO_BOX, MAT.steel, csTeeth));
    csGrp.add(buildInstanced(GEO_CYL_Z, MAT.aluBright, csBolts));
    group.add(csGrp);

    // --- 7B. Flexspline (柔轮): Thin-Walled Cup with 34 External Teeth + Output Diaphragm ---
    var fsGrp = new THREE.Group();
    // Thin elastic cylindrical gear wall: r = [0.126, 0.138], z = [+0.068, +0.132]
    fsGrp.add(enableShadows(new THREE.Mesh(
      createAnnularRingGeo(0.126, 0.138, 0.062, z0 + 0.006, { curveSegments: 36 }),
      MAT.titanium
    )));
    // Front output flange diaphragm: r = [0.066, 0.138], z = [+0.124, +0.138]
    fsGrp.add(enableShadows(new THREE.Mesh(
      createAnnularRingGeo(0.066, 0.138, 0.014, z0 + 0.060, { bevel: 0.002, curveSegments: 32 }),
      MAT.aluBright
    )));
    var fsTeeth = [];
    var fsBolts = [];
    for (var j = 0; j < 34; j++) {
      var fa = (j / 34) * Math.PI * 2;
      fsTeeth.push({
        x: Math.cos(fa) * 0.140,
        y: Math.sin(fa) * 0.140,
        z: z0 + 0.032,
        rz: fa,
        sx: 0.008, sy: 0.007, sz: 0.042
      });
    }
    pushBoltCircleZ(fsBolts, 8, 0.095, z0 + 0.075, 0.012, 0.006, 0);
    fsGrp.add(buildInstanced(GEO_BOX, MAT.steel, fsTeeth));
    fsGrp.add(buildInstanced(GEO_CYL_Z, MAT.steelDark, fsBolts));
    group.add(fsGrp);

    // --- 7C. Wave Generator (波发生器): Elliptical Cam Plug + Flexible Ball Bearing ---
    var wgGrp = new THREE.Group();
    // Elliptical steel cam hub: rx = 0.104, ry = 0.092, inner bore = 0.060
    wgGrp.add(enableShadows(new THREE.Mesh(
      createEllipticalRingGeo(0.104, 0.092, 0.060, 0.038, z0 + 0.014, 36),
      MAT.steel
    )));
    // Brass ball-retainer cage ring (elliptical)
    wgGrp.add(enableShadows(new THREE.Mesh(
      createEllipticalRingGeo(0.117, 0.106, 0.107, 0.012, z0 + 0.027, 36),
      MAT.brass
    )));
    // 16 Steel Bearing Balls distributed along the elliptical pitch path
    var balls = [];
    for (var b = 0; b < 16; b++) {
      var ba = (b / 16) * Math.PI * 2;
      balls.push({
        x: Math.cos(ba) * 0.114,
        y: Math.sin(ba) * 0.103,
        z: z0 + 0.033,
        sx: 0.016, sy: 0.016, sz: 0.016
      });
    }
    wgGrp.add(buildInstanced(GEO_SPHERE, MAT.steel, balls));
    group.add(wgGrp);

    // Axial separation of the 3 harmonic-drive elements when exploded
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      csGrp.position.z = -0.14 * u;
      wgGrp.position.z =  0.17 * u;
    };

    return group;
  }

  // ===========================================================================
  // 8. RCM: Remote Center of Motion Parallelogram Linkage + Insertion Stage Rail
  // ===========================================================================
  function buildRcmLinkage() {
    var group = new THREE.Group();
    group.name = 'RCM_Parallelogram_Mechanism';

    // --- 8A. Upper Parallelogram Stage: Shoulder (JX, JY) -> Elbow (ELBOW_X, ELBOW_Y) ---
    var dx1 = ELBOW_X - JX;
    var dy1 = ELBOW_Y - JY;
    var dist1 = Math.sqrt(dx1 * dx1 + dy1 * dy1); // ~0.844
    var ang1 = Math.atan2(dy1, dx1);

    var stage1 = new THREE.Group();
    stage1.position.set(JX, JY, JZ);
    stage1.rotation.z = ang1;

    // Outer saddle collar wrapping the +X quadrant of Hero Shoulder Joint (r >= 0.244, zero overlap)
    stage1.add(makeBox(0.06, 0.18, 0.14, MAT.aluBright, 0.268, 0, 0));
    // Primary upper machined aluminum box-beam (spans x = 0.26 to dist1 - 0.12 = 0.724)
    var beam1Len = dist1 - 0.36;
    var beam1Geo = createLinkBeamGeo(beam1Len, 0.105, 0.092, 0.022, [
      { x: -0.11, y: 0, w: 0.13, h: 0.048, r: 0.012 },
      { x:  0.11, y: 0, w: 0.13, h: 0.048, r: 0.012 }
    ]);
    var beam1Mesh = enableShadows(new THREE.Mesh(beam1Geo, MAT.shroudLight));
    beam1Mesh.position.set(0.244 + beam1Len * 0.5, 0.055, 0);
    stage1.add(beam1Mesh);
    // Anodized top spine cap on primary beam
    stage1.add(makeBox(beam1Len - 0.06, 0.016, 0.072, MAT.aluBright, 0.244 + beam1Len * 0.5, 0.112, 0));

    // Parallel lower parallelogram tie-rod + twin clevis ends (defines true 4-bar kinematics!)
    stage1.add(makeCyl(0.018, 0.018, beam1Len + 0.04, 16, MAT.steel, 0.244 + beam1Len * 0.5, -0.072, 0, 0, 0, Math.PI * 0.5));
    stage1.add(makeBox(0.042, 0.055, 0.055, MAT.aluMid, 0.258, -0.072, 0));
    stage1.add(makeBox(0.042, 0.055, 0.055, MAT.aluMid, dist1 - 0.126, -0.072, 0));
    // Counterbalance gas/hydraulic damper cylinder alongside lower tie-rod (offset slightly -Z)
    stage1.add(makeCyl(0.024, 0.024, 0.24, 16, MAT.accentSlate, 0.39, -0.02, -0.068, 0, 0, Math.PI * 0.5));
    stage1.add(makeCyl(0.011, 0.011, 0.22, 12, MAT.steel, 0.59, -0.02, -0.068, 0, 0, Math.PI * 0.5));
    // Distal saddle yoke meeting Elbow Joint (stops cleanly at dist1 - 0.116)
    stage1.add(makeBox(0.045, 0.15, 0.12, MAT.aluBright, dist1 - 0.132, 0, 0));
    group.add(stage1);

    // --- 8B. Forearm Parallelogram Stage: Elbow (ELBOW_X, ELBOW_Y) -> Wrist (WRIST_X, WRIST_Y) ---
    var dx2 = WRIST_X - ELBOW_X;
    var dy2 = WRIST_Y - ELBOW_Y;
    var dist2 = Math.sqrt(dx2 * dx2 + dy2 * dy2); // ~0.597
    var ang2 = Math.atan2(dy2, dx2);

    var stage2 = new THREE.Group();
    stage2.position.set(ELBOW_X, ELBOW_Y, JZ);
    stage2.rotation.z = ang2;

    // Proximal saddle meeting Elbow Joint cleanly at r = 0.118
    stage2.add(makeBox(0.04, 0.14, 0.11, MAT.aluBright, 0.134, 0, 0));
    // Primary forearm machined parallelogram beam (x = 0.135..dist2 - 0.04)
    var beam2Len = dist2 - 0.18;
    var beam2Geo = createLinkBeamGeo(beam2Len, 0.092, 0.082, 0.020, [
      { x: -0.085, y: 0, w: 0.11, h: 0.040, r: 0.010 },
      { x:  0.085, y: 0, w: 0.11, h: 0.040, r: 0.010 }
    ]);
    var beam2Mesh = enableShadows(new THREE.Mesh(beam2Geo, MAT.shroudLight));
    beam2Mesh.position.set(0.135 + beam2Len * 0.5, 0.048, 0);
    stage2.add(beam2Mesh);
    stage2.add(makeBox(beam2Len - 0.05, 0.014, 0.064, MAT.aluBright, 0.135 + beam2Len * 0.5, 0.098, 0));

    // Parallel slave tie-rod beneath forearm beam
    stage2.add(makeCyl(0.015, 0.015, beam2Len + 0.02, 16, MAT.steel, 0.135 + beam2Len * 0.5, -0.058, 0, 0, 0, Math.PI * 0.5));
    stage2.add(makeBox(0.036, 0.046, 0.048, MAT.aluMid, 0.142, -0.058, 0));
    stage2.add(makeBox(0.036, 0.046, 0.048, MAT.aluMid, dist2 - 0.052, -0.058, 0));

    // Wrist pivot clevis pin hub at Wrist Pivot C
    stage2.add(makeCyl(0.064, 0.064, 0.13, 22, MAT.aluMid, dist2, 0, 0, Math.PI * 0.5, 0, 0));
    stage2.add(makeCyl(0.032, 0.032, 0.148, 18, MAT.brass, dist2, 0, 0, Math.PI * 0.5, 0, 0));
    group.add(stage2);

    // --- 8C. Distal Linear Insertion Stage Rail (tilted at RAIL_ROT_Z = -18 deg) ---
    var railGrp = new THREE.Group();
    railGrp.position.set(RAIL_ORIGIN_X, RAIL_ORIGIN_Y, JZ);
    railGrp.rotation.z = RAIL_ROT_Z;

    // Main extruded aluminum insertion spine: local x = [0.02, 0.09], y = [-0.50, +0.58]
    railGrp.add(makeBox(0.070, 1.08, 0.125, MAT.shroudMid, 0.055, 0.04, 0));
    railGrp.add(makeBox(0.018, 1.04, 0.132, MAT.accentTeal, 0.016, 0.04, 0));
    // Top belt/pulley drive cap & bottom linear end-stop
    railGrp.add(makeBox(0.110, 0.068, 0.142, MAT.shroudLight, 0.072,  0.614, 0));
    railGrp.add(makeBox(0.110, 0.054, 0.142, MAT.aluBright,   0.072, -0.527, 0));

    // Twin precision stainless steel linear guide rails + central ball-screw on +X face
    railGrp.add(makeCyl(0.010, 0.010, 1.08, 12, MAT.steel, 0.098, 0.04, -0.046));
    railGrp.add(makeCyl(0.010, 0.010, 1.08, 12, MAT.steel, 0.098, 0.04,  0.046));
    railGrp.add(makeCyl(0.013, 0.013, 1.08, 12, MAT.steelDark, 0.098, 0.04, 0));

    // Sliding Instrument Carriage Sled: rides on +X rails, local x = [0.098, 0.148], y = [+0.02, +0.42]
    // Flat mating face at local x = +0.148 where `sterile` adapter mounts cleanly!
    railGrp.add(makeBox(0.050, 0.40, 0.158, MAT.aluBright, 0.123, 0.22, 0));
    railGrp.add(makeBox(0.012, 0.36, 0.142, MAT.steelDark, 0.144, 0.22, 0));

    // 4 Rotary motor drive shafts protruding slightly on carriage face (mating behind sterile discs)
    var drivePositions = [
      [0.14, -0.040], [0.14, 0.040],
      [0.30, -0.040], [0.30, 0.040]
    ];
    var driveHubs = [];
    for (var d = 0; d < drivePositions.length; d++) {
      driveHubs.push({
        x: 0.150, y: drivePositions[d][0], z: drivePositions[d][1],
        rz: Math.PI * 0.5,
        sx: 0.042, sy: 0.010, sz: 0.042
      });
    }
    railGrp.add(buildInstanced(GEO_CYL, MAT.brass, driveHubs));

    // Instanced linear rail fastener bolts along spine
    var railBolts = [];
    for (var rb = 0; rb < 8; rb++) {
      var ry = -0.42 + rb * 0.13;
      railBolts.push({ x: 0.055, y: ry, z:  0.065, sx: 0.012, sy: 0.012, sz: 0.008 });
      railBolts.push({ x: 0.055, y: ry, z: -0.065, sx: 0.012, sy: 0.012, sz: 0.008 });
    }
    railGrp.add(buildInstanced(GEO_CYL_Z, MAT.steelDark, railBolts));

    group.add(railGrp);
    return group;
  }

  // ===========================================================================
  // 9. STERILE: Distal Sterile Adapter Thin Plate with 4 Rotary Coupling Discs
  // Mounted cleanly on +X face of carriage sled (local x = [0.156, 0.194])
  // ===========================================================================
  function buildSterileAdapter() {
    var group = new THREE.Group();
    group.name = 'Sterile_Adapter_Interface';
    group.position.set(RAIL_ORIGIN_X, RAIL_ORIGIN_Y, JZ);
    group.rotation.z = RAIL_ROT_Z;

    // Main thin beveled sterile barrier adapter plate: local x = [0.156, 0.184], y = [0.02, 0.42]
    var plateGeo = createHorizontalSlabGeo(0.172, 0.028, 0.380, 0.024, 0, 0.004);
    // Rotate slab so its thickness (originally Y) aligns with +X and length (Z) aligns with Y
    plateGeo.rotateZ(-Math.PI * 0.5);
    plateGeo.rotateX(Math.PI * 0.5);
    var plateMesh = enableShadows(new THREE.Mesh(plateGeo, MAT.sterileWhite));
    plateMesh.position.set(0.156, 0.22, 0);
    group.add(plateMesh);

    // Perimeter sterile drape-seal gasket lip (teal accent rim around edge)
    group.add(makeBox(0.012, 0.394, 0.184, MAT.accentTeal, 0.162, 0.22, 0));
    // Instrument engagement guide rails on outer +X face
    group.add(makeBox(0.018, 0.34, 0.014, MAT.shroudMid, 0.192, 0.22, -0.078));
    group.add(makeBox(0.018, 0.34, 0.014, MAT.shroudMid, 0.192, 0.22,  0.078));

    // Spring-loaded sterile latch release tabs on +Z and -Z sides
    group.add(makeBox(0.026, 0.062, 0.020, MAT.accentSlate, 0.174, 0.22,  0.098));
    group.add(makeBox(0.026, 0.062, 0.020, MAT.accentSlate, 0.174, 0.22, -0.098));

    // 4 Rotary Coupling Discs (联轴盘) in 2x2 grid on the +X face
    var discCoords = [
      [0.14, -0.040], [0.14, 0.040],
      [0.30, -0.040], [0.30, 0.040]
    ];
    var discOuter = [];
    var discInner = [];
    var drivePins = [];
    for (var i = 0; i < discCoords.length; i++) {
      var dy = discCoords[i][0];
      var dz = discCoords[i][1];
      discOuter.push({ x: 0.188, y: dy, z: dz, rz: Math.PI * 0.5, sx: 0.056, sy: 0.012, sz: 0.056 });
      discInner.push({ x: 0.195, y: dy, z: dz, rz: Math.PI * 0.5, sx: 0.036, sy: 0.008, sz: 0.036 });
      // Twin cross-key drive pins + central alignment lug on each coupling disc
      drivePins.push({ x: 0.200, y: dy + 0.014, z: dz, sx: 0.009, sy: 0.008, sz: 0.008 });
      drivePins.push({ x: 0.200, y: dy - 0.014, z: dz, sx: 0.009, sy: 0.008, sz: 0.008 });
      drivePins.push({ x: 0.200, y: dy, z: dz, sx: 0.007, sy: 0.006, sz: 0.028 });
    }
    group.add(buildInstanced(GEO_CYL, MAT.aluBright, discOuter));
    group.add(buildInstanced(GEO_CYL, MAT.accentTeal, discInner));
    group.add(buildInstanced(GEO_BOX, MAT.steel, drivePins));

    // 6 Gold-plated electrical ID contact pins at top of sterile adapter
    var contacts = [];
    for (var c = 0; c < 6; c++) {
      contacts.push({
        x: 0.188, y: 0.378, z: -0.045 + c * 0.018,
        rz: Math.PI * 0.5,
        sx: 0.009, sy: 0.008, sz: 0.009
      });
    }
    group.add(buildInstanced(GEO_CYL, MAT.brass, contacts));

    return group;
  }

  // ===========================================================================
  // 10. CANNULA: Cannula Mounting Clamp Bracket & Slender Surgical Cannula
  // Mounted cleanly at bottom of RCM rail (local y = -0.56), coaxial with sterile axis
  // ===========================================================================
  function buildCannulaAssembly() {
    var group = new THREE.Group();
    group.name = 'Cannula_Mount_And_Tube';
    group.position.set(RAIL_ORIGIN_X, RAIL_ORIGIN_Y, JZ);
    group.rotation.z = RAIL_ROT_Z;

    var cx = 0.195; // Coaxial with distal surgical instrument axis
    var clampY = -0.575;

    // --- 10A. Cannula Clamping Bracket (attaches cleanly below rail end-stop y = -0.554) ---
    // Horizontal extension arm from rail bottom (x = 0.04) out to cannula axis (x = 0.195)
    group.add(makeBox(0.175, 0.044, 0.072, MAT.aluBright, 0.112, clampY, 0));
    group.add(makeBox(0.068, 0.024, 0.095, MAT.steelDark, 0.058, clampY + 0.020, 0));
    // C-clamp jaw collar around the cannula upper neck
    group.add(makeCyl(0.048, 0.048, 0.056, 22, MAT.aluMid, cx, clampY, 0));
    // Quick-release ergonomic toggle lever on +Z side of clamp
    group.add(makeBox(0.058, 0.024, 0.018, MAT.accentTeal, cx + 0.036, clampY, 0.046));
    group.add(makeCyl(0.012, 0.012, 0.036, 12, MAT.steel, cx + 0.022, clampY, 0.034, Math.PI * 0.5, 0, 0));

    // --- 10B. Slender Surgical Cannula Tube (y = -0.44 down to -1.46) ---
    // Upper fluted instrument-entry seal cap: y = [-0.52, -0.44]
    group.add(makeCyl(0.046, 0.038, 0.052, 22, MAT.shroudLight, cx, -0.485, 0));
    group.add(makeCyl(0.050, 0.046, 0.024, 22, MAT.accentTeal, cx, -0.448, 0));
    // Central silicone instrument entry diaphragm
    group.add(makeCyl(0.024, 0.024, 0.012, 18, MAT.rubber, cx, -0.432, 0));

    // Insufflation gas stopcock valve port on +X side of seal housing
    group.add(makeCyl(0.011, 0.011, 0.055, 12, MAT.steel, cx + 0.055, -0.495, 0, 0, 0, Math.PI * 0.5));
    group.add(makeBox(0.014, 0.038, 0.014, MAT.accentSlate, cx + 0.072, -0.485, 0));

    // Main slender polished stainless steel cannula shaft: y = [-1.40, -0.52] (length 0.88, radius 0.022)
    group.add(makeCyl(0.022, 0.022, 0.88, 20, MAT.steel, cx, -0.96, 0));
    // Tapered atraumatic distal trocar tip: y = [-1.46, -1.40]
    group.add(makeCyl(0.022, 0.015, 0.062, 20, MAT.steel, cx, -1.43, 0));

    // Remote Center of Motion (RCM) pivot depth-marker band around cannula shaft (y = -0.98)
    group.add(makeCyl(0.026, 0.026, 0.042, 22, MAT.accentTeal, cx, -0.98, 0));
    // Etched depth-graduation rings along the cannula shaft via InstancedMesh
    var gradRings = [];
    for (var g = 0; g < 7; g++) {
      var gy = -0.68 - g * 0.105;
      if (Math.abs(gy - (-0.98)) < 0.03) continue;
      gradRings.push({ x: cx, y: gy, z: 0, sx: 0.047, sy: 0.008, sz: 0.047 });
    }
    group.add(buildInstanced(GEO_CYL, MAT.steelDark, gradRings));

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable Surgical Arm Instances
  // Allowed IDs ONLY:
  // 'base', 'setup', 'rcm', 'joint', 'reducer', 'motor', 'encoder', 'brake', 'sterile', 'cannula'
  // ===========================================================================
  var parts = [];

  // 1. Cart Base & Telescoping Column
  parts.push({
    id: 'base',
    obj: buildBase(),
    ex: [-1.25, -0.25, 0.0]
  });

  // 2. Passive Setup Arm & Clutch Joints
  parts.push({
    id: 'setup',
    obj: buildSetupArm(),
    ex: [-0.45, 1.05, -0.45]
  });

  // 3. RCM Yaw Joint Housing (Vertical Axis)
  parts.push({
    id: 'joint',
    obj: buildYawJointHousing(),
    ex: [0.0, 0.60, -1.05]
  });

  // 4. Hero Shoulder Joint — Rear Hollow Housing Barrel
  parts.push({
    id: 'joint',
    obj: buildHeroJointRear(),
    ex: [0.0, 0.0, -0.45]
  });

  // 5. Electromagnetic Fail-Safe Brake Ring (Explodes axially along +Z)
  parts.push({
    id: 'brake',
    obj: buildBrake(),
    ex: [0.0, 0.0, 0.42]
  });

  // 6. Frameless Torque Motor (Stator + PM Rotor, explodes axially along +Z)
  parts.push({
    id: 'motor',
    obj: buildMotor(),
    ex: [0.0, 0.0, 1.08]
  });

  // 7. Hollow-Shaft Optical/Magnetic Encoder (Code Disc + Readhead, +Z)
  parts.push({
    id: 'encoder',
    obj: buildEncoder(),
    ex: [0.0, 0.0, 1.72]
  });

  // 8. Thin Annular Strain-Wave Harmonic Reducer (3-part animated, +Z)
  parts.push({
    id: 'reducer',
    obj: buildReducer(),
    ex: [0.0, 0.0, 2.32]
  });

  // 9. Hero Shoulder Joint — Front Output Flange & End-Cap (+Z)
  parts.push({
    id: 'joint',
    obj: buildHeroJointFront(),
    ex: [0.0, 0.0, 2.88]
  });

  // 10. RCM Parallelogram Linkage & Linear Insertion Stage Rail
  parts.push({
    id: 'rcm',
    obj: buildRcmLinkage(),
    ex: [0.70, 0.45, -0.35]
  });

  // 11. RCM Elbow Pitch Joint Housing
  parts.push({
    id: 'joint',
    obj: buildElbowJointHousing(),
    ex: [0.85, 1.15, 0.35]
  });

  // 12. Distal Sterile Adapter Plate & 4 Rotary Coupling Discs
  parts.push({
    id: 'sterile',
    obj: buildSterileAdapter(),
    ex: [1.45, 0.65, 0.75]
  });

  // 13. Cannula Mounting Clamp Bracket & Slender Surgical Cannula
  parts.push({
    id: 'cannula',
    obj: buildCannulaAssembly(),
    ex: [1.05, -0.95, 0.35]
  });

  return parts;
};
