import { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  HardDrive,
  Moon,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import type { ThemeMode } from '../types/prompt';

interface BackupModalProps {
  isOpen: boolean;
  theme: ThemeMode;
  promptCount: number;
  categoryCount: number;
  totalCopies: number;
  onClose: () => void;
  onToggleTheme: () => void;
  onExportJson: () => void;
  onImportJson: (file: File, mode: 'merge' | 'replace') => Promise<string>;
}

export function BackupModal({
  isOpen,
  theme,
  promptCount,
  categoryCount,
  totalCopies,
  onClose,
  onToggleTheme,
  onExportJson,
  onImportJson,
}: BackupModalProps) {
  const isLight = theme === 'light';
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const msg = await onImportJson(file, importMode);
      setStatusMessage({ type: 'success', text: msg });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to import backup file.',
      });
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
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
        aria-labelledby="backup-modal-title"
        onClick={(e) => e.stopPropagation()}
        className={`flex max-h-[90vh] w-full max-w-[520px] flex-col rounded-t-3xl border shadow-2xl sm:rounded-3xl ${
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
          <div>
            <h2 id="backup-modal-title" className="text-base font-bold">
              Settings & Local Backup
            </h2>
            <p className={`text-xs ${isLight ? 'text-[#857461]' : 'text-[#6E6A65]'}`}>
              100% offline · Stored exclusively on this device
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className={`flex h-9 w-9 items-center justify-center rounded-xl ${
              isLight ? 'hover:bg-[#EFE5D0]' : 'hover:bg-[#141418]'
            }`}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto p-5">
          <div
            className={`grid grid-cols-3 gap-2 rounded-2xl border p-3 text-center ${
              isLight
                ? 'border-[#DFD3BA] bg-[#FCF9F2]'
                : 'border-[#1E1E24] bg-[#0B0B0D]'
            }`}
          >
            <div>
              <div
                className={`text-lg font-bold ${
                  isLight ? 'text-[#C84B31]' : 'text-[#E86A42]'
                }`}
              >
                {promptCount}
              </div>
              <div className={`text-[11px] ${isLight ? 'text-[#857461]' : 'text-[#6E6A65]'}`}>
                Prompts
              </div>
            </div>
            <div>
              <div
                className={`text-lg font-bold ${
                  isLight ? 'text-[#B87D14]' : 'text-[#E5A93C]'
                }`}
              >
                {categoryCount}
              </div>
              <div className={`text-[11px] ${isLight ? 'text-[#857461]' : 'text-[#6E6A65]'}`}>
                Folders
              </div>
            </div>
            <div>
              <div
                className={`text-lg font-bold ${
                  isLight ? 'text-[#3B6E52]' : 'text-[#45B87A]'
                }`}
              >
                {totalCopies}
              </div>
              <div className={`text-[11px] ${isLight ? 'text-[#857461]' : 'text-[#6E6A65]'}`}>
                Total Copies
              </div>
            </div>
          </div>

          <div
            className={`flex items-center justify-between rounded-2xl border p-4 ${
              isLight
                ? 'border-[#DFD3BA] bg-[#FCF9F2]'
                : 'border-[#1E1E24] bg-[#0B0B0D]'
            }`}
          >
            <div className="flex items-center gap-3">
              {isLight ? (
                <Sun className="h-5 w-5 text-[#B87D14]" />
              ) : (
                <Moon className="h-5 w-5 text-[#E5A93C]" />
              )}
              <div>
                <div className="text-sm font-semibold">Appearance</div>
                <div className={`text-xs ${isLight ? 'text-[#857461]' : 'text-[#A8A49E]'}`}>
                  {isLight ? 'Warm Sepia Paper' : 'AMOLED Pure Black'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                isLight
                  ? 'border-[#DFD3BA] bg-[#F4ECD8] text-[#2B2118] hover:bg-[#EAE0C8]'
                  : 'border-[#24242C] bg-black text-[#F2EFE9] hover:bg-[#141418]'
              }`}
            >
              Switch to {isLight ? 'AMOLED Dark' : 'Sepia Light'}
            </button>
          </div>

          <div
            className={`rounded-2xl border p-4 ${
              isLight
                ? 'border-[#DFD3BA] bg-[#FCF9F2]'
                : 'border-[#1E1E24] bg-[#0B0B0D]'
            }`}
          >
            <div className="flex items-center gap-2">
              <HardDrive
                className={`h-4.5 w-4.5 ${
                  isLight ? 'text-[#7A3E65]' : 'text-[#B88CE8]'
                }`}
              />
              <h3 className="text-sm font-semibold">Backup & Restore (JSON)</h3>
            </div>
            <p
              className={`mt-1 text-xs leading-relaxed ${
                isLight ? 'text-[#5C4D3C]' : 'text-[#A8A49E]'
              }`}
            >
              Export all prompts and categories to a local <code>.json</code> file to
              back up or transfer to another device.
            </p>

            <button
              type="button"
              onClick={onExportJson}
              className={`mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors ${
                isLight
                  ? 'bg-[#C84B31] text-[#FCF9F2] hover:bg-[#B03E26]'
                  : 'bg-[#695FC9] text-white hover:bg-[#7A71D4]'
              }`}
            >
              <Download className="h-4 w-4" />
              Export JSON Backup
            </button>

            <div
              className={`mt-4 border-t pt-4 ${
                isLight ? 'border-[#EDE3CE]' : 'border-[#1E1E24]'
              }`}
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold">Import Mode</span>
                <div
                  className={`inline-flex rounded-lg border p-0.5 text-xs ${
                    isLight
                      ? 'border-[#DFD3BA] bg-[#F4ECD8]'
                      : 'border-[#1E1E24] bg-black'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setImportMode('merge')}
                    className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                      importMode === 'merge'
                        ? isLight
                          ? 'bg-[#FCF9F2] text-[#2B2118] shadow-xs'
                          : 'bg-[#45B87A] text-black'
                        : 'opacity-70'
                    }`}
                  >
                    Merge
                  </button>
                  <button
                    type="button"
                    onClick={() => setImportMode('replace')}
                    className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                      importMode === 'replace'
                        ? isLight
                          ? 'bg-[#9E2A3B] text-[#FCF9F2] shadow-xs'
                          : 'bg-[#E05268] text-white'
                        : 'opacity-70'
                    }`}
                  >
                    Replace All
                  </button>
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors ${
                  isLight
                    ? 'border-[#DFD3BA] bg-[#F4ECD8]/70 text-[#2B2118] hover:bg-[#EFE5D0]'
                    : 'border-[#24242C] bg-black text-[#F2EFE9] hover:bg-[#141418]'
                }`}
              >
                <Upload className="h-4 w-4" />
                Import JSON File ({importMode === 'merge' ? 'Merge' : 'Replace'})
              </button>

              {statusMessage && (
                <div
                  className={`mt-3 flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium ${
                    statusMessage.type === 'success'
                      ? isLight
                        ? 'border-[#3B6E52]/35 bg-[#3B6E52]/12 text-[#29503A]'
                        : 'border-[#45B87A]/40 bg-[#45B87A]/15 text-[#7FE3AB]'
                      : isLight
                      ? 'border-[#9E2A3B]/35 bg-[#9E2A3B]/10 text-[#7D1E2C]'
                      : 'border-[#E05268]/40 bg-[#E05268]/15 text-[#F896A5]'
                  }`}
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{statusMessage.text}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
