import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const SCRIPT_PATH = path.resolve(
  '.codex/skills/starter-zero-style-compliance/scripts/audit-style-compliance.mjs'
);

/**
 * Run the audit against a temporary UI fixture.
 * @param {string} source
 * @param {string} [extension]
 * @returns {{ status: number | null, stdout: string, stderr: string }}
 */
function auditFixture(source, extension = '.html') {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'starter-zero-style-audit-'));
  const fixturePath = path.join(directory, `fixture${extension}`);

  try {
    fs.writeFileSync(fixturePath, source, 'utf8');
    const result = spawnSync(process.execPath, [SCRIPT_PATH, fixturePath], {
      cwd: process.cwd(),
      encoding: 'utf8',
    });

    return {
      status: result.status,
      stdout: result.stdout,
      stderr: result.stderr,
    };
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
}

test('accepte les tokens Figma, le texte blanc absolu et les couleurs sémantiques DaisyUI', () => {
  const result = auditFixture(`
    <section class="bg-level-0 text-level-9 border-level-2">
      <p class="text-primary-700">Contenu</p>
      <p class="text-white">Texte blanc absolu</p>
      <button class="btn bg-primary text-primary-content">Action</button>
    </section>
  `);

  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /No style compliance issues found\./);
});

test('rejette les palettes Tailwind natives et les fonds white ou les couleurs black', () => {
  const result = auditFixture(`
    <div class="bg-red-500 hover:text-blue-200 border-gray-100"></div>
    <div class="bg-black/40 bg-white"></div>
  `);

  assert.equal(result.status, 1);
  assert.match(result.stdout, /raw-tailwind-color-class/);
  assert.match(result.stdout, /raw-tailwind-base-color-class/);
});

test('accepte les jaunes de la marque et rejette le jaune Tailwind natif', () => {
  const accepted = auditFixture('<time class="caption text-brand-ochre dark:text-brand-yellow">mars 2026</time>');
  const rejected = auditFixture('<time class="text-yellow-300">mars 2026</time>');

  assert.equal(accepted.status, 0, accepted.stdout + accepted.stderr);
  assert.equal(rejected.status, 1);
  assert.match(rejected.stdout, /raw-tailwind-color-class/);
});

test('rejette les couleurs arbitraires et les valeurs CSS brutes', () => {
  const result = auditFixture(`
    <div class="bg-[#fff] text-[rgb(0,0,0)]"></div>
    <div style="color: #123456; background: oklch(50% 0.2 120);"></div>
  `);

  assert.equal(result.status, 1);
  assert.match(result.stdout, /arbitrary-tailwind-color-class/);
  assert.match(result.stdout, /raw-hex-color/);
  assert.match(result.stdout, /raw-color-function/);
});

test('rejette les couleurs brutes dans les propriétés arbitraires et les attributs HTML', () => {
  const result = auditFixture(`
    <div class="[--swiper-navigation-color:white]"></div>
    <div class="[mask-image:linear-gradient(to_bottom,black_0%,transparent_70%)]"></div>
    <include file="@comp/icon.html" $color="white" />
  `);

  assert.equal(result.status, 1);
  assert.match(result.stdout, /raw-arbitrary-value-color/);
  assert.match(result.stdout, /raw-html-color-attribute/);
});

test('accepte une opacité CSS dérivée exclusivement d’un token projet', () => {
  const result = auditFixture(`
    .overlay {
      background: color-mix(in srgb, var(--color-level-9) 40%, transparent);
    }
  `, '.css');

  assert.equal(result.status, 0, result.stdout + result.stderr);
});

test('accepte toute la palette neutral du projet sauf neutral-950', () => {
  const accepted = auditFixture('<div class="bg-neutral-0 text-neutral-900"></div>');
  const rejected = auditFixture('<div class="bg-neutral-950"></div>');

  assert.equal(accepted.status, 0, accepted.stdout + accepted.stderr);
  assert.equal(rejected.status, 1);
  assert.match(rejected.stdout, /raw-tailwind-color-class/);
});

test('le script affiche son aide sans erreur', () => {
  const output = execFileSync(process.execPath, [SCRIPT_PATH, '--help'], {
    cwd: process.cwd(),
    encoding: 'utf8',
  });

  assert.match(output, /Starter Zero style compliance audit/);
});
