/*
 * christmas-photos.js
 * 读取 images/image_list.json，将晓彤和洋的真实回忆照片布置在：
 * 1. 客厅壁炉右侧的暖光串灯回忆照片墙（6 张错落木质相框）
 * 2. 卧室床头墙面的发光挂绳拍立得（4 张柔和微晃拍立得）
 * 支持点击弹出故事灯箱（加载高清原图 + 匹配 timelineData）与“换批回忆”
 */
import * as THREE from 'three';

const VIDEO_EXT = /\.(mp4|webm|mov|m4v)$/i;

function makePlaceholderTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 128, 128);
    g.addColorStop(0, '#3a2d36');
    g.addColorStop(1, '#221c28');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#e7c07b';
    ctx.font = '24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✦', 64, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function parseDateKey(filename) {
    const m = String(filename).match(/^(\d{4}-\d{2}-\d{2})/);
    return m ? m[1] : '';
}

function findStoryForDate(dateKey) {
    const list = window.timelineData || [];
    const exact = list.find((it) => it.dateKey === dateKey);
    if (exact) return exact;
    if (!dateKey) return null;
    const prefix = dateKey.slice(0, 7);
    return list.find((it) => it.dateKey && it.dateKey.startsWith(prefix)) || null;
}

function shuffleInPlace(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

export function createPhotoSystem(scene, { onOpenPhoto, onBubble, audio } = {}) {
    const group = new THREE.Group();
    scene.add(group);

    const interactives = [];
    const slots = [];
    const loader = new THREE.TextureLoader();
    const placeholderTex = makePlaceholderTexture();

    const frameWoodMat = new THREE.MeshStandardMaterial({ color: '#5c3b28', roughness: 0.55 });
    const polaroidMat = new THREE.MeshStandardMaterial({ color: '#faf4ea', roughness: 0.8 });
    const bulbMat = new THREE.MeshBasicMaterial({ color: '#ffd98e' });

    // ---------- 1. 客厅回忆照片墙（位于客厅后墙右侧 x ∈ [-1.1, -0.05], z = -3.05） ----------
    const wallSlotsCfg = [
        { x: -1.06, y: 2.66, w: 0.56, h: 0.44, rz: 0.04 },
        { x: -0.34, y: 2.72, w: 0.52, h: 0.52, rz: -0.03 },
        { x: -1.08, y: 2.02, w: 0.52, h: 0.56, rz: -0.04 },
        { x: -0.34, y: 2.04, w: 0.58, h: 0.44, rz: 0.03 },
        { x: -1.04, y: 1.38, w: 0.54, h: 0.42, rz: 0.02 },
        { x: -0.36, y: 1.38, w: 0.52, h: 0.48, rz: -0.02 }
    ];

    // 客厅照片墙顶部温暖灯串
    const wirePts = [
        new THREE.Vector3(-1.42, 3.04, -3.04),
        new THREE.Vector3(-0.7, 2.94, -3.04),
        new THREE.Vector3(0.02, 3.04, -3.04)
    ];
    const wireCurve = new THREE.CatmullRomCurve3(wirePts);
    const wireGeo = new THREE.TubeGeometry(wireCurve, 18, 0.006, 6, false);
    group.add(new THREE.Mesh(wireGeo, new THREE.MeshBasicMaterial({ color: '#3b2e26' })));
    for (let i = 0; i <= 8; i++) {
        const pt = wireCurve.getPoint(i / 8);
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), bulbMat);
        b.position.copy(pt).add(new THREE.Vector3(0, -0.025, 0.015));
        group.add(b);
    }

    wallSlotsCfg.forEach((cfg, idx) => {
        const frameGroup = new THREE.Group();
        frameGroup.position.set(cfg.x, cfg.y, -3.04);
        frameGroup.rotation.z = cfg.rz;
        group.add(frameGroup);

        const border = new THREE.Mesh(
            new THREE.BoxGeometry(cfg.w + 0.08, cfg.h + 0.08, 0.04),
            frameWoodMat
        );
        border.castShadow = true;
        const matBoard = new THREE.Mesh(
            new THREE.PlaneGeometry(cfg.w + 0.02, cfg.h + 0.02),
            polaroidMat
        );
        matBoard.position.z = 0.022;

        const photoMat = new THREE.MeshStandardMaterial({
            map: placeholderTex,
            roughness: 0.45,
            emissive: '#3a2818',
            emissiveIntensity: 0.16
        });
        const photoMesh = new THREE.Mesh(new THREE.PlaneGeometry(cfg.w - 0.04, cfg.h - 0.04), photoMat);
        photoMesh.position.z = 0.026;
        frameGroup.add(border, matBoard, photoMesh);

        const slot = {
            index: idx,
            kind: 'wall',
            group: frameGroup,
            photoMat,
            baseZ: -3.04,
            baseRotZ: cfg.rz,
            photo: null
        };
        slots.push(slot);

        frameGroup.userData.interactive = {
            type: 'photo',
            name: '回忆相框 · 点击查看照片与故事',
            onClick: () => {
                audio?.playPaper?.();
                onOpenPhoto?.(slot.index);
            }
        };
        frameGroup.traverse((ch) => {
            if (ch.isMesh) ch.userData.interactiveRoot = frameGroup;
        });
        interactives.push(frameGroup);
    });

    // ---------- 2. 卧室床头挂绳拍立得（挂在卧室右墙 x = 5.44, z ∈ [-0.35, 1.65]） ----------
    const bedWirePts = [
        new THREE.Vector3(5.43, 2.38, -0.45),
        new THREE.Vector3(5.43, 2.18, 0.65),
        new THREE.Vector3(5.43, 2.38, 1.75)
    ];
    const bedCurve = new THREE.CatmullRomCurve3(bedWirePts);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(bedCurve, 18, 0.006, 6, false), new THREE.MeshBasicMaterial({ color: '#453429' })));
    for (let i = 0; i <= 7; i++) {
        const pt = bedCurve.getPoint(i / 7);
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), bulbMat);
        b.position.copy(pt).add(new THREE.Vector3(-0.02, -0.02, 0));
        group.add(b);
    }

    const polaroidTs = [0.16, 0.39, 0.61, 0.84];
    polaroidTs.forEach((u, k) => {
        const anchor = bedCurve.getPoint(u);
        const pg = new THREE.Group();
        pg.position.set(anchor.x - 0.02, anchor.y - 0.25, anchor.z);
        pg.rotation.y = -Math.PI / 2; // 朝向卧室内部（-X）
        pg.rotation.z = (k % 2 === 0 ? 0.06 : -0.05);
        group.add(pg);

        const paper = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.018), polaroidMat);
        const photoMat = new THREE.MeshStandardMaterial({
            map: placeholderTex,
            roughness: 0.45,
            emissive: '#3a2818',
            emissiveIntensity: 0.14
        });
        const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.35), photoMat);
        pic.position.set(0, 0.035, 0.012);
        const clip = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.07, 0.03), frameWoodMat);
        clip.position.set(0, 0.26, 0.004);
        pg.add(paper, pic, clip);

        const slot = {
            index: wallSlotsCfg.length + k,
            kind: 'polaroid',
            group: pg,
            photoMat,
            baseX: pg.position.x,
            baseRotZ: pg.rotation.z,
            phase: k * 1.4,
            photo: null
        };
        slots.push(slot);

        pg.userData.interactive = {
            type: 'photo',
            name: '床头拍立得 · 点击查看回忆',
            onClick: () => {
                audio?.playPaper?.();
                onOpenPhoto?.(slot.index);
            }
        };
        pg.traverse((ch) => {
            if (ch.isMesh) ch.userData.interactiveRoot = pg;
        });
        interactives.push(pg);
    });

    // ---------- 3. 加载 images/image_list.json 并精选照片 ----------
    let allImages = [];
    let activePhotos = [];

    function selectBatch(preferCurated = true) {
        if (!allImages.length) return [];
        const need = slots.length;
        if (!preferCurated) {
            return shuffleInPlace([...allImages]).slice(0, need);
        }

        // 首屏优先精选：去年圣诞(2025-12-20)、两只猫咪(2026-02-24 / 2026-05-24) + 跨月份代表照
        const xmas = shuffleInPlace(allImages.filter((f) => f.startsWith('2025-12-20')));
        const cats = shuffleInPlace(allImages.filter((f) => f.startsWith('2026-02-24') || f.startsWith('2026-05-24')));
        const picked = [];
        const pushUnique = (f) => {
            if (f && !picked.includes(f) && picked.length < need) picked.push(f);
        };
        xmas.slice(0, 3).forEach(pushUnique);
        cats.slice(0, 3).forEach(pushUnique);

        // 其余位置按月份均匀抽样
        const byMonth = new Map();
        for (const f of allImages) {
            const ym = f.slice(0, 7);
            if (!byMonth.has(ym)) byMonth.set(ym, []);
            byMonth.get(ym).push(f);
        }
        const months = shuffleInPlace([...byMonth.keys()]);
        for (const ym of months) {
            const pool = byMonth.get(ym);
            pushUnique(pool[Math.floor(Math.random() * pool.length)]);
            if (picked.length >= need) break;
        }
        // 如仍不足则补随机
        const rest = shuffleInPlace([...allImages]);
        for (const f of rest) {
            pushUnique(f);
            if (picked.length >= need) break;
        }
        return picked;
    }

    function applyTextureToSlot(slot, filename) {
        const dateKey = parseDateKey(filename);
        const story = findStoryForDate(dateKey);
        slot.photo = {
            filename,
            dateKey,
            thumbUrl: `images/thumbs/${filename}`,
            fullUrl: `images/${filename}`,
            title: story?.title || `我们的回忆 · ${dateKey.replace(/-/g, '.')}`,
            description: story?.description || '这一天被悄悄收进了我们的相册里，在冬夜的暖灯下再翻看一遍，依然心动。',
            dateDisplay: story?.date || dateKey.replace(/-/g, '.')
        };

        const onLoaded = (tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            if (slot.photoMat.map && slot.photoMat.map !== placeholderTex) {
                slot.photoMat.map.dispose();
            }
            slot.photoMat.map = tex;
            slot.photoMat.needsUpdate = true;
        };

        loader.load(
            slot.photo.thumbUrl,
            onLoaded,
            undefined,
            () => {
                // 缩略图加载失败则回退原图
                loader.load(slot.photo.fullUrl, onLoaded);
            }
        );
    }

    function populate(preferCurated = true) {
        const batch = selectBatch(preferCurated);
        activePhotos = [];
        slots.forEach((slot, idx) => {
            const f = batch[idx];
            if (f) {
                applyTextureToSlot(slot, f);
                activePhotos.push(slot.photo);
            }
        });
    }

    async function load() {
        try {
            const res = await fetch(`images/image_list.json?ts=${Date.now()}`);
            if (!res.ok) throw new Error('image_list load failed');
            const raw = await res.json();
            allImages = (Array.isArray(raw) ? raw : []).filter((f) => typeof f === 'string' && !VIDEO_EXT.test(f));
            populate(true);
        } catch (err) {
            console.warn('[christmas-photos] 无法读取相册列表:', err);
        }
    }

    function shufflePhotos() {
        if (!allImages.length) return;
        populate(false);
        audio?.playPaper?.();
        onBubble?.(new THREE.Vector3(-0.7, 2.2, -2.8), '回忆照片墙', '已为你换上一批新的回忆照片 ✨');
    }

    function update(dt, elapsed) {
        for (const s of slots) {
            if (s.kind === 'polaroid') {
                s.group.rotation.z = s.baseRotZ + Math.sin(elapsed * 1.15 + s.phase) * 0.025;
            }
        }
    }

    return {
        group,
        interactives,
        slots,
        load,
        shufflePhotos,
        getActivePhotos: () => slots.map((s) => s.photo).filter(Boolean),
        update
    };
}
