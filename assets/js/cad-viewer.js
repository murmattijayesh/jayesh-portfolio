import * as THREE from "../vendor/three.module.js";
import { OrbitControls } from "../vendor/OrbitControls.js";

const section = document.getElementById("cad");
const canvas = document.getElementById("cad-canvas");
const frame = document.getElementById("cad-frame");
const status = document.getElementById("cad-status");
const state = document.getElementById("cad-state");
const reset = document.getElementById("cad-reset");
const copy = window.PORTFOLIO.cadViewer;

let renderer;
let camera;
let controls;
let initialPosition;
let modelRadius = 1;
let loaded = false;

function setStatus(message, ready = false) {
  status.textContent = message;
  status.dataset.ready = String(ready);
}

function makeMesh(data, buffer, payloadStart) {
  const geometry = new THREE.BufferGeometry();
  const positionStart = payloadStart + data.position.offset;
  const positionEnd = positionStart + data.position.length * Float32Array.BYTES_PER_ELEMENT;
  const positions = new Float32Array(buffer.slice(positionStart, positionEnd));
  const indexStart = payloadStart + data.index.offset;
  const indexEnd = indexStart + data.index.length * Uint32Array.BYTES_PER_ELEMENT;
  const indices = new Uint32Array(buffer.slice(indexStart, indexEnd));
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  if (data.normal) {
    const normalStart = payloadStart + data.normal.offset;
    const normalEnd = normalStart + data.normal.length * Float32Array.BYTES_PER_ELEMENT;
    const normals = new Float32Array(buffer.slice(normalStart, normalEnd));
    geometry.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  } else {
    geometry.computeVertexNormals();
  }

  const color = data.color || [0.72, 0.75, 0.79];
  const material = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color[0], color[1], color[2]),
    metalness: 0.24,
    roughness: 0.38,
    side: THREE.DoubleSide,
  });
  return new THREE.Mesh(geometry, material);
}

function resize() {
  if (!renderer) return;
  const width = frame.clientWidth;
  const height = frame.clientHeight;
  if (!width || !height) return;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

function resetView() {
  if (!camera || !controls) return;
  controls.target.set(0, 0, 0);
  camera.position.copy(initialPosition);
  camera.near = modelRadius / 1000;
  camera.far = modelRadius * 100;
  camera.updateProjectionMatrix();
  controls.update();
}

function startRenderLoop(scene) {
  const render = () => {
    if (!renderer) return;
    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(render);
  };
  requestAnimationFrame(render);
}

async function loadModel() {
  if (loaded) return;
  loaded = true;
  setStatus(copy.loading);
  state.textContent = copy.loading;

  try {
    const response = await fetch("assets/models/headphone-mesh.bin");
    if (!response.ok) throw new Error(`3D model request failed (${response.status}).`);
    const buffer = await response.arrayBuffer();
    if (buffer.byteLength < 4) throw new Error("The 3D model file is incomplete.");
    const headerLength = new DataView(buffer).getUint32(0, true);
    if (headerLength > buffer.byteLength - 4) throw new Error("The 3D model header is invalid.");
    const metadata = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, headerLength)));
    if (metadata.version !== 1 || !metadata.meshes?.length) throw new Error("The 3D model contains no mesh geometry.");
    const payloadStart = Math.ceil((4 + headerLength) / 4) * 4;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0d10);
    scene.add(new THREE.HemisphereLight(0xdce9ff, 0x32313a, 2.2));

    const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
    keyLight.position.set(4, 7, 6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xff8a55, 1.1);
    fillLight.position.set(-5, 2, -4);
    scene.add(fillLight);

    const model = new THREE.Group();
    metadata.meshes.forEach((mesh) => model.add(makeMesh(mesh, buffer, payloadStart)));
    scene.add(model);

    const bounds = new THREE.Box3().setFromObject(model);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    modelRadius = Math.max(size.x, size.y, size.z) * 0.5;
    if (!Number.isFinite(modelRadius) || modelRadius <= 0) throw new Error("The 3D model has invalid dimensions.");
    model.position.sub(center);

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    camera = new THREE.PerspectiveCamera(42, 1, modelRadius / 1000, modelRadius * 100);
    initialPosition = new THREE.Vector3(modelRadius * 2.15, modelRadius * 1.65, modelRadius * 2.4);
    camera.position.copy(initialPosition);
    controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.screenSpacePanning = true;
    controls.minDistance = modelRadius * 0.12;
    controls.maxDistance = modelRadius * 12;

    resize();
    startRenderLoop(scene);
    setStatus("", true);
    state.textContent = copy.ready;
  } catch (error) {
    console.error("Could not display the headphone model:", error);
    setStatus(`${copy.error} ${error.message}`);
    state.textContent = copy.error;
  }
}

reset.addEventListener("click", resetView);
if ("ResizeObserver" in window) {
  new ResizeObserver(resize).observe(frame);
} else {
  window.addEventListener("resize", resize);
}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      observer.disconnect();
      loadModel();
    }
  }, { rootMargin: "200px" });
  observer.observe(section);
} else {
  loadModel();
}
