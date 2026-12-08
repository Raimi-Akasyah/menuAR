'use strict';
const byId = id => document.getElementById(id);
const scene = document.querySelector('a-scene');
const startButton = byId('start-camera');
const stopButton = byId('stop-camera');
const spinButton = byId('toggle-rotation');
const menu = [
  { assetId: 'asset-burger', name: 'Burger', price: 'RM 12.00', description: 'Stylised burger preview. Fictional demo item.' },
  { assetId: 'asset-iced-latte', name: 'Iced Latte', price: 'RM 9.00', description: 'Stylised iced latte preview. Fictional demo item.' },
  { assetId: 'asset-red-velvet', name: 'Red Velvet', price: 'RM 11.00', description: 'Stylised red velvet cake preview. Fictional demo item.' }
];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const failedModels = new Set();
let system, started = false, ready = false, ended = false, timer;
let activeTarget = -1, lastItem = -1, spinning = !reducedMotion.matches;
let animationStarted = false;

function status(message) { byId('status').textContent = message; }
function modelStatus() {
  byId('model-status').textContent = failedModels.size
    ? '3D unavailable: ' + [...failedModels].map(i => menu[i].name).join(', ') + '. Normal menu still works.' : '';
}
function updateCard(i, tracking) {
  lastItem = i;
  byId('item-name').textContent = menu[i].name;
  byId('item-price').textContent = menu[i].price;
  byId('item-description').textContent = menu[i].description;
  byId('tracking-status').textContent = tracking
    ? 'Image detected.' + (failedModels.has(i) ? ' 3D unavailable.' : '')
    : 'Last viewed — not currently tracking.';
  byId('info-card').hidden = false;
}
function applyRotation() {
  spinButton.textContent = spinning ? 'Pause rotation' : 'Resume rotation';
  spinButton.setAttribute('aria-pressed', String(spinning));
  if (!ready) return;
  document.querySelectorAll('.spinner').forEach(spinner => {
    if (spinning && !animationStarted) spinner.emit('spin-start');
    else spinner.emit(spinning ? 'spin-resume' : 'spin-pause');
  });
  if (spinning) animationStarted = true;
}
spinButton.addEventListener('click', () => { spinning = !spinning; applyRotation(); });
function motionChanged(event) { if (event.matches) { spinning = false; applyRotation(); } }
if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', motionChanged);
else reducedMotion.addListener(motionChanged);

function cleanup() {
  clearTimeout(timer);
  document.querySelectorAll('#ar-stage video').forEach(video => {
    if (video.srcObject && video.srcObject.getTracks) video.srcObject.getTracks().forEach(track => track.stop());
  });
  try { if (system && ready) system.stop(); }
  catch (error) { console.error('AR stop failed; camera tracks were stopped separately.', error); }
  ready = false;
}
function openMenu(message) {
  byId('loading-panel').hidden = true;
  if (started) { ended = true; cleanup(); }
  document.body.classList.remove('ar-active');
  stopButton.disabled = true; spinButton.disabled = true;
  activeTarget = -1;
  if (lastItem >= 0) updateCard(lastItem, false);
  byId('info-card').hidden = true;
  if (message) status(message);
}
function showNormalMenu(event) {
  event.preventDefault();
  openMenu(started ? 'Camera stopped. Reload to start AR again.' : 'Normal menu. Camera is off.');
  byId('normal-menu').focus();
  byId('normal-menu').scrollIntoView({ block: 'start' });
}
byId('view-menu').addEventListener('click', showNormalMenu);
byId('card-menu-link').addEventListener('click', showNormalMenu);
byId('loading-menu-link').addEventListener('click', showNormalMenu);
stopButton.addEventListener('click', () => openMenu('Camera stopped. Reload to start AR again.'));
byId('reload-page').addEventListener('click', () => window.location.reload());

menu.forEach((item, i) => {
  byId('target-' + i).addEventListener('targetFound', () => {
    if (!ready || ended) return;
    activeTarget = i; updateCard(i, true);
  });
  byId('target-' + i).addEventListener('targetLost', () => {
    if (activeTarget === i) { activeTarget = -1; updateCard(i, false); }
  });
  const fail = event => {
    failedModels.add(i); modelStatus();
    if (lastItem === i) updateCard(i, activeTarget === i);
    console.error('Model/asset failed for ' + item.name, event);
  };
  byId('model-' + i).addEventListener('model-error', fail);
  byId(item.assetId).addEventListener('error', fail);
});
scene.addEventListener('arReady', () => {
  byId('loading-panel').hidden = true;
  ready = true;
  if (ended) { cleanup(); return; }
  clearTimeout(timer);
  stopButton.disabled = false; spinButton.disabled = false;
  status('Camera ready. Scan one printed food image.'); applyRotation();
});
scene.addEventListener('arError', event => {
  console.error('MindAR startup error', event.detail);
  openMenu('Camera failed. Check HTTPS and camera permission, then Reload. Normal menu works.');
});
function supported() {
  if (!window.isSecureContext) return 'AR requires HTTPS (or localhost for local development).';
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return 'Camera API is unavailable in this browser.';
  const canvas = document.createElement('canvas');
  let gl;
  try { gl = canvas.getContext('webgl2') || canvas.getContext('webgl'); }
  catch (error) { console.error('WebGL check failed', error); }
  if (!gl) return 'WebGL is unavailable. Try a compatible browser/device.';
  const lose = gl.getExtension('WEBGL_lose_context');
  if (lose) lose.loseContext();
  if (!window.AFRAME) return 'A-Frame failed to load. Check the connection and Reload.';
  return '';
}
function init() {
  const problem = supported();
  if (problem) { status(problem + ' Use the normal menu below.'); return; }
  system = scene.systems && scene.systems['mindar-image-system'];
  if (!system) { status('MindAR failed to load. Check connection and Reload, or use menu.'); return; }
  startButton.disabled = false;
  status('Ready. Camera is off. The three small models preload together.');
}
startButton.addEventListener('click', () => {
  if (started || !system) return;
  started = true; startButton.disabled = true;
  byId('loading-panel').hidden = false;
  document.body.classList.add('ar-active');
  status('Starting camera and loading image targets…');
  timer = setTimeout(() => status('Still loading. Check connection and menu.mind. Use menu or Reload.'), 30000);
  try { system.start(); }
  catch (error) {
    console.error('Synchronous AR startup failure', error);
    openMenu('AR could not start. Use the normal menu or Reload to retry.');
  }
});
applyRotation();
if (!window.AFRAME) init();
else if (scene.hasLoaded) init();
else {
  scene.addEventListener('loaded', init, { once: true });
  setTimeout(() => {
    if (!scene.hasLoaded && !started) status('AR scene is slow. Check libraries/assets; normal menu works.');
  }, 20000);
}
window.addEventListener('pagehide', () => { ended = true; cleanup(); });
