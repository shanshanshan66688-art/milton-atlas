window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

// CoWoS Large-Format FC-BGA Package Substrate - Procedural 3D Exploded Model (Three.js r128 UMD)
// Symmetric 3-2-3 ABF buildup stackup, glass-epoxy core cutaway with woven fiber & PTHs,
// tapered laser micro-via arrays, windowed top/bottom solder resist, top central C4 bumps,
// bottom BGA pads & solder balls, and adjacent warpage control mechanics specimen.
window.GEMINI_MODELS.cowos_sub = function (THREE) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Shared Math Temporaries (reused during build to avoid allocations)
  // ---------------------------------------------------------------------------
  var _mat4 = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();
  var _up = new THREE.Vector3(0, 1, 0);
  var _dir = new THREE.Vector3();

  // ---------------------------------------------------------------------------
  // Shared Material Palette (MeshStandardMaterial ONLY)
  // Strict hues: grayscale 0x4c545d..0x9aa3ad, copper 0xb87333, beige 0xc9a66b,
  // and vermilion 0xc8102e reserved exclusively for ONE focal indicator widget.
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness, extra) {
    var cfg = {
      color: hex,
      roughness: roughness,
      metalness: metalness
    };
    if (extra) {
      if (extra.transparent !== undefined) cfg.transparent = extra.transparent;
      if (extra.opacity !== undefined) cfg.opacity = extra.opacity;
      if (extra.depthWrite !== undefined) cfg.depthWrite = extra.depthWrite;
    }
    return new THREE.MeshStandardMaterial(cfg);
  }

  var MAT = {
    // Solder resist & structural dark slate grays
    srBody: stdMat(0x4c545d, 0.44, 0.08),
    srRim: stdMat(0x586069, 0.38, 0.14),
    plugResin: stdMat(0x4c545d, 0.62, 0.04),

    // Multi-layer ABF buildup dielectric shades (strictly on 0x4c545d..0x9aa3ad ramp)
    abfL1: stdMat(0x586069, 0.50, 0.06),
    abfL2: stdMat(0x646d76, 0.48, 0.06),
    abfL3: stdMat(0x707983, 0.46, 0.08),

    // Glass-epoxy core & woven fiberglass cutaway
    coreResin: stdMat(0xc9a66b, 0.56, 0.05),
    coreMatrix: stdMat(0x646d76, 0.58, 0.06),
    coreGlaze: stdMat(0xc9a66b, 0.28, 0.04, {
      transparent: true,
      opacity: 0.30,
      depthWrite: false
    }),
    glassWarp: stdMat(0x9aa3ad, 0.30, 0.24),
    glassWeft: stdMat(0x848d97, 0.34, 0.20),

    // Copper conductors, vias, planes & CTE shear arrows (strictly 0xb87333)
    copper: stdMat(0xb87333, 0.30, 0.80),
    copperBright: stdMat(0xb87333, 0.22, 0.86),
    copperMatte: stdMat(0xb87333, 0.40, 0.72),

    // ENIG pad finish & orientation mark (strictly 0xc9a66b)
    beigeMetal: stdMat(0xc9a66b, 0.24, 0.78),

    // Solder bumps & balls
    solderC4: stdMat(0x9aa3ad, 0.20, 0.82),
    solderBga: stdMat(0x8f98a2, 0.23, 0.80),

    // Warpage datum frame & schematic counter-force indicators
    datumFrame: stdMat(0x4c545d, 0.42, 0.35),
    datumWire: stdMat(0x78808a, 0.36, 0.45),
    forceGray: stdMat(0x848d97, 0.30, 0.55),

    // Single focal highlight accent (0xc8102e used ONLY at warpage crown peak indicator)
    accentRed: stdMat(0xc8102e, 0.30, 0.24)
  };

  // ---------------------------------------------------------------------------
  // Custom Curve Class (ES6 class extends THREE.Curve) for Woven Glass Fibers
  // ---------------------------------------------------------------------------
  class SinusoidalYarnCurve extends THREE.Curve {
    constructor(len, amp, cycles) {
      super();
      this.len = len;
      this.amp = amp;
      this.cycles = cycles;
    }

    getPoint(t, optionalTarget) {
      var out = optionalTarget || new THREE.Vector3();
      var x = (t - 0.5) * this.len;
      var y = Math.sin(t * Math.PI * 2 * this.cycles) * this.amp;
      return out.set(x, y, 0);
    }
  }

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Three.js r128 Core Built-Ins Only)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  // Pure r128 BufferGeometry merger (positions + normals)
  function mergeBufferGeometries(geos) {
    var list = [];
    var totalVerts = 0;
    var i, g, pAttr;
    for (i = 0; i < geos.length; i++) {
      g = geos[i].index ? geos[i].toNonIndexed() : geos[i];
      if (!g.attributes.normal) g.computeVertexNormals();
      pAttr = g.attributes.position;
      totalVerts += pAttr.count;
      list.push(g);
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
    }
    var merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    return merged;
  }

  // CCW rounded rectangle in shape XY (rotateX(-PI/2) maps shape +Y -> world -Z)
  // pin1Chamfer > 0 adds 45-deg chamfer at shape (-hw, -hd) -> world (-hw, +hd)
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

  // CCW rounded rectangle with a stepped L-notch cutaway at front-right world (+hw, +hd)
  // Shape coords: front-right is (+hw, -hd), notch spans sx in [hw - cut, hw], sy in [-hd, -hd + cut]
  function createNotchedCoreShape(w, d, r, pin1Chamfer, cutSize) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var rr = Math.min(r || 0, hw * 0.45, hd * 0.45);
    var c0 = pin1Chamfer > 0 ? Math.min(pin1Chamfer, hw * 0.45, hd * 0.45) : rr;
    var cut = Math.min(cutSize, hw * 0.7, hd * 0.7);

    var shape = new THREE.Shape();
    shape.moveTo(-hw + c0, -hd);
    shape.lineTo(hw - cut, -hd);
    shape.lineTo(hw - cut, -hd + cut);
    shape.lineTo(hw, -hd + cut);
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

  // CW rounded rectangular hole path in shape XY coordinates
  function createRoundedHolePath(cx, cy, w, d, r) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var rr = Math.min(r || 0, hw * 0.48, hd * 0.48);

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

  // Extruded horizontal slab spanning world Y in [yBottom, yBottom + h]
  function createExtrudedSlabGeometry(w, h, d, r, yBottom, opts) {
    opts = opts || {};
    var bevelSize = opts.bevelSize || 0;
    var bevelThickness = opts.bevelThickness || 0;
    var pin1Chamfer = opts.pin1Chamfer || 0;
    var holes = opts.holes || null;
    var bevelEnabled = bevelSize > 0 && bevelThickness > 0 && h > bevelThickness * 2.1;

    var innerW = bevelEnabled ? w - bevelSize * 2 : w;
    var innerD = bevelEnabled ? d - bevelSize * 2 : d;
    var innerR = Math.max(0, (r || 0) - (bevelEnabled ? bevelSize : 0));
    var innerChamfer = pin1Chamfer > 0 ? Math.max(0.01, pin1Chamfer - (bevelEnabled ? bevelSize : 0)) : 0;
    var depth = bevelEnabled ? h - bevelThickness * 2 : h;

    var shape;
    if (opts.cutSize > 0) {
      shape = createNotchedCoreShape(
        innerW,
        innerD,
        innerR,
        innerChamfer,
        opts.cutSize + (bevelEnabled ? bevelSize : 0)
      );
    } else {
      shape = createRoundedRectShape(innerW, innerD, innerR, innerChamfer);
    }

    if (holes && holes.length > 0) {
      for (var i = 0; i < holes.length; i++) {
        var hl = holes[i];
        var hw = hl.w + (bevelEnabled ? bevelSize * 2 : 0);
        var hd = hl.d + (bevelEnabled ? bevelSize * 2 : 0);
        shape.holes.push(createRoundedHolePath(hl.cx, -hl.cz, hw, hd, hl.r || 0));
      }
    }

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: bevelEnabled,
      bevelThickness: bevelEnabled ? bevelThickness : 0,
      bevelSize: bevelEnabled ? bevelSize : 0,
      bevelSegments: bevelEnabled ? 1 : 0,
      curveSegments: opts.curveSegments || 4
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBottom + (bevelEnabled ? bevelThickness : 0), 0);
    return geo;
  }

  // Watertight 3D bowed plate geometry with smooth top/bottom normals and crisp side walls
  function createWarpedPlateGeometry(w, d, h, segX, segZ, bowFn, yOffset) {
    var yo = yOffset || 0;
    var halfH = h * 0.5;
    var nx = segX + 1;
    var nz = segZ + 1;
    var topPts = new Array(nx * nz);
    var botPts = new Array(nx * nz);
    var topNorms = new Array(nx * nz);

    var eps = 0.002;
    var ix, iz, idx;
    for (iz = 0; iz <= segZ; iz++) {
      var v = (iz / segZ) * 2 - 1;
      var z = v * d * 0.5;
      for (ix = 0; ix <= segX; ix++) {
        var u = (ix / segX) * 2 - 1;
        var x = u * w * 0.5;
        var yc = bowFn(u, v) + yo;

        var dfdx = (bowFn(u + eps, v) - bowFn(u - eps, v)) / (eps * w);
        var dfdz = (bowFn(u, v + eps) - bowFn(u, v - eps)) / (eps * d);
        var nLen = Math.sqrt(dfdx * dfdx + 1 + dfdz * dfdz);

        idx = iz * nx + ix;
        topPts[idx] = [x, yc + halfH, z];
        botPts[idx] = [x, yc - halfH, z];
        topNorms[idx] = [-dfdx / nLen, 1 / nLen, -dfdz / nLen];
      }
    }

    var posList = [];
    var normList = [];

    function pushTri(p0, p1, p2, n0, n1, n2) {
      posList.push(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p2[0], p2[1], p2[2]);
      normList.push(n0[0], n0[1], n0[2], n1[0], n1[1], n1[2], n2[0], n2[1], n2[2]);
    }

    function pushFlatQuad(p0, p1, p2, p3, n) {
      pushTri(p0, p1, p2, n, n, n);
      pushTri(p0, p2, p3, n, n, n);
    }

    // Top (+Y) & Bottom (-Y) curved faces
    for (iz = 0; iz < segZ; iz++) {
      for (ix = 0; ix < segX; ix++) {
        var iA = iz * nx + ix;
        var iB = iz * nx + (ix + 1);
        var iC = (iz + 1) * nx + (ix + 1);
        var iD = (iz + 1) * nx + ix;

        // Top CCW -> +Y
        pushTri(topPts[iA], topPts[iD], topPts[iC], topNorms[iA], topNorms[iD], topNorms[iC]);
        pushTri(topPts[iA], topPts[iC], topPts[iB], topNorms[iA], topNorms[iC], topNorms[iB]);

        // Bottom CCW -> -Y
        var nA = [-topNorms[iA][0], -topNorms[iA][1], -topNorms[iA][2]];
        var nB = [-topNorms[iB][0], -topNorms[iB][1], -topNorms[iB][2]];
        var nC = [-topNorms[iC][0], -topNorms[iC][1], -topNorms[iC][2]];
        var nD = [-topNorms[iD][0], -topNorms[iD][1], -topNorms[iD][2]];
        pushTri(botPts[iA], botPts[iC], botPts[iD], nA, nC, nD);
        pushTri(botPts[iA], botPts[iB], botPts[iC], nA, nB, nC);
      }
    }

    // Front (+Z) & Back (-Z) side walls
    var nFront = [0, 0, 1];
    var nBack = [0, 0, -1];
    for (ix = 0; ix < segX; ix++) {
      var fL = segZ * nx + ix;
      var fR = segZ * nx + (ix + 1);
      pushFlatQuad(botPts[fL], botPts[fR], topPts[fR], topPts[fL], nFront);

      var bL = ix;
      var bR = ix + 1;
      pushFlatQuad(botPts[bL], topPts[bL], topPts[bR], botPts[bR], nBack);
    }

    // Right (+X) & Left (-X) side walls
    var nRight = [1, 0, 0];
    var nLeft = [-1, 0, 0];
    for (iz = 0; iz < segZ; iz++) {
      var r0 = iz * nx + segX;
      var r1 = (iz + 1) * nx + segX;
      pushFlatQuad(botPts[r0], topPts[r0], topPts[r1], botPts[r1], nRight);

      var l0 = iz * nx;
      var l1 = (iz + 1) * nx;
      pushFlatQuad(botPts[l0], botPts[l1], topPts[l1], topPts[l0], nLeft);
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(posList), 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(normList), 3));
    return geo;
  }

  function makeBoxMesh(w, h, d, mat, x, y, z) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    return enableShadows(m);
  }

  function buildInstanced(geo, mat, items) {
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
    }
    mesh.instanceMatrix.needsUpdate = true;
    return mesh;
  }

  // Straight 3D force vector arrow from (x0,y0,z0) to tip (x1,y1,z1)
  function makeStraightArrow(x0, y0, z0, x1, y1, z1, shaftR, headR, headH, mat) {
    var grp = new THREE.Group();
    var dx = x1 - x0;
    var dy = y1 - y0;
    var dz = z1 - z0;
    var len = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (len < 0.001) return grp;

    _dir.set(dx / len, dy / len, dz / len);
    _quat.setFromUnitVectors(_up, _dir);

    var shaftLen = Math.max(0.01, len - headH);
    var shaft = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(shaftR, shaftR, shaftLen, 8),
      mat
    ));
    shaft.position.set(
      x0 + _dir.x * shaftLen * 0.5,
      y0 + _dir.y * shaftLen * 0.5,
      z0 + _dir.z * shaftLen * 0.5
    );
    shaft.quaternion.copy(_quat);
    grp.add(shaft);

    var head = enableShadows(new THREE.Mesh(
      new THREE.ConeGeometry(headR, headH, 8),
      mat
    ));
    head.position.set(
      x0 + _dir.x * (shaftLen + headH * 0.5),
      y0 + _dir.y * (shaftLen + headH * 0.5),
      z0 + _dir.z * (shaftLen + headH * 0.5)
    );
    head.quaternion.copy(_quat);
    grp.add(head);

    return grp;
  }

  // Curved 3D stress/force line along CatmullRomCurve3 with tangent cone arrowhead
  function makeCurvedArrow(points, tubeR, headR, headH, mat, arrowAtStart) {
    var grp = new THREE.Group();
    var curve = new THREE.CatmullRomCurve3(points);
    var tube = enableShadows(new THREE.Mesh(
      new THREE.TubeGeometry(curve, 14, tubeR, 6, false),
      mat
    ));
    grp.add(tube);

    var tPos = arrowAtStart ? 0.0 : 1.0;
    var pt = curve.getPoint(tPos);
    var tan = curve.getTangent(tPos).normalize();
    if (arrowAtStart) tan.negate();

    _quat.setFromUnitVectors(_up, tan);
    var head = enableShadows(new THREE.Mesh(
      new THREE.ConeGeometry(headR, headH, 8),
      mat
    ));
    head.position.set(
      pt.x + tan.x * headH * 0.35,
      pt.y + tan.y * headH * 0.35,
      pt.z + tan.z * headH * 0.35
    );
    head.quaternion.copy(_quat);
    grp.add(head);

    return grp;
  }

  // ---------------------------------------------------------------------------
  // Master Parametric Dimensions
  // Closed assembly fits inside ~3.64 x 0.81 x 2.36 (<= 4x4x4), centered near origin
  // ---------------------------------------------------------------------------
  var SUB_CX = -0.58;
  var SUB_W = 2.36;
  var SUB_D = 2.36;
  var SUB_R = 0.08;
  var PIN1_CH = 0.16;
  var CORE_CUT = 0.62;

  // Vertical closed-state stackup coordinates (exact 0.002 clearance gaps, zero overlap)
  var CORE_HALF_H = 0.096; // [-0.096, +0.096]
  var VIA_H = 0.034;
  var ABF_H = 0.032;
  var SR_H = 0.024;

  // Index 1..3 for tiers moving outward from the central core
  var UPPER_VIA_Y0 = [0, 0.098, 0.168, 0.238];
  var UPPER_ABF_Y0 = [0, 0.134, 0.204, 0.274];
  var TOP_SR_Y0 = 0.308;

  var LOWER_VIA_Y0 = [0, -0.132, -0.202, -0.272];
  var LOWER_ABF_Y0 = [0, -0.166, -0.236, -0.306];
  var BOT_SR_Y0 = -0.332;

  // Central 3x3 C4 SRO window grid (aligned strictly between Top SR and C4 bumps)
  var C4_WIN_XS = [-0.50, 0.0, 0.50];
  var C4_WIN_ZS = [-0.42, 0.0, 0.42];
  var C4_WIN_W = 0.42;
  var C4_WIN_D = 0.34;

  // Adjacent warpage specimen layout
  var WARP_CX = 1.34;
  var WARP_W = 1.02;
  var WARP_D = 1.02;
  var WARP_BOW = 0.145;

  // ---------------------------------------------------------------------------
  // Shared Instanced Geometries
  // ---------------------------------------------------------------------------
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_CYL_6 = new THREE.CylinderGeometry(1, 1, 1, 6);
  var GEO_CYL_8 = new THREE.CylinderGeometry(1, 1, 1, 8);

  // Tapered laser micro-via geometries (wider on laser-entry side + capture flange)
  function createFlangedMicroViaGeo(isUpper) {
    var cone, flange;
    if (isUpper) {
      cone = new THREE.CylinderGeometry(0.024, 0.011, 0.0295, 7);
      cone.translate(0, -0.00175, 0);
      flange = new THREE.CylinderGeometry(0.0315, 0.0315, 0.0035, 7);
      flange.translate(0, 0.01475, 0);
    } else {
      cone = new THREE.CylinderGeometry(0.011, 0.024, 0.0295, 7);
      cone.translate(0, 0.00175, 0);
      flange = new THREE.CylinderGeometry(0.0315, 0.0315, 0.0035, 7);
      flange.translate(0, -0.01475, 0);
    }
    return mergeBufferGeometries([cone, flange]);
  }
  var GEO_VIA_UP = createFlangedMicroViaGeo(true);
  var GEO_VIA_DN = createFlangedMicroViaGeo(false);

  // C4 bump copper pedestal (UBM pad + copper pillar) & solder dome
  function createC4PedestalGeo() {
    var pad = new THREE.CylinderGeometry(0.025, 0.025, 0.006, 7);
    pad.translate(0, 0.311, 0);
    var pillar = new THREE.CylinderGeometry(0.0175, 0.0195, 0.022, 7, 1, true);
    pillar.translate(0, 0.325, 0);
    return mergeBufferGeometries([pad, pillar]);
  }
  var GEO_C4_PEDESTAL = createC4PedestalGeo();
  var GEO_C4_DOME = new THREE.SphereGeometry(0.0235, 7, 5);

  // BGA copper ring, ENIG finish disc, and solder ball
  var GEO_BGA_CU_PAD = new THREE.CylinderGeometry(0.056, 0.056, 0.004, 8);
  var GEO_BGA_ENIG_PAD = new THREE.CylinderGeometry(0.048, 0.048, 0.005, 8);
  var GEO_BGA_BALL = new THREE.SphereGeometry(0.052, 8, 6);

  // ===========================================================================
  // 1. CORE: Glass-Epoxy Core + Stepped Woven Fiberglass Cutaway + Core PTHs
  // ===========================================================================
  function buildCore() {
    var group = new THREE.Group();
    group.name = 'Glass_Epoxy_Core';
    group.position.set(SUB_CX, 0, 0);

    // Main beige BT-resin / glass-epoxy core body with L-cutaway at front-right (+X, +Z)
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W, 0.176, SUB_D, SUB_R, -0.088, {
        pin1Chamfer: PIN1_CH,
        cutSize: CORE_CUT,
        bevelSize: 0.004,
        bevelThickness: 0.004
      }),
      MAT.coreResin
    )));

    // Top & bottom core copper foil power/ground cladding planes (notched to match cutaway)
    var cuCladTop = createExtrudedSlabGeometry(SUB_W - 0.024, 0.007, SUB_D - 0.024, SUB_R - 0.01, 0.088, {
      pin1Chamfer: PIN1_CH - 0.01,
      cutSize: CORE_CUT + 0.012
    });
    var cuCladBot = createExtrudedSlabGeometry(SUB_W - 0.024, 0.007, SUB_D - 0.024, SUB_R - 0.01, -0.095, {
      pin1Chamfer: PIN1_CH - 0.01,
      cutSize: CORE_CUT + 0.012
    });
    group.add(enableShadows(new THREE.Mesh(cuCladTop, MAT.copperMatte)));
    group.add(enableShadows(new THREE.Mesh(cuCladBot, MAT.copperMatte)));

    // Recessed backing bed inside cutaway corner
    group.add(makeBoxMesh(0.58, 0.034, 0.58, MAT.coreMatrix, 0.86, -0.071, 0.86));

    // --- 3 Stair-Stepped Plies of 3D Plain-Weave Fiberglass Cloth inside Cutaway ---
    var plySpecs = [
      { n: 5, y: -0.036, c: 0.860, len: 0.480, cycles: 2.5 },
      { n: 4, y:  0.000, c: 0.812, len: 0.384, cycles: 2.0 },
      { n: 3, y:  0.036, c: 0.764, len: 0.288, cycles: 1.5 }
    ];
    var pitch = 0.096;

    for (var pi = 0; pi < plySpecs.length; pi++) {
      var ps = plySpecs[pi];
      var curve = new SinusoidalYarnCurve(ps.len, 0.014, ps.cycles);
      var yarnGeo = new THREE.TubeGeometry(curve, ps.n * 3, 0.012, 4, false);
      yarnGeo.scale(1, 0.50, 1);

      var warpItems = [];
      var weftItems = [];
      for (var k = 0; k < ps.n; k++) {
        var offset = (k - (ps.n - 1) * 0.5) * pitch;
        var flip = (k % 2 === 1);
        // Warp runs along X; phase flips on alternating rows via rx = PI
        warpItems.push({
          x: ps.c,
          y: ps.y,
          z: ps.c + offset,
          rx: flip ? Math.PI : 0,
          ry: 0,
          rz: 0
        });
        // Weft runs along Z; opposite phase so yarns interlace over/under cleanly
        weftItems.push({
          x: ps.c + offset,
          y: ps.y,
          z: ps.c,
          rx: flip ? 0 : Math.PI,
          ry: flip ? -Math.PI * 0.5 : Math.PI * 0.5,
          rz: 0
        });
      }
      group.add(buildInstanced(yarnGeo, MAT.glassWarp, warpItems));
      group.add(buildInstanced(yarnGeo, MAT.glassWeft, weftItems));
    }

    // Translucent epoxy resin glaze block over inner cutaway weave (non-shadow-casting)
    var glazeMesh = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.106, 0.34), MAT.coreGlaze);
    glazeMesh.position.set(0.75, 0.002, 0.75);
    glazeMesh.castShadow = false;
    glazeMesh.receiveShadow = true;
    group.add(glazeMesh);

    // --- Mechanically Drilled Resin-Plugged Plated Through-Holes (PTHs) ---
    var pthPads = [];
    var pthPlugs = [];
    var pthBarrels = [];
    var pthBarrelPlugs = [];

    // 7x7 interior PTH array (excluding cutaway corner)
    for (var ix = -3; ix <= 3; ix++) {
      var px = ix * 0.30;
      for (var iz = -3; iz <= 3; iz++) {
        var pz = iz * 0.30;
        if (px > 0.50 && pz > 0.50) continue;
        // Skip Pin-1 chamfer clearance corner
        if (px < -0.82 && pz > 0.82) continue;

        pthPads.push({ x: px, y:  0.0942, z: pz, sx: 0.044, sy: 0.0036, sz: 0.044 });
        pthPads.push({ x: px, y: -0.0942, z: pz, sx: 0.044, sy: 0.0036, sz: 0.044 });
        pthPlugs.push({ x: px, y:  0.0950, z: pz, sx: 0.025, sy: 0.0022, sz: 0.025 });
        pthPlugs.push({ x: px, y: -0.0950, z: pz, sx: 0.025, sy: 0.0022, sz: 0.025 });
      }
    }

    // 6 Exposed Sectioned PTH Copper Barrels along both cutaway walls (x = 0.56 and z = 0.56)
    var wallPos = [0.68, 0.86, 1.04];
    for (var wi = 0; wi < wallPos.length; wi++) {
      var wp = wallPos[wi];
      // Along X = 0.56 cut wall
      pthBarrels.push({ x: 0.562, y: 0, z: wp, sx: 0.028, sy: 0.186, sz: 0.028 });
      pthBarrelPlugs.push({ x: 0.568, y: 0, z: wp, sx: 0.017, sy: 0.188, sz: 0.017 });
      pthPads.push({ x: 0.562, y:  0.0935, z: wp, sx: 0.040, sy: 0.004, sz: 0.040 });
      pthPads.push({ x: 0.562, y: -0.0935, z: wp, sx: 0.040, sy: 0.004, sz: 0.040 });

      // Along Z = 0.56 cut wall
      pthBarrels.push({ x: wp, y: 0, z: 0.562, sx: 0.028, sy: 0.186, sz: 0.028 });
      pthBarrelPlugs.push({ x: wp, y: 0, z: 0.568, sx: 0.017, sy: 0.188, sz: 0.017 });
      pthPads.push({ x: wp, y:  0.0935, z: 0.562, sx: 0.040, sy: 0.004, sz: 0.040 });
      pthPads.push({ x: wp, y: -0.0935, z: 0.562, sx: 0.040, sy: 0.004, sz: 0.040 });
    }

    group.add(buildInstanced(GEO_CYL_6, MAT.copper, pthPads));
    group.add(buildInstanced(GEO_CYL_6, MAT.plugResin, pthPlugs));
    group.add(buildInstanced(GEO_CYL_8, MAT.copperBright, pthBarrels));
    group.add(buildInstanced(GEO_CYL_6, MAT.plugResin, pthBarrelPlugs));

    return group;
  }

  // ===========================================================================
  // 2. ABF: Multi-Layer ABF Buildup Dielectric Slabs + Copper Routing Networks
  // 3 Upper + 3 Lower symmetric layers (6 instances total, all id: 'abf')
  // ===========================================================================
  function buildAbfLayer(layerIdx, isUpper) {
    var group = new THREE.Group();
    group.name = (isUpper ? 'ABF_Upper_L' : 'ABF_Lower_L') + layerIdx;
    group.position.set(SUB_CX, 0, 0);

    var y0 = isUpper ? UPPER_ABF_Y0[layerIdx] : LOWER_ABF_Y0[layerIdx];
    var slabMat = layerIdx === 1 ? MAT.abfL1 : (layerIdx === 2 ? MAT.abfL2 : MAT.abfL3);

    // Dielectric buildup slab: occupies [y0 + 0.003, y0 + 0.029] (height 0.026)
    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W, 0.026, SUB_D, SUB_R, y0 + 0.003, {
        pin1Chamfer: PIN1_CH,
        bevelSize: 0.003,
        bevelThickness: 0.003
      }),
      slabMat
    )));

    // Outward-facing copper RDL routing surface sits cleanly at yCu (thickness 0.0028)
    var yCu = isUpper ? (y0 + 0.0304) : (y0 + 0.0016);
    var cuH = 0.0028;
    var bars = [];
    var pads = [];

    // Perimeter copper ground/shield guard ring on every ABF layer
    bars.push({ x:  0.00, y: yCu, z: -1.11, sx: 2.16, sy: cuH, sz: 0.022 });
    bars.push({ x:  0.08, y: yCu, z:  1.11, sx: 2.00, sy: cuH, sz: 0.022 });
    bars.push({ x: -1.11, y: yCu, z: -0.08, sx: 0.022, sy: cuH, sz: 2.00 });
    bars.push({ x:  1.11, y: yCu, z:  0.00, sx: 0.022, sy: cuH, sz: 2.16 });

    var i, j, pos;
    if (layerIdx === 1) {
      // Layer 1 (closest to core): Perforated cross-hatched copper power/ground mesh plane
      for (i = -5; i <= 5; i++) {
        pos = i * 0.185;
        // Skip center split moat to show segmented power/ground domain islands
        if (i === 0) continue;
        bars.push({ x: pos, y: yCu, z: 0, sx: 0.028, sy: cuH, sz: 1.98 });
        bars.push({ x: 0, y: yCu, z: pos, sx: 1.98, sy: cuH, sz: 0.028 });
      }
      // Central core-power bus frame
      bars.push({ x: 0, y: yCu, z: -0.52, sx: 1.08, sy: cuH, sz: 0.044 });
      bars.push({ x: 0, y: yCu, z:  0.52, sx: 1.08, sy: cuH, sz: 0.044 });
      bars.push({ x: -0.52, y: yCu, z: 0, sx: 0.044, sy: cuH, sz: 1.08 });
      bars.push({ x:  0.52, y: yCu, z: 0, sx: 0.044, sy: cuH, sz: 1.08 });

      // Capture pads at inner PTH/via intersections
      for (i = -2; i <= 2; i++) {
        for (j = -2; j <= 2; j++) {
          pads.push({ x: i * 0.37, y: yCu, z: j * 0.37, sx: 0.038, sy: cuH, sz: 0.038 });
        }
      }
    } else if (layerIdx === 2) {
      // Layer 2 (mid buildup): High-density orthogonal differential signal routing buses
      if (isUpper) {
        // Upper L2: X-dominant differential signal pairs + Z fan-out trunks
        for (i = -8; i <= 8; i++) {
          var zt = i * 0.118;
          if (i % 3 === 0) continue;
          bars.push({ x: 0, y: yCu, z: zt, sx: 2.02, sy: cuH, sz: 0.018 });
        }
        // Cross power spine rails
        for (j = -3; j <= 3; j += 2) {
          bars.push({ x: j * 0.28, y: yCu, z: 0, sx: 0.032, sy: cuH, sz: 1.96 });
        }
      } else {
        // Lower L2: Z-dominant fan-out signal buses bridging core to BGA pitch
        for (i = -8; i <= 8; i++) {
          var xt = i * 0.118;
          if (i % 3 === 0) continue;
          bars.push({ x: xt, y: yCu, z: 0, sx: 0.018, sy: cuH, sz: 2.02 });
        }
        for (j = -3; j <= 3; j += 2) {
          bars.push({ x: 0, y: yCu, z: j * 0.28, sx: 1.96, sy: cuH, sz: 0.032 });
        }
      }
      // Mid-layer via landing pads
      for (i = -2; i <= 2; i++) {
        for (j = -2; j <= 2; j++) {
          if (i === 0 && j === 0) continue;
          pads.push({ x: i * 0.42, y: yCu, z: j * 0.42, sx: 0.034, sy: cuH, sz: 0.034 });
        }
      }
    } else {
      // Layer 3 (outermost buildup): Fine-pitch C4 escape (Upper) or BGA redistribution (Lower)
      if (isUpper) {
        // Central C4 interposer landing zone border frame
        bars.push({ x: 0, y: yCu, z: -0.62, sx: 1.48, sy: cuH, sz: 0.024 });
        bars.push({ x: 0, y: yCu, z:  0.62, sx: 1.48, sy: cuH, sz: 0.024 });
        bars.push({ x: -0.74, y: yCu, z: 0, sx: 0.024, sy: cuH, sz: 1.26 });
        bars.push({ x:  0.74, y: yCu, z: 0, sx: 0.024, sy: cuH, sz: 1.26 });

        // Radial fan-out escape traces from central C4 array to outer decoupling zones
        for (i = -6; i <= 6; i++) {
          var fx = i * 0.112;
          bars.push({ x: fx, y: yCu, z: -0.84, sx: 0.016, sy: cuH, sz: 0.42 });
          bars.push({ x: fx, y: yCu, z:  0.84, sx: 0.016, sy: cuH, sz: 0.42 });
        }
        for (j = -5; j <= 5; j++) {
          var fz = j * 0.112;
          bars.push({ x: -0.90, y: yCu, z: fz, sx: 0.30, sy: cuH, sz: 0.016 });
          bars.push({ x:  0.90, y: yCu, z: fz, sx: 0.30, sy: cuH, sz: 0.016 });
        }
        // Subtle inner fine-pitch C4 routing cross-bars
        for (i = 0; i < C4_WIN_XS.length; i++) {
          bars.push({ x: C4_WIN_XS[i], y: yCu, z: 0, sx: 0.020, sy: cuH, sz: 1.18 });
        }
        for (j = 0; j < C4_WIN_ZS.length; j++) {
          bars.push({ x: 0, y: yCu, z: C4_WIN_ZS[j], sx: 1.42, sy: cuH, sz: 0.020 });
        }
        // Peripheral SMD decoupling landing pads (exposed through Top SR outer windows!)
        var smdXs = [-0.66, -0.50, -0.34, 0.34, 0.50, 0.66];
        for (i = 0; i < smdXs.length; i++) {
          pads.push({ x: smdXs[i], y: yCu, z: -0.88, sx: 0.042, sy: cuH, sz: 0.042 });
          pads.push({ x: smdXs[i], y: yCu, z:  0.88, sx: 0.042, sy: cuH, sz: 0.042 });
        }
        var smdZs = [-0.50, -0.38, -0.26, 0.26, 0.38, 0.50];
        for (j = 0; j < smdZs.length; j++) {
          pads.push({ x: -0.92, y: yCu, z: smdZs[j], sx: 0.042, sy: cuH, sz: 0.042 });
          pads.push({ x:  0.92, y: yCu, z: smdZs[j], sx: 0.042, sy: cuH, sz: 0.042 });
        }
      } else {
        // Lower L3: Bottom BGA quadrant redistribution bus + central LSC power plane
        bars.push({ x: 0, y: yCu, z: 0, sx: 0.16, sy: cuH, sz: 1.96 });
        bars.push({ x: 0, y: yCu, z: 0, sx: 1.96, sy: cuH, sz: 0.16 });

        for (var qx = -1; qx <= 1; qx += 2) {
          for (var qz = -1; qz <= 1; qz += 2) {
            for (i = 0; i < 5; i++) {
              var bCoord = 0.27 + i * 0.155;
              bars.push({ x: qx * bCoord, y: yCu, z: qz * 0.58, sx: 0.016, sy: cuH, sz: 0.72 });
              bars.push({ x: qx * 0.58, y: yCu, z: qz * bCoord, sx: 0.72, sy: cuH, sz: 0.016 });
            }
          }
        }
        // Central LSC cavity copper ground grid visible through Bottom SR center window
        pads.push({ x: 0, y: yCu, z: 0, sx: 0.072, sy: cuH, sz: 0.072 });
      }
    }

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copper, bars));
    if (pads.length > 0) {
      group.add(buildInstanced(GEO_CYL_6, MAT.copperBright, pads));
    }

    return group;
  }

  // ===========================================================================
  // 3. VIA: Tapered Conical Laser Micro-Via Arrays (6 Inter-Layer Tiers, InstancedMesh)
  // Upper tiers taper downward (top-drilled); lower tiers taper upward (bottom-drilled)
  // ===========================================================================
  function buildViaTier(tierIdx, isUpper) {
    var group = new THREE.Group();
    group.name = (isUpper ? 'Laser_MicroVia_Upper_T' : 'Laser_MicroVia_Lower_T') + tierIdx;
    var y0 = isUpper ? UPPER_VIA_Y0[tierIdx] : LOWER_VIA_Y0[tierIdx];
    var yCenter = y0 + VIA_H * 0.5;
    group.position.set(SUB_CX, yCenter, 0);

    // Inner sub-group enables gentle vertical elongation during explode for clarity
    var inner = new THREE.Group();
    group.add(inner);

    var viaItems = [];
    var linkBars = [];

    // Progressive lateral stagger per tier for outer fan-out micro-vias (stress relief)
    var staggerShift = (tierIdx - 2) * 0.048;

    // 1. Central 3x3 high-density stacked/semi-staggered micro-via clusters (36 vias)
    var wx, wz, cx, cz, dx, dz;
    for (wx = 0; wx < C4_WIN_XS.length; wx++) {
      cx = C4_WIN_XS[wx];
      for (wz = 0; wz < C4_WIN_ZS.length; wz++) {
        cz = C4_WIN_ZS[wz];
        for (dx = -1; dx <= 1; dx += 2) {
          for (dz = -1; dz <= 1; dz += 2) {
            var vx = cx + dx * 0.105 + (tierIdx === 2 ? dx * 0.018 : 0);
            var vz = cz + dz * 0.088 + (tierIdx === 2 ? dz * 0.016 : 0);
            viaItems.push({ x: vx, y: 0, z: vz });
          }
        }
        // Short copper inter-via stagger bridge bars linking pairs inside each cluster
        var linkY = isUpper ? 0.0148 : -0.0148;
        linkBars.push({ x: cx, y: linkY, z: cz - 0.088, sx: 0.21, sy: 0.0026, sz: 0.014 });
        linkBars.push({ x: cx, y: linkY, z: cz + 0.088, sx: 0.21, sy: 0.0026, sz: 0.014 });
      }
    }

    // 2. Outer fan-out staggered micro-via ring (16 vias around perimeter power/signal lanes)
    var ringCoords = [-0.66, -0.22, 0.22, 0.66];
    for (var ri = 0; ri < ringCoords.length; ri++) {
      var rc = ringCoords[ri];
      viaItems.push({ x: rc + staggerShift, y: 0, z: -0.92 });
      viaItems.push({ x: rc - staggerShift, y: 0, z:  0.92 });
      viaItems.push({ x: -0.94, y: 0, z: rc + staggerShift });
      viaItems.push({ x:  0.94, y: 0, z: rc - staggerShift });
    }

    var viaGeo = isUpper ? GEO_VIA_UP : GEO_VIA_DN;
    inner.add(buildInstanced(viaGeo, MAT.copperBright, viaItems));
    inner.add(buildInstanced(GEO_UNIT_BOX, MAT.copper, linkBars));

    // Gently accentuate micro-via cone height when exploded so taper reads effortlessly
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      inner.scale.y = 1.0 + 0.45 * u;
    };

    return group;
  }

  // ===========================================================================
  // 4A. SR TOP: Windowed Top Solder Resist (3x3 C4 SRO Windows + Peripheral Windows)
  // ===========================================================================
  function buildTopSolderResist() {
    var group = new THREE.Group();
    group.name = 'Top_Solder_Resist';
    group.position.set(SUB_CX, 0, 0);

    var holes = [];
    // 9 Central C4 SRO Windows (3x3 grid matching C4 bump sub-arrays)
    for (var ix = 0; ix < C4_WIN_XS.length; ix++) {
      for (var iz = 0; iz < C4_WIN_ZS.length; iz++) {
        holes.push({
          cx: C4_WIN_XS[ix],
          cz: C4_WIN_ZS[iz],
          w: C4_WIN_W,
          d: C4_WIN_D,
          r: 0.022
        });
      }
    }

    // 8 Peripheral SMD decoupling-capacitor land windows
    holes.push({ cx: -0.50, cz: -0.88, w: 0.48, d: 0.16, r: 0.016 });
    holes.push({ cx:  0.50, cz: -0.88, w: 0.48, d: 0.16, r: 0.016 });
    holes.push({ cx: -0.50, cz:  0.88, w: 0.48, d: 0.16, r: 0.016 });
    holes.push({ cx:  0.50, cz:  0.88, w: 0.48, d: 0.16, r: 0.016 });
    holes.push({ cx: -0.92, cz: -0.38, w: 0.16, d: 0.42, r: 0.016 });
    holes.push({ cx: -0.92, cz:  0.38, w: 0.16, d: 0.42, r: 0.016 });
    holes.push({ cx:  0.92, cz: -0.38, w: 0.16, d: 0.42, r: 0.016 });
    holes.push({ cx:  0.92, cz:  0.38, w: 0.16, d: 0.42, r: 0.016 });

    // 3 Corner optical alignment fiducial SRO openings
    holes.push({ cx:  0.98, cz:  0.98, w: 0.11, d: 0.11, r: 0.048 });
    holes.push({ cx:  0.98, cz: -0.98, w: 0.11, d: 0.11, r: 0.048 });
    holes.push({ cx: -0.98, cz: -0.98, w: 0.11, d: 0.11, r: 0.048 });

    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W, SR_H, SUB_D, SUB_R, TOP_SR_Y0, {
        pin1Chamfer: PIN1_CH,
        holes: holes,
        bevelSize: 0.004,
        bevelThickness: 0.004,
        curveSegments: 4
      }),
      MAT.srBody
    )));

    // Crisp raised perimeter alignment trim frame around the C4 window field
    var yTrim = TOP_SR_Y0 + SR_H + 0.0012;
    var trims = [
      { x: 0, y: yTrim, z: -0.625, sx: 1.50, sy: 0.0024, sz: 0.018 },
      { x: 0, y: yTrim, z:  0.625, sx: 1.50, sy: 0.0024, sz: 0.018 },
      { x: -0.745, y: yTrim, z: 0, sx: 0.018, sy: 0.0024, sz: 1.26 },
      { x:  0.745, y: yTrim, z: 0, sx: 0.018, sy: 0.0024, sz: 1.26 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.srRim, trims));

    // Pin-1 beige metallic orientation triangle near front-left chamfer (-X, +Z)
    var triShape = new THREE.Shape();
    triShape.moveTo(0, 0);
    triShape.lineTo(0.14, 0);
    triShape.lineTo(0, 0.14);
    triShape.closePath();
    var triGeo = new THREE.ExtrudeGeometry(triShape, { depth: 0.003, bevelEnabled: false });
    triGeo.rotateX(-Math.PI * 0.5);
    var pin1Mark = enableShadows(new THREE.Mesh(triGeo, MAT.beigeMetal));
    pin1Mark.position.set(-1.02, TOP_SR_Y0 + SR_H + 0.0005, 1.02);
    group.add(pin1Mark);

    return group;
  }

  // ===========================================================================
  // 4B. SR BOTTOM: Windowed Bottom Solder Resist (4 Quadrant BGA Windows + Center Cavity)
  // ===========================================================================
  function buildBottomSolderResist() {
    var group = new THREE.Group();
    group.name = 'Bottom_Solder_Resist';
    group.position.set(SUB_CX, 0, 0);

    var holes = [
      { cx: -0.58, cz: -0.58, w: 0.80, d: 0.80, r: 0.04 },
      { cx:  0.58, cz: -0.58, w: 0.80, d: 0.80, r: 0.04 },
      { cx: -0.58, cz:  0.58, w: 0.80, d: 0.80, r: 0.04 },
      { cx:  0.58, cz:  0.58, w: 0.80, d: 0.80, r: 0.04 },
      // Central land-side cavity SRO window
      { cx:  0.00, cz:  0.00, w: 0.22, d: 0.22, r: 0.025 }
    ];

    group.add(enableShadows(new THREE.Mesh(
      createExtrudedSlabGeometry(SUB_W, SR_H, SUB_D, SUB_R, BOT_SR_Y0, {
        pin1Chamfer: PIN1_CH,
        holes: holes,
        bevelSize: 0.004,
        bevelThickness: 0.004,
        curveSegments: 4
      }),
      MAT.srBody
    )));

    // Subtle underside border ribs reinforcing the cross-web around the central cavity
    var yRib = BOT_SR_Y0 - 0.0012;
    var ribs = [
      { x: 0, y: yRib, z: -0.145, sx: 0.28, sy: 0.0024, sz: 0.016 },
      { x: 0, y: yRib, z:  0.145, sx: 0.28, sy: 0.0024, sz: 0.016 },
      { x: -0.145, y: yRib, z: 0, sx: 0.016, sy: 0.0024, sz: 0.28 },
      { x:  0.145, y: yRib, z: 0, sx: 0.016, sy: 0.0024, sz: 0.28 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.srRim, ribs));

    return group;
  }

  // ===========================================================================
  // 5. C4: Top Central Flip-Chip C4 Bump Array (Copper UBM/Pillar + Solder Dome)
  // 9 SRO windows x 4x4 grid = 144 C4 bumps cleanly aligned inside Top SR openings
  // ===========================================================================
  function buildC4Array() {
    var group = new THREE.Group();
    group.name = 'Top_C4_Bump_Array';
    group.position.set(SUB_CX, 0, 0);

    var pedestals = [];
    var domes = [];
    var localXs = [-0.138, -0.046, 0.046, 0.138];
    var localZs = [-0.108, -0.036, 0.036, 0.108];

    for (var wx = 0; wx < C4_WIN_XS.length; wx++) {
      for (var wz = 0; wz < C4_WIN_ZS.length; wz++) {
        var cx = C4_WIN_XS[wx];
        var cz = C4_WIN_ZS[wz];
        for (var ix = 0; ix < localXs.length; ix++) {
          for (var iz = 0; iz < localZs.length; iz++) {
            var bx = cx + localXs[ix];
            var bz = cz + localZs[iz];
            pedestals.push({ x: bx, y: 0, z: bz });
            domes.push({ x: bx, y: 0.354, z: bz, sx: 1.0, sy: 0.88, sz: 1.0 });
          }
        }
      }
    }

    group.add(buildInstanced(GEO_C4_PEDESTAL, MAT.copperBright, pedestals));
    group.add(buildInstanced(GEO_C4_DOME, MAT.solderC4, domes));

    return group;
  }

  // ===========================================================================
  // 6. BGA: Bottom BGA Copper/ENIG Pads & Solder Ball Grid Array (InstancedMesh)
  // 4 Quadrants x 24 depopulated sites = 96 BGA balls inside Bottom SR windows
  // ===========================================================================
  function buildBgaArray() {
    var group = new THREE.Group();
    group.name = 'Bottom_BGA_Pads_And_Balls';
    group.position.set(SUB_CX, 0, 0);

    var cuPads = [];
    var enigPads = [];
    var balls = [];
    var coords = [0.27, 0.425, 0.58, 0.735, 0.89];

    for (var qx = -1; qx <= 1; qx += 2) {
      for (var qz = -1; qz <= 1; qz += 2) {
        for (var ix = 0; ix < coords.length; ix++) {
          for (var iz = 0; iz < coords.length; iz++) {
            // Depopulate single outermost corner ball of each quadrant for stress relief
            if (ix === 4 && iz === 4) continue;
            var bx = qx * coords[ix];
            var bz = qz * coords[iz];
            cuPads.push({ x: bx, y: -0.310, z: bz });
            enigPads.push({ x: bx, y: -0.3145, z: bz });
            balls.push({ x: bx, y: -0.360, z: bz, sx: 1.0, sy: 0.86, sz: 1.0 });
          }
        }
      }
    }

    group.add(buildInstanced(GEO_BGA_CU_PAD, MAT.copper, cuPads));
    group.add(buildInstanced(GEO_BGA_ENIG_PAD, MAT.beigeMetal, enigPads));
    group.add(buildInstanced(GEO_BGA_BALL, MAT.solderBga, balls));

    return group;
  }

  // ===========================================================================
  // 7. WARP: Adjacent Large-Format Substrate Warpage Control Specimen
  // Bowed multi-layer plate + flat metrology datum + CTE force lines +
  // ONE focal vermilion (0xc8102e) peak-bow deflection indicator at the crown.
  // ===========================================================================
  function buildWarpageSpecimen() {
    var group = new THREE.Group();
    group.name = 'Substrate_Warpage_Control';
    group.position.set(WARP_CX, 0, 0);

    // Axisymmetric dome / crying-mode warpage profile caused by Si-to-substrate CTE mismatch
    function bowFn(u, v) {
      return WARP_BOW * (1.0 - 0.86 * (u * u + v * v));
    }

    // --- A. Multi-Layer Bowed Large-Format Substrate Coupon ---
    var plateGroup = new THREE.Group();
    // Middle beige glass-epoxy core layer (thickness 0.032)
    plateGroup.add(enableShadows(new THREE.Mesh(
      createWarpedPlateGeometry(WARP_W, WARP_D, 0.032, 12, 12, bowFn, 0),
      MAT.coreResin
    )));
    // Upper dark slate ABF/SR buildup skin (offset +0.024 -> spans [+0.017, +0.031])
    plateGroup.add(enableShadows(new THREE.Mesh(
      createWarpedPlateGeometry(WARP_W, WARP_D, 0.014, 12, 12, bowFn, 0.024),
      MAT.srBody
    )));
    // Lower mid-gray ABF/SR buildup skin (offset -0.024 -> spans [-0.031, -0.017])
    plateGroup.add(enableShadows(new THREE.Mesh(
      createWarpedPlateGeometry(WARP_W, WARP_D, 0.014, 12, 12, bowFn, -0.024),
      MAT.abfL2
    )));
    // Bowed central silicon-interposer stress footprint patch on top surface (copper rim)
    plateGroup.add(enableShadows(new THREE.Mesh(
      createWarpedPlateGeometry(0.46, 0.46, 0.008, 6, 6, function (u, v) {
        return bowFn(u * 0.45, v * 0.45);
      }, 0.036),
      MAT.copperMatte
    )));
    group.add(plateGroup);

    // --- B. Flat Optical Metrology Reference Datum Frame (y = -0.230) ---
    var datumGroup = new THREE.Group();
    var datumY = -0.230;
    var fw = WARP_W + 0.06;
    var fd = WARP_D + 0.06;
    var barT = 0.028;
    var barH = 0.016;
    var datumBars = [
      { x: 0, y: datumY, z: -fd * 0.5, sx: fw, sy: barH, sz: barT },
      { x: 0, y: datumY, z:  fd * 0.5, sx: fw, sy: barH, sz: barT },
      { x: -fw * 0.5, y: datumY, z: 0, sx: barT, sy: barH, sz: fd - barT },
      { x:  fw * 0.5, y: datumY, z: 0, sx: barT, sy: barH, sz: fd - barT }
    ];
    datumGroup.add(buildInstanced(GEO_UNIT_BOX, MAT.datumFrame, datumBars));

    // Inner flat reference crosshair grid bars
    var crossBars = [
      { x: 0, y: datumY, z: 0, sx: fw - 0.04, sy: 0.006, sz: 0.012 },
      { x: 0, y: datumY, z: 0, sx: 0.012, sy: 0.006, sz: fd - 0.04 },
      { x: 0, y: datumY, z: -0.26, sx: fw - 0.06, sy: 0.004, sz: 0.007 },
      { x: 0, y: datumY, z:  0.26, sx: fw - 0.06, sy: 0.004, sz: 0.007 },
      { x: -0.26, y: datumY, z: 0, sx: 0.007, sy: 0.004, sz: fd - 0.06 },
      { x:  0.26, y: datumY, z: 0, sx: 0.007, sy: 0.004, sz: fd - 0.06 }
    ];
    datumGroup.add(buildInstanced(GEO_UNIT_BOX, MAT.datumWire, crossBars));

    // Central datum target disc on the flat base
    var baseDisc = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.008, 12),
      MAT.datumWire
    ));
    baseDisc.position.set(0, datumY + 0.004, 0);
    datumGroup.add(baseDisc);
    group.add(datumGroup);

    // --- C. Vertical Coplanarity Witness Pins (measure datum-to-plate deflection) ---
    // Central plumb pin spans datum top (-0.222) up to bowed underside (+0.100), L0 = 0.322
    var plumbL0 = 0.322;
    var plumbPin = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.0065, 0.0065, plumbL0, 8),
      MAT.datumWire
    ));
    plumbPin.position.set(0, -0.061, 0);
    group.add(plumbPin);

    // 4 Corner witness pins span datum top (-0.222) up to corner clearance (-0.148), L0 = 0.074
    var cornerL0 = 0.074;
    var cornerPinGeo = new THREE.CylinderGeometry(0.006, 0.006, cornerL0, 8);
    var cornerPins = [];
    var cPos = [
      [-0.47, -0.47],
      [ 0.47, -0.47],
      [-0.47,  0.47],
      [ 0.47,  0.47]
    ];
    for (var ci = 0; ci < cPos.length; ci++) {
      var cPin = enableShadows(new THREE.Mesh(cornerPinGeo, MAT.datumWire));
      cPin.position.set(cPos[ci][0], -0.185, cPos[ci][1]);
      group.add(cPin);
      cornerPins.push(cPin);
    }

    // --- D. Upper Curved CTE-Mismatch Force Lines & Corner Counter-Force Vectors ---
    var upperForceGroup = new THREE.Group();

    // 4 Radial curved copper CTE stress-flow arcs hugging the bowed top surface (+0.086 lift)
    var radialDirs = [
      [ 1,  0],
      [-1,  0],
      [ 0,  1],
      [ 0, -1]
    ];
    for (var di = 0; di < radialDirs.length; di++) {
      var dx = radialDirs[di][0];
      var dz = radialDirs[di][1];
      var pts = [];
      var segs = 6;
      for (var si = 0; si <= segs; si++) {
        var f = 0.22 + (si / segs) * 0.68; // radial u/v from 0.22 out to 0.90
        var u = dx * f;
        var v = dz * f;
        pts.push(new THREE.Vector3(
          u * WARP_W * 0.5,
          bowFn(u, v) + 0.086,
          v * WARP_D * 0.5
        ));
      }
      upperForceGroup.add(makeCurvedArrow(pts, 0.009, 0.024, 0.056, MAT.copperBright, false));
    }

    // 4 Corner vertical downward counter-moment / warpage-control clamping arrows
    for (var k = 0; k < cPos.length; k++) {
      var cx = cPos[k][0];
      var cz = cPos[k][1];
      upperForceGroup.add(makeStraightArrow(cx, 0.105, cz, cx, -0.048, cz, 0.0075, 0.022, 0.050, MAT.forceGray));
    }

    // --- SINGLE VERMILION (0xc8102e) FOCAL WIDGET IN THE ENTIRE MODEL ---
    // Peak warpage crown deflection callout collar + upward apex vector right at (0, crown, 0)
    var crownCollar = enableShadows(new THREE.Mesh(
      new THREE.TorusGeometry(0.052, 0.0085, 8, 18),
      MAT.accentRed
    ));
    crownCollar.rotation.x = Math.PI * 0.5;
    crownCollar.position.set(0, 0.194, 0);
    upperForceGroup.add(crownCollar);

    upperForceGroup.add(makeStraightArrow(0, 0.196, 0, 0, 0.396, 0, 0.012, 0.034, 0.078, MAT.accentRed));
    group.add(upperForceGroup);

    // --- E. Lower Opposing Tensile Stress Arcs (underneath bowed plate, above datum) ---
    var lowerForceGroup = new THREE.Group();
    for (var li = 0; li < radialDirs.length; li++) {
      var ldx = radialDirs[li][0];
      var ldz = radialDirs[li][1];
      var lPts = [];
      for (var ls = 0; ls <= 5; ls++) {
        var lf = 0.24 + (ls / 5) * 0.62;
        var lu = ldx * lf;
        var lv = ldz * lf;
        lPts.push(new THREE.Vector3(
          lu * WARP_W * 0.5,
          bowFn(lu, lv) - 0.078,
          lv * WARP_D * 0.5
        ));
      }
      // Arrowhead at inner start pointing inward to indicate opposing bottom tensile pull
      lowerForceGroup.add(makeCurvedArrow(lPts, 0.0075, 0.020, 0.046, MAT.datumWire, true));
    }
    group.add(lowerForceGroup);

    // Smooth zero-allocation explode animation: separates datum, bowed plate & stress vectors
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;

      var datumDrop = 0.14 * u;
      datumGroup.position.y = -datumDrop;
      upperForceGroup.position.y = 0.10 * u;
      lowerForceGroup.position.y = -0.06 * u;

      // Keep plumb and corner witness pins cleanly bridging the lowered datum to the plate
      plumbPin.scale.y = (plumbL0 + datumDrop) / plumbL0;
      plumbPin.position.y = -0.061 - datumDrop * 0.5;

      var cScale = (cornerL0 + datumDrop) / cornerL0;
      var cY = -0.185 - datumDrop * 0.5;
      for (var idx = 0; idx < cornerPins.length; idx++) {
        cornerPins[idx].scale.y = cScale;
        cornerPins[idx].position.y = cY;
      }
    };

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable Substrate Instances
  // Allowed IDs ONLY: 'abf', 'core', 'via', 'c4', 'bga', 'sr', 'warp'
  // ===========================================================================
  var parts = [];

  // Bottom-to-Top FC-BGA Stackup
  parts.push({ id: 'bga',  obj: buildBgaArray(),           ex: [0, -2.68, 0] });
  parts.push({ id: 'sr',   obj: buildBottomSolderResist(), ex: [0, -2.24, 0] });
  parts.push({ id: 'abf',  obj: buildAbfLayer(3, false),   ex: [0, -1.84, 0] });
  parts.push({ id: 'via',  obj: buildViaTier(3, false),    ex: [0, -1.56, 0] });
  parts.push({ id: 'abf',  obj: buildAbfLayer(2, false),   ex: [0, -1.28, 0] });
  parts.push({ id: 'via',  obj: buildViaTier(2, false),    ex: [0, -1.00, 0] });
  parts.push({ id: 'abf',  obj: buildAbfLayer(1, false),   ex: [0, -0.72, 0] });
  parts.push({ id: 'via',  obj: buildViaTier(1, false),    ex: [0, -0.44, 0] });

  // Central Glass-Epoxy Core (anchor at y = 0)
  parts.push({ id: 'core', obj: buildCore(),               ex: [0,  0.00, 0] });

  // Upper Symmetric Buildup, Top Solder Resist & Central C4 Bumps
  parts.push({ id: 'via',  obj: buildViaTier(1, true),     ex: [0,  0.44, 0] });
  parts.push({ id: 'abf',  obj: buildAbfLayer(1, true),    ex: [0,  0.72, 0] });
  parts.push({ id: 'via',  obj: buildViaTier(2, true),     ex: [0,  1.00, 0] });
  parts.push({ id: 'abf',  obj: buildAbfLayer(2, true),    ex: [0,  1.28, 0] });
  parts.push({ id: 'via',  obj: buildViaTier(3, true),     ex: [0,  1.56, 0] });
  parts.push({ id: 'abf',  obj: buildAbfLayer(3, true),    ex: [0,  1.84, 0] });
  parts.push({ id: 'sr',   obj: buildTopSolderResist(),    ex: [0,  2.24, 0] });
  parts.push({ id: 'c4',   obj: buildC4Array(),            ex: [0,  2.68, 0] });

  // Adjacent Large-Format Warpage Control Mechanics Specimen
  parts.push({ id: 'warp', obj: buildWarpageSpecimen(),    ex: [0.92, 0.10, 0] });

  return parts;
};
