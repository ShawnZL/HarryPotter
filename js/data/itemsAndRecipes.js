// 货币常数：1 加隆 = 17 西可，1 西可 = 29 纳特（1 加隆 = 493 纳特）
export const KNUTS_PER_SICKLE = 29;
export const SICKLES_PER_GALLEON = 17;
export const KNUTS_PER_GALLEON = KNUTS_PER_SICKLE * SICKLES_PER_GALLEON; // 493

export function toKnuts(g = 0, s = 0, k = 0) {
  return Math.round(g * KNUTS_PER_GALLEON + s * KNUTS_PER_SICKLE + k);
}

export function fromKnuts(totalKnuts) {
  const safe = Math.max(0, Math.round(totalKnuts));
  const g = Math.floor(safe / KNUTS_PER_GALLEON);
  const rem = safe % KNUTS_PER_GALLEON;
  const s = Math.floor(rem / KNUTS_PER_SICKLE);
  const k = rem % KNUTS_PER_SICKLE;
  return { g, s, k };
}

export function formatCurrency(totalKnuts) {
  const { g, s, k } = fromKnuts(totalKnuts);
  const parts = [];
  if (g > 0) parts.push(`${g} 加隆`);
  if (s > 0) parts.push(`${s} 西可`);
  if (k > 0 || parts.length === 0) parts.push(`${k} 纳特`);
  return parts.join(' ');
}

// 咒语系统定义（通过研读丽痕书店购买的书籍解锁）
export const SPELLS = {
  lumos: {
    id: 'lumos',
    name: '荧光闪烁',
    incantation: 'Lumos',
    key: '1',
    icon: '✨',
    color: 0xfff3c4,
    desc: '点亮魔杖尖端，驱散翻倒巷幽暗迷雾并显现暗角隐藏金币。',
    unlockBook: 'book_dark_forces'
  },
  leviosa: {
    id: 'leviosa',
    name: '羽加迪姆勒维奥萨',
    incantation: 'Wingardium Leviosa',
    key: '2',
    icon: '🪶',
    color: 0x8be9fd,
    desc: '让附近的坩埚、木桶或扫帚飘浮到空中，引来路人围观惊叹！',
    unlockBook: 'book_spells_1'
  },
  alohomora: {
    id: 'alohomora',
    name: '阿拉霍洞开',
    incantation: 'Alohomora',
    key: '3',
    icon: '🗝️',
    color: 0xffd166,
    desc: '开启对角巷与翻倒巷角落里被施了锁咒的神秘宝箱。',
    unlockBook: 'book_spells_1'
  },
  incendio: {
    id: 'incendio',
    name: '火焰熊熊',
    incantation: 'Incendio',
    key: '4',
    icon: '🔥',
    color: 0xff6b35,
    desc: '召唤一簇炽热魔法火球，点燃街头魔法火盆或在空中引爆火花秀！',
    unlockBook: 'book_spells_2'
  }
};

// 全品类道具目录（严格参考 docs/Pottermore-1~4.pdf 与 31 份中文维基官方定价）
export const ITEMS = {
  // === 魔杖 ===
  wand_ollivander: {
    id: 'wand_ollivander',
    name: '奥利凡德定制魔杖',
    category: 'wand',
    icon: '🪄',
    priceKnuts: toKnuts(7),
    desc: '由加里克·奥利凡德亲手挑选的专属魔杖，施法稳定而强大。',
    checklistKey: 'wand'
  },
  wand_secondhand: {
    id: 'wand_secondhand',
    name: '破旧二手魔杖',
    category: 'wand',
    icon: '🪵',
    priceKnuts: toKnuts(2),
    desc: '旧货铺淘来的旧魔杖，能施放基础咒语，但偶尔会冒黑烟走火。',
    checklistKey: 'wand',
    misfireChance: 0.25
  },

  // === 坩埚 & 魔法器材 ===
  cauldron_pewter: {
    id: 'cauldron_pewter',
    name: '锡镴制坩埚（2号）',
    category: 'equipment',
    icon: '🫕',
    priceKnuts: toKnuts(15),
    brewSpeed: 1.0,
    autoStir: false,
    desc: '霍格沃茨新生标准配置，稳定可靠，适合熬制基础魔药。',
    checklistKey: 'cauldron'
  },
  cauldron_brass: {
    id: 'cauldron_brass',
    name: '黄铜制坩埚（2号）',
    category: 'equipment',
    icon: '⚱️',
    priceKnuts: toKnuts(21),
    brewSpeed: 1.35,
    autoStir: false,
    desc: '导热更均匀，熬药速度提升 35%，且更不容易炸锅。',
    checklistKey: 'cauldron'
  },
  cauldron_copper: {
    id: 'cauldron_copper',
    name: '铜制自动搅拌坩埚',
    category: 'equipment',
    icon: '🏆',
    priceKnuts: toKnuts(25),
    brewSpeed: 1.7,
    autoStir: true,
    desc: '顶级帕特奇手工铜锅，附带自动搅拌魔咒，几乎不会失败！',
    checklistKey: 'cauldron'
  },
  scales_brass: {
    id: 'scales_brass',
    name: '黄铜天平',
    category: 'equipment',
    icon: '⚖️',
    priceKnuts: toKnuts(3),
    qualityBonus: 1.0,
    desc: '精确称量魔药原料的必备天平。',
    checklistKey: 'scales'
  },
  scales_silver: {
    id: 'scales_silver',
    name: '银质精密天平',
    category: 'equipment',
    icon: '⚖️',
    priceKnuts: toKnuts(7),
    qualityBonus: 1.35,
    desc: '维泽埃克招牌银天平，熬制出的魔药纯度更高，转售价 +35%！',
    checklistKey: 'scales'
  },
  phials_glass: {
    id: 'phials_glass',
    name: '玻璃小药瓶（一套）',
    category: 'equipment',
    icon: '🧪',
    priceKnuts: toKnuts(5),
    desc: '霍格沃茨新生必备，用于盛装熬制好的魔药。',
    checklistKey: 'phials'
  },
  telescope_brass: {
    id: 'telescope_brass',
    name: '黄铜望远镜',
    category: 'equipment',
    icon: '🔭',
    priceKnuts: toKnuts(5),
    desc: '天文学课必备器材，夜晚可眺望对角巷星空。',
    checklistKey: 'telescope'
  },
  lunar_scope: {
    id: 'lunar_scope',
    name: '月球仪',
    category: 'equipment',
    icon: '🌙',
    priceKnuts: toKnuts(13),
    desc: '维泽埃克镇店之宝，精妙运转的微型星象仪。'
  },
  quill_ink: {
    id: 'quill_ink',
    name: '羽毛笔与变色墨水',
    category: 'tool',
    icon: '🪶',
    priceKnuts: toKnuts(1, 5),
    desc: '对角巷文具店特产。拥有它就能随时向《预言家日报》写稿赚取稿费！'
  },

  // === 书籍（研读解锁咒语与魔药配方） ===
  book_spells_1: {
    id: 'book_spells_1',
    name: '《标准咒语，初级》',
    category: 'book',
    icon: '📘',
    priceKnuts: toKnuts(1),
    unlocksSpells: ['leviosa', 'alohomora'],
    excerpt: '“记住，手腕要一抖一挥：羽加迪姆——勒维奥萨！”',
    desc: '研读后解锁 3D 咒语【羽加迪姆勒维奥萨】与【阿拉霍洞开】。',
    checklistKey: 'books'
  },
  book_dark_forces: {
    id: 'book_dark_forces',
    name: '《黑暗力量：自卫指南》',
    category: 'book',
    icon: '📕',
    priceKnuts: toKnuts(1),
    unlocksSpells: ['lumos'],
    excerpt: '“在漆黑的翻倒巷或禁林中，一道纯粹的荧光闪烁足以驱散阴影。”',
    desc: '研读后解锁 3D 咒语【荧光闪烁 Lumos】，可深入照亮翻倒巷！',
    checklistKey: 'books'
  },
  book_spells_2: {
    id: 'book_spells_2',
    name: '《标准咒语，二级》',
    category: 'book',
    icon: '📙',
    priceKnuts: toKnuts(1),
    unlocksSpells: ['incendio'],
    excerpt: '“火焰熊熊可用于点燃魔法壁炉与欢庆烟火，请远离羊皮纸。”',
    desc: '研读后解锁 3D 咒语【火焰熊熊 Incendio】。'
  },
  book_potions: {
    id: 'book_potions',
    name: '《魔法药剂与药水》',
    category: 'book',
    icon: '📗',
    priceKnuts: toKnuts(2),
    unlocksRecipes: ['potion_wideye', 'potion_boils', 'potion_beauty'],
    excerpt: '“精准控温与恰当的顺时针搅拌，是区分大师与炸锅学徒的界线。”',
    desc: '研读后解锁【提神剂】【疥疮药水】【美容药剂】全部熬制配方！',
    checklistKey: 'books'
  },
  book_advanced_potions: {
    id: 'book_advanced_potions',
    name: '《高级魔药制作》',
    category: 'book',
    icon: '📓',
    priceKnuts: toKnuts(4),
    unlocksRecipes: ['potion_felix'],
    excerpt: '“福灵剂，又名幸运药水——极难熬制，但一滴便能带来金色好运。”',
    desc: '研读后解锁传奇配方【福灵剂 Felix Felicis】！'
  },
  book_monster: {
    id: 'book_monster',
    name: '《妖怪们的妖怪书》',
    category: 'book',
    icon: '👹',
    priceKnuts: toKnuts(4),
    needsStroke: true,
    excerpt: '（轻轻抚摸书脊后它安分地打起呼噜）“收录了最桀骜不驯的神奇动物习性。”',
    desc: '会咬人的奇书！必须先轻抚书脊才能阅读，读完后宠物寻宝率大增。'
  },
  book_beasts: {
    id: 'book_beasts',
    name: '《神奇动物在哪里》',
    category: 'book',
    icon: '📖',
    priceKnuts: toKnuts(2),
    excerpt: '默默然图书公司（对角巷18a号）经典出版，纽特·斯卡曼德著。',
    desc: '了解魔法生物的权威指南，研读可提升宠物亲密度上限。'
  },

  // === 长袍与服饰（改变 NPC 态度） ===
  robe_hogwarts: {
    id: 'robe_hogwarts',
    name: '霍格沃茨标准工作袍',
    category: 'robe',
    icon: '🧥',
    priceKnuts: toKnuts(4),
    robeStyle: 'student',
    desc: '摩金夫人自熨烫、自修复素面黑色长袍，霍格沃茨新生必备。',
    checklistKey: 'robe'
  },
  robe_secondhand: {
    id: 'robe_secondhand',
    name: '二手补丁长袍',
    category: 'robe',
    icon: '🧣',
    priceKnuts: toKnuts(1, 8),
    robeStyle: 'thrifty',
    desc: '价格实惠的二手长袍。穿着它去韦斯莱把戏坊和福洛林会受到格外亲切的优待！',
    checklistKey: 'robe'
  },
  robe_twilfitt: {
    id: 'robe_twilfitt',
    name: '脱凡丝绒礼服与搭扣尖顶帽',
    category: 'robe',
    icon: '🎩',
    priceKnuts: toKnuts(12),
    robeStyle: 'noble',
    desc: '纯血贵族青睐的高级定制，穿着它进入脱凡成衣店与翻倒巷博金-博克将享有尊贵礼遇！',
    checklistKey: 'robe'
  },

  // === 宠物（3D 实体跟随 + 寻宝/邮购） ===
  pet_snowy_owl: {
    id: 'pet_snowy_owl',
    name: '雪枭（猫头鹰）',
    category: 'pet',
    icon: '🦉',
    petType: 'owl',
    petColor: 0xf6f8fb,
    priceKnuts: toKnuts(15),
    desc: '纯白优雅的雪枭（海德薇同款）！可在空中盘旋跟随，并解锁【猫头鹰远程邮购】与报社投稿。',
    checklistKey: 'pet'
  },
  pet_tawny_owl: {
    id: 'pet_tawny_owl',
    name: '褐枭（猫头鹰）',
    category: 'pet',
    icon: '🦉',
    petType: 'owl',
    petColor: 0x8b5a2b,
    priceKnuts: toKnuts(10),
    desc: '可靠聪慧的送信猫头鹰，空中跟随并解锁【猫头鹰远程邮购】！',
    checklistKey: 'pet'
  },
  pet_ginger_cat: {
    id: 'pet_ginger_cat',
    name: '姜黄猫',
    category: 'pet',
    icon: '🐈',
    petType: 'cat',
    petColor: 0xd97724,
    priceKnuts: toKnuts(9),
    desc: '聪明机警的大橘猫（有几分克鲁克山的神韵），在脚边跟随并自动搜寻遗落银西可！',
    checklistKey: 'pet'
  },
  pet_pygmy_puff: {
    id: 'pet_pygmy_puff',
    name: '迷你蒲绒绒',
    category: 'pet',
    icon: '🩷',
    petType: 'puff',
    petColor: 0xf472b6,
    priceKnuts: toKnuts(6),
    desc: '韦斯莱/神奇动物店爆款粉嫩毛球，一路蹦跳跟随，偶尔翻出魔法草药！',
    checklistKey: 'pet'
  },
  pet_toad: {
    id: 'pet_toad',
    name: '大蟾蜍',
    category: 'pet',
    icon: '🐸',
    petType: 'toad',
    petColor: 0x4d7c3f,
    priceKnuts: toKnuts(5),
    desc: '经典霍格沃茨宠物，便宜省心，喜欢在潮湿石缝里帮你找铜纳特与草药。',
    checklistKey: 'pet'
  },
  pet_treats: {
    id: 'pet_treats',
    name: '猫头鹰坚果 / 宠物强身剂',
    category: 'consumable',
    icon: '🥜',
    priceKnuts: toKnuts(0, 10),
    feedPet: true,
    desc: '喂给你的随行宠物，大幅提升亲密度，让它更快为你找到宝藏！'
  },

  // === 魔药原料（官方定价） ===
  ing_wormwood: {
    id: 'ing_wormwood',
    name: '艾草浸液',
    category: 'ingredient',
    icon: '🌿',
    priceKnuts: toKnuts(1),
    desc: '基础魔药原料，散发苦涩清香。'
  },
  ing_beetle_eyes: {
    id: 'ing_beetle_eyes',
    name: '黑色甲虫眼珠',
    category: 'ingredient',
    icon: '🪲',
    priceKnuts: toKnuts(1),
    desc: '熬制提神剂与多种药水的常见原料。'
  },
  ing_slugs: {
    id: 'ing_slugs',
    name: '有角鼻涕虫',
    category: 'ingredient',
    icon: '🐌',
    priceKnuts: toKnuts(1),
    desc: '熬制疥疮药水的核心原料。'
  },
  ing_rose_oil: {
    id: 'ing_rose_oil',
    name: '优质玫瑰精油',
    category: 'ingredient',
    icon: '🌹',
    priceKnuts: toKnuts(3),
    desc: '散发醉人幽香，美容药剂的灵魂成分。'
  },
  ing_fairy_wings: {
    id: 'ing_fairy_wings',
    name: '仙子翅膀',
    category: 'ingredient',
    icon: '🦋',
    priceKnuts: toKnuts(5),
    desc: '闪烁微光的珍稀翅膀，可用于美容药剂与高阶药水。'
  },
  ing_ashwinder_egg: {
    id: 'ing_ashwinder_egg',
    name: '火灰蛇蛋',
    category: 'ingredient',
    icon: '🥚',
    priceKnuts: toKnuts(6),
    desc: '滚烫发光的珍贵原料，是熬制福灵剂的必需品。'
  },

  // === 成品魔药（可自饮增益，也可跨店高价出售） ===
  potion_wideye: {
    id: 'potion_wideye',
    name: '提神剂',
    category: 'potion',
    icon: '🧪',
    priceKnuts: toKnuts(6),
    buff: 'speed',
    desc: '饮用后步履生风（移动速度 +40%，持续 90 秒），也可卖给药店赚取差价。'
  },
  potion_boils: {
    id: 'potion_boils',
    name: '疥疮药水',
    category: 'potion',
    icon: '🧫',
    priceKnuts: toKnuts(7),
    buff: 'heal',
    desc: '热销的基础治疗魔药，普里姆珀内尔美容店与药店均高价回收！'
  },
  potion_beauty: {
    id: 'potion_beauty',
    name: '美容药剂',
    category: 'potion',
    icon: '💖',
    priceKnuts: toKnuts(14),
    buff: 'charm',
    desc: '饮用后容光焕发，全街商店享 85 折优惠！卖给 275 号美容药剂店利润极高。'
  },
  potion_felix: {
    id: 'potion_felix',
    name: '福灵剂（幸运药水）',
    category: 'potion',
    icon: '✨',
    priceKnuts: toKnuts(26),
    buff: 'luck',
    desc: '液态金色好运！饮用后自动高亮全街隐藏宝藏并倍增拾取金币，博金先生愿出天价收购。'
  },

  // === 恶作剧 / 烟火 / 食物 / 魁地奇 / 黑魔法奇物 ===
  firework_filibuster: {
    id: 'firework_filibuster',
    name: '费力拔神奇烟火',
    category: 'toy',
    icon: '🎆',
    priceKnuts: toKnuts(1, 5),
    useAction: 'firework',
    desc: '点击使用在对角巷夜空绽放炫彩 3D 魔法烟花，引来周围路人驻足欢呼！'
  },
  firework_weasley: {
    id: 'firework_weasley',
    name: '韦斯莱豪华爆燃烟火箱',
    category: 'toy',
    icon: '🐉',
    priceKnuts: toKnuts(3),
    useAction: 'grand_firework',
    desc: '弗雷德与乔治的得意之作！在街头释放漫天金色飞龙火花雨，全场路人沸腾！'
  },
  canary_cream: {
    id: 'canary_cream',
    name: '金丝雀饼干',
    category: 'toy',
    icon: '🐥',
    priceKnuts: toKnuts(0, 7),
    useAction: 'canary_flight',
    desc: '韦斯莱把戏坊招牌（7 西可）！吃下后短暂变身金丝雀低空飞翔俯瞰对角巷！'
  },
  ice_cream_sundae: {
    id: 'ice_cream_sundae',
    name: '福洛林坚果花生酱圣代',
    category: 'consumable',
    icon: '🍨',
    priceKnuts: toKnuts(0, 6),
    buff: 'speed',
    desc: '哈利最爱的免费/特价圣代，吃下后心情愉悦、脚步轻快！'
  },
  butterbeer_mead: {
    id: 'butterbeer_mead',
    name: '破釜蜂蜜酒与烤面饼',
    category: 'consumable',
    icon: '🍺',
    priceKnuts: toKnuts(0, 8),
    buff: 'charm',
    desc: '汤姆亲手端上的温热蜂蜜酒，暖胃提神，与人交谈更投缘。'
  },
  nimbus_2000: {
    id: 'nimbus_2000',
    name: '光轮 2000 飞天扫帚',
    category: 'equipment',
    icon: '🧹',
    priceKnuts: toKnuts(35),
    desc: '魁地奇精品店镇店名帚！拥有后按住 Shift 疾行速度大幅提升！'
  },
  hand_of_glory: {
    id: 'hand_of_glory',
    name: '光荣之手',
    category: 'artifact',
    icon: '🖐️',
    priceKnuts: toKnuts(18),
    desc: '翻倒巷博金-博克镇店黑魔法古董：插入蜡烛后只为持有者照亮黑暗（强化 Lumos 视野）。'
  }
};

// 魔药熬制配方表
export const POTION_RECIPES = [
  {
    id: 'potion_wideye',
    name: '提神剂 (Wideye Potion)',
    difficulty: 1,
    targetTemp: 55,
    stirsNeeded: 4,
    ingredients: [
      { id: 'ing_wormwood', qty: 1 },
      { id: 'ing_beetle_eyes', qty: 1 }
    ],
    unlockedByDefault: true,
    desc: '基础提神魔药，新手练手与快速变现之选。'
  },
  {
    id: 'potion_boils',
    name: '疥疮药水 (Cure for Boils)',
    difficulty: 1,
    targetTemp: 65,
    stirsNeeded: 5,
    ingredients: [
      { id: 'ing_slugs', qty: 2 },
      { id: 'ing_wormwood', qty: 1 }
    ],
    unlockedByDefault: false,
    desc: '需要《魔法药剂与药水》解锁。美容店与药店均高价回收。'
  },
  {
    id: 'potion_beauty',
    name: '美容药剂 (Beautification Potion)',
    difficulty: 2,
    targetTemp: 72,
    stirsNeeded: 6,
    ingredients: [
      { id: 'ing_rose_oil', qty: 1 },
      { id: 'ing_fairy_wings', qty: 1 }
    ],
    unlockedByDefault: false,
    desc: '需要《魔法药剂与药水》解锁。275 号普里姆珀内尔美容店出高价收购！'
  },
  {
    id: 'potion_felix',
    name: '福灵剂 (Felix Felicis)',
    difficulty: 3,
    targetTemp: 82,
    stirsNeeded: 8,
    ingredients: [
      { id: 'ing_ashwinder_egg', qty: 1 },
      { id: 'ing_fairy_wings', qty: 1 },
      { id: 'ing_rose_oil', qty: 1 }
    ],
    unlockedByDefault: false,
    desc: '需要《高级魔药制作》解锁。稀世液态黄金，自饮或卖给博金先生均价值连城。'
  }
];

// 霍格沃茨一年级入学必备清单
export const HOGWARTS_CHECKLIST = [
  { key: 'wand', label: '一支魔杖（奥利凡德 / 旧货铺）' },
  { key: 'cauldron', label: '一只坩埚（帕特奇坩埚店）' },
  { key: 'robe', label: '一套巫师长袍（摩金夫人 / 二手 / 脱凡）' },
  { key: 'books', label: '霍格沃茨课本（丽痕书店）' },
  { key: 'scales', label: '一架天平（维泽埃克魔法用品店）' },
  { key: 'phials', label: '一套玻璃药瓶（维泽埃克）' },
  { key: 'telescope', label: '一架望远镜（维泽埃克）' },
  { key: 'pet', label: '一只猫头鹰、猫或蟾蜍（咿啦 / 神奇动物店）' }
];

// 奥利凡德选魔杖设定库
export const WAND_WOODS = [
  { name: '冬青木 (Holly)', trait: '与勇敢且常面临精神考验的巫师相得益彰' },
  { name: '葡萄藤木 (Vine)', trait: '偏爱视野宽广、追求崇高目标的睿智灵魂' },
  { name: '柳木 (Willow)', trait: '具有非凡的治愈潜能，常选择谦逊而有大潜力者' },
  { name: '山楂木 (Hawthorn)', trait: '既擅长治疗也擅长诅咒，钟情于内心复杂矛盾之人' },
  { name: '英国橡木 (English Oak)', trait: '象征力量、勇气与忠诚，是顺境逆境中最可靠的伙伴' },
  { name: '紫杉木 (Yew)', trait: '极其罕见，赋予持有者掌控生死的强大魔力' }
];

export const WAND_CORES = [
  { name: '凤凰尾羽 (Phoenix Feather)', trait: '最稀有、魔法范围最广，虽挑剔主人但潜力无穷' },
  { name: '龙心弦 (Dragon Heartstring)', trait: '威力最强、学习咒语最快，炽热而富有爆发力' },
  { name: '独角兽尾毛 (Unicorn Hair)', trait: '最稳定、最忠于第一任主人，散发纯净魔力' }
];

export const WAND_FLEXIBILITIES = ['较为柔顺', '有弹性', '轻快灵活', '坚硬不屈', '柔韧易弯'];

// 霍格沃茨四大学院（用于 Pottermore 经典分院帽仪式与 HUD 徽章）
export const HOGWARTS_HOUSES = {
  gryffindor: {
    id: 'gryffindor',
    name: '格兰芬多',
    en: 'Gryffindor',
    icon: '🦁',
    color: '#991b1b',
    accent: '#eab308',
    motto: '勇气、胆识与骑士精神！'
  },
  slytherin: {
    id: 'slytherin',
    name: '斯莱特林',
    en: 'Slytherin',
    icon: '🐍',
    color: '#166534',
    accent: '#cbd5e1',
    motto: '雄心、精明与卓越领导力！'
  },
  ravenclaw: {
    id: 'ravenclaw',
    name: '拉文克劳',
    en: 'Ravenclaw',
    icon: '🦅',
    color: '#1e3a8a',
    accent: '#d97706',
    motto: '过人的聪慧是人类最大的财富！'
  },
  hufflepuff: {
    id: 'hufflepuff',
    name: '赫奇帕奇',
    en: 'Hufflepuff',
    icon: '🦡',
    color: '#ca8a04',
    accent: '#1c1917',
    motto: '忠诚、正直与不畏辛劳！'
  }
};
