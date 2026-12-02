window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;
window.GEMINI_MODELS.cam_mod = function (THREE) {
'use strict';
var _mat4 = new THREE.Matrix4();
var _pos = new THREE.Vector3();
var _quat = new THREE.Quaternion();
var _euler = new THREE.Euler();
var _scale = new THREE.Vector3();
function stdMat(hex, roughness, metalness) {
return new THREE.MeshStandardMaterial({
color: hex,
roughness: roughness,
metalness: metalness
});
}
var MAT = {
darkBaffle: stdMat(0x4c545d, 0.72, 0.14),
pcbMask: stdMat(0x555d67, 0.48, 0.10),
housingDark: stdMat(0x5f6871, 0.36, 0.62),
pcbCore: stdMat(0x6a727b, 0.54, 0.12),
bracketMid: stdMat(0x737c85, 0.30, 0.74),
frameSat: stdMat(0x7f8791, 0.28, 0.78),
alloyLight: stdMat(0x8a939d, 0.24, 0.82),
metalBright: stdMat(0x929ba5, 0.18, 0.88),
mirror: stdMat(0x9aa3ad, 0.06, 0.96),
siliconDie: stdMat(0x5f6871, 0.16, 0.80),
pixelTile: stdMat(0x8a939d, 0.14, 0.86),
copper: stdMat(0xb87333, 0.26, 0.82),
fpcFlex: stdMat(0xb87333, 0.52, 0.18),
gold: stdMat(0xc9a66b, 0.22, 0.84),
ceramic: stdMat(0xc9a66b, 0.48, 0.08),
accent: stdMat(0xc8102e, 0.26, 0.72),
glassLens: new THREE.MeshStandardMaterial({
color: 0x9aa3ad,
roughness: 0.06,
metalness: 0.24,
transparent: true,
opacity: 0.40,
depthWrite: false
}),
glassClear: new THREE.MeshStandardMaterial({
color: 0x929ba5,
roughness: 0.05,
metalness: 0.28,
transparent: true,
opacity: 0.26,
depthWrite: false
}),
glassFresnel: new THREE.MeshStandardMaterial({
color: 0x9aa3ad,
roughness: 0.18,
metalness: 0.16,
transparent: true,
opacity: 0.54,
depthWrite: false
})
};
var MOD_W = 3.20;
var MOD_D = 1.76;
var MOD_CZ = -0.24;
var MOD_R = 0.18;
var UW_X = -1.06;
var UW_Z = -0.38;
var MAIN_X = -0.04;
var MAIN_Z = -0.38;
var PERI_X = 1.02;
var PERI_WIN_Z = -0.38;
var FLASH_X = -1.20;
var FLASH_Z = 0.26;
var TOF_X = -0.82;
var TOF_Z = 0.26;
var GEO_BOX = new THREE.BoxGeometry(1, 1, 1);
var GEO_CYL = new THREE.CylinderGeometry(1, 1, 1, 14);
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
function createRoundedRectShape(w, d, r) {
var hw = w * 0.5;
var hd = d * 0.5;
var rr = Math.min(r || 0, hw * 0.48, hd * 0.48);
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
var rr = Math.min(r || 0, hw * 0.48, hd * 0.48);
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
function createCircleHolePath(cx, cy, r, segs) {
var n = segs || 28;
var path = new THREE.Path();
for (var i = 0; i <= n; i++) {
var a = -(i / n) * Math.PI * 2;
var px = cx + Math.cos(a) * r;
var py = cy + Math.sin(a) * r;
if (i === 0) path.moveTo(px, py);
else path.lineTo(px, py);
}
path.closePath();
return path;
}
function createPlateGeo(w, h, d, r, yBottom, opts) {
opts = opts || {};
var cx0 = opts.cx || 0;
var cz0 = opts.cz || 0;
var shape = createRoundedRectShape(w, d, r);
var holes = opts.holes;
if (holes && holes.length > 0) {
for (var i = 0; i < holes.length; i++) {
var hl = holes[i];
var hx = hl.cx - cx0;
var hy = -(hl.cz - cz0);
if (hl.type === 'circle') {
shape.holes.push(createCircleHolePath(hx, hy, hl.r, hl.segs || 28));
} else {
shape.holes.push(createRoundedHolePath(hx, hy, hl.w, hl.d, hl.r || 0));
}
}
}
var geo = new THREE.ExtrudeGeometry(shape, {
depth: h,
bevelEnabled: false,
curveSegments: opts.curveSegments || 10
});
geo.rotateX(-Math.PI * 0.5);
geo.translate(cx0, yBottom, cz0);
return geo;
}
function createLatheGeo(pairs, segs) {
var pts = [];
for (var i = 0; i < pairs.length; i++) {
pts.push(new THREE.Vector2(pairs[i][0], pairs[i][1]));
}
return new THREE.LatheGeometry(pts, segs || 32);
}
function createLensGeo(r, yBotC, yBotE, yTopE, yTopC, segs) {
var steps = 7;
var pairs = [];
var k, t;
for (k = 0; k <= steps; k++) {
t = k / steps;
pairs.push([r * t, yBotC + (yBotE - yBotC) * t * t]);
}
for (k = steps; k >= 0; k--) {
t = k / steps;
pairs.push([r * t, yTopC + (yTopE - yTopC) * t * t]);
}
return createLatheGeo(pairs, segs || 32);
}
function buildSubstrate() {
var group = new THREE.Group();
group.name = 'Rigid_Substrate_PCB';
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(MOD_W, 0.020, MOD_D, MOD_R, -0.460, { cz: MOD_CZ }),
MAT.pcbMask
)));
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(MOD_W - 0.012, 0.120, MOD_D - 0.012, MOD_R - 0.006, -0.440, { cz: MOD_CZ }),
MAT.pcbCore
)));
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(MOD_W - 0.003, 0.008, MOD_D - 0.003, MOD_R - 0.002, -0.410, { cz: MOD_CZ }),
MAT.copper
)));
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(MOD_W - 0.003, 0.008, MOD_D - 0.003, MOD_R - 0.002, -0.354, { cz: MOD_CZ }),
MAT.copper
)));
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(MOD_W, 0.020, MOD_D, MOD_R, -0.320, { cz: MOD_CZ }),
MAT.pcbMask
)));
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(MOD_W - 0.24, 0.014, MOD_D - 0.24, 0.12, -0.474, { cz: MOD_CZ }),
MAT.frameSat
)));
var botPads = [];
for (var bi = -5; bi <= 5; bi++) {
botPads.push({ x: bi * 0.22, y: -0.463, z: MOD_CZ - 0.81, sx: 0.032, sy: 0.006, sz: 0.032 });
botPads.push({ x: bi * 0.22, y: -0.463, z: MOD_CZ + 0.81, sx: 0.032, sy: 0.006, sz: 0.032 });
}
group.add(buildInstanced(GEO_CYL, MAT.gold, botPads));
var emiRails = [
{ x: 0, y: -0.272, z: -1.07, sx: 2.86, sy: 0.056, sz: 0.08 },
{ x: -1.55, y: -0.272, z: -0.24, sx: 0.08, sy: 0.056, sz: 1.40 },
{ x: 1.55, y: -0.272, z: -0.24, sx: 0.08, sy: 0.056, sz: 1.40 },
{ x: -0.92, y: -0.272, z: 0.59, sx: 1.12, sy: 0.056, sz: 0.08 },
{ x: 0.88, y: -0.272, z: 0.59, sx: 1.18, sy: 0.056, sz: 0.08 }
];
group.add(buildInstanced(GEO_BOX, MAT.frameSat, emiRails));
var standoffs = [
{ x: -1.40, y: -0.270, z: -0.92, sx: 0.048, sy: 0.060, sz: 0.048 },
{ x: 1.40, y: -0.270, z: -0.92, sx: 0.048, sy: 0.060, sz: 0.048 },
{ x: -0.60, y: -0.270, z: 0.44, sx: 0.048, sy: 0.060, sz: 0.048 },
{ x: 0.56, y: -0.270, z: 0.44, sx: 0.048, sy: 0.060, sz: 0.048 }
];
group.add(buildInstanced(GEO_CYL, MAT.alloyLight, standoffs));
var goldPads = [];
var gx, gz;
for (gx = -3; gx <= 3; gx++) {
for (gz = -3; gz <= 3; gz++) {
if (Math.abs(gx) <= 1 && Math.abs(gz) <= 1) continue;
goldPads.push({
x: MAIN_X + gx * 0.105,
y: -0.298,
z: MAIN_Z + gz * 0.105,
sx: 0.058,
sy: 0.004,
sz: 0.058
});
}
}
group.add(makeBox(0.32, 0.004, 0.32, MAT.copper, MAIN_X, -0.298, MAIN_Z));
for (gx = -2; gx <= 2; gx++) {
for (gz = -2; gz <= 2; gz++) {
if (Math.abs(gx) === 0 && Math.abs(gz) === 0) continue;
goldPads.push({
x: UW_X + gx * 0.12,
y: -0.298,
z: UW_Z + gz * 0.12,
sx: 0.050,
sy: 0.004,
sz: 0.050
});
}
}
for (gx = 0; gx < 14; gx++) {
goldPads.push({
x: MAIN_X - 0.195 + gx * 0.030,
y: -0.298,
z: 0.54,
sx: 0.016,
sy: 0.004,
sz: 0.14
});
}
group.add(buildInstanced(GEO_BOX, MAT.gold, goldPads));
var traces = [];
for (var ti = -4; ti <= 4; ti++) {
traces.push({ x: MAIN_X + ti * 0.036, y: -0.2985, z: 0.24, sx: 0.014, sy: 0.003, sz: 0.44 });
}
for (var tj = -2; tj <= 2; tj++) {
traces.push({ x: -0.58, y: -0.2985, z: -0.94 + tj * 0.024, sx: 1.04, sy: 0.003, sz: 0.011 });
traces.push({ x: 0.50, y: -0.2985, z: -0.94 + tj * 0.024, sx: 1.04, sy: 0.003, sz: 0.011 });
}
traces.push({ x: 0.56, y: -0.2985, z: -0.18, sx: 0.016, sy: 0.003, sz: 1.24 });
traces.push({ x: -0.62, y: -0.2985, z: -0.18, sx: 0.016, sy: 0.003, sz: 1.24 });
group.add(buildInstanced(GEO_BOX, MAT.copper, traces));
group.add(makeBox(0.28, 0.036, 0.18, MAT.darkBaffle, MAIN_X - 0.14, -0.282, 0.30));
group.add(makeBox(0.16, 0.028, 0.14, MAT.darkBaffle, MAIN_X + 0.24, -0.286, 0.30));
var icLeads = [];
for (var li = -3; li <= 3; li++) {
icLeads.push({ x: MAIN_X - 0.14 + li * 0.036, y: -0.294, z: 0.205, sx: 0.014, sy: 0.010, sz: 0.024 });
icLeads.push({ x: MAIN_X - 0.14 + li * 0.036, y: -0.294, z: 0.395, sx: 0.014, sy: 0.010, sz: 0.024 });
}
group.add(buildInstanced(GEO_BOX, MAT.alloyLight, icLeads));
var mlccBodies = [];
var mlccCaps = [];
function pushMlcc(x, z, alongX) {
var y = -0.283;
if (alongX) {
mlccBodies.push({ x: x, y: y, z: z, sx: 0.048, sy: 0.032, sz: 0.036 });
mlccCaps.push({ x: x - 0.032, y: y, z: z, sx: 0.018, sy: 0.034, sz: 0.038 });
mlccCaps.push({ x: x + 0.032, y: y, z: z, sx: 0.018, sy: 0.034, sz: 0.038 });
} else {
mlccBodies.push({ x: x, y: y, z: z, sx: 0.036, sy: 0.032, sz: 0.048 });
mlccCaps.push({ x: x, y: y, z: z - 0.032, sx: 0.038, sy: 0.034, sz: 0.018 });
mlccCaps.push({ x: x, y: y, z: z + 0.032, sx: 0.038, sy: 0.034, sz: 0.018 });
}
}
for (var mx = -5; mx <= 5; mx++) {
pushMlcc(mx * 0.22, -0.98, true);
}
for (var m2 = -2; m2 <= 2; m2++) {
pushMlcc(MAIN_X + m2 * 0.11, 0.18, false);
}
for (var m3 = 0; m3 < 5; m3++) {
pushMlcc(0.56, -0.74 + m3 * 0.24, false);
pushMlcc(-0.62, -0.74 + m3 * 0.18, false);
}
group.add(buildInstanced(GEO_BOX, MAT.ceramic, mlccBodies));
group.add(buildInstanced(GEO_BOX, MAT.alloyLight, mlccCaps));
return group;
}
function buildUpperCover() {
var group = new THREE.Group();
group.name = 'Module_Bracket_Cover';
var coverHoles = [
{ type: 'circle', cx: UW_X, cz: UW_Z, r: 0.352, segs: 32 },
{ type: 'circle', cx: MAIN_X, cz: MAIN_Z, r: 0.500, segs: 36 },
{ cx: PERI_X, cz: PERI_WIN_Z, w: 0.650, d: 0.650, r: 0.075 },
{ type: 'circle', cx: FLASH_X, cz: FLASH_Z, r: 0.175, segs: 24 },
{ cx: TOF_X, cz: TOF_Z, w: 0.250, d: 0.400, r: 0.070 }
];
var crownHoles = [
{ type: 'circle', cx: UW_X, cz: UW_Z, r: 0.368, segs: 32 },
{ type: 'circle', cx: MAIN_X, cz: MAIN_Z, r: 0.518, segs: 36 },
{ cx: PERI_X, cz: PERI_WIN_Z, w: 0.680, d: 0.680, r: 0.085 },
{ type: 'circle', cx: FLASH_X, cz: FLASH_Z, r: 0.190, segs: 24 },
{ cx: TOF_X, cz: TOF_Z, w: 0.274, d: 0.424, r: 0.078 }
];
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(MOD_W, 0.485, MOD_D, MOD_R, -0.240, {
cz: MOD_CZ,
holes: [{ cx: 0, cz: MOD_CZ, w: MOD_W - 0.24, d: MOD_D - 0.24, r: 0.11 }]
}),
MAT.housingDark
)));
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(MOD_W + 0.012, 0.100, MOD_D + 0.012, MOD_R + 0.004, 0.145, {
cz: MOD_CZ,
holes: [{ cx: 0, cz: MOD_CZ, w: MOD_W - 0.10, d: MOD_D - 0.10, r: 0.13 }]
}),
MAT.frameSat
)));
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(MOD_W, 0.095, MOD_D, MOD_R, 0.245, {
cz: MOD_CZ,
holes: coverHoles
}),
MAT.bracketMid
)));
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(MOD_W - 0.060, 0.022, MOD_D - 0.060, MOD_R - 0.022, 0.340, {
cz: MOD_CZ,
holes: crownHoles
}),
MAT.alloyLight
)));
var underRibs = [
{ x: -0.62, y: 0.228, z: -0.24, sx: 0.040, sy: 0.034, sz: 1.44 },
{ x: 0.56, y: 0.228, z: -0.24, sx: 0.040, sy: 0.034, sz: 1.44 },
{ x: -1.06, y: 0.228, z: 0.03, sx: 0.80, sy: 0.034, sz: 0.036 }
];
group.add(buildInstanced(GEO_BOX, MAT.housingDark, underRibs));
var flutes = [];
for (var fi = 0; fi < 5; fi++) {
flutes.push({ x: PERI_X, y: 0.365, z: 0.10 + fi * 0.085, sx: 0.58, sy: 0.006, sz: 0.028 });
}
group.add(buildInstanced(GEO_BOX, MAT.frameSat, flutes));
var screws = [
{ x: -1.44, y: 0.364, z: -0.96, sx: 0.036, sy: 0.006, sz: 0.036 },
{ x: 1.44, y: 0.364, z: -0.96, sx: 0.036, sy: 0.006, sz: 0.036 },
{ x: -1.44, y: 0.364, z: 0.48, sx: 0.036, sy: 0.006, sz: 0.036 },
{ x: 1.44, y: 0.364, z: 0.48, sx: 0.036, sy: 0.006, sz: 0.036 }
];
group.add(buildInstanced(GEO_CYL, MAT.metalBright, screws));
return group;
}
function buildCmosSensor() {
var group = new THREE.Group();
group.name = 'CMOS_Image_Sensor';
group.position.set(MAIN_X, 0, MAIN_Z);
var lgaPads = [];
for (var lx = -3; lx <= 3; lx++) {
for (var lz = -3; lz <= 3; lz++) {
if (Math.abs(lx) <= 1 && Math.abs(lz) <= 1) continue;
lgaPads.push({ x: lx * 0.105, y: -0.2915, z: lz * 0.105, sx: 0.052, sy: 0.005, sz: 0.052 });
}
}
group.add(buildInstanced(GEO_BOX, MAT.gold, lgaPads));
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(0.82, 0.048, 0.82, 0.036, -0.289),
MAT.pcbMask
)));
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(0.82, 0.035, 0.82, 0.036, -0.241, {
holes: [{ cx: 0, cz: 0, w: 0.54, d: 0.46, r: 0.016 }]
}),
MAT.pcbCore
)));
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(0.82, 0.034, 0.82, 0.036, -0.206, {
holes: [{ cx: 0, cz: 0, w: 0.70, d: 0.62, r: 0.020 }]
}),
MAT.pcbMask
)));
group.add(makeBox(0.51, 0.004, 0.43, MAT.copper, 0, -0.239, 0));
group.add(makeBox(0.48, 0.023, 0.40, MAT.siliconDie, 0, -0.2255, 0));
var pxTiles = [];
var nx = 16;
var nz = 13;
var spanX = 0.36;
var spanZ = 0.28;
var tileW = spanX / nx * 0.80;
var tileD = spanZ / nz * 0.80;
for (var ix = 0; ix < nx; ix++) {
var px = -spanX * 0.5 + (ix + 0.5) * (spanX / nx);
for (var iz = 0; iz < nz; iz++) {
var pz = -spanZ * 0.5 + (iz + 0.5) * (spanZ / nz);
pxTiles.push({ x: px, y: -0.2125, z: pz, sx: tileW, sy: 0.003, sz: tileD });
}
}
group.add(buildInstanced(GEO_BOX, MAT.pixelTile, pxTiles));
var dieTrim = [
{ x: 0, y: -0.213, z: -0.154, sx: 0.38, sy: 0.003, sz: 0.012 },
{ x: 0, y: -0.213, z: 0.154, sx: 0.38, sy: 0.003, sz: 0.012 },
{ x: -0.194, y: -0.213, z: 0, sx: 0.012, sy: 0.003, sz: 0.32 },
{ x: 0.194, y: -0.213, z: 0, sx: 0.012, sy: 0.003, sz: 0.32 }
];
group.add(buildInstanced(GEO_BOX, MAT.alloyLight, dieTrim));
var bondPads = [];
var wireItems = [];
var wireCurve = new THREE.CubicBezierCurve3(
new THREE.Vector3(0, 0, 0),
new THREE.Vector3(0.012, 0.032, 0),
new THREE.Vector3(0.058, 0.028, 0),
new THREE.Vector3(0.088, 0.008, 0)
);
var wireGeo = new THREE.TubeGeometry(wireCurve, 8, 0.0034, 5, false);
var wIdx, posZ, posX;
for (wIdx = 0; wIdx < 8; wIdx++) {
posZ = -0.140 + (wIdx / 7) * 0.280;
bondPads.push({ x: 0.224, y: -0.213, z: posZ, sx: 0.016, sy: 0.003, sz: 0.014 });
bondPads.push({ x: 0.314, y: -0.2045, z: posZ, sx: 0.028, sy: 0.003, sz: 0.016 });
wireItems.push({ x: 0.224, y: -0.213, z: posZ, ry: 0 });
bondPads.push({ x: -0.224, y: -0.213, z: posZ, sx: 0.016, sy: 0.003, sz: 0.014 });
bondPads.push({ x: -0.314, y: -0.2045, z: posZ, sx: 0.028, sy: 0.003, sz: 0.016 });
wireItems.push({ x: -0.224, y: -0.213, z: posZ, ry: Math.PI });
}
for (wIdx = 0; wIdx < 10; wIdx++) {
posX = -0.180 + (wIdx / 9) * 0.360;
bondPads.push({ x: posX, y: -0.213, z: -0.184, sx: 0.014, sy: 0.003, sz: 0.016 });
bondPads.push({ x: posX, y: -0.2045, z: -0.274, sx: 0.016, sy: 0.003, sz: 0.028 });
wireItems.push({ x: posX, y: -0.213, z: -0.184, ry: Math.PI * 0.5 });
bondPads.push({ x: posX, y: -0.213, z: 0.184, sx: 0.014, sy: 0.003, sz: 0.016 });
bondPads.push({ x: posX, y: -0.2045, z: 0.274, sx: 0.016, sy: 0.003, sz: 0.028 });
wireItems.push({ x: posX, y: -0.213, z: 0.184, ry: -Math.PI * 0.5 });
}
group.add(buildInstanced(GEO_BOX, MAT.gold, bondPads));
group.add(buildInstanced(wireGeo, MAT.gold, wireItems));
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(0.78, 0.014, 0.72, 0.028, -0.172, {
holes: [{ cx: 0, cz: 0, w: 0.64, d: 0.56, r: 0.014 }]
}),
MAT.frameSat
)));
var irGlass = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.010, 0.57), MAT.glassClear);
irGlass.position.set(0, -0.165, 0);
group.add(irGlass);
return group;
}
function buildMainCamera() {
var group = new THREE.Group();
group.name = 'Main_Camera_VCM';
group.position.set(MAIN_X, 0, MAIN_Z);
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(1.04, 0.053, 1.04, 0.08, -0.148, {
holes: [{ type: 'circle', cx: 0, cz: 0, r: 0.370, segs: 36 }]
}),
MAT.housingDark
)));
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(1.04, 0.050, 1.04, 0.08, 0.185, {
holes: [{ type: 'circle', cx: 0, cz: 0, r: 0.370, segs: 36 }]
}),
MAT.bracketMid
)));
var posts = [];
var flexWires = [];
for (var sx = -1; sx <= 1; sx += 2) {
for (var sz = -1; sz <= 1; sz += 2) {
posts.push({ x: sx * 0.455, y: 0.045, z: sz * 0.455, sx: 0.11, sy: 0.280, sz: 0.11 });
flexWires.push({ x: sx * 0.395, y: 0.045, z: sz * 0.395, sx: 0.008, sy: 0.275, sz: 0.008 });
}
}
group.add(buildInstanced(GEO_BOX, MAT.housingDark, posts));
group.add(buildInstanced(GEO_CYL, MAT.gold, flexWires));
var coils = [
{ x: 0, y: 0.045, z: -0.420, sx: 0.52, sy: 0.19, sz: 0.052 },
{ x: 0, y: 0.045, z: 0.420, sx: 0.52, sy: 0.19, sz: 0.052 },
{ x: -0.420, y: 0.045, z: 0, sx: 0.052, sy: 0.19, sz: 0.52 },
{ x: 0.420, y: 0.045, z: 0, sx: 0.052, sy: 0.19, sz: 0.52 }
];
var magnets = [
{ x: 0, y: 0.045, z: -0.482, sx: 0.58, sy: 0.22, sz: 0.048 },
{ x: 0, y: 0.045, z: 0.482, sx: 0.58, sy: 0.22, sz: 0.048 },
{ x: -0.482, y: 0.045, z: 0, sx: 0.048, sy: 0.22, sz: 0.58 },
{ x: 0.482, y: 0.045, z: 0, sx: 0.048, sy: 0.22, sz: 0.58 }
];
group.add(buildInstanced(GEO_BOX, MAT.copper, coils));
group.add(buildInstanced(GEO_BOX, MAT.pcbMask, magnets));
var innerBoreGeo = createLatheGeo([
[0.368, -0.095], [0.394, -0.095],
[0.394, 0.235], [0.368, 0.235],
[0.368, 0.175], [0.376, 0.165], [0.368, 0.155],
[0.368, 0.085], [0.376, 0.075], [0.368, 0.065],
[0.368, -0.015], [0.376, -0.025], [0.368, -0.035],
[0.368, -0.095]
], 36);
group.add(enableShadows(new THREE.Mesh(innerBoreGeo, MAT.darkBaffle)));
var collarGeo = createLatheGeo([
[0.368, 0.235], [0.485, 0.235],
[0.485, 0.362], [0.478, 0.372],
[0.478, 0.396], [0.452, 0.396],
[0.452, 0.418], [0.468, 0.418],
[0.468, 0.432], [0.452, 0.440],
[0.392, 0.440], [0.378, 0.428],
[0.368, 0.428], [0.368, 0.235]
], 40);
group.add(enableShadows(new THREE.Mesh(collarGeo, MAT.alloyLight)));
var topTrimGeo = createLatheGeo([
[0.376, 0.428], [0.396, 0.428],
[0.396, 0.442], [0.376, 0.442],
[0.376, 0.428]
], 36);
group.add(enableShadows(new THREE.Mesh(topTrimGeo, MAT.metalBright)));
var accentRingGeo = createLatheGeo([
[0.453, 0.398], [0.482, 0.398],
[0.482, 0.416], [0.453, 0.416],
[0.453, 0.398]
], 40);
group.add(enableShadows(new THREE.Mesh(accentRingGeo, MAT.accent)));
return group;
}
function buildLensElement(spec) {
var group = new THREE.Group();
group.name = 'Main_Lens_Elem_' + spec.index;
group.position.set(MAIN_X, 0, MAIN_Z);
var rIn = spec.rGlass - 0.008;
var rOut = spec.rRing;
var y0 = spec.yRing0;
var y1 = spec.yRing1;
var ringGeo = createLatheGeo([
[rIn, y0], [rOut, y0],
[rOut, y1 - 0.006], [rOut - 0.008, y1],
[rIn + 0.006, y1], [rIn, y1 - 0.006],
[rIn, y0]
], 32);
group.add(enableShadows(new THREE.Mesh(ringGeo, spec.ringMat)));
var glassMesh = new THREE.Mesh(
createLensGeo(spec.rGlass, spec.yBotC, spec.yBotE, spec.yTopE, spec.yTopC, 32),
MAT.glassLens
);
group.add(glassMesh);
if (spec.hasIris) {
var irisRimGeo = createLatheGeo([
[0.165, y0 - 0.006], [rOut - 0.006, y0 - 0.006],
[rOut - 0.006, y0 + 0.002], [0.165, y0 + 0.002],
[0.165, y0 - 0.006]
], 32);
group.add(enableShadows(new THREE.Mesh(irisRimGeo, MAT.darkBaffle)));
var irisGroup = new THREE.Group();
var blades = [];
for (var bi = 0; bi < 7; bi++) {
var ang = (bi / 7) * Math.PI * 2;
blades.push({
x: Math.cos(ang) * 0.225,
y: y0 + 0.003,
z: Math.sin(ang) * 0.225,
sx: 0.135,
sy: 0.003,
sz: 0.048,
ry: -ang + 0.42
});
}
irisGroup.add(buildInstanced(GEO_BOX, MAT.housingDark, blades));
group.add(irisGroup);
group.userData.onExplode = function (t) {
var u = Number(t);
if (!isFinite(u) || u < 0) u = 0;
if (u > 1.15) u = 1.15;
irisGroup.rotation.y = u * 0.24;
};
}
if (spec.isTop) {
var coverGlass = new THREE.Mesh(
new THREE.CylinderGeometry(spec.rGlass + 0.005, spec.rGlass + 0.005, 0.010, 32),
MAT.glassClear
);
coverGlass.position.set(0, 0.378, 0);
group.add(coverGlass);
var notches = [
{ x: -0.334, y: y1 + 0.001, z: 0, sx: 0.022, sy: 0.004, sz: 0.016 },
{ x: 0.334, y: y1 + 0.001, z: 0, sx: 0.022, sy: 0.004, sz: 0.016 }
];
group.add(buildInstanced(GEO_BOX, MAT.metalBright, notches));
}
return group;
}
function buildUltraWide() {
var group = new THREE.Group();
group.name = 'UltraWide_Camera';
group.position.set(UW_X, 0, UW_Z);
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(0.68, 0.060, 0.68, 0.045, -0.292),
MAT.pcbMask
)));
var basePads = [];
for (var pi = -2; pi <= 2; pi++) {
basePads.push({ x: pi * 0.12, y: -0.280, z: -0.342, sx: 0.042, sy: 0.024, sz: 0.010 });
basePads.push({ x: pi * 0.12, y: -0.280, z: 0.342, sx: 0.042, sy: 0.024, sz: 0.010 });
}
group.add(buildInstanced(GEO_BOX, MAT.gold, basePads));
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(0.74, 0.464, 0.74, 0.06, -0.232, {
holes: [{ type: 'circle', cx: 0, cz: 0, r: 0.255, segs: 28 }]
}),
MAT.housingDark
)));
var uwCoils = [
{ x: 0, y: 0.00, z: -0.372, sx: 0.42, sy: 0.14, sz: 0.014 },
{ x: 0, y: 0.00, z: 0.372, sx: 0.42, sy: 0.14, sz: 0.014 },
{ x: -0.372, y: 0.00, z: 0, sx: 0.014, sy: 0.14, sz: 0.42 },
{ x: 0.372, y: 0.00, z: 0, sx: 0.014, sy: 0.14, sz: 0.42 }
];
group.add(buildInstanced(GEO_BOX, MAT.copper, uwCoils));
var uwBarrelGeo = createLatheGeo([
[0.245, 0.232], [0.335, 0.232],
[0.335, 0.365], [0.326, 0.382],
[0.326, 0.405], [0.312, 0.415],
[0.262, 0.415], [0.248, 0.402],
[0.248, 0.352], [0.220, 0.338],
[0.220, 0.280], [0.190, 0.265],
[0.190, 0.232], [0.245, 0.232]
], 32);
group.add(enableShadows(new THREE.Mesh(uwBarrelGeo, MAT.alloyLight)));
var uwBaffleGeo = createLatheGeo([
[0.145, 0.235], [0.244, 0.235],
[0.244, 0.365], [0.225, 0.365],
[0.215, 0.330], [0.178, 0.300],
[0.145, 0.260], [0.145, 0.235]
], 28);
group.add(enableShadows(new THREE.Mesh(uwBaffleGeo, MAT.darkBaffle)));
var uwBack = enableShadows(new THREE.Mesh(
new THREE.CylinderGeometry(0.140, 0.140, 0.012, 24),
MAT.siliconDie
));
uwBack.position.set(0, 0.238, 0);
group.add(uwBack);
group.add(new THREE.Mesh(createLensGeo(0.205, 0.285, 0.272, 0.296, 0.312, 28), MAT.glassLens));
group.add(new THREE.Mesh(createLensGeo(0.242, 0.352, 0.336, 0.366, 0.394, 30), MAT.glassLens));
var uwCover = new THREE.Mesh(new THREE.CylinderGeometry(0.258, 0.258, 0.009, 30), MAT.glassClear);
uwCover.position.set(0, 0.402, 0);
group.add(uwCover);
return group;
}
function buildPeriscope() {
var group = new THREE.Group();
group.name = 'Periscope_Telephoto';
group.position.set(PERI_X, 0, PERI_WIN_Z);
var barrelLen = 1.22;
var barrelCz = 0.25; // spans local z in [-0.36, +0.86]
var barrelW = 0.74;  // spans local x in [-0.37, +0.37]
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(barrelW, 0.048, barrelLen, 0.05, -0.292, { cz: barrelCz }),
MAT.housingDark
)));
group.add(makeBox(0.055, 0.440, barrelLen - 0.04, MAT.housingDark, -0.342, -0.024, barrelCz));
group.add(makeBox(barrelW - 0.04, 0.440, 0.055, MAT.housingDark, 0, -0.024, -0.332));
group.add(makeBox(barrelW - 0.04, 0.440, 0.055, MAT.housingDark, 0, -0.024, 0.832));
var rightCage = [
{ x: 0.342, y: -0.214, z: barrelCz, sx: 0.055, sy: 0.060, sz: barrelLen - 0.06 },
{ x: 0.342, y: 0.170, z: barrelCz, sx: 0.055, sy: 0.052, sz: barrelLen - 0.06 },
{ x: 0.342, y: -0.024, z: -0.305, sx: 0.055, sy: 0.380, sz: 0.085 },
{ x: 0.342, y: -0.024, z: 0.260, sx: 0.055, sy: 0.380, sz: 0.048 },
{ x: 0.342, y: -0.024, z: 0.800, sx: 0.055, sy: 0.380, sz: 0.095 }
];
group.add(buildInstanced(GEO_BOX, MAT.bracketMid, rightCage));
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(barrelW, 0.038, barrelLen, 0.05, 0.196, {
cz: barrelCz,
holes: [
{ cx: 0, cz: 0, w: 0.48, d: 0.48, r: 0.035 },
{ cx: 0, cz: 0.50, w: 0.40, d: 0.36, r: 0.035 }
]
}),
MAT.bracketMid
)));
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(0.62, 0.145, 0.62, 0.060, 0.234, {
holes: [{ cx: 0, cz: 0, w: 0.46, d: 0.46, r: 0.032 }]
}),
MAT.alloyLight
)));
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(0.58, 0.036, 0.58, 0.052, 0.379, {
holes: [{ cx: 0, cz: 0, w: 0.44, d: 0.44, r: 0.030 }]
}),
MAT.metalBright
)));
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(0.475, 0.140, 0.475, 0.030, 0.240, {
holes: [{ cx: 0, cz: 0, w: 0.425, d: 0.425, r: 0.024 }]
}),
MAT.darkBaffle
)));
var sqGlass = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.010, 0.43), MAT.glassClear);
sqGlass.position.set(0, 0.386, 0);
group.add(sqGlass);
var prismShape = new THREE.Shape();
prismShape.moveTo(-0.20, 0.20);  // back-top
prismShape.lineTo(0.20, -0.20);  // front-bottom
prismShape.lineTo(0.20, 0.20);   // front-top
prismShape.closePath();
var prismGeo = new THREE.ExtrudeGeometry(prismShape, { depth: 0.44, bevelEnabled: false });
prismGeo.translate(0, 0, -0.22);
prismGeo.rotateY(-Math.PI * 0.5); // maps shape X -> +Z, shape Y -> +Y
var prismGlass = new THREE.Mesh(prismGeo, MAT.glassLens);
group.add(prismGlass);
var mirrorPlate = makeBox(0.43, 0.012, 0.562, MAT.mirror, 0, -0.008, -0.008);
mirrorPlate.rotation.x = Math.PI * 0.25;
group.add(mirrorPlate);
var cradleShape = new THREE.Shape();
cradleShape.moveTo(-0.22, 0.16);
cradleShape.lineTo(-0.22, -0.22);
cradleShape.lineTo(0.16, -0.22);
cradleShape.closePath();
var cradleGeo = new THREE.ExtrudeGeometry(cradleShape, { depth: 0.46, bevelEnabled: false });
cradleGeo.translate(0, 0, -0.23);
cradleGeo.rotateY(-Math.PI * 0.5);
group.add(enableShadows(new THREE.Mesh(cradleGeo, MAT.pcbMask)));
group.add(makeBox(0.30, 0.028, 0.16, MAT.copper, 0, -0.228, -0.14));
var rodGeo = new THREE.CylinderGeometry(0.017, 0.017, 0.50, 12);
rodGeo.rotateX(Math.PI * 0.5);
var rodL = enableShadows(new THREE.Mesh(rodGeo, MAT.metalBright));
rodL.position.set(-0.22, -0.175, 0.48);
group.add(rodL);
var rodR = enableShadows(new THREE.Mesh(rodGeo, MAT.metalBright));
rodR.position.set(0.22, -0.175, 0.48);
group.add(rodR);
var focusCarriage = new THREE.Group();
focusCarriage.position.set(0, 0, 0);
focusCarriage.add(makeBox(0.50, 0.055, 0.34, MAT.frameSat, 0, -0.175, 0.44));
var hBarrelGeo = createLatheGeo([
[0.165, -0.16], [0.205, -0.16],
[0.205, 0.16], [0.165, 0.16],
[0.165, -0.16]
], 28);
hBarrelGeo.rotateX(Math.PI * 0.5);
var hBarrel = enableShadows(new THREE.Mesh(hBarrelGeo, MAT.darkBaffle));
hBarrel.position.set(0, 0.00, 0.44);
focusCarriage.add(hBarrel);
var pLensSpecs = [
{ z: 0.31, bC: -0.020, bE: -0.012, tE: 0.012, tC: 0.024 },
{ z: 0.44, bC: -0.014, bE: -0.022, tE: 0.016, tC: 0.022 },
{ z: 0.57, bC: -0.018, bE: -0.010, tE: 0.010, tC: 0.020 }
];
for (var pl = 0; pl < pLensSpecs.length; pl++) {
var ps = pLensSpecs[pl];
var plGeo = createLensGeo(0.162, ps.bC, ps.bE, ps.tE, ps.tC, 24);
plGeo.rotateX(Math.PI * 0.5);
var plMesh = new THREE.Mesh(plGeo, MAT.glassLens);
plMesh.position.set(0, 0.00, ps.z);
focusCarriage.add(plMesh);
}
focusCarriage.add(makeBox(0.030, 0.15, 0.28, MAT.copper, 0.235, -0.02, 0.44));
group.add(focusCarriage);
group.add(makeBox(0.46, 0.38, 0.045, MAT.pcbMask, 0, -0.01, 0.77));
group.add(makeBox(0.32, 0.26, 0.014, MAT.siliconDie, 0, -0.01, 0.742));
group.add(makeBox(0.24, 0.19, 0.006, MAT.pixelTile, 0, -0.01, 0.733));
var pPads = [];
for (var pp = -2; pp <= 2; pp++) {
pPads.push({ x: pp * 0.075, y: -0.21, z: 0.77, sx: 0.032, sy: 0.028, sz: 0.050 });
}
group.add(buildInstanced(GEO_BOX, MAT.gold, pPads));
group.userData.onExplode = function (t) {
var u = Number(t);
if (!isFinite(u) || u < 0) u = 0;
if (u > 1.15) u = 1.15;
focusCarriage.position.z = u * 0.065;
};
return group;
}
function buildFpcAssembly() {
var group = new THREE.Group();
group.name = 'FPC_Flex_And_BTB';
var z0 = 0.47;
var z1 = 1.38;
var fpcW = 0.44;
var thick = 0.022;
function fpcCenterY(z) {
if (z <= 0.66) return -0.285;
if (z >= 1.04) return -0.420;
var s = (z - 0.66) / (1.04 - 0.66);
return -0.285 - 0.135 * (0.5 - 0.5 * Math.cos(Math.PI * s));
}
function createRibbonGeo(width, yOff, thickness, zStart, zEnd) {
var steps = 26;
var topPts = [];
var botPts = [];
var i, z, y, dz, dy, len, nx, ny;
for (i = 0; i <= steps; i++) {
z = zStart + (i / steps) * (zEnd - zStart);
y = fpcCenterY(z);
var zA = Math.max(zStart, z - 0.008);
var zB = Math.min(zEnd, z + 0.008);
dz = zB - zA;
dy = fpcCenterY(zB) - fpcCenterY(zA);
len = Math.sqrt(dz * dz + dy * dy) || 1;
nx = -dy / len;
ny = dz / len;
topPts.push([z + nx * (yOff + thickness * 0.5), y + ny * (yOff + thickness * 0.5)]);
botPts.push([z + nx * (yOff - thickness * 0.5), y + ny * (yOff - thickness * 0.5)]);
}
var shape = new THREE.Shape();
shape.moveTo(botPts[0][0], botPts[0][1]);
for (i = 1; i <= steps; i++) shape.lineTo(botPts[i][0], botPts[i][1]);
for (i = steps; i >= 0; i--) shape.lineTo(topPts[i][0], topPts[i][1]);
shape.closePath();
var geo = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false });
geo.translate(0, 0, -width * 0.5);
geo.rotateY(-Math.PI * 0.5);
return geo;
}
var ribbonMesh = enableShadows(new THREE.Mesh(
createRibbonGeo(fpcW, 0, thick, z0, z1),
MAT.fpcFlex
));
ribbonMesh.position.x = MAIN_X;
group.add(ribbonMesh);
var traceGeo = createRibbonGeo(0.012, thick * 0.5 + 0.0022, 0.0036, z0 + 0.06, 1.18);
var traceInst = [];
for (var ti = 0; ti < 10; ti++) {
traceInst.push({ x: MAIN_X - 0.162 + ti * 0.036, y: 0, z: 0 });
}
group.add(buildInstanced(traceGeo, MAT.copper, traceInst));
var fingers = [];
for (var fi = 0; fi < 14; fi++) {
fingers.push({
x: MAIN_X - 0.195 + fi * 0.030,
y: -0.273,
z: 0.525,
sx: 0.016,
sy: 0.004,
sz: 0.095
});
}
group.add(buildInstanced(GEO_BOX, MAT.gold, fingers));
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(0.54, 0.022, 0.34, 0.03, -0.453, { cx: MAIN_X, cz: 1.24 }),
MAT.frameSat
)));
var btbCz = 1.26;
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(0.52, 0.068, 0.22, 0.022, -0.409, {
cx: MAIN_X,
cz: btbCz,
holes: [{ cx: MAIN_X, cz: btbCz, w: 0.40, d: 0.125, r: 0.012 }]
}),
MAT.darkBaffle
)));
group.add(makeBox(0.35, 0.056, 0.050, MAT.pcbMask, MAIN_X, -0.378, btbCz));
var btbPins = [];
for (var bi = 0; bi < 14; bi++) {
var px = MAIN_X - 0.169 + bi * 0.026;
btbPins.push({ x: px, y: -0.366, z: btbCz - 0.058, sx: 0.010, sy: 0.048, sz: 0.016 });
btbPins.push({ x: px, y: -0.366, z: btbCz + 0.058, sx: 0.010, sy: 0.048, sz: 0.016 });
btbPins.push({ x: px, y: -0.404, z: btbCz - 0.118, sx: 0.010, sy: 0.012, sz: 0.024 });
btbPins.push({ x: px, y: -0.404, z: btbCz + 0.118, sx: 0.010, sy: 0.012, sz: 0.024 });
}
group.add(buildInstanced(GEO_BOX, MAT.gold, btbPins));
var holdDowns = [
{ x: MAIN_X - 0.264, y: -0.382, z: btbCz, sx: 0.022, sy: 0.052, sz: 0.16 },
{ x: MAIN_X + 0.264, y: -0.382, z: btbCz, sx: 0.022, sy: 0.052, sz: 0.16 }
];
group.add(buildInstanced(GEO_BOX, MAT.metalBright, holdDowns));
return group;
}
function buildLedFlash() {
var group = new THREE.Group();
group.name = 'LED_Flash_Module';
group.position.set(FLASH_X, 0, FLASH_Z);
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(0.29, 0.085, 0.29, 0.03, -0.292),
MAT.pcbMask
)));
var flPads = [
{ x: -0.075, y: -0.292, z: 0, sx: 0.09, sy: 0.006, sz: 0.22 },
{ x: 0.075, y: -0.292, z: 0, sx: 0.09, sy: 0.006, sz: 0.22 }
];
group.add(buildInstanced(GEO_BOX, MAT.gold, flPads));
var tower = enableShadows(new THREE.Mesh(
new THREE.CylinderGeometry(0.140, 0.145, 0.425, 24),
MAT.bracketMid
));
tower.position.set(0, 0.005, 0);
group.add(tower);
var cupGeo = createLatheGeo([
[0.068, 0.218], [0.165, 0.218],
[0.165, 0.352], [0.156, 0.362],
[0.142, 0.362], [0.142, 0.324],
[0.120, 0.280], [0.090, 0.244],
[0.068, 0.226], [0.068, 0.218]
], 28);
group.add(enableShadows(new THREE.Mesh(cupGeo, MAT.mirror)));
group.add(makeBox(0.056, 0.018, 0.096, MAT.ceramic, -0.034, 0.230, 0));
group.add(makeBox(0.056, 0.018, 0.096, MAT.gold, 0.034, 0.230, 0));
var fresnelGeo = createLatheGeo([
[0.000, 0.328], [0.140, 0.328],
[0.140, 0.346], [0.118, 0.356], [0.116, 0.344],
[0.088, 0.356], [0.086, 0.344],
[0.058, 0.356], [0.056, 0.344],
[0.026, 0.358], [0.000, 0.360]
], 28);
group.add(new THREE.Mesh(fresnelGeo, MAT.glassFresnel));
return group;
}
function buildLaserTof() {
var group = new THREE.Group();
group.name = 'Laser_ToF_Rangefinder';
group.position.set(TOF_X, 0, TOF_Z);
var tofPads = [];
for (var tx = -1; tx <= 1; tx += 2) {
for (var tz = -2; tz <= 2; tz++) {
tofPads.push({ x: tx * 0.075, y: -0.291, z: tz * 0.072, sx: 0.038, sy: 0.006, sz: 0.032 });
}
}
group.add(buildInstanced(GEO_BOX, MAT.gold, tofPads));
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(0.228, 0.520, 0.376, 0.055, -0.288),
MAT.pcbMask
)));
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(0.236, 0.240, 0.384, 0.058, -0.140),
MAT.frameSat
)));
group.add(enableShadows(new THREE.Mesh(
createPlateGeo(0.228, 0.130, 0.376, 0.058, 0.232, {
holes: [
{ type: 'circle', cx: 0, cz: -0.090, r: 0.062, segs: 22 },
{ type: 'circle', cx: 0, cz: 0.090, r: 0.068, segs: 22 }
]
}),
MAT.darkBaffle
)));
group.add(makeBox(0.18, 0.012, 0.026, MAT.alloyLight, 0, 0.364, 0));
var vcselDie = enableShadows(new THREE.Mesh(
new THREE.CylinderGeometry(0.036, 0.036, 0.016, 18),
MAT.copper
));
vcselDie.position.set(0, 0.258, -0.090);
group.add(vcselDie);
var spadDie = enableShadows(new THREE.Mesh(
new THREE.CylinderGeometry(0.044, 0.044, 0.016, 18),
MAT.siliconDie
));
spadDie.position.set(0, 0.258, 0.090);
group.add(spadDie);
var ringE = enableShadows(new THREE.Mesh(
createLatheGeo([[0.050, 0.340], [0.062, 0.340], [0.062, 0.364], [0.050, 0.364], [0.050, 0.340]], 20),
MAT.metalBright
));
ringE.position.set(0, 0, -0.090);
group.add(ringE);
var ringR = enableShadows(new THREE.Mesh(
createLatheGeo([[0.055, 0.340], [0.068, 0.340], [0.068, 0.364], [0.055, 0.364], [0.055, 0.340]], 20),
MAT.metalBright
));
ringR.position.set(0, 0, 0.090);
group.add(ringR);
var lensE = new THREE.Mesh(createLensGeo(0.050, 0.336, 0.330, 0.344, 0.358, 20), MAT.glassLens);
lensE.position.set(0, 0, -0.090);
group.add(lensE);
var lensR = new THREE.Mesh(createLensGeo(0.055, 0.338, 0.332, 0.346, 0.358, 20), MAT.glassLens);
lensR.position.set(0, 0, 0.090);
group.add(lensR);
return group;
}
var parts = [];
parts.push({
id: 'holder',
obj: buildSubstrate(),
ex: [0, -1.65, 0]
});
parts.push({
id: 'fpc',
obj: buildFpcAssembly(),
ex: [0, -1.05, 1.45]
});
parts.push({
id: 'cis',
obj: buildCmosSensor(),
ex: [0, -0.78, 0]
});
parts.push({
id: 'main',
obj: buildMainCamera(),
ex: [0, 0.12, 0]
});
var lensSpecs = [
{
index: 1, rGlass: 0.312, rRing: 0.350, yRing0: -0.074, yRing1: -0.010,
yBotC: -0.056, yBotE: -0.072, yTopE: -0.022, yTopC: -0.008,
ringMat: MAT.pcbMask, exY: 0.76
},
{
index: 2, rGlass: 0.288, rRing: 0.346, yRing0: 0.016, yRing1: 0.078,
yBotC: 0.032, yBotE: 0.018, yTopE: 0.058, yTopC: 0.076,
ringMat: MAT.housingDark, exY: 1.04
},
{
index: 3, rGlass: 0.266, rRing: 0.344, yRing0: 0.104, yRing1: 0.162,
yBotC: 0.104, yBotE: 0.122, yTopE: 0.144, yTopC: 0.162,
ringMat: MAT.darkBaffle, hasIris: true, exY: 1.32
},
{
index: 4, rGlass: 0.296, rRing: 0.348, yRing0: 0.186, yRing1: 0.252,
yBotC: 0.206, yBotE: 0.188, yTopE: 0.224, yTopC: 0.252,
ringMat: MAT.bracketMid, exY: 1.60
},
{
index: 5, rGlass: 0.316, rRing: 0.354, yRing0: 0.282, yRing1: 0.386,
yBotC: 0.304, yBotE: 0.284, yTopE: 0.326, yTopC: 0.364,
ringMat: MAT.housingDark, isTop: true, exY: 1.90
}
];
for (var li = 0; li < lensSpecs.length; li++) {
parts.push({
id: 'lens',
obj: buildLensElement(lensSpecs[li]),
ex: [0, lensSpecs[li].exY, 0]
});
}
parts.push({
id: 'uw',
obj: buildUltraWide(),
ex: [-1.08, 0.42, -0.22]
});
parts.push({
id: 'peri',
obj: buildPeriscope(),
ex: [1.12, 0.34, 0.16]
});
parts.push({
id: 'flash',
obj: buildLedFlash(),
ex: [-1.18, 0.48, 0.88]
});
parts.push({
id: 'flash',
obj: buildLaserTof(),
ex: [-0.68, 0.18, 1.02]
});
parts.push({
id: 'holder',
obj: buildUpperCover(),
ex: [0, 2.72, 0]
});
return parts;
};
