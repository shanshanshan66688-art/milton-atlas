window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

// NVIDIA GB200 NVL72 5.5kW Server Power Supply Module (PSU) - Procedural 3D Model (Three.js r128 UMD)
window.GEMINI_MODELS.psumod = function (THREE) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Shared Math Temporaries (reused during setup to avoid per-item allocations)
  // ---------------------------------------------------------------------------
  var _mat4 = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();
  var _color = new THREE.Color();

  // ---------------------------------------------------------------------------
  // Shared Material Palette (MeshStandardMaterial ONLY, medium-high lightness)
  // Designed to stay crisp and legible against both dark and light backgrounds
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: roughness,
      metalness: metalness
    });
  }

  var MAT = {
    // Sheet-Metal Enclosure & Hardware
    chassisMetal: stdMat(0xb2beca, 0.30, 0.78),
    lidMetal: stdMat(0xc4cfd9, 0.25, 0.80),
    chassisTrim: stdMat(0x8d9ba9, 0.34, 0.74),
    stainless: stdMat(0xd2dce6, 0.20, 0.86),

    // Heatsinks & Thermal Interface
    heatsinkAl: stdMat(0xcbd5df, 0.23, 0.84),
    heatsinkBase: stdMat(0xb0bcc8, 0.28, 0.82),
    thermalPad: stdMat(0x8bc8dc, 0.48, 0.06),

    // Conductors & Plating
    copper: stdMat(0xd8844c, 0.24, 0.84),
    copperWire: stdMat(0xe29254, 0.22, 0.82),
    copperDark: stdMat(0xbe6e3c, 0.32, 0.76),
    gold: stdMat(0xe2b64e, 0.20, 0.86),
    brass: stdMat(0xd2aa58, 0.26, 0.80),
    solder: stdMat(0xb8c4d0, 0.22, 0.80),

    // PCB & Silkscreen
    pcbGreen: stdMat(0x348c64, 0.40, 0.08),
    pcbCtrl: stdMat(0x2e8270, 0.38, 0.10),
    pcbCore: stdMat(0x68967c, 0.52, 0.06),
    silkscreen: stdMat(0xdde5ed, 0.54, 0.04),

    // Magnetics & Insulation
    ferrite: stdMat(0x525d6c, 0.36, 0.32),
    toroidCore: stdMat(0x647a8c, 0.38, 0.24),
    kapton: stdMat(0xdc9834, 0.32, 0.14),
    bobbin: stdMat(0x5e6b7b, 0.44, 0.12),

    // Capacitors
    capSleeve: stdMat(0x3b70ab, 0.32, 0.14),
    capStripe: stdMat(0xd8e4f0, 0.36, 0.12),
    capAlTop: stdMat(0xcfd9e3, 0.18, 0.88),
    capVentGroove: stdMat(0x647282, 0.36, 0.62),
    polyCapBand: stdMat(0x4aa2b2, 0.30, 0.20),
    xCapYellow: stdMat(0xe6c04a, 0.36, 0.06),
    yCapBlue: stdMat(0x4688d2, 0.32, 0.10),
    resFilmBlue: stdMat(0x5294cc, 0.34, 0.08),

    // Semiconductors & SMDs
    icBody: stdMat(0x4e5968, 0.40, 0.18),
    icLight: stdMat(0xd5dde6, 0.42, 0.10),
    mlccBody: stdMat(0xba8656, 0.44, 0.10),
    smdResBody: stdMat(0x586676, 0.42, 0.16),

    // Fan, Front Controls & Wiring
    fanBlade: stdMat(0x707f92, 0.32, 0.18),
    latchGreen: stdMat(0x58ba4e, 0.34, 0.10),
    ledGreen: stdMat(0x66e47a, 0.22, 0.10),
    ledAmber: stdMat(0xf2b444, 0.22, 0.10),
    wireRed: stdMat(0xd65a50, 0.44, 0.08),
    wireYellow: stdMat(0xe2c04c, 0.44, 0.08)
  };

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Three.js r128 core only, zero inheritance)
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

  // Merge an array of BufferGeometries into one non-indexed BufferGeometry (position + normal)
  function mergeBufferGeometries(geos) {
    var prepared = [];
    var totalVerts = 0;
    var i, g, posAttr;

    for (i = 0; i < geos.length; i++) {
      g = geos[i].index ? geos[i].toNonIndexed() : geos[i].clone();
      if (!g.attributes.normal) {
        g.computeVertexNormals();
      }
      posAttr = g.attributes.position;
      totalVerts += posAttr.count;
      prepared.push(g);
    }

    var positions = new Float32Array(totalVerts * 3);
    var normals = new Float32Array(totalVerts * 3);
    var offset = 0;

    for (i = 0; i < prepared.length; i++) {
      var pArr = prepared[i].attributes.position.array;
      var nArr = prepared[i].attributes.normal.array;
      positions.set(pArr, offset);
      normals.set(nArr, offset);
      offset += pArr.length;
    }

    var merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    return merged;
  }

  // CCW rounded rectangle in XY (after rotateX(-PI/2): shape +Y -> world -Z)
  function createRoundedRectShape(w, d, r) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var rr = Math.min(r || 0, hw * 0.45, hd * 0.45);

    var shape = new THREE.Shape();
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

  // Extruded horizontal slab spanning world Y in [yBottom, yBottom + h]
  function createExtrudedSlabGeometry(w, h, d, r, yBottom, opts) {
    opts = opts || {};
    var bevelSize = opts.bevelSize || 0;
    var bevelThickness = opts.bevelThickness || 0;
    var holes = opts.holes || null;
    var bevelEnabled = bevelSize > 0 && bevelThickness > 0 && h > bevelThickness * 2.1;

    var innerW = bevelEnabled ? w - bevelSize * 2 : w;
    var innerD = bevelEnabled ? d - bevelSize * 2 : d;
    var innerR = Math.max(0, (r || 0) - (bevelEnabled ? bevelSize : 0));
    var depth = bevelEnabled ? h - bevelThickness * 2 : h;

    var shape = createRoundedRectShape(innerW, innerD, innerR);
    if (holes && holes.length > 0) {
      for (var i = 0; i < holes.length; i++) {
        var hl = holes[i];
        if (hl.circle) {
          shape.holes.push(createCircleHolePath(hl.cx, -hl.cz, hl.r));
        } else {
          var hw = hl.w + (bevelEnabled ? bevelSize * 2 : 0);
          var hd = hl.d + (bevelEnabled ? bevelSize * 2 : 0);
          shape.holes.push(createRoundedHolePath(hl.cx, -hl.cz, hw, hd, hl.r || 0));
        }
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

  // Extruded vertical X-normal plate centered at X=0 spanning thickness along X, wZ along Z, hY along Y
  function createVerticalXPlateGeometry(thickness, hY, wZ, r, circleHoles, curveSegs) {
    var shape = createRoundedRectShape(wZ, hY, r || 0.02);
    if (circleHoles && circleHoles.length > 0) {
      for (var i = 0; i < circleHoles.length; i++) {
        var ch = circleHoles[i];
        // After rotateY(+PI/2): shape +X -> world -Z, shape +Y -> world +Y
        shape.holes.push(createCircleHolePath(-ch.cz, ch.cy, ch.r));
      }
    }
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: thickness,
      bevelEnabled: false,
      curveSegments: curveSegs || 14
    });
    geo.translate(0, 0, -thickness * 0.5);
    geo.rotateY(Math.PI * 0.5);
    return geo;
  }

  // Analytical helical copper winding wrapped tightly around a toroid in the XY plane (hole along Z)
  function createToroidWindingGeometry(R, rWind, wireR, turns, segPerTurn, radialSegs, angleStart, angleEnd) {
    var steps = Math.max(8, Math.round(turns * segPerTurn));
    var ringVerts = radialSegs + 1;
    var totalVerts = (steps + 1) * ringVerts;
    var positions = new Float32Array(totalVerts * 3);
    var normals = new Float32Array(totalVerts * 3);
    var indices = [];

    var dTheta = angleEnd - angleStart;
    var dPhi = turns * Math.PI * 2;
    var i, j, u, theta, phi, cosT, sinT, cosP, sinP, rho, drho;
    var px, py, pz, tx, ty, tz, tLen;
    var ux, uy, uz, dotUT, nx, ny, nz, nLen, bx, by, bz;
    var psi, cPsi, sPsi, vnX, vnY, vnZ, vIdx;

    for (i = 0; i <= steps; i++) {
      u = i / steps;
      theta = angleStart + u * dTheta;
      phi = u * dPhi;
      cosT = Math.cos(theta);
      sinT = Math.sin(theta);
      cosP = Math.cos(phi);
      sinP = Math.sin(phi);

      rho = R + rWind * cosP;
      px = rho * cosT;
      py = rho * sinT;
      pz = rWind * sinP;

      drho = -rWind * sinP * dPhi;
      tx = drho * cosT - rho * sinT * dTheta;
      ty = drho * sinT + rho * cosT * dTheta;
      tz = rWind * cosP * dPhi;
      tLen = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1;
      tx /= tLen;
      ty /= tLen;
      tz /= tLen;

      // Reference outward normal from core cross-section center
      ux = cosP * cosT;
      uy = cosP * sinT;
      uz = sinP;
      dotUT = ux * tx + uy * ty + uz * tz;
      nx = ux - dotUT * tx;
      ny = uy - dotUT * ty;
      nz = uz - dotUT * tz;
      nLen = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      nx /= nLen;
      ny /= nLen;
      nz /= nLen;

      // B = T x N (right-handed orthonormal frame: T x N = B, B x T = N)
      bx = ty * nz - tz * ny;
      by = tz * nx - tx * nz;
      bz = tx * ny - ty * nx;

      for (j = 0; j <= radialSegs; j++) {
        psi = (j / radialSegs) * Math.PI * 2;
        cPsi = Math.cos(psi);
        sPsi = Math.sin(psi);
        vnX = cPsi * nx + sPsi * bx;
        vnY = cPsi * ny + sPsi * by;
        vnZ = cPsi * nz + sPsi * bz;

        vIdx = (i * ringVerts + j) * 3;
        positions[vIdx] = px + wireR * vnX;
        positions[vIdx + 1] = py + wireR * vnY;
        positions[vIdx + 2] = pz + wireR * vnZ;
        normals[vIdx] = vnX;
        normals[vIdx + 1] = vnY;
        normals[vIdx + 2] = vnZ;
      }
    }

    for (i = 0; i < steps; i++) {
      for (j = 0; j < radialSegs; j++) {
        var a = i * ringVerts + j;
        var b = (i + 1) * ringVerts + j;
        var c = i * ringVerts + (j + 1);
        var d = (i + 1) * ringVerts + (j + 1);
        // Outward-facing CCW winding: (c-a) x (b-a) = B x T = +N
        indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    geo.setIndex(indices);
    return geo;
  }

  // Build an InstancedMesh from an array of { x, y, z, sx, sy, sz, rx, ry, rz, color }
  function buildInstanced(geo, mat, items, useInstanceColor) {
    if (!items || items.length === 0) return null;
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

  function addIfNonNull(parent, child) {
    if (child) parent.add(child);
  }

  // ---------------------------------------------------------------------------
  // Shared Unit Geometries & Parametric Constants
  // Overall assembled PSU: Length 10.00 (X: -5.00..+5.00), Width 2.37 (Z), Height 1.24 (Y)
  // Centered cleanly at world origin (0, 0, 0)
  // ---------------------------------------------------------------------------
  var PCB_Y0 = -0.48;
  var PCB_Y1 = -0.41; // Top surface of main power PCB decks
  var PCB_H = PCB_Y1 - PCB_Y0;

  var GEO_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_CYL8 = new THREE.CylinderGeometry(1, 1, 1, 8);
  var GEO_CYL12 = new THREE.CylinderGeometry(1, 1, 1, 12);
  var GEO_CYL16 = new THREE.CylinderGeometry(1, 1, 1, 16);
  var GEO_HEX = new THREE.CylinderGeometry(1, 1, 1, 6);

  // Reusable PCB carrier deck builder with exposed FR-4 core edge, corner mounting pads & gold bus fingers
  function addPcbDeck(group, w, d, opts) {
    opts = opts || {};
    var matMask = opts.mat || MAT.pcbGreen;
    var holes = opts.holes || null;

    // Lower solder mask: [-0.48, -0.464]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(w, 0.016, d, 0.025, PCB_Y0, { holes: holes, curveSegments: 4 }),
      matMask
    )));
    // Exposed FR-4 glass-epoxy core edge: [-0.464, -0.426]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(w - 0.008, 0.038, d - 0.008, 0.022, PCB_Y0 + 0.016, { holes: holes, curveSegments: 4 }),
      MAT.pcbCore
    )));
    // Top solder mask: [-0.426, -0.410]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(w, 0.016, d, 0.025, PCB_Y0 + 0.054, { holes: holes, curveSegments: 4 }),
      matMask
    )));

    // 4 gold-plated mounting screw pads at deck corners + central grounding vias
    var pads = [
      { x: -w * 0.5 + 0.09, y: PCB_Y1 + 0.002, z: -d * 0.5 + 0.09, sx: 0.045, sy: 0.004, sz: 0.045 },
      { x:  w * 0.5 - 0.09, y: PCB_Y1 + 0.002, z: -d * 0.5 + 0.09, sx: 0.045, sy: 0.004, sz: 0.045 },
      { x: -w * 0.5 + 0.09, y: PCB_Y1 + 0.002, z:  d * 0.5 - 0.09, sx: 0.045, sy: 0.004, sz: 0.045 },
      { x:  w * 0.5 - 0.09, y: PCB_Y1 + 0.002, z:  d * 0.5 - 0.09, sx: 0.045, sy: 0.004, sz: 0.045 }
    ];
    addIfNonNull(group, buildInstanced(GEO_CYL12, MAT.gold, pads));
  }

  // Helper to append an SMD chip component (MLCC or resistor) into shared instance arrays
  function pushSmdChip(bodies, caps, x, yBase, z, len, w, h, alongX) {
    var yc = yBase + h * 0.5;
    if (alongX) {
      var capL = len * 0.23;
      var bodyL = len - capL * 2;
      bodies.push({ x: x, y: yc, z: z, sx: bodyL, sy: h, sz: w });
      caps.push({ x: x - (bodyL + capL) * 0.5, y: yc, z: z, sx: capL, sy: h * 1.04, sz: w * 1.04 });
      caps.push({ x: x + (bodyL + capL) * 0.5, y: yc, z: z, sx: capL, sy: h * 1.04, sz: w * 1.04 });
    } else {
      var capD = len * 0.23;
      var bodyD = len - capD * 2;
      bodies.push({ x: x, y: yc, z: z, sx: w, sy: h, sz: bodyD });
      caps.push({ x: x, y: yc, z: z - (bodyD + capD) * 0.5, sx: w * 1.04, sy: h * 1.04, sz: capD });
      caps.push({ x: x, y: yc, z: z + (bodyD + capD) * 0.5, sx: w * 1.04, sy: h * 1.04, sz: capD });
    }
  }

  // Helper to append a small SOIC IC + silver gull-wing pins
  function pushSoic(icBodies, icPins, x, yBase, z, bodyX, bodyH, bodyZ, pinsPerSide, alongX) {
    var yc = yBase + bodyH * 0.5 + 0.005;
    icBodies.push({ x: x, y: yc, z: z, sx: bodyX, sy: bodyH, sz: bodyZ });
    var i, t;
    if (alongX) {
      for (i = 0; i < pinsPerSide; i++) {
        t = pinsPerSide > 1 ? -0.5 + i / (pinsPerSide - 1) : 0;
        var px = x + t * (bodyX - 0.04);
        icPins.push({ x: px, y: yBase + 0.007, z: z - bodyZ * 0.5 - 0.015, sx: 0.012, sy: 0.014, sz: 0.032 });
        icPins.push({ x: px, y: yBase + 0.007, z: z + bodyZ * 0.5 + 0.015, sx: 0.012, sy: 0.014, sz: 0.032 });
      }
    } else {
      for (i = 0; i < pinsPerSide; i++) {
        t = pinsPerSide > 1 ? -0.5 + i / (pinsPerSide - 1) : 0;
        var pz = z + t * (bodyZ - 0.04);
        icPins.push({ x: x - bodyX * 0.5 - 0.015, y: yBase + 0.007, z: pz, sx: 0.032, sy: 0.014, sz: 0.012 });
        icPins.push({ x: x + bodyX * 0.5 + 0.015, y: yBase + 0.007, z: pz, sx: 0.032, sy: 0.014, sz: 0.012 });
      }
    }
  }

  // ===========================================================================
  // 1A. CASE PART 1: Bottom Stamped Metal Chassis Tray, Standoffs & Front Bezel
  // ===========================================================================
  function buildBottomChassis() {
    var group = new THREE.Group();
    group.name = 'PSU_Bottom_Chassis_Tray';

    // Bottom sheet-metal floor: x[-4.58..+4.56], y[-0.62..-0.57], z[-1.18..+1.18]
    var floorLen = 9.14;
    var floorCX = -0.01;
    group.add(makeBoxMesh(floorLen, 0.05, 2.36, MAT.chassisMetal, floorCX, -0.595, 0));

    // Stamped longitudinal underside stiffening grooves / rails
    var bottomRibs = [
      { x: floorCX, y: -0.622, z: -0.76, sx: 8.20, sy: 0.012, sz: 0.14 },
      { x: floorCX, y: -0.622, z:  0.00, sx: 8.20, sy: 0.012, sz: 0.14 },
      { x: floorCX, y: -0.622, z:  0.76, sx: 8.20, sy: 0.012, sz: 0.14 }
    ];
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.chassisTrim, bottomRibs));

    // Internal HV Kapton/Nomex insulating bottom liner sheet (prevents PCB-to-chassis arc)
    group.add(makeBoxMesh(8.26, 0.012, 2.18, MAT.kapton, 0.36, -0.562, 0));

    // Side walls (|z| = 1.13..1.18, y = -0.57..+0.36)
    group.add(makeBoxMesh(floorLen, 0.93, 0.05, MAT.chassisMetal, floorCX, -0.105, -1.155));
    group.add(makeBoxMesh(floorLen, 0.93, 0.05, MAT.chassisMetal, floorCX, -0.105,  1.155));

    // External stamped rack-slide guide rails & internal lid-fastener tabs
    var sideDetails = [];
    var lidTabs = [];
    var s, ti;
    for (s = -1; s <= 1; s += 2) {
      sideDetails.push({ x: 0.10, y: -0.18, z: s * 1.186, sx: 8.40, sy: 0.10, sz: 0.014 });
      sideDetails.push({ x: 0.10, y:  0.14, z: s * 1.186, sx: 8.40, sy: 0.06, sz: 0.012 });
      // Embossed rear side ventilation louvre slats
      for (ti = 0; ti < 6; ti++) {
        sideDetails.push({ x: 2.55 + ti * 0.28, y: 0.02, z: s * 1.184, sx: 0.14, sy: 0.34, sz: 0.014 });
      }
      // 4 inset lid-mounting threaded flange tabs (stay strictly inside |z| <= 1.14)
      for (ti = 0; ti < 4; ti++) {
        var tabX = -3.20 + ti * 2.15;
        lidTabs.push({ x: tabX, y: 0.382, z: s * 1.124, sx: 0.36, sy: 0.044, sz: 0.030 });
      }
    }
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.chassisTrim, sideDetails));
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.chassisTrim, lidTabs));

    // Rear bulkhead corner pillars & lower sill (leaves full rear connector bay cleanly open)
    var rearFrame = [
      { x: 4.535, y: -0.10, z: -1.105, sx: 0.05, sy: 0.94, sz: 0.15 },
      { x: 4.535, y: -0.10, z:  1.105, sx: 0.05, sy: 0.94, sz: 0.15 },
      { x: 4.535, y: -0.535, z: 0.00,  sx: 0.05, sy: 0.07, sz: 2.10 }
    ];
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.chassisTrim, rearFrame));

    // 14 Brass Hex PCB Mounting Standoffs rising from floor (-0.56) to PCB bottom (-0.48)
    var standoffs = [];
    var standoffXs = [-3.48, -2.42, -1.54, -0.45, 0.88, 2.25, 3.65];
    for (ti = 0; ti < standoffXs.length; ti++) {
      standoffs.push({ x: standoffXs[ti], y: -0.52, z: -0.94, sx: 0.062, sy: 0.08, sz: 0.062 });
      standoffs.push({ x: standoffXs[ti], y: -0.52, z:  0.74, sx: 0.062, sy: 0.08, sz: 0.062 });
    }
    addIfNonNull(group, buildInstanced(GEO_HEX, MAT.brass, standoffs));

    // --- Front Perforated Intake Bezel Plate (x = -4.60 .. -4.55) with 2 real fan holes ---
    var bezelGeo = createVerticalXPlateGeometry(
      0.05,
      1.175,
      2.36,
      0.03,
      [
        { cz: -0.53, cy: 0.0, r: 0.455 },
        { cz:  0.53, cy: 0.0, r: 0.455 }
      ],
      16
    );
    var bezelMesh = enableShadows(new THREE.Mesh(bezelGeo, MAT.chassisTrim));
    bezelMesh.position.set(-4.575, -0.0325, 0);
    group.add(bezelMesh);

    // Front bezel intake grille vertical/horizontal protection bars across both openings
    var grilleBars = [];
    for (s = -1; s <= 1; s += 2) {
      var cz = s * 0.53;
      for (ti = -2; ti <= 2; ti++) {
        var gy = ti * 0.16;
        var spanZ = 2 * Math.sqrt(Math.max(0.01, 0.455 * 0.455 - gy * gy));
        grilleBars.push({ x: -4.585, y: gy, z: cz, sx: 0.022, sy: 0.020, sz: spanZ });
      }
      grilleBars.push({ x: -4.585, y: 0, z: cz, sx: 0.024, sy: 0.90, sz: 0.022 });
    }
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.chassisMetal, grilleBars));

    // --- Front Ergonomic Hot-Swap Bail Pull Handle (x = -5.00 .. -4.60) ---
    var handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.60, -0.26, -0.94),
      new THREE.Vector3(-4.92, -0.24, -0.92),
      new THREE.Vector3(-4.965, -0.02, -0.82),
      new THREE.Vector3(-4.965,  0.00, -0.35),
      new THREE.Vector3(-4.965,  0.02,  0.14),
      new THREE.Vector3(-4.92,  0.24,  0.24),
      new THREE.Vector3(-4.60,  0.26,  0.26)
    ]);
    var handleGeo = new THREE.TubeGeometry(handleCurve, 28, 0.036, 8, false);
    group.add(enableShadows(new THREE.Mesh(handleGeo, MAT.stainless)));

    // Textured grip sleeve & front mounting brackets for pull handle
    var gripCyl = enableShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.72, 12), MAT.bobbin));
    gripCyl.rotation.x = Math.PI * 0.5;
    gripCyl.position.set(-4.965, 0.0, -0.34);
    group.add(gripCyl);
    group.add(makeBoxMesh(0.08, 0.14, 0.12, MAT.chassisTrim, -4.62, -0.26, -0.94));
    group.add(makeBoxMesh(0.08, 0.14, 0.12, MAT.chassisTrim, -4.62,  0.26,  0.26));

    // --- Front NVIDIA-Green Tool-Less Hot-Swap Release Latch (right side) ---
    group.add(makeBoxMesh(0.30, 0.54, 0.24, MAT.latchGreen, -4.74, -0.10, 0.94));
    group.add(makeBoxMesh(0.14, 0.42, 0.18, MAT.latchGreen, -4.87, -0.10, 0.96));
    // Tactile grip serrations on green release latch
    var latchRibs = [];
    for (ti = -3; ti <= 3; ti++) {
      latchRibs.push({ x: -4.944, y: -0.10 + ti * 0.055, z: 0.96, sx: 0.016, sy: 0.022, sz: 0.16 });
    }
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.silkscreen, latchRibs));

    // --- 3 Front Status LED Indicators (AC OK, DC OK, FAULT) ---
    group.add(makeBoxMesh(0.05, 0.16, 0.44, MAT.icBody, -4.61, 0.42, 0.84));
    var ledX = -4.635;
    var led1 = enableShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.04, 10), MAT.ledGreen));
    led1.rotation.z = Math.PI * 0.5;
    led1.position.set(ledX, 0.42, 0.70);
    group.add(led1);
    var led2 = enableShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.04, 10), MAT.ledGreen));
    led2.rotation.z = Math.PI * 0.5;
    led2.position.set(ledX, 0.42, 0.84);
    group.add(led2);
    var led3 = enableShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.04, 10), MAT.ledAmber));
    led3.rotation.z = Math.PI * 0.5;
    led3.position.set(ledX, 0.42, 0.98);
    group.add(led3);

    return group;
  }

  // ===========================================================================
  // 1B. CASE PART 2: Separable Perforated Brushed Aluminum Top Cover Lid
  // ===========================================================================
  function buildTopLid() {
    var group = new THREE.Group();
    group.name = 'PSU_Top_Perforated_Cover';

    // Real slotted ventilation holes cut through the top aluminum plate over heatsinks & magnetics
    var ventHoles = [];
    var rowZs = [-0.72, -0.24, 0.24, 0.72];
    var colXs = [-3.05, -2.55, -2.05, 2.35, 2.85, 3.35, 3.85];
    var r, c;
    for (r = 0; r < rowZs.length; r++) {
      for (c = 0; c < colXs.length; c++) {
        ventHoles.push({ cx: colXs[c], cz: rowZs[r], w: 0.34, d: 0.14, r: 0.035 });
      }
    }

    // Main top lid plate: x[-4.58..+4.56], y[+0.56..+0.62], z[-1.185..+1.185]
    var topPlate = enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(9.14, 0.06, 2.37, 0.035, 0.56, {
        holes: ventHoles,
        curveSegments: 4
      }),
      MAT.lidMetal
    ));
    topPlate.position.set(-0.01, 0, 0);
    group.add(topPlate);

    // Folded side skirts (y = +0.365..+0.565, |z| = 1.145..1.185, crisp 0.005 seam above lower tray)
    group.add(makeBoxMesh(9.14, 0.20, 0.04, MAT.lidMetal, -0.01, 0.465, -1.165));
    group.add(makeBoxMesh(9.14, 0.20, 0.04, MAT.lidMetal, -0.01, 0.465,  1.165));
    // Rear upper bridge lip above rear connector shroud
    group.add(makeBoxMesh(0.05, 0.20, 2.28, MAT.lidMetal, 4.535, 0.465, 0));

    // Countersunk Stainless Fastener Screws along side skirts & top corners
    var screws = [];
    var s, i;
    for (s = -1; s <= 1; s += 2) {
      for (i = 0; i < 4; i++) {
        screws.push({
          x: -3.20 + i * 2.15,
          y: 0.415,
          z: s * 1.188,
          sx: 0.042,
          sy: 0.014,
          sz: 0.042,
          rx: Math.PI * 0.5
        });
      }
      screws.push({ x: -4.38, y: 0.624, z: s * 1.02, sx: 0.044, sy: 0.012, sz: 0.044 });
      screws.push({ x:  4.36, y: 0.624, z: s * 1.02, sx: 0.044, sy: 0.012, sz: 0.044 });
    }
    addIfNonNull(group, buildInstanced(GEO_HEX, MAT.stainless, screws));

    // Embossed Rating Nameplate & Safety Graphic Panel on center-top of lid
    var labelCX = 0.05;
    group.add(makeBoxMesh(3.26, 0.008, 1.72, MAT.silkscreen, labelCX, 0.624, 0));
    // NVIDIA-green top accent stripe across nameplate
    group.add(makeBoxMesh(3.16, 0.006, 0.16, MAT.latchGreen, labelCX, 0.629, -0.72));
    // Simulated technical specification bar lines on label
    var specLines = [
      { x: labelCX - 0.55, y: 0.630, z: -0.44, sx: 1.85, sy: 0.004, sz: 0.08 },
      { x: labelCX - 0.68, y: 0.630, z: -0.24, sx: 1.58, sy: 0.004, sz: 0.05 },
      { x: labelCX - 0.58, y: 0.630, z: -0.06, sx: 1.78, sy: 0.004, sz: 0.05 },
      { x: labelCX - 0.76, y: 0.630, z:  0.12, sx: 1.42, sy: 0.004, sz: 0.05 },
      { x: labelCX - 0.42, y: 0.630, z:  0.46, sx: 2.10, sy: 0.004, sz: 0.09 },
      { x: labelCX - 0.62, y: 0.630, z:  0.64, sx: 1.70, sy: 0.004, sz: 0.06 }
    ];
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.icBody, specLines));

    // High-Voltage Warning Triangle Emblem (amber triangle + dark exclamation bar)
    var triShape = new THREE.Shape();
    triShape.moveTo(0, 0.34);
    triShape.lineTo(-0.30, -0.18);
    triShape.lineTo(0.30, -0.18);
    triShape.closePath();
    var triGeo = new THREE.ExtrudeGeometry(triShape, { depth: 0.007, bevelEnabled: false });
    triGeo.rotateX(-Math.PI * 0.5);
    var hvTri = enableShadows(new THREE.Mesh(triGeo, MAT.xCapYellow));
    hvTri.position.set(labelCX + 1.06, 0.628, 0.02);
    group.add(hvTri);
    group.add(makeBoxMesh(0.045, 0.006, 0.18, MAT.icBody, labelCX + 1.06, 0.634, -0.02));
    group.add(makeBoxMesh(0.045, 0.006, 0.048, MAT.icBody, labelCX + 1.06, 0.634, 0.12));

    // Inner copper/stainless EMI grounding spring tabs along underside of lid
    var emiFingers = [];
    for (i = 0; i < 6; i++) {
      var fx = -3.40 + i * 1.36;
      emiFingers.push({ x: fx, y: 0.548, z: -1.06, sx: 0.22, sy: 0.024, sz: 0.045 });
      emiFingers.push({ x: fx, y: 0.548, z:  1.06, sx: 0.22, sy: 0.024, sz: 0.045 });
    }
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.brass, emiFingers));

    return group;
  }

  // ===========================================================================
  // 2. FAN: Front Twin High-Static-Pressure 40mm-Class Server Cooling Fans
  // Features curved blades, stator vanes, removable wire guards & PWM harness
  // ===========================================================================
  function buildFrontFans() {
    var group = new THREE.Group();
    group.name = 'Front_Cooling_Fans';
    group.position.set(-4.10, 0, 0);

    var rotors = [];
    var guardsGroup = new THREE.Group();
    group.add(guardsGroup);

    // Shared brushed metallic twin-fan mounting carrier frame
    var mountPlateGeo = createVerticalXPlateGeometry(
      0.032,
      1.06,
      2.14,
      0.03,
      [
        { cz: -0.53, cy: 0.0, r: 0.455 },
        { cz:  0.53, cy: 0.0, r: 0.455 }
      ],
      16
    );
    var mountPlate = enableShadows(new THREE.Mesh(mountPlateGeo, MAT.chassisTrim));
    mountPlate.position.set(-0.37, 0, 0);
    group.add(mountPlate);

    // Shared fan housing shroud geometry (1.02 x 1.02 x 0.72 with real circular air bore)
    var shroudGeo = createVerticalXPlateGeometry(
      0.70,
      1.02,
      1.02,
      0.06,
      [{ cz: 0, cy: 0, r: 0.455 }],
      18
    );

    // Build curved swept impeller blade geometry (7 blades per rotor)
    var bladeGeos = [];
    var bladeCount = 7;
    var bi;
    for (bi = 0; bi < bladeCount; bi++) {
      var angle = (bi / bladeCount) * Math.PI * 2;
      // Two-segment pitched airfoil blade merged cleanly
      var b1 = new THREE.BoxGeometry(0.24, 0.24, 0.026);
      b1.rotateY(0.56);
      b1.translate(0.0, 0.27, 0.0);
      b1.rotateX(angle);
      bladeGeos.push(b1);

      var b2 = new THREE.BoxGeometry(0.18, 0.14, 0.022);
      b2.rotateY(0.38);
      b2.translate(0.02, 0.37, 0.035);
      b2.rotateX(angle);
      bladeGeos.push(b2);
    }
    var mergedBladesGeo = mergeBufferGeometries(bladeGeos);

    // Build front chrome wire finger-guard geometry (3 concentric rings + 4 radial struts)
    var guardRingGeos = [];
    var ringRadii = [0.16, 0.29, 0.42];
    for (bi = 0; bi < ringRadii.length; bi++) {
      var rg = new THREE.TorusGeometry(ringRadii[bi], 0.011, 6, 20);
      rg.rotateY(Math.PI * 0.5);
      guardRingGeos.push(rg);
    }
    for (bi = 0; bi < 4; bi++) {
      var sg = new THREE.CylinderGeometry(0.011, 0.011, 0.90, 6);
      sg.rotateX((bi * Math.PI) / 4);
      guardRingGeos.push(sg);
    }
    var guardGeo = mergeBufferGeometries(guardRingGeos);

    var grommets = [];
    var fanZs = [-0.53, 0.53];
    for (var fi = 0; fi < fanZs.length; fi++) {
      var fz = fanZs[fi];
      var fanUnit = new THREE.Group();
      fanUnit.position.set(0.02, 0, fz);

      // Outer fan frame shroud
      fanUnit.add(enableShadows(new THREE.Mesh(shroudGeo, MAT.bobbin)));

      // Rear stator hub & 4 swept stator guide vanes
      var statorHub = enableShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.16, 16), MAT.icBody));
      statorHub.rotation.z = Math.PI * 0.5;
      statorHub.position.set(0.24, 0, 0);
      fanUnit.add(statorHub);

      for (var si = 0; si < 4; si++) {
        var sa = (si / 4) * Math.PI * 2 + Math.PI * 0.25;
        var vane = enableShadows(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.032), MAT.bobbin));
        vane.position.set(0.24, Math.cos(sa) * 0.30, Math.sin(sa) * 0.30);
        vane.rotation.x = -sa;
        fanUnit.add(vane);
      }

      // Rotating Impeller Assembly (spins smoothly during onExplode)
      var rotor = new THREE.Group();
      rotor.position.set(-0.08, 0, 0);

      var hubCyl = enableShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.195, 0.34, 16), MAT.fanBlade));
      hubCyl.rotation.z = Math.PI * 0.5;
      rotor.add(hubCyl);

      // Shiny metallic motor bearing nose cap on front of hub
      var hubCap = enableShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.135, 0.024, 16), MAT.stainless));
      hubCap.rotation.z = Math.PI * 0.5;
      hubCap.position.set(-0.175, 0, 0);
      rotor.add(hubCap);

      // 7 curved impeller blades
      rotor.add(enableShadows(new THREE.Mesh(mergedBladesGeo, MAT.fanBlade)));

      fanUnit.add(rotor);
      rotors.push({ obj: rotor, dir: fi === 0 ? 1 : -1 });

      // Front chrome wire finger guard (moves slightly forward during onExplode)
      var guardMesh = enableShadows(new THREE.Mesh(guardGeo, MAT.stainless));
      guardMesh.position.set(-0.405, 0, fz);
      guardsGroup.add(guardMesh);

      // 4 Corner mounting screws / anti-vibration grommets per fan
      for (var gy = -1; gy <= 1; gy += 2) {
        for (var gz = -1; gz <= 1; gz += 2) {
          grommets.push({
            x: -0.395,
            y: gy * 0.43,
            z: fz + gz * 0.43,
            sx: 0.038,
            sy: 0.038,
            sz: 0.038,
            rz: Math.PI * 0.5
          });
        }
      }

      group.add(fanUnit);
    }
    addIfNonNull(group, buildInstanced(GEO_HEX, MAT.stainless, grommets));

    // Braided 4-wire PWM fan power harness routed along +Z edge to 4-pin white JST header
    var wireDefs = [
      { mat: MAT.wireRed, dy: 0.035 },
      { mat: MAT.wireYellow, dy: 0.012 },
      { mat: MAT.yCapBlue, dy: -0.012 },
      { mat: MAT.icBody, dy: -0.035 }
    ];
    for (var wi = 0; wi < wireDefs.length; wi++) {
      var wd = wireDefs[wi];
      var wCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.24, -0.36 + wd.dy, 0.53),
        new THREE.Vector3(0.32, -0.44 + wd.dy * 0.5, 0.88),
        new THREE.Vector3(0.38, -0.42 + wd.dy * 0.4, 1.02)
      ]);
      group.add(enableShadows(new THREE.Mesh(new THREE.TubeGeometry(wCurve, 12, 0.012, 5, false), wd.mat)));
    }
    group.add(makeBoxMesh(0.11, 0.12, 0.14, MAT.silkscreen, 0.37, -0.42, 1.01));

    // Smooth impeller spin & guard separation when exploded
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      for (var i = 0; i < rotors.length; i++) {
        rotors[i].obj.rotation.x = rotors[i].dir * u * Math.PI * 1.6;
      }
      guardsGroup.position.x = -0.26 * u;
    };

    return group;
  }

  // ===========================================================================
  // 3. EMI: AC Input EMI Filter, Ceramic Fuse, MOV/NTC, X/Y Caps & Dual CM Chokes
  // ===========================================================================
  function buildEmiStage() {
    var group = new THREE.Group();
    group.name = 'EMI_Input_Filter_Stage';
    group.position.set(-2.96, 0, 0);

    // EMI PCB Deck: 1.30 x 2.08
    addPcbDeck(group, 1.30, 2.08);

    // Heavy AC copper routing traces & safety creepage ground bars on PCB
    var traces = [
      { x: -0.10, y: PCB_Y1 + 0.003, z: -0.58, sx: 1.04, sy: 0.006, sz: 0.065 },
      { x: -0.05, y: PCB_Y1 + 0.003, z: -0.16, sx: 1.12, sy: 0.006, sz: 0.065 },
      { x:  0.05, y: PCB_Y1 + 0.003, z:  0.34, sx: 1.04, sy: 0.006, sz: 0.065 },
      { x:  0.00, y: PCB_Y1 + 0.003, z:  0.84, sx: 1.16, sy: 0.006, sz: 0.048 },
      { x: -0.44, y: PCB_Y1 + 0.003, z:  0.06, sx: 0.055, sy: 0.006, sz: 1.44 },
      { x:  0.48, y: PCB_Y1 + 0.003, z: -0.05, sx: 0.055, sy: 0.006, sz: 1.54 }
    ];
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.copper, traces));

    // --- Ceramic High-Breaking-Capacity Input Fuse & Brass Fuse Clips ---
    var fuseX = -0.46;
    var fuseZ = -0.60;
    var fuseY = PCB_Y1 + 0.14;
    var fuseBody = enableShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.42, 14), MAT.silkscreen));
    fuseBody.rotation.x = Math.PI * 0.5;
    fuseBody.position.set(fuseX, fuseY, fuseZ);
    group.add(fuseBody);

    for (var fe = -1; fe <= 1; fe += 2) {
      var capCyl = enableShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.10, 14), MAT.stainless));
      capCyl.rotation.x = Math.PI * 0.5;
      capCyl.position.set(fuseX, fuseY, fuseZ + fe * 0.24);
      group.add(capCyl);
      // Brass spring U-clip holding fuse end cap
      group.add(makeBoxMesh(0.17, 0.16, 0.08, MAT.brass, fuseX, PCB_Y1 + 0.08, fuseZ + fe * 0.24));
    }

    // --- MOV Surge Varistor (bright blue disc) & NTC Inrush Limiter (slate disc) ---
    var movDisc = enableShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.052, 16), MAT.yCapBlue));
    movDisc.rotation.z = Math.PI * 0.5;
    movDisc.position.set(-0.46, PCB_Y1 + 0.22, -0.08);
    group.add(movDisc);
    group.add(makeBoxMesh(0.016, 0.10, 0.016, MAT.solder, -0.46, PCB_Y1 + 0.05, -0.14));
    group.add(makeBoxMesh(0.016, 0.10, 0.016, MAT.solder, -0.46, PCB_Y1 + 0.05, -0.02));

    var ntcDisc = enableShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.048, 16), MAT.icBody));
    ntcDisc.rotation.z = Math.PI * 0.5;
    ntcDisc.position.set(-0.46, PCB_Y1 + 0.20, 0.26);
    group.add(ntcDisc);
    group.add(makeBoxMesh(0.016, 0.10, 0.016, MAT.solder, -0.46, PCB_Y1 + 0.05, 0.20));
    group.add(makeBoxMesh(0.016, 0.10, 0.016, MAT.solder, -0.46, PCB_Y1 + 0.05, 0.32));

    // --- Inrush Bypass Power Relay ---
    group.add(makeBoxMesh(0.28, 0.34, 0.40, MAT.icLight, -0.44, PCB_Y1 + 0.175, 0.68));
    group.add(makeBoxMesh(0.24, 0.018, 0.34, MAT.bobbin, -0.44, PCB_Y1 + 0.352, 0.68));

    // --- Two Yellow X2 Safety Film Capacitors ---
    var xCapSpecs = [
      { x: -0.10, z:  0.62, w: 0.24, h: 0.32, d: 0.38 },
      { x:  0.42, z: -0.68, w: 0.26, h: 0.34, d: 0.40 }
    ];
    for (var xi = 0; xi < xCapSpecs.length; xi++) {
      var xc = xCapSpecs[xi];
      group.add(makeBoxMesh(xc.w, xc.h, xc.d, MAT.xCapYellow, xc.x, PCB_Y1 + xc.h * 0.5 + 0.012, xc.z));
      group.add(makeBoxMesh(xc.w * 0.72, 0.008, xc.d * 0.55, MAT.icBody, xc.x, PCB_Y1 + xc.h + 0.016, xc.z));
    }

    // --- Four Blue Y2 Safety Ceramic Disc Capacitors ---
    var yCapCoords = [
      { x: 0.00, z: -0.86 },
      { x: 0.18, z: -0.86 },
      { x: 0.32, z:  0.88 },
      { x: 0.50, z:  0.88 }
    ];
    var yDiscGeo = new THREE.CylinderGeometry(0.082, 0.082, 0.042, 14);
    yDiscGeo.rotateX(Math.PI * 0.5);
    var yLeads = [];
    for (var yi = 0; yi < yCapCoords.length; yi++) {
      var yc = yCapCoords[yi];
      var ym = enableShadows(new THREE.Mesh(yDiscGeo, MAT.yCapBlue));
      ym.position.set(yc.x, PCB_Y1 + 0.15, yc.z);
      group.add(ym);
      yLeads.push({ x: yc.x - 0.036, y: PCB_Y1 + 0.045, z: yc.z, sx: 0.014, sy: 0.09, sz: 0.014 });
      yLeads.push({ x: yc.x + 0.036, y: PCB_Y1 + 0.045, z: yc.z, sx: 0.014, sy: 0.09, sz: 0.014 });
    }
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.solder, yLeads));

    // --- Two Common-Mode Chokes with Split Dual Copper Toroidal Windings ---
    var cmCoreGeo = new THREE.TorusGeometry(0.175, 0.062, 10, 22);
    var cmWindA = createToroidWindingGeometry(0.175, 0.075, 0.015, 8, 10, 6, 0.28, Math.PI - 0.28);
    var cmWindB = createToroidWindingGeometry(0.175, 0.075, 0.015, 8, 10, 6, Math.PI + 0.28, Math.PI * 2 - 0.28);
    var cmWindGeo = mergeBufferGeometries([cmWindA, cmWindB]);

    var cmCenters = [
      { x: 0.02, z: -0.28 },
      { x: 0.34, z:  0.46 }
    ];
    for (var ci = 0; ci < cmCenters.length; ci++) {
      var cm = cmCenters[ci];
      var cmGrp = new THREE.Group();
      cmGrp.position.set(cm.x, PCB_Y1, cm.z);

      // Molded insulating 4-pin bobbin base + vertical HV center phase-divider fin
      cmGrp.add(makeBoxMesh(0.46, 0.055, 0.46, MAT.bobbin, 0, 0.03, 0));
      cmGrp.add(makeBoxMesh(0.50, 0.24, 0.032, MAT.bobbin, 0, 0.16, 0));

      // Horizontal ferrite toroid core (rotated to lie flat in XZ so both split windings shine from above)
      var coreM = enableShadows(new THREE.Mesh(cmCoreGeo, MAT.ferrite));
      coreM.rotation.x = Math.PI * 0.5;
      coreM.position.y = 0.155;
      cmGrp.add(coreM);

      // Visible twin split copper windings wrapping left & right halves of ferrite ring
      var windM = enableShadows(new THREE.Mesh(cmWindGeo, MAT.copperWire));
      windM.rotation.x = Math.PI * 0.5;
      windM.position.y = 0.155;
      cmGrp.add(windM);

      // 4 soldered copper exit legs down to PCB
      for (var lx = -1; lx <= 1; lx += 2) {
        for (var lz = -1; lz <= 1; lz += 2) {
          cmGrp.add(makeBoxMesh(0.024, 0.14, 0.024, MAT.copper, lx * 0.19, 0.07, lz * 0.16));
        }
      }

      group.add(cmGrp);
    }

    // --- SMD Bleeder Resistors, Gas-Discharge Tube & Test Pads on EMI PCB ---
    var smdBodies = [];
    var smdCaps = [];
    for (var si = 0; si < 5; si++) {
      pushSmdChip(smdBodies, smdCaps, -0.18 + si * 0.11, PCB_Y1, 0.16, 0.075, 0.042, 0.026, true);
      pushSmdChip(smdBodies, smdCaps,  0.14 + si * 0.085, PCB_Y1, -0.02, 0.062, 0.036, 0.022, false);
    }
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.smdResBody, smdBodies));
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.solder, smdCaps));

    return group;
  }

  // ===========================================================================
  // 4. PFC_L: Interleaved Totem-Pole PFC Boost Inductors (Large Toroid Windings)
  // ===========================================================================
  function buildPfcInductors() {
    var group = new THREE.Group();
    group.name = 'PFC_Toroidal_Boost_Inductors';
    group.position.set(-1.54, 0, 0);

    // Heavy-copper PFC Inductor PCB Deck: 1.36 x 2.08
    addPcbDeck(group, 1.36, 2.08);

    // Heavy-current longitudinal copper bus pours linking EMI -> PFC Chokes -> PFC Switches
    var busPours = [
      { x: 0.00, y: PCB_Y1 + 0.004, z: -0.06, sx: 1.24, sy: 0.008, sz: 0.14 },
      { x: 0.00, y: PCB_Y1 + 0.004, z:  0.12, sx: 1.24, sy: 0.008, sz: 0.14 },
      { x: -0.44, y: PCB_Y1 + 0.004, z: -0.46, sx: 0.34, sy: 0.008, sz: 0.42 },
      { x:  0.44, y: PCB_Y1 + 0.004, z:  0.46, sx: 0.34, sy: 0.008, sz: 0.42 }
    ];
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.copper, busPours));

    // --- Two Massive Upright Powder-Iron (Sendust) Toroidal PFC Boost Inductors ---
    // Ring stands in XY plane (center bore along Z) so the entire circular core & 20 copper turns face the viewer
    var R_PFC = 0.292;
    var rCorePFC = 0.110;
    var wireRPFC = 0.021;
    var rWindPFC = rCorePFC + wireRPFC * 0.96;

    var pfcCoreGeo = new THREE.TorusGeometry(R_PFC, rCorePFC, 14, 28);
    // 20 thick helical turns covering top 310 degrees (-0.36*PI .. +1.36*PI), open at bottom (-PI/2) for lead exits
    var pfcWindGeo = createToroidWindingGeometry(
      R_PFC,
      rWindPFC,
      wireRPFC,
      20,
      12,
      6,
      -Math.PI * 0.36,
      Math.PI * 1.36
    );

    var pfcPositions = [
      { x: -0.15, z: -0.48 },
      { x:  0.17, z:  0.48 }
    ];

    for (var pi = 0; pi < pfcPositions.length; pi++) {
      var pp = pfcPositions[pi];
      var chokeGrp = new THREE.Group();
      chokeGrp.position.set(pp.x, 0.025, pp.z);

      // Molded insulating PBT base cradle resting on PCB (local y = -0.435 .. -0.35)
      chokeGrp.add(makeBoxMesh(0.76, 0.075, 0.34, MAT.bobbin, 0, -0.398, 0));
      chokeGrp.add(makeBoxMesh(0.08, 0.14, 0.34, MAT.bobbin, -0.34, -0.33, 0));
      chokeGrp.add(makeBoxMesh(0.08, 0.14, 0.34, MAT.bobbin,  0.34, -0.33, 0));

      // Dusty blue-gray Sendust magnetic toroid core
      chokeGrp.add(enableShadows(new THREE.Mesh(pfcCoreGeo, MAT.toroidCore)));

      // 20 heavy luminous enameled copper winding turns wrapped around core
      chokeGrp.add(enableShadows(new THREE.Mesh(pfcWindGeo, MAT.copperWire)));

      // Heavy bare copper termination leads dropping cleanly from winding ends into PCB solder fillets
      for (var le = -1; le <= 1; le += 2) {
        var leadCyl = enableShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.24, 8), MAT.copper));
        leadCyl.position.set(le * 0.20, -0.34, 0);
        chokeGrp.add(leadCyl);
        var fillet = enableShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 0.024, 10), MAT.solder));
        fillet.position.set(le * 0.20, -0.43, 0);
        chokeGrp.add(fillet);
      }

      // White/amber thermal adhesive tie-down strap at cradle base
      chokeGrp.add(makeBoxMesh(0.24, 0.04, 0.355, MAT.kapton, 0, -0.365, 0));

      group.add(chokeGrp);
    }

    // --- Miniature Toroidal Current-Sense Transformer (CT) in front-left corner ---
    var ctGrp = new THREE.Group();
    ctGrp.position.set(-0.46, PCB_Y1 + 0.18, 0.68);
    ctGrp.rotation.y = Math.PI * 0.5;
    ctGrp.add(makeBoxMesh(0.32, 0.04, 0.16, MAT.bobbin, 0, -0.16, 0));
    ctGrp.add(enableShadows(new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.042, 10, 20), MAT.ferrite)));
    ctGrp.add(enableShadows(new THREE.Mesh(
      createToroidWindingGeometry(0.115, 0.052, 0.011, 14, 8, 5, -Math.PI * 0.34, Math.PI * 1.34),
      MAT.copperWire
    )));
    // Heavy primary sense bar passing straight through CT center bore
    var senseBar = enableShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.26, 8), MAT.copper));
    senseBar.rotation.x = Math.PI * 0.5;
    ctGrp.add(senseBar);
    group.add(ctGrp);

    // --- High-Frequency AC Film Snubber Capacitors & Current-Sense Shunts ---
    group.add(makeBoxMesh(0.20, 0.28, 0.28, MAT.resFilmBlue, 0.48, PCB_Y1 + 0.145, -0.68));
    group.add(makeBoxMesh(0.20, 0.28, 0.28, MAT.resFilmBlue, 0.48, PCB_Y1 + 0.145, -0.34));

    // Raised copper center link busbar + SMD sense resistors & MLCCs
    group.add(makeBoxMesh(1.10, 0.06, 0.036, MAT.copper, 0.02, PCB_Y1 + 0.038, 0.02));
    var mlccBodies = [];
    var mlccCaps = [];
    var resBodies = [];
    for (var mi = 0; mi < 6; mi++) {
      pushSmdChip(mlccBodies, mlccCaps, -0.46 + mi * 0.18, PCB_Y1, -0.08, 0.068, 0.040, 0.026, true);
      pushSmdChip(resBodies, mlccCaps, -0.46 + mi * 0.18, PCB_Y1,  0.14, 0.072, 0.042, 0.024, true);
    }
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.mlccBody, mlccBodies));
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.smdResBody, resBodies));
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.solder, mlccCaps));

    return group;
  }

  // ===========================================================================
  // 5. PFC_SW: Totem-Pole PFC GaN/SiC Switches & Multi-Fin Extruded Heatsink
  // ===========================================================================
  function buildPfcSwitches() {
    var group = new THREE.Group();
    group.name = 'PFC_Switches_And_Heatsink';
    group.position.set(-0.18, 0, -0.11);

    // PFC Switch Stage PCB Deck: 1.16 x 1.86
    addPcbDeck(group, 1.16, 1.86);

    // Copper drain/source islands & Kelvin gate traces on PCB
    var traces = [];
    for (var ti = -2; ti <= 2; ti++) {
      traces.push({ x: ti * 0.22, y: PCB_Y1 + 0.003, z: -0.76, sx: 0.14, sy: 0.006, sz: 0.24 });
      traces.push({ x: ti * 0.22, y: PCB_Y1 + 0.003, z:  0.76, sx: 0.14, sy: 0.006, sz: 0.24 });
    }
    traces.push({ x: 0, y: PCB_Y1 + 0.003, z: -0.58, sx: 1.06, sy: 0.006, sz: 0.06 });
    traces.push({ x: 0, y: PCB_Y1 + 0.003, z:  0.58, sx: 1.06, sy: 0.006, sz: 0.06 });
    // Edge gold mezzanine pads facing control daughterboard (+Z edge)
    var edgePads = [];
    for (var ep = -5; ep <= 5; ep++) {
      edgePads.push({ x: ep * 0.092, y: PCB_Y1 + 0.003, z: 0.89, sx: 0.044, sy: 0.006, sz: 0.065 });
    }
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.copper, traces));
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.gold, edgePads));

    // --- Extruded Multi-Fin Aluminum Heatsink (lifts gently during onExplode to reveal thermal pads) ---
    var hsGroup = new THREE.Group();
    group.add(hsGroup);

    var hsLen = 1.02;
    var hsY0 = PCB_Y1 + 0.07; // y = -0.34
    var hsTop = 0.46;         // height = 0.80

    // Heavy horizontal thermal spreader base + two vertical outer MOSFET clamping walls
    hsGroup.add(makeBoxMesh(hsLen, 0.10, 1.12, MAT.heatsinkBase, 0, hsY0 + 0.05, 0));
    hsGroup.add(makeBoxMesh(hsLen, 0.68, 0.085, MAT.heatsinkBase, 0, hsY0 + 0.34, -0.515));
    hsGroup.add(makeBoxMesh(hsLen, 0.68, 0.085, MAT.heatsinkBase, 0, hsY0 + 0.34,  0.515));

    // 10 Crisp Tall Longitudinal Cooling Fins (parallel to X airflow) with cross-cut thermal slots
    var finItems = [];
    var finCount = 10;
    var finSpanZ = 0.86;
    var fi;
    for (fi = 0; fi < finCount; fi++) {
      var fz = -finSpanZ * 0.5 + (fi / (finCount - 1)) * finSpanZ;
      var finH = (hsTop - (hsY0 + 0.10)) + (fi === 0 || fi === finCount - 1 ? -0.02 : 0.01);
      // Split each fin into 3 axial airflow segments with crisp narrow thermal expansion cross-cuts
      finItems.push({ x: -0.34, y: hsY0 + 0.10 + finH * 0.5, z: fz, sx: 0.31, sy: finH, sz: 0.026 });
      finItems.push({ x:  0.00, y: hsY0 + 0.10 + finH * 0.5, z: fz, sx: 0.31, sy: finH, sz: 0.026 });
      finItems.push({ x:  0.34, y: hsY0 + 0.10 + finH * 0.5, z: fz, sx: 0.31, sy: finH, sz: 0.026 });
    }
    // Outer auxiliary vertical ribs along top shoulder of clamping walls
    finItems.push({ x: 0, y: hsTop - 0.04, z: -0.515, sx: hsLen, sy: 0.10, sz: 0.030 });
    finItems.push({ x: 0, y: hsTop - 0.04, z:  0.515, sx: hsLen, sy: 0.10, sz: 0.030 });
    addIfNonNull(hsGroup, buildInstanced(GEO_BOX, MAT.heatsinkAl, finItems));

    // Stainless clamping retention bar & mounting screws along both heatsink walls
    var clipItems = [];
    var screwItems = [];
    var swXs = [-0.32, 0.00, 0.32];
    var side, si;
    for (side = -1; side <= 1; side += 2) {
      clipItems.push({ x: 0, y: hsY0 + 0.39, z: side * 0.655, sx: 0.94, sy: 0.055, sz: 0.018 });
      for (si = 0; si < swXs.length; si++) {
        screwItems.push({
          x: swXs[si],
          y: hsY0 + 0.39,
          z: side * 0.668,
          sx: 0.038,
          sy: 0.018,
          sz: 0.038,
          rx: Math.PI * 0.5
        });
      }
    }
    addIfNonNull(hsGroup, buildInstanced(GEO_BOX, MAT.stainless, clipItems));
    addIfNonNull(hsGroup, buildInstanced(GEO_HEX, MAT.stainless, screwItems));

    // --- 6 Power Semiconductors (4x TO-247 SiC/GaN MOSFETs + 2x SiC Boost Diodes) ---
    // Mounted along both outer faces of the heatsink (3 on -Z face, 3 on +Z face)
    var padItems = [];
    var tabItems = [];
    var bodyItems = [];
    var leadItems = [];
    var solderPads = [];

    for (side = -1; side <= 1; side += 2) {
      for (si = 0; si < swXs.length; si++) {
        var sx = swXs[si];
        var isDiode = si === 2 && side === -1;

        // Soft cyan silicone thermal pad pressed against heatsink wall
        padItems.push({ x: sx, y: hsY0 + 0.32, z: side * 0.568, sx: 0.25, sy: 0.34, sz: 0.018 });
        // Exposed silver nickel-plated TO-247 rear drain tab
        tabItems.push({ x: sx, y: hsY0 + 0.34, z: side * 0.588, sx: 0.22, sy: 0.32, sz: 0.022 });
        // Molded epoxy TO-247 package body
        bodyItems.push({ x: sx, y: hsY0 + 0.31, z: side * 0.622, sx: 0.22, sy: 0.26, sz: 0.048 });

        // Formed 3-lead (MOSFET) or 2-lead (Diode) legs dropping cleanly into PCB solder pads
        var legOffsets = isDiode ? [-0.065, 0.065] : [-0.072, 0.0, 0.072];
        for (var li = 0; li < legOffsets.length; li++) {
          var lx = sx + legOffsets[li];
          // Vertical upper leg
          leadItems.push({ x: lx, y: hsY0 + 0.11, z: side * 0.625, sx: 0.022, sy: 0.18, sz: 0.016 });
          // Horizontal knee bend into PCB pad row
          leadItems.push({ x: lx, y: PCB_Y1 + 0.09, z: side * 0.675, sx: 0.022, sy: 0.018, sz: 0.115 });
          // Vertical foot into solder pad
          leadItems.push({ x: lx, y: PCB_Y1 + 0.045, z: side * 0.725, sx: 0.022, sy: 0.09, sz: 0.016 });
          // Solder fillet on PCB
          solderPads.push({ x: lx, y: PCB_Y1 + 0.008, z: side * 0.725, sx: 0.026, sy: 0.016, sz: 0.026 });
        }
      }
    }
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.thermalPad, padItems));
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.stainless, tabItems));
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.icBody, bodyItems));
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.solder, leadItems));
    addIfNonNull(group, buildInstanced(GEO_CYL8, MAT.solder, solderPads));

    // --- Isolated Gate Driver SOIC-8 ICs & SMD Gate Resistors along outer PCB strips ---
    var drvBodies = [];
    var drvPins = [];
    var smdRes = [];
    var smdMlcc = [];
    var smdCaps = [];
    for (si = 0; si < swXs.length; si++) {
      pushSoic(drvBodies, drvPins, swXs[si], PCB_Y1, -0.83, 0.11, 0.032, 0.078, 4, true);
      pushSoic(drvBodies, drvPins, swXs[si], PCB_Y1,  0.80, 0.11, 0.032, 0.078, 4, true);
      pushSmdChip(smdRes, smdCaps, swXs[si] - 0.08, PCB_Y1, -0.78, 0.058, 0.030, 0.020, true);
      pushSmdChip(smdMlcc, smdCaps, swXs[si] + 0.08, PCB_Y1, -0.78, 0.056, 0.032, 0.024, true);
      pushSmdChip(smdRes, smdCaps, swXs[si] - 0.08, PCB_Y1,  0.76, 0.058, 0.030, 0.020, true);
      pushSmdChip(smdMlcc, smdCaps, swXs[si] + 0.08, PCB_Y1,  0.76, 0.056, 0.032, 0.024, true);
    }
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.icLight, drvBodies));
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.solder, drvPins));
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.smdResBody, smdRes));
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.mlccBody, smdMlcc));
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.solder, smdCaps));

    // Smoothly lift the finned heatsink slightly on explode to expose the cyan thermal pads & TO-247 tabs
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      hsGroup.position.y = 0.24 * u;
    };

    return group;
  }

  // ===========================================================================
  // 6. BULK: High-Voltage 450V DC-Link Bulk Electrolytic Capacitor Row
  // Row of 4 tall cylinders with PET shrink-wrap sleeves, polarity stripes & vent grooves
  // ===========================================================================
  function buildBulkCaps() {
    var group = new THREE.Group();
    group.name = 'HV_Bulk_Electrolytic_Capacitors';
    group.position.set(0.88, 0, -0.11);

    // Bulk Capacitor PCB Deck: 0.78 x 1.86
    addPcbDeck(group, 0.78, 1.86);

    // Heavy Copper HV+ and HV- DC-Link parallel bus rails running across Z beneath the cap row
    var hvRails = [
      { x: -0.05, y: PCB_Y1 + 0.004, z: 0, sx: 0.085, sy: 0.008, sz: 1.72 },
      { x:  0.14, y: PCB_Y1 + 0.004, z: 0, sx: 0.085, sy: 0.008, sz: 1.72 },
      { x: -0.26, y: PCB_Y1 + 0.004, z: 0, sx: 0.050, sy: 0.008, sz: 1.66 }
    ];
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.copper, hvRails));

    // --- Shared LatheGeometry for Realistic Rolled-Crimp PET Shrink-Wrap Sleeve ---
    var capR = 0.192;
    var sleeveH = 0.81;
    var lathePts = [
      new THREE.Vector2(capR * 0.84, 0.000),
      new THREE.Vector2(capR * 0.96, 0.014),
      new THREE.Vector2(capR * 1.00, 0.036),
      new THREE.Vector2(capR * 1.00, sleeveH - 0.044),
      new THREE.Vector2(capR * 0.985, sleeveH - 0.018),
      new THREE.Vector2(capR * 0.915, sleeveH),
      new THREE.Vector2(capR * 0.862, sleeveH - 0.007)
    ];
    var sleeveGeo = new THREE.LatheGeometry(lathePts, 24);

    // Curved vertical polarity stripe geometry hugging the outer PET sleeve
    var stripeGeo = new THREE.CylinderGeometry(
      capR + 0.003,
      capR + 0.003,
      sleeveH - 0.088,
      8,
      1,
      true,
      -0.24,
      0.48
    );

    // Shiny aluminum top cap disc & outer chamfered can rim
    var alTopGeo = new THREE.CylinderGeometry(capR * 0.875, capR * 0.875, 0.014, 24);
    var ventRingGeo = new THREE.TorusGeometry(capR * 0.62, 0.0055, 6, 20);
    ventRingGeo.rotateX(Math.PI * 0.5);

    var baseY = PCB_Y1 + 0.036; // sits cleanly on 0.036 rubber base bung
    var capX = 0.04;
    var capZs = [-0.675, -0.225, 0.225, 0.675];

    var bungs = [];
    var snapPins = [];
    var minusMarks = [];
    var ventGrooves = [];
    var ventDimples = [];

    for (var i = 0; i < capZs.length; i++) {
      var cz = capZs[i];
      var capGrp = new THREE.Group();
      capGrp.position.set(capX, baseY, cz);
      // Orient the bright white negative polarity stripe cleanly toward (+X, +Z) 3/4 camera view
      capGrp.rotation.y = 0.55;

      // Cobalt-blue PET shrink-wrap sleeve with rolled top crimp lip
      capGrp.add(enableShadows(new THREE.Mesh(sleeveGeo, MAT.capSleeve)));

      // Bright white negative polarity stripe band
      var stripeMesh = enableShadows(new THREE.Mesh(stripeGeo, MAT.capStripe));
      stripeMesh.position.y = sleeveH * 0.5;
      capGrp.add(stripeMesh);

      // Shiny specular aluminum top can disc (y = sleeveH - 0.006)
      var topDisc = enableShadows(new THREE.Mesh(alTopGeo, MAT.capAlTop));
      topDisc.position.y = sleeveH - 0.010;
      capGrp.add(topDisc);

      // Circular stamped explosion-proof vent score ring on aluminum top
      var vRing = enableShadows(new THREE.Mesh(ventRingGeo, MAT.capVentGroove));
      vRing.position.y = sleeveH - 0.002;
      capGrp.add(vRing);

      group.add(capGrp);

      // Dark rubber base bung & twin snap-in solder terminal pins
      bungs.push({ x: capX, y: PCB_Y1 + 0.018, z: cz, sx: capR * 0.93, sy: 0.036, sz: capR * 0.93 });
      snapPins.push({ x: capX - 0.06, y: PCB_Y1 + 0.008, z: cz, sx: 0.022, sy: 0.018, sz: 0.022 });
      snapPins.push({ x: capX + 0.06, y: PCB_Y1 + 0.008, z: cz, sx: 0.022, sy: 0.018, sz: 0.022 });

      // 5 bold dark minus ("-") polarity bars running vertically down the white stripe
      var stripeAng = 0.55;
      var sr = capR + 0.0055;
      var mx = capX + Math.sin(stripeAng) * sr;
      var mz = cz + Math.cos(stripeAng) * sr;
      for (var mi = 0; mi < 5; mi++) {
        minusMarks.push({
          x: mx,
          y: baseY + 0.14 + mi * 0.135,
          z: mz,
          sx: 0.020,
          sy: 0.052,
          sz: 0.006,
          ry: stripeAng
        });
      }

      // Bold K-Vent + Cross Explosion-Proof Score Grooves on top of every capacitor
      var vy = baseY + sleeveH - 0.001;
      // Primary diametral score bar
      ventGrooves.push({ x: capX, y: vy, z: cz, sx: capR * 1.24, sy: 0.006, sz: 0.013, ry: 0.35 });
      // Orthogonal diametral score bar (forms unmistakable "+" / star safety score!)
      ventGrooves.push({ x: capX, y: vy, z: cz, sx: capR * 1.24, sy: 0.006, sz: 0.013, ry: 0.35 + Math.PI * 0.5 });
      // Stamped center dimple
      ventDimples.push({ x: capX, y: vy + 0.001, z: cz, sx: 0.026, sy: 0.007, sz: 0.026 });
    }

    addIfNonNull(group, buildInstanced(GEO_CYL16, MAT.bobbin, bungs));
    addIfNonNull(group, buildInstanced(GEO_CYL8, MAT.solder, snapPins));
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.icBody, minusMarks));
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.capVentGroove, ventGrooves));
    addIfNonNull(group, buildInstanced(GEO_CYL12, MAT.capVentGroove, ventDimples));

    // --- High-Frequency Film Decoupling Snubber Caps & Bleeder Resistors beside the Row ---
    var snubZs = [-0.62, 0.0, 0.62];
    for (var si = 0; si < snubZs.length; si++) {
      group.add(makeBoxMesh(0.14, 0.24, 0.24, MAT.resFilmBlue, -0.27, PCB_Y1 + 0.125, snubZs[si]));
    }
    var bleedBodies = [];
    var bleedCaps = [];
    for (var bi = 0; bi < 6; bi++) {
      pushSmdChip(bleedBodies, bleedCaps, 0.31, PCB_Y1, -0.70 + bi * 0.28, 0.088, 0.046, 0.026, false);
    }
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.smdResBody, bleedBodies));
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.solder, bleedCaps));

    return group;
  }

  // ===========================================================================
  // 7. LLC_TX: Planar Magnetic-Core LLC Isolation Transformer + Resonant Tank
  // Upper E-core & layered planar copper windings separate cleanly on explode!
  // ===========================================================================
  function buildLlcTransformer() {
    var group = new THREE.Group();
    group.name = 'LLC_Planar_Isolation_Transformer';
    group.position.set(2.04, 0, -0.11);

    // PCB Deck with real routed primary-to-secondary HV creepage isolation slot
    addPcbDeck(group, 1.36, 1.86, {
      holes: [{ cx: 0.14, cz: 0.0, w: 0.055, d: 1.56, r: 0.018 }]
    });

    // Primary (-X) and Secondary (+X) copper bus pours & traces on PCB
    var pcbCopper = [
      { x: -0.34, y: PCB_Y1 + 0.004, z: -0.32, sx: 0.56, sy: 0.008, sz: 0.16 },
      { x: -0.34, y: PCB_Y1 + 0.004, z:  0.32, sx: 0.56, sy: 0.008, sz: 0.16 },
      { x:  0.54, y: PCB_Y1 + 0.004, z: -0.36, sx: 0.24, sy: 0.008, sz: 0.44 },
      { x:  0.54, y: PCB_Y1 + 0.004, z:  0.36, sx: 0.24, sy: 0.008, sz: 0.44 }
    ];
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.copper, pcbCopper));

    // --- Resonant Tank on Primary (-X) side: 3 Resonant Film Caps (Cr) + Planar Resonant Inductor (Lr) ---
    var crZs = [-0.64, -0.22, 0.20];
    for (var ci = 0; ci < crZs.length; ci++) {
      group.add(makeBoxMesh(0.24, 0.36, 0.34, MAT.resFilmBlue, -0.46, PCB_Y1 + 0.185, crZs[ci]));
      group.add(makeBoxMesh(0.18, 0.008, 0.24, MAT.silkscreen, -0.46, PCB_Y1 + 0.37, crZs[ci]));
    }

    // Compact Planar Resonant Inductor (Lr) at front-left (-0.46, +0.64)
    var lrGrp = new THREE.Group();
    lrGrp.position.set(-0.46, PCB_Y1, 0.64);
    lrGrp.add(makeBoxMesh(0.32, 0.075, 0.36, MAT.ferrite, 0, 0.04, 0));
    lrGrp.add(makeBoxMesh(0.32, 0.075, 0.36, MAT.ferrite, 0, 0.265, 0));
    lrGrp.add(makeBoxMesh(0.14, 0.16, 0.16, MAT.ferrite, 0, 0.155, 0));
    lrGrp.add(makeBoxMesh(0.32, 0.16, 0.065, MAT.ferrite, 0, 0.155, -0.145));
    lrGrp.add(makeBoxMesh(0.32, 0.16, 0.065, MAT.ferrite, 0, 0.155,  0.145));
    // 3 visible flat copper strap windings peeking out of Lr window
    for (var lri = 0; lri < 3; lri++) {
      lrGrp.add(makeBoxMesh(0.36, 0.026, 0.21, MAT.copper, 0, 0.105 + lri * 0.048, 0));
    }
    group.add(lrGrp);

    // --- Main High-Power Planar E-Core LLC Isolation Transformer (centered at local x = +0.20) ---
    var txX = 0.20;
    var txGrp = new THREE.Group();
    txGrp.position.set(txX, 0, 0);
    group.add(txGrp);

    // Bottom Nomex HV insulating seat
    txGrp.add(makeBoxMesh(0.84, 0.022, 1.46, MAT.kapton, 0, PCB_Y1 + 0.011, 0));

    // 1. Lower Planar Ferrite E-Core Half: y = -0.388 .. +0.012
    var lowerCoreGeo = mergeBufferGeometries([
      // Bottom beveled plate
      createExtrudedSlabGeometry(0.74, 0.13, 1.40, 0.035, -0.388, { bevelSize: 0.014, bevelThickness: 0.012, curveSegments: 4 }),
      // Central rounded-rect magnetic post
      createExtrudedSlabGeometry(0.34, 0.27, 0.54, 0.06, -0.258, { curveSegments: 5 }),
      // -Z outer magnetic return leg
      (function () {
        var g = createExtrudedSlabGeometry(0.74, 0.27, 0.20, 0.025, -0.258, { curveSegments: 4 });
        g.translate(0, 0, -0.60);
        return g;
      })(),
      // +Z outer magnetic return leg
      (function () {
        var g = createExtrudedSlabGeometry(0.74, 0.27, 0.20, 0.025, -0.258, { curveSegments: 4 });
        g.translate(0, 0, 0.60);
        return g;
      })()
    ]);
    txGrp.add(enableShadows(new THREE.Mesh(lowerCoreGeo, MAT.ferrite)));

    // 2. Stacked Planar Copper Winding Plates & Amber Kapton Spacers (fan vertically on explode!)
    var windingLayers = [];
    var cuPlateGeo = createExtrudedSlabGeometry(0.86, 0.026, 0.96, 0.04, -0.013, {
      holes: [{ cx: 0, cz: 0, w: 0.39, d: 0.59, r: 0.06 }],
      curveSegments: 5
    });
    var kapPlateGeo = createExtrudedSlabGeometry(0.90, 0.014, 0.99, 0.04, -0.007, {
      holes: [{ cx: 0, cz: 0, w: 0.38, d: 0.58, r: 0.06 }],
      curveSegments: 5
    });

    // 9 interleaved layers (5 copper windings + 4 Kapton spacers) occupying y = -0.232 .. +0.240
    var layerCount = 9;
    for (var li = 0; li < layerCount; li++) {
      var isCopper = li % 2 === 0;
      var baseLayerY = -0.215 + li * 0.056;
      var layerGrp = new THREE.Group();
      layerGrp.position.y = baseLayerY;

      if (isCopper) {
        var cuIdx = li / 2; // 0..4
        var isSecondary = cuIdx === 1 || cuIdx === 3;
        layerGrp.add(enableShadows(new THREE.Mesh(cuPlateGeo, isSecondary ? MAT.copper : MAT.copperWire)));

        if (isSecondary) {
          // Heavy dual secondary copper output blade tongues extending toward +X (SR stage)
          layerGrp.add(makeBoxMesh(0.14, 0.030, 0.22, MAT.copper, 0.45, 0, -0.26));
          layerGrp.add(makeBoxMesh(0.14, 0.030, 0.22, MAT.copper, 0.45, 0,  0.26));
        } else {
          // Primary planar winding termination tabs extending toward -X (resonant tank)
          layerGrp.add(makeBoxMesh(0.11, 0.024, 0.14, MAT.copperWire, -0.44, 0, -0.22 + (cuIdx - 1) * 0.12));
        }
      } else {
        layerGrp.add(enableShadows(new THREE.Mesh(kapPlateGeo, MAT.kapton)));
      }

      txGrp.add(layerGrp);
      windingLayers.push({ obj: layerGrp, baseY: baseLayerY, idx: li });
    }

    // 3. Upper Planar Ferrite E-Core Half + Stainless Retaining Clamps (lifts cleanly on explode!)
    var upperCoreGrp = new THREE.Group();
    var upperCoreGeo = mergeBufferGeometries([
      // Top beveled plate: y = +0.285 .. +0.415
      createExtrudedSlabGeometry(0.74, 0.13, 1.40, 0.035, 0.285, { bevelSize: 0.014, bevelThickness: 0.012, curveSegments: 4 }),
      // Upper central post: y = +0.015 .. +0.285
      createExtrudedSlabGeometry(0.34, 0.27, 0.54, 0.06, 0.015, { curveSegments: 5 }),
      // Upper -Z outer leg
      (function () {
        var g = createExtrudedSlabGeometry(0.74, 0.27, 0.20, 0.025, 0.015, { curveSegments: 4 });
        g.translate(0, 0, -0.60);
        return g;
      })(),
      // Upper +Z outer leg
      (function () {
        var g = createExtrudedSlabGeometry(0.74, 0.27, 0.20, 0.025, 0.015, { curveSegments: 4 });
        g.translate(0, 0, 0.60);
        return g;
      })()
    ]);
    upperCoreGrp.add(enableShadows(new THREE.Mesh(upperCoreGeo, MAT.ferrite)));

    // Two stainless spring-steel clamping straps gripping the upper & outer core legs
    for (var cs = -1; cs <= 1; cs += 2) {
      upperCoreGrp.add(makeBoxMesh(0.78, 0.024, 0.10, MAT.stainless, 0, 0.425, cs * 0.58));
      upperCoreGrp.add(makeBoxMesh(0.024, 0.34, 0.10, MAT.stainless, -0.382, 0.26, cs * 0.58));
      upperCoreGrp.add(makeBoxMesh(0.024, 0.34, 0.10, MAT.stainless,  0.382, 0.26, cs * 0.58));
    }
    txGrp.add(upperCoreGrp);

    // 2 Reinforced White Isolation Optocouplers bridging the HV creepage slot + SMD passives
    var isoBodies = [];
    var isoPins = [];
    pushSoic(isoBodies, isoPins, 0.14, PCB_Y1, -0.82, 0.14, 0.042, 0.09, 4, false);
    pushSoic(isoBodies, isoPins, 0.14, PCB_Y1,  0.82, 0.14, 0.042, 0.09, 4, false);
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.icLight, isoBodies));
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.solder, isoPins));

    // Smoothly lift upper ferrite E-core and fan all 9 planar copper/Kapton layers during explode
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      upperCoreGrp.position.y = 0.46 * u;
      for (var i = 0; i < windingLayers.length; i++) {
        var wl = windingLayers[i];
        wl.obj.position.y = wl.baseY + wl.idx * 0.042 * u;
      }
    };

    return group;
  }

  // ===========================================================================
  // 8. SR: Synchronous Rectifier MOSFETs, Secondary Heatsink & Copper Output Busbars
  // ===========================================================================
  function buildSyncRectifier() {
    var group = new THREE.Group();
    group.name = 'Synchronous_Rectifier_And_Busbars';
    group.position.set(3.38, 0, -0.11);

    // Heavy 4oz Copper Secondary PCB Deck: 1.14 x 1.86
    addPcbDeck(group, 1.14, 1.86);

    // Wide heavy copper drain/source polygon pours on PCB
    var pours = [
      { x: -0.22, y: PCB_Y1 + 0.004, z: -0.44, sx: 0.62, sy: 0.008, sz: 0.72 },
      { x: -0.22, y: PCB_Y1 + 0.004, z:  0.44, sx: 0.62, sy: 0.008, sz: 0.72 },
      { x:  0.36, y: PCB_Y1 + 0.004, z:  0.00, sx: 0.36, sy: 0.008, sz: 1.62 }
    ];
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.copper, pours));

    // --- 8 High-Current PowerPAK/TOLL Synchronous Rectifier MOSFETs (2 rows x 4) ---
    var srBodies = [];
    var srTabs = [];
    var srPins = [];
    var srXs = [-0.34, -0.08];
    var srZs = [-0.62, -0.21, 0.21, 0.62];
    var xi, zi, pi;
    for (xi = 0; xi < srXs.length; xi++) {
      for (zi = 0; zi < srZs.length; zi++) {
        var mx = srXs[xi];
        var mz = srZs[zi];
        srBodies.push({ x: mx, y: PCB_Y1 + 0.032, z: mz, sx: 0.16, sy: 0.056, sz: 0.21 });
        srTabs.push({ x: mx, y: PCB_Y1 + 0.062, z: mz, sx: 0.13, sy: 0.012, sz: 0.17 });
        for (pi = -2; pi <= 2; pi++) {
          srPins.push({ x: mx + 0.088, y: PCB_Y1 + 0.014, z: mz + pi * 0.036, sx: 0.032, sy: 0.022, sz: 0.016 });
        }
      }
    }
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.icBody, srBodies));
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.stainless, srTabs));
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.solder, srPins));

    // --- Compact Extruded Multi-Fin Secondary Aluminum Heatsink over SR MOSFETs ---
    // Cyan silicone thermal interface sheet between SR MOSFET tops and heatsink base
    group.add(makeBoxMesh(0.46, 0.024, 1.50, MAT.thermalPad, -0.21, PCB_Y1 + 0.080, 0));
    // Extruded heatsink baseplate
    group.add(makeBoxMesh(0.48, 0.085, 1.54, MAT.heatsinkBase, -0.21, PCB_Y1 + 0.134, 0));

    // 11 crisp longitudinal cooling fins aligned with airflow along X
    var secFins = [];
    var finN = 11;
    for (var fi = 0; fi < finN; fi++) {
      var fz = -0.72 + (fi / (finN - 1)) * 1.44;
      secFins.push({ x: -0.21, y: PCB_Y1 + 0.176 + 0.30, z: fz, sx: 0.48, sy: 0.60, sz: 0.026 });
    }
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.heatsinkAl, secFins));

    // --- Twin Massive Laminated Heavy Copper Output Busbars (+50V & RTN/GND, 115A!) ---
    // Outer longitudinal +50V (-Z) and RTN (+Z) thick solid copper rails running to rear connector
    group.add(makeBoxMesh(1.08, 0.30, 0.055, MAT.copper, 0.02, PCB_Y1 + 0.20, -0.84));
    group.add(makeBoxMesh(1.08, 0.30, 0.055, MAT.copper, 0.02, PCB_Y1 + 0.20,  0.84));
    // Vertical copper anchor legs soldered into PCB pours
    var busLegs = [
      { x: -0.44, y: PCB_Y1 + 0.06, z: -0.84, sx: 0.10, sy: 0.12, sz: 0.052 },
      { x:  0.14, y: PCB_Y1 + 0.06, z: -0.84, sx: 0.10, sy: 0.12, sz: 0.052 },
      { x:  0.46, y: PCB_Y1 + 0.06, z: -0.84, sx: 0.10, sy: 0.12, sz: 0.052 },
      { x: -0.44, y: PCB_Y1 + 0.06, z:  0.84, sx: 0.10, sy: 0.12, sz: 0.052 },
      { x:  0.14, y: PCB_Y1 + 0.06, z:  0.84, sx: 0.10, sy: 0.12, sz: 0.052 },
      { x:  0.46, y: PCB_Y1 + 0.06, z:  0.84, sx: 0.10, sy: 0.12, sz: 0.052 }
    ];
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.copperDark, busLegs));

    // Twin stacked laminated transverse collector busbars (+50V lower + Kapton film + RTN upper)
    group.add(makeBoxMesh(0.11, 0.055, 1.68, MAT.copper, 0.14, PCB_Y1 + 0.16, 0));
    group.add(makeBoxMesh(0.12, 0.016, 1.62, MAT.kapton, 0.14, PCB_Y1 + 0.198, 0));
    group.add(makeBoxMesh(0.11, 0.055, 1.68, MAT.copperWire, 0.14, PCB_Y1 + 0.236, 0));

    // 4 Brass Hex Power Terminal Standoffs & Bolts clamping the laminated copper busbars
    var bolts = [
      { x: 0.14, y: PCB_Y1 + 0.282, z: -0.74, sx: 0.048, sy: 0.036, sz: 0.048 },
      { x: 0.14, y: PCB_Y1 + 0.282, z:  0.74, sx: 0.048, sy: 0.036, sz: 0.048 },
      { x: 0.44, y: PCB_Y1 + 0.365, z: -0.84, sx: 0.046, sy: 0.032, sz: 0.046 },
      { x: 0.44, y: PCB_Y1 + 0.365, z:  0.84, sx: 0.046, sy: 0.032, sz: 0.046 }
    ];
    addIfNonNull(group, buildInstanced(GEO_HEX, MAT.brass, bolts));

    // --- 5 Solid-Polymer Output Filter Capacitors (silver cans + cyan bands + vent score marks) ---
    var polyCans = [];
    var polyBands = [];
    var polyVents = [];
    var polyZs = [-0.62, -0.31, 0.00, 0.31, 0.62];
    for (var ci = 0; ci < polyZs.length; ci++) {
      var pz = polyZs[ci];
      polyCans.push({ x: 0.35, y: PCB_Y1 + 0.26, z: pz, sx: 0.11, sy: 0.50, sz: 0.11 });
      polyBands.push({ x: 0.35, y: PCB_Y1 + 0.46, z: pz, sx: 0.112, sy: 0.095, sz: 0.112 });
      polyVents.push({ x: 0.35, y: PCB_Y1 + 0.512, z: pz, sx: 0.14, sy: 0.005, sz: 0.011, ry: 0.4 });
      polyVents.push({ x: 0.35, y: PCB_Y1 + 0.512, z: pz, sx: 0.14, sy: 0.005, sz: 0.011, ry: 0.4 + Math.PI * 0.5 });
    }
    addIfNonNull(group, buildInstanced(GEO_CYL16, MAT.capAlTop, polyCans));
    addIfNonNull(group, buildInstanced(GEO_CYL16, MAT.polyCapBand, polyBands));
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.capVentGroove, polyVents));

    // --- Output High-Frequency MLCC Decoupling Array & Current-Sense Shunt Bar ---
    var outMlccBodies = [];
    var outMlccCaps = [];
    for (var oi = -6; oi <= 6; oi++) {
      pushSmdChip(outMlccBodies, outMlccCaps, 0.50, PCB_Y1, oi * 0.115, 0.082, 0.048, 0.036, true);
    }
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.mlccBody, outMlccBodies));
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.solder, outMlccCaps));

    return group;
  }

  // ===========================================================================
  // 9. CTRL: Vertical Digital Control & PMBus Telemetry Daughterboard
  // Rich copper signal traces, dual DSP/MCU QFPs, digital isolators, crystal & 80+ SMDs
  // ===========================================================================
  function buildControlBoard() {
    var group = new THREE.Group();
    group.name = 'Digital_Control_Daughterboard';
    group.position.set(1.33, 0.03, 0.98);

    var boardW = 4.20;
    var boardH = 0.84;
    var boardT = 0.052;
    var zFront = boardT * 0.5;   // outward +Z face (faces viewer!)
    var zBack = -boardT * 0.5;   // inward -Z face

    // Vertical Teal-Emerald Control PCB with visible FR-4 core edge lamination
    group.add(makeBoxMesh(boardW, boardH, 0.014, MAT.pcbCtrl, 0, 0, zFront - 0.007));
    group.add(makeBoxMesh(boardW - 0.006, boardH - 0.006, 0.024, MAT.pcbCore, 0, 0, 0));
    group.add(makeBoxMesh(boardW, boardH, 0.014, MAT.pcbCtrl, 0, 0, zBack + 0.007));

    // White silkscreen perimeter border & primary/secondary isolation boundary stripe
    var silkLines = [
      { x: 0, y:  boardH * 0.5 - 0.025, z: zFront + 0.002, sx: boardW - 0.10, sy: 0.012, sz: 0.004 },
      { x: 0, y: -boardH * 0.5 + 0.025, z: zFront + 0.002, sx: boardW - 0.10, sy: 0.012, sz: 0.004 },
      { x: 0.25, y: 0, z: zFront + 0.002, sx: 0.018, sy: boardH - 0.08, sz: 0.004 },
      { x: 0.25, y: 0, z: zBack  - 0.002, sx: 0.018, sy: boardH - 0.08, sz: 0.004 }
    ];
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.silkscreen, silkLines));

    // --- 32-Pin Right-Angle Gold Mezzanine Header Bar along Bottom Edge ---
    group.add(makeBoxMesh(3.56, 0.075, 0.085, MAT.bobbin, 0, -boardH * 0.5 - 0.012, -0.055));
    var headerPins = [];
    for (var hp = 0; hp < 32; hp++) {
      var hx = -1.70 + (hp / 31) * 3.40;
      headerPins.push({ x: hx, y: -boardH * 0.5 - 0.012, z: -0.095, sx: 0.018, sy: 0.018, sz: 0.075 });
      headerPins.push({ x: hx, y: -boardH * 0.5 - 0.048, z: -0.122, sx: 0.018, sy: 0.068, sz: 0.018 });
      // Soldered front pad on daughterboard
      headerPins.push({ x: hx, y: -boardH * 0.5 + 0.042, z: zFront + 0.004, sx: 0.026, sy: 0.048, sz: 0.008 });
    }
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.gold, headerPins));

    // --- Dense Routed Copper Signal Traces & Gold Vias on BOTH Faces (+Z & -Z) ---
    var ctrlTraces = [];
    var ctrlVias = [];
    var ti, rowY;
    // Parallel horizontal bus traces (front & back)
    for (ti = 0; ti < 10; ti++) {
      rowY = -0.32 + ti * 0.070;
      if (Math.abs(rowY) < 0.04) continue;
      ctrlTraces.push({ x: -1.12, y: rowY, z: zFront + 0.0025, sx: 1.56, sy: 0.011, sz: 0.004 });
      ctrlTraces.push({ x:  1.18, y: rowY, z: zFront + 0.0025, sx: 1.48, sy: 0.011, sz: 0.004 });
      ctrlTraces.push({ x: -0.95, y: rowY, z: zBack  - 0.0025, sx: 1.80, sy: 0.011, sz: 0.004 });
      ctrlTraces.push({ x:  1.10, y: rowY, z: zBack  - 0.0025, sx: 1.62, sy: 0.011, sz: 0.004 });
    }
    // Vertical feeder traces connecting header pins up to ICs
    for (ti = 0; ti < 18; ti++) {
      var vx = -1.85 + ti * 0.215;
      ctrlTraces.push({ x: vx, y: -0.18, z: zFront + 0.0025, sx: 0.011, sy: 0.42, sz: 0.004 });
      ctrlVias.push({ x: vx, y: 0.05 + ((ti % 3) - 1) * 0.14, z: zFront + 0.003, sx: 0.016, sy: 0.006, sz: 0.016, rx: Math.PI * 0.5 });
      ctrlVias.push({ x: vx + 0.08, y: -0.10 + ((ti % 4) - 1.5) * 0.10, z: zFront + 0.003, sx: 0.014, sy: 0.006, sz: 0.014, rx: Math.PI * 0.5 });
    }
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.copper, ctrlTraces));
    addIfNonNull(group, buildInstanced(GEO_CYL8, MAT.gold, ctrlVias));

    // --- Two Large Digital Signal Controller QFP-64 ICs (Primary PFC/LLC MCU + Secondary PMBus MCU) ---
    var qfpCenters = [-1.05, 1.15];
    var qfpPins = [];
    var qi, pIdx;
    for (qi = 0; qi < qfpCenters.length; qi++) {
      var qx = qfpCenters[qi];
      // Main molded QFP square body on outward +Z face
      group.add(makeBoxMesh(0.36, 0.36, 0.044, MAT.icBody, qx, 0.06, zFront + 0.022));
      // Laser-marked inner square & gold Pin-1 dot
      group.add(makeBoxMesh(0.24, 0.24, 0.006, MAT.bobbin, qx, 0.06, zFront + 0.046));
      group.add(makeBoxMesh(0.032, 0.032, 0.008, MAT.gold, qx - 0.12, 0.18, zFront + 0.047));

      // 4-sided gull-wing silver IC lead arrays (10 pins per side x 4 = 40 visible pins per MCU)
      for (pIdx = 0; pIdx < 10; pIdx++) {
        var off = -0.135 + (pIdx / 9) * 0.27;
        // Top & bottom edges
        qfpPins.push({ x: qx + off, y: 0.06 + 0.205, z: zFront + 0.016, sx: 0.013, sy: 0.046, sz: 0.028 });
        qfpPins.push({ x: qx + off, y: 0.06 - 0.205, z: zFront + 0.016, sx: 0.013, sy: 0.046, sz: 0.028 });
        // Left & right edges
        qfpPins.push({ x: qx - 0.205, y: 0.06 + off, z: zFront + 0.016, sx: 0.046, sy: 0.013, sz: 0.028 });
        qfpPins.push({ x: qx + 0.205, y: 0.06 + off, z: zFront + 0.016, sx: 0.046, sy: 0.013, sz: 0.028 });
      }
    }

    // --- 3 Reinforced Light-Gray SOIC-16 Digital Isolator ICs straddling the HV Isolation Line ---
    var isoBodies = [];
    var isoYs = [-0.22, 0.04, 0.28];
    for (var ii = 0; ii < isoYs.length; ii++) {
      var iy = isoYs[ii];
      isoBodies.push({ x: 0.25, y: iy, z: zFront + 0.020, sx: 0.22, sy: 0.15, sz: 0.036 });
      for (pIdx = 0; pIdx < 6; pIdx++) {
        var py = iy - 0.055 + (pIdx / 5) * 0.11;
        qfpPins.push({ x: 0.25 - 0.13, y: py, z: zFront + 0.012, sx: 0.042, sy: 0.011, sz: 0.020 });
        qfpPins.push({ x: 0.25 + 0.13, y: py, z: zFront + 0.012, sx: 0.042, sy: 0.011, sz: 0.020 });
      }
    }
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.icLight, isoBodies));

    // --- Auxiliary SOIC-8 Op-Amps, PMBus EEPROM, Metallic Quartz Crystals & Standby Bias Inductor ---
    var auxIcs = [
      { x: -1.62, y:  0.16, z: zFront + 0.018, sx: 0.14, sy: 0.10, sz: 0.032 },
      { x: -0.44, y:  0.18, z: zFront + 0.018, sx: 0.14, sy: 0.10, sz: 0.032 },
      { x: -0.44, y: -0.14, z: zFront + 0.018, sx: 0.14, sy: 0.10, sz: 0.032 },
      { x:  0.70, y: -0.18, z: zFront + 0.018, sx: 0.14, sy: 0.10, sz: 0.032 },
      { x:  1.72, y:  0.14, z: zFront + 0.018, sx: 0.16, sy: 0.12, sz: 0.034 },
      { x:  1.72, y: -0.16, z: zFront + 0.018, sx: 0.14, sy: 0.10, sz: 0.032 },
      // Back-side (-Z) gate-conditioning ICs
      { x: -0.95, y:  0.04, z: zBack - 0.018, sx: 0.20, sy: 0.16, sz: 0.032 },
      { x:  1.05, y:  0.04, z: zBack - 0.018, sx: 0.20, sy: 0.16, sz: 0.032 }
    ];
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.icBody, auxIcs));

    // Metallic SMD Quartz Crystal Oscillators next to each MCU
    var xtals = [
      { x: -1.05, y: -0.25, z: zFront + 0.016, sx: 0.12, sy: 0.068, sz: 0.028 },
      { x:  1.15, y: -0.25, z: zFront + 0.016, sx: 0.12, sy: 0.068, sz: 0.028 }
    ];
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.stainless, xtals));

    // Miniature yellow-taped auxiliary standby bias transformer on far-left primary end
    group.add(makeBoxMesh(0.22, 0.24, 0.075, MAT.xCapYellow, -1.88, -0.12, zFront + 0.038));
    group.add(makeBoxMesh(0.24, 0.055, 0.082, MAT.ferrite, -1.88,  0.00, zFront + 0.040));
    group.add(makeBoxMesh(0.24, 0.055, 0.082, MAT.ferrite, -1.88, -0.24, zFront + 0.040));

    // --- 76 Tiny SMD MLCC Capacitors & Chip Resistors scattered cleanly across Front & Back ---
    var smdMlcc = [];
    var smdRes = [];
    var smdEndCaps = [];

    function pushVertSmd(targetBodies, x, y, faceSign, len, w, h, horizontal) {
      var zc = faceSign * (zFront + h * 0.5);
      if (horizontal) {
        var capL = len * 0.24;
        var bL = len - capL * 2;
        targetBodies.push({ x: x, y: y, z: zc, sx: bL, sy: w, sz: h });
        smdEndCaps.push({ x: x - (bL + capL) * 0.5, y: y, z: zc, sx: capL, sy: w * 1.05, sz: h * 1.05 });
        smdEndCaps.push({ x: x + (bL + capL) * 0.5, y: y, z: zc, sx: capL, sy: w * 1.05, sz: h * 1.05 });
      } else {
        var capH = len * 0.24;
        var bH = len - capH * 2;
        targetBodies.push({ x: x, y: y, z: zc, sx: w, sy: bH, sz: h });
        smdEndCaps.push({ x: x, y: y - (bH + capH) * 0.5, z: zc, sx: w * 1.05, sy: capH, sz: h * 1.05 });
        smdEndCaps.push({ x: x, y: y + (bH + capH) * 0.5, z: zc, sx: w * 1.05, sy: capH, sz: h * 1.05 });
      }
    }

    // Front face (+Z) dense SMD decoupling & divider arrays
    var smdCols = [
      -1.66, -1.52, -1.40, -0.70, -0.58, -0.26, -0.14, -0.02,
       0.52,  0.64,  0.76,  1.48,  1.60,  1.88,  1.98
    ];
    for (var sc = 0; sc < smdCols.length; sc++) {
      var cx = smdCols[sc];
      pushVertSmd(sc % 2 === 0 ? smdMlcc : smdRes, cx,  0.32, 1, 0.072, 0.036, 0.022, true);
      pushVertSmd(sc % 2 === 1 ? smdMlcc : smdRes, cx, -0.02, 1, 0.068, 0.034, 0.020, false);
      pushVertSmd(sc % 3 === 0 ? smdRes : smdMlcc, cx, -0.32, 1, 0.072, 0.036, 0.022, true);
      // Sparse back-side (-Z) bypass SMDs
      if (sc % 2 === 0) {
        pushVertSmd(smdMlcc, cx,  0.22, -1, 0.070, 0.035, 0.020, true);
        pushVertSmd(smdRes,  cx, -0.22, -1, 0.070, 0.035, 0.020, true);
      }
    }

    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.solder, qfpPins));
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.mlccBody, smdMlcc));
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.smdResBody, smdRes));
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.solder, smdEndCaps));

    return group;
  }

  // ===========================================================================
  // 10. CONN: Rear Blind-Mate High-Current Power Blades & Gold-Finger Edge Tongue
  // ===========================================================================
  function buildRearConnector() {
    var group = new THREE.Group();
    group.name = 'Rear_BlindMate_Blade_And_GoldFinger_Connector';
    group.position.set(4.51, 0, 0);

    // Rear interface carrier PCB: local x = -0.49 .. +0.07 (world +4.02 .. +4.58)
    var carrierGrp = new THREE.Group();
    carrierGrp.position.set(-0.21, 0, 0);
    addPcbDeck(carrierGrp, 0.56, 2.08);
    group.add(carrierGrp);

    // Heavy copper power feed planes on rear interface PCB
    var feedPours = [
      { x: -0.22, y: PCB_Y1 + 0.004, z: -0.76, sx: 0.48, sy: 0.008, sz: 0.28 },
      { x: -0.22, y: PCB_Y1 + 0.004, z: -0.46, sx: 0.48, sy: 0.008, sz: 0.28 },
      { x: -0.22, y: PCB_Y1 + 0.004, z:  0.63, sx: 0.46, sy: 0.008, sz: 0.52 }
    ];
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.copper, feedPours));

    // --- Central Gold-Finger Management / PMBus PCB Edge Tongue (x = +0.05 .. +0.47) ---
    group.add(makeBoxMesh(0.42, 0.062, 0.48, MAT.pcbGreen, 0.26, PCB_Y1 - 0.032, 0));

    // 14 Crisp Gold-Plated Edge Fingers on TOP & 14 on BOTTOM + copper fan-out traces
    var goldFingers = [];
    var fingerTraces = [];
    for (var gf = 0; gf < 14; gf++) {
      var fz = -0.208 + (gf / 13) * 0.416;
      // Shorter early-break sense fingers on pins 0 & 13
      var fLen = gf === 0 || gf === 13 ? 0.28 : 0.34;
      var fx = 0.27 + (0.34 - fLen) * 0.5;
      goldFingers.push({ x: fx, y: PCB_Y1 + 0.003, z: fz, sx: fLen, sy: 0.006, sz: 0.018 });
      goldFingers.push({ x: fx, y: PCB_Y0 + 0.005, z: fz, sx: fLen, sy: 0.006, sz: 0.018 });
      fingerTraces.push({ x: -0.14, y: PCB_Y1 + 0.003, z: fz, sx: 0.46, sy: 0.005, sz: 0.012 });
    }
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.gold, goldFingers));
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.copper, fingerTraces));

    // --- High-Current 50V DC Blind-Mate Busbar Blades (-Z Bay: z = -0.92 .. -0.34) ---
    // Molded protective shroud housing + isolating partition walls
    group.add(makeBoxMesh(0.46, 0.14, 0.60, MAT.bobbin, 0.04, PCB_Y1 + 0.07, -0.63));
    group.add(makeBoxMesh(0.46, 0.72, 0.045, MAT.bobbin, 0.04, PCB_Y1 + 0.36, -0.91));
    group.add(makeBoxMesh(0.46, 0.72, 0.045, MAT.bobbin, 0.04, PCB_Y1 + 0.36, -0.63));
    group.add(makeBoxMesh(0.46, 0.72, 0.045, MAT.bobbin, 0.04, PCB_Y1 + 0.36, -0.35));

    // Twin High-Current Laminated Gold-Plated Copper DC Output Blades (+50V and RTN)
    var dcBladeZs = [-0.77, -0.49];
    var dcCopperParts = [];
    var dcGoldTips = [];
    for (var di = 0; di < dcBladeZs.length; di++) {
      var bz = dcBladeZs[di];
      // Twin parallel copper busbar leaves per pole (reaches out to local x = +0.49 => world +5.00!)
      for (var leaf = -1; leaf <= 1; leaf += 2) {
        var lz = bz + leaf * 0.036;
        // Copper root body anchored into PCB
        dcCopperParts.push({ x: -0.06, y: PCB_Y1 + 0.34, z: lz, sx: 0.64, sy: 0.48, sz: 0.028 });
        dcCopperParts.push({ x: -0.26, y: PCB_Y1 + 0.08, z: lz, sx: 0.24, sy: 0.16, sz: 0.028 });
        // Gleaming gold-plated blind-mate contact blade tip
        dcGoldTips.push({ x: 0.365, y: PCB_Y1 + 0.34, z: lz, sx: 0.25, sy: 0.46, sz: 0.030 });
      }
    }
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.copper, dcCopperParts));
    addIfNonNull(group, buildInstanced(GEO_BOX, MAT.gold, dcGoldTips));

    // --- AC Input High-Voltage Blades (+Z Bay: z = +0.34 .. +0.92: Line, Neutral, Early-Mate PE) ---
    group.add(makeBoxMesh(0.48, 0.14, 0.60, MAT.bobbin, 0.05, PCB_Y1 + 0.07, 0.63));
    var acWallZs = [0.35, 0.54, 0.72, 0.91];
    for (var aw = 0; aw < acWallZs.length; aw++) {
      group.add(makeBoxMesh(0.50, 0.68, 0.038, MAT.bobbin, 0.06, PCB_Y1 + 0.34, acWallZs[aw]));
    }
    // 3 AC HV blades (center PE ground extends further for safety early-mate-last-break)
    var acBladeSpecs = [
      { z: 0.445, tipX: 0.42 },
      { z: 0.630, tipX: 0.47 }, // PE protective earth longest
      { z: 0.815, tipX: 0.42 }
    ];
    for (var ab = 0; ab < acBladeSpecs.length; ab++) {
      var spec = acBladeSpecs[ab];
      var bLen = spec.tipX - (-0.28);
      group.add(makeBoxMesh(bLen, 0.38, 0.036, MAT.brass, -0.28 + bLen * 0.5, PCB_Y1 + 0.32, spec.z));
      group.add(makeBoxMesh(0.14, 0.36, 0.039, MAT.gold, spec.tipX - 0.07, PCB_Y1 + 0.32, spec.z));
    }

    // --- Two Chamfered Stainless-Steel Blind-Mate Alignment Guide Pins ---
    for (var gp = -1; gp <= 1; gp += 2) {
      var gz = gp * 0.98;
      var pinShaft = enableShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.36, 12), MAT.stainless));
      pinShaft.rotation.z = -Math.PI * 0.5;
      pinShaft.position.set(0.18, -0.10, gz);
      group.add(pinShaft);

      var pinTip = enableShadows(new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.11, 12), MAT.stainless));
      pinTip.rotation.z = -Math.PI * 0.5;
      pinTip.position.set(0.415, -0.10, gz);
      group.add(pinTip);
    }

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable PSU Module Sub-Assemblies
  // Allowed IDs ONLY: 'emi', 'pfc_l', 'pfc_sw', 'bulk', 'llc_tx', 'sr', 'ctrl', 'fan', 'conn', 'case'
  // Every exploded bounding box at t=1 is strictly disjoint with zero occlusion
  // ===========================================================================
  var parts = [];

  // 1. Enclosure (Bottom Chassis Tray + Front Handle/Bezel, and Separable Top Perforated Lid)
  parts.push({
    id: 'case',
    obj: buildBottomChassis(),
    ex: [0, -1.95, 0]
  });
  parts.push({
    id: 'case',
    obj: buildTopLid(),
    ex: [0, 2.70, 0]
  });

  // 2. Front Twin High-Static-Pressure Server Cooling Fan Assembly
  parts.push({
    id: 'fan',
    obj: buildFrontFans(),
    ex: [-2.85, 0.35, 0]
  });

  // 3. AC Input EMI Filter & Protection Stage
  parts.push({
    id: 'emi',
    obj: buildEmiStage(),
    ex: [-1.85, 0.55, -0.25]
  });

  // 4. Interleaved PFC Boost Inductors (Dual Large Sendust Toroids with Copper Windings)
  parts.push({
    id: 'pfc_l',
    obj: buildPfcInductors(),
    ex: [-1.10, 1.05, 0.25]
  });

  // 5. PFC Switching Stage (SiC/GaN TO-247 Transistors & Multi-Fin Extruded Heatsink)
  parts.push({
    id: 'pfc_sw',
    obj: buildPfcSwitches(),
    ex: [-0.35, 0.55, -0.45]
  });

  // 6. HV DC-Link Bulk Electrolytic Capacitor Row
  parts.push({
    id: 'bulk',
    obj: buildBulkCaps(),
    ex: [0.35, 1.15, 0.20]
  });

  // 7. Planar Magnetic-Core LLC Isolation Transformer & Resonant Tank
  parts.push({
    id: 'llc_tx',
    obj: buildLlcTransformer(),
    ex: [1.05, 0.60, -0.45]
  });

  // 8. 50V Synchronous Rectifier Stage, Secondary Heatsink & Heavy Output Copper Busbars
  parts.push({
    id: 'sr',
    obj: buildSyncRectifier(),
    ex: [1.80, 1.05, 0.20]
  });

  // 9. Vertical Digital Control & PMBus Telemetry Daughterboard
  parts.push({
    id: 'ctrl',
    obj: buildControlBoard(),
    ex: [0.20, -0.30, 2.10]
  });

  // 10. Rear Blind-Mate High-Current Power Blade & Gold-Finger Connector Assembly
  parts.push({
    id: 'conn',
    obj: buildRearConnector(),
    ex: [2.75, 0.35, 0]
  });

  return parts;
};
