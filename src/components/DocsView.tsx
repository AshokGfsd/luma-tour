import { useMemo, useState } from 'react';
import { Check, Copy, Search } from 'lucide-react';
import { API_RECIPES, API_REFERENCE_ROWS } from '../data/studioData';

const CATEGORIES = [
  'All',
  'Core Options',
  'Step Options',
  'Theme Tokens',
  'Callbacks & Methods',
] as const;

export function DocsView() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return API_REFERENCE_ROWS.filter((row) => {
      if (category !== 'All' && row.category !== category) return false;
      if (!q) return true;
      return (
        row.name.toLowerCase().includes(q) ||
        row.type.toLowerCase().includes(q) ||
        row.description.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <h1 className="text-[clamp(1.6rem,2.6vw,2.1rem)] font-semibold tracking-[-0.025em] text-white">
            API reference
          </h1>
          <p className="text-sm leading-relaxed text-[#9ca3af]">
            Every option, step hook, theme token, and lifecycle method included in the
            zero-dependency <code className="text-[#d4d8e0]">luma-tour</code> package.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-white/[0.1] bg-[#18191d] px-3 py-2 font-mono text-xs text-[#e5e7eb]">
            <span>npm install luma-tour</span>
            <button
              type="button"
              onClick={() => copyText('install', 'npm install luma-tour')}
              aria-label="Copy install command"
              className="ml-2 cursor-pointer text-[#8e95a2] transition-colors hover:text-white"
            >
              {copiedId === 'install' ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          <a
            href="https://www.npmjs.com/package/luma-tour"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center whitespace-nowrap rounded-lg border border-white/[0.1] bg-[#202227] px-3 py-2 text-xs font-medium text-[#e5e7eb] transition-colors hover:border-white/20 hover:text-white"
          >
            View on npm
          </a>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#17181b] p-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                category === cat
                  ? 'bg-[#26282f] text-white'
                  : 'text-[#8e95a2] hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6b7280]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter options..."
            aria-label="Filter API options"
            className="w-full rounded-lg border border-white/[0.1] bg-[#17181b] py-1.5 pl-9 pr-3 text-xs text-white placeholder-[#6b7280] focus-visible:outline-2 focus-visible:outline-[#8b8ef8]"
          />
        </div>
      </div>

      {/* Options Table */}
      <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#16171a]">
        <table className="w-full min-w-[680px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-white/[0.08] text-[#8e95a2]">
              <th className="px-4 py-3 font-medium">Option</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Default</th>
              <th className="px-4 py-3 font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {filteredRows.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-[#8e95a2]">
                  No options match your search.
                </td>
              </tr>
            ) : (
              filteredRows.map((row) => (
                <tr key={row.name} className="transition-colors hover:bg-white/[0.025]">
                  <td className="px-4 py-3 font-mono font-medium text-white whitespace-nowrap">
                    {row.name}
                  </td>
                  <td className="px-4 py-3 font-mono text-[#a5b4fc]">{row.type}</td>
                  <td className="px-4 py-3 font-mono text-[#9ca3af] whitespace-nowrap">
                    {row.defaultValue}
                  </td>
                  <td className="px-4 py-3 leading-relaxed text-[#cbd5e1]">
                    {row.description}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Practical Recipes */}
      <div className="space-y-4 pt-2">
        <h2 className="text-lg font-semibold text-white">Common recipes</h2>
        <div className="grid gap-5 md:grid-cols-2">
          {API_RECIPES.map((recipe, idx) => {
            const id = `recipe-${idx}`;
            return (
              <div
                key={recipe.title}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#16171a] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-medium text-white">{recipe.title}</h3>
                  <button
                    type="button"
                    onClick={() => copyText(id, recipe.code)}
                    aria-label={`Copy ${recipe.title}`}
                    className="cursor-pointer rounded p-1 text-[#8e95a2] transition-colors hover:bg-white/[0.06] hover:text-white"
                  >
                    {copiedId === id ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-xl border border-white/[0.06] bg-[#111214] p-3 font-mono text-[11px] leading-relaxed text-[#d1d5db]">
                  <code>{recipe.code}</code>
                </pre>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
