import { toKnuts } from './itemsAndRecipes.js';

// Pottermore 发光探索光球（Moments）—— 散布在对角巷与翻倒巷各处
export const MOMENTS_ORBS = [
  {
    id: 'orb_brickwall',
    title: '上三横二：破釜酒吧的魔法砖墙',
    pos: { x: 2.2, y: 1.6, z: 39.5 },
    quote: '“欢迎，哈利，欢迎来对角巷。”——鲁伯·海格',
    lore: '破釜酒吧始建于 16 世纪初，由黛西·多德里奇创办。后院天井垃圾桶旁“往上数三块、再往横里数两块”的砖墙，是伦敦麻瓜世界与魔法世界最著名的隐秘大门。',
    rewardKnuts: toKnuts(0, 8),
    housePoints: 10
  },
  {
    id: 'orb_cauldron_stack',
    title: '帕特奇的魔力坩埚堆',
    pos: { x: -4.2, y: 1.8, z: 24.5 },
    quote: '“坩埚——各种尺寸——铜、黄铜、锡镴、银——自动搅拌——可折叠。”',
    lore: '在经典 Pottermore 魔药课中，锡镴（15加隆）、黄铜（21加隆）、铜制（25加隆）三种坩埚不仅材质不同，熬制速度也依次加快！',
    rewardKnuts: toKnuts(1, 0),
    rewardItem: 'ing_wormwood',
    housePoints: 10
  },
  {
    id: 'orb_apothecary_scent',
    title: '药店窗外的奇妙气味',
    pos: { x: -4.4, y: 1.7, z: 11.5 },
    quote: '“橱窗里摆满了一篓篓蝙蝠脾脏和鳗鱼眼珠……”',
    lore: '尽管药店门口总是飘散着臭鸡蛋与烂白菜的混合气味，几乎所有霍格沃茨学生都会来这里采购龙肝、独角兽角和有角鼻涕虫。',
    rewardKnuts: toKnuts(0, 10),
    rewardItem: 'ing_slugs',
    housePoints: 10
  },
  {
    id: 'orb_florean_umbrella',
    title: '福洛林的露天遮阳伞',
    pos: { x: 4.5, y: 1.8, z: 13.5 },
    quote: '“一个让我感到内疚的人，因为这都是我的错。”——J.K. 罗琳',
    lore: '福洛林·福斯科是前霍格沃茨校长德克斯特·福斯科的后代。罗琳在 Pottermore 透露，原计划由他为哈利揭示老魔杖与拉文克劳冠冕的秘密，后来虽改写剧情，却始终对他的遭遇深感内疚。',
    rewardKnuts: toKnuts(0, 12),
    housePoints: 15
  },
  {
    id: 'orb_quidditch_window',
    title: '光轮 2000 的耀眼光芒',
    pos: { x: 4.6, y: 2.0, z: -2.0 },
    quote: '“瞧啊，最新的光轮 2000！”',
    lore: '每逢开学季，魁地奇精品店橱窗外总是挤满把鼻子贴在玻璃上的小巫师。1991 年是光轮 2000，1993 年则是令哈利魂牵梦萦的火弩箭。',
    rewardKnuts: toKnuts(1, 2),
    housePoints: 10
  },
  {
    id: 'orb_owl_post',
    title: '咿啦猫头鹰商店的羽翼',
    pos: { x: -4.6, y: 2.3, z: -16.5 },
    quote: '“一只美丽的雪枭，在昏暗的店堂里眨着琥珀色的大眼睛。”',
    lore: '对角巷 521 号的咿啦猫头鹰商店出售草枭、褐枭、鸣角枭、灰林枭和稀有的雪枭。海格曾在这里买下海德薇送给哈利作为十一岁生日礼物。',
    rewardKnuts: toKnuts(1, 0),
    housePoints: 15
  },
  {
    id: 'orb_flourish_invisible',
    title: '消失的《隐形术的隐形书》',
    pos: { x: 4.6, y: 1.9, z: -15.5 },
    quote: '“我们花大价钱进了一批《隐形术的隐形书》，结果再也没找到它们！”',
    lore: '丽痕书店的对角巷经理最头疼两件事：咬人的《妖怪们的妖怪书》，以及永远找不到的《隐形术的隐形书》。',
    rewardKnuts: toKnuts(0, 15),
    rewardItem: 'ing_beetle_eyes',
    housePoints: 15
  },
  {
    id: 'orb_gringotts_poem',
    title: '古灵阁银门警戒诗',
    pos: { x: 0, y: 2.4, z: -48.5 },
    quote: '“窃贼啊，你已经受到警告，当心招来的不是宝藏，而是恶报。”',
    lore: '古灵阁由妖精古灵戈特创办，按照民间传说，它是对角巷最古老的雪白大理石建筑。地下数英里深处的 713 号金库曾存放过魔法石。',
    rewardKnuts: toKnuts(2, 0),
    housePoints: 20
  },
  {
    id: 'orb_ollivanders_382bc',
    title: '公元前 382 年的魔杖世家',
    pos: { x: 29.2, y: 1.8, z: -30.0 },
    quote: '“奥利凡德：自公元前三百八十二年即制作精良魔杖。”',
    lore: '奥利凡德家族随罗马人来到不列颠，至今已有两千多年历史。狭小的店堂里从地板到天花板堆满上千个魔杖长盒，每一根都在等待命中注定的巫师。',
    rewardKnuts: toKnuts(1, 5),
    housePoints: 15
  },
  {
    id: 'orb_menagerie_crookshanks',
    title: '神奇动物店的扁脸姜黄猫',
    pos: { x: 38.6, y: 1.7, z: -29.5 },
    quote: '“那只姜黄猫在这里待了好久，没人要它……”',
    lore: '赫敏在神奇动物商店买下了拥有猫狸子血统的克鲁克山。店里还售卖巨型橘色蜗牛、火螃蟹、变形兔和深受女巫喜爱的蒲绒绒。',
    rewardKnuts: toKnuts(0, 14),
    rewardItem: 'ing_rose_oil',
    housePoints: 15
  },
  {
    id: 'orb_daily_prophet',
    title: '《预言家日报》的印刷机',
    pos: { x: 29.5, y: 1.9, z: 2.0 },
    quote: '“只要能登上头版，哪怕把猫头鹰累趴下也在所不惜！”',
    lore: '位于对角巷南侧、紧邻惠滋·哈德图书公司。总编辑巴拿巴斯·古费掌管着英国魔法界最具影响力的报纸，金妮·波特战后也曾在此担任魁地奇高级通讯员。',
    rewardKnuts: toKnuts(1, 0),
    housePoints: 10
  },
  {
    id: 'orb_weasley_93',
    title: '对角巷 93 号：把戏坊的奇迹',
    pos: { x: 34.0, y: 2.2, z: 12.2 },
    quote: '“这里仍然五光十色，摆放着旋转、抽动、闪烁、跳跃和尖叫的商品。”',
    lore: '弗雷德与乔治用三强争霸赛的一千加隆奖金买下对角巷 93 号。即便在黑魔头归来的阴郁岁月里，把戏坊依然是对角巷最耀眼、最令人开怀的灯塔。',
    rewardKnuts: toKnuts(1, 8),
    rewardItem: 'ing_fairy_wings',
    housePoints: 20
  },
  {
    id: 'orb_knockturn_arch',
    title: '幽暗分叉：翻倒巷拱门',
    pos: { x: -16.5, y: 2.0, z: -42.0 },
    quote: '“千万别念错对角巷的发音，否则飞路网会把你送进翻倒巷！”',
    lore: '1992 年，哈利因吸了一口烟灰把 Diagon Alley 念成了 Diagonally，结果一头栽进了翻倒巷 13B 号博金-博克商店的壁炉。',
    rewardKnuts: toKnuts(1, 10),
    housePoints: 20
  },
  {
    id: 'orb_borgin_curios',
    title: '翻倒巷 13B：光荣之手与消失柜',
    pos: { x: -22.5, y: 1.8, z: -14.0 },
    quote: '“天鹅绒软垫上摆着一只干瘪的手，旁边是一副带血的纸牌……”',
    lore: '博金-博克是翻倒巷最臭名昭著的黑魔法古董店。年轻的汤姆·里德尔从霍格沃茨毕业后，曾在这里担任店员专门搜罗稀世黑魔法遗物。',
    rewardKnuts: toKnuts(2, 5),
    rewardItem: 'ing_ashwinder_egg',
    housePoints: 25
  }
];

// 需要【阿拉霍洞开 Alohomora】开启的 4 个街头隐藏魔法宝箱
export const LOCKED_CHESTS = [
  {
    id: 'chest_north_alley',
    name: '药店旁遗落的黄铜宝箱',
    pos: { x: -5.3, y: 0.45, z: 18.5 },
    rewardKnuts: toKnuts(4, 0),
    rewardItem: 'ing_fairy_wings',
    desc: '里面装着几枚陈年加隆与一瓶保存完好的仙子翅膀！'
  },
  {
    id: 'chest_gringotts_side',
    name: '古灵阁石阶旁的妖精铁箱',
    pos: { x: 8.8, y: 0.45, z: -50.5 },
    rewardKnuts: toKnuts(5, 5),
    rewardItem: 'ing_rose_oil',
    desc: '箱子里闪着金光——足足 5 加隆 5 西可与玫瑰精油！'
  },
  {
    id: 'chest_south_junk',
    name: '旧货铺门前的上锁旧木箱',
    pos: { x: 38.2, y: 0.45, z: 7.5 },
    rewardKnuts: toKnuts(3, 10),
    rewardItem: 'firework_filibuster',
    desc: '翻出了 3 加隆 10 西可和一盒完好的费力拔神奇烟火！'
  },
  {
    id: 'chest_knockturn_dark',
    name: '翻倒巷暗影里的黑铁匣',
    pos: { x: -22.8, y: 0.45, z: 2.0 },
    rewardKnuts: toKnuts(7, 0),
    rewardItem: 'ing_ashwinder_egg',
    desc: '在暗巷中开锁成功！收获 7 加隆与一枚滚烫的火灰蛇蛋！'
  }
];

// 福洛林·福斯科的魔法史有奖问答
export const FLOREAN_QUIZZES = [
  {
    q: '要从破釜酒吧后院天井打开进入对角巷的砖墙，应该从垃圾桶起怎么敲击墙砖？',
    options: ['往上数三块，再往横里数两块', '往上数两块，再往横里数三块', '连续敲击正中央四下'],
    answer: 0
  },
  {
    q: '在英国巫师货币体系中，1 枚金加隆等于多少枚银西可？',
    options: ['12 枚', '17 枚', '29 枚'],
    answer: 1
  },
  {
    q: '奥利凡德魔杖商店的剥落金字招牌上写着，他们从哪一年起即制作精良魔杖？',
    options: ['公元 1066 年', '公元前 382 年', '公元 1692 年'],
    answer: 1
  },
  {
    q: '弗雷德与乔治创办的韦斯莱魔法把戏坊，位于对角巷几号？',
    options: ['对角巷 18a 号', '对角巷 93 号', '对角巷 275 号'],
    answer: 1
  },
  {
    q: '《妖怪们的妖怪书》非常凶猛，必须怎么做才能让它乖乖安静下来？',
    options: ['用火焰熊熊烤一下', '轻轻抚摸它的书脊', '大声念出它的书名'],
    answer: 1
  },
  {
    q: '1992 年哈利因为吸了一嘴烟灰念错了“对角巷”，结果通过飞路网掉进了哪家店？',
    options: ['翻倒巷 13B 博金-博克商店', '破釜酒吧壁炉', '丽痕书店阁楼'],
    answer: 0
  }
];

// 街头路人（NPC）的生动气泡台词与搭话内容
export const CROWD_CHATTER = {
  student: [
    '听说魁地奇精品店橱窗里摆着最新的光轮 2000！',
    '我的霍格沃茨课本清单还差《千种神奇草药及蕈类》……',
    '刚才丽痕书店那本《妖怪书》差点咬到我的手指！',
    '真希望今年分院帽能把我分进格兰芬多！',
    '拉文克劳的学长说维泽埃克的月球仪超酷！',
    '快走，福洛林冰淇淋店今天有坚果花生酱圣代！',
    '韦斯莱魔法把戏坊的 7 西可金丝雀饼干太好玩了！',
    '别往古灵阁左边的暗巷走，妈妈说翻倒巷里全是怪人！'
  ],
  wizard: [
    '古灵阁今天排队排到台阶外面啦。',
    '1 加隆换 17 西可，我每次买完药材都算得头晕。',
    '听说对角巷 275 号的美容药剂店正在高价收优质魔药呢。',
    '这鹅卵石路走了几百年，建筑歪成那样居然还稳稳当当！',
    '刚在《预言家日报》看到头版新闻，魔法部又发新通告了。',
    '摩金夫人家的自熨烫长袍确实比自己施咒省事得多。',
    '刚才看见一只雪枭从丽痕书店屋顶掠过，真漂亮！'
  ],
  knockturn: [
    '嘘……陌生面孔，你走错街区了吧？',
    '没点亮荧光闪烁就敢逛翻倒巷，胆子倒不小……',
    '博金先生只对稀世古董和高级魔药感兴趣。',
    '嘿，小心脚下的阴影，这儿可不是阳光明媚的对角巷北侧。'
  ],
  cheer: [
    '哇！！太精彩的魔法烟花了！！',
    '梅林的胡子啊，快看天上！！',
    '韦斯莱家的烟火永远不会让人失望！',
    '好厉害的施法！霍格沃茨未来的骄傲！'
  ],
  petReact: [
    '天哪，你这只魔法宠物太可爱了！',
    '它在跟着你走呢！记得多买点宠物零食喂它呀！'
  ],
  nobleReact: [
    '哟，脱凡成衣店的定制丝绒礼服？真是位体面的巫师！'
  ]
};
