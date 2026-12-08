/*
 * christmas-minimap.js
 * 2D 建筑设计平面图实时雷达（1F / 2F 切换）：
 * - 精准绘制双层别墅房间轮廓、门窗、U 型折跑楼梯、家具图标
 * - 实时显示「你」所在红金发光圆点 + 视线扇形朝向角（FOV Cone）
 * - 实时显示鸣人（灰点）与来宝（白点）所在楼层与位置
 * - 支持直接点击平面图上的任意房间点位，触发物理步行走过去！
 */

export function createFloorPlanMinimap(containerEl, { spots, onSelectSpot } = {}) {
    if (!containerEl) return { update() {}, setFloor() {} };

    const canvas = containerEl.querySelector('#minimapCanvas');
    const ctx = canvas?.getContext('2d');
    const floorBtns = containerEl.querySelectorAll('button[data-floor]');
    const collapseBtn = containerEl.querySelector('#minimapToggle');

    let activeFloor = 1;
    let manualFloorLock = false;
    let lastPlayerFloor = 1;

    // 建筑世界坐标范围：x ∈ [-9.2, 9.2], z ∈ [-4.2, 6.2]
    const X_MIN = -9.2, X_MAX = 9.2;
    const Z_MIN = -4.2, Z_MAX = 6.2;

    const toCanvas = (wx, wz) => {
        const w = canvas.width;
        const h = canvas.height;
        const pad = 12;
        const cx = pad + ((wx - X_MIN) / (X_MAX - X_MIN)) * (w - pad * 2);
        const cy = pad + ((wz - Z_MIN) / (Z_MAX - Z_MIN)) * (h - pad * 2);
        return [cx, cy];
    };

    const setFloor = (f, manual = false) => {
        activeFloor = f;
        if (manual) manualFloorLock = true;
        floorBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.floor) === f));
    };

    floorBtns.forEach((b) => {
        b.addEventListener('click', () => setFloor(Number(b.dataset.floor), true));
    });

    collapseBtn?.addEventListener('click', () => {
        const collapsed = containerEl.classList.toggle('collapsed');
        collapseBtn.textContent = collapsed ? '展开' : '收起';
    });

    // 点击平面图上的点位直接步行过去
    canvas?.addEventListener('click', (e) => {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const mx = (e.clientX - rect.left) * scaleX;
        const my = (e.clientY - rect.top) * scaleY;

        let bestKey = null;
        let bestDist = 30;
        for (const [key, sp] of Object.entries(spots)) {
            if (sp.floor !== activeFloor) continue;
            const [sx, sy] = toCanvas(sp.ring[0], sp.ring[2]);
            const d = Math.hypot(mx - sx, my - sy);
            if (d < bestDist) {
                bestDist = d;
                bestKey = key;
            }
        }
        if (bestKey) {
            manualFloorLock = false;
            onSelectSpot?.(bestKey);
        }
    });

    function drawRoomRect(x1, z1, x2, z2, label, fill) {
        const [a, b] = toCanvas(x1, z1);
        const [c, d] = toCanvas(x2, z2);
        ctx.fillStyle = fill;
        ctx.fillRect(a, b, c - a, d - b);
        ctx.strokeStyle = 'rgba(240, 194, 123, 0.42)';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(a, b, c - a, d - b);

        ctx.fillStyle = 'rgba(247, 239, 228, 0.58)';
        ctx.font = '10px "Noto Serif SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, (a + c) / 2, b + 14);
    }

    function drawStairBlock(x1, z1, x2, z2) {
        const [a, b] = toCanvas(x1, z1);
        const [c, d] = toCanvas(x2, z2);
        ctx.fillStyle = 'rgba(143, 227, 255, 0.12)';
        ctx.fillRect(a, b, c - a, d - b);
        ctx.strokeStyle = 'rgba(143, 227, 255, 0.48)';
        ctx.lineWidth = 1;
        ctx.strokeRect(a, b, c - a, d - b);
        // 阶梯线条
        const midX = (a + c) / 2;
        ctx.beginPath();
        ctx.moveTo(midX, b + 12);
        ctx.lineTo(midX, d);
        for (let i = 1; i <= 6; i++) {
            const yy = b + 12 + (i / 7) * (d - b - 12);
            ctx.moveTo(a + 2, yy);
            ctx.lineTo(c - 2, yy);
        }
        ctx.stroke();
        ctx.fillStyle = 'rgba(143, 227, 255, 0.78)';
        ctx.font = '9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('折跑楼梯', (a + c) / 2, b + 10);
    }

    function update({ camPos, camDir, currentSpot, catsPos = [], isOverview = false }) {
        if (!ctx || containerEl.classList.contains('collapsed')) return;

        // 当用户从 1F 上下楼到 2F 时自动切换平面图楼层
        const curPlayerFloor = camPos.y > 3.2 ? 2 : 1;
        if (!isOverview && curPlayerFloor !== lastPlayerFloor) {
            lastPlayerFloor = curPlayerFloor;
            manualFloorLock = false;
            setFloor(curPlayerFloor, false);
        } else if (!manualFloorLock && !isOverview) {
            if (activeFloor !== curPlayerFloor) setFloor(curPlayerFloor, false);
        }

        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        // 建筑图纸微网格背景
        ctx.strokeStyle = 'rgba(255, 240, 215, 0.05)';
        ctx.lineWidth = 1;
        for (let gx = 12; gx < w; gx += 18) {
            ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
        }
        for (let gy = 12; gy < h; gy += 18) {
            ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
        }

        if (activeFloor === 1) {
            // 1F：门廊 + 玄关/大客厅 + U型折跑楼梯 + 专属猫房
            drawRoomRect(-7.9, 3.6, -4.5, 5.45, '门廊', 'rgba(130, 175, 225, 0.14)');
            drawRoomRect(-8.4, -3.6, 2.8, 3.6, '1F 玄关 & 暖光大客厅', 'rgba(240, 194, 123, 0.1)');
            drawRoomRect(2.8, -3.6, 8.4, 3.6, '1F 专属猫房', 'rgba(235, 168, 178, 0.12)');
            drawStairBlock(0.55, -3.45, 2.75, 1.05);
        } else {
            // 2F：主卧 + 科研书房 + 楼梯井 + 双人电竞房
            drawRoomRect(-8.4, -3.6, -2.8, 3.6, '2F 暖光主卧', 'rgba(240, 194, 123, 0.12)');
            drawRoomRect(-2.8, -3.6, 2.8, 3.6, '2F 双人书房', 'rgba(102, 168, 134, 0.12)');
            drawRoomRect(2.8, -3.6, 8.4, 3.6, '2F 双人电竞房', 'rgba(138, 108, 255, 0.16)');
            drawStairBlock(0.55, -3.45, 2.75, 1.05);
        }

        // 绘制当前楼层所有可点击点位
        for (const [key, sp] of Object.entries(spots)) {
            if (sp.floor !== activeFloor) continue;
            const [sx, sy] = toCanvas(sp.ring[0], sp.ring[2]);
            const isCur = key === currentSpot;
            ctx.beginPath();
            ctx.arc(sx, sy, isCur ? 5.2 : 3.6, 0, Math.PI * 2);
            ctx.fillStyle = sp.isStair ? '#8fe3ff' : (isCur ? '#ffe399' : 'rgba(240, 194, 123, 0.72)');
            ctx.fill();
            ctx.strokeStyle = 'rgba(14, 18, 30, 0.85)';
            ctx.lineWidth = 1.2;
            ctx.stroke();
        }

        // 绘制鸣人与来宝实时位置小点
        for (const c of catsPos) {
            const cFloor = c.y > 2.2 ? 2 : 1;
            if (cFloor !== activeFloor) continue;
            const [cx, cy] = toCanvas(c.x, c.z);
            ctx.beginPath();
            ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
            ctx.fillStyle = c.id === 'mingren' ? '#9ea6b2' : '#ffffff';
            ctx.fill();
            ctx.strokeStyle = '#ff9eb2';
            ctx.lineWidth = 1.2;
            ctx.stroke();
        }

        // 绘制「你」的实时坐标点 + 朝向视线扇形（FOV Cone）
        if (!isOverview && curPlayerFloor === activeFloor) {
            const [px, py] = toCanvas(camPos.x, camPos.z);
            const yaw = Math.atan2(camDir.z, camDir.x);

            // 视线扇形
            const grad = ctx.createRadialGradient(px, py, 2, px, py, 28);
            grad.addColorStop(0, 'rgba(255, 118, 108, 0.55)');
            grad.addColorStop(1, 'rgba(255, 118, 108, 0.0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.arc(px, py, 28, yaw - 0.48, yaw + 0.48);
            ctx.closePath();
            ctx.fill();

            // 本人发光圆点
            ctx.beginPath();
            ctx.arc(px, py, 5.2, 0, Math.PI * 2);
            ctx.fillStyle = '#ff6f61';
            ctx.fill();
            ctx.strokeStyle = '#fff8ee';
            ctx.lineWidth = 1.8;
            ctx.stroke();
        }
    }

    return { update, setFloor };
}
