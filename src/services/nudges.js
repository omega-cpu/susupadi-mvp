import { hasPaidOn, goalProgress, goalReached, circleMature, circleMemberTotal } from '../domain.js';

const money = (n) => `GH¢${n}`;

/**
 * Runs one "day" of the product:
 *  1. Solo goals → recurring auto-debit (MoMo collect), WhatsApp receipt,
 *     payout when the target is reached.
 *  2. Circles → nudge each member who hasn't paid today, collect, then
 *     broadcast the live ledger status; pay out every member's total when
 *     the cycle has covered `cycleDays` days.
 *
 * In production this runs on a cron (e.g. 07:00) keyed to real dates; here
 * the store's virtual `day` drives it so the demo can run a full cycle.
 */
export async function runNudges({ store, momo, wa, log = console }) {
  const day = store.today();
  const { users, goals, circles } = store.data;
  const phoneOf = (userId) => users.find((u) => u.id === userId)?.phone ?? userId;

  const report = { day, nudges: 0, goals: [], circles: [], payouts: [] };

  /* ------------------------------ goals ------------------------------ */
  for (const goal of goals) {
    if (goal.status !== 'active' || hasPaidOn(goal.contributions, goal.userId, day)) continue;

    const to = phoneOf(goal.userId);
    await wa.sendText({ to, text: `Sika, ${goal.name}: today's ${money(goal.amount)} — tap to pay.` });
    const res = await momo.collect({ phone: to, amount: goal.amount, reference: `goal:${goal.id}:day:${day}` });
    goal.contributions.push({ who: goal.userId, day, amount: goal.amount, momoRef: res.reference });
    report.nudges += 1;
    report.goals.push({ goalId: goal.id, name: goal.name, collected: goal.amount, balance: goalProgress(goal) });

    if (goalReached(goal)) {
      const payout = goalProgress(goal);
      const out = await momo.disburse({ phone: to, amount: payout, reference: `goal:${goal.id}:payout` });
      goal.status = 'completed';
      goal.payout = { day, amount: payout, momoRef: out.reference };
      await wa.sendText({ to, text: `🎉 ${goal.name} reached! ${money(payout)} sent to your MoMo wallet (${out.reference}).` });
      report.payouts.push({ kind: 'goal', name: goal.name, amount: payout, to });
    }
  }

  /* ------------------------------ circles ------------------------------ */
  for (const circle of circles) {
    if (circle.status !== 'active') continue;

    let collectedToday = 0;
    for (const memberId of circle.memberIds) {
      if (hasPaidOn(circle.contributions, memberId, day)) continue;

      const to = phoneOf(memberId);
      await wa.sendText({ to, text: `Padi, ${circle.name}: today's ${money(circle.contributionAmount)} — tap to pay.` });
      const res = await momo.collect({ phone: to, amount: circle.contributionAmount, reference: `circle:${circle.id}:day:${day}` });
      circle.contributions.push({ who: memberId, day, amount: circle.contributionAmount, momoRef: res.reference });
      collectedToday += 1;
      report.nudges += 1;
    }

    if (collectedToday > 0) {
      const paid = new Set(circle.contributions.filter((c) => c.day === day).map((c) => c.who)).size;
      const late = circle.memberIds.filter((m) => !hasPaidOn(circle.contributions, m, day));
      const status = late.length
        ? `${paid}/${circle.memberIds.length} paid today — ${late.map(phoneOf).join(', ')} you're late 😉`
        : `${paid}/${circle.memberIds.length} paid today — all in! 🎯`;
      await wa.sendBroadcast({ to: circle.memberIds.map(phoneOf), text: `${circle.name}: ${status}` });
      report.circles.push({ circleId: circle.id, name: circle.name, day, paidToday: paid, late: late.length });
    }

    if (circleMature(circle)) {
      for (const memberId of circle.memberIds) {
        const amount = circleMemberTotal(circle, memberId);
        const to = phoneOf(memberId);
        const out = await momo.disburse({ phone: to, amount, reference: `circle:${circle.id}:maturity` });
        circle.payouts.push({ day, memberId, amount, momoRef: out.reference });
        await wa.sendText({ to, text: `🏁 ${circle.name} cycle complete — ${money(amount)} sent to your MoMo wallet (${out.reference}).` });
        report.payouts.push({ kind: 'circle', name: circle.name, amount, to });
      }
      circle.status = 'completed';
    }
  }

  store.save();
  return report;
}
