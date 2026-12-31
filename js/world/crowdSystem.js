import * as THREE from 'three';
import { CROWD_CHATTER } from '../data/momentsLore.js';
import { createSpeechSpriteTexture } from './textures.js';
import { buildStylizedWizard } from './characterBuilder.js';

const HOUSE_COLORS = [
  { name: '格兰芬多学生', robe: 0x261d22, scarf: 0x991b1b, trim: 0xeab308 },
  { name: '斯莱特林学生', robe: 0x1b2620, scarf: 0x166534, trim: 0xcbd5e1 },
  { name: '拉文克劳学生', robe: 0x1a2234, scarf: 0x1d4ed8, trim: 0xb45309 },
  { name: '赫奇帕奇学生', robe: 0x29251d, scarf: 0xd97706, trim: 0x1c1917 }
];

const WIZARD_PALETTES = [
  { name: '购物女巫', robe: 0x5b21b6, hat: 0x4c1d95 },
  { name: '魔法部职员', robe: 0x1e3a5f, hat: 0x0f172a },
  { name: '老巫师', robe: 0x7c2d12, hat: 0x431407 },
  { name: '傲罗巡逻员', robe: 0x3f1d2b, hat: 0x1f1218 },
  { name: '魁地奇球迷', robe: 0x9a3412, hat: 0xea580c },
  { name: '草药学女巫', robe: 0x14532d, hat: 0x052e16 }
];

// 街道巡游路径（环形多路线，确保全街熙熙攘攘）
const ROUTES = {
  northLoop: [
    new THREE.Vector3(-2.6, 0, 32),
    new THREE.Vector3(-2.6, 0, -42),
    new THREE.Vector3(2.8, 0, -45),
    new THREE.Vector3(2.8, 0, 32)
  ],
  grandLoop: [
    new THREE.Vector3(0, 0, 31),
    new THREE.Vector3(0, 0, -45),
    new THREE.Vector3(34, 0, -45),
    new THREE.Vector3(34, 0, 12),
    new THREE.Vector3(32, 0, 29),
    new THREE.Vector3(2, 0, 29)
  ],
  southLoop: [
    new THREE.Vector3(31.5, 0, -41),
    new THREE.Vector3(31.5, 0, 11),
    new THREE.Vector3(36.5, 0, 11),
    new THREE.Vector3(36.5, 0, -41)
  ],
  plazaStroll: [
    new THREE.Vector3(-7, 0, -46),
    new THREE.Vector3(7, 0, -46),
    new THREE.Vector3(9, 0, -51),
    new THREE.Vector3(-7, 0, -51)
  ],
  knockturnLoop: [
    new THREE.Vector3(-19.5, 0, -40),
    new THREE.Vector3(-19.5, 0, 22),
    new THREE.Vector3(-21.8, 0, 22),
    new THREE.Vector3(-21.8, 0, -40)
  ]
};

export function createCrowdSystem(scene, interactables) {
  const npcs = [];
  const flyingOwls = [];

  // 生成 44 位动态巡游路人 + 4 位定点场景食客/橱窗小巫师 = 48 位活络 NPC
  const specs = [
    // 20 位霍格沃茨学生
    ...Array.from({ length: 20 }, (_, i) => ({
      role: 'student',
      route: i < 8 ? ROUTES.northLoop : (i < 15 ? ROUTES.grandLoop : ROUTES.southLoop),
      palette: HOUSE_COLORS[i % HOUSE_COLORS.length],
      speed: 1.65 + Math.random() * 0.85,
      scale: 0.84 + Math.random() * 0.12
    })),
    // 18 位成年巫师/女巫/购物者
    ...Array.from({ length: 18 }, (_, i) => ({
      role: 'wizard',
      route: i < 7 ? ROUTES.northLoop : (i < 12 ? ROUTES.grandLoop : (i < 15 ? ROUTES.southLoop : ROUTES.plazaStroll)),
      palette: WIZARD_PALETTES[i % WIZARD_PALETTES.length],
      speed: 1.4 + Math.random() * 0.72,
      scale: 0.96 + Math.random() * 0.14
    })),
    // 6 位翻倒巷兜帽黑巫师
    ...Array.from({ length: 6 }, () => ({
      role: 'knockturn',
      route: ROUTES.knockturnLoop,
      palette: { name: '翻倒巷兜帽客', robe: 0x111816, hat: 0x090d0c },
      speed: 1.15 + Math.random() * 0.45,
      scale: 1.0 + Math.random() * 0.1
    }))
  ];

  specs.forEach((sp, idx) => {
    const npc = buildPasserby(sp, idx, interactables);
    // 初始均匀分散在路线上
    const wpIdx = idx % sp.route.length;
    const nextIdx = (wpIdx + 1) % sp.route.length;
    const frac = Math.random();
    npc.group.position.lerpVectors(sp.route[wpIdx], sp.route[nextIdx], frac);
    npc.group.position.x += (Math.random() - 0.5) * 1.4;
    npc.group.position.z += (Math.random() - 0.5) * 1.4;
    npc.waypointIdx = nextIdx;
    scene.add(npc.group);
    npcs.push(npc);
  });

  // 4 位定点场景角色（福洛林露天圣代食客 + 魁地奇/把戏坊橱窗围观小巫师）
  const stationarySpecs = [
    { role: 'student', palette: HOUSE_COLORS[0], x: 5.2, z: 13.8, yaw: -Math.PI * 0.6, scale: 0.88, customName: '吃圣代的格兰芬多新生' },
    { role: 'student', palette: HOUSE_COLORS[3], x: 4.9, z: 11.2, yaw: Math.PI * 0.4, scale: 0.86, customName: '聊天的赫奇帕奇同学' },
    { role: 'student', palette: HOUSE_COLORS[2], x: 5.0, z: -1.8, yaw: Math.PI / 2, scale: 0.85, customName: '盯着光轮2000的小巫师' },
    { role: 'student', palette: HOUSE_COLORS[1], x: 33.2, z: 13.2, yaw: 0, scale: 0.9, customName: '围观把戏坊的斯莱特林学生' }
  ];
  stationarySpecs.forEach((st, idx) => {
    const npc = buildPasserby({ role: st.role, route: null, palette: st.palette, speed: 0, scale: st.scale }, 100 + idx, interactables);
    npc.displayName = st.customName;
    npc.stationary = true;
    npc.group.position.set(st.x, 0, st.z);
    npc.group.rotation.y = st.yaw;
    scene.add(npc.group);
    npcs.push(npc);
  });

  // 生成 7 只高空盘旋送信猫头鹰（提升立体活度）
  for (let i = 0; i < 7; i++) {
    const owl = buildSkyOwl(i);
    scene.add(owl.group);
    flyingOwls.push(owl);
  }

  let activeBubbleNpc = null;
  let bubbleCooldown = 0;

  function showBubble(npc, text) {
    if (npc.bubbleSprite) {
      npc.group.remove(npc.bubbleSprite);
      npc.bubbleSprite.material.map.dispose();
      npc.bubbleSprite.material.dispose();
    }
    const tex = createSpeechSpriteTexture(text, npc.role === 'knockturn');
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.92, depthTest: true });
    const spr = new THREE.Sprite(mat);
    spr.scale.set(2.85, 0.72, 1);
    spr.position.set(0, 2.35, 0);
    npc.group.add(spr);
    npc.bubbleSprite = spr;
    npc.bubbleTimer = 3.8;
  }

  return {
    npcs,
    triggerCheer(originPos) {
      npcs.forEach(npc => {
        const dist = npc.group.position.distanceTo(originPos);
        if (dist < 24 && npc.role !== 'knockturn') {
          npc.cheerTimer = 4.5;
          npc.cheerTarget = originPos.clone();
          if (Math.random() < 0.45) {
            const line = CROWD_CHATTER.cheer[Math.floor(Math.random() * CROWD_CHATTER.cheer.length)];
            showBubble(npc, line);
          }
        }
      });
    },
    getNpcDialogue(npc, playerState) {
      let pool = CROWD_CHATTER[npc.role] || CROWD_CHATTER.wizard;
      if (npc.role !== 'knockturn') {
        if (playerState.equippedPet && Math.random() < 0.4) pool = CROWD_CHATTER.petReact;
        else if (playerState.equippedRobe === 'robe_twilfitt' && Math.random() < 0.4) pool = CROWD_CHATTER.nobleReact;
      }
      const line = pool[Math.floor(Math.random() * pool.length)];
      showBubble(npc, line);
      return { name: npc.displayName, role: npc.role, line, gifted: npc.gifted };
    },
    update(t, dt, playerPos, playerState) {
      bubbleCooldown -= dt;

      // 更新 34 位路人行走、停顿、欢呼与气泡
      npcs.forEach(npc => {
        if (npc.bubbleTimer > 0) {
          npc.bubbleTimer -= dt;
          if (npc.bubbleTimer <= 0 && npc.bubbleSprite) {
            npc.group.remove(npc.bubbleSprite);
            npc.bubbleSprite.material.map.dispose();
            npc.bubbleSprite.material.dispose();
            npc.bubbleSprite = null;
          }
        }

        // 欢呼演出状态
        if (npc.cheerTimer > 0) {
          npc.cheerTimer -= dt;
          if (npc.cheerTarget) {
            const dx = npc.cheerTarget.x - npc.group.position.x;
            const dz = npc.cheerTarget.z - npc.group.position.z;
            npc.group.rotation.y = Math.atan2(dx, dz);
          }
          npc.group.position.y = Math.abs(Math.sin(t * 7.5 + npc.seed)) * 0.22;
          npc.leftArm.rotation.x = -2.2 + Math.sin(t * 11) * 0.28;
          npc.rightArm.rotation.x = -2.2 - Math.sin(t * 11) * 0.28;
          npc.leftLeg.rotation.x *= 0.8;
          npc.rightLeg.rotation.x *= 0.8;
          return;
        }

        // 定点橱窗围观/茶座角色轻微呼吸摇摆
        if (npc.stationary || !npc.route) {
          npc.group.position.y = Math.sin(t * 2.0 + npc.seed) * 0.018;
          npc.headGrp.rotation.y = Math.sin(t * 0.9 + npc.seed) * 0.22;
          npc.leftArm.rotation.x = Math.sin(t * 1.4 + npc.seed) * 0.08;
          npc.rightArm.rotation.x = -0.25 + Math.cos(t * 1.6 + npc.seed) * 0.08;
          return;
        }

        // 橱窗驻足张望状态
        if (npc.pauseTimer > 0) {
          npc.pauseTimer -= dt;
          npc.group.position.y = 0;
          npc.headGrp.rotation.y = Math.sin(t * 1.2 + npc.seed) * 0.3;
          npc.leftArm.rotation.x *= 0.85;
          npc.rightArm.rotation.x *= 0.85;
          npc.leftLeg.rotation.x *= 0.85;
          npc.rightLeg.rotation.x *= 0.85;
          return;
        }

        const target = npc.route[npc.waypointIdx];
        let dx = target.x + npc.laneOffset - npc.group.position.x;
        let dz = target.z + npc.laneOffset * 0.5 - npc.group.position.z;
        const dist = Math.hypot(dx, dz);

        // 礼貌避让玩家（保持至少 2.1 米社交距离，绝不穿模贴脸！）
        const pdx = npc.group.position.x - playerPos.x;
        const pdz = npc.group.position.z - playerPos.z;
        const pDist = Math.hypot(pdx, pdz);
        if (pDist < 2.2 && pDist > 0.01) {
          const push = (2.2 - pDist) * 2.4;
          dx += (pdx / pDist) * push;
          dz += (pdz / pDist) * push;
        }

        if (dist < 1.1) {
          npc.waypointIdx = (npc.waypointIdx + 1) % npc.route.length;
          if (Math.random() < 0.25) npc.pauseTimer = 1.6 + Math.random() * 2.4;
        } else {
          const moveLen = Math.hypot(dx, dz) || 1;
          const step = npc.speed * dt;
          npc.group.position.x += (dx / moveLen) * step;
          npc.group.position.z += (dz / moveLen) * step;
          // 平滑转向
          const targetYaw = Math.atan2(dx, dz);
          let diff = targetYaw - npc.group.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          npc.group.rotation.y += diff * Math.min(1, dt * 6);

          // 自然双腿迈步 + 手臂反向轻摆 + 柔和重心起伏
          const stride = t * npc.speed * 3.8 + npc.seed;
          npc.group.position.y = Math.abs(Math.sin(stride)) * 0.045;
          npc.leftLeg.rotation.x = Math.sin(stride) * 0.42;
          npc.rightLeg.rotation.x = -Math.sin(stride) * 0.42;
          npc.leftArm.rotation.x = -Math.sin(stride) * 0.32;
          npc.rightArm.rotation.x = Math.sin(stride) * 0.32;
          npc.headGrp.rotation.y = Math.sin(t * 0.7 + npc.seed) * 0.1;
        }

        // 自动触发舒适距离内的生动环境气泡（3.5m ~ 9.5m，不贴脸）
        if (bubbleCooldown <= 0 && !npc.bubbleSprite) {
          const dPlayer = npc.group.position.distanceTo(playerPos);
          if (dPlayer < 9.5 && dPlayer > 3.5) {
            bubbleCooldown = 6.5;
            let pool = CROWD_CHATTER[npc.role] || CROWD_CHATTER.wizard;
            if (npc.role !== 'knockturn' && playerState.equippedPet && Math.random() < 0.35) {
              pool = CROWD_CHATTER.petReact;
            }
            const line = pool[Math.floor(Math.random() * pool.length)];
            showBubble(npc, line);
            activeBubbleNpc = npc;
          }
        }
      });

      // 更新高空盘旋猫头鹰
      flyingOwls.forEach(owl => {
        const ang = t * owl.speed + owl.phase;
        owl.group.position.x = owl.centerX + Math.cos(ang) * owl.radiusX;
        owl.group.position.z = owl.centerZ + Math.sin(ang) * owl.radiusZ;
        owl.group.position.y = owl.alt + Math.sin(t * 1.4 + owl.phase) * 0.7;
        owl.group.rotation.y = -ang;
        const flap = Math.sin(t * 7.5 + owl.phase) * 0.55;
        owl.leftWing.rotation.z = flap;
        owl.rightWing.rotation.z = -flap;
      });
    }
  };
}

function buildPasserby(spec, idx, interactables) {
  // 多样化帽饰与手持道具：学生自然露发配学院围巾，成年巫师混搭尖顶帽/礼帽/自然发型，翻倒巷兜帽
  let hatStyle = 'none';
  if (spec.role === 'knockturn') {
    hatStyle = 'hood';
  } else if (spec.role === 'wizard') {
    hatStyle = idx % 3 === 0 ? 'wizard' : (idx % 3 === 1 ? 'bowler' : 'none');
  } else if (spec.role === 'student') {
    hatStyle = idx % 5 === 0 ? 'wizard' : 'none';
  }

  let prop = 'none';
  if (spec.role === 'wizard') prop = idx % 3 === 0 ? 'bag' : (idx % 3 === 1 ? 'lantern' : 'none');
  else if (spec.role === 'student') prop = idx % 3 === 0 ? 'book' : (idx % 4 === 1 ? 'wand' : 'none');

  const parts = buildStylizedWizard({
    robeColor: spec.palette.robe,
    scarfColor: spec.palette.scarf || null,
    scarfStripe: spec.palette.trim || null,
    hatStyle,
    hatColor: spec.palette.hat || spec.palette.robe,
    glasses: spec.role === 'student' && idx % 4 === 0,
    beard: spec.role === 'wizard' && idx % 5 === 2,
    prop,
    scale: spec.scale
  });

  const npcObj = {
    id: `crowd_${idx}`,
    displayName: spec.palette.name,
    role: spec.role,
    route: spec.route,
    speed: spec.speed,
    laneOffset: (Math.random() - 0.5) * 2.2,
    waypointIdx: 0,
    pauseTimer: 0,
    cheerTimer: 0,
    cheerTarget: null,
    bubbleSprite: null,
    bubbleTimer: 0,
    gifted: false,
    seed: Math.random() * 100,
    group: parts.group,
    headGrp: parts.headGrp,
    leftArm: parts.leftArm,
    rightArm: parts.rightArm,
    leftLeg: parts.leftLeg,
    rightLeg: parts.rightLeg
  };

  parts.group.traverse(c => {
    if (c.isMesh) {
      c.userData = {
        interactType: 'crowd',
        npcRef: npcObj,
        label: `💬 与【${npcObj.displayName}】搭话`
      };
      interactables.push(c);
    }
  });

  return npcObj;
}

function buildSkyOwl(i) {
  const grp = new THREE.Group();
  const col = i % 2 === 0 ? 0xf8fafc : 0x92623a;
  const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.7 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 8), mat);
  body.scale.set(0.9, 0.8, 1.4);
  const leftWing = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.05, 0.3), mat);
  leftWing.position.set(-0.42, 0, 0);
  const rightWing = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.05, 0.3), mat);
  rightWing.position.set(0.42, 0, 0);
  grp.add(body, leftWing, rightWing);

  return {
    group: grp,
    leftWing,
    rightWing,
    centerX: i % 2 === 0 ? 4 : 18,
    centerZ: -12 + (i - 2) * 14,
    radiusX: 12 + i * 3.5,
    radiusZ: 22 + i * 4,
    alt: 12.5 + i * 1.8,
    speed: 0.16 + i * 0.03,
    phase: i * 1.3
  };
}
