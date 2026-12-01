window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;
window.GEMINI_MODELS.cowos_pkg = function (THREE) {
'use strict';
var _mat4 = new THREE.Matrix4();
var _pos = new THREE.Vector3();
var _quat = new THREE.Quaternion();
var _euler = new THREE.Euler();
var _scale = new THREE.Vector3();
function stdMat(hex, roughness, metalness, extra) {
var opts = {
color: hex,
roughness: roughness,
metalness: metalness
};
if (extra) {
if (extra.transparent !== undefined) opts.transparent = extra.transparent;
if (extra.opacity !== undefined) opts.opacity = extra.opacity;
if (extra.depthWrite !== undefined) opts.depthWrite = extra.depthWrite;
}
return new THREE.MeshStandardMaterial(opts);
}
var MAT = {
grayDarkest: stdMat(0x4c545d, 0.56, 0.12), // Adhesive, buildup dielectric, passivation
grayMask:    stdMat(0x555d67, 0.44, 0.14), // Substrate solder mask, dark relief
graySilicon: stdMat(0x5f6770, 0.22, 0.70), // Monolithic silicon interposer, sub-tiles
grayDie:     stdMat(0x68707a, 0.20, 0.72), // Compute die wafer body, HBM base die
grayMid:     stdMat(0x737c85, 0.24, 0.68), // Compute clusters, HBM even DRAM, machined step
grayMidLt:   stdMat(0x7e8790, 0.24, 0.68), // HBM odd DRAM, HBM PHY, boss accents
grayMetal:   stdMat(0x87909a, 0.28, 0.78), // Stiffener ring, lid skirt, die seal, HBM top
grayLid:     stdMat(0x919aa3, 0.24, 0.80), // Heat spreader lid deck, BGA balls, MLCC caps
grayBright:  stdMat(0x9aa3ad, 0.20, 0.84), // Lid crown, micro-bumps, C4 bumps, bright trim
copperBright: stdMat(0xb87333, 0.24, 0.84), // Fine RDL traces, TSVs, TIVs, bus lanes
copperSatin:  stdMat(0xb87333, 0.34, 0.76), // Substrate power planes, pads, lid pedestal
beigeCore:    stdMat(0xc9a66b, 0.54, 0.06), // Substrate core, organic RDL polymer, MLCC body
beigeMetal:   stdMat(0xc9a66b, 0.28, 0.72), // BGA SMD pads, MLCC land pads, Pin-1 fiducials
underfill:    stdMat(0xc9a66b, 0.24, 0.05, { transparent: true, opacity: 0.36, depthWrite: false }),
underfillRim: stdMat(0xc9a66b, 0.30, 0.06, { transparent: true, opacity: 0.44, depthWrite: false }),
timPad:       stdMat(0x7e8790, 0.30, 0.56, { transparent: true, opacity: 0.78 }),
timRib:       stdMat(0x919aa3, 0.26, 0.68, { transparent: true, opacity: 0.86 }),
accentVermilion: stdMat(0xc8102e, 0.28, 0.36)
};
function enableShadows(obj) {
obj.castShadow = true;
obj.receiveShadow = true;
return obj;
}
var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
var GEO_BALL_BGA = new THREE.SphereGeometry(0.024, 7, 5);
var GEO_BALL_C4 = new THREE.SphereGeometry(0.015, 6, 4);
var GEO_BALL_UBUMP = new THREE.SphereGeometry(0.0075, 6, 4);
var GEO_BALL_HBM_UB = new THREE.SphereGeometry(0.0065, 6, 4);
var GEO_BALL_MINI_BGA = new THREE.SphereGeometry(0.014, 6, 4);
var GEO_BALL_MINI_C4 = new THREE.SphereGeometry(0.011, 6, 4);
var GEO_BALL_MINI_UB = new THREE.SphereGeometry(0.0058, 6, 4);
var GEO_CYL_PAD = new THREE.CylinderGeometry(1, 1, 1, 6, 1, false);
var GEO_CYL_COLLAR = new THREE.CylinderGeometry(1, 1, 1, 8, 1, false);
var GEO_CYL_OPEN = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true);
function createRoundedRectShape(w, d, r, pin1Chamfer) {
var hw = w * 0.5;
var hd = d * 0.5;
var rr = Math.min(r || 0, hw * 0.45, hd * 0.45);
var c0 = pin1Chamfer > 0 ? Math.min(pin1Chamfer, hw * 0.45, hd * 0.45) : rr;
var shape = new THREE.Shape();
shape.moveTo(-hw + c0, -hd);
shape.lineTo(hw - rr, -hd);
if (rr > 0) shape.quadraticCurveTo(hw, -hd, hw, -hd + rr);
shape.lineTo(hw, hd - rr);
if (rr > 0) shape.quadraticCurveTo(hw, hd, hw - rr, hd);
shape.lineTo(-hw + rr, hd);
if (rr > 0) shape.quadraticCurveTo(-hw, hd, -hw, hd - rr);
shape.lineTo(-hw, -hd + c0);
if (pin1Chamfer > 0) {
shape.lineTo(-hw + c0, -hd);
} else if (rr > 0) {
shape.quadraticCurveTo(-hw, -hd, -hw + rr, -hd);
}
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
function createExtrudedSlabGeometry(w, h, d, r, yBottom, opts) {
opts = opts || {};
var bevelSize = opts.bevelSize || 0;
var bevelThickness = opts.bevelThickness || 0;
var pin1Chamfer = opts.pin1Chamfer || 0;
var holes = opts.holes || null;
var bevelEnabled = bevelSize > 0 && bevelThickness > 0 && h > bevelThickness * 2.1;
var innerW = bevelEnabled ? w - bevelSize * 2 : w;
var innerD = bevelEnabled ? d - bevelSize * 2 : d;
var innerR = Math.max(0, (r || 0) - (bevelEnabled ? bevelSize : 0));
var innerChamfer = pin1Chamfer > 0 ? Math.max(0.005, pin1Chamfer - (bevelEnabled ? bevelSize : 0)) : 0;
var depth = bevelEnabled ? h - bevelThickness * 2 : h;
var shape = createRoundedRectShape(innerW, innerD, innerR, innerChamfer);
if (holes && holes.length > 0) {
for (var i = 0; i < holes.length; i++) {
var hl = holes[i];
var hw = hl.w + (bevelEnabled ? bevelSize * 2 : 0);
var hd = hl.d + (bevelEnabled ? bevelSize * 2 : 0);
shape.holes.push(createRoundedHolePath(hl.cx, -hl.cz, hw, hd, hl.r || 0));
}
}
var geo = new THREE.ExtrudeGeometry(shape, {
depth: depth,
bevelEnabled: bevelEnabled,
bevelThickness: bevelEnabled ? bevelThickness : 0,
bevelSize: bevelEnabled ? bevelSize : 0,
bevelSegments: bevelEnabled ? (opts.bevelSegments || 2) : 0,
curveSegments: opts.curveSegments || 4
});
geo.rotateX(-Math.PI * 0.5);
geo.translate(0, yBottom + (bevelEnabled ? bevelThickness : 0), 0);
return geo;
}
function createTriangleSlabGeometry(x0, z0, x1, z1, x2, z2, yBottom, h) {
var shape = new THREE.Shape();
shape.moveTo(x0, -z0);
shape.lineTo(x1, -z1);
shape.lineTo(x2, -z2);
shape.closePath();
var geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
geo.rotateX(-Math.PI * 0.5);
geo.translate(0, yBottom, 0);
return geo;
}
function makeBoxMesh(w, h, d, mat, x, y, z) {
var m = new THREE.Mesh(GEO_UNIT_BOX, mat);
m.scale.set(w, h, d);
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
var PKG_CX = -0.52;
var ROUTE_CX = 1.42;
var SUB_W = 2.72;
var SUB_D = 2.72;
var SUB_Y0 = -0.180;
var SUB_Y1 = -0.050;
var INT_W = 2.04;
var INT_D = 1.56;
var INT_Y0 = -0.012;
var INT_Y1 = 0.052;
var DIE_W = 0.60;
var DIE_D = 1.24;
var DIE_CX = 0.34;
var DIE_EX_X = 0.24;
var HBM_BASE_W = 0.28;
var HBM_BASE_D = 0.30;
var HBM_DRAM_W = 0.255;
var HBM_DRAM_D = 0.275;
var HBM_CX = 0.84;
var HBM_ZS = [-0.51, -0.17, 0.17, 0.51];
var HBM_ZFAN = [-0.21, -0.07, 0.07, 0.21];
var HBM_EX_X = 0.48;
var RING_OUTER = 2.66;
var RING_WIN_W = 2.38;
var RING_WIN_D = 2.22;
var BGA_GRID_N = 17;
var BGA_SPAN = 2.48;
function collectBgaCoords() {
var coords = [];
var pitch = BGA_SPAN / (BGA_GRID_N - 1);
var halfSpan = BGA_SPAN * 0.5;
var mid = (BGA_GRID_N - 1) * 0.5;
for (var ix = 0; ix < BGA_GRID_N; ix++) {
for (var iz = 0; iz < BGA_GRID_N; iz++) {
var cornerDist = Math.abs(ix - mid) + Math.abs(iz - mid);
if (cornerDist > 14.2) continue;
var bx = -halfSpan + ix * pitch;
var bz = -halfSpan + iz * pitch;
if (Math.abs(bx) < 0.38 && Math.abs(bz) < 0.34) continue;
coords.push({ x: bx, z: bz });
}
}
return coords;
}
var BGA_COORDS = collectBgaCoords();
function buildBgaGrid() {
var group = new THREE.Group();
group.name = 'BGA_Solder_Ball_Grid';
group.position.set(PKG_CX, 0, 0);
var balls = [];
for (var i = 0; i < BGA_COORDS.length; i++) {
balls.push({
x: BGA_COORDS[i].x,
y: -0.205,
z: BGA_COORDS[i].z,
sx: 1.0,
sy: 0.86,
sz: 1.0
});
}
group.add(buildInstanced(GEO_BALL_BGA, MAT.grayLid, balls));
return group;
}
function buildSubstrate() {
var group = new THREE.Group();
group.name = 'Organic_ABF_Substrate';
group.position.set(PKG_CX, 0, 0);
var cornerR = 0.06;
var pin1Chamfer = 0.15;
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(SUB_W, 0.012, SUB_D, cornerR, SUB_Y0, {
bevelSize: 0.003, bevelThickness: 0.0025, pin1Chamfer: pin1Chamfer, curveSegments: 4
}),
MAT.grayMask
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(SUB_W - 0.008, 0.032, SUB_D - 0.008, cornerR - 0.004, -0.168, {
pin1Chamfer: pin1Chamfer - 0.004, curveSegments: 4
}),
MAT.grayDarkest
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(SUB_W - 0.002, 0.004, SUB_D - 0.002, cornerR - 0.001, -0.158, {
pin1Chamfer: pin1Chamfer - 0.001, curveSegments: 4
}),
MAT.copperSatin
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(SUB_W - 0.002, 0.004, SUB_D - 0.002, cornerR - 0.001, -0.146, {
pin1Chamfer: pin1Chamfer - 0.001, curveSegments: 4
}),
MAT.copperSatin
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(SUB_W, 0.042, SUB_D, cornerR, -0.136, {
pin1Chamfer: pin1Chamfer, curveSegments: 4
}),
MAT.beigeCore
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(SUB_W - 0.008, 0.032, SUB_D - 0.008, cornerR - 0.004, -0.094, {
pin1Chamfer: pin1Chamfer - 0.004, curveSegments: 4
}),
MAT.grayDarkest
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(SUB_W - 0.002, 0.004, SUB_D - 0.002, cornerR - 0.001, -0.086, {
pin1Chamfer: pin1Chamfer - 0.001, curveSegments: 4
}),
MAT.copperSatin
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(SUB_W - 0.002, 0.004, SUB_D - 0.002, cornerR - 0.001, -0.074, {
pin1Chamfer: pin1Chamfer - 0.001, curveSegments: 4
}),
MAT.copperSatin
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(SUB_W, 0.012, SUB_D, cornerR, -0.062, {
bevelSize: 0.003, bevelThickness: 0.0025, pin1Chamfer: pin1Chamfer, curveSegments: 4
}),
MAT.grayMask
)));
var bgaPads = [];
for (var bi = 0; bi < BGA_COORDS.length; bi++) {
bgaPads.push({
x: BGA_COORDS[bi].x,
y: -0.182,
z: BGA_COORDS[bi].z,
sx: 0.025,
sy: 0.004,
sz: 0.025
});
}
group.add(buildInstanced(GEO_CYL_PAD, MAT.beigeMetal, bgaPads));
var lscBodies = [];
var lscCaps = [];
for (var lx = -1.5; lx <= 1.5; lx += 1.0) {
for (var lz = -1; lz <= 1; lz += 1.0) {
var cx = lx * 0.16;
var cz = lz * 0.16;
lscBodies.push({ x: cx, y: -0.194, z: cz, sx: 0.054, sy: 0.024, sz: 0.038 });
lscCaps.push({ x: cx - 0.031, y: -0.194, z: cz, sx: 0.014, sy: 0.025, sz: 0.040 });
lscCaps.push({ x: cx + 0.031, y: -0.194, z: cz, sx: 0.014, sy: 0.025, sz: 0.040 });
}
}
group.add(buildInstanced(GEO_UNIT_BOX, MAT.beigeCore, lscBodies));
group.add(buildInstanced(GEO_UNIT_BOX, MAT.grayLid, lscCaps));
var c4Pads = [];
var c4NX = 14;
var c4NZ = 10;
for (var px = 0; px < c4NX; px++) {
var u = -0.92 + (px / (c4NX - 1)) * 1.84;
for (var pz = 0; pz < c4NZ; pz++) {
var v = -0.68 + (pz / (c4NZ - 1)) * 1.36;
c4Pads.push({ x: u, y: SUB_Y1 + 0.0015, z: v, sx: 0.019, sy: 0.003, sz: 0.019 });
}
}
group.add(buildInstanced(GEO_CYL_PAD, MAT.copperSatin, c4Pads));
var fpFrame = [
{ x: 0, y: SUB_Y1 + 0.0012, z: -0.80, sx: 2.08, sy: 0.0024, sz: 0.012 },
{ x: 0, y: SUB_Y1 + 0.0012, z:  0.80, sx: 2.08, sy: 0.0024, sz: 0.012 },
{ x: -1.04, y: SUB_Y1 + 0.0012, z: 0, sx: 0.012, sy: 0.0024, sz: 1.61 },
{ x:  1.04, y: SUB_Y1 + 0.0012, z: 0, sx: 0.012, sy: 0.0024, sz: 1.61 }
];
group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperSatin, fpFrame));
var traces = [];
for (var ti = -11; ti <= 11; ti++) {
var tx = ti * 0.082;
traces.push({ x: tx, y: SUB_Y1 + 0.0009, z: -0.94, sx: 0.010, sy: 0.0016, sz: 0.25 });
traces.push({ x: tx, y: SUB_Y1 + 0.0009, z:  0.94, sx: 0.010, sy: 0.0016, sz: 0.25 });
}
for (var tj = -7; tj <= 7; tj++) {
var tz = tj * 0.095;
traces.push({ x: -1.11, y: SUB_Y1 + 0.0009, z: tz, sx: 0.13, sy: 0.0016, sz: 0.010 });
traces.push({ x:  1.11, y: SUB_Y1 + 0.0009, z: tz, sx: 0.13, sy: 0.0016, sz: 0.010 });
}
group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperBright, traces));
var mlccBodies = [];
var mlccCaps = [];
var mlccPads = [];
function pushMLCC(x, z, lenX, lenZ, h, alongX) {
var yBody = SUB_Y1 + 0.0025 + h * 0.5;
if (alongX) {
var capW = lenX * 0.22;
var bodyW = lenX - capW * 2;
mlccBodies.push({ x: x, y: yBody, z: z, sx: bodyW, sy: h, sz: lenZ });
mlccCaps.push({ x: x - (bodyW + capW) * 0.5, y: yBody, z: z, sx: capW, sy: h * 1.03, sz: lenZ * 1.04 });
mlccCaps.push({ x: x + (bodyW + capW) * 0.5, y: yBody, z: z, sx: capW, sy: h * 1.03, sz: lenZ * 1.04 });
mlccPads.push({ x: x - lenX * 0.38, y: SUB_Y1 + 0.0018, z: z, sx: capW * 1.25, sy: 0.0032, sz: lenZ * 1.15 });
mlccPads.push({ x: x + lenX * 0.38, y: SUB_Y1 + 0.0018, z: z, sx: capW * 1.25, sy: 0.0032, sz: lenZ * 1.15 });
} else {
var capD = lenZ * 0.22;
var bodyD = lenZ - capD * 2;
mlccBodies.push({ x: x, y: yBody, z: z, sx: lenX, sy: h, sz: bodyD });
mlccCaps.push({ x: x, y: yBody, z: z - (bodyD + capD) * 0.5, sx: lenX * 1.04, sy: h * 1.03, sz: capD });
mlccCaps.push({ x: x, y: yBody, z: z + (bodyD + capD) * 0.5, sx: lenX * 1.04, sy: h * 1.03, sz: capD });
mlccPads.push({ x: x, y: SUB_Y1 + 0.0018, z: z - lenZ * 0.38, sx: lenX * 1.15, sy: 0.0032, sz: capD * 1.25 });
mlccPads.push({ x: x, y: SUB_Y1 + 0.0018, z: z + lenZ * 0.38, sx: lenX * 1.15, sy: 0.0032, sz: capD * 1.25 });
}
}
for (var s = -1; s <= 1; s += 2) {
for (var r1 = -11; r1 <= 11; r1++) {
if (Math.abs(r1) === 5) continue;
pushMLCC(r1 * 0.082, s * 0.90, 0.032, 0.062, 0.022, false);
}
for (var r2 = -8; r2 <= 8; r2++) {
if (Math.abs(r2) === 4) continue;
pushMLCC(r2 * 0.110, s * 1.01, 0.074, 0.040, 0.026, true);
}
}
for (var sx = -1; sx <= 1; sx += 2) {
for (var c1 = -8; c1 <= 8; c1++) {
if (c1 === -4 || c1 === 0 || c1 === 4) continue;
pushMLCC(sx * 1.12, c1 * 0.088, 0.052, 0.030, 0.022, true);
}
}
group.add(buildInstanced(GEO_UNIT_BOX, MAT.beigeCore, mlccBodies));
group.add(buildInstanced(GEO_UNIT_BOX, MAT.grayLid, mlccCaps));
group.add(buildInstanced(GEO_UNIT_BOX, MAT.beigeMetal, mlccPads));
var pin1Tri = enableShadows(new THREE.Mesh(
createTriangleSlabGeometry(-1.14, 1.07, -1.03, 1.07, -1.14, 0.96, SUB_Y1 + 0.0008, 0.003),
MAT.beigeMetal
));
group.add(pin1Tri);
var fiducials = [
{ x:  1.09, y: SUB_Y1 + 0.002, z:  1.01, sx: 0.030, sy: 0.003, sz: 0.030 },
{ x: -1.09, y: SUB_Y1 + 0.002, z: -1.01, sx: 0.030, sy: 0.003, sz: 0.030 },
{ x:  1.09, y: SUB_Y1 + 0.002, z: -1.01, sx: 0.030, sy: 0.003, sz: 0.030 }
];
group.add(buildInstanced(GEO_CYL_PAD, MAT.beigeMetal, fiducials));
return group;
}
function buildLowerUnderfill() {
var group = new THREE.Group();
group.name = 'C4_Capillary_Underfill';
group.position.set(PKG_CX, 0, 0);
group.add(new THREE.Mesh(
createExtrudedSlabGeometry(INT_W + 0.02, 0.016, INT_D + 0.02, 0.028, -0.046, {
curveSegments: 4
}),
MAT.underfill
));
group.add(new THREE.Mesh(
createExtrudedSlabGeometry(INT_W + 0.08, 0.032, INT_D + 0.08, 0.036, -0.046, {
holes: [{ cx: 0, cz: 0, w: INT_W + 0.022, d: INT_D + 0.022, r: 0.028 }],
curveSegments: 4
}),
MAT.underfillRim
));
return group;
}
function buildInterposer() {
var group = new THREE.Group();
group.name = 'Silicon_Interposer';
group.position.set(PKG_CX, 0, 0);
var c4Bumps = [];
var c4NX = 14;
var c4NZ = 10;
for (var ix = 0; ix < c4NX; ix++) {
var bx = -0.92 + (ix / (c4NX - 1)) * 1.84;
for (var iz = 0; iz < c4NZ; iz++) {
var bz = -0.68 + (iz / (c4NZ - 1)) * 1.36;
c4Bumps.push({ x: bx, y: -0.020, z: bz, sx: 1.0, sy: 0.56, sz: 1.0 });
}
}
group.add(buildInstanced(GEO_BALL_C4, MAT.grayBright, c4Bumps));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(INT_W - 0.01, 0.006, INT_D - 0.01, 0.022, INT_Y0, { curveSegments: 4 }),
MAT.copperSatin
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(INT_W, 0.044, INT_D, 0.025, -0.006, { curveSegments: 4 }),
MAT.graySilicon
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(INT_W - 0.006, 0.010, INT_D - 0.006, 0.023, 0.038, { curveSegments: 4 }),
MAT.grayDarkest
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(INT_W + 0.004, 0.004, INT_D + 0.004, 0.025, 0.041, { curveSegments: 4 }),
MAT.copperBright
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(INT_W, 0.004, INT_D, 0.025, 0.048, { curveSegments: 4 }),
MAT.grayDie
)));
var edgeTsvs = [];
var tsvY = 0.016;
var tsvH = 0.042;
for (var tx = -11; tx <= 11; tx++) {
var ex = tx * 0.084;
edgeTsvs.push({ x: ex, y: tsvY, z: -(INT_D * 0.5 + 0.0022), sx: 0.011, sy: tsvH, sz: 0.004 });
edgeTsvs.push({ x: ex, y: tsvY, z:  (INT_D * 0.5 + 0.0022), sx: 0.011, sy: tsvH, sz: 0.004 });
}
for (var tz = -8; tz <= 8; tz++) {
var ez = tz * 0.084;
edgeTsvs.push({ x: -(INT_W * 0.5 + 0.0022), y: tsvY, z: ez, sx: 0.004, sy: tsvH, sz: 0.011 });
edgeTsvs.push({ x:  (INT_W * 0.5 + 0.0022), y: tsvY, z: ez, sx: 0.004, sy: tsvH, sz: 0.011 });
}
group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperBright, edgeTsvs));
var rdlTraces = [];
var rdlY = INT_Y1 + 0.0014;
for (var dl = -11; dl <= 11; dl++) {
rdlTraces.push({ x: 0, y: rdlY, z: dl * 0.048, sx: 0.24, sy: 0.0022, sz: 0.009 });
}
for (var side = -1; side <= 1; side += 2) {
for (var hr = 0; hr < HBM_ZS.length; hr++) {
var hz = HBM_ZS[hr];
for (var hl = -3; hl <= 3; hl++) {
rdlTraces.push({
x: side * 0.67,
y: rdlY,
z: hz + hl * 0.032,
sx: 0.16,
sy: 0.0022,
sz: 0.008
});
}
}
}
for (var ns = -1; ns <= 1; ns += 2) {
for (var ds = -1; ds <= 1; ds += 2) {
for (var io = -4; io <= 4; io++) {
rdlTraces.push({
x: ds * DIE_CX + io * 0.056,
y: rdlY,
z: ns * 0.68,
sx: 0.009,
sy: 0.0022,
sz: 0.14
});
}
}
rdlTraces.push({ x: 0, y: rdlY, z: ns * 0.755, sx: 1.96, sy: 0.0024, sz: 0.014 });
}
rdlTraces.push({ x: -0.995, y: rdlY, z: 0, sx: 0.014, sy: 0.0024, sz: 1.49 });
rdlTraces.push({ x:  0.995, y: rdlY, z: 0, sx: 0.014, sy: 0.0024, sz: 1.49 });
group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperBright, rdlTraces));
var uPads = [];
var padY = INT_Y1 + 0.0012;
for (var ps = -1; ps <= 1; ps += 2) {
for (var ux = -2; ux <= 2; ux++) {
for (var uz = -4; uz <= 4; uz++) {
uPads.push({
x: ps * DIE_CX + ux * 0.10,
y: padY,
z: uz * 0.12,
sx: 0.018,
sy: 0.0022,
sz: 0.018
});
}
}
for (var ph = 0; ph < HBM_ZS.length; ph++) {
for (var hx = -1; hx <= 1; hx++) {
for (var hz2 = -1; hz2 <= 1; hz2++) {
uPads.push({
x: ps * HBM_CX + hx * 0.075,
y: padY,
z: HBM_ZS[ph] + hz2 * 0.080,
sx: 0.016,
sy: 0.0022,
sz: 0.016
});
}
}
}
}
group.add(buildInstanced(GEO_UNIT_BOX, MAT.beigeMetal, uPads));
return group;
}
function buildUpperUnderfill() {
var group = new THREE.Group();
group.name = 'MicroBump_Capillary_Underfill';
group.position.set(PKG_CX, 0, 0);
group.add(new THREE.Mesh(
createExtrudedSlabGeometry(1.98, 0.012, 1.38, 0.020, 0.056, { curveSegments: 4 }),
MAT.underfill
));
group.add(new THREE.Mesh(
createExtrudedSlabGeometry(2.00, 0.018, 1.40, 0.024, 0.068, {
holes: [{ cx: 0, cz: 0, w: 1.97, d: 1.33, r: 0.016 }],
curveSegments: 4
}),
MAT.underfillRim
));
var seamRibs = [
{ x: 0, y: 0.076, z: 0, sx: 0.046, sy: 0.016, sz: 1.22 },
{ x: -0.67, y: 0.076, z: 0, sx: 0.036, sy: 0.016, sz: 1.28 },
{ x:  0.67, y: 0.076, z: 0, sx: 0.036, sy: 0.016, sz: 1.28 }
];
group.add(buildInstanced(GEO_UNIT_BOX, MAT.underfillRim, seamRibs));
return group;
}
function buildComputeDie(side) {
var group = new THREE.Group();
group.name = side < 0 ? 'Compute_Die_Left' : 'Compute_Die_Right';
group.position.set(PKG_CX + side * DIE_CX, 0, 0);
var innerDir = -side;
var outerDir = side;
var uBumps = [];
for (var ix = -2; ix <= 2; ix++) {
for (var iz = -4; iz <= 4; iz++) {
uBumps.push({ x: ix * 0.095, y: 0.077, z: iz * 0.125, sx: 1.0, sy: 0.72, sz: 1.0 });
}
}
for (var nz = -5; nz <= 5; nz++) {
uBumps.push({ x: innerDir * (DIE_W * 0.5 - 0.036), y: 0.077, z: nz * 0.102, sx: 0.85, sy: 0.72, sz: 0.85 });
}
for (var hz = -5; hz <= 5; hz++) {
uBumps.push({ x: outerDir * (DIE_W * 0.5 - 0.036), y: 0.077, z: hz * 0.102, sx: 0.85, sy: 0.72, sz: 0.85 });
}
group.add(buildInstanced(GEO_BALL_UBUMP, MAT.grayBright, uBumps));
group.add(makeBoxMesh(DIE_W - 0.024, 0.004, DIE_D - 0.024, MAT.copperSatin, 0, 0.0855, 0));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(DIE_W, 0.0745, DIE_D, 0.012, 0.0875, {
bevelSize: 0.0045, bevelThickness: 0.0035, curveSegments: 4
}),
MAT.grayDie
)));
var yTop = 0.1636;
var relH = 0.0030;
var sealBars = [
{ x: 0, y: yTop, z: -DIE_D * 0.5 + 0.018, sx: DIE_W - 0.024, sy: relH, sz: 0.012 },
{ x: 0, y: yTop, z:  DIE_D * 0.5 - 0.018, sx: DIE_W - 0.024, sy: relH, sz: 0.012 },
{ x: -DIE_W * 0.5 + 0.018, y: yTop, z: 0, sx: 0.012, sy: relH, sz: DIE_D - 0.024 },
{ x:  DIE_W * 0.5 - 0.018, y: yTop, z: 0, sx: 0.012, sy: relH, sz: DIE_D - 0.024 }
];
group.add(buildInstanced(GEO_UNIT_BOX, MAT.grayMetal, sealBars));
var d2dTiles = [];
var d2dZs = [-0.42, -0.14, 0.14, 0.42];
for (var di = 0; di < d2dZs.length; di++) {
d2dTiles.push({
x: innerDir * (DIE_W * 0.5 - 0.062),
y: yTop + 0.0005,
z: d2dZs[di],
sx: 0.056,
sy: relH + 0.0008,
sz: 0.21
});
}
group.add(buildInstanced(GEO_UNIT_BOX, MAT.grayLid, d2dTiles));
var hbmPhyTiles = [];
for (var hi = 0; hi < HBM_ZS.length; hi++) {
hbmPhyTiles.push({
x: outerDir * (DIE_W * 0.5 - 0.062),
y: yTop + 0.0005,
z: HBM_ZS[hi] * 0.90,
sx: 0.056,
sy: relH + 0.0008,
sz: 0.20
});
}
group.add(buildInstanced(GEO_UNIT_BOX, MAT.grayMidLt, hbmPhyTiles));
group.add(makeBoxMesh(0.42, relH, 0.064, MAT.graySilicon, 0, yTop, -0.545));
group.add(makeBoxMesh(0.42, relH, 0.064, MAT.graySilicon, 0, yTop,  0.545));
group.add(makeBoxMesh(0.056, relH + 0.0008, 0.96, MAT.grayMask, 0, yTop + 0.0004, 0));
var clusters = [];
var subCores = [];
var cXs = [-0.118, 0.118];
var cZs = [-0.36, -0.12, 0.12, 0.36];
for (var cx = 0; cx < cXs.length; cx++) {
for (var cz = 0; cz < cZs.length; cz++) {
var ux = cXs[cx];
var uz = cZs[cz];
clusters.push({ x: ux, y: yTop, z: uz, sx: 0.155, sy: relH, sz: 0.21 });
for (var sx = -0.5; sx <= 0.5; sx += 1.0) {
for (var sz = -0.5; sz <= 0.5; sz += 1.0) {
subCores.push({
x: ux + sx * 0.066,
y: yTop + 0.0018,
z: uz + sz * 0.088,
sx: 0.052,
sy: 0.0018,
sz: 0.072
});
}
}
}
}
group.add(buildInstanced(GEO_UNIT_BOX, MAT.grayMid, clusters));
group.add(buildInstanced(GEO_UNIT_BOX, MAT.graySilicon, subCores));
var pwrRails = [
{ x: -0.036, y: yTop + 0.0020, z: 0, sx: 0.008, sy: 0.0014, sz: 0.98 },
{ x:  0.036, y: yTop + 0.0020, z: 0, sx: 0.008, sy: 0.0014, sz: 0.98 },
{ x: 0, y: yTop + 0.0020, z: -0.24, sx: 0.42, sy: 0.0014, sz: 0.008 },
{ x: 0, y: yTop + 0.0020, z:  0.00, sx: 0.42, sy: 0.0014, sz: 0.008 },
{ x: 0, y: yTop + 0.0020, z:  0.24, sx: 0.42, sy: 0.0014, sz: 0.008 }
];
group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperBright, pwrRails));
return group;
}
var GEO_HBM_DRAM = createExtrudedSlabGeometry(HBM_DRAM_W, 0.0066, HBM_DRAM_D, 0.006, -0.0033, {
curveSegments: 2
});
function buildHbmStack(side, rowIndex) {
var group = new THREE.Group();
group.name = 'HBM_Stack_' + (side < 0 ? 'L' : 'R') + rowIndex;
group.position.set(PKG_CX + side * HBM_CX, 0, HBM_ZS[rowIndex]);
var dieFacingDir = -side;
var baseBumps = [];
for (var ix = -1; ix <= 1; ix++) {
for (var iz = -1; iz <= 1; iz++) {
baseBumps.push({ x: ix * 0.075, y: 0.0765, z: iz * 0.082, sx: 0.95, sy: 0.75, sz: 0.95 });
}
}
for (var pz = -1.5; pz <= 1.5; pz += 1.0) {
baseBumps.push({ x: dieFacingDir * 0.118, y: 0.0765, z: pz * 0.068, sx: 0.80, sy: 0.75, sz: 0.80 });
}
group.add(buildInstanced(GEO_BALL_HBM_UB, MAT.grayBright, baseBumps));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(HBM_BASE_W, 0.0125, HBM_BASE_D, 0.008, 0.0825, { curveSegments: 3 }),
MAT.grayDie
)));
group.add(makeBoxMesh(0.024, 0.0022, 0.24, MAT.copperBright, dieFacingDir * 0.120, 0.0958, 0));
group.add(makeBoxMesh(0.028, 0.0018, 0.24, MAT.copperSatin, 0, 0.0956, 0));
var ledgePads = [];
for (var lp = -1.5; lp <= 1.5; lp += 1.0) {
ledgePads.push({ x: lp * 0.056, y: 0.0956, z: -0.143, sx: 0.010, sy: 0.0016, sz: 0.007 });
ledgePads.push({ x: lp * 0.056, y: 0.0956, z:  0.143, sx: 0.010, sy: 0.0016, sz: 0.007 });
}
group.add(buildInstanced(GEO_UNIT_BOX, MAT.beigeMetal, ledgePads));
var NUM_DRAM = 8;
var PITCH = 0.0090;
var GAP = 0.0024;
var DRAM_H = 0.0066;
var LAYER_STEP = 0.045;
var dramSlabs = [];
var dramBaseYs = [];
var bankItems = [];
var bankBaseYs = [];
var bankLayerIdx = [];
var spineItems = [];
var spineBaseYs = [];
var spineLayerIdx = [];
var tsvItems = [];
var tsvBaseYs = [];
var tsvLayerIdx = [];
for (var k = 1; k <= NUM_DRAM; k++) {
var bottomY = 0.095 + (k - 1) * PITCH + GAP;
var centerY = bottomY + DRAM_H * 0.5;
var topY = bottomY + DRAM_H;
var mat = k === NUM_DRAM
? MAT.grayMetal
: (k % 2 === 1 ? MAT.grayMid : MAT.grayMidLt);
var slab = enableShadows(new THREE.Mesh(GEO_HBM_DRAM, mat));
slab.position.set(0, centerY, 0);
group.add(slab);
dramSlabs.push(slab);
dramBaseYs.push(centerY);
var bankY = topY + 0.0007;
for (var bx = -1; bx <= 1; bx += 2) {
for (var bz = -1; bz <= 1; bz += 2) {
bankItems.push({ x: bx * 0.068, y: bankY, z: bz * 0.066, sx: 0.080, sy: 0.0014, sz: 0.096 });
bankBaseYs.push(bankY);
bankLayerIdx.push(k);
}
}
var spY = topY + 0.0009;
spineItems.push({ x: 0, y: spY, z: 0, sx: 0.026, sy: 0.0016, sz: 0.236 });
spineBaseYs.push(spY);
spineLayerIdx.push(k);
var tsvY = bottomY - GAP * 0.5;
for (var tr = -1; tr <= 1; tr++) {
tsvItems.push({ x: -0.012, y: tsvY, z: tr * 0.072, sx: 0.0042, sy: GAP * 0.95, sz: 0.0042 });
tsvBaseYs.push(tsvY);
tsvLayerIdx.push(k);
tsvItems.push({ x:  0.012, y: tsvY, z: tr * 0.072, sx: 0.0042, sy: GAP * 0.95, sz: 0.0042 });
tsvBaseYs.push(tsvY);
tsvLayerIdx.push(k);
}
}
var banksInst = buildInstanced(GEO_UNIT_BOX, MAT.graySilicon, bankItems);
var spinesInst = buildInstanced(GEO_UNIT_BOX, MAT.copperBright, spineItems);
var tsvInst = buildInstanced(GEO_CYL_OPEN, MAT.beigeMetal, tsvItems);
group.add(banksInst);
group.add(spinesInst);
group.add(tsvInst);
group.userData.onExplode = function (t) {
var u = Number(t);
if (!isFinite(u) || u < 0) u = 0;
if (u > 1.15) u = 1.15;
var idx;
for (idx = 0; idx < NUM_DRAM; idx++) {
dramSlabs[idx].position.y = dramBaseYs[idx] + (idx + 1) * LAYER_STEP * u;
}
var bArr = banksInst.instanceMatrix.array;
for (idx = 0; idx < bankBaseYs.length; idx++) {
bArr[idx * 16 + 13] = bankBaseYs[idx] + bankLayerIdx[idx] * LAYER_STEP * u;
}
banksInst.instanceMatrix.needsUpdate = true;
var sArr = spinesInst.instanceMatrix.array;
for (idx = 0; idx < spineBaseYs.length; idx++) {
sArr[idx * 16 + 13] = spineBaseYs[idx] + spineLayerIdx[idx] * LAYER_STEP * u;
}
spinesInst.instanceMatrix.needsUpdate = true;
var tArr = tsvInst.instanceMatrix.array;
for (idx = 0; idx < tsvBaseYs.length; idx++) {
tArr[idx * 16 + 13] = tsvBaseYs[idx] + tsvLayerIdx[idx] * LAYER_STEP * u;
}
tsvInst.instanceMatrix.needsUpdate = true;
};
return group;
}
function buildTimLayer() {
var group = new THREE.Group();
group.name = 'Thermal_Interface_Material_Pads';
group.position.set(PKG_CX, 0, 0);
var trackedPads = [];
var dieTimW = 0.56;
var dieTimD = 1.19;
var dieTimGeo = createExtrudedSlabGeometry(dieTimW, 0.010, dieTimD, 0.010, 0.1715, {
bevelSize: 0.002, bevelThickness: 0.0015, curveSegments: 3
});
for (var s = -1; s <= 1; s += 2) {
var padGrp = new THREE.Group();
var baseX = s * DIE_CX;
padGrp.position.set(baseX, 0, 0);
padGrp.add(makeBoxMesh(dieTimW - 0.02, 0.0025, dieTimD - 0.02, MAT.copperSatin, 0, 0.17025, 0));
padGrp.add(enableShadows(new THREE.Mesh(dieTimGeo, MAT.timPad)));
var ribs = [];
for (var rx = -3; rx <= 3; rx++) {
ribs.push({ x: rx * 0.070, y: 0.1822, z: 0, sx: 0.015, sy: 0.0015, sz: dieTimD - 0.07 });
}
padGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.timRib, ribs));
group.add(padGrp);
trackedPads.push({ obj: padGrp, bx: baseX, bz: 0, dx: s * DIE_EX_X, dz: 0 });
}
var hbmTimW = 0.235;
var hbmTimD = 0.255;
var hbmTimGeo = createExtrudedSlabGeometry(hbmTimW, 0.009, hbmTimD, 0.006, 0.1715, {
curveSegments: 3
});
for (var hs = -1; hs <= 1; hs += 2) {
for (var hr = 0; hr < HBM_ZS.length; hr++) {
var hPad = new THREE.Group();
var hbx = hs * HBM_CX;
var hbz = HBM_ZS[hr];
hPad.position.set(hbx, 0, hbz);
hPad.add(makeBoxMesh(hbmTimW - 0.015, 0.0025, hbmTimD - 0.015, MAT.copperSatin, 0, 0.17025, 0));
hPad.add(enableShadows(new THREE.Mesh(hbmTimGeo, MAT.timPad)));
var hRibs = [];
for (var k = -1; k <= 1; k++) {
hRibs.push({ x: k * 0.062, y: 0.1812, z: 0, sx: 0.014, sy: 0.0014, sz: hbmTimD - 0.05 });
}
hPad.add(buildInstanced(GEO_UNIT_BOX, MAT.timRib, hRibs));
group.add(hPad);
trackedPads.push({ obj: hPad, bx: hbx, bz: hbz, dx: hs * HBM_EX_X, dz: HBM_ZFAN[hr] });
}
}
group.userData.onExplode = function (t) {
var u = Number(t);
if (!isFinite(u) || u < 0) u = 0;
if (u > 1.15) u = 1.15;
for (var i = 0; i < trackedPads.length; i++) {
var p = trackedPads[i];
p.obj.position.x = p.bx + p.dx * u;
p.obj.position.z = p.bz + p.dz * u;
}
};
return group;
}
function buildStiffenerRing() {
var group = new THREE.Group();
group.name = 'Metal_Stiffener_Ring';
group.position.set(PKG_CX, 0, 0);
var outerR = 0.055;
var winR = 0.045;
var pin1Chamfer = 0.145;
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(RING_OUTER - 0.02, 0.007, RING_OUTER - 0.02, outerR - 0.008, -0.049, {
pin1Chamfer: pin1Chamfer - 0.008,
holes: [{ cx: 0, cz: 0, w: RING_WIN_W + 0.02, d: RING_WIN_D + 0.02, r: winR }],
curveSegments: 4
}),
MAT.grayDarkest
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(RING_OUTER, 0.160, RING_OUTER, outerR, -0.042, {
pin1Chamfer: pin1Chamfer,
holes: [{ cx: 0, cz: 0, w: RING_WIN_W, d: RING_WIN_D, r: winR }],
curveSegments: 4
}),
MAT.grayMetal
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(RING_OUTER - 0.024, 0.014, RING_OUTER - 0.024, outerR - 0.008, 0.118, {
pin1Chamfer: pin1Chamfer - 0.010,
holes: [{ cx: 0, cz: 0, w: RING_WIN_W + 0.024, d: RING_WIN_D + 0.024, r: winR }],
curveSegments: 4
}),
MAT.grayLid
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(RING_WIN_W + 0.022, 0.003, RING_WIN_D + 0.022, winR + 0.003, 0.118, {
holes: [{ cx: 0, cz: 0, w: RING_WIN_W + 0.002, d: RING_WIN_D + 0.002, r: winR }],
curveSegments: 4
}),
MAT.grayMid
)));
var collarPos = [
[-1.06, -1.21],
[ 1.06, -1.21],
[-1.06,  1.21],
[ 1.06,  1.21]
];
var outerCollars = [];
var innerBores = [];
for (var ci = 0; ci < collarPos.length; ci++) {
outerCollars.push({ x: collarPos[ci][0], y: 0.1322, z: collarPos[ci][1], sx: 0.044, sy: 0.0018, sz: 0.044 });
innerBores.push({ x: collarPos[ci][0], y: 0.1328, z: collarPos[ci][1], sx: 0.022, sy: 0.0016, sz: 0.022 });
}
group.add(buildInstanced(GEO_CYL_COLLAR, MAT.grayMid, outerCollars));
group.add(buildInstanced(GEO_CYL_COLLAR, MAT.grayDarkest, innerBores));
var trimBars = [
{ x: 0, y: 0.1324, z: -1.21, sx: 1.72, sy: 0.0016, sz: 0.036 },
{ x: 0, y: 0.1324, z:  1.21, sx: 1.72, sy: 0.0016, sz: 0.036 },
{ x: -1.334, y: 0.038, z: 0, sx: 0.008, sy: 0.068, sz: 0.28 },
{ x:  1.334, y: 0.038, z: 0, sx: 0.008, sy: 0.068, sz: 0.28 }
];
group.add(buildInstanced(GEO_UNIT_BOX, MAT.grayMid, trimBars));
group.add(enableShadows(new THREE.Mesh(
createTriangleSlabGeometry(-1.26, 1.15, -1.16, 1.25, -1.16, 1.15, 0.132, 0.0016),
MAT.beigeMetal
)));
return group;
}
function buildHeatSpreaderLid() {
var group = new THREE.Group();
group.name = 'Integrated_Heat_Spreader_Lid';
group.position.set(PKG_CX, 0, 0);
var skirtOuter = 2.62;
var skirtWinW = 2.24;
var skirtWinD = 2.08;
var pin1Chamfer = 0.14;
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(skirtOuter - 0.04, 0.006, skirtOuter - 0.04, 0.046, 0.134, {
pin1Chamfer: pin1Chamfer - 0.01,
holes: [{ cx: 0, cz: 0, w: skirtWinW + 0.06, d: skirtWinD + 0.06, r: 0.040 }],
curveSegments: 4
}),
MAT.grayDarkest
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(skirtOuter, 0.064, skirtOuter, 0.052, 0.140, {
pin1Chamfer: pin1Chamfer,
holes: [{ cx: 0, cz: 0, w: skirtWinW, d: skirtWinD, r: 0.042 }],
curveSegments: 4
}),
MAT.grayMetal
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(1.98, 0.020, 1.36, 0.024, 0.184, { curveSegments: 4 }),
MAT.copperSatin
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(2.58, 0.024, 2.58, 0.050, 0.204, {
bevelSize: 0.008, bevelThickness: 0.005, pin1Chamfer: 0.135, curveSegments: 4
}),
MAT.grayLid
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(2.18, 0.028, 1.88, 0.042, 0.228, {
bevelSize: 0.016, bevelThickness: 0.008, curveSegments: 4
}),
MAT.grayBright
)));
var crownY = 0.2568;
var lidDetails = [
{ x: 0, y: crownY, z: -0.84, sx: 1.92, sy: 0.0018, sz: 0.014 },
{ x: 0, y: crownY, z:  0.84, sx: 1.92, sy: 0.0018, sz: 0.014 },
{ x: -0.96, y: crownY, z: 0, sx: 0.014, sy: 0.0018, sz: 1.69 },
{ x:  0.96, y: crownY, z: 0, sx: 0.014, sy: 0.0018, sz: 1.69 },
{ x: 0, y: crownY, z: 0, sx: 0.16, sy: 0.0015, sz: 0.009 },
{ x: 0, y: crownY, z: 0, sx: 0.009, sy: 0.0015, sz: 0.16 },
{ x: -0.58, y: crownY, z: -0.54, sx: 0.12, sy: 0.0015, sz: 0.010 },
{ x: -0.635, y: crownY, z: -0.485, sx: 0.010, sy: 0.0015, sz: 0.12 },
{ x:  0.58, y: crownY, z: -0.54, sx: 0.12, sy: 0.0015, sz: 0.010 },
{ x:  0.635, y: crownY, z: -0.485, sx: 0.010, sy: 0.0015, sz: 0.12 },
{ x: -0.58, y: crownY, z:  0.54, sx: 0.12, sy: 0.0015, sz: 0.010 },
{ x: -0.635, y: crownY, z:  0.485, sx: 0.010, sy: 0.0015, sz: 0.12 },
{ x:  0.58, y: crownY, z:  0.54, sx: 0.12, sy: 0.0015, sz: 0.010 },
{ x:  0.635, y: crownY, z:  0.485, sx: 0.010, sy: 0.0015, sz: 0.12 },
{ x: 0, y: 0.168, z: -1.312, sx: 0.18, sy: 0.016, sz: 0.005 },
{ x: -1.312, y: 0.172, z: 0, sx: 0.006, sy: 0.024, sz: 0.36 },
{ x:  1.312, y: 0.172, z: 0, sx: 0.006, sy: 0.024, sz: 0.36 }
];
group.add(buildInstanced(GEO_UNIT_BOX, MAT.grayMid, lidDetails));
var bosses = [
{ x: -1.17, y: 0.231, z: -1.11, sx: 0.048, sy: 0.007, sz: 0.048 },
{ x:  1.17, y: 0.231, z: -1.11, sx: 0.048, sy: 0.007, sz: 0.048 },
{ x:  1.17, y: 0.231, z:  1.11, sx: 0.048, sy: 0.007, sz: 0.048 },
{ x: -1.17, y: 0.231, z:  0.86, sx: 0.048, sy: 0.007, sz: 0.048 }
];
group.add(buildInstanced(GEO_CYL_COLLAR, MAT.grayMidLt, bosses));
group.add(enableShadows(new THREE.Mesh(
createTriangleSlabGeometry(-1.23, 1.13, -1.13, 1.23, -1.13, 1.13, 0.228, 0.003),
MAT.beigeMetal
)));
return group;
}
function buildRouteCoupon(routeIdx, cz) {
var names = ['Route_CoWoS_S_Silicon', 'Route_CoWoS_R_Organic', 'Route_CoWoS_L_SiliconBridge'];
var group = new THREE.Group();
group.name = names[routeIdx];
group.position.set(ROUTE_CX, 0, cz);
var CW = 0.86;
var CD = 0.76;
var IW = 0.82;
var ID = 0.72;
var subGrp = new THREE.Group();
var miniBgas = [];
for (var bx = 0; bx < 4; bx++) {
var mx = -0.30 + (bx / 3) * 0.60;
for (var bz = 0; bz < 3; bz++) {
var mz = -0.24 + (bz / 2) * 0.48;
miniBgas.push({ x: mx, y: -0.128, z: mz, sx: 1.0, sy: 0.85, sz: 1.0 });
}
}
subGrp.add(buildInstanced(GEO_BALL_MINI_BGA, MAT.grayLid, miniBgas));
subGrp.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(CW, 0.010, CD, 0.022, -0.116, { curveSegments: 3 }),
MAT.grayMask
)));
subGrp.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(CW, 0.018, CD, 0.022, -0.106, { curveSegments: 3 }),
MAT.beigeCore
)));
subGrp.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(CW, 0.012, CD, 0.022, -0.088, { curveSegments: 3 }),
MAT.grayMask
)));
subGrp.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(CW + 0.003, 0.003, CD + 0.003, 0.022, -0.083, { curveSegments: 3 }),
MAT.copperSatin
)));
var miniSubPads = [];
for (var spx = 0; spx < 4; spx++) {
for (var spz = 0; spz < 3; spz++) {
miniSubPads.push({
x: -0.28 + (spx / 3) * 0.56,
y: -0.0745,
z: -0.22 + (spz / 2) * 0.44,
sx: 0.016,
sy: 0.003,
sz: 0.016
});
}
}
subGrp.add(buildInstanced(GEO_CYL_PAD, MAT.copperSatin, miniSubPads));
group.add(subGrp);
var miniC4s = [];
for (var cx = 0; cx < 4; cx++) {
for (var cz2 = 0; cz2 < 3; cz2++) {
miniC4s.push({
x: -0.28 + (cx / 3) * 0.56,
y: -0.064,
z: -0.22 + (cz2 / 2) * 0.44,
sx: 1.0,
sy: 0.72,
sz: 1.0
});
}
}
group.add(buildInstanced(GEO_BALL_MINI_C4, MAT.grayBright, miniC4s));
var rLayers = [];
var lsiBridgeGrp = null;
if (routeIdx === 0) {
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(IW - 0.008, 0.005, ID - 0.008, 0.016, -0.054, { curveSegments: 3 }),
MAT.copperSatin
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(IW, 0.077, ID, 0.018, -0.049, {
bevelSize: 0.003, bevelThickness: 0.003, curveSegments: 3
}),
MAT.graySilicon
)));
var sTsvs = [];
for (var stx = -4; stx <= 4; stx++) {
sTsvs.push({ x: stx * 0.084, y: -0.010, z: -(ID * 0.5 + 0.0022), sx: 0.012, sy: 0.070, sz: 0.004 });
sTsvs.push({ x: stx * 0.084, y: -0.010, z:  (ID * 0.5 + 0.0022), sx: 0.012, sy: 0.070, sz: 0.004 });
}
for (var stz = -3; stz <= 3; stz++) {
sTsvs.push({ x: -(IW * 0.5 + 0.0022), y: -0.010, z: stz * 0.092, sx: 0.004, sy: 0.070, sz: 0.012 });
sTsvs.push({ x:  (IW * 0.5 + 0.0022), y: -0.010, z: stz * 0.092, sx: 0.004, sy: 0.070, sz: 0.012 });
}
group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperBright, sTsvs));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(IW - 0.006, 0.007, ID - 0.006, 0.016, 0.028, { curveSegments: 3 }),
MAT.grayDarkest
)));
var sTraces = [];
for (var sl = -6; sl <= 6; sl++) {
sTraces.push({ x: 0, y: 0.0365, z: sl * 0.044, sx: 0.66, sy: 0.0024, sz: 0.010 });
}
sTraces.push({ x: 0, y: 0.0365, z: -0.325, sx: 0.74, sy: 0.0024, sz: 0.012 });
sTraces.push({ x: 0, y: 0.0365, z:  0.325, sx: 0.74, sy: 0.0024, sz: 0.012 });
group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperBright, sTraces));
} else if (routeIdx === 1) {
var layerDefs = [
{ y0: -0.054, cuH: 0.0045, orgH: 0.0155 },
{ y0: -0.032, cuH: 0.0045, orgH: 0.0155 },
{ y0: -0.010, cuH: 0.0045, orgH: 0.0155 },
{ y0:  0.012, cuH: 0.0045, orgH: 0.0180 }
];
for (var li = 0; li < layerDefs.length; li++) {
var ld = layerDefs[li];
var lGrp = new THREE.Group();
lGrp.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(IW + 0.005, ld.cuH, ID + 0.005, 0.018, ld.y0, { curveSegments: 3 }),
li % 2 === 0 ? MAT.copperBright : MAT.copperSatin
)));
lGrp.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(IW, ld.orgH, ID, 0.018, ld.y0 + ld.cuH, { curveSegments: 3 }),
MAT.beigeCore
)));
var lTraces = [];
var topTraceY = ld.y0 + ld.cuH + ld.orgH + 0.0008;
if (li < 3) {
for (var rt = -3; rt <= 3; rt++) {
lTraces.push({
x: 0,
y: topTraceY,
z: rt * 0.082,
sx: 0.68,
sy: 0.0014,
sz: 0.016
});
}
for (var vx = -2; vx <= 2; vx++) {
lTraces.push({
x: vx * 0.14 + (li % 2 === 0 ? 0.03 : -0.03),
y: topTraceY,
z: -0.29,
sx: 0.022,
sy: 0.0016,
sz: 0.022
});
lTraces.push({
x: vx * 0.14 + (li % 2 === 0 ? -0.03 : 0.03),
y: topTraceY,
z:  0.29,
sx: 0.022,
sy: 0.0016,
sz: 0.022
});
}
} else {
for (var topL = -4; topL <= 4; topL++) {
lTraces.push({ x: 0, y: topTraceY + 0.0005, z: topL * 0.064, sx: 0.66, sy: 0.0024, sz: 0.016 });
}
}
lGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.copperBright, lTraces));
group.add(lGrp);
rLayers.push({ obj: lGrp, step: li * 0.032 });
}
} else {
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(IW - 0.004, 0.006, ID - 0.004, 0.016, -0.054, { curveSegments: 3 }),
MAT.copperSatin
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(IW, 0.024, ID, 0.018, -0.048, { curveSegments: 3 }),
MAT.beigeCore
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(IW + 0.005, 0.004, ID + 0.005, 0.018, -0.038, { curveSegments: 3 }),
MAT.copperBright
)));
var pocketCX = 0.01;
var pocketW = 0.27;
var pocketD = 0.44;
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(IW, 0.060, ID, 0.018, -0.024, {
holes: [{ cx: pocketCX, cz: 0, w: pocketW, d: pocketD, r: 0.014 }],
curveSegments: 3
}),
MAT.beigeCore
)));
group.add(makeBoxMesh(pocketW - 0.03, 0.0024, pocketD - 0.03, MAT.copperSatin, pocketCX, -0.0228, 0));
var tmvPillars = [];
var tmvXs = [-0.33, -0.22, 0.24, 0.34];
var tmvZs = [-0.27, -0.135, 0, 0.135, 0.27];
for (var vx2 = 0; vx2 < tmvXs.length; vx2++) {
for (var vz2 = 0; vz2 < tmvZs.length; vz2++) {
tmvPillars.push({
x: tmvXs[vx2],
y: -0.005,
z: tmvZs[vz2],
sx: 0.014,
sy: 0.084,
sz: 0.014
});
}
}
group.add(buildInstanced(GEO_CYL_OPEN, MAT.copperBright, tmvPillars));
var lRails = [
{ x: 0, y: 0.0372, z: -0.315, sx: 0.74, sy: 0.0022, sz: 0.014 },
{ x: 0, y: 0.0372, z:  0.315, sx: 0.74, sy: 0.0022, sz: 0.014 },
{ x: -0.365, y: 0.0372, z: 0, sx: 0.014, sy: 0.0022, sz: 0.64 },
{ x:  0.365, y: 0.0372, z: 0, sx: 0.014, sy: 0.0022, sz: 0.64 }
];
group.add(buildInstanced(GEO_UNIT_BOX, MAT.copperBright, lRails));
lsiBridgeGrp = new THREE.Group();
var bridgeW = 0.23;
var bridgeD = 0.40;
var lsiBridgeMesh = enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(bridgeW, 0.056, bridgeD, 0.010, -0.021, {
bevelSize: 0.003, bevelThickness: 0.0025, curveSegments: 3
}),
MAT.accentVermilion
));
lsiBridgeMesh.position.set(pocketCX, 0, 0);
lsiBridgeGrp.add(lsiBridgeMesh);
var bLanes = [];
for (var bl = -4; bl <= 4; bl++) {
bLanes.push({
x: pocketCX,
y: 0.0365,
z: bl * 0.038,
sx: bridgeW - 0.035,
sy: 0.0022,
sz: 0.008
});
}
lsiBridgeGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.copperBright, bLanes));
var bPads = [];
for (var bSide = -1; bSide <= 1; bSide += 2) {
for (var br = -3; br <= 3; br++) {
bPads.push({
x: pocketCX + bSide * (bridgeW * 0.5 - 0.026),
y: 0.0370,
z: br * 0.048,
sx: 0.009,
sy: 0.0022,
sz: 0.009
});
}
}
lsiBridgeGrp.add(buildInstanced(GEO_CYL_PAD, MAT.grayBright, bPads));
group.add(lsiBridgeGrp);
}
var chipGrp = new THREE.Group();
var miniUBs = [];
for (var mux = -1; mux <= 1; mux++) {
for (var muz = -1; muz <= 1; muz += 2) {
miniUBs.push({ x: -0.21 + mux * 0.085, y: 0.0445, z: muz * 0.14, sx: 1.0, sy: 0.78, sz: 1.0 });
}
}
for (var hux = -0.5; hux <= 0.5; hux += 1.0) {
for (var huz = -0.5; huz <= 0.5; huz += 1.0) {
miniUBs.push({ x: 0.23 + hux * 0.10, y: 0.0445, z: huz * 0.20, sx: 1.0, sy: 0.78, sz: 1.0 });
}
}
chipGrp.add(buildInstanced(GEO_BALL_MINI_UB, MAT.grayBright, miniUBs));
var miniDieMesh = enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(0.28, 0.049, 0.52, 0.008, 0.049, {
bevelSize: 0.003, bevelThickness: 0.0025, curveSegments: 3
}),
MAT.grayDie
));
miniDieMesh.position.set(-0.21, 0, 0);
chipGrp.add(miniDieMesh);
var miniDieTiles = [
{ x: -0.26, y: 0.0992, z: -0.11, sx: 0.095, sy: 0.0022, sz: 0.18 },
{ x: -0.15, y: 0.0992, z: -0.11, sx: 0.095, sy: 0.0022, sz: 0.18 },
{ x: -0.26, y: 0.0992, z:  0.11, sx: 0.095, sy: 0.0022, sz: 0.18 },
{ x: -0.15, y: 0.0992, z:  0.11, sx: 0.095, sy: 0.0022, sz: 0.18 }
];
chipGrp.add(buildInstanced(GEO_UNIT_BOX, MAT.grayMidLt, miniDieTiles));
chipGrp.add(makeBoxMesh(0.22, 0.011, 0.46, MAT.grayDie, 0.23, 0.0545, 0));
for (var mh = 0; mh < 4; mh++) {
var mhY = 0.062 + mh * 0.0102 + 0.004;
chipGrp.add(makeBoxMesh(
0.20,
0.0076,
0.43,
mh === 3 ? MAT.grayMetal : (mh % 2 === 0 ? MAT.grayMid : MAT.grayMidLt),
0.23,
mhY,
0
));
}
group.add(chipGrp);
var chipLift = routeIdx === 1 ? 0.34 : 0.25;
group.userData.onExplode = function (t) {
var u = Number(t);
if (!isFinite(u) || u < 0) u = 0;
if (u > 1.15) u = 1.15;
subGrp.position.y = -0.16 * u;
chipGrp.position.y = chipLift * u;
if (rLayers.length > 0) {
for (var k = 0; k < rLayers.length; k++) {
rLayers[k].obj.position.y = rLayers[k].step * u;
}
}
if (lsiBridgeGrp) {
lsiBridgeGrp.position.y = 0.115 * u;
}
};
return group;
}
var parts = [];
parts.push({
id: 'bga',
obj: buildBgaGrid(),
ex: [0, -2.35, 0]
});
parts.push({
id: 'sub',
obj: buildSubstrate(),
ex: [0, -1.65, 0]
});
parts.push({
id: 'fill',
obj: buildLowerUnderfill(),
ex: [0, -0.95, 0]
});
parts.push({
id: 'int',
obj: buildInterposer(),
ex: [0, -0.30, 0]
});
parts.push({
id: 'fill',
obj: buildUpperUnderfill(),
ex: [0, 0.25, 0]
});
parts.push({
id: 'die',
obj: buildComputeDie(-1),
ex: [-DIE_EX_X, 0.82, 0]
});
parts.push({
id: 'die',
obj: buildComputeDie(1),
ex: [DIE_EX_X, 0.82, 0]
});
for (var side = -1; side <= 1; side += 2) {
for (var row = 0; row < HBM_ZS.length; row++) {
parts.push({
id: 'hbm',
obj: buildHbmStack(side, row),
ex: [side * HBM_EX_X, 0.76, HBM_ZFAN[row]]
});
}
}
parts.push({
id: 'fill',
obj: buildTimLayer(),
ex: [0, 1.52, 0]
});
parts.push({
id: 'ring',
obj: buildStiffenerRing(),
ex: [0, 2.10, 0]
});
parts.push({
id: 'lid',
obj: buildHeatSpreaderLid(),
ex: [0, 2.72, 0]
});
var routeZs = [-0.94, 0.0, 0.94];
var routeZFans = [-0.32, 0.0, 0.32];
for (var ri = 0; ri < 3; ri++) {
parts.push({
id: 'route',
obj: buildRouteCoupon(ri, routeZs[ri]),
ex: [0.95, 0, routeZFans[ri]]
});
}
return parts;
};

// 整体等比缩放到约 4 个单位以内（位置、尺寸、爆炸位移同比）
window.GEMINI_MODELS.cowos_pkg = (function (build, k) {
  return function (THREE) {
    var parts = build(THREE);
    parts.forEach(function (e) { e.obj.position.multiplyScalar(k); e.obj.scale.multiplyScalar(k); e.ex = e.ex.map(function (v) { return v * k; }); });
    return parts;
  };
})(window.GEMINI_MODELS.cowos_pkg, 0.86);
