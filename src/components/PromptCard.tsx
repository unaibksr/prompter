import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Braces,
  Check,
  Copy,
  CopyPlus,
  Edit3,
  MoreVertical,
  Paperclip,
  Pin,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { Category, PromptItem, ThemeMode } from '../types/prompt';
import { CATEGORY_STYLE_MAP } from '../utils/colors';
import { extractVariables } from '../utils/variables';

interface PromptCardProps {
  prompt: PromptItem;
  category?: Category;
  theme: ThemeMode;
  onCopyRaw: (prompt: PromptItem) => Promise<boolean>;
  onOpenFill: (prompt: PromptItem) => void;
  onTogglePin: (prompt: PromptItem) => void;
  onEdit: (prompt: PromptItem) => void;
  onDuplicate: (prompt: PromptItem) => void;
  onDelete: (prompt: PromptItem) => void;
}

export function PromptCard({
  prompt,
  category,
  theme,
  onCopyRaw,
  onOpenFill,
  onTogglePin,
  onEdit,
  onDuplicate,
  onDelete,
}: PromptCardProps) {
  const isLight = theme === 'light';
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [swipeOffset, setSwipeOffset] = useState(0);

  const menuRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const variables = useMemo(() => extractVariables(prompt.content), [prompt.content]);
  const hasVariables = variables.length > 0;

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [menuOpen]);

  const handleCopyClick = async () => {
    const ok = await onCopyRaw(prompt);
    if (ok) {
      setCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1500);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const touch = e.touches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    if (Math.abs(dy) > Math.abs(dx)) return;
    if (dx < -10) {
      setSwipeOffset(Math.max(dx, -96));
    } else if (dx > 0) {
      setSwipeOffset(0);
    }
  };

  const handleTouchEnd = () => {
    if (swipeOffset <= -80) {
      setSwipeOffset(0);
      onDelete(prompt);
    } else {
      setSwipeOffset(0);
    }
    touchStartRef.current = null;
  };

  const catStyle = category
    ? CATEGORY_STYLE_MAP[category.color] ?? CATEGORY_STYLE_MAP.indigo
    : CATEGORY_STYLE_MAP.indigo;

  return (
    <div className="relative overflow-hidden rounded-xl">
      {swipeOffset < -12 && (
        <div
          className={`absolute inset-0 flex items-center justify-end rounded-xl pr-3 text-white ${
            isLight ? 'bg-[#9E2A3B]' : 'bg-[#C93048]'
          }`}
        >
          <div className="flex items-center gap-1 text-[11px] font-semibold">
            <Trash2 className="h-3.5 w-3.5" />
            <span>{swipeOffset <= -80 ? 'Release' : 'Delete'}</span>
          </div>
        </div>
      )}

      <article
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          transform: swipeOffset ? `translateX(${swipeOffset}px)` : undefined,
          transition: swipeOffset ? 'none' : 'transform 180ms ease-out',
        }}
        className={`group relative rounded-xl border p-2.5 transition-colors sm:p-3 ${
          isLight
            ? 'border-[#DFD3BA] bg-[#FCF9F2] text-[#2B2118] shadow-[0_1px_2px_rgba(43,33,24,0.05)] hover:border-[#C7B695]'
            : 'border-[#1E1E24] bg-[#0B0B0D] text-[#F2EFE9] hover:border-[#2E2E38]'
        }`}
      >
        <div className="flex items-start justify-between gap-1">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="min-w-0 flex-1 text-left focus:outline-none"
            aria-expanded={expanded}
          >
            <div className="flex items-start gap-1">
              {prompt.isPinned && (
                <Paperclip
                  className={`mt-0.5 h-3 w-3 shrink-0 -rotate-45 ${
                    isLight ? 'text-[#B87D14]' : 'text-[#E5A93C]'
                  }`}
                />
              )}
              <h2 className="line-clamp-2 text-[13px] font-semibold leading-snug tracking-tight">
                {prompt.title}
              </h2>
            </div>
          </button>

          <div className="relative shrink-0" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Prompt options"
              className={`-mt-0.5 -mr-1 flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
                isLight
                  ? 'text-[#857461] hover:bg-[#EFE5D0] hover:text-[#2B2118]'
                  : 'text-[#6E6A65] hover:bg-[#1A1A20] hover:text-[#F2EFE9]'
              }`}
            >
              <MoreVertical className="h-3.5 w-3.5" />
            </button>

            {menuOpen && (
              <div
                className={`absolute right-0 z-20 mt-1 w-36 rounded-xl border p-1 shadow-2xl ${
                  isLight
                    ? 'border-[#DFD3BA] bg-[#FCF9F2] text-[#2B2118]'
                    : 'border-[#272730] bg-[#121216] text-[#F2EFE9]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onTogglePin(prompt);
                  }}
                  className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs font-medium ${
                    isLight ? 'hover:bg-[#F4ECD8]' : 'hover:bg-[#1E1E24]'
                  }`}
                >
                  <Pin
                    className={`h-3.5 w-3.5 ${
                      isLight ? 'text-[#B87D14]' : 'text-[#E5A93C]'
                    }`}
                  />
                  {prompt.isPinned ? 'Unpin' : 'Pin note'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onEdit(prompt);
                  }}
                  className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs font-medium ${
                    isLight ? 'hover:bg-[#F4ECD8]' : 'hover:bg-[#1E1E24]'
                  }`}
                >
                  <Edit3
                    className={`h-3.5 w-3.5 ${
                      isLight ? 'text-[#7A3E65]' : 'text-[#B88CE8]'
                    }`}
                  />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDuplicate(prompt);
                  }}
                  className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs font-medium ${
                    isLight ? 'hover:bg-[#F4ECD8]' : 'hover:bg-[#1E1E24]'
                  }`}
                >
                  <CopyPlus
                    className={`h-3.5 w-3.5 ${
                      isLight ? 'text-[#3B6E52]' : 'text-[#45B87A]'
                    }`}
                  />
                  Duplicate
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDelete(prompt);
                  }}
                  className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs font-medium ${
                    isLight
                      ? 'text-[#9E2A3B] hover:bg-[#9E2A3B]/10'
                      : 'text-[#F896A5] hover:bg-[#E05268]/15'
                  }`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="mt-1.5 block w-full text-left focus:outline-none"
        >
          <p
            className={`whitespace-pre-wrap break-words text-[11.5px] leading-relaxed sm:text-xs ${
              expanded ? '' : 'line-clamp-3'
            } ${isLight ? 'text-[#5C4D3C]' : 'text-[#A8A49E]'}`}
          >
            {prompt.content}
          </p>
        </button>

        <div className="mt-2 flex flex-wrap items-center gap-1">
          {category && (
            <span
              className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${
                isLight ? catStyle.lightBadge : catStyle.darkBadge
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isLight ? catStyle.dot : catStyle.darkDot
                }`}
              />
              {category.name}
            </span>
          )}

          {hasVariables && (
            <span
              className={`inline-flex items-center gap-0.5 rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${
                isLight
                  ? 'border-[#B87D14]/30 bg-[#B87D14]/12 text-[#7A5108]'
                  : 'border-[#E5A93C]/35 bg-[#E5A93C]/12 text-[#F5CB75]'
              }`}
            >
              <Braces className="h-2.5 w-2.5" />
              {variables.length}
            </span>
          )}

          <span
            className={`ml-auto text-[10px] tabular-nums ${
              isLight ? 'text-[#857461]' : 'text-[#6E6A65]'
            }`}
          >
            {prompt.copyCount}x
          </span>
        </div>

        {expanded && (
          <div
            className={`mt-2 flex flex-wrap items-center justify-between gap-1.5 border-t pt-2 ${
              isLight ? 'border-[#EDE3CE]' : 'border-[#1E1E24]'
            }`}
          >
            <div className="flex flex-wrap gap-1">
              {prompt.tags.map((tag) => (
                <span
                  key={tag}
                  className={`rounded px-1.5 py-0.5 text-[10px] ${
                    isLight
                      ? 'bg-[#EFE5D0] text-[#5C4D3C]'
                      : 'bg-[#141418] text-[#A8A49E]'
                  }`}
                >
                  #{tag}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onEdit(prompt)}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-medium ${
                isLight
                  ? 'bg-[#EFE5D0] text-[#2B2118] hover:bg-[#E4D6B8]'
                  : 'bg-[#141418] text-[#F2EFE9] hover:bg-[#1E1E24]'
              }`}
            >
              <Edit3
                className={`h-3 w-3 ${
                  isLight ? 'text-[#7A3E65]' : 'text-[#B88CE8]'
                }`}
              />
              Edit
            </button>
          </div>
        )}

        <div className="mt-2.5 flex items-center justify-end gap-1.5">
          {hasVariables ? (
            <>
              <button
                type="button"
                onClick={handleCopyClick}
                aria-label={`Copy raw ${prompt.title}`}
                title="Quick Copy Raw"
                className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-lg border px-2 text-[11px] font-medium transition-all active:scale-95 ${
                  copied
                    ? isLight
                      ? 'border-[#3B6E52] bg-[#3B6E52] text-[#FCF9F2]'
                      : 'border-[#45B87A] bg-[#45B87A] text-black'
                    : isLight
                    ? 'border-[#DFD3BA] bg-[#F4ECD8]/70 text-[#2B2118] hover:bg-[#EFE5D0]'
                    : 'border-[#24242C] bg-black text-[#F2EFE9] hover:border-[#343440] hover:bg-[#141418]'
                }`}
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <Copy
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isLight ? 'text-[#7A3E65]' : 'text-[#B88CE8]'
                    }`}
                  />
                )}
                <span className="hidden sm:inline">{copied ? 'Copied!' : 'Raw'}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenFill(prompt)}
                className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold transition-all active:scale-95 ${
                  isLight
                    ? 'bg-[#C84B31] text-[#FCF9F2] hover:bg-[#B03E26]'
                    : 'bg-[#695FC9] text-white hover:bg-[#7A71D4]'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                <span className="sm:hidden">Fill</span>
                <span className="hidden sm:inline">Fill & Copy</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleCopyClick}
              aria-label={`Copy ${prompt.title}`}
              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-lg px-3 text-[11px] font-semibold transition-all active:scale-95 ${
                copied
                  ? isLight
                    ? 'bg-[#3B6E52] text-[#FCF9F2]'
                    : 'bg-[#45B87A] text-black'
                  : isLight
                  ? 'bg-[#C84B31] text-[#FCF9F2] hover:bg-[#B03E26]'
                  : 'bg-[#695FC9] text-white hover:bg-[#7A71D4]'
              }`}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 shrink-0" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 shrink-0" />
                  <span>Copy</span>
                </>
              )}
            </button>
          )}
        </div>
      </article>
    </div>
  );
}
