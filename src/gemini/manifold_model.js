window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

// NVIDIA GB200 NVL72 Liquid Cooling Distribution Manifold & UQD - Procedural 3D Model (Three.js r128 UMD)
window.GEMINI_MODELS.manifold = function (THREE) {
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
  // Shared Material Palette (MeshStandardMaterial ONLY, medium-high lightness)
  // Crisp and legible against both dark and light viewer backgrounds
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: roughness,
      metalness: metalness
    });
  }

  var MAT = {
    // Brushed 316L Stainless Steel & Machined Hardware
    steelBrushed: stdMat(0xbac6d2, 0.27, 0.78),
    steelMachined: stdMat(0xcdd7e0, 0.21, 0.84),
    steelChrome: stdMat(0xe0e8f0, 0.12, 0.90),
    steelDark: stdMat(0x7c8a98, 0.38, 0.70),
    boreDark: stdMat(0x4b5663, 0.56, 0.36),

    // ORv3 Rack Mounting Frame & Brackets
    aluminumRail: stdMat(0x9ca9b8, 0.34, 0.68),
    aluminumBracket: stdMat(0x8897a8, 0.38, 0.64),
    isolatorPad: stdMat(0x5d6a78, 0.66, 0.08),

    // Brass, Phosphor-Bronze Springs & Valve Accents
    brass: stdMat(0xd8b25f, 0.24, 0.82),
    springSteel: stdMat(0xd2a458, 0.22, 0.86),
    valveLever: stdMat(0xe5a43a, 0.36, 0.16),
    gaugeFace: stdMat(0xeaf0f5, 0.36, 0.06),
    gaugeNeedle: stdMat(0xd94b3d, 0.38, 0.12),

    // Cool Supply Manifold & Anodized Blue Accents
    supplyBody: stdMat(0x4c8ec9, 0.30, 0.52),
    supplyLight: stdMat(0x72b2e8, 0.26, 0.56),
    supplyDeep: stdMat(0x376ea6, 0.36, 0.48),
    hoseSupplyBase: stdMat(0x5288b5, 0.48, 0.22),
    hoseSupplyBraid: stdMat(0xa6c6e0, 0.28, 0.68),

    // Warm Return Manifold & Anodized Coral-Red Accents
    retBody: stdMat(0xd4674a, 0.30, 0.50),
    retLight: stdMat(0xe88d6d, 0.26, 0.54),
    retDeep: stdMat(0xb34c34, 0.36, 0.46),
    hoseRetBase: stdMat(0xc06d57, 0.48, 0.22),
    hoseRetBraid: stdMat(0xe4b2a0, 0.28, 0.66),

    // Elastomer O-Rings (High-Contrast Peroxide-Cured EPDM / FKM)
    oringPrimary: stdMat(0x2ebba8, 0.50, 0.06),
    oringSecondary: stdMat(0x48cc8b, 0.50, 0.06),

    // Cutaway Section Plane Accent Faces
    cutSectionBlue: stdMat(0x6fa6d8, 0.34, 0.56),
    cutSectionSteel: stdMat(0xa6b6c7, 0.28, 0.72)
  };

  // ---------------------------------------------------------------------------
  // Master Parametric Dimensions (Normalized to ~10.0 units tall, centered at origin)
  // 18x 1U Compute Tray UQD Ports per Manifold Column (36 Total Couplings)
  // ---------------------------------------------------------------------------
  var NUM_PORTS = 18;
  var PITCH_1U = 0.44;
  var PORT_Y0 = -0.5 * (NUM_PORTS - 1) * PITCH_1U; // -3.74 to +3.74
  var PORT_YS = [];
  for (var pi = 0; pi < NUM_PORTS; pi++) {
    PORT_YS.push(PORT_Y0 + pi * PITCH_1U);
  }

  var PIPE_H = 8.50;         // Vertical header tube body [-4.25, +4.25]
  var PIPE_HALF = 4.25;
  var PIPE_FLANGE_Y = 4.35;  // Outer face of top/bottom header weld-neck flanges
  var PIPE_R = 0.275;
  var BOSS_FACE_Z = 0.30;    // Local +Z front machined port face on each pipe

  var SUPPLY_X = -1.80;
  var RET_X = -0.60;
  var PIPE_Z = -0.78;

  var BRACKET_YS = [-3.96, -2.20, 0.0, 2.20, 3.96];

  // Magnified Cutaway UQD Placement (Right side of main manifold)
  var VALVE_X = 1.65;
  var VALVE_Y = 0.0;
  var VALVE_Z = 0.10;

  // Cutaway angular span: 100-degree front-right window open toward (+X, +Z)
  var CUT_PHI_START = 0.46 * Math.PI;
  var CUT_PHI_LEN = 1.44 * Math.PI;

  // Explode displacement constants (verified zero collision at t = 0 and t = 1)
  var EX_SUPPLY_X = -0.55;
  var EX_RET_X = 0.55;
  var EX_PIPE_Z = -0.40;
  var EX_BRACKET_Z = -1.95;
  var EX_DRAIN_Y = 1.35;
  var EX_ORING_BOSS_Z = 0.35;
  var EX_UQDM_Z = 1.15;
  var EX_ORING_MATE_Z = 2.05;
  var EX_UQDF_Z = 2.95;
  var EX_HOSE_Z = 4.05;
  var EX_VALVE_X = 2.15;
  var EX_VALVE_Z = 0.25;

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Pure Three.js r128 Core, No Prototype Inheritance)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  function makeMesh(geo, mat, x, y, z) {
    var m = new THREE.Mesh(geo, mat);
    if (x || y || z) m.position.set(x || 0, y || 0, z || 0);
    return enableShadows(m);
  }

  function makeBox(w, h, d, mat, x, y, z) {
    return makeMesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z);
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

  // Merge BufferGeometries (positions + normals only; r128 UMD has no BufferGeometryUtils)
  function mergeBufferGeometries(list) {
    var clones = [];
    var totalVerts = 0;
    var i, item, raw, g;

    for (i = 0; i < list.length; i++) {
      item = list[i];
      raw = item.geo ? item.geo : item;
      g = raw.index ? raw.toNonIndexed() : raw.clone();
      if (item.matrix) g.applyMatrix4(item.matrix);
      if (!g.attributes.normal) g.computeVertexNormals();
      totalVerts += g.attributes.position.count;
      clones.push(g);
    }

    var positions = new Float32Array(totalVerts * 3);
    var normals = new Float32Array(totalVerts * 3);
    var offset = 0;

    for (i = 0; i < clones.length; i++) {
      g = clones[i];
      var p = g.attributes.position.array;
      var n = g.attributes.normal.array;
      positions.set(p, offset);
      normals.set(n, offset);
      offset += p.length;
      g.dispose();
    }

    var merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    merged.computeBoundingSphere();
    return merged;
  }

  function flipGeometryWinding(geo) {
    var i, tmp;
    if (geo.index) {
      var idx = geo.index.array;
      for (i = 0; i < idx.length; i += 3) {
        tmp = idx[i + 1];
        idx[i + 1] = idx[i + 2];
        idx[i + 2] = tmp;
      }
      geo.index.needsUpdate = true;
    } else {
      var pos = geo.attributes.position.array;
      for (i = 0; i < pos.length; i += 9) {
        for (var k = 0; k < 3; k++) {
          tmp = pos[i + 3 + k];
          pos[i + 3 + k] = pos[i + 6 + k];
          pos[i + 6 + k] = tmp;
        }
      }
      geo.attributes.position.needsUpdate = true;
    }
    geo.computeVertexNormals();
    return geo;
  }

  // Convert [r, y] pairs to Vector2 array for LatheGeometry
  function toLathePoints(pairs) {
    var pts = [];
    for (var i = 0; i < pairs.length; i++) {
      pts.push(new THREE.Vector2(pairs[i][0], pairs[i][1]));
    }
    return pts;
  }

  // Solid-walled partial revolution (260 deg cutaway) with watertight planar cross-section caps
  // profile: CCW closed polygon of [r, y] points (outer bottom -> outer top -> inner top -> inner bottom)
  function createCutawaySolid(profile, radialSegs, phiStart, phiLength, bodyMat, capMat) {
    var grp = new THREE.Group();
    var lathePts = toLathePoints(profile);
    lathePts.push(new THREE.Vector2(profile[0][0], profile[0][1]));

    var latheGeo = new THREE.LatheGeometry(lathePts, radialSegs, phiStart, phiLength);
    grp.add(makeMesh(latheGeo, bodyMat));

    var shape = new THREE.Shape();
    shape.moveTo(profile[0][0], profile[0][1]);
    for (var i = 1; i < profile.length; i++) {
      shape.lineTo(profile[i][0], profile[i][1]);
    }
    shape.closePath();

    var capStart = new THREE.ShapeGeometry(shape, 1);
    capStart.rotateY(phiStart - Math.PI * 0.5);
    capStart.computeVertexNormals();

    var capEnd = new THREE.ShapeGeometry(shape, 1);
    flipGeometryWinding(capEnd);
    capEnd.rotateY(phiStart + phiLength - Math.PI * 0.5);
    capEnd.computeVertexNormals();

    var mergedCaps = mergeBufferGeometries([capStart, capEnd]);
    capStart.dispose();
    capEnd.dispose();
    grp.add(makeMesh(mergedCaps, capMat));

    return grp;
  }

  // Helical compression spring with flat closed-and-ground end coils (no prototype inheritance)
  function createHelixSpringGeometry(coilR, height, turns, wireR, tubularSegs, radialSegs) {
    var curve = new THREE.Curve();
    var usableH = Math.max(0.02, height - wireR * 2.0);
    curve.getPoint = function (t, optionalTarget) {
      var out = optionalTarget || new THREE.Vector3();
      var u = t < 0 ? 0 : (t > 1 ? 1 : t);
      var angle = u * turns * Math.PI * 2.0;
      var s;
      if (u < 0.08) {
        var a = u / 0.08;
        s = 0.04 * a * a;
      } else if (u > 0.92) {
        var b = (1.0 - u) / 0.08;
        s = 1.0 - 0.04 * b * b;
      } else {
        s = 0.04 + ((u - 0.08) / 0.84) * 0.92;
      }
      var y = -usableH * 0.5 + s * usableH;
      return out.set(Math.cos(angle) * coilR, y, Math.sin(angle) * coilR);
    };
    return new THREE.TubeGeometry(curve, tubularSegs, wireR, radialSegs, false);
  }

  // Partial or full horizontal O-ring aligned with LatheGeometry phi convention
  function createCutawayTorusGeo(radius, tube, radialSegs, tubularSegs, isPartial) {
    var arc = isPartial ? CUT_PHI_LEN : Math.PI * 2.0;
    var geo = new THREE.TorusGeometry(radius, tube, radialSegs, tubularSegs, arc);
    geo.rotateX(-Math.PI * 0.5);
    if (isPartial) {
      geo.rotateY(CUT_PHI_START - Math.PI * 0.5);
    }
    return geo;
  }

  // Dual-layer corrugated + diamond-braid woven flexible hose along a CatmullRomCurve3
  function createHosePairGeometries(curve, rInner, rBraidMid, corrAmp, weaveAmp, innerSegs, braidSegs, radialSegs) {
    var innerGeo = new THREE.TubeGeometry(curve, innerSegs, rInner, 6, false);

    var frames = curve.computeFrenetFrames(braidSegs, false);
    var cols = radialSegs + 1;
    var positions = [];
    var indices = [];
    var P = new THREE.Vector3();

    for (var i = 0; i <= braidSegs; i++) {
      var u = i / braidSegs;
      curve.getPointAt(u, P);
      var N = frames.normals[i];
      var B = frames.binormals[i];
      var endFade = (i === 0 || i === braidSegs) ? 0.0 : ((i === 1 || i === braidSegs - 1) ? 0.55 : 1.0);
      var corr = (i % 2 === 0 ? 1.0 : -1.0) * corrAmp * endFade;

      for (var j = 0; j <= radialSegs; j++) {
        var jWrap = j % radialSegs;
        var theta = (jWrap / radialSegs) * Math.PI * 2.0;
        var weave = (((i + jWrap) % 2 === 0) ? 1.0 : -1.0) * weaveAmp * endFade;
        var rad = rBraidMid + corr + weave;
        var cosT = Math.cos(theta);
        var sinT = Math.sin(theta);

        positions.push(
          P.x + rad * (cosT * N.x + sinT * B.x),
          P.y + rad * (cosT * N.y + sinT * B.y),
          P.z + rad * (cosT * N.z + sinT * B.z)
        );
      }
    }

    for (var ii = 0; ii < braidSegs; ii++) {
      for (var jj = 0; jj < radialSegs; jj++) {
        var a = ii * cols + jj;
        var b = (ii + 1) * cols + jj;
        var c = (ii + 1) * cols + (jj + 1);
        var d = ii * cols + (jj + 1);
        // Outward winding for right-handed (T, N, B) frame with +sin(theta)
        indices.push(a, d, b);
        indices.push(b, d, c);
      }
    }

    var rawBraid = new THREE.BufferGeometry();
    rawBraid.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    rawBraid.setIndex(indices);
    // Faceted non-indexed mesh gives crisp metallic diamond-weave specular glints
    var braidGeo = rawBraid.toNonIndexed();
    rawBraid.dispose();
    braidGeo.computeVertexNormals();

    return { inner: innerGeo, braid: braidGeo };
  }

  // Extruded directional coolant flow chevron (points +Y in XY plane, extruded along +Z)
  function createChevronGeometry(w, h, thickness, depth) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var sh = new THREE.Shape();
    sh.moveTo(0, hh);
    sh.lineTo(hw, -hh + thickness);
    sh.lineTo(hw, -hh);
    sh.lineTo(0, hh - thickness);
    sh.lineTo(-hw, -hh);
    sh.lineTo(-hw, -hh + thickness);
    sh.closePath();
    return new THREE.ExtrudeGeometry(sh, { depth: depth, bevelEnabled: false });
  }

  // Shared primitive unit geometries for InstancedMesh
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_HEX_UNIT = new THREE.CylinderGeometry(1, 1, 1, 6);
  var GEO_CYL_10 = new THREE.CylinderGeometry(1, 1, 1, 10);
  var GEO_CYL_12 = new THREE.CylinderGeometry(1, 1, 1, 12);
  var GEO_LOCK_BALL_SMALL = new THREE.SphereGeometry(0.017, 6, 3);

  // ===========================================================================
  // 1 & 2. SUPPLY / RET: Vertical 316L Stainless Distribution Manifolds
  // Cool blue (supply, upward flow) vs Warm coral-red (ret, downward flow)
  // ===========================================================================
  function buildManifoldPipe(isSupply) {
    var group = new THREE.Group();
    group.name = isSupply ? 'Supply_Vertical_Manifold' : 'Return_Vertical_Manifold';
    group.position.set(isSupply ? SUPPLY_X : RET_X, 0, PIPE_Z);

    var colMain = isSupply ? MAT.supplyBody : MAT.retBody;
    var colLight = isSupply ? MAT.supplyLight : MAT.retLight;
    var colDeep = isSupply ? MAT.supplyDeep : MAT.retDeep;
    var outerSide = isSupply ? -1 : 1;

    // 1. Main vertical brushed 316L stainless header column
    var pipeGeo = new THREE.CylinderGeometry(PIPE_R, PIPE_R, PIPE_H, 20);
    group.add(makeMesh(pipeGeo, MAT.steelBrushed));

    // 2. Machined flat front port-boss datum rail welded along +Z face
    group.add(makeBox(0.30, PIPE_H - 0.14, 0.16, MAT.steelMachined, 0, 0, 0.22));
    // Subtle chamfered front shoulder fillets
    group.add(makeBox(0.34, PIPE_H - 0.18, 0.06, MAT.steelDark, 0, 0, 0.14));

    // 3. Anodized thermal-code cladding channels along left/right flanks & collar bands
    group.add(makeBox(0.055, PIPE_H - 0.34, 0.19, colMain, -0.268, 0, -0.02));
    group.add(makeBox(0.055, PIPE_H - 0.34, 0.19, colMain,  0.268, 0, -0.02));
    // Rear thermal stripe
    group.add(makeBox(0.16, PIPE_H - 0.34, 0.035, colDeep, 0, 0, -0.268));

    // Full-circumference anodized identification rings at top, center, and bottom
    var idBandYs = [-4.08, 0.0, 4.08];
    var idBandGeo = new THREE.CylinderGeometry(PIPE_R + 0.014, PIPE_R + 0.014, 0.11, 20);
    for (var bi = 0; bi < idBandYs.length; bi++) {
      group.add(makeMesh(idBandGeo, bi === 1 ? colMain : colLight, 0, idBandYs[bi], 0));
    }

    // 4. Forged top & bottom weld-neck end flanges with 8 perimeter bolts each
    var flangeGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.10, 20);
    var neckGeo = new THREE.CylinderGeometry(0.305, 0.285, 0.08, 20);
    group.add(makeMesh(flangeGeo, MAT.steelMachined, 0,  PIPE_HALF + 0.05, 0));
    group.add(makeMesh(flangeGeo, MAT.steelMachined, 0, -PIPE_HALF - 0.05, 0));
    group.add(makeMesh(neckGeo, MAT.steelDark, 0,  PIPE_HALF - 0.04, 0));
    var neckBot = makeMesh(neckGeo, MAT.steelDark, 0, -PIPE_HALF + 0.04, 0);
    neckBot.rotation.z = Math.PI;
    group.add(neckBot);

    var flangeBolts = [];
    for (var endSign = -1; endSign <= 1; endSign += 2) {
      for (var k = 0; k < 8; k++) {
        var ang = (k / 8) * Math.PI * 2.0 + Math.PI / 8.0;
        flangeBolts.push({
          x: Math.cos(ang) * 0.305,
          y: endSign * (PIPE_HALF + 0.02),
          z: Math.sin(ang) * 0.305,
          sx: 0.026, sy: 0.09, sz: 0.026
        });
      }
    }
    group.add(buildInstanced(GEO_HEX_UNIT, MAT.steelDark, flangeBolts));

    // 5. 18x Welded CNC Port Bosses at Exact 1U Pitch (with open counterbored sockets!)
    var bossProfile = toLathePoints([
      [0.072, 0.00], [0.130, 0.00], [0.130, 0.032], [0.118, 0.046],
      [0.082, 0.046], [0.072, 0.036], [0.072, 0.00]
    ]);
    var bossGeo = new THREE.LatheGeometry(bossProfile, 12);
    bossGeo.rotateX(Math.PI * 0.5);

    var bossItems = [];
    var boreItems = [];
    var bossRingItems = [];
    var tickItems = [];

    for (var i = 0; i < NUM_PORTS; i++) {
      var py = PORT_YS[i];
      bossItems.push({ x: 0, y: py, z: BOSS_FACE_Z - 0.015 });
      boreItems.push({ x: 0, y: py, z: BOSS_FACE_Z + 0.005, rx: Math.PI * 0.5, sx: 0.070, sy: 0.045, sz: 0.070 });
      bossRingItems.push({ x: 0, y: py, z: BOSS_FACE_Z - 0.004, rx: Math.PI * 0.5, sx: 0.136, sy: 0.018, sz: 0.136 });
      // Engraved 1U rack-unit tick bars flanking each port
      tickItems.push({ x: -0.135, y: py, z: BOSS_FACE_Z + 0.002, sx: 0.030, sy: 0.016, sz: 0.012 });
      tickItems.push({ x:  0.135, y: py, z: BOSS_FACE_Z + 0.002, sx: 0.030, sy: 0.016, sz: 0.012 });
    }
    group.add(buildInstanced(bossGeo, MAT.steelMachined, bossItems));
    group.add(buildInstanced(GEO_CYL_10, MAT.boreDark, boreItems));
    group.add(buildInstanced(GEO_CYL_12, colDeep, bossRingItems));
    group.add(buildInstanced(GEO_UNIT_BOX, colLight, tickItems));

    // 6. Directional Coolant Flow Chevrons along Outer Flank (Supply UP, Return DOWN)
    var chevGeo = createChevronGeometry(0.14, 0.11, 0.034, 0.022);
    if (isSupply) {
      chevGeo.rotateY(-Math.PI * 0.5);
    } else {
      chevGeo.rotateZ(Math.PI);
      chevGeo.rotateY(Math.PI * 0.5);
    }
    var chevItems = [];
    var chevStations = [-3.08, -1.32, 0.88, 2.64];
    for (var ci = 0; ci < chevStations.length; ci++) {
      chevItems.push({ x: outerSide * 0.295, y: chevStations[ci] - 0.06, z: -0.02 });
      chevItems.push({ x: outerSide * 0.295, y: chevStations[ci] + 0.06, z: -0.02 });
    }
    group.add(buildInstanced(chevGeo, colLight, chevItems));

    // 7. Rear Welded Bracket Mounting Boss Lugs (5 stations aligning with bracket saddles)
    var rearLugs = [];
    for (var li = 0; li < BRACKET_YS.length; li++) {
      rearLugs.push({ x: 0, y: BRACKET_YS[li], z: -0.285, sx: 0.22, sy: 0.24, sz: 0.09 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.steelDark, rearLugs));

    // 8. Side-Mounted Pressure Transducer (upper) & RTD Temperature Sensor (lower)
    var sensorX = outerSide * (PIPE_R + 0.08);
    // Upper pressure transducer
    var pHex = makeMesh(GEO_HEX_UNIT, MAT.brass, sensorX, 4.02, 0);
    pHex.scale.set(0.068, 0.14, 0.068);
    pHex.rotation.z = Math.PI * 0.5;
    group.add(pHex);
    var pBody = makeMesh(GEO_CYL_12, MAT.steelMachined, outerSide * (PIPE_R + 0.20), 4.02, 0);
    pBody.scale.set(0.058, 0.13, 0.058);
    pBody.rotation.z = Math.PI * 0.5;
    group.add(pBody);
    var pCap = makeMesh(GEO_CYL_10, colDeep, outerSide * (PIPE_R + 0.29), 4.02, 0);
    pCap.scale.set(0.044, 0.07, 0.044);
    pCap.rotation.z = Math.PI * 0.5;
    group.add(pCap);

    // Lower RTD temperature probe thermowell
    var tHex = makeMesh(GEO_HEX_UNIT, MAT.brass, sensorX, -4.02, 0);
    tHex.scale.set(0.064, 0.13, 0.064);
    tHex.rotation.z = Math.PI * 0.5;
    group.add(tHex);
    var tHead = makeMesh(GEO_CYL_10, MAT.steelDark, outerSide * (PIPE_R + 0.18), -4.02, 0);
    tHead.scale.set(0.046, 0.11, 0.046);
    tHead.rotation.z = Math.PI * 0.5;
    group.add(tHead);

    return group;
  }

  // ===========================================================================
  // 3A. DRAIN (TOP): Automatic Air-Bleed Vent Valve & Liquid-Filled Pressure Gauge
  // ===========================================================================
  function buildDrainTop(isSupply) {
    var group = new THREE.Group();
    group.name = isSupply ? 'Supply_Top_Air_Vent' : 'Return_Top_Air_Vent';
    group.position.set(isSupply ? SUPPLY_X : RET_X, 0, PIPE_Z);

    var colAccent = isSupply ? MAT.supplyLight : MAT.retLight;
    var outerSide = isSupply ? -1 : 1;

    // 1. Mating top bolted flange cap & color-coded seal ring
    group.add(makeMesh(new THREE.CylinderGeometry(0.34, 0.34, 0.09, 20), MAT.steelMachined, 0, PIPE_FLANGE_Y + 0.055, 0));
    group.add(makeMesh(new THREE.CylinderGeometry(0.30, 0.30, 0.022, 18), MAT.oringSecondary, 0, PIPE_FLANGE_Y + 0.006, 0));

    // 8 stainless flange bolt heads on top cap
    var topBolts = [];
    for (var k = 0; k < 8; k++) {
      var ang = (k / 8) * Math.PI * 2.0 + Math.PI / 8.0;
      topBolts.push({
        x: Math.cos(ang) * 0.305,
        y: PIPE_FLANGE_Y + 0.115,
        z: Math.sin(ang) * 0.305,
        sx: 0.028, sy: 0.036, sz: 0.028
      });
    }
    group.add(buildInstanced(GEO_HEX_UNIT, MAT.steelDark, topBolts));

    // 2. Central Automatic Float Air-Bleed Vent Valve (y = 4.45 .. 5.02)
    var ventProfile = toLathePoints([
      [0.00, 0.00], [0.16, 0.00], [0.16, 0.05], [0.10, 0.07],
      [0.10, 0.17], [0.15, 0.21], [0.15, 0.41], [0.125, 0.45],
      [0.075, 0.45], [0.075, 0.51], [0.095, 0.52], [0.095, 0.57], [0.00, 0.57]
    ]);
    var ventGeo = new THREE.LatheGeometry(ventProfile, 16);
    group.add(makeMesh(ventGeo, MAT.brass, 0, PIPE_FLANGE_Y + 0.09, 0));

    // Color-coded anodized collar band around float chamber + hex wrench nut at base
    group.add(makeMesh(new THREE.CylinderGeometry(0.158, 0.158, 0.06, 16), colAccent, 0, PIPE_FLANGE_Y + 0.39, 0));
    var hexNut = makeMesh(GEO_HEX_UNIT, MAT.steelMachined, 0, PIPE_FLANGE_Y + 0.17, 0);
    hexNut.scale.set(0.125, 0.075, 0.125);
    group.add(hexNut);

    // Knurled manual air-purge cap ribs on top
    var knurlItems = [];
    for (var r = 0; r < 6; r++) {
      var ra = (r / 6) * Math.PI * 2.0;
      knurlItems.push({
        x: Math.cos(ra) * 0.095,
        y: PIPE_FLANGE_Y + 0.635,
        z: Math.sin(ra) * 0.095,
        ry: -ra,
        sx: 0.014, sy: 0.048, sz: 0.022
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.steelChrome, knurlItems));

    // 3. Side-Mounted Analog Dial Pressure Gauge (facing +Z for easy inspection)
    var gx = outerSide * 0.27;
    var gy = PIPE_FLANGE_Y + 0.36;
    var stem = makeMesh(GEO_CYL_10, MAT.brass, outerSide * 0.16, gy - 0.10, 0);
    stem.scale.set(0.036, 0.22, 0.036);
    stem.rotation.z = -outerSide * 0.72;
    group.add(stem);

    var bezel = makeMesh(new THREE.CylinderGeometry(0.135, 0.135, 0.09, 18), MAT.steelChrome, gx, gy, 0.01);
    bezel.rotation.x = Math.PI * 0.5;
    group.add(bezel);

    var dial = makeMesh(new THREE.CylinderGeometry(0.112, 0.112, 0.02, 16), MAT.gaugeFace, gx, gy, 0.052);
    dial.rotation.x = Math.PI * 0.5;
    group.add(dial);

    // Dial tick marks + red pressure indicator needle
    var ticks = [];
    for (var ti = 0; ti < 7; ti++) {
      var ta = Math.PI * 0.85 - (ti / 6) * Math.PI * 1.35;
      ticks.push({
        x: gx + Math.cos(ta) * 0.088,
        y: gy + Math.sin(ta) * 0.088,
        z: 0.065,
        rz: ta,
        sx: 0.024, sy: 0.008, sz: 0.006
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.boreDark, ticks));

    var needle = makeBox(0.082, 0.012, 0.008, MAT.gaugeNeedle, gx + 0.022, gy + 0.024, 0.068);
    needle.rotation.z = isSupply ? 0.68 : 0.32;
    group.add(needle);
    var hub = makeMesh(GEO_CYL_10, MAT.steelDark, gx, gy, 0.069);
    hub.scale.set(0.018, 0.010, 0.018);
    hub.rotation.x = Math.PI * 0.5;
    group.add(hub);

    return group;
  }

  // ===========================================================================
  // 3B. DRAIN (BOTTOM): Main 1.5" CDU Facility Flange + Quarter-Turn Drain Ball Valve
  // ===========================================================================
  function buildDrainBottom(isSupply) {
    var group = new THREE.Group();
    group.name = isSupply ? 'Supply_Bottom_Drain_Valve' : 'Return_Bottom_Drain_Valve';
    group.position.set(isSupply ? SUPPLY_X : RET_X, 0, PIPE_Z);

    var colMain = isSupply ? MAT.supplyBody : MAT.retBody;
    var colLight = isSupply ? MAT.supplyLight : MAT.retLight;
    var outerSide = isSupply ? -1 : 1;

    // 1. Mating bottom manifold flange + main 1.5" CDU inlet/outlet sanitary quick-flange
    group.add(makeMesh(new THREE.CylinderGeometry(0.34, 0.34, 0.09, 20), MAT.steelMachined, 0, -PIPE_FLANGE_Y - 0.055, 0));
    group.add(makeMesh(new THREE.CylinderGeometry(0.30, 0.30, 0.022, 18), MAT.oringSecondary, 0, -PIPE_FLANGE_Y - 0.006, 0));

    var cduProfile = toLathePoints([
      [0.145, -0.58], [0.285, -0.58], [0.285, -0.50], [0.215, -0.46],
      [0.215, -0.10], [0.265, -0.05], [0.265,  0.00], [0.145,  0.00],
      [0.145, -0.58]
    ]);
    var cduGeo = new THREE.LatheGeometry(cduProfile, 18);
    group.add(makeMesh(cduGeo, MAT.steelBrushed, 0, -PIPE_FLANGE_Y - 0.09, 0));
    group.add(makeMesh(new THREE.CylinderGeometry(0.228, 0.228, 0.09, 18), colMain, 0, -PIPE_FLANGE_Y - 0.36, 0));

    // 8 lower flange hex bolts
    var botBolts = [];
    for (var k = 0; k < 8; k++) {
      var ang = (k / 8) * Math.PI * 2.0 + Math.PI / 8.0;
      botBolts.push({
        x: Math.cos(ang) * 0.305,
        y: -PIPE_FLANGE_Y - 0.115,
        z: Math.sin(ang) * 0.305,
        sx: 0.028, sy: 0.036, sz: 0.028
      });
    }
    group.add(buildInstanced(GEO_HEX_UNIT, MAT.steelDark, botBolts));

    // 2. Side-Branched Quarter-Turn Drain & Fill Ball Valve
    var vy = -PIPE_FLANGE_Y - 0.34;
    // Horizontal threaded branch tee
    var stub = makeMesh(GEO_CYL_12, MAT.steelMachined, outerSide * 0.26, vy, 0);
    stub.scale.set(0.068, 0.20, 0.068);
    stub.rotation.z = Math.PI * 0.5;
    group.add(stub);

    // Hexagonal brass inlet/outlet valve ends + spherical central ball-valve body
    var hexIn = makeMesh(GEO_HEX_UNIT, MAT.brass, outerSide * 0.36, vy, 0);
    hexIn.scale.set(0.092, 0.09, 0.092);
    hexIn.rotation.z = Math.PI * 0.5;
    group.add(hexIn);

    group.add(makeMesh(new THREE.SphereGeometry(0.112, 14, 10), MAT.brass, outerSide * 0.45, vy, 0));

    var hexOut = makeMesh(GEO_HEX_UNIT, MAT.brass, outerSide * 0.54, vy, 0);
    hexOut.scale.set(0.084, 0.08, 0.084);
    hexOut.rotation.z = Math.PI * 0.5;
    group.add(hexOut);

    // Downward drain elbow & serrated barb drain spout with removable knurled cap
    var elbow = makeMesh(GEO_CYL_10, MAT.steelMachined, outerSide * 0.58, vy - 0.08, 0);
    elbow.scale.set(0.056, 0.16, 0.056);
    group.add(elbow);
    var drainCap = makeMesh(GEO_HEX_UNIT, colLight, outerSide * 0.58, vy - 0.19, 0);
    drainCap.scale.set(0.072, 0.075, 0.072);
    group.add(drainCap);

    // Quarter-turn stem + high-visibility safety-amber lever handle facing forward (+Z)
    var stemPost = makeMesh(GEO_CYL_10, MAT.steelChrome, outerSide * 0.45, vy + 0.125, 0);
    stemPost.scale.set(0.032, 0.09, 0.032);
    group.add(stemPost);

    var leverPivot = new THREE.Group();
    leverPivot.position.set(outerSide * 0.45, vy + 0.175, 0);
    leverPivot.rotation.y = outerSide * 0.35;
    leverPivot.add(makeMesh(GEO_CYL_10, MAT.steelDark, 0, 0, 0));
    leverPivot.children[0].scale.set(0.044, 0.030, 0.044);
    leverPivot.add(makeBox(0.044, 0.026, 0.30, MAT.valveLever, 0, 0.010, 0.13));
    leverPivot.add(makeBox(0.052, 0.036, 0.075, MAT.valveLever, 0, 0.015, 0.25));
    group.add(leverPivot);

    return group;
  }

  // ===========================================================================
  // 4. BRACKET: ORv3 Dual-Rail Rear Rack Mounting Frame & 10 Pipe Saddle Clamps
  // ===========================================================================
  function buildBrackets() {
    var group = new THREE.Group();
    group.name = 'ORv3_Manifold_Mounting_Brackets';
    group.position.set(0, 0, PIPE_Z);

    var railXs = [SUPPLY_X, RET_X];
    var railZ = -0.68;
    var railH = 8.90;

    // 1. Pair of vertical C-channel rack mounting rails with front/rear stiffening flanges
    for (var ri = 0; ri < railXs.length; ri++) {
      var rx = railXs[ri];
      // Rear web spine
      group.add(makeBox(0.32, railH, 0.048, MAT.aluminumRail, rx, 0, railZ - 0.12));
      // Left & right C-channel return flanges
      group.add(makeBox(0.045, railH, 0.22, MAT.aluminumRail, rx - 0.14, 0, railZ - 0.02));
      group.add(makeBox(0.045, railH, 0.22, MAT.aluminumRail, rx + 0.14, 0, railZ - 0.02));
    }

    // 1U Rack-Unit Alignment Cage-Nut Blocks along both vertical rails (36 stations)
    var slotItems = [];
    for (var i = 0; i < NUM_PORTS; i++) {
      slotItems.push({ x: SUPPLY_X - 0.165, y: PORT_YS[i], z: railZ - 0.02, sx: 0.024, sy: 0.11, sz: 0.11 });
      slotItems.push({ x: RET_X + 0.165, y: PORT_YS[i], z: railZ - 0.02, sx: 0.024, sy: 0.11, sz: 0.11 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.steelDark, slotItems));

    // 2. Five Horizontal Structural Cross-Tie Plates & Rack-Post Mounting Ears
    var midX = (SUPPLY_X + RET_X) * 0.5; // -1.20
    var crossBars = [];
    var earBolts = [];
    for (var si = 0; si < BRACKET_YS.length; si++) {
      var sy = BRACKET_YS[si];
      // Main spanning tie-plate bridging supply & return rails
      crossBars.push({ x: midX, y: sy, z: railZ - 0.08, sx: 2.28, sy: 0.30, sz: 0.055 });
      // Upper & lower machined stiffening ribs on cross-tie
      crossBars.push({ x: midX, y: sy + 0.135, z: railZ - 0.02, sx: 2.16, sy: 0.032, sz: 0.12 });
      crossBars.push({ x: midX, y: sy - 0.135, z: railZ - 0.02, sx: 2.16, sy: 0.032, sz: 0.12 });
      // Left & right ORv3 rack-post mounting bolts
      earBolts.push({ x: SUPPLY_X - 0.48, y: sy, z: railZ - 0.04, rx: Math.PI * 0.5, sx: 0.040, sy: 0.09, sz: 0.040 });
      earBolts.push({ x: RET_X + 0.48, y: sy, z: railZ - 0.04, rx: Math.PI * 0.5, sx: 0.040, sy: 0.09, sz: 0.040 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.aluminumBracket, crossBars));
    group.add(buildInstanced(GEO_HEX_UNIT, MAT.steelChrome, earBolts));

    // 3. Ten Machined Curved C-Cradle Pipe Clamping Saddles (5 stations x 2 pipes)
    // Open forward toward +Z so bracket cleanly pulls straight off along -Z
    var saddleArc = Math.PI * 1.08;
    var saddleStart = Math.PI - saddleArc * 0.5;
    var saddleProfile = [
      [0.292, -0.115], [0.352, -0.115], [0.352, 0.115], [0.292, 0.115]
    ];
    var padProfile = [
      [0.278, -0.105], [0.295, -0.105], [0.295, 0.105], [0.278, 0.105]
    ];

    var saddleLathePts = toLathePoints(saddleProfile);
    saddleLathePts.push(new THREE.Vector2(saddleProfile[0][0], saddleProfile[0][1]));
    var saddleGeo = new THREE.LatheGeometry(saddleLathePts, 12, saddleStart, saddleArc);

    var padLathePts = toLathePoints(padProfile);
    padLathePts.push(new THREE.Vector2(padProfile[0][0], padProfile[0][1]));
    var padGeo = new THREE.LatheGeometry(padLathePts, 10, saddleStart, saddleArc);

    var saddleItems = [];
    var padItems = [];
    var cradleBlocks = [];
    var clampBolts = [];

    for (var bi = 0; bi < BRACKET_YS.length; bi++) {
      var by = BRACKET_YS[bi];
      for (var ci = 0; ci < 2; ci++) {
        var cx = railXs[ci];
        saddleItems.push({ x: cx, y: by, z: 0 });
        padItems.push({ x: cx, y: by, z: 0 });
        // Rear standoff neck connecting saddle to cross-tie rail
        cradleBlocks.push({ x: cx, y: by, z: -0.49, sx: 0.24, sy: 0.22, sz: 0.34 });
        // Left & right saddle clamp ears with socket-head screws
        cradleBlocks.push({ x: cx - 0.355, y: by, z: -0.05, sx: 0.085, sy: 0.22, sz: 0.075 });
        cradleBlocks.push({ x: cx + 0.355, y: by, z: -0.05, sx: 0.085, sy: 0.22, sz: 0.075 });
        clampBolts.push({ x: cx - 0.355, y: by + 0.055, z: -0.095, rx: Math.PI * 0.5, sx: 0.025, sy: 0.08, sz: 0.025 });
        clampBolts.push({ x: cx + 0.355, y: by + 0.055, z: -0.095, rx: Math.PI * 0.5, sx: 0.025, sy: 0.08, sz: 0.025 });
        clampBolts.push({ x: cx - 0.355, y: by - 0.055, z: -0.095, rx: Math.PI * 0.5, sx: 0.025, sy: 0.08, sz: 0.025 });
        clampBolts.push({ x: cx + 0.355, y: by - 0.055, z: -0.095, rx: Math.PI * 0.5, sx: 0.025, sy: 0.08, sz: 0.025 });
      }
    }

    group.add(buildInstanced(saddleGeo, MAT.steelMachined, saddleItems));
    group.add(buildInstanced(padGeo, MAT.isolatorPad, padItems));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.aluminumBracket, cradleBlocks));
    group.add(buildInstanced(GEO_HEX_UNIT, MAT.steelDark, clampBolts));

    // 4. Top & Bottom Chassis Anchor L-Ears
    group.add(makeBox(1.85, 0.06, 0.26, MAT.aluminumRail, midX,  4.42, railZ - 0.02));
    group.add(makeBox(1.85, 0.06, 0.26, MAT.aluminumRail, midX, -4.42, railZ - 0.02));

    return group;
  }

  // ===========================================================================
  // 5. UQD_M: Manifold-Side Female Quick Disconnect Array (18x per Pipe at 1U Pitch)
  // Includes hex body, slidable knurled locking sleeve (卡套), & 5-ball lock (滚珠锁)
  // ===========================================================================
  function buildUqdFemaleRow(isSupply) {
    var group = new THREE.Group();
    group.name = isSupply ? 'Supply_UQD_Female_Sockets' : 'Return_UQD_Female_Sockets';
    group.position.set(isSupply ? SUPPLY_X : RET_X, 0, PIPE_Z);

    var sleeveMat = isSupply ? MAT.supplyLight : MAT.retLight;
    var accentMat = isSupply ? MAT.supplyDeep : MAT.retDeep;

    // 1. Main stainless socket body: threaded rear tail (z=+0.23..+0.32), barrel, front mouth (z=+0.92)
    var bodyGeo = new THREE.LatheGeometry(toLathePoints([
      [0.052, 0.23], [0.072, 0.23], [0.072, 0.31],
      [0.095, 0.32], [0.095, 0.46], [0.086, 0.47],
      [0.086, 0.87], [0.094, 0.90], [0.082, 0.92],
      [0.066, 0.92], [0.066, 0.78]
    ]), 10);
    bodyGeo.rotateX(Math.PI * 0.5);

    // 2. Slidable anodized locking collar / sleeve (卡套) with ergonomic pull flange
    var sleeveGeo = new THREE.LatheGeometry(toLathePoints([
      [0.090, 0.48], [0.118, 0.48], [0.126, 0.52],
      [0.126, 0.62], [0.115, 0.65], [0.115, 0.86],
      [0.106, 0.89], [0.090, 0.89]
    ]), 10);
    sleeveGeo.rotateX(Math.PI * 0.5);

    var bodyItems = [];
    var hexItems = [];
    var tipItems = [];
    var sleeveItems = [];
    var knurlItems = [];
    var ballItems = [];

    var sleeveBaseZs = [];
    var knurlBaseZs = [];

    for (var i = 0; i < NUM_PORTS; i++) {
      var py = PORT_YS[i];
      bodyItems.push({ x: 0, y: py, z: 0 });
      hexItems.push({ x: 0, y: py, z: 0.39, rx: Math.PI * 0.5, sx: 0.118, sy: 0.135, sz: 0.118 });
      // Recessed flat-face flush poppet valve nose inside front mouth
      tipItems.push({ x: 0, y: py, z: 0.895, rx: Math.PI * 0.5, sx: 0.056, sy: 0.036, sz: 0.056 });

      // Slidable locking sleeve (retracts slightly during explode to showcase locking balls!)
      sleeveItems.push({ x: 0, y: py, z: 0 });
      sleeveBaseZs.push(0);

      // 6 axial knurling grip ribs around each anodized locking sleeve
      for (var r = 0; r < 6; r++) {
        var ra = (r / 6) * Math.PI * 2.0 + Math.PI / 6.0;
        var kz = 0.755;
        knurlItems.push({
          x: Math.cos(ra) * 0.117,
          y: py + Math.sin(ra) * 0.117,
          z: kz,
          rz: ra,
          sx: 0.015, sy: 0.022, sz: 0.19
        });
        knurlBaseZs.push(kz);
      }

      // 5 gleaming stainless steel locking balls (滚珠锁) in front detent pockets
      for (var b = 0; b < 5; b++) {
        var ba = (b / 5) * Math.PI * 2.0;
        ballItems.push({
          x: Math.cos(ba) * 0.088,
          y: py + Math.sin(ba) * 0.088,
          z: 0.835
        });
      }
    }

    group.add(buildInstanced(bodyGeo, MAT.steelMachined, bodyItems));
    group.add(buildInstanced(GEO_HEX_UNIT, MAT.steelBrushed, hexItems));
    group.add(buildInstanced(GEO_CYL_10, MAT.steelChrome, tipItems));

    var sleevesInst = buildInstanced(sleeveGeo, sleeveMat, sleeveItems);
    var knurlsInst = buildInstanced(GEO_UNIT_BOX, accentMat, knurlItems);
    var ballsInst = buildInstanced(GEO_LOCK_BALL_SMALL, MAT.steelChrome, ballItems);

    group.add(sleevesInst);
    group.add(knurlsInst);
    group.add(ballsInst);

    // Zero-allocation explode animation: retract knurled locking sleeves to expose ball-lock rings
    var SLEEVE_RETRACT = -0.095;
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      var dz = SLEEVE_RETRACT * u;

      var sArr = sleevesInst.instanceMatrix.array;
      var idx;
      for (idx = 0; idx < sleeveBaseZs.length; idx++) {
        sArr[idx * 16 + 14] = sleeveBaseZs[idx] + dz;
      }
      sleevesInst.instanceMatrix.needsUpdate = true;

      var kArr = knurlsInst.instanceMatrix.array;
      for (idx = 0; idx < knurlBaseZs.length; idx++) {
        kArr[idx * 16 + 14] = knurlBaseZs[idx] + dz;
      }
      knurlsInst.instanceMatrix.needsUpdate = true;
    };

    return group;
  }

  // ===========================================================================
  // 6. ORING (MANIFOLD ARRAY): Port-Boss Seals & Dual Primary/Wiper Mating O-Rings
  // ===========================================================================
  var GEO_ORING_BOSS = new THREE.TorusGeometry(0.088, 0.011, 4, 10);
  var GEO_ORING_PRIMARY = new THREE.TorusGeometry(0.068, 0.012, 5, 10);
  var GEO_ORING_WIPER = new THREE.TorusGeometry(0.084, 0.0085, 4, 10);

  function buildManifoldOrings(isSupply, isMating) {
    var group = new THREE.Group();
    group.name = (isSupply ? 'Supply_' : 'Return_') + (isMating ? 'Mating_ORings' : 'Boss_ORings');
    group.position.set(isSupply ? SUPPLY_X : RET_X, 0, PIPE_Z);

    var i;
    if (!isMating) {
      var bossItems = [];
      for (i = 0; i < NUM_PORTS; i++) {
        bossItems.push({ x: 0, y: PORT_YS[i], z: BOSS_FACE_Z + 0.012 });
      }
      group.add(buildInstanced(GEO_ORING_BOSS, MAT.oringSecondary, bossItems));
      return group;
    }

    var primaryItems = [];
    var wiperItems = [];
    var primaryBaseZ = 0.855;
    var wiperBaseZ = 0.925;

    for (i = 0; i < NUM_PORTS; i++) {
      primaryItems.push({ x: 0, y: PORT_YS[i], z: primaryBaseZ });
      wiperItems.push({ x: 0, y: PORT_YS[i], z: wiperBaseZ });
    }

    var primaryInst = buildInstanced(GEO_ORING_PRIMARY, MAT.oringPrimary, primaryItems);
    var wiperInst = buildInstanced(GEO_ORING_WIPER, MAT.oringSecondary, wiperItems);
    group.add(primaryInst);
    group.add(wiperInst);

    // Subtle axial spread between inner primary seal & outer dust/wiper O-ring during explode
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      var pArr = primaryInst.instanceMatrix.array;
      var wArr = wiperInst.instanceMatrix.array;
      for (var k = 0; k < NUM_PORTS; k++) {
        pArr[k * 16 + 14] = primaryBaseZ - 0.055 * u;
        wArr[k * 16 + 14] = wiperBaseZ + 0.055 * u;
      }
      primaryInst.instanceMatrix.needsUpdate = true;
      wiperInst.instanceMatrix.needsUpdate = true;
    };

    return group;
  }

  // ===========================================================================
  // 7. UQD_F: Tray-Side Male Quick Disconnect Plugs (18x per Pipe)
  // Turned flat-face probe, machined ball-lock retention groove, hex nut & hose barb
  // ===========================================================================
  function buildUqdMaleRow(isSupply) {
    var group = new THREE.Group();
    group.name = isSupply ? 'Supply_UQD_Male_Plugs' : 'Return_UQD_Male_Plugs';
    group.position.set(isSupply ? SUPPLY_X : RET_X, 0, PIPE_Z);

    var collarMat = isSupply ? MAT.supplyBody : MAT.retBody;

    // Precision-turned stainless male probe + ball-lock groove + stepped hose barb (z = +0.78..+1.58)
    var probeGeo = new THREE.LatheGeometry(toLathePoints([
      [0.000, 0.78], [0.056, 0.78], [0.070, 0.80],
      [0.070, 0.85], [0.054, 0.885], [0.074, 0.925],
      [0.078, 1.00], [0.095, 1.04], [0.095, 1.29],
      [0.068, 1.32], [0.076, 1.38], [0.060, 1.41],
      [0.074, 1.48], [0.058, 1.52], [0.062, 1.58], [0.000, 1.58]
    ]), 8);
    probeGeo.rotateX(Math.PI * 0.5);

    var collarGeo = new THREE.CylinderGeometry(0.104, 0.104, 0.095, 10, 1, true);
    collarGeo.rotateX(Math.PI * 0.5);

    var probeItems = [];
    var hexItems = [];
    var collarItems = [];

    for (var i = 0; i < NUM_PORTS; i++) {
      var py = PORT_YS[i];
      probeItems.push({ x: 0, y: py, z: 0 });
      hexItems.push({ x: 0, y: py, z: 1.11, rx: Math.PI * 0.5, sx: 0.114, sy: 0.145, sz: 0.114 });
      collarItems.push({ x: 0, y: py, z: 1.245 });
    }

    group.add(buildInstanced(probeGeo, MAT.steelChrome, probeItems));
    group.add(buildInstanced(GEO_HEX_UNIT, MAT.steelMachined, hexItems));
    group.add(buildInstanced(collarGeo, collarMat, collarItems));

    return group;
  }

  // ===========================================================================
  // 8. HOSE: 36x Flexible Corrugated & Diamond-Braided Coolant Jumper Hoses
  // Dual-layer inner EPDM liner + outer metallic corrugated woven wire armor
  // ===========================================================================
  function buildHoseRow(isSupply) {
    var group = new THREE.Group();
    group.name = isSupply ? 'Supply_Braided_Hoses' : 'Return_Braided_Hoses';
    group.position.set(isSupply ? SUPPLY_X : RET_X, 0, PIPE_Z);

    var dir = isSupply ? -1 : 1;
    var baseMat = isSupply ? MAT.hoseSupplyBase : MAT.hoseRetBase;
    var braidMat = isSupply ? MAT.hoseSupplyBraid : MAT.hoseRetBraid;
    var accentMat = isSupply ? MAT.supplyBody : MAT.retBody;

    // Gentle S-curve strain-relieved tray jumper path (z = +1.64 .. +2.56)
    var endX = dir * 0.16;
    var endY = -0.025;
    var endZ = 2.56;

    var curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 1.64),
      new THREE.Vector3(dir * 0.03, -0.010, 1.88),
      new THREE.Vector3(dir * 0.13, -0.030, 2.32),
      new THREE.Vector3(endX, endY, endZ)
    ], false, 'centripetal');

    // Dual-layer corrugated bellows + metallic diamond-braid geometry
    var pair = createHosePairGeometries(curve, 0.056, 0.058, 0.0095, 0.0042, 10, 16, 8);

    // Rear crimped stainless swage ferrule sliding over uqd_f hose barb (z = +1.46..+1.66)
    var crimpGeo = new THREE.CylinderGeometry(0.084, 0.088, 0.21, 8);
    crimpGeo.rotateX(Math.PI * 0.5);

    // Front tray-side cold-plate bulkhead swivel nut & ferrule (z = +2.55..+2.74)
    var endFerruleGeo = new THREE.CylinderGeometry(0.078, 0.078, 0.11, 8);
    endFerruleGeo.rotateX(Math.PI * 0.5);

    var hoseItems = [];
    var crimpItems = [];
    var frontFerruleItems = [];
    var frontNutItems = [];

    for (var i = 0; i < NUM_PORTS; i++) {
      var py = PORT_YS[i];
      hoseItems.push({ x: 0, y: py, z: 0 });
      crimpItems.push({ x: 0, y: py, z: 1.565 });
      frontFerruleItems.push({ x: endX, y: py + endY, z: endZ + 0.035 });
      frontNutItems.push({ x: endX, y: py + endY, z: endZ + 0.13, rx: Math.PI * 0.5, sx: 0.098, sy: 0.095, sz: 0.098 });
    }

    group.add(buildInstanced(pair.inner, baseMat, hoseItems));
    group.add(buildInstanced(pair.braid, braidMat, hoseItems));
    group.add(buildInstanced(crimpGeo, MAT.steelMachined, crimpItems));
    group.add(buildInstanced(endFerruleGeo, accentMat, frontFerruleItems));
    group.add(buildInstanced(GEO_HEX_UNIT, MAT.steelBrushed, frontNutItems));

    return group;
  }

  // ===========================================================================
  // 9A. VALVE (HERO SHOWPIECE): ~5.5x Magnified 260-Degree Cutaway UQD Coupling
  // Shows female socket housing, slidable knurled sleeve (卡套), sleeve spring,
  // 9-ball locking ring (滚珠锁), main valve helical spring, flat-face poppet cores,
  // secondary male helical spring, and male plug cutaway housing with locking groove.
  // ===========================================================================
  function buildMagnifiedValveCutaway() {
    var group = new THREE.Group();
    group.name = 'Magnified_UQD_Valve_Cutaway';
    group.position.set(VALVE_X, VALVE_Y, VALVE_Z);

    // --- 1. Female Socket 260-deg Cutaway Housing (y = -2.35 .. +0.35) ---
    var socketBody = new THREE.Group();
    socketBody.name = 'Cutaway_Female_Socket_Body';

    var socketProfile = [
      // Bottom threaded manifold neck & wrench flange (CCW outer -> top -> inner -> bottom)
      [0.210, -2.35], [0.335, -2.35], [0.350, -2.30], [0.320, -2.24],
      [0.350, -2.18], [0.320, -2.12], [0.350, -2.06], [0.320, -1.98],
      [0.350, -1.92],
      // Wide machined hex flange shoulder (spring seat shelf at y = -1.62)
      [0.620, -1.92], [0.635, -1.89], [0.635, -1.65], [0.615, -1.62],
      // Main cylindrical sleeve-guide barrel (r_out = 0.485)
      [0.485, -1.62], [0.485,  0.32], [0.460,  0.35],
      // Top inner bore lip & internal dynamic O-ring gland groove (y = -0.10..0.00)
      [0.375,  0.35], [0.375,  0.00], [0.425,  0.00], [0.425, -0.11],
      [0.375, -0.11],
      // Main valve flow chamber & spring pocket (y = -1.56..-0.18)
      [0.345, -0.22], [0.345, -1.54], [0.210, -1.66]
    ];
    socketBody.add(createCutawaySolid(
      socketProfile, 24, CUT_PHI_START, CUT_PHI_LEN, MAT.steelBrushed, MAT.cutSectionBlue
    ));

    // Machined hex wrench flats around the 260-degree flange arc (4 visible facets)
    var hexFlatItems = [];
    for (var hf = 0; hf < 6; hf++) {
      var ha = hf * (Math.PI / 3.0) + Math.PI / 6.0;
      // Keep only flats inside the 260-degree solid arc [CUT_PHI_START, CUT_PHI_START + CUT_PHI_LEN]
      var phiTest = ha < CUT_PHI_START ? ha + Math.PI * 2.0 : ha;
      if (phiTest <= CUT_PHI_START + CUT_PHI_LEN - 0.14) {
        hexFlatItems.push({
          x: Math.sin(ha) * 0.615,
          y: -1.77,
          z: Math.cos(ha) * 0.615,
          ry: ha,
          sx: 0.34, sy: 0.25, sz: 0.048
        });
      }
    }
    if (hexFlatItems.length > 0) {
      socketBody.add(buildInstanced(GEO_UNIT_BOX, MAT.steelMachined, hexFlatItems));
    }
    group.add(socketBody);

    // --- 2. Slidable Anodized Knurled Locking Sleeve / Collar (卡套, y = -1.04 .. +0.42) ---
    var lockSleeve = new THREE.Group();
    lockSleeve.name = 'Cutaway_Knurled_Locking_Sleeve';

    var sleeveProfile = [
      // Lower spring-seat shelf & ergonomic pull lip
      [0.500, -1.04], [0.665, -1.04], [0.680, -1.00], [0.680, -0.80],
      [0.765, -0.72], [0.765, -0.44], [0.675, -0.36],
      // Knurled grip barrel
      [0.675,  0.37], [0.635,  0.42],
      // Front chamfered inner lip -> ball-lock retaining land (r=0.495) -> ball-release cam pocket (r=0.590)
      [0.505,  0.42], [0.495,  0.34], [0.495,  0.02], [0.585, -0.06],
      [0.585, -0.30], [0.500, -0.38], [0.500, -0.90], [0.610, -0.90],
      [0.610, -0.96], [0.500, -0.96]
    ];
    lockSleeve.add(createCutawaySolid(
      sleeveProfile, 24, CUT_PHI_START, CUT_PHI_LEN, MAT.supplyLight, MAT.supplyDeep
    ));

    // 14 Precision Axial Knurling Grip Ribs arrayed around the 260-degree exterior arc
    var knurlRibs = [];
    var numKnurls = 14;
    for (var ki = 0; ki < numKnurls; ki++) {
      var kPhi = CUT_PHI_START + 0.08 + (ki / (numKnurls - 1)) * (CUT_PHI_LEN - 0.16);
      knurlRibs.push({
        x: Math.sin(kPhi) * 0.685,
        y: 0.00,
        z: Math.cos(kPhi) * 0.685,
        ry: kPhi,
        sx: 0.044, sy: 0.66, sz: 0.036
      });
    }
    lockSleeve.add(buildInstanced(GEO_UNIT_BOX, MAT.supplyBody, knurlRibs));
    group.add(lockSleeve);

    // --- 3. Collar Return Compression Spring (卡套复位弹簧, y = -1.56 .. -1.04) ---
    var sleeveSpring = makeMesh(
      createHelixSpringGeometry(0.575, 0.50, 4.5, 0.026, 56, 5),
      MAT.springSteel, 0, -1.30, 0
    );
    sleeveSpring.name = 'Cutaway_Sleeve_Return_Spring';
    group.add(sleeveSpring);

    // --- 4. Ball-Lock Retainer Cage & 9 Mirror-Chrome Locking Balls (滚珠锁, y = +0.12) ---
    var ballLockGroup = new THREE.Group();
    ballLockGroup.name = 'Cutaway_Ball_Lock_Mechanism';

    var cageProfile = [
      [0.445, 0.02], [0.492, 0.02], [0.492, 0.22], [0.445, 0.22]
    ];
    ballLockGroup.add(createCutawaySolid(
      cageProfile, 20, CUT_PHI_START, CUT_PHI_LEN, MAT.steelDark, MAT.cutSectionSteel
    ));

    var ballGeoHero = new THREE.SphereGeometry(0.070, 10, 7);
    var ballMeshes = [];
    var ballAngles = [];
    var BALL_R_BASE = 0.385; // Seated inside male probe groove (r=0.315) + ball_r(0.070)
    var numBalls = 9;
    for (var bi = 0; bi < numBalls; bi++) {
      // Span slightly past both cut lips so front-edge locking balls gleam prominently
      var bPhi = CUT_PHI_START - 0.04 + (bi / (numBalls - 1)) * (CUT_PHI_LEN + 0.08);
      var bm = makeMesh(
        ballGeoHero,
        MAT.steelChrome,
        Math.sin(bPhi) * BALL_R_BASE,
        0.12,
        Math.cos(bPhi) * BALL_R_BASE
      );
      ballLockGroup.add(bm);
      ballMeshes.push(bm);
      ballAngles.push(bPhi);
    }
    group.add(ballLockGroup);

    // --- 5. Main Socket Valve Helical Compression Spring (主阀芯螺旋弹簧, y = -1.52 .. -0.36) ---
    var mainSpring = makeMesh(
      createHelixSpringGeometry(0.240, 1.16, 6.5, 0.036, 84, 6),
      MAT.springSteel, 0, -0.94, 0
    );
    mainSpring.name = 'Cutaway_Main_Valve_Spring';
    group.add(mainSpring);

    // --- 6. Socket Flat-Face Valve Core & Spider Guide Stem (母端平面阀芯, y = -1.25 .. +0.12) ---
    var socketPoppet = new THREE.Group();
    socketPoppet.name = 'Cutaway_Socket_Poppet_Core';

    var poppetGeo = new THREE.LatheGeometry(toLathePoints([
      [0.000, -1.25], [0.095, -1.25], [0.105, -1.21], [0.105, -0.24],
      [0.245, -0.18], [0.315, -0.08], [0.315,  0.04], [0.275,  0.10],
      [0.275,  0.12], [0.000,  0.12]
    ]), 20);
    socketPoppet.add(makeMesh(poppetGeo, MAT.steelChrome));

    // Brass spring-retaining E-clip collar on lower stem
    socketPoppet.add(makeMesh(new THREE.CylinderGeometry(0.165, 0.165, 0.09, 16), MAT.brass, 0, -1.16, 0));

    // 4 Streamlined Radial Coolant Flow-Guide Spider Vanes centering poppet inside bore
    var sFinItems = [];
    for (var fi = 0; fi < 4; fi++) {
      var fa = (fi / 4) * Math.PI * 2.0 + Math.PI * 0.25;
      sFinItems.push({
        x: Math.sin(fa) * 0.175,
        y: -0.44,
        z: Math.cos(fa) * 0.175,
        ry: fa,
        sx: 0.036, sy: 0.42, sz: 0.15
      });
    }
    socketPoppet.add(buildInstanced(GEO_UNIT_BOX, MAT.steelMachined, sFinItems));
    group.add(socketPoppet);

    // --- 7. Male Plug Internal Flat-Face Valve Plunger (公端阀芯, y = +0.14 .. +1.38) ---
    var malePoppet = new THREE.Group();
    malePoppet.name = 'Cutaway_Male_Poppet_Plunger';

    var malePoppetGeo = new THREE.LatheGeometry(toLathePoints([
      [0.000, 0.14], [0.235, 0.14], [0.265, 0.19], [0.265, 0.34],
      [0.215, 0.44], [0.095, 0.50], [0.095, 1.38], [0.000, 1.38]
    ]), 20);
    malePoppet.add(makeMesh(malePoppetGeo, MAT.steelChrome));

    // Top brass spring-seat washer on male plunger stem
    malePoppet.add(makeMesh(new THREE.CylinderGeometry(0.155, 0.155, 0.075, 16), MAT.brass, 0, 1.32, 0));

    // 4 Radial flow guide webs on male plunger
    var mFinItems = [];
    for (var mfi = 0; mfi < 4; mfi++) {
      var mfa = (mfi / 4) * Math.PI * 2.0 + Math.PI * 0.25;
      mFinItems.push({
        x: Math.sin(mfa) * 0.155,
        y: 0.68,
        z: Math.cos(mfa) * 0.155,
        ry: mfa,
        sx: 0.032, sy: 0.34, sz: 0.12
      });
    }
    malePoppet.add(buildInstanced(GEO_UNIT_BOX, MAT.steelMachined, mFinItems));
    group.add(malePoppet);

    // --- 8. Male Valve Secondary Helical Return Spring (公端阀弹簧, y = +0.62 .. +1.54) ---
    var maleSpring = makeMesh(
      createHelixSpringGeometry(0.210, 0.92, 5.5, 0.030, 72, 6),
      MAT.springSteel, 0, 1.08, 0
    );
    maleSpring.name = 'Cutaway_Male_Valve_Spring';
    group.add(maleSpring);

    // --- 9. Male Plug 260-deg Cutaway Housing (公端放大剖壳, y = +0.02 .. +2.35) ---
    var maleBody = new THREE.Group();
    maleBody.name = 'Cutaway_Male_Plug_Housing';

    var maleProfile = [
      // Lower mating probe with deep concave ball-lock retention groove at y = +0.12 (r = 0.315)
      [0.265, 0.02], [0.340, 0.02], [0.365, 0.06],
      [0.315, 0.12], [0.365, 0.19], [0.365, 0.64],
      // Shoulder & anodized identification collar step + hex flange (y = 0.68..1.58)
      [0.525, 0.68], [0.545, 0.72], [0.545, 1.15],
      [0.605, 1.18], [0.605, 1.52], [0.535, 1.56],
      // Upper stepped hose barb stub (y = 1.58..2.35)
      [0.335, 1.60], [0.375, 1.76], [0.305, 1.82],
      [0.365, 2.00], [0.295, 2.07], [0.345, 2.26], [0.300, 2.35],
      // Inner flow bore descending back down to probe nose
      [0.195, 2.35], [0.195, 1.62], [0.315, 1.54], [0.315, 0.56],
      [0.265, 0.44]
    ];
    maleBody.add(createCutawaySolid(
      maleProfile, 24, CUT_PHI_START, CUT_PHI_LEN, MAT.steelMachined, MAT.cutSectionSteel
    ));

    // Warm anodized collar ring segment on male plug body (contrasts cleanly with blue socket sleeve)
    var maleBandProfile = [
      [0.545, 0.78], [0.578, 0.78], [0.578, 1.08], [0.545, 1.08]
    ];
    maleBody.add(createCutawaySolid(
      maleBandProfile, 20, CUT_PHI_START, CUT_PHI_LEN, MAT.retLight, MAT.retDeep
    ));
    group.add(maleBody);

    // Zero-allocation interactive axial + radial cutaway explosion hook
    var BASE_SLEEVE_SPRING_Y = -1.30;
    var BASE_MAIN_SPRING_Y = -0.94;
    var BASE_MALE_SPRING_Y = 1.08;

    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;

      socketBody.position.y = -1.55 * u;
      sleeveSpring.position.y = BASE_SLEEVE_SPRING_Y - 1.25 * u;
      sleeveSpring.scale.y = 1.0 + 0.14 * u;

      lockSleeve.position.y = -0.85 * u;

      ballLockGroup.position.y = -0.18 * u;
      var ballR = BALL_R_BASE + 0.070 * u; // Locking balls expand radially into cam pocket
      for (var k = 0; k < ballMeshes.length; k++) {
        var ang = ballAngles[k];
        ballMeshes[k].position.x = Math.sin(ang) * ballR;
        ballMeshes[k].position.z = Math.cos(ang) * ballR;
      }

      mainSpring.position.y = BASE_MAIN_SPRING_Y - 0.55 * u;
      mainSpring.scale.y = 1.0 + 0.16 * u;

      socketPoppet.position.y = 0.22 * u;
      malePoppet.position.y = 1.15 * u;

      maleSpring.position.y = BASE_MALE_SPRING_Y + 1.55 * u;
      maleSpring.scale.y = 1.0 + 0.15 * u;

      maleBody.position.y = 2.35 * u;
    };

    return group;
  }

  // ===========================================================================
  // 9B. ORING (CUTAWAY SEALS): 5 Precision Elastomer Seals Tracking Cutaway Valve
  // ===========================================================================
  function buildCutawayOrings() {
    var group = new THREE.Group();
    group.name = 'Cutaway_Valve_ORing_Seals';
    group.position.set(VALVE_X, VALVE_Y, VALVE_Z);

    var rings = [
      // 1. Bottom manifold port-boss static face O-ring (260-deg cutaway)
      {
        mesh: makeMesh(createCutawayTorusGeo(0.400, 0.036, 9, 20, true), MAT.oringSecondary, 0, -1.92, 0),
        baseY: -1.92, dy: -2.15
      },
      // 2. Female socket internal dynamic bore seal O-ring (260-deg cutaway)
      {
        mesh: makeMesh(createCutawayTorusGeo(0.388, 0.035, 9, 20, true), MAT.oringPrimary, 0, -0.06, 0),
        baseY: -0.06, dy: -0.48
      },
      // 3. Socket flat-face poppet valve sealing O-ring (full 360-deg ring)
      {
        mesh: makeMesh(createCutawayTorusGeo(0.312, 0.030, 9, 22, false), MAT.oringPrimary, 0, -0.02, 0),
        baseY: -0.02, dy: 0.52
      },
      // 4. Male plug flat-face poppet sealing O-ring (full 360-deg ring)
      {
        mesh: makeMesh(createCutawayTorusGeo(0.268, 0.028, 9, 22, false), MAT.oringPrimary, 0, 0.26, 0),
        baseY: 0.26, dy: 0.74
      },
      // 5. Male housing external collar wiper O-ring (260-deg cutaway)
      {
        mesh: makeMesh(createCutawayTorusGeo(0.415, 0.033, 9, 20, true), MAT.oringSecondary, 0, 0.68, 0),
        baseY: 0.68, dy: 1.62
      }
    ];

    for (var i = 0; i < rings.length; i++) {
      group.add(rings[i].mesh);
    }

    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      for (var k = 0; k < rings.length; k++) {
        rings[k].mesh.position.y = rings[k].baseY + rings[k].dy * u;
      }
    };

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable Manifold & UQD Sub-Assemblies
  // Allowed IDs ONLY: 'supply', 'ret', 'uqd_m', 'uqd_f', 'valve', 'oring',
  //                   'hose', 'bracket', 'drain'
  // ===========================================================================
  var parts = [];

  // 1. Rear ORv3 Mounting Frame & Pipe Saddle Clamps
  parts.push({
    id: 'bracket',
    obj: buildBrackets(),
    ex: [0, 0, EX_BRACKET_Z]
  });

  // 2. Supply & Return Vertical Manifold Columns
  parts.push({
    id: 'supply',
    obj: buildManifoldPipe(true),
    ex: [EX_SUPPLY_X, 0, EX_PIPE_Z]
  });
  parts.push({
    id: 'ret',
    obj: buildManifoldPipe(false),
    ex: [EX_RET_X, 0, EX_PIPE_Z]
  });

  // 3. Top Auto-Air-Vents / Pressure Gauges & Bottom Drain Ball Valves / CDU Flanges
  parts.push({
    id: 'drain',
    obj: buildDrainTop(true),
    ex: [EX_SUPPLY_X, EX_DRAIN_Y, EX_PIPE_Z]
  });
  parts.push({
    id: 'drain',
    obj: buildDrainTop(false),
    ex: [EX_RET_X, EX_DRAIN_Y, EX_PIPE_Z]
  });
  parts.push({
    id: 'drain',
    obj: buildDrainBottom(true),
    ex: [EX_SUPPLY_X, -EX_DRAIN_Y, EX_PIPE_Z]
  });
  parts.push({
    id: 'drain',
    obj: buildDrainBottom(false),
    ex: [EX_RET_X, -EX_DRAIN_Y, EX_PIPE_Z]
  });

  // 4. Port-Boss O-Ring Seals (between Manifold Ports & Female UQD Sockets)
  parts.push({
    id: 'oring',
    obj: buildManifoldOrings(true, false),
    ex: [EX_SUPPLY_X, 0, EX_ORING_BOSS_Z]
  });
  parts.push({
    id: 'oring',
    obj: buildManifoldOrings(false, false),
    ex: [EX_RET_X, 0, EX_ORING_BOSS_Z]
  });

  // 5. Manifold-Side Female UQD Quick Disconnect Rows (18x Supply + 18x Return at 1U Pitch)
  parts.push({
    id: 'uqd_m',
    obj: buildUqdFemaleRow(true),
    ex: [EX_SUPPLY_X, 0, EX_UQDM_Z]
  });
  parts.push({
    id: 'uqd_m',
    obj: buildUqdFemaleRow(false),
    ex: [EX_RET_X, 0, EX_UQDM_Z]
  });

  // 6. Primary & Wiper Mating O-Ring Seals (between Female & Male UQDs)
  parts.push({
    id: 'oring',
    obj: buildManifoldOrings(true, true),
    ex: [EX_SUPPLY_X, 0, EX_ORING_MATE_Z]
  });
  parts.push({
    id: 'oring',
    obj: buildManifoldOrings(false, true),
    ex: [EX_RET_X, 0, EX_ORING_MATE_Z]
  });

  // 7. Tray-Side Male UQD Quick Disconnect Plug Rows (18x Supply + 18x Return)
  parts.push({
    id: 'uqd_f',
    obj: buildUqdMaleRow(true),
    ex: [EX_SUPPLY_X, 0, EX_UQDF_Z]
  });
  parts.push({
    id: 'uqd_f',
    obj: buildUqdMaleRow(false),
    ex: [EX_RET_X, 0, EX_UQDF_Z]
  });

  // 8. Flexible Corrugated & Diamond-Braided Jumper Hoses (36x)
  parts.push({
    id: 'hose',
    obj: buildHoseRow(true),
    ex: [EX_SUPPLY_X, 0, EX_HOSE_Z]
  });
  parts.push({
    id: 'hose',
    obj: buildHoseRow(false),
    ex: [EX_RET_X, 0, EX_HOSE_Z]
  });

  // 9. Magnified 260-Degree Cutaway UQD Valve/Spring Assembly & Companion Cutaway O-Rings
  parts.push({
    id: 'valve',
    obj: buildMagnifiedValveCutaway(),
    ex: [EX_VALVE_X, 0, EX_VALVE_Z]
  });
  parts.push({
    id: 'oring',
    obj: buildCutawayOrings(),
    ex: [EX_VALVE_X, 0, EX_VALVE_Z]
  });

  return parts;
};
