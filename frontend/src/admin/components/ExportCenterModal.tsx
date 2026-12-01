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
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isExporting) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-white border border-[#CBD5E1] rounded-2xl p-6 space-y-5 shadow-2xl text-[#0F172A]">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600">
              <Download size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">Data Export &amp; Migration Center</h3>
              <p className="text-xs text-[#64748B]">Export portfolio records and portable bundles</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close export modal"
            className="text-[#64748B] hover:text-[#0F172A] p-1.5 rounded-lg hover:bg-[#F1F5F9] cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-1.5 text-xs">
          <label className="text-[#0F172A] font-bold block">Export File Format</label>
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => setFormat('json')}
              className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                format === 'json'
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                  : 'bg-white border-[#CBD5E1] text-[#475569] hover:border-indigo-300'
              }`}
            >
              <FileJson size={20} className={format === 'json' ? 'text-emerald-600' : 'text-[#94A3B8]'} />
              <span className="font-bold">JSON</span>
              <span className="text-[10px] text-[#64748B]">Structured Data</span>
            </button>

            <button
              type="button"
              onClick={() => setFormat('csv')}
              className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                format === 'csv'
                  ? 'bg-sky-50 border-sky-400 text-sky-800'
                  : 'bg-white border-[#CBD5E1] text-[#475569] hover:border-indigo-300'
              }`}
            >
              <FileSpreadsheet size={20} className={format === 'csv' ? 'text-sky-600' : 'text-[#94A3B8]'} />
              <span className="font-bold">CSV</span>
              <span className="text-[10px] text-[#64748B]">Tabular Sheets</span>
            </button>

            <button
              type="button"
              onClick={() => setFormat('zip')}
              className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                format === 'zip'
                  ? 'bg-violet-50 border-violet-400 text-violet-800'
                  : 'bg-white border-[#CBD5E1] text-[#475569] hover:border-indigo-300'
              }`}
            >
              <Archive size={20} className={format === 'zip' ? 'text-violet-600' : 'text-[#94A3B8]'} />
              <span className="font-bold">ZIP Archive</span>
              <span className="text-[10px] text-[#64748B]">Full Archive</span>
            </button>
          </div>
        </div>

        <div className="space-y-1.5 text-xs">
          <label className="text-[#0F172A] font-bold block">Export Scope Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] focus:outline-none focus:border-indigo-500"
          >
            <option value="all">Complete Portfolio (All Categories)</option>
            <option value="projects">Projects &amp; Features</option>
            <option value="skills">Skills &amp; Categories</option>
            <option value="education">Education &amp; Marks</option>
            <option value="experience">Experience &amp; Internships</option>
            <option value="certifications">Certifications &amp; Licenses</option>
            <option value="achievements">Honors &amp; Achievements</option>
            <option value="documents">Uploaded Documents</option>
            <option value="settings">Website Configuration &amp; Themes</option>
          </select>
        </div>

        <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-start gap-2.5 text-xs text-[#475569]">
          <Shield size={16} className="text-emerald-600 shrink-0 mt-0.5" />
          <p className="text-[11px] leading-relaxed">
            <span className="text-[#0F172A] font-bold">Credential Privacy Guarantee:</span> Passwords,
            OTPs, active session tokens, and cloud service keys are automatically redacted from every export.
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-between gap-3 text-xs text-sky-900">
          <div>
            <p className="font-bold text-sky-800">Self-Contained Migration Package</p>
            <p className="text-[11px] text-sky-700">Includes database dump, manifest, and instructions for hosting</p>
          </div>
          <button
            type="button"
            onClick={handleDownloadMigration}
            className="px-3 py-1.5 rounded-xl bg-white hover:bg-sky-100 border border-sky-300 text-sky-700 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <ExternalLink size={12} />
            <span>Package</span>
          </button>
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
            type="button"
            disabled={isExporting}
            onClick={handleDownload}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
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
