window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;
window.GEMINI_MODELS.cam_peri = function (THREE) {
'use strict';
var _mat4 = new THREE.Matrix4();
var _pos = new THREE.Vector3();
var _quat = new THREE.Quaternion();
var _euler = new THREE.Euler();
var _scale = new THREE.Vector3();
function stdMat(hex, roughness, metalness, extra) {
var cfg = { color: hex, roughness: roughness, metalness: metalness };
if (extra) {
if (extra.transparent) cfg.transparent = true;
if (extra.opacity !== undefined) cfg.opacity = extra.opacity;
if (extra.depthWrite !== undefined) cfg.depthWrite = extra.depthWrite;
if (extra.side !== undefined) cfg.side = extra.side;
}
return new THREE.MeshStandardMaterial(cfg);
}
var MAT = {
darkBody:   stdMat(0x4c545d, 0.50, 0.14),
pcbMask:    stdMat(0x586069, 0.44, 0.12),
siliconDie: stdMat(0x586069, 0.18, 0.76),
carriage:   stdMat(0x636c75, 0.36, 0.62),
slateMid:   stdMat(0x6f7881, 0.34, 0.66),
steelMid:   stdMat(0x7b848d, 0.30, 0.74),
steelLight: stdMat(0x879099, 0.26, 0.80),
silver:     stdMat(0x929ba5, 0.20, 0.84),
mirror:     stdMat(0x929ba5, 0.10, 0.92),
chrome:     stdMat(0x9aa3ad, 0.16, 0.88),
glassPrism: stdMat(0x9aa3ad, 0.08, 0.16, { transparent: true, opacity: 0.44, depthWrite: false }),
glassFold:  stdMat(0x929ba5, 0.08, 0.16, { transparent: true, opacity: 0.42, depthWrite: false }),
glassLens:  stdMat(0x9aa3ad, 0.07, 0.15, { transparent: true, opacity: 0.46, depthWrite: false }),
glassIR:    stdMat(0x9aa3ad, 0.06, 0.14, { transparent: true, opacity: 0.38, depthWrite: false }),
glassRim:   stdMat(0x879099, 0.28, 0.22, { transparent: true, opacity: 0.72, depthWrite: false }),
copper:     stdMat(0xb87333, 0.26, 0.82),
copperCoil: stdMat(0xb87333, 0.32, 0.78),
beigeMetal: stdMat(0xc9a66b, 0.28, 0.76),
beigeMatte: stdMat(0xc9a66b, 0.48, 0.12),
accentRed:  stdMat(0xc8102e, 0.32, 0.48) // Used on ONE single mesh only (focus carriage collar ring)
};
var OPT_Y = 0.06;
var RAIL_Y = -0.34;
var RAIL_Z = 0.44;
var PCB_Y0 = -0.66;
var PCB_Y1 = -0.58;
var GEO_BOX = new THREE.BoxGeometry(1, 1, 1);
var GEO_CYL = new THREE.CylinderGeometry(1, 1, 1, 12);
var GEO_CYL_X = new THREE.CylinderGeometry(1, 1, 1, 12);
GEO_CYL_X.rotateZ(Math.PI * 0.5);
var GEO_SPH = new THREE.SphereGeometry(1, 10, 8);
class HelixCurve extends THREE.Curve {
constructor(x0, x1, radius, turns) {
super();
this.x0 = x0;
this.x1 = x1;
this.radius = radius;
this.turns = turns;
}
getPoint(t, optionalTarget) {
var tx = this.x0 + (this.x1 - this.x0) * t;
var ang = t * Math.PI * 2 * this.turns;
return (optionalTarget || new THREE.Vector3()).set(
tx,
Math.cos(ang) * this.radius,
Math.sin(ang) * this.radius
);
}
}
function enableShadows(obj) {
obj.castShadow = true;
obj.receiveShadow = true;
return obj;
}
function makeBox(w, h, d, mat, x, y, z) {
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
function createRoundedRectShape(w, h, r, chamfer) {
var hw = w * 0.5;
var hh = h * 0.5;
var rr = Math.min(r || 0, hw * 0.46, hh * 0.46);
var c0 = chamfer > 0 ? Math.min(chamfer, hw * 0.45, hh * 0.45) : rr;
var s = new THREE.Shape();
s.moveTo(-hw + c0, -hh);
s.lineTo(hw - rr, -hh);
if (rr > 0) s.quadraticCurveTo(hw, -hh, hw, -hh + rr);
s.lineTo(hw, hh - rr);
if (rr > 0) s.quadraticCurveTo(hw, hh, hw - rr, hh);
s.lineTo(-hw + rr, hh);
if (rr > 0) s.quadraticCurveTo(-hw, hh, -hw, hh - rr);
s.lineTo(-hw, -hh + c0);
if (chamfer > 0) {
s.lineTo(-hw + c0, -hh);
} else if (rr > 0) {
s.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
}
s.closePath();
return s;
}
function createRoundedHolePath(cx, cy, w, h, r) {
var hw = w * 0.5;
var hh = h * 0.5;
var rr = Math.min(r || 0, hw * 0.46, hh * 0.46);
var p = new THREE.Path();
p.moveTo(cx - hw + rr, cy + hh);
p.lineTo(cx + hw - rr, cy + hh);
if (rr > 0) p.quadraticCurveTo(cx + hw, cy + hh, cx + hw, cy + hh - rr);
p.lineTo(cx + hw, cy - hh + rr);
if (rr > 0) p.quadraticCurveTo(cx + hw, cy - hh, cx + hw - rr, cy - hh);
p.lineTo(cx - hw + rr, cy - hh);
if (rr > 0) p.quadraticCurveTo(cx - hw, cy - hh, cx - hw, cy - hh + rr);
p.lineTo(cx - hw, cy + hh - rr);
if (rr > 0) p.quadraticCurveTo(cx - hw, cy + hh, cx - hw + rr, cy + hh);
p.closePath();
return p;
}
function createSlabGeo(w, h, d, r, yBottom, opts) {
opts = opts || {};
var bs = opts.bevelSize || 0;
var bt = opts.bevelThickness || 0;
var ch = opts.chamfer || 0;
var holes = opts.holes || null;
var bv = bs > 0 && bt > 0 && h > bt * 2.1;
var iw = bv ? w - bs * 2 : w;
var id = bv ? d - bs * 2 : d;
var ir = Math.max(0, (r || 0) - (bv ? bs : 0));
var ic = ch > 0 ? Math.max(0.01, ch - (bv ? bs : 0)) : 0;
var dep = bv ? h - bt * 2 : h;
var shape = createRoundedRectShape(iw, id, ir, ic);
if (holes) {
for (var i = 0; i < holes.length; i++) {
var hl = holes[i];
if (hl.circle) {
var cp = new THREE.Path();
cp.absarc(hl.cx, -hl.cz, hl.r + (bv ? bs : 0), 0, Math.PI * 2, true);
shape.holes.push(cp);
} else {
shape.holes.push(createRoundedHolePath(
hl.cx, -hl.cz,
hl.w + (bv ? bs * 2 : 0),
hl.d + (bv ? bs * 2 : 0),
hl.r || 0
));
}
}
}
var geo = new THREE.ExtrudeGeometry(shape, {
depth: dep,
bevelEnabled: bv,
bevelThickness: bv ? bt : 0,
bevelSize: bv ? bs : 0,
bevelSegments: bv ? 2 : 0,
curveSegments: opts.curveSegments || 10
});
geo.rotateX(-Math.PI * 0.5);
geo.translate(0, yBottom + (bv ? bt : 0), 0);
return geo;
}
function createVerticalXSlabGeo(thickX, hY, wZ, r, xCenter, opts) {
opts = opts || {};
var bs = opts.bevelSize || 0;
var bt = opts.bevelThickness || 0;
var holes = opts.holes || null;
var bv = bs > 0 && bt > 0 && thickX > bt * 2.1;
var iw = bv ? wZ - bs * 2 : wZ;
var ih = bv ? hY - bs * 2 : hY;
var ir = Math.max(0, (r || 0) - (bv ? bs : 0));
var dep = bv ? thickX - bt * 2 : thickX;
var shape = createRoundedRectShape(iw, ih, ir, 0);
if (holes) {
for (var i = 0; i < holes.length; i++) {
var hl = holes[i];
if (hl.circle) {
var cp = new THREE.Path();
cp.absarc(-hl.cz, hl.cy, hl.r + (bv ? bs : 0), 0, Math.PI * 2, true);
shape.holes.push(cp);
} else {
shape.holes.push(createRoundedHolePath(
-hl.cz, hl.cy,
hl.w + (bv ? bs * 2 : 0),
hl.h + (bv ? bs * 2 : 0),
hl.r || 0
));
}
}
}
var geo = new THREE.ExtrudeGeometry(shape, {
depth: dep,
bevelEnabled: bv,
bevelThickness: bv ? bt : 0,
bevelSize: bv ? bs : 0,
bevelSegments: bv ? 2 : 0,
curveSegments: opts.curveSegments || 8
});
geo.translate(0, 0, -dep * 0.5);
geo.rotateY(Math.PI * 0.5);
geo.translate(xCenter, 0, 0);
return geo;
}
function createAxisRingGeo(outerR, innerR, lenX, segs, bevel) {
var bs = bevel ? (bevel.size || 0) : 0;
var bt = bevel ? (bevel.thick || 0) : 0;
var bv = bs > 0 && bt > 0 && lenX > bt * 2.1 && (outerR - bs) > (innerR + bs + 0.003);
var ro = bv ? outerR - bs : outerR;
var ri = bv ? innerR + bs : innerR;
var dep = bv ? lenX - bt * 2 : lenX;
var shape = new THREE.Shape();
shape.absarc(0, 0, ro, 0, Math.PI * 2, false);
var hole = new THREE.Path();
hole.absarc(0, 0, ri, 0, Math.PI * 2, true);
shape.holes.push(hole);
var geo = new THREE.ExtrudeGeometry(shape, {
depth: dep,
bevelEnabled: bv,
bevelThickness: bv ? bt : 0,
bevelSize: bv ? bs : 0,
bevelSegments: bv ? 2 : 0,
curveSegments: segs || 32
});
geo.translate(0, 0, -dep * 0.5);
geo.rotateY(Math.PI * 0.5);
return geo;
}
function createRacetrackGeo(lenX, hY, thickZ, r, wallT, bevel) {
var bs = bevel ? (bevel.size || 0) : 0;
var bt = bevel ? (bevel.thick || 0) : 0;
var bv = bs > 0 && bt > 0 && thickZ > bt * 2.1 && wallT > bs * 2.2;
var ow = bv ? lenX - bs * 2 : lenX;
var oh = bv ? hY - bs * 2 : hY;
var or = Math.max(0.008, r - (bv ? bs : 0));
var iw = lenX - wallT * 2 + (bv ? bs * 2 : 0);
var ih = hY - wallT * 2 + (bv ? bs * 2 : 0);
var ir = Math.max(0.006, r - wallT + (bv ? bs : 0));
var dep = bv ? thickZ - bt * 2 : thickZ;
var shape = createRoundedRectShape(ow, oh, or, 0);
shape.holes.push(createRoundedHolePath(0, 0, iw, ih, ir));
var geo = new THREE.ExtrudeGeometry(shape, {
depth: dep,
bevelEnabled: bv,
bevelThickness: bv ? bt : 0,
bevelSize: bv ? bs : 0,
bevelSegments: bv ? 2 : 0,
curveSegments: 10
});
geo.translate(0, 0, -dep * 0.5);
return geo;
}
function createLensGeo(radius, edgeThick, sagFront, sagBack, segs, aspheric) {
var steps = 12;
var pts = [];
var i, u, r, f, y;
for (i = 0; i <= steps; i++) {
u = i / steps;
r = Math.max(0.0005, u * radius);
f = aspheric ? (1 - u * u) - 0.38 * u * u * (1 - u * u) : (1 - u * u);
y = -edgeThick * 0.5 - sagFront * f;
pts.push(new THREE.Vector2(r, y));
}
for (i = steps; i >= 0; i--) {
u = i / steps;
r = Math.max(0.0005, u * radius);
y = edgeThick * 0.5 + sagBack * (1 - u * u);
pts.push(new THREE.Vector2(r, y));
}
var geo = new THREE.LatheGeometry(pts, segs || 36);
geo.rotateZ(-Math.PI * 0.5);
geo.computeVertexNormals();
return geo;
}
function buildPrism() {
var group = new THREE.Group();
group.name = 'Right_Angle_Prism_OIS_Cradle';
var tri = new THREE.Shape();
tri.moveTo(-1.534, 0.334);
tri.lineTo(-0.986, 0.334);
tri.lineTo(-0.986, -0.214);
tri.closePath();
var prismDep = 0.688;
var prismGeo = new THREE.ExtrudeGeometry(tri, {
depth: prismDep,
bevelEnabled: true,
bevelSize: 0.006,
bevelThickness: 0.006,
bevelSegments: 2
});
prismGeo.translate(0, 0, -prismDep * 0.5);
group.add(enableShadows(new THREE.Mesh(prismGeo, MAT.glassPrism)));
var edgeBars = [
{ x: -1.26, y: 0.34, z: -0.352, sx: 0.556, sy: 0.012, sz: 0.012 },
{ x: -1.26, y: 0.34, z:  0.352, sx: 0.556, sy: 0.012, sz: 0.012 },
{ x: -0.98, y: 0.06, z: -0.352, sx: 0.012, sy: 0.556, sz: 0.012 },
{ x: -0.98, y: 0.06, z:  0.352, sx: 0.012, sy: 0.556, sz: 0.012 }
];
group.add(buildInstanced(GEO_BOX, MAT.glassRim, edgeBars));
var hypMidX = -1.26;
var hypMidY = OPT_Y;
var invSq2 = Math.SQRT1_2;
var silverPlate = makeBox(0.76, 0.014, 0.67, MAT.mirror,
hypMidX - 0.018 * invSq2, hypMidY - 0.018 * invSq2, 0);
silverPlate.rotation.z = -Math.PI * 0.25;
group.add(silverPlate);
var shieldPlate = makeBox(0.80, 0.024, 0.75, MAT.darkBody,
hypMidX - 0.039 * invSq2, hypMidY - 0.039 * invSq2, 0);
shieldPlate.rotation.z = -Math.PI * 0.25;
group.add(shieldPlate);
var ribs = [];
for (var ri = -2; ri <= 2; ri++) {
ribs.push({
x: hypMidX - 0.058 * invSq2,
y: hypMidY - 0.058 * invSq2,
z: ri * 0.145,
sx: 0.68,
sy: 0.018,
sz: 0.022,
rz: -Math.PI * 0.25
});
}
group.add(buildInstanced(GEO_BOX, MAT.slateMid, ribs));
var cheekShape = new THREE.Shape();
cheekShape.moveTo(-1.60, 0.34);
cheekShape.lineTo(-1.02, 0.34);
cheekShape.lineTo(-1.02, -0.27);
cheekShape.lineTo(-1.08, -0.27);
cheekShape.lineTo(-1.60, 0.25);
cheekShape.closePath();
var cheekHole = new THREE.Path();
cheekHole.moveTo(-1.41, 0.25);
cheekHole.lineTo(-1.10, 0.25);
cheekHole.lineTo(-1.10, -0.06);
cheekHole.closePath();
cheekShape.holes.push(cheekHole);
var cheekGeo = new THREE.ExtrudeGeometry(cheekShape, {
depth: 0.036,
bevelEnabled: true,
bevelSize: 0.004,
bevelThickness: 0.004,
bevelSegments: 2
});
cheekGeo.translate(0, 0, -0.018);
for (var s = -1; s <= 1; s += 2) {
var cheek = enableShadows(new THREE.Mesh(cheekGeo, MAT.steelMid));
cheek.position.z = s * 0.395;
group.add(cheek);
group.add(makeBox(0.32, 0.16, 0.026, MAT.slateMid, -1.26, OPT_Y, s * 0.432));
}
group.add(makeBox(0.46, 0.054, 0.78, MAT.slateMid, -1.22, -0.285, 0));
var pivotCup = enableShadows(new THREE.Mesh(
new THREE.CylinderGeometry(0.088, 0.072, 0.036, 20),
MAT.beigeMetal
));
pivotCup.position.set(-1.24, -0.322, 0);
group.add(pivotCup);
var pivotBall = enableShadows(new THREE.Mesh(
new THREE.SphereGeometry(0.056, 16, 12),
MAT.silver
));
pivotBall.position.set(-1.24, -0.345, 0);
group.add(pivotBall);
var screws = [];
for (var ss = -1; ss <= 1; ss += 2) {
screws.push({ x: -1.48, y: 0.28, z: ss * 0.42, sx: 0.022, sy: 0.012, sz: 0.022, rx: Math.PI * 0.5 });
screws.push({ x: -1.06, y: 0.28, z: ss * 0.42, sx: 0.022, sy: 0.012, sz: 0.022, rx: Math.PI * 0.5 });
screws.push({ x: -1.06, y: -0.20, z: ss * 0.42, sx: 0.022, sy: 0.012, sz: 0.022, rx: Math.PI * 0.5 });
}
group.add(buildInstanced(GEO_CYL, MAT.silver, screws));
var shroudSub = new THREE.Group();
shroudSub.name = 'Entrance_Aperture_Shroud';
var plateGeo = createSlabGeo(0.64, 0.056, 0.78, 0.05, 0.365, {
bevelSize: 0.005,
bevelThickness: 0.005,
holes: [{ circle: true, cx: 0, cz: 0, r: 0.215 }],
curveSegments: 24
});
var shroudPlate = enableShadows(new THREE.Mesh(plateGeo, MAT.darkBody));
shroudPlate.position.x = -1.26;
shroudSub.add(shroudPlate);
var collarShape = new THREE.Shape();
collarShape.absarc(0, 0, 0.275, 0, Math.PI * 2, false);
var collarHole = new THREE.Path();
collarHole.absarc(0, 0, 0.205, 0, Math.PI * 2, true);
collarShape.holes.push(collarHole);
var collarGeo = new THREE.ExtrudeGeometry(collarShape, {
depth: 0.072,
bevelEnabled: true,
bevelSize: 0.006,
bevelThickness: 0.006,
bevelSegments: 2,
curveSegments: 32
});
collarGeo.rotateX(-Math.PI * 0.5);
var collarMesh = enableShadows(new THREE.Mesh(collarGeo, MAT.slateMid));
collarMesh.position.set(-1.26, 0.426, 0);
shroudSub.add(collarMesh);
var lipShape = new THREE.Shape();
lipShape.absarc(0, 0, 0.222, 0, Math.PI * 2, false);
var lipHole = new THREE.Path();
lipHole.absarc(0, 0, 0.192, 0, Math.PI * 2, true);
lipShape.holes.push(lipHole);
var lipGeo = new THREE.ExtrudeGeometry(lipShape, { depth: 0.016, bevelEnabled: false, curveSegments: 32 });
lipGeo.rotateX(-Math.PI * 0.5);
var lipMesh = enableShadows(new THREE.Mesh(lipGeo, MAT.darkBody));
lipMesh.position.set(-1.26, 0.494, 0);
shroudSub.add(lipMesh);
var bushings = [
{ x: -1.51, y: 0.424, z: -0.32, sx: 0.032, sy: 0.014, sz: 0.032 },
{ x: -1.01, y: 0.424, z: -0.32, sx: 0.032, sy: 0.014, sz: 0.032 },
{ x: -1.51, y: 0.424, z:  0.32, sx: 0.032, sy: 0.014, sz: 0.032 },
{ x: -1.01, y: 0.424, z:  0.32, sx: 0.032, sy: 0.014, sz: 0.032 }
];
shroudSub.add(buildInstanced(GEO_CYL, MAT.beigeMetal, bushings));
group.add(shroudSub);
group.userData.onExplode = function (t) {
var u = Number(t);
if (!isFinite(u) || u < 0) u = 0;
if (u > 1.15) u = 1.15;
shroudSub.position.y = 0.24 * u;
};
return group;
}
function buildFoldPrism() {
var group = new THREE.Group();
group.name = 'Multi_Reflection_Fold_Prism';
var trap = new THREE.Shape();
trap.moveTo(-0.874, -0.194);
trap.lineTo(-0.266, -0.194);
trap.lineTo(-0.386,  0.304);
trap.lineTo(-0.754,  0.304);
trap.closePath();
var foldDep = 0.588;
var foldGeo = new THREE.ExtrudeGeometry(trap, {
depth: foldDep,
bevelEnabled: true,
bevelSize: 0.006,
bevelThickness: 0.006,
bevelSegments: 2
});
foldGeo.translate(0, 0, -foldDep * 0.5);
group.add(enableShadows(new THREE.Mesh(foldGeo, MAT.glassFold)));
var topMirrors = [
{ x: -0.665, y: 0.318, z: 0, sx: 0.145, sy: 0.012, sz: 0.54 },
{ x: -0.475, y: 0.318, z: 0, sx: 0.145, sy: 0.012, sz: 0.54 }
];
var botMirrors = [
{ x: -0.715, y: -0.208, z: 0, sx: 0.215, sy: 0.012, sz: 0.54 },
{ x: -0.425, y: -0.208, z: 0, sx: 0.215, sy: 0.012, sz: 0.54 }
];
group.add(buildInstanced(GEO_BOX, MAT.mirror, topMirrors.concat(botMirrors)));
var mirrorBacks = [
{ x: -0.665, y: 0.332, z: 0, sx: 0.155, sy: 0.016, sz: 0.57 },
{ x: -0.475, y: 0.332, z: 0, sx: 0.155, sy: 0.016, sz: 0.57 },
{ x: -0.715, y: -0.222, z: 0, sx: 0.225, sy: 0.016, sz: 0.57 },
{ x: -0.425, y: -0.222, z: 0, sx: 0.225, sy: 0.016, sz: 0.57 }
];
group.add(buildInstanced(GEO_BOX, MAT.darkBody, mirrorBacks));
var clips = [
{ x: -0.57, y: 0.344, z: -0.24, sx: 0.36, sy: 0.012, sz: 0.036 },
{ x: -0.57, y: 0.344, z:  0.24, sx: 0.36, sy: 0.012, sz: 0.036 }
];
group.add(buildInstanced(GEO_BOX, MAT.beigeMetal, clips));
var slopeAng = Math.atan2(0.12, 0.51); // ~13.2 deg tilt from vertical
var portGeo = createRacetrackGeo(0.52, 0.42, 0.018, 0.03, 0.044, { size: 0.003, thick: 0.003 });
portGeo.rotateY(Math.PI * 0.5);
var entryPort = enableShadows(new THREE.Mesh(portGeo, MAT.pcbMask));
entryPort.position.set(-0.822, 0.056, 0);
entryPort.rotation.z = -slopeAng;
group.add(entryPort);
var exitPort = enableShadows(new THREE.Mesh(portGeo, MAT.pcbMask));
exitPort.position.set(-0.318, 0.056, 0);
exitPort.rotation.z = slopeAng;
group.add(exitPort);
var sideFrame = new THREE.Shape();
sideFrame.moveTo(-0.88, -0.24);
sideFrame.lineTo(-0.26, -0.24);
sideFrame.lineTo(-0.37,  0.34);
sideFrame.lineTo(-0.77,  0.34);
sideFrame.closePath();
var sideWin = new THREE.Path();
sideWin.moveTo(-0.77, -0.14);
sideWin.lineTo(-0.37, -0.14);
sideWin.lineTo(-0.45,  0.24);
sideWin.lineTo(-0.69,  0.24);
sideWin.closePath();
sideFrame.holes.push(sideWin);
var sideGeo = new THREE.ExtrudeGeometry(sideFrame, {
depth: 0.032,
bevelEnabled: true,
bevelSize: 0.004,
bevelThickness: 0.004,
bevelSegments: 2
});
sideGeo.translate(0, 0, -0.016);
for (var s = -1; s <= 1; s += 2) {
var cheek = enableShadows(new THREE.Mesh(sideGeo, MAT.slateMid));
cheek.position.z = s * 0.338;
group.add(cheek);
}
group.add(makeBox(0.56, 0.036, 0.72, MAT.steelMid, -0.57, -0.258, 0));
var bolts = [];
for (var bs = -1; bs <= 1; bs += 2) {
bolts.push({ x: -0.78, y: -0.18, z: bs * 0.362, sx: 0.020, sy: 0.012, sz: 0.020, rx: Math.PI * 0.5 });
bolts.push({ x: -0.36, y: -0.18, z: bs * 0.362, sx: 0.020, sy: 0.012, sz: 0.020, rx: Math.PI * 0.5 });
bolts.push({ x: -0.71, y:  0.29, z: bs * 0.362, sx: 0.018, sy: 0.012, sz: 0.018, rx: Math.PI * 0.5 });
bolts.push({ x: -0.43, y:  0.29, z: bs * 0.362, sx: 0.018, sy: 0.012, sz: 0.018, rx: Math.PI * 0.5 });
}
group.add(buildInstanced(GEO_CYL, MAT.silver, bolts));
return group;
}
function buildTeleLens(cfg) {
var group = new THREE.Group();
group.name = cfg.name;
group.position.set(cfg.x, OPT_Y, 0);
var lensGeo = createLensGeo(cfg.rGlass, cfg.edge, cfg.sagF, cfg.sagB, 36, cfg.aspheric);
group.add(enableShadows(new THREE.Mesh(lensGeo, MAT.glassLens)));
var rimGeo = createAxisRingGeo(cfg.rGlass + 0.008, cfg.rGlass - 0.004, cfg.edge + 0.004, 36);
group.add(enableShadows(new THREE.Mesh(rimGeo, MAT.glassRim)));
var cellGeo = createAxisRingGeo(cfg.rOuter, cfg.rGlass - 0.004, cfg.barrelLen, 36, {
size: 0.005, thick: 0.005
});
group.add(enableShadows(new THREE.Mesh(cellGeo, MAT.pcbMask)));
var frontLip = enableShadows(new THREE.Mesh(
createAxisRingGeo(cfg.rOuter - 0.006, cfg.rGlass - 0.014, 0.022, 36, { size: 0.003, thick: 0.003 }),
MAT.slateMid
));
frontLip.position.x = -cfg.barrelLen * 0.5 - 0.006;
group.add(frontLip);
if (cfg.brassShim) {
var shim = enableShadows(new THREE.Mesh(
createAxisRingGeo(cfg.rOuter - 0.004, cfg.rGlass + 0.004, 0.010, 36),
MAT.beigeMetal
));
shim.position.x = cfg.barrelLen * 0.5 + 0.005;
group.add(shim);
}
var tabs = [];
for (var ti = 0; ti < 4; ti++) {
var a = ti * Math.PI * 0.5 + Math.PI * 0.25;
var rad = (cfg.rOuter + cfg.rGlass) * 0.5 - 0.006;
tabs.push({
x: -cfg.barrelLen * 0.5 - 0.018,
y: Math.cos(a) * rad,
z: Math.sin(a) * rad,
sx: 0.008,
sy: 0.024,
sz: 0.024,
rx: a
});
}
group.add(buildInstanced(GEO_BOX, MAT.darkBody, tabs));
if (cfg.fieldMask) {
var maskShape = new THREE.Shape();
maskShape.absarc(0, 0, cfg.rOuter - 0.008, 0, Math.PI * 2, false);
maskShape.holes.push(createRoundedHolePath(0, 0, 0.24, 0.30, 0.02));
var maskGeo = new THREE.ExtrudeGeometry(maskShape, {
depth: 0.012,
bevelEnabled: false,
curveSegments: 32
});
maskGeo.translate(0, 0, -0.006);
maskGeo.rotateY(Math.PI * 0.5);
var maskMesh = enableShadows(new THREE.Mesh(maskGeo, MAT.darkBody));
maskMesh.position.x = cfg.barrelLen * 0.5 + 0.014;
group.add(maskMesh);
}
return group;
}
function buildZoomCarriage() {
var group = new THREE.Group();
group.name = 'Zoom_Focus_Lens_Carriage';
var cx = 0.52;
var rIn = 0.295; // Clears internal tele lenses (rOuter <= 0.272) by 0.023
var rOut = 0.340;
var ringSpecs = [
{ x: 0.16, len: 0.080, mat: MAT.carriage },
{ x: 0.39, len: 0.056, mat: MAT.carriage },
{ x: 0.65, len: 0.056, mat: MAT.carriage },
{ x: 0.88, len: 0.080, mat: MAT.carriage }
];
for (var i = 0; i < ringSpecs.length; i++) {
var rs = ringSpecs[i];
var rMesh = enableShadows(new THREE.Mesh(
createAxisRingGeo(rOut, rIn, rs.len, 40, { size: 0.005, thick: 0.005 }),
rs.mat
));
rMesh.position.set(rs.x, OPT_Y, 0);
group.add(rMesh);
}
var accentRing = enableShadows(new THREE.Mesh(
createAxisRingGeo(0.354, 0.336, 0.040, 44, { size: 0.004, thick: 0.004 }),
MAT.accentRed
));
accentRing.position.set(0.16, OPT_Y, 0);
group.add(accentRing);
var ribAngles = [0.698, -0.698, 2.443, -2.443];
var railItems = [];
for (var ri = 0; ri < ribAngles.length; ri++) {
var ang = ribAngles[ri];
railItems.push({
x: cx,
y: OPT_Y + Math.cos(ang) * 0.320,
z: Math.sin(ang) * 0.320,
sx: 0.78,
sy: 0.040,
sz: 0.044,
rx: -ang
});
}
group.add(buildInstanced(GEO_BOX, MAT.steelMid, railItems));
var wingLugs = [];
var wingPins = [];
for (var s = -1; s <= 1; s += 2) {
wingLugs.push({ x: 0.24, y: OPT_Y, z: s * 0.356, sx: 0.095, sy: 0.130, sz: 0.056 });
wingLugs.push({ x: 0.80, y: OPT_Y, z: s * 0.356, sx: 0.095, sy: 0.130, sz: 0.056 });
wingPins.push({ x: 0.24, y: OPT_Y + 0.032, z: s * 0.386, sx: 0.015, sy: 0.016, sz: 0.015, rx: Math.PI * 0.5 });
wingPins.push({ x: 0.24, y: OPT_Y - 0.032, z: s * 0.386, sx: 0.015, sy: 0.016, sz: 0.015, rx: Math.PI * 0.5 });
wingPins.push({ x: 0.80, y: OPT_Y + 0.032, z: s * 0.386, sx: 0.015, sy: 0.016, sz: 0.015, rx: Math.PI * 0.5 });
wingPins.push({ x: 0.80, y: OPT_Y - 0.032, z: s * 0.386, sx: 0.015, sy: 0.016, sz: 0.015, rx: Math.PI * 0.5 });
}
group.add(buildInstanced(GEO_BOX, MAT.slateMid, wingLugs));
group.add(buildInstanced(GEO_CYL, MAT.beigeMetal, wingPins));
var bossGeoShort = createAxisRingGeo(0.094, 0.078, 0.18, 24, { size: 0.004, thick: 0.004 });
var bushGeoShort = createAxisRingGeo(0.080, 0.048, 0.21, 24, { size: 0.003, thick: 0.003 });
var bossGeoLong = createAxisRingGeo(0.094, 0.078, 0.28, 24, { size: 0.004, thick: 0.004 });
var bushGeoLong = createAxisRingGeo(0.080, 0.048, 0.32, 24, { size: 0.003, thick: 0.003 });
var oilRingGeo = createAxisRingGeo(0.084, 0.076, 0.014, 24);
var primaryXs = [0.24, 0.80];
for (var pi = 0; pi < primaryXs.length; pi++) {
var px = primaryXs[pi];
var boss = enableShadows(new THREE.Mesh(bossGeoShort, MAT.steelMid));
boss.position.set(px, RAIL_Y, -RAIL_Z);
group.add(boss);
var bush = enableShadows(new THREE.Mesh(bushGeoShort, MAT.beigeMetal));
bush.position.set(px, RAIL_Y, -RAIL_Z);
group.add(bush);
var oil = enableShadows(new THREE.Mesh(oilRingGeo, MAT.darkBody));
oil.position.set(px, RAIL_Y, -RAIL_Z);
group.add(oil);
}
var bossR = enableShadows(new THREE.Mesh(bossGeoLong, MAT.steelMid));
bossR.position.set(cx, RAIL_Y, RAIL_Z);
group.add(bossR);
var bushR = enableShadows(new THREE.Mesh(bushGeoLong, MAT.beigeMetal));
bushR.position.set(cx, RAIL_Y, RAIL_Z);
group.add(bushR);
var oilR = enableShadows(new THREE.Mesh(oilRingGeo, MAT.darkBody));
oilR.position.set(cx, RAIL_Y, RAIL_Z);
group.add(oilR);
var gussetAng = Math.atan2(0.17, 0.19);
var gussets = [
{ x: 0.24, y: -0.245, z: -0.335, sx: 0.13, sy: 0.052, sz: 0.125, rx: -gussetAng },
{ x: 0.80, y: -0.245, z: -0.335, sx: 0.13, sy: 0.052, sz: 0.125, rx: -gussetAng },
{ x: 0.52, y: -0.245, z:  0.335, sx: 0.22, sy: 0.052, sz: 0.125, rx:  gussetAng }
];
group.add(buildInstanced(GEO_BOX, MAT.carriage, gussets));
group.add(makeBox(0.18, 0.12, 0.12, MAT.steelMid, cx, -0.335, 0));
group.add(makeBox(0.12, 0.044, 0.092, MAT.slateMid, cx, -0.415, 0));
return group;
}
function buildZoomRails() {
var group = new THREE.Group();
group.name = 'Zoom_Twin_Guide_Rods';
var rodLen = 1.52; // x in [-0.20, +1.32]
var rodMidX = 0.56;
var rodGeo = new THREE.CylinderGeometry(0.042, 0.042, rodLen, 24);
rodGeo.rotateZ(Math.PI * 0.5);
for (var s = -1; s <= 1; s += 2) {
var rod = enableShadows(new THREE.Mesh(rodGeo, MAT.chrome));
rod.position.set(rodMidX, RAIL_Y, s * RAIL_Z);
group.add(rod);
}
var springCurve = new HelixCurve(0.96, 1.21, 0.060, 9);
var springGeo = new THREE.TubeGeometry(springCurve, 64, 0.0072, 6, false);
var springMesh = enableShadows(new THREE.Mesh(springGeo, MAT.steelLight));
springMesh.position.set(0, RAIL_Y, -RAIL_Z);
group.add(springMesh);
var damperGeo = createAxisRingGeo(0.066, 0.044, 0.024, 20);
var damperXs = [-0.14, 1.24];
for (var di = 0; di < damperXs.length; di++) {
for (var ds = -1; ds <= 1; ds += 2) {
var dm = enableShadows(new THREE.Mesh(damperGeo, MAT.darkBody));
dm.position.set(damperXs[di], RAIL_Y, ds * RAIL_Z);
group.add(dm);
}
}
var bulkheadXs = [-0.19, 1.30];
var clampScrews = [];
var feetPads = [];
for (var bi = 0; bi < bulkheadXs.length; bi++) {
var bx = bulkheadXs[bi];
group.add(makeBox(0.068, 0.11, 0.92, MAT.slateMid, bx, -0.395, 0));
group.add(makeBox(0.074, 0.026, 0.62, MAT.steelMid, bx, -0.335, 0));
for (var bs = -1; bs <= 1; bs += 2) {
group.add(makeBox(0.076, 0.185, 0.185, MAT.steelMid, bx, -0.352, bs * RAIL_Z));
group.add(makeBox(0.078, 0.012, 0.065, MAT.darkBody, bx, -0.268, bs * (RAIL_Z + 0.055)));
clampScrews.push({ x: bx, y: -0.252, z: bs * RAIL_Z, sx: 0.022, sy: 0.016, sz: 0.022 });
feetPads.push({ x: bx, y: -0.452, z: bs * 0.34, sx: 0.082, sy: 0.014, sz: 0.14 });
}
}
group.add(buildInstanced(GEO_CYL, MAT.beigeMetal, clampScrews));
group.add(buildInstanced(GEO_BOX, MAT.darkBody, feetPads));
group.add(makeBox(1.42, 0.018, 0.032, MAT.darkBody, rodMidX, -0.432, -0.34));
var ticks = [];
for (var tk = 0; tk < 18; tk++) {
ticks.push({
x: -0.06 + tk * 0.074,
y: -0.422,
z: -0.34,
sx: 0.016,
sy: 0.004,
sz: 0.026
});
}
group.add(buildInstanced(GEO_BOX, MAT.silver, ticks));
return group;
}
function buildZoomCoil(side) {
var group = new THREE.Group();
group.name = side < 0 ? 'Zoom_VCM_Coil_L' : 'Zoom_VCM_Coil_R';
var cz = side * 0.455;
group.position.set(0.52, OPT_Y, cz);
group.add(enableShadows(new THREE.Mesh(
createRacetrackGeo(0.54, 0.26, 0.118, 0.065, 0.022),
MAT.beigeMatte
)));
var tierGeo = createRacetrackGeo(0.64, 0.36, 0.021, 0.095, 0.068, { size: 0.003, thick: 0.003 });
for (var ti = -2; ti <= 2; ti++) {
var tier = enableShadows(new THREE.Mesh(tierGeo, ti % 2 === 0 ? MAT.copper : MAT.copperCoil));
tier.position.z = ti * 0.022;
group.add(tier);
}
var wireRibs = [];
for (var wy = -1; wy <= 1; wy += 2) {
for (var wz = -2; wz <= 2; wz++) {
wireRibs.push({
x: 0,
y: wy * 0.181,
z: wz * 0.022,
sx: 0.44,
sy: 0.005,
sz: 0.012
});
}
}
group.add(buildInstanced(GEO_BOX, MAT.copper, wireRibs));
var leads = [
{ x: -0.22, y: -0.195, z: -side * 0.025, sx: 0.044, sy: 0.046, sz: 0.016 },
{ x:  0.22, y: -0.195, z: -side * 0.025, sx: 0.044, sy: 0.046, sz: 0.016 }
];
var solders = [
{ x: -0.22, y: -0.214, z: -side * 0.025, sx: 0.018, sy: 0.014, sz: 0.018 },
{ x:  0.22, y: -0.214, z: -side * 0.025, sx: 0.018, sy: 0.014, sz: 0.018 }
];
group.add(buildInstanced(GEO_BOX, MAT.beigeMetal, leads));
group.add(buildInstanced(GEO_SPH, MAT.silver, solders));
return group;
}
function buildZoomMagnetYoke(side) {
var group = new THREE.Group();
group.name = side < 0 ? 'Zoom_VCM_Magnet_Yoke_L' : 'Zoom_VCM_Magnet_Yoke_R';
group.position.set(0.52, OPT_Y, 0);
var magGeo = createVerticalXSlabGeo(0.305, 0.33, 0.145, 0.016, 0, {
bevelSize: 0.006, bevelThickness: 0.006, curveSegments: 5
});
var poleA = enableShadows(new THREE.Mesh(magGeo, MAT.carriage));
poleA.position.set(-0.168, 0, side * 0.645);
group.add(poleA);
var poleB = enableShadows(new THREE.Mesh(magGeo, MAT.slateMid));
poleB.position.set( 0.168, 0, side * 0.645);
group.add(poleB);
group.add(makeBox(0.026, 0.31, 0.125, MAT.beigeMetal, 0, 0, side * 0.652));
group.add(makeBox(0.76, 0.45, 0.092, MAT.steelLight, 0, 0, side * 0.778));
group.add(makeBox(0.76, 0.048, 0.24, MAT.steelMid, 0,  0.205, side * 0.695));
group.add(makeBox(0.76, 0.048, 0.24, MAT.steelMid, 0, -0.205, side * 0.695));
group.add(makeBox(0.036, 0.36, 0.22, MAT.steelMid, -0.362, 0, side * 0.695));
group.add(makeBox(0.036, 0.36, 0.22, MAT.steelMid,  0.362, 0, side * 0.695));
var bosses = [
{ x: -0.24, y: 0, z: side * 0.836, sx: 0.12, sy: 0.26, sz: 0.028 },
{ x:  0.24, y: 0, z: side * 0.836, sx: 0.12, sy: 0.26, sz: 0.028 }
];
var bolts = [
{ x: -0.24, y:  0.08, z: side * 0.854, sx: 0.026, sy: 0.016, sz: 0.026, rx: Math.PI * 0.5 },
{ x: -0.24, y: -0.08, z: side * 0.854, sx: 0.026, sy: 0.016, sz: 0.026, rx: Math.PI * 0.5 },
{ x:  0.24, y:  0.08, z: side * 0.854, sx: 0.026, sy: 0.016, sz: 0.026, rx: Math.PI * 0.5 },
{ x:  0.24, y: -0.08, z: side * 0.854, sx: 0.026, sy: 0.016, sz: 0.026, rx: Math.PI * 0.5 }
];
group.add(buildInstanced(GEO_BOX, MAT.slateMid, bosses));
group.add(buildInstanced(GEO_CYL, MAT.silver, bolts));
return group;
}
function buildPrismOisUnit(side) {
var group = new THREE.Group();
group.name = side < 0 ? 'Prism_OIS_Actuator_L' : 'Prism_OIS_Actuator_R';
group.position.set(-1.26, OPT_Y, 0);
var coilSub = new THREE.Group();
coilSub.position.z = side * 0.54;
coilSub.add(enableShadows(new THREE.Mesh(
createRacetrackGeo(0.40, 0.24, 0.096, 0.055, 0.020),
MAT.beigeMatte
)));
var oisTierGeo = createRacetrackGeo(0.48, 0.32, 0.022, 0.080, 0.058, { size: 0.003, thick: 0.003 });
for (var k = -1.5; k <= 1.5; k += 1) {
var tm = enableShadows(new THREE.Mesh(oisTierGeo, k < 0 ? MAT.copper : MAT.copperCoil));
tm.position.z = k * 0.023;
coilSub.add(tm);
}
coilSub.add(makeBox(0.04, 0.044, 0.016, MAT.beigeMetal, -0.14, -0.178, -side * 0.02));
coilSub.add(makeBox(0.04, 0.044, 0.016, MAT.beigeMetal,  0.14, -0.178, -side * 0.02));
group.add(coilSub);
var magSub = new THREE.Group();
var mGeo = createVerticalXSlabGeo(0.225, 0.30, 0.11, 0.014, 0, {
bevelSize: 0.005, bevelThickness: 0.005, curveSegments: 4
});
var mA = enableShadows(new THREE.Mesh(mGeo, MAT.carriage));
mA.position.set(-0.122, 0, side * 0.695);
magSub.add(mA);
var mB = enableShadows(new THREE.Mesh(mGeo, MAT.slateMid));
mB.position.set( 0.122, 0, side * 0.695);
magSub.add(mB);
magSub.add(makeBox(0.018, 0.28, 0.095, MAT.beigeMetal, 0, 0, side * 0.70));
magSub.add(makeBox(0.54, 0.39, 0.068, MAT.steelLight, 0, 0, side * 0.795));
magSub.add(makeBox(0.54, 0.040, 0.18, MAT.steelMid, 0,  0.175, side * 0.73));
magSub.add(makeBox(0.54, 0.040, 0.18, MAT.steelMid, 0, -0.175, side * 0.73));
var oisBolts = [
{ x: -0.18, y: 0, z: side * 0.834, sx: 0.024, sy: 0.014, sz: 0.024, rx: Math.PI * 0.5 },
{ x:  0.18, y: 0, z: side * 0.834, sx: 0.024, sy: 0.014, sz: 0.024, rx: Math.PI * 0.5 }
];
magSub.add(buildInstanced(GEO_CYL, MAT.silver, oisBolts));
group.add(magSub);
group.userData.onExplode = function (t) {
var u = Number(t);
if (!isFinite(u) || u < 0) u = 0;
if (u > 1.15) u = 1.15;
magSub.position.z = side * 0.42 * u;
};
return group;
}
function buildControlHallPcb() {
var group = new THREE.Group();
group.name = 'Hall_Driver_Control_PCB';
var pcbW = 2.94; // x in [-1.58, +1.36] -> center x = -0.11
var pcbCx = -0.11;
var pcbD = 1.28; // z in [-0.64, +0.64]
var botMask = enableShadows(new THREE.Mesh(
createSlabGeo(pcbW, 0.016, pcbD, 0.07, PCB_Y0, { bevelSize: 0.004, bevelThickness: 0.003, chamfer: 0.14 }),
MAT.pcbMask
));
botMask.position.x = pcbCx;
group.add(botMask);
var fr4Core = enableShadows(new THREE.Mesh(
createSlabGeo(pcbW - 0.008, 0.044, pcbD - 0.008, 0.066, PCB_Y0 + 0.016, { chamfer: 0.136 }),
MAT.beigeMatte
));
fr4Core.position.x = pcbCx;
group.add(fr4Core);
var cuPlane = enableShadows(new THREE.Mesh(
createSlabGeo(pcbW + 0.002, 0.008, pcbD + 0.002, 0.068, PCB_Y0 + 0.034, { chamfer: 0.138 }),
MAT.copper
));
cuPlane.position.x = pcbCx;
group.add(cuPlane);
var topMask = enableShadows(new THREE.Mesh(
createSlabGeo(pcbW, 0.020, pcbD, 0.07, PCB_Y0 + 0.060, { bevelSize: 0.004, bevelThickness: 0.003, chamfer: 0.14 }),
MAT.pcbMask
));
topMask.position.x = pcbCx;
group.add(topMask);
var qfnLeads = [];
var pin1Dots = [];
var cuTraces = [];
var smdCaps = [];
var smdRes = [];
var smdEnds = [];
function addDriverIC(cx, cz, size, h, pinsPerSide) {
var slab = enableShadows(new THREE.Mesh(
createSlabGeo(size, h, size, 0.012, PCB_Y1 + 0.004, { bevelSize: 0.004, bevelThickness: 0.004 }),
MAT.darkBody
));
slab.position.set(cx, 0, cz);
group.add(slab);
group.add(makeBox(size - 0.06, 0.004, size - 0.06, MAT.carriage, cx, PCB_Y1 + h + 0.004, cz));
pin1Dots.push({ x: cx - size * 0.34, y: PCB_Y1 + h + 0.006, z: cz - size * 0.34, sx: 0.018, sy: 0.004, sz: 0.018 });
var span = size - 0.06;
for (var p = 0; p < pinsPerSide; p++) {
var off = -span * 0.5 + (p / (pinsPerSide - 1)) * span;
qfnLeads.push({ x: cx + off, y: PCB_Y1 + 0.006, z: cz - size * 0.5 - 0.008, sx: 0.016, sy: 0.010, sz: 0.024 });
qfnLeads.push({ x: cx + off, y: PCB_Y1 + 0.006, z: cz + size * 0.5 + 0.008, sx: 0.016, sy: 0.010, sz: 0.024 });
qfnLeads.push({ x: cx - size * 0.5 - 0.008, y: PCB_Y1 + 0.006, z: cz + off, sx: 0.024, sy: 0.010, sz: 0.016 });
qfnLeads.push({ x: cx + size * 0.5 + 0.008, y: PCB_Y1 + 0.006, z: cz + off, sx: 0.024, sy: 0.010, sz: 0.016 });
}
}
function addHallSensor(cx, cz) {
var sz = 0.135;
var hh = 0.036;
var body = enableShadows(new THREE.Mesh(
createSlabGeo(sz, hh, sz, 0.010, PCB_Y1 + 0.003, { bevelSize: 0.003, bevelThickness: 0.003 }),
MAT.darkBody
));
body.position.set(cx, 0, cz);
group.add(body);
group.add(makeBox(0.072, 0.008, 0.072, MAT.steelMid, cx, PCB_Y1 + hh + 0.005, cz));
pin1Dots.push({ x: cx - 0.044, y: PCB_Y1 + hh + 0.005, z: cz - 0.044, sx: 0.012, sy: 0.004, sz: 0.012 });
for (var lp = -1; lp <= 1; lp++) {
qfnLeads.push({ x: cx + lp * 0.036, y: PCB_Y1 + 0.005, z: cz - 0.074, sx: 0.014, sy: 0.008, sz: 0.018 });
qfnLeads.push({ x: cx + lp * 0.036, y: PCB_Y1 + 0.005, z: cz + 0.074, sx: 0.014, sy: 0.008, sz: 0.018 });
}
cuTraces.push({ x: cx, y: PCB_Y1 + 0.002, z: cz - 0.105, sx: 0.21, sy: 0.004, sz: 0.012 });
cuTraces.push({ x: cx, y: PCB_Y1 + 0.002, z: cz + 0.105, sx: 0.21, sy: 0.004, sz: 0.012 });
cuTraces.push({ x: cx - 0.105, y: PCB_Y1 + 0.002, z: cz, sx: 0.012, sy: 0.004, sz: 0.22 });
cuTraces.push({ x: cx + 0.105, y: PCB_Y1 + 0.002, z: cz, sx: 0.012, sy: 0.004, sz: 0.22 });
}
function pushSMD(x, z, len, wid, h, isCap, alongX) {
var yb = PCB_Y1 + 0.003 + h * 0.5;
var capL = len * 0.24;
var midL = len - capL * 2;
if (alongX) {
(isCap ? smdCaps : smdRes).push({ x: x, y: yb, z: z, sx: midL, sy: h, sz: wid });
smdEnds.push({ x: x - (midL + capL) * 0.5, y: yb, z: z, sx: capL, sy: h * 1.04, sz: wid * 1.05 });
smdEnds.push({ x: x + (midL + capL) * 0.5, y: yb, z: z, sx: capL, sy: h * 1.04, sz: wid * 1.05 });
} else {
(isCap ? smdCaps : smdRes).push({ x: x, y: yb, z: z, sx: wid, sy: h, sz: midL });
smdEnds.push({ x: x, y: yb, z: z - (midL + capL) * 0.5, sx: wid * 1.05, sy: h * 1.04, sz: capL });
smdEnds.push({ x: x, y: yb, z: z + (midL + capL) * 0.5, sx: wid * 1.05, sy: h * 1.04, sz: capL });
}
}
addHallSensor(-1.26, -0.34);
addHallSensor(-1.26,  0.34);
addHallSensor( 0.52,  0.00);
addDriverIC(-0.56, -0.20, 0.34, 0.054, 7);
addDriverIC( 0.02,  0.24, 0.28, 0.050, 6);
addDriverIC( 1.02, -0.24, 0.22, 0.044, 5);
for (var t = -2; t <= 2; t++) {
cuTraces.push({ x: -0.92, y: PCB_Y1 + 0.002, z: -0.20 + t * 0.028, sx: 0.42, sy: 0.004, sz: 0.011 });
cuTraces.push({ x:  0.54, y: PCB_Y1 + 0.002, z: -0.24 + t * 0.026, sx: 0.68, sy: 0.004, sz: 0.011 });
cuTraces.push({ x: -0.26, y: PCB_Y1 + 0.002, z:  0.24 + t * 0.026, sx: 0.32, sy: 0.004, sz: 0.011 });
cuTraces.push({ x:  0.26, y: PCB_Y1 + 0.002, z:  0.00 + t * 0.024, sx: 0.28, sy: 0.004, sz: 0.011 });
}
cuTraces.push({ x: -0.10, y: PCB_Y1 + 0.002, z: -0.54, sx: 2.52, sy: 0.004, sz: 0.020 });
cuTraces.push({ x: -0.10, y: PCB_Y1 + 0.002, z:  0.54, sx: 2.52, sy: 0.004, sz: 0.020 });
cuTraces.push({ x: -1.26, y: PCB_Y1 + 0.002, z:  0.00, sx: 0.018, sy: 0.004, sz: 0.48 });
cuTraces.push({ x:  0.52, y: PCB_Y1 + 0.002, z: -0.34, sx: 0.016, sy: 0.004, sz: 0.36 });
cuTraces.push({ x:  0.52, y: PCB_Y1 + 0.002, z:  0.30, sx: 0.016, sy: 0.004, sz: 0.38 });
for (var c1 = -3; c1 <= 3; c1++) {
pushSMD(-0.56 + c1 * 0.072, 0.08, 0.042, 0.082, 0.032, c1 % 2 === 0, false);
pushSMD(-0.56 + c1 * 0.072, -0.45, 0.042, 0.078, 0.030, true, false);
}
for (var c2 = -2; c2 <= 2; c2++) {
pushSMD(0.02 + c2 * 0.074, -0.02, 0.042, 0.078, 0.030, true, false);
pushSMD(1.02 + c2 * 0.068,  0.02, 0.040, 0.072, 0.028, c2 !== 0, false);
pushSMD(-0.96, -0.46 + (c2 + 2) * 0.068, 0.076, 0.038, 0.026, c2 % 2 === 0, true);
}
for (var c3 = -1; c3 <= 1; c3++) {
pushSMD(-1.46, c3 * 0.14, 0.078, 0.042, 0.030, true, true);
pushSMD( 0.80, -0.46 + (c3 + 1) * 0.074, 0.072, 0.038, 0.026, c3 === 0, true);
}
group.add(makeBox(0.66, 0.048, 0.14, MAT.darkBody, 0.79, PCB_Y1 + 0.024, 0.45));
group.add(makeBox(0.58, 0.020, 0.046, MAT.carriage, 0.79, PCB_Y1 + 0.044, 0.45));
var btbPins = [];
for (var bp = 0; bp < 16; bp++) {
var bx = 0.50 + bp * 0.0385;
btbPins.push({ x: bx, y: PCB_Y1 + 0.030, z: 0.378, sx: 0.014, sy: 0.032, sz: 0.024 });
btbPins.push({ x: bx, y: PCB_Y1 + 0.030, z: 0.522, sx: 0.014, sy: 0.032, sz: 0.024 });
}
group.add(buildInstanced(GEO_BOX, MAT.beigeMetal, btbPins));
var goldPads = [];
var viaCoords = [
[-1.48, -0.54], [-1.48, 0.54], [1.26, -0.54], [1.26, 0.54],
[-0.12, -0.54], [-0.12, 0.54]
];
for (var vi = 0; vi < viaCoords.length; vi++) {
goldPads.push({ x: viaCoords[vi][0], y: PCB_Y1 + 0.003, z: viaCoords[vi][1], sx: 0.046, sy: 0.006, sz: 0.046 });
}
for (var cs = -1; cs <= 1; cs += 2) {
goldPads.push({ x: -1.36, y: PCB_Y1 + 0.003, z: cs * 0.54, sx: 0.034, sy: 0.006, sz: 0.034 });
goldPads.push({ x: -1.16, y: PCB_Y1 + 0.003, z: cs * 0.54, sx: 0.034, sy: 0.006, sz: 0.034 });
goldPads.push({ x:  0.30, y: PCB_Y1 + 0.003, z: cs * 0.54, sx: 0.034, sy: 0.006, sz: 0.034 });
goldPads.push({ x:  0.74, y: PCB_Y1 + 0.003, z: cs * 0.54, sx: 0.034, sy: 0.006, sz: 0.034 });
}
var edgeFingers = [];
for (var ef = -7; ef <= 7; ef++) {
edgeFingers.push({ x: 1.32, y: PCB_Y1 + 0.003, z: ef * 0.056, sx: 0.068, sy: 0.005, sz: 0.026 });
}
for (var ux = -2; ux <= 2; ux++) {
cuTraces.push({ x: pcbCx + ux * 0.52, y: PCB_Y0 - 0.002, z: 0, sx: 0.36, sy: 0.004, sz: 0.86 });
}
group.add(buildInstanced(GEO_BOX, MAT.silver, qfnLeads));
group.add(buildInstanced(GEO_CYL, MAT.beigeMetal, pin1Dots.concat(goldPads)));
group.add(buildInstanced(GEO_BOX, MAT.copper, cuTraces));
group.add(buildInstanced(GEO_BOX, MAT.beigeMatte, smdCaps));
group.add(buildInstanced(GEO_BOX, MAT.darkBody, smdRes));
group.add(buildInstanced(GEO_BOX, MAT.silver, smdEnds));
group.add(buildInstanced(GEO_BOX, MAT.beigeMetal, edgeFingers));
return group;
}
function buildSensorBoard() {
var group = new THREE.Group();
group.name = 'CMOS_Image_Sensor_Board';
var pcbX = 1.595; // spans x in [1.56, 1.63]
var pcbBoard = enableShadows(new THREE.Mesh(
createVerticalXSlabGeo(0.068, 1.08, 1.08, 0.05, pcbX, { bevelSize: 0.004, bevelThickness: 0.004 }),
MAT.pcbMask
));
pcbBoard.position.y = OPT_Y;
group.add(pcbBoard);
var pcbCore = enableShadows(new THREE.Mesh(
createVerticalXSlabGeo(0.026, 1.084, 1.084, 0.05, pcbX, { curveSegments: 6 }),
MAT.beigeMatte
));
pcbCore.position.y = OPT_Y;
group.add(pcbCore);
var carrier = enableShadows(new THREE.Mesh(
createVerticalXSlabGeo(0.064, 0.56, 0.66, 0.03, 1.528, {
bevelSize: 0.004,
bevelThickness: 0.004,
holes: [{ cy: 0, cz: 0, w: 0.52, h: 0.42, r: 0.015 }]
}),
MAT.carriage
));
carrier.position.y = OPT_Y;
group.add(carrier);
group.add(makeBox(0.022, 0.44, 0.54, MAT.steelMid, 1.545, OPT_Y, 0));
group.add(makeBox(0.026, 0.35, 0.46, MAT.siliconDie, 1.515, OPT_Y, 0));
group.add(makeBox(0.006, 0.29, 0.40, MAT.slateMid, 1.500, OPT_Y, 0));
var wirePads = [];
for (var wp = -6; wp <= 6; wp++) {
var wz = wp * 0.032;
wirePads.push({ x: 1.502, y: OPT_Y + 0.162, z: wz, sx: 0.008, sy: 0.014, sz: 0.016 });
wirePads.push({ x: 1.502, y: OPT_Y - 0.162, z: wz, sx: 0.008, sy: 0.014, sz: 0.016 });
}
for (var wv = -4; wv <= 4; wv++) {
var wy = OPT_Y + wv * 0.032;
wirePads.push({ x: 1.502, y: wy, z: -0.218, sx: 0.008, sy: 0.016, sz: 0.014 });
wirePads.push({ x: 1.502, y: wy, z:  0.218, sx: 0.008, sy: 0.016, sz: 0.014 });
}
group.add(buildInstanced(GEO_BOX, MAT.beigeMetal, wirePads));
var sensorCaps = [];
var sensorEnds = [];
var sensorTraces = [];
var sensorGold = [];
for (var sc = -4; sc <= 4; sc++) {
var cz = sc * 0.088;
sensorCaps.push({ x: 1.546, y: OPT_Y + 0.38, z: cz, sx: 0.026, sy: 0.044, sz: 0.036 });
sensorEnds.push({ x: 1.546, y: OPT_Y + 0.38, z: cz - 0.024, sx: 0.028, sy: 0.046, sz: 0.014 });
sensorEnds.push({ x: 1.546, y: OPT_Y + 0.38, z: cz + 0.024, sx: 0.028, sy: 0.046, sz: 0.014 });
sensorTraces.push({ x: 1.558, y: OPT_Y + 0.33, z: cz, sx: 0.004, sy: 0.07, sz: 0.012 });
sensorCaps.push({ x: 1.546, y: OPT_Y - 0.36, z: cz, sx: 0.026, sy: 0.044, sz: 0.036 });
sensorEnds.push({ x: 1.546, y: OPT_Y - 0.36, z: cz - 0.024, sx: 0.028, sy: 0.046, sz: 0.014 });
sensorEnds.push({ x: 1.546, y: OPT_Y - 0.36, z: cz + 0.024, sx: 0.028, sy: 0.046, sz: 0.014 });
sensorTraces.push({ x: 1.558, y: OPT_Y - 0.31, z: cz, sx: 0.004, sy: 0.07, sz: 0.012 });
}
for (var bf = -6; bf <= 6; bf++) {
sensorGold.push({ x: 1.556, y: OPT_Y - 0.49, z: bf * 0.056, sx: 0.008, sy: 0.058, sz: 0.026 });
}
var cornerVias = [
{ x: 1.556, y: OPT_Y + 0.45, z: -0.45, sx: 0.044, sy: 0.008, sz: 0.044, rz: Math.PI * 0.5 },
{ x: 1.556, y: OPT_Y + 0.45, z:  0.45, sx: 0.044, sy: 0.008, sz: 0.044, rz: Math.PI * 0.5 },
{ x: 1.556, y: OPT_Y - 0.45, z: -0.45, sx: 0.044, sy: 0.008, sz: 0.044, rz: Math.PI * 0.5 },
{ x: 1.556, y: OPT_Y - 0.45, z:  0.45, sx: 0.044, sy: 0.008, sz: 0.044, rz: Math.PI * 0.5 }
];
group.add(buildInstanced(GEO_BOX, MAT.beigeMatte, sensorCaps));
group.add(buildInstanced(GEO_BOX, MAT.silver, sensorEnds));
group.add(buildInstanced(GEO_BOX, MAT.copper, sensorTraces));
group.add(buildInstanced(GEO_BOX, MAT.beigeMetal, sensorGold));
group.add(buildInstanced(GEO_CYL, MAT.beigeMetal, cornerVias));
group.add(makeBox(0.022, 0.16, 0.22, MAT.darkBody, 1.635, OPT_Y + 0.16, -0.18));
group.add(makeBox(0.022, 0.14, 0.18, MAT.darkBody, 1.635, OPT_Y - 0.18,  0.18));
var irFilterSub = new THREE.Group();
irFilterSub.name = 'IR_Cut_Optical_Filter';
var irBezel = enableShadows(new THREE.Mesh(
createVerticalXSlabGeo(0.044, 0.52, 0.62, 0.028, 1.425, {
bevelSize: 0.004,
bevelThickness: 0.004,
holes: [{ cy: 0, cz: 0, w: 0.49, h: 0.39, r: 0.012 }]
}),
MAT.darkBody
));
irBezel.position.y = OPT_Y;
irFilterSub.add(irBezel);
irFilterSub.add(makeBox(0.016, 0.40, 0.50, MAT.glassIR, 1.425, OPT_Y, 0));
group.add(irFilterSub);
var stiffenerSub = new THREE.Group();
stiffenerSub.name = 'Rear_Thermal_Stiffener';
var plate = enableShadows(new THREE.Mesh(
createVerticalXSlabGeo(0.030, 1.02, 1.02, 0.044, 1.665, {
bevelSize: 0.004,
bevelThickness: 0.004,
holes: [
{ circle: true, cy:  0.42, cz: -0.42, r: 0.036 },
{ circle: true, cy:  0.42, cz:  0.42, r: 0.036 },
{ circle: true, cy: -0.42, cz: -0.42, r: 0.036 },
{ circle: true, cy: -0.42, cz:  0.42, r: 0.036 }
]
}),
MAT.steelLight
));
plate.position.y = OPT_Y;
stiffenerSub.add(plate);
var sRibs = [];
for (var sr = -3; sr <= 3; sr++) {
sRibs.push({ x: 1.682, y: OPT_Y + sr * 0.11, z: 0, sx: 0.010, sy: 0.034, sz: 0.72 });
}
stiffenerSub.add(buildInstanced(GEO_BOX, MAT.steelMid, sRibs));
group.add(stiffenerSub);
group.userData.onExplode = function (t) {
var u = Number(t);
if (!isFinite(u) || u < 0) u = 0;
if (u > 1.15) u = 1.15;
irFilterSub.position.x = -0.24 * u;
stiffenerSub.position.x = 0.18 * u;
};
return group;
}
var parts = [];
parts.push({ id: 'prism', obj: buildPrism(), ex: [-1.25, 0.75, 0] });
parts.push({ id: 'fold', obj: buildFoldPrism(), ex: [-0.65, 0.55, 0] });
var teleSpecs = [
{ name: 'Tele_Lens_1_Front',    x: -0.10, rGlass: 0.250, rOuter: 0.308, edge: 0.032, sagF:  0.040, sagB:  0.026, barrelLen: 0.125, brassShim: true,  ex: [-0.20, 0.92, 0] },
{ name: 'Tele_Lens_2_Meniscus', x:  0.26, rGlass: 0.222, rOuter: 0.272, edge: 0.040, sagF:  0.042, sagB: -0.022, barrelLen: 0.110, brassShim: false, ex: [ 0.02, 1.28, 0] },
{ name: 'Tele_Lens_3_Concave',  x:  0.52, rGlass: 0.212, rOuter: 0.262, edge: 0.068, sagF: -0.022, sagB: -0.022, barrelLen: 0.110, brassShim: true,  ex: [ 0.22, 1.02, 0] },
{ name: 'Tele_Lens_4_PlanoCvx', x:  0.78, rGlass: 0.222, rOuter: 0.272, edge: 0.032, sagF:  0.040, sagB:  0.000, barrelLen: 0.110, brassShim: false, ex: [ 0.42, 1.28, 0] },
{ name: 'Tele_Lens_5_Relay',    x:  1.15, rGlass: 0.228, rOuter: 0.282, edge: 0.038, sagF:  0.018, sagB: -0.014, barrelLen: 0.115, brassShim: true, aspheric: true, fieldMask: true, ex: [0.68, 0.82, 0] }
];
for (var li = 0; li < teleSpecs.length; li++) {
parts.push({ id: 'tele', obj: buildTeleLens(teleSpecs[li]), ex: teleSpecs[li].ex });
}
parts.push({ id: 'zoom', obj: buildZoomCarriage(), ex: [0.25,  0.08, 0] });
parts.push({ id: 'zoom', obj: buildZoomRails(),    ex: [0.08, -0.62, 0] });
parts.push({ id: 'ois', obj: buildZoomCoil(-1),       ex: [ 0.15, 0.00, -0.82] });
parts.push({ id: 'ois', obj: buildZoomCoil( 1),       ex: [ 0.15, 0.00,  0.82] });
parts.push({ id: 'ois', obj: buildZoomMagnetYoke(-1), ex: [ 0.15, 0.00, -1.58] });
parts.push({ id: 'ois', obj: buildZoomMagnetYoke( 1), ex: [ 0.15, 0.00,  1.58] });
parts.push({ id: 'ois', obj: buildPrismOisUnit(-1),   ex: [-0.85, 0.18, -1.10] });
parts.push({ id: 'ois', obj: buildPrismOisUnit( 1),   ex: [-0.85, 0.18,  1.10] });
parts.push({ id: 'hall', obj: buildControlHallPcb(), ex: [0.00, -1.38, 0] });
parts.push({ id: 'hall', obj: buildSensorBoard(),    ex: [1.45,  0.00, 0] });
return parts;
};
