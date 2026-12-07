import { RotateCcw, X } from 'lucide-react';
import type { ThemeMode } from '../types/prompt';

export interface ToastData {
  id: string;
  message: string;
  onUndo?: () => void;
}

interface ToastProps {
  toast: ToastData | null;
  onDismiss: () => void;
  theme: ThemeMode;
}

export function Toast({ toast, onDismiss, theme }: ToastProps) {
  if (!toast) return null;
  const isLight = theme === 'light';

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center px-4">
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-auto flex w-full max-w-[420px] items-center justify-between gap-3 rounded-2xl border px-4 py-3 shadow-2xl ${
          isLight
            ? 'border-[#3B2E23] bg-[#2B2118] text-[#F4ECD8]'
            : 'border-[#272730] bg-[#121216] text-[#F2EFE9]'
        }`}
      >
        <span className="text-sm font-medium">{toast.message}</span>
        <div className="flex items-center gap-2">
          {toast.onUndo && (
            <button
              type="button"
              onClick={() => {
                toast.onUndo?.();
                onDismiss();
              }}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                isLight
                  ? 'bg-[#C84B31]/25 text-[#F0A493] hover:bg-[#C84B31]/35'
                  : 'bg-[#E86A42]/20 text-[#FF9E80] hover:bg-[#E86A42]/30'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Undo
            </button>
          )}
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className="rounded-lg p-1 text-[#A8A49E] hover:bg-white/10 hover:text-[#F2EFE9]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
