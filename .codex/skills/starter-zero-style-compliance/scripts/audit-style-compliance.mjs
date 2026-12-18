#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const SCANNED_EXTENSIONS = new Set([
  '.html',
  '.css',
  '.scss',
  '.js',
  '.mjs',
  '.ts',
]);

const EXCLUDED_DIRS = new Set([
  '.git',
  '.idea',
  '.codex',
  'dist',
  'node_modules',
]);

const EXCLUDED_FILES = new Set([
  'demo-icon.html',
  'package-lock.json',
]);

const RAW_COLOR_ALLOWED_FILES = new Set([
  'src/styles/figma-colors.css',
  'src/styles/custom-daisy-ui-theme.css',
]);

const TYPOGRAPHY_UTILITY_ALLOWED_FILES = new Set([
  'src/styles/typography.css',
]);

const RAW_HEX_COLOR_RE = /(^|[^\w-])(#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b)/g;
const RAW_COLOR_FUNCTION_RE = /\b(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch|color-mix)\s*\(/gi;
const RAW_TAILWIND_COLOR_CLASS_RE = /(^|[\s"'`=])((?:[a-z0-9-]+:)*(?:bg|text|border|ring|outline|decoration|divide|caret|accent|fill|stroke|from|via|to|placeholder|shadow)-(?:(?:slate|gray|zinc|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(?:50|100|200|300|400|500|600|700|800|900|950)|neutral-950)(?:\/\d{1,3})?)(?=$|[\s"'`<>)])/gi;
const RAW_TAILWIND_BASE_COLOR_CLASS_RE = /(^|[\s"'`=])((?:[a-z0-9-]+:)*(?:(?:bg|border|ring|outline|decoration|divide|caret|accent|fill|stroke|from|via|to|placeholder|shadow)-white|(?:bg|text|border|ring|outline|decoration|divide|caret|accent|fill|stroke|from|via|to|placeholder|shadow)-black)(?:\/\d{1,3})?)(?=$|[\s"'`<>)])/gi;
const ARBITRARY_COLOR_CLASS_RE = /(^|[\s"'`=])((?:[a-z0-9-]+:)*(?:bg|text|border|ring|outline|decoration|divide|caret|accent|fill|stroke|from|via|to|placeholder|shadow)-\[(?:#[^\]]+|(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch|color-mix)\([^\]]+|color:[^\]]+)\])(?=$|[\s"'`<>)])/gi;
const RAW_ARBITRARY_VALUE_COLOR_RE = /(^|[\s"'`=])((?:[a-z0-9-]+:)*\[[^\]\r\n]*(?:#[0-9a-fA-F]{3,8}\b|(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch|color-mix)\(|(?:[_:,])(?:white|black)(?=[_:\],)]))[^\]\r\n]*\])(?=$|[\s"'`<>)])/gi;
const RAW_HTML_COLOR_ATTRIBUTE_RE = /(^|[\s])((?:\$color|color|fill|stroke)\s*=\s*["'](?:white|black|#[^"']+|(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch)\([^"']+)["'])/gi;
const DERIVED_PROJECT_COLOR_MIX_RE = /^color-mix\(\s*in\s+[a-z0-9-]+(?:\s+[a-z0-9-]+)?\s*,\s*var\(--color-[a-z0-9-]+\)\s+\d+(?:\.\d+)?%\s*,\s*transparent\s*\)/i;
const RAW_TYPOGRAPHY_SIZE_CLASS_RE = /(^|[\s"'`=])((?:[a-z0-9-]+:)*text-(?:xs|sm|base|lg|xl|[2-9]xl|\[[^\]]+\])(?:\/[a-z0-9.[\]-]+)?)(?=$|[\s"'`<>)])/gi;

/**
 * @typedef {object} CliOptions
 * @property {'changed' | 'staged' | 'all' | 'paths'} mode
 * @property {boolean} strictTypography
 * @property {number} maxReport
 * @property {string[]} paths
 */

/**
 * @typedef {object} AuditIssue
 * @property {'error' | 'warning'} severity
 * @property {string} file
 * @property {number} line
 * @property {number} column
 * @property {string} rule
 * @property {string} match
 * @property {string} message
 */

/**
 * Normalize a path to repo-relative POSIX style.
 * @param {string} value
 * @returns {string}
 */
function normalizePath(value) {
  return value.replaceAll('\\', '/').replace(/^\.\//, '');
}

/**
 * Print CLI usage.
 * @returns {void}
 */
function printHelp() {
  console.log(`Starter Zero style compliance audit

Usage:
  node .codex/skills/starter-zero-style-compliance/scripts/audit-style-compliance.mjs [options] [paths...]

Options:
  --changed             Audit changed and untracked files (default)
  --staged              Audit staged files
  --all                 Audit the whole working tree
  --strict-typography   Treat typography warnings as failures
  --max-report <count>  Limit printed issues (default: 120)
  --help                Show this help
`);
}

/**
 * Parse command-line options.
 * @param {string[]} argv
 * @returns {CliOptions}
 */
function parseArgs(argv) {
  /** @type {CliOptions} */
  const options = {
    mode: 'changed',
    strictTypography: false,
    maxReport: 120,
    paths: [],
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === '--help' || arg === '-h') {
      printHelp();
      process.exit(0);
    }

    if (arg === '--changed') {
      options.mode = 'changed';
      continue;
    }

    if (arg === '--staged') {
      options.mode = 'staged';
      continue;
    }

    if (arg === '--all') {
      options.mode = 'all';
      continue;
    }

    if (arg === '--strict-typography') {
      options.strictTypography = true;
      continue;
    }

    if (arg === '--max-report') {
      const nextValue = argv[index + 1];
      const parsed = Number.parseInt(nextValue, 10);

      if (!Number.isFinite(parsed) || parsed < 1) {
        throw new Error('--max-report expects a positive integer.');
      }

      options.maxReport = parsed;
      index += 1;
      continue;
    }

    if (arg.startsWith('-')) {
      throw new Error(`Unknown option: ${arg}`);
    }

    options.mode = 'paths';
    options.paths.push(arg);
  }

  return options;
}

/**
 * Run git and return one path per output line.
 * @param {string[]} args
 * @returns {string[]}
 */
function gitPaths(args) {
  try {
    const output = execFileSync('git', args, {
      cwd: process.cwd(),
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });

    return output
      .split(/\r?\n/)
      .map((item) => item.trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

/**
 * Recursively list files under a directory.
 * @param {string} targetPath
 * @returns {string[]}
 */
function listFiles(targetPath) {
  const absolutePath = path.resolve(process.cwd(), targetPath);

  if (!fs.existsSync(absolutePath)) {
    return [];
  }

  const stat = fs.statSync(absolutePath);

  if (stat.isFile()) {
    return [targetPath];
  }

  if (!stat.isDirectory()) {
    return [];
  }

  /** @type {string[]} */
  const files = [];
  const entries = fs.readdirSync(absolutePath, { withFileTypes: true });

  for (const entry of entries) {
    const child = path.join(targetPath, entry.name);
    const normalizedChild = normalizePath(child);

    if (entry.isDirectory() && EXCLUDED_DIRS.has(entry.name)) {
      continue;
    }

    if (entry.isDirectory()) {
      files.push(...listFiles(normalizedChild));
      continue;
    }

    if (entry.isFile()) {
      files.push(normalizedChild);
    }
  }

  return files;
}

/**
 * Resolve the list of candidate files to audit.
 * @param {CliOptions} options
 * @returns {string[]}
 */
function resolveCandidateFiles(options) {
  if (options.mode === 'all') {
    return listFiles('.');
  }

  if (options.mode === 'staged') {
    return gitPaths(['diff', '--cached', '--name-only', '--diff-filter=ACMRTUXB', '--']);
  }

  if (options.mode === 'paths') {
    return options.paths.flatMap((targetPath) => listFiles(targetPath));
  }

  const changedFiles = gitPaths(['diff', '--name-only', '--diff-filter=ACMRTUXB', 'HEAD', '--']);
  const untrackedFiles = gitPaths(['ls-files', '--others', '--exclude-standard']);

  return [...changedFiles, ...untrackedFiles];
}

/**
 * Decide whether a file should be scanned.
 * @param {string} file
 * @returns {boolean}
 */
function shouldScanFile(file) {
  const normalized = normalizePath(file);
  const parts = normalized.split('/');
  const basename = parts.at(-1) ?? '';

  if (EXCLUDED_FILES.has(basename)) {
    return false;
  }

  if (parts.some((part) => EXCLUDED_DIRS.has(part))) {
    return false;
  }

  return SCANNED_EXTENSIONS.has(path.extname(normalized));
}

/**
 * Push every regex match as an audit issue.
 * @param {AuditIssue[]} issues
 * @param {RegExp} regex
 * @param {string} lineText
 * @param {string} file
 * @param {number} line
 * @param {'error' | 'warning'} severity
 * @param {string} rule
 * @param {string} message
 * @returns {void}
 */
function collectRegexIssues(issues, regex, lineText, file, line, severity, rule, message) {
  regex.lastIndex = 0;

  for (let match = regex.exec(lineText); match !== null; match = regex.exec(lineText)) {
    const matchedText = match[2] ?? match[0];
    const prefixLength = match[1] ? match[1].length : 0;

    issues.push({
      severity,
      file,
      line,
      column: match.index + prefixLength + 1,
      rule,
      match: matchedText,
      message,
    });
  }
}

/**
 * Report raw CSS color functions while allowing opacity derived only from a project token.
 * @param {AuditIssue[]} issues
 * @param {string} lineText
 * @param {string} file
 * @param {number} line
 * @returns {void}
 */
function collectRawColorFunctionIssues(issues, lineText, file, line) {
  RAW_COLOR_FUNCTION_RE.lastIndex = 0;

  for (let match = RAW_COLOR_FUNCTION_RE.exec(lineText); match !== null; match = RAW_COLOR_FUNCTION_RE.exec(lineText)) {
    const expression = lineText.slice(match.index);

    if (match[0].toLowerCase().startsWith('color-mix')
      && DERIVED_PROJECT_COLOR_MIX_RE.test(expression)) {
      continue;
    }

    issues.push({
      severity: 'error',
      file,
      line,
      column: match.index + 1,
      rule: 'raw-color-function',
      match: match[0],
      message: 'Use project color tokens instead of raw CSS color functions.',
    });
  }
}

/**
 * Audit one file and return all issues.
 * @param {string} file
 * @returns {AuditIssue[]}
 */
function auditFile(file) {
  const normalized = normalizePath(file);
  const absolutePath = path.resolve(process.cwd(), normalized);
  const rawColorAllowed = RAW_COLOR_ALLOWED_FILES.has(normalized);
  const typographyUtilityAllowed = TYPOGRAPHY_UTILITY_ALLOWED_FILES.has(normalized);
  const source = fs.readFileSync(absolutePath, 'utf8');
  const lines = source.split(/\r?\n/);
  /** @type {AuditIssue[]} */
  const issues = [];

  lines.forEach((lineText, index) => {
    const line = index + 1;

    if (!rawColorAllowed) {
      collectRegexIssues(
        issues,
        RAW_HEX_COLOR_RE,
        lineText,
        normalized,
        line,
        'error',
        'raw-hex-color',
        'Use project Figma or DaisyUI tokens instead of raw hex colors.'
      );

      collectRawColorFunctionIssues(issues, lineText, normalized, line);
    }

    collectRegexIssues(
      issues,
      RAW_TAILWIND_COLOR_CLASS_RE,
      lineText,
      normalized,
      line,
      'error',
      'raw-tailwind-color-class',
      'Use project Figma tokens or semantic DaisyUI colors instead of Tailwind palette colors.'
    );

    collectRegexIssues(
      issues,
      RAW_TAILWIND_BASE_COLOR_CLASS_RE,
      lineText,
      normalized,
      line,
      'error',
      'raw-tailwind-base-color-class',
      'Use project tokens or semantic DaisyUI colors; only text-white is allowed as absolute white.'
    );

    collectRegexIssues(
      issues,
      ARBITRARY_COLOR_CLASS_RE,
      lineText,
      normalized,
      line,
      'error',
      'arbitrary-tailwind-color-class',
      'Move arbitrary colors into the appropriate project color token file before using them.'
    );

    collectRegexIssues(
      issues,
      RAW_ARBITRARY_VALUE_COLOR_RE,
      lineText,
      normalized,
      line,
      'error',
      'raw-arbitrary-value-color',
      'Use a project color token inside arbitrary Tailwind properties.'
    );

    collectRegexIssues(
      issues,
      RAW_HTML_COLOR_ATTRIBUTE_RE,
      lineText,
      normalized,
      line,
      'error',
      'raw-html-color-attribute',
      'Use currentColor or a project color token in HTML color attributes.'
    );

    if (!typographyUtilityAllowed) {
      collectRegexIssues(
        issues,
        RAW_TYPOGRAPHY_SIZE_CLASS_RE,
        lineText,
        normalized,
        line,
        'warning',
        'raw-tailwind-typography-class',
        'Prefer project typography classes such as .h*, .p, .lead, .caption, or .quote.'
      );
    }
  });

  return issues;
}

/**
 * Print audit results.
 * @param {AuditIssue[]} issues
 * @param {number} scannedCount
 * @param {CliOptions} options
 * @returns {void}
 */
function printResults(issues, scannedCount, options) {
  const errors = issues.filter((issue) => issue.severity === 'error');
  const warnings = issues.filter((issue) => issue.severity === 'warning');

  console.log(`Starter Zero style audit: ${scannedCount} file(s) scanned.`);

  if (issues.length === 0) {
    console.log('No style compliance issues found.');
    return;
  }

  for (const issue of issues.slice(0, options.maxReport)) {
    console.log(
      `${issue.severity.toUpperCase()} ${issue.file}:${issue.line}:${issue.column} ${issue.rule} ${JSON.stringify(issue.match)}`
    );
    console.log(`  ${issue.message}`);
  }

  const remaining = issues.length - options.maxReport;

  if (remaining > 0) {
    console.log(`...and ${remaining} more issue(s).`);
  }

  console.log(`${errors.length} error(s), ${warnings.length} warning(s).`);
}

/**
 * Run the audit CLI.
 * @returns {void}
 */
function main() {
  const options = parseArgs(process.argv.slice(2));
  const files = Array.from(new Set(resolveCandidateFiles(options).map(normalizePath)))
    .filter(shouldScanFile)
    .sort((a, b) => a.localeCompare(b));

  const issues = files.flatMap((file) => auditFile(file));
  printResults(issues, files.length, options);

  const hasErrors = issues.some((issue) => issue.severity === 'error');
  const hasStrictTypographyWarnings = options.strictTypography
    && issues.some((issue) => issue.severity === 'warning');

  if (hasErrors || hasStrictTypographyWarnings) {
    process.exitCode = 1;
  }
}

main();
