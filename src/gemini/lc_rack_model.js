window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;
window.GEMINI_MODELS.lc_rack = function (THREE) {
'use strict';
var _mat4 = new THREE.Matrix4();
var _pos = new THREE.Vector3();
var _quat = new THREE.Quaternion();
var _euler = new THREE.Euler();
var _scale = new THREE.Vector3();
function stdMat(hex, roughness, metalness, extra) {
var cfg = { color: hex, roughness: roughness, metalness: metalness };
if (extra) {
if (extra.transparent !== undefined) cfg.transparent = extra.transparent;
if (extra.opacity !== undefined) cfg.opacity = extra.opacity;
if (extra.depthWrite !== undefined) cfg.depthWrite = extra.depthWrite;
}
return new THREE.MeshStandardMaterial(cfg);
}
var MAT = {
gray0: stdMat(0x4c545d, 0.56, 0.28),
gray1: stdMat(0x586069, 0.46, 0.48),
gray2: stdMat(0x636c75, 0.40, 0.58),
gray3: stdMat(0x6f7881, 0.36, 0.64),
gray4: stdMat(0x7b848d, 0.32, 0.72),
gray5: stdMat(0x868f99, 0.28, 0.78),
gray6: stdMat(0x919aa4, 0.24, 0.84),
gray7: stdMat(0x9aa3ad, 0.20, 0.88),
copper: stdMat(0xb87333, 0.26, 0.84),
copperMatte: stdMat(0xb87333, 0.40, 0.72),
brass: stdMat(0xc9a66b, 0.28, 0.78),
beigeMatte: stdMat(0xc9a66b, 0.54, 0.14),
coolant: stdMat(0xc9a66b, 0.18, 0.06, { transparent: true, opacity: 0.58 }),
glass: stdMat(0x9aa3ad, 0.10, 0.12, { transparent: true, opacity: 0.28, depthWrite: false }),
leakRope: stdMat(0xc8102e, 0.38, 0.10)
};
var RACK_W = 1.60;
var POST_S = 0.072;
var POST_X = RACK_W * 0.5 - POST_S * 0.5; // 0.764
var Z_FRONT = 0.92;
var Z_REAR = -0.84;
var POST_ZF = Z_FRONT - POST_S * 0.5; // 0.884
var POST_ZR = Z_REAR + POST_S * 0.5;  // -0.804
var Y_DRIP_BOT = -1.76;
var Y_DRIP_FLOOR = -1.74;
var Y_DRIP_RIM = -1.65;
var Y_FRAME_BOT = -1.64;
var Y_PLINTH_TOP = -1.56;
var Y_CDU_BOT = -1.54;
var Y_CDU_TOP = -0.93;
var Y_DIV_LOW_BOT = -0.92;
var Y_DIV_LOW_TOP = -0.86;
var Y_DIV_HI_BOT = 1.10;
var Y_DIV_HI_TOP = 1.16;
var Y_PWR_BOT = 1.17;
var Y_PWR_TOP = 1.67;
var Y_CROWN_BOT = 1.68;
var Y_CROWN_TOP = 1.76;
var TRAY_COUNT = 6;
var TRAY_Y0 = -0.68;
var TRAY_PITCH = 0.32;
var MAN_X = 0.60;
var MAN_Z = -0.65;
var MAN_R = 0.046;
var QD_Z_REAR = -0.578;
var QD_Z_MID = -0.532;
var QD_Z_FRONT = -0.486;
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
function makeCyl(rt, rb, h, segs, mat, x, y, z, rx, ry, rz) {
var m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), mat);
m.position.set(x || 0, y || 0, z || 0);
if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
return enableShadows(m);
}
function buildInstanced(geo, mat, items) {
var n = items.length;
var mesh = new THREE.InstancedMesh(geo, mat, n);
mesh.frustumCulled = false;
enableShadows(mesh);
for (var i = 0; i < n; i++) {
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
function createRoundedRectShape(w, h, r) {
var hw = w * 0.5;
var hh = h * 0.5;
var rr = Math.min(r || 0, hw * 0.45, hh * 0.45);
var s = new THREE.Shape();
s.moveTo(-hw + rr, -hh);
s.lineTo(hw - rr, -hh);
if (rr > 0) s.quadraticCurveTo(hw, -hh, hw, -hh + rr);
s.lineTo(hw, hh - rr);
if (rr > 0) s.quadraticCurveTo(hw, hh, hw - rr, hh);
s.lineTo(-hw + rr, hh);
if (rr > 0) s.quadraticCurveTo(-hw, hh, -hw, hh - rr);
s.lineTo(-hw, -hh + rr);
if (rr > 0) s.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
s.closePath();
return s;
}
function createExtrudedSlab(w, h, d, r, yBottom, opts) {
opts = opts || {};
var bs = opts.bevelSize || 0;
var bt = opts.bevelThickness || 0;
var bevelOn = bs > 0 && bt > 0 && h > bt * 2.1;
var iw = bevelOn ? w - bs * 2 : w;
var id = bevelOn ? d - bs * 2 : d;
var ir = Math.max(0, (r || 0) - (bevelOn ? bs : 0));
var depth = bevelOn ? h - bt * 2 : h;
var shape = createRoundedRectShape(iw, id, ir);
var geo = new THREE.ExtrudeGeometry(shape, {
depth: depth,
bevelEnabled: bevelOn,
bevelThickness: bevelOn ? bt : 0,
bevelSize: bevelOn ? bs : 0,
bevelSegments: bevelOn ? 2 : 0,
curveSegments: opts.curveSegments || 5
});
geo.rotateX(-Math.PI * 0.5);
geo.translate(0, yBottom + (bevelOn ? bt : 0), 0);
return geo;
}
function createPipeGeo(pts, radius, fillet, tubularSegs, radialSegs) {
var vs = [];
var i;
for (i = 0; i < pts.length; i++) {
vs.push(new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]));
}
var path = new THREE.CurvePath();
if (vs.length === 2) {
path.add(new THREE.LineCurve3(vs[0], vs[1]));
} else {
var curr = vs[0].clone();
for (i = 1; i < vs.length - 1; i++) {
var prev = vs[i - 1];
var corner = vs[i];
var next = vs[i + 1];
var d1 = corner.distanceTo(prev);
var d2 = corner.distanceTo(next);
var f = Math.min(fillet, d1 * 0.42, d2 * 0.42);
var pIn = corner.clone().lerp(prev, f / d1);
var pOut = corner.clone().lerp(next, f / d2);
if (curr.distanceTo(pIn) > 0.001) {
path.add(new THREE.LineCurve3(curr, pIn));
}
if (f > 0.001) {
path.add(new THREE.QuadraticBezierCurve3(pIn, corner, pOut));
curr = pOut;
} else {
curr = corner;
}
}
if (curr.distanceTo(vs[vs.length - 1]) > 0.001) {
path.add(new THREE.LineCurve3(curr, vs[vs.length - 1]));
}
}
return new THREE.TubeGeometry(path, tubularSegs, radius, radialSegs, false);
}
var GEO_BOX = new THREE.BoxGeometry(1, 1, 1);
var GEO_CYL10 = new THREE.CylinderGeometry(1, 1, 1, 10);
var GEO_CYL6 = new THREE.CylinderGeometry(1, 1, 1, 6);
var GEO_CYL14 = new THREE.CylinderGeometry(1, 1, 1, 14);
var GEO_CYL16 = new THREE.CylinderGeometry(1, 1, 1, 16);
function buildRackFrame() {
var group = new THREE.Group();
group.name = 'Liquid_Rack_Frame';
var frameH = Y_CROWN_TOP - Y_FRAME_BOT; // 3.40
var frameMidY = (Y_CROWN_TOP + Y_FRAME_BOT) * 0.5;
var postH = Y_CROWN_BOT - Y_PLINTH_TOP; // 3.24
var postMidY = (Y_CROWN_BOT + Y_PLINTH_TOP) * 0.5;
var frameDepth = Z_FRONT - Z_REAR; // 1.76
var frameMidZ = (Z_FRONT + Z_REAR) * 0.5;
var posts = [];
var postTrim = [];
var postXs = [-POST_X, POST_X];
var postZs = [POST_ZF, POST_ZR];
var ix, iz, i;
for (ix = 0; ix < 2; ix++) {
for (iz = 0; iz < 2; iz++) {
var px = postXs[ix];
var pz = postZs[iz];
posts.push({ x: px, y: postMidY, z: pz, sx: POST_S, sy: postH, sz: POST_S });
postTrim.push({
x: px + (px < 0 ? -POST_S * 0.5 - 0.004 : POST_S * 0.5 + 0.004),
y: postMidY,
z: pz,
sx: 0.008,
sy: postH - 0.04,
sz: POST_S * 0.55
});
}
}
group.add(buildInstanced(GEO_BOX, MAT.gray1, posts));
group.add(buildInstanced(GEO_BOX, MAT.gray4, postTrim));
var plinthY = (Y_FRAME_BOT + Y_PLINTH_TOP) * 0.5;
var crownY = (Y_CROWN_BOT + Y_CROWN_TOP) * 0.5;
var hBeams = [
{ x: 0, y: plinthY, z: POST_ZF, sx: RACK_W, sy: 0.08, sz: POST_S },
{ x: 0, y: plinthY, z: POST_ZR, sx: RACK_W, sy: 0.08, sz: POST_S },
{ x: -POST_X, y: plinthY, z: frameMidZ, sx: POST_S, sy: 0.08, sz: frameDepth - POST_S * 2 },
{ x: POST_X, y: plinthY, z: frameMidZ, sx: POST_S, sy: 0.08, sz: frameDepth - POST_S * 2 },
{ x: 0, y: plinthY + 0.008, z: 0.42, sx: RACK_W - POST_S * 2, sy: 0.045, sz: 0.06 },
{ x: 0, y: plinthY + 0.008, z: -0.22, sx: RACK_W - POST_S * 2, sy: 0.045, sz: 0.06 },
{ x: 0, y: crownY, z: POST_ZF, sx: RACK_W, sy: 0.08, sz: POST_S },
{ x: 0, y: crownY, z: POST_ZR, sx: RACK_W, sy: 0.08, sz: POST_S },
{ x: -POST_X, y: crownY, z: frameMidZ, sx: POST_S, sy: 0.08, sz: frameDepth - POST_S * 2 },
{ x: POST_X, y: crownY, z: frameMidZ, sx: POST_S, sy: 0.08, sz: frameDepth - POST_S * 2 },
{ x: 0, y: crownY + 0.012, z: 0.54, sx: RACK_W - POST_S * 2, sy: 0.036, sz: 0.05 },
{ x: 0, y: crownY + 0.012, z: 0.14, sx: RACK_W - POST_S * 2, sy: 0.036, sz: 0.05 },
{ x: 0, y: crownY + 0.012, z: -0.26, sx: RACK_W - POST_S * 2, sy: 0.036, sz: 0.05 },
{ x: 0, y: (Y_DIV_LOW_BOT + Y_DIV_LOW_TOP) * 0.5, z: POST_ZF, sx: RACK_W - POST_S * 2, sy: 0.06, sz: 0.052 },
{ x: -POST_X, y: (Y_DIV_LOW_BOT + Y_DIV_LOW_TOP) * 0.5, z: frameMidZ, sx: 0.048, sy: 0.052, sz: frameDepth - POST_S * 2 },
{ x: POST_X, y: (Y_DIV_LOW_BOT + Y_DIV_LOW_TOP) * 0.5, z: frameMidZ, sx: 0.048, sy: 0.052, sz: frameDepth - POST_S * 2 },
{ x: 0, y: (Y_DIV_HI_BOT + Y_DIV_HI_TOP) * 0.5, z: POST_ZF, sx: RACK_W - POST_S * 2, sy: 0.06, sz: 0.052 },
{ x: -POST_X, y: (Y_DIV_HI_BOT + Y_DIV_HI_TOP) * 0.5, z: frameMidZ, sx: 0.048, sy: 0.052, sz: frameDepth - POST_S * 2 },
{ x: POST_X, y: (Y_DIV_HI_BOT + Y_DIV_HI_TOP) * 0.5, z: frameMidZ, sx: 0.048, sy: 0.052, sz: frameDepth - POST_S * 2 },
{ x: 0, y: (Y_DIV_HI_BOT + Y_DIV_HI_TOP) * 0.5, z: POST_ZR, sx: RACK_W - POST_S * 2, sy: 0.052, sz: 0.044 },
{ x: -POST_X, y: 0.12, z: frameMidZ, sx: 0.032, sy: 0.038, sz: frameDepth - POST_S * 2 },
{ x: POST_X, y: 0.12, z: frameMidZ, sx: 0.032, sy: 0.038, sz: frameDepth - POST_S * 2 }
];
group.add(buildInstanced(GEO_BOX, MAT.gray2, hBeams));
group.add(makeBox(RACK_W - 0.16, 0.042, 0.014, MAT.gray5, 0, crownY, Z_FRONT + 0.005));
var rails = [];
var uNotches = [];
var railZs = [0.80, -0.46];
for (ix = -1; ix <= 1; ix += 2) {
for (iz = 0; iz < 2; iz++) {
rails.push({ x: ix * 0.706, y: postMidY, z: railZs[iz], sx: 0.034, sy: postH - 0.04, sz: 0.022 });
}
for (i = 0; i < 36; i++) {
var uy = Y_PLINTH_TOP + 0.08 + i * 0.088;
uNotches.push({ x: ix * 0.706, y: uy, z: 0.813, sx: 0.014, sy: 0.020, sz: 0.005 });
}
}
group.add(buildInstanced(GEO_BOX, MAT.gray4, rails));
group.add(buildInstanced(GEO_BOX, MAT.gray0, uNotches));
var eyeGeo = new THREE.TorusGeometry(0.024, 0.006, 6, 14);
var eyeBases = [];
var eyeRings = [];
for (ix = 0; ix < 2; ix++) {
for (iz = 0; iz < 2; iz++) {
eyeBases.push({ x: postXs[ix], y: Y_CROWN_TOP + 0.008, z: postZs[iz], sx: 0.022, sy: 0.016, sz: 0.022 });
eyeRings.push({ x: postXs[ix], y: Y_CROWN_TOP + 0.030, z: postZs[iz], ry: Math.PI * 0.25 });
}
}
group.add(buildInstanced(GEO_CYL10, MAT.gray5, eyeBases));
group.add(buildInstanced(eyeGeo, MAT.brass, eyeRings));
group.add(makeBox(1.36, 0.020, 0.54, MAT.gray3, 0, Y_PWR_BOT + 0.010, 0.50));
group.add(makeBox(1.36, 0.072, 0.016, MAT.gray2, 0, Y_PWR_BOT + 0.046, 0.77));
var topBars = [];
for (i = -2; i <= 2; i++) {
topBars.push({ x: i * 0.24, y: Y_PWR_BOT + 0.028, z: 0.50, sx: 0.022, sy: 0.016, sz: 0.50 });
}
group.add(buildInstanced(GEO_BOX, MAT.gray5, topBars));
var slideRails = [];
var trayFloors = [];
var traySides = [];
var trayFronts = [];
var trayVents = [];
var trayHandles = [];
var trayLatches = [];
var trayRears = [];
var pipeCradles = [];
for (i = 0; i < TRAY_COUNT; i++) {
var yc = TRAY_Y0 + i * TRAY_PITCH;
slideRails.push({ x: -0.692, y: yc - 0.090, z: 0.17, sx: 0.020, sy: 0.056, sz: 1.24 });
slideRails.push({ x: 0.692, y: yc - 0.090, z: 0.17, sx: 0.020, sy: 0.056, sz: 1.24 });
trayFloors.push({ x: 0, y: yc - 0.120, z: 0.18, sx: 1.35, sy: 0.016, sz: 1.24 });
traySides.push({ x: -0.668, y: yc - 0.080, z: 0.18, sx: 0.014, sy: 0.064, sz: 1.24 });
traySides.push({ x: 0.668, y: yc - 0.080, z: 0.18, sx: 0.014, sy: 0.064, sz: 1.24 });
trayFronts.push({ x: 0, y: yc - 0.072, z: 0.808, sx: 1.36, sy: 0.104, sz: 0.018 });
for (var vx = -4; vx <= 4; vx++) {
trayVents.push({ x: vx * 0.115, y: yc - 0.072, z: 0.819, sx: 0.082, sy: 0.054, sz: 0.005 });
}
for (ix = -1; ix <= 1; ix += 2) {
trayHandles.push({ x: ix * 0.615, y: yc - 0.072, z: 0.848, sx: 0.018, sy: 0.082, sz: 0.016 });
trayHandles.push({ x: ix * 0.615, y: yc - 0.038, z: 0.830, sx: 0.018, sy: 0.014, sz: 0.036 });
trayHandles.push({ x: ix * 0.615, y: yc - 0.106, z: 0.830, sx: 0.018, sy: 0.014, sz: 0.036 });
trayLatches.push({ x: ix * 0.565, y: yc - 0.072, z: 0.823, sx: 0.022, sy: 0.044, sz: 0.014 });
pipeCradles.push({ x: ix * MAN_X, y: yc - 0.062, z: -0.440, sx: 0.042, sy: 0.012, sz: 0.024 });
}
trayRears.push({ x: 0, y: yc - 0.090, z: -0.440, sx: 1.34, sy: 0.044, sz: 0.014 });
}
group.add(buildInstanced(GEO_BOX, MAT.gray6, slideRails));
group.add(buildInstanced(GEO_BOX, MAT.gray3, trayFloors));
group.add(buildInstanced(GEO_BOX, MAT.gray4, traySides));
group.add(buildInstanced(GEO_BOX, MAT.gray1, trayFronts));
group.add(buildInstanced(GEO_BOX, MAT.gray0, trayVents));
group.add(buildInstanced(GEO_BOX, MAT.gray7, trayHandles));
group.add(buildInstanced(GEO_BOX, MAT.brass, trayLatches));
group.add(buildInstanced(GEO_BOX, MAT.gray2, trayRears));
group.add(buildInstanced(GEO_BOX, MAT.gray0, pipeCradles));
var diagStruts = [];
for (ix = -1; ix <= 1; ix += 2) {
diagStruts.push({ x: ix * POST_X, y: -0.34, z: 0.04, sx: 0.016, sy: 0.026, sz: 1.56, rx: 0.42 });
diagStruts.push({ x: ix * POST_X, y: 0.58, z: 0.04, sx: 0.016, sy: 0.026, sz: 1.56, rx: -0.42 });
}
group.add(buildInstanced(GEO_BOX, MAT.gray3, diagStruts));
return group;
}
var PLATE_SHARED = (function () {
var pcbGeo = createExtrudedSlab(1.24, 0.018, 1.14, 0.024, -0.108, { curveSegments: 4 });
var cpBaseGeo = createExtrudedSlab(0.32, 0.028, 0.25, 0.020, -0.074, {
bevelSize: 0.005, bevelThickness: 0.004, curveSegments: 4
});
var supplyTrunkGeo = createPipeGeo([
[-0.60, -0.040, -0.486],
[-0.60, -0.040, -0.435],
[-0.54, -0.040, -0.375],
[-0.54, -0.040, -0.040]
], 0.014, 0.026, 22, 8);
var supplyFrontRunGeo = createPipeGeo([
[-0.54, -0.040, -0.040],
[-0.54, -0.040, 0.340],
[-0.45, -0.010, 0.340],
[-0.35, -0.010, 0.340],
[-0.35, -0.032, 0.340]
], 0.012, 0.022, 26, 8);
var supplyRearBranchGeo = createPipeGeo([
[-0.54, -0.040, -0.040],
[-0.45, -0.010, -0.040],
[-0.35, -0.010, -0.040],
[-0.35, -0.032, -0.040]
], 0.012, 0.018, 18, 8);
var bridgeRearGeo = createPipeGeo([
[-0.17, -0.032, -0.040],
[-0.17, 0.002, -0.040],
[0.17, 0.002, -0.040],
[0.17, -0.032, -0.040]
], 0.0115, 0.018, 18, 8);
var bridgeFrontGeo = createPipeGeo([
[-0.17, -0.032, 0.340],
[-0.17, 0.002, 0.340],
[0.17, 0.002, 0.340],
[0.17, -0.032, 0.340]
], 0.0115, 0.018, 18, 8);
var returnFrontRunGeo = createPipeGeo([
[0.35, -0.032, 0.340],
[0.35, -0.010, 0.340],
[0.45, -0.010, 0.340],
[0.54, -0.040, 0.340],
[0.54, -0.040, -0.040]
], 0.012, 0.022, 26, 8);
var returnRearBranchGeo = createPipeGeo([
[0.35, -0.032, -0.040],
[0.35, -0.010, -0.040],
[0.45, -0.010, -0.040],
[0.54, -0.040, -0.040]
], 0.012, 0.018, 18, 8);
var returnTrunkGeo = createPipeGeo([
[0.54, -0.040, -0.040],
[0.54, -0.040, -0.375],
[0.60, -0.040, -0.435],
[0.60, -0.040, -0.486]
], 0.014, 0.026, 22, 8);
return {
pcbGeo: pcbGeo,
cpBaseGeo: cpBaseGeo,
supplyTrunkGeo: supplyTrunkGeo,
supplyFrontRunGeo: supplyFrontRunGeo,
supplyRearBranchGeo: supplyRearBranchGeo,
bridgeRearGeo: bridgeRearGeo,
bridgeFrontGeo: bridgeFrontGeo,
returnFrontRunGeo: returnFrontRunGeo,
returnRearBranchGeo: returnRearBranchGeo,
returnTrunkGeo: returnTrunkGeo
};
})();
function buildColdPlateTray(trayIdx) {
var group = new THREE.Group();
group.name = 'ColdPlate_Loop_' + trayIdx;
var yc = TRAY_Y0 + trayIdx * TRAY_PITCH;
group.position.set(0, yc, 0);
var pcb = enableShadows(new THREE.Mesh(PLATE_SHARED.pcbGeo, MAT.gray0));
pcb.position.set(0, 0, 0.16);
group.add(pcb);
var dimms = [];
var dimmCaps = [];
var vrms = [];
var copperBuses = [];
var standoffs = [];
var k, sx, sz;
for (k = 0; k < 12; k++) {
var dx = -0.46 + (k / 11) * 0.92;
if (k === 5 || k === 6) dx += (k === 5 ? -0.02 : 0.02);
dimms.push({ x: dx, y: -0.064, z: 0.59, sx: 0.022, sy: 0.052, sz: 0.21 });
dimmCaps.push({ x: dx, y: -0.037, z: 0.59, sx: 0.024, sy: 0.006, sz: 0.214 });
}
for (k = 0; k < 8; k++) {
var vx = -0.42 + (k / 7) * 0.84;
vrms.push({ x: vx, y: -0.074, z: -0.29, sx: 0.064, sy: 0.032, sz: 0.095 });
}
copperBuses.push({ x: 0, y: -0.088, z: -0.205, sx: 0.96, sy: 0.005, sz: 0.024 });
copperBuses.push({ x: 0, y: -0.088, z: 0.150, sx: 0.92, sy: 0.005, sz: 0.020 });
copperBuses.push({ x: 0, y: -0.088, z: 0.468, sx: 0.96, sy: 0.005, sz: 0.020 });
for (sx = -1; sx <= 1; sx += 2) {
for (sz = -1; sz <= 1; sz++) {
standoffs.push({ x: sx * 0.56, y: -0.110, z: 0.16 + sz * 0.46, sx: 0.016, sy: 0.005, sz: 0.016 });
}
}
group.add(buildInstanced(GEO_BOX, MAT.gray1, dimms));
group.add(buildInstanced(GEO_BOX, MAT.gray5, dimmCaps));
group.add(buildInstanced(GEO_BOX, MAT.gray2, vrms));
group.add(buildInstanced(GEO_BOX, MAT.copper, copperBuses));
group.add(buildInstanced(GEO_CYL10, MAT.brass, standoffs));
var plateCenters = [
[-0.26, -0.04],
[0.26, -0.04],
[-0.26, 0.34],
[0.26, 0.34]
];
var sockets = [];
var cpFins = [];
var brackets = [];
var cpScrews = [];
var cpBosses = [];
for (k = 0; k < plateCenters.length; k++) {
var cx = plateCenters[k][0];
var cz = plateCenters[k][1];
sockets.push({ x: cx, y: -0.082, z: cz, sx: 0.29, sy: 0.016, sz: 0.22 });
var cpMesh = enableShadows(new THREE.Mesh(PLATE_SHARED.cpBaseGeo, MAT.copper));
cpMesh.position.set(cx, 0, cz);
group.add(cpMesh);
for (var fi = -3; fi <= 3; fi++) {
cpFins.push({ x: cx, y: -0.041, z: cz + fi * 0.026, sx: 0.125, sy: 0.010, sz: 0.011 });
}
brackets.push({ x: cx, y: -0.044, z: cz - 0.108, sx: 0.31, sy: 0.008, sz: 0.022 });
brackets.push({ x: cx, y: -0.044, z: cz + 0.108, sx: 0.31, sy: 0.008, sz: 0.022 });
brackets.push({ x: cx - 0.146, y: -0.044, z: cz, sx: 0.022, sy: 0.008, sz: 0.21 });
brackets.push({ x: cx + 0.146, y: -0.044, z: cz, sx: 0.022, sy: 0.008, sz: 0.21 });
for (sx = -1; sx <= 1; sx += 2) {
for (sz = -1; sz <= 1; sz += 2) {
cpScrews.push({ x: cx + sx * 0.135, y: -0.036, z: cz + sz * 0.102, sx: 0.011, sy: 0.016, sz: 0.011 });
}
}
cpBosses.push({ x: cx - 0.09, y: -0.036, z: cz, sx: 0.022, sy: 0.020, sz: 0.022 });
cpBosses.push({ x: cx + 0.09, y: -0.036, z: cz, sx: 0.022, sy: 0.020, sz: 0.022 });
}
group.add(buildInstanced(GEO_BOX, MAT.gray1, sockets));
group.add(buildInstanced(GEO_BOX, MAT.copperMatte, cpFins));
group.add(buildInstanced(GEO_BOX, MAT.gray6, brackets));
group.add(buildInstanced(GEO_CYL6, MAT.gray7, cpScrews));
group.add(buildInstanced(GEO_CYL6, MAT.brass, cpBosses));
group.add(enableShadows(new THREE.Mesh(PLATE_SHARED.supplyTrunkGeo, MAT.gray7)));
group.add(enableShadows(new THREE.Mesh(PLATE_SHARED.supplyFrontRunGeo, MAT.gray7)));
group.add(enableShadows(new THREE.Mesh(PLATE_SHARED.supplyRearBranchGeo, MAT.gray7)));
group.add(enableShadows(new THREE.Mesh(PLATE_SHARED.bridgeRearGeo, MAT.brass)));
group.add(enableShadows(new THREE.Mesh(PLATE_SHARED.bridgeFrontGeo, MAT.brass)));
group.add(enableShadows(new THREE.Mesh(PLATE_SHARED.returnFrontRunGeo, MAT.copper)));
group.add(enableShadows(new THREE.Mesh(PLATE_SHARED.returnRearBranchGeo, MAT.copper)));
group.add(enableShadows(new THREE.Mesh(PLATE_SHARED.returnTrunkGeo, MAT.copper)));
var tBlocks = [
{ x: -0.54, y: -0.040, z: -0.040, sx: 0.042, sy: 0.038, sz: 0.056 },
{ x: 0.54, y: -0.040, z: -0.040, sx: 0.042, sy: 0.038, sz: 0.056 }
];
var pipeClamps = [
{ x: -0.54, y: -0.064, z: -0.24, sx: 0.034, sy: 0.048, sz: 0.026 },
{ x: -0.54, y: -0.064, z: 0.16, sx: 0.034, sy: 0.048, sz: 0.026 },
{ x: 0.54, y: -0.064, z: -0.24, sx: 0.034, sy: 0.048, sz: 0.026 },
{ x: 0.54, y: -0.064, z: 0.16, sx: 0.034, sy: 0.048, sz: 0.026 }
];
group.add(buildInstanced(GEO_BOX, MAT.brass, tBlocks));
group.add(buildInstanced(GEO_BOX, MAT.gray2, pipeClamps));
return group;
}
function buildManifold(side) {
var isSupply = side < 0;
var group = new THREE.Group();
group.name = isSupply ? 'Supply_Manifold_Left' : 'Return_Manifold_Right';
group.position.set(side * MAN_X, 0, MAN_Z);
var yBot = -1.21;
var yTop = 1.03;
var pipeH = yTop - yBot; // 2.24
var pipeMidY = (yBot + yTop) * 0.5;
var mainMat = isSupply ? MAT.gray6 : MAT.gray2;
var accentMat = isSupply ? MAT.brass : MAT.copper;
group.add(makeCyl(MAN_R, MAN_R, pipeH, 18, mainMat, 0, pipeMidY, 0));
group.add(makeBox(0.022, pipeH - 0.12, 0.024, MAT.gray1, 0, pipeMidY, -MAN_R - 0.008));
group.add(makeCyl(0.074, 0.074, 0.022, 18, MAT.gray5, 0, -1.209, 0));
group.add(makeCyl(0.058, 0.058, 0.028, 16, accentMat, 0, -1.186, 0));
var flangeBolts = [];
var b;
for (b = 0; b < 6; b++) {
var ang = (b / 6) * Math.PI * 2;
flangeBolts.push({
x: Math.cos(ang) * 0.060,
y: -1.196,
z: Math.sin(ang) * 0.060,
sx: 0.009,
sy: 0.022,
sz: 0.009
});
}
group.add(buildInstanced(GEO_CYL6, MAT.gray7, flangeBolts));
group.add(makeCyl(0.052, 0.056, 0.028, 16, MAT.gray5, 0, yTop + 0.014, 0));
group.add(makeCyl(0.022, 0.026, 0.056, 12, MAT.brass, 0, yTop + 0.056, 0));
group.add(makeCyl(0.032, 0.032, 0.014, 12, MAT.gray7, 0, yTop + 0.090, 0));
group.add(makeCyl(0.010, 0.010, 0.042, 8, MAT.brass, side * 0.052, yTop - 0.08, 0, 0, 0, Math.PI * 0.5));
group.add(makeCyl(0.034, 0.034, 0.020, 14, MAT.gray5, side * 0.076, yTop - 0.08, 0, Math.PI * 0.5, 0, 0));
group.add(makeCyl(0.026, 0.026, 0.022, 14, MAT.gray7, side * 0.076, yTop - 0.08, 0, Math.PI * 0.5, 0, 0));
group.add(makeCyl(0.014, 0.014, 0.048, 10, MAT.brass, side * 0.054, -1.10, 0, 0, 0, Math.PI * 0.5));
group.add(makeBox(0.012, 0.054, 0.014, MAT.gray1, side * 0.078, -1.08, 0));
var portBodies = [];
var portCollars = [];
var ringBands = [];
var clampBodies = [];
var clampArms = [];
for (var i = 0; i < TRAY_COUNT; i++) {
var py = TRAY_Y0 + i * TRAY_PITCH - 0.040;
portBodies.push({ x: 0, y: py, z: 0.048, sx: 0.022, sy: 0.048, sz: 0.022, rx: Math.PI * 0.5 });
portCollars.push({ x: 0, y: py, z: 0.042, sx: 0.030, sy: 0.022, sz: 0.030, rx: Math.PI * 0.5 });
ringBands.push({ x: 0, y: py + 0.085, z: 0, sx: MAN_R + 0.008, sy: 0.020, sz: MAN_R + 0.008 });
}
var clampYs = [-1.02, -0.32, 0.32, 0.94];
for (var c = 0; c < clampYs.length; c++) {
var cy = clampYs[c];
clampBodies.push({ x: 0, y: cy, z: 0, sx: MAN_R + 0.012, sy: 0.034, sz: MAN_R + 0.012 });
clampArms.push({ x: 0, y: cy, z: -0.076, sx: 0.056, sy: 0.026, sz: 0.074 });
}
group.add(buildInstanced(GEO_CYL14, MAT.gray5, portBodies));
group.add(buildInstanced(GEO_CYL6, accentMat, portCollars));
group.add(buildInstanced(GEO_CYL16, accentMat, ringBands));
group.add(buildInstanced(GEO_CYL14, MAT.gray1, clampBodies));
group.add(buildInstanced(GEO_BOX, MAT.gray1, clampArms));
return group;
}
function buildQuickDisconnectBank(side) {
var isSupply = side < 0;
var group = new THREE.Group();
group.name = isSupply ? 'QuickDisconnect_Supply_Bank' : 'QuickDisconnect_Return_Bank';
group.position.set(side * MAN_X, 0, QD_Z_MID);
var oRingGeo = new THREE.TorusGeometry(0.0165, 0.0042, 6, 14);
var femaleBodyItems = [];
var femaleHexItems = [];
var sleeveItems = [];
var oRingItems = [];
var poppetItems = [];
var maleBodyItems = [];
var maleHexItems = [];
var i, py;
for (i = 0; i < TRAY_COUNT; i++) {
py = TRAY_Y0 + i * TRAY_PITCH - 0.040;
femaleBodyItems.push({ x: 0, y: py, z: -0.024, sx: 0.022, sy: 0.044, sz: 0.022, rx: Math.PI * 0.5 });
femaleHexItems.push({ x: 0, y: py, z: -0.039, sx: 0.027, sy: 0.014, sz: 0.027, rx: Math.PI * 0.5 });
sleeveItems.push({ x: 0, y: py, z: -0.016, sx: 0.0265, sy: 0.022, sz: 0.0265, rx: Math.PI * 0.5 });
oRingItems.push({ x: 0, y: py, z: -0.002 });
poppetItems.push({ x: 0, y: py, z: -0.003, sx: 0.011, sy: 0.014, sz: 0.011, rx: Math.PI * 0.5 });
maleBodyItems.push({ x: 0, y: py, z: 0.023, sx: 0.018, sy: 0.046, sz: 0.018, rx: Math.PI * 0.5 });
maleHexItems.push({ x: 0, y: py, z: 0.038, sx: 0.024, sy: 0.014, sz: 0.024, rx: Math.PI * 0.5 });
}
var instFemaleBody = buildInstanced(GEO_CYL14, MAT.gray7, femaleBodyItems);
var instFemaleHex = buildInstanced(GEO_CYL6, MAT.gray4, femaleHexItems);
var instSleeve = buildInstanced(GEO_CYL16, isSupply ? MAT.brass : MAT.copper, sleeveItems);
var instORing = buildInstanced(oRingGeo, MAT.gray0, oRingItems);
var instPoppet = buildInstanced(GEO_CYL10, MAT.brass, poppetItems);
var instMaleBody = buildInstanced(GEO_CYL14, MAT.gray6, maleBodyItems);
var instMaleHex = buildInstanced(GEO_CYL6, MAT.gray5, maleHexItems);
group.add(instFemaleBody);
group.add(instFemaleHex);
group.add(instSleeve);
group.add(instORing);
group.add(instPoppet);
group.add(instMaleBody);
group.add(instMaleHex);
var femaleSet = [
{ mesh: instFemaleBody, bz: -0.024 },
{ mesh: instFemaleHex, bz: -0.039 },
{ mesh: instSleeve, bz: -0.016 },
{ mesh: instORing, bz: -0.002 },
{ mesh: instPoppet, bz: -0.003 }
];
var maleSet = [
{ mesh: instMaleBody, bz: 0.023 },
{ mesh: instMaleHex, bz: 0.038 }
];
group.userData.onExplode = function (t) {
var u = Number(t);
if (!isFinite(u) || u < 0) u = 0;
if (u > 1.15) u = 1.15;
var shift = 0.068 * u;
var s, idx, arr;
for (s = 0; s < femaleSet.length; s++) {
arr = femaleSet[s].mesh.instanceMatrix.array;
for (idx = 0; idx < TRAY_COUNT; idx++) {
arr[idx * 16 + 14] = femaleSet[s].bz - shift;
}
femaleSet[s].mesh.instanceMatrix.needsUpdate = true;
}
for (s = 0; s < maleSet.length; s++) {
arr = maleSet[s].mesh.instanceMatrix.array;
for (idx = 0; idx < TRAY_COUNT; idx++) {
arr[idx * 16 + 14] = maleSet[s].bz + shift;
}
maleSet[s].mesh.instanceMatrix.needsUpdate = true;
}
};
return group;
}
function buildCdu() {
var group = new THREE.Group();
group.name = 'Coolant_Distribution_Unit';
var cduW = 1.38;
var cduH = Y_CDU_TOP - Y_CDU_BOT; // 0.61
var cduMidY = (Y_CDU_TOP + Y_CDU_BOT) * 0.5; // -1.235
var cduZF = 0.84;
var cduZR = -0.52;
var cduD = cduZF - cduZR; // 1.36
var cduMidZ = (cduZF + cduZR) * 0.5; // 0.16
var feet = [
{ x: -0.58, y: -1.55, z: 0.72, sx: 0.065, sy: 0.020, sz: 0.065 },
{ x: 0.58, y: -1.55, z: 0.72, sx: 0.065, sy: 0.020, sz: 0.065 },
{ x: -0.58, y: -1.55, z: -0.40, sx: 0.065, sy: 0.020, sz: 0.065 },
{ x: 0.58, y: -1.55, z: -0.40, sx: 0.065, sy: 0.020, sz: 0.065 }
];
group.add(buildInstanced(GEO_CYL10, MAT.gray0, feet));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlab(cduW, 0.44, cduD, 0.024, Y_CDU_BOT, {
bevelSize: 0.008, bevelThickness: 0.006, curveSegments: 4
}),
MAT.gray1
)));
var upperH = 0.17;
var upperY = -1.10 + upperH * 0.5;
group.add(makeBox(0.08, upperH, cduD - 0.02, MAT.gray3, -cduW * 0.5 + 0.04, upperY, cduMidZ));
group.add(makeBox(0.08, upperH, cduD - 0.02, MAT.gray3, cduW * 0.5 - 0.04, upperY, cduMidZ));
group.add(makeBox(cduW - 0.16, upperH, 0.10, MAT.gray3, 0, upperY, cduZF - 0.05));
group.add(makeBox(cduW - 0.16, upperH, 0.10, MAT.gray2, 0, upperY, cduZR + 0.05));
group.add(makeBox(cduW - 0.16, 0.012, cduD - 0.20, MAT.gray0, 0, -1.096, cduMidZ));
var hxFins = [];
var f;
for (f = 0; f < 22; f++) {
hxFins.push({ x: -0.52 + f * 0.020, y: -1.018, z: 0.14, sx: 0.011, sy: 0.145, sz: 0.54 });
}
group.add(buildInstanced(GEO_BOX, MAT.copper, hxFins));
group.add(makeBox(0.016, 0.155, 0.57, MAT.gray6, -0.538, -1.018, 0.14));
group.add(makeBox(0.016, 0.155, 0.57, MAT.gray6, -0.082, -1.018, 0.14));
var pumpZs = [-0.14, 0.36];
for (f = 0; f < 2; f++) {
var pz = pumpZs[f];
group.add(makeCyl(0.145, 0.145, 0.125, 18, MAT.gray5, 0.34, -1.028, pz));
group.add(makeCyl(0.162, 0.162, 0.018, 18, MAT.gray6, 0.34, -0.966, pz));
group.add(makeCyl(0.072, 0.082, 0.036, 14, MAT.gray2, 0.34, -0.948, pz));
group.add(makeCyl(0.036, 0.036, 0.016, 12, MAT.brass, 0.34, -0.938, pz));
}
group.add(makeCyl(0.105, 0.105, 0.145, 16, MAT.gray6, 0.04, -1.018, -0.26));
group.add(makeCyl(0.026, 0.026, 0.024, 10, MAT.brass, 0.04, -0.938, -0.26));
var intPipe1 = createPipeGeo([
[-0.30, -0.99, -0.13],
[-0.30, -0.99, -0.34],
[-0.56, -0.99, -0.34],
[-0.56, -1.09, -0.44]
], 0.022, 0.04, 18, 8);
var intPipe2 = createPipeGeo([
[0.34, -1.00, 0.36],
[0.10, -1.00, 0.36],
[0.10, -1.00, 0.14],
[-0.08, -1.00, 0.14]
], 0.022, 0.04, 18, 8);
var intPipe3 = createPipeGeo([
[0.34, -1.00, -0.14],
[0.56, -1.00, -0.14],
[0.56, -1.09, -0.44]
], 0.022, 0.04, 16, 8);
group.add(enableShadows(new THREE.Mesh(intPipe1, MAT.gray7)));
group.add(enableShadows(new THREE.Mesh(intPipe2, MAT.brass)));
group.add(enableShadows(new THREE.Mesh(intPipe3, MAT.copper)));
group.add(makeBox(cduW - 0.04, cduH - 0.04, 0.024, MAT.gray4, 0, cduMidY, cduZF + 0.008));
group.add(makeBox(0.46, 0.44, 0.012, MAT.copperMatte, -0.40, cduMidY, cduZF + 0.018));
var louvers = [];
for (f = 0; f < 10; f++) {
louvers.push({ x: -0.40, y: Y_CDU_BOT + 0.105 + f * 0.044, z: cduZF + 0.026, sx: 0.46, sy: 0.018, sz: 0.012, rx: 0.32 });
}
group.add(buildInstanced(GEO_BOX, MAT.gray0, louvers));
group.add(makeBox(0.36, 0.46, 0.016, MAT.gray0, 0.07, cduMidY, cduZF + 0.020));
var gaugeYs = [cduMidY + 0.11, cduMidY - 0.08];
for (f = 0; f < 2; f++) {
group.add(makeCyl(0.068, 0.068, 0.018, 16, MAT.brass, -0.02, gaugeYs[f], cduZF + 0.030, Math.PI * 0.5, 0, 0));
group.add(makeCyl(0.056, 0.056, 0.020, 16, MAT.gray7, -0.02, gaugeYs[f], cduZF + 0.031, Math.PI * 0.5, 0, 0));
group.add(makeBox(0.044, 0.007, 0.006, MAT.gray0, -0.01, gaugeYs[f] + 0.012, cduZF + 0.042));
}
group.add(makeBox(0.078, 0.36, 0.014, MAT.gray2, 0.155, cduMidY, cduZF + 0.026));
group.add(makeBox(0.056, 0.23, 0.016, MAT.coolant, 0.155, cduMidY - 0.055, cduZF + 0.030));
group.add(makeBox(0.062, 0.34, 0.006, MAT.glass, 0.155, cduMidY, cduZF + 0.040));
var ticks = [];
for (f = 0; f < 7; f++) {
ticks.push({ x: 0.155, y: cduMidY - 0.14 + f * 0.046, z: cduZF + 0.044, sx: 0.036, sy: 0.005, sz: 0.003 });
}
group.add(buildInstanced(GEO_BOX, MAT.gray7, ticks));
var pumpRowYs = [cduMidY + 0.118, cduMidY - 0.118];
var pumpHandles = [];
var pumpKnobs = [];
for (f = 0; f < 2; f++) {
var py = pumpRowYs[f];
group.add(makeBox(0.34, 0.20, 0.024, MAT.gray5, 0.465, py, cduZF + 0.022));
group.add(makeBox(0.26, 0.12, 0.010, MAT.gray2, 0.465, py, cduZF + 0.035));
pumpHandles.push({ x: 0.465, y: py, z: cduZF + 0.064, sx: 0.22, sy: 0.018, sz: 0.014 });
pumpHandles.push({ x: 0.365, y: py, z: cduZF + 0.048, sx: 0.018, sy: 0.018, sz: 0.032 });
pumpHandles.push({ x: 0.565, y: py, z: cduZF + 0.048, sx: 0.018, sy: 0.018, sz: 0.032 });
pumpKnobs.push({ x: 0.320, y: py + 0.068, z: cduZF + 0.040, sx: 0.014, sy: 0.018, sz: 0.014, rx: Math.PI * 0.5 });
pumpKnobs.push({ x: 0.610, y: py - 0.068, z: cduZF + 0.040, sx: 0.014, sy: 0.018, sz: 0.014, rx: Math.PI * 0.5 });
}
group.add(buildInstanced(GEO_BOX, MAT.gray7, pumpHandles));
group.add(buildInstanced(GEO_CYL10, MAT.brass, pumpKnobs));
for (var s = -1; s <= 1; s += 2) {
var riserGeo = createPipeGeo([
[s * MAN_X, -1.36, cduZR + 0.02],
[s * MAN_X, -1.36, MAN_Z],
[s * MAN_X, -1.22, MAN_Z]
], 0.042, 0.048, 16, 12);
group.add(enableShadows(new THREE.Mesh(riserGeo, s < 0 ? MAT.gray6 : MAT.copper)));
group.add(makeCyl(0.074, 0.074, 0.022, 18, MAT.brass, s * MAN_X, -1.231, MAN_Z));
group.add(makeCyl(0.038, 0.038, 0.22, 14, s < 0 ? MAT.gray5 : MAT.gray2, s * 0.24, -1.34, cduZR - 0.11, Math.PI * 0.5, 0, 0));
group.add(makeCyl(0.062, 0.062, 0.020, 14, MAT.brass, s * 0.24, -1.34, cduZR - 0.22, Math.PI * 0.5, 0, 0));
group.add(makeBox(0.014, 0.088, 0.018, MAT.gray7, s * 0.24, -1.28, cduZR - 0.12));
}
return group;
}
function buildLeakDetection() {
var group = new THREE.Group();
group.name = 'Leak_Detection_Tray_And_Rope';
var panW = 1.66;
var panZF = 0.95;
var panZR = -1.01;
var panD = panZF - panZR; // 1.96
var panMidZ = (panZF + panZR) * 0.5; // -0.03
var wallH = Y_DRIP_RIM - Y_DRIP_FLOOR; // 0.09
var wallY = Y_DRIP_FLOOR + wallH * 0.5;
var wallT = 0.024;
group.add(makeBox(panW, 0.020, panD, MAT.gray4, 0, Y_DRIP_BOT + 0.010, panMidZ));
var walls = [
{ x: 0, y: wallY, z: panZF - wallT * 0.5, sx: panW, sy: wallH, sz: wallT },
{ x: 0, y: wallY, z: panZR + wallT * 0.5, sx: panW, sy: wallH, sz: wallT },
{ x: -panW * 0.5 + wallT * 0.5, y: wallY, z: panMidZ, sx: wallT, sy: wallH, sz: panD - wallT * 2 },
{ x: panW * 0.5 - wallT * 0.5, y: wallY, z: panMidZ, sx: wallT, sy: wallH, sz: panD - wallT * 2 }
];
group.add(buildInstanced(GEO_BOX, MAT.gray5, walls));
var rimLips = [
{ x: 0, y: Y_DRIP_RIM + 0.005, z: panZF - 0.006, sx: panW + 0.02, sy: 0.010, sz: 0.036 },
{ x: 0, y: Y_DRIP_RIM + 0.005, z: panZR + 0.006, sx: panW + 0.02, sy: 0.010, sz: 0.036 },
{ x: -panW * 0.5 + 0.006, y: Y_DRIP_RIM + 0.005, z: panMidZ, sx: 0.036, sy: 0.010, sz: panD + 0.02 },
{ x: panW * 0.5 - 0.006, y: Y_DRIP_RIM + 0.005, z: panMidZ, sx: 0.036, sy: 0.010, sz: panD + 0.02 }
];
group.add(buildInstanced(GEO_BOX, MAT.gray6, rimLips));
var padH = Y_FRAME_BOT - Y_DRIP_FLOOR; // 0.10
var padY = Y_DRIP_FLOOR + padH * 0.5;
var cornerPads = [
{ x: -POST_X, y: padY, z: POST_ZF, sx: 0.096, sy: padH, sz: 0.096 },
{ x: POST_X, y: padY, z: POST_ZF, sx: 0.096, sy: padH, sz: 0.096 },
{ x: -POST_X, y: padY, z: POST_ZR, sx: 0.096, sy: padH, sz: 0.096 },
{ x: POST_X, y: padY, z: POST_ZR, sx: 0.096, sy: padH, sz: 0.096 }
];
group.add(buildInstanced(GEO_BOX, MAT.gray0, cornerPads));
var ribs = [];
for (var r = -4; r <= 4; r++) {
ribs.push({ x: r * 0.105, y: Y_DRIP_FLOOR + 0.006, z: 0.18, sx: 0.024, sy: 0.012, sz: 1.06 });
}
group.add(buildInstanced(GEO_BOX, MAT.gray3, ribs));
group.add(makeCyl(0.022, 0.022, 0.065, 10, MAT.brass, panW * 0.5 + 0.028, Y_DRIP_FLOOR + 0.032, -0.78, 0, 0, Math.PI * 0.5));
group.add(makeBox(0.16, 0.052, 0.095, MAT.beigeMatte, 0.49, Y_DRIP_FLOOR + 0.028, 0.82));
group.add(makeBox(0.14, 0.010, 0.076, MAT.gray1, 0.49, Y_DRIP_FLOOR + 0.056, 0.82));
var ropeY = Y_DRIP_FLOOR + 0.016; // -1.724
var ropePts = [
[0.41, ropeY, 0.85],
[-0.65, ropeY, 0.85],
[-0.65, ropeY, -0.92],
[0.65, ropeY, -0.92],
[0.65, ropeY, -0.65],
[-0.54, ropeY, -0.65],
[-0.54, ropeY, -0.45],
[0.65, ropeY, -0.45],
[0.65, ropeY, 0.78],
[0.57, ropeY, 0.78]
];
var ropeGeo = createPipeGeo(ropePts, 0.015, 0.036, 96, 8);
group.add(enableShadows(new THREE.Mesh(ropeGeo, MAT.leakRope)));
var clips = [
{ x: -0.35, y: ropeY, z: 0.85, sx: 0.022, sy: 0.034, sz: 0.044 },
{ x: 0.05, y: ropeY, z: 0.85, sx: 0.022, sy: 0.034, sz: 0.044 },
{ x: -0.65, y: ropeY, z: 0.42, sx: 0.044, sy: 0.034, sz: 0.022 },
{ x: -0.65, y: ropeY, z: -0.15, sx: 0.044, sy: 0.034, sz: 0.022 },
{ x: -0.65, y: ropeY, z: -0.72, sx: 0.044, sy: 0.034, sz: 0.022 },
{ x: -0.25, y: ropeY, z: -0.92, sx: 0.022, sy: 0.034, sz: 0.044 },
{ x: 0.25, y: ropeY, z: -0.92, sx: 0.022, sy: 0.034, sz: 0.044 },
{ x: -0.18, y: ropeY, z: -0.65, sx: 0.022, sy: 0.034, sz: 0.044 },
{ x: 0.24, y: ropeY, z: -0.65, sx: 0.022, sy: 0.034, sz: 0.044 },
{ x: -0.18, y: ropeY, z: -0.45, sx: 0.022, sy: 0.034, sz: 0.044 },
{ x: 0.24, y: ropeY, z: -0.45, sx: 0.022, sy: 0.034, sz: 0.044 },
{ x: 0.65, y: ropeY, z: 0.05, sx: 0.044, sy: 0.034, sz: 0.022 },
{ x: 0.65, y: ropeY, z: 0.48, sx: 0.044, sy: 0.034, sz: 0.022 }
];
group.add(buildInstanced(GEO_BOX, MAT.gray0, clips));
return group;
}
function buildPowerShelf() {
var group = new THREE.Group();
group.name = 'Rear_Upper_Power_Shelf';
var shelfW = 1.38;
var shelfH = Y_PWR_TOP - Y_PWR_BOT; // 0.50
var shelfMidY = (Y_PWR_TOP + Y_PWR_BOT) * 0.5; // 1.42
var zFront = 0.16;
var zRear = -0.84;
var shelfD = zFront - zRear; // 1.00
var midZ = (zFront + zRear) * 0.5; // -0.34
var t = 0.022;
group.add(makeBox(shelfW, t, shelfD, MAT.gray2, 0, Y_PWR_BOT + t * 0.5, midZ));
group.add(makeBox(shelfW, t, shelfD, MAT.gray3, 0, Y_PWR_TOP - t * 0.5, midZ));
group.add(makeBox(t, shelfH - t * 2, shelfD, MAT.gray1, -shelfW * 0.5 + t * 0.5, shelfMidY, midZ));
group.add(makeBox(t, shelfH - t * 2, shelfD, MAT.gray1, shelfW * 0.5 - t * 0.5, shelfMidY, midZ));
group.add(makeBox(shelfW - t * 2, shelfH - t * 2, t, MAT.gray1, 0, shelfMidY, zFront - t * 0.5));
var topSlots = [];
for (var s = -5; s <= 5; s++) {
topSlots.push({ x: s * 0.11, y: Y_PWR_TOP + 0.003, z: midZ, sx: 0.055, sy: 0.006, sz: 0.68 });
}
group.add(buildInstanced(GEO_BOX, MAT.gray0, topSlots));
group.add(makeBox(1.24, 0.044, 0.024, MAT.copper, 0, shelfMidY + 0.088, zFront + 0.028));
group.add(makeBox(1.24, 0.044, 0.024, MAT.copper, 0, shelfMidY - 0.088, zFront + 0.028));
var insulators = [];
var busClips = [];
for (var b = 0; b < 6; b++) {
var bx = -0.54 + b * 0.216;
insulators.push({ x: bx, y: shelfMidY + 0.088, z: zFront + 0.010, sx: 0.022, sy: 0.022, sz: 0.022, rx: Math.PI * 0.5 });
insulators.push({ x: bx, y: shelfMidY - 0.088, z: zFront + 0.010, sx: 0.022, sy: 0.022, sz: 0.022, rx: Math.PI * 0.5 });
busClips.push({ x: bx, y: shelfMidY, z: zFront + 0.036, sx: 0.032, sy: 0.13, sz: 0.012 });
}
group.add(buildInstanced(GEO_CYL10, MAT.beigeMatte, insulators));
group.add(buildInstanced(GEO_BOX, MAT.gray6, busClips));
var divs = [];
for (var d = 1; d < 6; d++) {
divs.push({ x: -0.66 + d * 0.22, y: shelfMidY, z: midZ - 0.02, sx: 0.008, sy: shelfH - t * 2 - 0.01, sz: shelfD - 0.06 });
}
group.add(buildInstanced(GEO_BOX, MAT.gray4, divs));
var psuModules = [];
var psuW = 0.202;
var psuH = shelfH - t * 2 - 0.022; // 0.434
var psuD = shelfD - 0.05; // 0.95
for (var p = 0; p < 6; p++) {
var px = -0.55 + p * 0.22;
var psu = new THREE.Group();
psu.position.set(px, shelfMidY, midZ - 0.01);
psu.add(makeBox(psuW, psuH, psuD, p % 2 === 0 ? MAT.gray4 : MAT.gray3, 0, 0, 0));
psu.add(makeBox(psuW - 0.012, psuH - 0.012, 0.018, MAT.gray5, 0, 0, -psuD * 0.5 - 0.006));
psu.add(makeBox(psuW - 0.044, 0.18, 0.010, MAT.gray0, 0, 0.085, -psuD * 0.5 - 0.014));
psu.add(makeBox(0.082, 0.056, 0.012, MAT.gray0, 0, -0.065, -psuD * 0.5 - 0.014));
psu.add(makeBox(0.044, 0.016, 0.012, MAT.brass, 0, -0.065, -psuD * 0.5 - 0.018));
psu.add(makeBox(0.11, 0.016, 0.014, MAT.gray7, 0, -0.155, -psuD * 0.5 - 0.044));
psu.add(makeBox(0.014, 0.016, 0.032, MAT.gray7, -0.048, -0.155, -psuD * 0.5 - 0.026));
psu.add(makeBox(0.014, 0.016, 0.032, MAT.gray7, 0.048, -0.155, -psuD * 0.5 - 0.026));
psu.add(makeBox(0.038, 0.026, 0.020, MAT.brass, 0.056, 0.182, -psuD * 0.5 - 0.018));
group.add(psu);
psuModules.push({ obj: psu, bz: midZ - 0.01, slide: (p === 1 || p === 4) ? -0.24 : 0 });
}
group.userData.onExplode = function (t) {
var u = Number(t);
if (!isFinite(u) || u < 0) u = 0;
if (u > 1.15) u = 1.15;
for (var i = 0; i < psuModules.length; i++) {
if (psuModules[i].slide !== 0) {
psuModules[i].obj.position.z = psuModules[i].bz + psuModules[i].slide * u;
}
}
};
return group;
}
function buildFanWall() {
var group = new THREE.Group();
group.name = 'Rear_Modular_Fan_Wall';
var wallW = 1.44;
var wallYBot = -0.84;
var wallYTop = 1.08;
var wallH = wallYTop - wallYBot; // 1.92
var wallMidY = (wallYTop + wallYBot) * 0.5; // 0.12
var zBack = -0.96;
var plateD = 0.095; // plate spans z in [-0.96, -0.865]
var fanR = 0.250;
var fanCenters = [];
var rowYs = [-0.50, 0.12, 0.74];
var colXs = [-0.35, 0.35];
var r, c;
for (r = 0; r < rowYs.length; r++) {
for (c = 0; c < colXs.length; c++) {
fanCenters.push([colXs[c], rowYs[r]]);
}
}
var wallShape = createRoundedRectShape(wallW, wallH, 0.036);
for (var i = 0; i < fanCenters.length; i++) {
var hole = new THREE.Path();
hole.absarc(fanCenters[i][0], fanCenters[i][1] - wallMidY, fanR, 0, Math.PI * 2, true);
wallShape.holes.push(hole);
}
var wallGeo = new THREE.ExtrudeGeometry(wallShape, {
depth: plateD,
bevelEnabled: true,
bevelThickness: 0.008,
bevelSize: 0.008,
bevelSegments: 2,
curveSegments: 16
});
wallGeo.translate(0, wallMidY, zBack);
group.add(enableShadows(new THREE.Mesh(wallGeo, MAT.gray2)));
var rimParts = [
{ x: -wallW * 0.5 - 0.016, y: wallMidY, z: zBack + 0.052, sx: 0.032, sy: wallH, sz: 0.096 },
{ x: wallW * 0.5 + 0.016, y: wallMidY, z: zBack + 0.052, sx: 0.032, sy: wallH, sz: 0.096 },
{ x: 0, y: wallYTop + 0.014, z: zBack + 0.052, sx: wallW + 0.064, sy: 0.028, sz: 0.096 },
{ x: 0, y: wallYBot - 0.014, z: zBack + 0.052, sx: wallW + 0.064, sy: 0.028, sz: 0.096 }
];
group.add(buildInstanced(GEO_BOX, MAT.gray1, rimParts));
var screws = [];
for (c = -1; c <= 1; c += 2) {
for (r = 0; r < 4; r++) {
screws.push({
x: c * (wallW * 0.5 + 0.016),
y: wallYBot + 0.14 + r * 0.54,
z: zBack - 0.014,
sx: 0.018,
sy: 0.026,
sz: 0.018,
rx: Math.PI * 0.5
});
}
}
group.add(buildInstanced(GEO_CYL10, MAT.brass, screws));
var ringShape = new THREE.Shape();
ringShape.absarc(0, 0, fanR + 0.006, 0, Math.PI * 2, false);
var ringHole = new THREE.Path();
ringHole.absarc(0, 0, fanR - 0.012, 0, Math.PI * 2, true);
ringShape.holes.push(ringHole);
var shroudGeo = new THREE.ExtrudeGeometry(ringShape, {
depth: plateD + 0.024,
bevelEnabled: false,
curveSegments: 18
});
shroudGeo.translate(0, 0, zBack - 0.012);
var bladeGeo = new THREE.BoxGeometry(0.162, 0.062, 0.010);
bladeGeo.rotateX(0.46);
bladeGeo.translate(0.146, 0, 0);
var hubGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.062, 16);
hubGeo.rotateX(Math.PI * 0.5);
var capGeo = new THREE.CylinderGeometry(0.044, 0.058, 0.018, 16);
capGeo.rotateX(Math.PI * 0.5);
var statorStruts = [];
var guardCross = [];
var ring1Items = [];
var ring2Items = [];
var ring3Items = [];
var impellers = [];
for (i = 0; i < fanCenters.length; i++) {
var fx = fanCenters[i][0];
var fy = fanCenters[i][1];
var shMesh = enableShadows(new THREE.Mesh(shroudGeo, MAT.gray5));
shMesh.position.set(fx, fy, 0);
group.add(shMesh);
for (var st = 0; st < 4; st++) {
var sa = (st * 0.5 + 0.25) * Math.PI;
statorStruts.push({
x: fx + Math.cos(sa) * 0.145,
y: fy + Math.sin(sa) * 0.145,
z: zBack + 0.088,
sx: 0.19,
sy: 0.014,
sz: 0.012,
rz: sa
});
}
var imp = new THREE.Group();
imp.position.set(fx, fy, zBack + 0.048);
imp.add(enableShadows(new THREE.Mesh(hubGeo, MAT.gray1)));
var cap = enableShadows(new THREE.Mesh(capGeo, MAT.gray7));
cap.position.set(0, 0, -0.036);
imp.add(cap);
for (var b = 0; b < 7; b++) {
var bm = enableShadows(new THREE.Mesh(bladeGeo, MAT.gray4));
bm.rotation.z = (b / 7) * Math.PI * 2;
imp.add(bm);
}
group.add(imp);
impellers.push(imp);
var gz = zBack - 0.018;
ring1Items.push({ x: fx, y: fy, z: gz });
ring2Items.push({ x: fx, y: fy, z: gz });
ring3Items.push({ x: fx, y: fy, z: gz });
guardCross.push({ x: fx, y: fy, z: gz, sx: 0.476, sy: 0.008, sz: 0.008 });
guardCross.push({ x: fx, y: fy, z: gz, sx: 0.008, sy: 0.476, sz: 0.008 });
}
group.add(buildInstanced(GEO_BOX, MAT.gray1, statorStruts));
group.add(buildInstanced(GEO_BOX, MAT.gray6, guardCross));
group.add(buildInstanced(new THREE.TorusGeometry(0.088, 0.0042, 6, 18), MAT.gray6, ring1Items));
group.add(buildInstanced(new THREE.TorusGeometry(0.158, 0.0042, 6, 20), MAT.gray6, ring2Items));
group.add(buildInstanced(new THREE.TorusGeometry(0.228, 0.0046, 6, 22), MAT.gray6, ring3Items));
group.userData.onExplode = function (t) {
var u = Number(t);
if (!isFinite(u) || u < 0) u = 0;
if (u > 1.15) u = 1.15;
for (var k = 0; k < impellers.length; k++) {
impellers[k].rotation.z = u * Math.PI * 1.5 * (k % 2 === 0 ? 1 : -1);
}
};
return group;
}
var parts = [];
parts.push({
id: 'frame',
obj: buildRackFrame(),
ex: [0, 0, 0]
});
for (var ti = 0; ti < TRAY_COUNT; ti++) {
parts.push({
id: 'plate',
obj: buildColdPlateTray(ti),
ex: [0, (ti - 2.5) * 0.20, 1.65 + (TRAY_COUNT - 1 - ti) * 0.14]
});
}
parts.push({
id: 'manifold',
obj: buildManifold(-1),
ex: [-1.15, 0, -0.75]
});
parts.push({
id: 'manifold',
obj: buildManifold(1),
ex: [1.15, 0, -0.75]
});
parts.push({
id: 'qd',
obj: buildQuickDisconnectBank(-1),
ex: [-0.62, 0, -0.22]
});
parts.push({
id: 'qd',
obj: buildQuickDisconnectBank(1),
ex: [0.62, 0, -0.22]
});
parts.push({
id: 'cdu',
obj: buildCdu(),
ex: [0, -0.95, 1.35]
});
parts.push({
id: 'leak',
obj: buildLeakDetection(),
ex: [0, -1.65, 0]
});
parts.push({
id: 'power',
obj: buildPowerShelf(),
ex: [0, 0.92, -1.25]
});
parts.push({
id: 'power',
obj: buildFanWall(),
ex: [0, -0.05, -2.15]
});
return parts;
};
