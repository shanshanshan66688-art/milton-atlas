window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;
// EUV Dual-Stage Reticle & Wafer Stage System - Procedural 3D Exploded Model (Three.js r128 UMD)

window.GEMINI_MODELS.euvstage = function (THREE) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Shared Math Temporaries (reused during setup to avoid allocations)
  // ---------------------------------------------------------------------------
  var _mat4 = new THREE.Matrix4();
  var _rotMat = new THREE.Matrix4();
  var _scaleMat = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();
  var _color = new THREE.Color();

  // ---------------------------------------------------------------------------
  // Shared Material Palette (MeshStandardMaterial ONLY, medium-high lightness)
  // Crisp and legible against both dark and light viewer backgrounds
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness, extra) {
    var opts = {
      color: hex,
      roughness: roughness,
      metalness: metalness
    };
    if (extra) {
      for (var k in extra) {
        if (Object.prototype.hasOwnProperty.call(extra, k)) {
          opts[k] = extra[k];
        }
      }
    }
    return new THREE.MeshStandardMaterial(opts);
  }

  var MAT = {
    // Structural cleanroom alloys & ceramics
    alMachined: stdMat(0xb2beca, 0.28, 0.78),
    alBright: stdMat(0xc8d3de, 0.22, 0.82),
    steelBrushed: stdMat(0x8e9ba9, 0.30, 0.80),
    tungstenMass: stdMat(0x738191, 0.34, 0.76),
    tungstenAccent: stdMat(0x8c9aa9, 0.26, 0.80),
    titanium: stdMat(0x9ca5ae, 0.30, 0.74),
    ceramicSiC: stdMat(0x6e7e90, 0.42, 0.22),
    ceramicIvory: stdMat(0xd6d0c5, 0.44, 0.08),
    ceramicDark: stdMat(0x89867f, 0.48, 0.14),

    // Electromagnetic windings, electrodes & Halbach permanent magnets
    copperCoil: stdMat(0xd5834e, 0.26, 0.82),
    copperDark: stdMat(0xb86d3f, 0.34, 0.76),
    gold: stdMat(0xdfb354, 0.22, 0.84),
    magNorth: stdMat(0x5b8ab6, 0.26, 0.74),
    magSouth: stdMat(0xd3a15f, 0.26, 0.74),
    magHalbach: stdMat(0x8c99a7, 0.30, 0.78),

    // Silicon wafers, reflective EUV reticle, optics & metrology scales
    waferSi: stdMat(0x6c809e, 0.14, 0.78),
    waferDieA: stdMat(0x809abf, 0.18, 0.74),
    waferDieB: stdMat(0x93add1, 0.16, 0.76),
    uleGlass: stdMat(0xb8d4e0, 0.14, 0.22, { transparent: true, opacity: 0.78 }),
    reticleMoSi: stdMat(0xb8c6dc, 0.10, 0.90),
    reticleAbsorber: stdMat(0x5e6e8a, 0.26, 0.62),
    reticleBackCrN: stdMat(0xa0abb7, 0.24, 0.82),
    pellicleFilm: stdMat(0x78c8da, 0.12, 0.38, {
      transparent: true,
      opacity: 0.38,
      side: THREE.DoubleSide,
      depthWrite: false
    }),
    mirrorOptic: stdMat(0xd0dce8, 0.08, 0.92),
    gratingBase: stdMat(0xc8d6de, 0.18, 0.54),
    gratingRuling: stdMat(0x6ea3be, 0.20, 0.72),
    readheadBody: stdMat(0x577c9c, 0.34, 0.44),
    laserOptic: stdMat(0x64cac6, 0.12, 0.35),

    // Articulated drag chains, hoses, cables & dampers
    chainLink: stdMat(0x697685, 0.46, 0.26),
    chainPin: stdMat(0xafb9c5, 0.28, 0.78),
    hoseCoolant: stdMat(0xb6c4d0, 0.24, 0.82),
    cablePower: stdMat(0xd0874e, 0.40, 0.24),
    cableFiber: stdMat(0x5ea7a9, 0.38, 0.20),
    elastomer: stdMat(0x586472, 0.62, 0.10)
  };

  // ---------------------------------------------------------------------------
  // Custom Analytic C-Loop / U-Loop Drag Chain Curve (ES6 Class extends Curve)
  // ---------------------------------------------------------------------------
  class DragChainCurve extends THREE.Curve {
    constructor(origin, axisRun, axisBend, len1, radius, len2) {
      super();
      this.origin = origin.clone();
      this.axisRun = axisRun.clone().normalize();
      this.axisBend = axisBend.clone().normalize();
      this.axisSide = new THREE.Vector3().crossVectors(this.axisRun, this.axisBend).normalize();
      this.len1 = len1;
      this.radius = radius;
      this.len2 = len2;
      this.arcLen = Math.PI * radius;
      this.totalLen = len1 + this.arcLen + len2;
    }

    getPoint(t, optionalTarget) {
      var out = optionalTarget || new THREE.Vector3();
      var u = Math.max(0, Math.min(1, t)) * this.totalLen;
      var du, dv;
      if (u <= this.len1) {
        du = u;
        dv = 0;
      } else if (u <= this.len1 + this.arcLen) {
        var theta = (u - this.len1) / this.radius;
        du = this.len1 + this.radius * Math.sin(theta);
        dv = this.radius * (1 - Math.cos(theta));
      } else {
        du = this.len1 - (u - this.len1 - this.arcLen);
        dv = 2 * this.radius;
      }
      out.copy(this.origin)
        .addScaledVector(this.axisRun, du)
        .addScaledVector(this.axisBend, dv);
      return out;
    }

    // Exact right-handed orthonormal frame (tangent, inwardNormal, constantBinormal)
    getFrame(t) {
      var u = Math.max(0, Math.min(1, t)) * this.totalLen;
      var pos = this.getPoint(t, new THREE.Vector3());
      var tang = new THREE.Vector3();
      var norm = new THREE.Vector3();
      if (u <= this.len1) {
        tang.copy(this.axisRun);
        norm.copy(this.axisBend);
      } else if (u <= this.len1 + this.arcLen) {
        var theta = (u - this.len1) / this.radius;
        var ct = Math.cos(theta);
        var st = Math.sin(theta);
        tang.copy(this.axisRun).multiplyScalar(ct).addScaledVector(this.axisBend, st);
        norm.copy(this.axisRun).multiplyScalar(-st).addScaledVector(this.axisBend, ct);
      } else {
        tang.copy(this.axisRun).negate();
        norm.copy(this.axisBend).negate();
      }
      return {
        pos: pos,
        tangent: tang.normalize(),
        normal: norm.normalize(),
        binormal: this.axisSide.clone()
      };
    }
  }

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Three.js r128 compatible)
  // ---------------------------------------------------------------------------
  function enableShadows(obj, cast) {
    obj.castShadow = cast !== undefined ? cast : true;
    obj.receiveShadow = true;
    return obj;
  }

  function clampExplodeT(t) {
    var u = Number(t);
    if (!isFinite(u) || u < 0) return 0;
    if (u > 1.15) return 1.15;
    return u;
  }

  // CCW rounded or 45-degree chamfered rectangle in XY
  // After rotateX(-PI/2): shape +Y -> world -Z, shape -Y -> world +Z
  function createRectShape(w, d, r, chamferAll) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var shape = new THREE.Shape();

    if (chamferAll && chamferAll > 0) {
      var c = Math.min(chamferAll, hw * 0.45, hd * 0.45);
      shape.moveTo(-hw + c, -hd);
      shape.lineTo(hw - c, -hd);
      shape.lineTo(hw, -hd + c);
      shape.lineTo(hw, hd - c);
      shape.lineTo(hw - c, hd);
      shape.lineTo(-hw + c, hd);
      shape.lineTo(-hw, hd - c);
      shape.lineTo(-hw, -hd + c);
      shape.closePath();
      return shape;
    }

    var rr = Math.min(r || 0, hw * 0.45, hd * 0.45);
    shape.moveTo(-hw + rr, -hd);
    shape.lineTo(hw - rr, -hd);
    if (rr > 0) shape.quadraticCurveTo(hw, -hd, hw, -hd + rr);
    shape.lineTo(hw, hd - rr);
    if (rr > 0) shape.quadraticCurveTo(hw, hd, hw - rr, hd);
    shape.lineTo(-hw + rr, hd);
    if (rr > 0) shape.quadraticCurveTo(-hw, hd, -hw, hd - rr);
    shape.lineTo(-hw, -hd + rr);
    if (rr > 0) shape.quadraticCurveTo(-hw, -hd, -hw + rr, -hd);
    shape.closePath();
    return shape;
  }

  // CW rounded rectangular hole path in shape XY coordinates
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

  // CW circular hole path in shape XY coordinates
  function createCircleHolePath(cx, cy, radius) {
    var path = new THREE.Path();
    path.absarc(cx, cy, radius, 0, Math.PI * 2, true);
    return path;
  }

  // Extruded horizontal slab spanning world Y in [yBottom, yBottom + h]
  function createExtrudedSlabGeometry(w, h, d, r, yBottom, opts) {
    opts = opts || {};
    var bevelSize = opts.bevelSize || 0;
    var bevelThickness = opts.bevelThickness || 0;
    var chamferAll = opts.chamferAll || 0;
    var holes = opts.holes || null;
    var circleHoles = opts.circleHoles || null;
    var bevelEnabled = bevelSize > 0 && bevelThickness > 0 && h > bevelThickness * 2.1;

    var innerW = bevelEnabled ? w - bevelSize * 2 : w;
    var innerD = bevelEnabled ? d - bevelSize * 2 : d;
    var innerR = Math.max(0, (r || 0) - (bevelEnabled ? bevelSize : 0));
    var innerC = chamferAll > 0 ? Math.max(0.008, chamferAll - (bevelEnabled ? bevelSize : 0)) : 0;
    var depth = bevelEnabled ? h - bevelThickness * 2 : h;

    var shape = createRectShape(innerW, innerD, innerR, innerC);
    var i;
    if (holes && holes.length > 0) {
      for (i = 0; i < holes.length; i++) {
        var hl = holes[i];
        var hw = hl.w + (bevelEnabled ? bevelSize * 2 : 0);
        var hd = hl.d + (bevelEnabled ? bevelSize * 2 : 0);
        shape.holes.push(createRoundedHolePath(hl.cx, -hl.cz, hw, hd, hl.r || 0));
      }
    }
    if (circleHoles && circleHoles.length > 0) {
      for (i = 0; i < circleHoles.length; i++) {
        var ch = circleHoles[i];
        var cr = ch.r + (bevelEnabled ? bevelSize : 0);
        shape.holes.push(createCircleHolePath(ch.cx, -ch.cz, cr));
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

  // Extruded circular annular ring spanning world Y in [yBottom, yBottom + h]
  function createAnnularRingGeometry(outerR, innerR, h, yBottom, segs) {
    var shape = new THREE.Shape();
    shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);
    if (innerR > 0.001) {
      shape.holes.push(createCircleHolePath(0, 0, innerR));
    }
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: h,
      bevelEnabled: false,
      curveSegments: segs || 24
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBottom, 0);
    return geo;
  }

  // 300mm circular silicon wafer with authentic V-notch at world +Z (shape -Y)
  function createNotchedDiscGeometry(radius, h, notchDepth, notchHalfWidth, yBottom, segs) {
    var dAng = Math.asin(Math.min(0.4, notchHalfWidth / radius));
    var shape = new THREE.Shape();
    shape.absarc(0, 0, radius, -Math.PI * 0.5 + dAng, Math.PI * 1.5 - dAng, false);
    shape.lineTo(0, -(radius - notchDepth));
    shape.closePath();

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: h,
      bevelEnabled: true,
      bevelThickness: Math.min(0.003, h * 0.2),
      bevelSize: 0.003,
      bevelSegments: 1,
      curveSegments: segs || 36
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBottom + Math.min(0.003, h * 0.2), 0);
    return geo;
  }

  function makeBoxMesh(w, h, d, mat, x, y, z, cast) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    return enableShadows(m, cast);
  }

  function makeCylMesh(rTop, rBot, h, segs, mat, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, segs || 12), mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    return enableShadows(m);
  }

  // Build an InstancedMesh from items: either { x, y, z, sx, sy, sz, rx, ry, rz } or { mat: Matrix4 }
  function buildInstanced(geo, mat, items, useInstanceColor) {
    var count = items.length;
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false; // Essential for Three.js r128 InstancedMesh
    enableShadows(mesh);

    for (var i = 0; i < count; i++) {
      var it = items[i];
      if (it.mat) {
        mesh.setMatrixAt(i, it.mat);
      } else {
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
  // Master Parametric Coordinates (Assembled envelope: ~3.74 x 2.82 x 2.68, centered at origin)
  // Dual-Stage X Stations: Exposure Station at X = -0.78, Measurement Station at X = +0.78
  // ---------------------------------------------------------------------------
  var X_EXP = -0.78;
  var X_MEA = 0.78;
  var EX_STAGE_DX = 0.45;
  var R_WAFER = 0.465;

  // Shared unit geometries for InstancedMesh
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_UNIT_CYL6 = new THREE.CylinderGeometry(1, 1, 1, 6);
  var GEO_UNIT_CYL8 = new THREE.CylinderGeometry(1, 1, 1, 8);
  var GEO_UNIT_CYL10 = new THREE.CylinderGeometry(1, 1, 1, 10);
  var GEO_UNIT_CYL12 = new THREE.CylinderGeometry(1, 1, 1, 12);

  // ===========================================================================
  // 1. BALANCE (Lower): Wafer-Stage Reaction Balance Mass Frame
  // Assembled Y: [-1.48, -1.04], outer: 3.72 x 2.64, inner cavity: 3.28 x 2.20
  // ===========================================================================
  function buildLowerBalance() {
    var group = new THREE.Group();
    group.name = 'Lower_Wafer_Balance_Mass';

    // Heavy lower ballast sub-plate beneath the planar stator cavity: [-1.42, -1.29]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(3.56, 0.13, 2.48, 0.08, -1.42, {
        bevelSize: 0.015, bevelThickness: 0.012, curveSegments: 5
      }),
      MAT.tungstenMass
    )));

    // Heavy machined perimeter reaction frame surrounding magnet platen: [-1.32, -1.04]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(3.72, 0.28, 2.64, 0.09, -1.32, {
        bevelSize: 0.012,
        bevelThickness: 0.010,
        curveSegments: 5,
        holes: [{ cx: 0, cz: 0, w: 3.28, d: 2.20, r: 0.05 }]
      }),
      MAT.tungstenMass
    )));

    // Beveled bright machined top flange rails along all 4 perimeter sides: [-1.055, -1.040]
    var topTrim = [
      { x: 0, y: -1.047, z: -1.21, sx: 3.46, sy: 0.014, sz: 0.13 },
      { x: 0, y: -1.047, z:  1.21, sx: 3.46, sy: 0.014, sz: 0.13 },
      { x: -1.75, y: -1.047, z: 0, sx: 0.13, sy: 0.014, sz: 2.28 },
      { x:  1.75, y: -1.047, z: 0, sx: 0.13, sy: 0.014, sz: 2.28 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.tungstenAccent, topTrim));

    // Recessed lateral inertial weight-rib pockets along outer walls
    var sideRibs = [];
    for (var rx = -6; rx <= 6; rx++) {
      sideRibs.push({ x: rx * 0.26, y: -1.19, z: -1.324, sx: 0.11, sy: 0.14, sz: 0.014 });
      sideRibs.push({ x: rx * 0.26, y: -1.19, z:  1.324, sx: 0.11, sy: 0.14, sz: 0.014 });
    }
    for (var rz = -4; rz <= 4; rz++) {
      sideRibs.push({ x: -1.864, y: -1.19, z: rz * 0.26, sx: 0.014, sy: 0.14, sz: 0.11 });
      sideRibs.push({ x:  1.864, y: -1.19, z: rz * 0.26, sx: 0.014, sy: 0.14, sz: 0.11 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.steelBrushed, sideRibs));

    // Four vibration-isolation air-mount feet underneath corners: [-1.48, -1.42]
    var footCoords = [
      [-1.52, -1.02], [1.52, -1.02], [-1.52, 1.02], [1.52, 1.02],
      [0.0, -1.02], [0.0, 1.02]
    ];
    var footMetals = [];
    var footPads = [];
    for (var fi = 0; fi < footCoords.length; fi++) {
      var fx = footCoords[fi][0];
      var fz = footCoords[fi][1];
      footMetals.push({ x: fx, y: -1.438, z: fz, sx: 0.13, sy: 0.036, sz: 0.13 });
      footPads.push({ x: fx, y: -1.468, z: fz, sx: 0.145, sy: 0.024, sz: 0.145 });
    }
    group.add(buildInstanced(GEO_UNIT_CYL12, MAT.steelBrushed, footMetals));
    group.add(buildInstanced(GEO_UNIT_CYL12, MAT.elastomer, footPads));

    // Corner leaf-flexure isolators & reaction damper cylinders tucked inside cavity corners
    var dampers = [];
    var flexBlades = [];
    for (var sx = -1; sx <= 1; sx += 2) {
      for (var sz = -1; sz <= 1; sz += 2) {
        dampers.push({ x: sx * 1.74, y: -1.08, z: sz * 1.18, sx: 0.068, sy: 0.075, sz: 0.068 });
        // Horizontal centering flexure strips along inner cavity wall
        flexBlades.push({ x: sx * 1.632, y: -1.17, z: sz * 0.72, sx: 0.012, sy: 0.095, sz: 0.22 });
        flexBlades.push({ x: sx * 1.12, y: -1.17, z: sz * 1.092, sx: 0.22, sy: 0.095, sz: 0.012 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_CYL10, MAT.copperDark, dampers));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.titanium, flexBlades));

    // Perimeter socket-head cap bolts along top frame flange
    var bolts = [];
    for (var bx = -6; bx <= 6; bx++) {
      bolts.push({ x: bx * 0.27, y: -1.038, z: -1.21, sx: 0.020, sy: 0.008, sz: 0.020 });
      bolts.push({ x: bx * 0.27, y: -1.038, z:  1.21, sx: 0.020, sy: 0.008, sz: 0.020 });
    }
    for (var bz = -3; bz <= 3; bz++) {
      bolts.push({ x: -1.75, y: -1.038, z: bz * 0.30, sx: 0.020, sy: 0.008, sz: 0.020 });
      bolts.push({ x:  1.75, y: -1.038, z: bz * 0.30, sx: 0.020, sy: 0.008, sz: 0.020 });
    }
    group.add(buildInstanced(GEO_UNIT_CYL6, MAT.alBright, bolts));

    return group;
  }

  // ===========================================================================
  // 2. MAGNET: Planar Motor Checkerboard Halbach Permanent Magnet Baseplate
  // Assembled Y: [-1.26, -1.04], footprint: 3.20 x 2.12
  // ===========================================================================
  function buildMagnetBase() {
    var group = new THREE.Group();
    group.name = 'Planar_Motor_Magnet_Array';

    // Bottom liquid-cooled stainless/aluminum stator platen: [-1.26, -1.16]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(3.20, 0.10, 2.12, 0.05, -1.26, {
        bevelSize: 0.008, bevelThickness: 0.008, curveSegments: 4
      }),
      MAT.alMachined
    )));

    // Magnetic back-iron flux return yoke slab: [-1.16, -1.115]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(3.14, 0.045, 2.06, 0.04, -1.16, { curveSegments: 4 }),
      MAT.steelBrushed
    )));

    // Perimeter titanium magnet-retaining bezel frame: [-1.115, -1.040]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(3.18, 0.075, 2.10, 0.045, -1.115, {
        bevelSize: 0.006,
        bevelThickness: 0.005,
        curveSegments: 4,
        holes: [{ cx: 0, cz: 0, w: 2.94, d: 1.86, r: 0.02 }]
      }),
      MAT.titanium
    )));

    // 18 x 12 Checkerboard Permanent Magnet Pole Array + Halbach Transition Grid
    var NX = 18;
    var NZ = 12;
    var spanX = 2.90;
    var spanZ = 1.82;
    var pitchX = spanX / NX;
    var pitchZ = spanZ / NZ;
    var startX = -spanX * 0.5 + pitchX * 0.5;
    var startZ = -spanZ * 0.5 + pitchZ * 0.5;

    var northPoles = [];
    var southPoles = [];
    var halbachBars = [];

    for (var ix = 0; ix < NX; ix++) {
      var px = startX + ix * pitchX;
      for (var iz = 0; iz < NZ; iz++) {
        var pz = startZ + iz * pitchZ;
        var tile = {
          x: px,
          y: -1.080,
          z: pz,
          sx: pitchX * 0.78,
          sy: 0.068,
          sz: pitchZ * 0.78
        };
        if ((ix + iz) % 2 === 0) {
          northPoles.push(tile);
        } else {
          southPoles.push(tile);
        }
      }
    }

    // Halbach horizontal-flux transition spacer grid bars between rows and columns
    for (var gx = 1; gx < NX; gx++) {
      var xLine = -spanX * 0.5 + gx * pitchX;
      halbachBars.push({ x: xLine, y: -1.085, z: 0, sx: pitchX * 0.16, sy: 0.058, sz: spanZ - 0.02 });
    }
    for (var gz = 1; gz < NZ; gz++) {
      var zLine = -spanZ * 0.5 + gz * pitchZ;
      halbachBars.push({ x: 0, y: -1.085, z: zLine, sx: spanX - 0.02, sy: 0.058, sz: pitchZ * 0.16 });
    }

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.magNorth, northPoles));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.magSouth, southPoles));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.magHalbach, halbachBars));

    // Perimeter bezel clamping bolts + rear coolant manifold quick-disconnect ports
    var bezelBolts = [];
    for (var bx = -6; bx <= 6; bx++) {
      bezelBolts.push({ x: bx * 0.24, y: -1.038, z: -0.99, sx: 0.015, sy: 0.006, sz: 0.015 });
      bezelBolts.push({ x: bx * 0.24, y: -1.038, z:  0.99, sx: 0.015, sy: 0.006, sz: 0.015 });
    }
    for (var bz = -3; bz <= 3; bz++) {
      bezelBolts.push({ x: -1.53, y: -1.038, z: bz * 0.28, sx: 0.015, sy: 0.006, sz: 0.015 });
      bezelBolts.push({ x:  1.53, y: -1.038, z: bz * 0.28, sx: 0.015, sy: 0.006, sz: 0.015 });
    }
    group.add(buildInstanced(GEO_UNIT_CYL6, MAT.alBright, bezelBolts));

    // 4 coolant quick-disconnect ports recessed cleanly along the -Z edge
    var ports = [];
    var portXs = [-1.05, -0.82, 0.82, 1.05];
    for (var pi = 0; pi < portXs.length; pi++) {
      ports.push({ x: portXs[pi], y: -1.21, z: -1.072, sx: 0.024, sy: 0.028, sz: 0.024, rx: Math.PI * 0.5 });
    }
    group.add(buildInstanced(GEO_UNIT_CYL10, MAT.copperCoil, ports));

    return group;
  }

  // ===========================================================================
  // 3. WLONG: Long-Stroke Maglev Planar Motor Mover (2 Dual-Stage Instances)
  // Assembled Y: [-1.01, -0.79], footprint: 1.34 x 1.34 at X = +/-0.78
  // ===========================================================================
  function buildWaferLongStroke(stationX) {
    var group = new THREE.Group();
    group.name = stationX < 0 ? 'Wafer_LongStroke_Exposure' : 'Wafer_LongStroke_Measure';
    group.position.set(stationX, 0, 0);

    var sideSign = stationX < 0 ? -1 : 1;

    // 1. Underside ceramic coil-potting plate: [-0.975, -0.955]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(1.28, 0.020, 1.28, 0, -0.975, { chamferAll: 0.14 }),
      MAT.ceramicSiC
    )));

    // 2. Underside 4-Quadrant Orthogonal Flat Copper Planar-Motor Coil Arrays: [-1.010, -0.974]
    var coilBars = [];
    var coilEnds = [];
    var quadCenters = [
      { cx: -0.30, cz: -0.30, alongX: true },
      { cx:  0.30, cz: -0.30, alongX: false },
      { cx: -0.30, cz:  0.30, alongX: false },
      { cx:  0.30, cz:  0.30, alongX: true }
    ];
    for (var q = 0; q < quadCenters.length; q++) {
      var qc = quadCenters[q];
      for (var c = -2; c <= 2; c++) {
        var off = c * 0.095;
        if (qc.alongX) {
          coilBars.push({ x: qc.cx, y: -0.992, z: qc.cz + off, sx: 0.44, sy: 0.032, sz: 0.056 });
          coilEnds.push({ x: qc.cx - 0.235, y: -0.992, z: qc.cz + off, sx: 0.034, sy: 0.028, sz: 0.064 });
          coilEnds.push({ x: qc.cx + 0.235, y: -0.992, z: qc.cz + off, sx: 0.034, sy: 0.028, sz: 0.064 });
        } else {
          coilBars.push({ x: qc.cx + off, y: -0.992, z: qc.cz, sx: 0.056, sy: 0.032, sz: 0.44 });
          coilEnds.push({ x: qc.cx + off, y: -0.992, z: qc.cz - 0.235, sx: 0.064, sy: 0.028, sz: 0.034 });
          coilEnds.push({ x: qc.cx + off, y: -0.992, z: qc.cz + 0.235, sx: 0.064, sy: 0.028, sz: 0.034 });
        }
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperCoil, coilBars));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperDark, coilEnds));

    // 3. Mid Liquid-Cooling Cold-Plate & Manifold Core: [-0.955, -0.895]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(1.34, 0.060, 1.34, 0, -0.955, {
        chamferAll: 0.16,
        bevelSize: 0.008,
        bevelThickness: 0.007
      }),
      MAT.alMachined
    )));

    // Machined cooling-fin slots on all 4 vertical flanks of the cold-plate
    var coolFins = [];
    for (var fi = -4; fi <= 4; fi++) {
      coolFins.push({ x: fi * 0.10, y: -0.925, z: -0.672, sx: 0.045, sy: 0.034, sz: 0.010 });
      coolFins.push({ x: fi * 0.10, y: -0.925, z:  0.672, sx: 0.045, sy: 0.034, sz: 0.010 });
      coolFins.push({ x: -0.672, y: -0.925, z: fi * 0.10, sx: 0.010, sy: 0.034, sz: 0.045 });
      coolFins.push({ x:  0.672, y: -0.925, z: fi * 0.10, sx: 0.010, sy: 0.034, sz: 0.045 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.steelBrushed, coolFins));

    // 4. Upper Pocketed Structural Carrier Frame: [-0.895, -0.800]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(1.30, 0.095, 1.30, 0, -0.895, {
        chamferAll: 0.16,
        holes: [{ cx: 0, cz: 0, w: 0.92, d: 0.92, r: 0.12 }]
      }),
      MAT.alBright
    )));

    // Internal diagonal stiffening cross-ribs inside the carrier bay: [-0.895, -0.855]
    var diagRibs = [
      { x: 0, y: -0.875, z: 0, sx: 0.94, sy: 0.038, sz: 0.065, ry: Math.PI * 0.25 },
      { x: 0, y: -0.875, z: 0, sx: 0.94, sy: 0.038, sz: 0.065, ry: -Math.PI * 0.25 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.alMachined, diagRibs));
    group.add(makeCylMesh(0.14, 0.15, 0.052, 16, MAT.titanium, 0, -0.868, 0));

    // 5. Stator Halves of Short-Stroke Actuators: 3 Vertical Lorentz Magnet Yokes + 3 Gravity Compensators
    var vYokes = [];
    var gravCyls = [];
    var gravCaps = [];
    for (var k = 0; k < 3; k++) {
      var a1 = (k * 2 * Math.PI) / 3 - Math.PI * 0.5;
      var yx = Math.cos(a1) * 0.43;
      var yz = Math.sin(a1) * 0.43;
      // U-shaped magnet yoke pair (inner + outer magnet jaw)
      var nx = Math.cos(a1);
      var nz = Math.sin(a1);
      vYokes.push({ x: yx - nx * 0.034, y: -0.838, z: yz - nz * 0.034, sx: 0.022, sy: 0.092, sz: 0.12, ry: -a1 });
      vYokes.push({ x: yx + nx * 0.034, y: -0.838, z: yz + nz * 0.034, sx: 0.022, sy: 0.092, sz: 0.12, ry: -a1 });

      // Interleaved 120-deg magnetic gravity-compensator cylinders
      var a2 = a1 + Math.PI / 3;
      var gx = Math.cos(a2) * 0.36;
      var gz = Math.sin(a2) * 0.36;
      gravCyls.push({ x: gx, y: -0.855, z: gz, sx: 0.068, sy: 0.078, sz: 0.068 });
      gravCaps.push({ x: gx, y: -0.812, z: gz, sx: 0.048, sy: 0.012, sz: 0.048 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.magNorth, vYokes));
    group.add(buildInstanced(GEO_UNIT_CYL12, MAT.steelBrushed, gravCyls));
    group.add(buildInstanced(GEO_UNIT_CYL10, MAT.gold, gravCaps));

    // 4 Corner crash-stop elastomer bumpers on chamfered corners
    var bumpers = [];
    for (var bx = -1; bx <= 1; bx += 2) {
      for (var bz = -1; bz <= 1; bz += 2) {
        bumpers.push({
          x: bx * 0.59,
          y: -0.88,
          z: bz * 0.59,
          sx: 0.14,
          sy: 0.11,
          sz: 0.032,
          ry: (bx * bz > 0 ? -Math.PI * 0.25 : Math.PI * 0.25)
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.elastomer, bumpers));

    // Front-outer umbilical docking port interface block (faces lower cable drag chain at +Z)
    var dockX = sideSign * 0.34;
    group.add(makeBoxMesh(0.22, 0.085, 0.045, MAT.titanium, dockX, -0.895, 0.645));
    group.add(makeCylMesh(0.018, 0.018, 0.028, 10, MAT.hoseCoolant, dockX - 0.06, -0.895, 0.662, Math.PI * 0.5));
    group.add(makeCylMesh(0.018, 0.018, 0.028, 10, MAT.gold, dockX, -0.895, 0.662, Math.PI * 0.5));
    group.add(makeCylMesh(0.016, 0.016, 0.028, 10, MAT.cableFiber, dockX + 0.06, -0.895, 0.662, Math.PI * 0.5));

    return group;
  }

  // ===========================================================================
  // 4. WSHORT: Short-Stroke 6-DOF Fine Positioning Stage (2 Dual-Stage Instances)
  // Assembled Y: [-0.77, -0.58], footprint: 1.14 x 1.14 at X = +/-0.78
  // ===========================================================================
  function buildWaferShortStroke(stationX) {
    var group = new THREE.Group();
    group.name = stationX < 0 ? 'Wafer_ShortStroke_Exposure' : 'Wafer_ShortStroke_Measure';
    group.position.set(stationX, 0, 0);

    // 1. Ultra-stiff Lightweight Pocketed SiC Ceramic Truss Deck: [-0.745, -0.640]
    var weightHoles = [];
    for (var h = 0; h < 6; h++) {
      var ha = (h * Math.PI) / 3 + Math.PI / 6;
      weightHoles.push({ cx: Math.cos(ha) * 0.30, cz: Math.sin(ha) * 0.30, r: 0.095 });
    }
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(1.04, 0.105, 1.04, 0, -0.745, {
        chamferAll: 0.24,
        bevelSize: 0.006,
        bevelThickness: 0.005,
        circleHoles: weightHoles,
        curveSegments: 8
      }),
      MAT.ceramicSiC
    )));

    // Central thermal-conditioning hub & 3 radial stainless cooling transfer pipes
    group.add(makeCylMesh(0.14, 0.15, 0.118, 16, MAT.titanium, 0, -0.692, 0));
    group.add(makeCylMesh(0.075, 0.075, 0.126, 12, MAT.copperDark, 0, -0.690, 0));
    var coolPipes = [];
    for (var p = 0; p < 3; p++) {
      var pa = (p * 2 * Math.PI) / 3 + Math.PI / 6;
      coolPipes.push({
        x: Math.cos(pa) * 0.25,
        y: -0.692,
        z: Math.sin(pa) * 0.25,
        sx: 0.015,
        sy: 0.24,
        sz: 0.015,
        rx: 0,
        ry: -pa,
        rz: Math.PI * 0.5
      });
    }
    group.add(buildInstanced(GEO_UNIT_CYL8, MAT.hoseCoolant, coolPipes));

    // 2. Six (6) Lorentz Voice-Coil Fine Actuators (3 Vertical + 3 Horizontal Tangential)
    var copperCoils = [];
    var coilBobbins = [];
    var goldBusTabs = [];
    for (var k = 0; k < 3; k++) {
      // 3 Vertical Z/Rx/Ry voice coils aligned with wlong's magnet yokes at r = 0.43
      var a1 = (k * 2 * Math.PI) / 3 - Math.PI * 0.5;
      var vx = Math.cos(a1) * 0.43;
      var vz = Math.sin(a1) * 0.43;
      copperCoils.push({ x: vx, y: -0.735, z: vz, sx: 0.034, sy: 0.070, sz: 0.105, ry: -a1 });
      coilBobbins.push({ x: vx, y: -0.692, z: vz, sx: 0.044, sy: 0.022, sz: 0.118, ry: -a1 });
      goldBusTabs.push({ x: Math.cos(a1) * 0.39, y: -0.680, z: Math.sin(a1) * 0.39, sx: 0.024, sy: 0.014, sz: 0.036, ry: -a1 });

      // 3 Horizontal X/Y/Rz voice-coil packs protruding cleanly along outer edges at r = 0.51
      var a2 = a1 + Math.PI / 3;
      var hx = Math.cos(a2) * 0.505;
      var hz = Math.sin(a2) * 0.505;
      copperCoils.push({ x: hx, y: -0.695, z: hz, sx: 0.052, sy: 0.058, sz: 0.155, ry: -a2 });
      coilBobbins.push({ x: Math.cos(a2) * 0.465, y: -0.695, z: Math.sin(a2) * 0.465, sx: 0.040, sy: 0.074, sz: 0.175, ry: -a2 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperCoil, copperCoils));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.titanium, coilBobbins));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, goldBusTabs));

    // 3. Three (3) Kinematic Bipod Leaf-Flexure Mounts rising to Y = -0.580
    var flexureBlades = [];
    var kinPads = [];
    var kinBalls = [];
    for (var b = 0; b < 3; b++) {
      var ba = (b * 2 * Math.PI) / 3 + Math.PI * 0.5;
      var bx = Math.cos(ba) * 0.36;
      var bz = Math.sin(ba) * 0.36;
      var tx = -Math.sin(ba);
      var tz = Math.cos(ba);
      // Angled bipod leaf-spring legs
      for (var leg = -1; leg <= 1; leg += 2) {
        flexureBlades.push({
          x: bx + tx * leg * 0.036,
          y: -0.614,
          z: bz + tz * leg * 0.036,
          sx: 0.010,
          sy: 0.068,
          sz: 0.038,
          ry: -ba,
          rx: leg * 0.36
        });
      }
      kinPads.push({ x: bx, y: -0.588, z: bz, sx: 0.044, sy: 0.014, sz: 0.044 });
      kinBalls.push({ x: bx, y: -0.581, z: bz, sx: 0.022, sy: 0.010, sz: 0.022 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.titanium, flexureBlades));
    group.add(buildInstanced(GEO_UNIT_CYL10, MAT.steelBrushed, kinPads));
    group.add(buildInstanced(GEO_UNIT_CYL10, MAT.gold, kinBalls));

    // 4. Six (6) Capacitive / Eddy-Current Gap Sensors around upper deck edge
    var sensors = [];
    for (var s = 0; s < 6; s++) {
      var sa = (s * Math.PI) / 3;
      sensors.push({
        x: Math.cos(sa) * 0.455,
        y: -0.630,
        z: Math.sin(sa) * 0.455,
        sx: 0.016,
        sy: 0.032,
        sz: 0.016
      });
    }
    group.add(buildInstanced(GEO_UNIT_CYL10, MAT.readheadBody, sensors));

    return group;
  }

  // ===========================================================================
  // 5. WCHUCK: Wafer Electrostatic Chuck & Mirror Block Table (2 Instances)
  // Assembled Y: [-0.565, -0.375], footprint: 1.06 x 1.06 at X = +/-0.78
  // Supports dynamic internal separation between Mirror Block & E-Chuck via onExplode(t)
  // ===========================================================================
  function buildWaferChuck(stationX) {
    var group = new THREE.Group();
    group.name = stationX < 0 ? 'Wafer_Chuck_Exposure' : 'Wafer_Chuck_Measure';
    group.position.set(stationX, 0, 0);

    // --- Sub-group A: Zero-Expansion Cordierite Mirror Block Table: [-0.565, -0.445] ---
    var tableGrp = new THREE.Group();
    group.add(tableGrp);

    // Main precision ceramic mirror block with circular top thermal recess
    tableGrp.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(1.02, 0.092, 1.02, 0, -0.565, {
        chamferAll: 0.14,
        bevelSize: 0.005,
        bevelThickness: 0.005
      }),
      MAT.ceramicIvory
    )));
    // Top rim collar around the circular thermal-conditioning bay: [-0.473, -0.446]
    tableGrp.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(1.02, 0.027, 1.02, 0, -0.473, {
        chamferAll: 0.14,
        circleHoles: [{ cx: 0, cz: 0, r: 0.425 }],
        curveSegments: 20
      }),
      MAT.ceramicIvory
    )));

    // Exposed internal copper liquid-cooling spiral rings inside the top bay (revealed when E-chuck lifts!)
    var coolRings = [0.14, 0.24, 0.34];
    for (var cr = 0; cr < coolRings.length; cr++) {
      tableGrp.add(enableShadows(new THREE.Mesh(
        createAnnularRingGeometry(coolRings[cr] + 0.018, coolRings[cr] - 0.018, 0.012, -0.472, 24),
        MAT.copperCoil
      )));
    }
    // 3 internal kinematic mounting dowel pins inside the bay
    var bayPins = [];
    for (var bp = 0; bp < 3; bp++) {
      var ba = (bp * 2 * Math.PI) / 3 + Math.PI * 0.5;
      bayPins.push({ x: Math.cos(ba) * 0.39, y: -0.460, z: Math.sin(ba) * 0.39, sx: 0.022, sy: 0.024, sz: 0.022 });
    }
    tableGrp.add(buildInstanced(GEO_UNIT_CYL10, MAT.gold, bayPins));

    // 4 Polished Optical Interferometer Side Mirrors + Gold Retainer Clips along +/-X, +/-Z
    var sideMirrors = [
      { x: 0, y: -0.505, z: -0.518, sx: 0.72, sy: 0.088, sz: 0.016 },
      { x: 0, y: -0.505, z:  0.518, sx: 0.72, sy: 0.088, sz: 0.016 },
      { x: -0.518, y: -0.505, z: 0, sx: 0.016, sy: 0.088, sz: 0.72 },
      { x:  0.518, y: -0.505, z: 0, sx: 0.016, sy: 0.088, sz: 0.72 }
    ];
    tableGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.mirrorOptic, sideMirrors));

    var mirrorClips = [];
    for (var ms = -1; ms <= 1; ms += 2) {
      for (var mc = -1; mc <= 1; mc += 2) {
        mirrorClips.push({ x: mc * 0.30, y: -0.505, z: ms * 0.522, sx: 0.036, sy: 0.096, sz: 0.014 });
        mirrorClips.push({ x: ms * 0.522, y: -0.505, z: mc * 0.30, sx: 0.014, sy: 0.096, sz: 0.036 });
      }
    }
    tableGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, mirrorClips));

    // Diagonal Corner Alignment Sensor (TIS) Fiducial Blocks & Corner Encoder Target Prisms
    var tisBlocks = [
      { x: -0.42, y: -0.438, z: -0.42, sx: 0.11, sy: 0.018, sz: 0.11, ry: Math.PI * 0.25 },
      { x:  0.42, y: -0.438, z:  0.42, sx: 0.11, sy: 0.018, sz: 0.11, ry: Math.PI * 0.25 }
    ];
    var tisTargets = [
      { x: -0.42, y: -0.428, z: -0.42, sx: 0.055, sy: 0.006, sz: 0.055, ry: Math.PI * 0.25 },
      { x:  0.42, y: -0.428, z:  0.42, sx: 0.055, sy: 0.006, sz: 0.055, ry: Math.PI * 0.25 }
    ];
    var cornerPrisms = [
      { x: -0.42, y: -0.436, z:  0.42, sx: 0.095, sy: 0.022, sz: 0.095, ry: Math.PI * 0.25 },
      { x:  0.42, y: -0.436, z: -0.42, sx: 0.095, sy: 0.022, sz: 0.095, ry: Math.PI * 0.25 }
    ];
    tableGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.titanium, tisBlocks));
    tableGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, tisTargets));
    tableGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.laserOptic, cornerPrisms));

    // --- Sub-group B: Circular Micro-Burl Electrostatic Chuck (E-Chuck): [-0.445, -0.375] ---
    var eChuckGrp = new THREE.Group();
    group.add(eChuckGrp);

    // Main circular SiC/ceramic electrostatic chuck disk: [-0.445, -0.391]
    eChuckGrp.add(makeCylMesh(0.472, 0.466, 0.054, 36, MAT.ceramicDark, 0, -0.418, 0));

    // Raised precision perimeter gas-seal lip ring: [-0.391, -0.376]
    eChuckGrp.add(enableShadows(new THREE.Mesh(
      createAnnularRingGeometry(0.472, 0.444, 0.015, -0.391, 36),
      MAT.ceramicSiC
    )));

    // 3 Concentric Bipolar Gold Electrostatic Electrode Rings on chuck deck: [-0.391, -0.386]
    var elecSpecs = [
      [0.165, 0.085],
      [0.295, 0.205],
      [0.420, 0.335]
    ];
    for (var ei = 0; ei < elecSpecs.length; ei++) {
      eChuckGrp.add(enableShadows(new THREE.Mesh(
        createAnnularRingGeometry(elecSpecs[ei][0], elecSpecs[ei][1], 0.005, -0.391, 28),
        MAT.gold
      )));
    }

    // 3 Wafer Lift-Pin Collars at 120-deg (radius 0.24)
    var liftCoords = [];
    var liftCollars = [];
    var liftBores = [];
    for (var li = 0; li < 3; li++) {
      var la = (li * 2 * Math.PI) / 3 + Math.PI / 6;
      var lx = Math.cos(la) * 0.245;
      var lz = Math.sin(la) * 0.245;
      liftCoords.push([lx, lz]);
      liftCollars.push({ x: lx, y: -0.386, z: lz, sx: 0.032, sy: 0.012, sz: 0.032 });
      liftBores.push({ x: lx, y: -0.383, z: lz, sx: 0.018, sy: 0.010, sz: 0.018 });
    }
    eChuckGrp.add(buildInstanced(GEO_UNIT_CYL10, MAT.titanium, liftCollars));
    eChuckGrp.add(buildInstanced(GEO_UNIT_CYL10, MAT.elastomer, liftBores));

    // Precision Micro-Burl Pin Clamping Array (polar grid topping cleanly at Y = -0.375)
    var burls = [];
    burls.push({ x: 0, y: -0.382, z: 0, sx: 0.011, sy: 0.014, sz: 0.011 });
    var ringRadii = [0.075, 0.145, 0.215, 0.285, 0.355, 0.415];
    var ringCounts = [8, 14, 20, 26, 32, 36];
    for (var ri = 0; ri < ringRadii.length; ri++) {
      var rr = ringRadii[ri];
      var cnt = ringCounts[ri];
      for (var bi = 0; bi < cnt; bi++) {
        var ang = (bi * 2 * Math.PI) / cnt + (ri % 2) * (Math.PI / cnt);
        var px = Math.cos(ang) * rr;
        var pz = Math.sin(ang) * rr;
        // Skip lift-pin bore clearance zones
        var nearLift = false;
        for (var lj = 0; lj < liftCoords.length; lj++) {
          var dx = px - liftCoords[lj][0];
          var dz = pz - liftCoords[lj][1];
          if (dx * dx + dz * dz < 0.052 * 0.052) {
            nearLift = true;
            break;
          }
        }
        if (nearLift) continue;
        burls.push({ x: px, y: -0.382, z: pz, sx: 0.010, sy: 0.014, sz: 0.010 });
      }
    }
    eChuckGrp.add(buildInstanced(GEO_UNIT_CYL6, MAT.alBright, burls));

    // Smooth internal separation of circular E-chuck above ceramic mirror block on explode
    group.userData.onExplode = function (t) {
      var u = clampExplodeT(t);
      eChuckGrp.position.y = 0.085 * u;
    };

    return group;
  }

  // ===========================================================================
  // 6. WAFER: 300mm Notched Silicon Wafer with Exposure Die Grid (2 Instances)
  // Assembled Y: [-0.367, -0.342], radius: 0.465 at X = +/-0.78
  // ===========================================================================
  function buildWafer(stationX, isExposure) {
    var group = new THREE.Group();
    group.name = isExposure ? 'Silicon_Wafer_300mm_Exposure' : 'Silicon_Wafer_300mm_Measure';
    group.position.set(stationX, 0, 0);

    // Main 300mm notched crystalline silicon disk: [-0.367, -0.345]
    group.add(enableShadows(new THREE.Mesh(
      createNotchedDiscGeometry(R_WAFER, 0.022, 0.028, 0.022, -0.367, 44),
      MAT.waferSi
    )));

    // Subtle edge-exclusion perimeter rim ring: [-0.347, -0.344]
    group.add(enableShadows(new THREE.Mesh(
      createAnnularRingGeometry(R_WAFER - 0.004, R_WAFER - 0.032, 0.003, -0.347, 40),
      MAT.steelBrushed
    )));

    // Lithographic Scanner Exposure Die Grid inside circular edge-exclusion zone
    var dieW = 0.088;
    var dieD = 0.108;
    var pitchX = 0.098;
    var pitchZ = 0.118;
    var maxR = R_WAFER - 0.038;

    var diesA = [];
    var diesB = [];
    var activeDies = [];
    var kerfMarks = [];

    for (var ix = -4; ix <= 4; ix++) {
      for (var iz = -3; iz <= 3; iz++) {
        var cx = ix * pitchX;
        var cz = iz * pitchZ;
        // Verify all 4 corners of the rectangular exposure field sit cleanly inside wafer circle
        var rxMax = Math.abs(cx) + dieW * 0.5;
        var rzMax = Math.abs(cz) + dieD * 0.5;
        if (rxMax * rxMax + rzMax * rzMax > maxR * maxR) continue;

        var item = { x: cx, y: -0.3435, z: cz, sx: dieW, sy: 0.003, sz: dieD };
        if (isExposure && ix === 0 && iz === 0) {
          activeDies.push(item);
        } else if ((ix + iz) % 2 === 0) {
          diesA.push(item);
        } else {
          diesB.push(item);
        }

        // Tiny gold scribe-lane alignment marks at field corners
        if ((ix + iz) % 2 === 0) {
          kerfMarks.push({ x: cx + dieW * 0.5 + 0.005, y: -0.3432, z: cz, sx: 0.006, sy: 0.0032, sz: 0.022 });
        }
      }
    }

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.waferDieA, diesA));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.waferDieB, diesB));
    if (activeDies.length > 0) {
      group.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, activeDies));
    }
    if (kerfMarks.length > 0) {
      group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperCoil, kerfMarks));
    }

    return group;
  }

  // ===========================================================================
  // 7. ENCODER (Lower): Dual-Window 2D Zerodur Grating Scale Frame & Readheads
  // Assembled Y: [-0.20, -0.07], footprint: 3.24 x 2.08 (leaves BOTH wafers 100% visible)
  // ===========================================================================
  function buildLowerEncoder() {
    var group = new THREE.Group();
    group.name = 'Wafer_Stage_2D_Grating_Encoder';

    // Precision Zerodur/Ceramic dual-window metrology carrier frame: [-0.175, -0.105]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(3.24, 0.070, 2.08, 0.07, -0.175, {
        bevelSize: 0.007,
        bevelThickness: 0.006,
        curveSegments: 5,
        holes: [
          { cx: X_EXP, cz: 0, w: 1.18, d: 1.24, r: 0.08 },
          { cx: X_MEA, cz: 0, w: 1.18, d: 1.24, r: 0.08 }
        ]
      }),
      MAT.ceramicIvory
    )));

    // Metallic titanium stiffening trim border around top perimeter: [-0.105, -0.092]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(3.20, 0.013, 2.04, 0.06, -0.105, {
        holes: [{ cx: 0, cz: 0, w: 3.04, d: 1.88, r: 0.04 }],
        curveSegments: 4
      }),
      MAT.titanium
    )));

    // 2D Optical Grating Scale Plates mounted along front, rear, center, and outer borders
    var gratingPlates = [
      // Front & rear horizontal 2D grating strips (underside & top indicator plates)
      { x: X_EXP, y: -0.184, z: -0.82, sx: 1.16, sy: 0.018, sz: 0.28 },
      { x: X_MEA, y: -0.184, z: -0.82, sx: 1.16, sy: 0.018, sz: 0.28 },
      { x: X_EXP, y: -0.184, z:  0.82, sx: 1.16, sy: 0.018, sz: 0.28 },
      { x: X_MEA, y: -0.184, z:  0.82, sx: 1.16, sy: 0.018, sz: 0.28 },
      { x: X_EXP, y: -0.100, z: -0.82, sx: 1.12, sy: 0.010, sz: 0.22 },
      { x: X_MEA, y: -0.100, z: -0.82, sx: 1.12, sy: 0.010, sz: 0.22 },
      { x: X_EXP, y: -0.100, z:  0.82, sx: 1.12, sy: 0.010, sz: 0.22 },
      { x: X_MEA, y: -0.100, z:  0.82, sx: 1.12, sy: 0.010, sz: 0.22 },
      // Central & lateral grating strips
      { x: 0.0,   y: -0.100, z: 0, sx: 0.26, sy: 0.010, sz: 1.18 },
      { x: -1.49, y: -0.100, z: 0, sx: 0.14, sy: 0.010, sz: 1.18 },
      { x:  1.49, y: -0.100, z: 0, sx: 0.14, sy: 0.010, sz: 1.18 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.gratingBase, gratingPlates));

    // Fine Optical Diffraction Grating Ruling Ticks along front/rear/center scales
    var rulings = [];
    var stXs = [X_EXP, X_MEA];
    for (var si = 0; si < stXs.length; si++) {
      var sx0 = stXs[si];
      for (var t = -10; t <= 10; t++) {
        var tx = sx0 + t * 0.052;
        rulings.push({ x: tx, y: -0.094, z: -0.82, sx: 0.014, sy: 0.003, sz: 0.20 });
        rulings.push({ x: tx, y: -0.094, z:  0.82, sx: 0.014, sy: 0.003, sz: 0.20 });
        rulings.push({ x: tx, y: -0.194, z: -0.82, sx: 0.014, sy: 0.003, sz: 0.24 });
        rulings.push({ x: tx, y: -0.194, z:  0.82, sx: 0.014, sy: 0.003, sz: 0.24 });
      }
    }
    for (var cz = -9; cz <= 9; cz++) {
      rulings.push({ x: 0.0, y: -0.094, z: cz * 0.060, sx: 0.22, sy: 0.003, sz: 0.014 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.gratingRuling, rulings));

    // 8 Multi-Axis Optical Encoder Readhead Pods (4 corners around EACH wafer window)
    var rhBodies = [];
    var rhBezels = [];
    var rhLenses = [];
    var rhFerrules = [];
    for (var st = 0; st < stXs.length; st++) {
      var scx = stXs[st];
      for (var dx = -1; dx <= 1; dx += 2) {
        for (var dz = -1; dz <= 1; dz += 2) {
          var rx = scx + dx * 0.56;
          var rz = dz * 0.68;
          rhBodies.push({ x: rx, y: -0.132, z: rz, sx: 0.13, sy: 0.115, sz: 0.11 });
          rhBezels.push({ x: rx, y: -0.192, z: rz, sx: 0.036, sy: 0.014, sz: 0.036 });
          rhLenses.push({ x: rx, y: -0.197, z: rz, sx: 0.022, sy: 0.008, sz: 0.022 });
          rhFerrules.push({ x: rx, y: -0.072, z: rz, sx: 0.016, sy: 0.028, sz: 0.016 });
        }
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.readheadBody, rhBodies));
    group.add(buildInstanced(GEO_UNIT_CYL10, MAT.gold, rhBezels));
    group.add(buildInstanced(GEO_UNIT_CYL10, MAT.laserOptic, rhLenses));
    group.add(buildInstanced(GEO_UNIT_CYL8, MAT.cableFiber, rhFerrules));

    // Rear Laser Interferometer Reference Rail along Z = -1.00
    group.add(makeBoxMesh(2.96, 0.056, 0.064, MAT.steelBrushed, 0, -0.112, -1.00));
    var beamSplitters = [];
    var bsXs = [X_EXP - 0.34, X_EXP + 0.34, X_MEA - 0.34, X_MEA + 0.34];
    for (var bi = 0; bi < bsXs.length; bi++) {
      beamSplitters.push({ x: bsXs[bi], y: -0.112, z: -0.96, sx: 0.068, sy: 0.068, sz: 0.068 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.laserOptic, beamSplitters));

    return group;
  }

  // ===========================================================================
  // 8. PELLICLE: EUV Reticle Pellicle Membrane & Micro-Vented Stand-Off Frame
  // Assembled Y: [+0.360, +0.425], centered at X_EXP = -0.78
  // ===========================================================================
  function buildPellicle() {
    var group = new THREE.Group();
    group.name = 'EUV_Reticle_Pellicle';
    group.position.set(X_EXP, 0, 0);

    // Outer precision machined titanium/SiC perimeter pellicle frame: [+0.365, +0.398]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(0.61, 0.033, 0.61, 0.030, 0.365, {
        bevelSize: 0.004,
        bevelThickness: 0.003,
        curveSegments: 5,
        holes: [{ cx: 0, cz: 0, w: 0.48, d: 0.48, r: 0.018 }]
      }),
      MAT.titanium
    )));

    // Delicate golden-copper inner membrane tension bezel ring: [+0.366, +0.374]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(0.506, 0.008, 0.506, 0.020, 0.366, {
        holes: [{ cx: 0, cz: 0, w: 0.474, d: 0.474, r: 0.016 }],
        curveSegments: 4
      }),
      MAT.gold
    )));

    // Ultra-thin free-standing translucent EUV pellicle membrane spanning exposure aperture: Y = +0.368
    group.add(makeBoxMesh(0.482, 0.004, 0.482, MAT.pellicleFilm, 0, 0.368, 0, false));

    // Pressure-equalization vacuum ventilation micro-slit louvers along all 4 frame edges
    var vents = [];
    for (var vi = -2; vi <= 2; vi++) {
      var off = vi * 0.082;
      vents.push({ x: off, y: 0.382, z: -0.306, sx: 0.044, sy: 0.014, sz: 0.008 });
      vents.push({ x: off, y: 0.382, z:  0.306, sx: 0.044, sy: 0.014, sz: 0.008 });
      vents.push({ x: -0.306, y: 0.382, z: off, sx: 0.008, sy: 0.014, sz: 0.044 });
      vents.push({ x:  0.306, y: 0.382, z: off, sx: 0.008, sy: 0.014, sz: 0.044 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.elastomer, vents));

    // 4 Corner Kinematic Stand-Off Locking Studs engaging reticle border: [+0.398, +0.425]
    var studs = [];
    var studRings = [];
    for (var sx = -1; sx <= 1; sx += 2) {
      for (var sz = -1; sz <= 1; sz += 2) {
        studs.push({ x: sx * 0.268, y: 0.411, z: sz * 0.268, sx: 0.014, sy: 0.026, sz: 0.014 });
        studRings.push({ x: sx * 0.268, y: 0.402, z: sz * 0.268, sx: 0.024, sy: 0.008, sz: 0.024 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_CYL10, MAT.alBright, studs));
    group.add(buildInstanced(GEO_UNIT_CYL10, MAT.gold, studRings));

    // Twin side robotic handling grip tabs on +/-X
    group.add(makeBoxMesh(0.018, 0.018, 0.14, MAT.alMachined, -0.312, 0.382, 0));
    group.add(makeBoxMesh(0.018, 0.018, 0.14, MAT.alMachined,  0.312, 0.382, 0));

    return group;
  }

  // ===========================================================================
  // 9. RETICLE: Reflective 6-inch EUV Photomask (Face-Down Multilayer Mirror)
  // Assembled Y: [+0.440, +0.488], centered at X_EXP = -0.78
  // ===========================================================================
  function buildReticle() {
    var group = new THREE.Group();
    group.name = 'Reflective_EUV_Reticle';
    group.position.set(X_EXP, 0, 0);

    // Core Low-Thermal-Expansion ULE Glass Substrate: [+0.446, +0.482]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(0.64, 0.036, 0.64, 0, 0.446, {
        chamferAll: 0.024,
        bevelSize: 0.004,
        bevelThickness: 0.004
      }),
      MAT.uleGlass
    )));

    // --- BOTTOM FACE (Facing -Y toward projection optics): Reflective Mo/Si Multilayer ---
    // Specular Mo/Si Bragg multilayer reflective coating plate: [+0.442, +0.446]
    group.add(makeBoxMesh(0.60, 0.004, 0.60, MAT.reticleMoSi, 0, 0.444, 0));

    // Black-border TaBN absorber perimeter frame around active pattern area: [+0.440, +0.443]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(0.52, 0.003, 0.52, 0.006, 0.440, {
        holes: [{ cx: 0, cz: 0, w: 0.43, d: 0.43, r: 0.004 }],
        curveSegments: 3
      }),
      MAT.reticleAbsorber
    )));

    // 4 x 6 IC Die Exposure Pattern Field Relief on Reflective Underside: Y = +0.441
    var patTiles = [];
    var patLines = [];
    for (var px = -1.5; px <= 1.5; px += 1.0) {
      for (var pz = -2.5; pz <= 2.5; pz += 1.0) {
        var dx = px * 0.098;
        var dz = pz * 0.066;
        patTiles.push({ x: dx, y: 0.4412, z: dz, sx: 0.082, sy: 0.0024, sz: 0.052 });
        patLines.push({ x: dx, y: 0.4406, z: dz, sx: 0.056, sy: 0.0018, sz: 0.012 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.reticleAbsorber, patTiles));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, patLines));

    // 4 Corner Pellicle Stud Landing Pads & Reticle Alignment Crosses on underside outer margin
    var landPads = [];
    for (var sx = -1; sx <= 1; sx += 2) {
      for (var sz = -1; sz <= 1; sz += 2) {
        landPads.push({ x: sx * 0.268, y: 0.442, z: sz * 0.268, sx: 0.022, sy: 0.004, sz: 0.022 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_CYL10, MAT.gold, landPads));

    // --- TOP FACE (Facing +Y toward Reticle E-Chuck): Conductive CrN Clamping Layer ---
    group.add(makeBoxMesh(0.59, 0.005, 0.59, MAT.reticleBackCrN, 0, 0.4845, 0));
    var topFids = [
      { x: -0.255, y: 0.4872, z: -0.255, sx: 0.034, sy: 0.002, sz: 0.034 },
      { x:  0.255, y: 0.4872, z: -0.255, sx: 0.034, sy: 0.002, sz: 0.034 },
      { x: -0.255, y: 0.4872, z:  0.255, sx: 0.034, sy: 0.002, sz: 0.034 },
      { x:  0.255, y: 0.4872, z:  0.255, sx: 0.034, sy: 0.002, sz: 0.034 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, topFids));

    return group;
  }

  // ===========================================================================
  // 10. RCHUCK: Reticle Electrostatic Chuck (Downward-Clamping Ceramic E-Chuck)
  // Assembled Y: [+0.500, +0.655], centered at X_EXP = -0.78
  // ===========================================================================
  function buildReticleChuck() {
    var group = new THREE.Group();
    group.name = 'Reticle_Electrostatic_Chuck';
    group.position.set(X_EXP, 0, 0);

    // 1. Core Machined Ceramic/ULE Clamp Block: [+0.520, +0.620]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(0.84, 0.100, 0.84, 0, 0.520, {
        chamferAll: 0.09,
        bevelSize: 0.006,
        bevelThickness: 0.005
      }),
      MAT.ceramicIvory
    )));

    // Bottom clamping seal lip framing the recessed reticle pocket: [+0.506, +0.520]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(0.72, 0.014, 0.72, 0.02, 0.506, {
        holes: [{ cx: 0, cz: 0, w: 0.62, d: 0.62, r: 0.015 }],
        curveSegments: 4
      }),
      MAT.ceramicSiC
    )));

    // 2. Bottom Face (-Y): 4 Quadrant Gold Bipolar Electrostatic Electrodes + Micro-Burl Clamping Pins
    var rElecs = [];
    for (var ex = -1; ex <= 1; ex += 2) {
      for (var ez = -1; ez <= 1; ez += 2) {
        rElecs.push({ x: ex * 0.145, y: 0.517, z: ez * 0.145, sx: 0.25, sy: 0.006, sz: 0.25 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, rElecs));

    // Precision Micro-Burl Clamping Array hanging cleanly to Y = +0.500
    var rBurls = [];
    for (var bx = -4; bx <= 4; bx++) {
      for (var bz = -4; bz <= 4; bz++) {
        if (Math.abs(bx) === 4 && Math.abs(bz) === 4) continue; // Corner relief
        rBurls.push({
          x: bx * 0.068,
          y: 0.508,
          z: bz * 0.068,
          sx: 0.009,
          sy: 0.016,
          sz: 0.009
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_CYL6, MAT.alBright, rBurls));

    // 3. Side Optical Reference Mirrors (+X and -Z) + Cooling Manifold Slots + HV Gold Terminals
    group.add(makeBoxMesh(0.014, 0.064, 0.58, MAT.mirrorOptic,  0.426, 0.570, 0));
    group.add(makeBoxMesh(0.58, 0.064, 0.014, MAT.mirrorOptic, 0, 0.570, -0.426));
    // Twin HV Electrostatic Terminal Feedthrough Plugs on -X and +Z side faces
    group.add(makeCylMesh(0.020, 0.022, 0.042, 10, MAT.gold, -0.432, 0.575, -0.14, 0, 0, Math.PI * 0.5));
    group.add(makeCylMesh(0.020, 0.022, 0.042, 10, MAT.gold, -0.432, 0.575,  0.14, 0, 0, Math.PI * 0.5));
    group.add(makeCylMesh(0.018, 0.018, 0.036, 10, MAT.hoseCoolant, -0.14, 0.575, 0.430, Math.PI * 0.5, 0, 0));
    group.add(makeCylMesh(0.018, 0.018, 0.036, 10, MAT.hoseCoolant,  0.14, 0.575, 0.430, Math.PI * 0.5, 0, 0));

    // 4. Top Kinematic Flexure Interface Pads & Central Copper Thermal Exchange Plate: [+0.620, +0.655]
    group.add(makeBoxMesh(0.46, 0.016, 0.46, MAT.copperCoil, 0, 0.628, 0));
    var topMounts = [];
    var topPins = [];
    for (var k = 0; k < 3; k++) {
      var ka = (k * 2 * Math.PI) / 3 + Math.PI * 0.5;
      var mx = Math.cos(ka) * 0.30;
      var mz = Math.sin(ka) * 0.30;
      topMounts.push({ x: mx, y: 0.635, z: mz, sx: 0.062, sy: 0.030, sz: 0.062 });
      topPins.push({ x: mx, y: 0.651, z: mz, sx: 0.026, sy: 0.008, sz: 0.026 });
    }
    group.add(buildInstanced(GEO_UNIT_CYL10, MAT.titanium, topMounts));
    group.add(buildInstanced(GEO_UNIT_CYL10, MAT.gold, topPins));

    // 4 Corner Clamp Retainer Brackets
    var cornerEars = [];
    for (var cx = -1; cx <= 1; cx += 2) {
      for (var cz = -1; cz <= 1; cz += 2) {
        cornerEars.push({ x: cx * 0.34, y: 0.632, z: cz * 0.34, sx: 0.095, sy: 0.024, sz: 0.095, ry: Math.PI * 0.25 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.steelBrushed, cornerEars));

    return group;
  }

  // ===========================================================================
  // 11. RSTAGE: High-Acceleration Reticle Stage Motion Mechanism
  // Assembled Y: [+0.670, +1.340], X: [-1.50, -0.06], Z: [-1.08, +1.08]
  // Includes: Linear Motor Stator Gantry + Sliding Long-Stroke Carriage + Short-Stroke Fine Stage
  // ===========================================================================
  function buildReticleStage() {
    var group = new THREE.Group();
    group.name = 'Reticle_Stage_Motion_Mechanism';
    group.position.set(X_EXP, 0, 0);

    // --- Sub-group A: Fixed Linear Motor Stator Gantry & Magnet Tracks ---
    var gantryGrp = new THREE.Group();
    group.add(gantryGrp);

    // Twin Left & Right Linear Motor C-Channel Stator Housings along Z: [-1.06, +1.06]
    var railSideXs = [-0.61, 0.61];
    for (var r = 0; r < railSideXs.length; r++) {
      var rx = railSideXs[r];
      var outerSign = rx < 0 ? -1 : 1;
      // Outer spine wall of C-channel: Y in [+0.94, +1.25]
      gantryGrp.add(makeBoxMesh(0.055, 0.31, 2.12, MAT.alMachined, rx + outerSign * 0.075, 1.095, 0));
      // Upper flange of C-channel
      gantryGrp.add(makeBoxMesh(0.205, 0.048, 2.12, MAT.alBright, rx, 1.226, 0));
      // Lower flange of C-channel
      gantryGrp.add(makeBoxMesh(0.205, 0.048, 2.12, MAT.alMachined, rx, 0.964, 0));
      // Top stainless linear air-bearing precision guideway rail
      gantryGrp.add(makeBoxMesh(0.075, 0.030, 2.10, MAT.steelBrushed, rx + outerSign * 0.02, 1.265, 0));
    }

    // Alternating Linear-Motor Permanent Magnet Tracks inside BOTH C-channels (16 poles/track)
    var lmNorth = [];
    var lmSouth = [];
    var poleN = 16;
    var poleSpan = 1.84;
    var polePitch = poleSpan / poleN;
    for (var s = 0; s < railSideXs.length; s++) {
      var mx = railSideXs[s] - (railSideXs[s] < 0 ? -0.015 : 0.015);
      for (var p = 0; p < poleN; p++) {
        var pz = -poleSpan * 0.5 + (p + 0.5) * polePitch;
        // Upper & lower magnet rows facing the copper forcer blade inside the C-channel
        var mTop = { x: mx, y: 1.188, z: pz, sx: 0.135, sy: 0.024, sz: polePitch * 0.80 };
        var mBot = { x: mx, y: 1.002, z: pz, sx: 0.135, sy: 0.024, sz: polePitch * 0.80 };
        if (p % 2 === 0) {
          lmNorth.push(mTop);
          lmSouth.push(mBot);
        } else {
          lmSouth.push(mTop);
          lmNorth.push(mBot);
        }
      }
    }
    gantryGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.magNorth, lmNorth));
    gantryGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.magSouth, lmSouth));

    // Front (+Z = +1.01) & Rear (-Z = -1.01) Arched End-Yoke Cross-Bridges tying twin rails
    for (var ez = -1; ez <= 1; ez += 2) {
      var zPos = ez * 1.01;
      gantryGrp.add(makeBoxMesh(1.42, 0.14, 0.12, MAT.alBright, 0, 1.27, zPos));
      gantryGrp.add(makeBoxMesh(1.16, 0.06, 0.10, MAT.titanium, 0, 1.17, zPos));
      // Twin elastomer end-stop crash bumpers facing inward toward the scanning carriage
      gantryGrp.add(makeCylMesh(0.036, 0.036, 0.052, 10, MAT.elastomer, -0.34, 1.14, ez * 0.93, Math.PI * 0.5));
      gantryGrp.add(makeCylMesh(0.036, 0.036, 0.052, 10, MAT.elastomer,  0.34, 1.14, ez * 0.93, Math.PI * 0.5));
    }

    // --- Sub-group B: High-Acceleration Long-Stroke Scanning Carriage ---
    // Glides smoothly along Z scan axis (+0.22 * u on explode)
    var carriageGrp = new THREE.Group();
    group.add(carriageGrp);

    // Lightweight pocketed aluminum scanning bridge deck: [+0.94, +1.18]
    carriageGrp.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(1.02, 0.18, 0.96, 0.04, 0.96, {
        bevelSize: 0.008,
        bevelThickness: 0.007,
        holes: [
          { cx: 0, cz: 0, w: 0.58, d: 0.58, r: 0.04 }
        ],
        curveSegments: 4
      }),
      MAT.alBright
    )));
    // Diagonal top stiffening cross-arch over the central opening: [+1.12, +1.19]
    carriageGrp.add(makeBoxMesh(0.96, 0.045, 0.11, MAT.alMachined, 0, 1.162, -0.36));
    carriageGrp.add(makeBoxMesh(0.96, 0.045, 0.11, MAT.alMachined, 0, 1.162,  0.36));
    carriageGrp.add(makeBoxMesh(0.12, 0.042, 0.72, MAT.titanium, -0.36, 1.160, 0));
    carriageGrp.add(makeBoxMesh(0.12, 0.042, 0.72, MAT.titanium,  0.36, 1.160, 0));

    // Twin Left & Right Ironless Copper Linear-Motor Coil Forcer Wings projecting into C-channels!
    var forcerBlades = [];
    var forcerCoils = [];
    for (var fs = -1; fs <= 1; fs += 2) {
      // Structural titanium coil carrier wing reaching into the magnet gap at Y = +1.095
      forcerBlades.push({ x: fs * 0.56, y: 1.095, z: 0, sx: 0.18, sy: 0.044, sz: 0.82 });
      // 4 multi-phase wound copper coil packs per wing
      for (var fc = -1.5; fc <= 1.5; fc += 1.0) {
        forcerCoils.push({ x: fs * 0.59, y: 1.095, z: fc * 0.185, sx: 0.13, sy: 0.062, sz: 0.145 });
      }
      // Front & rear air-bearing slider shoes riding atop the stainless guideways
      carriageGrp.add(makeBoxMesh(0.14, 0.055, 0.24, MAT.titanium, fs * 0.62, 1.292, -0.34));
      carriageGrp.add(makeBoxMesh(0.14, 0.055, 0.24, MAT.titanium, fs * 0.62, 1.292,  0.34));
      carriageGrp.add(makeBoxMesh(0.16, 0.045, 0.10, MAT.alMachined, fs * 0.54, 1.235, -0.34));
      carriageGrp.add(makeBoxMesh(0.16, 0.045, 0.10, MAT.alMachined, fs * 0.54, 1.235,  0.34));
    }
    carriageGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.ceramicSiC, forcerBlades));
    carriageGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.copperCoil, forcerCoils));

    // Coolant & HV umbilical jumper manifold on left (-X) top flank of carriage
    carriageGrp.add(makeBoxMesh(0.11, 0.068, 0.34, MAT.copperDark, -0.48, 1.215, 0));

    // --- Sub-group C: Short-Stroke 6-DOF Fine Reticle Module ---
    // Drops gently downward (-0.12 * u) during explode to expose internal voice coils & flexures!
    var fineGrp = new THREE.Group();
    group.add(fineGrp);

    // Lightweight pocketed SiC fine-stage cradle: [+0.675, +0.835]
    fineGrp.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(0.94, 0.135, 0.94, 0, 0.695, {
        chamferAll: 0.10,
        bevelSize: 0.006,
        bevelThickness: 0.005,
        holes: [{ cx: 0, cz: 0, w: 0.56, d: 0.56, r: 0.05 }],
        curveSegments: 4
      }),
      MAT.ceramicSiC
    )));

    // 4 Corner Leaf-Spring Flexure Blades & Clamping Standoffs reaching down to Y = +0.670
    var ssFlex = [];
    var ssCoils = [];
    var ssYokes = [];
    for (var fx = -1; fx <= 1; fx += 2) {
      for (var fz = -1; fz <= 1; fz += 2) {
        ssFlex.push({ x: fx * 0.34, y: 0.684, z: fz * 0.34, sx: 0.09, sy: 0.026, sz: 0.022, ry: (fx * fz > 0 ? Math.PI * 0.25 : -Math.PI * 0.25) });
        // 4 Corner Vertical Lorentz Voice-Coil Actuators interfacing between fineGrp and carriageGrp
        ssCoils.push({ x: fx * 0.36, y: 0.870, z: fz * 0.36, sx: 0.092, sy: 0.088, sz: 0.092 });
        ssYokes.push({ x: fx * 0.36, y: 0.835, z: fz * 0.36, sx: 0.115, sy: 0.024, sz: 0.115 });
      }
    }
    // 2 Horizontal Scan-Axis Fine Voice-Coil Actuators (front & rear)
    ssCoils.push({ x: 0, y: 0.855, z: -0.41, sx: 0.22, sy: 0.068, sz: 0.052 });
    ssCoils.push({ x: 0, y: 0.855, z:  0.41, sx: 0.22, sy: 0.068, sz: 0.052 });
    fineGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.titanium, ssFlex));
    fineGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.copperCoil, ssCoils));
    fineGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.steelBrushed, ssYokes));

    // Side optical interferometer mirror mounted on +X face (facing Upper Encoder readhead!)
    fineGrp.add(makeBoxMesh(0.016, 0.096, 0.68, MAT.mirrorOptic, 0.478, 0.765, 0));
    fineGrp.add(makeBoxMesh(0.68, 0.096, 0.016, MAT.mirrorOptic, 0, 0.765, -0.478));

    // Dynamic explode hook: slides scanning carriage forward along Z rail & drops fine stage slightly
    group.userData.onExplode = function (t) {
      var u = clampExplodeT(t);
      carriageGrp.position.z = 0.22 * u;
      fineGrp.position.z = 0.22 * u;
      fineGrp.position.y = -0.12 * u;
    };

    return group;
  }

  // ===========================================================================
  // 12. BALANCE (Upper): Reticle-Stage High-G Reaction Balance Mass Frame
  // Assembled Y: [+0.94, +1.28], X: [-1.72, +0.16], Z: [-1.24, +1.24]
  // ===========================================================================
  function buildUpperBalance() {
    var group = new THREE.Group();
    group.name = 'Upper_Reticle_Balance_Mass';
    group.position.set(X_EXP, 0, 0);

    // Twin Heavy Tungsten-Steel Counter-Mass Inertia Rails flanking rstage at local X = +/-0.85
    for (var s = -1; s <= 1; s += 2) {
      var bx = s * 0.85;
      // Main heavy chamfered inertial mass beam: Y in [+0.96, +1.26]
      var beamGeo = createExtrudedSlabGeometry(0.18, 0.30, 2.40, 0, 0.96, {
        chamferAll: 0.024,
        bevelSize: 0.008,
        bevelThickness: 0.008
      });
      var beam = enableShadows(new THREE.Mesh(beamGeo, MAT.tungstenMass));
      beam.position.set(bx, 0, 0);
      group.add(beam);

      // Machined bright beveled top armor cap plate
      group.add(makeBoxMesh(0.12, 0.022, 2.28, MAT.tungstenAccent, bx, 1.268, 0));
      // Precision bottom linear air-bearing runner strip
      group.add(makeBoxMesh(0.10, 0.020, 2.22, MAT.steelBrushed, bx, 0.950, 0));
    }

    // Front & Rear Heavy Inertial Cross-Tie Yokes at Z = +/-1.18 (0.04 clear of rstage Z = +/-1.08)
    for (var ez = -1; ez <= 1; ez += 2) {
      group.add(makeBoxMesh(1.88, 0.19, 0.11, MAT.tungstenMass, 0, 1.11, ez * 1.18));
      group.add(makeBoxMesh(1.76, 0.024, 0.075, MAT.tungstenAccent, 0, 1.212, ez * 1.18));
    }

    // Side structural weight-ribs, corner eddy-current dampers & centering leaf-flexures
    var uRibs = [];
    var uDampers = [];
    var uBolts = [];
    for (var sx = -1; sx <= 1; sx += 2) {
      for (var ri = -4; ri <= 4; ri++) {
        uRibs.push({ x: sx * 0.942, y: 1.11, z: ri * 0.23, sx: 0.012, sy: 0.17, sz: 0.095 });
        uBolts.push({ x: sx * 0.85, y: 1.281, z: ri * 0.25, sx: 0.018, sy: 0.008, sz: 0.018 });
      }
      for (var sz = -1; sz <= 1; sz += 2) {
        uDampers.push({ x: sx * 0.85, y: 1.11, z: sz * 1.245, sx: 0.046, sy: 0.045, sz: 0.046, rx: Math.PI * 0.5 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.steelBrushed, uRibs));
    group.add(buildInstanced(GEO_UNIT_CYL10, MAT.copperDark, uDampers));
    group.add(buildInstanced(GEO_UNIT_CYL6, MAT.alBright, uBolts));

    return group;
  }

  // ===========================================================================
  // 13. ENCODER (Upper): Reticle Linear Grating Scale Rail & Interferometer Head
  // Assembled Y: [+0.80, +1.18], right rail X: [+0.20, +0.36], rear pod Z: [-1.36, -1.27]
  // ===========================================================================
  function buildUpperEncoder() {
    var group = new THREE.Group();
    group.name = 'Reticle_Linear_Encoder_Interferometer';

    // 1. Right-side Precision Linear Zerodur Grating Scale Housing Rail (X = +0.28, Z in [-1.08, +1.08])
    group.add(makeBoxMesh(0.11, 0.135, 2.16, MAT.titanium, 0.285, 0.99, 0));
    // Inward-facing Zerodur optical linear scale bar
    group.add(makeBoxMesh(0.022, 0.092, 2.04, MAT.gratingBase, 0.222, 0.99, 0));

    // 44 fine metallic optical grating ruling ticks along the Z scan axis
    var linTicks = [];
    for (var ti = -21; ti <= 21; ti++) {
      linTicks.push({ x: 0.209, y: 0.99, z: ti * 0.046, sx: 0.004, sy: 0.072, sz: 0.014 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.gratingRuling, linTicks));

    // End mounting brackets on linear scale rail
    group.add(makeBoxMesh(0.14, 0.175, 0.065, MAT.alMachined, 0.285, 0.99, -1.06));
    group.add(makeBoxMesh(0.14, 0.175, 0.065, MAT.alMachined, 0.285, 0.99,  1.06));

    // 2. Gliding Multi-Axis Optical Readhead Shuttle (synchronized with rstage scan carriage!)
    var shuttleGrp = new THREE.Group();
    group.add(shuttleGrp);
    shuttleGrp.add(makeBoxMesh(0.135, 0.21, 0.24, MAT.readheadBody, 0.275, 0.96, 0));
    shuttleGrp.add(makeBoxMesh(0.155, 0.042, 0.26, MAT.alBright, 0.275, 1.075, 0));
    // Twin inward-aiming laser collimator barrels & lenses pointing toward rstage side mirror
    shuttleGrp.add(makeCylMesh(0.024, 0.026, 0.044, 12, MAT.gold, 0.202, 0.91, -0.055, 0, 0, Math.PI * 0.5));
    shuttleGrp.add(makeCylMesh(0.024, 0.026, 0.044, 12, MAT.gold, 0.202, 0.91,  0.055, 0, 0, Math.PI * 0.5));
    shuttleGrp.add(makeCylMesh(0.016, 0.016, 0.012, 10, MAT.laserOptic, 0.180, 0.91, -0.055, 0, 0, Math.PI * 0.5));
    shuttleGrp.add(makeCylMesh(0.016, 0.016, 0.012, 10, MAT.laserOptic, 0.180, 0.91,  0.055, 0, 0, Math.PI * 0.5));
    // Fiber-optic readout pigtails exiting top of shuttle
    shuttleGrp.add(makeCylMesh(0.014, 0.014, 0.065, 8, MAT.cableFiber, 0.29, 1.125, -0.04));
    shuttleGrp.add(makeCylMesh(0.014, 0.014, 0.065, 8, MAT.cableFiber, 0.29, 1.125,  0.04));

    // 3. Rear Dual-Beam Laser Interferometer Assembly at Z = -1.31 (0.03 clear of upper balance)
    // Rigid L-arm tie boom connecting right scale rail to rear interferometer sensor pod
    group.add(makeBoxMesh(1.48, 0.072, 0.064, MAT.titanium, -0.41, 0.99, -1.315));
    group.add(makeBoxMesh(0.075, 0.088, 0.28, MAT.alMachined, 0.285, 0.99, -1.19));

    // Dual-axis laser interferometer optical head centered behind reticle stage (X = X_EXP = -0.78)
    group.add(makeBoxMesh(0.46, 0.16, 0.085, MAT.readheadBody, X_EXP, 0.98, -1.315));
    group.add(makeBoxMesh(0.48, 0.024, 0.095, MAT.alBright, X_EXP, 1.07, -1.315));
    // Twin gold optical interferometer ports + cyan lenses aiming along +Z toward reticle mirror
    for (var ix = -1; ix <= 1; ix += 2) {
      group.add(makeCylMesh(0.028, 0.030, 0.036, 12, MAT.gold, X_EXP + ix * 0.13, 0.96, -1.270, Math.PI * 0.5));
      group.add(makeCylMesh(0.018, 0.018, 0.012, 10, MAT.laserOptic, X_EXP + ix * 0.13, 0.96, -1.252, Math.PI * 0.5));
      group.add(makeCylMesh(0.014, 0.014, 0.040, 8, MAT.copperCoil, X_EXP + ix * 0.13, 0.96, -1.365, Math.PI * 0.5));
    }

    // Track rstage scanning carriage position subtly during explode
    group.userData.onExplode = function (t) {
      var u = clampExplodeT(t);
      shuttleGrp.position.z = 0.22 * u;
    };

    return group;
  }

  // ===========================================================================
  // 14. CABLE: Articulated Energy Drag Chains & Vacuum Umbilicals (3 Instances)
  // Built analytically from ES6 class DragChainCurve extends THREE.Curve
  // ===========================================================================
  function buildArticulatedDragChain(cfg) {
    var group = new THREE.Group();
    group.name = cfg.name;

    var mainCurve = new DragChainCurve(
      cfg.origin,
      cfg.axisRun,
      cfg.axisBend,
      cfg.len1,
      cfg.radius,
      cfg.len2
    );

    // 1. Articulated Open-Channel Drag-Chain Links (side cheeks + upper/lower crossbars + pivot pins)
    var linkCount = cfg.linkCount;
    var linkLen = (mainCurve.totalLen / linkCount) * 0.86;
    var halfW = cfg.channelW * 0.5;
    var halfH = cfg.channelH * 0.5;
    var cheekT = 0.011;
    var barT = 0.009;

    var cheekMats = [];
    var barMats = [];
    var pinMats = [];

    function pushLocalBox(targetArr, frame, offT, offN, offB, sx, sy, sz) {
      _rotMat.makeBasis(frame.tangent, frame.normal, frame.binormal);
      _scaleMat.makeScale(sx, sy, sz);
      var m = new THREE.Matrix4().multiplyMatrices(_rotMat, _scaleMat);
      var px = frame.pos.x + frame.tangent.x * offT + frame.normal.x * offN + frame.binormal.x * offB;
      var py = frame.pos.y + frame.tangent.y * offT + frame.normal.y * offN + frame.binormal.y * offB;
      var pz = frame.pos.z + frame.tangent.z * offT + frame.normal.z * offN + frame.binormal.z * offB;
      m.setPosition(px, py, pz);
      targetArr.push({ mat: m });
    }

    for (var i = 0; i < linkCount; i++) {
      var t = (i + 0.5) / linkCount;
      var fr = mainCurve.getFrame(t);

      // Left & right side cheek plates (offset along +/- binormal)
      pushLocalBox(cheekMats, fr, 0, 0, -halfW, linkLen, cfg.channelH, cheekT);
      pushLocalBox(cheekMats, fr, 0, 0,  halfW, linkLen, cfg.channelH, cheekT);

      // Upper & lower open-frame retaining crossbars (offset along +/- normal)
      pushLocalBox(barMats, fr, 0, -halfH, 0, linkLen * 0.42, barT, cfg.channelW + cheekT);
      pushLocalBox(barMats, fr, 0,  halfH, 0, linkLen * 0.42, barT, cfg.channelW + cheekT);

      // Stainless hinge pivot pins at link joints
      pushLocalBox(pinMats, fr, linkLen * 0.46, 0, -halfW - 0.002, 0.010, 0.014, 0.014);
      pushLocalBox(pinMats, fr, linkLen * 0.46, 0,  halfW + 0.002, 0.010, 0.014, 0.014);
    }

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.chainLink, cheekMats));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.chainPin, barMats));
    group.add(buildInstanced(GEO_UNIT_CYL6, MAT.alBright, pinMats));

    // 2. Three Parallel Internal Flex Conduits (Coolant Hose, Power Cable, Fiber Bundle)
    var conduits = [
      { offB: -halfW * 0.54, radius: cfg.tubeR * 1.15, mat: MAT.hoseCoolant },
      { offB: 0.0,           radius: cfg.tubeR * 1.05, mat: MAT.cablePower },
      { offB:  halfW * 0.54, radius: cfg.tubeR * 0.85, mat: MAT.cableFiber }
    ];
    for (var ci = 0; ci < conduits.length; ci++) {
      var cd = conduits[ci];
      var cOrigin = cfg.origin.clone().addScaledVector(mainCurve.axisSide, cd.offB);
      var cCurve = new DragChainCurve(
        cOrigin,
        cfg.axisRun,
        cfg.axisBend,
        cfg.len1,
        cfg.radius,
        cfg.len2
      );
      var tubeGeo = new THREE.TubeGeometry(cCurve, 34, cd.radius, 6, false);
      group.add(enableShadows(new THREE.Mesh(tubeGeo, cd.mat)));
    }

    // 3. Machined Start (Stage-Side) & End (Bulkhead-Side) Strain-Relief Mounting Terminals
    var startFr = mainCurve.getFrame(0);
    var endFr = mainCurve.getFrame(1);
    var termMats = [];
    var plugMats = [];

    pushLocalBox(termMats, startFr, -0.032, 0, 0, 0.068, cfg.channelH + 0.018, cfg.channelW + 0.032);
    pushLocalBox(termMats, endFr,    0.036, 0, 0, 0.076, cfg.channelH + 0.022, cfg.channelW + 0.038);

    // Gold circular quick-disconnect coupling collars on both end bulkheads
    for (var pi = -1; pi <= 1; pi++) {
      var bOff = pi * halfW * 0.54;
      pushLocalBox(plugMats, startFr, -0.070, 0, bOff, 0.020, 0.022, 0.022);
      pushLocalBox(plugMats, endFr,    0.080, 0, bOff, 0.024, 0.024, 0.024);
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.alMachined, termMats));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, plugMats));

    return group;
  }

  function buildLowerDragChain(side) {
    // side = -1 (Exposure front-left) or +1 (Measure front-right)
    // Horizontal C-loop gliding cleanly above lower balance frame at Y = -0.895, Z in [+0.70, +1.28]
    var group = buildArticulatedDragChain({
      name: side < 0 ? 'Wafer_Drag_Chain_Exposure' : 'Wafer_Drag_Chain_Measure',
      origin: new THREE.Vector3(side * 1.12, -0.895, 0.79),
      axisRun: new THREE.Vector3(side, 0, 0),
      axisBend: new THREE.Vector3(0, 0, 1),
      len1: 0.43,
      radius: 0.185,
      len2: 0.36,
      linkCount: 22,
      channelW: 0.115,
      channelH: 0.064,
      tubeR: 0.015
    });

    // Machined chamber feedthrough pedestal block anchoring the stationary outer leg
    group.add(makeBoxMesh(0.11, 0.155, 0.13, MAT.titanium, side * 1.12, -0.90, 1.16));
    // Stage-side umbilical bridge stub facing wlong's front-outer port at Z = +0.67
    group.add(makeBoxMesh(0.15, 0.085, 0.075, MAT.steelBrushed, side * 1.12, -0.895, 0.738));

    return group;
  }

  function buildUpperDragChain() {
    // Vertical rolling U-loop routing along left (-X) flank of Reticle Stage
    // Assembled X in [-1.87, -1.76], Y in [+0.88, +1.30], Z in [-0.72, +0.84]
    var group = buildArticulatedDragChain({
      name: 'Reticle_Rolling_Drag_Chain',
      origin: new THREE.Vector3(-1.815, 0.935, 0.74),
      axisRun: new THREE.Vector3(0, 0, -1),
      axisBend: new THREE.Vector3(0, 1, 0),
      len1: 1.24,
      radius: 0.160,
      len2: 0.86,
      linkCount: 26,
      channelW: 0.088,
      channelH: 0.056,
      tubeR: 0.012
    });

    // Lower fixed support trough rail under bottom leg + stationary rear service bulkhead
    group.add(makeBoxMesh(0.105, 0.018, 1.28, MAT.steelBrushed, -1.815, 0.892, 0.12));
    group.add(makeBoxMesh(0.115, 0.11, 0.09, MAT.titanium, -1.815, 0.945, 0.80));
    // Upper moving umbilical elbow bracket facing inward toward rstage carriage
    group.add(makeBoxMesh(0.10, 0.075, 0.12, MAT.alBright, -1.805, 1.255, 0.43));

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable Dual-Stage System Components
  // Mandatory & Exclusive IDs (all 12 present, zero extras):
  //   reticle, pellicle, rchuck, rstage, wafer, wchuck, wshort, wlong,
  //   magnet, encoder, balance, cable
  // ===========================================================================
  var parts = [];

  // 1. Lower Wafer-Stage Reaction Balance Mass Frame
  parts.push({
    id: 'balance',
    obj: buildLowerBalance(),
    ex: [0, -1.85, 0]
  });

  // 2. Planar Motor Checkerboard Halbach Magnet Array Baseplate
  parts.push({
    id: 'magnet',
    obj: buildMagnetBase(),
    ex: [0, -1.18, 0]
  });

  // 3. Dual Long-Stroke Maglev Planar Motor Movers (Exposure & Measurement Stations)
  parts.push({
    id: 'wlong',
    obj: buildWaferLongStroke(X_EXP),
    ex: [-EX_STAGE_DX, -0.58, 0]
  });
  parts.push({
    id: 'wlong',
    obj: buildWaferLongStroke(X_MEA),
    ex: [EX_STAGE_DX, -0.58, 0]
  });

  // 4. Dual Short-Stroke 6-DOF Fine Positioning Stages
  parts.push({
    id: 'wshort',
    obj: buildWaferShortStroke(X_EXP),
    ex: [-EX_STAGE_DX, -0.05, 0]
  });
  parts.push({
    id: 'wshort',
    obj: buildWaferShortStroke(X_MEA),
    ex: [EX_STAGE_DX, -0.05, 0]
  });

  // 5. Dual Wafer Electrostatic Chucks & Zero-Expansion Mirror Block Tables
  parts.push({
    id: 'wchuck',
    obj: buildWaferChuck(X_EXP),
    ex: [-EX_STAGE_DX, 0.48, 0]
  });
  parts.push({
    id: 'wchuck',
    obj: buildWaferChuck(X_MEA),
    ex: [EX_STAGE_DX, 0.48, 0]
  });

  // 6. Dual 300mm Notched Silicon Wafers
  parts.push({
    id: 'wafer',
    obj: buildWafer(X_EXP, true),
    ex: [-EX_STAGE_DX, 0.92, 0]
  });
  parts.push({
    id: 'wafer',
    obj: buildWafer(X_MEA, false),
    ex: [EX_STAGE_DX, 0.92, 0]
  });

  // 7. Lower Dual-Window 2D Optical Grating Encoder Grid & Readheads
  parts.push({
    id: 'encoder',
    obj: buildLowerEncoder(),
    ex: [0, 0.44, -1.72]
  });

  // 8. EUV Reticle Pellicle Membrane & Micro-Vented Frame (Coaxial above Exposure Wafer)
  parts.push({
    id: 'pellicle',
    obj: buildPellicle(),
    ex: [-EX_STAGE_DX, 0.64, 0]
  });

  // 9. Reflective 6-inch EUV Photomask / Reticle
  parts.push({
    id: 'reticle',
    obj: buildReticle(),
    ex: [-EX_STAGE_DX, 1.10, 0]
  });

  // 10. Reticle Electrostatic Chuck (Clamps Reticle Face-Down)
  parts.push({
    id: 'rchuck',
    obj: buildReticleChuck(),
    ex: [-EX_STAGE_DX, 1.58, 0]
  });

  // 11. Reticle Stage Motion Mechanism (Linear Motor Gantry + Scanning Carriage + Fine Stage)
  parts.push({
    id: 'rstage',
    obj: buildReticleStage(),
    ex: [-EX_STAGE_DX, 2.05, 0]
  });

  // 12. Upper Reticle-Stage High-G Reaction Balance Mass Frame
  parts.push({
    id: 'balance',
    obj: buildUpperBalance(),
    ex: [-EX_STAGE_DX, 2.88, 0]
  });

  // 13. Upper Reticle Linear Grating Scale & Dual-Beam Laser Interferometer Readhead
  parts.push({
    id: 'encoder',
    obj: buildUpperEncoder(),
    ex: [0.88, 1.78, -0.88]
  });

  // 14. Articulated Cable & Coolant Hose Drag Chains (Dual Wafer Movers + Reticle Stage)
  parts.push({
    id: 'cable',
    obj: buildLowerDragChain(-1),
    ex: [-1.15, -0.58, 0.92]
  });
  parts.push({
    id: 'cable',
    obj: buildLowerDragChain(1),
    ex: [1.15, -0.58, 0.92]
  });
  parts.push({
    id: 'cable',
    obj: buildUpperDragChain(),
    ex: [-1.15, 2.05, 0.30]
  });

  return parts;
};
