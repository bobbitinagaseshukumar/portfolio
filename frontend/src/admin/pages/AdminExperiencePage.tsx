import React, { useState, useEffect, useMemo } from 'react';
import {
  Briefcase,
  Plus,
  Search,
  Filter,
  Eye,
  Edit2,
  Trash2,
  ArrowUp,
  ArrowDown,
  MapPin,
  CheckCircle2,
  Clock,
  RefreshCw,
  X,
  Save,
  Building2,
  Smartphone,
  Monitor,
  AlertTriangle,
  Star,
} from 'lucide-react';
import { experienceService } from '../../services/experienceService';
import type { ExperienceRecord, ExperienceDocument } from '../../services/experienceService';
import TechIcon from '../../components/TechIcon';
import { UniversalUploadField } from '../components/UniversalUploadField';

const EXPERIENCE_TYPES = [
  'Full-time',
  'Part-time',
  'Internship',
  'Freelance',
  'Volunteer',
  'Research',
  'Leadership',
  'Academic',
  'Other',
];

const EXPERIENCE_CATEGORIES = [
  'Professional',
  'Leadership & Community',
  'Research & Open Source',
  'Academic Activities',
  'Volunteering',
];

export const AdminExperiencePage: React.FC = () => {
  const [experiences, setExperiences] = useState<ExperienceRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Modals state
  const [editingExperience, setEditingExperience] = useState<Partial<ExperienceRecord> | null>(null);
  const [previewExperience, setPreviewExperience] = useState<ExperienceRecord | null>(null);
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [deleteConfirmationId, setDeleteConfirmationId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Form input helper states
  const [respInput, setRespInput] = useState<string>('');
  const [achieveInput, setAchieveInput] = useState<string>('');
  const [techInput, setTechInput] = useState<string>('');
  const [skillInput, setSkillInput] = useState<string>('');
  const [projectInput, setProjectInput] = useState<string>('');
  const [docTitleInput, setDocTitleInput] = useState<string>('');
  const [docUrlInput, setDocUrlInput] = useState<string>('');

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await experienceService.getAllExperiencesAdmin();
      setExperiences(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load experience records');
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
    return {
      total: experiences.length,
      published: experiences.filter((e) => e.status === 'published' && !e.is_archived && e.is_visible).length,
      drafts: experiences.filter((e) => e.is_draft || e.status === 'draft').length,
      active: experiences.filter((e) => e.is_current).length,
      featured: experiences.filter((e) => e.is_featured).length,
    };
  }, [experiences]);

  // Filtered List
  const filteredExperiences = useMemo(() => {
    return experiences.filter((e) => {
      const matchesSearch =
        e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.technologies.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory =
        selectedCategory === 'all' ||
        e.category.toLowerCase() === selectedCategory.toLowerCase();

      const matchesType =
        selectedType === 'all' ||
        e.experience_type.toLowerCase() === selectedType.toLowerCase();

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'published' && e.status === 'published' && !e.is_archived) ||
        (statusFilter === 'draft' && (e.is_draft || e.status === 'draft')) ||
        (statusFilter === 'archived' && (e.is_archived || e.status === 'archived')) ||
        (statusFilter === 'active' && e.is_current) ||
        (statusFilter === 'featured' && e.is_featured);

      return matchesSearch && matchesCategory && matchesType && matchesStatus;
    });
  }, [experiences, searchQuery, selectedCategory, selectedType, statusFilter]);

  // Reorder Handlers
  const handleMove = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= experiences.length) return;

    const newOrder = [...experiences];
    const [moved] = newOrder.splice(index, 1);
    newOrder.splice(targetIndex, 0, moved);

    setExperiences(newOrder);
    try {
      await experienceService.reorderExperiences(newOrder.map((e) => e.id));
      triggerSuccess('Experience display sequence updated');
    } catch (err: any) {
      setError(err.message || 'Failed to update order');
      loadData();
    }
  };

  // Delete Experience
  const handleDelete = async (id: string) => {
    try {
      await experienceService.deleteExperience(id);
      setExperiences((prev) => prev.filter((e) => e.id !== id));
      setDeleteConfirmationId(null);
      triggerSuccess('Experience record deleted');
    } catch (err: any) {
      setError(err.message || 'Failed to delete record');
    }
  };

  // Restore Defaults
  const handleRestoreDefaults = async () => {
    if (!window.confirm('Restore baseline experience records? Any custom entries will be replaced.')) return;
    try {
      const restored = await experienceService.restoreDefaults();
      setExperiences(restored);
      triggerSuccess('Baseline experience entries restored');
    } catch (err: any) {
      setError(err.message || 'Failed to restore default records');
    }
  };

  // Open Create Modal
  const openCreateModal = () => {
    setEditingExperience({
      title: '',
      slug: '',
      company_name: '',
      organization_logo_url: '',
      organization_website_url: '',
      organization_description: '',
      category: 'Professional',
      experience_type: 'Full-time',
      location: 'Guntur, Andhra Pradesh, India',
      start_date: new Date().toISOString().split('T')[0],
      end_date: null,
      is_current: true,
      description: '',
      responsibilities: [],
      achievements: [],
      technologies: ['TypeScript', 'React'],
      related_skills: ['Full-Stack Development'],
      related_projects: [],
      documents: [],
      is_featured: false,
      is_visible: true,
      is_draft: false,
      is_archived: false,
      status: 'published',
    });
    setRespInput('');
    setAchieveInput('');
    setTechInput('');
    setSkillInput('');
    setProjectInput('');
    setDocTitleInput('');
    setDocUrlInput('');
  };

  // Open Edit Modal
  const openEditModal = (exp: ExperienceRecord) => {
    setEditingExperience({ ...JSON.parse(JSON.stringify(exp)) });
    setRespInput('');
    setAchieveInput('');
    setTechInput('');
    setSkillInput('');
    setProjectInput('');
    setDocTitleInput('');
    setDocUrlInput('');
  };

  // Save Experience
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExperience || !editingExperience.title || !editingExperience.company_name || !editingExperience.start_date) {
      setError('Title, organization name, and start date are required');
      return;
    }

    setIsSaving(true);
    try {
      if (editingExperience.id) {
        const updated = await experienceService.updateExperience(editingExperience.id, editingExperience);
        setExperiences((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        triggerSuccess(`Updated "${updated.title}"`);
      } else {
        const created = await experienceService.createExperience(editingExperience);
        setExperiences((prev) => [...prev, created]);
        triggerSuccess(`Created "${created.title}"`);
      }
      setEditingExperience(null);
    } catch (err: any) {
      setError(err.message || 'Failed to save experience entry');
    } finally {
      setIsSaving(false);
    }
  };

  // Helper Array Manipulations
  const addResp = () => {
    if (!respInput.trim() || !editingExperience) return;
    setEditingExperience({
      ...editingExperience,
      responsibilities: [...(editingExperience.responsibilities || []), respInput.trim()],
    });
    setRespInput('');
  };

  const removeResp = (idx: number) => {
    if (!editingExperience) return;
    const current = [...(editingExperience.responsibilities || [])];
    current.splice(idx, 1);
    setEditingExperience({ ...editingExperience, responsibilities: current });
  };

  const addAchieve = () => {
    if (!achieveInput.trim() || !editingExperience) return;
    setEditingExperience({
      ...editingExperience,
      achievements: [...(editingExperience.achievements || []), achieveInput.trim()],
    });
    setAchieveInput('');
  };

  const removeAchieve = (idx: number) => {
    if (!editingExperience) return;
    const current = [...(editingExperience.achievements || [])];
    current.splice(idx, 1);
    setEditingExperience({ ...editingExperience, achievements: current });
  };

  const addTech = () => {
    if (!techInput.trim() || !editingExperience) return;
    const current = editingExperience.technologies || [];
    if (!current.includes(techInput.trim())) {
      setEditingExperience({
        ...editingExperience,
        technologies: [...current, techInput.trim()],
      });
    }
    setTechInput('');
  };

  const removeTech = (t: string) => {
    if (!editingExperience) return;
    setEditingExperience({
      ...editingExperience,
      technologies: (editingExperience.technologies || []).filter((item) => item !== t),
    });
  };

  const addSkill = () => {
    if (!skillInput.trim() || !editingExperience) return;
    const current = editingExperience.related_skills || [];
    if (!current.includes(skillInput.trim())) {
      setEditingExperience({
        ...editingExperience,
        related_skills: [...current, skillInput.trim()],
      });
    }
    setSkillInput('');
  };

  const removeSkill = (s: string) => {
    if (!editingExperience) return;
    setEditingExperience({
      ...editingExperience,
      related_skills: (editingExperience.related_skills || []).filter((item) => item !== s),
    });
  };

  const addProject = () => {
    if (!projectInput.trim() || !editingExperience) return;
    const current = editingExperience.related_projects || [];
    if (!current.includes(projectInput.trim())) {
      setEditingExperience({
        ...editingExperience,
        related_projects: [...current, projectInput.trim()],
      });
    }
    setProjectInput('');
  };

  const removeProject = (p: string) => {
    if (!editingExperience) return;
    setEditingExperience({
      ...editingExperience,
      related_projects: (editingExperience.related_projects || []).filter((item) => item !== p),
    });
  };

  const addDocument = () => {
    if (!docTitleInput.trim() || !docUrlInput.trim() || !editingExperience) return;
    const newDoc: ExperienceDocument = {
      id: `doc-${Date.now()}`,
      title: docTitleInput.trim(),
      file_url: docUrlInput.trim(),
    };
    setEditingExperience({
      ...editingExperience,
      documents: [...(editingExperience.documents || []), newDoc],
    });
    setDocTitleInput('');
    setDocUrlInput('');
  };

  const removeDocument = (idx: number) => {
    if (!editingExperience) return;
    const current = [...(editingExperience.documents || [])];
    current.splice(idx, 1);
    setEditingExperience({ ...editingExperience, documents: current });
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-600">
            <Briefcase className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">Experience Management</h1>
            <p className="text-sm text-[#64748B] mt-1">
              Manage professional engineering roles, student leadership, open-source contributions & research.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleRestoreDefaults}
            className="px-3.5 py-2 rounded-lg bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] border border-[#CBD5E1] text-sm font-medium transition-colors flex items-center gap-2"
            title="Restore default baseline experience records"
          >
            <RefreshCw className="w-4 h-4" />
            Restore Baseline
          </button>
          <button
            onClick={openCreateModal}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm transition-all shadow-lg shadow-emerald-600/20 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Experience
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
          <span className="text-xs font-medium text-[#64748B] uppercase tracking-wider">Total Experiences</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-[#0F172A]">{metrics.total}</span>
            <Briefcase className="w-5 h-5 text-[#64748B]" />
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
          <span className="text-xs font-medium text-sky-600 uppercase tracking-wider">Currently Active</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-sky-600">{metrics.active}</span>
            <Clock className="w-5 h-5 text-cyan-500/60" />
          </div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-col justify-between">
          <span className="text-xs font-medium text-violet-600 uppercase tracking-wider">Featured</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-violet-600">{metrics.featured}</span>
            <Star className="w-5 h-5 text-purple-500/60" />
          </div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-col justify-between col-span-2 sm:col-span-1">
          <span className="text-xs font-medium text-amber-600 uppercase tracking-wider">Drafts</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-amber-600">{metrics.drafts}</span>
            <Clock className="w-5 h-5 text-amber-500/60" />
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            placeholder="Search roles, organizations, tech..."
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
              {EXPERIENCE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Type Filter */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#334155] focus:outline-none focus:border-emerald-500/50"
          >
            <option value="all">All Types</option>
            {EXPERIENCE_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          {/* Status Tabs */}
          <div className="flex items-center bg-[#F8FAFC] p-1 rounded-lg border border-[#E2E8F0] text-xs">
            {['all', 'published', 'active', 'draft', 'archived'].map((st) => (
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

      {/* Experience Timeline Listing */}
      {isLoading ? (
        <div className="py-20 text-center text-[#64748B] flex flex-col items-center justify-center gap-3">
          <RefreshCw className="w-8 h-8 animate-spin text-emerald-500" />
          <span>Loading experience records...</span>
        </div>
      ) : filteredExperiences.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-[#E2E8F0] rounded-xl p-8 bg-white">
          <Briefcase className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-[#334155]">No experience records found</h3>
          <p className="text-sm text-[#64748B] mt-1">Add your leadership, internships, open-source work, or research.</p>
          <button
            onClick={openCreateModal}
            className="mt-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium rounded-lg inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add Experience Entry
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredExperiences.map((exp, index) => (
            <div
              key={exp.id}
              className={`bg-white border rounded-xl p-5 transition-all flex flex-col lg:flex-row gap-5 items-start lg:items-center justify-between ${
                exp.is_featured
                  ? 'border-purple-500/30 shadow-lg shadow-purple-950/20'
                  : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
              } ${exp.is_draft ? 'opacity-85' : ''}`}
            >
              {/* Left / Organization Logo & Details */}
              <div className="flex flex-col sm:flex-row gap-4 items-start w-full lg:w-3/4">
                {/* Logo Banner */}
                <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-[#F8FAFC] border border-[#E2E8F0] flex-shrink-0 flex items-center justify-center">
                  {exp.organization_logo_url ? (
                    <img
                      src={exp.organization_logo_url}
                      alt={exp.company_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Building2 className="w-8 h-8 text-emerald-600/60" />
                  )}
                </div>

                {/* Core Info */}
                <div className="space-y-1.5 flex-grow min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 text-xs rounded-full font-semibold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                      {exp.category}
                    </span>
                    <span className="px-2 py-0.5 text-xs rounded-md bg-[#F1F5F9] text-[#334155] font-medium">
                      {exp.experience_type}
                    </span>
                    {exp.is_current ? (
                      <span className="px-2 py-0.5 text-[11px] rounded-full font-semibold bg-cyan-500/10 text-sky-600 border border-cyan-500/20">
                        ● Currently Active
                      </span>
                    ) : (
                      <span className="text-[11px] text-[#64748B]">
                        {exp.start_date} – {exp.end_date || 'Present'}
                      </span>
                    )}

                    {exp.is_draft && (
                      <span className="px-2 py-0.5 text-[11px] rounded-full font-semibold bg-amber-500/10 text-amber-600 border border-amber-500/20">
                        Draft
                      </span>
                    )}
                    {exp.is_featured && (
                      <span className="px-2 py-0.5 text-[11px] rounded-full font-semibold bg-purple-500/20 text-violet-600 flex items-center gap-1">
                        <Star className="w-3 h-3 fill-current" /> Featured
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-[#0F172A] tracking-tight">{exp.title}</h3>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
                    <span className="font-medium text-emerald-600/90">{exp.company_name}</span>
                    {exp.location && (
                      <span className="flex items-center gap-1 text-[#64748B]">
                        <MapPin className="w-3.5 h-3.5 text-[#64748B]" /> {exp.location}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-[#334155] leading-relaxed line-clamp-2 pt-1">{exp.description}</p>

                  {/* Technologies Badges */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-2">
                    {(exp.technologies || []).slice(0, 6).map((tech) => (
                      <span
                        key={tech}
                        className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] rounded bg-[#F8FAFC] border border-[#E2E8F0] text-[#334155]"
                      >
                        <TechIcon name={tech} className="w-3 h-3 text-emerald-600" />
                        {tech}
                      </span>
                    ))}
                    {(exp.technologies || []).length > 6 && (
                      <span className="text-[10px] text-[#64748B]">
                        +{(exp.technologies || []).length - 6} more
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Right / Controls */}
              <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto justify-end border-t lg:border-t-0 border-[#E2E8F0] pt-3 lg:pt-0">
                {/* Reorder Up / Down */}
                <div className="flex items-center border border-[#E2E8F0] rounded-lg overflow-hidden bg-[#F8FAFC] mr-2">
                  <button
                    onClick={() => handleMove(index, 'up')}
                    disabled={index === 0}
                    className="p-2 text-[#64748B] hover:text-[#0F172A] disabled:opacity-30 transition-colors"
                    title="Move up in order"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleMove(index, 'down')}
                    disabled={index === experiences.length - 1}
                    className="p-2 text-[#64748B] hover:text-[#0F172A] disabled:opacity-30 border-l border-[#E2E8F0] transition-colors"
                    title="Move down in order"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>

                {/* Preview */}
                <button
                  onClick={() => setPreviewExperience(exp)}
                  className="p-2 text-[#64748B] hover:text-white bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg transition-colors"
                  title="Live preview"
                >
                  <Eye className="w-4 h-4" />
                </button>

                {/* Edit */}
                <button
                  onClick={() => openEditModal(exp)}
                  className="p-2 text-[#64748B] hover:text-emerald-600 bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg transition-colors"
                  title="Edit experience"
                >
                  <Edit2 className="w-4 h-4" />
                </button>

                {/* Delete */}
                <button
                  onClick={() => setDeleteConfirmationId(exp.id)}
                  className="p-2 text-[#64748B] hover:text-rose-600 bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg transition-colors"
                  title="Delete experience"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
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
              <h3 className="text-lg font-bold text-[#0F172A]">Delete Experience Entry</h3>
            </div>
            <p className="text-sm text-[#334155]">
              Are you sure you want to permanently delete this experience entry? Related project associations will remain intact.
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
      {previewExperience && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-md flex flex-col p-4 sm:p-6 overflow-hidden">
          <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-[#0F172A]">Experience Preview:</span>
              <span className="text-sm text-emerald-600 font-medium">{previewExperience.title}</span>
              {previewExperience.is_draft && (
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
              onClick={() => setPreviewExperience(null)}
              className="p-1.5 text-[#64748B] hover:text-[#0F172A] rounded-lg bg-[#F1F5F9]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-auto flex items-center justify-center p-4">
            <div
              className={`bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl shadow-2xl p-6 transition-all duration-300 ${
                previewViewport === 'desktop' ? 'w-[800px]' : 'w-[375px]'
              }`}
            >
              <div className="flex items-start gap-4 mb-4">
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-white border border-[#E2E8F0] flex items-center justify-center flex-shrink-0">
                  {previewExperience.organization_logo_url ? (
                    <img
                      src={previewExperience.organization_logo_url}
                      alt={previewExperience.company_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Building2 className="w-7 h-7 text-emerald-600" />
                  )}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                      {previewExperience.category}
                    </span>
                    <span className="text-xs text-[#64748B] font-medium">● {previewExperience.experience_type}</span>
                  </div>
                  <h3 className="text-xl font-bold text-[#0F172A]">{previewExperience.title}</h3>
                  <p className="text-sm text-emerald-600 font-medium">{previewExperience.company_name}</p>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    {previewExperience.start_date} – {previewExperience.is_current ? 'Present' : (previewExperience.end_date || 'Present')}
                    {previewExperience.location && ` • ${previewExperience.location}`}
                  </p>
                </div>
              </div>

              <p className="text-sm text-[#334155] leading-relaxed mb-6">{previewExperience.description}</p>

              {/* Responsibilities */}
              {previewExperience.responsibilities && previewExperience.responsibilities.length > 0 && (
                <div className="mb-6 bg-white p-4 rounded-xl border border-[#E2E8F0]">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">Key Responsibilities</h4>
                  <ul className="space-y-1.5 text-xs text-[#334155]">
                    {previewExperience.responsibilities.map((r, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Achievements */}
              {previewExperience.achievements && previewExperience.achievements.length > 0 && (
                <div className="mb-6 bg-emerald-50 p-4 rounded-xl border border-emerald-500/20">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-600 mb-2">Key Achievements</h4>
                  <ul className="space-y-1.5 text-xs text-[#334155]">
                    {previewExperience.achievements.map((a, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Star className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Technologies */}
              <div className="mb-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">Technologies Used</h4>
                <div className="flex flex-wrap gap-1.5">
                  {(previewExperience.technologies || []).map((t) => (
                    <span
                      key={t}
                      className="px-2.5 py-1 text-xs rounded bg-white border border-[#E2E8F0] text-[#334155] flex items-center gap-1.5"
                    >
                      <TechIcon name={t} className="w-3.5 h-3.5 text-emerald-600" />
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit / Create Drawer Modal */}
      {editingExperience && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex justify-end">
          <div className="bg-white border-l border-[#E2E8F0] w-full max-w-3xl h-full flex flex-col shadow-2xl">
            {/* Drawer Header */}
            <div className="p-5 border-b border-[#E2E8F0] flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#0F172A]">
                  {editingExperience.id ? 'Edit Experience Entry' : 'Add New Experience'}
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Configure professional role, responsibilities, technical tools, and achievements.
                </p>
              </div>
              <button
                onClick={() => setEditingExperience(null)}
                className="p-1.5 text-[#64748B] hover:text-[#0F172A] rounded-lg bg-[#F1F5F9]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Form Body */}
            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* 1. Basic Info */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 border-b border-[#E2E8F0] pb-1">
                  1. Role & Organization
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">
                      Role / Position Title <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={editingExperience.title || ''}
                      onChange={(e) => setEditingExperience({ ...editingExperience, title: e.target.value })}
                      placeholder="e.g. Technical Lead & Full-Stack Developer"
                      className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">
                      Organization / Company Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={editingExperience.company_name || ''}
                      onChange={(e) => setEditingExperience({ ...editingExperience, company_name: e.target.value })}
                      placeholder="e.g. Student Technical Community & Developer Club"
                      className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <UniversalUploadField
                      label="Organization Logo"
                      helperText="Square company emblem or club icon (1:1)"
                      type="image"
                      aspectRatio="1:1"
                      circularPreview={true}
                      sectionContext="Experience"
                      value={editingExperience.organization_logo_url || ''}
                      onChange={(url) => setEditingExperience({ ...editingExperience, organization_logo_url: url })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">Organization Website URL</label>
                    <input
                      type="url"
                      value={editingExperience.organization_website_url || ''}
                      onChange={(e) => setEditingExperience({ ...editingExperience, organization_website_url: e.target.value })}
                      placeholder="https://example.com"
                      className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1">Organization Description</label>
                  <input
                    type="text"
                    value={editingExperience.organization_description || ''}
                    onChange={(e) => setEditingExperience({ ...editingExperience, organization_description: e.target.value })}
                    placeholder="Brief background about the organization or student chapter"
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* 2. Classification & Dates */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 border-b border-[#E2E8F0] pb-1">
                  2. Classification, Location & Duration
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">Category</label>
                    <select
                      value={editingExperience.category || 'Professional'}
                      onChange={(e) => setEditingExperience({ ...editingExperience, category: e.target.value })}
                      className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    >
                      {EXPERIENCE_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">Experience Type</label>
                    <select
                      value={editingExperience.experience_type || 'Full-time'}
                      onChange={(e) => setEditingExperience({ ...editingExperience, experience_type: e.target.value })}
                      className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    >
                      {EXPERIENCE_TYPES.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">Location</label>
                    <input
                      type="text"
                      value={editingExperience.location || ''}
                      onChange={(e) => setEditingExperience({ ...editingExperience, location: e.target.value })}
                      placeholder="e.g. Vadlamudi, AP, India"
                      className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">
                      Start Date <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={editingExperience.start_date || ''}
                      onChange={(e) => setEditingExperience({ ...editingExperience, start_date: e.target.value })}
                      className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">End Date</label>
                    <input
                      type="date"
                      disabled={Boolean(editingExperience.is_current)}
                      value={editingExperience.end_date || ''}
                      onChange={(e) => setEditingExperience({ ...editingExperience, end_date: e.target.value })}
                      className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500 disabled:opacity-40"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-6 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer text-sm text-[#334155]">
                    <input
                      type="checkbox"
                      checked={Boolean(editingExperience.is_current)}
                      onChange={(e) =>
                        setEditingExperience({
                          ...editingExperience,
                          is_current: e.target.checked,
                          end_date: e.target.checked ? null : editingExperience.end_date,
                        })
                      }
                      className="rounded bg-[#F8FAFC] border-[#E2E8F0] text-emerald-600 focus:ring-0 w-4 h-4"
                    />
                    <span>Currently Active / Ongoing</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-sm text-[#334155]">
                    <input
                      type="checkbox"
                      checked={Boolean(editingExperience.is_featured)}
                      onChange={(e) => setEditingExperience({ ...editingExperience, is_featured: e.target.checked })}
                      className="rounded bg-[#F8FAFC] border-[#E2E8F0] text-emerald-600 focus:ring-0 w-4 h-4"
                    />
                    <span>Featured in Showcase</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-sm text-[#334155]">
                    <input
                      type="checkbox"
                      checked={editingExperience.is_visible !== false}
                      onChange={(e) => setEditingExperience({ ...editingExperience, is_visible: e.target.checked })}
                      className="rounded bg-[#F8FAFC] border-[#E2E8F0] text-emerald-600 focus:ring-0 w-4 h-4"
                    />
                    <span>Visible in Public Portfolio</span>
                  </label>
                </div>
              </div>

              {/* 3. Description & Narrative */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 border-b border-[#E2E8F0] pb-1">
                  3. Description & Summary
                </h3>
                <textarea
                  rows={3}
                  value={editingExperience.description || ''}
                  onChange={(e) => setEditingExperience({ ...editingExperience, description: e.target.value })}
                  placeholder="Summarize the core focus, context, and role mission..."
                  className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* 4. Responsibilities */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 border-b border-[#E2E8F0] pb-1">
                  4. Responsibilities
                </h3>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={respInput}
                    onChange={(e) => setRespInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addResp();
                      }
                    }}
                    placeholder="e.g. Architected internal student portal prototypes"
                    className="flex-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={addResp}
                    className="px-4 py-2 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] text-sm font-medium rounded-lg"
                  >
                    Add
                  </button>
                </div>

                <div className="space-y-2">
                  {(editingExperience.responsibilities || []).map((resp, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs text-[#0F172A]"
                    >
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        {resp}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeResp(idx)}
                        className="text-[#64748B] hover:text-rose-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* 5. Achievements */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 border-b border-[#E2E8F0] pb-1">
                  5. Verified Key Achievements
                </h3>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={achieveInput}
                    onChange={(e) => setAchieveInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addAchieve();
                      }
                    }}
                    placeholder="e.g. Coordinated technical events engaging 150+ student participants"
                    className="flex-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={addAchieve}
                    className="px-4 py-2 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] text-sm font-medium rounded-lg"
                  >
                    Add
                  </button>
                </div>

                <div className="space-y-2">
                  {(editingExperience.achievements || []).map((ach, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs text-[#0F172A]"
                    >
                      <span className="flex items-center gap-2">
                        <Star className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        {ach}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeAchieve(idx)}
                        className="text-[#64748B] hover:text-rose-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* 6. Technologies & Related Skills */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 border-b border-[#E2E8F0] pb-1">
                  6. Technologies & Related Skills
                </h3>
                {/* Tech Tools */}
                <div>
                  <label className="block text-xs font-medium text-[#64748B] mb-1">Technologies Used</label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={techInput}
                      onChange={(e) => setTechInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addTech();
                        }
                      }}
                      placeholder="e.g. TypeScript, React, Docker"
                      className="flex-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-1.5 text-xs text-[#0F172A]"
                    />
                    <button
                      type="button"
                      onClick={addTech}
                      className="px-3 py-1.5 bg-[#F1F5F9] text-[#0F172A] text-xs rounded-lg"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 p-2 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] min-h-10">
                    {(editingExperience.technologies || []).map((t) => (
                      <span
                        key={t}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white border border-[#E2E8F0] text-[#0F172A] text-xs"
                      >
                        <TechIcon name={t} className="w-3 h-3 text-emerald-600" />
                        {t}
                        <button type="button" onClick={() => removeTech(t)} className="text-[#64748B] hover:text-rose-600 ml-1">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Related Skills */}
                <div>
                  <label className="block text-xs font-medium text-[#64748B] mb-1">Related Skills</label>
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
                      placeholder="e.g. Team Leadership, Mentorship"
                      className="flex-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-1.5 text-xs text-[#0F172A]"
                    />
                    <button
                      type="button"
                      onClick={addSkill}
                      className="px-3 py-1.5 bg-[#F1F5F9] text-[#0F172A] text-xs rounded-lg"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 p-2 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] min-h-10">
                    {(editingExperience.related_skills || []).map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white border border-[#E2E8F0] text-[#0F172A] text-xs"
                      >
                        {s}
                        <button type="button" onClick={() => removeSkill(s)} className="text-[#64748B] hover:text-rose-600 ml-1">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* 7. Related Projects & Documents */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 border-b border-[#E2E8F0] pb-1">
                  7. Related Projects & Documentation
                </h3>
                {/* Related Projects */}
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
                      placeholder="e.g. Full-Stack Developer CMS & Admin Portal"
                      className="flex-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-1.5 text-xs text-[#0F172A]"
                    />
                    <button
                      type="button"
                      onClick={addProject}
                      className="px-3 py-1.5 bg-[#F1F5F9] text-[#0F172A] text-xs rounded-lg"
                    >
                      Link
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 p-2 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] min-h-10">
                    {(editingExperience.related_projects || []).map((p) => (
                      <span
                        key={p}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white border border-[#E2E8F0] text-[#0F172A] text-xs"
                      >
                        {p}
                        <button type="button" onClick={() => removeProject(p)} className="text-[#64748B] hover:text-rose-600 ml-1">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Documents / Certificates */}
                <div>
                  <label className="block text-xs font-medium text-[#64748B] mb-1">Supporting Documents & URLs</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-2">
                    <input
                      type="text"
                      value={docTitleInput}
                      onChange={(e) => setDocTitleInput(e.target.value)}
                      placeholder="Document title"
                      className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-1.5 text-xs text-[#0F172A]"
                    />
                    <input
                      type="url"
                      value={docUrlInput}
                      onChange={(e) => setDocUrlInput(e.target.value)}
                      placeholder="File / certificate URL"
                      className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-1.5 text-xs text-[#0F172A]"
                    />
                    <button
                      type="button"
                      onClick={addDocument}
                      className="px-3 py-1.5 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] text-xs font-medium rounded-lg"
                    >
                      Attach
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {(editingExperience.documents || []).map((doc, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs text-[#334155]"
                      >
                        <span className="truncate">{doc.title}</span>
                        <button
                          type="button"
                          onClick={() => removeDocument(idx)}
                          className="text-[#64748B] hover:text-rose-600"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Drawer Footer Actions */}
              <div className="sticky bottom-0 bg-white border-t border-[#E2E8F0] pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingExperience(null)}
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
                  {isSaving ? 'Saving...' : 'Save Experience'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminExperiencePage;
