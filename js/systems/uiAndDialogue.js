import {
  ITEMS,
  SPELLS,
  WAND_WOODS,
  WAND_CORES,
  WAND_FLEXIBILITIES,
  HOGWARTS_HOUSES,
  formatCurrency,
  toKnuts
} from '../data/itemsAndRecipes.js';
import { SHOPS, getShopById } from '../data/shopsData.js';
import { FLOREAN_QUIZZES } from '../data/momentsLore.js';
import { magicAudio } from '../audio/magicAudio.js';

export function createUIController({
  store,
  potionWorkbench,
  onUseWorldItem,
  onEquipChanged,
  onTeleportShop,
  onModalToggle
}) {
  const modalBackdrop = document.getElementById('pm-modal-backdrop');
  const modalBox = document.getElementById('pm-modal-box');
  const toastHost = document.getElementById('pm-toast-host');
  const mapCanvas = document.getElementById('pm-minimap');
  const mapCtx = mapCanvas.getContext('2d');

  let currentModal = null;
  let wandAnswers = [];

  function notify(msg, type = 'info') {
    // 限制同时最多显示 2 条，避免遮挡 3D 视野
    while (toastHost.children.length >= 2) {
      toastHost.firstElementChild.remove();
    }
    const el = document.createElement('div');
    el.className = `pm-toast ${type}`;
    el.textContent = msg;
    toastHost.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 300);
    }, 3400);
  }

  function openModal(htmlOrRenderer) {
    currentModal = htmlOrRenderer;
    modalBackdrop.classList.add('open');
    onModalToggle(true);
    if (typeof htmlOrRenderer === 'function') {
      htmlOrRenderer(modalBox);
    } else {
      modalBox.innerHTML = htmlOrRenderer;
    }
    bindCloseHandlers();
  }

  function closeModal() {
    currentModal = null;
    modalBackdrop.classList.remove('open');
    onModalToggle(false);
  }

  function bindCloseHandlers() {
    modalBox.querySelectorAll('[data-close]').forEach(btn => {
      btn.addEventListener('click', closeModal);
    });
  }

  modalBackdrop.addEventListener('click', e => {
    if (e.target === modalBackdrop) closeModal();
  });

  // === 更新顶部 HUD（加隆钱包、学院分、咒语栏、Buff 状态） ===
  function updateHUD() {
    const { g, s, k } = store.getWallet();
    document.getElementById('hud-galleons').textContent = g;
    document.getElementById('hud-sickles').textContent = s;
    document.getElementById('hud-knuts').textContent = k;
    document.getElementById('hud-points').textContent = store.state.housePoints;

    const checklist = store.getChecklistProgress();
    const doneCount = checklist.filter(c => c.done).length;
    document.getElementById('hud-checklist').textContent = `${doneCount}/${checklist.length}`;

    // 学院徽章显示
    const houseBadge = document.getElementById('hud-house-badge');
    if (houseBadge) {
      const h = store.state.house ? HOGWARTS_HOUSES[store.state.house] : null;
      if (h) {
        houseBadge.textContent = `${h.icon} ${h.name}`;
        houseBadge.style.background = h.color;
        houseBadge.style.borderColor = h.accent;
      } else {
        houseBadge.textContent = '🎩 未分院';
        houseBadge.style.background = 'rgba(45, 36, 58, 0.9)';
        houseBadge.style.borderColor = 'rgba(230, 194, 107, 0.5)';
      }
    }

    // 动态新手导览目标
    const questEl = document.getElementById('hud-quest-tip');
    if (questEl) {
      const st = store.state;
      let tip = '🎉 已完成核心新手引导！继续收集光球、熬药暴富或放烟花吧！';
      if (!st.brickWallOpened) tip = '① 靠近前方发光砖墙，按 [E]/点击打开对角巷大门';
      else if (st.vaultKnuts >= toKnuts(85) && st.mugglePounds > 0) tip = '② 沿北侧主街直行到尽头【古灵阁】取钱兑加隆';
      else if (!st.equippedWand) tip = '③ 从古灵阁右转去南侧【奥利凡德】挑选专属魔杖';
      else if (st.unlockedSpells.length === 0) tip = '④ 去【丽痕书店】买咒语书并在行李箱 [B] 研读';
      else if (!st.equippedPet) tip = '⑤ 去【咿啦猫头鹰】或【神奇动物店】领养 3D 宠物';
      else if (!st.house) tip = '⑥ 点击右上角【🎩 分院仪式】戴上分院帽确定学院！';
      else if (!st.visitedShops.includes('borgin_burkes')) tip = '⑦ 按 [1] 点亮荧光闪烁，探访【翻倒巷 13B 博金-博克】';
      questEl.textContent = tip;
    }

    // 咒语快捷栏
    const spellBar = document.getElementById('pm-spell-bar');
    spellBar.innerHTML = Object.values(SPELLS).map(sp => {
      const unlocked = store.state.unlockedSpells.includes(sp.id);
      const hasWand = !!store.state.equippedWand;
      return `<button class="pm-spell-slot ${unlocked && hasWand ? 'ready' : 'locked'}" data-cast="${sp.id}" title="${sp.desc}">
        <span class="key">${sp.key}</span>
        <span class="ico">${sp.icon}</span>
        <span class="lbl">${unlocked ? sp.name : '未研读'}</span>
      </button>`;
    }).join('');

    // Buff 显示
    const buffEl = document.getElementById('pm-buff-bar');
    const buffs = [];
    if (store.state.buffs.speed > 0) buffs.push(`⚡ 提神疾行 ${Math.ceil(store.state.buffs.speed)}s`);
    if (store.state.buffs.charm > 0) buffs.push(`💖 魅力 85折 ${Math.ceil(store.state.buffs.charm)}s`);
    if (store.state.buffs.luck > 0) buffs.push(`✨ 福灵剂幸运 ${Math.ceil(store.state.buffs.luck)}s`);
    buffEl.innerHTML = buffs.map(b => `<span class="pm-buff-pill">${b}</span>`).join('');
  }

  // === 动态情境老板台词（根据穿着/宠物/魔杖变化） ===
  function getContextualGreeting(shop) {
    const st = store.state;
    if (shop.id === 'twilfitt_tattings' && st.equippedRobe === 'robe_twilfitt') {
      return '啊，尊贵的脱凡丝绒礼服！您的品位简直无可挑剔，请随意挑选。';
    }
    if (shop.id === 'twilfitt_tattings' && st.equippedRobe === 'robe_secondhand') {
      return '嗯哼……二手长袍？好吧，只要你的加隆够数，脱凡成衣店依然欢迎你换上一身真正的行头。';
    }
    if (shop.id === 'weasleys_wheezes' && st.equippedRobe === 'robe_secondhand') {
      return '嘿！瞧这件亲切的手工补丁长袍——简直像我们罗恩穿过的！今天全场给你打【八折友情价】！';
    }
    if (shop.id === 'borgin_burkes' && st.equippedRobe === 'robe_twilfitt') {
      return '哦呀，穿脱凡礼服的体面大人物光临翻倒巷 13B！博金随时恭候，您的稀有魔药我一律按 1.8 倍天价收购。';
    }
    if (shop.id === 'ollivanders' && st.wandDetails) {
      const w = st.wandDetails;
      return `啊，我记得你的魔杖——${w.wood}，${w.core}，${w.length}英寸，${w.flex}。它和你配合得还顺手吗？`;
    }
    if ((shop.id === 'eeylops_owls' || shop.id === 'magical_menagerie') && st.equippedPet) {
      return `哎呀，你的【${st.petName}】真精神！记得常备些宠物坚果或强身剂，它开心了会更卖力帮你找宝藏哦。`;
    }
    return shop.owner.greeting;
  }

  // === 打开店铺与店老板对话界面 ===
  function openShop(shopId, isOwlPost = false) {
    const shop = getShopById(shopId);
    if (!shop) return;
    if (!store.state.visitedShops.includes(shopId)) {
      store.state.visitedShops.push(shopId);
      store.emit();
    }
    magicAudio.playDoorBell();

    let activeTab = 'buy';
    let rumorIdx = 0;

    function renderShop(box) {
      const discount = store.getDiscountMultiplier(shop.id);
      const greeting = isOwlPost
        ? `🦉 你的猫头鹰【${store.state.petName}】已飞抵【${shop.name}】，正等待你远程下单！`
        : getContextualGreeting(shop);

      const buyHtml = shop.inventory.length === 0
        ? `<p class="pm-empty">本店不直接陈列普通货架商品，请使用上方特色业务按钮与老板互动。</p>`
        : shop.inventory.map(itemId => {
            const item = ITEMS[itemId];
            const price = store.getItemPriceForShop(itemId, shop.id);
            const owned = store.getQty(itemId);
            const afford = store.canAfford(price);
            return `<div class="pm-item-row">
              <div class="pm-item-info">
                <div class="pm-item-title">${item.icon} <strong>${item.name}</strong> ${owned > 0 ? `<span class="pm-owned">已拥有 ×${owned}</span>` : ''}</div>
                <div class="pm-item-desc">${item.desc}</div>
              </div>
              <div class="pm-item-act">
                <div class="pm-price">${formatCurrency(price)}${discount < 1 ? ' <span class="pm-disc">折</span>' : ''}</div>
                <button class="pm-btn small primary" data-buy="${itemId}" ${afford ? '' : 'disabled'}>购买</button>
              </div>
            </div>`;
          }).join('');

      // 收购列表（魔药 / 奇物跨店变现）
      const sellableIds = Object.keys(store.state.inventory).filter(id => {
        const it = ITEMS[id];
        return it && store.getQty(id) > 0 && shop.buybackCategories?.includes(it.category);
      });
      const mult = (shop.buybackMultiplier || 1.0) * store.getScalesBonus();
      const sellHtml = sellableIds.length === 0
        ? `<p class="pm-empty">背包中暂无本店收购的【${shop.buybackCategories?.join('/')}】类物品。你可以先去熬制魔药再来这里高价出售！</p>`
        : sellableIds.map(id => {
            const it = ITEMS[id];
            const sellPrice = Math.round(it.priceKnuts * mult);
            return `<div class="pm-item-row">
              <div class="pm-item-info">
                <div class="pm-item-title">${it.icon} <strong>${it.name}</strong> <span class="pm-owned">拥有 ×${store.getQty(id)}</span></div>
                <div class="pm-item-desc">收购倍率：${Math.round((shop.buybackMultiplier || 1) * 100)}%（含天平品质加成）</div>
              </div>
              <div class="pm-item-act">
                <div class="pm-price sell">+${formatCurrency(sellPrice)}</div>
                <button class="pm-btn small" data-sell="${id}" data-sellprice="${sellPrice}">出售 1 个</button>
              </div>
            </div>`;
          }).join('');

      box.innerHTML = `
        <div class="pm-modal-header">
          <div>
            <h3>${shop.owner.avatar} ${shop.name} <span class="pm-addr">${shop.address}</span></h3>
            <p class="pm-sub">${shop.enName} · 店主：${shop.owner.name}（${shop.owner.role}）</p>
          </div>
          <button class="pm-close" data-close>✕</button>
        </div>

        <div class="pm-dialogue-card">
          <div class="pm-npc-badge">${shop.owner.avatar}</div>
          <div class="pm-npc-speech">
            <p id="pm-shop-speech">“${greeting}”</p>
            <div class="pm-dialogue-actions">
              <button class="pm-chip" id="pm-ask-rumor">💬 打听街区消息与贴士</button>
              ${shop.id === 'leaky_cauldron' ? `<button class="pm-chip" id="pm-talking-mirror">🪞 照照会说话的镜子</button>` : ''}
              ${shop.specialAction ? `<button class="pm-chip accent" id="pm-special-act">${shop.specialLabel}</button>` : ''}
            </div>
          </div>
        </div>

        <div class="pm-tabs">
          <button class="pm-tab ${activeTab === 'buy' ? 'active' : ''}" data-tab="buy">🛍️ 柜台选购 (${shop.inventory.length})</button>
          ${shop.buybackCategories?.length ? `<button class="pm-tab ${activeTab === 'sell' ? 'active' : ''}" data-tab="sell">💰 出售魔药/奇物 (${sellableIds.length})</button>` : ''}
        </div>

        <div class="pm-item-list">
          ${activeTab === 'buy' ? buyHtml : sellHtml}
        </div>
      `;

      bindCloseHandlers();

      box.querySelector('#pm-ask-rumor')?.addEventListener('click', () => {
        const rumors = shop.owner.rumors || ['对角巷今天真热闹！'];
        const line = rumors[rumorIdx % rumors.length];
        rumorIdx++;
        box.querySelector('#pm-shop-speech').textContent = `“${line}”`;
        magicAudio.playBubble();
      });

      box.querySelector('#pm-talking-mirror')?.addEventListener('click', () => {
        const st = store.state;
        const robeDesc = st.equippedRobe ? ITEMS[st.equippedRobe].name : '麻瓜便装';
        const houseDesc = st.house ? HOGWARTS_HOUSES[st.house].name : '还没分院的小家伙';
        const petDesc = st.equippedPet ? `带着一只神气的【${st.petName}】` : '身边还缺个毛茸茸的伙伴';
        const mirrorLine = `🪞 会说话的镜子打量着你：“把衬衫塞进裤子里，邋遢鬼！不过嘛——穿着【${robeDesc}】的${houseDesc}，${petDesc}，今天气色倒是不赖！”`;
        box.querySelector('#pm-shop-speech').textContent = mirrorLine;
        magicAudio.playMagicChime([440, 554, 659]);
      });

      box.querySelector('#pm-special-act')?.addEventListener('click', () => {
        if (shop.specialAction === 'gringotts_bank') openGringotts();
        else if (shop.specialAction === 'wand_ceremony') openWandCeremony();
        else if (shop.specialAction === 'potion_bench') openModal(b => { potionWorkbench.render(b); bindCloseHandlers(); });
        else if (shop.specialAction === 'florean_quiz') openFloreanQuiz();
        else if (shop.specialAction === 'prophet_submit') handleProphetSubmit();
      });

      box.querySelectorAll('[data-tab]').forEach(t => {
        t.addEventListener('click', () => {
          activeTab = t.dataset.tab;
          renderShop(box);
        });
      });

      box.querySelectorAll('[data-buy]').forEach(btn => {
        btn.addEventListener('click', () => {
          const itemId = btn.dataset.buy;
          const price = store.getItemPriceForShop(itemId, shop.id);
          if (!store.spendMoney(price)) {
            notify('加隆不足！请前往古灵阁取款，或熬制魔药、探索光球赚取加隆。', 'warn');
            return;
          }
          store.addItem(itemId, 1);
          magicAudio.playCoin();
          notify(`🪙 购买成功：【${ITEMS[itemId].name}】（花费 ${formatCurrency(price)}）`, 'success');
          onEquipChanged();
          renderShop(box);
        });
      });

      box.querySelectorAll('[data-sell]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.sell;
          const earn = Number(btn.dataset.sellprice);
          if (store.removeItem(id, 1)) {
            store.addMoney(earn);
            magicAudio.playCoin();
            notify(`💰 出售【${ITEMS[id].name}】成功！入账 ${formatCurrency(earn)}！`, 'success');
            renderShop(box);
          }
        });
      });
    }

    openModal(renderShop);
  }

  // === 古灵阁银行柜台 ===
  function openGringotts() {
    function renderBank(box) {
      const vault = formatCurrency(store.state.vaultKnuts);
      const pocket = formatCurrency(store.state.knuts);
      box.innerHTML = `
        <div class="pm-modal-header">
          <div>
            <h3>🏦 古灵阁巫师银行 · 687 号金库</h3>
            <p class="pm-sub">“窃贼啊，你已经受到警告，当心招来的不是宝藏，而是恶报。”</p>
          </div>
          <button class="pm-close" data-close>✕</button>
        </div>
        <div class="pm-card-box">
          <p>💼 随身钱袋：<strong>${pocket}</strong></p>
          <p>🔐 687 号金库余额：<strong>${vault}</strong></p>
          <p>💷 随身麻瓜英镑：<strong>£${store.state.mugglePounds}</strong>（汇率：£5 = 1 金加隆）</p>
          <div class="pm-btn-row" style="margin-top:14px;">
            <button class="pm-btn primary" data-wd="15" ${store.state.vaultKnuts < toKnuts(15) ? 'disabled' : ''}>提取 15 加隆</button>
            <button class="pm-btn primary" data-wd="40" ${store.state.vaultKnuts < toKnuts(40) ? 'disabled' : ''}>提取 40 加隆</button>
            <button class="pm-btn" data-wd="999" ${store.state.vaultKnuts <= 0 ? 'disabled' : ''}>全部提取</button>
            <button class="pm-btn" id="pm-exch" ${store.state.mugglePounds <= 0 ? 'disabled' : ''}>💷 兑换全部英镑</button>
          </div>
        </div>
      `;
      bindCloseHandlers();
      box.querySelectorAll('[data-wd]').forEach(btn => {
        btn.addEventListener('click', () => {
          const got = store.withdrawFromVault(Number(btn.dataset.wd));
          if (got > 0) {
            magicAudio.playCoin();
            notify(`🪙 妖精为你从 687 号金库取出 ${formatCurrency(got)}！`, 'success');
            renderBank(box);
          }
        });
      });
      box.querySelector('#pm-exch')?.addEventListener('click', () => {
        const got = store.exchangePounds();
        if (got > 0) {
          magicAudio.playCoin();
          notify(`🪙 50 英镑已成功兑换为 ${formatCurrency(got)}！`, 'success');
          renderBank(box);
        }
      });
    }
    openModal(renderBank);
  }

  // === 奥利凡德 3 步选魔杖仪式 ===
  function openWandCeremony() {
    wandAnswers = [];
    const steps = [
      { q: '你最向往哪种魔法品质？', opts: ['无畏与正义的守护', '深邃的智慧与探索', '治愈、包容与创造', '炽热的野心与突破'] },
      { q: '若在禁林岔路口遇到一道神秘微光，你会？', opts: ['握紧魔杖迎面走去', '观察星象与符文再行动', '寻找周围的神奇动物同行'] },
      { q: '你更偏爱哪种魔杖手感？', opts: ['轻快灵活、出招迅捷', '沉稳扎实、魔力浑厚'] }
    ];

    function renderStep(box) {
      const idx = wandAnswers.length;
      if (idx < steps.length) {
        const st = steps[idx];
        box.innerHTML = `
          <div class="pm-modal-header">
            <div>
              <h3>🪄 奥利凡德选魔杖仪式 (${idx + 1}/${steps.length})</h3>
              <p class="pm-sub">加里克·奥利凡德正用银色的眼睛仔细端详着你……</p>
            </div>
            <button class="pm-close" data-close>✕</button>
          </div>
          <div class="pm-card-box">
            <h4>${st.q}</h4>
            <div class="pm-quiz-opts">
              ${st.opts.map((o, i) => `<button class="pm-btn" data-ans="${i}">${o}</button>`).join('')}
            </div>
          </div>
        `;
        bindCloseHandlers();
        box.querySelectorAll('[data-ans]').forEach(b => {
          b.addEventListener('click', () => {
            wandAnswers.push(Number(b.dataset.ans));
            magicAudio.playBubble();
            renderStep(box);
          });
        });
      } else {
        const wood = WAND_WOODS[(wandAnswers[0] + wandAnswers[1]) % WAND_WOODS.length];
        const core = WAND_CORES[wandAnswers[1] % WAND_CORES.length];
        const length = (10.5 + (wandAnswers[0] + wandAnswers[2]) * 0.75).toFixed(2);
        const flex = WAND_FLEXIBILITIES[(wandAnswers[0] + wandAnswers[2]) % WAND_FLEXIBILITIES.length];
        const price = toKnuts(7);
        const afford = store.canAfford(price);

        magicAudio.playMagicChime();
        box.innerHTML = `
          <div class="pm-modal-header">
            <div>
              <h3>✨ 魔杖选择了你！</h3>
              <p class="pm-sub">一束温暖的金色火星从杖尖迸发，照亮了满屋尘封的魔杖盒！</p>
            </div>
            <button class="pm-close" data-close>✕</button>
          </div>
          <div class="pm-card-box">
            <h4>🪄 ${wood.name} · ${core.name}</h4>
            <p><strong>长度与弹性：</strong>${length} 英寸，${flex}</p>
            <p class="pm-desc">🌳 ${wood.trait}</p>
            <p class="pm-desc">✨ ${core.trait}</p>
            <div class="pm-btn-row" style="margin-top:14px;">
              <button class="pm-btn primary" id="pm-claim-wand" ${afford ? '' : 'disabled'}>
                支付 7 加隆领走我的专属魔杖
              </button>
              ${!afford ? '<span class="pm-warn">加隆不足 7 枚，请先去古灵阁取款！</span>' : ''}
            </div>
          </div>
        `;
        bindCloseHandlers();
        box.querySelector('#pm-claim-wand')?.addEventListener('click', () => {
          if (store.spendMoney(price)) {
            store.state.wandDetails = { wood: wood.name, core: core.name, length, flex };
            store.addItem('wand_ollivander', 1);
            store.state.equippedWand = 'wand_ollivander';
            store.state.housePoints += 25;
            store.emit();
            magicAudio.playCoin();
            onEquipChanged();
            notify(`🪄 恭喜拥有你的专属魔杖：${wood.name}，${core.name}！（学院分 +25）`, 'success');
            closeModal();
          }
        });
      }
    }
    openModal(renderStep);
  }

  // === 福洛林魔法史有奖问答 ===
  function openFloreanQuiz() {
    const remaining = FLOREAN_QUIZZES.map((q, i) => ({ ...q, idx: i })).filter(q => !store.state.answeredQuizzes.includes(q.idx));
    if (remaining.length === 0) {
      notify('🎓 你已经答对了福洛林的全部魔法史谜题，真是拉文克劳级别的博学！', 'success');
      return;
    }
    const q = remaining[0];
    openModal(box => {
      box.innerHTML = `
        <div class="pm-modal-header">
          <div>
            <h3>🍨 福洛林·福斯科的魔法史问答</h3>
            <p class="pm-sub">答对即赠 12 银西可 + 免费坚果花生酱圣代一份！</p>
          </div>
          <button class="pm-close" data-close>✕</button>
        </div>
        <div class="pm-card-box">
          <h4>${q.q}</h4>
          <div class="pm-quiz-opts">
            ${q.options.map((opt, i) => `<button class="pm-btn" data-qopt="${i}">${opt}</button>`).join('')}
          </div>
        </div>
      `;
      bindCloseHandlers();
      box.querySelectorAll('[data-qopt]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (Number(btn.dataset.qopt) === q.answer) {
            store.state.answeredQuizzes.push(q.idx);
            store.addMoney(toKnuts(0, 12));
            store.addItem('ice_cream_sundae', 1);
            store.state.housePoints += 15;
            store.emit();
            magicAudio.playMagicChime();
            notify('🎉 回答正确！福洛林送你 12 银西可和一杯坚果花生酱圣代！', 'success');
            closeModal();
          } else {
            notify('😅 差一点点！再想想原著设定，重新试一次吧。', 'warn');
          }
        });
      });
    });
  }

  // === 《预言家日报》投稿赚稿费 ===
  function handleProphetSubmit() {
    if (store.getQty('quill_ink') <= 0) {
      notify('✍️ 投稿需要【羽毛笔与变色墨水】！请先去北侧的对角巷文具用品店购买。', 'warn');
      return;
    }
    const momentsCount = store.state.collectedMoments.length;
    if (store.state.submittedArticles >= Math.max(1, Math.floor(momentsCount / 2) + 1)) {
      notify('📰 巴拿巴斯：“你最近的见闻都刊登过啦！再去街头多收集些发光记忆光球，带着新素材来投稿！”', 'info');
      return;
    }
    store.state.submittedArticles += 1;
    const reward = toKnuts(3, 5);
    store.addMoney(reward);
    store.state.housePoints += 15;
    store.emit();
    magicAudio.playCoin();
    notify(`📰 你的《对角巷风物特稿》登上头版！收到稿费 ${formatCurrency(reward)}！`, 'success');
  }

  // === 打开巫师行李箱（背包 / 研读书籍 / 装备 / 宠物互动 / 猫头鹰邮购 / 入学清单） ===
  function openTrunk() {
    let tab = 'items';
    function renderTrunk(box) {
      const ownedIds = Object.keys(store.state.inventory).filter(id => store.getQty(id) > 0 && ITEMS[id]);
      const checklist = store.getChecklistProgress();

      let contentHtml = '';
      if (tab === 'items') {
        contentHtml = ownedIds.length === 0
          ? '<p class="pm-empty">行李箱空空如也！快去古灵阁取钱，再逛逛对角巷各家商店吧。</p>'
          : ownedIds.map(id => {
              const it = ITEMS[id];
              const qty = store.getQty(id);
              const actions = [];
              if (it.category === 'book') {
                if (it.needsStroke && !store.state.strokedMonsterBook) {
                  actions.push(`<button class="pm-btn small" data-stroke="1">🖐️ 轻抚书脊</button>`);
                }
                actions.push(`<button class="pm-btn small primary" data-read="${id}">📖 研读</button>`);
              } else if (it.category === 'wand') {
                const eq = store.state.equippedWand === id;
                actions.push(`<button class="pm-btn small ${eq ? '' : 'primary'}" data-eqwand="${id}">${eq ? '✓ 手持中' : '装备'}</button>`);
              } else if (it.category === 'robe') {
                const eq = store.state.equippedRobe === id;
                actions.push(`<button class="pm-btn small ${eq ? '' : 'primary'}" data-eqrobe="${id}">${eq ? '✓ 穿着中' : '换上'}</button>`);
              } else if (it.category === 'pet') {
                const eq = store.state.equippedPet === id;
                actions.push(`<button class="pm-btn small ${eq ? '' : 'primary'}" data-eqpet="${id}">${eq ? '✓ 随行中' : '召唤随行'}</button>`);
              } else if (it.category === 'potion' || it.category === 'consumable' || it.category === 'toy') {
                actions.push(`<button class="pm-btn small primary" data-use="${id}">✨ 使用</button>`);
              }
              return `<div class="pm-item-row">
                <div class="pm-item-info">
                  <div class="pm-item-title">${it.icon} <strong>${it.name}</strong> <span class="pm-owned">×${qty}</span></div>
                  <div class="pm-item-desc">${it.desc}</div>
                </div>
                <div class="pm-item-act">${actions.join(' ')}</div>
              </div>`;
            }).join('');
      } else if (tab === 'checklist') {
        contentHtml = `<div class="pm-card-box">
          <h4>📜 霍格沃茨魔法学校一年级新生必备清单</h4>
          ${checklist.map(c => `<div class="pm-check-row ${c.done ? 'done' : ''}">${c.done ? '✅' : '⬜'} ${c.label}</div>`).join('')}
          ${store.state.wandDetails ? `<p class="pm-hint" style="margin-top:12px;">🪄 专属魔杖档案：${store.state.wandDetails.wood} · ${store.state.wandDetails.core} · ${store.state.wandDetails.length}英寸</p>` : ''}
        </div>`;
      } else if (tab === 'owlpost') {
        if (!store.hasOwlPet()) {
          contentHtml = `<p class="pm-empty">🦉 你还没有猫头鹰！请先去北侧 521 号【咿啦猫头鹰商店】领养雪枭或褐枭，即可解锁全街远程猫头鹰邮购服务！</p>`;
        } else {
          const visited = SHOPS.filter(s => store.state.visitedShops.includes(s.id) && s.inventory.length > 0);
          contentHtml = `<p class="pm-sub" style="margin-bottom:10px;">派遣你的猫头鹰【${store.state.petName}】直接飞往去过的店铺远程采购：</p>
          <div class="pm-owl-grid">
            ${visited.length ? visited.map(s => `<button class="pm-btn" data-owlshop="${s.id}">${s.owner.avatar} ${s.name}</button>`).join('') : '<p class="pm-empty">先亲自拜访几家店铺，猫头鹰就能记住路线为你跑腿啦！</p>'}
          </div>`;
        }
      }

      box.innerHTML = `
        <div class="pm-modal-header">
          <div>
            <h3>🧳 巫师行李箱 & 魔法档案</h3>
            <p class="pm-sub">随身宠物：${store.state.equippedPet ? `${ITEMS[store.state.equippedPet].icon} ${store.state.petName}（亲密度 Lv.${store.state.petAffinity}） <button class="pm-chip" id="pm-rename-pet" style="padding:1px 7px;font-size:11px;">✏️ 改名</button>` : '暂无'} · 学院分：${store.state.housePoints}</p>
          </div>
          <button class="pm-close" data-close>✕</button>
        </div>
        <div class="pm-tabs">
          <button class="pm-tab ${tab === 'items' ? 'active' : ''}" data-ttab="items">🎒 全部物品 (${ownedIds.length})</button>
          <button class="pm-tab ${tab === 'checklist' ? 'active' : ''}" data-ttab="checklist">📜 霍格沃茨清单</button>
          <button class="pm-tab ${tab === 'owlpost' ? 'active' : ''}" data-ttab="owlpost">🦉 猫头鹰邮购</button>
        </div>
        <div class="pm-item-list">${contentHtml}</div>
      `;
      bindCloseHandlers();

      box.querySelectorAll('[data-ttab]').forEach(b => b.addEventListener('click', () => { tab = b.dataset.ttab; renderTrunk(box); }));
      box.querySelector('#pm-rename-pet')?.addEventListener('click', () => {
        const newName = prompt('给你的魔法宠物起一个新名字：', store.state.petName);
        if (newName && newName.trim()) {
          store.state.petName = newName.trim().slice(0, 12);
          store.emit();
          notify(`🐾 你的宠物现在叫【${store.state.petName}】啦！`, 'success');
          renderTrunk(box);
        }
      });
      box.querySelector('[data-stroke]')?.addEventListener('click', () => {
        store.state.strokedMonsterBook = true;
        store.emit();
        notify('🐾 你温柔地轻抚了《妖怪们的妖怪书》书脊，它发出满足的呼噜声安静了下来！', 'success');
        renderTrunk(box);
      });
      box.querySelectorAll('[data-read]').forEach(b => b.addEventListener('click', () => {
        const res = store.readBook(b.dataset.read);
        if (!res) return;
        if (res.bitten) {
          notify(res.msg, 'warn');
        } else {
          magicAudio.playMagicChime();
          notify(`📖 ${res.excerpt}${res.unlocked.length ? '（已解锁新魔法能力！）' : ''}`, 'success');
          renderTrunk(box);
        }
      }));
      box.querySelectorAll('[data-eqwand]').forEach(b => b.addEventListener('click', () => {
        store.state.equippedWand = b.dataset.eqwand;
        store.emit(); onEquipChanged(); renderTrunk(box);
      }));
      box.querySelectorAll('[data-eqrobe]').forEach(b => b.addEventListener('click', () => {
        store.state.equippedRobe = b.dataset.eqrobe;
        store.emit(); onEquipChanged();
        notify(`🧥 已换上【${ITEMS[b.dataset.eqrobe].name}】！快去看看不同店老板的反应吧。`, 'info');
        renderTrunk(box);
      }));
      box.querySelectorAll('[data-eqpet]').forEach(b => b.addEventListener('click', () => {
        store.state.equippedPet = b.dataset.eqpet;
        store.emit(); onEquipChanged();
        notify(`🐾 【${ITEMS[b.dataset.eqpet].name}】已出现在你身边随行！`, 'success');
        renderTrunk(box);
      }));
      box.querySelectorAll('[data-use]').forEach(b => b.addEventListener('click', () => {
        const id = b.dataset.use;
        closeModal();
        onUseWorldItem(id);
      }));
      box.querySelectorAll('[data-owlshop]').forEach(b => b.addEventListener('click', () => {
        openShop(b.dataset.owlshop, true);
      }));
    }
    openModal(renderTrunk);
  }

  // === Pottermore 魔法记忆光球卡片 ===
  function openMomentCard(orb) {
    openModal(`
      <div class="pm-modal-header">
        <div>
          <h3>✨ Pottermore 魔法记忆</h3>
          <p class="pm-sub">${orb.title}</p>
        </div>
        <button class="pm-close" data-close>✕</button>
      </div>
      <div class="pm-card-box">
        <blockquote class="pm-quote">${orb.quote}</blockquote>
        <p class="pm-lore">${orb.lore}</p>
        <p class="pm-hint">🎁 发现奖励：+${formatCurrency(orb.rewardKnuts)} · 学院分 +${orb.housePoints}${orb.rewardItem ? ` · 附赠【${ITEMS[orb.rewardItem].name}】` : ''}</p>
      </div>
    `);
  }

  // === 活点地图风 2D 小地图渲染 ===
  function renderMiniMap(playerPos, playerYaw, crowdNpcs, orbMeshes) {
    const w = mapCanvas.width;
    const h = mapCanvas.height;
    mapCtx.clearRect(0, 0, w, h);

    // 羊皮纸底色
    mapCtx.fillStyle = '#201811';
    mapCtx.fillRect(0, 0, w, h);

    // 坐标映射：x in [-34..50] -> [10..w-10], z in [-68..58] -> [10..h-10]
    const mx = x => ((x + 34) / 84) * (w - 16) + 8;
    const mz = z => ((z + 68) / 126) * (h - 16) + 8;

    // 绘制街道骨架
    mapCtx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
    mapCtx.lineWidth = 8;
    mapCtx.beginPath();
    mapCtx.moveTo(mx(0), mz(48)); mapCtx.lineTo(mx(0), mz(-49)); // 北侧主街
    mapCtx.lineTo(mx(34), mz(-45)); mapCtx.lineTo(mx(34), mz(29)); mapCtx.lineTo(mx(0), mz(29)); // 南侧
    mapCtx.stroke();

    // 翻倒巷（幽绿暗线）
    mapCtx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
    mapCtx.lineWidth = 6;
    mapCtx.beginPath();
    mapCtx.moveTo(mx(0), mz(-44)); mapCtx.lineTo(mx(-20), mz(-44)); mapCtx.lineTo(mx(-20), mz(27)); mapCtx.lineTo(mx(0), mz(27));
    mapCtx.stroke();

    // 未收集的光球
    orbMeshes.forEach(o => {
      if (o.collected) return;
      mapCtx.fillStyle = '#fde047';
      mapCtx.beginPath();
      mapCtx.arc(mx(o.data.pos.x), mz(o.data.pos.z), 2.3, 0, Math.PI * 2);
      mapCtx.fill();
    });

    // 活络的路人光点（直观看到满街行人！）
    mapCtx.fillStyle = 'rgba(147, 197, 253, 0.72)';
    crowdNpcs.forEach(npc => {
      mapCtx.fillRect(mx(npc.group.position.x) - 1, mz(npc.group.position.z) - 1, 2.2, 2.2);
    });

    // 重点地标标记
    SHOPS.forEach(s => {
      mapCtx.fillStyle = s.id === 'gringotts' ? '#ffffff' : (s.id === 'weasleys_wheezes' ? '#f472b6' : (s.district === 'knockturn' ? '#34d399' : '#d4a34a'));
      mapCtx.fillRect(mx(s.pos.x) - 2.5, mz(s.pos.z) - 2.5, 5, 5);
    });

    // 玩家位置与朝向箭头
    const px = mx(playerPos.x);
    const pz = mz(playerPos.z);
    mapCtx.save();
    mapCtx.translate(px, pz);
    mapCtx.rotate(-playerYaw);
    mapCtx.fillStyle = '#ef4444';
    mapCtx.beginPath();
    mapCtx.moveTo(0, -6);
    mapCtx.lineTo(4.5, 5);
    mapCtx.lineTo(-4.5, 5);
    mapCtx.closePath();
    mapCtx.fill();
    mapCtx.restore();
  }

  // 快速传送下拉菜单
  const quickJump = document.getElementById('pm-quick-jump');
  SHOPS.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = `${s.owner.avatar} ${s.name}`;
    quickJump.appendChild(opt);
  });
  quickJump.addEventListener('change', () => {
    if (quickJump.value) {
      onTeleportShop(quickJump.value);
      quickJump.value = '';
    }
  });

  // === Pottermore 经典分院帽仪式 ===
  function openSortingCeremony() {
    const scores = { gryffindor: 0, slytherin: 0, ravenclaw: 0, hufflepuff: 0 };
    const qs = [
      {
        q: '走进对角巷，哪种店铺或物件最先吸引你的目光？',
        opts: [
          { t: '魁地奇精品店橱窗里疾驰的飞天扫帚', h: 'gryffindor' },
          { t: '丽痕书店顶层尘封的古老咒语典籍', h: 'ravenclaw' },
          { t: '神奇动物店和福洛林温暖的冰淇淋小桌', h: 'hufflepuff' },
          { t: '脱凡成衣店定制礼服与古灵阁深处的宝藏', h: 'slytherin' }
        ]
      },
      {
        q: '面对幽暗的翻倒巷拱门，你会怎么选择？',
        opts: [
          { t: '握紧魔杖昂首走进去一探究竟', h: 'gryffindor' },
          { t: '先查阅书籍学会荧光闪烁与防身咒再行动', h: 'ravenclaw' },
          { t: '和信任的伙伴或随行宠物一起互相照应', h: 'hufflepuff' },
          { t: '评估里面的高价收购行情，精准出手赚大钱', h: 'slytherin' }
        ]
      },
      {
        q: '你最希望被魔法史铭记为怎样的巫师？',
        opts: [
          { t: '无畏的英雄与冒险家', h: 'gryffindor' },
          { t: '博学的发明家与魔法学者', h: 'ravenclaw' },
          { t: '温柔善良、受人爱戴的朋友', h: 'hufflepuff' },
          { t: '运筹帷幄的传奇领袖', h: 'slytherin' }
        ]
      }
    ];
    let step = 0;

    function renderSort(box) {
      if (step < qs.length) {
        const cur = qs[step];
        box.innerHTML = `
          <div class="pm-modal-header">
            <div>
              <h3>🎩 霍格沃茨分院帽仪式 (${step + 1}/${qs.length})</h3>
              <p class="pm-sub">“哦，很难办，非常难办……让我仔细看看你的头脑……”</p>
            </div>
            <button class="pm-close" data-close>✕</button>
          </div>
          <div class="pm-card-box">
            <h4>${cur.q}</h4>
            <div class="pm-quiz-opts">
              ${cur.opts.map((o, i) => `<button class="pm-btn" data-sh="${o.h}">${o.t}</button>`).join('')}
            </div>
          </div>
        `;
        bindCloseHandlers();
        box.querySelectorAll('[data-sh]').forEach(b => {
          b.addEventListener('click', () => {
            scores[b.dataset.sh] += 1;
            step++;
            magicAudio.playBubble();
            renderSort(box);
          });
        });
      } else {
        const winnerId = Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
        const h = HOGWARTS_HOUSES[winnerId];
        const firstSort = !store.state.house;
        store.state.house = winnerId;
        if (firstSort) store.state.housePoints += 20;
        store.emit();
        magicAudio.playMagicChime([523, 659, 783, 1046, 1318]);
        box.innerHTML = `
          <div class="pm-modal-header">
            <div>
              <h3>${h.icon} 分院帽高喊：“${h.name}！！”</h3>
              <p class="pm-sub">${h.en} · ${h.motto}</p>
            </div>
            <button class="pm-close" data-close>✕</button>
          </div>
          <div class="pm-card-box" style="text-align:center;">
            <div style="font-size:56px;margin:8px 0;">${h.icon}</div>
            <h4>欢迎加入 ${h.name} 学院！</h4>
            <p class="pm-desc">你的学院徽章已佩戴在顶部状态栏，你在对角巷赢得的所有学院分都将计入 ${h.name}！${firstSort ? '（首次分院奖励学院分 +20）' : ''}</p>
            <button class="pm-btn primary" data-close style="margin-top:12px;">✨ 带着荣耀继续漫游对角巷</button>
          </div>
        `;
        bindCloseHandlers();
      }
    }
    openModal(renderSort);
  }

  return {
    notify,
    openShop,
    openTrunk,
    openSortingCeremony,
    openPotionWorkbench: () => openModal(b => { potionWorkbench.render(b); bindCloseHandlers(); }),
    openMomentCard,
    closeModal,
    isModalOpen: () => currentModal !== null,
    updateHUD,
    renderMiniMap
  };
}
