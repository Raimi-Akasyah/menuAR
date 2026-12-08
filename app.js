'use strict';

const byId = id => document.getElementById(id);
const startButton = byId('start-scan');
const status = byId('status');
const arView = byId('ar-view');
const arStage = byId('ar-stage');
const itemCard = byId('item-card');
const scanHint = byId('scan-hint');
const menuSheet = byId('menu-sheet');
const modelAvailable = new Map();
let targetAvailable = false;
let scene;
let activeTarget = -1;
let sceneReady = false;
let closeWhenReady = false;

function setStatus(message) {
  status.textContent = message;
}

function makeMenuRow(item, compact) {
  const row = document.createElement('article');
  row.className = compact ? 'sheet-menu-item' : 'menu-item';

  const details = document.createElement('div');
  const name = document.createElement('h3');
  name.textContent = item.name;
  const description = document.createElement('p');
  description.textContent = item.desc;
  details.append(name, description);

  const price = document.createElement('strong');
  price.className = 'menu-price';
  price.textContent = item.price;
  row.append(details, price);
  return row;
}

function populateMenus() {
  const preview = byId('menu-list');
  const sheet = byId('sheet-menu-list');
  MENU.forEach(item => {
    preview.append(makeMenuRow(item, false));
    sheet.append(makeMenuRow(item, true));
  });
}

function setMenuOpen(open) {
  menuSheet.hidden = !open;
  if (open) byId('close-menu').focus();
  else if (!arView.hidden) byId('scan-menu').focus();
  else byId('open-menu').focus();
}

function checkLocalFile(path) {
  // Semak fail sendiri melalui pelayan projek, bukan melalui API luar.
  return fetch(path, { method: 'HEAD', cache: 'no-store' })
    .then(response => response.ok)
    .catch(() => false);
}

async function checkAssets() {
  const hasTarget = await checkLocalFile('./targets.mind');
  targetAvailable = hasTarget;
  MENU.forEach((item, index) => modelAvailable.set(index, item.modelEnabled === true));

  if (!hasTarget) {
    setStatus('Fail targets.mind belum ada. Ikut langkah compile dalam targets/README.txt dan simpan fail itu di folder utama.');
  } else if (MENU.some(item => !item.modelEnabled)) {
    setStatus('AR sedia. Model yang belum ditambah akan dipaparkan sebagai bentuk sementara.');
  } else {
    setStatus('AR sedia. Tekan “Mula Imbas” dan benarkan akses kamera.');
  }
}

function makeEntity(tag, attributes) {
  const entity = document.createElement(tag);
  Object.entries(attributes).forEach(([name, value]) => entity.setAttribute(name, value));
  return entity;
}

function showItem(index) {
  const item = MENU[index];
  activeTarget = index;
  byId('item-name').textContent = item.name;
  byId('item-desc').textContent = item.desc;
  byId('item-price').textContent = item.price;
  itemCard.hidden = false;
  scanHint.hidden = true;
}

function hideItem(index) {
  if (typeof index === 'number' && activeTarget !== index) return;
  activeTarget = -1;
  itemCard.hidden = true;
  scanHint.hidden = false;
}

function addTarget(sceneElement, item, index) {
  const target = makeEntity('a-entity', {
    'mindar-image-target': 'targetIndex: ' + index
  });
  const spinner = makeEntity('a-entity', {
    animation: 'property: rotation; to: 0 360 0; dur: 18000; easing: linear; loop: true'
  });
  const fallback = makeEntity('a-sphere', {
    radius: '0.28',
    position: '0 0 0.18',
    color: item.color,
    material: 'roughness: 0.72; metalness: 0.02'
  });
  spinner.append(fallback);

  if (modelAvailable.get(index)) {
    const model = makeEntity('a-entity', {
      'gltf-model': './models/' + item.model,
      position: '0 0 0.12',
      scale: item.scale + ' ' + item.scale + ' ' + item.scale,
      visible: 'false'
    });
    model.addEventListener('model-loaded', () => {
      fallback.setAttribute('visible', 'false');
      model.setAttribute('visible', 'true');
    });
    model.addEventListener('model-error', () => {
      fallback.setAttribute('visible', 'true');
      model.setAttribute('visible', 'false');
      setStatus('Model ' + item.name + ' tidak dapat dibuka. Bentuk sementara digunakan.');
    });
    spinner.append(model);
  }

  target.append(spinner);
  target.addEventListener('targetFound', () => showItem(index));
  target.addEventListener('targetLost', () => hideItem(index));
  sceneElement.append(target);
}

function stopUnreadyVideo() {
  const system = scene && scene.systems && scene.systems['mindar-image-system'];
  const video = system && system.video;
  if (!video) return;
  if (video.srcObject) {
    video.srcObject.getTracks().forEach(track => track.stop());
  }
  video.remove();
  system.video = null;
}

function handleArError() {
  if (sceneReady) {
    arStage.replaceChildren();
    scene = null;
    sceneReady = false;
  } else {
    stopUnreadyVideo();
  }
  closeWhenReady = false;
  arView.hidden = true;
  hideItem();
  startButton.disabled = false;
  byId('close-scan').disabled = false;
  setStatus('Kamera tidak dapat dimulakan. Pastikan laman dibuka melalui HTTPS atau localhost dan benarkan akses kamera.');
  startButton.focus();
}

function startScene() {
  if (!targetAvailable) {
    setStatus('Fail targets.mind belum ada. Compile fail itu dahulu; kamera tidak akan dibuka.');
    return;
  }
  if (!window.AFRAME) {
    setStatus('A-Frame tidak dapat dimuatkan. Semak sambungan internet dan muat semula halaman.');
    return;
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    setStatus('Kamera tidak tersedia. Buka laman melalui HTTPS atau localhost pada pelayar yang disokong.');
    return;
  }

  startButton.disabled = true;
  arView.hidden = false;
  hideItem();

  if (scene) {
    closeWhenReady = false;
    beginScene();
    return;
  }

  scene = makeEntity('a-scene', {
    embedded: '',
    'mindar-image': 'imageTargetSrc: ./targets.mind; autoStart: false; maxTrack: 1; uiLoading: no; uiScanning: no; uiError: no',
    'color-space': 'sRGB',
    renderer: 'colorManagement: true; physicallyCorrectLights: true',
    'vr-mode-ui': 'enabled: false',
    'device-orientation-permission-ui': 'enabled: false'
  });
  scene.addEventListener('arError', handleArError);
  scene.addEventListener('arReady', () => {
    sceneReady = true;
    if (closeWhenReady) closeScanner();
  }, { once: true });
  MENU.forEach((item, index) => addTarget(scene, item, index));
  scene.append(makeEntity('a-camera', {
    position: '0 0 0',
    'look-controls': 'enabled: false'
  }));
  arStage.append(scene);

  if (scene.hasLoaded) beginScene();
  else scene.addEventListener('loaded', beginScene, { once: true });
}

function beginScene() {
  const system = scene && scene.systems && scene.systems['mindar-image-system'];
  if (!system) {
    handleArError();
    setStatus('MindAR tidak dapat dimulakan. Semak sambungan internet dan muat semula halaman.');
    return;
  }
  try {
    Promise.resolve(system.start()).catch(handleArError);
  } catch (error) {
    handleArError();
  }
}

function closeScanner() {
  if (scene && !sceneReady) {
    closeWhenReady = true;
    setStatus('Kamera sedang dimulakan dan akan ditutup sebaik sedia.');
    byId('close-scan').disabled = true;
    return;
  }
  arView.hidden = true;
  arStage.replaceChildren();
  scene = null;
  sceneReady = false;
  closeWhenReady = false;
  byId('close-scan').disabled = false;
  startButton.disabled = false;
  setStatus('Imbasan ditutup. Tekan “Mula Imbas” untuk cuba lagi.');
}

populateMenus();
checkAssets();

startButton.addEventListener('click', startScene);
byId('close-scan').addEventListener('click', closeScanner);
byId('open-menu').addEventListener('click', () => setMenuOpen(true));
byId('scan-menu').addEventListener('click', () => setMenuOpen(true));
byId('item-menu').addEventListener('click', () => setMenuOpen(true));
byId('close-menu').addEventListener('click', () => setMenuOpen(false));
menuSheet.addEventListener('click', event => {
  if (event.target === menuSheet) setMenuOpen(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menuSheet.hidden) setMenuOpen(false);
});
window.addEventListener('pagehide', () => {
  if (sceneReady) arStage.replaceChildren();
  else stopUnreadyVideo();
});
