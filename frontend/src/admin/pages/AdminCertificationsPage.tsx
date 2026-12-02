import React, { useState, useEffect, useMemo } from 'react';
import {
  Award,
  Plus,
  Search,
  Filter,
  Eye,
  Edit2,
  Trash2,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  Clock,
  RefreshCw,
  X,
  Save,
  Smartphone,
  Monitor,
  AlertTriangle,
  Star,
  ExternalLink,
  ShieldCheck,
  Crop,
  FileText,
  History,
  Download,
} from 'lucide-react';
import { certificationsService } from '../../services/certificationsService';
import type { CertificationRecord } from '../../services/certificationsService';
import TechIcon from '../../components/TechIcon';
import { UniversalUploadField } from '../components/UniversalUploadField';
import { InteractiveCropModal, type CropResult } from '../components/InteractiveCropModal';
import { PdfViewerModal } from '../components/PdfViewerModal';

const CERTIFICATION_CATEGORIES = [
  'Programming',
  'Web Development',
  'Full Stack Development',
  'AI and Machine Learning',
  'Data Science',
  'Cloud Computing',
  'Cybersecurity',
  'Database',
  'Software Engineering',
  'Workshops',
  'Technical Training',
  'Other',
];

export const AdminCertificationsPage: React.FC = () => {
  const [certifications, setCertifications] = useState<CertificationRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Modals state
  const [editingCert, setEditingCert] = useState<Partial<CertificationRecord> | null>(null);
  const [previewCert, setPreviewCert] = useState<CertificationRecord | null>(null);
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [deleteConfirmationId, setDeleteConfirmationId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Form input helper states
  const [skillInput, setSkillInput] = useState<string>('');
  const [projectInput, setProjectInput] = useState<string>('');
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [pdfPreviewTarget, setPdfPreviewTarget] = useState<{ title: string; url: string; id: string } | null>(null);

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await certificationsService.getAllCertificationsAdmin();
      setCertifications(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load certifications');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const triggerSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 3500);
  };

  // Metrics
  const metrics = useMemo(() => {
    const now = new Date();
    return {
      total: certifications.length,
      published: certifications.filter((c) => c.status === 'published' && !c.is_archived && c.is_visible).length,
      drafts: certifications.filter((c) => c.is_draft || c.status === 'draft').length,
      featured: certifications.filter((c) => c.is_featured).length,
      expired: certifications.filter((c) => !c.does_not_expire && c.expiration_date && new Date(c.expiration_date) < now).length,
    };
  }, [certifications]);

  // Filtered List
  const filteredCerts = useMemo(() => {
    return certifications.filter((c) => {
      const matchesSearch =
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.issuer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.description && c.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (c.credential_id && c.credential_id.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory =
        selectedCategory === 'all' ||
        c.category.toLowerCase() === selectedCategory.toLowerCase();

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'published' && c.status === 'published' && !c.is_archived) ||
        (statusFilter === 'draft' && (c.is_draft || c.status === 'draft')) ||
        (statusFilter === 'archived' && (c.is_archived || c.status === 'archived')) ||
        (statusFilter === 'featured' && c.is_featured);

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [certifications, searchQuery, selectedCategory, statusFilter]);

  // Reorder Handlers
  const handleMove = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= certifications.length) return;

    const newOrder = [...certifications];
    const [moved] = newOrder.splice(index, 1);
    newOrder.splice(targetIndex, 0, moved);

    setCertifications(newOrder);
    try {
      await certificationsService.reorderCertifications(newOrder.map((c) => c.id));
      triggerSuccess('Certification display order updated');
    } catch (err: any) {
      setError(err.message || 'Failed to update order');
      loadData();
    }
  };

  // Delete Certification
  const handleDelete = async (id: string) => {
    try {
      await certificationsService.deleteCertification(id);
      setCertifications((prev) => prev.filter((c) => c.id !== id));
      setDeleteConfirmationId(null);
      triggerSuccess('Certification deleted');
    } catch (err: any) {
      setError(err.message || 'Failed to delete certification');
    }
  };

  // Restore Defaults
  const handleRestoreDefaults = async () => {
    if (!window.confirm('Restore baseline certifications? Any custom records will be replaced.')) return;
    try {
      const restored = await certificationsService.restoreDefaults();
      setCertifications(restored);
      triggerSuccess('Baseline certifications restored');
    } catch (err: any) {
      setError(err.message || 'Failed to restore default certifications');
    }
  };

  // Open Create Modal
  const openCreateModal = () => {
    setEditingCert({
      title: '',
      issuer_name: '',
      issuer_logo_url: '',
      category: 'Software Engineering',
      credential_id: '',
      credential_url: '',
      certificate_image_url: '',
      certificate_pdf_url: '',
      issue_date: new Date().toISOString().split('T')[0],
      expiration_date: null,
      does_not_expire: true,
      description: '',
      related_skills: ['TypeScript', 'Problem Solving'],
      related_projects: [],
      related_education: [],
      related_experience: [],
      is_featured: false,
      is_visible: true,
      show_on_homepage: true,
      show_in_section: true,
      display_settings: {
        showOnHomepage: true,
        showInSection: true,
        showImage: true,
        showPdf: true,
        showVerification: true,
        showDate: true,
        showIssuer: true,
      },
      is_draft: false,
      is_archived: false,
      status: 'published',
    });
    setSkillInput('');
    setProjectInput('');
  };

  // Open Edit Modal
  const openEditModal = (cert: CertificationRecord) => {
    setEditingCert({ ...JSON.parse(JSON.stringify(cert)) });
    setSkillInput('');
    setProjectInput('');
  };

  // Save Certification
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCert || !editingCert.title || !editingCert.issuer_name) {
      setError('Title and issuing organization are required fields');
      return;
    }

    if (!editingCert.does_not_expire && editingCert.expiration_date && editingCert.issue_date) {
      if (new Date(editingCert.expiration_date) < new Date(editingCert.issue_date)) {
        setError('Expiration date cannot be earlier than issue date');
        return;
      }
    }

    setIsSaving(true);
    try {
      if (editingCert.id) {
        const updated = await certificationsService.updateCertification(editingCert.id, editingCert);
        setCertifications((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        triggerSuccess(`Updated "${updated.title}"`);
      } else {
        const created = await certificationsService.createCertification(editingCert);
        setCertifications((prev) => [...prev, created]);
        triggerSuccess(`Created "${created.title}"`);
      }
      setEditingCert(null);
    } catch (err: any) {
      setError(err.message || 'Failed to save certification');
    } finally {
      setIsSaving(false);
    }
  };

  // Array Helper Handlers
  const addSkill = () => {
    if (!skillInput.trim() || !editingCert) return;
    const current = editingCert.related_skills || [];
    if (!current.includes(skillInput.trim())) {
      setEditingCert({ ...editingCert, related_skills: [...current, skillInput.trim()] });
    }
    setSkillInput('');
  };

  const removeSkill = (sk: string) => {
    if (!editingCert) return;
    setEditingCert({
      ...editingCert,
      related_skills: (editingCert.related_skills || []).filter((s) => s !== sk),
    });
  };

  const addProject = () => {
    if (!projectInput.trim() || !editingCert) return;
    const current = editingCert.related_projects || [];
    if (!current.includes(projectInput.trim())) {
      setEditingCert({ ...editingCert, related_projects: [...current, projectInput.trim()] });
    }
    setProjectInput('');
  };

  const removeProject = (p: string) => {
    if (!editingCert) return;
    setEditingCert({
      ...editingCert,
      related_projects: (editingCert.related_projects || []).filter((proj) => proj !== p),
    });
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-600">
            <Award className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">Certifications & Credentials</h1>
            <p className="text-sm text-[#64748B] mt-1">
              Manage technical certifications, verified course credentials, certificate uploads & credential links.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleRestoreDefaults}
            className="px-3.5 py-2 rounded-lg bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] border border-[#CBD5E1] text-sm font-medium transition-colors flex items-center gap-2"
            title="Restore baseline certification records"
          >
            <RefreshCw className="w-4 h-4" />
            Restore Baseline
          </button>
          <button
            onClick={openCreateModal}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm transition-all shadow-lg shadow-emerald-600/20 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Certification
          </button>
        </div>
      </div>

      {/* Alert Messages */}
      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-600 text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-rose-600 hover:text-[#0F172A]">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {successMessage && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-600 text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage(null)} className="text-emerald-600 hover:text-[#0F172A]">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-col justify-between">
          <span className="text-xs font-medium text-[#64748B] uppercase tracking-wider">Total Certifications</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-[#0F172A]">{metrics.total}</span>
            <Award className="w-5 h-5 text-[#64748B]" />
          </div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-col justify-between">
          <span className="text-xs font-medium text-emerald-600 uppercase tracking-wider">Published</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-emerald-600">{metrics.published}</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-500/60" />
          </div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-col justify-between">
          <span className="text-xs font-medium text-violet-600 uppercase tracking-wider">Featured</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-violet-600">{metrics.featured}</span>
            <Star className="w-5 h-5 text-purple-500/60" />
          </div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-col justify-between">
          <span className="text-xs font-medium text-amber-600 uppercase tracking-wider">Drafts</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-amber-600">{metrics.drafts}</span>
            <Clock className="w-5 h-5 text-amber-500/60" />
          </div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-col justify-between col-span-2 sm:col-span-1">
          <span className="text-xs font-medium text-rose-600 uppercase tracking-wider">Expired</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-rose-600">{metrics.expired}</span>
            <AlertTriangle className="w-5 h-5 text-rose-500/60" />
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            placeholder="Search title, issuer, credential ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg pl-10 pr-4 py-2 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-emerald-500/50"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Category Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#64748B]" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#334155] focus:outline-none focus:border-emerald-500/50"
            >
              <option value="all">All Categories</option>
              {CERTIFICATION_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Status Tabs */}
          <div className="flex items-center bg-[#F8FAFC] p-1 rounded-lg border border-[#E2E8F0] text-xs">
            {['all', 'published', 'featured', 'draft', 'archived'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-md capitalize font-medium transition-colors ${
                  statusFilter === st ? 'bg-emerald-600 text-white' : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Certification Cards List */}
      {isLoading ? (
        <div className="py-20 text-center text-[#64748B] flex flex-col items-center justify-center gap-3">
          <RefreshCw className="w-8 h-8 animate-spin text-emerald-500" />
          <span>Loading certifications...</span>
        </div>
      ) : filteredCerts.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-[#E2E8F0] rounded-xl p-8 bg-white">
          <Award className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-[#334155]">No certifications found</h3>
          <p className="text-sm text-[#64748B] mt-1">Add your academic certificates, technical credentials, or workshops.</p>
          <button
            onClick={openCreateModal}
            className="mt-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium rounded-lg inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add Certification
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCerts.map((cert, index) => (
            <div
              key={cert.id}
              className={`bg-white border rounded-xl p-5 transition-all flex flex-col justify-between ${
                cert.is_featured
                  ? 'border-purple-500/30 shadow-lg shadow-purple-950/20'
                  : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
              } ${cert.is_draft ? 'opacity-85' : ''}`}
            >
              <div>
                {/* Top Row: Category + Badges */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 text-xs rounded-full font-semibold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                      {cert.category}
                    </span>
                    {cert.is_featured && (
                      <span className="px-2 py-0.5 text-[11px] rounded-full font-semibold bg-purple-500/20 text-violet-600 flex items-center gap-1">
                        <Star className="w-3 h-3 fill-current" /> Featured
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {cert.is_draft ? (
                      <span className="px-2 py-0.5 text-[11px] rounded-full font-semibold bg-amber-500/10 text-amber-600 border border-amber-500/20">
                        Draft
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 text-[11px] rounded-full font-semibold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                        Published
                      </span>
                    )}
                  </div>
                </div>

                {/* Issuer & Title */}
                <div className="flex items-start gap-3.5 mb-3">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center flex-shrink-0 mt-0.5">
                    {cert.issuer_logo_url ? (
                      <img src={cert.issuer_logo_url} alt={cert.issuer_name} className="w-full h-full object-cover" />
                    ) : (
                      <ShieldCheck className="w-6 h-6 text-emerald-600" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-[#0F172A] tracking-tight leading-snug">{cert.title}</h3>
                    <p className="text-xs text-emerald-600/90 font-medium mt-0.5">{cert.issuer_name}</p>
                    <p className="text-[11px] text-[#64748B] font-mono mt-0.5">
                      Issued: {cert.issue_date} {cert.does_not_expire ? '• No Expiration' : (cert.expiration_date ? `• Expires: ${cert.expiration_date}` : '')}
                    </p>
                  </div>
                </div>

                {cert.description && (
                  <p className="text-xs text-[#334155] leading-relaxed line-clamp-2 mb-3">{cert.description}</p>
                )}

                {/* Credential ID if present */}
                {cert.credential_id && (
                  <div className="mb-3 text-[11px] text-[#64748B] font-mono flex items-center gap-1.5">
                    <span className="text-[#64748B]">Credential ID:</span>
                    <span className="text-[#334155] select-all">{cert.credential_id}</span>
                  </div>
                )}

                {/* Skills tags */}
                {cert.related_skills && cert.related_skills.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-4">
                    {cert.related_skills.slice(0, 4).map((sk) => (
                      <span
                        key={sk}
                        className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] rounded bg-[#F8FAFC] border border-[#E2E8F0] text-[#334155]"
                      >
                        <TechIcon name={sk} className="w-2.5 h-2.5 text-emerald-600" />
                        {sk}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-3 mt-2">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleMove(index, 'up')}
                    disabled={index === 0}
                    className="p-1.5 text-[#64748B] hover:text-[#0F172A] disabled:opacity-30 rounded bg-[#F8FAFC]"
                    title="Move up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleMove(index, 'down')}
                    disabled={index === certifications.length - 1}
                    className="p-1.5 text-[#64748B] hover:text-[#0F172A] disabled:opacity-30 rounded bg-[#F8FAFC]"
                    title="Move down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPreviewCert(cert)}
                    className="p-1.5 text-[#64748B] hover:text-white bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg transition-colors"
                    title="Live card preview"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => openEditModal(cert)}
                    className="p-1.5 text-[#64748B] hover:text-emerald-600 bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg transition-colors"
                    title="Edit certification"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeleteConfirmationId(cert.id)}
                    className="p-1.5 text-[#64748B] hover:text-rose-600 bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg transition-colors"
                    title="Delete certification"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmationId && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-600">
              <AlertTriangle className="w-6 h-6 flex-shrink-0" />
              <h3 className="text-lg font-bold text-[#0F172A]">Delete Certification</h3>
            </div>
            <p className="text-sm text-[#334155]">
              Are you sure you want to permanently delete this certification record? Related skill associations will remain safe.
            </p>
            <div className="flex items-center justify-end gap-3 pt-3">
              <button
                onClick={() => setDeleteConfirmationId(null)}
                className="px-4 py-2 text-sm text-[#64748B] hover:text-white rounded-lg bg-[#F1F5F9] hover:bg-[#E2E8F0]"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmationId)}
                className="px-4 py-2 text-sm text-white rounded-lg bg-rose-600 hover:bg-rose-500 font-medium"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Multi-Device Live Preview Modal */}
      {previewCert && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-md flex flex-col p-4 sm:p-6 overflow-hidden">
          <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-[#0F172A]">Certificate Preview:</span>
              <span className="text-sm text-emerald-600 font-medium">{previewCert.title}</span>
              {previewCert.is_draft && (
                <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-600 border border-amber-500/30">
                  Draft Mode
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 bg-white border border-[#E2E8F0] p-1 rounded-lg">
              <button
                onClick={() => setPreviewViewport('desktop')}
                className={`p-1.5 rounded ${previewViewport === 'desktop' ? 'bg-emerald-600 text-white' : 'text-[#64748B]'}`}
                title="Desktop View"
              >
                <Monitor className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPreviewViewport('mobile')}
                className={`p-1.5 rounded ${previewViewport === 'mobile' ? 'bg-emerald-600 text-white' : 'text-[#64748B]'}`}
                title="Mobile View"
              >
                <Smartphone className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => setPreviewCert(null)}
              className="p-1.5 text-[#64748B] hover:text-[#0F172A] rounded-lg bg-[#F1F5F9]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-auto flex items-center justify-center p-4">
            <div
              className={`bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl shadow-2xl p-6 transition-all duration-300 ${
                previewViewport === 'desktop' ? 'w-[550px]' : 'w-[360px]'
              }`}
            >
              <div className="flex items-start gap-4 mb-4">
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-white border border-[#E2E8F0] flex items-center justify-center flex-shrink-0">
                  {previewCert.issuer_logo_url ? (
                    <img src={previewCert.issuer_logo_url} alt={previewCert.issuer_name} className="w-full h-full object-cover" />
                  ) : (
                    <Award className="w-7 h-7 text-emerald-600" />
                  )}
                </div>
                <div>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                    {previewCert.category}
                  </span>
                  <h3 className="text-lg font-bold text-[#0F172A] mt-1.5">{previewCert.title}</h3>
                  <p className="text-xs text-emerald-600 font-medium">{previewCert.issuer_name}</p>
                </div>
              </div>

              {previewCert.certificate_image_url && (
                <div className="w-full h-44 rounded-xl overflow-hidden mb-4 bg-white border border-[#E2E8F0]">
                  <img src={previewCert.certificate_image_url} alt={previewCert.title} className="w-full h-full object-cover" />
                </div>
              )}

              {previewCert.description && (
                <p className="text-xs text-[#334155] leading-relaxed mb-4">{previewCert.description}</p>
              )}

              <div className="space-y-1.5 text-xs text-[#64748B] font-mono mb-4">
                <div>Issued: {previewCert.issue_date}</div>
                <div>Validity: {previewCert.does_not_expire ? 'Does not expire' : (previewCert.expiration_date || 'N/A')}</div>
                {previewCert.credential_id && <div>Credential ID: {previewCert.credential_id}</div>}
              </div>

              {previewCert.credential_url && (
                <a
                  href={previewCert.credential_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-600/20 transition-all"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Verify Credential
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit / Create Drawer Modal */}
      {editingCert && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex justify-end">
          <div className="bg-white border-l border-[#E2E8F0] w-full max-w-2xl h-full flex flex-col shadow-2xl">
            {/* Drawer Header */}
            <div className="p-5 border-b border-[#E2E8F0] flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#0F172A]">
                  {editingCert.id ? 'Edit Certification' : 'Add New Certification'}
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Record official credential ID, verification URL, certificate image, and dates.
                </p>
              </div>
              <button
                onClick={() => setEditingCert(null)}
                className="p-1.5 text-[#64748B] hover:text-[#0F172A] rounded-lg bg-[#F1F5F9]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Form Body */}
            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* 1. Identification */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 border-b border-[#E2E8F0] pb-1">
                  1. Title & Issuing Organization
                </h3>
                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1">
                    Certification Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingCert.title || ''}
                    onChange={(e) => setEditingCert({ ...editingCert, title: e.target.value })}
                    placeholder="e.g. Modern Web Development & React Architecture"
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">
                      Issuing Organization <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={editingCert.issuer_name || ''}
                      onChange={(e) => setEditingCert({ ...editingCert, issuer_name: e.target.value })}
                      placeholder="e.g. Academic Specialization / AWS / Coursera"
                      className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <UniversalUploadField
                      label="Issuer Logo"
                      helperText="Square emblem or organization icon (1:1)"
                      type="image"
                      aspectRatio="1:1"
                      circularPreview={true}
                      sectionContext="Certifications"
                      value={editingCert.issuer_logo_url || ''}
                      onChange={(url) => setEditingCert({ ...editingCert, issuer_logo_url: url })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1">Category</label>
                  <select
                    value={editingCert.category || 'Software Engineering'}
                    onChange={(e) => setEditingCert({ ...editingCert, category: e.target.value })}
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                  >
                    {CERTIFICATION_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 2. Verification & Dates */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 border-b border-[#E2E8F0] pb-1">
                  2. Credential Verification & Validity
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">Credential ID (Optional)</label>
                    <input
                      type="text"
                      value={editingCert.credential_id || ''}
                      onChange={(e) => setEditingCert({ ...editingCert, credential_id: e.target.value })}
                      placeholder="e.g. VLITS-CSM-REACT-2024"
                      className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">Verification URL (Optional)</label>
                    <input
                      type="url"
                      value={editingCert.credential_url || ''}
                      onChange={(e) => setEditingCert({ ...editingCert, credential_url: e.target.value })}
                      placeholder="https://..."
                      className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">Issue Date</label>
                    <input
                      type="date"
                      value={editingCert.issue_date || ''}
                      onChange={(e) => setEditingCert({ ...editingCert, issue_date: e.target.value })}
                      className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">Expiration Date</label>
                    <input
                      type="date"
                      disabled={Boolean(editingCert.does_not_expire)}
                      value={editingCert.expiration_date || ''}
                      onChange={(e) => setEditingCert({ ...editingCert, expiration_date: e.target.value })}
                      className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500 disabled:opacity-40"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-6 pt-1">
                  <label className="flex items-center gap-2 cursor-pointer text-sm text-[#334155]">
                    <input
                      type="checkbox"
                      checked={Boolean(editingCert.does_not_expire)}
                      onChange={(e) =>
                        setEditingCert({
                          ...editingCert,
                          does_not_expire: e.target.checked,
                          expiration_date: e.target.checked ? null : editingCert.expiration_date,
                        })
                      }
                      className="rounded bg-[#F8FAFC] border-[#E2E8F0] text-emerald-600 focus:ring-0 w-4 h-4"
                    />
                    <span>This credential does not expire</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-sm text-[#334155]">
                    <input
                      type="checkbox"
                      checked={Boolean(editingCert.is_featured)}
                      onChange={(e) => setEditingCert({ ...editingCert, is_featured: e.target.checked })}
                      className="rounded bg-[#F8FAFC] border-[#E2E8F0] text-emerald-600 focus:ring-0 w-4 h-4"
                    />
                    <span>Featured in Showcase</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-sm text-[#334155]">
                    <input
                      type="checkbox"
                      checked={editingCert.is_visible !== false}
                      onChange={(e) => setEditingCert({ ...editingCert, is_visible: e.target.checked })}
                      className="rounded bg-[#F8FAFC] border-[#E2E8F0] text-emerald-600 focus:ring-0 w-4 h-4"
                    />
                    <span>Publicly Visible</span>
                  </label>
                </div>
              </div>

              {/* 3. Media & Description */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 border-b border-[#E2E8F0] pb-1">
                  3. Certificate File &amp; Narrative
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <UniversalUploadField
                      label="Certificate Image"
                      helperText="Certificate preview image (supports 1:1, 4:3, A4, Free crop)"
                      type="image"
                      aspectRatio="4:3"
                      allowPresets={['free', '1:1', '4:3', 'a4-landscape', 'original']}
                      sectionContext="Certifications"
                      value={editingCert.certificate_image_url || ''}
                      onChange={(url) =>
                        setEditingCert({
                          ...editingCert,
                          certificate_image_url: url,
                          original_image_url: editingCert.original_image_url || url,
                        })
                      }
                    />
                    {(editingCert.certificate_image_url || editingCert.original_image_url) && (
                      <button
                        type="button"
                        onClick={() => setCropModalOpen(true)}
                        className="w-full py-1.5 px-3 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Crop className="w-3.5 h-3.5" />
                        <span>Re-edit Crop / Rotate from Original</span>
                      </button>
                    )}
                  </div>
                  <div className="space-y-2">
                    <UniversalUploadField
                      label="Certificate PDF / Document"
                      helperText="Official PDF credential document"
                      type="certificate"
                      sectionContext="Certifications"
                      value={editingCert.certificate_pdf_url || ''}
                      onChange={(url) => setEditingCert({ ...editingCert, certificate_pdf_url: url })}
                    />
                    {editingCert.certificate_pdf_url && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setPdfPreviewTarget({
                              id: editingCert.id || 'preview',
                              title: editingCert.title || 'Certificate PDF',
                              url: editingCert.certificate_pdf_url || '',
                            })
                          }
                          className="flex-1 py-1.5 px-2.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Preview PDF</span>
                        </button>
                        <a
                          href={editingCert.certificate_pdf_url}
                          download
                          target="_blank"
                          rel="noreferrer"
                          className="py-1.5 px-2.5 rounded-lg bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#334155] text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}
                    {editingCert.pdf_versions && editingCert.pdf_versions.length > 0 && (
                      <div className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                        <div className="text-[10px] font-mono font-bold text-[#64748B] flex items-center gap-1 uppercase">
                          <History className="w-3 h-3" /> PDF Version History ({editingCert.pdf_versions.length})
                        </div>
                        {editingCert.pdf_versions.slice(0, 3).map((ver) => (
                          <div key={ver.version} className="flex items-center justify-between text-[11px] font-mono text-[#334155]">
                            <span>v{ver.version} • {new Date(ver.uploadedAt).toLocaleDateString()}</span>
                            <button
                              type="button"
                              onClick={() => setEditingCert({ ...editingCert, certificate_pdf_url: ver.url })}
                              className="text-indigo-600 hover:underline font-semibold"
                            >
                              Use
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1">Description / Focus Areas</label>
                  <textarea
                    rows={3}
                    value={editingCert.description || ''}
                    onChange={(e) => setEditingCert({ ...editingCert, description: e.target.value })}
                    placeholder="Key concepts, syllabus coverage, or practical exam tasks..."
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* 5. Display & Visibility Controls */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 border-b border-[#E2E8F0] pb-1">
                  5. Public Display &amp; Visibility Controls
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    { key: 'showOnHomepage', label: 'Show on Homepage Showcase', topKey: 'show_on_homepage' as const },
                    { key: 'showInSection', label: 'Show in Certificates Page', topKey: 'show_in_section' as const },
                    { key: 'showImage', label: 'Show Certificate Image' },
                    { key: 'showPdf', label: 'Show PDF Download / Preview' },
                    { key: 'showVerification', label: 'Show Verification Link & ID' },
                    { key: 'showDate', label: 'Show Issue Date' },
                    { key: 'showIssuer', label: 'Show Issuer Logo & Name' },
                  ].map((item) => {
                    const ds = editingCert.display_settings || {
                      showOnHomepage: editingCert.show_on_homepage !== false,
                      showInSection: editingCert.show_in_section !== false,
                      showImage: true,
                      showPdf: true,
                      showVerification: true,
                      showDate: true,
                      showIssuer: true,
                    };
                    const checked = (ds as any)[item.key] !== false;
                    return (
                      <label key={item.key} className="flex items-center justify-between p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-medium text-[#334155] cursor-pointer">
                        <span>{item.label}</span>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const val = e.target.checked;
                            const nextDs = { ...ds, [item.key]: val };
                            setEditingCert({
                              ...editingCert,
                              ...(item.topKey ? { [item.topKey]: val } : {}),
                              display_settings: nextDs as any,
                            });
                          }}
                          className="w-4 h-4 rounded text-emerald-600"
                        />
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* 4. Related Skills & Projects */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 border-b border-[#E2E8F0] pb-1">
                  4. Associated Skills & Projects
                </h3>
                <div>
                  <label className="block text-xs font-medium text-[#64748B] mb-1">Associated Skills</label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addSkill();
                        }
                      }}
                      placeholder="e.g. Python, SQL"
                      className="flex-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-1.5 text-xs text-[#0F172A]"
                    />
                    <button type="button" onClick={addSkill} className="px-3 py-1.5 bg-[#F1F5F9] text-[#0F172A] text-xs rounded-lg">
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 p-2 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] min-h-10">
                    {(editingCert.related_skills || []).map((sk) => (
                      <span key={sk} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white border border-[#E2E8F0] text-[#0F172A] text-xs">
                        <TechIcon name={sk} className="w-3 h-3 text-emerald-600" />
                        {sk}
                        <button type="button" onClick={() => removeSkill(sk)} className="text-[#64748B] hover:text-rose-600 ml-1">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#64748B] mb-1">Linked Projects</label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={projectInput}
                      onChange={(e) => setProjectInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addProject();
                        }
                      }}
                      placeholder="e.g. Neural Decision Engine"
                      className="flex-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-1.5 text-xs text-[#0F172A]"
                    />
                    <button type="button" onClick={addProject} className="px-3 py-1.5 bg-[#F1F5F9] text-[#0F172A] text-xs rounded-lg">
                      Link
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 p-2 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] min-h-10">
                    {(editingCert.related_projects || []).map((p) => (
                      <span key={p} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white border border-[#E2E8F0] text-[#0F172A] text-xs">
                        {p}
                        <button type="button" onClick={() => removeProject(p)} className="text-[#64748B] hover:text-rose-600 ml-1">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Drawer Footer Actions */}
              <div className="sticky bottom-0 bg-white border-t border-[#E2E8F0] pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingCert(null)}
                  className="px-4 py-2 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#334155] text-sm font-medium rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-medium rounded-lg inline-flex items-center gap-2 shadow-lg shadow-emerald-600/20"
                >
                  <Save className="w-4 h-4" />
                  {isSaving ? 'Saving...' : 'Save Certification'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingCert && cropModalOpen && (editingCert.original_image_url || editingCert.certificate_image_url) && (
        <InteractiveCropModal
          isOpen={cropModalOpen}
          onClose={() => setCropModalOpen(false)}
          imageUrl={editingCert.original_image_url || editingCert.certificate_image_url || ''}
          initialPreset="4:3"
          allowPresets={['free', '1:1', '4:3', 'a4-landscape', 'original']}
          title="Crop Certificate Image"
          sectionContext="Certifications"
          onCropComplete={(res: CropResult) => {
            setEditingCert({
              ...editingCert,
              original_image_url: editingCert.original_image_url || editingCert.certificate_image_url,
              certificate_image_url: res.dataUrl,
            });
            setCropModalOpen(false);
          }}
        />
      )}

      {pdfPreviewTarget && (
        <PdfViewerModal
          isOpen={true}
          onClose={() => setPdfPreviewTarget(null)}
          documentId={pdfPreviewTarget.id}
          title={pdfPreviewTarget.title}
          fileUrl={pdfPreviewTarget.url}
        />
      )}
    </div>
  );
};

export default AdminCertificationsPage;
