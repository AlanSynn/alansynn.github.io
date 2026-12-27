// Writes the drawing on the page. Run it after changing a part: bun src/components/characters/lantern/draw.ts
import { writeFileSync } from 'node:fs';
import { figure } from './drawing';

writeFileSync(
  new URL('drawing.json', import.meta.url),
  JSON.stringify({ mo: figure('mo'), bori: figure('bori') }) + '\n',
);
