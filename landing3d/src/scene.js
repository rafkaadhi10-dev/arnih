import * as THREE from 'three';

export function createScene(container) {
  // ─── Scene ───
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x080810);

  // ─── Camera ───
  const camera = new THREE.PerspectiveCamera(
    30, container.clientWidth / container.clientHeight, 0.1, 100
  );
  camera.position.set(0, 0.2, 5.2);
  camera.lookAt(0, 0, 0);

  // ─── Renderer ───
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 2.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  // ─── Lights ───

  // Ambient fill
  const ambient = new THREE.AmbientLight(0x4466aa, 0.8);
  scene.add(ambient);

  // Key light — warm, from top-right front
  const key = new THREE.DirectionalLight(0xffeedd, 4.0);
  key.position.set(4, 6, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);

  // Fill — cool blue from left
  const fill = new THREE.DirectionalLight(0x6688ff, 2.0);
  fill.position.set(-5, 2, 3);
  scene.add(fill);

  // Front rim — bright white to light up the screen
  const front = new THREE.DirectionalLight(0xffffff, 1.5);
  front.position.set(0, 0.5, 5);
  scene.add(front);

  // Back rim — cyan neon
  const back = new THREE.DirectionalLight(0x00ddff, 1.2);
  back.position.set(0, 0, -5);
  scene.add(back);

  // Purple point light below
  const purple = new THREE.PointLight(0xa855f7, 3.0, 8);
  purple.position.set(0, -2.5, 2);
  scene.add(purple);

  // Cyan point light side
  const cyan = new THREE.PointLight(0x06b6d4, 2.0, 6);
  cyan.position.set(2.5, 0, 1.5);
  scene.add(cyan);

  // Pink point light other side
  const pink = new THREE.PointLight(0xec4899, 1.5, 5);
  pink.position.set(-2.5, -0.5, 2);
  scene.add(pink);

  // ─── Resize ───
  function resize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', resize);

  return { scene, camera, renderer };
}
