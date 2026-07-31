import * as THREE from 'three';

// ───────── Stars ─────────
export function createStars() {
  const count = 4000;
  const pos = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const colors = new Float32Array(count * 3);

  const palette = [
    new THREE.Color(0xffffff), new THREE.Color(0xccddff),
    new THREE.Color(0xffeedd), new THREE.Color(0xaaccff),
    new THREE.Color(0xffdd99), new THREE.Color(0xffaacc),
  ];

  for (let i = 0; i < count; i++) {
    const r = 12 + Math.random() * 40;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    pos[i*3]   = r * Math.sin(phi) * Math.cos(theta);
    pos[i*3+1] = r * Math.cos(phi) * 0.35;
    pos[i*3+2] = r * Math.sin(phi) * Math.sin(theta) - 12;
    sizes[i] = 0.02 + Math.random() * 0.1;
    const c = palette[Math.floor(Math.random() * palette.length)];
    colors[i*3] = c.r; colors[i*3+1] = c.g; colors[i*3+2] = c.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  // Procedural star sprite
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.15, 'rgba(255,255,255,0.8)');
  g.addColorStop(0.4, 'rgba(255,255,255,0.2)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(cv);

  const mat = new THREE.PointsMaterial({
    size: 0.15, map: tex, blending: THREE.AdditiveBlending,
    depthWrite: false, transparent: true,
    vertexColors: true, sizeAttenuation: true,
  });

  const pts = new THREE.Points(geo, mat);
  // Store original sizes for twinkle
  pts.userData.origSizes = new Float32Array(sizes);
  pts.userData.phases = new Float32Array(count);
  for (let i = 0; i < count; i++) pts.userData.phases[i] = Math.random() * Math.PI * 2;
  pts.userData.speeds = new Float32Array(count);
  for (let i = 0; i < count; i++) pts.userData.speeds[i] = 0.5 + Math.random() * 1.5;
  return pts;
}

// ───────── Nebula ─────────
export function createNebula() {
  const count = 600;
  const pos = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const clusters = [
    { cx: -3, cy: 2, cz: -10, hue: 0.75, spread: 4 },
    { cx: 4, cy: -1.5, cz: -9, hue: 0.52, spread: 3.5 },
    { cx: -1, cy: -0.5, cz: -13, hue: 0.88, spread: 5 },
  ];

  for (let i = 0; i < count; i++) {
    const c = clusters[Math.floor(Math.random() * clusters.length)];
    pos[i*3]   = c.cx + (Math.random() - 0.5) * c.spread;
    pos[i*3+1] = c.cy + (Math.random() - 0.5) * c.spread * 0.5;
    pos[i*3+2] = c.cz + (Math.random() - 0.5) * c.spread;
    const h = c.hue + (Math.random() - 0.5) * 0.12;
    const col = new THREE.Color().setHSL(h % 1, 0.8, 0.35 + Math.random() * 0.3);
    colors[i*3] = col.r; colors[i*3+1] = col.g; colors[i*3+2] = col.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,0.5)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.2)');
  g.addColorStop(0.6, 'rgba(255,255,255,0.05)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);

  const mat = new THREE.PointsMaterial({
    size: 1.5, map: new THREE.CanvasTexture(cv),
    blending: THREE.AdditiveBlending, depthWrite: false,
    transparent: true, vertexColors: true,
    sizeAttenuation: true, opacity: 0.5,
  });
  return new THREE.Points(geo, mat);
}

// ───────── Procedural Planet Texture ─────────
function makePlanetTex(w, h, seed) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;

  // simple hash noise
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263 + seed * 1234567) | 0;
    h = (h ^ (h >> 13)) * 1274126177;
    return (h ^ (h >> 16)) & 0x7fffffff;
  }
  function n(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const sx = fx*fx*(3-2*fx), sy = fy*fy*(3-2*fy);
    const a = (hash(ix,iy)&0xff)/255, b = (hash(ix+1,iy)&0xff)/255;
    const c = (hash(ix,iy+1)&0xff)/255, dd = (hash(ix+1,iy+1)&0xff)/255;
    return (a+(b-a)*sx) + ((c+(dd-c)*sx) - (a+(b-a)*sx)) * sy;
  }
  function fbm(x, y, o) {
    let v = 0, amp = 0.5, f = 1;
    for (let i = 0; i < o; i++) { v += amp * n(x*f, y*f); f *= 2; amp *= 0.5; }
    return v;
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const nx = x / w, ny = y / h;
      const n1 = fbm(nx*6 + 10, ny*6 + 10, 5);
      const n2 = fbm(nx*15 + 50, ny*15 + 50, 3);
      const band = Math.sin(ny * Math.PI * 10 + n1 * 2) * 0.5 + 0.5;

      let r, g, b;
      if (n2 > 0.65) {
        r = 0.8 + n1*0.2; g = 0.4 + n2*0.3; b = 0.2;
      } else {
        r = 0.3 + band*0.5 + n1*0.1;
        g = 0.2 + band*0.4 + n1*0.15;
        b = 0.4 + band*0.4 - n1*0.15;
      }
      d[i] = Math.min(255, r*255);
      d[i+1] = Math.min(255, g*255);
      d[i+2] = Math.min(255, b*255);
      d[i+3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return new THREE.CanvasTexture(cv);
}

function makePlanetTex2(w, h, seed) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;

  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263 + seed * 7654321) | 0;
    h = (h ^ (h >> 13)) * 1274126177;
    return (h ^ (h >> 16)) & 0x7fffffff;
  }
  function n(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const sx = fx*fx*(3-2*fx), sy = fy*fy*(3-2*fy);
    const a = (hash(ix,iy)&0xff)/255, b = (hash(ix+1,iy)&0xff)/255;
    const c = (hash(ix,iy+1)&0xff)/255, dd = (hash(ix+1,iy+1)&0xff)/255;
    return (a+(b-a)*sx) + ((c+(dd-c)*sx) - (a+(b-a)*sx)) * sy;
  }
  function fbm(x, y, o) {
    let v = 0, amp = 0.5, f = 1;
    for (let i = 0; i < o; i++) { v += amp * n(x*f, y*f); f *= 2; amp *= 0.5; }
    return v;
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const nx = x / w, ny = y / h;
      const n1 = fbm(nx*8 + 100, ny*8 + 100, 4);
      const n2 = fbm(nx*20 + 300, ny*20 + 300, 3);
      const rock = n1 > 0.45;
      let r, g, b;
      if (rock) {
        r = 0.35 + n2*0.45; g = 0.25 + n2*0.35; b = 0.15 + n2*0.25;
      } else {
        r = 0.5 + n2*0.3; g = 0.6 + n2*0.25; b = 0.7 + n2*0.25;
      }
      const crater = fbm(nx*35 + 500, ny*35 + 500, 2);
      if (crater > 0.7) { r -= 0.15; g -= 0.12; b -= 0.1; }
      d[i] = Math.min(255, Math.max(0, r*255));
      d[i+1] = Math.min(255, Math.max(0, g*255));
      d[i+2] = Math.min(255, Math.max(0, b*255));
      d[i+3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return new THREE.CanvasTexture(cv);
}

// ───────── Planets ─────────
export function createPlanets() {
  const group = new THREE.Group();

  // Planet 1 — gas giant
  const tex1 = makePlanetTex(512, 256, 42);
  const m1 = new THREE.MeshPhysicalMaterial({
    map: tex1, roughness: 0.5, metalness: 0.1,
    emissive: new THREE.Color(0x333366), emissiveIntensity: 0.2,
  });
  const p1 = new THREE.Mesh(new THREE.SphereGeometry(1.0, 48, 48), m1);
  p1.position.set(-3.5, 1.8, -11);
  p1.rotation.x = 0.3;
  group.add(p1);

  // Ring
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.5, 0.04, 20, 48),
    new THREE.MeshPhysicalMaterial({
      color: 0x8888cc, metalness: 0.3, roughness: 0.4,
      transparent: true, opacity: 0.25, side: THREE.DoubleSide,
    })
  );
  ring.position.copy(p1.position);
  ring.rotation.x = 0.7;
  ring.rotation.z = 0.15;
  group.add(ring);

  // Planet 2 — rocky/icy
  const tex2 = makePlanetTex2(512, 256, 99);
  const m2 = new THREE.MeshPhysicalMaterial({
    map: tex2, roughness: 0.8, metalness: 0.05,
    emissive: new THREE.Color(0x222244), emissiveIntensity: 0.1,
  });
  const p2 = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 32), m2);
  p2.position.set(4, -1.2, -13);
  p2.rotation.x = 0.6;
  group.add(p2);

  group.userData = { p1, p2, ring };
  return group;
}

// ───────── Dust Particles ─────────
export function createDust() {
  const count = 200;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i*3]   = (Math.random() - 0.5) * 14;
    pos[i*3+1] = (Math.random() - 0.5) * 8;
    pos[i*3+2] = (Math.random() - 0.5) * 10 - 3;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color: 0x88bbff, size: 0.008,
    transparent: true, opacity: 0.25,
    blending: THREE.AdditiveBlending, depthWrite: false,
    sizeAttenuation: true,
  });
  return new THREE.Points(geo, mat);
}
