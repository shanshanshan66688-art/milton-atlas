window.GEMINI_MODELS = window.GEMINI_MODELS || {};

window.GEMINI_MODELS.gt_comb = function (THREE) {
  var parts = [];
  var PI = Math.PI;
  var TWO_PI = PI * 2;

  // --- Shared PBR Materials (tuned for warm paper background) ---
  var matSteelLight = new THREE.MeshStandardMaterial({
    color: 0xb6bec6, metalness: 0.78, roughness: 0.30
  });
  var matSteelMid = new THREE.MeshStandardMaterial({
    color: 0x7e8792, metalness: 0.74, roughness: 0.38
  });
  var matSteelDark = new THREE.MeshStandardMaterial({
    color: 0x4b535e, metalness: 0.70, roughness: 0.44
  });
  var matGunmetal = new THREE.MeshStandardMaterial({
    color: 0x2e343c, metalness: 0.64, roughness: 0.52
  });
  var matAlloyWarm = new THREE.MeshStandardMaterial({
    color: 0x958f86, metalness: 0.68, roughness: 0.42
  });
  var matCeramic = new THREE.MeshStandardMaterial({
    color: 0xd6cfc2, metalness: 0.08, roughness: 0.74
  });
  var matCopper = new THREE.MeshStandardMaterial({
    color: 0xb97240, metalness: 0.84, roughness: 0.28
  });
  var matBronzeDark = new THREE.MeshStandardMaterial({
    color: 0x89532e, metalness: 0.78, roughness: 0.38
  });
  var matCrimson = new THREE.MeshStandardMaterial({
    color: 0xc13a2a, metalness: 0.24, roughness: 0.38
  });

  // --- Custom Curve Classes (ES6 class extends THREE.Curve) ---
  class HelixCurve extends THREE.Curve {
    constructor(radius, pitch, turns, startAngle) {
      super();
      this.radius = radius;
      this.pitch = pitch;
      this.turns = turns;
      this.startAngle = startAngle || 0;
    }
    getPoint(t) {
      var a = this.startAngle + t * this.turns * TWO_PI;
      return new THREE.Vector3(
        Math.cos(a) * this.radius,
        -t * this.pitch * this.turns,
        Math.sin(a) * this.radius
      );
    }
  }

  class ArcLineCurve extends THREE.Curve {
    constructor(pts) {
      super();
      this.cat = new THREE.CatmullRomCurve3(pts);
    }
    getPoint(t) {
      return this.cat.getPoint(t);
    }
  }

  // --- Geometry & Assembly Helpers ---
  function addMesh(parent, geo, mat, px, py, pz, rx, ry, rz) {
    var m = new THREE.Mesh(geo, mat);
    if (px || py || pz) m.position.set(px || 0, py || 0, pz || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    parent.add(m);
    return m;
  }

  // Cylinder aligned along X axis, centered at (cx, cy, cz)
  function addXCyl(parent, rTop, rBot, len, seg, mat, cx, cy, cz, open) {
    var g = new THREE.CylinderGeometry(rTop, rBot, len, seg, 1, !!open);
    return addMesh(parent, g, mat, cx, cy, cz, 0, 0, -PI / 2);
  }

  // LatheGeometry oriented along X axis: pts = [[r, x], ...]
  function addXLathe(parent, pts, seg, mat, ox, oy, oz) {
    var v2 = [];
    for (var i = 0; i < pts.length; i++) {
      v2.push(new THREE.Vector2(pts[i][0], pts[i][1]));
    }
    var g = new THREE.LatheGeometry(v2, seg);
    return addMesh(parent, g, mat, ox || 0, oy || 0, oz || 0, 0, 0, -PI / 2);
  }

  // LatheGeometry oriented along Y axis: pts = [[r, y], ...]
  function addYLathe(parent, pts, seg, mat, ox, oy, oz) {
    var v2 = [];
    for (var i = 0; i < pts.length; i++) {
      v2.push(new THREE.Vector2(pts[i][0], pts[i][1]));
    }
    var g = new THREE.LatheGeometry(v2, seg);
    return addMesh(parent, g, mat, ox || 0, oy || 0, oz || 0);
  }

  // LatheGeometry oriented along Z axis: pts = [[r, z], ...]
  function addZLathe(parent, pts, seg, mat, ox, oy, oz) {
    var v2 = [];
    for (var i = 0; i < pts.length; i++) {
      v2.push(new THREE.Vector2(pts[i][0], pts[i][1]));
    }
    var g = new THREE.LatheGeometry(v2, seg);
    return addMesh(parent, g, mat, ox || 0, oy || 0, oz || 0, PI / 2, 0, 0);
  }

  // Torus in YZ plane (normal along X)
  function addXTorus(parent, R, r, rSeg, tSeg, mat, cx, cy, cz) {
    var g = new THREE.TorusGeometry(R, r, rSeg, tSeg);
    return addMesh(parent, g, mat, cx || 0, cy || 0, cz || 0, 0, PI / 2, 0);
  }

  // Hex bolt + washer pointing along +X or -X
  function addXHexBolt(parent, x, y, z, radius, height, dir, matHead, matWash) {
    var s = dir >= 0 ? 1 : -1;
    var wH = height * 0.28;
    addXCyl(parent, radius * 1.32, radius * 1.32, wH, 8, matWash || matSteelLight,
      x + s * wH * 0.5, y, z);
    addXCyl(parent, radius, radius, height, 6, matHead || matSteelDark,
      x + s * (wH + height * 0.5), y, z);
  }

  // Hex bolt + washer pointing along +Y or -Y
  function addYHexBolt(parent, x, y, z, radius, height, dir, matHead, matWash) {
    var s = dir >= 0 ? 1 : -1;
    var wH = height * 0.28;
    addMesh(parent, new THREE.CylinderGeometry(radius * 1.3, radius * 1.3, wH, 8),
      matWash || matSteelLight, x, y + s * wH * 0.5, z);
    addMesh(parent, new THREE.CylinderGeometry(radius, radius, height, 6),
      matHead || matSteelDark, x, y + s * (wH + height * 0.5), z);
  }

  // Hex bolt + washer pointing along +Z or -Z
  function addZHexBolt(parent, x, y, z, radius, height, dir, matHead, matWash) {
    var s = dir >= 0 ? 1 : -1;
    var wH = height * 0.28;
    addMesh(parent, new THREE.CylinderGeometry(radius * 1.3, radius * 1.3, wH, 8),
      matWash || matSteelLight, x, y, z + s * wH * 0.5, PI / 2, 0, 0);
    addMesh(parent, new THREE.CylinderGeometry(radius, radius, height, 6),
      matHead || matSteelDark, x, y, z + s * (wH + height * 0.5), PI / 2, 0, 0);
  }

  // Circle of X-axis hex bolts
  function addXBoltCircle(parent, x, radius, count, boltR, boltH, dir, phase, mat) {
    var ph = phase || 0;
    for (var i = 0; i < count; i++) {
      var a = ph + (i / count) * TWO_PI;
      addXHexBolt(parent, x, Math.sin(a) * radius, Math.cos(a) * radius,
        boltR, boltH, dir, mat);
    }
  }

  // Thick cylindrical sector shell along X (for clamshell flowsleeve)
  function buildThickArcShell(x0, x1, rIn, rOut, a0, a1, nA, nX) {
    var pos = [];
    var idx = [];
    var ringStride = nA + 1;

    // 0: outer surface, 1: inner surface
    for (var s = 0; s < 2; s++) {
      var r = s === 0 ? rOut : rIn;
      for (var ix = 0; ix <= nX; ix++) {
        var x = x0 + (x1 - x0) * (ix / nX);
        for (var ia = 0; ia <= nA; ia++) {
          var a = a0 + (a1 - a0) * (ia / nA);
          // y = sin(a)*r, z = cos(a)*r (angle 0 is +Z, PI/2 is +Y)
          pos.push(x, Math.sin(a) * r, Math.cos(a) * r);
        }
      }
    }

    var outerBase = 0;
    var innerBase = (nX + 1) * ringStride;

    // Outer & inner quads
    for (var ix2 = 0; ix2 < nX; ix2++) {
      for (var ia2 = 0; ia2 < nA; ia2++) {
        var o0 = outerBase + ix2 * ringStride + ia2;
        var o1 = o0 + ringStride;
        var o2 = o1 + 1;
        var o3 = o0 + 1;
        idx.push(o0, o1, o2, o0, o2, o3);

        var i0 = innerBase + ix2 * ringStride + ia2;
        var i1 = i0 + ringStride;
        var i2 = i1 + 1;
        var i3 = i0 + 1;
        idx.push(i0, i2, i1, i0, i3, i2);
      }
    }

    // End caps at x0 and x1
    for (var ia3 = 0; ia3 < nA; ia3++) {
      var fo0 = outerBase + ia3;
      var fo1 = fo0 + 1;
      var fi0 = innerBase + ia3;
      var fi1 = fi0 + 1;
      idx.push(fo0, fo1, fi1, fo0, fi1, fi0);

      var bo0 = outerBase + nX * ringStride + ia3;
      var bo1 = bo0 + 1;
      var bi0 = innerBase + nX * ringStride + ia3;
      var bi1 = bi0 + 1;
      idx.push(bo0, bi1, bo1, bo0, bi0, bi1);
    }

    // Longitudinal side edge caps at a0 and a1
    for (var ix3 = 0; ix3 < nX; ix3++) {
      var ao0 = outerBase + ix3 * ringStride;
      var ao1 = ao0 + ringStride;
      var ai0 = innerBase + ix3 * ringStride;
      var ai1 = ai0 + ringStride;
      idx.push(ao0, ai1, ao1, ao0, ai0, ai1);

      var eo0 = outerBase + ix3 * ringStride + nA;
      var eo1 = eo0 + ringStride;
      var ei0 = innerBase + ix3 * ringStride + nA;
      var ei1 = ei0 + ringStride;
      idx.push(eo0, eo1, ei1, eo0, ei1, ei0);
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  }

  // Nozzle ring layout constants (shared across endcover, nozzle, liner cap)
  var NOZ_COUNT = 5;
  var NOZ_RING_R = 0.28;
  var NOZ_ANGLES = [];
  for (var ni = 0; ni < NOZ_COUNT; ni++) {
    NOZ_ANGLES.push((ni / NOZ_COUNT) * TWO_PI + PI / 10);
  }

  // =========================================================================
  // 1. ENDCOVER — 端盖与燃料分配 (x: -1.80 to -1.42)
  // =========================================================================
  function buildEndcover() {
    var g = new THREE.Group();

    // Main forged stepped flange plate
    addXLathe(g, [
      [0.09, -1.42], [0.58, -1.42], [0.58, -1.445], [0.76, -1.445],
      [0.78, -1.465], [0.78, -1.565], [0.755, -1.585], [0.64, -1.585],
      [0.62, -1.61], [0.56, -1.645], [0.24, -1.645], [0.22, -1.69],
      [0.14, -1.72], [0.09, -1.72]
    ], 24, matSteelMid);

    // Machined inner mounting face ring
    addXLathe(g, [
      [0.13, -1.42], [0.43, -1.42], [0.43, -1.44], [0.13, -1.44]
    ], 20, matSteelLight);

    // Outer chamfered flange rim highlight
    addXTorus(g, 0.77, 0.014, 6, 24, matSteelLight, -1.515, 0, 0);

    // 16 perimeter flange mounting bolts (front & back faces)
    addXBoltCircle(g, -1.585, 0.705, 16, 0.022, 0.032, -1, PI / 16, matSteelDark);

    // 8 radial stiffening gusset ribs on rear face
    for (var i = 0; i < 8; i++) {
      var a = (i / 8) * TWO_PI + PI / 8;
      var rib = new THREE.Group();
      addMesh(rib, new THREE.BoxGeometry(0.085, 0.024, 0.24), matSteelDark, -1.61, 0, 0.43);
      addMesh(rib, new THREE.BoxGeometry(0.055, 0.024, 0.14), matSteelDark, -1.645, 0, 0.35);
      rib.rotation.x = a;
      g.add(rib);
    }

    // Main circular fuel distribution manifold ring (copper)
    addXTorus(g, 0.47, 0.044, 10, 24, matCopper, -1.70, 0, 0);

    // Secondary pilot/purge ring (smaller, brushed steel)
    addXTorus(g, 0.28, 0.024, 8, 20, matSteelLight, -1.73, 0, 0);

    // 4 manifold clamp brackets holding the copper ring to the endcover
    for (var c = 0; c < 4; c++) {
      var ca = (c / 4) * TWO_PI + PI / 4;
      var cy = Math.sin(ca) * 0.47;
      var cz = Math.cos(ca) * 0.47;
      addXCyl(g, 0.022, 0.026, 0.07, 8, matSteelDark, -1.645, cy, cz);
      var strap = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.011, 6, 12), matSteelDark);
      strap.position.set(-1.70, cy, cz);
      strap.rotation.x = ca;
      g.add(strap);
    }

    // 5 curved fuel feed elbows from manifold ring into the 5 nozzle ports
    for (var n = 0; n < NOZ_COUNT; n++) {
      var na = NOZ_ANGLES[n];
      var sA = Math.sin(na);
      var cA = Math.cos(na);

      // Port boss on endcover rear face
      addXCyl(g, 0.055, 0.062, 0.04, 10, matSteelLight, -1.655, sA * NOZ_RING_R, cA * NOZ_RING_R);
      // Hex union nut
      addXCyl(g, 0.042, 0.042, 0.032, 6, matBronzeDark, -1.685, sA * NOZ_RING_R, cA * NOZ_RING_R);

      // Curved copper jumper pipe from R=0.47 to R=0.28
      var curve = new ArcLineCurve([
        new THREE.Vector3(-1.70, sA * 0.47, cA * 0.47),
        new THREE.Vector3(-1.77, sA * 0.43, cA * 0.43),
        new THREE.Vector3(-1.77, sA * 0.31, cA * 0.31),
        new THREE.Vector3(-1.69, sA * NOZ_RING_R, cA * NOZ_RING_R)
      ]);
      addMesh(g, new THREE.TubeGeometry(curve, 12, 0.021, 8, false), matCopper);

      // Nozzle receptacle recess on inner face
      addXCyl(g, 0.072, 0.072, 0.016, 12, matGunmetal, -1.425, sA * NOZ_RING_R, cA * NOZ_RING_R);
    }

    // Central pilot fuel supply boss + axial inlet flange
    addXLathe(g, [
      [0.045, -1.72], [0.095, -1.72], [0.095, -1.77],
      [0.125, -1.77], [0.125, -1.805], [0.055, -1.805],
      [0.055, -1.835], [0.038, -1.835]
    ], 14, matSteelLight);
    addXTorus(g, 0.078, 0.014, 6, 14, matCrimson, -1.788, 0, 0);
    addXBoltCircle(g, -1.805, 0.098, 4, 0.012, 0.018, -1, PI / 4, matSteelDark);

    // Two radial main fuel supply inlet flanges (+Y and -Y+Z angled)
    var inletAngles = [PI / 2, -PI * 0.35];
    for (var k = 0; k < inletAngles.length; k++) {
      var ia = inletAngles[k];
      var ig = new THREE.Group();
      ig.position.set(-1.70, 0, 0);
      ig.rotation.x = ia;
      // Radial pipe stub out along +Z in local frame
      addZLathe(ig, [
        [0.038, 0.47], [0.044, 0.56], [0.078, 0.58],
        [0.078, 0.62], [0.042, 0.62], [0.034, 0.65]
      ], 12, matSteelLight);
      addMesh(ig, new THREE.CylinderGeometry(0.052, 0.052, 0.018, 12),
        matCrimson, 0, 0, 0.635, PI / 2, 0, 0);
      for (var b = 0; b < 4; b++) {
        var ba = (b / 4) * TWO_PI + PI / 4;
        addZHexBolt(ig, Math.cos(ba) * 0.062, Math.sin(ba) * 0.062, 0.62, 0.009, 0.015, 1);
      }
      g.add(ig);
    }

    // Lifting lug at top edge of endcover flange
    var lug = new THREE.Group();
    addMesh(lug, new THREE.BoxGeometry(0.06, 0.11, 0.12), matSteelDark, -1.515, 0.81, 0);
    addXCyl(lug, 0.032, 0.032, 0.066, 10, matGunmetal, -1.515, 0.835, 0);
    g.add(lug);

    return g;
  }

  // =========================================================================
  // 2. PILOT — 值班喷嘴，在中心 (x: -1.42 to -0.76)
  // =========================================================================
  function buildPilot() {
    var g = new THREE.Group();

    // Mounting flange at x = -1.42
    addXLathe(g, [
      [0.055, -1.42], [0.122, -1.42], [0.122, -1.385],
      [0.105, -1.375], [0.082, -1.375], [0.082, -1.34]
    ], 16, matSteelLight);
    addXBoltCircle(g, -1.385, 0.102, 4, 0.011, 0.018, 1, 0, matSteelDark);

    // Main stepped pilot barrel
    addXLathe(g, [
      [0.080, -1.34], [0.080, -1.16], [0.072, -1.14],
      [0.072, -0.96], [0.086, -0.94], [0.086, -0.84],
      [0.068, -0.785], [0.044, -0.765], [0.028, -0.765]
    ], 16, matSteelMid);

    // Copper dual sealing O-rings on barrel
    addXTorus(g, 0.081, 0.009, 6, 16, matCopper, -1.28, 0, 0);
    addXTorus(g, 0.081, 0.009, 6, 16, matCopper, -1.22, 0, 0);

    // Outer pilot swirler shroud (chamfered cone-cylinder)
    addXLathe(g, [
      [0.118, -0.98], [0.124, -0.96], [0.124, -0.83],
      [0.112, -0.78], [0.102, -0.78], [0.108, -0.83],
      [0.108, -0.96], [0.104, -0.98]
    ], 18, matAlloyWarm);

    // Crimson thermal indicator band around pilot shroud
    addXTorus(g, 0.123, 0.008, 6, 18, matCrimson, -0.89, 0, 0);

    // 12 angled axial swirler vanes between barrel (r=0.084) and shroud (r=0.108)
    for (var v = 0; v < 12; v++) {
      var va = (v / 12) * TWO_PI;
      var vane = new THREE.Group();
      var blade = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.028, 0.008), matBronzeDark);
      blade.position.set(-0.90, 0.095, 0);
      blade.rotation.y = 0.58; // 33 deg swirl pitch
      vane.add(blade);
      vane.rotation.x = va;
      g.add(vane);
    }

    // Diffusion fuel tip face: copper cone + 6 fuel injection ports + center bore
    addXLathe(g, [
      [0.056, -0.82], [0.056, -0.785], [0.036, -0.76], [0.018, -0.76]
    ], 14, matCopper);
    addXCyl(g, 0.018, 0.018, 0.015, 10, matGunmetal, -0.764, 0, 0);
    for (var p = 0; p < 6; p++) {
      var pa = (p / 6) * TWO_PI;
      addXCyl(g, 0.007, 0.007, 0.012, 8, matGunmetal,
        -0.772, Math.sin(pa) * 0.044, Math.cos(pa) * 0.044);
    }

    // 3 radial centering standoffs near flange
    for (var s = 0; s < 3; s++) {
      var sa = (s / 3) * TWO_PI + PI / 6;
      var lug = new THREE.Group();
      addMesh(lug, new THREE.BoxGeometry(0.04, 0.035, 0.016), matSteelDark, -1.06, 0.088, 0);
      lug.rotation.x = sa;
      g.add(lug);
    }

    return g;
  }

  // =========================================================================
  // 3. NOZZLE — 燃料喷嘴，一圈5个 (x: -1.42 to -0.76, placed at R = 0.28)
  // =========================================================================
  function buildSingleNozzle(angle) {
    var g = new THREE.Group();
    var cy = Math.sin(angle) * NOZ_RING_R;
    var cz = Math.cos(angle) * NOZ_RING_R;

    var local = new THREE.Group();
    local.position.set(0, cy, cz);
    local.rotation.x = angle;

    // Mounting flange at x = -1.42
    addXLathe(local, [
      [0.042, -1.42], [0.095, -1.42], [0.095, -1.39],
      [0.075, -1.38], [0.062, -1.38]
    ], 14, matSteelLight);

    // 3 flange mounting bolts
    addXBoltCircle(local, -1.39, 0.078, 3, 0.010, 0.016, 1, PI / 3, matSteelDark);

    // Fuel stem / centerbody barrel (x = -1.38 to -0.78)
    addXLathe(local, [
      [0.056, -1.38], [0.056, -1.16], [0.066, -1.14],
      [0.066, -1.02], [0.052, -0.96], [0.048, -0.83],
      [0.034, -0.785], [0.018, -0.785]
    ], 14, matSteelMid);

    // Copper thermal sleeve & fuel gallery band on centerbody
    addXCyl(local, 0.069, 0.069, 0.065, 14, matCopper, -1.08, 0, 0);
    addXTorus(local, 0.058, 0.008, 6, 14, matBronzeDark, -1.28, 0, 0);

    // Outer premix barrel shroud (bellmouth inlet + cylindrical mixing duct + chamfered exit)
    addXLathe(local, [
      [0.104, -1.12], [0.112, -1.09], [0.110, -0.80],
      [0.104, -0.76], [0.094, -0.76], [0.098, -0.80],
      [0.098, -1.08], [0.092, -1.12]
    ], 16, matSteelLight);

    // Heat-tinted bronze exit lip ring
    addXTorus(local, 0.102, 0.008, 6, 16, matBronzeDark, -0.77, 0, 0);

    // 10 radial swirler vanes with fuel injection pegs inside premix duct
    for (var v = 0; v < 10; v++) {
      var va = (v / 10) * TWO_PI;
      var vg = new THREE.Group();
      var vane = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.042, 0.007), matCopper);
      vane.position.set(-0.99, 0.075, 0);
      vane.rotation.y = 0.54;
      vg.add(vane);
      // Small fuel metering orifice stud on trailing edge
      addMesh(vg, new THREE.CylinderGeometry(0.005, 0.005, 0.016, 6),
        matSteelDark, -0.945, 0.078, 0);
      vg.rotation.x = va;
      local.add(vg);
    }

    // 4 outer alignment struts tying stem to shroud at inlet
    for (var s = 0; s < 4; s++) {
      var sa = (s / 4) * TWO_PI + PI / 4;
      var sg = new THREE.Group();
      addMesh(sg, new THREE.BoxGeometry(0.045, 0.046, 0.012), matSteelDark, -1.11, 0.076, 0);
      sg.rotation.x = sa;
      local.add(sg);
    }

    // Centerbody bluff-body tip bore
    addXCyl(local, 0.016, 0.016, 0.012, 8, matGunmetal, -0.785, 0, 0);

    g.add(local);
    return g;
  }

  // =========================================================================
  // 4. LINER — 火焰筒 (x: -0.82 to +0.58, r_in: 0.43, r_out: 0.465)
  // =========================================================================
  function buildLiner() {
    var g = new THREE.Group();

    // Forward perforated effusion cap plate (ExtrudeGeometry with 1 center + 5 nozzle holes)
    var capShape = new THREE.Shape();
    capShape.absarc(0, 0, 0.445, 0, TWO_PI, false);

    // Center pilot hole
    var hPilot = new THREE.Path();
    hPilot.absarc(0, 0, 0.132, 0, TWO_PI, true);
    capShape.holes.push(hPilot);

    // 5 main nozzle holes (note: rotation.y = PI/2 maps (lx, ly) -> (z = -lx, y = ly))
    for (var i = 0; i < NOZ_COUNT; i++) {
      var na = NOZ_ANGLES[i];
      var hx = -Math.cos(na) * NOZ_RING_R;
      var hy = Math.sin(na) * NOZ_RING_R;
      var hNoz = new THREE.Path();
      hNoz.absarc(hx, hy, 0.118, 0, TWO_PI, true);
      capShape.holes.push(hNoz);
    }

    var capGeo = new THREE.ExtrudeGeometry(capShape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 1,
      curveSegments: 12
    });
    addMesh(g, capGeo, matAlloyWarm, -0.81, 0, 0, 0, PI / 2, 0);

    // Chamfered guide collars around the 6 cap openings
    addXTorus(g, 0.134, 0.012, 6, 16, matSteelLight, -0.815, 0, 0);
    for (var j = 0; j < NOZ_COUNT; j++) {
      var ja = NOZ_ANGLES[j];
      addXTorus(g, 0.120, 0.011, 6, 14, matSteelLight,
        -0.815, Math.sin(ja) * NOZ_RING_R, Math.cos(ja) * NOZ_RING_R);
    }

    // Main outer superalloy liner barrel with stepped film-cooling louvers
    addXLathe(g, [
      [0.445, -0.82], [0.495, -0.82], [0.495, -0.78], [0.468, -0.77],
      [0.468, -0.46], [0.478, -0.45], [0.478, -0.41], [0.465, -0.40],
      [0.465, -0.10], [0.476, -0.09], [0.476, -0.05], [0.462, -0.04],
      [0.462, 0.24], [0.474, 0.25], [0.474, 0.29], [0.460, 0.30],
      [0.460, 0.50], [0.442, 0.52], [0.442, 0.56]
    ], 24, matAlloyWarm);

    // Inner thermal barrier coating (TBC) ceramic liner wall
    addXLathe(g, [
      [0.432, -0.75], [0.432, 0.52], [0.442, 0.55]
    ], 24, matCeramic);

    // 5 external circumferential convective cooling / stiffening ribs
    var ribXs = [-0.66, -0.26, 0.08, 0.36, 0.46];
    for (var r = 0; r < ribXs.length; r++) {
      addXTorus(g, 0.476, 0.017, 6, 24, matSteelMid, ribXs[r], 0, 0);
    }

    // Forward mounting collar studs (12 rivets around x = -0.80)
    for (var st = 0; st < 12; st++) {
      var sta = (st / 12) * TWO_PI;
      addXCyl(g, 0.011, 0.011, 0.025, 6, matSteelDark,
        -0.828, Math.sin(sta) * 0.472, Math.cos(sta) * 0.472);
    }

    // 2 rows of dilution air holes with raised thimble collars & dark bores
    var dilRows = [
      { x: -0.18, count: 10, rHole: 0.036, phase: 0 },
      { x: 0.16, count: 10, rHole: 0.042, phase: PI / 10 }
    ];
    for (var dr = 0; dr < dilRows.length; dr++) {
      var row = dilRows[dr];
      for (var dh = 0; dh < row.count; dh++) {
        var da = row.phase + (dh / row.count) * TWO_PI;
        var dg = new THREE.Group();
        dg.position.set(row.x, 0, 0);
        dg.rotation.x = da;
        // Raised thimble collar along +Y
        addMesh(dg, new THREE.CylinderGeometry(row.rHole + 0.012, row.rHole + 0.015, 0.022, 10, 1, true),
          matSteelLight, 0, 0.468, 0);
        addMesh(dg, new THREE.CylinderGeometry(row.rHole, row.rHole, 0.026, 10),
          matGunmetal, 0, 0.462, 0);
        g.add(dg);
      }
    }

    // 3 rows of fine film-cooling louver tabs (16 per row)
    var louverXs = [-0.43, -0.07, 0.27];
    for (var lx = 0; lx < louverXs.length; lx++) {
      for (var lv = 0; lv < 16; lv++) {
        var la = (lv / 16) * TWO_PI + (lx % 2) * (PI / 16);
        var lg = new THREE.Group();
        lg.position.set(louverXs[lx], 0, 0);
        lg.rotation.x = la;
        addMesh(lg, new THREE.BoxGeometry(0.032, 0.014, 0.048), matSteelDark, 0, 0.477, 0);
        g.add(lg);
      }
    }

    // Crossfire tube sockets on +Z and -Z at x = -0.41
    for (var cf = -1; cf <= 1; cf += 2) {
      addZLathe(g, [
        [0.088, cf * 0.455], [0.108, cf * 0.465],
        [0.108, cf * 0.502], [0.086, cf * 0.502]
      ], 14, matSteelLight, -0.41, 0, 0);
      addMesh(g, new THREE.CylinderGeometry(0.082, 0.082, 0.04, 12),
        matGunmetal, -0.41, 0, cf * 0.478, PI / 2, 0, 0);
    }

    // Igniter port socket at top (+Y, x = -0.44)
    addYLathe(g, [
      [0.044, 0.458], [0.064, 0.465], [0.064, 0.502], [0.042, 0.502]
    ], 12, matSteelLight, -0.44, 0, 0);
    addMesh(g, new THREE.CylinderGeometry(0.040, 0.040, 0.036, 10),
      matGunmetal, -0.44, 0.478, 0);

    // Dynamics sensor pressure tap boss at bottom (-Y, x = -0.58)
    addYLathe(g, [
      [0.026, -0.458], [0.044, -0.465], [0.044, -0.498], [0.024, -0.498]
    ], 10, matSteelLight, -0.58, 0, 0);

    // Aft hula-seal (spring-finger floating seal in copper/bronze, x = 0.48 to 0.58)
    addXCyl(g, 0.472, 0.472, 0.095, 24, matBronzeDark, 0.525, 0, 0, true);
    addXTorus(g, 0.475, 0.010, 6, 24, matCopper, 0.485, 0, 0);
    addXTorus(g, 0.475, 0.010, 6, 24, matCopper, 0.565, 0, 0);
    for (var hf = 0; hf < 18; hf++) {
      var ha = (hf / 18) * TWO_PI;
      var hg = new THREE.Group();
      hg.rotation.x = ha;
      // 3-segment arched leaf-spring finger
      addMesh(hg, new THREE.BoxGeometry(0.034, 0.008, 0.056), matCopper, 0.498, 0.479, 0, 0, 0, 0.24);
      addMesh(hg, new THREE.BoxGeometry(0.036, 0.008, 0.056), matCopper, 0.526, 0.486, 0);
      addMesh(hg, new THREE.BoxGeometry(0.034, 0.008, 0.056), matCopper, 0.554, 0.479, 0, 0, 0, -0.24);
      g.add(hg);
    }

    return g;
  }

  // =========================================================================
  // 5. FLOWSLEEVE — 导流衬套，带孔的外套 (2 clamshell halves: top & bottom)
  // =========================================================================
  function buildFlowsleeveHalf(isTop) {
    var g = new THREE.Group();
    var sign = isTop ? 1 : -1;
    // Angle convention in buildThickArcShell: a=0 is +Z, a=PI/2 is +Y, a=PI is -Z, a=3PI/2 is -Y
    var a0 = isTop ? 0.025 : PI + 0.025;
    var a1 = isTop ? PI - 0.025 : TWO_PI - 0.025;

    // Main perforated outer sleeve shell (x: -1.42 to +0.52, r: 0.56 to 0.60)
    var shellGeo = buildThickArcShell(-1.42, 0.52, 0.56, 0.60, a0, a1, 16, 8);
    addMesh(g, shellGeo, matSteelMid);

    // Forward heavy bolted mounting flange half-ring (x: -1.42 to -1.35, r: 0.595 to 0.74)
    var fwdFlange = buildThickArcShell(-1.42, -1.35, 0.595, 0.74, a0, a1, 16, 1);
    addMesh(g, fwdFlange, matSteelLight);

    // 7 forward flange hex bolts per half
    for (var fb = 0; fb < 7; fb++) {
      var fba = a0 + ((fb + 0.5) / 7) * (a1 - a0);
      addXHexBolt(g, -1.35, Math.sin(fba) * 0.675, Math.cos(fba) * 0.675,
        0.018, 0.028, 1, matSteelDark);
    }

    // Aft slip-joint collar ring (x: 0.44 to 0.52, r: 0.598 to 0.635)
    var aftCollar = buildThickArcShell(0.44, 0.52, 0.598, 0.635, a0, a1, 16, 1);
    addMesh(g, aftCollar, matSteelLight);

    // 4 semicircular external stiffening ribs
    var sRibs = [-1.06, -0.68, -0.18, 0.22];
    for (var sr = 0; sr < sRibs.length; sr++) {
      var ribGeo = buildThickArcShell(sRibs[sr] - 0.018, sRibs[sr] + 0.018, 0.598, 0.632, a0, a1, 16, 1);
      addMesh(g, ribGeo, matSteelDark);
    }

    // Longitudinal clamshell mating flanges along +Z and -Z (split fore & aft of crossfire port x=-0.41)
    var flangeSegs = [
      { x0: -1.35, x1: -0.54, bolts: [-1.22, -0.95, -0.68] },
      { x0: -0.28, x1: 0.44, bolts: [-0.14, 0.12, 0.34] }
    ];
    for (var side = -1; side <= 1; side += 2) {
      for (var fs = 0; fs < flangeSegs.length; fs++) {
        var seg = flangeSegs[fs];
        var len = seg.x1 - seg.x0;
        var midX = (seg.x0 + seg.x1) * 0.5;
        addMesh(g, new THREE.BoxGeometry(len, 0.026, 0.088), matSteelLight,
          midX, sign * 0.024, side * 0.636);
        for (var bi = 0; bi < seg.bolts.length; bi++) {
          addYHexBolt(g, seg.bolts[bi], sign * 0.037, side * 0.648, 0.013, 0.022, sign);
        }
      }
      // Semicircular crossfire collar reinforcement around x = -0.41
      var cfRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.112, 0.015, 6, 10, PI),
        matSteelLight
      );
      cfRim.position.set(-0.41, sign * 0.01, side * 0.60);
      cfRim.rotation.z = isTop ? 0 : PI;
      g.add(cfRim);
    }

    // Impingement cooling holes: 5 axial rows × 7 holes per half
    var holeXs = [-1.20, -0.88, -0.42, 0.02, 0.34];
    for (var hx = 0; hx < holeXs.length; hx++) {
      var nHoles = 7;
      for (var hi = 0; hi < nHoles; hi++) {
        var ha = a0 + ((hi + 0.5) / nHoles) * (a1 - a0);
        // Skip holes that overlap with igniter/flame/dynamics/crossfire bosses
        if (hx === 2 && (hi === 0 || hi === 6)) continue;
        if (isTop && hx === 2 && hi === 3) continue; // igniter boss
        if (!isTop && hx === 1 && hi === 3) continue; // dynamics boss

        var hg = new THREE.Group();
        hg.position.set(holeXs[hx], 0, 0);
        // Align local +Y to radial direction (sin(ha) along Y, cos(ha) along Z)
        hg.rotation.x = PI / 2 - ha;
        addMesh(hg, new THREE.CylinderGeometry(0.034, 0.038, 0.014, 10, 1, true),
          matSteelLight, 0, 0.602, 0);
        addMesh(hg, new THREE.CylinderGeometry(0.028, 0.028, 0.026, 10),
          matGunmetal, 0, 0.594, 0);
        g.add(hg);
      }
    }

    // External instrumentation port bosses
    if (isTop) {
      // Spark igniter boss at x = -0.44, +Y
      addYLathe(g, [
        [0.056, 0.585], [0.092, 0.595], [0.092, 0.635], [0.052, 0.635]
      ], 14, matSteelLight, -0.44, 0, 0);
      addMesh(g, new THREE.CylinderGeometry(0.048, 0.048, 0.05, 10),
        matGunmetal, -0.44, 0.61, 0);

      // Optical flame detector boss at x = -0.66, angled 35 deg from +Y toward +Z
      var fBoss = new THREE.Group();
      fBoss.position.set(-0.66, 0, 0);
      fBoss.rotation.x = 0.61; // 35 deg toward +Z
      addYLathe(fBoss, [
        [0.044, 0.585], [0.076, 0.595], [0.076, 0.638], [0.040, 0.638]
      ], 12, matSteelLight);
      addMesh(fBoss, new THREE.CylinderGeometry(0.036, 0.036, 0.05, 10),
        matGunmetal, 0, 0.612, 0);
      g.add(fBoss);
    } else {
      // Combustion dynamics sensor boss at x = -0.58, -Y
      addYLathe(g, [
        [0.042, -0.585], [0.078, -0.595], [0.078, -0.638], [0.038, -0.638]
      ], 12, matSteelLight, -0.58, 0, 0);
      addMesh(g, new THREE.CylinderGeometry(0.034, 0.034, 0.05, 10),
        matGunmetal, -0.58, -0.612, 0);
    }

    return g;
  }

  // =========================================================================
  // 6. TRANSITION — 过渡段，圆口变扇形口 (x: +0.52 to +1.68)
  // =========================================================================
  function buildTransition() {
    var g = new THREE.Group();
    var X0 = 0.54;
    var X1 = 1.64;
    var R_INLET = 0.495;
    var WALL = 0.032;

    // Cross-section point along circular-to-curved-annular-sector loft
    // t in [0, 1], u in [0, 1], offset = radial offset from inner surface
    function loftPt(t, u, offset) {
      var s = t * t * (3 - 2 * t); // smoothstep
      var a = u * TWO_PI;
      var ca = Math.cos(a);
      var sa = Math.sin(a);

      // Circular inlet at t = 0
      var rC = R_INLET + offset;
      var yc = rC * ca;
      var zc = rC * sa;

      // Curved annular-sector exit at t = 1 (superellipse in polar R-theta space)
      var p = 4.4;
      var denom = Math.pow(Math.pow(Math.abs(ca), p) + Math.pow(Math.abs(sa), p), 1 / p);
      var nr = ca / denom;
      var nt = sa / denom;
      var rMid = 2.08;
      var yCenter = -2.14;
      var R = rMid + nr * (0.205 + offset);
      var th = nt * (0.272 + offset / rMid);
      var ys = yCenter + R * Math.cos(th);
      var zs = R * Math.sin(th);

      return [
        X0 + t * (X1 - X0),
        yc + (ys - yc) * s,
        zc + (zs - zc) * s
      ];
    }

    // Build closed thick-walled loft shell over [tA, tB] with [offIn, offOut]
    function buildLoftTube(tA, tB, offIn, offOut, nU, nV) {
      var pos = [];
      var idx = [];
      var stride = nU + 1;

      for (var w = 0; w < 2; w++) {
        var off = w === 0 ? offOut : offIn;
        for (var iv = 0; iv <= nV; iv++) {
          var t = tA + (tB - tA) * (iv / nV);
          for (var iu = 0; iu <= nU; iu++) {
            var pt = loftPt(t, iu / nU, off);
            pos.push(pt[0], pt[1], pt[2]);
          }
        }
      }

      var oBase = 0;
      var iBase = (nV + 1) * stride;

      for (var iv2 = 0; iv2 < nV; iv2++) {
        for (var iu2 = 0; iu2 < nU; iu2++) {
          var oa = oBase + iv2 * stride + iu2;
          var ob = oa + stride;
          var oc = ob + 1;
          var od = oa + 1;
          // Outward winding: (oa, od, ob), (ob, od, oc)
          idx.push(oa, od, ob, ob, od, oc);

          var ia = iBase + iv2 * stride + iu2;
          var ib = ia + stride;
          var ic = ib + 1;
          var id = ia + 1;
          // Inward winding
          idx.push(ia, ib, id, ib, ic, id);
        }
      }

      // Front and rear annular rims
      for (var iu3 = 0; iu3 < nU; iu3++) {
        var fo0 = oBase + iu3;
        var fo1 = fo0 + 1;
        var fi0 = iBase + iu3;
        var fi1 = fi0 + 1;
        idx.push(fo0, fi0, fi1, fo0, fi1, fo1);

        var bo0 = oBase + nV * stride + iu3;
        var bo1 = bo0 + 1;
        var bi0 = iBase + nV * stride + iu3;
        var bi1 = bi0 + 1;
        idx.push(bo0, bo1, bi1, bo0, bi1, bi0);
      }

      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      return geo;
    }

    // Main transition body (circular inlet to curved sector exit)
    addMesh(g, buildLoftTube(0, 1, 0, WALL, 28, 12), matSteelMid);

    // Forward circular sealing collar (slides over liner hula-seal, x = 0.50 to 0.62)
    addXLathe(g, [
      [0.495, 0.50], [0.545, 0.50], [0.552, 0.515], [0.552, 0.595],
      [0.535, 0.62], [0.515, 0.62], [0.495, 0.58]
    ], 24, matSteelLight);

    // Copper seal band at forward inlet lip
    addXTorus(g, 0.548, 0.011, 6, 24, matCopper, 0.53, 0, 0);

    // 8 axial alignment guide lugs around forward collar
    for (var al = 0; al < 8; al++) {
      var ala = (al / 8) * TWO_PI + PI / 8;
      var ag = new THREE.Group();
      ag.rotation.x = ala;
      addMesh(ag, new THREE.BoxGeometry(0.068, 0.022, 0.032), matSteelDark, 0.56, 0.556, 0);
      g.add(ag);
    }

    // 3 contour-following external stiffening ribs along the loft
    var tRibs = [0.28, 0.54, 0.78];
    for (var tr = 0; tr < tRibs.length; tr++) {
      addMesh(g, buildLoftTube(tRibs[tr] - 0.022, tRibs[tr] + 0.022, WALL - 0.004, WALL + 0.028, 28, 1),
        matSteelDark);
    }

    // Aft curved "picture-frame" sector flange (x = 1.60 to 1.68)
    addMesh(g, buildLoftTube(0.955, 1.032, -0.002, WALL + 0.072, 28, 1), matSteelLight);

    // Copper aft floating seal strip inset along sector exit face
    addMesh(g, buildLoftTube(1.032, 1.048, 0.008, WALL + 0.018, 28, 1), matCopper);

    // 10 perimeter mounting bolts on the aft picture-frame flange
    for (var ab = 0; ab < 10; ab++) {
      var bu = (ab + 0.5) / 10;
      var bpt = loftPt(1.0, bu, WALL + 0.044);
      addXHexBolt(g, 1.59, bpt[1], bpt[2], 0.014, 0.024, -1, matSteelDark);
    }

    // Twin side floating-mount brackets (+Z and -Z) with gussets & clevis pins
    for (var side = -1; side <= 1; side += 2) {
      var bp = loftPt(0.76, side > 0 ? 0.25 : 0.75, WALL);
      var brk = new THREE.Group();
      brk.position.set(bp[0], bp[1], bp[2]);
      // Base pad
      addMesh(brk, new THREE.BoxGeometry(0.20, 0.14, 0.026), matSteelDark, 0, 0, side * 0.012);
      // Twin clevis ears
      addMesh(brk, new THREE.BoxGeometry(0.11, 0.024, 0.11), matSteelLight, 0, 0.042, side * 0.068);
      addMesh(brk, new THREE.BoxGeometry(0.11, 0.024, 0.11), matSteelLight, 0, -0.042, side * 0.068);
      // Clevis pivot pin + crimson retainer cap
      addMesh(brk, new THREE.CylinderGeometry(0.022, 0.022, 0.135, 10),
        matCopper, 0.012, 0, side * 0.095);
      addMesh(brk, new THREE.CylinderGeometry(0.028, 0.028, 0.016, 10),
        matCrimson, 0.012, 0.068, side * 0.095);
      // 4 mounting bolts on pad
      addZHexBolt(brk, -0.068, 0.044, side * 0.025, 0.010, 0.016, side);
      addZHexBolt(brk, 0.068, 0.044, side * 0.025, 0.010, 0.016, side);
      addZHexBolt(brk, -0.068, -0.044, side * 0.025, 0.010, 0.016, side);
      addZHexBolt(brk, 0.068, -0.044, side * 0.025, 0.010, 0.016, side);
      g.add(brk);
    }

    // Top & bottom axial weld-seam reinforcing bars
    for (var tb = 0; tb < 2; tb++) {
      var uSeam = tb === 0 ? 0.0 : 0.5;
      var sPts = [];
      for (var k = 0; k <= 6; k++) {
        var sp = loftPt(0.12 + 0.78 * (k / 6), uSeam, WALL + 0.012);
        sPts.push(new THREE.Vector3(sp[0], sp[1], sp[2]));
      }
      addMesh(g, new THREE.TubeGeometry(new ArcLineCurve(sPts), 10, 0.013, 6, false), matSteelDark);
    }

    return g;
  }

  // =========================================================================
  // 7. IGNITER — 点火器与火焰探测 (2 assemblies: spark igniter & flame detector)
  // =========================================================================
  function buildSparkIgniter() {
    var g = new THREE.Group();
    g.position.set(-0.44, 0, 0);

    // Retractable probe tip (reaches into liner igniter boss at y = 0.49)
    addYLathe(g, [
      [0.012, 0.485], [0.024, 0.495], [0.028, 0.53], [0.036, 0.54],
      [0.036, 0.625]
    ], 12, matAlloyWarm);

    // Ceramic insulator tip & copper central electrode
    addMesh(g, new THREE.CylinderGeometry(0.016, 0.018, 0.024, 10), matCeramic, 0, 0.482, 0);
    addMesh(g, new THREE.CylinderGeometry(0.006, 0.006, 0.018, 8), matCopper, 0, 0.470, 0);

    // Mounting flange sitting on flowsleeve boss at y = 0.635
    addYLathe(g, [
      [0.036, 0.635], [0.094, 0.635], [0.094, 0.665],
      [0.056, 0.675], [0.056, 0.715]
    ], 14, matSteelLight);

    // 4 flange mounting bolts
    for (var b = 0; b < 4; b++) {
      var ba = (b / 4) * TWO_PI + PI / 4;
      addYHexBolt(g, Math.cos(ba) * 0.072, 0.665, Math.sin(ba) * 0.072, 0.011, 0.018, 1);
    }

    // Hex gland nut
    addMesh(g, new THREE.CylinderGeometry(0.052, 0.052, 0.044, 6), matSteelDark, 0, 0.735, 0);

    // Finned cooling barrel (y = 0.755 to 0.96)
    addMesh(g, new THREE.CylinderGeometry(0.038, 0.038, 0.21, 12), matSteelMid, 0, 0.86, 0);
    for (var f = 0; f < 6; f++) {
      addMesh(g, new THREE.CylinderGeometry(0.068, 0.068, 0.011, 14),
        matSteelLight, 0, 0.785 + f * 0.030, 0);
    }

    // Spring-retraction cylinder & copper collar
    addYLathe(g, [
      [0.038, 0.965], [0.056, 0.975], [0.056, 1.045],
      [0.044, 1.055], [0.044, 1.09]
    ], 14, matSteelDark);
    addMesh(g, new THREE.CylinderGeometry(0.060, 0.060, 0.020, 14), matCopper, 0, 1.01, 0);

    // High-voltage crimson insulator boot & top cap
    addYLathe(g, [
      [0.042, 1.09], [0.050, 1.11], [0.050, 1.165],
      [0.034, 1.19], [0.018, 1.19]
    ], 12, matCrimson);

    // Right-angle HV armored ignition lead curving toward -X
    var hvCurve = new ArcLineCurve([
      new THREE.Vector3(-0.036, 1.135, 0),
      new THREE.Vector3(-0.14, 1.145, 0.02),
      new THREE.Vector3(-0.24, 1.10, 0.06),
      new THREE.Vector3(-0.30, 1.02, 0.08)
    ]);
    addMesh(g, new THREE.TubeGeometry(hvCurve, 12, 0.015, 8, false), matCopper);
    addXCyl(g, 0.024, 0.024, 0.034, 8, matSteelDark, -0.056, 1.135, 0);

    return g;
  }

  function buildFlameDetector() {
    var g = new THREE.Group();
    g.position.set(-0.66, 0, 0);
    g.rotation.x = 0.61; // 35 deg from +Y toward +Z (matches flowsleeve boss)

    // Sight-tube inner barrel with quartz optical window recess
    addYLathe(g, [
      [0.022, 0.56], [0.032, 0.56], [0.032, 0.638]
    ], 12, matSteelDark);
    addMesh(g, new THREE.CylinderGeometry(0.020, 0.020, 0.014, 10), matCeramic, 0, 0.562, 0);

    // Mounting flange at y = 0.638
    addYLathe(g, [
      [0.032, 0.638], [0.078, 0.638], [0.078, 0.666],
      [0.048, 0.675], [0.048, 0.72]
    ], 12, matSteelLight);
    for (var b = 0; b < 4; b++) {
      var ba = (b / 4) * TWO_PI + PI / 4;
      addYHexBolt(g, Math.cos(ba) * 0.058, 0.666, Math.sin(ba) * 0.058, 0.009, 0.016, 1);
    }

    // Optical UV detector cooling fins (5 fins)
    addMesh(g, new THREE.CylinderGeometry(0.036, 0.036, 0.16, 12), matSteelMid, 0, 0.80, 0);
    for (var f = 0; f < 5; f++) {
      addMesh(g, new THREE.CylinderGeometry(0.058, 0.058, 0.010, 12),
        matSteelLight, 0, 0.735 + f * 0.028, 0);
    }

    // Detector electronics housing + crimson cap
    addYLathe(g, [
      [0.036, 0.88], [0.058, 0.895], [0.058, 0.995],
      [0.046, 1.015]
    ], 14, matSteelDark);
    addYLathe(g, [
      [0.048, 1.015], [0.054, 1.025], [0.054, 1.075], [0.036, 1.095], [0.014, 1.095]
    ], 12, matCrimson);

    // Armored optical signal cable stub curving aft-ward
    var cabCurve = new ArcLineCurve([
      new THREE.Vector3(0, 1.095, 0),
      new THREE.Vector3(-0.04, 1.155, 0.03),
      new THREE.Vector3(-0.14, 1.17, 0.06),
      new THREE.Vector3(-0.22, 1.13, 0.07)
    ]);
    addMesh(g, new THREE.TubeGeometry(cabCurve, 10, 0.012, 8, false), matBronzeDark);

    // Side purge-air fitting
    addXCyl(g, 0.016, 0.016, 0.05, 8, matCopper, 0.058, 0.71, 0);
    addXCyl(g, 0.022, 0.022, 0.022, 6, matSteelLight, 0.082, 0.71, 0);

    return g;
  }

  // =========================================================================
  // 8. CROSSFIRE — 联焰管 (2 tubes at +Z and -Z, x = -0.41)
  // =========================================================================
  function buildCrossfireTube(side) {
    var g = new THREE.Group();
    g.position.set(-0.41, 0, 0);
    var s = side >= 0 ? 1 : -1;

    // Inner high-temp flame-propagation tube (extends from |z| = 0.505 to 1.05)
    addZLathe(g, [
      [0.064, s * 0.505], [0.076, s * 0.515], [0.076, s * 1.035],
      [0.064, s * 1.05]
    ], 16, matAlloyWarm);
    // Dark inner bore
    addMesh(g, new THREE.CylinderGeometry(0.060, 0.060, 0.53, 14),
      matGunmetal, 0, 0, s * 0.778, PI / 2, 0, 0);

    // Inner retainer collar at |z| = 0.60 (mates with flowsleeve cutout)
    addZLathe(g, [
      [0.076, s * 0.565], [0.106, s * 0.575], [0.106, s * 0.632],
      [0.088, s * 0.642]
    ], 16, matSteelLight);

    // Corrugated copper expansion bellows (|z| = 0.65 to 0.87, 5 convolutions)
    var bPts = [[0.082, s * 0.648]];
    var nConv = 5;
    var zStart = 0.652;
    var zStep = 0.044;
    for (var c = 0; c < nConv; c++) {
      var z0 = zStart + c * zStep;
      bPts.push([0.108, s * (z0 + zStep * 0.25)]);
      bPts.push([0.108, s * (z0 + zStep * 0.55)]);
      bPts.push([0.082, s * (z0 + zStep * 0.85)]);
    }
    bPts.push([0.082, s * (zStart + nConv * zStep + 0.008)]);
    addZLathe(g, bPts, 16, matCopper);

    // Outer protective sleeve & coupling flange at |z| = 0.90 to 1.02
    addZLathe(g, [
      [0.082, s * 0.88], [0.096, s * 0.89], [0.096, s * 0.97],
      [0.132, s * 0.975], [0.132, s * 1.015], [0.078, s * 1.02]
    ], 16, matSteelMid);

    // 4 coupling flange bolts
    for (var b = 0; b < 4; b++) {
      var ba = (b / 4) * TWO_PI + PI / 4;
      addZHexBolt(g, Math.cos(ba) * 0.112, Math.sin(ba) * 0.112, s * 1.015, 0.011, 0.018, s);
    }

    // Crimson alignment clip & retainer ring near bellows
    addMesh(g, new THREE.TorusGeometry(0.094, 0.010, 6, 16), matCrimson, 0, 0, s * 0.905);
    addMesh(g, new THREE.BoxGeometry(0.036, 0.024, 0.055), matCrimson, 0, 0.108, s * 0.92);

    // 2 tie-rods spanning across the bellows for axial restraint
    for (var tr = -1; tr <= 1; tr += 2) {
      addMesh(g, new THREE.CylinderGeometry(0.008, 0.008, 0.34, 6),
        matSteelDark, tr * 0.116, 0, s * 0.785, PI / 2, 0, 0);
      addMesh(g, new THREE.BoxGeometry(0.034, 0.024, 0.022), matSteelLight, tr * 0.106, 0, s * 0.615);
      addMesh(g, new THREE.BoxGeometry(0.034, 0.024, 0.022), matSteelLight, tr * 0.106, 0, s * 0.955);
    }

    return g;
  }

  // =========================================================================
  // 9. DYNAMICS — 燃烧脉动监测传感器 (x = -0.58, bottom -Y)
  // =========================================================================
  function buildDynamicsSensor() {
    var g = new THREE.Group();
    g.position.set(-0.58, 0, 0);

    // Pressure sensing waveguide probe tip (mates with boss at y = -0.638)
    addYLathe(g, [
      [0.016, -0.575], [0.026, -0.585], [0.026, -0.638]
    ], 10, matAlloyWarm);

    // Mounting flange at y = -0.638
    addYLathe(g, [
      [0.026, -0.638], [0.082, -0.638], [0.082, -0.668],
      [0.048, -0.678], [0.048, -0.725]
    ], 14, matSteelLight);

    // 4 flange bolts
    for (var b = 0; b < 4; b++) {
      var ba = (b / 4) * TWO_PI + PI / 4;
      addYHexBolt(g, Math.cos(ba) * 0.062, -0.668, Math.sin(ba) * 0.062, 0.010, 0.016, -1);
    }

    // Acoustic standoff neck & hex union
    addMesh(g, new THREE.CylinderGeometry(0.046, 0.046, 0.040, 6), matSteelDark, 0, -0.745, 0);

    // Finned heatsink body (6 fins, y = -0.77 to -0.94)
    addMesh(g, new THREE.CylinderGeometry(0.036, 0.036, 0.18, 12), matSteelMid, 0, -0.855, 0);
    for (var f = 0; f < 6; f++) {
      addMesh(g, new THREE.CylinderGeometry(0.064, 0.064, 0.009, 14),
        matSteelLight, 0, -0.785 - f * 0.026, 0);
    }

    // Piezoelectric transducer head with crimson diagnostic band
    addYLathe(g, [
      [0.036, -0.945], [0.056, -0.96], [0.056, -1.05],
      [0.042, -1.07], [0.042, -1.11], [0.024, -1.125]
    ], 14, matSteelDark);
    addMesh(g, new THREE.CylinderGeometry(0.059, 0.059, 0.028, 14), matCrimson, 0, -1.005, 0);

    // Side T-block for semi-infinite acoustic damping coil
    addMesh(g, new THREE.BoxGeometry(0.075, 0.048, 0.048), matSteelLight, 0.055, -0.975, 0);
    addXCyl(g, 0.022, 0.022, 0.028, 6, matBronzeDark, 0.102, -0.975, 0);

    // Helical copper semi-infinite acoustic damping coil (2.5 turns)
    var helix = new HelixCurve(0.088, 0.042, 2.5, 0);
    var coilMesh = new THREE.Mesh(
      new THREE.TubeGeometry(helix, 36, 0.011, 8, false),
      matCopper
    );
    coilMesh.position.set(0.115, -0.975, 0);
    g.add(coilMesh);

    // End plug on damping coil
    addMesh(g, new THREE.CylinderGeometry(0.016, 0.016, 0.026, 8),
      matSteelDark, 0.115 - 0.088, -0.975 - 0.042 * 2.5, 0);

    // Shielded signal cable exiting bottom connector toward -X
    var sigCurve = new ArcLineCurve([
      new THREE.Vector3(0, -1.125, 0),
      new THREE.Vector3(-0.04, -1.18, -0.02),
      new THREE.Vector3(-0.15, -1.19, -0.05),
      new THREE.Vector3(-0.25, -1.15, -0.06)
    ]);
    addMesh(g, new THREE.TubeGeometry(sigCurve, 12, 0.012, 8, false), matBronzeDark);

    return g;
  }

  // =========================================================================
  // Assemble all 9 required part IDs with clean axial + radial explosion
  // =========================================================================

  // 1. endcover
  parts.push({
    id: 'endcover',
    obj: buildEndcover(),
    ex: [-1.30, 0, 0]
  });

  // 2. pilot
  parts.push({
    id: 'pilot',
    obj: buildPilot(),
    ex: [-0.85, 0, 0]
  });

  // 3. nozzle (5 fuel nozzles in a ring, exploding axially + slightly radially)
  for (var k = 0; k < NOZ_COUNT; k++) {
    var ka = NOZ_ANGLES[k];
    parts.push({
      id: 'nozzle',
      obj: buildSingleNozzle(ka),
      ex: [-0.46, Math.sin(ka) * 0.24, Math.cos(ka) * 0.24]
    });
  }

  // 4. liner (central anchor)
  parts.push({
    id: 'liner',
    obj: buildLiner(),
    ex: [0, 0, 0]
  });

  // 5. flowsleeve (top and bottom clamshell halves opening radially to reveal liner)
  parts.push({
    id: 'flowsleeve',
    obj: buildFlowsleeveHalf(true),
    ex: [0, 0.72, 0]
  });
  parts.push({
    id: 'flowsleeve',
    obj: buildFlowsleeveHalf(false),
    ex: [0, -0.72, 0]
  });

  // 6. transition (circular inlet to curved annular-sector exit)
  parts.push({
    id: 'transition',
    obj: buildTransition(),
    ex: [1.05, 0, 0]
  });

  // 7. igniter (spark igniter + optical flame detector)
  parts.push({
    id: 'igniter',
    obj: buildSparkIgniter(),
    ex: [0.05, 1.28, 0]
  });
  parts.push({
    id: 'igniter',
    obj: buildFlameDetector(),
    ex: [-0.15, 1.15, 0.55]
  });

  // 8. crossfire (pair of lateral crossfire tubes)
  parts.push({
    id: 'crossfire',
    obj: buildCrossfireTube(1),
    ex: [0, 0, 0.85]
  });
  parts.push({
    id: 'crossfire',
    obj: buildCrossfireTube(-1),
    ex: [0, 0, -0.85]
  });

  // 9. dynamics (combustion dynamics pressure sensor & acoustic coil)
  parts.push({
    id: 'dynamics',
    obj: buildDynamicsSensor(),
    ex: [-0.08, -1.24, 0]
  });

  return parts;
};
