import * as THREE from 'three';

export function createAnimations(phone, camera, planets, stars) {
  const state = {
    targetRX: 0, targetRY: 0,
    curRX: 0, curRY: 0,
    floatTime: 0, twinkleTime: 0,
    mouseX: 0, mouseY: 0,
    scrollRot: 0,
    autoSpeed: 0.12,
    idleTimer: 0,
  };

  // ─── Mouse / Touch ───
  function onMove(x, y) {
    state.mouseX = (x / window.innerWidth) * 2 - 1;
    state.mouseY = -(y / window.innerHeight) * 2 + 1;
    state.targetRX = state.mouseY * 0.12;
    state.targetRY = state.mouseX * 0.22;
    state.idleTimer = 0;
  }
  window.addEventListener('mousemove', e => onMove(e.clientX, e.clientY));
  window.addEventListener('touchmove', e => {
    if (e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  window.addEventListener('touchend', () => { state.targetRX = 0; state.targetRY = 0; });

  // ─── Scroll ───
  window.addEventListener('scroll', () => {
    const max = document.body.scrollHeight - window.innerHeight;
    state.scrollRot = Math.min(1, window.scrollY / max) * Math.PI * 2;
  });

  // ─── Update ───
  function update(delta) {
    const dt = Math.min(delta, 0.05);
    state.floatTime += dt;
    state.twinkleTime += dt;
    state.idleTimer += dt;

    // Floating
    phone.position.y = Math.sin(state.floatTime * 0.55) * 0.05;
    const floatZ = Math.sin(state.floatTime * 0.35) * 0.008;

    // Parallax lerp
    const lerp = 1 - Math.exp(-7 * dt);
    state.curRX += (state.targetRX - state.curRX) * lerp;
    state.curRY += (state.targetRY - state.curRY) * lerp;

    // Auto rotation (idle)
    let autoY = state.scrollRot;
    if (state.idleTimer > 1.5) {
      autoY += state.floatTime * state.autoSpeed;
    }

    phone.rotation.x = state.curRX + floatZ;
    phone.rotation.y = state.curRY + autoY;
    phone.rotation.z = state.curRX * 0.08;

    // Camera subtle sway
    const swayX = Math.sin(state.floatTime * 0.12) * 0.04 + state.mouseX * 0.015;
    const swayY = Math.cos(state.floatTime * 0.18) * 0.025 + state.mouseY * 0.015;
    camera.position.x = swayX;
    camera.position.y = 0.2 + swayY;
    camera.lookAt(0, 0, 0);

    // ─── Star Twinkle ───
    if (stars && stars.userData.origSizes) {
      const sizes = stars.geometry.attributes.size.array;
      const orig = stars.userData.origSizes;
      const phases = stars.userData.phases;
      const speeds = stars.userData.speeds;
      for (let i = 0, len = sizes.length; i < len; i++) {
        const twinkle = 0.55 + 0.45 * Math.sin(state.twinkleTime * speeds[i] + phases[i]);
        sizes[i] = orig[i] * twinkle;
      }
      stars.geometry.attributes.size.needsUpdate = true;
    }

    // Planets rotation
    if (planets) {
      const { p1, p2, ring } = planets.userData;
      if (p1) { p1.rotation.y += dt * 0.08; p1.rotation.x += dt * 0.015; }
      if (p2) { p2.rotation.y += dt * 0.04; p2.rotation.x += dt * 0.02; }
      if (ring) ring.rotation.z += dt * 0.015;
    }
  }

  return { update };
}
