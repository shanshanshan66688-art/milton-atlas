window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;

window.GEMINI_MODELS.cam_lens = function (THREE) {
  'use strict';

  var _mat4 = new THREE.Matrix4();
  var _m1 = new THREE.Matrix4();
  var _m2 = new THREE.Matrix4();
  var _m3 = new THREE.Matrix4();
  var _pos = new THREE.Vector3();
  var _quat = new THREE.Quaternion();
  var _euler = new THREE.Euler();
  var _scale = new THREE.Vector3();

  // Shared MeshStandardMaterial palette (grayscale 0x4c545d..0x9aa3ad, copper 0xb87333, beige 0xc9a66b, single vermilion 0xc8102e)
  function stdMat(hex, roughness, metalness, opts) {
    var cfg = { color: hex, roughness: roughness, metalness: metalness };
    if (opts) {
      if (opts.transparent) cfg.transparent = true;
      if (opts.opacity !== undefined) cfg.opacity = opts.opacity;
      if (opts.side !== undefined) cfg.side = opts.side;
      if (opts.depthWrite !== undefined) cfg.depthWrite = opts.depthWrite;
    }
    return new THREE.MeshStandardMaterial(cfg);
  }

  var MAT = {
    baffleDark: stdMat(0x4c545d, 0.78, 0.06),
    barrelExt: stdMat(0x555d67, 0.42, 0.34),
    bladeSteel: stdMat(0x555d67, 0.36, 0.62),
    barrelMid: stdMat(0x5f6871, 0.38, 0.48),
    barrelMachined: stdMat(0x6b747d, 0.30, 0.66),
    camMetal: stdMat(0x778089, 0.26, 0.74),
    cutFace: stdMat(0x838c95, 0.34, 0.44),
    brightTrim: stdMat(0x949da7, 0.22, 0.78),
    plastic: stdMat(0x838c95, 0.12, 0.08, {
      transparent: true, opacity: 0.36, side: THREE.DoubleSide, depthWrite: false
    }),
    plasticFlange: stdMat(0x778089, 0.38, 0.06, {
      transparent: true, opacity: 0.82
    }),
    glass: stdMat(0x9aa3ad, 0.04, 0.18, {
      transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false
    }),
    glassRim: stdMat(0x949da7, 0.26, 0.14, {
      transparent: true, opacity: 0.70
    }),
    ircfGlass: stdMat(0x949da7, 0.05, 0.16, {
      transparent: true, opacity: 0.40, side: THREE.DoubleSide, depthWrite: false
    }),
    copper: stdMat(0xb87333, 0.26, 0.80),
    coatFilm: stdMat(0xc9a66b, 0.12, 0.26, {
      transparent: true, opacity: 0.48, side: THREE.DoubleSide, depthWrite: false
    }),
    coatFilmSub: stdMat(0xc9a66b, 0.18, 0.18, {
      transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false
    }),
    beigeTrim: stdMat(0xc9a66b, 0.28, 0.64),
    accentRed: stdMat(0xc8102e, 0.28, 0.46)
  };

  var GEO_BOX = new THREE.BoxGeometry(1, 1, 1);
  var GEO_CYL = new THREE.CylinderGeometry(1, 1, 1, 12);

  function setShadows(obj, cast) {
    obj.castShadow = cast !== false;
    obj.receiveShadow = true;
    return obj;
  }

  function buildInstanced(geo, mat, items, castShadow) {
    var count = items.length;
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false;
    setShadows(mesh, castShadow !== false);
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

  // Insert micro-chamfer points at sharp corners so LatheGeometry keeps crisp machined steps
  function makeCrispClosedProfile(rawPts, chamfer) {
    var n = rawPts.length;
    var ch = chamfer || 0.002;
    var out = [];
    for (var i = 0; i < n; i++) {
      var pPrev = rawPts[(i - 1 + n) % n];
      var pCurr = rawPts[i];
      var pNext = rawPts[(i + 1) % n];
      var dx1 = pCurr[0] - pPrev[0];
      var dy1 = pCurr[1] - pPrev[1];
      var len1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);
      var dx2 = pNext[0] - pCurr[0];
      var dy2 = pNext[1] - pCurr[1];
      var len2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
      if (len1 > 1e-5 && len2 > 1e-5) {
        var dot = (dx1 * dx2 + dy1 * dy2) / (len1 * len2);
        if (dot < 0.88) {
          var d1 = Math.min(ch, len1 * 0.22);
          var d2 = Math.min(ch, len2 * 0.22);
          out.push(new THREE.Vector2(pCurr[0] - (dx1 / len1) * d1, pCurr[1] - (dy1 / len1) * d1));
          out.push(new THREE.Vector2(pCurr[0] + (dx2 / len2) * d2, pCurr[1] + (dy2 / len2) * d2));
          continue;
        }
      }
      out.push(new THREE.Vector2(pCurr[0], pCurr[1]));
    }
    out.push(out[0].clone());
    return out;
  }

  // Full 360-degree closed-profile Lathe mesh
  function makeLatheRing(rawPts, segs, mat, castShadow, chamfer) {
    var pts = makeCrispClosedProfile(rawPts, chamfer);
    var geo = new THREE.LatheGeometry(pts, segs || 48, 0, Math.PI * 2);
    return setShadows(new THREE.Mesh(geo, mat), castShadow);
  }

  // 180-degree back-half cutaway Lathe (z <= 0, open face toward +Z) with solid flat section caps
  function makeCutawayLathe(rawPts, segs, matBody, matCap, chamfer) {
    var grp = new THREE.Group();
    var pts = makeCrispClosedProfile(rawPts, chamfer);
    var bodyGeo = new THREE.LatheGeometry(pts, segs || 40, Math.PI * 0.5, Math.PI);
    grp.add(setShadows(new THREE.Mesh(bodyGeo, matBody), true));

    // Right cutaway face (x = +r, z = 0, CCW -> normal +Z)
    var shapeR = new THREE.Shape();
    shapeR.moveTo(rawPts[0][0], rawPts[0][1]);
    var i;
    for (i = 1; i < rawPts.length; i++) {
      shapeR.lineTo(rawPts[i][0], rawPts[i][1]);
    }
    shapeR.closePath();
    grp.add(setShadows(new THREE.Mesh(new THREE.ShapeGeometry(shapeR), matCap), true));

    // Left cutaway face (x = -r, z = 0, reversed -> CCW -> normal +Z)
    var shapeL = new THREE.Shape();
    shapeL.moveTo(-rawPts[rawPts.length - 1][0], rawPts[rawPts.length - 1][1]);
    for (i = rawPts.length - 2; i >= 0; i--) {
      shapeL.lineTo(-rawPts[i][0], rawPts[i][1]);
    }
    shapeL.closePath();
    grp.add(setShadows(new THREE.Mesh(new THREE.ShapeGeometry(shapeL), matCap), true));

    return grp;
  }

  // Even-order optical asphere sag equation
  function asphereY(r, y0, c, k, a4, a6) {
    var r2 = r * r;
    var disc = 1 - (1 + k) * c * c * r2;
    if (disc < 0.05) disc = 0.05;
    var base = (c * r2) / (1 + Math.sqrt(disc));
    return y0 + base + (a4 || 0) * r2 * r2 + (a6 || 0) * r2 * r2 * r2;
  }

  // Shared G1 front dome profile (used by both glass G1 and conformal AR coating)
  function g1TopY(r) {
    return asphereY(r, 1.320, -0.52, -0.20, 0, 0);
  }

  // Build rounded rectangle shape & CW hole path in XY (rotated -PI/2 -> XZ)
  function makeRoundedRectShape(w, d, r) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var rr = Math.min(r || 0, hw * 0.45, hd * 0.45);
    var s = new THREE.Shape();
    s.moveTo(-hw + rr, -hd);
    s.lineTo(hw - rr, -hd);
    if (rr > 0) s.quadraticCurveTo(hw, -hd, hw, -hd + rr);
    s.lineTo(hw, hd - rr);
    if (rr > 0) s.quadraticCurveTo(hw, hd, hw - rr, hd);
    s.lineTo(-hw + rr, hd);
    if (rr > 0) s.quadraticCurveTo(-hw, hd, -hw, hd - rr);
    s.lineTo(-hw, -hd + rr);
    if (rr > 0) s.quadraticCurveTo(-hw, -hd, -hw + rr, -hd);
    s.closePath();
    return s;
  }

  function makeRoundedHolePath(w, d, r) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var rr = Math.min(r || 0, hw * 0.45, hd * 0.45);
    var p = new THREE.Path();
    p.moveTo(-hw + rr, hd);
    p.lineTo(hw - rr, hd);
    if (rr > 0) p.quadraticCurveTo(hw, hd, hw, hd - rr);
    p.lineTo(hw, -hd + rr);
    if (rr > 0) p.quadraticCurveTo(hw, -hd, hw - rr, -hd);
    p.lineTo(-hw + rr, -hd);
    if (rr > 0) p.quadraticCurveTo(-hw, -hd, -hw, -hd + rr);
    p.lineTo(-hw, hd - rr);
    if (rr > 0) p.quadraticCurveTo(-hw, hd, -hw + rr, hd);
    p.closePath();
    return p;
  }

  // Build U-shaped half-cutaway rounded-square slab (occupies z <= 0, open face at z = 0)
  function makeCutawayBaseTier(outerHalf, innerHalf, yBot, height, outerR, innerR) {
    var W = outerHalf;
    var D = outerHalf;
    var iw = innerHalf;
    var id = innerHalf;
    var cr = outerR || 0.20;
    var icr = innerR || 0.06;

    // Shape in XY where +Y maps to -Z after rotateX(-PI/2)
    var s = new THREE.Shape();
    s.moveTo(iw, 0);
    s.lineTo(W, 0);
    s.lineTo(W, D - cr);
    s.quadraticCurveTo(W, D, W - cr, D);
    s.lineTo(-W + cr, D);
    s.quadraticCurveTo(-W, D, -W, D - cr);
    s.lineTo(-W, 0);
    s.lineTo(-iw, 0);
    s.lineTo(-iw, id - icr);
    s.quadraticCurveTo(-iw, id, -iw + icr, id);
    s.lineTo(iw - icr, id);
    s.quadraticCurveTo(iw, id, iw, id - icr);
    s.closePath();

    var geo = new THREE.ExtrudeGeometry(s, {
      depth: height,
      bevelEnabled: false,
      curveSegments: 6
    });
    geo.rotateX(-Math.PI * 0.5);
    geo.translate(0, yBot, 0);
    return geo;
  }

  // =========================================================================
  // 1. VARIABLE APERTURE (aperture): 7 Shingled Curved Iris Blades + Cam Ring
  //    Contains the single vermilion red (0xc8102e) accent ring in the model
  // =========================================================================
  function buildVariableAperture() {
    var group = new THREE.Group();
    group.name = 'Variable_Aperture';

    var R_PIV = 0.88;
    var NUM_BLADES = 7;
    var Y_BLADE = 1.502;

    // Lower fixed base plate with recessed blade well (y = 1.40..1.47)
    var baseProf = [
      [0.72, 1.400], [1.18, 1.400], [1.20, 1.415], [1.20, 1.472],
      [1.14, 1.472], [1.14, 1.448], [0.76, 1.448], [0.72, 1.425]
    ];
    group.add(makeLatheRing(baseProf, 48, MAT.barrelExt, true, 0.002));

    // Inner matte anti-glare bevel ring on base opening
    var baseBaffle = [
      [0.68, 1.404], [0.72, 1.404], [0.72, 1.430], [0.695, 1.422]
    ];
    group.add(makeLatheRing(baseBaffle, 48, MAT.baffleDark, false, 0.001));

    // 7 fixed copper pivot pins mounted in the base ring
    var pivotPins = [];
    var i, theta;
    for (i = 0; i < NUM_BLADES; i++) {
      theta = i * (Math.PI * 2 / NUM_BLADES);
      pivotPins.push({
        x: R_PIV * Math.cos(theta),
        y: 1.494,
        z: -R_PIV * Math.sin(theta),
        sx: 0.032, sy: 0.095, sz: 0.032
      });
    }
    group.add(buildInstanced(GEO_CYL, MAT.copper, pivotPins, true));

    // Sculpted sickle-shaped curved iris blade geometry (pivot translated to local origin)
    var bShape = new THREE.Shape();
    var arcSteps = 12;
    var aStart = -0.08;
    var aEnd = 1.06;
    var rOuter = 0.99;
    bShape.moveTo(rOuter * Math.cos(aStart), rOuter * Math.sin(aStart));
    for (i = 1; i <= arcSteps; i++) {
      var ang = aStart + (aEnd - aStart) * (i / arcSteps);
      bShape.lineTo(rOuter * Math.cos(ang), rOuter * Math.sin(ang));
    }
    // Swept inner aperture contour forming a crisp heptagonal iris opening
    var innerPts = [
      [0.469, 0.837], [0.464, 0.620], [0.460, 0.455], [0.452, 0.296],
      [0.547, 0.193], [0.715, 0.086], [0.790, -0.035], [0.855, -0.095], [0.950, -0.095]
    ];
    for (i = 0; i < innerPts.length; i++) {
      bShape.lineTo(innerPts[i][0], innerPts[i][1]);
    }
    bShape.closePath();

    var bladeGeo = new THREE.ExtrudeGeometry(bShape, {
      depth: 0.009,
      bevelEnabled: false,
      curveSegments: 8
    });
    bladeGeo.rotateX(-Math.PI * 0.5);
    bladeGeo.translate(-R_PIV, -0.0045, 0);

    var bladesInst = new THREE.InstancedMesh(bladeGeo, MAT.bladeSteel, NUM_BLADES);
    bladesInst.frustumCulled = false;
    setShadows(bladesInst, true);
    group.add(bladesInst);

    // 7 copper cam-follower pins attached to each blade's outer control tab
    var camPinGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.056, 10);
    var camPinsInst = new THREE.InstancedMesh(camPinGeo, MAT.copper, NUM_BLADES);
    camPinsInst.frustumCulled = false;
    setShadows(camPinsInst, true);
    group.add(camPinsInst);

    // Rotating slotted cam drive ring (y = 1.555..1.612)
    var camGrp = new THREE.Group();
    var camProf = [
      [0.77, 1.555], [1.14, 1.555], [1.16, 1.568], [1.16, 1.602],
      [1.14, 1.612], [0.78, 1.612], [0.76, 1.598], [0.76, 1.566]
    ];
    camGrp.add(makeLatheRing(camProf, 48, MAT.camMetal, true, 0.002));

    // 7 dark engraved cam-slot tracks + radial ribs on cam ring
    var slotItems = [];
    for (i = 0; i < NUM_BLADES; i++) {
      theta = i * (Math.PI * 2 / NUM_BLADES) + 0.22;
      var sr = 0.96;
      slotItems.push({
        x: sr * Math.cos(theta),
        y: 1.613,
        z: -sr * Math.sin(theta),
        ry: theta + 0.55,
        sx: 0.20, sy: 0.005, sz: 0.036
      });
    }
    camGrp.add(buildInstanced(GEO_BOX, MAT.baffleDark, slotItems, false));

    // External copper actuator drive lever lug protruding cleanly at +X side
    var lug = setShadows(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.044, 0.11), MAT.copper), true);
    lug.position.set(1.19, 1.584, 0);
    camGrp.add(lug);
    var lugPin = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.068, 10), MAT.brightTrim), true);
    lugPin.position.set(1.23, 1.596, 0);
    camGrp.add(lugPin);
    group.add(camGrp);

    // Front stepped bezel + SINGLE vermilion red (0xc8102e) iris-control collar ring (y = 1.618..1.682)
    var bezelGrp = new THREE.Group();
    var bezelProf = [
      [0.76, 1.618], [1.155, 1.618], [1.155, 1.672], [1.13, 1.682],
      [0.80, 1.682], [0.74, 1.656], [0.74, 1.630]
    ];
    bezelGrp.add(makeLatheRing(bezelProf, 48, MAT.barrelMid, true, 0.002));

    // Bright chamfered optical entrance lip inside front bezel
    var entranceLip = [
      [0.735, 1.632], [0.755, 1.632], [0.805, 1.678], [0.785, 1.678]
    ];
    bezelGrp.add(makeLatheRing(entranceLip, 48, MAT.brightTrim, false, 0.001));

    // ONLY vermilion red (0xc8102e) element across the entire model: iris actuator index collar ring
    var redRingProf = [
      [1.158, 1.622], [1.225, 1.622], [1.236, 1.632], [1.236, 1.662],
      [1.222, 1.672], [1.158, 1.672]
    ];
    bezelGrp.add(makeLatheRing(redRingProf, 48, MAT.accentRed, true, 0.002));

    // 4 subtle machined micro-screws on top bezel face
    var screws = [];
    for (i = 0; i < 4; i++) {
      var sa = (i + 0.5) * Math.PI * 0.5;
      screws.push({
        x: 1.03 * Math.cos(sa),
        y: 1.683,
        z: -1.03 * Math.sin(sa),
        sx: 0.042, sy: 0.006, sz: 0.042
      });
    }
    bezelGrp.add(buildInstanced(GEO_CYL, MAT.brightTrim, screws, false));
    group.add(bezelGrp);

    function updateIris(alpha) {
      for (var k = 0; k < NUM_BLADES; k++) {
        var th = k * (Math.PI * 2 / NUM_BLADES);
        var px = R_PIV * Math.cos(th);
        var pz = -R_PIV * Math.sin(th);
        _mat4.makeTranslation(px, Y_BLADE, pz);
        _mat4.multiply(_m1.makeRotationY(th));
        _mat4.multiply(_m2.makeRotationX(0.022));
        _mat4.multiply(_m3.makeRotationY(alpha));
        bladesInst.setMatrixAt(k, _mat4);

        _pos.set(0.04, 0.028, -0.20).applyMatrix4(_mat4);
        _m1.makeTranslation(_pos.x, _pos.y, _pos.z);
        camPinsInst.setMatrixAt(k, _m1);
      }
      bladesInst.instanceMatrix.needsUpdate = true;
      camPinsInst.instanceMatrix.needsUpdate = true;
    }

    updateIris(0);

    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      updateIris(0.28 * u);
      camGrp.position.y = 0.14 * u;
      camGrp.rotation.y = 0.18 * u;
      bezelGrp.position.y = 0.28 * u;
    };

    return group;
  }

  // =========================================================================
  // 2. ANTI-REFLECTIVE COATING (coat): Thin Conformal Beige Film on G1 Dome
  // =========================================================================
  function buildArCoating() {
    var group = new THREE.Group();
    group.name = 'AR_Optical_Coating';

    function makeCoatingShell(rMax, yOffset, thick, mat) {
      var samples = 18;
      var pts = [];
      var i, r;
      for (i = 0; i <= samples; i++) {
        r = (i / samples) * rMax;
        pts.push(new THREE.Vector2(r, g1TopY(r) + yOffset));
      }
      for (i = samples; i >= 0; i--) {
        r = (i / samples) * rMax;
        pts.push(new THREE.Vector2(r, g1TopY(r) + yOffset + thick));
      }
      var geo = new THREE.LatheGeometry(pts, 48, 0, Math.PI * 2);
      return setShadows(new THREE.Mesh(geo, mat), false);
    }

    // Primary multi-layer dielectric AR coating dome snugly hugging G1 front surface
    group.add(makeCoatingShell(0.768, 0.008, 0.011, MAT.coatFilm));

    // Crisp beige boundary trim ring marking the effective coated clear aperture
    var edgeY = g1TopY(0.762);
    var edgeProf = [
      [0.744, edgeY + 0.008], [0.774, edgeY + 0.004],
      [0.774, edgeY + 0.016], [0.744, edgeY + 0.020]
    ];
    group.add(makeLatheRing(edgeProf, 48, MAT.beigeTrim, false, 0.001));

    // Secondary nano-interference upper film (subtly separates during explode)
    var subLayer = new THREE.Group();
    subLayer.add(makeCoatingShell(0.735, 0.020, 0.007, MAT.coatFilmSub));
    var subEdgeY = g1TopY(0.732);
    var subRimProf = [
      [0.718, subEdgeY + 0.020], [0.738, subEdgeY + 0.018],
      [0.738, subEdgeY + 0.026], [0.718, subEdgeY + 0.028]
    ];
    subLayer.add(makeLatheRing(subRimProf, 48, MAT.beigeTrim, false, 0.001));
    group.add(subLayer);

    group.userData.onExplode = function (t) {
      var u = Number(t);
      if (!isFinite(u) || u < 0) u = 0;
      if (u > 1.15) u = 1.15;
      subLayer.position.y = 0.075 * u;
    };

    return group;
  }

  // =========================================================================
  // 3. GLASS LENS G1 (glass): Thick High-Clarity Biconvex Molded Glass Element
  // =========================================================================
  function buildGlassLensG1() {
    var group = new THREE.Group();
    group.name = 'Glass_Lens_G1';

    var rOpt = 0.78;
    var samples = 20;
    function g1BotY(r) {
      return asphereY(r, 0.880, 0.20, 0, 0, 0);
    }

    // Thick luminous glass optical core (center thickness 0.440)
    var pts = [];
    var i, r;
    for (i = 0; i <= samples; i++) {
      r = (i / samples) * rOpt;
      pts.push(new THREE.Vector2(r, g1BotY(r)));
    }
    for (i = samples; i >= 0; i--) {
      r = (i / samples) * rOpt;
      pts.push(new THREE.Vector2(r, g1TopY(r)));
    }
    var coreGeo = new THREE.LatheGeometry(pts, 48, 0, Math.PI * 2);
    group.add(setShadows(new THREE.Mesh(coreGeo, MAT.glass), false));

    // Finely ground stepped glass mounting rim with precision optical bevels
    var yBotEdge = g1BotY(rOpt);
    var yTopEdge = g1TopY(rOpt);
    var rimProf = [
      [rOpt + 0.001, yBotEdge],
      [0.91, yBotEdge],
      [0.93, yBotEdge - 0.012],
      [1.025, yBotEdge - 0.012],
      [1.04, yBotEdge + 0.005],
      [1.04, yTopEdge - 0.042],
      [1.025, yTopEdge - 0.028],
      [0.90, yTopEdge - 0.028],
      [0.88, yTopEdge - 0.002],
      [rOpt + 0.001, yTopEdge]
    ];
    group.add(makeLatheRing(rimProf, 48, MAT.glassRim, false, 0.003));

    // Matte edge-blackening ring at optical-to-ground boundary to suppress rim flare
    var blackEdge = [
      [1.036, yBotEdge + 0.020], [1.043, yBotEdge + 0.020],
      [1.043, yTopEdge - 0.052], [1.036, yTopEdge - 0.052]
    ];
    group.add(makeLatheRing(blackEdge, 48, MAT.baffleDark, false, 0.001));

    return group;
  }

  // =========================================================================
  // 4. PLASTIC ASPHERIC LENSES (plastic): 5 Distinct Molded Optical Profiles
  // =========================================================================
  function buildPlasticLens(cfg) {
    var group = new THREE.Group();
    group.name = cfg.name;

    var samples = 20;
    var pts = [];
    var i, r;
    for (i = 0; i <= samples; i++) {
      r = (i / samples) * cfg.rOpt;
      pts.push(new THREE.Vector2(r, cfg.botY(r)));
    }
    for (i = samples; i >= 0; i--) {
      r = (i / samples) * cfg.rOpt;
      pts.push(new THREE.Vector2(r, cfg.topY(r)));
    }
    var coreGeo = new THREE.LatheGeometry(pts, 48, 0, Math.PI * 2);
    group.add(setShadows(new THREE.Mesh(coreGeo, MAT.plastic), false));

    // Molded stepped mounting flange unique to each plastic asphere
    group.add(makeLatheRing(cfg.flangeProf, 48, MAT.plasticFlange, false, 0.002));

    // Thin matte anti-glare ring around optical boundary
    var yTopJoin = cfg.topY(cfg.rOpt);
    var glareProf = [
      [cfg.rOpt + 0.002, yTopJoin - 0.004],
      [cfg.rOpt + 0.024, yTopJoin - 0.004],
      [cfg.rOpt + 0.024, yTopJoin + 0.005],
      [cfg.rOpt + 0.002, yTopJoin + 0.005]
    ];
    group.add(makeLatheRing(glareProf, 48, MAT.baffleDark, false, 0.001));

    // Radial molded alignment ribs / indexing lugs on the outer flange step
    if (cfg.ribCount > 0) {
      var ribs = [];
      for (i = 0; i < cfg.ribCount; i++) {
        var ang = i * (Math.PI * 2 / cfg.ribCount) + (cfg.ribPhase || 0);
        ribs.push({
          x: cfg.ribR * Math.cos(ang),
          y: cfg.ribY,
          z: -cfg.ribR * Math.sin(ang),
          ry: ang,
          sx: cfg.ribLen,
          sy: cfg.ribH,
          sz: 0.026
        });
      }
      group.add(buildInstanced(GEO_BOX, MAT.barrelMid, ribs, false));
    }

    return group;
  }

  function makePlasticLensConfigs() {
    return [
      // P2: Thin-waist biconcave / negative meniscus asphere (y = +0.573..+0.763)
      {
        name: 'Plastic_Asphere_P2',
        ex: [0, 1.20, 0],
        rOpt: 0.72,
        topY: function (r) { return asphereY(r, 0.695, 0.24, 0, 0.02, 0); },
        botY: function (r) { return asphereY(r, 0.620, -0.18, 0, 0, 0); },
        flangeProf: [
          [0.721, 0.573], [0.89, 0.573], [0.91, 0.588], [1.04, 0.588],
          [1.04, 0.722], [0.90, 0.722], [0.87, 0.760], [0.721, 0.763]
        ],
        ribCount: 4, ribR: 0.96, ribY: 0.728, ribLen: 0.11, ribH: 0.014, ribPhase: 0.4
      },
      // P3: Domed positive meniscus asphere (y = +0.255..+0.465)
      {
        name: 'Plastic_Asphere_P3',
        ex: [0, 0.54, 0],
        rOpt: 0.80,
        topY: function (r) { return asphereY(r, 0.465, -0.32, -0.5, -0.03, 0); },
        botY: function (r) { return asphereY(r, 0.320, -0.19, 0, -0.01, 0); },
        flangeProf: [
          [0.801, 0.255], [0.96, 0.255], [0.99, 0.278], [1.10, 0.278],
          [1.10, 0.342], [0.96, 0.342], [0.93, 0.366], [0.801, 0.350]
        ],
        ribCount: 6, ribR: 1.03, ribY: 0.348, ribLen: 0.10, ribH: 0.014, ribPhase: 0.2
      },
      // P4: Deep concave bowl corrector asphere (y = -0.067..+0.137)
      {
        name: 'Plastic_Asphere_P4',
        ex: [0, -0.13, 0],
        rOpt: 0.87,
        topY: function (r) { return asphereY(r, 0.025, 0.27, 0, 0.015, 0); },
        botY: function (r) { return asphereY(r, -0.040, -0.07, 0, 0, 0); },
        flangeProf: [
          [0.871, -0.067], [1.01, -0.067], [1.03, -0.044], [1.16, -0.044],
          [1.16, 0.098], [1.03, 0.098], [1.00, 0.136], [0.871, 0.137]
        ],
        ribCount: 6, ribR: 1.09, ribY: 0.104, ribLen: 0.10, ribH: 0.014, ribPhase: 0.5
      },
      // P5: S-curve inflection positive asphere (y = -0.422..-0.185)
      {
        name: 'Plastic_Asphere_P5',
        ex: [0, -0.81, 0],
        rOpt: 0.95,
        topY: function (r) { return asphereY(r, -0.185, -0.34, 0, 0.145, 0); },
        botY: function (r) { return asphereY(r, -0.345, -0.22, 0, 0.065, 0); },
        flangeProf: [
          [0.951, -0.392], [1.05, -0.422], [1.22, -0.422],
          [1.22, -0.236], [1.08, -0.236], [1.05, -0.205], [0.951, -0.225]
        ],
        ribCount: 8, ribR: 1.15, ribY: -0.230, ribLen: 0.11, ribH: 0.014, ribPhase: 0.0
      },
      // P6: Iconic M-shaped / gull-wing rear field-flattener asphere (y = -0.850..-0.583)
      {
        name: 'Plastic_Asphere_P6',
        ex: [0, -1.50, 0],
        rOpt: 1.05,
        topY: function (r) { return asphereY(r, -0.640, 0.52, 0, -0.34, 0.055); },
        botY: function (r) { return asphereY(r, -0.745, 0.38, 0, -0.28, 0.045); },
        flangeProf: [
          [1.051, -0.808], [1.13, -0.850], [1.28, -0.850],
          [1.28, -0.688], [1.16, -0.688], [1.13, -0.646], [1.051, -0.667]
        ],
        ribCount: 6, ribR: 1.22, ribY: -0.682, ribLen: 0.09, ribH: 0.014, ribPhase: 0.3
      }
    ];
  }

  // =========================================================================
  // 5A. MAIN HALF-CUTAWAY LENS BARREL (barrel): Stepped Bore + VCM Threads
  // =========================================================================
  function buildMainCutawayBarrel() {
    var group = new THREE.Group();
    group.name = 'Cutaway_Lens_Barrel';

    // Closed CCW wall cross-section (r > 0, y from -1.06 to +1.46)
    var prof = [
      [1.37, -1.06],
      [1.52, -1.06]
    ];

    // 8 crisp external VCM focus threads along lower barrel (-1.02 to -0.30)
    var tCount = 8;
    var tY0 = -1.02;
    var tPitch = 0.09;
    var i;
    for (i = 0; i < tCount; i++) {
      var yb = tY0 + i * tPitch;
      prof.push([1.52, yb]);
      prof.push([1.568, yb + 0.025]);
      prof.push([1.568, yb + 0.055]);
      prof.push([1.52, yb + 0.080]);
    }

    // Mid stepped ribs & upper grip collar up to front bezel (+1.46)
    var upperOuter = [
      [1.54, -0.24], [1.54, -0.14], [1.47, -0.10],
      [1.47, 0.02], [1.51, 0.04], [1.51, 0.14], [1.46, 0.16],
      [1.46, 0.28], [1.50, 0.30], [1.50, 0.42], [1.43, 0.46],
      [1.43, 0.56], [1.40, 0.58], [1.40, 0.76], [1.37, 0.78],
      [1.37, 0.84], [1.41, 0.86], [1.41, 1.18], [1.36, 1.20],
      [1.36, 1.32], [1.39, 1.35], [1.39, 1.43], [1.35, 1.46],
      [1.23, 1.46]
    ];
    for (i = 0; i < upperOuter.length; i++) prof.push(upperOuter[i]);

    // Precision stepped inner bore matching every lens + spacer ledge cleanly
    var innerSteps = [
      [1.23, 1.37],
      [1.07, 1.37],
      [1.07, 1.12], [1.095, 1.105], [1.095, 1.075], [1.07, 1.06],
      [1.07, 0.84], [1.095, 0.825], [1.095, 0.795], [1.07, 0.78],
      [1.07, 0.55],
      [1.13, 0.55],
      [1.13, 0.23],
      [1.19, 0.23],
      [1.19, -0.09],
      [1.25, -0.09],
      [1.25, -0.45],
      [1.31, -0.45],
      [1.31, -0.88],
      [1.37, -0.88],
      [1.37, -0.92], [1.395, -0.935], [1.395, -0.965], [1.37, -0.98],
      [1.37, -1.01], [1.395, -1.025], [1.395, -1.045], [1.37, -1.055]
    ];
    for (i = 0; i < innerSteps.length; i++) prof.push(innerSteps[i]);

    group.add(makeCutawayLathe(prof, 40, MAT.barrelExt, MAT.cutFace, 0.002));

    // Machined metallic accent band around upper barrel collar (back 180 deg)
    var bandProf = [
      [1.362, 1.215], [1.388, 1.215], [1.388, 1.305], [1.362, 1.305]
    ];
    group.add(makeCutawayLathe(bandProf, 36, MAT.camMetal, MAT.cutFace, 0.0015));

    // 28 fine vertical knurl grip ribs on the upper back-half collar
    var knurls = [];
    var kCount = 28;
    for (i = 0; i < kCount; i++) {
      var phi = Math.PI * 0.54 + (i / (kCount - 1)) * (Math.PI * 0.92);
      var kr = 1.416;
      knurls.push({
        x: kr * Math.sin(phi),
        y: 1.02,
        z: kr * Math.cos(phi),
        ry: phi,
        sx: 0.022, sy: 0.28, sz: 0.018
      });
    }
    group.add(buildInstanced(GEO_BOX, MAT.barrelMachined, knurls, true));

    // 2 rear anti-rotation alignment boss lugs with copper index pins
    var bossAngles = [Math.PI * 0.76, Math.PI * 1.24];
    var bosses = [];
    var bossPins = [];
    for (i = 0; i < bossAngles.length; i++) {
      var ba = bossAngles[i];
      bosses.push({
        x: 1.545 * Math.sin(ba),
        y: -0.19,
        z: 1.545 * Math.cos(ba),
        ry: ba,
        sx: 0.16, sy: 0.11, sz: 0.10
      });
      bossPins.push({
        x: 1.595 * Math.sin(ba),
        y: -0.19,
        z: 1.595 * Math.cos(ba),
        rx: Math.PI * 0.5,
        rz: -ba,
        sx: 0.026, sy: 0.04, sz: 0.026
      });
    }
    group.add(buildInstanced(GEO_BOX, MAT.barrelMid, bosses, true));
    group.add(buildInstanced(GEO_CYL, MAT.copper, bossPins, true));

    // Rear copper grounding / optical-alignment contact plate on back spine (-Z)
    var gndBar = setShadows(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.032), MAT.copper), true);
    gndBar.position.set(0, 0.36, -1.505);
    group.add(gndBar);

    return group;
  }

  // =========================================================================
  // 5B. LOWER HALF-CUTAWAY SENSOR MOUNT / IRCF HOLDER BASE (barrel)
  // =========================================================================
  function buildCutawayBaseMount() {
    var group = new THREE.Group();
    group.name = 'Cutaway_Base_Mount';

    // Upper circular threaded collar mating below main barrel (y = -1.18..-1.08)
    var collarProf = [
      [1.38, -1.18], [1.60, -1.18], [1.60, -1.10],
      [1.57, -1.08], [1.41, -1.08], [1.38, -1.10]
    ];
    group.add(makeCutawayLathe(collarProf, 36, MAT.barrelMid, MAT.cutFace, 0.002));

    // Upper square IRCF pocket tier (y = -1.30..-1.18, inner opening 2.30 vs IRCF 2.24)
    group.add(setShadows(new THREE.Mesh(
      makeCutawayBaseTier(1.66, 1.15, -1.30, 0.12, 0.20, 0.06),
      MAT.barrelExt
    ), true));

    // Lower sensor-side aperture shelf tier (y = -1.58..-1.30, inner aperture 1.96)
    group.add(setShadows(new THREE.Mesh(
      makeCutawayBaseTier(1.66, 0.98, -1.58, 0.28, 0.20, 0.05),
      MAT.barrelMid
    ), true));

    // Bottom dark matte sensor light-seal gasket skirt (y = -1.62..-1.58)
    group.add(setShadows(new THREE.Mesh(
      makeCutawayBaseTier(1.60, 1.02, -1.62, 0.04, 0.18, 0.05),
      MAT.baffleDark
    ), true));

    // Crisp lighter machined cutaway section plates on z = 0 front cut plane
    var capPlates = [
      { x: -1.405, y: -1.24, z: 0.001, sx: 0.508, sy: 0.118, sz: 0.002 },
      { x:  1.405, y: -1.24, z: 0.001, sx: 0.508, sy: 0.118, sz: 0.002 },
      { x: -1.320, y: -1.44, z: 0.001, sx: 0.678, sy: 0.278, sz: 0.002 },
      { x:  1.320, y: -1.44, z: 0.001, sx: 0.678, sy: 0.278, sz: 0.002 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.cutFace, capPlates, false));

    // 2 rear corner copper mounting bushings + alignment sleeves
    var bushings = [
      { x: -1.42, y: -1.36, z: -1.42, sx: 0.11, sy: 0.34, sz: 0.11 },
      { x:  1.42, y: -1.36, z: -1.42, sx: 0.11, sy: 0.34, sz: 0.11 }
    ];
    var bores = [
      { x: -1.42, y: -1.36, z: -1.42, sx: 0.058, sy: 0.35, sz: 0.058 },
      { x:  1.42, y: -1.36, z: -1.42, sx: 0.058, sy: 0.35, sz: 0.058 }
    ];
    group.add(buildInstanced(GEO_CYL, MAT.copper, bushings, true));
    group.add(buildInstanced(GEO_CYL, MAT.baffleDark, bores, false));

    // Side precision VCM guide ribs on -X and +X back-half flanks
    var sideRibs = [
      { x: -1.675, y: -1.38, z: -0.68, sx: 0.032, sy: 0.22, sz: 0.84 },
      { x:  1.675, y: -1.38, z: -0.68, sx: 0.032, sy: 0.22, sz: 0.84 },
      { x: 0, y: -1.38, z: -1.675, sx: 1.90, sy: 0.14, sz: 0.032 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.barrelMachined, sideRibs, true));

    return group;
  }

  // =========================================================================
  // 5C. INTER-LENS SPACERS, SHADING SHEETS & REAR RETAINING RING (barrel)
  // =========================================================================
  function buildSpacerBaffle(cfg) {
    var group = new THREE.Group();
    group.name = cfg.name;

    // Outer stepped spacer body
    if (cfg.spacerProf) {
      group.add(makeLatheRing(cfg.spacerProf, 48, cfg.spacerMat, true, 0.0015));
    }

    // Inner razor-edge matte dark stray-light shading sheet / diaphragm
    if (cfg.baffleProf) {
      group.add(makeLatheRing(cfg.baffleProf, 48, MAT.baffleDark, true, 0.001));
    }

    // Optional alignment micro-notches / centering lugs
    if (cfg.tabCount > 0) {
      var tabs = [];
      for (var i = 0; i < cfg.tabCount; i++) {
        var ang = i * (Math.PI * 2 / cfg.tabCount) + (cfg.tabPhase || 0);
        tabs.push({
          x: cfg.tabR * Math.cos(ang),
          y: cfg.tabY,
          z: -cfg.tabR * Math.sin(ang),
          ry: ang,
          sx: cfg.tabW || 0.05,
          sy: cfg.tabH || 0.012,
          sz: 0.036
        });
      }
      group.add(buildInstanced(GEO_BOX, cfg.tabMat || MAT.brightTrim, tabs, false));
    }

    return group;
  }

  function buildRearRetainerRing() {
    var group = new THREE.Group();
    group.name = 'Rear_Retaining_Ring';

    // Externally threaded optical locking ring (y = -1.00..-0.90, r = 1.08..1.34)
    var prof = [
      [1.08, -0.990], [1.31, -0.990], [1.34, -0.975],
      [1.34, -0.960], [1.325, -0.950], [1.34, -0.940],
      [1.34, -0.922], [1.325, -0.912], [1.335, -0.902],
      [1.14, -0.902], [1.11, -0.922], [1.08, -0.922]
    ];
    group.add(makeLatheRing(prof, 48, MAT.barrelMachined, true, 0.0015));

    // Inner matte stray-light trap bevel
    var innerTrap = [
      [1.055, -0.985], [1.085, -0.985], [1.085, -0.925], [1.068, -0.938]
    ];
    group.add(makeLatheRing(innerTrap, 48, MAT.baffleDark, false, 0.001));

    // 4 raised spanner-wrench engagement bosses & 2 copper locking markers on underside
    var bosses = [];
    var markers = [];
    for (var i = 0; i < 4; i++) {
      var a = i * Math.PI * 0.5 + Math.PI * 0.25;
      bosses.push({
        x: 1.22 * Math.cos(a),
        y: -0.996,
        z: -1.22 * Math.sin(a),
        ry: a,
        sx: 0.09, sy: 0.012, sz: 0.14
      });
      if (i % 2 === 0) {
        markers.push({
          x: 1.22 * Math.cos(a + Math.PI * 0.25),
          y: -0.995,
          z: -1.22 * Math.sin(a + Math.PI * 0.25),
          sx: 0.036, sy: 0.010, sz: 0.036
        });
      }
    }
    group.add(buildInstanced(GEO_BOX, MAT.camMetal, bosses, false));
    group.add(buildInstanced(GEO_CYL, MAT.copper, markers, false));

    return group;
  }

  // =========================================================================
  // 6. INFRARED CUT-OFF FILTER (ircf): Thin Translucent Square Optical Plate
  // =========================================================================
  function buildIrcfFilter() {
    var group = new THREE.Group();
    group.name = 'IR_Cut_Filter';

    var W = 2.24;
    var H = 0.068;
    var yBot = -1.274;

    // Translucent light-gray square optical glass wafer with subtle beveled edges
    var waferShape = makeRoundedRectShape(W - 0.012, W - 0.012, 0.075);
    var waferGeo = new THREE.ExtrudeGeometry(waferShape, {
      depth: H - 0.012,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2,
      curveSegments: 6
    });
    waferGeo.rotateX(-Math.PI * 0.5);
    waferGeo.translate(0, yBot + 0.006, 0);
    group.add(setShadows(new THREE.Mesh(waferGeo, MAT.ircfGlass), false));

    // Top & bottom dark matte perimeter light-blocking mask frame (clear 1.92x1.92 window)
    var maskShape = makeRoundedRectShape(W - 0.02, W - 0.02, 0.07);
    maskShape.holes.push(makeRoundedHolePath(1.92, 1.92, 0.04));
    var maskGeoTop = new THREE.ExtrudeGeometry(maskShape, {
      depth: 0.004, bevelEnabled: false, curveSegments: 6
    });
    maskGeoTop.rotateX(-Math.PI * 0.5);
    maskGeoTop.translate(0, yBot + H + 0.0005, 0);
    group.add(setShadows(new THREE.Mesh(maskGeoTop, MAT.baffleDark), false));

    var maskGeoBot = new THREE.ExtrudeGeometry(maskShape, {
      depth: 0.004, bevelEnabled: false, curveSegments: 6
    });
    maskGeoBot.rotateX(-Math.PI * 0.5);
    maskGeoBot.translate(0, yBot - 0.0045, 0);
    group.add(setShadows(new THREE.Mesh(maskGeoBot, MAT.baffleDark), false));

    // Slim metallic perimeter edge frame catching edge speculars
    var frameShape = makeRoundedRectShape(W + 0.01, W + 0.01, 0.08);
    frameShape.holes.push(makeRoundedHolePath(W - 0.035, W - 0.035, 0.068));
    var frameGeo = new THREE.ExtrudeGeometry(frameShape, {
      depth: H + 0.006, bevelEnabled: false, curveSegments: 6
    });
    frameGeo.rotateX(-Math.PI * 0.5);
    frameGeo.translate(0, yBot - 0.003, 0);
    group.add(setShadows(new THREE.Mesh(frameGeo, MAT.camMetal), true));

    // 4 corner beige alignment fiducial pads + 1 orientation index bar
    var fids = [
      { x: -1.03, y: yBot + H + 0.005, z: -1.03, sx: 0.065, sy: 0.004, sz: 0.065 },
      { x:  1.03, y: yBot + H + 0.005, z: -1.03, sx: 0.065, sy: 0.004, sz: 0.065 },
      { x: -1.03, y: yBot + H + 0.005, z:  1.03, sx: 0.065, sy: 0.004, sz: 0.065 },
      { x:  1.03, y: yBot + H + 0.005, z:  1.03, sx: 0.090, sy: 0.004, sz: 0.032 },
      { x:  1.03, y: yBot + H + 0.005, z:  1.03, sx: 0.032, sy: 0.004, sz: 0.090 }
    ];
    group.add(buildInstanced(GEO_BOX, MAT.beigeTrim, fids, false));

    return group;
  }

  // =========================================================================
  // Assemble All Explodable Parts (IDs strictly: plastic, glass, barrel, ircf, coat, aperture)
  // =========================================================================
  var parts = [];

  // Variable iris aperture (top front)
  parts.push({
    id: 'aperture',
    obj: buildVariableAperture(),
    ex: [0, 2.85, 0]
  });

  // Thin beige conformal AR coating film above G1
  parts.push({
    id: 'coat',
    obj: buildArCoating(),
    ex: [0, 2.45, 0]
  });

  // Thick high-clarity glass objective lens G1
  parts.push({
    id: 'glass',
    obj: buildGlassLensG1(),
    ex: [0, 1.90, 0]
  });

  // 5 distinct plastic aspheric lenses P2..P6
  var plasticCfgs = makePlasticLensConfigs();
  for (var pIdx = 0; pIdx < plasticCfgs.length; pIdx++) {
    parts.push({
      id: 'plastic',
      obj: buildPlasticLens(plasticCfgs[pIdx]),
      ex: plasticCfgs[pIdx].ex
    });
  }

  // Cutaway main lens barrel & lower cutaway base mount
  parts.push({
    id: 'barrel',
    obj: buildMainCutawayBarrel(),
    ex: [0, 0.05, -2.15]
  });
  parts.push({
    id: 'barrel',
    obj: buildCutawayBaseMount(),
    ex: [0, -1.95, -2.05]
  });

  // 5 inter-lens spacers & stray-light shading baffle rings
  var spacerCfgs = [
    // S1: Copper precision spacer + knife-edge shading baffle (G1 - P2)
    {
      name: 'Spacer_Baffle_S1',
      ex: [0, 1.55, 0],
      spacerMat: MAT.copper,
      spacerProf: [[0.85, 0.800], [1.03, 0.800], [1.03, 0.848], [0.91, 0.848], [0.89, 0.834], [0.85, 0.834]],
      baffleProf: [[0.72, 0.816], [0.852, 0.812], [0.852, 0.828], [0.72, 0.824]],
      tabCount: 4, tabR: 0.96, tabY: 0.852, tabW: 0.06, tabH: 0.008, tabMat: MAT.beigeTrim
    },
    // S2: Matte shading diaphragm sheet + stepped carrier (P2 - P3)
    {
      name: 'Shading_Sheet_S2',
      ex: [0, 0.87, 0],
      spacerMat: MAT.barrelMachined,
      spacerProf: [[0.97, 0.502], [1.09, 0.502], [1.09, 0.538], [0.97, 0.538]],
      baffleProf: [[0.77, 0.514], [0.972, 0.510], [0.972, 0.526], [0.77, 0.522]],
      tabCount: 4, tabR: 1.03, tabY: 0.541, tabW: 0.05, tabH: 0.006, tabMat: MAT.brightTrim, tabPhase: 0.78
    },
    // S3: Copper stepped spacer collar + anti-glare baffle (P3 - P4)
    {
      name: 'Spacer_Baffle_S3',
      ex: [0, 0.21, 0],
      spacerMat: MAT.copper,
      spacerProf: [[0.95, 0.172], [1.14, 0.172], [1.14, 0.220], [1.02, 0.220], [0.99, 0.205], [0.95, 0.205]],
      baffleProf: [[0.84, 0.188], [0.952, 0.184], [0.952, 0.200], [0.84, 0.196]],
      tabCount: 6, tabR: 1.08, tabY: 0.223, tabW: 0.05, tabH: 0.007, tabMat: MAT.beigeTrim
    },
    // S4: Matte shading sheet + machined outer ring (P4 - P5)
    {
      name: 'Shading_Sheet_S4',
      ex: [0, -0.47, 0],
      spacerMat: MAT.barrelMid,
      spacerProf: [[1.08, -0.138], [1.20, -0.138], [1.20, -0.102], [1.08, -0.102]],
      baffleProf: [[0.92, -0.124], [1.082, -0.128], [1.082, -0.112], [0.92, -0.116]],
      tabCount: 4, tabR: 1.14, tabY: -0.099, tabW: 0.05, tabH: 0.006, tabMat: MAT.brightTrim, tabPhase: 0.4
    },
    // S5: Heavy stepped spacer + rear baffle lip (P5 - P6)
    {
      name: 'Spacer_Baffle_S5',
      ex: [0, -1.15, 0],
      spacerMat: MAT.barrelMachined,
      spacerProf: [[1.10, -0.510], [1.26, -0.510], [1.26, -0.460], [1.16, -0.460], [1.13, -0.476], [1.10, -0.476]],
      baffleProf: [[1.00, -0.492], [1.102, -0.496], [1.102, -0.480], [1.00, -0.484]],
      tabCount: 6, tabR: 1.21, tabY: -0.457, tabW: 0.05, tabH: 0.007, tabMat: MAT.copper
    }
  ];
  for (var sIdx = 0; sIdx < spacerCfgs.length; sIdx++) {
    parts.push({
      id: 'barrel',
      obj: buildSpacerBaffle(spacerCfgs[sIdx]),
      ex: spacerCfgs[sIdx].ex
    });
  }

  // Rear threaded retaining lock ring below P6
  parts.push({
    id: 'barrel',
    obj: buildRearRetainerRing(),
    ex: [0, -1.95, 0]
  });

  // Square infrared cut-off filter at bottom of optical train
  parts.push({
    id: 'ircf',
    obj: buildIrcfFilter(),
    ex: [0, -2.35, 0]
  });

  return parts;
};
