import * as THREE from 'three';
import { ITEMS, SPELLS, toKnuts, formatCurrency } from './data/itemsAndRecipes.js';
import { MOMENTS_ORBS, LOCKED_CHESTS } from './data/momentsLore.js';
import { buildDiagonAlley } from './world/alleyBuilder.js';
import { createCrowdSystem } from './world/crowdSystem.js';
import { createFxAndPets } from './world/fxAndPets.js';
import { createPlayerController } from './systems/playerController.js';
import { GameStore } from './systems/gameState.js';
import { createPotionWorkbench } from './systems/potionWorkbench.js';
import { createUIController } from './systems/uiAndDialogue.js';
import { magicAudio } from './audio/magicAudio.js';

// === 1. 初始化 Three.js 场景与灯光 ===
const canvas = document.getElementById('webgl-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1b1d33);
scene.fog = new THREE.FogExp2(0x1b1d33, 0.0155);

const camera = new THREE.PerspectiveCamera(64, window.innerWidth / window.innerHeight, 0.1, 180);
scene.add(camera);

const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x5c4632, 1.35);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xffdca8, 1.25);
sunLight.position.set(24, 42, 26);
scene.add(sunLight);

// 反向柔光补光，防止背阴面建筑发黑
const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.55);
fillLight.position.set(-28, 22, -30);
scene.add(fillLight);

// 渐变魔法天空穹顶 + 高悬古灵阁上空的明月
const skyCanvas = document.createElement('canvas');
skyCanvas.width = 64; skyCanvas.height = 256;
const sctx = skyCanvas.getContext('2d');
const sgrad = sctx.createLinearGradient(0, 0, 0, 256);
sgrad.addColorStop(0, '#0d1329');
sgrad.addColorStop(0.45, '#1e2246');
sgrad.addColorStop(0.75, '#432d52');
sgrad.addColorStop(1, '#6b4238');
sctx.fillStyle = sgrad;
sctx.fillRect(0, 0, 64, 256);
const skyTex = new THREE.CanvasTexture(skyCanvas);
skyTex.colorSpace = THREE.SRGBColorSpace;
const skyDome = new THREE.Mesh(
  new THREE.SphereGeometry(140, 24, 16),
  new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
);
scene.add(skyDome);

const moonMesh = new THREE.Mesh(
  new THREE.SphereGeometry(4.2, 20, 20),
  new THREE.MeshBasicMaterial({ color: 0xfff6d6, fog: false })
);
moonMesh.position.set(-18, 52, -98);
scene.add(moonMesh);

// 星空穹顶
const starGeo = new THREE.BufferGeometry();
const starPos = new Float32Array(450 * 3);
for (let i = 0; i < 450; i++) {
  starPos[i * 3] = (Math.random() - 0.5) * 180;
  starPos[i * 3 + 1] = 28 + Math.random() * 55;
  starPos[i * 3 + 2] = (Math.random() - 0.5) * 180;
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xfff8dc, size: 0.45 }));
scene.add(stars);

// === 2. 构建世界、路人、特效与状态系统 ===
const store = new GameStore();
const world = buildDiagonAlley(scene);
const crowd = createCrowdSystem(scene, world.interactables);
const fx = createFxAndPets(scene, camera, world.interactables);
const player = createPlayerController(camera, canvas, world);

let isNightMode = false;
let petDigTimer = 22;

const potionWorkbench = createPotionWorkbench(store, (m, t) => ui.notify(m, t));

const ui = createUIController({
  store,
  potionWorkbench,
  onUseWorldItem: handleUseWorldItem,
  onEquipChanged: syncEquipmentTo3D,
  onTeleportShop: shopId => {
    const dp = world.shopDoorPoints[shopId];
    if (!dp) return;
    if (!world.brickWallState.isOpen) {
      world.openBrickWall();
      store.state.brickWallOpened = true;
      store.emit();
    }
    const f = dp.shop.facing;
    const distOut = dp.shop.id === 'gringotts' ? 9.5 : 5.4;
    const tx = dp.x + Math.sin(f) * distOut;
    const tz = dp.z + Math.cos(f) * distOut;
    player.teleportTo(tx, tz, Math.atan2(dp.shop.pos.x - tx, dp.shop.pos.z - tz) + Math.PI);
    ui.notify(`✨ 幻影移形抵达【${dp.shop.name}】门前！`, 'info');
  },
  onModalToggle: isOpen => {
    player.setEnabled(!isOpen);
  }
});

// 恢复历史存档状态到 3D 世界
if (store.state.brickWallOpened) world.openBrickWall();
store.state.collectedMoments.forEach(id => fx.markOrbCollected(id));
store.state.openedChests.forEach(id => fx.markChestOpened(id));

function syncEquipmentTo3D() {
  fx.setHasWand(!!store.state.equippedWand);
  fx.setEquippedPet(store.state.equippedPet, player.state.pos);
  ui.updateHUD();
}
syncEquipmentTo3D();
store.subscribe(() => ui.updateHUD());

// === 3. 核心交互触发（点击画布或按 E） ===
function interactWithTarget(target) {
  if (!target) return;

  if (target.interactType === 'brick_wall') {
    if (world.openBrickWall()) {
      store.state.brickWallOpened = true;
      store.state.housePoints += 10;
      store.emit();
      magicAudio.playBrickWall();
      fx.spawnBurst(new THREE.Vector3(0, 2.5, 38.2), [0xffd166, 0xfbbf24, 0xffffff], 50, 5.5);
      ui.notify('🧱 砖块咔哒旋转退让，一座通往繁华对角巷的石拱门缓缓展开！欢迎来到对角巷！', 'success');
    }
    return;
  }

  if (target.interactType === 'shop') {
    ui.openShop(target.shopId);
    return;
  }

  if (target.interactType === 'crowd') {
    const npc = target.npcRef;
    const res = crowd.getNpcDialogue(npc, store.state);
    magicAudio.playBubble();
    if (!npc.gifted && npc.role !== 'knockturn' && Math.random() < 0.35) {
      npc.gifted = true;
      const gift = toKnuts(0, 2 + Math.floor(Math.random() * 3));
      store.addMoney(gift);
      magicAudio.playCoin();
      ui.notify(`💬 ${res.name}：“${res.line}”（热心地塞给你 ${formatCurrency(gift)} 当零花钱！）`, 'success');
    } else {
      ui.notify(`💬 ${res.name}：“${res.line}”`, 'info');
    }
    return;
  }

  if (target.interactType === 'moment') {
    const orb = MOMENTS_ORBS.find(o => o.id === target.momentId);
    if (!orb || store.state.collectedMoments.includes(orb.id)) return;
    store.state.collectedMoments.push(orb.id);
    const luckMult = store.state.buffs.luck > 0 ? 2 : 1;
    store.addMoney(orb.rewardKnuts * luckMult);
    store.state.housePoints += orb.housePoints;
    if (orb.rewardItem) store.addItem(orb.rewardItem, 1);
    store.emit();
    fx.markOrbCollected(orb.id);
    magicAudio.playMagicChime();
    fx.spawnBurst(new THREE.Vector3(orb.pos.x, orb.pos.y, orb.pos.z), [0xffe484, 0x38bdf8], 40, 4.5);
    ui.openMomentCard(orb);
    return;
  }

  if (target.interactType === 'chest') {
    const ch = LOCKED_CHESTS.find(c => c.id === target.chestId);
    if (!ch || store.state.openedChests.includes(ch.id)) return;
    if (store.state.unlockedSpells.includes('alohomora') && store.state.equippedWand) {
      castSpell('alohomora');
    } else {
      ui.notify('🔒 这只宝箱被锁咒封住了！请装备魔杖并研读《标准咒语，初级》解锁【阿拉霍洞开 [3]】。', 'warn');
    }
  }
}

// === 4. 3D 实景施法系统 ===
function castSpell(spellId) {
  if (!store.state.equippedWand) {
    ui.notify('🪄 你还没有装备魔杖！请去南侧【奥利凡德魔杖商店】选杖，或去旧货铺买二手魔杖。', 'warn');
    return;
  }
  if (!store.state.unlockedSpells.includes(spellId)) {
    ui.notify(`📖 尚未学会【${SPELLS[spellId]?.name}】！请去【丽痕书店】购买对应咒语书并在背包研读。`, 'warn');
    return;
  }

  // 二手魔杖有概率走火冒烟
  const wand = ITEMS[store.state.equippedWand];
  if (wand?.misfireChance && Math.random() < wand.misfireChance) {
    fx.triggerWandSwing();
    const front = player.state.pos.clone().add(player.getForwardVector().multiplyScalar(2.5));
    fx.spawnBurst(front, [0x444444, 0x888888], 25, 2.5);
    ui.notify('💨 噗！破旧二手魔杖走火冒出一股黑烟，请再试一次（推荐换奥利凡德魔杖）。', 'warn');
    return;
  }

  fx.triggerWandSwing();

  if (spellId === 'lumos') {
    const hasHand = store.getQty('hand_of_glory') > 0;
    const on = fx.toggleLumos(hasHand);
    magicAudio.playMagicChime(on ? [659, 880, 1174] : [659, 440]);
    ui.notify(on ? '✨ 荧光闪烁 (Lumos)！杖尖发出明亮暖光，可以安心探索幽暗的翻倒巷了。' : '🌑 诺克斯 (Nox)，魔杖光芒已熄灭。', 'info');
  } else if (spellId === 'leviosa') {
    const start = player.state.pos.clone().add(player.getForwardVector().multiplyScalar(0.9));
    let floated = 0;
    world.levitables.forEach(m => {
      const wp = new THREE.Vector3();
      m.getWorldPosition(wp);
      if (wp.distanceTo(player.state.pos) < 16) {
        fx.spawnSpellBolt(start, wp, 0x8be9fd, () => { m.userData.floatTimer = 6.5; });
        floated++;
      }
    });
    if (floated === 0) {
      fx.spawnSpellBolt(start, player.state.pos.clone().add(player.getForwardVector().multiplyScalar(8)), 0x8be9fd);
    }
    magicAudio.playMagicChime([523, 659, 783, 1046]);
    if (floated > 0) {
      crowd.triggerCheer(player.state.pos);
      ui.notify(`🪶 羽加迪姆勒维奥萨！魔法光束击中附近 ${floated} 个物件使其凌空飘浮，路人纷纷鼓掌！`, 'success');
    } else {
      ui.notify('🪶 挥杖施放了漂浮咒！靠近帕特奇坩埚堆或街边木桶再试试看。', 'info');
    }
  } else if (spellId === 'alohomora') {
    const start = player.state.pos.clone().add(player.getForwardVector().multiplyScalar(0.9));
    let openedAny = false;
    LOCKED_CHESTS.forEach(ch => {
      if (store.state.openedChests.includes(ch.id)) return;
      const cpos = new THREE.Vector3(ch.pos.x, ch.pos.y, ch.pos.z);
      if (cpos.distanceTo(player.state.pos) < 11) {
        openedAny = true;
        store.state.openedChests.push(ch.id);
        const luckMult = store.state.buffs.luck > 0 ? 2 : 1;
        store.addMoney(ch.rewardKnuts * luckMult);
        if (ch.rewardItem) store.addItem(ch.rewardItem, 1);
        store.state.housePoints += 20;
        store.emit();
        fx.spawnSpellBolt(start, cpos, 0xffd166, () => {
          fx.markChestOpened(ch.id);
          magicAudio.playCoin();
        });
        ui.notify(`🗝️ 阿拉霍洞开成功！开启【${ch.name}】：${ch.desc}`, 'success');
      }
    });
    if (!openedAny) {
      fx.spawnSpellBolt(start, player.state.pos.clone().add(player.getForwardVector().multiplyScalar(7)), 0xffd166);
      ui.notify('🗝️ 附近没有上锁的宝箱。去药店旁、古灵阁台阶侧、旧货铺或翻倒巷暗角找找看！', 'info');
    }
  } else if (spellId === 'incendio') {
    const start = player.state.pos.clone().add(player.getForwardVector().multiplyScalar(0.9));
    const burstPos = player.state.pos.clone().add(player.getForwardVector().multiplyScalar(9));
    burstPos.y = Math.max(3.2, burstPos.y + 1.8);
    fx.spawnSpellBolt(start, burstPos, 0xff6b35, () => {
      fx.spawnBurst(burstPos, [0xff6b35, 0xfbbf24, 0xef4444], 65, 8.0);
      magicAudio.playFirework();
      crowd.triggerCheer(burstPos);
    });
    ui.notify('🔥 火焰熊熊！炽热魔法火球呼啸而出在空中炸开，引来街上巫师阵阵喝彩！', 'success');
  }
}

// === 5. 使用背包消耗品与恶作剧道具 ===
function handleUseWorldItem(itemId) {
  const item = ITEMS[itemId];
  if (!item || !store.removeItem(itemId, 1)) return;

  if (item.feedPet) {
    if (!store.state.equippedPet) {
      store.addItem(itemId, 1);
      ui.notify('🐾 请先领养并召唤一只宠物随行！', 'warn');
      return;
    }
    store.state.petAffinity += 1;
    store.emit();
    magicAudio.playMagicChime([523, 659, 783]);
    ui.notify(`🥜 喂食成功！【${store.state.petName}】开心地转起了圈，亲密度升至 Lv.${store.state.petAffinity}！`, 'success');
    return;
  }

  if (item.buff) {
    store.state.buffs[item.buff] = 90;
    magicAudio.playMagicChime();
    const msgs = {
      speed: `⚡ 饮用【${item.name}】，步履生风（移动速度大幅提升 90 秒）！`,
      charm: `💖 饮用【${item.name}】，魅力四射（90 秒内全街购物享 85 折优惠）！`,
      luck: `✨ 饮用【福灵剂】！90 秒内全街光球高亮放大，宝箱与光球加隆双倍！`,
      heal: `🧫 饮用【${item.name}】，神清气爽，学院分 +5！`
    };
    if (item.buff === 'heal') store.state.housePoints += 5;
    store.emit();
    ui.notify(msgs[item.buff] || '✨ 道具已生效！', 'success');
    return;
  }

  if (item.useAction === 'firework' || item.useAction === 'grand_firework') {
    const isGrand = item.useAction === 'grand_firework';
    const skyPos = player.state.pos.clone().add(player.getForwardVector().multiplyScalar(10));
    skyPos.y = 10.5;
    magicAudio.playFirework();
    fx.spawnBurst(skyPos, [0xff4fd8, 0xfde047, 0x38bdf8, 0xf97316], isGrand ? 110 : 65, isGrand ? 11 : 7.5);
    if (isGrand) {
      setTimeout(() => {
        magicAudio.playFirework();
        fx.spawnBurst(skyPos.clone().add(new THREE.Vector3(3, 2, -2)), [0xfbbf24, 0xef4444, 0xa855f7], 95, 10);
      }, 420);
    }
    crowd.triggerCheer(player.state.pos);
    ui.notify(isGrand ? '🐉 韦斯莱豪华爆燃烟火腾空而起！金色火花雨照亮整条对角巷，全场路人欢呼沸腾！' : '🎆 费力拔神奇烟火在空中绚烂绽放，周围小巫师纷纷驻足喝彩！', 'success');
    return;
  }

  if (item.useAction === 'canary_flight') {
    player.startCanaryFlight(10);
    magicAudio.playMagicChime([783, 987, 1174, 1567]);
    crowd.triggerCheer(player.state.pos);
    ui.notify('🐥 咔嚓！你变成了一只胖乎乎的金丝雀，扑棱翅膀飞上低空俯瞰对角巷！（持续 10 秒）', 'success');
  }
}

// === 6. 绑定键盘与 HUD 按钮事件 ===
window.addEventListener('keydown', e => {
  if (e.code === 'Escape' && ui.isModalOpen()) {
    ui.closeModal();
    return;
  }
  if (ui.isModalOpen()) return;
  if (e.code === 'KeyE') interactWithTarget(player.state.hoveredTarget);
  else if (e.code === 'KeyB') ui.openTrunk();
  else if (e.code === 'KeyP') ui.openPotionWorkbench();
  else if (e.code === 'KeyH') {
    document.body.classList.toggle('photo-mode');
    ui.notify(document.body.classList.contains('photo-mode') ? '📷 已进入纯净拍照模式，再按 [H] 恢复界面' : '✨ 已恢复魔法界面', 'info');
  }
  else if (e.code === 'Digit1') castSpell('lumos');
  else if (e.code === 'Digit2') castSpell('leviosa');
  else if (e.code === 'Digit3') castSpell('alohomora');
  else if (e.code === 'Digit4') castSpell('incendio');
});

// 单击交互（区分拖拽与短点击）
let downX = 0, downY = 0;
canvas.addEventListener('mousedown', e => { downX = e.clientX; downY = e.clientY; });
canvas.addEventListener('mouseup', e => {
  if (ui.isModalOpen()) return;
  if (Math.hypot(e.clientX - downX, e.clientY - downY) < 6 && player.state.hoveredTarget) {
    interactWithTarget(player.state.hoveredTarget);
  }
});

document.getElementById('btn-trunk').addEventListener('click', () => ui.openTrunk());
document.getElementById('btn-potions').addEventListener('click', () => ui.openPotionWorkbench());
document.getElementById('btn-sorting').addEventListener('click', () => ui.openSortingCeremony());
document.getElementById('hud-house-badge').addEventListener('click', () => ui.openSortingCeremony());
document.getElementById('btn-daynight').addEventListener('click', e => {
  isNightMode = !isNightMode;
  e.target.textContent = isNightMode ? '🌇 切换暮色' : '🌙 切换星夜';
  ui.notify(isNightMode ? '🌙 已切换至【星夜对角巷】，点亮荧光闪烁或放烟花更震撼！' : '🌇 已切换至【黄昏魔幻时刻】！', 'info');
});
document.getElementById('btn-mute').addEventListener('click', e => {
  const m = magicAudio.toggleMute();
  e.target.textContent = m ? '🔇 音效已关' : '🔊 魔法音效';
});
document.getElementById('btn-fps').addEventListener('click', () => player.requestPointerLock());
document.getElementById('pm-spell-bar').addEventListener('click', e => {
  const btn = e.target.closest('[data-cast]');
  if (btn) castSpell(btn.dataset.cast);
});

// 欢迎浮层按钮
document.getElementById('btn-start-journey').addEventListener('click', () => {
  document.getElementById('pm-welcome-overlay').classList.add('hidden');
  magicAudio.ensure();
  magicAudio.playMagicChime();
  ui.notify('🧱 你正身处破釜酒吧天井！靠近前方发光砖墙按 [E] 或点击即可打开对角巷大门！', 'info');
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// === 7. 主渲染循环 ===
const clock = new THREE.Clock();
const promptEl = document.getElementById('pm-interact-prompt');
const crosshairEl = document.getElementById('pm-crosshair');
const districtEl = document.getElementById('hud-district');
const DISTRICT_NAMES = {
  courtyard: '破釜酒吧天井（1号）',
  north: '对角巷 · 北侧主街',
  plaza: '古灵阁中心广场',
  south: '对角巷 · 南侧街区',
  knockturn: '翻倒巷（黑魔法暗巷）'
};

const colTwilight = new THREE.Color(0x201d36);
const colNight = new THREE.Color(0x0b0f1e);
const colKnockturn = new THREE.Color(0x07120e);
const currentBg = new THREE.Color(0x201d36);

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, clock.getDelta());
  const t = clock.elapsedTime;

  // 速度加成（提神剂 + 光轮 2000）
  let speedMult = 1.0;
  if (store.state.buffs.speed > 0) speedMult *= 1.4;
  if (store.getQty('nimbus_2000') > 0) speedMult *= 1.28;

  const hovered = player.update(dt, speedMult);
  world.update(t, dt);
  crowd.update(t, dt, player.state.pos, store.state);
  fx.update(t, dt, player.state.pos, player.state.yaw, store.state.buffs.luck > 0);

  if (store.tickBuffs(dt)) {
    ui.updateHUD();
  }

  // 随行地面萌宠自动刨宝互动
  if (store.state.equippedPet && store.state.equippedPet !== 'pet_snowy_owl' && store.state.equippedPet !== 'pet_tawny_owl') {
    petDigTimer -= dt * (1 + store.state.petAffinity * 0.15);
    if (petDigTimer <= 0) {
      petDigTimer = 26;
      const bonus = store.state.readBooks.includes('book_monster') ? 2 : 1;
      const foundKnuts = toKnuts(0, (3 + Math.floor(Math.random() * 4)) * bonus);
      store.addMoney(foundKnuts);
      magicAudio.playCoin();
      ui.notify(`🐾 你的【${store.state.petName}】在鹅卵石缝里欢快地刨出了 ${formatCurrency(foundKnuts)}！`, 'success');
    }
  }

  // 区域氛围无缝平滑过渡（进入翻倒巷自动变暗发绿！）
  const district = player.getCurrentDistrict();
  districtEl.textContent = DISTRICT_NAMES[district] || '对角巷';
  const targetColor = district === 'knockturn' ? colKnockturn : (isNightMode ? colNight : colTwilight);
  currentBg.lerp(targetColor, Math.min(1, dt * 2.5));
  scene.background.copy(currentBg);
  scene.fog.color.copy(currentBg);
  scene.fog.density += ((district === 'knockturn' ? 0.036 : (isNightMode ? 0.019 : 0.0135)) - scene.fog.density) * Math.min(1, dt * 2.5);
  sunLight.intensity += ((district === 'knockturn' ? 0.22 : (isNightMode ? 0.45 : 1.05)) - sunLight.intensity) * Math.min(1, dt * 2.5);

  // 底部准星交互提示条与准星发光
  if (hovered && !ui.isModalOpen()) {
    promptEl.textContent = `[E / 点击] ${hovered.label}`;
    promptEl.classList.add('visible');
    crosshairEl.classList.add('active');
  } else {
    promptEl.classList.remove('visible');
    crosshairEl.classList.remove('active');
  }

  // 刷新活点小地图
  ui.renderMiniMap(player.state.pos, player.state.yaw, crowd.npcs, fx.orbMeshes);

  renderer.render(scene, camera);
}

// 供调试与自动化巡检使用
window.__HP_APP__ = { store, world, player, crowd, fx, ui, castSpell, handleUseWorldItem };

animate();
