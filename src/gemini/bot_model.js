window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;
// General-Purpose Humanoid Robot (Standing Pose) - Procedural 3D Exploded Model (Three.js r128 UMD)

window.GEMINI_MODELS.bot = function (THREE) {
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
  var _vUp = new THREE.Vector3(0, 1, 0);

  // ---------------------------------------------------------------------------
  // Shared Material Palette (MeshStandardMaterial ONLY, mid-high lightness)
  // Generic aerospace/robotics industrial finish crisp on light & dark backgrounds
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: roughness,
      metalness: metalness
    });
  }

  var MAT = {
    // Structural CNC Billet Aluminum & Fasteners
    aluFrame:      stdMat(0xb6c2ce, 0.32, 0.72),
    aluBright:     stdMat(0xd0d9e3, 0.24, 0.78),
    aluDark:       stdMat(0x7c8a99, 0.38, 0.64),
    steelChrome:   stdMat(0xdde5ed, 0.14, 0.88),
    boltSteel:     stdMat(0x8d99a6, 0.28, 0.82),

    // Outer Thin Fairing Shells (Bright matte pearl-silver + cool slate accents)
    shellOuter:    stdMat(0xdfe5ec, 0.34, 0.16),
    shellAccent:   stdMat(0x98a8b8, 0.38, 0.32),
    shellInner:    stdMat(0x6e7c8b, 0.54, 0.18),
    ventDark:      stdMat(0x4c5866, 0.56, 0.22),

    // Rotary & Linear Actuators
    actHousing:    stdMat(0x9ba9b9, 0.30, 0.74),
    actFin:        stdMat(0x8291a3, 0.34, 0.72),
    actCap:        stdMat(0x5b6c80, 0.40, 0.52),
    actFlange:     stdMat(0xc7d2de, 0.24, 0.82),
    copper:        stdMat(0xcf7f4e, 0.26, 0.80),
    brass:         stdMat(0xcfa658, 0.26, 0.80),
    linBarrel:     stdMat(0xa6b5c5, 0.28, 0.76),
    linCollar:     stdMat(0x607387, 0.36, 0.58),

    // Compute Avionics Module
    pcbGreen:      stdMat(0x3a8868, 0.44, 0.08),
    socLid:        stdMat(0xb0bcc9, 0.22, 0.80),
    vrmDark:       stdMat(0x566473, 0.48, 0.18),
    heatsink:      stdMat(0x8a9bad, 0.30, 0.76),

    // Battery Pack & Cylindrical 21700 Cells
    battFrame:     stdMat(0x7c8c9e, 0.36, 0.62),
    battCell:      stdMat(0x4e97aa, 0.32, 0.34),
    battCap:       stdMat(0xd5dde5, 0.22, 0.82),
    battInsulator: stdMat(0xdce2e8, 0.55, 0.06),

    // Head Perception Optics & Camera Window
    headShell:     stdMat(0xdae1e9, 0.32, 0.18),
    opticBarrel:   stdMat(0x546476, 0.34, 0.55),
    opticLens:     stdMat(0x3d668f, 0.10, 0.30),
    visorGlass:    new THREE.MeshStandardMaterial({
      color: 0x3f536b,
      roughness: 0.08,
      metalness: 0.20,
      transparent: true,
      opacity: 0.36,
      depthWrite: false
    }),
    ledAccent:     new THREE.MeshStandardMaterial({
      color: 0x5ec6d8,
      emissive: 0x2c8ca0,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.15
    }),

    // Force Sensor, Tactile Hand Pads & Foot Tread
    sensorTi:      stdMat(0x909dad, 0.28, 0.76),
    sensorAccent:  stdMat(0x547c98, 0.34, 0.54),
    rubberPad:     stdMat(0x535e6b, 0.76, 0.06),

    // Cable Harnesses
    cableHV:       stdMat(0xdd7b39, 0.44, 0.08),
    cableData:     stdMat(0x4f7fa7, 0.48, 0.12),
    clampMeta:     stdMat(0xafb9c5, 0.30, 0.76)
  };

  // ---------------------------------------------------------------------------
  // Shared Unit Geometries for InstancedMesh & Reuse
  // ---------------------------------------------------------------------------
  var GEO_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_CYL_16 = new THREE.CylinderGeometry(1, 1, 1, 16);
  var GEO_CYL_12 = new THREE.CylinderGeometry(1, 1, 1, 12);
  var GEO_CYL_8 = new THREE.CylinderGeometry(1, 1, 1, 8);
  var GEO_SPHERE_10 = new THREE.SphereGeometry(1, 10, 8);
  var GEO_SPHERE_14 = new THREE.SphereGeometry(1, 14, 10);

  // ---------------------------------------------------------------------------
  // Procedural Geometry & Utility Helpers (Three.js r128 compatible)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  function clampT(t) {
    var u = Number(t);
    if (!isFinite(u) || u < 0) u = 0;
    if (u > 1.2) u = 1.2;
    return u;
  }

  function addBox(parent, w, h, d, mat, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(GEO_BOX, mat);
    m.scale.set(w, h, d);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    enableShadows(m);
    parent.add(m);
    return m;
  }

  function addCyl(parent, rTop, rBot, h, segs, mat, x, y, z, rx, ry, rz) {
    var geo;
    var m;
    if (Math.abs(rTop - rBot) < 1e-6 && (segs === 16 || segs === 12 || segs === 8)) {
      geo = segs === 16 ? GEO_CYL_16 : (segs === 12 ? GEO_CYL_12 : GEO_CYL_8);
      m = new THREE.Mesh(geo, mat);
      m.scale.set(rTop, h, rTop);
    } else {
      geo = new THREE.CylinderGeometry(rTop, rBot, h, segs || 16);
      m = new THREE.Mesh(geo, mat);
    }
    m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    enableShadows(m);
    parent.add(m);
    return m;
  }

  function addSphere(parent, r, mat, x, y, z, sx, sy, sz) {
    var m = new THREE.Mesh(GEO_SPHERE_10, mat);
    m.scale.set(r * (sx || 1), r * (sy || 1), r * (sz || 1));
    m.position.set(x || 0, y || 0, z || 0);
    enableShadows(m);
    parent.add(m);
    return m;
  }

  // Build an InstancedMesh from an array of { x, y, z, sx, sy, sz, rx, ry, rz, color }
  function buildInstanced(geo, mat, items, useInstanceColor) {
    var count = items.length;
    if (count === 0) return null;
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

  // CCW rounded polygon Shape from 2D vertices [[x,y], ...] with corner fillet r
  function createRoundedPolyShape(pts, r) {
    var shape = new THREE.Shape();
    var n = pts.length;
    var radius = r || 0;
    for (var i = 0; i < n; i++) {
      var pPrev = pts[(i - 1 + n) % n];
      var pCurr = pts[i];
      var pNext = pts[(i + 1) % n];
      var dx1 = pPrev[0] - pCurr[0];
      var dy1 = pPrev[1] - pCurr[1];
      var len1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);
      var dx2 = pNext[0] - pCurr[0];
      var dy2 = pNext[1] - pCurr[1];
      var len2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
      var rr = Math.min(radius, len1 * 0.35, len2 * 0.35);
      var ax = pCurr[0] + (dx1 / len1) * rr;
      var ay = pCurr[1] + (dy1 / len1) * rr;
      var bx = pCurr[0] + (dx2 / len2) * rr;
      var by = pCurr[1] + (dy2 / len2) * rr;
      if (i === 0) shape.moveTo(ax, ay);
      else shape.lineTo(ax, ay);
      if (rr > 1e-4) shape.quadraticCurveTo(pCurr[0], pCurr[1], bx, by);
    }
    shape.closePath();
    return shape;
  }

  // CW rounded polygon hole Path for ExtrudeGeometry cutouts
  function createRoundedPolyHole(pts, r) {
    var path = new THREE.Path();
    var n = pts.length;
    var radius = r || 0;
    for (var i = 0; i < n; i++) {
      var pPrev = pts[(i - 1 + n) % n];
      var pCurr = pts[i];
      var pNext = pts[(i + 1) % n];
      var dx1 = pPrev[0] - pCurr[0];
      var dy1 = pPrev[1] - pCurr[1];
      var len1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);
      var dx2 = pNext[0] - pCurr[0];
      var dy2 = pNext[1] - pCurr[1];
      var len2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
      var rr = Math.min(radius, len1 * 0.35, len2 * 0.35);
      var ax = pCurr[0] + (dx1 / len1) * rr;
      var ay = pCurr[1] + (dy1 / len1) * rr;
      var bx = pCurr[0] + (dx2 / len2) * rr;
      var by = pCurr[1] + (dy2 / len2) * rr;
      if (i === 0) path.moveTo(ax, ay);
      else path.lineTo(ax, ay);
      if (rr > 1e-4) path.quadraticCurveTo(pCurr[0], pCurr[1], bx, by);
    }
    path.closePath();
    return path;
  }

  // CW rounded rectangle hole Path
  function createRectHole(cx, cy, w, h, r) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    // CW order: top-left -> top-right -> bottom-right -> bottom-left
    return createRoundedPolyHole([
      [cx - hw, cy + hh],
      [cx + hw, cy + hh],
      [cx + hw, cy - hh],
      [cx - hw, cy - hh]
    ], r || 0.02);
  }

  // Extruded hollow machined plate centered on local Z=0
  function createMachinedPlateGeo(outerPts, outerR, holePaths, thickness, bevel) {
    var shape = createRoundedPolyShape(outerPts, outerR);
    if (holePaths && holePaths.length) {
      for (var i = 0; i < holePaths.length; i++) {
        shape.holes.push(holePaths[i]);
      }
    }
    var bev = bevel || 0;
    var depth = Math.max(0.004, thickness - bev * 2);
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: bev > 0,
      bevelThickness: bev,
      bevelSize: bev,
      bevelSegments: bev > 0 ? 2 : 0,
      curveSegments: 5
    });
    geo.translate(0, 0, -depth * 0.5);
    return geo;
  }

  // Hollow circular ring extruded along Y (outerR, innerR, height centered on Y=0)
  function createRingFlangeGeo(outerR, innerR, height, segs) {
    var shape = new THREE.Shape();
    shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);
    if (innerR > 0.002 && innerR < outerR - 0.002) {
      var hole = new THREE.Path();
      hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: height,
      bevelEnabled: true,
      bevelThickness: Math.min(0.006, height * 0.14),
      bevelSize: Math.min(0.006, (outerR - innerR) * 0.12),
      bevelSegments: 1,
      curveSegments: segs || 18
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, -height * 0.5, 0);
    return geo;
  }

  // Parametric watertight sculpted thin-walled curved shell BufferGeometry.
  // evalOuter(u, v, outVec) maps u in [-1, 1], v in [0, 1] such that (dP/du) x (dP/dv) points OUTWARD.
  // Builds separate vertex buffers for outer surface, inner offset surface, and 4 crisp rim edge strips
  // so faces shade smoothly while shell perimeters retain sharp machined edges.
  function createSculptedShellGeo(evalOuter, nu, nv, thickness) {
    var cols = nu + 1;
    var rows = nv + 1;
    var outerPts = new Array(cols * rows);
    var outerNrm = new Array(cols * rows);
    var innerPts = new Array(cols * rows);
    var i, j, idx;

    // 1. Sample outer grid
    for (j = 0; j <= nv; j++) {
      var v = j / nv;
      for (i = 0; i <= nu; i++) {
        var u = -1 + (2 * i) / nu;
        var p = new THREE.Vector3();
        evalOuter(u, v, p);
        outerPts[j * cols + i] = p;
      }
    }

    // 2. Compute smooth outward normals via central finite differences and offset inner grid
    for (j = 0; j <= nv; j++) {
      var j0 = Math.max(0, j - 1);
      var j1 = Math.min(nv, j + 1);
      for (i = 0; i <= nu; i++) {
        var i0 = Math.max(0, i - 1);
        var i1 = Math.min(nu, i + 1);
        idx = j * cols + i;
        _vA.subVectors(outerPts[j * cols + i1], outerPts[j * cols + i0]);
        _vB.subVectors(outerPts[j1 * cols + i], outerPts[j0 * cols + i]);
        var n = new THREE.Vector3().crossVectors(_vA, _vB);
        if (n.lengthSq() < 1e-10) n.set(0, 0, 1);
        else n.normalize();
        outerNrm[idx] = n;
        innerPts[idx] = outerPts[idx].clone().addScaledVector(n, -thickness);
      }
    }

    var verts = [];
    var indices = [];

    function pushVert(v3) {
      verts.push(v3.x, v3.y, v3.z);
      return verts.length / 3 - 1;
    }

    // 3. Outer face vertices & triangles (CCW from outside)
    var outerBase = 0;
    for (idx = 0; idx < outerPts.length; idx++) pushVert(outerPts[idx]);
    for (j = 0; j < nv; j++) {
      for (i = 0; i < nu; i++) {
        var a = outerBase + j * cols + i;
        var b = a + 1;
        var c = a + cols + 1;
        var d = a + cols;
        indices.push(a, b, c, a, c, d);
      }
    }

    // 4. Inner face vertices & triangles (reversed winding -> inward normals)
    var innerBase = verts.length / 3;
    for (idx = 0; idx < innerPts.length; idx++) pushVert(innerPts[idx]);
    for (j = 0; j < nv; j++) {
      for (i = 0; i < nu; i++) {
        var ia = innerBase + j * cols + i;
        var ib = ia + 1;
        var ic = ia + cols + 1;
        var id = ia + cols;
        indices.push(ia, ic, ib, ia, id, ic);
      }
    }

    // Helper for crisp separate-normal rim quad (p0, p1, p2, p3 in outward CCW order)
    function pushRimQuad(p0, p1, p2, p3) {
      var k0 = pushVert(p0);
      var k1 = pushVert(p1);
      var k2 = pushVert(p2);
      var k3 = pushVert(p3);
      indices.push(k0, k1, k2, k0, k2, k3);
    }

    // 5. Four crisp perimeter rim walls
    // Bottom edge (j = 0): outward normal -V
    for (i = 0; i < nu; i++) {
      pushRimQuad(outerPts[i], innerPts[i], innerPts[i + 1], outerPts[i + 1]);
    }
    // Top edge (j = nv): outward normal +V
    for (i = 0; i < nu; i++) {
      var topRow = nv * cols;
      pushRimQuad(outerPts[topRow + i], outerPts[topRow + i + 1], innerPts[topRow + i + 1], innerPts[topRow + i]);
    }
    // Left edge (i = 0): outward normal -U
    for (j = 0; j < nv; j++) {
      pushRimQuad(outerPts[j * cols], outerPts[(j + 1) * cols], innerPts[(j + 1) * cols], innerPts[j * cols]);
    }
    // Right edge (i = nu): outward normal +U
    for (j = 0; j < nv; j++) {
      pushRimQuad(outerPts[j * cols + nu], innerPts[j * cols + nu], innerPts[(j + 1) * cols + nu], outerPts[(j + 1) * cols + nu]);
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // Helper to orient a strut/cylinder mesh between two 3D points p0 and p1
  function addStrutBetween(parent, p0, p1, r, mat, segs) {
    _vA.set(p0[0], p0[1], p0[2]);
    _vB.set(p1[0], p1[1], p1[2]);
    _vC.subVectors(_vB, _vA);
    var len = _vC.length();
    if (len < 1e-5) return null;
    var geo = segs === 12 ? GEO_CYL_12 : (segs === 8 ? GEO_CYL_8 : GEO_CYL_16);
    var m = new THREE.Mesh(geo, mat);
    m.scale.set(r, len, r);
    m.position.copy(_vA).addScaledVector(_vC, 0.5);
    _vC.normalize();
    m.quaternion.setFromUnitVectors(_vUp, _vC);
    enableShadows(m);
    parent.add(m);
    return m;
  }

  // ===========================================================================
  // 1. HEAD: Perception Sensor Module (Stereo RGB, Depth/IR, Crown LiDAR, Visor)
  // Assembled Y: [+3.38, +5.00], centered at (0, +4.34, 0)
  // ===========================================================================
  function buildHead() {
    var group = new THREE.Group();
    group.name = 'Head_Perception_Module';
    group.position.set(0, 4.34, 0);

    // --- 2-DOF Neck Tilt/Pan Gimbal Base (local y: -0.96 to -0.50 -> world +3.38..+3.84) ---
    addCyl(group, 0.25, 0.27, 0.06, 16, MAT.aluBright, 0, -0.93, 0); // Base mounting collar
    addCyl(group, 0.18, 0.20, 0.16, 16, MAT.actHousing, 0, -0.82, 0); // Pan rotary core
    addBox(group, 0.06, 0.24, 0.18, MAT.aluDark, -0.17, -0.66, 0); // Left tilt yoke ear
    addBox(group, 0.06, 0.24, 0.18, MAT.aluDark,  0.17, -0.66, 0); // Right tilt yoke ear
    addCyl(group, 0.095, 0.095, 0.38, 16, MAT.actFin, 0, -0.60, 0, 0, 0, Math.PI * 0.5); // Tilt pivot drum
    addCyl(group, 0.045, 0.045, 0.42, 12, MAT.steelChrome, 0, -0.60, 0, 0, 0, Math.PI * 0.5);
    addBox(group, 0.28, 0.10, 0.24, MAT.aluFrame, 0, -0.50, 0); // Skull base pedestal

    // Neck collar mounting bolts
    var neckBolts = [];
    for (var nb = 0; nb < 8; nb++) {
      var na = (nb / 8) * Math.PI * 2;
      neckBolts.push({ x: Math.cos(na) * 0.22, y: -0.895, z: Math.sin(na) * 0.22, sx: 0.016, sy: 0.022, sz: 0.016 });
    }
    group.add(buildInstanced(GEO_CYL_8, MAT.boltSteel, neckBolts));

    // --- Internal Machined Optical Bench & Rear Avionics Core ---
    addBox(group, 0.62, 0.54, 0.42, MAT.aluFrame, 0, 0.00, 0.02); // Structural optical block
    addBox(group, 0.68, 0.06, 0.48, MAT.aluBright, 0, -0.27, 0.05); // Chin structural plate
    addBox(group, 0.66, 0.06, 0.46, MAT.aluBright, 0,  0.27, 0.04); // Brow optical rail
    addBox(group, 0.56, 0.42, 0.04, MAT.pcbGreen, 0, 0.00, 0.245); // Front sensor PCB
    addBox(group, 0.50, 0.40, 0.04, MAT.pcbGreen, 0, 0.00, -0.21); // Rear perception board

    // Rear cranium passive aluminum cooling fins
    var headFins = [];
    for (var hf = -5; hf <= 5; hf++) {
      headFins.push({ x: hf * 0.052, y: 0.00, z: -0.34, sx: 0.016, sy: 0.44, sz: 0.14 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.heatsink, headFins));

    // --- Stereo Wide-FOV RGB Cameras + Central Depth / IR Optical Suite ---
    for (var cs = -1; cs <= 1; cs += 2) {
      var cx = cs * 0.195;
      addCyl(group, 0.092, 0.102, 0.12, 16, MAT.opticBarrel, cx, 0.03, 0.30, Math.PI * 0.5, 0, 0);
      addCyl(group, 0.078, 0.086, 0.06, 16, MAT.aluBright, cx, 0.03, 0.37, Math.PI * 0.5, 0, 0);
      addCyl(group, 0.068, 0.068, 0.03, 16, MAT.opticBarrel, cx, 0.03, 0.405, Math.PI * 0.5, 0, 0);
      addSphere(group, 0.060, MAT.opticLens, cx, 0.03, 0.405, 1, 1, 0.45);
    }
    // Central ToF Depth Receiver & IR Structured-Light Projector
    addBox(group, 0.13, 0.18, 0.10, MAT.opticBarrel, 0, 0.03, 0.31);
    addCyl(group, 0.038, 0.042, 0.05, 12, MAT.brass, 0, 0.075, 0.375, Math.PI * 0.5, 0, 0);
    addSphere(group, 0.032, MAT.opticLens, 0, 0.075, 0.395, 1, 1, 0.45);
    addCyl(group, 0.032, 0.036, 0.05, 12, MAT.aluBright, 0, -0.025, 0.375, Math.PI * 0.5, 0, 0);
    addSphere(group, 0.026, MAT.opticLens, 0, -0.025, 0.395, 1, 1, 0.45);
    // Subtle status light bar under camera array
    addBox(group, 0.34, 0.020, 0.024, MAT.ledAccent, 0, -0.155, 0.34);

    // --- Recessed 360-deg Mid-Range LiDAR Optical Drum (local y: +0.32..+0.52) ---
    addCyl(group, 0.25, 0.28, 0.04, 18, MAT.aluDark, 0, 0.31, 0.02);
    addCyl(group, 0.20, 0.20, 0.16, 16, MAT.opticBarrel, 0, 0.41, 0.02);
    // Internal spinning dual-facet prism mirror & copper coil ring
    addBox(group, 0.22, 0.10, 0.14, MAT.steelChrome, 0, 0.41, 0.02, 0, 0.45, 0);
    addCyl(group, 0.15, 0.15, 0.04, 16, MAT.copper, 0, 0.345, 0.02);
    // Translucent 360-deg smoked optical LiDAR window band
    addCyl(group, 0.245, 0.245, 0.15, 20, MAT.visorGlass, 0, 0.41, 0.02);

    // --- Outer Sculpted Cranium Shell (Side cheeks + rear shell + temple mic pods) ---
    var craniumGeo = createSculptedShellGeo(function (u, v, out) {
      // Wraps from right temple around back to left temple: theta in [0.42*PI, 1.58*PI]
      var theta = (0.42 + (u + 1) * 0.5 * 1.16) * Math.PI;
      var rx = 0.43 * (1 - 0.14 * Math.pow(v - 0.55, 2) * 2.2);
      var rz = 0.50 * (1 - 0.16 * Math.pow(v - 0.50, 2) * 2.4);
      var y = -0.44 + v * 0.80;
      out.set(rx * Math.sin(theta), y, rz * Math.cos(theta) - 0.02);
    }, 16, 10, 0.042);
    group.add(enableShadows(new THREE.Mesh(craniumGeo, MAT.headShell)));

    // Lower jaw/chin contoured guard
    var chinGeo = createSculptedShellGeo(function (u, v, out) {
      var theta = u * 0.44 * Math.PI;
      var rx = 0.42 - 0.08 * (1 - v);
      var rz = 0.48 - 0.06 * (1 - v);
      var y = -0.44 + v * 0.20;
      out.set(rx * Math.sin(theta), y, rz * Math.cos(theta) + 0.02);
    }, 12, 4, 0.036);
    group.add(enableShadows(new THREE.Mesh(chinGeo, MAT.shellAccent)));

    // Side temple microphone & acoustic sensor pods
    for (var ts = -1; ts <= 1; ts += 2) {
      addCyl(group, 0.135, 0.155, 0.06, 16, MAT.shellAccent, ts * 0.43, -0.02, 0.00, 0, 0, Math.PI * 0.5);
      addCyl(group, 0.095, 0.095, 0.072, 16, MAT.aluDark, ts * 0.44, -0.02, 0.00, 0, 0, Math.PI * 0.5);
      addCyl(group, 0.032, 0.032, 0.082, 12, MAT.aluBright, ts * 0.445, -0.02, 0.00, 0, 0, Math.PI * 0.5);
    }

    // --- Animated Crown Cap (lifts on explode to expose LiDAR turret!) ---
    var crownGrp = new THREE.Group();
    crownGrp.position.set(0, 0.51, 0.02);
    var crownPts = [
      new THREE.Vector2(0.001, 0.15),
      new THREE.Vector2(0.14,  0.145),
      new THREE.Vector2(0.26,  0.115),
      new THREE.Vector2(0.35,  0.055),
      new THREE.Vector2(0.37,  0.00),
      new THREE.Vector2(0.28, -0.015),
      new THREE.Vector2(0.26,  0.01)
    ];
    var crownGeo = new THREE.LatheGeometry(crownPts, 20);
    crownGeo.scale(1.06, 1.0, 1.24);
    crownGrp.add(enableShadows(new THREE.Mesh(crownGeo, MAT.headShell)));
    addCyl(crownGrp, 0.255, 0.255, 0.028, 20, MAT.shellAccent, 0, 0.00, 0);
    group.add(crownGrp);

    // --- Animated Front Camera Window / Smoked Visor Assembly (slides forward on explode!) ---
    var visorGrp = new THREE.Group();
    visorGrp.position.set(0, 0.02, 0);

    // Outer machined visor bezel frame (top & bottom curved arches + side pillars)
    var visorFrameTop = createSculptedShellGeo(function (u, v, out) {
      var theta = u * 0.44 * Math.PI;
      var rx = 0.435;
      var rz = 0.515;
      var y = 0.22 + v * 0.11;
      out.set(rx * Math.sin(theta), y, rz * Math.cos(theta) + 0.02);
    }, 12, 3, 0.034);
    visorGrp.add(enableShadows(new THREE.Mesh(visorFrameTop, MAT.shellAccent)));

    var visorFrameBot = createSculptedShellGeo(function (u, v, out) {
      var theta = u * 0.44 * Math.PI;
      var rx = 0.430;
      var rz = 0.508;
      var y = -0.26 + v * 0.065;
      out.set(rx * Math.sin(theta), y, rz * Math.cos(theta) + 0.02);
    }, 12, 3, 0.032);
    visorGrp.add(enableShadows(new THREE.Mesh(visorFrameBot, MAT.shellAccent)));

    // Side visor bezel cheeks
    for (var vs = -1; vs <= 1; vs += 2) {
      var vSide = createSculptedShellGeo(function (u, v, out) {
        var theta = vs * (0.37 + (u + 1) * 0.5 * 0.075) * Math.PI;
        if (vs < 0) theta = (-0.445 + (u + 1) * 0.5 * 0.075) * Math.PI;
        var y = -0.22 + v * 0.46;
        out.set(0.432 * Math.sin(theta), y, 0.512 * Math.cos(theta) + 0.02);
      }, 4, 6, 0.032);
      visorGrp.add(enableShadows(new THREE.Mesh(vSide, MAT.aluDark)));
    }

    // Translucent curved camera optical window pane
    var visorPaneGeo = createSculptedShellGeo(function (u, v, out) {
      var theta = u * 0.375 * Math.PI;
      var rx = 0.422;
      var rz = 0.502;
      var y = -0.20 + v * 0.425;
      out.set(rx * Math.sin(theta), y, rz * Math.cos(theta) + 0.02);
    }, 14, 6, 0.014);
    visorGrp.add(new THREE.Mesh(visorPaneGeo, MAT.visorGlass));

    group.add(visorGrp);

    // Zero-allocation onExplode: slide front camera window forward & lift LiDAR crown cap
    group.userData.onExplode = function (t) {
      var u = clampT(t);
      visorGrp.position.z = 0.36 * u;
      crownGrp.position.y = 0.51 + 0.22 * u;
    };

    return group;
  }

  // ===========================================================================
  // 2A. TORSO PART 1: Upper Thoracic Hollow CNC Aluminum Skeleton
  // Assembled Y: [+0.92, +3.36], X: [-0.80, +0.80], Z: [-0.62, +0.62]
  // Houses `compute` in front bay (z: +0.16..+0.62) & `battery` in rear bay (z: -0.58..+0.08)
  // ===========================================================================
  function buildUpperTorsoFrame() {
    var group = new THREE.Group();
    group.name = 'Torso_Upper_Aluminum_Frame';

    // --- Left & Right Hollow Machined Side Bulkhead Plates (at x = +-0.53) ---
    // Drawn in 2D (shapeX = worldZ, shapeY = worldY), then rotateY(-PI/2) -> world (x=thick, y=shapeY, z=shapeX)
    var sideOuter = [
      [-0.58, 1.04],
      [ 0.46, 1.04],
      [ 0.60, 1.62],
      [ 0.60, 2.98],
      [ 0.34, 3.24],
      [-0.40, 3.24],
      [-0.60, 2.96],
      [-0.60, 1.38]
    ];
    // Genuine carved truss lightening cutouts (CW order, strictly inside sideOuter with >=0.10 web walls)
    var sideHoles = [
      createRectHole(-0.24, 2.48, 0.44, 0.66, 0.05), // Upper rear battery-bay window
      createRectHole(-0.24, 1.56, 0.44, 0.62, 0.05), // Lower rear battery-bay window
      createRectHole( 0.32, 2.48, 0.32, 0.66, 0.04), // Upper front compute-bay window
      createRectHole( 0.30, 1.52, 0.30, 0.52, 0.04)  // Lower front weight-reduction cutout
    ];
    var sidePlateGeo = createMachinedPlateGeo(sideOuter, 0.08, sideHoles, 0.065, 0.008);
    sidePlateGeo.rotateY(-Math.PI * 0.5);

    for (var s = -1; s <= 1; s += 2) {
      var plate = enableShadows(new THREE.Mesh(sidePlateGeo, MAT.aluFrame));
      plate.position.set(s * 0.535, 0, 0);
      group.add(plate);

      // Diagonal external reinforcing shoulder outrigger ribs (x: s*0.56 -> s*0.79)
      var outriggerGeo = createMachinedPlateGeo(
        [[-0.36, 2.54], [0.36, 2.54], [0.42, 3.16], [-0.42, 3.16]],
        0.06,
        [createRectHole(0, 2.86, 0.34, 0.24, 0.04)],
        0.055,
        0.006
      );
      outriggerGeo.rotateY(-Math.PI * 0.5);
      var outrigger = enableShadows(new THREE.Mesh(outriggerGeo, MAT.aluBright));
      outrigger.position.set(s * 0.76, 0, 0);
      group.add(outrigger);

      // Shoulder Pitch mounting collar ring on outer shoulder face (x = s*0.79, y = +2.92)
      var shRing = enableShadows(new THREE.Mesh(createRingFlangeGeo(0.26, 0.13, 0.048, 18), MAT.aluBright));
      shRing.rotation.z = Math.PI * 0.5;
      shRing.position.set(s * 0.785, 2.92, 0);
      group.add(shRing);

      // Horizontal structural tie-tubes joining inner bulkhead (s*0.54) to shoulder outrigger (s*0.76)
      addCyl(group, 0.048, 0.048, 0.24, 12, MAT.aluDark, s * 0.65, 3.12,  0.28, 0, 0, Math.PI * 0.5);
      addCyl(group, 0.048, 0.048, 0.24, 12, MAT.aluDark, s * 0.65, 3.12, -0.28, 0, 0, Math.PI * 0.5);
      addCyl(group, 0.046, 0.046, 0.24, 12, MAT.aluDark, s * 0.65, 2.62,  0.26, 0, 0, Math.PI * 0.5);
      addCyl(group, 0.046, 0.046, 0.24, 12, MAT.aluDark, s * 0.65, 2.62, -0.26, 0, 0, Math.PI * 0.5);
      // Lower oblique truss brace from shoulder outrigger down to waist side
      addStrutBetween(group, [s * 0.74, 2.58, 0.22], [s * 0.55, 1.56, 0.36], 0.032, MAT.aluDark, 10);
      addStrutBetween(group, [s * 0.74, 2.58, -0.22], [s * 0.55, 1.56, -0.36], 0.032, MAT.aluDark, 10);
    }

    // --- Internal Perforated Thermal Firewall Bulkhead (z = +0.115) ---
    // Cleanly divides Front Compute Bay (z >= +0.16) from Rear Battery Bay (z <= +0.08)
    var firewallGeo = createMachinedPlateGeo(
      [[-0.50, 1.08], [0.50, 1.08], [0.50, 3.16], [-0.50, 3.16]],
      0.04,
      [
        createRectHole(-0.22, 2.56, 0.30, 0.66, 0.04),
        createRectHole( 0.22, 2.56, 0.30, 0.66, 0.04),
        createRectHole(-0.22, 1.62, 0.30, 0.62, 0.04),
        createRectHole( 0.22, 1.62, 0.30, 0.62, 0.04)
      ],
      0.026,
      0.004
    );
    var firewall = enableShadows(new THREE.Mesh(firewallGeo, MAT.aluDark));
    firewall.position.set(0, 0, 0.115);
    group.add(firewall);

    // --- Open Front Compute-Bay Frame (z = +0.60, open center for compute box) ---
    var frontFrameGeo = createMachinedPlateGeo(
      [[-0.56, 1.08], [0.56, 1.08], [0.56, 3.14], [-0.56, 3.14]],
      0.06,
      [
        createRectHole(0, 2.36, 0.94, 1.20, 0.05), // Main compute bay opening
        createRectHole(-0.22, 1.38, 0.32, 0.34, 0.04), // Lower left lightening window
        createRectHole( 0.22, 1.38, 0.32, 0.34, 0.04)  // Lower right lightening window
      ],
      0.042,
      0.006
    );
    var frontFrame = enableShadows(new THREE.Mesh(frontFrameGeo, MAT.aluBright));
    frontFrame.position.set(0, 0, 0.595);
    group.add(frontFrame);

    // --- Open Rear Battery-Bay Frame (z = -0.595, open window for battery pack) ---
    var rearFrameGeo = createMachinedPlateGeo(
      [[-0.56, 1.08], [0.56, 1.08], [0.56, 3.14], [-0.56, 3.14]],
      0.06,
      [
        createRectHole(0, 2.00, 0.94, 1.82, 0.05) // Full rear battery slide-in bay opening
      ],
      0.042,
      0.006
    );
    var rearFrame = enableShadows(new THREE.Mesh(rearFrameGeo, MAT.aluBright));
    rearFrame.position.set(0, 0, -0.595);
    group.add(rearFrame);

    // --- Upper Clavicle Deck & Neck Collar Ring (y = +3.18..+3.36) ---
    var topDeckGeo = createMachinedPlateGeo(
      [[-0.64, -0.44], [0.64, -0.44], [0.64, 0.44], [-0.64, 0.44]],
      0.10,
      [
        createRectHole(-0.38, 0, 0.24, 0.46, 0.05),
        createRectHole( 0.38, 0, 0.24, 0.46, 0.05)
      ],
      0.065,
      0.008
    );
    topDeckGeo.rotateX(-Math.PI * 0.5);
    var topDeck = enableShadows(new THREE.Mesh(topDeckGeo, MAT.aluFrame));
    topDeck.position.set(0, 3.22, 0);
    group.add(topDeck);

    // Machined Neck Mounting Ring (top at y = +3.36, mating cleanly under head neck base at +3.38)
    var neckRing = enableShadows(new THREE.Mesh(createRingFlangeGeo(0.28, 0.16, 0.11, 20), MAT.aluBright));
    neckRing.position.set(0, 3.305, 0);
    group.add(neckRing);

    // --- Lower Thoracic Floor Deck & Waist Yaw Mounting Ring (y = +0.92..+1.06) ---
    var botDeckGeo = createMachinedPlateGeo(
      [[-0.56, -0.56], [0.56, -0.56], [0.56, 0.48], [-0.56, 0.48]],
      0.08,
      [
        createRectHole(-0.32, -0.18, 0.22, 0.34, 0.04),
        createRectHole( 0.32, -0.18, 0.22, 0.34, 0.04)
      ],
      0.065,
      0.008
    );
    botDeckGeo.rotateX(-Math.PI * 0.5);
    var botDeck = enableShadows(new THREE.Mesh(botDeckGeo, MAT.aluFrame));
    botDeck.position.set(0, 1.03, 0);
    group.add(botDeck);

    var waistFlange = enableShadows(new THREE.Mesh(createRingFlangeGeo(0.37, 0.21, 0.075, 22), MAT.aluBright));
    waistFlange.position.set(0, 0.955, 0);
    group.add(waistFlange);

    // Horizontal cross-bars linking left/right bulkheads below compute bay
    addCyl(group, 0.036, 0.036, 1.06, 12, MAT.aluDark, 0, 1.72, 0.44, 0, 0, Math.PI * 0.5);
    addCyl(group, 0.036, 0.036, 1.06, 12, MAT.aluDark, 0, 3.04, 0.42, 0, 0, Math.PI * 0.5);

    // Instanced CNC Socket-Head Bolts along shoulder rings, front/rear frames & waist flange
    var bolts = [];
    var k, ang;
    for (k = 0; k < 10; k++) {
      ang = (k / 10) * Math.PI * 2;
      bolts.push({ x: -0.81, y: 2.92 + Math.sin(ang) * 0.205, z: Math.cos(ang) * 0.205, sx: 0.015, sy: 0.022, sz: 0.015, rz: Math.PI * 0.5 });
      bolts.push({ x:  0.81, y: 2.92 + Math.sin(ang) * 0.205, z: Math.cos(ang) * 0.205, sx: 0.015, sy: 0.022, sz: 0.015, rz: Math.PI * 0.5 });
    }
    for (k = 0; k < 12; k++) {
      ang = (k / 12) * Math.PI * 2;
      bolts.push({ x: Math.cos(ang) * 0.30, y: 0.92, z: Math.sin(ang) * 0.30, sx: 0.016, sy: 0.024, sz: 0.016 });
    }
    var frameBoltYs = [1.16, 1.66, 2.36, 3.04];
    for (k = 0; k < frameBoltYs.length; k++) {
      bolts.push({ x: -0.50, y: frameBoltYs[k], z:  0.62, sx: 0.015, sy: 0.02, sz: 0.015, rx: Math.PI * 0.5 });
      bolts.push({ x:  0.50, y: frameBoltYs[k], z:  0.62, sx: 0.015, sy: 0.02, sz: 0.015, rx: Math.PI * 0.5 });
      bolts.push({ x: -0.50, y: frameBoltYs[k], z: -0.62, sx: 0.015, sy: 0.02, sz: 0.015, rx: Math.PI * 0.5 });
      bolts.push({ x:  0.50, y: frameBoltYs[k], z: -0.62, sx: 0.015, sy: 0.02, sz: 0.015, rx: Math.PI * 0.5 });
    }
    group.add(buildInstanced(GEO_CYL_8, MAT.boltSteel, bolts));

    return group;
  }

  // ===========================================================================
  // 2B. TORSO PART 2: Lower Pelvic Hollow CNC Aluminum Chassis
  // Assembled Y: [-0.56, +0.36], X: [-0.74, +0.74], Z: [-0.40, +0.40]
  // ===========================================================================
  function buildPelvisFrame() {
    var group = new THREE.Group();
    group.name = 'Torso_Lower_Pelvis_Chassis';

    // Front & Rear sculpted CNC pelvic saddle plates (at z = +-0.30) with lightening cutouts
    var pelvisOuter = [
      [-0.72, -0.28],
      [-0.24, -0.54],
      [ 0.24, -0.54],
      [ 0.72, -0.28],
      [ 0.64,  0.04],
      [ 0.36,  0.14],
      [-0.36,  0.14],
      [-0.64,  0.04]
    ];
    var pelvisHoles = [
      createRectHole(0, -0.22, 0.26, 0.34, 0.05),
      createRectHole(-0.42, -0.14, 0.24, 0.16, 0.04),
      createRectHole( 0.42, -0.14, 0.24, 0.16, 0.04)
    ];
    var pelvisPlateGeo = createMachinedPlateGeo(pelvisOuter, 0.06, pelvisHoles, 0.052, 0.007);

    var frontP = enableShadows(new THREE.Mesh(pelvisPlateGeo, MAT.aluFrame));
    frontP.position.set(0, 0, 0.295);
    group.add(frontP);

    var rearP = enableShadows(new THREE.Mesh(pelvisPlateGeo, MAT.aluFrame));
    rearP.position.set(0, 0, -0.295);
    group.add(rearP);

    // Central pelvic core cross-deck & IMU / power manifold module inside hollow cavity
    addBox(group, 0.44, 0.06, 0.56, MAT.aluBright, 0, 0.06, 0);
    addBox(group, 0.38, 0.06, 0.52, MAT.aluBright, 0, -0.51, 0);
    addBox(group, 0.24, 0.22, 0.34, MAT.actCap, 0, -0.22, 0); // Central pelvic IMU + power bus box
    addBox(group, 0.18, 0.03, 0.28, MAT.copper, 0, -0.10, 0); // Copper power rail bar

    // Twin Upper Waist-Pitch Clevis Ears (x = +-0.30, rising up to y = +0.42 to hold Waist Pitch X-axis!)
    for (var s = -1; s <= 1; s += 2) {
      addBox(group, 0.068, 0.38, 0.30, MAT.aluBright, s * 0.30, 0.25, 0);
      addCyl(group, 0.14, 0.14, 0.08, 16, MAT.aluDark, s * 0.30, 0.36, 0, 0, 0, Math.PI * 0.5);
      addCyl(group, 0.065, 0.065, 0.10, 12, MAT.steelChrome, s * 0.30, 0.36, 0, 0, 0, Math.PI * 0.5);

      // Left & Right Hip Yaw Mounting Wings & Socket Rings (centered at x = s*0.54, y = -0.28)
      addBox(group, 0.36, 0.075, 0.58, MAT.aluFrame, s * 0.54, -0.24, 0);
      var hipRing = enableShadows(new THREE.Mesh(createRingFlangeGeo(0.24, 0.11, 0.065, 18), MAT.aluBright));
      hipRing.position.set(s * 0.54, -0.295, 0);
      group.add(hipRing);

      // Outer structural side gusset plates linking hip wing to pelvic spine
      addStrutBetween(group, [s * 0.70, -0.22,  0.24], [s * 0.34, 0.06,  0.24], 0.034, MAT.aluDark, 10);
      addStrutBetween(group, [s * 0.70, -0.22, -0.24], [s * 0.34, 0.06, -0.24], 0.034, MAT.aluDark, 10);
    }

    // Pelvic fastener array
    var pBolts = [];
    for (var pb = 0; pb < 8; pb++) {
      var pa = (pb / 8) * Math.PI * 2;
      pBolts.push({ x: -0.54 + Math.cos(pa) * 0.19, y: -0.328, z: Math.sin(pa) * 0.19, sx: 0.015, sy: 0.02, sz: 0.015 });
      pBolts.push({ x:  0.54 + Math.cos(pa) * 0.19, y: -0.328, z: Math.sin(pa) * 0.19, sx: 0.015, sy: 0.02, sz: 0.015 });
    }
    group.add(buildInstanced(GEO_CYL_8, MAT.boltSteel, pBolts));

    return group;
  }

  // ===========================================================================
  // 3. COMPUTE: Main Thoracic Avionics & AI Compute Box
  // Assembled center: (0, +2.36, +0.39), X:[-0.45,+0.45], Y:[+1.78,+2.94], Z:[+0.16,+0.62]
  // onExplode(t): slides front finned heatsink cover forward to expose PCB & SoCs
  // ===========================================================================
  function buildComputeBox() {
    var group = new THREE.Group();
    group.name = 'Main_Compute_Box';
    group.position.set(0, 2.36, 0.39);

    // --- Rear Machined Enclosure Chassis (local z: -0.23..+0.02) ---
    addBox(group, 0.88, 1.14, 0.14, MAT.aluDark, 0, 0, -0.15); // Rear base chassis
    // Side mounting flanges with captive screw tabs
    for (var s = -1; s <= 1; s += 2) {
      addBox(group, 0.055, 1.14, 0.24, MAT.aluFrame, s * 0.43, 0, -0.05);
      addBox(group, 0.09, 0.12, 0.04, MAT.aluBright, s * 0.47,  0.46, -0.14);
      addBox(group, 0.09, 0.12, 0.04, MAT.aluBright, s * 0.47, -0.46, -0.14);
    }
    addBox(group, 0.86, 0.05, 0.24, MAT.aluFrame, 0,  0.555, -0.05); // Top wall
    addBox(group, 0.86, 0.05, 0.24, MAT.aluFrame, 0, -0.555, -0.05); // Bottom wall

    // --- Main Multi-Layer Compute Motherboard PCB (local z: -0.06..-0.02) ---
    addBox(group, 0.78, 1.04, 0.036, MAT.pcbGreen, 0, 0, -0.045);

    // Dual High-Performance Compute SoC Packages (Upper AI SoC + Lower Real-Time Control SoC)
    var socYs = [0.21, -0.22];
    for (var si = 0; si < socYs.length; si++) {
      var sy = socYs[si];
      addBox(group, 0.34, 0.32, 0.024, MAT.vrmDark, 0, sy, -0.015); // Organic package substrate
      addBox(group, 0.28, 0.26, 0.028, MAT.socLid,  0, sy,  0.008); // Nickel heat spreader lid
      addBox(group, 0.24, 0.22, 0.006, MAT.aluBright, 0, sy, 0.024); // TIM contact pad
    }

    // Instanced VRM Power Inductors, SMD Capacitors & High-Speed I/O Pins
    var vrms = [];
    var smds = [];
    var pins = [];
    for (var vr = -3; vr <= 3; vr++) {
      vrms.push({ x: -0.28, y: vr * 0.11, z: -0.004, sx: 0.075, sy: 0.075, sz: 0.042 });
      vrms.push({ x:  0.28, y: vr * 0.11, z: -0.004, sx: 0.075, sy: 0.075, sz: 0.042 });
    }
    for (var sc = -5; sc <= 5; sc++) {
      smds.push({ x: sc * 0.055, y:  0.42, z: -0.016, sx: 0.032, sy: 0.052, sz: 0.024 });
      smds.push({ x: sc * 0.055, y:  0.00, z: -0.016, sx: 0.032, sy: 0.044, sz: 0.024 });
      smds.push({ x: sc * 0.055, y: -0.43, z: -0.016, sx: 0.032, sy: 0.052, sz: 0.024 });
    }
    // Top & bottom board-to-board gold connector header arrays
    for (var hp = -6; hp <= 6; hp++) {
      pins.push({ x: hp * 0.048, y:  0.50, z: -0.012, sx: 0.018, sy: 0.055, sz: 0.026 });
      pins.push({ x: hp * 0.048, y: -0.50, z: -0.012, sx: 0.018, sy: 0.055, sz: 0.026 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.vrmDark, vrms));
    group.add(buildInstanced(GEO_BOX, MAT.copper, smds));
    group.add(buildInstanced(GEO_BOX, MAT.brass, pins));

    // Top & Bottom External Circular Aviation I/O Bulkhead Connectors (for Head, Arms, Legs, Battery)
    var ioXs = [-0.28, -0.10, 0.10, 0.28];
    for (var io = 0; io < ioXs.length; io++) {
      addCyl(group, 0.040, 0.040, 0.06, 12, MAT.clampMeta, ioXs[io],  0.60, -0.05);
      addCyl(group, 0.026, 0.026, 0.07, 10, io % 2 === 0 ? MAT.cableData : MAT.cableHV, ioXs[io],  0.605, -0.05);
      addCyl(group, 0.040, 0.040, 0.06, 12, MAT.clampMeta, ioXs[io], -0.60, -0.05);
      addCyl(group, 0.026, 0.026, 0.07, 10, io % 2 === 0 ? MAT.cableHV : MAT.cableData, ioXs[io], -0.605, -0.05);
    }

    // --- Animated Front Skived-Fin Aluminum Heatsink Cover (local z: +0.05..+0.23) ---
    var heatsinkGrp = new THREE.Group();
    heatsinkGrp.position.set(0, 0, 0.06);

    // Base coldplate with embedded twin copper heatpipes
    addBox(heatsinkGrp, 0.86, 1.12, 0.036, MAT.aluBright, 0, 0, 0);
    addCyl(heatsinkGrp, 0.022, 0.022, 0.92, 10, MAT.copper, -0.12, 0, -0.016);
    addCyl(heatsinkGrp, 0.022, 0.022, 0.92, 10, MAT.copper,  0.12, 0, -0.016);

    // 19 Skived vertical aluminum cooling fins (InstancedMesh)
    var fins = [];
    for (var fi = -9; fi <= 9; fi++) {
      // Leave central pocket around cooling blower hub
      var fx = fi * 0.042;
      if (Math.abs(fx) < 0.18) {
        fins.push({ x: fx, y:  0.37, z: 0.075, sx: 0.014, sy: 0.34, sz: 0.12 });
        fins.push({ x: fx, y: -0.37, z: 0.075, sx: 0.014, sy: 0.34, sz: 0.12 });
      } else {
        fins.push({ x: fx, y: 0, z: 0.075, sx: 0.014, sy: 1.06, sz: 0.12 });
      }
    }
    heatsinkGrp.add(buildInstanced(GEO_BOX, MAT.heatsink, fins));

    // Integrated low-profile axial blower shroud & turbine rotor in center of heatsink
    var fanRing = enableShadows(new THREE.Mesh(createRingFlangeGeo(0.20, 0.165, 0.11, 20), MAT.aluDark));
    fanRing.rotation.x = Math.PI * 0.5;
    fanRing.position.set(0, 0, 0.075);
    heatsinkGrp.add(fanRing);
    addCyl(heatsinkGrp, 0.062, 0.062, 0.08, 14, MAT.actCap, 0, 0, 0.075, Math.PI * 0.5, 0, 0);
    var blades = [];
    for (var bl = 0; bl < 9; bl++) {
      var ba = (bl / 9) * Math.PI * 2;
      blades.push({
        x: Math.cos(ba) * 0.11,
        y: Math.sin(ba) * 0.11,
        z: 0.072,
        sx: 0.085,
        sy: 0.022,
        sz: 0.042,
        rx: 0.35,
        rz: ba + 0.35
      });
    }
    heatsinkGrp.add(buildInstanced(GEO_BOX, MAT.ventDark, blades));

    // Corner captive cover bolts
    var coverBolts = [
      { x: -0.38, y:  0.50, z: 0.04, sx: 0.02, sy: 0.05, sz: 0.02, rx: Math.PI * 0.5 },
      { x:  0.38, y:  0.50, z: 0.04, sx: 0.02, sy: 0.05, sz: 0.02, rx: Math.PI * 0.5 },
      { x: -0.38, y: -0.50, z: 0.04, sx: 0.02, sy: 0.05, sz: 0.02, rx: Math.PI * 0.5 },
      { x:  0.38, y: -0.50, z: 0.04, sx: 0.02, sy: 0.05, sz: 0.02, rx: Math.PI * 0.5 }
    ];
    heatsinkGrp.add(buildInstanced(GEO_CYL_8, MAT.boltSteel, coverBolts));
    group.add(heatsinkGrp);

    group.userData.onExplode = function (t) {
      var u = clampT(t);
      heatsinkGrp.position.z = 0.06 + 0.30 * u;
    };

    return group;
  }

  // ===========================================================================
  // 4. BATTERY: High-Density Thoracic Cylindrical-Cell Battery Pack
  // Assembled center: (0, +2.00, -0.25), X:[-0.46,+0.46], Y:[+1.10,+2.90], Z:[-0.58,+0.08]
  // Shows 56 cylindrical 21700-style cells (7 x 4 x 2 tiers) + busbars + BMS board
  // ===========================================================================
  function buildBatteryPack() {
    var group = new THREE.Group();
    group.name = 'Thoracic_Battery_Pack';
    group.position.set(0, 2.00, -0.25);

    // --- Open-Frame Aluminum Battery Cage (so cell silhouette is readable even closed!) ---
    // Base dock plate with blind-mate high-current power blades (local y: -0.90..-0.82)
    addBox(group, 0.90, 0.075, 0.62, MAT.battFrame, 0, -0.855, 0);
    addBox(group, 0.24, 0.05, 0.14, MAT.vrmDark, 0, -0.89, 0.16);
    addBox(group, 0.032, 0.07, 0.09, MAT.copper, -0.055, -0.91, 0.16); // HV+ blade
    addBox(group, 0.032, 0.07, 0.09, MAT.copper,  0.055, -0.91, 0.16); // HV- blade

    // Central structural tier separator deck & front retainer wall
    addBox(group, 0.88, 0.052, 0.58, MAT.aluFrame, 0, -0.04, 0);
    addBox(group, 0.88, 1.66, 0.036, MAT.battFrame, 0, -0.03, 0.305); // Front thermal plate

    // 4 Corner vertical extruded aluminum rails (keeps sides & rear open to show cylindrical cells!)
    var railCorners = [
      [-0.43,  0.29], [ 0.43,  0.29],
      [-0.43, -0.29], [ 0.43, -0.29]
    ];
    for (var rc = 0; rc < railCorners.length; rc++) {
      addBox(group, 0.055, 1.72, 0.055, MAT.aluBright, railCorners[rc][0], -0.02, railCorners[rc][1]);
    }
    // Side horizontal retention straps
    for (var ss = -1; ss <= 1; ss += 2) {
      addBox(group, 0.030, 0.075, 0.56, MAT.aluDark, ss * 0.445,  0.34, 0);
      addBox(group, 0.030, 0.075, 0.56, MAT.aluDark, ss * 0.445, -0.44, 0);
    }

    // --- 56 Cylindrical Lithium-Ion Cells (7 cols along X x 4 rows along Z x 2 vertical tiers) ---
    var cellBodies = [];
    var cellCaps = [];
    var cellRings = [];
    var tierCentersY = [-0.45, 0.34]; // Lower tier & Upper tier
    var cellH = 0.67;
    var cellR = 0.048;

    for (var tier = 0; tier < 2; tier++) {
      var cy = tierCentersY[tier];
      for (var ix = 0; ix < 7; ix++) {
        var cx = -0.336 + ix * 0.112;
        for (var iz = 0; iz < 4; iz++) {
          // Subtle honeycomb stagger between even & odd Z rows
          var cz = -0.186 + iz * 0.120;
          var xOff = (iz % 2 === 1 && ix < 6) ? 0.018 : -0.008;
          var px = cx + xOff;
          cellBodies.push({ x: px, y: cy, z: cz, sx: cellR, sy: cellH, sz: cellR });
          cellRings.push({ x: px, y: cy + cellH * 0.5 + 0.006, z: cz, sx: cellR * 0.94, sy: 0.010, sz: cellR * 0.94 });
          cellCaps.push({ x: px, y: cy + cellH * 0.5 + 0.018, z: cz, sx: cellR * 0.56, sy: 0.018, sz: cellR * 0.56 });
        }
      }
    }
    group.add(buildInstanced(GEO_CYL_12, MAT.battCell, cellBodies));
    group.add(buildInstanced(GEO_CYL_12, MAT.battInsulator, cellRings));
    group.add(buildInstanced(GEO_CYL_12, MAT.battCap, cellCaps));

    // Welded Nickel Series-Parallel Interconnect Busbar Strips across cell tops
    var busbars = [];
    for (var bt = 0; bt < 2; bt++) {
      var by = tierCentersY[bt] + cellH * 0.5 + 0.029;
      for (var bz = 0; bz < 4; bz++) {
        busbars.push({ x: 0, y: by, z: -0.186 + bz * 0.120, sx: 0.78, sy: 0.008, sz: 0.046 });
      }
      // Side copper collector rails linking rows
      busbars.push({ x: -0.39, y: by, z: 0, sx: 0.036, sy: 0.012, sz: 0.44 });
      busbars.push({ x:  0.39, y: by, z: 0, sx: 0.036, sy: 0.012, sz: 0.44 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.battCap, busbars));

    // --- Animated Top BMS Control Module & Carry Handle (lifts upward on explode!) ---
    var bmsGrp = new THREE.Group();
    bmsGrp.position.set(0, 0.78, 0);
    addBox(bmsGrp, 0.86, 0.045, 0.58, MAT.battFrame, 0, 0.02, 0);
    addBox(bmsGrp, 0.76, 0.032, 0.46, MAT.pcbGreen, 0, -0.02, 0); // BMS balancing PCB
    // Balancing MOSFETs & voltage-sense connector on BMS
    var bmsChips = [];
    for (var bc = -3; bc <= 3; bc++) {
      bmsChips.push({ x: bc * 0.095, y: 0.06, z: -0.12, sx: 0.056, sy: 0.028, sz: 0.072 });
      bmsChips.push({ x: bc * 0.095, y: 0.06, z:  0.10, sx: 0.056, sy: 0.028, sz: 0.072 });
    }
    bmsGrp.add(buildInstanced(GEO_BOX, MAT.vrmDark, bmsChips));
    // High-voltage orange telemetry tap plug
    addBox(bmsGrp, 0.14, 0.055, 0.09, MAT.cableHV, -0.28, 0.07, 0.18);
    // Ergonomic recessed machined carry handle on top
    addBox(bmsGrp, 0.045, 0.09, 0.055, MAT.aluBright, -0.20, 0.08, 0);
    addBox(bmsGrp, 0.045, 0.09, 0.055, MAT.aluBright,  0.20, 0.08, 0);
    addCyl(bmsGrp, 0.026, 0.026, 0.44, 12, MAT.aluDark, 0, 0.11, 0, 0, 0, Math.PI * 0.5);
    group.add(bmsGrp);

    // --- Animated Rear Windowed Protective Cover Plate (slides backward on explode!) ---
    var rearCoverGrp = new THREE.Group();
    rearCoverGrp.position.set(0, -0.03, -0.315);
    var coverGeo = createMachinedPlateGeo(
      [[-0.44, -0.82], [0.44, -0.82], [0.44, 0.82], [-0.44, 0.82]],
      0.04,
      [
        createRectHole(0,  0.38, 0.70, 0.60, 0.04), // Upper inspection window showing cells!
        createRectHole(0, -0.40, 0.70, 0.60, 0.04)  // Lower inspection window showing cells!
      ],
      0.028,
      0.004
    );
    rearCoverGrp.add(enableShadows(new THREE.Mesh(coverGeo, MAT.aluBright)));
    // Subtle state-of-charge LED strip along upper bar
    addBox(rearCoverGrp, 0.28, 0.024, 0.034, MAT.ledAccent, 0, 0.75, -0.006);
    group.add(rearCoverGrp);

    group.userData.onExplode = function (t) {
      var u = clampT(t);
      bmsGrp.position.y = 0.78 + 0.24 * u;
      rearCoverGrp.position.z = -0.315 - 0.30 * u;
    };

    return group;
  }

  // ===========================================================================
  // 5. ROTACT: Cylindrical Rotary Joint Actuator Factory (QDD / Harmonic Servo)
  // Built around local Y axis (output at +L/2, encoder cap at -L/2), then oriented.
  // onExplode(t): shifts output flange & encoder cap axially to reveal stator coils & gears!
  // ===========================================================================
  function buildRotaryActuator(cfg) {
    var group = new THREE.Group();
    group.name = cfg.name;
    group.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);

    var R = cfg.r;
    var L = cfg.len;

    // Oriented core container whose local +Y points along the actuator's output axis
    var core = new THREE.Group();
    if (cfg.axis === 'x') {
      core.rotation.set(0, 0, cfg.dir > 0 ? -Math.PI * 0.5 : Math.PI * 0.5);
    } else if (cfg.axis === 'z') {
      core.rotation.set(cfg.dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0, 0);
    } else if (cfg.axis === 'y' && cfg.dir < 0) {
      core.rotation.set(Math.PI, 0, 0);
    }
    if (cfg.tiltZ) {
      group.rotation.z = cfg.tiltZ;
    }
    group.add(core);

    // 1. Main Stepped Cylindrical Stator Housing (center 58% of L)
    var bodyH = L * 0.56;
    addCyl(core, R, R, bodyH, 20, MAT.actHousing, 0, -L * 0.02, 0);

    // Circumferential anodized cooling fin rings around stator barrel
    var finCount = L > 0.32 ? 4 : 3;
    for (var f = 0; f < finCount; f++) {
      var fy = -bodyH * 0.36 + (f / Math.max(1, finCount - 1)) * (bodyH * 0.72);
      addCyl(core, R * 1.045, R * 1.045, bodyH * 0.09, 20, MAT.actFin, 0, fy - L * 0.02, 0);
    }

    // 2. Internal Copper Stator Winding Ring & Precision Planetary/Harmonic Gear Ring
    // Positioned right behind output flange -> revealed as output flange slides out on explode!
    addCyl(core, R * 0.82, R * 0.82, L * 0.18, 18, MAT.copper, 0, L * 0.24, 0);
    addCyl(core, R * 0.56, R * 0.56, L * 0.22, 16, MAT.aluDark, 0, L * 0.26, 0);
    var gearTeeth = [];
    var toothN = 14;
    for (var gt = 0; gt < toothN; gt++) {
      var ga = (gt / toothN) * Math.PI * 2;
      gearTeeth.push({
        x: Math.cos(ga) * R * 0.60,
        y: L * 0.28,
        z: Math.sin(ga) * R * 0.60,
        sx: R * 0.11,
        sy: L * 0.16,
        sz: R * 0.11,
        ry: -ga
      });
    }
    core.add(buildInstanced(GEO_BOX, MAT.steelChrome, gearTeeth));

    // Radial brass power/encoder cable gland boss on side of stator housing
    var glandAngle = cfg.glandAngle !== undefined ? cfg.glandAngle : Math.PI;
    var gx = Math.cos(glandAngle) * (R + 0.025);
    var gz = Math.sin(glandAngle) * (R + 0.025);
    addCyl(core, R * 0.14, R * 0.16, 0.06, 10, MAT.brass, gx, -L * 0.12, gz, 0, -glandAngle, Math.PI * 0.5);

    // 3. Animated Front Cross-Roller Output Flange (local y around +L*0.42)
    var outGrp = new THREE.Group();
    outGrp.position.set(0, L * 0.36, 0);
    var outFlangeGeo = createRingFlangeGeo(R * 0.94, R * 0.34, L * 0.16, 20);
    outGrp.add(enableShadows(new THREE.Mesh(outFlangeGeo, MAT.actFlange)));
    // Raised precision inner piloting lip
    var pilotGeo = createRingFlangeGeo(R * 0.64, R * 0.36, L * 0.08, 16);
    var pilot = enableShadows(new THREE.Mesh(pilotGeo, MAT.aluBright));
    pilot.position.y = L * 0.10;
    outGrp.add(pilot);

    // Circle of 10 stainless output flange socket-head bolts
    var outBolts = [];
    var boltN = R > 0.20 ? 10 : 8;
    for (var ob = 0; ob < boltN; ob++) {
      var oa = (ob / boltN) * Math.PI * 2;
      outBolts.push({
        x: Math.cos(oa) * R * 0.77,
        y: L * 0.09,
        z: Math.sin(oa) * R * 0.77,
        sx: Math.max(0.012, R * 0.062),
        sy: L * 0.07,
        sz: Math.max(0.012, R * 0.062)
      });
    }
    outGrp.add(buildInstanced(GEO_CYL_8, MAT.boltSteel, outBolts));
    core.add(outGrp);

    // 4. Animated Rear Magnetic Encoder Cap & Heat-Spreader Backplate (local y around -L*0.40)
    var rearGrp = new THREE.Group();
    rearGrp.position.set(0, -L * 0.37, 0);
    addCyl(rearGrp, R * 0.92, R * 0.86, L * 0.18, 18, MAT.actCap, 0, 0, 0);
    addCyl(rearGrp, R * 0.44, R * 0.44, L * 0.07, 14, MAT.aluBright, 0, -L * 0.10, 0);
    var rearBolts = [];
    for (var rb = 0; rb < 6; rb++) {
      var ra = (rb / 6) * Math.PI * 2;
      rearBolts.push({
        x: Math.cos(ra) * R * 0.68,
        y: -L * 0.09,
        z: Math.sin(ra) * R * 0.68,
        sx: Math.max(0.011, R * 0.055),
        sy: L * 0.06,
        sz: Math.max(0.011, R * 0.055)
      });
    }
    rearGrp.add(buildInstanced(GEO_CYL_8, MAT.boltSteel, rearBolts));
    core.add(rearGrp);

    // 5. Optional Structural Coupling Clevis / Yoke Brackets (in group's world-aligned local space)
    if (cfg.bracket === 'shoulder_pitch_yoke') {
      // Compact CNC L-yoke stepping outboard from Shoulder Pitch to Shoulder Roll rear face
      var sDir = cfg.side;
      addBox(group, 0.055, 0.24, 0.24, MAT.aluFrame, sDir * (L * 0.5 + 0.03), 0, -0.02);
      addBox(group, 0.26, 0.20, 0.055, MAT.aluFrame, sDir * (L * 0.5 + 0.14), 0, -0.175);
    } else if (cfg.bracket === 'shoulder_yaw_humerus') {
      // Upper twin yoke up to Shoulder Roll + lower sleek machined aluminum humerus fork down to Elbow
      addBox(group, 0.055, 0.24, 0.22, MAT.aluFrame, -0.16,  0.34, 0);
      addBox(group, 0.055, 0.24, 0.22, MAT.aluFrame,  0.16,  0.34, 0);
      addBox(group, 0.36,  0.055, 0.22, MAT.aluBright, 0,    0.24, 0);
      // Lower twin-strut humerus truss bridging Shoulder Yaw output (y=-0.22) down to Elbow cheek (y=-0.74)
      addBox(group, 0.34, 0.055, 0.20, MAT.aluBright, 0, -0.26, 0);
      addStrutBetween(group, [-0.14, -0.26,  0.06], [-0.16, -0.76,  0.04], 0.030, MAT.aluFrame, 10);
      addStrutBetween(group, [ 0.14, -0.26,  0.06], [ 0.16, -0.76,  0.04], 0.030, MAT.aluFrame, 10);
      addStrutBetween(group, [-0.14, -0.26, -0.06], [-0.16, -0.76, -0.04], 0.030, MAT.aluDark,  10);
      addStrutBetween(group, [ 0.14, -0.26, -0.06], [ 0.16, -0.76, -0.04], 0.030, MAT.aluDark,  10);
      // Cross stiffener bar
      addCyl(group, 0.028, 0.028, 0.32, 10, MAT.aluDark, 0, -0.52, 0, 0, 0, Math.PI * 0.5);
    } else if (cfg.bracket === 'hip_yaw_yoke') {
      // Compact vertical clevis yoke stepping down from Hip Yaw output to Hip Roll rear mount
      addBox(group, 0.34, 0.055, 0.24, MAT.aluBright, 0, -0.14, -0.06);
      addBox(group, 0.28, 0.26, 0.055, MAT.aluFrame, 0, -0.28, -0.27);
    } else if (cfg.bracket === 'hip_pitch_crank') {
      // Heavy CNC coupling collar & lateral cheek boss linking Hip Roll to Hip Pitch
      var hpS = cfg.side;
      addBox(group, 0.065, 0.26, 0.28, MAT.aluBright, -hpS * 0.14, 0, -0.04);
      // Heavy downward crank horn connecting Hip Pitch output to Thigh Front linear actuator top
      addBox(group, 0.14, 0.28, 0.16, MAT.aluDark, -hpS * 0.15, -0.22, 0.12, 0.18, 0, hpS * 0.35);
    } else if (cfg.bracket === 'wrist_gimbal') {
      // Compact 2-DOF universal gimbal ring on top & palm quick-lock flange on bottom
      addBox(group, 0.22, 0.045, 0.18, MAT.aluBright, 0,  0.155, 0);
      addCyl(group, 0.030, 0.030, 0.24, 10, MAT.steelChrome, 0, 0.175, 0, 0, 0, Math.PI * 0.5);
      addCyl(group, 0.135, 0.135, 0.042, 16, MAT.aluBright, 0, -0.14, 0);
    }

    var outBaseY = L * 0.36;
    var rearBaseY = -L * 0.37;
    var slideDist = Math.min(0.11, L * 0.28);
    group.userData.onExplode = function (t) {
      var u = clampT(t);
      outGrp.position.y = outBaseY + slideDist * u;
      rearGrp.position.y = rearBaseY - slideDist * 0.65 * u;
    };

    return group;
  }

  // ===========================================================================
  // 6. LINACT: Slender Roller-Screw Linear Actuator Builders (Forearm, Thigh, Shin)
  // Each linear actuator features honed aluminum motor+screw barrel, cooling collars,
  // brass/steel wiper gland, gleaming stainless chrome pushrod, and spherical rod-end clevis.
  // onExplode(t): smoothly strokes the chrome pushrod outward to showcase linear motion!
  // ===========================================================================

  // Reusable sub-assembly builder for one vertical linear actuator barrel + chrome pushrod
  function addSingleLinearCylinder(parent, x, z, yTop, barrelLen, barrelR, rodLen, rodR) {
    var barrelGrp = new THREE.Group();
    barrelGrp.position.set(x, yTop, z);
    parent.add(barrelGrp);

    // Upper trunnion eye & clevis pin
    addCyl(barrelGrp, barrelR * 0.86, barrelR * 0.86, 0.055, 14, MAT.linCollar, 0, 0, 0, 0, 0, Math.PI * 0.5);
    addCyl(barrelGrp, barrelR * 0.42, barrelR * 0.42, barrelR * 2.2, 10, MAT.steelChrome, 0, 0, 0, 0, 0, Math.PI * 0.5);

    // Top magnetic encoder cap & lateral cable gland
    var capY = -barrelR * 0.55 - 0.045;
    addCyl(barrelGrp, barrelR * 0.94, barrelR * 1.02, 0.09, 16, MAT.actCap, 0, capY, 0);
    addCyl(barrelGrp, barrelR * 0.24, barrelR * 0.24, barrelR * 0.7, 10, MAT.brass, 0, capY, -barrelR * 1.05, Math.PI * 0.5, 0, 0);

    // Main honed cylindrical motor + roller-screw barrel
    var bCenterY = capY - 0.045 - barrelLen * 0.5;
    addCyl(barrelGrp, barrelR, barrelR, barrelLen, 18, MAT.linBarrel, 0, bCenterY, 0);

    // Machined circumferential cooling/stiffening collar bands along upper motor section
    var rings = 4;
    for (var ri = 0; ri < rings; ri++) {
      var ry = capY - 0.11 - ri * (barrelLen * 0.12);
      addCyl(barrelGrp, barrelR * 1.09, barrelR * 1.09, barrelLen * 0.045, 18, MAT.actFin, 0, ry, 0);
    }

    // Lower gland seal collar & brass wiper nut at barrel exit
    var exitY = capY - 0.045 - barrelLen;
    addCyl(barrelGrp, barrelR * 1.08, barrelR * 0.92, 0.068, 16, MAT.linCollar, 0, exitY - 0.025, 0);
    addCyl(barrelGrp, rodR * 1.65, rodR * 1.55, 0.036, 12, MAT.brass, 0, exitY - 0.070, 0);

    // Animated Gleaming Stainless Chrome Pushrod + Spherical Heim Ball-Joint Rod End
    var rodGrp = new THREE.Group();
    rodGrp.position.set(0, exitY - 0.06, 0);
    barrelGrp.add(rodGrp);

    // Chrome piston shaft
    addCyl(rodGrp, rodR, rodR, rodLen, 14, MAT.steelChrome, 0, -rodLen * 0.5, 0);
    // Locknut + threaded shank collar at rod end
    addCyl(rodGrp, rodR * 1.48, rodR * 1.48, 0.036, 8, MAT.boltSteel, 0, -rodLen + 0.03, 0);
    // Spherical Heim rod-end eye + bronze/steel bearing ball
    addCyl(rodGrp, rodR * 2.15, rodR * 2.15, rodR * 1.6, 14, MAT.aluBright, 0, -rodLen - 0.02, 0, 0, 0, Math.PI * 0.5);
    addSphere(rodGrp, rodR * 1.35, MAT.brass, 0, -rodLen - 0.02, 0);

    return { barrelGrp: barrelGrp, rodGrp: rodGrp, rodBaseY: exitY - 0.06 };
  }

  // 6A. Forearm Dual-Parallel Linear Actuator Assembly (Left / Right)
  function buildForearmLinAct(side) {
    var group = new THREE.Group();
    group.name = (side < 0 ? 'Right' : 'Left') + '_Forearm_LinearActuator';
    // Centered along forearm axis between Elbow (s*1.44, +1.28, 0) and Wrist (s*1.49, -0.10, +0.05)
    group.position.set(side * 1.47, 0.58, 0.025);
    group.rotation.set(0.036, 0, side * 0.036);

    // Slim perforated central CNC aluminum forearm spine & upper elbow clevis fork
    var spineGeo = createMachinedPlateGeo(
      [[-0.05, -0.50], [0.05, -0.50], [0.075, 0.52], [-0.075, 0.52]],
      0.02,
      [
        createRectHole(0,  0.22, 0.065, 0.24, 0.015),
        createRectHole(0, -0.14, 0.065, 0.26, 0.015)
      ],
      0.044,
      0.004
    );
    group.add(enableShadows(new THREE.Mesh(spineGeo, MAT.aluFrame)));

    // Upper elbow twin-ear clevis yoke connecting cleanly to Elbow Pitch cylinder
    addBox(group, 0.28, 0.052, 0.14, MAT.aluBright, 0, 0.52, 0);
    addBox(group, 0.045, 0.18, 0.14, MAT.aluDark, -0.13, 0.60, 0);
    addBox(group, 0.045, 0.18, 0.14, MAT.aluDark,  0.13, 0.60, 0);

    // Lower trunnion bridge collar above wrist gimbal
    addBox(group, 0.14, 0.045, 0.22, MAT.aluBright, 0, -0.50, 0);

    // Twin Parallel Slender Wrist-Drive Roller-Screw Linear Actuators (side-by-side in Z)
    var actFront = addSingleLinearCylinder(group, 0,  0.075, 0.48, 0.50, 0.050, 0.36, 0.022);
    var actRear  = addSingleLinearCylinder(group, 0, -0.075, 0.48, 0.50, 0.050, 0.36, 0.022);

    group.userData.onExplode = function (t) {
      var u = clampT(t);
      actFront.barrelGrp.position.z =  0.075 + 0.065 * u;
      actRear.barrelGrp.position.z  = -0.075 - 0.065 * u;
      actFront.rodGrp.position.y = actFront.rodBaseY - 0.13 * u;
      actRear.rodGrp.position.y  = actRear.rodBaseY  - 0.13 * u;
    };

    return group;
  }

  // 6B. Thigh Primary Front Knee-Drive Linear Actuator (Left / Right)
  function buildThighFrontLinAct(side) {
    var group = new THREE.Group();
    group.name = (side < 0 ? 'Right' : 'Left') + '_Thigh_Primary_LinearActuator';
    group.position.set(side * 0.56, -1.92, 0.095);

    // Heavy inverted roller-screw linear actuator barrel + gleaming stainless chrome pushrod
    var main = addSingleLinearCylinder(group, 0, 0, 0.80, 0.94, 0.118, 0.52, 0.048);

    // Twin precision lateral guide tie-bars flanking barrel with upper/lower machined CNC bridges
    addBox(group, 0.34, 0.065, 0.14, MAT.aluBright, 0,  0.76, 0);
    addBox(group, 0.32, 0.058, 0.12, MAT.aluFrame,  0, -0.26, 0);
    addCyl(group, 0.024, 0.024, 1.04, 10, MAT.aluDark, -0.145, 0.25, 0);
    addCyl(group, 0.024, 0.024, 1.04, 10, MAT.aluDark,  0.145, 0.25, 0);

    // Knee drive bellcrank clevis lug attached to bottom of chrome pushrod
    addBox(main.rodGrp, 0.14, 0.09, 0.10, MAT.aluDark, 0, -0.58, -0.03);

    group.userData.onExplode = function (t) {
      var u = clampT(t);
      main.rodGrp.position.y = main.rodBaseY - 0.16 * u;
    };

    return group;
  }

  // 6C. Thigh Rear Structural Counter-Actuator & Knee Double-Shear Pivot Hinge (Left / Right)
  function buildThighRearLinAct(side) {
    var group = new THREE.Group();
    group.name = (side < 0 ? 'Right' : 'Left') + '_Thigh_Rear_LinearActuator';
    group.position.set(side * 0.56, -1.92, -0.135);

    // Secondary slender rear linear actuator barrel + chrome pushrod
    var rear = addSingleLinearCylinder(group, 0, 0, 0.78, 0.86, 0.082, 0.56, 0.035);

    // Perforated CNC aluminum femur lateral truss rails connecting upper hip clevis down to knee drum
    for (var ts = -1; ts <= 1; ts += 2) {
      var railGeo = createMachinedPlateGeo(
        [[-0.06, -0.84], [0.10, -0.84], [0.12, 0.78], [-0.06, 0.78]],
        0.025,
        [
          createRectHole(0.02,  0.42, 0.075, 0.38, 0.018),
          createRectHole(0.02, -0.06, 0.075, 0.38, 0.018),
          createRectHole(0.02, -0.52, 0.075, 0.30, 0.018)
        ],
        0.032,
        0.004
      );
      railGeo.rotateY(-Math.PI * 0.5);
      var rail = enableShadows(new THREE.Mesh(railGeo, MAT.aluFrame));
      rail.position.set(ts * 0.135, 0, 0.04);
      group.add(rail);
    }

    // Precision Double-Shear Knee Cross-Roller Bearing Drum at y = -2.76 (local y = -0.84, z = +0.135)
    addCyl(group, 0.155, 0.155, 0.31, 18, MAT.actHousing, 0, -0.84, 0.135, 0, 0, Math.PI * 0.5);
    addCyl(group, 0.115, 0.115, 0.34, 16, MAT.actFlange,  0, -0.84, 0.135, 0, 0, Math.PI * 0.5);
    addCyl(group, 0.056, 0.056, 0.37, 12, MAT.steelChrome, 0, -0.84, 0.135, 0, 0, Math.PI * 0.5);

    group.userData.onExplode = function (t) {
      var u = clampT(t);
      rear.rodGrp.position.y = rear.rodBaseY - 0.15 * u;
    };

    return group;
  }

  // 6D. Shin Ankle-Drive Linear Actuators (2 per leg: Medial & Lateral)
  function buildShinLinAct(side, isLateral) {
    var group = new THREE.Group();
    group.name = (side < 0 ? 'Right' : 'Left') + '_Shin_' + (isLateral ? 'Lateral' : 'Medial') + '_LinearActuator';
    // Medial at x = s*0.45, z = -0.045; Lateral at x = s*0.67, z = -0.085; Y centered at -3.62
    var cx = side * (isLateral ? 0.67 : 0.45);
    var cz = isLateral ? -0.085 : -0.045;
    group.position.set(cx, -3.62, cz);

    // Slender cylindrical ankle-drive linear actuator + long chrome pushrod down to ankle gimbal horns
    var act = addSingleLinearCylinder(group, 0, 0, 0.72, 0.80, 0.068, 0.64, 0.029);

    // On the Lateral instance, include the sleek perforated anterior CNC tibia structural column
    // linking the knee bearing collar (y = -2.76) down to the ankle universal yoke (y = -4.46)
    if (isLateral) {
      var dxSpine = -side * 0.11; // Offset back to leg centerline s*0.56
      var dzSpine = 0.17;         // Positioned cleanly at world z = +0.085 in front of both barrels
      var tibiaGeo = createMachinedPlateGeo(
        [[-0.065, -0.82], [0.065, -0.82], [0.095, 0.82], [-0.095, 0.82]],
        0.024,
        [
          createRectHole(0,  0.46, 0.072, 0.34, 0.018),
          createRectHole(0,  0.00, 0.066, 0.36, 0.018),
          createRectHole(0, -0.46, 0.056, 0.32, 0.018)
        ],
        0.072,
        0.006
      );
      var tibia = enableShadows(new THREE.Mesh(tibiaGeo, MAT.aluFrame));
      tibia.position.set(dxSpine, 0, dzSpine);
      group.add(tibia);

      // Upper CNC knee clevis collar & lower ankle clevis block on tibia column
      addBox(group, 0.24, 0.075, 0.14, MAT.aluBright, dxSpine,  0.80, dzSpine - 0.04);
      addBox(group, 0.22, 0.065, 0.12, MAT.aluBright, dxSpine, -0.82, dzSpine - 0.05);
      // Cross tie-bracket anchoring linear actuator top to tibia column
      addBox(group, 0.18, 0.050, 0.20, MAT.aluDark, dxSpine * 0.5, 0.72, dzSpine * 0.5);
    }

    group.userData.onExplode = function (t) {
      var u = clampT(t);
      act.rodGrp.position.y = act.rodBaseY - 0.16 * u;
    };

    return group;
  }

  // ===========================================================================
  // 7. HAND: Articulated 5-Finger Dexterous Robotic Hand (Left & Right)
  // Assembled mount: (s * 1.49, -0.26, +0.05), extending down to y = -1.16
  // Palm faces inward (-s * X), thumb points forward (+Z), fingers curl naturally inward!
  // onExplode(t): shifts dorsal cover outward to reveal 5 palm micro-drives & gently splays fingers!
  // ===========================================================================
  function buildDexterousHand(side) {
    var group = new THREE.Group();
    group.name = (side < 0 ? 'Right' : 'Left') + '_Dexterous_Hand';
    group.position.set(side * 1.49, -0.26, 0.05);

    var palmDir = -side; // Points inward toward torso (palm side)
    var backDir =  side; // Points outward (dorsal side)

    // --- Wrist Quick-Change Flange & Palm Core Chassis (local y: 0..-0.40) ---
    addCyl(group, 0.125, 0.115, 0.052, 16, MAT.aluBright, 0, -0.026, 0);
    addBox(group, 0.105, 0.36, 0.31, MAT.aluFrame, 0, -0.22, 0);

    // 5 Internal Miniature Tendon / Worm-Gear Micro-Actuators inside Palm Cavity
    var microDrives = [];
    for (var md = 0; md < 5; md++) {
      var mz = 0.115 - md * 0.058;
      microDrives.push({ x: backDir * 0.032, y: -0.22, z: mz, sx: 0.020, sy: 0.24, sz: 0.020 });
    }
    group.add(buildInstanced(GEO_CYL_10_SAFE(), MAT.copper, microDrives));

    // Recessed Palmar Tactile Elastomer Grip Pads
    addBox(group, 0.026, 0.26, 0.25, MAT.rubberPad, palmDir * 0.056, -0.23, 0.01);
    addBox(group, 0.022, 0.10, 0.12, MAT.rubberPad, palmDir * 0.062, -0.28, 0.09);

    // --- Animated Dorsal Inspection Plate (lifts outward on explode to expose palm micro-drives!) ---
    var dorsalPlate = new THREE.Group();
    dorsalPlate.position.set(backDir * 0.064, -0.22, 0);
    addBox(dorsalPlate, 0.026, 0.34, 0.29, MAT.shellOuter, 0, 0, 0);
    addBox(dorsalPlate, 0.030, 0.22, 0.05, MAT.shellAccent, backDir * 0.004, 0.02, 0);
    group.add(dorsalPlate);

    // --- 4 Articulated Three-Phalanx Fingers (Index, Middle, Ring, Little) ---
    var fingerSpecs = [
      { z:  0.120, y: -0.39, len: [0.185, 0.135, 0.100], r: 0.027, curl: [0.14, 0.22, 0.18], splay:  0.05 },
      { z:  0.042, y: -0.40, len: [0.205, 0.150, 0.108], r: 0.028, curl: [0.16, 0.24, 0.20], splay:  0.015 },
      { z: -0.038, y: -0.39, len: [0.190, 0.140, 0.100], r: 0.027, curl: [0.18, 0.26, 0.22], splay: -0.02 },
      { z: -0.114, y: -0.37, len: [0.155, 0.115, 0.088], r: 0.024, curl: [0.20, 0.28, 0.24], splay: -0.06 }
    ];

    var animJoints = [];

    for (var fi = 0; fi < fingerSpecs.length; fi++) {
      var fs = fingerSpecs[fi];
      var mcp = new THREE.Group();
      mcp.position.set(0, fs.y, fs.z);
      // Slight inward curl around Z (palmDir * curl) + subtle splay around X
      var baseMcpZ = palmDir * fs.curl[0];
      mcp.rotation.set(fs.splay, 0, baseMcpZ);
      group.add(mcp);
      animJoints.push({ obj: mcp, axis: 'z', base: baseMcpZ, delta: -palmDir * 0.14 });

      // MCP knuckle pin
      addCyl(mcp, fs.r * 0.72, fs.r * 0.72, fs.r * 2.3, 10, MAT.steelChrome, 0, 0, 0, Math.PI * 0.5, 0, 0);
      // Proximal phalanx
      addBox(mcp, fs.r * 1.75, fs.len[0], fs.r * 1.7, MAT.aluBright, 0, -fs.len[0] * 0.5, 0);
      addBox(mcp, fs.r * 0.5, fs.len[0] * 0.72, fs.r * 1.4, MAT.rubberPad, palmDir * fs.r * 0.85, -fs.len[0] * 0.5, 0);

      // PIP Joint + Middle Phalanx
      var pip = new THREE.Group();
      pip.position.set(0, -fs.len[0], 0);
      var basePipZ = palmDir * fs.curl[1];
      pip.rotation.z = basePipZ;
      mcp.add(pip);
      animJoints.push({ obj: pip, axis: 'z', base: basePipZ, delta: -palmDir * 0.16 });

      addCyl(pip, fs.r * 0.65, fs.r * 0.65, fs.r * 2.1, 10, MAT.steelChrome, 0, 0, 0, Math.PI * 0.5, 0, 0);
      addBox(pip, fs.r * 1.58, fs.len[1], fs.r * 1.55, MAT.aluFrame, 0, -fs.len[1] * 0.5, 0);
      addBox(pip, fs.r * 0.45, fs.len[1] * 0.72, fs.r * 1.25, MAT.rubberPad, palmDir * fs.r * 0.75, -fs.len[1] * 0.5, 0);

      // DIP Joint + Distal Fingertip
      var dip = new THREE.Group();
      dip.position.set(0, -fs.len[1], 0);
      var baseDipZ = palmDir * fs.curl[2];
      dip.rotation.z = baseDipZ;
      pip.add(dip);
      animJoints.push({ obj: dip, axis: 'z', base: baseDipZ, delta: -palmDir * 0.14 });

      addCyl(dip, fs.r * 0.55, fs.r * 0.55, fs.r * 1.85, 10, MAT.steelChrome, 0, 0, 0, Math.PI * 0.5, 0, 0);
      addBox(dip, fs.r * 1.38, fs.len[2] * 0.78, fs.r * 1.4, MAT.aluBright, 0, -fs.len[2] * 0.40, 0);
      addSphere(dip, fs.r * 0.72, MAT.rubberPad, palmDir * fs.r * 0.16, -fs.len[2] * 0.82, 0, 1.0, 1.15, 0.95);
    }

    // --- Opposable 3-DOF Articulated Thumb (forward metacarpal saddle) ---
    var thumbBase = new THREE.Group();
    thumbBase.position.set(palmDir * 0.035, -0.18, 0.165);
    thumbBase.rotation.set(0.52, palmDir * 0.35, palmDir * 0.26);
    group.add(thumbBase);

    // CMC opposition turret drum
    addCyl(thumbBase, 0.044, 0.048, 0.085, 12, MAT.actHousing, 0, -0.02, 0);
    // Thumb proximal phalanx
    addBox(thumbBase, 0.056, 0.155, 0.056, MAT.aluBright, 0, -0.125, 0);
    // Thumb IP joint + distal tactile pad
    var thumbTip = new THREE.Group();
    thumbTip.position.set(0, -0.205, 0);
    thumbTip.rotation.z = palmDir * 0.24;
    thumbBase.add(thumbTip);
    addCyl(thumbTip, 0.022, 0.022, 0.068, 10, MAT.steelChrome, 0, 0, 0, Math.PI * 0.5, 0, 0);
    addBox(thumbTip, 0.048, 0.115, 0.050, MAT.aluFrame, 0, -0.06, 0);
    addSphere(thumbTip, 0.026, MAT.rubberPad, palmDir * 0.008, -0.12, 0, 1.0, 1.2, 1.0);
    animJoints.push({ obj: thumbTip, axis: 'z', base: palmDir * 0.24, delta: -palmDir * 0.18 });

    group.userData.onExplode = function (t) {
      var u = clampT(t);
      dorsalPlate.position.x = backDir * (0.064 + 0.16 * u);
      for (var i = 0; i < animJoints.length; i++) {
        var aj = animJoints[i];
        aj.obj.rotation.z = aj.base + aj.delta * u;
      }
    };

    return group;
  }

  // Helper returning shared 12-seg cylinder for palm micro-drives
  function GEO_CYL_10_SAFE() {
    return GEO_CYL_12;
  }

  // ===========================================================================
  // 8. FOOT: Robotic Foot + Prominent Ankle 6-Axis Force/Torque Sensor Disc (L & R)
  // Assembled Y: [-5.00, -4.46], centered at (s * 0.56, -4.74, 0)
  // onExplode(t): vertically explodes Ankle Universal Yoke & Spoked Force Sensor Disc above sole!
  // ===========================================================================
  function buildFootWithForceSensor(side) {
    var group = new THREE.Group();
    group.name = (side < 0 ? 'Right' : 'Left') + '_Foot_ForceSensor_Assembly';
    // Base origin sits on the ground-referenced foot frame at (s * 0.56, -4.74, 0)
    // Local y = -0.26 is world y = -5.00 (flush floor contact!); local y = +0.28 is world y = -4.46
    group.position.set(side * 0.56, -4.74, 0);

    // --- 1. Foot Structural CNC Chassis + Articulated Forefoot + Elastomer Tread (local y: -0.26..-0.04) ---
    // Contoured billet aluminum midfoot & heel chassis plate
    var soleOuter = [
      [-0.25, -0.44],
      [ 0.25, -0.44],
      [ 0.28,  0.54],
      [-0.28,  0.54]
    ];
    var soleHoles = [
      createRectHole(-0.15, -0.22, 0.10, 0.18, 0.025),
      createRectHole( 0.15, -0.22, 0.10, 0.18, 0.025),
      createRectHole( 0.00,  0.34, 0.24, 0.16, 0.030)
    ];
    var soleFrameGeo = createMachinedPlateGeo(soleOuter, 0.08, soleHoles, 0.11, 0.010);
    soleFrameGeo.rotateX(-Math.PI * 0.5);
    var soleFrame = enableShadows(new THREE.Mesh(soleFrameGeo, MAT.aluFrame));
    soleFrame.position.set(0, -0.145, 0);
    group.add(soleFrame);

    // Raised midfoot structural bridge arch & ankle sensor pedestal boss
    addBox(group, 0.44, 0.055, 0.52, MAT.aluBright, 0, -0.075, 0.02);
    addCyl(group, 0.24, 0.26, 0.045, 20, MAT.aluDark, 0, -0.045, 0.02);

    // Articulated Forefoot / Toe-Flex Hinge & Toe Plate (local z: +0.55..+0.98)
    addCyl(group, 0.036, 0.036, 0.56, 12, MAT.steelChrome, 0, -0.155, 0.55, 0, 0, Math.PI * 0.5);
    var toeOuter = [
      [-0.27, 0.57],
      [ 0.27, 0.57],
      [ 0.22, 0.96],
      [-0.22, 0.96]
    ];
    var toeGeo = createMachinedPlateGeo(toeOuter, 0.09, [createRectHole(0, 0.76, 0.22, 0.14, 0.03)], 0.09, 0.009);
    toeGeo.rotateX(-Math.PI * 0.5);
    var toeMesh = enableShadows(new THREE.Mesh(toeGeo, MAT.aluBright));
    toeMesh.position.set(0, -0.155, 0);
    group.add(toeMesh);

    // Segmented High-Grip Elastomer Sole Tread Pads (bottom flush at local y = -0.26 -> world -5.00!)
    var treadPads = [
      { x: 0, y: -0.232, z: -0.30, sx: 0.48, sy: 0.056, sz: 0.28 }, // Heel impact pad
      { x: 0, y: -0.232, z:  0.04, sx: 0.50, sy: 0.056, sz: 0.24 }, // Mid-arch pad
      { x: 0, y: -0.232, z:  0.36, sx: 0.52, sy: 0.056, sz: 0.26 }, // Metatarsal pad
      { x: 0, y: -0.232, z:  0.76, sx: 0.46, sy: 0.056, sz: 0.34 }  // Forefoot toe pad
    ];
    group.add(buildInstanced(GEO_BOX, MAT.rubberPad, treadPads));

    // --- 2. Animated 6-Axis Ankle Force/Torque Sensor Disc (local y: -0.02..+0.10 -> world -4.76..-4.64) ---
    var sensorGrp = new THREE.Group();
    sensorGrp.position.set(0, 0.035, 0.02);
    group.add(sensorGrp);

    // Outer titanium sensor perimeter ring (hollow inside to expose spoked strain-gauge beams!)
    var sensorRingGeo = createRingFlangeGeo(0.245, 0.165, 0.105, 24);
    sensorGrp.add(enableShadows(new THREE.Mesh(sensorRingGeo, MAT.sensorTi)));

    // Anodized blue-slate telemetry collar band wrapping mid-height of force sensor disc
    var collarGeo = createRingFlangeGeo(0.254, 0.235, 0.042, 24);
    sensorGrp.add(enableShadows(new THREE.Mesh(collarGeo, MAT.sensorAccent)));

    // Central concentric force-sensing hub
    addCyl(sensorGrp, 0.095, 0.095, 0.112, 18, MAT.aluBright, 0, 0, 0);

    // 4 Radial Cross-Flexure Strain-Gauge Spokes + Visible Copper Strain-Gauge Circuit Bridges!
    for (var sp = 0; sp < 4; sp++) {
      var sa = (sp / 4) * Math.PI * 2 + Math.PI * 0.25;
      var sx = Math.cos(sa) * 0.132;
      var sz = Math.sin(sa) * 0.132;
      addBox(sensorGrp, 0.095, 0.052, 0.036, MAT.aluBright, sx, 0, sz, 0, -sa, 0);
      // Exposed copper/gold strain-gauge bridge bonded onto top & side of each flexure beam
      addBox(sensorGrp, 0.055, 0.010, 0.028, MAT.copper, sx, 0.030, sz, 0, -sa, 0);
    }

    // 8 Stainless perimeter socket-head bolts on top face of force sensor disc
    var sensorBolts = [];
    for (var sb = 0; sb < 8; sb++) {
      var sba = (sb / 8) * Math.PI * 2;
      sensorBolts.push({
        x: Math.cos(sba) * 0.205,
        y: 0.058,
        z: Math.sin(sba) * 0.205,
        sx: 0.015,
        sy: 0.024,
        sz: 0.015
      });
    }
    sensorGrp.add(buildInstanced(GEO_CYL_8, MAT.boltSteel, sensorBolts));

    // Lateral shielded aviation telemetry port (receives leg harness at outer side!)
    addCyl(sensorGrp, 0.034, 0.038, 0.075, 12, MAT.brass, side * 0.265, 0, 0, 0, 0, Math.PI * 0.5);

    // --- 3. Animated 2-DOF Ankle Universal Gimbal Yoke (local y: +0.11..+0.28 -> world -4.63..-4.46) ---
    var ankleGrp = new THREE.Group();
    ankleGrp.position.set(0, 0.17, 0.02);
    group.add(ankleGrp);

    // Lower sensor interface adapter plate & twin universal gimbal ears
    addCyl(ankleGrp, 0.21, 0.22, 0.038, 18, MAT.aluDark, 0, -0.06, 0);
    addBox(ankleGrp, 0.052, 0.17, 0.14, MAT.aluFrame, -0.105, 0.02, 0);
    addBox(ankleGrp, 0.052, 0.17, 0.14, MAT.aluFrame,  0.105, 0.02, 0);
    // Universal cross-journal shaft (X & Z pins)
    addCyl(ankleGrp, 0.034, 0.034, 0.28, 12, MAT.steelChrome, 0, 0.065, 0, 0, 0, Math.PI * 0.5);
    addCyl(ankleGrp, 0.032, 0.032, 0.22, 12, MAT.steelChrome, 0, 0.065, 0, Math.PI * 0.5, 0, 0);
    addBox(ankleGrp, 0.11, 0.10, 0.11, MAT.aluBright, 0, 0.065, 0);

    // Twin Posterior Ball-Stud Crank Horns (mating with the Medial & Lateral Shin Linear Actuator pushrods!)
    for (var hs = -1; hs <= 1; hs += 2) {
      addBox(ankleGrp, 0.048, 0.052, 0.18, MAT.aluBright, hs * 0.11, -0.02, -0.10);
      addSphere(ankleGrp, 0.036, MAT.steelChrome, hs * 0.11, 0.02, -0.14);
    }

    group.userData.onExplode = function (t) {
      var u = clampT(t);
      sensorGrp.position.y = 0.035 + 0.16 * u;
      ankleGrp.position.y  = 0.17  + 0.34 * u;
    };

    return group;
  }

  // ===========================================================================
  // 9. HARNESS: Routed Multi-Conductor Limb Cable Bundles (2 Arm + 2 Leg)
  // Smooth CatmullRomCurve3 + TubeGeometry bundles (HV orange + EtherCAT blue-slate)
  // with CNC billet cable clamps and cylindrical push-pull aviation connectors!
  // ===========================================================================
  function buildCableBundle(name, waypoints, hvR, dataR, clampTs, connectorIndices) {
    var group = new THREE.Group();
    group.name = name;

    var ptsHV = [];
    var ptsData = [];
    var i;
    for (i = 0; i < waypoints.length; i++) {
      var wp = waypoints[i];
      ptsHV.push(new THREE.Vector3(wp[0], wp[1], wp[2]));
      // Parallel offset along local separation vector for dual-conduit look
      ptsData.push(new THREE.Vector3(wp[0] + (wp[3] || 0.032), wp[1], wp[2] + (wp[4] || -0.018)));
    }

    var curveHV = new THREE.CatmullRomCurve3(ptsHV, false, 'catmullrom', 0.35);
    var curveData = new THREE.CatmullRomCurve3(ptsData, false, 'catmullrom', 0.35);

    var tubeHV = enableShadows(new THREE.Mesh(
      new THREE.TubeGeometry(curveHV, 28, hvR, 7, false),
      MAT.cableHV
    ));
    var tubeData = enableShadows(new THREE.Mesh(
      new THREE.TubeGeometry(curveData, 28, dataR, 7, false),
      MAT.cableData
    ));
    group.add(tubeHV);
    group.add(tubeData);

    // CNC Machined Billet Cable Routing Clamps & P-Clips along bundle
    for (i = 0; i < clampTs.length; i++) {
      var ct = clampTs[i];
      var p1 = curveHV.getPointAt(ct);
      var p2 = curveData.getPointAt(ct);
      var tan = curveHV.getTangentAt(ct).normalize();
      var mid = p1.clone().add(p2).multiplyScalar(0.5);

      var clamp = new THREE.Group();
      clamp.position.copy(mid);
      clamp.quaternion.setFromUnitVectors(_vUp, tan);
      addCyl(clamp, hvR * 2.15, hvR * 2.15, 0.055, 10, MAT.clampMeta, 0, 0, 0);
      addCyl(clamp, hvR * 2.35, hvR * 2.35, 0.018, 10, MAT.aluDark, 0, 0, 0);
      group.add(clamp);
    }

    // Push-Pull Circular Aviation Bulkhead Connectors at endpoints & joint disconnects
    for (i = 0; i < connectorIndices.length; i++) {
      var ut = connectorIndices[i];
      var cp = curveHV.getPointAt(ut);
      var ctan = curveHV.getTangentAt(ut).normalize();
      var plug = new THREE.Group();
      plug.position.copy(cp);
      plug.quaternion.setFromUnitVectors(_vUp, ctan);
      addCyl(plug, hvR * 1.95, hvR * 1.95, 0.11, 12, MAT.clampMeta, 0, 0, 0);
      addCyl(plug, hvR * 2.25, hvR * 2.25, 0.032, 12, MAT.brass, 0, 0.025, 0);
      addCyl(plug, hvR * 1.45, hvR * 1.45, 0.14, 10, MAT.actCap, 0, -0.02, 0);
      group.add(plug);
    }

    return group;
  }

  function buildArmHarness(side) {
    // Routes cleanly behind shoulder, down rear upper arm, service-loop past elbow, down forearm to wrist!
    var offX = side * 0.028;
    var wps = [
      [side * 0.48,  2.72, -0.22, offX, -0.02], // Torso rear-side distribution port
      [side * 1.04,  2.86, -0.26, offX, -0.02], // Behind Shoulder Pitch
      [side * 1.38,  2.74, -0.26, offX, -0.02], // Behind Shoulder Roll
      [side * 1.43,  2.22, -0.24, offX, -0.02], // Rear channel of Upper Arm (clears Shoulder Yaw R=0.195)
      [side * 1.48,  1.28, -0.25, offX, -0.02], // Flexible service loop behind Elbow Pitch
      [side * 1.50,  0.58, -0.165, offX, -0.015], // Rear channel of Forearm (clears twin barrels)
      [side * 1.50, -0.10, -0.11, offX, -0.015]  // Wrist harness bulkhead connector
    ];
    return buildCableBundle(
      (side < 0 ? 'Right' : 'Left') + '_Arm_Cable_Harness',
      wps, 0.022, 0.016,
      [0.18, 0.38, 0.56, 0.74, 0.88],
      [0.01, 0.52, 0.99]
    );
  }

  function buildLegHarness(side) {
    // Routes cleanly from pelvis manifold, behind hip actuators, down lateral-rear thigh & shin to ankle F/T sensor!
    var offX = side * 0.032;
    var wps = [
      [side * 0.30,  0.00, -0.32, offX, -0.02], // Pelvic manifold exit
      [side * 0.56, -0.46, -0.34, offX, -0.02], // Behind Hip Yaw
      [side * 0.78, -0.92, -0.33, offX, -0.02], // Sweep behind Hip Roll / Hip Pitch
      [side * 0.78, -1.92, -0.23, offX, -0.02], // Lateral-rear channel of Thigh
      [side * 0.80, -2.76, -0.23, offX, -0.02], // Flexible service loop past Knee hinge
      [side * 0.80, -3.62, -0.14, offX, -0.02], // Lateral channel of Shin (clears lateral barrel)
      [side * 0.81, -4.68, -0.03, offX * 0.5, -0.015] // Plugs into Ankle 6-Axis Force/Torque Sensor disc!
    ];
    return buildCableBundle(
      (side < 0 ? 'Right' : 'Left') + '_Leg_Cable_Harness',
      wps, 0.026, 0.019,
      [0.14, 0.32, 0.50, 0.66, 0.82],
      [0.01, 0.44, 0.72, 0.99]
    );
  }

  // ===========================================================================
  // 10. SHELL: Sculpted Thin-Walled Outer Fairing Covers (Chest, Back, Pelvis, Limbs)
  // Every fairing features smooth curved aerospace contours, recessed trim inlays,
  // cooling louver vents (on chest & back), and internal CNC mounting ribs!
  // ===========================================================================

  // 10A. Front Sculpted Chest Fairing Shell (clears compute max z = +0.62 -> inner z >= +0.66)
  function buildChestFrontShell() {
    var group = new THREE.Group();
    group.name = 'Shell_Chest_Front';

    var geo = createSculptedShellGeo(function (u, v, out) {
      // Wide athletic chest tapering smoothly to waist; u in [-1,1], v in [0,1]
      var theta = u * 0.44 * Math.PI;
      var y = 1.04 + v * 2.14; // y: +1.04..+3.18
      // Smooth width taper from 0.68 at waist to 0.90 at upper chest, tucking slightly at clavicle
      var chestWidth = 0.66 + 0.24 * Math.sin(v * Math.PI * 0.72);
      // Forward sternum contour with crisp subtle faceted ridge along centerline
      var ridge = 0.035 * Math.pow(1 - Math.abs(u), 1.6) * Math.sin(v * Math.PI);
      var chestDepth = 0.74 + 0.08 * Math.sin(v * Math.PI * 0.85) + ridge;
      out.set(chestWidth * Math.sin(theta), y, chestDepth * Math.cos(theta));
    }, 14, 12, 0.044);
    group.add(enableShadows(new THREE.Mesh(geo, MAT.shellOuter)));

    // Subtle upper sternum dark-slate ventilation grille louvers (for compute box intake!)
    var louvers = [];
    for (var li = 0; li < 5; li++) {
      louvers.push({ x: -0.32, y: 2.74 - li * 0.055, z: 0.745, sx: 0.22, sy: 0.020, sz: 0.025, rx: 0.25, ry: -0.22 });
      louvers.push({ x:  0.32, y: 2.74 - li * 0.055, z: 0.745, sx: 0.22, sy: 0.020, sz: 0.025, rx: 0.25, ry:  0.22 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.ventDark, louvers));

    // Recessed matte slate-silver sculptural bevel trim bars (generic geometric framing)
    addBox(group, 0.06, 1.56, 0.030, MAT.shellAccent, 0, 2.04, 0.805);
    addBox(group, 0.56, 0.05, 0.030, MAT.shellAccent, 0, 2.94, 0.75);
    // Internal stiffening ribs visible when exploded & viewed from behind
    addBox(group, 0.88, 0.04, 0.05, MAT.shellInner, 0, 2.66, 0.66);
    addBox(group, 0.76, 0.04, 0.05, MAT.shellInner, 0, 1.52, 0.64);

    return group;
  }

  // 10B. Rear Sculpted Back Fairing Shell (clears battery min z = -0.58 -> inner z <= -0.63)
  function buildBackRearShell() {
    var group = new THREE.Group();
    group.name = 'Shell_Back_Rear';

    var geo = createSculptedShellGeo(function (u, v, out) {
      // Rear arc: theta in [0.56*PI, 1.44*PI] -> cos(theta) < 0 (-Z outward!)
      var theta = (0.56 + (u + 1) * 0.5 * 0.88) * Math.PI;
      var y = 1.04 + v * 2.12;
      var backWidth = 0.65 + 0.22 * Math.sin(v * Math.PI * 0.74);
      var spineRidge = 0.030 * Math.pow(1 - Math.abs(u), 2.0) * Math.sin(v * Math.PI);
      var backDepth = 0.72 + 0.07 * Math.sin(v * Math.PI * 0.82) + spineRidge;
      out.set(backWidth * Math.sin(theta), y, backDepth * Math.cos(theta));
    }, 14, 12, 0.044);
    group.add(enableShadows(new THREE.Mesh(geo, MAT.shellOuter)));

    // Rear battery exhaust louvers & center spine trim strip
    var vents = [];
    for (var vi = 0; vi < 6; vi++) {
      vents.push({ x: -0.26, y: 2.62 - vi * 0.062, z: -0.745, sx: 0.20, sy: 0.022, sz: 0.026, rx: -0.25, ry: 0.18 });
      vents.push({ x:  0.26, y: 2.62 - vi * 0.062, z: -0.745, sx: 0.20, sy: 0.022, sz: 0.026, rx: -0.25, ry: -0.18 });
    }
    group.add(buildInstanced(GEO_BOX, MAT.ventDark, vents));
    addBox(group, 0.10, 1.72, 0.032, MAT.shellAccent, 0, 2.08, -0.785);
    // Internal retention latch ribs
    addBox(group, 0.82, 0.04, 0.05, MAT.shellInner, 0, 2.74, -0.66);
    addBox(group, 0.72, 0.04, 0.05, MAT.shellInner, 0, 1.44, -0.64);

    return group;
  }

  // 10C. Pelvis Front & Rear Apron Fairing Shells
  function buildPelvisShell(isFront) {
    var group = new THREE.Group();
    group.name = isFront ? 'Shell_Pelvis_Front' : 'Shell_Pelvis_Rear';

    var geo = createSculptedShellGeo(function (u, v, out) {
      var theta = isFront
        ? u * 0.36 * Math.PI
        : (0.64 + (u + 1) * 0.5 * 0.72) * Math.PI;
      var y = -0.50 + v * 0.78; // y: -0.50..+0.28
      // Tapers gracefully from waist down toward pelvic codpiece / rear tail
      var rx = 0.28 + 0.36 * Math.pow(v, 0.72);
      var rz = 0.48 + 0.06 * Math.sin(v * Math.PI);
      out.set(rx * Math.sin(theta), y, rz * Math.cos(theta));
    }, 10, 8, 0.036);
    group.add(enableShadows(new THREE.Mesh(geo, MAT.shellOuter)));

    var zSign = isFront ? 1 : -1;
    addBox(group, 0.14, 0.52, 0.026, MAT.shellAccent, 0, -0.10, zSign * 0.535);
    return group;
  }

  // 10D. Shoulder Deltoid Pauldron Cap Shell (Left & Right)
  function buildShoulderCapShell(side) {
    var group = new THREE.Group();
    group.name = (side < 0 ? 'Right' : 'Left') + '_Shoulder_Cap_Shell';
    group.position.set(side * 1.36, 2.92, 0);

    var geo = createSculptedShellGeo(function (u, v, out) {
      // Dome-like curved deltoid shield wrapping outer + top of Shoulder Roll (R=0.22)
      var phi = u * 0.44 * Math.PI;          // Front-to-back arc (-79 deg to +79 deg)
      var elev = (-0.28 + v * 0.88) * Math.PI * 0.5; // From lower outer flank up over top crown
      var rad = 0.295 + 0.025 * Math.cos(phi);
      var cx = Math.cos(elev) * Math.cos(phi) * rad;
      var cy = Math.sin(elev) * rad * 1.06;
      var cz = Math.cos(elev) * Math.sin(phi) * rad * 1.08;
      // Ensure (dP/du) x (dP/dv) points radially OUTWARD for both Left (+1) and Right (-1)!
      if (side > 0) {
        out.set(cx, cy, -cz);
      } else {
        out.set(-cx, cy, cz);
      }
    }, 10, 8, 0.034);
    group.add(enableShadows(new THREE.Mesh(geo, MAT.shellOuter)));

    // Sculpted top accent trim rib along shoulder cap
    addBox(group, 0.04, 0.18, 0.22, MAT.shellAccent, side * 0.28, 0.08, 0, 0, 0, -side * 0.32);
    return group;
  }

  // 10E. Upper Arm Curved Fairing Shell (Left & Right)
  function buildUpperArmShell(side) {
    var group = new THREE.Group();
    group.name = (side < 0 ? 'Right' : 'Left') + '_UpperArm_Shell';
    group.position.set(side * 1.40, 2.08, 0);
    group.rotation.z = side * 0.042;

    var geo = createSculptedShellGeo(function (u, v, out) {
      // C-fairing wrapping outer & front of upper arm (clears Shoulder Yaw R=0.195 & rear harness at z=-0.24)
      var centerAng = side > 0 ? 0.36 * Math.PI : -0.36 * Math.PI;
      var theta = centerAng + u * 0.52 * Math.PI;
      var y = -0.56 + v * 1.12; // spans world y: +1.52..+2.64
      var r = 0.255 + 0.020 * Math.sin(v * Math.PI);
      out.set(r * Math.sin(theta), y, r * Math.cos(theta));
    }, 10, 8, 0.032);
    group.add(enableShadows(new THREE.Mesh(geo, MAT.shellOuter)));
    addBox(group, 0.026, 0.78, 0.05, MAT.shellAccent, side * 0.27, 0, 0.05);
    return group;
  }

  // 10F. Forearm Tapered Gauntlet Shell (Left & Right)
  function buildForearmShell(side) {
    var group = new THREE.Group();
    group.name = (side < 0 ? 'Right' : 'Left') + '_Forearm_Shell';
    group.position.set(side * 1.47, 0.58, 0.025);
    group.rotation.set(0.036, 0, side * 0.036);

    var geo = createSculptedShellGeo(function (u, v, out) {
      // Tapered outer+front gauntlet wrapping forearm linact & clearing rear harness
      var centerAng = side > 0 ? 0.34 * Math.PI : -0.34 * Math.PI;
      var theta = centerAng + u * 0.56 * Math.PI;
      var y = -0.52 + v * 1.02; // spans world y: +0.06..+1.08
      var r = 0.175 + 0.048 * v + 0.012 * Math.sin(v * Math.PI);
      out.set(r * Math.sin(theta), y, r * Math.cos(theta));
    }, 10, 8, 0.030);
    group.add(enableShadows(new THREE.Mesh(geo, MAT.shellOuter)));
    addBox(group, 0.024, 0.72, 0.045, MAT.shellAccent, side * 0.20, 0.02, 0.05);
    return group;
  }

  // 10G. Thigh Front & Rear Sculpted Fairing Shells (Left & Right)
  function buildThighShell(side, isFront) {
    var group = new THREE.Group();
    group.name = (side < 0 ? 'Right' : 'Left') + '_Thigh_' + (isFront ? 'Front' : 'Rear') + '_Shell';
    group.position.set(side * 0.56, -1.90, 0);

    var geo = createSculptedShellGeo(function (u, v, out) {
      var theta = isFront
        ? u * 0.42 * Math.PI
        : (0.60 + (u + 1) * 0.5 * 0.80) * Math.PI;
      var y = (isFront ? -0.76 : -0.74) + v * (isFront ? 1.54 : 1.46); // spans world y: -2.66..-1.12
      // Athletic quadriceps / hamstring taper wider at hip, sleeker at knee
      var rx = 0.255 + 0.060 * v + 0.022 * Math.sin(v * Math.PI);
      var rz = (isFront ? 0.345 : 0.340) + 0.048 * Math.sin(v * Math.PI * 0.9);
      out.set(rx * Math.sin(theta), y, rz * Math.cos(theta));
    }, 10, 9, 0.036);
    group.add(enableShadows(new THREE.Mesh(geo, MAT.shellOuter)));

    var zSign = isFront ? 1 : -1;
    addBox(group, 0.065, 1.18, 0.028, MAT.shellAccent, 0, 0.02, zSign * 0.388);
    // Internal snap-in rib visible when exploded
    addBox(group, 0.34, 0.036, 0.04, MAT.shellInner, 0, 0.35, zSign * 0.30);
    addBox(group, 0.30, 0.036, 0.04, MAT.shellInner, 0, -0.35, zSign * 0.28);
    return group;
  }

  // 10H. Shin Front (with Knee Brow Shield) & Rear Calf Fairing Shells (Left & Right)
  function buildShinShell(side, isFront) {
    var group = new THREE.Group();
    group.name = (side < 0 ? 'Right' : 'Left') + '_Shin_' + (isFront ? 'Front' : 'Rear') + '_Shell';
    group.position.set(side * 0.56, -3.56, 0);

    var geo = createSculptedShellGeo(function (u, v, out) {
      var theta = isFront
        ? u * 0.40 * Math.PI
        : (0.62 + (u + 1) * 0.5 * 0.76) * Math.PI;
      var y = isFront ? (-0.76 + v * 1.74) : (-0.64 + v * 1.24);
      // Front shin sweeps cleanly up over knee patella brow; rear tapers cleanly down to Achilles
      var kneeFlare = isFront ? 0.045 * Math.pow(v, 3.0) : 0;
      var calfBulge = isFront
        ? 0.025 * Math.sin(v * Math.PI)
        : 0.068 * Math.sin(Math.pow(v, 0.75) * Math.PI);
      var rx = 0.205 + 0.055 * v + calfBulge * 0.4;
      var rz = (isFront ? 0.245 : 0.255) + calfBulge + kneeFlare;
      out.set(rx * Math.sin(theta), y, rz * Math.cos(theta));
    }, 10, 9, 0.034);
    group.add(enableShadows(new THREE.Mesh(geo, MAT.shellOuter)));

    if (isFront) {
      // Sculpted matte-slate patella knee guard inlay & anterior shin crease bar
      addBox(group, 0.16, 0.24, 0.034, MAT.shellAccent, 0, 0.80, 0.305, -0.14, 0, 0);
      addBox(group, 0.048, 1.10, 0.026, MAT.shellAccent, 0, -0.02, 0.275);
    } else {
      addBox(group, 0.055, 0.88, 0.026, MAT.shellAccent, 0, -0.02, -0.315);
    }
    return group;
  }

  // ===========================================================================
  // Assemble All Independently Exploding Humanoid Subsystems
  // Allowed IDs ONLY:
  // 'head', 'torso', 'compute', 'battery', 'rotact', 'linact', 'hand', 'foot', 'harness', 'shell'
  // ===========================================================================
  var parts = [];
  var side;

  // --- 1. HEAD (1 instance) ---
  parts.push({
    id: 'head',
    obj: buildHead(),
    ex: [0, 1.35, 0.15]
  });

  // --- 2. TORSO SKELETON (2 instances: Upper Thoracic Frame + Lower Pelvic Chassis) ---
  parts.push({
    id: 'torso',
    obj: buildUpperTorsoFrame(),
    ex: [0, 0.20, 0]
  });
  parts.push({
    id: 'torso',
    obj: buildPelvisFrame(),
    ex: [0, -0.55, 0]
  });

  // --- 3. COMPUTE BOX (1 instance, explodes forward out of front thoracic bay) ---
  parts.push({
    id: 'compute',
    obj: buildComputeBox(),
    ex: [0, 0.25, 1.85]
  });

  // --- 4. BATTERY PACK (1 instance, explodes backward out of rear thoracic bay) ---
  parts.push({
    id: 'battery',
    obj: buildBatteryPack(),
    ex: [0, 0.15, -1.85]
  });

  // --- 5. ROTARY ACTUATORS (18 instances: Waist x2, Shoulder x6, Elbow x2, Wrist x2, Hip x6) ---
  // Waist 2-DOF Rotary Actuators
  parts.push({
    id: 'rotact',
    obj: buildRotaryActuator({
      name: 'Waist_Yaw_Actuator',
      pos: [0, 0.76, 0],
      axis: 'y', dir: 1, r: 0.34, len: 0.26, glandAngle: Math.PI * 1.5
    }),
    ex: [0, -0.08, 0.58]
  });
  parts.push({
    id: 'rotact',
    obj: buildRotaryActuator({
      name: 'Waist_Pitch_Actuator',
      pos: [0, 0.36, 0],
      axis: 'x', dir: 1, r: 0.245, len: 0.46, glandAngle: Math.PI
    }),
    ex: [0, -0.28, -0.58]
  });

  // Left & Right Limb Rotary Actuators (Shoulder Pitch/Roll/Yaw, Elbow Pitch, Wrist Roll, Hip Yaw/Roll/Pitch)
  for (side = -1; side <= 1; side += 2) {
    var tag = side < 0 ? 'Right_' : 'Left_';

    // Shoulder Pitch (bolts onto torso shoulder flange)
    parts.push({
      id: 'rotact',
      obj: buildRotaryActuator({
        name: tag + 'Shoulder_Pitch_Actuator',
        pos: [side * 0.95, 2.92, 0],
        axis: 'x', dir: side, r: 0.245, len: 0.28,
        bracket: 'shoulder_pitch_yoke', side: side, glandAngle: Math.PI
      }),
      ex: [side * 0.85, 0.55, 0]
    });

    // Shoulder Roll (outboard of Shoulder Pitch)
    parts.push({
      id: 'rotact',
      obj: buildRotaryActuator({
        name: tag + 'Shoulder_Roll_Actuator',
        pos: [side * 1.36, 2.92, 0],
        axis: 'z', dir: 1, r: 0.215, len: 0.30, glandAngle: -Math.PI * 0.5
      }),
      ex: [side * 1.48, 0.65, 0.22]
    });

    // Shoulder Yaw (upper arm coaxial drum + humerus clevis truss)
    parts.push({
      id: 'rotact',
      obj: buildRotaryActuator({
        name: tag + 'Shoulder_Yaw_Actuator',
        pos: [side * 1.40, 2.24, 0],
        axis: 'y', dir: -1, r: 0.195, len: 0.42,
        tiltZ: side * 0.042, bracket: 'shoulder_yaw_humerus', glandAngle: Math.PI * 1.5
      }),
      ex: [side * 1.72, 0.28, 0]
    });

    // Elbow Pitch
    parts.push({
      id: 'rotact',
      obj: buildRotaryActuator({
        name: tag + 'Elbow_Pitch_Actuator',
        pos: [side * 1.44, 1.28, 0],
        axis: 'x', dir: side, r: 0.200, len: 0.30, glandAngle: Math.PI
      }),
      ex: [side * 1.92, -0.06, 0.14]
    });

    // Wrist Roll & Universal Gimbal
    parts.push({
      id: 'rotact',
      obj: buildRotaryActuator({
        name: tag + 'Wrist_Roll_Actuator',
        pos: [side * 1.49, -0.10, 0.05],
        axis: 'y', dir: -1, r: 0.135, len: 0.24,
        bracket: 'wrist_gimbal', glandAngle: Math.PI * 1.5
      }),
      ex: [side * 2.15, -0.78, 0.26]
    });

    // Hip Yaw (mounted beneath pelvic wing)
    parts.push({
      id: 'rotact',
      obj: buildRotaryActuator({
        name: tag + 'Hip_Yaw_Actuator',
        pos: [side * 0.54, -0.44, 0],
        axis: 'y', dir: -1, r: 0.225, len: 0.22,
        bracket: 'hip_yaw_yoke', glandAngle: Math.PI * 1.5
      }),
      ex: [side * 0.38, -0.82, 0.26]
    });

    // Hip Roll (posterior Z-axis hip abduction/adduction drum)
    parts.push({
      id: 'rotact',
      obj: buildRotaryActuator({
        name: tag + 'Hip_Roll_Actuator',
        pos: [side * 0.54, -0.82, -0.12],
        axis: 'z', dir: 1, r: 0.215, len: 0.34, glandAngle: Math.PI
      }),
      ex: [side * 0.44, -1.12, -0.52]
    });

    // Hip Pitch (large lateral high-torque QDD pancake actuator)
    parts.push({
      id: 'rotact',
      obj: buildRotaryActuator({
        name: tag + 'Hip_Pitch_Actuator',
        pos: [side * 0.88, -0.82, 0.04],
        axis: 'x', dir: side, r: 0.285, len: 0.22,
        bracket: 'hip_pitch_crank', side: side, glandAngle: Math.PI
      }),
      ex: [side * 1.18, -1.04, 0.16]
    });
  }

  // --- 6. LINEAR ACTUATORS (10 instances: Forearms x2, Thighs x4, Shins x4) ---
  for (side = -1; side <= 1; side += 2) {
    parts.push({
      id: 'linact',
      obj: buildForearmLinAct(side),
      ex: [side * 2.05, -0.38, 0.18]
    });
    parts.push({
      id: 'linact',
      obj: buildThighFrontLinAct(side),
      ex: [side * 0.72, -1.42, 0.56]
    });
    parts.push({
      id: 'linact',
      obj: buildThighRearLinAct(side),
      ex: [side * 0.62, -1.46, -0.39]
    });
    parts.push({
      id: 'linact',
      obj: buildShinLinAct(side, false),
      ex: [side * 0.38, -2.08, 0.28]
    });
    parts.push({
      id: 'linact',
      obj: buildShinLinAct(side, true),
      ex: [side * 0.96, -2.08, -0.26]
    });
  }

  // --- 7. DEXTEROUS HANDS (2 instances) ---
  for (side = -1; side <= 1; side += 2) {
    parts.push({
      id: 'hand',
      obj: buildDexterousHand(side),
      ex: [side * 2.30, -1.28, 0.38]
    });
  }

  // --- 8. FEET WITH ANKLE 6-AXIS FORCE SENSOR DISCS (2 instances) ---
  for (side = -1; side <= 1; side += 2) {
    parts.push({
      id: 'foot',
      obj: buildFootWithForceSensor(side),
      ex: [side * 0.68, -2.85, 0.18]
    });
  }

  // --- 9. LIMB CABLE HARNESSES (4 instances: 2 Arm + 2 Leg) ---
  for (side = -1; side <= 1; side += 2) {
    parts.push({
      id: 'harness',
      obj: buildArmHarness(side),
      ex: [side * 2.55, 0.15, -0.95]
    });
    parts.push({
      id: 'harness',
      obj: buildLegHarness(side),
      ex: [side * 1.72, -1.58, -0.82]
    });
  }

  // --- 10. OUTER FAIRING SHELLS (18 instances: Chest, Back, Pelvis F/R, Shoulders, Arms, Thighs, Shins) ---
  parts.push({
    id: 'shell',
    obj: buildChestFrontShell(),
    ex: [0, 0.35, 3.10]
  });
  parts.push({
    id: 'shell',
    obj: buildBackRearShell(),
    ex: [0, 0.25, -3.15]
  });
  parts.push({
    id: 'shell',
    obj: buildPelvisShell(true),
    ex: [0, -0.55, 1.95]
  });
  parts.push({
    id: 'shell',
    obj: buildPelvisShell(false),
    ex: [0, -0.55, -1.95]
  });

  for (side = -1; side <= 1; side += 2) {
    parts.push({
      id: 'shell',
      obj: buildShoulderCapShell(side),
      ex: [side * 2.35, 1.15, 0.28]
    });
    parts.push({
      id: 'shell',
      obj: buildUpperArmShell(side),
      ex: [side * 2.72, 0.35, 0.52]
    });
    parts.push({
      id: 'shell',
      obj: buildForearmShell(side),
      ex: [side * 3.05, -0.35, 0.68]
    });
    parts.push({
      id: 'shell',
      obj: buildThighShell(side, true),
      ex: [side * 1.32, -1.36, 1.55]
    });
    parts.push({
      id: 'shell',
      obj: buildThighShell(side, false),
      ex: [side * 1.24, -1.40, -1.55]
    });
    parts.push({
      id: 'shell',
      obj: buildShinShell(side, true),
      ex: [side * 1.22, -2.05, 1.48]
    });
    parts.push({
      id: 'shell',
      obj: buildShinShell(side, false),
      ex: [side * 1.16, -2.08, -1.48]
    });
  }

  return parts;
};
