import * as THREE from 'three';
import { SHOPS } from '../data/shopsData.js';
import { buildStylizedWizard } from './characterBuilder.js';
import {
  createCobbleTexture,
  createBrickTexture,
  createSignTexture,
  createWindowTexture
} from './textures.js';

export function buildDiagonAlley(scene) {
  const colliders = [];       // { minX, maxX, minZ, maxZ, tag? }
  const interactables = [];   // Three.js Object3D with userData.interactType
  const levitables = [];      // Street props that float on Wingardium Leviosa
  const animatedObjects = []; // { mesh, update(t, dt) }
  const shopDoorPoints = {};  // shopId -> { x, z, lookAt }

  // === 1. 地面与鹅卵石街道 ===
  const baseGround = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 180),
    new THREE.MeshStandardMaterial({ color: 0x1a1715, roughness: 0.95 })
  );
  baseGround.rotation.x = -Math.PI / 2;
  baseGround.position.set(8, -0.02, -4);
  scene.add(baseGround);

  const cobbleLight = createCobbleTexture(false);
  const cobbleDark = createCobbleTexture(true);

  function addRoad(x, z, w, d, dark = false) {
    const tex = (dark ? cobbleDark : cobbleLight).clone();
    tex.needsUpdate = true;
    tex.repeat.set(Math.max(1, w / 4), Math.max(1, d / 4));
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88, metalness: 0.08 })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.01, z);
    scene.add(mesh);
  }

  // 破釜酒吧天井 + 北侧主街
  addRoad(0, 44, 12, 16, false);
  addRoad(0, -4, 12, 86, false);
  // 古灵阁中心广场
  addRoad(0, -49, 32, 16, false);
  // 古灵阁右转通道 -> 南侧街区
  addRoad(18, -45, 36, 10, false);
  addRoad(34, -12, 12, 68, false);
  // 南侧回环通道 -> 破釜酒吧前
  addRoad(17, 29, 38, 10, false);
  // 翻倒巷（左转暗道 + 幽暗南北巷）
  addRoad(-16, -44, 24, 9, true);
  addRoad(-20, -10, 9.5, 72, true);
  addRoad(-12, 27, 22, 8, true);

  // === 2. 破釜酒吧后院“上三横二”可开启魔法砖墙 ===
  const brickWallState = {
    isOpen: false,
    progress: 0,
    bricks: [],
    collider: { minX: -6, maxX: 6, minZ: 37.2, maxZ: 39.2, tag: 'brick_wall' }
  };
  colliders.push(brickWallState.collider);

  const brickWallGroup = new THREE.Group();
  brickWallGroup.position.set(0, 0, 38.2);
  const brickMat = new THREE.MeshStandardMaterial({
    map: createBrickTexture(0x6e3727),
    roughness: 0.85
  });
  const glowBrickMat = new THREE.MeshStandardMaterial({
    color: 0xffc857,
    emissive: 0xff9f1c,
    emissiveIntensity: 0.9,
    roughness: 0.4
  });

  // 构成可分开拱门的 7x5 砖块矩阵
  for (let row = 0; row < 5; row++) {
    for (let col = -3; col <= 3; col++) {
      const isTrigger = row === 2 && col === 1;
      const bw = 1.65;
      const bh = 1.05;
      const bMesh = new THREE.Mesh(
        new THREE.BoxGeometry(bw - 0.05, bh - 0.05, 0.9),
        isTrigger ? glowBrickMat : brickMat
      );
      const bx = col * bw;
      const by = 0.55 + row * bh;
      bMesh.position.set(bx, by, 0);
      bMesh.userData = {
        interactType: 'brick_wall',
        label: '🧱 敲击“上三横二”魔法墙砖，开启对角巷！',
        baseX: bx,
        baseY: by,
        side: col < 0 ? -1 : 1,
        distFromCenter: Math.abs(col) + row * 0.25
      };
      brickWallGroup.add(bMesh);
      brickWallState.bricks.push(bMesh);
      interactables.push(bMesh);
    }
  }
  // 垃圾桶（标志性参考物）
  const bin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.36, 1.0, 12),
    new THREE.MeshStandardMaterial({ color: 0x4b5563, metalness: 0.6, roughness: 0.5 })
  );
  bin.position.set(3.2, 0.5, 1.3);
  brickWallGroup.add(bin);

  // 砖墙上方烫金指引牌（开门后自动隐藏）
  const wallHint = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 1.15, 0.16),
    new THREE.MeshBasicMaterial({ map: createSignTexture('破釜酒吧后院砖墙', '点击发光砖块：上三横二开启对角巷', '#24180e', '#fde047') })
  );
  wallHint.position.set(0, 5.7, 0.55);
  brickWallGroup.add(wallHint);
  brickWallState.wallHint = wallHint;
  scene.add(brickWallGroup);

  // 翻倒巷入口石拱门牌
  addKnockturnArch(scene, -13.5, -44, Math.PI / 2);
  addKnockturnArch(scene, -9.5, 27, Math.PI / 2);

  // === 3. 构建 20 座核心可交互店铺 ===
  SHOPS.forEach(shop => {
    const group = createShopBuilding(shop, animatedObjects, levitables);
    group.position.set(shop.pos.x, 0, shop.pos.z);
    group.rotation.y = shop.facing;
    scene.add(group);

    // 碰撞盒（按旋转后近似包围盒）
    const rot = Math.abs(Math.sin(shop.facing)) > 0.5;
    const hw = (rot ? shop.depth : shop.width) * 0.5 + 0.3;
    const hd = (rot ? shop.width : shop.depth) * 0.5 + 0.3;
    colliders.push({
      minX: shop.pos.x - hw,
      maxX: shop.pos.x + hw,
      minZ: shop.pos.z - hd,
      maxZ: shop.pos.z + hd,
      tag: shop.id
    });

    // 记录门口互动点
    const doorX = shop.pos.x + shop.doorOffset.x;
    const doorZ = shop.pos.z + shop.doorOffset.z;
    shopDoorPoints[shop.id] = { x: doorX, z: doorZ, shop };

    // 门口可交互隐形大热区 + 3D 店主门前迎接模型
    const triggerBox = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 3.2, 1.6),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    triggerBox.position.set(doorX, 1.6, doorZ);
    triggerBox.userData = {
      interactType: 'shop',
      shopId: shop.id,
      label: `🚪 进入【${shop.name}】与 ${shop.owner.name} 交流`
    };
    scene.add(triggerBox);
    interactables.push(triggerBox);

    // 在店门口放置风格化 3D 店主（让街道更有生机，一眼能看到老板！）
    const keeper = createShopkeeperMesh(shop);
    const offsetForward = 0.85;
    keeper.position.set(
      doorX + Math.sin(shop.facing) * offsetForward * 0.5,
      0,
      doorZ + Math.cos(shop.facing) * offsetForward * 0.5
    );
    keeper.rotation.y = shop.facing;
    keeper.traverse(c => {
      if (c.isMesh) {
        c.userData = {
          interactType: 'shop',
          shopId: shop.id,
          label: `💬 与 ${shop.owner.name}（${shop.name}）交谈`
        };
        interactables.push(c);
      }
    });
    scene.add(keeper);
    animatedObjects.push({
      mesh: keeper,
      update: t => {
        keeper.position.y = Math.sin(t * 2.1 + shop.pos.z) * 0.03;
      }
    });
  });

  // === 4. 补足背景装饰楼房（营造被歪斜魔法建筑包围的沉浸感） ===
  const fillerBuildings = [
    // 翻倒巷阴暗木屋
    { x: -28, z: -30, rot: Math.PI / 2, w: 8, h: 10, d: 7, c: 0x1c2220, g: 0x22c55e, title: '缩头干尸店' },
    { x: -28, z: 2, rot: Math.PI / 2, w: 8, h: 9.5, d: 7, c: 0x1f1c24, g: 0x4ade80, title: '毒蜡烛铺' },
    { x: -28, z: 16, rot: Math.PI / 2, w: 8, h: 9, d: 7, c: 0x181f1d, g: 0x2dd4bf, title: '白飞龙酒吧' },
    // 南侧入口出版社与咖啡屋（丰富 31 份维基彩蛋）
    { x: 17, z: -53, rot: 0, w: 9, h: 10, d: 7, c: 0x4b3832, g: 0xffcc70, title: '默默然图书 18a' },
    { x: 29, z: -53, rot: 0, w: 9, h: 9.5, d: 7, c: 0x3b4d5e, g: 0xfde68a, title: '惠滋·哈德 129b' },
    { x: 18, z: 37, rot: Math.PI, w: 9, h: 9, d: 7, c: 0x5c4033, g: 0xffb347, title: '对角巷咖啡屋' },
    { x: 28, z: 37, rot: Math.PI, w: 8, h: 9.5, d: 7, c: 0x3f2e3e, g: 0xd8b4fe, title: '恐怖之旅 59号' },
    // 天井两侧围墙
    { x: -8.5, z: 46, rot: Math.PI / 2, w: 14, h: 6.5, d: 3, c: 0x3d2b24, g: 0xffa63b, title: '' },
    { x: 8.5, z: 46, rot: -Math.PI / 2, w: 14, h: 6.5, d: 3, c: 0x3d2b24, g: 0xffa63b, title: '' }
  ];

  fillerBuildings.forEach(fb => {
    const grp = createFillerBuilding(fb);
    grp.position.set(fb.x, 0, fb.z);
    grp.rotation.y = fb.rot;
    scene.add(grp);
    const rot = Math.abs(Math.sin(fb.rot)) > 0.5;
    const hw = (rot ? fb.d : fb.w) * 0.5 + 0.3;
    const hd = (rot ? fb.w : fb.d) * 0.5 + 0.3;
    colliders.push({
      minX: fb.x - hw, maxX: fb.x + hw,
      minZ: fb.z - hd, maxZ: fb.z + hd
    });
  });

  // === 5. 维多利亚煤气街灯 & 翻倒巷幽绿鬼火灯 ===
  const lampPositions = [
    [-5.2, 31, false], [5.2, 20, false], [-5.2, 6, false], [5.2, -9, false],
    [-5.2, -23, false], [5.2, -37, false], [-8, -48, false], [8, -48, false],
    [29, -37, false], [39, -22, false], [29, -6, false], [39, 10, false],
    [26, 26, false], [12, 27, false],
    [-22.5, -36, true], [-22.5, -20, true], [-22.5, -4, true], [-22.5, 14, true]
  ];
  lampPositions.forEach(([lx, lz, isDark], i) => {
    const lamp = createStreetLamp(isDark, i % 2 === 0);
    lamp.position.set(lx, 0, lz);
    scene.add(lamp);
  });

  // === 5.5 街道高空魔法彩灯串（北侧与南侧横跨屋檐，极具集市烟火气） ===
  const garlandZs = [26, 14, 2, -10, -22, -34];
  garlandZs.forEach((gz, idx) => {
    addLanternGarland(scene, -5.6, 5.6, 6.8 + (idx % 2) * 0.7, gz, false);
  });
  [-32, -18, -4, 10].forEach((gz, idx) => {
    addLanternGarland(scene, 28.5, 39.5, 6.8 + (idx % 2) * 0.6, gz, gz === 10);
  });

  // === 6. 街头可悬浮道具（供 Wingardium Leviosa 施法互动） ===
  const barrelPositions = [
    [-4.8, 22], [4.8, 17], [-4.8, -9], [4.8, -22], [29.6, -22], [38.2, -7]
  ];
  barrelPositions.forEach(([bx, bz]) => {
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.38, 0.95, 12),
      new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.85 })
    );
    barrel.position.set(bx, 0.48, bz);
    barrel.userData = { baseY: 0.48, floatTimer: 0 };
    scene.add(barrel);
    levitables.push(barrel);
  });

  // === 7. 世界边界围栏（防止走出地图） ===
  const worldBounds = { minX: -24.5, maxX: 39.5, minZ: -54, maxZ: 50 };

  return {
    colliders,
    interactables,
    levitables,
    animatedObjects,
    shopDoorPoints,
    brickWallState,
    worldBounds,
    openBrickWall() {
      if (brickWallState.isOpen) return false;
      brickWallState.isOpen = true;
      if (brickWallState.wallHint) brickWallState.wallHint.visible = false;
      // 移除砖墙碰撞阻挡
      const idx = colliders.indexOf(brickWallState.collider);
      if (idx !== -1) colliders.splice(idx, 1);
      return true;
    },
    update(t, dt) {
      // 砖墙旋转收缩展开动画
      if (brickWallState.isOpen && brickWallState.progress < 1) {
        brickWallState.progress = Math.min(1, brickWallState.progress + dt * 0.65);
        const p = brickWallState.progress;
        brickWallState.bricks.forEach(b => {
          const { baseX, baseY, side, distFromCenter } = b.userData;
          // 中央形成 6 米宽拱门，砖块向两侧平滑收拢缩放
          const openAmt = Math.max(0, Math.min(1, p * 1.4 - distFromCenter * 0.08));
          const ease = 1 - Math.pow(1 - openAmt, 3);
          if (Math.abs(baseX) < 3.6 && baseY < 4.5) {
            b.position.x = baseX + side * ease * 3.8;
            b.rotation.y = side * ease * Math.PI * 0.5;
            b.scale.setScalar(Math.max(0.01, 1 - ease * 0.85));
            if (ease > 0.95) b.visible = false;
          }
        });
      }

      // 悬浮道具动画
      levitables.forEach(m => {
        if (m.userData.floatTimer > 0) {
          m.userData.floatTimer -= dt;
          const phase = m.userData.floatTimer;
          m.position.y = m.userData.baseY + 2.1 + Math.sin(t * 4) * 0.25;
          m.rotation.y += dt * 1.6;
          m.rotation.z = Math.sin(t * 3) * 0.2;
          if (phase <= 0) {
            m.position.y = m.userData.baseY;
            m.rotation.set(0, 0, 0);
          }
        }
      });

      animatedObjects.forEach(a => a.update(t, dt));
    }
  };
}

function createShopBuilding(shop, animatedObjects, levitables) {
  const grp = new THREE.Group();

  // 特殊地标：古灵阁雪白大理石银行
  if (shop.propType === 'gringotts') {
    const marbleMat = new THREE.MeshStandardMaterial({ color: 0xefede8, roughness: 0.55, metalness: 0.08 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.3, metalness: 0.85 });

    // 主体大楼
    const body = new THREE.Mesh(new THREE.BoxGeometry(shop.width, shop.height, shop.depth), marbleMat);
    body.position.y = shop.height / 2;
    grp.add(body);

    // 三角山花屋顶
    const pediment = new THREE.Mesh(new THREE.ConeGeometry(12.2, 4.5, 4), marbleMat);
    pediment.rotation.y = Math.PI / 4;
    pediment.position.set(0, shop.height + 2.2, 0);
    grp.add(pediment);

    // 标志性 6 根略微倾斜的雪白大理石巨柱
    for (let i = -2.5; i <= 2.5; i += 1) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 13.5, 14), marbleMat);
      col.position.set(i * 2.9, 7.2, shop.depth / 2 + 0.9);
      col.rotation.z = (i < 0 ? 1 : -1) * 0.035;
      grp.add(col);
    }

    // 宽阔台阶
    for (let s = 0; s < 3; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(15 - s * 1.2, 0.35, 3.2 - s * 0.7), marbleMat);
      step.position.set(0, 0.18 + s * 0.32, shop.depth / 2 + 1.8 - s * 0.35);
      grp.add(step);
    }

    // 青铜大门
    const door = new THREE.Mesh(new THREE.BoxGeometry(3.8, 5.4, 0.4), goldMat);
    door.position.set(0, 3.4, shop.depth / 2 + 0.1);
    grp.add(door);

    // 招牌
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 2.2, 0.3),
      new THREE.MeshBasicMaterial({ map: createSignTexture('古灵阁巫师银行', 'GRINGOTTS WIZARDING BANK', '#2c2214', '#f5d27a') })
    );
    sign.position.set(0, 14.6, shop.depth / 2 + 0.7);
    grp.add(sign);

    const bankLight = new THREE.PointLight(0xfff1c9, 3.0, 26);
    bankLight.position.set(0, 9.5, shop.depth / 2 + 4);
    grp.add(bankLight);

    return grp;
  }

  // 普通与特色歪斜魔法建筑
  const wallMat = new THREE.MeshStandardMaterial({
    map: createBrickTexture(shop.wallColor),
    roughness: 0.85
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: shop.trimColor, roughness: 0.7 });
  const roofMat = new THREE.MeshStandardMaterial({ color: shop.roofColor, roughness: 0.9 });
  const winMat = new THREE.MeshBasicMaterial({ map: createWindowTexture(shop.glowColor) });

  // 底层
  const groundH = 4.2;
  const lower = new THREE.Mesh(new THREE.BoxGeometry(shop.width, groundH, shop.depth), wallMat);
  lower.position.y = groundH / 2;
  grp.add(lower);

  // 外挑歪斜的二/三层（对角巷灵魂轮廓）
  const upperH = shop.height - groundH;
  const upper = new THREE.Mesh(
    new THREE.BoxGeometry(shop.width + 0.7, upperH, shop.depth + 0.65),
    wallMat
  );
  upper.position.set(0, groundH + upperH / 2, 0.25);
  upper.rotation.z = shop.tilt || 0.03;
  grp.add(upper);

  // 尖斜屋顶 + 烟囱
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(Math.max(shop.width, shop.depth) * 0.76, 3.2, 4),
    roofMat
  );
  roof.rotation.y = Math.PI / 4;
  roof.rotation.z = (shop.tilt || 0.03) * 1.2;
  roof.position.set(0, shop.height + 1.5, 0.25);
  grp.add(roof);

  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.2, 0.9), trimMat);
  chimney.position.set(shop.width * 0.28, shop.height + 2.0, -0.8);
  grp.add(chimney);

  // 门框与木门
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.95, 0.25), trimMat);
  door.position.set(-shop.width * 0.22, 1.5, shop.depth / 2 + 0.05);
  grp.add(door);

  // 发光橱窗（底层大凸窗 + 条纹遮阳棚 + 二层窗）
  const bayWin = new THREE.Mesh(new THREE.BoxGeometry(2.9, 2.2, 0.35), winMat);
  bayWin.position.set(shop.width * 0.16, 1.85, shop.depth / 2 + 0.12);
  grp.add(bayWin);

  // 维多利亚店铺斜顶遮阳棚
  if (shop.district !== 'knockturn') {
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(3.3, 0.16, 1.15),
      new THREE.MeshStandardMaterial({ color: shop.trimColor, roughness: 0.7 })
    );
    awning.position.set(shop.width * 0.16, 3.12, shop.depth / 2 + 0.55);
    awning.rotation.x = 0.28;
    grp.add(awning);
  }

  // 伸出街面的铁艺吊挂招牌（沿街纵深看去层次感极强！）
  const bracket = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.08, 1.45),
    new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.8, roughness: 0.4 })
  );
  bracket.position.set(-shop.width * 0.42, 3.65, shop.depth / 2 + 0.7);
  const hangSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.85, 1.15),
    new THREE.MeshBasicMaterial({ map: createSignTexture(shop.name.slice(0, 6), '', '#1c140d', '#f5d27a') })
  );
  hangSign.position.set(-shop.width * 0.42, 3.15, shop.depth / 2 + 1.05);
  grp.add(bracket, hangSign);

  // 门口暖光壁灯
  const porchGlobe = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 8, 8),
    new THREE.MeshBasicMaterial({ color: shop.glowColor })
  );
  porchGlobe.position.set(-shop.width * 0.22, 3.25, shop.depth / 2 + 0.32);
  grp.add(porchGlobe);

  [-1.8, 1.8].forEach(wx => {
    const upWin = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.9, 0.2), winMat);
    upWin.position.set(wx, groundH + upperH * 0.45, shop.depth / 2 + 0.6);
    grp.add(upWin);
  });

  // 清晰烫金招牌
  const signBg = shop.propType === 'weasley' ? '#701a75' : (shop.district === 'knockturn' ? '#0d1a15' : '#1f150c');
  const signFg = shop.propType === 'weasley' ? '#fde047' : (shop.district === 'knockturn' ? '#34d399' : '#f5d27a');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(Math.min(shop.width - 0.6, 7.6), 1.45, 0.22),
    new THREE.MeshBasicMaterial({ map: createSignTexture(shop.name, shop.address, signBg, signFg) })
  );
  sign.position.set(0, 3.85, shop.depth / 2 + 0.42);
  grp.add(sign);

  // === 店铺专属 3D 标志性门前道具 ===
  if (shop.propType === 'cauldrons') {
    const potMat = new THREE.MeshStandardMaterial({ color: 0x222226, metalness: 0.8, roughness: 0.35 });
    [[1.4, 0.45], [2.4, 0.45], [1.9, 1.15]].forEach(([px, py]) => {
      const pot = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), potMat);
      pot.position.set(px, py, shop.depth / 2 + 1.0);
      pot.userData = { baseY: py, floatTimer: 0 };
      grp.add(pot);
      levitables.push(pot);
    });
  } else if (shop.propType === 'icecream') {
    // 彩色遮阳伞与露天圆桌
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.5, 8), trimMat);
    pole.position.set(2.2, 1.25, shop.depth / 2 + 1.6);
    grp.add(pole);
    const umbrella = new THREE.Mesh(
      new THREE.ConeGeometry(1.5, 0.65, 8),
      new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.6 })
    );
    umbrella.position.set(2.2, 2.55, shop.depth / 2 + 1.6);
    grp.add(umbrella);
    const table = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.08, 12), trimMat);
    table.position.set(2.2, 0.85, shop.depth / 2 + 1.6);
    grp.add(table);
  } else if (shop.propType === 'quidditch') {
    // 门前悬浮的光轮 2000 扫帚模型
    const broomGrp = new THREE.Group();
    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.06, 2.4, 8),
      new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.4 })
    );
    stick.rotation.z = Math.PI / 2 - 0.15;
    const bristles = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.8, 8),
      new THREE.MeshStandardMaterial({ color: 0xd4a34a, roughness: 0.8 })
    );
    bristles.rotation.z = -Math.PI / 2 - 0.15;
    bristles.position.set(1.25, -0.18, 0);
    broomGrp.add(stick, bristles);
    broomGrp.position.set(1.4, 2.2, shop.depth / 2 + 0.9);
    grp.add(broomGrp);
    animatedObjects.push({
      mesh: broomGrp,
      update: t => {
        broomGrp.position.y = 2.2 + Math.sin(t * 2.5) * 0.18;
        broomGrp.rotation.y = Math.sin(t * 1.2) * 0.25;
      }
    });
  } else if (shop.propType === 'weasley') {
    // 韦斯莱魔法把戏坊门楣上方巨大的“提帽机械人偶”雕塑！
    const statueGrp = new THREE.Group();
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(1.1, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0xfdba74, roughness: 0.5 })
    );
    const hat = new THREE.Mesh(
      new THREE.ConeGeometry(1.15, 2.2, 12),
      new THREE.MeshStandardMaterial({ color: 0xa21caf, emissive: 0x581c87, emissiveIntensity: 0.5 })
    );
    hat.position.y = 1.6;
    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.5, 1.4, 12),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0x7c2d12, emissiveIntensity: 0.4 })
    );
    collar.position.y = -1.3;
    statueGrp.add(head, hat, collar);
    statueGrp.position.set(0, 8.8, shop.depth / 2 + 1.2);
    grp.add(statueGrp);

    const neon = new THREE.PointLight(0xff4fd8, 3.2, 22);
    neon.position.set(0, 6.5, shop.depth / 2 + 3.5);
    grp.add(neon);

    animatedObjects.push({
      mesh: statueGrp,
      update: t => {
        hat.position.y = 1.6 + Math.abs(Math.sin(t * 1.8)) * 0.7;
        hat.rotation.z = Math.sin(t * 1.8) * 0.25;
      }
    });
  } else if (shop.propType === 'borgin') {
    const greenLight = new THREE.PointLight(0x10b981, 2.8, 16);
    greenLight.position.set(0, 3.6, shop.depth / 2 + 2.2);
    grp.add(greenLight);
  }

  return grp;
}

function createShopkeeperMesh(shop) {
  const hatStyle = shop.id === 'borgin_burkes'
    ? 'hood'
    : (shop.id === 'twilfitt_tattings' || shop.id === 'daily_prophet' || shop.id === 'gringotts'
        ? 'bowler'
        : (shop.id === 'florean_fortescue' || shop.id === 'weasleys_wheezes' ? 'none' : 'wizard'));

  const parts = buildStylizedWizard({
    robeColor: shop.owner.robeColor,
    scarfColor: shop.id === 'weasleys_wheezes' ? 0xf97316 : null,
    hatStyle,
    hatColor: shop.owner.robeColor,
    hairColor: shop.owner.hairColor,
    beard: shop.id === 'ollivanders' || shop.id === 'leaky_cauldron' || shop.id === 'apothecary',
    glasses: shop.id === 'ollivanders' || shop.id === 'flourish_blotts' || shop.id === 'magical_menagerie' || shop.id === 'wiseacres',
    prop: shop.id === 'ollivanders' ? 'wand' : (shop.id === 'flourish_blotts' ? 'book' : (shop.id === 'borgin_burkes' ? 'lantern' : 'none')),
    scale: shop.id === 'gringotts' ? 0.78 : 1.04
  });
  return parts.group;
}

function addLanternGarland(scene, x1, x2, y, z, colorful = false) {
  const grp = new THREE.Group();
  const span = x2 - x1;
  const bulbs = 7;
  const palette = colorful ? [0xff4fd8, 0xfde047, 0x38bdf8, 0xf97316] : [0xffd166, 0xffb347, 0xffe49e];

  for (let i = 0; i < bulbs; i++) {
    const frac = (i + 0.5) / bulbs;
    const bx = x1 + frac * span;
    const sag = Math.sin(frac * Math.PI) * 0.85;
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 8, 8),
      new THREE.MeshBasicMaterial({ color: palette[i % palette.length] })
    );
    bulb.position.set(bx, y - sag, z);
    grp.add(bulb);
  }
  scene.add(grp);
}

function createFillerBuilding(fb) {
  const grp = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ map: createBrickTexture(fb.c), roughness: 0.9 });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(fb.w, fb.h, fb.d), wallMat);
  mesh.position.y = fb.h / 2;
  mesh.rotation.z = (Math.random() - 0.5) * 0.06;
  grp.add(mesh);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(Math.max(fb.w, fb.d) * 0.72, 2.8, 4),
    new THREE.MeshStandardMaterial({ color: 0x1a1715, roughness: 0.95 })
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.y = fb.h + 1.3;
  grp.add(roof);

  if (fb.title) {
    const win = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 1.8, 0.2),
      new THREE.MeshBasicMaterial({ map: createWindowTexture(fb.g) })
    );
    win.position.set(0, 2.2, fb.d / 2 + 0.1);
    grp.add(win);

    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 1.1, 0.18),
      new THREE.MeshBasicMaterial({ map: createSignTexture(fb.title, '', '#181412', '#d4af37') })
    );
    sign.position.set(0, 4.1, fb.d / 2 + 0.2);
    grp.add(sign);
  }
  return grp;
}

function createStreetLamp(isDark, addLight) {
  const grp = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.75, roughness: 0.4 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 4.4, 8), poleMat);
  pole.position.y = 2.2;
  grp.add(pole);

  const glowColor = isDark ? 0x34d399 : 0xffc864;
  const globe = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.28, 1),
    new THREE.MeshBasicMaterial({ color: glowColor })
  );
  globe.position.y = 4.55;
  grp.add(globe);

  if (addLight) {
    const pt = new THREE.PointLight(glowColor, isDark ? 1.8 : 2.2, 18);
    pt.position.y = 4.5;
    grp.add(pt);
  }
  return grp;
}

function addKnockturnArch(scene, x, z, rotY) {
  const grp = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x1f2421, roughness: 0.95 });
  const leftP = new THREE.Mesh(new THREE.BoxGeometry(1.1, 5.2, 1.1), stoneMat);
  leftP.position.set(-3.4, 2.6, 0);
  const rightP = new THREE.Mesh(new THREE.BoxGeometry(1.1, 5.2, 1.1), stoneMat);
  rightP.position.set(3.4, 2.6, 0);
  const topB = new THREE.Mesh(new THREE.BoxGeometry(8.0, 1.2, 1.2), stoneMat);
  topB.position.set(0, 5.4, 0);
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 1.0, 0.25),
    new THREE.MeshBasicMaterial({ map: createSignTexture('翻倒巷', 'KNOCKTURN ALLEY', '#0a120e', '#34d399') })
  );
  sign.position.set(0, 5.4, 0.65);
  grp.add(leftP, rightP, topB, sign);
  grp.position.set(x, 0, z);
  grp.rotation.y = rotY;
  scene.add(grp);
}
