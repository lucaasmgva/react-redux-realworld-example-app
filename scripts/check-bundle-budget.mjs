import { readFileSync } from 'fs';
import { createGzip } from 'zlib';
import { promisify } from 'util';
import path from 'path';

const gzip = promisify(createGzip);

// Baseline medido no Marco 58 (build de produção)
const BASELINE = {
  'index-CI_0Srnu.js': { raw: 386_870, gzip: 118_720 },
};

// Margem de tolerância aceitável (5% de crescimento)
const TOLERANCE = 0.05;

async function main() {
  const distDir = path.resolve('dist/assets');
  let allPassed = true;

  for (const [fileName, base] of Object.entries(BASELINE)) {
    const filePath = path.join(distDir, fileName);
    try {
      const raw = readFileSync(filePath).byteLength;
      const gzipped = (await gzip(readFileSync(filePath))).byteLength;

      const rawBudget = base.raw * (1 + TOLERANCE);
      const gzipBudget = base.gzip * (1 + TOLERANCE);

      const rawOk = raw <= rawBudget;
      const gzipOk = gzipped <= gzipBudget;

      if (!rawOk || !gzipOk) {
        allPassed = false;
        console.error(`❌ ${fileName}: raw ${raw}B (budget ${Math.round(rawBudget)}B), gzip ${gzipped}B (budget ${Math.round(gzipBudget)}B)`);
      } else {
        console.log(`✅ ${fileName}: raw ${raw}B / gzip ${gzipped}B (dentro do budget)`);
      }
    } catch {
      console.error(`❌ ${fileName}: arquivo não encontrado em dist/assets/`);
      allPassed = false;
    }
  }

  if (allPassed) {
    console.log('\n✅ Todos os budgets de bundle atendidos.');
    process.exit(0);
  } else {
    console.error('\n❌ Alguns budgets de bundle foram excedidos.');
    process.exit(1);
  }
}

main().catch(console.error);