import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpDown,
  Check,
  ChevronDown,
  CloudCheck,
  CloudOff,
  Moon,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Terminal,
  X,
} from 'lucide-react';
import type { SortOption, ThemeMode } from '../types/prompt';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenBackup: () => void;
  onSyncNow: () => void;
  syncStatus: 'local' | 'syncing' | 'synced' | 'error';
  totalCount: number;
}

const SORT_OPTIONS: { value: SortOption; label: string; shortLabel: string }[] = [
  { value: 'pinned', label: 'Pinned First', shortLabel: 'Pinned' },
  { value: 'most_used', label: 'Most Used', shortLabel: 'Top' },
  { value: 'recent', label: 'Recently Updated', shortLabel: 'Recent' },
];

export function Header({
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  theme,
  onToggleTheme,
  onOpenBackup,
  onSyncNow,
  syncStatus,
  totalCount,
}: HeaderProps) {
  const isLight = theme === 'light';
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sortOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setSortOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [sortOpen]);

  const currentSort =
    SORT_OPTIONS.find((opt) => opt.value === sortBy) ?? SORT_OPTIONS[0];

  return (
    <header
      className={`sticky top-0 z-30 border-b backdrop-blur-xl transition-colors ${
        isLight
          ? 'border-[#DFD3BA] bg-[#F4ECD8]/92 text-[#2B2118]'
          : 'border-[#1E1E24] bg-black/92 text-[#F2EFE9]'
      }`}
    >
      <div className="mx-auto max-w-[720px] px-3 py-2 sm:px-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-lg border ${
                isLight
                  ? 'border-[#C84B31]/30 bg-[#C84B31]/12 text-[#C84B31]'
                  : 'border-[#E86A42]/35 bg-[#E86A42]/12 text-[#E86A42]'
              }`}
            >
              <Terminal className="h-4 w-4" />
            </div>
            <div className="flex items-baseline gap-2">
              <h1 className="text-sm font-bold tracking-tight sm:text-base">
                PromptVault
              </h1>
              <button
                type="button"
                onClick={onSyncNow}
                title={
                  syncStatus === 'synced'
                    ? 'Connected to Supabase (click to sync now)'
                    : syncStatus === 'error'
                    ? 'Offline / sync error (click to retry)'
                    : syncStatus === 'syncing'
                    ? 'Syncing with Supabase...'
                    : 'Local & Offline-First (click to sync)'
                }
                className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold transition-opacity hover:opacity-80 ${
                  syncStatus === 'error'
                    ? isLight
                      ? 'bg-[#9E2A3B]/14 text-[#7D1E2C]'
                      : 'bg-[#E05268]/15 text-[#F896A5]'
                    : syncStatus === 'synced' || syncStatus === 'syncing'
                    ? isLight
                      ? 'bg-[#2E6B62]/14 text-[#1E4D46]'
                      : 'bg-[#49B6A8]/15 text-[#82E3D7]'
                    : isLight
                    ? 'bg-[#3B6E52]/14 text-[#29503A]'
                    : 'bg-[#45B87A]/15 text-[#7FE3AB]'
                }`}
              >
                {syncStatus === 'syncing' ? (
                  <>
                    <RefreshCw className="h-2.5 w-2.5 animate-spin" />
                    Syncing
                  </>
                ) : syncStatus === 'error' ? (
                  <>
                    <CloudOff className="h-2.5 w-2.5" />
                    Offline
                  </>
                ) : syncStatus === 'synced' ? (
                  <>
                    <CloudCheck className="h-2.5 w-2.5" />
                    Synced
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-2.5 w-2.5" />
                    Local
                  </>
                )}
              </button>
              <span
                className={`hidden text-[11px] sm:inline ${
                  isLight ? 'text-[#857461]' : 'text-[#6E6A65]'
                }`}
              >
                · {totalCount} {totalCount === 1 ? 'note' : 'notes'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
              className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                isLight
                  ? 'border-[#DFD3BA] bg-[#FCF9F2] text-[#7A3E65] hover:bg-[#EFE5D0]'
                  : 'border-[#1E1E24] bg-[#0B0B0D] text-[#E5A93C] hover:bg-[#16161B]'
              }`}
            >
              {isLight ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onOpenBackup}
              aria-label="Open backup and settings"
              className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                isLight
                  ? 'border-[#DFD3BA] bg-[#FCF9F2] text-[#5C4D3C] hover:bg-[#EFE5D0]'
                  : 'border-[#1E1E24] bg-[#0B0B0D] text-[#B88CE8] hover:bg-[#16161B]'
              }`}
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-2 flex items-center gap-1.5">
          <div className="relative flex-1">
            <Search
              className={`pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 ${
                isLight ? 'text-[#857461]' : 'text-[#6E6A65]'
              }`}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search prompts..."
              aria-label="Search prompts"
              className={`h-9 w-full rounded-full border pr-8 pl-8.5 text-xs outline-none transition-colors sm:text-sm ${
                isLight
                  ? 'border-[#DFD3BA] bg-[#FCF9F2] text-[#2B2118] placeholder:text-[#968673] focus:border-[#C84B31]'
                  : 'border-[#1E1E24] bg-[#0B0B0D] text-[#F2EFE9] placeholder:text-[#6E6A65] focus:border-[#E86A42]'
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className={`absolute top-1/2 right-2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full ${
                  isLight
                    ? 'text-[#857461] hover:bg-[#EFE5D0] hover:text-[#2B2118]'
                    : 'text-[#6E6A65] hover:bg-[#1E1E24] hover:text-[#F2EFE9]'
                }`}
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          <div className="relative shrink-0" ref={sortRef}>
            <button
              type="button"
              onClick={() => setSortOpen((prev) => !prev)}
              aria-label="Sort prompts"
              aria-expanded={sortOpen}
              className={`inline-flex h-9 items-center gap-1 rounded-full border px-2.5 text-xs font-medium transition-colors sm:px-3 ${
                isLight
                  ? 'border-[#DFD3BA] bg-[#FCF9F2] text-[#2B2118] hover:bg-[#EFE5D0]'
                  : 'border-[#1E1E24] bg-[#0B0B0D] text-[#F2EFE9] hover:bg-[#16161B]'
              }`}
            >
              <ArrowUpDown
                className={`h-3 w-3 shrink-0 ${
                  isLight ? 'text-[#C84B31]' : 'text-[#E86A42]'
                }`}
              />
              <span className="hidden sm:inline">{currentSort.label}</span>
              <span className="sm:hidden">{currentSort.shortLabel}</span>
              <ChevronDown
                className={`h-3 w-3 shrink-0 transition-transform ${
                  sortOpen ? 'rotate-180' : ''
                } ${isLight ? 'text-[#857461]' : 'text-[#6E6A65]'}`}
              />
            </button>

            {sortOpen && (
              <div
                role="menu"
                className={`absolute right-0 z-30 mt-1.5 w-40 rounded-xl border p-1 shadow-xl ${
                  isLight
                    ? 'border-[#DFD3BA] bg-[#FCF9F2] text-[#2B2118]'
                    : 'border-[#272730] bg-[#0B0B0D] text-[#F2EFE9]'
                }`}
              >
                {SORT_OPTIONS.map((opt) => {
                  const active = opt.value === sortBy;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onSortChange(opt.value);
                        setSortOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                        active
                          ? isLight
                            ? 'bg-[#C84B31]/12 text-[#99341F]'
                            : 'bg-[#E86A42]/15 text-[#FF9E80]'
                          : isLight
                          ? 'hover:bg-[#F4ECD8]'
                          : 'hover:bg-[#16161B]'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {active && (
                        <Check
                          className={`h-3.5 w-3.5 ${
                            isLight ? 'text-[#C84B31]' : 'text-[#E86A42]'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
