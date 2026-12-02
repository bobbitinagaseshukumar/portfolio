import React, { useState, useEffect, useMemo } from 'react';
import {
  FolderKanban,
  Plus,
  Search,
  Filter,
  Eye,
  Edit2,
  Trash2,
  Copy,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  Layers,
  CheckCircle2,
  Clock,
  RefreshCw,
  X,
  Save,
  Image as ImageIcon,
  Smartphone,
  Tablet,
  Monitor,
  AlertTriangle,
  Star,
  Film,
  FileText,
  Link2,
  Lightbulb,
  Sliders,
} from 'lucide-react';
import { projectsService } from '../../services/projectsService';
import type { ProjectRecord, ProjectCategory, ProjectImage } from '../../services/projectsService';
import TechIcon from '../../components/TechIcon';
import { UniversalUploadField } from '../components/UniversalUploadField';
import { UniversalGalleryUploader } from '../components/UniversalGalleryUploader';
import { ProjectIdeasPanel } from '../components/ProjectIdeasPanel';
import { PdfViewerModal } from '../components/PdfViewerModal';

export const AdminProjectsPage: React.FC = () => {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [categories, setCategories] = useState<ProjectCategory[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Modals state
  const [pageView, setPageView] = useState<'catalog' | 'ideas'>('catalog');
  const [drawerTab, setDrawerTab] = useState<'overview' | 'images' | 'videos' | 'documents' | 'visibility'>('overview');
  const [editingProject, setEditingProject] = useState<Partial<ProjectRecord> | null>(null);
  const [previewProject, setPreviewProject] = useState<ProjectRecord | null>(null);
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState<boolean>(false);
  const [deleteConfirmationId, setDeleteConfirmationId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [pdfPreview, setPdfPreview] = useState<{ id: string; title: string; url: string } | null>(null);

  // Nested media/links input helpers
  const [videoForm, setVideoForm] = useState({ title: '', video_url: '', source_type: 'custom_url', duration_label: '', is_featured: false });
  const [docForm, setDocForm] = useState({ title: '', file_url: '', is_private: false });
  const [linkForm, setLinkForm] = useState({ label: '', url: '', icon_key: 'github' });

  // Form input helper states
  const [techInput, setTechInput] = useState<string>('');
  const [featureInput, setFeatureInput] = useState<string>('');

  // Category modal helper state
  const [newCatName, setNewCatName] = useState<string>('');
  const [newCatDesc, setNewCatDesc] = useState<string>('');

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const [pData, cData] = await Promise.all([
        projectsService.getAllProjectsAdmin(),
        projectsService.getCategories(),
      ]);
      setProjects(pData);
      setCategories(cData);
    } catch (err: any) {
      setError(err.message || 'Failed to load projects');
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

  // Filtered List
  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchesSearch =
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.technologies?.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory =
        selectedCategory === 'all' ||
        p.category_id === selectedCategory ||
        p.category?.toLowerCase() === selectedCategory.toLowerCase();

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'published' && p.status === 'published' && !p.is_archived) ||
        (statusFilter === 'draft' && (p.is_draft || p.status === 'draft')) ||
        (statusFilter === 'archived' && (p.is_archived || p.status === 'archived')) ||
        (statusFilter === 'featured' && p.is_featured);

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [projects, searchQuery, selectedCategory, statusFilter]);

  // Metrics
  const metrics = useMemo(() => {
    return {
      total: projects.length,
      published: projects.filter((p) => p.status === 'published' && !p.is_archived && p.is_visible).length,
      drafts: projects.filter((p) => p.is_draft || p.status === 'draft').length,
      featured: projects.filter((p) => p.is_featured).length,
      categoriesCount: categories.length,
    };
  }, [projects, categories]);

  // Reorder Handlers
  const handleMove = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= projects.length) return;

    const newOrder = [...projects];
    const [moved] = newOrder.splice(index, 1);
    newOrder.splice(targetIndex, 0, moved);

    setProjects(newOrder);
    try {
      await projectsService.reorderProjects(newOrder.map((p) => p.id));
      triggerSuccess('Project display order updated');
    } catch (err: any) {
      setError(err.message || 'Failed to update order');
      loadData();
    }
  };

  // Duplicate Project
  const handleDuplicate = async (id: string) => {
    try {
      const duplicated = await projectsService.duplicateProject(id);
      setProjects((prev) => [...prev, duplicated]);
      triggerSuccess(`Duplicated as draft: "${duplicated.title}"`);
    } catch (err: any) {
      setError(err.message || 'Failed to duplicate project');
    }
  };

  // Delete Project
  const handleDelete = async (id: string) => {
    try {
      await projectsService.deleteProject(id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
      setDeleteConfirmationId(null);
      triggerSuccess('Project successfully deleted');
    } catch (err: any) {
      setError(err.message || 'Failed to delete project');
    }
  };

  // Restore Defaults
  const handleRestoreDefaults = async () => {
    if (!window.confirm('Restore baseline portfolio projects? Existing custom projects will be replaced.')) return;
    try {
      const restored = await projectsService.restoreDefaults();
      setProjects(restored);
      triggerSuccess('Default baseline projects restored');
    } catch (err: any) {
      setError(err.message || 'Failed to restore defaults');
    }
  };

  // Open Form Drawer
  const openCreateModal = () => {
    const defaultCat = categories[0] || { id: 'cat-fullstack', name: 'Full-Stack Web' };
    setEditingProject({
      title: '',
      slug: '',
      tagline: '',
      description: '',
      detailed_description: '',
      category_id: defaultCat.id,
      category: defaultCat.name,
      thumbnail_url: '',
      cover_image_url: '',
      github_url: '',
      live_url: '',
      demo_video_url: '',
      project_status: 'completed',
      show_status: true,
      challenges: '',
      solutions: '',
      responsibilities: '',
      future_improvements: '',
      is_featured: false,
      is_visible: true,
      show_on_homepage: true,
      show_on_projects_page: true,
      is_draft: false,
      is_archived: false,
      status: 'published',
      display_settings: {
        showThumbnail: true,
        showGallery: true,
        showVideos: true,
        showDocuments: true,
        showTechStack: true,
        showStatusBadge: true,
        showLinks: true,
        showCaseStudy: true,
      },
      technologies: ['TypeScript', 'React'],
      features: [],
      images: [],
      videos: [],
      documents: [],
      links: [],
    });
    setDrawerTab('overview');
    setTechInput('');
    setFeatureInput('');
  };

  const openEditModal = (proj: ProjectRecord) => {
    setEditingProject({ ...JSON.parse(JSON.stringify(proj)) });
    setDrawerTab('overview');
    setTechInput('');
    setFeatureInput('');
  };

  // Save Project (Create / Update)
  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject || !editingProject.title || !editingProject.description) {
      setError('Title and description are required fields');
      return;
    }

    setIsSaving(true);
    try {
      const payload: Partial<ProjectRecord> = {
        ...editingProject,
        category: categories.find((c) => c.id === editingProject.category_id)?.name || editingProject.category,
      };

      if (editingProject.id) {
        const updated = await projectsService.updateProject(editingProject.id, payload);
        setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        triggerSuccess(`Updated "${updated.title}"`);
      } else {
        const created = await projectsService.createProject(payload);
        setProjects((prev) => [...prev, created]);
        triggerSuccess(`Created "${created.title}"`);
      }
      setEditingProject(null);
    } catch (err: any) {
      setError(err.message || 'Failed to save project');
    } finally {
      setIsSaving(false);
    }
  };

  // Add Tag / Tech / Feature Helpers
  const addTech = () => {
    if (!techInput.trim() || !editingProject) return;
    const current = editingProject.technologies || [];
    if (!current.includes(techInput.trim())) {
      setEditingProject({
        ...editingProject,
        technologies: [...current, techInput.trim()],
      });
    }
    setTechInput('');
  };

  const removeTech = (item: string) => {
    if (!editingProject) return;
    setEditingProject({
      ...editingProject,
      technologies: (editingProject.technologies || []).filter((t) => t !== item),
    });
  };

  const addFeature = () => {
    if (!featureInput.trim() || !editingProject) return;
    const current = editingProject.features || [];
    setEditingProject({
      ...editingProject,
      features: [...current, featureInput.trim()],
    });
    setFeatureInput('');
  };

  const removeFeature = (idx: number) => {
    if (!editingProject) return;
    const current = [...(editingProject.features || [])];
    current.splice(idx, 1);
    setEditingProject({ ...editingProject, features: current });
  };


  // Category Add
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      const created = await projectsService.createCategory({
        name: newCatName.trim(),
        description: newCatDesc.trim(),
      });
      setCategories((prev) => [...prev, created]);
      setNewCatName('');
      setNewCatDesc('');
      triggerSuccess(`Created category "${created.name}"`);
    } catch (err: any) {
      setError(err.message || 'Failed to create category');
    }
  };

  const handleDeleteCategory = async (catId: string) => {
    if (categories.length <= 1) {
      alert('Cannot delete the last category.');
      return;
    }
    if (!window.confirm('Delete category? Projects under this category will be reassigned safely.')) return;
    try {
      await projectsService.deleteCategory(catId);
      setCategories((prev) => prev.filter((c) => c.id !== catId));
      loadData();
      triggerSuccess('Category deleted and projects reassigned');
    } catch (err: any) {
      setError(err.message || 'Failed to delete category');
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-600">
              <FolderKanban className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">Project Management</h1>
              <p className="text-sm text-[#64748B] mt-1">
                Manage showcase portfolio projects, detailed case studies, technical stacks, gallery images & live links.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center bg-[#F1F5F9] p-1 rounded-xl border border-[#CBD5E1]">
            <button
              type="button"
              onClick={() => setPageView('catalog')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                pageView === 'catalog' ? 'bg-white text-[#0F172A] shadow-2xs' : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <FolderKanban className="w-3.5 h-3.5 text-emerald-600" />
              Projects Catalog ({projects.length})
            </button>
            <button
              type="button"
              onClick={() => setPageView('ideas')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                pageView === 'ideas' ? 'bg-white text-[#0F172A] shadow-2xs' : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
              Ideas &amp; Case Studies
            </button>
          </div>
          <button
            onClick={() => setIsCategoryModalOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#334155] border border-[#CBD5E1] text-sm font-medium transition-colors flex items-center gap-2"
          >
            <Layers className="w-4 h-4 text-emerald-600" />
            Categories ({categories.length})
          </button>
          <button
            onClick={handleRestoreDefaults}
            className="px-3.5 py-2 rounded-lg bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] border border-[#CBD5E1] text-sm font-medium transition-colors flex items-center gap-2"
            title="Restore initial 3 portfolio baseline projects"
          >
            <RefreshCw className="w-4 h-4" />
            Restore Baseline
          </button>
          <button
            onClick={openCreateModal}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm transition-all shadow-lg shadow-emerald-600/20 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add New Project
          </button>
        </div>
      </div>

      {pageView === 'ideas' && (
        <ProjectIdeasPanel
          onSuccess={triggerSuccess}
          onError={(m) => setError(m)}
          onConvertToProject={(draft) => {
            setPageView('catalog');
            setEditingProject({
              ...draft,
              category_id: categories[0]?.id,
              category: categories[0]?.name || 'Full-Stack Web',
              is_visible: true,
              show_on_homepage: true,
              show_on_projects_page: true,
            });
            setDrawerTab('overview');
          }}
        />
      )}

      {pageView === 'catalog' && (
        <>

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
          <span className="text-xs font-medium text-[#64748B] uppercase tracking-wider">Total Projects</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-[#0F172A]">{metrics.total}</span>
            <FolderKanban className="w-5 h-5 text-[#64748B]" />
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
          <span className="text-xs font-medium text-amber-600 uppercase tracking-wider">Drafts</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-amber-600">{metrics.drafts}</span>
            <Clock className="w-5 h-5 text-amber-500/60" />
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
          <span className="text-xs font-medium text-blue-600 uppercase tracking-wider">Categories</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-blue-600">{metrics.categoriesCount}</span>
            <Layers className="w-5 h-5 text-blue-500/60" />
          </div>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            placeholder="Search projects by title, description, tech..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg pl-10 pr-4 py-2 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-emerald-500/50"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Category Dropdown */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#64748B]" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#334155] focus:outline-none focus:border-emerald-500/50"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Tabs */}
          <div className="flex items-center bg-[#F8FAFC] p-1 rounded-lg border border-[#E2E8F0] text-xs">
            {['all', 'published', 'draft', 'featured', 'archived'].map((st) => (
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

      {/* Project Card Listing */}
      {isLoading ? (
        <div className="py-20 text-center text-[#64748B] flex flex-col items-center justify-center gap-3">
          <RefreshCw className="w-8 h-8 animate-spin text-emerald-500" />
          <span>Loading project records...</span>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-[#E2E8F0] rounded-xl p-8 bg-white">
          <FolderKanban className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-[#334155]">No projects match the current filter</h3>
          <p className="text-sm text-[#64748B] mt-1">Try clearing your search query or add a new project showcase.</p>
          <button
            onClick={openCreateModal}
            className="mt-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium rounded-lg inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add Project
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredProjects.map((project, index) => (
            <div
              key={project.id}
              className={`bg-white border rounded-xl p-5 transition-all flex flex-col lg:flex-row gap-5 items-start lg:items-center justify-between ${
                project.is_featured
                  ? 'border-purple-500/30 shadow-lg shadow-purple-950/20'
                  : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
              } ${project.is_draft ? 'opacity-85' : ''}`}
            >
              {/* Left / Thumbnail + Core Details */}
              <div className="flex flex-col sm:flex-row gap-4 items-start w-full lg:w-2/3">
                {/* Thumbnail Image */}
                <div className="relative w-full sm:w-44 h-28 rounded-lg overflow-hidden bg-[#F8FAFC] border border-[#E2E8F0] flex-shrink-0 flex items-center justify-center">
                  {project.thumbnail_url || project.cover_image_url ? (
                    <img
                      src={project.thumbnail_url || project.cover_image_url}
                      alt={project.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-8 h-8 text-gray-700" />
                  )}
                  {project.is_featured && (
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-semibold bg-purple-500 text-white flex items-center gap-1 shadow">
                      <Star className="w-2.5 h-2.5 fill-current" /> Featured
                    </span>
                  )}
                </div>

                {/* Details */}
                <div className="space-y-2 flex-grow min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 text-xs rounded-full font-medium bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                      {project.category || 'Full-Stack'}
                    </span>

                    {/* Status Pill */}
                    {project.is_draft || project.status === 'draft' ? (
                      <span className="px-2 py-0.5 text-[11px] rounded-full font-semibold bg-amber-500/10 text-amber-600 border border-amber-500/20">
                        Draft
                      </span>
                    ) : project.is_archived || project.status === 'archived' ? (
                      <span className="px-2 py-0.5 text-[11px] rounded-full font-semibold bg-gray-500/10 text-[#64748B] border border-gray-500/20">
                        Archived
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 text-[11px] rounded-full font-semibold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                        Published
                      </span>
                    )}

                    {project.show_status && (
                      <span className="text-[11px] text-[#64748B] capitalize px-1.5 py-0.5 bg-[#F1F5F9] rounded">
                        ● {project.project_status.replace('_', ' ')}
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-[#0F172A] tracking-tight truncate">{project.title}</h3>
                  <p className="text-xs text-[#64748B] line-clamp-2 leading-relaxed">{project.description}</p>

                  {/* Technologies Badges */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {(project.technologies || []).slice(0, 5).map((tech) => (
                      <span
                        key={tech}
                        className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] rounded bg-[#F8FAFC] border border-[#E2E8F0] text-[#334155]"
                      >
                        <TechIcon name={tech} className="w-3 h-3 text-emerald-600" />
                        {tech}
                      </span>
                    ))}
                    {(project.technologies || []).length > 5 && (
                      <span className="text-[10px] text-[#64748B]">
                        +{(project.technologies || []).length - 5} more
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Right / Actions & Order */}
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
                    disabled={index === projects.length - 1}
                    className="p-2 text-[#64748B] hover:text-[#0F172A] disabled:opacity-30 border-l border-[#E2E8F0] transition-colors"
                    title="Move down in order"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>

                {/* Preview */}
                <button
                  onClick={() => setPreviewProject(project)}
                  className="p-2 text-[#64748B] hover:text-white bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg transition-colors"
                  title="Multi-device live preview"
                >
                  <Eye className="w-4 h-4" />
                </button>

                {/* Duplicate */}
                <button
                  onClick={() => handleDuplicate(project.id)}
                  className="p-2 text-[#64748B] hover:text-sky-600 bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg transition-colors"
                  title="Duplicate as new draft copy"
                >
                  <Copy className="w-4 h-4" />
                </button>

                {/* Edit */}
                <button
                  onClick={() => openEditModal(project)}
                  className="p-2 text-[#64748B] hover:text-emerald-600 bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg transition-colors"
                  title="Edit project details"
                >
                  <Edit2 className="w-4 h-4" />
                </button>

                {/* Delete */}
                <button
                  onClick={() => setDeleteConfirmationId(project.id)}
                  className="p-2 text-[#64748B] hover:text-rose-600 bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg transition-colors"
                  title="Delete project"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
        </>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmationId && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-600">
              <AlertTriangle className="w-6 h-6 flex-shrink-0" />
              <h3 className="text-lg font-bold text-[#0F172A]">Delete Project</h3>
            </div>
            <p className="text-sm text-[#334155]">
              Are you sure you want to permanently delete this project? Shared technologies and skills will remain safe.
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
      {previewProject && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-md flex flex-col p-4 sm:p-6 overflow-hidden">
          {/* Preview Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-[#0F172A]">Live Project Preview:</span>
              <span className="text-sm text-emerald-600 font-medium">{previewProject.title}</span>
              {previewProject.is_draft && (
                <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-600 border border-amber-500/30">
                  Draft Mode
                </span>
              )}
            </div>

            {/* Viewport Switcher */}
            <div className="flex items-center gap-2 bg-white border border-[#E2E8F0] p-1 rounded-lg">
              <button
                onClick={() => setPreviewViewport('desktop')}
                className={`p-1.5 rounded ${previewViewport === 'desktop' ? 'bg-emerald-600 text-white' : 'text-[#64748B]'}`}
                title="Desktop (1200px)"
              >
                <Monitor className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPreviewViewport('tablet')}
                className={`p-1.5 rounded ${previewViewport === 'tablet' ? 'bg-emerald-600 text-white' : 'text-[#64748B]'}`}
                title="Tablet (768px)"
              >
                <Tablet className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPreviewViewport('mobile')}
                className={`p-1.5 rounded ${previewViewport === 'mobile' ? 'bg-emerald-600 text-white' : 'text-[#64748B]'}`}
                title="Mobile (375px)"
              >
                <Smartphone className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => setPreviewProject(null)}
              className="p-1.5 text-[#64748B] hover:text-[#0F172A] rounded-lg bg-[#F1F5F9]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Preview Stage Container */}
          <div className="flex-1 overflow-auto flex items-center justify-center p-4">
            <div
              className={`bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-y-auto max-h-[85vh] transition-all duration-300 p-6 ${
                previewViewport === 'desktop'
                  ? 'w-[1100px]'
                  : previewViewport === 'tablet'
                  ? 'w-[768px]'
                  : 'w-[375px]'
              }`}
            >
              {/* Hero Image */}
              <div className="w-full h-64 rounded-xl overflow-hidden bg-white mb-6 border border-[#E2E8F0] relative">
                {previewProject.cover_image_url || previewProject.thumbnail_url ? (
                  <img
                    src={previewProject.cover_image_url || previewProject.thumbnail_url}
                    alt={previewProject.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-700">
                    <ImageIcon className="w-12 h-12" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                  <span className="px-3 py-1 bg-emerald-500/20 backdrop-blur-md text-emerald-700 border border-emerald-500/30 rounded-full text-xs font-semibold">
                    {previewProject.category}
                  </span>
                  {previewProject.show_status && (
                    <span className="px-2.5 py-0.5 bg-slate-900/45 backdrop-blur text-[#334155] rounded text-xs">
                      ● {previewProject.project_status}
                    </span>
                  )}
                </div>
              </div>

              {/* Title & Tagline */}
              <h2 className="text-2xl font-bold text-[#0F172A] mb-2">{previewProject.title}</h2>
              {previewProject.tagline && (
                <p className="text-emerald-600 text-sm font-medium mb-4">{previewProject.tagline}</p>
              )}
              <p className="text-[#334155] text-sm leading-relaxed mb-6">{previewProject.description}</p>

              {/* Tech Badges */}
              <div className="mb-6">
                <h4 className="text-xs uppercase tracking-wider text-[#64748B] font-semibold mb-2">Technologies</h4>
                <div className="flex flex-wrap gap-2">
                  {(previewProject.technologies || []).map((t) => (
                    <span
                      key={t}
                      className="px-2.5 py-1 text-xs rounded-md bg-white border border-[#E2E8F0] text-[#0F172A] flex items-center gap-1.5"
                    >
                      <TechIcon name={t} className="w-3.5 h-3.5 text-emerald-600" />
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Key Features */}
              {previewProject.features && previewProject.features.length > 0 && (
                <div className="mb-6 bg-white p-4 rounded-xl border border-[#E2E8F0]">
                  <h4 className="text-xs uppercase tracking-wider text-[#64748B] font-semibold mb-3">Key Highlights</h4>
                  <ul className="space-y-2 text-sm text-[#334155]">
                    {previewProject.features.map((feat, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Challenges & Solutions */}
              {(previewProject.challenges || previewProject.solutions) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  {previewProject.challenges && (
                    <div className="p-4 bg-white border border-[#E2E8F0] rounded-xl">
                      <h5 className="text-xs font-semibold text-amber-600 uppercase tracking-wider mb-1.5">Engineering Challenge</h5>
                      <p className="text-xs text-[#334155] leading-relaxed">{previewProject.challenges}</p>
                    </div>
                  )}
                  {previewProject.solutions && (
                    <div className="p-4 bg-white border border-[#E2E8F0] rounded-xl">
                      <h5 className="text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-1.5">Architectural Solution</h5>
                      <p className="text-xs text-[#334155] leading-relaxed">{previewProject.solutions}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 pt-4 border-t border-[#E2E8F0]">
                {previewProject.live_url && (
                  <a
                    href={previewProject.live_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-medium inline-flex items-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Live Deployment
                  </a>
                )}
                {previewProject.github_url && (
                  <a
                    href={previewProject.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] rounded-lg text-xs font-medium inline-flex items-center gap-1.5 border border-[#CBD5E1]"
                  >
                    GitHub Repository
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit / Create Drawer Modal (Full Form) */}
      {editingProject && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex justify-end">
          <div className="bg-white border-l border-[#E2E8F0] w-full max-w-3xl h-full flex flex-col shadow-2xl">
            {/* Drawer Header */}
            <div className="p-5 border-b border-[#E2E8F0] flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#0F172A]">
                  {editingProject.id ? 'Edit Project' : 'Add New Portfolio Project'}
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Complete technical specification, multi-media gallery, videos, PDFs, links &amp; display settings.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                className="p-1.5 text-[#64748B] hover:text-[#0F172A] rounded-lg bg-[#F1F5F9]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Tab Bar */}
            <div className="flex items-center gap-1 px-5 pt-2.5 border-b border-[#E2E8F0] bg-[#F8FAFC] overflow-x-auto shrink-0">
              {(
                [
                  { id: 'overview', label: 'Details & Case Study', icon: FolderKanban },
                  { id: 'images', label: `Images & Crop (${(editingProject.images || []).length})`, icon: ImageIcon },
                  { id: 'videos', label: `Videos (${(editingProject.videos || []).length})`, icon: Film },
                  { id: 'documents', label: `Documents (${(editingProject.documents || []).length})`, icon: FileText },
                  { id: 'visibility', label: 'Links & Visibility', icon: Sliders },
                ] as const
              ).map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDrawerTab(t.id)}
                    className={`px-3 py-2 text-xs font-semibold border-b-2 flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                      drawerTab === t.id
                        ? 'border-emerald-600 text-emerald-700 bg-white rounded-t-lg'
                        : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Drawer Form Body */}
            <form onSubmit={handleSaveProject} className="flex-1 overflow-y-auto p-6 space-y-6">
              {drawerTab === 'overview' && (
                <>
              {/* 1. Basic Info */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 border-b border-[#E2E8F0] pb-1">
                  1. Project Identification
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">
                      Project Title <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={editingProject.title || ''}
                      onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                      placeholder="e.g. Real-Time 3D Hulk Ground Smash"
                      className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">URL Slug</label>
                    <input
                      type="text"
                      value={editingProject.slug || ''}
                      onChange={(e) => setEditingProject({ ...editingProject, slug: e.target.value })}
                      placeholder="hulk-3d-ground-smash"
                      className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1">Tagline</label>
                  <input
                    type="text"
                    value={editingProject.tagline || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, tagline: e.target.value })}
                    placeholder="Short punchy 1-line summary"
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1">
                    Short Description <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={editingProject.description || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                    placeholder="Card summary shown in portfolio listing"
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1">Detailed Case Study</label>
                  <textarea
                    rows={4}
                    value={editingProject.detailed_description || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, detailed_description: e.target.value })}
                    placeholder="In-depth narrative, problem statement, and technical architecture"
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* 2. Classification & Lifecycle */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 border-b border-[#E2E8F0] pb-1">
                  2. Classification & Status
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">Category</label>
                    <select
                      value={editingProject.category_id || ''}
                      onChange={(e) => {
                        const cat = categories.find((c) => c.id === e.target.value);
                        setEditingProject({
                          ...editingProject,
                          category_id: e.target.value,
                          category: cat?.name || 'Uncategorized',
                        });
                      }}
                      className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">Project Status</label>
                    <select
                      value={editingProject.project_status || 'completed'}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, project_status: e.target.value as any })
                      }
                      className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500 capitalize"
                    >
                      <option value="completed">Completed</option>
                      <option value="in_progress">In Progress</option>
                      <option value="planning">Planning</option>
                      <option value="maintenance">Maintenance</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">Publish Lifecycle</label>
                    <select
                      value={editingProject.status || 'published'}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          status: e.target.value as any,
                          is_draft: e.target.value === 'draft',
                          is_archived: e.target.value === 'archived',
                        })
                      }
                      className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft (Private)</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                </div>

                {/* Toggles */}
                <div className="flex flex-wrap gap-6 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer text-sm text-[#334155]">
                    <input
                      type="checkbox"
                      checked={Boolean(editingProject.is_featured)}
                      onChange={(e) => setEditingProject({ ...editingProject, is_featured: e.target.checked })}
                      className="rounded bg-[#F8FAFC] border-[#E2E8F0] text-emerald-600 focus:ring-0 w-4 h-4"
                    />
                    <span>Featured in Hero/Showcase</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-sm text-[#334155]">
                    <input
                      type="checkbox"
                      checked={editingProject.is_visible !== false}
                      onChange={(e) => setEditingProject({ ...editingProject, is_visible: e.target.checked })}
                      className="rounded bg-[#F8FAFC] border-[#E2E8F0] text-emerald-600 focus:ring-0 w-4 h-4"
                    />
                    <span>Visible in Public Catalog</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-sm text-[#334155]">
                    <input
                      type="checkbox"
                      checked={editingProject.show_status !== false}
                      onChange={(e) => setEditingProject({ ...editingProject, show_status: e.target.checked })}
                      className="rounded bg-[#F8FAFC] border-[#E2E8F0] text-emerald-600 focus:ring-0 w-4 h-4"
                    />
                    <span>Show Status Badge</span>
                  </label>
                </div>
              </div>

                </>
              )}

              {drawerTab === 'overview' && null}
              {drawerTab === 'images' && (
              <div className="space-y-6">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 border-b border-[#E2E8F0] pb-1">
                  Thumbnail, Banner &amp; Multi-Image Gallery (Mandatory Crop Enabled)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <UniversalUploadField
                      label="Thumbnail Image"
                      helperText="Grid preview card image (16:9 / 4:3 / 3:2)"
                      type="image"
                      aspectRatio="16:9"
                      allowPresets={['16:9', '4:3', '3:2', '1:1', 'free']}
                      sectionContext="Projects"
                      value={editingProject.thumbnail_url || ''}
                      onChange={(url) => setEditingProject({ ...editingProject, thumbnail_url: url })}
                    />
                  </div>
                  <div>
                    <UniversalUploadField
                      label="Cover Image / Banner"
                      helperText="Wide showcase hero banner (16:9)"
                      type="image"
                      aspectRatio="16:9"
                      allowPresets={['16:9', 'free']}
                      sectionContext="Projects"
                      value={editingProject.cover_image_url || ''}
                      onChange={(url) => setEditingProject({ ...editingProject, cover_image_url: url })}
                    />
                  </div>
                </div>
                <UniversalGalleryUploader
                  label="Project Gallery & Screenshots"
                  sectionContext="Project Gallery"
                  aspectRatio="16:9"
                  items={(editingProject.images || []).map((img, idx) => ({
                    id: img.id || `img-${idx}`,
                    url: img.image_url,
                    caption: img.caption || '',
                    altText: img.alt_text || '',
                    isCover: Boolean(img.is_cover),
                    order: img.display_order ?? idx,
                  }))}
                  onChange={async (items) => {
                    const prevImages = editingProject.images || [];
                    const prevIds = new Set(prevImages.map((p) => p.id));
                    const nextIds = new Set(items.map((i) => i.id));
                    if (editingProject.id) {
                      for (const oldImg of prevImages) {
                        if (!nextIds.has(oldImg.id) && oldImg.id && !oldImg.id.startsWith('img-')) {
                          try {
                            await projectsService.deleteProjectImage(editingProject.id, oldImg.id);
                          } catch {}
                        }
                      }
                      for (const item of items) {
                        if (!prevIds.has(item.id) || item.id.startsWith('img-')) {
                          try {
                            const saved = await projectsService.uploadProjectImage(editingProject.id, {
                              imageUrl: item.url,
                              altText: item.altText || editingProject.title || 'Project image',
                              caption: item.caption || '',
                              isCover: Boolean(item.isCover),
                            });
                            item.id = saved.id;
                          } catch {}
                        }
                      }
                    }
                    const updatedImages: ProjectImage[] = items.map((item, idx) => ({
                      id: item.id,
                      project_id: editingProject.id || '',
                      image_url: item.url,
                      alt_text: item.altText || editingProject.title || 'Project image',
                      caption: item.caption || '',
                      is_cover: Boolean(item.isCover),
                      display_order: idx,
                    }));
                    const coverItem = items.find((i) => i.isCover);
                    setEditingProject({
                      ...editingProject,
                      images: updatedImages,
                      cover_image_url: coverItem ? coverItem.url : editingProject.cover_image_url,
                    });
                  }}
                />
              </div>
              )}

              {drawerTab === 'videos' && (
                <div className="space-y-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 border-b border-[#E2E8F0] pb-1">
                    Project Demo Videos &amp; Walk-throughs
                  </h3>
                  <UniversalUploadField
                    label="Primary Demo Video URL"
                    helperText="Direct MP4/WebM streaming URL or YouTube/Vimeo/Loom link"
                    type="video"
                    sectionContext="Projects"
                    value={editingProject.demo_video_url || ''}
                    onChange={(url) => setEditingProject({ ...editingProject, demo_video_url: url })}
                  />

                  <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
                    <div className="text-xs font-bold text-[#0F172A]">Add Video to Multi-Video Showcase</div>
                    {!editingProject.id && (
                      <p className="text-[11px] text-amber-600 font-mono">
                        Save the project once first to attach extra playlist videos directly to Neon PostgreSQL.
                      </p>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Video title (e.g. Architecture Walkthrough)"
                        value={videoForm.title}
                        onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
                        className="px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] text-xs"
                      />
                      <select
                        value={videoForm.source_type}
                        onChange={(e) => setVideoForm({ ...videoForm, source_type: e.target.value })}
                        className="px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] text-xs"
                      >
                        <option value="custom_url">Direct MP4 / WebM / CDN URL</option>
                        <option value="youtube">YouTube</option>
                        <option value="vimeo">Vimeo</option>
                        <option value="loom">Loom</option>
                      </select>
                      <input
                        type="url"
                        placeholder="Video URL (https://...)"
                        value={videoForm.video_url}
                        onChange={(e) => setVideoForm({ ...videoForm, video_url: e.target.value })}
                        className="sm:col-span-2 px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Duration label (e.g. 03:20)"
                        value={videoForm.duration_label}
                        onChange={(e) => setVideoForm({ ...videoForm, duration_label: e.target.value })}
                        className="px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] text-xs"
                      />
                      <label className="flex items-center gap-2 text-xs text-[#334155]">
                        <input
                          type="checkbox"
                          checked={videoForm.is_featured}
                          onChange={(e) => setVideoForm({ ...videoForm, is_featured: e.target.checked })}
                        />
                        <span>Set as Featured Video</span>
                      </label>
                    </div>
                    <button
                      type="button"
                      disabled={!editingProject.id || !videoForm.title.trim() || !videoForm.video_url.trim()}
                      onClick={async () => {
                        if (!editingProject.id) return;
                        try {
                          const created = await projectsService.addProjectVideo(editingProject.id, videoForm as any);
                          setEditingProject({
                            ...editingProject,
                            videos: [...(editingProject.videos || []), created],
                          });
                          setVideoForm({ title: '', video_url: '', source_type: 'custom_url', duration_label: '', is_featured: false });
                          triggerSuccess('Project video attached');
                        } catch (err: any) {
                          setError(err.message);
                        }
                      }}
                      className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
                    >
                      Add Video Entry
                    </button>
                  </div>

                  <div className="space-y-2">
                    {(editingProject.videos || []).map((v) => (
                      <div key={v.id} className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#E2E8F0]">
                        <div className="min-w-0 pr-3">
                          <div className="text-xs font-bold text-[#0F172A] flex items-center gap-2">
                            <Film className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                            <span className="truncate">{v.title}</span>
                            {v.is_featured && (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-mono">
                                Featured
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] font-mono text-[#64748B] truncate">{v.video_url}</div>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!editingProject.id) return;
                            await projectsService.deleteProjectVideo(editingProject.id, v.id);
                            setEditingProject({
                              ...editingProject,
                              videos: (editingProject.videos || []).filter((item) => item.id !== v.id),
                            });
                          }}
                          className="p-1.5 text-[#64748B] hover:text-rose-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {drawerTab === 'documents' && (
                <div className="space-y-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 border-b border-[#E2E8F0] pb-1">
                    Technical Specifications, Case Study PDFs &amp; Architecture Docs
                  </h3>
                  <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
                    {!editingProject.id && (
                      <p className="text-[11px] text-amber-600 font-mono">
                        Save the project once first to attach downloadable documents.
                      </p>
                    )}
                    <input
                      type="text"
                      placeholder="Document title (e.g. System Architecture Whitepaper)"
                      value={docForm.title}
                      onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] text-xs"
                    />
                    <UniversalUploadField
                      label="PDF or Specification Document"
                      type="document"
                      sectionContext="Projects"
                      value={docForm.file_url}
                      onChange={(url) => setDocForm({ ...docForm, file_url: url })}
                    />
                    <label className="flex items-center gap-2 text-xs text-[#334155]">
                      <input
                        type="checkbox"
                        checked={docForm.is_private}
                        onChange={(e) => setDocForm({ ...docForm, is_private: e.target.checked })}
                      />
                      <span>Keep Private (Admin only, hidden from public project modal)</span>
                    </label>
                    <button
                      type="button"
                      disabled={!editingProject.id || !docForm.title.trim() || !docForm.file_url.trim()}
                      onClick={async () => {
                        if (!editingProject.id) return;
                        try {
                          const created = await projectsService.addProjectDocument(editingProject.id, docForm);
                          setEditingProject({
                            ...editingProject,
                            documents: [...(editingProject.documents || []), created],
                          });
                          setDocForm({ title: '', file_url: '', is_private: false });
                          triggerSuccess('Document attached');
                        } catch (err: any) {
                          setError(err.message);
                        }
                      }}
                      className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
                    >
                      Attach Document
                    </button>
                  </div>

                  <div className="space-y-2">
                    {(editingProject.documents || []).map((d) => (
                      <div key={d.id} className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#E2E8F0]">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#0F172A] truncate">
                              {d.title}{' '}
                              {d.is_private && (
                                <span className="text-[10px] font-mono text-amber-600 ml-1">(Private)</span>
                              )}
                            </div>
                            <div className="text-[11px] font-mono text-[#64748B] truncate">{d.file_url}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPdfPreview({ id: d.id, title: d.title, url: d.file_url })}
                            className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                            title="Preview Document"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              if (!editingProject.id) return;
                              await projectsService.deleteProjectDocument(editingProject.id, d.id);
                              setEditingProject({
                                ...editingProject,
                                documents: (editingProject.documents || []).filter((x) => x.id !== d.id),
                              });
                            }}
                            className="p-1.5 text-[#64748B] hover:text-rose-600 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {drawerTab === 'visibility' && (
                <div className="space-y-6">
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 border-b border-[#E2E8F0] pb-1">
                      Placement &amp; Separate Visibility Controls
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] cursor-pointer">
                        <span>Show on Homepage Section</span>
                        <input
                          type="checkbox"
                          checked={editingProject.show_on_homepage !== false}
                          onChange={(e) => setEditingProject({ ...editingProject, show_on_homepage: e.target.checked })}
                          className="w-4 h-4 rounded text-emerald-600"
                        />
                      </label>
                      <label className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] cursor-pointer">
                        <span>Show on Projects Page</span>
                        <input
                          type="checkbox"
                          checked={editingProject.show_on_projects_page !== false}
                          onChange={(e) => setEditingProject({ ...editingProject, show_on_projects_page: e.target.checked })}
                          className="w-4 h-4 rounded text-emerald-600"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 border-b border-[#E2E8F0] pb-1">
                      Per-Project Public Element Visibility
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {[
                        { key: 'showThumbnail', label: 'Show Thumbnail Card Image' },
                        { key: 'showGallery', label: 'Show Gallery Screenshots' },
                        { key: 'showVideos', label: 'Show Videos Section' },
                        { key: 'showDocuments', label: 'Show Public Documents' },
                        { key: 'showTechStack', label: 'Show Tech Stack Badges' },
                        { key: 'showStatusBadge', label: 'Show Project Status Badge' },
                        { key: 'showLinks', label: 'Show External Links' },
                        { key: 'showCaseStudy', label: 'Show Case Study Details' },
                      ].map((item) => {
                        const ds = editingProject.display_settings || {
                          showThumbnail: true,
                          showGallery: true,
                          showVideos: true,
                          showDocuments: true,
                          showTechStack: true,
                          showStatusBadge: true,
                          showLinks: true,
                          showCaseStudy: true,
                        };
                        return (
                          <label key={item.key} className="flex items-center justify-between p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-medium text-[#334155] cursor-pointer">
                            <span>{item.label}</span>
                            <input
                              type="checkbox"
                              checked={(ds as any)[item.key] !== false}
                              onChange={(e) =>
                                setEditingProject({
                                  ...editingProject,
                                  display_settings: { ...ds, [item.key]: e.target.checked } as any,
                                })
                              }
                              className="w-4 h-4 rounded text-emerald-600"
                            />
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 border-b border-[#E2E8F0] pb-1">
                      Project Links Manager (GitHub, Docs, API Docs, Live Demo, Custom)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                      <select
                        value={linkForm.icon_key}
                        onChange={(e) => setLinkForm({ ...linkForm, icon_key: e.target.value })}
                        className="px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs"
                      >
                        <option value="github">GitHub</option>
                        <option value="globe">Live Demo</option>
                        <option value="book">Documentation</option>
                        <option value="code">API Docs</option>
                        <option value="film">Video Demo</option>
                        <option value="file">Case Study</option>
                        <option value="link">Custom Link</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Label (e.g. API Docs)"
                        value={linkForm.label}
                        onChange={(e) => setLinkForm({ ...linkForm, label: e.target.value })}
                        className="px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs"
                      />
                      <input
                        type="url"
                        placeholder="https://..."
                        value={linkForm.url}
                        onChange={(e) => setLinkForm({ ...linkForm, url: e.target.value })}
                        className="px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs"
                      />
                      <button
                        type="button"
                        disabled={!editingProject.id || !linkForm.label.trim() || !linkForm.url.trim()}
                        onClick={async () => {
                          if (!editingProject.id) return;
                          const created = await projectsService.addProjectLink(editingProject.id, linkForm);
                          setEditingProject({
                            ...editingProject,
                            links: [...(editingProject.links || []), created],
                          });
                          setLinkForm({ label: '', url: '', icon_key: 'github' });
                          triggerSuccess('Project link added');
                        }}
                        className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
                      >
                        Add Link
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {(editingProject.links || []).map((l) => (
                        <div key={l.id} className="flex items-center justify-between px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] text-xs">
                          <div className="flex items-center gap-2 min-w-0">
                            <Link2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                            <span className="font-semibold text-[#0F172A]">{l.label}</span>
                            <span className="text-[#64748B] truncate font-mono">{l.url}</span>
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              if (!editingProject.id) return;
                              await projectsService.deleteProjectLink(editingProject.id, l.id);
                              setEditingProject({
                                ...editingProject,
                                links: (editingProject.links || []).filter((x) => x.id !== l.id),
                              });
                            }}
                            className="p-1 text-[#64748B] hover:text-rose-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {drawerTab === 'overview' && (
                <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">GitHub Repo URL</label>
                    <input
                      type="url"
                      value={editingProject.github_url || ''}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          github_url: e.target.value,
                          githubUrl: e.target.value,
                        })
                      }
                      placeholder="https://github.com/..."
                      className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1">Live Deployment URL</label>
                    <input
                      type="url"
                      value={editingProject.live_url || ''}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          live_url: e.target.value,
                          liveUrl: e.target.value,
                        })
                      }
                      placeholder="https://..."
                      className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

              {/* 4. Technologies & Skills */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 border-b border-[#E2E8F0] pb-1">
                  3. Technologies &amp; Tools
                </h3>
                <div className="flex gap-2">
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
                    placeholder="Add technology (e.g. Three.js, Docker, FastAPI)"
                    className="flex-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={addTech}
                    className="px-4 py-2 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] text-sm font-medium rounded-lg"
                  >
                    Add
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 min-h-10 p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]">
                  {(editingProject.technologies || []).map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-[#CBD5E1] text-[#0F172A] text-xs"
                    >
                      <TechIcon name={t} className="w-3.5 h-3.5 text-emerald-600" />
                      {t}
                      <button
                        type="button"
                        onClick={() => removeTech(t)}
                        className="text-[#64748B] hover:text-rose-600 ml-1"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* 5. Key Highlights / Features */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 border-b border-[#E2E8F0] pb-1">
                  4. Key Features &amp; Highlights
                </h3>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={featureInput}
                    onChange={(e) => setFeatureInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addFeature();
                      }
                    }}
                    placeholder="e.g. Procedural ground fracture shockwaves rendered at 60 FPS"
                    className="flex-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={addFeature}
                    className="px-4 py-2 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] text-sm font-medium rounded-lg"
                  >
                    Add
                  </button>
                </div>

                <div className="space-y-2">
                  {(editingProject.features || []).map((feat, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs text-[#0F172A]"
                    >
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        {feat}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFeature(idx)}
                        className="text-[#64748B] hover:text-rose-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* 6. Challenges & Solutions */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 border-b border-[#E2E8F0] pb-1">
                  5. Engineering Case Study (Challenges &amp; Solutions)
                </h3>
                <div>
                  <label className="block text-xs font-medium text-amber-600 mb-1">Engineering Challenges</label>
                  <textarea
                    rows={2}
                    value={editingProject.challenges || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, challenges: e.target.value })}
                    placeholder="Key technical hurdles encountered during design or deployment..."
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-emerald-600 mb-1">Architectural Solutions</label>
                  <textarea
                    rows={2}
                    value={editingProject.solutions || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, solutions: e.target.value })}
                    placeholder="How the challenge was overcome using specific patterns or algorithms..."
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
              </>
              )}

              {/* Drawer Footer Actions */}
              <div className="sticky bottom-0 bg-white border-t border-[#E2E8F0] pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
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
                  {isSaving ? 'Saving...' : 'Save Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Management Modal */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-lg w-full p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
              <div className="flex items-center gap-2.5">
                <Layers className="w-5 h-5 text-emerald-600" />
                <h3 className="text-lg font-bold text-[#0F172A]">Project Categories</h3>
              </div>
              <button
                onClick={() => setIsCategoryModalOpen(false)}
                className="text-[#64748B] hover:text-[#0F172A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Existing Categories */}
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {categories.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl"
                >
                  <div>
                    <h4 className="text-sm font-semibold text-[#0F172A]">{c.name}</h4>
                    {c.description && <p className="text-xs text-[#64748B] mt-0.5">{c.description}</p>}
                  </div>
                  <button
                    onClick={() => handleDeleteCategory(c.id)}
                    className="p-1.5 text-[#64748B] hover:text-rose-600 rounded-lg hover:bg-white transition-colors"
                    title="Delete category"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Category Form */}
            <form onSubmit={handleAddCategory} className="border-t border-[#E2E8F0] pt-4 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">Add New Category</h4>
              <input
                type="text"
                required
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="Category Name (e.g. Distributed Systems)"
                className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
              />
              <input
                type="text"
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                placeholder="Brief description"
                className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-medium transition-colors"
              >
                Create Category
              </button>
            </form>
          </div>
        </div>
      )}

      {pdfPreview && (
        <PdfViewerModal
          isOpen={true}
          onClose={() => setPdfPreview(null)}
          documentId={pdfPreview.id}
          title={pdfPreview.title}
          fileUrl={pdfPreview.url}
        />
      )}
    </div>
  );
};

export default AdminProjectsPage;
