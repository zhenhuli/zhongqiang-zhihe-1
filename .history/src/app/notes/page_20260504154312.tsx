'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useNotes, useTags } from '@/hooks/useAuth';
import { useVirtualList } from '@/hooks/useVirtualList';
import { Note, Tag } from '@/lib/types';
import { LoadingSpinner, EmptyState, ConfirmDialog, Toast } from '@/components/Common';
import { TagDisplay, TagList } from '@/components/Tag';

export default function NotesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTagId, setSelectedTagId] = useState<string | null>(null);
  const [filteredNotes, setFilteredNotes] = useState<Note[]>([]);
  const [deleteDialog, setDeleteDialog] = useState<{ isOpen: boolean; noteId: string; noteTitle: string }>({
    isOpen: false,
    noteId: '',
    noteTitle: '',
  });
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' as const });

  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth();
  const { notes, loading: notesLoading, fetchNotes, deleteNote } = useNotes();
  const { tags, fetchTags } = useTags();

  const ITEM_HEIGHT = 164;

  const { containerRef, visibleItems, totalHeight } = useVirtualList({
    items: filteredNotes,
    itemHeight: ITEM_HEIGHT,
    overscan: 5,
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
      return;
    }

    if (user) {
      fetchNotes();
      fetchTags();
    }
  }, [user, authLoading, router, fetchNotes, fetchTags]);

  useEffect(() => {
    let filtered = notes;
    
    if (selectedTagId) {
      filtered = filtered.filter(note => note.tags.includes(selectedTagId));
    }
    
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(note =>
        note.title.toLowerCase().includes(term) ||
        note.content.toLowerCase().includes(term)
      );
    }
    
    setFilteredNotes(filtered);
  }, [notes, searchTerm, selectedTagId]);

  const getTagById = useCallback((tagId: string): Tag | undefined => {
    return tags.find(tag => tag.id === tagId);
  }, [tags]);

  const handleCreateNote = () => {
    router.push('/notes/new');
  };

  const handleEditNote = (noteId: string) => {
    router.push(`/notes/${noteId}`);
  };

  const handleDeleteClick = (note: Note) => {
    setDeleteDialog({
      isOpen: true,
      noteId: note.id,
      noteTitle: note.title,
    });
  };

  const handleConfirmDelete = async () => {
    const result = await deleteNote(deleteDialog.noteId);
    
    setDeleteDialog({ isOpen: false, noteId: '', noteTitle: '' });
    
    if (result.success) {
      setToast({
        visible: true,
        message: '删除成功',
        type: 'success',
      });
    } else {
      setToast({
        visible: true,
        message: result.message,
        type: 'error',
      });
    }
  };

  const handleTagClick = (tag: Tag) => {
    if (selectedTagId === tag.id) {
      setSelectedTagId(null);
    } else {
      setSelectedTagId(tag.id);
    }
  };

  const handleClearFilter = () => {
    setSelectedTagId(null);
    setSearchTerm('');
  };

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  const formatDate = (dateStr: string | Date) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      const hours = Math.floor(diff / (1000 * 60 * 60));
      if (hours === 0) {
        const minutes = Math.floor(diff / (1000 * 60));
        return minutes <= 1 ? '刚刚' : `${minutes}分钟前`;
      }
      return `${hours}小时前`;
    } else if (days === 1) {
      return '昨天';
    } else if (days < 7) {
      return `${days}天前`;
    } else {
      return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
    }
  };

  const stripHtml = (html: string) => {
    return html.replace(/<[^>]*>/g, '');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col safe-top safe-bottom">
      <header className="bg-white border-b border-gray-100 px-4 py-3 sticky top-0 z-40">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-md">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">我的笔记</h1>
              <p className="text-xs text-gray-500">共 {filteredNotes.length} 条笔记</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>

        <div className="relative mb-3">
          <svg
            className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="搜索笔记..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border-0 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:bg-white focus:ring-2 focus:ring-primary-500 transition-all"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {tags.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-gray-500">标签筛选</span>
              {selectedTagId && (
                <button
                  onClick={() => setSelectedTagId(null)}
                  className="text-xs text-primary-500 hover:text-primary-600"
                >
                  清除筛选
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {tags.map(tag => (
                <button
                  key={tag.id}
                  onClick={() => handleTagClick(tag)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                    selectedTagId === tag.id
                      ? 'ring-2 ring-offset-1'
                      : 'hover:opacity-80'
                  }`}
                  style={{ 
                    backgroundColor: tag.color + '20',
                    color: tag.color,
                    ringColor: tag.color,
                  }}
                >
                  <span className="inline-block w-2 h-2 rounded-full mr-1.5" style={{ backgroundColor: tag.color }} />
                  {tag.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 overflow-hidden relative">
        {notesLoading && notes.length === 0 ? (
          <div className="flex items-center justify-center h-64">
            <LoadingSpinner size="lg" />
          </div>
        ) : filteredNotes.length === 0 ? (
          <EmptyState
            icon={
              searchTerm || selectedTagId ? (
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke="currentColor" strokeWidth="1.5" fill="none" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              )
            }
            title={searchTerm || selectedTagId ? '未找到匹配的笔记' : '暂无笔记'}
            description={searchTerm || selectedTagId ? '请尝试其他关键词或标签' : '点击下方按钮创建第一条笔记'}
            action={!searchTerm && !selectedTagId ? (
              <button
                onClick={handleCreateNote}
                className="px-6 py-3 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors shadow-md"
              >
                创建笔记
              </button>
            ) : (
              <button
                onClick={handleClearFilter}
                className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
              >
                清除筛选
              </button>
            )}
          />
        ) : (
          <div
            ref={containerRef}
            className="absolute inset-0 overflow-y-auto"
          >
            <div style={{ height: totalHeight, position: 'relative' }}>
              {visibleItems.map(({ item: note, offsetTop }) => {
                const noteTags = note.tags
                  .map(tagId => getTagById(tagId))
                  .filter(Boolean) as Tag[];
                
                return (
                  <div
                    key={note.id}
                    className="absolute left-0 right-0 px-4 py-2"
                    style={{ top: offsetTop, height: ITEM_HEIGHT }}
                  >
                    <div
                      className="h-full bg-white rounded-2xl shadow-soft p-4 card-hover cursor-pointer border border-gray-50"
                      onClick={() => handleEditNote(note.id)}
                    >
                      <div className="flex justify-between items-start gap-3 mb-2">
                        <div className="flex-1 min-w-0">
                          <h3 className="text-base font-semibold text-gray-900 truncate">
                            {note.title}
                          </h3>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteClick(note);
                          }}
                          className="flex-shrink-0 p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                      
                      <p className="text-sm text-gray-500 line-clamp-2 leading-relaxed mb-2">
                        {stripHtml(note.content) || '暂无内容'}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        {noteTags.length > 0 ? (
                          <div className="flex items-center gap-1.5 flex-1 min-w-0 overflow-hidden">
                            {noteTags.slice(0, 2).map(tag => (
                              <TagDisplay key={tag.id} tag={tag} size="sm" />
                            ))}
                            {noteTags.length > 2 && (
                              <span className="px-2 py-0.5 text-xs text-gray-400 bg-gray-100 rounded-full flex-shrink-0">
                                +{noteTags.length - 2}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400 flex-shrink-0">无标签</span>
                        )}
                        
                        <div className="flex items-center gap-1 text-xs text-gray-400">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>{formatDate(note.updatedAt)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      <button
        onClick={handleCreateNote}
        className="fixed bottom-6 right-6 w-14 h-14 bg-primary-500 hover:bg-primary-600 text-white rounded-2xl shadow-lg shadow-primary-300 flex items-center justify-center transition-all z-50 btn-press"
      >
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
        </svg>
      </button>

      <ConfirmDialog
        isOpen={deleteDialog.isOpen}
        title="确认删除"
        message={`确定要删除笔记「${deleteDialog.noteTitle}」吗？此操作无法撤销。`}
        confirmText="删除"
        cancelText="取消"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteDialog({ isOpen: false, noteId: '', noteTitle: '' })}
      />

      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.visible}
        onClose={() => setToast(prev => ({ ...prev, visible: false }))}
      />
    </div>
  );
}
