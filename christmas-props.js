/*
 * christmas-props.js
 * 客厅与卧室的圣诞元素、情侣生活痕迹及全部可互动机关
 */
import * as THREE from 'three';

function makeBrickTextures() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const b = document.createElement('canvas');
    b.width = 256;
    b.height = 256;
    const bctx = b.getContext('2d');

    ctx.fillStyle = '#c8baa8';
    ctx.fillRect(0, 0, 256, 256);
    bctx.fillStyle = '#2a2a2a';
    bctx.fillRect(0, 0, 256, 256);

    const rows = 8;
    const cols = 4;
    const bw = 256 / cols;
    const bh = 256 / rows;
    for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (bw * 0.5);
        for (let col = -1; col <= cols; col++) {
            const x = col * bw + off;
            const y = r * bh;
            const delta = ((r * 11 + col * 17) % 9) * 3 - 12;
            ctx.fillStyle = `rgb(${134 + delta}, ${74 + Math.floor(delta * 0.6)}, ${58 + Math.floor(delta * 0.5)})`;
            ctx.fillRect(x + 2.5, y + 2.5, bw - 5, bh - 5);
            bctx.fillStyle = `rgb(${195 + delta}, ${195 + delta}, ${195 + delta})`;
            bctx.fillRect(x + 2.5, y + 2.5, bw - 5, bh - 5);
        }
    }
    const map = new THREE.CanvasTexture(c);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(2, 2);
    map.colorSpace = THREE.SRGBColorSpace;
    const bumpMap = new THREE.CanvasTexture(b);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.repeat.set(2, 2);
    return { map, bumpMap };
}

function makePlaidTexture(baseHex, stripeA, stripeB) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 256; i += 42) {
        ctx.fillStyle = stripeA;
        ctx.fillRect(i, 0, 12, 256);
        ctx.fillRect(0, i, 256, 12);
        ctx.fillStyle = stripeB;
        ctx.fillRect(i + 20, 0, 4, 256);
        ctx.fillRect(0, i + 20, 256, 4);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeStockingTexture(label, bgHex) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 192;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 128, 192);
    ctx.fillStyle = '#f6efe4';
    ctx.fillRect(0, 0, 128, 36);
    ctx.fillStyle = '#f5d28c';
    ctx.font = 'bold 48px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 64, 112);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeCountdownTexture(days) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 192;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fbf5ea';
    ctx.fillRect(0, 0, 256, 192);
    ctx.strokeStyle = '#c89b5c';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 236, 172);

    ctx.fillStyle = '#b44348';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('TONG & YANG', 128, 44);

    ctx.fillStyle = '#3a2b24';
    ctx.font = 'bold 58px Georgia, serif';
    ctx.fillText(`DAY ${days}`, 128, 114);

    ctx.fillStyle = '#8b6a4e';
    ctx.font = '16px Georgia, serif';
    ctx.fillText('MERRY CHRISTMAS 2026', 128, 158);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeProjectionTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 512, 256);

    const g = ctx.createRadialGradient(256, 128, 16, 256, 128, 230);
    g.addColorStop(0, 'rgba(255, 224, 166, 0.34)');
    g.addColorStop(0.55, 'rgba(164, 198, 255, 0.16)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);

    ctx.fillStyle = 'rgba(255, 240, 200, 0.92)';
    for (let i = 0; i < 42; i++) {
        const x = 40 + ((i * 73) % 432);
        const y = 26 + ((i * 41) % 204);
        const r = 1.2 + (i % 3) * 1.1;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.fillStyle = '#ffe5b0';
    ctx.font = 'italic 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Merry Christmas', 256, 118);
    ctx.font = '20px Georgia, serif';
    ctx.fillStyle = '#ffd2de';
    ctx.fillText('Tong & Yang · Forever Warm', 256, 158);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function registerInteractive(obj, meta, interactives) {
    obj.userData.interactive = meta;
    obj.traverse((child) => {
        if (child.isMesh) {
            child.userData.interactiveRoot = obj;
        }
    });
    interactives.push(obj);
}

export function createProps(scene, { loveDays = 398, onOpenLetter, onBubble, onMoodChange, audio } = {}) {
    const root = new THREE.Group();
    scene.add(root);
    const interactives = [];

    // =========================================================================
    //  一、客厅区域（x ∈ [-5.4, 0.0]）
    // =========================================================================

    // ---------- 1. 精细多层枝簇发光圣诞树（x = -4.35, z = -2.05） ----------
    const treeGroup = new THREE.Group();
    treeGroup.position.set(-4.35, 0.04, -2.05);
    root.add(treeGroup);

    const brickTex = makeBrickTextures();
    const tartanRedTex = makePlaidTexture('#9e333a', 'rgba(28, 72, 48, 0.45)', 'rgba(242, 206, 130, 0.55)');
    const tartanGreenTex = makePlaidTexture('#275940', 'rgba(165, 52, 58, 0.45)', 'rgba(240, 210, 145, 0.5)');

    // 编织圣诞树裙 + 复古木框底座
    const treeSkirt = new THREE.Mesh(
        new THREE.CylinderGeometry(1.02, 1.12, 0.045, 28),
        new THREE.MeshStandardMaterial({ map: tartanRedTex, roughness: 0.94 })
    );
    treeSkirt.position.y = 0.022;
    treeSkirt.receiveShadow = true;
    treeGroup.add(treeSkirt);

    const treeBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 0.34, 0.54),
        new THREE.MeshStandardMaterial({ color: '#6b442b', roughness: 0.78 })
    );
    treeBox.position.y = 0.19;
    treeBox.castShadow = true;
    treeGroup.add(treeBox);

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.15, 0.62, 12),
        new THREE.MeshStandardMaterial({ color: '#462b1b', roughness: 0.92 })
    );
    trunk.position.y = 0.42;
    trunk.castShadow = true;
    treeGroup.add(trunk);

    // 6 层环状多簇松枝 + 枝尖霜雪（告别单一平滑圆锥，枝叶参差立体）
    const pineMats = ['#16422f', '#1c5139', '#225f43', '#276b4c', '#2d7654', '#33815c'].map(
        (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.84 })
    );
    const frostTipMat = new THREE.MeshStandardMaterial({ color: '#dce8f2', roughness: 0.88 });
    const layers = [
        { y: 0.76, r: 0.88, count: 11, bLen: 0.62, bRad: 0.23 },
        { y: 1.18, r: 0.76, count: 10, bLen: 0.56, bRad: 0.21 },
        { y: 1.58, r: 0.63, count: 9, bLen: 0.5, bRad: 0.19 },
        { y: 1.96, r: 0.5, count: 8, bLen: 0.44, bRad: 0.17 },
        { y: 2.32, r: 0.36, count: 7, bLen: 0.36, bRad: 0.14 },
        { y: 2.66, r: 0.22, count: 6, bLen: 0.28, bRad: 0.11 }
    ];
    // 树芯防漏光
    const treeCore = new THREE.Mesh(new THREE.ConeGeometry(0.68, 2.38, 12), pineMats[0]);
    treeCore.position.y = 1.78;
    treeCore.castShadow = true;
    treeGroup.add(treeCore);

    layers.forEach((layer, li) => {
        for (let i = 0; i < layer.count; i++) {
            const ang = (i / layer.count) * Math.PI * 2 + li * 0.45;
            const bGroup = new THREE.Group();
            bGroup.position.set(Math.cos(ang) * (layer.r * 0.46), layer.y, Math.sin(ang) * (layer.r * 0.46));
            bGroup.rotation.y = -ang + Math.PI / 2;
            bGroup.rotation.x = 0.72 + (i % 2) * 0.08;

            const branch = new THREE.Mesh(
                new THREE.ConeGeometry(layer.bRad, layer.bLen, 7),
                pineMats[Math.min(li, pineMats.length - 1)]
            );
            branch.position.y = layer.bLen * 0.32;
            branch.castShadow = true;
            branch.receiveShadow = true;
            bGroup.add(branch);

            // 枝尖微微覆雪
            if (i % 2 === 0) {
                const tip = new THREE.Mesh(
                    new THREE.ConeGeometry(layer.bRad * 0.48, layer.bLen * 0.28, 6),
                    frostTipMat
                );
                tip.position.y = layer.bLen * 0.68;
                bGroup.add(tip);
            }
            treeGroup.add(bGroup);
        }
    });
    const topTuft = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.46, 8), pineMats[5]);
    topTuft.position.y = 2.98;
    treeGroup.add(topTuft);

    // 立体盘绕金色丝带（TubeGeometry）
    const ribbonPts = [];
    for (let i = 0; i <= 42; i++) {
        const u = i / 42;
        const y = 0.68 + u * 2.28;
        const r = (1 - u * 0.82) * 0.94;
        const a = u * Math.PI * 8.5;
        ribbonPts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    const ribbonCurve = new THREE.CatmullRomCurve3(ribbonPts);
    const ribbonMesh = new THREE.Mesh(
        new THREE.TubeGeometry(ribbonCurve, 72, 0.024, 6, false),
        new THREE.MeshStandardMaterial({ color: '#e4b862', metalness: 0.72, roughness: 0.28 })
    );
    treeGroup.add(ribbonMesh);

    // 圣诞树饰球（光泽金属球 + 拐杖糖）& 螺旋彩灯串
    const bulbMeshes = [];
    const bulbColorsWarm = ['#ffcf75', '#ffe8a8', '#ffb35c', '#fff3d6'];
    const bulbColorsFestive = ['#ff5e6c', '#ffd166', '#6ee7b7', '#7cc4ff', '#f7a8d0'];
    const bulbGeo = new THREE.SphereGeometry(0.038, 10, 8);
    const ornGeo = new THREE.SphereGeometry(0.068, 14, 10);
    const ornMats = [
        new THREE.MeshStandardMaterial({ color: '#d43a44', metalness: 0.68, roughness: 0.18 }),
        new THREE.MeshStandardMaterial({ color: '#ebbf63', metalness: 0.82, roughness: 0.16 }),
        new THREE.MeshStandardMaterial({ color: '#f7f1e8', metalness: 0.35, roughness: 0.25 }),
        new THREE.MeshStandardMaterial({ color: '#d87a8c', metalness: 0.6, roughness: 0.22 })
    ];

    const spiralCount = 54;
    for (let i = 0; i < spiralCount; i++) {
        const u = i / (spiralCount - 1);
        const y = 0.64 + u * 2.38;
        const radius = (1 - u * 0.82) * 0.96;
        const ang = u * Math.PI * 11.2;
        const mat = new THREE.MeshBasicMaterial({ color: bulbColorsWarm[i % bulbColorsWarm.length] });
        const bulb = new THREE.Mesh(bulbGeo, mat);
        bulb.position.set(Math.cos(ang) * radius, y, Math.sin(ang) * radius);
        bulb.userData.phase = i * 0.42;
        bulb.userData.idx = i;
        treeGroup.add(bulb);
        bulbMeshes.push(bulb);

        if (i % 3 === 1 && u < 0.88) {
            const orn = new THREE.Mesh(ornGeo, ornMats[i % ornMats.length]);
            orn.position.set(Math.cos(ang + 0.52) * (radius - 0.02), y - 0.05, Math.sin(ang + 0.52) * (radius - 0.02));
            treeGroup.add(orn);
        }
    }

    // 树顶发光双层星星
    const starShape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 0.21 : 0.09;
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        if (i === 0) starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    starShape.closePath();
    const starGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.045, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.014, bevelSegments: 2 });
    starGeo.center();
    const treeStar = new THREE.Mesh(starGeo, new THREE.MeshBasicMaterial({ color: '#ffe89e' }));
    treeStar.position.y = 3.28;
    treeGroup.add(treeStar);

    const treeLight = new THREE.PointLight('#ffcf78', 2.8, 5.5, 1.75);
    treeLight.position.set(0, 1.9, 0.58);
    treeGroup.add(treeLight);

    // 树下精致多色礼盒堆（带立体丝带结）
    const miniGifts = [
        { p: [-0.58, 0.16, 0.55], s: [0.32, 0.26, 0.3], c: '#c94148', r: '#f5d28c', ry: 0.25 },
        { p: [0.52, 0.14, 0.58], s: [0.28, 0.22, 0.28], c: '#2e6a4f', r: '#e8c47a', ry: -0.35 },
        { p: [0.1, 0.12, 0.74], s: [0.24, 0.18, 0.24], c: '#d89b52', r: '#fff3e2', ry: 0.15 },
        { p: [-0.26, 0.11, 0.82], s: [0.2, 0.16, 0.2], c: '#d98899', r: '#fff3e2', ry: -0.2 }
    ];
    for (const g of miniGifts) {
        const box = new THREE.Mesh(
            new THREE.BoxGeometry(...g.s),
            new THREE.MeshStandardMaterial({ color: g.c, roughness: 0.52 })
        );
        box.position.set(...g.p);
        box.rotation.y = g.ry;
        box.castShadow = true;
        const rMat = new THREE.MeshStandardMaterial({ color: g.r, metalness: 0.35, roughness: 0.35 });
        const rib1 = new THREE.Mesh(new THREE.BoxGeometry(g.s[0] + 0.015, g.s[1] + 0.015, 0.042), rMat);
        const rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.042, g.s[1] + 0.015, g.s[2] + 0.015), rMat);
        const bow = new THREE.Mesh(new THREE.TorusKnotGeometry(0.036, 0.01, 18, 5), rMat);
        bow.position.y = g.s[1] / 2 + 0.025;
        box.add(rib1, rib2, bow);
        treeGroup.add(box);
    }

    let treeMode = 0;
    const treeModeNames = ['暖金微光', '星河彩灯', '冬夜呼吸'];
    registerInteractive(treeGroup, {
        type: 'tree',
        name: '圣诞树 · 点击切换灯效',
        onClick: (worldPos) => {
            treeMode = (treeMode + 1) % 3;
            audio?.playChime?.();
            onBubble?.(worldPos, '圣诞树', `已切换为「${treeModeNames[treeMode]}」灯效 ✨`);
        }
    }, interactives);

    // ---------- 2. 真实砌砖壁炉 + 锻铁挡火栅 + 松枝花环 + 4 只圣诞袜 ----------
    const fpGroup = new THREE.Group();
    fpGroup.position.set(-2.4, 0.04, -2.82);
    root.add(fpGroup);

    const brickMat = new THREE.MeshStandardMaterial({
        map: brickTex.map,
        bumpMap: brickTex.bumpMap,
        bumpScale: 0.025,
        roughness: 0.9
    });
    const mantelMat = new THREE.MeshStandardMaterial({ color: '#f4ece0', roughness: 0.58 });
    const ironMat = new THREE.MeshStandardMaterial({ color: '#242226', metalness: 0.72, roughness: 0.38 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#d8ae62', metalness: 0.78, roughness: 0.26 });

    const hearth = new THREE.Mesh(
        new THREE.BoxGeometry(1.94, 0.14, 0.84),
        new THREE.MeshStandardMaterial({ color: '#473c3a', roughness: 0.82 })
    );
    hearth.position.set(0, 0.07, 0.08);
    hearth.receiveShadow = true;
    fpGroup.add(hearth);

    const fpLeft = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.32, 0.56), brickMat);
    fpLeft.position.set(-0.68, 0.74, -0.02);
    fpLeft.castShadow = true;
    const fpRight = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.32, 0.56), brickMat);
    fpRight.position.set(0.68, 0.74, -0.02);
    fpRight.castShadow = true;
    const fpTop = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.34, 0.56), brickMat);
    fpTop.position.set(0, 1.24, -0.02);
    const fpBack = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.05, 0.1), new THREE.MeshStandardMaterial({ color: '#1d1514', roughness: 0.96 }));
    fpBack.position.set(0, 0.62, -0.22);
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.22, 2.25, 0.44), new THREE.MeshStandardMaterial({ color: '#e6d8c5', roughness: 0.86 }));
    chimney.position.set(0, 2.6, -0.06);

    // 双层雕塑感壁炉壁板架 + 两侧承托牛腿
    const mantel = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.11, 0.72), mantelMat);
    mantel.position.set(0, 1.48, 0.04);
    mantel.castShadow = true;
    const mantelSub = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.08, 0.62), mantelMat);
    mantelSub.position.set(0, 1.39, 0.02);
    fpGroup.add(fpLeft, fpRight, fpTop, fpBack, chimney, mantel, mantelSub);

    // 锻铁挡火栅栏（细节金属条）
    const screenFrameTop = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.024, 0.024), ironMat);
    screenFrameTop.position.set(0, 0.88, 0.28);
    fpGroup.add(screenFrameTop);
    for (let i = -4; i <= 4; i++) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.74, 6), ironMat);
        bar.position.set(i * 0.11, 0.51, 0.28);
        fpGroup.add(bar);
    }

    // 发光碳床与木柴
    const emberBed = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 12, 8),
        new THREE.MeshBasicMaterial({ color: '#ff5d1a' })
    );
    emberBed.scale.set(1.3, 0.22, 0.75);
    emberBed.position.set(0, 0.16, 0.02);
    fpGroup.add(emberBed);

    const logMat = new THREE.MeshStandardMaterial({ color: '#3b2419', roughness: 0.95 });
    for (const [lx, lz, ry] of [[-0.14, 0.02, 0.4], [0.14, 0.04, -0.45], [0, -0.04, 1.45]]) {
        const log = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.56, 8), logMat);
        log.position.set(lx, 0.22, lz);
        log.rotation.set(Math.PI / 2, 0, ry);
        fpGroup.add(log);
    }

    // 动态火焰与上升火星粒子
    const flames = [];
    const flameColors = ['#ff7426', '#ffaa33', '#ffe078'];
    for (let i = 0; i < 6; i++) {
        const f = new THREE.Mesh(
            new THREE.ConeGeometry(0.11 - (i % 3) * 0.02, 0.36 + (i % 2) * 0.14, 7),
            new THREE.MeshBasicMaterial({ color: flameColors[i % 3], transparent: true, opacity: 0.88 })
        );
        f.position.set((i - 2.5) * 0.1, 0.36 + (i % 2) * 0.05, (i % 2) * 0.04 - 0.02);
        f.userData.baseY = f.position.y;
        f.userData.phase = i * 1.1;
        fpGroup.add(f);
        flames.push(f);
    }
    const sparks = [];
    for (let i = 0; i < 10; i++) {
        const sp = new THREE.Mesh(
            new THREE.SphereGeometry(0.015, 6, 5),
            new THREE.MeshBasicMaterial({ color: '#ffcf66', transparent: true, opacity: 0.8 })
        );
        sp.userData = { ox: (Math.random() - 0.5) * 0.42, oz: (Math.random() - 0.5) * 0.15, phase: Math.random() * 6 };
        fpGroup.add(sp);
        sparks.push(sp);
    }

    const fireLight = new THREE.PointLight('#ff9445', 4.8, 8.8, 1.55);
    fireLight.position.set(0, 0.62, 0.48);
    fireLight.castShadow = true;
    fireLight.shadow.mapSize.set(512, 512);
    fpGroup.add(fireLight);

    // 壁炉架上的立体松枝花环 + 小红果 + 黄铜烛台高低蜡烛
    const garlPine = new THREE.MeshStandardMaterial({ color: '#21563a', roughness: 0.85 });
    const garlBerry = new THREE.MeshStandardMaterial({ color: '#d43640', roughness: 0.3 });
    for (let i = 0; i < 13; i++) {
        const gx = -0.84 + (i / 12) * 1.68;
        const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.18, 6), garlPine);
        tuft.position.set(gx, 1.56, 0.22);
        tuft.rotation.set(0.35, i * 0.5, (i % 2 === 0 ? 0.5 : -0.5));
        fpGroup.add(tuft);
        if (i % 2 === 0) {
            const b = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), garlBerry);
            b.position.set(gx, 1.58, 0.28);
            fpGroup.add(b);
        }
    }

    const stockings = [
        { x: -0.66, label: 'T', bg: '#c83e46' },
        { x: -0.22, label: 'Y', bg: '#2c664a' },
        { x: 0.22, label: '鸣', bg: '#7f8a96' },
        { x: 0.66, label: '宝', bg: '#d49a6a' }
    ];
    for (const st of stockings) {
        const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(0.19, 0.31, 0.06),
            new THREE.MeshStandardMaterial({ map: makeStockingTexture(st.label, st.bg), roughness: 0.85 })
        );
        mesh.position.set(st.x, 1.24, 0.34);
        mesh.rotation.z = (st.x < 0 ? 0.06 : -0.06);
        fpGroup.add(mesh);
    }

    // 壁炉架两侧高低黄铜烛台 + 圣诞镜框小画
    for (const [cx, h] of [[-0.78, 0.24], [-0.62, 0.16], [0.62, 0.16], [0.78, 0.24]]) {
        const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.05, 10), brassMat);
        holder.position.set(cx, 1.56, 0.06);
        const candle = new THREE.Mesh(
            new THREE.CylinderGeometry(0.036, 0.038, h, 10),
            new THREE.MeshStandardMaterial({ color: '#fff5e2', roughness: 0.55 })
        );
        candle.position.set(cx, 1.585 + h / 2, 0.06);
        const wick = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffde82' }));
        wick.position.set(cx, 1.61 + h, 0.06);
        fpGroup.add(holder, candle, wick);
    }

    // 烟囱正中挂一只复古金色圆框雪花挂饰
    const chimRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.028, 10, 28), brassMat);
    chimRing.position.set(0, 2.28, 0.18);
    const chimMirror = new THREE.Mesh(
        new THREE.CircleGeometry(0.3, 24),
        new THREE.MeshStandardMaterial({ color: '#2b3446', metalness: 0.85, roughness: 0.15 })
    );
    chimMirror.position.set(0, 2.28, 0.175);
    fpGroup.add(chimRing, chimMirror);

    let fireBoost = 0;
    registerInteractive(fpGroup, {
        type: 'fireplace',
        name: '暖光壁炉 · 点击添柴生火',
        onClick: (worldPos) => {
            fireBoost = 1.0;
            audio?.playFireBoost?.();
            onBubble?.(worldPos, '壁炉', '添了一块暖木柴，炉火烧得更旺啦 🔥');
        }
    }, interactives);

    // ---------- 3. 客厅圆润蓬松双人布艺沙发 + 苏格兰格纹抱枕 + 针织流苏毛毯 ----------
    const sofaGroup = new THREE.Group();
    sofaGroup.position.set(-2.4, 0.04, 1.78);
    sofaGroup.rotation.y = Math.PI;
    root.add(sofaGroup);

    const sofaMat = new THREE.MeshStandardMaterial({ color: '#dcd0c0', roughness: 0.92 });
    const sofaDarkWood = new THREE.MeshStandardMaterial({ color: '#4d311f', roughness: 0.6 });

    // 木质沙发脚
    for (const [sx, sz] of [[-1.08, -0.36], [1.08, -0.36], [-1.08, 0.36], [1.08, 0.36]]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.02, 0.14, 8), sofaDarkWood);
        leg.position.set(sx, 0.07, sz);
        sofaGroup.add(leg);
    }

    const sofaFrame = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.22, 0.92), sofaMat);
    sofaFrame.position.y = 0.22;
    sofaFrame.castShadow = true;
    sofaFrame.receiveShadow = true;
    sofaGroup.add(sofaFrame);

    // 左右独立圆润坐垫与蓬松靠垫
    for (const sx of [-0.52, 0.52]) {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.18, 0.82), sofaMat);
        seat.position.set(sx, 0.4, 0.03);
        seat.castShadow = true;
        const backCush = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.48, 0.24), sofaMat);
        backCush.position.set(sx, 0.68, -0.32);
        backCush.rotation.x = 0.12;
        backCush.castShadow = true;
        sofaGroup.add(seat, backCush);
    }

    // 圆弧滚边扶手
    for (const sx of [-1.12, 1.12]) {
        const armBase = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.44, 0.92), sofaMat);
        armBase.position.set(sx, 0.4, 0);
        const armTop = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.72, 6, 12), sofaMat);
        armTop.rotation.x = Math.PI / 2;
        armTop.position.set(sx, 0.62, 0);
        sofaGroup.add(armBase, armTop);
    }

    // 苏格兰圣诞格纹情侣抱枕
    const p1 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), new THREE.MeshStandardMaterial({ map: tartanRedTex, roughness: 0.9 }));
    p1.scale.set(1.05, 0.92, 0.45);
    p1.position.set(-0.66, 0.64, -0.1);
    p1.rotation.set(-0.18, 0.28, 0.1);
    const p2 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), new THREE.MeshStandardMaterial({ map: tartanGreenTex, roughness: 0.9 }));
    p2.scale.set(1.05, 0.92, 0.45);
    p2.position.set(0.66, 0.64, -0.1);
    p2.rotation.set(-0.18, -0.28, -0.1);
    // 搭在扶手上的暖金针织毛毯
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.48), new THREE.MeshStandardMaterial({ color: '#e5be84', roughness: 0.96 }));
    blanket.position.set(1.02, 0.48, 0.18);
    blanket.rotation.z = -0.12;
    sofaGroup.add(p1, p2, blanket);

    // ---------- 4. 胡桃木双层茶几 + 带杯柄棉花糖热可可 + 圣诞曲奇盘 + 主角礼物盒 ----------
    const tableGroup = new THREE.Group();
    tableGroup.position.set(-2.4, 0.04, 0.25);
    root.add(tableGroup);

    const woodMat = new THREE.MeshStandardMaterial({ color: '#643f27', roughness: 0.52, metalness: 0.06 });
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.065, 0.82), woodMat);
    tableTop.position.y = 0.42;
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    const lowerShelf = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.04, 0.6), woodMat);
    lowerShelf.position.y = 0.16;
    tableGroup.add(tableTop, lowerShelf);
    for (const [lx, lz] of [[-0.6, -0.32], [0.6, -0.32], [-0.6, 0.32], [0.6, 0.32]]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.022, 0.4, 10), woodMat);
        leg.position.set(lx, 0.2, lz);
        tableGroup.add(leg);
    }

    // 下层搁板上的相册精装画册
    const book1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.045, 0.24), new THREE.MeshStandardMaterial({ color: '#9c3940', roughness: 0.7 }));
    book1.position.set(-0.22, 0.2, 0.04);
    book1.rotation.y = 0.18;
    const book2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.038, 0.22), new THREE.MeshStandardMaterial({ color: '#2e5d46', roughness: 0.7 }));
    book2.position.set(-0.2, 0.242, 0.03);
    book2.rotation.y = -0.1;
    tableGroup.add(book1, book2);

    // 圣诞点心陶瓷盘 + 姜饼人/小甜点
    const plate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.13, 0.022, 18),
        new THREE.MeshStandardMaterial({ color: '#fbf6ef', roughness: 0.25 })
    );
    plate.position.set(-0.08, 0.465, -0.18);
    tableGroup.add(plate);
    for (const [cx, cz, colHex] of [[-0.12, -0.2, '#b9723c'], [-0.03, -0.16, '#c47b42'], [-0.09, -0.12, '#e89ca8']]) {
        const cookie = new THREE.Mesh(
            new THREE.CylinderGeometry(0.035, 0.035, 0.018, 10),
            new THREE.MeshStandardMaterial({ color: colHex, roughness: 0.75 })
        );
        cookie.position.set(cx, 0.484, cz);
        tableGroup.add(cookie);
    }

    // 双人热可可杯（带杯柄 + 浮着的白色棉花糖）+ 袅袅热气
    const steamPuffs = [];
    for (const [mx, mz, color, rotY] of [[-0.44, 0.14, '#eb9ca9', -0.4], [-0.18, 0.2, '#5a7ea3', 2.4]]) {
        const mugG = new THREE.Group();
        mugG.position.set(mx, 0.455, mz);
        mugG.rotation.y = rotY;
        const mugMat = new THREE.MeshStandardMaterial({ color, roughness: 0.28, metalness: 0.05 });
        const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.054, 0.115, 16), mugMat);
        mug.position.y = 0.058;
        const handle = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.009, 6, 14, Math.PI), mugMat);
        handle.position.set(0.06, 0.06, 0);
        handle.rotation.z = -Math.PI / 2;
        const cocoa = new THREE.Mesh(new THREE.CircleGeometry(0.054, 14), new THREE.MeshStandardMaterial({ color: '#4d2b18', roughness: 0.35 }));
        cocoa.rotation.x = -Math.PI / 2;
        cocoa.position.y = 0.112;
        // 浮在表面的两颗小棉花糖
        for (const [mmx, mmz] of [[-0.015, 0.01], [0.016, -0.012]]) {
            const marsh = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.016, 8), new THREE.MeshStandardMaterial({ color: '#fffaf4', roughness: 0.85 }));
            marsh.position.set(mmx, 0.116, mmz);
            mugG.add(marsh);
        }
        mugG.add(mug, handle, cocoa);
        tableGroup.add(mugG);

        for (let s = 0; s < 3; s++) {
            const puff = new THREE.Mesh(
                new THREE.SphereGeometry(0.025, 8, 6),
                new THREE.MeshBasicMaterial({ color: '#fff7ee', transparent: true, opacity: 0.35, depthWrite: false })
            );
            puff.userData = { baseX: mx, baseZ: mz, phase: s * 2.1 + mx * 4 };
            tableGroup.add(puff);
            steamPuffs.push(puff);
        }
    }

    // 圣诞主角礼物盒（点击打开圣诞信笺弹窗）
    const giftGroup = new THREE.Group();
    giftGroup.position.set(0.36, 0.455, -0.02);
    tableGroup.add(giftGroup);

    const giftBase = new THREE.Mesh(
        new THREE.BoxGeometry(0.34, 0.22, 0.34),
        new THREE.MeshStandardMaterial({ color: '#c43b44', roughness: 0.42 })
    );
    giftBase.position.y = 0.11;
    giftBase.castShadow = true;
    const giftLid = new THREE.Mesh(
        new THREE.BoxGeometry(0.37, 0.06, 0.37),
        new THREE.MeshStandardMaterial({ color: '#d84a52', roughness: 0.38 })
    );
    giftLid.position.y = 0.24;
    const ribMat = new THREE.MeshStandardMaterial({ color: '#f2cb79', metalness: 0.55, roughness: 0.25 });
    const ribA = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.055), ribMat);
    ribA.position.y = 0.14;
    const ribB = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.28, 0.38), ribMat);
    ribB.position.y = 0.14;
    const bowKnot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.052, 0.015, 24, 6), new THREE.MeshStandardMaterial({ color: '#f6d78e', metalness: 0.6, roughness: 0.22, emissive: '#4d3308' }));
    bowKnot.position.y = 0.298;
    giftGroup.add(giftBase, giftLid, ribA, ribB, bowKnot);

    registerInteractive(giftGroup, {
        type: 'gift',
        name: '圣诞礼物盒 · 点击拆开信笺',
        onClick: () => {
            audio?.playGift?.();
            onOpenLetter?.();
        }
    }, interactives);

    // ---------- 4.5 复古黑胶唱片机边柜（客厅前左角 x = -4.95, z = 2.05，可点击旋转播放） ----------
    const vinylCabinet = new THREE.Group();
    vinylCabinet.position.set(-4.88, 0.04, 2.05);
    vinylCabinet.rotation.y = Math.PI / 2;
    root.add(vinylCabinet);

    const cabBody = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.68, 0.5), woodMat);
    cabBody.position.y = 0.44;
    cabBody.castShadow = true;
    vinylCabinet.add(cabBody);
    for (const [cx, cz] of [[-0.4, -0.18], [0.4, -0.18], [-0.4, 0.18], [0.4, 0.18]]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.018, 0.14, 8), woodMat);
        leg.position.set(cx, 0.07, cz);
        vinylCabinet.add(leg);
    }
    const playerBase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.09, 0.42), new THREE.MeshStandardMaterial({ color: '#3b2418', roughness: 0.45 }));
    playerBase.position.set(-0.08, 0.825, 0);
    const vinylDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.012, 24), new THREE.MeshStandardMaterial({ color: '#151519', roughness: 0.22, metalness: 0.3 }));
    vinylDisc.position.set(-0.12, 0.88, 0);
    const vinylLabel = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.014, 16), new THREE.MeshStandardMaterial({ color: '#c94148', roughness: 0.5 }));
    vinylLabel.position.set(-0.12, 0.882, 0);
    const toneArm = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.016, 0.22), brassMat);
    toneArm.position.set(0.08, 0.9, -0.02);
    toneArm.rotation.y = 0.35;
    // 旁边的圣诞红花小盆栽
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.13, 12), new THREE.MeshStandardMaterial({ color: '#d8b796', roughness: 0.75 }));
    pot.position.set(0.32, 0.845, 0.02);
    const poinsettia = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), new THREE.MeshStandardMaterial({ color: '#c4343e', roughness: 0.75 }));
    poinsettia.position.set(0.32, 0.97, 0.02);
    vinylCabinet.add(playerBase, vinylDisc, vinylLabel, toneArm, pot, poinsettia);

    let vinylSpinning = true;
    registerInteractive(vinylCabinet, {
        type: 'vinyl',
        name: '复古黑胶唱片机 · 点击暂停/旋转',
        onClick: (worldPos) => {
            vinylSpinning = !vinylSpinning;
            audio?.playChime?.();
            onBubble?.(worldPos, '黑胶唱片机', vinylSpinning ? '唱针落下，循环播放圣诞爵士 🎵' : '轻轻抬起唱针，听窗外雪落 ❄️');
        }
    }, interactives);

    // 客厅门口双人毛绒拖鞋 + 猫咪双连食盆水碗（生活痕迹）
    const makeSlipperPair = (x, z, color, scale = 1) => {
        const g = new THREE.Group();
        g.position.set(x, 0.06, z);
        const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.95 });
        for (const sx of [-0.075, 0.075]) {
            const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.048 * scale, 0.12 * scale, 6, 10), mat);
            s.rotation.x = Math.PI / 2;
            s.scale.set(1, 1, 0.45);
            s.position.set(sx, 0.02, 0);
            g.add(s);
        }
        root.add(g);
    };
    makeSlipperPair(-0.55, 2.55, '#f2bfc8', 0.92);
    makeSlipperPair(-0.18, 2.62, '#6a7e99', 1.05);

    // 猫咪专属木架陶瓷双食盆（放在拱门旁墙边 x = -0.35, z = -2.42）
    const bowlStand = new THREE.Group();
    bowlStand.position.set(-0.42, 0.04, -2.52);
    const bsWood = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.22), new THREE.MeshStandardMaterial({ color: '#b98f62', roughness: 0.7 }));
    bsWood.position.y = 0.03;
    bowlStand.add(bsWood);
    for (const [bx, fillCol] of [[-0.11, '#7a5436'], [0.11, '#a9d4f5']]) {
        const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.06, 14), new THREE.MeshStandardMaterial({ color: '#faf5ee', roughness: 0.25 }));
        bowl.position.set(bx, 0.065, 0);
        const fill = new THREE.Mesh(new THREE.CircleGeometry(0.07, 12), new THREE.MeshStandardMaterial({ color: fillCol, roughness: 0.4 }));
        fill.rotation.x = -Math.PI / 2;
        fill.position.set(bx, 0.092, 0);
        bowlStand.add(bowl, fill);
    }
    root.add(bowlStand);

    // 客厅毛线球（带缠绕纹理感）
    const yarnBall = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 16, 12),
        new THREE.MeshStandardMaterial({ color: '#e66c7a', roughness: 0.92 })
    );
    yarnBall.position.set(-1.05, 0.15, 0.65);
    yarnBall.castShadow = true;
    root.add(yarnBall);

    let yarnSpin = 0;
    registerInteractive(yarnBall, {
        type: 'yarn',
        name: '红色毛线球 · 点击滚一滚',
        onClick: (worldPos) => {
            yarnSpin = 1.0;
            audio?.playBell?.();
            onBubble?.(worldPos, '毛线球', '咕噜噜滚过去，鸣人和来宝眼睛都亮了 🧶');
        }
    }, interactives);

    // =========================================================================
    //  二、卧室区域（x ∈ [0.4, 5.4]）
    // =========================================================================

    // ---------- 5. 精致软包双人床 + 格纹冬被 + 蓬松双枕 + 床尾针织盖毯 ----------
    const bedGroup = new THREE.Group();
    bedGroup.position.set(3.65, 0.04, 0.65);
    root.add(bedGroup);

    const bedWood = new THREE.MeshStandardMaterial({ color: '#643f27', roughness: 0.56 });
    const bedFabric = new THREE.MeshStandardMaterial({ color: '#e6d8c7', roughness: 0.92 });
    const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.28, 2.06), bedWood);
    bedFrame.position.y = 0.2;
    bedFrame.castShadow = true;
    bedFrame.receiveShadow = true;
    // 软包竖条纹床头靠背 + 实木外框
    const headboardFrame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.32, 2.14), bedWood);
    headboardFrame.position.set(1.24, 0.68, 0);
    headboardFrame.castShadow = true;
    bedGroup.add(bedFrame, headboardFrame);

    for (let i = 0; i < 7; i++) {
        const tuft = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.72, 6, 10), bedFabric);
        tuft.position.set(1.13, 0.86, -0.84 + i * 0.28);
        tuft.scale.set(0.55, 1, 1.15);
        bedGroup.add(tuft);
    }

    const mattress = new THREE.Mesh(
        new THREE.BoxGeometry(2.34, 0.22, 1.94),
        new THREE.MeshStandardMaterial({ color: '#f7f1e8', roughness: 0.92 })
    );
    mattress.position.set(-0.02, 0.42, 0);

    // 温暖苏格兰格纹蓬松被褥 + 奶油翻边 + 床尾毛绒搭毯
    const duvet = new THREE.Mesh(
        new THREE.BoxGeometry(1.74, 0.26, 2.0),
        new THREE.MeshStandardMaterial({ map: tartanRedTex, roughness: 0.94 })
    );
    duvet.position.set(-0.32, 0.47, 0);
    duvet.castShadow = true;

    const duvetFold = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.28, 2.02),
        new THREE.MeshStandardMaterial({ color: '#f5ebdc', roughness: 0.94 })
    );
    duvetFold.position.set(0.58, 0.48, 0);

    const bedRunner = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.29, 2.04),
        new THREE.MeshStandardMaterial({ color: '#2b5941', roughness: 0.95 })
    );
    bedRunner.position.set(-0.88, 0.48, 0);

    // 蓬松圆润双人枕头 + 前排装饰小抱枕
    const pillowMat = new THREE.MeshStandardMaterial({ color: '#fbf5ec', roughness: 0.95 });
    for (const pz of [-0.48, 0.48]) {
        const pil = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), pillowMat);
        pil.scale.set(0.62, 0.34, 1.15);
        pil.position.set(0.88, 0.64, pz);
        pil.rotation.z = 0.24;
        bedGroup.add(pil);
    }
    const accentPil = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshStandardMaterial({ color: '#d89b6a', roughness: 0.92 }));
    accentPil.scale.set(0.55, 0.82, 1.05);
    accentPil.position.set(0.68, 0.66, 0);
    accentPil.rotation.z = 0.22;
    bedGroup.add(mattress, duvet, duvetFold, bedRunner, accentPil);

    // ---------- 6. 双抽屉实木床头柜 + 釉面暖光台灯 + 睡前读物 + 纪念日倒数牌 ----------
    const nsGroup = new THREE.Group();
    nsGroup.position.set(4.92, 0.04, -0.85);
    root.add(nsGroup);

    const nsBox = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.56, 0.58), bedWood);
    nsBox.position.y = 0.34;
    nsBox.castShadow = true;
    nsGroup.add(nsBox);
    // 抽屉面板与黄铜拉手
    for (const dy of [0.22, 0.46]) {
        const drawer = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.2, 0.48), new THREE.MeshStandardMaterial({ color: '#784e32', roughness: 0.55 }));
        drawer.position.set(-0.33, dy, 0);
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), brassMat);
        knob.position.set(-0.355, dy, 0);
        nsGroup.add(drawer, knob);
    }
    // 睡前读物小书堆
    const nightBook = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.16), new THREE.MeshStandardMaterial({ color: '#39526b', roughness: 0.7 }));
    nightBook.position.set(-0.08, 0.64, 0.16);
    nightBook.rotation.y = 0.22;
    nsGroup.add(nightBook);

    // 暖光台灯（陶瓷釉面灯座 + 暖绒灯罩）
    const lampGroup = new THREE.Group();
    lampGroup.position.set(0.02, 0.62, -0.08);
    nsGroup.add(lampGroup);

    const lampBase = new THREE.Mesh(
        new THREE.LatheGeometry([
            new THREE.Vector2(0.0, 0),
            new THREE.Vector2(0.095, 0),
            new THREE.Vector2(0.115, 0.09),
            new THREE.Vector2(0.075, 0.18),
            new THREE.Vector2(0.032, 0.24)
        ], 18),
        new THREE.MeshStandardMaterial({ color: '#d9b574', metalness: 0.45, roughness: 0.28 })
    );
    const lampShadeMat = new THREE.MeshStandardMaterial({
        color: '#fff0d4',
        emissive: '#ffbe66',
        emissiveIntensity: 0.88,
        roughness: 0.72
    });
    const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.21, 0.26, 20), lampShadeMat);
    lampShade.position.y = 0.34;
    const bedroomLampLight = new THREE.PointLight('#ffca7d', 3.5, 7.8, 1.55);
    bedroomLampLight.position.set(-0.25, 0.38, 0.15);
    lampGroup.add(lampBase, lampShade, bedroomLampLight);

    let sleepMood = false;
    function setSleepMood(next) {
        sleepMood = next;
        lampShadeMat.emissiveIntensity = sleepMood ? 0.32 : 0.88;
        onMoodChange?.(sleepMood);
    }
    registerInteractive(lampGroup, {
        type: 'lamp',
        name: '床头暖光台灯 · 点击切换氛围',
        onClick: (worldPos) => {
            setSleepMood(!sleepMood);
            audio?.playSwitch?.();
            onBubble?.(worldPos, '床头台灯', sleepMood ? '调成了温柔的睡前微光 🌙' : '点亮了温暖的圣诞夜灯 ✨');
        }
    }, interactives);

    // 另一侧床头柜 + 纪念日倒数牌 + 水晶圣诞雪球（可点击摇一摇）
    const ns2 = new THREE.Group();
    ns2.position.set(4.92, 0.04, 2.08);
    root.add(ns2);
    const ns2Box = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.56, 0.56), bedWood);
    ns2Box.position.y = 0.34;
    ns2Box.castShadow = true;
    for (const dy of [0.22, 0.46]) {
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), brassMat);
        knob.position.set(-0.335, dy, 0);
        ns2.add(knob);
    }
    const plaque = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.34, 0.44),
        new THREE.MeshStandardMaterial({ map: makeCountdownTexture(loveDays), roughness: 0.48 })
    );
    plaque.position.set(0.04, 0.79, 0.04);
    plaque.rotation.y = -0.35;
    ns2.add(ns2Box, plaque);

    // 飘窗水晶雪球（点击摇晃，球内小雪花飞舞）
    const globeGroup = new THREE.Group();
    globeGroup.position.set(2.65, 0.57, -2.7);
    root.add(globeGroup);
    const gBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.09, 16), new THREE.MeshStandardMaterial({ color: '#7a2f35', roughness: 0.45 }));
    gBase.position.y = 0.045;
    const gMiniTree = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 8), new THREE.MeshStandardMaterial({ color: '#246646', roughness: 0.8 }));
    gMiniTree.position.y = 0.15;
    const gGlass = new THREE.Mesh(
        new THREE.SphereGeometry(0.125, 18, 14),
        new THREE.MeshPhysicalMaterial({ color: '#e6f2ff', transparent: true, opacity: 0.35, roughness: 0.08, metalness: 0.1 })
    );
    gGlass.position.y = 0.18;
    const globeFlakes = [];
    for (let i = 0; i < 12; i++) {
        const fl = new THREE.Mesh(new THREE.SphereGeometry(0.008, 5, 4), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
        fl.userData = { a: i * 1.3, r: 0.03 + (i % 4) * 0.018, y: 0.12 + (i % 5) * 0.028 };
        fl.position.set(Math.cos(fl.userData.a) * fl.userData.r, fl.userData.y, Math.sin(fl.userData.a) * fl.userData.r);
        globeGroup.add(fl);
        globeFlakes.push(fl);
    }
    globeGroup.add(gBase, gMiniTree, gGlass);
    let globeShake = 0;
    registerInteractive(globeGroup, {
        type: 'snowglobe',
        name: '圣诞水晶雪球 · 点击摇一摇',
        onClick: (worldPos) => {
            globeShake = 1.0;
            audio?.playChime?.();
            onBubble?.(worldPos, '圣诞水晶球', '摇一摇，把今夜的雪悄悄珍藏起来 ❄️');
        }
    }, interactives);

    // ---------- 7. 卧室星空投影仪（点击在卧室墙面投射流动的圣诞星辰与字样） ----------
    const projGroup = new THREE.Group();
    projGroup.position.set(4.78, 0.62, 1.88);
    root.add(projGroup);

    const projBody = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 16, 12),
        new THREE.MeshStandardMaterial({ color: '#2b344d', metalness: 0.45, roughness: 0.3 })
    );
    projBody.position.y = 0.1;
    const projLens = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 12, 10),
        new THREE.MeshBasicMaterial({ color: '#ffd98c' })
    );
    projLens.position.set(-0.05, 0.16, -0.02);
    projGroup.add(projBody, projLens);

    const projPlaneMat = new THREE.MeshBasicMaterial({
        map: makeProjectionTexture(),
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });
    const projPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), projPlaneMat);
    projPlane.position.set(1.35, 2.55, -3.05);
    root.add(projPlane);

    let projectorOn = true;
    registerInteractive(projGroup, {
        type: 'projector',
        name: '星空圣诞投影仪 · 点击开关',
        onClick: (worldPos) => {
            projectorOn = !projectorOn;
            projLens.material.color.set(projectorOn ? '#ffd98c' : '#3a4259');
            audio?.playChime?.();
            onBubble?.(worldPos, '星空投影仪', projectorOn ? '墙上洒满了圣诞星辰 ✨' : '关掉投影，听窗外落雪声 ❄️');
        }
    }, interactives);

    // ---------- 8. 卧室飘窗软垫抱枕 + 精致小树 + 豪华猫爬架（含猫屋与逗猫球）与双猫窝 ----------
    const baySeat = new THREE.Mesh(
        new THREE.BoxGeometry(2.38, 0.44, 0.74),
        new THREE.MeshStandardMaterial({ color: '#dfd2c0', roughness: 0.88 })
    );
    baySeat.position.set(3.45, 0.24, -2.74);
    baySeat.receiveShadow = true;
    const bayCushion = new THREE.Mesh(
        new THREE.BoxGeometry(2.26, 0.12, 0.66),
        new THREE.MeshStandardMaterial({ color: '#c48f78', roughness: 0.95 })
    );
    bayCushion.position.set(3.45, 0.51, -2.74);
    root.add(baySeat, bayCushion);

    // 飘窗靠垫抱枕
    for (const [bx, colHex, rz] of [[3.2, '#e8dccb', 0.18], [3.68, '#325f48', -0.15]]) {
        const bc = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshStandardMaterial({ color: colHex, roughness: 0.94 }));
        bc.scale.set(1.05, 0.95, 0.45);
        bc.position.set(bx, 0.69, -2.9);
        bc.rotation.set(0.22, 0, rz);
        root.add(bc);
    }

    // 飘窗角落精致多层迷你圣诞树
    const miniTreeG = new THREE.Group();
    miniTreeG.position.set(4.32, 0.57, -2.7);
    const mtPot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.11, 10), new THREE.MeshStandardMaterial({ color: '#9c4348', roughness: 0.6 }));
    mtPot.position.y = 0.055;
    miniTreeG.add(mtPot);
    for (let i = 0; i < 3; i++) {
        const c = new THREE.Mesh(new THREE.ConeGeometry(0.18 - i * 0.045, 0.22, 10), new THREE.MeshStandardMaterial({ color: '#276447', roughness: 0.84 }));
        c.position.y = 0.19 + i * 0.13;
        miniTreeG.add(c);
    }
    const miniStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.04, 0), new THREE.MeshBasicMaterial({ color: '#ffe08a' }));
    miniStar.position.y = 0.59;
    miniTreeG.add(miniStar);
    root.add(miniTreeG);

    // 豪华猫爬架（含带圆洞的小猫屋、剑麻抓柱、双观景台与垂吊绒球）
    const catTree = new THREE.Group();
    catTree.position.set(1.15, 0.04, -2.28);
    root.add(catTree);
    const sisalMat = new THREE.MeshStandardMaterial({ color: '#c8a97e', roughness: 0.96 });
    const plushMat = new THREE.MeshStandardMaterial({ color: '#ebe1d5', roughness: 0.95 });

    const ctBase = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.08, 0.78), plushMat);
    ctBase.position.y = 0.04;
    ctBase.castShadow = true;
    // 猫屋立方体 + 深色圆拱洞口
    const catHouse = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.44), plushMat);
    catHouse.position.set(-0.24, 0.29, -0.08);
    catHouse.castShadow = true;
    const catHole = new THREE.Mesh(new THREE.CircleGeometry(0.13, 16), new THREE.MeshStandardMaterial({ color: '#2c2220', roughness: 0.95 }));
    catHole.position.set(-0.24, 0.26, 0.145);

    const post1 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.56, 10), sisalMat);
    post1.position.set(-0.24, 0.78, -0.08);
    const post2 = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 1.32, 10), sisalMat);
    post2.position.set(0.26, 0.7, 0.06);
    const plat1 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.075, 18), plushMat);
    plat1.position.set(-0.24, 1.08, -0.08);
    const plat2 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.075, 18), plushMat);
    plat2.position.set(0.26, 1.38, 0.06);
    // 顶台围边 + 垂吊小绒球玩具
    const plat2Rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.032, 8, 22), plushMat);
    plat2Rim.rotation.x = Math.PI / 2;
    plat2Rim.position.set(0.26, 1.43, 0.06);
    const toyString = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.24, 4), sisalMat);
    toyString.position.set(0.46, 1.24, 0.2);
    const toyPom = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), new THREE.MeshStandardMaterial({ color: '#e68c98', roughness: 0.95 }));
    toyPom.position.set(0.46, 1.11, 0.2);
    catTree.add(ctBase, catHouse, catHole, post1, post2, plat1, plat2, plat2Rim, toyString, toyPom);

    // 地面两个厚实软猫窝（给鸣人和来宝）
    for (const [bx, bz, c] of [[1.15, -1.35, '#8f9aa8'], [1.92, -1.62, '#e3b8be']]) {
        const rim = new THREE.Mesh(
            new THREE.TorusGeometry(0.27, 0.082, 12, 24),
            new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 })
        );
        rim.rotation.x = Math.PI / 2;
        rim.position.set(bx, 0.105, bz);
        rim.castShadow = true;
        const pad = new THREE.Mesh(
            new THREE.CylinderGeometry(0.25, 0.25, 0.05, 20),
            new THREE.MeshStandardMaterial({ color: '#f7f0e6', roughness: 0.95 })
        );
        pad.position.set(bx, 0.065, bz);
        root.add(rim, pad);
    }

    // ---------- 9. 实时更新动画 ----------
    const tmpColor = new THREE.Color();
    function update(dt, elapsed) {
        // 圣诞树顶星微旋 & 彩灯呼吸
        treeStar.rotation.y = Math.sin(elapsed * 0.9) * 0.35;
        for (const b of bulbMeshes) {
            const idx = b.userData.idx;
            const ph = b.userData.phase;
            if (treeMode === 0) {
                tmpColor.set(bulbColorsWarm[idx % bulbColorsWarm.length]);
                const k = 0.72 + Math.sin(elapsed * 2.2 + ph) * 0.28;
                b.material.color.copy(tmpColor).multiplyScalar(k * 1.25);
            } else if (treeMode === 1) {
                tmpColor.set(bulbColorsFestive[idx % bulbColorsFestive.length]);
                const k = 0.65 + Math.sin(elapsed * 3.8 + ph) * 0.35;
                b.material.color.copy(tmpColor).multiplyScalar(k * 1.35);
            } else {
                const wave = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(elapsed * 1.4 - idx * 0.16));
                tmpColor.set('#ffd991');
                b.material.color.copy(tmpColor).multiplyScalar(wave * 1.3);
            }
        }
        treeLight.intensity = (sleepMood ? 1.35 : 2.05) + Math.sin(elapsed * 2.1) * 0.22;

        // 壁炉火焰跳动、火星上升与添柴衰减
        fireBoost = Math.max(0, fireBoost - dt * 0.22);
        const boostK = 1 + fireBoost * 0.75;
        for (const f of flames) {
            const ph = f.userData.phase;
            const s = (0.82 + Math.sin(elapsed * 7.5 + ph) * 0.22) * boostK;
            f.scale.set(0.9 + Math.cos(elapsed * 6.2 + ph) * 0.12, s, 0.9);
            f.position.y = f.userData.baseY + (s - 1) * 0.14;
        }
        for (const sp of sparks) {
            const u = ((elapsed * (0.65 + fireBoost * 0.4) + sp.userData.phase) % 1);
            sp.position.set(
                sp.userData.ox + Math.sin(elapsed * 4 + sp.userData.phase) * 0.05,
                0.24 + u * 0.72,
                sp.userData.oz + Math.cos(elapsed * 3 + sp.userData.phase) * 0.03
            );
            sp.material.opacity = Math.sin(u * Math.PI) * 0.9;
        }
        fireLight.intensity = ((sleepMood ? 2.5 : 3.4) + Math.sin(elapsed * 8.2) * 0.34 + Math.cos(elapsed * 13.1) * 0.18) * boostK;

        // 黑胶唱片持续旋转
        if (vinylSpinning) {
            vinylDisc.rotation.y += dt * 1.8;
            vinylLabel.rotation.y += dt * 1.8;
        }

        // 圣诞水晶球摇晃飘雪
        if (globeShake > 0.001) {
            globeGroup.rotation.z = Math.sin(elapsed * 22) * 0.12 * globeShake;
            globeShake = Math.max(0, globeShake - dt * 0.55);
        } else {
            globeGroup.rotation.z *= 0.9;
        }
        const swirlSpeed = 0.7 + globeShake * 5.5;
        for (const fl of globeFlakes) {
            fl.userData.a += dt * swirlSpeed;
            const yOff = Math.sin(elapsed * 2 + fl.userData.a) * (0.015 + globeShake * 0.045);
            fl.position.set(
                Math.cos(fl.userData.a) * fl.userData.r,
                Math.max(0.11, Math.min(0.27, fl.userData.y + yOff)),
                Math.sin(fl.userData.a) * fl.userData.r
            );
        }

        // 卧室台灯强度平滑
        const targetLamp = sleepMood ? 0.95 : 2.35;
        bedroomLampLight.intensity += (targetLamp - bedroomLampLight.intensity) * Math.min(1, dt * 4);

        // 星空投影柔和呼吸与缓慢漂移
        const targetProj = projectorOn ? (sleepMood ? 0.95 : 0.68) : 0;
        projPlaneMat.opacity += (targetProj - projPlaneMat.opacity) * Math.min(1, dt * 4);
        projPlane.position.y = 2.55 + Math.sin(elapsed * 0.6) * 0.05;

        // 热可可袅袅热气
        for (const puff of steamPuffs) {
            const u = ((elapsed * 0.35 + puff.userData.phase) % 1);
            puff.position.set(
                puff.userData.baseX + Math.sin(elapsed * 1.8 + puff.userData.phase) * 0.03,
                0.59 + u * 0.34,
                puff.userData.baseZ + Math.cos(elapsed * 1.5 + puff.userData.phase) * 0.025
            );
            const sc = 0.7 + u * 1.1;
            puff.scale.setScalar(sc);
            puff.material.opacity = Math.sin(u * Math.PI) * 0.32;
        }

        // 毛线球受点击后的滚动回弹
        if (yarnSpin > 0.001) {
            yarnBall.rotation.x += dt * 7 * yarnSpin;
            yarnBall.rotation.z -= dt * 5 * yarnSpin;
            yarnBall.position.x = -1.05 + Math.sin(elapsed * 6) * 0.14 * yarnSpin;
            yarnSpin = Math.max(0, yarnSpin - dt * 0.65);
        }
    }

    return {
        root,
        interactives,
        update,
        setSleepMood,
        getSleepMood: () => sleepMood
    };
}
