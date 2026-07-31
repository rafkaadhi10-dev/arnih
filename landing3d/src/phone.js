import * as THREE from 'three';

// ───────── Rounded Rect Shape ─────────
function roundedRect(w, h, r) {
  const s = new THREE.Shape();
  const hw = w/2, hh = h/2;
  s.moveTo(-hw+r, -hh);
  s.lineTo(hw-r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh+r);
  s.lineTo(hw, hh-r);
  s.quadraticCurveTo(hw, hh, hw-r, hh);
  s.lineTo(-hw+r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh-r);
  s.lineTo(-hw, -hh+r);
  s.quadraticCurveTo(-hw, -hh, -hw+r, -hh);
  return s;
}

// ───────── Screen Canvas Texture ─────────
function makeScreenTex() {
  const cv = document.createElement('canvas');
  cv.width = 720; cv.height = 1440;
  const ctx = cv.getContext('2d');

  // Wallpaper gradient — vibrant
  const g = ctx.createLinearGradient(0, 0, 720, 1440);
  g.addColorStop(0, '#1a1755');
  g.addColorStop(0.5, '#3d3890');
  g.addColorStop(1, '#2a2870');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 720, 1440);

  // Glow orbs
  const orbs = [
    [180, 350, 220, 'rgba(129,140,248,0.3)'],
    [540, 650, 160, 'rgba(192,132,252,0.25)'],
    [360, 950, 200, 'rgba(251,113,184,0.2)'],
  ];
  orbs.forEach(([x, y, r, c]) => {
    const grd = ctx.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, c);
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grd;
    ctx.fillRect(x-r, y-r, r*2, r*2);
  });

  // ── Status Bar ──
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(0, 0, 720, 56);
  ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('9:41', 28, 36);

  // ── Big Clock ──
  ctx.fillStyle = '#fff';
  ctx.font = '700 76px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('9:41', 360, 260);
  ctx.font = '300 20px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fillText('Tuesday, March 25', 360, 305);

  // ── Widgets ──
  const widgets = [
    { x: 30, y: 390, w: 320, h: 130, label: 'Weather', icon: '☀️', val: '28°C', sub: 'Sunny' },
    { x: 370, y: 390, w: 320, h: 130, label: 'Calendar', icon: '📅', val: 'No events', sub: 'Today' },
  ];
  widgets.forEach(w => {
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    roundRect2d(ctx, w.x, w.y, w.w, w.h, 18); ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = '14px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(w.label, w.x+18, w.y+30);

    ctx.fillStyle = '#fff';
    ctx.font = '28px sans-serif';
    ctx.fillText(w.icon, w.x+18, w.y+80);

    ctx.font = '600 22px sans-serif';
    ctx.fillText(w.val, w.x+60, w.y+80);

    ctx.font = '14px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillText(w.sub, w.x+60, w.y+105);
  });

  // ── App Grid ──
  const icons = ['📱','📷','🎵','🌐','💬','📧','🗺️','⚙️','📁','🎮','📖','🎬'];
  const labels = ['Phone','Camera','Music','Browser','Chat','Mail','Maps','Settings','Files','Games','Books','Movies'];
  const colors = ['#6366f1','#a855f7','#ec4899','#f43f5e','#f97316','#eab308','#22c55e','#06b6d4','#3b82f6','#8b5cf6','#d946ef','#14b8a6'];
  const startY = 570, cols = 4, cw = 160, ch = 130, ox = (720 - cols*cw)/2;

  for (let i = 0; i < 12; i++) {
    const col = i % cols, row = Math.floor(i / cols);
    const cx = ox + col*cw + cw/2, cy = startY + row*ch + ch/2;
    const sz = 54;
    ctx.fillStyle = colors[i] + '30';
    roundRect2d(ctx, cx - sz/2, cy - sz/2 - 6, sz, sz, 12); ctx.fill();
    ctx.font = '28px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(icons[i], cx, cy + 8);
    ctx.font = '12px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText(labels[i], cx, cy + sz/2 + 24);
  }

  // ── Dock ──
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(0, 1260, 720, 90);
  ['💬','🌐','📱','📷'].forEach((ic, i) => {
    ctx.font = '30px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(ic, 90 + i*180, 1310);
  });
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  roundRect2d(ctx, 260, 1380, 200, 4, 2); ctx.fill();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function roundRect2d(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x+r, y); ctx.lineTo(x+w-r, y);
  ctx.quadraticCurveTo(x+w, y, x+w, y+r);
  ctx.lineTo(x+w, y+h-r); ctx.quadraticCurveTo(x+w, y+h, x+w-r, y+h);
  ctx.lineTo(x+r, y+h); ctx.quadraticCurveTo(x, y+h, x, y+h-r);
  ctx.lineTo(x, y+r); ctx.quadraticCurveTo(x, y, x+r, y);
  ctx.closePath();
}

// ───────── Main Phone Builder ─────────
export function createPhone() {
  const g = new THREE.Group();
  const W = 0.70, H = 1.42, D = 0.082, R = 0.055;

  // ─── BODY (metal frame) ───
  const bodyShape = roundedRect(W, H, R);
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    steps: 1, depth: D*0.65, bevelEnabled: true,
    bevelThickness: 0.012, bevelSize: 0.005, bevelSegments: 10,
  });
  bodyGeo.translate(0, 0, -D*0.12);
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x6a6a8a, metalness: 0.9, roughness: 0.12,
    clearcoat: 0.2, clearcoatRoughness: 0.3, envMapIntensity: 2.0,
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.castShadow = true;
  g.add(body);

  // ─── FRAME RIM (shiny edge) ───
  const rimShape = roundedRect(W+0.006, H+0.006, R+0.003);
  const rimGeo = new THREE.ExtrudeGeometry(rimShape, {
    steps: 1, depth: D*0.68, bevelEnabled: true,
    bevelThickness: 0.006, bevelSize: 0.002, bevelSegments: 6,
  });
  rimGeo.translate(0, 0, -D*0.13);
  const rimMat = new THREE.MeshPhysicalMaterial({
    color: 0x8888bb, metalness: 0.98, roughness: 0.06, envMapIntensity: 3.0,
  });
  g.add(new THREE.Mesh(rimGeo, rimMat));

  // ─── BACK GLASS ───
  const backShape = roundedRect(W-0.03, H-0.03, R-0.008);
  const backGeo = new THREE.ExtrudeGeometry(backShape, {
    steps: 1, depth: 0.003, bevelEnabled: false,
  });
  backGeo.translate(0, 0, -D*0.12 + 0.001);
  const backMat = new THREE.MeshPhysicalMaterial({
    color: 0x555577, metalness: 0.2, roughness: 0.08,
    clearcoat: 1.0, clearcoatRoughness: 0.02,
    transparent: true, opacity: 0.75, envMapIntensity: 1.5,
  });
  g.add(new THREE.Mesh(backGeo, backMat));

  // ─── SCREEN ───
  const scrShape = roundedRect(W-0.05, H-0.07, R-0.015);
  const scrGeo = new THREE.ExtrudeGeometry(scrShape, {
    steps: 1, depth: 0.003, bevelEnabled: false,
  });
  scrGeo.translate(0, 0, D*0.12 - 0.001);

  const scrTex = makeScreenTex();
  const scrMat = new THREE.MeshPhysicalMaterial({
    map: scrTex, emissiveMap: scrTex,
    emissive: 0x6666ff, emissiveIntensity: 0.9,
    metalness: 0, roughness: 0.04,
    clearcoat: 1.0, clearcoatRoughness: 0.01,
    envMapIntensity: 0.5,
  });
  const screen = new THREE.Mesh(scrGeo, scrMat);
  g.add(screen);

  // ─── FRONT GLASS (thin glossy layer) ───
  const glShape = roundedRect(W-0.05, H-0.07, R-0.015);
  const glGeo = new THREE.ExtrudeGeometry(glShape, {
    steps: 1, depth: 0.001, bevelEnabled: false,
  });
  glGeo.translate(0, 0, D*0.12 + 0.002);
  const glMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0, roughness: 0,
    transparent: true, opacity: 0.04,
    clearcoat: 1.0, clearcoatRoughness: 0.01,
    side: THREE.DoubleSide,
  });
  g.add(new THREE.Mesh(glGeo, glMat));

  // ─── CAMERA MODULE ───
  const camGrp = new THREE.Group();
  camGrp.position.set(W/2 - 0.14, H/2 - 0.16, -D*0.12 - 0.004);

  // Bump
  const bump = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.052, 0.016, 24),
    new THREE.MeshPhysicalMaterial({ color: 0x333355, metalness: 0.85, roughness: 0.15 })
  );
  bump.rotation.x = Math.PI/2;
  camGrp.add(bump);

  // Metal ring
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.038, 0.005, 12, 28),
    new THREE.MeshPhysicalMaterial({ color: 0x8888bb, metalness: 1.0, roughness: 0.05, envMapIntensity: 2 })
  );
  ring.rotation.x = Math.PI/2;
  ring.position.z = 0.009;
  camGrp.add(ring);

  // Lens
  const lens = new THREE.Mesh(
    new THREE.CircleGeometry(0.03, 24),
    new THREE.MeshPhysicalMaterial({
      color: 0x111122, metalness: 0.3, roughness: 0.02,
      clearcoat: 1.0, transparent: true, opacity: 0.9,
      envMapIntensity: 3, side: THREE.DoubleSide,
    })
  );
  lens.position.z = 0.01;
  camGrp.add(lens);

  // Inner glow
  const inner = new THREE.Mesh(
    new THREE.CircleGeometry(0.016, 16),
    new THREE.MeshPhysicalMaterial({
      color: 0x6644ff, emissive: 0x6644ff, emissiveIntensity: 0.3,
      metalness: 1.0, roughness: 0, transparent: true, opacity: 0.5,
      side: THREE.DoubleSide,
    })
  );
  inner.position.z = 0.011;
  camGrp.add(inner);
  g.add(camGrp);

  // ─── SECONDARY SENSOR ───
  const s2 = new THREE.Group();
  s2.position.set(W/2 - 0.14, H/2 - 0.28, -D*0.12 - 0.001);
  const sr = new THREE.Mesh(
    new THREE.TorusGeometry(0.014, 0.003, 10, 16),
    new THREE.MeshPhysicalMaterial({ color: 0x555577, metalness: 0.85, roughness: 0.2 })
  );
  sr.rotation.x = Math.PI/2;
  s2.add(sr);
  const sl = new THREE.Mesh(
    new THREE.CircleGeometry(0.01, 12),
    new THREE.MeshPhysicalMaterial({ color: 0x080818, metalness: 0.5, roughness: 0.1, clearcoat: 1.0, side: THREE.DoubleSide })
  );
  sl.position.z = 0.001;
  s2.add(sl);
  g.add(s2);

  // ─── FLASH ───
  const flash = new THREE.Mesh(
    new THREE.CircleGeometry(0.007, 8),
    new THREE.MeshPhysicalMaterial({
      color: 0xfff8e0, emissive: 0xfff8e0, emissiveIntensity: 0.5,
      metalness: 0, roughness: 0.2, side: THREE.DoubleSide,
    })
  );
  flash.position.set(W/2 - 0.07, H/2 - 0.22, -D*0.12 - 0.001);
  g.add(flash);

  // ─── SIDE BUTTONS ───
  const btnMat = new THREE.MeshPhysicalMaterial({
    color: 0x555577, metalness: 0.85, roughness: 0.15, envMapIntensity: 1.5,
  });

  // Power
  const pwr = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.055, 0.01), btnMat);
  pwr.position.set(W/2 + 0.004, 0.04, 0);
  g.add(pwr);

  // Volume (2 buttons)
  for (let i = 0; i < 2; i++) {
    const vol = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.045, 0.01), btnMat);
    vol.position.set(-(W/2 + 0.004), 0.08 + i*0.08, 0);
    g.add(vol);
  }

  // ─── ANTENNA LINES ───
  const antMat = new THREE.MeshPhysicalMaterial({
    color: 0x555588, metalness: 0.6, roughness: 0.3,
    transparent: true, opacity: 0.4,
  });
  const a1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.0015, 0.001), antMat);
  a1.position.set(0, H/2 - 0.018, -D*0.12);
  g.add(a1);
  const a2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.0015, 0.001), antMat);
  a2.position.set(0, -(H/2 - 0.018), -D*0.12);
  g.add(a2);

  return g;
}
