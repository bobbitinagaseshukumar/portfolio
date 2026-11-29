import React, { useState } from 'react';
import { X, Download, FileJson, FileSpreadsheet, Archive, ExternalLink, Shield } from 'lucide-react';
import { backupService } from '../../services/backupService';

interface ExportCenterModalProps {
  onClose: () => void;
}

export const ExportCenterModal: React.FC<ExportCenterModalProps> = ({ onClose }) => {
  const [format, setFormat] = useState<'json' | 'csv' | 'zip'>('json');
  const [category, setCategory] = useState<string>('all');
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const handleDownload = () => {
    setIsExporting(true);
    const url = backupService.getExportDownloadUrl(format, category);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `portfolio-export-${category}.${format}`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => {
      setIsExporting(false);
      onClose();
    }, 800);
  };

  const handleDownloadMigration = () => {
    const url = backupService.getMigrationPackageUrl();
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `portfolio-migration-package-${Date.now()}.zip`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-zinc-950 border border-zinc-800 rounded-2xl p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Download size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold font-mono text-white">Data Export & Migration Center</h3>
              <p className="text-xs font-mono text-zinc-400">Export portfolio records and portable bundles</p>
            </div>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300 p-1">
            <X size={18} />
          </button>
        </div>

        {/* Format Selection */}
        <div className="space-y-1.5 text-xs font-mono">
          <label className="text-zinc-300 font-medium">Export File Format</label>
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => setFormat('json')}
              className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
                format === 'json'
                  ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
              }`}
            >
              <FileJson size={20} className={format === 'json' ? 'text-emerald-400' : 'text-zinc-500'} />
              <span className="font-bold">JSON</span>
              <span className="text-[10px] text-zinc-500">Structured Data</span>
            </button>

            <button
              type="button"
              onClick={() => setFormat('csv')}
              className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
                format === 'csv'
                  ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-300'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
              }`}
            >
              <FileSpreadsheet size={20} className={format === 'csv' ? 'text-cyan-400' : 'text-zinc-500'} />
              <span className="font-bold">CSV</span>
              <span className="text-[10px] text-zinc-500">Tabular Sheets</span>
            </button>

            <button
              type="button"
              onClick={() => setFormat('zip')}
              className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
                format === 'zip'
                  ? 'bg-purple-500/10 border-purple-500/40 text-purple-300'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
              }`}
            >
              <Archive size={20} className={format === 'zip' ? 'text-purple-400' : 'text-zinc-500'} />
              <span className="font-bold">ZIP Archive</span>
              <span className="text-[10px] text-zinc-500">Full Archive</span>
            </button>
          </div>
        </div>

        {/* Category Scope Selection */}
        <div className="space-y-1.5 text-xs font-mono">
          <label className="text-zinc-300 font-medium">Export Scope Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-cyan-500/50"
          >
            <option value="all">Complete Portfolio (All Categories)</option>
            <option value="projects">Projects & Features</option>
            <option value="skills">Skills & Categories</option>
            <option value="education">Education & Marks</option>
            <option value="experience">Experience & Internships</option>
            <option value="certifications">Certifications & Licenses</option>
            <option value="achievements">Honors & Achievements</option>
            <option value="documents">Uploaded Documents</option>
            <option value="settings">Website Configuration & Themes</option>
          </select>
        </div>

        {/* Security / Privacy Banner */}
        <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-850 flex items-start gap-2.5 text-xs font-mono text-zinc-400">
          <Shield size={16} className="text-emerald-400 shrink-0 mt-0.5" />
          <p className="text-[11px] leading-relaxed">
            <span className="text-white font-bold">Credential Privacy Guarantee:</span> Passwords,
            OTPs, active session tokens, and cloud service keys are automatically redacted from every export.
          </p>
        </div>

        {/* Migration Package Callout */}
        <div className="p-3.5 rounded-xl bg-cyan-950/20 border border-cyan-500/30 flex items-center justify-between text-xs font-mono text-cyan-200">
          <div>
            <p className="font-bold text-cyan-400">Self-Contained Migration Package</p>
            <p className="text-[11px] text-zinc-400">Includes database dump, manifest, and instructions for new cloud hosting</p>
          </div>
          <button
            type="button"
            onClick={handleDownloadMigration}
            className="px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <ExternalLink size={12} />
            <span>Package</span>
          </button>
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
            type="button"
            disabled={isExporting}
            onClick={handleDownload}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-mono font-bold flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            <Download size={13} />
            <span>{isExporting ? 'Preparing File...' : 'Download Export'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExportCenterModal;
