import { Pin, Plus } from 'lucide-react';
import type { Category, ThemeMode } from '../types/prompt';
import { CATEGORY_STYLE_MAP } from '../utils/colors';

export type FilterSelection = 'all' | 'pinned' | string;

interface CategoryBarProps {
  categories: Category[];
  selectedFilter: FilterSelection;
  onSelectFilter: (filter: FilterSelection) => void;
  pinnedCount: number;
  totalCount: number;
  categoryCounts: Record<string, number>;
  theme: ThemeMode;
  onQuickAddCategory: () => void;
}

export function CategoryBar({
  categories,
  selectedFilter,
  onSelectFilter,
  pinnedCount,
  totalCount,
  categoryCounts,
  theme,
  onQuickAddCategory,
}: CategoryBarProps) {
  const isLight = theme === 'light';

  const pillClass = (active: boolean) =>
    active
      ? isLight
        ? 'border-[#2B2118] bg-[#2B2118] text-[#FCF9F2] shadow-xs'
        : 'border-[#F2EFE9] bg-[#F2EFE9] text-black shadow-xs'
      : isLight
      ? 'border-[#DFD3BA] bg-[#FCF9F2] text-[#4A3D30] hover:bg-[#EFE5D0]'
      : 'border-[#1E1E24] bg-[#0B0B0D] text-[#A8A49E] hover:border-[#2E2E38] hover:text-[#F2EFE9]';

  return (
    <div className="mx-auto max-w-[720px] px-3 pt-2 pb-1 sm:px-4">
      <div className="relative">
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1 pr-4 sm:flex-wrap sm:overflow-visible sm:pr-0">
          <button
            type="button"
            onClick={() => onSelectFilter('all')}
            className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${pillClass(
              selectedFilter === 'all'
            )}`}
          >
            <span>All</span>
            <span className="opacity-75">{totalCount}</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectFilter('pinned')}
            className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${pillClass(
              selectedFilter === 'pinned'
            )}`}
          >
            <Pin
              className={`h-2.5 w-2.5 ${
                selectedFilter === 'pinned'
                  ? isLight
                    ? 'text-[#EAC06E]'
                    : 'text-[#B87D14]'
                  : isLight
                  ? 'text-[#B87D14]'
                  : 'text-[#E5A93C]'
              }`}
            />
            <span>Pinned</span>
            <span className="opacity-75">{pinnedCount}</span>
          </button>

          {categories.map((cat) => {
            const style = CATEGORY_STYLE_MAP[cat.color] ?? CATEGORY_STYLE_MAP.indigo;
            const count = categoryCounts[cat.id] ?? 0;
            const active = selectedFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectFilter(cat.id)}
                className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${pillClass(
                  active
                )}`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    active ? 'bg-current' : isLight ? style.dot : style.darkDot
                  }`}
                />
                <span>{cat.name}</span>
                <span className="opacity-75">{count}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={onQuickAddCategory}
            title="Create new folder"
            className={`inline-flex shrink-0 items-center gap-1 rounded-full border border-dashed px-2.5 py-1 text-[11px] font-medium transition-colors ${
              isLight
                ? 'border-[#C4B395] text-[#6E5E4B] hover:border-[#C84B31] hover:text-[#C84B31]'
                : 'border-[#2E2E38] text-[#6E6A65] hover:border-[#E86A42] hover:text-[#F2EFE9]'
            }`}
          >
            <Plus className="h-3 w-3" />
            <span>Folder</span>
          </button>
        </div>

        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 right-0 bottom-1 w-6 sm:hidden ${
            isLight
              ? 'bg-gradient-to-l from-[#F4ECD8] to-transparent'
              : 'bg-gradient-to-l from-black to-transparent'
          }`}
        />
      </div>
    </div>
  );
}
