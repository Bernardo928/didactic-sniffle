import { mkdir, rm } from 'node:fs/promises';
import { startGame } from './browser.ts';

const OUT = '.shots';
const SHOTS = [
  { seed: 7, t: 3 },
  { seed: 7, t: 20 },
  { seed: 21, t: 60 },
  { seed: 42, t: 120 },
];

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
const game = await startGame();
let failed = false;
try {
  await Promise.all(
    SHOTS.map(async ({ seed, t }) => {
      const { page, errors } = await game.open({ seed, t, bot: 1, pause: 1 });
      await page.addStyleTag({ content: '#message { display: none !important; }' });
      const path = `${OUT}/seed${seed}-t${t}.png`;
      await page.screenshot({ path });
      const stats = await page.evaluate(() => ({ ...window.__game!.stats }));
      console.log(`${path}  ${stats.drawCalls} chamadas  ${stats.triangles} triângulos  ${errors.length} erros`);
      for (const error of errors) console.error(`  ${error}`);
      failed ||= errors.length > 0;
      await page.close();
    }),
  );
} finally {
  await game.close();
}
process.exitCode = failed ? 1 : 0;
