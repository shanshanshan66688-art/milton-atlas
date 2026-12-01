window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;
window.GEMINI_MODELS.surgbot = function (THREE) {
'use strict';
var _mat4 = new THREE.Matrix4();
var _pos = new THREE.Vector3();
var _quat = new THREE.Quaternion();
var _euler = new THREE.Euler();
var _scale = new THREE.Vector3();
var _up = new THREE.Vector3(0, 1, 0);
var _dir = new THREE.Vector3();
var _mid = new THREE.Vector3();
var _side = new THREE.Vector3();
var _perp = new THREE.Vector3();
function stdMat(hex, roughness, metalness) {
return new THREE.MeshStandardMaterial({
color: hex,
roughness: roughness,
metalness: metalness
});
}
var MAT = {
housingWhite: stdMat(0xe4e9ef, 0.34, 0.08),
housingLight: stdMat(0xd2dae3, 0.38, 0.12),
housingMid: stdMat(0xb6c1ce, 0.40, 0.18),
housingSlate: stdMat(0x7c8a9b, 0.44, 0.20),
alumBrushed: stdMat(0xc4cdd6, 0.26, 0.78),
alumAnodized: stdMat(0x9ca9b8, 0.30, 0.72),
steelChrome: stdMat(0xd8e0e8, 0.16, 0.88),
titaniumDark: stdMat(0x637080, 0.32, 0.70),
padDark: stdMat(0x4a5564, 0.68, 0.05),
rubberCharcoal: stdMat(0x3a4350, 0.76, 0.04),
wheelTread: stdMat(0x47515e, 0.72, 0.06),
accentTeal: stdMat(0x4aa3b0, 0.32, 0.22),
accentBlue: stdMat(0x4f86c6, 0.30, 0.24),
accentAmber: stdMat(0xd89e45, 0.34, 0.22),
accentGreen: stdMat(0x52b07d, 0.32, 0.20),
accentRed: stdMat(0xd45b5b, 0.34, 0.18),
screenGlass: stdMat(0x364354, 0.14, 0.22),
screenUI: stdMat(0x69b8c9, 0.24, 0.12),
lensOptic: stdMat(0x5da0d6, 0.10, 0.35),
goldContact: stdMat(0xd9b054, 0.22, 0.84),
cableBlue: stdMat(0x5c7d9e, 0.56, 0.08),
cableSlate: stdMat(0x697788, 0.58, 0.08),
cableDark: stdMat(0x495361, 0.62, 0.06)
};
var GEO_BOX = new THREE.BoxGeometry(1, 1, 1);
var GEO_CYL12 = new THREE.CylinderGeometry(1, 1, 1, 12);
var GEO_CYL16 = new THREE.CylinderGeometry(1, 1, 1, 16);
var GEO_SPH10 = new THREE.SphereGeometry(1, 10, 8);
var GEO_BOLT = new THREE.CylinderGeometry(0.0055, 0.0055, 0.006, 8);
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
function makeCyl(rTop, rBot, h, segs, mat, x, y, z) {
var m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, segs || 16), mat);
m.position.set(x || 0, y || 0, z || 0);
return enableShadows(m);
}
function createRoundedRectShape(w, d, r) {
var hw = w * 0.5;
var hd = d * 0.5;
var rr = Math.min(r || 0, hw * 0.45, hd * 0.45);
var shape = new THREE.Shape();
shape.moveTo(-hw + rr, -hd);
shape.lineTo(hw - rr, -hd);
if (rr > 0) shape.quadraticCurveTo(hw, -hd, hw, -hd + rr);
shape.lineTo(hw, hd - rr);
if (rr > 0) shape.quadraticCurveTo(hw, hd, hw - rr, hd);
shape.lineTo(-hw + rr, hd);
if (rr > 0) shape.quadraticCurveTo(-hw, hd, -hw, hd - rr);
shape.lineTo(-hw, -hd + rr);
if (rr > 0) shape.quadraticCurveTo(-hw, -hd, -hw + rr, -hd);
shape.closePath();
return shape;
}
function createRoundedHolePath(cx, cy, w, d, r) {
var hw = w * 0.5;
var hd = d * 0.5;
var rr = Math.min(r || 0, hw * 0.45, hd * 0.45);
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
function createSlabGeo(w, h, d, r, yBottom, opts) {
opts = opts || {};
var bevelSize = opts.bevelSize || 0;
var bevelThickness = opts.bevelThickness || 0;
var bevelEnabled = bevelSize > 0 && bevelThickness > 0 && h > bevelThickness * 2.2;
var innerW = bevelEnabled ? w - bevelSize * 2 : w;
var innerD = bevelEnabled ? d - bevelSize * 2 : d;
var innerR = Math.max(0, (r || 0) - (bevelEnabled ? bevelSize : 0));
var depth = bevelEnabled ? h - bevelThickness * 2 : h;
var shape = createRoundedRectShape(innerW, innerD, innerR);
if (opts.holes && opts.holes.length > 0) {
for (var i = 0; i < opts.holes.length; i++) {
var hl = opts.holes[i];
shape.holes.push(createRoundedHolePath(hl.cx, -hl.cz, hl.w, hl.d, hl.r || 0));
}
}
var geo = new THREE.ExtrudeGeometry(shape, {
depth: depth,
bevelEnabled: bevelEnabled,
bevelThickness: bevelEnabled ? bevelThickness : 0,
bevelSize: bevelEnabled ? bevelSize : 0,
bevelSegments: bevelEnabled ? 2 : 0,
curveSegments: opts.curveSegments || 5
});
geo.rotateX(-Math.PI * 0.5);
geo.translate(0, yBottom + (bevelEnabled ? bevelThickness : 0), 0);
return geo;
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
function makeStrut(a, b, rTop, rBot, segs, mat) {
_dir.subVectors(b, a);
var len = _dir.length();
var m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, len, segs || 14), mat);
_mid.addVectors(a, b).multiplyScalar(0.5);
m.position.copy(_mid);
if (len > 1e-5) {
_dir.divideScalar(len);
m.quaternion.setFromUnitVectors(_up, _dir);
}
return enableShadows(m);
}
function makeBeam(a, b, w, d, mat) {
_dir.subVectors(b, a);
var len = _dir.length();
var m = new THREE.Mesh(new THREE.BoxGeometry(w, len, d), mat);
_mid.addVectors(a, b).multiplyScalar(0.5);
m.position.copy(_mid);
if (len > 1e-5) {
_dir.divideScalar(len);
m.quaternion.setFromUnitVectors(_up, _dir);
}
return enableShadows(m);
}
function addMedicalCasters(group, coords) {
var wheels = [];
var hubs = [];
var forks = [];
var stems = [];
var locks = [];
var wheelR = 0.036;
for (var i = 0; i < coords.length; i++) {
var cx = coords[i][0];
var cz = coords[i][1];
var yaw = coords[i][2] || 0;
var cosY = Math.cos(yaw);
var sinY = Math.sin(yaw);
for (var s = -1; s <= 1; s += 2) {
var ox = s * 0.017;
wheels.push({
x: cx + ox * cosY, y: wheelR, z: cz - ox * sinY,
rx: 0, ry: yaw, rz: Math.PI * 0.5,
sx: wheelR, sy: 0.015, sz: wheelR
});
hubs.push({
x: cx + ox * cosY, y: wheelR, z: cz - ox * sinY,
rx: 0, ry: yaw, rz: Math.PI * 0.5,
sx: wheelR * 0.52, sy: 0.018, sz: wheelR * 0.52
});
}
forks.push({ x: cx, y: 0.056, z: cz, ry: yaw, sx: 0.030, sy: 0.044, sz: 0.056 });
stems.push({ x: cx, y: 0.086, z: cz, sx: 0.022, sy: 0.022, sz: 0.022 });
locks.push({
x: cx - sinY * 0.034, y: 0.058, z: cz - cosY * 0.034,
ry: yaw, sx: 0.026, sy: 0.008, sz: 0.022
});
}
group.add(buildInstanced(GEO_CYL16, MAT.wheelTread, wheels));
group.add(buildInstanced(GEO_CYL12, MAT.alumBrushed, hubs));
group.add(buildInstanced(GEO_BOX, MAT.housingMid, forks));
group.add(buildInstanced(GEO_CYL12, MAT.titaniumDark, stems));
group.add(buildInstanced(GEO_BOX, MAT.accentTeal, locks));
}
var Y_FLOOR = -1.05;
var CONSOLE_X = -1.32;
var CONSOLE_Z = 0.08;
var CONSOLE_RY = 0.22;
var CART_X = 0.00;
var CART_Z = -0.22;
var VISION_X = 1.32;
var VISION_Z = -0.04;
var VISION_RY = -0.20;
var ARM_SPECS = [
{
name: 'Arm_0_FarLeft',
dock: new THREE.Vector3(-0.46, 1.72, 0.24),
shoulder: new THREE.Vector3(-0.46, 1.56, 0.24),
elbow: new THREE.Vector3(-0.62, 1.36, 0.42),
wrist: new THREE.Vector3(-0.40, 1.04, 0.64),
target: new THREE.Vector3(-0.08, 0.52, 0.76),
accent: MAT.accentTeal,
exArm: [-0.72, 0.14, 0.18],
toolKind: 'forceps',
exTool: [-1.06, -0.22, 0.88]
},
{
name: 'Arm_1_InnerLeft',
dock: new THREE.Vector3(-0.16, 1.72, 0.24),
shoulder: new THREE.Vector3(-0.16, 1.57, 0.24),
elbow: new THREE.Vector3(-0.27, 1.48, 0.48),
wrist: new THREE.Vector3(-0.14, 1.13, 0.71),
target: new THREE.Vector3(-0.03, 0.48, 0.80),
accent: MAT.accentBlue,
exArm: [-0.25, 0.36, 0.26],
toolKind: 'scissors',
exTool: [-0.42, -0.02, 1.04]
},
{
name: 'Arm_2_InnerRight_Scope',
dock: new THREE.Vector3(0.16, 1.72, 0.24),
shoulder: new THREE.Vector3(0.16, 1.57, 0.24),
elbow: new THREE.Vector3(0.27, 1.48, 0.48),
wrist: new THREE.Vector3(0.14, 1.13, 0.71),
target: new THREE.Vector3(0.03, 0.55, 0.75),
accent: MAT.accentGreen,
exArm: [0.25, 0.36, 0.26],
toolKind: 'scope',
exTool: [0.42, -0.02, 1.04]
},
{
name: 'Arm_3_FarRight',
dock: new THREE.Vector3(0.46, 1.72, 0.24),
shoulder: new THREE.Vector3(0.46, 1.56, 0.24),
elbow: new THREE.Vector3(0.62, 1.36, 0.42),
wrist: new THREE.Vector3(0.40, 1.04, 0.64),
target: new THREE.Vector3(0.08, 0.50, 0.78),
accent: MAT.accentAmber,
exArm: [0.72, 0.14, 0.18],
toolKind: 'driver',
exTool: [1.06, -0.22, 0.88]
}
];
function computeToolFrame(spec) {
var axis = new THREE.Vector3().subVectors(spec.target, spec.wrist).normalize();
var refUp = new THREE.Vector3(0, 1, -0.35).normalize();
var right = new THREE.Vector3().crossVectors(refUp, axis).normalize();
var railOut = new THREE.Vector3().crossVectors(axis, right).normalize();
if (railOut.y < 0) {
railOut.negate();
right.negate();
}
var m = new THREE.Matrix4().makeBasis(right, axis, railOut);
var quat = new THREE.Quaternion().setFromRotationMatrix(m);
return { axis: axis, right: right, railOut: railOut, quat: quat };
}
function buildConsole() {
var group = new THREE.Group();
group.name = 'Surgeon_Console';
group.position.set(CONSOLE_X, Y_FLOOR, CONSOLE_Z);
group.rotation.y = CONSOLE_RY;
addMedicalCasters(group, [
[-0.33, -0.32, 0.2],
[ 0.33, -0.32, -0.2],
[-0.33,  0.26, 0.1],
[ 0.33,  0.26, -0.1]
]);
group.add(enableShadows(new THREE.Mesh(
createSlabGeo(0.78, 0.125, 0.42, 0.05, 0.095, { bevelSize: 0.012, bevelThickness: 0.010 }),
MAT.housingLight
)));
group.children[group.children.length - 1].position.z = -0.18;
for (var s = -1; s <= 1; s += 2) {
var leg = enableShadows(new THREE.Mesh(
createSlabGeo(0.14, 0.115, 0.38, 0.03, 0.095, { bevelSize: 0.010, bevelThickness: 0.008 }),
MAT.housingLight
));
leg.position.set(s * 0.32, 0, 0.16);
group.add(leg);
group.add(makeBox(0.018, 0.038, 0.68, MAT.rubberCharcoal, s * 0.395, 0.135, -0.02));
}
var pedalDeck = makeBox(0.48, 0.024, 0.30, MAT.alumAnodized, 0, 0.128, 0.14);
pedalDeck.rotation.x = 0.16;
group.add(pedalDeck);
group.add(makeBox(0.48, 0.018, 0.035, MAT.padDark, 0, 0.108, 0.295));
var pedalConfigs = [
{ x: -0.175, w: 0.068, mat: MAT.housingMid, cap: MAT.accentTeal },
{ x: -0.095, w: 0.068, mat: MAT.housingMid, cap: MAT.accentGreen },
{ x:  0.015, w: 0.062, mat: MAT.housingSlate, cap: MAT.alumBrushed },
{ x:  0.098, w: 0.068, mat: MAT.housingMid, cap: MAT.accentBlue },
{ x:  0.178, w: 0.068, mat: MAT.housingMid, cap: MAT.accentAmber }
];
for (var pi = 0; pi < pedalConfigs.length; pi++) {
var pc = pedalConfigs[pi];
var pBody = makeBox(pc.w, 0.034, 0.17, pc.mat, pc.x, 0.162, 0.135);
pBody.rotation.x = 0.24;
group.add(pBody);
var pCap = makeBox(pc.w * 0.86, 0.012, 0.055, pc.cap, pc.x, 0.184, 0.095);
pCap.rotation.x = 0.24;
group.add(pCap);
}
for (s = -1; s <= 1; s += 2) {
group.add(makeBox(0.018, 0.065, 0.28, MAT.titaniumDark, s * 0.238, 0.165, 0.14));
}
var rearBody = enableShadows(new THREE.Mesh(
createSlabGeo(0.64, 0.96, 0.26, 0.04, 0.22, { bevelSize: 0.014, bevelThickness: 0.012 }),
MAT.housingWhite
));
rearBody.position.z = -0.24;
group.add(rearBody);
for (s = -1; s <= 1; s += 2) {
var col = enableShadows(new THREE.Mesh(
createSlabGeo(0.10, 1.12, 0.24, 0.03, 0.21, { bevelSize: 0.008, bevelThickness: 0.008 }),
MAT.housingLight
));
col.position.set(s * 0.34, 0, -0.14);
group.add(col);
group.add(makeBox(0.016, 1.02, 0.045, MAT.alumBrushed, s * 0.392, 0.78, -0.12));
group.add(makeBox(0.008, 0.42, 0.014, MAT.accentTeal, s * 0.396, 0.96, -0.05));
}
var louvers = [];
for (var lv = 0; lv < 9; lv++) {
louvers.push({ x: 0, y: 0.34 + lv * 0.042, z: -0.372, sx: 0.42, sy: 0.014, sz: 0.012 });
}
group.add(buildInstanced(GEO_BOX, MAT.titaniumDark, louvers));
group.add(makeBox(0.24, 0.11, 0.016, MAT.titaniumDark, 0, 0.17, -0.392));
var rearPorts = [
{ x: -0.07, y: 0.17, z: -0.405, rx: Math.PI * 0.5, sx: 0.020, sy: 0.018, sz: 0.020 },
{ x:  0.00, y: 0.17, z: -0.405, rx: Math.PI * 0.5, sx: 0.020, sy: 0.018, sz: 0.020 },
{ x:  0.07, y: 0.17, z: -0.405, rx: Math.PI * 0.5, sx: 0.016, sy: 0.016, sz: 0.016 }
];
group.add(buildInstanced(GEO_CYL12, MAT.alumBrushed, rearPorts));
group.add(makeBox(0.58, 0.36, 0.024, MAT.housingSlate, 0, 1.08, -0.12));
for (s = -1; s <= 1; s += 2) {
var sock = makeCyl(0.052, 0.056, 0.022, 16, MAT.alumBrushed, s * 0.20, 1.08, -0.11);
sock.rotation.x = Math.PI * 0.5;
group.add(sock);
}
for (s = -1; s <= 1; s += 2) {
group.add(makeBox(0.065, 0.055, 0.38, MAT.alumAnodized, s * 0.34, 0.87, 0.08));
}
var armBase = enableShadows(new THREE.Mesh(
createSlabGeo(0.76, 0.026, 0.13, 0.03, 0.878, { bevelSize: 0.005, bevelThickness: 0.004 }),
MAT.housingMid
));
armBase.position.z = 0.265;
group.add(armBase);
var armPad = enableShadows(new THREE.Mesh(
createSlabGeo(0.56, 0.028, 0.115, 0.035, 0.904, { bevelSize: 0.008, bevelThickness: 0.008 }),
MAT.padDark
));
armPad.position.z = 0.265;
group.add(armPad);
group.add(makeBox(0.085, 0.016, 0.095, MAT.screenGlass, 0.335, 0.912, 0.265));
group.add(makeCyl(0.016, 0.018, 0.018, 12, MAT.accentRed, -0.335, 0.915, 0.265));
group.add(makeBox(0.052, 0.012, 0.042, MAT.accentTeal, -0.335, 0.909, 0.22));
var visorGrp = new THREE.Group();
visorGrp.position.set(0, 1.44, -0.02);
visorGrp.rotation.x = 0.14;
group.add(visorGrp);
var hoodOuter = enableShadows(new THREE.Mesh(
createSlabGeo(0.66, 0.30, 0.44, 0.06, -0.15, { bevelSize: 0.018, bevelThickness: 0.016 }),
MAT.housingWhite
));
visorGrp.add(hoodOuter);
var hoodCap = enableShadows(new THREE.Mesh(
createSlabGeo(0.54, 0.048, 0.34, 0.05, 0.145, { bevelSize: 0.010, bevelThickness: 0.008 }),
MAT.housingLight
));
hoodCap.position.z = -0.02;
visorGrp.add(hoodCap);
visorGrp.add(makeBox(0.46, 0.20, 0.045, MAT.rubberCharcoal, 0, -0.01, 0.205));
for (s = -1; s <= 1; s += 2) {
var eyeTube = makeCyl(0.036, 0.042, 0.075, 16, MAT.titaniumDark, s * 0.062, -0.01, 0.235);
eyeTube.rotation.x = Math.PI * 0.5;
visorGrp.add(eyeTube);
var eyeCup = enableShadows(new THREE.Mesh(
new THREE.TorusGeometry(0.035, 0.011, 10, 18),
MAT.padDark
));
eyeCup.position.set(s * 0.062, -0.01, 0.272);
visorGrp.add(eyeCup);
var lens = makeCyl(0.026, 0.026, 0.012, 16, MAT.lensOptic, s * 0.062, -0.01, 0.252);
lens.rotation.x = Math.PI * 0.5;
visorGrp.add(lens);
}
visorGrp.add(makeBox(0.24, 0.036, 0.055, MAT.padDark, 0, 0.088, 0.242));
for (s = -1; s <= 1; s += 2) {
var wing = makeBox(0.026, 0.22, 0.11, MAT.housingMid, s * 0.255, -0.01, 0.235);
wing.rotation.y = -s * 0.22;
visorGrp.add(wing);
var knob = makeCyl(0.024, 0.024, 0.028, 14, MAT.alumBrushed, s * 0.34, -0.02, 0.02);
knob.rotation.z = Math.PI * 0.5;
visorGrp.add(knob);
}
return group;
}
function buildMasterController(side) {
var group = new THREE.Group();
group.name = side < 0 ? 'Master_Controller_Left' : 'Master_Controller_Right';
group.position.set(CONSOLE_X, Y_FLOOR, CONSOLE_Z);
group.rotation.y = CONSOLE_RY;
var pBase = new THREE.Vector3(side * 0.20, 1.08, -0.095);
var pElbow = new THREE.Vector3(side * 0.225, 1.055, 0.015);
var pWrist = new THREE.Vector3(side * 0.148, 1.005, 0.115);
var mountDrum = makeCyl(0.036, 0.040, 0.036, 16, MAT.alumAnodized, pBase.x, pBase.y, pBase.z);
mountDrum.rotation.x = Math.PI * 0.5;
group.add(mountDrum);
var statusRing = makeCyl(0.038, 0.038, 0.008, 16, MAT.accentTeal, pBase.x, pBase.y, pBase.z + 0.016);
statusRing.rotation.x = Math.PI * 0.5;
group.add(statusRing);
group.add(makeBeam(pBase, pElbow, 0.028, 0.030, MAT.housingLight));
group.add(makeStrut(
new THREE.Vector3(pBase.x, pBase.y + 0.020, pBase.z),
new THREE.Vector3(pElbow.x, pElbow.y + 0.020, pElbow.z),
0.005, 0.005, 8, MAT.steelChrome
));
var elbowDrum = makeCyl(0.024, 0.024, 0.044, 14, MAT.alumBrushed, pElbow.x, pElbow.y, pElbow.z);
group.add(elbowDrum);
var elbowCap = makeCyl(0.016, 0.016, 0.048, 12, MAT.titaniumDark, pElbow.x, pElbow.y, pElbow.z);
group.add(elbowCap);
group.add(makeBeam(pElbow, pWrist, 0.022, 0.024, MAT.housingWhite));
group.add(makeStrut(
new THREE.Vector3(pElbow.x + side * 0.012, pElbow.y - 0.014, pElbow.z),
new THREE.Vector3(pWrist.x + side * 0.012, pWrist.y - 0.014, pWrist.z),
0.0045, 0.0045, 8, MAT.alumAnodized
));
var wristGrp = new THREE.Group();
wristGrp.position.copy(pWrist);
wristGrp.rotation.set(0.25, -side * 0.32, side * 0.15);
group.add(wristGrp);
var yokeOuter = enableShadows(new THREE.Mesh(
new THREE.TorusGeometry(0.034, 0.0055, 8, 20, Math.PI * 1.45),
MAT.alumBrushed
));
yokeOuter.rotation.z = -Math.PI * 0.22;
wristGrp.add(yokeOuter);
var yokeInner = enableShadows(new THREE.Mesh(
new THREE.TorusGeometry(0.024, 0.0045, 8, 18),
MAT.titaniumDark
));
yokeInner.rotation.y = Math.PI * 0.5;
wristGrp.add(yokeInner);
var gripShaft = makeCyl(0.007, 0.008, 0.056, 12, MAT.steelChrome, 0, 0, 0.028);
gripShaft.rotation.x = Math.PI * 0.5;
wristGrp.add(gripShaft);
var pinchTop = new THREE.Group();
pinchTop.position.set(0, 0.008, 0.048);
wristGrp.add(pinchTop);
pinchTop.add(makeBox(0.012, 0.005, 0.038, MAT.alumBrushed, 0, 0.004, 0.018));
var ringTop = enableShadows(new THREE.Mesh(
new THREE.TorusGeometry(0.0145, 0.0036, 8, 18),
MAT.accentTeal
));
ringTop.position.set(0, 0.016, 0.032);
ringTop.rotation.y = Math.PI * 0.5;
pinchTop.add(ringTop);
var pinchBot = new THREE.Group();
pinchBot.position.set(0, -0.008, 0.048);
wristGrp.add(pinchBot);
pinchBot.add(makeBox(0.012, 0.005, 0.038, MAT.alumBrushed, 0, -0.004, 0.018));
var ringBot = enableShadows(new THREE.Mesh(
new THREE.TorusGeometry(0.0145, 0.0036, 8, 18),
MAT.accentTeal
));
ringBot.position.set(0, -0.016, 0.032);
ringBot.rotation.y = Math.PI * 0.5;
pinchBot.add(ringBot);
group.userData.onExplode = function (t) {
var u = Number(t);
if (!isFinite(u) || u < 0) u = 0;
if (u > 1.15) u = 1.15;
pinchTop.rotation.x = -0.10 - 0.28 * u;
pinchBot.rotation.x =  0.10 + 0.28 * u;
};
group.userData.onExplode(0);
return group;
}
function buildPatientCart() {
var group = new THREE.Group();
group.name = 'Patient_Side_Cart';
group.position.set(CART_X, Y_FLOOR, CART_Z);
addMedicalCasters(group, [
[-0.36, -0.34,  0.15],
[ 0.36, -0.34, -0.15],
[-0.36,  0.34, -0.10],
[ 0.36,  0.34,  0.10]
]);
var baseRear = enableShadows(new THREE.Mesh(
createSlabGeo(0.86, 0.145, 0.44, 0.06, 0.095, { bevelSize: 0.014, bevelThickness: 0.012 }),
MAT.housingLight
));
baseRear.position.z = -0.18;
group.add(baseRear);
for (var s = -1; s <= 1; s += 2) {
var outrigger = enableShadows(new THREE.Mesh(
createSlabGeo(0.16, 0.125, 0.44, 0.04, 0.095, { bevelSize: 0.010, bevelThickness: 0.010 }),
MAT.housingLight
));
outrigger.position.set(s * 0.35, 0, 0.20);
group.add(outrigger);
group.add(makeBox(0.17, 0.036, 0.026, MAT.rubberCharcoal, s * 0.35, 0.135, 0.42));
group.add(makeCyl(0.030, 0.036, 0.075, 14, MAT.titaniumDark, s * 0.24, 0.065, -0.28));
group.add(makeCyl(0.040, 0.040, 0.018, 14, MAT.rubberCharcoal, s * 0.24, 0.022, -0.28));
}
group.add(makeBox(0.84, 0.018, 0.014, MAT.accentTeal, 0, 0.21, -0.402));
group.add(makeBox(0.28, 0.095, 0.018, MAT.titaniumDark, 0, 0.165, -0.405));
var cartPorts = [
{ x: -0.075, y: 0.165, z: -0.418, rx: Math.PI * 0.5, sx: 0.022, sy: 0.018, sz: 0.022 },
{ x:  0.000, y: 0.165, z: -0.418, rx: Math.PI * 0.5, sx: 0.022, sy: 0.018, sz: 0.022 },
{ x:  0.075, y: 0.165, z: -0.418, rx: Math.PI * 0.5, sx: 0.018, sy: 0.018, sz: 0.018 }
];
group.add(buildInstanced(GEO_CYL12, MAT.alumBrushed, cartPorts));
for (s = -1; s <= 1; s += 2) {
var hPost = makeCyl(0.012, 0.012, 0.18, 10, MAT.alumBrushed, s * 0.22, 0.94, -0.34);
hPost.rotation.x = -0.35;
group.add(hPost);
}
var pushBar = makeCyl(0.014, 0.014, 0.48, 12, MAT.padDark, 0, 1.01, -0.40);
pushBar.rotation.z = Math.PI * 0.5;
group.add(pushBar);
var colLower = enableShadows(new THREE.Mesh(
createSlabGeo(0.32, 0.86, 0.30, 0.045, 0.24, { bevelSize: 0.010, bevelThickness: 0.010 }),
MAT.housingWhite
));
colLower.position.z = -0.16;
group.add(colLower);
var colUpper = enableShadows(new THREE.Mesh(
createSlabGeo(0.24, 0.66, 0.24, 0.035, 1.08, { bevelSize: 0.008, bevelThickness: 0.008 }),
MAT.housingLight
));
colUpper.position.z = -0.16;
group.add(colUpper);
var colCollar = enableShadows(new THREE.Mesh(
createSlabGeo(0.34, 0.042, 0.32, 0.05, 1.08, { bevelSize: 0.006, bevelThickness: 0.006 }),
MAT.alumAnodized
));
colCollar.position.z = -0.16;
group.add(colCollar);
for (s = -1; s <= 1; s += 2) {
group.add(makeBox(0.022, 1.40, 0.018, MAT.steelChrome, s * 0.075, 0.98, -0.008));
group.add(makeBox(0.010, 0.72, 0.038, MAT.alumBrushed, s * 0.162, 0.66, -0.16));
}
group.add(makeBox(0.18, 0.12, 0.022, MAT.housingMid, 0, 0.96, -0.312));
group.add(makeBox(0.145, 0.088, 0.008, MAT.screenGlass, 0, 0.96, -0.324));
group.add(makeBox(0.11, 0.012, 0.004, MAT.screenUI, 0, 0.98, -0.329));
var eStop = makeCyl(0.020, 0.018, 0.022, 14, MAT.accentRed, 0.168, 1.02, -0.16);
eStop.rotation.z = Math.PI * 0.5;
group.add(eStop);
var boom = enableShadows(new THREE.Mesh(
createSlabGeo(0.24, 0.14, 0.56, 0.04, 1.74, { bevelSize: 0.010, bevelThickness: 0.010 }),
MAT.housingWhite
));
boom.position.z = 0.02;
group.add(boom);
group.add(makeCyl(0.135, 0.145, 0.055, 24, MAT.alumAnodized, 0, 1.885, 0.24));
group.add(makeCyl(0.105, 0.115, 0.032, 24, MAT.housingWhite, 0, 1.925, 0.24));
group.add(makeCyl(0.140, 0.140, 0.012, 24, MAT.accentTeal, 0, 1.872, 0.24));
var crossbar = enableShadows(new THREE.Mesh(
createSlabGeo(1.14, 0.095, 0.16, 0.04, 1.755, { bevelSize: 0.010, bevelThickness: 0.008 }),
MAT.housingWhite
));
crossbar.position.z = 0.24;
group.add(crossbar);
group.add(makeBox(1.02, 0.018, 0.068, MAT.alumBrushed, 0, 1.856, 0.24));
var dockBolts = [];
for (var i = 0; i < ARM_SPECS.length; i++) {
var dx = ARM_SPECS[i].dock.x;
group.add(makeCyl(0.058, 0.052, 0.036, 18, MAT.alumAnodized, dx, 1.738, 0.24));
group.add(makeCyl(0.055, 0.055, 0.008, 18, ARM_SPECS[i].accent, dx, 1.724, 0.24));
for (var b = 0; b < 6; b++) {
var ang = (b / 6) * Math.PI * 2;
dockBolts.push({
x: dx + Math.cos(ang) * 0.044,
y: 1.721,
z: 0.24 + Math.sin(ang) * 0.044
});
}
}
group.add(buildInstanced(GEO_BOLT, MAT.titaniumDark, dockBolts));
return group;
}
function buildRoboticArm(spec) {
var group = new THREE.Group();
group.name = spec.name;
group.position.set(CART_X, Y_FLOOR, CART_Z);
var p0 = spec.dock;
var p1 = spec.shoulder;
var p2 = spec.elbow;
var p3 = spec.wrist;
var tf = computeToolFrame(spec);
var jointBolts = [];
function addJointDrum(center, r, h, orientAxis, accentMat) {
var drum = makeCyl(r, r, h, 18, MAT.alumBrushed, center.x, center.y, center.z);
var cap = makeCyl(r * 0.72, r * 0.72, h + 0.010, 16, MAT.titaniumDark, center.x, center.y, center.z);
var ring = makeCyl(r + 0.003, r + 0.003, 0.010, 18, accentMat || spec.accent, center.x, center.y, center.z);
if (orientAxis === 'x') {
drum.rotation.z = Math.PI * 0.5;
cap.rotation.z = Math.PI * 0.5;
ring.rotation.z = Math.PI * 0.5;
} else if (orientAxis === 'z') {
drum.rotation.x = Math.PI * 0.5;
cap.rotation.x = Math.PI * 0.5;
ring.rotation.x = Math.PI * 0.5;
}
group.add(drum);
group.add(cap);
group.add(ring);
for (var k = 0; k < 6; k++) {
var a = (k / 6) * Math.PI * 2;
var br = r * 0.84;
if (orientAxis === 'y') {
jointBolts.push({ x: center.x + Math.cos(a) * br, y: center.y + h * 0.5 + 0.001, z: center.z + Math.sin(a) * br });
} else if (orientAxis === 'x') {
jointBolts.push({ x: center.x + h * 0.5 + 0.001, y: center.y + Math.cos(a) * br, z: center.z + Math.sin(a) * br, rz: Math.PI * 0.5 });
} else {
jointBolts.push({ x: center.x + Math.cos(a) * br, y: center.y + Math.sin(a) * br, z: center.z + h * 0.5 + 0.001, rx: Math.PI * 0.5 });
}
}
}
addJointDrum(new THREE.Vector3(p0.x, p0.y - 0.022, p0.z), 0.044, 0.042, 'y', spec.accent);
group.add(makeStrut(p0, p1, 0.036, 0.034, 16, MAT.housingWhite));
addJointDrum(p1, 0.044, 0.068, 'z', spec.accent);
group.add(makeBeam(p1, p2, 0.060, 0.052, MAT.housingWhite));
group.add(makeBeam(p1, p2, 0.066, 0.020, MAT.housingLight));
addJointDrum(p2, 0.040, 0.072, 'x', spec.accent);
group.add(makeBeam(p2, p3, 0.052, 0.046, MAT.housingWhite));
group.add(makeStrut(
new THREE.Vector3(p2.x, p2.y + 0.028, p2.z),
new THREE.Vector3(p3.x, p3.y + 0.028, p3.z),
0.008, 0.008, 8, MAT.rubberCharcoal
));
addJointDrum(p3, 0.035, 0.066, 'x', spec.accent);
var railGrp = new THREE.Group();
railGrp.position.copy(p3);
railGrp.quaternion.copy(tf.quat);
group.add(railGrp);
railGrp.add(makeBox(0.048, 0.046, 0.056, MAT.alumAnodized, 0, 0, 0.026));
railGrp.add(makeBox(0.042, 0.38, 0.026, MAT.housingLight, 0, 0.04, 0.062));
railGrp.add(makeBox(0.028, 0.37, 0.010, MAT.titaniumDark, 0, 0.04, 0.046));
railGrp.add(makeCyl(0.0045, 0.0045, 0.36, 8, MAT.steelChrome, -0.013, 0.04, 0.046));
railGrp.add(makeCyl(0.0045, 0.0045, 0.36, 8, MAT.steelChrome,  0.013, 0.04, 0.046));
railGrp.add(makeBox(0.048, 0.022, 0.034, MAT.alumAnodized, 0, -0.152, 0.062));
railGrp.add(makeBox(0.048, 0.022, 0.034, MAT.alumAnodized, 0,  0.232, 0.062));
railGrp.add(makeBox(0.049, 0.010, 0.036, spec.accent, 0, -0.138, 0.062));
railGrp.add(makeBox(0.056, 0.095, 0.018, MAT.alumBrushed, 0, -0.04, 0.036));
var couplers = [
{ x: -0.014, y: -0.062, z: 0.026, rx: Math.PI * 0.5, sx: 0.008, sy: 0.005, sz: 0.008 },
{ x:  0.014, y: -0.062, z: 0.026, rx: Math.PI * 0.5, sx: 0.008, sy: 0.005, sz: 0.008 },
{ x: -0.014, y: -0.018, z: 0.026, rx: Math.PI * 0.5, sx: 0.008, sy: 0.005, sz: 0.008 },
{ x:  0.014, y: -0.018, z: 0.026, rx: Math.PI * 0.5, sx: 0.008, sy: 0.005, sz: 0.008 }
];
railGrp.add(buildInstanced(GEO_CYL12, MAT.goldContact, couplers));
railGrp.add(makeBox(0.022, 0.020, 0.056, MAT.alumBrushed, 0, 0.215, 0.028));
var cannulaRing = enableShadows(new THREE.Mesh(
new THREE.TorusGeometry(0.018, 0.005, 8, 16),
MAT.alumAnodized
));
cannulaRing.position.set(0, 0.215, 0);
cannulaRing.rotation.x = Math.PI * 0.5;
railGrp.add(cannulaRing);
if (jointBolts.length > 0) {
group.add(buildInstanced(GEO_BOLT, MAT.titaniumDark, jointBolts));
}
return group;
}
function buildInstrument(spec, idx) {
var group = new THREE.Group();
group.name = 'Surgical_Instrument_' + idx + '_' + spec.toolKind;
var tf = computeToolFrame(spec);
group.position.set(
CART_X + spec.wrist.x,
Y_FLOOR + spec.wrist.y,
CART_Z + spec.wrist.z
);
group.quaternion.copy(tf.quat);
var cassette = enableShadows(new THREE.Mesh(
createSlabGeo(0.062, 0.118, 0.044, 0.012, -0.10, { bevelSize: 0.004, bevelThickness: 0.004 }),
MAT.housingWhite
));
cassette.position.z = -0.002;
group.add(cassette);
group.add(makeBox(0.064, 0.014, 0.046, spec.accent, 0, -0.008, -0.002));
for (var s = -1; s <= 1; s += 2) {
group.add(makeBox(0.008, 0.036, 0.018, MAT.housingSlate, s * 0.032, -0.048, -0.002));
}
group.add(makeCyl(0.013, 0.022, 0.032, 14, MAT.titaniumDark, 0, 0.032, 0));
var shaftLen = 0.44;
group.add(makeCyl(0.0075, 0.0075, shaftLen, 12, MAT.rubberCharcoal, 0, 0.048 + shaftLen * 0.5, 0));
group.add(makeCyl(0.0082, 0.0082, 0.024, 12, MAT.steelChrome, 0, 0.048 + shaftLen - 0.012, 0));
var tipY = 0.048 + shaftLen;
var wristClevis = makeBox(0.015, 0.020, 0.014, MAT.steelChrome, 0, tipY + 0.010, 0);
group.add(wristClevis);
var wristPin = makeCyl(0.006, 0.006, 0.018, 10, MAT.alumAnodized, 0, tipY + 0.016, 0);
wristPin.rotation.z = Math.PI * 0.5;
group.add(wristPin);
var jawL = new THREE.Group();
var jawR = new THREE.Group();
jawL.position.set(0, tipY + 0.020, 0);
jawR.position.set(0, tipY + 0.020, 0);
group.add(jawL);
group.add(jawR);
if (spec.toolKind === 'scissors') {
var bladeL = makeBox(0.003, 0.040, 0.007, MAT.steelChrome, -0.002, 0.020, 0.002);
bladeL.rotation.x = 0.12;
jawL.add(bladeL);
var bladeR = makeBox(0.003, 0.040, 0.007, MAT.steelChrome,  0.002, 0.020, -0.002);
bladeR.rotation.x = -0.12;
jawR.add(bladeR);
} else if (spec.toolKind === 'driver') {
jawL.add(makeBox(0.0055, 0.028, 0.009, MAT.steelChrome, -0.0032, 0.014, 0));
jawR.add(makeBox(0.0055, 0.028, 0.009, MAT.steelChrome,  0.0032, 0.014, 0));
} else {
jawL.add(makeBox(0.0045, 0.042, 0.010, MAT.steelChrome, -0.003, 0.021, 0));
jawL.add(makeBox(0.0052, 0.016, 0.004, MAT.titaniumDark, -0.003, 0.022, 0));
jawR.add(makeBox(0.0045, 0.042, 0.010, MAT.steelChrome,  0.003, 0.021, 0));
jawR.add(makeBox(0.0052, 0.016, 0.004, MAT.titaniumDark,  0.003, 0.022, 0));
}
group.userData.onExplode = function (t) {
var u = Number(t);
if (!isFinite(u) || u < 0) u = 0;
if (u > 1.15) u = 1.15;
var angle = 0.07 + 0.32 * u;
jawL.rotation.z =  angle;
jawR.rotation.z = -angle;
};
group.userData.onExplode(0);
return group;
}
function buildEndoscope(spec) {
var group = new THREE.Group();
group.name = 'Endoscope_3D_Stereo';
var tf = computeToolFrame(spec);
group.position.set(
CART_X + spec.wrist.x,
Y_FLOOR + spec.wrist.y,
CART_Z + spec.wrist.z
);
group.quaternion.copy(tf.quat);
var headBody = enableShadows(new THREE.Mesh(
createSlabGeo(0.076, 0.145, 0.056, 0.018, -0.12, { bevelSize: 0.006, bevelThickness: 0.005 }),
MAT.housingWhite
));
headBody.position.z = -0.006;
group.add(headBody);
group.add(makeCyl(0.026, 0.028, 0.026, 18, MAT.alumBrushed, 0, 0.036, 0));
group.add(makeCyl(0.023, 0.025, 0.014, 18, MAT.accentGreen, 0, 0.054, 0));
group.add(makeCyl(0.018, 0.022, 0.024, 16, MAT.titaniumDark, 0, 0.072, 0));
var camBtns = [
{ x: -0.014, y: -0.068, z: -0.036, rx: Math.PI * 0.5, sx: 0.007, sy: 0.006, sz: 0.007 },
{ x:  0.014, y: -0.068, z: -0.036, rx: Math.PI * 0.5, sx: 0.007, sy: 0.006, sz: 0.007 },
{ x:  0.000, y: -0.032, z: -0.036, rx: Math.PI * 0.5, sx: 0.008, sy: 0.006, sz: 0.008 }
];
group.add(buildInstanced(GEO_CYL12, MAT.accentTeal, camBtns));
var lightPort = makeCyl(0.010, 0.011, 0.042, 12, MAT.alumBrushed, 0.046, -0.038, -0.006);
lightPort.rotation.z = Math.PI * 0.5;
group.add(lightPort);
group.add(makeCyl(0.014, 0.018, 0.045, 14, MAT.rubberCharcoal, 0, -0.142, -0.006));
var barrelLen = 0.38;
group.add(makeCyl(0.0135, 0.0135, barrelLen, 18, MAT.steelChrome, 0, 0.084 + barrelLen * 0.5, 0));
var depthRings = [];
for (var dr = 0; dr < 6; dr++) {
depthRings.push({
x: 0, y: 0.16 + dr * 0.046, z: 0,
sx: 0.0139, sy: 0.0035, sz: 0.0139
});
}
group.add(buildInstanced(GEO_CYL16, MAT.titaniumDark, depthRings));
var tipY = 0.084 + barrelLen;
var tipBezel = makeCyl(0.0130, 0.0138, 0.022, 18, MAT.titaniumDark, 0, tipY + 0.010, 0);
group.add(tipBezel);
for (var s = -1; s <= 1; s += 2) {
group.add(makeCyl(0.0042, 0.0042, 0.006, 12, MAT.lensOptic, s * 0.0052, tipY + 0.020, 0));
}
group.add(makeCyl(0.0032, 0.0032, 0.006, 10, MAT.housingWhite, 0, tipY + 0.020, -0.0065));
return group;
}
function buildVisionCart() {
var group = new THREE.Group();
group.name = 'Vision_Cart';
group.position.set(VISION_X, Y_FLOOR, VISION_Z);
group.rotation.y = VISION_RY;
addMedicalCasters(group, [
[-0.29, -0.24,  0.15],
[ 0.29, -0.24, -0.15],
[-0.29,  0.24, -0.10],
[ 0.29,  0.24,  0.10]
]);
group.add(enableShadows(new THREE.Mesh(
createSlabGeo(0.72, 0.10, 0.62, 0.05, 0.095, { bevelSize: 0.010, bevelThickness: 0.008 }),
MAT.housingLight
)));
for (var sx = -1; sx <= 1; sx += 2) {
for (var sz = -1; sz <= 1; sz += 2) {
group.add(makeCyl(0.032, 0.032, 0.040, 12, MAT.rubberCharcoal, sx * 0.34, 0.135, sz * 0.29));
}
}
for (var s = -1; s <= 1; s += 2) {
var upright = enableShadows(new THREE.Mesh(
createSlabGeo(0.056, 1.21, 0.26, 0.02, 0.195, { bevelSize: 0.005, bevelThickness: 0.005 }),
MAT.housingWhite
));
upright.position.set(s * 0.315, 0, -0.04);
group.add(upright);
group.add(makeBox(0.014, 1.12, 0.034, MAT.alumBrushed, s * 0.348, 0.80, -0.04));
group.add(makeCyl(0.011, 0.011, 0.18, 10, MAT.padDark, s * 0.378, 1.06, 0.14));
group.add(makeBox(0.042, 0.016, 0.022, MAT.alumAnodized, s * 0.358, 1.14, 0.14));
group.add(makeBox(0.042, 0.016, 0.022, MAT.alumAnodized, s * 0.358, 0.98, 0.14));
}
group.add(makeBox(0.32, 0.78, 0.034, MAT.housingMid, 0, 1.00, -0.25));
group.add(makeBox(0.018, 0.72, 0.014, MAT.accentTeal, 0, 1.00, -0.27));
var shelfYs = [0.22, 0.64, 1.00, 1.38];
for (var si = 0; si < shelfYs.length; si++) {
var sy = shelfYs[si];
var sh = enableShadows(new THREE.Mesh(
createSlabGeo(0.60, 0.030, 0.54, 0.025, sy, { bevelSize: 0.004, bevelThickness: 0.004 }),
MAT.housingLight
));
sh.position.z = 0.01;
group.add(sh);
group.add(makeBox(0.56, 0.016, 0.012, MAT.alumBrushed, 0, sy + 0.015, 0.282));
}
var vidBox = enableShadows(new THREE.Mesh(
createSlabGeo(0.52, 0.145, 0.44, 0.016, 1.032, { bevelSize: 0.005, bevelThickness: 0.004 }),
MAT.housingWhite
));
vidBox.position.z = 0.00;
group.add(vidBox);
group.add(makeBox(0.48, 0.115, 0.012, MAT.housingSlate, 0, 1.105, 0.222));
group.add(makeBox(0.18, 0.056, 0.008, MAT.screenGlass, -0.10, 1.11, 0.230));
group.add(makeBox(0.13, 0.012, 0.004, MAT.screenUI, -0.10, 1.12, 0.235));
var lgSock = makeCyl(0.022, 0.024, 0.020, 16, MAT.alumBrushed, 0.15, 1.105, 0.232);
lgSock.rotation.x = Math.PI * 0.5;
group.add(lgSock);
var lgCore = makeCyl(0.011, 0.011, 0.022, 12, MAT.lensOptic, 0.15, 1.105, 0.233);
lgCore.rotation.x = Math.PI * 0.5;
group.add(lgCore);
group.add(makeBox(0.46, 0.018, 0.26, MAT.housingMid, 0, 1.32, 0.16));
group.add(makeBox(0.38, 0.008, 0.14, MAT.padDark, 0, 1.333, 0.18));
group.add(makeCyl(0.032, 0.038, 0.26, 16, MAT.alumAnodized, 0, 1.54, -0.06));
group.add(makeBox(0.12, 0.12, 0.065, MAT.titaniumDark, 0, 1.66, -0.01));
var monGrp = new THREE.Group();
monGrp.position.set(0, 1.67, 0.045);
monGrp.rotation.x = -0.05;
group.add(monGrp);
var monBody = enableShadows(new THREE.Mesh(
createSlabGeo(0.68, 0.41, 0.036, 0.024, -0.205, { bevelSize: 0.006, bevelThickness: 0.005 }),
MAT.housingWhite
));
monBody.rotation.x = Math.PI * 0.5;
monBody.position.z = -0.018;
monGrp.remove(monBody);
monGrp.add(makeBox(0.68, 0.41, 0.034, MAT.housingWhite, 0, 0, 0));
monGrp.add(makeBox(0.64, 0.37, 0.010, MAT.rubberCharcoal, 0, 0.004, 0.016));
monGrp.add(makeBox(0.60, 0.335, 0.006, MAT.screenGlass, 0, 0.006, 0.020));
var uiBars = [
{ x: 0, y: 0.155, z: 0.024, sx: 0.56, sy: 0.012, sz: 0.002 },
{ x: -0.24, y: 0.00, z: 0.024, sx: 0.008, sy: 0.24, sz: 0.002 },
{ x:  0.24, y: 0.00, z: 0.024, sx: 0.008, sy: 0.24, sz: 0.002 },
{ x: -0.195, y: -0.138, z: 0.024, sx: 0.11, sy: 0.022, sz: 0.002 },
{ x: -0.065, y: -0.138, z: 0.024, sx: 0.11, sy: 0.022, sz: 0.002 },
{ x:  0.065, y: -0.138, z: 0.024, sx: 0.11, sy: 0.022, sz: 0.002 },
{ x:  0.195, y: -0.138, z: 0.024, sx: 0.11, sy: 0.022, sz: 0.002 }
];
monGrp.add(buildInstanced(GEO_BOX, MAT.screenUI, uiBars));
var reticle = enableShadows(new THREE.Mesh(
new THREE.TorusGeometry(0.088, 0.0035, 8, 28),
MAT.accentTeal
));
reticle.position.set(0, 0.012, 0.024);
monGrp.add(reticle);
monGrp.add(makeBox(0.024, 0.006, 0.006, MAT.accentGreen, 0.27, -0.188, 0.019));
monGrp.add(makeBox(0.018, 0.006, 0.006, MAT.accentBlue,  0.24, -0.188, 0.019));
return group;
}
function buildEnergyPlatform() {
var group = new THREE.Group();
group.name = 'Electrosurgical_Energy_Platform';
group.position.set(VISION_X, Y_FLOOR, VISION_Z);
group.rotation.y = VISION_RY;
var baseY = 0.672;
var feet = [
{ x: -0.21, y: baseY + 0.008, z: -0.17, sx: 0.022, sy: 0.016, sz: 0.022 },
{ x:  0.21, y: baseY + 0.008, z: -0.17, sx: 0.022, sy: 0.016, sz: 0.022 },
{ x: -0.21, y: baseY + 0.008, z:  0.17, sx: 0.022, sy: 0.016, sz: 0.022 },
{ x:  0.21, y: baseY + 0.008, z:  0.17, sx: 0.022, sy: 0.016, sz: 0.022 }
];
group.add(buildInstanced(GEO_CYL12, MAT.rubberCharcoal, feet));
var body = enableShadows(new THREE.Mesh(
createSlabGeo(0.52, 0.23, 0.44, 0.022, baseY + 0.016, { bevelSize: 0.008, bevelThickness: 0.006 }),
MAT.housingWhite
));
body.position.z = 0.01;
group.add(body);
group.add(makeBox(0.42, 0.008, 0.34, MAT.alumBrushed, 0, baseY + 0.248, 0.00));
group.add(makeBox(0.48, 0.195, 0.014, MAT.housingSlate, 0, baseY + 0.132, 0.230));
var dispConfigs = [
{ x: -0.155, mat: MAT.accentAmber },
{ x:  0.000, mat: MAT.accentBlue },
{ x:  0.155, mat: MAT.accentTeal }
];
for (var di = 0; di < dispConfigs.length; di++) {
var dc = dispConfigs[di];
group.add(makeBox(0.125, 0.064, 0.008, MAT.screenGlass, dc.x, baseY + 0.182, 0.238));
group.add(makeBox(0.105, 0.010, 0.004, dc.mat, dc.x, baseY + 0.204, 0.243));
group.add(makeBox(0.072, 0.016, 0.004, dc.mat, dc.x - 0.012, baseY + 0.174, 0.243));
}
var portConfigs = [
{ x: -0.175, mat: MAT.accentAmber },
{ x: -0.065, mat: MAT.accentBlue },
{ x:  0.045, mat: MAT.accentTeal },
{ x:  0.155, mat: MAT.housingLight }
];
var contactPins = [];
for (var qi = 0; qi < portConfigs.length; qi++) {
var pq = portConfigs[qi];
var collar = makeCyl(0.022, 0.024, 0.018, 16, pq.mat, pq.x, baseY + 0.090, 0.242);
collar.rotation.x = Math.PI * 0.5;
group.add(collar);
var bore = makeCyl(0.015, 0.015, 0.020, 14, MAT.rubberCharcoal, pq.x, baseY + 0.090, 0.243);
bore.rotation.x = Math.PI * 0.5;
group.add(bore);
for (var p = -1; p <= 1; p++) {
contactPins.push({
x: pq.x + p * 0.006, y: baseY + 0.090, z: 0.247,
rx: Math.PI * 0.5, sx: 0.0022, sy: 0.010, sz: 0.0022
});
}
}
group.add(buildInstanced(GEO_CYL12, MAT.goldContact, contactPins));
var dial = makeCyl(0.016, 0.018, 0.018, 14, MAT.alumBrushed, 0.215, baseY + 0.135, 0.242);
dial.rotation.x = Math.PI * 0.5;
group.add(dial);
group.add(makeBox(0.018, 0.024, 0.012, MAT.accentGreen, 0.215, baseY + 0.085, 0.240));
var sideVents = [];
for (var sv = 0; sv < 7; sv++) {
sideVents.push({ x: -0.261, y: baseY + 0.068 + sv * 0.024, z: 0.01, sx: 0.006, sy: 0.009, sz: 0.28 });
sideVents.push({ x:  0.261, y: baseY + 0.068 + sv * 0.024, z: 0.01, sx: 0.006, sy: 0.009, sz: 0.28 });
}
group.add(buildInstanced(GEO_BOX, MAT.titaniumDark, sideVents));
group.add(makeBox(0.056, 0.038, 0.014, MAT.rubberCharcoal, -0.14, baseY + 0.10, -0.212));
var gndStud = makeCyl(0.007, 0.007, 0.022, 10, MAT.goldContact, 0.14, baseY + 0.10, -0.218);
gndStud.rotation.x = Math.PI * 0.5;
group.add(gndStud);
return group;
}
function buildControlSystem() {
var group = new THREE.Group();
group.name = 'Core_Control_System';
group.position.set(0, Y_FLOOR, 0);
var chassisGrp = new THREE.Group();
chassisGrp.position.set(VISION_X, 0, VISION_Z);
chassisGrp.rotation.y = VISION_RY;
group.add(chassisGrp);
var baseY = 0.252; // Sits flush on Vision Cart bottom shelf (y = 0.22..0.25)
var chassisBody = enableShadows(new THREE.Mesh(
createSlabGeo(0.54, 0.31, 0.48, 0.018, baseY, { bevelSize: 0.007, bevelThickness: 0.006 }),
MAT.housingLight
));
chassisBody.position.z = 0.01;
chassisGrp.add(chassisBody);
chassisGrp.add(makeBox(0.51, 0.28, 0.014, MAT.titaniumDark, 0, baseY + 0.155, 0.252));
for (var s = -1; s <= 1; s += 2) {
chassisGrp.add(makeCyl(0.008, 0.008, 0.20, 10, MAT.alumBrushed, s * 0.238, baseY + 0.155, 0.278));
chassisGrp.add(makeBox(0.014, 0.014, 0.026, MAT.alumAnodized, s * 0.238, baseY + 0.250, 0.265));
chassisGrp.add(makeBox(0.014, 0.014, 0.026, MAT.alumAnodized, s * 0.238, baseY + 0.060, 0.265));
}
var ledItems = [];
var ventSlots = [];
for (var bl = 0; bl < 3; bl++) {
var by = baseY + 0.065 + bl * 0.090;
chassisGrp.add(makeBox(0.41, 0.072, 0.010, MAT.housingMid, 0, by, 0.259));
chassisGrp.add(makeBox(0.016, 0.048, 0.014, MAT.accentBlue, -0.192, by, 0.264));
chassisGrp.add(makeBox(0.016, 0.048, 0.014, MAT.accentBlue,  0.192, by, 0.264));
for (var ld = 0; ld < 3; ld++) {
ledItems.push({ x: -0.15 + ld * 0.018, y: by + 0.018, z: 0.266, sx: 0.009, sy: 0.007, sz: 0.004 });
}
for (var vt = 0; vt < 8; vt++) {
ventSlots.push({ x: -0.02 + vt * 0.024, y: by, z: 0.265, sx: 0.012, sy: 0.044, sz: 0.004 });
}
}
chassisGrp.add(buildInstanced(GEO_BOX, MAT.accentGreen, ledItems));
chassisGrp.add(buildInstanced(GEO_BOX, MAT.rubberCharcoal, ventSlots));
var rearConns = [
{ x: -0.15, y: baseY + 0.11, z: -0.238, rx: Math.PI * 0.5, sx: 0.024, sy: 0.028, sz: 0.024 },
{ x: -0.05, y: baseY + 0.11, z: -0.238, rx: Math.PI * 0.5, sx: 0.024, sy: 0.028, sz: 0.024 },
{ x:  0.05, y: baseY + 0.11, z: -0.238, rx: Math.PI * 0.5, sx: 0.022, sy: 0.026, sz: 0.022 },
{ x:  0.15, y: baseY + 0.11, z: -0.238, rx: Math.PI * 0.5, sx: 0.020, sy: 0.024, sz: 0.020 }
];
chassisGrp.add(buildInstanced(GEO_CYL16, MAT.alumBrushed, rearConns));
function localToFloor(ox, oz, ry, lx, ly, lz) {
var c = Math.cos(ry);
var s = Math.sin(ry);
return new THREE.Vector3(
ox + lx * c + lz * s,
ly,
oz - lx * s + lz * c
);
}
var pCtrlA = localToFloor(VISION_X, VISION_Z, VISION_RY, -0.15, baseY + 0.11, -0.252);
var pCtrlB = localToFloor(VISION_X, VISION_Z, VISION_RY, -0.05, baseY + 0.11, -0.252);
var pCtrlC = localToFloor(VISION_X, VISION_Z, VISION_RY,  0.05, baseY + 0.11, -0.252);
var pCartL = new THREE.Vector3(CART_X - 0.075, 0.165, CART_Z - 0.422);
var pCartM = new THREE.Vector3(CART_X + 0.000, 0.165, CART_Z - 0.422);
var pConsM = localToFloor(CONSOLE_X, CONSOLE_Z, CONSOLE_RY, 0.00, 0.17, -0.410);
var pConsL = localToFloor(CONSOLE_X, CONSOLE_Z, CONSOLE_RY, -0.07, 0.17, -0.410);
var cableSpecs = [
{
pts: [
pCtrlA,
new THREE.Vector3(pCtrlA.x - 0.04, 0.24, pCtrlA.z - 0.18),
new THREE.Vector3(0.84, 0.032, -0.62),
new THREE.Vector3(0.36, 0.032, -0.74),
new THREE.Vector3(pCartM.x + 0.04, 0.065, pCartM.z - 0.12),
pCartM
],
radius: 0.013,
mat: MAT.cableBlue
},
{
pts: [
pCtrlB,
new THREE.Vector3(pCtrlB.x - 0.03, 0.22, pCtrlB.z - 0.21),
new THREE.Vector3(0.86, 0.028, -0.66),
new THREE.Vector3(0.32, 0.028, -0.78),
new THREE.Vector3(pCartL.x - 0.02, 0.062, pCartL.z - 0.13),
pCartL
],
radius: 0.011,
mat: MAT.cableDark
},
{
pts: [
pCtrlC,
new THREE.Vector3(pCtrlC.x + 0.02, 0.20, pCtrlC.z - 0.25),
new THREE.Vector3(0.92, 0.030, -0.74),
new THREE.Vector3(0.00, 0.030, -0.84),
new THREE.Vector3(-0.88, 0.030, -0.68),
new THREE.Vector3(pConsM.x - 0.04, 0.075, pConsM.z - 0.16),
pConsM
],
radius: 0.012,
mat: MAT.cableSlate
},
{
pts: [
localToFloor(VISION_X, VISION_Z, VISION_RY, 0.15, baseY + 0.11, -0.252),
new THREE.Vector3(1.22, 0.18, -0.58),
new THREE.Vector3(0.96, 0.026, -0.78),
new THREE.Vector3(0.00, 0.026, -0.88),
new THREE.Vector3(-0.92, 0.026, -0.72),
new THREE.Vector3(pConsL.x - 0.05, 0.072, pConsL.z - 0.16),
pConsL
],
radius: 0.010,
mat: MAT.cableBlue
}
];
var clampItems = [];
for (var ci = 0; ci < cableSpecs.length; ci++) {
var cs = cableSpecs[ci];
var curve = new THREE.CatmullRomCurve3(cs.pts);
var tubeGeo = new THREE.TubeGeometry(curve, 36, cs.radius, 8, false);
group.add(enableShadows(new THREE.Mesh(tubeGeo, cs.mat)));
var clampTs = [0.22, 0.50, 0.78];
for (var ti = 0; ti < clampTs.length; ti++) {
var pt = curve.getPoint(clampTs[ti]);
var tan = curve.getTangent(clampTs[ti]);
var yaw = Math.atan2(tan.x, tan.z);
clampItems.push({
x: pt.x, y: pt.y, z: pt.z,
ry: yaw,
sx: cs.radius * 2.7, sy: cs.radius * 2.4, sz: 0.026
});
}
}
group.add(buildInstanced(GEO_BOX, MAT.accentTeal, clampItems));
var plugEnds = [pCartL, pCartM, pConsM, pConsL];
var plugs = [];
for (var pe = 0; pe < plugEnds.length; pe++) {
plugs.push({
x: plugEnds[pe].x, y: plugEnds[pe].y, z: plugEnds[pe].z - 0.010,
rx: Math.PI * 0.5,
sx: 0.018, sy: 0.028, sz: 0.018
});
}
group.add(buildInstanced(GEO_CYL12, MAT.alumBrushed, plugs));
return group;
}
var parts = [];
parts.push({
id: 'console',
obj: buildConsole(),
ex: [-0.95, 0.00, 0.22]
});
parts.push({
id: 'master',
obj: buildMasterController(-1),
ex: [-1.15, 0.24, 1.15]
});
parts.push({
id: 'master',
obj: buildMasterController(1),
ex: [-0.65, 0.24, 1.24]
});
parts.push({
id: 'cart',
obj: buildPatientCart(),
ex: [0.00, 0.00, -0.88]
});
var instIndex = 0;
for (var ai = 0; ai < ARM_SPECS.length; ai++) {
var spec = ARM_SPECS[ai];
parts.push({
id: 'arm',
obj: buildRoboticArm(spec),
ex: spec.exArm
});
if (spec.toolKind === 'scope') {
parts.push({
id: 'scope',
obj: buildEndoscope(spec),
ex: spec.exTool
});
} else {
parts.push({
id: 'inst',
obj: buildInstrument(spec, instIndex),
ex: spec.exTool
});
instIndex++;
}
}
parts.push({
id: 'vision',
obj: buildVisionCart(),
ex: [0.95, 0.00, -0.22]
});
parts.push({
id: 'energy',
obj: buildEnergyPlatform(),
ex: [1.16, 0.26, 0.92]
});
parts.push({
id: 'control',
obj: buildControlSystem(),
ex: [0.32, -0.50, -1.02]
});
return parts;
};

// 整体等比缩放到约 4 个单位以内（位置、尺寸、爆炸位移同比）
window.GEMINI_MODELS.surgbot = (function (build, k) {
  return function (THREE) {
    var parts = build(THREE);
    parts.forEach(function (e) { e.obj.position.multiplyScalar(k); e.obj.scale.multiplyScalar(k); e.ex = e.ex.map(function (v) { return v * k; }); });
    return parts;
  };
})(window.GEMINI_MODELS.surgbot, 0.78);
