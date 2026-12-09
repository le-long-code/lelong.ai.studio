import { Children, isValidElement, type ReactNode } from 'react';
import Link from 'next/link';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import CopyCodeBlock from '@/components/CopyCodeBlock';
import type { Locale } from '@/lib/i18n';
import { sanitizeMarkdownHref, slugifyHeading } from '@/lib/cms-schema';

interface MarkdownRendererProps {
  content: string;
  locale?: Locale;
}

function extractNodeText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractNodeText).join('');
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractNodeText(node.props.children);
  }
  return '';
}

function formatCodeLanguageLabel(className?: string): string {
  if (!className) return 'Code';
  const match = className.match(/language-([a-zA-Z0-9_-]+)/);
  if (!match) return 'Code';
  const raw = match[1].toLowerCase();
  const labels: Record<string, string> = {
    ts: 'TypeScript',
    tsx: 'TSX',
    js: 'JavaScript',
    jsx: 'JSX',
    yaml: 'YAML',
    yml: 'YAML',
    json: 'JSON',
    bash: 'Bash',
    sh: 'Shell',
    text: 'Structure',
    md: 'Markdown',
    markdown: 'Markdown',
    env: '.env',
  };
  return labels[raw] ?? raw.toUpperCase();
}

export default function MarkdownRenderer({
  content,
  locale = 'en',
}: MarkdownRendererProps) {
  const usedIds = new Map<string, number>();
  const copyLabel = locale === 'fr' ? 'Copier' : 'Copy';
  const copiedLabel = locale === 'fr' ? 'Copié' : 'Copied';

  const getHeadingId = (children: ReactNode): string => {
    const baseId = slugifyHeading(extractNodeText(children));
    const count = usedIds.get(baseId) ?? 0;
    usedIds.set(baseId, count + 1);
    return count === 0 ? baseId : `${baseId}-${count + 1}`;
  };

  const components: Components = {
    h2: ({ children }) => {
      const id = getHeadingId(children);
      return (
        <h2
          id={id}
          className="mt-10 scroll-mt-24 border-t border-zinc-200 pt-8 font-display text-2xl font-bold tracking-tight text-zinc-950 first:mt-0 first:border-t-0 first:pt-0 dark:border-zinc-800 dark:text-zinc-50"
        >
          {children}
        </h2>
      );
    },
    h3: ({ children }) => {
      const id = getHeadingId(children);
      return (
        <h3
          id={id}
          className="mt-6 scroll-mt-24 font-display text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50"
        >
          {children}
        </h3>
      );
    },
    h4: ({ children }) => (
      <h4 className="mt-5 font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
        {children}
      </h4>
    ),
    p: ({ children }) => (
      <p className="mt-4 text-base leading-relaxed text-zinc-700 first:mt-0 dark:text-zinc-300">
        {children}
      </p>
    ),
    ul: ({ children }) => (
      <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="mt-4 list-decimal space-y-2 pl-5 text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
        {children}
      </ol>
    ),
    li: ({ children }) => <li className="leading-relaxed">{children}</li>,
    strong: ({ children }) => (
      <strong className="font-semibold text-zinc-950 dark:text-zinc-50">
        {children}
      </strong>
    ),
    blockquote: ({ children }) => (
      <blockquote className="mt-5 rounded-r-xl border-l-4 border-blue-600 bg-blue-50/60 px-5 py-3.5 text-sm leading-relaxed text-zinc-700 dark:border-blue-400 dark:bg-blue-950/20 dark:text-zinc-300">
        {children}
      </blockquote>
    ),
    hr: () => <hr className="my-8 border-zinc-200 dark:border-zinc-800" />,
    a: ({ href, children }) => {
      const safeHref = sanitizeMarkdownHref(href ?? '');
      if (!safeHref) {
        return <span>{children}</span>;
      }
      if (safeHref.startsWith('#')) {
        return (
          <a
            href={safeHref}
            className="font-medium text-blue-600 underline decoration-blue-600/30 underline-offset-4 transition-colors hover:decoration-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:text-blue-400"
          >
            {children}
          </a>
        );
      }
      if (safeHref.startsWith('/')) {
        return (
          <Link
            href={safeHref}
            className="font-medium text-blue-600 underline decoration-blue-600/30 underline-offset-4 transition-colors hover:decoration-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:text-blue-400"
          >
            {children}
          </Link>
        );
      }
      return (
        <a
          href={safeHref}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-blue-600 underline decoration-blue-600/30 underline-offset-4 transition-colors hover:decoration-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:text-blue-400"
        >
          {children}
        </a>
      );
    },
    table: ({ children }) => (
      <div className="mt-5 overflow-x-auto rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111114]">
        <table className="w-full border-collapse text-left text-sm">
          {children}
        </table>
      </div>
    ),
    thead: ({ children }) => (
      <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400">
        {children}
      </thead>
    ),
    tbody: ({ children }) => (
      <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
        {children}
      </tbody>
    ),
    th: ({ children }) => <th className="px-4 py-3">{children}</th>,
    td: ({ children }) => (
      <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
        {children}
      </td>
    ),
    pre: ({ children }) => {
      const childArray = Children.toArray(children);
      const firstChild = childArray[0];
      if (
        isValidElement<{ className?: string; children?: ReactNode }>(firstChild)
      ) {
        const codeText = extractNodeText(firstChild.props.children).replace(
          /\n$/,
          ''
        );
        const title = formatCodeLanguageLabel(firstChild.props.className);
        return (
          <div className="mt-5">
            <CopyCodeBlock
              title={title}
              code={codeText}
              copyLabel={copyLabel}
              copiedLabel={copiedLabel}
            />
          </div>
        );
      }

      return (
        <pre className="mt-5 overflow-x-auto rounded-xl border border-zinc-200 bg-white p-4 font-mono text-xs leading-relaxed text-zinc-800 dark:border-zinc-800 dark:bg-[#111114] dark:text-zinc-200">
          {children}
        </pre>
      );
    },
    code: ({ className, children }) => {
      if (className && className.includes('language-')) {
        return <code className={className}>{children}</code>;
      }
      return (
        <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">
          {children}
        </code>
      );
    },
  };

  return (
    <div className="min-w-0">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        urlTransform={(url) => sanitizeMarkdownHref(url)}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
