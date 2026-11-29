import { useState, useEffect, useCallback } from 'react';
import { documentsService, type DocumentItem, type DocumentStats } from '../services/documentsService';

export function useDocuments(isAdmin = false) {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [stats, setStats] = useState<DocumentStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filter States
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedSection, setSelectedSection] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const fetchDocuments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      if (isAdmin) {
        const data = await documentsService.getAllDocumentsAdmin();
        setDocuments(data.documents);
        setStats(data.stats);
      } else {
        const list = await documentsService.getPublicDocuments({
          category: selectedCategory !== 'all' ? selectedCategory : undefined,
          type: selectedType !== 'all' ? selectedType : undefined,
          section: selectedSection !== 'all' ? selectedSection : undefined,
          search: searchQuery || undefined,
        });
        setDocuments(list);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load documents');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, selectedCategory, selectedType, selectedSection, searchQuery]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const togglePublish = async (id: string, publish: boolean) => {
    try {
      const updated = await documentsService.togglePublish(id, publish);
      await fetchDocuments();
      return updated;
    } catch (err: any) {
      setError(err.message || 'Failed to toggle publication');
      throw err;
    }
  };

  const toggleVisibility = async (id: string, visibility: 'public' | 'private') => {
    try {
      const updated = await documentsService.toggleVisibility(id, visibility);
      await fetchDocuments();
      return updated;
    } catch (err: any) {
      setError(err.message || 'Failed to toggle visibility');
      throw err;
    }
  };

  const deleteDocument = async (id: string) => {
    try {
      await documentsService.deleteDocument(id);
      await fetchDocuments();
    } catch (err: any) {
      setError(err.message || 'Failed to delete document');
      throw err;
    }
  };

  const reorderDocuments = async (ids: string[]) => {
    try {
      const reordered = await documentsService.reorderDocuments(ids);
      setDocuments(reordered);
    } catch (err: any) {
      setError(err.message || 'Failed to reorder documents');
      throw err;
    }
  };

  const restoreDefaults = async () => {
    try {
      await documentsService.restoreDefaults();
      await fetchDocuments();
    } catch (err: any) {
      setError(err.message || 'Failed to restore default documents');
      throw err;
    }
  };

  return {
    documents,
    stats,
    loading,
    error,
    selectedCategory,
    setSelectedCategory,
    selectedType,
    setSelectedType,
    selectedSection,
    setSelectedSection,
    searchQuery,
    setSearchQuery,
    refreshDocuments: fetchDocuments,
    togglePublish,
    toggleVisibility,
    deleteDocument,
    reorderDocuments,
    restoreDefaults,
  };
}

export default useDocuments;
