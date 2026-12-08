/*
 * christmas-rooms.js
 * 双室剖面温馨小家（左客厅 + 右卧室）+ 窗外北京冬夜雪景 + 3D 飘雪与室内暖光微尘
 */
import * as THREE from 'three';

function makeWoodFloorTextures() {
    const colorCanvas = document.createElement('canvas');
    colorCanvas.width = 512;
    colorCanvas.height = 512;
    const ctx = colorCanvas.getContext('2d');

    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = 512;
    bumpCanvas.height = 512;
    const bctx = bumpCanvas.getContext('2d');

    ctx.fillStyle = '#6c472c';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#707070';
    bctx.fillRect(0, 0, 512, 512);

    // 真实法式人字拼 / 交错实木地板纹理（高细节凹凸）
    const rows = 16;
    const cols = 4;
    const rw = 512 / cols;
    const rh = 512 / rows;

    for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (rw * 0.5);
        for (let col = -1; col <= cols; col++) {
            const x = col * rw + offset;
            const y = r * rh;
            const hash = Math.sin(r * 19.9898 + col * 78.233) * 43758.5453;
            const rnd = hash - Math.floor(hash);
            const shade = Math.floor((rnd - 0.5) * 32);

            ctx.fillStyle = `rgb(${118 + shade}, ${78 + Math.floor(shade * 0.7)}, ${48 + Math.floor(shade * 0.5)})`;
            ctx.fillRect(x + 1.5, y + 1.5, rw - 3, rh - 3);

            bctx.fillStyle = '#1c1c1c';
            bctx.fillRect(x, y, rw, 2);
            bctx.fillRect(x, y, 2, rh);
            bctx.fillStyle = `rgb(${142 + Math.floor(shade * 0.45)}, ${142 + Math.floor(shade * 0.45)}, ${142 + Math.floor(shade * 0.45)})`;
            bctx.fillRect(x + 2, y + 2, rw - 3, rh - 3);

            ctx.strokeStyle = 'rgba(48, 25, 11, 0.18)';
            bctx.strokeStyle = 'rgba(92, 92, 92, 0.28)';
            ctx.lineWidth = 1;
            bctx.lineWidth = 1;
            for (let g = 0; g < 4; g++) {
                const gy = y + 5 + g * 7;
                ctx.beginPath();
                ctx.moveTo(x + 2, gy);
                ctx.bezierCurveTo(x + rw * 0.3, gy - 2, x + rw * 0.7, gy + 3, x + rw - 2, gy + 1);
                ctx.stroke();

                bctx.beginPath();
                bctx.moveTo(x + 2, gy);
                bctx.bezierCurveTo(x + rw * 0.3, gy - 2, x + rw * 0.7, gy + 3, x + rw - 2, gy + 1);
                bctx.stroke();
            }
        }
    }

    const map = new THREE.CanvasTexture(colorCanvas);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(7.2, 3.4);
    map.colorSpace = THREE.SRGBColorSpace;

    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.repeat.set(7.2, 3.4);

    return { map, bumpMap };
}

function makePlasterTexture(baseHex, grainRgba) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);

    // 真实微水泥/艺术漆肌理（避免塑料平板感）
    for (let i = 0; i < 2400; i++) {
        const px = Math.random() * 256;
        const py = Math.random() * 256;
        const r = 1 + Math.random() * 4;
        ctx.fillStyle = i % 2 === 0 ? grainRgba : 'rgba(255,255,255,0.025)';
        ctx.fillRect(px, py, r, r);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeWallpaperTexture(baseHex, stripeHex) {
    return makePlasterTexture(baseHex, stripeHex);
}

function makeCurtainPanel(width, height, colorHex) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.92, side: THREE.DoubleSide });
    const folds = 6;
    const segW = width / folds;
    for (let i = 0; i < folds; i++) {
        const cyl = new THREE.Mesh(
            new THREE.CylinderGeometry(segW * 0.58, segW * 0.66, height, 10, 1, false, 0, Math.PI),
            mat
        );
        cyl.position.set(-width / 2 + segW * (i + 0.5), 0, (i % 2 === 0 ? 0.015 : -0.015));
        cyl.castShadow = true;
        g.add(cyl);
    }
    const tie = new THREE.Mesh(
        new THREE.TorusGeometry(width * 0.28, 0.014, 6, 16),
        new THREE.MeshStandardMaterial({ color: '#d8b068', metalness: 0.5, roughness: 0.35 })
    );
    tie.rotation.x = Math.PI / 2;
    tie.position.set(0, -height * 0.12, 0.02);
    tie.scale.set(1.3, 0.6, 1);
    g.add(tie);
    return g;
}

function makeDeluxeWreath(radius = 0.26) {
    const g = new THREE.Group();
    const pineDark = new THREE.MeshStandardMaterial({ color: '#1b4730', roughness: 0.85 });
    const pineLight = new THREE.MeshStandardMaterial({ color: '#296342', roughness: 0.82 });
    const berryMat = new THREE.MeshStandardMaterial({ color: '#d43640', roughness: 0.32, metalness: 0.15 });
    const ledMat = new THREE.MeshBasicMaterial({ color: '#ffe194' });

    g.add(new THREE.Mesh(new THREE.TorusGeometry(radius, 0.052, 10, 24), pineDark));
    const sprigs = 18;
    for (let i = 0; i < sprigs; i++) {
        const a = (i / sprigs) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.15, 6), i % 2 === 0 ? pineLight : pineDark);
        leaf.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0.025);
        leaf.rotation.z = a - Math.PI / 2 + 0.35;
        leaf.rotation.x = 0.35;
        g.add(leaf);
        if (i % 3 === 0) {
            const berry = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), berryMat);
            berry.position.set(Math.cos(a) * (radius + 0.02), Math.sin(a) * (radius + 0.02), 0.055);
            g.add(berry);
        }
        if (i % 3 === 1) {
            const led = new THREE.Mesh(new THREE.SphereGeometry(0.017, 6, 6), ledMat);
            led.position.set(Math.cos(a) * (radius - 0.01), Math.sin(a) * (radius - 0.01), 0.058);
            g.add(led);
        }
    }
    const bowMat = new THREE.MeshStandardMaterial({ color: '#c8343e', roughness: 0.48 });
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), bowMat);
    knot.position.set(0, -radius - 0.01, 0.05);
    g.add(knot);
    for (const s of [-1, 1]) {
        const loop = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.018, 6, 14), bowMat);
        loop.position.set(s * 0.06, -radius, 0.045);
        loop.rotation.z = s * 0.45;
        loop.scale.set(1.15, 0.72, 0.5);
        const tail = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.14, 0.01), bowMat);
        tail.position.set(s * 0.036, -radius - 0.09, 0.04);
        tail.rotation.z = s * 0.25;
        g.add(loop, tail);
    }
    return g;
}

function makeDistantCottage() {
    const g = new THREE.Group();
    const wall = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 1.05, 1.25),
        new THREE.MeshStandardMaterial({ color: '#5b4132', roughness: 0.9 })
    );
    wall.position.y = 0.52;
    const roof = new THREE.Mesh(
        new THREE.ConeGeometry(1.38, 0.85, 4),
        new THREE.MeshStandardMaterial({ color: '#e5f0fc', roughness: 0.85 })
    );
    roof.position.y = 1.42;
    roof.rotation.y = Math.PI / 4;
    const win = new THREE.Mesh(
        new THREE.PlaneGeometry(0.38, 0.34),
        new THREE.MeshBasicMaterial({ color: '#ffd68a' })
    );
    win.position.set(0, 0.58, 0.635);
    const chimney = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.6, 0.22),
        new THREE.MeshStandardMaterial({ color: '#4c3530', roughness: 0.9 })
    );
    chimney.position.set(0.42, 1.5, -0.15);
    g.add(wall, roof, win, chimney);
    return g;
}

function makeRugTexture(baseA, baseB, accent) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseA;
    ctx.fillRect(0, 0, 512, 512);

    // 柔和编织纹理
    ctx.strokeStyle = baseB;
    ctx.lineWidth = 2;
    for (let i = 0; i < 512; i += 8) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(512, i);
        ctx.stroke();
    }

    // 边框与圣诞菱格纹
    ctx.strokeStyle = accent;
    ctx.lineWidth = 8;
    ctx.strokeRect(24, 24, 464, 464);
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 42, 428, 428);

    ctx.strokeStyle = 'rgba(255, 242, 224, 0.24)';
    ctx.lineWidth = 2;
    for (let x = 64; x < 448; x += 48) {
        for (let y = 64; y < 448; y += 48) {
            ctx.beginPath();
            ctx.moveTo(x + 24, y + 6);
            ctx.lineTo(x + 42, y + 24);
            ctx.lineTo(x + 24, y + 42);
            ctx.lineTo(x + 6, y + 24);
            ctx.closePath();
            ctx.stroke();
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeFrostGlassTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);

    const grad = ctx.createRadialGradient(128, 128, 70, 128, 128, 165);
    grad.addColorStop(0, 'rgba(200, 225, 255, 0.03)');
    grad.addColorStop(0.75, 'rgba(215, 236, 255, 0.16)');
    grad.addColorStop(1, 'rgba(235, 246, 255, 0.42)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // 角落雪霜颗粒
    ctx.fillStyle = 'rgba(240, 248, 255, 0.35)';
    for (let i = 0; i < 120; i++) {
        const edge = i % 4;
        let x = Math.random() * 256;
        let y = Math.random() * 256;
        if (edge === 0) y = Math.random() * 34;
        if (edge === 1) y = 222 + Math.random() * 34;
        if (edge === 2) x = Math.random() * 34;
        if (edge === 3) x = 222 + Math.random() * 34;
        ctx.beginPath();
        ctx.arc(x, y, 1 + Math.random() * 2.4, 0, Math.PI * 2);
        ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeSoftParticleTexture() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(255, 255, 255, 1)');
    g.addColorStop(0.45, 'rgba(255, 255, 255, 0.72)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makePineTree(scale = 1) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11 * scale, 0.16 * scale, 0.7 * scale, 8),
        new THREE.MeshStandardMaterial({ color: '#3b291e', roughness: 0.95 })
    );
    trunk.position.y = 0.35 * scale;
    g.add(trunk);

    const pineMat = new THREE.MeshStandardMaterial({ color: '#1b3830', roughness: 0.9 });
    const snowMat = new THREE.MeshStandardMaterial({ color: '#dce9f8', roughness: 0.85 });

    for (let i = 0; i < 4; i++) {
        const r = (1.15 - i * 0.22) * scale;
        const h = (1.1 - i * 0.12) * scale;
        const y = (0.95 + i * 0.62) * scale;
        const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), pineMat);
        cone.position.y = y;
        g.add(cone);

        // 树冠积雪
        const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.82, h * 0.42, 9), snowMat);
        cap.position.y = y + h * 0.32;
        g.add(cap);
    }
    return g;
}

function makeHouseSignTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 96;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#3b2418';
    ctx.fillRect(0, 0, 256, 96);
    ctx.strokeStyle = '#e2ba6f';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 244, 84);
    ctx.fillStyle = '#f8e0a8';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('TONG & YANG', 128, 44);
    ctx.font = '14px Georgia, serif';
    ctx.fillStyle = '#e5c687';
    ctx.fillText('CHRISTMAS HOME · 2026', 128, 72);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

export function createRoomsAndSnow(scene, { isMobile = false, reducedMotion = false, onDoorClick } = {}) {
    const root = new THREE.Group();
    scene.add(root);
    const interactives = [];

    const floorTextures = makeWoodFloorTextures();
    floorTextures.map.repeat.set(6.4, 2.8);
    floorTextures.bumpMap.repeat.set(6.4, 2.8);
    const frostTex = makeFrostGlassTexture();
    const particleTex = makeSoftParticleTexture();

    // 常用材质
    const wallMat = new THREE.MeshStandardMaterial({
        map: makeWallpaperTexture('#efe4d4', 'rgba(220, 200, 174, 0.35)'),
        roughness: 0.88,
        metalness: 0.02
    });
    const bedroomWallMat = new THREE.MeshStandardMaterial({
        map: makeWallpaperTexture('#eadfd2', 'rgba(214, 192, 172, 0.32)'),
        roughness: 0.9,
        metalness: 0.02
    });
    const studyWallMat = new THREE.MeshStandardMaterial({
        map: makeWallpaperTexture('#e3ded2', 'rgba(182, 176, 160, 0.3)'),
        roughness: 0.88
    });
    const gamingWallMat = new THREE.MeshStandardMaterial({
        map: makeWallpaperTexture('#1e2233', 'rgba(42, 48, 74, 0.45)'),
        roughness: 0.82,
        metalness: 0.08
    });
    const catWallMat = new THREE.MeshStandardMaterial({
        map: makeWallpaperTexture('#f0e7da', 'rgba(228, 204, 182, 0.35)'),
        roughness: 0.9
    });

    const wainscotMat = new THREE.MeshStandardMaterial({ color: '#d9c8b4', roughness: 0.72 });
    const darkWoodMat = new THREE.MeshStandardMaterial({ color: '#452c1d', roughness: 0.56, metalness: 0.08 });
    const warmWoodMat = new THREE.MeshStandardMaterial({ color: '#784e32', roughness: 0.54, metalness: 0.05 });
    const trimMat = new THREE.MeshStandardMaterial({ color: '#f6efe4', roughness: 0.58 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#d8ae62', metalness: 0.78, roughness: 0.26 });
    const outerShellMat = new THREE.MeshStandardMaterial({ color: '#22212c', roughness: 0.9 });
    const roofSnowMat = new THREE.MeshStandardMaterial({ color: '#ddeaf8', roughness: 0.86 });
    const roofTileMat = new THREE.MeshStandardMaterial({ color: '#3b333a', roughness: 0.85 });
    const floorMat = new THREE.MeshStandardMaterial({
        map: floorTextures.map,
        bumpMap: floorTextures.bumpMap,
        bumpScale: 0.018,
        roughness: 0.52,
        metalness: 0.06
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
        color: '#c9e0ff',
        map: frostTex,
        transparent: true,
        opacity: 0.3,
        roughness: 0.14,
        metalness: 0.06,
        depthWrite: false
    });

    const W = 16.8;
    const D = 7.2;
    const H1 = 3.85;
    const F2Y = 3.98;
    const H2 = 3.65;
    const TOP_Y = F2Y + H2; // 7.63
    const T = 0.22;

    const addBox = (w, h, d, x, y, z, mat = wallMat, cast = true) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        m.position.set(x, y, z);
        m.castShadow = cast;
        m.receiveShadow = true;
        root.add(m);
        return m;
    };

    // ---------- 1. 建筑基座、1F 地板与 2F 楼板（为真实 U 型折跑楼梯留出精准楼梯井） ----------
    addBox(W + 0.6, 0.46, D + 0.6, 0, -0.23, 0, outerShellMat, false);
    addBox(W + 0.64, 0.04, D + 0.64, 0, -0.02, 0, brassMat, false);

    // 1F 木地板
    addBox(W, 0.06, D, 0, 0.01, 0, floorMat, false);

    // 2F 楼板（y = 3.85..3.98，楼梯井挑空口位于 x ∈ [0.55, 2.75], z ∈ [-3.48, 1.05]）
    addBox(8.95, 0.16, D, -3.925, 3.91, 0, floorMat, true);       // 2F 左侧+书房主体 (x ∈ [-8.4, 0.55])
    addBox(5.65, 0.16, D, 5.575, 3.91, 0, floorMat, true);        // 2F 右侧电竞房 (x ∈ [2.75, 8.4])
    addBox(2.2, 0.16, 2.55, 1.65, 3.91, 2.325, floorMat, true);   // 2F 楼梯出口前方宽敞走廊 (x ∈ [0.55, 2.75], z ∈ [1.05, 3.6])
    // 2F 楼板前缘实木厚封边 + 隐形暖光洗墙灯槽
    addBox(W + 0.18, 0.2, 0.14, 0, 3.91, D / 2 + 0.03, darkWoodMat, false);

    // 真实建筑结构：1F & 2F 裸露胡桃木天花横梁 + 嵌入式暖光筒灯
    const beamXs = [-7.2, -4.6, -2.0, 0.4, 3.1, 5.7, 8.1];
    const downlightMat = new THREE.MeshBasicMaterial({ color: '#ffdf9e' });
    for (const bx of beamXs) {
        // 1F 天花横梁（贴 2F 楼板底面，避开楼梯井）
        if (bx < 0.5 || bx > 2.8) {
            addBox(0.18, 0.16, D - 0.3, bx, 3.75, 0, darkWoodMat, false);
        }
        // 2F 顶层结构横梁
        addBox(0.18, 0.18, D - 0.3, bx, TOP_Y - 0.1, 0, darkWoodMat, false);
        // 嵌入式暖光筒灯点缀
        for (const bz of [-1.4, 1.5]) {
            if (bx >= 0.5 && bx <= 2.8 && bz < 1.2) continue;
            const dl1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 10), downlightMat);
            dl1.position.set(bx, 3.82, bz);
            root.add(dl1);
        }
    }

    // 2F 楼梯井现代极简玻璃 + 实木护栏（严密围住左侧与右侧井口，前方出口 z = 1.05 完全畅通！）
    const glassRailMat = new THREE.MeshPhysicalMaterial({
        color: '#dcecff',
        transparent: true,
        opacity: 0.22,
        roughness: 0.08,
        metalness: 0.1,
        depthWrite: false
    });
    const addGlassRailing = (x1, z1, x2, z2, yBase) => {
        const len = Math.hypot(x2 - x1, z2 - z1);
        const midX = (x1 + x2) / 2;
        const midZ = (z1 + z2) / 2;
        const ang = Math.atan2(x2 - x1, z2 - z1);
        const rg = new THREE.Group();
        rg.position.set(midX, yBase, midZ);
        rg.rotation.y = ang;
        const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.055, len), warmWoodMat);
        topBar.position.y = 0.92;
        const glassPanel = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.84, Math.max(0.1, len - 0.06)), glassRailMat);
        glassPanel.position.y = 0.46;
        rg.add(topBar, glassPanel);
        for (const s of [-0.5, 0.5]) {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.94, 0.05), darkWoodMat);
            post.position.set(0, 0.47, s * len);
            rg.add(post);
        }
        root.add(rg);
    };
    addGlassRailing(0.55, -3.45, 0.55, 1.05, F2Y);   // 楼梯井左侧护栏（书房边）
    addGlassRailing(1.62, 1.05, 2.75, 1.05, F2Y);    // 右半段井口护栏（左半段 x ∈ [0.55, 1.62] 为楼梯出口畅通无阻！）

    // 带边缘流苏的各房间地毯
    function addRugWithFringes(w, d, x, y, z, tex, fringeColor) {
        const rg = new THREE.Group();
        rg.position.set(x, y + 0.016, z);
        const body = new THREE.Mesh(
            new THREE.BoxGeometry(w, 0.03, d),
            new THREE.MeshStandardMaterial({ map: tex, roughness: 0.96 })
        );
        body.receiveShadow = true;
        rg.add(body);
        const fMat = new THREE.MeshStandardMaterial({ color: fringeColor, roughness: 0.96 });
        const count = 14;
        for (let i = 0; i < count; i++) {
            const fz = -d / 2 + 0.08 + (i / (count - 1)) * (d - 0.16);
            for (const sx of [-1, 1]) {
                const fr = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.01, 0.025), fMat);
                fr.position.set(sx * (w / 2 + 0.05), -0.005, fz);
                rg.add(fr);
            }
        }
        root.add(rg);
    }

    // 1F 客厅红金地毯 & 猫房暖黄绒毯
    addRugWithFringes(4.2, 2.95, -2.15, 0.04, 0.55, makeRugTexture('#8c2f34', '#74252a', '#e3ba78'), '#e8d8c0');
    addRugWithFringes(3.2, 2.4, 5.55, 0.04, 0.7, makeRugTexture('#d9c5a9', '#cbb392', '#c98862'), '#f0e4d2');
    // 2F 主卧奶油毯 & 书房森绿毯 & 电竞房暗夜蓝紫毯
    addRugWithFringes(3.5, 2.5, -5.5, F2Y + 0.01, 0.55, makeRugTexture('#d9c9b6', '#cbb8a2', '#b98b63'), '#eee4d6');
    addRugWithFringes(3.1, 2.2, -0.35, F2Y + 0.01, 0.95, makeRugTexture('#2a5543', '#214536', '#d8b472'), '#e2d4bc');
    addRugWithFringes(3.4, 2.3, 5.65, F2Y + 0.01, 0.7, makeRugTexture('#232740', '#1a1e33', '#7a68d8'), '#6c7399');

    // ---------- 2. 窗框 + 褶皱窗帘 + 星星灯串工厂 ----------
    const curtainLightBulbs = [];
    const buildWindowFrame = (x, y, z, w, h, rotY = 0, curtainColor = '#8b353c', hasCurtains = true) => {
        const wg = new THREE.Group();
        wg.position.set(x, y, z);
        wg.rotation.y = rotY;
        const bar = 0.075;
        const top = new THREE.Mesh(new THREE.BoxGeometry(w + bar * 1.4, bar, 0.2), trimMat);
        top.position.y = h / 2;
        const bot = new THREE.Mesh(new THREE.BoxGeometry(w + bar * 2.4, 0.12, 0.34), trimMat);
        bot.position.y = -h / 2;
        const l = new THREE.Mesh(new THREE.BoxGeometry(bar, h, 0.2), trimMat);
        l.position.x = -w / 2;
        const r = new THREE.Mesh(new THREE.BoxGeometry(bar, h, 0.2), trimMat);
        r.position.x = w / 2;
        const vMid = new THREE.Mesh(new THREE.BoxGeometry(0.045, h, 0.08), trimMat);
        const hMid = new THREE.Mesh(new THREE.BoxGeometry(w, 0.045, 0.08), trimMat);
        hMid.position.y = 0.22;
        const pane = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.04, h - 0.04), glassMat);
        wg.add(top, bot, l, r, vMid, hMid, pane);

        const snowLedge = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.052, w - 0.06, 6, 10),
            roofSnowMat
        );
        snowLedge.rotation.z = Math.PI / 2;
        snowLedge.position.set(0, -h / 2 + 0.07, -0.15);
        wg.add(snowLedge);

        for (let i = 0; i < 5; i++) {
            const sx = -w * 0.38 + (i / 4) * w * 0.76;
            const drop = 0.32 + (i % 2) * 0.24;
            const wire = new THREE.Mesh(
                new THREE.CylinderGeometry(0.004, 0.004, drop, 4),
                new THREE.MeshBasicMaterial({ color: '#7a6850' })
            );
            wire.position.set(sx, h / 2 - drop / 2 - 0.03, 0.09);
            const star = new THREE.Mesh(
                new THREE.OctahedronGeometry(0.038, 0),
                new THREE.MeshBasicMaterial({ color: '#ffe099' })
            );
            star.position.set(sx, h / 2 - drop - 0.03, 0.09);
            star.userData.phase = i * 1.1 + x + y;
            wg.add(wire, star);
            curtainLightBulbs.push(star);
        }

        if (hasCurtains) {
            const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, w + 0.68, 10), brassMat);
            rod.rotation.z = Math.PI / 2;
            rod.position.set(0, h / 2 + 0.13, 0.14);
            wg.add(rod);
            for (const s of [-1, 1]) {
                const finial = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), brassMat);
                finial.position.set(s * (w / 2 + 0.35), h / 2 + 0.13, 0.14);
                const panel = makeCurtainPanel(0.44, h + 0.16, curtainColor);
                panel.position.set(s * (w / 2 + 0.08), 0.02, 0.13);
                wg.add(finial, panel);
            }
        }
        root.add(wg);
        return wg;
    };

    // ---------- 3. 外墙结构（左外墙、后外墙、右外墙，覆盖 1F + 2F） ----------
    // 左外墙（x = -8.4）：1F 客厅大落地窗 + 2F 主卧大雪景窗
    addBox(T, H1, 2.0, -8.4, H1 / 2, -2.6, wallMat);
    addBox(T, H1, 2.2, -8.4, H1 / 2, 2.5, wallMat);
    addBox(T, 0.44, 3.05, -8.4, 0.22, -0.1, wallMat);
    addBox(T, 0.72, 3.05, -8.4, 3.49, -0.1, wallMat);
    buildWindowFrame(-8.38, 1.78, -0.1, 2.95, 2.68, Math.PI / 2, '#8b353c', true);

    addBox(T, H2, 2.2, -8.4, F2Y + H2 / 2, -2.5, bedroomWallMat);
    addBox(T, H2, 2.4, -8.4, F2Y + H2 / 2, 2.4, bedroomWallMat);
    addBox(T, 0.85, 2.65, -8.4, F2Y + 0.425, -0.1, bedroomWallMat);
    addBox(T, 0.75, 2.65, -8.4, F2Y + H2 - 0.375, -0.1, bedroomWallMat);
    buildWindowFrame(-8.38, F2Y + 1.88, -0.1, 2.58, 2.04, Math.PI / 2, '#c4a185', true);

    // 后外墙（z = -3.6）
    // 1F 后墙：客厅段完整（x ∈ [-8.4, 2.8]） + 猫房段带落地观雪窗（x ∈ [4.2, 6.8]）
    addBox(12.6, H1, T, -2.1, H1 / 2, -3.6, wallMat);
    addBox(1.7, H1, T, 7.65, H1 / 2, -3.6, catWallMat);
    addBox(2.65, 0.55, T, 5.5, 0.275, -3.6, catWallMat);
    addBox(2.65, 0.78, T, 5.5, 3.46, -3.6, catWallMat);
    buildWindowFrame(5.5, 1.82, -3.58, 2.58, 2.52, 0, '#d4a373', true);

    // 2F 后墙：主卧段带雪景飘窗（x ∈ [-6.9, -4.3]）+ 书房段带雪景长窗（x ∈ [-1.6, 1.0]）+ 电竞房段暗色背景墙（x ∈ [2.8, 8.4]）
    addBox(1.6, H2, T, -7.65, F2Y + H2 / 2, -3.6, bedroomWallMat);
    addBox(2.7, H2, T, -2.95, F2Y + H2 / 2, -3.6, studyWallMat);
    addBox(1.85, H2, T, 1.9, F2Y + H2 / 2, -3.6, studyWallMat);
    addBox(5.65, H2, T, 5.6, F2Y + H2 / 2, -3.6, gamingWallMat);
    // 主卧后窗洞
    addBox(2.65, 0.85, T, -5.6, F2Y + 0.425, -3.6, bedroomWallMat);
    addBox(2.65, 0.75, T, -5.6, F2Y + H2 - 0.375, -3.6, bedroomWallMat);
    buildWindowFrame(-5.6, F2Y + 1.88, -3.58, 2.58, 2.04, 0, '#c4a185', true);
    // 书房后窗洞
    addBox(2.65, 0.95, T, -0.3, F2Y + 0.475, -3.6, studyWallMat);
    addBox(2.65, 0.7, T, -0.3, F2Y + H2 - 0.35, -3.6, studyWallMat);
    buildWindowFrame(-0.3, F2Y + 1.95, -3.58, 2.58, 1.98, 0, '#3a5d4b', true);

    // 右外墙（x = 8.4）：1F 猫房暖色墙 + 2F 电竞房深色吸音墙
    addBox(T, H1, D, 8.4, H1 / 2, 0, catWallMat);
    addBox(T, H2, D, 8.4, F2Y + H2 / 2, 0, gamingWallMat);

    // 护墙板、踢脚线与石膏顶角线
    addBox(11.1, 0.92, 0.045, -2.8, 0.48, -3.47, wainscotMat, false);
    addBox(11.1, 0.06, 0.07, -2.8, 0.96, -3.46, trimMat, false);
    addBox(W - 0.1, 0.13, 0.06, 0, 0.1, -3.46, trimMat, false);
    addBox(W - 0.1, 0.13, 0.06, 0, F2Y + 0.08, -3.46, trimMat, false);

    // ---------- 4. 室内隔墙与欧式圆拱门洞 ----------
    function buildArchPartition(xPos, yBase, height, matLeft, archZ = 0.9, hasInnerWin = true) {
        addBox(0.18, height, 3.65, xPos, yBase + height / 2, -1.78, matLeft);
        addBox(0.18, height, 1.95, xPos, yBase + height / 2, 2.62, matLeft);

        const archR = 0.78;
        const springY = 1.85;
        const shape = new THREE.Shape();
        shape.moveTo(-archR, springY);
        shape.absarc(0, springY, archR, Math.PI, 0, true);
        shape.lineTo(archR, height);
        shape.lineTo(-archR, height);
        shape.closePath();

        const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.18, bevelEnabled: false, curveSegments: 24 });
        geo.rotateY(Math.PI / 2);
        const mesh = new THREE.Mesh(geo, matLeft);
        mesh.position.set(xPos - 0.09, yBase, archZ);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        root.add(mesh);

        // 圆拱木门套
        addBox(0.24, springY, 0.08, xPos, yBase + springY / 2, archZ - archR, warmWoodMat, false);
        addBox(0.24, springY, 0.08, xPos, yBase + springY / 2, archZ + archR, warmWoodMat, false);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(archR, 0.052, 10, 26, Math.PI), warmWoodMat);
        ring.rotation.y = Math.PI / 2;
        ring.position.set(xPos, yBase + springY, archZ);
        root.add(ring);

        if (hasInnerWin) {
            const iw = new THREE.Group();
            iw.position.set(xPos, yBase + 1.95, -1.45);
            iw.add(
                new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.32, 1.38), warmWoodMat),
                new THREE.Mesh(
                    new THREE.BoxGeometry(0.24, 1.18, 1.24),
                    new THREE.MeshPhysicalMaterial({ color: '#ffe6c2', transparent: true, opacity: 0.2, roughness: 0.15 })
                ),
                new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.2, 0.04), warmWoodMat),
                new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.04, 1.26), warmWoodMat)
            );
            root.add(iw);
        }
    }

    // 1F 客厅与猫房隔墙（x = 2.8）+ 拱门花环
    buildArchPartition(2.8, 0, H1, wallMat, 0.9, true);
    const wreath1 = makeDeluxeWreath(0.26);
    wreath1.position.set(2.66, 3.02, 0.9);
    wreath1.rotation.y = -Math.PI / 2;
    root.add(wreath1);

    // 2F 主卧与书房隔墙（x = -2.8）& 书房与电竞房隔墙（x = 2.8）
    buildArchPartition(-2.8, F2Y, H2, bedroomWallMat, 0.9, true);
    buildArchPartition(2.8, F2Y, H2, studyWallMat, 0.9, false);

    // ---------- 5. 真实建筑级 180° U 型折跑实木楼梯（带宽敞休息平台、胡桃木扶手与踏步暖灯） ----------
    // 下半跑：右跑 x = 2.15, z: 0.95 → -2.25, y: 0.04 → 2.02（8 级）
    // 中间休息平台：x ∈ [0.65, 2.68], z ∈ [-3.42, -2.25], y = 2.02（带雪景小窗/挂画空间）
    // 上半跑：左跑 x = 1.12, z: -2.25 → 0.95, y: 2.02 → 3.98（8 级），直出 2F 走廊 z = 1.05，物理零穿模！
    const stairGroup = new THREE.Group();
    root.add(stairGroup);
    const stepLedMat = new THREE.MeshBasicMaterial({ color: '#ffd98a' });
    const runW = 0.96;

    // 下半跑（8 级踏步，沿 -Z 向上）
    const stepsDown = 8;
    for (let i = 0; i < stepsDown; i++) {
        const u = (i + 0.5) / stepsDown;
        const sy = 0.08 + u * 1.94;
        const sz = 0.95 - u * 3.1;
        const tread = new THREE.Mesh(new THREE.BoxGeometry(runW, 0.07, 0.4), warmWoodMat);
        tread.position.set(2.15, sy, sz);
        tread.castShadow = true;
        tread.receiveShadow = true;
        const riser = new THREE.Mesh(new THREE.BoxGeometry(runW - 0.02, 0.22, 0.04), trimMat);
        riser.position.set(2.15, sy - 0.12, sz + 0.17);
        const led = new THREE.Mesh(new THREE.BoxGeometry(runW - 0.14, 0.014, 0.02), stepLedMat);
        led.position.set(2.15, sy - 0.04, sz + 0.195);
        stairGroup.add(tread, riser, led);
    }

    // 中间宽敞实木休息平台（y = 2.02）
    const midLanding = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.14, 1.18), warmWoodMat);
    midLanding.position.set(1.65, 1.96, -2.85);
    midLanding.castShadow = true;
    midLanding.receiveShadow = true;
    stairGroup.add(midLanding);

    // 上半跑（8 级踏步，180° 折返沿 +Z 向上，直抵 2F 楼板 y = 3.98）
    const stepsUp = 8;
    for (let i = 0; i < stepsUp; i++) {
        const u = (i + 0.5) / stepsUp;
        const sy = 2.04 + u * 1.92;
        const sz = -2.2 + u * 3.15;
        const tread = new THREE.Mesh(new THREE.BoxGeometry(runW, 0.07, 0.4), warmWoodMat);
        tread.position.set(1.12, sy, sz);
        tread.castShadow = true;
        tread.receiveShadow = true;
        const riser = new THREE.Mesh(new THREE.BoxGeometry(runW - 0.02, 0.22, 0.04), trimMat);
        riser.position.set(1.12, sy - 0.12, sz - 0.17);
        const led = new THREE.Mesh(new THREE.BoxGeometry(runW - 0.14, 0.014, 0.02), stepLedMat);
        led.position.set(1.12, sy - 0.04, sz - 0.195);
        stairGroup.add(tread, riser, led);
    }

    // 两侧胡桃木斜扶手与圣诞微光灯珠
    const addFlightHandrail = (xPos, y1, z1, y2, z2) => {
        const railCurve = new THREE.LineCurve3(new THREE.Vector3(xPos, y1 + 0.88, z1), new THREE.Vector3(xPos, y2 + 0.88, z2));
        stairGroup.add(new THREE.Mesh(new THREE.TubeGeometry(railCurve, 12, 0.032, 8, false), darkWoodMat));
        for (let k = 0; k <= 4; k++) {
            const p = railCurve.getPoint(k / 4);
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.86, 6), trimMat);
            post.position.set(p.x, p.y - 0.43, p.z);
            stairGroup.add(post);
            if (k > 0 && k < 4) {
                const b = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 5), stepLedMat);
                b.position.set(p.x, p.y + 0.035, p.z);
                stairGroup.add(b);
            }
        }
    };
    addFlightHandrail(1.64, 0.08, 0.95, 2.02, -2.2);
    addFlightHandrail(1.64, 2.02, -2.2, 3.98, 0.95);
    addFlightHandrail(0.62, 2.02, -2.2, 3.98, 0.95);

    // ---------- 6. 雪夜入户门廊 + 可动画推开的圣诞双开门（位于左前角 x = -6.2, z = 3.6） ----------
    const porchGroup = new THREE.Group();
    porchGroup.position.set(-6.2, 0, 3.6);
    root.add(porchGroup);

    // 门廊石板台面与两级积雪台阶
    const porchDeck = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 0.24, 1.85),
        new THREE.MeshStandardMaterial({ color: '#6b6463', roughness: 0.88 })
    );
    porchDeck.position.set(0, -0.06, 0.92);
    porchDeck.receiveShadow = true;
    const step1 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.16, 0.55), new THREE.MeshStandardMaterial({ color: '#787170', roughness: 0.9 }));
    step1.position.set(0, -0.16, 2.02);
    const stepSnow = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.04, 0.18), roofSnowMat);
    stepSnow.position.set(0, -0.07, 2.22);
    porchGroup.add(porchDeck, step1, stepSnow);

    // 门廊立柱与覆雪雨棚
    for (const px of [-1.45, 1.45]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.25, 0.16), trimMat);
        col.position.set(px, 1.68, 1.68);
        col.castShadow = true;
        porchGroup.add(col);
    }
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.16, 1.95), darkWoodMat);
    canopy.position.set(0, 3.35, 0.96);
    canopy.rotation.x = 0.09;
    const canopySnow = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.12, 2.0), roofSnowMat);
    canopySnow.position.set(0, 3.46, 0.96);
    canopySnow.rotation.x = 0.09;
    porchGroup.add(canopy, canopySnow);

    // 门框小段前墙（保留客厅开阔，只做精致入户门框）
    const doorWallL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 3.3, 0.22), wallMat);
    doorWallL.position.set(-1.32, 1.65, 0);
    const doorWallR = new THREE.Mesh(new THREE.BoxGeometry(0.65, 3.3, 0.22), wallMat);
    doorWallR.position.set(1.32, 1.65, 0);
    const doorWallT = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.85, 0.22), wallMat);
    doorWallT.position.set(0, 2.88, 0);
    porchGroup.add(doorWallL, doorWallR, doorWallT);

    // 暖光复古门廊吊灯 + TONG & YANG 门牌
    const porchLamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffdc96' }));
    porchLamp.position.set(0, 3.12, 1.25);
    const porchLight = new THREE.PointLight('#ffca7a', 2.8, 7.5, 1.6);
    porchLight.position.set(0, 2.95, 1.35);
    const signMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.34, 0.05),
        new THREE.MeshStandardMaterial({ map: makeHouseSignTexture(), roughness: 0.45 })
    );
    signMesh.position.set(0, 2.88, 0.14);
    porchGroup.add(porchLamp, porchLight, signMesh);

    // 门廊两侧积雪圣诞迷你松盆栽
    for (const px of [-1.22, 1.22]) {
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.34, 10), new THREE.MeshStandardMaterial({ color: '#7a3538', roughness: 0.7 }));
        pot.position.set(px, 0.22, 1.12);
        const pine = makePineTree(0.32);
        pine.position.set(px, 0.32, 1.12);
        porchGroup.add(pot, pine);
    }

    // 可向内旋转推开的圣诞红双开门（含玻璃格窗、黄铜把手与立体花环）
    const doorInteractiveGroup = new THREE.Group();
    porchGroup.add(doorInteractiveGroup);

    const doorMat = new THREE.MeshStandardMaterial({ color: '#8f2930', roughness: 0.55 });
    const leftPivot = new THREE.Group();
    leftPivot.position.set(-0.98, 0.06, 0);
    const rightPivot = new THREE.Group();
    rightPivot.position.set(0.98, 0.06, 0);

    function buildDoorLeaf(pivot, dir) {
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.96, 2.42, 0.09), doorMat);
        leaf.position.set(dir * 0.48, 1.21, 0);
        leaf.castShadow = true;
        const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.78), glassMat);
        glassPane.position.set(dir * 0.48, 1.68, 0.052);
        const handle = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), brassMat);
        handle.position.set(dir * 0.84, 1.08, 0.075);
        const handleIn = handle.clone();
        handleIn.position.z = -0.075;
        const w = makeDeluxeWreath(0.18);
        w.position.set(dir * 0.48, 1.62, 0.065);
        pivot.add(leaf, glassPane, handle, handleIn, w);
    }
    buildDoorLeaf(leftPivot, 1);
    buildDoorLeaf(rightPivot, -1);
    doorInteractiveGroup.add(leftPivot, rightPivot);

    let doorOpen = false;
    let doorAngle = 0;
    function setDoorOpen(open) {
        doorOpen = open;
    }

    doorInteractiveGroup.userData.interactive = {
        type: 'door',
        name: '圣诞入户大门 · 点击推门进家 / 关门',
        onClick: (worldPos) => {
            doorOpen = !doorOpen;
            onDoorClick?.(doorOpen, worldPos);
        }
    };
    doorInteractiveGroup.traverse((ch) => {
        if (ch.isMesh) ch.userData.interactiveRoot = doorInteractiveGroup;
    });
    interactives.push(doorInteractiveGroup);

    // ---------- 7. 剖面覆雪欧式坡屋顶 + 发光砖烟囱（后坡覆雪，前缘留出完美观景视角） ----------
    const roofGroup = new THREE.Group();
    roofGroup.position.set(0, TOP_Y, 0);
    root.add(roofGroup);

    const roofBack = new THREE.Mesh(new THREE.BoxGeometry(W + 0.9, 0.24, 5.2), roofTileMat);
    roofBack.position.set(0, 1.15, -1.65);
    roofBack.rotation.x = -0.44;
    roofBack.castShadow = true;
    const roofBackSnow = new THREE.Mesh(new THREE.BoxGeometry(W + 0.96, 0.16, 5.26), roofSnowMat);
    roofBackSnow.position.set(0, 1.32, -1.65);
    roofBackSnow.rotation.x = -0.44;
    // 屋脊收边梁 + 垂挂屋檐小冰棱/圣诞灯串
    const ridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(W + 1.0, 0.22, 0.28), darkWoodMat);
    ridgeBeam.position.set(0, 2.24, 0.65);
    const frontEave = new THREE.Mesh(new THREE.BoxGeometry(W + 0.9, 0.16, 0.72), darkWoodMat);
    frontEave.position.set(0, 0.08, D / 2 + 0.18);
    const eaveSnow = new THREE.Mesh(new THREE.BoxGeometry(W + 0.94, 0.1, 0.76), roofSnowMat);
    eaveSnow.position.set(0, 0.19, D / 2 + 0.18);
    roofGroup.add(roofBack, roofBackSnow, ridgeBeam, frontEave, eaveSnow);

    // 屋顶前檐悬挂一排圣诞暖金小灯珠
    const eaveLedMat = new THREE.MeshBasicMaterial({ color: '#ffdf92' });
    for (let i = 0; i < 24; i++) {
        const lx = -W / 2 - 0.2 + (i / 23) * (W + 0.4);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 7, 6), eaveLedMat);
        bulb.position.set(lx, -0.02, D / 2 + 0.52);
        roofGroup.add(bulb);
    }

    // 屋顶砖烟囱（与 1F 客厅壁炉位置垂直呼应 x = -3.6）
    const roofChimney = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 2.2, 1.0),
        new THREE.MeshStandardMaterial({ color: '#7a4538', roughness: 0.9 })
    );
    roofChimney.position.set(-3.6, 1.85, -2.55);
    const chimCapSnow = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.18, 1.16), roofSnowMat);
    chimCapSnow.position.set(-3.6, 2.98, -2.55);
    roofGroup.add(roofChimney, chimCapSnow);

    // 剖面侧墙收口线
    addBox(0.28, 0.1, D + 0.28, -W / 2, TOP_Y + 0.04, 0, darkWoodMat, false);
    addBox(0.28, 0.1, D + 0.28, W / 2, TOP_Y + 0.04, 0, darkWoodMat, false);

    // ---------- 8. 窗外冬夜雪地世界（覆盖两层高度与门廊前方雪地） ----------
    const outdoor = new THREE.Group();
    root.add(outdoor);

    const snowGroundMat = new THREE.MeshStandardMaterial({ color: '#c4d8f0', roughness: 0.9, metalness: 0.02 });
    const snowField = new THREE.Mesh(new THREE.CircleGeometry(34, 56), snowGroundMat);
    snowField.rotation.x = -Math.PI / 2;
    snowField.position.set(0, -0.4, -2);
    snowField.receiveShadow = true;
    outdoor.add(snowField);

    // 门前石板雪径（引向入户门廊）
    for (let i = 0; i < 4; i++) {
        const stone = new THREE.Mesh(
            new THREE.CylinderGeometry(0.55, 0.62, 0.06, 8),
            new THREE.MeshStandardMaterial({ color: '#6b676b', roughness: 0.92 })
        );
        stone.position.set(-6.2 + (i % 2 === 0 ? -0.15 : 0.18), -0.37, 6.5 + i * 1.15);
        outdoor.add(stone);
    }

    // 起伏雪丘
    const hillMat = new THREE.MeshStandardMaterial({ color: '#cfdff5', roughness: 0.92 });
    for (const [hx, hz, rx, ry, rz] of [
        [-13.5, -5.0, 5.5, 1.3, 4.4],
        [8.5, -9.2, 6.2, 1.5, 4.4],
        [-2.5, -11.5, 8.2, 1.8, 5.0],
        [13.2, -1.5, 4.8, 1.1, 4.5]
    ]) {
        const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), hillMat);
        hill.scale.set(rx, ry, rz);
        hill.position.set(hx, -0.5, hz);
        outdoor.add(hill);
    }

    // 远景暖灯小木屋
    const cottage1 = makeDistantCottage();
    cottage1.position.set(-14.5, -0.38, -4.5);
    cottage1.rotation.y = 0.72;
    cottage1.scale.setScalar(1.2);
    outdoor.add(cottage1);

    const cottage2 = makeDistantCottage();
    cottage2.position.set(2.4, -0.38, -11.8);
    cottage2.rotation.y = -0.15;
    cottage2.scale.setScalar(1.05);
    outdoor.add(cottage2);

    // 更高更密的积雪松树林（覆盖 1F & 2F 窗外视野）
    const treeCoords = [
        [-11.8, -0.4, -2.2, 1.85],
        [-13.2, -0.4, 1.2, 1.55],
        [-10.8, -0.4, 4.8, 1.35],
        [-9.2, -0.4, -7.2, 1.9],
        [-4.5, -0.4, -8.5, 2.1],
        [0.5, -0.4, -8.2, 1.8],
        [5.6, -0.4, -7.8, 2.0],
        [10.2, -0.4, -6.5, 1.9],
        [11.8, -0.4, 0.8, 1.65],
        [10.8, -0.4, 4.2, 1.3]
    ];
    for (const [tx, ty, tz, sc] of treeCoords) {
        const tree = makePineTree(sc);
        tree.position.set(tx, ty, tz);
        outdoor.add(tree);
    }

    // 窗外与门前复古铁艺暖黄路灯
    const makeStreetLamp = (x, z) => {
        const lg = new THREE.Group();
        lg.position.set(x, -0.4, z);
        const ironMat = new THREE.MeshStandardMaterial({ color: '#1f2530', metalness: 0.6, roughness: 0.45 });
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.5, 8), ironMat);
        base.position.y = 0.25;
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.065, 3.8, 8), ironMat);
        pole.position.y = 2.1;
        const head = new THREE.Mesh(
            new THREE.CylinderGeometry(0.2, 0.14, 0.36, 6),
            new THREE.MeshBasicMaterial({ color: '#ffd994' })
        );
        head.position.y = 4.12;
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.24, 6), ironMat);
        cap.position.y = 4.4;
        const lampLight = new THREE.PointLight('#ffca7a', 3.4, 10, 1.65);
        lampLight.position.y = 4.0;
        lg.add(base, pole, head, cap, lampLight);
        outdoor.add(lg);
    };
    makeStreetLamp(-10.2, 5.4);
    makeStreetLamp(-10.4, -1.6);
    makeStreetLamp(5.8, -6.4);

    // 繁星 + 弯月
    const starCount = isMobile ? 200 : 400;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 0.42;
        const rad = 28 + Math.random() * 10;
        starPos[i * 3] = Math.sin(phi) * Math.cos(theta) * rad;
        starPos[i * 3 + 1] = 5.5 + Math.cos(phi) * rad * 0.68;
        starPos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * rad - 4;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(
        starGeo,
        new THREE.PointsMaterial({
            color: '#dceaff',
            size: 0.18,
            map: particleTex,
            transparent: true,
            opacity: 0.8,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        })
    );
    outdoor.add(stars);

    const moon = new THREE.Mesh(
        new THREE.SphereGeometry(1.1, 20, 16),
        new THREE.MeshBasicMaterial({ color: '#fff4d9' })
    );
    moon.position.set(-14.5, 13.5, -16.5);
    outdoor.add(moon);

    // ---------- 9. 覆盖两层高度的 3D 飘雪与室内暖光微尘 ----------
    const snowCount = isMobile ? 520 : 1200;
    const snowPos = new Float32Array(snowCount * 3);
    const snowVel = new Float32Array(snowCount * 3);

    const respawnFlake = (i, randomY = false) => {
        let x, z;
        const zone = i % 4;
        if (zone === 0) {
            x = -17 + Math.random() * 8.2; // 左窗外
            z = -12 + Math.random() * 22;
        } else if (zone === 1) {
            x = -16 + Math.random() * 32;
            z = -15 + Math.random() * 10.8; // 后窗外
        } else if (zone === 2) {
            x = -14 + Math.random() * 28;
            z = 5.2 + Math.random() * 9.5;  // 门廊前方雪夜
        } else {
            x = 8.8 + Math.random() * 8.2;  // 右侧雪夜
            z = -12 + Math.random() * 22;
        }
        snowPos[i * 3] = x;
        snowPos[i * 3 + 1] = randomY ? Math.random() * 14.5 : 13.5 + Math.random() * 3.0;
        snowPos[i * 3 + 2] = z;

        snowVel[i * 3] = -0.2 + Math.random() * 0.4;
        snowVel[i * 3 + 1] = -(0.58 + Math.random() * 0.72);
        snowVel[i * 3 + 2] = Math.random() * Math.PI * 2;
    };
    for (let i = 0; i < snowCount; i++) respawnFlake(i, true);

    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
    const snowPoints = new THREE.Points(
        snowGeo,
        new THREE.PointsMaterial({
            color: '#eef6ff',
            size: isMobile ? 0.16 : 0.18,
            map: particleTex,
            transparent: true,
            opacity: 0.9,
            depthWrite: false
        })
    );
    outdoor.add(snowPoints);

    // 室内暖光微尘（覆盖 1F + 2F）
    const dustCount = isMobile ? 60 : 120;
    const dustPos = new Float32Array(dustCount * 3);
    const dustPhase = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
        dustPos[i * 3] = -7.8 + Math.random() * 15.6;
        dustPos[i * 3 + 1] = 0.4 + Math.random() * 6.8;
        dustPos[i * 3 + 2] = -3.1 + Math.random() * 6.0;
        dustPhase[i] = Math.random() * Math.PI * 2;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustPoints = new THREE.Points(
        dustGeo,
        new THREE.PointsMaterial({
            color: '#ffe0a6',
            size: 0.068,
            map: particleTex,
            transparent: true,
            opacity: 0.46,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        })
    );
    root.add(dustPoints);

    const tmpLedCol = new THREE.Color('#ffe099');
    function update(dt, elapsed) {
        // 大门平滑旋转开合（向内开 98 度）
        const wantAng = doorOpen ? 1.72 : 0;
        doorAngle += (wantAng - doorAngle) * Math.min(1, dt * 4.5);
        leftPivot.rotation.y = doorAngle;
        rightPivot.rotation.y = -doorAngle;

        if (reducedMotion) return;

        for (const s of curtainLightBulbs) {
            const k = 0.78 + Math.sin(elapsed * 2.3 + s.userData.phase) * 0.25;
            s.material.color.copy(tmpLedCol).multiplyScalar(k * 1.15);
            s.rotation.y = elapsed * 0.5 + s.userData.phase;
        }

        const posAttr = snowGeo.attributes.position;
        for (let i = 0; i < snowCount; i++) {
            const ph = snowVel[i * 3 + 2];
            snowPos[i * 3] += (snowVel[i * 3] + Math.sin(elapsed * 0.9 + ph) * 0.18) * dt;
            snowPos[i * 3 + 1] += snowVel[i * 3 + 1] * dt;
            snowPos[i * 3 + 2] += Math.cos(elapsed * 0.7 + ph) * 0.12 * dt;
            if (snowPos[i * 3 + 1] < -0.38) respawnFlake(i, false);
        }
        posAttr.needsUpdate = true;

        const dAttr = dustGeo.attributes.position;
        for (let i = 0; i < dustCount; i++) {
            const ph = dustPhase[i];
            dustPos[i * 3 + 1] += Math.sin(elapsed * 0.6 + ph) * 0.0018;
            dustPos[i * 3] += Math.cos(elapsed * 0.45 + ph) * 0.0012;
        }
        dAttr.needsUpdate = true;

        stars.material.opacity = 0.68 + Math.sin(elapsed * 1.4) * 0.14;
    }

    return { root, interactives, update, setDoorOpen, isDoorOpen: () => doorOpen };
}
