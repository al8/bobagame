import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialState,
  generateOrder,
  getOrderTimeoutMs,
  formatClock,
  updateBestScore,
  DAY_DURATION_MS,
  isTimerActive,
  isOrderTimed,
  isOrderOnDeal,
  setDeal,
  getMostPopularFlavorId,
  getFlavorPrice,
  calculateDrinkPayout,
  serveDrink,
  expireOrder,
  buyFlavor,
  buyUpgrade,
  serializeState,
  hydrateState,
} from '../src/logic.js';

const fixedRng = () => 0.4;

test('initial state starts with classic and daily flavors and a valid order', () => {
  const state = createInitialState(fixedRng);
  assert.equal(state.coins, 0);
  assert.equal(state.rating, 0);
  assert.deepEqual(state.unlockedFlavors, ['classic', 'daily']);
  assert.equal(state.currentOrder.flavorId, 'classic');
  assert.equal(state.currentOrder.sizeId, 'medium');
  assert.equal(state.currentOrder.pearlId, 'regular');
  assert.equal(state.currentOrder.jellyId, 'grass');
  assert.equal(state.currentOrder.iceId, 'less');
  assert.equal(state.currentOrder.sweetnessId, '25');
});

test('serveDrink awards payout on exact match and rejects mismatches', () => {
  const state = createInitialState(fixedRng);
  // Classic ($3) + medium (+$2) = 5, regular pearls (+$0) + grass jelly (+$0.50) = 0.5, tip (0), streak (0) -> 5.5
  const expected = calculateDrinkPayout(state, state.currentOrder);
  assert.equal(expected.total, 5.5);

  const prevOrder = state.currentOrder;
  const wrong = serveDrink(
    state,
    {
      flavorId: 'classic',
      sizeId: 'small',
      pearlId: 'regular',
      jellyId: 'none',
      iceId: 'extra',
      sweetnessId: '100',
    },
    fixedRng,
  );
  assert.equal(wrong.ok, false);
  assert.deepEqual(wrong.mismatches, ['size', 'jelly', 'ice', 'sweetness']);
  assert.notEqual(state.currentOrder, prevOrder);
  assert.equal(state.coins, 0);
  assert.equal(state.incorrect, 1);
  assert.equal(state.totalEarned, 0);
  assert.equal(state.streak, 0);
  assert.equal(state.rating, 0);

  const ok = serveDrink(
    state,
    {
      flavorId: 'classic',
      sizeId: 'medium',
      pearlId: 'regular',
      jellyId: 'grass',
      iceId: 'less',
      sweetnessId: '25',
    },
    fixedRng,
  );
  assert.equal(ok.ok, true);
  assert.equal(ok.earned, 5.5);
  assert.equal(state.coins, 5.5);
  assert.equal(state.totalEarned, 5.5);
  assert.equal(state.served, 1);
  assert.equal(state.incorrect, 1);
  assert.equal(state.streak, 1);
  assert.equal(state.rating, 0.5);

  state.rating = 2.5;
  serveDrink(state, { flavorId: 'classic', sizeId: 'small', pearlId: 'none', jellyId: 'none' }, fixedRng);
  assert.equal(state.rating, 1.5);

  // Repeated correct orders cap rating at 5.0
  for (let i = 0; i < 10; i++) {
    serveDrink(
      state,
      {
        flavorId: 'classic',
        sizeId: 'medium',
        pearlId: 'regular',
        jellyId: 'grass',
        iceId: 'less',
        sweetnessId: '25',
      },
      fixedRng,
    );
  }
  assert.equal(state.rating, 5);
});

test('buyFlavor validates coins and duplicate ownership', () => {
  const state = createInitialState(fixedRng);
  assert.equal(buyFlavor(state, 'brownsugar').reason, 'insufficient_coins');

  state.coins = 30;
  const bought = buyFlavor(state, 'brownsugar');
  assert.equal(bought.ok, true);
  assert.equal(state.coins, 5);
  assert.ok(state.unlockedFlavors.includes('brownsugar'));

  assert.equal(buyFlavor(state, 'brownsugar').reason, 'already_owned');
});

test('buyUpgrade applies premium toppings and tip jar', () => {
  const state = createInitialState(fixedRng);
  state.coins = 400;

  assert.equal(buyFlavor(state, 'taro').ok, true);
  assert.equal(buyUpgrade(state, 'premium_toppings').ok, true);
  assert.equal(buyUpgrade(state, 'tip_jar').ok, true);

  // Taro ($5.50) + large (+$3) = 8.5, extra pearls (0.5+0.5) + lychee (0.5+0.5) = 2, streak 0 -> 10.5 (+3 when rng < 0.3)
  const order = { flavorId: 'taro', sizeId: 'large', pearlId: 'extra', jellyId: 'lychee' };
  const tipped = calculateDrinkPayout(state, order, () => 0.1);
  assert.equal(tipped.tip, 3);
  assert.equal(tipped.total, 13.5);

  const notTipped = calculateDrinkPayout(state, order, () => 0.5);
  assert.equal(notTipped.tip, 0);
  assert.equal(notTipped.total, 10.5);

  // Regular pearls ($0 + $0.50) + no jelly ($0) -> toppings = $0.50
  const regularPearls = calculateDrinkPayout(
    state,
    { flavorId: 'taro', sizeId: 'small', pearlId: 'regular', jellyId: 'none' },
    () => 0.5,
  );
  assert.equal(regularPearls.toppings, 0.5);
  assert.equal(regularPearls.total, 7);

  // Popping boba ($0.50 + $0.50 premium) + no jelly ($0) -> toppings = $1.00
  const popping = calculateDrinkPayout(
    state,
    { flavorId: 'taro', sizeId: 'small', pearlId: 'popping', jellyId: 'none' },
    () => 0.5,
  );
  assert.equal(popping.toppings, 1);
  assert.equal(popping.total, 7.5);
});

test('hydrateState round-trips valid state and recovers from invalid JSON', () => {
  const state = createInitialState(fixedRng);
  state.coins = 77.5;
  state.totalEarned = 142.5;
  state.incorrect = 3;
  state.rating = 3.5;
  state.unlockedFlavors.push('brownsugar');
  state.flavorCounts = { classic: 2, brownsugar: 5 };
  const restored = hydrateState(serializeState(state), fixedRng);
  assert.equal(restored.coins, 77.5);
  assert.equal(restored.totalEarned, 142.5);
  assert.equal(restored.incorrect, 3);
  assert.equal(restored.rating, 3.5);
  assert.deepEqual(restored.unlockedFlavors, ['classic', 'daily', 'brownsugar']);
  assert.deepEqual(restored.flavorCounts, { classic: 2, brownsugar: 5 });

  const recovered = hydrateState('{bad json', fixedRng);
  assert.equal(recovered.coins, 0);
  assert.equal(recovered.rating, 0);
  assert.deepEqual(recovered.unlockedFlavors, ['classic', 'daily']);
  assert.deepEqual(recovered.flavorCounts, {});
});

test('most popular flavor gets +$1 base price and shifts as serve counts change', () => {
  const state = createInitialState(fixedRng);
  assert.equal(getMostPopularFlavorId(state), null);
  assert.equal(getFlavorPrice(state, 'classic'), 3);
  assert.equal(getFlavorPrice(state, 'daily'), 3);

  // Serve 1 classic -> classic becomes most popular ($3 + $1 = $4)
  serveDrink(
    state,
    {
      flavorId: 'classic',
      sizeId: 'medium',
      pearlId: 'regular',
      jellyId: 'grass',
      iceId: 'less',
      sweetnessId: '25',
    },
    fixedRng,
  );
  assert.equal(getMostPopularFlavorId(state), 'classic');
  assert.equal(getFlavorPrice(state, 'classic'), 4);
  assert.equal(getFlavorPrice(state, 'brownsugar'), 5);

  // Unlock brownsugar and serve it twice -> brownsugar takes over ($5 + $1 = $6), classic returns to $3
  state.coins = 50;
  buyFlavor(state, 'brownsugar');
  const bsOrder = {
    avatar: '🐻',
    flavorId: 'brownsugar',
    sizeId: 'small',
    pearlId: 'none',
    jellyId: 'none',
    iceId: 'none',
    sweetnessId: '0',
  };
  state.currentOrder = { ...bsOrder };
  serveDrink(state, bsOrder, fixedRng);
  // Tied at 1 each -> classic still holds lead
  assert.equal(getMostPopularFlavorId(state), 'classic');

  state.currentOrder = { ...bsOrder };
  serveDrink(state, bsOrder, fixedRng);
  assert.equal(getMostPopularFlavorId(state), 'brownsugar');
  assert.equal(getFlavorPrice(state, 'brownsugar'), 6);
  assert.equal(getFlavorPrice(state, 'classic'), 3);
});

test('expireOrder drops rating by 1 (or 1.5 on bad review), deducts $10, resets streak, and replaces the order', () => {
  const state = createInitialState(fixedRng);
  state.coins = 25;
  state.rating = 2;
  state.streak = 4;

  // Normal timeout (rng >= 0.2) -> -1 star
  const normal = expireOrder(state, () => 0.5);
  assert.equal(normal.badReview, false);
  assert.equal(normal.penalty, 1);
  assert.equal(state.coins, 15);
  assert.equal(state.rating, 1);
  assert.equal(state.streak, 0);

  // Bad review timeout (rng < 0.2) -> -1.5 stars
  state.rating = 3;
  const bad = expireOrder(state, () => 0.1);
  assert.equal(bad.badReview, true);
  assert.equal(bad.penalty, 1.5);
  assert.equal(state.rating, 1.5);

  // Bad review on wrong drink (rng < 0.2) -> -1.5 stars
  const badWrong = serveDrink(
    state,
    { flavorId: 'classic', sizeId: 'large', pearlId: 'extra', jellyId: 'lychee', iceId: 'extra', sweetnessId: '100' },
    () => 0.1,
  );
  assert.equal(badWrong.ok, false);
  assert.equal(badWrong.badReview, true);
  assert.equal(badWrong.penalty, 1.5);
  assert.equal(state.rating, 0);

  state.coins = 4;
  state.rating = 0;
  expireOrder(state, () => 0.5);
  assert.equal(state.coins, 0);
  assert.equal(state.rating, 0);
});

test('VIP orders spawn at 15% chance, pay +$2, have 15s timer, and penalize 1 star on timeout', () => {
  const state = createInitialState(fixedRng);
  state.served = 10;
  assert.equal(state.currentOrder.isVip, false);
  assert.equal(getOrderTimeoutMs(state.currentOrder), 30000);

  const vipOrder = generateOrder(state, () => 0.1);
  assert.equal(vipOrder.isVip, true);
  assert.equal(getOrderTimeoutMs(vipOrder), 15000);

  const normalPayout = calculateDrinkPayout(state, { ...vipOrder, isVip: false }, () => 0.5);
  const vipPayout = calculateDrinkPayout(state, vipOrder, () => 0.5);
  assert.equal(vipPayout.vip, 2);
  assert.equal(vipPayout.total, normalPayout.total + 2);

  state.currentOrder = vipOrder;
  state.rating = 3;
  const expired = expireOrder(state, fixedRng);
  assert.equal(expired.wasVip, true);
  assert.equal(expired.penalty, 1);
  assert.equal(state.rating, 2);
});

test('Rush Hour triggers at 5% chance and spawns 3 VIP orders in a row', () => {
  const state = createInitialState(fixedRng);
  state.served = 10;
  assert.equal(state.rushHourRemaining, 0);

  // Trigger Rush Hour (rng < 0.05) -> VIP #1 with rushHourStarted = true
  const first = generateOrder(state, () => 0.02);
  assert.equal(first.isVip, true);
  assert.equal(first.rushHourStarted, true);
  assert.equal(first.inRushHour, true);
  assert.equal(state.rushHourRemaining, 2);

  // Even with high rng (0.99), VIP #2 and #3 are forced
  const second = generateOrder(state, () => 0.99);
  assert.equal(second.isVip, true);
  assert.equal(second.rushHourStarted, false);
  assert.equal(second.inRushHour, true);
  assert.equal(state.rushHourRemaining, 1);

  const third = generateOrder(state, () => 0.99);
  assert.equal(third.isVip, true);
  assert.equal(third.rushHourStarted, false);
  assert.equal(third.inRushHour, true);
  assert.equal(state.rushHourRemaining, 0);

  // 4th order returns to normal
  const fourth = generateOrder(state, () => 0.99);
  assert.equal(fourth.isVip, false);
  assert.equal(fourth.rushHourStarted, false);
  assert.equal(fourth.inRushHour, false);
});

test('first 10 orders have 30s normal timer, no VIPs, and no Rush Hour', () => {
  const state = createInitialState(fixedRng);
  assert.equal(isTimerActive(state), false);
  const warmupOrder = generateOrder(state, () => 0.01);
  assert.equal(warmupOrder.isVip, false);
  assert.equal(warmupOrder.rushHourStarted, false);
  assert.equal(isOrderTimed(state, warmupOrder), true);
  assert.equal(getOrderTimeoutMs(warmupOrder), 30000);
  assert.equal(state.rushHourRemaining, 0);

  state.served = 9;
  assert.equal(isTimerActive(state), false);
  assert.equal(generateOrder(state, () => 0.01).isVip, false);

  // Saved VIP/Rush Hour flags from before warmup are stripped when served < 10
  const hydratedWarmup = hydrateState(
    JSON.stringify({
      ...state,
      served: 3,
      rushHourRemaining: 2,
      currentOrder: { ...state.currentOrder, isVip: true, rushHourStarted: true },
    }),
    fixedRng,
  );
  assert.equal(hydratedWarmup.rushHourRemaining, 0);
  assert.equal(hydratedWarmup.currentOrder.isVip, false);
  assert.equal(hydratedWarmup.currentOrder.rushHourStarted, false);

  state.served = 10;
  assert.equal(isTimerActive(state), true);
  const normalOrder = generateOrder(state, () => 0.5);
  assert.equal(normalOrder.isVip, false);
  assert.equal(isOrderTimed(state, normalOrder), true);
  assert.equal(getOrderTimeoutMs(normalOrder), 30000);

  const vipOrder = generateOrder(state, () => 0.1);
  assert.equal(vipOrder.isVip, true);
  assert.equal(isOrderTimed(state, vipOrder), true);

  const rushOrder = generateOrder(state, () => 0.02);
  assert.equal(rushOrder.inRushHour, true);
  assert.equal(isOrderTimed(state, rushOrder), true);
});

test('custom deal requires $100 unlock, discounts matching orders, boosts rating gain to +1.0, and persists', () => {
  const state = createInitialState(fixedRng);
  state.coins = 50;
  assert.equal(buyUpgrade(state, 'premium_toppings').ok, true);

  // Cannot activate deal before unlocking custom_deal ($100)
  setDeal(state, { flavorId: 'classic', sizeId: 'medium', discount: 1 });
  assert.equal(isOrderOnDeal(state, state.currentOrder), false);
  assert.equal(buyUpgrade(state, 'custom_deal').reason, 'insufficient_coins');

  state.coins = 100;
  assert.equal(buyUpgrade(state, 'custom_deal').ok, true);
  assert.equal(state.coins, 0);

  setDeal(state, { flavorId: 'classic', sizeId: 'medium', discount: 1 });
  assert.equal(isOrderOnDeal(state, state.currentOrder), true);

  // Classic ($3) + medium ($2) + regular pearls ($0+$0.50) + grass jelly ($0.50+$0.50) - $1 deal = $5.50; rating +1.0
  const served = serveDrink(
    state,
    {
      flavorId: 'classic',
      sizeId: 'medium',
      pearlId: 'regular',
      jellyId: 'grass',
      iceId: 'less',
      sweetnessId: '25',
    },
    fixedRng,
  );
  assert.equal(served.ok, true);
  assert.equal(served.breakdown.discount, 1);
  assert.equal(served.earned, 5.5);
  assert.equal(state.rating, 1);

  const restored = hydrateState(serializeState(state), fixedRng);
  assert.deepEqual(restored.deal, { flavorId: 'classic', sizeId: 'medium', discount: 1 });

  // Active deal boosts VIP spawn chance from 15% to 25% (after first 10 orders)
  state.served = 10;
  assert.equal(generateOrder(state, () => 0.2).isVip, true);
  setDeal(state, { flavorId: 'any', sizeId: 'any', discount: 0 });
  assert.equal(generateOrder(state, () => 0.2).isVip, false);
});

test('BOGO custom deal makes every 2nd matching drink free and adds +0.5 star bonus', () => {
  const state = createInitialState(fixedRng);
  state.coins = 150;
  assert.equal(buyUpgrade(state, 'premium_toppings').ok, true);
  assert.equal(buyUpgrade(state, 'custom_deal').ok, true);
  setDeal(state, { flavorId: 'any', sizeId: 'any', discount: 'bogo' });
  const cup = {
    flavorId: 'classic',
    sizeId: 'medium',
    pearlId: 'regular',
    jellyId: 'grass',
    iceId: 'less',
    sweetnessId: '25',
  };

  // 1st matching drink: full price ($6.50 with premium toppings), rating +1.0 (0.5 base + 0.5 deal bonus), next is free
  const first = serveDrink(state, cup, fixedRng);
  assert.equal(first.ok, true);
  assert.equal(first.breakdown.discount, 0);
  assert.equal(first.earned, 6.5);
  assert.equal(state.rating, 1);
  assert.equal(state.bogoFreeNext, true);

  // 2nd matching drink: drink is free (base+toppings discounted to $0, streak +1 still applies), rating +1.0 -> 2.0
  const second = serveDrink(state, cup, fixedRng);
  assert.equal(second.ok, true);
  assert.equal(second.breakdown.discount, second.breakdown.base + second.breakdown.toppings);
  assert.equal(state.rating, 2);
  assert.equal(state.bogoFreeNext, false);

  const restored = hydrateState(serializeState(state), fixedRng);
  assert.equal(restored.deal.discount, 'bogo');
});

test('The Daily Mix is unlocked by default with $3 base pay and can be ordered', () => {
  const state = createInitialState(() => 0.8);
  assert.equal(state.currentOrder.flavorId, 'daily');
  assert.equal(getFlavorPrice(state, 'daily'), 3);

  // Daily ($3) + small (+$1) = $4
  const payout = calculateDrinkPayout(
    state,
    { flavorId: 'daily', sizeId: 'small', pearlId: 'none', jellyId: 'none' },
    () => 0.5,
  );
  assert.equal(payout.base, 4);
  assert.equal(payout.total, 4);
});

test('day timer formatting and best score tracking work on edge cases', () => {
  assert.equal(DAY_DURATION_MS, 300000);
  assert.equal(formatClock(DAY_DURATION_MS), '5:00');
  assert.equal(formatClock(65000), '1:05');
  assert.equal(formatClock(100), '0:01');
  assert.equal(formatClock(0), '0:00');
  assert.equal(formatClock(-500), '0:00');

  assert.equal(updateBestScore(0, 12), 12);
  assert.equal(updateBestScore(12, 8), 12);
  assert.equal(updateBestScore(12, 20), 20);
  assert.equal(updateBestScore(NaN, 5), 5);
});

test('strawberry milk and mango pomelo award +2 points while other flavors award +1', () => {
  const state = createInitialState(fixedRng);
  state.coins = 700;
  assert.equal(buyFlavor(state, 'strawberry').ok, true);
  assert.equal(buyFlavor(state, 'mango').ok, true);

  const baseOrder = {
    avatar: '🐻',
    sizeId: 'small',
    pearlId: 'none',
    jellyId: 'none',
    iceId: 'none',
    sweetnessId: '0',
  };

  state.currentOrder = { ...baseOrder, flavorId: 'classic' };
  const c = serveDrink(state, state.currentOrder, fixedRng);
  assert.equal(c.pointsEarned, 1);
  assert.equal(state.points, 1);

  state.currentOrder = { ...baseOrder, flavorId: 'strawberry' };
  const s = serveDrink(state, state.currentOrder, fixedRng);
  assert.equal(s.pointsEarned, 2);
  assert.equal(state.points, 3);

  state.currentOrder = { ...baseOrder, flavorId: 'mango' };
  const m = serveDrink(state, state.currentOrder, fixedRng);
  assert.equal(m.pointsEarned, 2);
  assert.equal(state.points, 5);
  assert.equal(state.served, 3);

  const restored = hydrateState(serializeState(state), fixedRng);
  assert.equal(restored.points, 5);
});

test('Last Call doubles payout and awards 1.5x points (preserving .5 scores)', () => {
  const state = createInitialState(fixedRng);
  const cup = {
    flavorId: 'classic',
    sizeId: 'medium',
    pearlId: 'regular',
    jellyId: 'grass',
    iceId: 'less',
    sweetnessId: '25',
  };

  // Classic ($3) + medium ($2) + grass ($0.50) = $5.50 * 2 = $11; points = 1.5
  const res = serveDrink(state, cup, fixedRng, true);
  assert.equal(res.ok, true);
  assert.equal(res.earned, 11);
  assert.equal(res.pointsEarned, 1.5);
  assert.equal(state.points, 1.5);
  assert.equal(updateBestScore(1, state.points), 1.5);

  const restored = hydrateState(serializeState(state), fixedRng);
  assert.equal(restored.points, 1.5);
});

test('Food Critic visits once per day, rewards +$15 / +5 pts / +1.5 stars, and penalizes -2 stars on fail', () => {
  const state = createInitialState(fixedRng);
  state.served = 10;

  // Sequence rng: 7 normal order picks (0.5), Rush Hour miss (0.5), VIP miss (0.5), Critic hit (0.05)
  const seq = [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.05];
  let idx = 0;
  const criticOrder = generateOrder(state, () => seq[idx++] ?? 0.5);
  assert.equal(criticOrder.isCritic, true);
  assert.equal(criticOrder.avatar, '🧐');
  assert.equal(state.criticVisited, true);
  assert.equal(getOrderTimeoutMs(criticOrder), 15000);

  // Second attempt cannot spawn another critic on the same day
  idx = 0;
  const second = generateOrder(state, () => seq[idx++] ?? 0.5);
  assert.equal(second.isCritic, false);

  // Serving Critic correctly awards +$15 bonus, +5 pts, and +1.5 stars
  state.currentOrder = criticOrder;
  state.rating = 1;
  const served = serveDrink(state, criticOrder, fixedRng);
  assert.equal(served.ok, true);
  assert.equal(served.breakdown.critic, 15);
  assert.equal(served.pointsEarned, 5);
  assert.equal(state.rating, 2.5);

  // Timing out Critic drops rating by 2 stars
  state.currentOrder = criticOrder;
  const expired = expireOrder(state, fixedRng);
  assert.equal(expired.wasCritic, true);
  assert.equal(expired.penalty, 2);
  assert.equal(state.rating, 0.5);
});
