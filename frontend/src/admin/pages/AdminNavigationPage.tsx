import React, { useState, useEffect } from 'react';
import {
  Compass,
  Plus,
  Trash2,
  Edit2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  X,
  RefreshCw,
} from 'lucide-react';
import { navigationService } from '../../services/navigationService';
import type { NavigationItemRecord } from '../../services/navigationService';

export const AdminNavigationPage: React.FC = () => {
  const [items, setItems] = useState<NavigationItemRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Edit / Create Modal state
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<Partial<NavigationItemRecord> | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const loadNav = async () => {
    setIsLoading(true);
    try {
      const data = await navigationService.getAllNav();
      setItems(data);
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to load navigation items.' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadNav();
  }, []);

  const handleOpenModal = (item?: NavigationItemRecord) => {
    if (item) {
      setEditingItem(JSON.parse(JSON.stringify(item)));
    } else {
      setEditingItem({
        label: '',
        url: '#',
        target: '_self',
        displayOrder: items.length + 1,
        isVisible: true,
        isExternal: false,
        badgeText: '',
      });
    }
    setIsModalOpen(true);
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editingItem.label || !editingItem.url) return;

    setIsSaving(true);
    setStatusMessage(null);
    try {
      if (editingItem.id) {
        await navigationService.updateNavItem(editingItem.id, editingItem);
        setStatusMessage({ type: 'success', text: `Updated navigation link "${editingItem.label}".` });
      } else {
        await navigationService.createNavItem(editingItem);
        setStatusMessage({ type: 'success', text: `Created navigation link "${editingItem.label}".` });
      }
      setIsModalOpen(false);
      setEditingItem(null);
      await loadNav();
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to save navigation item.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteItem = async (id: string, label: string) => {
    if (!window.confirm(`Are you sure you want to delete navigation item "${label}"?`)) return;
    setStatusMessage(null);
    try {
      await navigationService.deleteNavItem(id);
      await loadNav();
      setStatusMessage({ type: 'success', text: `Deleted navigation item "${label}".` });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to delete item.' });
    }
  };

  const handleToggleVisibility = async (item: NavigationItemRecord) => {
    try {
      await navigationService.updateNavItem(item.id, { isVisible: !item.isVisible });
      await loadNav();
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to toggle visibility.' });
    }
  };

  const handleMove = async (index: number, direction: 'up' | 'down') => {
    const newItems = [...items];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= newItems.length) return;

    const temp = newItems[index];
    newItems[index] = newItems[targetIdx];
    newItems[targetIdx] = temp;

    setItems(newItems);
    try {
      await navigationService.reorderNavItems(newItems.map((i) => i.id));
      setStatusMessage({ type: 'success', text: 'Navigation sequence updated.' });
    } catch {
      await loadNav();
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-[#111111]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-[#E8E8E8]">
        <div className="flex items-center gap-3">
          <span className="p-2.5 bg-[#F1F3F6] rounded-xl text-[#315EFB]">
            <Compass className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#111111]">Navigation Menu Manager</h1>
            <p className="text-sm text-[#606060] mt-0.5">
              Customize top navigation bar items, external routes, badges, and display sequence.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => loadNav()}
            className="px-4 py-2 border border-[#E8E8E8] text-[#606060] hover:text-[#111111] hover:bg-[#F7F8FA] rounded-xl text-sm font-medium transition flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Reload
          </button>
          <button
            onClick={() => handleOpenModal()}
            className="px-5 py-2 bg-[#315EFB] hover:bg-[#2249D4] text-white rounded-xl text-sm font-semibold shadow-sm transition flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Navigation Item
          </button>
        </div>
      </div>

      {/* Status Alert */}
      {statusMessage && (
        <div
          className={`p-4 rounded-xl flex items-center justify-between gap-3 text-sm ${
            statusMessage.type === 'success'
              ? 'bg-[#EBF0FF] text-[#1E40AF] border border-[#BFDBFE]'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {statusMessage.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
            <span>{statusMessage.text}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-xs opacity-60 hover:opacity-100">Dismiss</button>
        </div>
      )}

      {/* Navigation Items Table / List */}
      <div className="bg-white rounded-2xl border border-[#E8E8E8] overflow-hidden shadow-2xs">
        <div className="p-4 bg-[#F7F8FA] border-b border-[#E8E8E8] flex items-center justify-between text-xs font-semibold uppercase text-[#606060] tracking-wider">
          <span>Navigation Item & Route</span>
          <span>Actions & Sequencing</span>
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-[#606060]">
            <div className="w-6 h-6 border-2 border-[#315EFB] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            Loading navigation structure...
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center text-[#606060]">No navigation items defined yet.</div>
        ) : (
          <div className="divide-y divide-[#E8E8E8]">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition ${
                  item.isVisible ? 'bg-white hover:bg-[#F7F8FA]' : 'bg-[#FAFAFA] opacity-60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-[#F1F3F6] text-[#111111] font-mono font-bold text-xs flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-[#111111]">{item.label}</span>
                      {item.badgeText && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#EBF0FF] text-[#315EFB] border border-[#BFDBFE]">
                          {item.badgeText}
                        </span>
                      )}
                      {item.isExternal && (
                        <span className="inline-flex items-center text-[#8A8A8A]" title="External link">
                          <ExternalLink size={12} />
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-mono text-[#8A8A8A] mt-0.5">{item.url}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {/* Reorder Buttons */}
                  <button
                    onClick={() => handleMove(idx, 'up')}
                    disabled={idx === 0}
                    className="p-2 border border-[#E8E8E8] text-[#606060] hover:text-[#111111] hover:bg-[#F1F3F6] rounded-lg transition disabled:opacity-30"
                    title="Move Up"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    onClick={() => handleMove(idx, 'down')}
                    disabled={idx === items.length - 1}
                    className="p-2 border border-[#E8E8E8] text-[#606060] hover:text-[#111111] hover:bg-[#F1F3F6] rounded-lg transition disabled:opacity-30"
                    title="Move Down"
                  >
                    <ArrowDown size={14} />
                  </button>

                  {/* Toggle Visibility */}
                  <button
                    onClick={() => handleToggleVisibility(item)}
                    className="p-2 border border-[#E8E8E8] text-[#606060] hover:text-[#111111] hover:bg-[#F1F3F6] rounded-lg transition"
                    title={item.isVisible ? 'Hide from navigation' : 'Make visible'}
                  >
                    {item.isVisible ? <Eye size={14} /> : <EyeOff size={14} className="text-red-500" />}
                  </button>

                  {/* Edit */}
                  <button
                    onClick={() => handleOpenModal(item)}
                    className="p-2 border border-[#E8E8E8] text-[#606060] hover:text-[#111111] hover:bg-[#F1F3F6] rounded-lg transition"
                    title="Edit Item"
                  >
                    <Edit2 size={14} />
                  </button>

                  {/* Delete */}
                  <button
                    onClick={() => handleDeleteItem(item.id, item.label)}
                    className="p-2 border border-[#E8E8E8] text-[#606060] hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                    title="Delete Item"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal for Add / Edit */}
      {isModalOpen && editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl border border-[#E8E8E8] max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#E8E8E8]">
              <h3 className="text-lg font-bold text-[#111111]">
                {editingItem.id ? 'Edit Navigation Item' : 'Add New Navigation Item'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-[#8A8A8A] hover:text-[#111111] rounded-lg transition"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-1.5">
                  Navigation Label
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Projects, Resume, Contact"
                  value={editingItem.label || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, label: e.target.value })}
                  className="w-full px-4 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-1.5">
                  Route Anchor or URL
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. #projects or https://..."
                  value={editingItem.url || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, url: e.target.value })}
                  className="w-full px-4 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-1.5">
                    Optional Badge Text
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. New, CV, Live"
                    value={editingItem.badgeText || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, badgeText: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-1.5">
                    Target Window
                  </label>
                  <select
                    value={editingItem.target || '_self'}
                    onChange={(e) => setEditingItem({ ...editingItem, target: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition"
                  >
                    <option value="_self">Same Tab (_self)</option>
                    <option value="_blank">New Tab (_blank)</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-[#111111]">
                  <input
                    type="checkbox"
                    checked={editingItem.isVisible ?? true}
                    onChange={(e) => setEditingItem({ ...editingItem, isVisible: e.target.checked })}
                    className="w-4 h-4 rounded text-[#315EFB] border-[#E8E8E8] focus:ring-[#315EFB]"
                  />
                  <span>Visible on Live Website</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-[#111111]">
                  <input
                    type="checkbox"
                    checked={editingItem.isExternal ?? false}
                    onChange={(e) => setEditingItem({ ...editingItem, isExternal: e.target.checked })}
                    className="w-4 h-4 rounded text-[#315EFB] border-[#E8E8E8] focus:ring-[#315EFB]"
                  />
                  <span>External Link</span>
                </label>
              </div>

              <div className="pt-4 border-t border-[#E8E8E8] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-[#E8E8E8] text-[#606060] hover:bg-[#F7F8FA] rounded-xl text-sm font-medium transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 bg-[#315EFB] hover:bg-[#2249D4] text-white rounded-xl text-sm font-semibold shadow-sm transition disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : 'Save Navigation Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminNavigationPage;
