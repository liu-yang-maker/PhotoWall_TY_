/*
 * christmas.js
 * 2026 圣诞双室互动小屋主入口：
 * - Three.js 0.160.0 + ACESFilmic + PCFSoftShadowMap + UnrealBloomPass
 * - OrbitControls（带平滑视角预设运镜：全景 / 客厅 / 卧室 / 照片墙）
 * - Raycaster 统一悬停提示与点击互动
 * - 照片故事灯箱、圣诞信笺弹窗、音频控制与移动端性能优化
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import { createRoomsAndSnow } from './christmas-rooms.js';
import { createProps } from './christmas-props.js';
import { createCats } from './christmas-cats.js';
import { createPhotoSystem } from './christmas-photos.js';
import { createAudioEngine } from './christmas-audio.js';

const LOVE_START = new Date('2025-11-22');
const IS_MOBILE = window.matchMedia('(max-width: 760px)').matches || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function computeLoveDays() {
    return Math.max(1, Math.floor((Date.now() - LOVE_START.getTime()) / 86400000));
}

const VIEW_PRESETS = {
    overview: {
        pos: new THREE.Vector3(0.1, 6.2, 11.6),
        target: new THREE.Vector3(0.0, 1.35, -0.35),
        badge: 'HOME',
        name: '冬夜暖居全景',
        en: 'TWO ROOMS · ONE SNOWY NIGHT',
        desc: '窗外是北京冬夜的雪，屋里是圣诞树、跳动的炉火、挂满回忆的墙，和满屋子溜达的鸣人与来宝。',
        tips: ['✦ 点圣诞树换灯效', '✦ 点壁炉添柴', '✦ 点照片看回忆', '✦ 点小猫互动']
    },
    living: {
        pos: new THREE.Vector3(-1.35, 3.35, 5.9),
        target: new THREE.Vector3(-2.65, 1.35, -1.25),
        badge: 'LIVING',
        name: '客厅 · 壁炉与圣诞树',
        en: 'FIREPLACE · TREE · HOT COCOA',
        desc: '落地窗外落着细雪，壁炉上挂着 T、Y 和鸣人、来宝的圣诞袜，茶几上两杯热可可正冒着热气。',
        tips: ['✦ 点茶几礼物盒读信', '✦ 点圣诞树换 3 种光', '✦ 点毛线球逗猫', '✦ 点壁炉加柴火']
    },
    bedroom: {
        pos: new THREE.Vector3(1.55, 3.25, 5.75),
        target: new THREE.Vector3(3.3, 1.28, -0.35),
        badge: 'BEDROOM',
        name: '卧室 · 暖灯与雪景飘窗',
        en: 'WARM LAMP · STARLIGHT · BAY WINDOW',
        desc: '温暖的双人床、床头摇曳的拍立得与星空投影仪，还有窗台前软软的垫子和两只猫的专属小窝。',
        tips: ['✦ 点台灯切睡前微光', '✦ 点星空投影仪开关', '✦ 点床头拍立得看图', '✦ 呼唤小猫回卧室']
    },
    gallery: {
        pos: new THREE.Vector3(-0.75, 2.25, 1.65),
        target: new THREE.Vector3(-0.72, 2.02, -3.02),
        badge: 'MEMORIES',
        name: '我们的回忆照片墙',
        en: 'THE DAYS WE WALKED TOGETHER',
        desc: '串灯微光下挂着去年圣诞、迎接两只小猫以及这一年走过城市里的笑脸，点开每一张都能重温那天的故事。',
        tips: ['✦ 点击相框看高清原图', '✦ 底部可一键换批回忆', '✦ 卧室床头也有拍立得']
    }
};

// ---------- DOM 引用 ----------
const canvas = document.getElementById('scene');
const loaderEl = document.getElementById('loader');
const fallbackEl = document.getElementById('fallback');
const loveDaysEl = document.getElementById('loveDays');
const letterDaysEl = document.getElementById('letterDays');
const roomNav = document.getElementById('roomNav');
const navGlider = document.getElementById('navGlider');
const hoverTag = document.getElementById('hoverTag');
const bubbleEl = document.getElementById('bubble');

const rcBadge = document.getElementById('rcBadge');
const rcName = document.getElementById('rcName');
const rcEn = document.getElementById('rcEn');
const rcDesc = document.getElementById('rcDesc');
const rcTips = document.getElementById('rcTips');

const bgmBtn = document.getElementById('bgmBtn');
const ambBtn = document.getElementById('ambBtn');
const callCatsBtn = document.getElementById('callCatsBtn');
const shufflePhotosBtn = document.getElementById('shufflePhotosBtn');
const letterBtn = document.getElementById('letterBtn');
const moodBtn = document.getElementById('moodBtn');
const moodLabel = document.getElementById('moodLabel');

const photoModal = document.getElementById('photoModal');
const pmImg = document.getElementById('pmImg');
const pmDate = document.getElementById('pmDate');
const pmTitle = document.getElementById('pmTitle');
const pmDesc = document.getElementById('pmDesc');
const pmIndex = document.getElementById('pmIndex');
const pmPrev = document.getElementById('pmPrev');
const pmNext = document.getElementById('pmNext');
const pmClose = document.getElementById('pmClose');

const letterModal = document.getElementById('letterModal');
const lmClose = document.getElementById('lmClose');

const days = computeLoveDays();
if (loveDaysEl) loveDaysEl.textContent = String(days);
if (letterDaysEl) letterDaysEl.textContent = String(days);

// ---------- 音频引擎 ----------
const audio = createAudioEngine(document.getElementById('bgmAudio'));

bgmBtn?.addEventListener('click', async () => {
    const on = await audio.toggleBgm();
    bgmBtn.setAttribute('aria-pressed', String(on));
});

ambBtn?.addEventListener('click', () => {
    const on = audio.toggleAmbient();
    ambBtn.setAttribute('aria-pressed', String(on));
});

// ---------- 初始化 Three.js ----------
let renderer;
try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !IS_MOBILE, powerPreference: 'high-performance' });
} catch (err) {
    console.error('WebGL init failed:', err);
    loaderEl?.classList.add('done');
    if (fallbackEl) fallbackEl.hidden = false;
    throw err;
}

const PR = Math.min(window.devicePixelRatio || 1, IS_MOBILE ? 1.6 : 2);
renderer.setPixelRatio(PR);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.84;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#070c17');
scene.fog = new THREE.FogExp2('#070c17', 0.025);

// 环境反射贴图（柔和弱反射，保留冬夜暗部层次）
const pmrem = new THREE.PMREMGenerator(renderer);
const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
scene.environment = envRT.texture;
scene.environmentIntensity = 0.09;
pmrem.dispose();

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 60);
camera.position.copy(VIEW_PRESETS.overview.pos);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.copy(VIEW_PRESETS.overview.target);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.maxPolarAngle = Math.PI * 0.485;
controls.minPolarAngle = 0.22;
controls.minDistance = 2.6;
controls.maxDistance = 17.5;
controls.enablePan = true;
controls.panSpeed = 0.6;
controls.update();

// 后处理（柔和泛光让灯串、炉火与星辰更梦幻）
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    IS_MOBILE ? 0.26 : 0.34,
    0.58,
    0.78
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// ---------- 全局层次布光（冬夜静谧冷蓝 vs 室内壁炉与台灯暖金） ----------
const hemiLight = new THREE.HemisphereLight('#5c7eb0', '#2b1c15', 0.28);
scene.add(hemiLight);

const moonDir = new THREE.DirectionalLight('#7ea6db', 0.42);
moonDir.position.set(-10, 12, -9);
moonDir.castShadow = true;
moonDir.shadow.mapSize.set(IS_MOBILE ? 1024 : 2048, IS_MOBILE ? 1024 : 2048);
moonDir.shadow.camera.near = 2;
moonDir.shadow.camera.far = 30;
moonDir.shadow.camera.left = -9;
moonDir.shadow.camera.right = 9;
moonDir.shadow.camera.top = 8;
moonDir.shadow.camera.bottom = -8;
moonDir.shadow.bias = -0.0005;
scene.add(moonDir);

// 客厅柔暖顶光补光（温和托底，让壁炉与圣诞树成为视觉主角）
const livingFill = new THREE.PointLight('#ffcf91', 0.95, 9.0, 1.65);
livingFill.position.set(-2.2, 3.25, 0.35);
scene.add(livingFill);

// 卧室柔暖顶光补光
const bedroomFill = new THREE.PointLight('#ffd49e', 0.72, 8.2, 1.65);
bedroomFill.position.set(2.9, 3.25, 0.2);
scene.add(bedroomFill);

// ---------- 3D 气泡反馈 ----------
let bubbleWorldPos = null;
let bubbleTimer = 0;

function showBubble(worldPos, title, text, duration = 3.6) {
    if (!bubbleEl) return;
    bubbleWorldPos = worldPos ? worldPos.clone() : new THREE.Vector3(0, 2, 0);
    bubbleTimer = duration;
    bubbleEl.innerHTML = `<b>${title}</b>${text}`;
    bubbleEl.hidden = false;
    updateBubblePosition();
}

function updateBubblePosition() {
    if (!bubbleEl || bubbleEl.hidden || !bubbleWorldPos) return;
    const p = bubbleWorldPos.clone().project(camera);
    if (p.z > 1) {
        bubbleEl.style.opacity = '0';
        return;
    }
    const x = (p.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-p.y * 0.5 + 0.5) * window.innerHeight;
    bubbleEl.style.opacity = '1';
    bubbleEl.style.left = `${Math.max(90, Math.min(window.innerWidth - 90, x))}px`;
    bubbleEl.style.top = `${Math.max(80, Math.min(window.innerHeight - 110, y))}px`;
}

// ---------- 弹窗控制 ----------
let currentPhotos = [];
let currentPhotoIdx = 0;

function openPhotoModal(slotIndex) {
    currentPhotos = photoSystem.getActivePhotos();
    if (!currentPhotos.length) return;
    currentPhotoIdx = Math.max(0, Math.min(slotIndex, currentPhotos.length - 1));
    renderPhotoModal();
    photoModal.hidden = false;
    document.body.style.overflow = 'hidden';
}

function renderPhotoModal() {
    const item = currentPhotos[currentPhotoIdx];
    if (!item) return;
    pmImg.src = item.fullUrl;
    pmImg.onerror = () => { pmImg.src = item.thumbUrl; };
    pmDate.textContent = item.dateDisplay || item.dateKey;
    pmTitle.textContent = item.title;
    pmDesc.textContent = item.description;
    pmIndex.textContent = `${currentPhotoIdx + 1} / ${currentPhotos.length}`;
}

function closeModals() {
    photoModal.hidden = true;
    letterModal.hidden = true;
    document.body.style.overflow = '';
}

function openLetterModal() {
    letterModal.hidden = false;
    document.body.style.overflow = 'hidden';
}

pmPrev?.addEventListener('click', () => {
    if (!currentPhotos.length) return;
    currentPhotoIdx = (currentPhotoIdx - 1 + currentPhotos.length) % currentPhotos.length;
    audio.playPaper();
    renderPhotoModal();
});
pmNext?.addEventListener('click', () => {
    if (!currentPhotos.length) return;
    currentPhotoIdx = (currentPhotoIdx + 1) % currentPhotos.length;
    audio.playPaper();
    renderPhotoModal();
});
pmClose?.addEventListener('click', closeModals);
lmClose?.addEventListener('click', closeModals);
photoModal?.addEventListener('click', (e) => { if (e.target === photoModal) closeModals(); });
letterModal?.addEventListener('click', (e) => { if (e.target === letterModal) closeModals(); });
window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModals();
    if (!photoModal.hidden && e.key === 'ArrowLeft') pmPrev?.click();
    if (!photoModal.hidden && e.key === 'ArrowRight') pmNext?.click();
});

// ---------- 组装子模块 ----------
const rooms = createRoomsAndSnow(scene, { isMobile: IS_MOBILE, reducedMotion: REDUCED });

let targetExposure = 0.84;
let targetLivingFill = 0.95;
let targetBedroomFill = 0.72;

const props = createProps(scene, {
    loveDays: days,
    audio,
    onOpenLetter: openLetterModal,
    onBubble: showBubble,
    onMoodChange: (isSleep) => {
        document.body.dataset.mood = isSleep ? 'sleep' : 'warm';
        targetExposure = isSleep ? 0.68 : 0.84;
        targetLivingFill = isSleep ? 0.35 : 0.95;
        targetBedroomFill = isSleep ? 0.22 : 0.72;
        moodBtn?.classList.toggle('is-active', isSleep);
        if (moodLabel) moodLabel.textContent = isSleep ? '暖夜明亮' : '睡前微光';
    }
});

const cats = createCats(scene, { audio, onBubble: showBubble });
const photoSystem = createPhotoSystem(scene, { audio, onOpenPhoto: openPhotoModal, onBubble: showBubble });
photoSystem.load();

const allInteractives = [...props.interactives, ...cats.interactives, ...photoSystem.interactives];

// ---------- 视角预设平滑运镜 ----------
let currentView = 'overview';
let camAnim = null;

function easeOutCubic(x) {
    return 1 - Math.pow(1 - x, 3);
}

function moveNavGlider(activeBtn) {
    if (!navGlider || !activeBtn) return;
    navGlider.style.width = `${activeBtn.offsetWidth}px`;
    navGlider.style.transform = `translateX(${activeBtn.offsetLeft - 4}px)`;
}

function switchView(viewKey, animate = true) {
    const preset = VIEW_PRESETS[viewKey];
    if (!preset) return;
    currentView = viewKey;
    document.body.dataset.view = viewKey;

    if (rcBadge) rcBadge.textContent = preset.badge;
    if (rcName) rcName.textContent = preset.name;
    if (rcEn) rcEn.textContent = preset.en;
    if (rcDesc) rcDesc.textContent = preset.desc;
    if (rcTips) rcTips.innerHTML = preset.tips.map((t) => `<span>${t}</span>`).join('');

    roomNav?.querySelectorAll('button').forEach((btn) => {
        const isAct = btn.dataset.view === viewKey;
        btn.classList.toggle('active', isAct);
        if (isAct) moveNavGlider(btn);
    });

    if (!animate || REDUCED) {
        camera.position.copy(preset.pos);
        controls.target.copy(preset.target);
        controls.update();
        camAnim = null;
        return;
    }

    camAnim = {
        t: 0,
        dur: 0.95,
        fromPos: camera.position.clone(),
        toPos: preset.pos.clone(),
        fromTarget: controls.target.clone(),
        toTarget: preset.target.clone()
    };
}

roomNav?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-view]');
    if (!btn) return;
    switchView(btn.dataset.view, true);
});

controls.addEventListener('start', () => {
    // 用户手动拖拽时立即交还相机控制权
    camAnim = null;
});

// 底部快捷工具
callCatsBtn?.addEventListener('click', () => cats.callCats(currentView));
shufflePhotosBtn?.addEventListener('click', () => photoSystem.shufflePhotos());
letterBtn?.addEventListener('click', () => {
    audio.playGift();
    openLetterModal();
});
moodBtn?.addEventListener('click', () => {
    const next = !props.getSleepMood();
    props.setSleepMood(next);
    audio.playSwitch();
});

// 初始滑块定位
requestAnimationFrame(() => {
    const activeBtn = roomNav?.querySelector('button.active');
    moveNavGlider(activeBtn);
});

// ---------- Raycaster 悬停与点击交互 ----------
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downX = 0;
let downY = 0;
let hoveredRoot = null;

function pickInteractive(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(allInteractives, true);
    for (const hit of hits) {
        const root = hit.object.userData.interactiveRoot;
        if (root && root.userData.interactive) {
            return { root, point: hit.point };
        }
    }
    return null;
}

canvas.addEventListener('pointermove', (e) => {
    if (IS_MOBILE || !photoModal.hidden || !letterModal.hidden) return;
    const hit = pickInteractive(e.clientX, e.clientY);
    if (hit) {
        hoveredRoot = hit.root;
        canvas.classList.add('is-hovering');
        if (hoverTag) {
            hoverTag.textContent = hit.root.userData.interactive.name;
            hoverTag.style.left = `${e.clientX}px`;
            hoverTag.style.top = `${e.clientY}px`;
            hoverTag.hidden = false;
        }
    } else {
        hoveredRoot = null;
        canvas.classList.remove('is-hovering');
        if (hoverTag) hoverTag.hidden = true;
    }
});

canvas.addEventListener('pointerdown', (e) => {
    downX = e.clientX;
    downY = e.clientY;
});

canvas.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 7) return;
    if (!photoModal.hidden || !letterModal.hidden) return;
    const hit = pickInteractive(e.clientX, e.clientY);
    if (hit) {
        const meta = hit.root.userData.interactive;
        meta.onClick?.(hit.point);
    }
});

// ---------- 窗口自适应与后台暂停 ----------
window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    composer.setSize(w, h);
    const activeBtn = roomNav?.querySelector('button.active');
    moveNavGlider(activeBtn);
});

let paused = false;
document.addEventListener('visibilitychange', () => {
    paused = document.hidden;
    if (!paused) clock.getDelta();
});

// ---------- 主渲染循环 ----------
const clock = new THREE.Clock();
let elapsed = 0;

function animate() {
    requestAnimationFrame(animate);
    if (paused) return;

    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;

    // 相机预设平滑过渡
    if (camAnim) {
        camAnim.t += dt / camAnim.dur;
        const u = easeOutCubic(Math.min(1, camAnim.t));
        camera.position.lerpVectors(camAnim.fromPos, camAnim.toPos, u);
        controls.target.lerpVectors(camAnim.fromTarget, camAnim.toTarget, u);
        if (camAnim.t >= 1) camAnim = null;
    }

    // 柔和氛围光照过渡
    renderer.toneMappingExposure += (targetExposure - renderer.toneMappingExposure) * Math.min(1, dt * 3.5);
    livingFill.intensity += (targetLivingFill - livingFill.intensity) * Math.min(1, dt * 3.5);
    bedroomFill.intensity += (targetBedroomFill - bedroomFill.intensity) * Math.min(1, dt * 3.5);

    // 悬停相框微抬反馈
    for (const s of photoSystem.slots) {
        const isHover = hoveredRoot === s.group;
        if (s.kind === 'wall') {
            const wantZ = s.baseZ + (isHover ? 0.08 : 0);
            s.group.position.z += (wantZ - s.group.position.z) * Math.min(1, dt * 10);
        } else {
            const wantX = s.baseX - (isHover ? 0.08 : 0);
            s.group.position.x += (wantX - s.group.position.x) * Math.min(1, dt * 10);
        }
    }

    rooms.update(dt, elapsed);
    props.update(dt, elapsed);
    cats.update(dt, elapsed);
    photoSystem.update(dt, elapsed);

    controls.update();
    composer.render();

    // 气泡计时与投影跟随
    if (bubbleTimer > 0) {
        bubbleTimer -= dt;
        updateBubblePosition();
        if (bubbleTimer <= 0 && bubbleEl) bubbleEl.hidden = true;
    }
}

// 渲染首帧后淡出加载屏
animate();
setTimeout(() => {
    loaderEl?.classList.add('done');
}, 480);
