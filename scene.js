import * as THREE from './three.module.js';

/* ============================================================
   مقر جوبز هب — مشهد ثلاثي الأبعاد
   ============================================================ */

const PALETTE = {
    floor: 0xdccbb0,
    wall: 0xf4ebda,
    wallDeep: 0xe7dbc4,
    desk: 0x2f6152,
    deskTop: 0xd3b183,
    cream: 0xf7f0e2,
    terracotta: 0xd98467,
    sage: 0x9dbfa9,
    dark: 0x12463a,
    metal: 0x8fa79b,
};

const SKIN = [0xe8c4a2, 0xd6a982, 0xc08e63, 0xa9714c, 0xeccfae, 0xb9835c];
const HAIR = [0x1d1614, 0x2a1d18, 0x14100f, 0x3a2a1e, 0x1a1a1c, 0x241812];
const SHIRT = [0xd98467, 0x8fb39b, 0xc9b28a, 0x6f9f92, 0xb08f7a, 0x9db8a6, 0xe3d3b8, 0x7f9f8a];

/* ---------- نسيج أرضية ---------- */
function carpetTexture() {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const x = c.getContext('2d');
    x.fillStyle = '#e4d6bd';
    x.fillRect(0, 0, size, size);
    for (let i = 0; i < 14000; i += 1) {
        const a = Math.random() * 0.05;
        x.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(120,90,50,${a})`;
        x.fillRect(Math.random() * size, Math.random() * size, 2, 2);
    }
    x.strokeStyle = 'rgba(120,95,60,0.07)';
    x.lineWidth = 2;
    for (let i = 0; i <= size; i += 64) {
        x.beginPath(); x.moveTo(i, 0); x.lineTo(i, size); x.stroke();
        x.beginPath(); x.moveTo(0, i); x.lineTo(size, i); x.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(5, 5);
    t.anisotropy = 4;
    return t;
}

function woodTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0, '#c8a878');
    g.addColorStop(0.35, '#d9bd92');
    g.addColorStop(0.55, '#cfae7e');
    g.addColorStop(1, '#c19f6d');
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 220; i += 1) {
        x.strokeStyle = `rgba(80,50,20,${Math.random() * 0.09})`;
        x.beginPath();
        const y = Math.random() * 256;
        x.moveTo(0, y);
        x.bezierCurveTo(80, y + 6, 170, y - 6, 256, y + 2);
        x.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
}

function windowTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 512;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#2f6f7a');
    g.addColorStop(0.45, '#5d9a92');
    g.addColorStop(0.72, '#e2b48d');
    g.addColorStop(1, '#f0cfa4');
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 512);
    // مباني بعيدة
    x.fillStyle = 'rgba(10,32,28,0.55)';
    for (let i = 0; i < 9; i += 1) {
        const w = 18 + Math.random() * 26;
        const h = 40 + Math.random() * 120;
        x.fillRect(i * 30 + Math.random() * 8, 512 - h - 60, w, h);
    }
    const t = new THREE.CanvasTexture(c);
    return t;
}

/* ---------- لافتات وأسماء ---------- */
function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

function textSprite(text, opts = {}) {
    const {
        size = 34,
        weight = 600,
        color = '#f4ecd9',
        bg = 'rgba(9,26,22,0.72)',
        pad = 18,
        radius = 14,
        scale = 1,
        border = 'rgba(217,132,103,0.55)',
    } = opts;
    const measure = document.createElement('canvas').getContext('2d');
    const font = `${weight} ${size}px Cairo, "Segoe UI", sans-serif`;
    measure.font = font;
    const w = Math.ceil(measure.measureText(text).width) + pad * 2;
    const h = size + pad * 2;
    const c = document.createElement('canvas');
    const dpr = 2;
    c.width = w * dpr;
    c.height = h * dpr;
    const ctx = c.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.font = font;
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (bg) {
        roundRect(ctx, 2, 2, w - 4, h - 4, radius);
        ctx.fillStyle = bg;
        ctx.fill();
        if (border) {
            ctx.lineWidth = 2;
            ctx.strokeStyle = border;
            ctx.stroke();
        }
    }
    ctx.fillStyle = color;
    ctx.fillText(text, w / 2, h / 2 + 1);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set((w / h) * 0.34 * scale, 0.34 * scale, 1);
    sprite.renderOrder = 12;
    return sprite;
}

/* ---------- شخص ---------- */
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

function limb(radius, length, mat) {
    const geo = new THREE.CapsuleGeometry(radius, length, 5, 10);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    return mesh;
}

/**
 * شخص: جسم + راس + ذراعين بمفاصل + رجلين.
 * seated: قاعد على كرسي. facing: اتجاه النظر (راديان حول Y).
 */
function makePerson({ skin, shirt, hair, index = 0 }) {
    const skinMat = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.7, metalness: 0.02 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: shirt, roughness: 0.88 });
    const hairMat = new THREE.MeshStandardMaterial({ color: hair, roughness: 0.95 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1d2b26, roughness: 0.9 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x131b18, roughness: 0.85 });

    const root = new THREE.Group();
    const hips = new THREE.Group();
    hips.position.y = 0.8;
    root.add(hips);

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.132, 0.3, 6, 12), shirtMat);
    torso.castShadow = true;
    torso.position.y = 0.2;
    hips.add(torso);

    const shoulderY = 0.42;
    const shoulderL = new THREE.Object3D();
    const shoulderR = new THREE.Object3D();
    shoulderL.position.set(-0.152, shoulderY, 0);
    shoulderR.position.set(0.152, shoulderY, 0);
    hips.add(shoulderL, shoulderR);

    const buildArm = (shoulder) => {
        const upper = limb(0.05, 0.15, shirtMat);
        upper.position.y = -0.12;
        shoulder.add(upper);
        const elbow = new THREE.Object3D();
        elbow.position.y = -0.235;
        shoulder.add(elbow);
        const fore = limb(0.042, 0.14, shirtMat);
        fore.position.y = -0.1;
        elbow.add(fore);
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), skinMat);
        hand.position.y = -0.2;
        hand.castShadow = true;
        elbow.add(hand);
        return { shoulder, elbow, hand };
    };
    const armL = buildArm(shoulderL);
    const armR = buildArm(shoulderR);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.05, 0.07, 8), skinMat);
    neck.position.y = shoulderY + 0.03;
    hips.add(neck);

    const headPivot = new THREE.Object3D();
    headPivot.position.y = shoulderY + 0.05;
    hips.add(headPivot);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.142, 20, 16), skinMat);
    head.scale.set(1, 1.1, 1.03);
    head.position.y = 0.125;
    head.castShadow = true;
    headPivot.add(head);

    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.149, 18, 14, 0, Math.PI * 2, 0, Math.PI / 1.72), hairMat);
    hairCap.position.y = 0.14;
    hairCap.castShadow = true;
    headPivot.add(hairCap);
    if (index % 4 === 0) {
        const bun = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), hairMat);
        bun.position.set(0, 0.19, -0.1);
        headPivot.add(bun);
    }
    if (index % 5 === 2) {
        const beard = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), hairMat);
        beard.position.set(0, 0.115, 0.012);
        headPivot.add(beard);
    }

    const eyeGeo = new THREE.SphereGeometry(0.016, 8, 6);
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x151a18, roughness: 0.35 });
    const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
    const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
    eyeL.position.set(-0.05, 0.145, 0.126);
    eyeR.position.set(0.05, 0.145, 0.126);
    headPivot.add(eyeL, eyeR);

    const browMat = new THREE.MeshStandardMaterial({ color: hair, roughness: 0.9 });
    [-1, 1].forEach((s) => {
        const brow = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.008, 0.01), browMat);
        brow.position.set(s * 0.05, 0.178, 0.127);
        brow.rotation.z = s * 0.06;
        headPivot.add(brow);
    });

    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.009, 0.008), new THREE.MeshStandardMaterial({ color: 0x8d5a4a, roughness: 0.8 }));
    mouth.position.set(0, 0.083, 0.134);
    headPivot.add(mouth);

    const mkLeg = (side) => {
        const hip = new THREE.Object3D();
        hip.position.set(side * 0.082, 0, 0);
        const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.22, 5, 10), darkMat);
        thigh.position.y = -0.16;
        thigh.castShadow = true;
        hip.add(thigh);
        const knee = new THREE.Object3D();
        knee.position.y = -0.34;
        hip.add(knee);
        const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.28, 5, 10), darkMat);
        shin.position.y = -0.19;
        shin.castShadow = true;
        knee.add(shin);
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.05, 0.2), shoeMat);
        foot.position.set(0, -0.4, 0.05);
        foot.castShadow = true;
        knee.add(foot);
        hips.add(hip);
        return { hip, knee, foot };
    };
    const legL = mkLeg(-1);
    const legR = mkLeg(1);

    return { root, hips, torso, headPivot, armL, armR, legL, legR, mouth };
}

/* ============================================================
   المشهد
   ============================================================ */

const PODS = [
    { x: -5.1, z: -1.9 },
    { x: -1.7, z: -1.9 },
    { x: 1.7, z: -1.9 },
    { x: 5.1, z: -1.9 },
    { x: -5.1, z: 1.9 },
    { x: -1.7, z: 1.9 },
    { x: 1.7, z: 1.9 },
];

const TALK_LINES = [
    'The file is ready, sending it over',
    'Meeting in half an hour',
    'Can we review the report together?',
    'Client replied, all good',
    'The matrix is done',
    'We start the assessment next week',
    'Sent you the proposal by email',
    'Review finished yesterday',
    'These two candidates are our strongest',
    'Watch the delivery date',
];

export function createOffice({ canvas, getState }) {
    const getS = () => getState();
    const dbg = new URLSearchParams(location.search);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    if ('outputColorSpace' in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf6efe1);
    scene.fog = new THREE.Fog(0xf6efe1, 30, 58);

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 200);
    const cam = { theta: 0.04, phi: 0.98, radius: 11.9, target: new THREE.Vector3(0, 0.85, 0.75) };
    const camGoal = { theta: 0.04, phi: 0.98, radius: 11.9, target: cam.target.clone() };

    let fitScale = 1;

    function placeCamera() {
        cam.theta += (camGoal.theta - cam.theta) * 0.12;
        cam.phi += (camGoal.phi - cam.phi) * 0.12;
        cam.radius += (camGoal.radius - cam.radius) * 0.12;
        cam.target.lerp(camGoal.target, 0.12);
        const sp = Math.sin(cam.phi);
        const radius = cam.radius * fitScale;
        camera.position.set(
            cam.target.x + radius * sp * Math.sin(cam.theta),
            cam.target.y + radius * Math.cos(cam.phi),
            cam.target.z + radius * sp * Math.cos(cam.theta),
        );
        camera.lookAt(cam.target);
    }

    /* ---------- إضاءة ---------- */
    scene.add(new THREE.HemisphereLight(0xffffff, 0xd9c9ae, 1.35));
    scene.add(new THREE.AmbientLight(0xfff4e0, 0.3));
    const sun = new THREE.DirectionalLight(0xfff6e6, 2.6);
    sun.position.set(6, 9, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -11;
    sun.shadow.camera.right = 11;
    sun.shadow.camera.top = 9;
    sun.shadow.camera.bottom = -9;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 46;
    sun.shadow.bias = -0.0008;
    sun.shadow.normalBias = 0.02;
    scene.add(sun);

    const warm = new THREE.PointLight(0xffc79a, 18, 22, 2);
    warm.position.set(-7.5, 3.4, 5.2);
    scene.add(warm);
    const cool = new THREE.PointLight(0xa8d8c6, 12, 22, 2);
    cool.position.set(7.5, 3.2, -4.5);
    scene.add(cool);
    const fill = new THREE.PointLight(0xfff6e8, 8, 30, 2);
    fill.position.set(0, 6.5, 8);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0xffc9a0, 0.45);
    rim.position.set(-6, 5, -7);
    scene.add(rim);
    const rim2 = new THREE.DirectionalLight(0xbfe8d8, 0.35);
    rim2.position.set(8, 4, -2);
    scene.add(rim2);

    /* ---------- خامات ---------- */
    const carpet = carpetTexture();
    const wood = woodTexture();
    const MAT = {
        floor: new THREE.MeshStandardMaterial({ map: carpet, roughness: 0.96, color: 0xa8906e }),
        wall: new THREE.MeshStandardMaterial({ color: 0xeee2cd, roughness: 0.95 }),
        wallDeep: new THREE.MeshStandardMaterial({ color: PALETTE.wallDeep, roughness: 1 }),
        deskTop: new THREE.MeshStandardMaterial({ map: wood, roughness: 0.62, metalness: 0.06 }),
        deskLeg: new THREE.MeshStandardMaterial({ color: 0x2a4b40, roughness: 0.6, metalness: 0.3 }),
        chair: new THREE.MeshStandardMaterial({ color: 0x2f6152, roughness: 0.75 }),
        chairSeat: new THREE.MeshStandardMaterial({ color: 0x3d7a67, roughness: 0.85 }),
        metal: new THREE.MeshStandardMaterial({ color: 0x4d6d61, roughness: 0.4, metalness: 0.6 }),
        screen: new THREE.MeshStandardMaterial({ color: 0x123028, emissive: 0x2f7f6d, emissiveIntensity: 0.85, roughness: 0.35 }),
        screenAlt: new THREE.MeshStandardMaterial({ color: 0x1b2c3a, emissive: 0x3f7fa8, emissiveIntensity: 0.6, roughness: 0.4 }),
        cream: new THREE.MeshStandardMaterial({ color: PALETTE.cream, roughness: 0.9 }),
        terracotta: new THREE.MeshStandardMaterial({ color: PALETTE.terracotta, roughness: 0.85 }),
        plantPot: new THREE.MeshStandardMaterial({ color: 0xc98f74, roughness: 0.9 }),
        leaf: new THREE.MeshStandardMaterial({ color: 0x4f9b74, roughness: 0.9 }),
        leaf2: new THREE.MeshStandardMaterial({ color: 0x6cba8c, roughness: 0.9 }),
        rugA: new THREE.MeshStandardMaterial({ color: 0xc7dccd, roughness: 1 }),
        rugB: new THREE.MeshStandardMaterial({ color: 0xf0cfc0, roughness: 1 }),
        glass: new THREE.MeshStandardMaterial({ color: 0x9fd6c4, transparent: true, opacity: 0.18, roughness: 0.1, metalness: 0.1 }),
    };

    /* ---------- أرضية وجدران ---------- */
    const room = new THREE.Group();
    scene.add(room);

    const floor = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.3, 11.8), MAT.floor);
    floor.position.y = -0.15;
    floor.receiveShadow = true;
    room.add(floor);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(15.6, 4.6, 0.3), MAT.wall);
    backWall.position.set(0, 2.3, -6.05);
    backWall.receiveShadow = true;
    room.add(backWall);

    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.6, 11.8), MAT.wall);
    sideL.position.set(-7.8, 2.3, 0);
    sideL.receiveShadow = true;
    room.add(sideL);

    const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.6, 11.8), MAT.wallDeep);
    sideR.position.set(7.8, 2.3, 0);
    sideR.receiveShadow = true;
    room.add(sideR);

    const winTex = windowTexture();
    const winMat = new THREE.MeshStandardMaterial({ map: winTex, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 0.7, roughness: 0.3 });
    for (let i = 0; i < 5; i += 1) {
        const pane = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.0), winMat);
        pane.position.set(-5.4 + i * 2.7, 2.5, -5.88);
        room.add(pane);
        const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.0, 0.05), MAT.metal);
        mullion.position.set(-5.4 + i * 2.7, 2.5, -5.86);
        room.add(mullion);
    }
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.16, 0.36), MAT.metal);
    cornice.position.set(0, 4.4, -5.92);
    room.add(cornice);

    /* ---------- أثاث ---------- */
    function chair(x, z, yaw = 0) {
        const g = new THREE.Group();
        const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.25, 0.09, 18), MAT.chairSeat);
        seat.position.y = 0.45;
        seat.castShadow = true;
        g.add(seat);
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.5, 0.08), MAT.chair);
        back.position.set(0, 0.72, -0.24);
        back.rotation.x = -0.12;
        back.castShadow = true;
        g.add(back);
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.4, 10), MAT.metal);
        stem.position.y = 0.22;
        g.add(stem);
        for (let i = 0; i < 5; i += 1) {
            const a = (i / 5) * Math.PI * 2;
            const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.04, 0.06), MAT.metal);
            spoke.position.set(Math.cos(a) * 0.15, 0.05, Math.sin(a) * 0.15);
            spoke.rotation.y = -a;
            g.add(spoke);
        }
        g.position.set(x, 0, z);
        g.rotation.y = yaw;
        return g;
    }

    function deskUnit(x, z, opts = {}) {
        const g = new THREE.Group();
        g.position.set(x, 0, z);
        g.rotation.y = opts.rotY || 0;
        const top = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.07, 0.78), MAT.deskTop);
        top.position.y = 0.74;
        top.castShadow = true;
        top.receiveShadow = true;
        g.add(top);
        const trim = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.035, 0.81), MAT.cream);
        trim.position.y = 0.7;
        g.add(trim);
        [-0.6, 0.6].forEach((sx) => {
            const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.7, 0.07), MAT.deskLeg);
            leg.position.set(sx, 0.35, 0.26);
            leg.castShadow = true;
            g.add(leg);
            const leg2 = leg.clone();
            leg2.position.z = -0.26;
            g.add(leg2);
        });
        const monitor = new THREE.Group();
        const screen = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.03), opts.altScreen ? MAT.screenAlt : MAT.screen);
        screen.position.y = 0.16;
        monitor.add(screen);
        const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.34, 0.02), MAT.deskLeg);
        bezel.position.set(0, 0.16, -0.02);
        monitor.add(bezel);
        const stand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.06), MAT.metal);
        stand.position.y = -0.06;
        monitor.add(stand);
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.02, 14), MAT.metal);
        base.position.y = -0.15;
        monitor.add(base);
        monitor.position.set(0, 0.96, 0.2);
        monitor.rotation.y = Math.PI;
        g.add(monitor);
        const kb = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.02, 0.14), MAT.deskLeg);
        kb.position.set(0, 0.79, 0.1);
        g.add(kb);
        const mouse = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), MAT.deskLeg);
        mouse.scale.set(1, 0.6, 1.4);
        mouse.position.set(0.3, 0.79, 0.12);
        g.add(mouse);
        const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.11, 12), MAT.cream);
        mug.position.set(-0.48, 0.83, 0.14);
        mug.castShadow = true;
        g.add(mug);
        if (opts.papers !== false) {
            const paper = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.012, 0.34), MAT.cream);
            paper.position.set(0.48, 0.78, -0.06);
            paper.rotation.y = 0.22;
            g.add(paper);
        }
        g.add(chair(0, -0.52));
        return g;
    }

    function plant(x, z, s = 1) {
        const g = new THREE.Group();
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.42, 14), MAT.plantPot);
        pot.position.y = 0.21;
        pot.castShadow = true;
        g.add(pot);
        const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 14), MAT.wallDeep);
        soil.position.y = 0.42;
        g.add(soil);
        for (let i = 0; i < 9; i += 1) {
            const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), i % 2 ? MAT.leaf : MAT.leaf2);
            leaf.scale.set(0.55, 1.5, 0.35);
            const a = (i / 9) * Math.PI * 2;
            leaf.position.set(Math.cos(a) * 0.17, 0.62 + Math.random() * 0.34, Math.sin(a) * 0.17);
            leaf.rotation.z = Math.cos(a) * 0.5;
            leaf.rotation.x = Math.sin(a) * 0.4;
            leaf.castShadow = true;
            g.add(leaf);
        }
        g.position.set(x, 0, z);
        g.scale.setScalar(s);
        return g;
    }

    function lamp(x, z) {
        const g = new THREE.Group();
        const glow = new THREE.PointLight(0xffd9a8, 7, 7.5, 2);
        glow.position.y = 2.6;
        g.add(glow);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe9c8 }));
        bulb.position.y = 2.6;
        g.add(bulb);
        g.position.set(x, 0, z);
        return g;
    }

    /* ---------- مناطق الأقسام ---------- */
    const zoneLayer = new THREE.Group();
    const avatarLayer = new THREE.Group();
    const bubbleLayer = new THREE.Group();
    scene.add(zoneLayer, avatarLayer, bubbleLayer);

    const clickable = [];
    const deptMeshes = new Map();

    function buildZones() {
        while (zoneLayer.children.length) zoneLayer.remove(zoneLayer.children[0]);
        deptMeshes.clear();
        for (let i = clickable.length - 1; i >= 0; i -= 1) if (!clickable[i].userData.memberId) clickable.splice(i, 1);

        const depts = getS().depts || [];
        depts.forEach((dept, index) => {
            const pod = PODS[index] || { x: 0, z: 0 };
            const rug = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.04, 2.5), index % 2 ? MAT.rugA : MAT.rugB);
            rug.position.set(pod.x, 0.02, pod.z);
            rug.receiveShadow = true;
            rug.userData.deptId = dept.id;
            zoneLayer.add(rug);
            deptMeshes.set(dept.id, rug);
            clickable.push(rug);

            const border = new THREE.Mesh(
                new THREE.BoxGeometry(3.54, 0.05, 2.62),
                new THREE.MeshStandardMaterial({ color: 0xd98467, roughness: 0.9, transparent: true, opacity: 0.5 }),
            );
            border.position.set(pod.x, 0.008, pod.z);
            zoneLayer.add(border);

            const headcount = (getS().members || []).filter((m) => m.deptId === dept.id).length;
            if (headcount >= 1) zoneLayer.add(deskUnit(pod.x - 0.5, pod.z, { rotY: Math.PI / 2 }));
            if (headcount >= 2) zoneLayer.add(deskUnit(pod.x + 0.5, pod.z, { rotY: -Math.PI / 2, altScreen: index % 3 === 0 }));
            if (headcount < 2) zoneLayer.add(plant(pod.x + 0.95, pod.z + 0.5, 0.5));

            const label = textSprite(dept.name, { size: 30, weight: 700, scale: 0.8, bg: 'rgba(18,70,58,0.94)', color: '#f7f0e2', border: 'rgba(217,132,103,0.75)' });
            label.position.set(pod.x, 1.95, pod.z - 1.05);
            zoneLayer.add(label);
        });

        const meetX = -4.6;
        const meetZ = -4.55;
        const meetRug = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.04, 2.4), new THREE.MeshStandardMaterial({ color: 0xdce7de, roughness: 1 }));
        meetRug.position.set(meetX, 0.02, meetZ);
        meetRug.receiveShadow = true;
        zoneLayer.add(meetRug);
        const table = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.1, 30), MAT.deskTop);
        table.position.set(meetX, 0.75, meetZ);
        table.castShadow = true;
        zoneLayer.add(table);
        const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.02, 30), MAT.glass);
        tableTop.position.set(meetX, 0.81, meetZ);
        zoneLayer.add(tableTop);
        const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.3, 0.75, 14), MAT.deskLeg);
        pedestal.position.set(meetX, 0.37, meetZ);
        zoneLayer.add(pedestal);
        for (let i = 0; i < 6; i += 1) {
            const a = (i / 6) * Math.PI * 2 + 0.3;
            zoneLayer.add(chair(meetX + Math.cos(a) * 1.42, meetZ + Math.sin(a) * 1.02, -a + Math.PI / 2));
        }
        const meetLabel = textSprite('Meeting room', { size: 26, scale: 1.0, bg: 'rgba(18,70,58,0.92)', color: '#f7f0e2', border: 'rgba(217,132,103,0.6)' });
        meetLabel.position.set(meetX, 1.6, meetZ + 1.5);
        zoneLayer.add(meetLabel);

        const recX = 5.4;
        const recZ = 3.4;
        const counter = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.0, 0.6), new THREE.MeshStandardMaterial({ color: 0x2f6152, roughness: 0.85 }));
        counter.position.set(recX, 0.5, recZ);
        counter.castShadow = true;
        zoneLayer.add(counter);
        const counterTop = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.08, 0.72), MAT.deskTop);
        counterTop.position.set(recX, 1.03, recZ);
        counterTop.castShadow = true;
        zoneLayer.add(counterTop);
        const recLaptop = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.02, 0.24), MAT.metal);
        recLaptop.position.set(recX - 0.55, 1.08, recZ + 0.05);
        recLaptop.rotation.y = 0.2;
        zoneLayer.add(recLaptop);
        const recLaptopScreen = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.015), MAT.screen);
        recLaptopScreen.position.set(recX - 0.55, 1.19, recZ - 0.06);
        recLaptopScreen.rotation.x = -0.28;
        recLaptopScreen.rotation.y = 0.2;
        zoneLayer.add(recLaptopScreen);
        zoneLayer.add(plant(recX + 0.75, recZ - 0.15, 0.42));
        const recLabel = textSprite('Jobs Hub', { size: 40, weight: 800, scale: 1.6, bg: 'rgba(217,132,103,0.95)', color: '#241a14', border: null });
        recLabel.position.set(recX, 1.95, recZ - 0.3);
        zoneLayer.add(recLabel);

        zoneLayer.add(plant(-7.0, 5.0, 1.1));
        zoneLayer.add(plant(7.0, -4.9, 1.0));
        zoneLayer.add(plant(0.2, 5.1, 0.85));
        zoneLayer.add(plant(-7.0, -0.6, 0.8));
        zoneLayer.add(plant(7.0, 0.9, 0.8));
        zoneLayer.add(lamp(-5.1, -1.9));
        zoneLayer.add(lamp(1.7, -1.9));
        zoneLayer.add(lamp(-1.7, 1.9));
        zoneLayer.add(lamp(5.1, -1.9));
    }

    /* ---------- الناس ---------- */
    const people = [];
    let selectedMemberId = '';
    let selectedDeptId = '';

    const POSE_SEATED = { hipY: 0.5, hipX: -Math.PI / 2 + 0.04, kneeX: Math.PI / 2 - 0.08, shX: -1.15, elX: 0.45 };
    const POSE_STAND = { hipY: 0.8, hipX: 0.02, kneeX: 0.04, shX: 0.06, elX: 0.18 };

    const ROUTE = [
        { x: -6.3, z: 0.15 },
        { x: -2.6, z: 0.0 },
        { x: 2.4, z: 0.1 },
        { x: 6.2, z: 1.3 },
        { x: 5.4, z: 3.3 },
        { x: 0.8, z: 4.5 },
        { x: -3.2, z: 4.4 },
        { x: -6.3, z: 3.1 },
    ];

    const AVAIL_COLOR = { available: 0x74c3a7, busy: 0xe0997a, away: 0x8b9c93 };

    function angleDelta(from, to) {
        let d = (to - from) % (Math.PI * 2);
        if (d > Math.PI) d -= Math.PI * 2;
        if (d < -Math.PI) d += Math.PI * 2;
        return d;
    }

    function placementFor(member, iIn) {
        const depts = getS().depts || [];
        const di = depts.findIndex((d) => d.id === member.deptId);
        const pod = PODS[di] || { x: 0, z: 0 };
        if (iIn < 2) return { x: pod.x + (iIn === 0 ? -1.12 : 1.12), z: pod.z, yaw: iIn === 0 ? Math.PI / 2 : -Math.PI / 2, seated: true };
        return { x: pod.x + (iIn - 2) * 0.58 - 0.29, z: pod.z + 1.16, yaw: Math.PI * 0.94, seated: false };
    }

    function addPerson({ member, index, x, z, yaw, seated }) {
        const rig = makePerson({
            skin: SKIN[index % SKIN.length],
            shirt: SHIRT[index % SHIRT.length],
            hair: HAIR[index % HAIR.length],
            index,
        });
        rig.root.position.set(x, 0, z);
        rig.root.rotation.y = yaw;
        rig.root.scale.setScalar(1.12);

        const ring = new THREE.Mesh(
            new THREE.RingGeometry(0.3, 0.4, 30),
            new THREE.MeshBasicMaterial({ color: 0xe0997a, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }),
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.035;
        ring.visible = false;
        rig.root.add(ring);

        const tag = textSprite(member.name, { size: 28, weight: 700, scale: 0.85, bg: 'rgba(18,70,58,0.92)', color: '#f7f0e2', border: 'rgba(157,191,169,0.45)' });
        tag.position.y = 1.5;
        rig.root.add(tag);

        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), new THREE.MeshBasicMaterial({ color: AVAIL_COLOR[member.avail] || 0x74c3a7 }));
        dot.position.set(0.13, 1.2, 0.12);
        rig.root.add(dot);

        if (member.id) {
            rig.root.traverse((child) => {
                if (child.isMesh && child !== ring) {
                    child.userData.memberId = member.id;
                    clickable.push(child);
                }
            });
        }
        avatarLayer.add(rig.root);

        const p = {
            member,
            rig,
            seated,
            pos: new THREE.Vector3(x, 0, z),
            home: new THREE.Vector3(x, 0, z),
            homeYaw: yaw,
            yaw,
            mode: seated ? 'work' : 'talk',
            phase: Math.random() * Math.PI * 2,
            walkPhase: 0,
            route: [],
            wp: 0,
            talkYaw: 0,
            talkUntil: 0,
            ring,
            bubble: null,
            cur: { hipY: seated ? POSE_SEATED.hipY : POSE_STAND.hipY, hipX: seated ? POSE_SEATED.hipX : POSE_STAND.hipX, kneeX: seated ? POSE_SEATED.kneeX : POSE_STAND.kneeX, shX: seated ? POSE_SEATED.shX : POSE_STAND.shX, elX: seated ? POSE_SEATED.elX : POSE_STAND.elX },
        };
        people.push(p);
        return p;
    }

    function buildPeople() {
        while (avatarLayer.children.length) avatarLayer.remove(avatarLayer.children[0]);
        for (let i = clickable.length - 1; i >= 0; i -= 1) if (clickable[i].userData.memberId) clickable.splice(i, 1);
        people.length = 0;

        const members = getS().members || [];
        const counts = {};
        members.forEach((member, index) => {
            counts[member.deptId] = (counts[member.deptId] || 0) + 1;
            const iIn = counts[member.deptId] - 1;
            const spot = placementFor(member, iIn);
            addPerson({ member, index, x: spot.x, z: spot.z, yaw: spot.yaw, seated: spot.seated });
        });
        if (dbg.has('fx')) demoState();
    }

    function demoState() {
        const byDept = {};
        people.forEach((p) => {
            if (!p.seated || !p.member) return;
            byDept[p.member.deptId] = byDept[p.member.deptId] || [];
            byDept[p.member.deptId].push(p);
        });
        const pair = Object.values(byDept).find((l) => l.length >= 2);
        if (pair) {
            pair[0].mode = 'talk';
            pair[1].mode = 'talk';
            pair[0].talkUntil = 999;
            pair[1].talkUntil = 999;
            pair[0].talkYaw = 0.22;
            pair[1].talkYaw = -0.22;
            say(pair[0], TALK_LINES[0]);
            if (pair[0].bubble) pair[0].bubble.sprite.material.opacity = 1;
        }
        const walker = people.find((p) => p.seated && !(pair && pair.includes(p)));
        if (walker) {
            walker.mode = 'walk';
            walker.pos.set(-0.6, 0, 0.35);
            walker.route = [{ x: 2.6, z: 0.15 }, { x: 6.0, z: 1.4 }];
            walker.wp = 0;
            walker.walkPhase = 1.1;
            walker.cur = { ...POSE_STAND };
            walker.rig.root.position.set(walker.pos.x, 0, walker.pos.z);
            walker.rig.root.rotation.y = Math.PI / 2;
        }
    }

    /* ---------- كلام ---------- */
    function say(p, text) {
        if (p.bubble) {
            bubbleLayer.remove(p.bubble.sprite);
            p.bubble.sprite.material.map.dispose();
            p.bubble.sprite.material.dispose();
        }
        const sprite = textSprite(text, { size: 30, weight: 600, scale: 2.1, bg: 'rgba(244,236,217,0.96)', color: '#123028', border: 'rgba(217,132,103,0.9)', radius: 20 });
        sprite.position.set(p.pos.x, 1.55, p.pos.z);
        sprite.material.opacity = 0;
        bubbleLayer.add(sprite);
        p.bubble = { sprite, life: 0, ttl: 3.8 };
    }

    function updateBubbles(dt) {
        people.forEach((p) => {
            if (!p.bubble) return;
            const b = p.bubble;
            b.life += dt;
            const fadeIn = Math.min(1, b.life / 0.35);
            const fadeOut = Math.min(1, Math.max(0, (b.ttl - b.life) / 0.5));
            b.sprite.material.opacity = Math.min(fadeIn, fadeOut);
            b.sprite.position.set(p.pos.x, 1.5 + Math.min(0.12, b.life * 0.4), p.pos.z);
            if (b.life > b.ttl) {
                bubbleLayer.remove(b.sprite);
                b.sprite.material.map.dispose();
                b.sprite.material.dispose();
                p.bubble = null;
            }
        });
    }

    /* ---------- جدولة الحركة والكلام ---------- */
    let nextWalk = 5;
    let nextTalk = 2.5;
    let nextChat = 4;

    function startWalk() {
        const seated = people.filter((p) => p.seated && p.mode === 'work');
        if (!seated.length) return;
        const p = seated[Math.floor(Math.random() * seated.length)];
        const startIdx = Math.floor(Math.random() * ROUTE.length);
        const route = [];
        for (let i = 1; i <= 3; i += 1) route.push(ROUTE[(startIdx + i) % ROUTE.length]);
        route.push({ x: p.home.x, z: p.home.z });
        p.route = route;
        p.wp = 0;
        p.mode = 'walk';
    }

    function startTalk() {
        const byDept = {};
        people.forEach((p) => {
            if (!p.seated || p.mode !== 'work' || !p.member) return;
            byDept[p.member.deptId] = byDept[p.member.deptId] || [];
            byDept[p.member.deptId].push(p);
        });
        const pairs = Object.values(byDept).filter((list) => list.length >= 2);
        if (!pairs.length) return;
        const list = pairs[Math.floor(Math.random() * pairs.length)];
        const a = list[0];
        const b = list[1];
        const dur = 7 + Math.random() * 3;
        a.mode = 'talk';
        b.mode = 'talk';
        a.talkUntil = dur;
        b.talkUntil = dur;
        const rightward = b.pos.x > a.pos.x;
        a.talkYaw = rightward ? 0.18 : -0.18;
        b.talkYaw = rightward ? -0.18 : 0.18;
        say(a, TALK_LINES[Math.floor(Math.random() * TALK_LINES.length)]);
        setTimeout(() => {
            if (b.mode === 'talk') say(b, TALK_LINES[Math.floor(Math.random() * TALK_LINES.length)]);
        }, 2000);
    }

    function startChat() {
        const candidates = people.filter((p) => p.mode === 'work');
        if (!candidates.length) return;
        const p = candidates[Math.floor(Math.random() * candidates.length)];
        say(p, TALK_LINES[Math.floor(Math.random() * TALK_LINES.length)]);
        p.headKick = 1;
    }

    /* ---------- حركة ---------- */
    function updatePerson(p, t, dt) {
        const k = 1 - Math.exp(-dt * 7);
        const rig = p.rig;
        const standing = p.mode === 'walk';
        const tgt = standing ? POSE_STAND : POSE_SEATED;
        const cur = p.cur;
        ['hipY', 'hipX', 'kneeX', 'shX', 'elX'].forEach((key) => {
            cur[key] += (tgt[key] - cur[key]) * k;
        });

        let legSwing = 0;
        let kneeSwing = 0;
        let armSwing = 0;
        let bob = Math.sin(t * 1.7 + p.phase) * 0.006;

        if (p.mode === 'walk') {
            p.walkPhase += dt * 7.4;
            legSwing = Math.sin(p.walkPhase) * 0.5;
            kneeSwing = Math.max(0, -Math.cos(p.walkPhase)) * 0.45;
            armSwing = -Math.sin(p.walkPhase) * 0.42;
            bob = Math.abs(Math.sin(p.walkPhase)) * 0.035;
        }

        rig.hips.position.y = cur.hipY + bob;
        rig.legL.hip.rotation.x = cur.hipX + legSwing;
        rig.legR.hip.rotation.x = cur.hipX - legSwing;
        rig.legL.knee.rotation.x = cur.kneeX + kneeSwing;
        rig.legR.knee.rotation.x = cur.kneeX + Math.max(0, Math.cos(p.walkPhase)) * (p.mode === 'walk' ? 0.45 : 0);

        let armLX = cur.shX;
        let armRX = cur.shX;
        let elLX = cur.elX;
        let elRX = cur.elX;

        if (p.mode === 'work') {
            const type = Math.sin(t * 6.2 + p.phase) * 0.1;
            armLX += type;
            armRX -= type * 0.7;
            elLX += Math.abs(type) * 0.6;
        } else if (p.mode === 'talk') {
            const g = Math.sin(t * 2.7 + p.phase);
            armRX += -0.5 - g * 0.22;
            elRX += 0.95 + g * 0.35;
            armLX += -0.15 + g * 0.08;
        } else if (p.mode === 'walk') {
            armLX += armSwing;
            armRX -= armSwing;
            elLX += 0.25;
            elRX += 0.25;
        }

        rig.armL.shoulder.rotation.x = armLX;
        rig.armR.shoulder.rotation.x = armRX;
        rig.armL.shoulder.rotation.z = 0.16;
        rig.armR.shoulder.rotation.z = -0.16;
        rig.armL.elbow.rotation.x = elLX;
        rig.armR.elbow.rotation.x = elRX;

        let headYaw = Math.sin(t * 0.6 + p.phase) * 0.24;
        let headPitch = Math.sin(t * 0.9 + p.phase) * 0.06;
        if (p.mode === 'talk') {
            headYaw = p.talkYaw;
            headPitch = Math.sin(t * 2.4) * 0.05;
        } else if (p.mode === 'walk') {
            headYaw = Math.sin(t * 1.1 + p.phase) * 0.12;
        }
        rig.headPivot.rotation.y += (headYaw - rig.headPivot.rotation.y) * k;
        rig.headPivot.rotation.x += (headPitch - rig.headPivot.rotation.x) * k;

        if (p.mode === 'talk') {
            rig.mouth.scale.y = 1 + Math.abs(Math.sin(t * 9)) * 2.2;
            rig.mouth.scale.x = 1 + Math.abs(Math.sin(t * 6)) * 0.5;
        } else {
            rig.mouth.scale.set(1, 1, 1);
        }

        if (p.mode === 'talk') {
            p.talkUntil -= dt;
            if (p.talkUntil <= 0) {
                p.mode = 'work';
                p.talkYaw = 0;
            }
        }

        if (p.mode === 'walk') {
            const wp = p.route[p.wp];
            if (!wp) {
                p.mode = 'work';
            } else {
                const dx = wp.x - p.pos.x;
                const dz = wp.z - p.pos.z;
                const dist = Math.hypot(dx, dz);
                if (dist < 0.1) {
                    p.wp += 1;
                    if (p.wp >= p.route.length) {
                        p.mode = 'work';
                        p.pos.set(p.home.x, 0, p.home.z);
                        p.yaw = p.homeYaw;
                        rig.root.position.set(p.pos.x, 0, p.pos.z);
                        rig.root.rotation.y = p.yaw;
                    }
                } else {
                    const step = Math.min(1.2 * dt, dist);
                    p.pos.x += (dx / dist) * step;
                    p.pos.z += (dz / dist) * step;
                    p.yaw += angleDelta(p.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 6);
                    rig.root.position.set(p.pos.x, 0, p.pos.z);
                    rig.root.rotation.y = p.yaw;
                }
            }
        }

        const sel = p.member && p.member.id === selectedMemberId;
        p.ring.visible = sel;
        if (sel) {
            const pulse = 1 + Math.sin(t * 3) * 0.06;
            p.ring.scale.setScalar(pulse);
        }
    }

    function tick(dt) {
        nextWalk -= dt;
        if (nextWalk <= 0) {
            startWalk();
            nextWalk = 13 + Math.random() * 9;
        }
        nextTalk -= dt;
        if (nextTalk <= 0) {
            startTalk();
            nextTalk = 8 + Math.random() * 6;
        }
        nextChat -= dt;
        if (nextChat <= 0) {
            startChat();
            nextChat = 5 + Math.random() * 5;
        }
    }

    /* ---------- تفاعل ---------- */
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let dragging = false;
    let dragMoved = false;
    let lastX = 0;
    let lastY = 0;

    function setPointer(event) {
        const rect = canvas.getBoundingClientRect();
        pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
    }

    function pick(event) {
        setPointer(event);
        const hits = raycaster.intersectObjects(clickable, false);
        for (const hit of hits) {
            const memberId = hit.object.userData.memberId;
            if (memberId) {
                window.dispatchEvent(new CustomEvent('office:member', { detail: memberId }));
                return;
            }
            const deptId = hit.object.userData.deptId;
            if (deptId) {
                window.dispatchEvent(new CustomEvent('office:dept', { detail: deptId }));
                return;
            }
        }
    }

    canvas.addEventListener('pointerdown', (event) => {
        dragging = true;
        dragMoved = false;
        lastX = event.clientX;
        lastY = event.clientY;
        if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', (event) => {
        if (!dragging) {
            setPointer(event);
            const hit = raycaster.intersectObjects(clickable, false)[0];
            canvas.style.cursor = hit ? 'pointer' : 'grab';
            return;
        }
        const dx = event.clientX - lastX;
        const dy = event.clientY - lastY;
        if (Math.abs(dx) + Math.abs(dy) > 3) dragMoved = true;
        camGoal.theta -= dx * 0.0062;
        camGoal.phi = Math.min(1.34, Math.max(0.4, camGoal.phi - dy * 0.005));
        lastX = event.clientX;
        lastY = event.clientY;
    });
    canvas.addEventListener('pointerup', (event) => {
        dragging = false;
        if (!dragMoved) pick(event);
    });
    canvas.addEventListener('pointerleave', () => {
        dragging = false;
    });
    canvas.addEventListener(
        'wheel',
        (event) => {
            event.preventDefault();
            camGoal.radius = Math.min(34, Math.max(9, camGoal.radius + event.deltaY * 0.012));
        },
        { passive: false },
    );

    document.querySelectorAll('[data-cam]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const act = btn.dataset.cam;
            if (act === 'left') camGoal.theta += 0.42;
            if (act === 'right') camGoal.theta -= 0.42;
            if (act === 'zoom-in') camGoal.radius = Math.max(9, camGoal.radius - 3);
            if (act === 'zoom-out') camGoal.radius = Math.min(34, camGoal.radius + 3);
            if (act === 'reset') {
                camGoal.theta = 0.04;
                camGoal.phi = 0.96;
                camGoal.radius = 12.6;
                camGoal.target.set(0, 0.85, 0.7);
            }
        });
    });

    /* ---------- تشغيل ---------- */
    if (dbg.has('r')) camGoal.radius = cam.radius = parseFloat(dbg.get('r'));
    if (dbg.has('th')) camGoal.theta = cam.theta = parseFloat(dbg.get('th'));
    if (dbg.has('ph')) camGoal.phi = cam.phi = parseFloat(dbg.get('ph'));
    if (dbg.has('tx')) camGoal.target.x = cam.target.x = parseFloat(dbg.get('tx'));
    if (dbg.has('tz')) camGoal.target.z = cam.target.z = parseFloat(dbg.get('tz'));

    function resize() {
        const w = canvas.clientWidth || canvas.parentElement.clientWidth || 0;
        const h = canvas.clientHeight || canvas.parentElement.clientHeight || 0;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        fitScale = camera.aspect < 1.3 ? Math.min(2.2, 1.3 / Math.max(camera.aspect, 0.42)) : 1;
    }

    const clock = new THREE.Clock();
    function animate() {
        requestAnimationFrame(animate);
        const dt = Math.min(clock.getDelta(), 0.05);
        const t = clock.elapsedTime;
        placeCamera();
        tick(dt);
        for (let i = 0; i < people.length; i += 1) updatePerson(people[i], t, dt);
        updateBubbles(dt);
        renderer.render(scene, camera);
    }

    function rebuild() {
        buildZones();
        buildPeople();
    }

    buildZones();
    buildPeople();
    placeCamera();
    resize();
    animate();

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
            buildZones();
            buildPeople();
        });
    }

    return {
        rebuild,
        resize,
        debug: () => ({ people: people.length, bubbles: bubbleLayer.children.length, modes: people.map((p) => p.mode) }),
        select(memberId) {
            selectedMemberId = memberId || '';
            selectedDeptId = '';
        },
        selectDept(deptId) {
            selectedDeptId = deptId || '';
            selectedMemberId = '';
        },
        focus(memberId) {
            const p = people.find((x) => x.member && x.member.id === memberId);
            if (!p) return;
            camGoal.target.set(p.pos.x, 1.0, p.pos.z);
            camGoal.radius = 7.4;
            setTimeout(() => {
                camGoal.target.set(0, 0.85, 0.7);
                camGoal.radius = 12.6;
            }, 3200);
        },
    };
}
