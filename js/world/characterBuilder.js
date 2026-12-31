import * as THREE from 'three';

const SKIN_TONES = [0xf5d6be, 0xedd0b8, 0xe2b89b, 0xd4a382, 0xf8e0cc];
const HAIR_COLORS = [0x2c1b12, 0x5a351e, 0x8b4513, 0xb87333, 0xd4a96a, 0x1e1e24, 0x9ca3af];

/**
 * 构建精致比例的风格化巫师角色（具备躯干、披风肩部、真实摆动双腿与手臂、发型、柔和五官与多样帽饰）
 */
export function buildStylizedWizard({
  robeColor = 0x262230,
  cloakColor = null,
  scarfColor = null,
  scarfStripe = null,
  hatStyle = 'none', // 'none' | 'wizard' | 'hood' | 'bowler'
  hatColor = null,
  skinColor = null,
  hairColor = null,
  beard = false,
  glasses = false,
  prop = 'none', // 'none' | 'bag' | 'lantern' | 'book' | 'wand'
  scale = 1.0
} = {}) {
  const grp = new THREE.Group();

  const skin = skinColor ?? SKIN_TONES[Math.floor(Math.random() * SKIN_TONES.length)];
  const hair = hairColor ?? HAIR_COLORS[Math.floor(Math.random() * HAIR_COLORS.length)];
  const cloak = cloakColor ?? new THREE.Color(robeColor).multiplyScalar(0.82).getHex();
  const hatCol = hatColor ?? cloak;

  const robeMat = new THREE.MeshStandardMaterial({ color: robeColor, roughness: 0.82 });
  const cloakMat = new THREE.MeshStandardMaterial({ color: cloak, roughness: 0.88 });
  const skinMat = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hair, roughness: 0.85 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x1c1614, roughness: 0.7 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.75, roughness: 0.3 });

  // === 1. 双腿与皮靴（从髋部枢轴摆动） ===
  function makeLeg(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.11, 0.56, 0);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.44, 8), bootMat);
    leg.position.y = -0.22;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.19), bootMat);
    boot.position.set(0, -0.49, 0.04);
    pivot.add(leg, boot);
    return pivot;
  }
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  grp.add(leftLeg, rightLeg);

  // === 2. 修身长袍下摆与上身躯干 ===
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.31, 0.78, 12), robeMat);
  skirt.position.y = 0.64;
  grp.add(skirt);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.17, 0.46, 12), robeMat);
  torso.position.y = 1.18;
  grp.add(torso);

  // 腰带 + 金扣
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.195, 0.06, 12), bootMat);
  belt.position.y = 0.99;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.065, 0.04), goldMat);
  buckle.position.set(0, 0.99, 0.18);
  grp.add(belt, buckle);

  // 柔和圆润肩部与披风
  const shoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.28, 6, 10), cloakMat);
  shoulders.rotation.z = Math.PI / 2;
  shoulders.position.set(0, 1.36, -0.01);
  grp.add(shoulders);

  const cape = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.33, 0.92, 10, 1, true, Math.PI * 0.65, Math.PI * 0.7), cloakMat);
  cape.material.side = THREE.DoubleSide;
  cape.position.set(0, 0.9, -0.05);
  grp.add(cape);

  // === 3. 霍格沃茨学院条纹围巾 ===
  if (scarfColor) {
    const scMat = new THREE.MeshStandardMaterial({ color: scarfColor, roughness: 0.85 });
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.045, 8, 14), scMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.43;
    grp.add(collar);

    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.38, 0.035), scMat);
    tail.position.set(0.08, 1.24, 0.19);
    tail.rotation.z = -0.08;
    grp.add(tail);

    if (scarfStripe) {
      const stMat = new THREE.MeshStandardMaterial({ color: scarfStripe, roughness: 0.85 });
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.094, 0.06, 0.038), stMat);
      stripe.position.set(0.08, 1.14, 0.192);
      stripe.rotation.z = -0.08;
      grp.add(stripe);
    }
  }

  // === 4. 颈部、协调比例头部与精致五官 ===
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.12, 8), skinMat);
  neck.position.y = 1.46;
  grp.add(neck);

  const headGrp = new THREE.Group();
  headGrp.position.y = 1.62;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), skinMat);
  head.scale.set(0.96, 1.04, 0.96);
  headGrp.add(head);

  // 眼睛（含微亮高光点，看起来有神又柔和）
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1f1916 });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  [-1, 1].forEach(side => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.021, 8, 8), eyeMat);
    eye.position.set(side * 0.056, 0.018, 0.142);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.007, 6, 6), glintMat);
    glint.position.set(side * 0.056 + 0.007, 0.025, 0.158);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.01, 0.01), hairMat);
    brow.position.set(side * 0.056, 0.052, 0.146);
    const cheek = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xe8998d, transparent: true, opacity: 0.38 })
    );
    cheek.scale.set(1.2, 0.7, 0.4);
    cheek.position.set(side * 0.086, -0.02, 0.13);
    headGrp.add(eye, glint, brow, cheek);
  });

  // 精致小鼻梁
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), skinMat);
  nose.position.set(0, -0.006, 0.158);
  headGrp.add(nose);

  // 圆框眼镜（部分店主与学生）
  if (glasses) {
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xc9a24b, metalness: 0.85, roughness: 0.25 });
    [-0.056, 0.056].forEach(gx => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.005, 6, 14), frameMat);
      ring.position.set(gx, 0.018, 0.156);
      headGrp.add(ring);
    });
  }

  // 发型（顶部发冠 + 后脑发束，避免光头突兀感）
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.168, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hairCap.position.y = 0.015;
  const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.155, 12, 10), hairMat);
  hairBack.position.set(0, -0.02, -0.045);
  hairBack.scale.set(1.02, 1.05, 0.85);
  headGrp.add(hairCap, hairBack);

  // 胡须（奥利凡德、汤姆等长者）
  if (beard) {
    const bd = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.24, 10), hairMat);
    bd.rotation.x = Math.PI;
    bd.position.set(0, -0.14, 0.11);
    headGrp.add(bd);
  }

  // === 5. 多样化帽饰（不再千篇一律大圆锥） ===
  const hatMat = new THREE.MeshStandardMaterial({ color: hatCol, roughness: 0.82 });
  if (hatStyle === 'wizard') {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.29, 0.028, 14), hatMat);
    brim.position.y = 0.13;
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.34, 12), hatMat);
    crown.position.set(0, 0.29, -0.01);
    crown.rotation.x = -0.12;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.155, 0.04, 12), goldMat);
    band.position.y = 0.155;
    headGrp.add(brim, crown, band);
  } else if (hatStyle === 'bowler') {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.025, 14), hatMat);
    brim.position.y = 0.13;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.155, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hatMat);
    dome.position.y = 0.135;
    headGrp.add(brim, dome);
  } else if (hatStyle === 'hood') {
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.72), cloakMat);
    hood.material.side = THREE.DoubleSide;
    hood.position.set(0, 0.02, -0.02);
    hood.rotation.x = -0.18;
    headGrp.add(hood);
  }

  grp.add(headGrp);

  // === 6. 从真实肩关节垂落的衣袖与小手 ===
  function makeArm(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.24, 1.34, 0);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.48, 8), robeMat);
    sleeve.position.y = -0.24;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), skinMat);
    hand.position.y = -0.5;
    pivot.add(sleeve, hand);
    return pivot;
  }
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  grp.add(leftArm, rightArm);

  // 手持小道具
  if (prop === 'bag') {
    const bag = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.24, 0.12),
      new THREE.MeshStandardMaterial({ color: 0xb07d48, roughness: 0.9 })
    );
    bag.position.set(0, -0.62, 0.04);
    rightArm.add(bag);
  } else if (prop === 'lantern') {
    const frame = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.05, 0.15, 6),
      new THREE.MeshBasicMaterial({ color: 0xffd56b })
    );
    frame.position.set(0, -0.6, 0.08);
    rightArm.add(frame);
  } else if (prop === 'book') {
    const bk = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.21, 0.05),
      new THREE.MeshStandardMaterial({ color: scarfColor || 0x7c2d12, roughness: 0.7 })
    );
    bk.position.set(0.04, -0.45, 0.08);
    bk.rotation.z = 0.25;
    leftArm.add(bk);
  } else if (prop === 'wand') {
    const wd = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.012, 0.34, 6),
      new THREE.MeshStandardMaterial({ color: 0x4b2e19, roughness: 0.5 })
    );
    wd.rotation.x = Math.PI / 2 - 0.3;
    wd.position.set(0, -0.48, 0.16);
    rightArm.add(wd);
  }

  grp.scale.setScalar(scale);

  return {
    group: grp,
    headGrp,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg
  };
}
