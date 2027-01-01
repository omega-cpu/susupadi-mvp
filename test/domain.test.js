import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hasPaidOn,
  goalDue,
  goalProgress,
  goalReached,
  circleMemberTotal,
  circlePaidDays,
  circleMature,
  circleLedger,
} from '../src/domain.js';

test('goal: due on a fresh day, settled after paying, due again tomorrow', () => {
  const goal = { status: 'active', userId: 'u1', contributions: [] };
  assert.equal(goalDue(goal, 1), true);
  goal.contributions.push({ who: 'u1', day: 1, amount: 10 });
  assert.equal(goalDue(goal, 1), false);
  assert.equal(goalDue(goal, 2), true);
});

test('goal: completed goals are never due', () => {
  const goal = { status: 'completed', userId: 'u1', contributions: [] };
  assert.equal(goalDue(goal, 1), false);
});

test('goal: reaches target exactly at the threshold and pays out balance', () => {
  const goal = {
    status: 'active',
    targetAmount: 50,
    contributions: [
      { who: 'u1', day: 1, amount: 10 },
      { who: 'u1', day: 2, amount: 10 },
    ],
  };
  assert.equal(goalProgress(goal), 20);
  assert.equal(goalReached(goal), false);
  goal.contributions.push({ who: 'u1', day: 3, amount: 30 });
  assert.equal(goalReached(goal), true);
});

test('circle: per-member totals, paid days and maturity', () => {
  const circle = {
    status: 'active',
    memberIds: ['a', 'b'],
    cycleDays: 3,
    contributions: [
      { who: 'a', day: 1, amount: 5 },
      { who: 'b', day: 1, amount: 5 },
      { who: 'a', day: 2, amount: 5 },
    ],
  };
  assert.equal(circleMemberTotal(circle, 'a'), 10);
  assert.equal(circleMemberTotal(circle, 'b'), 5);
  assert.equal(circlePaidDays(circle), 2);
  assert.equal(circleMature(circle), false);

  circle.contributions.push(
    { who: 'a', day: 3, amount: 5 },
    { who: 'b', day: 3, amount: 5 },
  );
  assert.equal(circlePaidDays(circle), 3);
  assert.equal(circleMature(circle), true);
});

test('circle: completed circles never mature again', () => {
  const circle = { status: 'completed', memberIds: ['a'], cycleDays: 1, contributions: [{ who: 'a', day: 1, amount: 5 }] };
  assert.equal(circleMature(circle), false);
});

test('circle: ledger has one row per member with totals', () => {
  const circle = { memberIds: ['a', 'b'], contributions: [{ who: 'a', day: 1, amount: 5 }] };
  const users = [
    { id: 'a', name: 'Ama', phone: '+233241111001' },
    { id: 'b', name: 'Kofi', phone: '+233241111002' },
  ];
  const rows = circleLedger(circle, users);
  assert.deepEqual(rows.map((r) => r.name), ['Ama', 'Kofi']);
  assert.equal(rows[0].total, 5);
  assert.equal(rows[0].paid, true);
  assert.equal(rows[1].total, 0);
  assert.equal(rows[1].paid, false);
});

test('hasPaidOn: distinguishes member and day', () => {
  const collection = [{ who: 'a', day: 1 }, { who: 'b', day: 1 }, { who: 'a', day: 2 }];
  assert.equal(hasPaidOn(collection, 'a', 1), true);
  assert.equal(hasPaidOn(collection, 'b', 1), true);
  assert.equal(hasPaidOn(collection, 'b', 2), false);
});
