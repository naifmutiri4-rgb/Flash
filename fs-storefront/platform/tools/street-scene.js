// Original procedural scene: eight shops, eight characters, one slab. The slab is the dashboard; the brass line on it joins every shop.
// Authoring source only: tools/make-street.mjs renders it to the pictures in media/. The browser never loads this file or three.
import {
  AmbientLight, BoxGeometry, Color, CylinderGeometry, DirectionalLight, ExtrudeGeometry, Group, HemisphereLight, Mesh, MeshStandardMaterial, PCFShadowMap,
  PerspectiveCamera, PointLight, Scene, ShadowMaterial, Shape, SphereGeometry, PlaneGeometry, SRGBColorSpace, WebGLRenderer,
} from 'three';

const LOT = 3.3;
const ORDER = ['oasis', 'mono', 'ramz', 'aurora', 'tayya', 'fihris', 'sofra', 'dukhoon'];

/** Shapes share geometry and material by key, so eight shops stay at a few dozen buffers. */
function kit(night) {
  const mats = new Map();
  const boxes = new Map();
  const mat = (color, o = {}) => {
    const key = color + JSON.stringify(o);
    if (!mats.has(key)) mats.set(key, new MeshStandardMaterial({ color, roughness: 0.82, ...o }));
    return mats.get(key);
  };
  const add = (g, geo, m, x, y, z) => { const mesh = new Mesh(geo, m); mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; g.add(mesh); return mesh; };
  const unit = new BoxGeometry(1, 1, 1);
  return {
    mat,
    /** y is the bottom, so parts stack by simple addition. */
    box: (g, w, h, d, color, x = 0, y = 0, z = 0, o) => { const m = add(g, unit, mat(color, o), x, y + h / 2, z); m.scale.set(w, h, d); return m; },
    rod: (g, r, h, color, x, y, z, r2 = r, o) => {
      const key = `${r}/${r2}`; if (!boxes.has(key)) boxes.set(key, new CylinderGeometry(r2, r, 1, 28));
      const m = add(g, boxes.get(key), mat(color, o), x, y + h / 2, z); m.scale.y = h; return m;
    },
    ball: (g, r, color, x, y, z) => { if (!boxes.has('ball')) boxes.set('ball', new SphereGeometry(1, 28, 20)); const m = add(g, boxes.get('ball'), mat(color), x, y, z); m.scale.setScalar(r); return m; },
    /** A wall with openings: outline and holes are lists of draw calls on a Shape. */
    wall: (g, draw, holes, depth, color, z) => {
      const s = new Shape(); draw(s);
      for (const h of holes) { const p = new Shape(); h(p); s.holes.push(p); }
      return add(g, new ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 24 }), mat(color), 0, 0, z);
    },
    /** A lit window: warm and bright at night, a quiet pane by day. */
    glow: (g, w, h, x, y, z, day = '#cfd8dc', lit = '#ffd08a') => {
      const m = add(g, unit, mat(night ? '#000000' : day, night ? { emissive: new Color(lit), emissiveIntensity: 0.92 } : { roughness: 0.35 }), x, y + h / 2, z);
      m.scale.set(w, h, 0.04); m.castShadow = false; return m;
    },
  };
}
const rect = (x, y, w, h) => (p) => { p.moveTo(x, y); p.lineTo(x + w, y); p.lineTo(x + w, y + h); p.lineTo(x, y + h); p.closePath(); };
const arch = (x, y, w, h) => (p) => { const r = w / 2; p.moveTo(x, y); p.lineTo(x + w, y); p.lineTo(x + w, y + h - r); p.absarc(x + r, y + h - r, r, 0, Math.PI, false); p.closePath(); };

const SHOPS = {
  oasis(g, k) {
    k.box(g, 2.7, 2.5, 1.7, '#f2d9c4', 0, 0, -0.5);
    k.wall(g, arch(-1.35, 0, 2.7, 3.35), [arch(-0.95, 0, 1.15, 1.95), arch(0.42, 0.62, 0.62, 1.2)], 0.3, '#f0b041', 0.36);
    k.box(g, 1.15, 1.95, 0.06, '#b5593a', -0.375, 0, 0.36); k.glow(g, 0.62, 1.25, 0.73, 0.6, 0.38, '#fff4e2');
    k.rod(g, 0.07, 1.5, '#8a5a3c', 1.12, 0, 1.0, 0.05);
    for (let i = 0; i < 7; i += 1) { const a = (i / 7) * Math.PI * 2; const leaf = k.box(g, 0.72, 0.05, 0.2, '#1f5a47', 1.12 + Math.cos(a) * 0.32, 1.46, 1.0 + Math.sin(a) * 0.32); leaf.rotation.set(0, -a, -0.42); }
  },
  mono(g, k) {
    k.box(g, 2.6, 2.7, 1.7, '#f7f7f4', 0, 0, -0.3); k.box(g, 2.9, 0.16, 2.2, '#161616', 0, 2.7, -0.12);
    k.glow(g, 1.45, 1.75, -0.42, 0.35, 0.57, '#dcdfd9'); k.box(g, 0.62, 2.1, 0.06, '#161616', 0.86, 0, 0.57);
    k.box(g, 0.5, 0.62, 0.36, '#e4e4de', -0.75, 0, 0.98); k.ball(g, 0.27, '#c5281c', -0.75, 0.89, 0.98);
  },
  ramz(g, k) {
    k.box(g, 2.6, 2.05, 1.8, '#25459a', 0, 0, -0.3); k.glow(g, 1.7, 1.05, -0.24, 0.5, 0.62, '#e8effb'); k.box(g, 0.56, 1.6, 0.06, '#ffb4a0', 0.94, 0, 0.62);
    [['#8ea6de', 0.3, -0.1], ['#ffb4a0', 0.08, 0.18], ['#ffffff', -0.14, 0.46]].forEach(([c, r, z], i) => {
      const card = k.box(g, 1.9, 1.15, 0.09, c, -0.1 + i * 0.12, 2.12, z - 0.2); card.rotation.z = r;
      if (i === 2) { const line = k.box(g, 1.5, 0.2, 0.03, '#ffb4a0', 0.17, 2.36, 0.33); line.rotation.z = r; }
    });
  },
  aurora(g, k) {
    k.box(g, 2.6, 2.6, 1.7, '#0f2a26', 0, 0, -0.35); k.box(g, 0.66, 1.75, 0.06, '#ff8b66', 0.8, 0, 0.53); k.glow(g, 1.4, 0.95, -0.5, 0.4, 0.53, '#1c4a42', '#9fe8c6');
    for (let i = 0; i < 19; i += 1) { // the curtain
      const h = 0.75 + 0.55 * Math.sin(i * 0.62 + 0.5) + 0.22 * Math.sin(i * 1.9);
      const c = ['#8fe0bd', '#4fae8b', '#2c7a62'][i % 3];
      k.box(g, 0.09, h, 0.09, i > 14 ? '#ff8b66' : c, -1.26 + i * 0.14, 3.15 - h, 0.68);
    }
    k.box(g, 2.8, 0.12, 0.34, '#143832', 0, 3.15, 0.6);
  },
  tayya(g, k) {
    k.box(g, 2.6, 3, 1.6, '#f0c5cb', 0, 0, -0.4); k.glow(g, 1.35, 1.9, -0.45, 0.3, 0.42, '#fbeef0');
    for (let i = 0; i < 9; i += 1) { const p = k.box(g, 0.2, 0.62, 0.2, '#e6aab3', -1.2 + i * 0.3, 2.38, 0.5); p.rotation.y = Math.PI / 4; } // the pleat
    k.box(g, 0.6, 1.95, 0.06, '#4a4d1f', 0.88, 0, 0.42);
    k.rod(g, 0.4, 1.0, '#4a4d1f', -0.45, 0.42, 0.72, 0.1); k.ball(g, 0.12, '#2b1a1d', -0.45, 1.5, 0.72); k.rod(g, 0.3, 0.42, '#ffffff', -0.45, 0, 0.72);
  },
  fihris(g, k) {
    k.box(g, 2.6, 2.35, 1.7, '#e9eff3', 0, 0, -0.35); k.box(g, 2.6, 0.42, 0.16, '#1d2b38', 0, 2.35, 0.42);
    for (let r = 0; r < 4; r += 1) for (let c = 0; c < 4; c += 1) { // the index of drawers
      const x = -0.98 + c * 0.45, y = 0.3 + r * 0.48;
      if (c < 3 || r > 2) { k.box(g, 0.4, 0.42, 0.12, (r + c) % 3 === 0 ? '#b8430f' : '#ffffff', x, y, 0.54); k.box(g, 0.14, 0.05, 0.05, '#1d2b38', x, y + 0.2, 0.62); }
    }
    k.glow(g, 0.78, 1.72, 0.78, 0, 0.52, '#c4d2dc');
  },
  sofra(g, k) {
    k.box(g, 2.6, 2.5, 1.6, '#c5da97', 0, 0, -0.45); k.glow(g, 1.3, 1.2, -0.45, 0.6, 0.37, '#fbfdf3'); k.box(g, 0.62, 1.8, 0.06, '#94203f', 0.84, 0, 0.37);
    for (let i = 0; i < 9; i += 1) { const s = k.box(g, 0.31, 0.06, 1.05, i % 2 ? '#ffffff' : '#94203f', -1.24 + i * 0.31, 2.0, 0.78); s.rotation.x = 0.42; }
    k.rod(g, 0.05, 0.6, '#5c1a2c', -0.55, 0, 1.15); k.rod(g, 0.42, 0.06, '#ffffff', -0.55, 0.6, 1.15); k.rod(g, 0.24, 0.05, '#c5da97', -0.55, 0.66, 1.15);
  },
  dukhoon(g, k) {
    k.box(g, 2.6, 2.3, 1.7, '#4a3247', 0, 0, -0.35); k.box(g, 1.9, 0.45, 1.4, '#5a3f56', 0, 2.3, -0.35); k.box(g, 1.2, 0.45, 1.1, '#6b4d66', 0, 2.75, -0.35);
    k.box(g, 2.05, 1.5, 0.06, '#e8c9ae', -0.1, 0.42, 0.51); k.glow(g, 1.85, 1.3, -0.1, 0.52, 0.55, '#33232f', '#f2b77c');
    [['#8aa39a', 0.95, -0.7], ['#b9806b', 0.68, -0.12], ['#5d7885', 0.82, 0.46]].forEach(([c, h, x]) => { k.box(g, 0.36, h, 0.2, c, x, 0.52, 0.72); k.box(g, 0.16, 0.17, 0.14, '#e8c9ae', x, 0.52 + h, 0.72); });
  },
};

/** Position of shop i: one row for wide screens; a deep block of 3-2-3 where the picture is nearly square. */
const placeOf = (i, layout) => {
  if (layout === 'street') return [(i - 3.5) * LOT, 0];
  const [row, col, n] = i < 3 ? [0, i, 3] : i < 5 ? [1, i - 3, 2] : [2, i - 5, 3];
  return [(col - (n - 1) / 2) * LOT, 4.1 - row * 4.1];
};

export function buildStreet({ night = false, layout = 'street' } = {}) {
  const scene = new Scene();
  const world = new Group();
  scene.add(world);
  const k = kit(night);
  const wide = layout === 'street' ? LOT * 8 + 1 : LOT * 3 + 1;
  const deep = layout === 'street' ? 5 : 13;
  const slab = night ? '#33405a' : '#1f2a3c';
  k.box(world, wide, 0.5, deep, slab, 0, -0.5, layout === 'street' ? 0.35 : 0.5, { roughness: 0.55 });
  const shops = ORDER.map((id, i) => {
    const g = new Group();
    SHOPS[id](g, k);
    const [x, z] = placeOf(i, layout);
    g.position.set(x, 0, z);
    g.userData = { id, x };
    world.add(g);
    // A step in front of every door, all touching the same brass line.
    k.box(world, 0.1, 0.03, 0.62, '#c9a45c', x, 0, z + 1.66, { metalness: 0.35, roughness: 0.4 });
    return g;
  });
  for (const z of new Set(shops.map((s) => s.position.z))) k.box(world, wide - 0.9, 0.03, 0.1, '#c9a45c', 0, 0, z + 1.98, { metalness: 0.35, roughness: 0.4 });
  const ground = new Mesh(new PlaneGeometry(90, 60), new ShadowMaterial({ opacity: night ? 0.45 : 0.17 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.51; ground.receiveShadow = true; scene.add(ground);

  scene.add(new HemisphereLight(night ? '#8fa6d6' : '#ffffff', night ? '#1a2130' : '#cfd4de', night ? 0.95 : 2.1));
  if (night) scene.add(new AmbientLight('#5b6c94', 0.5));
  const sun = new DirectionalLight(night ? '#9db6ee' : '#fff3df', night ? 1.15 : 2.5);
  sun.position.set(-9, 13, 12); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 12, bottom: -12, near: 1, far: 45 });
  scene.add(sun);
  if (night) for (const s of shops) if (s.userData.id !== 'fihris') { const l = new PointLight('#ffbe74', 3.4, 4.5, 1.8); l.position.set(s.position.x - 0.2, 1.15, s.position.z + 1.35); world.add(l); }
  return { scene, world, shops, ground };
}

/** The camera frames the slab by width, so the street fills any canvas of these proportions. */
export function streetCamera(aspect, layout = 'street') {
  // The distance is fixed, so the proportions of the picture crop the view instead of bending it.
  const half = layout === 'street' ? 0.4911 / aspect : 0.1892 / aspect;
  const cam = new PerspectiveCamera((Math.atan(half) * 360) / Math.PI, aspect, 1, 200);
  const width = layout === 'street' ? 28.4 : 16.6;
  const dist = width / 2 / (half * aspect);
  if (layout === 'street') { cam.position.set(0, dist * 0.2 + 1, dist + 2); cam.lookAt(0, 1.22, 0); } else { cam.position.set(-dist * 0.36, dist * 0.6, dist * 0.8); cam.lookAt(0.1, 0.85, 0.2); }
  return cam;
}

export function streetRenderer(canvas, { width, height, ratio = 1 }) {
  const r = new WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(ratio); r.setSize(width, height, false);
  r.outputColorSpace = SRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap;
  return r;
}
