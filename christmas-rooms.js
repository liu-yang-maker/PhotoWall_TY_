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

    ctx.fillStyle = '#734c30';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, 512, 512);

    const rows = 16;
    const cols = 4;
    const rw = 512 / cols;
    const rh = 512 / rows;

    for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (rw * 0.5);
        for (let col = -1; col <= cols; col++) {
            const x = col * rw + offset;
            const y = r * rh;
            const hash = Math.sin(r * 12.9898 + col * 78.233) * 43758.5453;
            const rnd = hash - Math.floor(hash);
            const shade = Math.floor((rnd - 0.5) * 28);

            ctx.fillStyle = `rgb(${124 + shade}, ${84 + Math.floor(shade * 0.72)}, ${53 + Math.floor(shade * 0.5)})`;
            ctx.fillRect(x + 1.5, y + 1.5, rw - 3, rh - 3);

            bctx.fillStyle = '#242424';
            bctx.fillRect(x, y, rw, 2);
            bctx.fillRect(x, y, 2, rh);
            bctx.fillStyle = `rgb(${135 + Math.floor(shade * 0.5)}, ${135 + Math.floor(shade * 0.5)}, ${135 + Math.floor(shade * 0.5)})`;
            bctx.fillRect(x + 2, y + 2, rw - 3, rh - 3);

            ctx.strokeStyle = 'rgba(55, 30, 14, 0.16)';
            bctx.strokeStyle = 'rgba(95, 95, 95, 0.25)';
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
    map.repeat.set(4.2, 2.6);
    map.colorSpace = THREE.SRGBColorSpace;

    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.repeat.set(4.2, 2.6);

    return { map, bumpMap };
}

function makeWallpaperTexture(baseHex, stripeHex) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = stripeHex;
    for (let x = 0; x < 256; x += 32) {
        ctx.fillRect(x, 0, 14, 256);
    }
    for (let i = 0; i < 1200; i++) {
        const px = Math.random() * 256;
        const py = Math.random() * 256;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(90,65,45,0.03)';
        ctx.fillRect(px, py, 2, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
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

export function createRoomsAndSnow(scene, { isMobile = false, reducedMotion = false } = {}) {
    const root = new THREE.Group();
    scene.add(root);

    const floorTextures = makeWoodFloorTextures();
    const frostTex = makeFrostGlassTexture();
    const particleTex = makeSoftParticleTexture();

    // 常用材质
    const wallMat = new THREE.MeshStandardMaterial({
        map: makeWallpaperTexture('#efe4d4', 'rgba(220, 200, 174, 0.35)'),
        roughness: 0.88,
        metalness: 0.02
    });
    const bedroomWallMat = new THREE.MeshStandardMaterial({
        map: makeWallpaperTexture('#eaded0', 'rgba(214, 192, 172, 0.32)'),
        roughness: 0.9,
        metalness: 0.02
    });
    const wainscotMat = new THREE.MeshStandardMaterial({ color: '#d9c8b4', roughness: 0.72 });
    const darkWoodMat = new THREE.MeshStandardMaterial({ color: '#452c1d', roughness: 0.58, metalness: 0.08 });
    const warmWoodMat = new THREE.MeshStandardMaterial({ color: '#784e32', roughness: 0.56, metalness: 0.05 });
    const trimMat = new THREE.MeshStandardMaterial({ color: '#f6efe4', roughness: 0.58 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#d8ae62', metalness: 0.78, roughness: 0.28 });
    const outerShellMat = new THREE.MeshStandardMaterial({ color: '#22212c', roughness: 0.9 });
    const glassMat = new THREE.MeshPhysicalMaterial({
        color: '#c9e0ff',
        map: frostTex,
        transparent: true,
        opacity: 0.32,
        roughness: 0.14,
        metalness: 0.06,
        depthWrite: false
    });

    // ---------- 1. 建筑基座与木地板 ----------
    const basePlinth = new THREE.Mesh(
        new THREE.BoxGeometry(11.68, 0.36, 6.88),
        outerShellMat
    );
    basePlinth.position.set(0, -0.18, 0);
    basePlinth.receiveShadow = true;
    root.add(basePlinth);

    const plinthTrim = new THREE.Mesh(new THREE.BoxGeometry(11.72, 0.035, 6.92), brassMat);
    plinthTrim.position.set(0, -0.02, 0);
    root.add(plinthTrim);

    const floor = new THREE.Mesh(
        new THREE.BoxGeometry(11.2, 0.06, 6.4),
        new THREE.MeshStandardMaterial({
            map: floorTextures.map,
            bumpMap: floorTextures.bumpMap,
            bumpScale: 0.018,
            roughness: 0.52,
            metalness: 0.06
        })
    );
    floor.position.set(0, 0.01, 0);
    floor.receiveShadow = true;
    root.add(floor);

    // 带边缘流苏的织物地毯
    function addRugWithFringes(w, d, x, z, tex, fringeColor) {
        const rg = new THREE.Group();
        rg.position.set(x, 0.046, z);
        const body = new THREE.Mesh(
            new THREE.BoxGeometry(w, 0.032, d),
            new THREE.MeshStandardMaterial({ map: tex, roughness: 0.96 })
        );
        body.receiveShadow = true;
        rg.add(body);
        const fMat = new THREE.MeshStandardMaterial({ color: fringeColor, roughness: 0.96 });
        const count = 16;
        for (let i = 0; i < count; i++) {
            const fz = -d / 2 + 0.08 + (i / (count - 1)) * (d - 0.16);
            for (const sx of [-1, 1]) {
                const fr = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.01, 0.026), fMat);
                fr.position.set(sx * (w / 2 + 0.055), -0.006, fz);
                rg.add(fr);
            }
        }
        root.add(rg);
    }

    addRugWithFringes(3.7, 2.75, -2.45, 0.55, makeRugTexture('#8c2f34', '#74252a', '#e3ba78'), '#e8d8c0');
    addRugWithFringes(3.3, 2.35, 3.05, 0.55, makeRugTexture('#d7c7b4', '#cbb8a2', '#b98b63'), '#eee4d6');

    // ---------- 2. 外墙与窗洞 ----------
    const H = 3.85;
    const T = 0.22;

    const addWallBox = (w, h, d, x, y, z, mat = wallMat, cast = true) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        m.position.set(x, y, z);
        m.castShadow = cast;
        m.receiveShadow = true;
        root.add(m);
        return m;
    };

    // 客厅左墙（带大落地雪景窗：z ∈ [-1.7, 1.3], y ∈ [0.42, 3.15]）
    addWallBox(T, H, 1.6, -5.6, H / 2, -2.4, wallMat);
    addWallBox(T, H, 2.0, -5.6, H / 2, 2.2, wallMat);
    addWallBox(T, 0.44, 3.05, -5.6, 0.22, -0.2, wallMat);
    addWallBox(T, 0.72, 3.05, -5.6, 3.49, -0.2, wallMat);

    // 窗框 + 褶皱窗帘 + 金色窗帘杆 + 垂坠星星暖灯串
    const curtainLightBulbs = [];
    const buildWindowFrame = (x, y, z, w, h, rotY = 0, curtainColor = '#8b353c') => {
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
        hMid.position.y = 0.25;
        const pane = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.04, h - 0.04), glassMat);
        wg.add(top, bot, l, r, vMid, hMid, pane);

        // 窗台外厚积雪
        const snowLedge = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.052, w - 0.06, 6, 10),
            new THREE.MeshStandardMaterial({ color: '#e8f2fc', roughness: 0.85 })
        );
        snowLedge.rotation.z = Math.PI / 2;
        snowLedge.position.set(0, -h / 2 + 0.07, -0.15);
        wg.add(snowLedge);

        // 窗内垂坠星星暖光灯串
        for (let i = 0; i < 5; i++) {
            const sx = -w * 0.38 + (i / 4) * w * 0.76;
            const drop = 0.38 + (i % 2) * 0.28;
            const wire = new THREE.Mesh(
                new THREE.CylinderGeometry(0.004, 0.004, drop, 4),
                new THREE.MeshBasicMaterial({ color: '#7a6850' })
            );
            wire.position.set(sx, h / 2 - drop / 2 - 0.03, 0.09);
            const star = new THREE.Mesh(
                new THREE.OctahedronGeometry(0.042, 0),
                new THREE.MeshBasicMaterial({ color: '#ffe099' })
            );
            star.position.set(sx, h / 2 - drop - 0.03, 0.09);
            star.userData.phase = i * 1.1 + x;
            wg.add(wire, star);
            curtainLightBulbs.push(star);
        }

        // 金色窗帘杆与左右褶皱窗帘
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, w + 0.72, 10), brassMat);
        rod.rotation.z = Math.PI / 2;
        rod.position.set(0, h / 2 + 0.14, 0.14);
        wg.add(rod);
        for (const s of [-1, 1]) {
            const finial = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), brassMat);
            finial.position.set(s * (w / 2 + 0.37), h / 2 + 0.14, 0.14);
            const panel = makeCurtainPanel(0.46, h + 0.18, curtainColor);
            panel.position.set(s * (w / 2 + 0.08), 0.02, 0.13);
            wg.add(finial, panel);
        }

        root.add(wg);
        return wg;
    };
    buildWindowFrame(-5.58, 1.78, -0.2, 2.95, 2.68, Math.PI / 2, '#8b353c');

    // 后墙（z = -3.2）：客厅完整背景墙 + 卧室后墙（右侧开雪景飘窗 x ∈ [2.25, 4.65], y ∈ [0.85, 2.95]）
    addWallBox(5.9, H, T, -2.75, H / 2, -3.2, wallMat);
    addWallBox(2.1, H, T, 1.25, H / 2, -3.2, bedroomWallMat);
    addWallBox(1.05, H, T, 5.15, H / 2, -3.2, bedroomWallMat);
    addWallBox(2.45, 0.86, T, 3.45, 0.43, -3.2, bedroomWallMat);
    addWallBox(2.45, 0.92, T, 3.45, 3.39, -3.2, bedroomWallMat);
    buildWindowFrame(3.45, 1.9, -3.18, 2.38, 2.08, 0, '#c4a185');

    // 卧室右墙（x = 5.6）
    addWallBox(T, H, 6.4, 5.6, H / 2, 0, bedroomWallMat);

    // 立体护墙板 + 压顶线 + 踢脚线 + 石膏顶角线 + 卧室墙面矩形线框
    addWallBox(5.75, 0.92, 0.045, -2.75, 0.48, -3.07, wainscotMat, false);
    addWallBox(5.75, 0.06, 0.075, -2.75, 0.96, -3.06, trimMat, false);
    addWallBox(0.045, 0.92, 6.1, 5.47, 0.48, 0, wainscotMat, false);
    addWallBox(0.075, 0.06, 6.1, 5.46, 0.96, 0, trimMat, false);
    addWallBox(11.15, 0.14, 0.06, 0, 0.1, -3.06, trimMat, false);
    addWallBox(11.15, 0.11, 0.09, 0, H - 0.06, -3.06, trimMat, false);
    addWallBox(0.09, 0.11, 6.2, 5.45, H - 0.06, 0, trimMat, false);

    for (let i = 0; i < 4; i++) {
        const pz = -2.1 + i * 1.4;
        addWallBox(0.025, 0.03, 1.05, 5.44, 0.8, pz, trimMat, false);
        addWallBox(0.025, 0.03, 1.05, 5.44, 0.24, pz, trimMat, false);
        addWallBox(0.025, 0.56, 0.03, 5.44, 0.52, pz - 0.52, trimMat, false);
        addWallBox(0.025, 0.56, 0.03, 5.44, 0.52, pz + 0.52, trimMat, false);
    }

    // ---------- 3. 客厅与卧室中隔墙（真正柔和圆拱门洞 + 田字格窗 + 立体松枝花环） ----------
    addWallBox(0.18, H, 3.24, 0.2, H / 2, -1.58, wallMat);
    addWallBox(0.18, H, 1.64, 0.2, H / 2, 2.38, wallMat);

    const archWallShape = new THREE.Shape();
    const archR = 0.76;
    const springY = 1.9;
    archWallShape.moveTo(-archR, springY);
    archWallShape.absarc(0, springY, archR, Math.PI, 0, true);
    archWallShape.lineTo(archR, H);
    archWallShape.lineTo(-archR, H);
    archWallShape.closePath();

    const archWallGeo = new THREE.ExtrudeGeometry(archWallShape, { depth: 0.18, bevelEnabled: false, curveSegments: 24 });
    archWallGeo.rotateY(Math.PI / 2);
    const archWallMesh = new THREE.Mesh(archWallGeo, wallMat);
    archWallMesh.position.set(0.11, 0, 0.8);
    archWallMesh.castShadow = true;
    archWallMesh.receiveShadow = true;
    root.add(archWallMesh);

    addWallBox(0.24, springY, 0.085, 0.2, springY / 2, 0.04, warmWoodMat, false);
    addWallBox(0.24, springY, 0.085, 0.2, springY / 2, 1.56, warmWoodMat, false);
    const archTrimRing = new THREE.Mesh(new THREE.TorusGeometry(archR, 0.055, 10, 28, Math.PI), warmWoodMat);
    archTrimRing.rotation.y = Math.PI / 2;
    archTrimRing.position.set(0.2, springY, 0.8);
    root.add(archTrimRing);

    // 隔墙中段精致田字格室内窗
    const innerWin = new THREE.Group();
    innerWin.position.set(0.2, 1.98, -1.32);
    const iwFrame = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.38, 1.48), warmWoodMat);
    const iwPane = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 1.24, 1.34),
        new THREE.MeshPhysicalMaterial({ color: '#ffe6c2', transparent: true, opacity: 0.22, roughness: 0.15 })
    );
    const iwBarV = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.26, 0.04), warmWoodMat);
    const iwBarH = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.04, 1.36), warmWoodMat);
    innerWin.add(iwFrame, iwPane, iwBarV, iwBarH);
    root.add(innerWin);

    // 拱门上方立体圣诞花环
    const wreath = makeDeluxeWreath(0.27);
    wreath.position.set(0.06, 3.08, 0.8);
    wreath.rotation.y = -Math.PI / 2;
    root.add(wreath);

    // 剖面顶部边缘收口线
    addWallBox(11.46, 0.095, 0.28, 0, H + 0.045, -3.2, darkWoodMat, false);
    addWallBox(0.28, 0.095, 6.66, -5.6, H + 0.045, 0, darkWoodMat, false);
    addWallBox(0.28, 0.095, 6.66, 5.6, H + 0.045, 0, darkWoodMat, false);
    addWallBox(0.24, 0.095, 6.42, 0.2, H + 0.045, 0, darkWoodMat, false);

    // ---------- 4. 窗外冬夜雪地世界（远景雪堆、木栅栏、暖灯小木屋、松树林、复古路灯） ----------
    const outdoor = new THREE.Group();
    root.add(outdoor);

    const snowGroundMat = new THREE.MeshStandardMaterial({ color: '#cadcf2', roughness: 0.9, metalness: 0.02 });
    const snowField = new THREE.Mesh(new THREE.CircleGeometry(26, 48), snowGroundMat);
    snowField.rotation.x = -Math.PI / 2;
    snowField.position.set(-1, -0.36, -4);
    snowField.receiveShadow = true;
    outdoor.add(snowField);

    // 起伏雪丘
    const hillMat = new THREE.MeshStandardMaterial({ color: '#d4e4f7', roughness: 0.92 });
    for (const [hx, hz, rx, ry, rz] of [
        [-9.2, -4.5, 4.5, 0.9, 3.6],
        [4.5, -7.8, 5.2, 1.15, 3.8],
        [-2.8, -9.2, 6.5, 1.35, 4.2]
    ]) {
        const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), hillMat);
        hill.scale.set(rx, ry, rz);
        hill.position.set(hx, -0.45, hz);
        outdoor.add(hill);
    }

    // 窗外木栅栏
    const fenceMat = new THREE.MeshStandardMaterial({ color: '#5c4333', roughness: 0.9 });
    for (let i = 0; i < 9; i++) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.08), fenceMat);
        post.position.set(-7.1, 0, -2.8 + i * 0.75);
        outdoor.add(post);
    }
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 6.2), fenceMat);
    rail.position.set(-7.1, 0.2, 0.2);
    outdoor.add(rail);

    // 窗外远景暖灯小木屋
    const cottage1 = makeDistantCottage();
    cottage1.position.set(-11.2, -0.35, -3.5);
    cottage1.rotation.y = 0.75;
    outdoor.add(cottage1);

    const cottage2 = makeDistantCottage();
    cottage2.position.set(1.2, -0.35, -9.4);
    cottage2.rotation.y = -0.18;
    cottage2.scale.setScalar(0.85);
    outdoor.add(cottage2);

    // 窗外积雪松树林（确保从客厅左窗和卧室后窗都能看到诗意雪松）
    const treeCoords = [
        [-8.2, -0.35, -1.8, 1.35],
        [-9.4, -0.35, 0.6, 1.1],
        [-7.6, -0.35, 2.2, 0.95],
        [-6.6, -0.35, -5.2, 1.25],
        [-3.2, -0.35, -6.5, 1.5],
        [0.4, -0.35, -6.2, 1.15],
        [2.4, -0.35, -5.8, 1.3],
        [4.8, -0.35, -5.5, 1.45],
        [7.2, -0.35, -4.6, 1.2]
    ];
    for (const [tx, ty, tz, sc] of treeCoords) {
        const tree = makePineTree(sc);
        tree.position.set(tx, ty, tz);
        outdoor.add(tree);
    }

    // 窗外暖黄复古路灯（立在左窗外和后窗外，照亮雪地）
    const makeStreetLamp = (x, z) => {
        const lg = new THREE.Group();
        lg.position.set(x, -0.35, z);
        const pole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.05, 0.075, 3.6, 8),
            new THREE.MeshStandardMaterial({ color: '#232833', metalness: 0.5, roughness: 0.5 })
        );
        pole.position.y = 1.8;
        const head = new THREE.Mesh(
            new THREE.SphereGeometry(0.18, 12, 10),
            new THREE.MeshBasicMaterial({ color: '#ffd999' })
        );
        head.position.y = 3.65;
        const cap = new THREE.Mesh(
            new THREE.ConeGeometry(0.28, 0.22, 8),
            new THREE.MeshStandardMaterial({ color: '#232833', roughness: 0.6 })
        );
        cap.position.y = 3.85;
        const lampLight = new THREE.PointLight('#ffca7a', 4.5, 9, 1.6);
        lampLight.position.y = 3.55;
        lg.add(pole, head, cap, lampLight);
        outdoor.add(lg);
    };
    makeStreetLamp(-7.3, -0.4);
    makeStreetLamp(3.8, -5.1);

    // 远方夜空繁星 + 弯月
    const starCount = isMobile ? 160 : 320;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 0.42;
        const rad = 22 + Math.random() * 8;
        starPos[i * 3] = Math.sin(phi) * Math.cos(theta) * rad;
        starPos[i * 3 + 1] = 3.5 + Math.cos(phi) * rad * 0.65;
        starPos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * rad - 4;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(
        starGeo,
        new THREE.PointsMaterial({
            color: '#dceaff',
            size: 0.16,
            map: particleTex,
            transparent: true,
            opacity: 0.78,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        })
    );
    outdoor.add(stars);

    const moon = new THREE.Mesh(
        new THREE.SphereGeometry(0.85, 20, 16),
        new THREE.MeshBasicMaterial({ color: '#fff4d9' })
    );
    moon.position.set(-10.5, 9.5, -13.5);
    outdoor.add(moon);

    // ---------- 5. 窗外多层 3D 飘雪粒子 ----------
    const snowCount = isMobile ? 420 : 950;
    const snowPos = new Float32Array(snowCount * 3);
    const snowVel = new Float32Array(snowCount * 3);

    const respawnFlake = (i, randomY = false) => {
        // 让雪花主要分布在左窗外与后窗外（避免穿入室内中央）
        let x, z;
        if (i % 3 === 0) {
            x = -12 + Math.random() * 6.0; // 左窗外 x ∈ [-12, -6]
            z = -8 + Math.random() * 14;
        } else if (i % 3 === 1) {
            x = -10 + Math.random() * 20;
            z = -11 + Math.random() * 7.4; // 后窗外 z ∈ [-11, -3.6]
        } else {
            x = 6.0 + Math.random() * 6;   // 右侧远处点缀
            z = -9 + Math.random() * 14;
        }
        snowPos[i * 3] = x;
        snowPos[i * 3 + 1] = randomY ? Math.random() * 9.5 : 8.5 + Math.random() * 2.5;
        snowPos[i * 3 + 2] = z;

        snowVel[i * 3] = -0.18 + Math.random() * 0.36;     // 微风漂移
        snowVel[i * 3 + 1] = -(0.55 + Math.random() * 0.65); // 下落速度
        snowVel[i * 3 + 2] = Math.random() * Math.PI * 2;  // 摇摆相位
    };
    for (let i = 0; i < snowCount; i++) respawnFlake(i, true);

    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
    const snowPoints = new THREE.Points(
        snowGeo,
        new THREE.PointsMaterial({
            color: '#eef6ff',
            size: isMobile ? 0.14 : 0.16,
            map: particleTex,
            transparent: true,
            opacity: 0.9,
            depthWrite: false
        })
    );
    outdoor.add(snowPoints);

    // ---------- 6. 室内漂浮暖光微尘 ----------
    const dustCount = isMobile ? 45 : 90;
    const dustPos = new Float32Array(dustCount * 3);
    const dustPhase = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
        dustPos[i * 3] = -5.1 + Math.random() * 10.2;
        dustPos[i * 3 + 1] = 0.4 + Math.random() * 2.9;
        dustPos[i * 3 + 2] = -2.6 + Math.random() * 5.0;
        dustPhase[i] = Math.random() * Math.PI * 2;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustPoints = new THREE.Points(
        dustGeo,
        new THREE.PointsMaterial({
            color: '#ffe0a6',
            size: 0.065,
            map: particleTex,
            transparent: true,
            opacity: 0.52,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        })
    );
    root.add(dustPoints);

    const tmpLedCol = new THREE.Color('#ffe099');
    function update(dt, elapsed) {
        if (reducedMotion) return;

        // 窗框星星暖灯轻柔呼吸与微转
        for (const s of curtainLightBulbs) {
            const k = 0.78 + Math.sin(elapsed * 2.3 + s.userData.phase) * 0.25;
            s.material.color.copy(tmpLedCol).multiplyScalar(k * 1.15);
            s.rotation.y = elapsed * 0.5 + s.userData.phase;
        }

        // 更新窗外飘雪
        const posAttr = snowGeo.attributes.position;
        for (let i = 0; i < snowCount; i++) {
            const ph = snowVel[i * 3 + 2];
            snowPos[i * 3] += (snowVel[i * 3] + Math.sin(elapsed * 0.9 + ph) * 0.18) * dt;
            snowPos[i * 3 + 1] += snowVel[i * 3 + 1] * dt;
            snowPos[i * 3 + 2] += Math.cos(elapsed * 0.7 + ph) * 0.12 * dt;
            if (snowPos[i * 3 + 1] < -0.3) respawnFlake(i, false);
        }
        posAttr.needsUpdate = true;

        // 更新室内暖光浮尘
        const dAttr = dustGeo.attributes.position;
        for (let i = 0; i < dustCount; i++) {
            const ph = dustPhase[i];
            dustPos[i * 3 + 1] += Math.sin(elapsed * 0.6 + ph) * 0.0018;
            dustPos[i * 3] += Math.cos(elapsed * 0.45 + ph) * 0.0012;
        }
        dAttr.needsUpdate = true;

        // 星星微闪
        stars.material.opacity = 0.68 + Math.sin(elapsed * 1.4) * 0.14;
    }

    return { root, update };
}
