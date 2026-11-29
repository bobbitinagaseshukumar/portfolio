import React, { useState } from 'react';
import { X, ShieldCheck, Database, CheckSquare, Square, RefreshCw, Sparkles } from 'lucide-react';
import type { BackupRecord } from '../../services/backupService';

interface CreateBackupModalProps {
  onClose: () => void;
  onSubmit: (payload: {
    title: string;
    backupType: 'full' | 'selective';
    categories: string[];
    autoVerify: boolean;
  }) => Promise<BackupRecord>;
}

const AVAILABLE_CATEGORIES = [
  { id: 'profile', label: 'Profile Information & Bios' },
  { id: 'education', label: 'Education Records & Marks' },
  { id: 'skills', label: 'Technical Skills Matrix' },
  { id: 'projects', label: 'Projects Showcase & Features' },
  { id: 'experience', label: 'Work Experience & History' },
  { id: 'achievements', label: 'Honors & Achievements' },
  { id: 'certifications', label: 'Certifications & Issuers' },
  { id: 'resume', label: 'Resume Versions & Details' },
  { id: 'documents', label: 'Uploaded Documents & Files' },
  { id: 'contact_config', label: 'Contact Settings & Endpoints' },
  { id: 'pages_sections', label: 'Pages & Dynamic Sections' },
  { id: 'navigation', label: 'Navigation Menus & Links' },
  { id: 'settings', label: 'Global Themes & Typography' },
  { id: 'media_metadata', label: 'Media Assets & Folders' },
];

export const CreateBackupModal: React.FC<CreateBackupModalProps> = ({ onClose, onSubmit }) => {
  const [backupType, setBackupType] = useState<'full' | 'selective'>('full');
  const [title, setTitle] = useState<string>('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    AVAILABLE_CATEGORIES.map((c) => c.id)
  );
  const [autoVerify, setAutoVerify] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const toggleCategory = (id: string) => {
    if (selectedCategories.includes(id)) {
      if (selectedCategories.length === 1) return; // keep at least 1
      setSelectedCategories(selectedCategories.filter((c) => c !== id));
    } else {
      setSelectedCategories([...selectedCategories, id]);
    }
  };

  const handleSelectAll = () => {
    setSelectedCategories(AVAILABLE_CATEGORIES.map((c) => c.id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const categoriesToBackup =
      backupType === 'full' ? AVAILABLE_CATEGORIES.map((c) => c.id) : selectedCategories;

    if (backupType === 'selective' && categoriesToBackup.length === 0) {
      setErrorMessage('Please select at least one data category for selective backup.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        backupType,
        categories: categoriesToBackup,
        autoVerify,
      });
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to generate backup.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-zinc-950 border border-zinc-800 rounded-2xl p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Database size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold font-mono text-white">Generate Website Backup</h3>
              <p className="text-xs font-mono text-zinc-400">Snapshot database records, configs & file references</p>
            </div>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300 p-1">
            <X size={18} />
          </button>
        </div>

        {errorMessage && (
          <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-xs font-mono text-rose-300">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Backup Title */}
          <div className="space-y-1.5 text-xs font-mono">
            <label className="text-zinc-300 font-medium">Backup Label / Title (Optional)</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Pre-Major Release Backup"
              className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500/50"
            />
          </div>

          {/* Backup Type Mode Selector */}
          <div className="space-y-1.5 text-xs font-mono">
            <label className="text-zinc-300 font-medium">Backup Scope Mode</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setBackupType('full')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  backupType === 'full'
                    ? 'bg-emerald-500/10 border-emerald-500/40 text-white'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                }`}
              >
                <div className="font-bold flex items-center gap-1.5 text-emerald-400">
                  <Database size={14} />
                  <span>Full Website</span>
                </div>
                <p className="text-[11px] text-zinc-400 mt-1">
                  All 14 categories, settings, pages, documents & schemas.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setBackupType('selective')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  backupType === 'selective'
                    ? 'bg-emerald-500/10 border-emerald-500/40 text-white'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                }`}
              >
                <div className="font-bold flex items-center gap-1.5 text-cyan-400">
                  <Sparkles size={14} />
                  <span>Selective Scope</span>
                </div>
                <p className="text-[11px] text-zinc-400 mt-1">
                  Choose specific sections (e.g. only projects or settings).
                </p>
              </button>
            </div>
          </div>

          {/* Selective Category Checkboxes */}
          {backupType === 'selective' && (
            <div className="space-y-2 p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-850">
              <div className="flex items-center justify-between text-xs font-mono pb-2 border-b border-zinc-800">
                <span className="text-zinc-300 font-bold">Select Categories:</span>
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className="text-emerald-400 hover:text-emerald-300 text-[11px] font-semibold"
                >
                  Select All
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-1">
                {AVAILABLE_CATEGORIES.map((cat) => {
                  const isChecked = selectedCategories.includes(cat.id);
                  return (
                    <button
                      type="button"
                      key={cat.id}
                      onClick={() => toggleCategory(cat.id)}
                      className={`flex items-center gap-2 p-2 rounded-lg text-left transition-all border ${
                        isChecked
                          ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-200'
                          : 'bg-zinc-900/40 border-zinc-800/60 text-zinc-400 hover:border-zinc-700'
                      }`}
                    >
                      {isChecked ? (
                        <CheckSquare size={14} className="text-emerald-400 shrink-0" />
                      ) : (
                        <Square size={14} className="text-zinc-600 shrink-0" />
                      )}
                      <span className="truncate text-[11px]">{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Verification Option */}
          <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between text-xs font-mono">
            <div className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-emerald-400" />
              <div>
                <p className="text-white font-medium">Automatic Integrity Verification</p>
                <p className="text-[11px] text-zinc-500">Computes SHA-256 checksum and tests relational records</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={autoVerify}
              onChange={(e) => setAutoVerify(e.target.checked)}
              className="accent-emerald-500 w-4 h-4 rounded cursor-pointer"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-xs font-mono text-zinc-300 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-mono font-bold flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw size={13} className="animate-spin" />
                  <span>Creating Backup...</span>
                </>
              ) : (
                <>
                  <Database size={13} />
                  <span>Start Backup</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateBackupModal;
