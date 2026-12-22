// Erzeugt Einladungscodes für Tester:  npm run testercode -- Max Lisa
// Die ausgegebene Zeile gehört in die Server-Einstellung TESTER_CODES (nie ins Repository, es ist öffentlich).
import { randomInt } from 'node:crypto';

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // ohne I, O, 0, 1 (leicht zu verwechseln)
const block = () => Array.from({ length: 4 }, () => LETTERS[randomInt(LETTERS.length)]).join('');
const names = process.argv.slice(2).map((n) => n.replace(/[:,]/g, ''));
if (names.length === 0) {
  console.log('Bitte Namen angeben, z. B.: npm run testercode -- Max Lisa');
  process.exit(1);
}
console.log(names.map((n) => `${n}:${block()}-${block()}-${block()}`).join(', '));
