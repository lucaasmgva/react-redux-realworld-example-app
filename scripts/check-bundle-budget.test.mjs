// @vitest-environment node
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const scriptPath = resolve('scripts/check-bundle-budget.mjs');

function deterministicBytes(length) {
  const chunks = [];
  let size = 0;
  let counter = 0;

  while (size < length) {
    const chunk = createHash('sha256').update(`bundle-budget-${counter}`).digest();
    chunks.push(chunk);
    size += chunk.length;
    counter += 1;
  }

  return Buffer.concat(chunks).subarray(0, length);
}

function createAssetsDirectory(cwd) {
  const assetsDirectory = join(cwd, 'dist', 'assets');
  mkdirSync(assetsDirectory, { recursive: true });
  return assetsDirectory;
}

function writeEntrypoint(cwd, name, content) {
  const assetsDirectory = createAssetsDirectory(cwd);
  writeFileSync(join(assetsDirectory, name), content);
}

function runBudget(cwd) {
  const result = spawnSync(process.execPath, [scriptPath], {
    cwd,
    encoding: 'utf8',
  });

  return {
    exitCode: result.status,
    output: `${result.stdout}${result.stderr}`,
  };
}

describe('check-bundle-budget', () => {
  let fixtureDirectory;

  beforeEach(() => {
    fixtureDirectory = mkdtempSync(join(tmpdir(), 'bundle-budget-'));
  });

  afterEach(() => {
    rmSync(fixtureDirectory, { recursive: true, force: true });
  });

  it('returns exit code 0 for a valid entrypoint below both limits', () => {
    writeEntrypoint(fixtureDirectory, 'index-valid.js', 'export const value = 1;');

    const result = runBudget(fixtureDirectory);

    expect(result.exitCode).toBe(0);
    expect(result.output).toContain('index-valid.js');
    expect(result.output).toContain('dentro do budget');
  });

  it('returns a non-zero exit code when the raw limit is exceeded', () => {
    writeEntrypoint(fixtureDirectory, 'index-raw.js', 'x'.repeat(407_000));

    const result = runBudget(fixtureDirectory);

    expect(result.exitCode).not.toBe(0);
    expect(result.output).toContain('index-raw.js');
    expect(result.output).toContain('raw 407000B');
  });

  it('returns a non-zero exit code when only the gzip limit is exceeded', () => {
    writeEntrypoint(fixtureDirectory, 'index-gzip.js', deterministicBytes(130_000));

    const result = runBudget(fixtureDirectory);

    expect(result.exitCode).not.toBe(0);
    expect(result.output).toContain('index-gzip.js');
    expect(result.output).toContain('raw 130000B');
    expect(result.output).toMatch(/gzip 1[2-3]\d{4,5}B/);
  });

  it('returns a non-zero exit code when the build directory does not exist', () => {
    const result = runBudget(fixtureDirectory);

    expect(result.exitCode).not.toBe(0);
    expect(result.output).toContain('ENOENT');
    expect(result.output).toContain('dist');
  });

  it('returns a non-zero exit code when no entrypoint exists', () => {
    const assetsDirectory = createAssetsDirectory(fixtureDirectory);
    writeFileSync(join(assetsDirectory, 'other-file.js'), 'export {};');

    const result = runBudget(fixtureDirectory);

    expect(result.exitCode).not.toBe(0);
    expect(result.output).toContain('Nenhum arquivo entrypoint index-*.js encontrado');
  });

  it('accepts a valid entrypoint with a different hash', () => {
    writeEntrypoint(fixtureDirectory, 'index-XYZ789.js', 'export const hash = "XYZ789";');

    const result = runBudget(fixtureDirectory);

    expect(result.exitCode).toBe(0);
    expect(result.output).toContain('index-XYZ789.js');
  });

  it('returns a non-zero exit code when the entrypoint cannot be read', () => {
    const assetsDirectory = createAssetsDirectory(fixtureDirectory);
    mkdirSync(join(assetsDirectory, 'index-unreadable.js'));

    const result = runBudget(fixtureDirectory);

    expect(result.exitCode).not.toBe(0);
    expect(result.output).toContain('EISDIR');
  });
});