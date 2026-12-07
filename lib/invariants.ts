import fs from 'node:fs';
import path from 'node:path';

export const PRIVATE_SECRET_KEYS = [
  'GEMINI_API_KEY',
  'GMAIL_SMTP_USER',
  'GMAIL_SMTP_APP_PASSWORD',
] as const;

export const REQUIRED_ENV_KEYS = ['APP_URL', ...PRIVATE_SECRET_KEYS] as const;

export const FORBIDDEN_PUBLIC_SECRET_NAMES = PRIVATE_SECRET_KEYS.map(
  (key) => `NEXT_PUBLIC_${key}`
);

export interface EnvExampleCheckResult {
  valid: boolean;
  missingKeys: string[];
  forbiddenKeys: string[];
}

export function checkEnvExampleContent(content: string): EnvExampleCheckResult {
  const declaredKeys = new Set<string>();
  const forbiddenKeys: string[] = [];

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    declaredKeys.add(key);
    if ((FORBIDDEN_PUBLIC_SECRET_NAMES as readonly string[]).includes(key)) {
      forbiddenKeys.push(key);
    }
  }

  const missingKeys = REQUIRED_ENV_KEYS.filter((key) => !declaredKeys.has(key));
  return {
    valid: missingKeys.length === 0 && forbiddenKeys.length === 0,
    missingKeys,
    forbiddenKeys,
  };
}

export function findForbiddenPublicSecretsInCode(
  files: { filePath: string; content: string }[]
): { filePath: string; token: string }[] {
  const violations: { filePath: string; token: string }[] = [];

  for (const file of files) {
    for (const token of FORBIDDEN_PUBLIC_SECRET_NAMES) {
      if (file.content.includes(token)) {
        violations.push({ filePath: file.filePath, token });
      }
    }
  }

  return violations;
}

export function collectSourceFiles(
  rootDir: string,
  folders: string[] = ['app', 'components', 'lib']
): { filePath: string; content: string }[] {
  const results: { filePath: string; content: string }[] = [];

  function walk(currentDir: string) {
    if (!fs.existsSync(currentDir)) return;
    for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (
        (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) &&
        !entry.name.endsWith('.test.ts')
      ) {
        results.push({
          filePath: path.relative(rootDir, fullPath),
          content: fs.readFileSync(fullPath, 'utf8'),
        });
      }
    }
  }

  for (const folder of folders) {
    walk(path.join(rootDir, folder));
  }

  return results;
}
