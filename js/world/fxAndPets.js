import * as THREE from 'three';
import { MOMENTS_ORBS, LOCKED_CHESTS } from '../data/momentsLore.js';
import { ITEMS } from '../data/itemsAndRecipes.js';

export function createFxAndPets(scene, camera, interactables) {
  // === 1. Pottermore 发光探索光球（Moments） ===
  const orbMeshes = new Map();
  MOMENTS_ORBS.forEach(orb => {
    const grp = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 14, 14),
      new THREE.MeshBasicMaterial({ color: 0xffe484 })
    );
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.42, 20),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
    );
    grp.add(core, halo);
    grp.position.set(orb.pos.x, orb.pos.y, orb.pos.z);

    // 隐形大点击球便于交互
    const hit = new THREE.Mesh(
      new THREE.SphereGeometry(0.65, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.userData = {
      interactType: 'moment',
      momentId: orb.id,
      label: `✨ 探索魔法记忆：【${orb.title}】`
    };
    grp.add(hit);
    interactables.push(hit);

    scene.add(grp);
    orbMeshes.set(orb.id, { grp, core, halo, hit, data: orb, collected: false });
  });

  // === 2. 上锁魔法宝箱（供阿拉霍洞开开启） ===
  const chestMeshes = new Map();
  LOCKED_CHESTS.forEach(ch => {
    const grp = new THREE.Group();
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.65, 0.62),
      new THREE.MeshStandardMaterial({ color: 0x5c381c, roughness: 0.75, metalness: 0.2 })
    );
    const lock = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.22, 0.1),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.25 })
    );
    lock.position.set(0, 0.05, 0.34);
    grp.add(box, lock);
    grp.position.set(ch.pos.x, ch.pos.y, ch.pos.z);

    box.userData = {
      interactType: 'chest',
      chestId: ch.id,
      label: `🗝️ 上锁的【${ch.name}】（需施放阿拉霍洞开 [3]）`
    };
    interactables.push(box);
    scene.add(grp);
    chestMeshes.set(ch.id, { grp, box, lock, data: ch, opened: false });
  });

  // === 3. 第一人称手持 3D 魔杖 + 荧光闪烁 Lumos 动态光源 ===
  const wandGroup = new THREE.Group();
  const wandStick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.017, 0.52, 8),
    new THREE.MeshStandardMaterial({ color: 0x4b2e19, roughness: 0.55 })
  );
  wandStick.rotation.x = Math.PI / 2 - 0.18;
  wandStick.position.set(0.32, -0.26, -0.58);

  const lumosOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xfff8dc })
  );
  lumosOrb.position.set(0.32, -0.21, -0.84);
  lumosOrb.visible = false;

  const lumosLight = new THREE.PointLight(0xfff1c9, 0, 26);
  lumosLight.position.set(0.32, -0.18, -0.88);

  wandGroup.add(wandStick, lumosOrb, lumosLight);
  wandGroup.visible = false;
  camera.add(wandGroup);

  let lumosActive = false;
  let wandSwingTimer = 0;

  // === 4. 3D 随行宠物实体 ===
  let petEntity = null;
  let currentPetId = null;

  function setEquippedPet(itemId, playerPos) {
    if (petEntity) {
      scene.remove(petEntity.group);
      petEntity = null;
    }
    currentPetId = itemId;
    if (!itemId || !ITEMS[itemId]) return;
    const item = ITEMS[itemId];
    const grp = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: item.petColor || 0xffffff, roughness: 0.65 });

    if (item.petType === 'owl') {
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), mat);
      body.scale.set(0.9, 1.0, 1.35);
      const lWing = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.28), mat);
      lWing.position.set(-0.38, 0, 0);
      const rWing = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.28), mat);
      rWing.position.set(0.38, 0, 0);
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
      const lEye = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), eyeMat);
      lEye.position.set(-0.08, 0.08, 0.26);
      const rEye = lEye.clone();
      rEye.position.x = 0.08;
      grp.add(body, lWing, rWing, lEye, rEye);
      petEntity = { group: grp, type: 'owl', lWing, rWing };
    } else if (item.petType === 'cat') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.56), mat);
      body.position.y = 0.22;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), mat);
      head.position.set(0, 0.42, 0.26);
      const ear1 = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 4), mat);
      ear1.position.set(-0.09, 0.58, 0.26);
      const ear2 = ear1.clone();
      ear2.position.x = 0.09;
      const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.42, 6), mat);
      tail.position.set(0, 0.36, -0.32);
      tail.rotation.x = -0.6;
      grp.add(body, head, ear1, ear2, tail);
      petEntity = { group: grp, type: 'ground' };
    } else {
      // 蒲绒绒 / 大蟾蜍萌宠
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), mat);
      body.position.y = 0.24;
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
      const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), eyeMat);
      e1.position.set(-0.09, 0.32, 0.2);
      const e2 = e1.clone();
      e2.position.x = 0.09;
      grp.add(body, e1, e2);
      petEntity = { group: grp, type: 'ground' };
    }

    grp.position.set(playerPos.x + 1.2, item.petType === 'owl' ? 2.8 : 0, playerPos.z + 1.2);
    scene.add(grp);
  }

  // === 5. 魔法粒子爆发（烟火 / 施法火花）与 3D 魔杖射束 ===
  const particleBursts = [];
  const spellBolts = [];

  function spawnSpellBolt(startPos, endPos, colorHex = 0xffd166, onArrive = null) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 10),
      new THREE.MeshBasicMaterial({ color: colorHex })
    );
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 8, 8),
      new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.45 })
    );
    mesh.add(halo);
    mesh.position.copy(startPos);
    scene.add(mesh);
    spellBolts.push({
      mesh,
      start: startPos.clone(),
      end: endPos.clone(),
      t: 0,
      duration: 0.28,
      colorHex,
      onArrive
    });
  }

  function spawnBurst(origin, colors = [0xffd166, 0xff4fd8, 0x38bdf8], count = 48, spread = 6.5) {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colArr = new Float32Array(count * 3);
    const vels = [];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = origin.x;
      positions[i * 3 + 1] = origin.y;
      positions[i * 3 + 2] = origin.z;
      const c = new THREE.Color(colors[i % colors.length]);
      colArr[i * 3] = c.r;
      colArr[i * 3 + 1] = c.g;
      colArr[i * 3 + 2] = c.b;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const spd = (0.35 + Math.random() * 0.65) * spread;
      vels.push(new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta) * spd,
        Math.cos(phi) * spd + 1.8,
        Math.sin(phi) * Math.sin(theta) * spd
      ));
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.34,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const pts = new THREE.Points(geo, mat);
    scene.add(pts);
    particleBursts.push({ pts, vels, life: 2.0, maxLife: 2.0 });
  }

  // === 6. 全街飘浮魔法金色微尘 ===
  const dustCount = 260;
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = -26 + Math.random() * 70;
    dustPos[i * 3 + 1] = 0.6 + Math.random() * 12;
    dustPos[i * 3 + 2] = -58 + Math.random() * 108;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustPoints = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({
      color: 0xffe49e,
      size: 0.14,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  scene.add(dustPoints);

  return {
    orbMeshes,
    chestMeshes,
    setHasWand(has) {
      wandGroup.visible = has;
    },
    toggleLumos(hasHandOfGlory = false) {
      lumosActive = !lumosActive;
      lumosOrb.visible = lumosActive;
      lumosLight.intensity = lumosActive ? (hasHandOfGlory ? 6.5 : 4.2) : 0;
      lumosLight.distance = hasHandOfGlory ? 38 : 26;
      wandSwingTimer = 0.45;
      return lumosActive;
    },
    isLumosActive() {
      return lumosActive;
    },
    triggerWandSwing() {
      wandSwingTimer = 0.5;
    },
    markOrbCollected(id) {
      const o = orbMeshes.get(id);
      if (o) {
        o.collected = true;
        o.grp.visible = false;
      }
    },
    markChestOpened(id) {
      const c = chestMeshes.get(id);
      if (c) {
        c.opened = true;
        c.lock.visible = false;
        c.box.material.color.setHex(0x2a1f16);
      }
    },
    setEquippedPet,
    spawnBurst,
    spawnSpellBolt,
    update(t, dt, playerPos, playerYaw, luckActive) {
      // 光球呼吸与旋转
      orbMeshes.forEach(o => {
        if (o.collected) return;
        o.grp.position.y = o.data.pos.y + Math.sin(t * 2.4 + o.data.pos.x) * 0.22;
        o.halo.lookAt(camera.position);
        const sc = luckActive ? 1.55 : 1.0;
        o.grp.scale.setScalar(sc + Math.sin(t * 4) * 0.08);
      });

      // 挥动魔杖动画
      if (wandSwingTimer > 0) {
        wandSwingTimer -= dt;
        const p = Math.sin((wandSwingTimer / 0.5) * Math.PI);
        wandGroup.rotation.z = -p * 0.38;
        wandGroup.rotation.x = p * 0.25;
      } else {
        wandGroup.rotation.z = Math.sin(t * 1.6) * 0.02;
        wandGroup.rotation.x = 0;
      }

      // 随行宠物平滑跟随
      if (petEntity) {
        if (petEntity.type === 'owl') {
          const tx = playerPos.x + Math.cos(t * 1.1) * 1.6;
          const tz = playerPos.z + Math.sin(t * 1.1) * 1.6;
          const ty = 2.6 + Math.sin(t * 2.5) * 0.3;
          petEntity.group.position.x += (tx - petEntity.group.position.x) * Math.min(1, dt * 3.5);
          petEntity.group.position.z += (tz - petEntity.group.position.z) * Math.min(1, dt * 3.5);
          petEntity.group.position.y += (ty - petEntity.group.position.y) * Math.min(1, dt * 4);
          petEntity.group.rotation.y = -t * 1.1;
          const fl = Math.sin(t * 9) * 0.55;
          petEntity.lWing.rotation.z = fl;
          petEntity.rWing.rotation.z = -fl;
        } else {
          // 地面萌宠紧随右后方蹦跳
          const rightX = Math.cos(playerYaw) * 1.15;
          const rightZ = -Math.sin(playerYaw) * 1.15;
          const backX = Math.sin(playerYaw) * 1.1;
          const backZ = Math.cos(playerYaw) * 1.1;
          const tx = playerPos.x + rightX + backX;
          const tz = playerPos.z + rightZ + backZ;
          const dx = tx - petEntity.group.position.x;
          const dz = tz - petEntity.group.position.z;
          const dist = Math.hypot(dx, dz);
          if (dist > 0.2) {
            petEntity.group.position.x += dx * Math.min(1, dt * 4.2);
            petEntity.group.position.z += dz * Math.min(1, dt * 4.2);
            petEntity.group.rotation.y = Math.atan2(dx, dz);
            petEntity.group.position.y = Math.abs(Math.sin(t * 10)) * 0.18;
          } else {
            petEntity.group.position.y = 0;
          }
        }
      }

      // 更新粒子爆发
      for (let i = particleBursts.length - 1; i >= 0; i--) {
        const b = particleBursts[i];
        b.life -= dt;
        const pos = b.pts.geometry.attributes.position;
        for (let j = 0; j < b.vels.length; j++) {
          b.vels[j].y -= 4.2 * dt;
          pos.setXYZ(
            j,
            pos.getX(j) + b.vels[j].x * dt,
            pos.getY(j) + b.vels[j].y * dt,
            pos.getZ(j) + b.vels[j].z * dt
          );
        }
        pos.needsUpdate = true;
        b.pts.material.opacity = Math.max(0, b.life / b.maxLife);
        if (b.life <= 0) {
          scene.remove(b.pts);
          b.pts.geometry.dispose();
          b.pts.material.dispose();
          particleBursts.splice(i, 1);
        }
      }

      // 更新 3D 施法光束射弹
      for (let i = spellBolts.length - 1; i >= 0; i--) {
        const sb = spellBolts[i];
        sb.t += dt / sb.duration;
        const p = Math.min(1, sb.t);
        sb.mesh.position.lerpVectors(sb.start, sb.end, p);
        sb.mesh.scale.setScalar(1 + Math.sin(p * Math.PI) * 0.6);
        if (p >= 1) {
          scene.remove(sb.mesh);
          spawnBurst(sb.end, [sb.colorHex, 0xffffff], 32, 4.2);
          if (sb.onArrive) sb.onArrive();
          spellBolts.splice(i, 1);
        }
      }

      // 金色微尘缓慢飘浮
      dustPoints.rotation.y = t * 0.01;
    }
  };
}
