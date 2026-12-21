export const FLAVORS = [
  { id: 'daily', name: 'The Daily Mix', cost: 0, price: 3, color: '#e05252', accent: '#b83232', isDaily: true },
  { id: 'classic', name: 'Classic Milk Tea', cost: 0, price: 3, color: '#d7a87e', accent: '#b88356' },
  { id: 'brownsugar', name: 'Brown Sugar Tiger', cost: 25, price: 5, color: '#8a4f28', accent: '#4a240e' },
  { id: 'taro', name: 'Taro Milk Tea', cost: 60, price: 5.5, color: '#c4a6e6', accent: '#8f6bc2' },
  { id: 'matcha', name: 'Matcha Latte', cost: 125, price: 6, color: '#9bc98d', accent: '#5a8d4e' },
  { id: 'strawberry', name: 'Strawberry Milk', cost: 150, price: 7, points: 2, color: '#f6a8b8', accent: '#dc6b85' },
  { id: 'mango', name: 'Mango Pomelo', cost: 175, price: 8, points: 2, color: '#f9ca62', accent: '#e59524' },
];

export const SIZES = [
  { id: 'small', name: 'Small', short: 'S', bonus: 1 },
  { id: 'medium', name: 'Medium', short: 'M', bonus: 2 },
  { id: 'large', name: 'Large', short: 'L', bonus: 3 },
];

export const PEARL_LEVELS = [
  { id: 'none', name: 'No Pearls', bonus: 0 },
  { id: 'regular', name: 'Regular Pearls', bonus: 0 },
  { id: 'extra', name: 'Extra Pearls', bonus: 0.5 },
  { id: 'popping', name: 'Popping Boba', bonus: 0.5 },
];

export const JELLIES = [
  { id: 'none', name: 'No Jelly', bonus: 0, color: 'transparent' },
  { id: 'grass', name: 'Grass Jelly', bonus: 0.5, color: '#2f292b' },
  { id: 'lychee', name: 'Lychee Jelly', bonus: 0.5, color: '#fff3f6' },
];

export const ICE_LEVELS = [
  { id: 'none', name: 'No Ice' },
  { id: 'less', name: 'Less Ice' },
  { id: 'regular', name: 'Regular Ice' },
  { id: 'extra', name: 'Extra Ice' },
];

export const SWEETNESS_LEVELS = [
  { id: '0', name: '0% Sweet' },
  { id: '25', name: '25% Sweet' },
  { id: '50', name: '50% Sweet' },
  { id: '100', name: '100% Sweet' },
];

export const UPGRADES = [
  {
    id: 'premium_toppings',
    name: 'Premium Toppings',
    cost: 50,
    description: 'Adds +$0.50 to Pearls & Jelly toppings.',
  },
  {
    id: 'tip_jar',
    name: 'Tip Jar',
    cost: 150,
    description: '30% chance to add a +$3 tip on each drink.',
  },
  {
    id: 'custom_deal',
    name: 'Custom Deal',
    cost: 100,
    description: 'Unlocks custom drink discounts & BOGO promos.',
    inDealSection: true,
  },
];

export const CUSTOMER_AVATARS = ['🐻', '🐱', '🐰', '🦊', '🐼', '🐸', '🐶', '🐨'];
export const NORMAL_TIMEOUT_MS = 30000;
export const VIP_TIMEOUT_MS = 15000;
export const VIP_CHANCE = 0.15;
export const VIP_DEAL_BONUS_CHANCE = 0.1;
export const VIP_BONUS = 2;
export const RUSH_HOUR_CHANCE = 0.05;
export const RUSH_HOUR_LENGTH = 3;
export const WARMUP_ORDERS = 10;
export const DAY_DURATION_MS = 5 * 60 * 1000;
export const LAST_CALL_MS = 60 * 1000;
export const CRITIC_CHANCE = 0.12;
export const CRITIC_BONUS = 15;
export const CRITIC_POINTS = 5;
export const CRITIC_PENALTY = 2;
export const BAD_REVIEW_CHANCE = 0.2;
export const BAD_REVIEW_PENALTY = 1.5;
export const DEAL_DISCOUNTS = [0, 0.5, 1, 2, 'bogo'];

const byId = (list, id) => list.find((item) => item.id === id);
export const getFlavor = (id) => byId(FLAVORS, id);
export const getSize = (id) => byId(SIZES, id);
export const getPearlLevel = (id) => byId(PEARL_LEVELS, id);
export const getJelly = (id) => byId(JELLIES, id);
export const getIceLevel = (id) => byId(ICE_LEVELS, id);
export const getSweetnessLevel = (id) => byId(SWEETNESS_LEVELS, id);
export const getUpgrade = (id) => byId(UPGRADES, id);

function pick(list, rng) {
  const index = Math.min(list.length - 1, Math.floor(rng() * list.length));
  return list[index];
}

export function isOrderOnDeal(state, order) {
  if (!state.upgrades || !state.upgrades.includes('custom_deal')) return false;
  const deal = state.deal;
  const hasDiscount = deal && (deal.discount === 'bogo' || Number(deal.discount) > 0);
  if (!hasDiscount || !order) return false;
  const flavorOk = deal.flavorId === 'any' || deal.flavorId === order.flavorId;
  const sizeOk = deal.sizeId === 'any' || deal.sizeId === order.sizeId;
  return flavorOk && sizeOk;
}

export function setDeal(state, nextDeal) {
  if (!state.upgrades || !state.upgrades.includes('custom_deal')) {
    state.bogoFreeNext = false;
    state.deal = { flavorId: 'any', sizeId: 'any', discount: 0 };
    return state.deal;
  }
  const flavorId =
    nextDeal &&
    (nextDeal.flavorId === 'any' || state.unlockedFlavors.includes(nextDeal.flavorId))
      ? nextDeal.flavorId
      : 'any';
  const sizeId =
    nextDeal && (nextDeal.sizeId === 'any' || Boolean(getSize(nextDeal.sizeId)))
      ? nextDeal.sizeId
      : 'any';
  const rawDiscount = nextDeal ? nextDeal.discount : 0;
  const discount =
    rawDiscount === 'bogo'
      ? 'bogo'
      : DEAL_DISCOUNTS.includes(Number(rawDiscount))
        ? Number(rawDiscount)
        : 0;
  if (discount !== 'bogo') state.bogoFreeNext = false;
  state.deal = { flavorId, sizeId, discount };
  return state.deal;
}

export function generateOrder(state, rng = Math.random) {
  const unlocked = state.unlockedFlavors.length > 0 ? state.unlockedFlavors : ['classic'];
  const avatar = pick(CUSTOMER_AVATARS, rng);
  let flavorId = pick(unlocked, rng);
  let sizeId = pick(SIZES, rng).id;
  const pearlId = pick(PEARL_LEVELS, rng).id;
  const jellyId = pick(JELLIES, rng).id;
  const iceId = pick(ICE_LEVELS, rng).id;
  const sweetnessId = pick(SWEETNESS_LEVELS, rng).id;

  const deal = state.deal;
  const dealActive =
    state.upgrades &&
    state.upgrades.includes('custom_deal') &&
    deal &&
    (deal.discount === 'bogo' || Number(deal.discount) > 0);
  if (dealActive && rng() < 0.5) {
    if (deal.flavorId !== 'any' && unlocked.includes(deal.flavorId)) flavorId = deal.flavorId;
    if (deal.sizeId !== 'any' && getSize(deal.sizeId)) sizeId = deal.sizeId;
  }

  let isVip = false;
  let isCritic = false;
  let rushHourStarted = false;
  let inRushHour = false;
  if (isTimerActive(state)) {
    const vipChance = VIP_CHANCE + (dealActive ? VIP_DEAL_BONUS_CHANCE : 0);
    if (state.rushHourRemaining > 0) {
      state.rushHourRemaining -= 1;
      isVip = true;
      inRushHour = true;
    } else if (rng() < RUSH_HOUR_CHANCE) {
      state.rushHourRemaining = RUSH_HOUR_LENGTH - 1;
      isVip = true;
      rushHourStarted = true;
      inRushHour = true;
    } else if (rng() < vipChance) {
      isVip = true;
    } else if (!state.criticVisited && rng() < CRITIC_CHANCE) {
      isCritic = true;
      state.criticVisited = true;
    }
  }

  return {
    avatar: isCritic ? '🧐' : avatar,
    flavorId,
    sizeId,
    pearlId,
    jellyId,
    iceId,
    sweetnessId,
    isVip,
    isCritic,
    rushHourStarted,
    inRushHour,
  };
}

export function getOrderTimeoutMs(order) {
  return order && (order.isVip || order.isCritic) ? VIP_TIMEOUT_MS : NORMAL_TIMEOUT_MS;
}

export function isTimerActive(state) {
  return (state.served || 0) >= WARMUP_ORDERS;
}

export function isOrderTimed(state, order = state.currentOrder) {
  return Boolean(order);
}

export function createInitialState(rng = Math.random) {
  const state = {
    coins: 0,
    totalEarned: 0,
    served: 0,
    incorrect: 0,
    points: 0,
    streak: 0,
    rating: 0,
    rushHourRemaining: 0,
    criticVisited: false,
    unlockedFlavors: ['classic', 'daily'],
    upgrades: [],
    flavorCounts: {},
    deal: { flavorId: 'any', sizeId: 'any', discount: 0 },
    bogoFreeNext: false,
    currentOrder: null,
  };
  state.currentOrder = generateOrder(state, rng);
  return state;
}

export function getMostPopularFlavorId(state) {
  const counts = state.flavorCounts || {};
  let bestId = null;
  let bestCount = 0;
  for (const flavor of FLAVORS) {
    const count = counts[flavor.id] || 0;
    if (count > bestCount) {
      bestCount = count;
      bestId = flavor.id;
    }
  }
  return bestId;
}

export function getFlavorPrice(state, flavorId) {
  const flavor = getFlavor(flavorId);
  if (!flavor) return 0;
  return flavor.price + (getMostPopularFlavorId(state) === flavorId ? 1 : 0);
}

const roundMoney = (n) => Math.round(n * 100) / 100;
const roundScore = (n) => Math.round(n * 10) / 10;

export function formatMoney(n) {
  const rounded = roundMoney(Number(n) || 0);
  return Number.isInteger(rounded) ? `$${rounded}` : `$${rounded.toFixed(2)}`;
}

export function formatClock(ms) {
  const totalSeconds = Math.max(0, Math.ceil((Number(ms) || 0) / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function updateBestScore(currentBest, score) {
  const best = Number.isFinite(currentBest) && currentBest > 0 ? roundScore(currentBest) : 0;
  const next = Number.isFinite(score) && score > 0 ? roundScore(score) : 0;
  return Math.max(best, next);
}

export function calculateDrinkPayout(state, order, rng = Math.random, isLastCall = false) {
  const flavor = getFlavor(order.flavorId);
  const size = getSize(order.sizeId);
  const pearl = getPearlLevel(order.pearlId);
  const jelly = getJelly(order.jellyId);
  if (!flavor || !size || !pearl || !jelly) {
    return { base: 0, toppings: 0, vip: 0, critic: 0, tip: 0, streak: 0, discount: 0, total: 0 };
  }

  const base = roundMoney(getFlavorPrice(state, order.flavorId) + size.bonus);
  const hasPremium = state.upgrades.includes('premium_toppings');
  const pearlBonus = pearl.bonus + (hasPremium && pearl.id !== 'none' ? 0.5 : 0);
  const jellyBonus = jelly.bonus + (hasPremium && jelly.id !== 'none' ? 0.5 : 0);
  const toppings = roundMoney(pearlBonus + jellyBonus);
  const vip = order.isVip ? VIP_BONUS : 0;
  const critic = order.isCritic ? CRITIC_BONUS : 0;
  const tip = state.upgrades.includes('tip_jar') && rng() < 0.3 ? 3 : 0;
  const streak = Math.min(state.streak, 10);
  let discount = 0;
  if (isOrderOnDeal(state, order)) {
    discount =
      state.deal.discount === 'bogo'
        ? state.bogoFreeNext
          ? roundMoney(base + toppings)
          : 0
        : state.deal.discount;
  }

  const subtotal = Math.max(0, base + toppings + vip + critic + tip + streak - discount);
  return {
    base,
    toppings,
    vip,
    critic,
    tip,
    streak,
    discount,
    total: roundMoney(isLastCall ? subtotal * 2 : subtotal),
  };
}

export function serveDrink(state, cup, rng = Math.random, isLastCall = false) {
  const order = state.currentOrder;
  const mismatches = [];
  if (!cup || !state.unlockedFlavors.includes(cup.flavorId) || cup.flavorId !== order.flavorId) {
    mismatches.push('flavor');
  }
  if (!cup || cup.sizeId !== order.sizeId) mismatches.push('size');
  if (!cup || cup.pearlId !== order.pearlId) mismatches.push('pearls');
  if (!cup || cup.jellyId !== order.jellyId) mismatches.push('jelly');
  if (!cup || cup.iceId !== order.iceId) mismatches.push('ice');
  if (!cup || cup.sweetnessId !== order.sweetnessId) mismatches.push('sweetness');

  if (mismatches.length > 0) {
    state.streak = 0;
    state.incorrect = (state.incorrect || 0) + 1;
    const wasCritic = Boolean(order && order.isCritic);
    const badReview = !wasCritic && rng() < BAD_REVIEW_CHANCE;
    const penalty = wasCritic ? CRITIC_PENALTY : badReview ? BAD_REVIEW_PENALTY : 1;
    const currentRating = Number.isFinite(state.rating) ? state.rating : 0;
    state.rating = Math.max(0, Math.round((currentRating - penalty) * 10) / 10);
    state.currentOrder = generateOrder(state, rng);
    return { ok: false, mismatches, earned: 0, wasCritic, badReview, penalty, state };
  }

  const breakdown = calculateDrinkPayout(state, order, rng, isLastCall);
  const basePoints = (getFlavor(order.flavorId) && getFlavor(order.flavorId).points) || 1;
  const pointsEarned = order.isCritic
    ? CRITIC_POINTS
    : isLastCall
      ? roundScore(basePoints * 1.5)
      : basePoints;
  state.coins = roundMoney(state.coins + breakdown.total);
  state.totalEarned = roundMoney((state.totalEarned || 0) + breakdown.total);
  state.served += 1;
  state.points = roundScore((state.points || 0) + pointsEarned);
  state.streak += 1;
  const currentRating = Number.isFinite(state.rating) ? state.rating : 0;
  const onDeal = isOrderOnDeal(state, order);
  const ratingGain = order.isCritic ? 1.5 : onDeal ? 1 : 0.5;
  state.rating = Math.min(5, Math.round((currentRating + ratingGain) * 10) / 10);
  if (onDeal && state.deal.discount === 'bogo') {
    state.bogoFreeNext = !state.bogoFreeNext;
  }
  state.flavorCounts = state.flavorCounts || {};
  state.flavorCounts[order.flavorId] = (state.flavorCounts[order.flavorId] || 0) + 1;
  state.currentOrder = generateOrder(state, rng);

  return { ok: true, mismatches: [], earned: breakdown.total, pointsEarned, breakdown, state };
}

export function expireOrder(state, rng = Math.random) {
  const wasVip = Boolean(state.currentOrder && state.currentOrder.isVip);
  const wasCritic = Boolean(state.currentOrder && state.currentOrder.isCritic);
  const badReview = !wasCritic && rng() < BAD_REVIEW_CHANCE;
  const penalty = wasCritic ? CRITIC_PENALTY : badReview ? BAD_REVIEW_PENALTY : 1;
  state.streak = 0;
  state.coins = roundMoney(Math.max(0, state.coins - 10));
  const currentRating = Number.isFinite(state.rating) ? state.rating : 0;
  state.rating = Math.max(0, Math.round((currentRating - penalty) * 10) / 10);
  state.currentOrder = generateOrder(state, rng);
  return { wasVip, wasCritic, badReview, penalty, coinPenalty: 10, rating: state.rating, state };
}

export function buyFlavor(state, flavorId) {
  const flavor = getFlavor(flavorId);
  if (!flavor) return { ok: false, reason: 'unknown_flavor' };
  if (state.unlockedFlavors.includes(flavorId)) return { ok: false, reason: 'already_owned' };
  if (state.coins < flavor.cost) return { ok: false, reason: 'insufficient_coins' };

  state.coins = roundMoney(state.coins - flavor.cost);
  state.unlockedFlavors.push(flavorId);
  return { ok: true, flavor, state };
}

export function buyUpgrade(state, upgradeId) {
  const upgrade = getUpgrade(upgradeId);
  if (!upgrade) return { ok: false, reason: 'unknown_upgrade' };
  if (state.upgrades.includes(upgradeId)) return { ok: false, reason: 'already_owned' };
  if (state.coins < upgrade.cost) return { ok: false, reason: 'insufficient_coins' };

  state.coins = roundMoney(state.coins - upgrade.cost);
  state.upgrades.push(upgradeId);
  return { ok: true, upgrade, state };
}

export function serializeState(state) {
  return JSON.stringify(state);
}

export function hydrateState(raw, rng = Math.random) {
  if (!raw || typeof raw !== 'string') return createInitialState(rng);
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return createInitialState(rng);

    const unlockedFlavors = Array.isArray(parsed.unlockedFlavors)
      ? [...new Set(parsed.unlockedFlavors.filter((id) => Boolean(getFlavor(id))))]
      : [];
    if (!unlockedFlavors.includes('classic')) unlockedFlavors.unshift('classic');
    if (!unlockedFlavors.includes('daily')) unlockedFlavors.push('daily');

    const upgrades = Array.isArray(parsed.upgrades)
      ? [...new Set(parsed.upgrades.filter((id) => Boolean(getUpgrade(id))))]
      : [];

    const flavorCounts = {};
    if (parsed.flavorCounts && typeof parsed.flavorCounts === 'object') {
      for (const [id, count] of Object.entries(parsed.flavorCounts)) {
        if (getFlavor(id) && Number.isFinite(count) && count > 0) {
          flavorCounts[id] = Math.floor(count);
        }
      }
    }

    const rating =
      Number.isFinite(parsed.rating) && parsed.rating >= 0 && parsed.rating <= 5
        ? Math.round(parsed.rating * 10) / 10
        : 0;

    const served = Number.isFinite(parsed.served) && parsed.served >= 0 ? Math.floor(parsed.served) : 0;
    const rushHourRemaining =
      served >= WARMUP_ORDERS &&
      Number.isFinite(parsed.rushHourRemaining) &&
      parsed.rushHourRemaining > 0
        ? Math.floor(parsed.rushHourRemaining)
        : 0;

    const state = {
      coins: Number.isFinite(parsed.coins) && parsed.coins >= 0 ? roundMoney(parsed.coins) : 0,
      totalEarned:
        Number.isFinite(parsed.totalEarned) && parsed.totalEarned >= 0
          ? roundMoney(parsed.totalEarned)
          : 0,
      served,
      incorrect:
        Number.isFinite(parsed.incorrect) && parsed.incorrect >= 0
          ? Math.floor(parsed.incorrect)
          : 0,
      points:
        Number.isFinite(parsed.points) && parsed.points >= 0 ? roundScore(parsed.points) : served,
      streak: Number.isFinite(parsed.streak) && parsed.streak >= 0 ? Math.floor(parsed.streak) : 0,
      rating,
      rushHourRemaining,
      criticVisited: Boolean(parsed.criticVisited),
      unlockedFlavors,
      upgrades,
      flavorCounts,
      deal: { flavorId: 'any', sizeId: 'any', discount: 0 },
      bogoFreeNext: Boolean(parsed.bogoFreeNext),
      currentOrder: null,
    };
    setDeal(state, parsed.deal);

    const o = parsed.currentOrder;
    const validOrder =
      o &&
      typeof o === 'object' &&
      unlockedFlavors.includes(o.flavorId) &&
      Boolean(getSize(o.sizeId)) &&
      Boolean(getPearlLevel(o.pearlId)) &&
      Boolean(getJelly(o.jellyId)) &&
      Boolean(getIceLevel(o.iceId)) &&
      Boolean(getSweetnessLevel(o.sweetnessId));

    state.currentOrder = validOrder
      ? {
          avatar: typeof o.avatar === 'string' && o.avatar ? o.avatar : CUSTOMER_AVATARS[0],
          flavorId: o.flavorId,
          sizeId: o.sizeId,
          pearlId: o.pearlId,
          jellyId: o.jellyId,
          iceId: o.iceId,
          sweetnessId: o.sweetnessId,
          isVip: isTimerActive(state) && Boolean(o.isVip),
          isCritic: isTimerActive(state) && Boolean(o.isCritic),
          rushHourStarted: isTimerActive(state) && Boolean(o.rushHourStarted),
          inRushHour: isTimerActive(state) && Boolean(o.inRushHour),
        }
      : generateOrder(state, rng);

    return state;
  } catch {
    return createInitialState(rng);
  }
}
