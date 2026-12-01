window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;
// Pluggable High-Speed Optical Transceiver (OSFP Finned-Top Form Factor) - Procedural 3D Model (Three.js r128 UMD)

window.GEMINI_MODELS.optmod = function (THREE) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Shared Math Temporaries (reused during setup to avoid allocations)
  // ---------------------------------------------------------------------------
  var _mat4 = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();
  var _upY = new THREE.Vector3(0, 1, 0);

  // ---------------------------------------------------------------------------
  // Shared Material Palette (MeshStandardMaterial ONLY, medium-high lightness)
  // Designed to remain crisp and legible against both dark and light backgrounds
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: roughness,
      metalness: metalness
    });
  }

  var MAT = {
    // Die-Cast Housing & Integrated Riding Heatsink Fins
    shellMain: stdMat(0xb2bcc8, 0.30, 0.78),
    shellFinTop: stdMat(0xc8d2dd, 0.22, 0.84),
    shellFinSlot: stdMat(0x8894a2, 0.42, 0.68),
    shellCavity: stdMat(0x9ca8b6, 0.36, 0.74),
    shellBezel: stdMat(0xa3b0be, 0.28, 0.80),
    shellGasket: stdMat(0xcfa664, 0.24, 0.84),
    shellFastener: stdMat(0x7c8896, 0.26, 0.84),

    // Multi-Layer High-Speed PCB & Gold Fingers
    pcbMask: stdMat(0x328a6b, 0.42, 0.08),
    pcbBuildup: stdMat(0x2b755b, 0.46, 0.08),
    pcbCore: stdMat(0x5e8f79, 0.54, 0.06),
    pcbCopper: stdMat(0xd48554, 0.26, 0.82),
    pcbCopperDark: stdMat(0xb86f44, 0.34, 0.76),
    pcbGold: stdMat(0xe0b44e, 0.22, 0.86),
    pcbSolder: stdMat(0xa6b3c0, 0.24, 0.78),
    pcbMlcc: stdMat(0xb58156, 0.46, 0.10),
    pcbMlccFine: stdMat(0x986e4c, 0.48, 0.10),
    pcbIcBody: stdMat(0x4e5b6b, 0.44, 0.14),
    pcbInductor: stdMat(0x6d7b8c, 0.38, 0.36),

    // PAM4 DSP Chip (Largest Square FCBGA Package)
    dspSub: stdMat(0x3e7291, 0.40, 0.12),
    dspDie: stdMat(0x667a98, 0.18, 0.74),
    dspBlockCore: stdMat(0x7d94b5, 0.22, 0.70),
    dspBlockPhy: stdMat(0x587da3, 0.24, 0.68),
    dspSeal: stdMat(0x9cb2ca, 0.22, 0.78),
    dspUnderfill: stdMat(0x506173, 0.50, 0.12),

    // Modulator Driver & TIA Analog RF ICs
    rfSubstrate: stdMat(0x53667a, 0.42, 0.14),
    driverDie: stdMat(0x7c6b96, 0.20, 0.68),
    driverStage: stdMat(0x9685b2, 0.24, 0.72),
    tiaDie: stdMat(0x528799, 0.20, 0.68),
    tiaStage: stdMat(0x6fa5b8, 0.24, 0.72),
    rfShield: stdMat(0xb6c2cf, 0.26, 0.82),

    // TX Optical Engine & RX Optical Sub-Assembly (ROSA)
    optGoldBench: stdMat(0xd6ac5c, 0.24, 0.84),
    optFrame: stdMat(0x9aaab9, 0.30, 0.78),
    optSiPh: stdMat(0x5d7aa8, 0.18, 0.72),
    optWaveguide: stdMat(0x6cc8dc, 0.20, 0.56),
    optLaserMount: stdMat(0xc9825a, 0.26, 0.78),
    optGlass: stdMat(0x9ed4e8, 0.14, 0.24),
    optCeramic: stdMat(0xdad5c9, 0.42, 0.06),
    rosaKovar: stdMat(0xc9a35b, 0.26, 0.84),
    rosaPdDie: stdMat(0x5c84a1, 0.18, 0.74),
    rosaDemux: stdMat(0x8ecbe0, 0.15, 0.26),

    // Internal Ribbon Optical Fibers
    fiberJacket: stdMat(0x5dbcd0, 0.36, 0.10),
    fiberBlue: stdMat(0x63aae8, 0.30, 0.12),
    fiberOrange: stdMat(0xea985a, 0.30, 0.12),
    fiberGreen: stdMat(0x68c78d, 0.30, 0.12),
    fiberYellow: stdMat(0xe6c85e, 0.30, 0.12),
    fiberBoot: stdMat(0x718090, 0.54, 0.08),

    // Front Multi-Fiber Optical Connector (Dual MPO)
    connShell: stdMat(0x5ea9bc, 0.38, 0.12),
    connInner: stdMat(0x4b7f92, 0.44, 0.10),
    connFerrule: stdMat(0xded6c5, 0.40, 0.08),
    connPin: stdMat(0xcad4de, 0.18, 0.88),
    connMetal: stdMat(0xb0bbc7, 0.26, 0.82),

    // Pull-Tab & Side-Rail Unlatching Mechanism
    pullGrip: stdMat(0xde7f46, 0.40, 0.10),
    pullGripRib: stdMat(0xc46b36, 0.48, 0.08),
    pullRail: stdMat(0xb8c3cf, 0.24, 0.84),
    pullCam: stdMat(0x8f9ba9, 0.28, 0.82),

    // Thermal Interface Material (TIM) Pads
    timBody: stdMat(0x80a5c2, 0.46, 0.18),
    timRib: stdMat(0x9ebbd2, 0.32, 0.38),
    timLiner: stdMat(0xb48f72, 0.34, 0.54)
  };

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Three.js r128 Core Built-Ins ONLY)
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

  // CCW rounded rectangle in XY (after rotateX(-PI/2): shape +Y -> world -Z)
  function createRoundedRectShape(w, d, r, pin1Chamfer) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var rr = Math.min(r || 0, hw * 0.45, hd * 0.45);
    var c0 = pin1Chamfer > 0 ? Math.min(pin1Chamfer, hw * 0.45, hd * 0.45) : rr;

    var shape = new THREE.Shape();
    shape.moveTo(-hw + c0, -hd);
    shape.lineTo(hw - rr, -hd);
    if (rr > 0) shape.quadraticCurveTo(hw, -hd, hw, -hd + rr);
    shape.lineTo(hw, hd - rr);
    if (rr > 0) shape.quadraticCurveTo(hw, hd, hw - rr, hd);
    shape.lineTo(-hw + rr, hd);
    if (rr > 0) shape.quadraticCurveTo(-hw, hd, -hw, hd - rr);
    shape.lineTo(-hw, -hd + c0);
    if (pin1Chamfer > 0) {
      shape.lineTo(-hw + c0, -hd);
    } else if (rr > 0) {
      shape.quadraticCurveTo(-hw, -hd, -hw + rr, -hd);
    }
    shape.closePath();
    return shape;
  }

  // CW rounded rectangular hole path in shape XY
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

  // CW circular hole path in shape XY
  function createCircleHolePath(cx, cy, radius) {
    var path = new THREE.Path();
    path.absarc(cx, cy, radius, 0, Math.PI * 2, true);
    return path;
  }

  // Horizontal extruded slab spanning world Y in [yBottom, yBottom + h]
  function createExtrudedSlabGeometry(w, h, d, r, yBottom, opts) {
    opts = opts || {};
    var bevelSize = opts.bevelSize || 0;
    var bevelThickness = opts.bevelThickness || 0;
    var pin1Chamfer = opts.pin1Chamfer || 0;
    var holes = opts.holes || null;
    var circleHoles = opts.circleHoles || null;
    var hasHoles = (holes && holes.length > 0) || (circleHoles && circleHoles.length > 0);
    var bevelEnabled = !hasHoles && bevelSize > 0 && bevelThickness > 0 && h > bevelThickness * 2.1;

    var innerW = bevelEnabled ? w - bevelSize * 2 : w;
    var innerD = bevelEnabled ? d - bevelSize * 2 : d;
    var innerR = Math.max(0, (r || 0) - (bevelEnabled ? bevelSize : 0));
    var innerChamfer = pin1Chamfer > 0 ? Math.max(0.01, pin1Chamfer - (bevelEnabled ? bevelSize : 0)) : 0;
    var depth = bevelEnabled ? h - bevelThickness * 2 : h;

    var shape = createRoundedRectShape(innerW, innerD, innerR, innerChamfer);
    var i;
    if (holes) {
      for (i = 0; i < holes.length; i++) {
        var hl = holes[i];
        shape.holes.push(createRoundedHolePath(hl.cx, -hl.cz, hl.w, hl.d, hl.r || 0));
      }
    }
    if (circleHoles) {
      for (i = 0; i < circleHoles.length; i++) {
        var ch = circleHoles[i];
        shape.holes.push(createCircleHolePath(ch.cx, -ch.cz, ch.r));
      }
    }

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: bevelEnabled,
      bevelThickness: bevelEnabled ? bevelThickness : 0,
      bevelSize: bevelEnabled ? bevelSize : 0,
      bevelSegments: bevelEnabled ? 2 : 0,
      curveSegments: opts.curveSegments || 6
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBottom + (bevelEnabled ? bevelThickness : 0), 0);
    return geo;
  }

  // Extrude a 2D (X, Y) profile along world Z, centered at zCenter with total width thicknessZ
  function createExtrudedProfileXY(shape, thicknessZ, zCenter, opts) {
    opts = opts || {};
    var bevelSize = opts.bevelSize || 0;
    var bevelThickness = opts.bevelThickness || 0;
    var bevelEnabled = bevelSize > 0 && bevelThickness > 0 && thicknessZ > bevelThickness * 2.1;
    var depth = bevelEnabled ? thicknessZ - bevelThickness * 2 : thicknessZ;

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: bevelEnabled,
      bevelThickness: bevelEnabled ? bevelThickness : 0,
      bevelSize: bevelEnabled ? bevelSize : 0,
      bevelSegments: bevelEnabled ? 1 : 0,
      curveSegments: opts.curveSegments || 6
    });
    geo.translate(0, 0, zCenter - depth * 0.5);
    return geo;
  }

  // Build an InstancedMesh from an array of { x, y, z, sx, sy, sz, rx, ry, rz }
  function buildInstanced(geo, mat, items) {
    if (!items || items.length === 0) return new THREE.Group();
    var count = items.length;
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false; // Required in Three.js r128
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

  // Custom r128-safe BufferGeometry merger (no BufferGeometryUtils dependency)
  function mergeBufferGeometries(geos) {
    var nonIndexed = [];
    var totalVerts = 0;
    var i, g, posAttr;

    for (i = 0; i < geos.length; i++) {
      g = geos[i].index ? geos[i].toNonIndexed() : geos[i].clone();
      if (!g.attributes.normal) g.computeVertexNormals();
      posAttr = g.attributes.position;
      totalVerts += posAttr.count;
      nonIndexed.push(g);
    }

    var positions = new Float32Array(totalVerts * 3);
    var normals = new Float32Array(totalVerts * 3);
    var offset = 0;

    for (i = 0; i < nonIndexed.length; i++) {
      g = nonIndexed[i];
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
    return merged;
  }

  // Compute twist-free curve frames (tangent along +X progression, side ~ +Z, normal ~ +Y)
  function sampleRibbonFrames(curve, segments) {
    var centers = [];
    var sides = [];
    var normals = [];
    var i, u, pt, tan, sd, nm;

    for (i = 0; i <= segments; i++) {
      u = i / segments;
      pt = curve.getPoint(u);
      tan = curve.getTangent(u).normalize();
      sd = new THREE.Vector3().crossVectors(tan, _upY).normalize();
      nm = new THREE.Vector3().crossVectors(sd, tan).normalize();
      centers.push(pt);
      sides.push(sd);
      normals.push(nm);
    }
    return { centers: centers, sides: sides, normals: normals };
  }

  // Sweep a closed 2D cross-section profile [(u, v), ...] in CCW order along ribbon frames
  function createSweptProfileGeometry(frames, profile) {
    var centers = frames.centers;
    var sides = frames.sides;
    var normals = frames.normals;
    var nSeg = centers.length - 1;
    var nProf = profile.length;

    // Side quads + 2 end caps
    var sideVerts = nSeg * nProf * 6;
    var capVerts = nProf * 6;
    var positions = new Float32Array((sideVerts + capVerts) * 3);
    var cursor = 0;

    function pushVert(v) {
      positions[cursor++] = v.x;
      positions[cursor++] = v.y;
      positions[cursor++] = v.z;
    }

    // Precompute ring vertices
    var rings = [];
    var i, k, ring, c, s, n, uv, vx, vy, vz;
    for (i = 0; i <= nSeg; i++) {
      ring = [];
      c = centers[i];
      s = sides[i];
      n = normals[i];
      for (k = 0; k < nProf; k++) {
        uv = profile[k];
        vx = c.x + uv[0] * s.x + uv[1] * n.x;
        vy = c.y + uv[0] * s.y + uv[1] * n.y;
        vz = c.z + uv[0] * s.z + uv[1] * n.z;
        ring.push(new THREE.Vector3(vx, vy, vz));
      }
      rings.push(ring);
    }

    // Side quads (outward winding verified: (r0[k], r1[k], r1[kn]) & (r0[k], r1[kn], r0[kn]))
    for (i = 0; i < nSeg; i++) {
      var r0 = rings[i];
      var r1 = rings[i + 1];
      for (k = 0; k < nProf; k++) {
        var kn = (k + 1) % nProf;
        pushVert(r0[k]);
        pushVert(r1[k]);
        pushVert(r1[kn]);

        pushVert(r0[k]);
        pushVert(r1[kn]);
        pushVert(r0[kn]);
      }
    }

    // Start cap (i = 0, outward normal -T): (center0, r0[k], r0[kn])
    var cStart = centers[0];
    var rStart = rings[0];
    for (k = 0; k < nProf; k++) {
      var ks = (k + 1) % nProf;
      pushVert(cStart);
      pushVert(rStart[k]);
      pushVert(rStart[ks]);
    }

    // End cap (i = nSeg, outward normal +T): (centerN, rEnd[kn], rEnd[k])
    var cEnd = centers[nSeg];
    var rEnd = rings[nSeg];
    for (k = 0; k < nProf; k++) {
      var ke = (k + 1) % nProf;
      pushVert(cEnd);
      pushVert(rEnd[ke]);
      pushVert(rEnd[k]);
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.computeVertexNormals();
    return geo;
  }

  function createFlatRibbonGeometry(frames, width, thickness) {
    var hw = width * 0.5;
    var ht = thickness * 0.5;
    var c = Math.min(ht * 0.35, hw * 0.15);
    var profile = [
      [ hw,      ht - c],
      [ hw - c,  ht],
      [-hw + c,  ht],
      [-hw,      ht - c],
      [-hw,     -ht + c],
      [-hw + c, -ht],
      [ hw - c, -ht],
      [ hw,     -ht + c]
    ];
    return createSweptProfileGeometry(frames, profile);
  }

  function createOffsetStrandGeometry(frames, offsetU, offsetV, radius, radialSegs) {
    var profile = [];
    for (var k = 0; k < radialSegs; k++) {
      var ang = (k / radialSegs) * Math.PI * 2;
      profile.push([offsetU + Math.cos(ang) * radius, offsetV + Math.sin(ang) * radius]);
    }
    return createSweptProfileGeometry(frames, profile);
  }

  // ---------------------------------------------------------------------------
  // Master Parametric Dimensions (OSFP Finned-Top, ~9.70 x 1.50 x 2.58 units)
  // Assembled center sits cleanly at origin (0, 0, 0); long axis along X
  // -X: Rear 60-pin host gold-finger edge | +X: Front dual-MPO ports & pull-tab
  // ---------------------------------------------------------------------------
  var PARTING_Y = 0.040;
  var FLOOR_Y = -0.540;
  var PCB_Y0 = -0.340;
  var PCB_Y1 = -0.220;
  var CEIL_Y = 0.220;
  var ROOF_Y = 0.340;
  var FIN_TOP_Y = 0.760;

  // Component horizontal footprints & explode deltas (shared with TIM tracking)
  var DSP_CX = -2.05;
  var DSP_CZ = 0.00;
  var DSP_EX = [-0.55, 0.55, 0.00];

  var DRV_CX = -0.48;
  var DRV_CZ = -0.50;
  var DRV_EX = [-0.05, 0.55, -0.75];

  var TIA_CX = -0.48;
  var TIA_CZ = 0.50;
  var TIA_EX = [-0.05, 0.55, 0.75];

  var ENG_CX = 0.81;
  var ENG_CZ = -0.51;
  var ENG_EX = [0.55, 0.65, -0.82];

  var ROSA_CX = 0.78;
  var ROSA_CZ = 0.51;
  var ROSA_EX = [0.55, 0.65, 0.82];

  var FIBER_EX = [1.60, 0.65, 0.00];
  var CONN_EX = [2.65, 0.10, 0.00];
  var PULL_EX = [3.35, -0.95, 0.00];
  var TIM_EX = [0.00, 1.65, 0.00];

  var PCB_HOLES = [
    { cx: -3.65, cz: -0.92, r: 0.042 },
    { cx: -3.65, cz:  0.92, r: 0.042 },
    { cx:  1.48, cz: -0.92, r: 0.042 },
    { cx:  1.48, cz:  0.92, r: 0.042 }
  ];

  // Shared Unit Geometries for InstancedMesh
  var GEO_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_CYL = new THREE.CylinderGeometry(1, 1, 1, 10);
  var GEO_CYL_X = new THREE.CylinderGeometry(1, 1, 1, 10);
  GEO_CYL_X.rotateZ(Math.PI * 0.5);
  var GEO_BALL_BGA = new THREE.SphereGeometry(0.022, 8, 6);
  var GEO_LENS = new THREE.SphereGeometry(0.032, 8, 6);

  // ===========================================================================
  // 1A. SHELL PART 1: Lower Die-Cast Chassis Base (PCB Cradle + EMI Collar)
  // ===========================================================================
  function buildLowerShell() {
    var group = new THREE.Group();
    group.name = 'OSFP_Lower_DieCast_Shell';

    // 1. Main lower baseplate: X in [-3.82, 2.02], Y in [-0.72, -0.54], Z in [-1.20, 1.20]
    var mainFloor = enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(5.84, 0.180, 2.40, 0.05, -0.720, {
        bevelSize: 0.012, bevelThickness: 0.012, curveSegments: 5
      }),
      MAT.shellMain
    ));
    mainFloor.position.set(-0.90, 0, 0);
    group.add(mainFloor);

    // Front bezel widened baseplate: X in [2.00, 3.45], Y in [-0.72, -0.315], Z in [-1.28, 1.28]
    var bezelBase = enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(1.45, 0.405, 2.56, 0.06, -0.720, {
        bevelSize: 0.014, bevelThickness: 0.014, curveSegments: 5
      }),
      MAT.shellBezel
    ));
    bezelBase.position.set(2.725, 0, 0);
    group.add(bezelBase);

    // Cutaway recessed fiber-management bay step behind MPO cradle: X in [1.98, 2.52], Y in [-0.72, -0.54]
    // (Bezel base starts at X = 2.50 above -0.54; carve clean recess by replacing bezelBase height cleanly)
    // Wait: adjust bezelBase so it ONLY fills below Y = -0.54 for X in [2.00, 2.50], and rises to -0.315 for X in [2.50, 3.45]!
    group.remove(bezelBase);

    var bezelFloor = enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(1.45, 0.180, 2.56, 0.06, -0.720, {
        bevelSize: 0.012, bevelThickness: 0.012, curveSegments: 5
      }),
      MAT.shellBezel
    ));
    bezelFloor.position.set(2.725, 0, 0);
    group.add(bezelFloor);

    // Connector cradle shelf strictly under MPO conn (X in [2.52, 3.45], Y in [-0.54, -0.315])
    group.add(makeBoxMesh(0.93, 0.225, 2.16, MAT.shellCavity, 2.985, -0.4275, 0));

    // Rear protective card-edge overhang lip: X in [-4.52, -3.80], Y in [-0.72, -0.58] (clears bottom gold fingers!)
    var rearLip = enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(0.72, 0.140, 2.26, 0.04, -0.720, {
        bevelSize: 0.012, bevelThickness: 0.012, curveSegments: 4
      }),
      MAT.shellMain
    ));
    rearLip.position.set(-4.16, 0, 0);
    group.add(rearLip);

    // 2. Left & Right Lower Side Walls (with recessed exterior slide-rail channels for pull mechanism!)
    for (var side = -1; side <= 1; side += 2) {
      // Rear & mid solid outer wall: X in [-4.65, 1.06], |Z| in [1.05, 1.20], Y in [-0.54, 0.039]
      var rearWallShape = new THREE.Shape();
      rearWallShape.moveTo(-4.65, -0.54);
      rearWallShape.lineTo(1.06, -0.54);
      rearWallShape.lineTo(1.06, 0.039);
      rearWallShape.lineTo(-4.46, 0.039);
      rearWallShape.lineTo(-4.65, -0.14);
      rearWallShape.closePath();
      group.add(enableShadows(new THREE.Mesh(
        createExtrudedProfileXY(rearWallShape, 0.15, side * 1.125),
        MAT.shellMain
      )));

      // Slide-rail recessed zone backing wall: X in [1.06, 3.45], |Z| in [1.05, 1.15], Y in [-0.54, 0.039]
      // Leaves outer channel |Z| > 1.15 completely open for pull-tab steel slide rails (|Z| in [1.165, 1.245])!
      group.add(makeBoxMesh(2.39, 0.579, 0.10, MAT.shellCavity, 2.255, -0.2505, side * 1.10));

      // Lower guiding rail lip underneath the slide-rail channel: Y in [-0.54, -0.30]
      // Mid section (X in [1.06, 2.00], |Z| in [1.15, 1.20])
      group.add(makeBoxMesh(0.94, 0.240, 0.05, MAT.shellMain, 1.53, -0.420, side * 1.175));
      // Front bezel lower cheek (X in [2.00, 3.45], |Z| in [1.15, 1.28])
      group.add(makeBoxMesh(1.45, 0.240, 0.13, MAT.shellBezel, 2.725, -0.420, side * 1.215));

      // Precision front bezel inner aperture cheek framing MPO conn: X in [2.52, 3.45], |Z| in [1.00, 1.05]
      group.add(makeBoxMesh(0.93, 0.354, 0.05, MAT.shellBezel, 2.985, -0.138, side * 1.025));

      // Internal PCB edge support ledges: X in [-3.78, 1.60], |Z| in [0.94, 1.05], Y in [-0.54, -0.342]
      group.add(makeBoxMesh(5.38, 0.198, 0.11, MAT.shellCavity, -1.09, -0.441, side * 0.995));

      // Machined parting-line tongue lip along top of wall
      group.add(makeBoxMesh(5.50, 0.014, 0.04, MAT.shellFinTop, -1.70, 0.032, side * 1.09));

      // Bottom exterior cage guide rails/skids: Y in [-0.74, -0.72]
      group.add(makeBoxMesh(6.24, 0.020, 0.12, MAT.shellFinTop, -1.26, -0.730, side * 1.04));
    }

    // 3. Internal Machined Floor Stiffening Ribs & Optical Bay Separator (strictly <= -0.485 to clear PCB bottom SMDs)
    var floorRibs = [];
    for (var rx = -3.40; rx <= 1.20; rx += 0.92) {
      floorRibs.push({ x: rx, y: -0.515, z: 0, sx: 0.08, sy: 0.050, sz: 1.84 });
    }
    // Fiber tray low guide divider along Z = 0 in the optical bay (X in [1.70, 2.48], Y in [-0.54, -0.40])
    floorRibs.push({ x: 2.09, y: -0.470, z: 0, sx: 0.78, sy: 0.140, sz: 0.09 });
    // Rear stop wall for MPO connector
    floorRibs.push({ x: 2.50, y: -0.435, z: -0.94, sx: 0.06, sy: 0.210, sz: 0.22 });
    floorRibs.push({ x: 2.50, y: -0.435, z:  0.94, sx: 0.06, sy: 0.210, sz: 0.22 });
    group.add(buildInstanced(GEO_BOX, MAT.shellCavity, floorRibs));

    // 4. Four Corner PCB Support Bosses + Steel Alignment Dowels (pass cleanly through PCB holes!)
    var bosses = [];
    var dowels = [];
    for (var hi = 0; hi < PCB_HOLES.length; hi++) {
      var h = PCB_HOLES[hi];
      bosses.push({ x: h.cx, y: -0.441, z: h.cz, sx: 0.075, sy: 0.198, sz: 0.075 });
      // Alignment pin rises cleanly through the r=0.042 PCB hole up to Y = -0.224
      dowels.push({ x: h.cx, y: -0.283, z: h.cz, sx: 0.030, sy: 0.118, sz: 0.030 });
    }
    group.add(buildInstanced(GEO_CYL, MAT.shellCavity, bosses));
    group.add(buildInstanced(GEO_CYL, MAT.shellFastener, dowels));

    // 5. Underside Countersunk Chassis Screws & Generic Machined Data Plate Recess
    var screws = [
      { x: -3.65, y: -0.718, z: -0.92, sx: 0.075, sy: 0.012, sz: 0.075 },
      { x: -3.65, y: -0.718, z:  0.92, sx: 0.075, sy: 0.012, sz: 0.075 },
      { x:  1.48, y: -0.718, z: -0.92, sx: 0.075, sy: 0.012, sz: 0.075 },
      { x:  1.48, y: -0.718, z:  0.92, sx: 0.075, sy: 0.012, sz: 0.075 },
      { x:  2.95, y: -0.718, z: -0.98, sx: 0.075, sy: 0.012, sz: 0.075 },
      { x:  2.95, y: -0.718, z:  0.98, sx: 0.075, sy: 0.012, sz: 0.075 }
    ];
    group.add(buildInstanced(GEO_CYL, MAT.shellFastener, screws));
    // Subtle recessed bottom identification panel frame (purely geometric, no brand text)
    group.add(makeBoxMesh(2.80, 0.008, 1.32, MAT.shellFinSlot, -1.05, -0.720, 0));

    // 6. Lower Half of Gleaming Beryllium-Copper EMI Spring-Finger Collar (X = 1.96)
    var emiFingers = [];
    for (var ez = -9; ez <= 9; ez++) {
      emiFingers.push({
        x: 1.94,
        y: -0.732,
        z: ez * 0.105,
        sx: 0.22,
        sy: 0.022,
        sz: 0.068,
        rz: 0.08
      });
    }
    for (var es = -1; es <= 1; es += 2) {
      emiFingers.push({ x: 1.94, y: -0.60, z: es * 1.215, sx: 0.22, sy: 0.065, sz: 0.024, ry: es * -0.06 });
      emiFingers.push({ x: 1.94, y: -0.47, z: es * 1.215, sx: 0.22, sy: 0.065, sz: 0.024, ry: es * -0.06 });
      emiFingers.push({ x: 1.94, y: -0.35, z: es * 1.215, sx: 0.22, sy: 0.065, sz: 0.024, ry: es * -0.06 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.shellGasket, emiFingers));

    return group;
  }

  // ===========================================================================
  // 1B. SHELL PART 2: Upper Die-Cast Housing with Integrated Top Cooling Fins
  // ===========================================================================
  function buildUpperShell() {
    var group = new THREE.Group();
    group.name = 'OSFP_Upper_Finned_Shell';

    // 1. Solid Thermal Base Roof Deck: X in [-4.65, 2.02], Y in [0.220, 0.340], Z in [-1.20, 1.20]
    var roofDeck = enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(6.67, 0.120, 2.40, 0.05, CEIL_Y, {
        bevelSize: 0.010, bevelThickness: 0.010, curveSegments: 5
      }),
      MAT.shellMain
    ));
    roofDeck.position.set(-1.315, 0, 0);
    group.add(roofDeck);

    // Contrasting bead-blasted fin-valley thermal floor on top of roof deck
    group.add(makeBoxMesh(6.48, 0.006, 2.12, MAT.shellFinSlot, -1.28, ROOF_Y + 0.002, 0));

    // 2. Upper Side Walls: X in [-4.65, 2.02], |Z| in [1.06, 1.20], Y in [0.041, 0.222]
    for (var side = -1; side <= 1; side += 2) {
      var wallShape = new THREE.Shape();
      wallShape.moveTo(-4.65, 0.12);
      wallShape.lineTo(-4.52, 0.041);
      wallShape.lineTo(2.02, 0.041);
      wallShape.lineTo(2.02, 0.222);
      wallShape.lineTo(-4.65, 0.222);
      wallShape.closePath();
      group.add(enableShadows(new THREE.Mesh(
        createExtrudedProfileXY(wallShape, 0.14, side * 1.13),
        MAT.shellMain
      )));

      // Front bezel upper side cheeks: X in [2.00, 3.45], Y in [0.041, 0.56], |Z| in [1.00, 1.28]
      var cheekShape = new THREE.Shape();
      cheekShape.moveTo(2.00, 0.041);
      cheekShape.lineTo(3.45, 0.041);
      cheekShape.lineTo(3.45, 0.50);
      cheekShape.lineTo(3.36, 0.57);
      cheekShape.lineTo(2.00, 0.57);
      cheekShape.closePath();
      group.add(enableShadows(new THREE.Mesh(
        createExtrudedProfileXY(cheekShape, 0.28, side * 1.14),
        MAT.shellBezel
      )));
    }

    // 3. Front Bezel Upper Hood Roof (over MPO connector aperture Y = 0.215..0.57): X in [2.00, 3.45]
    var hoodShape = new THREE.Shape();
    hoodShape.moveTo(2.00, 0.215);
    hoodShape.lineTo(3.45, 0.215);
    hoodShape.lineTo(3.45, 0.50);
    hoodShape.lineTo(3.36, 0.57);
    hoodShape.lineTo(2.00, 0.57);
    hoodShape.closePath();
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedProfileXY(hoodShape, 2.04, 0),
      MAT.shellBezel
    )));
    // Recessed brushed identification bevel bay on top of front hood (generic geometry, no text/logo)
    group.add(makeBoxMesh(1.06, 0.012, 1.88, MAT.shellFinTop, 2.68, 0.574, 0));
    group.add(makeBoxMesh(0.92, 0.008, 1.72, MAT.shellFinSlot, 2.68, 0.580, 0));

    // 4. Integrated Top Riding Heatsink (RHS) Longitudinal Cooling Fins (9 Fins: 2 Outer Guide Rails + 7 Inner Fins)
    // Outer protective guide-rail fins at Z = +/- 1.09 (continuous crest with front cage-lead chamfer)
    var outerFinShape = new THREE.Shape();
    outerFinShape.moveTo(-4.58, ROOF_Y);
    outerFinShape.lineTo(2.00, ROOF_Y);
    outerFinShape.lineTo(2.00, 0.57);
    outerFinShape.lineTo(1.76, FIN_TOP_Y);
    outerFinShape.lineTo(-4.18, FIN_TOP_Y);
    outerFinShape.lineTo(-4.58, 0.50);
    outerFinShape.closePath();

    var outerFinGeoL = createExtrudedProfileXY(outerFinShape, 0.14, -1.09, {
      bevelSize: 0.008, bevelThickness: 0.008
    });
    var outerFinGeoR = createExtrudedProfileXY(outerFinShape, 0.14, 1.09, {
      bevelSize: 0.008, bevelThickness: 0.008
    });
    group.add(enableShadows(new THREE.Mesh(outerFinGeoL, MAT.shellMain)));
    group.add(enableShadows(new THREE.Mesh(outerFinGeoR, MAT.shellMain)));

    // 7 Inner High-Efficiency Longitudinal Airflow Fins with Transverse Thermal/Airflow Relief Notches
    var innerFinShape = new THREE.Shape();
    innerFinShape.moveTo(-4.52, ROOF_Y);
    innerFinShape.lineTo(1.98, ROOF_Y);
    innerFinShape.lineTo(1.98, 0.56);
    innerFinShape.lineTo(1.74, FIN_TOP_Y);
    // Transverse slot #1
    innerFinShape.lineTo(0.28, FIN_TOP_Y);
    innerFinShape.lineTo(0.24, 0.62);
    innerFinShape.lineTo(0.14, 0.62);
    innerFinShape.lineTo(0.10, FIN_TOP_Y);
    // Transverse slot #2
    innerFinShape.lineTo(-1.86, FIN_TOP_Y);
    innerFinShape.lineTo(-1.90, 0.62);
    innerFinShape.lineTo(-2.00, 0.62);
    innerFinShape.lineTo(-2.04, FIN_TOP_Y);
    // Rear aerodynamic intake slope
    innerFinShape.lineTo(-4.14, FIN_TOP_Y);
    innerFinShape.lineTo(-4.52, 0.48);
    innerFinShape.closePath();

    var innerFinBaseGeo = createExtrudedProfileXY(innerFinShape, 0.076, 0, {
      bevelSize: 0.006, bevelThickness: 0.006
    });
    var innerFinZs = [-0.81, -0.54, -0.27, 0.0, 0.27, 0.54, 0.81];
    var finCapItems = [];

    for (var fi = 0; fi < innerFinZs.length; fi++) {
      var fz = innerFinZs[fi];
      var fm = enableShadows(new THREE.Mesh(innerFinBaseGeo, MAT.shellMain));
      fm.position.z = fz;
      group.add(fm);

      // Bright brushed metallic fin-crest highlight caps (3 segments between the 2 slots)
      finCapItems.push({ x: -3.09, y: FIN_TOP_Y + 0.004, z: fz, sx: 2.06, sy: 0.008, sz: 0.068 });
      finCapItems.push({ x: -0.88, y: FIN_TOP_Y + 0.004, z: fz, sx: 1.92, sy: 0.008, sz: 0.068 });
      finCapItems.push({ x:  1.01, y: FIN_TOP_Y + 0.004, z: fz, sx: 1.42, sy: 0.008, sz: 0.068 });
    }
    // Outer rail brushed top caps
    finCapItems.push({ x: -1.21, y: FIN_TOP_Y + 0.004, z: -1.09, sx: 5.88, sy: 0.008, sz: 0.122 });
    finCapItems.push({ x: -1.21, y: FIN_TOP_Y + 0.004, z:  1.09, sx: 5.88, sy: 0.008, sz: 0.122 });
    group.add(buildInstanced(GEO_BOX, MAT.shellFinTop, finCapItems));

    // 5. Underside Machined Thermal Pedestals (precisely mate with all 4 TIM pads!)
    // Pedestal 1: DSP thermal boss: Y in [0.038, 0.220]
    group.add(makeBoxMesh(1.24, 0.182, 1.24, MAT.shellCavity, DSP_CX, 0.129, DSP_CZ));
    group.add(makeBoxMesh(1.18, 0.008, 1.18, MAT.shellFinTop, DSP_CX, 0.042, DSP_CZ));

    // Pedestal 2: Driver thermal boss: Y in [0.017, 0.220]
    group.add(makeBoxMesh(0.74, 0.203, 0.78, MAT.shellCavity, DRV_CX, 0.1185, DRV_CZ));
    group.add(makeBoxMesh(0.68, 0.008, 0.72, MAT.shellFinTop, DRV_CX, 0.021, DRV_CZ));

    // Pedestal 3: TIA thermal boss: Y in [0.017, 0.220]
    group.add(makeBoxMesh(0.68, 0.203, 0.76, MAT.shellCavity, TIA_CX, 0.1185, TIA_CZ));
    group.add(makeBoxMesh(0.62, 0.008, 0.70, MAT.shellFinTop, TIA_CX, 0.021, TIA_CZ));

    // Pedestal 4: TX Optical Engine laser heat-spreader boss: Y in [0.195, 0.220]
    group.add(makeBoxMesh(1.10, 0.025, 0.76, MAT.shellCavity, 0.76, 0.2075, -0.51));
    group.add(makeBoxMesh(1.04, 0.006, 0.70, MAT.shellFinTop, 0.76, 0.198, -0.51));

    // Internal EMI partition rib separating digital DSP bay from analog Driver/TIA bay (clears PCB traces)
    group.add(makeBoxMesh(0.06, 0.140, 2.08, MAT.shellCavity, -1.04, 0.150, 0));
    // Internal TX/RX isolation rib descending slightly between Driver and TIA pedestals
    group.add(makeBoxMesh(0.78, 0.160, 0.06, MAT.shellCavity, -0.48, 0.140, 0));

    // 6. Upper Half of Gleaming Beryllium-Copper EMI Spring-Finger Collar (X = 1.96)
    var emiTop = [];
    for (var es = -1; es <= 1; es += 2) {
      emiTop.push({ x: 1.94, y: 0.10, z: es * 1.215, sx: 0.22, sy: 0.065, sz: 0.024, ry: es * -0.06 });
      emiTop.push({ x: 1.94, y: 0.22, z: es * 1.215, sx: 0.22, sy: 0.065, sz: 0.024, ry: es * -0.06 });
      emiTop.push({ x: 1.94, y: 0.35, z: es * 1.215, sx: 0.22, sy: 0.065, sz: 0.024, ry: es * -0.06 });
      emiTop.push({ x: 1.94, y: 0.48, z: es * 1.215, sx: 0.22, sy: 0.065, sz: 0.024, ry: es * -0.06 });
    }
    // Top EMI spring tabs sitting in the valley gaps between cooling fins near X = 1.98
    var valleyZs = [-0.95, -0.675, -0.405, -0.135, 0.135, 0.405, 0.675, 0.95];
    for (var vi = 0; vi < valleyZs.length; vi++) {
      emiTop.push({ x: 1.96, y: 0.568, z: valleyZs[vi], sx: 0.14, sy: 0.024, sz: 0.14, rz: -0.10 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.shellGasket, emiTop));

    return group;
  }

  // ===========================================================================
  // 2. PCB: Multi-Layer High-Speed Board + 60 Gold Fingers + Passives + Power
  // ===========================================================================
  function createPcbLayerGeometry(yBottom, h, inset) {
    var ins = inset || 0;
    // CCW T-notched OSFP PCB shape in (world X, -world Z)
    var xRear = -4.85 + ins;
    var xShoulder0 = -3.88;
    var xShoulder1 = -3.82;
    var xFront = 1.62 - ins;
    var zTongue = 0.94 - ins;
    var zMain = 1.02 - ins;
    var cRear = 0.06;
    var rFront = 0.05;

    var shape = new THREE.Shape();
    shape.moveTo(xRear + cRear, -zTongue);
    shape.lineTo(xShoulder0, -zTongue);
    shape.lineTo(xShoulder1, -zMain);
    shape.lineTo(xFront - rFront, -zMain);
    shape.quadraticCurveTo(xFront, -zMain, xFront, -zMain + rFront);
    shape.lineTo(xFront, zMain - rFront);
    shape.quadraticCurveTo(xFront, zMain, xFront - rFront, zMain);
    shape.lineTo(xShoulder1, zMain);
    shape.lineTo(xShoulder0, zTongue);
    shape.lineTo(xRear + cRear, zTongue);
    shape.lineTo(xRear, zTongue - cRear);
    shape.lineTo(xRear, -zTongue + cRear);
    shape.closePath();

    // 4 real circular mounting holes for lower shell alignment dowels
    for (var i = 0; i < PCB_HOLES.length; i++) {
      shape.holes.push(createCircleHolePath(PCB_HOLES[i].cx, -PCB_HOLES[i].cz, PCB_HOLES[i].r));
    }

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: h,
      bevelEnabled: false,
      curveSegments: 6
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBottom, 0);
    return geo;
  }

  function buildPcb() {
    var group = new THREE.Group();
    group.name = 'OSFP_HighSpeed_PCB';

    // 1. Multi-layer PCB laminate stack (Y in [-0.340, -0.220], visible edge copper planes!)
    group.add(enableShadows(new THREE.Mesh(createPcbLayerGeometry(-0.340, 0.014, 0.000), MAT.pcbMask)));
    group.add(enableShadows(new THREE.Mesh(createPcbLayerGeometry(-0.326, 0.032, 0.005), MAT.pcbBuildup)));
    group.add(enableShadows(new THREE.Mesh(createPcbLayerGeometry(-0.314, 0.005, 0.001), MAT.pcbCopper)));
    group.add(enableShadows(new THREE.Mesh(createPcbLayerGeometry(-0.294, 0.028, 0.000), MAT.pcbCore)));
    group.add(enableShadows(new THREE.Mesh(createPcbLayerGeometry(-0.266, 0.032, 0.005), MAT.pcbBuildup)));
    group.add(enableShadows(new THREE.Mesh(createPcbLayerGeometry(-0.250, 0.005, 0.001), MAT.pcbCopper)));
    group.add(enableShadows(new THREE.Mesh(createPcbLayerGeometry(-0.234, 0.014, 0.000), MAT.pcbMask)));

    // 2. 60-Pin OSFP Dual-Sided Gold Fingers (30 Top + 30 Bottom, staggered GND/Signal lengths!)
    var goldFingers = [];
    var fingerVias = [];
    var numPins = 30;
    var spanZ = 1.72;
    var pitchZ = spanZ / (numPins - 1);

    for (var p = 0; p < numPins; p++) {
      var pz = -spanZ * 0.5 + p * pitchZ;
      // Every 3rd pin is a longer first-mate Ground pin (authentic OSFP MSA card-edge sequencing)
      var isGnd = (p % 3 === 0);
      var fLen = isGnd ? 0.80 : 0.72;
      var xEnd = -3.96;
      var xCenter = xEnd - fLen * 0.5;

      // Top gold finger (Y = -0.217)
      goldFingers.push({ x: xCenter, y: -0.217, z: pz, sx: fLen, sy: 0.006, sz: 0.036 });
      // Bottom gold finger (Y = -0.343)
      goldFingers.push({ x: xCenter, y: -0.343, z: pz, sx: fLen, sy: 0.006, sz: 0.036 });

      // Plated through-hole transition vias right behind the gold fingers
      fingerVias.push({ x: -3.87, y: -0.218, z: pz, sx: 0.018, sy: 0.005, sz: 0.018 });
      fingerVias.push({ x: -3.87, y: -0.342, z: pz, sx: 0.018, sy: 0.005, sz: 0.018 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.pcbGold, goldFingers));
    group.add(buildInstanced(GEO_CYL, MAT.pcbGold, fingerVias));

    // Gold mounting annular pads around the 4 corner dowel holes
    var holeRings = [];
    for (var hi = 0; hi < PCB_HOLES.length; hi++) {
      var hl = PCB_HOLES[hi];
      holeRings.push({ x: hl.cx, y: -0.2185, z: hl.cz, sx: 0.068, sy: 0.003, sz: 0.068 });
      holeRings.push({ x: hl.cx, y: -0.3415, z: hl.cz, sx: 0.068, sy: 0.003, sz: 0.068 });
    }
    group.add(buildInstanced(GEO_CYL, MAT.pcbGold, holeRings));

    // 3. Exposed Landing Pad Matrices (Revealed when DSP, Driver, TIA, Engine, ROSA lift!)
    var landingPads = [];
    // DSP BGA landing pad grid (15 x 15)
    for (var bx = -7; bx <= 7; bx++) {
      for (var bz = -7; bz <= 7; bz++) {
        landingPads.push({
          x: DSP_CX + bx * 0.092,
          y: -0.2185,
          z: DSP_CZ + bz * 0.092,
          sx: 0.024,
          sy: 0.003,
          sz: 0.024
        });
      }
    }
    // Thermal via grids under TX Optical Engine and ROSA
    for (var ex = 0; ex < 8; ex++) {
      for (var ez = 0; ez < 5; ez++) {
        landingPads.push({
          x: 0.30 + ex * 0.135,
          y: -0.2185,
          z: -0.78 + ez * 0.135,
          sx: 0.026,
          sy: 0.003,
          sz: 0.026
        });
        landingPads.push({
          x: 0.30 + ex * 0.135,
          y: -0.2185,
          z: 0.24 + ez * 0.135,
          sx: 0.026,
          sy: 0.003,
          sz: 0.026
        });
      }
    }
    // Grounded RF isolation via fence down the TX/RX center line (Z = 0)
    for (var vx = -0.96; vx <= 1.48; vx += 0.11) {
      landingPads.push({ x: vx, y: -0.218, z: 0.00, sx: 0.020, sy: 0.004, sz: 0.020 });
    }
    group.add(buildInstanced(GEO_CYL, MAT.pcbGold, landingPads));

    // 4. High-Speed Differential Copper Traces, Ground Strips & Thermal Pads
    var traces = [];
    // Host SerDes bus traces: Gold fingers (-3.85) -> DSP rear (-2.84)
    for (var s = -7; s <= 7; s++) {
      var sz = s * 0.095;
      traces.push({ x: -3.34, y: -0.218, z: sz, sx: 1.00, sy: 0.003, sz: 0.020 });
    }
    // DSP front (-1.26) -> Driver (-0.85) & TIA (-0.82) differential lines (8 TX + 8 RX)
    for (var dl = 0; dl < 8; dl++) {
      var tzTx = -0.80 + dl * 0.088;
      var tzRx =  0.18 + dl * 0.088;
      traces.push({ x: -1.06, y: -0.218, z: tzTx, sx: 0.42, sy: 0.003, sz: 0.020 });
      traces.push({ x: -1.04, y: -0.218, z: tzRx, sx: 0.44, sy: 0.003, sz: 0.020 });
    }
    // Coplanar RF launch traces: Driver (-0.11) -> Engine (+0.14) and TIA (-0.14) -> ROSA (+0.14)
    for (var rf = 0; rf < 8; rf++) {
      var rzTx = -0.80 + rf * 0.086;
      var rzRx =  0.20 + rf * 0.086;
      traces.push({ x: 0.02, y: -0.2175, z: rzTx, sx: 0.28, sy: 0.004, sz: 0.024 });
      traces.push({ x: 0.00, y: -0.2175, z: rzRx, sx: 0.30, sy: 0.004, sz: 0.024 });
    }
    // Central TX/RX copper isolation rail along Z = 0
    traces.push({ x: 0.26, y: -0.218, z: 0.00, sx: 2.52, sy: 0.003, sz: 0.056 });
    // Thermal landing pads under Driver & TIA
    traces.push({ x: DRV_CX, y: -0.2185, z: DRV_CZ, sx: 0.60, sy: 0.003, sz: 0.64 });
    traces.push({ x: TIA_CX, y: -0.2185, z: TIA_CZ, sx: 0.54, sy: 0.003, sz: 0.62 });
    // Perimeter power rails flanking DSP
    traces.push({ x: DSP_CX, y: -0.218, z: -0.96, sx: 1.66, sy: 0.003, sz: 0.036 });
    traces.push({ x: DSP_CX, y: -0.218, z:  0.96, sx: 1.66, sy: 0.003, sz: 0.036 });
    group.add(buildInstanced(GEO_BOX, MAT.pcbCopper, traces));

    // 5. Rear Power Management & Control Stage (X in [-3.72, -2.96], clears DSP at -2.83)
    // Shielded DC-DC power inductors
    var inductors = [
      { x: -3.22, y: -0.172, z: -0.76, sx: 0.26, sy: 0.094, sz: 0.26 },
      { x: -3.22, y: -0.172, z:  0.76, sx: 0.26, sy: 0.094, sz: 0.26 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.pcbInductor, inductors));

    // Auxiliary ICs (Buck controllers, management MCU, EEPROM) on top & bottom
    var auxIcs = [
      { x: -3.56, y: -0.194, z: -0.46, sx: 0.24, sy: 0.050, sz: 0.24 },
      { x: -3.56, y: -0.194, z:  0.46, sx: 0.24, sy: 0.050, sz: 0.24 },
      { x: -3.22, y: -0.198, z:  0.00, sx: 0.28, sy: 0.044, sz: 0.34 },
      // Underside PMIC & NVM ICs (Y in [-0.39, -0.34], clears shell floor at -0.54!)
      { x: -3.30, y: -0.366, z: -0.48, sx: 0.34, sy: 0.052, sz: 0.34 },
      { x: -3.30, y: -0.366, z:  0.48, sx: 0.34, sy: 0.052, sz: 0.34 },
      { x: -0.50, y: -0.364, z:  0.00, sx: 0.38, sy: 0.048, sz: 0.44 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.pcbIcBody, auxIcs));

    // Metallic SMD Crystal Oscillator near MCU
    group.add(makeBoxMesh(0.20, 0.048, 0.14, MAT.rfShield, -3.56, -0.196, 0.00));

    // 6. Top & Bottom Surface-Mount MLCC Decoupling & AC-Coupling Capacitor Banks
    var mlccBodies = [];
    var mlccFine = [];
    var mlccCaps = [];

    function pushMlcc(x, yTopSurf, dirY, z, lenX, lenZ, h, isFine) {
      var cy = yTopSurf + dirY * (h * 0.5 + 0.001);
      var capW = lenX * 0.24;
      var bodyW = lenX - capW * 2;
      (isFine ? mlccFine : mlccBodies).push({ x: x, y: cy, z: z, sx: bodyW, sy: h, sz: lenZ });
      mlccCaps.push({ x: x - (bodyW + capW) * 0.5, y: cy, z: z, sx: capW, sy: h * 1.03, sz: lenZ * 1.04 });
      mlccCaps.push({ x: x + (bodyW + capW) * 0.5, y: cy, z: z, sx: capW, sy: h * 1.03, sz: lenZ * 1.04 });
    }

    // Top-side decoupling strips flanking DSP (Z = +/- 0.89)
    for (var ds = -1; ds <= 1; ds += 2) {
      for (var di = -5; di <= 5; di++) {
        pushMlcc(DSP_CX + di * 0.135, PCB_Y1, 1, ds * 0.89, 0.090, 0.050, 0.038, false);
      }
    }
    // Top-side fine 0201 AC-coupling caps between DSP and Driver/TIA (X = -1.06)
    for (var ac = 0; ac < 8; ac++) {
      pushMlcc(-1.06, PCB_Y1, 1, -0.80 + ac * 0.088, 0.064, 0.034, 0.026, true);
      pushMlcc(-1.04, PCB_Y1, 1,  0.18 + ac * 0.088, 0.064, 0.034, 0.026, true);
    }
    // Top-side power bulk decoupling caps near inductors
    for (var pc = -3; pc <= 3; pc++) {
      pushMlcc(-2.96, PCB_Y1, 1, pc * 0.24, 0.105, 0.060, 0.044, false);
    }

    // Bottom-side dense decoupling MLCC array underneath DSP & front optical stage
    for (var ux = -4; ux <= 4; ux++) {
      for (var uz = -3; uz <= 3; uz++) {
        pushMlcc(DSP_CX + ux * 0.165, PCB_Y0, -1, uz * 0.21, 0.095, 0.056, 0.042, false);
      }
    }
    // Bottom-side AC-coupling row behind gold fingers
    for (var ba = -7; ba <= 7; ba++) {
      pushMlcc(-3.72, PCB_Y0, -1, ba * 0.105, 0.072, 0.038, 0.030, true);
    }
    // Bottom-side optical-power bypass caps under Engine/ROSA
    for (var ox = 0; ox < 5; ox++) {
      for (var oz = -2; oz <= 2; oz++) {
        if (oz === 0) continue;
        pushMlcc(0.32 + ox * 0.24, PCB_Y0, -1, oz * 0.34, 0.105, 0.058, 0.042, false);
      }
    }

    group.add(buildInstanced(GEO_BOX, MAT.pcbMlcc, mlccBodies));
    group.add(buildInstanced(GEO_BOX, MAT.pcbMlccFine, mlccFine));
    group.add(buildInstanced(GEO_BOX, MAT.pcbSolder, mlccCaps));

    return group;
  }

  // ===========================================================================
  // 3. DSP: Large Square PAM4 Digital Signal Processing Chip (FCBGA Bare-Die)
  // ===========================================================================
  function buildDsp() {
    var group = new THREE.Group();
    group.name = 'PAM4_DSP_Chip';
    group.position.set(DSP_CX, 0, DSP_CZ);

    var PKG_W = 1.56;
    var DIE_W = 1.14;

    // 1. Bottom BGA Solder Ball Array (15 x 15 = 225 balls): Y in [-0.218, -0.184]
    var balls = [];
    for (var ix = -7; ix <= 7; ix++) {
      for (var iz = -7; iz <= 7; iz++) {
        balls.push({ x: ix * 0.092, y: -0.201, z: iz * 0.092, sx: 1.0, sy: 0.80, sz: 1.0 });
      }
    }
    group.add(buildInstanced(GEO_BALL_BGA, MAT.pcbSolder, balls));

    // 2. Square Multi-Layer ABF BGA Package Substrate: Y in [-0.184, -0.124]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PKG_W, 0.060, PKG_W, 0.045, -0.184, {
        bevelSize: 0.008, bevelThickness: 0.006, pin1Chamfer: 0.14, curveSegments: 5
      }),
      MAT.dspSub
    )));
    // Mid-plane copper edge band on package substrate
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PKG_W + 0.004, 0.006, PKG_W + 0.004, 0.045, -0.156, {
        pin1Chamfer: 0.14, curveSegments: 5
      }),
      MAT.pcbCopper
    )));

    // Pin-1 Gold Orientation Triangle on front-left substrate corner
    var pinShape = new THREE.Shape();
    pinShape.moveTo(0, 0);
    pinShape.lineTo(0.11, 0);
    pinShape.lineTo(0, 0.11);
    pinShape.closePath();
    var pinGeo = new THREE.ExtrudeGeometry(pinShape, { depth: 0.004, bevelEnabled: false });
    pinGeo.rotateX(-Math.PI * 0.5);
    var pinMesh = enableShadows(new THREE.Mesh(pinGeo, MAT.pcbGold));
    pinMesh.position.set(-PKG_W * 0.5 + 0.04, -0.123, PKG_W * 0.5 - 0.04);
    group.add(pinMesh);

    // 3. Package-Top Perimeter 01005 Decoupling MLCC Ring (28 micro-caps around bare die)
    var capBodies = [];
    var capEnds = [];
    for (var s = -1; s <= 1; s += 2) {
      for (var c = -3; c <= 3; c++) {
        // Along +/- Z shelves
        var cx = c * 0.165;
        var cz = s * 0.69;
        capBodies.push({ x: cx, y: -0.111, z: cz, sx: 0.052, sy: 0.024, sz: 0.044 });
        capEnds.push({ x: cx - 0.036, y: -0.111, z: cz, sx: 0.020, sy: 0.025, sz: 0.046 });
        capEnds.push({ x: cx + 0.036, y: -0.111, z: cz, sx: 0.020, sy: 0.025, sz: 0.046 });

        // Along +/- X shelves
        var rx = s * 0.69;
        var rz = c * 0.165;
        capBodies.push({ x: rx, y: -0.111, z: rz, sx: 0.044, sy: 0.024, sz: 0.052 });
        capEnds.push({ x: rx, y: -0.111, z: rz - 0.036, sx: 0.046, sy: 0.025, sz: 0.020 });
        capEnds.push({ x: rx, y: -0.111, z: rz + 0.036, sx: 0.046, sy: 0.025, sz: 0.020 });
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.pcbMlccFine, capBodies));
    group.add(buildInstanced(GEO_BOX, MAT.pcbSolder, capEnds));

    // 4. Capillary Epoxy Underfill Fillet: Y in [-0.124, -0.108]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(DIE_W + 0.06, 0.016, DIE_W + 0.06, 0.022, -0.124, {
        bevelSize: 0.005, bevelThickness: 0.005, curveSegments: 4
      }),
      MAT.dspUnderfill
    )));

    // 5. Bare Flip-Chip PAM4 DSP Silicon Die: Y in [-0.122, -0.058] (top relief reaches -0.056)
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(DIE_W, 0.064, DIE_W, 0.018, -0.122, {
        bevelSize: 0.007, bevelThickness: 0.006, curveSegments: 4
      }),
      MAT.dspDie
    )));

    // Top Silicon Architectural Micro-Relief (Seal Ring + Host/Line SerDes PHYs + 4x4 DSP Core Array)
    var yRel = -0.057;
    var sealParts = [
      { x: 0, y: yRel, z: -DIE_W * 0.5 + 0.03, sx: DIE_W - 0.04, sy: 0.003, sz: 0.020 },
      { x: 0, y: yRel, z:  DIE_W * 0.5 - 0.03, sx: DIE_W - 0.04, sy: 0.003, sz: 0.020 },
      { x: -DIE_W * 0.5 + 0.03, y: yRel, z: 0, sx: 0.020, sy: 0.003, sz: DIE_W - 0.04 },
      { x:  DIE_W * 0.5 - 0.03, y: yRel, z: 0, sx: 0.020, sy: 0.003, sz: DIE_W - 0.04 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.dspSeal, sealParts));

    // Rear (-X) 8-Lane Host SerDes PHY + Front (+X) 8-Lane Line ADC/DAC PHY strips
    var phyTiles = [];
    for (var lane = 0; lane < 8; lane++) {
      var lz = -0.43 + lane * (0.86 / 7);
      phyTiles.push({ x: -0.43, y: yRel, z: lz, sx: 0.16, sy: 0.0035, sz: 0.088 });
      phyTiles.push({ x:  0.43, y: yRel, z: lz, sx: 0.16, sy: 0.0035, sz: 0.088 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.dspBlockPhy, phyTiles));

    // Central 4 x 4 DSP Equalizer / FEC / Gearbox Logic Macro-Blocks
    var coreTiles = [];
    for (var gx = -1.5; gx <= 1.5; gx += 1.0) {
      for (var gz = -1.5; gz <= 1.5; gz += 1.0) {
        coreTiles.push({ x: gx * 0.155, y: yRel, z: gz * 0.225, sx: 0.125, sy: 0.0035, sz: 0.185 });
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.dspBlockCore, coreTiles));

    return group;
  }

  // ===========================================================================
  // 4. DRIVER: 8-Channel TX Linear Modulator Driver IC (TX -Z Side)
  // ===========================================================================
  function buildDriver() {
    var group = new THREE.Group();
    group.name = 'TX_Modulator_Driver_IC';
    group.position.set(DRV_CX, 0, DRV_CZ);

    var W = 0.74;
    var D = 0.78;

    // 1. Underside QFN/LGA Gold Perimeter Contact Leads + Central Thermal Slug: Y in [-0.219, -0.204]
    group.add(makeBoxMesh(0.46, 0.014, 0.52, MAT.pcbCopper, 0, -0.212, 0));
    var leads = [];
    for (var i = 0; i < 10; i++) {
      var lz = -0.32 + i * (0.64 / 9);
      leads.push({ x: -W * 0.5 + 0.04, y: -0.212, z: lz, sx: 0.068, sy: 0.014, sz: 0.036 });
      leads.push({ x:  W * 0.5 - 0.04, y: -0.212, z: lz, sx: 0.068, sy: 0.014, sz: 0.036 });
    }
    for (var j = -2; j <= 2; j++) {
      leads.push({ x: j * 0.12, y: -0.212, z: -D * 0.5 + 0.04, sx: 0.044, sy: 0.014, sz: 0.068 });
      leads.push({ x: j * 0.12, y: -0.212, z:  D * 0.5 - 0.04, sx: 0.044, sy: 0.014, sz: 0.068 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.pcbGold, leads));

    // 2. High-Frequency Ceramic/Organic RF Carrier Substrate: Y in [-0.204, -0.156]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(W, 0.048, D, 0.025, -0.204, {
        bevelSize: 0.005, bevelThickness: 0.005, curveSegments: 4
      }),
      MAT.rfSubstrate
    )));

    // 3. Exposed SiGe/InP 8-Channel Linear Modulator Driver Die: Y in [-0.156, -0.097]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(0.52, 0.059, 0.62, 0.014, -0.156, {
        bevelSize: 0.005, bevelThickness: 0.004, curveSegments: 4
      }),
      MAT.driverDie
    )));

    // 8 Parallel High-Swing Output Amplifier Stages on Die Top + Coplanar Gold RF Launch Pads
    var stages = [];
    var rfPads = [];
    for (var ch = 0; ch < 8; ch++) {
      var cz = -0.25 + ch * (0.50 / 7);
      stages.push({ x: -0.04, y: -0.096, z: cz, sx: 0.34, sy: 0.003, sz: 0.046 });
      // Input & output gold RF launch traces on carrier shelves
      rfPads.push({ x: -0.315, y: -0.153, z: cz, sx: 0.09, sy: 0.005, sz: 0.026 });
      rfPads.push({ x:  0.315, y: -0.153, z: cz, sx: 0.09, sy: 0.005, sz: 0.026 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.driverStage, stages));
    group.add(buildInstanced(GEO_BOX, MAT.pcbGold, rfPads));

    // Metallic RF Shield Guard Rails along North & South edges of driver carrier
    group.add(makeBoxMesh(0.58, 0.036, 0.032, MAT.rfShield, 0, -0.138, -0.355));
    group.add(makeBoxMesh(0.58, 0.036, 0.032, MAT.rfShield, 0, -0.138,  0.355));

    return group;
  }

  // ===========================================================================
  // 5. TIA: 8-Channel RX Linear Transimpedance Amplifier IC (RX +Z Side)
  // ===========================================================================
  function buildTia() {
    var group = new THREE.Group();
    group.name = 'RX_TIA_Chip';
    group.position.set(TIA_CX, 0, TIA_CZ);

    var W = 0.68;
    var D = 0.76;

    // 1. Underside LGA Gold Contact Array + Ground Slug: Y in [-0.219, -0.204]
    group.add(makeBoxMesh(0.42, 0.014, 0.50, MAT.pcbCopper, 0, -0.212, 0));
    var leads = [];
    for (var i = 0; i < 10; i++) {
      var lz = -0.31 + i * (0.62 / 9);
      leads.push({ x: -W * 0.5 + 0.038, y: -0.212, z: lz, sx: 0.064, sy: 0.014, sz: 0.034 });
      leads.push({ x:  W * 0.5 - 0.038, y: -0.212, z: lz, sx: 0.064, sy: 0.014, sz: 0.034 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.pcbGold, leads));

    // 2. High-Frequency Ceramic RF Interposer Carrier: Y in [-0.204, -0.158]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(W, 0.046, D, 0.024, -0.204, {
        bevelSize: 0.005, bevelThickness: 0.005, curveSegments: 4
      }),
      MAT.rfSubstrate
    )));

    // 3. Exposed Low-Noise 8-Channel TIA Silicon/SiGe Die: Y in [-0.158, -0.099]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(0.48, 0.059, 0.60, 0.014, -0.158, {
        bevelSize: 0.005, bevelThickness: 0.004, curveSegments: 4
      }),
      MAT.tiaDie
    )));

    // 8 Low-Noise Transimpedance Gain Channels + Central AGC Spine + Gold Bond-Pad Rows
    var channels = [];
    var pads = [];
    for (var ch = 0; ch < 8; ch++) {
      var cz = -0.245 + ch * (0.49 / 7);
      channels.push({ x: 0.02, y: -0.098, z: cz, sx: 0.30, sy: 0.003, sz: 0.042 });
      pads.push({ x: -0.29, y: -0.155, z: cz, sx: 0.08, sy: 0.005, sz: 0.024 });
      pads.push({ x:  0.29, y: -0.155, z: cz, sx: 0.08, sy: 0.005, sz: 0.024 });
    }
    channels.push({ x: -0.16, y: -0.098, z: 0, sx: 0.06, sy: 0.003, sz: 0.52 });
    group.add(buildInstanced(GEO_BOX, MAT.tiaStage, channels));
    group.add(buildInstanced(GEO_BOX, MAT.pcbGold, pads));

    // Precision Perimeter Shield Rim & Corner Bypass Micro-Caps
    group.add(makeBoxMesh(0.52, 0.034, 0.030, MAT.rfShield, 0, -0.140, -0.345));
    group.add(makeBoxMesh(0.52, 0.034, 0.030, MAT.rfShield, 0, -0.140,  0.345));

    return group;
  }

  // ===========================================================================
  // 6. ENGINE: TX Optical Engine Sub-Module (Laser Bank + SiPh Modulator + FAU)
  // ===========================================================================
  function buildTxEngine() {
    var group = new THREE.Group();
    group.name = 'TX_Optical_Engine';
    group.position.set(ENG_CX, 0, ENG_CZ);
    // Local X spans [-0.67, +0.67] (world [0.14, 1.48]); Local Z spans [-0.43, +0.43] (world [-0.94, -0.08])

    // 1. Gold-Plated CuW Optical Bench Baseplate: Y in [-0.218, -0.154]
    var bench = enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(1.16, 0.064, 0.84, 0.03, -0.218, {
        bevelSize: 0.006, bevelThickness: 0.006, curveSegments: 4
      }),
      MAT.optGoldBench
    ));
    bench.position.x = -0.04;
    group.add(bench);

    // 2. Rear White Alumina Ceramic RF Coplanar Feedthrough Shelf: local X in [-0.67, -0.45]
    group.add(makeBoxMesh(0.22, 0.072, 0.72, MAT.optCeramic, -0.56, -0.150, 0));
    var rfLines = [];
    for (var rl = 0; rl < 8; rl++) {
      var lz = -0.28 + rl * (0.56 / 7);
      rfLines.push({ x: -0.56, y: -0.112, z: lz, sx: 0.21, sy: 0.006, sz: 0.026 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.pcbGold, rfLines));

    // 3. 4-Laser CW/DFB Diode Bank + Micro-Collimating Lenses + Isolator Cubes (local X in [-0.42, -0.12])
    var laserSubmounts = [];
    var laserRidges = [];
    var isolators = [];
    var lenses = [];
    for (var li = 0; li < 4; li++) {
      var lcz = -0.27 + li * 0.18;
      // Copper-gold laser thermal submount
      laserSubmounts.push({ x: -0.32, y: -0.112, z: lcz, sx: 0.19, sy: 0.084, sz: 0.125 });
      // Laser diode active bar on top of submount
      laserRidges.push({ x: -0.32, y: -0.064, z: lcz, sx: 0.15, sy: 0.016, sz: 0.036 });
      // Micro ball collimating lens in front of each laser
      lenses.push({ x: -0.19, y: -0.064, z: lcz, sx: 0.92, sy: 0.92, sz: 0.92 });
      // Optical Faraday isolator glass cube
      isolators.push({ x: -0.11, y: -0.090, z: lcz, sx: 0.08, sy: 0.095, sz: 0.095 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.optLaserMount, laserSubmounts));
    group.add(buildInstanced(GEO_BOX, MAT.pcbGold, laserRidges));
    group.add(buildInstanced(GEO_LENS, MAT.optGlass, lenses));
    group.add(buildInstanced(GEO_BOX, MAT.optGlass, isolators));

    // 4. Silicon Photonics (SiPh) 8-Channel Mach-Zehnder Modulator PIC (local X in [-0.04, 0.42])
    var picSlab = enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(0.46, 0.068, 0.70, 0.015, -0.154, {
        bevelSize: 0.004, bevelThickness: 0.004, curveSegments: 4
      }),
      MAT.optSiPh
    ));
    picSlab.position.x = 0.19;
    group.add(picSlab);

    // 8 Parallel Cyan Optical Waveguide Arms + Gold Traveling-Wave RF Electrodes on SiPh PIC
    var waveguides = [];
    var electrodes = [];
    for (var w = 0; w < 8; w++) {
      var wz = -0.28 + w * (0.56 / 7);
      waveguides.push({ x: 0.19, y: -0.083, z: wz, sx: 0.42, sy: 0.005, sz: 0.018 });
      if (w < 7) {
        electrodes.push({ x: 0.19, y: -0.082, z: wz + 0.04, sx: 0.34, sy: 0.006, sz: 0.022 });
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.optWaveguide, waveguides));
    group.add(buildInstanced(GEO_BOX, MAT.pcbGold, electrodes));

    // 5. Front Precision V-Groove Fiber Array Unit (FAU) Optical Coupling Nose (local X in [0.43, 0.67])
    // Metallic FAU support cradle
    group.add(makeBoxMesh(0.22, 0.155, 0.42, MAT.optFrame, 0.54, -0.082, 0));
    // Optical glass V-groove FAU block protruding cleanly to local X = +0.67 (world +1.48, Y = -0.02)
    group.add(makeBoxMesh(0.24, 0.110, 0.32, MAT.optGlass, 0.55, -0.020, 0));
    // 8 fine V-groove optical exit micro-ports on the glass FAU face
    var fauPorts = [];
    for (var fp = 0; fp < 8; fp++) {
      fauPorts.push({ x: 0.668, y: -0.020, z: -0.084 + fp * 0.024, sx: 0.008, sy: 0.009, sz: 0.009 });
    }
    group.add(buildInstanced(GEO_CYL_X, MAT.optWaveguide, fauPorts));

    // 6. Machined Metallic Optical Package Side Frame & Windowed Thermal Lid (top Y = +0.135 for TIM pad!)
    group.add(makeBoxMesh(0.98, 0.259, 0.068, MAT.optFrame, -0.03, -0.0245, -0.386));
    group.add(makeBoxMesh(0.98, 0.259, 0.068, MAT.optFrame, -0.03, -0.0245,  0.386));
    group.add(makeBoxMesh(0.068, 0.180, 0.72, MAT.optFrame, -0.49, 0.015, 0));

    // Top flat heat-spreader thermal lid frame with rectangular inspection aperture over PIC/lasers
    var lidGeo = createExtrudedSlabGeometry(1.04, 0.030, 0.80, 0.02, 0.105, {
      holes: [{ cx: 0.05, cz: 0, w: 0.58, d: 0.44, r: 0.03 }],
      curveSegments: 4
    });
    var lidMesh = enableShadows(new THREE.Mesh(lidGeo, MAT.optFrame));
    lidMesh.position.x = -0.04;
    group.add(lidMesh);

    return group;
  }

  // ===========================================================================
  // 7. ROSA: RX Optical Sub-Assembly (DEMUX Prism + Microlens + 8-Ch PD Array)
  // ===========================================================================
  function buildRosa() {
    var group = new THREE.Group();
    group.name = 'RX_Optical_SubAssembly_ROSA';
    group.position.set(ROSA_CX, 0, ROSA_CZ);
    // Local X spans [-0.64, +0.64] (world [0.14, 1.42]); Local Z spans [-0.43, +0.43] (world [0.08, 0.94])

    // 1. Gold-Plated Kovar Hermetic Base Chassis: Y in [-0.218, -0.148]
    var base = enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(1.04, 0.070, 0.84, 0.03, -0.218, {
        bevelSize: 0.006, bevelThickness: 0.006, curveSegments: 4
      }),
      MAT.rosaKovar
    ));
    base.position.x = -0.04;
    group.add(base);

    // Hermetic Kovar side walls: Y in [-0.148, +0.100]
    group.add(makeBoxMesh(0.98, 0.248, 0.072, MAT.rosaKovar, -0.04, -0.024, -0.384));
    group.add(makeBoxMesh(0.98, 0.248, 0.072, MAT.rosaKovar, -0.04, -0.024,  0.384));
    // Front bulkhead wall with aperture frame around FAU collimator nose
    group.add(makeBoxMesh(0.072, 0.248, 0.22, MAT.rosaKovar, 0.42, -0.024, -0.28));
    group.add(makeBoxMesh(0.072, 0.248, 0.22, MAT.rosaKovar, 0.42, -0.024,  0.28));

    // 2. Rear Multi-Layer HTCC White Ceramic RF Output Feedthrough Shelf (local X in [-0.64, -0.44])
    group.add(makeBoxMesh(0.22, 0.084, 0.72, MAT.optCeramic, -0.53, -0.144, 0));
    var rfOut = [];
    for (var ro = 0; ro < 8; ro++) {
      var roz = -0.28 + ro * (0.56 / 7);
      rfOut.push({ x: -0.53, y: -0.099, z: roz, sx: 0.21, sy: 0.006, sz: 0.024 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.pcbGold, rfOut));

    // 3. Internal Alumina Sub-Carrier + 8-Channel InGaAs High-Speed Photodiode Array (local X in [-0.36, -0.06])
    group.add(makeBoxMesh(0.28, 0.042, 0.64, MAT.optCeramic, -0.22, -0.127, 0));
    var pdChip = enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(0.20, 0.048, 0.56, 0.012, -0.106, {
        bevelSize: 0.003, bevelThickness: 0.003, curveSegments: 4
      }),
      MAT.rosaPdDie
    ));
    pdChip.position.x = -0.22;
    group.add(pdChip);

    // 8 Active Circular Photodiode Optical Apertures + Gold Cathode Bond Pads
    var pdWindows = [];
    var pdPads = [];
    for (var pi = 0; pi < 8; pi++) {
      var pz = -0.224 + pi * 0.064;
      pdWindows.push({ x: -0.19, y: -0.056, z: pz, sx: 0.020, sy: 0.006, sz: 0.020 });
      pdPads.push({ x: -0.27, y: -0.056, z: pz, sx: 0.048, sy: 0.005, sz: 0.024 });
    }
    group.add(buildInstanced(GEO_CYL, MAT.optWaveguide, pdWindows));
    group.add(buildInstanced(GEO_BOX, MAT.pcbGold, pdPads));

    // 4. Internal Optical DEMUX Z-Block Glass Prism & 8-Channel Microlens Array Bar (local X in [-0.02, 0.36])
    // Precision angled Z-block / AWG optical demultiplexer glass prism
    var prismShape = new THREE.Shape();
    prismShape.moveTo(-0.02, -0.145);
    prismShape.lineTo(0.22, -0.145);
    prismShape.lineTo(0.22, 0.035);
    prismShape.lineTo(0.06, 0.035);
    prismShape.lineTo(-0.02, -0.045);
    prismShape.closePath();
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedProfileXY(prismShape, 0.58, 0),
      MAT.rosaDemux
    )));
    // Thin-film dichroic filter mirror stripes across DEMUX facet
    group.add(makeBoxMesh(0.012, 0.14, 0.54, MAT.optWaveguide, 0.225, -0.055, 0));

    // 8-channel precision collimating microlens array bar at local X = +0.32
    group.add(makeBoxMesh(0.055, 0.115, 0.58, MAT.optFrame, 0.32, -0.042, 0));
    var rxLenses = [];
    for (var rl = 0; rl < 8; rl++) {
      rxLenses.push({ x: 0.345, y: -0.020, z: -0.21 + rl * 0.060, sx: 0.72, sy: 0.72, sz: 0.72 });
    }
    group.add(buildInstanced(GEO_LENS, MAT.optGlass, rxLenses));

    // 5. Front Optical FAU Entry Nose (protruding cleanly to local X = +0.64, world +1.42, Y = -0.02)
    group.add(makeBoxMesh(0.20, 0.148, 0.40, MAT.optFrame, 0.52, -0.055, 0));
    group.add(makeBoxMesh(0.22, 0.105, 0.30, MAT.optGlass, 0.53, -0.020, 0));
    var rxPorts = [];
    for (var rp = 0; rp < 8; rp++) {
      rxPorts.push({ x: 0.638, y: -0.020, z: -0.084 + rp * 0.024, sx: 0.008, sy: 0.009, sz: 0.009 });
    }
    group.add(buildInstanced(GEO_CYL_X, MAT.optWaveguide, rxPorts));

    // 6. Precision Nickel-Plated Top Hermetic Seal Rim Frame (Y in [0.100, 0.125], open optical inspection window!)
    var rimGeo = createExtrudedSlabGeometry(1.00, 0.025, 0.82, 0.02, 0.100, {
      holes: [{ cx: 0.00, cz: 0, w: 0.68, d: 0.56, r: 0.03 }],
      curveSegments: 4
    });
    var rimMesh = enableShadows(new THREE.Mesh(rimGeo, MAT.optFrame));
    rimMesh.position.x = -0.04;
    group.add(rimMesh);

    return group;
  }

  // ===========================================================================
  // 8. FIBER: Dual Internal 8-Fiber Optical Ribbons (TX Engine & ROSA -> MPO)
  // Smooth 3D strain-relief service bends + individual color-coded strands + boots
  // ===========================================================================
  function buildSingleRibbonAssembly(startX, sideSign) {
    // sideSign = -1 for TX ribbon (-Z), +1 for RX ribbon (+Z)
    var subGrp = new THREE.Group();

    var curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(startX,        -0.020, sideSign * 0.51),
      new THREE.Vector3(startX + 0.16, -0.025, sideSign * 0.56),
      new THREE.Vector3(1.80,          -0.160, sideSign * 0.78),
      new THREE.Vector3(2.04,          -0.280, sideSign * 0.78),
      new THREE.Vector3(2.26,          -0.195, sideSign * 0.62),
      new THREE.Vector3(2.42,          -0.045, sideSign * 0.48),
      new THREE.Vector3(2.538,         -0.020, sideSign * 0.46)
    ], false, 'centripetal', 0.5);

    var ribbonFrames = sampleRibbonFrames(curve, 36);
    var strandFrames = sampleRibbonFrames(curve, 28);

    // 1. Flat Aqua Ribbon Matrix Carrier Body
    var jacketGeo = createFlatRibbonGeometry(ribbonFrames, 0.215, 0.022);
    subGrp.add(enableShadows(new THREE.Mesh(jacketGeo, MAT.fiberJacket)));

    // 2. 8 Parallel Color-Coded Coated Optical Fiber Strands (merged into 4 crisp material groups!)
    var strandColorMats = [MAT.fiberBlue, MAT.fiberOrange, MAT.fiberGreen, MAT.fiberYellow];
    var buckets = [[], [], [], []];
    for (var s = 0; s < 8; s++) {
      var uOff = -0.084 + s * 0.024;
      var sGeo = createOffsetStrandGeometry(strandFrames, uOff, 0.0, 0.0132, 6);
      buckets[s % 4].push(sGeo);
    }
    for (var b = 0; b < 4; b++) {
      var mergedStrand = mergeBufferGeometries(buckets[b]);
      subGrp.add(enableShadows(new THREE.Mesh(mergedStrand, strandColorMats[b])));
      for (var d = 0; d < buckets[b].length; d++) buckets[b][d].dispose();
    }

    // 3. Molded Elastomer Strain-Relief Boots at FAU Exit and MPO Rear Entry
    // Rear FAU boot (tapered ribbed collar)
    subGrp.add(makeBoxMesh(0.095, 0.068, 0.255, MAT.fiberBoot, startX + 0.045, -0.020, sideSign * 0.51));
    subGrp.add(makeBoxMesh(0.030, 0.056, 0.235, MAT.fiberBoot, startX + 0.110, -0.021, sideSign * 0.525));
    // Front MPO entry boot
    subGrp.add(makeBoxMesh(0.095, 0.072, 0.260, MAT.fiberBoot, 2.490, -0.020, sideSign * 0.46));
    subGrp.add(makeBoxMesh(0.032, 0.058, 0.238, MAT.fiberBoot, 2.425, -0.032, sideSign * 0.472));

    // 4. Mid-Loop Fiber-Management Comb/Clip Saddle at service-bend apex (X = 2.04, Y = -0.28)
    subGrp.add(makeBoxMesh(0.11, 0.054, 0.275, MAT.fiberBoot, 2.04, -0.280, sideSign * 0.78));
    subGrp.add(makeBoxMesh(0.06, 0.064, 0.036, MAT.connMetal, 2.04, -0.280, sideSign * 0.65));
    subGrp.add(makeBoxMesh(0.06, 0.064, 0.036, MAT.connMetal, 2.04, -0.280, sideSign * 0.91));

    return subGrp;
  }

  function buildFiberRibbons() {
    var group = new THREE.Group();
    group.name = 'Internal_Optical_Ribbon_Fibers';

    var txRibbon = buildSingleRibbonAssembly(1.482, -1);
    var rxRibbon = buildSingleRibbonAssembly(1.422,  1);
    group.add(txRibbon);
    group.add(rxRibbon);

    // Smooth lateral TX/RX ribbon separation during explode to trace the dual optical channels
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.2) u = 1.2;
      txRibbon.position.z = -0.42 * u;
      rxRibbon.position.z =  0.42 * u;
    };

    return group;
  }

  // ===========================================================================
  // 9. CONN: Front Dual-MPO Multi-Fiber Optical Receptacle (2x MT-12 Ferrules)
  // ===========================================================================
  function buildOpticalConnector() {
    var group = new THREE.Group();
    group.name = 'Dual_MPO_MultiFiber_Connector';
    // Occupies world X in [2.54, 3.54], Y in [-0.30, 0.20], Z in [-0.98, 0.98]

    // 1. Hollow Precision Dual-MPO Adapter Housing Shroud (X in [2.72, 3.54])
    // Top roof slab: Y in [0.115, 0.200]
    group.add(makeBoxMesh(0.82, 0.085, 1.96, MAT.connShell, 3.13, 0.1575, 0));
    // Bottom floor slab: Y in [-0.300, -0.215]
    group.add(makeBoxMesh(0.82, 0.085, 1.96, MAT.connShell, 3.13, -0.2575, 0));
    // Outer left & right housing walls: |Z| in [0.87, 0.98], Y in [-0.215, 0.115]
    group.add(makeBoxMesh(0.82, 0.330, 0.11, MAT.connShell, 3.13, -0.050, -0.925));
    group.add(makeBoxMesh(0.82, 0.330, 0.11, MAT.connShell, 3.13, -0.050,  0.925));
    // Central TX/RX port divider wall + gleaming metallic EMI septum at Z = 0
    group.add(makeBoxMesh(0.82, 0.330, 0.14, MAT.connShell, 3.13, -0.050, 0));
    group.add(makeBoxMesh(0.835, 0.440, 0.028, MAT.connMetal, 3.135, -0.050, 0));
    // Rear closure backplate behind the 2 cavities (X in [2.72, 2.86])
    group.add(makeBoxMesh(0.14, 0.330, 1.76, MAT.connInner, 2.79, -0.050, 0));

    // Recessed inner port side liners & top alignment keyway ribs (for both TX -0.46 and RX +0.46)
    var guidePins = [];
    var fiberCores = [];
    var latchClips = [];

    for (var ps = -1; ps <= 1; ps += 2) {
      var pcZ = ps * 0.46;

      // Rear twin rectangular fiber-boot receiver necks: X in [2.54, 2.74]
      group.add(makeBoxMesh(0.20, 0.155, 0.44, MAT.connInner, 2.64, -0.020, pcZ));
      group.add(makeBoxMesh(0.05, 0.185, 0.48, MAT.connMetal, 2.72, -0.020, pcZ));

      // Top MPO Key-Up orientation notch rails inside each port ceiling
      group.add(makeBoxMesh(0.68, 0.032, 0.24, MAT.connInner, 3.20, 0.100, pcZ - 0.24));
      group.add(makeBoxMesh(0.68, 0.032, 0.24, MAT.connInner, 3.20, 0.100, pcZ + 0.24));

      // Precision Ivory PPS MT-12 Multi-Fiber Ferrule Block inside port cavity (X in [2.86, 3.28])
      var ferrule = enableShadows(new THREE.Mesh(
        createExtrudedSlabGeometry(0.42, 0.145, 0.46, 0.018, -0.112, {
          bevelSize: 0.008, bevelThickness: 0.008, curveSegments: 4
        }),
        MAT.connFerrule
      ));
      ferrule.position.set(3.07, 0, pcZ);
      group.add(ferrule);

      // Internal metallic ferrule spring-retainer collar behind MT ferrule
      group.add(makeBoxMesh(0.055, 0.175, 0.50, MAT.connMetal, 2.88, -0.040, pcZ));

      // Two Hardened Stainless-Steel MT Alignment Guide Pins protruding forward to X = 3.42
      guidePins.push({ x: 3.34, y: -0.040, z: pcZ - 0.175, sx: 0.15, sy: 0.017, sz: 0.017 });
      guidePins.push({ x: 3.34, y: -0.040, z: pcZ + 0.175, sx: 0.15, sy: 0.017, sz: 0.017 });

      // 12 Gleaming Micro Optical Fiber Glass Cores arrayed across each MT ferrule mating face
      for (var f = 0; f < 12; f++) {
        var fz = pcZ - 0.121 + f * 0.022;
        fiberCores.push({ x: 3.281, y: -0.040, z: fz, sx: 0.008, sy: 0.0065, sz: 0.0065 });
      }

      // Internal dual side spring-clip latches inside MPO receptacle
      latchClips.push({ x: 3.16, y: -0.040, z: pcZ - 0.34, sx: 0.44, sy: 0.055, sz: 0.026 });
      latchClips.push({ x: 3.16, y: -0.040, z: pcZ + 0.34, sx: 0.44, sy: 0.055, sz: 0.026 });
    }

    group.add(buildInstanced(GEO_CYL_X, MAT.connPin, guidePins));
    group.add(buildInstanced(GEO_CYL_X, MAT.optWaveguide, fiberCores));
    group.add(buildInstanced(GEO_BOX, MAT.connMetal, latchClips));

    // Outer Stamped Metallic Retention Flange Collar & Side Clip Tabs (X = 2.86)
    group.add(makeBoxMesh(0.048, 0.505, 0.036, MAT.connMetal, 2.86, -0.050, -0.975));
    group.add(makeBoxMesh(0.048, 0.505, 0.036, MAT.connMetal, 2.86, -0.050,  0.975));
    group.add(makeBoxMesh(0.048, 0.030, 1.98,  MAT.connMetal, 2.86,  0.195,  0));
    group.add(makeBoxMesh(0.048, 0.030, 1.98,  MAT.connMetal, 2.86, -0.295,  0));

    return group;
  }

  // ===========================================================================
  // 10. PULL: Front Ergonomic Pull-Tab & Side-Rail Cam Unlatching Mechanism
  // ===========================================================================
  function buildPullMechanism() {
    var group = new THREE.Group();
    group.name = 'OSFP_PullTab_Latch_Mechanism';

    // Moving front slide carriage (slides forward +0.18 along +X when actuated in onExplode)
    var slideCarriage = new THREE.Group();
    group.add(slideCarriage);

    // 1. Twin Stamped Stainless-Steel Side Actuator Slide Rails with Gooseneck Front Drop
    // Rides cleanly in shell exterior channel |Z| in [1.165, 1.245] (shell backing wall <= 1.15!)
    var railShape = new THREE.Shape();
    railShape.moveTo(1.22, -0.24);
    railShape.lineTo(3.52, -0.24);
    railShape.lineTo(3.96, -0.49);
    railShape.lineTo(4.14, -0.49);
    railShape.lineTo(4.14, -0.37);
    railShape.lineTo(4.02, -0.37);
    railShape.lineTo(3.58, -0.10);
    railShape.lineTo(1.22, -0.10);
    railShape.closePath();

    // Lightening cutouts in the straight rail span
    railShape.holes.push(createRoundedHolePath(2.25, -0.17, 0.56, 0.06, 0.02));
    railShape.holes.push(createRoundedHolePath(3.04, -0.17, 0.48, 0.06, 0.02));

    var railGeoL = createExtrudedProfileXY(railShape, 0.072, -1.205);
    var railGeoR = createExtrudedProfileXY(railShape, 0.072,  1.205);
    slideCarriage.add(enableShadows(new THREE.Mesh(railGeoL, MAT.pullRail)));
    slideCarriage.add(enableShadows(new THREE.Mesh(railGeoR, MAT.pullRail)));

    // Guide pin studs & return-spring coil sleeves along the slide rails
    var springDetails = [];
    for (var ss = -1; ss <= 1; ss += 2) {
      for (var c = 0; c < 6; c++) {
        springDetails.push({
          x: 1.56 + c * 0.048,
          y: -0.17,
          z: ss * 1.245,
          sx: 0.024,
          sy: 0.036,
          sz: 0.036
        });
      }
      // Rivet fasteners joining steel gooseneck arms to ergonomic polymer handle
      springDetails.push({ x: 4.06, y: -0.43, z: ss * 1.21, sx: 0.032, sy: 0.032, sz: 0.14 });
    }
    slideCarriage.add(buildInstanced(GEO_CYL_X, MAT.pullCam, springDetails));

    // 2. Ergonomic Engineering-Amber U-Frame Pull Handle (X in [3.96, 4.85], Y in [-0.52, -0.34])
    // Clears optical MPO ports cleanly below Y = -0.30!
    var handleGeo = createExtrudedSlabGeometry(0.89, 0.175, 2.46, 0.14, -0.520, {
      holes: [{ cx: -0.09, cz: 0, w: 0.44, d: 1.88, r: 0.10 }],
      curveSegments: 6
    });
    var handleMesh = enableShadows(new THREE.Mesh(handleGeo, MAT.pullGrip));
    handleMesh.position.set(4.405, 0, 0);
    slideCarriage.add(handleMesh);

    // Tactile Anti-Slip Grip Ridges on Top & Bottom of Front Pull Bar (X in [4.54, 4.80])
    var gripRibs = [];
    for (var r = -6; r <= 6; r++) {
      var gz = r * 0.14;
      gripRibs.push({ x: 4.68, y: -0.340, z: gz, sx: 0.24, sy: 0.016, sz: 0.056 });
      gripRibs.push({ x: 4.68, y: -0.525, z: gz, sx: 0.24, sy: 0.016, sz: 0.056 });
    }
    // Front nose chamfered bumper accent strip
    gripRibs.push({ x: 4.855, y: -0.4325, z: 0, sx: 0.020, sy: 0.075, sz: 1.98 });
    slideCarriage.add(buildInstanced(GEO_BOX, MAT.pullGripRib, gripRibs));

    // 3. Pivoting Side Cage-Unlatching Cam Wedges (at X = 1.28, Z = +/- 1.22)
    var camLeft = new THREE.Group();
    camLeft.position.set(1.28, -0.17, -1.21);
    var camRight = new THREE.Group();
    camRight.position.set(1.28, -0.17,  1.21);

    function buildLatchCam(sideSign) {
      var camGrp = sideSign < 0 ? camLeft : camRight;
      // Angled triangular ramp wedge in (X, Z) extruded along Y
      var cShape = new THREE.Shape();
      cShape.moveTo(-0.18, 0);
      cShape.lineTo(0.20, 0);
      cShape.lineTo(0.14, -sideSign * 0.095);
      cShape.lineTo(-0.08, -sideSign * 0.095);
      cShape.closePath();
      var cGeo = new THREE.ExtrudeGeometry(cShape, { depth: 0.18, bevelEnabled: false });
      cGeo.rotateX(-Math.PI * 0.5);
      cGeo.translate(0, -0.09, 0);
      // Wait: check shape Y -> -Z mapping:
      // sideSign = -1 -> -sideSign * 0.095 = +0.095 in shape Y -> maps to -0.095 in world Z (OUTWARD left!)
      // sideSign = +1 -> -sideSign * 0.095 = -0.095 in shape Y -> maps to +0.095 in world Z (OUTWARD right!)
      // Verify CCW winding for both signs using signed-area safe box-wedge fallback if CW:
      // Better: build single CCW wedge for -Z (shape +Y) and mirror via scale.z = -1 for +Z? No, negative scale flips normals!
      // Instead define explicit CCW shape for each sideSign:
      var wShape = new THREE.Shape();
      if (sideSign < 0) {
        // Protrudes to shape +Y (-> world -Z, outward left): CCW
        wShape.moveTo(-0.18, 0.0);
        wShape.lineTo( 0.20, 0.0);
        wShape.lineTo( 0.12, 0.088);
        wShape.lineTo(-0.08, 0.088);
        wShape.closePath();
      } else {
        // Protrudes to shape -Y (-> world +Z, outward right): CCW
        wShape.moveTo(-0.18,  0.0);
        wShape.lineTo(-0.08, -0.088);
        wShape.lineTo( 0.12, -0.088);
        wShape.lineTo( 0.20,  0.0);
        wShape.closePath();
      }
      cGeo.dispose();
      var wedgeGeo = new THREE.ExtrudeGeometry(wShape, { depth: 0.17, bevelEnabled: false });
      wedgeGeo.rotateX(-Math.PI * 0.5);
      wedgeGeo.translate(0, -0.085, 0);
      camGrp.add(enableShadows(new THREE.Mesh(wedgeGeo, MAT.pullCam)));

      // Pivot dowel pin
      var pin = enableShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.20, 10), MAT.shellFastener));
      pin.position.set(0.04, 0, sideSign * 0.02);
      camGrp.add(pin);
    }
    buildLatchCam(-1);
    buildLatchCam( 1);
    group.add(camLeft);
    group.add(camRight);

    // Interactive mechanical actuation on explode: handle slides forward & side latch cams kick outward!
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.2) u = 1.2;
      slideCarriage.position.x = 0.18 * u;
      camLeft.rotation.y = -0.22 * u;
      camRight.rotation.y = 0.22 * u;
    };

    return group;
  }

  // ===========================================================================
  // 11. TIM: 4 Custom Thermal Interface Pads (DSP, Driver, TIA, TX Engine)
  // Each pad dynamically tracks its underlying chip's horizontal explode spread!
  // ===========================================================================
  function buildTimPads() {
    var group = new THREE.Group();
    group.name = 'Thermal_Interface_Pads_TIM';

    var tracked = [];

    var specs = [
      // 1. Large square DSP TIM pad: Y in [-0.054, +0.036] (mates DSP die -0.056 to shell boss +0.038)
      { cx: DSP_CX, cz: DSP_CZ, w: 1.12, d: 1.12, y0: -0.054, h: 0.090, dx: DSP_EX[0], dz: DSP_EX[2], ribs: 5 },
      // 2. Driver TIM pad: Y in [-0.093, +0.015] (mates Driver -0.095 to shell boss +0.017)
      { cx: DRV_CX, cz: DRV_CZ, w: 0.66, d: 0.70, y0: -0.093, h: 0.108, dx: DRV_EX[0], dz: DRV_EX[2], ribs: 3 },
      // 3. TIA TIM pad: Y in [-0.096, +0.015] (mates TIA -0.098 to shell boss +0.017)
      { cx: TIA_CX, cz: TIA_CZ, w: 0.60, d: 0.68, y0: -0.096, h: 0.111, dx: TIA_EX[0], dz: TIA_EX[2], ribs: 3 },
      // 4. TX Engine Laser TIM pad: Y in [+0.137, +0.193] (mates Engine lid +0.135 to shell boss +0.195)
      { cx: 0.76,   cz: -0.51,  w: 1.04, d: 0.72, y0:  0.137, h: 0.056, dx: ENG_EX[0], dz: ENG_EX[2], ribs: 5 }
    ];

    for (var i = 0; i < specs.length; i++) {
      var sp = specs[i];
      var padGrp = new THREE.Group();
      padGrp.position.set(sp.cx, 0, sp.cz);

      // Underside wettable metallic thermal foil liner
      padGrp.add(makeBoxMesh(sp.w - 0.04, 0.005, sp.d - 0.04, MAT.timLiner, 0, sp.y0 + 0.0025, 0));

      // Main beveled high-conductivity silicone-graphite TIM pad body
      var bodyH = sp.h - 0.009;
      padGrp.add(enableShadows(new THREE.Mesh(
        createExtrudedSlabGeometry(sp.w, bodyH, sp.d, 0.024, sp.y0 + 0.005, {
          bevelSize: 0.006, bevelThickness: 0.005, curveSegments: 4
        }),
        MAT.timBody
      )));

      // Top embossed compression-pattern micro-ribs
      var ribItems = [];
      var yTop = sp.y0 + sp.h - 0.002;
      var ribSpan = sp.w - 0.16;
      for (var r = 0; r < sp.ribs; r++) {
        var rx = -ribSpan * 0.5 + (sp.ribs > 1 ? (r / (sp.ribs - 1)) * ribSpan : 0);
        ribItems.push({ x: rx, y: yTop, z: 0, sx: 0.042, sy: 0.004, sz: sp.d - 0.12 });
      }
      // Perimeter border relief bars
      ribItems.push({ x: 0, y: yTop, z: -sp.d * 0.5 + 0.045, sx: sp.w - 0.08, sy: 0.004, sz: 0.028 });
      ribItems.push({ x: 0, y: yTop, z:  sp.d * 0.5 - 0.045, sx: sp.w - 0.08, sy: 0.004, sz: 0.028 });
      padGrp.add(buildInstanced(GEO_BOX, MAT.timRib, ribItems));

      group.add(padGrp);
      tracked.push({ obj: padGrp, bx: sp.cx, bz: sp.cz, dx: sp.dx, dz: sp.dz });
    }

    // Zero-allocation per-frame explode hook: keeps every TIM pad centered directly above its matching chip
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.2) u = 1.2;
      for (var k = 0; k < tracked.length; k++) {
        var p = tracked[k];
        p.obj.position.x = p.bx + p.dx * u;
        p.obj.position.z = p.bz + p.dz * u;
      }
    };

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable OSFP Optical Module Parts
  // Allowed IDs ONLY:
  //   'shell', 'pcb', 'dsp', 'driver', 'tia', 'engine',
  //   'rosa', 'fiber', 'conn', 'pull', 'tim'
  // ===========================================================================
  var parts = [];

  // 1. Lower Die-Cast Chassis Base
  parts.push({
    id: 'shell',
    obj: buildLowerShell(),
    ex: [0.00, -2.15, 0.00]
  });

  // 2. Multi-Layer High-Speed PCB with 60-Pin Gold Fingers
  parts.push({
    id: 'pcb',
    obj: buildPcb(),
    ex: [-0.85, -0.75, 0.00]
  });

  // 3. Large Square PAM4 DSP Chip
  parts.push({
    id: 'dsp',
    obj: buildDsp(),
    ex: DSP_EX
  });

  // 4. 8-Channel TX Modulator Driver Chip
  parts.push({
    id: 'driver',
    obj: buildDriver(),
    ex: DRV_EX
  });

  // 5. 8-Channel RX Transimpedance Amplifier (TIA) Chip
  parts.push({
    id: 'tia',
    obj: buildTia(),
    ex: TIA_EX
  });

  // 6. TX Optical Engine Sub-Module (Lasers + SiPh Modulator PIC + FAU)
  parts.push({
    id: 'engine',
    obj: buildTxEngine(),
    ex: ENG_EX
  });

  // 7. RX Optical Sub-Assembly (ROSA: DEMUX + Microlenses + PD Array)
  parts.push({
    id: 'rosa',
    obj: buildRosa(),
    ex: ROSA_EX
  });

  // 8. Internal Dual 8-Fiber Optical Ribbons
  parts.push({
    id: 'fiber',
    obj: buildFiberRibbons(),
    ex: FIBER_EX
  });

  // 9. Front Dual-MPO Multi-Fiber Optical Connector
  parts.push({
    id: 'conn',
    obj: buildOpticalConnector(),
    ex: CONN_EX
  });

  // 10. Front Pull-Tab & Side-Rail Unlatching Mechanism
  parts.push({
    id: 'pull',
    obj: buildPullMechanism(),
    ex: PULL_EX
  });

  // 11. Thermal Interface Material (TIM) Pads
  parts.push({
    id: 'tim',
    obj: buildTimPads(),
    ex: TIM_EX
  });

  // 12. Upper Die-Cast Housing with Integrated Top Cooling Fins
  parts.push({
    id: 'shell',
    obj: buildUpperShell(),
    ex: [0.00, 2.70, 0.00]
  });

  return parts;
};
