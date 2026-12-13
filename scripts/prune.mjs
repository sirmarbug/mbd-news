// Usuwa wydania starsze niż okres przechowywania: prasówka 7 dni, polecajki i wydarzenia 28 dni.
import { rmSync } from 'node:fs';
import { KINDS, listEditions, todayInWarsaw, daysBetween } from './lib.mjs';

const root = process.cwd();
const today = process.env.TODAY || todayInWarsaw();
let removed = 0;
for (const kind of Object.keys(KINDS)) {
  for (const ed of listEditions(root, kind)) {
    if (daysBetween(ed.date, today) >= KINDS[kind].keepDays) {
      rmSync(ed.file);
      removed++;
      console.log(`Usunięto ${kind}/${ed.date}`);
    }
  }
}
console.log(removed ? `Usunięto wydań: ${removed}` : 'Nic do usunięcia');
