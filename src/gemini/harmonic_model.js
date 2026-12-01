window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

// Cup-Type Harmonic Drive (Strain Wave Gear) - Procedural 3D Exploded Model (Three.js r128 UMD)
window.GEMINI_MODELS.harmonic = function (THREE) {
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

  var TWO_PI = Math.PI * 2;
  var HALF_PI = Math.PI * 0.5;

  // ---------------------------------------------------------------------------
  // Shared Material Palette (MeshStandardMaterial ONLY, medium-high lightness)
  // Designed for crisp engineering readability on both light and dark backdrops
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: roughness,
      metalness: metalness
    });
  }

  var MAT = {
    // Wave Generator (Hardened Ground Bearing Steel + Satin Hub)
    steelCam: stdMat(0xc8d2de, 0.20, 0.85),
    steelCamWeb: stdMat(0x8f9dad, 0.36, 0.74),
    steelHub: stdMat(0xb5c1ce, 0.24, 0.82),
    keySteel: stdMat(0xd8e1ea, 0.18, 0.88),

    // Thin-Wall Flexible Ball Bearing (Chrome Races, Mirror Balls, Bronze Cage)
    raceSteel: stdMat(0xcbd5e0, 0.18, 0.86),
    raceGroove: stdMat(0xdfe7f0, 0.11, 0.92),
    ballChrome: stdMat(0xe8eff7, 0.08, 0.94),
    cageBronze: stdMat(0xcf9f54, 0.28, 0.78),
    cageRivet: stdMat(0xe0b76d, 0.24, 0.82),

    // Cup-Type Flexspline (Spring Steel Cup + Bright Hobbed External Teeth)
    flexCup: stdMat(0xa5b5c7, 0.28, 0.80),
    flexTeeth: stdMat(0xbdcbd9, 0.22, 0.84),
    flexBoss: stdMat(0x8f9fb2, 0.36, 0.72),

    // Circular Spline (Slate-Blue Precision Rigid Ring + Shaved Internal Teeth)
    circBody: stdMat(0x5e748c, 0.36, 0.68),
    circGroove: stdMat(0x4e6278, 0.44, 0.62),
    circMachined: stdMat(0xb0bdc9, 0.26, 0.80),
    circTeeth: stdMat(0x9fb2c6, 0.24, 0.82),

    // Output Flange & Fasteners
    outAlum: stdMat(0xbcc6d0, 0.26, 0.78),
    outStep: stdMat(0x9ca8b6, 0.32, 0.76),
    outPocket: stdMat(0x7e8c9c, 0.44, 0.66),
    boltDark: stdMat(0x556372, 0.34, 0.74),
    boltSocket: stdMat(0x3f4c59, 0.48, 0.56),
    dowelBright: stdMat(0xd6dfe9, 0.16, 0.90),

    // Oil Seal & Grease Cavity Cover
    coverBody: stdMat(0xaeb9c5, 0.34, 0.70),
    coverFace: stdMat(0xc6d0da, 0.24, 0.78),
    sealShell: stdMat(0x9caab9, 0.28, 0.82),
    sealRubber: stdMat(0x455566, 0.64, 0.06),
    sealLip: stdMat(0x55677b, 0.58, 0.08),
    garterSpring: stdMat(0xd9e2eb, 0.18, 0.88),
    oringViton: stdMat(0xa05d48, 0.56, 0.06),
    brassPlug: stdMat(0xd4a64e, 0.26, 0.82),
    copperWasher: stdMat(0xd07d4b, 0.30, 0.78),
    circlipSteel: stdMat(0x5f7388, 0.30, 0.78)
  };

  // ---------------------------------------------------------------------------
  // Master Kinematic & Geometric Parameters
  // Axis = X, Major Ellipse Axis = Y (theta = 0 at +Y, theta = PI/2 at +Z)
  // Assembled envelope: X in [-3.40, +3.38], Y/Z in [-4.78, +4.78] (~9.56 max)
  // ---------------------------------------------------------------------------
  var Z_FLEX = 50;             // Flexspline external teeth count
  var Z_CIRC = 52;             // Circular spline internal teeth count (Z_FLEX + 2)
  var MODULE = 0.125;          // Gear module
  var W0 = 0.125;              // Radial elliptical wave deflection (= 1 module)

  var R_CIRC_PITCH = MODULE * Z_CIRC * 0.5;   // 3.250
  var R_FLEX_MEAN = 3.121;                     // Slight 0.004 backlash clearance
  var A_FLEX_PITCH = R_FLEX_MEAN + W0;         // 3.246 (major semi-axis along Y)
  var B_FLEX_PITCH = R_FLEX_MEAN - W0;         // 2.996 (minor semi-axis along Z)

  var TOOTH_HA = 0.080;        // Addendum (0.64 * m)
  var TOOTH_HD = 0.105;        // Dedendum (0.84 * m)
  var R_CIRC_TIP = R_CIRC_PITCH - TOOTH_HA;   // 3.170
  var R_CIRC_ROOT = R_CIRC_PITCH + TOOTH_HD;  // 3.355

  // Radial clearances from center outward in gear mesh zone
  var R_CAM = 2.220;           // Wave generator elliptical cam outer mean radius
  var R_BI_IN = 2.228;         // Flex bearing inner race bore (0.008 clearance)
  var R_BI_GROOVE = 2.320;     // Flex bearing inner raceway groove bottom
  var R_BI_OUT = 2.385;        // Flex bearing inner race shoulders
  var R_BALL_PITCH = 2.545;    // Ball center pitch ellipse mean radius
  var R_BALL = 0.220;          // Chrome ball radius (dia 0.440)
  var N_BALLS = 24;            // Number of chrome balls in flexible bearing
  var R_BO_IN = 2.705;         // Flex bearing outer race shoulders
  var R_BO_GROOVE = 2.770;     // Flex bearing outer raceway groove bottom
  var R_BO_OUT = 2.865;        // Flex bearing outer race OD
  var R_FS_IN = 2.875;         // Flexspline rim inner bore (0.010 clearance)
  var R_FS_WALL_OUT = 2.965;   // Thin flexible cup outer radius behind teeth

  // Bolt circles & housing radii
  var R_FS_BOSS_IN = 0.85;
  var R_FS_BOSS_OUT = 2.15;
  var R_BC_FS = 1.62;          // 12 flexspline-to-output bolts + 2 dowels
  var R_CS_GALLERY = 3.46;     // Circular spline grease gallery bore
  var R_CS_RABBET = 3.68;      // Circular spline front cover locating rabbet
  var R_ORING = 3.82;          // Static Viton O-ring radius
  var R_BC_COVER = 4.06;       // 12 grease-cover cap screws (at 15, 45, ...)
  var R_COVER_OUT = 4.24;      // Grease cavity cover outer radius
  var R_BC_FRAME = 4.48;       // 12 circular spline outer frame mounting holes
  var R_CS_MID = 4.70;         // Circular spline recessed central barrel OD
  var R_CS_OUT = 4.78;         // Circular spline flange rim OD (dia 9.56)
  var R_OUT_FLANGE = 4.30;     // Output flange outer radius (dia 8.60)
  var R_BC_LOAD = 3.74;        // 12 output load mounting holes

  // ---------------------------------------------------------------------------
  // Core Procedural Geometry Helpers (Three.js r128 compatible)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  function clampExplode(t) {
    var u = Number(t);
    if (!isFinite(u) || u < 0) return 0;
    if (u > 1.15) return 1.15;
    return u;
  }

  // Merge multiple BufferGeometries into one non-indexed BufferGeometry (r128 UMD)
  function mergeBufferGeometries(geos) {
    var totalVerts = 0;
    var prepared = [];
    var i, g, nonIdx, posAttr;

    for (i = 0; i < geos.length; i++) {
      g = geos[i];
      if (!g) continue;
      nonIdx = g.index ? g.toNonIndexed() : g;
      if (!nonIdx.attributes.normal) {
        nonIdx.computeVertexNormals();
      }
      posAttr = nonIdx.attributes.position;
      if (!posAttr || posAttr.count === 0) continue;
      prepared.push(nonIdx);
      totalVerts += posAttr.count;
    }

    var positions = new Float32Array(totalVerts * 3);
    var normals = new Float32Array(totalVerts * 3);
    var offset = 0;

    for (i = 0; i < prepared.length; i++) {
      var pg = prepared[i];
      var pa = pg.attributes.position.array;
      var na = pg.attributes.normal.array;
      positions.set(pa, offset);
      normals.set(na, offset);
      offset += pa.length;
    }

    var merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    return merged;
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

  // Build an exact arc-length lookup table for ellipse y = a*cos(th), z = b*sin(th)
  function createEllipseArcLUT(a, b, samples) {
    var n = samples || 1024;
    var s = new Float64Array(n + 1);
    var prevY = a;
    var prevZ = 0;
    var accum = 0;
    s[0] = 0;

    for (var i = 1; i <= n; i++) {
      var th = (i / n) * TWO_PI;
      var cy = a * Math.cos(th);
      var cz = b * Math.sin(th);
      accum += Math.hypot(cy - prevY, cz - prevZ);
      s[i] = accum;
      prevY = cy;
      prevZ = cz;
    }

    var total = accum;
    return {
      total: total,
      thetaAt: function (u) {
        var frac = u - Math.floor(u);
        var target = frac * total;
        var lo = 0;
        var hi = n;
        while (lo + 1 < hi) {
          var mid = (lo + hi) >> 1;
          if (s[mid] <= target) lo = mid;
          else hi = mid;
        }
        var ds = s[hi] - s[lo];
        var alpha = ds > 1e-12 ? (target - s[lo]) / ds : 0;
        return ((lo + alpha) / n) * TWO_PI;
      }
    };
  }

  // Coordinate mapping for ExtrudeGeometry rotated onto X via rotateY(+PI/2):
  // Shape (sx = -z, sy = y) with extrude depth sz in [0, depth] maps to
  // world (x = x0 + sz, y = y, z = z).
  // Advancing theta from 0 -> 2PI gives CCW outer contour; 2PI -> 0 gives CW hole.
  function extrudeAlongX(shape, xStart, depth, opts) {
    opts = opts || {};
    var bevelEnabled = Boolean(opts.bevelEnabled);
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: bevelEnabled,
      bevelThickness: bevelEnabled ? (opts.bevelThickness || 0.015) : 0,
      bevelSize: bevelEnabled ? (opts.bevelSize || 0.012) : 0,
      bevelSegments: bevelEnabled ? (opts.bevelSegments || 1) : 0,
      curveSegments: opts.curveSegments || 24,
      steps: opts.steps || 1
    });
    geo.rotateY(HALF_PI);
    geo.translate(xStart, 0, 0);
    return geo;
  }

  // Create a CCW circular Shape centered at (0, 0)
  function createCircleShape(radius, segments) {
    var segs = segments || 64;
    var shape = new THREE.Shape();
    for (var i = 0; i <= segs; i++) {
      var th = (i / segs) * TWO_PI;
      var sx = -radius * Math.sin(th);
      var sy = radius * Math.cos(th);
      if (i === 0) shape.moveTo(sx, sy);
      else shape.lineTo(sx, sy);
    }
    shape.closePath();
    return shape;
  }

  // Create a CW circular Path hole centered at world (cy, cz)
  function createCircleHole(cy, cz, radius, segments) {
    var segs = segments || 12;
    var path = new THREE.Path();
    for (var i = segs; i >= 0; i--) {
      var th = (i / segs) * TWO_PI;
      var y = cy + radius * Math.cos(th);
      var z = cz + radius * Math.sin(th);
      var sx = -z;
      var sy = y;
      if (i === segs) path.moveTo(sx, sy);
      else path.lineTo(sx, sy);
    }
    path.closePath();
    return path;
  }

  // Create a CCW elliptical Shape (y = a*cos(th), z = b*sin(th))
  function createEllipseShape(a, b, segments) {
    var segs = segments || 72;
    var shape = new THREE.Shape();
    for (var i = 0; i <= segs; i++) {
      var th = (i / segs) * TWO_PI;
      var sx = -b * Math.sin(th);
      var sy = a * Math.cos(th);
      if (i === 0) shape.moveTo(sx, sy);
      else shape.lineTo(sx, sy);
    }
    shape.closePath();
    return shape;
  }

  // Create a CW elliptical Path hole (y = a*cos(th), z = b*sin(th))
  function createEllipseHole(a, b, segments) {
    var segs = segments || 72;
    var path = new THREE.Path();
    for (var i = segs; i >= 0; i--) {
      var th = (i / segs) * TWO_PI;
      var sx = -b * Math.sin(th);
      var sy = a * Math.cos(th);
      if (i === segs) path.moveTo(sx, sy);
      else path.lineTo(sx, sy);
    }
    path.closePath();
    return path;
  }

  // Crease-aware revolved (circular or elliptical) solid profile around the X axis.
  // profilePts: closed loop of { r, x } where advancing p0 -> p1 has outward 2D
  // normal (nr = dx, nx = -dr) — i.e., outer wall runs -X -> +X, inner wall runs +X -> -X.
  function createRevolvedProfileGeometry(profilePts, radialSegments, w0, creaseCos) {
    var segs = radialSegments || 64;
    var w = w0 || 0;
    var cosThresh = creaseCos !== undefined ? creaseCos : 0.80;
    var m = profilePts.length;

    // Precompute outward 2D segment normals (nr, nx)
    var segNr = new Float64Array(m);
    var segNx = new Float64Array(m);
    var s, p0, p1, dr, dx, len;
    for (s = 0; s < m; s++) {
      p0 = profilePts[s];
      p1 = profilePts[(s + 1) % m];
      dr = p1.r - p0.r;
      dx = p1.x - p0.x;
      len = Math.hypot(dr, dx);
      if (len < 1e-9) {
        segNr[s] = 1;
        segNx[s] = 0;
      } else {
        segNr[s] = dx / len;
        segNx[s] = -dr / len;
      }
    }

    // Count active non-degenerate segments
    var validSegs = 0;
    for (s = 0; s < m; s++) {
      p0 = profilePts[s];
      p1 = profilePts[(s + 1) % m];
      if (Math.hypot(p1.r - p0.r, p1.x - p0.x) >= 1e-7) validSegs++;
    }

    var vertsPerBand = (segs + 1) * 2;
    var positions = new Float32Array(validSegs * vertsPerBand * 3);
    var normals = new Float32Array(validSegs * vertsPerBand * 3);
    var indices = [];

    var vCursor = 0;
    var cosArr = new Float64Array(segs + 1);
    var sinArr = new Float64Array(segs + 1);
    var j, th;
    for (j = 0; j <= segs; j++) {
      th = (j === segs ? 0 : (j / segs) * TWO_PI);
      cosArr[j] = Math.cos(th);
      sinArr[j] = Math.sin(th);
    }

    for (s = 0; s < m; s++) {
      p0 = profilePts[s];
      p1 = profilePts[(s + 1) % m];
      if (Math.hypot(p1.r - p0.r, p1.x - p0.x) < 1e-7) continue;

      var sPrev = (s - 1 + m) % m;
      var sNext = (s + 1) % m;

      var nr0 = segNr[s];
      var nx0 = segNx[s];
      var dotPrev = segNr[sPrev] * nr0 + segNx[sPrev] * nx0;
      if (dotPrev > cosThresh) {
        var ar0 = segNr[sPrev] + nr0;
        var ax0 = segNx[sPrev] + nx0;
        var al0 = Math.hypot(ar0, ax0) || 1;
        nr0 = ar0 / al0;
        nx0 = ax0 / al0;
      }

      var nr1 = segNr[s];
      var nx1 = segNx[s];
      var dotNext = segNr[sNext] * nr1 + segNx[sNext] * nx1;
      if (dotNext > cosThresh) {
        var ar1 = segNr[sNext] + nr1;
        var ax1 = segNx[sNext] + nx1;
        var al1 = Math.hypot(ar1, ax1) || 1;
        nr1 = ar1 / al1;
        nx1 = ax1 / al1;
      }

      var baseVert = vCursor;
      var a0 = p0.r + w;
      var b0 = p0.r - w;
      var a1 = p1.r + w;
      var b1 = p1.r - w;

      for (j = 0; j <= segs; j++) {
        var c = cosArr[j];
        var sn = sinArr[j];

        // Vertex at p0
        var ey0 = b0 * c;
        var ez0 = a0 * sn;
        var el0 = Math.hypot(ey0, ez0) || 1;
        var idx0 = vCursor * 3;
        positions[idx0] = p0.x;
        positions[idx0 + 1] = a0 * c;
        positions[idx0 + 2] = b0 * sn;
        normals[idx0] = nx0;
        normals[idx0 + 1] = (ey0 / el0) * nr0;
        normals[idx0 + 2] = (ez0 / el0) * nr0;
        vCursor++;

        // Vertex at p1
        var ey1 = b1 * c;
        var ez1 = a1 * sn;
        var el1 = Math.hypot(ey1, ez1) || 1;
        var idx1 = vCursor * 3;
        positions[idx1] = p1.x;
        positions[idx1 + 1] = a1 * c;
        positions[idx1 + 2] = b1 * sn;
        normals[idx1] = nx1;
        normals[idx1 + 1] = (ey1 / el1) * nr1;
        normals[idx1 + 2] = (ez1 / el1) * nr1;
        vCursor++;
      }

      for (j = 0; j < segs; j++) {
        var v00 = baseVert + j * 2;
        var v10 = v00 + 1;
        var v01 = v00 + 2;
        var v11 = v00 + 3;
        // Verified CCW outward winding: (v00, v01, v11) and (v00, v11, v10)
        indices.push(v00, v01, v11, v00, v11, v10);
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setIndex(indices);
    return geo;
  }

  // Create a shared X-aligned cylinder geometry
  function createXCylinder(rTop, rBot, len, segs) {
    var g = new THREE.CylinderGeometry(rTop, rBot, len, segs || 16);
    g.rotateZ(-HALF_PI);
    return g;
  }

  // Build an InstancedMesh group of realistic socket head cap screws along X
  // headDir = +1 means head faces +X (shank extends -X); headDir = -1 means head faces -X
  function buildSocketCapScrews(items, spec) {
    var headR = spec.headR;
    var headL = spec.headL;
    var shankR = spec.shankR;
    var shankL = spec.shankL;
    var dir = spec.headDir || 1;

    var headGeo = createXCylinder(headR * 0.96, headR, headL, 14);
    var shankGeo = createXCylinder(shankR, shankR * 0.94, shankL, 10);
    var sockGeo = createXCylinder(headR * 0.56, headR * 0.56, 0.025, 6);

    var heads = [];
    var shanks = [];
    var socks = [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      // it.x is the underside seating plane of the screw head
      heads.push({
        x: it.x + dir * headL * 0.5,
        y: it.y,
        z: it.z,
        rx: it.rx || 0
      });
      shanks.push({
        x: it.x - dir * shankL * 0.5,
        y: it.y,
        z: it.z
      });
      socks.push({
        x: it.x + dir * (headL - 0.008),
        y: it.y,
        z: it.z,
        rx: it.rx || 0
      });
    }

    var grp = new THREE.Group();
    grp.add(buildInstanced(headGeo, MAT.boltDark, heads));
    grp.add(buildInstanced(shankGeo, MAT.steelHub, shanks));
    grp.add(buildInstanced(sockGeo, MAT.boltSocket, socks));
    return grp;
  }

  // ---------------------------------------------------------------------------
  // 1. WAVEGEN: Elliptical Cam Wave Generator + Keyed Input Shaft Hub
  // Assembled X in [-3.40, -0.24], centered axially on cam mesh [-1.36, -0.24]
  // ---------------------------------------------------------------------------
  function buildWaveGenerator() {
    var group = new THREE.Group();
    group.name = 'Elliptical_Cam_Wave_Generator';

    // --- A. Keyed Input Coupling Shaft Nose: x in [-3.40, -2.84], R = 1.04 ---
    // Carved with an external feather keyway slot at +Y and internal keyed bore
    var shaftSegs = 48;
    var rNose = 1.04;
    var keyHalfW = 0.135;
    var keyDepth = 0.14;
    var thKey = Math.asin(keyHalfW / rNose);
    var noseShape = new THREE.Shape();

    // Start at right edge of external keyway and trace CCW around shaft
    var syBottom = Math.sqrt(rNose * rNose - keyHalfW * keyHalfW) - keyDepth;
    noseShape.moveTo(-keyHalfW, syBottom);
    noseShape.lineTo(-keyHalfW, Math.sqrt(rNose * rNose - keyHalfW * keyHalfW));
    for (var si = 1; si <= shaftSegs; si++) {
      var th = thKey + (si / shaftSegs) * (TWO_PI - 2 * thKey);
      noseShape.lineTo(-rNose * Math.sin(th), rNose * Math.cos(th));
    }
    noseShape.lineTo(keyHalfW, syBottom);
    noseShape.closePath();

    // Internal keyed bore hole (CW)
    var rBore = 0.62;
    var boreKeyW = 0.115;
    var boreKeyD = 0.11;
    var thBoreKey = Math.asin(boreKeyW / rBore);
    var boreHole = new THREE.Path();
    var boreTopY = Math.sqrt(rBore * rBore - boreKeyW * boreKeyW) + boreKeyD;
    boreHole.moveTo(boreKeyW, boreTopY);
    boreHole.lineTo(-boreKeyW, boreTopY);
    boreHole.lineTo(-boreKeyW, Math.sqrt(rBore * rBore - boreKeyW * boreKeyW));
    for (var bi = 1; bi <= 32; bi++) {
      var bth = -thBoreKey - (bi / 32) * (TWO_PI - 2 * thBoreKey);
      boreHole.lineTo(-rBore * Math.sin(bth), rBore * Math.cos(bth));
    }
    boreHole.closePath();
    noseShape.holes.push(boreHole);

    group.add(enableShadows(new THREE.Mesh(
      extrudeAlongX(noseShape, -3.38, 0.54, { bevelEnabled: false }),
      MAT.steelHub
    )));

    // --- B. Precision Turned Input Hub & Oil-Seal Running Journal: x in [-2.84, -1.36] ---
    // Smooth cylindrical seal journal at R = 1.12 (x in [-2.82, -2.18]) + stepped hub neck
    var hubProfile = [
      { r: 1.04, x: -2.84 },
      { r: 1.12, x: -2.80 },
      { r: 1.12, x: -2.18 },
      { r: 1.24, x: -2.14 },
      { r: 1.24, x: -1.48 },
      { r: 1.18, x: -1.48 }, // Snap-ring relief groove
      { r: 1.18, x: -1.44 },
      { r: 1.28, x: -1.44 },
      { r: 1.28, x: -1.36 },
      { r: 0.62, x: -1.36 },
      { r: 0.62, x: -2.84 }
    ];
    group.add(enableShadows(new THREE.Mesh(
      createRevolvedProfileGeometry(hubProfile, 56, 0),
      MAT.steelHub
    )));

    // Chamfered nose end ring at x = [-3.40, -3.38]
    var noseChamferProfile = [
      { r: 0.99, x: -3.40 },
      { r: 1.04, x: -3.38 },
      { r: 0.65, x: -3.38 },
      { r: 0.65, x: -3.40 }
    ];
    group.add(enableShadows(new THREE.Mesh(
      createRevolvedProfileGeometry(noseChamferProfile, 48, 0),
      MAT.steelHub
    )));

    // --- C. Outer Hardened Elliptical Cam Rim + Axial Locating Shoulder ---
    // Bearing running surface: R_CAM = 2.220 (a = 2.345, b = 2.095), x in [-1.36, -0.24]
    // Locating shoulder at x in [-1.42, -1.35], R = 2.275 (clears flexbearing at -1.32)
    var camRimProfile = [
      { r: 2.24, x: -1.42 },
      { r: 2.275, x: -1.40 },
      { r: 2.275, x: -1.35 },
      { r: R_CAM, x: -1.35 },
      { r: R_CAM, x: -0.27 },
      { r: R_CAM - 0.035, x: -0.24 }, // Lead-in chamfer for bearing assembly
      { r: 1.94, x: -0.24 },
      { r: 1.94, x: -0.52 },
      { r: 1.99, x: -0.52 },
      { r: 1.99, x: -1.08 },
      { r: 1.94, x: -1.08 },
      { r: 1.94, x: -1.42 }
    ];
    group.add(enableShadows(new THREE.Mesh(
      createRevolvedProfileGeometry(camRimProfile, 84, W0),
      MAT.steelCam
    )));

    // --- D. Recessed Elliptical Cam Web with 6 Machined Lightening Holes ---
    var webShape = createEllipseShape(1.97 + W0, 1.97 - W0, 64);
    webShape.holes.push(createCircleHole(0, 0, 1.02, 40));

    // 6 circular balancing / weight-reduction holes around the elliptical web
    var holeRingR = 1.50;
    for (var hi = 0; hi < 6; hi++) {
      var hth = (hi / 6) * TWO_PI;
      var hy = (holeRingR + W0 * 0.7) * Math.cos(hth);
      var hz = (holeRingR - W0 * 0.7) * Math.sin(hth);
      webShape.holes.push(createCircleHole(hy, hz, 0.21, 16));
    }
    group.add(enableShadows(new THREE.Mesh(
      extrudeAlongX(webShape, -1.08, 0.56, { bevelEnabled: false }),
      MAT.steelCamWeb
    )));

    // Inner central boss sleeve inside cam web (x in [-1.36, -0.28], R = 0.62..1.05)
    var camBossProfile = [
      { r: 1.05, x: -1.36 },
      { r: 1.05, x: -0.31 },
      { r: 1.01, x: -0.28 },
      { r: 0.65, x: -0.28 },
      { r: 0.62, x: -0.31 },
      { r: 0.62, x: -1.36 }
    ];
    group.add(enableShadows(new THREE.Mesh(
      createRevolvedProfileGeometry(camBossProfile, 48, 0),
      MAT.steelHub
    )));

    // --- E. Two Radial Clamping Set Screws on Input Hub Collar + Major Axis Index Dots ---
    var setScrewGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12);
    var setScrews = [
      { x: -1.80, y: 0, z:  1.22, rx:  HALF_PI },
      { x: -1.80, y: 0, z: -1.22, rx: -HALF_PI }
    ];
    group.add(buildInstanced(setScrewGeo, MAT.boltDark, setScrews));

    // Major-axis alignment indicator dimples on +X face of cam rim (+Y and -Y)
    var indexGeo = createXCylinder(0.055, 0.055, 0.014, 12);
    var indexMarks = [
      { x: -0.236, y:  2.09 + W0, z: 0 },
      { x: -0.236, y: -2.09 - W0, z: 0 }
    ];
    group.add(buildInstanced(indexGeo, MAT.brassPlug, indexMarks));

    // --- F. Parallel Input Shaft Feather Key (lifts smoothly out of keyway on explode) ---
    var keyGrp = new THREE.Group();
    var keyBaseY = syBottom + 0.125;
    keyGrp.position.set(-3.11, keyBaseY, 0);
    var keyMesh = enableShadows(new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.24, 0.255),
      MAT.keySteel
    ));
    keyGrp.add(keyMesh);
    group.add(keyGrp);

    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      keyGrp.position.y = keyBaseY + 0.34 * u;
    };

    return group;
  }

  // ---------------------------------------------------------------------------
  // 2. FLEXBEARING: Thin-Wall Elliptical Flexible Ball Bearing
  // Assembled X in [-1.32, -0.28], elliptical inner/outer races + 24 chrome balls
  // + sculpted phosphor-bronze crown retainer cage
  // ---------------------------------------------------------------------------
  function buildFlexBearing() {
    var group = new THREE.Group();
    group.name = 'Thin_Wall_Flexible_Bearing';

    var xMid = -0.80;
    var xMin = -1.32;
    var xMax = -0.28;
    var grooveHalfX = 0.21;
    var grooveArcR = R_BALL + 0.008; // Conforming gothic/deep-groove raceway radius

    // --- A. Thin-Wall Elliptical Inner Race (shifts slightly -X on explode) ---
    var innerRaceGrp = new THREE.Group();
    var irProfile = [
      { r: R_BI_IN + 0.025, x: xMin },
      { r: R_BI_OUT - 0.025, x: xMin },
      { r: R_BI_OUT, x: xMin + 0.025 },
      { r: R_BI_OUT, x: xMid - grooveHalfX }
    ];
    // Concave deep-groove inner raceway arc
    var arcSteps = 7;
    var arcMaxAng = Math.asin(grooveHalfX / grooveArcR);
    var ai, ang;
    for (ai = 0; ai <= arcSteps; ai++) {
      ang = -arcMaxAng + (ai / arcSteps) * (2 * arcMaxAng);
      var gx = xMid + grooveArcR * Math.sin(ang);
      var gr = R_BALL_PITCH - grooveArcR * Math.cos(ang);
      irProfile.push({ r: gr, x: gx });
    }
    irProfile.push(
      { r: R_BI_OUT, x: xMid + grooveHalfX },
      { r: R_BI_OUT, x: xMax - 0.025 },
      { r: R_BI_OUT - 0.025, x: xMax },
      { r: R_BI_IN + 0.025, x: xMax },
      { r: R_BI_IN, x: xMax - 0.025 },
      { r: R_BI_IN, x: xMin + 0.025 }
    );
    innerRaceGrp.add(enableShadows(new THREE.Mesh(
      createRevolvedProfileGeometry(irProfile, 84, W0, 0.85),
      MAT.raceSteel
    )));
    group.add(innerRaceGrp);

    // --- B. Thin-Wall Elliptical Outer Race (shifts slightly +X on explode) ---
    var outerRaceGrp = new THREE.Group();
    var orProfile = [
      { r: R_BO_OUT - 0.025, x: xMin },
      { r: R_BO_OUT, x: xMin + 0.025 },
      { r: R_BO_OUT, x: xMax - 0.025 },
      { r: R_BO_OUT - 0.025, x: xMax },
      { r: R_BO_IN + 0.025, x: xMax },
      { r: R_BO_IN, x: xMax - 0.025 },
      { r: R_BO_IN, x: xMid + grooveHalfX }
    ];
    // Concave deep-groove outer raceway arc (walking +X -> -X along inner wall)
    for (ai = 0; ai <= arcSteps; ai++) {
      ang = arcMaxAng - (ai / arcSteps) * (2 * arcMaxAng);
      var ogx = xMid + grooveArcR * Math.sin(ang);
      var ogr = R_BALL_PITCH + grooveArcR * Math.cos(ang);
      orProfile.push({ r: ogr, x: ogx });
    }
    orProfile.push(
      { r: R_BO_IN, x: xMid - grooveHalfX },
      { r: R_BO_IN, x: xMin + 0.025 },
      { r: R_BO_IN + 0.025, x: xMin }
    );
    outerRaceGrp.add(enableShadows(new THREE.Mesh(
      createRevolvedProfileGeometry(orProfile, 84, W0, 0.85),
      MAT.raceSteel
    )));
    group.add(outerRaceGrp);

    // --- C. Elliptical Ring of 24 Mirror-Chrome Steel Balls (Equal Arc-Length) ---
    var aBall = R_BALL_PITCH + W0;
    var bBall = R_BALL_PITCH - W0;
    var ballLUT = createEllipseArcLUT(aBall, bBall, 1024);

    var ballGeo = new THREE.SphereGeometry(R_BALL, 16, 12);
    var ballItems = [];
    for (var bi = 0; bi < N_BALLS; bi++) {
      var bth = ballLUT.thetaAt(bi / N_BALLS);
      ballItems.push({
        x: xMid,
        y: aBall * Math.cos(bth),
        z: bBall * Math.sin(bth)
      });
    }
    group.add(buildInstanced(ballGeo, MAT.ballChrome, ballItems));

    // --- D. Phosphor-Bronze Crown Retainer Cage (shifts -X on explode to reveal balls) ---
    var cageGrp = new THREE.Group();

    // Continuous elliptical backbone ring seated on the -X side of the balls
    var cageRingProfile = [
      { r: R_BALL_PITCH - 0.056, x: -1.21 },
      { r: R_BALL_PITCH + 0.056, x: -1.21 },
      { r: R_BALL_PITCH + 0.068, x: -1.19 },
      { r: R_BALL_PITCH + 0.068, x: -1.07 },
      { r: R_BALL_PITCH + 0.052, x: -1.05 },
      { r: R_BALL_PITCH - 0.052, x: -1.05 },
      { r: R_BALL_PITCH - 0.068, x: -1.07 },
      { r: R_BALL_PITCH - 0.068, x: -1.19 }
    ];
    cageGrp.add(enableShadows(new THREE.Mesh(
      createRevolvedProfileGeometry(cageRingProfile, 80, W0, 0.85),
      MAT.cageBronze
    )));

    // 24 contoured ball-separator prongs extending between adjacent balls + 24 brass rivets
    // Prong cross-section in XY extruded along Z (thickness along tangent)
    var prongShape = new THREE.Shape();
    prongShape.moveTo(-0.26, -0.055);
    prongShape.lineTo(0.22, -0.055);
    prongShape.lineTo(0.27, -0.032);
    prongShape.lineTo(0.27, 0.032);
    prongShape.lineTo(0.22, 0.055);
    prongShape.lineTo(-0.26, 0.055);
    prongShape.closePath();

    var prongGeo = new THREE.ExtrudeGeometry(prongShape, {
      depth: 0.145,
      bevelEnabled: true,
      bevelThickness: 0.010,
      bevelSize: 0.008,
      bevelSegments: 1,
      curveSegments: 4
    });
    prongGeo.translate(0, 0, -0.0725);

    var rivetGeo = createXCylinder(0.036, 0.036, 0.030, 8);
    var prongItems = [];
    var rivetItems = [];

    for (var pi = 0; pi < N_BALLS; pi++) {
      var pth = ballLUT.thetaAt((pi + 0.5) / N_BALLS);
      var py = aBall * Math.cos(pth);
      var pz = bBall * Math.sin(pth);
      // Outward ellipse normal direction -> X-axis rotation aligns local +Y with outward normal
      var ny = bBall * Math.cos(pth);
      var nz = aBall * Math.sin(pth);
      var rxAng = Math.atan2(nz, ny);

      prongItems.push({ x: -0.80, y: py, z: pz, rx: rxAng });
      rivetItems.push({ x: -1.215, y: py, z: pz });
    }
    cageGrp.add(buildInstanced(prongGeo, MAT.cageBronze, prongItems));
    cageGrp.add(buildInstanced(rivetGeo, MAT.cageRivet, rivetItems));
    group.add(cageGrp);

    // Subtle internal reveal during explode: races part gently and bronze cage backs off balls
    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      innerRaceGrp.position.x = -0.22 * u;
      outerRaceGrp.position.x =  0.22 * u;
      cageGrp.position.x      = -0.42 * u;
    };

    return group;
  }

  // ---------------------------------------------------------------------------
  // 3. FLEXSPLINE: Cup-Type Flexspline (50 Real External Teeth + Smooth
  //    Elliptical-to-Circular Flexible Diaphragm Cup + Bolted Output Boss)
  // Assembled X in [-1.35, +1.85]
  // ---------------------------------------------------------------------------
  function buildFlexspline() {
    var group = new THREE.Group();
    group.name = 'Cup_Type_Flexspline';

    // --- A. 50 Real External Gear Teeth on Exact Arc-Length Deformed Ellipse ---
    // Tooth #0 centered at theta = 0 (+Y), Tooth #25 centered at theta = PI (-Y)
    var pitchLUT = createEllipseArcLUT(A_FLEX_PITCH, B_FLEX_PITCH, 1024);

    // 6-point convex involute-style tooth profile across pitch fraction [-0.5, +0.5]
    var toothProf = [
      [-0.310, -TOOTH_HD],
      [-0.215,  0.0],
      [-0.125,  TOOTH_HA],
      [ 0.125,  TOOTH_HA],
      [ 0.215,  0.0],
      [ 0.310, -TOOTH_HD]
    ];

    var gearShape = new THREE.Shape();
    var firstPt = true;
    for (var tk = 0; tk < Z_FLEX; tk++) {
      for (var tp = 0; tp < toothProf.length; tp++) {
        var u = (tk + toothProf[tp][0]) / Z_FLEX;
        var dr = toothProf[tp][1];
        var th = pitchLUT.thetaAt(u);
        var py = A_FLEX_PITCH * Math.cos(th);
        var pz = B_FLEX_PITCH * Math.sin(th);
        var ny = B_FLEX_PITCH * Math.cos(th);
        var nz = A_FLEX_PITCH * Math.sin(th);
        var nLen = Math.hypot(ny, nz) || 1;
        var fy = py + (ny / nLen) * dr;
        var fz = pz + (nz / nLen) * dr;
        var sx = -fz;
        var sy = fy;
        if (firstPt) {
          gearShape.moveTo(sx, sy);
          firstPt = false;
        } else {
          gearShape.lineTo(sx, sy);
        }
      }
    }
    gearShape.closePath();

    // Elliptical inner bore of toothed rim (R_FS_IN = 2.875 -> 0.010 clear of flexbearing)
    gearShape.holes.push(createEllipseHole(R_FS_IN + W0, R_FS_IN - W0, 80));

    group.add(enableShadows(new THREE.Mesh(
      extrudeAlongX(gearShape, -1.33, 1.06, { bevelEnabled: false }),
      MAT.flexTeeth
    )));

    // Precision chamfered front & rear tooth-rim end shoulders (x in [-1.35,-1.33] & [-0.27,-0.25])
    var rRootMean = R_FLEX_MEAN - TOOTH_HD; // 3.016
    var frontRimProfile = [
      { r: R_FS_IN + 0.020, x: -1.35 },
      { r: rRootMean - 0.020, x: -1.35 },
      { r: rRootMean, x: -1.33 },
      { r: R_FS_IN, x: -1.33 }
    ];
    group.add(enableShadows(new THREE.Mesh(
      createRevolvedProfileGeometry(frontRimProfile, 84, W0),
      MAT.flexCup
    )));

    var rearRimProfile = [
      { r: rRootMean, x: -0.27 },
      { r: rRootMean - 0.018, x: -0.25 },
      { r: R_FS_IN, x: -0.25 },
      { r: R_FS_IN, x: -0.27 }
    ];
    group.add(enableShadows(new THREE.Mesh(
      createRevolvedProfileGeometry(rearRimProfile, 84, W0),
      MAT.flexCup
    )));

    // --- B. Continuous Lofted Thin-Walled Cup Shell: Ellipse (-0.25) -> Circle (+1.50) ---
    // Includes authentic stress-relief neck behind teeth and fatigue-reducing diaphragm fillet
    var stations = [
      { x: -0.25, rOut: 3.010, rIn: 2.875, wf: 1.000 },
      { x: -0.21, rOut: 2.978, rIn: 2.875, wf: 0.992 },
      { x: -0.14, rOut: 2.965, rIn: 2.875, wf: 0.960 }, // Stress-relief neck
      { x:  0.02, rOut: 2.965, rIn: 2.875, wf: 0.855 },
      { x:  0.22, rOut: 2.965, rIn: 2.875, wf: 0.700 },
      { x:  0.44, rOut: 2.965, rIn: 2.875, wf: 0.525 },
      { x:  0.66, rOut: 2.965, rIn: 2.875, wf: 0.360 },
      { x:  0.88, rOut: 2.965, rIn: 2.875, wf: 0.215 },
      { x:  1.10, rOut: 2.965, rIn: 2.875, wf: 0.100 },
      { x:  1.28, rOut: 2.965, rIn: 2.875, wf: 0.025 },
      { x:  1.38, rOut: 2.962, rIn: 2.865, wf: 0.005 }, // Diaphragm corner transition
      { x:  1.45, rOut: 2.948, rIn: 2.830, wf: 0.000 },
      { x:  1.50, rOut: 2.915, rIn: 2.765, wf: 0.000 },
      { x:  1.54, rOut: 2.855, rIn: 2.680, wf: 0.000 }
    ];

    var cupSegs = 80;
    var nSt = stations.length;
    var cupGeos = [];

    function buildLoftedSurface(isOuter) {
      var gridPos = new Float32Array(nSt * cupSegs * 3);
      var i, j, st, w, r, th, idx;
      for (i = 0; i < nSt; i++) {
        st = stations[i];
        w = W0 * st.wf;
        r = isOuter ? st.rOut : st.rIn;
        for (j = 0; j < cupSegs; j++) {
          th = (j / cupSegs) * TWO_PI;
          idx = (i * cupSegs + j) * 3;
          gridPos[idx] = st.x;
          gridPos[idx + 1] = (r + w) * Math.cos(th);
          gridPos[idx + 2] = (r - w) * Math.sin(th);
        }
      }

      // Compute seamless analytical smooth normals across theta = 0 / 2PI
      var gridNorm = new Float32Array(nSt * cupSegs * 3);
      var sign = isOuter ? 1 : -1;
      for (i = 0; i < nSt; i++) {
        var i0 = i > 0 ? i - 1 : i;
        var i1 = i < nSt - 1 ? i + 1 : i;
        for (j = 0; j < cupSegs; j++) {
          var j0 = (j - 1 + cupSegs) % cupSegs;
          var j1 = (j + 1) % cupSegs;

          var pJ0 = (i * cupSegs + j0) * 3;
          var pJ1 = (i * cupSegs + j1) * 3;
          var tThX = gridPos[pJ1] - gridPos[pJ0];
          var tThY = gridPos[pJ1 + 1] - gridPos[pJ0 + 1];
          var tThZ = gridPos[pJ1 + 2] - gridPos[pJ0 + 2];

          var pI0 = (i0 * cupSegs + j) * 3;
          var pI1 = (i1 * cupSegs + j) * 3;
          var tAxX = gridPos[pI1] - gridPos[pI0];
          var tAxY = gridPos[pI1 + 1] - gridPos[pI0 + 1];
          var tAxZ = gridPos[pI1 + 2] - gridPos[pI0 + 2];

          // Cross product: T_theta x T_axial points OUTWARD
          var nx = (tThY * tAxZ - tThZ * tAxY) * sign;
          var ny = (tThZ * tAxX - tThX * tAxZ) * sign;
          var nz = (tThX * tAxY - tThY * tAxX) * sign;
          var nLen = Math.hypot(nx, ny, nz) || 1;

          idx = (i * cupSegs + j) * 3;
          gridNorm[idx] = nx / nLen;
          gridNorm[idx + 1] = ny / nLen;
          gridNorm[idx + 2] = nz / nLen;
        }
      }

      var indices = [];
      for (i = 0; i < nSt - 1; i++) {
        for (j = 0; j < cupSegs; j++) {
          var jNext = (j + 1) % cupSegs;
          var a = i * cupSegs + j;
          var b = i * cupSegs + jNext;
          var c = (i + 1) * cupSegs + jNext;
          var d = (i + 1) * cupSegs + j;
          if (isOuter) {
            indices.push(a, b, c, a, c, d);
          } else {
            indices.push(a, c, b, a, d, c);
          }
        }
      }

      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(gridPos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(gridNorm, 3));
      g.setIndex(indices);
      return g;
    }

    cupGeos.push(buildLoftedSurface(true));
    cupGeos.push(buildLoftedSurface(false));

    // Circular rear diaphragm web connecting cup wall (R = 2.86) to thick boss (R = 2.15)
    var diaphragmProfile = [
      { r: 2.855, x: 1.54 },
      { r: 2.855, x: 1.60 },
      { r: 2.810, x: 1.63 },
      { r: R_FS_BOSS_OUT, x: 1.63 },
      { r: R_FS_BOSS_OUT, x: 1.49 },
      { r: 2.680, x: 1.49 },
      { r: 2.680, x: 1.54 }
    ];
    cupGeos.push(createRevolvedProfileGeometry(diaphragmProfile, cupSegs, 0));

    group.add(enableShadows(new THREE.Mesh(
      mergeBufferGeometries(cupGeos),
      MAT.flexCup
    )));

    // --- C. Thick Rear Mounting Boss with 12 Real Bolt Holes + 2 Dowel Holes ---
    // Spans x in [+1.44, +1.85], perfectly circular, mates flush with Output Flange
    var bossShape = createCircleShape(R_FS_BOSS_OUT, 64);
    bossShape.holes.push(createCircleHole(0, 0, R_FS_BOSS_IN, 36));

    // 12 bolt holes at R = 1.62 (angles 0, 30, 60, ...)
    for (var fb = 0; fb < 12; fb++) {
      var fbTh = (fb / 12) * TWO_PI;
      bossShape.holes.push(createCircleHole(
        R_BC_FS * Math.cos(fbTh),
        R_BC_FS * Math.sin(fbTh),
        0.115,
        10
      ));
    }
    // 2 precision alignment dowel holes at 15 deg and 195 deg
    var dowelAngles = [(0.5 / 12) * TWO_PI, (6.5 / 12) * TWO_PI];
    for (var fd = 0; fd < 2; fd++) {
      bossShape.holes.push(createCircleHole(
        R_BC_FS * Math.cos(dowelAngles[fd]),
        R_BC_FS * Math.sin(dowelAngles[fd]),
        0.088,
        10
      ));
    }

    group.add(enableShadows(new THREE.Mesh(
      extrudeAlongX(bossShape, 1.44, 0.41, { bevelEnabled: false }),
      MAT.flexBoss
    )));

    // Internal machined preload backing plate & outer boss fillet collar inside/outside cup
    var bossCollarProfile = [
      { r: R_FS_BOSS_OUT - 0.04, x: 1.85 },
      { r: R_FS_BOSS_OUT, x: 1.82 },
      { r: R_FS_BOSS_OUT, x: 1.62 },
      { r: R_FS_BOSS_OUT + 0.08, x: 1.62 },
      { r: R_FS_BOSS_OUT + 0.08, x: 1.49 },
      { r: R_FS_BOSS_OUT, x: 1.44 },
      { r: R_FS_BOSS_OUT - 0.04, x: 1.44 },
      { r: R_FS_BOSS_OUT - 0.04, x: 1.85 }
    ];
    group.add(enableShadows(new THREE.Mesh(
      createRevolvedProfileGeometry(bossCollarProfile, 64, 0),
      MAT.flexCup
    )));

    // Internal stepped clamping washer visible inside the open cup cavity (x in [1.39, 1.44])
    var innerWasherShape = createCircleShape(2.04, 56);
    innerWasherShape.holes.push(createCircleHole(0, 0, 1.18, 36));
    for (var wb = 0; wb < 12; wb++) {
      var wbTh = (wb / 12) * TWO_PI;
      innerWasherShape.holes.push(createCircleHole(
        R_BC_FS * Math.cos(wbTh),
        R_BC_FS * Math.sin(wbTh),
        0.115,
        10
      ));
    }
    group.add(enableShadows(new THREE.Mesh(
      extrudeAlongX(innerWasherShape, 1.39, 0.05, { bevelEnabled: false }),
      MAT.flexTeeth
    )));

    return group;
  }

  // ---------------------------------------------------------------------------
  // 4. CIRCSPLINE: Rigid Circular Spline Internal Gear Ring (52 Real Teeth)
  //    & Stepped Precision Mounting Housing
  // Assembled X in [-1.85, +0.25], OD = 9.56 (R = 4.78)
  // ---------------------------------------------------------------------------
  function buildCircularSpline() {
    var group = new THREE.Group();
    group.name = 'Circular_Spline_Internal_Gear';

    // Helper to add the 12 outer frame mounting holes (R = 4.48, angles 0, 30, ...)
    function addFrameHoles(shape) {
      for (var i = 0; i < 12; i++) {
        var th = (i / 12) * TWO_PI;
        shape.holes.push(createCircleHole(
          R_BC_FRAME * Math.cos(th),
          R_BC_FRAME * Math.sin(th),
          0.125,
          10
        ));
      }
    }

    // Helper to add the 12 grease-cover tapped holes (R = 4.06, angles 15, 45, ...)
    function addCoverHoles(shape) {
      for (var i = 0; i < 12; i++) {
        var th = ((i + 0.5) / 12) * TWO_PI;
        shape.holes.push(createCircleHole(
          R_BC_COVER * Math.cos(th),
          R_BC_COVER * Math.sin(th),
          0.098,
          10
        ));
      }
    }

    // --- A. Core 52-Tooth Internal Gear Ring: x in [-1.36, -0.24] ---
    // Tooth SPACE centered at theta = 0 (+Y) and theta = PI (-Y) to mesh with Flexspline!
    var coreShape = createCircleShape(R_CS_MID, 72);
    var dTheta = TWO_PI / Z_CIRC;

    // 6-point internal tooth profile walked CW (decreasing theta) so it is a valid hole
    var intProf = [
      [ 0.315, R_CIRC_ROOT],
      [ 0.230, R_CIRC_PITCH],
      [ 0.145, R_CIRC_TIP],
      [-0.145, R_CIRC_TIP],
      [-0.230, R_CIRC_PITCH],
      [-0.315, R_CIRC_ROOT]
    ];

    var intGearHole = new THREE.Path();
    var firstInt = true;
    for (var ck = Z_CIRC - 1; ck >= 0; ck--) {
      var thCenter = (ck + 0.5) * dTheta;
      for (var cp = 0; cp < intProf.length; cp++) {
        var th = thCenter + intProf[cp][0] * dTheta;
        var rad = intProf[cp][1];
        var sx = -rad * Math.sin(th);
        var sy = rad * Math.cos(th);
        if (firstInt) {
          intGearHole.moveTo(sx, sy);
          firstInt = false;
        } else {
          intGearHole.lineTo(sx, sy);
        }
      }
    }
    intGearHole.closePath();
    coreShape.holes.push(intGearHole);
    addFrameHoles(coreShape);

    group.add(enableShadows(new THREE.Mesh(
      extrudeAlongX(coreShape, -1.36, 1.12, { bevelEnabled: false }),
      MAT.circTeeth
    )));

    // Darker slate-blue recessed mid-barrel outer sleeve wrapping the gear core
    var midSleeveProfile = [
      { r: R_CS_MID - 0.02, x: -1.36 },
      { r: R_CS_MID + 0.008, x: -1.34 },
      { r: R_CS_MID + 0.008, x: -0.26 },
      { r: R_CS_MID - 0.02, x: -0.24 },
      { r: R_CS_MID - 0.05, x: -0.24 },
      { r: R_CS_MID - 0.05, x: -1.36 }
    ];
    group.add(enableShadows(new THREE.Mesh(
      createRevolvedProfileGeometry(midSleeveProfile, 72, 0),
      MAT.circGroove
    )));

    // --- B. Front Housing Flange with Cover Pilot Rabbet: x in [-1.85, -1.68] ---
    var frontFlangeShape = createCircleShape(R_CS_OUT, 72);
    frontFlangeShape.holes.push(createCircleHole(0, 0, R_CS_RABBET, 64));
    addFrameHoles(frontFlangeShape);
    addCoverHoles(frontFlangeShape);
    group.add(enableShadows(new THREE.Mesh(
      extrudeAlongX(frontFlangeShape, -1.85, 0.17, { bevelEnabled: false }),
      MAT.circBody
    )));

    // --- C. Front Grease-Gallery Ring: x in [-1.68, -1.36] ---
    var frontGalleryShape = createCircleShape(R_CS_OUT, 72);
    frontGalleryShape.holes.push(createCircleHole(0, 0, R_CS_GALLERY, 64));
    addFrameHoles(frontGalleryShape);
    addCoverHoles(frontGalleryShape);
    group.add(enableShadows(new THREE.Mesh(
      extrudeAlongX(frontGalleryShape, -1.68, 0.32, { bevelEnabled: false }),
      MAT.circBody
    )));

    // --- D. Rear Housing Mounting Flange & Rear Pilot Step: x in [-0.24, +0.25] ---
    var rearMainShape = createCircleShape(R_CS_OUT, 72);
    rearMainShape.holes.push(createCircleHole(0, 0, R_CS_GALLERY, 64));
    addFrameHoles(rearMainShape);
    group.add(enableShadows(new THREE.Mesh(
      extrudeAlongX(rearMainShape, -0.24, 0.34, { bevelEnabled: false }),
      MAT.circBody
    )));

    var rearPilotShape = createCircleShape(R_CS_OUT, 72);
    rearPilotShape.holes.push(createCircleHole(0, 0, 3.58, 64));
    addFrameHoles(rearPilotShape);
    group.add(enableShadows(new THREE.Mesh(
      extrudeAlongX(rearPilotShape, 0.10, 0.15, { bevelEnabled: false }),
      MAT.circMachined
    )));

    // --- E. Machined Precision Chamfer Rings & Face Accent Lands ---
    var accentGeos = [];
    // Front outer bevel rim + machined O-ring landing face on -X side
    accentGeos.push(createRevolvedProfileGeometry([
      { r: R_CS_OUT - 0.07, x: -1.86 },
      { r: R_CS_OUT, x: -1.82 },
      { r: R_CS_OUT, x: -1.36 },
      { r: R_CS_OUT - 0.05, x: -1.36 },
      { r: R_CS_OUT - 0.05, x: -1.84 },
      { r: R_CS_OUT - 0.09, x: -1.86 }
    ], 72, 0));

    // Rear outer bevel rim on +X side
    accentGeos.push(createRevolvedProfileGeometry([
      { r: R_CS_OUT - 0.05, x: -0.24 },
      { r: R_CS_OUT, x: -0.24 },
      { r: R_CS_OUT, x: 0.21 },
      { r: R_CS_OUT - 0.07, x: 0.255 },
      { r: R_CS_OUT - 0.09, x: 0.255 },
      { r: R_CS_OUT - 0.05, x: 0.22 }
    ], 72, 0));

    // Bright machined O-ring seating land ring on -X face (between rabbet and cover holes)
    accentGeos.push(createRevolvedProfileGeometry([
      { r: R_CS_RABBET, x: -1.855 },
      { r: R_CS_RABBET + 0.24, x: -1.855 },
      { r: R_CS_RABBET + 0.24, x: -1.845 },
      { r: R_CS_RABBET, x: -1.845 }
    ], 64, 0));

    group.add(enableShadows(new THREE.Mesh(
      mergeBufferGeometries(accentGeos),
      MAT.circMachined
    )));

    // --- F. 12 Steel Counterbore Bushing Collars on +X & -X Faces + Top Grease Port ---
    var collarGeo = createRevolvedProfileGeometry([
      { r: 0.130, x: -0.015 },
      { r: 0.185, x: -0.015 },
      { r: 0.185, x:  0.015 },
      { r: 0.130, x:  0.015 }
    ], 14, 0);

    var collarItems = [];
    for (var ci = 0; ci < 12; ci++) {
      var cth = (ci / 12) * TWO_PI;
      var cy = R_BC_FRAME * Math.cos(cth);
      var cz = R_BC_FRAME * Math.sin(cth);
      collarItems.push({ x: -1.855, y: cy, z: cz });
      collarItems.push({ x:  0.255, y: cy, z: cz });
    }
    group.add(buildInstanced(collarGeo, MAT.circMachined, collarItems));

    // Radial top (+Y) grease inspection/bleed port boss & brass hex plug on outer rim
    var portBoss = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.28, 0.16, 16),
      MAT.circMachined
    ));
    portBoss.position.set(-0.80, R_CS_MID + 0.08, 0);
    group.add(portBoss);

    var portPlug = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.11, 6),
      MAT.brassPlug
    ));
    portPlug.position.set(-0.80, R_CS_MID + 0.19, 0);
    group.add(portPlug);

    return group;
  }

  // ---------------------------------------------------------------------------
  // 5. OUTPUT: Precision Machined Output Flange + Pilot Hub + Fasteners & Dowels
  // Assembled X in [+1.54, +3.38], mates flush with Flexspline boss at x = +1.86
  // ---------------------------------------------------------------------------
  function buildOutputFlange() {
    var group = new THREE.Group();
    group.name = 'Output_Flange_Assembly';

    var dowelAngles = [(0.5 / 12) * TWO_PI, (6.5 / 12) * TWO_PI];

    // Helper to add the 12 flexspline bolt clearance holes & 2 dowel holes at R_BC_FS
    function addInnerBoltHoles(shape) {
      for (var i = 0; i < 12; i++) {
        var th = (i / 12) * TWO_PI;
        shape.holes.push(createCircleHole(
          R_BC_FS * Math.cos(th),
          R_BC_FS * Math.sin(th),
          0.115,
          10
        ));
      }
      for (var d = 0; d < 2; d++) {
        shape.holes.push(createCircleHole(
          R_BC_FS * Math.cos(dowelAngles[d]),
          R_BC_FS * Math.sin(dowelAngles[d]),
          0.088,
          10
        ));
      }
    }

    // Helper to add the 12 outer load-mounting holes & 2 outer dowel holes at R_BC_LOAD
    function addOuterLoadHoles(shape) {
      for (var i = 0; i < 12; i++) {
        var th = (i / 12) * TWO_PI;
        shape.holes.push(createCircleHole(
          R_BC_LOAD * Math.cos(th),
          R_BC_LOAD * Math.sin(th),
          0.138,
          10
        ));
      }
      for (var d = 0; d < 2; d++) {
        shape.holes.push(createCircleHole(
          R_BC_LOAD * Math.cos(dowelAngles[d]),
          R_BC_LOAD * Math.sin(dowelAngles[d]),
          0.092,
          10
        ));
      }
    }

    // --- A. Inner Flexspline-Mating Hub Collar: x in [+1.86, +2.24], R = 2.24 ---
    var innerHubShape = createCircleShape(2.24, 64);
    innerHubShape.holes.push(createCircleHole(0, 0, 0.56, 32));
    addInnerBoltHoles(innerHubShape);
    group.add(enableShadows(new THREE.Mesh(
      extrudeAlongX(innerHubShape, 1.86, 0.38, { bevelEnabled: false }),
      MAT.outStep
    )));

    // --- B. Rear Milled Flange Layer with 6 Weight-Reduction Pockets: x in [+2.24, +2.50] ---
    var rearFlangeShape = createCircleShape(R_OUT_FLANGE, 72);
    rearFlangeShape.holes.push(createCircleHole(0, 0, 0.56, 32));
    addInnerBoltHoles(rearFlangeShape);
    addOuterLoadHoles(rearFlangeShape);

    // 6 circular milled lightening pockets at R = 2.95 (angles 30, 90, 150, 210, 270, 330)
    for (var pk = 0; pk < 6; pk++) {
      var pth = ((pk * 2 + 1) / 12) * TWO_PI;
      rearFlangeShape.holes.push(createCircleHole(
        2.95 * Math.cos(pth),
        2.95 * Math.sin(pth),
        0.34,
        18
      ));
    }
    group.add(enableShadows(new THREE.Mesh(
      extrudeAlongX(rearFlangeShape, 2.24, 0.26, { bevelEnabled: false }),
      MAT.outAlum
    )));

    // Matte pocket floor ring visible at bottom of the 6 lightening pockets
    var pocketFloorProfile = [
      { r: 2.55, x: 2.48 },
      { r: 3.35, x: 2.48 },
      { r: 3.35, x: 2.51 },
      { r: 2.55, x: 2.51 }
    ];
    group.add(enableShadows(new THREE.Mesh(
      createRevolvedProfileGeometry(pocketFloorProfile, 64, 0),
      MAT.outPocket
    )));

    // --- C. Front Solid Output Flange Plate: x in [+2.50, +2.92], R = 4.30 ---
    var frontFlangeShape = createCircleShape(R_OUT_FLANGE, 72);
    frontFlangeShape.holes.push(createCircleHole(0, 0, 0.56, 32));
    addInnerBoltHoles(frontFlangeShape);
    addOuterLoadHoles(frontFlangeShape);
    group.add(enableShadows(new THREE.Mesh(
      extrudeAlongX(frontFlangeShape, 2.50, 0.42, { bevelEnabled: false }),
      MAT.outAlum
    )));

    // --- D. Precision Centering Pilot Spigot (-X) & Stepped Front Register Collar (+X) ---
    var pilotGeos = [];
    // Rear pilot spigot fitting cleanly inside Flexspline boss bore (R = 0.84 < 0.85)
    pilotGeos.push(createRevolvedProfileGeometry([
      { r: 0.78, x: 1.62 },
      { r: 0.84, x: 1.66 },
      { r: 0.84, x: 1.86 },
      { r: 0.56, x: 1.86 },
      { r: 0.56, x: 1.65 },
      { r: 0.60, x: 1.62 }
    ], 56, 0));

    // Outer beveled flange perimeter accent rim (x in [2.24, 2.92])
    pilotGeos.push(createRevolvedProfileGeometry([
      { r: R_OUT_FLANGE - 0.06, x: 2.23 },
      { r: R_OUT_FLANGE + 0.005, x: 2.27 },
      { r: R_OUT_FLANGE + 0.005, x: 2.88 },
      { r: R_OUT_FLANGE - 0.06, x: 2.93 },
      { r: R_OUT_FLANGE - 0.12, x: 2.93 },
      { r: R_OUT_FLANGE - 0.12, x: 2.23 }
    ], 72, 0));

    // Front stepped output pilot register boss (x in [2.92, 3.38])
    // Leaves counterbore space at R = 1.62 (recessed annular pocket R in [1.18, 2.04])
    pilotGeos.push(createRevolvedProfileGeometry([
      { r: 2.56, x: 2.92 },
      { r: 2.56, x: 3.33 },
      { r: 2.50, x: 3.38 },
      { r: 2.12, x: 3.38 },
      { r: 2.06, x: 3.33 },
      { r: 2.06, x: 2.92 }
    ], 64, 0));

    // Inner central raised centering ring around hollow bore (x in [2.92, 3.24])
    pilotGeos.push(createRevolvedProfileGeometry([
      { r: 1.16, x: 2.92 },
      { r: 1.16, x: 3.20 },
      { r: 1.12, x: 3.24 },
      { r: 0.62, x: 3.24 },
      { r: 0.56, x: 3.19 },
      { r: 0.56, x: 2.92 }
    ], 48, 0));

    group.add(enableShadows(new THREE.Mesh(
      mergeBufferGeometries(pilotGeos),
      MAT.outStep
    )));

    // --- E. 12 Outer Load-Hole Chamfered Steel Bushings + 2 Hardened Dowel Pins ---
    var loadRingGeo = createRevolvedProfileGeometry([
      { r: 0.142, x: -0.015 },
      { r: 0.205, x: -0.015 },
      { r: 0.205, x:  0.015 },
      { r: 0.142, x:  0.015 }
    ], 14, 0);
    var loadRings = [];
    for (var li = 0; li < 12; li++) {
      var lth = (li / 12) * TWO_PI;
      loadRings.push({
        x: 2.925,
        y: R_BC_LOAD * Math.cos(lth),
        z: R_BC_LOAD * Math.sin(lth)
      });
    }
    group.add(buildInstanced(loadRingGeo, MAT.dowelBright, loadRings));

    // 2 precision ground steel dowel pins engaging Flexspline boss dowel holes
    var dowelGeo = createXCylinder(0.082, 0.082, 0.54, 14);
    var dowelItems = [];
    for (var di = 0; di < 2; di++) {
      dowelItems.push({
        x: 1.85,
        y: R_BC_FS * Math.cos(dowelAngles[di]),
        z: R_BC_FS * Math.sin(dowelAngles[di])
      });
    }
    group.add(buildInstanced(dowelGeo, MAT.dowelBright, dowelItems));

    // --- F. 12 Socket Head Cap Screws (back out smoothly toward +X during explode) ---
    var boltItems = [];
    for (var bi = 0; bi < 12; bi++) {
      var bth = (bi / 12) * TWO_PI;
      boltItems.push({
        x: 2.92,
        y: R_BC_FS * Math.cos(bth),
        z: R_BC_FS * Math.sin(bth),
        rx: bth
      });
    }
    var outputBoltsGrp = buildSocketCapScrews(boltItems, {
      headR: 0.165,
      headL: 0.20,
      shankR: 0.102,
      shankL: 1.38, // Reaches x = 1.54 inside Flexspline boss bolt holes
      headDir: 1
    });
    group.add(outputBoltsGrp);

    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      outputBoltsGrp.position.x = 0.52 * u;
    };

    return group;
  }

  // ---------------------------------------------------------------------------
  // 6A. SEAL PART 1: Input Rotary Lip Oil Seal + Garter Spring + Retaining Circlip
  // Assembled X in [-2.78, -2.26], rides on Wavegen journal R = 1.12 inside cover bore R = 1.66
  // ---------------------------------------------------------------------------
  function buildRotaryOilSeal() {
    var group = new THREE.Group();
    group.name = 'Input_Rotary_Lip_Oil_Seal';

    // --- A. Stamped Steel Outer Reinforcement Shell: x in [-2.74, -2.28] ---
    var shellProfile = [
      { r: 1.62, x: -2.74 },
      { r: 1.65, x: -2.71 },
      { r: 1.65, x: -2.31 },
      { r: 1.62, x: -2.28 },
      { r: 1.59, x: -2.28 },
      { r: 1.59, x: -2.68 },
      { r: 1.32, x: -2.68 },
      { r: 1.32, x: -2.74 }
    ];
    group.add(enableShadows(new THREE.Mesh(
      createRevolvedProfileGeometry(shellProfile, 56, 0),
      MAT.sealShell
    )));

    // --- B. Molded Elastomer Dual-Lip Sealing Body ---
    // Main spring-loaded lip at +X (R = 1.13, clears wavegen journal 1.12 by 0.01)
    // Secondary dust-exclusion lip at -X (R = 1.14)
    var rubberProfile = [
      { r: 1.59, x: -2.68 },
      { r: 1.59, x: -2.28 },
      { r: 1.52, x: -2.28 },
      { r: 1.44, x: -2.44 },
      { r: 1.32, x: -2.44 }, // Garter spring cavity wall
      { r: 1.29, x: -2.33 },
      { r: 1.21, x: -2.29 },
      { r: 1.13, x: -2.36 }, // Primary sealing lip apex
      { r: 1.23, x: -2.51 },
      { r: 1.23, x: -2.60 },
      { r: 1.14, x: -2.70 }, // Secondary dust wiper lip apex
      { r: 1.20, x: -2.73 },
      { r: 1.32, x: -2.68 }
    ];
    group.add(enableShadows(new THREE.Mesh(
      createRevolvedProfileGeometry(rubberProfile, 56, 0, 0.88),
      MAT.sealRubber
    )));

    // Subtle highlighted seal-lip contact bevel ring
    var lipTrimProfile = [
      { r: 1.25, x: -2.745 },
      { r: 1.56, x: -2.745 },
      { r: 1.56, x: -2.735 },
      { r: 1.25, x: -2.735 }
    ];
    group.add(enableShadows(new THREE.Mesh(
      createRevolvedProfileGeometry(lipTrimProfile, 56, 0),
      MAT.sealLip
    )));

    // --- C. Helical Metallic Garter Spring (separates +X slightly on explode) ---
    var springGrp = new THREE.Group();
    var rSpring = 1.24;
    var xSpring = -2.38;

    var springCoreGeo = new THREE.TorusGeometry(rSpring, 0.028, 10, 56);
    springCoreGeo.rotateY(HALF_PI);
    var springCore = enableShadows(new THREE.Mesh(springCoreGeo, MAT.garterSpring));
    springCore.position.x = xSpring;
    springGrp.add(springCore);

    // 40 micro coil wraps around the garter spring ring for authentic helical look
    var coilGeo = new THREE.TorusGeometry(0.036, 0.011, 6, 10);
    var coilItems = [];
    var nCoils = 40;
    for (var ci = 0; ci < nCoils; ci++) {
      var cth = (ci / nCoils) * TWO_PI;
      coilItems.push({
        x: xSpring,
        y: rSpring * Math.cos(cth),
        z: rSpring * Math.sin(cth),
        rx: cth
      });
    }
    springGrp.add(buildInstanced(coilGeo, MAT.garterSpring, coilItems));
    group.add(springGrp);

    // --- D. Internal Retaining Snap Ring / Circlip (separates -X on explode) ---
    var circlipGrp = new THREE.Group();
    var rClipOut = 1.65;
    var rClipIn = 1.49;
    var gapHalf = 0.24; // Opening gap centered at +Y (theta = 0)
    var clipSegs = 44;

    var clipShape = new THREE.Shape();
    // Outer arc CCW from +gapHalf to 2PI - gapHalf
    for (var co = 0; co <= clipSegs; co++) {
      var oth = gapHalf + (co / clipSegs) * (TWO_PI - 2 * gapHalf);
      var ox = -rClipOut * Math.sin(oth);
      var oy = rClipOut * Math.cos(oth);
      if (co === 0) clipShape.moveTo(ox, oy);
      else clipShape.lineTo(ox, oy);
    }
    // Right plier ear inward lug
    var thRight = TWO_PI - gapHalf;
    var thRightIn = TWO_PI - gapHalf - 0.16;
    clipShape.lineTo(-1.33 * Math.sin(thRight), 1.33 * Math.cos(thRight));
    clipShape.lineTo(-1.33 * Math.sin(thRightIn), 1.33 * Math.cos(thRightIn));

    // Inner arc CW back from thRightIn to gapHalf + 0.16
    var thLeftIn = gapHalf + 0.16;
    for (var cj = 0; cj <= clipSegs; cj++) {
      var ith = thRightIn - (cj / clipSegs) * (thRightIn - thLeftIn);
      clipShape.lineTo(-rClipIn * Math.sin(ith), rClipIn * Math.cos(ith));
    }
    // Left plier ear inward lug
    clipShape.lineTo(-1.33 * Math.sin(thLeftIn), 1.33 * Math.cos(thLeftIn));
    clipShape.lineTo(-1.33 * Math.sin(gapHalf), 1.33 * Math.cos(gapHalf));
    clipShape.closePath();

    // Two circlip-plier pin holes in the ear lugs
    var earR = 1.44;
    var earTh1 = gapHalf + 0.08;
    var earTh2 = TWO_PI - gapHalf - 0.08;
    clipShape.holes.push(createCircleHole(earR * Math.cos(earTh1), earR * Math.sin(earTh1), 0.042, 10));
    clipShape.holes.push(createCircleHole(earR * Math.cos(earTh2), earR * Math.sin(earTh2), 0.042, 10));

    circlipGrp.add(enableShadows(new THREE.Mesh(
      extrudeAlongX(clipShape, -2.78, 0.036, { bevelEnabled: false }),
      MAT.circlipSteel
    )));
    group.add(circlipGrp);

    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      circlipGrp.position.x = -0.42 * u;
      springGrp.position.x  =  0.32 * u;
    };

    return group;
  }

  // ---------------------------------------------------------------------------
  // 6B. SEAL PART 2: Machined Grease Cavity Cover + Radial Ribs + Brass Grease
  //     Plugs + 12 Cover Cap Screws + Static Viton Housing O-Ring
  // Assembled X in [-2.78, -1.68], mates flush to Circular Spline at x = -1.86
  // ---------------------------------------------------------------------------
  function buildGreaseCavityCover() {
    var group = new THREE.Group();
    group.name = 'Grease_Cavity_End_Cover';

    function addCoverBoltHoles(shape) {
      for (var i = 0; i < 12; i++) {
        var th = ((i + 0.5) / 12) * TWO_PI;
        shape.holes.push(createCircleHole(
          R_BC_COVER * Math.cos(th),
          R_BC_COVER * Math.sin(th),
          0.102,
          10
        ));
      }
    }

    // --- A. Main Front Cover Plate: x in [-2.36, -2.20], R_in = 1.66, R_out = 4.24 ---
    var frontPlateShape = createCircleShape(R_COVER_OUT, 72);
    frontPlateShape.holes.push(createCircleHole(0, 0, 1.66, 56));
    addCoverBoltHoles(frontPlateShape);
    group.add(enableShadows(new THREE.Mesh(
      extrudeAlongX(frontPlateShape, -2.36, 0.16, { bevelEnabled: false }),
      MAT.coverBody
    )));

    // --- B. Rear Recessed Grease Chamber Wall: x in [-2.20, -1.86], R_in = 3.40, R_out = 4.24 ---
    // Carved cavity (R = 3.40) provides generous grease chamber around Wavegen cam
    var chamberWallShape = createCircleShape(R_COVER_OUT, 72);
    chamberWallShape.holes.push(createCircleHole(0, 0, 3.40, 64));
    addCoverBoltHoles(chamberWallShape);
    group.add(enableShadows(new THREE.Mesh(
      extrudeAlongX(chamberWallShape, -2.20, 0.34, { bevelEnabled: false }),
      MAT.coverBody
    )));

    // --- C. Central Oil-Seal Housing Boss + Outer Bevel Rim + Rear Pilot Spigot ---
    var coverMachGeos = [];
    // Central seal housing boss (x in [-2.78, -2.36], R_in = 1.66, R_out = 2.16)
    coverMachGeos.push(createRevolvedProfileGeometry([
      { r: 1.70, x: -2.78 },
      { r: 2.10, x: -2.78 },
      { r: 2.16, x: -2.72 },
      { r: 2.16, x: -2.36 },
      { r: 1.66, x: -2.36 },
      { r: 1.66, x: -2.74 }
    ], 60, 0));

    // Outer chamfered flange ring around cover edge (x in [-2.38, -1.86])
    coverMachGeos.push(createRevolvedProfileGeometry([
      { r: R_COVER_OUT - 0.06, x: -2.38 },
      { r: R_COVER_OUT + 0.005, x: -2.33 },
      { r: R_COVER_OUT + 0.005, x: -1.87 },
      { r: R_COVER_OUT - 0.05, x: -1.86 },
      { r: R_COVER_OUT - 0.09, x: -1.86 },
      { r: R_COVER_OUT - 0.09, x: -2.36 }
    ], 72, 0));

    // Rear precision pilot spigot engaging Circular Spline rabbet (R = 3.67 < 3.68)
    coverMachGeos.push(createRevolvedProfileGeometry([
      { r: 3.67, x: -1.86 },
      { r: 3.67, x: -1.72 },
      { r: 3.63, x: -1.69 },
      { r: 3.42, x: -1.69 },
      { r: 3.40, x: -1.72 },
      { r: 3.40, x: -1.86 }
    ], 64, 0));

    // Inner decorative machined rib-anchor ring on -X cover face
    coverMachGeos.push(createRevolvedProfileGeometry([
      { r: 3.66, x: -2.41 },
      { r: 3.80, x: -2.41 },
      { r: 3.82, x: -2.36 },
      { r: 3.64, x: -2.36 }
    ], 64, 0));

    group.add(enableShadows(new THREE.Mesh(
      mergeBufferGeometries(coverMachGeos),
      MAT.coverFace
    )));

    // --- D. 6 Radial Machined Stiffening / Cooling Ribs (InstancedMesh) ---
    // Positioned at 30, 90, 150, 210, 270, 330 deg — completely clear of bolts & grease plugs
    var ribShape = new THREE.Shape();
    ribShape.moveTo(-2.36, 2.13);
    ribShape.lineTo(-2.65, 2.13);
    ribShape.lineTo(-2.54, 3.66);
    ribShape.lineTo(-2.36, 3.66);
    ribShape.closePath();

    var ribGeo = new THREE.ExtrudeGeometry(ribShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.012,
      bevelSegments: 1,
      curveSegments: 2
    });
    ribGeo.translate(0, 0, -0.07);

    var ribItems = [];
    for (var ri = 0; ri < 6; ri++) {
      ribItems.push({ x: 0, y: 0, z: 0, rx: ((ri * 2 + 1) / 12) * TWO_PI });
    }
    group.add(buildInstanced(ribGeo, MAT.coverFace, ribItems));

    // --- E. Two Brass Grease Fill & Purge Hex Plugs with Copper Crush Washers ---
    // Mounted at +Y (0 deg) and -Y (180 deg) at R = 2.94 on the -X cover face
    var plugBossGeo = createXCylinder(0.32, 0.35, 0.09, 20);
    var washerGeo = createXCylinder(0.25, 0.25, 0.032, 20);
    var plugHexGeo = createXCylinder(0.21, 0.21, 0.13, 6);
    var plugSockGeo = createXCylinder(0.105, 0.105, 0.024, 6);

    var plugY = 2.94;
    var plugBosses = [
      { x: -2.405, y:  plugY, z: 0 },
      { x: -2.405, y: -plugY, z: 0 }
    ];
    var washers = [
      { x: -2.465, y:  plugY, z: 0 },
      { x: -2.465, y: -plugY, z: 0 }
    ];
    var plugs = [
      { x: -2.545, y:  plugY, z: 0 },
      { x: -2.545, y: -plugY, z: 0 }
    ];
    var plugSocks = [
      { x: -2.605, y:  plugY, z: 0 },
      { x: -2.605, y: -plugY, z: 0 }
    ];
    group.add(buildInstanced(plugBossGeo, MAT.coverFace, plugBosses));
    group.add(buildInstanced(washerGeo, MAT.copperWasher, washers));
    group.add(buildInstanced(plugHexGeo, MAT.brassPlug, plugs));
    group.add(buildInstanced(plugSockGeo, MAT.boltSocket, plugSocks));

    // --- F. 12 Perimeter Cover Socket Head Cap Screws (back out -X on explode) ---
    var coverBoltItems = [];
    for (var cb = 0; cb < 12; cb++) {
      var cbTh = ((cb + 0.5) / 12) * TWO_PI;
      coverBoltItems.push({
        x: -2.36,
        y: R_BC_COVER * Math.cos(cbTh),
        z: R_BC_COVER * Math.sin(cbTh),
        rx: cbTh
      });
    }
    var coverBoltsGrp = buildSocketCapScrews(coverBoltItems, {
      headR: 0.148,
      headL: 0.17,
      shankR: 0.088,
      shankL: 0.84, // Reaches x = -1.52 cleanly inside Circular Spline cover holes
      headDir: -1
    });
    group.add(coverBoltsGrp);

    // --- G. Static Viton Housing Face O-Ring (floats +X on explode to reveal seal) ---
    var oringGrp = new THREE.Group();
    var oringGeo = new THREE.TorusGeometry(R_ORING, 0.044, 12, 64);
    oringGeo.rotateY(HALF_PI);
    var oringMesh = enableShadows(new THREE.Mesh(oringGeo, MAT.oringViton));
    oringMesh.position.x = -1.855;
    oringGrp.add(oringMesh);
    group.add(oringGrp);

    group.userData.onExplode = function (t) {
      var u = clampExplode(t);
      coverBoltsGrp.position.x = -0.45 * u;
      oringGrp.position.x      =  0.40 * u;
    };

    return group;
  }

  // ---------------------------------------------------------------------------
  // Assemble All Independently Movable Harmonic Drive Sub-Assemblies Along X
  // Allowed IDs ONLY: 'wavegen', 'flexbearing', 'flexspline', 'circspline', 'output', 'seal'
  // Assembled X: [-3.40, +3.38] | Exploded X: [-10.83, +10.78] (centered at 0)
  // ---------------------------------------------------------------------------
  var parts = [];

  // 1. Oil Seal & Grease Cavity Cover (Input -X Closure, 2 layered 'seal' entries)
  parts.push({
    id: 'seal',
    obj: buildRotaryOilSeal(),
    ex: [-8.05, 0, 0]
  });
  parts.push({
    id: 'seal',
    obj: buildGreaseCavityCover(),
    ex: [-5.95, 0, 0]
  });

  // 2. Elliptical Cam Wave Generator (Input Shaft & Hardened Elliptical Cam)
  parts.push({
    id: 'wavegen',
    obj: buildWaveGenerator(),
    ex: [-2.75, 0, 0]
  });

  // 3. Thin-Wall Elliptical Flexible Ball Bearing (Inner/Outer Races, 24 Balls, Bronze Cage)
  parts.push({
    id: 'flexbearing',
    obj: buildFlexBearing(),
    ex: [-0.35, 0, 0]
  });

  // 4. Rigid Circular Spline (52 Real Internal Gear Teeth + Stepped Mounting Housing)
  parts.push({
    id: 'circspline',
    obj: buildCircularSpline(),
    ex: [2.50, 0, 0]
  });

  // 5. Cup-Type Flexspline (50 Real External Gear Teeth + Elliptical-to-Circular Cup)
  parts.push({
    id: 'flexspline',
    obj: buildFlexspline(),
    ex: [5.50, 0, 0]
  });

  // 6. Precision Machined Output Flange (Mating Pilot Hub, Pockets, Dowels, Cap Screws)
  parts.push({
    id: 'output',
    obj: buildOutputFlange(),
    ex: [7.40, 0, 0]
  });

  return parts;
};
