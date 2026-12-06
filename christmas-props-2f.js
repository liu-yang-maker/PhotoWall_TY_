/*
 * christmas-props-2f.js
 * 二楼（2F，地面 y = 3.98）家具、情侣生活细节与互动机关：
 * - 2F 左侧主卧（x ∈ [-8.2, -3.0]）：竖条纹软包双人床、双抽屉床头柜、釉面台灯（全屋暖夜/睡前微光开关）、星空投影仪、雪景飘窗与水晶球、相爱天数纪念牌
 * - 2F 中间双人科研书房（x ∈ [-2.6, 1.1]）：超长胡桃木双人书桌、两台可单独开关的护眼台灯、笔记本电脑与论文手账、满载灯带书架（博士帽/地球仪）、阅读单人沙发
 * - 2F 右侧双人连坐电竞房（x ∈ [3.0, 8.2]）：双人连坐电竞桌、粉白&蓝灰撞色电竞椅、双屏显示器（可切换游戏/圣诞/合照屏保）、RGB侧透主机、六边形可切换灯效墙板与 T&Y 霓虹灯牌
 */
import * as THREE from 'three';
import { makePlaidTexture } from './christmas-props-1f.js';

const F2Y = 3.98;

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
    ctx.font = 'bold 56px Georgia, serif';
    ctx.fillText(`DAY ${days}`, 128, 114);
    ctx.fillStyle = '#8b6a4e';
    ctx.font = '15px Georgia, serif';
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
        ctx.beginPath();
        ctx.arc(40 + ((i * 73) % 432), 26 + ((i * 41) % 204), 1.2 + (i % 3) * 1.1, 0, Math.PI * 2);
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

function makeScreenTexture(mode = 'cyber') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 144;
    const ctx = c.getContext('2d');
    if (mode === 'cyber') {
        const g = ctx.createLinearGradient(0, 0, 256, 144);
        g.addColorStop(0, '#18103a');
        g.addColorStop(0.55, '#3b1d66');
        g.addColorStop(1, '#114a6b');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 256, 144);
        ctx.strokeStyle = 'rgba(110, 225, 255, 0.45)';
        ctx.lineWidth = 2;
        for (let y = 78; y < 144; y += 14) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(256, y);
            ctx.stroke();
        }
        ctx.fillStyle = '#ff7eb6';
        ctx.beginPath();
        ctx.arc(128, 66, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('DUO QUEUE · READY', 128, 122);
    } else if (mode === 'xmas') {
        const g = ctx.createLinearGradient(0, 0, 0, 144);
        g.addColorStop(0, '#122238');
        g.addColorStop(1, '#263f59');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 256, 144);
        ctx.fillStyle = '#2d7654';
        ctx.beginPath();
        ctx.moveTo(128, 22);
        ctx.lineTo(164, 96);
        ctx.lineTo(92, 96);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffe08a';
        ctx.font = 'bold 15px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('MERRY CHRISTMAS', 128, 124);
    } else {
        // 科研论文屏幕
        ctx.fillStyle = '#f4f6f9';
        ctx.fillRect(0, 0, 256, 144);
        ctx.fillStyle = '#2a3950';
        ctx.fillRect(0, 0, 256, 22);
        ctx.fillStyle = '#ffffff';
        ctx.font = '10px sans-serif';
        ctx.fillText('ICDM 2026 · Research Notes', 10, 15);
        ctx.fillStyle = '#c4cdd9';
        for (let y = 36; y < 126; y += 12) {
            ctx.fillRect(14, y, 102, 5);
            ctx.fillRect(134, y, 104, 5);
        }
        ctx.fillStyle = '#d97a86';
        ctx.fillRect(134, 92, 92, 36);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeNeonSignTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 96;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 96);
    ctx.shadowColor = '#ff7eb6';
    ctx.shadowBlur = 16;
    ctx.strokeStyle = '#ffb3d6';
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, 232, 72);
    ctx.fillStyle = '#ffe6f2';
    ctx.font = 'italic bold 36px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('T ♥ Y  GG', 128, 60);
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

export function createProps2F(scene, { loveDays = 398, onBubble, onMoodChange, onOpenJournal, audio } = {}) {
    const root = new THREE.Group();
    scene.add(root);
    const interactives = [];

    const bedWood = new THREE.MeshStandardMaterial({ color: '#643f27', roughness: 0.56 });
    const darkWood = new THREE.MeshStandardMaterial({ color: '#452c1d', roughness: 0.52 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#d8ae62', metalness: 0.78, roughness: 0.26 });
    const tartanRedTex = makePlaidTexture('#9e333a', 'rgba(28, 72, 48, 0.45)', 'rgba(242, 206, 130, 0.55)');

    // =========================================================================
    //  一、2F 左侧：温馨暖光主卧（x ∈ [-8.2, -3.0]）
    // =========================================================================
    const bedGroup = new THREE.Group();
    bedGroup.position.set(-4.75, F2Y, 0.65);
    root.add(bedGroup);

    const bedFabric = new THREE.MeshStandardMaterial({ color: '#e6d8c7', roughness: 0.92 });
    const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.28, 2.06), bedWood);
    bedFrame.position.y = 0.2;
    const headboardFrame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.32, 2.14), bedWood);
    headboardFrame.position.set(1.24, 0.68, 0);
    bedGroup.add(bedFrame, headboardFrame);

    for (let i = 0; i < 7; i++) {
        const tuft = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.72, 6, 10), bedFabric);
        tuft.position.set(1.13, 0.86, -0.84 + i * 0.28);
        tuft.scale.set(0.55, 1, 1.15);
        bedGroup.add(tuft);
    }

    const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.22, 1.94), new THREE.MeshStandardMaterial({ color: '#f7f1e8', roughness: 0.92 }));
    mattress.position.set(-0.02, 0.42, 0);
    const duvet = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.26, 2.0), new THREE.MeshStandardMaterial({ map: tartanRedTex, roughness: 0.94 }));
    duvet.position.set(-0.32, 0.47, 0);
    const duvetFold = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 2.02), new THREE.MeshStandardMaterial({ color: '#f5ebdc', roughness: 0.94 }));
    duvetFold.position.set(0.58, 0.48, 0);
    const bedRunner = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.29, 2.04), new THREE.MeshStandardMaterial({ color: '#2b5941', roughness: 0.95 }));
    bedRunner.position.set(-0.88, 0.48, 0);
    const pillowMat = new THREE.MeshStandardMaterial({ color: '#fbf5ec', roughness: 0.95 });
    for (const pz of [-0.48, 0.48]) {
        const pil = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), pillowMat);
        pil.scale.set(0.62, 0.34, 1.15);
        pil.position.set(0.88, 0.64, pz);
        pil.rotation.z = 0.24;
        bedGroup.add(pil);
    }
    bedGroup.add(mattress, duvet, duvetFold, bedRunner);

    // 床头柜 1 + 陶瓷釉面暖光台灯（全屋暖夜/睡前微光开关）
    const nsGroup = new THREE.Group();
    nsGroup.position.set(-3.45, F2Y, -0.82);
    root.add(nsGroup);
    const nsBox = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.56, 0.56), bedWood);
    nsBox.position.y = 0.34;
    nsGroup.add(nsBox);

    const lampGroup = new THREE.Group();
    lampGroup.position.set(0, 0.62, -0.04);
    nsGroup.add(lampGroup);
    const lampBase = new THREE.Mesh(
        new THREE.LatheGeometry([
            new THREE.Vector2(0, 0), new THREE.Vector2(0.095, 0), new THREE.Vector2(0.115, 0.09),
            new THREE.Vector2(0.075, 0.18), new THREE.Vector2(0.032, 0.24)
        ], 16),
        new THREE.MeshStandardMaterial({ color: '#d9b574', metalness: 0.45, roughness: 0.28 })
    );
    const lampShadeMat = new THREE.MeshStandardMaterial({ color: '#fff0d4', emissive: '#ffbe66', emissiveIntensity: 0.85, roughness: 0.72 });
    const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.21, 0.26, 18), lampShadeMat);
    lampShade.position.y = 0.34;
    const bedroomLampLight = new THREE.PointLight('#ffca7d', 2.2, 8.2, 1.55);
    bedroomLampLight.position.set(-0.35, 0.55, 0.25);
    lampGroup.add(lampBase, lampShade, bedroomLampLight);

    let sleepMood = false;
    function setSleepMood(next) {
        sleepMood = next;
        lampShadeMat.emissiveIntensity = sleepMood ? 0.3 : 0.85;
        onMoodChange?.(sleepMood);
    }
    registerInteractive(lampGroup, {
        type: 'lamp',
        name: '主卧床头台灯 · 点击切换全屋氛围',
        onClick: (worldPos) => {
            setSleepMood(!sleepMood);
            audio?.playSwitch?.();
            onBubble?.(worldPos, '床头台灯', sleepMood ? '调成了温柔的睡前微光 🌙' : '点亮了温暖的圣诞夜灯 ✨');
        }
    }, interactives);

    // 床头柜 2 + 纪念日倒数牌 + 星空投影仪
    const ns2 = new THREE.Group();
    ns2.position.set(-3.45, F2Y, 2.08);
    root.add(ns2);
    const ns2Box = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.56, 0.56), bedWood);
    ns2Box.position.y = 0.34;
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.34, 0.44), new THREE.MeshStandardMaterial({ map: makeCountdownTexture(loveDays), roughness: 0.48 }));
    plaque.position.set(0.05, 0.79, 0.05);
    plaque.rotation.y = -0.35;
    ns2.add(ns2Box, plaque);

    const projGroup = new THREE.Group();
    projGroup.position.set(-3.6, F2Y + 0.62, 1.88);
    root.add(projGroup);
    const projBody = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), new THREE.MeshStandardMaterial({ color: '#2b344d', metalness: 0.45, roughness: 0.3 }));
    projBody.position.y = 0.1;
    const projLens = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd98c' }));
    projLens.position.set(-0.05, 0.16, -0.02);
    projGroup.add(projBody, projLens);

    const projPlaneMat = new THREE.MeshBasicMaterial({
        map: makeProjectionTexture(),
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });
    const projPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.25), projPlaneMat);
    projPlane.position.set(-5.6, F2Y + 2.75, -3.44);
    root.add(projPlane);
    let projectorOn = true;
    registerInteractive(projGroup, {
        type: 'projector',
        name: '星空圣诞投影仪 · 点击开关',
        onClick: (worldPos) => {
            projectorOn = !projectorOn;
            projLens.material.color.set(projectorOn ? '#ffd98c' : '#3a4259');
            audio?.playChime?.();
            onBubble?.(worldPos, '星空投影仪', projectorOn ? '主卧墙面洒满了圣诞星辰 ✨' : '关掉投影，伴着窗外雪声入眠 ❄️');
        }
    }, interactives);

    // 主卧雪景飘窗（z = -3.14, x = -5.6）+ 靠垫 + 圣诞香薰蜡烛 + 水晶雪球
    const baySeat = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.44, 0.74), new THREE.MeshStandardMaterial({ color: '#dfd2c0', roughness: 0.88 }));
    baySeat.position.set(-5.6, F2Y + 0.22, -3.14);
    const bayCushion = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.12, 0.66), new THREE.MeshStandardMaterial({ color: '#c48f78', roughness: 0.95 }));
    bayCushion.position.set(-5.6, F2Y + 0.49, -3.14);
    root.add(baySeat, bayCushion);

    // 飘窗靠枕 + 圣诞松木香薰蜡烛（点击点燃/吹灭）
    for (const [bx, colHex, rz] of [[-5.25, '#e8dccb', 0.18], [-4.8, '#325f48', -0.15]]) {
        const bc = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), new THREE.MeshStandardMaterial({ color: colHex, roughness: 0.94 }));
        bc.scale.set(1.05, 0.95, 0.45);
        bc.position.set(bx, F2Y + 0.67, -3.3);
        bc.rotation.set(0.22, 0, rz);
        root.add(bc);
    }
    const candleGroup = new THREE.Group();
    candleGroup.position.set(-5.78, F2Y + 0.56, -3.08);
    root.add(candleGroup);
    const cJar = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.06, 0.11, 14), new THREE.MeshPhysicalMaterial({ color: '#d87a5a', transparent: true, opacity: 0.75, roughness: 0.2 }));
    cJar.position.y = 0.055;
    const cFlame = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.055, 8), new THREE.MeshBasicMaterial({ color: '#ffdf82' }));
    cFlame.position.y = 0.135;
    candleGroup.add(cJar, cFlame);
    let candleLit = true;
    registerInteractive(candleGroup, {
        type: 'candle',
        name: '雪松香薰蜡烛 · 点击点燃/吹灭',
        onClick: (worldPos) => {
            candleLit = !candleLit;
            cFlame.visible = candleLit;
            audio?.playFireBoost?.();
            onBubble?.(worldPos, '雪松香薰蜡烛', candleLit ? '点燃雪松与肉桂香薰，主卧暖融融的 🕯️' : '轻轻吹灭蜡烛，晚安好梦 🌙');
        }
    }, interactives);

    const globeGroup = new THREE.Group();
    globeGroup.position.set(-6.45, F2Y + 0.55, -3.08);
    root.add(globeGroup);
    const gBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.09, 14), new THREE.MeshStandardMaterial({ color: '#7a2f35', roughness: 0.45 }));
    gBase.position.y = 0.045;
    const gMiniTree = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 8), new THREE.MeshStandardMaterial({ color: '#246646', roughness: 0.8 }));
    gMiniTree.position.y = 0.15;
    const gGlass = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 12), new THREE.MeshPhysicalMaterial({ color: '#e6f2ff', transparent: true, opacity: 0.35, roughness: 0.08 }));
    gGlass.position.y = 0.18;
    const globeFlakes = [];
    for (let i = 0; i < 12; i++) {
        const fl = new THREE.Mesh(new THREE.SphereGeometry(0.008, 5, 4), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
        fl.userData = { a: i * 1.3, r: 0.03 + (i % 4) * 0.018, y: 0.12 + (i % 5) * 0.028 };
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

    // =========================================================================
    //  二、2F 中间：双人科研书房（x ∈ [-2.6, 1.0]）
    // =========================================================================
    // 1. 面对雪景窗的超长胡桃木双人书桌（x = -0.75, z = -2.85）
    const studyDesk = new THREE.Group();
    studyDesk.position.set(-0.75, F2Y, -2.85);
    root.add(studyDesk);

    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.07, 0.84), darkWood);
    deskTop.position.y = 0.76;
    const deskPedL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.74, 0.74), darkWood);
    deskPedL.position.set(-1.18, 0.37, 0);
    const deskPedR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.74, 0.74), darkWood);
    deskPedR.position.set(1.18, 0.37, 0);
    studyDesk.add(deskTop, deskPedL, deskPedR);

    // 两张舒适书房木椅
    for (const cx of [-0.62, 0.62]) {
        const ch = new THREE.Group();
        ch.position.set(cx, 0, 0.68);
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.07, 0.46), new THREE.MeshStandardMaterial({ color: '#b58d67', roughness: 0.85 }));
        seat.position.y = 0.46;
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.44, 0.06), new THREE.MeshStandardMaterial({ color: '#b58d67', roughness: 0.85 }));
        back.position.set(0, 0.7, 0.21);
        ch.add(seat, back);
        for (const [lx, lz] of [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]]) {
            const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.018, 0.45, 6), darkWood);
            leg.position.set(lx, 0.225, lz);
            ch.add(leg);
        }
        studyDesk.add(ch);
    }

    // 两台笔记本电脑（显示科研论文屏幕）
    const paperScreenTex = makeScreenTexture('paper');
    for (const lx of [-0.62, 0.62]) {
        const lap = new THREE.Group();
        lap.position.set(lx, 0.8, -0.06);
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.02, 0.26), new THREE.MeshStandardMaterial({ color: '#c8cdd6', metalness: 0.6, roughness: 0.3 }));
        const lid = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.25, 0.016), new THREE.MeshStandardMaterial({ color: '#b8bec8', metalness: 0.6, roughness: 0.3 }));
        lid.position.set(0, 0.125, -0.13);
        lid.rotation.x = -0.18;
        const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.22), new THREE.MeshBasicMaterial({ map: paperScreenTex }));
        scr.position.set(0, 0.125, -0.12);
        scr.rotation.x = -0.18;
        lap.add(base, lid, scr);
        studyDesk.add(lap);
    }

    // 可开关护眼书桌台灯（立在书桌中央偏左）
    const studyLamp = new THREE.Group();
    studyLamp.position.set(-1.12, 0.8, -0.22);
    studyDesk.add(studyLamp);
    const slBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.03, 12), brassMat);
    const slArm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.46, 8), brassMat);
    slArm.position.set(0.04, 0.23, 0);
    slArm.rotation.z = -0.2;
    const slHeadMat = new THREE.MeshStandardMaterial({ color: '#2b5e46', emissive: '#ffcf78', emissiveIntensity: 0.7, roughness: 0.4 });
    const slHead = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.14, 14), slHeadMat);
    slHead.position.set(0.14, 0.44, 0.04);
    slHead.rotation.z = 0.55;
    const studyLampLight = new THREE.PointLight('#ffdca0', 1.75, 6.5, 1.6);
    studyLampLight.position.set(0.4, 0.52, 0.35);
    studyLamp.add(slBase, slArm, slHead, studyLampLight);

    let studyLampOn = true;
    registerInteractive(studyLamp, {
        type: 'studyLamp',
        name: '书房复古绿罩台灯 · 点击开关',
        onClick: (worldPos) => {
            studyLampOn = !studyLampOn;
            slHeadMat.emissiveIntensity = studyLampOn ? 0.7 : 0.04;
            audio?.playSwitch?.();
            onBubble?.(worldPos, '书房台灯', studyLampOn ? '点亮温暖护眼灯，一起安静写论文看书 📖' : '关掉书桌灯，歇一歇眼睛吧 ☕');
        }
    }, interactives);

    // 桌中央可点击翻阅的《2026 年度纪念手账》
    const journalGroup = new THREE.Group();
    journalGroup.position.set(0, 0.805, 0.12);
    studyDesk.add(journalGroup);
    const jCoverL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.28), new THREE.MeshStandardMaterial({ color: '#9c363e', roughness: 0.65 }));
    jCoverL.position.set(-0.11, 0.01, 0);
    jCoverL.rotation.z = 0.06;
    const jCoverR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.28), new THREE.MeshStandardMaterial({ color: '#9c363e', roughness: 0.65 }));
    jCoverR.position.set(0.11, 0.01, 0);
    jCoverR.rotation.z = -0.06;
    const jPages = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.022, 0.25), new THREE.MeshStandardMaterial({ color: '#fbf4e6', roughness: 0.9 }));
    jPages.position.y = 0.018;
    journalGroup.add(jCoverL, jCoverR, jPages);
    registerInteractive(journalGroup, {
        type: 'journal',
        name: '2026 年度纪念手账 · 点击翻阅',
        onClick: () => {
            audio?.playPaper?.();
            onOpenJournal?.();
        }
    }, interactives);

    // 2. 书房左侧靠隔墙满载实木书架（x = -2.52, z = -1.35）+ 暖光灯带 + 地球仪 + 博士帽
    const shelf = new THREE.Group();
    shelf.position.set(-2.52, F2Y, -1.35);
    shelf.rotation.y = Math.PI / 2;
    root.add(shelf);
    const shBack = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.35, 0.06), darkWood);
    shBack.position.set(0, 1.18, -0.18);
    shelf.add(shBack);
    for (const sx of [-0.73, 0.73]) {
        const side = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.35, 0.38), darkWood);
        side.position.set(sx, 1.18, 0);
        shelf.add(side);
    }
    const bookColors = ['#a63c44', '#2c5c45', '#3e5678', '#c49354', '#7c5368', '#d8cab8'];
    for (let row = 0; row < 5; row++) {
        const y = 0.12 + row * 0.52;
        const plank = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.045, 0.36), darkWood);
        plank.position.set(0, y, 0);
        shelf.add(plank);
        if (row < 4) {
            for (let b = 0; b < 9; b++) {
                if (row === 2 && b >= 6) continue; // 留空摆地球仪
                const bh = 0.24 + ((b * 7 + row * 3) % 4) * 0.035;
                const bk = new THREE.Mesh(
                    new THREE.BoxGeometry(0.11, bh, 0.24),
                    new THREE.MeshStandardMaterial({ color: bookColors[(b + row * 2) % bookColors.length], roughness: 0.72 })
                );
                bk.position.set(-0.56 + b * 0.14, y + 0.025 + bh / 2, 0);
                shelf.add(bk);
            }
        }
    }
    // 书架小地球仪（可点击转动看足迹）与迷你博士帽（纪念 2026 毕业！）
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), new THREE.MeshStandardMaterial({ color: '#4d7ca8', roughness: 0.4 }));
    globe.position.set(0.42, 1.32, 0.02);
    const gradCap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, 0.24), new THREE.MeshStandardMaterial({ color: '#222228', roughness: 0.6 }));
    gradCap.position.set(-0.35, 2.26, 0.02);
    gradCap.rotation.y = 0.35;
    shelf.add(globe, gradCap);

    let studyGlobeSpin = 0;
    const travelCities = ['北京 · 我们的新家', '上海 · 一年里的温柔日常', '台州 · 第一次一起看海', '深圳与香港 · 维港开篷巴士', '沈阳 · ICDM 会议与东北菜', '九江与张家口 · 彼此的故乡'];
    let travelIdx = 0;
    registerInteractive(globe, {
        type: 'studyGlobe',
        name: '旅行地球仪 · 点击转动看足迹',
        onClick: (worldPos) => {
            studyGlobeSpin = 1.0;
            const city = travelCities[travelIdx % travelCities.length];
            travelIdx++;
            audio?.playChime?.();
            onBubble?.(worldPos, '我们的旅行足迹 🌍', `指尖落在了：${city}`);
        }
    }, interactives);

    registerInteractive(gradCap, {
        type: 'gradCap',
        name: '2026 博士学位帽 · 点击回忆毕业季',
        onClick: (worldPos) => {
            audio?.playGift?.();
            onBubble?.(worldPos, '2026 毕业纪念 🎓', '一起走过最忙的科研和答辩季，谢谢你一直陪在我身边');
        }
    }, interactives);

    // 书房前区单人阅读沙发 + 小圆热茶几（x = -1.3, z = 1.45）
    const readChair = new THREE.Group();
    readChair.position.set(-1.3, F2Y, 1.45);
    readChair.rotation.y = 0.45;
    const rcMat = new THREE.MeshStandardMaterial({ color: '#c48f68', roughness: 0.92 });
    const rcSeat = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.36, 0.8), rcMat);
    rcSeat.position.y = 0.26;
    const rcBack = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.56, 0.2), rcMat);
    rcBack.position.set(0, 0.62, -0.32);
    readChair.add(rcSeat, rcBack);
    root.add(readChair);

    const teaTable = new THREE.Group();
    teaTable.position.set(-0.45, F2Y, 1.55);
    const ttTop = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.04, 18), darkWood);
    ttTop.position.y = 0.52;
    const ttLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.52, 8), darkWood);
    ttLeg.position.y = 0.26;
    const teaPot = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), new THREE.MeshStandardMaterial({ color: '#d8c3a5', roughness: 0.35 }));
    teaPot.position.set(-0.04, 0.6, 0);
    teaTable.add(ttTop, ttLeg, teaPot);
    root.add(teaTable);
    registerInteractive(teaTable, {
        type: 'studyTea',
        name: '热茶小圆桌 · 点击倒一杯热茶',
        onClick: (worldPos) => {
            audio?.playSip?.();
            onBubble?.(worldPos, '冬夜热茶 🍵', '倒了一杯热腾腾的桂花乌龙，看书累了就歇一会儿');
        }
    }, interactives);

    // =========================================================================
    //  三、2F 右侧：双人连坐电竞房（x ∈ [3.0, 8.2]）
    // =========================================================================
    const gamingRoot = new THREE.Group();
    gamingRoot.position.set(5.65, F2Y, 0);
    root.add(gamingRoot);

    const gDeskMat = new THREE.MeshStandardMaterial({ color: '#1b1d28', roughness: 0.38, metalness: 0.25 });
    const rgbStripMat = new THREE.MeshBasicMaterial({ color: '#8a6cff' });
    const gamingLight = new THREE.PointLight('#8a6cff', 1.9, 7.6, 1.6);
    gamingLight.position.set(0, 2.55, -0.4);
    gamingRoot.add(gamingLight);

    // 1. 超长双人连坐电竞桌（贴后墙 z = -2.85）
    const gDesk = new THREE.Group();
    gDesk.position.set(0, 0, -2.85);
    gamingRoot.add(gDesk);

    const gTop = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.075, 0.92), gDeskMat);
    gTop.position.y = 0.76;
    const gLedEdge = new THREE.Mesh(new THREE.BoxGeometry(4.22, 0.025, 0.025), rgbStripMat);
    gLedEdge.position.set(0, 0.74, 0.465);
    gDesk.add(gTop, gLedEdge);
    for (const lx of [-1.95, 0, 1.95]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.74, 0.72), gDeskMat);
        leg.position.set(lx, 0.37, 0);
        gDesk.add(leg);
    }

    // 两套双屏电竞显示器 + 发光机械键盘 + 透明侧透 RGB 主机
    const screenTexCyber = makeScreenTexture('cyber');
    const screenTexXmas = makeScreenTexture('xmas');
    const monitorScreenMats = [];
    const monitorGroup = new THREE.Group();
    gDesk.add(monitorGroup);

    for (const seatX of [-0.95, 0.95]) {
        // 主屏 + 副屏
        for (const [ox, rotY, w] of [[-0.24, 0.08, 0.72], [0.42, -0.22, 0.54]]) {
            const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.24, 8), gDeskMat);
            stand.position.set(seatX + ox, 0.9, -0.22);
            const bezel = new THREE.Mesh(new THREE.BoxGeometry(w, 0.44, 0.03), gDeskMat);
            bezel.position.set(seatX + ox, 1.15, -0.2);
            bezel.rotation.y = rotY;
            const sMat = new THREE.MeshBasicMaterial({ map: screenTexCyber });
            monitorScreenMats.push(sMat);
            const scr = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.05, 0.39), sMat);
            scr.position.z = 0.018;
            bezel.add(scr);
            monitorGroup.add(stand, bezel);
        }

        // 发光机械键盘 + 鼠标垫
        const pad = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.01, 0.36), new THREE.MeshStandardMaterial({ color: '#141620', roughness: 0.85 }));
        pad.position.set(seatX, 0.805, 0.16);
        const kb = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.024, 0.15), gDeskMat);
        kb.position.set(seatX - 0.1, 0.82, 0.16);
        const kbGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.11), rgbStripMat);
        kbGlow.rotation.x = -Math.PI / 2;
        kbGlow.position.set(seatX - 0.1, 0.834, 0.16);
        gDesk.add(pad, kb, kbGlow);
    }

    // 两台透明侧透 RGB 电竞主机（点击一键开关机）
    const pcGroup = new THREE.Group();
    gDesk.add(pcGroup);
    for (const px of [-1.85, 1.85]) {
        const pc = new THREE.Group();
        pc.position.set(px, 1.04, -0.1);
        const caseBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.48, 0.46), gDeskMat);
        const fan1 = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 16), rgbStripMat);
        fan1.position.set(0, 0.1, 0.235);
        const fan2 = fan1.clone();
        fan2.position.y = -0.08;
        pc.add(caseBox, fan1, fan2);
        pcGroup.add(pc);
    }
    let pcsOn = true;
    const offScreenMat = new THREE.MeshBasicMaterial({ color: '#0c0e14' });
    registerInteractive(pcGroup, {
        type: 'pcPower',
        name: '双人 RGB 电竞主机 · 点击一键开关机',
        onClick: (worldPos) => {
            pcsOn = !pcsOn;
            audio?.playPower?.(pcsOn);
            monitorScreenMats.forEach((m) => {
                m.color.set(pcsOn ? '#ffffff' : '#151822');
            });
            onBubble?.(worldPos, '双人电竞主机', pcsOn ? '滴——两台主机同步开机，圣诞双排启动！⚡' : '已关机休眠，早点去主卧睡觉啦 🌙');
        }
    }, interactives);

    // 电竞房右侧小零食冷饮迷你柜（x = 2.15, z = 0.85）
    const miniFridge = new THREE.Group();
    miniFridge.position.set(2.15, 0, 0.85);
    gamingRoot.add(miniFridge);
    const mfBody = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.92, 0.52), new THREE.MeshStandardMaterial({ color: '#c43b44', roughness: 0.35, metalness: 0.25 }));
    mfBody.position.y = 0.46;
    const mfHandle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.04), brassMat);
    mfHandle.position.set(-0.29, 0.65, 0.16);
    const snackBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.08, 14), new THREE.MeshStandardMaterial({ color: '#f7f1e8', roughness: 0.3 }));
    snackBowl.position.set(0, 0.96, 0);
    miniFridge.add(mfBody, mfHandle, snackBowl);
    registerInteractive(miniFridge, {
        type: 'fridge',
        name: '电竞小冰柜与零食角 · 点击拿汽水薯片',
        onClick: (worldPos) => {
            audio?.playSip?.();
            onBubble?.(worldPos, '电竞补给站 🥤', '拿了两罐冰可乐和草莓味小零食，开黑绝配！');
        }
    }, interactives);

    // 两把撞色人体工学电竞椅（左：晓彤粉白，右：洋深蓝灰）
    const makeGamingChair = (x, mainCol, accentCol) => {
        const cg = new THREE.Group();
        cg.position.set(x, 0, -1.78);
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.06, 8), gDeskMat);
        base.position.y = 0.06;
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.38, 8), gDeskMat);
        pole.position.y = 0.26;
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.1, 0.52), new THREE.MeshStandardMaterial({ color: mainCol, roughness: 0.72 }));
        seat.position.y = 0.48;
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.82, 0.11), new THREE.MeshStandardMaterial({ color: mainCol, roughness: 0.72 }));
        back.position.set(0, 0.9, 0.22);
        back.rotation.x = 0.08;
        const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.08), new THREE.MeshStandardMaterial({ color: accentCol, roughness: 0.8 }));
        headrest.position.set(0, 1.24, 0.18);
        cg.add(base, pole, seat, back, headrest);
        gamingRoot.add(cg);
    };
    makeGamingChair(-0.95, '#f2c2cf', '#ffffff');
    makeGamingChair(0.95, '#3b4a6b', '#6ad4ff');

    // 2. 墙面六边形 Nanoleaf 氛围灯板 + T ♥ Y GG 霓虹灯牌（后墙 z = -3.44）
    const hexPanelGroup = new THREE.Group();
    hexPanelGroup.position.set(0, 2.25, -3.44);
    gamingRoot.add(hexPanelGroup);

    const hexMats = [];
    const hexOffsets = [[-1.2, 0.15], [-0.82, 0.36], [-0.82, -0.06], [0.82, 0.36], [1.2, 0.15], [0.82, -0.06]];
    hexOffsets.forEach(([hx, hy], idx) => {
        const m = new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? '#7c6aff' : '#4cc9f0' });
        hexMats.push(m);
        const hex = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 6), m);
        hex.rotation.x = Math.PI / 2;
        hex.position.set(hx, hy, 0);
        hexPanelGroup.add(hex);
    });
    const neonSign = new THREE.Mesh(
        new THREE.PlaneGeometry(1.18, 0.44),
        new THREE.MeshBasicMaterial({ map: makeNeonSignTexture(), transparent: true, blending: THREE.AdditiveBlending })
    );
    neonSign.position.set(0, 0.22, 0.02);
    hexPanelGroup.add(neonSign);

    // 电竞房互动 1：点击灯板切换 3 种 RGB 氛围模式
    const rgbPresets = [
        { name: '赛博紫青', a: '#8a6cff', b: '#4cc9f0', light: '#7b78ff' },
        { name: '圣诞红绿', a: '#ff5964', b: '#38d39f', light: '#ff7a70' },
        { name: '暖金温柔', a: '#f5c77e', b: '#ff9eb5', light: '#ffcf8a' }
    ];
    let rgbMode = 0;
    function applyRgbPreset() {
        const p = rgbPresets[rgbMode];
        rgbStripMat.color.set(p.a);
        gamingLight.color.set(p.light);
        hexMats.forEach((m, i) => m.color.set(i % 2 === 0 ? p.a : p.b));
    }
    registerInteractive(hexPanelGroup, {
        type: 'gamingRgb',
        name: '电竞氛围灯板 · 点击切换灯色',
        onClick: (worldPos) => {
            rgbMode = (rgbMode + 1) % rgbPresets.length;
            applyRgbPreset();
            audio?.playTechSwitch?.();
            onBubble?.(worldPos, '电竞房氛围灯', `已切换为「${rgbPresets[rgbMode].name}」灯效 🎮`);
        }
    }, interactives);

    // 电竞房互动 2：点击双屏显示器切换壁纸（游戏星海 / 圣诞壁纸 / 真实合照屏保）
    let photoWallpaperTex = null;
    let screenMode = 0;
    const screenModeNames = ['双排游戏星海', '圣诞雪夜壁纸', '我们的合照屏保'];
    function setGamingPhotoTexture(tex) {
        photoWallpaperTex = tex;
        if (screenMode === 2 && photoWallpaperTex) {
            monitorScreenMats.forEach((m) => { m.map = photoWallpaperTex; m.needsUpdate = true; });
        }
    }
    registerInteractive(monitorGroup, {
        type: 'monitors',
        name: '双人电竞屏 · 点击切换壁纸/合照屏保',
        onClick: (worldPos) => {
            screenMode = (screenMode + 1) % 3;
            const nextTex = screenMode === 0 ? screenTexCyber : (screenMode === 1 ? screenTexXmas : (photoWallpaperTex || screenTexXmas));
            monitorScreenMats.forEach((m) => { m.map = nextTex; m.needsUpdate = true; });
            audio?.playTechSwitch?.();
            onBubble?.(worldPos, '双人电竞屏', `屏幕已切换为「${screenModeNames[screenMode]}」🖥️`);
        }
    }, interactives);

    function update(dt, elapsed) {
        const targetLamp = sleepMood ? 0.9 : 2.2;
        bedroomLampLight.intensity += (targetLamp - bedroomLampLight.intensity) * Math.min(1, dt * 4);

        const targetStudy = studyLampOn ? (sleepMood ? 0.95 : 1.75) : 0;
        studyLampLight.intensity += (targetStudy - studyLampLight.intensity) * Math.min(1, dt * 5);

        const targetGaming = pcsOn ? (sleepMood ? 1.15 : 1.9) : 0.35;
        gamingLight.intensity += (targetGaming - gamingLight.intensity) * Math.min(1, dt * 4);

        if (studyGlobeSpin > 0.001) {
            globe.rotation.y += dt * 9 * studyGlobeSpin;
            studyGlobeSpin = Math.max(0, studyGlobeSpin - dt * 0.55);
        }
        if (candleLit) {
            cFlame.scale.y = 0.88 + Math.sin(elapsed * 9) * 0.18;
        }

        const targetProj = projectorOn ? (sleepMood ? 0.95 : 0.72) : 0;
        projPlaneMat.opacity += (targetProj - projPlaneMat.opacity) * Math.min(1, dt * 4);
        projPlane.position.y = F2Y + 2.75 + Math.sin(elapsed * 0.6) * 0.05;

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
    }

    return {
        root,
        interactives,
        update,
        setSleepMood,
        getSleepMood: () => sleepMood,
        setGamingPhotoTexture
    };
}
