import { CheckCircle2, Info } from 'lucide-react';

interface ToastProps {
  message: string;
  tone?: 'sage' | 'navy';
}

export function Toast({ message, tone = 'navy' }: ToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-fade-up pointer-events-none fixed right-4 bottom-24 left-4 z-50 flex justify-center md:right-6 md:bottom-6 md:left-auto md:justify-end"
    >
      <div
        className={`flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium shadow-[8px_8px_18px_rgba(43,58,74,0.22),-4px_-4px_12px_rgba(255,254,250,0.65)] ${
          tone === 'sage'
            ? 'bg-[#5F8467] text-[#FCFBF7]'
            : 'bg-[#2B3A4A] text-[#F7F4EE]'
        }`}
      >
        {tone === 'sage' ? (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D3E1D6]" />
        ) : (
          <Info className="h-4 w-4 shrink-0 text-[#E8A58F]" />
        )}
        <span>{message}</span>
      </div>
    </div>
  );
}
