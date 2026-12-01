window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;
// NVIDIA GB200 NVL72 Rack Vertical High-Power DC Busbar - Procedural 3D Exploded Model (Three.js r128 UMD)

window.GEMINI_MODELS.busbar = function (THREE) {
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
  // Crisp contrast and clear material differentiation on both light & dark BGs
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness, extra) {
    var cfg = {
      color: hex,
      roughness: roughness,
      metalness: metalness
    };
    if (extra) {
      for (var k in extra) {
        if (Object.prototype.hasOwnProperty.call(extra, k)) {
          cfg[k] = extra[k];
        }
      }
    }
    return new THREE.MeshStandardMaterial(cfg);
  }

  var MAT = {
    // Copper Busbars & Multi-Zone Platings
    copperPos: stdMat(0xdc8854, 0.24, 0.82),
    copperNeg: stdMat(0xcf7b48, 0.27, 0.80),
    copperDark: stdMat(0xba6a3e, 0.34, 0.76),
    copperBeryl: stdMat(0xe2a856, 0.22, 0.84),
    nickelPlate: stdMat(0xbfc9d4, 0.28, 0.82),
    silverPlate: stdMat(0xe2e9f2, 0.17, 0.88),
    silverBurnish: stdMat(0xd1dce8, 0.22, 0.86),
    tinPlate: stdMat(0xc8d2dc, 0.31, 0.80),
    springSteel: stdMat(0x9caab9, 0.25, 0.85),
    steelHardware: stdMat(0xb4c0cd, 0.24, 0.86),
    brassInsert: stdMat(0xdab45e, 0.26, 0.82),

    // Insulation, Standoffs & Connector Housings
    insulAmber: stdMat(0xdca952, 0.42, 0.06),
    insulKapton: stdMat(0xe28d3a, 0.34, 0.10),
    insulCream: stdMat(0xded9cd, 0.46, 0.05),
    insulRib: stdMat(0xcac4b6, 0.50, 0.05),
    mountNylon: stdMat(0x6b7f96, 0.44, 0.10),
    mountRib: stdMat(0x7e93ab, 0.40, 0.12),
    mountBracket: stdMat(0xb0bcc9, 0.30, 0.78),
    clipHousing: stdMat(0x5e728a, 0.42, 0.10),
    clipAccent: stdMat(0x788ea6, 0.38, 0.12),
    polarityPos: stdMat(0xda5c4e, 0.40, 0.08),
    polarityNeg: stdMat(0x4e84c8, 0.40, 0.08),

    // Semi-Transparent Polycarbonate Finger-Safe Shroud
    coverGlass: stdMat(0xc2e4f8, 0.16, 0.08, {
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      side: THREE.DoubleSide
    }),
    coverRim: stdMat(0x8cb4d0, 0.28, 0.14, {
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide
    }),
    safetyAmber: stdMat(0xe6a838, 0.38, 0.10),

    // Current & Temperature Telemetry Sensors
    sensorBody: stdMat(0x528498, 0.40, 0.12),
    ferriteCore: stdMat(0x647385, 0.34, 0.52),
    pcbGreen: stdMat(0x3e966a, 0.42, 0.08),
    icPackage: stdMat(0x4b5768, 0.38, 0.18),
    ledCyan: stdMat(0x5cd6f2, 0.20, 0.10),
    wireYellow: stdMat(0xe4c24c, 0.46, 0.05),

    // Next-Gen Liquid-Cooled Busbar Option
    coolantBody: stdMat(0xa8bacb, 0.26, 0.80),
    coolantBezel: stdMat(0xbdc9d7, 0.22, 0.84),
    coolantCopper: stdMat(0xd48552, 0.26, 0.82),
    coolantFluid: stdMat(0x48bce8, 0.18, 0.12, {
      transparent: true,
      opacity: 0.80
    }),
    timBlue: stdMat(0x6eb2d0, 0.52, 0.05),
    uqdSupply: stdMat(0x3c9ce2, 0.28, 0.62),
    uqdReturn: stdMat(0xe26252, 0.28, 0.62),
    oRing: stdMat(0x4c5866, 0.62, 0.06)
  };

  // ---------------------------------------------------------------------------
  // Master Parametric Dimensions (1 unit ~ 200 mm, total height = 10.0 units)
  // Assembled center cleanly at origin (0, 0, 0)
  // +Z: Rack interior / Blind-mate tray side | -Z: Rear rack frame & power shelf side
  // -X: Positive (+50V) bar & Liquid-Cooling side | +X: Negative (0V) bar & Hero Clip side
  // ---------------------------------------------------------------------------
  var BAR_Y0 = -4.68;
  var BAR_Y1 = 4.68;
  var BAR_H = BAR_Y1 - BAR_Y0;

  var BAR_CX = 0.2375;        // Bar spine center X magnitude (-0.42 .. -0.055)
  var BAR_SPINE_W = 0.365;
  var BAR_SPINE_Z0 = -0.52;
  var BAR_SPINE_Z1 = 0.16;

  var BLADE_CX = 0.245;       // Silver-plated front blade center X magnitude (0.13 .. 0.36)
  var BLADE_W = 0.23;
  var BLADE_Z0 = 0.19;
  var BLADE_ZSH = 0.46;
  var BLADE_Z1 = 0.58;

  // Vertical tray clip layout: 4 Upper Compute + 4 Center 1U NVLink Switch + 4 Lower Compute
  var CLIP_SLOTS = [
    { y:  2.05, h: 0.25, kind: 'compute' },
    { y:  1.65, h: 0.25, kind: 'compute' },
    { y:  1.25, h: 0.25, kind: 'compute' },
    { y:  0.85, h: 0.25, kind: 'compute' },
    { y:  0.45, h: 0.20, kind: 'switch'  },
    { y:  0.15, h: 0.20, kind: 'switch'  },
    { y: -0.15, h: 0.20, kind: 'switch'  },
    { y: -0.45, h: 0.20, kind: 'switch'  },
    { y: -0.85, h: 0.25, kind: 'compute' },
    { y: -1.25, h: 0.25, kind: 'compute' },
    { y: -1.65, h: 0.25, kind: 'compute' },
    { y: -2.05, h: 0.25, kind: 'compute' }
  ];

  // Vertical stations (mutually non-overlapping along Y)
  var MOUNT_YS = [4.65, 1.55, 0.00, -1.55, -4.65];
  var SHELF_UPPER_YS = [3.95, 3.30];
  var SHELF_LOWER_YS = [-3.30, -3.95];
  var SHELF_ALL_YS = [3.95, 3.30, -3.30, -3.95];
  var SENSE_UPPER_Y = 2.62;
  var SENSE_LOWER_Y = -2.62;

  // Shared low-poly unit geometries for InstancedMesh
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_UNIT_CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 10);
  var GEO_UNIT_HEX = new THREE.CylinderGeometry(0.5, 0.5, 1, 6);
  var GEO_UNIT_SPH = new THREE.SphereGeometry(0.5, 8, 6);

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Three.js r128 compatible)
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

  // CCW chamfered rectangle in 2D XY centered at (cx, cy)
  function createChamferedRectShape(cx, cy, w, h, ch) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var c = Math.min(ch || 0, hw * 0.42, hh * 0.42);
    var shape = new THREE.Shape();
    shape.moveTo(cx - hw + c, cy - hh);
    shape.lineTo(cx + hw - c, cy - hh);
    if (c > 0) shape.lineTo(cx + hw, cy - hh + c);
    shape.lineTo(cx + hw, cy + hh - c);
    if (c > 0) shape.lineTo(cx + hw - c, cy + hh);
    shape.lineTo(cx - hw + c, cy + hh);
    if (c > 0) shape.lineTo(cx - hw, cy + hh - c);
    shape.lineTo(cx - hw, cy - hh + c);
    shape.closePath();
    return shape;
  }

  // CW chamfered rectangular hole path in 2D XY centered at (cx, cy)
  function createChamferedHolePath(cx, cy, w, h, ch) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var c = Math.min(ch || 0, hw * 0.42, hh * 0.42);
    var path = new THREE.Path();
    path.moveTo(cx - hw + c, cy + hh);
    path.lineTo(cx + hw - c, cy + hh);
    if (c > 0) path.lineTo(cx + hw, cy + hh - c);
    path.lineTo(cx + hw, cy - hh + c);
    if (c > 0) path.lineTo(cx + hw - c, cy - hh);
    path.lineTo(cx - hw + c, cy - hh);
    if (c > 0) path.lineTo(cx - hw, cy - hh + c);
    path.lineTo(cx - hw, cy + hh - c);
    path.closePath();
    return path;
  }

  // Vertical chamfered bar extruded along Y in [y0, y1] with XZ footprint
  function createVerticalBarGeo(cx, cz, wX, dZ, ch, y0, y1, bevelS, bevelT) {
    var hY = y1 - y0;
    var useBevel = bevelS > 0 && bevelT > 0 && hY > bevelT * 2.2;
    var inW = useBevel ? wX - bevelS * 2 : wX;
    var inD = useBevel ? dZ - bevelS * 2 : dZ;
    var inCh = Math.max(0, (ch || 0) - (useBevel ? bevelS * 0.6 : 0));
    var depth = useBevel ? hY - bevelT * 2 : hY;

    // rotateX(-PI/2) maps (x, y_shape, z_ext) -> (x, z_ext, -y_shape)
    var shape = createChamferedRectShape(cx, -cz, inW, inD, inCh);
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: useBevel,
      bevelSize: useBevel ? bevelS : 0,
      bevelThickness: useBevel ? bevelT : 0,
      bevelSegments: useBevel ? 2 : 0,
      curveSegments: 2
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, y0 + (useBevel ? bevelT : 0), 0);
    return geo;
  }

  // Vertical chamfered knife-edge blade extruded along Y in [y0, y1]
  // Tapers along +Z from full width (wX) at zShoulder to blunt nose (tipW) at zTip
  function createKnifeBladeGeo(cx, wX, zBack, zShoulder, zTip, tipW, y0, y1, bevelS, bevelT) {
    var hY = y1 - y0;
    var useBevel = bevelS > 0 && bevelT > 0 && hY > bevelT * 2.2;
    var bs = useBevel ? bevelS : 0;
    var bt = useBevel ? bevelT : 0;
    var hw = wX * 0.5 - bs;
    var hTip = Math.max(0.012, tipW * 0.5 - bs);
    var zb = zBack + bs;
    var zs = zShoulder;
    var zt = zTip - bs;

    // CCW in (x_s = x, y_s = -z)
    var shape = new THREE.Shape();
    shape.moveTo(cx - hTip, -zt);
    shape.lineTo(cx + hTip, -zt);
    shape.lineTo(cx + hw, -zs);
    shape.lineTo(cx + hw, -zb);
    shape.lineTo(cx - hw, -zb);
    shape.lineTo(cx - hw, -zs);
    shape.closePath();

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: hY - bt * 2,
      bevelEnabled: useBevel,
      bevelSize: bs,
      bevelThickness: bt,
      bevelSegments: useBevel ? 2 : 0,
      curveSegments: 2
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, y0 + bt, 0);
    return geo;
  }

  // Perforated vertical XY plate spanning x in [x0, x1], y in [y0, y1], z in [z0, z0 + thickZ]
  function createXYPerforatedPlateGeo(x0, x1, y0, y1, z0, thickZ, ch, holes) {
    var shape = createChamferedRectShape((x0 + x1) * 0.5, (y0 + y1) * 0.5, x1 - x0, y1 - y0, ch);
    if (holes) {
      for (var i = 0; i < holes.length; i++) {
        var hl = holes[i];
        shape.holes.push(createChamferedHolePath(hl.cx, hl.cy, hl.w, hl.h, hl.ch || 0));
      }
    }
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: thickZ,
      bevelEnabled: false,
      curveSegments: 1
    });
    geo.translate(0, 0, z0);
    return geo;
  }

  // Perforated vertical YZ plate spanning z in [z0, z1], y in [y0, y1], x in [x0, x0 + thickX]
  function createYZPerforatedPlateGeo(z0, z1, y0, y1, x0, thickX, ch, holes) {
    // rotateY(+PI/2) maps (x_s, y_s, z_ext) -> (+z_ext, y_s, -x_s)
    var shape = createChamferedRectShape(-(z0 + z1) * 0.5, (y0 + y1) * 0.5, z1 - z0, y1 - y0, ch);
    if (holes) {
      for (var i = 0; i < holes.length; i++) {
        var hl = holes[i];
        shape.holes.push(createChamferedHolePath(-hl.cz, hl.cy, hl.wz, hl.hy, hl.ch || 0));
      }
    }
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: thickX,
      bevelEnabled: false,
      curveSegments: 1
    });
    geo.rotateY(Math.PI * 0.5);
    geo.translate(x0, 0, 0);
    return geo;
  }

  // Curved S-crown spring-leaf finger extruded along Y (heightY centered at Y=0)
  // Spans Z in [0, lenZ]: z=lenZ is rear yoke root, z~0.44*lenZ is contact crown, z=0 is flared lead-in tip
  // sideSign = +1 (sits on +X side of blade, bows toward -X); -1 (sits on -X side, bows toward +X)
  function createSpringFingerGeo(lenZ, thick, bowAmp, heightY, sideSign, profilePts) {
    var m = profilePts.length;
    var cPts = [];
    var i;
    for (i = 0; i < m; i++) {
      cPts.push({
        x: sideSign * (thick * 0.5 + profilePts[i][1] * bowAmp),
        z: profilePts[i][0] * lenZ
      });
    }

    var halfT = thick * 0.5;
    var rightEdge = [];
    var leftEdge = [];
    for (i = 0; i < m; i++) {
      var prev = i > 0 ? cPts[i - 1] : cPts[0];
      var next = i < m - 1 ? cPts[i + 1] : cPts[m - 1];
      var tx = next.x - prev.x;
      var tz = next.z - prev.z;
      var invLen = 1.0 / (Math.sqrt(tx * tx + tz * tz) || 1.0);
      // Since tz < 0 along 0..m-1, (-tz, tx) points strictly in +X
      var nx = -tz * invLen;
      var nz = tx * invLen;
      rightEdge.push([cPts[i].x + nx * halfT, -(cPts[i].z + nz * halfT)]);
      leftEdge.push([cPts[i].x - nx * halfT, -(cPts[i].z - nz * halfT)]);
    }

    var shape = new THREE.Shape();
    shape.moveTo(rightEdge[0][0], rightEdge[0][1]);
    for (i = 1; i < m; i++) {
      shape.lineTo(rightEdge[i][0], rightEdge[i][1]);
    }
    for (i = m - 1; i >= 0; i--) {
      shape.lineTo(leftEdge[i][0], leftEdge[i][1]);
    }
    shape.closePath();

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: heightY,
      bevelEnabled: false,
      curveSegments: 1
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, -heightY * 0.5, 0);
    return geo;
  }

  // Tube helper using built-in CatmullRomCurve3 (no custom inheritance)
  function createPipeMesh(vec3Points, radius, tubularSegs, radialSegs, mat) {
    var curve = new THREE.CatmullRomCurve3(vec3Points);
    var geo = new THREE.TubeGeometry(curve, tubularSegs, radius, radialSegs, false);
    return enableShadows(new THREE.Mesh(geo, mat));
  }

  // ===========================================================================
  // 1 & 2. POSITIVE (+50V) & NEGATIVE (0V RTN) COPPER BUSBARS (bar_p, bar_n)
  // Features: Chamfered oxygen-free copper spine, nickel transition step,
  // bright silver-plated knife-edge blind-mate blade with wipe tracks,
  // satin tin-plated rear power-shelf bolted landings, & polarity emblems
  // ===========================================================================
  function buildBusbar(side) {
    // side = -1 for bar_p (+50V, -X side), +1 for bar_n (0V RTN, +X side)
    var isPos = side < 0;
    var group = new THREE.Group();
    group.name = isPos ? 'Positive_50V_Copper_Busbar' : 'Negative_0V_Copper_Busbar';

    var spineCX = side * BAR_CX;
    var bladeCX = side * BLADE_CX;
    var outerFaceX = side * 0.42;

    // 1. Main Chamfered Oxygen-Free Copper Spine: z in [-0.52, +0.16]
    group.add(enableShadows(new THREE.Mesh(
      createVerticalBarGeo(
        spineCX,
        (BAR_SPINE_Z0 + BAR_SPINE_Z1) * 0.5,
        BAR_SPINE_W,
        BAR_SPINE_Z1 - BAR_SPINE_Z0,
        0.032,
        BAR_Y0,
        BAR_Y1,
        0.016,
        0.022
      ),
      isPos ? MAT.copperPos : MAT.copperNeg
    )));

    // 2. Satin Nickel Underplate Transition Collar: z in [+0.14, +0.20]
    group.add(enableShadows(new THREE.Mesh(
      createVerticalBarGeo(
        bladeCX,
        0.17,
        BLADE_W + 0.048,
        0.06,
        0.014,
        BAR_Y0 + 0.04,
        BAR_Y1 - 0.04,
        0.008,
        0.012
      ),
      MAT.nickelPlate
    )));

    // 3. Bright Silver-Plated Chamfered Blind-Mate Contact Blade: z in [+0.19, +0.58]
    group.add(enableShadows(new THREE.Mesh(
      createKnifeBladeGeo(
        bladeCX,
        BLADE_W,
        BLADE_Z0,
        BLADE_ZSH,
        BLADE_Z1,
        0.072,
        BAR_Y0 + 0.04,
        BAR_Y1 - 0.04,
        0.010,
        0.014
      ),
      MAT.silverPlate
    )));

    // 4. Burnished Contact Wipe-Zone Tracks along both faces of the silver blade (12 tray levels)
    var wipeBands = [];
    var ci;
    for (ci = 0; ci < CLIP_SLOTS.length; ci++) {
      var sl = CLIP_SLOTS[ci];
      wipeBands.push({
        x: bladeCX - BLADE_W * 0.5 - 0.0015,
        y: sl.y,
        z: 0.34,
        sx: 0.004,
        sy: sl.h * 0.78,
        sz: 0.20
      });
      wipeBands.push({
        x: bladeCX + BLADE_W * 0.5 + 0.0015,
        y: sl.y,
        z: 0.34,
        sx: 0.004,
        sy: sl.h * 0.78,
        sz: 0.20
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.silverBurnish, wipeBands));

    // 5. Rear Satin Tin-Plated Power-Shelf Bolted Input Landing Pads + PEM Stud Bosses
    var tinPads = [];
    var boltHoles = [];
    var studRings = [];
    for (var si = 0; si < SHELF_ALL_YS.length; si++) {
      var sy = SHELF_ALL_YS[si];
      tinPads.push({
        x: spineCX,
        y: sy,
        z: BAR_SPINE_Z0 - 0.009,
        sx: 0.27,
        sy: 0.41,
        sz: 0.020
      });
      // 2x2 threaded PEM stud bosses per power-shelf landing pad
      for (var bx = -1; bx <= 1; bx += 2) {
        for (var by = -1; by <= 1; by += 2) {
          var hx = spineCX + bx * 0.072;
          var hy = sy + by * 0.115;
          studRings.push({
            x: hx, y: hy, z: BAR_SPINE_Z0 - 0.020,
            sx: 0.068, sy: 0.014, sz: 0.068,
            rx: Math.PI * 0.5
          });
          boltHoles.push({
            x: hx, y: hy, z: BAR_SPINE_Z0 - 0.024,
            sx: 0.036, sy: 0.012, sz: 0.036,
            rx: Math.PI * 0.5
          });
        }
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.tinPlate, tinPads));
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.steelHardware, studRings));
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.icPackage, boltHoles));

    // 6. Rear Precision Kelvin Voltage & NTC Thermal-Sense Landing Pads at Y = +/-2.62
    var sensePads = [
      { x: spineCX, y: SENSE_UPPER_Y, z: BAR_SPINE_Z0 - 0.008, sx: 0.18, sy: 0.26, sz: 0.018 },
      { x: spineCX, y: SENSE_LOWER_Y, z: BAR_SPINE_Z0 - 0.008, sx: 0.18, sy: 0.22, sz: 0.018 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.brassInsert, sensePads));

    // 7. Rear Insulated Mount Dowel Bosses at the 5 Standoff Stations
    var mountBosses = [];
    for (var mi = 0; mi < MOUNT_YS.length; mi++) {
      mountBosses.push({
        x: spineCX,
        y: MOUNT_YS[mi],
        z: BAR_SPINE_Z0 - 0.014,
        sx: 0.14,
        sy: 0.028,
        sz: 0.14,
        rx: Math.PI * 0.5
      });
    }
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.nickelPlate, mountBosses));

    // 8. Outer Copper Flank Thermal-Relief Flutes & Polarity Identification Badges (+ / -)
    var flutes = [
      { x: outerFaceX + side * 0.002, y: 0, z: -0.34, sx: 0.008, sy: BAR_H - 0.40, sz: 0.055 },
      { x: outerFaceX + side * 0.002, y: 0, z: -0.04, sx: 0.008, sy: BAR_H - 0.40, sz: 0.055 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperDark, flutes));

    // Embossed polarity plaques & symbols on both outer flank and rear face
    var badgeYs = [3.62, 0.00, -3.62];
    var plaques = [];
    var symbols = [];
    for (var bi = 0; bi < badgeYs.length; bi++) {
      var by0 = badgeYs[bi];
      // Outer flank badge
      plaques.push({
        x: outerFaceX + side * 0.006,
        y: by0,
        z: -0.19,
        sx: 0.010,
        sy: 0.24,
        sz: 0.18
      });
      // Horizontal bar of + or -
      symbols.push({
        x: outerFaceX + side * 0.012,
        y: by0,
        z: -0.19,
        sx: 0.008,
        sy: 0.032,
        sz: 0.115
      });
      if (isPos) {
        // Vertical bar of +
        symbols.push({
          x: outerFaceX + side * 0.012,
          y: by0,
          z: -0.19,
          sx: 0.008,
          sy: 0.115,
          sz: 0.032
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, isPos ? MAT.polarityPos : MAT.polarityNeg, plaques));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.silverPlate, symbols));

    // Top & bottom voltage test-probe lug taps on end faces
    var endTaps = [
      { x: spineCX, y: BAR_Y1 + 0.018, z: -0.18, sx: 0.11, sy: 0.036, sz: 0.11 },
      { x: spineCX, y: BAR_Y0 - 0.018, z: -0.18, sx: 0.11, sy: 0.036, sz: 0.11 }
    ];
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.brassInsert, endTaps));

    return group;
  }

  // ===========================================================================
  // 3A. CENTER INTER-BAR DIELECTRIC SEPARATOR + TOP/BOTTOM INSULATING BOOTS (insul)
  // ===========================================================================
  function buildCenterInsulator() {
    var group = new THREE.Group();
    group.name = 'Center_InterBar_Dielectric_Separator';

    // 1. Core Rigid GPO-3 / Nomex Dielectric Plate between bar_p and bar_n
    group.add(enableShadows(new THREE.Mesh(
      createVerticalBarGeo(0, -0.25, 0.088, 0.82, 0.012, -4.80, 4.80, 0.006, 0.010),
      MAT.insulAmber
    )));

    // 2. Laminated Kapton Polyimide Dielectric Film Sheets on both faces (visible layered edge!)
    var kaptonLayers = [
      { x: -0.047, y: 0, z: -0.22, sx: 0.008, sy: 9.52, sz: 0.74 },
      { x:  0.047, y: 0, z: -0.22, sx: 0.008, sy: 9.52, sz: 0.74 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.insulKapton, kaptonLayers));

    // 3. Front Protruding Arc-Flash & Blind-Mate Guide Divider Fin: z in [+0.16, +0.74]
    group.add(enableShadows(new THREE.Mesh(
      createKnifeBladeGeo(0, 0.060, 0.15, 0.65, 0.74, 0.022, -4.76, 4.76, 0.005, 0.008),
      MAT.insulAmber
    )));

    // 4. Horizontal Anti-Tracking Creepage Barrier Ribs along the divider fin & rear spine
    var creepYs = [4.45, 2.95, 2.28, 0.65, -0.65, -2.28, -2.95, -4.45];
    var creepRibs = [];
    for (var i = 0; i < creepYs.length; i++) {
      // Front divider creepage rib
      creepRibs.push({ x: 0, y: creepYs[i], z: 0.44, sx: 0.092, sy: 0.036, sz: 0.50 });
      // Rear high-voltage creepage fin collar
      creepRibs.push({ x: 0, y: creepYs[i], z: -0.60, sx: 0.115, sy: 0.042, sz: 0.14 });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.insulCream, creepRibs));

    // 5. Molded Dielectric Tie-Bolt Isolation Bushings at the 5 Standoff Stations
    var bushings = [];
    for (var bi = 0; bi < MOUNT_YS.length; bi++) {
      bushings.push({
        x: 0, y: MOUNT_YS[bi], z: -0.58,
        sx: 0.11, sy: 0.13, sz: 0.11,
        rz: Math.PI * 0.5
      });
    }
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.insulCream, bushings));

    // 6. Top & Bottom Molded Insulating End-Cap Boots (electrically seal busbar ends)
    var endCapGeo = createVerticalBarGeo(0, 0.03, 0.98, 1.24, 0.06, -0.075, 0.075, 0.010, 0.012);
    var topCap = enableShadows(new THREE.Mesh(endCapGeo, MAT.insulCream));
    topCap.position.set(0, 4.79, 0);
    group.add(topCap);

    var botCap = enableShadows(new THREE.Mesh(endCapGeo, MAT.insulCream));
    botCap.position.set(0, -4.79, 0);
    group.add(botCap);

    // Subtle amber dielectric gasket seams under top/bottom boots
    var capGaskets = [
      { x: 0, y: 4.705, z: 0.03, sx: 0.92, sy: 0.022, sz: 1.18 },
      { x: 0, y: -4.705, z: 0.03, sx: 0.92, sy: 0.022, sz: 1.18 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.insulKapton, capGaskets));

    return group;
  }

  // ===========================================================================
  // 3B. LEFT & RIGHT OUTER INSULATING JACKETS (insul)
  // Wraps outer flanks & rear lips of bar_p / bar_n while leaving silver blades clear
  // ===========================================================================
  function buildOuterInsulator(side) {
    // side = -1 (Left outer jacket for bar_p), +1 (Right outer jacket for bar_n)
    var isLeft = side < 0;
    var group = new THREE.Group();
    group.name = isLeft ? 'Left_Outer_Insulating_Jacket' : 'Right_Outer_Insulating_Jacket';

    var xStart = isLeft ? -0.50 : 0.43;
    var thickX = 0.07;

    // Carved dielectric inspection / thermal-window cutouts on the outer flank
    var sideHoles = [
      { cz: -0.20, cy:  3.62, wz: 0.34, hy: 1.05, ch: 0.04 },
      { cz: -0.20, cy:  1.15, wz: 0.36, hy: 1.65, ch: 0.04 },
      { cz: -0.20, cy: -1.15, wz: 0.36, hy: 1.65, ch: 0.04 },
      { cz: -0.20, cy: -3.62, wz: 0.34, hy: 1.05, ch: 0.04 }
    ];

    // 1. Main Molded UL94-V0 Glass-Filled PBT Outer Jacket Wall: z in [-0.58, +0.15]
    group.add(enableShadows(new THREE.Mesh(
      createYZPerforatedPlateGeo(-0.58, 0.15, -4.72, 4.72, xStart, thickX, 0.035, sideHoles),
      MAT.insulCream
    )));

    // 2. Inset Thin High-K Ceramic-Polyimide Dielectric Window Films inside the 4 framed pockets
    // (Shows electrical insulation barrier while allowing lateral heat transfer to optional liquid plate!)
    var filmX = isLeft ? -0.465 : 0.465;
    var filmItems = [];
    for (var fi = 0; fi < sideHoles.length; fi++) {
      var sh = sideHoles[fi];
      filmItems.push({
        x: filmX,
        y: sh.cy,
        z: sh.cz,
        sx: 0.018,
        sy: sh.hy + 0.02,
        sz: sh.wz + 0.02
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.insulAmber, filmItems));

    // 3. Rear L-Wrap Creepage Return Lip along z = [-0.58, -0.53]
    // Segmented cleanly around the 4 power-shelf feed-in zones so lugs bolt directly to copper!
    var rearSegs = [
      [ 4.24,  4.72],
      [ 2.28,  2.98],
      [-2.28,  2.28],
      [-2.98, -2.28],
      [-4.72, -4.24]
    ];
    var rearLips = [];
    for (var ri = 0; ri < rearSegs.length; ri++) {
      var yA = rearSegs[ri][0];
      var yB = rearSegs[ri][1];
      rearLips.push({
        x: side * 0.425,
        y: (yA + yB) * 0.5,
        z: -0.555,
        sx: 0.15,
        sy: yB - yA,
        sz: 0.050
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.insulCream, rearLips));

    // 4. Front Chamfered Finger-Guard Shoulder Strip at z = +0.145
    group.add(makeBoxMesh(0.11, 9.40, 0.042, MAT.insulRib, side * 0.445, 0, 0.145));

    // 5. Molded Horizontal Stiffening Ribs & Shroud Latch Catch Pockets along outer edge
    var ribYs = [4.30, 2.30, 0.00, -2.30, -4.30];
    var outerRibs = [];
    for (var qi = 0; qi < ribYs.length; qi++) {
      outerRibs.push({
        x: side * 0.502,
        y: ribYs[qi],
        z: -0.21,
        sx: 0.016,
        sy: 0.075,
        sz: 0.68
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.insulRib, outerRibs));

    // 6. Full-Height Color-Coded Polarity Accent Stripe along the front outer bevel
    group.add(makeBoxMesh(
      0.016,
      9.24,
      0.036,
      isLeft ? MAT.polarityPos : MAT.polarityNeg,
      side * 0.502,
      0,
      0.115
    ));

    return group;
  }

  // ===========================================================================
  // 4. SEMI-TRANSPARENT FINGER-SAFE PROTECTIVE SHROUD WITH VENT HOLES (cover)
  // Real punched blind-mate clip access windows + front & side ventilation slots
  // ===========================================================================
  function buildCover() {
    var group = new THREE.Group();
    group.name = 'Polycarbonate_FingerSafe_Cover';

    // --- Front Perforated Polycarbonate Panel: x in [-0.58, +0.58], z in [+0.78, +0.83] ---
    var frontHoles = [];
    var i;

    // 12 pairs of blind-mate clip pass-through windows (left for bar_p, right for bar_n)
    for (i = 0; i < CLIP_SLOTS.length; i++) {
      var sl = CLIP_SLOTS[i];
      var slotH = sl.h + 0.015;
      frontHoles.push({ cx: -0.25, cy: sl.y, w: 0.36, h: slotH, ch: 0.025 });
      frontHoles.push({ cx:  0.25, cy: sl.y, w: 0.36, h: slotH, ch: 0.025 });
    }

    // Upper & Lower front ventilation cooling slots (7 rows x 2 columns each = 28 real vent holes)
    var ventYs = [2.55, 2.85, 3.15, 3.45, 3.75, 4.05, 4.35];
    for (i = 0; i < ventYs.length; i++) {
      var vy = ventYs[i];
      frontHoles.push({ cx: -0.25, cy:  vy, w: 0.34, h: 0.125, ch: 0.032 });
      frontHoles.push({ cx:  0.25, cy:  vy, w: 0.34, h: 0.125, ch: 0.032 });
      frontHoles.push({ cx: -0.25, cy: -vy, w: 0.34, h: 0.125, ch: 0.032 });
      frontHoles.push({ cx:  0.25, cy: -vy, w: 0.34, h: 0.125, ch: 0.032 });
    }

    group.add(new THREE.Mesh(
      createXYPerforatedPlateGeo(-0.58, 0.58, -4.72, 4.72, 0.78, 0.048, 0.045, frontHoles),
      MAT.coverGlass
    ));

    // --- Left & Right Perforated Polycarbonate Side Cheeks: z in [+0.16, +0.83] ---
    var sideVents = [];
    for (var sv = -8; sv <= 8; sv++) {
      sideVents.push({
        cz: 0.48,
        cy: sv * 0.50,
        wz: 0.32,
        hy: 0.23,
        ch: 0.045
      });
    }
    var sideCheekGeo = createYZPerforatedPlateGeo(0.16, 0.83, -4.72, 4.72, 0, 0.040, 0.035, sideVents);

    var leftCheek = new THREE.Mesh(sideCheekGeo, MAT.coverGlass);
    leftCheek.position.set(-0.58, 0, 0);
    group.add(leftCheek);

    var rightCheek = new THREE.Mesh(sideCheekGeo, MAT.coverGlass);
    rightCheek.position.set(0.54, 0, 0);
    group.add(rightCheek);

    // --- Semi-Opaque Structural Perimeter Frame, Corner Stiffeners & Bay Dividers ---
    // Keeps the transparent shroud silhouette razor-sharp on both light & dark backgrounds
    var rimParts = [
      // Top & bottom end closure caps
      { x: 0, y:  4.72, z: 0.495, sx: 1.16, sy: 0.042, sz: 0.67 },
      { x: 0, y: -4.72, z: 0.495, sx: 1.16, sy: 0.042, sz: 0.67 },
      // Front vertical corner bevel rails
      { x: -0.568, y: 0, z: 0.815, sx: 0.034, sy: 9.44, sz: 0.042 },
      { x:  0.568, y: 0, z: 0.815, sx: 0.034, sy: 9.44, sz: 0.042 },
      // Rear side-cheek edge stiffener rails
      { x: -0.560, y: 0, z: 0.175, sx: 0.044, sy: 9.44, sz: 0.034 },
      { x:  0.560, y: 0, z: 0.175, sx: 0.044, sy: 9.44, sz: 0.034 },
      // Central vertical finger-guard spine stiffener on front face
      { x: 0, y: 0, z: 0.832, sx: 0.056, sy: 9.36, sz: 0.020 },
      // Horizontal zone divider trim bars (between vents, compute bay, and NVLink switch bay)
      { x: 0, y:  2.34, z: 0.832, sx: 1.12, sy: 0.044, sz: 0.022 },
      { x: 0, y:  0.65, z: 0.832, sx: 1.12, sy: 0.036, sz: 0.020 },
      { x: 0, y: -0.65, z: 0.832, sx: 1.12, sy: 0.036, sz: 0.020 },
      { x: 0, y: -2.34, z: 0.832, sx: 1.12, sy: 0.044, sz: 0.022 }
    ];
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.coverRim, rimParts));

    // --- High-Voltage Safety-Amber Snap-Fit Latches & Warning Strips ---
    var latchYs = [4.15, 2.34, 0.00, -2.34, -4.15];
    var latches = [];
    for (var li = 0; li < latchYs.length; li++) {
      var ly = latchYs[li];
      latches.push({ x: -0.578, y: ly, z: 0.19, sx: 0.046, sy: 0.16, sz: 0.085 });
      latches.push({ x:  0.578, y: ly, z: 0.19, sx: 0.046, sy: 0.16, sz: 0.085 });
    }
    // High-voltage caution accent stripes at top & bottom front brow
    latches.push({ x: 0, y:  4.58, z: 0.836, sx: 0.96, sy: 0.065, sz: 0.016 });
    latches.push({ x: 0, y: -4.58, z: 0.836, sx: 0.96, sy: 0.065, sz: 0.016 });
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.safetyAmber, latches));

    return group;
  }

  // ===========================================================================
  // 5A. RACK-SCALE COLUMN OF 12 BLIND-MATE SPRING-FINGER BUSBAR CLIPS (clip)
  // Engaged along the +Z front contact blades of bar_p & bar_n
  // ===========================================================================
  function buildClipColumn() {
    var group = new THREE.Group();
    group.name = 'Rack_BlindMate_Busbar_Clip_Column';

    // Shared curved spring-finger profiles (z = 1.0 rear root -> 0.44 contact crown -> 0.0 flared tip)
    var fingerProfile = [
      [1.00, 0.72],
      [0.84, 0.56],
      [0.64, 0.22],
      [0.44, 0.00],
      [0.24, 0.22],
      [0.08, 0.68],
      [0.00, 1.00]
    ];
    var backupProfile = [
      [1.00, 0.68],
      [0.80, 0.46],
      [0.56, 0.08],
      [0.36, 0.00],
      [0.26, 0.24]
    ];

    var fLen = 0.42; // spans z from +0.24 (flared tip) to +0.66 (rear yoke root)
    var geoFingerR = createSpringFingerGeo(fLen, 0.013, 0.044, 0.036,  1, fingerProfile);
    var geoFingerL = createSpringFingerGeo(fLen, 0.013, 0.044, 0.036, -1, fingerProfile);
    var geoBackupR = createSpringFingerGeo(fLen, 0.011, 0.040, 0.072,  1, backupProfile);
    var geoBackupL = createSpringFingerGeo(fLen, 0.011, 0.040, 0.072, -1, backupProfile);

    var fingersR = [];
    var fingersL = [];
    var backupsR = [];
    var backupsL = [];
    var copperYokes = [];
    var silverLugs = [];
    var housings = [];
    var housingAccents = [];
    var posMarkers = [];
    var negMarkers = [];
    var guidePins = [];

    for (var i = 0; i < CLIP_SLOTS.length; i++) {
      var sl = CLIP_SLOTS[i];
      var cy = sl.y;
      var ch = sl.h;
      var isSwitch = sl.kind === 'switch';
      var fCount = isSwitch ? 3 : 4;
      var fSpan = ch * 0.74;

      // Both poles: p = -1 (bar_p at -0.245), p = +1 (bar_n at +0.245)
      for (var p = -1; p <= 1; p += 2) {
        var poleX = p * BLADE_CX;
        var halfBlade = BLADE_W * 0.5; // 0.115

        // Multi-finger elastic CuBe contact leaves pinching both sides of each silver blade
        for (var f = 0; f < fCount; f++) {
          var fy = cy - fSpan * 0.5 + (fCount > 1 ? (f / (fCount - 1)) * fSpan : 0);
          var syScale = isSwitch ? 0.86 : 1.0;
          fingersR.push({ x: poleX + halfBlade, y: fy, z: 0.24, sy: syScale });
          fingersL.push({ x: poleX - halfBlade, y: fy, z: 0.24, sy: syScale });
        }

        // Twin stainless-steel backup preload over-springs per side
        for (var b = -1; b <= 1; b += 2) {
          var by = cy + b * (fSpan * 0.26);
          var bSy = isSwitch ? 0.78 : 1.0;
          backupsR.push({ x: poleX + halfBlade + 0.016, y: by, z: 0.24, sy: bSy });
          backupsL.push({ x: poleX - halfBlade - 0.016, y: by, z: 0.24, sy: bSy });
        }

        // Solid CuCrZr U-yoke base anchoring the spring fingers at z = 0.66..0.96
        copperYokes.push({
          x: poleX,
          y: cy,
          z: 0.80,
          sx: 0.30,
          sy: ch * 0.82,
          sz: 0.28
        });
        // Rear tray-side power busbar terminal tongue extending out to z = 1.50
        silverLugs.push({
          x: poleX,
          y: cy,
          z: 1.38,
          sx: 0.22,
          sy: ch * 0.44,
          sz: 0.24
        });
        // Terminal bolt boss on rear lug
        guidePins.push({
          x: poleX,
          y: cy + ch * 0.25,
          z: 1.42,
          sx: 0.065,
          sy: 0.045,
          sz: 0.065
        });

        // Color-coded polarity insert on rear face of housing
        (p < 0 ? posMarkers : negMarkers).push({
          x: poleX,
          y: cy,
          z: 1.27,
          sx: 0.14,
          sy: ch * 0.26,
          sz: 0.024
        });
      }

      // Molded insulated blind-mate housing body (straddles center divider fin with open keyway)
      // Left & right pole housing blocks + rear bridge bar
      housings.push({ x: -0.27, y: cy, z: 1.04, sx: 0.42, sy: ch * 0.96, sz: 0.40 });
      housings.push({ x:  0.27, y: cy, z: 1.04, sx: 0.42, sy: ch * 0.96, sz: 0.40 });
      housings.push({ x:  0.00, y: cy, z: 1.18, sx: 0.96, sy: ch * 0.92, sz: 0.16 });

      // Side flange ears & floating-alignment blind-mate guide pins
      housingAccents.push({ x: -0.49, y: cy, z: 1.08, sx: 0.08, sy: ch * 0.72, sz: 0.28 });
      housingAccents.push({ x:  0.49, y: cy, z: 1.08, sx: 0.08, sy: ch * 0.72, sz: 0.28 });

      guidePins.push({
        x: -0.49, y: cy, z: 0.89,
        sx: 0.046, sy: 0.16, sz: 0.046,
        rx: Math.PI * 0.5
      });
      guidePins.push({
        x:  0.49, y: cy, z: 0.89,
        sx: 0.046, sy: 0.16, sz: 0.046,
        rx: Math.PI * 0.5
      });
    }

    group.add(buildInstanced(geoFingerR, MAT.copperBeryl, fingersR));
    group.add(buildInstanced(geoFingerL, MAT.copperBeryl, fingersL));
    group.add(buildInstanced(geoBackupR, MAT.springSteel, backupsR));
    group.add(buildInstanced(geoBackupL, MAT.springSteel, backupsL));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperPos, copperYokes));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.silverPlate, silverLugs));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.clipHousing, housings));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.clipAccent, housingAccents));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.polarityPos, posMarkers));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.polarityNeg, negMarkers));
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.steelHardware, guidePins));

    return group;
  }

  // ===========================================================================
  // 5B. ENLARGED HERO BLIND-MATE SPRING-FINGER BUSBAR CLIP SHOWCASE (clip)
  // High-detail magnified cutaway unit showcasing 32 elastic CuBe contact fingers,
  // 32 silver contact domes, 32 stainless backup leaves, laminated flex shunts,
  // floating guide pins, and interactive internal sub-explosion via onExplode(t)
  // ===========================================================================
  function buildHeroClip() {
    var group = new THREE.Group();
    group.name = 'Enlarged_Hero_BlindMate_Busbar_Clip';
    // Positioned cleanly on +X showcase flank, angled so spring jaws face the front-right camera
    group.position.set(2.38, 0.0, 0.50);
    group.rotation.y = -Math.PI * 0.82;

    // Sub-groups that animate cleanly during onExplode(t) to reveal internal spring mechanics
    var coreGrp = new THREE.Group();
    var springsLeftGrp = new THREE.Group();
    var springsRightGrp = new THREE.Group();
    var topCapGrp = new THREE.Group();
    var rearTermGrp = new THREE.Group();
    group.add(coreGrp);
    group.add(springsLeftGrp);
    group.add(springsRightGrp);
    group.add(topCapGrp);
    group.add(rearTermGrp);

    // High-resolution 9-point curved S-crown spring finger profile
    var heroFingerProfile = [
      [1.00, 0.72],
      [0.88, 0.62],
      [0.74, 0.36],
      [0.58, 0.12],
      [0.44, 0.00], // Contact crown apex
      [0.30, 0.10],
      [0.17, 0.36],
      [0.06, 0.76],
      [0.00, 1.00]
    ];
    var heroBackupProfile = [
      [1.00, 0.70],
      [0.86, 0.56],
      [0.68, 0.24],
      [0.46, 0.00],
      [0.32, 0.14],
      [0.24, 0.34]
    ];

    var fLen = 0.88;     // z in [-0.94, -0.06]
    var fZ0 = -0.94;
    var fCount = 8;      // 8 independent fingers per bank -> 32 fingers total!
    var fSpanY = 0.76;
    var poleOffsetX = 0.47;
    var halfSlot = 0.21; // Open slot width = 0.42 (clearly shows gap where busbar blade enters)

    var geoHeroFingerR = createSpringFingerGeo(fLen, 0.026, 0.095, 0.068,  1, heroFingerProfile);
    var geoHeroFingerL = createSpringFingerGeo(fLen, 0.026, 0.095, 0.068, -1, heroFingerProfile);
    var geoHeroBackupR = createSpringFingerGeo(fLen, 0.020, 0.088, 0.056,  1, heroBackupProfile);
    var geoHeroBackupL = createSpringFingerGeo(fLen, 0.020, 0.088, 0.056, -1, heroBackupProfile);

    var fingersR = [];
    var fingersL = [];
    var crownBeads = [];
    var backupsOuterR = [];
    var backupsOuterL = [];
    var backupsInnerR = [];
    var backupsInnerL = [];

    for (var p = -1; p <= 1; p += 2) {
      var px = p * poleOffsetX;

      for (var f = 0; f < fCount; f++) {
        var fy = -fSpanY * 0.5 + (f / (fCount - 1)) * fSpanY;

        // Opposing right (+X) and left (-X) golden CuBe elastic spring fingers
        fingersR.push({ x: px + halfSlot, y: fy, z: fZ0 });
        fingersL.push({ x: px - halfSlot, y: fy, z: fZ0 });

        // Gleaming silver-plated domed contact beads right at the crown apex (z = fZ0 + 0.44 * fLen)
        var crownZ = fZ0 + 0.44 * fLen;
        crownBeads.push({
          x: px + halfSlot - 0.006, y: fy, z: crownZ,
          sx: 0.026, sy: 0.058, sz: 0.054
        });
        crownBeads.push({
          x: px - halfSlot + 0.006, y: fy, z: crownZ,
          sx: 0.026, sy: 0.058, sz: 0.054
        });

        // Stainless-steel cantilever backup preload springs (placed in side-separating groups!)
        if (p < 0) {
          backupsOuterL.push({ x: px - halfSlot - 0.032, y: fy, z: fZ0 });
          backupsInnerR.push({ x: px + halfSlot + 0.032, y: fy, z: fZ0 });
        } else {
          backupsInnerL.push({ x: px - halfSlot - 0.032, y: fy, z: fZ0 });
          backupsOuterR.push({ x: px + halfSlot + 0.032, y: fy, z: fZ0 });
        }
      }

      // Machined Heavy Copper-Alloy U-Yoke Base anchoring all 16 fingers of this pole
      coreGrp.add(enableShadows(new THREE.Mesh(
        createVerticalBarGeo(px, 0.09, 0.62, 0.34, 0.04, -0.43, 0.43, 0.014, 0.016),
        p < 0 ? MAT.copperPos : MAT.copperNeg
      )));
      // Silver-plated front root clamping bars where spring fingers are laser-welded/crimped
      coreGrp.add(makeBoxMesh(0.055, 0.84, 0.14, MAT.silverBurnish, px - halfSlot - 0.068, 0, -0.06));
      coreGrp.add(makeBoxMesh(0.055, 0.84, 0.14, MAT.silverBurnish, px + halfSlot + 0.068, 0, -0.06));

      // Riveted retention pins along yoke clamp bars
      var rivets = [];
      for (var rv = -2; rv <= 2; rv++) {
        rivets.push({
          x: px - halfSlot - 0.098, y: rv * 0.17, z: -0.06,
          sx: 0.032, sy: 0.022, sz: 0.032, rz: Math.PI * 0.5
        });
        rivets.push({
          x: px + halfSlot + 0.098, y: rv * 0.17, z: -0.06,
          sx: 0.032, sy: 0.022, sz: 0.032, rz: Math.PI * 0.5
        });
      }
      coreGrp.add(buildInstanced(GEO_UNIT_CYL, MAT.steelHardware, rivets));

      // --- Rear Laminated Copper Flex-Shunt + Bolted Tray Terminal Tail (in rearTermGrp) ---
      // 4 thin flexible copper expansion foils bridging yoke to tray lug
      for (var fl = 0; fl < 4; fl++) {
        var foilY = -0.22 + fl * 0.145;
        rearTermGrp.add(makeBoxMesh(
          0.36, 0.032, 0.44,
          fl % 2 === 0 ? MAT.copperPos : MAT.copperDark,
          px, foilY, 0.44
        ));
      }
      // Silver-plated heavy bolted compute-tray power terminal block
      rearTermGrp.add(enableShadows(new THREE.Mesh(
        createVerticalBarGeo(px, 0.78, 0.42, 0.34, 0.035, -0.28, 0.28, 0.012, 0.014),
        MAT.silverPlate
      )));
      // Twin M6 stainless hex-flange bolts + brass washers on rear terminal lug
      var lugBolts = [
        { x: px - 0.10, y: 0.305, z: 0.80, sx: 0.105, sy: 0.052, sz: 0.105 },
        { x: px + 0.10, y: 0.305, z: 0.80, sx: 0.105, sy: 0.052, sz: 0.105 }
      ];
      rearTermGrp.add(buildInstanced(GEO_UNIT_HEX, MAT.steelHardware, lugBolts));
      var lugWashers = [
        { x: px - 0.10, y: 0.284, z: 0.80, sx: 0.138, sy: 0.016, sz: 0.138 },
        { x: px + 0.10, y: 0.284, z: 0.80, sx: 0.138, sy: 0.016, sz: 0.138 }
      ];
      rearTermGrp.add(buildInstanced(GEO_UNIT_CYL, MAT.brassInsert, lugWashers));

      // Polarity emblem bars (+ / -) on rear insulated shroud face
      rearTermGrp.add(makeBoxMesh(
        0.26, 0.14, 0.028,
        p < 0 ? MAT.polarityPos : MAT.polarityNeg,
        px, 0, 0.96
      ));
      rearTermGrp.add(makeBoxMesh(0.11, 0.026, 0.012, MAT.silverPlate, px, 0, 0.976));
      if (p < 0) {
        rearTermGrp.add(makeBoxMesh(0.026, 0.11, 0.012, MAT.silverPlate, px, 0, 0.976));
      }
    }

    // Add instanced spring fingers, silver contact crowns, and steel over-springs
    coreGrp.add(buildInstanced(geoHeroFingerR, MAT.copperBeryl, fingersR));
    coreGrp.add(buildInstanced(geoHeroFingerL, MAT.copperBeryl, fingersL));
    coreGrp.add(buildInstanced(GEO_UNIT_SPH, MAT.silverPlate, crownBeads));

    // Inner backup springs stay near core; outer backup springs separate laterally on explode!
    coreGrp.add(buildInstanced(geoHeroBackupR, MAT.springSteel, backupsInnerR));
    coreGrp.add(buildInstanced(geoHeroBackupL, MAT.springSteel, backupsInnerL));
    springsLeftGrp.add(buildInstanced(geoHeroBackupL, MAT.springSteel, backupsOuterL));
    springsRightGrp.add(buildInstanced(geoHeroBackupR, MAT.springSteel, backupsOuterR));

    // --- Lower Molded Insulated Guide Housing + Center Arc-Divider Keyway ---
    // Lower base deck
    coreGrp.add(enableShadows(new THREE.Mesh(
      createVerticalBarGeo(0, 0.12, 1.84, 0.72, 0.06, -0.50, -0.43, 0.010, 0.010),
      MAT.clipHousing
    )));
    // Central insulating partition wall between + and - jaws (with blind-mate alignment slot!)
    coreGrp.add(enableShadows(new THREE.Mesh(
      createVerticalBarGeo(0, 0.10, 0.11, 0.68, 0.02, -0.46, 0.46, 0.008, 0.010),
      MAT.insulAmber
    )));
    // Left & Right outer structural housing cheeks with floating blind-mate guide pins
    for (var hs = -1; hs <= 1; hs += 2) {
      coreGrp.add(enableShadows(new THREE.Mesh(
        createVerticalBarGeo(hs * 0.90, 0.12, 0.14, 0.68, 0.03, -0.46, 0.46, 0.010, 0.012),
        MAT.clipHousing
      )));
      // Tapered lead-in guide ear extending slightly forward
      coreGrp.add(makeBoxMesh(0.11, 0.64, 0.24, MAT.clipAccent, hs * 0.91, 0, -0.30));

      // Floating-mount blind-mate stainless steel alignment guide pin + bullet nose
      var pinShaft = enableShadows(new THREE.Mesh(GEO_UNIT_CYL, MAT.steelHardware));
      pinShaft.scale.set(0.088, 0.42, 0.088);
      pinShaft.rotation.x = Math.PI * 0.5;
      pinShaft.position.set(hs * 0.91, 0, -0.54);
      coreGrp.add(pinShaft);

      var pinNose = enableShadows(new THREE.Mesh(GEO_UNIT_SPH, MAT.silverPlate));
      pinNose.scale.set(0.088, 0.088, 0.12);
      pinNose.position.set(hs * 0.91, 0, -0.75);
      coreGrp.add(pinNose);

      // Floating compliance collar ring around guide pin root
      var pinCollar = enableShadows(new THREE.Mesh(GEO_UNIT_CYL, MAT.brassInsert));
      pinCollar.scale.set(0.125, 0.06, 0.125);
      pinCollar.rotation.x = Math.PI * 0.5;
      pinCollar.position.set(hs * 0.91, 0, -0.38);
      coreGrp.add(pinCollar);
    }

    // --- Removable Upper Insulated Cutaway Housing Shroud Cap (lifts in +Y on explode!) ---
    topCapGrp.add(enableShadows(new THREE.Mesh(
      createVerticalBarGeo(0, 0.12, 1.84, 0.72, 0.06, 0.43, 0.51, 0.010, 0.010),
      MAT.clipHousing
    )));
    // Raised cooling louver ribs on top cap
    var topRibs = [];
    for (var tr = -3; tr <= 3; tr++) {
      topRibs.push({ x: tr * 0.22, y: 0.522, z: 0.12, sx: 0.08, sy: 0.022, sz: 0.52 });
    }
    topCapGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.clipAccent, topRibs));
    // Safety latch tabs locking top cap onto side cheeks
    topCapGrp.add(makeBoxMesh(0.06, 0.14, 0.16, MAT.safetyAmber, -0.94, 0.42, 0.12));
    topCapGrp.add(makeBoxMesh(0.06, 0.14, 0.16, MAT.safetyAmber,  0.94, 0.42, 0.12));

    // Rear insulated terminal separator frame (moves with rearTermGrp)
    rearTermGrp.add(makeBoxMesh(0.10, 0.76, 0.56, MAT.insulCream, 0, 0, 0.64));
    rearTermGrp.add(makeBoxMesh(1.66, 0.09, 0.16, MAT.clipAccent, 0,  0.34, 0.56));
    rearTermGrp.add(makeBoxMesh(1.66, 0.09, 0.16, MAT.clipAccent, 0, -0.34, 0.56));

    // Zero-allocation per-frame explode hook: smoothly dissects the hero clip's sub-layers!
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.2) u = 1.2;
      topCapGrp.position.y = 0.48 * u;
      springsLeftGrp.position.x = -0.22 * u;
      springsRightGrp.position.x = 0.22 * u;
      rearTermGrp.position.z = 0.36 * u;
    };

    return group;
  }

  // ===========================================================================
  // 6. POWER SHELF FEED-IN COPPER BUSBAR JUMPERS (shelf_in)
  // Upper & Lower 33kW ORV3 power shelf laminated input copper segments
  // ===========================================================================
  function buildShelfFeedIn(ys, label) {
    var group = new THREE.Group();
    group.name = label;

    var tinPalms = [];
    var hexBolts = [];
    var washers = [];
    var flexLeavesPos = [];
    var flexLeavesNeg = [];
    var silverTongues = [];
    var clampBlocks = [];
    var centerFins = [];
    var posTags = [];
    var negTags = [];

    for (var i = 0; i < ys.length; i++) {
      var sy = ys[i];

      // Central dielectric bridge clamp & high-voltage isolation barrier between + and - feeds
      clampBlocks.push({ x: 0, y: sy, z: -0.84, sx: 1.04, sy: 0.40, sz: 0.14 });
      centerFins.push({ x: 0, y: sy, z: -0.90, sx: 0.068, sy: 0.46, sz: 0.68 });

      // Both poles (-1 for +50V bar_p, +1 for 0V bar_n)
      for (var p = -1; p <= 1; p += 2) {
        var xBar = p * BAR_CX;    // +/- 0.2375 (bolts to rear of vertical busbar)
        var xShelf = p * 0.33;    // +/- 0.33 (jogs outward slightly for power shelf output blade)

        // 1. Satin tin-plated vertical bolted mounting palm against busbar rear (z = -0.56..-0.51)
        tinPalms.push({
          x: xBar,
          y: sy,
          z: -0.538,
          sx: 0.26,
          sy: 0.38,
          sz: 0.045
        });

        // 2x2 M8 stainless hex-flange bolts + conical Belleville washers
        for (var bx = -1; bx <= 1; bx += 2) {
          for (var by = -1; by <= 1; by += 2) {
            var hx = xBar + bx * 0.072;
            var hy = sy + by * 0.115;
            hexBolts.push({
              x: hx, y: hy, z: -0.582,
              sx: 0.068, sy: 0.044, sz: 0.068,
              rx: Math.PI * 0.5
            });
            washers.push({
              x: hx, y: hy, z: -0.562,
              sx: 0.092, sy: 0.012, sz: 0.092,
              rx: Math.PI * 0.5
            });
          }
        }

        // 2. Three-Layer Laminated Flexible Copper Thermal-Expansion Shunt (z = -0.88..-0.56)
        // Gently stepped across 3 thin parallel copper foils with visible air-cooling gaps
        var targetArr = p < 0 ? flexLeavesPos : flexLeavesNeg;
        for (var lf = -1; lf <= 1; lf++) {
          var leafX = (xBar + xShelf) * 0.5 + lf * 0.048;
          var yaw = p * -0.26;
          targetArr.push({
            x: leafX,
            y: sy,
            z: -0.71,
            sx: 0.028,
            sy: 0.34,
            sz: 0.34,
            ry: yaw
          });
        }

        // 3. Rear Chamfered Silver-Plated Power-Shelf Input Tongue (z = -1.24..-0.86)
        silverTongues.push({
          x: xShelf,
          y: sy,
          z: -1.05,
          sx: 0.16,
          sy: 0.34,
          sz: 0.36
        });
        // Chamfered knife-tip at rear z = -1.24
        silverTongues.push({
          x: xShelf,
          y: sy,
          z: -1.24,
          sx: 0.095,
          sy: 0.31,
          sz: 0.045
        });

        // Color-coded polarity collar on dielectric bridge clamp
        (p < 0 ? posTags : negTags).push({
          x: xShelf,
          y: sy + 0.205,
          z: -0.84,
          sx: 0.22,
          sy: 0.032,
          sz: 0.15
        });
      }
    }

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.tinPlate, tinPalms));
    group.add(buildInstanced(GEO_UNIT_HEX, MAT.steelHardware, hexBolts));
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.brassInsert, washers));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperPos, flexLeavesPos));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperNeg, flexLeavesNeg));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.silverPlate, silverTongues));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.insulCream, clampBlocks));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.insulAmber, centerFins));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.polarityPos, posTags));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.polarityNeg, negTags));

    return group;
  }

  // ===========================================================================
  // 7. INSULATED STRUCTURAL RACK MOUNTING STANDOFFS (mount)
  // 5 high-voltage corrugated polyamide/ceramic-ribbed standoff brackets on -Z
  // ===========================================================================
  function buildMounts() {
    var group = new THREE.Group();
    group.name = 'Insulated_Rack_Mounting_Standoffs';

    var flangeGeo = createXYPerforatedPlateGeo(-0.92, 0.92, -0.17, 0.17, -1.18, 0.070, 0.04, [
      { cx: -0.76, cy: 0, w: 0.16, h: 0.11, ch: 0.03 },
      { cx:  0.76, cy: 0, w: 0.16, h: 0.11, ch: 0.03 }
    ]);

    var saddleBlocks = [];
    var saddleCheeks = [];
    var postCores = [];
    var shedDiscs = [];
    var brassCollars = [];
    var rackBolts = [];
    var endGussets = [];

    for (var i = 0; i < MOUNT_YS.length; i++) {
      var my = MOUNT_YS[i];
      var isEnd = (i === 0 || i === MOUNT_YS.length - 1);

      // 1. Galvanized/Brushed Steel Rear Rack-Rail Mounting Flange (z = -1.18..-1.11)
      var flange = enableShadows(new THREE.Mesh(flangeGeo, MAT.mountBracket));
      flange.position.set(0, my, 0);
      group.add(flange);

      // Rack-rail slotted bolt hardware (M8 hex bolts & washers on both ears)
      rackBolts.push({ x: -0.76, y: my, z: -1.195, sx: 0.095, sy: 0.045, sz: 0.095, rx: Math.PI * 0.5 });
      rackBolts.push({ x:  0.76, y: my, z: -1.195, sx: 0.095, sy: 0.045, sz: 0.095, rx: Math.PI * 0.5 });

      // 2. Twin High-Voltage Corrugated Insulator Standoff Posts (z = -1.11..-0.66)
      for (var p = -1; p <= 1; p += 2) {
        var px = p * 0.255;

        // Cylindrical dielectric post core
        postCores.push({
          x: px, y: my, z: -0.885,
          sx: 0.16, sy: 0.45, sz: 0.16,
          rx: Math.PI * 0.5
        });

        // 3 radial high-voltage creepage shed ribs per insulator column
        for (var s = -1; s <= 1; s++) {
          shedDiscs.push({
            x: px, y: my, z: -0.885 + s * 0.115,
            sx: 0.275, sy: 0.044, sz: 0.275,
            rx: Math.PI * 0.5
          });
        }

        // Threaded brass inserts embedded at front & rear ends of each insulator column
        brassCollars.push({
          x: px, y: my, z: -1.095,
          sx: 0.135, sy: 0.036, sz: 0.135,
          rx: Math.PI * 0.5
        });
        brassCollars.push({
          x: px, y: my, z: -0.668,
          sx: 0.135, sy: 0.036, sz: 0.135,
          rx: Math.PI * 0.5
        });
      }

      // 3. Front Molded Glass-Filled Polyamide Busbar Clamping Saddle (z = -0.66..-0.56)
      // Split left/right clamping blocks with central relief groove straddling center insul fin
      saddleBlocks.push({ x: -0.28, y: my, z: -0.61, sx: 0.42, sy: 0.36, sz: 0.10 });
      saddleBlocks.push({ x:  0.28, y: my, z: -0.61, sx: 0.42, sy: 0.36, sz: 0.10 });
      saddleBlocks.push({ x:  0.00, y: my, z: -0.64, sx: 0.96, sy: 0.30, sz: 0.05 });

      // Side retaining bevel lips cradling rear edges of outer insul jackets
      saddleCheeks.push({ x: -0.505, y: my, z: -0.585, sx: 0.055, sy: 0.36, sz: 0.07 });
      saddleCheeks.push({ x:  0.505, y: my, z: -0.585, sx: 0.055, sy: 0.36, sz: 0.07 });

      // 4. Heavy End-Anchor Structural Gusset Caps for top (+4.65) and bottom (-4.65) mounts
      if (isEnd) {
        var dirY = my > 0 ? 1 : -1;
        endGussets.push({ x: 0, y: my + dirY * 0.26, z: -0.87, sx: 0.94, sy: 0.12, sz: 0.60 });
        endGussets.push({ x: -0.42, y: my + dirY * 0.12, z: -0.92, sx: 0.06, sy: 0.24, sz: 0.44 });
        endGussets.push({ x:  0.42, y: my + dirY * 0.12, z: -0.92, sx: 0.06, sy: 0.24, sz: 0.44 });
      }
    }

    group.add(buildInstanced(GEO_UNIT_BOX, MAT.mountNylon, saddleBlocks));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.mountRib, saddleCheeks));
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.mountNylon, postCores));
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.mountRib, shedDiscs));
    group.add(buildInstanced(GEO_UNIT_CYL, MAT.brassInsert, brassCollars));
    group.add(buildInstanced(GEO_UNIT_HEX, MAT.steelHardware, rackBolts));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.mountBracket, endGussets));

    return group;
  }

  // ===========================================================================
  // 8. CURRENT & TEMPERATURE SENSOR TELEMETRY MODULES (sense)
  // Upper: Split-core Hall-effect trunk current sensor + dual NTC temp probes + PCB
  // Lower: Dual-channel busbar thermal & Kelvin voltage-sense telemetry module
  // ===========================================================================
  function buildSensorModule(yCenter, isUpperHall) {
    var group = new THREE.Group();
    group.name = isUpperHall ? 'Upper_Hall_Current_Temp_Sensor' : 'Lower_Thermal_Voltage_Sensor';
    group.position.set(0, yCenter, 0);

    var modH = isUpperHall ? 0.46 : 0.36;

    // 1. Rear Magnetic Flux-Concentrator C-Core / Sensor Bridge Body (z in [-0.90, -0.59])
    group.add(enableShadows(new THREE.Mesh(
      createVerticalBarGeo(0.08, -0.74, 1.06, 0.26, 0.035, -modH * 0.46, modH * 0.46, 0.010, 0.012),
      MAT.sensorBody
    )));

    // Exposed laminated silicon-steel / ferrite magnetic flux concentrator core bars
    if (isUpperHall) {
      group.add(makeBoxMesh(0.86, 0.22, 0.14, MAT.ferriteCore, 0.00, 0, -0.70));
      // Twin magnetic pickup pole shoes aligned directly behind bar_p (-0.24) and bar_n (+0.24)
      group.add(makeBoxMesh(0.24, 0.24, 0.09, MAT.ferriteCore, -BAR_CX, 0, -0.615));
      group.add(makeBoxMesh(0.24, 0.24, 0.09, MAT.ferriteCore,  BAR_CX, 0, -0.615));
      // Precision Hall-effect IC sensor heads seated in the flux air gaps
      group.add(makeBoxMesh(0.08, 0.10, 0.04, MAT.icPackage, -BAR_CX, 0.13, -0.71));
      group.add(makeBoxMesh(0.08, 0.10, 0.04, MAT.icPackage,  BAR_CX, 0.13, -0.71));
    } else {
      // Lower Kelvin differential voltage-sense bridge bar
      group.add(makeBoxMesh(0.80, 0.16, 0.12, MAT.clipAccent, 0.00, 0, -0.71));
    }

    // 2. Dual Spring-Loaded Copper/Brass NTC Temperature Probe Fingers touching bar_p & bar_n rear
    for (var p = -1; p <= 1; p += 2) {
      var px = p * BAR_CX;
      // Spring-loaded probe barrel reaching from sensor body (-0.61) to busbar thermal pad (-0.525)
      var probeShaft = enableShadows(new THREE.Mesh(GEO_UNIT_CYL, MAT.steelHardware));
      probeShaft.scale.set(0.055, 0.095, 0.055);
      probeShaft.rotation.x = Math.PI * 0.5;
      probeShaft.position.set(px, -0.06, -0.575);
      group.add(probeShaft);

      // Gold/brass flat NTC thermal contact shoe pressed onto busbar rear pad
      group.add(makeBoxMesh(0.11, 0.11, 0.022, MAT.brassInsert, px, -0.06, -0.528));

      // Curved PTFE micro-sensor lead wire looping from probe into the side telemetry PCB
      group.add(createPipeMesh([
        new THREE.Vector3(px, -0.06, -0.62),
        new THREE.Vector3(px + 0.14, -0.14, -0.76),
        new THREE.Vector3(0.44, -0.10, -0.76),
        new THREE.Vector3(0.60, -0.06, -0.52)
      ], 0.013, 10, 6, p < 0 ? MAT.wireYellow : MAT.polarityPos));
    }

    // 3. Side-Mounted Telemetry & Signal-Conditioning PCB Module (+X flank: x in [+0.52, +0.80])
    // Molded protective open-front sensor caddy housing
    group.add(enableShadows(new THREE.Mesh(
      createVerticalBarGeo(0.61, -0.26, 0.16, 0.68, 0.03, -modH * 0.54, modH * 0.54, 0.010, 0.010),
      MAT.sensorBody
    )));
    // Corner elbow linking rear yoke to side PCB tray
    group.add(makeBoxMesh(0.26, modH * 0.86, 0.24, MAT.sensorBody, 0.58, 0, -0.66));

    // Exposed Green Telemetry PCB mounted on +X outer face (x = 0.705)
    var pcbH = modH * 0.88;
    var pcbD = 0.58;
    group.add(makeBoxMesh(0.032, pcbH, pcbD, MAT.pcbGreen, 0.705, 0, -0.24));

    // Surface-mount ADC/Telemetry MCU IC + Hall Amplifier ICs + MLCCs + Gold Header Pins
    group.add(makeBoxMesh(0.028, 0.14, 0.14, MAT.icPackage, 0.732, 0.03, -0.34));
    group.add(makeBoxMesh(0.024, 0.08, 0.09, MAT.icPackage, 0.730, -0.10, -0.28));

    // Row of tiny SMD MLCC decoupling caps & gold test pads
    var smds = [];
    for (var sm = 0; sm < 5; sm++) {
      smds.push({
        x: 0.728,
        y: -0.14 + sm * 0.068,
        z: -0.46,
        sx: 0.018,
        sy: 0.026,
        sz: 0.044
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.brassInsert, smds));

    // Bright cyan telemetry status LED lens
    var led = enableShadows(new THREE.Mesh(GEO_UNIT_SPH, MAT.ledCyan));
    led.scale.set(0.036, 0.046, 0.046);
    led.position.set(0.734, pcbH * 0.34, -0.02);
    group.add(led);

    // Shrouded PMBus / I2C telemetry header connector + gleaming gold contact pins
    var pinCount = isUpperHall ? 6 : 4;
    group.add(makeBoxMesh(0.082, 0.16, 0.15, MAT.insulCream, 0.752, -0.04, -0.04));
    var headerPins = [];
    for (var hp = 0; hp < pinCount; hp++) {
      var col = hp % 2;
      var row = Math.floor(hp / 2);
      headerPins.push({
        x: 0.786,
        y: -0.08 + row * 0.040,
        z: -0.065 + col * 0.048,
        sx: 0.042,
        sy: 0.014,
        sz: 0.014
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.brassInsert, headerPins));

    return group;
  }

  // ===========================================================================
  // 9. NEXT-GEN LIQUID-COOLED BUSBAR COOLING CHANNELS & UQD FITTINGS (coolant)
  // Optional high-power upgrade drawn cleanly along the -X flank of the busbar:
  // Dielectric TIM pad, brazed cold plate, exposed dual-pass micro-channel fins
  // with cyan coolant inlays, cutaway cover bezel, top Supply/Return OCP UQDs,
  // and bottom U-turn return manifold + bleed port. Sub-explodes via onExplode(t)!
  // ===========================================================================
  function buildCoolantRail() {
    var group = new THREE.Group();
    group.name = 'NextGen_Liquid_Cooled_Busbar_Option';

    var timGrp = new THREE.Group();
    var coreGrp = new THREE.Group();
    var bezelGrp = new THREE.Group();
    group.add(timGrp);
    group.add(coreGrp);
    group.add(bezelGrp);

    // --- 1. Thermally Conductive Dielectric TIM Interface Pad: x in [-0.56, -0.51] ---
    timGrp.add(enableShadows(new THREE.Mesh(
      createVerticalBarGeo(-0.535, -0.18, 0.048, 0.56, 0.016, -4.46, 4.46, 0.006, 0.008),
      MAT.timBlue
    )));
    // Subtle compliant thermal-pad diamond/ribbed embossing on +X contact face
    var timRibs = [];
    for (var tr = -10; tr <= 10; tr++) {
      timRibs.push({
        x: -0.509,
        y: tr * 0.40,
        z: -0.18,
        sx: 0.006,
        sy: 0.14,
        sz: 0.48
      });
    }
    timGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.coolantFluid, timRibs));

    // --- 2. Brazed Aluminum/Stainless Cold-Plate Manifold Spine: x in [-0.84, -0.56] ---
    // Base cold plate slab backing the internal micro-channels
    coreGrp.add(enableShadows(new THREE.Mesh(
      createVerticalBarGeo(-0.64, -0.18, 0.16, 0.60, 0.025, -4.52, 4.52, 0.010, 0.012),
      MAT.coolantBody
    )));

    // Perimeter machined channel walls framing the dual-pass cooling cavity (x in [-0.84, -0.72])
    var wallParts = [
      // Front outer wall (z = +0.09)
      { x: -0.78, y: 0, z:  0.09, sx: 0.12, sy: 8.96, sz: 0.06 },
      // Rear outer wall (z = -0.45)
      { x: -0.78, y: 0, z: -0.45, sx: 0.12, sy: 8.96, sz: 0.06 },
      // Central flow-divider baffle separating Supply (front) & Return (rear) passes (z = -0.18)
      { x: -0.78, y: 0.18, z: -0.18, sx: 0.115, sy: 8.20, sz: 0.056 }
    ];
    coreGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.coolantBody, wallParts));

    // Twin Parallel Brazed Copper Cooling Channels + Visible Cyan PG25 Coolant Fluid Core
    // Supply pass (front channel: z = -0.045) & Return pass (rear channel: z = -0.315)
    coreGrp.add(makeBoxMesh(0.088, 8.64, 0.185, MAT.coolantFluid, -0.78, 0, -0.045));
    coreGrp.add(makeBoxMesh(0.088, 8.64, 0.185, MAT.coolantFluid, -0.78, 0, -0.315));
    // Bottom internal turnaround flow bridge connecting Supply to Return
    coreGrp.add(makeBoxMesh(0.088, 0.34, 0.455, MAT.coolantFluid, -0.78, -4.18, -0.18));

    // Dense Skived Copper Micro-Channel Heat-Exchanger Fins inside both channels
    var microFins = [];
    var finCount = 34;
    for (var mf = 0; mf < finCount; mf++) {
      var fy = -3.86 + (mf / (finCount - 1)) * 7.80;
      // Alternating chevron-turbulator copper heat-exchange fins in Supply & Return channels
      microFins.push({
        x: -0.77, y: fy, z: -0.045,
        sx: 0.102, sy: 0.024, sz: 0.175,
        rx: (mf % 2 === 0 ? 0.18 : -0.18)
      });
      microFins.push({
        x: -0.77, y: fy, z: -0.315,
        sx: 0.102, sy: 0.024, sz: 0.175,
        rx: (mf % 2 === 0 ? -0.18 : 0.18)
      });
    }
    // Longitudinal brazed copper channel liner strips
    microFins.push({ x: -0.725, y: 0, z: -0.045, sx: 0.022, sy: 8.66, sz: 0.19 });
    microFins.push({ x: -0.725, y: 0, z: -0.315, sx: 0.022, sy: 8.66, sz: 0.19 });
    coreGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.coolantCopper, microFins));

    // Side mounting clamp lugs along the cold-plate spine (bolting to rack/busbar frame)
    var clampLugs = [];
    var lugBolts = [];
    var lugYs = [4.20, 1.55, 0.00, -1.55, -4.20];
    for (var li = 0; li < lugYs.length; li++) {
      clampLugs.push({ x: -0.66, y: lugYs[li], z: -0.505, sx: 0.24, sy: 0.20, sz: 0.065 });
      lugBolts.push({
        x: -0.66, y: lugYs[li], z: -0.545,
        sx: 0.065, sy: 0.036, sz: 0.065,
        rx: Math.PI * 0.5
      });
    }
    coreGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.coolantBezel, clampLugs));
    coreGrp.add(buildInstanced(GEO_UNIT_HEX, MAT.steelHardware, lugBolts));

    // --- 3. Cutaway Channel Cover Bezel + EPDM O-Ring + Perimeter Screws (in bezelGrp) ---
    // Punched with 3 generous cutaway windows so the micro-channel fluid path is visible even at t=0!
    var bezelWindows = [
      { cz: -0.18, cy:  2.75, wz: 0.42, hy: 2.35, ch: 0.05 },
      { cz: -0.18, cy:  0.00, wz: 0.42, hy: 2.35, ch: 0.05 },
      { cz: -0.18, cy: -2.75, wz: 0.42, hy: 2.35, ch: 0.05 }
    ];
    bezelGrp.add(enableShadows(new THREE.Mesh(
      createYZPerforatedPlateGeo(-0.48, 0.12, -4.48, 4.48, -0.89, 0.048, 0.03, bezelWindows),
      MAT.coolantBezel
    )));
    // Perimeter EPDM elastomer seal gasket frame behind bezel
    var gasketBars = [
      { x: -0.844, y: 0, z:  0.095, sx: 0.014, sy: 8.86, sz: 0.022 },
      { x: -0.844, y: 0, z: -0.455, sx: 0.014, sy: 8.86, sz: 0.022 },
      { x: -0.844, y:  4.42, z: -0.18, sx: 0.014, sy: 0.022, sz: 0.56 },
      { x: -0.844, y: -4.42, z: -0.18, sx: 0.014, sy: 0.022, sz: 0.56 }
    ];
    bezelGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.oRing, gasketBars));

    // 20 miniature stainless perimeter socket-head screws securing the channel cover
    var coverScrews = [];
    for (var cs = 0; cs < 10; cs++) {
      var sy0 = -4.20 + (cs / 9) * 8.40;
      coverScrews.push({ x: -0.896, y: sy0, z:  0.088, sx: 0.032, sy: 0.018, sz: 0.032, rz: Math.PI * 0.5 });
      coverScrews.push({ x: -0.896, y: sy0, z: -0.448, sx: 0.032, sy: 0.018, sz: 0.032, rz: Math.PI * 0.5 });
    }
    bezelGrp.add(buildInstanced(GEO_UNIT_HEX, MAT.steelHardware, coverScrews));

    // --- 4. Top Dual-Port Manifold Header & OCP UQD Quick-Disconnect Couplings ---
    coreGrp.add(enableShadows(new THREE.Mesh(
      createVerticalBarGeo(-0.74, -0.18, 0.36, 0.62, 0.035, 4.48, 4.86, 0.014, 0.016),
      MAT.coolantBody
    )));

    // Helper to build a precision multi-stage OCP UQD (Universal Quick-Disconnect) fitting pointing -X
    function addUqdFitting(zPos, yPos, collarMat) {
      var fg = new THREE.Group();
      fg.position.set(-0.92, yPos, zPos);

      // Bulkhead boss & 6-sided wrench hex nut
      var hexNut = enableShadows(new THREE.Mesh(GEO_UNIT_HEX, MAT.steelHardware));
      hexNut.scale.set(0.19, 0.075, 0.19);
      hexNut.rotation.z = Math.PI * 0.5;
      hexNut.position.x = -0.04;
      fg.add(hexNut);

      // Color-coded anodized sliding locking sleeve (Blue = Supply Inlet, Red = Return Outlet)
      var collar = enableShadows(new THREE.Mesh(GEO_UNIT_CYL, collarMat));
      collar.scale.set(0.185, 0.165, 0.185);
      collar.rotation.z = Math.PI * 0.5;
      collar.position.x = -0.17;
      fg.add(collar);

      // Twin EPDM knurled grip / seal O-rings
      var torusGeo = new THREE.TorusGeometry(0.094, 0.013, 8, 16);
      var r1 = enableShadows(new THREE.Mesh(torusGeo, MAT.oRing));
      r1.rotation.y = Math.PI * 0.5;
      r1.position.x = -0.12;
      fg.add(r1);

      var r2 = enableShadows(new THREE.Mesh(torusGeo, MAT.oRing));
      r2.rotation.y = Math.PI * 0.5;
      r2.position.x = -0.22;
      fg.add(r2);

      // Stainless drip-free quick-disconnect inner barrel
      var barrel = enableShadows(new THREE.Mesh(GEO_UNIT_CYL, MAT.silverPlate));
      barrel.scale.set(0.125, 0.14, 0.125);
      barrel.rotation.z = Math.PI * 0.5;
      barrel.position.x = -0.31;
      fg.add(barrel);

      // Front O-ring & flush non-spill poppet valve tip
      var tipRing = enableShadows(new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.010, 6, 14), MAT.oRing));
      tipRing.rotation.y = Math.PI * 0.5;
      tipRing.position.x = -0.35;
      fg.add(tipRing);

      var poppet = enableShadows(new THREE.Mesh(GEO_UNIT_CYL, MAT.brassInsert));
      poppet.scale.set(0.078, 0.036, 0.078);
      poppet.rotation.z = Math.PI * 0.5;
      poppet.position.x = -0.39;
      fg.add(poppet);

      coreGrp.add(fg);
    }

    // Supply Inlet UQD (Blue, front channel z = -0.04) & Return Outlet UQD (Red, rear channel z = -0.32)
    addUqdFitting(-0.04, 4.68, MAT.uqdSupply);
    addUqdFitting(-0.32, 4.68, MAT.uqdReturn);

    // Top manifold pressure/temp sensor tap plug
    var topTap = enableShadows(new THREE.Mesh(GEO_UNIT_HEX, MAT.brassInsert));
    topTap.scale.set(0.11, 0.08, 0.11);
    topTap.position.set(-0.74, 4.90, -0.18);
    coreGrp.add(topTap);

    // --- 5. Bottom U-Turn Return Manifold Block, Curved Crossover Pipe & Drain/Bleed Valve ---
    coreGrp.add(enableShadows(new THREE.Mesh(
      createVerticalBarGeo(-0.74, -0.18, 0.36, 0.62, 0.035, -4.86, -4.48, 0.014, 0.016),
      MAT.coolantBody
    )));

    // External brazed copper U-turn crossover tube visibly linking Supply to Return at bottom!
    coreGrp.add(createPipeMesh([
      new THREE.Vector3(-0.90, -4.64, -0.04),
      new THREE.Vector3(-1.12, -4.67, -0.07),
      new THREE.Vector3(-1.16, -4.68, -0.18),
      new THREE.Vector3(-1.12, -4.67, -0.29),
      new THREE.Vector3(-0.90, -4.64, -0.32)
    ], 0.046, 16, 10, MAT.coolantCopper));

    // Twin compression ferrule nuts where U-turn crossover enters bottom manifold
    var ferrules = [
      { x: -0.94, y: -4.64, z: -0.04, sx: 0.125, sy: 0.055, sz: 0.125, rz: Math.PI * 0.5 },
      { x: -0.94, y: -4.64, z: -0.32, sx: 0.125, sy: 0.055, sz: 0.125, rz: Math.PI * 0.5 }
    ];
    coreGrp.add(buildInstanced(GEO_UNIT_HEX, MAT.steelHardware, ferrules));

    // Bottom brass air-bleed / drain service port plug
    var bleedPlug = enableShadows(new THREE.Mesh(GEO_UNIT_HEX, MAT.brassInsert));
    bleedPlug.scale.set(0.12, 0.08, 0.12);
    bleedPlug.position.set(-0.74, -4.90, -0.18);
    coreGrp.add(bleedPlug);

    // Zero-allocation per-frame explode hook: separates TIM pad & cutaway cover bezel from cold plate
    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.2) u = 1.2;
      timGrp.position.x = 0.30 * u;
      bezelGrp.position.x = -0.26 * u;
    };

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Movable Busbar Components
  // Allowed IDs ONLY:
  // 'bar_p', 'bar_n', 'insul', 'clip', 'shelf_in', 'cover', 'mount', 'sense', 'coolant'
  // ===========================================================================
  var parts = [];

  // 1. Center Inter-Bar Dielectric Separator & End-Cap Boots
  parts.push({
    id: 'insul',
    obj: buildCenterInsulator(),
    ex: [0, 0, -0.35]
  });

  // 2. Positive (+50V DC) & Negative (0V RTN) Copper Busbars
  parts.push({
    id: 'bar_p',
    obj: buildBusbar(-1),
    ex: [-1.35, 0, 0]
  });
  parts.push({
    id: 'bar_n',
    obj: buildBusbar(1),
    ex: [1.35, 0, 0]
  });

  // 3. Left & Right Outer Insulating Jackets
  parts.push({
    id: 'insul',
    obj: buildOuterInsulator(-1),
    ex: [-2.25, 0, -0.15]
  });
  parts.push({
    id: 'insul',
    obj: buildOuterInsulator(1),
    ex: [2.25, 0, -0.15]
  });

  // 4. Next-Gen Liquid-Cooled Busbar Option (Cooling Channels + UQD Fittings on -X side)
  parts.push({
    id: 'coolant',
    obj: buildCoolantRail(),
    ex: [-3.35, 0, 0.20]
  });

  // 5. Semi-Transparent Polycarbonate Finger-Safe Cover with Ventilation Holes
  parts.push({
    id: 'cover',
    obj: buildCover(),
    ex: [0, 0, 1.85]
  });

  // 6. Tray-Side Blind-Mate Spring-Finger Clips: Rack Column + Enlarged Hero Showcase Unit
  parts.push({
    id: 'clip',
    obj: buildClipColumn(),
    ex: [0, 0, 3.45]
  });
  parts.push({
    id: 'clip',
    obj: buildHeroClip(),
    ex: [2.55, 0, 1.55]
  });

  // 7. Upper & Lower Power-Shelf Feed-In Copper Busbar Jumpers
  parts.push({
    id: 'shelf_in',
    obj: buildShelfFeedIn(SHELF_UPPER_YS, 'Upper_Power_Shelf_FeedIn_Busbars'),
    ex: [0, 0.40, -2.35]
  });
  parts.push({
    id: 'shelf_in',
    obj: buildShelfFeedIn(SHELF_LOWER_YS, 'Lower_Power_Shelf_FeedIn_Busbars'),
    ex: [0, -0.40, -2.35]
  });

  // 8. Rear Insulated Structural Rack Mounting Standoffs
  parts.push({
    id: 'mount',
    obj: buildMounts(),
    ex: [0, 0, -4.05]
  });

  // 9. Upper Hall Current/Temp Sensor & Lower Thermal/Voltage Telemetry Modules
  parts.push({
    id: 'sense',
    obj: buildSensorModule(SENSE_UPPER_Y, true),
    ex: [1.25, 0.35, -1.55]
  });
  parts.push({
    id: 'sense',
    obj: buildSensorModule(SENSE_LOWER_Y, false),
    ex: [1.25, -0.35, -1.55]
  });

  return parts;
};
