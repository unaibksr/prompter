import { useEffect, useRef, useState } from 'react';
import { Braces, Plus, Save, X } from 'lucide-react';
import type {
  Category,
  CategoryColor,
  PromptItem,
  ThemeMode,
} from '../types/prompt';
import { CATEGORY_COLORS, CATEGORY_STYLE_MAP } from '../utils/colors';

interface PromptEditorModalProps {
  isOpen: boolean;
  editingPrompt: PromptItem | null;
  categories: Category[];
  theme: ThemeMode;
  onClose: () => void;
  onSavePrompt: (data: {
    id?: string;
    title: string;
    content: string;
    categoryId: string;
    tags: string[];
  }) => void;
  onCreateCategory: (name: string, color: CategoryColor) => Promise<Category>;
}

export function PromptEditorModal({
  isOpen,
  editingPrompt,
  categories,
  theme,
  onClose,
  onSavePrompt,
  onCreateCategory,
}: PromptEditorModalProps) {
  const isLight = theme === 'light';
  const [title, setTitle] = useState(editingPrompt?.title ?? '');
  const [categoryId, setCategoryId] = useState(
    editingPrompt?.categoryId ?? categories[0]?.id ?? 'teaching'
  );
  const [tagsText, setTagsText] = useState(
    editingPrompt ? editingPrompt.tags.join(', ') : ''
  );
  const [content, setContent] = useState(editingPrompt?.content ?? '');
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState<CategoryColor>('indigo');
  const [error, setError] = useState('');

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(Math.max(el.scrollHeight, 140), 320)}px`;
  }, [content, isOpen]);

  if (!isOpen) return null;

  const trimmedContent = content.trim();
  const charCount = content.length;
  const wordCount = trimmedContent ? trimmedContent.split(/\s+/).length : 0;

  const handleInsertVariable = () => {
    const el = textareaRef.current;
    const token = '{{VARIABLE}}';
    if (!el) {
      setContent((prev) => `${prev}${token}`);
      return;
    }

    const start = el.selectionStart ?? content.length;
    const end = el.selectionEnd ?? content.length;
    const next = content.slice(0, start) + token + content.slice(end);
    setContent(next);

    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + 2, start + token.length - 2);
    });
  };

  const handleAddCategory = async () => {
    const clean = newCatName.trim();
    if (!clean) return;
    const created = await onCreateCategory(clean, newCatColor);
    setCategoryId(created.id);
    setNewCatName('');
    setShowNewCategory(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a prompt title.');
      titleInputRef.current?.focus();
      return;
    }
    if (!content.trim()) {
      setError('Please enter the prompt content.');
      textareaRef.current?.focus();
      return;
    }

    const tags = tagsText
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    onSavePrompt({
      id: editingPrompt?.id,
      title: title.trim(),
      content: content.trim(),
      categoryId,
      tags: Array.from(new Set(tags)),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="editor-modal-title"
        onClick={(e) => e.stopPropagation()}
        className={`flex max-h-[92vh] w-full max-w-[580px] flex-col rounded-t-3xl border shadow-2xl sm:rounded-3xl ${
          isLight
            ? 'border-[#DFD3BA] bg-[#F4ECD8] text-[#2B2118]'
            : 'border-[#24242C] bg-black text-[#F2EFE9]'
        }`}
      >
        <div
          className={`flex items-center justify-between border-b px-5 py-4 ${
            isLight ? 'border-[#DFD3BA]' : 'border-[#1E1E24]'
          }`}
        >
          <h2 id="editor-modal-title" className="text-base font-bold">
            {editingPrompt ? 'Edit Prompt' : 'New Prompt'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className={`flex h-9 w-9 items-center justify-center rounded-xl ${
              isLight ? 'hover:bg-[#EFE5D0]' : 'hover:bg-[#141418]'
            }`}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto p-5">
          {error && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                isLight
                  ? 'border-[#9E2A3B]/35 bg-[#9E2A3B]/10 text-[#7D1E2C]'
                  : 'border-[#E05268]/40 bg-[#E05268]/15 text-[#F896A5]'
              }`}
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="prompt-title"
              className={`mb-1 block text-xs font-semibold ${
                isLight ? 'text-[#3F3124]' : 'text-[#F2EFE9]'
              }`}
            >
              Title
            </label>
            <input
              ref={titleInputRef}
              id="prompt-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., Structured Lesson Plan Builder"
              className={`h-11 w-full rounded-xl border px-3.5 text-sm outline-none transition-colors ${
                isLight
                  ? 'border-[#DFD3BA] bg-[#FCF9F2] text-[#2B2118] focus:border-[#C84B31]'
                  : 'border-[#1E1E24] bg-[#0B0B0D] text-[#F2EFE9] placeholder:text-[#6E6A65] focus:border-[#695FC9]'
              }`}
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="prompt-category"
                className={`text-xs font-semibold ${
                  isLight ? 'text-[#3F3124]' : 'text-[#F2EFE9]'
                }`}
              >
                Category
              </label>
              <button
                type="button"
                onClick={() => setShowNewCategory((prev) => !prev)}
                className={`inline-flex items-center gap-1 text-xs font-semibold hover:underline ${
                  isLight ? 'text-[#C84B31]' : 'text-[#9B93E8]'
                }`}
              >
                <Plus className="h-3.5 w-3.5" />
                {showNewCategory ? 'Cancel' : 'New Category'}
              </button>
            </div>

            <select
              id="prompt-category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className={`h-11 w-full rounded-xl border px-3.5 text-sm outline-none transition-colors ${
                isLight
                  ? 'border-[#DFD3BA] bg-[#FCF9F2] text-[#2B2118] focus:border-[#C84B31]'
                  : 'border-[#1E1E24] bg-[#0B0B0D] text-[#F2EFE9] focus:border-[#695FC9]'
              }`}
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            {showNewCategory && (
              <div
                className={`mt-2.5 rounded-xl border p-3 ${
                  isLight
                    ? 'border-[#DFD3BA] bg-[#FCF9F2]'
                    : 'border-[#1E1E24] bg-[#0B0B0D]'
                }`}
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="Category name..."
                    className={`h-9 flex-1 rounded-lg border px-3 text-xs outline-none ${
                      isLight
                        ? 'border-[#DFD3BA] bg-[#F4ECD8]/60 text-[#2B2118]'
                        : 'border-[#24242C] bg-black text-[#F2EFE9]'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={handleAddCategory}
                    className={`rounded-lg px-3 text-xs font-semibold ${
                      isLight
                        ? 'bg-[#C84B31] text-[#FCF9F2] hover:bg-[#B03E26]'
                        : 'bg-[#695FC9] text-white hover:bg-[#7A71D4]'
                    }`}
                  >
                    Add
                  </button>
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  {CATEGORY_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setNewCatColor(color)}
                      aria-label={`Select ${color} color`}
                      className={`h-6 w-6 rounded-full ${
                        isLight
                          ? CATEGORY_STYLE_MAP[color].dot
                          : CATEGORY_STYLE_MAP[color].darkDot
                      } ${
                        newCatColor === color
                          ? isLight
                            ? 'ring-2 ring-[#C84B31] ring-offset-2 ring-offset-[#FCF9F2]'
                            : 'ring-2 ring-[#695FC9] ring-offset-2 ring-offset-[#0B0B0D]'
                          : 'opacity-70 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="prompt-tags"
              className={`mb-1 block text-xs font-semibold ${
                isLight ? 'text-[#3F3124]' : 'text-[#F2EFE9]'
              }`}
            >
              Tags <span className="font-normal opacity-70">(comma-separated)</span>
            </label>
            <input
              id="prompt-tags"
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="e.g., lesson-plan, math, quiz"
              className={`h-11 w-full rounded-xl border px-3.5 text-sm outline-none transition-colors ${
                isLight
                  ? 'border-[#DFD3BA] bg-[#FCF9F2] text-[#2B2118] focus:border-[#C84B31]'
                  : 'border-[#1E1E24] bg-[#0B0B0D] text-[#F2EFE9] placeholder:text-[#6E6A65] focus:border-[#695FC9]'
              }`}
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="prompt-content"
                className={`text-xs font-semibold ${
                  isLight ? 'text-[#3F3124]' : 'text-[#F2EFE9]'
                }`}
              >
                Prompt Content
              </label>
              <button
                type="button"
                onClick={handleInsertVariable}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  isLight
                    ? 'border-[#B87D14]/35 bg-[#B87D14]/12 text-[#7A5108] hover:bg-[#B87D14]/20'
                    : 'border-[#E5A93C]/35 bg-[#E5A93C]/12 text-[#F5CB75] hover:bg-[#E5A93C]/22'
                }`}
              >
                <Braces className="h-3.5 w-3.5" />
                Insert {`{{VARIABLE}}`}
              </button>
            </div>

            <textarea
              ref={textareaRef}
              id="prompt-content"
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                if (error) setError('');
              }}
              placeholder="Write your reusable prompt here. Use {{VARIABLE_NAME}} for smart fill inputs..."
              className={`w-full resize-none rounded-xl border p-3.5 text-sm leading-relaxed outline-none transition-colors ${
                isLight
                  ? 'border-[#DFD3BA] bg-[#FCF9F2] text-[#2B2118] focus:border-[#C84B31]'
                  : 'border-[#1E1E24] bg-[#0B0B0D] text-[#F2EFE9] placeholder:text-[#6E6A65] focus:border-[#695FC9]'
              }`}
            />

            <div
              className={`mt-1.5 flex items-center justify-between text-[11px] ${
                isLight ? 'text-[#857461]' : 'text-[#6E6A65]'
              }`}
            >
              <span>Tip: Wrap placeholders in {`{{DOUBLE_BRACES}}`}</span>
              <span>
                {wordCount} {wordCount === 1 ? 'word' : 'words'} · {charCount} chars
              </span>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className={`min-h-[48px] flex-1 rounded-xl border text-sm font-medium transition-colors ${
                isLight
                  ? 'border-[#DFD3BA] bg-[#FCF9F2] text-[#2B2118] hover:bg-[#EFE5D0]'
                  : 'border-[#24242C] bg-[#0B0B0D] text-[#F2EFE9] hover:bg-[#141418]'
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`inline-flex min-h-[48px] flex-2 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-colors ${
                isLight
                  ? 'bg-[#C84B31] text-[#FCF9F2] hover:bg-[#B03E26]'
                  : 'bg-[#695FC9] text-white hover:bg-[#7A71D4]'
              }`}
            >
              <Save className="h-4 w-4" />
              {editingPrompt ? 'Save Changes' : 'Save Prompt'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
