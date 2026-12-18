import { useEffect, useState, type FormEvent } from 'react';
import { User, X } from 'lucide-react';

interface ProfileModalProps {
  open: boolean;
  currentName: string;
  onSave: (name: string) => void;
  onClose: () => void;
}

export function ProfileModal({ open, currentName, onSave, onClose }: ProfileModalProps) {
  const [name, setName] = useState(currentName);

  useEffect(() => {
    if (open) setName(currentName);
  }, [open, currentName]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave(name.trim().replace(/\s+/g, ' ').slice(0, 32));
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B3A4A]/35 p-4 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      onClick={onClose}
    >
      <div
        className="neu-card animate-modal-in w-full max-w-sm p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#2B3A4A] text-[#F7F4EE]">
              <User className="h-5 w-5 text-[#E8A58F]" />
            </div>
            <div>
              <h2
                id="profile-modal-title"
                className="font-display text-xl font-semibold text-[#2B3A4A]"
              >
                Your Name
              </h2>
              <p className="text-xs text-[#665F54]">Used in greetings & smart alerts</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close name dialog"
            className="neu-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-[#5A6772]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <input
            type="text"
            maxLength={32}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="First name or nickname"
            className="neu-input w-full px-4 py-3 text-sm font-medium"
            autoFocus
          />
          <p className="text-[11px] text-[#7D7569]">
            Stored only inside your browser’s local storage.
          </p>
          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="neu-btn cursor-pointer px-4 py-2 text-xs font-semibold text-[#2B3A4A]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="neu-btn-navy cursor-pointer px-5 py-2 text-xs font-semibold"
            >
              Save Name
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
