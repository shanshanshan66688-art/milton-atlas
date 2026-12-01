window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;
// Five-Finger Tendon-Driven Dexterous Robotic Hand - Procedural 3D Exploded Model (Three.js r128 UMD)

window.GEMINI_MODELS.hand = function (THREE) {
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
  var _vA = new THREE.Vector3();
  var _vB = new THREE.Vector3();
  var _vC = new THREE.Vector3();

  // ---------------------------------------------------------------------------
  // Shared Material Palette (MeshStandardMaterial ONLY, medium-high lightness)
  // Balanced luminance so every subsystem reads cleanly on both light & dark bg
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: roughness,
      metalness: metalness
    });
  }

  var MAT = {
    // Structural Chassis & Links (palm, finger, wrist)
    aluFrame: stdMat(0xaec0d2, 0.30, 0.76),
    aluBright: stdMat(0xc5d3e0, 0.24, 0.82),
    aluShell: stdMat(0xb9c5d1, 0.36, 0.62),
    titaniumMid: stdMat(0x6c7e91, 0.34, 0.72),
    titaniumAccent: stdMat(0x8295a8, 0.32, 0.74),
    steelPolished: stdMat(0xd2dce5, 0.20, 0.86),
    steelFastener: stdMat(0x5b6b7d, 0.30, 0.78),

    // Coreless Motors, Planetary Gearboxes & Lead Screws
    motorCan: stdMat(0xb3c4d5, 0.24, 0.84),
    motorCap: stdMat(0x56697e, 0.40, 0.42),
    copperCoil: stdMat(0xd5864c, 0.26, 0.80),
    goldContact: stdMat(0xe0b556, 0.22, 0.84),
    gearHousing: stdMat(0x7a90a6, 0.28, 0.78),
    gearBrass: stdMat(0xd3aa5f, 0.26, 0.82),
    gearSun: stdMat(0xbac9d9, 0.22, 0.86),
    bearingRace: stdMat(0x8fa1b3, 0.18, 0.88),

    // Tendon Routing Cables & Ferrules
    tendonCable: stdMat(0xe29048, 0.34, 0.48),
    tendonFerrule: stdMat(0x6e8da9, 0.30, 0.70),

    // Tactile Sensor Pads (Fingertip & Palmar Arrays)
    tactileSkin: stdMat(0x5ca89e, 0.50, 0.08),
    tactileTaxel: stdMat(0x85cabf, 0.44, 0.12),
    tactileFlex: stdMat(0xd8984c, 0.36, 0.46),

    // Joint Position Encoders
    encBody: stdMat(0x5a82a9, 0.36, 0.52),
    encPCB: stdMat(0x3f9271, 0.42, 0.10),
    encWheel: stdMat(0xcad6e1, 0.22, 0.80),

    // Driver PCB & SMD Electronics
    pcbBoard: stdMat(0x378e6d, 0.42, 0.08),
    pcbBoardEdge: stdMat(0x4c9e7e, 0.46, 0.10),
    pcbIC: stdMat(0x4f5d6c, 0.46, 0.12),
    pcbICMark: stdMat(0x8899ab, 0.38, 0.22),
    pcbCap: stdMat(0xb88656, 0.44, 0.12),
    pcbSolder: stdMat(0xb2c3d1, 0.24, 0.80),
    pcbConnector: stdMat(0xd5dce3, 0.44, 0.06),

    // Wrist Interface
    wristFlange: stdMat(0xa3b6c8, 0.26, 0.82),
    wristCollar: stdMat(0x70859a, 0.32, 0.74),
    wristSlipRing: stdMat(0xd59650, 0.26, 0.82)
  };

  // ---------------------------------------------------------------------------
  // Custom ES6 Curve Subclass (Three.js r128 compatible)
  // ---------------------------------------------------------------------------
  class HelicalCurve extends THREE.Curve {
    constructor(radius, height, turns, yStart) {
      super();
      this.radius = radius;
      this.height = height;
      this.turns = turns;
      this.yStart = yStart;
    }

    getPoint(t, optionalTarget) {
      var target = optionalTarget || new THREE.Vector3();
      var angle = t * Math.PI * 2 * this.turns;
      return target.set(
        Math.cos(angle) * this.radius,
        this.yStart + t * this.height,
        Math.sin(angle) * this.radius
      );
    }
  }

  // ---------------------------------------------------------------------------
  // Procedural Geometry & Instancing Helpers (Three.js r128 Core ONLY)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  function makeBoxMesh(w, h, d, mat, x, y, z) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    return enableShadows(m);
  }

  function makeCylMesh(rt, rb, h, segs, mat, x, y, z) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs || 16), mat);
    m.position.set(x || 0, y || 0, z || 0);
    return enableShadows(m);
  }

  // Self-contained BufferGeometry merger (no BufferGeometryUtils dependency)
  function mergeGeometries(list) {
    var nonIdx = [];
    var totalVerts = 0;
    var i, g, posAttr;
    for (i = 0; i < list.length; i++) {
      if (!list[i]) continue;
      g = list[i].index ? list[i].toNonIndexed() : list[i].clone();
      if (!g.attributes.normal) {
        g.computeVertexNormals();
      }
      posAttr = g.attributes.position;
      if (!posAttr || posAttr.count === 0) continue;
      totalVerts += posAttr.count;
      nonIdx.push(g);
    }

    var positions = new Float32Array(totalVerts * 3);
    var normals = new Float32Array(totalVerts * 3);
    var offset = 0;
    for (i = 0; i < nonIdx.length; i++) {
      g = nonIdx[i];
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
    merged.computeBoundingSphere();
    return merged;
  }

  // Build an InstancedMesh from [{ x, y, z, sx, sy, sz, rx, ry, rz, quat, color }]
  function buildInstanced(geo, mat, items, useInstanceColor) {
    var count = items.length;
    if (count === 0) return null;
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false; // Essential for Three.js r128 InstancedMesh
    enableShadows(mesh);

    for (var i = 0; i < count; i++) {
      var it = items[i];
      _pos.set(it.x || 0, it.y || 0, it.z || 0);
      if (it.quat) {
        _quat.copy(it.quat);
      } else if (it.rx || it.ry || it.rz) {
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

  // CCW rounded rectangle in XY plane centered at (cx, cy)
  function createRoundedRectShape(w, h, r, cx, cy) {
    var ox = cx || 0;
    var oy = cy || 0;
    var hw = w * 0.5;
    var hh = h * 0.5;
    var rr = Math.min(r || 0, hw * 0.48, hh * 0.48);

    var s = new THREE.Shape();
    s.moveTo(ox - hw + rr, oy - hh);
    s.lineTo(ox + hw - rr, oy - hh);
    if (rr > 0) s.quadraticCurveTo(ox + hw, oy - hh, ox + hw, oy - hh + rr);
    s.lineTo(ox + hw, oy + hh - rr);
    if (rr > 0) s.quadraticCurveTo(ox + hw, oy + hh, ox + hw - rr, oy + hh);
    s.lineTo(ox - hw + rr, oy + hh);
    if (rr > 0) s.quadraticCurveTo(ox - hw, oy + hh, ox - hw, oy + hh - rr);
    s.lineTo(ox - hw, oy - hh + rr);
    if (rr > 0) s.quadraticCurveTo(ox - hw, oy - hh, ox - hw + rr, oy - hh);
    s.closePath();
    return s;
  }

  // CW rounded rectangular hole path in XY plane
  function createRoundedHolePath(cx, cy, w, h, r) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var rr = Math.min(r || 0, hw * 0.48, hh * 0.48);

    var p = new THREE.Path();
    p.moveTo(cx - hw + rr, cy + hh);
    p.lineTo(cx + hw - rr, cy + hh);
    if (rr > 0) p.quadraticCurveTo(cx + hw, cy + hh, cx + hw, cy + hh - rr);
    p.lineTo(cx + hw, cy - hh + rr);
    if (rr > 0) p.quadraticCurveTo(cx + hw, cy - hh, cx + hw - rr, cy - hh);
    p.lineTo(cx - hw + rr, cy - hh);
    if (rr > 0) p.quadraticCurveTo(cx - hw, cy - hh, cx - hw, cy - hh + rr);
    p.lineTo(cx - hw, cy + hh - rr);
    if (rr > 0) p.quadraticCurveTo(cx - hw, cy + hh, cx - hw + rr, cy + hh);
    p.closePath();
    return p;
  }

  // Smoothly corner-filleted CCW polygon Shape from [[x, y], ...]
  function createSmoothPolygonShape(pts, cornerR) {
    var n = pts.length;
    var entries = [];
    var exits = [];
    var i, prev, curr, next, dx1, dy1, dx2, dy2, l1, l2, d;

    for (i = 0; i < n; i++) {
      prev = pts[(i - 1 + n) % n];
      curr = pts[i];
      next = pts[(i + 1) % n];
      dx1 = prev[0] - curr[0];
      dy1 = prev[1] - curr[1];
      dx2 = next[0] - curr[0];
      dy2 = next[1] - curr[1];
      l1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);
      l2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
      d = Math.min(cornerR || 0, l1 * 0.40, l2 * 0.40);
      entries.push([curr[0] + (dx1 / l1) * d, curr[1] + (dy1 / l1) * d]);
      exits.push([curr[0] + (dx2 / l2) * d, curr[1] + (dy2 / l2) * d]);
    }

    var shape = new THREE.Shape();
    shape.moveTo(exits[n - 1][0], exits[n - 1][1]);
    for (i = 0; i < n; i++) {
      shape.lineTo(entries[i][0], entries[i][1]);
      if (cornerR > 0) {
        shape.quadraticCurveTo(pts[i][0], pts[i][1], exits[i][0], exits[i][1]);
      }
    }
    shape.closePath();
    return shape;
  }

  // Offset a convex CCW polygon inward (amount > 0) or outward (amount < 0) around a pivot
  function insetPolygon(pts, amount, cx, cy) {
    var out = [];
    for (var i = 0; i < pts.length; i++) {
      var dx = pts[i][0] - cx;
      var dy = pts[i][1] - cy;
      var len = Math.sqrt(dx * dx + dy * dy) || 1;
      var scale = Math.max(0.1, (len - amount) / len);
      out.push([cx + dx * scale, cy + dy * scale]);
    }
    return out;
  }

  // Extrude an XY Shape to span exact world Z in [zBack, zBack + thickness]
  function createExtrudedXY(shape, thickness, zBack, opts) {
    opts = opts || {};
    var bevelSize = opts.bevelSize || 0;
    var bevelThickness = opts.bevelThickness || 0;
    var bevelEnabled = bevelSize > 0 && bevelThickness > 0 && thickness > bevelThickness * 2.2;
    var depth = bevelEnabled ? thickness - bevelThickness * 2 : thickness;

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: bevelEnabled,
      bevelThickness: bevelEnabled ? bevelThickness : 0,
      bevelSize: bevelEnabled ? bevelSize : 0,
      bevelSegments: bevelEnabled ? (opts.bevelSegments || 2) : 0,
      curveSegments: opts.curveSegments || 6
    });
    geo.translate(0, 0, zBack + (bevelEnabled ? bevelThickness : 0));
    return geo;
  }

  // Precision external spur gear centered at origin, axis along Y
  function createSpurGearGeo(pitchR, toothH, numTeeth, height, boreR) {
    var rRoot = pitchR - toothH * 0.55;
    var rTip = pitchR + toothH * 0.45;
    var step = (Math.PI * 2) / numTeeth;
    var shape = new THREE.Shape();

    for (var i = 0; i < numTeeth; i++) {
      var a = i * step;
      var a0 = a - step * 0.34;
      var a1 = a - step * 0.16;
      var a2 = a + step * 0.16;
      var a3 = a + step * 0.34;
      var x0 = Math.cos(a0) * rRoot, y0 = Math.sin(a0) * rRoot;
      var x1 = Math.cos(a1) * rTip,  y1 = Math.sin(a1) * rTip;
      var x2 = Math.cos(a2) * rTip,  y2 = Math.sin(a2) * rTip;
      var x3 = Math.cos(a3) * rRoot, y3 = Math.sin(a3) * rRoot;
      if (i === 0) shape.moveTo(x0, y0);
      else shape.lineTo(x0, y0);
      shape.lineTo(x1, y1);
      shape.lineTo(x2, y2);
      shape.lineTo(x3, y3);
    }
    shape.closePath();

    if (boreR > 0.005) {
      var hole = new THREE.Path();
      hole.absarc(0, 0, boreR, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }

    var bt = Math.min(0.004, height * 0.12);
    var depth = Math.max(0.01, height - bt * 2);
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: true,
      bevelThickness: bt,
      bevelSize: 0.0018,
      bevelSegments: 1,
      curveSegments: 8
    });
    geo.translate(0, 0, -depth * 0.5);
    geo.rotateX(-Math.PI * 0.5);
    return geo;
  }

  // Precision internal-tooth planetary ring gear housing centered at origin, axis along Y
  function createRingGearGeo(outerR, pitchR, toothH, numTeeth, height) {
    var shape = new THREE.Shape();
    shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);

    // CW inner contour with valley at angle 0 (meshes with planet peaks at 0, 120, 240 deg)
    var rRoot = pitchR + toothH * 0.55;
    var rTip = pitchR - toothH * 0.45;
    var step = (Math.PI * 2) / numTeeth;
    var hole = new THREE.Path();

    for (var k = 0; k < numTeeth; k++) {
      var a = -(k + 0.5) * step;
      var a0 = a + step * 0.34;
      var a1 = a + step * 0.16;
      var a2 = a - step * 0.16;
      var a3 = a - step * 0.34;
      var x0 = Math.cos(a0) * rRoot, y0 = Math.sin(a0) * rRoot;
      var x1 = Math.cos(a1) * rTip,  y1 = Math.sin(a1) * rTip;
      var x2 = Math.cos(a2) * rTip,  y2 = Math.sin(a2) * rTip;
      var x3 = Math.cos(a3) * rRoot, y3 = Math.sin(a3) * rRoot;
      if (k === 0) hole.moveTo(x0, y0);
      else hole.lineTo(x0, y0);
      hole.lineTo(x1, y1);
      hole.lineTo(x2, y2);
      hole.lineTo(x3, y3);
    }
    hole.closePath();
    shape.holes.push(hole);

    var bt = 0.005;
    var depth = Math.max(0.02, height - bt * 2);
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: true,
      bevelThickness: bt,
      bevelSize: 0.003,
      bevelSegments: 1,
      curveSegments: 24
    });
    geo.translate(0, 0, -depth * 0.5);
    geo.rotateX(-Math.PI * 0.5);
    return geo;
  }

  // Hollow flanged collar / tube along Y centered at y = 0
  function createHollowTubeY(outerR, innerR, height, segs) {
    var shape = new THREE.Shape();
    shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);
    var hole = new THREE.Path();
    hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: height,
      bevelEnabled: false,
      curveSegments: segs || 20
    });
    geo.translate(0, 0, -height * 0.5);
    geo.rotateX(-Math.PI * 0.5);
    return geo;
  }

  // ---------------------------------------------------------------------------
  // Master Parametric Architecture (Height ≈ 9.8 units, centered near origin)
  // Coordinate System: +Y up (fingertips), +Z forward (open palm), +X radial (thumb)
  // ---------------------------------------------------------------------------
  var PALM_OUTER_PTS = [
    [-1.58, -3.08],
    [ 1.58, -3.08],
    [ 1.70, -2.86],
    [ 1.70,  0.04],
    [ 1.26,  1.00],
    [ 0.90,  1.12],
    [ 0.18,  1.22],
    [-0.54,  1.12],
    [-1.26,  0.92],
    [-1.66,  0.74],
    [-1.70, -2.86]
  ];

  // 6 Coaxial Linear Actuator Channels inside Palm Bay (z = +0.04)
  // Ch 0: Pinky, Ch 1: Ring, Ch 2: Middle, Ch 3: Index, Ch 4: Thumb Distal, Ch 5: Thumb Basal
  var ACT_Z = 0.04;
  var ACT_XS = [-1.30, -0.78, -0.26, 0.26, 0.78, 1.30];
  var MOTOR_Y0 = -3.02;
  var MOTOR_Y1 = -1.60; // Length = 1.42, R = 0.172 (L/D = 4.13)
  var GEAR_Y0 = -1.60;
  var GEAR_Y1 = -0.92;  // Length = 0.68, R = 0.192
  var SCREW_Y0 = -0.92;
  var SCREW_TOPS = [0.34, 0.52, 0.60, 0.52, 0.20, -0.08];
  var NUT_BASE_YS = [-0.24, -0.14, -0.08, -0.14, -0.34, -0.52];

  // Planetary Gear Shared Kinematics: Z_sun=12, Z_planet=9, Z_ring=30, module=0.0094
  var GEAR_R_SUN = 0.0564;
  var GEAR_R_PLANET = 0.0423;
  var GEAR_R_ORBIT = GEAR_R_SUN + GEAR_R_PLANET; // 0.0987
  var GEAR_R_RING_PITCH = GEAR_R_SUN + 2 * GEAR_R_PLANET; // 0.1410
  var GEAR_TOOTH_H = 0.017;

  // Five Fingers Kinematic Specification (Right Hand, Open Palm Facing +Z)
  // Index 0 = Thumb, 1 = Index, 2 = Middle, 3 = Ring, 4 = Pinky
  function makePlanarBasis(rotZ) {
    var c = Math.cos(rotZ);
    var s = Math.sin(rotZ);
    var bx = new THREE.Vector3(c, s, 0);
    var by = new THREE.Vector3(-s, c, 0);
    var bz = new THREE.Vector3(0, 0, 1);
    var m = new THREE.Matrix4().makeBasis(bx, by, bz);
    var q = new THREE.Quaternion().setFromRotationMatrix(m);
    return { bx: bx, by: by, bz: bz, quat: q };
  }

  function makeThumbBasis() {
    // Open thumb abducted 48 deg toward +X and angled 12 deg palmar (+Z)
    var by = new THREE.Vector3(0.727, 0.654, 0.208).normalize();
    var zApprox = new THREE.Vector3(-0.26, -0.04, 0.965).normalize();
    var bx = new THREE.Vector3().crossVectors(by, zApprox).normalize();
    var bz = new THREE.Vector3().crossVectors(bx, by).normalize();
    var m = new THREE.Matrix4().makeBasis(bx, by, bz);
    var q = new THREE.Quaternion().setFromRotationMatrix(m);
    return { bx: bx, by: by, bz: bz, quat: q };
  }

  var FINGERS = [
    {
      name: 'Thumb',
      base: new THREE.Vector3(1.56, -0.88, 0.14),
      basis: makeThumbBasis(),
      lengths: [0.96, 0.88, 0.78],
      widths: [0.49, 0.44, 0.39],
      depths: [0.41, 0.35, 0.29],
      encSide: 1,   // Radial-dorsal outer side
      splayFan: 0.0,
      radSteps: [0.95, 1.95, 2.95],
      encSteps: [0.45, 1.44, 2.44]
    },
    {
      name: 'Index',
      base: new THREE.Vector3(0.90, 1.16, 0.00),
      basis: makePlanarBasis(-0.166),
      lengths: [1.24, 1.06, 0.90],
      widths: [0.48, 0.43, 0.37],
      depths: [0.41, 0.35, 0.29],
      encSide: 1,   // +X outer radial side
      splayFan: 0.18,
      radSteps: [1.05, 2.15, 3.25],
      encSteps: [0.50, 1.58, 2.68]
    },
    {
      name: 'Middle',
      base: new THREE.Vector3(0.18, 1.28, 0.00),
      basis: makePlanarBasis(-0.044),
      lengths: [1.40, 1.18, 0.98],
      widths: [0.50, 0.45, 0.39],
      depths: [0.43, 0.37, 0.31],
      encSide: 1,   // +X side (faces bare -X of Index)
      splayFan: 0.04,
      radSteps: [1.05, 2.15, 3.25],
      encSteps: [0.50, 1.58, 2.68]
    },
    {
      name: 'Ring',
      base: new THREE.Vector3(-0.54, 1.18, 0.00),
      basis: makePlanarBasis(0.061),
      lengths: [1.28, 1.08, 0.90],
      widths: [0.47, 0.42, 0.36],
      depths: [0.40, 0.34, 0.28],
      encSide: -1,  // -X side (faces bare +X of Pinky)
      splayFan: -0.07,
      radSteps: [1.05, 2.15, 3.25],
      encSteps: [0.50, 1.58, 2.68]
    },
    {
      name: 'Pinky',
      base: new THREE.Vector3(-1.26, 0.96, 0.00),
      basis: makePlanarBasis(0.192),
      lengths: [1.02, 0.86, 0.74],
      widths: [0.42, 0.37, 0.32],
      depths: [0.36, 0.31, 0.26],
      encSide: -1,  // -X outer ulnar side
      splayFan: -0.20,
      radSteps: [1.05, 2.15, 3.25],
      encSteps: [0.50, 1.58, 2.68]
    }
  ];

  // Helper: map finger local coordinates (lx, lyTotal, lz) to world Vector3
  function fingerLocalToWorld(fSpec, lx, lyTotal, lz) {
    return new THREE.Vector3()
      .copy(fSpec.base)
      .addScaledVector(fSpec.basis.bx, lx)
      .addScaledVector(fSpec.basis.by, lyTotal)
      .addScaledVector(fSpec.basis.bz, lz);
  }

  function fingerJointOffset(fSpec, jointIdx) {
    var s = 0;
    for (var k = 0; k < jointIdx; k++) s += fSpec.lengths[k];
    return s;
  }

  function fingerExplodeVec(fSpec, segIdx) {
    var rad = fSpec.radSteps[segIdx];
    var fanX = fSpec.splayFan * (segIdx + 1);
    return [
      fSpec.basis.by.x * rad + fanX,
      fSpec.basis.by.y * rad,
      fSpec.basis.by.z * rad
    ];
  }

  // ---------------------------------------------------------------------------
  // Shared Unit & Mechanical Geometries
  // ---------------------------------------------------------------------------
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_UNIT_CYL = new THREE.CylinderGeometry(1, 1, 1, 12);
  var GEO_UNIT_CYL_HEX = new THREE.CylinderGeometry(1, 1, 1, 6);
  var GEO_UNIT_SPH = new THREE.SphereGeometry(1, 10, 7);
  var GEO_TAXEL_DOME = new THREE.SphereGeometry(0.036, 8, 6);

  var GEO_GEAR_SUN = createSpurGearGeo(GEAR_R_SUN, GEAR_TOOTH_H, 12, 0.24, 0.024);
  var GEO_GEAR_PLANET = createSpurGearGeo(GEAR_R_PLANET, GEAR_TOOTH_H, 9, 0.22, 0.018);
  var GEO_GEAR_RING = createRingGearGeo(0.192, GEAR_R_RING_PITCH, GEAR_TOOTH_H, 30, 0.40);

  // ===========================================================================
  // 1. WRIST: ISO Robotic Tool Flange + Locking Collar + 6-Axis F/T Flexure + Yoke
  // Spans y in [-4.85, -3.28], centered at x = 0, z = 0
  // ===========================================================================
  function buildWrist() {
    var group = new THREE.Group();
    group.name = 'Wrist_Interface_Assembly';

    // 1. Bottom ISO-9409 robotic mounting flange: [-4.85, -4.60]
    group.add(enableShadows(new THREE.Mesh(
      createHollowTubeY(1.08, 0.42, 0.20, 32),
      MAT.wristFlange
    )).translateY(-4.75));
    // Upper bevel step of mounting flange
    group.add(enableShadows(new THREE.Mesh(
      createHollowTubeY(1.02, 0.42, 0.06, 32),
      MAT.aluBright
    )).translateY(-4.62));
    // Inner circular recessed multi-pin gold avionics/power bus connector
    group.add(makeCylMesh(0.41, 0.41, 0.16, 24, MAT.motorCap, 0, -4.74, 0));
    var connPins = [];
    for (var pi = 0; pi < 12; pi++) {
      var pa = (pi / 12) * Math.PI * 2;
      var pr = pi < 8 ? 0.27 : 0.13;
      var pa2 = pi < 8 ? (pi / 8) * Math.PI * 2 : ((pi - 8) / 4) * Math.PI * 2 + 0.4;
      connPins.push({
        x: Math.cos(pa2) * pr,
        y: -4.83,
        z: Math.sin(pa2) * pr,
        sx: 0.024,
        sy: 0.10,
        sz: 0.024
      });
    }
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.goldContact, connPins));

    // 8 ISO flange mounting socket-head bolts + 2 alignment dowel pins
    var flangeBolts = [];
    var boltCollars = [];
    for (var bi = 0; bi < 8; bi++) {
      var ba = (bi / 8) * Math.PI * 2 + Math.PI / 8;
      var bx = Math.cos(ba) * 0.84;
      var bz = Math.sin(ba) * 0.84;
      flangeBolts.push({ x: bx, y: -4.60, z: bz, sx: 0.062, sy: 0.09, sz: 0.062 });
      boltCollars.push({ x: bx, y: -4.84, z: bz, sx: 0.078, sy: 0.03, sz: 0.078 });
    }
    group.add(buildInstanced(GEO_UNIT_CYL_HEX, MAT.steelFastener, flangeBolts));
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.steelPolished, boltCollars));

    // 2. Knurled Bayonet Locking Collar + Slip-Ring Contact Band: [-4.60, -4.22]
    group.add(makeCylMesh(0.95, 0.98, 0.30, 32, MAT.wristCollar, 0, -4.44, 0));
    // Copper-bronze rotary power/data slip-ring accent band
    group.add(makeCylMesh(0.985, 0.985, 0.065, 32, MAT.wristSlipRing, 0, -4.34, 0));
    group.add(makeCylMesh(0.92, 0.95, 0.08, 32, MAT.aluBright, 0, -4.25, 0));

    // 18 radial locking grip ribs around the collar
    var ribs = [];
    for (var ri = 0; ri < 18; ri++) {
      var ra = (ri / 18) * Math.PI * 2;
      ribs.push({
        x: Math.cos(ra) * 0.965,
        y: -4.46,
        z: Math.sin(ra) * 0.965,
        sx: 0.042,
        sy: 0.22,
        sz: 0.068,
        ry: -ra
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.titaniumMid, ribs));

    // 3. 6-Axis Force/Torque Sensor Flexure Ring: [-4.22, -3.80]
    group.add(enableShadows(new THREE.Mesh(
      createHollowTubeY(0.88, 0.72, 0.38, 28),
      MAT.wristFlange
    )).translateY(-4.01));
    // Inner sensor hub core
    group.add(makeCylMesh(0.36, 0.38, 0.42, 20, MAT.aluBright, 0, -4.01, 0));
    // 4 radial instrumented strain-gauge flexure spokes connecting hub to outer ring
    var spokes = [];
    var gauges = [];
    for (var si = 0; si < 4; si++) {
      var sa = (si / 4) * Math.PI * 2 + Math.PI / 4;
      var sc = Math.cos(sa);
      var ss = Math.sin(sa);
      spokes.push({
        x: sc * 0.54,
        y: -4.01,
        z: ss * 0.54,
        sx: 0.40,
        sy: 0.16,
        sz: 0.11,
        ry: -sa
      });
      // Miniature gold strain-gauge bridge pad on each flexure spoke
      gauges.push({
        x: sc * 0.54,
        y: -3.925,
        z: ss * 0.54,
        sx: 0.14,
        sy: 0.015,
        sz: 0.065,
        ry: -sa
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.titaniumAccent, spokes));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.goldContact, gauges));
    // Upper sensor bridge ring
    group.add(makeCylMesh(0.84, 0.88, 0.08, 28, MAT.titaniumMid, 0, -3.80, 0));

    // 4. Carpal Transition Yoke & Rectangular Palm Adapter Flange: [-3.76, -3.28]
    // Dual clevis yoke cheeks + central wrist pitch axle
    var yokePts = [
      [-0.82, -3.76],
      [ 0.82, -3.76],
      [ 1.24, -3.38],
      [-1.24, -3.38]
    ];
    var yokeGeo = createExtrudedXY(createSmoothPolygonShape(yokePts, 0.08), 0.54, -0.27, {
      bevelSize: 0.015, bevelThickness: 0.015, curveSegments: 4
    });
    group.add(enableShadows(new THREE.Mesh(yokeGeo, MAT.aluFrame)));

    // Machined lightening pockets on front & back of wrist transition yoke
    var pocketPanels = [
      { x: -0.58, y: -3.57, z:  0.275, sx: 0.42, sy: 0.16, sz: 0.02 },
      { x:  0.58, y: -3.57, z:  0.275, sx: 0.42, sy: 0.16, sz: 0.02 },
      { x: -0.58, y: -3.57, z: -0.275, sx: 0.42, sy: 0.16, sz: 0.02 },
      { x:  0.58, y: -3.57, z: -0.275, sx: 0.42, sy: 0.16, sz: 0.02 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.titaniumMid, pocketPanels));

    // Transverse wrist pitch pivot shaft & end caps
    var pitchPin = makeCylMesh(0.11, 0.11, 1.98, 16, MAT.steelPolished, 0, -3.56, 0);
    pitchPin.rotation.z = Math.PI * 0.5;
    group.add(pitchPin);
    var pitchCaps = [
      { x: -1.01, y: -3.56, z: 0, sx: 0.15, sy: 0.06, sz: 0.15, rz: Math.PI * 0.5 },
      { x:  1.01, y: -3.56, z: 0, sx: 0.15, sy: 0.06, sz: 0.15, rz: Math.PI * 0.5 }
    ];
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.goldContact, pitchCaps));

    // Top rectangular carpal interface flange mating directly to palm bottom at y = -3.28
    var topFlangeShape = createRoundedRectShape(2.74, 0.64, 0.12);
    var topFlangeGeo = new THREE.ExtrudeGeometry(topFlangeShape, {
      depth: 0.10,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
      curveSegments: 6
    });
    topFlangeGeo.rotateX(-Math.PI * 0.5);
    topFlangeGeo.translate(0, -3.395, 0);
    group.add(enableShadows(new THREE.Mesh(topFlangeGeo, MAT.aluBright)));

    // 6 upward-facing carpal mounting bolts + central cable pass-through grommet
    var topBolts = [];
    var boltXs = [-1.18, -0.58, 0.58, 1.18];
    for (var ti = 0; ti < boltXs.length; ti++) {
      topBolts.push({ x: boltXs[ti], y: -3.27, z: -0.20, sx: 0.048, sy: 0.06, sz: 0.048 });
      topBolts.push({ x: boltXs[ti], y: -3.27, z:  0.20, sx: 0.048, sy: 0.06, sz: 0.048 });
    }
    group.add(buildInstanced(GEO_UNIT_CYL_HEX, MAT.steelFastener, topBolts));
    group.add(makeBoxMesh(0.68, 0.06, 0.24, MAT.motorCap, 0, -3.29, 0));

    return group;
  }

  // ===========================================================================
  // 2A. PALM PART 1: Central CNC-Machined Palm Endoskeleton Frame (Anchor at 0,0,0)
  // Real open actuator bays (z in [-0.23, +0.30]) so motors/gears/screws sit cleanly inside
  // ===========================================================================
  function buildPalmEndoskeleton() {
    var group = new THREE.Group();
    group.name = 'Palm_Central_Endoskeleton';

    // 1. Dorsal Bulkhead Wall separating Driver PCB bay (-Z) from Actuator bay (+Z)
    // Spans z in [-0.31, -0.23] with 6 milled weight-reduction vertical slots
    var wallShape = createSmoothPolygonShape(PALM_OUTER_PTS, 0.16);
    for (var wi = 0; wi < 6; wi++) {
      var wx = ACT_XS[wi];
      var slotTop = Math.min(0.18, SCREW_TOPS[wi] - 0.26);
      var slotBot = -2.76;
      var slotH = slotTop - slotBot;
      if (slotH > 0.35) {
        wallShape.holes.push(createRoundedHolePath(wx, (slotTop + slotBot) * 0.5, 0.22, slotH, 0.06));
      }
    }
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedXY(wallShape, 0.08, -0.31, { bevelSize: 0.008, bevelThickness: 0.008, curveSegments: 6 }),
      MAT.aluFrame
    )));

    // 2. Perimeter Structural Frame Ring (z in [-0.23, +0.30]) with open interior bay
    var frameShape = createSmoothPolygonShape(PALM_OUTER_PTS, 0.16);
    var innerBayPts = [
      [-1.53, -3.02],
      [ 1.53, -3.02],
      [ 1.54, -0.04],
      [ 1.12,  0.64],
      [ 0.18,  0.74],
      [-1.38,  0.54],
      [-1.53,  0.38]
    ];
    // CW hole path for open central actuator cavity
    var bayHole = new THREE.Path();
    bayHole.moveTo(innerBayPts[0][0], innerBayPts[0][1]);
    for (var hi = innerBayPts.length - 1; hi >= 0; hi--) {
      bayHole.lineTo(innerBayPts[hi][0], innerBayPts[hi][1]);
    }
    bayHole.closePath();
    frameShape.holes.push(bayHole);

    group.add(enableShadows(new THREE.Mesh(
      createExtrudedXY(frameShape, 0.53, -0.23, { bevelSize: 0.010, bevelThickness: 0.010, curveSegments: 6 }),
      MAT.aluFrame
    )));

    // 3. Bottom Carpal Mounting Plate bridging down to wrist at y = -3.28..-3.06
    var carpalGeo = createExtrudedXY(createRoundedRectShape(2.96, 0.22, 0.06, 0, -3.17), 0.62, -0.31, {
      bevelSize: 0.012, bevelThickness: 0.012
    });
    group.add(enableShadows(new THREE.Mesh(carpalGeo, MAT.aluBright)));

    // 4. Five Thin Inter-Channel Actuator Dividing Ribs (x = -1.04, -0.52, 0, +0.52, +1.04)
    var ribs = [];
    for (var ri = 0; ri < 5; ri++) {
      var rx = (ACT_XS[ri] + ACT_XS[ri + 1]) * 0.5;
      var ribTop = Math.min(SCREW_TOPS[ri], SCREW_TOPS[ri + 1]) - 0.06;
      var ribH = ribTop - (-3.02);
      ribs.push({
        x: rx,
        y: -3.02 + ribH * 0.5,
        z: -0.04,
        sx: 0.044,
        sy: ribH,
        sz: 0.36
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.titaniumAccent, ribs));

    // 5. Dorsal Cross-Bulkhead Saddles at Motor/Gear (-1.60) and Gear/Screw (-0.92) datums
    // Kept strictly behind actuator radius (z in [-0.23, -0.155]) so zero cylinder clipping!
    var bulkheads = [
      { x: 0, y: -1.60, z: -0.195, sx: 3.06, sy: 0.09, sz: 0.07 },
      { x: 0, y: -0.92, z: -0.195, sx: 3.06, sy: 0.09, sz: 0.07 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.aluBright, bulkheads));

    // 4 Rear Brass PCB Mounting Standoffs protruding toward -Z (z in [-0.40, -0.31])
    var standoffs = [
      { x: -1.32, y: -2.68, z: -0.355, sx: 0.068, sy: 0.09, sz: 0.068, rx: Math.PI * 0.5 },
      { x:  1.32, y: -2.68, z: -0.355, sx: 0.068, sy: 0.09, sz: 0.068, rx: Math.PI * 0.5 },
      { x: -1.24, y:  0.54, z: -0.355, sx: 0.068, sy: 0.09, sz: 0.068, rx: Math.PI * 0.5 },
      { x:  1.06, y:  0.64, z: -0.355, sx: 0.068, sy: 0.09, sz: 0.068, rx: Math.PI * 0.5 }
    ];
    group.add(buildInstanced(GEO_UNIT_CYL_HEX, MAT.gearBrass, standoffs));

    // 6. Metacarpal Knuckle Clevis Forks for Fingers 1..4 + Thumb CMC Saddle Yoke (Finger 0)
    // Outer forks sit at x_local in [±0.265*W0, ±0.49*W0] so each proximal phalanx inner tang nests cleanly!
    var clevisEars = [];
    var bushings = [];
    var hingePins = [];
    var guidePulleyBodies = [];
    var guidePulleyAxles = [];

    for (var fi = 0; fi < FINGERS.length; fi++) {
      var fSpec = FINGERS[fi];
      var w0 = fSpec.widths[0];
      var d0 = fSpec.depths[0];
      var earThick = w0 * 0.22;
      var earOffX = w0 * 0.38;
      var knR = d0 * 0.32;

      for (var side = -1; side <= 1; side += 2) {
        // Clevis ear lug anchored into palm knuckle arch
        var earPos = fingerLocalToWorld(fSpec, side * earOffX, -0.10, 0);
        clevisEars.push({
          x: earPos.x,
          y: earPos.y,
          z: earPos.z,
          sx: earThick,
          sy: 0.34,
          sz: knR * 2.0,
          quat: fSpec.basis.quat
        });

        // Bronze bearing bushing collar at the knuckle pivot bore
        var bushPos = fingerLocalToWorld(fSpec, side * (earOffX + earThick * 0.45), 0, 0);
        var bq = fSpec.basis.quat.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI * 0.5)));
        bushings.push({
          x: bushPos.x,
          y: bushPos.y,
          z: bushPos.z,
          sx: knR * 0.65,
          sy: 0.03,
          sz: knR * 0.65,
          quat: bq
        });
      }

      // Steel MCP/CMC hinge cross-pin
      var pinPos = fingerLocalToWorld(fSpec, 0, 0, 0);
      var pq = fSpec.basis.quat.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI * 0.5)));
      hingePins.push({
        x: pinPos.x,
        y: pinPos.y,
        z: pinPos.z,
        sx: knR * 0.40,
        sy: w0 * 1.04,
        sz: knR * 0.40,
        quat: pq
      });

      // Miniature palmar tendon guide sheave right below each finger MCP
      if (fi >= 1) {
        var sheavePos = fingerLocalToWorld(fSpec, 0, -0.24, 0.13);
        guidePulleyBodies.push({
          x: sheavePos.x,
          y: sheavePos.y,
          z: sheavePos.z,
          sx: 0.072,
          sy: 0.068,
          sz: 0.072,
          quat: pq
        });
        guidePulleyAxles.push({
          x: sheavePos.x,
          y: sheavePos.y,
          z: sheavePos.z,
          sx: 0.025,
          sy: 0.13,
          sz: 0.025,
          quat: pq
        });
      }
    }

    // Extra structural boss block reinforcing the radial Thumb CMC mount
    var thumbBossPos = fingerLocalToWorld(FINGERS[0], 0, -0.24, -0.02);
    var thumbBoss = makeBoxMesh(0.56, 0.34, 0.40, MAT.aluBright, thumbBossPos.x, thumbBossPos.y, thumbBossPos.z);
    thumbBoss.quaternion.copy(FINGERS[0].basis.quat);
    group.add(thumbBoss);

    // 2 Radial Guide Sheaves routing Ch 4 & Ch 5 tendons toward the Thumb
    var radialSheaves = [
      [1.42, -0.42, 0.16],
      [1.48, -0.82, 0.16]
    ];
    var qZ = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI * 0.5, 0, 0));
    for (var rsi = 0; rsi < radialSheaves.length; rsi++) {
      var rp = radialSheaves[rsi];
      guidePulleyBodies.push({ x: rp[0], y: rp[1], z: rp[2], sx: 0.078, sy: 0.055, sz: 0.078, quat: qZ });
      guidePulleyAxles.push({ x: rp[0], y: rp[1], z: rp[2], sx: 0.028, sy: 0.11, sz: 0.028, quat: qZ });
    }

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.aluBright, clevisEars));
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.gearBrass, bushings));
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.steelPolished, hingePins));
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.gearBrass, guidePulleyBodies));
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.steelFastener, guidePulleyAxles));

    // Perimeter machined side rail indexing bolts
    var sideBolts = [];
    var boltYs = [-2.55, -1.60, -0.92, -0.10, 0.45];
    for (var sbi = 0; sbi < boltYs.length; sbi++) {
      sideBolts.push({ x: -1.70, y: boltYs[sbi], z: 0.02, sx: 0.036, sy: 0.05, sz: 0.036, rz: Math.PI * 0.5 });
      if (boltYs[sbi] < 0.0) {
        sideBolts.push({ x: 1.70, y: boltYs[sbi], z: 0.02, sx: 0.036, sy: 0.05, sz: 0.036, rz: Math.PI * 0.5 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_CYL_HEX, MAT.steelFastener, sideBolts));

    return group;
  }

  // ===========================================================================
  // 2B. PALM PART 2: Dorsal Protective Structural Shell (z in [-0.80, -0.60])
  // ===========================================================================
  function buildPalmDorsalShell() {
    var group = new THREE.Group();
    group.name = 'Palm_Dorsal_Shell';

    // Main outer contoured shell plate: [-0.72, -0.60]
    var basePts = insetPolygon(PALM_OUTER_PTS, 0.04, 0, -0.95);
    var baseShape = createSmoothPolygonShape(basePts, 0.15);
    // 4 slanted louver heat-dissipation slots over the Driver PCB bay
    for (var vi = 0; vi < 4; vi++) {
      baseShape.holes.push(createRoundedHolePath(0, -1.95 + vi * 0.42, 1.48, 0.14, 0.05));
    }
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedXY(baseShape, 0.12, -0.72, { bevelSize: 0.018, bevelThickness: 0.018, curveSegments: 6 }),
      MAT.aluShell
    )));

    // Sculpted raised dorsal crown armor tier: [-0.80, -0.71]
    var crownPts = insetPolygon(PALM_OUTER_PTS, 0.24, 0, -0.95);
    var crownShape = createSmoothPolygonShape(crownPts, 0.14);
    // Central window framing the cooling louvers
    crownShape.holes.push(createRoundedHolePath(0, -1.32, 1.72, 1.66, 0.14));
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedXY(crownShape, 0.09, -0.80, { bevelSize: 0.020, bevelThickness: 0.018, curveSegments: 6 }),
      MAT.aluBright
    )));

    // Knuckle-guard brow trim bar & longitudinal structural accent ribs
    var accents = [
      { x: -0.08, y: 0.78, z: -0.78, sx: 2.30, sy: 0.12, sz: 0.06 },
      { x: -1.16, y: -1.15, z: -0.78, sx: 0.10, sy: 2.65, sz: 0.04 },
      { x:  1.16, y: -1.25, z: -0.78, sx: 0.10, sy: 2.40, sz: 0.04 },
      { x:  0.00, y: -2.64, z: -0.78, sx: 1.90, sy: 0.14, sz: 0.05 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.titaniumAccent, accents));

    // Louver baffle slats inside the 4 dorsal ventilation cutouts
    var louvers = [];
    for (var li = 0; li < 4; li++) {
      louvers.push({
        x: 0,
        y: -1.95 + li * 0.42,
        z: -0.68,
        sx: 1.44,
        sy: 0.055,
        sz: 0.10,
        rx: 0.42
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.titaniumMid, louvers));

    // 4 Corner countersunk hex mounting bolts matching the central endoskeleton standoffs
    var bolts = [
      { x: -1.32, y: -2.68, z: -0.78, sx: 0.068, sy: 0.06, sz: 0.068, rx: Math.PI * 0.5 },
      { x:  1.32, y: -2.68, z: -0.78, sx: 0.068, sy: 0.06, sz: 0.068, rx: Math.PI * 0.5 },
      { x: -1.24, y:  0.54, z: -0.78, sx: 0.068, sy: 0.06, sz: 0.068, rx: Math.PI * 0.5 },
      { x:  1.06, y:  0.64, z: -0.78, sx: 0.068, sy: 0.06, sz: 0.068, rx: Math.PI * 0.5 }
    ];
    group.add(buildInstanced(GEO_UNIT_CYL_HEX, MAT.steelFastener, bolts));

    return group;
  }

  // ===========================================================================
  // 2C. PALM PART 3: Palmar Front Retaining Cover (z in [+0.32, +0.48])
  // ===========================================================================
  function buildPalmFrontCover() {
    var group = new THREE.Group();
    group.name = 'Palm_Palmar_Front_Cover';

    // Main front structural bridge plate: [+0.32, +0.44]
    var frontPts = insetPolygon(PALM_OUTER_PTS, 0.05, 0, -0.95);
    var frontShape = createSmoothPolygonShape(frontPts, 0.15);
    // 2 sculpted inspection / weight-saving channels revealing tendon alignment
    frontShape.holes.push(createRoundedHolePath(-0.76, -1.35, 0.42, 1.50, 0.10));
    frontShape.holes.push(createRoundedHolePath( 0.76, -1.35, 0.42, 1.50, 0.10));
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedXY(frontShape, 0.12, 0.32, { bevelSize: 0.016, bevelThickness: 0.016, curveSegments: 6 }),
      MAT.aluShell
    )));

    // Stepped palmar bezel ridge framing the 3-zone tactile sensor array: [+0.44, +0.48]
    var rimPts = insetPolygon(PALM_OUTER_PTS, 0.14, 0, -0.95);
    var rimShape = createSmoothPolygonShape(rimPts, 0.14);
    var innerRimPts = insetPolygon(PALM_OUTER_PTS, 0.32, 0, -0.95);
    var innerHole = new THREE.Path();
    innerHole.moveTo(innerRimPts[0][0], innerRimPts[0][1]);
    for (var i = innerRimPts.length - 1; i >= 0; i--) {
      innerHole.lineTo(innerRimPts[i][0], innerRimPts[i][1]);
    }
    innerHole.closePath();
    rimShape.holes.push(innerHole);

    group.add(enableShadows(new THREE.Mesh(
      createExtrudedXY(rimShape, 0.04, 0.44, { bevelSize: 0.008, bevelThickness: 0.008, curveSegments: 6 }),
      MAT.aluBright
    )));

    // Central spine & upper metacarpal stiffener ribs + corner fasteners
    var ribs = [
      { x:  0.00, y: -1.32, z: 0.455, sx: 0.14, sy: 2.30, sz: 0.03 },
      { x: -0.05, y:  0.02, z: 0.455, sx: 2.48, sy: 0.11, sz: 0.03 },
      { x:  0.00, y: -2.72, z: 0.455, sx: 2.38, sy: 0.10, sz: 0.03 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.titaniumAccent, ribs));

    var frontBolts = [
      { x: -1.38, y: -2.78, z: 0.47, sx: 0.055, sy: 0.05, sz: 0.055, rx: Math.PI * 0.5 },
      { x:  1.38, y: -2.78, z: 0.47, sx: 0.055, sy: 0.05, sz: 0.055, rx: Math.PI * 0.5 },
      { x: -1.36, y:  0.62, z: 0.47, sx: 0.055, sy: 0.05, sz: 0.055, rx: Math.PI * 0.5 },
      { x:  1.10, y:  0.76, z: 0.47, sx: 0.055, sy: 0.05, sz: 0.055, rx: Math.PI * 0.5 },
      { x:  1.44, y: -0.58, z: 0.47, sx: 0.055, sy: 0.05, sz: 0.055, rx: Math.PI * 0.5 },
      { x: -1.44, y: -0.95, z: 0.47, sx: 0.055, sy: 0.05, sz: 0.055, rx: Math.PI * 0.5 }
    ];
    group.add(buildInstanced(GEO_UNIT_CYL_HEX, MAT.steelFastener, frontBolts));

    return group;
  }

  // ===========================================================================
  // 3. DRV: Multi-Layer Palm Motor-Driver & Sensor-Hub PCB (z in [-0.56, -0.34])
  // ===========================================================================
  function buildDriverPCB() {
    var group = new THREE.Group();
    group.name = 'Palm_Driver_PCB';

    // Contoured multi-layer FR-4 substrate board: z in [-0.48, -0.40]
    var pcbPts = insetPolygon(PALM_OUTER_PTS, 0.20, 0, -0.95);
    var pcbShape = createSmoothPolygonShape(pcbPts, 0.12);
    // 4 mounting holes matching palm standoffs
    var holesXY = [[-1.32, -2.68], [1.32, -2.68], [-1.24, 0.54], [1.06, 0.64]];
    for (var hi = 0; hi < holesXY.length; hi++) {
      var hPath = new THREE.Path();
      hPath.absarc(holesXY[hi][0], holesXY[hi][1], 0.052, 0, Math.PI * 2, true);
      pcbShape.holes.push(hPath);
    }
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedXY(pcbShape, 0.072, -0.476, { bevelSize: 0.005, bevelThickness: 0.005, curveSegments: 5 }),
      MAT.pcbBoard
    )));

    // Exposed copper power-plane lamination band around PCB edge
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedXY(createSmoothPolygonShape(insetPolygon(PALM_OUTER_PTS, 0.195, 0, -0.95), 0.12), 0.012, -0.446, { curveSegments: 5 }),
      MAT.copperCoil
    )));

    // Gold mounting rings around the 4 corner screw holes (both dorsal & palmar faces)
    var mountRings = [];
    for (var mri = 0; mri < holesXY.length; mri++) {
      mountRings.push({ x: holesXY[mri][0], y: holesXY[mri][1], z: -0.480, sx: 0.095, sy: 0.008, sz: 0.095, rx: Math.PI * 0.5 });
      mountRings.push({ x: holesXY[mri][0], y: holesXY[mri][1], z: -0.398, sx: 0.095, sy: 0.008, sz: 0.095, rx: Math.PI * 0.5 });
    }
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.goldContact, mountRings));

    // --- Dorsal Face High-Density IC & Power Stage (z in [-0.56, -0.48]) ---
    var icBodies = [];
    var icLeads = [];
    var icMarks = [];

    // Helper: add a QFN/QFP IC with perimeter solder pins
    function addIC(cx, cy, w, h, thick, pinsPerSide) {
      var zMid = -0.48 - thick * 0.5;
      icBodies.push({ x: cx, y: cy, z: zMid, sx: w, sy: h, sz: thick });
      icMarks.push({ x: cx - w * 0.30, y: cy + h * 0.30, z: -0.48 - thick - 0.003, sx: 0.036, sy: 0.036, sz: 0.005 });
      for (var p = 0; p < pinsPerSide; p++) {
        var frac = pinsPerSide > 1 ? (p / (pinsPerSide - 1) - 0.5) : 0;
        var spanW = w * 0.78;
        var spanH = h * 0.78;
        icLeads.push({ x: cx + frac * spanW, y: cy + h * 0.51, z: -0.488, sx: 0.022, sy: 0.035, sz: 0.016 });
        icLeads.push({ x: cx + frac * spanW, y: cy - h * 0.51, z: -0.488, sx: 0.022, sy: 0.035, sz: 0.016 });
        icLeads.push({ x: cx + w * 0.51, y: cy + frac * spanH, z: -0.488, sx: 0.035, sy: 0.022, sz: 0.016 });
        icLeads.push({ x: cx - w * 0.51, y: cy + frac * spanH, z: -0.488, sx: 0.035, sy: 0.022, sz: 0.016 });
      }
    }

    // 1. Main Real-Time Control MCU (QFN-64) at upper center
    addIC(0.0, -0.18, 0.56, 0.56, 0.055, 8);
    // 2. Sensor Fusion / Tactile ADC Multiplexer IC (upper-left) & High-Speed Bus Transceiver (upper-right)
    addIC(-0.82, -0.16, 0.34, 0.34, 0.048, 5);
    addIC( 0.78, -0.16, 0.34, 0.34, 0.048, 5);

    // 3. Six Dedicated FOC / H-Bridge Motor Driver ICs aligned across the 6 channels!
    var drvXs = [-1.15, -0.69, -0.23, 0.23, 0.69, 1.15];
    for (var di = 0; di < 6; di++) {
      addIC(drvXs[di], -1.24, 0.32, 0.38, 0.052, 5);
    }

    // 4. Power Management Buck Regulator & Protection MOSFETs (lower stage)
    addIC(-0.62, -2.06, 0.30, 0.28, 0.050, 4);
    addIC( 0.62, -2.06, 0.30, 0.28, 0.050, 4);

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.pcbIC, icBodies));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.pcbSolder, icLeads));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.pcbICMark, icMarks));

    // Shielded Power Inductors + Bulk Capacitors
    var inductors = [
      { x: -1.06, y: -2.06, z: -0.525, sx: 0.26, sy: 0.26, sz: 0.085 },
      { x:  1.06, y: -2.06, z: -0.525, sx: 0.26, sy: 0.26, sz: 0.085 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.titaniumMid, inductors));

    // Connectors: 6 Motor Wire-to-Board Headers (bottom) + Main Wrist Bus FFC + 5 Finger Sensor FFC Headers (top)
    var connHousings = [];
    var connGoldPins = [];
    // Bottom 6 micro motor power/encoder headers
    for (var mhi = 0; mhi < 6; mhi++) {
      var mx = drvXs[mhi];
      connHousings.push({ x: mx, y: -2.48, z: -0.515, sx: 0.26, sy: 0.14, sz: 0.070 });
      for (var mp = -1; mp <= 1; mp++) {
        connGoldPins.push({ x: mx + mp * 0.065, y: -2.48, z: -0.552, sx: 0.022, sy: 0.045, sz: 0.015 });
      }
    }
    // Central Wrist Umbilical FFC Connector at very bottom
    connHousings.push({ x: 0.0, y: -2.74, z: -0.512, sx: 0.86, sy: 0.16, sz: 0.064 });
    for (var wp = -5; wp <= 5; wp++) {
      connGoldPins.push({ x: wp * 0.068, y: -2.74, z: -0.546, sx: 0.024, sy: 0.06, sz: 0.014 });
    }
    // Top 5 Finger Sensor & Tactile FFC Ribbon Headers
    var topHdrXs = [-1.02, -0.52, -0.02, 0.48, 0.92];
    var topHdrYs = [0.46, 0.62, 0.68, 0.62, 0.34];
    for (var thi = 0; thi < 5; thi++) {
      connHousings.push({ x: topHdrXs[thi], y: topHdrYs[thi], z: -0.508, sx: 0.30, sy: 0.12, sz: 0.056 });
      for (var tp = -2; tp <= 2; tp++) {
        connGoldPins.push({ x: topHdrXs[thi] + tp * 0.050, y: topHdrYs[thi], z: -0.538, sx: 0.018, sy: 0.04, sz: 0.014 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.pcbConnector, connHousings));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.goldContact, connGoldPins));

    // Exposed Copper/Gold PCB Bus Routing Traces on Dorsal Face
    var traces = [];
    // Vertical channels from 6 driver ICs down to 6 motor headers and up to MCU
    for (var ti = 0; ti < 6; ti++) {
      traces.push({ x: drvXs[ti] - 0.05, y: -1.86, z: -0.481, sx: 0.024, sy: 0.86, sz: 0.005 });
      traces.push({ x: drvXs[ti] + 0.05, y: -1.86, z: -0.481, sx: 0.024, sy: 0.86, sz: 0.005 });
      traces.push({ x: drvXs[ti], y: -0.74, z: -0.481, sx: 0.022, sy: 0.60, sz: 0.005 });
    }
    // Horizontal power distribution rails
    traces.push({ x: 0.0, y: -0.82, z: -0.481, sx: 2.38, sy: 0.040, sz: 0.005 });
    traces.push({ x: 0.0, y: -1.68, z: -0.481, sx: 2.44, sy: 0.044, sz: 0.005 });
    traces.push({ x: 0.0, y:  0.22, z: -0.481, sx: 2.10, sy: 0.032, sz: 0.005 });
    // Palmar-side thermal copper ground plane (visible from front when exploded!)
    traces.push({ x: 0.0, y: -1.18, z: -0.398, sx: 2.15, sy: 2.05, sz: 0.006 });
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperCoil, traces));

    // High-Density SMD Decoupling Capacitors & Current-Sense Resistors (Instanced)
    var smdBodies = [];
    var smdCaps = [];
    function pushSMD(x, y, zFace, dir, w, h, d, horizontal) {
      var zm = zFace + dir * d * 0.5;
      if (horizontal) {
        smdBodies.push({ x: x, y: y, z: zm, sx: w * 0.58, sy: h, sz: d });
        smdCaps.push({ x: x - w * 0.39, y: y, z: zm, sx: w * 0.22, sy: h * 1.04, sz: d * 1.04 });
        smdCaps.push({ x: x + w * 0.39, y: y, z: zm, sx: w * 0.22, sy: h * 1.04, sz: d * 1.04 });
      } else {
        smdBodies.push({ x: x, y: y, z: zm, sx: w, sy: h * 0.58, sz: d });
        smdCaps.push({ x: x, y: y - h * 0.39, z: zm, sx: w * 1.04, sy: h * 0.22, sz: d * 1.04 });
        smdCaps.push({ x: x, y: y + h * 0.39, z: zm, sx: w * 1.04, sy: h * 0.22, sz: d * 1.04 });
      }
    }
    // Row of bulk decoupling caps above and below the 6 motor driver ICs
    for (var si = 0; si < 6; si++) {
      var sx = drvXs[si];
      pushSMD(sx - 0.09, -0.96, -0.48, -1, 0.055, 0.105, 0.036, false);
      pushSMD(sx + 0.09, -0.96, -0.48, -1, 0.055, 0.105, 0.036, false);
      pushSMD(sx - 0.10, -1.56, -0.48, -1, 0.068, 0.125, 0.042, false);
      pushSMD(sx + 0.10, -1.56, -0.48, -1, 0.068, 0.125, 0.042, false);
      // Palmar-side ceramic decoupling caps facing +Z (z in [-0.40, -0.36])
      pushSMD(sx, -1.24, -0.40, 1, 0.13, 0.07, 0.038, true);
    }
    // Fine SMD passives flanking the main MCU and sensor headers
    for (var mi = -5; mi <= 5; mi++) {
      if (mi === 0) continue;
      pushSMD(mi * 0.19, 0.32, -0.48, -1, 0.095, 0.052, 0.030, true);
      pushSMD(mi * 0.16, -2.26, -0.48, -1, 0.095, 0.052, 0.032, true);
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.pcbCap, smdBodies));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.pcbSolder, smdCaps));

    return group;
  }

  // ===========================================================================
  // 4. MOTOR: 6x Slender Coreless Micro-Motors (y in [-3.02, -1.60], R = 0.172)
  // ===========================================================================
  function buildCorelessMotor(chIdx) {
    var group = new THREE.Group();
    group.name = 'Coreless_Motor_' + chIdx;
    var cx = ACT_XS[chIdx];
    group.position.set(cx, 0, ACT_Z);

    var rCan = 0.172;
    var yMid = (MOTOR_Y0 + MOTOR_Y1) * 0.5; // -2.31

    // 1. Hollow stainless stator sleeve with open inspection cutaway rings exposing copper basket coil!
    // Lower stator sleeve segment: [-2.84, -2.50]
    group.add(makeCylMesh(rCan, rCan, 0.34, 22, MAT.motorCan, 0, -2.67, 0));
    // Upper stator sleeve segment: [-2.06, -1.66]
    group.add(makeCylMesh(rCan, rCan, 0.40, 22, MAT.motorCan, 0, -1.86, 0));
    // Central precision cutaway window ring: exposes gleaming coreless copper winding inside!
    group.add(makeCylMesh(rCan - 0.016, rCan - 0.016, 0.46, 22, MAT.copperCoil, 0, -2.28, 0));
    // 4 slender vertical stainless stator bridge ribs framing the copper winding window
    var bridgeRibs = [];
    for (var bi = 0; bi < 4; bi++) {
      var ba = (bi / 4) * Math.PI * 2 + Math.PI / 4;
      bridgeRibs.push({
        x: Math.cos(ba) * (rCan - 0.008),
        y: -2.28,
        z: Math.sin(ba) * (rCan - 0.008),
        sx: 0.036,
        sy: 0.46,
        sz: 0.026,
        ry: -ba
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.motorCan, bridgeRibs));

    // Fine circumferential copper coil rib rings for rich micro-winding texture
    var coilRings = [];
    for (var ci = 0; ci < 5; ci++) {
      coilRings.push({
        x: 0,
        y: -2.44 + ci * 0.08,
        z: 0,
        sx: rCan - 0.010,
        sy: 0.018,
        sz: rCan - 0.010
      });
    }
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.goldContact, coilRings));

    // Laser-etched machined stator groove bands on upper & lower cans
    group.add(makeCylMesh(rCan + 0.004, rCan + 0.004, 0.022, 22, MAT.titaniumMid, 0, -2.51, 0));
    group.add(makeCylMesh(rCan + 0.004, rCan + 0.004, 0.022, 22, MAT.titaniumMid, 0, -2.05, 0));

    // 2. Front Machined Mounting Flange + Pilot Boss + Hardened Steel Pinion Output Shaft
    group.add(makeCylMesh(rCan + 0.010, rCan + 0.010, 0.055, 22, MAT.aluBright, 0, -1.635, 0));
    group.add(makeCylMesh(0.112, 0.118, 0.045, 18, MAT.titaniumAccent, 0, -1.59, 0));
    group.add(makeCylMesh(0.036, 0.036, 0.12, 12, MAT.steelPolished, 0, -1.54, 0));

    // 3. Rear Anodized Endbell + Rear Magnetic Feedback Encoder Cap + Dual Gold Solder Terminals
    group.add(makeCylMesh(rCan - 0.004, rCan - 0.014, 0.16, 20, MAT.motorCap, 0, -2.92, 0));
    group.add(makeCylMesh(0.125, 0.125, 0.055, 18, MAT.titaniumMid, 0, -3.025, 0));
    // Rear gold power lugs & encoder signal pins
    var lugs = [
      { x: -0.068, y: -3.075, z:  0.03, sx: 0.028, sy: 0.08, sz: 0.014 },
      { x:  0.068, y: -3.075, z:  0.03, sx: 0.028, sy: 0.08, sz: 0.014 },
      { x: -0.036, y: -3.065, z: -0.06, sx: 0.016, sy: 0.06, sz: 0.014 },
      { x:  0.000, y: -3.065, z: -0.06, sx: 0.016, sy: 0.06, sz: 0.014 },
      { x:  0.036, y: -3.065, z: -0.06, sx: 0.016, sy: 0.06, sz: 0.014 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.goldContact, lugs));

    return group;
  }

  // ===========================================================================
  // 5. GEAR: 6x Micro Planetary Gearboxes (y in [-1.60, -0.92], R = 0.192)
  // Real meshing Sun (12T) + 3x Brass Planets (9T) + Internal-Tooth Ring (30T)
  // Supports coaxial internal separation & synchronized gear meshing via onExplode(t)
  // ===========================================================================
  function buildPlanetaryGearbox(chIdx) {
    var group = new THREE.Group();
    group.name = 'Planetary_Gearbox_' + chIdx;
    var cx = ACT_XS[chIdx];
    group.position.set(cx, 0, ACT_Z);

    var yCenter = (GEAR_Y0 + GEAR_Y1) * 0.5; // -1.26

    // 1. Lower Input Mounting Flange Ring (bolts onto coreless motor face)
    var inputFlange = new THREE.Group();
    inputFlange.position.set(0, GEAR_Y0 + 0.04, 0);
    inputFlange.add(enableShadows(new THREE.Mesh(createHollowTubeY(0.192, 0.115, 0.075, 22), MAT.aluBright)));
    group.add(inputFlange);

    // 2. Central Hardened Steel Sun Gear (12 teeth)
    var sunMesh = enableShadows(new THREE.Mesh(GEO_GEAR_SUN, MAT.gearSun));
    sunMesh.position.set(0, yCenter - 0.04, 0);
    group.add(sunMesh);

    // 3. Three Meshing Brass Planet Gears (9 teeth) at 0, 120, 240 degrees
    var planetMeshes = [];
    var planetPins = [];
    var planetBaseAngles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];
    for (var pi = 0; pi < 3; pi++) {
      var pa = planetBaseAngles[pi];
      var px = Math.cos(pa) * GEAR_R_ORBIT;
      var pz = Math.sin(pa) * GEAR_R_ORBIT;

      var pMesh = enableShadows(new THREE.Mesh(GEO_GEAR_PLANET, MAT.gearBrass));
      pMesh.position.set(px, yCenter - 0.04, pz);
      // Orient planet so tooth peak faces outward along pa (meshes with Sun & Ring simultaneously)
      pMesh.rotation.y = -pa;
      group.add(pMesh);
      planetMeshes.push(pMesh);

      // Needle-bearing steel axle pin inside each planet gear
      var pin = makeCylMesh(0.017, 0.017, 0.28, 8, MAT.steelPolished, px, yCenter + 0.01, pz);
      group.add(pin);
      planetPins.push(pin);
    }

    // 4. Outer Machined Internal-Tooth Ring Gear Housing (slides smoothly in onExplode to expose gears!)
    var ringGroup = new THREE.Group();
    var ringBaseY = yCenter - 0.04;
    ringGroup.position.set(0, ringBaseY, 0);
    ringGroup.add(enableShadows(new THREE.Mesh(GEO_GEAR_RING, MAT.gearHousing)));
    // External machined grip ribs & flange lip on ring housing
    var housingLugs = [];
    for (var li = 0; li < 6; li++) {
      var la = (li / 6) * Math.PI * 2;
      housingLugs.push({
        x: Math.cos(la) * 0.190,
        y: 0,
        z: Math.sin(la) * 0.190,
        sx: 0.022,
        sy: 0.34,
        sz: 0.032,
        ry: -la
      });
    }
    ringGroup.add(buildInstanced(GEO_UNIT_BOX, MAT.aluBright, housingLugs));
    group.add(ringGroup);

    // 5. Planet Carrier Disc + Output Bearing Collar + Output Shaft (lifts smoothly in onExplode!)
    var carrierGroup = new THREE.Group();
    var carrierBaseY = GEAR_Y1 - 0.12; // -1.04
    carrierGroup.position.set(0, carrierBaseY, 0);
    carrierGroup.add(makeCylMesh(0.146, 0.146, 0.068, 18, MAT.gearSun, 0, 0, 0));
    carrierGroup.add(makeCylMesh(0.168, 0.180, 0.062, 20, MAT.aluBright, 0, 0.065, 0));
    carrierGroup.add(makeCylMesh(0.105, 0.105, 0.036, 18, MAT.bearingRace, 0, 0.105, 0));
    carrierGroup.add(makeCylMesh(0.048, 0.048, 0.10, 14, MAT.steelPolished, 0, 0.14, 0));
    group.add(carrierGroup);

    // Zero-allocation per-frame explode hook: slides ring sleeve & carrier coaxially and rotates meshed gears
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.2) u = 1.2;

      ringGroup.position.y = ringBaseY - 0.22 * u;
      inputFlange.position.y = GEAR_Y0 + 0.04 - 0.28 * u;
      carrierGroup.position.y = carrierBaseY + 0.20 * u;

      var sunAngle = u * Math.PI * 1.5;
      sunMesh.rotation.y = sunAngle;
      var planetSpin = -sunAngle * (12.0 / 9.0);
      for (var k = 0; k < 3; k++) {
        planetMeshes[k].rotation.y = -planetBaseAngles[k] + planetSpin;
        planetPins[k].position.y = yCenter + 0.01 + 0.08 * u;
      }
    };

    return group;
  }

  // ===========================================================================
  // 6. SCREW: 6x Micro Helical Lead Screws + Flanged Bronze Nuts + Dual Guide Rods
  // ===========================================================================
  function buildLeadScrew(chIdx) {
    var group = new THREE.Group();
    group.name = 'Micro_Lead_Screw_' + chIdx;
    var cx = ACT_XS[chIdx];
    group.position.set(cx, 0, ACT_Z);

    var yTop = SCREW_TOPS[chIdx];
    var yNutBase = NUT_BASE_YS[chIdx];
    var threadY0 = SCREW_Y0 + 0.24; // -0.68
    var threadY1 = yTop - 0.10;
    var threadH = Math.max(0.32, threadY1 - threadY0);
    var turns = Math.max(5, Math.round(threadH / 0.072));

    // 1. Lower Flexible Jaw Coupler (couples to planetary gearbox output shaft)
    group.add(makeCylMesh(0.096, 0.096, 0.058, 16, MAT.aluBright, 0, SCREW_Y0 + 0.032, 0));
    group.add(makeCylMesh(0.092, 0.092, 0.034, 16, MAT.gearBrass, 0, SCREW_Y0 + 0.078, 0));
    group.add(makeCylMesh(0.096, 0.096, 0.056, 16, MAT.aluBright, 0, SCREW_Y0 + 0.123, 0));

    // 2. Lower Thrust Bearing Housing Block (ties dual anti-rotation guide rods)
    group.add(makeBoxMesh(0.34, 0.095, 0.18, MAT.titaniumAccent, 0, SCREW_Y0 + 0.20, -0.01));
    group.add(makeCylMesh(0.082, 0.082, 0.105, 16, MAT.bearingRace, 0, SCREW_Y0 + 0.20, 0));

    // 3. Rotating Helical Threaded Lead Screw Shaft Group
    var shaftGroup = new THREE.Group();
    shaftGroup.add(makeCylMesh(0.043, 0.043, threadH + 0.16, 14, MAT.steelPolished, 0, (threadY0 + threadY1) * 0.5, 0));
    var helixCurve = new HelicalCurve(0.047, threadH, turns, threadY0);
    var helixGeo = new THREE.TubeGeometry(helixCurve, turns * 8, 0.0145, 5, false);
    shaftGroup.add(enableShadows(new THREE.Mesh(helixGeo, MAT.steelPolished)));
    group.add(shaftGroup);

    // 4. Dual Parallel Stainless Anti-Rotation Guide Rods + Upper Bearing Cap Block
    var rodH = yTop - (SCREW_Y0 + 0.20);
    var rodMidY = (SCREW_Y0 + 0.20 + yTop) * 0.5;
    group.add(makeCylMesh(0.022, 0.022, rodH, 10, MAT.steelPolished, -0.132, rodMidY, -0.015));
    group.add(makeCylMesh(0.022, 0.022, rodH, 10, MAT.steelPolished,  0.132, rodMidY, -0.015));
    // Upper radial bearing support pillow block
    group.add(makeBoxMesh(0.34, 0.095, 0.18, MAT.aluBright, 0, yTop - 0.048, -0.01));
    group.add(makeCylMesh(0.072, 0.072, 0.102, 16, MAT.bearingRace, 0, yTop - 0.048, 0));

    // 5. Machined Bronze Flanged Anti-Backlash Lead-Screw Nut & Tendon Anchor Carriage
    var nutGroup = new THREE.Group();
    nutGroup.position.set(0, yNutBase, 0);

    // Flanged cylindrical bronze nut core
    nutGroup.add(makeCylMesh(0.090, 0.090, 0.21, 18, MAT.gearBrass, 0, 0, 0));
    nutGroup.add(makeCylMesh(0.118, 0.118, 0.046, 18, MAT.gearBrass, 0, -0.06, 0));
    // Anti-rotation machined aluminum slider carriage wrapping around both guide rods
    nutGroup.add(makeBoxMesh(0.345, 0.135, 0.16, MAT.aluFrame, 0, 0.01, -0.01));
    // Twin bronze linear bushings around the guide rods
    nutGroup.add(makeCylMesh(0.042, 0.042, 0.165, 12, MAT.gearBrass, -0.132, 0.01, -0.015));
    nutGroup.add(makeCylMesh(0.042, 0.042, 0.165, 12, MAT.gearBrass,  0.132, 0.01, -0.015));
    // Palmar tendon anchor clevis lug & cross-pin (at z_local = +0.12 => world z = +0.16)
    nutGroup.add(makeBoxMesh(0.11, 0.11, 0.10, MAT.titaniumMid, 0, 0.02, 0.095));
    var clevisPin = makeCylMesh(0.022, 0.022, 0.14, 10, MAT.steelPolished, 0, 0.03, 0.12);
    clevisPin.rotation.z = Math.PI * 0.5;
    nutGroup.add(clevisPin);
    // Micro hex flange bolts on nut collar
    var nutBolts = [
      { x: -0.088, y: -0.085, z:  0.045, sx: 0.018, sy: 0.025, sz: 0.018 },
      { x:  0.088, y: -0.085, z:  0.045, sx: 0.018, sy: 0.025, sz: 0.018 },
      { x: -0.088, y: -0.085, z: -0.045, sx: 0.018, sy: 0.025, sz: 0.018 },
      { x:  0.088, y: -0.085, z: -0.045, sx: 0.018, sy: 0.025, sz: 0.018 }
    ];
    nutGroup.add(buildInstanced(GEO_UNIT_CYL_HEX, MAT.steelFastener, nutBolts));
    group.add(nutGroup);

    // Zero-allocation per-frame explode hook: translates bronze nut carriage & spins helical screw
    var travelLimit = Math.min(0.11, Math.max(0.04, (yTop - 0.24) - yNutBase));
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.2) u = 1.2;
      nutGroup.position.y = yNutBase + travelLimit * u;
      shaftGroup.rotation.y = u * Math.PI * 3.0;
    };

    return group;
  }

  // ===========================================================================
  // 7. FINGER: 5 Fingers x 3 Articulated Phalanges = 15 Sculpted Link Assemblies
  // Local Frame: Origin at proximal joint axis, +Y along link, +Z palmar, X hinge axis
  // Interlocking Clevis Design: proximal inner tang [±0.24*W], distal outer forks [±0.265*W..±0.49*W]
  // ===========================================================================
  function buildPhalanx(fingerIdx, segIdx) {
    var fSpec = FINGERS[fingerIdx];
    var L = fSpec.lengths[segIdx];
    var W = fSpec.widths[segIdx];
    var D = fSpec.depths[segIdx];
    var isDistal = segIdx === 2;
    var nextW = isDistal ? W * 0.85 : fSpec.widths[segIdx + 1];
    var nextD = isDistal ? D * 0.85 : fSpec.depths[segIdx + 1];

    var group = new THREE.Group();
    group.name = 'Finger_' + fSpec.name + '_Phalanx_' + segIdx;

    var sOff = fingerJointOffset(fSpec, segIdx);
    var origin = fingerLocalToWorld(fSpec, 0, sOff, 0);
    group.position.copy(origin);
    group.quaternion.copy(fSpec.basis.quat);

    var knR = D * 0.32; // Guarantees tendon at z = +0.43*D never intersects knuckle cylinder!

    // 1. Proximal End: Central Interlocking Clevis Tang (fits cleanly inside parent outer forks!)
    var tangW = W * 0.46;
    var tangCyl = makeCylMesh(knR, knR, tangW, 18, MAT.aluBright, 0, 0, 0);
    tangCyl.rotation.z = Math.PI * 0.5;
    group.add(tangCyl);
    // Recessed palmar pulley groove ring on proximal knuckle for tendon routing
    var pulleyRing = makeCylMesh(knR + 0.012, knR + 0.012, tangW * 0.42, 18, MAT.gearBrass, 0, 0, 0);
    pulleyRing.rotation.z = Math.PI * 0.5;
    group.add(pulleyRing);
    // Neck bridging proximal tang into main phalanx chassis
    group.add(makeBoxMesh(tangW, L * 0.22, knR * 1.85, MAT.aluFrame, 0, L * 0.11, 0));

    // 2. Main Sculpted Phalanx Body (Twin CNC Truss Cheek Plates + Dorsal Armor + Open Palmar Tendon Channel)
    var bodyStart = L * 0.16;
    var bodyEnd = isDistal ? L * 0.86 : L * 0.84;
    var bodyLen = bodyEnd - bodyStart;
    var bodyMidY = (bodyStart + bodyEnd) * 0.5;

    // Dual sculpted side-cheek truss plates with milled lightening pockets
    var cheekShape = new THREE.Shape();
    var zDors = -D * 0.42;
    var zPalm =  D * 0.30;
    cheekShape.moveTo(zDors, bodyStart);
    cheekShape.lineTo(zPalm, bodyStart + bodyLen * 0.08);
    cheekShape.lineTo(isDistal ? zPalm * 0.72 : zPalm, bodyEnd - bodyLen * 0.06);
    cheekShape.lineTo(isDistal ? zDors * 0.72 : zDors, bodyEnd);
    cheekShape.closePath();

    // Central weight-reduction truss cutout hole inside each side cheek
    if (bodyLen > 0.38) {
      cheekShape.holes.push(createRoundedHolePath(
        (zDors + zPalm) * 0.5,
        bodyMidY,
        (zPalm - zDors) * 0.44,
        bodyLen * 0.50,
        0.03
      ));
    }

    var cheekThick = W * 0.16;
    var cheekGeo = new THREE.ExtrudeGeometry(cheekShape, {
      depth: cheekThick,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 1,
      curveSegments: 4
    });
    // Map shape (X->Z, Y->Y) and extrude along X: rotateY(-PI/2) sends +X -> +Z, +Z -> -X
    cheekGeo.translate(0, 0, -cheekThick * 0.5);
    cheekGeo.rotateY(-Math.PI * 0.5);

    var leftCheek = enableShadows(new THREE.Mesh(cheekGeo, MAT.aluFrame));
    leftCheek.position.x = -W * 0.38;
    group.add(leftCheek);

    var rightCheek = enableShadows(new THREE.Mesh(cheekGeo, MAT.aluFrame));
    rightCheek.position.x =  W * 0.38;
    group.add(rightCheek);

    // Sculpted Chamfered Dorsal Armor Plate (back of phalanx, z < 0)
    var armorW = W * 0.86;
    var armorH = bodyLen * 0.96;
    var armorShape = createRoundedRectShape(armorW, armorH, W * 0.16, 0, bodyMidY);
    var armorGeo = createExtrudedXY(armorShape, D * 0.18, -D * 0.50, {
      bevelSize: 0.015, bevelThickness: 0.015, curveSegments: 5
    });
    group.add(enableShadows(new THREE.Mesh(armorGeo, MAT.aluShell)));

    // Raised machined longitudinal dorsal spine rib + micro titanium joint-guard lip
    group.add(makeBoxMesh(W * 0.24, armorH * 0.76, D * 0.08, MAT.titaniumAccent, 0, bodyMidY, -D * 0.52));

    // Structural inner core cross-bulkheads (leaving palmar z > +0.30*D open for tendons!)
    group.add(makeBoxMesh(W * 0.64, bodyLen * 0.14, D * 0.34, MAT.titaniumMid, 0, bodyStart + bodyLen * 0.24, -D * 0.12));
    group.add(makeBoxMesh(W * 0.64, bodyLen * 0.14, D * 0.34, MAT.titaniumMid, 0, bodyStart + bodyLen * 0.76, -D * 0.12));

    // Micro side fastener dots on the side cheeks
    var sidePins = [
      { x: -W * 0.47, y: bodyStart + bodyLen * 0.24, z: -D * 0.10, sx: 0.022, sy: 0.024, sz: 0.022, rz: Math.PI * 0.5 },
      { x:  W * 0.47, y: bodyStart + bodyLen * 0.24, z: -D * 0.10, sx: 0.022, sy: 0.024, sz: 0.022, rz: Math.PI * 0.5 },
      { x: -W * 0.47, y: bodyStart + bodyLen * 0.76, z: -D * 0.10, sx: 0.022, sy: 0.024, sz: 0.022, rz: Math.PI * 0.5 },
      { x:  W * 0.47, y: bodyStart + bodyLen * 0.76, z: -D * 0.10, sx: 0.022, sy: 0.024, sz: 0.022, rz: Math.PI * 0.5 }
    ];
    group.add(buildInstanced(GEO_UNIT_CYL_HEX, MAT.steelFastener, sidePins));

    if (!isDistal) {
      // 3A. Distal End for Proximal & Middle Phalanges: Dual Outer Clevis Forks + Hinge Cross-Pin
      var nextKnR = nextD * 0.32;
      var earThick = nextW * 0.22;
      var earOffX = nextW * 0.38;

      for (var es = -1; es <= 1; es += 2) {
        group.add(makeBoxMesh(earThick, L * 0.22, nextKnR * 1.95, MAT.aluBright, es * earOffX, L - L * 0.11, 0));
        var earBoss = makeCylMesh(nextKnR, nextKnR, earThick, 16, MAT.aluBright, es * earOffX, L, 0);
        earBoss.rotation.z = Math.PI * 0.5;
        group.add(earBoss);

        var earBush = makeCylMesh(nextKnR * 0.62, nextKnR * 0.62, 0.026, 14, MAT.gearBrass, es * (earOffX + earThick * 0.46), L, 0);
        earBush.rotation.z = Math.PI * 0.5;
        group.add(earBush);
      }

      // Steel distal joint hinge cross-pin
      var distPin = makeCylMesh(nextKnR * 0.40, nextKnR * 0.40, nextW * 1.04, 14, MAT.steelPolished, 0, L, 0);
      distPin.rotation.z = Math.PI * 0.5;
      group.add(distPin);

      // Palmar tendon guide saddle bridge on mid-phalanx (stays behind tendon at z = +0.34*D)
      group.add(makeBoxMesh(W * 0.58, 0.06, 0.05, MAT.titaniumAccent, 0, bodyMidY, D * 0.32));
    } else {
      // 3B. Distal Phalanx Fingertip Chassis: Tapered Rounded Tip + Nail Guard + Tactile Seat + Tendon Anchor
      var tipGeo = new THREE.SphereGeometry(W * 0.44, 14, 10);
      tipGeo.scale(1.0, (L * 0.26) / (W * 0.44), (D * 0.42) / (W * 0.44));
      var tipMesh = enableShadows(new THREE.Mesh(tipGeo, MAT.aluShell));
      tipMesh.position.set(0, L * 0.85, -D * 0.06);
      group.add(tipMesh);

      // Dorsal fingernail-style metallic sensor-shield cap
      var nailShape = createRoundedRectShape(W * 0.66, L * 0.42, W * 0.24, 0, L * 0.72);
      var nailGeo = createExtrudedXY(nailShape, D * 0.09, -D * 0.52, {
        bevelSize: 0.012, bevelThickness: 0.012, curveSegments: 5
      });
      group.add(enableShadows(new THREE.Mesh(nailGeo, MAT.aluBright)));

      // Recessed palmar flat seat plate supporting the fingertip tactile pad (z in [+0.24*D, +0.38*D])
      var seatShape = createRoundedRectShape(W * 0.76, L * 0.64, W * 0.22, 0, L * 0.58);
      var seatGeo = createExtrudedXY(seatShape, D * 0.14, D * 0.24, {
        bevelSize: 0.008, bevelThickness: 0.008, curveSegments: 5
      });
      group.add(enableShadows(new THREE.Mesh(seatGeo, MAT.titaniumMid)));

      // Internal brass tendon terminal anchor block at y = 0.48*L
      group.add(makeBoxMesh(W * 0.30, 0.10, 0.08, MAT.gearBrass, 0, L * 0.46, D * 0.34));
    }

    return group;
  }

  // ===========================================================================
  // 8. ENC: 15x Micro Joint Position Encoders (5 Fingers x 3 Joints: MCP/PIP/DIP)
  // Mounted coaxially on the lateral face of each knuckle hinge pin (zero inter-finger overlap)
  // ===========================================================================
  function buildJointEncoder(fingerIdx, jointIdx) {
    var fSpec = FINGERS[fingerIdx];
    var W = fSpec.widths[jointIdx];
    var D = fSpec.depths[jointIdx];
    var side = fSpec.encSide; // +1 or -1 along local X

    var group = new THREE.Group();
    group.name = 'Joint_Encoder_' + fSpec.name + '_J' + jointIdx;

    var sOff = fingerJointOffset(fSpec, jointIdx);
    // Positioned right outside the joint's outer clevis ear (x_local = side * (0.50*W + 0.04))
    var xMount = side * (W * 0.50 + 0.040);
    var origin = fingerLocalToWorld(fSpec, xMount, sOff, 0);
    group.position.copy(origin);
    group.quaternion.copy(fSpec.basis.quat);

    var rEnc = D * 0.31;
    var thick = 0.068;

    // 1. Anodized Cobalt-Slate Precision Encoder Housing Drum (axis along local X)
    var housing = makeCylMesh(rEnc, rEnc * 0.94, thick, 20, MAT.encBody, 0, 0, 0);
    housing.rotation.z = Math.PI * 0.5;
    group.add(housing);

    // 2. Outer Chamfered Bezel Ring & Exposed Optical/Magnetic Code Wheel Disk
    var wheel = makeCylMesh(rEnc * 0.74, rEnc * 0.74, 0.018, 20, MAT.encWheel, side * (thick * 0.46), 0, 0);
    wheel.rotation.z = Math.PI * 0.5;
    group.add(wheel);

    // Gold optical index ring & center magnetic rotor hub
    var goldRing = makeCylMesh(rEnc * 0.48, rEnc * 0.48, 0.022, 16, MAT.goldContact, side * (thick * 0.48), 0, 0);
    goldRing.rotation.z = Math.PI * 0.5;
    group.add(goldRing);

    var hubCap = makeCylMesh(rEnc * 0.24, rEnc * 0.24, 0.028, 12, MAT.steelFastener, side * (thick * 0.50), 0, 0);
    hubCap.rotation.z = Math.PI * 0.5;
    group.add(hubCap);

    // 3. Green Micro Hall/TMR Sensor PCB Wafer backing the housing (visible on inner face when exploded!)
    var pcbDisc = makeCylMesh(rEnc * 0.86, rEnc * 0.86, 0.016, 18, MAT.encPCB, -side * (thick * 0.46), 0, 0);
    pcbDisc.rotation.z = Math.PI * 0.5;
    group.add(pcbDisc);

    // 4. Dual Mounting Flanges + Micro Screws + FPC Flex Sensor Tail extending along -Y
    var earY = rEnc * 0.96;
    group.add(makeBoxMesh(0.026, earY * 2.15, rEnc * 0.56, MAT.aluBright, -side * 0.010, 0, 0));
    var screws = [
      { x: side * 0.012, y:  earY * 0.96, z: 0, sx: 0.018, sy: 0.024, sz: 0.018, rz: Math.PI * 0.5 },
      { x: side * 0.012, y: -earY * 0.96, z: 0, sx: 0.018, sy: 0.024, sz: 0.018, rz: Math.PI * 0.5 }
    ];
    group.add(buildInstanced(GEO_UNIT_CYL_HEX, MAT.steelPolished, screws));

    // Amber-gold polyimide 4-line sensor flex tail
    group.add(makeBoxMesh(0.012, rEnc * 1.15, rEnc * 0.58, MAT.tactileFlex, -side * 0.024, -rEnc * 1.25, -rEnc * 0.15));

    return group;
  }

  // ===========================================================================
  // 9A. TACTILE PART 1: 5x Fingertip Conformal Tactile Sensor Pads
  // Sits cleanly on the distal phalanx palmar seat (z_local in [+0.42*D2, +0.76*D2])
  // ===========================================================================
  function buildFingertipTactile(fingerIdx) {
    var fSpec = FINGERS[fingerIdx];
    var L2 = fSpec.lengths[2];
    var W2 = fSpec.widths[2];
    var D2 = fSpec.depths[2];

    var group = new THREE.Group();
    group.name = 'Tactile_Fingertip_' + fSpec.name;

    var sOff = fingerJointOffset(fSpec, 2);
    var origin = fingerLocalToWorld(fSpec, 0, sOff, 0);
    group.position.copy(origin);
    group.quaternion.copy(fSpec.basis.quat);

    var padW = W2 * 0.84;
    var padH = L2 * 0.68;
    var padMidY = L2 * 0.60;
    var zBase = D2 * 0.42;

    // 1. Amber-Gold Polyimide FPC Flex Carrier Substrate + Proximal Ribbon Tail
    var flexShape = createRoundedRectShape(padW * 0.96, padH * 0.96, padW * 0.28, 0, padMidY);
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedXY(flexShape, 0.018, zBase, { curveSegments: 5 }),
      MAT.tactileFlex
    )));
    // Proximal micro FPC tail extending toward DIP joint
    group.add(makeBoxMesh(padW * 0.34, L2 * 0.22, 0.014, MAT.tactileFlex, 0, padMidY - padH * 0.56, zBase + 0.008));

    // 2. Gold Capacitive/Piezoresistive Sensing Electrode Micro-Grid (visible along rim & underside)
    var electrodes = [];
    var rows = 5;
    var cols = 4;
    for (var r = 0; r < rows; r++) {
      var ey = padMidY - padH * 0.34 + (r / (rows - 1)) * (padH * 0.68);
      for (var c = 0; c < cols; c++) {
        var ex = -padW * 0.30 + (c / (cols - 1)) * (padW * 0.60);
        electrodes.push({
          x: ex,
          y: ey,
          z: zBase + 0.022,
          sx: padW * 0.14,
          sy: padH * 0.10,
          sz: 0.008
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.goldContact, electrodes));

    // 3. Conformal Teal-Sage Silicone Elastomer Tactile Skin Cushion
    var skinShape = createRoundedRectShape(padW, padH, padW * 0.32, 0, padMidY);
    var skinThick = D2 * 0.28;
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedXY(skinShape, skinThick, zBase + 0.024, {
        bevelSize: 0.024, bevelThickness: 0.022, bevelSegments: 2, curveSegments: 6
      }),
      MAT.tactileSkin
    )));

    // 4. Raised Micro-Taxel Sensing Dome Array on the Front Palmar Contact Surface
    var taxels = [];
    var tRows = 5;
    var tCols = 4;
    var zTaxel = zBase + 0.024 + skinThick;
    for (var tr = 0; tr < tRows; tr++) {
      var ty = padMidY - padH * 0.32 + (tr / (tRows - 1)) * (padH * 0.64);
      var rowNarrow = (tr === 0 || tr === tRows - 1) ? 0.72 : 1.0;
      for (var tc = 0; tc < tCols; tc++) {
        var tx = (-padW * 0.28 + (tc / (tCols - 1)) * (padW * 0.56)) * rowNarrow;
        taxels.push({
          x: tx,
          y: ty,
          z: zTaxel,
          sx: 0.68,
          sy: 0.68,
          sz: 0.42
        });
      }
    }
    group.add(buildInstanced(GEO_TAXEL_DOME, MAT.tactileTaxel, taxels));

    return group;
  }

  // ===========================================================================
  // 9B. TACTILE PART 2: Multi-Zone Palmar Tactile Sensor Array (z in [+0.50, +0.64])
  // Three anatomical sensing pads (Metacarpal, Thenar, Hypothenar) on unified FPC carrier
  // ===========================================================================
  function buildPalmarTactile() {
    var group = new THREE.Group();
    group.name = 'Tactile_Palmar_Array';

    var zBase = 0.50;

    // 1. Unified Polyimide FPC Flex Carrier Harness linking all 3 palmar sensing zones
    var fpcBars = [
      { x:  0.00, y:  0.44, z: zBase + 0.01, sx: 2.30, sy: 0.54, sz: 0.018 },
      { x:  0.70, y: -1.18, z: zBase + 0.01, sx: 1.06, sy: 2.02, sz: 0.018 },
      { x: -0.72, y: -1.24, z: zBase + 0.01, sx: 1.06, sy: 2.08, sz: 0.018 },
      // Inter-zone flex bridge jumpers + bottom FFC tail
      { x:  0.00, y: -0.58, z: zBase + 0.01, sx: 0.54, sy: 0.18, sz: 0.016 },
      { x:  0.00, y: -1.86, z: zBase + 0.01, sx: 0.54, sy: 0.18, sz: 0.016 },
      { x: -0.66, y:  0.02, z: zBase + 0.01, sx: 0.24, sy: 0.42, sz: 0.016 },
      { x:  0.64, y:  0.02, z: zBase + 0.01, sx: 0.24, sy: 0.42, sz: 0.016 },
      { x:  0.00, y: -2.42, z: zBase + 0.01, sx: 0.58, sy: 0.42, sz: 0.016 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.tactileFlex, fpcBars));

    // Gold electrode readout traces running down the flex carrier
    var goldLines = [];
    for (var gi = -3; gi <= 3; gi++) {
      goldLines.push({ x: gi * 0.06, y: -2.44, z: zBase + 0.022, sx: 0.022, sy: 0.36, sz: 0.006 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.goldContact, goldLines));

    // 2. Three Contoured Elastomer Tactile Zones:
    // Zone A: Upper Metacarpal Pad
    var metaPts = [
      [-1.24, 0.12],
      [ 1.08, 0.14],
      [ 1.04, 0.72],
      [ 0.18, 0.84],
      [-0.56, 0.76],
      [-1.22, 0.60]
    ];
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedXY(createSmoothPolygonShape(metaPts, 0.12), 0.10, zBase + 0.02, {
        bevelSize: 0.022, bevelThickness: 0.020, curveSegments: 5
      }),
      MAT.tactileSkin
    )));

    // Zone B: Radial Thenar Cushion Pad (thumb-side palm heel)
    var thenarPts = [
      [ 0.16, -2.26],
      [ 1.24, -2.26],
      [ 1.32, -0.20],
      [ 0.94, -0.06],
      [ 0.16, -0.14]
    ];
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedXY(createSmoothPolygonShape(thenarPts, 0.14), 0.11, zBase + 0.02, {
        bevelSize: 0.024, bevelThickness: 0.022, curveSegments: 5
      }),
      MAT.tactileSkin
    )));

    // Zone C: Ulnar Hypothenar Cushion Pad (pinky-side palm heel)
    var hypoPts = [
      [-1.28, -2.32],
      [-0.16, -2.26],
      [-0.16, -0.14],
      [-1.26, -0.12],
      [-1.32, -1.90]
    ];
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedXY(createSmoothPolygonShape(hypoPts, 0.14), 0.10, zBase + 0.02, {
        bevelSize: 0.024, bevelThickness: 0.022, curveSegments: 5
      }),
      MAT.tactileSkin
    )));

    // 3. Dense Palmar Micro-Taxel Array across all 3 sensing zones (Instanced)
    var taxels = [];
    // Metacarpal zone taxels (9 x 3)
    for (var mx = 0; mx < 9; mx++) {
      var px = -1.04 + (mx / 8) * 1.92;
      for (var my = 0; my < 3; my++) {
        var py = 0.26 + my * 0.19;
        if (px < -0.95 && py > 0.56) continue;
        taxels.push({ x: px, y: py, z: zBase + 0.122, sx: 0.85, sy: 0.85, sz: 0.45 });
      }
    }
    // Thenar zone taxels (4 x 6)
    for (var tx = 0; tx < 4; tx++) {
      var qx = 0.34 + tx * 0.25;
      for (var ty = 0; ty < 6; ty++) {
        var qy = -2.02 + ty * 0.34;
        taxels.push({ x: qx, y: qy, z: zBase + 0.132, sx: 0.88, sy: 0.88, sz: 0.46 });
      }
    }
    // Hypothenar zone taxels (4 x 6)
    for (var hx = 0; hx < 4; hx++) {
      var rx = -1.08 + hx * 0.25;
      for (var hy = 0; hy < 6; hy++) {
        var ry = -2.06 + hy * 0.34;
        taxels.push({ x: rx, y: ry, z: zBase + 0.122, sx: 0.88, sy: 0.88, sz: 0.46 });
      }
    }
    group.add(buildInstanced(GEO_TAXEL_DOME, MAT.tactileTaxel, taxels));

    return group;
  }

  // ===========================================================================
  // 10. TENDON: 6x Routed High-Tensile Tendon Cables from Lead-Screw Nuts to Fingertips
  // Ch 0..3 -> Pinky, Ring, Middle, Index; Ch 4 -> Thumb Distal; Ch 5 -> Thumb Basal
  // ===========================================================================
  function buildTendon(chIdx) {
    var group = new THREE.Group();
    group.name = 'Tendon_Routing_Ch' + chIdx;

    var xAct = ACT_XS[chIdx];
    var yNut = NUT_BASE_YS[chIdx] + 0.03;
    var zNut = ACT_Z + 0.12; // +0.16 (exact lead-screw nut clevis pin!)
    var yScrewTop = SCREW_TOPS[chIdx];

    // Map channel -> finger index: Ch0->Pinky(4), Ch1->Ring(3), Ch2->Middle(2), Ch3->Index(1), Ch4&5->Thumb(0)
    var fingerMap = [4, 3, 2, 1, 0, 0];
    var fIdx = fingerMap[chIdx];
    var fSpec = FINGERS[fIdx];

    var pts = [];
    var ferruleStations = []; // [{ pos, dir }] for stainless guide sheath sleeves

    // Start anchor at exact lead-screw nut clevis pin
    var pStart = new THREE.Vector3(xAct, yNut, zNut);
    pts.push(pStart);

    if (chIdx <= 3) {
      // Four Main Fingers: rise vertically past screw top, sweep cleanly over palm pulley into finger palmar channel
      var pExit = new THREE.Vector3(xAct, yScrewTop + 0.08, zNut + 0.01);
      var pPreMCP = fingerLocalToWorld(fSpec, 0, -0.24, 0.18);
      var pMCP = fingerLocalToWorld(fSpec, 0, 0.00, fSpec.depths[0] * 0.43);
      var s1 = fSpec.lengths[0];
      var s2 = s1 + fSpec.lengths[1];
      var pMid0 = fingerLocalToWorld(fSpec, 0, s1 * 0.50, fSpec.depths[0] * 0.42);
      var pPIP = fingerLocalToWorld(fSpec, 0, s1, fSpec.depths[1] * 0.43);
      var pMid1 = fingerLocalToWorld(fSpec, 0, s1 + fSpec.lengths[1] * 0.50, fSpec.depths[1] * 0.42);
      var pDIP = fingerLocalToWorld(fSpec, 0, s2, fSpec.depths[2] * 0.43);
      var pTip = fingerLocalToWorld(fSpec, 0, s2 + fSpec.lengths[2] * 0.46, fSpec.depths[2] * 0.36);

      pts.push(pExit, pPreMCP, pMCP, pMid0, pPIP, pMid1, pDIP, pTip);

      // Add a balanced twin-strand companion branch running parallel inside the finger (x_local = +0.055 / -0.055)
      var twinPts = [
        pPreMCP.clone(),
        fingerLocalToWorld(fSpec,  0.048, 0.00, fSpec.depths[0] * 0.43),
        fingerLocalToWorld(fSpec,  0.046, s1,   fSpec.depths[1] * 0.43),
        fingerLocalToWorld(fSpec,  0.040, s2,   fSpec.depths[2] * 0.43),
        fingerLocalToWorld(fSpec,  0.030, s2 + fSpec.lengths[2] * 0.46, fSpec.depths[2] * 0.36)
      ];
      var twinCurve = new THREE.CatmullRomCurve3(twinPts, false, 'centripetal', 0.35);
      group.add(enableShadows(new THREE.Mesh(
        new THREE.TubeGeometry(twinCurve, 44, 0.014, 6, false),
        MAT.tendonCable
      )));

      ferruleStations.push(
        { pos: pExit, dir: new THREE.Vector3(0, 1, 0) },
        { pos: pMCP, dir: fSpec.basis.by },
        { pos: pPIP, dir: fSpec.basis.by },
        { pos: pDIP, dir: fSpec.basis.by }
      );
    } else if (chIdx === 4) {
      // Thumb Distal Flexor: routes smoothly across upper radial guide sheave (+1.42, -0.42) all the way to Thumb distal tip
      var pTurn4 = new THREE.Vector3(1.42, -0.42, 0.19);
      var pTCMC = fingerLocalToWorld(fSpec, 0.03, 0.05, fSpec.depths[0] * 0.43);
      var ts1 = fSpec.lengths[0];
      var ts2 = ts1 + fSpec.lengths[1];
      var pTMCP = fingerLocalToWorld(fSpec, 0.02, ts1, fSpec.depths[1] * 0.43);
      var pTIP = fingerLocalToWorld(fSpec, 0.01, ts2, fSpec.depths[2] * 0.43);
      var pTTip = fingerLocalToWorld(fSpec, 0.00, ts2 + fSpec.lengths[2] * 0.46, fSpec.depths[2] * 0.36);

      pts.push(new THREE.Vector3(xAct + 0.12, yNut - 0.02, zNut + 0.02), pTurn4, pTCMC, pTMCP, pTIP, pTTip);
      ferruleStations.push(
        { pos: pTurn4, dir: fSpec.basis.by },
        { pos: pTMCP, dir: fSpec.basis.by },
        { pos: pTIP, dir: fSpec.basis.by }
      );
    } else {
      // Ch 5: Thumb Basal Opposition/Flexion Tendon -> lower radial guide sheave (+1.48, -0.82) -> Thumb MCP horn
      var pTurn5 = new THREE.Vector3(1.48, -0.82, 0.20);
      var pT5A = fingerLocalToWorld(fSpec, -0.055, 0.04, fSpec.depths[0] * 0.44);
      var pT5Mid = fingerLocalToWorld(fSpec, -0.055, fSpec.lengths[0] * 0.55, fSpec.depths[0] * 0.44);
      var pT5End = fingerLocalToWorld(fSpec, -0.055, fSpec.lengths[0] * 0.92, fSpec.depths[0] * 0.40);

      pts.push(new THREE.Vector3(xAct + 0.06, yNut - 0.14, zNut + 0.02), pTurn5, pT5A, pT5Mid, pT5End);
      ferruleStations.push(
        { pos: pTurn5, dir: fSpec.basis.by },
        { pos: pT5A, dir: fSpec.basis.by }
      );
    }

    // Primary braided high-tensile tendon cable
    var mainCurve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.35);
    var segCount = chIdx <= 3 ? 64 : (chIdx === 4 ? 56 : 40);
    group.add(enableShadows(new THREE.Mesh(
      new THREE.TubeGeometry(mainCurve, segCount, 0.021, 7, false),
      MAT.tendonCable
    )));

    // Swaged stainless proximal anchor barrel at lead-screw nut clevis
    group.add(makeCylMesh(0.036, 0.036, 0.11, 10, MAT.steelPolished, pStart.x, pStart.y + 0.04, pStart.z));

    // Distal swaged brass/steel crimp barrel at fingertip termination
    var pEnd = pts[pts.length - 1];
    var qAlign = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), fSpec.basis.by);
    var endCrimp = makeCylMesh(0.034, 0.030, 0.095, 10, MAT.goldContact, pEnd.x, pEnd.y, pEnd.z);
    endCrimp.quaternion.copy(qAlign);
    group.add(endCrimp);

    // PTFE / Stainless guide sheath ferrules along tendon stations (Instanced)
    var ferruleItems = [];
    var upVec = new THREE.Vector3(0, 1, 0);
    for (var fi = 0; fi < ferruleStations.length; fi++) {
      var st = ferruleStations[fi];
      var fq = new THREE.Quaternion().setFromUnitVectors(upVec, st.dir.clone().normalize());
      ferruleItems.push({
        x: st.pos.x,
        y: st.pos.y,
        z: st.pos.z,
        sx: 0.034,
        sy: 0.11,
        sz: 0.034,
        quat: fq
      });
    }
    var ferrMesh = buildInstanced(GEO_UNIT_CYL, MAT.tendonFerrule, ferruleItems);
    if (ferrMesh) group.add(ferrMesh);

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable Dexterous Hand Sub-Assemblies
  // Allowed IDs ONLY: palm, finger, motor, gear, screw, tendon, tactile, enc, drv, wrist
  // ===========================================================================
  var parts = [];

  // 1. Wrist Interface Assembly (1)
  parts.push({
    id: 'wrist',
    obj: buildWrist(),
    ex: [0, -2.10, -0.15]
  });

  // 2. Palm Skeleton & Structural Covers (3)
  parts.push({
    id: 'palm',
    obj: buildPalmEndoskeleton(),
    ex: [0, 0, 0]
  });
  parts.push({
    id: 'palm',
    obj: buildPalmDorsalShell(),
    ex: [0, -0.08, -3.55]
  });
  parts.push({
    id: 'palm',
    obj: buildPalmFrontCover(),
    ex: [0, 0.10, 2.75]
  });

  // 3. Palm Driver Circuit Board (1)
  parts.push({
    id: 'drv',
    obj: buildDriverPCB(),
    ex: [0, -0.15, -2.05]
  });

  // 4, 5, 6. Six Coaxial Actuator Drivetrains: Coreless Motors + Planetary Gearboxes + Lead Screws (6 each)
  for (var ch = 0; ch < 6; ch++) {
    var xFan = (ch - 2.5) * 0.24;

    parts.push({
      id: 'motor',
      obj: buildCorelessMotor(ch),
      ex: [xFan, -0.90, 0.95]
    });

    parts.push({
      id: 'gear',
      obj: buildPlanetaryGearbox(ch),
      ex: [xFan, -0.05, 0.95]
    });

    parts.push({
      id: 'screw',
      obj: buildLeadScrew(ch),
      ex: [xFan, 0.80, 0.95]
    });
  }

  // 7. Six Routed Tendon Cable Harnesses (6)
  var tendonEx = [
    [-0.72, 1.00, 1.62],
    [-0.38, 1.12, 1.62],
    [-0.05, 1.22, 1.62],
    [ 0.28, 1.12, 1.62],
    [ 0.75, 0.52, 1.62],
    [ 1.08, 0.12, 1.62]
  ];
  for (var tc = 0; tc < 6; tc++) {
    parts.push({
      id: 'tendon',
      obj: buildTendon(tc),
      ex: tendonEx[tc]
    });
  }

  // 8, 9, 10. Five Fingers x 3 Phalanges (15) + 15 Joint Position Encoders + 5 Fingertip Tactile Pads
  for (var f = 0; f < FINGERS.length; f++) {
    var fSpec = FINGERS[f];

    // 3 Phalanx links per finger
    for (var k = 0; k < 3; k++) {
      parts.push({
        id: 'finger',
        obj: buildPhalanx(f, k),
        ex: fingerExplodeVec(fSpec, k)
      });
    }

    // 3 Joint position sensors per finger (MCP/CMC, PIP/MCP, DIP/IP)
    for (var j = 0; j < 3; j++) {
      var eRad = fSpec.encSteps[j];
      var eFanX = fSpec.splayFan * (j + 0.5);
      var latDist = fSpec.encSide * 0.62;
      var dorsDist = -0.68;
      parts.push({
        id: 'enc',
        obj: buildJointEncoder(f, j),
        ex: [
          fSpec.basis.by.x * eRad + fSpec.basis.bx.x * latDist + fSpec.basis.bz.x * dorsDist + eFanX,
          fSpec.basis.by.y * eRad + fSpec.basis.bx.y * latDist + fSpec.basis.bz.y * dorsDist,
          fSpec.basis.by.z * eRad + fSpec.basis.bx.z * latDist + fSpec.basis.bz.z * dorsDist
        ]
      });
    }

    // Fingertip tactile sensor pad (peels cleanly forward along fingertip palmar normal)
    var distEx = fingerExplodeVec(fSpec, 2);
    parts.push({
      id: 'tactile',
      obj: buildFingertipTactile(f),
      ex: [
        distEx[0] + fSpec.basis.bz.x * 1.15 + fSpec.basis.by.x * 0.06,
        distEx[1] + fSpec.basis.bz.y * 1.15 + fSpec.basis.by.y * 0.06,
        distEx[2] + fSpec.basis.bz.z * 1.15 + fSpec.basis.by.z * 0.06
      ]
    });
  }

  // 11. Palmar Multi-Zone Tactile Sensor Array (1)
  parts.push({
    id: 'tactile',
    obj: buildPalmarTactile(),
    ex: [0, 0.12, 3.85]
  });

  return parts;
};
