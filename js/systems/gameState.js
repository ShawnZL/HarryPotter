import {
  ITEMS,
  POTION_RECIPES,
  HOGWARTS_CHECKLIST,
  toKnuts,
  fromKnuts,
  formatCurrency
} from '../data/itemsAndRecipes.js';

const SAVE_KEY = 'pottermore_diagon_3d_save_v1';

export function createDefaultState() {
  return {
    knuts: toKnuts(0, 12, 15),   // 开局口袋：0 加隆 12 西可 15 纳特
    mugglePounds: 50,            // 50 英镑（可在古灵阁兑换 10 加隆）
    vaultKnuts: toKnuts(85, 0, 0), // 古灵阁 687 号金库存款：85 加隆
    house: null,                 // 'gryffindor' | 'slytherin' | 'ravenclaw' | 'hufflepuff'
    housePoints: 0,
    brickWallOpened: false,
    inventory: {},               // { itemId: qty }
    equippedWand: null,          // itemId
    wandDetails: null,           // { wood, core, length, flex }
    equippedRobe: null,          // itemId
    equippedPet: null,           // itemId
    petName: '海德薇',
    petAffinity: 1,
    unlockedSpells: [],          // ['lumos', ...]
    unlockedRecipes: ['potion_wideye'],
    readBooks: [],
    strokedMonsterBook: false,
    collectedMoments: [],
    openedChests: [],
    visitedShops: [],
    answeredQuizzes: [],
    submittedArticles: 0,
    buffs: {
      speed: 0,
      charm: 0,
      luck: 0
    }
  };
}

export class GameStore {
  constructor() {
    this.state = this.load();
    this.listeners = new Set();
  }

  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      return { ...createDefaultState(), ...parsed, buffs: { speed: 0, charm: 0, luck: 0 } };
    } catch {
      return createDefaultState();
    }
  }

  save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
    } catch {}
  }

  reset() {
    this.state = createDefaultState();
    this.save();
    this.emit();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    this.save();
    this.listeners.forEach(fn => fn(this.state));
  }

  // === 货币系统 ===
  getWallet() {
    return fromKnuts(this.state.knuts);
  }

  canAfford(knuts) {
    return this.state.knuts >= knuts;
  }

  addMoney(knuts) {
    this.state.knuts = Math.max(0, Math.round(this.state.knuts + knuts));
    this.emit();
  }

  spendMoney(knuts) {
    if (!this.canAfford(knuts)) return false;
    this.state.knuts -= Math.round(knuts);
    this.emit();
    return true;
  }

  withdrawFromVault(galleons) {
    const req = toKnuts(galleons);
    const actual = Math.min(req, this.state.vaultKnuts);
    if (actual <= 0) return 0;
    this.state.vaultKnuts -= actual;
    this.state.knuts += actual;
    this.emit();
    return actual;
  }

  exchangePounds() {
    if (this.state.mugglePounds <= 0) return 0;
    // 5 英镑 = 1 金加隆（罗琳官方近似汇率）
    const galleons = Math.floor(this.state.mugglePounds / 5);
    const knuts = toKnuts(galleons);
    this.state.mugglePounds = 0;
    this.state.knuts += knuts;
    this.emit();
    return knuts;
  }

  // === 折扣计算（美容药剂 + 穿着二手长袍在韦斯莱把戏坊享友情价） ===
  getDiscountMultiplier(shopId) {
    let mult = 1.0;
    if (this.state.buffs.charm > 0) mult *= 0.85;
    if (shopId === 'weasleys_wheezes' && this.state.equippedRobe === 'robe_secondhand') {
      mult *= 0.8;
    }
    return mult;
  }

  getItemPriceForShop(itemId, shopId) {
    const item = ITEMS[itemId];
    if (!item) return 0;
    return Math.max(1, Math.round(item.priceKnuts * this.getDiscountMultiplier(shopId)));
  }

  // === 背包与装备 ===
  getQty(itemId) {
    return this.state.inventory[itemId] || 0;
  }

  addItem(itemId, qty = 1) {
    this.state.inventory[itemId] = (this.state.inventory[itemId] || 0) + qty;
    const item = ITEMS[itemId];
    if (item) {
      if (item.category === 'wand' && !this.state.equippedWand) this.state.equippedWand = itemId;
      if (item.category === 'robe' && !this.state.equippedRobe) this.state.equippedRobe = itemId;
      if (item.category === 'pet' && !this.state.equippedPet) this.state.equippedPet = itemId;
    }
    this.emit();
  }

  removeItem(itemId, qty = 1) {
    const cur = this.getQty(itemId);
    if (cur < qty) return false;
    this.state.inventory[itemId] = cur - qty;
    if (this.state.inventory[itemId] <= 0) delete this.state.inventory[itemId];
    this.emit();
    return true;
  }

  getBestCauldron() {
    if (this.getQty('cauldron_copper') > 0) return ITEMS.cauldron_copper;
    if (this.getQty('cauldron_brass') > 0) return ITEMS.cauldron_brass;
    if (this.getQty('cauldron_pewter') > 0) return ITEMS.cauldron_pewter;
    return null;
  }

  getScalesBonus() {
    if (this.getQty('scales_silver') > 0) return 1.35;
    if (this.getQty('scales_brass') > 0) return 1.0;
    return 0.85;
  }

  hasOwlPet() {
    const p = this.state.equippedPet;
    return p === 'pet_snowy_owl' || p === 'pet_tawny_owl' || this.getQty('pet_snowy_owl') > 0 || this.getQty('pet_tawny_owl') > 0;
  }

  // 研读书籍 -> 解锁咒语/魔药配方
  readBook(itemId) {
    const item = ITEMS[itemId];
    if (!item || item.category !== 'book') return null;
    if (item.needsStroke && !this.state.strokedMonsterBook) {
      return { bitten: true, msg: '啊呀！《妖怪们的妖怪书》猛地张开大嘴咬向你的手指！请先点击【轻抚书脊】安抚它！' };
    }
    const unlocked = [];
    if (item.unlocksSpells) {
      item.unlocksSpells.forEach(sp => {
        if (!this.state.unlockedSpells.includes(sp)) {
          this.state.unlockedSpells.push(sp);
          unlocked.push(`咒语`);
        }
      });
    }
    if (item.unlocksRecipes) {
      item.unlocksRecipes.forEach(rc => {
        if (!this.state.unlockedRecipes.includes(rc)) {
          this.state.unlockedRecipes.push(rc);
          unlocked.push(`魔药配方`);
        }
      });
    }
    if (!this.state.readBooks.includes(itemId)) {
      this.state.readBooks.push(itemId);
      this.state.housePoints += 10;
    }
    this.emit();
    return { bitten: false, excerpt: item.excerpt, unlocked };
  }

  // 霍格沃茨入学必备清单检查
  getChecklistProgress() {
    const ownedKeys = new Set();
    Object.keys(this.state.inventory).forEach(id => {
      if (this.state.inventory[id] > 0 && ITEMS[id]?.checklistKey) {
        ownedKeys.add(ITEMS[id].checklistKey);
      }
    });
    return HOGWARTS_CHECKLIST.map(c => ({
      ...c,
      done: ownedKeys.has(c.key)
    }));
  }

  tickBuffs(dt) {
    let changed = false;
    ['speed', 'charm', 'luck'].forEach(k => {
      if (this.state.buffs[k] > 0) {
        this.state.buffs[k] = Math.max(0, this.state.buffs[k] - dt);
        changed = true;
      }
    });
    return changed;
  }

  format(knuts) {
    return formatCurrency(knuts);
  }
}

export { POTION_RECIPES };
