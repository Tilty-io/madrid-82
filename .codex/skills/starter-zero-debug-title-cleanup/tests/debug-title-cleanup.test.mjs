import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import {
  applyDebugTitleCleanup,
  auditDebugTitles,
  CleanupBlockedError,
} from '../scripts/debug-title-cleanup.mjs';

async function fixture(files) {
  const rootDir = await mkdtemp(path.join(os.tmpdir(), 'debug-title-cleanup-'));
  for (const [relativePath, content] of Object.entries(files)) {
    const absolutePath = path.join(rootDir, relativePath);
    await mkdir(path.dirname(absolutePath), { recursive: true });
    await writeFile(absolutePath, content, 'utf8');
  }
  return rootDir;
}

test('l’audit détecte les marqueurs techniques sans modifier les fichiers', async (context) => {
  const source = `<section title="hero-article" class="hero">Contenu</section>\r\n<div\r\n  title='card_A'\r\n  class="card">Carte</div>\r\n`;
  const rootDir = await fixture({
    'index.html': '<include file="@org/example.html" />\n',
    'src/organisms/example.html': source,
  });
  context.after(() => rm(rootDir, { recursive: true, force: true }));

  const result = await auditDebugTitles({ rootDir });

  assert.deepEqual(result.candidates.map(({ tag, value }) => ({ tag, value })), [
    { tag: 'section', value: 'hero-article' },
    { tag: 'div', value: 'card_A' },
  ]);
  assert.equal(await readFile(path.join(rootDir, 'src/organisms/example.html'), 'utf8'), source);
});

test('l’audit conserve les titres fonctionnels, dynamiques et non structurels', async (context) => {
  const rootDir = await fixture({
    'index.html': '<include file="@mol/example.html" />\n',
    'src/molecules/example.html': `
      <div title="Texte descriptif utile">Contenu</div>
      <a title="documentation" href="#">Lien</a>
      <iframe title="Vidéo YouTube"></iframe>
      <div x-bind:title="label"></div>
      <div :title="label"></div>
      <div ty-title="label"></div>
      <div data-title="Modifier"></div>
      <include file="@layout/common.html" $title="Démo" />
      <!-- <section title="commented-out">Ancien</section> -->
    `,
  });
  context.after(() => rm(rootDir, { recursive: true, force: true }));

  const result = await auditDebugTitles({ rootDir });

  assert.equal(result.candidates.length, 0);
  assert.deepEqual(result.ambiguous.map(({ value }) => value), ['Texte descriptif utile']);
});

test('le nettoyage exige une signature courante et ne reformate pas le fichier', async (context) => {
  const source = `<section title="hero" class="hero">\r\n  <p>Texte</p>\r\n</section>\r\n`;
  const rootDir = await fixture({
    'page-home.html': '<include file="@org/hero.html" />\r\n',
    'src/organisms/hero.html': source,
  });
  context.after(() => rm(rootDir, { recursive: true, force: true }));
  const result = await auditDebugTitles({ rootDir });

  await assert.rejects(
    applyDebugTitleCleanup(result),
    (error) => error instanceof CleanupBlockedError && /obligatoire/.test(error.message),
  );

  const cleanup = await applyDebugTitleCleanup(result, { signature: result.signature });
  assert.equal(cleanup.removedCount, 1);
  assert.equal(
    await readFile(path.join(rootDir, 'src/organisms/hero.html'), 'utf8'),
    `<section class="hero">\r\n  <p>Texte</p>\r\n</section>\r\n`,
  );
});

test('le nettoyage refuse une signature obsolète', async (context) => {
  const rootDir = await fixture({
    'index.html': '<include file="@org/hero.html" />\n',
    'src/organisms/hero.html': '<section title="hero">Contenu</section>\n',
  });
  context.after(() => rm(rootDir, { recursive: true, force: true }));
  const result = await auditDebugTitles({ rootDir });
  await writeFile(
    path.join(rootDir, 'src/organisms/hero.html'),
    '<section title="hero">Contenu modifié</section>\n',
    'utf8',
  );

  await assert.rejects(
    applyDebugTitleCleanup(result, { signature: result.signature }),
    (error) => error instanceof CleanupBlockedError && /ne correspond plus/.test(error.message),
  );
});

test('le nettoyage est idempotent', async (context) => {
  const rootDir = await fixture({
    'index.html': '<include file="@at/divider.html" />\n',
    'src/atoms/divider.html': '<div title="divider" class="divider"></div>\n',
  });
  context.after(() => rm(rootDir, { recursive: true, force: true }));

  const firstAudit = await auditDebugTitles({ rootDir });
  await applyDebugTitleCleanup(firstAudit, { signature: firstAudit.signature });
  const secondAudit = await auditDebugTitles({ rootDir });
  const secondCleanup = await applyDebugTitleCleanup(secondAudit, { signature: secondAudit.signature });

  assert.equal(secondAudit.candidates.length, 0);
  assert.deepEqual(secondCleanup, { changedFiles: [], removedCount: 0 });
});

test('l’audit exclut les composants utilisés uniquement par les tests et les démos', async (context) => {
  const rootDir = await fixture({
    'index.html': '<include file="@org/used.html" />\n',
    'page-home.html': '<include file="@org/shared.html" />\n',
    'test-example.html': '<include file="@org/test-only.html" />\n',
    'demos/demo-example.html': '<include file="@org/demo-only.html" />\n<include file="@org/shared.html" />\n',
    'src/organisms/used.html': '<section title="used"></section>\n',
    'src/organisms/shared.html': '<section title="shared"></section>\n',
    'src/organisms/test-only.html': '<section title="test-only"></section>\n',
    'src/organisms/demo-only.html': '<section title="demo-only"></section>\n',
  });
  context.after(() => rm(rootDir, { recursive: true, force: true }));

  const result = await auditDebugTitles({ rootDir });

  assert.deepEqual(result.productionEntries, ['index.html', 'page-home.html']);
  assert.deepEqual(result.candidates.map(({ value }) => value), ['shared', 'used']);
  assert.equal(result.excludedSourceCount, 2);
});

test('le nettoyage est bloqué par un include HTML de production introuvable', async (context) => {
  const rootDir = await fixture({
    'index.html': '<include file="@org/missing.html" />\n',
    'src/organisms/used.html': '<section title="used"></section>\n',
  });
  context.after(() => rm(rootDir, { recursive: true, force: true }));

  const result = await auditDebugTitles({ rootDir });
  assert.equal(result.unresolvedIncludes.length, 1);
  await assert.rejects(
    applyDebugTitleCleanup(result, { signature: result.signature }),
    (error) => error instanceof CleanupBlockedError && /includes HTML/.test(error.message),
  );
});

test('un include d’icône dynamique ne bloque pas le graphe HTML', async (context) => {
  const rootDir = await fixture({
    'index.html': '<include file="@comp/icon.html" />\n',
    'src/components/icon.html': '<include file="@icons/{{$icon=mdi/account.svg}}" />\n',
  });
  context.after(() => rm(rootDir, { recursive: true, force: true }));

  const result = await auditDebugTitles({ rootDir });

  assert.equal(result.unresolvedIncludes.length, 0);
  assert.equal(result.reachableSourceCount, 1);
});
