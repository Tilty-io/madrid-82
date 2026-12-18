#!/usr/bin/env node

import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

const SOURCE_ROOT = 'src';
const ALIASES = new Map([
  ['@anim/', 'src/animations/'],
  ['@at/', 'src/atoms/'],
  ['@comp/', 'src/components/'],
  ['@components/', 'src/components/'],
  ['@icons/', 'src/atoms/icons/'],
  ['@layout/', 'src/layout/'],
  ['@mol/', 'src/molecules/'],
  ['@org/', 'src/organisms/'],
  ['@style/', 'src/styles/'],
]);
const NON_HTML_ALIAS_PREFIXES = ['@icons/', '@style/'];
const STRUCTURAL_TAGS = [
  'article',
  'aside',
  'div',
  'figure',
  'footer',
  'header',
  'main',
  'nav',
  'section',
];
const TECHNICAL_VALUE = /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/i;
const OPENING_TAG = new RegExp(
  `<(${STRUCTURAL_TAGS.join('|')})\\b(?:"[^"]*"|'[^']*'|[^'">])*>`,
  'gi',
);
const STATIC_TITLE = /(\s+)title\s*=\s*(["'])(.*?)\2/i;
const INCLUDE_TAG = /<include\b(?:"[^"]*"|'[^']*'|[^'">])*>/gi;
const STATIC_INCLUDE_FILE = /\sfile\s*=\s*(["'])(.*?)\1/i;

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

function maskComments(value) {
  return value.replace(/<!--[\s\S]*?-->/g, (comment) => comment.replace(/[^\r\n]/g, ' '));
}

function lineNumberAt(value, index) {
  let line = 1;
  for (let cursor = 0; cursor < index; cursor += 1) {
    if (value[cursor] === '\n') line += 1;
  }
  return line;
}

function digest(value) {
  return createHash('sha256').update(value).digest('hex');
}

async function walkHtmlFiles(directory, relativeDirectory = '') {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const absolutePath = path.join(directory, entry.name);
    const relativePath = relativeDirectory
      ? `${relativeDirectory}/${entry.name}`
      : entry.name;

    if (entry.isDirectory()) {
      files.push(...await walkHtmlFiles(absolutePath, relativePath));
    } else if (entry.isFile() && path.extname(entry.name).toLowerCase() === '.html') {
      files.push({ absolutePath, relativePath: toPosix(relativePath) });
    }
  }

  return files;
}

async function productionEntryFiles(rootDir) {
  const entries = await readdir(rootDir, { withFileTypes: true });
  return entries
    .filter((entry) => (
      entry.isFile()
      && (entry.name === 'index.html' || /^page-.*\.html$/i.test(entry.name))
    ))
    .map((entry) => ({
      absolutePath: path.join(rootDir, entry.name),
      projectPath: entry.name,
    }))
    .sort((left, right) => left.projectPath.localeCompare(right.projectPath, 'fr'));
}

function extractIncludeValues(content) {
  const masked = maskComments(content);
  const includes = [];
  let tagMatch;

  INCLUDE_TAG.lastIndex = 0;
  while ((tagMatch = INCLUDE_TAG.exec(masked)) !== null) {
    const fileMatch = STATIC_INCLUDE_FILE.exec(tagMatch[0]);
    if (!fileMatch) continue;
    includes.push({
      value: fileMatch[2].trim(),
      line: lineNumberAt(content, tagMatch.index + fileMatch.index),
    });
  }

  return includes;
}

function resolveIncludePath(fromFile, includeValue) {
  const normalizedValue = toPosix(includeValue);
  for (const [alias, target] of ALIASES) {
    if (normalizedValue.startsWith(alias)) {
      return path.posix.normalize(`${target}${normalizedValue.slice(alias.length)}`);
    }
  }

  if (normalizedValue.startsWith('/')) return normalizedValue.slice(1);
  return path.posix.normalize(path.posix.join(path.posix.dirname(fromFile), normalizedValue));
}

async function buildProductionGraph(rootDir, sourceFiles) {
  const entries = await productionEntryFiles(rootDir);
  const allFiles = new Map();

  for (const entry of entries) {
    const content = await readFile(entry.absolutePath, 'utf8');
    allFiles.set(entry.projectPath, { ...entry, content, hash: digest(content), isSource: false });
  }
  for (const source of sourceFiles) allFiles.set(source.projectPath, source);

  const reachable = new Set();
  const unresolvedIncludes = [];
  const queue = entries.map((entry) => entry.projectPath);

  while (queue.length > 0) {
    const projectPath = queue.shift();
    if (reachable.has(projectPath)) continue;
    reachable.add(projectPath);
    const file = allFiles.get(projectPath);
    if (!file) continue;

    for (const include of extractIncludeValues(file.content)) {
      if (NON_HTML_ALIAS_PREFIXES.some((prefix) => include.value.startsWith(prefix))) continue;
      if (!include.value || /\{\{|\$\{|\$[a-z_]/i.test(include.value)) {
        unresolvedIncludes.push({ file: projectPath, line: include.line, value: include.value, reason: 'dynamique' });
        continue;
      }

      const target = resolveIncludePath(projectPath, include.value);
      if (path.posix.extname(target).toLowerCase() !== '.html') continue;
      if (!allFiles.has(target)) {
        unresolvedIncludes.push({ file: projectPath, line: include.line, value: include.value, reason: 'introuvable' });
        continue;
      }
      if (!reachable.has(target)) queue.push(target);
    }
  }

  return {
    entries: entries.map((entry) => entry.projectPath),
    reachableSourcePaths: new Set([...reachable].filter((projectPath) => projectPath.startsWith(`${SOURCE_ROOT}/`))),
    signatureFiles: [...reachable].map((projectPath) => allFiles.get(projectPath)).filter(Boolean),
    unresolvedIncludes,
  };
}

export function inspectHtml(content, file) {
  const masked = maskComments(content);
  const candidates = [];
  const ambiguous = [];
  let tagMatch;

  OPENING_TAG.lastIndex = 0;
  while ((tagMatch = OPENING_TAG.exec(masked)) !== null) {
    const titleMatch = STATIC_TITLE.exec(tagMatch[0]);
    if (!titleMatch) continue;

    const value = titleMatch[3].trim();
    const start = tagMatch.index + titleMatch.index;
    const end = start + titleMatch[0].length;
    const occurrence = {
      file,
      line: lineNumberAt(content, start),
      tag: tagMatch[1].toLowerCase(),
      value,
      start,
      end,
      rawAttribute: titleMatch[0].slice(titleMatch[1].length),
    };

    if (TECHNICAL_VALUE.test(value)) {
      candidates.push(occurrence);
    } else {
      ambiguous.push(occurrence);
    }
  }

  return { candidates, ambiguous };
}

function buildSignature(files, candidates, ambiguous, graph) {
  return digest(JSON.stringify({
    entries: graph.entries,
    files: graph.signatureFiles.map((file) => ({ file: file.projectPath, hash: file.hash })),
    candidates: candidates.map(({ file, line, tag, value, start, end, rawAttribute }) => ({
      file,
      line,
      tag,
      value,
      start,
      end,
      rawAttribute,
    })),
    ambiguous: ambiguous.map(({ file, line, tag, value, start, end, rawAttribute }) => ({
      file,
      line,
      tag,
      value,
      start,
      end,
      rawAttribute,
    })),
    unresolvedIncludes: graph.unresolvedIncludes,
  }));
}

export async function auditDebugTitles({ rootDir = process.cwd() } = {}) {
  const absoluteRoot = path.resolve(rootDir);
  const sourceDirectory = path.join(absoluteRoot, SOURCE_ROOT);
  const htmlFiles = await walkHtmlFiles(sourceDirectory);
  const files = [];
  const candidates = [];
  const ambiguous = [];

  for (const htmlFile of htmlFiles.sort((left, right) => left.relativePath.localeCompare(right.relativePath, 'fr'))) {
    const content = await readFile(htmlFile.absolutePath, 'utf8');
    const projectPath = `${SOURCE_ROOT}/${htmlFile.relativePath}`;
    const inspection = inspectHtml(content, projectPath);
    files.push({ ...htmlFile, projectPath, content, hash: digest(content) });
  }

  const graph = await buildProductionGraph(absoluteRoot, files);
  for (const file of files) {
    if (!graph.reachableSourcePaths.has(file.projectPath)) continue;
    const inspection = inspectHtml(file.content, file.projectPath);
    candidates.push(...inspection.candidates);
    ambiguous.push(...inspection.ambiguous);
  }

  return {
    rootDir: absoluteRoot,
    sourceRoot: SOURCE_ROOT,
    files,
    productionEntries: graph.entries,
    reachableSourceCount: graph.reachableSourcePaths.size,
    excludedSourceCount: files.length - graph.reachableSourcePaths.size,
    unresolvedIncludes: graph.unresolvedIncludes,
    candidates,
    ambiguous,
    signature: buildSignature(files, candidates, ambiguous, graph),
  };
}

export async function applyDebugTitleCleanup(result, { signature } = {}) {
  if (!signature) {
    throw new CleanupBlockedError('Nettoyage bloqué : la signature approuvée est obligatoire.');
  }

  const current = await auditDebugTitles({ rootDir: result.rootDir });
  if (signature !== current.signature) {
    throw new CleanupBlockedError(
      'Nettoyage bloqué : la signature ne correspond plus au rapport courant.',
      [`Signature courante : ${current.signature}`],
    );
  }

  if (current.unresolvedIncludes.length > 0) {
    throw new CleanupBlockedError(
      'Nettoyage bloqué : des includes HTML de production sont dynamiques ou introuvables.',
      current.unresolvedIncludes.map((include) => `${include.file}:${include.line} — ${include.value}`),
    );
  }

  const candidatesByFile = Map.groupBy(current.candidates, (candidate) => candidate.file);
  const changedFiles = [];

  for (const [projectPath, fileCandidates] of candidatesByFile) {
    const file = current.files.find((entry) => entry.projectPath === projectPath);
    if (!file) {
      throw new CleanupBlockedError('Nettoyage bloqué : fichier candidat introuvable.', [projectPath]);
    }

    let updated = file.content;
    for (const candidate of [...fileCandidates].sort((left, right) => right.start - left.start)) {
      updated = `${updated.slice(0, candidate.start)}${updated.slice(candidate.end)}`;
    }

    if (updated !== file.content) {
      await writeFile(file.absolutePath, updated, 'utf8');
      changedFiles.push(projectPath);
    }
  }

  return { changedFiles, removedCount: current.candidates.length };
}

function printOccurrences(title, occurrences) {
  if (occurrences.length === 0) return;
  console.log(`\n${title}`);
  for (const occurrence of occurrences) {
    console.log(`  - ${occurrence.file}:${occurrence.line} — <${occurrence.tag}> title="${occurrence.value}"`);
  }
}

function printAudit(result) {
  console.log('Audit des title de debug Starter Zero');
  console.log(`- pages de production : ${result.productionEntries.length}`);
  console.log(`- fichiers HTML source atteints : ${result.reachableSourceCount}`);
  console.log(`- fichiers HTML source exclus : ${result.excludedSourceCount}`);
  console.log(`- candidates techniques : ${result.candidates.length}`);
  console.log(`- cas ambigus conservés : ${result.ambiguous.length}`);
  console.log(`- includes non résolus : ${result.unresolvedIncludes.length}`);
  if (result.productionEntries.length > 0) {
    console.log(`\nPages de production\n  - ${result.productionEntries.join('\n  - ')}`);
  }
  printOccurrences('Candidates techniques', result.candidates);
  printOccurrences('Cas ambigus conservés', result.ambiguous);
  if (result.unresolvedIncludes.length > 0) {
    console.log('\nIncludes non résolus');
    for (const include of result.unresolvedIncludes) {
      console.log(`  - ${include.file}:${include.line} — ${include.reason} : ${include.value}`);
    }
  }
  console.log(`\nSignature du rapport : ${result.signature}`);
}

function parseArguments(argumentsList) {
  let apply = false;
  let signature;

  for (const argument of argumentsList) {
    if (argument === '--apply') {
      apply = true;
    } else if (argument.startsWith('--signature=')) {
      signature = argument.slice('--signature='.length);
    } else if (/^[a-f0-9]{64}$/i.test(argument) && !signature) {
      signature = argument;
    } else {
      throw new Error(`Argument inconnu : ${argument}`);
    }
  }

  return { apply, signature };
}

async function main() {
  const options = parseArguments(process.argv.slice(2));
  const result = await auditDebugTitles();
  printAudit(result);

  if (!options.apply) {
    console.log('\nAucun fichier modifié.');
    return;
  }

  const cleanup = await applyDebugTitleCleanup(result, { signature: options.signature });
  console.log(`\n${cleanup.removedCount} attribut(s) supprimé(s) dans ${cleanup.changedFiles.length} fichier(s).`);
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
