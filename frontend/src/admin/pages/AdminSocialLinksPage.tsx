import React, { useState, useEffect, useMemo } from 'react';
import {
  Share2,
  Plus,
  Trash2,
  Edit2,
  Eye,
  EyeOff,
  ExternalLink,
  Search,
  ArrowUp,
  ArrowDown,
  ShieldCheck,
  AlertTriangle,
  XCircle,
  FolderPlus,
  RotateCw,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';
import { customLinksService } from '../../services/customLinksService';
import type { SocialLinkRecord, LinkCategory } from '../../services/customLinksService';
import { useCustomLinks } from '../../context/CustomLinksContext';

export const AdminSocialLinksPage: React.FC<{ initialCategory?: string }> = ({
  initialCategory = 'all',
}) => {
  const { refreshLinks: refreshPublicContext } = useCustomLinks();

  const [links, setLinks] = useState<SocialLinkRecord[]>([]);
  const [categories, setCategories] = useState<LinkCategory[]>([]);
  const [, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);

  useEffect(() => {
    setSelectedCategory(initialCategory || 'all');
  }, [initialCategory]);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Link Edit / Create Modal state
  const [isLinkModalOpen, setIsLinkModalOpen] = useState<boolean>(false);
  const [editingLink, setEditingLink] = useState<Partial<SocialLinkRecord> | null>(null);

  // Category Manager Modal state
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState<boolean>(false);
  const [newCategoryName, setNewCategoryName] = useState<string>('');
  const [newCategoryDesc, setNewCategoryDesc] = useState<string>('');

  // Selected links for bulk operations
  const [selectedLinkIds, setSelectedLinkIds] = useState<string[]>([]);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  const loadAllData = async () => {
    setIsLoading(true);
    try {
      const [linksData, catData] = await Promise.all([
        customLinksService.getAllLinks(),
        customLinksService.getCategories(),
      ]);
      setLinks(linksData);
      setCategories(catData);
    } catch {
      // Fallback
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Filtered links
  const filteredLinks = useMemo(() => {
    return links.filter((l) => {
      const matchesCat = selectedCategory === 'all' || l.categorySlug === selectedCategory;
      const matchesSearch =
        !searchQuery.trim() ||
        l.platform.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.url.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [links, selectedCategory, searchQuery]);

  // Summary Metrics
  const metrics = useMemo(() => {
    const total = links.length;
    const active = links.filter((l) => l.isVisible && l.status === 'active').length;
    const broken = links.filter((l) => l.verificationStatus === 'broken').length;
    const totalClicks = links.reduce((sum, l) => sum + (l.clickCount || 0), 0);
    return { total, active, broken, totalClicks };
  }, [links]);

  // Open modal for Create or Edit
  const handleOpenLinkModal = (link?: SocialLinkRecord) => {
    if (link) {
      setEditingLink(JSON.parse(JSON.stringify(link)));
    } else {
      setEditingLink({
        platform: '',
        title: '',
        url: '',
        iconKey: 'link',
        categorySlug: categories[0]?.slug || 'developer-profiles',
        description: '',
        displayLocations: ['footer', 'contact'],
        appearanceMode: 'icon_text',
        appearanceCustom: {},
        openInNewTab: true,
        tooltipText: '',
        badgeText: '',
        status: 'active',
        isVisible: true,
      });
    }
    setIsLinkModalOpen(true);
  };

  const handleSaveLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLink?.platform || !editingLink?.url) return;

    setStatusMessage(null);
    try {
      if (editingLink.id) {
        await customLinksService.updateLink(editingLink.id, editingLink);
        setStatusMessage({ type: 'success', text: `Link "${editingLink.title || editingLink.platform}" updated!` });
      } else {
        await customLinksService.createLink(editingLink);
        setStatusMessage({ type: 'success', text: `New link "${editingLink.title || editingLink.platform}" added!` });
      }
      setIsLinkModalOpen(false);
      await loadAllData();
      await refreshPublicContext();
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to save link.' });
    }
  };

  const handleDeleteLink = async (id: string, name: string) => {
    if (!window.confirm(`Delete the link "${name}"?`)) return;
    try {
      await customLinksService.deleteLink(id);
      await loadAllData();
      await refreshPublicContext();
      setStatusMessage({ type: 'success', text: `Link "${name}" deleted.` });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to delete link.' });
    }
  };

  const handleToggleVisibility = async (link: SocialLinkRecord) => {
    try {
      await customLinksService.updateLink(link.id, { isVisible: !link.isVisible });
      await loadAllData();
      await refreshPublicContext();
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to toggle visibility.' });
    }
  };

  const handleVerifyLink = async (id: string) => {
    setVerifyingId(id);
    try {
      const res = await customLinksService.verifyLink(id);
      await loadAllData();
      setStatusMessage({
        type: res.status === 'verified' ? 'success' : 'error',
        text: `Link verification: status is ${res.status.toUpperCase()}${res.error ? ` (${res.error})` : ''}.`,
      });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Verification probe failed.' });
    } finally {
      setVerifyingId(null);
    }
  };

  const handleMoveOrder = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= filteredLinks.length) return;

    const newOrder = [...filteredLinks];
    const temp = newOrder[index];
    newOrder[index] = newOrder[targetIndex];
    newOrder[targetIndex] = temp;

    const linkIds = newOrder.map((l) => l.id);
    try {
      await customLinksService.reorderLinks(linkIds);
      await loadAllData();
      await refreshPublicContext();
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to reorder links.' });
    }
  };

  // Bulk visibility
  const handleBulkVisibility = async (isVisible: boolean) => {
    if (selectedLinkIds.length === 0) return;
    try {
      await customLinksService.bulkVisibility(selectedLinkIds, isVisible);
      setSelectedLinkIds([]);
      await loadAllData();
      await refreshPublicContext();
      setStatusMessage({ type: 'success', text: `Updated visibility for ${selectedLinkIds.length} links.` });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Bulk update failed.' });
    }
  };

  // Category creation
  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    try {
      const created = await customLinksService.createCategory({
        name: newCategoryName.trim(),
        description: newCategoryDesc.trim(),
      });
      setCategories((prev) => [...prev, created]);
      setNewCategoryName('');
      setNewCategoryDesc('');
      setStatusMessage({ type: 'success', text: `Category "${created.name}" created!` });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to create category.' });
    }
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    if (!window.confirm(`Delete category "${name}"?`)) return;
    try {
      await customLinksService.deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      setStatusMessage({ type: 'success', text: `Category "${name}" removed.` });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Cannot delete category.' });
    }
  };

  // Quick platform presets helper
  const PLATFORMS_PRESETS = [
    { name: 'GitHub', icon: 'github', defaultUrl: 'https://github.com/username', cat: 'social-profiles' },
    { name: 'LinkedIn', icon: 'linkedin', defaultUrl: 'https://linkedin.com/in/username', cat: 'social-profiles' },
    { name: 'Instagram', icon: 'camera', defaultUrl: 'https://instagram.com/username', cat: 'social-profiles' },
    { name: 'X / Twitter', icon: 'share-2', defaultUrl: 'https://x.com/username', cat: 'social-profiles' },
    { name: 'LeetCode', icon: 'code', defaultUrl: 'https://leetcode.com/u/username', cat: 'coding-profiles' },
    { name: 'CodeChef', icon: 'award', defaultUrl: 'https://codechef.com/users/username', cat: 'coding-profiles' },
    { name: 'HackerRank', icon: 'terminal', defaultUrl: 'https://hackerrank.com/profile/username', cat: 'coding-profiles' },
    { name: 'GeeksforGeeks', icon: 'code', defaultUrl: 'https://auth.geeksforgeeks.org/user/username', cat: 'coding-profiles' },
    { name: 'GitHub Repository', icon: 'github', defaultUrl: 'https://github.com/username/repo', cat: 'project-links' },
    { name: 'Live Demo', icon: 'globe', defaultUrl: 'https://demo.example.com', cat: 'project-links' },
    { name: 'Email', icon: 'mail', defaultUrl: 'mailto:name@example.com', cat: 'contact-links' },
    { name: 'Phone', icon: 'phone', defaultUrl: 'tel:+919876543210', cat: 'contact-links' },
    { name: 'Custom Link', icon: 'globe', defaultUrl: 'https://yoursite.com', cat: 'custom-links' },
  ];

  const getUrlValidationWarning = (urlVal?: string): string | null => {
    if (!urlVal || !urlVal.trim()) return null;
    const t = urlVal.trim().toLowerCase();
    if (t.startsWith('javascript:') || t.startsWith('data:') || t.startsWith('vbscript:')) {
      return 'Unsafe protocol blocked (javascript:, data:, vbscript: are disallowed).';
    }
    if (!t.startsWith('https://') && !t.startsWith('http://') && !t.startsWith('mailto:') && !t.startsWith('tel:')) {
      return 'URL should start with https://, http://, mailto:, or tel:';
    }
    return null;
  };

  const handlePublishAllLinks = async () => {
    try {
      const res = await customLinksService.publishLinks();
      await loadAllData();
      await refreshPublicContext();
      setStatusMessage({
        type: 'success',
        text: `Published ${res.publishedCount} staged link update(s) live to public website!`,
      });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to publish links.' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-[#111111]">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-[#E8E8E8]">
        <div>
          <div className="flex items-center gap-3">
            <span className="p-2.5 bg-[#F1F3F6] rounded-xl text-[#315EFB]">
              <Share2 className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#111111]">Social & Custom Links Manager</h1>
              <p className="text-sm text-[#606060] mt-0.5">
                Control all external profiles, coding accounts, direct contact channels, custom categories, and display locations.
              </p>
            </div>
          </div>
        </div>

        {/* Global Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setIsCategoryModalOpen(true)}
            className="px-4 py-2 border border-[#E8E8E8] text-[#606060] hover:text-[#111111] hover:bg-[#F7F8FA] rounded-xl text-sm font-medium transition flex items-center gap-2 cursor-pointer"
          >
            <FolderPlus className="w-4 h-4" />
            Categories ({categories.length})
          </button>
          <button
            onClick={handlePublishAllLinks}
            className="px-4 py-2 border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-xl text-sm font-semibold transition flex items-center gap-2 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            Publish Link Drafts
          </button>
          <button
            onClick={() => handleOpenLinkModal()}
            className="px-5 py-2 bg-[#315EFB] hover:bg-[#2249D4] text-white rounded-xl text-sm font-semibold shadow-sm transition flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add New Link
          </button>
        </div>
      </div>

      {/* Status Notice */}
      {statusMessage && (
        <div
          className={`p-4 rounded-xl flex items-center justify-between gap-3 text-sm ${
            statusMessage.type === 'success'
              ? 'bg-[#EBF0FF] text-[#1E40AF] border border-[#BFDBFE]'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-[#315EFB]" />
            ) : (
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-600" />
            )}
            <span>{statusMessage.text}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-xs font-semibold hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-[#E8E8E8] shadow-xs">
          <span className="text-xs text-[#8A8A8A] font-medium block">Total Configured</span>
          <span className="text-2xl font-bold text-[#111111] mt-1 block">{metrics.total}</span>
        </div>
        <div className="p-5 bg-white rounded-2xl border border-[#E8E8E8] shadow-xs">
          <span className="text-xs text-[#8A8A8A] font-medium block">Active on Website</span>
          <span className="text-2xl font-bold text-emerald-600 mt-1 block">{metrics.active}</span>
        </div>
        <div className="p-5 bg-white rounded-2xl border border-[#E8E8E8] shadow-xs">
          <span className="text-xs text-[#8A8A8A] font-medium block">Broken Links Warning</span>
          <span className={`text-2xl font-bold mt-1 block ${metrics.broken > 0 ? 'text-red-600' : 'text-[#8A8A8A]'}`}>
            {metrics.broken}
          </span>
        </div>
        <div className="p-5 bg-white rounded-2xl border border-[#E8E8E8] shadow-xs">
          <span className="text-xs text-[#8A8A8A] font-medium block">Total Clicks Tracked</span>
          <span className="text-2xl font-bold text-[#315EFB] mt-1 block">{metrics.totalClicks}</span>
        </div>
      </div>

      {/* Filter and Category Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
              selectedCategory === 'all'
                ? 'bg-[#315EFB] text-white shadow-xs'
                : 'bg-white border border-[#E8E8E8] text-[#606060] hover:text-[#111111]'
            }`}
          >
            All Categories ({links.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.slug)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                selectedCategory === cat.slug
                  ? 'bg-[#315EFB] text-white shadow-xs'
                  : 'bg-white border border-[#E8E8E8] text-[#606060] hover:text-[#111111]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#8A8A8A]" />
          <input
            type="text"
            placeholder="Search links..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-[#E8E8E8] rounded-xl text-sm focus:outline-none focus:border-[#315EFB]"
          />
        </div>
      </div>

      {/* Bulk Action Controls */}
      {selectedLinkIds.length > 0 && (
        <div className="p-3 bg-[#EBF0FF] rounded-xl border border-[#BFDBFE] flex items-center justify-between text-xs text-[#1E40AF]">
          <span>{selectedLinkIds.length} link(s) selected</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleBulkVisibility(true)}
              className="px-3 py-1 bg-white hover:bg-emerald-50 text-emerald-700 rounded-lg font-semibold border border-[#E8E8E8]"
            >
              Enable All
            </button>
            <button
              onClick={() => handleBulkVisibility(false)}
              className="px-3 py-1 bg-white hover:bg-gray-50 text-[#606060] rounded-lg font-semibold border border-[#E8E8E8]"
            >
              Hide All
            </button>
            <button
              onClick={() => setSelectedLinkIds([])}
              className="px-2 py-1 text-xs text-[#606060] hover:underline"
            >
              Deselect
            </button>
          </div>
        </div>
      )}

      {/* Links Table */}
      <div className="bg-white rounded-2xl border border-[#E8E8E8] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#111111]">
            <thead className="bg-[#F7F8FA] border-b border-[#E8E8E8] text-xs font-bold text-[#606060] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 w-10">
                  <input
                    type="checkbox"
                    checked={selectedLinkIds.length > 0 && selectedLinkIds.length === filteredLinks.length}
                    onChange={(e) => {
                      if (e.target.checked) setSelectedLinkIds(filteredLinks.map((l) => l.id));
                      else setSelectedLinkIds([]);
                    }}
                    className="rounded border-[#E8E8E8] text-[#315EFB] focus:ring-0"
                  />
                </th>
                <th className="py-3 px-4 w-16 text-center">Order</th>
                <th className="py-3 px-4">Platform & Title</th>
                <th className="py-3 px-4">Destination URL</th>
                <th className="py-3 px-4">Display Placements</th>
                <th className="py-3 px-4 text-center">Health Status</th>
                <th className="py-3 px-4 text-center">Clicks</th>
                <th className="py-3 px-4 text-center">Visible</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E8E8]">
              {filteredLinks.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-[#8A8A8A] text-sm">
                    No custom links found matching criteria. Click "+ Add New Link" to create one.
                  </td>
                </tr>
              ) : (
                filteredLinks.map((link, idx) => (
                  <tr key={link.id} className="hover:bg-[#F7F8FA]/60 transition">
                    {/* Checkbox */}
                    <td className="py-3.5 px-4">
                      <input
                        type="checkbox"
                        checked={selectedLinkIds.includes(link.id)}
                        onChange={(e) => {
                          if (e.target.checked) setSelectedLinkIds((prev) => [...prev, link.id]);
                          else setSelectedLinkIds((prev) => prev.filter((id) => id !== link.id));
                        }}
                        className="rounded border-[#E8E8E8] text-[#315EFB] focus:ring-0"
                      />
                    </td>

                    {/* Order up / down */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          disabled={idx === 0}
                          onClick={() => handleMoveOrder(idx, 'up')}
                          className="p-1 hover:bg-[#E8E8E8] rounded disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5 text-[#606060]" />
                        </button>
                        <button
                          disabled={idx === filteredLinks.length - 1}
                          onClick={() => handleMoveOrder(idx, 'down')}
                          className="p-1 hover:bg-[#E8E8E8] rounded disabled:opacity-30"
                        >
                          <ArrowDown className="w-3.5 h-3.5 text-[#606060]" />
                        </button>
                      </div>
                    </td>

                    {/* Platform & Title */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#F1F3F6] flex items-center justify-center text-[#315EFB] font-bold text-xs uppercase">
                          {link.platform.slice(0, 2)}
                        </div>
                        <div>
                          <div className="font-bold text-sm text-[#111111]">{link.title || link.platform}</div>
                          <span className="text-xs text-[#8A8A8A] capitalize">
                            {link.platform} • {link.categorySlug.replace(/-/g, ' ')}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* URL */}
                    <td className="py-3.5 px-4">
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-mono text-[#315EFB] hover:underline flex items-center gap-1.5 max-w-xs truncate"
                      >
                        <span className="truncate">{link.url}</span>
                        <ExternalLink className="w-3 h-3 flex-shrink-0 opacity-70" />
                      </a>
                    </td>

                    {/* Placements */}
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {(link.displayLocations || []).map((loc, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 bg-[#F1F3F6] text-[#606060] rounded-md text-[11px] font-medium capitalize"
                          >
                            {loc}
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Health Status */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="inline-flex items-center gap-1.5">
                        {link.verificationStatus === 'verified' && (
                          <span
                            title="Verified link"
                            className="p-1 text-emerald-600 bg-emerald-50 rounded-md"
                          >
                            <ShieldCheck className="w-4 h-4" />
                          </span>
                        )}
                        {link.verificationStatus === 'broken' && (
                          <span
                            title={link.verificationError || 'Broken link'}
                            className="p-1 text-red-600 bg-red-50 rounded-md"
                          >
                            <XCircle className="w-4 h-4" />
                          </span>
                        )}
                        {link.verificationStatus === 'warning' && (
                          <span
                            title={link.verificationError || 'Warning / slow response'}
                            className="p-1 text-amber-600 bg-amber-50 rounded-md"
                          >
                            <AlertTriangle className="w-4 h-4" />
                          </span>
                        )}

                        <button
                          onClick={() => handleVerifyLink(link.id)}
                          disabled={verifyingId === link.id}
                          title="Probe link health now"
                          className="p-1 hover:bg-[#E8E8E8] rounded text-[#8A8A8A] hover:text-[#111111]"
                        >
                          <RotateCw className={`w-3.5 h-3.5 ${verifyingId === link.id ? 'animate-spin' : ''}`} />
                        </button>
                      </div>
                    </td>

                    {/* Clicks */}
                    <td className="py-3.5 px-4 text-center font-mono text-xs text-[#606060]">
                      {link.clickCount || 0}
                    </td>

                    {/* Visible Toggle */}
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => handleToggleVisibility(link)}
                        className={`p-1.5 rounded-lg transition ${
                          link.isVisible
                            ? 'text-[#315EFB] hover:bg-[#EBF0FF]'
                            : 'text-[#8A8A8A] hover:bg-[#F1F3F6]'
                        }`}
                        title={link.isVisible ? 'Visible (Click to hide)' : 'Hidden (Click to show)'}
                      >
                        {link.isVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenLinkModal(link)}
                          className="p-1.5 hover:bg-[#F1F3F6] rounded-lg text-[#606060] hover:text-[#111111]"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteLink(link.id, link.title || link.platform)}
                          className="p-1.5 hover:bg-red-50 rounded-lg text-[#8A8A8A] hover:text-red-600"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE / EDIT LINK MODAL */}
      {isLinkModalOpen && editingLink && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-[#E8E8E8] shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="p-6 border-b border-[#E8E8E8] flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#111111]">
                  {editingLink.id ? `Edit Link: ${editingLink.title || editingLink.platform}` : 'Add New Link'}
                </h3>
                <p className="text-xs text-[#606060]">Configure platform, validated URL, and display placements.</p>
              </div>
              <button
                onClick={() => setIsLinkModalOpen(false)}
                className="p-2 hover:bg-[#F7F8FA] rounded-xl text-[#8A8A8A] hover:text-[#111111]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveLink} className="p-6 overflow-y-auto space-y-5 flex-1">
              {/* Quick Presets Dropdown */}
              {!editingLink.id && (
                <div className="space-y-1.5 bg-[#F7F8FA] p-3 rounded-xl border border-[#E8E8E8]">
                  <label className="text-xs font-bold text-[#606060] uppercase">Quick Platform Auto-Fill</label>
                  <div className="flex flex-wrap gap-1.5">
                    {PLATFORMS_PRESETS.slice(0, 8).map((preset) => (
                      <button
                        type="button"
                        key={preset.name}
                        onClick={() => {
                          setEditingLink({
                            ...editingLink,
                            platform: preset.name,
                            title: `${preset.name} Profile`,
                            url: preset.defaultUrl,
                            categorySlug: preset.cat,
                            iconKey: preset.icon,
                          });
                        }}
                        className="px-2.5 py-1 bg-white hover:bg-[#EBF0FF] border border-[#E8E8E8] rounded-lg text-xs font-medium text-[#111111]"
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#606060]">Platform Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. GitHub, LinkedIn, LeetCode"
                    value={editingLink.platform || ''}
                    onChange={(e) => setEditingLink({ ...editingLink, platform: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#F7F8FA] border border-[#E8E8E8] rounded-xl text-sm focus:outline-none focus:border-[#315EFB]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#606060]">Link Display Title</label>
                  <input
                    type="text"
                    placeholder="e.g. GitHub Open-Source Repositories"
                    value={editingLink.title || ''}
                    onChange={(e) => setEditingLink({ ...editingLink, title: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#F7F8FA] border border-[#E8E8E8] rounded-xl text-sm focus:outline-none focus:border-[#315EFB]"
                  />
                </div>
              </div>

              {/* URL + Validation + Live Test */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#606060]">Destination URL *</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    required
                    placeholder="https://... or mailto:... or tel:..."
                    value={editingLink.url || ''}
                    onChange={(e) => setEditingLink({ ...editingLink, url: e.target.value })}
                    className="flex-1 px-3.5 py-2 bg-[#F7F8FA] border border-[#E8E8E8] rounded-xl text-sm font-mono focus:outline-none focus:border-[#315EFB]"
                  />
                  {editingLink.url && !getUrlValidationWarning(editingLink.url) && (
                    <a
                      href={editingLink.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 rounded-xl border border-[#CBD5E1] bg-white text-xs font-bold text-[#0F172A] hover:border-[#315EFB] flex items-center gap-1"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-[#315EFB]" />
                      Test
                    </a>
                  )}
                </div>
                {getUrlValidationWarning(editingLink.url) ? (
                  <p className="text-[11px] font-semibold text-rose-600">
                    {getUrlValidationWarning(editingLink.url)}
                  </p>
                ) : (
                  <p className="text-[11px] text-[#8A8A8A]">
                    Supported protocols: https://, http://, mailto:, tel:. Unsafe schemes like javascript: are rejected.
                  </p>
                )}
              </div>

              {/* Category & Icon */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#606060]">Category</label>
                  <select
                    value={editingLink.categorySlug || 'developer-profiles'}
                    onChange={(e) => setEditingLink({ ...editingLink, categorySlug: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#F7F8FA] border border-[#E8E8E8] rounded-xl text-sm focus:outline-none focus:border-[#315EFB]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#606060]">Appearance Mode</label>
                  <select
                    value={editingLink.appearanceMode || 'icon_text'}
                    onChange={(e) => setEditingLink({ ...editingLink, appearanceMode: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#F7F8FA] border border-[#E8E8E8] rounded-xl text-sm focus:outline-none focus:border-[#315EFB]"
                  >
                    <option value="icon_text">Icon + Text</option>
                    <option value="icon_only">Icon Only</option>
                    <option value="text_only">Text Only</option>
                    <option value="icon_tooltip">Icon + Hover Tooltip</option>
                    <option value="small_button">Small Pill Button</option>
                    <option value="large_button">Large CTA Button</option>
                    <option value="social_card">Interactive Social Card</option>
                    <option value="minimal_inline">Minimal Inline Link</option>
                  </select>
                </div>
              </div>

              {/* Display Locations Checkboxes */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#606060]">Display Placements</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'navbar', label: 'Top Navbar' },
                    { id: 'hero', label: 'Hero Section' },
                    { id: 'about', label: 'About Section' },
                    { id: 'contact', label: 'Contact Section' },
                    { id: 'footer', label: 'Website Footer' },
                    { id: 'social_section', label: 'Social Section' },
                    { id: 'resume', label: 'Resume Section' },
                    { id: 'custom', label: 'Custom Section' },
                  ].map((loc) => {
                    const current = editingLink.displayLocations || [];
                    const isChecked = current.includes(loc.id);

                    return (
                      <label
                        key={loc.id}
                        className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-medium cursor-pointer transition ${
                          isChecked
                            ? 'bg-[#EBF0FF] border-[#315EFB] text-[#315EFB]'
                            : 'bg-[#F7F8FA] border-[#E8E8E8] text-[#606060]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setEditingLink({ ...editingLink, displayLocations: [...current, loc.id] });
                            } else {
                              setEditingLink({
                                ...editingLink,
                                displayLocations: current.filter((x) => x !== loc.id),
                              });
                            }
                          }}
                          className="rounded border-[#E8E8E8] text-[#315EFB] focus:ring-0"
                        />
                        {loc.label}
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Tooltip & Badge */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#606060]">Hover Tooltip Text</label>
                  <input
                    type="text"
                    placeholder="e.g. Verified LeetCode Knight Profile"
                    value={editingLink.tooltipText || ''}
                    onChange={(e) => setEditingLink({ ...editingLink, tooltipText: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#F7F8FA] border border-[#E8E8E8] rounded-xl text-sm focus:outline-none focus:border-[#315EFB]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#606060]">Optional Badge Pill</label>
                  <input
                    type="text"
                    placeholder="e.g. 9.2 CGPA, Star Coder"
                    value={editingLink.badgeText || ''}
                    onChange={(e) => setEditingLink({ ...editingLink, badgeText: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#F7F8FA] border border-[#E8E8E8] rounded-xl text-sm focus:outline-none focus:border-[#315EFB]"
                  />
                </div>
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="flex items-center gap-2 text-xs font-medium text-[#111111] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingLink.openInNewTab ?? true}
                    onChange={(e) => setEditingLink({ ...editingLink, openInNewTab: e.target.checked })}
                    className="rounded border-[#E8E8E8] text-[#315EFB] focus:ring-0"
                  />
                  Open in New Tab (`target="_blank"`)
                </label>
                <label className="flex items-center gap-2 text-xs font-medium text-[#111111] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingLink.isVisible ?? true}
                    onChange={(e) => setEditingLink({ ...editingLink, isVisible: e.target.checked })}
                    className="rounded border-[#E8E8E8] text-[#315EFB] focus:ring-0"
                  />
                  Visible on Website
                </label>
                <label className="flex items-center gap-2 text-xs font-medium text-[#111111] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingLink.isFeatured ?? false}
                    onChange={(e) => setEditingLink({ ...editingLink, isFeatured: e.target.checked })}
                    className="rounded border-[#E8E8E8] text-[#315EFB] focus:ring-0"
                  />
                  Featured Link
                </label>
                <label className="flex items-center gap-2 text-xs font-medium text-amber-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingLink.isDraft ?? false}
                    onChange={(e) => setEditingLink({ ...editingLink, isDraft: e.target.checked })}
                    className="rounded border-amber-300 text-amber-600 focus:ring-0"
                  />
                  Save as Draft (hide from live site until published)
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-[#E8E8E8] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsLinkModalOpen(false)}
                  className="px-4 py-2 border border-[#E8E8E8] text-[#606060] rounded-xl text-sm font-medium hover:bg-[#F7F8FA]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#315EFB] hover:bg-[#2249D4] text-white rounded-xl text-sm font-semibold shadow-sm transition"
                >
                  Save Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CATEGORIES MANAGEMENT MODAL */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-[#E8E8E8] shadow-2xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="p-6 border-b border-[#E8E8E8] flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#111111]">Link Categories</h3>
                <p className="text-xs text-[#606060]">Create and organize custom categories for your links.</p>
              </div>
              <button
                onClick={() => setIsCategoryModalOpen(false)}
                className="p-2 hover:bg-[#F7F8FA] rounded-xl text-[#8A8A8A] hover:text-[#111111]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {/* Add New Category Form */}
              <form onSubmit={handleCreateCategory} className="p-4 bg-[#F7F8FA] rounded-xl border border-[#E8E8E8] space-y-3">
                <span className="text-xs font-bold text-[#606060] uppercase block">Create New Category</span>
                <input
                  type="text"
                  required
                  placeholder="Category Name (e.g. Competitive AI Benchmarks)"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#E8E8E8] rounded-xl text-sm focus:outline-none focus:border-[#315EFB]"
                />
                <input
                  type="text"
                  placeholder="Description (optional)"
                  value={newCategoryDesc}
                  onChange={(e) => setNewCategoryDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#E8E8E8] rounded-xl text-xs focus:outline-none focus:border-[#315EFB]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#315EFB] hover:bg-[#2249D4] text-white rounded-xl text-xs font-semibold transition"
                >
                  + Add Category
                </button>
              </form>

              {/* Existing Categories List */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-[#606060] uppercase block">Existing Categories</span>
                {categories.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 bg-white rounded-xl border border-[#E8E8E8] flex items-center justify-between"
                  >
                    <div>
                      <span className="font-bold text-sm text-[#111111]">{c.name}</span>
                      <span className="text-xs text-[#8A8A8A] block font-mono">{c.slug}</span>
                    </div>
                    <button
                      onClick={() => handleDeleteCategory(c.id, c.name)}
                      className="p-1.5 hover:bg-red-50 text-[#8A8A8A] hover:text-red-600 rounded-lg transition"
                      title="Delete category"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSocialLinksPage;
