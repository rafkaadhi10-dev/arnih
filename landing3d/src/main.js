import * as THREE from 'three';
import { createScene } from './scene.js';
import { createPhone } from './phone.js';
import { createStars, createNebula, createPlanets, createDust } from './space.js';
import { createAnimations } from './animations.js';
import './styles.css';

function init() {
  const container = document.getElementById('canvas-container');
  if (!container) return;

  // Bootstrap scene
  const { scene, camera, renderer } = createScene(container);

  // Phone
  const phone = createPhone();
  scene.add(phone);

  // Space
  scene.add(createStars());
  scene.add(createNebula());
  scene.add(createPlanets());
  scene.add(createDust());

  // Animations (pass references)
  // Find stars for twinkle
  let starsRef = null;
  scene.children.forEach(c => {
    if (c.isPoints && c.geometry.attributes.color) starsRef = c;
  });
  let planetsRef = null;
  scene.children.forEach(c => {
    if (c.userData && c.userData.p1) planetsRef = c;
  });

  const anims = createAnimations(phone, camera, planetsRef, starsRef);

  // Render loop
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    anims.update(clock.getDelta());
    renderer.render(scene, camera);
  }
  animate();

  // Resize
  window.addEventListener('resize', () => {
    const w = container.clientWidth, h = container.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
