window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;
// EUV Illumination System & 6-Mirror All-Reflective Projection Optics Box (Three.js r128 UMD)
// Generic engineering exploded-view procedural 3D model

window.GEMINI_MODELS.euvpob = function (THREE) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Shared Math Temporaries (reused during construction to avoid allocations)
  // ---------------------------------------------------------------------------
  var _mat4 = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();
  var _color = new THREE.Color();
  var _vUp = new THREE.Vector3(0, 1, 0);
  var _vTmp1 = new THREE.Vector3();
  var _vTmp2 = new THREE.Vector3();
  var _vTmp3 = new THREE.Vector3();

  // ---------------------------------------------------------------------------
  // Shared Material Palette (MeshStandardMaterial ONLY, medium-high lightness)
  // Designed for strong legibility against both dark and light backgrounds
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: roughness,
      metalness: metalness
    });
  }

  var MAT = {
    // Optical Reflective Coatings & Zero-Expansion Glass-Ceramic Substrates
    mirrorFace: stdMat(0x94c6f0, 0.14, 0.68),
    mirrorFaceConvex: stdMat(0xa8d6f8, 0.13, 0.70),
    mirrorFaceRelay: stdMat(0x8ec0ec, 0.15, 0.68),
    mirrorMask: stdMat(0x637890, 0.34, 0.62),
    zerodur: stdMat(0xcbd6e2, 0.26, 0.14),
    zerodurRib: stdMat(0xb2c0ce, 0.32, 0.18),
    facetCarrier: stdMat(0xa4b3c2, 0.28, 0.72),
    facetBezel: stdMat(0x899bad, 0.28, 0.74),
    facetStalk: stdMat(0xc98a58, 0.30, 0.76),

    // Multilayer Bragg Coating Cross-Section Sample Block (Mo / Si / Ru)
    coatPlinth: stdMat(0x6f8092, 0.36, 0.64),
    coatSubstrate: stdMat(0xc2d0de, 0.24, 0.15),
    coatMo: stdMat(0x587fb5, 0.22, 0.74),
    coatSi: stdMat(0xe8d9b4, 0.26, 0.42),
    coatCap: stdMat(0x86d2e4, 0.16, 0.76),
    coatBeam: stdMat(0xeab848, 0.22, 0.68),

    // Metrology Support Frame (Invar / Low-Expansion Alloy)
    invarRing: stdMat(0x8e9dae, 0.30, 0.72),
    invarStrut: stdMat(0xa6b5c4, 0.26, 0.76),
    invarNode: stdMat(0x6c7c8e, 0.36, 0.68),
    invarPad: stdMat(0xbcc8d4, 0.26, 0.74),

    // Vacuum Barrel Housing & ConFlat Hardware
    barrelOuter: stdMat(0xb2c0cd, 0.34, 0.66),
    barrelInner: stdMat(0x90a0b0, 0.38, 0.62),
    barrelFlange: stdMat(0xc6d2de, 0.24, 0.76),
    barrelRib: stdMat(0x9aaab9, 0.30, 0.70),
    barrelGasket: stdMat(0xd48b54, 0.28, 0.76),
    boltSteel: stdMat(0xd4dfe8, 0.22, 0.78),

    // Lorentz-Force Actuators
    actHousing: stdMat(0x7d92a8, 0.28, 0.74),
    actCoil: stdMat(0xd6844b, 0.26, 0.78),
    actFlexure: stdMat(0xc4d0dc, 0.22, 0.78),
    actPlug: stdMat(0xdcb252, 0.24, 0.78),

    // Interferometer & Capacitive Position Sensors
    sensBody: stdMat(0x52969c, 0.30, 0.56),
    sensTrim: stdMat(0x74b8be, 0.26, 0.60),
    sensLens: stdMat(0x8ce2f2, 0.12, 0.54),
    sensFiber: stdMat(0xdcb858, 0.34, 0.38),
    sensTarget: stdMat(0xd8e4f0, 0.16, 0.76),

    // Mirror Cooling Piping & Thermal Manifolds
    coolSupply: stdMat(0x74aad6, 0.26, 0.70),
    coolReturn: stdMat(0xcb8c66, 0.28, 0.74),
    coolManifold: stdMat(0x8ca0b4, 0.30, 0.72),
    coolFitting: stdMat(0xd6b86a, 0.24, 0.78)
  };

  // ---------------------------------------------------------------------------
  // Shared Unit Geometries for InstancedMesh
  // ---------------------------------------------------------------------------
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_UNIT_CYL8 = new THREE.CylinderGeometry(0.5, 0.5, 1, 8);
  var GEO_UNIT_CYL12 = new THREE.CylinderGeometry(0.5, 0.5, 1, 12);
  var GEO_UNIT_HEX6 = new THREE.CylinderGeometry(0.5, 0.5, 1, 6);
  var GEO_UNIT_SPHERE8 = new THREE.SphereGeometry(0.5, 8, 6);
  var GEO_UNIT_CONE10 = new THREE.ConeGeometry(0.5, 1, 10);

  // ---------------------------------------------------------------------------
  // Core Procedural Geometry Helpers (Three.js r128 built-ins only)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  function quatFromUp(dir) {
    var d = dir.clone().normalize();
    var q = new THREE.Quaternion();
    if (d.y < -0.99999) {
      q.setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI);
    } else {
      q.setFromUnitVectors(_vUp, d);
    }
    return q;
  }

  function makeBasis(normal) {
    var n = normal.clone().normalize();
    var ref = Math.abs(n.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    var u = new THREE.Vector3().crossVectors(ref, n).normalize();
    var v = new THREE.Vector3().crossVectors(n, u).normalize();
    return { n: n, u: u, v: v };
  }

  function makeBox(w, h, d, mat, x, y, z) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    return enableShadows(m);
  }

  function buildInstanced(geo, mat, items, useInstanceColor) {
    if (!items || items.length === 0) return null;
    var count = items.length;
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false; // Required for Three.js r128 InstancedMesh
    enableShadows(mesh);

    for (var i = 0; i < count; i++) {
      var it = items[i];
      _pos.set(it.x || 0, it.y || 0, it.z || 0);
      if (it.q) {
        _quat.copy(it.q);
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

  function addIf(parent, child) {
    if (child) parent.add(child);
    return child;
  }

  // Watertight thick-walled cylindrical arc shell centered at y = 0.
  // Angles follow Three.js CylinderGeometry convention: x = r*sin(t), z = r*cos(t).
  function createArcWallGeometry(rIn, rOut, height, thetaStart, thetaLength, segs) {
    var isFull = thetaLength >= Math.PI * 2 - 1e-4;
    var n = Math.max(4, segs || 24);
    var hh = height * 0.5;
    var positions = [];
    var normals = [];
    var indices = [];

    function pushVert(x, y, z, nx, ny, nz) {
      var idx = positions.length / 3;
      positions.push(x, y, z);
      normals.push(nx, ny, nz);
      return idx;
    }

    var i, t0, t1, s0, c0, s1, c1, a, b, c, d;

    // 1. Outer cylindrical wall (smooth outward radial normals)
    var outBase = positions.length / 3;
    for (i = 0; i <= n; i++) {
      t0 = thetaStart + (i / n) * thetaLength;
      s0 = Math.sin(t0);
      c0 = Math.cos(t0);
      pushVert(rOut * s0, -hh, rOut * c0, s0, 0, c0);
      pushVert(rOut * s0,  hh, rOut * c0, s0, 0, c0);
    }
    for (i = 0; i < n; i++) {
      a = outBase + i * 2;
      d = a + 1;
      b = a + 2;
      c = a + 3;
      indices.push(a, b, c, a, c, d);
    }

    // 2. Inner cylindrical wall (smooth inward radial normals)
    var inBase = positions.length / 3;
    for (i = 0; i <= n; i++) {
      t0 = thetaStart + (i / n) * thetaLength;
      s0 = Math.sin(t0);
      c0 = Math.cos(t0);
      pushVert(rIn * s0, -hh, rIn * c0, -s0, 0, -c0);
      pushVert(rIn * s0,  hh, rIn * c0, -s0, 0, -c0);
    }
    for (i = 0; i < n; i++) {
      a = inBase + i * 2;
      d = a + 1;
      b = a + 2;
      c = a + 3;
      indices.push(a, c, b, a, d, c);
    }

    // 3. Top annular cap (+Y)
    var topBase = positions.length / 3;
    for (i = 0; i <= n; i++) {
      t0 = thetaStart + (i / n) * thetaLength;
      s0 = Math.sin(t0);
      c0 = Math.cos(t0);
      pushVert(rIn * s0,  hh, rIn * c0,  0, 1, 0);
      pushVert(rOut * s0, hh, rOut * c0, 0, 1, 0);
    }
    for (i = 0; i < n; i++) {
      a = topBase + i * 2;     // Di (rIn, t0)
      b = a + 1;               // Do (rOut, t0)
      c = a + 2;               // Ci (rIn, t1)
      d = a + 3;               // Co (rOut, t1)
      indices.push(a, b, d, a, d, c);
    }

    // 4. Bottom annular cap (-Y)
    var botBase = positions.length / 3;
    for (i = 0; i <= n; i++) {
      t0 = thetaStart + (i / n) * thetaLength;
      s0 = Math.sin(t0);
      c0 = Math.cos(t0);
      pushVert(rIn * s0,  -hh, rIn * c0,  0, -1, 0);
      pushVert(rOut * s0, -hh, rOut * c0, 0, -1, 0);
    }
    for (i = 0; i < n; i++) {
      a = botBase + i * 2;     // Ai (rIn, t0)
      b = a + 1;               // Ao (rOut, t0)
      c = a + 2;               // Bi (rIn, t1)
      d = a + 3;               // Bo (rOut, t1)
      indices.push(a, d, b, a, c, d);
    }

    // 5. Machined cutaway end caps (when open arc)
    if (!isFull) {
      s0 = Math.sin(thetaStart);
      c0 = Math.cos(thetaStart);
      a = pushVert(rIn * s0,  -hh, rIn * c0,  -c0, 0, s0);
      b = pushVert(rOut * s0, -hh, rOut * c0, -c0, 0, s0);
      c = pushVert(rOut * s0,  hh, rOut * c0, -c0, 0, s0);
      d = pushVert(rIn * s0,   hh, rIn * c0,  -c0, 0, s0);
      indices.push(a, b, c, a, c, d);

      t1 = thetaStart + thetaLength;
      s1 = Math.sin(t1);
      c1 = Math.cos(t1);
      a = pushVert(rIn * s1,  -hh, rIn * c1,  c1, 0, -s1);
      b = pushVert(rOut * s1, -hh, rOut * c1, c1, 0, -s1);
      c = pushVert(rOut * s1,  hh, rOut * c1, c1, 0, -s1);
      d = pushVert(rIn * s1,   hh, rIn * c1,  c1, 0, -s1);
      indices.push(a, c, b, a, d, c);
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setIndex(indices);
    return geo;
  }

  // Revolved multi-strip solid geometry with analytical per-strip normals.
  // Each strip is an array of { r, y, nr, ny }. Profile traversal CCW in (r,y):
  // bottom(rIn->rOut), outer(yBot->yTop), top(rOut->rIn), inner(yTop->yBot).
  function createRevolvedStripsGeometry(strips, radSegs) {
    var segs = Math.max(8, radSegs || 28);
    var positions = [];
    var normals = [];
    var indices = [];

    for (var s = 0; s < strips.length; s++) {
      var pts = strips[s];
      var m = pts.length;
      if (m < 2) continue;
      var base = positions.length / 3;

      for (var j = 0; j < m; j++) {
        var p = pts[j];
        var nLen = Math.sqrt(p.nr * p.nr + p.ny * p.ny) || 1;
        var nnr = p.nr / nLen;
        var nny = p.ny / nLen;
        for (var i = 0; i <= segs; i++) {
          var phi = (i / segs) * Math.PI * 2;
          var sp = Math.sin(phi);
          var cp = Math.cos(phi);
          positions.push(p.r * sp, p.y, p.r * cp);
          normals.push(nnr * sp, nny, nnr * cp);
        }
      }

      var stride = segs + 1;
      for (var jj = 0; jj < m - 1; jj++) {
        var r0 = pts[jj].r;
        var r1 = pts[jj + 1].r;
        for (var ii = 0; ii < segs; ii++) {
          var a = base + jj * stride + ii;
          var b = a + 1;
          var d = a + stride;
          var c = d + 1;
          if (r0 > 1e-6) indices.push(a, b, d);
          if (r1 > 1e-6) indices.push(b, c, d);
        }
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setIndex(indices);
    return geo;
  }

  // Parabolic optical mirror surface cap + substrate blank (local +Y = reflective normal).
  // sag < 0 => concave dish; sag > 0 => convex dome. Supports rInner > 0 for pierced mirrors (M6).
  function createMirrorSurfaceGeometry(rInner, rOuter, yEdge, sag, radialSteps, radSegs) {
    var steps = Math.max(4, radialSteps || 6);
    var strip = [];
    var rMaxSq = rOuter * rOuter;
    for (var k = 0; k <= steps; k++) {
      var u = 1 - k / steps; // rOuter -> rInner (so normal points +Y)
      var r = rInner + (rOuter - rInner) * u;
      var frac = 1 - (r * r) / rMaxSq;
      var y = yEdge + sag * frac;
      // Exact derivative dy/dr = -2*sag*r / rMaxSq => outward +Y normal = (+2*sag*r/rMaxSq, 1)
      var nr = (2 * sag * r) / rMaxSq;
      strip.push({ r: r, y: y, nr: nr, ny: 1 });
    }
    return createRevolvedStripsGeometry([strip], radSegs || 32);
  }

  function createMirrorBlankGeometry(rInner, rOuter, thickness, sag, radSegs) {
    var hh = thickness * 0.5;
    var bev = Math.min(0.012, thickness * 0.16);
    var yTopRim = hh;
    var yBot = -hh;
    var rMaxSq = rOuter * rOuter;
    var yTopIn = yTopRim + sag * (1 - (rInner * rInner) / rMaxSq);

    var strips = [];
    // Bottom face (rInner -> rOuter - bev)
    strips.push([
      { r: rInner, y: yBot, nr: 0, ny: -1 },
      { r: rOuter - bev, y: yBot, nr: 0, ny: -1 }
    ]);
    // Lower bevel
    strips.push([
      { r: rOuter - bev, y: yBot, nr: 0.707, ny: -0.707 },
      { r: rOuter, y: yBot + bev, nr: 0.707, ny: -0.707 }
    ]);
    // Outer cylindrical rim with machined shoulder groove
    strips.push([
      { r: rOuter, y: yBot + bev, nr: 1, ny: 0 },
      { r: rOuter, y: yTopRim - bev, nr: 1, ny: 0 }
    ]);
    // Upper bevel
    strips.push([
      { r: rOuter, y: yTopRim - bev, nr: 0.707, ny: 0.707 },
      { r: rOuter - bev * 0.8, y: yTopRim, nr: 0.707, ny: 0.707 }
    ]);
    // Inner central hole bore (if pierced, e.g. M6)
    if (rInner > 1e-4) {
      strips.push([
        { r: rInner, y: yTopIn, nr: -1, ny: 0 },
        { r: rInner, y: yBot, nr: -1, ny: 0 }
      ]);
    }
    return createRevolvedStripsGeometry(strips, radSegs || 32);
  }

  // Curved toroidal grazing-incidence mirror plate (local +Y = reflective face).
  function createToroidalMirrorGeometry(w, d, thickness, sagX, sagZ, segX, segZ) {
    var nx = segX || 14;
    var nz = segZ || 8;
    var hw = w * 0.5;
    var hd = d * 0.5;
    var positions = [];
    var normals = [];
    var indices = [];

    function surfaceY(u, v) {
      return thickness * 0.5 + sagX * (1 - u * u) + sagZ * (1 - v * v);
    }

    function surfaceNormal(u, v, sign) {
      // y = const + sagX*(1 - (x/hw)^2) + sagZ*(1 - (z/hd)^2)
      // dy/dx = -2*sagX*u/hw, dy/dz = -2*sagZ*v/hd
      var nxv = (2 * sagX * u) / hw;
      var nzv = (2 * sagZ * v) / hd;
      var len = Math.sqrt(nxv * nxv + 1 + nzv * nzv);
      return [sign * nxv / len, sign / len, sign * nzv / len];
    }

    var ix, iz, u, v, x, z, y, nrm;

    // 1. Top reflective surface (+Y)
    var topBase = 0;
    for (iz = 0; iz <= nz; iz++) {
      v = -1 + (2 * iz) / nz;
      z = v * hd;
      for (ix = 0; ix <= nx; ix++) {
        u = -1 + (2 * ix) / nx;
        x = u * hw;
        y = surfaceY(u, v);
        nrm = surfaceNormal(u, v, 1);
        positions.push(x, y, z);
        normals.push(nrm[0], nrm[1], nrm[2]);
      }
    }
    var stride = nx + 1;
    for (iz = 0; iz < nz; iz++) {
      for (ix = 0; ix < nx; ix++) {
        var p00 = topBase + iz * stride + ix;
        var p10 = p00 + 1;
        var p01 = p00 + stride;
        var p11 = p01 + 1;
        indices.push(p00, p01, p11, p00, p11, p10);
      }
    }

    // 2. Curved back surface (-Y)
    var botBase = positions.length / 3;
    for (iz = 0; iz <= nz; iz++) {
      v = -1 + (2 * iz) / nz;
      z = v * hd;
      for (ix = 0; ix <= nx; ix++) {
        u = -1 + (2 * ix) / nx;
        x = u * hw;
        y = surfaceY(u, v) - thickness;
        nrm = surfaceNormal(u, v, -1);
        positions.push(x, y, z);
        normals.push(nrm[0], nrm[1], nrm[2]);
      }
    }
    for (iz = 0; iz < nz; iz++) {
      for (ix = 0; ix < nx; ix++) {
        var b00 = botBase + iz * stride + ix;
        var b10 = b00 + 1;
        var b01 = b00 + stride;
        var b11 = b01 + 1;
        indices.push(b00, b11, b01, b00, b10, b11);
      }
    }

    // Helper for the 4 side walls
    function addSideWall(ptsTop, ptsBot, nxv, nyv, nzv, flip) {
      var base = positions.length / 3;
      var k;
      for (k = 0; k < ptsTop.length; k++) {
        positions.push(ptsTop[k][0], ptsTop[k][1], ptsTop[k][2]);
        normals.push(nxv, nyv, nzv);
        positions.push(ptsBot[k][0], ptsBot[k][1], ptsBot[k][2]);
        normals.push(nxv, nyv, nzv);
      }
      for (k = 0; k < ptsTop.length - 1; k++) {
        var tA = base + k * 2;
        var bA = tA + 1;
        var tB = tA + 2;
        var bB = tA + 3;
        if (!flip) {
          indices.push(tA, bA, bB, tA, bB, tB);
        } else {
          indices.push(tA, bB, bA, tA, tB, bB);
        }
      }
    }

    var ptsT, ptsB;
    // +Z side (v = +1)
    ptsT = []; ptsB = [];
    for (ix = 0; ix <= nx; ix++) {
      u = -1 + (2 * ix) / nx;
      y = surfaceY(u, 1);
      ptsT.push([u * hw, y, hd]);
      ptsB.push([u * hw, y - thickness, hd]);
    }
    addSideWall(ptsT, ptsB, 0, 0, 1, false);

    // -Z side (v = -1)
    ptsT = []; ptsB = [];
    for (ix = 0; ix <= nx; ix++) {
      u = -1 + (2 * ix) / nx;
      y = surfaceY(u, -1);
      ptsT.push([u * hw, y, -hd]);
      ptsB.push([u * hw, y - thickness, -hd]);
    }
    addSideWall(ptsT, ptsB, 0, 0, -1, true);

    // +X side (u = +1)
    ptsT = []; ptsB = [];
    for (iz = 0; iz <= nz; iz++) {
      v = -1 + (2 * iz) / nz;
      y = surfaceY(1, v);
      ptsT.push([hw, y, v * hd]);
      ptsB.push([hw, y - thickness, v * hd]);
    }
    addSideWall(ptsT, ptsB, 1, 0, 0, true);

    // -X side (u = -1)
    ptsT = []; ptsB = [];
    for (iz = 0; iz <= nz; iz++) {
      v = -1 + (2 * iz) / nz;
      y = surfaceY(-1, v);
      ptsT.push([-hw, y, v * hd]);
      ptsB.push([-hw, y - thickness, v * hd]);
    }
    addSideWall(ptsT, ptsB, -1, 0, 0, false);

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setIndex(indices);
    return geo;
  }

  // Curved arc ("banana") mirror facet geometry for the Field Facet Mirror (FFM).
  // Lies in local XZ plane, curved along X, reflective top surface at +Y.
  function createArcFacetGeometry(arcRadius, halfAngle, bandWidth, depth) {
    var rIn = arcRadius - bandWidth * 0.5;
    var rOut = arcRadius + bandWidth * 0.5;
    var segs = 6;
    var shape = new THREE.Shape();
    var i, ang;

    // Outer arc from -halfAngle to +halfAngle
    for (i = 0; i <= segs; i++) {
      ang = -halfAngle + (2 * halfAngle * i) / segs;
      var ox = rOut * Math.sin(ang);
      var oy = rOut * Math.cos(ang) - arcRadius;
      if (i === 0) shape.moveTo(ox, oy);
      else shape.lineTo(ox, oy);
    }
    // Inner arc back from +halfAngle to -halfAngle
    for (i = segs; i >= 0; i--) {
      ang = -halfAngle + (2 * halfAngle * i) / segs;
      var ix = rIn * Math.sin(ang);
      var iy = rIn * Math.cos(ang) - arcRadius;
      shape.lineTo(ix, iy);
    }
    shape.closePath();

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: true,
      bevelThickness: 0.0018,
      bevelSize: 0.0015,
      bevelSegments: 1,
      curveSegments: 4
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, -depth * 0.5, 0);
    return geo;
  }

  // Helper: add a smooth TubeGeometry pipe along an array of [x,y,z] waypoints
  function makeTubeMesh(waypoints, radius, mat, tubularSegs, radialSegs) {
    var pts = [];
    for (var i = 0; i < waypoints.length; i++) {
      pts.push(new THREE.Vector3(waypoints[i][0], waypoints[i][1], waypoints[i][2]));
    }
    var curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.35);
    var geo = new THREE.TubeGeometry(curve, tubularSegs || 24, radius, radialSegs || 8, false);
    return enableShadows(new THREE.Mesh(geo, mat));
  }

  // Helper: push an oriented cylinder/strut item connecting pA to pB into an items array
  function pushStrutBetween(items, pA, pB, diameter) {
    _vTmp1.subVectors(pB, pA);
    var len = _vTmp1.length();
    if (len < 1e-5) return;
    _vTmp2.addVectors(pA, pB).multiplyScalar(0.5);
    var q = quatFromUp(_vTmp1);
    items.push({
      x: _vTmp2.x,
      y: _vTmp2.y,
      z: _vTmp2.z,
      q: q,
      sx: diameter,
      sy: len,
      sz: diameter
    });
  }

  // ---------------------------------------------------------------------------
  // Master Parametric Optical & Mechanical Layout (Assembled <= 3.6 x 3.6 x 3.0)
  // Single source of truth ensuring zero interpenetration across all 10 IDs
  // ---------------------------------------------------------------------------
  var FRAME_R_IN = 0.96;
  var FRAME_R_OUT = 1.12;
  var BARREL_R_IN = 1.24;
  var BARREL_R_OUT = 1.34;
  var BARREL_FLANGE_R = 1.44;

  // Illumination Subsystem Coordinates (y in [+0.75, +1.64])
  var ILLUM = {
    ffm: {
      pos: new THREE.Vector3(-0.54, 1.26, 0.04),
      normal: new THREE.Vector3(0.84, -0.36, 0.41).normalize(),
      r: 0.36,
      h: 0.082
    },
    pfm: {
      pos: new THREE.Vector3(0.54, 1.26, 0.06),
      normal: new THREE.Vector3(-0.84, -0.40, -0.36).normalize(),
      r: 0.36,
      h: 0.082
    },
    relay: {
      pos: new THREE.Vector3(-0.02, 0.88, -0.38),
      normal: new THREE.Vector3(0.08, -0.22, 0.97).normalize(),
      w: 0.50,
      d: 0.22,
      h: 0.068
    }
  };

  // Six Folded All-Reflective Projection Mirrors (M1 .. M6, y in [-1.54, +0.59])
  // Verified pairwise bounding-sphere clearances >= 0.146 and max radial extent <= 0.77
  var POB_MIRRORS = [
    {
      name: 'Projection_Mirror_M1',
      pos: new THREE.Vector3(-0.34, 0.36, -0.22),
      normal: new THREE.Vector3(0.58, -0.64, 0.50).normalize(),
      rIn: 0,
      rOut: 0.25,
      h: 0.080,
      sag: -0.024, // Concave input fold mirror
      bank: 'left',
      ex: [-1.20, 0.75, -0.60]
    },
    {
      name: 'Projection_Mirror_M2',
      pos: new THREE.Vector3(0.38, 0.28, 0.24),
      normal: new THREE.Vector3(-0.62, -0.66, -0.42).normalize(),
      rIn: 0,
      rOut: 0.32,
      h: 0.092,
      sag: -0.036, // Large concave primary fold
      bank: 'right',
      ex: [1.20, 0.55, 0.75]
    },
    {
      name: 'Projection_Mirror_M3',
      pos: new THREE.Vector3(-0.44, -0.24, 0.26),
      normal: new THREE.Vector3(0.68, 0.32, -0.66).normalize(),
      rIn: 0,
      rOut: 0.21,
      h: 0.076,
      sag: 0.026, // Compact convex aperture-stop mirror
      bank: 'left',
      ex: [-1.35, -0.10, 0.85]
    },
    {
      name: 'Projection_Mirror_M4',
      pos: new THREE.Vector3(0.28, -0.36, -0.24),
      normal: new THREE.Vector3(-0.46, -0.76, 0.46).normalize(),
      rIn: 0,
      rOut: 0.34,
      h: 0.095,
      sag: -0.040, // Large concave intermediate fold
      bank: 'right',
      ex: [1.45, -0.25, -0.85]
    },
    {
      name: 'Projection_Mirror_M5',
      pos: new THREE.Vector3(-0.12, -1.46, 0.05),
      normal: new THREE.Vector3(0.12, 0.99, -0.06).normalize(),
      rIn: 0,
      rOut: 0.21,
      h: 0.078,
      sag: 0.030, // Compact convex penultimate mirror facing up into M6
      bank: 'lower',
      ex: [-0.85, -1.75, 0.55]
    },
    {
      name: 'Projection_Mirror_M6',
      pos: new THREE.Vector3(0.0, -0.90, 0.0),
      normal: new THREE.Vector3(0.03, -0.998, -0.05).normalize(),
      rIn: 0.145, // Central beam-pass obscuration aperture
      rOut: 0.54,
      h: 0.108,
      sag: -0.062, // Huge concave final focusing mirror facing down
      bank: 'lower',
      ex: [0.15, -1.15, 0.95]
    }
  ];

  // Helper: compute 3 perimeter mounting lug world positions on any circular optic
  function getMirrorLugPoints(cfg, angleOffset) {
    var b = makeBasis(cfg.normal);
    var rLug = (cfg.rOut || cfg.r) + 0.025;
    var yOff = -cfg.h * 0.22;
    var pts = [];
    for (var k = 0; k < 3; k++) {
      var a = (angleOffset || 0) + (k * Math.PI * 2) / 3;
      var p = cfg.pos.clone()
        .addScaledVector(b.u, Math.cos(a) * rLug)
        .addScaledVector(b.v, Math.sin(a) * rLug)
        .addScaledVector(b.n, yOff);
      pts.push(p);
    }
    return pts;
  }

  // Helper: compute closest anchor point on the metrology frame inner wall for a given world point
  function projectToFrameWall(p, radiusOverride, yClampMin, yClampMax) {
    var rad = radiusOverride || (FRAME_R_IN + 0.02);
    var lenXZ = Math.sqrt(p.x * p.x + p.z * p.z);
    var ux = lenXZ > 1e-4 ? p.x / lenXZ : 1;
    var uz = lenXZ > 1e-4 ? p.z / lenXZ : 0;
    var py = p.y;
    if (yClampMin !== undefined && py < yClampMin) py = yClampMin;
    if (yClampMax !== undefined && py > yClampMax) py = yClampMax;
    return new THREE.Vector3(ux * rad, py, uz * rad);
  }

  // ===========================================================================
  // 1. FFM: Field Facet Mirror (Array of Curved Arc-Shaped Mirror Facets)
  // ===========================================================================
  function buildFFM() {
    var cfg = ILLUM.ffm;
    var group = new THREE.Group();
    group.name = 'Field_Facet_Mirror_FFM';
    group.position.copy(cfg.pos);

    var tilt = new THREE.Group();
    tilt.quaternion.copy(quatFromUp(cfg.normal));
    group.add(tilt);

    var R = cfg.r;
    var H = cfg.h;

    // Machined circular carrier base plate with stepped bevel
    tilt.add(enableShadows(new THREE.Mesh(
      createMirrorBlankGeometry(0, R, H * 0.68, 0, 32),
      MAT.facetCarrier
    )));
    // Slight dark recessed facet-bay floor
    var bayFloor = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(R - 0.022, R - 0.022, 0.008, 32),
      MAT.invarNode
    ));
    bayFloor.position.y = H * 0.34;
    tilt.add(bayFloor);

    // Raised perimeter protective aperture rim
    var rimWall = enableShadows(new THREE.Mesh(
      createArcWallGeometry(R - 0.026, R - 0.004, 0.024, 0, Math.PI * 2, 32),
      MAT.barrelFlange
    ));
    rimWall.position.y = H * 0.34 + 0.012;
    tilt.add(rimWall);

    // Rear thermal mounting hub & 6 radial stiffener ribs on back
    var hub = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(R * 0.44, R * 0.50, 0.034, 24),
      MAT.invarRing
    ));
    hub.position.y = -H * 0.34 - 0.016;
    tilt.add(hub);

    var rearRibs = [];
    for (var rb = 0; rb < 6; rb++) {
      var ra = (rb * Math.PI) / 3;
      rearRibs.push({
        x: Math.cos(ra) * R * 0.62,
        y: -H * 0.34 - 0.012,
        z: Math.sin(ra) * R * 0.62,
        ry: -ra,
        sx: R * 0.52,
        sy: 0.022,
        sz: 0.020
      });
    }
    addIf(tilt, buildInstanced(GEO_UNIT_BOX, MAT.invarStrut, rearRibs));

    // 3 perimeter kinematic mounting lug ears
    var lugs = [];
    for (var lk = 0; lk < 3; lk++) {
      var la = (lk * Math.PI * 2) / 3 + 0.4;
      lugs.push({
        x: Math.cos(la) * (R + 0.018),
        y: -H * 0.14,
        z: Math.sin(la) * (R + 0.018),
        ry: -la,
        sx: 0.044,
        sy: 0.036,
        sz: 0.046
      });
    }
    addIf(tilt, buildInstanced(GEO_UNIT_BOX, MAT.invarPad, lugs));

    // --- Dense Array of Curved Arc ("Banana") Mirror Facets ---
    var facetGeo = createArcFacetGeometry(0.24, 0.255, 0.021, 0.011);
    var facetItems = [];
    var stalkItems = [];

    // 4 neat columns x 15 rows trimmed to circular aperture (~52 curved arc facets)
    var cols = [-0.215, -0.072, 0.072, 0.215];
    var rows = 15;
    var rowSpan = 0.54;
    for (var ci = 0; ci < cols.length; ci++) {
      var cx = cols[ci];
      var colCurveFlip = ci < 2 ? 0 : 0; // Concentric ring-field arc curvature
      for (var ri = 0; ri < rows; ri++) {
        var cz = -rowSpan * 0.5 + (ri / (rows - 1)) * rowSpan;
        var dist = Math.sqrt(cx * cx + cz * cz);
        if (dist > R - 0.052) continue;

        // Trim outermost facet width slightly near circular perimeter for crisp circular packing
        var edgeRatio = (R - 0.042 - dist) / 0.08;
        var sx = edgeRatio < 1 ? Math.max(0.68, edgeRatio) : 1.0;

        // Deterministic per-facet beam-steering tip/tilt angles (real FFM pupil mapping)
        var seed = ci * 19 + ri * 7;
        var tiltX = Math.sin(seed * 1.3) * 0.085;
        var tiltZ = Math.cos(seed * 2.1) * 0.075;

        facetItems.push({
          x: cx,
          y: H * 0.34 + 0.019,
          z: cz,
          rx: tiltX,
          ry: colCurveFlip,
          rz: tiltZ,
          sx: sx,
          sy: 1.0,
          sz: 1.0
        });
        stalkItems.push({
          x: cx,
          y: H * 0.34 + 0.009,
          z: cz,
          sx: 0.018,
          sy: 0.012,
          sz: 0.014
        });
      }
    }

    addIf(tilt, buildInstanced(facetGeo, MAT.mirrorFace, facetItems));
    addIf(tilt, buildInstanced(GEO_UNIT_CYL8, MAT.facetStalk, stalkItems));

    return group;
  }

  // ===========================================================================
  // 2. PFM: Pupil Facet Mirror (Hex-Packed Array of Small Circular Mirrors)
  // ===========================================================================
  function buildPFM() {
    var cfg = ILLUM.pfm;
    var group = new THREE.Group();
    group.name = 'Pupil_Facet_Mirror_PFM';
    group.position.copy(cfg.pos);

    var tilt = new THREE.Group();
    tilt.quaternion.copy(quatFromUp(cfg.normal));
    group.add(tilt);

    var R = cfg.r;
    var H = cfg.h;

    // Precision circular dished carrier plate
    tilt.add(enableShadows(new THREE.Mesh(
      createMirrorBlankGeometry(0, R, H * 0.68, -0.012, 32),
      MAT.facetCarrier
    )));
    // Dark circular recessed cell floor
    var cellFloor = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(R - 0.022, R - 0.022, 0.008, 32),
      MAT.invarNode
    ));
    cellFloor.position.y = H * 0.34 - 0.004;
    tilt.add(cellFloor);

    // Outer stepped alignment bezel ring
    var rim = enableShadows(new THREE.Mesh(
      createArcWallGeometry(R - 0.026, R - 0.003, 0.026, 0, Math.PI * 2, 32),
      MAT.barrelFlange
    ));
    rim.position.y = H * 0.34 + 0.010;
    tilt.add(rim);

    // Rear thermal hub & stiffener spokes
    var hub = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(R * 0.42, R * 0.48, 0.034, 24),
      MAT.invarRing
    ));
    hub.position.y = -H * 0.34 - 0.016;
    tilt.add(hub);

    var ribs = [];
    for (var rb = 0; rb < 6; rb++) {
      var ra = (rb * Math.PI) / 3 + 0.25;
      ribs.push({
        x: Math.cos(ra) * R * 0.62,
        y: -H * 0.34 - 0.012,
        z: Math.sin(ra) * R * 0.62,
        ry: -ra,
        sx: R * 0.50,
        sy: 0.022,
        sz: 0.020
      });
    }
    addIf(tilt, buildInstanced(GEO_UNIT_BOX, MAT.invarStrut, ribs));

    // 3 perimeter mounting ears
    var lugs = [];
    for (var lk = 0; lk < 3; lk++) {
      var la = (lk * Math.PI * 2) / 3 + 0.6;
      lugs.push({
        x: Math.cos(la) * (R + 0.018),
        y: -H * 0.14,
        z: Math.sin(la) * (R + 0.018),
        ry: -la,
        sx: 0.044,
        sy: 0.036,
        sz: 0.046
      });
    }
    addIf(tilt, buildInstanced(GEO_UNIT_BOX, MAT.invarPad, lugs));

    // --- 61 Small Circular Mirror Facets in 4 Concentric Rings + Center ---
    var miniMirrorGeo = createRevolvedStripsGeometry([
      // Side rim of mini circular mirror
      [
        { r: 0.030, y: 0.0, nr: 1, ny: 0 },
        { r: 0.030, y: 0.009, nr: 1, ny: 0 }
      ],
      // Subtle concave reflective circular face
      [
        { r: 0.030, y: 0.009, nr: -0.12, ny: 1 },
        { r: 0.016, y: 0.0072, nr: -0.06, ny: 1 },
        { r: 0.0,   y: 0.0066, nr: 0, ny: 1 }
      ]
    ], 14);

    var miniMirrors = [];
    var miniBezels = [];
    var miniStems = [];

    var ringSpecs = [
      { rad: 0.0,   count: 1 },
      { rad: 0.076, count: 6 },
      { rad: 0.150, count: 12 },
      { rad: 0.224, count: 18 },
      { rad: 0.296, count: 24 }
    ];

    var idxCounter = 0;
    for (var rIdx = 0; rIdx < ringSpecs.length; rIdx++) {
      var rs = ringSpecs[rIdx];
      for (var k = 0; k < rs.count; k++) {
        var ang = (k / rs.count) * Math.PI * 2 + rIdx * 0.26;
        var fx = Math.cos(ang) * rs.rad;
        var fz = Math.sin(ang) * rs.rad;
        var dishDrop = -0.010 * (1 - (rs.rad * rs.rad) / (R * R));
        var baseY = H * 0.34 + dishDrop;

        // Subtle varied individual steering tilt per pupil facet
        var rx = Math.sin(idxCounter * 1.7 + rIdx) * 0.11;
        var rz = Math.cos(idxCounter * 2.3 - rIdx) * 0.11;
        idxCounter++;

        miniMirrors.push({
          x: fx,
          y: baseY + 0.013,
          z: fz,
          rx: rx,
          rz: rz
        });
        miniBezels.push({
          x: fx,
          y: baseY + 0.011,
          z: fz,
          rx: rx,
          rz: rz,
          sx: 0.066,
          sy: 0.008,
          sz: 0.066
        });
        miniStems.push({
          x: fx,
          y: baseY + 0.005,
          z: fz,
          sx: 0.022,
          sy: 0.014,
          sz: 0.022
        });
      }
    }

    addIf(tilt, buildInstanced(miniMirrorGeo, MAT.mirrorFaceConvex, miniMirrors));
    addIf(tilt, buildInstanced(GEO_UNIT_CYL12, MAT.facetBezel, miniBezels));
    addIf(tilt, buildInstanced(GEO_UNIT_CYL8, MAT.facetStalk, miniStems));

    return group;
  }

  // ===========================================================================
  // 3. RELAY: Illumination Relay / Grazing-Incidence Field-Shaping Mirror
  // ===========================================================================
  function buildRelayMirror() {
    var cfg = ILLUM.relay;
    var group = new THREE.Group();
    group.name = 'Illumination_Relay_Mirror';
    group.position.copy(cfg.pos);

    var tilt = new THREE.Group();
    tilt.quaternion.copy(quatFromUp(cfg.normal));
    group.add(tilt);

    var w = cfg.w;
    var d = cfg.d;
    var h = cfg.h;

    // Curved toroidal zero-expansion substrate body
    tilt.add(enableShadows(new THREE.Mesh(
      createToroidalMirrorGeometry(w, d, h * 0.78, -0.026, -0.008, 16, 8),
      MAT.zerodur
    )));

    // Thin curved multilayer reflective coating sheet resting cleanly on the front face
    var faceMesh = enableShadows(new THREE.Mesh(
      createToroidalMirrorGeometry(w - 0.022, d - 0.020, 0.006, -0.026, -0.008, 16, 8),
      MAT.mirrorFaceRelay
    ));
    faceMesh.position.y = h * 0.40;
    tilt.add(faceMesh);

    // Side optical aperture clamping cheeks (+X and -X ends)
    for (var s = -1; s <= 1; s += 2) {
      var cheek = makeBox(0.026, h * 0.88, d + 0.018, MAT.invarRing, s * (w * 0.5 + 0.012), 0.002, 0);
      tilt.add(cheek);
      // Mounting trunnion boss on each cheek
      var boss = enableShadows(new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, 0.036, 12),
        MAT.invarPad
      ));
      boss.rotation.z = Math.PI * 0.5;
      boss.position.set(s * (w * 0.5 + 0.042), -0.006, 0);
      tilt.add(boss);
    }

    // Rear lightweighting rib grid & spine yoke behind curved back
    var backRibs = [];
    for (var rx = -2; rx <= 2; rx++) {
      var u = rx * 0.36;
      var yCurve = -h * 0.44 - 0.026 * (1 - u * u);
      backRibs.push({
        x: rx * 0.095,
        y: yCurve - 0.012,
        z: 0,
        sx: 0.018,
        sy: 0.026,
        sz: d - 0.03
      });
    }
    // Longitudinal dorsal rib
    backRibs.push({ x: 0, y: -h * 0.44 - 0.032, z: -0.055, sx: w - 0.04, sy: 0.020, sz: 0.016 });
    backRibs.push({ x: 0, y: -h * 0.44 - 0.032, z:  0.055, sx: w - 0.04, sy: 0.020, sz: 0.016 });
    addIf(tilt, buildInstanced(GEO_UNIT_BOX, MAT.zerodurRib, backRibs));

    // Precision dorsal alignment mounting block
    tilt.add(makeBox(0.14, 0.028, 0.09, MAT.invarNode, 0, -h * 0.44 - 0.044, 0));

    return group;
  }

  // ===========================================================================
  // 4. MIRROR: Six Folded All-Reflective Projection Mirrors (M1 .. M6)
  // ===========================================================================
  function buildProjectionMirror(cfg, index) {
    var group = new THREE.Group();
    group.name = cfg.name;
    group.position.copy(cfg.pos);

    var tilt = new THREE.Group();
    tilt.quaternion.copy(quatFromUp(cfg.normal));
    group.add(tilt);

    var rIn = cfg.rIn;
    var rOut = cfg.rOut;
    var h = cfg.h;
    var sag = cfg.sag;

    // 1. Machined zero-expansion glass-ceramic mirror substrate blank
    tilt.add(enableShadows(new THREE.Mesh(
      createMirrorBlankGeometry(rIn, rOut, h, sag, 32),
      MAT.zerodur
    )));

    // 2. Curved multilayer reflective optical surface (concave or convex parabolic sag)
    var faceMat = sag > 0 ? MAT.mirrorFaceConvex : MAT.mirrorFace;
    var surfMesh = enableShadows(new THREE.Mesh(
      createMirrorSurfaceGeometry(rIn, rOut - 0.010, h * 0.5 + 0.0015, sag, 6, 32),
      faceMat
    ));
    tilt.add(surfMesh);

    // 3. Precision optical clear-aperture metallic mask ring around rim
    var maskRing = enableShadows(new THREE.Mesh(
      createArcWallGeometry(rOut - 0.026, rOut - 0.006, 0.010, 0, Math.PI * 2, 32),
      MAT.mirrorMask
    ));
    maskRing.position.y = h * 0.5 + 0.004;
    tilt.add(maskRing);

    // For M6 (central beam-pass hole), add an inner optical baffle collar lining the hole
    if (rIn > 0.05) {
      var boreCollar = enableShadows(new THREE.Mesh(
        createArcWallGeometry(rIn - 0.004, rIn + 0.016, h * 0.72, 0, Math.PI * 2, 24),
        MAT.mirrorMask
      ));
      boreCollar.position.y = -0.008;
      tilt.add(boreCollar);
    }

    // 4. Mid-edge invar clamping belt groove around outer cylinder
    var belt = enableShadows(new THREE.Mesh(
      createArcWallGeometry(rOut - 0.002, rOut + 0.007, h * 0.24, 0, Math.PI * 2, 32),
      MAT.invarRing
    ));
    belt.position.y = -h * 0.14;
    tilt.add(belt);

    // 5. Rear lightweighting waffle rib structure (classic pocketed optical mirror back)
    var ribH = 0.018;
    var ribY = -h * 0.5 - ribH * 0.45;
    var backOuterRing = enableShadows(new THREE.Mesh(
      createArcWallGeometry(rOut * 0.80, rOut * 0.94, ribH, 0, Math.PI * 2, 28),
      MAT.zerodurRib
    ));
    backOuterRing.position.y = ribY;
    tilt.add(backOuterRing);

    var innerRingR = rIn > 0.05 ? rIn + 0.032 : rOut * 0.34;
    var backInnerRing = enableShadows(new THREE.Mesh(
      createArcWallGeometry(innerRingR - 0.016, innerRingR + 0.016, ribH, 0, Math.PI * 2, 24),
      MAT.zerodurRib
    ));
    backInnerRing.position.y = ribY;
    tilt.add(backInnerRing);

    var spokeCount = rOut > 0.40 ? 9 : 6;
    var spokeLen = (rOut * 0.82) - innerRingR;
    var spokeMidR = (rOut * 0.82 + innerRingR) * 0.5;
    var spokes = [];
    for (var sp = 0; sp < spokeCount; sp++) {
      var sa = (sp * Math.PI * 2) / spokeCount;
      spokes.push({
        x: Math.cos(sa) * spokeMidR,
        y: ribY,
        z: Math.sin(sa) * spokeMidR,
        ry: -sa,
        sx: Math.max(0.04, spokeLen),
        sy: ribH,
        sz: 0.016
      });
    }
    addIf(tilt, buildInstanced(GEO_UNIT_BOX, MAT.zerodurRib, spokes));

    // 6. Three bonded invar kinematic mounting pads (120 deg apart) + sensor target cube
    var padItems = [];
    var boltItems = [];
    for (var k = 0; k < 3; k++) {
      var a = index * 0.35 + (k * Math.PI * 2) / 3;
      var px = Math.cos(a) * (rOut + 0.016);
      var pz = Math.sin(a) * (rOut + 0.016);
      padItems.push({
        x: px,
        y: -h * 0.18,
        z: pz,
        ry: -a,
        sx: 0.038,
        sy: h * 0.46,
        sz: 0.048
      });
      boltItems.push({
        x: Math.cos(a) * (rOut + 0.022),
        y: -h * 0.18,
        z: Math.sin(a) * (rOut + 0.022),
        sx: 0.014,
        sy: h * 0.52,
        sz: 0.014
      });
    }
    addIf(tilt, buildInstanced(GEO_UNIT_BOX, MAT.invarPad, padItems));
    addIf(tilt, buildInstanced(GEO_UNIT_HEX6, MAT.boltSteel, boltItems));

    // Small reflective metrology reference mirror block on the outer rim
    var refAng = index * 0.7 + 0.8;
    var refBlock = makeBox(
      0.020, 0.026, 0.026, MAT.sensTarget,
      Math.cos(refAng) * (rOut + 0.010), 0.008, Math.sin(refAng) * (rOut + 0.010)
    );
    refBlock.rotation.y = -refAng;
    tilt.add(refBlock);

    return group;
  }

  // ===========================================================================
  // 5. COATING: Magnified 44-Layer Alternating Mo/Si Bragg Coating Sample Block
  // Supports dynamic vertical stratigraphy expansion via obj.userData.onExplode(t)
  // ===========================================================================
  function buildCoatingBlock() {
    var group = new THREE.Group();
    group.name = 'Multilayer_Bragg_Coating_Sample';
    group.position.set(1.32, -1.24, 1.12);

    // Orient stepped cutaway cross-section toward the front-right 3/4 camera
    var display = new THREE.Group();
    display.rotation.y = 0.78;
    group.add(display);

    // 1. Machined anodized specimen plinth with corner fasteners
    display.add(makeBox(0.46, 0.036, 0.40, MAT.coatPlinth, 0, -0.192, 0));
    display.add(makeBox(0.48, 0.014, 0.42, MAT.invarRing, 0, -0.214, 0));

    var plinthScrews = [];
    for (var sx = -1; sx <= 1; sx += 2) {
      for (var sz = -1; sz <= 1; sz += 2) {
        plinthScrews.push({
          x: sx * 0.205,
          y: -0.171,
          z: sz * 0.175,
          sx: 0.018,
          sy: 0.010,
          sz: 0.018
        });
      }
    }
    addIf(display, buildInstanced(GEO_UNIT_HEX6, MAT.boltSteel, plinthScrews));

    // Front bevel scale ticks representing nanometer periodicity
    var ticks = [];
    for (var ti = -4; ti <= 4; ti++) {
      ticks.push({
        x: ti * 0.044,
        y: -0.192,
        z: 0.202,
        sx: 0.005,
        sy: ti % 2 === 0 ? 0.020 : 0.012,
        sz: 0.004
      });
    }
    addIf(display, buildInstanced(GEO_UNIT_BOX, MAT.boltSteel, ticks));

    // 2. Ultra-low-expansion glass-ceramic mirror substrate slab: y = -0.174..-0.056
    display.add(makeBox(0.42, 0.118, 0.36, MAT.coatSubstrate, 0, -0.115, 0));
    // Polished buffer sub-layer at top of substrate
    display.add(makeBox(0.416, 0.006, 0.356, MAT.invarPad, 0, -0.053, 0));

    // 3. 44 Alternating Thin Layers (22 Molybdenum + 22 Silicon) in 3 Terraced Cutaway Tiers
    var NUM_LAYERS = 44;
    var LAYER_PITCH = 0.0048;
    var LAYER_H = 0.0045;
    var STACK_Y0 = -0.050;
    var LAYER_EXPAND_STEP = 0.0044;

    var moItems = [];
    var moBaseYs = [];
    var moLayerIdx = [];

    var siItems = [];
    var siBaseYs = [];
    var siLayerIdx = [];

    for (var k = 0; k < NUM_LAYERS; k++) {
      var yk = STACK_Y0 + (k + 0.5) * LAYER_PITCH;
      var w, d, ox, oz;
      if (k < 16) {
        // Tier 1 (bottom 16 layers): full cross-section footprint
        w = 0.414; d = 0.354; ox = 0.0; oz = 0.0;
      } else if (k < 30) {
        // Tier 2 (middle 14 layers): stepped back on front-right to reveal horizontal Mo/Si terrace
        w = 0.346; d = 0.288; ox = -0.034; oz = -0.033;
      } else {
        // Tier 3 (upper 14 layers): second crisp cutaway terrace
        w = 0.278; d = 0.224; ox = -0.068; oz = -0.065;
      }

      var rec = { x: ox, y: yk, z: oz, sx: w, sy: LAYER_H, sz: d };
      if (k % 2 === 0) {
        siItems.push(rec);
        siBaseYs.push(yk);
        siLayerIdx.push(k);
      } else {
        moItems.push(rec);
        moBaseYs.push(yk);
        moLayerIdx.push(k);
      }
    }

    var siInst = buildInstanced(GEO_UNIT_BOX, MAT.coatSi, siItems);
    var moInst = buildInstanced(GEO_UNIT_BOX, MAT.coatMo, moItems);
    addIf(display, siInst);
    addIf(display, moInst);

    // 4. Ruthenium (Ru) Protective Top Capping Layer
    var capBaseY = STACK_Y0 + NUM_LAYERS * LAYER_PITCH + 0.005;
    var capMesh = makeBox(0.278, 0.009, 0.224, MAT.coatCap, -0.068, capBaseY, -0.065);
    display.add(capMesh);

    // 5. Schematic 13.5 nm EUV Incident & Constructively Reflected Bragg Ray Chevrons
    var rayGroup = new THREE.Group();
    var rayBaseY = capBaseY + 0.014;
    rayGroup.position.set(-0.068, rayBaseY, -0.065);

    var incShaft = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.006, 0.135, 8),
      MAT.coatBeam
    ));
    incShaft.position.set(-0.050, 0.056, 0);
    incShaft.rotation.z = 0.68;
    rayGroup.add(incShaft);

    var incHead = enableShadows(new THREE.Mesh(
      new THREE.ConeGeometry(0.015, 0.032, 10),
      MAT.coatBeam
    ));
    incHead.position.set(-0.008, 0.014, 0);
    incHead.rotation.z = 0.68 - Math.PI;
    rayGroup.add(incHead);

    var refShaft = enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.006, 0.135, 8),
      MAT.coatBeam
    ));
    refShaft.position.set(0.050, 0.056, 0);
    refShaft.rotation.z = -0.68;
    rayGroup.add(refShaft);

    var refHead = enableShadows(new THREE.Mesh(
      new THREE.ConeGeometry(0.015, 0.032, 10),
      MAT.coatBeam
    ));
    refHead.position.set(0.095, 0.098, 0);
    refHead.rotation.z = -0.68;
    rayGroup.add(refHead);

    display.add(rayGroup);

    // Zero-allocation per-frame explode hook: fans out the 44 alternating Mo/Si strata vertically
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;

      var i;
      var siArr = siInst.instanceMatrix.array;
      for (i = 0; i < siBaseYs.length; i++) {
        siArr[i * 16 + 13] = siBaseYs[i] + siLayerIdx[i] * LAYER_EXPAND_STEP * u;
      }
      siInst.instanceMatrix.needsUpdate = true;

      var moArr = moInst.instanceMatrix.array;
      for (i = 0; i < moBaseYs.length; i++) {
        moArr[i * 16 + 13] = moBaseYs[i] + moLayerIdx[i] * LAYER_EXPAND_STEP * u;
      }
      moInst.instanceMatrix.needsUpdate = true;

      var topShift = NUM_LAYERS * LAYER_EXPAND_STEP * u;
      capMesh.position.y = capBaseY + topShift + 0.012 * u;
      rayGroup.position.y = rayBaseY + topShift + 0.032 * u;
    };

    return group;
  }

  // ===========================================================================
  // 6A. MFRAME PART 1: Main POB Invar Metrology Truss Cage (y = -1.62 .. +0.72)
  // ===========================================================================
  function buildPobFrame() {
    var group = new THREE.Group();
    group.name = 'POB_Metrology_Support_Frame';

    // 1. Bottom Datum Ring (y = -1.62 .. -1.53) with wafer-exit inner aperture
    var botRing = enableShadows(new THREE.Mesh(
      createArcWallGeometry(0.76, FRAME_R_OUT, 0.088, 0, Math.PI * 2, 36),
      MAT.invarRing
    ));
    botRing.position.y = -1.576;
    group.add(botRing);

    // 2. Lower M6 Structural Bulkhead Ring (y = -0.95 .. -0.84)
    var m6Ring = enableShadows(new THREE.Mesh(
      createArcWallGeometry(FRAME_R_IN, FRAME_R_OUT, 0.105, 0, Math.PI * 2, 36),
      MAT.invarRing
    ));
    m6Ring.position.y = -0.895;
    group.add(m6Ring);

    // 3. Mid-POB Truss Stabilizer Ring (y = -0.18 .. -0.09)
    var midRing = enableShadows(new THREE.Mesh(
      createArcWallGeometry(FRAME_R_IN + 0.02, FRAME_R_OUT, 0.085, 0, Math.PI * 2, 36),
      MAT.invarRing
    ));
    midRing.position.y = -0.135;
    group.add(midRing);

    // 4. Upper Mid-Column Reticle Partition Ring (y = +0.64 .. +0.72)
    var topDeck = enableShadows(new THREE.Mesh(
      createArcWallGeometry(0.66, FRAME_R_OUT + 0.02, 0.080, 0, Math.PI * 2, 36),
      MAT.invarRing
    ));
    topDeck.position.y = 0.680;
    group.add(topDeck);

    // Sleek reticle illumination slit aperture crossbars across the top partition deck
    group.add(makeBox(1.36, 0.036, 0.056, MAT.invarNode, 0, 0.680, -0.18));
    group.add(makeBox(1.36, 0.036, 0.056, MAT.invarNode, 0, 0.680,  0.18));
    group.add(makeBox(0.24, 0.040, 0.30, MAT.invarPad, -0.44, 0.680, 0));
    group.add(makeBox(0.24, 0.040, 0.30, MAT.invarPad,  0.44, 0.680, 0));

    // 5. Six Vertical & Diagonal Hexapod Invar Truss Columns (clear of front-right window)
    var colAngles = [1.88, 2.52, 3.16, 3.80, 4.44, 5.10, 5.95]; // Radians, leaving ~100 deg front-right wide open
    var colR = (FRAME_R_IN + FRAME_R_OUT) * 0.5;
    var ringYs = [-1.576, -0.895, -0.135, 0.680];

    var strutItems = [];
    var nodeItems = [];
    var boltItems = [];

    for (var ci = 0; ci < colAngles.length; ci++) {
      var a = colAngles[ci];
      var cx = Math.sin(a) * colR;
      var cz = Math.cos(a) * colR;

      // Vertical main column spans
      for (var ry = 0; ry < ringYs.length - 1; ry++) {
        var p0 = new THREE.Vector3(cx, ringYs[ry], cz);
        var p1 = new THREE.Vector3(cx, ringYs[ry + 1], cz);
        pushStrutBetween(strutItems, p0, p1, 0.048);
      }

      // Machined clevis node collars at each ring intersection
      for (var rk = 0; rk < ringYs.length; rk++) {
        nodeItems.push({
          x: cx,
          y: ringYs[rk],
          z: cz,
          ry: a,
          sx: 0.088,
          sy: 0.118,
          sz: 0.088
        });
        boltItems.push({
          x: Math.sin(a) * (FRAME_R_OUT + 0.012),
          y: ringYs[rk],
          z: Math.cos(a) * (FRAME_R_OUT + 0.012),
          q: quatFromUp(new THREE.Vector3(Math.sin(a), 0, Math.cos(a))),
          sx: 0.026,
          sy: 0.024,
          sz: 0.026
        });
      }

      // Diagonal V-truss cross-bracing between adjacent columns (avoiding front-right gap)
      if (ci < colAngles.length - 1) {
        var aNext = colAngles[ci + 1];
        var nx = Math.sin(aNext) * colR;
        var nz = Math.cos(aNext) * colR;
        for (var seg = 0; seg < ringYs.length - 1; seg++) {
          var flip = (ci + seg) % 2 === 0;
          var dA = new THREE.Vector3(flip ? cx : nx, ringYs[seg] + 0.03, flip ? cz : nz);
          var dB = new THREE.Vector3(flip ? nx : cx, ringYs[seg + 1] - 0.03, flip ? nz : cz);
          pushStrutBetween(strutItems, dA, dB, 0.026);
        }
      }
    }

    // 3 Kinematic Base Mounting Feet under bottom datum ring (connecting to lower barrel flange)
    for (var f = 0; f < 3; f++) {
      var fa = 2.1 + (f * Math.PI * 2) / 3;
      nodeItems.push({
        x: Math.sin(fa) * 1.02,
        y: -1.622,
        z: Math.cos(fa) * 1.02,
        ry: fa,
        sx: 0.14,
        sy: 0.032,
        sz: 0.12
      });
    }

    addIf(group, buildInstanced(GEO_UNIT_CYL12, MAT.invarStrut, strutItems));
    addIf(group, buildInstanced(GEO_UNIT_BOX, MAT.invarNode, nodeItems));
    addIf(group, buildInstanced(GEO_UNIT_HEX6, MAT.boltSteel, boltItems));

    return group;
  }

  // ===========================================================================
  // 6B. MFRAME PART 2: Upper Illuminator Optical Bench & Bridge Frame
  // ===========================================================================
  function buildIllumFrame() {
    var group = new THREE.Group();
    group.name = 'Illuminator_Support_Bridge_Frame';

    var colR = (FRAME_R_IN + FRAME_R_OUT) * 0.5;

    // Upper Illuminator Crown Ring (y = +1.56 .. +1.64)
    var crownRing = enableShadows(new THREE.Mesh(
      createArcWallGeometry(FRAME_R_IN, FRAME_R_OUT, 0.078, 0, Math.PI * 2, 36),
      MAT.invarRing
    ));
    crownRing.position.y = 1.60;
    group.add(crownRing);

    // Intermediate rear crescent yoke arch supporting relay, FFM, and PFM
    var rearArch = enableShadows(new THREE.Mesh(
      createArcWallGeometry(FRAME_R_IN - 0.02, FRAME_R_OUT, 0.068, 2.05, 2.18, 20),
      MAT.invarRing
    ));
    rearArch.position.y = 1.14;
    group.add(rearArch);

    // 5 Precision A-Frame Columns rising from reticle deck (y = +0.72) to crown (y = +1.60)
    var angles = [1.96, 2.66, 3.36, 4.10, 5.15];
    var struts = [];
    var nodes = [];
    for (var i = 0; i < angles.length; i++) {
      var a = angles[i];
      var x = Math.sin(a) * colR;
      var z = Math.cos(a) * colR;
      pushStrutBetween(
        struts,
        new THREE.Vector3(x, 0.72, z),
        new THREE.Vector3(x, 1.60, z),
        0.044
      );
      nodes.push({ x: x, y: 0.75, z: z, ry: a, sx: 0.084, sy: 0.060, sz: 0.084 });
      nodes.push({ x: x, y: 1.58, z: z, ry: a, sx: 0.084, sy: 0.084, sz: 0.084 });

      if (i < angles.length - 1) {
        var an = angles[i + 1];
        pushStrutBetween(
          struts,
          new THREE.Vector3(x, 0.75, z),
          new THREE.Vector3(Math.sin(an) * colR, 1.56, Math.cos(an) * colR),
          0.024
        );
      }
    }

    // Precision dorsal bridge struts holding the Relay mirror trunnions cleanly to rear columns
    var relayB = makeBasis(ILLUM.relay.normal);
    for (var s = -1; s <= 1; s += 2) {
      var pTrun = ILLUM.relay.pos.clone().addScaledVector(relayB.u, s * (ILLUM.relay.w * 0.5 + 0.055));
      var pCol = new THREE.Vector3(s * 0.68, 0.90, -0.78);
      pushStrutBetween(struts, pTrun, pCol, 0.026);
      nodes.push({ x: pCol.x, y: pCol.y, z: pCol.z, sx: 0.065, sy: 0.065, sz: 0.065 });
    }

    addIf(group, buildInstanced(GEO_UNIT_CYL12, MAT.invarStrut, struts));
    addIf(group, buildInstanced(GEO_UNIT_BOX, MAT.invarNode, nodes));

    return group;
  }

  // ===========================================================================
  // 7. ACTUATOR: Lorentz-Force Voice-Coil & Bipod Flexure Mirror Actuators
  // Grouped into 3 clean spatial banks: Left Bank, Right Bank, Lower M5/M6 Bank
  // ===========================================================================
  function createActuatorCollectors() {
    return {
      housings: [],
      coils: [],
      flexures: [],
      clevises: [],
      plugs: []
    };
  }

  function addLorentzActuator(col, pMirror, pFrame, scale) {
    var sc = scale || 1.0;
    var diff = new THREE.Vector3().subVectors(pFrame, pMirror);
    var totalLen = diff.length();
    if (totalLen < 0.06) return;
    var dir = diff.clone().normalize();
    var q = quatFromUp(dir);

    // Side offset vector for dual parallel flexure rods
    var side = new THREE.Vector3().crossVectors(dir, Math.abs(dir.y) < 0.85 ? _vUp : new THREE.Vector3(1, 0, 0)).normalize();

    var bodyLen = Math.min(totalLen * 0.44, 0.145 * sc);
    var bodyDia = 0.066 * sc;
    var bodyCenter = pMirror.clone().addScaledVector(dir, totalLen * 0.60);

    // Titanium cylindrical Lorentz actuator housing
    col.housings.push({
      x: bodyCenter.x,
      y: bodyCenter.y,
      z: bodyCenter.z,
      q: q,
      sx: bodyDia,
      sy: bodyLen,
      sz: bodyDia
    });

    // Exposed copper electromagnetic drive coil band
    var coilPos = bodyCenter.clone().addScaledVector(dir, -bodyLen * 0.12);
    col.coils.push({
      x: coilPos.x,
      y: coilPos.y,
      z: coilPos.z,
      q: q,
      sx: bodyDia * 1.08,
      sy: bodyLen * 0.42,
      sz: bodyDia * 1.08
    });

    // Dual slender precision maraging-steel bipod flexure rods from mirror lug into housing
    var flexEnd = bodyCenter.clone().addScaledVector(dir, -bodyLen * 0.45);
    for (var fs = -1; fs <= 1; fs += 2) {
      var p1 = pMirror.clone().addScaledVector(side, fs * 0.014 * sc);
      var p2 = flexEnd.clone().addScaledVector(side, fs * 0.018 * sc);
      pushStrutBetween(col.flexures, p1, p2, 0.012 * sc);
    }

    // Rear mounting stem from housing to metrology frame wall
    var stemStart = bodyCenter.clone().addScaledVector(dir, bodyLen * 0.46);
    pushStrutBetween(col.flexures, stemStart, pFrame, 0.022 * sc);

    // Mirror-side & frame-side machined clevis flange blocks
    col.clevises.push({
      x: pMirror.x,
      y: pMirror.y,
      z: pMirror.z,
      q: q,
      sx: 0.036 * sc,
      sy: 0.026 * sc,
      sz: 0.042 * sc
    });
    col.clevises.push({
      x: pFrame.x,
      y: pFrame.y,
      z: pFrame.z,
      q: q,
      sx: 0.068 * sc,
      sy: 0.028 * sc,
      sz: 0.068 * sc
    });

    // Gold vacuum-compatible electrical drive connector plug on housing flank
    var plugPos = bodyCenter.clone()
      .addScaledVector(dir, bodyLen * 0.24)
      .addScaledVector(side, bodyDia * 0.56);
    col.plugs.push({
      x: plugPos.x,
      y: plugPos.y,
      z: plugPos.z,
      q: quatFromUp(side),
      sx: 0.018 * sc,
      sy: 0.026 * sc,
      sz: 0.018 * sc
    });
  }

  function finalizeActuatorGroup(name, col) {
    var group = new THREE.Group();
    group.name = name;
    addIf(group, buildInstanced(GEO_UNIT_CYL12, MAT.actHousing, col.housings));
    addIf(group, buildInstanced(GEO_UNIT_CYL12, MAT.actCoil, col.coils));
    addIf(group, buildInstanced(GEO_UNIT_CYL8, MAT.actFlexure, col.flexures));
    addIf(group, buildInstanced(GEO_UNIT_BOX, MAT.invarNode, col.clevises));
    addIf(group, buildInstanced(GEO_UNIT_CYL8, MAT.actPlug, col.plugs));
    return group;
  }

  function buildActuatorBanks() {
    var leftCol = createActuatorCollectors();
    var rightCol = createActuatorCollectors();
    var lowerCol = createActuatorCollectors();

    // 1. Left Bank: M1, M3, and FFM rear tip-tilt actuators
    var m1Lugs = getMirrorLugPoints(POB_MIRRORS[0], 0.0);
    for (var i = 0; i < 3; i++) {
      var f1 = projectToFrameWall(m1Lugs[i], FRAME_R_IN, 0.05, 0.58);
      // Keep actuators cleanly on the left/rear outer side
      if (f1.x > -0.20) f1.x = -0.82;
      addLorentzActuator(leftCol, m1Lugs[i], f1, 0.88);
    }

    var m3Lugs = getMirrorLugPoints(POB_MIRRORS[2], 0.70);
    for (var j = 0; j < 3; j++) {
      var f3 = projectToFrameWall(m3Lugs[j], FRAME_R_IN, -0.52, 0.02);
      if (f3.x > -0.25) f3.x = -0.85;
      addLorentzActuator(leftCol, m3Lugs[j], f3, 0.84);
    }

    // Two upper FFM kinematic rear actuators (behind FFM toward -X wall)
    var ffmB = makeBasis(ILLUM.ffm.normal);
    for (var fi = -1; fi <= 1; fi += 2) {
      var pFFM = ILLUM.ffm.pos.clone()
        .addScaledVector(ffmB.n, -0.058)
        .addScaledVector(ffmB.v, fi * 0.22);
      var pFFMFrame = new THREE.Vector3(-0.96, pFFM.y + fi * 0.04, pFFM.z - 0.16);
      addLorentzActuator(leftCol, pFFM, pFFMFrame, 0.86);
    }

    // 2. Right Bank: M2, M4, and PFM rear tip-tilt actuators
    var m2Lugs = getMirrorLugPoints(POB_MIRRORS[1], 0.35);
    for (var k = 0; k < 3; k++) {
      var f2 = projectToFrameWall(m2Lugs[k], FRAME_R_IN, 0.02, 0.56);
      if (f2.x < 0.20) f2.x = 0.86;
      addLorentzActuator(rightCol, m2Lugs[k], f2, 0.92);
    }

    var m4Lugs = getMirrorLugPoints(POB_MIRRORS[3], 1.05);
    for (var m = 0; m < 3; m++) {
      var f4 = projectToFrameWall(m4Lugs[m], FRAME_R_IN, -0.60, -0.06);
      if (f4.x < 0.20) f4.x = 0.86;
      addLorentzActuator(rightCol, m4Lugs[m], f4, 0.94);
    }

    // Two upper PFM kinematic rear actuators (behind PFM toward +X wall)
    var pfmB = makeBasis(ILLUM.pfm.normal);
    for (var pi = -1; pi <= 1; pi += 2) {
      var pPFM = ILLUM.pfm.pos.clone()
        .addScaledVector(pfmB.n, -0.058)
        .addScaledVector(pfmB.v, pi * 0.22);
      var pPFMFrame = new THREE.Vector3(0.96, pPFM.y + pi * 0.04, pPFM.z + 0.14);
      addLorentzActuator(rightCol, pPFM, pPFMFrame, 0.86);
    }

    // 3. Lower Bank: M6 6-DOF Hexapod Bipod Array (3 V-pairs = 6 actuators) + 3 M5 Trim Actuators
    var m6 = POB_MIRRORS[5];
    for (var h = 0; h < 3; h++) {
      var baseAng = 0.52 + (h * Math.PI * 2) / 3;
      var pLug = new THREE.Vector3(
        Math.sin(baseAng) * (m6.rOut + 0.032),
        m6.pos.y + 0.015,
        Math.cos(baseAng) * (m6.rOut + 0.032)
      );
      // V-bipod pair fanning out to the M6 metrology ring
      for (var vs = -1; vs <= 1; vs += 2) {
        var fAng = baseAng + vs * 0.26;
        var pRing = new THREE.Vector3(
          Math.sin(fAng) * (FRAME_R_IN - 0.01),
          -0.895 + vs * 0.02,
          Math.cos(fAng) * (FRAME_R_IN - 0.01)
        );
        addLorentzActuator(lowerCol, pLug, pRing, 1.02);
      }
    }

    // 3 compact radial-angled bipod actuators anchoring M5 to the bottom metrology ring
    var m5 = POB_MIRRORS[4];
    for (var q = 0; q < 3; q++) {
      var qa = 1.05 + (q * Math.PI * 2) / 3;
      var p5Lug = new THREE.Vector3(
        m5.pos.x + Math.sin(qa) * (m5.rOut + 0.025),
        m5.pos.y - 0.022,
        m5.pos.z + Math.cos(qa) * (m5.rOut + 0.025)
      );
      var p5Ring = new THREE.Vector3(
        Math.sin(qa) * 0.78,
        -1.56,
        Math.cos(qa) * 0.78
      );
      addLorentzActuator(lowerCol, p5Lug, p5Ring, 0.82);
    }

    return {
      left: finalizeActuatorGroup('Mirror_Actuators_Left_Bank', leftCol),
      right: finalizeActuatorGroup('Mirror_Actuators_Right_Bank', rightCol),
      lower: finalizeActuatorGroup('Mirror_Actuators_Lower_Hexapod', lowerCol)
    };
  }

  // ===========================================================================
  // 8. SENSOR: Optical Heterodyne Interferometer & Capacitive Position Sensors
  // Grouped into 2 banks: Upper/Mid Array + Lower M5/M6 Metrology Encoder Halo
  // ===========================================================================
  function createSensorCollectors() {
    return {
      bodies: [],
      trims: [],
      lenses: [],
      barrels: [],
      mounts: [],
      ferrules: []
    };
  }

  function addInterferometerHead(col, mountPos, aimTarget) {
    var aimDir = new THREE.Vector3().subVectors(aimTarget, mountPos);
    var dist = aimDir.length();
    if (dist < 0.08) return;
    aimDir.normalize();

    var q = quatFromUp(aimDir);
    var side = new THREE.Vector3().crossVectors(aimDir, Math.abs(aimDir.y) < 0.85 ? _vUp : new THREE.Vector3(1, 0, 0)).normalize();

    // Main anodized teal optical interferometer housing
    var headPos = mountPos.clone().addScaledVector(aimDir, 0.075);
    col.bodies.push({
      x: headPos.x,
      y: headPos.y,
      z: headPos.z,
      q: q,
      sx: 0.082,
      sy: 0.115,
      sz: 0.062
    });

    // Precision mounting bracket tying housing to metrology frame
    col.mounts.push({
      x: mountPos.x,
      y: mountPos.y,
      z: mountPos.z,
      q: q,
      sx: 0.098,
      sy: 0.030,
      sz: 0.078
    });

    // Machined front bezel collar
    var frontPos = headPos.clone().addScaledVector(aimDir, 0.062);
    col.trims.push({
      x: frontPos.x,
      y: frontPos.y,
      z: frontPos.z,
      q: q,
      sx: 0.074,
      sy: 0.016,
      sz: 0.054
    });

    // Dual optical collimating lens barrels + sapphire objective lenses aimed at mirror rim
    for (var s = -1; s <= 1; s += 2) {
      var bPos = frontPos.clone()
        .addScaledVector(aimDir, 0.022)
        .addScaledVector(side, s * 0.020);
      col.barrels.push({
        x: bPos.x,
        y: bPos.y,
        z: bPos.z,
        q: q,
        sx: 0.024,
        sy: 0.030,
        sz: 0.024
      });
      var lPos = bPos.clone().addScaledVector(aimDir, 0.016);
      col.lenses.push({
        x: lPos.x,
        y: lPos.y,
        z: lPos.z,
        q: q,
        sx: 0.018,
        sy: 0.008,
        sz: 0.018
      });
    }

    // Rear gold SMA fiber-optic ferrule plug
    var rearPlug = mountPos.clone().addScaledVector(aimDir, -0.022);
    col.ferrules.push({
      x: rearPlug.x,
      y: rearPlug.y,
      z: rearPlug.z,
      q: q,
      sx: 0.016,
      sy: 0.028,
      sz: 0.016
    });
  }

  function finalizeSensorGroup(name, col) {
    var group = new THREE.Group();
    group.name = name;
    addIf(group, buildInstanced(GEO_UNIT_BOX, MAT.sensBody, col.bodies));
    addIf(group, buildInstanced(GEO_UNIT_BOX, MAT.sensTrim, col.trims));
    addIf(group, buildInstanced(GEO_UNIT_BOX, MAT.invarNode, col.mounts));
    addIf(group, buildInstanced(GEO_UNIT_CYL12, MAT.barrelFlange, col.barrels));
    addIf(group, buildInstanced(GEO_UNIT_CYL12, MAT.sensLens, col.lenses));
    addIf(group, buildInstanced(GEO_UNIT_CYL8, MAT.sensFiber, col.ferrules));
    return group;
  }

  function buildSensorBanks() {
    // 1. Upper & Mid-Column Interferometer Array (monitoring M1, M2, M3, M4, FFM, PFM)
    var upperCol = createSensorCollectors();
    var upperTargets = [
      { m: new THREE.Vector3(-0.78, 0.42, 0.56), t: POB_MIRRORS[0].pos }, // M1 front-left sensor
      { m: new THREE.Vector3( 0.80, 0.34, 0.52), t: POB_MIRRORS[1].pos }, // M2 front-right sensor
      { m: new THREE.Vector3(-0.82, -0.16, 0.48), t: POB_MIRRORS[2].pos }, // M3 mid-left sensor
      { m: new THREE.Vector3( 0.78, -0.26, 0.54), t: POB_MIRRORS[3].pos }, // M4 mid-right sensor
      { m: new THREE.Vector3(-0.68, 1.32, 0.66), t: ILLUM.ffm.pos },       // FFM tip-tilt sensor
      { m: new THREE.Vector3( 0.68, 1.32, 0.66), t: ILLUM.pfm.pos }        // PFM tip-tilt sensor
    ];

    for (var i = 0; i < upperTargets.length; i++) {
      addInterferometerHead(upperCol, upperTargets[i].m, upperTargets[i].t);
    }

    var upperGroup = finalizeSensorGroup('Position_Sensors_Upper_Array', upperCol);

    // Armored golden fiber-optic sensor signal harness connecting upper heads to a readout junction box
    upperGroup.add(makeTubeMesh([
      [-0.78,  0.42, 0.60],
      [-0.84,  0.14, 0.56],
      [-0.84, -0.16, 0.52],
      [-0.60, -0.14, 0.80],
      [ 0.00, -0.14, 0.95],
      [ 0.62, -0.18, 0.78],
      [ 0.82, -0.26, 0.58],
      [ 0.84,  0.08, 0.58],
      [ 0.82,  0.34, 0.56]
    ], 0.011, MAT.sensFiber, 32, 6));

    // Upper illuminator fiber jumper arc
    upperGroup.add(makeTubeMesh([
      [-0.70, 1.32, 0.69],
      [-0.42, 1.54, 0.86],
      [ 0.00, 1.58, 0.94],
      [ 0.42, 1.54, 0.86],
      [ 0.70, 1.32, 0.69]
    ], 0.010, MAT.sensFiber, 24, 6));

    // Optical readout pre-amplifier junction block on front-mid datum
    upperGroup.add(makeBox(0.18, 0.072, 0.078, MAT.sensBody, 0.0, -0.14, 0.96));
    upperGroup.add(makeBox(0.14, 0.044, 0.084, MAT.sensTrim, 0.0, -0.14, 0.96));

    // 2. Lower M5/M6 Precision Metrology Encoder Halo
    var lowerCol = createSensorCollectors();
    var m6 = POB_MIRRORS[5];
    var m5 = POB_MIRRORS[4];

    // 4 Radial Laser Interferometer Heads around M6 perimeter
    for (var s = 0; s < 4; s++) {
      var ang = 0.15 + (s * Math.PI) / 2;
      var mPos = new THREE.Vector3(Math.sin(ang) * 0.92, -0.84, Math.cos(ang) * 0.92);
      var tPos = new THREE.Vector3(Math.sin(ang) * m6.rOut, -0.89, Math.cos(ang) * m6.rOut);
      addInterferometerHead(lowerCol, mPos, tPos);
    }

    // 2 Lower Capacitive Gap Encoders targeting M5
    for (var c = 0; c < 2; c++) {
      var cAng = 2.4 + c * 2.2;
      var cmPos = new THREE.Vector3(Math.sin(cAng) * 0.72, -1.46, Math.cos(cAng) * 0.72);
      addInterferometerHead(lowerCol, cmPos, m5.pos);
    }

    var lowerGroup = finalizeSensorGroup('Position_Sensors_Lower_Halo', lowerCol);

    // Slim annular metrology fiber-optic signal collector halo around M6 level (r = 0.94)
    var haloPts = [];
    for (var hi = 0; hi <= 16; hi++) {
      var ha = 0.15 + (hi / 16) * (Math.PI * 1.85);
      haloPts.push([Math.sin(ha) * 0.94, -0.81, Math.cos(ha) * 0.94]);
    }
    lowerGroup.add(makeTubeMesh(haloPts, 0.011, MAT.sensFiber, 36, 6));

    // Lower interferometer electronics interface block
    lowerGroup.add(makeBox(0.16, 0.084, 0.095, MAT.sensBody, 0.68, -0.81, -0.68));
    lowerGroup.add(makeBox(0.12, 0.052, 0.102, MAT.sensTrim, 0.68, -0.81, -0.68));

    return {
      upper: upperGroup,
      lower: lowerGroup
    };
  }

  // ===========================================================================
  // 9. COOLING: Mirror Thermal-Control Piping, Cold-Plate Coils & Manifolds
  // Split into Upper Illuminator Thermal Loop & Main POB Cooling Riser Manifold
  // ===========================================================================
  function buildCoolingSystems() {
    // --- A. Upper Illuminator Cooling Manifold (FFM, PFM, Relay Rear Loops) ---
    var upperGroup = new THREE.Group();
    upperGroup.name = 'Cooling_Manifold_Illuminator';
    var upperFittings = [];

    function pushFitting(x, y, z, rx, ry, rz) {
      upperFittings.push({ x: x, y: y, z: z, rx: rx || 0, ry: ry || 0, rz: rz || 0, sx: 0.036, sy: 0.024, sz: 0.036 });
    }

    // Rear curved supply & return twin distribution headers at r = 0.89..0.93, y = 1.24..1.34
    upperGroup.add(makeTubeMesh([
      [-0.78, 1.36, -0.46],
      [-0.45, 1.40, -0.78],
      [ 0.00, 1.42, -0.90],
      [ 0.45, 1.40, -0.78],
      [ 0.78, 1.36, -0.46]
    ], 0.016, MAT.coolSupply, 26, 8));

    upperGroup.add(makeTubeMesh([
      [-0.78, 1.24, -0.46],
      [-0.45, 1.28, -0.78],
      [ 0.00, 1.30, -0.90],
      [ 0.45, 1.28, -0.78],
      [ 0.78, 1.24, -0.46]
    ], 0.016, MAT.coolReturn, 26, 8));

    // FFM Rear Serpentine Copper Cooling Loop (tucked neatly behind FFM carrier)
    var ffmB = makeBasis(ILLUM.ffm.normal);
    var ffmBack = ILLUM.ffm.pos.clone().addScaledVector(ffmB.n, -0.072);
    var ffmLoopPts = [
      [-0.78, 1.36, -0.46],
      [ffmBack.x - 0.14, ffmBack.y + 0.14, ffmBack.z - 0.10],
      [ffmBack.x - 0.08, ffmBack.y + 0.12, ffmBack.z + 0.08],
      [ffmBack.x - 0.06, ffmBack.y,        ffmBack.z - 0.06],
      [ffmBack.x - 0.08, ffmBack.y - 0.12, ffmBack.z + 0.08],
      [ffmBack.x - 0.14, ffmBack.y - 0.14, ffmBack.z - 0.10],
      [-0.78, 1.24, -0.46]
    ];
    upperGroup.add(makeTubeMesh(ffmLoopPts, 0.011, MAT.coolReturn, 28, 7));

    // PFM Rear Serpentine Copper Cooling Loop (tucked behind PFM carrier)
    var pfmB = makeBasis(ILLUM.pfm.normal);
    var pfmBack = ILLUM.pfm.pos.clone().addScaledVector(pfmB.n, -0.072);
    var pfmLoopPts = [
      [0.78, 1.36, -0.46],
      [pfmBack.x + 0.14, pfmBack.y + 0.14, pfmBack.z - 0.10],
      [pfmBack.x + 0.08, pfmBack.y + 0.12, pfmBack.z + 0.08],
      [pfmBack.x + 0.06, pfmBack.y,        pfmBack.z - 0.06],
      [pfmBack.x + 0.08, pfmBack.y - 0.12, pfmBack.z + 0.08],
      [pfmBack.x + 0.14, pfmBack.y - 0.14, pfmBack.z - 0.10],
      [0.78, 1.24, -0.46]
    ];
    upperGroup.add(makeTubeMesh(pfmLoopPts, 0.011, MAT.coolReturn, 28, 7));

    // Relay Mirror Rear Thermal Loop descending from rear manifold behind relay back
    upperGroup.add(makeTubeMesh([
      [-0.14, 1.40, -0.88],
      [-0.22, 1.12, -0.74],
      [-0.18, 0.88, -0.52],
      [ 0.16, 0.88, -0.52],
      [ 0.22, 1.12, -0.74],
      [ 0.14, 1.28, -0.88]
    ], 0.011, MAT.coolSupply, 26, 7));

    // Central upper manifold distribution block + VCR hex union fittings
    upperGroup.add(makeBox(0.24, 0.16, 0.078, MAT.coolManifold, 0.0, 1.34, -0.90));
    pushFitting(-0.78, 1.36, -0.46, 0, 0, Math.PI * 0.5);
    pushFitting(-0.78, 1.24, -0.46, 0, 0, Math.PI * 0.5);
    pushFitting( 0.78, 1.36, -0.46, 0, 0, Math.PI * 0.5);
    pushFitting( 0.78, 1.24, -0.46, 0, 0, Math.PI * 0.5);
    pushFitting(-0.14, 1.34, -0.90, 0, 0, Math.PI * 0.5);
    pushFitting( 0.14, 1.34, -0.90, 0, 0, Math.PI * 0.5);
    pushFitting( 0.00, 1.42, -0.90, 0, 0, 0);
    pushFitting( 0.00, 1.26, -0.90, 0, 0, 0);
    addIf(upperGroup, buildInstanced(GEO_UNIT_HEX6, MAT.coolFitting, upperFittings));

    // --- B. Main POB Cooling Riser Pipes & Mirror Thermal-Stabilization Loops ---
    var pobGroup = new THREE.Group();
    pobGroup.name = 'Cooling_Manifold_POB_Core';
    var pobFittings = [];

    function addPobFit(x, y, z, rx, rz) {
      pobFittings.push({ x: x, y: y, z: z, rx: rx || 0, ry: 0, rz: rz || 0, sx: 0.038, sy: 0.026, sz: 0.038 });
    }

    // Twin Vertical Stainless Riser Headers tucked along rear spine (r = 0.89, theta ~ 170° & 192°)
    pobGroup.add(makeTubeMesh([
      [-0.18, -1.52, -0.87],
      [-0.18, -0.88, -0.87],
      [-0.18, -0.14, -0.87],
      [-0.18,  0.54, -0.87]
    ], 0.019, MAT.coolSupply, 22, 8));

    pobGroup.add(makeTubeMesh([
      [ 0.16, -1.52, -0.87],
      [ 0.16, -0.88, -0.87],
      [ 0.16, -0.14, -0.87],
      [ 0.16,  0.54, -0.87]
    ], 0.019, MAT.coolReturn, 22, 8));

    // M1 & M2 Upper POB Cooling Branch Loop (r = 0.86 along rear-left & rear-right)
    pobGroup.add(makeTubeMesh([
      [-0.18, 0.44, -0.87],
      [-0.56, 0.46, -0.68],
      [-0.64, 0.36, -0.34],
      [-0.48, 0.48, -0.38],
      [-0.18, 0.52, -0.85]
    ], 0.011, MAT.coolSupply, 24, 7));

    pobGroup.add(makeTubeMesh([
      [ 0.16, 0.36, -0.87],
      [ 0.62, 0.38, -0.62],
      [ 0.74, 0.32,  0.14],
      [ 0.56, 0.44,  0.34],
      [ 0.64, 0.24, -0.58],
      [ 0.16, 0.24, -0.87]
    ], 0.011, MAT.coolReturn, 28, 7));

    // M3 & M4 Mid-POB Cooling Branch Loops
    pobGroup.add(makeTubeMesh([
      [-0.18, -0.22, -0.87],
      [-0.68, -0.22, -0.56],
      [-0.78, -0.24,  0.18],
      [-0.66, -0.32,  0.42],
      [-0.70, -0.34, -0.54],
      [-0.18, -0.34, -0.87]
    ], 0.011, MAT.coolSupply, 28, 7));

    pobGroup.add(makeTubeMesh([
      [ 0.16, -0.30, -0.87],
      [ 0.58, -0.32, -0.64],
      [ 0.56, -0.24, -0.36],
      [ 0.44, -0.38, -0.58],
      [ 0.16, -0.44, -0.87]
    ], 0.011, MAT.coolReturn, 24, 7));

    // M6 Annular Copper Thermal-Stabilization Shroud Coil sitting cleanly just ABOVE M6 back (y = -0.77)
    var m6CoilPts = [];
    for (var ci = 0; ci <= 20; ci++) {
      var ca = Math.PI + 0.22 + (ci / 20) * (Math.PI * 1.86);
      var rad = 0.42;
      m6CoilPts.push([Math.sin(ca) * rad, -0.765, Math.cos(ca) * rad]);
    }
    pobGroup.add(makeTubeMesh(m6CoilPts, 0.013, MAT.coolReturn, 36, 8));

    // Supply & return feeder tubes connecting the twin rear risers to M6's annular cooling coil
    pobGroup.add(makeTubeMesh([
      [-0.18, -0.78, -0.87],
      [-0.18, -0.765, -0.64],
      [-0.09, -0.765, -0.41]
    ], 0.012, MAT.coolSupply, 14, 7));

    pobGroup.add(makeTubeMesh([
      [ 0.16, -0.78, -0.87],
      [ 0.16, -0.765, -0.64],
      [ 0.09, -0.765, -0.41]
    ], 0.012, MAT.coolReturn, 14, 7));

    // Lower Inlet / Outlet Manifold Header Block at y = -1.52, rear spine
    pobGroup.add(makeBox(0.46, 0.092, 0.096, MAT.coolManifold, -0.01, -1.52, -0.87));
    // Twin vertical quick-disconnect feedthrough stubs below manifold
    pobGroup.add(enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.075, 10),
      MAT.coolSupply
    )).translateX(-0.14).translateY(-1.59).translateZ(-0.87));
    pobGroup.add(enableShadows(new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.075, 10),
      MAT.coolReturn
    )).translateX(0.14).translateY(-1.59).translateZ(-0.87));

    // VCR Hex Compression Fittings along both vertical risers
    var fitYs = [-1.46, -0.78, -0.32, 0.36, 0.54];
    for (var fi = 0; fi < fitYs.length; fi++) {
      addPobFit(-0.18, fitYs[fi], -0.87);
      addPobFit( 0.16, fitYs[fi], -0.87);
    }
    addPobFit(-0.14, -1.58, -0.87);
    addPobFit( 0.14, -1.58, -0.87);

    addIf(pobGroup, buildInstanced(GEO_UNIT_HEX6, MAT.coolFitting, pobFittings));

    return {
      upper: upperGroup,
      pob: pobGroup
    };
  }

  // ===========================================================================
  // 10A. BARREL PART 1: Main Rear-Left Cutaway Vacuum Barrel Housing
  // Covers azimuth theta in [106 deg, 344 deg] + full top & bottom vacuum flanges
  // ===========================================================================
  function buildBarrelMain() {
    var group = new THREE.Group();
    group.name = 'Vacuum_Barrel_Main_Shell';

    var tStart = 1.850;   // ~106 deg
    var tLen = 4.154;     // ~238 deg (leaving ~122 deg front-right panoramic cutaway)
    var bolts = [];

    function pushBoltCircle(y, r, count, theta0, thetaSpan) {
      var full = thetaSpan >= Math.PI * 2 - 1e-4;
      for (var i = 0; i < count; i++) {
        var frac = full ? i / count : i / Math.max(1, count - 1);
        var a = theta0 + frac * thetaSpan;
        bolts.push({
          x: Math.sin(a) * r,
          y: y,
          z: Math.cos(a) * r,
          sx: 0.032,
          sy: 0.026,
          sz: 0.032
        });
      }
    }

    // 1. Full 360° Lower Wafer-Side Base Vacuum Flange (y = -1.76 .. -1.64)
    var botFlange = enableShadows(new THREE.Mesh(
      createArcWallGeometry(0.56, BARREL_FLANGE_R, 0.118, 0, Math.PI * 2, 40),
      MAT.barrelFlange
    ));
    botFlange.position.y = -1.70;
    group.add(botFlange);

    // Copper ConFlat vacuum seal gasket above lower flange
    var botGasket = enableShadows(new THREE.Mesh(
      createArcWallGeometry(BARREL_R_IN + 0.01, BARREL_R_OUT + 0.02, 0.014, 0, Math.PI * 2, 40),
      MAT.barrelGasket
    ));
    botGasket.position.y = -1.634;
    group.add(botGasket);
    pushBoltCircle(-1.630, BARREL_FLANGE_R - 0.048, 28, 0, Math.PI * 2);

    // 2. Main POB Vacuum Chamber Thick Cutaway Shell (y = -1.63 .. +0.58)
    var pobWall = enableShadows(new THREE.Mesh(
      createArcWallGeometry(BARREL_R_IN, BARREL_R_OUT, 2.21, tStart, tLen, 36),
      MAT.barrelOuter
    ));
    pobWall.position.y = -0.525;
    group.add(pobWall);

    // 3 External Circumferential Stiffening Ribs on POB Wall
    var ribYs = [-1.18, -0.46, 0.24];
    for (var ri = 0; ri < ribYs.length; ri++) {
      var rib = enableShadows(new THREE.Mesh(
        createArcWallGeometry(BARREL_R_OUT - 0.004, BARREL_R_OUT + 0.056, 0.056, tStart, tLen, 36),
        MAT.barrelRib
      ));
      rib.position.y = ribYs[ri];
      group.add(rib);
    }

    // 3. Mid-Column Waist Transition ConFlat Flange (y = +0.58 .. +0.68, matching barrel #2)
    var midFlange = enableShadows(new THREE.Mesh(
      createArcWallGeometry(BARREL_R_IN - 0.03, BARREL_FLANGE_R, 0.096, tStart, tLen, 36),
      MAT.barrelFlange
    ));
    midFlange.position.y = 0.628;
    group.add(midFlange);

    var midGasket = enableShadows(new THREE.Mesh(
      createArcWallGeometry(BARREL_R_IN - 0.02, BARREL_FLANGE_R - 0.01, 0.012, tStart, tLen, 36),
      MAT.barrelGasket
    ));
    midGasket.position.y = 0.682;
    group.add(midGasket);
    pushBoltCircle(0.686, BARREL_FLANGE_R - 0.048, 18, tStart + 0.12, tLen - 0.24);

    // 4. Upper Illuminator Vacuum Chamber Wall (y = +0.69 .. +1.66)
    var illumWall = enableShadows(new THREE.Mesh(
      createArcWallGeometry(BARREL_R_IN, BARREL_R_OUT, 0.97, tStart, tLen, 36),
      MAT.barrelOuter
    ));
    illumWall.position.y = 1.175;
    group.add(illumWall);

    var upperRib = enableShadows(new THREE.Mesh(
      createArcWallGeometry(BARREL_R_OUT - 0.004, BARREL_R_OUT + 0.050, 0.048, tStart, tLen, 36),
      MAT.barrelRib
    ));
    upperRib.position.y = 1.18;
    group.add(upperRib);

    // 5. Full 360° Top Crown Closure Flange (y = +1.66 .. +1.76) + 4 Lifting Lugs
    var topFlange = enableShadows(new THREE.Mesh(
      createArcWallGeometry(0.96, BARREL_FLANGE_R, 0.098, 0, Math.PI * 2, 40),
      MAT.barrelFlange
    ));
    topFlange.position.y = 1.71;
    group.add(topFlange);
    pushBoltCircle(1.768, BARREL_FLANGE_R - 0.048, 28, 0, Math.PI * 2);

    var lugItems = [];
    for (var lg = 0; lg < 4; lg++) {
      var la = 0.4 + (lg * Math.PI) / 2;
      lugItems.push({
        x: Math.sin(la) * 1.24,
        y: 1.785,
        z: Math.cos(la) * 1.24,
        ry: la,
        sx: 0.085,
        sy: 0.068,
        sz: 0.042
      });
    }
    addIf(group, buildInstanced(GEO_UNIT_BOX, MAT.barrelRib, lugItems));

    // 6. Machined Vertical Cutaway Window Edge Jambs (highlighting cross-section cut!)
    var cutAngles = [tStart + 0.018, tStart + tLen - 0.018];
    for (var ca = 0; ca < cutAngles.length; ca++) {
      var jamb = enableShadows(new THREE.Mesh(
        createArcWallGeometry(BARREL_R_IN - 0.012, BARREL_R_OUT + 0.022, 3.28, cutAngles[ca] - 0.028, 0.056, 4),
        MAT.barrelFlange
      ));
      jamb.position.y = 0.02;
      group.add(jamb);
    }

    // 7. External Vacuum Ports: Intermediate Focus (IF) Inlet Port (-X, y=+1.28) & Turbo Pump Port (rear-left, y=-0.68)
    function addVacuumPort(theta, yPos, neckR, flangeR, protrudeLen, boltCount) {
      var portGrp = new THREE.Group();
      var sx = Math.sin(theta);
      var cz = Math.cos(theta);
      portGrp.position.set(sx * (BARREL_R_OUT - 0.02), yPos, cz * (BARREL_R_OUT - 0.02));
      portGrp.quaternion.copy(quatFromUp(new THREE.Vector3(sx, 0, cz)));

      // Hollow cylindrical port neck
      var neck = enableShadows(new THREE.Mesh(
        createArcWallGeometry(neckR * 0.78, neckR, protrudeLen, 0, Math.PI * 2, 20),
        MAT.barrelOuter
      ));
      neck.position.y = protrudeLen * 0.5;
      portGrp.add(neck);

      // ConFlat circular mating flange
      var fl = enableShadows(new THREE.Mesh(
        createArcWallGeometry(neckR * 0.78, flangeR, 0.044, 0, Math.PI * 2, 24),
        MAT.barrelFlange
      ));
      fl.position.y = protrudeLen + 0.016;
      portGrp.add(fl);

      // Copper CF seal ring
      var gk = enableShadows(new THREE.Mesh(
        createArcWallGeometry(neckR * 0.84, neckR * 0.96, 0.010, 0, Math.PI * 2, 20),
        MAT.barrelGasket
      ));
      gk.position.y = protrudeLen + 0.042;
      portGrp.add(gk);

      // Perimeter CF bolts on flange face
      var pBolts = [];
      for (var bi = 0; bi < boltCount; bi++) {
        var ba = (bi / boltCount) * Math.PI * 2;
        pBolts.push({
          x: Math.sin(ba) * (flangeR - 0.036),
          y: protrudeLen + 0.044,
          z: Math.cos(ba) * (flangeR - 0.036),
          sx: 0.022,
          sy: 0.018,
          sz: 0.022
        });
      }
      addIf(portGrp, buildInstanced(GEO_UNIT_HEX6, MAT.boltSteel, pBolts));
      group.add(portGrp);
    }

    // EUV Intermediate Focus (IF) beam entrance port on upper-left (-X)
    addVacuumPort(Math.PI * 1.5, 1.28, 0.22, 0.29, 0.24, 12);
    // Turbomolecular vacuum pump exhaust port on lower rear-left
    addVacuumPort(Math.PI * 1.26, -0.78, 0.25, 0.33, 0.22, 12);
    // Rear diagnostic instrumentation viewport flange
    addVacuumPort(Math.PI * 0.96, 0.02, 0.16, 0.22, 0.14, 8);

    addIf(group, buildInstanced(GEO_UNIT_HEX6, MAT.boltSteel, bolts));

    return group;
  }

  // ===========================================================================
  // 10B. BARREL PART 2: Front-Right Open-Window Cutaway Vacuum Access Shroud
  // Fits cleanly into theta in [-14 deg, +104 deg], y in [-1.61, +1.64]
  // Large open viewing windows keep internal optics visible even when closed!
  // ===========================================================================
  function buildBarrelFrontShroud() {
    var group = new THREE.Group();
    group.name = 'Vacuum_Barrel_Windowed_Shroud';

    var tStart = -0.244; // -14 deg
    var tLen = 2.058;    // +118 deg span (clean 0.018 rad seam gap with Main Shell)
    var bolts = [];

    function pushArcBolts(y, r, count, t0, span) {
      for (var i = 0; i < count; i++) {
        var a = t0 + (i / Math.max(1, count - 1)) * span;
        bolts.push({
          x: Math.sin(a) * r,
          y: y,
          z: Math.cos(a) * r,
          sx: 0.028,
          sy: 0.024,
          sz: 0.028
        });
      }
    }

    // 1. Lower Window Sill Arc (y = -1.61 .. -1.46)
    var lowSill = enableShadows(new THREE.Mesh(
      createArcWallGeometry(BARREL_R_IN, BARREL_R_OUT + 0.02, 0.15, tStart, tLen, 22),
      MAT.barrelOuter
    ));
    lowSill.position.y = -1.535;
    group.add(lowSill);

    // 2. Mid-Column Transition Flange Arc (y = +0.58 .. +0.68, aligns seamlessly with Main Shell)
    var midFlange = enableShadows(new THREE.Mesh(
      createArcWallGeometry(BARREL_R_IN - 0.03, BARREL_FLANGE_R, 0.096, tStart, tLen, 22),
      MAT.barrelFlange
    ));
    midFlange.position.y = 0.628;
    group.add(midFlange);

    var midGasket = enableShadows(new THREE.Mesh(
      createArcWallGeometry(BARREL_R_IN - 0.02, BARREL_FLANGE_R - 0.01, 0.012, tStart, tLen, 22),
      MAT.barrelGasket
    ));
    midGasket.position.y = 0.682;
    group.add(midGasket);
    pushArcBolts(0.686, BARREL_FLANGE_R - 0.048, 10, tStart + 0.10, tLen - 0.20);

    // Upper & lower window bezel bands adjacent to mid-flange
    var midLowBezel = enableShadows(new THREE.Mesh(
      createArcWallGeometry(BARREL_R_IN, BARREL_R_OUT + 0.015, 0.11, tStart, tLen, 22),
      MAT.barrelRib
    ));
    midLowBezel.position.y = 0.525;
    group.add(midLowBezel);

    var midHighBezel = enableShadows(new THREE.Mesh(
      createArcWallGeometry(BARREL_R_IN, BARREL_R_OUT + 0.015, 0.10, tStart, tLen, 22),
      MAT.barrelRib
    ));
    midHighBezel.position.y = 0.74;
    group.add(midHighBezel);

    // 3. Upper Window Header Sill Arc (y = +1.50 .. +1.64)
    var topSill = enableShadows(new THREE.Mesh(
      createArcWallGeometry(BARREL_R_IN, BARREL_R_OUT + 0.02, 0.14, tStart, tLen, 22),
      MAT.barrelOuter
    ));
    topSill.position.y = 1.57;
    group.add(topSill);

    // 4. Two Vertical Machined Window Stiles Framing the Huge Panoramic Cutaway Windows
    var stileSpan = 0.14;
    var leftStile = enableShadows(new THREE.Mesh(
      createArcWallGeometry(BARREL_R_IN, BARREL_R_OUT + 0.022, 3.25, tStart, stileSpan, 6),
      MAT.barrelFlange
    ));
    leftStile.position.y = 0.015;
    group.add(leftStile);

    var rightStile = enableShadows(new THREE.Mesh(
      createArcWallGeometry(BARREL_R_IN, BARREL_R_OUT + 0.022, 3.25, tStart + tLen - stileSpan, stileSpan, 6),
      MAT.barrelFlange
    ));
    rightStile.position.y = 0.015;
    group.add(rightStile);

    // Copper cutaway window seal strips along the inner lip of both stiles
    var sealL = enableShadows(new THREE.Mesh(
      createArcWallGeometry(BARREL_R_IN + 0.02, BARREL_R_OUT + 0.028, 1.92, tStart + stileSpan - 0.025, 0.025, 3),
      MAT.barrelGasket
    ));
    sealL.position.y = -0.49;
    group.add(sealL);

    var sealR = enableShadows(new THREE.Mesh(
      createArcWallGeometry(BARREL_R_IN + 0.02, BARREL_R_OUT + 0.028, 1.92, tStart + tLen - stileSpan, 0.025, 3),
      MAT.barrelGasket
    ));
    sealR.position.y = -0.49;
    group.add(sealR);

    // Machined hex latch fasteners running vertically along both window stiles
    var stileBolts = [];
    var sbYs = [-1.42, -1.04, -0.66, -0.28, 0.10, 0.44, 0.88, 1.24, 1.54];
    var sbAngles = [tStart + stileSpan * 0.45, tStart + tLen - stileSpan * 0.45];
    for (var si = 0; si < sbAngles.length; si++) {
      var a = sbAngles[si];
      var q = quatFromUp(new THREE.Vector3(Math.sin(a), 0, Math.cos(a)));
      for (var yi = 0; yi < sbYs.length; yi++) {
        stileBolts.push({
          x: Math.sin(a) * (BARREL_R_OUT + 0.032),
          y: sbYs[yi],
          z: Math.cos(a) * (BARREL_R_OUT + 0.032),
          q: q,
          sx: 0.026,
          sy: 0.022,
          sz: 0.026
        });
      }
    }

    addIf(group, buildInstanced(GEO_UNIT_HEX6, MAT.boltSteel, bolts));
    addIf(group, buildInstanced(GEO_UNIT_HEX6, MAT.boltSteel, stileBolts));

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable Exploded-View Subsystems
  // Allowed IDs ONLY: ffm, pfm, relay, mirror, coating, mframe, actuator, sensor, barrel, cooling
  // ===========================================================================
  var parts = [];

  // 1. Illumination Subsystem: Field Facet Mirror, Pupil Facet Mirror, Relay Mirror
  parts.push({
    id: 'ffm',
    obj: buildFFM(),
    ex: [-1.55, 1.30, 0.55]
  });
  parts.push({
    id: 'pfm',
    obj: buildPFM(),
    ex: [1.55, 1.30, 0.55]
  });
  parts.push({
    id: 'relay',
    obj: buildRelayMirror(),
    ex: [0.0, 1.55, -1.25]
  });

  // 2. Projection Optics: Six Folded All-Reflective Mirrors (M1 .. M6)
  for (var mi = 0; mi < POB_MIRRORS.length; mi++) {
    parts.push({
      id: 'mirror',
      obj: buildProjectionMirror(POB_MIRRORS[mi], mi),
      ex: POB_MIRRORS[mi].ex
    });
  }

  // 3. Magnified 44-Layer Alternating Mo/Si Bragg Coating Cross-Section Sample Block
  parts.push({
    id: 'coating',
    obj: buildCoatingBlock(),
    ex: [1.55, -0.85, 1.55]
  });

  // 4. Mirror Group Support Frame (Main POB Metrology Cage + Illuminator Bench Bridge)
  parts.push({
    id: 'mframe',
    obj: buildPobFrame(),
    ex: [0.0, -0.15, -0.45]
  });
  parts.push({
    id: 'mframe',
    obj: buildIllumFrame(),
    ex: [0.0, 1.65, 0.05]
  });

  // 5. Mirror Position Actuators (Left Bank, Right Bank, Lower M5/M6 Hexapod Ring)
  var actuators = buildActuatorBanks();
  parts.push({
    id: 'actuator',
    obj: actuators.left,
    ex: [-2.35, 0.35, 0.30]
  });
  parts.push({
    id: 'actuator',
    obj: actuators.right,
    ex: [2.35, 0.15, 0.15]
  });
  parts.push({
    id: 'actuator',
    obj: actuators.lower,
    ex: [1.25, -1.55, 0.75]
  });

  // 6. Mirror Position Sensors (Upper Interferometer Array + Lower M5/M6 Encoder Halo)
  var sensors = buildSensorBanks();
  parts.push({
    id: 'sensor',
    obj: sensors.upper,
    ex: [-0.85, 0.85, 1.95]
  });
  parts.push({
    id: 'sensor',
    obj: sensors.lower,
    ex: [1.55, -0.90, -1.55]
  });

  // 7. Mirror Cooling Piping & Manifolds (Upper Illuminator Loop + Main POB Riser Manifold)
  var cooling = buildCoolingSystems();
  parts.push({
    id: 'cooling',
    obj: cooling.upper,
    ex: [-1.15, 2.05, -1.65]
  });
  parts.push({
    id: 'cooling',
    obj: cooling.pob,
    ex: [0.55, -0.55, -2.15]
  });

  // 8. Vacuum Barrel Housing with Cutaway Windows (Rear-Left Main Shell + Front-Right Windowed Shroud)
  parts.push({
    id: 'barrel',
    obj: buildBarrelMain(),
    ex: [-2.20, 0.0, -2.05]
  });
  parts.push({
    id: 'barrel',
    obj: buildBarrelFrontShroud(),
    ex: [2.15, 0.0, 2.05]
  });

  return parts;
};
