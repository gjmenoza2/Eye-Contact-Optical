/**
 * Eye Contact Optical Clinic — Full-Bleed Background 3D Glasses Hero
 * Transparent Three.js canvas positioned at z-index: 0 behind the hero text,
 * anchored slightly right-of-center with luminous studio rim lighting and
 * smooth GSAP inertia cursor tracking across the full hero viewport.
 */

import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import gsap from "gsap";

function initHero3D() {
  const container = document.getElementById("hero-3d-canvas");
  const stageWrap = document.getElementById("hero-stage");
  const heroSection = document.querySelector(".hero-main") || document.querySelector(".hero-section");

  if (!container || !stageWrap || !heroSection) return;

  const reducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isFinePointer =
    window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance"
    });
  } catch (_err) {
    return;
  }

  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth, Math.max(1, container.clientHeight));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.32;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    32,
    container.clientWidth / Math.max(1, container.clientHeight),
    0.05,
    25
  );
  camera.position.set(0, 0.02, 3.2);

  // Studio PMREM reflection environment for crisp highlights against dark gradient
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment(renderer);
  const envTexture = pmremGenerator.fromScene(roomEnv, 0.04).texture;
  scene.environment = envTexture;
  roomEnv.dispose();
  pmremGenerator.dispose();

  // Studio rim lighting tailored for the deep slate/clinical-blue hero gradient
  const ambientLight = new THREE.AmbientLight(0xe2e8f0, 0.78);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.65);
  keyLight.position.set(2.4, 2.8, 3.4);
  scene.add(keyLight);

  const rimLightRight = new THREE.DirectionalLight(0x93c5fd, 2.9);
  rimLightRight.position.set(-2.8, 1.9, -2.0);
  scene.add(rimLightRight);

  const rimLightTop = new THREE.DirectionalLight(0xe0f2fe, 2.1);
  rimLightTop.position.set(0.6, 3.2, -1.8);
  scene.add(rimLightTop);

  const fillLight = new THREE.DirectionalLight(0xcbd5e1, 1.25);
  fillLight.position.set(0.2, -2.0, 2.4);
  scene.add(fillLight);

  // Root anchor (right-of-center responsive offset) -> floatGroup -> cursor pivotGroup
  const anchorGroup = new THREE.Group();
  const floatGroup = new THREE.Group();
  const pivotGroup = new THREE.Group();
  anchorGroup.add(floatGroup);
  floatGroup.add(pivotGroup);
  scene.add(anchorGroup);

  const baseRotX = 0.09;
  const baseRotY = -0.34;
  pivotGroup.rotation.set(baseRotX, baseRotY, -0.02);

  const quickRotY = gsap.quickTo(pivotGroup.rotation, "y", {
    duration: 0.8,
    ease: "power3.out"
  });
  const quickRotX = gsap.quickTo(pivotGroup.rotation, "x", {
    duration: 0.8,
    ease: "power3.out"
  });
  const quickPosX = gsap.quickTo(pivotGroup.position, "x", {
    duration: 0.9,
    ease: "power3.out"
  });
  const quickPosY = gsap.quickTo(pivotGroup.position, "y", {
    duration: 0.9,
    ease: "power3.out"
  });

  let modelLoaded = false;
  let isInViewport = true;

  const gltfLoader = new GLTFLoader();
  const modelUrl = encodeURI("3d glasses/round-wire-glasses.glb");

  gltfLoader.load(
    modelUrl,
    (gltf) => {
      const model = gltf.scene;

      model.traverse((child) => {
        if (!child.isMesh || !child.material) return;
        const matName = (child.material.name || "").toLowerCase();

        if (matName.includes("lens")) {
          child.material = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color(0xe0f2fe),
            transparent: true,
            opacity: 0.25,
            roughness: 0.025,
            metalness: 0.06,
            ior: 1.52,
            reflectivity: 1.0,
            clearcoat: 1.0,
            clearcoatRoughness: 0.015,
            iridescence: 0.56,
            iridescenceIOR: 1.32,
            envMapIntensity: 3.1,
            depthWrite: false,
            side: THREE.DoubleSide
          });
          child.renderOrder = 2;
        } else if (matName.includes("metal")) {
          child.material.color = new THREE.Color(0xf1f5f9);
          child.material.metalness = 0.93;
          child.material.roughness = 0.14;
          child.material.envMapIntensity = 2.4;
          child.material.needsUpdate = true;
        } else if (matName.includes("acetate")) {
          child.material.roughness = 0.12;
          child.material.envMapIntensity = 1.85;
          child.material.needsUpdate = true;
        } else if (matName.includes("pad")) {
          child.material.opacity = 0.52;
          child.material.roughness = 0.2;
          child.material.depthWrite = false;
          child.material.needsUpdate = true;
        }
      });

      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      const maxDim = Math.max(size.x, size.y, size.z) || 0.15;
      const targetScale = 1.98 / maxDim;
      model.scale.setScalar(targetScale);

      const scaledBox = new THREE.Box3().setFromObject(model);
      scaledBox.getCenter(center);
      model.position.set(-center.x, -center.y, -center.z * 0.68);

      pivotGroup.add(model);
      modelLoaded = true;

      if (!reducedMotion) {
        gsap.fromTo(
          pivotGroup.scale,
          { x: 0.9, y: 0.9, z: 0.9 },
          { x: 1, y: 1, z: 1, duration: 0.85, ease: "power3.out" }
        );
      } else {
        renderer.render(scene, camera);
      }
    },
    undefined,
    () => {
      // Fail gracefully without console noise
    }
  );

  // Softly track cursor across the entire hero viewport while canvas stays pointer-events: none
  if (isFinePointer && !reducedMotion) {
    heroSection.addEventListener(
      "pointermove",
      (e) => {
        if (!modelLoaded) return;
        const rect = heroSection.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;

        const lookX = THREE.MathUtils.clamp(nx - 0.24, -1.1, 1.1);
        quickRotY(baseRotY + lookX * 0.45);
        quickRotX(baseRotX + ny * 0.24);
        quickPosX(nx * 0.08);
        quickPosY(-ny * 0.05);
      },
      { passive: true }
    );

    heroSection.addEventListener(
      "pointerleave",
      () => {
        if (!modelLoaded) return;
        quickRotY(baseRotY);
        quickRotX(baseRotX);
        quickPosX(0);
        quickPosY(0);
      },
      { passive: true }
    );
  }

  // Responsive right-of-center positioning behind hero copy
  const onResize = () => {
    const w = container.clientWidth;
    const h = Math.max(1, container.clientHeight);
    camera.aspect = w / h;

    if (w >= 1100) {
      camera.position.z = 3.15;
      anchorGroup.position.set(0.78, -0.02, 0);
    } else if (w >= 760) {
      camera.position.z = 3.45;
      anchorGroup.position.set(0.55, -0.02, 0);
    } else {
      camera.position.z = 3.9;
      anchorGroup.position.set(0.18, -0.06, 0);
    }

    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    if (reducedMotion) renderer.render(scene, camera);
  };
  onResize();
  window.addEventListener("resize", onResize, { passive: true });

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        isInViewport = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    io.observe(stageWrap);
  }

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    if (!isInViewport) return;

    if (modelLoaded && !reducedMotion) {
      const t = clock.getElapsedTime();
      floatGroup.position.y = Math.sin(t * 1.25) * 0.035;
      if (!isFinePointer) {
        floatGroup.rotation.y = Math.sin(t * 0.7) * 0.14;
      } else {
        floatGroup.rotation.y = 0;
      }
    }

    renderer.render(scene, camera);
  }

  animate();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initHero3D);
} else {
  initHero3D();
}
