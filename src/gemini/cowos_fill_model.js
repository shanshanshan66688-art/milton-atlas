window.GEMINI_MODELS = window.GEMINI_MODELS || {}; var GEMINI_MODELS = window.GEMINI_MODELS;
window.GEMINI_MODELS.cowos_fill = function (THREE) {
'use strict';
var _mat4 = new THREE.Matrix4();
var _pos = new THREE.Vector3();
var _quat = new THREE.Quaternion();
var _euler = new THREE.Euler();
var _scale = new THREE.Vector3();
function stdMat(hex, roughness, metalness, extra) {
var cfg = {
color: hex,
roughness: roughness,
metalness: metalness
};
if (extra) {
if (extra.transparent !== undefined) cfg.transparent = extra.transparent;
if (extra.opacity !== undefined) cfg.opacity = extra.opacity;
if (extra.depthWrite !== undefined) cfg.depthWrite = extra.depthWrite;
if (extra.side !== undefined) cfg.side = extra.side;
}
return new THREE.MeshStandardMaterial(cfg);
}
var MAT = {
copper: stdMat(0xb87333, 0.26, 0.84),
solder: stdMat(0x8e97a1, 0.22, 0.80),
beigeAccent: stdMat(0xc9a66b, 0.42, 0.16),
cufInterposer: stdMat(0x58616a, 0.30, 0.56),
cufResin: stdMat(0xc9a66b, 0.22, 0.06, { transparent: true, opacity: 0.48, depthWrite: false }),
cufFillet: stdMat(0xc9a66b, 0.20, 0.08, { transparent: true, opacity: 0.66, depthWrite: false }),
cufFlowWave: stdMat(0xc9a66b, 0.26, 0.06, { transparent: true, opacity: 0.56, depthWrite: false }),
needleSteel: stdMat(0x959ea8, 0.18, 0.88),
needleBarrel: stdMat(0x8e97a1, 0.24, 0.10, { transparent: true, opacity: 0.54, depthWrite: false }),
needlePlunger: stdMat(0x606871, 0.44, 0.24),
needleSeal: stdMat(0x4c545d, 0.62, 0.08),
mufBody: stdMat(0x4c545d, 0.62, 0.06),
mufCutFace: stdMat(0x58616a, 0.54, 0.08),
mufFiller: stdMat(0x7b838d, 0.48, 0.14),
dieSilicon: stdMat(0x606871, 0.20, 0.72),
dieRelief: stdMat(0x717a83, 0.24, 0.68),
dieSeal: stdMat(0x848d97, 0.22, 0.76),
hbmEven: stdMat(0x68707a, 0.22, 0.70),
hbmOdd: stdMat(0x7b838d, 0.22, 0.70),
timUnder: stdMat(0x68707a, 0.48, 0.16),
timPaste: stdMat(0x7b838d, 0.44, 0.18),
timBead: stdMat(0x848d97, 0.36, 0.22),
indiumSheet: stdMat(0x9aa3ad, 0.17, 0.90),
indiumStamp: stdMat(0x8e97a1, 0.22, 0.86),
lidNickel: stdMat(0x8e97a1, 0.24, 0.84),
lidCrown: stdMat(0x959ea8, 0.20, 0.86),
lidCavity: stdMat(0x68707a, 0.34, 0.72),
lidSeal: stdMat(0x4c545d, 0.66, 0.08),
ringBody: stdMat(0x7b838d, 0.28, 0.82),
ringTop: stdMat(0x8e97a1, 0.22, 0.85),
ringStep: stdMat(0x68707a, 0.32, 0.78),
ringAdhesive: stdMat(0x4c545d, 0.64, 0.08),
simWeb: stdMat(0x4c545d, 0.54, 0.22),
simT0: stdMat(0x525a63, 0.46, 0.18),
simT1: stdMat(0x606871, 0.44, 0.18),
simT2: stdMat(0x717a83, 0.42, 0.18),
simT3: stdMat(0x848d97, 0.38, 0.20),
simT4: stdMat(0x9aa3ad, 0.34, 0.22),
simHot: stdMat(0xc8102e, 0.30, 0.16), // Sole crimson accent in the entire model
simDatum: stdMat(0x68707a, 0.34, 0.64)
};
class RoundedRectCurve extends THREE.Curve {
constructor(w, d, r, y) {
super();
this.hw = w * 0.5;
this.hd = d * 0.5;
this.r = Math.min(r || 0.02, this.hw * 0.45, this.hd * 0.45);
this.y = y || 0;
this.sx = Math.max(0.0001, w - this.r * 2);
this.sz = Math.max(0.0001, d - this.r * 2);
this.arc = Math.PI * 0.5 * this.r;
this.totalLen = 2 * this.sx + 2 * this.sz + 4 * this.arc;
}
getPoint(t, optionalTarget) {
var pt = optionalTarget || new THREE.Vector3();
var s = (((t % 1) + 1) % 1) * this.totalLen;
var hw = this.hw;
var hd = this.hd;
var r = this.r;
var sx = this.sx;
var sz = this.sz;
var arc = this.arc;
var y = this.y;
var a;
if (s < sx) {
return pt.set(-hw + r + s, y, hd);
}
s -= sx;
if (s < arc) {
a = Math.PI * 0.5 * (1 - s / arc);
return pt.set(hw - r + Math.cos(a) * r, y, hd - r + Math.sin(a) * r);
}
s -= arc;
if (s < sz) {
return pt.set(hw, y, hd - r - s);
}
s -= sz;
if (s < arc) {
a = -Math.PI * 0.5 * (s / arc);
return pt.set(hw - r + Math.cos(a) * r, y, -hd + r + Math.sin(a) * r);
}
s -= arc;
if (s < sx) {
return pt.set(hw - r - s, y, -hd);
}
s -= sx;
if (s < arc) {
a = -Math.PI * 0.5 - Math.PI * 0.5 * (s / arc);
return pt.set(-hw + r + Math.cos(a) * r, y, -hd + r + Math.sin(a) * r);
}
s -= arc;
if (s < sz) {
return pt.set(-hw, y, -hd + r + s);
}
s -= sz;
a = Math.PI - Math.PI * 0.5 * Math.min(1, s / arc);
return pt.set(-hw + r + Math.cos(a) * r, y, hd - r + Math.sin(a) * r);
}
}
function enableShadows(obj, cast) {
obj.castShadow = cast !== undefined ? cast : true;
obj.receiveShadow = true;
return obj;
}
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
var innerChamfer = pin1Chamfer > 0 ? Math.max(0.01, pin1Chamfer - (bevelEnabled ? bevelSize : 0)) : 0;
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
bevelSegments: bevelEnabled ? 2 : 0,
curveSegments: opts.curveSegments || 6
});
geo.rotateX(-Math.PI * 0.5);
geo.translate(0, yBottom + (bevelEnabled ? bevelThickness : 0), 0);
return geo;
}
function makeBoxMesh(w, h, d, mat, x, y, z) {
var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
m.position.set(x || 0, y || 0, z || 0);
return enableShadows(m);
}
function buildInstanced(geo, mat, items, castShadow) {
var count = items.length;
var mesh = new THREE.InstancedMesh(geo, mat, count);
mesh.frustumCulled = false; // Essential for Three.js r128 InstancedMesh
enableShadows(mesh, castShadow);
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
var PKG_CX = -0.62;
var PKG_CZ = 0.00;
var PKG_W = 2.16;
var PKG_D = 2.16;
var PKG_CORNER_R = 0.08;
var PIN1_CHAMFER = 0.18;
var RING_WIN_W = 1.74;
var RING_WIN_D = 1.56;
var INTP_W = 1.64;
var INTP_D = 1.44;
var CUF_W = 1.56;
var CUF_D = 1.36;
var MUF_W = 1.62;
var MUF_D = 1.42;
var LOGIC_W = 0.40;
var LOGIC_D = 1.12;
var LOGIC_CX = 0.23; // Left compute die at -0.23, Right compute die at +0.23
var HBM_W = 0.24;
var HBM_D = 0.48;
var HBM_CX = 0.61;   // Left HBM at -0.61, Right HBM at +0.61
var HBM_ZS = [-0.29, 0.29];
var MUF_CUT_X = 0.022;
var MUF_CUT_Z = 0.020;
var SIM_CX = 1.24;
var SIM_CY = 0.02;
var SIM_CZ = 0.00;
var SIM_W = 1.24;
var SIM_D = 1.24;
var GEO_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
var GEO_BALL_UBUMP = new THREE.SphereGeometry(0.013, 6, 4);
var GEO_BALL_C4 = new THREE.SphereGeometry(0.020, 7, 5);
var GEO_CYL_6 = new THREE.CylinderGeometry(1, 1, 1, 6);
var GEO_CYL_10 = new THREE.CylinderGeometry(1, 1, 1, 10);
function buildCuf() {
var group = new THREE.Group();
group.name = 'Capillary_Underfill_CUF';
group.position.set(PKG_CX, 0, PKG_CZ);
var c4Balls = [];
var c4Pads = [];
var c4NX = 11;
var c4NZ = 9;
for (var cx = 0; cx < c4NX; cx++) {
var bx = -0.70 + (cx / (c4NX - 1)) * 1.40;
for (var cz = 0; cz < c4NZ; cz++) {
var bz = -0.60 + (cz / (c4NZ - 1)) * 1.20;
if (Math.abs(cx - 5) + Math.abs(cz - 4) > 7.5) continue;
c4Balls.push({ x: bx, y: -0.346, z: bz, sx: 1.0, sy: 0.72, sz: 1.0 });
c4Pads.push({ x: bx, y: -0.339, z: bz, sx: 0.024, sy: 0.004, sz: 0.024 });
}
}
group.add(buildInstanced(GEO_BALL_C4, MAT.solder, c4Balls));
group.add(buildInstanced(GEO_CYL_6, MAT.copper, c4Pads));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(INTP_W, 0.034, INTP_D, 0.026, -0.338, {
bevelSize: 0.004, bevelThickness: 0.004, curveSegments: 5
}),
MAT.cufInterposer
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(INTP_W + 0.004, 0.005, INTP_D + 0.004, 0.026, -0.323, {
curveSegments: 5
}),
MAT.copper
)));
var rdlTraces = [
{ x: 0, y: -0.303, z: -0.68, sx: 1.54, sy: 0.003, sz: 0.018 },
{ x: 0, y: -0.303, z:  0.68, sx: 1.54, sy: 0.003, sz: 0.018 },
{ x: -0.78, y: -0.303, z: 0, sx: 0.018, sy: 0.003, sz: 1.36 },
{ x:  0.78, y: -0.303, z: 0, sx: 0.018, sy: 0.003, sz: 1.36 }
];
for (var tSide = -1; tSide <= 1; tSide += 2) {
for (var tk = -5; tk <= 5; tk++) {
rdlTraces.push({
x: tk * 0.135, y: -0.303, z: tSide * 0.62,
sx: 0.012, sy: 0.003, sz: 0.10
});
}
}
group.add(buildInstanced(GEO_UNIT_BOX, MAT.copper, rdlTraces));
var uBumps = [];
var uPads = [];
for (var dSide = -1; dSide <= 1; dSide += 2) {
var dcx = dSide * LOGIC_CX;
for (var ix = -2; ix <= 2; ix++) {
for (var iz = -6; iz <= 6; iz++) {
var ux = dcx + ix * 0.080;
var uz = iz * 0.082;
uBumps.push({ x: ux, y: -0.262, z: uz, sx: 1.0, sy: 2.35, sz: 1.0 });
uPads.push({ x: ux, y: -0.300, z: uz, sx: 0.018, sy: 0.006, sz: 0.018 });
uPads.push({ x: ux, y: -0.226, z: uz, sx: 0.018, sy: 0.006, sz: 0.018 });
}
}
}
for (var hSide = -1; hSide <= 1; hSide += 2) {
var hcx = hSide * HBM_CX;
for (var hr = 0; hr < HBM_ZS.length; hr++) {
var hcz = HBM_ZS[hr];
for (var hx = -1; hx <= 1; hx++) {
for (var hz = -2; hz <= 2; hz++) {
var bx2 = hcx + hx * 0.082;
var bz2 = hcz + hz * 0.095;
uBumps.push({ x: bx2, y: -0.262, z: bz2, sx: 0.92, sy: 2.35, sz: 0.92 });
uPads.push({ x: bx2, y: -0.300, z: bz2, sx: 0.016, sy: 0.006, sz: 0.016 });
uPads.push({ x: bx2, y: -0.226, z: bz2, sx: 0.016, sy: 0.006, sz: 0.016 });
}
}
}
}
group.add(buildInstanced(GEO_BALL_UBUMP, MAT.solder, uBumps));
group.add(buildInstanced(GEO_CYL_6, MAT.copper, uPads));
var cufSlab = enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(CUF_W, 0.082, CUF_D, 0.032, -0.302, {
bevelSize: 0.008, bevelThickness: 0.007, curveSegments: 6
}),
MAT.cufResin
), false);
cufSlab.renderOrder = 2;
group.add(cufSlab);
var filletLower = enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(CUF_W + 0.056, 0.022, CUF_D + 0.056, 0.044, -0.302, {
holes: [{ cx: 0, cz: 0, w: CUF_W - 0.008, d: CUF_D - 0.008, r: 0.028 }],
curveSegments: 5
}),
MAT.cufFillet
), false);
filletLower.renderOrder = 3;
group.add(filletLower);
var filletUpper = enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(CUF_W + 0.028, 0.026, CUF_D + 0.028, 0.038, -0.280, {
holes: [{ cx: 0, cz: 0, w: CUF_W - 0.008, d: CUF_D - 0.008, r: 0.028 }],
curveSegments: 5
}),
MAT.cufFillet
), false);
filletUpper.renderOrder = 3;
group.add(filletUpper);
var flowRadii = [0.22, 0.44, 0.68];
for (var fi = 0; fi < flowRadii.length; fi++) {
var fr = flowRadii[fi];
var arcShape = new THREE.Shape();
var segs = 14;
var thick = 0.018;
var ai, ang;
for (ai = 0; ai <= segs; ai++) {
ang = (ai / segs) * Math.PI * 0.5;
var px = -CUF_W * 0.5 + 0.04 + Math.cos(ang) * (fr + thick);
var py = -CUF_D * 0.5 + 0.04 + Math.sin(ang) * (fr + thick);
if (ai === 0) arcShape.moveTo(px, py);
else arcShape.lineTo(px, py);
}
for (ai = segs; ai >= 0; ai--) {
ang = (ai / segs) * Math.PI * 0.5;
arcShape.lineTo(
-CUF_W * 0.5 + 0.04 + Math.cos(ang) * fr,
-CUF_D * 0.5 + 0.04 + Math.sin(ang) * fr
);
}
arcShape.closePath();
var arcGeo = new THREE.ExtrudeGeometry(arcShape, { depth: 0.008, bevelEnabled: false });
arcGeo.rotateX(-Math.PI * 0.5);
arcGeo.translate(0, -0.225, 0);
var arcMesh = enableShadows(new THREE.Mesh(arcGeo, MAT.cufFlowWave), false);
arcMesh.renderOrder = 4;
group.add(arcMesh);
}
var needleGroup = new THREE.Group();
needleGroup.name = 'CUF_Dispensing_Needle';
var tipClosedX = -1.05;
var tipClosedY = -0.245;
var tipClosedZ =  1.03;
var tipOpenX = -0.785;
var tipOpenY = -0.248;
var tipOpenZ =  0.685;
needleGroup.position.set(tipClosedX, tipClosedY, tipClosedZ);
var axisDir = new THREE.Vector3(-0.38, 0.72, 0.58).normalize();
needleGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axisDir);
var dropBead = enableShadows(new THREE.Mesh(
new THREE.SphereGeometry(0.017, 10, 8),
MAT.cufFillet
), false);
dropBead.position.set(0, -0.004, 0);
dropBead.scale.set(0.85, 1.05, 0.85);
dropBead.renderOrder = 5;
needleGroup.add(dropBead);
var cannula = enableShadows(new THREE.Mesh(
new THREE.CylinderGeometry(0.014, 0.007, 0.19, 12),
MAT.needleSteel
));
cannula.position.set(0, 0.095, 0);
needleGroup.add(cannula);
var luerNeck = enableShadows(new THREE.Mesh(
new THREE.CylinderGeometry(0.032, 0.019, 0.042, 12),
MAT.copper
));
luerNeck.position.set(0, 0.211, 0);
needleGroup.add(luerNeck);
var hexNut = enableShadows(new THREE.Mesh(
new THREE.CylinderGeometry(0.046, 0.046, 0.024, 6),
MAT.copper
));
hexNut.position.set(0, 0.244, 0);
needleGroup.add(hexNut);
var innerResin = enableShadows(new THREE.Mesh(
new THREE.CylinderGeometry(0.043, 0.043, 0.175, 14),
MAT.beigeAccent
));
innerResin.position.set(0, 0.348, 0);
needleGroup.add(innerResin);
var pistonGasket = enableShadows(new THREE.Mesh(
new THREE.CylinderGeometry(0.046, 0.046, 0.024, 14),
MAT.needleSeal
));
pistonGasket.position.set(0, 0.448, 0);
needleGroup.add(pistonGasket);
var barrel = enableShadows(new THREE.Mesh(
new THREE.CylinderGeometry(0.055, 0.055, 0.260, 16),
MAT.needleBarrel
), false);
barrel.position.set(0, 0.386, 0);
barrel.renderOrder = 4;
needleGroup.add(barrel);
var tickRings = [];
for (var tr = 0; tr < 5; tr++) {
tickRings.push({ x: 0, y: 0.295 + tr * 0.042, z: 0, sx: 0.057, sy: 0.004, sz: 0.057 });
}
needleGroup.add(buildInstanced(GEO_CYL_10, MAT.needleSeal, tickRings, false));
var barrelFlange = enableShadows(new THREE.Mesh(
new THREE.CylinderGeometry(0.068, 0.068, 0.012, 16),
MAT.needlePlunger
));
barrelFlange.position.set(0, 0.518, 0);
needleGroup.add(barrelFlange);
needleGroup.add(makeBoxMesh(0.165, 0.011, 0.064, MAT.needlePlunger, 0, 0.518, 0));
var plungerRod = enableShadows(new THREE.Mesh(
new THREE.CylinderGeometry(0.015, 0.015, 0.115, 10),
MAT.needleSteel
));
plungerRod.position.set(0, 0.518, 0);
needleGroup.add(plungerRod);
var thumbCap = enableShadows(new THREE.Mesh(
new THREE.CylinderGeometry(0.044, 0.040, 0.014, 14),
MAT.needlePlunger
));
thumbCap.position.set(0, 0.576, 0);
needleGroup.add(thumbCap);
group.add(needleGroup);
group.userData.onExplode = function (t) {
var u = Number(t);
if (!isFinite(u) || u < 0) u = 0;
if (u > 1.15) u = 1.15;
var g = (u - 0.60) / 0.36;
if (g < 0) g = 0;
if (g > 1) g = 1;
g = g * g * (3 - 2 * g);
needleGroup.position.set(
tipClosedX + (tipOpenX - tipClosedX) * g,
tipClosedY + (tipOpenY - tipClosedY) * g,
tipClosedZ + (tipOpenZ - tipClosedZ) * g
);
var beadScale = 0.85 + 0.35 * g;
dropBead.scale.set(beadScale, beadScale * 1.18, beadScale);
};
return group;
}
function buildMuf() {
var group = new THREE.Group();
group.name = 'Molded_Underfill_MUF';
group.position.set(PKG_CX, 0, PKG_CZ);
var hw = MUF_W * 0.5; // 0.81
var hd = MUF_D * 0.5; // 0.71
var r = 0.032;
var lowerShape = new THREE.Shape();
lowerShape.moveTo(-hw + r, -hd);
lowerShape.lineTo(MUF_CUT_X, -hd);
lowerShape.lineTo(MUF_CUT_X, -MUF_CUT_Z);
lowerShape.lineTo(hw, -MUF_CUT_Z);
lowerShape.lineTo(hw, hd - r);
lowerShape.quadraticCurveTo(hw, hd, hw - r, hd);
lowerShape.lineTo(-hw + r, hd);
lowerShape.quadraticCurveTo(-hw, hd, -hw, hd - r);
lowerShape.lineTo(-hw, -hd + r);
lowerShape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
lowerShape.closePath();
var lowerGeo = new THREE.ExtrudeGeometry(lowerShape, {
depth: 0.060,
bevelEnabled: false,
curveSegments: 5
});
lowerGeo.rotateX(-Math.PI * 0.5);
lowerGeo.translate(0, -0.214, 0);
group.add(enableShadows(new THREE.Mesh(lowerGeo, MAT.mufBody)));
var rDieMaxX = LOGIC_CX + LOGIC_W * 0.5 + 0.008; // 0.438
var rDieBackSY = LOGIC_D * 0.5 + 0.008;          // 0.568 (world z = -0.568)
var upperShape = new THREE.Shape();
upperShape.moveTo(-hw + r, -hd);
upperShape.lineTo(MUF_CUT_X, -hd);
upperShape.lineTo(MUF_CUT_X, rDieBackSY);
upperShape.lineTo(rDieMaxX, rDieBackSY);
upperShape.lineTo(rDieMaxX, -MUF_CUT_Z);
upperShape.lineTo(hw, -MUF_CUT_Z);
upperShape.lineTo(hw, hd - r);
upperShape.quadraticCurveTo(hw, hd, hw - r, hd);
upperShape.lineTo(-hw + r, hd);
upperShape.quadraticCurveTo(-hw, hd, -hw, hd - r);
upperShape.lineTo(-hw, -hd + r);
upperShape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
upperShape.closePath();
upperShape.holes.push(createRoundedHolePath(-LOGIC_CX, 0, LOGIC_W + 0.016, LOGIC_D + 0.016, 0.010));
upperShape.holes.push(createRoundedHolePath(-HBM_CX, -HBM_ZS[0], HBM_W + 0.016, HBM_D + 0.016, 0.010));
upperShape.holes.push(createRoundedHolePath(-HBM_CX, -HBM_ZS[1], HBM_W + 0.016, HBM_D + 0.016, 0.010));
upperShape.holes.push(createRoundedHolePath(HBM_CX, -HBM_ZS[0], HBM_W + 0.016, HBM_D + 0.016, 0.010));
var upperGeo = new THREE.ExtrudeGeometry(upperShape, {
depth: 0.232,
bevelEnabled: false,
curveSegments: 5
});
upperGeo.rotateX(-Math.PI * 0.5);
upperGeo.translate(0, -0.154, 0);
group.add(enableShadows(new THREE.Mesh(upperGeo, MAT.mufBody)));
group.add(makeBoxMesh(0.004, 0.292, hd - MUF_CUT_Z - 0.004, MAT.mufCutFace, MUF_CUT_X + 0.001, -0.068, (MUF_CUT_Z + hd) * 0.5));
group.add(makeBoxMesh(hw - rDieMaxX - 0.004, 0.292, 0.004, MAT.mufCutFace, (rDieMaxX + hw) * 0.5, -0.068, MUF_CUT_Z + 0.001));
group.add(makeBoxMesh(rDieMaxX - MUF_CUT_X, 0.060, 0.004, MAT.mufCutFace, (MUF_CUT_X + rDieMaxX) * 0.5, -0.184, MUF_CUT_Z + 0.001));
var fillerDots = [];
var fi, u1, u2;
for (fi = 0; fi < 54; fi++) {
u1 = ((fi * 37 + 11) % 53) / 53;
u2 = ((fi * 19 + 7) % 29) / 29;
fillerDots.push({
x: MUF_CUT_X + 0.0035,
y: -0.204 + u2 * 0.270,
z: MUF_CUT_Z + 0.025 + u1 * (hd - MUF_CUT_Z - 0.05),
sx: 0.003, sy: 0.011, sz: 0.011
});
}
for (fi = 0; fi < 36; fi++) {
u1 = ((fi * 29 + 5) % 37) / 37;
u2 = ((fi * 17 + 13) % 23) / 23;
fillerDots.push({
x: rDieMaxX + 0.018 + u1 * (hw - rDieMaxX - 0.036),
y: -0.204 + u2 * 0.270,
z: MUF_CUT_Z + 0.0035,
sx: 0.011, sy: 0.011, sz: 0.003
});
}
for (fi = 0; fi < 16; fi++) {
u1 = ((fi * 11 + 3) % 17) / 17;
u2 = ((fi * 7 + 2) % 11) / 11;
fillerDots.push({
x: MUF_CUT_X + 0.02 + u1 * (rDieMaxX - MUF_CUT_X - 0.04),
y: -0.206 + u2 * 0.044,
z: MUF_CUT_Z + 0.0035,
sx: 0.010, sy: 0.010, sz: 0.003
});
}
group.add(buildInstanced(GEO_UNIT_BOX, MAT.mufFiller, fillerDots, false));
var ejectorMarks = [
{ x: -0.68, y: 0.079, z: -0.63, sx: 0.034, sy: 0.003, sz: 0.034 },
{ x:  0.68, y: 0.079, z: -0.63, sx: 0.034, sy: 0.003, sz: 0.034 },
{ x: -0.68, y: 0.079, z:  0.63, sx: 0.034, sy: 0.003, sz: 0.034 },
{ x: -0.10, y: 0.079, z:  0.63, sx: 0.034, sy: 0.003, sz: 0.034 }
];
group.add(buildInstanced(GEO_CYL_10, MAT.mufCutFace, ejectorMarks, false));
group.add(makeBoxMesh(0.22, 0.036, 0.014, MAT.mufCutFace, 0, -0.06, -hd - 0.005));
var cutBumps = [];
var cutPads = [];
for (var rx = -2; rx <= 2; rx++) {
for (var rz = 0; rz <= 5; rz++) {
var cbx = LOGIC_CX + rx * 0.078;
var cbz = 0.065 + rz * 0.088;
cutBumps.push({ x: cbx, y: -0.184, z: cbz, sx: 0.95, sy: 2.15, sz: 0.95 });
cutPads.push({ x: cbx, y: -0.211, z: cbz, sx: 0.018, sy: 0.006, sz: 0.018 });
}
}
for (var hx2 = -1; hx2 <= 1; hx2++) {
for (var hz2 = -2; hz2 <= 2; hz2++) {
var hbx = HBM_CX + hx2 * 0.076;
var hbz = HBM_ZS[1] + hz2 * 0.092;
cutBumps.push({ x: hbx, y: -0.184, z: hbz, sx: 0.90, sy: 2.15, sz: 0.90 });
cutPads.push({ x: hbx, y: -0.211, z: hbz, sx: 0.016, sy: 0.006, sz: 0.016 });
}
}
group.add(buildInstanced(GEO_BALL_UBUMP, MAT.solder, cutBumps));
group.add(buildInstanced(GEO_CYL_6, MAT.copper, cutPads));
var dieTiles = [];
var dieSeals = [];
var computeGeo = createExtrudedSlabGeometry(LOGIC_W, 0.222, LOGIC_D, 0.010, -0.146, {
bevelSize: 0.005, bevelThickness: 0.005, curveSegments: 4
});
for (var side = -1; side <= 1; side += 2) {
var dcx2 = side * LOGIC_CX;
group.add(makeBoxMesh(LOGIC_W - 0.018, 0.008, LOGIC_D - 0.018, MAT.copper, dcx2, -0.150, 0));
var dieMesh = enableShadows(new THREE.Mesh(computeGeo, MAT.dieSilicon));
dieMesh.position.set(dcx2, 0, 0);
group.add(dieMesh);
dieSeals.push({ x: dcx2, y: 0.0785, z: -LOGIC_D * 0.5 + 0.018, sx: LOGIC_W - 0.022, sy: 0.004, sz: 0.014 });
dieSeals.push({ x: dcx2, y: 0.0785, z:  LOGIC_D * 0.5 - 0.018, sx: LOGIC_W - 0.022, sy: 0.004, sz: 0.014 });
dieSeals.push({ x: dcx2 - LOGIC_W * 0.5 + 0.018, y: 0.0785, z: 0, sx: 0.014, sy: 0.004, sz: LOGIC_D - 0.022 });
dieSeals.push({ x: dcx2 + LOGIC_W * 0.5 - 0.018, y: 0.0785, z: 0, sx: 0.014, sy: 0.004, sz: LOGIC_D - 0.022 });
for (var gx = -1; gx <= 1; gx += 2) {
for (var gz = -1.5; gz <= 1.5; gz += 1.0) {
dieTiles.push({
x: dcx2 + gx * 0.088,
y: 0.079,
z: gz * 0.235,
sx: 0.135,
sy: 0.004,
sz: 0.190
});
}
}
}
group.add(buildInstanced(GEO_UNIT_BOX, MAT.dieSeal, dieSeals, false));
group.add(buildInstanced(GEO_UNIT_BOX, MAT.dieRelief, dieTiles, false));
var hbmBaseGeo = createExtrudedSlabGeometry(HBM_W, 0.030, HBM_D, 0.009, -0.154, {
bevelSize: 0.003, bevelThickness: 0.002, curveSegments: 4
});
var dramH = 0.027;
var dramPitch = 0.0332;
var hbmDramGeo = createExtrudedSlabGeometry(HBM_W - 0.016, dramH, HBM_D - 0.016, 0.007, 0, {
bevelSize: 0.002, bevelThickness: 0.002, curveSegments: 4
});
var hbmTsvSpines = [];
var hbmBanks = [];
var hbmInterSeams = [];
for (var hs = -1; hs <= 1; hs += 2) {
var hcx2 = hs * HBM_CX;
for (var hzIdx = 0; hzIdx < HBM_ZS.length; hzIdx++) {
var hcz2 = HBM_ZS[hzIdx];
var baseMesh = enableShadows(new THREE.Mesh(hbmBaseGeo, MAT.dieSilicon));
baseMesh.position.set(hcx2, 0, hcz2);
group.add(baseMesh);
for (var dk = 0; dk < 6; dk++) {
var dy0 = -0.121 + dk * dramPitch;
var dramMesh = enableShadows(new THREE.Mesh(
hbmDramGeo,
dk % 2 === 0 ? MAT.hbmEven : MAT.hbmOdd
));
dramMesh.position.set(hcx2, dy0, hcz2);
group.add(dramMesh);
hbmInterSeams.push({
x: hcx2,
y: dy0 - 0.003,
z: hcz2,
sx: HBM_W - 0.036,
sy: 0.004,
sz: HBM_D - 0.036
});
}
hbmTsvSpines.push({ x: hcx2, y: 0.079, z: hcz2, sx: 0.028, sy: 0.0035, sz: HBM_D - 0.07 });
for (var bqx = -1; bqx <= 1; bqx += 2) {
for (var bqz = -1; bqz <= 1; bqz += 2) {
hbmBanks.push({
x: hcx2 + bqx * 0.062,
y: 0.079,
z: hcz2 + bqz * 0.105,
sx: 0.072,
sy: 0.003,
sz: 0.165
});
}
}
}
}
group.add(buildInstanced(GEO_UNIT_BOX, MAT.copper, hbmInterSeams, false));
group.add(buildInstanced(GEO_UNIT_BOX, MAT.copper, hbmTsvSpines, false));
group.add(buildInstanced(GEO_UNIT_BOX, MAT.dieRelief, hbmBanks, false));
return group;
}
function buildTim() {
var group = new THREE.Group();
group.name = 'Thermal_Interface_Material_TIM';
group.position.set(PKG_CX, 0, PKG_CZ);
var ridges = [];
function addPastePad(cx, cz, w, d, ridgeCount) {
var underMesh = enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(w + 0.012, 0.008, d + 0.012, 0.022, 0.086, {
curveSegments: 5
}),
MAT.timUnder
));
underMesh.position.set(cx, 0, cz);
group.add(underMesh);
var pasteMesh = enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(w, 0.024, d, 0.024, 0.094, {
bevelSize: 0.007, bevelThickness: 0.006, curveSegments: 6
}),
MAT.timPaste
));
pasteMesh.position.set(cx, 0, cz);
group.add(pasteMesh);
var beadCurve = new RoundedRectCurve(w + 0.008, d + 0.008, 0.026, 0.098);
var beadGeo = new THREE.TubeGeometry(beadCurve, 34, 0.0075, 6, true);
var beadMesh = enableShadows(new THREE.Mesh(beadGeo, MAT.timBead));
beadMesh.position.set(cx, 0, cz);
group.add(beadMesh);
var spanZ = d - 0.10;
for (var rk = 0; rk < ridgeCount; rk++) {
var rz = cz - spanZ * 0.5 + (rk / (ridgeCount - 1)) * spanZ;
ridges.push({
x: cx,
y: 0.1205,
z: rz,
sx: w - 0.07,
sy: 0.0045,
sz: 0.022,
ry: (rk % 2 === 0 ? 0.08 : -0.08)
});
}
}
addPastePad(-LOGIC_CX, 0, LOGIC_W - 0.02, LOGIC_D - 0.03, 10);
addPastePad( LOGIC_CX, 0, LOGIC_W - 0.02, LOGIC_D - 0.03, 10);
for (var s = -1; s <= 1; s += 2) {
for (var hr = 0; hr < HBM_ZS.length; hr++) {
addPastePad(s * HBM_CX, HBM_ZS[hr], HBM_W - 0.02, HBM_D - 0.03, 5);
}
}
group.add(buildInstanced(GEO_UNIT_BOX, MAT.timBead, ridges, false));
return group;
}
function buildIndium() {
var group = new THREE.Group();
group.name = 'Indium_Metallic_Foil';
group.position.set(PKG_CX, 0, PKG_CZ);
var foilW = 1.52;
var foilD = 1.20;
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(foilW - 0.04, 0.004, foilD - 0.04, 0.026, 0.132, {
pin1Chamfer: 0.09,
curveSegments: 5
}),
MAT.copper
)));
var ventSlots = [
{ cx:  0.00, cz: -0.26, w: 0.026, d: 0.34, r: 0.008 },
{ cx:  0.00, cz:  0.26, w: 0.026, d: 0.34, r: 0.008 },
{ cx: -0.46, cz:  0.00, w: 0.024, d: 0.52, r: 0.008 },
{ cx:  0.46, cz:  0.00, w: 0.024, d: 0.52, r: 0.008 }
];
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(foilW, 0.024, foilD, 0.030, 0.136, {
bevelSize: 0.004,
bevelThickness: 0.003,
pin1Chamfer: 0.10,
holes: ventSlots,
curveSegments: 5
}),
MAT.indiumSheet
)));
var stampPads = [
{ x: -LOGIC_CX, y: 0.162, z: 0, sx: LOGIC_W - 0.03, sy: 0.0045, sz: LOGIC_D - 0.05 },
{ x:  LOGIC_CX, y: 0.162, z: 0, sx: LOGIC_W - 0.03, sy: 0.0045, sz: LOGIC_D - 0.05 }
];
for (var hs = -1; hs <= 1; hs += 2) {
for (var hr = 0; hr < HBM_ZS.length; hr++) {
stampPads.push({
x: hs * HBM_CX,
y: 0.162,
z: HBM_ZS[hr],
sx: HBM_W - 0.025,
sy: 0.0045,
sz: HBM_D - 0.035
});
}
}
group.add(buildInstanced(GEO_UNIT_BOX, MAT.indiumStamp, stampPads, false));
var foilDetails = [];
for (var rx = -6; rx <= 6; rx++) {
if (rx === 0 || Math.abs(rx) === 4) continue;
foilDetails.push({
x: rx * 0.112,
y: 0.1645,
z: 0,
sx: 0.014,
sy: 0.0022,
sz: foilD - 0.12
});
}
foilDetails.push({ x: -0.45, y: 0.148, z: -foilD * 0.5 - 0.012, sx: 0.12, sy: 0.018, sz: 0.026 });
foilDetails.push({ x:  0.45, y: 0.148, z: -foilD * 0.5 - 0.012, sx: 0.12, sy: 0.018, sz: 0.026 });
foilDetails.push({ x: -0.45, y: 0.148, z:  foilD * 0.5 + 0.012, sx: 0.12, sy: 0.018, sz: 0.026 });
foilDetails.push({ x:  0.45, y: 0.148, z:  foilD * 0.5 + 0.012, sx: 0.12, sy: 0.018, sz: 0.026 });
group.add(buildInstanced(GEO_UNIT_BOX, MAT.indiumSheet, foilDetails, false));
return group;
}
function buildLid() {
var group = new THREE.Group();
group.name = 'Heat_Spreader_Lid';
group.position.set(PKG_CX, 0, PKG_CZ);
var cavW = 1.76;
var cavD = 1.58;
var cavR = 0.06;
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(PKG_W - 0.04, 0.007, PKG_D - 0.04, PKG_CORNER_R - 0.01, 0.088, {
pin1Chamfer: PIN1_CHAMFER - 0.01,
holes: [{ cx: 0, cz: 0, w: cavW + 0.04, d: cavD + 0.04, r: cavR }],
curveSegments: 5
}),
MAT.lidSeal
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(PKG_W, 0.160, PKG_D, PKG_CORNER_R, 0.095, {
pin1Chamfer: PIN1_CHAMFER,
holes: [{ cx: 0, cz: 0, w: cavW, d: cavD, r: cavR }],
curveSegments: 6
}),
MAT.lidNickel
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(cavW + 0.010, 0.013, cavD + 0.010, cavR, 0.242, {
curveSegments: 5
}),
MAT.lidCavity
)));
var ventNotches = [
{ x:  0.00, y: 0.104, z: -PKG_D * 0.5 + 0.002, sx: 0.18, sy: 0.018, sz: 0.014 },
{ x:  0.00, y: 0.104, z:  PKG_D * 0.5 - 0.002, sx: 0.18, sy: 0.018, sz: 0.014 },
{ x: -PKG_W * 0.5 + 0.002, y: 0.104, z: 0.00, sx: 0.014, sy: 0.018, sz: 0.18 },
{ x:  PKG_W * 0.5 - 0.002, y: 0.104, z: 0.00, sx: 0.014, sy: 0.018, sz: 0.18 }
];
group.add(buildInstanced(GEO_UNIT_BOX, MAT.lidSeal, ventNotches, false));
var pedW = 1.56;
var pedD = 1.24;
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(pedW + 0.06, 0.018, pedD + 0.06, 0.036, 0.224, {
curveSegments: 5
}),
MAT.lidCavity
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(pedW, 0.050, pedD, 0.030, 0.174, {
bevelSize: 0.006, bevelThickness: 0.005, curveSegments: 5
}),
MAT.copper
)));
var pedGrooves = [];
for (var pg = -3; pg <= 3; pg++) {
pedGrooves.push({
x: pg * 0.20,
y: 0.1735,
z: 0,
sx: 0.016,
sy: 0.0025,
sz: pedD - 0.14
});
}
group.add(buildInstanced(GEO_UNIT_BOX, MAT.lidCavity, pedGrooves, false));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(PKG_W, 0.080, PKG_D, PKG_CORNER_R, 0.255, {
bevelSize: 0.008, bevelThickness: 0.007, pin1Chamfer: PIN1_CHAMFER, curveSegments: 6
}),
MAT.lidNickel
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(PKG_W - 0.24, 0.053, PKG_D - 0.24, PKG_CORNER_R - 0.015, 0.335, {
bevelSize: 0.016, bevelThickness: 0.012, pin1Chamfer: PIN1_CHAMFER - 0.04, curveSegments: 6
}),
MAT.lidCrown
)));
var topBars = [
{ x: 0, y: 0.3895, z: -0.82, sx: 1.56, sy: 0.003, sz: 0.022 },
{ x: 0, y: 0.3895, z:  0.82, sx: 1.56, sy: 0.003, sz: 0.022 },
{ x: -0.82, y: 0.3895, z: 0, sx: 0.022, sy: 0.003, sz: 1.56 },
{ x:  0.82, y: 0.3895, z: 0, sx: 0.022, sy: 0.003, sz: 1.56 },
{ x: 0, y: 0.3365, z: -1.01, sx: 1.50, sy: 0.004, sz: 0.028 },
{ x: 0, y: 0.3365, z:  1.01, sx: 1.50, sy: 0.004, sz: 0.028 }
];
group.add(buildInstanced(GEO_UNIT_BOX, MAT.lidCavity, topBars, false));
var cornerDimples = [];
var cornerBores = [];
var cPts = [[-0.72, -0.72], [0.72, -0.72], [0.72, 0.72]];
for (var ci = 0; ci < cPts.length; ci++) {
cornerDimples.push({ x: cPts[ci][0], y: 0.390, z: cPts[ci][1], sx: 0.044, sy: 0.004, sz: 0.044 });
cornerBores.push({ x: cPts[ci][0], y: 0.3915, z: cPts[ci][1], sx: 0.022, sy: 0.003, sz: 0.022 });
}
group.add(buildInstanced(GEO_CYL_10, MAT.ringStep, cornerDimples, false));
group.add(buildInstanced(GEO_CYL_10, MAT.lidSeal, cornerBores, false));
var lidPin = new THREE.Shape();
lidPin.moveTo(-0.80, -0.68);
lidPin.lineTo(-0.68, -0.80);
lidPin.lineTo(-0.68, -0.68);
lidPin.closePath();
var lidPinGeo = new THREE.ExtrudeGeometry(lidPin, { depth: 0.004, bevelEnabled: false });
lidPinGeo.rotateX(-Math.PI * 0.5);
lidPinGeo.translate(0, 0.388, 0);
group.add(enableShadows(new THREE.Mesh(lidPinGeo, MAT.copper), false));
return group;
}
function buildRing() {
var group = new THREE.Group();
group.name = 'Perimeter_Stiffener_Ring';
group.position.set(PKG_CX, 0, PKG_CZ);
var winR = 0.06;
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(PKG_W - 0.036, 0.012, PKG_D - 0.036, PKG_CORNER_R - 0.01, -0.350, {
pin1Chamfer: PIN1_CHAMFER - 0.01,
holes: [{ cx: 0, cz: 0, w: RING_WIN_W + 0.036, d: RING_WIN_D + 0.036, r: winR }],
curveSegments: 5
}),
MAT.ringAdhesive
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(PKG_W, 0.182, PKG_D, PKG_CORNER_R, -0.338, {
pin1Chamfer: PIN1_CHAMFER,
holes: [{ cx: 0, cz: 0, w: RING_WIN_W, d: RING_WIN_D, r: winR }],
curveSegments: 6
}),
MAT.ringBody
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(PKG_W - 0.018, 0.020, PKG_D - 0.018, PKG_CORNER_R - 0.008, -0.156, {
pin1Chamfer: PIN1_CHAMFER - 0.008,
holes: [{ cx: 0, cz: 0, w: RING_WIN_W, d: RING_WIN_D, r: winR }],
curveSegments: 6
}),
MAT.ringStep
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(PKG_W, 0.184, PKG_D, PKG_CORNER_R, -0.136, {
pin1Chamfer: PIN1_CHAMFER,
holes: [{ cx: 0, cz: 0, w: RING_WIN_W, d: RING_WIN_D, r: winR }],
curveSegments: 6
}),
MAT.ringBody
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(PKG_W - 0.044, 0.032, PKG_D - 0.044, PKG_CORNER_R - 0.015, 0.048, {
pin1Chamfer: PIN1_CHAMFER - 0.018,
holes: [{ cx: 0, cz: 0, w: RING_WIN_W + 0.044, d: RING_WIN_D + 0.044, r: winR }],
curveSegments: 6
}),
MAT.ringTop
)));
group.add(enableShadows(new THREE.Mesh(
createExtrudedSlabGeometry(RING_WIN_W + 0.042, 0.005, RING_WIN_D + 0.042, winR + 0.004, 0.048, {
holes: [{ cx: 0, cz: 0, w: RING_WIN_W + 0.002, d: RING_WIN_D + 0.002, r: winR }],
curveSegments: 5
}),
MAT.ringStep
)));
var collarPts = [
[-0.84, -0.93],
[ 0.84, -0.93],
[-0.78,  0.93],
[ 0.84,  0.93]
];
var outerCollars = [];
var innerBores = [];
for (var ci = 0; ci < collarPts.length; ci++) {
outerCollars.push({ x: collarPts[ci][0], y: 0.0815, z: collarPts[ci][1], sx: 0.052, sy: 0.0035, sz: 0.052 });
innerBores.push({ x: collarPts[ci][0], y: 0.0825, z: collarPts[ci][1], sx: 0.026, sy: 0.0028, sz: 0.026 });
}
group.add(buildInstanced(GEO_CYL_10, MAT.ringStep, outerCollars, false));
group.add(buildInstanced(GEO_CYL_10, MAT.ringAdhesive, innerBores, false));
var detailBars = [
{ x: 0, y: 0.0815, z: -0.93, sx: 1.24, sy: 0.0035, sz: 0.042 },
{ x: 0, y: 0.0815, z:  0.93, sx: 1.20, sy: 0.0035, sz: 0.042 },
{ x: -PKG_W * 0.5 - 0.006, y: -0.145, z: 0, sx: 0.012, sy: 0.11, sz: 0.34 },
{ x:  PKG_W * 0.5 + 0.006, y: -0.145, z: 0, sx: 0.012, sy: 0.11, sz: 0.34 }
];
group.add(buildInstanced(GEO_UNIT_BOX, MAT.ringStep, detailBars));
var bottomPads = [];
for (var bx = -1; bx <= 1; bx++) {
bottomPads.push({ x: bx * 0.56, y: -0.3515, z: -0.93, sx: 0.045, sy: 0.003, sz: 0.045 });
bottomPads.push({ x: bx * 0.56, y: -0.3515, z:  0.93, sx: 0.045, sy: 0.003, sz: 0.045 });
}
group.add(buildInstanced(GEO_CYL_10, MAT.copper, bottomPads, false));
var pinShape = new THREE.Shape();
pinShape.moveTo(-1.01, -0.89);
pinShape.lineTo(-0.89, -1.01);
pinShape.lineTo(-0.89, -0.89);
pinShape.closePath();
var pinGeo = new THREE.ExtrudeGeometry(pinShape, { depth: 0.0035, bevelEnabled: false });
pinGeo.rotateX(-Math.PI * 0.5);
pinGeo.translate(0, 0.080, 0);
group.add(enableShadows(new THREE.Mesh(pinGeo, MAT.beigeAccent), false));
return group;
}
function buildSim() {
var group = new THREE.Group();
group.name = 'Thermal_Warpage_Simulation';
group.position.set(SIM_CX, SIM_CY, SIM_CZ);
var tiltGroup = new THREE.Group();
group.add(tiltGroup);
var gridN = 14;
var thickness = 0.022;
function warpY(u, v) {
var r2 = u * u + v * v;
return 0.145 * (0.72 * (1 - 0.62 * r2) + 0.28 * (u * u - v * v) - 0.16);
}
function tempVal(u, v) {
var duL = u + 0.17;
var duR = u - 0.17;
var lobeL = Math.exp(-(duL * duL / 0.13 + (v * v) / 0.26));
var lobeR = Math.exp(-(duR * duR / 0.13 + (v * v) / 0.26));
var hbmD = Math.abs(u) - 0.56;
var hbmSide = 0.22 * Math.exp(-(hbmD * hbmD / 0.05 + (v * v) / 0.30));
var raw = 0.55 * (lobeL + lobeR) + hbmSide;
var norm = raw / 0.881;
return norm > 1 ? 1 : norm;
}
function pushQuad(arr, ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz) {
arr.push(ax, ay, az, bx, by, bz, cx, cy, cz);
arr.push(ax, ay, az, cx, cy, cz, dx, dy, dz);
}
function makeBufMesh(positions, mat) {
var geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
geo.computeVertexNormals();
return enableShadows(new THREE.Mesh(geo, mat));
}
var webPos = [];
var ix, iz;
for (ix = 0; ix < gridN; ix++) {
var u0 = -1 + (2 * ix) / gridN;
var u1 = -1 + (2 * (ix + 1)) / gridN;
var x0 = u0 * SIM_W * 0.5;
var x1 = u1 * SIM_W * 0.5;
for (iz = 0; iz < gridN; iz++) {
var v0 = -1 + (2 * iz) / gridN;
var v1 = -1 + (2 * (iz + 1)) / gridN;
var z0 = v0 * SIM_D * 0.5;
var z1 = v1 * SIM_D * 0.5;
var yt00 = warpY(u0, v0) - 0.002;
var yt10 = warpY(u1, v0) - 0.002;
var yt11 = warpY(u1, v1) - 0.002;
var yt01 = warpY(u0, v1) - 0.002;
var yb00 = yt00 - thickness;
var yb10 = yt10 - thickness;
var yb11 = yt11 - thickness;
var yb01 = yt01 - thickness;
pushQuad(webPos, x0, yt00, z0, x0, yt01, z1, x1, yt11, z1, x1, yt10, z0);
pushQuad(webPos, x0, yb00, z0, x1, yb10, z0, x1, yb11, z1, x0, yb01, z1);
if (iz === gridN - 1) {
pushQuad(webPos, x0, yt01, z1, x0, yb01, z1, x1, yb11, z1, x1, yt11, z1);
}
if (iz === 0) {
pushQuad(webPos, x1, yt10, z0, x1, yb10, z0, x0, yb00, z0, x0, yt00, z0);
}
if (ix === gridN - 1) {
pushQuad(webPos, x1, yt11, z1, x1, yb11, z1, x1, yb10, z0, x1, yt10, z0);
}
if (ix === 0) {
pushQuad(webPos, x0, yt00, z0, x0, yb00, z0, x0, yb01, z1, x0, yt01, z1);
}
}
}
tiltGroup.add(makeBufMesh(webPos, MAT.simWeb));
var bandBuckets = [[], [], [], [], [], []];
var bandMats = [MAT.simT0, MAT.simT1, MAT.simT2, MAT.simT3, MAT.simT4, MAT.simHot];
var cellStepU = 2 / gridN;
var insetU = cellStepU * 0.075;
for (ix = 0; ix < gridN; ix++) {
var cu0 = -1 + ix * cellStepU + insetU;
var cu1 = -1 + (ix + 1) * cellStepU - insetU;
var cum = (cu0 + cu1) * 0.5;
var tx0 = cu0 * SIM_W * 0.5;
var tx1 = cu1 * SIM_W * 0.5;
for (iz = 0; iz < gridN; iz++) {
var cv0 = -1 + iz * cellStepU + insetU;
var cv1 = -1 + (iz + 1) * cellStepU - insetU;
var cvm = (cv0 + cv1) * 0.5;
var tz0 = cv0 * SIM_D * 0.5;
var tz1 = cv1 * SIM_D * 0.5;
var tv = tempVal(cum, cvm);
var band = 0;
if (tv >= 0.90) band = 5;      // Single central 2x2 crimson hotspot core
else if (tv >= 0.74) band = 4;
else if (tv >= 0.56) band = 3;
else if (tv >= 0.38) band = 2;
else if (tv >= 0.22) band = 1;
else band = 0;
var lift = band === 5 ? 0.0085 : (0.0045 + band * 0.0006);
var sink = -0.003;
var ty00 = warpY(cu0, cv0) + lift;
var ty10 = warpY(cu1, cv0) + lift;
var ty11 = warpY(cu1, cv1) + lift;
var ty01 = warpY(cu0, cv1) + lift;
var sy00 = warpY(cu0, cv0) + sink;
var sy10 = warpY(cu1, cv0) + sink;
var sy11 = warpY(cu1, cv1) + sink;
var sy01 = warpY(cu0, cv1) + sink;
var bkt = bandBuckets[band];
pushQuad(bkt, tx0, ty00, tz0, tx0, ty01, tz1, tx1, ty11, tz1, tx1, ty10, tz0);
pushQuad(bkt, tx0, ty01, tz1, tx0, sy01, tz1, tx1, sy11, tz1, tx1, ty11, tz1);
pushQuad(bkt, tx1, ty10, tz0, tx1, sy10, tz0, tx0, sy00, tz0, tx0, ty00, tz0);
pushQuad(bkt, tx1, ty11, tz1, tx1, sy11, tz1, tx1, sy10, tz0, tx1, ty10, tz0);
pushQuad(bkt, tx0, ty00, tz0, tx0, sy00, tz0, tx0, sy01, tz1, tx0, ty01, tz1);
var uy00 = warpY(cu0, cv0) - thickness - 0.0045;
var uy10 = warpY(cu1, cv0) - thickness - 0.0045;
var uy11 = warpY(cu1, cv1) - thickness - 0.0045;
var uy01 = warpY(cu0, cv1) - thickness - 0.0045;
pushQuad(bkt, tx0, uy00, tz0, tx1, uy10, tz0, tx1, uy11, tz1, tx0, uy01, tz1);
}
}
for (var bi = 0; bi < bandBuckets.length; bi++) {
if (bandBuckets[bi].length > 0) {
tiltGroup.add(makeBufMesh(bandBuckets[bi], bandMats[bi]));
}
}
var datumY = -0.145;
var frameBars = [
{ x: 0, y: datumY, z: -SIM_D * 0.5, sx: SIM_W + 0.02, sy: 0.014, sz: 0.022 },
{ x: 0, y: datumY, z:  SIM_D * 0.5, sx: SIM_W + 0.02, sy: 0.014, sz: 0.022 },
{ x: -SIM_W * 0.5, y: datumY, z: 0, sx: 0.022, sy: 0.014, sz: SIM_D - 0.02 },
{ x:  SIM_W * 0.5, y: datumY, z: 0, sx: 0.022, sy: 0.014, sz: SIM_D - 0.02 },
{ x: 0, y: datumY, z: 0, sx: SIM_W - 0.02, sy: 0.006, sz: 0.008 },
{ x: 0, y: datumY, z: 0, sx: 0.008, sy: 0.006, sz: SIM_D - 0.02 }
];
tiltGroup.add(buildInstanced(GEO_UNIT_BOX, MAT.simDatum, frameBars, false));
var datumTicks = [];
for (var ti = -5; ti <= 5; ti++) {
if (ti === 0) continue;
var tp = ti * (SIM_W / 12);
datumTicks.push({ x: tp, y: datumY + 0.009, z:  SIM_D * 0.5, sx: 0.006, sy: 0.006, sz: 0.026 });
datumTicks.push({ x: tp, y: datumY + 0.009, z: -SIM_D * 0.5, sx: 0.006, sy: 0.006, sz: 0.026 });
datumTicks.push({ x:  SIM_W * 0.5, y: datumY + 0.009, z: tp, sx: 0.026, sy: 0.006, sz: 0.006 });
datumTicks.push({ x: -SIM_W * 0.5, y: datumY + 0.009, z: tp, sx: 0.026, sy: 0.006, sz: 0.006 });
}
tiltGroup.add(buildInstanced(GEO_UNIT_BOX, MAT.ringStep, datumTicks, false));
var cornerUVs = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
var cornerPins = [];
var cornerPads = [];
for (var pi = 0; pi < cornerUVs.length; pi++) {
var pu = cornerUVs[pi][0];
var pv = cornerUVs[pi][1];
var px = pu * SIM_W * 0.5;
var pz = pv * SIM_D * 0.5;
var yTopPin = warpY(pu, pv) - thickness - 0.002;
var pinH = Math.max(0.02, yTopPin - datumY);
cornerPins.push({ x: px, y: datumY + pinH * 0.5, z: pz, sx: 0.009, sy: pinH, sz: 0.009 });
cornerPads.push({ x: px, y: datumY, z: pz, sx: 0.024, sy: 0.018, sz: 0.024 });
}
tiltGroup.add(buildInstanced(GEO_CYL_10, MAT.copper, cornerPins, false));
tiltGroup.add(buildInstanced(GEO_CYL_10, MAT.copper, cornerPads, false));
var centerTopY = warpY(0, 0) - thickness - 0.003;
var centerH = centerTopY - datumY;
var centerPin = enableShadows(new THREE.Mesh(
new THREE.CylinderGeometry(0.011, 0.011, centerH, 10),
MAT.beigeAccent
), false);
centerPin.position.set(0, datumY + centerH * 0.5, 0);
tiltGroup.add(centerPin);
var centerBase = enableShadows(new THREE.Mesh(
new THREE.CylinderGeometry(0.032, 0.032, 0.016, 12),
MAT.beigeAccent
), false);
centerBase.position.set(0, datumY, 0);
tiltGroup.add(centerBase);
var gaugeCollars = [];
for (var gc = 1; gc <= 3; gc++) {
gaugeCollars.push({
x: 0,
y: datumY + (centerH * gc) / 4,
z: 0,
sx: 0.020,
sy: 0.006,
sz: 0.020
});
}
tiltGroup.add(buildInstanced(GEO_CYL_10, MAT.simDatum, gaugeCollars, false));
group.userData.onExplode = function (t) {
var u = Number(t);
if (!isFinite(u) || u < 0) u = 0;
if (u > 1.15) u = 1.15;
var s = u > 1 ? 1 : u;
s = s * s * (3 - 2 * s);
tiltGroup.rotation.x = 0.24 * s;
tiltGroup.rotation.z = 0.14 * s;
};
return group;
}
var parts = [
{
id: 'cuf',
obj: buildCuf(),
ex: [0, -1.52, 0]
},
{
id: 'ring',
obj: buildRing(),
ex: [0, -0.52, 0]
},
{
id: 'muf',
obj: buildMuf(),
ex: [0, 0.06, 0]
},
{
id: 'tim',
obj: buildTim(),
ex: [0, 0.64, 0]
},
{
id: 'indium',
obj: buildIndium(),
ex: [0, 1.18, 0]
},
{
id: 'lid',
obj: buildLid(),
ex: [0, 1.92, 0]
},
{
id: 'sim',
obj: buildSim(),
ex: [0.72, 0.24, 0]
}
];
return parts;
};

// 整体等比缩放到约 4 个单位以内（位置、尺寸、爆炸位移同比）
window.GEMINI_MODELS.cowos_fill = (function (build, k) {
  return function (THREE) {
    var parts = build(THREE);
    parts.forEach(function (e) { e.obj.position.multiplyScalar(k); e.obj.scale.multiplyScalar(k); e.ex = e.ex.map(function (v) { return v * k; }); });
    return parts;
  };
})(window.GEMINI_MODELS.cowos_fill, 0.77);
