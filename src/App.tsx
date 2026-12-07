import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FolderPlus, Plus, SearchX, X } from 'lucide-react';
import { BackupModal } from './components/BackupModal';
import { CategoryBar, type FilterSelection } from './components/CategoryBar';
import { Header } from './components/Header';
import { PromptCard } from './components/PromptCard';
import { PromptEditorModal } from './components/PromptEditorModal';
import { Toast, type ToastData } from './components/Toast';
import { VariableFillModal } from './components/VariableFillModal';
import {
  deleteCloudPrompt,
  replaceCloudVault,
  syncVaultWithCloud,
  upsertCloudCategory,
  upsertCloudPrompt,
} from './db/cloudSync';
import {
  buildBackupPayload,
  deletePromptById,
  initializeVault,
  parseBackupPayload,
  replaceAllVaultData,
  saveCategory,
  savePrompt,
} from './db/storage';
import { isSupabaseConfigured } from './lib/supabase';
import type {
  Category,
  CategoryColor,
  PromptItem,
  SortOption,
  ThemeMode,
} from './types/prompt';
import { copyToClipboard } from './utils/clipboard';
import { CATEGORY_COLORS, CATEGORY_STYLE_MAP } from './utils/colors';

const THEME_STORAGE_KEY = 'promptvault_theme_v2';

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [prompts, setPrompts] = useState<PromptItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<FilterSelection>('all');
  const [sortBy, setSortBy] = useState<SortOption>('pinned');
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState<PromptItem | null>(null);
  const [fillPrompt, setFillPrompt] = useState<PromptItem | null>(null);
  const [isBackupOpen, setIsBackupOpen] = useState(false);

  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderColor, setNewFolderColor] = useState<CategoryColor>('indigo');

  const [syncStatus, setSyncStatus] = useState<
    'local' | 'syncing' | 'synced' | 'error'
  >(isSupabaseConfigured ? 'syncing' : 'local');

  const promptsRef = useRef<PromptItem[]>([]);
  const categoriesRef = useRef<Category[]>([]);
  const initialCloudSyncDoneRef = useRef(false);

  useEffect(() => {
    promptsRef.current = prompts;
  }, [prompts]);

  useEffect(() => {
    categoriesRef.current = categories;
  }, [categories]);

  const [toast, setToast] = useState<ToastData | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, onUndo?: () => void) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: String(Date.now()), message, onUndo });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 4500);
  }, []);

  useEffect(() => {
    let active = true;
    initializeVault().then((data) => {
      if (!active) return;
      setPrompts(data.prompts);
      setCategories(data.categories);
      setIsLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const runCloudSync = useCallback(
    async (showFeedback = false) => {
      if (!isSupabaseConfigured) {
        setSyncStatus('local');
        return;
      }
      setSyncStatus('syncing');
      try {
        const result = await syncVaultWithCloud(
          promptsRef.current,
          categoriesRef.current
        );
        setPrompts(result.prompts);
        setCategories(result.categories);
        await replaceAllVaultData(result.prompts, result.categories);
        setSyncStatus('synced');
        if (showFeedback) {
          showToast(
            `Synced with Supabase (${result.pushedCount} pushed, ${result.pulledCount} pulled)`
          );
        }
      } catch (err) {
        console.error('Supabase sync failed:', err);
        setSyncStatus('error');
        if (showFeedback) {
          showToast('Cloud sync failed — changes remain saved locally');
        }
      }
    },
    [showToast]
  );

  useEffect(() => {
    if (!isLoaded || !isSupabaseConfigured) return;
    if (initialCloudSyncDoneRef.current) return;
    initialCloudSyncDoneRef.current = true;
    void runCloudSync(false);
  }, [isLoaded, runCloudSync]);

  const syncInBackground = useCallback((task: () => Promise<void>) => {
    if (!isSupabaseConfigured) return;
    setSyncStatus('syncing');
    task()
      .then(() => {
        setSyncStatus('synced');
      })
      .catch((err) => {
        console.error('Background cloud sync error:', err);
        setSyncStatus('error');
      });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#000000' : '#F4ECD8');
    }
  }, [theme]);

  const categoryMap = useMemo(() => {
    const map: Record<string, Category> = {};
    for (const cat of categories) {
      map[cat.id] = cat;
    }
    return map;
  }, [categories]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of prompts) {
      counts[p.categoryId] = (counts[p.categoryId] ?? 0) + 1;
    }
    return counts;
  }, [prompts]);

  const pinnedCount = useMemo(
    () => prompts.filter((p) => p.isPinned).length,
    [prompts]
  );

  const totalCopies = useMemo(
    () => prompts.reduce((sum, p) => sum + p.copyCount, 0),
    [prompts]
  );

  const filteredPrompts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase().replace(/^#/, '');

    const filtered = prompts.filter((p) => {
      if (selectedFilter === 'pinned' && !p.isPinned) return false;
      if (
        selectedFilter !== 'all' &&
        selectedFilter !== 'pinned' &&
        p.categoryId !== selectedFilter
      ) {
        return false;
      }

      if (!q) return true;
      const inTitle = p.title.toLowerCase().includes(q);
      const inContent = p.content.toLowerCase().includes(q);
      const inTags = p.tags.some((t) => t.toLowerCase().includes(q));
      return inTitle || inContent || inTags;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'pinned') {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        return b.updatedAt - a.updatedAt;
      }
      if (sortBy === 'most_used') {
        if (b.copyCount !== a.copyCount) return b.copyCount - a.copyCount;
        return b.updatedAt - a.updatedAt;
      }
      return b.updatedAt - a.updatedAt;
    });
  }, [prompts, selectedFilter, searchQuery, sortBy]);

  const handleCopyPromptText = useCallback(
    async (prompt: PromptItem, textToCopy: string): Promise<boolean> => {
      const ok = await copyToClipboard(textToCopy);
      if (!ok) {
        showToast('Clipboard permission blocked. Long-press to copy.');
        return false;
      }

      const updated: PromptItem = {
        ...prompt,
        copyCount: prompt.copyCount + 1,
      };
      setPrompts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      await savePrompt(updated);
      syncInBackground(() => upsertCloudPrompt(updated));
      return true;
    },
    [showToast, syncInBackground]
  );

  const handleCopyRaw = useCallback(
    (prompt: PromptItem) => handleCopyPromptText(prompt, prompt.content),
    [handleCopyPromptText]
  );

  const handleTogglePin = useCallback(
    async (prompt: PromptItem) => {
      const updated: PromptItem = {
        ...prompt,
        isPinned: !prompt.isPinned,
        updatedAt: Date.now(),
      };
      setPrompts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      await savePrompt(updated);
      syncInBackground(() => upsertCloudPrompt(updated));
    },
    [syncInBackground]
  );

  const handleSavePrompt = useCallback(
    async (data: {
      id?: string;
      title: string;
      content: string;
      categoryId: string;
      tags: string[];
    }) => {
      const now = Date.now();
      const existing = data.id ? prompts.find((p) => p.id === data.id) : undefined;
      const item: PromptItem = existing
        ? {
            ...existing,
            title: data.title,
            content: data.content,
            categoryId: data.categoryId,
            tags: data.tags,
            updatedAt: now,
          }
        : {
            id: createId('prompt'),
            title: data.title,
            content: data.content,
            categoryId: data.categoryId,
            tags: data.tags,
            isPinned: false,
            copyCount: 0,
            createdAt: now,
            updatedAt: now,
          };

      setPrompts((prev) => {
        const exists = prev.some((p) => p.id === item.id);
        return exists
          ? prev.map((p) => (p.id === item.id ? item : p))
          : [item, ...prev];
      });
      await savePrompt(item);
      syncInBackground(() => upsertCloudPrompt(item));
      showToast(existing ? 'Prompt updated' : 'Prompt saved');
    },
    [prompts, showToast, syncInBackground]
  );

  const handleDuplicate = useCallback(
    async (prompt: PromptItem) => {
      const now = Date.now();
      const copy: PromptItem = {
        ...prompt,
        id: createId('prompt'),
        title: `${prompt.title} (Copy)`,
        isPinned: false,
        copyCount: 0,
        createdAt: now,
        updatedAt: now,
      };
      setPrompts((prev) => [copy, ...prev]);
      await savePrompt(copy);
      syncInBackground(() => upsertCloudPrompt(copy));
      showToast('Prompt duplicated');
    },
    [showToast, syncInBackground]
  );

  const handleDelete = useCallback(
    async (prompt: PromptItem) => {
      setPrompts((prev) => prev.filter((p) => p.id !== prompt.id));
      await deletePromptById(prompt.id);
      syncInBackground(() => deleteCloudPrompt(prompt.id));

      showToast(`Deleted "${prompt.title}"`, async () => {
        setPrompts((prev) => [prompt, ...prev]);
        await savePrompt(prompt);
        syncInBackground(() => upsertCloudPrompt(prompt));
      });
    },
    [showToast, syncInBackground]
  );

  const handleCreateCategory = useCallback(
    async (name: string, color: CategoryColor): Promise<Category> => {
      const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      const cat: Category = {
        id: `${slug || 'folder'}-${Date.now().toString(36)}`,
        name,
        color,
      };
      setCategories((prev) => [...prev, cat]);
      await saveCategory(cat);
      syncInBackground(() => upsertCloudCategory(cat));
      return cat;
    },
    [syncInBackground]
  );

  const handleExportJson = useCallback(() => {
    const payload = buildBackupPayload(prompts, categories);
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const dateStr = new Date().toISOString().slice(0, 10);

    const a = document.createElement('a');
    a.href = url;
    a.download = `promptvault-backup-${dateStr}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Backup JSON exported');
  }, [prompts, categories, showToast]);

  const handleImportJson = useCallback(
    async (file: File, mode: 'merge' | 'replace'): Promise<string> => {
      const raw = await file.text();
      const payload = parseBackupPayload(raw);

      if (mode === 'replace') {
        setPrompts(payload.prompts);
        setCategories(payload.categories);
        await replaceAllVaultData(payload.prompts, payload.categories);
        syncInBackground(() =>
          replaceCloudVault(payload.prompts, payload.categories)
        );
        return `Replaced vault with ${payload.prompts.length} prompts.`;
      }

      const mergedCategories = [...categories];
      const existingCatIds = new Set(categories.map((c) => c.id));
      for (const cat of payload.categories) {
        if (!existingCatIds.has(cat.id)) {
          mergedCategories.push(cat);
          existingCatIds.add(cat.id);
        }
      }

      const mergedPromptsMap = new Map<string, PromptItem>();
      for (const p of prompts) mergedPromptsMap.set(p.id, p);
      let addedCount = 0;
      for (const p of payload.prompts) {
        if (!mergedPromptsMap.has(p.id)) addedCount += 1;
        mergedPromptsMap.set(p.id, p);
      }

      const mergedPrompts = Array.from(mergedPromptsMap.values());
      setCategories(mergedCategories);
      setPrompts(mergedPrompts);
      await replaceAllVaultData(mergedPrompts, mergedCategories);
      syncInBackground(() =>
        replaceCloudVault(mergedPrompts, mergedCategories)
      );

      return `Merged ${payload.prompts.length} prompts (${addedCount} new).`;
    },
    [categories, prompts, syncInBackground]
  );

  const isLight = theme === 'light';

  return (
    <div
      className={`min-h-screen pb-28 transition-colors ${
        isLight
          ? 'bg-[#F4ECD8] text-[#2B2118]'
          : 'bg-black text-[#F2EFE9]'
      }`}
    >
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        sortBy={sortBy}
        onSortChange={setSortBy}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onOpenBackup={() => setIsBackupOpen(true)}
        onSyncNow={() => void runCloudSync(true)}
        syncStatus={syncStatus}
        totalCount={prompts.length}
      />

      <CategoryBar
        categories={categories}
        selectedFilter={selectedFilter}
        onSelectFilter={setSelectedFilter}
        pinnedCount={pinnedCount}
        totalCount={prompts.length}
        categoryCounts={categoryCounts}
        theme={theme}
        onQuickAddCategory={() => {
          setNewFolderName('');
          setNewFolderColor('indigo');
          setIsFolderModalOpen(true);
        }}
      />

      <main className="mx-auto max-w-[720px] px-3 pt-2.5 sm:px-4">
        {!isLoaded ? (
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className={`h-32 animate-pulse rounded-xl border ${
                  isLight
                    ? 'border-[#DFD3BA] bg-[#FCF9F2]/80'
                    : 'border-[#1E1E24] bg-[#0B0B0D]'
                }`}
              />
            ))}
          </div>
        ) : filteredPrompts.length === 0 ? (
          <div
            className={`mt-6 flex flex-col items-center rounded-2xl border px-6 py-10 text-center ${
              isLight
                ? 'border-[#DFD3BA] bg-[#FCF9F2]'
                : 'border-[#1E1E24] bg-[#0B0B0D]'
            }`}
          >
            <SearchX
              className={`h-9 w-9 ${
                isLight ? 'text-[#857461]' : 'text-[#6E6A65]'
              }`}
            />
            <h2 className="mt-3 text-sm font-semibold">No matching prompts</h2>
            <p
              className={`mt-1 max-w-xs text-xs ${
                isLight ? 'text-[#5C4D3C]' : 'text-[#A8A49E]'
              }`}
            >
              {searchQuery || selectedFilter !== 'all'
                ? 'Try clearing your search or switching folders.'
                : 'Tap + New Prompt to save your first offline prompt.'}
            </p>
            <div className="mt-4 flex gap-2">
              {(searchQuery || selectedFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedFilter('all');
                  }}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                    isLight
                      ? 'border-[#DFD3BA] bg-[#F4ECD8] text-[#2B2118]'
                      : 'border-[#24242C] bg-black text-[#F2EFE9]'
                  }`}
                >
                  Reset Filters
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setEditingPrompt(null);
                  setIsEditorOpen(true);
                }}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
                  isLight
                    ? 'bg-[#C84B31] text-[#FCF9F2] hover:bg-[#B03E26]'
                    : 'bg-[#695FC9] text-white hover:bg-[#7A71D4]'
                }`}
              >
                + New Prompt
              </button>
            </div>
          </div>
        ) : (() => {
          const showSections =
            sortBy === 'pinned' &&
            selectedFilter === 'all' &&
            filteredPrompts.some((p) => p.isPinned) &&
            filteredPrompts.some((p) => !p.isPinned);

          const renderMasonryGrid = (items: PromptItem[]) => {
            const leftCol = items.filter((_, idx) => idx % 2 === 0);
            const rightCol = items.filter((_, idx) => idx % 2 === 1);

            const renderCard = (prompt: PromptItem) => (
              <PromptCard
                key={prompt.id}
                prompt={prompt}
                category={categoryMap[prompt.categoryId]}
                theme={theme}
                onCopyRaw={handleCopyRaw}
                onOpenFill={(p) => setFillPrompt(p)}
                onTogglePin={handleTogglePin}
                onEdit={(p) => {
                  setEditingPrompt(p);
                  setIsEditorOpen(true);
                }}
                onDuplicate={handleDuplicate}
                onDelete={handleDelete}
              />
            );

            return (
              <div className="grid grid-cols-2 items-start gap-2.5 sm:gap-3">
                <div className="flex flex-col gap-2.5 sm:gap-3">
                  {leftCol.map(renderCard)}
                </div>
                <div className="flex flex-col gap-2.5 sm:gap-3">
                  {rightCol.map(renderCard)}
                </div>
              </div>
            );
          };

          if (showSections) {
            const pinnedItems = filteredPrompts.filter((p) => p.isPinned);
            const otherItems = filteredPrompts.filter((p) => !p.isPinned);

            return (
              <div className="space-y-4">
                <section>
                  <h2
                    className={`mb-2 px-0.5 text-[10px] font-bold tracking-wider uppercase ${
                      isLight ? 'text-[#857461]' : 'text-[#6E6A65]'
                    }`}
                  >
                    Pinned
                  </h2>
                  {renderMasonryGrid(pinnedItems)}
                </section>
                <section>
                  <h2
                    className={`mb-2 px-0.5 text-[10px] font-bold tracking-wider uppercase ${
                      isLight ? 'text-[#857461]' : 'text-[#6E6A65]'
                    }`}
                  >
                    Others
                  </h2>
                  {renderMasonryGrid(otherItems)}
                </section>
              </div>
            );
          }

          return renderMasonryGrid(filteredPrompts);
        })()}
      </main>

      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-x-0 bottom-0 z-20 h-16 ${
          isLight
            ? 'bg-gradient-to-t from-[#F4ECD8] via-[#F4ECD8]/80 to-transparent'
            : 'bg-gradient-to-t from-black via-black/85 to-transparent'
        }`}
      />

      <div className="pointer-events-none fixed right-3 bottom-3.5 z-30 md:right-6 md:bottom-6">
        <button
          type="button"
          onClick={() => {
            setEditingPrompt(null);
            setIsEditorOpen(true);
          }}
          className={`pointer-events-auto inline-flex h-11 items-center gap-1.5 rounded-2xl px-3.5 text-xs font-bold shadow-xl ring-1 transition-transform active:scale-95 sm:h-12 sm:px-4 sm:text-sm ${
            isLight
              ? 'bg-[#2B2118] text-[#F4ECD8] shadow-[#2B2118]/25 ring-black/10 hover:bg-[#3F3124]'
              : 'bg-[#695FC9] text-white shadow-black ring-white/15 hover:bg-[#7A71D4]'
          }`}
        >
          <Plus className="h-4 w-4" />
          <span>New Prompt</span>
        </button>
      </div>

      {fillPrompt && (
        <VariableFillModal
          key={fillPrompt.id}
          prompt={fillPrompt}
          theme={theme}
          onClose={() => setFillPrompt(null)}
          onCopyText={handleCopyPromptText}
        />
      )}

      {isEditorOpen && (
        <PromptEditorModal
          key={editingPrompt?.id ?? 'new'}
          isOpen={isEditorOpen}
          editingPrompt={editingPrompt}
          categories={categories}
          theme={theme}
          onClose={() => {
            setIsEditorOpen(false);
            setEditingPrompt(null);
          }}
          onSavePrompt={handleSavePrompt}
          onCreateCategory={handleCreateCategory}
        />
      )}

      <BackupModal
        isOpen={isBackupOpen}
        theme={theme}
        promptCount={prompts.length}
        categoryCount={categories.length}
        totalCopies={totalCopies}
        onClose={() => setIsBackupOpen(false)}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
      />

      {isFolderModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setIsFolderModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="folder-modal-title"
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-[400px] rounded-t-3xl border p-5 shadow-2xl sm:rounded-3xl ${
              isLight
                ? 'border-[#DFD3BA] bg-[#F4ECD8] text-[#2B2118]'
                : 'border-[#24242C] bg-black text-[#F2EFE9]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderPlus
                  className={`h-4.5 w-4.5 ${
                    isLight ? 'text-[#C84B31]' : 'text-[#E86A42]'
                  }`}
                />
                <h2 id="folder-modal-title" className="text-base font-bold">
                  New Folder
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsFolderModalOpen(false)}
                className={`rounded-lg p-1 ${
                  isLight ? 'hover:bg-[#EFE5D0]' : 'hover:bg-[#141418]'
                }`}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const name = newFolderName.trim();
                if (!name) return;
                const created = await handleCreateCategory(name, newFolderColor);
                setSelectedFilter(created.id);
                setIsFolderModalOpen(false);
                showToast(`Created folder "${created.name}"`);
              }}
              className="mt-4 space-y-4"
            >
              <input
                type="text"
                autoFocus
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="e.g., Grade 8 Math, Science Lab"
                className={`h-11 w-full rounded-xl border px-3.5 text-sm outline-none ${
                  isLight
                    ? 'border-[#DFD3BA] bg-[#FCF9F2] text-[#2B2118] focus:border-[#C84B31]'
                    : 'border-[#1E1E24] bg-[#0B0B0D] text-[#F2EFE9] placeholder:text-[#6E6A65] focus:border-[#695FC9]'
                }`}
              />

              <div className="flex flex-wrap gap-2.5">
                {CATEGORY_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setNewFolderColor(color)}
                    aria-label={`Select ${color} color`}
                    className={`h-7 w-7 rounded-full ${
                      isLight
                        ? CATEGORY_STYLE_MAP[color].dot
                        : CATEGORY_STYLE_MAP[color].darkDot
                    } ${
                      newFolderColor === color
                        ? isLight
                          ? 'ring-2 ring-[#C84B31] ring-offset-2 ring-offset-[#F4ECD8]'
                          : 'ring-2 ring-[#695FC9] ring-offset-2 ring-offset-black'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  />
                ))}
              </div>

              <button
                type="submit"
                className={`min-h-[44px] w-full rounded-xl text-sm font-semibold ${
                  isLight
                    ? 'bg-[#C84B31] text-[#FCF9F2] hover:bg-[#B03E26]'
                    : 'bg-[#695FC9] text-white hover:bg-[#7A71D4]'
                }`}
              >
                Create Folder
              </button>
            </form>
          </div>
        </div>
      )}

      <Toast toast={toast} onDismiss={() => setToast(null)} theme={theme} />
    </div>
  );
}
