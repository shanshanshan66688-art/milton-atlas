window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.temple = function (THREE) {
'use strict';
const X0 = -1.78, XK = 0.50, Y0 = 0.11, H0 = 0.19, WALL = 0.025;
const RK = 0.80, TH = 13 * Math.PI / 180;
const CT = Math.cos(TH), ST = Math.sin(TH);
const X1 = XK + RK * ST, Y1 = (Y0 - RK) + RK * CT;
const L_ARM = 1.15, H1 = 0.138;
const X2 = X1 + L_ARM * CT, Y2 = Y1 - L_ARM * ST;
const mat = (color, metalness, roughness, extra) =>
new THREE.MeshStandardMaterial(Object.assign({ color, metalness, roughness }, extra));
const M = {
shell: mat(0xcdd2d9, 0.18, 0.40),
shellTrim: mat(0xb8c0ca, 0.24, 0.36),
grip: mat(0x8c96a4, 0.08, 0.72),
steel: mat(0xd0d7e0, 0.82, 0.24),
steelDark: mat(0x7c8695, 0.74, 0.32),
chrome: mat(0xe2e7ee, 0.90, 0.16),
brass: mat(0xd8b058, 0.84, 0.26),
gold: mat(0xe4bc5c, 0.88, 0.20),
copper: mat(0xd58240, 0.82, 0.28),
bronze: mat(0xd9a24e, 0.86, 0.22),
pcb: mat(0x3e7e66, 0.10, 0.42),
icMain: mat(0x4e5866, 0.16, 0.44),
icSub: mat(0x5b6676, 0.14, 0.46),
dieCap: mat(0x8e99a8, 0.68, 0.26),
fpc: mat(0xd98434, 0.14, 0.38),
touchFace: mat(0x7b8ea6, 0.44, 0.26),
chamber: mat(0x6b798c, 0.12, 0.48),
gasket: mat(0x9cb3c7, 0.06, 0.62),
diaphragm: mat(0xb8c4d2, 0.48, 0.30),
batTape: mat(0x7aa9c8, 0.12, 0.44),
pogoBody: mat(0x616c7c, 0.14, 0.48),
mlcc: mat(0xcfa16a, 0.22, 0.42),
res: mat(0x677282, 0.20, 0.46),
ivory: mat(0xe0dacd, 0.08, 0.46),
meshWire: mat(0xc6ced8, 0.72, 0.32)
};
class HelixCurve extends THREE.Curve {
constructor(radius, length, turns, axis) {
super();
this.r = radius;
this.l = length;
this.turns = turns;
this.axis = axis || 'x';
}
getPoint(t, target) {
const p = target || new THREE.Vector3();
const a = t * Math.PI * 2 * this.turns;
const c = Math.cos(a) * this.r, s = Math.sin(a) * this.r, u = (t - 0.5) * this.l;
if (this.axis === 'y') return p.set(c, u, s);
return p.set(u, c, s);
}
}
class ArcLeadCurve extends THREE.Curve {
constructor(pts) {
super();
this.c = new THREE.CatmullRomCurve3(pts);
}
getPoint(t, target) {
return this.c.getPoint(t, target || new THREE.Vector3());
}
}
const addM = (g, geo, m, x, y, z, rx, ry, rz) => {
const mesh = new THREE.Mesh(geo, m);
if (x || y || z) mesh.position.set(x || 0, y || 0, z || 0);
if (rx || ry || rz) mesh.rotation.set(rx || 0, ry || 0, rz || 0);
g.add(mesh);
return mesh;
};
const addBox = (g, w, h, d, m, x, y, z, rx, ry, rz) =>
addM(g, new THREE.BoxGeometry(w, h, d), m, x, y, z, rx, ry, rz);
const addCyl = (g, rt, rb, h, seg, m, x, y, z, rx, ry, rz) =>
addM(g, new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z, rx, ry, rz);
const rRectPts = (w, h, r, cx, cy, cw) => {
const hw = w / 2, hh = h / 2, rad = Math.min(r, hw * 0.95, hh * 0.95);
const pts = [], n = 5;
const corners = [
[hw - rad, -hh + rad, -Math.PI / 2, 0],
[hw - rad, hh - rad, 0, Math.PI / 2],
[-hw + rad, hh - rad, Math.PI / 2, Math.PI],
[-hw + rad, -hh + rad, Math.PI, Math.PI * 1.5]
];
for (let i = 0; i < 4; i++) {
const [ox, oy, a0, a1] = corners[i];
for (let j = 0; j <= n; j++) {
const a = a0 + (a1 - a0) * (j / n);
pts.push(new THREE.Vector2((cx || 0) + ox + Math.cos(a) * rad, (cy || 0) + oy + Math.sin(a) * rad));
}
}
if (cw) pts.reverse();
return pts;
};
const rRectShape = (w, h, r, cx, cy) => new THREE.Shape(rRectPts(w, h, r, cx, cy, false));
const rRectPath = (w, h, r, cx, cy) => new THREE.Path(rRectPts(w, h, r, cx, cy, true));
const extGeo = (shape, depth, bev, segs) => {
const opts = bev
? { depth, bevelEnabled: true, bevelThickness: bev[0], bevelSize: bev[1], bevelSegments: bev[2] || 3, curveSegments: segs || 10 }
: { depth, bevelEnabled: false, curveSegments: segs || 10 };
return new THREE.ExtrudeGeometry(shape, opts);
};
const addInst = (g, geo, m, items) => {
if (!items.length) return null;
const im = new THREE.InstancedMesh(geo, m, items.length);
const dummy = new THREE.Object3D();
for (let i = 0; i < items.length; i++) {
const it = items[i];
dummy.position.set(it[0], it[1], it[2]);
dummy.rotation.set(it[3] || 0, it[4] || 0, it[5] || 0);
dummy.scale.set(it[6] || 1, it[7] || 1, it[8] || 1);
dummy.updateMatrix();
im.setMatrixAt(i, dummy.matrix);
}
im.instanceMatrix.needsUpdate = true;
g.add(im);
return im;
};
const hArm = (s) => H0 + (H1 - H0) * (s / L_ARM);
const armPt = (s, t) => new THREE.Vector2(X1 + s * CT + t * ST, Y1 - s * ST + t * CT);
const kneePt = (phi, side, inset) => {
const r = RK + side * (H0 - inset);
return new THREE.Vector2(XK + r * Math.sin(phi), (Y0 - RK) + r * Math.cos(phi));
};
const tipPt = (alpha, inset) => {
const r = H1 - inset;
return new THREE.Vector2(X2 + r * Math.cos(alpha), Y2 + r * Math.sin(alpha));
};
const makeOutlinePts = (inset, frontRound) => {
const pts = [], xStart = X0 + inset;
const yBot = Y0 - H0 + inset, yTop = Y0 + H0 - inset;
if (frontRound > 0) {
const r = frontRound;
for (let i = 0; i <= 4; i++) {
const a = Math.PI + (Math.PI / 2) * (i / 4);
pts.push(new THREE.Vector2(xStart + r + Math.cos(a) * r, yBot + r + Math.sin(a) * r));
}
} else {
pts.push(new THREE.Vector2(xStart, yBot));
}
pts.push(new THREE.Vector2(XK, yBot));
for (let i = 1; i <= 8; i++) pts.push(kneePt(TH * (i / 8), -1, inset));
for (let i = 1; i <= 10; i++) {
const s = L_ARM * (i / 10);
pts.push(armPt(s, -(hArm(s) - inset)));
}
for (let i = 1; i < 14; i++) {
const a = (-Math.PI / 2 - TH) + Math.PI * (i / 14);
pts.push(tipPt(a, inset));
}
for (let i = 10; i >= 0; i--) {
const s = L_ARM * (i / 10);
pts.push(armPt(s, hArm(s) - inset));
}
for (let i = 7; i >= 0; i--) pts.push(kneePt(TH * (i / 8), 1, inset));
if (frontRound > 0) {
const r = frontRound;
for (let i = 0; i <= 4; i++) {
const a = Math.PI / 2 + (Math.PI / 2) * (i / 4);
pts.push(new THREE.Vector2(xStart + r + Math.cos(a) * r, yTop - r + Math.sin(a) * r));
}
} else {
pts.push(new THREE.Vector2(xStart, yTop));
}
return pts;
};
const addWallStrip = (g, outPts, inPts, z0, depth, m) => {
const poly = outPts.slice();
for (let i = inPts.length - 1; i >= 0; i--) poly.push(inPts[i]);
const geo = extGeo(new THREE.Shape(poly), depth, null, 8);
geo.translate(0, 0, z0);
return addM(g, geo, m);
};
const straightWall = (g, xA, xB, side, z0, depth, m) => {
const yO = Y0 + side * H0, yI = Y0 + side * (H0 - WALL);
const out = side > 0
? [new THREE.Vector2(xB, yO), new THREE.Vector2(xA, yO)]
: [new THREE.Vector2(xA, yO), new THREE.Vector2(xB, yO)];
const inn = side > 0
? [new THREE.Vector2(xB, yI), new THREE.Vector2(xA, yI)]
: [new THREE.Vector2(xA, yI), new THREE.Vector2(xB, yI)];
addWallStrip(g, out, inn, z0, depth, m);
};
const buildShell = (sign) => {
const g = new THREE.Group();
const rimD = 0.116, zRim = sign > 0 ? 0.003 : -0.119;
const zFlat = sign > 0 ? 0.119 : -0.128, flatD = 0.009;
const zBridge = sign > 0 ? 0.056 : -0.119, brMicD = 0.063;
const zBrSpk = sign > 0 ? 0.072 : -0.119, brSpkD = 0.047;
const zBrVent = sign > 0 ? 0.048 : -0.119, brVentD = 0.071;
const zBrPogo = sign > 0 ? 0.064 : -0.119, brPogoD = 0.055;
straightWall(g, X0, 0.35, 1, zRim, rimD, M.shell);
straightWall(g, 0.35, 0.47, 1, zBrVent, brVentD, M.shell);
const outTopTip = [new THREE.Vector2(0.47, Y0 + H0), new THREE.Vector2(XK, Y0 + H0)];
const inTopTip = [new THREE.Vector2(0.47, Y0 + H0 - WALL), new THREE.Vector2(XK, Y0 + H0 - WALL)];
for (let i = 1; i <= 8; i++) {
outTopTip.push(kneePt(TH * (i / 8), 1, 0));
inTopTip.push(kneePt(TH * (i / 8), 1, WALL));
}
for (let i = 1; i <= 10; i++) {
const s = L_ARM * (i / 10);
outTopTip.push(armPt(s, hArm(s)));
inTopTip.push(armPt(s, hArm(s) - WALL));
}
for (let i = 1; i <= 14; i++) {
const a = (Math.PI / 2 - TH) - Math.PI * (i / 14);
outTopTip.push(tipPt(a, 0));
inTopTip.push(tipPt(a, WALL));
}
addWallStrip(g, outTopTip.reverse(), inTopTip.reverse(), zRim, rimD, M.shell);
straightWall(g, X0, -1.16, -1, zRim, rimD, M.shell);
straightWall(g, -1.16, -1.08, -1, zBridge, brMicD, M.shell);
straightWall(g, -1.08, -0.20, -1, zRim, rimD, M.shell);
straightWall(g, -0.20, -0.12, -1, zBridge, brMicD, M.shell);
straightWall(g, -0.12, 0.16, -1, zRim, rimD, M.shell);
straightWall(g, 0.16, 0.44, -1, zBrSpk, brSpkD, M.shell);
const outBot = [new THREE.Vector2(0.44, Y0 - H0), new THREE.Vector2(XK, Y0 - H0)];
const inBot = [new THREE.Vector2(0.44, Y0 - H0 + WALL), new THREE.Vector2(XK, Y0 - H0 + WALL)];
for (let i = 1; i <= 8; i++) {
outBot.push(kneePt(TH * (i / 8), -1, 0));
inBot.push(kneePt(TH * (i / 8), -1, WALL));
}
for (let i = 1; i <= 8; i++) {
const s = 0.95 * (i / 8);
outBot.push(armPt(s, -hArm(s)));
inBot.push(armPt(s, -(hArm(s) - WALL)));
}
addWallStrip(g, outBot, inBot, zRim, rimD, M.shell);
const outP = [], inP = [];
for (let i = 0; i <= 4; i++) {
const s = 0.95 + 0.20 * (i / 4);
outP.push(armPt(s, -hArm(s)));
inP.push(armPt(s, -(hArm(s) - WALL)));
}
addWallStrip(g, outP, inP, zBrPogo, brPogoD, M.shell);
const louvers = [];
for (let i = 0; i < 5; i++) {
const lx = 0.195 + i * 0.052;
louvers.push([lx, Y0 - H0 + 0.011, sign * 0.036, 0, 0, -0.35, 1, 1, 1]);
}
addInst(g, new THREE.BoxGeometry(0.012, 0.020, 0.066), M.shellTrim, louvers);
const topBars = [];
for (let i = 0; i < 3; i++) topBars.push([0.375 + i * 0.035, Y0 + H0 - 0.010, sign * 0.024, 0, 0, 0, 1, 1, 1]);
addInst(g, new THREE.BoxGeometry(0.010, 0.016, 0.042), M.shellTrim, topBars);
const capShape = new THREE.Shape(makeOutlinePts(0, 0));
if (sign > 0) capShape.holes.push(rRectPath(1.06, 0.130, 0.022, -0.61, 0.110));
const capGeo = extGeo(capShape, flatD, null, 10);
capGeo.translate(0, 0, zFlat);
addM(g, capGeo, M.shell);
const domeShape = new THREE.Shape(makeOutlinePts(0.015, 0.018));
if (sign > 0) domeShape.holes.push(rRectPath(1.082, 0.152, 0.033, -0.61, 0.110));
const domeGeo = extGeo(domeShape, 0.0025, [0.007, 0.011, 4], 10);
domeGeo.translate(0, 0, sign > 0 ? 0.1355 : -0.1380);
addM(g, domeGeo, M.shell);
const lipZ = sign > 0 ? 0.006 : -0.014;
const lipPts = [[-1.60, 0.271, 0.28], [-0.62, 0.271, 0.56], [0.20, 0.271, 0.22], [-0.66, -0.051, 0.64]];
for (const [lx, ly, lw] of lipPts) addBox(g, lw, 0.007, 0.008, M.shellTrim, lx, ly, lipZ);
const pBoss4 = armPt(0.925, 0.095);
const bosses = [
[-1.33, 0.242, 0.022],
[0.00, 0.242, 0.021],
[0.65, 0.242, 0.021],
[pBoss4.x, pBoss4.y, 0.019]
];
for (const [bx, by, br] of bosses) {
const bh = 0.106;
const bz = sign > 0 ? 0.119 - bh / 2 : -0.119 + bh / 2;
addCyl(g, br, br * 1.12, bh, 14, M.shellTrim, bx, by, bz, Math.PI / 2, 0, 0);
if (sign > 0) {
addCyl(g, br * 0.58, br * 0.58, 0.036, 12, M.brass, bx, by, 0.029, Math.PI / 2, 0, 0);
} else {
addCyl(g, br * 0.62, br * 0.62, 0.006, 12, M.steel, bx, by, -0.1455, Math.PI / 2, 0, 0);
addBox(g, br * 0.85, 0.005, 0.003, M.steelDark, bx, by, -0.148, 0, 0, 0.4);
}
}
const ribZ = sign > 0 ? 0.100 : -0.100;
for (let i = 0; i < 4; i++) {
const rp = armPt(0.20 + i * 0.20, 0);
addBox(g, 0.014, 0.16, 0.034, M.shellTrim, rp.x, rp.y, ribZ, 0, 0, -TH);
}
if (sign > 0) {
addBox(g, 0.42, 0.014, 0.004, M.shellTrim, 0.30, 0.110, 0.1465);
} else {
const gripS = rRectShape(0.76, 0.125, 0.045, 0, 0);
const gripG = extGeo(gripS, 0.004, [0.002, 0.004, 2], 8);
const gp = armPt(0.62, 0);
addM(g, gripG, M.grip, gp.x, gp.y, -0.149, 0, 0, -TH);
const slits = [];
for (let i = 0; i < 6; i++) slits.push([0.23 + i * 0.034, 0.112, -0.1462, 0, 0, 0, 1, 1, 1]);
addInst(g, new THREE.BoxGeometry(0.012, 0.048, 0.004), M.steelDark, slits);
}
return g;
};
const buildTouch = () => {
const g = new THREE.Group();
const cx = -0.61, cy = 0.110;
const barGeo = extGeo(rRectShape(1.028, 0.098, 0.018, 0, 0), 0.008, [0.005, 0.008, 3], 10);
addM(g, barGeo, M.touchFace, cx, cy, 0.133);
const pips = [
[cx - 0.16, cy, 0.147, 0, 0, 0, 1, 1, 1],
[cx, cy, 0.147, 0, 0, 0, 2.6, 1, 1],
[cx + 0.16, cy, 0.147, 0, 0, 0, 1, 1, 1]
];
addInst(g, new THREE.BoxGeometry(0.018, 0.014, 0.004), M.chrome, pips);
const fpcGeo = extGeo(rRectShape(1.01, 0.096, 0.016, 0, 0), 0.010, null, 8);
addM(g, fpcGeo, M.fpc, cx, cy, 0.116);
const pads = [];
for (let i = 0; i < 8; i++) {
pads.push([cx - 0.385 + i * 0.110, cy, 0.127, 0, 0, Math.PI / 4, 1, 1, 1]);
}
addInst(g, new THREE.BoxGeometry(0.044, 0.044, 0.003), M.gold, pads);
addBox(g, 0.90, 0.008, 0.003, M.copper, cx, cy + 0.036, 0.1145);
addBox(g, 0.90, 0.008, 0.003, M.copper, cx, cy - 0.036, 0.1145);
addBox(g, 0.085, 0.056, 0.010, M.icSub, cx + 0.24, cy, 0.110);
const contacts = [];
for (let i = 0; i < 4; i++) contacts.push([cx + 0.44, cy - 0.027 + i * 0.018, 0.110, 0, 0, 0, 1, 1, 1]);
addInst(g, new THREE.BoxGeometry(0.026, 0.011, 0.010), M.gold, contacts);
return g;
};
const buildHinge = () => {
const g = new THREE.Group();
const leafGeo = extGeo(rRectShape(0.16, 0.165, 0.016, 0, 0), 0.096, [0.005, 0.005, 2], 8);
addM(g, leafGeo, M.steel, -1.91, 0.140, -0.048);
for (const dy of [-0.040, 0.040]) {
addCyl(g, 0.018, 0.018, 0.112, 12, M.chrome, -1.94, 0.140 + dy, 0, Math.PI / 2, 0, 0);
}
const bx = -1.80;
addCyl(g, 0.046, 0.046, 0.056, 20, M.steel, bx, 0.205, 0);
addCyl(g, 0.048, 0.048, 0.068, 20, M.steelDark, bx, 0.140, 0);
addCyl(g, 0.046, 0.046, 0.056, 20, M.steel, bx, 0.075, 0);
addCyl(g, 0.049, 0.049, 0.006, 20, M.brass, bx, 0.175, 0);
addCyl(g, 0.049, 0.049, 0.006, 20, M.brass, bx, 0.105, 0);
addCyl(g, 0.024, 0.024, 0.212, 16, M.chrome, bx, 0.140, 0);
addBox(g, 0.036, 0.006, 0.008, M.steelDark, bx, 0.246, 0);
addBox(g, 0.075, 0.066, 0.056, M.steelDark, -1.755, 0.140, 0);
addBox(g, 0.32, 0.176, 0.022, M.steel, -1.58, 0.140, -0.057);
addBox(g, 0.32, 0.026, 0.136, M.steel, -1.58, 0.215, 0);
addBox(g, 0.32, 0.026, 0.136, M.steel, -1.58, 0.065, 0);
addBox(g, 0.042, 0.124, 0.136, M.steel, -1.441, 0.140, 0);
addBox(g, 0.044, 0.124, 0.136, M.steel, -1.718, 0.140, 0);
addBox(g, 0.24, 0.016, 0.016, M.steelDark, -1.58, 0.194, 0.060);
addBox(g, 0.24, 0.016, 0.016, M.steelDark, -1.58, 0.086, 0.060);
addCyl(g, 0.015, 0.015, 0.27, 12, M.chrome, -1.59, 0.140, 0, 0, 0, Math.PI / 2);
const springGeo = new THREE.TubeGeometry(new HelixCurve(0.035, 0.19, 8.5, 'x'), 96, 0.007, 8, false);
addM(g, springGeo, M.chrome, -1.58, 0.140, 0);
addCyl(g, 0.042, 0.042, 0.016, 16, M.brass, -1.682, 0.140, 0, 0, 0, Math.PI / 2);
addCyl(g, 0.038, 0.038, 0.014, 16, M.brass, -1.474, 0.140, 0, 0, 0, Math.PI / 2);
addCyl(g, 0.015, 0.015, 0.140, 12, M.brass, -1.441, 0.176, 0, Math.PI / 2, 0, 0);
addCyl(g, 0.015, 0.015, 0.140, 12, M.brass, -1.441, 0.104, 0, Math.PI / 2, 0, 0);
return g;
};
const buildFlex = () => {
const g = new THREE.Group();
const centerPts = [];
centerPts.push([-2.03, -0.015], [-1.42, -0.015]);
for (let i = 1; i <= 14; i++) {
const t = i / 14;
const s = t * t * (3 - 2 * t);
centerPts.push([-1.42 + 0.13 * t, -0.015 + 0.130 * s]);
}
const thick = 0.007, upper = [], lower = [];
for (let i = 0; i < centerPts.length; i++) {
const p0 = centerPts[Math.max(0, i - 1)], p1 = centerPts[Math.min(centerPts.length - 1, i + 1)];
const dx = p1[0] - p0[0], dy = p1[1] - p0[1], len = Math.hypot(dx, dy) || 1;
const nx = -dy / len, ny = dx / len;
upper.push(new THREE.Vector2(centerPts[i][0] + nx * thick / 2, centerPts[i][1] + ny * thick / 2));
lower.push(new THREE.Vector2(centerPts[i][0] - nx * thick / 2, centerPts[i][1] - ny * thick / 2));
}
const ribPoly = lower.slice();
for (let i = upper.length - 1; i >= 0; i--) ribPoly.push(upper[i]);
const ribGeo = extGeo(new THREE.Shape(ribPoly), 0.068, null, 6);
ribGeo.translate(0, 0, -0.034);
addM(g, ribGeo, M.fpc);
const traces = [];
for (let i = 0; i < 6; i++) {
traces.push([-1.66, -0.0108, -0.025 + i * 0.010, 0, 0, 0, 1, 1, 1]);
}
addInst(g, new THREE.BoxGeometry(0.46, 0.002, 0.0045), M.copper, traces);
const jogPts = [];
for (let i = 0; i <= 8; i++) {
const t = i / 8, s = t * t * (3 - 2 * t);
jogPts.push([-1.292 + 0.048 * t, 0.046 * s]);
}
const jUp = [], jDn = [];
for (let i = 0; i < jogPts.length; i++) {
const p0 = jogPts[Math.max(0, i - 1)], p1 = jogPts[Math.min(jogPts.length - 1, i + 1)];
const dx = p1[0] - p0[0], dz = p1[1] - p0[1], len = Math.hypot(dx, dz) || 1;
const nx = -dz / len, nz = dx / len;
jUp.push(new THREE.Vector2(jogPts[i][0] + nx * 0.0035, jogPts[i][1] + nz * 0.0035));
jDn.push(new THREE.Vector2(jogPts[i][0] - nx * 0.0035, jogPts[i][1] - nz * 0.0035));
}
const jPoly = jDn.slice();
for (let i = jUp.length - 1; i >= 0; i--) jPoly.push(jUp[i]);
const jogGeo = extGeo(new THREE.Shape(jPoly), 0.068, null, 6);
jogGeo.rotateX(Math.PI / 2);
jogGeo.translate(0, 0.149, 0);
addM(g, jogGeo, M.fpc);
addBox(g, 0.118, 0.072, 0.008, M.fpc, -1.186, 0.115, 0.046);
addBox(g, 0.098, 0.066, 0.006, M.steel, -1.182, 0.115, 0.053);
addBox(g, 0.066, 0.052, 0.012, M.pogoBody, -1.180, 0.115, 0.036);
const btbPins = [];
for (let i = 0; i < 6; i++) {
btbPins.push([-1.202 + i * 0.0088, 0.138, 0.034, 0, 0, 0, 1, 1, 1]);
btbPins.push([-1.202 + i * 0.0088, 0.092, 0.034, 0, 0, 0, 1, 1, 1]);
}
addInst(g, new THREE.BoxGeometry(0.004, 0.007, 0.011), M.gold, btbPins);
addBox(g, 0.125, 0.006, 0.070, M.steel, -1.975, -0.0215, 0);
addBox(g, 0.092, 0.013, 0.056, M.pogoBody, -1.978, -0.005, 0);
const fPins = [];
for (let i = 0; i < 7; i++) {
fPins.push([-2.012 + i * 0.011, 0.0025, 0.022, 0, 0, 0, 1, 1, 1]);
fPins.push([-2.012 + i * 0.011, 0.0025, -0.022, 0, 0, 0, 1, 1, 1]);
}
addInst(g, new THREE.BoxGeometry(0.005, 0.004, 0.008), M.gold, fPins);
return g;
};
const buildPcb = () => {
const g = new THREE.Group();
const cx = -0.64, cy = 0.112;
const boardGeo = extGeo(rRectShape(1.20, 0.180, 0.014, 0, 0), 0.024, null, 8);
boardGeo.translate(cx, cy, -0.012);
addM(g, boardGeo, M.pcb);
const goldPads = [
[-0.78, 0.193, 0.0126, 0, 0, 0, 1.8, 1.4, 1],
[-0.66, 0.193, 0.0126, 0, 0, 0, 1.8, 1.4, 1],
[-0.14, 0.140, 0.0126, 0, 0, 0, 1.1, 0.9, 1],
[-0.14, 0.122, 0.0126, 0, 0, 0, 1.1, 0.9, 1],
[-0.14, 0.104, 0.0126, 0, 0, 0, 1.1, 0.9, 1],
[-0.14, 0.086, 0.0126, 0, 0, 0, 1.1, 0.9, 1],
[-0.06, 0.140, 0.0126, 0, 0, 0, 1.4, 1.2, 1],
[-0.06, 0.086, 0.0126, 0, 0, 0, 1.4, 1.2, 1]
];
addInst(g, new THREE.BoxGeometry(0.022, 0.012, 0.002), M.gold, goldPads);
addBox(g, 0.078, 0.062, 0.013, M.pogoBody, -1.180, 0.115, 0.0185);
addBox(g, 0.056, 0.042, 0.006, M.gold, -1.180, 0.115, 0.023);
addBox(g, 0.205, 0.112, 0.024, M.icMain, -0.94, 0.112, 0.024);
addBox(g, 0.120, 0.068, 0.006, M.dieCap, -0.94, 0.112, 0.038);
addCyl(g, 0.008, 0.008, 0.003, 10, M.gold, -1.02, 0.154, 0.037, Math.PI / 2, 0, 0);
const fenceS = rRectShape(0.268, 0.148, 0.012, 0, 0);
fenceS.holes.push(rRectPath(0.244, 0.126, 0.008, 0, 0));
const fenceG = extGeo(fenceS, 0.038, null, 6);
addM(g, fenceG, M.steel, -0.94, 0.112, 0.012);
const socPins = [];
for (let i = 0; i < 11; i++) {
const px = -1.03 + i * 0.018;
socPins.push([px, 0.170, 0.016, 0, 0, 0, 1, 1, 1]);
socPins.push([px, 0.054, 0.016, 0, 0, 0, 1, 1, 1]);
}
for (let i = 0; i < 6; i++) {
const py = 0.067 + i * 0.018;
socPins.push([-1.045, py, 0.016, 0, 0, Math.PI / 2, 1, 1, 1]);
socPins.push([-0.835, py, 0.016, 0, 0, Math.PI / 2, 1, 1, 1]);
}
addInst(g, new THREE.BoxGeometry(0.007, 0.010, 0.008), M.chrome, socPins);
const sh1Geo = extGeo(rRectShape(0.31, 0.144, 0.014, 0, 0), 0.052, [0.004, 0.004, 2], 8);
addM(g, sh1Geo, M.steel, -0.605, 0.112, 0.016);
addBox(g, 0.25, 0.100, 0.005, M.chrome, -0.605, 0.112, 0.072);
const shHoles = [];
for (let ix = 0; ix < 5; ix++) {
for (let iy = 0; iy < 2; iy++) {
shHoles.push([-0.685 + ix * 0.040, 0.088 + iy * 0.048, 0.075, Math.PI / 2, 0, 0, 1, 1, 1]);
}
}
addInst(g, new THREE.CylinderGeometry(0.007, 0.007, 0.003, 10), M.steelDark, shHoles);
addBox(g, 0.175, 0.104, 0.024, M.icSub, -0.31, 0.112, 0.024);
addBox(g, 0.145, 0.014, 0.003, M.steelDark, -0.31, 0.148, 0.037);
const memPins = [];
for (let i = 0; i < 9; i++) {
const px = -0.382 + i * 0.018;
memPins.push([px, 0.166, 0.015, 0, 0, 0, 1, 1, 1]);
memPins.push([px, 0.058, 0.015, 0, 0, 0, 1, 1, 1]);
}
addInst(g, new THREE.BoxGeometry(0.007, 0.010, 0.007), M.gold, memPins);
addBox(g, 0.052, 0.036, 0.018, M.ivory, -0.175, 0.165, 0.021);
addBox(g, 0.044, 0.028, 0.005, M.gold, -0.175, 0.165, 0.031);
addBox(g, 0.056, 0.056, 0.032, M.steelDark, -0.175, 0.062, 0.028);
addBox(g, 0.060, 0.016, 0.012, M.chrome, -0.175, 0.062, 0.020);
const sh2Geo = extGeo(rRectShape(0.41, 0.136, 0.014, 0, 0), 0.044, [0.004, 0.004, 2], 8);
addM(g, sh2Geo, M.steel, -0.74, 0.112, -0.060);
addBox(g, 0.34, 0.092, 0.004, M.chrome, -0.74, 0.112, -0.065);
addBox(g, 0.145, 0.098, 0.022, M.icMain, -0.36, 0.112, -0.023);
addBox(g, 0.105, 0.088, 0.020, M.icSub, -0.16, 0.112, -0.022);
addBox(g, 0.068, 0.064, 0.028, M.steelDark, -1.11, 0.112, -0.026);
addBox(g, 0.052, 0.044, 0.018, M.icSub, -1.02, 0.154, -0.021);
const caps = [], ress = [], vias = [];
const capCoords = [
[-1.12, 0.172, 1], [-1.08, 0.172, 1], [-1.12, 0.050, 1], [-1.08, 0.050, 1],
[-0.80, 0.166, 1], [-0.80, 0.132, 1], [-0.80, 0.092, 1], [-0.80, 0.058, 1],
[-0.43, 0.166, 1], [-0.43, 0.132, 1], [-0.43, 0.092, 1], [-0.43, 0.058, 1],
[-0.21, 0.112, 1], [-0.10, 0.168, 1], [-0.10, 0.054, 1],
[-1.18, 0.168, -1], [-1.18, 0.054, -1], [-1.02, 0.066, -1], [-0.48, 0.168, -1],
[-0.48, 0.054, -1], [-0.25, 0.164, -1], [-0.25, 0.060, -1], [-0.08, 0.164, -1], [-0.08, 0.060, -1]
];
for (const [x, y, s] of capCoords) {
caps.push([x, y, s * 0.019, 0, 0, 0, 1, 1, 1]);
}
const resCoords = [
[-1.14, 0.112, 1], [-1.06, 0.112, 1], [-0.80, 0.112, 1], [-0.43, 0.112, 1],
[-0.21, 0.140, 1], [-0.21, 0.084, 1], [-0.10, 0.112, 1],
[-1.02, 0.108, -1], [-0.48, 0.112, -1], [-0.25, 0.112, -1], [-0.08, 0.112, -1], [-0.08, 0.138, -1]
];
for (const [x, y, s] of resCoords) ress.push([x, y, s * 0.017, 0, 0, Math.PI / 2, 1, 1, 1]);
for (let i = 0; i < 18; i++) {
const vx = -1.18 + i * 0.065;
vias.push([vx, 0.191, 0, Math.PI / 2, 0, 0, 1, 1, 1]);
vias.push([vx, 0.033, 0, Math.PI / 2, 0, 0, 1, 1, 1]);
}
addInst(g, new THREE.BoxGeometry(0.024, 0.013, 0.013), M.mlcc, caps);
addInst(g, new THREE.BoxGeometry(0.020, 0.010, 0.009), M.res, ress);
addInst(g, new THREE.CylinderGeometry(0.006, 0.006, 0.026, 8), M.gold, vias);
addBox(g, 1.06, 0.005, 0.002, M.copper, -0.64, 0.038, 0.0128);
addBox(g, 1.06, 0.005, 0.002, M.copper, -0.64, 0.184, -0.0128);
return g;
};
const buildAntenna = () => {
const g = new THREE.Group();
const radShape = new THREE.Shape([
new THREE.Vector2(-0.88, -0.044), new THREE.Vector2(-0.14, -0.044),
new THREE.Vector2(-0.14, 0.044), new THREE.Vector2(-0.34, 0.044),
new THREE.Vector2(-0.34, 0.012), new THREE.Vector2(-0.22, 0.012),
new THREE.Vector2(-0.22, -0.014), new THREE.Vector2(-0.56, -0.014),
new THREE.Vector2(-0.56, 0.044), new THREE.Vector2(-0.88, 0.044)
]);
const radGeo = extGeo(radShape, 0.008, null, 4);
radGeo.rotateX(Math.PI / 2);
radGeo.translate(0, 0.264, 0);
addM(g, radGeo, M.bronze);
addBox(g, 0.44, 0.028, 0.008, M.bronze, -0.36, 0.246, 0.040);
addBox(g, 0.28, 0.022, 0.008, M.bronze, -0.74, 0.249, -0.040);
for (const fx of [-0.78, -0.66]) {
const legPts = [
new THREE.Vector3(fx, 0.260, -0.022),
new THREE.Vector3(fx, 0.244, 0.014),
new THREE.Vector3(fx, 0.224, -0.012),
new THREE.Vector3(fx, 0.208, 0.004),
new THREE.Vector3(fx, 0.212, 0.018)
];
const legGeo = new THREE.TubeGeometry(new ArcLeadCurve(legPts), 24, 0.0055, 8, false);
addM(g, legGeo, M.gold);
addBox(g, 0.024, 0.005, 0.018, M.gold, fx, 0.207, 0.004);
}
for (const cx of [-0.82, -0.50, -0.20]) {
addBox(g, 0.032, 0.014, 0.102, M.ivory, cx, 0.252, 0);
addCyl(g, 0.007, 0.007, 0.018, 10, M.ivory, cx, 0.260, 0.036);
addCyl(g, 0.007, 0.007, 0.018, 10, M.ivory, cx, 0.260, -0.036);
}
return g;
};
const buildMic = (cx) => {
const g = new THREE.Group();
addBox(g, 0.118, 0.009, 0.088, M.pcb, cx, 0.0105, 0);
const mPads = [];
for (let i = 0; i < 4; i++) mPads.push([cx - 0.036 + i * 0.024, 0.0155, 0.028, 0, 0, 0, 1, 1, 1]);
addInst(g, new THREE.BoxGeometry(0.014, 0.002, 0.016), M.gold, mPads);
const canGeo = extGeo(rRectShape(0.098, 0.068, 0.010, 0, 0), 0.028, [0.002, 0.002, 2], 6);
canGeo.rotateX(Math.PI / 2);
addM(g, canGeo, M.brass, cx, 0.004, 0);
const bootShape = rRectShape(0.092, 0.072, 0.018, 0, 0);
bootShape.holes.push(rRectPath(0.048, 0.044, 0.018, 0, 0));
const bootGeo = extGeo(bootShape, 0.022, null, 8);
bootGeo.rotateX(Math.PI / 2);
addM(g, bootGeo, M.gasket, cx, -0.022, 0);
const ringProf = [
new THREE.Vector2(0.024, 0), new THREE.Vector2(0.036, 0),
new THREE.Vector2(0.036, 0.008), new THREE.Vector2(0.024, 0.008), new THREE.Vector2(0.024, 0)
];
addM(g, new THREE.LatheGeometry(ringProf, 24), M.steel, cx, -0.052, 0);
const wires = [];
for (let i = -3; i <= 3; i++) {
const off = i * 0.0068, len = Math.sqrt(Math.max(0.0001, 0.025 * 0.025 - off * off)) * 2;
wires.push([cx, -0.048, off, 0, 0, 0, len / 0.05, 1, 1]);
wires.push([cx + off, -0.048, 0, 0, Math.PI / 2, 0, len / 0.05, 1, 1]);
}
addInst(g, new THREE.BoxGeometry(0.050, 0.0022, 0.0022), M.meshWire, wires);
return g;
};
const buildSpeakerChamber = () => {
const g = new THREE.Group();
const cx = 0.32, cy = 0.107;
const backGeo = extGeo(rRectShape(0.55, 0.304, 0.046, 0, 0), 0.016, [0.003, 0.003, 2], 10);
addM(g, backGeo, M.chamber, cx, cy, -0.101);
const wallS = rRectShape(0.55, 0.304, 0.046, 0, 0);
wallS.holes.push(rRectPath(0.49, 0.244, 0.034, 0, 0));
const wallGeo = extGeo(wallS, 0.094, null, 10);
addM(g, wallGeo, M.chamber, cx, cy, -0.088);
addBox(g, 0.018, 0.145, 0.078, M.chamber, 0.14, 0.165, -0.048, 0, 0, -0.26);
addBox(g, 0.018, 0.130, 0.078, M.chamber, 0.49, 0.060, -0.048, 0, 0, 0.22);
addBox(g, 0.180, 0.016, 0.068, M.chamber, 0.32, 0.014, -0.052);
addBox(g, 0.25, 0.022, 0.060, M.steelDark, 0.30, -0.038, -0.034);
const damps = [];
for (let i = 0; i < 9; i++) damps.push([0.192 + i * 0.027, -0.049, -0.034, 0, 0, 0, 1, 1, 1]);
addInst(g, new THREE.BoxGeometry(0.007, 0.004, 0.046), M.meshWire, damps);
addBox(g, 0.115, 0.024, 0.048, M.steelDark, 0.41, 0.252, -0.036);
const vBars = [];
for (let i = 0; i < 4; i++) vBars.push([0.368 + i * 0.028, 0.264, -0.036, 0, 0, 0, 1, 1, 1]);
addInst(g, new THREE.BoxGeometry(0.007, 0.004, 0.036), M.meshWire, vBars);
const gaskS = rRectShape(0.41, 0.208, 0.078, 0, 0);
gaskS.holes.push(rRectPath(0.36, 0.158, 0.058, 0, 0));
addM(g, extGeo(gaskS, 0.007, null, 10), M.gasket, cx, 0.112, 0.006);
return g;
};
const buildSpeakerDriver = () => {
const g = new THREE.Group();
const cx = 0.32, cy = 0.112;
const baskS = rRectShape(0.40, 0.200, 0.076, 0, 0);
baskS.holes.push(rRectPath(0.354, 0.154, 0.056, 0, 0));
addM(g, extGeo(baskS, 0.062, [0.003, 0.003, 2], 12), M.steel, cx, cy, 0.026);
for (const [dx, dy] of [[-0.18, 0.088], [0.18, 0.088], [-0.18, -0.088], [0.18, -0.088]]) {
addBox(g, 0.042, 0.028, 0.016, M.steel, cx + dx, cy + dy, 0.036);
}
const surrS = rRectShape(0.352, 0.152, 0.055, 0, 0);
surrS.holes.push(rRectPath(0.280, 0.094, 0.034, 0, 0));
addM(g, extGeo(surrS, 0.010, [0.004, 0.004, 3], 12), M.gasket, cx, cy, 0.022);
const domeGeo = extGeo(rRectShape(0.278, 0.092, 0.034, 0, 0), 0.014, [0.006, 0.008, 3], 12);
addM(g, domeGeo, M.diaphragm, cx, cy, 0.028);
const ribs = [];
for (let i = -2; i <= 2; i++) ribs.push([cx + i * 0.048, cy, 0.022, 0, 0, 0, 1, 1, 1]);
addInst(g, new THREE.BoxGeometry(0.007, 0.072, 0.004), M.chrome, ribs);
const coilS = rRectShape(0.296, 0.112, 0.040, 0, 0);
coilS.holes.push(rRectPath(0.258, 0.076, 0.026, 0, 0));
addM(g, extGeo(coilS, 0.024, null, 12), M.copper, cx, cy, 0.046);
addM(g, extGeo(rRectShape(0.244, 0.068, 0.022, 0, 0), 0.024, null, 10), M.chrome, cx, cy, 0.064);
addM(g, extGeo(rRectShape(0.368, 0.168, 0.062, 0, 0), 0.014, [0.004, 0.004, 2], 12), M.steelDark, cx, cy, 0.086);
const yVents = [];
for (let i = -2; i <= 2; i++) yVents.push([cx + i * 0.052, cy, 0.1045, 0, 0, 0, 1, 1, 1]);
addInst(g, new THREE.BoxGeometry(0.022, 0.056, 0.003), M.steel, yVents);
addBox(g, 0.036, 0.020, 0.014, M.gold, 0.102, cy + 0.028, 0.056);
addBox(g, 0.036, 0.020, 0.014, M.gold, 0.102, cy - 0.028, 0.056);
return g;
};
const buildBattery = () => {
const g = new THREE.Group();
const arm = new THREE.Group();
arm.position.set(X1, Y1, 0);
arm.rotation.z = -TH;
g.add(arm);
const crossS = rRectShape(0.144, 0.176, 0.032, 0, 0);
const bodyGeo = extGeo(crossS, 0.80, [0.010, 0.006, 3], 10);
bodyGeo.rotateY(Math.PI / 2);
bodyGeo.translate(0.08, 0, 0);
addM(arm, bodyGeo, M.steel);
const collarS = rRectShape(0.150, 0.182, 0.034, 0, 0);
collarS.holes.push(rRectPath(0.136, 0.168, 0.028, 0, 0));
const colGeo = extGeo(collarS, 0.018, null, 10);
colGeo.rotateY(Math.PI / 2);
addM(arm, colGeo, M.chrome, 0.095, 0, 0);
addM(arm, colGeo.clone(), M.chrome, 0.865, 0, 0);
addBox(arm, 0.34, 0.014, 0.004, M.steelDark, 0.48, 0, 0.073);
addBox(arm, 0.34, 0.014, 0.004, M.steelDark, 0.48, 0, -0.073);
const wrapS = rRectShape(0.148, 0.180, 0.033, 0, 0);
wrapS.holes.push(rRectPath(0.140, 0.172, 0.030, 0, 0));
const band1 = extGeo(wrapS, 0.18, null, 10);
band1.rotateY(Math.PI / 2);
addM(arm, band1, M.batTape, 0.22, 0, 0);
const band2 = extGeo(wrapS, 0.14, null, 10);
band2.rotateY(Math.PI / 2);
addM(arm, band2, M.batTape, 0.64, 0, 0);
const kapton = extGeo(wrapS, 0.048, null, 10);
kapton.rotateY(Math.PI / 2);
addM(arm, kapton, M.fpc, 0.068, 0, 0);
addBox(arm, 0.024, 0.132, 0.098, M.pcb, 0.056, 0, 0);
addBox(arm, 0.014, 0.052, 0.042, M.icMain, 0.040, 0.012, 0);
addBox(arm, 0.026, 0.024, 0.052, M.chrome, 0.064, 0.046, 0);
addBox(arm, 0.026, 0.024, 0.052, M.chrome, 0.064, -0.046, 0);
const leadPts = [
new THREE.Vector3(0.048, -0.032, 0.018),
new THREE.Vector3(0.024, -0.046, 0.034),
new THREE.Vector3(0.008, -0.026, 0.038)
];
addM(arm, new THREE.TubeGeometry(new ArcLeadCurve(leadPts), 16, 0.006, 8, false), M.fpc);
addBox(arm, 0.018, 0.026, 0.014, M.gold, 0.006, -0.022, 0.038);
addCyl(arm, 0.042, 0.042, 0.012, 16, M.ivory, 0.892, 0, 0, 0, 0, Math.PI / 2);
addCyl(arm, 0.022, 0.022, 0.016, 16, M.gold, 0.896, 0, 0, 0, 0, Math.PI / 2);
return g;
};
const buildPogo = () => {
const g = new THREE.Group();
const arm = new THREE.Group();
arm.position.set(X1, Y1, 0);
arm.rotation.z = -TH;
g.add(arm);
const carGeo = extGeo(rRectShape(0.188, 0.136, 0.018, 0, 0), 0.104, [0.004, 0.004, 2], 8);
carGeo.translate(1.050, -0.038, -0.052);
addM(arm, carGeo, M.pogoBody);
addBox(arm, 0.120, 0.044, 0.126, M.pogoBody, 1.050, -0.014, 0);
const pinProf = [
new THREE.Vector2(0.001, -0.138),
new THREE.Vector2(0.011, -0.136),
new THREE.Vector2(0.015, -0.130),
new THREE.Vector2(0.015, -0.112),
new THREE.Vector2(0.021, -0.110),
new THREE.Vector2(0.021, -0.096),
new THREE.Vector2(0.017, -0.094),
new THREE.Vector2(0.017, 0.028),
new THREE.Vector2(0.022, 0.030),
new THREE.Vector2(0.022, 0.038),
new THREE.Vector2(0.011, 0.040),
new THREE.Vector2(0.011, 0.052),
new THREE.Vector2(0.001, 0.052)
];
const pinGeo = new THREE.LatheGeometry(pinProf, 20);
const pSpringGeo = new THREE.TubeGeometry(new HelixCurve(0.019, 0.048, 5, 'y'), 48, 0.0028, 6, false);
for (let i = 0; i < 3; i++) {
const ps = 1.00 + i * 0.050;
addM(arm, pinGeo, M.gold, ps, 0, 0);
addM(arm, pSpringGeo, M.chrome, ps, -0.048, 0.036);
addCyl(arm, 0.023, 0.023, 0.014, 16, M.steelDark, ps, -0.108, 0);
}
for (const ms of [0.968, 1.132]) {
addCyl(arm, 0.015, 0.015, 0.034, 14, M.chrome, ms, -0.120, 0);
}
addBox(arm, 0.168, 0.013, 0.088, M.pcb, 1.050, 0.0405, 0);
addBox(arm, 0.032, 0.010, 0.024, M.icSub, 1.050, 0.051, 0.024);
addBox(arm, 0.125, 0.003, 0.006, M.copper, 1.050, 0.048, -0.024);
addBox(arm, 0.020, 0.004, 0.022, M.gold, 0.978, 0.048, 0.020);
addBox(arm, 0.020, 0.004, 0.022, M.gold, 0.978, 0.048, -0.020);
return g;
};
return [
{ id: 'shell', obj: buildShell(1), ex: [0, 0, 1.0] },
{ id: 'shell', obj: buildShell(-1), ex: [0, 0, -1.0] },
{ id: 'touch', obj: buildTouch(), ex: [0, 0.08, 1.68] },
{ id: 'hinge', obj: buildHinge(), ex: [-1.08, 0.14, 0] },
{ id: 'flex', obj: buildFlex(), ex: [-0.78, -0.78, 0.18] },
{ id: 'pcb', obj: buildPcb(), ex: [-0.08, 0.06, 0] },
{ id: 'antenna', obj: buildAntenna(), ex: [-0.08, 0.92, 0.06] },
{ id: 'mic', obj: buildMic(-1.12), ex: [-0.22, -0.96, -0.14] },
{ id: 'mic', obj: buildMic(-0.16), ex: [0, -0.96, 0.14] },
{ id: 'speaker', obj: buildSpeakerChamber(), ex: [0.16, -0.68, -0.34] },
{ id: 'speaker', obj: buildSpeakerDriver(), ex: [0.16, 0.56, 0.36] },
{ id: 'battery', obj: buildBattery(), ex: [0.56, 0.56, -0.04] },
{ id: 'pogo', obj: buildPogo(), ex: [0.92, -0.66, 0.04] }
];
};
