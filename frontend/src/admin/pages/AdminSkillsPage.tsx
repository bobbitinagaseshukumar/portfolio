import React, { useState, useEffect, useRef } from 'react';
import {
  Code,
  Plus,
  Eye,
  Trash2,
  Edit3,
  Archive,
  ArrowUp,
  ArrowDown,
  Upload,
  Layers,
  RotateCcw,
  Check,
  X,
  Search,
  Globe,
  Monitor,
  Smartphone,
  Star,
  FolderPlus,
  Tag,
} from 'lucide-react';
import {
  skillsService,
  type SkillRecord,
  type SkillCategory,
} from '../../services/skillsService';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { ErrorState } from '../components/ErrorState';
import { useToast } from '../components/Toast';
import { ConfirmModal } from '../components/ConfirmModal';
import { TechIcon } from '../../components/TechIcon';

type StatusFilter = 'all' | 'published' | 'draft' | 'archived';

const STANDARD_ICON_KEYS = [
  'python',
  'java',
  'javascript',
  'html',
  'css',
  'react',
  'nodejs',
  'sql',
  'git',
  'github',
  'code',
  'terminal',
  'layers',
  'database',
  'cpu',
  'wrench',
  'coffee',
  'server',
];

// Available existing projects for association
const AVAILABLE_PROJECTS = [
  { id: 'proj-hulk-3d', title: 'Real-Time 3D Superhero Simulation' },
  { id: 'proj-portfolio', title: 'Personal Cinematic Developer Portfolio' },
  { id: 'proj-ml-agent', title: 'Neural Decision & Reasoning Engine' },
  { id: 'proj-admin-cms', title: 'Full-Stack Admin Content Engine' },
];

export const AdminSkillsPage: React.FC = () => {
  const { showToast } = useToast();

  const [skills, setSkills] = useState<SkillRecord[]>([]);
  const [categories, setCategories] = useState<SkillCategory[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filtering
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');

  // Add/Edit Skill Modal Drawer
  const [isSkillModalOpen, setIsSkillModalOpen] = useState<boolean>(false);
  const [editingSkill, setEditingSkill] = useState<SkillRecord | null>(null);
  const [modalTab, setModalTab] = useState<
    'basic' | 'category' | 'icon' | 'proficiency' | 'experience' | 'projects' | 'publishing'
  >('basic');

  // Category Management Modal
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState<boolean>(false);
  const [editingCategory, setEditingCategory] = useState<SkillCategory | null>(null);
  const [newCatName, setNewCatName] = useState<string>('');
  const [newCatDesc, setNewCatDesc] = useState<string>('');
  const [newCatIcon, setNewCatIcon] = useState<string>('code');

  // Live Preview Modal
  const [previewOpen, setPreviewOpen] = useState<boolean>(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');

  // Confirmation Modals
  const [deleteSkillModalOpen, setDeleteSkillModalOpen] = useState<boolean>(false);
  const [skillToDelete, setSkillToDelete] = useState<SkillRecord | null>(null);

  const [deleteCatModalOpen, setDeleteCatModalOpen] = useState<boolean>(false);
  const [categoryToDelete, setCategoryToDelete] = useState<SkillCategory | null>(null);
  const [reassignTargetCatId, setReassignTargetCatId] = useState<string>('');

  const [restoreModalOpen, setRestoreModalOpen] = useState<boolean>(false);

  // File Upload Ref
  const iconUploadRef = useRef<HTMLInputElement | null>(null);

  // Load all skills & categories
  const loadSkillsData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [skillsData, categoriesData] = await Promise.all([
        skillsService.getAdminSkills(),
        skillsService.getAdminCategories(),
      ]);
      setSkills(skillsData);
      setCategories(categoriesData);
    } catch (err: any) {
      setError(err.message || 'Unable to load skills catalog.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSkillsData();
  }, []);

  // Filter skills
  const filteredSkills = skills.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.description || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.categoryName || '').toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (selectedCategoryFilter !== 'all' && s.categoryId !== selectedCategoryFilter) {
      return false;
    }

    if (statusFilter === 'published') return s.isPublished && !s.isArchived;
    if (statusFilter === 'draft') return s.isDraft && !s.isArchived;
    if (statusFilter === 'archived') return s.isArchived;
    return true;
  });

  // Reorder skills handlers
  const handleMoveSkillOrder = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= skills.length) return;

    const newSkills = [...skills];
    const [moved] = newSkills.splice(index, 1);
    newSkills.splice(targetIndex, 0, moved);

    const updatedOrderList = newSkills.map((s, idx) => ({
      id: s.id,
      displayOrder: idx + 1,
    }));

    setSkills(newSkills.map((s, idx) => ({ ...s, displayOrder: idx + 1 })));

    try {
      await skillsService.reorderSkills(updatedOrderList);
      showToast('Skill display order updated.', 'info');
    } catch (err: any) {
      showToast(err.message || 'Failed to reorder skills.', 'error');
      loadSkillsData();
    }
  };

  // Open Add Skill Modal
  const handleOpenAddSkill = () => {
    const defaultCat = categories[0] || { id: 'cat-programming', name: 'Programming Languages' };
    const newTemplate: SkillRecord = {
      id: '',
      categoryId: defaultCat.id,
      categoryName: defaultCat.name,
      name: '',
      iconKey: 'code',
      iconUrl: '',
      description: '',
      proficiencyLevel: 'intermediate',
      percentage: undefined,
      experienceDuration: '',
      showProficiency: false,
      displayOrder: skills.length + 1,
      isFeatured: false,
      isPublished: false,
      isDraft: true,
      isArchived: false,
      isVisible: true,
      relatedProjects: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setEditingSkill(newTemplate);
    setModalTab('basic');
    setIsSkillModalOpen(true);
  };

  // Open Edit Skill Modal
  const handleOpenEditSkill = (skill: SkillRecord) => {
    setEditingSkill(JSON.parse(JSON.stringify(skill)));
    setModalTab('basic');
    setIsSkillModalOpen(true);
  };

  // Save Add/Edit Skill
  const handleSaveSkill = async () => {
    if (!editingSkill) return;

    if (!editingSkill.name.trim()) {
      showToast('Skill name is required.', 'error');
      setModalTab('basic');
      return;
    }
    if (!editingSkill.categoryId) {
      showToast('Please assign a skill category.', 'error');
      setModalTab('category');
      return;
    }

    try {
      if (editingSkill.id) {
        const updated = await skillsService.updateSkill(editingSkill.id, editingSkill);
        setSkills((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
        showToast(`Skill '${updated.name}' updated successfully.`, 'success');
      } else {
        const created = await skillsService.createSkill(editingSkill);
        setSkills((prev) => [...prev, created]);
        showToast(`Skill '${created.name}' created successfully.`, 'success');
      }
      setIsSkillModalOpen(false);
      setEditingSkill(null);
    } catch (err: any) {
      showToast(err.message || 'Failed to save skill.', 'error');
    }
  };

  // Delete Skill
  const handleConfirmDeleteSkill = async () => {
    if (!skillToDelete) return;
    try {
      await skillsService.deleteSkill(skillToDelete.id);
      setSkills((prev) => prev.filter((s) => s.id !== skillToDelete.id));
      showToast(`Skill '${skillToDelete.name}' deleted.`, 'info');
      setSkillToDelete(null);
      setDeleteSkillModalOpen(false);
    } catch (err: any) {
      showToast(err.message || 'Failed to delete skill.', 'error');
    }
  };

  // Toggle Publish / Unpublish
  const handleTogglePublish = async (skill: SkillRecord) => {
    try {
      if (skill.isPublished) {
        const res = await skillsService.unpublishSkill(skill.id);
        setSkills((prev) => prev.map((s) => (s.id === skill.id ? res : s)));
        showToast(`Unpublished '${skill.name}'.`, 'info');
      } else {
        const res = await skillsService.publishSkill(skill.id);
        setSkills((prev) => prev.map((s) => (s.id === skill.id ? res : s)));
        showToast(`Published '${skill.name}' to live portfolio!`, 'success');
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to update publish status.', 'error');
    }
  };

  // Toggle Archive / Restore
  const handleToggleArchive = async (skill: SkillRecord) => {
    try {
      if (skill.isArchived) {
        const res = await skillsService.restoreSkill(skill.id);
        setSkills((prev) => prev.map((s) => (s.id === skill.id ? res : s)));
        showToast(`Restored '${skill.name}' from archive.`, 'success');
      } else {
        const res = await skillsService.archiveSkill(skill.id);
        setSkills((prev) => prev.map((s) => (s.id === skill.id ? res : s)));
        showToast(`Archived '${skill.name}'.`, 'info');
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to update archive state.', 'error');
    }
  };

  // Toggle Featured Status
  const handleToggleFeatured = async (skill: SkillRecord) => {
    try {
      const updated = await skillsService.updateSkill(skill.id, {
        isFeatured: !skill.isFeatured,
      });
      setSkills((prev) => prev.map((s) => (s.id === skill.id ? updated : s)));
      showToast(
        `Skill '${skill.name}' set to ${!skill.isFeatured ? 'Featured' : 'Standard'}.`,
        'info'
      );
    } catch (err: any) {
      showToast(err.message || 'Failed to toggle featured status.', 'error');
    }
  };

  // Category Manager: Create or Update Category
  const handleSaveCategory = async () => {
    if (!newCatName.trim()) {
      showToast('Category name is required.', 'error');
      return;
    }

    try {
      if (editingCategory) {
        const updated = await skillsService.updateCategory(editingCategory.id, {
          name: newCatName.trim(),
          description: newCatDesc.trim(),
          iconKey: newCatIcon.trim() || 'code',
        });
        setCategories((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
        // Refresh skills category names
        setSkills((prev) =>
          prev.map((s) => (s.categoryId === updated.id ? { ...s, categoryName: updated.name } : s))
        );
        showToast(`Category '${updated.name}' updated.`, 'success');
        setEditingCategory(null);
      } else {
        const created = await skillsService.createCategory({
          name: newCatName.trim(),
          description: newCatDesc.trim(),
          iconKey: newCatIcon.trim() || 'code',
        });
        setCategories((prev) => [...prev, created]);
        showToast(`Category '${created.name}' created.`, 'success');
      }
      setNewCatName('');
      setNewCatDesc('');
      setNewCatIcon('code');
    } catch (err: any) {
      showToast(err.message || 'Failed to save category.', 'error');
    }
  };

  // Category Manager: Delete Category
  const handleConfirmDeleteCategory = async () => {
    if (!categoryToDelete) return;
    try {
      await skillsService.deleteCategory(categoryToDelete.id, reassignTargetCatId || undefined);
      setCategories((prev) => prev.filter((c) => c.id !== categoryToDelete.id));
      // Re-fetch skills to update reassigned categories
      const refreshedSkills = await skillsService.getAdminSkills();
      setSkills(refreshedSkills);

      showToast(`Category '${categoryToDelete.name}' deleted safely.`, 'info');
      setCategoryToDelete(null);
      setDeleteCatModalOpen(false);
    } catch (err: any) {
      showToast(err.message || 'Failed to delete category.', 'error');
    }
  };

  // Restore Default Baseline
  const handleRestoreDefaults = async () => {
    try {
      const res = await skillsService.restoreDefault();
      setSkills(res.skills);
      setCategories(res.categories);
      setRestoreModalOpen(false);
      showToast('Skills restored to verified baseline (10 confirmed technologies).', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to restore baseline.', 'error');
    }
  };

  // Custom Icon File Upload
  const handleIconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingSkill) return;

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64Data = reader.result as string;
        const uploadRes = await skillsService.uploadIcon(base64Data, file.name, file.type);
        setEditingSkill({ ...editingSkill, iconUrl: uploadRes.url });
        showToast('Technology icon uploaded successfully.', 'success');
      } catch (err: any) {
        showToast(err.message || 'Icon upload failed.', 'error');
      }
    };
    reader.readAsDataURL(file);
  };

  // Toggle Project Association
  const handleToggleProjectAssociation = (proj: { id: string; title: string }) => {
    if (!editingSkill) return;
    const exists = editingSkill.relatedProjects.some((p) => p.id === proj.id);
    if (exists) {
      setEditingSkill({
        ...editingSkill,
        relatedProjects: editingSkill.relatedProjects.filter((p) => p.id !== proj.id),
      });
    } else {
      setEditingSkill({
        ...editingSkill,
        relatedProjects: [...editingSkill.relatedProjects, proj],
      });
    }
  };

  // Overview Counts from Actual Data
  const totalCount = skills.length;
  const publishedCount = skills.filter((s) => s.isPublished && !s.isArchived).length;
  const draftCount = skills.filter((s) => s.isDraft && !s.isArchived).length;
  const featuredCount = skills.filter((s) => s.isFeatured).length;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Skills & Technology Management" description="Loading skills catalog..." />
        <LoadingSkeleton count={3} />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadSkillsData} />;
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <PageHeader
        title="Skills & Technology Management"
        description="Configure programming languages, frameworks, developer tools, category hierarchies, and public proficiency display."
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setRestoreModalOpen(true)}
            className="px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] text-[#334155] hover:text-[#0F172A] text-xs font-mono font-medium flex items-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>Restore Baseline</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPreviewDevice('desktop');
              setPreviewOpen(true);
            }}
            className="px-3.5 py-2 rounded-lg bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] text-[#334155] hover:text-[#0F172A] text-xs font-mono font-medium flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Eye size={13} />
            <span>Live Preview</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCategoryModalOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-[#F1F5F9] hover:bg-[#E2E8F0] text-white text-xs font-mono font-semibold flex items-center gap-2 transition-colors cursor-pointer shadow-sm"
          >
            <FolderPlus size={14} />
            <span>Manage Categories ({categories.length})</span>
          </button>

          <button
            type="button"
            onClick={handleOpenAddSkill}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-mono font-bold flex items-center gap-2 transition-colors cursor-pointer shadow-sm"
          >
            <Plus size={14} />
            <span>Add Skill</span>
          </button>
        </div>
      </PageHeader>

      {/* Metrics Overview Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-white border border-[#E2E8F0] space-y-1">
          <span className="text-[11px] font-mono text-[#64748B] uppercase tracking-wider">Total Catalog</span>
          <div className="text-2xl font-black font-mono text-[#0F172A]">{totalCount}</div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#E2E8F0] space-y-1">
          <span className="text-[11px] font-mono text-[#64748B] uppercase tracking-wider">Live Published</span>
          <div className="text-2xl font-black font-mono text-emerald-600">{publishedCount}</div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#E2E8F0] space-y-1">
          <span className="text-[11px] font-mono text-[#64748B] uppercase tracking-wider">Drafts & Staging</span>
          <div className="text-2xl font-black font-mono text-amber-600">{draftCount}</div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#E2E8F0] space-y-1">
          <span className="text-[11px] font-mono text-[#64748B] uppercase tracking-wider">Featured Skills</span>
          <div className="text-2xl font-black font-mono text-violet-600">{featuredCount}</div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-white border border-[#E2E8F0]">
        {/* Search */}
        <div className="relative w-full lg:w-72">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search skills by name, category..."
            className="w-full pl-9 pr-4 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Category Filter Dropdown */}
        <div className="flex items-center gap-2 w-full lg:w-auto">
          <span className="text-xs font-mono text-[#64748B] shrink-0">Category:</span>
          <select
            value={selectedCategoryFilter}
            onChange={(e) => setSelectedCategoryFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
          >
            <option value="all">All Categories ({categories.length})</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-1.5 w-full lg:w-auto overflow-x-auto">
          {(
            [
              { key: 'all', label: 'All', count: skills.length },
              { key: 'published', label: 'Published', count: publishedCount },
              { key: 'draft', label: 'Drafts', count: draftCount },
              { key: 'archived', label: 'Archived', count: skills.filter((s) => s.isArchived).length },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                statusFilter === tab.key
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

      {/* Skills Records Table / List */}
      {filteredSkills.length === 0 ? (
        <div className="p-12 text-center rounded-xl bg-white border border-[#E2E8F0] space-y-3">
          <Code size={36} className="mx-auto text-[#94A3B8]" />
          <h3 className="text-sm font-mono font-semibold text-[#0F172A]">No Skills Found</h3>
          <p className="text-xs font-mono text-[#64748B] max-w-sm mx-auto">
            {searchQuery
              ? `No skills match search '${searchQuery}'.`
              : 'Add technical competencies to display across the public portfolio.'}
          </p>
          <button
            type="button"
            onClick={handleOpenAddSkill}
            className="mt-2 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-mono font-bold"
          >
            <Plus size={13} />
            <span>Add Skill</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredSkills.map((skill, index) => (
            <div
              key={skill.id}
              className={`p-4 rounded-xl border transition-all ${
                skill.isArchived
                  ? 'bg-[#F8FAFC] border-[#E2E8F0] opacity-75'
                  : 'bg-white border-[#E2E8F0] hover:border-[#CBD5E1] shadow-sm'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                {/* Left: Technology Icon & Meta */}
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center shrink-0 shadow-inner">
                    <TechIcon
                      iconKey={skill.iconKey}
                      iconUrl={skill.iconUrl}
                      name={skill.name}
                      size={20}
                    />
                  </div>

                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[#0F172A] tracking-tight font-mono">
                        {skill.name}
                      </span>

                      <span className="px-2 py-0.5 rounded bg-[#F8FAFC] text-[#64748B] text-[10px] font-mono border border-[#E2E8F0]">
                        {skill.categoryName || 'General'}
                      </span>

                      {/* Status Badges */}
                      {skill.isArchived ? (
                        <StatusBadge status="archived" />
                      ) : skill.isPublished ? (
                        <StatusBadge status="published" />
                      ) : (
                        <StatusBadge status="draft" />
                      )}

                      {skill.isFeatured && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-purple-500/10 text-violet-600 border border-purple-500/30 flex items-center gap-1">
                          <Star size={10} className="fill-purple-400" />
                          <span>Featured</span>
                        </span>
                      )}

                      {skill.showProficiency && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                          {skill.proficiencyLevel}
                          {skill.percentage ? ` (${skill.percentage}%)` : ''}
                        </span>
                      )}
                    </div>

                    <p className="text-xs font-mono text-[#64748B] max-w-2xl line-clamp-1">
                      {skill.description || 'No detailed description.'}
                    </p>

                    {skill.relatedProjects && skill.relatedProjects.length > 0 && (
                      <div className="flex items-center gap-1.5 pt-1 text-[11px] font-mono text-[#64748B]">
                        <Tag size={11} className="text-emerald-600" />
                        <span>Associated with {skill.relatedProjects.length} project(s)</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: Actions and Reorder */}
                <div className="flex items-center gap-2 justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E2E8F0]">
                  {/* Reorder Arrows */}
                  <div className="flex items-center bg-[#F8FAFC] rounded-lg border border-[#E2E8F0] p-0.5">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => handleMoveSkillOrder(index, 'up')}
                      title="Move Up"
                      className="p-1 rounded text-[#64748B] hover:text-[#0F172A] disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      disabled={index === skills.length - 1}
                      onClick={() => handleMoveSkillOrder(index, 'down')}
                      title="Move Down"
                      className="p-1 rounded text-[#64748B] hover:text-[#0F172A] disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <ArrowDown size={13} />
                    </button>
                  </div>

                  {/* Featured Toggle */}
                  <button
                    type="button"
                    onClick={() => handleToggleFeatured(skill)}
                    title={skill.isFeatured ? 'Unfeature skill' : 'Mark as featured skill'}
                    className={`p-2 rounded-lg border transition-colors ${
                      skill.isFeatured
                        ? 'bg-purple-500/10 border-purple-500/30 text-violet-600'
                        : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    <Star size={13} className={skill.isFeatured ? 'fill-purple-400' : ''} />
                  </button>

                  {/* Publish / Unpublish */}
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(skill)}
                    title={skill.isPublished ? 'Unpublish from live website' : 'Publish to live website'}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium border transition-colors flex items-center gap-1.5 ${
                      skill.isPublished
                        ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/20'
                        : 'bg-[#F8FAFC] text-[#64748B] border-[#E2E8F0] hover:text-[#0F172A]'
                    }`}
                  >
                    <Globe size={12} />
                    <span>{skill.isPublished ? 'Live' : 'Draft'}</span>
                  </button>

                  {/* Archive Toggle */}
                  <button
                    type="button"
                    onClick={() => handleToggleArchive(skill)}
                    title={skill.isArchived ? 'Restore skill' : 'Archive skill'}
                    className="p-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#CBD5E1] text-[#64748B] hover:text-amber-600 transition-colors"
                  >
                    <Archive size={13} />
                  </button>

                  {/* Edit */}
                  <button
                    type="button"
                    onClick={() => handleOpenEditSkill(skill)}
                    title="Edit Skill"
                    className="p-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] hover:border-emerald-500/50 text-[#64748B] hover:text-emerald-600 transition-colors"
                  >
                    <Edit3 size={13} />
                  </button>

                  {/* Delete */}
                  <button
                    type="button"
                    onClick={() => {
                      setSkillToDelete(skill);
                      setDeleteSkillModalOpen(true);
                    }}
                    title="Delete Skill"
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
      {/* ADD / EDIT SKILL MODAL                                                    */}
      {/* ========================================================================= */}
      {isSkillModalOpen && editingSkill && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-3xl max-h-[90vh] bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-5 border-b border-[#E2E8F0] flex items-center justify-between bg-white">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-600">
                  <Code size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-mono font-bold text-[#0F172A]">
                    {editingSkill.id ? `Edit Skill: ${editingSkill.name}` : 'Add New Skill'}
                  </h3>
                  <p className="text-[11px] font-mono text-[#64748B]">
                    Configure technology metadata, icon, optional proficiency, and project associations.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsSkillModalOpen(false)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Subtabs (7 Grouped Sections) */}
            <div className="flex items-center gap-1 px-5 pt-3 border-b border-[#E2E8F0] bg-white overflow-x-auto">
              {(
                [
                  { key: 'basic', label: '1. Basic Info' },
                  { key: 'category', label: '2. Category' },
                  { key: 'icon', label: '3. Technology Icon' },
                  { key: 'proficiency', label: '4. Proficiency' },
                  { key: 'experience', label: '5. Experience' },
                  { key: 'projects', label: '6. Related Projects' },
                  { key: 'publishing', label: '7. Visibility & State' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setModalTab(tab.key)}
                  className={`px-3 py-2 text-xs font-mono font-medium border-b-2 whitespace-nowrap cursor-pointer transition-colors ${
                    modalTab === tab.key
                      ? 'border-emerald-400 text-emerald-600'
                      : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* SECTION 1: BASIC INFO */}
              {modalTab === 'basic' && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-mono text-[#334155]">
                      Skill / Technology Name <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={editingSkill.name}
                      onChange={(e) => setEditingSkill({ ...editingSkill, name: e.target.value })}
                      placeholder="e.g. Python, React, PostgreSQL"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-mono text-[#334155]">
                      Technical Description & Application Focus
                    </label>
                    <textarea
                      rows={3}
                      value={editingSkill.description || ''}
                      onChange={(e) =>
                        setEditingSkill({ ...editingSkill, description: e.target.value })
                      }
                      placeholder="e.g. Object-oriented architecture, concurrent pipelines, and modern algorithms..."
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              )}

              {/* SECTION 2: CATEGORY SELECTION */}
              {modalTab === 'category' && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-mono text-[#334155]">
                      Assign to Category <span className="text-rose-600">*</span>
                    </label>
                    <select
                      value={editingSkill.categoryId}
                      onChange={(e) => {
                        const selCat = categories.find((c) => c.id === e.target.value);
                        setEditingSkill({
                          ...editingSkill,
                          categoryId: e.target.value,
                          categoryName: selCat?.name || 'General',
                        });
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="p-3 rounded-lg bg-white border border-[#E2E8F0] flex items-center justify-between">
                    <div>
                      <div className="text-xs font-mono font-semibold text-[#0F172A]">Need a new category?</div>
                      <div className="text-[11px] font-mono text-[#64748B]">
                        Create custom categories anytime from the Category Manager
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsCategoryModalOpen(true)}
                      className="px-3 py-1.5 rounded-lg bg-[#F1F5F9] hover:bg-[#E2E8F0] text-white text-xs font-mono"
                    >
                      Open Manager
                    </button>
                  </div>
                </div>
              )}

              {/* SECTION 3: TECHNOLOGY ICON */}
              {modalTab === 'icon' && (
                <div className="space-y-5 animate-in fade-in duration-150">
                  {/* Current Active Icon */}
                  <div className="flex items-center gap-4 p-4 rounded-xl bg-white border border-[#E2E8F0]">
                    <div className="w-12 h-12 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center">
                      <TechIcon
                        iconKey={editingSkill.iconKey}
                        iconUrl={editingSkill.iconUrl}
                        name={editingSkill.name}
                        size={24}
                      />
                    </div>
                    <div>
                      <div className="text-xs font-mono font-bold text-[#0F172A]">Active Technology Icon</div>
                      <div className="text-[11px] font-mono text-[#64748B]">
                        Key: <span className="text-emerald-600">{editingSkill.iconKey}</span>
                        {editingSkill.iconUrl ? ' (Custom Uploaded Logo)' : ' (Standard Palette Icon)'}
                      </div>
                    </div>
                  </div>

                  {/* Standard Icon Palette */}
                  <div className="space-y-2">
                    <label className="block text-xs font-mono text-[#334155]">
                      Select Standard Technology Icon
                    </label>
                    <div className="grid grid-cols-6 sm:grid-cols-9 gap-2">
                      {STANDARD_ICON_KEYS.map((key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() =>
                            setEditingSkill({
                              ...editingSkill,
                              iconKey: key,
                              iconUrl: '', // Reset custom URL when standard chosen
                            })
                          }
                          className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${
                            editingSkill.iconKey === key && !editingSkill.iconUrl
                              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-600 shadow-sm'
                              : 'bg-white border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] hover:border-[#CBD5E1]'
                          }`}
                        >
                          <TechIcon iconKey={key} size={18} />
                          <span className="text-[9px] font-mono truncate w-full text-center">
                            {key}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Custom Upload Option */}
                  <div className="pt-3 border-t border-[#E2E8F0] space-y-2">
                    <label className="block text-xs font-mono text-[#334155]">
                      Or Upload Custom Logo / SVG Icon
                    </label>
                    <input
                      ref={iconUploadRef}
                      type="file"
                      accept=".svg,.png,.webp,.jpg,.jpeg"
                      onChange={handleIconUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => iconUploadRef.current?.click()}
                      className="px-4 py-2 rounded-lg bg-[#F1F5F9] hover:bg-[#E2E8F0] text-white text-xs font-mono font-medium flex items-center gap-2"
                    >
                      <Upload size={13} />
                      <span>Upload SVG / Image (max 2MB)</span>
                    </button>
                  </div>
                </div>
              )}

              {/* SECTION 4: PROFICIENCY MANAGEMENT */}
              {modalTab === 'proficiency' && (
                <div className="space-y-5 animate-in fade-in duration-150">
                  <div className="p-4 rounded-xl bg-white border border-[#E2E8F0] space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs font-mono font-bold text-[#0F172A]">
                          Display Proficiency Publicly
                        </div>
                        <div className="text-[11px] font-mono text-[#64748B]">
                          Keep proficiency hidden unless explicitly enabled
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={editingSkill.showProficiency}
                        onChange={(e) =>
                          setEditingSkill({
                            ...editingSkill,
                            showProficiency: e.target.checked,
                          })
                        }
                        className="w-4 h-4 rounded border-[#CBD5E1] text-emerald-500"
                      />
                    </div>
                  </div>

                  {editingSkill.showProficiency && (
                    <div className="space-y-4 p-4 rounded-xl bg-white border border-[#E2E8F0] animate-in fade-in duration-150">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-mono text-[#334155]">Proficiency Tier</label>
                        <select
                          value={editingSkill.proficiencyLevel}
                          onChange={(e) =>
                            setEditingSkill({
                              ...editingSkill,
                              proficiencyLevel: e.target.value as any,
                            })
                          }
                          className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
                        >
                          <option value="beginner">Beginner (Foundations & Syntax)</option>
                          <option value="intermediate">Intermediate (Applied Projects & Architecture)</option>
                          <option value="advanced">Advanced (Production Systems & Rigor)</option>
                          <option value="expert">Expert (Deep Research & Specialization)</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-mono text-[#334155]">
                          Optional Numerical Percentage (1 - 100)
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="100"
                          value={editingSkill.percentage || ''}
                          onChange={(e) =>
                            setEditingSkill({
                              ...editingSkill,
                              percentage: e.target.value ? Number(e.target.value) : undefined,
                            })
                          }
                          placeholder="Leave blank if unassessed"
                          className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* SECTION 5: EXPERIENCE DURATION */}
              {modalTab === 'experience' && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-mono text-[#334155]">
                      Optional Experience Duration
                    </label>
                    <input
                      type="text"
                      value={editingSkill.experienceDuration || ''}
                      onChange={(e) =>
                        setEditingSkill({ ...editingSkill, experienceDuration: e.target.value })
                      }
                      placeholder="e.g. 1+ years, or Academic Coursework (Leave empty if unverified)"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    />
                    <p className="text-[11px] font-mono text-[#64748B]">
                      Only supply confirmed durations. Never fabricate years of experience.
                    </p>
                  </div>
                </div>
              )}

              {/* SECTION 6: RELATED PROJECTS */}
              {modalTab === 'projects' && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <label className="block text-xs font-mono text-[#334155]">
                    Associate with Existing Portfolio Projects
                  </label>
                  <div className="space-y-2">
                    {AVAILABLE_PROJECTS.map((proj) => {
                      const isChecked = editingSkill.relatedProjects.some((p) => p.id === proj.id);
                      return (
                        <div
                          key={proj.id}
                          onClick={() => handleToggleProjectAssociation(proj)}
                          className={`p-3 rounded-lg border flex items-center justify-between cursor-pointer transition-all ${
                            isChecked
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-[#0F172A]'
                              : 'bg-white border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
                          }`}
                        >
                          <div className="text-xs font-mono font-medium">{proj.title}</div>
                          <div
                            className={`w-4 h-4 rounded border flex items-center justify-center ${
                              isChecked
                                ? 'bg-indigo-600 border-indigo-600 text-white'
                                : 'border-[#CBD5E1]'
                            }`}
                          >
                            {isChecked && <Check size={12} strokeWidth={3} />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* SECTION 7: VISIBILITY & PUBLISHING */}
              {modalTab === 'publishing' && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div className="p-4 rounded-xl bg-white border border-[#E2E8F0] space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs font-mono font-bold text-[#0F172A]">Live Publication Status</div>
                        <div className="text-[11px] font-mono text-[#64748B]">
                          When published, this skill is delivered to live portfolio visitors
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={editingSkill.isPublished}
                        onChange={(e) =>
                          setEditingSkill({
                            ...editingSkill,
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
                          Toggle visibility without unpublishing
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={editingSkill.isVisible}
                        onChange={(e) =>
                          setEditingSkill({ ...editingSkill, isVisible: e.target.checked })
                        }
                        className="w-4 h-4 rounded border-[#CBD5E1] text-emerald-500"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0]">
                      <div>
                        <div className="text-xs font-mono font-bold text-violet-600">Featured Skill</div>
                        <div className="text-[11px] font-mono text-[#64748B]">
                          Highlight skill in prominent card positions
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={editingSkill.isFeatured}
                        onChange={(e) =>
                          setEditingSkill({ ...editingSkill, isFeatured: e.target.checked })
                        }
                        className="w-4 h-4 rounded border-[#CBD5E1] text-purple-500"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0]">
                      <div>
                        <div className="text-xs font-mono font-bold text-amber-600">Archive Skill</div>
                        <div className="text-[11px] font-mono text-[#64748B]">
                          Kept for internal record but omitted from public queries
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={editingSkill.isArchived}
                        onChange={(e) =>
                          setEditingSkill({ ...editingSkill, isArchived: e.target.checked })
                        }
                        className="w-4 h-4 rounded border-[#CBD5E1] text-amber-500"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-[#E2E8F0] bg-white flex items-center justify-between">
              <button
                type="button"
                onClick={() => setIsSkillModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#334155] text-xs font-mono font-semibold"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSaveSkill}
                className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-mono font-bold flex items-center gap-2 cursor-pointer shadow-sm"
              >
                <Check size={14} />
                <span>Save Skill Record</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* CATEGORY MANAGER MODAL                                                    */}
      {/* ========================================================================= */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[85vh] bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl flex flex-col shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-[#E2E8F0] flex items-center justify-between bg-white">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-600">
                  <Layers size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-mono font-bold text-[#0F172A]">Skill Category Management</h3>
                  <p className="text-[11px] font-mono text-[#64748B]">
                    Add, edit, or safely delete skill categories and icon assignments.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsCategoryModalOpen(false);
                  setEditingCategory(null);
                  setNewCatName('');
                  setNewCatDesc('');
                }}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Add / Edit Category Form */}
              <div className="p-4 rounded-xl bg-white border border-[#E2E8F0] space-y-3">
                <h4 className="text-xs font-mono font-bold uppercase text-emerald-600 tracking-wider">
                  {editingCategory ? `Edit Category: ${editingCategory.name}` : 'Create New Category'}
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono text-[#64748B]">Category Name</label>
                    <input
                      type="text"
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      placeholder="e.g. Distributed Cloud Systems"
                      className="w-full px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-mono text-[#64748B]">Icon Key</label>
                    <select
                      value={newCatIcon}
                      onChange={(e) => setNewCatIcon(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A]"
                    >
                      <option value="code">Code</option>
                      <option value="layers">Layers (Frontend)</option>
                      <option value="terminal">Terminal (Backend)</option>
                      <option value="database">Database</option>
                      <option value="git-branch">Git Branch (Tools)</option>
                      <option value="cpu">CPU (Hardware/AI)</option>
                      <option value="wrench">Wrench (Engineering)</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-[11px] font-mono text-[#64748B]">Description</label>
                    <input
                      type="text"
                      value={newCatDesc}
                      onChange={(e) => setNewCatDesc(e.target.value)}
                      placeholder="Short summary of domain focus..."
                      className="w-full px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#0F172A]"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  {editingCategory && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCategory(null);
                        setNewCatName('');
                        setNewCatDesc('');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#334155] text-xs font-mono"
                    >
                      Cancel Edit
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleSaveCategory}
                    className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-mono font-bold"
                  >
                    {editingCategory ? 'Update Category' : 'Create Category'}
                  </button>
                </div>
              </div>

              {/* Existing Categories List */}
              <div className="space-y-2">
                <h5 className="text-xs font-mono font-semibold text-[#64748B]">
                  Configured Categories ({categories.length})
                </h5>
                <div className="space-y-2">
                  {categories.map((cat) => {
                    const skillCount = skills.filter((s) => s.categoryId === cat.id).length;
                    return (
                      <div
                        key={cat.id}
                        className="p-3 rounded-lg bg-white border border-[#E2E8F0] flex items-center justify-between"
                      >
                        <div className="space-y-0.5">
                          <div className="text-xs font-mono font-bold text-[#0F172A] flex items-center gap-2">
                            <span>{cat.name}</span>
                            <span className="px-1.5 py-0.2 rounded bg-[#F1F5F9] text-[10px] text-[#64748B]">
                              {skillCount} skill(s)
                            </span>
                          </div>
                          {cat.description && (
                            <p className="text-[11px] font-mono text-[#64748B]">{cat.description}</p>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCategory(cat);
                              setNewCatName(cat.name);
                              setNewCatDesc(cat.description || '');
                              setNewCatIcon(cat.iconKey || 'code');
                            }}
                            className="p-1.5 rounded text-[#64748B] hover:text-[#0F172A]"
                          >
                            <Edit3 size={13} />
                          </button>
                          <button
                            type="button"
                            disabled={categories.length <= 1}
                            onClick={() => {
                              setCategoryToDelete(cat);
                              const other = categories.find((c) => c.id !== cat.id);
                              setReassignTargetCatId(other ? other.id : '');
                              setDeleteCatModalOpen(true);
                            }}
                            className="p-1.5 rounded text-[#64748B] hover:text-rose-600 disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* LIVE PREVIEW MODAL (DESKTOP & MOBILE VIEWPORTS)                          */}
      {/* ========================================================================= */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-5xl max-h-[90vh] bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl flex flex-col shadow-2xl overflow-hidden">
            {/* Viewport Simulation Toolbar */}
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

            {/* Simulated Live Skills Section */}
            <div className="flex-1 overflow-y-auto p-6 bg-[#F8FAFC] flex justify-center">
              <div
                className={`transition-all duration-300 w-full ${
                  previewDevice === 'mobile' ? 'max-w-sm' : 'max-w-4xl'
                }`}
              >
                <div className="space-y-6">
                  <div className="text-center space-y-1">
                    <span className="text-xs uppercase font-mono tracking-widest text-emerald-600">
                      02. Technical Arsenal
                    </span>
                    <h3 className="text-2xl font-bold text-[#0F172A] tracking-tight">Skills & Technologies</h3>
                    <p className="text-xs text-[#64748B] max-w-md mx-auto">
                      Confirmed skills I have practiced and built with. Zero inflated titles.
                    </p>
                  </div>

                  <div
                    className={`grid gap-4 ${
                      previewDevice === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'
                    }`}
                  >
                    {categories.map((cat) => {
                      const catSkills = skills.filter(
                        (s) => s.categoryId === cat.id && s.isPublished && s.isVisible && !s.isArchived
                      );
                      if (catSkills.length === 0) return null;

                      return (
                        <div
                          key={cat.id}
                          className="p-5 rounded-2xl bg-[#F8FAFC] border border-emerald-950/70 space-y-4"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-500/20 flex items-center justify-center text-emerald-600">
                              <TechIcon iconKey={cat.iconKey} size={16} />
                            </div>
                            <h4 className="text-sm font-bold text-[#0F172A] font-mono">{cat.name}</h4>
                          </div>

                          <div className="space-y-2">
                            {catSkills.map((s) => (
                              <div
                                key={s.id}
                                className="p-2.5 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-between"
                              >
                                <div className="flex items-center gap-2.5">
                                  <TechIcon
                                    iconKey={s.iconKey}
                                    iconUrl={s.iconUrl}
                                    name={s.name}
                                    size={16}
                                  />
                                  <div>
                                    <div className="text-xs font-bold text-[#0F172A] font-mono">{s.name}</div>
                                    {s.description && (
                                      <p className="text-[10px] text-[#64748B] line-clamp-1">
                                        {s.description}
                                      </p>
                                    )}
                                  </div>
                                </div>

                                {s.showProficiency && (
                                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                                    {s.proficiencyLevel}
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* CONFIRMATION MODALS                                                     */}
      {/* ========================================================================= */}
      <ConfirmModal
        isOpen={deleteSkillModalOpen}
        title="Delete Skill?"
        message={`Are you sure you want to remove '${skillToDelete?.name}'? Any associated project references will be safely unlinked.`}
        confirmLabel="Delete Skill"
        variant="danger"
        onConfirm={handleConfirmDeleteSkill}
        onCancel={() => {
          setSkillToDelete(null);
          setDeleteSkillModalOpen(false);
        }}
      />

      <ConfirmModal
        isOpen={deleteCatModalOpen}
        title="Delete Category?"
        message={`Deleting '${categoryToDelete?.name}' will safely reallocate any attached skills to another available category. Proceed?`}
        confirmLabel="Delete Category"
        variant="danger"
        onConfirm={handleConfirmDeleteCategory}
        onCancel={() => {
          setCategoryToDelete(null);
          setDeleteCatModalOpen(false);
        }}
      />

      <ConfirmModal
        isOpen={restoreModalOpen}
        title="Restore Default Skills Baseline?"
        message="This will reset the catalog back to the 10 verified confirmed skills (Python, Java, HTML, CSS, JavaScript, React, Node.js, SQL, Git, GitHub). You can review before publishing."
        confirmLabel="Restore Baseline"
        variant="warning"
        onConfirm={handleRestoreDefaults}
        onCancel={() => setRestoreModalOpen(false)}
      />
    </div>
  );
};

export default AdminSkillsPage;
