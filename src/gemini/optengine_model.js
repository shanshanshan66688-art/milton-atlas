window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

// 4-Channel Silicon Photonics Optical Transmitter Engine - Procedural 3D Exploded Model (Three.js r128 UMD)
window.GEMINI_MODELS.optengine = function (THREE) {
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
  // Designed to remain crisp and legible on both light and dark backgrounds
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness, extra) {
    var cfg = {
      color: hex,
      roughness: roughness,
      metalness: metalness
    };
    if (extra) {
      if (extra.emissive !== undefined) cfg.emissive = extra.emissive;
      if (extra.emissiveIntensity !== undefined) cfg.emissiveIntensity = extra.emissiveIntensity;
      if (extra.transparent !== undefined) cfg.transparent = extra.transparent;
      if (extra.opacity !== undefined) cfg.opacity = extra.opacity;
      if (extra.depthWrite !== undefined) cfg.depthWrite = extra.depthWrite;
    }
    return new THREE.MeshStandardMaterial(cfg);
  }

  var MAT = {
    // Thermoelectric Cooler (TEC)
    tecCeramic: stdMat(0xdcd7cc, 0.46, 0.06),
    tecCeramicRim: stdMat(0xcac4b8, 0.50, 0.08),
    tecPillarP: stdMat(0x5c7fa6, 0.34, 0.58),
    tecPillarN: stdMat(0x63948c, 0.34, 0.58),
    tecCopper: stdMat(0xd48552, 0.28, 0.80),
    tecLeadPos: stdMat(0xd16c5a, 0.46, 0.08),
    tecLeadNeg: stdMat(0x5678a3, 0.46, 0.08),

    // AlN Ceramic Optical Bench Substrate
    subCeramicTop: stdMat(0xc8d2d0, 0.44, 0.06),
    subCeramicCore: stdMat(0xa5b4b1, 0.50, 0.08),
    subCeramicBench: stdMat(0x95a5a4, 0.46, 0.10),
    gold: stdMat(0xe6ba55, 0.22, 0.84),
    goldSoft: stdMat(0xd4a648, 0.28, 0.78),
    copper: stdMat(0xcf804e, 0.28, 0.80),
    solder: stdMat(0xb4c0cc, 0.24, 0.78),
    smdBody: stdMat(0xba885e, 0.44, 0.10),
    smdRes: stdMat(0x5a6878, 0.44, 0.14),
    metalTrim: stdMat(0xa8b4c0, 0.26, 0.82),

    // Silicon Photonics Integrated Circuit (PIC)
    picSilicon: stdMat(0x657d9c, 0.20, 0.70),
    picBox: stdMat(0x9ec0d9, 0.32, 0.22),
    picClad: stdMat(0x7892b0, 0.26, 0.54),
    picTrough: stdMat(0x5b7391, 0.30, 0.52),
    picWaveguide: stdMat(0x46c2d9, 0.18, 0.48, { emissive: 0x103842, emissiveIntensity: 0.35 }),
    picMmi: stdMat(0x5ad4e3, 0.18, 0.52, { emissive: 0x123e48, emissiveIntensity: 0.35 }),
    picMetal: stdMat(0xd49a62, 0.24, 0.80),

    // Electro-Optic Modulator Regions (raised distinct blocks on PIC)
    modBody: stdMat(0xe07b52, 0.28, 0.36, { emissive: 0x2a1008, emissiveIntensity: 0.22 }),
    modElectrode: stdMat(0xefc660, 0.20, 0.86),
    modHeater: stdMat(0xb9689a, 0.30, 0.52),
    modTerm: stdMat(0x6f7f91, 0.36, 0.58),

    // Continuous-Wave (CW) Laser Chips & Micro-Heatsinks
    heatsinkCuW: stdMat(0xc48b64, 0.30, 0.78),
    submountAlN: stdMat(0xdfd9ce, 0.42, 0.08),
    laserInP: stdMat(0x8e9bb5, 0.20, 0.74),
    laserActive: stdMat(0x55d0f0, 0.16, 0.45, { emissive: 0x18485c, emissiveIntensity: 0.45 }),
    laserHR: stdMat(0xd66858, 0.22, 0.62),

    // Coupling Micro-Lenses
    lensGlass: stdMat(0x9ee2f5, 0.08, 0.12, { transparent: true, opacity: 0.78 }),
    lensFrame: stdMat(0x95a8ba, 0.26, 0.76),
    lensMount: stdMat(0xc4ccd4, 0.42, 0.20),

    // Free-Space Optical Isolator Cubes
    isoMagnet: stdMat(0x5c6d80, 0.30, 0.76),
    isoBezel: stdMat(0xb5c2cf, 0.24, 0.82),
    isoGarnet: stdMat(0xa85588, 0.14, 0.30, { emissive: 0x260c1c, emissiveIntensity: 0.25 }),
    isoPolarizer: stdMat(0x82c7be, 0.14, 0.22),

    // Monitor Photodiodes (MPDs)
    pdCarrier: stdMat(0xd6d2c8, 0.44, 0.08),
    pdDie: stdMat(0x6b7496, 0.24, 0.64),
    pdAperture: stdMat(0x3d72b8, 0.12, 0.50, { emissive: 0x0d2240, emissiveIntensity: 0.30 }),

    // Fiber Array Unit (FAU)
    fauVGroove: stdMat(0xb6cad8, 0.24, 0.26),
    fauLidGlass: stdMat(0xbce4f5, 0.10, 0.12, { transparent: true, opacity: 0.56, depthWrite: false }),
    fauEpoxy: stdMat(0xd8b57c, 0.26, 0.10),
    fiberClad: stdMat(0xddebf2, 0.14, 0.20),
    fiberCore: stdMat(0x4de0f5, 0.12, 0.30, { emissive: 0x165564, emissiveIntensity: 0.55 }),
    fiberJacketA: stdMat(0x5ca4c4, 0.38, 0.12),
    fiberJacketB: stdMat(0x7d9ac4, 0.38, 0.12),
    fauBoot: stdMat(0x688094, 0.46, 0.16),

    // Gold Wirebond Arches
    bondGold: stdMat(0xf2c95c, 0.18, 0.88, { emissive: 0x261b04, emissiveIntensity: 0.16 })
  };

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Three.js r128 UMD compatible, zero external deps)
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

  // Self-contained BufferGeometry merger (r128 UMD has no BufferGeometryUtils)
  function mergeGeometries(geos) {
    var totalVerts = 0;
    var converted = [];
    var i, g, ng, posAttr;
    for (i = 0; i < geos.length; i++) {
      g = geos[i];
      if (!g) continue;
      ng = g.index ? g.toNonIndexed() : g;
      if (!ng.getAttribute('normal')) ng.computeVertexNormals();
      posAttr = ng.getAttribute('position');
      if (!posAttr || posAttr.count === 0) continue;
      totalVerts += posAttr.count;
      converted.push({ src: g, geo: ng });
    }

    var positions = new Float32Array(totalVerts * 3);
    var normals = new Float32Array(totalVerts * 3);
    var offset = 0;
    for (i = 0; i < converted.length; i++) {
      var p = converted[i].geo.getAttribute('position');
      var n = converted[i].geo.getAttribute('normal');
      var cnt = p.count;
      for (var v = 0; v < cnt; v++) {
        var idx = offset + v * 3;
        positions[idx] = p.getX(v);
        positions[idx + 1] = p.getY(v);
        positions[idx + 2] = p.getZ(v);
        normals[idx] = n.getX(v);
        normals[idx + 1] = n.getY(v);
        normals[idx + 2] = n.getZ(v);
      }
      offset += cnt * 3;
      if (converted[i].geo !== converted[i].src) {
        converted[i].geo.dispose();
      }
    }

    var merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    return merged;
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

  // Extruded horizontal slab spanning world Y in [yBottom, yBottom + h]
  function createExtrudedSlabGeometry(w, h, d, r, yBottom, opts) {
    opts = opts || {};
    var bevelSize = opts.bevelSize || 0;
    var bevelThickness = opts.bevelThickness || 0;
    var pin1Chamfer = opts.pin1Chamfer || 0;
    var bevelEnabled = bevelSize > 0 && bevelThickness > 0 && h > bevelThickness * 2.1;

    var innerW = bevelEnabled ? w - bevelSize * 2 : w;
    var innerD = bevelEnabled ? d - bevelSize * 2 : d;
    var innerR = Math.max(0, (r || 0) - (bevelEnabled ? bevelSize : 0));
    var innerChamfer = pin1Chamfer > 0 ? Math.max(0.01, pin1Chamfer - (bevelEnabled ? bevelSize : 0)) : 0;
    var depth = bevelEnabled ? h - bevelThickness * 2 : h;

    var shape = createRoundedRectShape(innerW, innerD, innerR, innerChamfer);
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: bevelEnabled,
      bevelThickness: bevelEnabled ? bevelThickness : 0,
      bevelSize: bevelEnabled ? bevelSize : 0,
      bevelSegments: bevelEnabled ? 2 : 0,
      curveSegments: opts.curveSegments || 5
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBottom + (bevelEnabled ? bevelThickness : 0), 0);
    return geo;
  }

  // Vertical plate facing along X-axis with a true circular optical aperture bore
  function createAperturePlateGeometry(wZ, hY, thicknessX, holeRadius, cornerR) {
    var shape = createRoundedRectShape(wZ, hY, cornerR || 0.025, 0);
    var hole = new THREE.Path();
    hole.absarc(0, 0, holeRadius, 0, Math.PI * 2, true);
    shape.holes.push(hole);

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: thicknessX,
      bevelEnabled: false,
      curveSegments: 14
    });
    geo.translate(0, 0, -thicknessX * 0.5);
    geo.rotateY(Math.PI * 0.5);
    return geo;
  }

  // Sculpted biconvex aspheric optical micro-lens (optical axis aligned with world X)
  function createBiconvexLensGeometry(radius, halfThick, radialSegs, profileSegs) {
    var n = profileSegs || 6;
    var edgeHalf = halfThick * 0.22;
    var bulge = halfThick - edgeHalf;
    var pts = [];
    var k, s, r, y;

    // Bottom convex dome: bottom apex -> rim (outward normals in LatheGeometry)
    for (k = 0; k <= n; k++) {
      s = k / n;
      r = Math.max(0.0005, radius * s);
      y = -edgeHalf - bulge * Math.sqrt(Math.max(0, 1 - s * s * 0.92));
      pts.push(new THREE.Vector2(r, y));
    }
    // Cylindrical optical rim -> top convex dome -> top apex
    for (k = n; k >= 0; k--) {
      s = k / n;
      r = Math.max(0.0005, radius * s);
      y = edgeHalf + bulge * Math.sqrt(Math.max(0, 1 - s * s * 0.92));
      pts.push(new THREE.Vector2(r, y));
    }

    var geo = new THREE.LatheGeometry(pts, radialSegs || 16);
    geo.rotateZ(-Math.PI * 0.5);
    return geo;
  }

  // Plano-convex optical lenslet dome pointing along dirX (-1 or +1)
  function createLensletDomeGeometry(radius, domeH, dirX, radialSegs, profileSegs) {
    var n = profileSegs || 5;
    var pts = [];
    for (var k = n; k >= 0; k--) {
      var s = k / n;
      var r = Math.max(0.0005, radius * s);
      var y = domeH * Math.sqrt(Math.max(0, 1 - s * s * 0.94));
      pts.push(new THREE.Vector2(r, y));
    }
    var geo = new THREE.LatheGeometry(pts, radialSegs || 14);
    geo.rotateZ(dirX >= 0 ? -Math.PI * 0.5 : Math.PI * 0.5);
    return geo;
  }

  // Crisp flat-shaded rectangular silicon waveguide ribbon swept along XZ polyline
  function createWaveguideRibbonGeometry(pts2D, width, height, yBottom) {
    var n = pts2D.length;
    var hw = width * 0.5;
    var y0 = yBottom;
    var y1 = yBottom + height;

    var leftPts = [];
    var rightPts = [];
    var i, tx, tz, len, rx, rz;
    for (i = 0; i < n; i++) {
      if (i === 0) {
        tx = pts2D[1].x - pts2D[0].x;
        tz = pts2D[1].z - pts2D[0].z;
      } else if (i === n - 1) {
        tx = pts2D[n - 1].x - pts2D[n - 2].x;
        tz = pts2D[n - 1].z - pts2D[n - 2].z;
      } else {
        tx = pts2D[i + 1].x - pts2D[i - 1].x;
        tz = pts2D[i + 1].z - pts2D[i - 1].z;
      }
      len = Math.sqrt(tx * tx + tz * tz) || 1;
      tx /= len;
      tz /= len;
      // Right-hand normal R = T x Up = (-tz, 0, tx)
      rx = -tz;
      rz = tx;
      leftPts.push({ x: pts2D[i].x - rx * hw, z: pts2D[i].z - rz * hw });
      rightPts.push({ x: pts2D[i].x + rx * hw, z: pts2D[i].z + rz * hw });
    }

    var verts = [];
    var norms = [];
    function pushQuad(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz) {
      var ux = bx - ax, uy = by - ay, uz = bz - az;
      var vx = cx - ax, vy = cy - ay, vz = cz - az;
      var nx = uy * vz - uz * vy;
      var ny = uz * vx - ux * vz;
      var nz = ux * vy - uy * vx;
      var nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      nx /= nl; ny /= nl; nz /= nl;

      verts.push(
        ax, ay, az, bx, by, bz, cx, cy, cz,
        ax, ay, az, cx, cy, cz, dx, dy, dz
      );
      for (var t = 0; t < 6; t++) {
        norms.push(nx, ny, nz);
      }
    }

    for (i = 0; i < n - 1; i++) {
      var l0 = leftPts[i], r0 = rightPts[i];
      var l1 = leftPts[i + 1], r1 = rightPts[i + 1];
      // Top (+Y)
      pushQuad(l0.x, y1, l0.z, r0.x, y1, r0.z, r1.x, y1, r1.z, l1.x, y1, l1.z);
      // Bottom (-Y)
      pushQuad(l0.x, y0, l0.z, l1.x, y0, l1.z, r1.x, y0, r1.z, r0.x, y0, r0.z);
      // Right side (+R)
      pushQuad(r0.x, y0, r0.z, r1.x, y0, r1.z, r1.x, y1, r1.z, r0.x, y1, r0.z);
      // Left side (-R)
      pushQuad(l1.x, y0, l1.z, l0.x, y0, l0.z, l0.x, y1, l0.z, l1.x, y1, l1.z);
    }

    // Start cap (-T) & End cap (+T)
    pushQuad(
      leftPts[0].x, y0, leftPts[0].z,
      rightPts[0].x, y0, rightPts[0].z,
      rightPts[0].x, y1, rightPts[0].z,
      leftPts[0].x, y1, leftPts[0].z
    );
    var last = n - 1;
    pushQuad(
      rightPts[last].x, y0, rightPts[last].z,
      leftPts[last].x, y0, leftPts[last].z,
      leftPts[last].x, y1, leftPts[last].z,
      rightPts[last].x, y1, rightPts[last].z
    );

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(norms, 3));
    return geo;
  }

  // Smooth C1 cubic Hermite S-bend polyline from (x0, z0) to (x1, z1)
  function sampleSBend(x0, z0, x1, z1, segs) {
    var pts = [];
    for (var i = 0; i <= segs; i++) {
      var s = i / segs;
      var h = 3 * s * s - 2 * s * s * s;
      pts.push({ x: x0 + (x1 - x0) * s, z: z0 + (z1 - z0) * h });
    }
    return pts;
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
  // Master Parametric Layout (overall assembled X in [-4.75, +4.85] = 9.60 units)
  // Top surface of AlN Ceramic Substrate sits cleanly at y = 0.000
  // Optical beam axis runs horizontally along +X at y = OPT_Y = 0.360
  // ---------------------------------------------------------------------------
  var OPT_Y = 0.360;
  var CH_ZS = [-1.05, -0.35, 0.35, 1.05];
  var CH_ZFAN = [-0.66, -0.22, 0.22, 0.66];
  var FAU_ZS = [-1.12, -0.80, -0.48, -0.16, 0.16, 0.48, 0.80, 1.12];

  // Substrate & TEC bounds
  var SUB_X0 = -4.75;
  var SUB_X1 = 2.35;
  var SUB_W = SUB_X1 - SUB_X0; // 7.10
  var SUB_CX = (SUB_X0 + SUB_X1) * 0.5; // -1.20
  var SUB_D = 4.90;
  var SUB_H = 0.260; // y in [-0.260, 0.000]

  var TEC_W = 6.50;
  var TEC_D = 4.30;
  var TEC_CX = SUB_CX;

  // Optical bench stations along X
  var PD_X = -4.08;
  var LASER_X = -3.10;
  var LENS1_X = -2.30;
  var ISO_X = -1.74;
  var LENS2_X = -1.18;

  var PIC_X0 = -0.92;
  var PIC_X1 = 2.28;
  var PIC_W = PIC_X1 - PIC_X0; // 3.20
  var PIC_CX = (PIC_X0 + PIC_X1) * 0.5; // +0.68
  var PIC_D = 3.32;

  var MOD_CX = 0.62;
  var MOD_W = 1.54;
  var MOD_D = 0.44;

  var FAU_X0 = 2.32;
  var FAU_X1 = 4.85;

  // Shared wirebond landing coordinates (exact pad-to-pad registration across PIC, PD, Laser & Substrate)
  var PIC_BOND_XS = [
    -0.56, -0.44, -0.32, -0.20,
     0.06,  0.18,  0.30,  0.42,
     0.68,  0.80,  0.92,  1.04,
     1.30,  1.42,  1.54,  1.66
  ];
  var PIC_PAD_Z = 1.52;
  var SUB_PIC_PAD_Z = 1.96;

  var PD_PAD_X = -4.24;
  var SUB_PD_PAD_X = -4.57;
  var PD_WIRE_DZ = [-0.11, 0.11];

  var LASER_PAD_X = -3.44;
  var SUB_LASER_PAD_X = -3.68;
  var LASER_WIRE_DZ = [-0.175, 0.175];

  // Shared unit geometries for InstancedMesh reuse
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_UNIT_CYL = new THREE.CylinderGeometry(1, 1, 1, 10);
  var GEO_BOND_BALL = new THREE.SphereGeometry(0.019, 6, 4);

  // ===========================================================================
  // 1. TEC: Thermoelectric Cooler (Top & Bottom AlN Plates + 96 P/N Pillars)
  // Supports internal 3-tier vertical separation via obj.userData.onExplode(t)
  // ===========================================================================
  function buildTec() {
    var group = new THREE.Group();
    group.name = 'Thermoelectric_Cooler_TEC';
    group.position.set(TEC_CX, 0, 0);

    var bottomPlateGrp = new THREE.Group();
    var pillarCoreGrp = new THREE.Group();
    var topPlateGrp = new THREE.Group();
    group.add(bottomPlateGrp);
    group.add(pillarCoreGrp);
    group.add(topPlateGrp);

    // Bottom AlN ceramic plate: y in [-0.940, -0.820]
    bottomPlateGrp.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(TEC_W, 0.120, TEC_D, 0.10, -0.940, {
        bevelSize: 0.014, bevelThickness: 0.012
      }),
      MAT.tecCeramic
    )));
    // Bottom solderable metallization baseplate: y in [-0.948, -0.940]
    bottomPlateGrp.add(makeBoxMesh(TEC_W - 0.28, 0.008, TEC_D - 0.28, MAT.solder, 0, -0.944, 0));

    // Top AlN ceramic plate: y in [-0.400, -0.280]
    topPlateGrp.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(TEC_W, 0.120, TEC_D, 0.10, -0.400, {
        bevelSize: 0.014, bevelThickness: 0.012
      }),
      MAT.tecCeramic
    )));
    // Top thermal interface metallization islands contacting substrate bottom: y in [-0.280, -0.266]
    var topMetaPads = [
      { x: -1.65, y: -0.273, z: 0, sx: 2.85, sy: 0.014, sz: TEC_D - 0.34 },
      { x:  1.65, y: -0.273, z: 0, sx: 2.85, sy: 0.014, sz: TEC_D - 0.34 }
    ];
    topPlateGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.solder, topMetaPads));

    // 12 x 8 = 96 alternating P-type and N-type Bi2Te3 semiconductor thermoelement pillars
    var NX = 12;
    var NZ = 8;
    var spanX = TEC_W - 0.72;
    var spanZ = TEC_D - 0.68;
    var pitchX = spanX / (NX - 1);
    var pitchZ = spanZ / (NZ - 1);
    var xStart = -spanX * 0.5;
    var zStart = -spanZ * 0.5;

    var pPillars = [];
    var nPillars = [];
    var pillarCaps = [];
    var botBridges = [];
    var topBridges = [];

    var pillarW = 0.255;
    var pillarD = 0.255;
    var pillarH = 0.342;
    var pillarMidY = -0.610; // spans [-0.781, -0.439]

    for (var ix = 0; ix < NX; ix++) {
      var px = xStart + ix * pitchX;
      for (var iz = 0; iz < NZ; iz++) {
        var pz = zStart + iz * pitchZ;
        var isP = ((ix + iz) % 2) === 0;
        (isP ? pPillars : nPillars).push({
          x: px, y: pillarMidY, z: pz, sx: pillarW, sy: pillarH, sz: pillarD
        });
        // Bottom & top solder fillets bonded to each pillar end
        pillarCaps.push({ x: px, y: -0.784, z: pz, sx: pillarW * 1.04, sy: 0.008, sz: pillarD * 1.04 });
        pillarCaps.push({ x: px, y: -0.436, z: pz, sx: pillarW * 1.04, sy: 0.008, sz: pillarD * 1.04 });
      }
    }

    // Bottom alternating copper interconnect bridges linking pairs along X (even columns)
    for (var bx = 0; bx < NX; bx += 2) {
      var midX = xStart + (bx + 0.5) * pitchX;
      for (var bz = 0; bz < NZ; bz++) {
        botBridges.push({
          x: midX, y: -0.804, z: zStart + bz * pitchZ,
          sx: pitchX + pillarW * 0.92, sy: 0.032, sz: pillarD * 0.94
        });
      }
    }

    // Top alternating copper interconnect bridges (offset to form authentic serpentine electrical circuit)
    for (var tx = 1; tx < NX - 1; tx += 2) {
      var tMidX = xStart + (tx + 0.5) * pitchX;
      for (var tz = 0; tz < NZ; tz++) {
        topBridges.push({
          x: tMidX, y: -0.416, z: zStart + tz * pitchZ,
          sx: pitchX + pillarW * 0.92, sy: 0.032, sz: pillarD * 0.94
        });
      }
    }
    // End-turn copper bridges along Z on left & right columns
    for (var ez = 0; ez < NZ; ez += 2) {
      var eMidZ = zStart + (ez + 0.5) * pitchZ;
      topBridges.push({
        x: xStart, y: -0.416, z: eMidZ,
        sx: pillarW * 0.94, sy: 0.032, sz: pitchZ + pillarD * 0.92
      });
      topBridges.push({
        x: xStart + (NX - 1) * pitchX, y: -0.416, z: eMidZ,
        sx: pillarW * 0.94, sy: 0.032, sz: pitchZ + pillarD * 0.92
      });
    }

    pillarCoreGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.tecPillarP, pPillars));
    pillarCoreGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.tecPillarN, nPillars));
    pillarCoreGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.solder, pillarCaps));
    bottomPlateGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.tecCopper, botBridges));
    topPlateGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.tecCopper, topBridges));

    // Positive & Negative DC Power Lead Terminals exiting rear (-Z) edge of bottom ceramic plate
    var leadDefs = [
      { x: -2.70, mat: MAT.tecLeadPos },
      { x: -2.18, mat: MAT.tecLeadNeg }
    ];
    for (var li = 0; li < leadDefs.length; li++) {
      var lx = leadDefs[li].x;
      // Solder pad on bottom plate flange
      bottomPlateGrp.add(makeBoxMesh(0.24, 0.028, 0.22, MAT.tecCopper, lx, -0.806, -TEC_D * 0.5 + 0.14));
      // Strain-relief insulated sleeve exiting along -Z
      var sleeve = enableShadows(new THREE.Mesh(
        new THREE.CylinderGeometry(0.052, 0.052, 0.30, 10),
        leadDefs[li].mat
      ));
      sleeve.rotation.x = Math.PI * 0.5;
      sleeve.position.set(lx, -0.855, -TEC_D * 0.5 - 0.14);
      bottomPlateGrp.add(sleeve);
      // Exposed tinned copper terminal pin
      var pin = enableShadows(new THREE.Mesh(
        new THREE.CylinderGeometry(0.024, 0.024, 0.14, 8),
        MAT.solder
      ));
      pin.rotation.x = Math.PI * 0.5;
      pin.position.set(lx, -0.855, -TEC_D * 0.5 - 0.34);
      bottomPlateGrp.add(pin);
    }

    // Smooth internal 3-tier separation of ceramic plates around the Bi2Te3 pillar matrix
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      topPlateGrp.position.y = 0.24 * u;
      bottomPlateGrp.position.y = -0.24 * u;
    };

    return group;
  }

  // ===========================================================================
  // 2. SUBSTRATE: Multi-Layer AlN Ceramic Optical Bench + RF CPW Traces + SMDs
  // ===========================================================================
  function buildSubstrate() {
    var group = new THREE.Group();
    group.name = 'AlN_Ceramic_Substrate';

    var subR = 0.12;
    var pin1Ch = 0.28;

    // 3-tier co-fired AlN ceramic lamination stack: y in [-0.260, 0.000]
    var botLayer = enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W, 0.068, SUB_D, subR, -0.260, {
        bevelSize: 0.008, bevelThickness: 0.006, pin1Chamfer: pin1Ch
      }),
      MAT.subCeramicTop
    ));
    botLayer.position.x = SUB_CX;
    group.add(botLayer);

    var midCore = enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W - 0.012, 0.118, SUB_D - 0.012, subR - 0.006, -0.192, {
        pin1Chamfer: pin1Ch - 0.006
      }),
      MAT.subCeramicCore
    ));
    midCore.position.x = SUB_CX;
    group.add(midCore);

    // Embedded internal ground-plane metallization bands visible on ceramic edges
    var midGnd1 = enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W - 0.004, 0.007, SUB_D - 0.004, subR - 0.002, -0.168, {
        pin1Chamfer: pin1Ch - 0.002
      }),
      MAT.copper
    ));
    midGnd1.position.x = SUB_CX;
    group.add(midGnd1);

    var midGnd2 = enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W - 0.004, 0.007, SUB_D - 0.004, subR - 0.002, -0.098, {
        pin1Chamfer: pin1Ch - 0.002
      }),
      MAT.copper
    ));
    midGnd2.position.x = SUB_CX;
    group.add(midGnd2);

    var topLayer = enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W, 0.074, SUB_D, subR, -0.074, {
        bevelSize: 0.008, bevelThickness: 0.006, pin1Chamfer: pin1Ch
      }),
      MAT.subCeramicTop
    ));
    topLayer.position.x = SUB_CX;
    group.add(topLayer);

    // Bottom LGA gold contact pad matrix: y in [-0.263, -0.260]
    var lgaPads = [];
    for (var lx = 0; lx < 14; lx++) {
      var ux = SUB_X0 + 0.42 + (lx / 13) * (SUB_W - 0.84);
      for (var lz = 0; lz < 9; lz++) {
        var uz = -2.02 + (lz / 8) * 4.04;
        lgaPads.push({ x: ux, y: -0.2615, z: uz, sx: 0.24, sy: 0.003, sz: 0.24 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.goldSoft, lgaPads));

    // --- Top Surface Metallization Pads, RF Coplanar Waveguides & Optical Bench ---
    var goldPads = [];
    var traceBoxes = [];
    var viaCyls = [];
    var benchPads = [];

    // 1. Central PIC thermal/ground die-attach metallization pad (revealed when PIC lifts)
    benchPads.push({ x: PIC_CX, y: 0.003, z: 0, sx: PIC_W - 0.08, sy: 0.006, sz: PIC_D - 0.08 });
    // Thermal via array underneath the PIC footprint
    for (var vx = -4; vx <= 4; vx++) {
      for (var vz = -4; vz <= 4; vz++) {
        viaCyls.push({ x: PIC_CX + vx * 0.30, y: 0.0045, z: vz * 0.32, sx: 0.036, sy: 0.005, sz: 0.036 });
      }
    }

    // 2. Optical bench metallized solder landing pads under PD, Laser, Lens1, Isolator & MLA
    for (var c = 0; c < CH_ZS.length; c++) {
      var cz = CH_ZS[c];
      benchPads.push({ x: PD_X, y: 0.003, z: cz, sx: 0.52, sy: 0.006, sz: 0.50 });
      benchPads.push({ x: LASER_X, y: 0.003, z: cz, sx: 0.88, sy: 0.006, sz: 0.54 });
      benchPads.push({ x: LENS1_X, y: 0.003, z: cz, sx: 0.30, sy: 0.006, sz: 0.48 });
      benchPads.push({ x: ISO_X, y: 0.003, z: cz, sx: 0.48, sy: 0.006, sz: 0.50 });

      // PD rear wirebond landing pads + edge bias traces
      for (var pwi = 0; pwi < PD_WIRE_DZ.length; pwi++) {
        var pdz = cz + PD_WIRE_DZ[pwi];
        goldPads.push({ x: SUB_PD_PAD_X, y: 0.004, z: pdz, sx: 0.11, sy: 0.008, sz: 0.075 });
        traceBoxes.push({ x: SUB_PD_PAD_X - 0.07, y: 0.003, z: pdz, sx: 0.12, sy: 0.005, sz: 0.028 });
      }

      // Laser submount wirebond landing pads + bias routing rails
      for (var lwi = 0; lwi < LASER_WIRE_DZ.length; lwi++) {
        var ldz = cz + LASER_WIRE_DZ[lwi];
        goldPads.push({ x: SUB_LASER_PAD_X, y: 0.004, z: ldz, sx: 0.095, sy: 0.008, sz: 0.075 });
      }
    }
    // Stage-2 MLA ceramic end-foot pads
    benchPads.push({ x: LENS2_X, y: 0.003, z: -1.44, sx: 0.26, sy: 0.006, sz: 0.32 });
    benchPads.push({ x: LENS2_X, y: 0.003, z:  1.44, sx: 0.26, sy: 0.006, sz: 0.32 });

    // Vertical laser DC bias feeder bus running cleanly in the gap at x = -3.68 out to N/S rails
    traceBoxes.push({ x: -3.68, y: 0.0025, z: -1.62, sx: 0.042, sy: 0.005, sz: 1.05 });
    traceBoxes.push({ x: -3.68, y: 0.0025, z:  1.62, sx: 0.042, sy: 0.005, sz: 1.05 });

    // 3. North (-Z) & South (+Z) High-Speed RF Coplanar Waveguide (CPW) Lines & Gold Bond Pads
    for (var side = -1; side <= 1; side += 2) {
      // Longitudinal ground-shield rail flanking PIC edge
      traceBoxes.push({ x: PIC_CX, y: 0.003, z: side * 1.78, sx: PIC_W - 0.10, sy: 0.005, sz: 0.045 });

      for (var bi = 0; bi < PIC_BOND_XS.length; bi++) {
        var bx = PIC_BOND_XS[bi];
        // Exact wirebond landing pad at z = side * 1.96
        goldPads.push({ x: bx, y: 0.004, z: side * SUB_PIC_PAD_Z, sx: 0.072, sy: 0.008, sz: 0.115 });
        // CPW transmission line running outward to perimeter edge finger
        traceBoxes.push({ x: bx, y: 0.0035, z: side * 2.15, sx: 0.036, sy: 0.006, sz: 0.32 });
        // Edge RF I/O contact finger at z = side * 2.34
        goldPads.push({ x: bx, y: 0.004, z: side * 2.34, sx: 0.076, sy: 0.008, sz: 0.135 });
      }

      // Ground via-stitching fences separating the 4 RF channel groups
      var fenceXs = [-0.70, -0.07, 0.55, 1.17, 1.80];
      for (var fi = 0; fi < fenceXs.length; fi++) {
        traceBoxes.push({ x: fenceXs[fi], y: 0.003, z: side * 2.14, sx: 0.075, sy: 0.005, sz: 0.50 });
        for (var gv = 0; gv < 4; gv++) {
          viaCyls.push({
            x: fenceXs[fi], y: 0.005, z: side * (1.92 + gv * 0.145),
            sx: 0.024, sy: 0.006, sz: 0.024
          });
        }
      }

      // Left-wing DC power / bias bus traces along North & South margins for Lasers & PDs
      for (var di = 0; di < 6; di++) {
        var dcx = -4.25 + di * 0.54;
        goldPads.push({ x: dcx, y: 0.004, z: side * 2.30, sx: 0.18, sy: 0.008, sz: 0.16 });
        traceBoxes.push({ x: dcx, y: 0.003, z: side * 2.02, sx: 0.048, sy: 0.005, sz: 0.44 });
      }
    }

    // Perimeter ceramic frame alignment accent rails
    traceBoxes.push({ x: SUB_X0 + 0.08, y: 0.003, z: 0, sx: 0.036, sy: 0.005, sz: SUB_D - 0.46 });
    traceBoxes.push({ x: SUB_X1 - 0.06, y: 0.003, z: 0, sx: 0.036, sy: 0.005, sz: SUB_D - 0.46 });

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.subCeramicBench, benchPads));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, goldPads));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.goldSoft, traceBoxes));
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.copper, viaCyls));

    // --- Surface-Mount Decoupling Capacitors (MLCCs) & Bias Resistors along Left/Outer Rails ---
    var smdBodies = [];
    var smdResBodies = [];
    var smdCaps = [];

    function pushSmd(x, z, lenX, lenZ, h, isRes) {
      var cy = 0.005 + h * 0.5;
      var capW = lenX * 0.22;
      var bodyW = lenX - capW * 2;
      (isRes ? smdResBodies : smdBodies).push({ x: x, y: cy, z: z, sx: bodyW, sy: h, sz: lenZ });
      smdCaps.push({ x: x - (bodyW + capW) * 0.5, y: cy, z: z, sx: capW, sy: h * 1.04, sz: lenZ * 1.04 });
      smdCaps.push({ x: x + (bodyW + capW) * 0.5, y: cy, z: z, sx: capW, sy: h * 1.04, sz: lenZ * 1.04 });
    }

    for (var ss = -1; ss <= 1; ss += 2) {
      // Decoupling MLCC bank along laser/PD North & South power margins
      for (var mi = 0; mi < 6; mi++) {
        pushSmd(-4.18 + mi * 0.52, ss * 1.88, 0.22, 0.11, 0.072, mi % 3 === 2);
      }
      // RF bias-tee decoupling capacitors near right-side corners (clear of PIC wirebonds)
      pushSmd(1.98, ss * 1.98, 0.20, 0.10, 0.068, false);
      pushSmd(1.98, ss * 2.18, 0.20, 0.10, 0.068, true);
    }

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.smdBody, smdBodies));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.smdRes, smdResBodies));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.solder, smdCaps));

    // 4 Corner precision alignment tooling bushings + Pin-1 gold orientation triangle
    var bushings = [
      { x: SUB_X0 + 0.24, y: 0.014, z: -2.22, sx: 0.11, sy: 0.028, sz: 0.11 },
      { x: SUB_X1 - 0.20, y: 0.014, z: -2.22, sx: 0.11, sy: 0.028, sz: 0.11 },
      { x: SUB_X1 - 0.20, y: 0.014, z:  2.22, sx: 0.11, sy: 0.028, sz: 0.11 }
    ];
    var bushingBores = [
      { x: SUB_X0 + 0.24, y: 0.016, z: -2.22, sx: 0.056, sy: 0.028, sz: 0.056 },
      { x: SUB_X1 - 0.20, y: 0.016, z: -2.22, sx: 0.056, sy: 0.028, sz: 0.056 },
      { x: SUB_X1 - 0.20, y: 0.016, z:  2.22, sx: 0.056, sy: 0.028, sz: 0.056 }
    ];
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.metalTrim, bushings));
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.smdRes, bushingBores));

    // Pin-1 gold orientation triangle near front-left chamfered corner (-X, +Z)
    var triShape = new THREE.Shape();
    triShape.moveTo(0, 0);
    triShape.lineTo(0.22, 0);
    triShape.lineTo(0, 0.22);
    triShape.closePath();
    var triGeo = new THREE.ExtrudeGeometry(triShape, { depth: 0.008, bevelEnabled: false });
    triGeo.rotateX(-Math.PI * 0.5);
    var pin1Mesh = enableShadows(new THREE.Mesh(triGeo, MAT.gold));
    pin1Mesh.position.set(SUB_X0 + 0.24, 0.001, 2.26);
    group.add(pin1Mesh);

    return group;
  }

  // ===========================================================================
  // 3. PD: 4x Rear-Facet Monitor Photodiodes on Angled Ceramic Carriers
  // ===========================================================================
  function buildMonitorPd(chIdx) {
    var group = new THREE.Group();
    group.name = 'Monitor_Photodiode_CH' + chIdx;
    group.position.set(PD_X, 0, CH_ZS[chIdx]);

    // Stepped AlN ceramic carrier pedestal: y in [0.010, 0.160]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(0.48, 0.150, 0.46, 0.022, 0.010, {
        bevelSize: 0.008, bevelThickness: 0.006
      }),
      MAT.pdCarrier
    )));
    // Bottom solder attach film
    group.add(makeBoxMesh(0.44, 0.006, 0.42, MAT.solder, 0, 0.012, 0));

    // Rear wirebond terrace step: y in [0.160, 0.204]
    group.add(makeBoxMesh(0.16, 0.044, 0.40, MAT.submountAlN, -0.15, 0.182, 0));
    // Two gold anode/cathode wirebond landing pads at world x = PD_X - 0.16 = -4.24
    group.add(makeBoxMesh(0.088, 0.008, 0.082, MAT.gold, -0.16, 0.208, PD_WIRE_DZ[0]));
    group.add(makeBoxMesh(0.088, 0.008, 0.082, MAT.gold, -0.16, 0.208, PD_WIRE_DZ[1]));
    // Trace feeds forward from rear pads toward upright photodiode submount
    group.add(makeBoxMesh(0.12, 0.005, 0.026, MAT.goldSoft, -0.07, 0.163, PD_WIRE_DZ[0]));
    group.add(makeBoxMesh(0.12, 0.005, 0.026, MAT.goldSoft, -0.07, 0.163, PD_WIRE_DZ[1]));

    // Upright photodiode carrier + InGaAs die angled 5.7 deg to suppress back-reflection
    var headGrp = new THREE.Group();
    headGrp.position.set(0.05, OPT_Y, 0);
    headGrp.rotation.y = 0.10;
    group.add(headGrp);

    // Upright ceramic mounting block
    headGrp.add(makeBoxMesh(0.16, 0.38, 0.36, MAT.pdCarrier, 0, -0.01, 0));
    // Metallized solder landing face on +X side
    headGrp.add(makeBoxMesh(0.014, 0.28, 0.28, MAT.goldSoft, 0.082, 0, 0));
    // InGaAs monitor photodiode semiconductor die
    headGrp.add(makeBoxMesh(0.052, 0.24, 0.24, MAT.pdDie, 0.112, 0, 0));

    // Gold anode ring collar surrounding circular optical aperture
    var ring = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.084, 0.084, 0.010, 16),
      MAT.gold
    ));
    ring.rotation.z = Math.PI * 0.5;
    ring.position.set(0.141, 0, 0);
    headGrp.add(ring);

    // Circular photosensitive InGaAs active detector window centered at OPT_Y = 0.360
    var activeWin = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.064, 0.064, 0.014, 16),
      MAT.pdAperture
    ));
    activeWin.rotation.z = Math.PI * 0.5;
    activeWin.position.set(0.144, 0, 0);
    headGrp.add(activeWin);

    return group;
  }

  // ===========================================================================
  // 4. LASER: 4x Continuous-Wave (CW) DFB Laser Chips on Micro-Heatsinks
  // ===========================================================================
  function buildCwLaser(chIdx) {
    var group = new THREE.Group();
    group.name = 'CW_Laser_CoS_CH' + chIdx;
    group.position.set(LASER_X, 0, CH_ZS[chIdx]);

    // 1. CuW Micro-Heatsink thermal pedestal base: y in [0.010, 0.165]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(0.84, 0.155, 0.50, 0.022, 0.010, {
        bevelSize: 0.008, bevelThickness: 0.006
      }),
      MAT.heatsinkCuW
    )));
    // Side thermal-relief micro-grooves along CuW heatsink flanks
    var grooves = [
      { x: -0.22, y: 0.088, z: -0.251, sx: 0.036, sy: 0.105, sz: 0.012 },
      { x:  0.00, y: 0.088, z: -0.251, sx: 0.036, sy: 0.105, sz: 0.012 },
      { x:  0.22, y: 0.088, z: -0.251, sx: 0.036, sy: 0.105, sz: 0.012 },
      { x: -0.22, y: 0.088, z:  0.251, sx: 0.036, sy: 0.105, sz: 0.012 },
      { x:  0.00, y: 0.088, z:  0.251, sx: 0.036, sy: 0.105, sz: 0.012 },
      { x:  0.22, y: 0.088, z:  0.251, sx: 0.036, sy: 0.105, sz: 0.012 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copper, grooves));

    // 2. Upper AlN Ceramic Insulating Submount: y in [0.165, 0.252]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(0.78, 0.087, 0.46, 0.018, 0.165, {
        bevelSize: 0.006, bevelThickness: 0.005
      }),
      MAT.submountAlN
    )));

    // Gold anode & cathode metallization shoulders on submount top (y in [0.252, 0.260])
    // Rear wirebond landing zones at world x = LASER_X - 0.34 = -3.44, z = +/-0.175
    group.add(makeBoxMesh(0.70, 0.008, 0.088, MAT.gold, 0, 0.256, -0.175));
    group.add(makeBoxMesh(0.70, 0.008, 0.088, MAT.gold, 0, 0.256,  0.175));

    // 3. AuSn Eutectic Solder Die-Attach Fillet under Laser Bar: y in [0.252, 0.268]
    group.add(makeBoxMesh(0.69, 0.016, 0.225, MAT.solder, 0, 0.260, 0));

    // 4. InP CW DFB Laser Diode Chip (crisp rectangular bar): y in [0.268, 0.392]
    group.add(makeBoxMesh(0.68, 0.124, 0.210, MAT.laserInP, 0, 0.330, 0));

    // Epitaxial MQW active waveguide layer band at exact OPT_Y = 0.360
    group.add(makeBoxMesh(0.684, 0.016, 0.214, MAT.laserActive, 0, OPT_Y, 0));

    // Top raised DFB ridge waveguide & gold P-electrode contact stripe: y in [0.392, 0.408]
    group.add(makeBoxMesh(0.66, 0.012, 0.044, MAT.gold, 0, 0.398, 0));
    // Gold contact bridge tab stepping down toward lateral cathode/anode pads
    group.add(makeBoxMesh(0.18, 0.008, 0.18, MAT.goldSoft, 0.10, 0.396, 0));

    // Front (+X) Anti-Reflection (AR) coated emitting facet & optical aperture slit
    group.add(makeBoxMesh(0.008, 0.086, 0.165, MAT.picBox, 0.343, 0.342, 0));
    group.add(makeBoxMesh(0.012, 0.022, 0.036, MAT.laserActive, 0.346, OPT_Y, 0));

    // Rear (-X) High-Reflection (HR) coated monitor facet facing rear PD
    group.add(makeBoxMesh(0.008, 0.088, 0.165, MAT.laserHR, -0.343, 0.342, 0));
    group.add(makeBoxMesh(0.012, 0.018, 0.030, MAT.laserActive, -0.346, OPT_Y, 0));

    return group;
  }

  // ===========================================================================
  // 5A. LENS STAGE 1: 4x Discrete Collimating Aspheric Micro-Lens Assemblies
  // ===========================================================================
  function buildCollimatingLens(chIdx) {
    var group = new THREE.Group();
    group.name = 'Collimating_MicroLens_CH' + chIdx;
    group.position.set(LENS1_X, 0, CH_ZS[chIdx]);

    // Precision ceramic micro-bench foot: y in [0.010, 0.145]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(0.26, 0.135, 0.44, 0.020, 0.010, {
        bevelSize: 0.006, bevelThickness: 0.005
      }),
      MAT.lensMount
    )));
    // Lateral seating clips along foot top
    group.add(makeBoxMesh(0.22, 0.014, 0.042, MAT.metalTrim, 0, 0.150, -0.185));
    group.add(makeBoxMesh(0.22, 0.014, 0.042, MAT.metalTrim, 0, 0.150,  0.185));

    // Machined titanium-silver aperture frame with true circular bore at OPT_Y = 0.360
    var frameGeo = createAperturePlateGeometry(0.42, 0.42, 0.18, 0.132, 0.032);
    var frameMesh = enableShadows(new THREE.Mesh(frameGeo, MAT.lensFrame));
    frameMesh.position.set(0, OPT_Y, 0);
    group.add(frameMesh);

    // Top indexing bevel cap strip on lens holder
    group.add(makeBoxMesh(0.15, 0.014, 0.28, MAT.isoBezel, 0, OPT_Y + 0.214, 0));

    // Sculpted biconvex aspheric crystal glass micro-lens seated cleanly inside circular bore
    var lensGeo = createBiconvexLensGeometry(0.130, 0.068, 16, 6);
    var lensMesh = enableShadows(new THREE.Mesh(lensGeo, MAT.lensGlass));
    lensMesh.position.set(0, OPT_Y, 0);
    group.add(lensMesh);

    return group;
  }

  // ===========================================================================
  // 5B. LENS STAGE 2: Monolithic 4-Channel Focusing Micro-Lens Array (MLA) Bar
  // ===========================================================================
  function buildFocusingMla() {
    var group = new THREE.Group();
    group.name = 'Focusing_MicroLens_Array_MLA';
    group.position.set(LENS2_X, 0, 0);

    // Two ceramic end-support pedestals at Z = +/-1.44: y in [0.010, 0.180]
    for (var s = -1; s <= 1; s += 2) {
      var foot = enableShadows(new THREE.Mesh(
        createExtrudedSlabGeometry(0.22, 0.170, 0.28, 0.018, 0.010, {
          bevelSize: 0.005, bevelThickness: 0.004
        }),
        MAT.lensMount
      ));
      foot.position.z = s * 1.44;
      group.add(foot);
    }

    // Lower & Upper brushed silver-nickel precision alignment rails clamping the glass MLA
    group.add(makeBoxMesh(0.19, 0.036, 3.16, MAT.lensFrame, 0, 0.188, 0));
    group.add(makeBoxMesh(0.19, 0.036, 3.16, MAT.lensFrame, 0, 0.532, 0));
    // Vertical side clamps flanking the glass bar
    group.add(makeBoxMesh(0.18, 0.308, 0.12, MAT.lensFrame, 0, OPT_Y, -1.52));
    group.add(makeBoxMesh(0.18, 0.308, 0.12, MAT.lensFrame, 0, OPT_Y,  1.52));

    // Monolithic fused-silica optical substrate bar spanning all 4 channels
    group.add(makeBoxMesh(0.14, 0.308, 2.92, MAT.lensGlass, 0, OPT_Y, 0));

    // 4 sculpted plano-convex focusing lenslet domes on both -X (input) & +X (output) faces
    var domeInGeo = createLensletDomeGeometry(0.132, 0.056, -1, 14, 5);
    var domeOutGeo = createLensletDomeGeometry(0.118, 0.046, 1, 14, 5);
    var inDomes = [];
    var outDomes = [];
    var fiducials = [];

    for (var c = 0; c < CH_ZS.length; c++) {
      inDomes.push({ x: -0.070, y: OPT_Y, z: CH_ZS[c] });
      outDomes.push({ x:  0.070, y: OPT_Y, z: CH_ZS[c] });
    }
    group.add(buildInstanced(domeInGeo, MAT.lensGlass, inDomes));
    group.add(buildInstanced(domeOutGeo, MAT.lensGlass, outDomes));

    // Alignment fiducial pins on upper rail
    fiducials.push({ x: 0, y: 0.554, z: -1.44, sx: 0.044, sy: 0.010, sz: 0.044 });
    fiducials.push({ x: 0, y: 0.554, z:  1.44, sx: 0.044, sy: 0.010, sz: 0.044 });
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.gold, fiducials));

    return group;
  }

  // ===========================================================================
  // 6. ISOLATOR: 4x Free-Space Optical Isolator Cubes (Magnet + Faraday Garnet)
  // ===========================================================================
  function buildIsolator(chIdx) {
    var group = new THREE.Group();
    group.name = 'Optical_Isolator_CH' + chIdx;
    group.position.set(ISO_X, 0, CH_ZS[chIdx]);

    // Precision ceramic thermal-isolation riser pedestal: y in [0.010, 0.135]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(0.44, 0.125, 0.46, 0.020, 0.010, {
        bevelSize: 0.006, bevelThickness: 0.005
      }),
      MAT.lensMount
    )));

    // Front (-X) & Rear (+X) brushed silver-nickel aperture end-plates with circular bore
    var plateGeo = createAperturePlateGeometry(0.46, 0.45, 0.045, 0.125, 0.024);
    var frontPlate = enableShadows(new THREE.Mesh(plateGeo, MAT.isoBezel));
    frontPlate.position.set(-0.215, OPT_Y, 0);
    group.add(frontPlate);

    var rearPlate = enableShadows(new THREE.Mesh(plateGeo, MAT.isoBezel));
    rearPlate.position.set(0.215, OPT_Y, 0);
    group.add(rearPlate);

    // Permanent magnet yoke housing with open top inspection window to reveal Faraday stack
    // Bottom yoke base: y in [0.135, 0.205]
    group.add(makeBoxMesh(0.384, 0.070, 0.46, MAT.isoMagnet, 0, 0.170, 0));
    // Left (-Z) & Right (+Z) SmCo permanent magnet walls: y in [0.205, 0.515]
    group.add(makeBoxMesh(0.384, 0.310, 0.100, MAT.isoMagnet, 0, OPT_Y, -0.180));
    group.add(makeBoxMesh(0.384, 0.310, 0.100, MAT.isoMagnet, 0, OPT_Y,  0.180));
    // Top slotted magnet crown rails leaving central open optical inspection slot (|z| < 0.100)
    group.add(makeBoxMesh(0.384, 0.070, 0.130, MAT.isoMagnet, 0, 0.550, -0.165));
    group.add(makeBoxMesh(0.384, 0.070, 0.130, MAT.isoMagnet, 0, 0.550,  0.165));

    // Optical isolation forward-direction indicator chevron bars (+X) on top rails
    var arrowBars = [
      { x:  0.00, y: 0.587, z: -0.165, sx: 0.18, sy: 0.006, sz: 0.022 },
      { x:  0.07, y: 0.587, z: -0.145, sx: 0.06, sy: 0.006, sz: 0.018, ry: -0.65 },
      { x:  0.07, y: 0.587, z: -0.185, sx: 0.06, sy: 0.006, sz: 0.018, ry:  0.65 },
      { x:  0.00, y: 0.587, z:  0.165, sx: 0.18, sy: 0.006, sz: 0.022 },
      { x:  0.07, y: 0.587, z:  0.145, sx: 0.06, sy: 0.006, sz: 0.018, ry:  0.65 },
      { x:  0.07, y: 0.587, z:  0.185, sx: 0.06, sy: 0.006, sz: 0.018, ry: -0.65 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.isoBezel, arrowBars));

    // Internal 3-element magneto-optic core (clearly visible through apertures and top window)
    // 1. Input birefringent polarizer crystal plate
    group.add(makeBoxMesh(0.055, 0.250, 0.230, MAT.isoPolarizer, -0.132, OPT_Y, 0));
    // 2. Central Faraday rotator garnet crystal (rich amethyst-ruby magneto-optic core)
    group.add(makeBoxMesh(0.130, 0.264, 0.240, MAT.isoGarnet, 0, OPT_Y, 0));
    // 3. Output birefringent polarizer crystal rotated 45 deg around X to depict Faraday rotation
    var outPol = makeBoxMesh(0.055, 0.175, 0.175, MAT.isoPolarizer, 0.132, OPT_Y, 0);
    outPol.rotation.x = Math.PI * 0.25;
    group.add(outPol);

    return group;
  }

  // ===========================================================================
  // 7. PIC: Silicon Photonics Integrated Circuit (Waveguides, MMIs, 4x MZI Arms)
  // ===========================================================================
  function buildPic() {
    var group = new THREE.Group();
    group.name = 'Silicon_Photonics_PIC';
    group.position.set(PIC_CX, 0, 0);

    // 1. Bottom thermal die-attach layer: y in [0.010, 0.026]
    group.add(makeBoxMesh(PIC_W - 0.06, 0.016, PIC_D - 0.06, MAT.solder, 0, 0.018, 0));

    // 2. Bulk crystalline silicon wafer substrate: y in [0.026, 0.312]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PIC_W, 0.286, PIC_D, 0.026, 0.026, {
        bevelSize: 0.010, bevelThickness: 0.008
      }),
      MAT.picSilicon
    )));

    // 3. Buried Oxide (SiO2 BOX) dielectric band visible around all 4 edges: y in [0.312, 0.342]
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PIC_W - 0.008, 0.030, PIC_D - 0.008, 0.022, 0.312),
      MAT.picBox
    )));

    // 4. Active silicon waveguide cladding deck: y in [0.342, 0.360] (top flush with OPT_Y = 0.360)
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(PIC_W, 0.018, PIC_D, 0.020, 0.342),
      MAT.picClad
    )));

    // --- Photonic Waveguide Circuitry on PIC Top Surface (local x in [-1.60, +1.60]) ---
    var wgGeos = [];
    var mmiBoxes = [];
    var troughBoxes = [];
    var wgW = 0.036;
    var wgH = 0.012;
    var wgY0 = 0.358;
    var mziArmOff = 0.115;

    // 4 Modulated Transmit Channels (Ch 0..3 -> central 4 FAU fibers [-0.48, -0.16, +0.16, +0.48])
    var fauTxZs = [-0.48, -0.16, 0.16, 0.48];
    for (var ch = 0; ch < 4; ch++) {
      var zc = CH_ZS[ch];
      var zOut = fauTxZs[ch];

      // Recessed cladding trough defining the long 4-channel modulator region on the PIC
      troughBoxes.push({ x: -0.06, y: 0.3605, z: zc, sx: 1.56, sy: 0.003, sz: 0.44 });

      // Input edge-coupler taper horn: local x in [-1.60, -1.24]
      wgGeos.push(createWaveguideRibbonGeometry([
        { x: -1.60, z: zc },
        { x: -1.24, z: zc }
      ], 0.048, wgH, wgY0));

      // 1x2 MMI optical splitter block: local x in [-1.24, -1.06]
      mmiBoxes.push({ x: -1.15, y: 0.366, z: zc, sx: 0.18, sy: 0.014, sz: 0.145 });

      // Input split S-bends: local x in [-1.06, -0.84], splitting to zc +/- 0.115
      wgGeos.push(createWaveguideRibbonGeometry(sampleSBend(-1.06, zc - 0.036, -0.84, zc - mziArmOff, 10), wgW, wgH, wgY0));
      wgGeos.push(createWaveguideRibbonGeometry(sampleSBend(-1.06, zc + 0.036, -0.84, zc + mziArmOff, 10), wgW, wgH, wgY0));

      // Long parallel Mach-Zehnder Interferometer (MZI) dual waveguide arms: local x in [-0.84, +0.72]
      // Top sits at y = 0.368, cleanly clearing the raised 'mod' block bottom at y = 0.372
      wgGeos.push(createWaveguideRibbonGeometry([
        { x: -0.84, z: zc - mziArmOff },
        { x:  0.72, z: zc - mziArmOff }
      ], wgW, 0.010, wgY0));
      wgGeos.push(createWaveguideRibbonGeometry([
        { x: -0.84, z: zc + mziArmOff },
        { x:  0.72, z: zc + mziArmOff }
      ], wgW, 0.010, wgY0));

      // Output recombine S-bends: local x in [+0.72, +0.90]
      wgGeos.push(createWaveguideRibbonGeometry(sampleSBend(0.72, zc - mziArmOff, 0.90, zc - 0.036, 10), wgW, wgH, wgY0));
      wgGeos.push(createWaveguideRibbonGeometry(sampleSBend(0.72, zc + mziArmOff, 0.90, zc + 0.036, 10), wgW, wgH, wgY0));

      // 2x1 MMI optical combiner block: local x in [+0.90, +1.04]
      mmiBoxes.push({ x: 0.97, y: 0.366, z: zc, sx: 0.16, sy: 0.014, sz: 0.145 });

      // Output pitch-matching fan-in S-bend: local x in [+1.04, +1.38] -> FAU central pitch
      wgGeos.push(createWaveguideRibbonGeometry(sampleSBend(1.04, zc, 1.38, zOut, 12), wgW, wgH, wgY0));

      // Output straight waveguide & edge-coupler taper to +X facet: local x in [+1.38, +1.60]
      wgGeos.push(createWaveguideRibbonGeometry([
        { x: 1.38, z: zOut },
        { x: 1.60, z: zOut }
      ], 0.044, wgH, wgY0));
    }

    // Two outer passive alignment U-turn loopback waveguides at right facet (clear of TX S-bends)
    var loopPairs = [
      [-1.12, -0.80],
      [ 0.80,  1.12]
    ];
    for (var lp = 0; lp < loopPairs.length; lp++) {
      var zA = loopPairs[lp][0];
      var zB = loopPairs[lp][1];
      var zMid = (zA + zB) * 0.5;
      var rad = Math.abs(zB - zA) * 0.5; // 0.16
      var loopPts = [{ x: 1.60, z: zA }, { x: 1.54, z: zA }];
      for (var k = 1; k <= 11; k++) {
        var ang = (k / 12) * Math.PI;
        loopPts.push({
          x: 1.54 - Math.sin(ang) * rad,
          z: zMid - Math.cos(ang) * rad
        });
      }
      loopPts.push({ x: 1.54, z: zB }, { x: 1.60, z: zB });
      wgGeos.push(createWaveguideRibbonGeometry(loopPts, 0.032, wgH, wgY0));
    }

    var mergedWgGeo = mergeGeometries(wgGeos);
    for (var wi = 0; wi < wgGeos.length; wi++) wgGeos[wi].dispose();
    group.add(enableShadows(new THREE.Mesh(mergedWgGeo, MAT.picWaveguide)));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.picMmi, mmiBoxes));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.picTrough, troughBoxes));

    // --- On-Chip Perimeter Gold Bond Pads, RF Microstrip Feedlines & Seal Ring ---
    var picPads = [];
    var picTraces = [];
    var sealParts = [];

    for (var side = -1; side <= 1; side += 2) {
      for (var bi = 0; bi < PIC_BOND_XS.length; bi++) {
        var localBx = PIC_BOND_XS[bi] - PIC_CX;
        // Gold bond pad along North (-1.52) & South (+1.52) PIC edges
        picPads.push({ x: localBx, y: 0.3645, z: side * PIC_PAD_Z, sx: 0.068, sy: 0.009, sz: 0.105 });
        // On-chip copper/gold microstrip routing inward toward the modulator array
        picTraces.push({ x: localBx, y: 0.3625, z: side * 1.38, sx: 0.022, sy: 0.005, sz: 0.19 });
      }
      // Horizontal bus rails distributing DC/RF feeds between bond pad row and modulator rows
      picTraces.push({ x: -0.06, y: 0.3625, z: side * 1.30, sx: 2.38, sy: 0.004, sz: 0.026 });
      // Metallic moisture seal bars along North & South chip edges
      sealParts.push({ x: 0, y: 0.363, z: side * 1.625, sx: PIC_W - 0.08, sy: 0.006, sz: 0.024 });
    }

    // Inter-channel ground isolation microstrips between the 4 modulator lanes on PIC
    var midRailZs = [-0.70, 0.00, 0.70];
    for (var mr = 0; mr < midRailZs.length; mr++) {
      picTraces.push({ x: -0.06, y: 0.3625, z: midRailZs[mr], sx: 1.54, sy: 0.004, sz: 0.028 });
    }

    // 4 Corner optical alignment fiducial markers on PIC
    var fidCorners = [
      [-1.46, -1.46], [1.46, -1.46],
      [-1.46,  1.46], [1.46,  1.46]
    ];
    for (var fc = 0; fc < fidCorners.length; fc++) {
      picPads.push({ x: fidCorners[fc][0], y: 0.364, z: fidCorners[fc][1], sx: 0.09, sy: 0.007, sz: 0.022 });
      picPads.push({ x: fidCorners[fc][0], y: 0.364, z: fidCorners[fc][1], sx: 0.022, sy: 0.007, sz: 0.09 });
    }

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, picPads));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.picMetal, picTraces));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.metalTrim, sealParts));

    return group;
  }

  // ===========================================================================
  // 8. MOD: 4x Raised Electro-Optic Modulator Regions on PIC (Color-Highlighted)
  // ===========================================================================
  function buildModulatorRegion(chIdx) {
    var group = new THREE.Group();
    group.name = 'Modulator_Region_CH' + chIdx;
    group.position.set(MOD_CX, 0, CH_ZS[chIdx]);

    // 1. Raised beveled active electro-optic phase-shifter slab: y in [0.372, 0.422]
    // Distinct warm coral-amber block clearly highlighting each modulator lane above the PIC
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(MOD_W, 0.050, MOD_D, 0.024, 0.372, {
        bevelSize: 0.007, bevelThickness: 0.006
      }),
      MAT.modBody
    )));

    // 2. High-speed Traveling-Wave GSG (Ground-Signal-Ground) Gold RF Electrodes: y in [0.422, 0.442]
    var elecItems = [
      // Outer Ground rails & central Signal rail spanning local x in [-0.62, +0.48]
      { x: -0.07, y: 0.432, z: -0.165, sx: 1.10, sy: 0.020, sz: 0.054 },
      { x: -0.07, y: 0.432, z:  0.000, sx: 1.10, sy: 0.020, sz: 0.052 },
      { x: -0.07, y: 0.432, z:  0.165, sx: 1.10, sy: 0.020, sz: 0.054 }
    ];

    // Periodic slow-wave capacitive T-electrode fingers straddling the two MZI arms
    var numFingers = 13;
    for (var fi = 0; fi < numFingers; fi++) {
      var fx = -0.56 + (fi / (numFingers - 1)) * 0.98;
      // Inner signal-to-arm fingers
      elecItems.push({ x: fx, y: 0.429, z: -0.058, sx: 0.026, sy: 0.014, sz: 0.068 });
      elecItems.push({ x: fx, y: 0.429, z:  0.058, sx: 0.026, sy: 0.014, sz: 0.068 });
      // Outer ground-to-arm fingers
      elecItems.push({ x: fx, y: 0.429, z: -0.125, sx: 0.026, sy: 0.014, sz: 0.036 });
      elecItems.push({ x: fx, y: 0.429, z:  0.125, sx: 0.026, sy: 0.014, sz: 0.036 });
    }
    // Side micro-via RF feed tabs
    elecItems.push({ x: -0.22, y: 0.426, z: -0.205, sx: 0.14, sy: 0.012, sz: 0.034 });
    elecItems.push({ x:  0.14, y: 0.426, z:  0.205, sx: 0.14, sy: 0.012, sz: 0.034 });
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.modElectrode, elecItems));

    // 3. 50-Ohm RF Termination Resistor Block at input (-X) end: local x in [-0.73, -0.64]
    group.add(makeBoxMesh(0.088, 0.024, 0.35, MAT.modTerm, -0.685, 0.434, 0));

    // 4. Thermo-Optic Quadrature Phase-Tuner Micro-Heater Section at output (+X) end: local x in [+0.50, +0.72]
    group.add(makeBoxMesh(0.22, 0.026, 0.36, MAT.modHeater, 0.61, 0.435, 0));
    // Gold bias feed bars on top of the micro-heater
    group.add(makeBoxMesh(0.18, 0.008, 0.044, MAT.gold, 0.61, 0.451, -0.115));
    group.add(makeBoxMesh(0.18, 0.008, 0.044, MAT.gold, 0.61, 0.451,  0.115));

    return group;
  }

  // ===========================================================================
  // 9. FAU: Fiber Array Unit (True 8-Groove V-Groove Glass Block + 8 Fibers + Lid)
  // Upper quartz clamping lid smoothly lifts on explode via obj.userData.onExplode(t)
  // ===========================================================================
  function buildFau() {
    var group = new THREE.Group();
    group.name = 'Fiber_Array_Unit_FAU';

    var vLen = 1.20; // x in [2.32, 3.52]
    var halfZ = 1.48;
    var yBot = 0.040;
    var yTop = 0.375;
    var yApex = 0.248;
    var vHalfW = 0.089; // 70-degree etched V-groove seating r=0.062 fibers cleanly at y=0.360
    var ch = 0.040;

    // 1. Lower True-Profile 8-Groove V-Groove Glass/Silicon Substrate Block
    var vShape = new THREE.Shape();
    vShape.moveTo(-halfZ + ch, yBot);
    vShape.lineTo(halfZ - ch, yBot);
    vShape.lineTo(halfZ, yBot + ch);
    vShape.lineTo(halfZ, yTop);
    for (var k = FAU_ZS.length - 1; k >= 0; k--) {
      var zc = FAU_ZS[k];
      vShape.lineTo(zc + vHalfW, yTop);
      vShape.lineTo(zc, yApex);
      vShape.lineTo(zc - vHalfW, yTop);
    }
    vShape.lineTo(-halfZ, yTop);
    vShape.lineTo(-halfZ, yBot + ch);
    vShape.closePath();

    var vGeo = new THREE.ExtrudeGeometry(vShape, {
      depth: vLen,
      bevelEnabled: false
    });
    vGeo.rotateY(Math.PI * 0.5);
    vGeo.translate(FAU_X0, 0, 0);
    group.add(enableShadows(new THREE.Mesh(vGeo, MAT.fauVGroove)));

    // Stepped rear ribbon-landing terrace behind V-groove block: x in [3.52, 3.88], y in [0.040, 0.255]
    var terrace = enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(0.36, 0.215, 2.92, 0.030, yBot, {
        bevelSize: 0.008, bevelThickness: 0.006
      }),
      MAT.fauVGroove
    ));
    terrace.position.x = FAU_X0 + vLen + 0.18;
    group.add(terrace);

    // 2. Row of 8 Single-Mode Optical Fibers (Bare Glass Cladding + Luminous Cores + Jackets)
    var bareLen = 1.22; // x in [2.32, 3.54]
    var coatLen = FAU_X1 - (FAU_X0 + bareLen); // x in [3.54, 4.85]
    var bareGeo = new THREE.CylinderGeometry(0.062, 0.062, bareLen, 12);
    bareGeo.rotateZ(Math.PI * 0.5);
    var coreGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.010, 10);
    coreGeo.rotateZ(Math.PI * 0.5);
    var coatGeo = new THREE.CylinderGeometry(0.092, 0.092, coatLen, 12);
    coatGeo.rotateZ(Math.PI * 0.5);

    var bareItems = [];
    var coreItems = [];
    var coatItemsA = [];
    var coatItemsB = [];

    for (var fi = 0; fi < FAU_ZS.length; fi++) {
      var fz = FAU_ZS[fi];
      bareItems.push({ x: FAU_X0 + bareLen * 0.5, y: OPT_Y, z: fz });
      // Front polished facet core dot & rear fiber exit core dot
      coreItems.push({ x: FAU_X0 - 0.002, y: OPT_Y, z: fz });
      coreItems.push({ x: FAU_X1 + 0.002, y: OPT_Y, z: fz });
      // Alternating subtle jacket shades for instant visual fiber counting
      (fi % 2 === 0 ? coatItemsA : coatItemsB).push({
        x: FAU_X0 + bareLen + coatLen * 0.5, y: OPT_Y, z: fz
      });
    }

    group.add(buildInstanced(bareGeo, MAT.fiberClad, bareItems));
    group.add(buildInstanced(coreGeo, MAT.fiberCore, coreItems));
    group.add(buildInstanced(coatGeo, MAT.fiberJacketA, coatItemsA));
    group.add(buildInstanced(coatGeo, MAT.fiberJacketB, coatItemsB));

    // 3. Upper Translucent Quartz Glass Clamping Lid + Side UV-Epoxy Beads (lifts on explode!)
    var lidGrp = new THREE.Group();
    lidGrp.name = 'FAU_Quartz_Clamping_Lid';

    var lidSlab = enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(1.14, 0.200, 2.88, 0.036, 0.425, {
        bevelSize: 0.012, bevelThickness: 0.010
      }),
      MAT.fauLidGlass
    ));
    lidSlab.position.x = FAU_X0 + 0.57;
    lidSlab.renderOrder = 2;
    lidGrp.add(lidSlab);

    // Subtle frosted edge bevel frame + UV-cure optical epoxy side beads along Z = +/-1.44
    lidGrp.add(makeBoxMesh(1.12, 0.044, 0.038, MAT.fauEpoxy, FAU_X0 + 0.57, 0.400, -1.445));
    lidGrp.add(makeBoxMesh(1.12, 0.044, 0.038, MAT.fauEpoxy, FAU_X0 + 0.57, 0.400,  1.445));
    // Top alignment precision bevel trim lines on upper quartz glass lid
    lidGrp.add(makeBoxMesh(0.032, 0.006, 2.74, MAT.metalTrim, FAU_X0 + 0.06, 0.626, 0));
    lidGrp.add(makeBoxMesh(0.032, 0.006, 2.74, MAT.metalTrim, FAU_X0 + 1.08, 0.626, 0));
    group.add(lidGrp);

    // 4. Molded Rear Strain-Relief Fiber Ribbon Boot & Flex Ribs: x in [3.54, 4.18]
    var bootParts = [
      // Main ribbon clamp collar housing
      { x: 3.74, y: OPT_Y, z: 0, sx: 0.36, sy: 0.28, sz: 2.76 },
      // Tapered strain-relief step & 3 molded flex-relief ribs
      { x: 3.96, y: OPT_Y, z: 0, sx: 0.075, sy: 0.25, sz: 2.66 },
      { x: 4.06, y: OPT_Y, z: 0, sx: 0.065, sy: 0.23, sz: 2.58 },
      { x: 4.15, y: OPT_Y, z: 0, sx: 0.055, sy: 0.21, sz: 2.52 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.fauBoot, bootParts));

    // Lift the upper quartz clamping lid during explode to reveal all 8 V-grooves & bare fibers
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      lidGrp.position.y = 0.50 * u;
    };

    return group;
  }

  // ===========================================================================
  // 10. WIREBOND: Gold Wirebond Arch Harps (32 PIC RF/DC + 16 Laser/PD Arches)
  // ===========================================================================
  function createWireArchGeometry(x0, y0, z0, x1, y1, z1, apexY, neckH, radius) {
    var dx = x1 - x0;
    var dz = z1 - z0;
    var pts = [
      new THREE.Vector3(x0, y0, z0),
      new THREE.Vector3(x0 + dx * 0.05, y0 + neckH, z0 + dz * 0.05),
      new THREE.Vector3(x0 + dx * 0.36, apexY, z0 + dz * 0.36),
      new THREE.Vector3(x0 + dx * 0.76, y1 + (apexY - y1) * 0.42, z0 + dz * 0.76),
      new THREE.Vector3(x1, y1, z1)
    ];
    var curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.5);
    return new THREE.TubeGeometry(curve, 14, radius, 6, false);
  }

  // Harp A & B: 16-wire Gold Wirebond Rows along North (-Z) & South (+Z) PIC Edges
  function buildPicWirebondHarp(side) {
    var group = new THREE.Group();
    group.name = side < 0 ? 'Wirebond_PIC_North' : 'Wirebond_PIC_South';

    var wireGeos = [];
    var balls = [];
    var wedges = [];

    var z0 = side * PIC_PAD_Z;
    var z1 = side * SUB_PIC_PAD_Z;

    for (var i = 0; i < PIC_BOND_XS.length; i++) {
      var wx = PIC_BOND_XS[i];
      // Subtle alternating loop height inside each 4-wire RF cluster for authentic staggered loops
      var apex = 0.565 + ((i % 2) === 0 ? 0.022 : 0.0);
      wireGeos.push(createWireArchGeometry(wx, 0.369, z0, wx, 0.009, z1, apex, 0.132, 0.0105));
      balls.push({ x: wx, y: 0.371, z: z0, sx: 1, sy: 0.72, sz: 1 });
      wedges.push({ x: wx, y: 0.010, z: z1, sx: 0.028, sy: 0.009, sz: 0.034 });
    }

    var mergedWires = mergeGeometries(wireGeos);
    for (var j = 0; j < wireGeos.length; j++) wireGeos[j].dispose();

    group.add(enableShadows(new THREE.Mesh(mergedWires, MAT.bondGold)));
    group.add(buildInstanced(GEO_BOND_BALL, MAT.bondGold, balls));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.bondGold, wedges));

    return group;
  }

  // Harp C: 16-wire Gold Wirebond Harp for 4 Monitor PDs + 4 CW Laser Submounts
  // Tracks per-channel Z fan-out during explode via obj.userData.onExplode(t)
  function buildLeftWirebondHarp() {
    var group = new THREE.Group();
    group.name = 'Wirebond_Laser_PD_Array';

    var chGroups = [];
    for (var ch = 0; ch < 4; ch++) {
      var chGrp = new THREE.Group();
      var zc = CH_ZS[ch];
      var wireGeos = [];
      var balls = [];
      var wedges = [];

      // 2 rear Monitor PD gold bond wires (PD pedestal rear pad -> substrate left edge pad)
      for (var p = 0; p < PD_WIRE_DZ.length; p++) {
        var pz = zc + PD_WIRE_DZ[p];
        wireGeos.push(createWireArchGeometry(PD_PAD_X, 0.212, pz, SUB_PD_PAD_X, 0.009, pz, 0.358, 0.095, 0.010));
        balls.push({ x: PD_PAD_X, y: 0.214, z: pz, sx: 0.95, sy: 0.70, sz: 0.95 });
        wedges.push({ x: SUB_PD_PAD_X, y: 0.010, z: pz, sx: 0.032, sy: 0.009, sz: 0.026 });
      }

      // 2 CW Laser submount gold bond wires (off-axis & below OPT_Y so rear monitor beam is clear)
      for (var l = 0; l < LASER_WIRE_DZ.length; l++) {
        var lz = zc + LASER_WIRE_DZ[l];
        wireGeos.push(createWireArchGeometry(LASER_PAD_X, 0.260, lz, SUB_LASER_PAD_X, 0.009, lz, 0.326, 0.056, 0.010));
        balls.push({ x: LASER_PAD_X, y: 0.262, z: lz, sx: 0.95, sy: 0.70, sz: 0.95 });
        wedges.push({ x: SUB_LASER_PAD_X, y: 0.010, z: lz, sx: 0.032, sy: 0.009, sz: 0.026 });
      }

      var mergedCh = mergeGeometries(wireGeos);
      for (var j = 0; j < wireGeos.length; j++) wireGeos[j].dispose();

      chGrp.add(enableShadows(new THREE.Mesh(mergedCh, MAT.bondGold)));
      chGrp.add(buildInstanced(GEO_BOND_BALL, MAT.bondGold, balls));
      chGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.bondGold, wedges));

      group.add(chGrp);
      chGroups.push(chGrp);
    }

    // Keep each channel's wirebond cluster aligned directly above its fanned-out PD & Laser
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      for (var i = 0; i < chGroups.length; i++) {
        chGroups[i].position.z = CH_ZFAN[i] * u;
      }
    };

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable Optical Engine Components
  // Allowed IDs ONLY:
  // 'substrate', 'pic', 'laser', 'lens', 'isolator', 'mod', 'pd', 'fau', 'wirebond', 'tec'
  // ===========================================================================
  var parts = [];
  var ch;

  // 1. Thermoelectric Cooler (TEC) underneath ceramic substrate
  parts.push({
    id: 'tec',
    obj: buildTec(),
    ex: [0, -2.55, 0]
  });

  // 2. Multi-Layer AlN Ceramic Optical Bench Substrate
  parts.push({
    id: 'substrate',
    obj: buildSubstrate(),
    ex: [0, -1.15, 0]
  });

  // 3. 4x Rear-Facet Monitor Photodiodes (MPDs)
  for (ch = 0; ch < 4; ch++) {
    parts.push({
      id: 'pd',
      obj: buildMonitorPd(ch),
      ex: [-1.55, 0.55, CH_ZFAN[ch]]
    });
  }

  // 4. 4x Continuous-Wave (CW) DFB Laser Chips on Micro-Heatsinks
  for (ch = 0; ch < 4; ch++) {
    parts.push({
      id: 'laser',
      obj: buildCwLaser(ch),
      ex: [-1.00, 0.65, CH_ZFAN[ch]]
    });
  }

  // 5. Coupling Micro-Lenses: 4x Stage-1 Collimating Micro-Lenses + 1x Stage-2 Focusing MLA Bar
  for (ch = 0; ch < 4; ch++) {
    parts.push({
      id: 'lens',
      obj: buildCollimatingLens(ch),
      ex: [-0.55, 1.25, CH_ZFAN[ch]]
    });
  }
  parts.push({
    id: 'lens',
    obj: buildFocusingMla(),
    ex: [0.12, 1.15, 0]
  });

  // 6. 4x Free-Space Optical Isolator Cubes
  for (ch = 0; ch < 4; ch++) {
    parts.push({
      id: 'isolator',
      obj: buildIsolator(ch),
      ex: [-0.18, 1.85, CH_ZFAN[ch]]
    });
  }

  // 7. Silicon Photonics Integrated Circuit (PIC)
  parts.push({
    id: 'pic',
    obj: buildPic(),
    ex: [0.45, 0.40, 0]
  });

  // 8. 4x Raised Electro-Optic Modulator Regions above PIC MZI Arms
  for (ch = 0; ch < 4; ch++) {
    parts.push({
      id: 'mod',
      obj: buildModulatorRegion(ch),
      ex: [0.45, 1.95, CH_ZFAN[ch] * 0.72]
    });
  }

  // 9. 8-Channel Fiber Array Unit (FAU) with V-Groove Block & Lifting Quartz Lid
  parts.push({
    id: 'fau',
    obj: buildFau(),
    ex: [1.85, 0.65, 0]
  });

  // 10. Gold Wirebond Harps (North PIC, South PIC, and Left Laser/PD Array)
  parts.push({
    id: 'wirebond',
    obj: buildPicWirebondHarp(-1),
    ex: [0.45, 1.28, -0.95]
  });
  parts.push({
    id: 'wirebond',
    obj: buildPicWirebondHarp(1),
    ex: [0.45, 1.28, 0.95]
  });
  parts.push({
    id: 'wirebond',
    obj: buildLeftWirebondHarp(),
    ex: [-1.28, 1.65, 0]
  });

  return parts;
};
