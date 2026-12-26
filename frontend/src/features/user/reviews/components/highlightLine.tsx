import type { ReactNode } from 'react'

export type HighlightTokenKind =
  'comment' | 'string' | 'number' | 'keyword' | 'type' | 'literal' | 'plain'

export interface HighlightToken {
  kind: HighlightTokenKind
  value: string
}

const JS_KEYWORDS = new Set([
  'async',
  'await',
  'break',
  'case',
  'catch',
  'class',
  'const',
  'continue',
  'default',
  'delete',
  'do',
  'else',
  'enum',
  'export',
  'extends',
  'finally',
  'for',
  'from',
  'function',
  'if',
  'implements',
  'import',
  'in',
  'instanceof',
  'interface',
  'let',
  'new',
  'of',
  'return',
  'static',
  'super',
  'switch',
  'this',
  'throw',
  'try',
  'type',
  'typeof',
  'var',
  'void',
  'while',
  'yield',
])

const PYTHON_KEYWORDS = new Set([
  'and',
  'as',
  'assert',
  'async',
  'await',
  'break',
  'class',
  'continue',
  'def',
  'del',
  'elif',
  'else',
  'except',
  'finally',
  'for',
  'from',
  'global',
  'if',
  'import',
  'in',
  'is',
  'lambda',
  'nonlocal',
  'not',
  'or',
  'pass',
  'raise',
  'return',
  'try',
  'while',
  'with',
  'yield',
])

const JAVA_CSHARP_KEYWORDS = new Set([
  'abstract',
  'async',
  'await',
  'break',
  'case',
  'catch',
  'class',
  'const',
  'continue',
  'default',
  'do',
  'else',
  'enum',
  'extends',
  'final',
  'finally',
  'for',
  'foreach',
  'if',
  'implements',
  'import',
  'in',
  'interface',
  'internal',
  'namespace',
  'new',
  'override',
  'package',
  'private',
  'protected',
  'public',
  'readonly',
  'record',
  'return',
  'sealed',
  'static',
  'struct',
  'switch',
  'this',
  'throw',
  'throws',
  'try',
  'using',
  'var',
  'virtual',
  'void',
  'while',
])

const GO_KEYWORDS = new Set([
  'break',
  'case',
  'chan',
  'const',
  'continue',
  'default',
  'defer',
  'else',
  'fallthrough',
  'for',
  'func',
  'go',
  'goto',
  'if',
  'import',
  'interface',
  'map',
  'package',
  'range',
  'return',
  'select',
  'struct',
  'switch',
  'type',
  'var',
])

const LITERALS_BY_LANGUAGE: Record<string, Set<string>> = {
  PYTHON: new Set(['True', 'False', 'None']),
  GO: new Set(['true', 'false', 'nil', 'iota']),
  DEFAULT: new Set(['true', 'false', 'null', 'undefined', 'NaN', 'Infinity']),
}

const PRIMITIVE_TYPES = new Set([
  'boolean',
  'bool',
  'byte',
  'char',
  'double',
  'error',
  'float',
  'float32',
  'float64',
  'int',
  'int32',
  'int64',
  'long',
  'never',
  'number',
  'object',
  'rune',
  'short',
  'string',
  'symbol',
  'uint',
  'unknown',
])

function getKeywordSet(language?: string): Set<string> {
  switch (language?.toUpperCase()) {
    case 'PYTHON':
      return PYTHON_KEYWORDS
    case 'JAVA':
    case 'CSHARP':
      return JAVA_CSHARP_KEYWORDS
    case 'GO':
      return GO_KEYWORDS
    case 'JAVASCRIPT':
    case 'TYPESCRIPT':
    default:
      return JS_KEYWORDS
  }
}

function getLiteralSet(language?: string): Set<string> {
  const key = language?.toUpperCase() ?? ''
  return LITERALS_BY_LANGUAGE[key] ?? LITERALS_BY_LANGUAGE.DEFAULT
}

function isHashCommentLanguage(language?: string): boolean {
  return language?.toUpperCase() === 'PYTHON'
}

const tokenClass: Record<HighlightTokenKind, string> = {
  comment: 'text-neutral-500 italic dark:text-neutral-400',
  string: 'text-amber-700 dark:text-amber-300',
  number: 'text-cyan-700 dark:text-cyan-300',
  keyword: 'font-medium text-purple-700 dark:text-purple-300',
  type: 'text-blue-700 dark:text-blue-300',
  literal: 'text-orange-700 dark:text-orange-300',
  plain: '',
}

function pushToken(tokens: HighlightToken[], kind: HighlightTokenKind, value: string): void {
  if (!value) return
  const last = tokens.at(-1)
  if (last && last.kind === kind) {
    last.value += value
    return
  }
  tokens.push({ kind, value })
}

function readQuotedString(line: string, start: number, quote: string): number {
  let index = start + 1
  while (index < line.length) {
    const ch = line[index]
    if (ch === '\\') {
      index += 2
      continue
    }
    if (ch === quote) {
      return index + 1
    }
    index += 1
  }
  return line.length
}

/**
 * Tokenizes a single line of source code into safe React-renderable syntax tokens.
 * Supports the six review languages without pulling in a heavy runtime highlighter.
 */
function tokenizeLine(line: string, language?: string): HighlightToken[] {
  const tokens: HighlightToken[] = []
  const keywords = getKeywordSet(language)
  const literals = getLiteralSet(language)
  const usesHashComment = isHashCommentLanguage(language)

  let index = 0
  while (index < line.length) {
    const ch = line[index]
    const next = line[index + 1]

    // Line comments: // ... or # ... (Python)
    if ((ch === '/' && next === '/') || (usesHashComment && ch === '#')) {
      pushToken(tokens, 'comment', line.slice(index))
      break
    }

    // Inline block comments: /* ... */
    if (ch === '/' && next === '*') {
      const end = line.indexOf('*/', index + 2)
      const sliceEnd = end === -1 ? line.length : end + 2
      pushToken(tokens, 'comment', line.slice(index, sliceEnd))
      index = sliceEnd
      continue
    }

    // String literals: '...', "...", `...`
    if (ch === '"' || ch === "'" || ch === '`') {
      const end = readQuotedString(line, index, ch)
      pushToken(tokens, 'string', line.slice(index, end))
      index = end
      continue
    }

    // Numeric literals (integers, floats, hex)
    if (/[0-9]/.test(ch)) {
      let end = index + 1
      if (ch === '0' && (next === 'x' || next === 'X')) {
        end = index + 2
        while (end < line.length && /[0-9a-fA-F_]/.test(line[end])) end += 1
      } else {
        while (end < line.length && /[0-9._]/.test(line[end])) end += 1
      }
      pushToken(tokens, 'number', line.slice(index, end))
      index = end
      continue
    }

    // Identifiers, keywords, literals, and primitive types
    if (/[A-Za-z_$]/.test(ch)) {
      let end = index + 1
      while (end < line.length && /[A-Za-z0-9_$]/.test(line[end])) end += 1
      const word = line.slice(index, end)
      if (keywords.has(word)) {
        pushToken(tokens, 'keyword', word)
      } else if (literals.has(word)) {
        pushToken(tokens, 'literal', word)
      } else if (PRIMITIVE_TYPES.has(word)) {
        pushToken(tokens, 'type', word)
      } else {
        pushToken(tokens, 'plain', word)
      }
      index = end
      continue
    }

    pushToken(tokens, 'plain', ch)
    index += 1
  }

  return tokens
}

export function HighlightedCode({
  line,
  language,
}: {
  line: string
  language?: string
}): ReactNode {
  const tokens = tokenizeLine(line, language)
  if (tokens.length === 0) return null

  return (
    <>
      {tokens.map((token, idx) =>
        token.kind === 'plain' ? (
          token.value
        ) : (
          <span key={idx} data-token={token.kind} className={tokenClass[token.kind]}>
            {token.value}
          </span>
        ),
      )}
    </>
  )
}
