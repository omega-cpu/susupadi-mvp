/**
 * End-to-end demo. Spawns the server on a throwaway port + temp data dir,
 * runs a full 5-day cycle (goal completes, circle matures and pays out),
 * prints the transcript, then tears everything down.
 *
 *   npm run demo
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PORT = 40000 + Math.floor(Math.random() * 9000);
const BASE = `http://127.0.0.1:${PORT}`;
const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'susupadi-demo-'));

const server = spawn(process.execPath, ['src/server.js'], {
  cwd: path.join(import.meta.dirname, '..'),
  env: { ...process.env, PORT: String(PORT), SUSUPADI_DATA_DIR: dataDir },
  stdio: ['ignore', 'inherit', 'inherit'],
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(method, url, body) {
  const res = await fetch(BASE + url, {
    method,
    headers: body ? { 'content-type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${method} ${url} → ${res.status}: ${json.error ?? res.statusText}`);
  return json;
}

async function waitForHealth() {
  for (let i = 0; i < 40; i++) {
    try {
      return await api('GET', '/health');
    } catch {
      await sleep(250);
    }
  }
  throw new Error('server did not start');
}

const say = (t) => console.log(`\n── ${t}`);

try {
  await waitForHealth();

  say('Create users');
  const ama = await api('POST', '/users', { name: 'Ama', phone: '+233241111001' });
  const kofi = await api('POST', '/users', { name: 'Kofi', phone: '+233241111002' });
  const efua = await api('POST', '/users', { name: 'Efua', phone: '+233241111003' });
  console.log('  users:', [ama, kofi, efua].map((u) => `${u.name} (${u.phone})`).join(' · '));

  say('Solo goal — Ama saves GH¢10/day toward GH¢50 ("Ama’s data fund")');
  const goal = await api('POST', '/goals', { userId: ama.id, name: 'Ama’s data fund', targetAmount: 50, amount: 10 });
  console.log(`  goal created: ${goal.id}`);

  say('Accumulation circle — "Makola Circle": Ama + Kofi + Efua, GH¢5/day, 5-day cycle');
  const circle = await api('POST', '/circles', {
    ownerId: ama.id,
    name: 'Makola Circle',
    memberIds: [kofi.id, efua.id],
    contributionAmount: 5,
    cycleDays: 5,
  });
  console.log(`  circle created: ${circle.id} (${circle.memberIds.length} members)`);

  for (let i = 1; i <= 5; i++) {
    say(`Day ${i} — nudge + recurring debit`);
    const report = await api('POST', '/nudges/run');
    console.log(`  nudges sent: ${report.nudges} · payouts: ${report.payouts.length}`);
    if (i < 5) await api('POST', '/nudges/advance');
  }

  say('Final state');
  const g = await api('GET', `/goals/${goal.id}`);
  console.log(`  goal "${g.name}": status=${g.status} · balance=GH¢${g.balance}`);
  const c = await api('GET', `/circles/${circle.id}`);
  console.log(`  circle "${c.name}": status=${c.status} · paidDays=${c.paidDays}`);
  for (const row of c.ledger) {
    console.log(`    ${row.name.padEnd(6)} ${row.phone.padEnd(16)} total GH¢${row.total}`);
  }

  say('Done ✔  (server torn down; nothing persisted)');
} finally {
  server.kill();
  fs.rmSync(dataDir, { recursive: true, force: true });
}
