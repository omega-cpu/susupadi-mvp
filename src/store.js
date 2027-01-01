import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.SUSUPADI_DATA_DIR || path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const EMPTY = { day: 1, users: [], goals: [], circles: [], transfers: [] };

/**
 * Tiny JSON-file-backed store.
 *
 * `day` is a virtual clock: `/nudges/advance` increments it so the whole
 * daily-nudge loop is demoable in seconds. Swap `advanceDay` for real-date
 * logic (e.g. `Math.floor(Date.now() / 86400000)`) when wiring the live API.
 */
export function createStore({ file = DB_FILE } = {}) {
  let data;

  if (fs.existsSync(file)) {
    data = JSON.parse(fs.readFileSync(file, 'utf8'));
  } else {
    data = structuredClone(EMPTY);
  }

  const persist = () => {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
  };
  if (!fs.existsSync(file)) persist();

  return {
    data,
    file,
    today: () => data.day,
    advanceDay: () => {
      data.day += 1;
      persist();
      return data.day;
    },
    save: persist,
  };
}
