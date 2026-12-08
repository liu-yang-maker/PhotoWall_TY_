/*
 * christmas-props-1f.js
 * 一楼（1F）家具、情侣生活细节与互动机关：
 * - 玄关（x ∈ [-8.1, -5.0], z ∈ [1.8, 3.3]）：换鞋凳、衣帽架、欢迎地垫、情侣拖鞋
 * - 暖意大客厅（x ∈ [-8.0, 1.0]）：6层多簇覆雪圣诞树、砌砖壁炉（火星+4只圣诞袜）、格纹沙发、胡桃木茶几（热可可+曲奇+拆信礼物盒）、黑胶唱片机、毛线球
 * - 专属猫房（x ∈ [3.1, 8.1]）：墙面空中猫跳台与吊桥、豪华太空舱猫爬架、双软猫窝、自动饮水机与双陶瓷食盆、电动逗猫棒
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

export function makePlaidTexture(baseHex, stripeA, stripeB) {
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

function makeWelcomeMatTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#a47952';
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = '#6f4b2f';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 240, 112);
    ctx.fillStyle = '#3a2214';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('WELCOME HOME', 128, 62);
    ctx.font = '14px Georgia, serif';
    ctx.fillText('TONG · YANG · CATS', 128, 92);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function registerInteractive(obj, meta, interactives) {
    obj.userData.interactive = meta;
    obj.traverse((ch) => {
        if (ch.isMesh) ch.userData.interactiveRoot = obj;
    });
    interactives.push(obj);
}

export function createProps1F(scene, { onOpenLetter, onBubble, onTeaseCats, audio } = {}) {
    const root = new THREE.Group();
    scene.add(root);
    const interactives = [];

    const brickTex = makeBrickTextures();
    const tartanRedTex = makePlaidTexture('#9e333a', 'rgba(28, 72, 48, 0.45)', 'rgba(242, 206, 130, 0.55)');
    const tartanGreenTex = makePlaidTexture('#275940', 'rgba(165, 52, 58, 0.45)', 'rgba(240, 210, 145, 0.5)');
    const woodMat = new THREE.MeshStandardMaterial({ color: '#643f27', roughness: 0.52, metalness: 0.06 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#d8ae62', metalness: 0.78, roughness: 0.26 });
    const ironMat = new THREE.MeshStandardMaterial({ color: '#242226', metalness: 0.72, roughness: 0.38 });

    // =========================================================================
    //  一、玄关区域（x ∈ [-8.1, -5.0], z ∈ [1.8, 3.3]）
    // =========================================================================
    // 欢迎地垫
    const welcomeMat = new THREE.Mesh(
        new THREE.BoxGeometry(1.45, 0.025, 0.78),
        new THREE.MeshStandardMaterial({ map: makeWelcomeMatTexture(), roughness: 0.96 })
    );
    welcomeMat.position.set(-6.2, 0.052, 2.95);
    welcomeMat.receiveShadow = true;
    root.add(welcomeMat);

    // 换鞋凳（靠左墙 x = -7.85, z = 2.45）
    const bench = new THREE.Group();
    bench.position.set(-7.85, 0.04, 2.45);
    const bTop = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.08, 1.15), woodMat);
    bTop.position.y = 0.44;
    const bPad = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 1.08), new THREE.MeshStandardMaterial({ color: '#dfd2c0', roughness: 0.94 }));
    bPad.position.y = 0.51;
    const bShelf = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 1.02), woodMat);
    bShelf.position.y = 0.16;
    bench.add(bTop, bPad, bShelf);
    for (const [bx, bz] of [[-0.22, -0.5], [0.22, -0.5], [-0.22, 0.5], [0.22, 0.5]]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.44, 8), woodMat);
        leg.position.set(bx, 0.22, bz);
        bench.add(leg);
    }
    root.add(bench);

    // 落地实木衣帽架（挂着圣诞红围巾与大衣 x = -7.75, z = 1.48）
    const rack = new THREE.Group();
    rack.position.set(-7.75, 0.04, 1.48);
    const rackBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.06, 12), woodMat);
    rackBase.position.y = 0.03;
    const rackPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 1.82, 10), woodMat);
    rackPole.position.y = 0.92;
    const scarfHang = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.42, 6, 8), new THREE.MeshStandardMaterial({ color: '#c43a42', roughness: 0.9 }));
    scarfHang.position.set(0.11, 1.48, 0.04);
    scarfHang.rotation.z = 0.18;
    const hatHang = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), new THREE.MeshStandardMaterial({ color: '#e6d6bf', roughness: 0.92 }));
    hatHang.position.set(-0.08, 1.76, -0.02);
    rack.add(rackBase, rackPole, scarfHang, hatHang);
    root.add(rack);
    registerInteractive(rack, {
        type: 'coatrack',
        name: '实木衣帽架 · 点击挂大衣/戴围巾',
        onClick: (worldPos) => {
            audio?.playPaper?.();
            onBubble?.(worldPos, '玄关衣帽架 🧣', '把沾着雪花的大衣挂好，屋里的暖气一下子扑面而来');
        }
    }, interactives);

    // 门口双人毛绒拖鞋（晓彤粉 + 洋灰蓝，点击模拟进门换鞋）
    const slippersInteractive = new THREE.Group();
    root.add(slippersInteractive);
    const makeSlipperPair = (x, z, color, scale = 1) => {
        const g = new THREE.Group();
        g.position.set(x, 0.055, z);
        const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.95 });
        for (const sx of [-0.075, 0.075]) {
            const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.048 * scale, 0.12 * scale, 6, 10), mat);
            s.rotation.x = Math.PI / 2;
            s.scale.set(1, 1, 0.45);
            s.position.set(sx, 0.02, 0);
            g.add(s);
        }
        slippersInteractive.add(g);
    };
    makeSlipperPair(-5.45, 2.75, '#f2bfc8', 0.92);
    makeSlipperPair(-5.05, 2.82, '#6a7e99', 1.05);
    registerInteractive(slippersInteractive, {
        type: 'slippers',
        name: '情侣毛绒拖鞋 · 点击进门换鞋',
        onClick: (worldPos) => {
            audio?.playSwitch?.();
            onBubble?.(worldPos, '暖绒拖鞋', '踩进软乎乎的毛绒拖鞋，把外面的寒气都抖掉啦 🧦');
        }
    }, interactives);

    // 门廊外黄铜复古门铃按钮（挂在门框右侧 x = -4.92, y = 1.42, z = 3.74）
    const bellGroup = new THREE.Group();
    bellGroup.position.set(-4.92, 1.42, 3.74);
    const bellPlate = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.17, 0.03), brassMat);
    const bellBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.035, 12), new THREE.MeshBasicMaterial({ color: '#ffe59c' }));
    bellBtn.rotation.x = Math.PI / 2;
    bellBtn.position.z = 0.018;
    bellGroup.add(bellPlate, bellBtn);
    root.add(bellGroup);
    registerInteractive(bellGroup, {
        type: 'doorbell',
        name: '黄铜门铃 · 点击按响门铃',
        onClick: (worldPos) => {
            audio?.playDoorbell?.();
            onBubble?.(worldPos, '叮咚！', '屋里传来两只小猫奔向门口的哒哒哒脚步声 🐾');
        }
    }, interactives);

    // =========================================================================
    //  二、暖意大客厅（x ∈ [-7.4, 0.8]）
    // =========================================================================

    // ---------- 1. 电影级逼真冷杉圣诞树（InstancedMesh 480+ 自然下垂松针枝簇 + 垂坠铜线灯串 + 吹制玻璃饰球） ----------
    const treeGroup = new THREE.Group();
    treeGroup.position.set(-6.75, 0.04, -2.15);
    root.add(treeGroup);

    // 圆形针织格纹树裙 + 复古木桶底座 + 粗糙树干
    const treeSkirt = new THREE.Mesh(
        new THREE.CylinderGeometry(1.12, 1.24, 0.04, 32),
        new THREE.MeshStandardMaterial({ map: tartanRedTex, roughness: 0.95 })
    );
    treeSkirt.position.y = 0.02;
    treeSkirt.receiveShadow = true;
    const treePot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.26, 0.36, 16),
        new THREE.MeshStandardMaterial({ color: '#5c3923', roughness: 0.82 })
    );
    treePot.position.y = 0.2;
    const potBand = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.016, 8, 20), brassMat);
    potBand.rotation.x = Math.PI / 2;
    potBand.position.y = 0.28;
    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.13, 3.05, 12),
        new THREE.MeshStandardMaterial({ color: '#3b2416', roughness: 0.95 })
    );
    trunk.position.y = 1.65;
    treeGroup.add(treeSkirt, treePot, potBand, trunk);

    // 程序化真实松针枝簇贴图（羽状辐射松针 + 枝尖霜雪，彻底告别光秃圆锥！）
    function makePineSprigTexture() {
        const c = document.createElement('canvas');
        c.width = 128;
        c.height = 128;
        const ctx = c.getContext('2d');
        ctx.clearRect(0, 0, 128, 128);
        // 中心枝干
        ctx.strokeStyle = '#3c2a1b';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(64, 124);
        ctx.lineTo(64, 16);
        ctx.stroke();
        // 放射状密集松针
        for (let i = 0; i < 68; i++) {
            const t = i / 68;
            const cy = 118 - t * 102;
            const spread = (1 - t * 0.55) * 52;
            const side = i % 2 === 0 ? 1 : -1;
            const len = spread * (0.65 + (i % 5) * 0.09);
            const g = 66 + Math.floor(t * 48) + (i % 3) * 8;
            ctx.strokeStyle = t > 0.78 && i % 3 === 0
                ? 'rgba(224, 238, 248, 0.92)' // 枝尖微微落霜
                : `rgb(${20 + (i % 4) * 4}, ${g}, ${42 + Math.floor(t * 22)})`;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(64, cy);
            ctx.lineTo(64 + side * len, cy - 16 - (i % 4) * 3);
            ctx.stroke();
        }
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
    }

    const sprigTex = makePineSprigTexture();
    const sprigMat = new THREE.MeshStandardMaterial({
        map: sprigTex,
        alphaTest: 0.35,
        side: THREE.DoubleSide,
        roughness: 0.82,
        metalness: 0.04
    });

    // 460 片交叉立体松针枝片（InstancedMesh 高性能渲染，蓬松自然、有真实垂坠弧度）
    const sprigCount = 460;
    const sprigGeo = new THREE.PlaneGeometry(0.46, 0.54);
    sprigGeo.translate(0, 0.24, 0);
    const sprigInst = new THREE.InstancedMesh(sprigGeo, sprigMat, sprigCount);
    const dummy = new THREE.Object3D();
    const tmpTint = new THREE.Color();
    let si = 0;

    // 11 层由底至顶，每层向外自然辐射微垂
    const tiers = 11;
    for (let t = 0; t < tiers; t++) {
        const u = t / (tiers - 1);
        const yBase = 0.56 + u * 2.52;
        const maxR = (1 - u * 0.86) * 1.08;
        const perTier = Math.max(12, Math.round(58 * (1 - u * 0.72)));
        for (let j = 0; j < perTier && si < sprigCount; j++) {
            const ang = (j / perTier) * Math.PI * 2 + t * 0.618 + ((j % 3) - 1) * 0.08;
            const rNorm = 0.25 + ((j * 7) % 10) / 13;
            const r = maxR * rNorm;
            const droop = 0.92 + (1 - u) * 0.38 + ((j % 4) - 1.5) * 0.08;
            const sc = (0.68 + (1 - u) * 0.52) * (0.85 + (j % 3) * 0.12);

            dummy.position.set(Math.cos(ang) * r * 0.58, yBase - rNorm * 0.14, Math.sin(ang) * r * 0.58);
            dummy.rotation.set(0, -ang + Math.PI / 2, 0);
            dummy.rotateX(droop);
            dummy.rotateZ(((j % 5) - 2) * 0.14);
            dummy.scale.set(sc, sc * 1.08, sc);
            dummy.updateMatrix();
            sprigInst.setMatrixAt(si, dummy.matrix);

            // 深浅松绿自然变化（越靠近内芯越深，外缘略亮）
            const lum = 0.65 + rNorm * 0.42 + u * 0.12;
            tmpTint.setRGB(lum * 0.86, lum * 1.0, lum * 0.88);
            sprigInst.setColorAt(si, tmpTint);
            si++;
        }
    }
    sprigInst.count = si;
    sprigInst.instanceMatrix.needsUpdate = true;
    if (sprigInst.instanceColor) sprigInst.instanceColor.needsUpdate = true;
    treeGroup.add(sprigInst);

    // 内芯暗绿遮光体（防止透过松针看到完全镂空的背墙）
    const innerCore = new THREE.Mesh(
        new THREE.ConeGeometry(0.62, 2.55, 10),
        new THREE.MeshStandardMaterial({ color: '#0f2b1e', roughness: 0.96 })
    );
    innerCore.position.y = 1.82;
    treeGroup.add(innerCore);

    // 垂坠感立体金色丝带 + 96 颗微光暖金铜线小灯珠 + 物理清漆玻璃饰球
    const ribbonPts = [];
    for (let i = 0; i <= 54; i++) {
        const u = i / 54;
        const y = 0.62 + u * 2.42 + Math.sin(u * Math.PI * 18) * 0.035;
        const r = (1 - u * 0.86) * 1.02;
        const a = u * Math.PI * 9.5;
        ribbonPts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    const ribbonMesh = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ribbonPts), 84, 0.018, 6, false),
        new THREE.MeshStandardMaterial({ color: '#e6bc68', metalness: 0.78, roughness: 0.24 })
    );
    treeGroup.add(ribbonMesh);

    const bulbMeshes = [];
    const bulbColorsWarm = ['#ffcf75', '#ffe8a8', '#ffb35c', '#fff3d6'];
    const bulbColorsFestive = ['#ff5e6c', '#ffd166', '#6ee7b7', '#7cc4ff', '#f7a8d0'];
    const bulbGeo = new THREE.SphereGeometry(0.028, 8, 6);
    const ornGeo = new THREE.SphereGeometry(0.064, 14, 12);
    const ornMats = [
        new THREE.MeshPhysicalMaterial({ color: '#c92e3a', metalness: 0.45, roughness: 0.12, clearcoat: 1.0 }),
        new THREE.MeshPhysicalMaterial({ color: '#e8bc5c', metalness: 0.85, roughness: 0.14, clearcoat: 0.9 }),
        new THREE.MeshPhysicalMaterial({ color: '#f8f2ea', metalness: 0.2, roughness: 0.18, clearcoat: 1.0 }),
        new THREE.MeshPhysicalMaterial({ color: '#d8768c', metalness: 0.5, roughness: 0.15, clearcoat: 1.0 })
    ];
    for (let i = 0; i < 82; i++) {
        const u = i / 81;
        const y = 0.62 + u * 2.48 + Math.sin(i * 1.4) * 0.03;
        const radius = (1 - u * 0.85) * 1.02;
        const ang = u * Math.PI * 14.5;
        const bulb = new THREE.Mesh(bulbGeo, new THREE.MeshBasicMaterial({ color: bulbColorsWarm[i % 4] }));
        bulb.position.set(Math.cos(ang) * radius, y, Math.sin(ang) * radius);
        bulb.userData = { phase: i * 0.36, idx: i };
        treeGroup.add(bulb);
        bulbMeshes.push(bulb);
        if (i % 3 === 1 && u < 0.88) {
            const orn = new THREE.Mesh(ornGeo, ornMats[i % ornMats.length]);
            orn.position.set(Math.cos(ang + 0.52) * (radius - 0.03), y - 0.04, Math.sin(ang + 0.52) * (radius - 0.03));
            const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.022, 8), brassMat);
            cap.position.y = 0.068;
            orn.add(cap);
            treeGroup.add(orn);
        }
    }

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
    treeStar.position.y = 3.3;
    treeGroup.add(treeStar);

    const treeLight = new THREE.PointLight('#ffcf78', 2.0, 6.0, 1.75);
    treeLight.position.set(0.3, 1.9, 0.7);
    treeGroup.add(treeLight);

    // 树下礼盒堆
    for (const g of [
        { p: [-0.58, 0.16, 0.55], s: [0.32, 0.26, 0.3], c: '#c94148', r: '#f5d28c', ry: 0.25 },
        { p: [0.54, 0.14, 0.58], s: [0.28, 0.22, 0.28], c: '#2e6a4f', r: '#e8c47a', ry: -0.35 },
        { p: [0.1, 0.12, 0.78], s: [0.24, 0.18, 0.24], c: '#d89b52', r: '#fff3e2', ry: 0.15 }
    ]) {
        const box = new THREE.Mesh(new THREE.BoxGeometry(...g.s), new THREE.MeshStandardMaterial({ color: g.c, roughness: 0.52 }));
        box.position.set(...g.p);
        box.rotation.y = g.ry;
        const rMat = new THREE.MeshStandardMaterial({ color: g.r, metalness: 0.35, roughness: 0.35 });
        box.add(
            new THREE.Mesh(new THREE.BoxGeometry(g.s[0] + 0.015, g.s[1] + 0.015, 0.042), rMat),
            new THREE.Mesh(new THREE.BoxGeometry(0.042, g.s[1] + 0.015, g.s[2] + 0.015), rMat)
        );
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

    // ---------- 2. 真实砌砖壁炉（x = -3.6, z = -3.22） ----------
    const fpGroup = new THREE.Group();
    fpGroup.position.set(-3.6, 0.04, -3.22);
    root.add(fpGroup);

    const brickMat = new THREE.MeshStandardMaterial({ map: brickTex.map, bumpMap: brickTex.bumpMap, bumpScale: 0.025, roughness: 0.9 });
    const mantelMat = new THREE.MeshStandardMaterial({ color: '#f4ece0', roughness: 0.58 });
    const hearth = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.14, 0.86), new THREE.MeshStandardMaterial({ color: '#473c3a', roughness: 0.82 }));
    hearth.position.set(0, 0.07, 0.08);
    const fpLeft = new THREE.Mesh(new THREE.BoxGeometry(0.44, 1.32, 0.56), brickMat);
    fpLeft.position.set(-0.7, 0.74, -0.02);
    const fpRight = new THREE.Mesh(new THREE.BoxGeometry(0.44, 1.32, 0.56), brickMat);
    fpRight.position.set(0.7, 0.74, -0.02);
    const fpTop = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.34, 0.56), brickMat);
    fpTop.position.set(0, 1.24, -0.02);
    const fpBack = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.05, 0.1), new THREE.MeshStandardMaterial({ color: '#1d1514', roughness: 0.96 }));
    fpBack.position.set(0, 0.62, -0.22);
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.24, 2.28, 0.44), new THREE.MeshStandardMaterial({ color: '#e6d8c5', roughness: 0.86 }));
    chimney.position.set(0, 2.62, -0.06);
    const mantel = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.11, 0.72), mantelMat);
    mantel.position.set(0, 1.48, 0.04);
    const mantelSub = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.08, 0.62), mantelMat);
    mantelSub.position.set(0, 1.39, 0.02);
    fpGroup.add(hearth, fpLeft, fpRight, fpTop, fpBack, chimney, mantel, mantelSub);

    // 锻铁挡火栅栏
    const screenTop = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.024, 0.024), ironMat);
    screenTop.position.set(0, 0.88, 0.28);
    fpGroup.add(screenTop);
    for (let i = -4; i <= 4; i++) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.74, 6), ironMat);
        bar.position.set(i * 0.11, 0.51, 0.28);
        fpGroup.add(bar);
    }

    // 发光碳床 + 木柴 + 动态火焰 + 上升火星
    const emberBed = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), new THREE.MeshBasicMaterial({ color: '#ff5d1a' }));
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

    const flames = [];
    const flameColors = ['#ff7426', '#ffaa33', '#ffe078'];
    for (let i = 0; i < 6; i++) {
        const f = new THREE.Mesh(
            new THREE.ConeGeometry(0.11 - (i % 3) * 0.02, 0.36 + (i % 2) * 0.14, 7),
            new THREE.MeshBasicMaterial({ color: flameColors[i % 3], transparent: true, opacity: 0.88 })
        );
        f.position.set((i - 2.5) * 0.1, 0.36 + (i % 2) * 0.05, (i % 2) * 0.04 - 0.02);
        f.userData = { baseY: f.position.y, phase: i * 1.1 };
        fpGroup.add(f);
        flames.push(f);
    }
    const sparks = [];
    for (let i = 0; i < 10; i++) {
        const sp = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 5), new THREE.MeshBasicMaterial({ color: '#ffcf66', transparent: true, opacity: 0.8 }));
        sp.userData = { ox: (Math.random() - 0.5) * 0.42, oz: (Math.random() - 0.5) * 0.15, phase: Math.random() * 6 };
        fpGroup.add(sp);
        sparks.push(sp);
    }

    const fireLight = new THREE.PointLight('#ff9445', 3.4, 9.2, 1.55);
    fireLight.position.set(0, 0.68, 0.55);
    fpGroup.add(fireLight);

    // 松枝花环 + 4只圣诞袜 + 烛台 + 复古金框圆镜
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
    // 4 只可分别点击抽彩蛋的圣诞袜（T / Y / 鸣 / 宝）
    for (const st of [
        { x: -0.66, label: 'T', bg: '#c83e46', name: '晓彤的圣诞袜 (T)', gift: '里面藏着一张「永远无条件偏爱晓彤」兑奖券与一颗草莓松露巧克力 🍓' },
        { x: -0.22, label: 'Y', bg: '#2c664a', name: '洋的圣诞袜 (Y)', gift: '里面塞着晓彤手写的小纸条：「今年辛苦啦，明年也要一起看雪」💌' },
        { x: 0.22, label: '鸣', bg: '#7f8a96', name: '鸣人的圣诞袜', gift: '装满了冻干鸡肉粒和一根新猫薄荷小鱼干，鸣人已经闻到味了 🐟' },
        { x: 0.66, label: '宝', bg: '#d49a6a', name: '来宝的圣诞袜', gift: '是一枚会响的小金铃铛和三根最爱的猫条，来宝开心得直摇尾巴 🔔' }
    ]) {
        const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(0.19, 0.31, 0.06),
            new THREE.MeshStandardMaterial({ map: makeStockingTexture(st.label, st.bg), roughness: 0.85 })
        );
        mesh.position.set(st.x, 1.24, 0.35);
        mesh.rotation.z = (st.x < 0 ? 0.06 : -0.06);
        fpGroup.add(mesh);
        registerInteractive(mesh, {
            type: 'stocking',
            name: `${st.name} · 点击摸一摸里面的礼物`,
            onClick: (worldPos) => {
                audio?.playGift?.();
                onBubble?.(worldPos, st.name, st.gift);
            }
        }, interactives);
    }
    for (const [cx, h] of [[-0.78, 0.24], [-0.62, 0.16], [0.62, 0.16], [0.78, 0.24]]) {
        const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.05, 10), brassMat);
        holder.position.set(cx, 1.56, 0.06);
        const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, h, 10), new THREE.MeshStandardMaterial({ color: '#fff5e2', roughness: 0.55 }));
        candle.position.set(cx, 1.585 + h / 2, 0.06);
        const wick = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffde82' }));
        wick.position.set(cx, 1.61 + h, 0.06);
        fpGroup.add(holder, candle, wick);
    }
    const chimRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.028, 10, 28), brassMat);
    chimRing.position.set(0, 2.28, 0.18);
    const chimMirror = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24), new THREE.MeshStandardMaterial({ color: '#2b3446', metalness: 0.85, roughness: 0.15 }));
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

    // ---------- 3. 客厅双人沙发 + 苏格兰格纹抱枕（x = -2.2, z = 1.85） ----------
    const sofaGroup = new THREE.Group();
    sofaGroup.position.set(-2.2, 0.04, 1.85);
    sofaGroup.rotation.y = Math.PI;
    root.add(sofaGroup);

    const sofaMat = new THREE.MeshStandardMaterial({ color: '#dcd0c0', roughness: 0.92 });
    for (const [sx, sz] of [[-1.12, -0.36], [1.12, -0.36], [-1.12, 0.36], [1.12, 0.36]]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.02, 0.14, 8), woodMat);
        leg.position.set(sx, 0.07, sz);
        sofaGroup.add(leg);
    }
    const sofaFrame = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.22, 0.94), sofaMat);
    sofaFrame.position.y = 0.22;
    sofaGroup.add(sofaFrame);
    for (const sx of [-0.55, 0.55]) {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.18, 0.84), sofaMat);
        seat.position.set(sx, 0.4, 0.03);
        const backCush = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.48, 0.24), sofaMat);
        backCush.position.set(sx, 0.68, -0.32);
        backCush.rotation.x = 0.12;
        sofaGroup.add(seat, backCush);
    }
    for (const sx of [-1.18, 1.18]) {
        const armBase = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.44, 0.94), sofaMat);
        armBase.position.set(sx, 0.4, 0);
        const armTop = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.74, 6, 12), sofaMat);
        armTop.rotation.x = Math.PI / 2;
        armTop.position.set(sx, 0.62, 0);
        sofaGroup.add(armBase, armTop);
    }
    const p1 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), new THREE.MeshStandardMaterial({ map: tartanRedTex, roughness: 0.9 }));
    p1.scale.set(1.05, 0.92, 0.45);
    p1.position.set(-0.68, 0.64, -0.1);
    p1.rotation.set(-0.18, 0.28, 0.1);
    const p2 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), new THREE.MeshStandardMaterial({ map: tartanGreenTex, roughness: 0.9 }));
    p2.scale.set(1.05, 0.92, 0.45);
    p2.position.set(0.68, 0.64, -0.1);
    p2.rotation.set(-0.18, -0.28, -0.1);
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.48), new THREE.MeshStandardMaterial({ color: '#e5be84', roughness: 0.96 }));
    blanket.position.set(1.06, 0.48, 0.18);
    blanket.rotation.z = -0.12;
    sofaGroup.add(p1, p2, blanket);

    // ---------- 4. 胡桃木茶几 + 热可可 + 曲奇 + 圣诞礼物盒（x = -2.2, z = 0.35） ----------
    const tableGroup = new THREE.Group();
    tableGroup.position.set(-2.2, 0.04, 0.35);
    root.add(tableGroup);

    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.065, 0.84), woodMat);
    tableTop.position.y = 0.42;
    const lowerShelf = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 0.62), woodMat);
    lowerShelf.position.y = 0.16;
    tableGroup.add(tableTop, lowerShelf);
    for (const [lx, lz] of [[-0.62, -0.32], [0.62, -0.32], [-0.62, 0.32], [0.62, 0.32]]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.022, 0.4, 10), woodMat);
        leg.position.set(lx, 0.2, lz);
        tableGroup.add(leg);
    }

    // 点心盘 + 曲奇
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.022, 18), new THREE.MeshStandardMaterial({ color: '#fbf6ef', roughness: 0.25 }));
    plate.position.set(-0.08, 0.465, -0.18);
    tableGroup.add(plate);
    for (const [cx, cz, colHex] of [[-0.12, -0.2, '#b9723c'], [-0.03, -0.16, '#c47b42'], [-0.09, -0.12, '#e89ca8']]) {
        const cookie = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.018, 10), new THREE.MeshStandardMaterial({ color: colHex, roughness: 0.75 }));
        cookie.position.set(cx, 0.484, cz);
        tableGroup.add(cookie);
    }

    // 双人热可可杯 + 棉花糖 + 热气（点击干杯暖手）
    const steamPuffs = [];
    const cocoaGroup = new THREE.Group();
    tableGroup.add(cocoaGroup);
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
        mugG.add(mug, handle, cocoa);
        for (const [mmx, mmz] of [[-0.015, 0.01], [0.016, -0.012]]) {
            const marsh = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.016, 8), new THREE.MeshStandardMaterial({ color: '#fffaf4', roughness: 0.85 }));
            marsh.position.set(mmx, 0.116, mmz);
            mugG.add(marsh);
        }
        cocoaGroup.add(mugG);
        for (let s = 0; s < 3; s++) {
            const puff = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff7ee', transparent: true, opacity: 0.35, depthWrite: false }));
            puff.userData = { baseX: mx, baseZ: mz, phase: s * 2.1 + mx * 4 };
            tableGroup.add(puff);
            steamPuffs.push(puff);
        }
    }
    registerInteractive(cocoaGroup, {
        type: 'cocoa',
        name: '双人棉花糖热可可 · 点击碰杯',
        onClick: (worldPos) => {
            audio?.playSip?.();
            onBubble?.(worldPos, '棉花糖热可可', '碰杯！给晓彤多放两颗烤棉花糖，圣诞夜甜度满分 ☕');
        }
    }, interactives);

    // 主角圣诞礼物盒
    const giftGroup = new THREE.Group();
    giftGroup.position.set(0.38, 0.455, -0.02);
    tableGroup.add(giftGroup);
    const giftBase = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.34), new THREE.MeshStandardMaterial({ color: '#c43b44', roughness: 0.42 }));
    giftBase.position.y = 0.11;
    const giftLid = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.06, 0.37), new THREE.MeshStandardMaterial({ color: '#d84a52', roughness: 0.38 }));
    giftLid.position.y = 0.24;
    const ribMat = new THREE.MeshStandardMaterial({ color: '#f2cb79', metalness: 0.55, roughness: 0.25 });
    const ribA = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.055), ribMat);
    ribA.position.y = 0.14;
    const ribB = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.28, 0.38), ribMat);
    ribB.position.y = 0.14;
    const bowKnot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.052, 0.015, 22, 6), new THREE.MeshStandardMaterial({ color: '#f6d78e', metalness: 0.6, roughness: 0.22 }));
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

    // ---------- 5. 复古黑胶唱片机边柜（客厅落地窗旁 x = -7.65, z = 0.15） ----------
    const vinylCabinet = new THREE.Group();
    vinylCabinet.position.set(-7.65, 0.04, 0.15);
    vinylCabinet.rotation.y = Math.PI / 2;
    root.add(vinylCabinet);
    const cabBody = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.68, 0.5), woodMat);
    cabBody.position.y = 0.44;
    const playerBase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.09, 0.42), new THREE.MeshStandardMaterial({ color: '#3b2418', roughness: 0.45 }));
    playerBase.position.set(-0.08, 0.825, 0);
    const vinylDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.012, 24), new THREE.MeshStandardMaterial({ color: '#151519', roughness: 0.22, metalness: 0.3 }));
    vinylDisc.position.set(-0.12, 0.88, 0);
    const vinylLabel = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.014, 16), new THREE.MeshStandardMaterial({ color: '#c94148', roughness: 0.5 }));
    vinylLabel.position.set(-0.12, 0.882, 0);
    const toneArm = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.016, 0.22), brassMat);
    toneArm.position.set(0.08, 0.9, -0.02);
    toneArm.rotation.y = 0.35;
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.13, 12), new THREE.MeshStandardMaterial({ color: '#d8b796', roughness: 0.75 }));
    pot.position.set(0.32, 0.845, 0.02);
    const poinsettia = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), new THREE.MeshStandardMaterial({ color: '#c4343e', roughness: 0.75 }));
    poinsettia.position.set(0.32, 0.97, 0.02);
    vinylCabinet.add(cabBody, playerBase, vinylDisc, vinylLabel, toneArm, pot, poinsettia);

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

    // 客厅毛线球
    const yarnBall = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), new THREE.MeshStandardMaterial({ color: '#e66c7a', roughness: 0.92 }));
    yarnBall.position.set(-0.45, 0.15, 0.75);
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
    //  三、1F 右侧：鸣人与来宝的专属猫房（x ∈ [3.1, 8.1]）
    // =========================================================================
    const sisalMat = new THREE.MeshStandardMaterial({ color: '#c8a97e', roughness: 0.96 });
    const plushMat = new THREE.MeshStandardMaterial({ color: '#efe5d8', roughness: 0.95 });
    const oakMat = new THREE.MeshStandardMaterial({ color: '#c99e6e', roughness: 0.62 });

    // 1. 豪华全景太空舱猫爬架（x = 4.15, z = -2.45）
    const catTower = new THREE.Group();
    catTower.position.set(4.15, 0.04, -2.45);
    root.add(catTower);

    const ctBase = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.09, 0.95), plushMat);
    ctBase.position.y = 0.045;
    const catHouse = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.48, 0.48), plushMat);
    catHouse.position.set(-0.32, 0.33, -0.1);
    const catHole = new THREE.Mesh(new THREE.CircleGeometry(0.15, 16), new THREE.MeshStandardMaterial({ color: '#2b201e', roughness: 0.95 }));
    catHole.position.set(-0.32, 0.3, 0.145);

    const postA = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.85, 10), sisalMat);
    postA.position.set(-0.32, 0.95, -0.1);
    const postB = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.85, 10), sisalMat);
    postB.position.set(0.32, 0.96, 0.05);
    const postC = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.35, 10), sisalMat);
    postC.position.set(0.02, 0.72, -0.25);

    const platA = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 18), plushMat);
    platA.position.set(-0.32, 1.4, -0.1);
    const platB = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 18), plushMat);
    platB.position.set(0.32, 1.92, 0.05);
    const platBRim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.036, 8, 22), plushMat);
    platBRim.rotation.x = Math.PI / 2;
    platBRim.position.set(0.32, 1.97, 0.05);

    // 透明亚克力太空舱猫窝（装在 postC 顶端）
    const podRing = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.035, 8, 20), oakMat);
    podRing.rotation.x = Math.PI / 2;
    podRing.position.set(0.02, 1.4, -0.25);
    const podBowl = new THREE.Mesh(
        new THREE.SphereGeometry(0.25, 16, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
        new THREE.MeshPhysicalMaterial({ color: '#e6f3ff', transparent: true, opacity: 0.38, roughness: 0.1 })
    );
    podBowl.position.set(0.02, 1.4, -0.25);
    catTower.add(ctBase, catHouse, catHole, postA, postB, postC, platA, platB, platBRim, podRing, podBowl);

    // 2. 右墙空中猫跳台与吊桥（挂在 x = 8.15 右墙上）
    for (const [py, pz, len] of [[1.15, -1.5, 0.75], [1.68, -0.5, 0.85], [2.15, 0.65, 0.9], [1.55, 1.7, 0.75]]) {
        const step = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, len), oakMat);
        step.position.set(8.08, py, pz);
        root.add(step);
    }
    // 空中吊桥连接前两个高台
    for (let i = 0; i < 6; i++) {
        const plank = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.11), oakMat);
        const u = i / 5;
        plank.position.set(8.08, 1.92 - Math.sin(u * Math.PI) * 0.12, -0.15 + u * 0.62);
        root.add(plank);
    }

    // 3. 猫房地面双软猫窝 + 自动饮水机 + 双陶瓷食盆 + 抓板
    for (const [bx, bz, c] of [[4.25, 0.45, '#8f9aa8'], [5.35, 0.25, '#e3b8be']]) {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.085, 12, 24), new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 }));
        rim.rotation.x = Math.PI / 2;
        rim.position.set(bx, 0.11, bz);
        const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.05, 20), new THREE.MeshStandardMaterial({ color: '#f7f0e6', roughness: 0.95 }));
        pad.position.set(bx, 0.065, bz);
        root.add(rim, pad);
    }

    // 喂食区（靠右墙下方 x = 7.75, z = -1.65，点击开圣诞限定猫罐头）
    const feedArea = new THREE.Group();
    feedArea.position.set(7.75, 0.04, -1.65);
    const bsWood = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.56), oakMat);
    bsWood.position.y = 0.035;
    feedArea.add(bsWood);
    for (const [bz, fillCol] of [[-0.14, '#7a5436'], [0.14, '#95ccf5']]) {
        const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.082, 0.065, 14), new THREE.MeshStandardMaterial({ color: '#faf5ee', roughness: 0.25 }));
        bowl.position.set(0, 0.07, bz);
        const fill = new THREE.Mesh(new THREE.CircleGeometry(0.078, 12), new THREE.MeshStandardMaterial({ color: fillCol, roughness: 0.35 }));
        fill.rotation.x = -Math.PI / 2;
        fill.position.set(0, 0.1, bz);
        feedArea.add(bowl, fill);
    }
    const fountain = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.16, 16), new THREE.MeshStandardMaterial({ color: '#f4f7fb', roughness: 0.3 }));
    fountain.position.set(0, 0.08, 0.55);
    const waterTop = new THREE.Mesh(new THREE.CircleGeometry(0.11, 14), new THREE.MeshStandardMaterial({ color: '#8ccdf8', roughness: 0.12 }));
    waterTop.rotation.x = -Math.PI / 2;
    waterTop.position.set(0, 0.162, 0.55);
    feedArea.add(fountain, waterTop);
    root.add(feedArea);

    registerInteractive(feedArea, {
        type: 'catfood',
        name: '猫咪食盆与自动饮水机 · 点击加圣诞罐头',
        onClick: (worldPos) => {
            audio?.playCanOpen?.();
            onTeaseCats?.();
            onBubble?.(worldPos, '开罐头啦！', '咔哒一声开了圣诞金枪鱼罐头，鸣人和来宝光速集合 🐟');
        }
    }, interactives);

    // 猫房可爱圣诞红绿条纹猫隧道（x = 6.9, z = 2.1）
    const tunnel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.95, 16, 1, true),
        new THREE.MeshStandardMaterial({ color: '#b5464c', roughness: 0.92, side: THREE.DoubleSide })
    );
    tunnel.rotation.set(0, 0.4, Math.PI / 2);
    tunnel.position.set(6.9, 0.26, 2.1);
    root.add(tunnel);
    registerInteractive(tunnel, {
        type: 'tunnel',
        name: '圣诞猫隧道 · 点击沙沙作响',
        onClick: (worldPos) => {
            audio?.playPaper?.();
            onBubble?.(worldPos, '猫隧道', '沙沙沙～来宝最喜欢钻进去埋伏鸣人了 🐾');
        }
    }, interactives);

    // 4. 可点击互动的电动圣诞逗猫棒（x = 6.35, z = 1.25）
    const teaserGroup = new THREE.Group();
    teaserGroup.position.set(6.35, 0.04, 1.25);
    root.add(teaserGroup);
    const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.1, 16), new THREE.MeshStandardMaterial({ color: '#d87a8a', roughness: 0.45 }));
    tBase.position.y = 0.05;
    const tPivot = new THREE.Group();
    tPivot.position.y = 0.1;
    const tRod = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.014, 0.72, 6), brassMat);
    tRod.position.set(0.12, 0.32, 0);
    tRod.rotation.z = -0.35;
    const tFeather = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.18, 8), new THREE.MeshStandardMaterial({ color: '#ffd166', roughness: 0.8 }));
    tFeather.position.set(0.25, 0.66, 0);
    tFeather.rotation.z = 2.6;
    tPivot.add(tRod, tFeather);
    teaserGroup.add(tBase, tPivot);

    let teaserEnergy = 0.25;
    registerInteractive(teaserGroup, {
        type: 'teaser',
        name: '电动羽毛逗猫棒 · 点击逗猫',
        onClick: (worldPos) => {
            teaserEnergy = 1.6;
            audio?.playBell?.();
            onTeaseCats?.();
            onBubble?.(worldPos, '逗猫棒', '羽毛呼呼转起来啦，鸣人和来宝马上冲进猫房 🐾');
        }
    }, interactives);

    // 猫房柔暖补光
    const catRoomLight = new THREE.PointLight('#ffdca8', 1.35, 7.5, 1.6);
    catRoomLight.position.set(5.6, 3.1, 0.2);
    root.add(catRoomLight);

    const tmpColor = new THREE.Color();
    function update(dt, elapsed, sleepMood = false) {
        treeStar.rotation.y = Math.sin(elapsed * 0.9) * 0.35;
        for (const b of bulbMeshes) {
            const idx = b.userData.idx;
            const ph = b.userData.phase;
            if (treeMode === 0) {
                tmpColor.set(bulbColorsWarm[idx % 4]);
                b.material.color.copy(tmpColor).multiplyScalar((0.72 + Math.sin(elapsed * 2.2 + ph) * 0.28) * 1.22);
            } else if (treeMode === 1) {
                tmpColor.set(bulbColorsFestive[idx % 5]);
                b.material.color.copy(tmpColor).multiplyScalar((0.65 + Math.sin(elapsed * 3.8 + ph) * 0.35) * 1.32);
            } else {
                const wave = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(elapsed * 1.4 - idx * 0.16));
                tmpColor.set('#ffd991');
                b.material.color.copy(tmpColor).multiplyScalar(wave * 1.28);
            }
        }
        treeLight.intensity = (sleepMood ? 1.3 : 2.0) + Math.sin(elapsed * 2.1) * 0.2;

        fireBoost = Math.max(0, fireBoost - dt * 0.22);
        const boostK = 1 + fireBoost * 0.75;
        for (const f of flames) {
            const s = (0.82 + Math.sin(elapsed * 7.5 + f.userData.phase) * 0.22) * boostK;
            f.scale.set(0.9 + Math.cos(elapsed * 6.2 + f.userData.phase) * 0.12, s, 0.9);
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
        fireLight.intensity = ((sleepMood ? 2.4 : 3.3) + Math.sin(elapsed * 8.2) * 0.32 + Math.cos(elapsed * 13.1) * 0.16) * boostK;

        if (vinylSpinning) {
            vinylDisc.rotation.y += dt * 1.8;
            vinylLabel.rotation.y += dt * 1.8;
        }

        for (const puff of steamPuffs) {
            const u = ((elapsed * 0.35 + puff.userData.phase) % 1);
            puff.position.set(
                puff.userData.baseX + Math.sin(elapsed * 1.8 + puff.userData.phase) * 0.03,
                0.59 + u * 0.34,
                puff.userData.baseZ + Math.cos(elapsed * 1.5 + puff.userData.phase) * 0.025
            );
            puff.scale.setScalar(0.7 + u * 1.05);
            puff.material.opacity = Math.sin(u * Math.PI) * 0.32;
        }

        if (yarnSpin > 0.001) {
            yarnBall.rotation.x += dt * 7 * yarnSpin;
            yarnBall.rotation.z -= dt * 5 * yarnSpin;
            yarnBall.position.x = -0.45 + Math.sin(elapsed * 6) * 0.16 * yarnSpin;
            yarnSpin = Math.max(0, yarnSpin - dt * 0.65);
        }

        // 电动逗猫棒摇摆
        teaserEnergy = Math.max(0.22, teaserEnergy - dt * 0.32);
        tPivot.rotation.y += dt * (1.2 + teaserEnergy * 3.8);
        tPivot.rotation.z = Math.sin(elapsed * 5) * 0.14 * teaserEnergy;

        catRoomLight.intensity += ((sleepMood ? 0.55 : 1.35) - catRoomLight.intensity) * Math.min(1, dt * 4);
    }

    return { root, interactives, update };
}
