// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { build } from 'vite';

const rootDir = path.resolve(__dirname, '../..');

describe('library build: @stripe/stripe-js is optional', () => {
  let outDir: string;

  beforeAll(async () => {
    outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cio-checkout-lib-'));
    await build({
      root: rootDir,
      configFile: path.join(rootDir, 'vite.lib.config.ts'),
      logLevel: 'silent',
      build: { outDir, emptyOutDir: true },
    });
  }, 60_000);

  afterAll(() => {
    fs.rmSync(outDir, { recursive: true, force: true });
  });

  it.each(['index.es.js', 'index.cjs.js'])(
    '%s loads @stripe/stripe-js only with a dynamic import',
    (file) => {
      const code = fs.readFileSync(path.join(outDir, file), 'utf8');
      expect(code).not.toMatch(/from\s*["']@stripe\/stripe-js["']/);
      expect(code).not.toMatch(/require\(\s*["']@stripe\/stripe-js["']\s*\)/);
      expect(code).toContain('import("@stripe/stripe-js")');
    }
  );
});
