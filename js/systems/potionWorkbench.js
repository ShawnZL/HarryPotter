import { ITEMS, POTION_RECIPES, formatCurrency } from '../data/itemsAndRecipes.js';
import { magicAudio } from '../audio/magicAudio.js';

export function createPotionWorkbench(store, notify) {
  let selectedRecipeId = POTION_RECIPES[0].id;
  let temp = 40;
  let stirs = 0;

  function render(container) {
    const cauldron = store.getBestCauldron();
    const scalesBonus = store.getScalesBonus();
    const recipe = POTION_RECIPES.find(r => r.id === selectedRecipeId) || POTION_RECIPES[0];
    const unlocked = recipe.unlockedByDefault || store.state.unlockedRecipes.includes(recipe.id);
    const hasAllIngs = recipe.ingredients.every(ing => store.getQty(ing.id) >= ing.qty);

    const recipeTabs = POTION_RECIPES.map(r => {
      const ok = r.unlockedByDefault || store.state.unlockedRecipes.includes(r.id);
      return `<button class="pm-chip ${r.id === selectedRecipeId ? 'active' : ''}" data-recipe="${r.id}">
        ${ok ? '🧪' : '🔒'} ${r.name.split(' ')[0]}
      </button>`;
    }).join('');

    const ingList = recipe.ingredients.map(ing => {
      const item = ITEMS[ing.id];
      const have = store.getQty(ing.id);
      const enough = have >= ing.qty;
      return `<div class="pm-ing-row ${enough ? 'ok' : 'lack'}">
        <span>${item.icon} ${item.name}</span>
        <span>拥有 ${have} / 需要 ${ing.qty}</span>
      </div>`;
    }).join('');

    const inTempRange = Math.abs(temp - recipe.targetTemp) <= 8;
    const neededStirs = cauldron?.autoStir ? 1 : recipe.stirsNeeded;

    container.innerHTML = `
      <div class="pm-modal-header">
        <div>
          <h3>⚗️ 魔法魔药熬制台</h3>
          <p class="pm-sub">当前坩埚：${cauldron ? `${cauldron.icon} ${cauldron.name}` : '❌ 尚未购买坩埚（请前往帕特奇坩埚店）'} · 天平品质系数：${Math.round(scalesBonus * 100)}%</p>
        </div>
        <button class="pm-close" data-close>✕</button>
      </div>
      <div class="pm-chip-row">${recipeTabs}</div>
      <div class="pm-potion-body">
        <div class="pm-card-box">
          <h4>${recipe.name}</h4>
          <p class="pm-desc">${recipe.desc}</p>
          <div class="pm-ing-list">${ingList}</div>
          <p class="pm-hint">💡 成品参考市价：${formatCurrency(ITEMS[recipe.id].priceKnuts)}（美容店 1.5x / 博金-博克 1.8x 收购）</p>
        </div>

        <div class="pm-card-box">
          <div class="pm-brew-meter">
            <label>🔥 炉火温度：<strong>${temp}°C</strong>（目标区间：${recipe.targetTemp - 8}°C ~ ${recipe.targetTemp + 8}°C）</label>
            <input type="range" id="pm-temp-slider" min="20" max="100" value="${temp}" />
            <div class="pm-temp-badge ${inTempRange ? 'good' : 'bad'}">
              ${inTempRange ? '✅ 火候完美！适合搅拌' : '⚠️ 火候偏离目标区间，请调节滑块'}
            </div>
          </div>

          <div class="pm-stir-area">
            <div>🥄 搅拌进度：<strong>${stirs} / ${neededStirs}</strong>${cauldron?.autoStir ? '（铜锅自动搅拌中）' : ''}</div>
            <div class="pm-progress-bar"><div style="width:${Math.min(100, (stirs / neededStirs) * 100)}%"></div></div>
            <div class="pm-btn-row">
              <button class="pm-btn" id="pm-stir-btn" ${(!cauldron || !unlocked || !hasAllIngs) ? 'disabled' : ''}>
                🥄 顺时针搅拌一次
              </button>
              <button class="pm-btn primary" id="pm-finish-btn" ${(!cauldron || !unlocked || !hasAllIngs || stirs < neededStirs) ? 'disabled' : ''}>
                ✨ 装瓶出锅
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-recipe]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedRecipeId = btn.dataset.recipe;
        stirs = 0;
        render(container);
      });
    });

    const slider = container.querySelector('#pm-temp-slider');
    if (slider) {
      slider.addEventListener('input', e => {
        temp = Number(e.target.value);
        render(container);
      });
    }

    const stirBtn = container.querySelector('#pm-stir-btn');
    if (stirBtn) {
      stirBtn.addEventListener('click', () => {
        magicAudio.playBubble();
        if (!inTempRange && !cauldron?.autoStir) {
          // 火候不对有炸锅风险！
          if (Math.random() < 0.45) {
            recipe.ingredients.forEach(ing => store.removeItem(ing.id, ing.qty));
            stirs = 0;
            notify('💥 轰！火候失控导致坩埚冒出浓密紫烟炸锅了！原料已损耗，请先调准温度。', 'warn');
            render(container);
            return;
          }
        }
        stirs = Math.min(neededStirs, stirs + 1);
        render(container);
      });
    }

    const finBtn = container.querySelector('#pm-finish-btn');
    if (finBtn) {
      finBtn.addEventListener('click', () => {
        recipe.ingredients.forEach(ing => store.removeItem(ing.id, ing.qty));
        store.addItem(recipe.id, 1);
        store.state.housePoints += 15;
        store.emit();
        stirs = 0;
        magicAudio.playMagicChime();
        notify(`✨ 熬制成功！获得【${ITEMS[recipe.id].name}】×1（学院分 +15）！可自饮或去药店/美容店/翻倒巷出售。`, 'success');
        render(container);
      });
    }
  }

  return { render };
}
