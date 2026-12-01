window.GEMINI_MODELS = window.GEMINI_MODELS || {};
window.GEMINI_MODELS.glasses = function (THREE) {
const parts = [];
const mat = (color, roughness, metalness, extra) =>
new THREE.MeshStandardMaterial(Object.assign({ color, roughness, metalness }, extra || {}));
const M = {
frame: mat(0x6c7584, 0.42, 0.28),
frameAccent: mat(0xbec6d2, 0.28, 0.72),
templeTip: mat(0x8e98a6, 0.72, 0.06),
metal: mat(0xc6ced8, 0.26, 0.78),
darkMetal: mat(0x7c8694, 0.34, 0.68),
engineBody: mat(0xa2acb9, 0.3, 0.72),
copper: mat(0xd4883e, 0.36, 0.52),
gold: mat(0xdeb354, 0.28, 0.84),
pcb: mat(0x328264, 0.46, 0.14),
ic: mat(0x525b6a, 0.42, 0.2),
smd: mat(0x9ca4b0, 0.38, 0.45),
battery: mat(0xcbd3dd, 0.3, 0.68),
kapton: mat(0xdca23a, 0.34, 0.18),
speaker: mat(0x667488, 0.44, 0.32),
lensGlass: mat(0xd8ecf8, 0.07, 0.1, { transparent: true, opacity: 0.34, depthWrite: false }),
waveguide: mat(0xbae0f4, 0.08, 0.12, { transparent: true, opacity: 0.4, depthWrite: false }),
gratingIn: mat(0x6cc4ee, 0.16, 0.22, {
transparent: true, opacity: 0.72, emissive: 0x3b9ec9, emissiveIntensity: 0.22, depthWrite: false
}),
gratingOut: mat(0x88d6f8, 0.14, 0.18, {
transparent: true, opacity: 0.58, emissive: 0x4aaed8, emissiveIntensity: 0.18, depthWrite: false
}),
gratingZone: mat(0xa6dff8, 0.18, 0.15, { transparent: true, opacity: 0.42, depthWrite: false }),
prism: mat(0x9abce8, 0.08, 0.18, { transparent: true, opacity: 0.66 }),
camGlass: mat(0x5a7fb8, 0.08, 0.25, { transparent: true, opacity: 0.78 }),
silicone: mat(0xeaf0f6, 0.36, 0.02, { transparent: true, opacity: 0.82 }),
port: mat(0x4a5360, 0.55, 0.22)
};
const addM = (g, geo, m, x, y, z, rx, ry, rz) => {
const mesh = new THREE.Mesh(geo, m);
mesh.position.set(x || 0, y || 0, z || 0);
if (rx || ry || rz) mesh.rotation.set(rx || 0, ry || 0, rz || 0);
g.add(mesh);
return mesh;
};
const addInst = (g, geo, m, transforms) => {
const inst = new THREE.InstancedMesh(geo, m, transforms.length);
const dummy = new THREE.Object3D();
for (let i = 0; i < transforms.length; i++) {
const t = transforms[i];
dummy.position.set(t[0] || 0, t[1] || 0, t[2] || 0);
dummy.rotation.set(t[3] || 0, t[4] || 0, t[5] || 0);
dummy.scale.set(t[6] || 1, t[7] || 1, t[8] || 1);
dummy.updateMatrix();
inst.setMatrixAt(i, dummy.matrix);
}
inst.instanceMatrix.needsUpdate = true;
g.add(inst);
return inst;
};
function makeLensContour(isPath, cx, cy, s, shrink) {
const k = shrink || 0;
const hw = 0.615 - k;
const ht = 0.47 - k;
const hb = 0.47 - k;
const p = isPath ? new THREE.Path() : new THREE.Shape();
const xOut = cx + s * hw;
const xIn = cx - s * hw;
const yTop = cy + ht;
const yBot = cy - hb;
const pts = [
[xIn + s * 0.16, yTop],
[xOut - s * 0.14, yTop + 0.015],
[xOut, yTop - 0.14],
[xOut - s * 0.03, yBot + 0.22],
[xOut - s * 0.2, yBot],
[xIn + s * 0.22, yBot + 0.02],
[xIn + s * 0.03, yBot + 0.22],
[xIn, yTop - 0.16]
];
if (s < 0) pts.reverse();
const n = pts.length;
const mid = (a, b) => [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5];
const start = mid(pts[n - 1], pts[0]);
p.moveTo(start[0], start[1]);
for (let i = 0; i < n; i++) {
const cur = pts[i];
const nxt = pts[(i + 1) % n];
const m = mid(cur, nxt);
p.quadraticCurveTo(cur[0], cur[1], m[0], m[1]);
}
p.closePath();
return p;
}
function roundedRect(w, h, r) {
const s = new THREE.Shape();
const hw = w * 0.5, hh = h * 0.5;
s.moveTo(-hw + r, -hh);
s.lineTo(hw - r, -hh);
s.quadraticCurveTo(hw, -hh, hw, -hh + r);
s.lineTo(hw, hh - r);
s.quadraticCurveTo(hw, hh, hw - r, hh);
s.lineTo(-hw + r, hh);
s.quadraticCurveTo(-hw, hh, -hw, hh - r);
s.lineTo(-hw, -hh + r);
s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
return s;
}
class RibbonCurve extends THREE.Curve {
constructor(pts) {
super();
this.cat = new THREE.CatmullRomCurve3(pts);
}
getPoint(t, target) {
return this.cat.getPoint(t, target || new THREE.Vector3());
}
}
const LX = 0.86;
const LY = 0.08;
const FRONT_Z = 1.68;
function buildFront() {
const g = new THREE.Group();
const s = new THREE.Shape();
s.moveTo(0, 0.34);
s.bezierCurveTo(0.14, 0.34, 0.22, 0.52, 0.42, 0.62);
s.bezierCurveTo(0.78, 0.69, 1.24, 0.68, 1.58, 0.62);
s.bezierCurveTo(1.74, 0.59, 1.83, 0.5, 1.83, 0.36);
s.lineTo(1.83, 0.14);
s.bezierCurveTo(1.83, 0.06, 1.72, 0.04, 1.62, 0.02);
s.bezierCurveTo(1.56, -0.22, 1.44, -0.48, 1.12, -0.5);
s.bezierCurveTo(0.76, -0.52, 0.42, -0.46, 0.28, -0.26);
s.bezierCurveTo(0.18, -0.1, 0.16, 0.16, 0, 0.16);
s.bezierCurveTo(-0.16, 0.16, -0.18, -0.1, -0.28, -0.26);
s.bezierCurveTo(-0.42, -0.46, -0.76, -0.52, -1.12, -0.5);
s.bezierCurveTo(-1.44, -0.48, -1.56, -0.22, -1.62, 0.02);
s.bezierCurveTo(-1.72, 0.04, -1.83, 0.06, -1.83, 0.14);
s.lineTo(-1.83, 0.36);
s.bezierCurveTo(-1.83, 0.5, -1.74, 0.59, -1.58, 0.62);
s.bezierCurveTo(-1.24, 0.68, -0.78, 0.69, -0.42, 0.62);
s.bezierCurveTo(-0.22, 0.52, -0.14, 0.34, 0, 0.34);
s.holes.push(makeLensContour(true, LX, LY, 1, 0));
s.holes.push(makeLensContour(true, -LX, LY, -1, 0));
const camHole = new THREE.Path();
camHole.absarc(1.62, 0.45, 0.095, 0, Math.PI * 2, true);
s.holes.push(camHole);
const frameGeo = new THREE.ExtrudeGeometry(s, {
depth: 0.12, bevelEnabled: true, bevelThickness: 0.022, bevelSize: 0.018, bevelSegments: 3, curveSegments: 24
});
addM(g, frameGeo, M.frame, 0, 0, FRONT_Z - 0.06);
const browPts = [
new THREE.Vector3(-1.54, 0.635, FRONT_Z + 0.072),
new THREE.Vector3(-0.86, 0.675, FRONT_Z + 0.078),
new THREE.Vector3(-0.26, 0.56, FRONT_Z + 0.072),
new THREE.Vector3(0, 0.355, FRONT_Z + 0.07),
new THREE.Vector3(0.26, 0.56, FRONT_Z + 0.072),
new THREE.Vector3(0.86, 0.675, FRONT_Z + 0.078),
new THREE.Vector3(1.54, 0.635, FRONT_Z + 0.072)
];
const browGeo = new THREE.TubeGeometry(new RibbonCurve(browPts), 40, 0.016, 8, false);
addM(g, browGeo, M.frameAccent, 0, 0, 0);
addM(g, new THREE.BoxGeometry(0.46, 0.055, 0.018), M.metal, 0, 0.27, FRONT_Z - 0.088);
for (const side of [-1, 1]) {
addM(g, new THREE.BoxGeometry(0.045, 0.34, 0.25), M.frame, side * 1.81, 0.25, 1.505);
addM(g, new THREE.BoxGeometry(0.27, 0.04, 0.24), M.frame, side * 1.69, 0.405, 1.505);
addM(g, new THREE.BoxGeometry(0.27, 0.04, 0.24), M.frame, side * 1.69, 0.095, 1.505);
addM(g, new THREE.BoxGeometry(0.015, 0.28, 0.16), M.frameAccent, side * 1.835, 0.25, 1.55);
addM(g, new THREE.BoxGeometry(0.09, 0.18, 0.04), M.darkMetal, side * 1.74, 0.25, 1.38);
if (side === -1) {
addM(g, new THREE.CylinderGeometry(0.052, 0.052, 0.02, 18), M.darkMetal, -1.62, 0.45, FRONT_Z + 0.072, Math.PI / 2);
addM(g, new THREE.CylinderGeometry(0.032, 0.032, 0.024, 18), M.port, -1.62, 0.45, FRONT_Z + 0.074, Math.PI / 2);
}
}
const screwGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.02, 10);
const screws = [];
for (const side of [-1, 1]) {
screws.push([side * 1.69, 0.415, 1.44, 0, 0, 0]);
screws.push([side * 1.69, 0.085, 1.44, 0, 0, 0]);
screws.push([side * 0.22, 0.27, FRONT_Z - 0.095, Math.PI / 2, 0, 0]);
}
addInst(g, screwGeo, M.metal, screws);
return g;
}
function buildLens(side) {
const g = new THREE.Group();
const cx = side * LX;
const contour = makeLensContour(false, cx, LY, side, 0.008);
const outerGeo = new THREE.ExtrudeGeometry(contour, {
depth: 0.018, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.004, bevelSegments: 2, curveSegments: 22
});
addM(g, outerGeo, M.lensGlass, 0, 0, FRONT_Z + 0.02);
const wgGeo = new THREE.ExtrudeGeometry(contour, {
depth: 0.022, bevelEnabled: false, curveSegments: 22
});
addM(g, wgGeo, M.waveguide, 0, 0, FRONT_Z - 0.01);
const innerGeo = new THREE.ExtrudeGeometry(contour, {
depth: 0.016, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 22
});
addM(g, innerGeo, M.lensGlass, 0, 0, FRONT_Z - 0.036);
const inX = cx + side * 0.43;
const inY = LY + 0.16;
const inShape = roundedRect(0.17, 0.16, 0.028);
addM(g, new THREE.ShapeGeometry(inShape), M.gratingIn, inX, inY, FRONT_Z + 0.002);
const barGeo = new THREE.BoxGeometry(0.007, 0.12, 0.004);
const inBars = [];
for (let i = -4; i <= 4; i++) {
inBars.push([inX + i * 0.016, inY, FRONT_Z + 0.004, 0, 0, side * 0.25]);
}
addInst(g, barGeo, M.gratingIn, inBars);
const expShape = new THREE.Shape();
expShape.moveTo(cx + side * 0.34, LY + 0.23);
expShape.lineTo(cx + side * 0.08, LY + 0.28);
expShape.lineTo(cx + side * 0.08, LY + 0.06);
expShape.lineTo(cx + side * 0.34, LY + 0.09);
expShape.closePath();
addM(g, new THREE.ShapeGeometry(expShape), M.gratingZone, 0, 0, FRONT_Z + 0.001);
const outX = cx - side * 0.03;
const outY = LY + 0.02;
const outShape = roundedRect(0.56, 0.4, 0.08);
addM(g, new THREE.ShapeGeometry(outShape), M.gratingOut, outX, outY, FRONT_Z + 0.002);
const outBarGeo = new THREE.BoxGeometry(0.46, 0.006, 0.004);
const outBars = [];
for (let i = -5; i <= 5; i++) {
outBars.push([outX, outY + i * 0.03, FRONT_Z + 0.004, 0, 0, 0]);
}
addInst(g, outBarGeo, M.gratingOut, outBars);
return g;
}
function buildEngine(side) {
const g = new THREE.Group();
const ex = side * 1.66;
const ey = 0.25;
const ez = 1.51;
addM(g, new THREE.BoxGeometry(0.16, 0.19, 0.16), M.engineBody, ex, ey, ez);
addM(g, new THREE.BoxGeometry(0.11, 0.11, 0.022), M.copper, ex + side * 0.01, ey, ez - 0.09);
addM(g, new THREE.BoxGeometry(0.075, 0.075, 0.014), M.ic, ex + side * 0.01, ey, ez - 0.076);
const finGeo = new THREE.BoxGeometry(0.012, 0.15, 0.03);
const fins = [];
for (let i = -2; i <= 2; i++) {
fins.push([ex + i * 0.028, ey, ez - 0.112, 0, 0, 0]);
}
addInst(g, finGeo, M.metal, fins);
const lathePts = [
new THREE.Vector2(0.058, 0),
new THREE.Vector2(0.058, 0.045),
new THREE.Vector2(0.048, 0.055),
new THREE.Vector2(0.048, 0.095),
new THREE.Vector2(0.042, 0.1)
];
const barrelGeo = new THREE.LatheGeometry(lathePts, 20);
const barrel = addM(g, barrelGeo, M.darkMetal, ex - side * 0.07, ey, ez + 0.03, 0, 0, side * Math.PI / 2);
barrel.rotation.y = side * -0.45;
addM(g, new THREE.SphereGeometry(0.04, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.45),
M.prism, ex - side * 0.13, ey, ez + 0.075, Math.PI / 2, 0, side * 0.45);
addM(g, new THREE.BoxGeometry(0.075, 0.09, 0.075), M.prism, ex - side * 0.04, ey, ez + 0.075, 0, side * 0.35, 0);
const tailPts = [
new THREE.Vector3(ex + side * 0.04, ey - 0.04, ez - 0.08),
new THREE.Vector3(ex + side * 0.07, ey - 0.04, ez - 0.12),
new THREE.Vector3(ex + side * 0.08, ey - 0.02, ez - 0.15)
];
addM(g, new THREE.TubeGeometry(new RibbonCurve(tailPts), 12, 0.012, 6, false), M.copper, 0, 0, 0);
addM(g, new THREE.BoxGeometry(0.025, 0.045, 0.014), M.gold, ex + side * 0.08, ey - 0.02, ez - 0.155);
return g;
}
function buildCamera() {
const g = new THREE.Group();
const cx = 1.62, cy = 0.45, cz = FRONT_Z;
const pts = [
new THREE.Vector2(0.086, 0),
new THREE.Vector2(0.086, 0.055),
new THREE.Vector2(0.074, 0.062),
new THREE.Vector2(0.074, 0.092),
new THREE.Vector2(0.056, 0.096),
new THREE.Vector2(0.056, 0.072)
];
addM(g, new THREE.LatheGeometry(pts, 24), M.metal, cx, cy, cz - 0.01, Math.PI / 2, 0, 0);
addM(g, new THREE.TorusGeometry(0.054, 0.008, 10, 24), M.port, cx, cy, cz + 0.082);
addM(g, new THREE.SphereGeometry(0.052, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.45),
M.camGlass, cx, cy, cz + 0.048, Math.PI / 2, 0, 0);
addM(g, new THREE.CylinderGeometry(0.036, 0.036, 0.014, 18), M.prism, cx, cy, cz + 0.025, Math.PI / 2);
addM(g, new THREE.BoxGeometry(0.145, 0.145, 0.042), M.darkMetal, cx, cy, cz - 0.032);
addM(g, new THREE.BoxGeometry(0.11, 0.11, 0.012), M.pcb, cx, cy, cz - 0.058);
addM(g, new THREE.BoxGeometry(0.058, 0.058, 0.01), M.gold, cx, cy, cz - 0.052);
addM(g, new THREE.BoxGeometry(0.19, 0.036, 0.014), M.metal, cx, cy, cz - 0.02);
const fpcPts = [
new THREE.Vector3(cx, cy - 0.07, cz - 0.056),
new THREE.Vector3(cx + 0.04, cy - 0.13, cz - 0.08),
new THREE.Vector3(cx + 0.08, cy - 0.18, cz - 0.14)
];
addM(g, new THREE.TubeGeometry(new RibbonCurve(fpcPts), 14, 0.012, 6, false), M.copper, 0, 0, 0);
return g;
}
function buildNose() {
const g = new THREE.Group();
addM(g, new THREE.BoxGeometry(0.28, 0.042, 0.032), M.metal, 0, 0.145, FRONT_Z - 0.09);
for (const side of [-1, 1]) {
addM(g, new THREE.CylinderGeometry(0.014, 0.014, 0.024, 10), M.darkMetal, side * 0.09, 0.145, FRONT_Z - 0.104, Math.PI / 2);
const armPts = [
new THREE.Vector3(side * 0.11, 0.135, FRONT_Z - 0.095),
new THREE.Vector3(side * 0.16, 0.05, FRONT_Z - 0.14),
new THREE.Vector3(side * 0.22, -0.06, FRONT_Z - 0.18),
new THREE.Vector3(side * 0.21, -0.14, FRONT_Z - 0.16)
];
addM(g, new THREE.TubeGeometry(new RibbonCurve(armPts), 20, 0.014, 10, false), M.metal, 0, 0, 0);
const pad = new THREE.Shape();
pad.moveTo(0, 0.13);
pad.bezierCurveTo(0.065, 0.12, 0.075, -0.02, 0.055, -0.11);
pad.bezierCurveTo(0.035, -0.15, -0.035, -0.15, -0.055, -0.11);
pad.bezierCurveTo(-0.075, -0.02, -0.065, 0.12, 0, 0.13);
const padGeo = new THREE.ExtrudeGeometry(pad, {
depth: 0.024, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 3, curveSegments: 16
});
const padMesh = addM(g, padGeo, M.silicone, side * 0.215, -0.14, FRONT_Z - 0.155, 0.16, side * -1.12, side * 0.18);
const clip = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.075, 0.012), M.metal);
clip.position.set(0, 0, 0.008);
padMesh.add(clip);
}
return g;
}
function buildHinge(side) {
const g = new THREE.Group();
const hx = side * 1.74;
const hy = 0.25;
const hz = 1.31;
const knGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.034, 18);
for (let i = -2; i <= 2; i++) {
const y = hy + i * 0.038;
const isFront = i % 2 === 0;
addM(g, knGeo, isFront ? M.metal : M.darkMetal, hx, y, hz);
addM(g, new THREE.BoxGeometry(0.052, 0.03, 0.075), isFront ? M.metal : M.darkMetal,
hx, y, hz + (isFront ? 0.045 : -0.045));
}
addM(g, new THREE.CylinderGeometry(0.016, 0.016, 0.22, 14), M.gold, hx, hy, hz);
addM(g, new THREE.CylinderGeometry(0.026, 0.026, 0.014, 6), M.metal, hx, hy + 0.112, hz);
addM(g, new THREE.CylinderGeometry(0.026, 0.026, 0.014, 6), M.metal, hx, hy - 0.112, hz);
const fpcPts = [
new THREE.Vector3(hx - side * 0.045, hy - 0.03, hz + 0.11),
new THREE.Vector3(hx - side * 0.068, hy - 0.03, hz + 0.04),
new THREE.Vector3(hx - side * 0.076, hy, hz),
new THREE.Vector3(hx - side * 0.062, hy + 0.02, hz - 0.05),
new THREE.Vector3(hx - side * 0.03, hy + 0.01, hz - 0.13)
];
const ribbon = new RibbonCurve(fpcPts);
for (let k = -1; k <= 1; k++) {
const subPts = fpcPts.map(p => new THREE.Vector3(p.x, p.y + k * 0.018, p.z));
addM(g, new THREE.TubeGeometry(new RibbonCurve(subPts), 20, 0.008, 6, false), M.copper, 0, 0, 0);
}
addM(g, new THREE.BoxGeometry(0.014, 0.062, 0.034), M.gold, hx - side * 0.045, hy - 0.03, hz + 0.115);
addM(g, new THREE.BoxGeometry(0.014, 0.062, 0.034), M.gold, hx - side * 0.03, hy + 0.01, hz - 0.135);
void ribbon;
return g;
}
function buildTemple(side) {
const g = new THREE.Group();
function makeTempleProfile(zStart, zEnd, topOff, botOff) {
const sh = new THREE.Shape();
sh.moveTo(zStart, 0.39 + topOff);
sh.lineTo(-0.35, 0.365 + topOff);
sh.bezierCurveTo(-0.82, 0.35 + topOff, -1.15, 0.24 + topOff, -1.42, -0.06 + topOff);
sh.bezierCurveTo(-1.62, -0.28 + topOff, -1.78, -0.46 + topOff, zEnd, -0.52 + topOff);
sh.bezierCurveTo(zEnd - 0.07, -0.57, zEnd - 0.02, -0.66, zEnd + 0.08, -0.62 + botOff);
sh.bezierCurveTo(-1.66, -0.54 + botOff, -1.48, -0.34 + botOff, -1.26, -0.06 + botOff);
sh.bezierCurveTo(-1.02, 0.14 + botOff, -0.78, 0.13 + botOff, -0.35, 0.13 + botOff);
sh.lineTo(zStart, 0.11 + botOff);
sh.closePath();
return sh;
}
const wallGeo = new THREE.ExtrudeGeometry(makeTempleProfile(1.22, -1.88, 0, 0), {
depth: 0.048, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 2, curveSegments: 22
});
const xOuter = side > 0 ? 1.855 : -1.807;
addM(g, wallGeo, M.frame, xOuter, 0, 0, 0, -Math.PI / 2, 0);
const topGeo = new THREE.BoxGeometry(0.155, 0.036, 2.22);
addM(g, topGeo, M.frame, side * 1.745, 0.382, 0.11);
addM(g, new THREE.BoxGeometry(0.155, 0.036, 0.94), M.frame, side * 1.745, 0.105, 0.74);
addM(g, new THREE.BoxGeometry(0.155, 0.036, 0.56), M.frame, side * 1.745, 0.105, -0.74);
addM(g, new THREE.BoxGeometry(0.038, 0.036, 0.72), M.frame, side * 1.815, 0.105, -0.10);
addM(g, new THREE.BoxGeometry(0.14, 0.26, 0.035), M.darkMetal, side * 1.745, 0.245, 1.21);
addM(g, new THREE.BoxGeometry(0.14, 0.24, 0.035), M.darkMetal, side * 1.745, 0.245, -1.01);
const tipPts = [
new THREE.Vector3(side * 1.76, 0.24, -0.98),
new THREE.Vector3(side * 1.74, 0.14, -1.24),
new THREE.Vector3(side * 1.68, -0.14, -1.52),
new THREE.Vector3(side * 1.60, -0.44, -1.78),
new THREE.Vector3(side * 1.56, -0.57, -1.90)
];
addM(g, new THREE.TubeGeometry(new RibbonCurve(tipPts), 24, 0.068, 12, false), M.templeTip, 0, 0, 0);
addM(g, new THREE.SphereGeometry(0.068, 12, 10), M.templeTip, side * 1.56, -0.57, -1.90);
addM(g, new THREE.BoxGeometry(0.014, 0.085, 0.88), M.frameAccent, side * 1.87, 0.255, 0.56);
const dotGeo = new THREE.SphereGeometry(0.008, 8, 6);
const dots = [];
for (let i = -3; i <= 3; i++) {
dots.push([side * 1.878, 0.255, 0.56 + i * 0.08, 0, 0, 0]);
}
addInst(g, dotGeo, M.metal, dots);
const slotGeo = new THREE.BoxGeometry(0.012, 0.014, 0.055);
const slots = [];
for (let i = 0; i < 4; i++) {
slots.push([side * 1.87, 0.16, -0.26 + i * 0.095, 0, 0, 0]);
}
addInst(g, slotGeo, M.port, slots);
return g;
}
function buildBoard(side) {
const g = new THREE.Group();
const bx = side * 1.735;
const by = 0.26;
const bz = 0.61;
const bLen = 1.06;
addM(g, new THREE.BoxGeometry(0.022, 0.17, bLen), M.pcb, bx, by, bz);
addM(g, new THREE.BoxGeometry(0.026, 0.01, bLen - 0.08), M.gold, bx, by + 0.072, bz);
addM(g, new THREE.BoxGeometry(0.026, 0.01, bLen - 0.08), M.gold, bx, by - 0.072, bz);
const innerFace = bx - side * 0.022;
if (side === 1) {
addM(g, new THREE.BoxGeometry(0.026, 0.115, 0.18), M.ic, innerFace, by, 0.72);
addM(g, new THREE.BoxGeometry(0.008, 0.085, 0.14), M.metal, innerFace - 0.014, by, 0.72);
addM(g, new THREE.BoxGeometry(0.028, 0.125, 0.22), M.metal, innerFace, by, 0.44);
addM(g, new THREE.BoxGeometry(0.02, 0.082, 0.11), M.ic, innerFace, by + 0.01, 0.96);
addM(g, new THREE.BoxGeometry(0.018, 0.068, 0.09), M.ic, innerFace, by - 0.01, 0.21);
} else {
addM(g, new THREE.BoxGeometry(0.024, 0.11, 0.17), M.ic, innerFace, by, 0.74);
addM(g, new THREE.BoxGeometry(0.024, 0.115, 0.20), M.metal, innerFace, by, 0.46);
addM(g, new THREE.BoxGeometry(0.018, 0.075, 0.095), M.ic, innerFace, by, 0.22);
addM(g, new THREE.BoxGeometry(0.018, 0.065, 0.08), M.gold, innerFace, by, 0.96);
}
addM(g, new THREE.BoxGeometry(0.028, 0.085, 0.055), M.gold, innerFace, by, 1.09);
addM(g, new THREE.BoxGeometry(0.028, 0.072, 0.045), M.gold, innerFace, by, 0.11);
const smdGeo = new THREE.BoxGeometry(0.012, 0.016, 0.026);
const smds = [];
for (let i = 0; i < 16; i++) {
const z = 0.16 + i * 0.058;
const yOff = (i % 3 - 1) * 0.045;
smds.push([bx + side * 0.016, by + yOff, z, 0, 0, 0]);
if (i % 2 === 0) smds.push([innerFace, by + (i % 4 === 0 ? 0.062 : -0.062), z, 0, 0, 0]);
}
addInst(g, smdGeo, M.smd, smds);
return g;
}
function buildBattery(side) {
const g = new THREE.Group();
const bx = side * 1.735;
const by = 0.25;
const bz = -0.50;
const len = 0.88;
addM(g, new THREE.BoxGeometry(0.068, 0.145, len), M.battery, bx, by, bz);
addM(g, new THREE.BoxGeometry(0.016, 0.018, len + 0.02), M.metal, bx, by + 0.078, bz);
addM(g, new THREE.BoxGeometry(0.016, 0.018, len + 0.02), M.metal, bx, by - 0.078, bz);
addM(g, new THREE.BoxGeometry(0.064, 0.135, 0.024), M.darkMetal, bx, by, bz - len * 0.5 - 0.012);
addM(g, new THREE.BoxGeometry(0.074, 0.152, 0.085), M.kapton, bx, by, bz + len * 0.5 - 0.03);
const pcmZ = bz + len * 0.5 + 0.032;
addM(g, new THREE.BoxGeometry(0.042, 0.12, 0.034), M.pcb, bx, by, pcmZ);
addM(g, new THREE.BoxGeometry(0.012, 0.024, 0.036), M.metal, bx, by + 0.032, pcmZ - 0.016);
addM(g, new THREE.BoxGeometry(0.012, 0.024, 0.036), M.metal, bx, by - 0.032, pcmZ - 0.016);
addM(g, new THREE.BoxGeometry(0.032, 0.044, 0.026), M.gold, bx, by, pcmZ + 0.028);
return g;
}
function buildSpeaker(side) {
const g = new THREE.Group();
const sx = side * 1.735;
const sy = 0.105;
const sz = -0.10;
addM(g, new THREE.BoxGeometry(0.092, 0.076, 0.66), M.speaker, sx, sy, sz);
addM(g, new THREE.BoxGeometry(0.084, 0.014, 0.62), M.metal, sx, sy - 0.042, sz);
const meshGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.012, 8);
const holes = [];
for (let i = -8; i <= 8; i++) {
for (let j = -1; j <= 1; j++) {
holes.push([sx + j * 0.022, sy - 0.048, sz + i * 0.032, 0, 0, 0]);
}
}
addInst(g, meshGeo, M.port, holes);
addM(g, new THREE.CylinderGeometry(0.026, 0.026, 0.014, 18), M.copper, sx - side * 0.048, sy, sz - 0.06, 0, 0, Math.PI / 2);
addM(g, new THREE.CylinderGeometry(0.016, 0.016, 0.018, 16), M.metal, sx - side * 0.05, sy, sz - 0.06, 0, 0, Math.PI / 2);
addM(g, new THREE.BoxGeometry(0.014, 0.028, 0.11), M.port, sx - side * 0.046, sy, sz + 0.18);
addM(g, new THREE.BoxGeometry(0.024, 0.014, 0.024), M.gold, sx, sy + 0.042, sz + 0.22);
addM(g, new THREE.BoxGeometry(0.024, 0.014, 0.024), M.gold, sx, sy + 0.042, sz + 0.17);
return g;
}
function buildMic(x, y, z, rx, ry, rz) {
const g = new THREE.Group();
const sub = new THREE.Group();
sub.position.set(x, y, z);
sub.rotation.set(rx || 0, ry || 0, rz || 0);
addM(sub, new THREE.BoxGeometry(0.056, 0.012, 0.042), M.pcb, 0, 0, 0);
addM(sub, new THREE.BoxGeometry(0.046, 0.022, 0.034), M.metal, 0, 0.016, 0);
addM(sub, new THREE.CylinderGeometry(0.011, 0.011, 0.008, 12), M.port, 0.008, 0.026, 0);
addM(sub, new THREE.TorusGeometry(0.013, 0.003, 6, 12), M.gold, 0.008, 0.027, 0, Math.PI / 2, 0, 0);
g.add(sub);
return g;
}
parts.push({ id: 'front', obj: buildFront(), ex: [0, 0, 1.05] });
parts.push({ id: 'lens', obj: buildLens(-1), ex: [-0.34, 0, 1.75] });
parts.push({ id: 'lens', obj: buildLens(1), ex: [0.34, 0, 1.75] });
parts.push({ id: 'camera', obj: buildCamera(), ex: [0.42, 0.56, 1.55] });
parts.push({ id: 'nose', obj: buildNose(), ex: [0, -0.78, 1.25] });
for (const side of [-1, 1]) {
parts.push({ id: 'engine', obj: buildEngine(side), ex: [side * 0.92, 0.62, 0.78] });
parts.push({ id: 'hinge', obj: buildHinge(side), ex: [side * 0.85, 0.78, 0.24] });
parts.push({ id: 'temple', obj: buildTemple(side), ex: [side * 1.58, 0, -0.18] });
parts.push({ id: 'board', obj: buildBoard(side), ex: [side * 0.78, 0.36, -0.06] });
parts.push({ id: 'battery', obj: buildBattery(side), ex: [side * 0.84, -0.16, -0.84] });
parts.push({ id: 'speaker', obj: buildSpeaker(side), ex: [side * 0.72, -0.82, -0.12] });
}
parts.push({ id: 'mic', obj: buildMic(0, 0.145, FRONT_Z + 0.02, Math.PI, 0, 0), ex: [0, -0.46, 1.62] });
parts.push({ id: 'mic', obj: buildMic(-1.62, 0.06, 1.56, Math.PI, 0, 0), ex: [-0.66, -0.52, 1.48] });
parts.push({ id: 'mic', obj: buildMic(1.62, 0.06, 1.56, Math.PI, 0, 0), ex: [0.66, -0.52, 1.48] });
parts.push({ id: 'mic', obj: buildMic(-1.745, 0.405, 0.48, 0, 0, 0), ex: [-1.14, 0.68, 0.08] });
parts.push({ id: 'mic', obj: buildMic(1.745, 0.405, 0.48, 0, 0, 0), ex: [1.14, 0.68, 0.08] });
return parts;
};
