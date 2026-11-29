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
} from 'lucide-react';
import { projectsService } from '../../services/projectsService';
import type { ProjectRecord, ProjectCategory, ProjectImage } from '../../services/projectsService';
import TechIcon from '../../components/TechIcon';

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
  const [editingProject, setEditingProject] = useState<Partial<ProjectRecord> | null>(null);
  const [previewProject, setPreviewProject] = useState<ProjectRecord | null>(null);
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState<boolean>(false);
  const [deleteConfirmationId, setDeleteConfirmationId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Form input helper states
  const [techInput, setTechInput] = useState<string>('');
  const [featureInput, setFeatureInput] = useState<string>('');
  const [newImageUrl, setNewImageUrl] = useState<string>('');
  const [newImageCaption, setNewImageCaption] = useState<string>('');
  const [newImageAlt, setNewImageAlt] = useState<string>('');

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
      is_draft: false,
      is_archived: false,
      status: 'published',
      technologies: ['TypeScript', 'React'],
      features: [],
      images: [],
    });
    setTechInput('');
    setFeatureInput('');
  };

  const openEditModal = (proj: ProjectRecord) => {
    setEditingProject({ ...JSON.parse(JSON.stringify(proj)) });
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

  const addGalleryImage = () => {
    if (!newImageUrl.trim() || !editingProject) return;
    const newImg: ProjectImage = {
      id: `img-${Date.now()}`,
      project_id: editingProject.id || 'temp',
      image_url: newImageUrl.trim(),
      alt_text: newImageAlt.trim() || editingProject.title || 'Project image',
      caption: newImageCaption.trim(),
      is_cover: (editingProject.images || []).length === 0,
      display_order: (editingProject.images || []).length + 1,
    };
    const currentImages = editingProject.images || [];
    setEditingProject({
      ...editingProject,
      images: [...currentImages, newImg],
      cover_image_url: newImg.is_cover ? newImg.image_url : editingProject.cover_image_url,
    });
    setNewImageUrl('');
    setNewImageCaption('');
    setNewImageAlt('');
  };

  const removeGalleryImage = (idx: number) => {
    if (!editingProject) return;
    const current = [...(editingProject.images || [])];
    const removed = current.splice(idx, 1)[0];
    if (removed.is_cover && current.length > 0) {
      current[0].is_cover = true;
      editingProject.cover_image_url = current[0].image_url;
    }
    setEditingProject({ ...editingProject, images: current });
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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-800 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
              <FolderKanban className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Project Management</h1>
              <p className="text-sm text-gray-400 mt-1">
                Manage showcase portfolio projects, detailed case studies, technical stacks, gallery images & live links.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setIsCategoryModalOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white border border-gray-700 text-sm font-medium transition-colors flex items-center gap-2"
          >
            <Layers className="w-4 h-4 text-emerald-400" />
            Categories ({categories.length})
          </button>
          <button
            onClick={handleRestoreDefaults}
            className="px-3.5 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-gray-200 border border-gray-700 text-sm font-medium transition-colors flex items-center gap-2"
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

      {/* Alert Messages */}
      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-rose-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {successMessage && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage(null)} className="text-emerald-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <div className="bg-gray-900/60 border border-gray-800 rounded-xl p-4 flex flex-col justify-between">
          <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Total Projects</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-white">{metrics.total}</span>
            <FolderKanban className="w-5 h-5 text-gray-500" />
          </div>
        </div>
        <div className="bg-gray-900/60 border border-gray-800 rounded-xl p-4 flex flex-col justify-between">
          <span className="text-xs font-medium text-emerald-400 uppercase tracking-wider">Published</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-emerald-400">{metrics.published}</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-500/60" />
          </div>
        </div>
        <div className="bg-gray-900/60 border border-gray-800 rounded-xl p-4 flex flex-col justify-between">
          <span className="text-xs font-medium text-amber-400 uppercase tracking-wider">Drafts</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-amber-400">{metrics.drafts}</span>
            <Clock className="w-5 h-5 text-amber-500/60" />
          </div>
        </div>
        <div className="bg-gray-900/60 border border-gray-800 rounded-xl p-4 flex flex-col justify-between">
          <span className="text-xs font-medium text-purple-400 uppercase tracking-wider">Featured</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-purple-400">{metrics.featured}</span>
            <Star className="w-5 h-5 text-purple-500/60" />
          </div>
        </div>
        <div className="bg-gray-900/60 border border-gray-800 rounded-xl p-4 flex flex-col justify-between col-span-2 sm:col-span-1">
          <span className="text-xs font-medium text-blue-400 uppercase tracking-wider">Categories</span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-bold text-blue-400">{metrics.categoriesCount}</span>
            <Layers className="w-5 h-5 text-blue-500/60" />
          </div>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-gray-900/60 border border-gray-800 rounded-xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Search projects by title, description, tech..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-gray-950 border border-gray-800 rounded-lg pl-10 pr-4 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-emerald-500/50"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Category Dropdown */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-emerald-500/50"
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
          <div className="flex items-center bg-gray-950 p-1 rounded-lg border border-gray-800 text-xs">
            {['all', 'published', 'draft', 'featured', 'archived'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-md capitalize font-medium transition-colors ${
                  statusFilter === st ? 'bg-emerald-600 text-white' : 'text-gray-400 hover:text-gray-200'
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
        <div className="py-20 text-center text-gray-500 flex flex-col items-center justify-center gap-3">
          <RefreshCw className="w-8 h-8 animate-spin text-emerald-500" />
          <span>Loading project records...</span>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-gray-800 rounded-xl p-8 bg-gray-900/30">
          <FolderKanban className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-gray-300">No projects match the current filter</h3>
          <p className="text-sm text-gray-500 mt-1">Try clearing your search query or add a new project showcase.</p>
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
              className={`bg-gray-900/80 border rounded-xl p-5 transition-all flex flex-col lg:flex-row gap-5 items-start lg:items-center justify-between ${
                project.is_featured
                  ? 'border-purple-500/30 shadow-lg shadow-purple-950/20'
                  : 'border-gray-800 hover:border-gray-700'
              } ${project.is_draft ? 'opacity-85' : ''}`}
            >
              {/* Left / Thumbnail + Core Details */}
              <div className="flex flex-col sm:flex-row gap-4 items-start w-full lg:w-2/3">
                {/* Thumbnail Image */}
                <div className="relative w-full sm:w-44 h-28 rounded-lg overflow-hidden bg-gray-950 border border-gray-800 flex-shrink-0 flex items-center justify-center">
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
                    <span className="px-2 py-0.5 text-xs rounded-full font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {project.category || 'Full-Stack'}
                    </span>

                    {/* Status Pill */}
                    {project.is_draft || project.status === 'draft' ? (
                      <span className="px-2 py-0.5 text-[11px] rounded-full font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        Draft
                      </span>
                    ) : project.is_archived || project.status === 'archived' ? (
                      <span className="px-2 py-0.5 text-[11px] rounded-full font-semibold bg-gray-500/10 text-gray-400 border border-gray-500/20">
                        Archived
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 text-[11px] rounded-full font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        Published
                      </span>
                    )}

                    {project.show_status && (
                      <span className="text-[11px] text-gray-400 capitalize px-1.5 py-0.5 bg-gray-800 rounded">
                        ● {project.project_status.replace('_', ' ')}
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-white tracking-tight truncate">{project.title}</h3>
                  <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">{project.description}</p>

                  {/* Technologies Badges */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {(project.technologies || []).slice(0, 5).map((tech) => (
                      <span
                        key={tech}
                        className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] rounded bg-gray-950 border border-gray-800 text-gray-300"
                      >
                        <TechIcon name={tech} className="w-3 h-3 text-emerald-400" />
                        {tech}
                      </span>
                    ))}
                    {(project.technologies || []).length > 5 && (
                      <span className="text-[10px] text-gray-500">
                        +{(project.technologies || []).length - 5} more
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Right / Actions & Order */}
              <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto justify-end border-t lg:border-t-0 border-gray-800/80 pt-3 lg:pt-0">
                {/* Reorder Up / Down */}
                <div className="flex items-center border border-gray-800 rounded-lg overflow-hidden bg-gray-950 mr-2">
                  <button
                    onClick={() => handleMove(index, 'up')}
                    disabled={index === 0}
                    className="p-2 text-gray-400 hover:text-white disabled:opacity-30 transition-colors"
                    title="Move up in order"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleMove(index, 'down')}
                    disabled={index === projects.length - 1}
                    className="p-2 text-gray-400 hover:text-white disabled:opacity-30 border-l border-gray-800 transition-colors"
                    title="Move down in order"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>

                {/* Preview */}
                <button
                  onClick={() => setPreviewProject(project)}
                  className="p-2 text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
                  title="Multi-device live preview"
                >
                  <Eye className="w-4 h-4" />
                </button>

                {/* Duplicate */}
                <button
                  onClick={() => handleDuplicate(project.id)}
                  className="p-2 text-gray-400 hover:text-cyan-400 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
                  title="Duplicate as new draft copy"
                >
                  <Copy className="w-4 h-4" />
                </button>

                {/* Edit */}
                <button
                  onClick={() => openEditModal(project)}
                  className="p-2 text-gray-400 hover:text-emerald-400 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
                  title="Edit project details"
                >
                  <Edit2 className="w-4 h-4" />
                </button>

                {/* Delete */}
                <button
                  onClick={() => setDeleteConfirmationId(project.id)}
                  className="p-2 text-gray-400 hover:text-rose-400 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
                  title="Delete project"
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
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-400">
              <AlertTriangle className="w-6 h-6 flex-shrink-0" />
              <h3 className="text-lg font-bold text-white">Delete Project</h3>
            </div>
            <p className="text-sm text-gray-300">
              Are you sure you want to permanently delete this project? Shared technologies and skills will remain safe.
            </p>
            <div className="flex items-center justify-end gap-3 pt-3">
              <button
                onClick={() => setDeleteConfirmationId(null)}
                className="px-4 py-2 text-sm text-gray-400 hover:text-white rounded-lg bg-gray-800 hover:bg-gray-700"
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
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col p-4 sm:p-6 overflow-hidden">
          {/* Preview Header */}
          <div className="flex items-center justify-between pb-4 border-b border-gray-800">
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-white">Live Project Preview:</span>
              <span className="text-sm text-emerald-400 font-medium">{previewProject.title}</span>
              {previewProject.is_draft && (
                <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  Draft Mode
                </span>
              )}
            </div>

            {/* Viewport Switcher */}
            <div className="flex items-center gap-2 bg-gray-900 border border-gray-800 p-1 rounded-lg">
              <button
                onClick={() => setPreviewViewport('desktop')}
                className={`p-1.5 rounded ${previewViewport === 'desktop' ? 'bg-emerald-600 text-white' : 'text-gray-400'}`}
                title="Desktop (1200px)"
              >
                <Monitor className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPreviewViewport('tablet')}
                className={`p-1.5 rounded ${previewViewport === 'tablet' ? 'bg-emerald-600 text-white' : 'text-gray-400'}`}
                title="Tablet (768px)"
              >
                <Tablet className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPreviewViewport('mobile')}
                className={`p-1.5 rounded ${previewViewport === 'mobile' ? 'bg-emerald-600 text-white' : 'text-gray-400'}`}
                title="Mobile (375px)"
              >
                <Smartphone className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => setPreviewProject(null)}
              className="p-1.5 text-gray-400 hover:text-white rounded-lg bg-gray-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Preview Stage Container */}
          <div className="flex-1 overflow-auto flex items-center justify-center p-4">
            <div
              className={`bg-gray-950 border border-gray-800 rounded-2xl shadow-2xl overflow-y-auto max-h-[85vh] transition-all duration-300 p-6 ${
                previewViewport === 'desktop'
                  ? 'w-[1100px]'
                  : previewViewport === 'tablet'
                  ? 'w-[768px]'
                  : 'w-[375px]'
              }`}
            >
              {/* Hero Image */}
              <div className="w-full h-64 rounded-xl overflow-hidden bg-gray-900 mb-6 border border-gray-800 relative">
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
                  <span className="px-3 py-1 bg-emerald-500/20 backdrop-blur-md text-emerald-300 border border-emerald-500/30 rounded-full text-xs font-semibold">
                    {previewProject.category}
                  </span>
                  {previewProject.show_status && (
                    <span className="px-2.5 py-0.5 bg-black/60 backdrop-blur text-gray-300 rounded text-xs">
                      ● {previewProject.project_status}
                    </span>
                  )}
                </div>
              </div>

              {/* Title & Tagline */}
              <h2 className="text-2xl font-bold text-white mb-2">{previewProject.title}</h2>
              {previewProject.tagline && (
                <p className="text-emerald-400 text-sm font-medium mb-4">{previewProject.tagline}</p>
              )}
              <p className="text-gray-300 text-sm leading-relaxed mb-6">{previewProject.description}</p>

              {/* Tech Badges */}
              <div className="mb-6">
                <h4 className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-2">Technologies</h4>
                <div className="flex flex-wrap gap-2">
                  {(previewProject.technologies || []).map((t) => (
                    <span
                      key={t}
                      className="px-2.5 py-1 text-xs rounded-md bg-gray-900 border border-gray-800 text-gray-200 flex items-center gap-1.5"
                    >
                      <TechIcon name={t} className="w-3.5 h-3.5 text-emerald-400" />
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Key Features */}
              {previewProject.features && previewProject.features.length > 0 && (
                <div className="mb-6 bg-gray-900/50 p-4 rounded-xl border border-gray-800">
                  <h4 className="text-xs uppercase tracking-wider text-gray-400 font-semibold mb-3">Key Highlights</h4>
                  <ul className="space-y-2 text-sm text-gray-300">
                    {previewProject.features.map((feat, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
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
                    <div className="p-4 bg-gray-900/40 border border-gray-800/80 rounded-xl">
                      <h5 className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-1.5">Engineering Challenge</h5>
                      <p className="text-xs text-gray-300 leading-relaxed">{previewProject.challenges}</p>
                    </div>
                  )}
                  {previewProject.solutions && (
                    <div className="p-4 bg-gray-900/40 border border-gray-800/80 rounded-xl">
                      <h5 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1.5">Architectural Solution</h5>
                      <p className="text-xs text-gray-300 leading-relaxed">{previewProject.solutions}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-800">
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
                    className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-200 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 border border-gray-700"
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
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex justify-end">
          <div className="bg-gray-900 border-l border-gray-800 w-full max-w-3xl h-full flex flex-col shadow-2xl">
            {/* Drawer Header */}
            <div className="p-5 border-b border-gray-800 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {editingProject.id ? 'Edit Project' : 'Add New Portfolio Project'}
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  Complete technical specification, media, and architectural highlights.
                </p>
              </div>
              <button
                onClick={() => setEditingProject(null)}
                className="p-1.5 text-gray-400 hover:text-white rounded-lg bg-gray-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Form Body */}
            <form onSubmit={handleSaveProject} className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* 1. Basic Info */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 border-b border-gray-800 pb-1">
                  1. Project Identification
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1">
                      Project Title <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={editingProject.title || ''}
                      onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                      placeholder="e.g. Real-Time 3D Hulk Ground Smash"
                      className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1">URL Slug</label>
                    <input
                      type="text"
                      value={editingProject.slug || ''}
                      onChange={(e) => setEditingProject({ ...editingProject, slug: e.target.value })}
                      placeholder="hulk-3d-ground-smash"
                      className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Tagline</label>
                  <input
                    type="text"
                    value={editingProject.tagline || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, tagline: e.target.value })}
                    placeholder="Short punchy 1-line summary"
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">
                    Short Description <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={editingProject.description || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                    placeholder="Card summary shown in portfolio listing"
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg p-3 text-sm text-gray-200 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Detailed Case Study</label>
                  <textarea
                    rows={4}
                    value={editingProject.detailed_description || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, detailed_description: e.target.value })}
                    placeholder="In-depth narrative, problem statement, and technical architecture"
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg p-3 text-sm text-gray-200 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* 2. Classification & Lifecycle */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 border-b border-gray-800 pb-1">
                  2. Classification & Status
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1">Category</label>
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
                      className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-emerald-500"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1">Project Status</label>
                    <select
                      value={editingProject.project_status || 'completed'}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, project_status: e.target.value as any })
                      }
                      className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-emerald-500 capitalize"
                    >
                      <option value="completed">Completed</option>
                      <option value="in_progress">In Progress</option>
                      <option value="planning">Planning</option>
                      <option value="maintenance">Maintenance</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1">Publish Lifecycle</label>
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
                      className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-emerald-500"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft (Private)</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                </div>

                {/* Toggles */}
                <div className="flex flex-wrap gap-6 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-300">
                    <input
                      type="checkbox"
                      checked={Boolean(editingProject.is_featured)}
                      onChange={(e) => setEditingProject({ ...editingProject, is_featured: e.target.checked })}
                      className="rounded bg-gray-950 border-gray-800 text-emerald-600 focus:ring-0 w-4 h-4"
                    />
                    <span>Featured in Hero/Showcase</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-300">
                    <input
                      type="checkbox"
                      checked={editingProject.is_visible !== false}
                      onChange={(e) => setEditingProject({ ...editingProject, is_visible: e.target.checked })}
                      className="rounded bg-gray-950 border-gray-800 text-emerald-600 focus:ring-0 w-4 h-4"
                    />
                    <span>Visible in Public Catalog</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-300">
                    <input
                      type="checkbox"
                      checked={editingProject.show_status !== false}
                      onChange={(e) => setEditingProject({ ...editingProject, show_status: e.target.checked })}
                      className="rounded bg-gray-950 border-gray-800 text-emerald-600 focus:ring-0 w-4 h-4"
                    />
                    <span>Show Status Badge</span>
                  </label>
                </div>
              </div>

              {/* 3. Media & URLs */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 border-b border-gray-800 pb-1">
                  3. Media & External Links
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1">Thumbnail URL</label>
                    <input
                      type="url"
                      value={editingProject.thumbnail_url || ''}
                      onChange={(e) => setEditingProject({ ...editingProject, thumbnail_url: e.target.value })}
                      placeholder="https://.../thumbnail.webp"
                      className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1">Cover Image URL</label>
                    <input
                      type="url"
                      value={editingProject.cover_image_url || ''}
                      onChange={(e) => setEditingProject({ ...editingProject, cover_image_url: e.target.value })}
                      placeholder="https://.../cover.webp"
                      className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1">GitHub Repo URL</label>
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
                      className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1">Live Deployment URL</label>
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
                      className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1">Demo Video URL</label>
                    <input
                      type="url"
                      value={editingProject.demo_video_url || ''}
                      onChange={(e) => setEditingProject({ ...editingProject, demo_video_url: e.target.value })}
                      placeholder="https://youtube.com/..."
                      className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* 4. Technologies & Skills */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 border-b border-gray-800 pb-1">
                  4. Technologies & Tools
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
                    className="flex-1 bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={addTech}
                    className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-200 text-sm font-medium rounded-lg"
                  >
                    Add
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 min-h-10 p-3 bg-gray-950/60 rounded-xl border border-gray-800">
                  {(editingProject.technologies || []).map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-gray-900 border border-gray-700 text-gray-200 text-xs"
                    >
                      <TechIcon name={t} className="w-3.5 h-3.5 text-emerald-400" />
                      {t}
                      <button
                        type="button"
                        onClick={() => removeTech(t)}
                        className="text-gray-500 hover:text-rose-400 ml-1"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* 5. Key Highlights / Features */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 border-b border-gray-800 pb-1">
                  5. Key Features & Highlights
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
                    className="flex-1 bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={addFeature}
                    className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-200 text-sm font-medium rounded-lg"
                  >
                    Add
                  </button>
                </div>

                <div className="space-y-2">
                  {(editingProject.features || []).map((feat, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2.5 bg-gray-950/80 border border-gray-800 rounded-lg text-xs text-gray-200"
                    >
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                        {feat}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFeature(idx)}
                        className="text-gray-500 hover:text-rose-400"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* 6. Challenges & Solutions */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 border-b border-gray-800 pb-1">
                  6. Engineering Case Study (Challenges & Solutions)
                </h3>
                <div>
                  <label className="block text-xs font-medium text-amber-400 mb-1">Engineering Challenges</label>
                  <textarea
                    rows={2}
                    value={editingProject.challenges || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, challenges: e.target.value })}
                    placeholder="Key technical hurdles encountered during design or deployment..."
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg p-3 text-sm text-gray-200 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-emerald-400 mb-1">Architectural Solutions</label>
                  <textarea
                    rows={2}
                    value={editingProject.solutions || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, solutions: e.target.value })}
                    placeholder="How the challenge was overcome using specific patterns or algorithms..."
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg p-3 text-sm text-gray-200 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* 7. Gallery Images */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 border-b border-gray-800 pb-1">
                  7. Image Gallery & Screenshots
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="url"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="Image URL (WEBP, PNG, JPG)"
                    className="sm:col-span-2 bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-200"
                  />
                  <button
                    type="button"
                    onClick={addGalleryImage}
                    className="px-3 py-2 bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-medium rounded-lg"
                  >
                    Add Image
                  </button>
                  <input
                    type="text"
                    value={newImageAlt}
                    onChange={(e) => setNewImageAlt(e.target.value)}
                    placeholder="Alt text"
                    className="bg-gray-950 border border-gray-800 rounded-lg px-3 py-1.5 text-xs text-gray-200"
                  />
                  <input
                    type="text"
                    value={newImageCaption}
                    onChange={(e) => setNewImageCaption(e.target.value)}
                    placeholder="Caption / description"
                    className="sm:col-span-2 bg-gray-950 border border-gray-800 rounded-lg px-3 py-1.5 text-xs text-gray-200"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {(editingProject.images || []).map((img, idx) => (
                    <div
                      key={idx}
                      className="relative rounded-lg overflow-hidden border border-gray-800 bg-gray-950 group h-28"
                    >
                      <img src={img.image_url} alt={img.alt_text} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => removeGalleryImage(idx)}
                          className="p-1.5 bg-rose-600 rounded text-white"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {img.is_cover && (
                        <span className="absolute bottom-1 left-1 px-1.5 py-0.5 text-[9px] bg-emerald-600 text-white rounded">
                          Cover
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Drawer Footer Actions */}
              <div className="sticky bottom-0 bg-gray-900 border-t border-gray-800 pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm font-medium rounded-lg"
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
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl max-w-lg w-full p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-800 pb-4">
              <div className="flex items-center gap-2.5">
                <Layers className="w-5 h-5 text-emerald-400" />
                <h3 className="text-lg font-bold text-white">Project Categories</h3>
              </div>
              <button
                onClick={() => setIsCategoryModalOpen(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Existing Categories */}
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {categories.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between p-3 bg-gray-950 border border-gray-800 rounded-xl"
                >
                  <div>
                    <h4 className="text-sm font-semibold text-white">{c.name}</h4>
                    {c.description && <p className="text-xs text-gray-400 mt-0.5">{c.description}</p>}
                  </div>
                  <button
                    onClick={() => handleDeleteCategory(c.id)}
                    className="p-1.5 text-gray-500 hover:text-rose-400 rounded-lg hover:bg-gray-900 transition-colors"
                    title="Delete category"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Category Form */}
            <form onSubmit={handleAddCategory} className="border-t border-gray-800 pt-4 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Add New Category</h4>
              <input
                type="text"
                required
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="Category Name (e.g. Distributed Systems)"
                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-emerald-500"
              />
              <input
                type="text"
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                placeholder="Brief description"
                className="w-full bg-gray-950 border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-emerald-500"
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
    </div>
  );
};

export default AdminProjectsPage;
