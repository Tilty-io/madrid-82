import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { access, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';

import {
  CleanupBlockedError,
  applyIconCleanup,
  auditIconProject,
} from '../scripts/icon-cleanup.mjs';

async function createFixture(t) {
  const rootDir = await mkdtemp(path.join(tmpdir(), 'starter-zero-icons-'));
  t.after(async () => rm(rootDir, { recursive: true, force: true }));
  return rootDir;
}

async function put(rootDir, relativePath, content = '<svg></svg>') {
  const absolutePath = path.join(rootDir, ...relativePath.split('/'));
  await mkdir(path.dirname(absolutePath), { recursive: true });
  await writeFile(absolutePath, content, 'utf8');
}

async function exists(rootDir, relativePath) {
  try {
    await access(path.join(rootDir, ...relativePath.split('/')));
    return true;
  } catch {
    return false;
  }
}

function runGit(rootDir, args) {
  const result = spawnSync('git', args, { cwd: rootDir, encoding: 'utf8', windowsHide: true });
  assert.equal(result.status, 0, result.stderr || result.error?.message);
}

test('inventorie toutes les familles et ne retient que les références exécutables', async (t) => {
  const rootDir = await createFixture(t);
  const icons = [
    'brands/shared.svg',
    'lucide/absolute.svg',
    'lucide/catalog-only.svg',
    'lucide/comment-only.svg',
    'lucide/demo.svg',
    'lucide/direct.svg',
    'lucide/docs-only.svg',
    'lucide/prop.svg',
    'lucide/shared.svg',
  ];

  await Promise.all(icons.map((icon) => put(rootDir, `src/atoms/icons/${icon}`)));
  await put(rootDir, 'src/page.html', [
    '<include file="@icons/lucide/direct.svg" />',
    '<include file="@comp/icon.html" $icon="lucide/prop.svg" $color="{{$color=currentColor}}" />',
    '<include file="/src/atoms/icons/lucide/absolute.svg" />',
    '<include file="@icons/lucide/shared.svg" />',
    '<!-- <include file="@icons/lucide/comment-only.svg" /> -->',
  ].join('\n'));
  await put(rootDir, 'src/comments.js', '// const icon = "lucide/comment-only.svg";\nconst ready = true;');
  await put(rootDir, 'demos/demo-icon.html', '<include file="@icons/lucide/demo.svg" />');
  await put(rootDir, 'src/atoms/icons/_all.html', '<include file="@icons/lucide/catalog-only.svg" />');
  await put(rootDir, '_docs/icons.html', '<include file="@icons/lucide/docs-only.svg" />');
  await put(rootDir, 'README.md', '`lucide/docs-only.svg`');

  const result = await auditIconProject({ rootDir });

  assert.equal(result.icons.length, icons.length);
  assert.equal(result.usedCount, 5);
  assert.deepEqual(result.dynamicReferences, []);
  assert.deepEqual(
    result.candidates.map((candidate) => candidate.relativePath),
    [
      'brands/shared.svg',
      'lucide/catalog-only.svg',
      'lucide/comment-only.svg',
      'lucide/docs-only.svg',
    ],
  );
});

test('signale les références dynamiques mais exempte le composant canonique', async (t) => {
  const rootDir = await createFixture(t);
  await put(rootDir, 'src/atoms/icons/lucide/dynamic.svg');
  await put(rootDir, 'src/page.html', '<include file="@comp/icon.html" $icon="{{ iconName }}" />');
  await put(
    rootDir,
    'src/components/icon.html',
    '<include file="@icons/{{$icon=mdi/account-circle.svg}}" />',
  );

  const result = await auditIconProject({ rootDir });

  assert.deepEqual(
    result.dynamicReferences.map((reference) => `${reference.file}:${reference.line}`),
    ['src/page.html:1'],
  );
  await assert.rejects(
    applyIconCleanup(result, {
      getDirtyPaths: async () => {
        throw new Error('Git ne doit pas être consulté avant le contrôle dynamique.');
      },
    }),
    (error) => error instanceof CleanupBlockedError && /dynamiques/.test(error.message),
  );
  assert.equal(await exists(rootDir, 'src/atoms/icons/lucide/dynamic.svg'), true);
});

test('prévalide toutes les candidates avant une suppression', async (t) => {
  const rootDir = await createFixture(t);
  await put(rootDir, 'src/atoms/icons/lucide/clean.svg');
  await put(rootDir, 'src/atoms/icons/mdi/dirty.svg');
  await put(rootDir, 'src/page.html', '<main>Sans icône</main>');

  const result = await auditIconProject({ rootDir });
  const dirtyPath = 'src/atoms/icons/mdi/dirty.svg';

  await assert.rejects(
    applyIconCleanup(result, {
      getDirtyPaths: async () => new Map([[dirtyPath, ' M']]),
    }),
    (error) => error instanceof CleanupBlockedError && /changements Git/.test(error.message),
  );
  assert.equal(await exists(rootDir, 'src/atoms/icons/lucide/clean.svg'), true);
  assert.equal(await exists(rootDir, dirtyPath), true);

  const deleted = await applyIconCleanup(result, {
    getDirtyPaths: async () => new Map(),
  });

  assert.deepEqual(deleted, [
    'src/atoms/icons/lucide/clean.svg',
    'src/atoms/icons/mdi/dirty.svg',
  ]);
  assert.equal(await exists(rootDir, 'src/atoms/icons/lucide/clean.svg'), false);
  assert.equal(await exists(rootDir, dirtyPath), false);
});

test('bloque réellement les candidates modifiées, indexées ou non suivies par Git', async (t) => {
  const rootDir = await createFixture(t);
  const trackedPath = 'src/atoms/icons/lucide/tracked.svg';
  const untrackedPath = 'src/atoms/icons/lucide/untracked.svg';
  await put(rootDir, trackedPath);
  runGit(rootDir, ['init', '--quiet']);
  runGit(rootDir, ['add', trackedPath]);
  await put(rootDir, trackedPath, '<svg id="modified"></svg>');
  await put(rootDir, untrackedPath);

  const result = await auditIconProject({ rootDir });
  let blockingError;
  try {
    await applyIconCleanup(result);
  } catch (error) {
    blockingError = error;
  }

  assert.ok(blockingError instanceof CleanupBlockedError);
  assert.match(blockingError.message, /changements Git/);
  assert.ok(blockingError.details.some((detail) => detail.includes(trackedPath)));
  assert.ok(blockingError.details.some((detail) => detail.includes(untrackedPath)));
  assert.equal(await exists(rootDir, trackedPath), true);
  assert.equal(await exists(rootDir, untrackedPath), true);
});

test('l’audit est strictement non destructif', async (t) => {
  const rootDir = await createFixture(t);
  const iconPath = 'src/atoms/icons/lucide/unused.svg';
  await put(rootDir, iconPath, '<svg id="sentinel"></svg>');

  await auditIconProject({ rootDir });

  assert.equal(
    await readFile(path.join(rootDir, ...iconPath.split('/')), 'utf8'),
    '<svg id="sentinel"></svg>',
  );
});
