/**
 * Pure domain logic — no I/O, no storage, no side effects.
 * Everything here is unit-testable in isolation.
 */

/** True when `who` already has an entry for `day` in `collection`. */
export function hasPaidOn(collection, who, day) {
  return collection.some((c) => c.who === who && c.day === day);
}

/* ------------------------------ goals ------------------------------ */

/** A solo goal is due today when active and not yet paid today. */
export function goalDue(goal, day) {
  return goal.status === 'active' && !hasPaidOn(goal.contributions, goal.userId, day);
}

export function goalProgress(goal) {
  return goal.contributions.reduce((sum, c) => sum + c.amount, 0);
}

export function goalReached(goal) {
  return goal.status === 'active' && goalProgress(goal) >= goal.targetAmount;
}

/* ------------------------------ circles ------------------------------ */

/** Distinct days on which at least one member contributed. */
export function circlePaidDays(circle) {
  return new Set(circle.contributions.map((c) => c.day)).size;
}

export function circleMemberTotal(circle, memberId) {
  return circle.contributions
    .filter((c) => c.who === memberId)
    .reduce((sum, c) => sum + c.amount, 0);
}

/** A circle matures when it has covered `cycleDays` days of contributions. */
export function circleMature(circle) {
  return circle.status === 'active' && circlePaidDays(circle) >= circle.cycleDays;
}

/** Ledger rows for every member: what each has paid across the cycle. */
export function circleLedger(circle, users) {
  const byId = new Map(users.map((u) => [u.id, u]));
  return circle.memberIds.map((memberId) => {
    const total = circleMemberTotal(circle, memberId);
    return {
      memberId,
      name: byId.get(memberId)?.name ?? memberId,
      phone: byId.get(memberId)?.phone ?? '',
      total,
      paid: total > 0,
    };
  });
}
