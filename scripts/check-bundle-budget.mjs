import { readFileSync, readdirSync } from 'fs';
import { gzipSync } from 'zlib';
import path from 'path';

// Baseline medido no Marco 58 (build de produção)
// Valores medidos para o entrypoint principal
const BASELINE = {
  raw: 386_870,
  gzip: 118_720,
};

// Margem de tolerância aceitável (5% de crescimento)
const TOLERANCE = 0.05;

async function main() {
  const distDir = path.resolve('dist/assets');
  const entries = readdirSync(distDir)
    .filter(f => f.match(/index-.*\.js$/));

  // Encontrar o entrypoint principal (arquivo index-*.js)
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