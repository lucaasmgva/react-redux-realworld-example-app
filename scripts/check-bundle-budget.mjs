import { readFileSync, readdirSync } from 'fs';
import { gzipSync } from 'zlib';
import path from 'path';

// Fixed production entry baseline in bytes, raw and compressed with Node gzipSync.
// Lazy chunks and static assets are outside this budget.
const BASELINE = {
  raw: 386_870,
  gzip: 118_720,
};

// Apply the same growth allowance to both measurements.
const TOLERANCE = 0.05;

async function main() {
  const distDir = path.resolve('dist/assets');
  const entries = readdirSync(distDir)
    .filter(f => f.match(/index-.*\.js$/));

  const entryFile = entries.find(f => f.startsWith('index-') && f.endsWith('.js'));

  if (!entryFile) {
    console.error('❌ Nenhum arquivo entrypoint index-*.js encontrado em dist/assets/');
    process.exit(1);
  }

  const filePath = path.join(distDir, entryFile);
  const raw = readFileSync(filePath).byteLength;
  const gzipped = gzipSync(readFileSync(filePath)).byteLength;

  const rawBudget = BASELINE.raw * (1 + TOLERANCE);
  const gzipBudget = BASELINE.gzip * (1 + TOLERANCE);

  const rawOk = raw <= rawBudget;
  const gzipOk = gzipped <= gzipBudget;

  if (!rawOk || !gzipOk) {
    console.error(`❌ ${entryFile}: raw ${raw}B (budget ${Math.round(rawBudget)}B), gzip ${gzipped}B (budget ${Math.round(gzipBudget)}B)`);
    process.exit(1);
  } else {
    console.log(`✅ ${entryFile}: raw ${raw}B / gzip ${gzipped}B (dentro do budget)`);
    console.log('\n✅ Todos os budgets de bundle atendidos.');
    process.exit(0);
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});