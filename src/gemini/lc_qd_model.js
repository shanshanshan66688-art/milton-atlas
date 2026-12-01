window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

window.GEMINI_MODELS.lc_qd = function (THREE) {
  'use strict';

  var _mat4 = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();

  // Shared materials (palette strictly within 0x4c545d..0x9aa3ad, 0xb87333, 0xc9a66b, and single 0xc8102e)
  function stdMat(hex, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: roughness,
      metalness: metalness
    });
  }

  var MAT = {
    elastomer: stdMat(0x4c545d, 0.62, 0.06),
    clipSteel: stdMat(0x4c545d, 0.34, 0.78),
    darkSteel: stdMat(0x586069, 0.34, 0.78),
    maleSteel: stdMat(0x636c75, 0.28, 0.82),
    femaleSteel: stdMat(0x727b84, 0.27, 0.82),
    cutFace: stdMat(0x838c95, 0.32, 0.74),
    brightSteel: stdMat(0x9099a3, 0.22, 0.86),
    springSteel: stdMat(0x9099a3, 0.24, 0.85),
    chromeBall: stdMat(0x9aa3ad, 0.14, 0.92),
    copper: stdMat(0xb87333, 0.27, 0.82),
    brass: stdMat(0xc9a66b, 0.28, 0.78),
    lockSleeve: stdMat(0xc8102e, 0.36, 0.44)
  };

  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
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

  function mergeGeometries(geos) {
    var totalVerts = 0;
    var totalIdx = 0;
    var i, g, pos, norm, idx, vc, v, k;
    for (i = 0; i < geos.length; i++) {
      g = geos[i];
      if (!g.attributes.normal) g.computeVertexNormals();
      totalVerts += g.attributes.position.count;
      totalIdx += g.index ? g.index.count : g.attributes.position.count;
    }
    var positions = new Float32Array(totalVerts * 3);
    var normals = new Float32Array(totalVerts * 3);
    var indices = totalVerts > 65535 ? new Uint32Array(totalIdx) : new Uint16Array(totalIdx);
    var vOff = 0;
    var iOff = 0;
    for (i = 0; i < geos.length; i++) {
      g = geos[i];
      pos = g.attributes.position;
      norm = g.attributes.normal;
      idx = g.index;
      vc = pos.count;
      for (v = 0; v < vc; v++) {
        positions[(vOff + v) * 3] = pos.getX(v);
        positions[(vOff + v) * 3 + 1] = pos.getY(v);
        positions[(vOff + v) * 3 + 2] = pos.getZ(v);
        normals[(vOff + v) * 3] = norm.getX(v);
        normals[(vOff + v) * 3 + 1] = norm.getY(v);
        normals[(vOff + v) * 3 + 2] = norm.getZ(v);
      }
      if (idx) {
        for (k = 0; k < idx.count; k++) {
          indices[iOff + k] = idx.getX(k) + vOff;
        }
        iOff += idx.count;
      } else {
        for (k = 0; k < vc; k++) {
          indices[iOff + k] = k + vOff;
        }
        iOff += vc;
      }
      vOff += vc;
    }
    var out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    out.setIndex(new THREE.BufferAttribute(indices, 1));
    return out;
  }

  // Revolved profile around X-axis: (x, r cos phi, r sin phi).
  // Profile must be CW in (x, r): left-inner -> left-outer -> outer L->R -> right-inner -> inner R->L.
  function buildRevolvedProfile(profile, segs, phiStart, phiLength) {
    var positions = [];
    var normals = [];
    var indices = [];
    var n = profile.length;
    var vertOffset = 0;
    var i, s, p0, p1, x0, r0, x1, r1, dx, dr, len, nx, nr, phi, cp, sp;

    for (i = 0; i < n; i++) {
      p0 = profile[i];
      p1 = profile[(i + 1) % n];
      x0 = p0[0]; r0 = p0[1];
      x1 = p1[0]; r1 = p1[1];
      dx = x1 - x0;
      dr = r1 - r0;
      len = Math.sqrt(dx * dx + dr * dr);
      if (len < 1e-6) continue;
      if (r0 < 1e-6 && r1 < 1e-6) continue;

      nx = -dr / len;
      nr = dx / len;

      for (s = 0; s <= segs; s++) {
        phi = phiStart + (s / segs) * phiLength;
        cp = Math.cos(phi);
        sp = Math.sin(phi);
        positions.push(x0, r0 * cp, r0 * sp);
        normals.push(nx, nr * cp, nr * sp);
        positions.push(x1, r1 * cp, r1 * sp);
        normals.push(nx, nr * cp, nr * sp);
      }

      for (s = 0; s < segs; s++) {
        var a = vertOffset + s * 2;
        var b = vertOffset + s * 2 + 1;
        var c = vertOffset + (s + 1) * 2;
        var d = vertOffset + (s + 1) * 2 + 1;
        indices.push(a, c, d);
        indices.push(a, d, b);
      }
      vertOffset += (segs + 1) * 2;
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setIndex(indices);
    return geo;
  }

  // Flat section caps on z = 0 facing +Z for back-half cutaway (phi in [PI, 2*PI])
  function buildCutCaps(profile) {
    var n = profile.length;
    var shapeUp = new THREE.Shape();
    var i;
    shapeUp.moveTo(profile[n - 1][0], profile[n - 1][1]);
    for (i = n - 2; i >= 0; i--) {
      shapeUp.lineTo(profile[i][0], profile[i][1]);
    }
    shapeUp.closePath();

    var shapeDn = new THREE.Shape();
    shapeDn.moveTo(profile[0][0], -profile[0][1]);
    for (i = 1; i < n; i++) {
      shapeDn.lineTo(profile[i][0], -profile[i][1]);
    }
    shapeDn.closePath();

    return mergeGeometries([
      new THREE.ShapeGeometry(shapeUp),
      new THREE.ShapeGeometry(shapeDn)
    ]);
  }

  // Watertight solid radial sector between [x0, x1], [r0, r1], [phi0, phi1]
  function buildRadialSector(x0, x1, r0, r1, phi0, phi1, segs) {
    var rect = [
      [x0, r0],
      [x0, r1],
      [x1, r1],
      [x1, r0]
    ];
    var shell = buildRevolvedProfile(rect, segs || 4, phi0, phi1 - phi0);

    var cp0 = Math.cos(phi0), sp0 = Math.sin(phi0);
    var cp1 = Math.cos(phi1), sp1 = Math.sin(phi1);
    var capPos = [
      // Start side face at phi0, normal (-phi): (0, +sp0, -cp0)
      x0, r0 * cp0, r0 * sp0,
      x1, r0 * cp0, r0 * sp0,
      x1, r1 * cp0, r1 * sp0,
      x0, r1 * cp0, r1 * sp0,
      // End side face at phi1, normal (+phi): (0, -sp1, +cp1)
      x0, r0 * cp1, r0 * sp1,
      x1, r0 * cp1, r0 * sp1,
      x1, r1 * cp1, r1 * sp1,
      x0, r1 * cp1, r1 * sp1
    ];
    var capNorm = [
      0, sp0, -cp0, 0, sp0, -cp0, 0, sp0, -cp0, 0, sp0, -cp0,
      0, -sp1, cp1, 0, -sp1, cp1, 0, -sp1, cp1, 0, -sp1, cp1
    ];
    var capIdx = [
      0, 2, 1, 0, 3, 2,
      4, 5, 6, 4, 6, 7
    ];
    var caps = new THREE.BufferGeometry();
    caps.setAttribute('position', new THREE.Float32BufferAttribute(capPos, 3));
    caps.setAttribute('normal', new THREE.Float32BufferAttribute(capNorm, 3));
    caps.setIndex(capIdx);
    return mergeGeometries([shell, caps]);
  }

  // Half-hexagon wrench collar on z <= 0 spanning x in [x0, x1]
  function buildHalfHexCollar(x0, x1, rInner, rCircum) {
    var shape = new THREE.Shape();
    var rx = rCircum * 0.8660254;
    var ry = rCircum * 0.5;
    shape.moveTo(0, -rCircum);
    shape.lineTo(rx, -ry);
    shape.lineTo(rx, ry);
    shape.lineTo(0, rCircum);
    shape.lineTo(0, rInner);
    var arcSegs = 20;
    for (var i = 1; i <= arcSegs; i++) {
      var a = Math.PI * 0.5 - (i / arcSegs) * Math.PI;
      shape.lineTo(rInner * Math.cos(a), rInner * Math.sin(a));
    }
    shape.closePath();

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: x1 - x0,
      bevelEnabled: false,
      curveSegments: 12
    });
    geo.rotateY(Math.PI * 0.5);
    geo.translate(x0, 0, 0);
    return geo;
  }

  // Helical compression spring curve along X-axis with squared ends
  class HelicalSpringCurve extends THREE.Curve {
    constructor(xStart, xEnd, radius, turns) {
      super();
      this.xStart = xStart;
      this.xEnd = xEnd;
      this.radius = radius;
      this.turns = turns;
    }

    getPoint(t, optionalTarget) {
      var target = optionalTarget || new THREE.Vector3();
      var angle = t * this.turns * Math.PI * 2;
      var u;
      if (t < 0.08) {
        u = (t / 0.08) * 0.025;
      } else if (t > 0.92) {
        u = 0.975 + ((t - 0.92) / 0.08) * 0.025;
      } else {
        u = 0.025 + ((t - 0.08) / 0.84) * 0.95;
      }
      var x = this.xStart + (this.xEnd - this.xStart) * u;
      return target.set(
        x,
        this.radius * Math.cos(angle),
        this.radius * Math.sin(angle)
      );
    }
  }

  function addCutawaySolid(group, profile, segs, matBody, matCut) {
    group.add(enableShadows(new THREE.Mesh(
      buildRevolvedProfile(profile, segs, Math.PI, Math.PI),
      matBody
    )));
    group.add(enableShadows(new THREE.Mesh(
      buildCutCaps(profile),
      matCut || MAT.cutFace
    )));
  }

  // Append 5 crisp V-threads going in increasing X from xStart to xStart + count * pitch
  function pushThreadPoints(pts, xStart, pitch, count, rRoot, rCrest) {
    for (var i = 0; i < count; i++) {
      var x0 = xStart + i * pitch;
      pts.push([x0, rRoot]);
      pts.push([x0 + pitch * 0.36, rCrest]);
      pts.push([x0 + pitch * 0.64, rCrest]);
      pts.push([x0 + pitch * 0.96, rRoot]);
    }
  }

  // ===========================================================================
  // 1A. BODY: Male Plug Cutaway Housing (x in [-1.68, +0.22])
  // ===========================================================================
  function buildMaleBody() {
    var group = new THREE.Group();
    group.name = 'Male_Plug_Body';

    var prof = [
      [-1.68, 0.205],
      [-1.68, 0.295],
      [-1.65, 0.335]
    ];
    pushThreadPoints(prof, -1.64, 0.056, 5, 0.315, 0.355);
    prof.push(
      [-1.355, 0.305],
      [-1.340, 0.305],
      [-1.280, 0.305],
      [-1.280, 0.415],
      [-1.000, 0.415],
      [-0.995, 0.455],
      [-0.975, 0.475],
      [-0.820, 0.475],
      [-0.812, 0.452],
      [-0.788, 0.452],
      [-0.780, 0.475],
      [-0.640, 0.475],
      [-0.632, 0.452],
      [-0.608, 0.452],
      [-0.600, 0.475],
      [-0.465, 0.475],
      [-0.440, 0.450],
      [-0.440, 0.355],
      [-0.295, 0.355],
      [-0.252, 0.292],
      [-0.188, 0.292],
      [-0.145, 0.355],
      [ 0.190, 0.355],
      [ 0.220, 0.315],
      [ 0.220, 0.205],
      [ 0.160, 0.205],
      [ 0.100, 0.240],
      [-1.020, 0.240],
      [-1.045, 0.205]
    );
    addCutawaySolid(group, prof, 32, MAT.maleSteel, MAT.cutFace);

    // Beveled-flank half-hex wrench collar (x in [-1.27, -1.01])
    group.add(enableShadows(new THREE.Mesh(
      buildHalfHexCollar(-1.27, -1.01, 0.416, 0.535),
      MAT.darkSteel
    )));

    // Internal perforated copper spring-seat spider at x in [-1.02, -0.98]
    var spiderGeos = [];
    spiderGeos.push(buildRadialSector(-1.020, -0.980, 0.155, 0.238, Math.PI, Math.PI + 0.42, 4));
    spiderGeos.push(buildRadialSector(-1.020, -0.980, 0.155, 0.238, Math.PI + 1.15, Math.PI + 1.99, 6));
    spiderGeos.push(buildRadialSector(-1.020, -0.980, 0.155, 0.238, 2 * Math.PI - 0.42, 2 * Math.PI, 4));
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(spiderGeos), MAT.copper)));

    return group;
  }

  // ===========================================================================
  // 1B. BODY: Female Socket Cutaway Housing (x in [-0.42, +1.68])
  // ===========================================================================
  function buildFemaleBody() {
    var group = new THREE.Group();
    group.name = 'Female_Socket_Body';

    // Front nose ring ahead of ball detent cage (x in [-0.42, -0.290])
    var noseProf = [
      [-0.420, 0.390],
      [-0.420, 0.416],
      [-0.405, 0.428],
      [-0.390, 0.428],
      [-0.390, 0.398],
      [-0.354, 0.398],
      [-0.354, 0.428],
      [-0.290, 0.428],
      [-0.290, 0.362],
      [-0.392, 0.362]
    ];
    addCutawaySolid(group, noseProf, 32, MAT.femaleSteel, MAT.cutFace);

    // 7 axial ball-cage struts bridging [-0.290, -0.150] between the 6 back-half ball pockets
    var strutGeos = [];
    var halfW = 0.058;
    strutGeos.push(buildRadialSector(-0.290, -0.150, 0.362, 0.428, Math.PI, Math.PI + halfW, 2));
    for (var k = 1; k <= 5; k++) {
      var pc = Math.PI + k * (Math.PI / 6);
      strutGeos.push(buildRadialSector(-0.290, -0.150, 0.362, 0.428, pc - halfW, pc + halfW, 2));
    }
    strutGeos.push(buildRadialSector(-0.290, -0.150, 0.362, 0.428, 2 * Math.PI - halfW, 2 * Math.PI, 2));
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(strutGeos), MAT.femaleSteel)));

    // Main female socket body behind ball cage (x in [-0.150, +1.68])
    var bodyProf = [
      [-0.150, 0.362],
      [-0.150, 0.428],
      [-0.130, 0.472],
      [ 0.560, 0.472],
      [ 0.560, 0.585],
      [ 0.580, 0.598],
      [ 0.650, 0.598],
      [ 0.675, 0.535],
      [ 0.780, 0.535],
      [ 0.788, 0.510],
      [ 0.812, 0.510],
      [ 0.820, 0.535],
      [ 0.980, 0.535],
      [ 1.000, 0.495],
      [ 1.000, 0.415],
      [ 1.280, 0.415],
      [ 1.280, 0.305],
      [ 1.355, 0.305]
    ];
    pushThreadPoints(bodyProf, 1.360, 0.056, 5, 0.315, 0.355);
    bodyProf.push(
      [ 1.650, 0.335],
      [ 1.680, 0.295],
      [ 1.680, 0.205],
      [ 1.205, 0.205],
      [ 1.180, 0.275],
      [ 0.355, 0.275],
      [ 0.335, 0.298],
      [ 0.235, 0.298],
      [ 0.235, 0.362],
      [ 0.128, 0.362],
      [ 0.128, 0.420],
      [ 0.064, 0.420],
      [ 0.064, 0.362],
      [-0.004, 0.362],
      [-0.004, 0.420],
      [-0.068, 0.420],
      [-0.068, 0.362]
    );
    addCutawaySolid(group, bodyProf, 32, MAT.femaleSteel, MAT.cutFace);

    // Brass conical valve-seat bushing nested into throat [0.237, 0.353]
    var seatProf = [
      [0.237, 0.218],
      [0.237, 0.296],
      [0.335, 0.296],
      [0.353, 0.273],
      [0.290, 0.218]
    ];
    addCutawaySolid(group, seatProf, 32, MAT.brass, MAT.brass);

    // Female half-hex wrench collar (x in [+1.01, +1.27])
    group.add(enableShadows(new THREE.Mesh(
      buildHalfHexCollar(1.01, 1.27, 0.416, 0.535),
      MAT.darkSteel
    )));

    // Internal perforated copper spring-seat spider at x in [+1.14, +1.18]
    var spiderGeos = [];
    spiderGeos.push(buildRadialSector(1.140, 1.180, 0.162, 0.273, Math.PI, Math.PI + 0.42, 4));
    spiderGeos.push(buildRadialSector(1.140, 1.180, 0.162, 0.273, Math.PI + 1.15, Math.PI + 1.99, 6));
    spiderGeos.push(buildRadialSector(1.140, 1.180, 0.162, 0.273, 2 * Math.PI - 0.42, 2 * Math.PI, 4));
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(spiderGeos), MAT.copper)));

    return group;
  }

  // ===========================================================================
  // 2A. POPPET: Male Flat-Face Poppet Valve (x in [-0.62, +0.216])
  // ===========================================================================
  function buildMalePoppet() {
    var group = new THREE.Group();
    group.name = 'Male_Poppet_Valve';

    // Turned copper valve core + guide stem + O-ring groove
    var coreProf = [
      [-0.620, 0.000],
      [-0.620, 0.068],
      [-0.600, 0.088],
      [-0.360, 0.088],
      [-0.330, 0.088],
      [-0.330, 0.105],
      [-0.140, 0.105],
      [-0.020, 0.212],
      [ 0.024, 0.212],
      [ 0.024, 0.170],
      [ 0.080, 0.170],
      [ 0.080, 0.212],
      [ 0.100, 0.212],
      [ 0.145, 0.160],
      [ 0.186, 0.160],
      [ 0.186, 0.000]
    ];
    group.add(enableShadows(new THREE.Mesh(
      buildRevolvedProfile(coreProf, 36, 0, Math.PI * 2),
      MAT.copper
    )));

    // Polished steel flat-face front mating cap (x in [+0.186, +0.216])
    var capProf = [
      [0.186, 0.000],
      [0.186, 0.160],
      [0.206, 0.160],
      [0.216, 0.146],
      [0.216, 0.075],
      [0.212, 0.070],
      [0.212, 0.000]
    ];
    group.add(enableShadows(new THREE.Mesh(
      buildRevolvedProfile(capProf, 36, 0, Math.PI * 2),
      MAT.brightSteel
    )));

    // Brass spring-seat thrust collar (x in [-0.360, -0.330])
    var collarProf = [
      [-0.360, 0.089],
      [-0.360, 0.208],
      [-0.352, 0.216],
      [-0.336, 0.216],
      [-0.330, 0.208],
      [-0.330, 0.089]
    ];
    group.add(enableShadows(new THREE.Mesh(
      buildRevolvedProfile(collarProf, 36, 0, Math.PI * 2),
      MAT.brass
    )));

    // 4 fluted radial stabilizer vanes (at 45, 135, 225, 315 deg) leaving wide flow channels
    var finGeos = [];
    for (var f = 0; f < 4; f++) {
      var a = (f + 0.5) * Math.PI * 0.5;
      finGeos.push(buildRadialSector(-0.328, -0.045, 0.102, 0.230, a - 0.13, a + 0.13, 3));
    }
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(finGeos), MAT.copper)));

    return group;
  }

  // ===========================================================================
  // 2B. POPPET: Female Flat-Face Poppet Valve (x in [+0.224, +0.90])
  // ===========================================================================
  function buildFemalePoppet() {
    var group = new THREE.Group();
    group.name = 'Female_Poppet_Valve';

    // Polished steel flat-face front mating cap (x in [+0.224, +0.256])
    var capProf = [
      [0.224, 0.000],
      [0.224, 0.072],
      [0.228, 0.076],
      [0.224, 0.150],
      [0.236, 0.164],
      [0.256, 0.164],
      [0.256, 0.000]
    ];
    group.add(enableShadows(new THREE.Mesh(
      buildRevolvedProfile(capProf, 36, 0, Math.PI * 2),
      MAT.brightSteel
    )));

    // Turned brass valve core + O-ring groove + rear guide stem
    var coreProf = [
      [0.256, 0.000],
      [0.256, 0.164],
      [0.312, 0.164],
      [0.365, 0.226],
      [0.388, 0.226],
      [0.388, 0.182],
      [0.444, 0.182],
      [0.444, 0.226],
      [0.478, 0.226],
      [0.545, 0.112],
      [0.620, 0.112],
      [0.620, 0.092],
      [0.880, 0.092],
      [0.900, 0.072],
      [0.900, 0.000]
    ];
    group.add(enableShadows(new THREE.Mesh(
      buildRevolvedProfile(coreProf, 36, 0, Math.PI * 2),
      MAT.brass
    )));

    // Copper spring-seat thrust collar (x in [+0.620, +0.650])
    var collarProf = [
      [0.620, 0.093],
      [0.620, 0.224],
      [0.628, 0.232],
      [0.642, 0.232],
      [0.650, 0.224],
      [0.650, 0.093]
    ];
    group.add(enableShadows(new THREE.Mesh(
      buildRevolvedProfile(collarProf, 36, 0, Math.PI * 2),
      MAT.copper
    )));

    // 4 fluted radial stabilizer vanes inside female chamber
    var finGeos = [];
    for (var f = 0; f < 4; f++) {
      var a = (f + 0.5) * Math.PI * 0.5;
      finGeos.push(buildRadialSector(0.475, 0.618, 0.110, 0.264, a - 0.13, a + 0.13, 3));
    }
    group.add(enableShadows(new THREE.Mesh(mergeGeometries(finGeos), MAT.brass)));

    return group;
  }

  // ===========================================================================
  // 3. SPRING: Helical Compression Springs via HelicalSpringCurve + TubeGeometry
  // ===========================================================================
  function buildHelicalSpring(name, xStart, xEnd, coilRadius, wireRadius, turns, tubularSegs, stretchAmt) {
    var group = new THREE.Group();
    group.name = name;
    var midX = (xStart + xEnd) * 0.5;
    group.position.set(midX, 0, 0);

    var curve = new HelicalSpringCurve(xStart - midX, xEnd - midX, coilRadius, turns);
    var tubeGeo = new THREE.TubeGeometry(curve, tubularSegs, wireRadius, 10, false);

    // Cap both cut wire ends so tubes are closed solids
    var capGeo = new THREE.SphereGeometry(wireRadius * 0.99, 8, 6);
    var p0 = curve.getPoint(0);
    var p1 = curve.getPoint(1);
    var end0 = capGeo.clone();
    end0.translate(p0.x, p0.y, p0.z);
    var end1 = capGeo.clone();
    end1.translate(p1.x, p1.y, p1.z);

    var springMesh = enableShadows(new THREE.Mesh(
      mergeGeometries([tubeGeo, end0, end1]),
      MAT.springSteel
    ));
    group.add(springMesh);

    // Subtle decompression expansion as coupling explodes
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      springMesh.scale.x = 1 + stretchAmt * u;
    };

    return group;
  }

  // ===========================================================================
  // 4. ORING: Precision Elastomer Torus O-Rings
  // ===========================================================================
  function buildORing(name, xPos, majorR, tubeR) {
    var group = new THREE.Group();
    group.name = name;
    group.position.set(xPos, 0, 0);

    var geo = new THREE.TorusGeometry(majorR, tubeR, 14, 40);
    geo.rotateY(Math.PI * 0.5);
    group.add(enableShadows(new THREE.Mesh(geo, MAT.elastomer)));
    return group;
  }

  // ===========================================================================
  // 5A. LOCK: Ring of 12 Chrome-Steel Locking Balls (InstancedMesh)
  // ===========================================================================
  function buildLockingBalls() {
    var group = new THREE.Group();
    group.name = 'Locking_Ball_Ring';
    group.position.set(-0.220, 0, 0);

    var BALL_COUNT = 12;
    var BASE_R = 0.364;
    var EXPAND_R = 0.095;
    var ballGeo = new THREE.SphereGeometry(0.064, 18, 12);

    var items = [];
    var angles = [];
    for (var i = 0; i < BALL_COUNT; i++) {
      var phi = (i + 0.5) * (Math.PI * 2 / BALL_COUNT);
      angles.push(phi);
      items.push({
        x: 0,
        y: BASE_R * Math.cos(phi),
        z: BASE_R * Math.sin(phi)
      });
    }

    var ballsInst = buildInstanced(ballGeo, MAT.chromeBall, items);
    group.add(ballsInst);

    // Balls unseat radially outward as coupling unlocks during explode
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      var r = BASE_R + EXPAND_R * u;
      var arr = ballsInst.instanceMatrix.array;
      for (var k = 0; k < BALL_COUNT; k++) {
        arr[k * 16 + 13] = r * Math.cos(angles[k]);
        arr[k * 16 + 14] = r * Math.sin(angles[k]);
      }
      ballsInst.instanceMatrix.needsUpdate = true;
    };

    return group;
  }

  // ===========================================================================
  // 5B. LOCK: Outer Sliding Locking Sleeve (single vermilion accent) + Snap Ring
  // ===========================================================================
  function buildLockingSleeve() {
    var group = new THREE.Group();
    group.name = 'Outer_Locking_Sleeve';

    // Longitudinal half-cutaway sleeve with outer grip V-grooves & inner ball locking cam
    var sleeveProf = [
      [-0.342, 0.440],
      [-0.342, 0.515],
      [-0.285, 0.628],
      [-0.268, 0.646],
      [-0.148, 0.646],
      [-0.130, 0.610],
      [-0.104, 0.610],
      [-0.088, 0.648],
      [-0.028, 0.648],
      [-0.012, 0.610],
      [ 0.014, 0.610],
      [ 0.030, 0.648],
      [ 0.090, 0.648],
      [ 0.106, 0.610],
      [ 0.132, 0.610],
      [ 0.148, 0.648],
      [ 0.208, 0.648],
      [ 0.224, 0.610],
      [ 0.250, 0.610],
      [ 0.266, 0.648],
      [ 0.345, 0.648],
      [ 0.362, 0.646],
      [ 0.480, 0.646],
      [ 0.515, 0.630],
      [ 0.542, 0.592],
      [ 0.542, 0.554],
      [ 0.085, 0.554],
      [ 0.085, 0.484],
      [-0.140, 0.484],
      [-0.148, 0.436],
      [-0.246, 0.436],
      [-0.272, 0.502],
      [-0.318, 0.502],
      [-0.322, 0.440]
    ];
    addCutawaySolid(group, sleeveProf, 34, MAT.lockSleeve, MAT.brightSteel);

    // Integral CNC-knurled longitudinal grip ribs on fore & aft collar bands (InstancedMesh)
    var knurlGeo = new THREE.BoxGeometry(0.102, 0.018, 0.022);
    var knurlItems = [];
    var ribCount = 15;
    var bandXs = [-0.208, 0.422];
    for (var b = 0; b < bandXs.length; b++) {
      for (var r = 0; r < ribCount; r++) {
        var phi = Math.PI + 0.12 + (r / (ribCount - 1)) * (Math.PI - 0.24);
        knurlItems.push({
          x: bandXs[b],
          y: 0.651 * Math.cos(phi),
          z: 0.651 * Math.sin(phi),
          rx: phi
        });
      }
    }
    group.add(buildInstanced(knurlGeo, MAT.lockSleeve, knurlItems));

    // Front spring-steel retaining snap ring (split C-clip with plier lug ears)
    var clipGrp = new THREE.Group();
    clipGrp.name = 'Retaining_Snap_Ring';
    var gapHalf = 0.28;
    var clipStart = Math.PI * 0.5 + gapHalf;
    var clipEnd = Math.PI * 2.5 - gapHalf;
    var clipGeos = [
      buildRadialSector(-0.382, -0.358, 0.404, 0.474, clipStart, clipEnd, 36),
      buildRadialSector(-0.382, -0.358, 0.430, 0.508, clipStart, clipStart + 0.16, 3),
      buildRadialSector(-0.382, -0.358, 0.430, 0.508, clipEnd - 0.16, clipEnd, 3)
    ];
    clipGrp.add(enableShadows(new THREE.Mesh(mergeGeometries(clipGeos), MAT.clipSteel)));
    group.add(clipGrp);

    // Snap ring separates cleanly forward from the lifted sleeve on explode
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      clipGrp.position.x = -0.24 * u;
    };

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable Quick-Disconnect Parts
  // Allowed IDs ONLY: 'poppet', 'spring', 'oring', 'body', 'lock'
  // ===========================================================================
  var parts = [];

  // Male side rear-to-front
  parts.push({ id: 'oring',  obj: buildORing('Male_Port_ORing', -1.310, 0.336, 0.023), ex: [-2.91, 0, 0] });
  parts.push({ id: 'body',   obj: buildMaleBody(), ex: [-2.36, 0, 0] });
  parts.push({ id: 'spring', obj: buildHelicalSpring('Male_Valve_Spring', -0.952, -0.388, 0.166, 0.022, 7.5, 136, 0.12), ex: [-1.00, 0, 0] });
  parts.push({ id: 'poppet', obj: buildMalePoppet(), ex: [-0.60, 0, 0] });
  parts.push({ id: 'oring',  obj: buildORing('Male_Poppet_ORing', 0.052, 0.193, 0.020), ex: [-0.30, 0, 0] });

  // Central dual redundant inter-body coupling O-rings
  parts.push({ id: 'oring',  obj: buildORing('Coupling_Seal_Primary', -0.036, 0.388, 0.026), ex: [-0.08, 0, 0] });
  parts.push({ id: 'oring',  obj: buildORing('Coupling_Seal_Secondary', 0.096, 0.388, 0.026), ex: [-0.07, 0, 0] });

  // Female side front-to-rear
  parts.push({ id: 'oring',  obj: buildORing('Female_Poppet_ORing', 0.416, 0.206, 0.021), ex: [-0.26, 0, 0] });
  parts.push({ id: 'poppet', obj: buildFemalePoppet(), ex: [0.05, 0, 0] });
  parts.push({ id: 'spring', obj: buildHelicalSpring('Female_Valve_Spring', 0.680, 1.110, 0.184, 0.023, 6.5, 124, 0.12), ex: [0.42, 0, 0] });
  parts.push({ id: 'lock',   obj: buildLockingBalls(), ex: [1.98, 0, 0] });
  parts.push({ id: 'body',   obj: buildFemaleBody(), ex: [2.40, 0, 0] });
  parts.push({ id: 'oring',  obj: buildORing('Female_Port_ORing', 1.310, 0.336, 0.023), ex: [2.95, 0, 0] });

  // Concentric outer female locking mechanism (sleeve lifts up, return spring drops down)
  parts.push({ id: 'lock',   obj: buildLockingSleeve(), ex: [2.40, 1.56, 0] });
  parts.push({ id: 'spring', obj: buildHelicalSpring('Sleeve_Return_Spring', 0.119, 0.527, 0.514, 0.025, 5.5, 136, 0.14), ex: [2.40, -1.44, 0] });

  return parts;
};
