// 对角巷（北侧、古灵阁、南侧）与翻倒巷全部核心可交互店铺数据
// 坐标体系：
// - 破釜酒吧天井起点: x=0, z=+47；魔法砖墙在 z=+38
// - 对角巷北侧主街: x=0, z=+34 → z=-44（左侧建筑 x=-9.5 朝 +X，右侧建筑 x=+9.5 朝 -X）
// - 古灵阁广场: x=0, z=-58（朝 +Z）
// - 对角巷南侧支街: 广场右转到 x=+34，沿 z=-38 → z=+26（左侧 x=+24.5 朝 +X，右侧 x=+43.5 朝 -X）
// - 翻倒巷暗道: 广场左转穿过暗拱门到 x=-28，沿 z=-38 → z=+24

export const SHOPS = [
  {
    id: 'leaky_cauldron',
    name: '破釜酒吧',
    enName: 'The Leaky Cauldron',
    address: '对角巷 1 号',
    district: 'north',
    pos: { x: 0, z: 54 },
    facing: Math.PI, // 朝 -Z（天井方向）
    doorOffset: { x: 0, z: -4.2 },
    width: 11, height: 8.5, depth: 7,
    wallColor: 0x3b2c26, trimColor: 0x1e1612, roofColor: 0x261d1a, glowColor: 0xffa63b,
    propType: 'pub',
    owner: {
      name: '汤姆 (Tom)',
      role: '破釜酒吧老酒保',
      avatar: '🍺',
      robeColor: 0x4a3b2c,
      hairColor: 0xd9d9d9,
      greeting: '欢迎光临破釜酒吧，小巫师！从垃圾桶往上数三块、横着数两块敲墙砖，就能进入对角巷啦。我楼上的客房还备着熬魔药的壁炉台，随时可以用！',
      rumors: [
        '古灵阁今天戒备森严，妖精们最看重金库钥匙和礼貌。',
        '要是口袋里只有麻瓜英镑，去古灵阁大厅就能直接换成闪亮的加隆！',
        '二楼客房那面会说话的镜子总爱点评客人的长袍，哈哈。'
      ]
    },
    specialAction: 'potion_bench',
    specialLabel: '🔥 前往客房熬制魔药',
    inventory: ['butterbeer_mead'],
    buybackCategories: []
  },
  {
    id: 'potage_cauldrons',
    name: '帕特奇坩埚店',
    enName: "Potage's Cauldron Shop",
    address: '对角巷北侧',
    district: 'north',
    pos: { x: -10, z: 26 },
    facing: Math.PI / 2,
    doorOffset: { x: 4.1, z: 0 },
    width: 8.5, height: 9.2, depth: 7,
    wallColor: 0x5c3028, trimColor: 0x291a16, roofColor: 0x2f2524, glowColor: 0xffb347,
    tilt: 0.04,
    propType: 'cauldrons',
    owner: {
      name: '帕特奇先生',
      role: '坩埚匠人',
      avatar: '🫕',
      robeColor: 0x3b2f2f,
      hairColor: 0x6b4f3a,
      greeting: '各种尺寸——铜的、黄铜的、锡镴的、银的，自动搅拌的、可折叠的！霍格沃茨新生标配 2 号锡镴坩埚，预算充足强烈建议上铜制自动搅拌锅！',
      rumors: [
        '买完坩埚记得去对面维泽埃克配齐天平和药瓶，再去前面药店挑原料。',
        '用锡镴锅熬药可得盯紧火候，稍微分神就会炸锅！'
      ]
    },
    inventory: ['cauldron_pewter', 'cauldron_brass', 'cauldron_copper'],
    buybackCategories: []
  },
  {
    id: 'wiseacres',
    name: '维泽埃克魔法用品店',
    enName: "Wiseacre's Wizarding Equipment",
    address: '对角巷北侧',
    district: 'north',
    pos: { x: 10, z: 26 },
    facing: -Math.PI / 2,
    doorOffset: { x: -4.1, z: 0 },
    width: 8.5, height: 10.2, depth: 7,
    wallColor: 0x22384c, trimColor: 0xc59b38, roofColor: 0x1b2638, glowColor: 0x8be9fd,
    tilt: -0.05,
    propType: 'astronomy',
    owner: {
      name: '维泽埃克',
      role: '魔法仪器大师',
      avatar: '🔭',
      robeColor: 0x1e3a5f,
      hairColor: 0xe5e7eb,
      greeting: '欢迎来到维泽埃克！望远镜、天平、玻璃药瓶、月球仪应有尽有。用我的银质精密天平称量魔药，成药品质能让药店老板多出三成半的价钱！',
      rumors: [
        '天文学课没带黄铜望远镜可不行。',
        '月球仪可是不少拉文克劳学生梦寐以求的藏品。'
      ]
    },
    inventory: ['scales_brass', 'scales_silver', 'phials_glass', 'telescope_brass', 'lunar_scope'],
    buybackCategories: []
  },
  {
    id: 'apothecary',
    name: '药店',
    enName: 'Slug & Jiggers Apothecary',
    address: '对角巷北侧',
    district: 'north',
    pos: { x: -10, z: 12 },
    facing: Math.PI / 2,
    doorOffset: { x: 4.1, z: 0 },
    width: 8.5, height: 9.8, depth: 7,
    wallColor: 0x264134, trimColor: 0x1a2820, roofColor: 0x1d2b22, glowColor: 0x7ef29d,
    tilt: -0.035,
    propType: 'apothecary',
    owner: {
      name: '药店老掌柜',
      role: '魔药材料商',
      avatar: '🌿',
      robeColor: 0x234232,
      hairColor: 0x9ca3af,
      greeting: '别介意这股臭鸡蛋和烂白菜混在一起的味道——最新鲜的龙肝、艾草浸液、仙子翅膀刚到货！如果你自己熬好了成品魔药，我也常年按市价收购。',
      rumors: [
        '熬魔药前别忘了去丽痕书店买《魔法药剂与药水》翻一翻，配方都在里头。',
        '275 号的普里姆珀内尔女士收【美容药剂】和【疥疮药水】出手可比我阔绰多了！'
      ]
    },
    specialAction: 'potion_bench',
    specialLabel: '⚗️ 借用后桌熬制魔药',
    inventory: ['ing_wormwood', 'ing_beetle_eyes', 'ing_slugs', 'ing_rose_oil', 'ing_fairy_wings', 'ing_ashwinder_egg'],
    buybackCategories: ['potion'],
    buybackMultiplier: 1.05
  },
  {
    id: 'florean_fortescue',
    name: '福洛林·福斯科冰淇淋店',
    enName: "Florean Fortescue's Ice Cream Parlour",
    address: '对角巷北侧',
    district: 'north',
    pos: { x: 10, z: 12 },
    facing: -Math.PI / 2,
    doorOffset: { x: -4.1, z: 0 },
    width: 8.5, height: 8.6, depth: 7,
    wallColor: 0x8db8c9, trimColor: 0xf4e4c1, roofColor: 0x5c7c89, glowColor: 0xffe49e,
    tilt: 0.03,
    propType: 'icecream',
    owner: {
      name: '福洛林·福斯科',
      role: '冰淇淋店主兼魔法史学者',
      avatar: '🍨',
      robeColor: 0xd9c2a3,
      hairColor: 0x8b6f4e,
      greeting: '阳光真好，来杯坚果花生酱圣代吧！我对中世纪魔法史和对角巷轶事颇有研究——要不要来一局【魔法史有奖问答】？答对送你圣代和银西可！',
      rumors: [
        '我祖先德克斯特·福斯科曾是霍格沃茨校长呢。',
        '要是你在街头看到穿二手长袍的友善年轻人，多半是韦斯莱家的孩子。'
      ]
    },
    specialAction: 'florean_quiz',
    specialLabel: '🎓 参与魔法史有奖问答',
    inventory: ['ice_cream_sundae'],
    buybackCategories: []
  },
  {
    id: 'madam_malkins',
    name: '摩金夫人长袍专卖店',
    enName: "Madam Malkin's Robes for All Occasions",
    address: '对角巷北侧',
    district: 'north',
    pos: { x: -10, z: -2 },
    facing: Math.PI / 2,
    doorOffset: { x: 4.1, z: 0 },
    width: 8.5, height: 9.5, depth: 7,
    wallColor: 0x5b3b63, trimColor: 0xd4af37, roofColor: 0x38223d, glowColor: 0xf3d4ff,
    tilt: 0.04,
    propType: 'robes',
    owner: {
      name: '摩金夫人',
      role: '首席裁缝女巫',
      avatar: '🧥',
      robeColor: 0x6b2d7b,
      hairColor: 0x4a3728,
      greeting: '亲爱的，也是去霍格沃茨吗？我这儿的校服长袍全都是自熨烫、自修复的！站上脚凳别乱动，飞尺一会儿就量好尺寸。',
      rumors: [
        '穿着得体的长袍逛对角巷，各家店主的眼光都不一样哦。',
        '南侧那家脱凡成衣店可傲气了，专门做纯血家族的高档生意。'
      ]
    },
    inventory: ['robe_hogwarts'],
    buybackCategories: []
  },
  {
    id: 'quidditch_supplies',
    name: '魁地奇精品店',
    enName: 'Quality Quidditch Supplies',
    address: '对角巷北侧',
    district: 'north',
    pos: { x: 10, z: -2 },
    facing: -Math.PI / 2,
    doorOffset: { x: -4.1, z: 0 },
    width: 8.5, height: 10.0, depth: 7,
    wallColor: 0x7a1f24, trimColor: 0xe6b83a, roofColor: 0x421215, glowColor: 0xffd166,
    tilt: -0.04,
    propType: 'quidditch',
    owner: {
      name: '魁地奇店长',
      role: '飞天扫帚专家',
      avatar: '🧹',
      robeColor: 0x8b1e24,
      hairColor: 0x3a2618,
      greeting: '瞧瞧橱窗里最新款的光轮 2000！桃木手柄、流线型尾枝，全街的小巫师都挤在玻璃外面看它呢。拥有它，你在对角巷按住 Shift 奔跑快如闪电！',
      rumors: [
        '隔壁就是文具店，好多孩子买完墨水就赖在我橱窗前不肯走。',
        '听说霍格沃茨一年级新生不准自带扫帚，但谁能拒绝一把光轮 2000 呢？'
      ]
    },
    inventory: ['nimbus_2000'],
    buybackCategories: []
  },
  {
    id: 'eeylops_owls',
    name: '咿啦猫头鹰商店',
    enName: 'Eeylops Owl Emporium',
    address: '对角巷 521 号（北侧）',
    district: 'north',
    pos: { x: -10, z: -16 },
    facing: Math.PI / 2,
    doorOffset: { x: 4.1, z: 0 },
    width: 8.5, height: 9.4, depth: 7,
    wallColor: 0x3d3328, trimColor: 0xa68a5b, roofColor: 0x261f18, glowColor: 0xffd580,
    tilt: -0.03,
    propType: 'owls',
    owner: {
      name: '咿啦店主',
      role: '猫头鹰饲育师',
      avatar: '🦉',
      robeColor: 0x4a3f32,
      hairColor: 0x7a6a58,
      greeting: '嘘——轻点脚步，猫头鹰们正在打盹。灰林枭、褐枭、还有刚到的一只纯白雪枭！带上一只猫头鹰，你就能在街头随时远程【猫头鹰邮购】任何店铺的货品！',
      rumors: [
        '别忘了顺手带袋猫头鹰坚果，喂饱了它们干活更卖力。',
        '要是配齐了文具店的羽毛笔，你的猫头鹰还能帮你给《预言家日报》送信投稿！'
      ]
    },
    inventory: ['pet_snowy_owl', 'pet_tawny_owl', 'pet_treats'],
    buybackCategories: []
  },
  {
    id: 'flourish_blotts',
    name: '丽痕书店',
    enName: 'Flourish and Blotts',
    address: '对角巷北侧',
    district: 'north',
    pos: { x: 10, z: -16 },
    facing: -Math.PI / 2,
    doorOffset: { x: -4.1, z: 0 },
    width: 9.0, height: 11.0, depth: 7.5,
    wallColor: 0x4a3525, trimColor: 0xd4a44a, roofColor: 0x2b1e15, glowColor: 0xffcc70,
    tilt: 0.035,
    propType: 'books',
    owner: {
      name: '丽痕书店经理',
      role: '书店经理',
      avatar: '📚',
      robeColor: 0x3a281d,
      hairColor: 0x5c4b3d,
      greeting: '欢迎光临丽痕书店！书架一直堆到天花板——买完咒语书和魔药书，记得打开背包【翻阅研读】，这样才能真正学会咒语和魔药配方！（千万别问我《隐形术的隐形书》，进货后再也没找到过……）',
      rumors: [
        '《妖怪们的妖怪书》脾气暴躁，打开前一定要先轻抚它的书脊！',
        '学会《黑暗力量：自卫指南》里的荧光闪烁，才敢进古灵阁左边的翻倒巷哦。'
      ]
    },
    inventory: ['book_spells_1', 'book_dark_forces', 'book_spells_2', 'book_potions', 'book_advanced_potions', 'book_monster', 'book_beasts'],
    buybackCategories: []
  },
  {
    id: 'primpernelle',
    name: '普里姆珀内尔女士美容药剂店',
    enName: "Madam Primpernelle's Beautifying Potions",
    address: '对角巷 275 号',
    district: 'north',
    pos: { x: -10, z: -30 },
    facing: Math.PI / 2,
    doorOffset: { x: 4.1, z: 0 },
    width: 8.5, height: 9.0, depth: 7,
    wallColor: 0x7c435a, trimColor: 0xf4c2c2, roofColor: 0x4d2536, glowColor: 0xffb6d9,
    tilt: 0.045,
    propType: 'beauty',
    owner: {
      name: '普里姆珀内尔女士',
      role: '美容魔药名家',
      avatar: '💖',
      robeColor: 0x9b3b66,
      hairColor: 0xf5d0fe,
      greeting: '帮每一位女巫与男巫去除“肉瘤与烦恼”！我常年以 **1.5 倍高价** 收购优质【美容药剂】和【疥疮药水】，手艺好的魔药师在我这儿可赚了不少加隆呢！',
      rumors: [
        '自己喝一瓶美容药剂，全对角巷的老板都会忍不住给你打八五折哦。',
        '用银质天平熬出的药剂成色最棒！'
      ]
    },
    inventory: ['potion_beauty', 'ing_rose_oil'],
    buybackCategories: ['potion'],
    buybackMultiplier: 1.5
  },
  {
    id: 'scribbulus',
    name: '对角巷文具用品店',
    enName: 'Scribbulus Writing Instruments',
    address: '对角巷北侧',
    district: 'north',
    pos: { x: 10, z: -30 },
    facing: -Math.PI / 2,
    doorOffset: { x: -4.1, z: 0 },
    width: 8.5, height: 9.2, depth: 7,
    wallColor: 0x3b4d3b, trimColor: 0xc2b280, roofColor: 0x243024, glowColor: 0xffe8a3,
    tilt: -0.03,
    propType: 'stationery',
    owner: {
      name: '文具店老板',
      role: '羽毛笔与墨水匠人',
      avatar: '🪶',
      robeColor: 0x2f3e2f,
      hairColor: 0x6b7280,
      greeting: '野鸡羽毛笔、变色墨水、上等羊皮纸！买一套羽毛笔与变色墨水，再去南侧的《预言家日报》总办事处投稿，随时都能靠写魔法见闻赚稿费！',
      rumors: [
        '丽塔·斯基特最喜欢用速记羽毛笔，但我的变色墨水可正派多了。'
      ]
    },
    inventory: ['quill_ink'],
    buybackCategories: []
  },
  {
    id: 'gringotts',
    name: '古灵阁巫师银行',
    enName: 'Gringotts Wizarding Bank',
    address: '对角巷北侧尽头（中心广场）',
    district: 'plaza',
    pos: { x: 0, z: -60 },
    facing: 0, // 朝 +Z
    doorOffset: { x: 0, z: 7.5 },
    width: 18, height: 18, depth: 12,
    wallColor: 0xe8e4dc, trimColor: 0xc8a44d, roofColor: 0xd0ccc2, glowColor: 0xfff4cc,
    propType: 'gringotts',
    owner: {
      name: '古灵阁妖精主柜员',
      role: '高级妖精会计',
      avatar: '🪙',
      robeColor: 0x7f1d1d,
      hairColor: 0x27272a,
      greeting: '“请进，陌生人，不过你要当心贪得无厌会是什么下场……”出示你的金库钥匙吧。你还可以将随身携带的麻瓜英镑按官方汇率兑换为金加隆。',
      rumors: [
        '1 金加隆等于 17 银西可，1 银西可等于 29 铜纳特——这算术再简单不过了。',
        '713 号金库里的东西早就被海格先生取走了，别打听！'
      ]
    },
    specialAction: 'gringotts_bank',
    specialLabel: '🏦 办理金库取款与英镑兑换',
    inventory: [],
    buybackCategories: []
  },
  // === 对角巷南侧 ===
  {
    id: 'ollivanders',
    name: '奥利凡德魔杖商店',
    enName: 'Ollivanders: Makers of Fine Wands since 382 B.C.',
    address: '对角巷南侧',
    district: 'south',
    pos: { x: 24.5, z: -30 },
    facing: Math.PI / 2,
    doorOffset: { x: 4.1, z: 0 },
    width: 8.2, height: 9.6, depth: 7,
    wallColor: 0x2c2830, trimColor: 0xb89640, roofColor: 0x1d1a21, glowColor: 0xd8b4fe,
    tilt: 0.05,
    propType: 'ollivanders',
    owner: {
      name: '加里克·奥利凡德',
      role: '魔杖制作大师',
      avatar: '🪄',
      robeColor: 0x2e2a3b,
      hairColor: 0xe2e8f0,
      greeting: '你好啊……我一直在想什么时候能见到你。记住，是魔杖选择巫师。我们只使用三大至高杖芯：独角兽尾毛、凤凰尾羽和龙心弦。准备好开始选魔杖仪式了吗？',
      rumors: [
        '我记得我卖出的每一根魔杖。',
        '旧货铺里偶尔也能淘到二手魔杖，但别人的魔杖永远不会为你发挥出最好的效果。'
      ]
    },
    specialAction: 'wand_ceremony',
    specialLabel: '✨ 开启奥利凡德选魔杖仪式 (7 加隆)',
    inventory: [],
    buybackCategories: []
  },
  {
    id: 'magical_menagerie',
    name: '神奇动物商店',
    enName: 'Magical Menagerie',
    address: '对角巷南侧',
    district: 'south',
    pos: { x: 43.5, z: -30 },
    facing: -Math.PI / 2,
    doorOffset: { x: -4.1, z: 0 },
    width: 8.5, height: 9.2, depth: 7,
    wallColor: 0x6b4226, trimColor: 0xe69f38, roofColor: 0x3e2615, glowColor: 0xffb86c,
    tilt: -0.04,
    propType: 'menagerie',
    owner: {
      name: '神奇动物店女店员',
      role: '神奇动物专家',
      avatar: '🐈',
      robeColor: 0x7c4a2d,
      hairColor: 0x3b2314,
      greeting: '当心脚下，那只巨型橘色蜗牛正慢吞吞爬呢！姜黄猫、迷你蒲绒绒、大蟾蜍都在等你领养——它们在街上跟着你走时，鼻子可灵了，总能帮你刨出遗落的银西可和草药！',
      rumors: [
        '以前店里有只扁脸姜黄猫叫克鲁克山，最后被一位满头褐色浓密头发的小女巫买走了。',
        '喂点宠物强身剂，小家伙寻宝的劲头会翻倍！'
      ]
    },
    inventory: ['pet_ginger_cat', 'pet_pygmy_puff', 'pet_toad', 'pet_treats'],
    buybackCategories: []
  },
  {
    id: 'gambol_japes',
    name: '蹦跳嬉闹魔法笑话商店',
    enName: 'Gambol and Japes Wizarding Joke Shop',
    address: '对角巷南侧',
    district: 'south',
    pos: { x: 24.5, z: -14 },
    facing: Math.PI / 2,
    doorOffset: { x: 4.1, z: 0 },
    width: 8.5, height: 9.4, depth: 7,
    wallColor: 0x2c6e63, trimColor: 0xf4a261, roofColor: 0x1d4a42, glowColor: 0x5eead4,
    tilt: -0.04,
    propType: 'joke',
    owner: {
      name: '蹦跳嬉闹老板',
      role: '老牌恶作剧商人',
      avatar: '🎆',
      robeColor: 0x1f5c52,
      hairColor: 0xd97706,
      greeting: '费力拔博士的自动点火、见水开花神奇烟火！韦斯莱家那对双胞胎还没开店前，天天跑我这儿进货呢！买一盒在街头点燃试试看！',
      rumors: [
        '把戏坊开到 93 号后生意火得不得了，不过老顾客还是爱我的经典烟火！'
      ]
    },
    inventory: ['firework_filibuster'],
    buybackCategories: []
  },
  {
    id: 'twilfitt_tattings',
    name: '脱凡成衣店',
    enName: 'Twilfitt and Tattings',
    address: '对角巷南侧',
    district: 'south',
    pos: { x: 43.5, z: -14 },
    facing: -Math.PI / 2,
    doorOffset: { x: -4.1, z: 0 },
    width: 8.5, height: 10.4, depth: 7,
    wallColor: 0x1c2b24, trimColor: 0xc0c0c0, roofColor: 0x121c17, glowColor: 0x99f6e4,
    tilt: 0.025,
    propType: 'twilfitt',
    owner: {
      name: '脱凡成衣店长',
      role: '高级定制裁缝',
      avatar: '🎩',
      robeColor: 0x14261c,
      hairColor: 0xe5e7eb,
      greeting: '脱凡成衣店只服务有品位的巫师——纳西莎·马尔福夫人都赞不绝口。换上我们的丝绒礼服与搭扣尖顶帽，连翻倒巷的博金先生都会对你毕恭毕敬。',
      rumors: [
        '摩金夫人那儿不过是学生制服，真正的体面得看脱凡定制。'
      ]
    },
    inventory: ['robe_twilfitt'],
    buybackCategories: []
  },
  {
    id: 'daily_prophet',
    name: '《预言家日报》总办事处',
    enName: 'The Daily Prophet Office',
    address: '对角巷南侧',
    district: 'south',
    pos: { x: 24.5, z: 2 },
    facing: Math.PI / 2,
    doorOffset: { x: 4.1, z: 0 },
    width: 8.5, height: 10.6, depth: 7,
    wallColor: 0x3b3d42, trimColor: 0xe2c06b, roofColor: 0x232529, glowColor: 0xfef08a,
    tilt: 0.02,
    propType: 'prophet',
    owner: {
      name: '巴拿巴斯·古费',
      role: '《预言家日报》总编辑',
      avatar: '📰',
      robeColor: 0x334155,
      hairColor: 0x94a3b8,
      greeting: '头条！我们要轰动魔法世界的头条！只要你带着【羽毛笔与变色墨水】，随时可以把你在对角巷探索到的奇闻趣事投给我，每篇当场结算稿费加隆！',
      rumors: [
        '丽塔·斯基特又去挖大人物的八卦了，我这儿急缺真实有趣的街区特稿！'
      ]
    },
    specialAction: 'prophet_submit',
    specialLabel: '✍️ 投递对角巷见闻稿件赚加隆',
    inventory: [],
    buybackCategories: []
  },
  {
    id: 'secondhand_junk',
    name: '旧货铺与二手长袍店',
    enName: 'Second-Hand Robes & Junk Shop',
    address: '对角巷南侧',
    district: 'south',
    pos: { x: 43.5, z: 2 },
    facing: -Math.PI / 2,
    doorOffset: { x: -4.1, z: 0 },
    width: 8.5, height: 8.8, depth: 7,
    wallColor: 0x574b3a, trimColor: 0x8c7b65, roofColor: 0x362e23, glowColor: 0xfde68a,
    tilt: -0.055,
    propType: 'junk',
    owner: {
      name: '旧货铺老掌柜',
      role: '二手杂货商',
      avatar: '🧳',
      robeColor: 0x524739,
      hairColor: 0xd1d5db,
      greeting: '加隆紧张？来我这儿淘二手货准没错！补丁长袍、打折的二手旧魔杖都有。别小看二手长袍，韦斯莱兄弟见了说不定还会请你吃糖呢！',
      rumors: [
        '旧魔杖虽然偶尔会冒黑烟走火，但只要 2 加隆，应急绝对划算！'
      ]
    },
    inventory: ['robe_secondhand', 'wand_secondhand', 'book_spells_1'],
    buybackCategories: ['artifact', 'potion'],
    buybackMultiplier: 0.9
  },
  {
    id: 'weasleys_wheezes',
    name: '韦斯莱魔法把戏坊',
    enName: "Weasleys' Wizard Wheezes",
    address: '对角巷 93 号（南侧地标）',
    district: 'south',
    pos: { x: 34, z: 20 },
    facing: Math.PI, // 朝 -Z 面向整条南侧街道！
    doorOffset: { x: 0, z: -5.2 },
    width: 11.5, height: 13.5, depth: 8.5,
    wallColor: 0xe85d1a, trimColor: 0xa21caf, roofColor: 0x701a75, glowColor: 0xff4fd8,
    tilt: 0.02,
    propType: 'weasley',
    owner: {
      name: '弗雷德 & 乔治·韦斯莱',
      role: '穿品红长袍的双胞胎老板',
      avatar: '🎇',
      robeColor: 0xc026d3,
      hairColor: 0xd9480f,
      greeting: '欢迎来到对角巷 93 号——韦斯莱魔法把戏坊！“你为什么担心神秘人？你应该关心便秘仁！”尝尝 7 西可的金丝雀饼干，或者买一箱豪华爆燃烟火把整条街点亮！',
      rumors: [
        '吃下金丝雀饼干会瞬间变身金丝雀飞到半空俯瞰对角巷哦！',
        '要是穿着二手长袍来光顾，我们兄弟俩直接给你额外八折友情价！'
      ]
    },
    inventory: ['canary_cream', 'firework_weasley', 'pet_pygmy_puff', 'firework_filibuster'],
    buybackCategories: []
  },
  // === 翻倒巷 ===
  {
    id: 'borgin_burkes',
    name: '博金-博克商店',
    enName: 'Borgin and Burkes',
    address: '翻倒巷 13B 号',
    district: 'knockturn',
    pos: { x: -28, z: -14 },
    facing: Math.PI / 2,
    doorOffset: { x: 4.1, z: 0 },
    width: 9.0, height: 10.2, depth: 7.5,
    wallColor: 0x1a201e, trimColor: 0x3b4d3f, roofColor: 0x101413, glowColor: 0x34d399,
    tilt: -0.06,
    propType: 'borgin',
    owner: {
      name: '博金先生',
      role: '翻倒巷黑魔法古董商',
      avatar: '🕯️',
      robeColor: 0x18181b,
      hairColor: 0x9ca3af,
      greeting: '嘘……这位小客人走错壁炉了，还是专程来寻稀罕物的？我这儿摆着光荣之手、带血的纸牌和消失柜。如果你手头有【福灵剂】或其他稀世魔药，我愿出 **1.8 倍天价** 秘密收购……',
      rumors: [
        '没有【荧光闪烁】照亮路，一般巫师可不敢在翻倒巷待太久。',
        '买下光荣之手，黑暗中的一切都会为你而明。'
      ]
    },
    inventory: ['hand_of_glory', 'ing_ashwinder_egg', 'book_advanced_potions'],
    buybackCategories: ['potion', 'artifact'],
    buybackMultiplier: 1.8
  }
];

export function getShopById(id) {
  return SHOPS.find(s => s.id === id);
}
