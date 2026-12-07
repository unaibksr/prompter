import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Sparkles, X } from 'lucide-react';
import type { PromptItem, ThemeMode } from '../types/prompt';
import {
  extractVariables,
  fillVariables,
  formatVariableLabel,
} from '../utils/variables';

interface VariableFillModalProps {
  prompt: PromptItem | null;
  theme: ThemeMode;
  onClose: () => void;
  onCopyText: (prompt: PromptItem, text: string) => Promise<boolean>;
}

export function VariableFillModal({
  prompt,
  theme,
  onClose,
  onCopyText,
}: VariableFillModalProps) {
  const isLight = theme === 'light';
  const [values, setValues] = useState<Record<string, string>>({});
  const [copiedState, setCopiedState] = useState<'none' | 'filled' | 'raw'>('none');
  const firstInputRef = useRef<HTMLInputElement>(null);

  const variables = useMemo(
    () => (prompt ? extractVariables(prompt.content) : []),
    [prompt]
  );

  useEffect(() => {
    if (!prompt) return;
    const timer = window.setTimeout(() => {
      firstInputRef.current?.focus();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [prompt]);

  if (!prompt) return null;

  const previewText = fillVariables(prompt.content, values);

  const handleCopyFilled = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onCopyText(prompt, previewText);
    if (ok) {
      setCopiedState('filled');
      window.setTimeout(() => {
        onClose();
      }, 650);
    }
  };

  const handleCopyRaw = async () => {
    const ok = await onCopyText(prompt, prompt.content);
    if (ok) {
      setCopiedState('raw');
      window.setTimeout(() => {
        onClose();
      }, 650);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="var-modal-title"
        onClick={(e) => e.stopPropagation()}
        className={`flex max-h-[90vh] w-full max-w-[540px] flex-col rounded-t-3xl border shadow-2xl sm:rounded-3xl ${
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
          <div className="min-w-0">
            <div
              className={`flex items-center gap-1.5 text-xs font-semibold ${
                isLight ? 'text-[#B87D14]' : 'text-[#E5A93C]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Smart Template</span>
            </div>
            <h2 id="var-modal-title" className="truncate text-base font-bold">
              {prompt.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className={`flex h-9 w-9 items-center justify-center rounded-xl ${
              isLight ? 'hover:bg-[#EFE5D0]' : 'hover:bg-[#141418]'
            }`}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleCopyFilled} className="flex flex-1 flex-col overflow-y-auto p-5">
          <div className="space-y-3">
            {variables.map((variable, index) => (
              <div key={variable}>
                <label
                  htmlFor={`var-${variable}`}
                  className={`mb-1 block text-xs font-semibold ${
                    isLight ? 'text-[#3F3124]' : 'text-[#F2EFE9]'
                  }`}
                >
                  {formatVariableLabel(variable)}{' '}
                  <span
                    className={`font-mono text-[11px] font-normal ${
                      isLight ? 'text-[#857461]' : 'text-[#6E6A65]'
                    }`}
                  >
                    {`{{${variable}}}`}
                  </span>
                </label>
                <input
                  ref={index === 0 ? firstInputRef : undefined}
                  id={`var-${variable}`}
                  type="text"
                  value={values[variable] ?? ''}
                  onChange={(e) =>
                    setValues((prev) => ({ ...prev, [variable]: e.target.value }))
                  }
                  placeholder={`Enter ${formatVariableLabel(variable).toLowerCase()}...`}
                  className={`h-11 w-full rounded-xl border px-3.5 text-sm outline-none transition-colors ${
                    isLight
                      ? 'border-[#DFD3BA] bg-[#FCF9F2] text-[#2B2118] focus:border-[#C84B31]'
                      : 'border-[#1E1E24] bg-[#0B0B0D] text-[#F2EFE9] placeholder:text-[#6E6A65] focus:border-[#695FC9]'
                  }`}
                />
              </div>
            ))}
          </div>

          <div className="mt-4">
            <span
              className={`mb-1.5 block text-xs font-semibold ${
                isLight ? 'text-[#5C4D3C]' : 'text-[#A8A49E]'
              }`}
            >
              Live Preview
            </span>
            <div
              className={`max-h-40 overflow-y-auto whitespace-pre-wrap break-words rounded-xl border p-3 text-xs leading-relaxed ${
                isLight
                  ? 'border-[#DFD3BA] bg-[#FCF9F2] text-[#5C4D3C]'
                  : 'border-[#1E1E24] bg-[#0B0B0D] text-[#A8A49E]'
              }`}
            >
              {previewText}
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <button
              type="submit"
              className={`inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-all active:scale-98 ${
                copiedState === 'filled'
                  ? isLight
                    ? 'bg-[#3B6E52] text-[#FCF9F2]'
                    : 'bg-[#45B87A] text-black'
                  : isLight
                  ? 'bg-[#C84B31] text-[#FCF9F2] hover:bg-[#B03E26]'
                  : 'bg-[#695FC9] text-white hover:bg-[#7A71D4]'
              }`}
            >
              {copiedState === 'filled' ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Copied Populated Prompt!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copy Populated Prompt</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCopyRaw}
              className={`inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border px-4 text-sm font-medium transition-colors ${
                copiedState === 'raw'
                  ? isLight
                    ? 'border-[#3B6E52] bg-[#3B6E52] text-[#FCF9F2]'
                    : 'border-[#45B87A] bg-[#45B87A] text-black'
                  : isLight
                  ? 'border-[#DFD3BA] bg-[#FCF9F2] text-[#2B2118] hover:bg-[#EFE5D0]'
                  : 'border-[#24242C] bg-[#0B0B0D] text-[#F2EFE9] hover:bg-[#141418]'
              }`}
            >
              {copiedState === 'raw' ? 'Copied Raw!' : 'Copy Raw'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
