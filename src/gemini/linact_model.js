window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;
// Planetary Roller Screw Robotic Linear Actuator - Procedural 3D Exploded Model (Three.js r128 UMD)

window.GEMINI_MODELS.linact = function (THREE) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Shared Math Temporaries (reused during build to avoid GC allocations)
  // ---------------------------------------------------------------------------
  var _mat4 = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();
  var TWO_PI = Math.PI * 2;

  // ---------------------------------------------------------------------------
  // Shared Material Palette (MeshStandardMaterial ONLY, medium-high lightness)
  // Tuned for crisp engineering legibility on both light and dark backgrounds
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: roughness,
      metalness: metalness
    });
  }

  var MAT = {
    // Machined aluminum housing & flanges
    aluBody: stdMat(0xbac6d2, 0.30, 0.72),
    aluFlange: stdMat(0xa3b2c0, 0.35, 0.68),
    aluDark: stdMat(0x708090, 0.42, 0.56),

    // Precision steels & chrome
    chrome: stdMat(0xdce5ee, 0.14, 0.88),
    toolSteel: stdMat(0xc4ced8, 0.22, 0.82),
    threadSteel: stdMat(0xd0dae4, 0.19, 0.85),
    nutSteel: stdMat(0x8fa2b6, 0.26, 0.78),
    stainless: stdMat(0xbfc9d4, 0.25, 0.80),
    boltSteel: stdMat(0x98a6b4, 0.28, 0.82),
    raceSteel: stdMat(0xc8d2dc, 0.18, 0.86),

    // Bronze, copper & gold
    bronze: stdMat(0xd6a854, 0.28, 0.78),
    bronzeDark: stdMat(0xb88b42, 0.34, 0.72),
    copper: stdMat(0xda7e48, 0.26, 0.82),
    copperDark: stdMat(0xbc693c, 0.34, 0.76),
    gold: stdMat(0xe2b656, 0.22, 0.84),

    // Motor laminations, magnets & insulation
    statorCore: stdMat(0x7f8e9e, 0.38, 0.68),
    rotorIron: stdMat(0x8a99a8, 0.32, 0.76),
    magNorth: stdMat(0xb8cade, 0.24, 0.80),
    magSouth: stdMat(0x8096b0, 0.28, 0.74),
    insulator: stdMat(0xe6e2d6, 0.62, 0.06),

    // Sensors, PCBs, seals & leads
    pcbGreen: stdMat(0x3f9672, 0.42, 0.08),
    polyimide: stdMat(0xcc8c44, 0.44, 0.14),
    wiperTeal: stdMat(0x3c96b0, 0.46, 0.08),
    slatePkg: stdMat(0x566472, 0.50, 0.14),
    encPoleA: stdMat(0x9cb0c4, 0.32, 0.66),
    encPoleB: stdMat(0x64788e, 0.38, 0.54),
    wireU: stdMat(0xd66e5c, 0.52, 0.06),
    wireV: stdMat(0xdeaa4c, 0.52, 0.06),
    wireW: stdMat(0x5c96cc, 0.52, 0.06)
  };

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Three.js r128 Core Built-Ins ONLY)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function clampExplode(t) {
    var u = Number(t);
    if (!isFinite(u) || u < 0) return 0;
    return u > 1.15 ? 1.15 : u;
  }

  // Merge an array of BufferGeometries into a single non-indexed BufferGeometry
  function mergeGeos(geos) {
    var normGeos = [];
    var totalVerts = 0;
    var i, g, ng, pos, nrm;
    for (i = 0; i < geos.length; i++) {
      g = geos[i];
      if (!g) continue;
      ng = g.index ? g.toNonIndexed() : g;
      if (!ng.attributes.normal) ng.computeVertexNormals();
      pos = ng.attributes.position;
      if (!pos || pos.count === 0) continue;
      normGeos.push(ng);
      totalVerts += pos.count;
    }
    var positions = new Float32Array(totalVerts * 3);
    var normals = new Float32Array(totalVerts * 3);
    var offset = 0;
    for (i = 0; i < normGeos.length; i++) {
      pos = normGeos[i].attributes.position;
      nrm = normGeos[i].attributes.normal;
      var len = pos.count * 3;
      positions.set(pos.array.subarray(0, len), offset);
      normals.set(nrm.array.subarray(0, len), offset);
      offset += len;
    }
    var out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    out.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    return out;
  }

  // Revolve a 2D [x, r] profile around the X axis with automatic sharp-corner crease splitting.
  // Winding rule for outward normals:
  //   - Solid shaft: x_min (r=0) -> outer wall (x_min..x_max) -> x_max (r=0)
  //   - Hollow tube: outer wall (x_min->x_max) -> +X face (r_out->r_in) -> inner bore (x_max->x_min) -> -X face (r_in->r_out) -> close
  function createRevolvedX(profile, segments, creaseCos) {
    var segs = segments || 36;
    var cosLimit = creaseCos !== undefined ? creaseCos : 0.82;
    var m = profile.length - 1;
    var isClosed = Math.hypot(profile[m][0] - profile[0][0], profile[m][1] - profile[0][1]) < 1e-5;

    var snx = new Float32Array(m);
    var snr = new Float32Array(m);
    var valid = new Uint8Array(m);
    var j, dx, dr, len;

    for (j = 0; j < m; j++) {
      dx = profile[j + 1][0] - profile[j][0];
      dr = profile[j + 1][1] - profile[j][1];
      len = Math.hypot(dx, dr);
      if (len > 1e-7) {
        snx[j] = -dr / len;
        snr[j] = dx / len;
        valid[j] = 1;
      }
    }

    var posList = [];
    var nrmList = [];

    function pushVert(x, y, z, nx, ny, nz) {
      posList.push(x, y, z);
      nrmList.push(nx, ny, nz);
    }

    var cosTable = new Float32Array(segs + 1);
    var sinTable = new Float32Array(segs + 1);
    var i;
    for (i = 0; i <= segs; i++) {
      var a = (i / segs) * TWO_PI;
      cosTable[i] = Math.cos(a);
      sinTable[i] = Math.sin(a);
    }

    for (j = 0; j < m; j++) {
      if (!valid[j]) continue;

      var x0 = profile[j][0];
      var r0 = profile[j][1];
      var x1 = profile[j + 1][0];
      var r1 = profile[j + 1][1];
      if (r0 < 1e-6 && r1 < 1e-6) continue;

      var n0x = snx[j];
      var n0r = snr[j];
      var prev = j > 0 ? j - 1 : (isClosed ? m - 1 : -1);
      if (prev >= 0 && valid[prev]) {
        if (snx[prev] * snx[j] + snr[prev] * snr[j] > cosLimit) {
          var ax = snx[prev] + snx[j];
          var ar = snr[prev] + snr[j];
          var al = Math.hypot(ax, ar);
          if (al > 1e-6) {
            n0x = ax / al;
            n0r = ar / al;
          }
        }
      }

      var n1x = snx[j];
      var n1r = snr[j];
      var next = j < m - 1 ? j + 1 : (isClosed ? 0 : -1);
      if (next >= 0 && valid[next]) {
        if (snx[next] * snx[j] + snr[next] * snr[j] > cosLimit) {
          var bx = snx[next] + snx[j];
          var br = snr[next] + snr[j];
          var bl = Math.hypot(bx, br);
          if (bl > 1e-6) {
            n1x = bx / bl;
            n1r = br / bl;
          }
        }
      }

      for (i = 0; i < segs; i++) {
        var c0 = cosTable[i];
        var s0 = sinTable[i];
        var c1 = cosTable[i + 1];
        var s1 = sinTable[i + 1];

        if (r0 > 1e-6) {
          pushVert(x0, r0 * c0, r0 * s0, n0x, n0r * c0, n0r * s0);
          pushVert(x0, r0 * c1, r0 * s1, n0x, n0r * c1, n0r * s1);
          pushVert(x1, r1 * c0, r1 * s0, n1x, n1r * c0, n1r * s0);
        }
        if (r1 > 1e-6) {
          pushVert(x0, r0 * c1, r0 * s1, n0x, n0r * c1, n0r * s1);
          pushVert(x1, r1 * c1, r1 * s1, n1x, n1r * c1, n1r * s1);
          pushVert(x1, r1 * c0, r1 * s0, n1x, n1r * c0, n1r * s0);
        }
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(posList, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrmList, 3));
    return geo;
  }

  // Coordinate mapping for ExtrudeGeometry rotated onto the X axis via rotateY(+PI/2):
  // Shape (sx, sy) = (-r * sin(a), r * cos(a)) maps to World (x, y = r * cos(a), z = r * sin(a))
  // Increasing angle a is CCW in Shape (outer contour); decreasing angle a is CW (inner hole).
  function shapeX(r, a) { return -r * Math.sin(a); }
  function shapeY(r, a) { return r * Math.cos(a); }

  function createExtrudeX(shape, x0, x1, opts) {
    opts = opts || {};
    var span = x1 - x0;
    var bt = opts.bevelThickness || 0;
    var bs = opts.bevelSize || 0;
    var bevelEnabled = bt > 0 && bs > 0 && span > bt * 2.1;
    var depth = bevelEnabled ? span - bt * 2 : span;

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: bevelEnabled,
      bevelThickness: bevelEnabled ? bt : 0,
      bevelSize: bevelEnabled ? bs : 0,
      bevelSegments: bevelEnabled ? (opts.bevelSegments || 2) : 0,
      curveSegments: opts.curveSegments || 12
    });
    geo.rotateY(Math.PI * 0.5);
    geo.translate(x0 + (bevelEnabled ? bt : 0), 0, 0);
    return geo;
  }

  // True multi-start 3D helical thread generator (supports both external & internal threads)
  // Smoothly shaded along the helix with razor-sharp split normals at flank-to-crest corners
  function createHelicalThreadGeo(opts) {
    var x0 = opts.x0;
    var x1 = opts.x1;
    var rRoot = opts.rRoot;
    var rCrest = opts.rCrest;
    var pitch = opts.pitch;
    var starts = opts.starts || 1;
    var stepsPerTurn = opts.stepsPerTurn || 20;
    var crestRatio = opts.crestRatio || 0.20;
    var rootRatio = opts.rootRatio || 0.84;
    var phaseOffset = opts.phaseOffset || 0;
    var handed = opts.handed !== undefined ? opts.handed : 1;

    var length = x1 - x0;
    var lead = starts * pitch;
    var isInternal = rCrest < rRoot;
    var flip = isInternal !== (handed < 0);
    var steps = Math.max(16, Math.ceil((length / lead) * stepsPerTurn));
    var wR = 0.5 * rootRatio * pitch;
    var wC = 0.5 * crestRatio * pitch;
    var fadeFrac = Math.min((0.42 * pitch) / Math.max(1e-4, length), 0.14);

    var totalFloats = starts * 3 * steps * 6 * 3;
    var positions = new Float32Array(totalFloats);
    var normals = new Float32Array(totalFloats);
    var ptr = 0;

    function pushTri(p0, p1, p2, n0, n1, n2) {
      positions[ptr] = p0[0]; positions[ptr + 1] = p0[1]; positions[ptr + 2] = p0[2];
      normals[ptr] = n0[0]; normals[ptr + 1] = n0[1]; normals[ptr + 2] = n0[2];
      ptr += 3;
      positions[ptr] = p1[0]; positions[ptr + 1] = p1[1]; positions[ptr + 2] = p1[2];
      normals[ptr] = n1[0]; normals[ptr + 1] = n1[1]; normals[ptr + 2] = n1[2];
      ptr += 3;
      positions[ptr] = p2[0]; positions[ptr + 1] = p2[1]; positions[ptr + 2] = p2[2];
      normals[ptr] = n2[0]; normals[ptr + 1] = n2[1]; normals[ptr + 2] = n2[2];
      ptr += 3;
    }

    var s, i, k;
    for (s = 0; s < starts; s++) {
      var ringPts = new Array(steps + 1);
      var cosArr = new Float32Array(steps + 1);
      var sinArr = new Float32Array(steps + 1);

      for (i = 0; i <= steps; i++) {
        var u = i / steps;
        var xc = x0 + u * length;
        var theta = ((xc - x0 - s * pitch) / lead) * TWO_PI * handed + phaseOffset;
        var cT = Math.cos(theta);
        var sT = Math.sin(theta);
        cosArr[i] = cT;
        sinArr[i] = sT;

        var rf = 1.0;
        if (u < fadeFrac) rf = u / fadeFrac;
        else if (u > 1.0 - fadeFrac) rf = (1.0 - u) / fadeFrac;
        rf = clamp(rf, 0, 1);
        rf = rf * rf * (3 - 2 * rf);

        var rC = rRoot + (rCrest - rRoot) * rf;
        var xL0 = clamp(xc - wR, x0, x1);
        var xL1 = clamp(xc - wC, x0, x1);
        var xR1 = clamp(xc + wC, x0, x1);
        var xR0 = clamp(xc + wR, x0, x1);

        ringPts[i] = [
          [xL0, rRoot * cT, rRoot * sT],
          [xL1, rC * cT, rC * sT],
          [xR1, rC * cT, rC * sT],
          [xR0, rRoot * cT, rRoot * sT]
        ];
      }

      // Compute smooth-along-helix, sharp-across-corner normals for each of the 3 ribbon strips
      for (k = 0; k < 3; k++) {
        var n0Strip = new Array(steps + 1);
        var n1Strip = new Array(steps + 1);
        for (i = 0; i <= steps; i++) {
          var iPrev = i > 0 ? i - 1 : 0;
          var iNext = i < steps ? i + 1 : steps;
          var pA = ringPts[i][k];
          var pB = ringPts[i][k + 1];
          var tkx = pB[0] - pA[0];
          var tky = pB[1] - pA[1];
          var tkz = pB[2] - pA[2];

          // Tangent along helix at k and k+1
          var p0P = ringPts[iPrev][k];
          var p0N = ringPts[iNext][k];
          var tu0x = p0N[0] - p0P[0];
          var tu0y = p0N[1] - p0P[1];
          var tu0z = p0N[2] - p0P[2];

          var p1P = ringPts[iPrev][k + 1];
          var p1N = ringPts[iNext][k + 1];
          var tu1x = p1N[0] - p1P[0];
          var tu1y = p1N[1] - p1P[1];
          var tu1z = p1N[2] - p1P[2];

          var sign = flip ? -1 : 1;
          var nx0 = sign * (tu0y * tkz - tu0z * tky);
          var ny0 = sign * (tu0z * tkx - tu0x * tkz);
          var nz0 = sign * (tu0x * tky - tu0y * tkx);
          var nl0 = Math.hypot(nx0, ny0, nz0);
          if (nl0 > 1e-8) {
            n0Strip[i] = [nx0 / nl0, ny0 / nl0, nz0 / nl0];
          } else {
            var radSign = isInternal ? -1 : 1;
            n0Strip[i] = [0, radSign * cosArr[i], radSign * sinArr[i]];
          }

          var nx1 = sign * (tu1y * tkz - tu1z * tky);
          var ny1 = sign * (tu1z * tkx - tu1x * tkz);
          var nz1 = sign * (tu1x * tky - tu1y * tkx);
          var nl1 = Math.hypot(nx1, ny1, nz1);
          if (nl1 > 1e-8) {
            n1Strip[i] = [nx1 / nl1, ny1 / nl1, nz1 / nl1];
          } else {
            var radSign1 = isInternal ? -1 : 1;
            n1Strip[i] = [0, radSign1 * cosArr[i], radSign1 * sinArr[i]];
          }
        }

        for (i = 0; i < steps; i++) {
          var a0 = ringPts[i][k];
          var a1 = ringPts[i][k + 1];
          var b0 = ringPts[i + 1][k];
          var b1 = ringPts[i + 1][k + 1];

          var na0 = n0Strip[i];
          var na1 = n1Strip[i];
          var nb0 = n0Strip[i + 1];
          var nb1 = n1Strip[i + 1];

          if (!flip) {
            pushTri(a0, b0, a1, na0, nb0, na1);
            pushTri(b0, b1, a1, nb0, nb1, na1);
          } else {
            pushTri(a0, a1, b0, na0, na1, nb0);
            pushTri(b0, a1, b1, nb0, na1, nb1);
          }
        }
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions.subarray(0, ptr), 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals.subarray(0, ptr), 3));
    return geo;
  }

  // Build an InstancedMesh from an array of { x, y, z, rx, ry, rz, sx, sy, sz }
  function buildInstanced(geo, mat, items) {
    if (!items || items.length === 0) return new THREE.Group();
    var count = items.length;
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false; // Required for Three.js r128 InstancedMesh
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

  // Shared unit primitives & reusable Socket-Head Cap Screw (SHCS) geometry
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_UNIT_CYL_X = new THREE.CylinderGeometry(1, 1, 1, 12);
  GEO_UNIT_CYL_X.rotateZ(-Math.PI * 0.5);

  // Socket-head cap screw oriented along +X (washer face at x=0, head at x=0..+0.078)
  var GEO_SHCS_BODY = createRevolvedX([
    [-0.08, 0.0],
    [-0.08, 0.030],
    [ 0.00, 0.030],
    [ 0.00, 0.062],
    [ 0.012, 0.062],
    [ 0.012, 0.056],
    [ 0.068, 0.056],
    [ 0.078, 0.048],
    [ 0.078, 0.030],
    [ 0.042, 0.030],
    [ 0.042, 0.0]
  ], 12);

  function buildBoltRingX(xFace, radius, count, dirX, scale, phaseAngle, mat) {
    var items = [];
    var s = scale || 1.0;
    var p0 = phaseAngle || 0;
    var ry = dirX < 0 ? Math.PI : 0;
    for (var i = 0; i < count; i++) {
      var a = p0 + (i / count) * TWO_PI;
      items.push({
        x: xFace,
        y: radius * Math.cos(a),
        z: radius * Math.sin(a),
        ry: ry,
        sx: s,
        sy: s,
        sz: s
      });
    }
    return buildInstanced(GEO_SHCS_BODY, mat || MAT.boltSteel, items);
  }

  // ---------------------------------------------------------------------------
  // Master Parametric Dimensions (Assembled X in [-5.00, +5.00], axis along X)
  // Every radial and axial mating interface is verified for zero interpenetration
  // ---------------------------------------------------------------------------
  var THREAD_PITCH = 0.090;
  var THREAD_STARTS = 5;

  // Screw shaft zones
  var SCREW_X0 = -3.98;
  var SCREW_X1 = 1.58;
  var SCREW_THREAD_X0 = -1.04;
  var SCREW_THREAD_X1 = 1.46;
  var SCREW_R_ROOT = 0.264;
  var SCREW_R_CREST = 0.336;

  // Planetary roller geometry
  var ROLLER_COUNT = 8;
  var ROLLER_ORBIT_R = 0.425;
  var ROLLER_R_ROOT = 0.083;
  var ROLLER_R_CREST = 0.147;
  var ROLLER_THREAD_X0 = -0.46;
  var ROLLER_THREAD_X1 = 0.60;

  // Nut internal thread
  var NUT_R_MINOR = 0.516;
  var NUT_R_MAJOR = 0.584;

  // ===========================================================================
  // 1A. HOUSING PART 1: Rear Mounting Clevis End-Cap + Bulkhead Connector
  // Assembled X: [-5.00, -4.02]
  // ===========================================================================
  function buildRearClevisCap() {
    var group = new THREE.Group();
    group.name = 'Housing_Rear_Clevis_Cap';

    // Machined circular rear cover flange with stepped internal encoder cavity (R_in = 0.870)
    var capGeo = createRevolvedX([
      [-4.34, 0.0],
      [-4.34, 0.86],
      [-4.31, 0.92],
      [-4.31, 1.03],
      [-4.27, 1.08],
      [-4.12, 1.08],
      [-4.12, 1.13],
      [-4.02, 1.13],
      [-4.02, 0.870],
      [-4.16, 0.870],
      [-4.16, 0.28],
      [-4.19, 0.25],
      [-4.19, 0.0]
    ], 40);
    group.add(enableShadows(new THREE.Mesh(capGeo, MAT.aluFlange)));

    // Subtle concentric rear machined trim step ring
    var trimRingGeo = createRevolvedX([
      [-4.355, 0.72],
      [-4.355, 0.84],
      [-4.34, 0.84],
      [-4.34, 0.72],
      [-4.355, 0.72]
    ], 36);
    group.add(enableShadows(new THREE.Mesh(trimRingGeo, MAT.aluDark)));

    // Dual-ear forged rear mounting clevis yoke in XY plane (eye center at x = -4.62, R = 0.38 -> x = -5.00)
    var earShape = new THREE.Shape();
    var clevisCx = -4.62;
    var clevisR = 0.38;
    var meetAng = Math.asin(0.28 / clevisR);
    var meetX = clevisCx + clevisR * Math.cos(meetAng);
    earShape.moveTo(-4.28, 0.48);
    earShape.lineTo(meetX, 0.28);
    earShape.absarc(clevisCx, 0, clevisR, meetAng, TWO_PI - meetAng, false);
    earShape.lineTo(-4.28, -0.48);
    earShape.closePath();

    var earHole = new THREE.Path();
    earHole.absarc(clevisCx, 0, 0.155, 0, TWO_PI, true);
    earShape.holes.push(earHole);

    var earGeoBase = new THREE.ExtrudeGeometry(earShape, {
      depth: 0.156,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2,
      curveSegments: 16
    });
    var earLeft = enableShadows(new THREE.Mesh(earGeoBase, MAT.aluBody));
    earLeft.position.set(0, 0, -0.358);
    group.add(earLeft);

    var earRight = enableShadows(new THREE.Mesh(earGeoBase, MAT.aluBody));
    earRight.position.set(0, 0, 0.202);
    group.add(earRight);

    // Structural yoke bridge saddle joining the two ears cleanly to the rear cap face
    var bridgeMesh = enableShadows(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.82, 0.42), MAT.aluFlange));
    bridgeMesh.position.set(-4.32, 0, 0);
    group.add(bridgeMesh);

    // Flanged phosphor-bronze plain bushings pressed into both clevis ears (axis along Z)
    var bushGeo = createRevolvedX([
      [-0.105, 0.154],
      [-0.088, 0.154],
      [-0.088, 0.195],
      [ 0.088, 0.195],
      [ 0.088, 0.154],
      [ 0.105, 0.154],
      [ 0.105, 0.128],
      [-0.105, 0.128],
      [-0.105, 0.154]
    ], 24);
    bushGeo.rotateY(Math.PI * 0.5);
    var bushL = enableShadows(new THREE.Mesh(bushGeo, MAT.bronze));
    bushL.position.set(clevisCx, 0, -0.28);
    group.add(bushL);
    var bushR = enableShadows(new THREE.Mesh(bushGeo, MAT.bronze));
    bushR.position.set(clevisCx, 0, 0.28);
    group.add(bushR);

    // 6 Stainless SHCS bolts fastening rear cap flange into motor housing
    group.add(buildBoltRingX(-4.12, 1.015, 6, -1, 0.95, Math.PI / 6, MAT.boltSteel));

    // Radial M12-style circular instrumentation & power bulkhead connector on +Y
    var connGroup = new THREE.Group();
    connGroup.position.set(-4.18, 1.04, 0);
    connGroup.rotation.z = Math.PI * 0.5; // local +X points toward world +Y

    var connShellGeo = createRevolvedX([
      [0.00, 0.165],
      [0.08, 0.165],
      [0.08, 0.195],
      [0.14, 0.195],
      [0.14, 0.155],
      [0.24, 0.155],
      [0.24, 0.125],
      [0.11, 0.125],
      [0.11, 0.0],
      [0.00, 0.0]
    ], 20);
    connGroup.add(enableShadows(new THREE.Mesh(connShellGeo, MAT.stainless)));

    var connInsert = enableShadows(new THREE.Mesh(
      createRevolvedX([[0.11, 0.0], [0.11, 0.120], [0.18, 0.120], [0.18, 0.0]], 16),
      MAT.slatePkg
    ));
    connGroup.add(connInsert);

    // 6 Gold contact pins inside the M12 connector
    var pinItems = [];
    for (var pi = 0; pi < 6; pi++) {
      var pa = (pi / 6) * TWO_PI;
      pinItems.push({
        x: 0.20,
        y: 0.068 * Math.cos(pa),
        z: 0.068 * Math.sin(pa),
        sx: 0.065,
        sy: 0.013,
        sz: 0.013
      });
    }
    connGroup.add(buildInstanced(GEO_UNIT_CYL_X, MAT.gold, pinItems));
    group.add(connGroup);

    return group;
  }

  // ===========================================================================
  // 1B. HOUSING PART 2: Finned Cylindrical Motor Housing Barrel
  // Assembled X: [-4.02, -1.06]
  // ===========================================================================
  function buildMotorHousingBarrel() {
    var group = new THREE.Group();
    group.name = 'Housing_Motor_Barrel';

    // Main stepped CNC-machined cylindrical motor jacket with internal bearing seat (R_in = 0.896)
    var barrelGeo = createRevolvedX([
      [-4.02, 1.13],
      [-3.82, 1.13],
      [-3.80, 1.075],
      [-2.74, 1.075],
      [-2.70, 1.085],
      [-1.24, 1.085],
      [-1.22, 1.150],
      [-1.06, 1.150],
      // Front joint face down to stator bore (R_in = 0.940)
      [-1.06, 0.940],
      [-2.74, 0.940],
      // Internal machined bearing bulkhead shoulder (R_in = 0.896 clears bearing OD 0.885)
      [-2.74, 0.896],
      [-3.52, 0.896],
      // Rear encoder clearance bore (R_in = 0.905)
      [-3.52, 0.905],
      [-4.02, 0.905],
      [-4.02, 1.13]
    ], 40);
    group.add(enableShadows(new THREE.Mesh(barrelGeo, MAT.aluBody)));

    // Machined circumferential thermal relief grooves around the motor section
    var grooveRings = [];
    var gxList = [-3.60, -2.86, -2.68, -1.26];
    for (var gi = 0; gi < gxList.length; gi++) {
      grooveRings.push(createRevolvedX([
        [gxList[gi] - 0.025, 1.088],
        [gxList[gi] + 0.025, 1.088],
        [gxList[gi] + 0.025, 1.068],
        [gxList[gi] - 0.025, 1.068],
        [gxList[gi] - 0.025, 1.088]
      ], 36));
    }
    group.add(enableShadows(new THREE.Mesh(mergeGeos(grooveRings), MAT.aluDark)));

    // 18 Longitudinal CNC heat-dissipation cooling fins around the stator jacket (skipping top +Y cable rail)
    var finItems = [];
    var finCount = 20;
    for (var fi = 0; fi < finCount; fi++) {
      var fa = (fi / finCount) * TWO_PI;
      // Leave clean channel at top (+Y, angle ~ 0) for the shielded cable conduit rail
      if (fi === 0 || fi === 1 || fi === finCount - 1) continue;
      finItems.push({
        x: -1.96,
        y: 1.118 * Math.cos(fa),
        z: 1.118 * Math.sin(fa),
        rx: fa,
        sx: 1.40,
        sy: 0.072,
        sz: 0.052
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.aluFlange, finItems));

    // Top shielded electrical conduit raceway carrying encoder & sensor leads along +Y
    var railMesh = enableShadows(new THREE.Mesh(new THREE.BoxGeometry(2.60, 0.14, 0.24), MAT.aluDark));
    railMesh.position.set(-2.54, 1.11, 0);
    group.add(railMesh);
    var railCover = enableShadows(new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.04, 0.20), MAT.aluFlange));
    railCover.position.set(-2.54, 1.19, 0);
    group.add(railCover);

    // 8 Stainless SHCS mid-flange joint bolts (pointing -X from rear face of mid-flange)
    group.add(buildBoltRingX(-1.22, 1.04, 8, -1, 0.90, Math.PI / 8, MAT.boltSteel));

    // Rear mating O-ring groove accent
    var rearO = enableShadows(new THREE.Mesh(
      createRevolvedX([
        [-4.02, 0.945], [-4.00, 0.945], [-4.00, 0.915], [-4.02, 0.915], [-4.02, 0.945]
      ], 36),
      MAT.wiperTeal
    ));
    group.add(rearO);

    return group;
  }

  // ===========================================================================
  // 1C. HOUSING PART 3: Front Honed Cylindrical Actuator Barrel
  // Assembled X: [-1.06, +2.06]
  // ===========================================================================
  function buildFrontActuatorBarrel() {
    var group = new THREE.Group();
    group.name = 'Housing_Front_Actuator_Barrel';

    // Precision honed hollow cylindrical barrel with mid-flange & front flange (R_in = 0.920)
    var tubeGeo = createRevolvedX([
      [-1.06, 1.150],
      [-0.90, 1.150],
      [-0.87, 1.060],
      [ 1.85, 1.060],
      [ 1.88, 1.130],
      [ 2.06, 1.130],
      [ 2.06, 0.920],
      [-1.06, 0.920],
      [-1.06, 1.150]
    ], 40);
    group.add(enableShadows(new THREE.Mesh(tubeGeo, MAT.aluBody)));

    // 3 Machined circumferential structural stiffening bands along the actuator tube
    var bandGeos = [];
    var bandXs = [-0.26, 0.50, 1.26];
    for (var bi = 0; bi < bandXs.length; bi++) {
      var bx = bandXs[bi];
      bandGeos.push(createRevolvedX([
        [bx - 0.08, 1.060],
        [bx - 0.06, 1.096],
        [bx + 0.06, 1.096],
        [bx + 0.08, 1.060],
        [bx - 0.08, 1.060]
      ], 38));
    }
    group.add(enableShadows(new THREE.Mesh(mergeGeos(bandGeos), MAT.aluFlange)));

    // Two internal longitudinal anti-rotation guide slot rails along +-Y inside the barrel bore
    var innerRails = [
      { x: 0.50, y:  0.914, z: 0, sx: 2.86, sy: 0.016, sz: 0.18 },
      { x: 0.50, y: -0.914, z: 0, sx: 2.86, sy: 0.016, sz: 0.18 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.aluDark, innerRails));

    // Dual machined side trunnion / mounting flats on +-Z with tapped bolt collars
    var padGeo = new THREE.BoxGeometry(0.92, 0.44, 0.14);
    var padPosZ = enableShadows(new THREE.Mesh(padGeo, MAT.aluFlange));
    padPosZ.position.set(0.50, 0, 1.03);
    group.add(padPosZ);
    var padNegZ = enableShadows(new THREE.Mesh(padGeo, MAT.aluFlange));
    padNegZ.position.set(0.50, 0, -1.03);
    group.add(padNegZ);

    var trunnionBores = [];
    for (var zs = -1; zs <= 1; zs += 2) {
      for (var xs = -1; xs <= 1; xs += 2) {
        trunnionBores.push({
          x: 0.50 + xs * 0.28,
          y: 0,
          z: zs * 1.095,
          ry: Math.PI * 0.5,
          sx: 0.03,
          sy: 0.085,
          sz: 0.085
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_CYL_X, MAT.aluDark, trunnionBores));

    // Matching mid-flange hex nut bosses on +X face of mid-flange
    group.add(buildBoltRingX(-0.90, 1.04, 8, 1, 0.85, Math.PI / 8, MAT.stainless));

    // Front teal static O-ring seal seated in barrel face
    var frontO = enableShadows(new THREE.Mesh(
      createRevolvedX([
        [2.04, 0.960], [2.06, 0.960], [2.06, 0.930], [2.04, 0.930], [2.04, 0.960]
      ], 36),
      MAT.wiperTeal
    ));
    group.add(frontO);

    return group;
  }

  // ===========================================================================
  // 1D. HOUSING PART 4: Front Nose Flange & Polyurethane Wiper Seal Gland
  // Assembled X: [+2.06, +2.54]
  // ===========================================================================
  function buildFrontNoseCap() {
    var group = new THREE.Group();
    group.name = 'Housing_Front_Nose_Wiper_Cap';

    // Bolted front nose gland housing (clears push rod R = 0.445 with R_in = 0.460)
    var noseGeo = createRevolvedX([
      [2.06, 1.130],
      [2.24, 1.130],
      [2.26, 1.070],
      [2.26, 0.805],
      [2.44, 0.805],
      [2.48, 0.745],
      [2.48, 0.610],
      [2.42, 0.610],
      [2.42, 0.542],
      [2.06, 0.542],
      [2.06, 1.130]
    ], 40);
    group.add(enableShadows(new THREE.Mesh(noseGeo, MAT.aluFlange)));

    // Pressed internal phosphor-bronze linear guide bushing (R = 0.454..0.540)
    var bushGeo = createRevolvedX([
      [2.10, 0.540],
      [2.40, 0.540],
      [2.40, 0.454],
      [2.10, 0.454],
      [2.10, 0.540]
    ], 32);
    group.add(enableShadows(new THREE.Mesh(bushGeo, MAT.bronze)));

    // Front cyan-teal polyurethane scraper wiper seal with chamfered exclusion lip (R_in = 0.452)
    var wiperGeo = createRevolvedX([
      [2.42, 0.608],
      [2.51, 0.608],
      [2.54, 0.520],
      [2.54, 0.452],
      [2.42, 0.462],
      [2.42, 0.608]
    ], 36);
    group.add(enableShadows(new THREE.Mesh(wiperGeo, MAT.wiperTeal)));

    // 6 Stainless SHCS bolts fastening the front flange into the front actuator barrel
    group.add(buildBoltRingX(2.24, 0.99, 6, 1, 0.95, 0, MAT.boltSteel));

    return group;
  }

  // ===========================================================================
  // 2. ENC: Hollow-Shaft Absolute Encoder (Stator Readhead PCB + Codewheel Hub)
  // Assembled X: [-4.14, -3.66]; internal onExplode spreads [-4.25, -3.55]
  // ===========================================================================
  function buildEncoder() {
    var group = new THREE.Group();
    group.name = 'Absolute_Encoder';

    // --- Sub-group A: Stationary Readhead PCB & Shielded Carrier Ring [-4.14, -3.96] ---
    var statorGrp = new THREE.Group();
    statorGrp.name = 'Encoder_Readhead_Stator';

    var carrierGeo = createRevolvedX([
      [-4.14, 0.840],
      [-3.99, 0.840],
      [-3.99, 0.760],
      [-4.08, 0.760],
      [-4.08, 0.360],
      [-4.14, 0.360],
      [-4.14, 0.840]
    ], 36);
    statorGrp.add(enableShadows(new THREE.Mesh(carrierGeo, MAT.aluFlange)));

    // Circular green FR4 sensor PCB ring seated on the carrier face
    var pcbGeo = createRevolvedX([
      [-4.08, 0.750],
      [-4.035, 0.750],
      [-4.035, 0.370],
      [-4.08, 0.370],
      [-4.08, 0.750]
    ], 36);
    statorGrp.add(enableShadows(new THREE.Mesh(pcbGeo, MAT.pcbGreen)));

    // Dual optical/Hall readhead sensors, encoder ASIC, SMD passives & gold test pads facing +X
    var icItems = [
      // Main QFN Encoder ASIC
      { x: -4.012, y:  0.56, z:  0.00, sx: 0.044, sy: 0.16, sz: 0.16 },
      // Primary & vernier Hall/optical sensor readheads aligned with codewheel track (R = 0.54)
      { x: -4.006, y: -0.54, z:  0.00, sx: 0.054, sy: 0.11, sz: 0.15 },
      { x: -4.006, y:  0.00, z:  0.54, sx: 0.054, sy: 0.15, sz: 0.11 },
      { x: -4.006, y:  0.00, z: -0.54, sx: 0.054, sy: 0.15, sz: 0.11 },
      // Micro 6-pin PCB board-to-wire header at top (+Y)
      { x: -4.010, y:  0.70, z:  0.00, sx: 0.050, sy: 0.08, sz: 0.22 }
    ];
    statorGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.slatePkg, icItems));

    var padItems = [];
    for (var k = 0; k < 12; k++) {
      var ka = (k / 12) * TWO_PI + 0.26;
      padItems.push({
        x: -4.028,
        y: 0.66 * Math.cos(ka),
        z: 0.66 * Math.sin(ka),
        sx: 0.014,
        sy: 0.036,
        sz: 0.036
      });
    }
    statorGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, padItems));

    // 4 miniature stainless mounting screws around carrier perimeter
    statorGrp.add(buildBoltRingX(-3.99, 0.80, 4, 1, 0.52, Math.PI * 0.25, MAT.stainless));
    group.add(statorGrp);

    // --- Sub-group B: Rotating Codewheel Disc & Clamping Hub [-3.88, -3.66] ---
    var rotorGrp = new THREE.Group();
    rotorGrp.name = 'Encoder_Codewheel_Rotor';

    // Stainless steel shaft-clamping hub (R_in = 0.206 clears screw tail R = 0.200)
    var hubGeo = createRevolvedX([
      [-3.88, 0.350],
      [-3.82, 0.350],
      [-3.80, 0.390],
      [-3.68, 0.390],
      [-3.66, 0.355],
      [-3.66, 0.206],
      [-3.88, 0.206],
      [-3.88, 0.350]
    ], 32);
    rotorGrp.add(enableShadows(new THREE.Mesh(hubGeo, MAT.stainless)));

    // Precision carrier disc supporting multi-pole magnetic / optical scale tracks
    var discGeo = createRevolvedX([
      [-3.85, 0.650],
      [-3.79, 0.650],
      [-3.79, 0.350],
      [-3.85, 0.350],
      [-3.85, 0.650]
    ], 40);
    rotorGrp.add(enableShadows(new THREE.Mesh(discGeo, MAT.toolSteel)));

    // 32 alternating multi-pole magnetic/optical scale segments on BOTH sides of the codewheel
    var poleA = [];
    var poleB = [];
    var indexMarks = [];
    var poleCount = 32;
    for (var i = 0; i < poleCount; i++) {
      var a = (i / poleCount) * TWO_PI;
      var target = (i % 2 === 0) ? poleA : poleB;
      target.push({
        x: -3.856,
        y: 0.545 * Math.cos(a),
        z: 0.545 * Math.sin(a),
        rx: a,
        sx: 0.012,
        sy: 0.115,
        sz: 0.088
      });
      target.push({
        x: -3.784,
        y: 0.545 * Math.cos(a),
        z: 0.545 * Math.sin(a),
        rx: a,
        sx: 0.012,
        sy: 0.115,
        sz: 0.088
      });
      if (i % 2 === 0) {
        indexMarks.push({
          x: -3.856,
          y: 0.420 * Math.cos(a),
          z: 0.420 * Math.sin(a),
          rx: a,
          sx: 0.012,
          sy: 0.055,
          sz: 0.038
        });
      }
    }
    rotorGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.encPoleA, poleA));
    rotorGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.encPoleB, poleB));
    rotorGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, indexMarks));

    // Radial set-screw boss on the clamping collar
    var setScrew = enableShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.12, 10), MAT.boltSteel));
    setScrew.position.set(-3.73, 0.39, 0);
    rotorGrp.add(setScrew);
    group.add(rotorGrp);

    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      statorGrp.position.x = -0.11 * u;
      rotorGrp.position.x = 0.11 * u;
    };

    return group;
  }

  // ===========================================================================
  // 3. BEARING: Support-End Back-to-Back (DB) Paired Angular Contact Ball Bearings
  //    + Preload Spacers + Slotted KM Locknut + Bolted Retainer Ring
  // Assembled X: [-3.62, -2.76]; internal onExplode spreads [-3.82, -2.56]
  // ===========================================================================
  function buildBearingSet() {
    var group = new THREE.Group();
    group.name = 'Angular_Contact_Bearing_Set';

    // Shared ball geometry for all 28 chrome steel bearing balls
    var ballGeo = new THREE.SphereGeometry(0.106, 12, 8);
    var pitchR = 0.605;
    var ballCount = 14;

    // Build one asymmetric angular contact ball bearing centered at xCenter
    // dir = -1 (Left bearing in DB pair: outer high shoulder on -X, inner high shoulder on +X)
    // dir = +1 (Right bearing in DB pair: mirror image)
    function makeAngularBearing(xCenter, dir) {
      var halfW = 0.150;
      var rIn = 0.325;
      var rOut = 0.885;
      var rRace = 0.112; // Slightly larger than ball 0.106 for clean clearance
      var xL = xCenter - halfW;
      var xR = xCenter + halfW;

      // --- Outer Race (asymmetric high shoulder on side `dir`, relieved low shoulder on `-dir`) ---
      var outerProf = [];
      // Outer cylinder wall (xL -> xR)
      outerProf.push([xL + 0.015, rOut]);
      outerProf.push([xR - 0.015, rOut]);
      outerProf.push([xR, rOut - 0.015]);

      // +X face down to right inner bore lip
      var rRightLip = dir > 0 ? 0.665 : 0.708;
      var rLeftLip = dir < 0 ? 0.665 : 0.708;
      outerProf.push([xR, rRightLip]);

      // Concave raceway groove inside outer ring (xR -> xL)
      var xArcR = xCenter + Math.sqrt(Math.max(0.0001, rRace * rRace - (rRightLip - pitchR) * (rRightLip - pitchR)));
      var xArcL = xCenter - Math.sqrt(Math.max(0.0001, rRace * rRace - (rLeftLip - pitchR) * (rLeftLip - pitchR)));
      outerProf.push([xArcR, rRightLip]);

      var aStartO = Math.acos(clamp((xArcR - xCenter) / rRace, -1, 1));
      var aEndO = Math.acos(clamp((xArcL - xCenter) / rRace, -1, 1));
      var arcSegs = 7;
      var ai;
      for (ai = 1; ai < arcSegs; ai++) {
        var ang = aStartO + (ai / arcSegs) * (aEndO - aStartO);
        outerProf.push([xCenter + rRace * Math.cos(ang), pitchR + rRace * Math.sin(ang)]);
      }

      outerProf.push([xArcL, rLeftLip]);
      outerProf.push([xL, rLeftLip]);
      outerProf.push([xL, rOut - 0.015]);
      outerProf.push([xL + 0.015, rOut]);

      var outerGrp = new THREE.Group();
      outerGrp.add(enableShadows(new THREE.Mesh(createRevolvedX(outerProf, 38, 0.78), MAT.raceSteel)));

      // --- Inner Race (opposing asymmetry: high shoulder on `-dir`, relieved shoulder on `dir`) ---
      var rInnerRight = dir < 0 ? 0.545 : 0.502;
      var rInnerLeft = dir > 0 ? 0.545 : 0.502;
      var xIArcL = xCenter - Math.sqrt(Math.max(0.0001, rRace * rRace - (pitchR - rInnerLeft) * (pitchR - rInnerLeft)));
      var xIArcR = xCenter + Math.sqrt(Math.max(0.0001, rRace * rRace - (pitchR - rInnerRight) * (pitchR - rInnerRight)));

      var innerProf = [];
      // Outer surface of inner race (xL -> xR) with concave raceway groove
      innerProf.push([xL, rInnerLeft]);
      innerProf.push([xIArcL, rInnerLeft]);

      var aStartI = Math.acos(clamp((xIArcL - xCenter) / rRace, -1, 1));
      var aEndI = Math.acos(clamp((xIArcR - xCenter) / rRace, -1, 1));
      for (ai = 1; ai < arcSegs; ai++) {
        var angI = aStartI + (ai / arcSegs) * (aEndI - aStartI);
        innerProf.push([xCenter + rRace * Math.cos(angI), pitchR - rRace * Math.sin(angI)]);
      }

      innerProf.push([xIArcR, rInnerRight]);
      innerProf.push([xR, rInnerRight]);
      // +X face down to bore
      innerProf.push([xR, rIn + 0.012]);
      innerProf.push([xR - 0.012, rIn]);
      // Inner bore (xR -> xL)
      innerProf.push([xL + 0.012, rIn]);
      innerProf.push([xL, rIn + 0.012]);
      innerProf.push([xL, rInnerLeft]);

      var innerGrp = new THREE.Group();
      innerGrp.add(enableShadows(new THREE.Mesh(createRevolvedX(innerProf, 38, 0.78), MAT.raceSteel)));

      // --- 14 Chrome Steel Balls + Machined Brass Window Retainer Cage ---
      var cageGrp = new THREE.Group();
      var ballItems = [];
      var barItems = [];
      for (var bi = 0; bi < ballCount; bi++) {
        var ba = (bi / ballCount) * TWO_PI;
        ballItems.push({
          x: xCenter,
          y: pitchR * Math.cos(ba),
          z: pitchR * Math.sin(ba)
        });
        var barA = ba + Math.PI / ballCount;
        barItems.push({
          x: xCenter,
          y: pitchR * Math.cos(barA),
          z: pitchR * Math.sin(barA),
          rx: barA,
          sx: 0.236,
          sy: 0.056,
          sz: 0.036
        });
      }
      cageGrp.add(buildInstanced(ballGeo, MAT.chrome, ballItems));
      cageGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.bronze, barItems));

      // Twin brass cage side rings flanking the balls
      var sideRingL = createRevolvedX([
        [xCenter - 0.130, 0.634],
        [xCenter - 0.110, 0.634],
        [xCenter - 0.110, 0.576],
        [xCenter - 0.130, 0.576],
        [xCenter - 0.130, 0.634]
      ], 32);
      var sideRingR = createRevolvedX([
        [xCenter + 0.110, 0.634],
        [xCenter + 0.130, 0.634],
        [xCenter + 0.130, 0.576],
        [xCenter + 0.110, 0.576],
        [xCenter + 0.110, 0.634]
      ], 32);
      cageGrp.add(enableShadows(new THREE.Mesh(mergeGeos([sideRingL, sideRingR]), MAT.bronze)));

      group.add(outerGrp);
      group.add(cageGrp);
      group.add(innerGrp);

      return { outer: outerGrp, cage: cageGrp, inner: innerGrp };
    }

    // 1. Slotted Precision KM-Style Locknut & Tab Washer [-3.62, -3.50]
    var lockGrp = new THREE.Group();
    var nutShape = new THREE.Shape();
    var lockR = 0.475;
    var slotR = 0.418;
    var slotSegs = 48;
    for (var si = 0; si <= slotSegs; si++) {
      var sa = (si / slotSegs) * TWO_PI;
      var mod4 = (sa % (Math.PI * 0.5));
      var isSlot = mod4 < 0.14 || mod4 > (Math.PI * 0.5 - 0.14);
      var sr = isSlot ? slotR : lockR;
      if (si === 0) nutShape.moveTo(shapeX(sr, sa), shapeY(sr, sa));
      else nutShape.lineTo(shapeX(sr, sa), shapeY(sr, sa));
    }
    var lockHole = new THREE.Path();
    for (var lh = 24; lh >= 0; lh--) {
      var la = (lh / 24) * TWO_PI;
      if (lh === 24) lockHole.moveTo(shapeX(0.300, la), shapeY(0.300, la));
      else lockHole.lineTo(shapeX(0.300, la), shapeY(0.300, la));
    }
    nutShape.holes.push(lockHole);

    lockGrp.add(enableShadows(new THREE.Mesh(
      createExtrudeX(nutShape, -3.62, -3.525, { bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1, curveSegments: 1 }),
      MAT.toolSteel
    )));
    // Star lock washer between locknut and left bearing inner race
    var washerGeo = createRevolvedX([
      [-3.522, 0.445], [-3.500, 0.445], [-3.500, 0.304], [-3.522, 0.304], [-3.522, 0.445]
    ], 28);
    lockGrp.add(enableShadows(new THREE.Mesh(washerGeo, MAT.stainless)));
    group.add(lockGrp);

    // 2. Left & Right Back-to-Back (DB) Angular Contact Bearings
    var leftBrg = makeAngularBearing(-3.33, -1);  // [-3.48, -3.18]
    var rightBrg = makeAngularBearing(-2.99, 1);  // [-3.14, -2.84]

    // 3. Matched Ground Inner & Outer Preload Spacer Sleeves [-3.18, -3.14]
    var spacerInner = createRevolvedX([
      [-3.18, 0.460], [-3.14, 0.460], [-3.14, 0.326], [-3.18, 0.326], [-3.18, 0.460]
    ], 32);
    var spacerOuter = createRevolvedX([
      [-3.18, 0.884], [-3.14, 0.884], [-3.14, 0.745], [-3.18, 0.745], [-3.18, 0.884]
    ], 36);
    group.add(enableShadows(new THREE.Mesh(mergeGeos([spacerInner, spacerOuter]), MAT.bronzeDark)));

    // 4. Front Bolted Outer Bearing Clamp Retainer Ring [-2.84, -2.76]
    var retGrp = new THREE.Group();
    var retRingGeo = createRevolvedX([
      [-2.84, 0.890], [-2.76, 0.890], [-2.76, 0.725], [-2.84, 0.725], [-2.84, 0.890]
    ], 36);
    retGrp.add(enableShadows(new THREE.Mesh(retRingGeo, MAT.aluFlange)));
    retGrp.add(buildBoltRingX(-2.76, 0.81, 6, 1, 0.62, 0, MAT.boltSteel));
    group.add(retGrp);

    // Smooth zero-allocation internal explode showing asymmetric raceways, balls & cages
    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      lockGrp.position.x = -0.20 * u;

      leftBrg.inner.position.x = -0.14 * u;
      leftBrg.cage.position.x = -0.10 * u;
      leftBrg.outer.position.x = -0.06 * u;

      rightBrg.outer.position.x = 0.06 * u;
      rightBrg.cage.position.x = 0.10 * u;
      rightBrg.inner.position.x = 0.14 * u;

      retGrp.position.x = 0.20 * u;
    };

    return group;
  }

  // ===========================================================================
  // 4A. MOTOR PART 1: 18-Slot Frameless Torque Motor Stator + Copper Windings
  // Assembled X: [-2.64, -1.22]
  // ===========================================================================
  function buildMotorStator() {
    var group = new THREE.Group();
    group.name = 'Frameless_Motor_Stator';

    var slotCount = 18;
    var dA = TWO_PI / slotCount;
    var rOut = 0.925;
    var rYoke = 0.848;
    var rNeck = 0.674;
    var rShoe = 0.654;
    var rIn = 0.640;

    // 18-slot laminated silicon-steel stator core profile
    var statorShape = new THREE.Shape();
    var outerPts = 72;
    var i;
    for (i = 0; i <= outerPts; i++) {
      var oa = (i / outerPts) * TWO_PI;
      if (i === 0) statorShape.moveTo(shapeX(rOut, oa), shapeY(rOut, oa));
      else statorShape.lineTo(shapeX(rOut, oa), shapeY(rOut, oa));
    }

    // Inner bore CW hole with 18 T-shaped stator teeth
    var innerHole = new THREE.Path();
    var firstPt = true;
    function addHolePt(r, a) {
      var sx = shapeX(r, a);
      var sy = shapeY(r, a);
      if (firstPt) {
        innerHole.moveTo(sx, sy);
        firstPt = false;
      } else {
        innerHole.lineTo(sx, sy);
      }
    }
    for (i = slotCount - 1; i >= 0; i--) {
      var ac = i * dA;
      addHolePt(rYoke, ac + 0.50 * dA);
      addHolePt(rYoke, ac + 0.20 * dA);
      addHolePt(rNeck, ac + 0.22 * dA);
      addHolePt(rShoe, ac + 0.37 * dA);
      addHolePt(rIn,   ac + 0.37 * dA);
      addHolePt(rIn,   ac);
      addHolePt(rIn,   ac - 0.37 * dA);
      addHolePt(rShoe, ac - 0.37 * dA);
      addHolePt(rNeck, ac - 0.22 * dA);
      addHolePt(rYoke, ac - 0.20 * dA);
    }
    innerHole.closePath();
    statorShape.holes.push(innerHole);

    // Core lamination stack [-2.49, -1.37] with subtle end chamfers
    var coreGeo = createExtrudeX(statorShape, -2.49, -1.37, {
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 1,
      curveSegments: 1
    });
    group.add(enableShadows(new THREE.Mesh(coreGeo, MAT.statorCore)));

    // Subtle dark-steel outer lamination weld ribs along the stator exterior
    var weldItems = [];
    for (i = 0; i < 6; i++) {
      var wa = (i / 6) * TWO_PI + Math.PI / 6;
      weldItems.push({
        x: -1.93,
        y: (rOut - 0.002) * Math.cos(wa),
        z: (rOut - 0.002) * Math.sin(wa),
        rx: wa,
        sx: 1.11,
        sy: 0.012,
        sz: 0.032
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.aluDark, weldItems));

    // White insulating end-laminations / winding bobbins at both ends of core
    var insRingGeo = mergeGeos([
      createRevolvedX([[-2.51, 0.875], [-2.49, 0.875], [-2.49, 0.665], [-2.51, 0.665], [-2.51, 0.875]], 36),
      createRevolvedX([[-1.37, 0.875], [-1.35, 0.875], [-1.35, 0.665], [-1.37, 0.665], [-1.37, 0.875]], 36)
    ]);
    group.add(enableShadows(new THREE.Mesh(insRingGeo, MAT.insulator)));

    // 18 Concentrated Enameled Copper Winding Coils + Sculpted Curved End-Turns
    // Build one rich coil-pack geometry centered at (x = -1.93, y = 0.758, z = 0) and instance 18x around X
    var coilParts = [];
    // Left and right longitudinal wire legs straddling the stator tooth stem (stem width ~ 0.115)
    var legL = new THREE.BoxGeometry(1.22, 0.148, 0.056);
    legL.translate(0, 0, -0.072);
    coilParts.push(legL);

    var legR = new THREE.BoxGeometry(1.22, 0.148, 0.056);
    legR.translate(0, 0, 0.072);
    coilParts.push(legR);

    // Curved toroidal-style copper end-turns capping both ends of the tooth coil (reaching x = -2.63 & -1.23)
    var endTurnL = new THREE.CylinderGeometry(0.098, 0.098, 0.146, 12);
    endTurnL.scale(0.82, 1.0, 1.0);
    endTurnL.translate(-0.61, 0, 0);
    coilParts.push(endTurnL);

    var endTurnR = new THREE.CylinderGeometry(0.098, 0.098, 0.146, 12);
    endTurnR.scale(0.82, 1.0, 1.0);
    endTurnR.translate(0.61, 0, 0);
    coilParts.push(endTurnR);

    // Subtle wound copper wire-turn ridges across the protruding end-turns
    var rib1 = new THREE.BoxGeometry(0.022, 0.154, 0.184);
    rib1.translate(-0.56, 0, 0);
    coilParts.push(rib1);
    var rib2 = new THREE.BoxGeometry(0.022, 0.154, 0.184);
    rib2.translate(0.56, 0, 0);
    coilParts.push(rib2);

    var coilGeo = mergeGeos(coilParts);
    var coilItems = [];
    var wedgeItems = [];
    for (i = 0; i < slotCount; i++) {
      var aTooth = i * dA;
      coilItems.push({
        x: -1.93,
        y: 0.758 * Math.cos(aTooth),
        z: 0.758 * Math.sin(aTooth),
        rx: aTooth
      });
      // White Nomex slot-liner insulating wedge between adjacent coils
      var aSlot = aTooth + 0.5 * dA;
      wedgeItems.push({
        x: -1.93,
        y: 0.755 * Math.cos(aSlot),
        z: 0.755 * Math.sin(aSlot),
        rx: aSlot,
        sx: 1.15,
        sy: 0.155,
        sz: 0.018
      });
    }
    group.add(buildInstanced(coilGeo, MAT.copper, coilItems));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.insulator, wedgeItems));

    // Rear 3-phase copper collector busbar ring & lacing cord [-2.64, -2.57]
    var busbarGeo = createRevolvedX([
      [-2.64, 0.845], [-2.58, 0.845], [-2.58, 0.785], [-2.64, 0.785], [-2.64, 0.845]
    ], 36);
    group.add(enableShadows(new THREE.Mesh(busbarGeo, MAT.copperDark)));

    // 3 Color-Coded Insulated UVW Phase Lead Stubs exiting neatly near +Y
    var wireMats = [MAT.wireU, MAT.wireV, MAT.wireW];
    var wireAngles = [-0.14, 0.0, 0.14];
    for (var wi = 0; wi < 3; wi++) {
      var waLead = wireAngles[wi];
      var curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.60, 0.81 * Math.cos(waLead), 0.81 * Math.sin(waLead)),
        new THREE.Vector3(-2.63, 0.86 * Math.cos(waLead), 0.86 * Math.sin(waLead)),
        new THREE.Vector3(-2.54, 0.905 * Math.cos(waLead), 0.905 * Math.sin(waLead)),
        new THREE.Vector3(-2.36, 0.905 * Math.cos(waLead), 0.905 * Math.sin(waLead))
      ]);
      var wireGeo = new THREE.TubeGeometry(curve, 12, 0.022, 8, false);
      group.add(enableShadows(new THREE.Mesh(wireGeo, wireMats[wi])));
    }

    return group;
  }

  // ===========================================================================
  // 4B. MOTOR PART 2: 20-Pole Hollow Permanent-Magnet Rotor
  // Assembled X: [-2.56, -1.30]
  // ===========================================================================
  function buildMotorRotor() {
    var group = new THREE.Group();
    group.name = 'Frameless_Motor_Hollow_Rotor';

    // Hollow electrical steel back-iron sleeve (R_in = 0.422 clears screw spline OD 0.414)
    var ironGeo = createRevolvedX([
      [-2.54, 0.542],
      [-1.32, 0.542],
      [-1.32, 0.422],
      [-2.54, 0.422],
      [-2.54, 0.542]
    ], 36);
    group.add(enableShadows(new THREE.Mesh(ironGeo, MAT.rotorIron)));

    // 16 Internal drive spline keys visible inside the hollow rotor bore
    var innerSplines = [];
    for (var si = 0; si < 16; si++) {
      var sa = (si / 16) * TWO_PI;
      innerSplines.push({
        x: -1.93,
        y: 0.426 * Math.cos(sa),
        z: 0.426 * Math.sin(sa),
        rx: sa,
        sx: 1.20,
        sy: 0.016,
        sz: 0.044
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.toolSteel, innerSplines));

    // 20 Surface-Mounted Curved NdFeB Permanent Magnet Arcs (alternating N / S poles, R = 0.542..0.602)
    var poleCount = 20;
    var arcAng = (TWO_PI / poleCount) * 0.84;
    var magShape = new THREE.Shape();
    var arcSteps = 5;
    var rM0 = 0.542;
    var rM1 = 0.602;
    var ai;
    for (ai = 0; ai <= arcSteps; ai++) {
      var aOut = -arcAng * 0.5 + (ai / arcSteps) * arcAng;
      if (ai === 0) magShape.moveTo(shapeX(rM1, aOut), shapeY(rM1, aOut));
      else magShape.lineTo(shapeX(rM1, aOut), shapeY(rM1, aOut));
    }
    for (ai = arcSteps; ai >= 0; ai--) {
      var aIn = -arcAng * 0.5 + (ai / arcSteps) * arcAng;
      magShape.lineTo(shapeX(rM0, aIn), shapeY(rM0, aIn));
    }
    magShape.closePath();

    var magGeo = createExtrudeX(magShape, -0.57, 0.57, {
      bevelThickness: 0.008,
      bevelSize: 0.005,
      bevelSegments: 1,
      curveSegments: 1
    });

    var northItems = [];
    var southItems = [];
    for (var pi = 0; pi < poleCount; pi++) {
      var pa = (pi / poleCount) * TWO_PI;
      var item = { x: -1.93, y: 0, z: 0, rx: pa };
      if (pi % 2 === 0) northItems.push(item);
      else southItems.push(item);
    }
    group.add(buildInstanced(magGeo, MAT.magNorth, northItems));
    group.add(buildInstanced(magGeo, MAT.magSouth, southItems));

    // Stainless steel magnet-retaining end balance rings at both ends [-2.56..-2.50] & [-1.36..-1.30]
    var endRingL = createRevolvedX([
      [-2.56, 0.596], [-2.55, 0.608], [-2.50, 0.608], [-2.50, 0.440], [-2.56, 0.440], [-2.56, 0.596]
    ], 36);
    var endRingR = createRevolvedX([
      [-1.36, 0.608], [-1.31, 0.608], [-1.30, 0.596], [-1.30, 0.440], [-1.36, 0.440], [-1.36, 0.608]
    ], 36);
    group.add(enableShadows(new THREE.Mesh(mergeGeos([endRingL, endRingR]), MAT.stainless)));

    // 8 machined dynamic-balancing holes on each end ring face
    var balHoles = [];
    for (var bi = 0; bi < 8; bi++) {
      var ba = (bi / 8) * TWO_PI;
      balHoles.push({ x: -2.562, y: 0.525 * Math.cos(ba), z: 0.525 * Math.sin(ba), sx: 0.012, sy: 0.026, sz: 0.026 });
      balHoles.push({ x: -1.298, y: 0.525 * Math.cos(ba), z: 0.525 * Math.sin(ba), sx: 0.012, sy: 0.026, sz: 0.026 });
    }
    group.add(buildInstanced(GEO_UNIT_CYL_X, MAT.aluDark, balHoles));

    return group;
  }

  // ===========================================================================
  // 5. SCREW: Stepped Hardened Alloy-Steel Planetary Roller Screw Shaft
  //    with True 5-Start Helical Threads & Motor Drive Splines
  // Assembled X: [-3.98, +1.58]
  // ===========================================================================
  function buildScrewShaft() {
    var group = new THREE.Group();
    group.name = 'Planetary_Roller_Screw_Shaft';

    // Stepped precision-ground shaft core spanning encoder tail -> locknut -> bearing -> spline -> thread root -> pilot nose
    var shaftGeo = createRevolvedX([
      [-3.98, 0.0],
      [-3.98, 0.175],
      [-3.95, 0.200],
      // Encoder tail journal
      [-3.65, 0.200],
      [-3.64, 0.295],
      // Locknut threaded collar
      [-3.48, 0.295],
      [-3.47, 0.320],
      // Mirror-ground angular contact bearing journal
      [-2.83, 0.320],
      // Bearing axial thrust shoulder
      [-2.82, 0.435],
      [-2.67, 0.435],
      [-2.65, 0.388],
      // Motor hollow-rotor drive spline barrel
      [-1.25, 0.388],
      [-1.22, 0.305],
      // Stress-relief undercut neck
      [-1.06, 0.305],
      [-1.04, SCREW_R_ROOT],
      // Planetary screw thread core cylinder
      [ 1.46, SCREW_R_ROOT],
      [ 1.49, 0.220],
      // Chamfered pilot tip entering hollow push rod
      [ 1.55, 0.220],
      [ 1.58, 0.175],
      [ 1.58, 0.0]
    ], 36);
    group.add(enableShadows(new THREE.Mesh(shaftGeo, MAT.toolSteel)));

    // 16 External involute-style motor-drive spline teeth (OD = 0.414 clears rotor bore 0.422)
    var splineItems = [];
    for (var si = 0; si < 16; si++) {
      var sa = (si / 16) * TWO_PI;
      splineItems.push({
        x: -1.95,
        y: 0.399 * Math.cos(sa),
        z: 0.399 * Math.sin(sa),
        rx: sa,
        sx: 1.36,
        sy: 0.030,
        sz: 0.044
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.threadSteel, splineItems));

    // Fine locknut thread grooves on [-3.63, -3.49]
    var lockThreadGeo = createHelicalThreadGeo({
      x0: -3.63,
      x1: -3.49,
      rRoot: 0.285,
      rCrest: 0.298,
      pitch: 0.028,
      starts: 1,
      stepsPerTurn: 14,
      crestRatio: 0.22,
      rootRatio: 0.80
    });
    group.add(enableShadows(new THREE.Mesh(lockThreadGeo, MAT.threadSteel)));

    // True 5-start 90-degree flank helical planetary screw threads across [-1.04, +1.46]
    var screwThreadGeo = createHelicalThreadGeo({
      x0: SCREW_THREAD_X0,
      x1: SCREW_THREAD_X1,
      rRoot: SCREW_R_ROOT,
      rCrest: SCREW_R_CREST,
      pitch: THREAD_PITCH,
      starts: THREAD_STARTS,
      stepsPerTurn: 24,
      crestRatio: 0.18,
      rootRatio: 0.84,
      phaseOffset: 0,
      handed: 1
    });
    group.add(enableShadows(new THREE.Mesh(screwThreadGeo, MAT.threadSteel)));

    return group;
  }

  // ===========================================================================
  // 6. ROLLERS: 8 Threaded Spur-Geared Planetary Rollers + 2 Internal 36-Tooth
  //    Timing Gear Rings + 2 Bronze 8-Hole Retainers + 2 Circlips
  // Assembled X: [-0.68, +0.82]; internal onExplode spreads [-1.06, +1.20] + radial fan
  // ===========================================================================
  function buildPlanetaryRollers() {
    var group = new THREE.Group();
    group.name = 'Planetary_Rollers_And_Cages';

    // --- Shared Geometry 1: Single Planetary Roller Core + Pivot Journals ---
    var rollerCoreGeo = createRevolvedX([
      [-0.66, 0.0],
      [-0.66, 0.052],
      [-0.645, 0.062],
      // Left retainer pivot journal
      [-0.585, 0.062],
      [-0.58, 0.098],
      // Left timing pinion root
      [-0.48, 0.098],
      [-0.47, ROLLER_R_ROOT],
      // Threaded body root cylinder
      [ 0.61, ROLLER_R_ROOT],
      [ 0.62, 0.098],
      // Right timing pinion root
      [ 0.72, 0.098],
      [ 0.725, 0.062],
      // Right retainer pivot journal
      [ 0.785, 0.062],
      [ 0.80, 0.052],
      [ 0.80, 0.0]
    ], 18);

    // --- Shared Geometry 2: Single-Start Helical Thread Matching Screw Pitch ---
    var rollerThreadGeo = createHelicalThreadGeo({
      x0: ROLLER_THREAD_X0,
      x1: ROLLER_THREAD_X1,
      rRoot: ROLLER_R_ROOT,
      rCrest: ROLLER_R_CREST,
      pitch: THREAD_PITCH,
      starts: 1,
      stepsPerTurn: 12,
      crestRatio: 0.18,
      rootRatio: 0.82,
      phaseOffset: 0,
      handed: 1
    });

    // --- Shared Geometry 3: 10-Tooth Timing Spur Gear Pinions at Both Roller Ends ---
    var pinionShape = new THREE.Shape();
    var pTeeth = 10;
    var pDa = TWO_PI / pTeeth;
    var pRoot = 0.097;
    var pTip = 0.128;
    var ti;
    for (ti = 0; ti < pTeeth; ti++) {
      var a0 = ti * pDa;
      var pts = [
        [pRoot, a0 - 0.34 * pDa],
        [pTip,  a0 - 0.15 * pDa],
        [pTip,  a0 + 0.15 * pDa],
        [pRoot, a0 + 0.34 * pDa]
      ];
      for (var k = 0; k < 4; k++) {
        var sx = shapeX(pts[k][0], pts[k][1]);
        var sy = shapeY(pts[k][0], pts[k][1]);
        if (ti === 0 && k === 0) pinionShape.moveTo(sx, sy);
        else pinionShape.lineTo(sx, sy);
      }
    }
    pinionShape.closePath();

    var pinionLeft = createExtrudeX(pinionShape, -0.58, -0.48, {
      bevelThickness: 0.005, bevelSize: 0.004, bevelSegments: 1, curveSegments: 1
    });
    var pinionRight = createExtrudeX(pinionShape, 0.62, 0.72, {
      bevelThickness: 0.005, bevelSize: 0.004, bevelSegments: 1, curveSegments: 1
    });

    // Merge core + threads + both end timing pinions into ONE crisp roller geometry shared by all 8 rollers
    var fullRollerGeo = mergeGeos([rollerCoreGeo, rollerThreadGeo, pinionLeft, pinionRight]);

    // Instantiate 8 phase-aligned planetary rollers orbiting at ROLLER_ORBIT_R = 0.425
    var rollerEntries = [];
    for (var ri = 0; ri < ROLLER_COUNT; ri++) {
      var alpha = (ri / ROLLER_COUNT) * TWO_PI;
      // Compute axial/angular phase so roller crests nest cleanly into the 5-start screw's root valleys
      var screwValleyX = SCREW_THREAD_X0 + ((THREAD_STARTS * ri) / ROLLER_COUNT + 0.5) * THREAD_PITCH;
      var rotX = alpha + Math.PI - ((screwValleyX - ROLLER_THREAD_X0) / THREAD_PITCH) * TWO_PI;

      var rMesh = enableShadows(new THREE.Mesh(fullRollerGeo, MAT.threadSteel));
      rMesh.position.set(0, ROLLER_ORBIT_R * Math.cos(alpha), ROLLER_ORBIT_R * Math.sin(alpha));
      rMesh.rotation.x = rotX;
      group.add(rMesh);
      rollerEntries.push({ mesh: rMesh, cosA: Math.cos(alpha), sinA: Math.sin(alpha) });
    }

    // --- Two 36-Tooth Internal Timing Gear Rings (meshing with roller end pinions) ---
    var ringGearShape = new THREE.Shape();
    var rgOuter = 0.640;
    var rgSegs = 72;
    var gi;
    for (gi = 0; gi <= rgSegs; gi++) {
      var oa = (gi / rgSegs) * TWO_PI;
      if (gi === 0) ringGearShape.moveTo(shapeX(rgOuter, oa), shapeY(rgOuter, oa));
      else ringGearShape.lineTo(shapeX(rgOuter, oa), shapeY(rgOuter, oa));
    }

    var rgHole = new THREE.Path();
    var rgTeeth = 36;
    var rgDa = TWO_PI / rgTeeth;
    var rgRoot = 0.564;
    var rgTip = 0.530;
    var firstRg = true;
    for (gi = rgTeeth - 1; gi >= 0; gi--) {
      var ac = gi * rgDa;
      var gPts = [
        [rgRoot, ac + 0.32 * rgDa],
        [rgTip,  ac + 0.15 * rgDa],
        [rgTip,  ac - 0.15 * rgDa],
        [rgRoot, ac - 0.32 * rgDa]
      ];
      for (var gk = 0; gk < 4; gk++) {
        var gx = shapeX(gPts[gk][0], gPts[gk][1]);
        var gy = shapeY(gPts[gk][0], gPts[gk][1]);
        if (firstRg) {
          rgHole.moveTo(gx, gy);
          firstRg = false;
        } else {
          rgHole.lineTo(gx, gy);
        }
      }
    }
    rgHole.closePath();
    ringGearShape.holes.push(rgHole);

    var ringGearGeo = createExtrudeX(ringGearShape, -0.06, 0.06, {
      bevelThickness: 0.005, bevelSize: 0.004, bevelSegments: 1, curveSegments: 1
    });

    var gearRingL = enableShadows(new THREE.Mesh(ringGearGeo, MAT.toolSteel));
    gearRingL.position.x = -0.53; // [-0.59, -0.47]
    group.add(gearRingL);

    var gearRingR = enableShadows(new THREE.Mesh(ringGearGeo, MAT.toolSteel));
    gearRingR.position.x = 0.67;  // [+0.61, +0.73]
    group.add(gearRingR);

    // --- Two Machined Phosphor-Bronze 8-Hole Retainer Plates / Cages ---
    var retShape = new THREE.Shape();
    var retOut = 0.605;
    var retIn = 0.356; // Clears screw major radius 0.336 by 0.020
    var i;
    for (i = 0; i <= 48; i++) {
      var ra = (i / 48) * TWO_PI;
      if (i === 0) retShape.moveTo(shapeX(retOut, ra), shapeY(retOut, ra));
      else retShape.lineTo(shapeX(retOut, ra), shapeY(retOut, ra));
    }

    // Center screw-clearance bore (CW)
    var retCenterHole = new THREE.Path();
    for (i = 32; i >= 0; i--) {
      var ca = (i / 32) * TWO_PI;
      if (i === 32) retCenterHole.moveTo(shapeX(retIn, ca), shapeY(retIn, ca));
      else retCenterHole.lineTo(shapeX(retIn, ca), shapeY(retIn, ca));
    }
    retShape.holes.push(retCenterHole);

    // 8 precision roller-pivot pockets (R_hole = 0.068 clears roller pin R = 0.062) + 8 lubrication relief holes
    for (ri = 0; ri < ROLLER_COUNT; ri++) {
      var pa = (ri / ROLLER_COUNT) * TWO_PI;
      var pcx = shapeX(ROLLER_ORBIT_R, pa);
      var pcy = shapeY(ROLLER_ORBIT_R, pa);
      var pHole = new THREE.Path();
      pHole.absarc(pcx, pcy, 0.068, 0, TWO_PI, true);
      retShape.holes.push(pHole);

      var la = pa + Math.PI / ROLLER_COUNT;
      var lcx = shapeX(0.505, la);
      var lcy = shapeY(0.505, la);
      var lHole = new THREE.Path();
      lHole.absarc(lcx, lcy, 0.042, 0, TWO_PI, true);
      retShape.holes.push(lHole);
    }

    var retPlateGeo = createExtrudeX(retShape, -0.03, 0.03, {
      bevelThickness: 0.005, bevelSize: 0.004, bevelSegments: 1, curveSegments: 8
    });

    var retainerL = enableShadows(new THREE.Mesh(retPlateGeo, MAT.bronze));
    retainerL.position.x = -0.63; // [-0.66, -0.60]
    group.add(retainerL);

    var retainerR = enableShadows(new THREE.Mesh(retPlateGeo, MAT.bronze));
    retainerR.position.x = 0.77;  // [+0.74, +0.80]
    group.add(retainerR);

    // --- Two Internal Retaining Circlips (Snap Rings) with Eyelet Lugs ---
    var clipShape = new THREE.Shape();
    var clipGap = 0.24; // Open gap at top
    var clipSteps = 32;
    for (i = 0; i <= clipSteps; i++) {
      var aOutC = clipGap + (i / clipSteps) * (TWO_PI - 2 * clipGap);
      if (i === 0) clipShape.moveTo(shapeX(0.642, aOutC), shapeY(0.642, aOutC));
      else clipShape.lineTo(shapeX(0.642, aOutC), shapeY(0.642, aOutC));
    }
    for (i = clipSteps; i >= 0; i--) {
      var aInC = clipGap + (i / clipSteps) * (TWO_PI - 2 * clipGap);
      var rInClip = (i <= 2 || i >= clipSteps - 2) ? 0.548 : 0.592;
      clipShape.lineTo(shapeX(rInClip, aInC), shapeY(rInClip, aInC));
    }
    clipShape.closePath();

    var clipGeo = createExtrudeX(clipShape, -0.008, 0.008, { curveSegments: 1 });
    var clipL = enableShadows(new THREE.Mesh(clipGeo, MAT.aluDark));
    clipL.position.x = -0.672; // [-0.680, -0.664]
    group.add(clipL);

    var clipR = enableShadows(new THREE.Mesh(clipGeo, MAT.aluDark));
    clipR.position.x = 0.812;  // [+0.804, +0.820]
    group.add(clipR);

    // Dynamic explode: bloom rollers radially & separate gear rings, retainers & circlips axially!
    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      var rNow = ROLLER_ORBIT_R + 0.135 * u;
      for (var idx = 0; idx < rollerEntries.length; idx++) {
        var re = rollerEntries[idx];
        re.mesh.position.y = rNow * re.cosA;
        re.mesh.position.z = rNow * re.sinA;
      }
      gearRingL.position.x = -0.53 - 0.16 * u;
      retainerL.position.x = -0.63 - 0.28 * u;
      clipL.position.x     = -0.672 - 0.38 * u;

      gearRingR.position.x = 0.67 + 0.16 * u;
      retainerR.position.x = 0.77 + 0.28 * u;
      clipR.position.x     = 0.812 + 0.38 * u;
    };

    return group;
  }

  // ===========================================================================
  // 7. NUT: Internally 5-Start Threaded Planetary Roller Screw Nut + Anti-Rotation Keys
  // Assembled X: [-0.70, +0.84]
  // ===========================================================================
  function buildRollerScrewNut() {
    var group = new THREE.Group();
    group.name = 'Planetary_Roller_Screw_Nut';

    // Stepped precision-ground alloy-steel nut body with internal counterbores (R = 0.650) for gear rings & retainers
    var nutBodyGeo = createRevolvedX([
      [-0.70, 0.770],
      [-0.68, 0.790],
      [-0.08, 0.790],
      // Central recessed lubrication annulus
      [-0.06, 0.768],
      [ 0.18, 0.768],
      [ 0.20, 0.790],
      [ 0.62, 0.790],
      // Front force-sensor mounting flange
      [ 0.64, 0.855],
      [ 0.82, 0.855],
      [ 0.84, 0.835],
      // Front face stepping into right gear-ring & retainer counterbore (R = 0.650)
      [ 0.84, 0.650],
      [ 0.60, 0.650],
      // Central internal thread root bore (R = 0.584)
      [ 0.60, NUT_R_MAJOR],
      [-0.46, NUT_R_MAJOR],
      // Left gear-ring & retainer counterbore (R = 0.650)
      [-0.46, 0.650],
      [-0.70, 0.650],
      [-0.70, 0.770]
    ], 40);
    group.add(enableShadows(new THREE.Mesh(nutBodyGeo, MAT.nutSteel)));

    // True 5-start INTERNAL helical threads inside the nut bore (pointing inward to R_minor = 0.516)
    var nutThreadGeo = createHelicalThreadGeo({
      x0: ROLLER_THREAD_X0,
      x1: ROLLER_THREAD_X1,
      rRoot: NUT_R_MAJOR,
      rCrest: NUT_R_MINOR,
      pitch: THREAD_PITCH,
      starts: THREAD_STARTS,
      stepsPerTurn: 24,
      crestRatio: 0.20,
      rootRatio: 0.84,
      phaseOffset: 0,
      handed: 1
    });
    group.add(enableShadows(new THREE.Mesh(nutThreadGeo, MAT.threadSteel)));

    // Dual machined phosphor-bronze anti-rotation guide keys riding inside the front housing slots (+-Y)
    var keyItems = [
      { x: -0.02, y:  0.848, z: 0, sx: 1.24, sy: 0.112, sz: 0.156 },
      { x: -0.02, y: -0.848, z: 0, sx: 1.24, sy: 0.112, sz: 0.156 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.bronze, keyItems));

    // Machined external lightening flutes around the nut barrel (avoiding +-Y keys & +Z grease port)
    var fluteItems = [];
    var fluteAngles = [0.62, 1.05, 2.09, 2.52, -0.62, -1.05, -2.09, -2.52];
    for (var fi = 0; fi < fluteAngles.length; fi++) {
      var fa = fluteAngles[fi];
      fluteItems.push({
        x: -0.37,
        y: 0.788 * Math.cos(fa),
        z: 0.788 * Math.sin(fa),
        rx: fa,
        sx: 0.44,
        sy: 0.016,
        sz: 0.085
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.aluDark, fluteItems));

    // Brass radial lubrication grease port fitting at +Z in central groove
    var zerk = enableShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 0.11, 10), MAT.gold));
    zerk.rotation.x = Math.PI * 0.5;
    zerk.position.set(0.06, 0, 0.81);
    group.add(zerk);

    // 6 Stainless socket-head mounting bolts around front nut flange mating to force sensor
    group.add(buildBoltRingX(0.64, 0.795, 6, -1, 0.72, Math.PI / 6, MAT.boltSteel));

    return group;
  }

  // ===========================================================================
  // 8. FORCE: Annular 8-Spoke Shear-Web Tension-Compression Force Sensor
  //    with Bonded Foil Strain Gauges, Signal-Conditioning PCB & Cover Ring
  // Assembled X: [+0.86, +1.34]; internal onExplode moves cover to +1.50
  // ===========================================================================
  function buildForceSensor() {
    var group = new THREE.Group();
    group.name = 'Tension_Compression_Force_Sensor';

    // 1. Machined stainless 8-spoke annular flexure diaphragm [1.00, 1.18]
    //    Inner bore R = 0.390 clears screw shaft (0.336); outer ring R = 0.855 clears housing (0.920)
    var spokeShape = new THREE.Shape();
    var i;
    for (i = 0; i <= 48; i++) {
      var oa = (i / 48) * TWO_PI;
      if (i === 0) spokeShape.moveTo(shapeX(0.855, oa), shapeY(0.855, oa));
      else spokeShape.lineTo(shapeX(0.855, oa), shapeY(0.855, oa));
    }
    var centerBore = new THREE.Path();
    for (i = 32; i >= 0; i--) {
      var ia = (i / 32) * TWO_PI;
      if (i === 32) centerBore.moveTo(shapeX(0.390, ia), shapeY(0.390, ia));
      else centerBore.lineTo(shapeX(0.390, ia), shapeY(0.390, ia));
    }
    spokeShape.holes.push(centerBore);

    // 8 sector cutout windows defining the 8 shear-web flexure spokes
    var spokeCount = 8;
    var sDa = TWO_PI / spokeCount;
    var winHalf = 0.27 * sDa;
    for (var si = 0; si < spokeCount; si++) {
      var wc = (si + 0.5) * sDa;
      var win = new THREE.Path();
      var wSteps = 4;
      var wi;
      // Trace CW window: outer arc decreasing angle -> inner arc increasing angle
      for (wi = wSteps; wi >= 0; wi--) {
        var waO = wc - winHalf + (wi / wSteps) * (2 * winHalf);
        if (wi === wSteps) win.moveTo(shapeX(0.728, waO), shapeY(0.728, waO));
        else win.lineTo(shapeX(0.728, waO), shapeY(0.728, waO));
      }
      for (wi = 0; wi <= wSteps; wi++) {
        var waI = wc - winHalf + (wi / wSteps) * (2 * winHalf);
        win.lineTo(shapeX(0.542, waI), shapeY(0.542, waI));
      }
      win.closePath();
      spokeShape.holes.push(win);
    }

    var webGeo = createExtrudeX(spokeShape, 1.00, 1.18, {
      bevelThickness: 0.006, bevelSize: 0.005, bevelSegments: 1, curveSegments: 1
    });
    group.add(enableShadows(new THREE.Mesh(webGeo, MAT.stainless)));

    // 2. Stepped Outer Mounting Ring (bolts to Nut flange at x = +0.86) & Stepped Inner Hub (bolts to Push Rod at x = +1.34)
    var outerBossGeo = createRevolvedX([
      [0.86, 0.858], [1.25, 0.858], [1.26, 0.846], [1.26, 0.735],
      [0.86, 0.735], [0.86, 0.858]
    ], 40);
    var innerHubGeo = createRevolvedX([
      [0.94, 0.535], [1.33, 0.535], [1.34, 0.525], [1.34, 0.390],
      [0.94, 0.390], [0.94, 0.535]
    ], 36);
    group.add(enableShadows(new THREE.Mesh(mergeGeos([outerBossGeo, innerHubGeo]), MAT.stainless)));

    // 3. 16 Bonded Polyimide Strain-Gauge Pads + Gold Foil Grid Traces on both faces of all 8 shear spokes
    var gaugePads = [];
    var gaugeFoils = [];
    for (si = 0; si < spokeCount; si++) {
      var sa = si * sDa;
      var gy = 0.635 * Math.cos(sa);
      var gz = 0.635 * Math.sin(sa);
      // Front (+X) and Rear (-X) bonded strain gauges
      gaugePads.push({ x: 1.186, y: gy, z: gz, rx: sa, sx: 0.010, sy: 0.125, sz: 0.088 });
      gaugePads.push({ x: 0.994, y: gy, z: gz, rx: sa, sx: 0.010, sy: 0.125, sz: 0.088 });
      gaugeFoils.push({ x: 1.193, y: gy, z: gz, rx: sa, sx: 0.006, sy: 0.092, sz: 0.052 });
      gaugeFoils.push({ x: 0.987, y: gy, z: gz, rx: sa, sx: 0.006, sy: 0.092, sz: 0.052 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.polyimide, gaugePads));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.gold, gaugeFoils));

    // 4. Annular Signal-Conditioning Amplifier PCB tucked on the front outer shelf [1.26, 1.29]
    var ampPcbGeo = createRevolvedX([
      [1.26, 0.835], [1.29, 0.835], [1.29, 0.742], [1.26, 0.742], [1.26, 0.835]
    ], 36);
    group.add(enableShadows(new THREE.Mesh(ampPcbGeo, MAT.pcbGreen)));

    var smdItems = [];
    for (var mi = 0; mi < 8; mi++) {
      var ma = (mi / 8) * TWO_PI + 0.20;
      smdItems.push({
        x: 1.300,
        y: 0.790 * Math.cos(ma),
        z: 0.790 * Math.sin(ma),
        rx: ma,
        sx: 0.022,
        sy: 0.052,
        sz: 0.072
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.slatePkg, smdItems));

    // Compact radial signal cable strain-relief boss at +Y
    var cableBoss = enableShadows(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.14), MAT.slatePkg));
    cableBoss.position.set(1.06, 0.862, 0);
    group.add(cableBoss);

    // 6 inner-hub & 6 outer-ring fastener heads
    group.add(buildBoltRingX(1.34, 0.465, 6, 1, 0.56, 0, MAT.boltSteel));
    group.add(buildBoltRingX(0.86, 0.795, 6, -1, 0.62, Math.PI / 6, MAT.boltSteel));

    // 5. Brushed protective stainless diaphragm cover ring [1.30, 1.335] that pops forward on explode!
    var coverGrp = new THREE.Group();
    var coverGeo = createRevolvedX([
      [1.30, 0.732], [1.335, 0.732], [1.335, 0.540], [1.30, 0.540], [1.30, 0.732]
    ], 36);
    coverGrp.add(enableShadows(new THREE.Mesh(coverGeo, MAT.aluFlange)));
    group.add(coverGrp);

    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      coverGrp.position.x = 0.16 * u;
    };

    return group;
  }

  // ===========================================================================
  // 9. ROD: Hollow Hard-Chrome Push Rod + Coupling Flange + Wrench Flats
  //    + Hex Jam Locknut + Forged Spherical Rod-End Joint Bearing
  // Assembled X: [+1.36, +5.00]
  // ===========================================================================
  function buildPushRodAndJoint() {
    var group = new THREE.Group();
    group.name = 'Push_Rod_And_Spherical_Joint';

    // 1. Hollow hard-chrome piston rod tube + rear force-sensor coupling flange
    //    Rear bore R = 0.385 (flange) / 0.365 (tube) cleanly clears screw tip (R = 0.22..0.336, x <= 1.58)
    var rodGeo = createRevolvedX([
      [1.36, 0.555],
      [1.53, 0.555],
      [1.56, 0.445],
      // Precision mirror-chrome push rod outer surface passing through front wiper seal (R_in = 0.452)
      [3.92, 0.445],
      [3.94, 0.415],
      [3.94, 0.300],
      // Fine-threaded nose stud for hex jam locknut & rod-end eye
      [4.16, 0.300],
      [4.16, 0.0],
      // Solid nose plug end inside hollow push rod
      [3.84, 0.0],
      [3.84, 0.365],
      [1.54, 0.365],
      [1.54, 0.385],
      [1.36, 0.385],
      [1.36, 0.555]
    ], 40);
    group.add(enableShadows(new THREE.Mesh(rodGeo, MAT.chrome)));

    // 6 Stainless coupling bolts fastening push rod rear flange to force sensor inner hub
    group.add(buildBoltRingX(1.53, 0.475, 6, 1, 0.58, 0, MAT.boltSteel));

    // Machined spanner wrench flats collar near rod front tip [3.68, 3.88]
    var flatItems = [
      { x: 3.78, y:  0.436, z: 0, sx: 0.22, sy: 0.018, sz: 0.34 },
      { x: 3.78, y: -0.436, z: 0, sx: 0.22, sy: 0.018, sz: 0.34 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.aluDark, flatItems));

    // Fine male thread detail on the rod-end coupling stud [3.95, 4.14]
    var studThreadGeo = createHelicalThreadGeo({
      x0: 3.95,
      x1: 4.14,
      rRoot: 0.285,
      rCrest: 0.304,
      pitch: 0.032,
      starts: 1,
      stepsPerTurn: 14,
      crestRatio: 0.22,
      rootRatio: 0.80
    });
    group.add(enableShadows(new THREE.Mesh(studThreadGeo, MAT.threadSteel)));

    // 2. Hexagonal Jam Locknut [3.94, 4.09]
    var hexShape = new THREE.Shape();
    var hexR = 0.475;
    var hi;
    for (hi = 0; hi < 6; hi++) {
      var ha = (hi / 6) * TWO_PI + Math.PI / 6;
      if (hi === 0) hexShape.moveTo(shapeX(hexR, ha), shapeY(hexR, ha));
      else hexShape.lineTo(shapeX(hexR, ha), shapeY(hexR, ha));
    }
    hexShape.closePath();
    var hexHole = new THREE.Path();
    for (hi = 24; hi >= 0; hi--) {
      var hia = (hi / 24) * TWO_PI;
      if (hi === 24) hexHole.moveTo(shapeX(0.305, hia), shapeY(0.305, hia));
      else hexHole.lineTo(shapeX(0.305, hia), shapeY(0.305, hia));
    }
    hexShape.holes.push(hexHole);

    group.add(enableShadows(new THREE.Mesh(
      createExtrudeX(hexShape, 3.94, 4.09, { bevelThickness: 0.018, bevelSize: 0.018, bevelSegments: 1, curveSegments: 1 }),
      MAT.stainless
    )));

    // 3. Forged Alloy-Steel Spherical Rod-End Eye Housing (eye center at x = 4.58, R = 0.42 -> tip at +5.00!)
    var eyeCx = 4.58;
    var eyeR = 0.42;
    var neckAng = Math.PI - Math.asin(0.26 / eyeR);
    var neckMeetX = eyeCx + eyeR * Math.cos(neckAng);

    var eyeShape = new THREE.Shape();
    eyeShape.moveTo(4.11, -0.22);
    eyeShape.lineTo(neckMeetX, -0.26);
    eyeShape.absarc(eyeCx, 0, eyeR, -neckAng, neckAng, false);
    eyeShape.lineTo(4.11, 0.22);
    eyeShape.closePath();

    var eyeHole = new THREE.Path();
    eyeHole.absarc(eyeCx, 0, 0.296, 0, TWO_PI, true);
    eyeShape.holes.push(eyeHole);

    var eyeGeo = new THREE.ExtrudeGeometry(eyeShape, {
      depth: 0.30,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 2,
      curveSegments: 18
    });
    eyeGeo.translate(0, 0, -0.15);
    group.add(enableShadows(new THREE.Mesh(eyeGeo, MAT.aluFlange)));

    // Cylindrical threaded shank collar blending locknut into the forged eye neck
    var shankCollar = enableShadows(new THREE.Mesh(
      createRevolvedX([[4.09, 0.33], [4.25, 0.33], [4.25, 0.0], [4.09, 0.0]], 24),
      MAT.stainless
    ));
    group.add(shankCollar);

    // 4. Pressed Phosphor-Bronze / PTFE Spherical Liner Race inside the eye housing (axis along Z)
    var linerGeo = createRevolvedX([
      [-0.178, 0.296],
      [ 0.178, 0.296],
      [ 0.178, 0.258],
      [ 0.145, 0.275],
      [-0.145, 0.275],
      [-0.178, 0.258],
      [-0.178, 0.296]
    ], 32);
    linerGeo.rotateY(Math.PI * 0.5);
    var linerMesh = enableShadows(new THREE.Mesh(linerGeo, MAT.bronze));
    linerMesh.position.set(eyeCx, 0, 0);
    group.add(linerMesh);

    // 5. Mirror-Chrome Truncated Spherical Inner Ball with Chamfered Z-Axis Mounting Bore
    //    R_ball = 0.274, width z in [-0.21, +0.21] (protruding past eye housing), bore R = 0.130
    var ballProf = [];
    var ballR = 0.274;
    var halfZ = 0.210;
    var ballSegs = 12;
    for (var bi = 0; bi <= ballSegs; bi++) {
      var bz = -halfZ + (bi / ballSegs) * (2 * halfZ);
      ballProf.push([bz, Math.sqrt(Math.max(0.0001, ballR * ballR - bz * bz))]);
    }
    ballProf.push([ halfZ, 0.142]);
    ballProf.push([ halfZ - 0.012, 0.130]);
    ballProf.push([-halfZ + 0.012, 0.130]);
    ballProf.push([-halfZ, 0.142]);
    ballProf.push([-halfZ, Math.sqrt(ballR * ballR - halfZ * halfZ)]);

    var sphBallGeo = createRevolvedX(ballProf, 32, 0.78);
    sphBallGeo.rotateY(Math.PI * 0.5);
    var sphBallMesh = enableShadows(new THREE.Mesh(sphBallGeo, MAT.chrome));
    sphBallMesh.position.set(eyeCx, 0, 0);
    group.add(sphBallMesh);

    // 6. Miniature Brass Grease Nipple (Zerk Fitting) at the top crown of the rod-end eye
    var greaseGeo = createRevolvedX([
      [0.00, 0.036], [0.035, 0.036], [0.045, 0.022], [0.068, 0.030], [0.082, 0.016], [0.082, 0.0], [0.00, 0.0]
    ], 12);
    greaseGeo.rotateZ(Math.PI * 0.5); // +X -> +Y
    var greaseMesh = enableShadows(new THREE.Mesh(greaseGeo, MAT.gold));
    greaseMesh.position.set(eyeCx, eyeR - 0.005, 0);
    group.add(greaseMesh);

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable Linear Actuator Instances
  // Allowed IDs ONLY: housing, motor, screw, rollers, nut, bearing, force, enc, rod
  // Exploded span at t = 1 is centered symmetrically on X in [-14.95, +14.95]
  // with exact 0.34-unit clear gaps between every single adjacent component.
  // ===========================================================================
  var parts = [];

  // 1. Rear Mounting Clevis End-Cap (housing)
  parts.push({
    id: 'housing',
    obj: buildRearClevisCap(),
    ex: [-9.95, 0, 0]
  });

  // 2. Hollow-Shaft Absolute Encoder (enc)
  parts.push({
    id: 'enc',
    obj: buildEncoder(),
    ex: [-9.38, 0, 0]
  });

  // 3. Support-End Back-to-Back Paired Angular Contact Ball Bearings (bearing)
  parts.push({
    id: 'bearing',
    obj: buildBearingSet(),
    ex: [-8.77, 0, 0]
  });

  // 4. Finned Cylindrical Motor Housing Barrel (housing)
  parts.push({
    id: 'housing',
    obj: buildMotorHousingBarrel(),
    ex: [-6.97, 0, 0]
  });

  // 5. Frameless Torque Motor Stator + 18 Copper Coils (motor)
  parts.push({
    id: 'motor',
    obj: buildMotorStator(),
    ex: [-5.05, 0, 0]
  });

  // 6. Frameless Torque Motor 20-Pole Hollow PM Rotor (motor)
  parts.push({
    id: 'motor',
    obj: buildMotorRotor(),
    ex: [-3.37, 0, 0]
  });

  // 7. Planetary Roller Screw Shaft with True 5-Start Helical Threads (screw)
  parts.push({
    id: 'screw',
    obj: buildScrewShaft(),
    ex: [-0.35, 0, 0]
  });

  // 8. 8 Threaded Spur-Geared Planetary Rollers + Timing Gear Rings + Retainers (rollers)
  parts.push({
    id: 'rollers',
    obj: buildPlanetaryRollers(),
    ex: [2.63, 0, 0]
  });

  // 9. Internally 5-Start Threaded Roller Screw Nut + Anti-Rotation Keys (nut)
  parts.push({
    id: 'nut',
    obj: buildRollerScrewNut(),
    ex: [4.87, 0, 0]
  });

  // 10. Annular 8-Spoke Shear-Web Tension-Compression Force Sensor (force)
  parts.push({
    id: 'force',
    obj: buildForceSensor(),
    ex: [5.19, 0, 0]
  });

  // 11. Front Honed Cylindrical Actuator Barrel (housing)
  parts.push({
    id: 'housing',
    obj: buildFrontActuatorBarrel(),
    ex: [8.09, 0, 0]
  });

  // 12. Front Nose Flange & Polyurethane Wiper Seal Gland (housing)
  parts.push({
    id: 'housing',
    obj: buildFrontNoseCap(),
    ex: [8.43, 0, 0]
  });

  // 13. Hollow Hard-Chrome Push Rod & Spherical Rod-End Joint Bearing (rod)
  parts.push({
    id: 'rod',
    obj: buildPushRodAndJoint(),
    ex: [9.95, 0, 0]
  });

  return parts;
};
