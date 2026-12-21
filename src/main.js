import {
  FLAVORS,
  SIZES,
  PEARL_LEVELS,
  JELLIES,
  ICE_LEVELS,
  SWEETNESS_LEVELS,
  UPGRADES,
  DEAL_DISCOUNTS,
  DAY_DURATION_MS,
  LAST_CALL_MS,
  getFlavor,
  getSize,
  getPearlLevel,
  getJelly,
  getIceLevel,
  getSweetnessLevel,
  getMostPopularFlavorId,
  getFlavorPrice,
  formatMoney,
  formatClock,
  updateBestScore,
  getOrderTimeoutMs,
  isOrderTimed,
  isOrderOnDeal,
  setDeal,
  createInitialState,
  serveDrink,
  expireOrder,
  buyFlavor,
  buyUpgrade,
  serializeState,
  hydrateState,
} from './logic.js';

const SAVE_KEY = 'bobagame_save_v1';
const BEST_SCORE_KEY = 'bobagame_best_score_v1';
const RESUME_DELAY_MS = 500;
const DAILY_PALETTES = [
  { color: '#7dd3fc', accent: '#38bdf8' },
  { color: '#f9a8d4', accent: '#f472b6' },
  { color: '#fcd34d', accent: '#f59e0b' },
  { color: '#86efac', accent: '#34d399' },
  { color: '#c4b5fd', accent: '#8b5cf6' },
  { color: '#fdba74', accent: '#ea580c' },
];

const INK = '#5b3a29';
const AVATAR_SVGS = {
  '🐻': `<svg viewBox="0 0 64 64" fill="none">
    <circle cx="17" cy="18" r="9" fill="#c98a5b" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="17" cy="18" r="4.5" fill="#f3cfa8"/>
    <circle cx="47" cy="18" r="9" fill="#c98a5b" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="47" cy="18" r="4.5" fill="#f3cfa8"/>
    <circle cx="32" cy="35" r="21" fill="#d79b6d" stroke="${INK}" stroke-width="2.5"/>
    <ellipse cx="32" cy="40" rx="9" ry="7" fill="#fae5cc"/>
    <circle cx="24" cy="32" r="2.6" fill="${INK}"/>
    <circle cx="40" cy="32" r="2.6" fill="${INK}"/>
    <ellipse cx="19" cy="37" rx="3.4" ry="2" fill="#f7a6b2" opacity="0.75"/>
    <ellipse cx="45" cy="37" rx="3.4" ry="2" fill="#f7a6b2" opacity="0.75"/>
    <ellipse cx="32" cy="37" rx="3.2" ry="2.2" fill="${INK}"/>
    <path d="M29 41.5 Q32 44.5 35 41.5" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
  </svg>`,
  '🐱': `<svg viewBox="0 0 64 64" fill="none">
    <path d="M13 28 L16 11 L28 20 Z" fill="#f5c99b" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M16 25 L18 15 L25 21 Z" fill="#f8b4c0"/>
    <path d="M51 28 L48 11 L36 20 Z" fill="#f5c99b" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M48 25 L46 15 L39 21 Z" fill="#f8b4c0"/>
    <circle cx="32" cy="36" r="20" fill="#fbd7b0" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="24.5" cy="34" r="2.5" fill="${INK}"/>
    <circle cx="39.5" cy="34" r="2.5" fill="${INK}"/>
    <ellipse cx="19" cy="39" rx="3.2" ry="2" fill="#f7a6b2" opacity="0.75"/>
    <ellipse cx="45" cy="39" rx="3.2" ry="2" fill="#f7a6b2" opacity="0.75"/>
    <path d="M30 38 L32 40 L34 38 Z" fill="#e67e8c"/>
    <path d="M27.5 42 Q30 44.5 32 41.5 Q34 44.5 36.5 42" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
    <path d="M10 35 L18 36 M10 40 L18 39 M54 35 L46 36 M54 40 L46 39" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
  </svg>`,
  '🐰': `<svg viewBox="0 0 64 64" fill="none">
    <ellipse cx="23" cy="17" rx="6" ry="13" fill="#fffaf5" stroke="${INK}" stroke-width="2.5" transform="rotate(-8 23 17)"/>
    <ellipse cx="23" cy="17" rx="3" ry="8.5" fill="#f8b8c6" transform="rotate(-8 23 17)"/>
    <ellipse cx="41" cy="17" rx="6" ry="13" fill="#fffaf5" stroke="${INK}" stroke-width="2.5" transform="rotate(8 41 17)"/>
    <ellipse cx="41" cy="17" rx="3" ry="8.5" fill="#f8b8c6" transform="rotate(8 41 17)"/>
    <circle cx="32" cy="40" r="19" fill="#fffaf5" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="25" cy="38" r="2.5" fill="${INK}"/>
    <circle cx="39" cy="38" r="2.5" fill="${INK}"/>
    <ellipse cx="19.5" cy="42.5" rx="3.4" ry="2" fill="#f7a6b2" opacity="0.8"/>
    <ellipse cx="44.5" cy="42.5" rx="3.4" ry="2" fill="#f7a6b2" opacity="0.8"/>
    <ellipse cx="32" cy="41.5" rx="2.4" ry="1.8" fill="#ea7e93"/>
    <path d="M28.5 45 Q32 48 35.5 45" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
  </svg>`,
  '🦊': `<svg viewBox="0 0 64 64" fill="none">
    <path d="M12 28 L15 10 L28 20 Z" fill="#ef8a4b" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M52 28 L49 10 L36 20 Z" fill="#ef8a4b" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <ellipse cx="32" cy="37" rx="21" ry="19" fill="#f59a5d" stroke="${INK}" stroke-width="2.5"/>
    <path d="M13 40 Q22 36 32 45 Q42 36 51 40 Q47 55 32 56 Q17 55 13 40 Z" fill="#fff7ee"/>
    <circle cx="24" cy="34" r="2.5" fill="${INK}"/>
    <circle cx="40" cy="34" r="2.5" fill="${INK}"/>
    <ellipse cx="32" cy="42" rx="3" ry="2.2" fill="${INK}"/>
    <path d="M29 46.5 Q32 49 35 46.5" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
  </svg>`,
  '🐼': `<svg viewBox="0 0 64 64" fill="none">
    <circle cx="16" cy="18" r="8.5" fill="#3a302d" stroke="${INK}" stroke-width="2.3"/>
    <circle cx="48" cy="18" r="8.5" fill="#3a302d" stroke="${INK}" stroke-width="2.3"/>
    <circle cx="32" cy="36" r="20.5" fill="#ffffff" stroke="${INK}" stroke-width="2.5"/>
    <ellipse cx="23.5" cy="34" rx="6" ry="7" fill="#3a302d" transform="rotate(-14 23.5 34)"/>
    <ellipse cx="40.5" cy="34" rx="6" ry="7" fill="#3a302d" transform="rotate(14 40.5 34)"/>
    <circle cx="24.5" cy="33.5" r="2" fill="#ffffff"/>
    <circle cx="39.5" cy="33.5" r="2" fill="#ffffff"/>
    <ellipse cx="18" cy="42" rx="3.2" ry="2" fill="#f7a6b2" opacity="0.75"/>
    <ellipse cx="46" cy="42" rx="3.2" ry="2" fill="#f7a6b2" opacity="0.75"/>
    <ellipse cx="32" cy="40" rx="3" ry="2.1" fill="${INK}"/>
    <path d="M29 44 Q32 47 35 44" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
  </svg>`,
  '🐸': `<svg viewBox="0 0 64 64" fill="none">
    <circle cx="21" cy="21" r="9" fill="#9cd38c" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="43" cy="21" r="9" fill="#9cd38c" stroke="${INK}" stroke-width="2.5"/>
    <ellipse cx="32" cy="39" rx="22" ry="17" fill="#a8dc98" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="21" cy="21" r="4.5" fill="#ffffff"/>
    <circle cx="43" cy="21" r="4.5" fill="#ffffff"/>
    <circle cx="21.5" cy="21.5" r="2.3" fill="${INK}"/>
    <circle cx="42.5" cy="21.5" r="2.3" fill="${INK}"/>
    <ellipse cx="18" cy="40" rx="3.6" ry="2.2" fill="#f7a6b2" opacity="0.8"/>
    <ellipse cx="46" cy="40" rx="3.6" ry="2.2" fill="#f7a6b2" opacity="0.8"/>
    <path d="M24 41 Q32 48 40 41" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
  </svg>`,
  '🐶': `<svg viewBox="0 0 64 64" fill="none">
    <ellipse cx="13" cy="35" rx="7" ry="14" fill="#a56c43" stroke="${INK}" stroke-width="2.5" transform="rotate(12 13 35)"/>
    <ellipse cx="51" cy="35" rx="7" ry="14" fill="#a56c43" stroke="${INK}" stroke-width="2.5" transform="rotate(-12 51 35)"/>
    <circle cx="32" cy="35" r="20" fill="#e4b384" stroke="${INK}" stroke-width="2.5"/>
    <ellipse cx="32" cy="41" rx="10" ry="7.5" fill="#fff4e4"/>
    <circle cx="24" cy="32" r="2.6" fill="${INK}"/>
    <circle cx="40" cy="32" r="2.6" fill="${INK}"/>
    <ellipse cx="32" cy="38" rx="3.5" ry="2.4" fill="${INK}"/>
    <path d="M28.5 42.5 Q32 45.5 35.5 42.5" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <path d="M30 44.5 Q32 49 34 44.5 Z" fill="#f28496"/>
  </svg>`,
  '🐨': `<svg viewBox="0 0 64 64" fill="none">
    <circle cx="14" cy="28" r="10.5" fill="#b7b6c2" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="14" cy="28" r="5.5" fill="#eceaf2"/>
    <circle cx="50" cy="28" r="10.5" fill="#b7b6c2" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="50" cy="28" r="5.5" fill="#eceaf2"/>
    <circle cx="32" cy="36" r="19.5" fill="#c7c6d2" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="23.5" cy="34" r="2.5" fill="${INK}"/>
    <circle cx="40.5" cy="34" r="2.5" fill="${INK}"/>
    <ellipse cx="32" cy="38" rx="4.2" ry="6" fill="#4f4854"/>
    <ellipse cx="19" cy="40" rx="3.2" ry="2" fill="#f7a6b2" opacity="0.7"/>
    <ellipse cx="45" cy="40" rx="3.2" ry="2" fill="#f7a6b2" opacity="0.7"/>
  </svg>`,
  '🧐': `<svg viewBox="0 0 64 64" fill="none">
    <ellipse cx="32" cy="18" rx="18" ry="8" fill="#7c4dff" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="32" cy="10" r="3" fill="#7c4dff" stroke="${INK}" stroke-width="2"/>
    <circle cx="32" cy="37" r="19" fill="#ffe2c6" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="24" cy="35" r="2.4" fill="${INK}"/>
    <circle cx="40" cy="35" r="2.4" fill="${INK}"/>
    <circle cx="40" cy="35" r="6.5" fill="rgba(255,255,255,0.35)" stroke="#d49b2a" stroke-width="2.2"/>
    <path d="M46 39 L50 50" stroke="#d49b2a" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M24 43 Q28 40 32 43 Q36 40 40 43" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`,
};

function getAvatarSvg(key) {
  return AVATAR_SVGS[key] || AVATAR_SVGS['🐻'];
}

let currentDailyPalette = DAILY_PALETTES[0];
const savedRaw = localStorage.getItem(SAVE_KEY);
let bestScore = updateBestScore(Number(localStorage.getItem(BEST_SCORE_KEY)), 0);
let state = hydrateState(savedRaw);
let cup = defaultCup();
let orderStartedAt = Date.now();
let dayRemainingMs = DAY_DURATION_MS;
let dayStarted = false;
let lastCallAnnounced = false;
let lastTickAt = Date.now();
let dayOver = false;
let isNewBest = false;
let paused = false;
let pausedRemainingMs = getOrderTimeoutMs(state.currentOrder);
let resumingUntil = 0;
let onTitleScreen = !savedRaw;
let brownSugarHintPaused = false;
let feedbackTimer = null;
let vipAlertTimer = null;
let tipAlertTimer = null;
let lastOrderRef = null;

const el = {
  titleScreen: document.getElementById('title-screen'),
  startBtn: document.getElementById('start-btn'),
  endScreen: document.getElementById('end-screen'),
  endPopular: document.getElementById('end-popular'),
  endRating: document.getElementById('end-rating'),
  finalScore: document.getElementById('final-score'),
  bestScore: document.getElementById('best-score'),
  endServed: document.getElementById('end-served'),
  endIncorrect: document.getElementById('end-incorrect'),
  endEarned: document.getElementById('end-earned'),
  newBestNote: document.getElementById('new-best-note'),
  playAgainBtn: document.getElementById('play-again-btn'),
  homeBtn: document.getElementById('home-btn'),
  dayTimerPill: document.getElementById('day-timer-pill'),
  dayTimerValue: document.getElementById('day-timer-value'),
  counterPanel: document.querySelector('.counter-panel'),
  customerCard: document.querySelector('.customer-card'),
  vipBadge: document.getElementById('vip-badge'),
  criticBadge: document.getElementById('critic-badge'),
  dealBadge: document.getElementById('deal-badge'),
  vipAlert: document.getElementById('vip-alert'),
  tipAlert: document.getElementById('tip-alert'),
  rating: document.getElementById('rating-value'),
  coins: document.getElementById('coins-value'),
  served: document.getElementById('served-value'),
  points: document.getElementById('points-value'),
  resetBtn: document.getElementById('reset-btn'),
  pauseBtn: document.getElementById('pause-btn'),
  endDayBtn: document.getElementById('end-day-btn'),
  avatar: document.getElementById('customer-avatar'),
  orderChips: document.getElementById('order-chips'),
  timerLabel: document.getElementById('timer-label'),
  timerBarTrack: document.querySelector('.timer-bar-track'),
  timerBarFill: document.getElementById('timer-bar-fill'),
  cupWrap: document.getElementById('cup-wrap'),
  cupGroup: document.getElementById('cup-group'),
  teaStopTop: document.getElementById('tea-stop-top'),
  teaStopBottom: document.getElementById('tea-stop-bottom'),
  cupLiquid: document.getElementById('cup-liquid'),
  cupIceLess: document.getElementById('cup-ice-less'),
  cupIceRegular: document.getElementById('cup-ice-regular'),
  cupIceExtra: document.getElementById('cup-ice-extra'),
  cupJelly: document.getElementById('cup-jelly'),
  cupPearlsRegular: document.getElementById('cup-pearls-regular'),
  cupPearlsExtra: document.getElementById('cup-pearls-extra'),
  cupPearlsPopping: document.getElementById('cup-pearls-popping'),
  feedback: document.getElementById('feedback-toast'),
  sizeButtons: document.getElementById('size-buttons'),
  flavorButtons: document.getElementById('flavor-buttons'),
  pearlButtons: document.getElementById('pearl-buttons'),
  jellyButtons: document.getElementById('jelly-buttons'),
  iceButtons: document.getElementById('ice-buttons'),
  sweetnessButtons: document.getElementById('sweetness-buttons'),
  serveBtn: document.getElementById('serve-btn'),
  clearBtn: document.getElementById('clear-btn'),
  flavorShopList: document.getElementById('flavor-shop-list'),
  upgradeShopList: document.getElementById('upgrade-shop-list'),
  dealLocked: document.getElementById('deal-locked'),
  dealUnlocked: document.getElementById('deal-unlocked'),
  unlockDealBtn: document.getElementById('unlock-deal-btn'),
  dealFlavor: document.getElementById('deal-flavor'),
  dealSize: document.getElementById('deal-size'),
  dealDiscount: document.getElementById('deal-discount'),
  dealSummary: document.getElementById('deal-summary'),
};

function defaultCup() {
  return {
    flavorId: null,
    sizeId: null,
    pearlId: 'none',
    jellyId: 'none',
    iceId: 'regular',
    sweetnessId: '100',
  };
}

function save() {
  try {
    localStorage.setItem(SAVE_KEY, serializeState(state));
  } catch {
    // Ignore storage quota errors in restricted browsing modes.
  }
}

function showFeedback(message, kind) {
  el.feedback.textContent = message;
  el.feedback.className = `feedback-toast ${kind}`;
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => {
    el.feedback.textContent = '';
    el.feedback.className = 'feedback-toast';
  }, 2200);
}

function renderHeader() {
  const filled = Math.floor(state.rating);
  const empty = 5 - filled;
  el.rating.innerHTML =
    `<span class="stars-filled">${'★'.repeat(filled)}</span>` +
    `<span class="stars-empty">${'☆'.repeat(empty)}</span> ` +
    `<span>${state.rating.toFixed(1)}</span>`;
  el.rating.setAttribute('aria-label', `${state.rating.toFixed(1)} out of 5 stars`);
  el.coins.textContent = formatMoney(state.coins);
  el.served.textContent = String(state.served);
  el.points.textContent = String(state.points);
}

function renderOrder() {
  const order = state.currentOrder;
  const flavor = getFlavor(order.flavorId);
  const size = getSize(order.sizeId);
  const pearl = getPearlLevel(order.pearlId);
  const jelly = getJelly(order.jellyId);
  const ice = getIceLevel(order.iceId);
  const sweetness = getSweetnessLevel(order.sweetnessId);

  el.avatar.innerHTML = getAvatarSvg(order.avatar);
  el.customerCard.classList.toggle('vip', Boolean(order.isVip));
  el.customerCard.classList.toggle('critic', Boolean(order.isCritic));
  el.vipBadge.hidden = !order.isVip;
  el.criticBadge.hidden = !order.isCritic;
  const onDeal = isOrderOnDeal(state, order);
  el.dealBadge.hidden = !onDeal;
  if (onDeal) {
    el.dealBadge.textContent =
      state.deal.discount === 'bogo'
        ? state.bogoFreeNext
          ? '🏷️ BOGO (Free!)'
          : '🏷️ BOGO (Buy 1)'
        : `🏷️ Deal -${formatMoney(state.deal.discount)}`;
  }
  if (order !== lastOrderRef) {
    lastOrderRef = order;
    clearTimeout(vipAlertTimer);
    el.vipAlert.classList.remove('flash', 'rush');
    if (order.isCritic) {
      el.vipAlert.textContent = 'Food Critic has arrived!';
      el.vipAlert.classList.add('rush');
      void el.vipAlert.offsetWidth;
      el.vipAlert.classList.add('flash');
      vipAlertTimer = setTimeout(() => {
        el.vipAlert.textContent = '';
        el.vipAlert.classList.remove('flash', 'rush');
      }, 2400);
    } else if (order.rushHourStarted) {
      el.vipAlert.textContent = 'Rush Hour!';
      el.vipAlert.classList.add('rush');
      void el.vipAlert.offsetWidth;
      el.vipAlert.classList.add('flash');
      vipAlertTimer = setTimeout(() => {
        el.vipAlert.textContent = '';
        el.vipAlert.classList.remove('flash', 'rush');
      }, 2000);
    } else if (order.isVip && !order.inRushHour) {
      el.vipAlert.textContent = 'A VIP has arrived!';
      void el.vipAlert.offsetWidth;
      el.vipAlert.classList.add('flash');
      vipAlertTimer = setTimeout(() => {
        el.vipAlert.textContent = '';
        el.vipAlert.classList.remove('flash');
      }, 2000);
    } else {
      el.vipAlert.textContent = '';
    }
  }
  el.orderChips.innerHTML = '';

  const chips = [
    { label: size.name },
    {
      label: flavor.isDaily ? `❓ ${flavor.name}` : flavor.name,
      color: flavor.color,
    },
    ...(pearl.id !== 'none' ? [{ label: pearl.name }] : []),
    ...(jelly.id !== 'none' ? [{ label: jelly.name, color: jelly.color }] : []),
    ...(ice.id !== 'regular' ? [{ label: ice.name }] : []),
    ...(sweetness.id !== '100' ? [{ label: sweetness.name }] : []),
  ];

  for (const chip of chips) {
    const span = document.createElement('span');
    span.className = 'order-chip';
    if (chip.color) {
      const dot = document.createElement('span');
      dot.className = 'swatch';
      dot.style.background = chip.color;
      span.appendChild(dot);
    }
    span.appendChild(document.createTextNode(chip.label));
    el.orderChips.appendChild(span);
  }
}

function renderCup() {
  el.cupGroup.dataset.size = cup.sizeId || 'medium';

  const flavor = getFlavor(cup.flavorId);
  if (flavor) {
    const palette = flavor.isDaily ? currentDailyPalette : flavor;
    el.teaStopTop.setAttribute('stop-color', palette.color);
    el.teaStopBottom.setAttribute('stop-color', palette.accent);
    el.cupLiquid.setAttribute('opacity', '1');
  } else {
    el.cupLiquid.setAttribute('opacity', '0');
  }

  el.cupIceLess.setAttribute('opacity', cup.iceId === 'none' ? '0' : '1');
  el.cupIceRegular.setAttribute('opacity', cup.iceId === 'regular' || cup.iceId === 'extra' ? '1' : '0');
  el.cupIceExtra.setAttribute('opacity', cup.iceId === 'extra' ? '1' : '0');

  el.cupPearlsRegular.setAttribute(
    'opacity',
    cup.pearlId === 'regular' || cup.pearlId === 'extra' ? '1' : '0',
  );
  el.cupPearlsExtra.setAttribute('opacity', cup.pearlId === 'extra' ? '1' : '0');
  el.cupPearlsPopping.setAttribute('opacity', cup.pearlId === 'popping' ? '1' : '0');

  const jelly = getJelly(cup.jellyId);
  if (jelly && jelly.id !== 'none') {
    el.cupJelly.setAttribute('opacity', '0.88');
    for (const rect of el.cupJelly.querySelectorAll('rect')) {
      rect.setAttribute('fill', jelly.color);
      rect.setAttribute('stroke', jelly.id === 'lychee' ? '#e5c6cf' : '#181415');
      rect.setAttribute('stroke-width', '1.2');
    }
  } else {
    el.cupJelly.setAttribute('opacity', '0');
  }

  el.serveBtn.disabled = paused || !cup.flavorId || !cup.sizeId;
  el.clearBtn.disabled = paused;
}

function startDayIfNeeded() {
  if (dayStarted || onTitleScreen || dayOver || paused) return;
  dayStarted = true;
  lastTickAt = Date.now();
}

function renderChoiceGroup(container, items, selectedId, onSelect, renderLabel) {
  container.innerHTML = '';
  for (const item of items) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `choice-btn${item.id === selectedId ? ' selected' : ''}`;
    btn.disabled = paused || Boolean(item.locked);
    btn.setAttribute('aria-pressed', String(item.id === selectedId));
    renderLabel(btn, item);
    btn.addEventListener('click', () => {
      startDayIfNeeded();
      onSelect(item.id);
    });
    container.appendChild(btn);
  }
}

function renderControls() {
  renderChoiceGroup(
    el.sizeButtons,
    SIZES,
    cup.sizeId,
    (id) => {
      cup.sizeId = id;
      renderControls();
      renderCup();
    },
    (btn, item) => {
      btn.textContent = item.name;
    },
  );

  const flavorItems = FLAVORS.map((f) => ({
    ...f,
    locked: !state.unlockedFlavors.includes(f.id),
  }));
  renderChoiceGroup(
    el.flavorButtons,
    flavorItems,
    cup.flavorId,
    (id) => {
      cup.flavorId = id;
      if (id === 'daily') {
        currentDailyPalette = DAILY_PALETTES[Math.floor(Math.random() * DAILY_PALETTES.length)];
      }
      renderControls();
      renderCup();
    },
    (btn, item) => {
      const dot = document.createElement('span');
      dot.className = 'swatch';
      dot.style.background = item.color;
      btn.appendChild(dot);
      if (item.isDaily) {
        btn.appendChild(document.createTextNode(`❓ ${item.name}`));
        return;
      }
      btn.appendChild(document.createTextNode(item.locked ? `${item.name} 🔒` : item.name));
    },
  );

  renderChoiceGroup(
    el.pearlButtons,
    PEARL_LEVELS.filter((p) => p.id !== 'none'),
    cup.pearlId,
    (id) => {
      cup.pearlId = cup.pearlId === id ? 'none' : id;
      renderControls();
      renderCup();
    },
    (btn, item) => {
      btn.textContent = item.name;
    },
  );

  renderChoiceGroup(
    el.jellyButtons,
    JELLIES.filter((j) => j.id !== 'none'),
    cup.jellyId,
    (id) => {
      cup.jellyId = cup.jellyId === id ? 'none' : id;
      renderControls();
      renderCup();
    },
    (btn, item) => {
      const dot = document.createElement('span');
      dot.className = 'swatch';
      dot.style.background = item.color;
      btn.appendChild(dot);
      btn.appendChild(document.createTextNode(item.name));
    },
  );

  renderChoiceGroup(
    el.iceButtons,
    ICE_LEVELS.filter((i) => i.id !== 'regular'),
    cup.iceId,
    (id) => {
      cup.iceId = cup.iceId === id ? 'regular' : id;
      renderControls();
      renderCup();
    },
    (btn, item) => {
      btn.textContent = item.name;
    },
  );

  renderChoiceGroup(
    el.sweetnessButtons,
    SWEETNESS_LEVELS.filter((s) => s.id !== '100'),
    cup.sweetnessId,
    (id) => {
      cup.sweetnessId = cup.sweetnessId === id ? '100' : id;
      renderControls();
      renderCup();
    },
    (btn, item) => {
      btn.textContent = item.name;
    },
  );
}

function renderShop() {
  const popularId = getMostPopularFlavorId(state);
  el.flavorShopList.innerHTML = '';
  for (const flavor of FLAVORS) {
    const owned = state.unlockedFlavors.includes(flavor.id);
    const isPopular = flavor.id === popularId;
    const price = getFlavorPrice(state, flavor.id);
    const servedCount = state.flavorCounts[flavor.id] || 0;
    const row = document.createElement('div');
    row.className = 'shop-item';

    const info = document.createElement('div');
    info.className = 'shop-item-info';

    const dot = document.createElement('span');
    dot.className = 'swatch';
    dot.style.background = flavor.color;
    dot.style.width = '18px';
    dot.style.height = '18px';

    const text = document.createElement('div');
    const popularBadge = isPopular ? ' <span class="popular-tag">★ Popular +$1</span>' : '';
    const countText = servedCount > 0 ? ` · Served ${servedCount}×` : '';
    text.innerHTML = `<div class="shop-item-title">${flavor.name}${popularBadge}</div>
      <div class="shop-item-meta">Base payout: ${formatMoney(price)}/cup${countText}</div>`;

    info.append(dot, text);
    row.appendChild(info);

    if (owned) {
      const tag = document.createElement('span');
      tag.className = 'owned-tag';
      tag.textContent = 'Unlocked';
      row.appendChild(tag);
    } else {
      const hasPaidFlavor = state.unlockedFlavors.some((id) => (getFlavor(id)?.cost || 0) > 0);
      const showFirstUnlockArrow =
        flavor.id === 'brownsugar' && !hasPaidFlavor && state.coins >= flavor.cost;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'buy-btn';
      btn.textContent = `Unlock $${flavor.cost}`;
      btn.disabled = state.coins < flavor.cost;
      btn.addEventListener('click', () => {
        const res = buyFlavor(state, flavor.id);
        if (res.ok) {
          if (flavor.id === 'brownsugar' && paused && brownSugarHintPaused) {
            if (isOrderTimed(state)) {
              resumingUntil = Date.now() + RESUME_DELAY_MS;
            } else {
              paused = false;
              resumingUntil = 0;
              orderStartedAt = Date.now();
            }
          }
          save();
          showFeedback(`Unlocked ${flavor.name}!`, 'ok');
          renderAll();
        }
      });
      if (showFirstUnlockArrow) {
        const wrap = document.createElement('span');
        wrap.className = 'buy-wrap';
        const arrow = document.createElement('span');
        arrow.className = 'unlock-arrow';
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = '➜';
        wrap.append(arrow, btn);
        row.appendChild(wrap);
      } else {
        row.appendChild(btn);
      }
    }

    el.flavorShopList.appendChild(row);
  }

  el.upgradeShopList.innerHTML = '';
  for (const upgrade of UPGRADES) {
    if (upgrade.inDealSection) continue;
    const owned = state.upgrades.includes(upgrade.id);
    const row = document.createElement('div');
    row.className = 'shop-item';

    const text = document.createElement('div');
    text.innerHTML = `<div class="shop-item-title">${upgrade.name}</div>
      <div class="shop-item-meta">${upgrade.description}</div>`;
    row.appendChild(text);

    if (owned) {
      const tag = document.createElement('span');
      tag.className = 'owned-tag';
      tag.textContent = 'Owned';
      row.appendChild(tag);
    } else {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'buy-btn';
      btn.textContent = `Buy $${upgrade.cost}`;
      btn.disabled = state.coins < upgrade.cost;
      btn.addEventListener('click', () => {
        const res = buyUpgrade(state, upgrade.id);
        if (res.ok) {
          save();
          showFeedback(`Bought ${upgrade.name}!`, 'ok');
          renderAll();
        }
      });
      row.appendChild(btn);
    }

    el.upgradeShopList.appendChild(row);
  }

  renderDealBuilder();
}

function renderDealBuilder() {
  const unlocked = state.upgrades.includes('custom_deal');
  el.dealLocked.hidden = unlocked;
  el.dealUnlocked.hidden = !unlocked;
  if (!unlocked) {
    el.unlockDealBtn.disabled = state.coins < 100;
    return;
  }

  const deal = state.deal || { flavorId: 'any', sizeId: 'any', discount: 0 };

  el.dealFlavor.innerHTML = '<option value="any">Any Flavor</option>';
  for (const id of state.unlockedFlavors) {
    const flavor = getFlavor(id);
    if (!flavor) continue;
    const opt = document.createElement('option');
    opt.value = flavor.id;
    opt.textContent = flavor.name;
    el.dealFlavor.appendChild(opt);
  }
  el.dealFlavor.value = deal.flavorId;

  if (el.dealSize.options.length === 0) {
    el.dealSize.innerHTML = '<option value="any">Any Size</option>';
    for (const size of SIZES) {
      const opt = document.createElement('option');
      opt.value = size.id;
      opt.textContent = size.name;
      el.dealSize.appendChild(opt);
    }
  }
  el.dealSize.value = deal.sizeId;

  if (el.dealDiscount.options.length === 0) {
    for (const amt of DEAL_DISCOUNTS) {
      const opt = document.createElement('option');
      opt.value = String(amt);
      opt.textContent =
        amt === 'bogo' ? 'Buy 1 Get 1 Free' : amt === 0 ? 'No Deal' : `-${formatMoney(amt)}`;
      el.dealDiscount.appendChild(opt);
    }
  }
  el.dealDiscount.value = String(deal.discount);

  const dealActive = deal.discount === 'bogo' || Number(deal.discount) > 0;
  if (dealActive) {
    const sizeText = deal.sizeId === 'any' ? 'any size' : getSize(deal.sizeId).name;
    const flavorText = deal.flavorId === 'any' ? 'any flavor' : getFlavor(deal.flavorId).name;
    const dealText =
      deal.discount === 'bogo'
        ? `Buy 1 Get 1 Free on ${sizeText} ${flavorText}`
        : `${formatMoney(deal.discount)} off ${sizeText} ${flavorText}`;
    el.dealSummary.textContent = `Active: ${dealText} (+0.5 ★ bonus, +10% VIP chance)`;
  } else {
    el.dealSummary.textContent = 'No active deal.';
  }
}

function renderPauseState() {
  const isResuming = paused && resumingUntil > 0;
  el.pauseBtn.textContent = isResuming ? '⏳ Get ready…' : paused ? '▶ Resume' : '⏸ Pause';
  el.pauseBtn.setAttribute('aria-pressed', String(paused));
  el.pauseBtn.classList.toggle('paused', paused);
  el.pauseBtn.disabled = onTitleScreen || dayOver;
  el.endDayBtn.hidden = !paused || onTitleScreen || dayOver;
  el.counterPanel.classList.toggle('is-paused', paused);
}

function togglePause() {
  if (onTitleScreen || dayOver) return;
  const timeoutMs = getOrderTimeoutMs(state.currentOrder);
  if (paused) {
    if (resumingUntil > 0) {
      resumingUntil = 0;
    } else {
      resumingUntil = Date.now() + RESUME_DELAY_MS;
    }
  } else {
    pausedRemainingMs = Math.max(0, timeoutMs - (Date.now() - orderStartedAt));
    resumingUntil = 0;
    paused = true;
  }
  renderPauseState();
  renderControls();
  renderCup();
  renderTimer();
}

function saveBestScore() {
  try {
    localStorage.setItem(BEST_SCORE_KEY, String(bestScore));
  } catch {
    // Ignore storage quota errors in restricted browsing modes.
  }
}

function renderTitleScreen() {
  el.titleScreen.hidden = !onTitleScreen;
  el.endScreen.hidden = !dayOver;
  if (dayOver) {
    const popularId = getMostPopularFlavorId(state);
    const popularFlavor = popularId ? getFlavor(popularId) : null;
    const popularCount = popularId ? state.flavorCounts[popularId] || 0 : 0;
    el.endPopular.textContent = popularFlavor
      ? `Most Popular: ${popularFlavor.name} (${popularCount}×)`
      : 'Most Popular: None';

    const filled = Math.floor(state.rating);
    const empty = 5 - filled;
    el.endRating.innerHTML =
      `<span class="stars-filled">${'★'.repeat(filled)}</span>` +
      `<span class="stars-empty">${'☆'.repeat(empty)}</span> ` +
      `<span>${state.rating.toFixed(1)}</span>`;
    el.endRating.setAttribute('aria-label', `${state.rating.toFixed(1)} out of 5 stars`);
    el.finalScore.textContent = String(state.points);
    el.bestScore.textContent = String(bestScore);
    el.endServed.textContent = String(state.served);
    el.endIncorrect.textContent = String(state.incorrect || 0);
    el.endEarned.textContent = formatMoney(state.totalEarned || 0);
    el.newBestNote.hidden = !isNewBest;
  }
}

function isLastCall() {
  return dayStarted && !dayOver && dayRemainingMs <= LAST_CALL_MS;
}

function renderDayTimer() {
  const clock = formatClock(dayRemainingMs);
  el.dayTimerValue.textContent = isLastCall() ? `🔥 ${clock}` : clock;
  el.dayTimerPill.classList.toggle('urgent', dayRemainingMs <= LAST_CALL_MS);
}

function finishDay() {
  dayOver = true;
  dayRemainingMs = 0;
  isNewBest = state.points > bestScore;
  bestScore = updateBestScore(bestScore, state.points);
  saveBestScore();
  localStorage.removeItem(SAVE_KEY);
  renderAll();
}

function flashUnderServe(text, isBad = false) {
  clearTimeout(tipAlertTimer);
  el.tipAlert.classList.remove('flash', 'bad');
  el.tipAlert.textContent = text;
  if (isBad) el.tipAlert.classList.add('bad');
  void el.tipAlert.offsetWidth;
  el.tipAlert.classList.add('flash');
  tipAlertTimer = setTimeout(() => {
    el.tipAlert.textContent = '';
    el.tipAlert.classList.remove('flash', 'bad');
  }, 2000);
}

function renderTimer() {
  const now = Date.now();
  const dt = Math.max(0, now - lastTickAt);
  lastTickAt = now;

  if (onTitleScreen || dayOver) {
    renderDayTimer();
    return;
  }

  if (paused && resumingUntil > 0 && now >= resumingUntil) {
    resumingUntil = 0;
    paused = false;
    orderStartedAt = now - (getOrderTimeoutMs(state.currentOrder) - pausedRemainingMs);
    renderPauseState();
    renderControls();
    renderCup();
  }

  if (!paused && dayStarted) {
    dayRemainingMs = Math.max(0, dayRemainingMs - dt);
    renderDayTimer();
    if (!lastCallAnnounced && dayRemainingMs <= LAST_CALL_MS && dayRemainingMs > 0) {
      lastCallAnnounced = true;
      clearTimeout(vipAlertTimer);
      el.vipAlert.classList.remove('flash', 'rush');
      el.vipAlert.textContent = 'Last Call! 2× Pay & 1.5 pts!';
      el.vipAlert.classList.add('rush');
      void el.vipAlert.offsetWidth;
      el.vipAlert.classList.add('flash');
      vipAlertTimer = setTimeout(() => {
        el.vipAlert.textContent = '';
        el.vipAlert.classList.remove('flash', 'rush');
      }, 2800);
    }
    if (dayRemainingMs <= 0) {
      finishDay();
      return;
    }
  } else {
    renderDayTimer();
  }

  if (!dayStarted) {
    orderStartedAt = now;
  }

  const active = isOrderTimed(state);
  el.timerLabel.hidden = !active;
  el.timerBarTrack.hidden = !active;
  if (!active) return;

  const timeoutMs = getOrderTimeoutMs(state.currentOrder);

  const remainingMs = paused
    ? pausedRemainingMs
    : Math.max(0, timeoutMs - (Date.now() - orderStartedAt));
  if (!paused && remainingMs <= 0) {
    const { wasVip, wasCritic, badReview, penalty, coinPenalty } = expireOrder(state);
    cup = defaultCup();
    orderStartedAt = Date.now();
    save();
    const who = wasCritic ? 'Food Critic' : wasVip ? 'VIP' : 'Customer';
    showFeedback(`${who} left! -$${coinPenalty}, -${penalty} ★`, 'err');
    if (badReview) flashUnderServe('Bad review! -1.5 ★', true);
    renderAll();
    return;
  }

  const pct = (remainingMs / timeoutMs) * 100;
  const urgent = remainingMs <= 3000;
  const statusSuffix = paused ? (resumingUntil > 0 ? ' (Get ready…)' : ' (Paused)') : '';
  el.timerLabel.textContent = `${(remainingMs / 1000).toFixed(1)}s${statusSuffix}`;
  el.timerLabel.classList.toggle('urgent', urgent);
  el.timerBarFill.style.width = `${pct.toFixed(1)}%`;
  el.timerBarFill.classList.toggle('urgent', urgent);
}

function pauseForHint() {
  const timeoutMs = getOrderTimeoutMs(state.currentOrder);
  pausedRemainingMs = Math.max(0, timeoutMs - (Date.now() - orderStartedAt));
  resumingUntil = 0;
  paused = true;
}

function maybePauseForShopHints() {
  if (onTitleScreen || paused) return;
  const hasPaidFlavor = state.unlockedFlavors.some((id) => (getFlavor(id)?.cost || 0) > 0);
  if (!brownSugarHintPaused && !hasPaidFlavor && state.coins >= 25) {
    brownSugarHintPaused = true;
    pauseForHint();
  }
}

function renderAll() {
  maybePauseForShopHints();
  renderTitleScreen();
  renderHeader();
  renderOrder();
  renderControls();
  renderCup();
  renderShop();
  renderPauseState();
  renderTimer();
}

function handleServe() {
  if (onTitleScreen || dayOver || paused || !cup.flavorId || !cup.sizeId) return;
  startDayIfNeeded();
  const result = serveDrink(state, cup, Math.random, isLastCall());
  if (result.ok) {
    cup = defaultCup();
    orderStartedAt = Date.now();
    save();
    const extras = [];
    if (result.breakdown.critic > 0) extras.push(`Critic +$${result.breakdown.critic}, +${result.pointsEarned} pts`);
    if (result.breakdown.vip > 0) extras.push(`VIP +$${result.breakdown.vip}`);
    if (result.breakdown.tip > 0) extras.push(`+$${result.breakdown.tip} tip`);
    const extraNote = extras.length > 0 ? ` (${extras.join(', ')})` : '';
    showFeedback(`+${formatMoney(result.earned)}!${extraNote} Delicious!`, 'ok');

    if (result.breakdown.tip > 0) {
      flashUnderServe(`Customer tipped +$${result.breakdown.tip}!`);
    }
    renderAll();
  } else {
    cup = defaultCup();
    orderStartedAt = Date.now();
    el.cupWrap.classList.remove('shake');
    void el.cupWrap.offsetWidth;
    el.cupWrap.classList.add('shake');
    save();
    const wrongText = `Wrong ${result.mismatches.join(', ')}!`;
    showFeedback(`${wrongText} ${result.wasCritic ? 'Food Critic' : 'Customer'} left`, 'err');
    const detail = result.wasCritic
      ? `${wrongText} Food Critic (-2 ★)`
      : result.badReview
        ? `${wrongText} Bad review (-1.5 ★)`
        : wrongText;
    flashUnderServe(detail, true);
    renderAll();
  }
}

el.serveBtn.addEventListener('click', handleServe);
el.clearBtn.addEventListener('click', () => {
  cup = defaultCup();
  renderControls();
  renderCup();
});

function handleDealChange() {
  setDeal(state, {
    flavorId: el.dealFlavor.value,
    sizeId: el.dealSize.value,
    discount: el.dealDiscount.value === 'bogo' ? 'bogo' : Number(el.dealDiscount.value),
  });
  save();
  renderOrder();
  renderDealBuilder();
}

el.unlockDealBtn.addEventListener('click', () => {
  const res = buyUpgrade(state, 'custom_deal');
  if (res.ok) {
    save();
    showFeedback('Unlocked Custom Deal!', 'ok');
    renderAll();
  }
});

el.dealFlavor.addEventListener('change', handleDealChange);
el.dealSize.addEventListener('change', handleDealChange);
el.dealDiscount.addEventListener('change', handleDealChange);

el.startBtn.addEventListener('click', () => {
  onTitleScreen = false;
  dayOver = false;
  dayStarted = false;
  lastCallAnnounced = false;
  dayRemainingMs = DAY_DURATION_MS;
  lastTickAt = Date.now();
  orderStartedAt = Date.now();
  save();
  renderAll();
});

el.playAgainBtn.addEventListener('click', () => {
  state = createInitialState();
  cup = defaultCup();
  paused = false;
  resumingUntil = 0;
  brownSugarHintPaused = false;
  dayOver = false;
  dayStarted = false;
  lastCallAnnounced = false;
  isNewBest = false;
  dayRemainingMs = DAY_DURATION_MS;
  lastTickAt = Date.now();
  orderStartedAt = Date.now();
  clearTimeout(tipAlertTimer);
  el.tipAlert.textContent = '';
  el.tipAlert.classList.remove('flash', 'bad');
  save();
  renderAll();
});

el.homeBtn.addEventListener('click', () => {
  localStorage.removeItem(SAVE_KEY);
  state = createInitialState();
  cup = defaultCup();
  paused = false;
  resumingUntil = 0;
  brownSugarHintPaused = false;
  dayOver = false;
  dayStarted = false;
  lastCallAnnounced = false;
  isNewBest = false;
  dayRemainingMs = DAY_DURATION_MS;
  lastTickAt = Date.now();
  orderStartedAt = Date.now();
  clearTimeout(tipAlertTimer);
  el.tipAlert.textContent = '';
  el.tipAlert.classList.remove('flash', 'bad');
  onTitleScreen = true;
  renderAll();
});

el.pauseBtn.addEventListener('click', togglePause);
el.endDayBtn.addEventListener('click', () => {
  if (onTitleScreen || dayOver) return;
  paused = false;
  resumingUntil = 0;
  finishDay();
});

el.resetBtn.addEventListener('click', () => {
  if (!window.confirm('Reset all coins, flavors, and upgrades?')) return;
  localStorage.removeItem(SAVE_KEY);
  state = createInitialState();
  cup = defaultCup();
  paused = false;
  resumingUntil = 0;
  brownSugarHintPaused = false;
  dayOver = false;
  dayStarted = false;
  lastCallAnnounced = false;
  isNewBest = false;
  dayRemainingMs = DAY_DURATION_MS;
  lastTickAt = Date.now();
  clearTimeout(tipAlertTimer);
  el.tipAlert.textContent = '';
  el.tipAlert.classList.remove('flash', 'bad');
  onTitleScreen = true;
  orderStartedAt = Date.now();
  renderAll();
});

window.addEventListener('keydown', (e) => {
  if (onTitleScreen || dayOver || paused) return;
  if (e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;
  if (e.key >= '1' && e.key <= '7') {
    const flavor = FLAVORS[Number(e.key) - 1];
    if (flavor && state.unlockedFlavors.includes(flavor.id)) {
      startDayIfNeeded();
      cup.flavorId = flavor.id;
      if (flavor.id === 'daily') {
        currentDailyPalette = DAILY_PALETTES[Math.floor(Math.random() * DAILY_PALETTES.length)];
      }
      renderControls();
      renderCup();
    }
  } else if (e.key.toLowerCase() === 's') {
    startDayIfNeeded();
    cup.sizeId = 'small';
    renderControls();
    renderCup();
  } else if (e.key.toLowerCase() === 'm') {
    startDayIfNeeded();
    cup.sizeId = 'medium';
    renderControls();
    renderCup();
  } else if (e.key.toLowerCase() === 'l') {
    startDayIfNeeded();
    cup.sizeId = 'large';
    renderControls();
    renderCup();
  } else if (e.key === 'Enter' || e.key === ' ') {
    if (cup.flavorId && cup.sizeId) {
      e.preventDefault();
      handleServe();
    }
  } else if (e.key === 'Backspace') {
    cup = defaultCup();
    renderControls();
    renderCup();
  }
});

setInterval(renderTimer, 100);

renderAll();
