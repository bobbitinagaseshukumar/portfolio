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
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-white border border-[#CBD5E1] rounded-2xl p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto text-[#0F172A]">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
              <Database size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">Generate Website Backup</h3>
              <p className="text-xs text-[#64748B]">Snapshot database records, configs &amp; file references</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close backup modal"
            className="text-[#64748B] hover:text-[#0F172A] p-1.5 rounded-lg hover:bg-[#F1F5F9] transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {errorMessage && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5 text-xs">
            <label className="text-[#0F172A] font-bold block">Backup Label / Title (Optional)</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Pre-Major Release Backup"
              className="w-full px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-1.5 text-xs">
            <label className="text-[#0F172A] font-bold block">Backup Scope Mode</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setBackupType('full')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  backupType === 'full'
                    ? 'bg-indigo-50 border-indigo-400 text-[#0F172A]'
                    : 'bg-white border-[#CBD5E1] text-[#64748B] hover:border-indigo-300'
                }`}
              >
                <div className="font-bold flex items-center gap-1.5 text-indigo-700">
                  <Database size={14} />
                  <span>Full Website</span>
                </div>
                <p className="text-[11px] text-[#475569] mt-1">
                  All 14 categories, settings, pages, documents &amp; schemas.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setBackupType('selective')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  backupType === 'selective'
                    ? 'bg-sky-50 border-sky-400 text-[#0F172A]'
                    : 'bg-white border-[#CBD5E1] text-[#64748B] hover:border-sky-300'
                }`}
              >
                <div className="font-bold flex items-center gap-1.5 text-sky-700">
                  <Sparkles size={14} />
                  <span>Selective Scope</span>
                </div>
                <p className="text-[11px] text-[#475569] mt-1">
                  Choose specific sections (e.g. only projects or settings).
                </p>
              </button>
            </div>
          </div>

          {backupType === 'selective' && (
            <div className="space-y-2 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="flex items-center justify-between text-xs pb-2 border-b border-[#E2E8F0]">
                <span className="text-[#0F172A] font-bold">Select Categories:</span>
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className="text-indigo-600 hover:text-indigo-700 text-[11px] font-bold cursor-pointer"
                >
                  Select All
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                {AVAILABLE_CATEGORIES.map((cat) => {
                  const isChecked = selectedCategories.includes(cat.id);
                  return (
                    <button
                      type="button"
                      key={cat.id}
                      onClick={() => toggleCategory(cat.id)}
                      className={`flex items-center gap-2 p-2 rounded-lg text-left transition-all border cursor-pointer ${
                        isChecked
                          ? 'bg-indigo-50 border-indigo-300 text-indigo-950 font-medium'
                          : 'bg-white border-[#E2E8F0] text-[#475569] hover:border-indigo-200'
                      }`}
                    >
                      {isChecked ? (
                        <CheckSquare size={14} className="text-indigo-600 shrink-0" />
                      ) : (
                        <Square size={14} className="text-[#94A3B8] shrink-0" />
                      )}
                      <span className="truncate text-[11px]">{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between text-xs">
            <div className="flex items-center gap-2.5">
              <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
              <div>
                <p className="text-[#0F172A] font-bold">Automatic Integrity Verification</p>
                <p className="text-[11px] text-[#64748B]">Computes SHA-256 checksum and tests relational records</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={autoVerify}
              onChange={(e) => setAutoVerify(e.target.checked)}
              className="accent-indigo-600 w-4 h-4 rounded cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-xs font-semibold text-[#334155] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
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
