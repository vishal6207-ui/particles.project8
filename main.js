import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.158/build/three.module.js";

/* ---------- SCENE ---------- */
const scene = new THREE.Scene();

/* ---------- CAMERA ---------- */
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 6;

/* ---------- RENDERER ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

/* ---------- PARTICLES ---------- */
const COUNT = 5000;
const positions = new Float32Array(COUNT * 3);
const targets = new Float32Array(COUNT * 3);

for (let i = 0; i < COUNT * 3; i++) {
  positions[i] = (Math.random() - 0.5) * 6;
  targets[i] = positions[i];
}

const geometry = new THREE.BufferGeometry();
geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

const material = new THREE.PointsMaterial({
  color: 0xffffff,
  size: 0.05
});

const particles = new THREE.Points(geometry, material);
scene.add(particles);

/* ---------- SHAPES ---------- */
function heart(i) {
  const t = (i / COUNT) * Math.PI * 2;
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y = 13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t);
  return [x * 0.05, y * 0.05, 0];
}

function flower(i) {
  const t = (i / COUNT) * Math.PI * 2;
  const r = Math.sin(6 * t) * 2;
  return [Math.cos(t) * r, Math.sin(t) * r, 0];
}

function saturn(i) {
  const t = (i / COUNT) * Math.PI * 2;
  return [Math.cos(t) * 2, (Math.random() - 0.5) * 0.2, Math.sin(t) * 2];
}

function fireworks() {
  return [(Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6];
}

const shapes = [heart, flower, saturn, fireworks];
let shapeIndex = 0;

/* ---------- APPLY SHAPE (TARGETS) ---------- */
function applyShape() {
  for (let i = 0; i < COUNT; i++) {
    const i3 = i * 3;
    const [x, y, z] = shapes[shapeIndex](i);
    targets[i3] = x;
    targets[i3 + 1] = y;
    targets[i3 + 2] = z;
  }
  material.color.setHSL(Math.random(), 1, 0.6);
}

applyShape();

/* ---------- TOUCH ---------- */
let lastTap = 0;
let rotX = 0, rotY = 0;
let lastX = 0, lastY = 0;

window.addEventListener("touchstart", (e) => {
  const now = Date.now();
  if (now - lastTap < 300) {
    shapeIndex = (shapeIndex + 1) % shapes.length;
    applyShape();
  }
  lastTap = now;

  lastX = e.touches[0].clientX;
  lastY = e.touches[0].clientY;
});

window.addEventListener("touchmove", (e) => {
  const dx = e.touches[0].clientX - lastX;
  const dy = e.touches[0].clientY - lastY;
  rotY += dx * 0.005;
  rotX += dy * 0.005;
  lastX = e.touches[0].clientX;
  lastY = e.touches[0].clientY;
}, { passive: true });

/* ---------- ANIMATE ---------- */
function animate() {
  requestAnimationFrame(animate);

  // Smooth morphing
  for (let i = 0; i < COUNT * 3; i++) {
    positions[i] += (targets[i] - positions[i]) * 0.05;
  }

  geometry.attributes.position.needsUpdate = true;

  particles.rotation.x = rotX;
  particles.rotation.y = rotY;

  renderer.render(scene, camera);
}
animate();

/* ---------- RESIZE ---------- */
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});