window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;
// Electrostatic Chuck (ESC) for Plasma Etch - Procedural 3D Exploded Model (Three.js r128 UMD)

window.GEMINI_MODELS.etchesc = function (THREE) {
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
  // High legibility against both dark and light viewer backgrounds
  // ---------------------------------------------------------------------------
  function stdMat(hex, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: hex,
      roughness: roughness,
      metalness: metalness
    });
  }

  var MAT = {
    // Ceramic Puck (AlN / Al2O3 dielectric table)
    ceramicBody: stdMat(0xdce3ea, 0.36, 0.06),
    ceramicSkirt: stdMat(0xc8d2dc, 0.34, 0.08),
    ceramicMesa: stdMat(0xf0f4f8, 0.22, 0.10),
    ceramicBore: stdMat(0x9caab8, 0.36, 0.14),

    // Bipolar Electrostatic Clamping Electrode
    elecPos: stdMat(0xdca84a, 0.24, 0.82),
    elecNeg: stdMat(0x6da6ca, 0.24, 0.80),
    elecGuard: stdMat(0xb8c4d0, 0.26, 0.78),
    elecCarrier: stdMat(0xc6d0da, 0.44, 0.08),
    hvPin: stdMat(0xe2ba62, 0.22, 0.86),

    // Multi-Zone Resistive Heater
    heaterSub: stdMat(0xcac4b8, 0.42, 0.06),
    heaterInner: stdMat(0xdc6e44, 0.28, 0.78),
    heaterOuterA: stdMat(0xd28848, 0.28, 0.78),
    heaterOuterB: stdMat(0xc2654a, 0.30, 0.76),
    heaterBus: stdMat(0xdfb65c, 0.22, 0.84),

    // Silicone Elastomer Thermal Bonding Layer
    bondBody: stdMat(0x6caea0, 0.54, 0.06),
    bondRib: stdMat(0x84c4b6, 0.46, 0.08),
    bondSeal: stdMat(0x528d80, 0.50, 0.08),

    // Machined Cooling Base & Internal Serpentine Channels
    baseAlum: stdMat(0xb0bcc8, 0.28, 0.78),
    baseTop: stdMat(0xc2cdd8, 0.24, 0.82),
    baseChannel: stdMat(0x5e9cc8, 0.30, 0.66),
    baseBaffle: stdMat(0x96a6b6, 0.30, 0.78),
    basePortIn: stdMat(0x58a6d8, 0.28, 0.74),
    basePortOut: stdMat(0xd67e5a, 0.28, 0.74),
    oRing: stdMat(0x525e6c, 0.62, 0.06),
    boltSteel: stdMat(0xd6e0ea, 0.20, 0.88),

    // Backside Helium Gas Distribution Channels & Inlet Pipe
    heTube: stdMat(0x64c2d8, 0.24, 0.72),
    heNozzle: stdMat(0xa0e4f4, 0.20, 0.78),
    heFitting: stdMat(0xbecad6, 0.22, 0.86),

    // Lift Pins & Linear Actuator Mechanism
    pinCeramic: stdMat(0xeaf0f5, 0.20, 0.14),
    pinTip: stdMat(0x7cbce0, 0.18, 0.22),
    bellows: stdMat(0x9caab8, 0.26, 0.84),
    yokeMetal: stdMat(0x8e9eac, 0.30, 0.80),
    actuatorBody: stdMat(0x7088a0, 0.34, 0.68)
  };

  // ---------------------------------------------------------------------------
  // Master Parametric Dimensions (Assembled <= 3.88 x 1.74 x 3.88, centered ~0)
  // ---------------------------------------------------------------------------
  var R_PUCK = 1.62;
  var R_PUCK_SKIRT = 1.66;
  var R_BOND = 1.58;
  var R_BASE = 1.72;
  var R_BASE_FLANGE = 1.86;

  var R_CENTER_BORE = 0.145;
  var R_PIN_RING = 0.88;
  var R_PIN_BORE = 0.072;
  var PIN_ANGLES = [
    Math.PI / 6,        // 30 deg
    Math.PI * 5 / 6,    // 150 deg
    Math.PI * 3 / 2     // 270 deg
  ];

  var PIN_HOLES = [];
  for (var pi = 0; pi < 3; pi++) {
    PIN_HOLES.push({
      x: R_PIN_RING * Math.cos(PIN_ANGLES[pi]),
      z: R_PIN_RING * Math.sin(PIN_ANGLES[pi]),
      r: R_PIN_BORE
    });
  }

  // Standard 4-hole through-bore pattern (center He + 3 lift-pin bores)
  var STD_HOLES = [
    { x: 0, z: 0, r: R_CENTER_BORE },
    PIN_HOLES[0],
    PIN_HOLES[1],
    PIN_HOLES[2]
  ];

  // Shared unit geometries for InstancedMesh
  var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_UNIT_CYL10 = new THREE.CylinderGeometry(1, 1, 1, 10);
  var GEO_UNIT_CYL14 = new THREE.CylinderGeometry(1, 1, 1, 14);
  var GEO_HEX_NUT = new THREE.CylinderGeometry(1, 1, 1, 6);

  // ---------------------------------------------------------------------------
  // Procedural Geometry Helpers (Three.js r128 compatible)
  // Note: ExtrudeGeometry rotated by -PI/2 around X maps shape (sx, sy) -> world (sx, -sy)
  // ---------------------------------------------------------------------------
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  function buildInstanced(geo, mat, items) {
    var count = items.length;
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false; // Required in Three.js r128 for InstancedMesh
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

  // Extruded circular disc spanning world Y in [yBottom, yBottom + height] with optional circular holes
  function createDiscGeometry(outerR, yBottom, height, holes, opts) {
    opts = opts || {};
    var bevelSize = opts.bevelSize || 0;
    var bevelThickness = opts.bevelThickness || 0;
    var bevelEnabled = bevelSize > 0 && bevelThickness > 0 && height > bevelThickness * 2.1;
    var segs = opts.curveSegments || 48;

    var rOut = bevelEnabled ? outerR - bevelSize : outerR;
    var depth = bevelEnabled ? height - bevelThickness * 2 : height;

    var shape = new THREE.Shape();
    shape.absarc(0, 0, rOut, 0, Math.PI * 2, false);

    if (holes && holes.length > 0) {
      for (var i = 0; i < holes.length; i++) {
        var hl = holes[i];
        var hr = hl.r + (bevelEnabled ? bevelSize : 0);
        var path = new THREE.Path();
        // World (x, z) -> Shape (x, -z)
        path.absarc(hl.x, -hl.z, hr, 0, Math.PI * 2, true);
        shape.holes.push(path);
      }
    }

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      bevelEnabled: bevelEnabled,
      bevelThickness: bevelEnabled ? bevelThickness : 0,
      bevelSize: bevelEnabled ? bevelSize : 0,
      bevelSegments: bevelEnabled ? 2 : 0,
      curveSegments: segs
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBottom + (bevelEnabled ? bevelThickness : 0), 0);
    return geo;
  }

  // Extruded annular ring spanning world Y in [yBottom, yBottom + height]
  function createAnnulusGeometry(innerR, outerR, yBottom, height, segs) {
    var shape = new THREE.Shape();
    shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);
    if (innerR > 0.001) {
      var hole = new THREE.Path();
      hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: height,
      bevelEnabled: false,
      curveSegments: segs || 40
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBottom, 0);
    return geo;
  }

  // Extruded arc sector strip (world angles a0..a1 measured CCW from +X toward +Z)
  // Mapped to shape angles (-a1..-a0) so rotateX(-PI/2) lands exactly on world [a0, a1]
  function createArcStripGeometry(innerR, outerR, a0, a1, yBottom, height, segs, holes) {
    var s0 = -a1;
    var s1 = -a0;
    var shape = new THREE.Shape();
    shape.moveTo(outerR * Math.cos(s0), outerR * Math.sin(s0));
    shape.absarc(0, 0, outerR, s0, s1, false);
    shape.lineTo(innerR * Math.cos(s1), innerR * Math.sin(s1));
    shape.absarc(0, 0, innerR, s1, s0, true);
    shape.closePath();

    if (holes && holes.length > 0) {
      for (var i = 0; i < holes.length; i++) {
        var hl = holes[i];
        var p = new THREE.Path();
        p.absarc(hl.x, -hl.z, hl.r, 0, Math.PI * 2, true);
        shape.holes.push(p);
      }
    }

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: height,
      bevelEnabled: false,
      curveSegments: segs || 24
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBottom, 0);
    return geo;
  }

  function makeCylMesh(rTop, rBot, h, segs, mat, x, y, z) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, segs), mat);
    m.position.set(x || 0, y || 0, z || 0);
    return enableShadows(m);
  }

  // ===========================================================================
  // 1. PUCK: AlN/Al2O3 Ceramic Disc + Dense MCA Embossment Dots + Seal Bands
  // Assembled Y: [+0.700, +0.878]
  // ===========================================================================
  function buildPuck() {
    var group = new THREE.Group();
    group.name = 'ESC_Ceramic_Puck';

    // Stepped lower ceramic skirt / edge-ring shoulder: [+0.700, +0.752]
    group.add(enableShadows(new THREE.Mesh(
      createDiscGeometry(R_PUCK_SKIRT, 0.700, 0.052, STD_HOLES, {
        bevelSize: 0.008, bevelThickness: 0.006, curveSegments: 52
      }),
      MAT.ceramicSkirt
    )));

    // Main wafer-supporting ceramic dielectric disc: [+0.750, +0.845]
    group.add(enableShadows(new THREE.Mesh(
      createDiscGeometry(R_PUCK, 0.750, 0.095, STD_HOLES, {
        bevelSize: 0.010, bevelThickness: 0.008, curveSegments: 52
      }),
      MAT.ceramicBody
    )));

    // --- 3 Concentric Gas-Seal Bands on Top Surface: [+0.845, +0.878] ---
    var sealY = 0.845;
    var sealH = 0.033;
    // Outer primary perimeter seal band
    group.add(enableShadows(new THREE.Mesh(
      createAnnulusGeometry(1.545, 1.600, sealY, sealH, 52),
      MAT.ceramicMesa
    )));
    // Mid-zone pressure-partition seal band (dual-zone He cooling barrier)
    group.add(enableShadows(new THREE.Mesh(
      createAnnulusGeometry(1.035, 1.075, sealY, sealH, 48),
      MAT.ceramicMesa
    )));
    // Inner central He-bore seal band
    group.add(enableShadows(new THREE.Mesh(
      createAnnulusGeometry(0.180, 0.220, sealY, sealH, 32),
      MAT.ceramicMesa
    )));

    // --- 3 Lift-Pin Collar Seal Rings & Ceramic Bore Liners ---
    var boreRingGeo = createAnnulusGeometry(R_PIN_BORE + 0.006, R_PIN_BORE + 0.042, sealY, sealH, 24);
    var boreLinerGeo = createAnnulusGeometry(R_PIN_BORE, R_PIN_BORE + 0.012, 0.702, 0.142, 20);
    for (var i = 0; i < 3; i++) {
      var ph = PIN_HOLES[i];
      var collar = enableShadows(new THREE.Mesh(boreRingGeo, MAT.ceramicMesa));
      collar.position.set(ph.x, 0, ph.z);
      group.add(collar);

      var liner = enableShadows(new THREE.Mesh(boreLinerGeo, MAT.ceramicBore));
      liner.position.set(ph.x, 0, ph.z);
      group.add(liner);
    }

    // Center He-bore ceramic liner
    group.add(enableShadows(new THREE.Mesh(
      createAnnulusGeometry(R_CENTER_BORE, R_CENTER_BORE + 0.014, 0.702, 0.142, 28),
      MAT.ceramicBore
    )));

    // --- Dense Minimum-Contact-Area (MCA) Embossment Dots (InstancedMesh) ---
    // Placed in concentric rings, cleanly avoiding He gas channels, seal bands, and pin collars
    var heRingRs = [0.42, 0.72, 1.28];
    var dotItems = [];
    var ringRadii = [0.30, 0.56, 0.87, 0.96, 1.15, 1.41, 1.49];

    for (var ri = 0; ri < ringRadii.length; ri++) {
      var r = ringRadii[ri];
      var circum = Math.PI * 2 * r;
      var count = Math.max(12, Math.round(circum / 0.145));
      for (var ci = 0; ci < count; ci++) {
        var ang = (ci / count) * Math.PI * 2 + (ri % 2) * (Math.PI / count);
        var dx = r * Math.cos(ang);
        var dz = r * Math.sin(ang);

        // Skip if near any of the 3 lift-pin collar seal rings
        var skip = false;
        for (var k = 0; k < 3; k++) {
          var dpx = dx - PIN_HOLES[k].x;
          var dpz = dz - PIN_HOLES[k].z;
          if (dpx * dpx + dpz * dpz < 0.165 * 0.165) {
            skip = true;
            break;
          }
        }
        if (skip) continue;

        // Skip if near any of the 6 He radial spokes (0, 60, 120, 180, 240, 300 deg)
        for (var s = 0; s < 6; s++) {
          var sa = s * (Math.PI / 3);
          var perp = Math.abs(dx * Math.sin(sa) - dz * Math.cos(sa));
          var along = dx * Math.cos(sa) + dz * Math.sin(sa);
          if (along > 0.10 && along < 1.32 && perp < 0.068) {
            skip = true;
            break;
          }
        }
        if (skip) continue;

        // Skip if near any He concentric ring
        for (var hr = 0; hr < heRingRs.length; hr++) {
          if (Math.abs(r - heRingRs[hr]) < 0.062) {
            skip = true;
            break;
          }
        }
        if (skip) continue;

        dotItems.push({
          x: dx,
          y: sealY + 0.016,
          z: dz,
          sx: 0.025,
          sy: 0.032,
          sz: 0.025
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_CYL10, MAT.ceramicMesa, dotItems));

    // Perimeter edge-ring alignment notches (4 subtle ceramic indexing tabs)
    var tabItems = [];
    for (var ti = 0; ti < 4; ti++) {
      var ta = ti * Math.PI * 0.5 + Math.PI * 0.25;
      tabItems.push({
        x: (R_PUCK_SKIRT + 0.012) * Math.cos(ta),
        y: 0.726,
        z: (R_PUCK_SKIRT + 0.012) * Math.sin(ta),
        ry: -ta,
        sx: 0.036,
        sy: 0.028,
        sz: 0.095
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.ceramicBore, tabItems));

    return group;
  }

  // ===========================================================================
  // 2. HELIUM: Backside Gas Distribution Network + Central Vertical Inlet Pipe
  // Assembled Y: web [+0.848, +0.872], central stem [-0.420, +0.848]
  // ===========================================================================
  function buildHelium() {
    var group = new THREE.Group();
    group.name = 'Backside_Helium_Channels';

    var webY = 0.859;
    var heRingRs = [0.42, 0.72, 1.28];

    // --- 3 Concentric Annular Backside He Gas Channels ---
    for (var i = 0; i < heRingRs.length; i++) {
      var torusGeo = new THREE.TorusGeometry(heRingRs[i], 0.014, 8, 48);
      torusGeo.rotateX(Math.PI * 0.5);
      var ringMesh = enableShadows(new THREE.Mesh(torusGeo, MAT.heTube));
      ringMesh.position.set(0, webY, 0);
      group.add(ringMesh);
    }

    // --- 6 Radial Gas Distribution Spokes (0, 60, 120, 180, 240, 300 deg) ---
    // Cleanly bisects the 30, 150, 270 deg lift-pin bores
    var spokeLen = 1.19;
    var spokeR0 = 0.09;
    var spokeMidR = spokeR0 + spokeLen * 0.5;
    var spokeItems = [];
    for (var s = 0; s < 6; s++) {
      var sa = s * (Math.PI / 3);
      spokeItems.push({
        x: spokeMidR * Math.cos(sa),
        y: webY,
        z: spokeMidR * Math.sin(sa),
        ry: -sa,
        rz: Math.PI * 0.5,
        sx: 0.014,
        sy: spokeLen,
        sz: 0.014
      });
    }
    group.add(buildInstanced(GEO_UNIT_CYL10, MAT.heTube, spokeItems));

    // --- Micro Gas-Injection Orifice Nozzles along Rings (InstancedMesh) ---
    var nozzleItems = [];
    var nozzleCounts = [6, 12, 18];
    for (var ri = 0; ri < heRingRs.length; ri++) {
      var nr = heRingRs[ri];
      var nc = nozzleCounts[ri];
      for (var ni = 0; ni < nc; ni++) {
        var na = (ni / nc) * Math.PI * 2 + (ri === 0 ? Math.PI / 6 : 0);
        nozzleItems.push({
          x: nr * Math.cos(na),
          y: webY + 0.011,
          z: nr * Math.sin(na),
          sx: 0.022,
          sy: 0.014,
          sz: 0.022
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_CYL10, MAT.heNozzle, nozzleItems));

    // --- Central Top Diffuser Hub (connects vertical inlet pipe to 6 spokes) ---
    group.add(makeCylMesh(0.096, 0.096, 0.026, 24, MAT.heNozzle, 0, webY, 0));
    group.add(makeCylMesh(0.062, 0.062, 0.032, 20, MAT.heFitting, 0, webY + 0.004, 0));

    // --- Central Vertical He Gas Inlet Pipe: [-0.420, +0.848] ---
    // Outer radius 0.048 fits cleanly through the 0.145 center bore of every layer
    var stemTop = 0.848;
    var stemBot = -0.420;
    var stemH = stemTop - stemBot;
    group.add(makeCylMesh(0.048, 0.048, stemH, 20, MAT.heTube, 0, (stemTop + stemBot) * 0.5, 0));

    // Inner bore dark accent at bottom port tip
    group.add(makeCylMesh(0.030, 0.030, 0.012, 16, MAT.oRing, 0, stemBot - 0.002, 0));

    // Lower VCR Gland Nut & Flange Collar Assembly: [-0.400, -0.140]
    // Max radius 0.105 < 0.145 bore & < 0.24 liftpin hub opening
    group.add(makeCylMesh(0.088, 0.088, 0.034, 24, MAT.heFitting, 0, -0.165, 0));
    group.add(makeCylMesh(0.072, 0.072, 0.055, 20, MAT.heTube, 0, -0.215, 0));
    var hexNut1 = enableShadows(new THREE.Mesh(GEO_HEX_NUT, MAT.heFitting));
    hexNut1.scale.set(0.102, 0.075, 0.102);
    hexNut1.position.set(0, -0.285, 0);
    group.add(hexNut1);
    var hexNut2 = enableShadows(new THREE.Mesh(GEO_HEX_NUT, MAT.heNozzle));
    hexNut2.scale.set(0.092, 0.055, 0.092);
    hexNut2.position.set(0, -0.365, 0);
    group.add(hexNut2);

    return group;
  }

  // ===========================================================================
  // 3. ELECTRODE: Bipolar Dual-D Clamping Electrodes + Comb Fingers + HV Feedthroughs
  // Assembled Y: [+0.656, +0.692]
  // ===========================================================================
  function buildElectrode() {
    var group = new THREE.Group();
    group.name = 'Bipolar_Clamping_Electrode';

    var elecY = 0.666;
    var elecH = 0.022;

    // Outer ceramic-dielectric alignment carrier ring: [+0.662, +0.688]
    group.add(enableShadows(new THREE.Mesh(
      createAnnulusGeometry(1.555, 1.600, 0.662, 0.026, 48),
      MAT.elecCarrier
    )));
    // Inner central bore dielectric isolation collar
    group.add(enableShadows(new THREE.Mesh(
      createAnnulusGeometry(R_CENTER_BORE, 0.215, 0.662, 0.026, 28),
      MAT.elecCarrier
    )));
    // Outer metallic RF/ESD perimeter guard ring
    group.add(enableShadows(new THREE.Mesh(
      createAnnulusGeometry(1.500, 1.542, elecY, elecH, 48),
      MAT.elecGuard
    )));

    // --- Bipolar Positive (+HV) Right D-Half: world angles [-82 deg, +82 deg] ---
    // Contains PIN_HOLES[0] at 30 deg -> add real circular cutout around it
    var posHole = [{ x: PIN_HOLES[0].x, z: PIN_HOLES[0].z, r: 0.115 }];
    var angHalf = Math.PI * 0.455; // ~82 deg
    group.add(enableShadows(new THREE.Mesh(
      createArcStripGeometry(0.245, 1.460, -angHalf, angHalf, elecY, elecH, 32, posHole),
      MAT.elecPos
    )));

    // --- Bipolar Negative (-HV) Left D-Half: world angles [98 deg, 262 deg] ---
    // Contains PIN_HOLES[1] at 150 deg -> add real circular cutout around it
    var negHole = [{ x: PIN_HOLES[1].x, z: PIN_HOLES[1].z, r: 0.115 }];
    group.add(enableShadows(new THREE.Mesh(
      createArcStripGeometry(0.245, 1.460, Math.PI - angHalf, Math.PI + angHalf, elecY, elecH, 32, negHole),
      MAT.elecNeg
    )));

    // Dielectric isolation rings around all 3 lift-pin bores
    var isoRingGeo = createAnnulusGeometry(R_PIN_BORE, 0.105, 0.662, 0.026, 20);
    for (var i = 0; i < 3; i++) {
      var ir = enableShadows(new THREE.Mesh(isoRingGeo, MAT.elecCarrier));
      ir.position.set(PIN_HOLES[i].x, 0, PIN_HOLES[i].z);
      group.add(ir);
    }

    // --- Interdigitated Comb Fingers along the Central Bipolar Gap (Z-axis split) ---
    var posFingers = [];
    var negFingers = [];
    var fingerZs = [-1.22, -1.04, -0.64, -0.46, 0.40, 0.58, 0.98, 1.16];
    for (var fi = 0; fi < fingerZs.length; fi++) {
      var fz = fingerZs[fi];
      // Skip near PIN_HOLES[2] (x=0, z=-0.88)
      if (Math.abs(fz + 0.88) < 0.15) continue;
      if (fi % 2 === 0) {
        posFingers.push({ x: 0.035, y: elecY + elecH * 0.5, z: fz, sx: 0.14, sy: elecH, sz: 0.042 });
      } else {
        negFingers.push({ x: -0.035, y: elecY + elecH * 0.5, z: fz, sx: 0.14, sy: elecH, sz: 0.042 });
      }
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.elecPos, posFingers));
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.elecNeg, negFingers));

    // --- Coaxial HV (+ / -) Feedthrough Contact Tabs & Studs ---
    var hvOffsets = [0.56, -0.56];
    for (var hi = 0; hi < 2; hi++) {
      var hx = hvOffsets[hi];
      group.add(makeCylMesh(0.088, 0.088, 0.012, 20, MAT.hvPin, hx, 0.686, 0));
      group.add(makeCylMesh(0.042, 0.042, 0.024, 16, MAT.hvPin, hx, 0.668, 0));
    }

    return group;
  }

  // ===========================================================================
  // 4. HEATER: Multi-Zone Concentric & Sector Serpentine Resistive Heater
  // Assembled Y: [+0.572, +0.648]
  // ===========================================================================
  function buildHeater() {
    var group = new THREE.Group();
    group.name = 'Multi_Zone_Serpentine_Heater';

    // Thin sintered AlN ceramic heater carrier plate: [+0.572, +0.608]
    group.add(enableShadows(new THREE.Mesh(
      createDiscGeometry(1.59, 0.572, 0.036, STD_HOLES, {
        bevelSize: 0.005, bevelThickness: 0.004, curveSegments: 48
      }),
      MAT.heaterSub
    )));

    var traceY = 0.608;
    var traceH = 0.026;
    var traceW = 0.042;
    var halfW = traceW * 0.5;

    // Helper: add a serpentine concentric meander inside [aStart, aEnd] across radii array
    function addSerpentineZone(radii, aStart, aEnd, mat) {
      var count = radii.length;
      for (var i = 0; i < count; i++) {
        var r = radii[i];
        group.add(enableShadows(new THREE.Mesh(
          createArcStripGeometry(r - halfW, r + halfW, aStart, aEnd, traceY, traceH, 20),
          mat
        )));
        // Radial turn-around jumper connecting track i to track i+1 at alternating ends
        if (i < count - 1) {
          var rNext = radii[i + 1];
          var rMid = (r + rNext) * 0.5;
          var rLen = (rNext - r) + traceW;
          var aJump = (i % 2 === 0) ? aEnd : aStart;
          var jump = new THREE.Mesh(new THREE.BoxGeometry(rLen, traceH, traceW), mat);
          jump.position.set(
            rMid * Math.cos(aJump),
            traceY + traceH * 0.5,
            rMid * Math.sin(aJump)
          );
          jump.rotation.y = -aJump;
          group.add(enableShadows(jump));
        }
      }
    }

    // --- Zone 0: Inner Concentric Core Heater (2 halves wrapping around center bore) ---
    var innerRadii = [0.27, 0.39, 0.51, 0.63];
    addSerpentineZone(innerRadii, 0.14, Math.PI - 0.14, MAT.heaterInner);
    addSerpentineZone(innerRadii, Math.PI + 0.14, Math.PI * 2 - 0.14, MAT.heaterInner);

    // --- Zones 1..4: Four Outer 90-deg Quadrant Sector Serpentine Heaters ---
    // Radii [0.73, 1.03, 1.17, 1.31, 1.45] cleanly leave an annular corridor at r=0.88 for lift pins!
    var outerRadii = [1.03, 1.17, 1.31, 1.45];
    var sectorGap = 0.085;
    for (var q = 0; q < 4; q++) {
      var qa0 = q * (Math.PI * 0.5) + sectorGap;
      var qa1 = (q + 1) * (Math.PI * 0.5) - sectorGap;
      var qMat = (q % 2 === 0) ? MAT.heaterOuterA : MAT.heaterOuterB;
      addSerpentineZone(outerRadii, qa0, qa1, qMat);

      // Dedicated mid-inner sub-arc at r = 0.74 inside each quadrant (clears r = 0.88 pin bores!)
      group.add(enableShadows(new THREE.Mesh(
        createArcStripGeometry(0.74 - halfW, 0.74 + halfW, qa0, qa1, traceY, traceH, 16),
        qMat
      )));
    }

    // --- Gold-Plated Zone Power Terminal Pads & RTD Thermocouple Pads (InstancedMesh) ---
    var padItems = [];
    // Inner zone terminal pads
    padItems.push({ x: 0.45, y: traceY + 0.020, z: 0.0, sx: 0.046, sy: 0.022, sz: 0.046 });
    padItems.push({ x: -0.45, y: traceY + 0.020, z: 0.0, sx: 0.046, sy: 0.022, sz: 0.046 });

    // 4 outer quadrant pair terminals + RTD sensor pads
    for (var qi = 0; qi < 4; qi++) {
      var aMid = qi * (Math.PI * 0.5) + Math.PI * 0.25;
      var aLead = qi * (Math.PI * 0.5) + 0.12;
      padItems.push({
        x: 1.45 * Math.cos(aLead),
        y: traceY + 0.020,
        z: 1.45 * Math.sin(aLead),
        sx: 0.042,
        sy: 0.022,
        sz: 0.042
      });
      padItems.push({
        x: 1.03 * Math.cos(aLead),
        y: traceY + 0.020,
        z: 1.03 * Math.sin(aLead),
        sx: 0.042,
        sy: 0.022,
        sz: 0.042
      });
      // Outer perimeter RTD temperature sensor pad
      padItems.push({
        x: 1.535 * Math.cos(aMid),
        y: traceY + 0.018,
        z: 1.535 * Math.sin(aMid),
        sx: 0.036,
        sy: 0.018,
        sz: 0.036
      });
    }
    group.add(buildInstanced(GEO_UNIT_CYL14, MAT.heaterBus, padItems));

    return group;
  }

  // ===========================================================================
  // 5. BOND: Silicone Elastomer Thermal Bonding Layer
  // Assembled Y: [+0.502, +0.564]
  // ===========================================================================
  function buildBond() {
    var group = new THREE.Group();
    group.name = 'Thermal_Silicone_Bond_Layer';

    // Include HV feedthrough clearance holes in addition to standard 4 bores
    var bondHoles = STD_HOLES.concat([
      { x:  0.56, z: 0, r: 0.052 },
      { x: -0.56, z: 0, r: 0.052 }
    ]);

    // Main thermal-conductive silicone elastomer sheet: [+0.512, +0.552]
    group.add(enableShadows(new THREE.Mesh(
      createDiscGeometry(R_BOND, 0.512, 0.040, bondHoles, {
        bevelSize: 0.005, bevelThickness: 0.004, curveSegments: 48
      }),
      MAT.bondBody
    )));

    // Raised plasma-resistant perimeter seal lip: [+0.504, +0.562]
    group.add(enableShadows(new THREE.Mesh(
      createAnnulusGeometry(1.515, R_BOND, 0.504, 0.058, 48),
      MAT.bondSeal
    )));

    // Center & lift-pin bore elastomer grommet collars: [+0.505, +0.560]
    group.add(enableShadows(new THREE.Mesh(
      createAnnulusGeometry(R_CENTER_BORE, R_CENTER_BORE + 0.042, 0.505, 0.055, 28),
      MAT.bondSeal
    )));
    var pinGromGeo = createAnnulusGeometry(R_PIN_BORE, R_PIN_BORE + 0.036, 0.505, 0.055, 20);
    for (var i = 0; i < 3; i++) {
      var pg = enableShadows(new THREE.Mesh(pinGromGeo, MAT.bondSeal));
      pg.position.set(PIN_HOLES[i].x, 0, PIN_HOLES[i].z);
      group.add(pg);
    }

    // Embossed thermal-compliance / degassing relief ribs on top surface (InstancedMesh)
    var ribItems = [];
    for (var a = 0; a < 12; a++) {
      var ang = a * (Math.PI / 6);
      // Avoid overlapping lift pins at 30, 150, 270 deg (odd a = 1, 5, 9)
      if (a === 1 || a === 5 || a === 9) continue;
      // Avoid overlapping HV holes at 0 and 180 deg (a = 0, 6)
      var rStart = (a === 0 || a === 6) ? 0.68 : 0.28;
      var rEnd = 1.46;
      var len = rEnd - rStart;
      var rMid = (rStart + rEnd) * 0.5;
      ribItems.push({
        x: rMid * Math.cos(ang),
        y: 0.556,
        z: rMid * Math.sin(ang),
        ry: -ang,
        sx: len,
        sy: 0.009,
        sz: 0.026
      });
    }
    group.add(buildInstanced(GEO_UNIT_BOX, MAT.bondRib, ribItems));

    // Concentric compliance rib rings on top surface
    var bondRingRs = [0.46, 0.72, 1.18, 1.38];
    for (var br = 0; br < bondRingRs.length; br++) {
      group.add(enableShadows(new THREE.Mesh(
        createAnnulusGeometry(bondRingRs[br] - 0.013, bondRingRs[br] + 0.013, 0.551, 0.008, 44),
        MAT.bondRib
      )));
    }

    return group;
  }

  // ===========================================================================
  // 6A. BASE PART 1: Machined Cooling Base Upper Sealing Plate
  // Assembled Y: [+0.358, +0.494]
  // ===========================================================================
  function buildBaseUpper() {
    var group = new THREE.Group();
    group.name = 'Cooling_Base_Upper_Plate';

    // Main machined aluminum/titanium cathode cover plate: [+0.368, +0.494]
    group.add(enableShadows(new THREE.Mesh(
      createDiscGeometry(R_BASE, 0.368, 0.126, STD_HOLES, {
        bevelSize: 0.012, bevelThickness: 0.010, curveSegments: 52
      }),
      MAT.baseTop
    )));

    // Stepped upper thermal-bond landing mesa: [+0.484, +0.494]
    group.add(enableShadows(new THREE.Mesh(
      createAnnulusGeometry(1.58, R_BASE - 0.02, 0.486, 0.008, 48),
      MAT.baseAlum
    )));

    // Underside Viton O-ring seals (outer channel seal + center bore seal)
    var oRingOut = new THREE.TorusGeometry(1.58, 0.014, 8, 52);
    oRingOut.rotateX(Math.PI * 0.5);
    var mORingOut = enableShadows(new THREE.Mesh(oRingOut, MAT.oRing));
    mORingOut.position.set(0, 0.366, 0);
    group.add(mORingOut);

    var oRingIn = new THREE.TorusGeometry(0.225, 0.012, 8, 28);
    oRingIn.rotateX(Math.PI * 0.5);
    var mORingIn = enableShadows(new THREE.Mesh(oRingIn, MAT.oRing));
    mORingIn.position.set(0, 0.366, 0);
    group.add(mORingIn);

    // 16 Perimeter Stainless Hex-Socket Fastener Bolts (InstancedMesh)
    var boltItems = [];
    var washerItems = [];
    for (var b = 0; b < 16; b++) {
      var ba = (b / 16) * Math.PI * 2;
      var bx = 1.645 * Math.cos(ba);
      var bz = 1.645 * Math.sin(ba);
      boltItems.push({ x: bx, y: 0.498, z: bz, sx: 0.032, sy: 0.018, sz: 0.032 });
      washerItems.push({ x: bx, y: 0.492, z: bz, sx: 0.048, sy: 0.006, sz: 0.048 });
    }
    group.add(buildInstanced(GEO_HEX_NUT, MAT.boltSteel, boltItems));
    group.add(buildInstanced(GEO_UNIT_CYL14, MAT.baseBaffle, washerItems));

    // Precision lift-pin guide bushings & underside O-rings
    var bushGeo = createAnnulusGeometry(R_PIN_BORE, R_PIN_BORE + 0.028, 0.360, 0.136, 20);
    var pinORingGeo = new THREE.TorusGeometry(0.125, 0.011, 8, 20);
    pinORingGeo.rotateX(Math.PI * 0.5);
    for (var i = 0; i < 3; i++) {
      var bm = enableShadows(new THREE.Mesh(bushGeo, MAT.boltSteel));
      bm.position.set(PIN_HOLES[i].x, 0, PIN_HOLES[i].z);
      group.add(bm);

      var po = enableShadows(new THREE.Mesh(pinORingGeo, MAT.oRing));
      po.position.set(PIN_HOLES[i].x, 0.366, PIN_HOLES[i].z);
      group.add(po);
    }

    return group;
  }

  // ===========================================================================
  // 6B. BASE PART 2: Machined Cooling Base Block with Internal Serpentine
  //     Cooling Water Labyrinth + Inlet / Outlet Ports
  // Assembled Y: [-0.080, +0.350]
  // ===========================================================================
  function buildBaseLower() {
    var group = new THREE.Group();
    group.name = 'Cooling_Base_Channel_Block';

    // Lower mounting flange: [-0.080, +0.028]
    group.add(enableShadows(new THREE.Mesh(
      createDiscGeometry(R_BASE_FLANGE, -0.080, 0.108, STD_HOLES, {
        bevelSize: 0.012, bevelThickness: 0.010, curveSegments: 52
      }),
      MAT.baseAlum
    )));

    // Main solid lower floor beneath cooling channels: [+0.028, +0.095]
    group.add(enableShadows(new THREE.Mesh(
      createDiscGeometry(R_BASE, 0.028, 0.067, STD_HOLES, {
        curveSegments: 52
      }),
      MAT.baseAlum
    )));

    // Anodized blue-steel coolant channel floor lining (visual contrast for waterways): [+0.095, +0.108]
    group.add(enableShadows(new THREE.Mesh(
      createDiscGeometry(1.545, 0.095, 0.013, STD_HOLES, {
        curveSegments: 48
      }),
      MAT.baseChannel
    )));

    // Outer containment wall ring around cooling cavity: [+0.095, +0.350]
    group.add(enableShadows(new THREE.Mesh(
      createAnnulusGeometry(1.535, R_BASE, 0.095, 0.255, 52),
      MAT.baseAlum
    )));

    // Center He-bore structural boss inside cooling cavity: [+0.095, +0.350]
    group.add(enableShadows(new THREE.Mesh(
      createAnnulusGeometry(R_CENTER_BORE, 0.265, 0.095, 0.255, 28),
      MAT.baseBaffle
    )));

    // 3 Lift-pin structural bosses inside cooling cavity (water routes cleanly around them!)
    var pinBossGeo = createAnnulusGeometry(R_PIN_BORE, 0.165, 0.095, 0.255, 24);
    for (var i = 0; i < 3; i++) {
      var pb = enableShadows(new THREE.Mesh(pinBossGeo, MAT.baseBaffle));
      pb.position.set(PIN_HOLES[i].x, 0, PIN_HOLES[i].z);
      group.add(pb);
    }

    // --- Internal Serpentine Cooling Water Baffle Walls: [+0.108, +0.348] ---
    // Concentric machined baffle rings with alternating flow-turn openings + radial dams
    var wallY = 0.108;
    var wallH = 0.240;
    var wallT = 0.044;

    // 4 concentric baffle rings (radii avoid r=0.88 lift-pin bosses cleanly!)
    var baffleSpecs = [
      { r: 0.47, a0:  0.22, a1: Math.PI * 2 - 0.22 },
      { r: 0.68, a0:  Math.PI + 0.24, a1: Math.PI * 3 - 0.24 },
      { r: 1.09, a0:  0.22, a1: Math.PI * 2 - 0.22 },
      { r: 1.32, a0:  Math.PI + 0.22, a1: Math.PI * 3 - 0.22 }
    ];
    for (var bi = 0; bi < baffleSpecs.length; bi++) {
      var bs = baffleSpecs[bi];
      group.add(enableShadows(new THREE.Mesh(
        createArcStripGeometry(bs.r - wallT * 0.5, bs.r + wallT * 0.5, bs.a0, bs.a1, wallY, wallH, 40),
        MAT.baseBaffle
      )));
    }

    // Primary radial inlet/outlet divider dam along +X (angle 0) forcing full 360-deg serpentine flow
    var dam1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, wallH, wallT), MAT.baseBaffle);
    dam1.position.set(0.47, wallY + wallH * 0.5, 0);
    group.add(enableShadows(dam1));
    var dam2 = new THREE.Mesh(new THREE.BoxGeometry(0.44, wallH, wallT), MAT.baseBaffle);
    dam2.position.set(1.31, wallY + wallH * 0.5, 0);
    group.add(enableShadows(dam2));

    // Secondary radial return dam along -X (angle PI) between inner & outer spiral passes
    var dam3 = new THREE.Mesh(new THREE.BoxGeometry(0.42, wallH, wallT), MAT.baseBaffle);
    dam3.position.set(-0.885, wallY + wallH * 0.5, 0);
    group.add(enableShadows(dam3));

    // --- Heat-Transfer Turbulence Pin Fins inside Cooling Channels (InstancedMesh) ---
    var finItems = [];
    var laneRs = [0.365, 0.575, 1.205, 1.430];
    for (var li = 0; li < laneRs.length; li++) {
      var lr = laneRs[li];
      var fCount = Math.round(lr * 22);
      for (var fi = 0; fi < fCount; fi++) {
        var fa = (fi / fCount) * Math.PI * 2;
        // Skip near radial dams at 0 and PI
        var sinA = Math.abs(Math.sin(fa));
        if (sinA < 0.14) continue;
        finItems.push({
          x: lr * Math.cos(fa),
          y: wallY + 0.085,
          z: lr * Math.sin(fa),
          sx: 0.022,
          sy: 0.170,
          sz: 0.022
        });
      }
    }
    group.add(buildInstanced(GEO_UNIT_CYL10, MAT.baseChannel, finItems));

    // --- 12 Perimeter Flange Mounting Bolts (InstancedMesh) ---
    var flangeBolts = [];
    for (var fb = 0; fb < 12; fb++) {
      var fba = (fb / 12) * Math.PI * 2 + Math.PI / 12;
      flangeBolts.push({
        x: 1.785 * Math.cos(fba),
        y: 0.036,
        z: 1.785 * Math.sin(fba),
        sx: 0.034,
        sy: 0.020,
        sz: 0.034
      });
    }
    group.add(buildInstanced(GEO_HEX_NUT, MAT.boltSteel, flangeBolts));

    // --- Coolant Inlet & Outlet Manifold Ports (进出水口) ---
    // Two radial side ports on +X side at +/- 22 deg, extending to r = 1.94 (diameter <= 3.88)
    var portSpecs = [
      { angle:  0.38, mat: MAT.basePortIn },  // Coolant Inlet (blue anodized collar)
      { angle: -0.38, mat: MAT.basePortOut }  // Coolant Outlet (warm terracotta collar)
    ];
    for (var p = 0; p < portSpecs.length; p++) {
      var ps = portSpecs[p];
      var pGrp = new THREE.Group();
      pGrp.rotation.y = -ps.angle;

      // Welded manifold boss on base wall
      var boss = makeCylMesh(0.082, 0.088, 0.14, 16, MAT.baseAlum, 1.71, 0.165, 0);
      boss.rotation.z = Math.PI * 0.5;
      pGrp.add(boss);

      // Color-coded anodized quick-disconnect collar
      var collar = makeCylMesh(0.074, 0.074, 0.09, 16, ps.mat, 1.81, 0.165, 0);
      collar.rotation.z = Math.PI * 0.5;
      pGrp.add(collar);

      // Hex union nut
      var pNut = enableShadows(new THREE.Mesh(GEO_HEX_NUT, MAT.boltSteel));
      pNut.scale.set(0.088, 0.055, 0.088);
      pNut.rotation.z = Math.PI * 0.5;
      pNut.position.set(1.86, 0.165, 0);
      pGrp.add(pNut);

      // Barbed/flanged hose nipple tip (ends at r = 1.94)
      var tip = makeCylMesh(0.048, 0.056, 0.09, 16, MAT.boltSteel, 1.905, 0.165, 0);
      tip.rotation.z = Math.PI * 0.5;
      pGrp.add(tip);

      // Dark inner fluid bore
      var bore = makeCylMesh(0.032, 0.032, 0.012, 12, MAT.oRing, 1.948, 0.165, 0);
      bore.rotation.z = Math.PI * 0.5;
      pGrp.add(bore);

      group.add(pGrp);
    }

    return group;
  }

  // ===========================================================================
  // 7. LIFTPIN: 3 Precision Lift Pins + Vacuum Bellows + 3-Spoke Actuator Yoke
  // Assembled Y: [-0.860, +0.842]
  // ===========================================================================
  function buildLiftPin() {
    var group = new THREE.Group();
    group.name = 'Wafer_Lift_Pin_Mechanism';

    // --- 3 Slender Alumina/Sapphire Lift Pins Passing Through All Chuck Layers ---
    var pinBotY = -0.580;
    var pinTopY = 0.830;
    var pinH = pinTopY - pinBotY;
    var tipGeo = new THREE.SphereGeometry(0.032, 12, 8);

    var bellowsRings = [];

    for (var i = 0; i < 3; i++) {
      var px = PIN_HOLES[i].x;
      var pz = PIN_HOLES[i].z;

      // Main slender ceramic lift pin shaft (r = 0.032 << bore 0.072)
      group.add(makeCylMesh(0.032, 0.032, pinH, 14, MAT.pinCeramic, px, (pinTopY + pinBotY) * 0.5, pz));

      // Rounded wafer-contact sapphire tip at top (+0.830..+0.842)
      var tip = enableShadows(new THREE.Mesh(tipGeo, MAT.pinTip));
      tip.scale.set(1.0, 0.65, 1.0);
      tip.position.set(px, pinTopY, pz);
      group.add(tip);

      // Lower pin clamping collet seated in the 3-spoke spider yoke
      group.add(makeCylMesh(0.068, 0.068, 0.076, 16, MAT.boltSteel, px, -0.585, pz));

      // Top vacuum-bellows mounting flange (sits cleanly below base lower at -0.080)
      group.add(makeCylMesh(0.115, 0.115, 0.024, 20, MAT.yokeMetal, px, -0.105, pz));

      // 14 Welded stainless vacuum bellows convolution rings per pin (InstancedMesh)
      for (var r = 0; r < 14; r++) {
        var ry = -0.525 + (r / 13) * 0.400;
        var rad = (r % 2 === 0) ? 0.094 : 0.076;
        bellowsRings.push({ x: px, y: ry, z: pz, sx: rad, sy: 0.022, sz: rad });
      }
    }
    group.add(buildInstanced(GEO_UNIT_CYL14, MAT.bellows, bellowsRings));

    // --- 3-Spoke Machined Spider Yoke (升降三爪支架): [-0.660, -0.580] ---
    // Central annular hub with generous r = 0.24 center clearance for He pipe & VCR nut
    group.add(enableShadows(new THREE.Mesh(
      createAnnulusGeometry(0.24, 0.40, -0.660, 0.080, 32),
      MAT.yokeMetal
    )));

    // 3 Radial structural spider arms at 30, 150, 270 deg
    for (var s = 0; s < 3; s++) {
      var sa = PIN_ANGLES[s];
      var armLen = 0.58;
      var armMidR = 0.36 + armLen * 0.5;
      var arm = new THREE.Mesh(new THREE.BoxGeometry(armLen, 0.068, 0.135), MAT.yokeMetal);
      arm.position.set(armMidR * Math.cos(sa), -0.620, armMidR * Math.sin(sa));
      arm.rotation.y = -sa;
      group.add(enableShadows(arm));

      // Pin-mount boss at arm tip (R = 0.88)
      group.add(makeCylMesh(0.105, 0.105, 0.076, 20, MAT.yokeMetal, PIN_HOLES[s].x, -0.620, PIN_HOLES[s].z));
    }

    // --- Lower Linear Actuator Housing Collar & 3 Guide Rods: [-0.860, -0.660] ---
    group.add(enableShadows(new THREE.Mesh(
      createAnnulusGeometry(0.245, 0.45, -0.860, 0.200, 32),
      MAT.actuatorBody
    )));
    // Bottom actuator end-cap flange
    group.add(enableShadows(new THREE.Mesh(
      createAnnulusGeometry(0.24, 0.52, -0.860, 0.036, 32),
      MAT.yokeMetal
    )));

    // 3 Vertical linear guide shafts & bushings (at 90, 210, 330 deg, R = 0.48)
    for (var g = 0; g < 3; g++) {
      var ga = PIN_ANGLES[g] + Math.PI / 3;
      var gx = 0.48 * Math.cos(ga);
      var gz = 0.48 * Math.sin(ga);
      group.add(makeCylMesh(0.026, 0.026, 0.48, 12, MAT.boltSteel, gx, -0.610, gz));
      group.add(makeCylMesh(0.048, 0.048, 0.065, 16, MAT.actuatorBody, gx, -0.820, gz));
    }

    // Side pneumatic/stepper linear drive cylinder attached to actuator collar
    var driveAngle = Math.PI * 0.5;
    var dx = 0.66 * Math.cos(driveAngle);
    var dz = 0.66 * Math.sin(driveAngle);
    group.add(makeCylMesh(0.115, 0.115, 0.24, 20, MAT.actuatorBody, dx, -0.740, dz));
    group.add(makeCylMesh(0.125, 0.125, 0.026, 20, MAT.boltSteel, dx, -0.615, dz));
    group.add(makeCylMesh(0.125, 0.125, 0.026, 20, MAT.boltSteel, dx, -0.850, dz));
    // Drive coupling bridge to central collar
    var bridge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.26), MAT.yokeMetal);
    bridge.position.set(0, -0.740, 0.52);
    group.add(enableShadows(bridge));

    return group;
  }

  // ===========================================================================
  // Assemble All Independently Explodable ESC Layers
  // Allowed IDs ONLY: 'puck', 'electrode', 'heater', 'base', 'helium', 'bond', 'liftpin'
  // ===========================================================================
  var parts = [];

  // 1. Backside Helium Gas Distribution Channels & Central Inlet Pipe
  parts.push({
    id: 'helium',
    obj: buildHelium(),
    ex: [0, 2.85, 0]
  });

  // 2. Ceramic Puck (with dense MCA embossment dots and concentric gas-seal bands)
  parts.push({
    id: 'puck',
    obj: buildPuck(),
    ex: [0, 2.05, 0]
  });

  // 3. Embedded Bipolar Electrostatic Clamping Electrode
  parts.push({
    id: 'electrode',
    obj: buildElectrode(),
    ex: [0, 1.32, 0]
  });

  // 4. Embedded Multi-Zone Concentric & Sector Serpentine Heater
  parts.push({
    id: 'heater',
    obj: buildHeater(),
    ex: [0, 0.58, 0]
  });

  // 5. Thermal-Conductive Silicone Elastomer Bonding Layer
  parts.push({
    id: 'bond',
    obj: buildBond(),
    ex: [0, -0.15, 0]
  });

  // 6. Cooling Base (Upper Sealing Plate + Lower Machined Serpentine Channel Block)
  parts.push({
    id: 'base',
    obj: buildBaseUpper(),
    ex: [0, -0.82, 0]
  });
  parts.push({
    id: 'base',
    obj: buildBaseLower(),
    ex: [0, -1.62, 0]
  });

  // 7. 3-Pin Wafer Lift Mechanism (Ceramic Pins + Vacuum Bellows + Actuator Yoke)
  parts.push({
    id: 'liftpin',
    obj: buildLiftPin(),
    ex: [0, -2.56, 0]
  });

  return parts;
};
