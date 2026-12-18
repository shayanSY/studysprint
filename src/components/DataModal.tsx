import { useRef, useState } from 'react';
import {
  Check,
  Copy,
  Database,
  Download,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { validateBackupJson, type BackupPayload } from '../lib/storage';
import { getLocalDateString } from '../lib/dateUtils';

interface DataModalProps {
  open: boolean;
  backupData: BackupPayload;
  onImport: (data: BackupPayload, mode: 'replace' | 'merge') => void;
  onDeleteAll: () => void;
  onClose: () => void;
}

export function DataModal({
  open,
  backupData,
  onImport,
  onDeleteAll,
  onClose,
}: DataModalProps) {
  const [pasteText, setPasteText] = useState('');
  const [importMode, setImportMode] = useState<'replace' | 'merge'>('replace');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const jsonString = JSON.stringify(backupData, null, 2);

  const handleDownload = () => {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `study-sprint-backup-${getLocalDateString()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonString);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setError('Could not copy automatically — use Download Backup instead.');
    }
  };

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    setError('');
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setPasteText(content);
    };
    reader.onerror = () => setError('Failed to read the selected file.');
    reader.readAsText(file);
  };

  const handleImportSubmit = () => {
    setError('');
    const res = validateBackupJson(pasteText);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    onImport(res.data, importMode);
    setPasteText('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#2B3A4A]/40 p-0 backdrop-blur-[3px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="data-modal-title"
      onClick={onClose}
    >
      <div
        className="neu-card animate-modal-in max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-b-none p-5 sm:rounded-b-[24px] sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#2B3A4A] text-[#F7F4EE]">
              <Database className="h-5 w-5 text-[#84A98C]" />
            </div>
            <div>
              <h2
                id="data-modal-title"
                className="font-display text-xl font-semibold text-[#2B3A4A]"
              >
                Manage Your Data
              </h2>
              <p className="text-xs text-[#665F54]">
                Back up, transfer between devices, or reset Study Sprint
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close data manager"
            className="neu-btn flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl text-[#5A6772]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 space-y-5">
          {/* 1. Download / Copy Backup */}
          <section className="neu-inset space-y-3 p-4">
            <div>
              <h3 className="text-xs font-bold tracking-wider text-[#2B3A4A] uppercase">
                1. Download Your Data
              </h3>
              <p className="mt-1 text-xs text-[#665F54]">
                Includes {backupData.sessions.length}{' '}
                {backupData.sessions.length === 1 ? 'session' : 'sessions'},{' '}
                {backupData.exams.length}{' '}
                {backupData.exams.length === 1 ? 'exam' : 'exams'}, goal ({backupData.goalHours}
                h/wk), name, and notifications.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleDownload}
                className="neu-btn-navy inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs font-semibold"
              >
                <Download className="h-3.5 w-3.5 text-[#84A98C]" />
                Download Backup (.json)
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="neu-btn inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#2B3A4A]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#4C7055]" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#5A6772]" />
                    Copy JSON
                  </>
                )}
              </button>
            </div>
          </section>

          {/* 2. Import / Paste Data */}
          <section className="neu-inset space-y-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold tracking-wider text-[#2B3A4A] uppercase">
                2. Import Your Data
              </h3>
              <div className="flex items-center gap-1 rounded-xl bg-[#E3DCD0] p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setImportMode('replace')}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 transition ${
                    importMode === 'replace' ? 'bg-[#2B3A4A] text-[#F7F4EE]' : 'text-[#5A6772]'
                  }`}
                >
                  Replace
                </button>
                <button
                  type="button"
                  onClick={() => setImportMode('merge')}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 transition ${
                    importMode === 'merge' ? 'bg-[#2B3A4A] text-[#F7F4EE]' : 'text-[#5A6772]'
                  }`}
                >
                  Merge
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files?.[0])}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="neu-btn inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#2B3A4A]"
              >
                <Upload className="h-3.5 w-3.5 text-[#C26D53]" />
                Choose .json file
              </button>
              <span className="text-[11px] text-[#665F54]">or paste backup text below</span>
            </div>

            <textarea
              rows={4}
              value={pasteText}
              onChange={(e) => {
                setPasteText(e.target.value);
                setError('');
              }}
              placeholder='Paste your Study Sprint backup JSON here...'
              className="neu-input w-full resize-none px-3.5 py-2.5 font-mono text-xs"
            />

            {error && <p className="text-xs font-semibold text-[#A6563E]">{error}</p>}

            <button
              type="button"
              onClick={handleImportSubmit}
              className="neu-btn-sage inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs font-semibold"
            >
              <Upload className="h-3.5 w-3.5" />
              Import Data ({importMode === 'replace' ? 'Replace Current' : 'Merge'})
            </button>
          </section>

          {/* 3. Delete Data */}
          <section className="rounded-2xl border border-[#C26D53]/35 bg-[#E9CFC6]/35 p-4">
            <h3 className="text-xs font-bold tracking-wider text-[#A6563E] uppercase">
              3. Delete Your Data
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#5F5A52]">
              Permanently deletes all study sessions, exams, and saved notifications from this
              browser. Tip: download a backup first if you might want it later.
            </p>
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="neu-btn mt-3 inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#A6563E]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete All Data
              </button>
            ) : (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onDeleteAll();
                    setConfirmDelete(false);
                    onClose();
                  }}
                  className="neu-btn-terracotta inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs font-semibold"
                >
                  Confirm Delete Everything
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="neu-btn cursor-pointer px-3.5 py-2 text-xs font-semibold text-[#2B3A4A]"
                >
                  Cancel
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
