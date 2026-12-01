import React, { useState, useEffect, useRef } from 'react';
import {
  GraduationCap,
  Plus,
  Eye,
  Trash2,
  Edit3,
  Archive,
  ArrowUp,
  ArrowDown,
  Upload,
  Calendar,
  Award,
  BookOpen,
  Building,
  RotateCcw,
  Check,
  X,
  FileText,
  Search,
  Lock,
  Globe,
  Sparkles,
  Monitor,
  Smartphone,
} from 'lucide-react';
import {
  educationService,
  type EducationRecord,
  type EducationAchievement,
  type EducationDocument,
} from '../../services/educationService';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { UniversalUploadField } from '../components/UniversalUploadField';
import { ErrorState } from '../components/ErrorState';
import { useToast } from '../components/Toast';
import { ConfirmModal } from '../components/ConfirmModal';

type FilterTab = 'all' | 'published' | 'draft' | 'archived';

export const AdminEducationPage: React.FC = () => {
  const { showToast } = useToast();

  const [records, setRecords] = useState<EducationRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filtering
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');

  // Add / Edit Modal Drawer State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingRecord, setEditingRecord] = useState<EducationRecord | null>(null);
  const [modalTab, setModalTab] = useState<
    'basic' | 'institution' | 'results' | 'dates' | 'subjects' | 'achievements' | 'documents' | 'publishing'
  >('basic');

  // Achievement sub-form within modal
  const [newAchTitle, setNewAchTitle] = useState<string>('');
  const [newAchCategory, setNewAchCategory] = useState<string>('Academic Distinction');
  const [newAchDesc, setNewAchDesc] = useState<string>('');
  const [newAchDate, setNewAchDate] = useState<string>('');

  // Document sub-form within modal
  const [newDocTitle, setNewDocTitle] = useState<string>('');
  const [newDocPrivate, setNewDocPrivate] = useState<boolean>(true);
  const [uploadingDoc, setUploadingDoc] = useState<boolean>(false);

  // Subject tag input within modal
  const [newSubjectInput, setNewSubjectInput] = useState<string>('');

  // Live Preview Modal State
  const [previewOpen, setPreviewOpen] = useState<boolean>(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [previewRecord, setPreviewRecord] = useState<EducationRecord | null>(null);

  // Confirmation Modals
  const [deleteModalOpen, setDeleteModalOpen] = useState<boolean>(false);
  const [recordToDelete, setRecordToDelete] = useState<EducationRecord | null>(null);
  const [restoreModalOpen, setRestoreModalOpen] = useState<boolean>(false);

  // File Upload input refs
  const docFileInputRef = useRef<HTMLInputElement | null>(null);

  // Load all admin education records
  const loadEducationRecords = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await educationService.getAdminEducation();
      setRecords(data);
    } catch (err: any) {
      setError(err.message || 'Unable to retrieve education records.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadEducationRecords();
  }, []);

  // Filter records
  const filteredRecords = records.filter((r) => {
    const matchesSearch =
      r.degree.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.institution.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.fieldOfStudy.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (activeFilter === 'published') return r.isPublished && !r.isArchived;
    if (activeFilter === 'draft') return r.isDraft && !r.isArchived;
    if (activeFilter === 'archived') return r.isArchived;
    return true;
  });

  // Reordering handlers
  const handleMoveOrder = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= records.length) return;

    const newRecords = [...records];
    const [moved] = newRecords.splice(index, 1);
    newRecords.splice(targetIndex, 0, moved);

    // Update display orders
    const updatedOrderList = newRecords.map((rec, idx) => ({
      id: rec.id,
      displayOrder: idx + 1,
    }));

    // Optimistic state
    setRecords(newRecords.map((rec, idx) => ({ ...rec, displayOrder: idx + 1 })));

    try {
      await educationService.reorderEducation(updatedOrderList);
      showToast('Display sequence updated.', 'info');
    } catch (err: any) {
      showToast(err.message || 'Failed to persist order.', 'error');
      loadEducationRecords();
    }
  };

  // Open Add Modal
  const handleOpenAddModal = () => {
    const newTemplate: EducationRecord = {
      id: '',
      institution: '',
      institutionLogoUrl: '',
      degree: '',
      fieldOfStudy: '',
      educationLevel: 'undergraduate',
      startDate: new Date().toISOString().split('T')[0],
      endDate: '',
      isCurrent: true,
      gradeScore: '',
      gradingSystem: 'CGPA',
      location: '',
      description: '',
      relevantSubjects: [],
      displayOrder: records.length + 1,
      isVisible: true,
      isPublished: false,
      isDraft: true,
      isArchived: false,
      achievements: [],
      documents: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setEditingRecord(newTemplate);
    setModalTab('basic');
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (rec: EducationRecord) => {
    setEditingRecord(JSON.parse(JSON.stringify(rec)));
    setModalTab('basic');
    setIsModalOpen(true);
  };

  // Save Add/Edit Record
  const handleSaveRecord = async () => {
    if (!editingRecord) return;

    if (!editingRecord.institution.trim()) {
      showToast('Institution name is required.', 'error');
      setModalTab('institution');
      return;
    }
    if (!editingRecord.degree.trim()) {
      showToast('Degree is required.', 'error');
      setModalTab('basic');
      return;
    }
    if (!editingRecord.fieldOfStudy.trim()) {
      showToast('Branch / Field of study is required.', 'error');
      setModalTab('basic');
      return;
    }

    try {
      if (editingRecord.id) {
        // Update existing
        const updated = await educationService.updateEducation(editingRecord.id, editingRecord);
        setRecords((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
        showToast(`Education record '${updated.degree}' updated successfully.`, 'success');
      } else {
        // Create new
        const created = await educationService.createEducation(editingRecord);
        setRecords((prev) => [...prev, created]);
        showToast(`New education record '${created.degree}' created.`, 'success');
      }
      setIsModalOpen(false);
      setEditingRecord(null);
    } catch (err: any) {
      showToast(err.message || 'Failed to save record.', 'error');
    }
  };

  // Delete Record
  const handleConfirmDelete = async () => {
    if (!recordToDelete) return;
    try {
      await educationService.deleteEducation(recordToDelete.id);
      setRecords((prev) => prev.filter((r) => r.id !== recordToDelete.id));
      showToast(`Record '${recordToDelete.degree}' deleted.`, 'info');
      setRecordToDelete(null);
      setDeleteModalOpen(false);
    } catch (err: any) {
      showToast(err.message || 'Failed to delete education record.', 'error');
    }
  };

  // Publish / Unpublish Toggle
  const handleTogglePublish = async (rec: EducationRecord) => {
    try {
      if (rec.isPublished) {
        const unpublished = await educationService.unpublishEducation(rec.id);
        setRecords((prev) => prev.map((r) => (r.id === rec.id ? unpublished : r)));
        showToast(`Unpublished '${rec.degree}'.`, 'info');
      } else {
        const published = await educationService.publishEducation(rec.id);
        setRecords((prev) => prev.map((r) => (r.id === rec.id ? published : r)));
        showToast(`'${rec.degree}' published to live portfolio!`, 'success');
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to change publish status.', 'error');
    }
  };

  // Archive / Restore Toggle
  const handleToggleArchive = async (rec: EducationRecord) => {
    try {
      if (rec.isArchived) {
        const restored = await educationService.restoreEducation(rec.id);
        setRecords((prev) => prev.map((r) => (r.id === rec.id ? restored : r)));
        showToast(`Restored '${rec.degree}' from archive.`, 'success');
      } else {
        const archived = await educationService.archiveEducation(rec.id);
        setRecords((prev) => prev.map((r) => (r.id === rec.id ? archived : r)));
        showToast(`Archived '${rec.degree}'.`, 'info');
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to archive record.', 'error');
    }
  };

  // Restore Defaults
  const handleRestoreDefaults = async () => {
    try {
      const restored = await educationService.restoreDefaults();
      setRecords(restored);
      setRestoreModalOpen(false);
      showToast('Restored baseline verified education credentials.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to restore baseline.', 'error');
    }
  };


  // Document Upload
  const handleDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingRecord) return;

    setUploadingDoc(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64Data = reader.result as string;
        const uploadRes = await educationService.uploadFile(base64Data, file.name, file.type, 'document');
        const newDoc: EducationDocument = {
          id: `doc-${Date.now()}`,
          educationId: editingRecord.id || 'pending',
          title: newDocTitle.trim() || file.name,
          fileUrl: uploadRes.url,
          fileType: file.name.split('.').pop() || 'pdf',
          fileSize: uploadRes.fileSize,
          isPrivate: newDocPrivate,
          mimeType: uploadRes.mimeType,
          createdAt: new Date().toISOString(),
        };

        setEditingRecord({
          ...editingRecord,
          documents: [...editingRecord.documents, newDoc],
        });
        setNewDocTitle('');
        showToast('Document uploaded and added to academic record.', 'success');
      } catch (err: any) {
        showToast(err.message || 'Document upload failed.', 'error');
      } finally {
        setUploadingDoc(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Subject Tag Handlers
  const handleAddSubject = () => {
    if (!newSubjectInput.trim() || !editingRecord) return;
    const tag = newSubjectInput.trim();
    if (!editingRecord.relevantSubjects.includes(tag)) {
      setEditingRecord({
        ...editingRecord,
        relevantSubjects: [...editingRecord.relevantSubjects, tag],
      });
    }
    setNewSubjectInput('');
  };

  const handleRemoveSubject = (tag: string) => {
    if (!editingRecord) return;
    setEditingRecord({
      ...editingRecord,
      relevantSubjects: editingRecord.relevantSubjects.filter((s) => s !== tag),
    });
  };

  // Achievement Manager Handlers
  const handleAddAchievement = () => {
    if (!newAchTitle.trim() || !editingRecord) return;
    const newAch: EducationAchievement = {
      id: `ach-${Date.now()}`,
      educationId: editingRecord.id || 'pending',
      title: newAchTitle.trim(),
      description: newAchDesc.trim(),
      category: newAchCategory.trim(),
      dateAwarded: newAchDate || undefined,
      isVisible: true,
      createdAt: new Date().toISOString(),
    };

    setEditingRecord({
      ...editingRecord,
      achievements: [...editingRecord.achievements, newAch],
    });
    setNewAchTitle('');
    setNewAchDesc('');
    setNewAchDate('');
    showToast('Achievement added to record.', 'info');
  };

  const handleRemoveAchievement = (id: string) => {
    if (!editingRecord) return;
    setEditingRecord({
      ...editingRecord,
      achievements: editingRecord.achievements.filter((a) => a.id !== id),
    });
  };

  // Open Live Preview
  const handleOpenPreview = (rec: EducationRecord) => {
    setPreviewRecord(rec);
    setPreviewDevice('desktop');
    setPreviewOpen(true);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Education Management" description="Loading academic records..." />
        <LoadingSkeleton count={3} />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadEducationRecords} />;
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <PageHeader
        title="Education Management & Academic Credentials"
        description="Configure accredited degrees, university affiliations, grading scores, relevant subjects, and academic achievements."
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setRestoreModalOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] text-[#334155] hover:text-[#0F172A] text-xs font-mono font-medium flex items-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>Restore Baseline</span>
          </button>

          <button
            type="button"
            onClick={handleOpenAddModal}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-mono font-bold flex items-center gap-2 transition-colors cursor-pointer shadow-sm"
          >
            <Plus size={14} />
            <span>Add Education Record</span>
          </button>
        </div>
      </PageHeader>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-white border border-[#E2E8F0]">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by degree, institution, or field..."
            className="w-full pl-9 pr-4 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto">
          {(
            [
              { key: 'all', label: 'All Records', count: records.length },
              { key: 'published', label: 'Published', count: records.filter((r) => r.isPublished && !r.isArchived).length },
              { key: 'draft', label: 'Drafts', count: records.filter((r) => r.isDraft && !r.isArchived).length },
              { key: 'archived', label: 'Archived', count: records.filter((r) => r.isArchived).length },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveFilter(tab.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                activeFilter === tab.key
                  ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/30'
                  : 'bg-[#F8FAFC] text-[#64748B] border border-[#E2E8F0] hover:text-[#0F172A]'
              }`}
            >
              <span>{tab.label}</span>
              <span className="px-1.5 py-0.2 rounded-full bg-[#F1F5F9] text-[10px] text-[#64748B]">
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Education Records List / Cards */}
      {filteredRecords.length === 0 ? (
        <div className="p-12 text-center rounded-xl bg-white border border-[#E2E8F0] space-y-3">
          <GraduationCap size={36} className="mx-auto text-[#94A3B8]" />
          <h3 className="text-sm font-mono font-semibold text-[#0F172A]">No Education Records Found</h3>
          <p className="text-xs font-mono text-[#64748B] max-w-sm mx-auto">
            {searchQuery
              ? `No records match your search query '${searchQuery}'.`
              : 'Add your university degree or academic background to showcase on the live portfolio.'}
          </p>
          <button
            type="button"
            onClick={handleOpenAddModal}
            className="mt-2 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-mono font-bold"
          >
            <Plus size={13} />
            <span>Add Record</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredRecords.map((rec, index) => (
            <div
              key={rec.id}
              className={`p-5 rounded-xl border transition-all ${
                rec.isArchived
                  ? 'bg-[#F8FAFC] border-[#E2E8F0] opacity-75'
                  : 'bg-white border-[#E2E8F0] hover:border-[#CBD5E1] shadow-sm'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                {/* Left: Institution Logo & Degree Summary */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
                    {rec.institutionLogoUrl ? (
                      <img
                        src={rec.institutionLogoUrl}
                        alt={rec.institution}
                        className="w-full h-full object-contain p-1"
                      />
                    ) : (
                      <GraduationCap size={22} className="text-emerald-600" />
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-[#0F172A] tracking-tight">{rec.degree}</h3>
                      <span className="text-xs text-[#64748B] font-mono">— {rec.fieldOfStudy}</span>

                      {/* Status Badges */}
                      {rec.isArchived ? (
                        <StatusBadge status="archived" />
                      ) : rec.isPublished ? (
                        <StatusBadge status="published" />
                      ) : (
                        <StatusBadge status="draft" />
                      )}

                      {!rec.isVisible && !rec.isArchived && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#F1F5F9] text-[#64748B] border border-[#CBD5E1]">
                          Hidden
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[#64748B]">
                      <span className="flex items-center gap-1.5 text-[#334155]">
                        <Building size={13} className="text-emerald-600" />
                        <span>{rec.institution}</span>
                      </span>

                      <span>•</span>

                      <span className="flex items-center gap-1.5">
                        <Calendar size={13} className="text-[#64748B]" />
                        <span>
                          {rec.startDate} — {rec.isCurrent ? 'Present (Expected 2029)' : rec.endDate || 'N/A'}
                        </span>
                      </span>

                      <span>•</span>

                      <span className="flex items-center gap-1.5 font-semibold text-emerald-600">
                        <Award size={13} />
                        <span>
                          {rec.gradingSystem}: {rec.gradeScore || 'In Progress'}
                        </span>
                      </span>
                    </div>

                    {rec.description && (
                      <p className="text-xs font-mono text-[#64748B] line-clamp-2 max-w-3xl pt-1">
                        {rec.description}
                      </p>
                    )}

                    {/* Relevant Subjects Chips */}
                    {rec.relevantSubjects && rec.relevantSubjects.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {rec.relevantSubjects.map((sub) => (
                          <span
                            key={sub}
                            className="px-2 py-0.5 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-[10px] font-mono text-[#334155]"
                          >
                            {sub}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: Actions and Reorder */}
                <div className="flex flex-wrap items-center gap-2 pt-3 lg:pt-0 border-t lg:border-t-0 border-[#E2E8F0] justify-end">
                  {/* Reorder Arrows */}
                  <div className="flex items-center bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] p-0.5">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => handleMoveOrder(index, 'up')}
                      title="Move Up"
                      className="p-1 rounded text-[#64748B] hover:text-[#0F172A] disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      disabled={index === records.length - 1}
                      onClick={() => handleMoveOrder(index, 'down')}
                      title="Move Down"
                      className="p-1 rounded text-[#64748B] hover:text-[#0F172A] disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <ArrowDown size={13} />
                    </button>
                  </div>

                  {/* Preview Button */}
                  <button
                    type="button"
                    onClick={() => handleOpenPreview(rec)}
                    title="Live Preview"
                    className="p-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#CBD5E1] text-[#64748B] hover:text-[#0F172A] transition-colors"
                  >
                    <Eye size={13} />
                  </button>

                  {/* Publish / Unpublish */}
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(rec)}
                    title={rec.isPublished ? 'Unpublish from live website' : 'Publish to live website'}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium border transition-colors flex items-center gap-1.5 ${
                      rec.isPublished
                        ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/20'
                        : 'bg-[#F8FAFC] text-[#64748B] border-[#E2E8F0] hover:text-[#0F172A]'
                    }`}
                  >
                    <Globe size={12} />
                    <span>{rec.isPublished ? 'Live' : 'Draft'}</span>
                  </button>

                  {/* Archive / Restore */}
                  <button
                    type="button"
                    onClick={() => handleToggleArchive(rec)}
                    title={rec.isArchived ? 'Restore record' : 'Archive record'}
                    className="p-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#CBD5E1] text-[#64748B] hover:text-amber-600 transition-colors"
                  >
                    <Archive size={13} />
                  </button>

                  {/* Edit */}
                  <button
                    type="button"
                    onClick={() => handleOpenEditModal(rec)}
                    title="Edit Record"
                    className="p-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] hover:border-emerald-500/50 text-[#64748B] hover:text-emerald-600 transition-colors"
                  >
                    <Edit3 size={13} />
                  </button>

                  {/* Delete */}
                  <button
                    type="button"
                    onClick={() => {
                      setRecordToDelete(rec);
                      setDeleteModalOpen(true);
                    }}
                    title="Delete Record"
                    className="p-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] hover:border-rose-500/50 text-[#64748B] hover:text-rose-600 transition-colors"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ========================================================================= */}
      {/* ADD / EDIT DRAWER MODAL                                                   */}
      {/* ========================================================================= */}
      {isModalOpen && editingRecord && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-4xl max-h-[90vh] bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-5 border-b border-[#E2E8F0] flex items-center justify-between bg-white">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-600">
                  <GraduationCap size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-mono font-bold text-[#0F172A]">
                    {editingRecord.id ? 'Edit Academic Qualification' : 'Add New Academic Qualification'}
                  </h3>
                  <p className="text-[11px] font-mono text-[#64748B]">
                    Grouped configuration for accredited courses, scores, achievements, and transcripts.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Navigation Tabs (8 Grouped Sections) */}
            <div className="flex items-center gap-1 px-5 pt-3 border-b border-[#E2E8F0] bg-white overflow-x-auto">
              {(
                [
                  { key: 'basic', label: '1. Basic Info', icon: BookOpen },
                  { key: 'institution', label: '2. Institution', icon: Building },
                  { key: 'results', label: '3. Results & Grading', icon: Award },
                  { key: 'dates', label: '4. Dates & Duration', icon: Calendar },
                  { key: 'subjects', label: '5. Subjects & Bio', icon: Sparkles },
                  { key: 'achievements', label: '6. Achievements', icon: Award },
                  { key: 'documents', label: '7. Documents & Media', icon: FileText },
                  { key: 'publishing', label: '8. Visibility & Status', icon: Globe },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setModalTab(tab.key)}
                    className={`px-3 py-2 text-xs font-mono font-medium border-b-2 flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                      modalTab === tab.key
                        ? 'border-emerald-400 text-emerald-600'
                        : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    <Icon size={13} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* SECTION 1: BASIC INFO */}
              {modalTab === 'basic' && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-mono text-[#334155]">
                      Degree / Qualification Title <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={editingRecord.degree}
                      onChange={(e) => setEditingRecord({ ...editingRecord, degree: e.target.value })}
                      placeholder="e.g. B.Tech (Bachelor of Technology)"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-mono text-[#334155]">
                      Branch / Field of Study <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={editingRecord.fieldOfStudy}
                      onChange={(e) => setEditingRecord({ ...editingRecord, fieldOfStudy: e.target.value })}
                      placeholder="e.g. Computer Science and Machine Learning (CSM)"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-mono text-[#334155]">Education Level</label>
                    <select
                      value={editingRecord.educationLevel}
                      onChange={(e) =>
                        setEditingRecord({
                          ...editingRecord,
                          educationLevel: e.target.value as any,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    >
                      <option value="undergraduate">Undergraduate Degree (e.g. B.Tech / B.E. / B.Sc)</option>
                      <option value="postgraduate">Postgraduate Degree (e.g. M.Tech / M.S. / MBA)</option>
                      <option value="high_school">Higher Secondary / High School (+2 / 12th Standard)</option>
                      <option value="secondary">Secondary School (10th Standard / SSC)</option>
                      <option value="certification">Professional Academic Certification</option>
                    </select>
                  </div>
                </div>
              )}

              {/* SECTION 2: INSTITUTION */}
              {modalTab === 'institution' && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-mono text-[#334155]">
                      Institution Name <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={editingRecord.institution}
                      onChange={(e) => setEditingRecord({ ...editingRecord, institution: e.target.value })}
                      placeholder="e.g. Vignan Lara Institute of Technology & Science"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-mono text-[#334155]">Campus Location</label>
                    <input
                      type="text"
                      value={editingRecord.location}
                      onChange={(e) => setEditingRecord({ ...editingRecord, location: e.target.value })}
                      placeholder="e.g. Vadlamudi, Guntur, Andhra Pradesh, India"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="pt-2 border-t border-[#E2E8F0]">
                    <UniversalUploadField
                      label="Institution Logo / Crest"
                      helperText="Square emblem or university insignia (1:1)"
                      type="image"
                      aspectRatio="1:1"
                      circularPreview={true}
                      sectionContext="Education"
                      value={editingRecord.institutionLogoUrl || ''}
                      onChange={(url) => setEditingRecord({ ...editingRecord, institutionLogoUrl: url })}
                    />
                  </div>
                </div>
              )}

              {/* SECTION 3: RESULTS & GRADING */}
              {modalTab === 'results' && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-mono text-[#334155]">Grading System</label>
                      <select
                        value={editingRecord.gradingSystem}
                        onChange={(e) =>
                          setEditingRecord({
                            ...editingRecord,
                            gradingSystem: e.target.value as any,
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
                      >
                        <option value="CGPA">CGPA (Scale 10.0)</option>
                        <option value="Percentage">Percentage (%)</option>
                        <option value="GPA">GPA (Scale 4.0)</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-mono text-[#334155]">
                        Result / Score Achieved
                      </label>
                      <input
                        type="text"
                        value={editingRecord.gradeScore}
                        onChange={(e) => setEditingRecord({ ...editingRecord, gradeScore: e.target.value })}
                        placeholder="e.g. 9.2 or 92.4%"
                        className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 4: DATES & DURATION */}
              {modalTab === 'dates' && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div className="p-3 rounded-lg bg-white border border-[#E2E8F0] flex items-center justify-between">
                    <div>
                      <div className="text-xs font-mono font-semibold text-[#0F172A]">Currently Enrolled / Studying</div>
                      <div className="text-[11px] font-mono text-[#64748B]">
                        Mark as ongoing academic engagement
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={editingRecord.isCurrent}
                      onChange={(e) => setEditingRecord({ ...editingRecord, isCurrent: e.target.checked })}
                      className="w-4 h-4 rounded border-[#CBD5E1] text-emerald-500 focus:ring-emerald-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-mono text-[#334155]">Start Date</label>
                      <input
                        type="date"
                        value={editingRecord.startDate}
                        onChange={(e) => setEditingRecord({ ...editingRecord, startDate: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    {!editingRecord.isCurrent && (
                      <div className="space-y-1.5">
                        <label className="block text-xs font-mono text-[#334155]">End Date / Graduation</label>
                        <input
                          type="date"
                          value={editingRecord.endDate || ''}
                          onChange={(e) => setEditingRecord({ ...editingRecord, endDate: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* SECTION 5: SUBJECTS & BIO */}
              {modalTab === 'subjects' && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-mono text-[#334155]">
                      Academic Overview & Highlights
                    </label>
                    <textarea
                      rows={3}
                      value={editingRecord.description}
                      onChange={(e) => setEditingRecord({ ...editingRecord, description: e.target.value })}
                      placeholder="Specialization focus, coursework depth, laboratory exposure..."
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  {/* Relevant Subjects Tag Manager */}
                  <div className="space-y-2 pt-2 border-t border-[#E2E8F0]">
                    <label className="block text-xs font-mono text-[#334155]">Relevant Course Subjects</label>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {editingRecord.relevantSubjects.map((sub) => (
                        <span
                          key={sub}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 text-xs font-mono"
                        >
                          <span>{sub}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSubject(sub)}
                            className="text-[#64748B] hover:text-rose-600"
                          >
                            <X size={12} />
                          </button>
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 max-w-md">
                      <input
                        type="text"
                        value={newSubjectInput}
                        onChange={(e) => setNewSubjectInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSubject())}
                        placeholder="e.g. Distributed Operating Systems"
                        className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={handleAddSubject}
                        className="px-3 py-1.5 rounded-lg bg-[#F1F5F9] hover:bg-[#E2E8F0] text-white text-xs font-mono"
                      >
                        Add Subject
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 6: ACHIEVEMENTS */}
              {modalTab === 'achievements' && (
                <div className="space-y-5 animate-in fade-in duration-150">
                  {/* Add Achievement Box */}
                  <div className="p-4 rounded-xl bg-white border border-[#E2E8F0] space-y-3">
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-600 flex items-center gap-2">
                      <Plus size={14} />
                      <span>Add Academic Achievement or Distinction</span>
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-mono text-[#64748B]">Title</label>
                        <input
                          type="text"
                          value={newAchTitle}
                          onChange={(e) => setNewAchTitle(e.target.value)}
                          placeholder="e.g. Semester Topper Distinction"
                          className="w-full px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-mono text-[#64748B]">Category</label>
                        <select
                          value={newAchCategory}
                          onChange={(e) => setNewAchCategory(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A]"
                        >
                          <option value="Academic Distinction">Academic Distinction</option>
                          <option value="Hackathon / Contest">Hackathon / Contest</option>
                          <option value="Honor Roll">Honor Roll</option>
                          <option value="Research Paper">Research Paper</option>
                          <option value="Collegiate Award">Collegiate Award</option>
                        </select>
                      </div>

                      <div className="sm:col-span-2 space-y-1">
                        <label className="text-[11px] font-mono text-[#64748B]">Description</label>
                        <input
                          type="text"
                          value={newAchDesc}
                          onChange={(e) => setNewAchDesc(e.target.value)}
                          placeholder="Details of recognition..."
                          className="w-full px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-mono text-[#64748B]">Date Awarded</label>
                        <input
                          type="date"
                          value={newAchDate}
                          onChange={(e) => setNewAchDate(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A]"
                        />
                      </div>

                      <div className="flex items-end">
                        <button
                          type="button"
                          onClick={handleAddAchievement}
                          className="w-full py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold font-mono transition-colors"
                        >
                          Add Achievement
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Existing Achievements List */}
                  <div className="space-y-2">
                    <h5 className="text-xs font-mono font-semibold text-[#64748B]">
                      Associated Achievements ({editingRecord.achievements.length})
                    </h5>
                    {editingRecord.achievements.length === 0 ? (
                      <p className="text-xs font-mono text-[#64748B] italic">No achievements added yet.</p>
                    ) : (
                      editingRecord.achievements.map((ach) => (
                        <div
                          key={ach.id}
                          className="p-3 rounded-lg bg-white border border-[#E2E8F0] flex items-center justify-between"
                        >
                          <div>
                            <div className="text-xs font-mono font-bold text-[#0F172A] flex items-center gap-2">
                              <span>{ach.title}</span>
                              <span className="px-2 py-0.2 rounded bg-emerald-500/10 text-emerald-600 text-[10px]">
                                {ach.category}
                              </span>
                            </div>
                            {ach.description && (
                              <p className="text-[11px] font-mono text-[#64748B]">{ach.description}</p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveAchievement(ach.id)}
                            className="p-1 rounded text-[#64748B] hover:text-rose-600"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* SECTION 7: DOCUMENTS & MEDIA */}
              {modalTab === 'documents' && (
                <div className="space-y-5 animate-in fade-in duration-150">
                  {/* Upload Form */}
                  <div className="p-4 rounded-xl bg-white border border-[#E2E8F0] space-y-3">
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-600 flex items-center gap-2">
                      <FileText size={14} />
                      <span>Upload Official Academic Document / Transcript</span>
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-mono text-[#64748B]">Document Title</label>
                        <input
                          type="text"
                          value={newDocTitle}
                          onChange={(e) => setNewDocTitle(e.target.value)}
                          placeholder="e.g. Semester 1 Grade Sheet"
                          className="w-full px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-mono text-[#64748B]">Privacy Setting</label>
                        <div className="flex items-center gap-2 pt-2">
                          <input
                            type="checkbox"
                            checked={newDocPrivate}
                            onChange={(e) => setNewDocPrivate(e.target.checked)}
                            className="w-4 h-4 rounded border-[#CBD5E1] text-emerald-500"
                          />
                          <span className="text-xs font-mono text-[#334155] flex items-center gap-1.5">
                            <Lock size={12} className="text-amber-600" />
                            <span>Private (Hidden from public visitors)</span>
                          </span>
                        </div>
                      </div>

                      <div className="sm:col-span-2 pt-1">
                        <input
                          ref={docFileInputRef}
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg"
                          onChange={handleDocUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          disabled={uploadingDoc}
                          onClick={() => docFileInputRef.current?.click()}
                          className="w-full py-2 px-3 rounded-lg bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] text-xs font-mono font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          <Upload size={13} />
                          <span>{uploadingDoc ? 'Uploading Document...' : 'Select File (PDF, PNG, JPG)'}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Existing Documents List */}
                  <div className="space-y-2">
                    <h5 className="text-xs font-mono font-semibold text-[#64748B]">
                      Uploaded Documents ({editingRecord.documents.length})
                    </h5>
                    {editingRecord.documents.length === 0 ? (
                      <p className="text-xs font-mono text-[#64748B] italic">No documents uploaded.</p>
                    ) : (
                      editingRecord.documents.map((doc) => (
                        <div
                          key={doc.id}
                          className="p-3 rounded-lg bg-white border border-[#E2E8F0] flex items-center justify-between"
                        >
                          <div className="flex items-center gap-2.5">
                            <FileText size={16} className="text-emerald-600" />
                            <div>
                              <div className="text-xs font-mono font-bold text-[#0F172A] flex items-center gap-2">
                                <span>{doc.title}</span>
                                {doc.isPrivate && (
                                  <span className="px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-600 text-[10px] flex items-center gap-1">
                                    <Lock size={10} />
                                    <span>Private</span>
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] font-mono text-[#64748B] uppercase">
                                {doc.fileType} • {Math.round(doc.fileSize / 1024)} KB
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setEditingRecord({
                                ...editingRecord,
                                documents: editingRecord.documents.filter((d) => d.id !== doc.id),
                              })
                            }
                            className="p-1 rounded text-[#64748B] hover:text-rose-600"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* SECTION 8: PUBLISHING & VISIBILITY */}
              {modalTab === 'publishing' && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div className="p-4 rounded-xl bg-white border border-[#E2E8F0] space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs font-mono font-bold text-[#0F172A]">Live Publication Status</div>
                        <div className="text-[11px] font-mono text-[#64748B]">
                          When published, this record is visible on the public website
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={editingRecord.isPublished}
                        onChange={(e) =>
                          setEditingRecord({
                            ...editingRecord,
                            isPublished: e.target.checked,
                            isDraft: !e.target.checked,
                          })
                        }
                        className="w-4 h-4 rounded border-[#CBD5E1] text-emerald-500"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0]">
                      <div>
                        <div className="text-xs font-mono font-bold text-[#0F172A]">Public Visibility</div>
                        <div className="text-[11px] font-mono text-[#64748B]">
                          Toggle visibility without deleting or unpublishing
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={editingRecord.isVisible}
                        onChange={(e) =>
                          setEditingRecord({ ...editingRecord, isVisible: e.target.checked })
                        }
                        className="w-4 h-4 rounded border-[#CBD5E1] text-emerald-500"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0]">
                      <div>
                        <div className="text-xs font-mono font-bold text-amber-600">Archive Record</div>
                        <div className="text-[11px] font-mono text-[#64748B]">
                          Archived records are kept for records but hidden from public portfolio
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={editingRecord.isArchived}
                        onChange={(e) =>
                          setEditingRecord({ ...editingRecord, isArchived: e.target.checked })
                        }
                        className="w-4 h-4 rounded border-[#CBD5E1] text-amber-500"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer Actions */}
            <div className="p-4 border-t border-[#E2E8F0] bg-white flex items-center justify-between">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#334155] text-xs font-mono font-semibold"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSaveRecord}
                className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-mono font-bold flex items-center gap-2 cursor-pointer shadow-sm"
              >
                <Check size={14} />
                <span>Save Education Record</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* LIVE PREVIEW MODAL (DESKTOP & MOBILE VIEWPORTS)                          */}
      {/* ========================================================================= */}
      {previewOpen && previewRecord && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-4xl max-h-[90vh] bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl flex flex-col shadow-2xl overflow-hidden">
            {/* Preview Toolbar */}
            <div className="p-4 border-b border-[#E2E8F0] flex items-center justify-between bg-white">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-[#64748B] uppercase tracking-wider font-semibold">
                  Live Viewport Simulation:
                </span>
                <div className="flex items-center bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] p-0.5">
                  <button
                    type="button"
                    onClick={() => setPreviewDevice('desktop')}
                    className={`px-3 py-1 rounded text-xs font-mono flex items-center gap-1.5 transition-colors ${
                      previewDevice === 'desktop'
                        ? 'bg-[#F1F5F9] text-emerald-600 font-bold'
                        : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    <Monitor size={13} />
                    <span>Desktop (1200px)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice('mobile')}
                    className={`px-3 py-1 rounded text-xs font-mono flex items-center gap-1.5 transition-colors ${
                      previewDevice === 'mobile'
                        ? 'bg-[#F1F5F9] text-emerald-600 font-bold'
                        : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    <Smartphone size={13} />
                    <span>Mobile (375px)</span>
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Preview Canvas */}
            <div className="flex-1 overflow-y-auto p-6 bg-[#F8FAFC] flex justify-center">
              <div
                className={`transition-all duration-300 w-full ${
                  previewDevice === 'mobile' ? 'max-w-sm' : 'max-w-2xl'
                }`}
              >
                {/* Simulated Public Card */}
                <div className="relative pl-8 border-l-2 border-emerald-500/40 space-y-6">
                  {/* Glowing Node */}
                  <div className="absolute -left-[41px] top-1.5 w-6 h-6 rounded-full bg-[#F8FAFC] border-2 border-emerald-400 flex items-center justify-center glow-green">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  </div>

                  <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-emerald-950/80 shadow-xl space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-bold text-[#0F172A] tracking-tight">
                          {previewRecord.institution}
                        </h3>
                        <p className="text-emerald-600 font-medium text-xs mt-0.5">
                          {previewRecord.degree} — {previewRecord.fieldOfStudy}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-500/30 text-emerald-700 text-xs font-mono">
                        <Calendar size={12} />
                        <span>
                          {previewRecord.startDate.split('-')[0]} –{' '}
                          {previewRecord.isCurrent ? 'Present (Expected 2029)' : previewRecord.endDate?.split('-')[0]}
                        </span>
                      </div>
                    </div>

                    {/* CGPA Badge */}
                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-xl bg-emerald-50 border border-emerald-500/30 text-emerald-600 text-xs font-semibold">
                      <Award size={14} />
                      <span>
                        Academic Score: {previewRecord.gradingSystem} {previewRecord.gradeScore}
                      </span>
                    </div>

                    <p className="text-[#334155] text-xs leading-relaxed font-mono">
                      {previewRecord.description}
                    </p>

                    {/* Relevant Subjects */}
                    {previewRecord.relevantSubjects && previewRecord.relevantSubjects.length > 0 && (
                      <div className="pt-3 border-t border-[#E2E8F0]">
                        <span className="text-[10px] font-mono text-[#64748B] uppercase block mb-1.5">
                          Focus Coursework:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {previewRecord.relevantSubjects.map((sub) => (
                            <span
                              key={sub}
                              className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 text-[10px] font-mono border border-emerald-500/20"
                            >
                              {sub}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Achievements */}
                    {previewRecord.achievements && previewRecord.achievements.length > 0 && (
                      <div className="pt-3 border-t border-[#E2E8F0] space-y-2">
                        <span className="text-[10px] font-mono text-[#64748B] uppercase block">
                          Honors & Distinctions:
                        </span>
                        {previewRecord.achievements.map((ach) => (
                          <div
                            key={ach.id}
                            className="p-2.5 rounded-lg bg-white border border-[#E2E8F0] text-xs font-mono"
                          >
                            <div className="font-bold text-[#0F172A] flex items-center justify-between">
                              <span>{ach.title}</span>
                              <span className="text-emerald-600 text-[10px]">{ach.category}</span>
                            </div>
                            {ach.description && (
                              <p className="text-[11px] text-[#64748B] mt-1">{ach.description}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* CONFIRMATION DIALOGS                                                     */}
      {/* ========================================================================= */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        title="Delete Academic Record?"
        message={`Are you sure you want to remove '${recordToDelete?.degree}' at '${recordToDelete?.institution}'? All associated achievements and document links will be permanently deleted.`}
        confirmLabel="Delete Record"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setRecordToDelete(null);
          setDeleteModalOpen(false);
        }}
      />

      <ConfirmModal
        isOpen={restoreModalOpen}
        title="Restore Default Academic Record?"
        message="This will reset education records back to the verified baseline student credentials: B.Tech in CSM at Vignan Lara Institute of Technology & Science (2025–2029, CGPA 9.2). You can modify before publishing."
        confirmLabel="Restore Baseline"
        variant="warning"
        onConfirm={handleRestoreDefaults}
        onCancel={() => setRestoreModalOpen(false)}
      />
    </div>
  );
};

export default AdminEducationPage;
