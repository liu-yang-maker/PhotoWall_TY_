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
import { createFloorPlanMinimap } from './christmas-minimap.js';

const LOVE_START = new Date('2025-11-22');
const IS_MOBILE = window.matchMedia('(max-width: 760px)').matches || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function computeLoveDays() {
    return Math.max(1, Math.floor((Date.now() - LOVE_START.getTime()) / 86400000));
}

const VIEW_PRESETS = {
    porch: {
        pos: new THREE.Vector3(-6.2, 1.85, 7.2),
        target: new THREE.Vector3(-6.2, 1.65, 2.5),
        badge: 'ENTRY',
        name: '雪夜入户门廊',
        en: 'WELCOME HOME · TONG & YANG',
        desc: '站在门外积雪台阶上，门廊暖灯亮着，可以先按响黄铜门铃，再点击大门或地面发光圆环推门走进去。',
        tips: ['✦ 点门框右侧黄铜门铃', '✦ 点大门推门走入玄关', '✦ 点地面发光点位一步步走']
    },
    overview: {
        pos: new THREE.Vector3(0.2, 8.6, 18.8),
        target: new THREE.Vector3(0.0, 3.55, -0.3),
        badge: 'VILLA',
        name: '双层圣诞暖居全景',
        en: '2 FLOORS · 6 ROOMS · ONE SNOWY NIGHT',
        desc: '一楼是玄关、暖光大客厅和鸣人与来宝的专属猫房；二楼是温馨主卧、双人科研书房与双人连坐电竞房。',
        tips: ['✦ 点任意地面金环走进去', '✦ 滚轮缩放近看细节', '✦ 两只猫会自己爬楼梯']
    },
    living: {
        pos: new THREE.Vector3(-2.3, 1.85, 3.15),
        target: new THREE.Vector3(-3.6, 1.48, -1.85),
        badge: '1F · LIVING',
        name: '1F 客厅 · 壁炉与圣诞树',
        en: 'FIREPLACE · TREE · PHOTO WALL',
        desc: '走进暖融融的客厅：六层覆雪圣诞树、跳动火星的砌砖壁炉、冒热气的棉花糖热可可，还有右墙挂满回忆的照片墙。',
        tips: ['✦ 点热可可碰杯/礼物盒读信', '✦ 点圣诞树换光/壁炉添柴', '✦ 点楼梯口发光环走上二楼']
    },
    catroom: {
        pos: new THREE.Vector3(4.5, 1.78, 2.75),
        target: new THREE.Vector3(6.15, 1.38, -1.25),
        badge: '1F · CATS',
        name: '1F 猫房 · 鸣人与来宝乐园',
        en: 'MINGREN & LAIBAO PLAYGROUND',
        desc: '透明太空舱猫爬架、空中猫跳台与吊桥、自动饮水机和猫隧道，点击食盆还能开圣诞金枪鱼罐头召唤小猫！',
        tips: ['✦ 点食盆开圣诞罐头', '✦ 点逗猫棒/猫隧道互动', '✦ 点右墙猫咪成长照']
    },
    bedroom: {
        pos: new THREE.Vector3(-6.75, 5.75, 2.45),
        target: new THREE.Vector3(-4.85, 5.15, -0.75),
        badge: '2F · BEDROOM',
        name: '2F 主卧 · 暖灯与雪景飘窗',
        en: 'WARM LAMP · STARLIGHT · SNOW GLOBE',
        desc: '竖条纹软包双人床、苏格兰格纹冬被、床头摇曳的拍立得与星空投影仪，飘窗上放着香薰蜡烛和水晶雪球。',
        tips: ['✦ 点香薰蜡烛/水晶雪球', '✦ 点台灯切全屋睡前微光', '✦ 点床头拍立得看回忆']
    },
    study: {
        pos: new THREE.Vector3(-0.65, 5.72, 2.35),
        target: new THREE.Vector3(-0.75, 5.15, -2.05),
        badge: '2F · STUDY',
        name: '2F 书房 · 双人科研书桌',
        en: 'DUAL DESK · BOOKSHELF · 2026 JOURNAL',
        desc: '面对雪景长窗的超长胡桃木双人书桌、书架上的博士帽与旅行地球仪，还有桌上的 2026 年度纪念手账与热茶。',
        tips: ['✦ 点地球仪看旅行足迹', '✦ 点博士帽/2026手账本', '✦ 点绿罩台灯/热茶小圆桌']
    },
    gaming: {
        pos: new THREE.Vector3(4.65, 5.72, 2.35),
        target: new THREE.Vector3(5.85, 5.18, -2.25),
        badge: '2F · GAMING',
        name: '2F 电竞房 · 双人连坐开黑',
        en: 'DUO SETUP · RGB · SCREENSAVER',
        desc: '晓彤粉白与洋蓝灰撞色双人电竞椅、双屏电脑、RGB 侧透主机与小冰柜零食角，圣诞夜也要一起双排。',
        tips: ['✦ 点墙面灯板换 3 种 RGB', '✦ 点双屏切换游戏/合照屏保', '✦ 点主机一键开关机/零食柜']
    }
};

const TOUR_SEQUENCE = [
    { spot: 'foyer', stay: 2.8, line: '推开大门走进玄关，换上暖乎乎的情侣毛绒拖鞋 🧦' },
    { spot: 'living', stay: 4.5, line: '走进 1F 客厅：壁炉烧得正旺，圣诞树、热可可和回忆墙都在等你 ✨' },
    { spot: 'catroom', stay: 4.2, line: '穿过圆拱门来到 1F 猫房，给鸣人和来宝开一罐圣诞金枪鱼罐头吧 🐾' },
    { spot: 'landing2f', stay: 2.2, line: '一阶一阶踏着暖光楼梯走上二楼，来看看我们的私密空间 🪜' },
    { spot: 'bedroom', stay: 4.5, line: '走进 2F 主卧：软包大床、星空投影、雪松香薰和飘窗水晶雪球 🌙' },
    { spot: 'study', stay: 4.2, line: '来到 2F 双人科研书房，转一转地球仪，翻翻 2026 年度手账 📖' },
    { spot: 'gaming', stay: 4.2, line: '走进 2F 双人电竞房，点击屏幕可以换成我们的合照屏保哦 🎮' },
    { view: 'overview', stay: 3.5, line: '整栋两层六室的 Room Tour 完成！随时点击地面发光圆环继续自由漫步 🎄' }
];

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
const brightnessSlider = document.getElementById('brightnessSlider');
const brightnessVal = document.getElementById('brightnessVal');
const tourBtn = document.getElementById('tourBtn');
const tourIco = document.getElementById('tourIco');
const tourLabel = document.getElementById('tourLabel');
const callCatsBtn = document.getElementById('callCatsBtn');
const shufflePhotosBtn = document.getElementById('shufflePhotosBtn');
const letterBtn = document.getElementById('letterBtn');
const moodBtn = document.getElementById('moodBtn');
const moodLabel = document.getElementById('moodLabel');
const entryBanner = document.getElementById('entryBanner');
const autoTourHeroBtn = document.getElementById('autoTourHeroBtn');
const enterHomeBtn = document.getElementById('enterHomeBtn');
const viewOverviewBtn = document.getElementById('viewOverviewBtn');
const pinLayer = document.getElementById('pinLayer');
const nearbyBar = document.getElementById('nearbyBar');
const tourHud = document.getElementById('tourHud');
const tourStepText = document.getElementById('tourStepText');
const tourCaption = document.getElementById('tourCaption');
const tourBarFill = document.getElementById('tourBarFill');
const tourSkipBtn = document.getElementById('tourSkipBtn');
const tourStopBtn = document.getElementById('tourStopBtn');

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
const journalModal = document.getElementById('journalModal');
const jmClose = document.getElementById('jmClose');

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
let brightnessFactor = 0.62;
renderer.toneMappingExposure = 0.56;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#050912');
scene.fog = new THREE.FogExp2('#050912', 0.026);

// 环境反射贴图（极柔和弱反射，保留深邃静谧的冬夜暗部层次）
const pmrem = new THREE.PMREMGenerator(renderer);
const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
scene.environment = envRT.texture;
scene.environmentIntensity = 0.045;
pmrem.dispose();

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 80);
camera.position.copy(VIEW_PRESETS.porch.pos);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.copy(VIEW_PRESETS.porch.target);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.rotateSpeed = 0.65;
controls.maxPolarAngle = Math.PI * 0.54;
controls.minPolarAngle = 0.18;
controls.minDistance = 0.35;
controls.maxDistance = 26.5;
controls.enablePan = true;
controls.panSpeed = 0.55;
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
const hemiLight = new THREE.HemisphereLight('#4b6c9c', '#22150f', 0.16);
scene.add(hemiLight);

const moonDir = new THREE.DirectionalLight('#6d94c9', 0.24);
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

// 客厅柔暖顶光补光（轻托底，让壁炉与圣诞树成为温暖主角）
const livingFill = new THREE.PointLight('#ffca85', 0.55, 11.0, 1.65);
livingFill.position.set(-3.2, 3.3, 0.4);
scene.add(livingFill);

// 二楼整体柔暖补光
const bedroomFill = new THREE.PointLight('#ffd094', 0.42, 11.0, 1.65);
bedroomFill.position.set(-2.5, 7.1, 0.4);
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
    if (journalModal) journalModal.hidden = true;
    document.body.style.overflow = '';
}

function openLetterModal() {
    letterModal.hidden = false;
    document.body.style.overflow = 'hidden';
}

function openJournalModal() {
    if (!journalModal) return;
    journalModal.hidden = false;
    document.body.style.overflow = 'hidden';
}

function isAnyModalOpen() {
    return !photoModal.hidden || !letterModal.hidden || (journalModal && !journalModal.hidden);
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
jmClose?.addEventListener('click', closeModals);
photoModal?.addEventListener('click', (e) => { if (e.target === photoModal) closeModals(); });
letterModal?.addEventListener('click', (e) => { if (e.target === letterModal) closeModals(); });
journalModal?.addEventListener('click', (e) => { if (e.target === journalModal) closeModals(); });
window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModals();
    if (!photoModal.hidden && e.key === 'ArrowLeft') pmPrev?.click();
    if (!photoModal.hidden && e.key === 'ArrowRight') pmNext?.click();
});

// ---------- 组装子模块 ----------
function hideEntryBanner() {
    entryBanner?.classList.add('hidden');
}

const rooms = createRoomsAndSnow(scene, {
    isMobile: IS_MOBILE,
    reducedMotion: REDUCED,
    onDoorClick: (isOpen, worldPos) => {
        audio.playDoor();
        hideEntryBanner();
        if (isOpen) {
            showBubble(worldPos, '欢迎回家', '大门向内缓缓推开，沿着地面发光点位走进家吧 ✨');
            if (currentSpot === 'porch' || currentView === 'porch') {
                setTimeout(() => walkToSpot('foyer'), 380);
            }
        } else {
            showBubble(worldPos, '入户大门', '轻轻关上门，把风雪留在屋外 ❄️');
        }
    }
});

let isSleepMode = false;
let targetExposure = 0.56;
let targetLivingFill = 0.55;
let targetBedroomFill = 0.42;

function recalcLightingTargets() {
    const moodMul = isSleepMode ? 0.72 : 1.0;
    targetExposure = 0.9 * brightnessFactor * moodMul;
    targetLivingFill = 0.88 * brightnessFactor * moodMul;
    targetBedroomFill = 0.68 * brightnessFactor * moodMul;
    scene.environmentIntensity = 0.072 * brightnessFactor * moodMul;
}

brightnessSlider?.addEventListener('input', () => {
    const pct = Number(brightnessSlider.value) || 62;
    brightnessFactor = pct / 100;
    if (brightnessVal) brightnessVal.textContent = `${pct}%`;
    recalcLightingTargets();
});
recalcLightingTargets();

const props = createProps(scene, {
    loveDays: days,
    audio,
    onOpenLetter: openLetterModal,
    onOpenJournal: openJournalModal,
    onBubble: showBubble,
    onTeaseCats: () => cats.callCats('catroom'),
    onMoodChange: (isSleep) => {
        isSleepMode = isSleep;
        document.body.dataset.mood = isSleep ? 'sleep' : 'warm';
        recalcLightingTargets();
        moodBtn?.classList.toggle('is-active', isSleep);
        if (moodLabel) moodLabel.textContent = isSleep ? '暖夜明亮' : '睡前微光';
    }
});

const cats = createCats(scene, { audio, onBubble: showBubble });
const photoSystem = createPhotoSystem(scene, {
    audio,
    onOpenPhoto: openPhotoModal,
    onBubble: showBubble,
    onWallpaperReady: (tex) => props.setGamingPhotoTexture?.(tex)
});
photoSystem.load();

// ---------- 3D 地面发光 Room Tour 步行点位网（含相邻可达图 + 增大热区 + 3D 悬浮路标） ----------
const waypointGroup = new THREE.Group();
scene.add(waypointGroup);
const waypointInteractives = [];
const waypointRings = [];

const WALK_SPOTS = {
    porch:     { floor: 1, view: 'porch',   ring: [-6.2, 0.08, 4.95], eye: [-6.2, 1.85, 7.2],  look: [-6.2, 1.55, 2.2],  short: '门廊',     label: '走到雪夜门廊外',            neighbors: ['foyer', 'living'] },
    foyer:     { floor: 1, view: 'living',  ring: [-6.0, 0.09, 2.55], eye: [-6.1, 1.82, 3.05], look: [-3.0, 1.45, -0.4], short: '玄关',     label: '走进玄关 · 换鞋挂大衣',     neighbors: ['living', 'porch', 'photowall'] },
    living:    { floor: 1, view: 'living',  ring: [-2.4, 0.09, 1.05], eye: [-3.15, 1.92, 3.65], look: [-0.95, 1.48, -1.45], short: '1F客厅',   label: '走到 1F 客厅 · 壁炉与圣诞树', neighbors: ['photowall', 'stairbot', 'catroom', 'foyer'] },
    photowall: { floor: 1, view: 'living',  ring: [-0.95, 0.09, -1.35], eye: [-0.95, 1.92, 0.15], look: [-0.95, 2.15, -3.4], short: '照片墙', label: '走近客厅回忆照片墙',         neighbors: ['living', 'stairbot', 'catroom'] },
    stairbot:  { floor: 1, view: 'living',  ring: [2.15, 0.09, 1.75], eye: [2.15, 1.82, 2.35], look: [2.15, 2.45, -2.0], short: '上二楼',   label: '沿 U 型楼梯走上二楼',       neighbors: ['landing2f', 'living', 'catroom'], isStair: true },
    catroom:   { floor: 1, view: 'catroom', ring: [5.25, 0.09, 1.45], eye: [4.35, 1.85, 3.15], look: [5.95, 1.38, -1.2], short: '1F猫房',   label: '穿过拱门走进 1F 猫房',       neighbors: ['stairbot', 'living'] },
    landing2f: { floor: 2, view: 'study',   ring: [1.12, 4.08, 1.75], eye: [1.12, 5.78, 2.25], look: [-0.6, 5.2, -1.5],  short: '2F楼梯口', label: '2F 楼梯走廊（可下楼）',      neighbors: ['study', 'gaming', 'bedroom', 'stairbot'], isStair: true },
    bedroom:   { floor: 2, view: 'bedroom', ring: [-5.75, 4.08, 1.75], eye: [-6.85, 5.8, 2.75], look: [-4.45, 5.15, -0.6], short: '2F主卧',  label: '走进 2F 温馨暖光主卧',       neighbors: ['study', 'landing2f'] },
    study:     { floor: 2, view: 'study',   ring: [-0.65, 4.08, 1.75], eye: [-0.65, 5.78, 2.85], look: [-0.75, 5.15, -2.0], short: '2F书房', label: '走进 2F 双人科研书房',       neighbors: ['bedroom', 'landing2f', 'gaming'] },
    gaming:    { floor: 2, view: 'gaming',  ring: [5.45, 4.08, 1.65], eye: [4.45, 5.78, 2.85], look: [5.85, 5.18, -2.15], short: '2F电竞房', label: '走进 2F 双人连坐电竞房',     neighbors: ['landing2f', 'study'] }
};

const pinElements = new Map();

Object.entries(WALK_SPOTS).forEach(([key, sp], idx) => {
    const wg = new THREE.Group();
    wg.position.set(...sp.ring);
    const isStair = !!sp.isStair;
    const ringCol = isStair ? '#8fe3ff' : '#ffd88a';

    // 增大视觉圆环与不可见大热区（半径 0.58，确保远近都轻松点中）
    const outer = new THREE.Mesh(
        new THREE.RingGeometry(0.28, 0.4, 28),
        new THREE.MeshBasicMaterial({ color: ringCol, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
    );
    outer.rotation.x = -Math.PI / 2;
    const inner = new THREE.Mesh(
        new THREE.CircleGeometry(0.16, 20),
        new THREE.MeshBasicMaterial({ color: '#fff8e3', transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false })
    );
    inner.rotation.x = -Math.PI / 2;
    const hitDisk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.58, 0.58, 0.25, 16),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hitDisk.position.y = 0.12;
    const chevron = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.075, 0),
        new THREE.MeshBasicMaterial({ color: ringCol, transparent: true, opacity: 0.92 })
    );
    chevron.position.y = 0.22;
    wg.add(outer, inner, hitDisk, chevron);

    const handleWaypointClick = () => {
        stopTour();
        hideEntryBanner();
        if (key === 'stairbot' && currentSpot === 'stairbot') {
            walkToSpot('landing2f');
        } else if (key === 'landing2f' && currentSpot === 'landing2f') {
            walkToSpot('stairbot');
        } else if (key === 'stairbot' && WALK_SPOTS[currentSpot]?.floor === 1) {
            walkToSpot('landing2f');
        } else if (key === 'landing2f' && WALK_SPOTS[currentSpot]?.floor === 2) {
            walkToSpot('stairbot');
        } else {
            walkToSpot(key);
        }
    };

    wg.userData.phase = idx * 0.85;
    wg.userData.chevron = chevron;
    wg.userData.spotKey = key;
    wg.userData.interactive = {
        type: 'waypoint',
        name: key === 'stairbot'
            ? '🪜 点击沿着楼梯走上二楼'
            : (key === 'landing2f' ? '🪜 2F 楼梯口 · 点击走下楼梯回一楼' : `👣 ${sp.label}`),
        onClick: handleWaypointClick
    };
    wg.traverse((ch) => { if (ch.isMesh) ch.userData.interactiveRoot = wg; });
    waypointGroup.add(wg);
    waypointInteractives.push(wg);
    waypointRings.push(wg);

    // 对应的 3D 悬浮点击路标（让用户一眼就能看到并点到相邻点位）
    if (pinLayer) {
        const pin = document.createElement('button');
        pin.type = 'button';
        pin.className = `walk-pin${isStair ? ' is-stair' : ''}`;
        pin.innerHTML = `<span class="pin-dot"></span><span>${sp.short}</span>`;
        pin.addEventListener('click', (ev) => {
            ev.stopPropagation();
            handleWaypointClick();
        });
        pinLayer.appendChild(pin);
        pinElements.set(key, pin);
    }
});

// 更新底部「附近可走去」快捷条，保证在任何位点都能一键走到相邻点位
function renderNearbyBar() {
    if (!nearbyBar) return;
    if (tourActive || currentView === 'overview') {
        nearbyBar.innerHTML = '';
        return;
    }
    const cur = WALK_SPOTS[currentSpot];
    if (!cur) return;
    nearbyBar.innerHTML = '';
    cur.neighbors.forEach((nKey) => {
        const target = WALK_SPOTS[nKey];
        if (!target) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        const isStairMove = target.floor !== cur.floor || nKey === 'stairbot' || nKey === 'landing2f';
        btn.className = `nearby-chip${isStairMove ? ' is-stair' : ''}`;
        const prefix = target.floor > cur.floor ? '🪜 上楼 · ' : (target.floor < cur.floor ? '🪜 下楼 · ' : '👣 去');
        btn.textContent = `${prefix}${target.short}`;
        btn.addEventListener('click', () => {
            stopTour();
            hideEntryBanner();
            walkToSpot(nKey);
        });
        nearbyBar.appendChild(btn);
    });
}

// 将 3D 地面点位投影到屏幕，更新悬浮路标位置（仅展示相邻或同层未站立的点位，避免画面杂乱）
const _pinProj = new THREE.Vector3();
function updateWalkPins() {
    if (!pinLayer) return;
    const bannerVisible = entryBanner && !entryBanner.classList.contains('hidden');
    const hideAll = isAnyModalOpen() || tourActive || currentView === 'overview' || bannerVisible;
    const cur = WALK_SPOTS[currentSpot];
    const allowed = new Set(cur?.neighbors || []);

    for (const [key, pin] of pinElements.entries()) {
        if (hideAll || key === currentSpot || !allowed.has(key)) {
            pin.style.display = 'none';
            continue;
        }
        const sp = WALK_SPOTS[key];
        _pinProj.set(sp.ring[0], sp.ring[1] + 0.42, sp.ring[2]).project(camera);
        if (_pinProj.z > 1 || _pinProj.x < -0.95 || _pinProj.x > 0.95 || _pinProj.y < -0.78 || _pinProj.y > 0.85) {
            pin.style.display = 'none';
            continue;
        }
        const sx = (_pinProj.x * 0.5 + 0.5) * window.innerWidth;
        const sy = (-_pinProj.y * 0.5 + 0.5) * window.innerHeight;
        pin.style.display = 'inline-flex';
        pin.style.left = `${sx}px`;
        pin.style.top = `${sy}px`;
    }
}

const allInteractives = [
    ...rooms.interactives,
    ...props.interactives,
    ...cats.interactives,
    ...photoSystem.interactives,
    ...waypointInteractives
];

// ---------- 真实步行多段路径规划 + 逐阶爬楼梯相机引擎 ----------
let currentView = 'porch';
let currentSpot = 'porch';
let camAnim = null;
let walkQueue = [];
let walkStepTimer = 0;
let tourActive = false;
let tourStep = 0;
let tourTimer = 0;

function easeOutCubic(x) {
    return 1 - Math.pow(1 - x, 3);
}
function easeInOutSine(x) {
    return -(Math.cos(Math.PI * x) - 1) / 2;
}

function moveNavGlider(activeBtn) {
    if (!navGlider || !activeBtn) return;
    navGlider.style.width = `${activeBtn.offsetWidth}px`;
    navGlider.style.transform = `translateX(${activeBtn.offsetLeft - 4}px)`;
}

function updateRoomHud(viewKey) {
    const preset = VIEW_PRESETS[viewKey];
    if (!preset) return;
    currentView = viewKey;
    document.body.dataset.view = viewKey;
    if (viewKey !== 'porch') hideEntryBanner();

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
}

function startSegment(seg) {
    camAnim = {
        t: 0,
        dur: seg.dur || 0.95,
        fromPos: camera.position.clone(),
        toPos: seg.pos.clone(),
        fromTarget: controls.target.clone(),
        toTarget: seg.target.clone(),
        bobAmp: seg.bobAmp ?? 0,
        bobFreq: seg.bobFreq ?? 8,
        isStair: !!seg.isStair
    };
}

// 2D 建筑设计平面图实时雷达（可点击点位直达 + 实时渲染「你」红点与视线扇形 + 两只猫）
const minimap = createFloorPlanMinimap(document.getElementById('minimapCard'), {
    spots: WALK_SPOTS,
    onSelectSpot: (spotKey) => {
        stopTour();
        hideEntryBanner();
        walkToSpot(spotKey);
    }
});

// 真实 180° U 型折跑楼梯连续物理轨迹（右跑上 -> 中间休息平台 180° 平滑转身 -> 左跑直出 2F 走廊，完全零跳转零穿模！）
function buildStairSegments(goingUp) {
    if (goingUp) {
        return [
            // 下半跑：沿右跑 x = 2.15 面向 -Z 缓步上升到中间休息平台
            { pos: new THREE.Vector3(2.15, 1.82, 1.25), target: new THREE.Vector3(2.15, 2.55, -2.6), dur: 0.48, bobAmp: 0.04, isStair: true },
            { pos: new THREE.Vector3(2.15, 2.82, -0.55), target: new THREE.Vector3(2.15, 3.45, -2.9), dur: 0.68, bobAmp: 0.05, isStair: true },
            { pos: new THREE.Vector3(2.15, 3.76, -2.65), target: new THREE.Vector3(1.12, 3.75, -2.75), dur: 0.65, bobAmp: 0.045, isStair: true },
            // 休息平台自然 180° 转身向左跑
            { pos: new THREE.Vector3(1.12, 3.82, -2.65), target: new THREE.Vector3(1.12, 4.75, 1.4), dur: 0.65, bobAmp: 0.03, isStair: true },
            // 上半跑：沿左跑 x = 1.12 面向 +Z 稳步踏上 2F 走廊
            { pos: new THREE.Vector3(1.12, 4.82, -0.55), target: new THREE.Vector3(1.12, 5.45, 2.2), dur: 0.68, bobAmp: 0.05, isStair: true },
            { pos: new THREE.Vector3(1.12, 5.76, 1.35), target: new THREE.Vector3(-0.2, 5.35, 0.2), dur: 0.62, bobAmp: 0.04, isStair: true }
        ];
    }
    return [
        // 从 2F 左跑入口面向 -Z 缓步下楼至休息平台
        { pos: new THREE.Vector3(1.12, 5.74, 1.25), target: new THREE.Vector3(1.12, 4.5, -2.6), dur: 0.48, bobAmp: 0.04, isStair: true },
        { pos: new THREE.Vector3(1.12, 4.78, -0.65), target: new THREE.Vector3(1.12, 3.65, -2.85), dur: 0.68, bobAmp: 0.05, isStair: true },
        { pos: new THREE.Vector3(1.12, 3.8, -2.65), target: new THREE.Vector3(2.15, 3.65, -2.65), dur: 0.65, bobAmp: 0.04, isStair: true },
        // 休息平台自然转身至右跑面向 +Z 走下 1F 客厅
        { pos: new THREE.Vector3(2.15, 3.74, -2.65), target: new THREE.Vector3(2.15, 2.35, 1.6), dur: 0.65, bobAmp: 0.03, isStair: true },
        { pos: new THREE.Vector3(2.15, 2.75, -0.55), target: new THREE.Vector3(2.15, 1.65, 2.2), dur: 0.68, bobAmp: 0.05, isStair: true },
        { pos: new THREE.Vector3(2.15, 1.82, 1.45), target: new THREE.Vector3(-1.2, 1.55, 0.5), dur: 0.62, bobAmp: 0.04, isStair: true }
    ];
}

function walkToSpot(targetKey) {
    const dest = WALK_SPOTS[targetKey];
    if (!dest) return;
    const fromFloor = camera.position.y > 3.5 ? 2 : 1;
    const toFloor = dest.floor;

    if (targetKey !== 'porch' && !rooms.isDoorOpen()) {
        rooms.setDoorOpen(true);
        audio.playDoor();
    }

    const segs = [];
    if (currentSpot === 'porch' && targetKey !== 'porch' && camera.position.z > 4.2) {
        segs.push({ pos: new THREE.Vector3(-6.2, 1.82, 4.1), target: new THREE.Vector3(-5.8, 1.65, 1.0), dur: 0.62, bobAmp: 0.042 });
        segs.push({ pos: new THREE.Vector3(-6.1, 1.82, 2.95), target: new THREE.Vector3(-3.2, 1.5, -0.5), dur: 0.62, bobAmp: 0.042 });
    }

    // 跨楼层步行：先走到楼梯入口 -> 180° 折跑楼梯连续上下 -> 步入目标房间
    if (fromFloor !== toFloor && currentView !== 'overview') {
        if (fromFloor === 1 && toFloor === 2) {
            if (camera.position.x > 2.8) {
                segs.push({ pos: new THREE.Vector3(2.8, 1.82, 0.95), target: new THREE.Vector3(2.15, 1.85, 1.5), dur: 0.68, bobAmp: 0.04 });
            }
            segs.push({ pos: new THREE.Vector3(2.15, 1.82, 1.95), target: new THREE.Vector3(2.15, 2.5, -1.8), dur: 0.68, bobAmp: 0.042 });
            segs.push(...buildStairSegments(true));
            if (dest.eye[0] < -2.8) {
                segs.push({ pos: new THREE.Vector3(-2.8, 5.75, 1.25), target: new THREE.Vector3(dest.look[0], 5.2, dest.look[2]), dur: 0.72, bobAmp: 0.042 });
            } else if (dest.eye[0] > 2.8) {
                segs.push({ pos: new THREE.Vector3(2.8, 5.75, 1.25), target: new THREE.Vector3(dest.look[0], 5.2, dest.look[2]), dur: 0.65, bobAmp: 0.042 });
            }
        } else if (fromFloor === 2 && toFloor === 1) {
            if (camera.position.x < -2.8) {
                segs.push({ pos: new THREE.Vector3(-2.8, 5.75, 1.25), target: new THREE.Vector3(1.12, 5.6, 1.5), dur: 0.68, bobAmp: 0.042 });
            } else if (camera.position.x > 2.8) {
                segs.push({ pos: new THREE.Vector3(2.8, 5.75, 1.25), target: new THREE.Vector3(1.12, 5.6, 1.5), dur: 0.65, bobAmp: 0.042 });
            }
            segs.push({ pos: new THREE.Vector3(1.12, 5.75, 1.65), target: new THREE.Vector3(1.12, 4.6, -2.0), dur: 0.65, bobAmp: 0.042 });
            segs.push(...buildStairSegments(false));
            if (dest.eye[0] > 2.8) {
                segs.push({ pos: new THREE.Vector3(2.8, 1.82, 0.95), target: new THREE.Vector3(dest.look[0], 1.45, dest.look[2]), dur: 0.68, bobAmp: 0.042 });
            }
        }
    }

    // 同层穿过圆拱门中继点避免穿墙
    if (fromFloor === 1 && toFloor === 1 && ((camera.position.x > 2.8) !== (dest.eye[0] > 2.8)) && currentView !== 'overview') {
        segs.push({ pos: new THREE.Vector3(2.8, 1.82, 0.95), target: new THREE.Vector3(dest.look[0], 1.5, dest.look[2]), dur: 0.68, bobAmp: 0.042 });
    }
    if (fromFloor === 2 && toFloor === 2 && currentView !== 'overview') {
        if ((camera.position.x < -2.8) !== (dest.eye[0] < -2.8)) {
            segs.push({ pos: new THREE.Vector3(-2.8, 5.75, 1.15), target: new THREE.Vector3(dest.look[0], 5.2, dest.look[2]), dur: 0.65, bobAmp: 0.042 });
        }
        if ((camera.position.x > 2.8) !== (dest.eye[0] > 2.8)) {
            segs.push({ pos: new THREE.Vector3(2.8, 5.75, 1.15), target: new THREE.Vector3(dest.look[0], 5.2, dest.look[2]), dur: 0.65, bobAmp: 0.042 });
        }
    }

    // 最终平稳落定到目标机位
    segs.push({
        pos: new THREE.Vector3(...dest.eye),
        target: new THREE.Vector3(...dest.look),
        dur: currentView === 'overview' ? 1.05 : 0.78,
        bobAmp: currentView === 'overview' ? 0 : 0.04
    });

    currentSpot = targetKey;
    if (hoverTag) hoverTag.hidden = true;
    updateRoomHud(dest.view);
    renderNearbyBar();

    if (REDUCED) {
        const last = segs[segs.length - 1];
        camera.position.copy(last.pos);
        controls.target.copy(last.target);
        controls.update();
        walkQueue = [];
        camAnim = null;
        return;
    }

    walkQueue = segs;
    startSegment(walkQueue.shift());
}

function switchView(viewKey, animate = true) {
    const preset = VIEW_PRESETS[viewKey];
    if (!preset) return;
    walkQueue = [];

    // 除了全景模式，其他房间切换统一走真实步行路径（含推门与爬楼梯）
    if (animate && viewKey !== 'overview' && WALK_SPOTS[viewKey]) {
        walkToSpot(viewKey);
        return;
    }

    if (WALK_SPOTS[viewKey]) currentSpot = viewKey;
    updateRoomHud(viewKey);
    renderNearbyBar();

    if (!animate || REDUCED) {
        camera.position.copy(preset.pos);
        controls.target.copy(preset.target);
        controls.update();
        camAnim = null;
        return;
    }

    startSegment({ pos: preset.pos, target: preset.target, dur: 1.05, bobAmp: 0 });
}

function advanceTourStep() {
    if (!tourActive) return;
    if (tourStep >= TOUR_SEQUENCE.length) {
        stopTour();
        return;
    }
    const item = TOUR_SEQUENCE[tourStep];
    const total = TOUR_SEQUENCE.length;
    tourStep++;

    if (tourHud) tourHud.hidden = false;
    if (tourStepText) tourStepText.textContent = `${tourStep} / ${total}`;
    if (tourCaption) tourCaption.textContent = item.line;
    if (tourBarFill) tourBarFill.style.width = `${(tourStep / total) * 100}%`;

    if (item.spot) {
        walkToSpot(item.spot);
    } else {
        switchView(item.view, true);
    }
    tourTimer = item.stay;
}

function startTour() {
    tourActive = true;
    tourStep = 0;
    tourTimer = 0;
    hideEntryBanner();
    rooms.setDoorOpen(true);
    audio.playDoor();
    tourBtn?.classList.add('is-active');
    if (tourIco) tourIco.innerHTML = '&#10074;&#10074;';
    if (tourLabel) tourLabel.textContent = '暂停 Tour';
    renderNearbyBar();
    advanceTourStep();
}

function stopTour() {
    if (!tourActive) return;
    tourActive = false;
    tourBtn?.classList.remove('is-active');
    if (tourIco) tourIco.innerHTML = '&#9654;';
    if (tourLabel) tourLabel.textContent = 'Auto Tour';
    if (tourHud) tourHud.hidden = true;
    renderNearbyBar();
}

autoTourHeroBtn?.addEventListener('click', () => startTour());
tourSkipBtn?.addEventListener('click', () => {
    camAnim = null;
    walkQueue = [];
    advanceTourStep();
});
tourStopBtn?.addEventListener('click', () => stopTour());

enterHomeBtn?.addEventListener('click', () => {
    hideEntryBanner();
    rooms.setDoorOpen(true);
    audio.playDoor();
    showBubble(new THREE.Vector3(-6.2, 2.1, 3.6), '推门进家', '踏进雪夜暖光玄关，点地面光环或悬浮路标继续往前走 ✨');
    setTimeout(() => walkToSpot('foyer'), 380);
});
viewOverviewBtn?.addEventListener('click', () => {
    hideEntryBanner();
    rooms.setDoorOpen(true);
    switchView('overview', true);
});
tourBtn?.addEventListener('click', () => {
    if (tourActive) stopTour();
    else startTour();
});

roomNav?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-view]');
    if (!btn) return;
    stopTour();
    switchView(btn.dataset.view, true);
});

controls.addEventListener('start', () => {
    camAnim = null;
    walkQueue = [];
    stopTour();
});

// 初始化相邻点位条
renderNearbyBar();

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
    if (IS_MOBILE || isAnyModalOpen()) return;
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
    if (isAnyModalOpen()) return;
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

    // 相机步行多段队列平滑过渡（带轻柔人眼步行起伏与脚步声）
    if (camAnim) {
        camAnim.t += dt / camAnim.dur;
        const u = camAnim.bobAmp > 0 ? easeInOutSine(Math.min(1, camAnim.t)) : easeOutCubic(Math.min(1, camAnim.t));
        camera.position.lerpVectors(camAnim.fromPos, camAnim.toPos, u);
        controls.target.lerpVectors(camAnim.fromTarget, camAnim.toTarget, u);
        if (camAnim.bobAmp > 0 && camAnim.t < 1) {
            const bob = Math.sin(u * Math.PI * (camAnim.isStair ? 2 : 3)) * camAnim.bobAmp;
            camera.position.y += Math.abs(bob);
            walkStepTimer -= dt;
            if (walkStepTimer <= 0) {
                audio.playFootstep(camAnim.isStair);
                walkStepTimer = camAnim.isStair ? 0.28 : 0.36;
            }
        }
        if (camAnim.t >= 1) {
            if (walkQueue.length > 0) {
                startSegment(walkQueue.shift());
            } else {
                camAnim = null;
            }
        }
    }

    // 自动 Room Tour 状态机推进（每站停留时温柔缓慢环顾四周）
    if (tourActive && !camAnim && walkQueue.length === 0) {
        tourTimer -= dt;
        const curPreset = WALK_SPOTS[currentSpot];
        if (curPreset && currentView !== 'overview') {
            controls.target.x = curPreset.look[0] + Math.sin(elapsed * 0.65) * 0.55;
        }
        if (tourTimer <= 0) {
            advanceTourStep();
        }
    }

    // 地面发光锚点呼吸与悬浮光点动效（当前所站点位隐藏以免挡视野）
    for (const wg of waypointRings) {
        const isCurrent = wg.userData.spotKey === currentSpot && currentView !== 'overview';
        wg.visible = !isCurrent;
        if (!wg.visible) continue;
        const isH = hoveredRoot === wg;
        const sc = (isH ? 1.28 : 1.0) + Math.sin(elapsed * 3.0 + wg.userData.phase) * 0.08;
        wg.scale.setScalar(sc);
        if (wg.userData.chevron) {
            wg.userData.chevron.position.y = 0.22 + Math.sin(elapsed * 3.4 + wg.userData.phase) * 0.05;
            wg.userData.chevron.rotation.y = elapsed * 1.4;
        }
    }

    // 柔和氛围光照过渡
    renderer.toneMappingExposure += (targetExposure - renderer.toneMappingExposure) * Math.min(1, dt * 3.5);
    livingFill.intensity += (targetLivingFill - livingFill.intensity) * Math.min(1, dt * 3.5);
    bedroomFill.intensity += (targetBedroomFill - bedroomFill.intensity) * Math.min(1, dt * 3.5);

    // 悬停相框微抬反馈
    for (const s of photoSystem.slots) {
        const isHover = hoveredRoot === s.group;
        if (s.hoverAxis === 'z') {
            const wantZ = s.baseZ + (isHover ? 0.08 * s.hoverDir : 0);
            s.group.position.z += (wantZ - s.group.position.z) * Math.min(1, dt * 10);
        } else {
            const wantX = s.baseX + (isHover ? 0.08 * s.hoverDir : 0);
            s.group.position.x += (wantX - s.group.position.x) * Math.min(1, dt * 10);
        }
    }

    rooms.update(dt, elapsed);
    props.update(dt, elapsed);
    cats.update(dt, elapsed);
    photoSystem.update(dt, elapsed);

    controls.update();
    composer.render();
    updateWalkPins();

    // 更新 2D 建筑设计平面图上的实时坐标点、视线扇形与两只猫
    const _camDir = new THREE.Vector3();
    camera.getWorldDirection(_camDir);
    minimap.update({
        camPos: camera.position,
        camDir: _camDir,
        currentSpot,
        catsPos: cats.getPositions(),
        isOverview: currentView === 'overview'
    });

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
