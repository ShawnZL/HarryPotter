import * as THREE from 'three';
import { magicAudio } from '../audio/magicAudio.js';

export function createPlayerController(camera, domElement, world) {
  const state = {
    pos: new THREE.Vector3(0, 1.72, 46.5), // 破釜酒吧后院天井起点，面向魔法砖墙
    yaw: 0,                                // 0 朝向 -Z（正对砖墙和对角巷北侧）
    pitch: 0,
    keys: new Set(),
    isDragging: false,
    lastMouseX: 0,
    lastMouseY: 0,
    enabled: true,
    stepTimer: 0,
    canaryTimer: 0,
    hoveredTarget: null
  };

  camera.position.copy(state.pos);
  camera.rotation.order = 'YXZ';

  const raycaster = new THREE.Raycaster();
  const centerNDC = new THREE.Vector2(0, 0);

  // 键盘监听
  window.addEventListener('keydown', e => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    state.keys.add(e.code);
  });
  window.addEventListener('keyup', e => {
    state.keys.delete(e.code);
  });

  // 鼠标拖拽视角（触控板友好） + 指针锁定支持
  domElement.addEventListener('mousedown', e => {
    if (!state.enabled) return;
    if (e.button === 0) {
      state.isDragging = true;
      state.lastMouseX = e.clientX;
      state.lastMouseY = e.clientY;
    }
  });
  window.addEventListener('mouseup', () => {
    state.isDragging = false;
  });
  window.addEventListener('mousemove', e => {
    if (!state.enabled) return;
    if (document.pointerLockElement === domElement) {
      state.yaw -= e.movementX * 0.0022;
      state.pitch = Math.max(-1.15, Math.min(1.15, state.pitch - e.movementY * 0.0022));
    } else if (state.isDragging) {
      const dx = e.clientX - state.lastMouseX;
      const dy = e.clientY - state.lastMouseY;
      state.lastMouseX = e.clientX;
      state.lastMouseY = e.clientY;
      state.yaw -= dx * 0.0045;
      state.pitch = Math.max(-1.15, Math.min(1.15, state.pitch - dy * 0.0045));
    }
  });

  function collides(nx, nz) {
    const r = 0.55;
    const wb = world.worldBounds;
    if (nx < wb.minX || nx > wb.maxX || nz < wb.minZ || nz > wb.maxZ) return true;
    for (const c of world.colliders) {
      if (nx + r > c.minX && nx - r < c.maxX && nz + r > c.minZ && nz - r < c.maxZ) {
        return true;
      }
    }
    return false;
  }

  return {
    state,
    setEnabled(val) {
      state.enabled = val;
      if (!val) {
        state.keys.clear();
        state.isDragging = false;
        if (document.pointerLockElement === domElement) {
          document.exitPointerLock();
        }
      }
    },
    requestPointerLock() {
      if (domElement.requestPointerLock) {
        domElement.requestPointerLock();
      }
    },
    teleportTo(x, z, yaw = 0) {
      state.pos.set(x, 1.72, z);
      state.yaw = yaw;
      state.pitch = 0;
      camera.position.copy(state.pos);
    },
    startCanaryFlight(seconds = 9) {
      state.canaryTimer = seconds;
    },
    getForwardVector() {
      const v = new THREE.Vector3(0, 0, -1);
      v.applyEuler(new THREE.Euler(state.pitch, state.yaw, 0, 'YXZ'));
      return v.normalize();
    },
    getCurrentDistrict() {
      if (state.pos.x < -12) return 'knockturn';
      if (state.pos.z < -42 && state.pos.x < 16) return 'plaza';
      if (state.pos.x > 16) return 'south';
      if (state.pos.z > 38) return 'courtyard';
      return 'north';
    },
    update(dt, speedMult = 1.0) {
      // 视角更新
      camera.rotation.y = state.yaw;
      camera.rotation.x = state.pitch;

      let moving = false;
      if (state.enabled) {
        let forward = 0;
        let strafe = 0;
        if (state.keys.has('KeyW') || state.keys.has('ArrowUp')) forward += 1;
        if (state.keys.has('KeyS') || state.keys.has('ArrowDown')) forward -= 1;
        if (state.keys.has('KeyA') || state.keys.has('ArrowLeft')) strafe -= 1;
        if (state.keys.has('KeyD') || state.keys.has('ArrowRight')) strafe += 1;

        if (forward !== 0 || strafe !== 0) {
          moving = true;
          const len = Math.hypot(forward, strafe);
          forward /= len;
          strafe /= len;

          const sprint = state.keys.has('ShiftLeft') || state.keys.has('ShiftRight') ? 1.65 : 1.0;
          const spd = 6.2 * sprint * speedMult * dt;

          const sinY = Math.sin(state.yaw);
          const cosY = Math.cos(state.yaw);
          const dx = (-sinY * forward + cosY * strafe) * spd;
          const dz = (-cosY * forward - sinY * strafe) * spd;

          // 分轴碰撞滑动，贴墙移动丝滑不卡顿
          if (!collides(state.pos.x + dx, state.pos.z)) {
            state.pos.x += dx;
          }
          if (!collides(state.pos.x, state.pos.z + dz)) {
            state.pos.z += dz;
          }

          state.stepTimer += dt * (sprint > 1 ? 11.5 : 8.2);
          if (state.stepTimer > Math.PI) {
            state.stepTimer -= Math.PI;
            if (state.canaryTimer <= 0) {
              magicAudio.playFootstep(state.pos.x < -12);
            }
          }
        }
      }

      // 金丝雀饼干低空飞行视角高度过渡
      let targetY = 1.72;
      if (state.canaryTimer > 0) {
        state.canaryTimer = Math.max(0, state.canaryTimer - dt);
        targetY = 6.2 + Math.sin(performance.now() * 0.006) * 0.35;
      } else if (moving) {
        targetY = 1.72 + Math.sin(state.stepTimer * 2) * 0.055;
      }
      state.pos.y += (targetY - state.pos.y) * Math.min(1, dt * 8);
      camera.position.copy(state.pos);

      // 射线检测准星前方可交互物体（9 米内）
      state.hoveredTarget = null;
      if (state.enabled) {
        raycaster.setFromCamera(centerNDC, camera);
        raycaster.far = 9.2;
        const hits = raycaster.intersectObjects(world.interactables, false);
        for (const h of hits) {
          if (!h.object.visible && h.object.userData.interactType === 'brick_wall') continue;
          if (h.object.userData && h.object.userData.interactType) {
            state.hoveredTarget = h.object.userData;
            break;
          }
        }
      }
      return state.hoveredTarget;
    }
  };
}
