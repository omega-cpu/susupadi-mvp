import crypto from 'node:crypto';
import { createRouter } from './router.js';
import { createMoMoClient } from './services/momo.js';
import { createWhatsAppClient } from './services/whatsapp.js';
import { runNudges } from './services/nudges.js';
import { hasPaidOn, goalProgress, circleLedger } from './domain.js';

const badRequest = (message) => Object.assign(new Error(message), { status: 400 });
const notFound = (message) => Object.assign(new Error(message), { status: 404 });
const conflict = (message) => Object.assign(new Error(message), { status: 409 });
const isPhone = (p) => /^\+?\d{9,13}$/.test(p);

export function createApp({ store, log = console }) {
  const momo = createMoMoClient({ log });
  const wa = createWhatsAppClient({ log });
  const router = createRouter();
  const { data } = store;

  const findUser = (id) => data.users.find((u) => u.id === id) || notFound(`User ${id} not found`);
  const findGoal = (id) => data.goals.find((g) => g.id === id) || notFound(`Goal ${id} not found`);
  const findCircle = (id) => data.circles.find((c) => c.id === id) || notFound(`Circle ${id} not found`);

  /* ------------------------------ users ------------------------------ */
  router.post('/users', ({ body }) => {
    const name = String(body.name ?? '').trim();
    const phone = String(body.phone ?? '').trim();
    if (!name || !isPhone(phone)) throw badRequest('name and a valid phone are required');
    const user = { id: crypto.randomUUID(), name, phone };
    data.users.push(user);
    store.save();
    return user;
  });

  router.get('/users/:id', ({ params }) => ({
    ...findUser(params.id),
    goals: data.goals.filter((g) => g.userId === params.id),
  }));

  /* ------------------------------ goals ------------------------------ */
  router.post('/goals', ({ body }) => {
    findUser(body.userId);
    const targetAmount = Number(body.targetAmount);
    const amount = Number(body.amount);
    if (!(targetAmount > 0) || !(amount > 0)) throw badRequest('targetAmount and amount must be positive numbers');
    const goal = {
      id: crypto.randomUUID(),
      userId: body.userId,
      name: String(body.name ?? 'Savings goal').trim(),
      targetAmount,
      amount,
      status: 'active',
      contributions: [],
      createdAt: store.today(),
    };
    data.goals.push(goal);
    store.save();
    return goal;
  });

  router.get('/goals/:id', ({ params }) => {
    const goal = findGoal(params.id);
    return { ...goal, balance: goalProgress(goal) };
  });

  /* ------------------------------ circles ------------------------------ */
  router.post('/circles', ({ body }) => {
    const owner = findUser(body.ownerId);
    const contributionAmount = Number(body.contributionAmount);
    const cycleDays = Number(body.cycleDays);
    if (!(contributionAmount > 0)) throw badRequest('contributionAmount must be a positive number');
    if (!Number.isInteger(cycleDays) || cycleDays < 1 || cycleDays > 60) throw badRequest('cycleDays must be an integer between 1 and 60');
    const memberIds = [...new Set([owner.id, ...(Array.isArray(body.memberIds) ? body.memberIds : [])].map(String))];
    if (memberIds.length < 2) throw badRequest('a circle needs at least 2 members (owner counts)');
    for (const id of memberIds) findUser(id);

    const circle = {
      id: crypto.randomUUID(),
      name: String(body.name ?? `${owner.name}'s circle`).trim(),
      ownerId: owner.id,
      memberIds,
      contributionAmount,
      cycleDays,
      status: 'active',
      contributions: [],
      payouts: [],
      createdAt: store.today(),
    };
    data.circles.push(circle);
    store.save();
    return circle;
  });

  /** Live ledger: the circle plus what every member has paid. */
  router.get('/circles/:id', ({ params }) => {
    const circle = findCircle(params.id);
    return {
      ...circle,
      paidDays: new Set(circle.contributions.map((c) => c.day)).size,
      ledger: circleLedger(circle, data.users),
    };
  });

  /** Manual tap-to-pay for a member who hasn't paid today (simulates the user tapping the nudge). */
  router.post('/circles/:id/pay', async ({ params, body }) => {
    const circle = findCircle(params.id);
    if (circle.status !== 'active') throw conflict('Circle already completed');
    const memberId = String(body.memberId);
    if (!circle.memberIds.includes(memberId)) throw badRequest('memberId is not in this circle');
    if (hasPaidOn(circle.contributions, memberId, store.today())) throw conflict('Member already paid today');

    const to = findUser(memberId).phone;
    const res = await momo.collect({ phone: to, amount: circle.contributionAmount, reference: `circle:${circle.id}:manual:day:${store.today()}` });
    circle.contributions.push({ who: memberId, day: store.today(), amount: circle.contributionAmount, momoRef: res.reference });
    store.save();
    return { circleId: circle.id, memberId, day: store.today(), amount: circle.contributionAmount, momoRef: res.reference };
  });

  /* ------------------------------ nudges ------------------------------ */
  router.post('/nudges/run', () => runNudges({ store, momo, wa, log }));
  router.post('/nudges/advance', () => ({ day: store.advanceDay() }));

  /* ------------------------------ health ------------------------------ */
  router.get('/health', () => ({
    ok: true,
    service: 'susupadi',
    day: store.today(),
    users: data.users.length,
    goals: data.goals.length,
    circles: data.circles.length,
  }));

  return { handler: router.serve, store, momo, wa };
}
