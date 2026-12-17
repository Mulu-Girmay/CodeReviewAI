import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import type { KnowledgeRule, RagCategory, RagLanguage } from './rag.types.js';

const list = (value: string | undefined) =>
  (value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

export function parseKnowledgeFile(raw: string, fileName: string): KnowledgeRule {
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(raw.replace(/\r\n/g, '\n'));
  if (!match) throw new Error(`${fileName}: missing --- front matter`);

  const meta = new Map<string, string>();
  for (const line of (match[1] ?? '').split('\n')) {
    const colon = line.indexOf(':');
    if (colon > 0) meta.set(line.slice(0, colon).trim(), line.slice(colon + 1).trim());
  }

  const ruleId = meta.get('id');
  const title = meta.get('title');
  const category = meta.get('category') as RagCategory | undefined;
  const content = (match[2] ?? '').trim();
  if (!ruleId || !title || !category || !content) {
    throw new Error(`${fileName}: id, title, category and a body are required`);
  }

  const languageText = meta.get('languages') ?? 'all';
  const languages = languageText === 'all' ? [] : (list(languageText) as RagLanguage[]);

  return { ruleId, title, category, languages, externalRefs: list(meta.get('refs')), content };
}

export async function loadKnowledgeRules(directory: string): Promise<KnowledgeRule[]> {
  const files = (await readdir(directory)).filter((file) => file.endsWith('.md')).sort();
  const rules: KnowledgeRule[] = [];

  for (const file of files) {
    rules.push(parseKnowledgeFile(await readFile(path.join(directory, file), 'utf8'), file));
  }
  return rules;
}
