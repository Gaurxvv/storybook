import { useState } from 'react';
import { Source, Unstyled, useOf } from '@storybook/addon-docs/blocks';

const GITHUB_REPO_BASE = 'https://github.com/vitraga-dev/storybook/blob/main';

export interface SourceFileEntry {
  name: string;
  path: string;
  code: string;
}

export interface SourceCodeParameter {
  files: SourceFileEntry[];
  dependencies?: string[];
}

export function ComponentSource() {
  const resolved = useOf('meta');
  const sourceCode =
    resolved.type === 'meta'
      ? (resolved.preparedMeta.parameters?.sourceCode as
          | SourceCodeParameter
          | undefined)
      : undefined;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!sourceCode?.files?.length) {
    return null;
  }

  const activeFile = sourceCode.files[activeIndex] ?? sourceCode.files[0];
  const githubUrl = `${GITHUB_REPO_BASE}/${activeFile.path}`;

  const handleTabClick = (index: number) => {
    if (isOpen && index === activeIndex) {
      setIsOpen(false);
    } else {
      setActiveIndex(index);
      setIsOpen(true);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <Unstyled>
      <section
        aria-label="Component source code"
        className="my-8 rounded-lg border border-zinc-200 bg-white overflow-hidden dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 bg-zinc-50 px-4 py-2.5 dark:bg-zinc-900">
          <div className="flex flex-wrap items-center gap-1.5">
            {sourceCode.files.map((file, index) => {
              const isSelected = isOpen && index === activeIndex;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => handleTabClick(index)}
                  className={`rounded-md px-2.5 py-1 text-xs font-mono transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#0265FF] text-white'
                      : 'text-zinc-700 hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white'
                  }`}
                >
                  {file.name}
                </button>
              );
            })}
            <span className="ml-2 hidden sm:inline text-xs font-mono text-zinc-500 dark:text-zinc-400">
              {activeFile.path}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-800 hover:bg-zinc-100 transition-colors cursor-pointer dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
            >
              {isOpen ? 'Hide Code' : 'Show Code'}
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-800 hover:bg-zinc-100 transition-colors cursor-pointer dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
            >
              {copied ? 'Copied!' : 'Copy Code'}
            </button>
            <a
              href={githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-800 hover:bg-zinc-100 transition-colors no-underline dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
            >
              View on GitHub ↗
            </a>
          </div>
        </div>

        {isOpen && (
          <>
            {sourceCode.dependencies && sourceCode.dependencies.length > 0 && (
              <div className="border-t border-zinc-200 bg-white px-4 py-2 text-xs text-zinc-600 flex flex-wrap items-center gap-2 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                <span className="font-medium text-zinc-800 dark:text-zinc-200">Install:</span>
                <code className="rounded bg-zinc-100 px-2 py-0.5 font-mono text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                  npm install {sourceCode.dependencies.join(' ')}
                </code>
              </div>
            )}

            <div className="border-t border-zinc-200 dark:border-zinc-800 [&_.docblock-source]:!my-0 [&_.docblock-source]:!rounded-none [&_.docblock-source]:!border-0 [&_.docblock-source]:!shadow-none">
              <Source code={activeFile.code} language="tsx" />
            </div>
          </>
        )}
      </section>
    </Unstyled>
  );
}
