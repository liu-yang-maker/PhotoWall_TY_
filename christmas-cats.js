/*
 * christmas-cats.js
 * 鸣人（灰白拿破仑矮脚猫 + 迷你圣诞红围巾）与来宝（小白猫 + 金铃铛 + 歪歪圣诞帽）
 * 支持双室穿拱门自主漫游、壁炉打盹、窗边看雪、点击抚摸冒泡与呼唤聚集
 */
import * as THREE from 'three';

function heartGeometry() {
    const s = new THREE.Shape();
    s.moveTo(25, 25);
    s.bezierCurveTo(25, 25, 20, 0, 0, 0);
    s.bezierCurveTo(-30, 0, -30, 35, -30, 35);
    s.bezierCurveTo(-30, 55, -10, 77, 25, 95);
    s.bezierCurveTo(60, 77, 80, 55, 80, 35);
    s.bezierCurveTo(80, 35, 80, 0, 50, 0);
    s.bezierCurveTo(35, 0, 25, 25, 25, 25);
    const g = new THREE.ShapeGeometry(s, 10);
    g.center();
    g.scale(0.0024, -0.0024, 1);
    return g;
}

function makeFurTexture(baseHex, tipHex) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    // 细腻短毛笔触（消除塑料光滑球体质感）
    for (let i = 0; i < 3200; i++) {
        const x = Math.random() * 256;
        const y = Math.random() * 256;
        const len = 3 + Math.random() * 7;
        ctx.strokeStyle = i % 3 === 0 ? tipHex : 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (Math.random() - 0.5) * 2, y + len);
        ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function buildCatMesh(cfg) {
    const root = new THREE.Group();
    const body = new THREE.Group();
    root.add(body);

    const mainFurTex = makeFurTexture(cfg.main, 'rgba(60, 56, 62, 0.14)');
    const bellyFurTex = makeFurTexture(cfg.belly, 'rgba(205, 195, 185, 0.12)');
    const std = (c, rough = 0.88, tex = null) => new THREE.MeshStandardMaterial({ color: c, map: tex, roughness: rough, metalness: 0.01 });
    const M = {
        main: std('#ffffff', 0.92, mainFurTex),
        belly: std('#ffffff', 0.94, bellyFurTex),
        paw: std('#ffffff', 0.94, bellyFurTex),
        inner: std(cfg.inner, 0.85),
        nose: std('#f49aa9', 0.35),
        iris: new THREE.MeshPhysicalMaterial({ color: cfg.iris, roughness: 0.08, clearcoat: 1.0, clearcoatRoughness: 0.05 }),
        pupil: new THREE.MeshPhysicalMaterial({ color: '#140f0d', roughness: 0.06, clearcoat: 1.0 })
    };

    const R = cfg.bodyR;
    const L = cfg.bodyLen;
    const hr = cfg.headR;
    const by = cfg.legLen + R;

    const addPart = (geo, mat, parent, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1] } = {}) => {
        const m = new THREE.Mesh(geo, mat);
        m.position.set(...p);
        m.rotation.set(...r);
        m.scale.set(...s);
        m.castShadow = true;
        m.receiveShadow = true;
        parent.add(m);
        return m;
    };

    // 圆润有呼吸感的躯干 + 蓬松白胸毛（fluff chest）+ 翘臀圆弧
    addPart(new THREE.CapsuleGeometry(R, L, 10, 20), M.main, body, { p: [0, by, 0], r: [Math.PI / 2, 0, 0], s: [1.1, 1, 1.02] });
    addPart(new THREE.SphereGeometry(R * 0.96, 16, 12), M.main, body, { p: [0, by - R * 0.04, -L * 0.42], s: [1.08, 1.02, 0.95] });
    addPart(new THREE.CapsuleGeometry(R * 0.75, L * 0.82, 8, 14), M.belly, body, { p: [0, by - R * 0.36, 0.01], r: [Math.PI / 2, 0, 0] });
    // 蓬松毛绒大围脖胸毛
    addPart(new THREE.SphereGeometry(R * 0.94, 16, 12), M.belly, body, { p: [0, by - R * 0.08, L / 2 + R * 0.42], s: [0.98, 1.02, 0.85] });
    if (cfg.saddle) {
        addPart(new THREE.SphereGeometry(R * 0.78, 14, 10), std(cfg.saddle, 0.92), body, { p: [0, by + R * 0.5, -L * 0.08], s: [1.12, 0.48, 1.52] });
    }

    // 电影级圆鼓鼓萌猫头（双鼓囊包子嘴 + 蓬松脸颊绒毛 + 粉嫩小鼻尖 + W 型微笑小嘴）
    const head = new THREE.Group();
    head.position.set(0, by + R * 0.96, L / 2 + R * 0.78);
    body.add(head);
    addPart(new THREE.SphereGeometry(hr, 24, 18), M.main, head, { s: [1.14, 0.96, 1.02] });
    // 蓬松两侧脸颊毛（让猫脸像真猫一样圆润可爱）
    for (const s of [-1, 1]) {
        addPart(new THREE.SphereGeometry(hr * 0.48, 14, 10), M.main, head, { p: [s * hr * 0.72, -hr * 0.2, hr * 0.22], s: [0.88, 0.72, 0.78] });
        addPart(new THREE.SphereGeometry(hr * 0.38, 12, 10), M.belly, head, { p: [s * hr * 0.27, -hr * 0.28, hr * 0.76], s: [1.06, 0.88, 0.85] });
    }
    addPart(new THREE.SphereGeometry(hr * 0.28, 10, 8), M.belly, head, { p: [0, -hr * 0.48, hr * 0.64] });
    if (cfg.blaze) {
        addPart(new THREE.SphereGeometry(hr * 0.22, 10, 8), M.belly, head, { p: [0, hr * 0.36, hr * 0.9], s: [0.55, 1.45, 0.32] });
    }
    // 粉嫩倒三角鼻尖
    addPart(new THREE.SphereGeometry(hr * 0.125, 10, 8), M.nose, head, { p: [0, -hr * 0.12, hr * 1.02], s: [1.35, 0.78, 0.75] });

    // 水汪汪大眼睛（多层星光高光 + 柔软粉色腮红 + 圆润猫耳带耳簇毛）
    const shineMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const blushMat = new THREE.MeshBasicMaterial({ color: '#ff9eb2', transparent: true, opacity: 0.34 });
    const eyes = [];
    const ears = [];
    for (const s of [-1, 1]) {
        const eye = addPart(new THREE.SphereGeometry(hr * 0.275, 16, 12), M.iris, head, { p: [s * hr * 0.43, hr * 0.12, hr * 0.83], s: [1.04, 1.12, 0.56] });
        addPart(new THREE.SphereGeometry(hr * 0.175, 12, 10), M.pupil, eye, { p: [0, 0, hr * 0.14], s: [0.82, 1.14, 0.6] });
        addPart(new THREE.SphereGeometry(hr * 0.072, 6, 5), shineMat, eye, { p: [hr * 0.075, hr * 0.088, hr * 0.21] });
        addPart(new THREE.SphereGeometry(hr * 0.036, 5, 4), shineMat, eye, { p: [-hr * 0.068, -hr * 0.078, hr * 0.2] });
        eyes.push(eye);

        addPart(new THREE.SphereGeometry(hr * 0.16, 8, 6), blushMat, head, { p: [s * hr * 0.66, -hr * 0.18, hr * 0.66], s: [1, 0.55, 0.35] });

        const ear = addPart(new THREE.ConeGeometry(hr * 0.42, hr * 0.66, 14), M.main, head, {
            p: [s * hr * 0.58, hr * 0.74, -hr * 0.04],
            r: [-0.08, 0, -s * 0.38],
            s: [cfg.earScale, cfg.earScale, cfg.earScale * 0.62]
        });
        addPart(new THREE.ConeGeometry(hr * 0.28, hr * 0.46, 12), M.inner, ear, { p: [0, -hr * 0.05, hr * 0.12] });
        ears.push(ear);
    }

    // 胡须
    const wpts = [];
    for (const s of [-1, 1]) {
        for (let k = 0; k < 3; k++) {
            wpts.push(s * hr * 0.45, -hr * 0.25, hr * 0.9, s * hr * 1.35, -hr * (0.12 + 0.13 * k), hr * 0.8);
        }
    }
    const wg = new THREE.BufferGeometry();
    wg.setAttribute('position', new THREE.Float32BufferAttribute(wpts, 3));
    const whiskers = new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: cfg.whisker, transparent: true, opacity: 0.75 }));
    whiskers.raycast = () => {};
    head.add(whiskers);

    // 四条腿
    const legs = [];
    const lx = R * 0.55;
    const lz = L / 2 + R * 0.15;
    const legH = cfg.legLen + 0.04;
    for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        const pv = new THREE.Group();
        pv.position.set(sx * lx, cfg.legLen + 0.02, sz * lz);
        body.add(pv);
        addPart(new THREE.CylinderGeometry(0.034, 0.03, legH, 8), M.main, pv, { p: [0, -legH / 2, 0] });
        addPart(new THREE.SphereGeometry(0.038, 10, 8), M.paw, pv, { p: [0, -cfg.legLen - 0.005, 0.012], s: [1, 0.7, 1.25] });
        legs.push(pv);
    }

    // 尾巴
    const tail = [];
    const tailBase = new THREE.Group();
    tailBase.position.set(0, by + R * 0.3, -L / 2 - R * 0.8);
    body.add(tailBase);
    let parent = tailBase;
    for (let i = 0; i < 5; i++) {
        const seg = new THREE.Group();
        if (i > 0) seg.position.y = 0.062;
        parent.add(seg);
        addPart(new THREE.CapsuleGeometry(0.027 - i * 0.002, 0.045, 5, 8), M.main, seg, { p: [0, 0.031, 0] });
        tail.push(seg);
        parent = seg;
    }

    // 圣诞专属配饰：鸣人戴迷你红围巾，来宝戴金铃铛红项圈 + 歪歪圣诞帽
    if (cfg.scarf) {
        const scarfMat = std('#c93942', 0.85);
        const ring = addPart(new THREE.TorusGeometry(hr * 0.68, 0.024, 8, 22), scarfMat, body, {
            p: [0, by + R * 0.62, L / 2 + R * 0.6],
            r: [Math.PI / 2 + 0.45, 0, 0]
        });
        const end = addPart(new THREE.BoxGeometry(0.048, 0.11, 0.02), scarfMat, body, {
            p: [0.055, by + R * 0.32, L / 2 + R * 1.02],
            r: [0.25, 0, -0.22]
        });
        void ring; void end;
    }

    if (cfg.bell) {
        const collar = new THREE.Group();
        collar.position.set(0, by + R * 0.6, L / 2 + R * 0.62);
        collar.rotation.x = Math.PI / 2 + 0.5;
        body.add(collar);
        addPart(new THREE.TorusGeometry(hr * 0.66, 0.014, 8, 22), std('#d94a5a', 0.6), collar);
        const bell = new THREE.Mesh(
            new THREE.SphereGeometry(0.025, 12, 10),
            new THREE.MeshStandardMaterial({ color: '#f2c14e', metalness: 0.75, roughness: 0.25, emissive: '#6a4400' })
        );
        bell.position.set(0, hr * 0.7, -0.01);
        collar.add(bell);
    }

    if (cfg.santaHat) {
        const hat = new THREE.Group();
        hat.position.set(-0.02, hr * 0.82, -0.02);
        hat.rotation.set(-0.18, 0, 0.24);
        addPart(new THREE.ConeGeometry(hr * 0.56, hr * 0.92, 14), std('#c93842', 0.82), hat, { p: [0, hr * 0.44, 0] });
        addPart(new THREE.TorusGeometry(hr * 0.54, 0.022, 8, 18), std('#fbf7f2', 0.95), hat, { r: [Math.PI / 2, 0, 0] });
        addPart(new THREE.SphereGeometry(0.032, 10, 8), std('#ffffff', 0.95), hat, { p: [0, hr * 0.92, 0] });
        head.add(hat);
    }

    // 整体放大以匹配室内家具比例
    root.scale.setScalar(1.38);

    return { root, body, head, legs, tail, eyes, ears, by };
}

export function createCats(scene, { onBubble, audio } = {}) {
    const group = new THREE.Group();
    scene.add(group);
    const interactives = [];

    const mingrenMesh = buildCatMesh({
        main: '#8e9299', belly: '#f7f5f2', paw: '#f7f5f2', inner: '#f2b3bc', iris: '#d9a23a', whisker: '#ffffff',
        saddle: '#7b8087', blaze: true, scarf: true,
        legLen: 0.055, bodyLen: 0.17, bodyR: 0.105, headR: 0.125, earScale: 0.85
    });

    const laibaoMesh = buildCatMesh({
        main: '#efebe6', belly: '#f7f4f0', paw: '#f7f4f0', inner: '#f6b8c2', iris: '#7fb8e6', whisker: '#b9b1a8',
        bell: true, santaHat: true,
        legLen: 0.11, bodyLen: 0.19, bodyR: 0.095, headR: 0.115, earScale: 1
    });

    group.add(mingrenMesh.root, laibaoMesh.root);

    // 漂浮爱心粒子池
    const hGeo = heartGeometry();
    const hearts = Array.from({ length: 6 }, () => {
        const m = new THREE.Mesh(
            hGeo,
            new THREE.MeshBasicMaterial({ color: '#ff8da8', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })
        );
        m.visible = false;
        group.add(m);
        return { m, age: -1, ox: 0, oz: 0, baseY: 0 };
    });

    function spawnHeart(worldPos) {
        const h = hearts.find((it) => it.age < 0) || hearts[0];
        h.age = 0;
        h.ox = worldPos.x + (Math.random() - 0.5) * 0.2;
        h.oz = worldPos.z + (Math.random() - 0.5) * 0.2;
        h.baseY = worldPos.y + 0.55;
        h.m.position.set(h.ox, h.baseY, h.oz);
        h.m.visible = true;
    }

    // 双层三维路径网（完全贴合真实 180° U 型折跑楼梯：右跑上 -> 中间平台折返 -> 左跑直出 2F 走廊！）
    const F2Y = 4.02;
    const ARCH_1F = new THREE.Vector3(2.8, 0.04, 0.9);
    const STAIR_BOT = new THREE.Vector3(2.15, 0.04, 1.35);
    const STAIR_MID_R = new THREE.Vector3(2.15, 2.04, -2.55);
    const STAIR_MID_L = new THREE.Vector3(1.12, 2.04, -2.55);
    const STAIR_TOP = new THREE.Vector3(1.12, F2Y, 1.25);
    const LANDING_2F = new THREE.Vector3(1.12, F2Y, 1.75);
    const ARCH_2F_L = new THREE.Vector3(-2.8, F2Y, 0.9);
    const ARCH_2F_R = new THREE.Vector3(2.8, F2Y, 0.9);

    const SPOTS = {
        living: [
            new THREE.Vector3(-3.6, 0.04, -1.75), // 壁炉前暖地毯
            new THREE.Vector3(-5.8, 0.04, 0.35),  // 落地雪景窗边
            new THREE.Vector3(-0.55, 0.04, 0.85), // 毛线球旁
            new THREE.Vector3(-5.2, 0.04, 2.15)   // 玄关门口欢迎
        ],
        catroom: [
            new THREE.Vector3(4.25, 0.04, 0.45),  // 灰猫窝
            new THREE.Vector3(5.35, 0.04, 0.25),  // 粉猫窝
            new THREE.Vector3(6.15, 0.04, 1.15),  // 逗猫棒旁
            new THREE.Vector3(6.8, 0.04, -1.55)   // 食盆饮水机旁
        ],
        bedroom: [
            new THREE.Vector3(-6.2, F2Y, 0.75),   // 主卧大床边地毯
            new THREE.Vector3(-5.5, F2Y, -1.85),  // 主卧飘窗前看雪
            new THREE.Vector3(-3.7, F2Y, 1.25)    // 主卧拱门边
        ],
        study: [
            new THREE.Vector3(-0.75, F2Y, -1.35), // 双人书桌后
            new THREE.Vector3(-0.6, F2Y, 1.35)    // 书房阅读角
        ],
        gaming: [
            new THREE.Vector3(4.9, F2Y, 0.65),    // 电竞椅后地毯
            new THREE.Vector3(6.3, F2Y, 1.1)      // 电竞房右侧
        ]
    };

    const cats = [
        {
            id: 'mingren',
            label: '鸣人 · 灰白拿破仑矮脚',
            mesh: mingrenMesh,
            speed: 0.82,
            waddle: 0.12,
            pos: new THREE.Vector3(-3.6, 0.04, -1.7),
            rotY: 0.5,
            queue: [],
            state: 'nap',
            timer: 3.5,
            walkPh: 0,
            blinkT: 2.1,
            lineIdx: 0,
            lines: [
                '腿短，但壁炉前最暖和的位置我先占啦 🐾',
                '二楼的楼梯我也能哒哒哒爬上去哦！',
                '猫房的太空舱和逗猫棒太好玩啦',
                '北京新家的两层大别墅，罐头能加倍吗？',
                '呼噜呼噜～圣诞快乐呀，爸爸妈妈 🎄'
            ]
        },
        {
            id: 'laibao',
            label: '来宝 · 小白猫',
            mesh: laibaoMesh,
            speed: 1.05,
            waddle: 0.05,
            pos: new THREE.Vector3(5.3, 0.04, 0.35),
            rotY: -0.9,
            queue: [],
            state: 'idle',
            timer: 2.2,
            walkPh: 0,
            blinkT: 3.4,
            lineIdx: 0,
            lines: [
                '叮铃铃～我戴着圣诞帽在猫房等你来玩 🔔',
                '刚去二楼书房监工了，你们写论文辛苦啦',
                '电竞房的灯光闪闪的，我也想一起双排！',
                '喵～再摸摸我的下巴，铃铛会响给你听',
                '鸣人腿短爬楼梯慢，我先去主卧占床啦 🎁'
            ]
        }
    ];

    function buildPath(from, target) {
        const pts = [];
        const from2F = from.y > 2.2;
        const to2F = target.y > 2.2;

        if (!from2F && !to2F) {
            if ((from.x < 2.8) !== (target.x < 2.8)) pts.push(ARCH_1F.clone());
            pts.push(target.clone());
            return pts;
        }
        if (from2F && to2F) {
            if (from.x < -2.8 && target.x > -2.8) pts.push(ARCH_2F_L.clone());
            if (from.x > -2.8 && target.x < -2.8) pts.push(ARCH_2F_L.clone());
            if (from.x < 2.8 && target.x > 2.8) pts.push(ARCH_2F_R.clone());
            if (from.x > 2.8 && target.x < 2.8) pts.push(ARCH_2F_R.clone());
            pts.push(target.clone());
            return pts;
        }
        if (!from2F && to2F) {
            if (from.x > 2.8) pts.push(ARCH_1F.clone());
            pts.push(STAIR_BOT.clone(), STAIR_MID_R.clone(), STAIR_MID_L.clone(), STAIR_TOP.clone(), LANDING_2F.clone());
            if (target.x < -2.8) pts.push(ARCH_2F_L.clone());
            if (target.x > 2.8) pts.push(ARCH_2F_R.clone());
            pts.push(target.clone());
            return pts;
        }
        // 2F → 1F
        if (from.x < -2.8) pts.push(ARCH_2F_L.clone());
        if (from.x > 2.8) pts.push(ARCH_2F_R.clone());
        pts.push(LANDING_2F.clone(), STAIR_TOP.clone(), STAIR_MID_L.clone(), STAIR_MID_R.clone(), STAIR_BOT.clone());
        if (target.x > 2.8) pts.push(ARCH_1F.clone());
        pts.push(target.clone());
        return pts;
    }

    function sendCatTo(cat, target, afterState = 'idle', afterTime = 4.5) {
        cat.queue = buildPath(cat.pos, target);
        cat.state = 'walk';
        cat.afterState = afterState;
        cat.afterTime = afterTime;
    }

    function pickNextGoal(cat) {
        const roomKeys = ['living', 'catroom', 'catroom', 'bedroom', 'study', 'gaming'];
        const key = roomKeys[Math.floor(Math.random() * roomKeys.length)];
        const pool = SPOTS[key];
        const target = pool[Math.floor(Math.random() * pool.length)].clone();
        target.x += (Math.random() - 0.5) * 0.24;
        target.z += (Math.random() - 0.5) * 0.24;
        const shouldNap = Math.random() < 0.42;
        sendCatTo(cat, target, shouldNap ? 'nap' : 'idle', shouldNap ? 6 + Math.random() * 5 : 3 + Math.random() * 3.5);
    }

    // 注册猫咪点击互动
    for (const cat of cats) {
        cat.mesh.root.position.copy(cat.pos);
        cat.mesh.root.rotation.y = cat.rotY;
        cat.mesh.root.userData.interactive = {
            type: 'cat',
            name: `${cat.label} · 点击抚摸`,
            onClick: () => {
                cat.state = 'pet';
                cat.timer = 2.6;
                cat.queue = [];
                const line = cat.lines[cat.lineIdx % cat.lines.length];
                cat.lineIdx++;
                spawnHeart(cat.pos);
                audio?.playCatPurr?.(cat.id === 'laibao');
                onBubble?.(cat.pos.clone().add(new THREE.Vector3(0, 0.58, 0)), cat.label, line);
            }
        };
        cat.mesh.root.traverse((ch) => {
            if (ch.isMesh) ch.userData.interactiveRoot = cat.mesh.root;
        });
        interactives.push(cat.mesh.root);
    }

    // 外部调用：「呼唤小猫」让两只猫跑向当前房间
    function callCats(view = 'living') {
        const map = {
            porch: [new THREE.Vector3(-5.8, 0.04, 2.35), new THREE.Vector3(-5.2, 0.04, 2.15)],
            living: [new THREE.Vector3(-2.6, 0.04, -0.85), new THREE.Vector3(-1.8, 0.04, -0.65)],
            catroom: [new THREE.Vector3(5.6, 0.04, 1.05), new THREE.Vector3(6.4, 0.04, 0.85)],
            bedroom: [new THREE.Vector3(-5.7, F2Y, 0.55), new THREE.Vector3(-4.9, F2Y, 1.35)],
            study: [new THREE.Vector3(-0.9, F2Y, 0.45), new THREE.Vector3(-0.1, F2Y, 0.75)],
            gaming: [new THREE.Vector3(4.9, F2Y, 0.55), new THREE.Vector3(5.8, F2Y, 0.85)]
        };
        const [targetA, targetB] = map[view] || map.living;
        sendCatTo(cats[0], targetA, 'pet', 3.4);
        sendCatTo(cats[1], targetB, 'pet', 3.4);
        audio?.playBell?.();
        onBubble?.(targetA.clone().add(new THREE.Vector3(0.3, 0.75, 0)), '鸣人 & 来宝', '听到呼唤，两只小猫哒哒哒跑过来啦 🐾');
    }

    const tmpDiff = new THREE.Vector3();
    function update(dt, elapsed) {
        for (const cat of cats) {
            const m = cat.mesh;
            cat.blinkT -= dt;
            if (cat.blinkT <= 0) cat.blinkT = 3 + Math.random() * 3.2;
            const eyeScaleY = cat.blinkT < 0.14 ? 0.12 : 1.08;
            for (const e of m.eyes) e.scale.y = eyeScaleY;

            if (cat.state === 'walk' && cat.queue.length > 0) {
                const goal = cat.queue[0];
                tmpDiff.subVectors(goal, cat.pos);
                const dist = tmpDiff.length();
                if (dist < 0.14) {
                    cat.pos.copy(goal);
                    cat.queue.shift();
                    if (cat.queue.length === 0) {
                        cat.state = cat.afterState || 'idle';
                        cat.timer = cat.afterTime || 4;
                    }
                } else {
                    const step = Math.min(dist, cat.speed * dt);
                    tmpDiff.normalize();
                    cat.pos.addScaledVector(tmpDiff, step);
                    if (Math.hypot(tmpDiff.x, tmpDiff.z) > 0.02) {
                        const wantRot = Math.atan2(tmpDiff.x, tmpDiff.z);
                        let dRot = wantRot - cat.rotY;
                        while (dRot > Math.PI) dRot -= Math.PI * 2;
                        while (dRot < -Math.PI) dRot += Math.PI * 2;
                        cat.rotY += dRot * Math.min(1, dt * 7);
                    }

                    cat.walkPh += dt * (cat.id === 'mingren' ? 11.5 : 9.2);
                    const sw = Math.sin(cat.walkPh);
                    m.legs[0].rotation.x = sw * 0.65;
                    m.legs[3].rotation.x = sw * 0.65;
                    m.legs[1].rotation.x = -sw * 0.65;
                    m.legs[2].rotation.x = -sw * 0.65;
                    m.body.rotation.z = sw * cat.waddle;
                    m.body.position.y = Math.abs(sw) * 0.015;
                    m.head.rotation.x = 0.04;
                }
            } else {
                cat.timer -= dt;
                // 腿部平滑归位
                for (const l of m.legs) l.rotation.x *= 0.85;
                m.body.rotation.z *= 0.85;

                if (cat.state === 'nap') {
                    // 蜷缩呼吸起伏
                    m.body.position.y += (-0.042 - m.body.position.y) * Math.min(1, dt * 5);
                    m.body.scale.y = 0.92 + Math.sin(elapsed * 2.1) * 0.035;
                    m.head.rotation.x += (0.28 - m.head.rotation.x) * Math.min(1, dt * 4);
                    m.head.rotation.y = Math.sin(elapsed * 0.7) * 0.14;
                } else if (cat.state === 'pet') {
                    // 抚摸开心抬头微跳
                    m.body.position.y = Math.abs(Math.sin(elapsed * 7.5)) * 0.04;
                    m.body.scale.y = 1;
                    m.head.rotation.x += (-0.24 - m.head.rotation.x) * Math.min(1, dt * 6);
                    m.head.rotation.y = Math.sin(elapsed * 5.2) * 0.22;
                } else {
                    // 站立四处张望
                    m.body.position.y += (0 - m.body.position.y) * Math.min(1, dt * 6);
                    m.body.scale.y = 1;
                    m.head.rotation.x += (0 - m.head.rotation.x) * Math.min(1, dt * 5);
                    m.head.rotation.y = Math.sin(elapsed * 1.3 + (cat.id === 'laibao' ? 2 : 0)) * 0.35;
                }

                if (cat.timer <= 0) {
                    pickNextGoal(cat);
                }
            }

            // 尾巴柔和摆动
            const tailK = cat.state === 'pet' ? 1.65 : (cat.state === 'nap' ? 0.35 : 0.9);
            m.tail.forEach((seg, i) => {
                seg.rotation.x = (i === 0 ? -0.85 : 0.24) + Math.sin(elapsed * 2.4 - i * 0.55) * 0.14 * tailK;
                seg.rotation.z = Math.sin(elapsed * 1.9 - i * 0.5) * 0.28 * tailK;
            });

            m.root.position.copy(cat.pos);
            m.root.rotation.y = cat.rotY;
        }

        // 更新爱心粒子
        for (const h of hearts) {
            if (h.age < 0) continue;
            h.age += dt;
            if (h.age > 1.45) {
                h.age = -1;
                h.m.visible = false;
                continue;
            }
            const u = h.age / 1.45;
            h.m.position.set(h.ox + Math.sin(u * 6) * 0.06, h.baseY + u * 0.62, h.oz);
            h.m.material.opacity = Math.sin(u * Math.PI);
            h.m.scale.setScalar(0.8 + u * 0.45);
        }
    }

    return {
        group,
        interactives,
        update,
        callCats,
        getPositions: () => cats.map((c) => ({ id: c.id, x: c.pos.x, y: c.pos.y, z: c.pos.z }))
    };
}
