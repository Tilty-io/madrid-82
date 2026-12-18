#!/usr/bin/env node

import { spawnSync } from 'node:child_process';
import { access, readFile, readdir, unlink } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

const ICON_ROOT = 'src/atoms/icons';
const SOURCE_EXTENSIONS = new Set([
  '.cjs',
  '.css',
  '.html',
  '.js',
  '.jsx',
  '.json',
  '.mjs',
  '.scss',
  '.ts',
  '.tsx',
  '.vue',
]);
const EXCLUDED_DIRECTORIES = new Set([
  '.codex',
  '.git',
  '.github',
  '_docs',
  'dist',
  'node_modules',
  'outputs',
  'vendor',
]);
const DYNAMIC_REFERENCE_EXEMPTIONS = new Set([
  'src/components/icon.html',
  'vite/iconsGalleryPlugin.ts',
]);

export class CleanupBlockedError extends Error {
  constructor(message, details = []) {
    super(message);
    this.name = 'CleanupBlockedError';
    this.details = details;
  }
}

function toPosix(filePath) {
  return filePath.replaceAll('\\', '/');
}

function maskText(value) {
  return value.replace(/[^\r\n]/g, ' ');
}

function stripSlashComments(value, includeLineComments) {
  let result = '';
  let index = 0;
  let quote = null;
  let escaped = false;

  while (index < value.length) {
    const current = value[index];
    const next = value[index + 1];

    if (quote) {
      result += current;
      if (escaped) {
        escaped = false;
      } else if (current === '\\') {
        escaped = true;
      } else if (current === quote) {
        quote = null;
      }
      index += 1;
      continue;
    }

    if (current === '"' || current === "'" || current === '`') {
      quote = current;
      result += current;
      index += 1;
      continue;
    }

    if (current === '/' && next === '*') {
      const end = value.indexOf('*/', index + 2);
      const stop = end === -1 ? value.length : end + 2;
      result += maskText(value.slice(index, stop));
      index = stop;
      continue;
    }

    if (includeLineComments && current === '/' && next === '/') {
      const end = value.indexOf('\n', index + 2);
      const stop = end === -1 ? value.length : end;
      result += maskText(value.slice(index, stop));
      index = stop;
      continue;
    }

    result += current;
    index += 1;
  }

  return result;
}

export function stripComments(value, extension) {
  const normalizedExtension = extension.toLowerCase();

  if (normalizedExtension === '.html' || normalizedExtension === '.vue') {
    let result = value.replace(/<!--[\s\S]*?-->/g, maskText);
    result = result.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, (block) => (
      stripSlashComments(block, true)
    ));
    return result;
  }

  if (normalizedExtension === '.css') {
    return stripSlashComments(value, false);
  }

  if (normalizedExtension === '.scss') {
    return stripSlashComments(value, true);
  }

  if (['.cjs', '.js', '.jsx', '.mjs', '.ts', '.tsx'].includes(normalizedExtension)) {
    return stripSlashComments(value, true);
  }

  return value;
}

async function walkFiles(directory, options = {}, relativeDirectory = '') {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const relativePath = relativeDirectory
      ? `${relativeDirectory}/${entry.name}`
      : entry.name;
    const absolutePath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      if (options.excludeDirectory?.(entry.name, relativePath)) continue;
      files.push(...await walkFiles(absolutePath, options, relativePath));
      continue;
    }

    if (entry.isFile() && (!options.includeFile || options.includeFile(entry.name, relativePath))) {
      files.push({ absolutePath, relativePath: toPosix(relativePath) });
    }
  }

  return files;
}

function lineNumberAt(value, index) {
  let line = 1;
  for (let cursor = 0; cursor < index; cursor += 1) {
    if (value[cursor] === '\n') line += 1;
  }
  return line;
}

function findOccurrences(value, needle) {
  const occurrences = [];
  const haystack = toPosix(value).toLowerCase();
  const normalizedNeedle = needle.toLowerCase();
  let index = haystack.indexOf(normalizedNeedle);

  while (index !== -1) {
    occurrences.push(lineNumberAt(haystack, index));
    index = haystack.indexOf(normalizedNeedle, index + normalizedNeedle.length);
  }

  return occurrences;
}

function isStaticIconValue(value) {
  return /^[a-z0-9][a-z0-9._-]*(?:\/[a-z0-9][a-z0-9._-]*)+\.svg(?:[?#][^\s]*)?$/i.test(
    toPosix(value.trim()),
  );
}

function findDynamicReferences(file, familyNames) {
  if (DYNAMIC_REFERENCE_EXEMPTIONS.has(file.relativePath)) return [];

  const references = [];
  const lines = file.content.split(/\r?\n/);
  const familyPattern = familyNames
    .map((family) => family.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|');
  const interpolatedPath = familyPattern
    ? new RegExp(
      `(?:${familyPattern})[\\\\/](?:(?!\\.svg)[^\\r\\n])*?(?:\\{\\{|\\$\\{|["'\\x60]\\s*\\+)(?:(?!\\.svg)[^\\r\\n])*?\\.svg`,
      'i',
    )
    : null;

  lines.forEach((line, lineIndex) => {
    let dynamic = false;
    const iconProperty = /\$icon\s*=\s*(["'])(.*?)\1/g;
    const directInclude = /file\s*=\s*(["'])@icons\/(.*?)\1/g;
    let match;

    while ((match = iconProperty.exec(line)) !== null) {
      if (!isStaticIconValue(match[2])) dynamic = true;
    }

    while ((match = directInclude.exec(line)) !== null) {
      if (!isStaticIconValue(match[2])) dynamic = true;
    }

    if (interpolatedPath?.test(line)) dynamic = true;

    if (dynamic) {
      references.push({
        file: file.relativePath,
        line: lineIndex + 1,
        snippet: line.trim().slice(0, 180),
      });
    }
  });

  return references;
}

async function inventoryIcons(rootDir) {
  const iconDirectory = path.join(rootDir, ...ICON_ROOT.split('/'));
  const files = await walkFiles(iconDirectory, {
    includeFile: (name) => path.extname(name).toLowerCase() === '.svg',
  });

  return files
    .map((file) => ({
      absolutePath: file.absolutePath,
      relativePath: file.relativePath,
      projectPath: `${ICON_ROOT}/${file.relativePath}`,
      family: file.relativePath.split('/')[0],
      references: [],
    }))
    .sort((left, right) => left.relativePath.localeCompare(right.relativePath, 'fr'));
}

async function readSourceFiles(rootDir) {
  const files = await walkFiles(rootDir, {
    excludeDirectory: (name, relativePath) => (
      EXCLUDED_DIRECTORIES.has(name)
      || relativePath === ICON_ROOT
      || relativePath.startsWith(`${ICON_ROOT}/`)
    ),
    includeFile: (name) => SOURCE_EXTENSIONS.has(path.extname(name).toLowerCase()),
  });

  return Promise.all(files.map(async (file) => {
    const extension = path.extname(file.relativePath).toLowerCase();
    const rawContent = await readFile(file.absolutePath, 'utf8');
    return {
      ...file,
      content: stripComments(rawContent, extension),
    };
  }));
}

export async function auditIconProject({ rootDir = process.cwd() } = {}) {
  const absoluteRoot = path.resolve(rootDir);
  const icons = await inventoryIcons(absoluteRoot);
  const sourceFiles = await readSourceFiles(absoluteRoot);
  const familyNames = [...new Set(icons.map((icon) => icon.family))];

  for (const icon of icons) {
    for (const source of sourceFiles) {
      const lines = findOccurrences(source.content, icon.relativePath);
      icon.references.push(...lines.map((line) => ({ file: source.relativePath, line })));
    }
  }

  const dynamicReferences = sourceFiles.flatMap((file) => (
    findDynamicReferences(file, familyNames)
  ));
  const candidates = icons.filter((icon) => icon.references.length === 0);

  return {
    rootDir: absoluteRoot,
    iconRoot: ICON_ROOT,
    icons,
    candidates,
    dynamicReferences,
    scannedFileCount: sourceFiles.length,
    usedCount: icons.length - candidates.length,
  };
}

function gitDirtyIconPaths(rootDir, candidates) {
  if (candidates.length === 0) return new Map();

  const result = spawnSync(
    'git',
    [
      'status',
      '--porcelain=v1',
      '-z',
      '--untracked-files=all',
      '--',
      ...candidates.map((candidate) => candidate.projectPath),
    ],
    { cwd: rootDir, encoding: 'utf8', windowsHide: true },
  );

  if (result.error || result.status !== 0) {
    throw new CleanupBlockedError(
      'Impossible de vérifier l’état Git des icônes candidates.',
      [result.error?.message || result.stderr.trim()].filter(Boolean),
    );
  }

  const dirtyPaths = new Map();
  for (const record of result.stdout.split('\0').filter(Boolean)) {
    const status = record.slice(0, 2);
    const filePath = toPosix(record.slice(3));
    dirtyPaths.set(filePath, status);
  }
  return dirtyPaths;
}

async function ensureCandidatesAreSafe(result) {
  const iconRoot = path.resolve(result.rootDir, ...result.iconRoot.split('/'));

  for (const candidate of result.candidates) {
    const resolved = path.resolve(candidate.absolutePath);
    if (!resolved.startsWith(`${iconRoot}${path.sep}`)) {
      throw new CleanupBlockedError(
        'Une candidate se trouve hors du dossier d’icônes autorisé.',
        [candidate.projectPath],
      );
    }
    await access(resolved);
  }
}

export async function applyIconCleanup(result, { getDirtyPaths = gitDirtyIconPaths } = {}) {
  if (result.dynamicReferences.length > 0) {
    throw new CleanupBlockedError(
      'Nettoyage bloqué par des références dynamiques indéterminées.',
      result.dynamicReferences.map((reference) => `${reference.file}:${reference.line}`),
    );
  }

  await ensureCandidatesAreSafe(result);
  const dirtyPaths = await getDirtyPaths(result.rootDir, result.candidates);
  const dirtyCandidates = result.candidates.filter((candidate) => dirtyPaths.has(candidate.projectPath));

  if (dirtyCandidates.length > 0) {
    throw new CleanupBlockedError(
      'Nettoyage bloqué : certaines icônes candidates contiennent des changements Git.',
      dirtyCandidates.map((candidate) => (
        `${dirtyPaths.get(candidate.projectPath)} ${candidate.projectPath}`
      )),
    );
  }

  for (const candidate of result.candidates) {
    await unlink(candidate.absolutePath);
  }

  return result.candidates.map((candidate) => candidate.projectPath);
}

function printAudit(result) {
  console.log('Audit des icônes Starter Zero');
  console.log(`- SVG inventoriés : ${result.icons.length}`);
  console.log(`- fichiers source analysés : ${result.scannedFileCount}`);
  console.log(`- icônes utilisées : ${result.usedCount}`);
  console.log(`- candidates inutilisées : ${result.candidates.length}`);

  if (result.candidates.length > 0) {
    const families = Map.groupBy(result.candidates, (candidate) => candidate.family);
    for (const family of [...families.keys()].sort((left, right) => left.localeCompare(right, 'fr'))) {
      console.log(`\n${family}`);
      for (const candidate of families.get(family)) {
        console.log(`  - ${candidate.relativePath}`);
      }
    }
  }

  if (result.dynamicReferences.length > 0) {
    console.log('\nRéférences dynamiques à vérifier :');
    for (const reference of result.dynamicReferences) {
      console.log(`  - ${reference.file}:${reference.line} — ${reference.snippet}`);
    }
    console.log('Le nettoyage restera bloqué tant que ces références seront indéterminées.');
  }
}

async function main() {
  const unknownArguments = process.argv.slice(2).filter((argument) => argument !== '--apply');
  if (unknownArguments.length > 0) {
    throw new Error(`Argument inconnu : ${unknownArguments.join(', ')}`);
  }

  const shouldApply = process.argv.includes('--apply');
  const result = await auditIconProject();
  printAudit(result);

  if (!shouldApply) {
    console.log('\nAucun fichier supprimé.');
    return;
  }

  const deleted = await applyIconCleanup(result);
  console.log(`\n${deleted.length} icône(s) supprimée(s).`);
}

const invokedPath = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : null;
if (invokedPath === import.meta.url) {
  main().catch((error) => {
    console.error(`\nErreur : ${error.message}`);
    if (error.details?.length) {
      for (const detail of error.details) console.error(`  - ${detail}`);
    }
    process.exitCode = 1;
  });
}
