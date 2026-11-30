// Corpus 3D atlas: loads the BodyParts3D layers and handles picking, hiding, isolating and fading.
// Used by the Blazor Atlas page (through JS interop) and by the HTML mock.
import * as THREE from 'three';
import { GLTFLoader } from '../lib/three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from '../lib/three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from '../lib/three/addons/environments/RoomEnvironment.js';
import { MeshoptDecoder } from '../lib/three/addons/libs/meshopt_decoder.module.js';

export const LAYERS = ['skin', 'muscular', 'skeletal', 'organs', 'vascular', 'nervous'];

// Colours chosen to read like an anatomy plate, not a game.
const C = {
  bone: 0xE9DFCB, cartilage: 0xC9D6D9, tooth: 0xF4F0E6, disk: 0xBFD0D6,
  muscle: 0x9B2C2A, tendon: 0xD9CDB8,
  artery: 0xB3202A, vein: 0x2F4F9A, heart: 0x9E2B2B,
  nerve: 0xE8C25A, brain: 0xD9A7A0,
  liver: 0x7A2E22, lung: 0xD98C8C, gut: 0xD8957F, kidney: 0x7C2A26, spleen: 0x6B2433,
  gland: 0xD7A36B, eye: 0xEDEDED, bronchus: 0xC7B9A8, default: 0xC88C78,
};

function colourFor(layer, name) {
  const n = name.toLowerCase();
  if (layer === 'skin') return /eyebrow/.test(n) ? 0x3a2a20 : 0xE2B9A0;
  if (layer === 'skeletal') {
    if (n.includes('tooth')) return C.tooth;
    if (n.includes('disk') || n.includes('disc')) return C.disk;
    if (n.includes('cartilage') || n.includes('meniscus') || n.includes('ligament')) return C.cartilage;
    return C.bone;
  }
  if (layer === 'muscular') return /tendon|aponeuros|tract/.test(n) ? C.tendon : C.muscle;
  if (layer === 'vascular') {
    if (/vein|venous|vena|sinus/.test(n)) return C.vein;
    if (/atrium|ventricle|heart|valve|cusp|leaflet|papillary|septum/.test(n)) return C.heart;
    return C.artery;
  }
  if (layer === 'nervous') return /nerve|ganglion|chiasm|tract|plexus|cord|cauda/.test(n) ? C.nerve : C.brain;
  if (/liver|hepat|caudate lobe|quadrate lobe/.test(n)) return C.liver;
  if (/lung|pulmonary|lobe of (left|right) lung/.test(n)) return C.lung;
  if (/bronch|trachea|larynx/.test(n)) return C.bronchus;
  if (/kidney|renal/.test(n)) return C.kidney;
  if (/spleen/.test(n)) return C.spleen;
  if (/gland|thyroid|pancrea|prostate|testis|ovary/.test(n)) return C.gland;
  if (/eye|cornea|lens|sclera|choroid|retina/.test(n)) return C.eye;
  if (/ileum|jejunum|colon|duoden|cecum|caecum|rectum|appendix|stomach|oesophag|esophag|bladder|gallbladder/.test(n)) return C.gut;
  return C.default;
}

function materialFor(layer, name) {
  const color = colourFor(layer, name);
  const wet = layer === 'muscular' || layer === 'organs' || layer === 'vascular';
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: layer === 'skeletal' ? 0.62 : wet ? 0.42 : 0.5,
    metalness: 0,
    clearcoat: wet ? 0.55 : 0.12,
    clearcoatRoughness: wet ? 0.32 : 0.6,
    sheen: layer === 'muscular' ? 0.35 : 0,
    sheenColor: new THREE.Color(0xff9a8a),
    sheenRoughness: 0.5,
    transparent: false,
    // The female skin (HRA) is not consistently wound; drawing both sides keeps it closed.
    side: layer === 'skin' ? THREE.DoubleSide : THREE.FrontSide,
  });
}

export async function createAtlas(canvas, { base = '', onPick, onProgress, initialLayers = ['skeletal', 'muscular'] } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // See-through parts are drawn nearest first and write depth, so only the nearest faded surface shows.
  // Otherwise dozens of stacked faded muscles add up to look solid.
  renderer.setTransparentSort((a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || a.z - b.z || a.id - b.id);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const key = new THREE.DirectionalLight(0xfff4e8, 2.1); key.position.set(1.2, 2.4, 2.2); scene.add(key);
  const rim = new THREE.DirectionalLight(0xbfd4ff, 1.4); rim.position.set(-2, 1.6, -2.4); scene.add(rim);
  const fill = new THREE.HemisphereLight(0xdfe8ff, 0x2a2420, 0.55); scene.add(fill);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 50);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.minDistance = 0.18; controls.maxDistance = 6;
  controls.rotateSpeed = 0.7; controls.zoomSpeed = 0.9; controls.panSpeed = 0.8;
  controls.screenSpacePanning = true;

  const root = new THREE.Group(); scene.add(root);
  const layerGroups = {}; const parts = new Map(); // id -> { mesh, layer, name, baseColor }
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

  const home = { target: new THREE.Vector3(0, 0.86, 0), pos: new THREE.Vector3(0, 0.95, 3.6) };
  camera.position.copy(home.pos); controls.target.copy(home.target);

  // Space covered by UI at the bottom (px): the view is shifted up so the model stays visible above it.
  let insetBottom = 0;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    if (insetBottom > 0) camera.setViewOffset(w, h, 0, insetBottom / 2, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas); resize();

  async function loadLayer(layer) {
    if (layerGroups[layer]) return layerGroups[layer];
    const gltf = await loader.loadAsync(`${base}models/${layer}.glb`, e => onProgress?.(layer, e.total ? e.loaded / e.total : 0));
    const g = gltf.scene; g.name = layer;
    g.traverse(o => {
      if (!o.isMesh) return;
      const id = o.parent?.name?.startsWith('FJ') ? o.parent.name : o.name;
      const name = (o.parent?.userData?.name) || o.userData?.name || id;
      const sex = o.parent?.userData?.sex ?? o.userData?.sex;
      o.material = materialFor(layer, name);
      o.userData = { id, layer, name, sex, base: o.material.color.clone() };
      parts.set(id, o);
    });
    root.add(g); layerGroups[layer] = g;
    g.visible = layerOn[layer] ?? true; layerOn[layer] = g.visible;
    g.traverse(o => o.isMesh && applyLook(o));   // body sex, opacity and isolation apply to a layer loaded later too
    onProgress?.(layer, 1);
    return g;
  }

  // ---- body: 'm' (BodyParts3D) or 'f' (same body with female skin, pelvis and pelvic organs from female.glb) ----
  // Female parts live in one group per layer, shown when that layer is on and the body is female.
  const SKIN_OVER = 1;
  let sex = 'm'; const layerOn = {}; const femGroups = {}; let femaleLoading = null;
  function loadFemale() {
    return femaleLoading ??= (async () => {
      const gltf = await loader.loadAsync(`${base}models/female.glb`, e => onProgress?.('female', e.total ? e.loaded / e.total : 0));
      const meshes = []; gltf.scene.traverse(o => { if (o.isMesh) meshes.push(o); });
      for (const o of meshes) {
        const own = !!o.userData?.layer; const ud = own ? o.userData : o.parent.userData; const id = own ? o.name : o.parent.name; const layer = ud.layer;
        o.material = materialFor(layer, ud.name);
        o.userData = { id, layer, name: ud.name, sex: 'f', base: o.material.color.clone() };
        // The female skin cannot fit the male muscles everywhere (slimmer arms and thighs), so it is drawn in a second
        // pass over the finished body: opaque it covers everything like a real skin; faded you look through it.
        if (layer === 'skin') o.layers.set(SKIN_OVER);
        o.updateMatrixWorld(true); const mw = o.matrixWorld.clone(); o.removeFromParent(); o.matrix.identity(); o.position.set(0, 0, 0); o.quaternion.identity(); o.scale.set(1, 1, 1); o.applyMatrix4(mw);
        (femGroups[layer] ??= Object.assign(new THREE.Group(), { name: 'female-' + layer })).add(o);
        parts.set(id, o);
      }
      for (const g of Object.values(femGroups)) root.add(g);
      onProgress?.('female', 1);
    })();
  }
  function femaleSkinOpaque() { return sex === 'f' && !!layerOn.skin && (opacity.skin ?? 1) >= 0.999 && !isolated; }
  function syncGroups() {
    for (const [l, g] of Object.entries(femGroups)) g.visible = sex === 'f' && !!layerOn[l];
  }
  // A part is on screen when its layer and body match and it is not hidden.
  function shown(o) { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; }

  // ---- state ----
  let selected = null; const hidden = new Set(); let isolated = null; const opacity = {};
  const hl = new THREE.Color(0x4C8DFF);

  function applyLook(mesh) {
    const { layer, base } = mesh.userData;
    const m = mesh.material;
    const op = opacity[layer] ?? 1;
    const isSel = mesh === selected;
    const inIso = !isolated || isolated.has(mesh.userData.id);
    const sameLayer = !isolated?.layer || isolated.layer === layer;
    const sexOk = !mesh.userData.sex || mesh.userData.sex === sex;
    mesh.visible = sexOk && !hidden.has(mesh.userData.id) && (inIso || (!!isolated?.ghost && sameLayer));
    const ghost = isolated && !inIso;
    const a = ghost ? (isolated.alpha ?? 0.08) : op;
    const t = a < 0.999;
    if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } // the shader forces alpha = 1 when compiled as opaque
    m.opacity = a; m.depthWrite = true;
    m.color.copy(base); if (isSel) m.color.lerp(hl, 0.55);
    m.emissive.set(isSel ? 0x10306a : 0x000000);
    mesh.renderOrder = a < 0.999 ? 1 : 0;
  }
  const refresh = () => parts.forEach(applyLook);

  // ---- picking: tap (not drag) selects ----
  const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2();
  ray.layers.enableAll();   // the female skin is on its own render layer
  let down = null;
  canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  canvas.addEventListener('pointerup', e => {
    if (!down) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y); down = null;
    if (moved > 6) return;
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(root.children, true).filter(h => shown(h.object) && h.object.material.opacity > 0.3);
    // an opaque female skin is drawn over everything, so a tap on it means the skin
    const over = hits.find(h => h.object.layers.mask === 1 << SKIN_OVER);
    if (femaleSkinOpaque() && !over) { select(null, true); return; }
    select((over ?? hits[0])?.object.userData.id ?? null, true);
  });

  function select(id, fromTap = false) {
    const prev = selected; selected = id ? parts.get(id) ?? null : null;
    if (prev) applyLook(prev); if (selected) applyLook(selected);
    onPick?.(selected ? { id: selected.userData.id, name: selected.userData.name, layer: selected.userData.layer } : null, fromTap);
  }

  // ---- camera tween ----
  let tween = null;
  function flyTo(target, pos, ms = 700) {
    tween = { t0: performance.now(), ms, ft: controls.target.clone(), fp: camera.position.clone(), tt: target.clone(), tp: pos.clone() };
  }
  function focus(id) {
    const m = parts.get(id); if (!m) return;
    const box = new THREE.Box3().setFromObject(m); const c = box.getCenter(new THREE.Vector3());
    flyTo(c, c.clone().add(viewDir().multiplyScalar(fitDistance(box))));
  }
  // Look at a structure from the side it lies on (front, back, left or right of the body axis).
  function sideDir(c) {
    const body = new THREE.Box3().setFromObject(root).getCenter(new THREE.Vector3());
    const dx = c.x - body.x, dz = c.z - (body.z - 0.02);
    const v = Math.abs(dz) > Math.abs(dx) * 0.6 || Math.abs(dx) < 0.12 ? new THREE.Vector3(dx * 0.5, 0, Math.sign(dz) || 1) : new THREE.Vector3(Math.sign(dx), 0, dz * 0.5);
    v.y = 0.12; return v.normalize();
  }
  function spotlight(id) {
    const m = parts.get(id); if (!m) return;
    isolated = Object.assign(new Set([id]), { ghost: true, alpha: 0.13, layer: m.userData.layer });
    refresh(); select(id);
    const box = new THREE.Box3().setFromObject(m); const c = box.getCenter(new THREE.Vector3());
    flyTo(c, c.clone().add(sideDir(c).multiplyScalar(fitDistance(box) * 1.6)));
  }
  // Keep the current direction unless we look from far above or below; then come back to the front.
  function viewDir() {
    const d = camera.position.clone().sub(controls.target).normalize();
    return Math.abs(d.y) > 0.55 ? new THREE.Vector3(d.x, 0.12, d.z).normalize() : d;
  }
  // Distance at which a box fills ~70% of the smaller screen side.
  function fitDistance(box) {
    const r = box.getSize(new THREE.Vector3()).length() / 2;
    const v = THREE.MathUtils.degToRad(camera.fov) / 2;
    const h = Math.atan(Math.tan(v) * camera.aspect);
    return Math.max(r / Math.sin(Math.min(v, h)) / 0.7, 0.3);
  }

  // ---- loop ----
  let running = true;
  renderer.setAnimationLoop(() => {
    if (!running) return;
    if (tween) {
      const k = Math.min(1, (performance.now() - tween.t0) / tween.ms); const e = 1 - Math.pow(1 - k, 3);
      controls.target.lerpVectors(tween.ft, tween.tt, e); camera.position.lerpVectors(tween.fp, tween.tp, e);
      if (k >= 1) tween = null;
    }
    controls.update();
    // An opaque female skin hides the whole body, also the male limbs that are wider than its silhouette: draw only the skin.
    const skinOnly = femaleSkinOpaque();
    camera.layers.set(0); if (!skinOnly) renderer.render(scene, camera); else renderer.clear();
    if (sex === 'f' && layerOn.skin) {
      renderer.autoClear = false; renderer.clearDepth();
      camera.layers.set(SKIN_OVER); renderer.render(scene, camera);
      renderer.autoClear = true; camera.layers.set(0);
    }
  });

  for (const l of initialLayers) { layerOn[l] = true; await loadLayer(l); }
  refresh();

  return {
    async setLayer(layer, on) { layerOn[layer] = on; if (on) await loadLayer(layer); if (layerGroups[layer]) layerGroups[layer].visible = on; syncGroups(); },
    async setSex(s) {
      sex = s === 'f' ? 'f' : 'm';
      if (sex === 'f') await loadFemale();
      syncGroups(); refresh();
      if (selected && !shown(selected)) select(null);
    },
    layerVisible: l => !!layerGroups[l]?.visible,
    setOpacity(layer, v) { opacity[layer] = v; refresh(); },
    select: id => { select(id); if (id) focus(id); },
    focus,
    hide(id) { hidden.add(id); if (selected?.userData.id === id) select(null); refresh(); },
    isolate(ids, ghost = true, alpha = 0.08) { isolated = ids ? Object.assign(new Set(ids), { ghost, alpha }) : null; refresh(); if (ids?.length === 1) focus(ids[0]); },
    showAll() { hidden.clear(); isolated = null; refresh(); },
    reset() { this.showAll(); select(null); flyTo(home.target, home.pos); },
    view(side) {
      const d = 3.6, t = home.target;
      const p = { front: [0, 0.1, d], back: [0, 0.1, -d], left: [d, 0.1, 0], right: [-d, 0.1, 0], top: [0, d, 0.01] }[side];
      flyTo(t, new THREE.Vector3(t.x + p[0], t.y + p[1], t.z + p[2]));
    },
    list: () => [...parts.values()].map(m => ({ id: m.userData.id, name: m.userData.name, layer: m.userData.layer, sex: m.userData.sex })),
    hiddenCount: () => hidden.size + (isolated ? 1 : 0),
    isIsolated: () => !!isolated,
    // Structures whose bounding boxes are closest to this one (visible layers only): "what lies next to it".
    neighbors(id, n = 8) {
      const m = parts.get(id); if (!m) return [];
      const c = new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3());
      const box = new THREE.Box3();
      return [...parts.values()]
        .filter(o => o !== m && shown(o))
        .map(o => ({ o, d: box.setFromObject(o).distanceToPoint(c) }))
        .sort((a, b) => a.d - b.d).slice(0, n)
        .map(({ o }) => ({ id: o.userData.id, name: o.userData.name, layer: o.userData.layer }));
    },
    focusMany(ids) {
      const box = new THREE.Box3(); ids.forEach(i => parts.get(i) && box.expandByObject(parts.get(i)));
      if (box.isEmpty()) return;
      const c = box.getCenter(new THREE.Vector3());
      flyTo(c, c.clone().add(viewDir().multiplyScalar(fitDistance(box))));
    },
    pause(p) { running = !p; },
    _debug: () => ({ parts, isolated, opacity }),
    spotlight,
    setInset(px) { insetBottom = px || 0; resize(); },
    dispose() { renderer.setAnimationLoop(null); renderer.dispose(); },
  };
}
