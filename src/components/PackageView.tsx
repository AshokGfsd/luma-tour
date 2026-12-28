import { useState } from 'react';
import { Check, Copy, Download, FileCode2 } from 'lucide-react';
import { PACKAGE_FILES } from '../data/packageFiles';
import { createZipBlob, triggerDownload } from '../utils/zip';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} kB`;
}

export function PackageView() {
  const [selectedPath, setSelectedPath] = useState(PACKAGE_FILES[0]?.path ?? '');
  const [copiedFile, setCopiedFile] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const selectedFile =
    PACKAGE_FILES.find((f) => f.path === selectedPath) ?? PACKAGE_FILES[0];

  const totalBytes = PACKAGE_FILES.reduce((sum, f) => sum + f.bytes, 0);

  const installCommands = `npm install luma-tour
# or with pnpm / yarn / bun
pnpm add luma-tour
yarn add luma-tour
bun add luma-tour`;

  const handleDownloadZip = () => {
    const blob = createZipBlob(
      PACKAGE_FILES.map((file) => ({
        path: file.path,
        content: file.content,
      }))
    );
    triggerDownload(blob, 'luma-tour-1.1.0.zip');
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2000);
  };

  const handleCopyFile = async () => {
    if (!selectedFile) return;
    try {
      await navigator.clipboard.writeText(selectedFile.content);
      setCopiedFile(true);
      window.setTimeout(() => setCopiedFile(false), 1500);
    } catch {
      // Clipboard blocked
    }
  };

  const handleCopyPublish = async () => {
    try {
      await navigator.clipboard.writeText(installCommands);
      setCopiedCmd(true);
      window.setTimeout(() => setCopiedCmd(false), 1500);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <h1 className="text-[clamp(1.6rem,2.6vw,2.1rem)] font-semibold tracking-[-0.025em] text-white">
            luma-tour v1.1.0 ready
          </h1>
          <p className="text-sm leading-relaxed text-[#9ca3af]">
            Adds <code className="text-[#d4d8e0]">requireTargetClick</code>,{' '}
            <code className="text-[#d4d8e0]">showNext</code>, and{' '}
            <code className="text-[#d4d8e0]">advanceDelay</code>. The playground runs this v1.1.0
            build live—download the zip to publish the update to npm.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="https://www.npmjs.com/package/luma-tour"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#f3f4f6] px-4 py-2.5 text-xs font-semibold text-[#111214] transition-colors hover:bg-white active:scale-[0.98]"
          >
            View on npmjs.com
          </a>

          <button
            type="button"
            onClick={handleDownloadZip}
            className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-white/[0.12] bg-[#202227] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#2a2d34] active:scale-[0.98]"
          >
            {downloaded ? <Check className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
            {downloaded ? 'Downloaded luma-tour-1.1.0.zip' : 'Download source (.zip)'}
          </button>
        </div>
      </div>

      {/* Metadata Line */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-[#9ca3af]">
        <span>Package: luma-tour</span>
        <span aria-hidden="true">·</span>
        <span className="tabular-nums">Version 1.1.0</span>
        <span aria-hidden="true">·</span>
        <span className="tabular-nums">{PACKAGE_FILES.length} source files</span>
        <span aria-hidden="true">·</span>
        <span className="tabular-nums">{formatBytes(totalBytes)} total</span>
        <span aria-hidden="true">·</span>
        <span>MIT License</span>
      </div>

      {/* Interactive File Explorer */}
      <div className="grid overflow-hidden rounded-2xl border border-white/[0.09] bg-[#16171a] lg:grid-cols-[260px_1fr]">
        <div className="border-b border-white/[0.08] bg-[#141518] p-3 lg:border-b-0 lg:border-r">
          <p className="mb-2 px-2 text-[11px] font-medium text-[#8e95a2]">Package files</p>
          <ul className="max-h-[480px] space-y-0.5 overflow-y-auto">
            {PACKAGE_FILES.map((file) => {
              const active = file.path === selectedFile?.path;
              return (
                <li key={file.path}>
                  <button
                    type="button"
                    onClick={() => setSelectedPath(file.path)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                      active
                        ? 'bg-[#26282f] text-white'
                        : 'text-[#9ca3af] hover:bg-white/[0.04] hover:text-white'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <FileCode2 className="h-3.5 w-3.5 shrink-0 opacity-70" />
                      <span className="truncate font-mono text-[11.5px]">{file.label}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[10.5px] tabular-nums text-[#6b7280]">
                      {formatBytes(file.bytes)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex min-w-0 flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#191a1e] px-4 py-2.5">
            <span className="truncate font-mono text-xs text-[#e5e7eb]">
              {selectedFile?.path}
            </span>
            <button
              type="button"
              onClick={handleCopyFile}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-white/[0.1] bg-[#23242a] px-2.5 py-1 text-xs font-medium text-[#e5e7eb] transition-colors hover:bg-[#2c2e36]"
            >
              {copiedFile ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copiedFile ? 'Copied' : 'Copy file'}
            </button>
          </div>
          <pre className="max-h-[480px] overflow-auto bg-[#111214] p-4 font-mono text-[11.5px] leading-relaxed text-[#d4d8e0]">
            <code>{selectedFile?.content}</code>
          </pre>
        </div>
      </div>

      {/* Install Card */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#16171a] p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-white">Install in any project</h2>
            <p className="mt-0.5 text-xs text-[#9ca3af]">
              Zero runtime dependencies with ESM, CommonJS, TypeScript types, and optional React
              hooks.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyPublish}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/[0.1] bg-[#23242a] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#2c2e36]"
          >
            {copiedCmd ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copiedCmd ? 'Copied commands' : 'Copy commands'}
          </button>
        </div>
        <pre className="overflow-x-auto rounded-xl border border-white/[0.06] bg-[#111214] p-4 font-mono text-xs leading-relaxed text-[#d4d8e0]">
          <code>{installCommands}</code>
        </pre>
      </div>
    </div>
  );
}
